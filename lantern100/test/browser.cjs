const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

const args=process.argv.slice(2).filter(name=>!name.startsWith('--'));
const build=path.resolve(args[0]||'dist/lantern100');
const out=path.resolve(args[1]||'dist/check100');
const offline=pathToFileURL(path.join(build,'offline.html')).href;
fs.mkdirSync(out,{recursive:true});

async function open(browser,opts,source=offline){
  const page=await browser.newPage(opts),errors=[];
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{if(!errors.includes(e.message)){errors.push(e.message);console.error(e.message)}});
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200))});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,140))});
  page.check=()=>assert.deepEqual(errors,[]);
  await page.goto(source);
  await page.waitForSelector(new URL(source).hash.startsWith('#studio')?'#atelier':'#selection b');return page;
}
async function snap(page,name){
  await page.waitForTimeout(295);
  await page.screenshot({path:path.join(out,name+'.png')});
  const errors=await page.evaluate(()=>{
    const controls=[...document.querySelectorAll('button,#goal,#identity,#status,#choices,#tools')];
    return controls.filter(b=>b.offsetWidth&&b.offsetHeight&&getComputedStyle(b).whiteSpace==='nowrap'
      &&b.scrollWidth>b.clientWidth+3).map(b=>b.id+':'+b.textContent);
  });
  assert.deepEqual(errors,[],name+' text overflow '+errors);page.check();
}
async function pixels(page){
  const result=await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
    const c=document.getElementById('world'),tiny=document.createElement('canvas');tiny.width=80;tiny.height=48;
    const ctx=tiny.getContext('2d');ctx.drawImage(c,0,0,80,48);
    const rgba=ctx.getImageData(0,0,80,48).data;
    let hash=0;for(const v of rgba)hash=(31*hash+v)>>>0;
    done({colors:new Set(new Uint32Array(rgba.buffer)).size,hash,w:c.width,h:c.height});
  })));
  assert.ok(result.colors>180,JSON.stringify(result));return result;
}
async function select(page,n){
  await page.click('#atlas');await page.click(`[data-ch="${Math.floor((n-1)/10)}"]`);
  await page.click(`[data-level="${n}"]`);
}
async function play(page,n){
  if(n)await select(page,n);
  await page.click('#single');await page.waitForSelector('#hud');
  await page.waitForFunction(()=>document.getElementById('world').dataset.frame);
}
async function home(page){await page.click('#pause');await page.click('[data-do=leave]')}
async function samples(page,prefix){
  await snap(page,prefix+'-home');await page.click('#album');await snap(page,prefix+'-album');
  await page.click('[data-do=close]');
  const selection=process.env.SCENES?.split(',').map(Number)||[1,16,24,38,46,54,68,79,84,100];
  for(const n of selection){
    await play(page,n);const first=await pixels(page);
    await snap(page,`${prefix}-${n}`);await page.keyboard.press('KeyE');await page.waitForTimeout(330);
    assert.notEqual((await pixels(page)).hash,first.hash);await home(page);
  }
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const [width,height] of [[1366,768],[844,390],[390,844]]){
      const page=await open(browser,{viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
      await samples(page,String(width));page.check();await page.close();console.log('samples passed',width,height);
    }
  }finally{await browser.close()}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={build,out,offline,open,snap,pixels,select,play,home};
