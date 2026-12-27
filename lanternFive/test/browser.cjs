const assert=require('node:assert/strict');
const {once}=require('node:events');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join,resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chapter,chapters,perChapter}=require('../core/voyage.mjs');

const args=process.argv.slice(2),timeout=45000;
if(!args[0]||!args[1])throw Error('请传入试玩目录和验收输出目录');
const root=resolve(args[0]),out=resolve(args[1]);
const local=pathToFileURL(join(root,'index.html')).href;
const desktop={width:1280,height:800},portrait={width:390,height:844};
mkdirSync(out,{recursive:true});
const save=(name,data)=>writeFileSync(join(out,name),JSON.stringify(data,null,2));
async function service(run){
  const proc=spawn(process.execPath,[join(root,'launch.cjs')],{cwd:root,windowsHide:true,env:{...process.env,PORT:'0'}});
  const closed=once(proc,'close'),stop=()=>proc.kill();
  process.once('exit',stop);
  let error='';proc.stderr.on('data',chunk=>{error+=chunk});
  try{
    const [line]=await Promise.race([once(proc.stdout,'data',{signal:AbortSignal.timeout(timeout)}),closed]);
    const url=String(line).match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
    assert.ok(url,error||'本机启动器运行失败');
    await run(url);
  }finally{stop();process.off('exit',stop);await closed}
}
async function launch(run){
  const browser=await chromium.launch({channel:'chrome',headless:true,timeout,
    args:['--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
  try{await run(browser)}finally{await browser.close()}
}
async function pageFor(browser,options={},errors=[]){
  const page=await browser.newPage({viewport:desktop,deviceScaleFactor:1,serviceWorkers:'block',...options});
  page.setDefaultTimeout(timeout);
  page.on('pageerror',err=>errors.push(err.stack||err.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  page.on('crash',()=>errors.push('Chrome 进程退出'));
  return page;
}
async function start(page,url=local){
  await page.goto(url);await page.waitForSelector('#boot',{state:'hidden'});
  await page.waitForSelector('#game[data-epoch="1"]');
}
async function click(page,selector){
  await page.bringToFront();await page.locator(selector).click();
}
async function shot(page,name){
  await page.screenshot({path:join(out,`${name}.png`),animations:'allow',timeout});
}
async function visit(page,id){
  await page.waitForSelector('#popup[data-kind=album][open]');
  const button=`#popup [data-act=visit][data-id="${id}"]`;
  if(!await page.locator(button).count())await click(page,`[data-act=chapter][data-id="${chapter(id)}"]`);
  await click(page,button);
}
async function show(page,id){
  await click(page,'#album');await visit(page,id);
  await page.waitForSelector(`#game[data-room="${id}"]`);
  await page.waitForSelector('#popup',{state:'hidden'});
}
async function flip(page,id){
  const index=`.indices [data-id="${id}"]`;
  if(!await page.locator(index).count())await click(page,`.leaves [data-id="${chapter(id)*perChapter+1}"]`);
  await click(page,index);await page.waitForSelector(`${index}[aria-current=true]`);
}
async function verifyCollection(page){
  const list=[];
  for(const index of chapters.keys()){
    await flip(page,index*perChapter+1);
    await assertLayout(page);
    const ids=await page.locator('.keepsakes button').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.id)));
    list.push(...ids);
  }
  assert.deepEqual(list,Array.from({length:chapters.length*perChapter},(_,i)=>i+1));
}
async function sample(page){
  return page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=80;
    const ctx=canvas.getContext('2d');ctx.drawImage(document.querySelector('#world'),0,0,128,80);
    const data=ctx.getImageData(0,0,128,80).data;
    const pixels=new Uint32Array(data.buffer);
    resolve({colors:new Set(pixels).size,px:Array.from(pixels)});
  })));
}
async function pixels(page){
  const a=await sample(page);await page.waitForTimeout(540);const b=await sample(page);
  const changed=a.px.filter((v,i)=>v!==b.px[i]).length;
  assert.ok(a.colors>100&&b.colors>100,`画布缺色 ${a.colors}/${b.colors}`);
  assert.ok(changed>0,'连续两次采样画布完全相同');
  return {colors:a.colors,changed};
}
async function assertLayout(page){
  const invalid=await page.evaluate(()=>{
    const parent=document.querySelector('#popup[open]')||document.querySelector('main');
    const list=[...parent.querySelectorAll('button,img,input')].filter(n=>n.checkVisibility());
    const buttons=list.filter(n=>n.tagName==='BUTTON');
    const errors=[];
    for(const n of list){
      const r=n.getBoundingClientRect();
      const label=n.id||n.innerText||n.alt||n.tagName;
      if(n.scrollWidth>n.clientWidth+3||r.left<-1||r.right>innerWidth+1)errors.push(`溢出:${label}`);
      if(n.tagName==='IMG'&&n.complete&&!n.naturalWidth)errors.push(`图片:${label}`);
    }
    for(const [i,a] of buttons.entries())for(const b of buttons.slice(i+1)){
      const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();
      if(Math.min(p.right,q.right)-Math.max(p.left,q.left)>2&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>2)
        errors.push(`按钮重叠:${a.id||a.innerText} ${b.id||b.innerText}`);
    }
    return errors;
  });
  assert.deepEqual(invalid,[]);
}
module.exports={root,out,local,desktop,portrait,args,launch,service,pageFor,start,click,shot,show,visit,pixels,assertLayout,save,flip,verifyCollection};
