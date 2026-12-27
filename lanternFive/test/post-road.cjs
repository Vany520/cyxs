const assert=require('node:assert/strict');
const {launch,service,pageFor,start,show,click,shot,save,assertLayout,desktop,portrait}=require('./browser.cjs');
const {complete,cast,position,tap}=require('./pointer.cjs');
const {make,leave}=require('./duet.cjs');
const {mailSpot}=require('../levels/post-road.mjs');

const report={errors:[],checks:[],views:[]};
const at=(page,id)=>page.waitForSelector(`#game[data-room="${id}"]`);
const dest=id=>`.roads .print[data-id="${id}"]`;
const dialog=(p,name)=>p.waitForSelector(`#popup[open][data-kind="${name}"]`);
const closed=p=>p.locator('#popup').waitFor({state:'hidden'});
async function solve(pages,id,prefix){
  await complete(pages,id,{report:{steps:[],sites:[]},physical:false,prefix});
}
async function letter(page,id,touch,label){
  const seat=Number(await page.locator('#game').getAttribute('data-seat'));
  const ctx=cast(id,touch)[seat];
  if(await page.locator('#puzzle').isVisible())await click(page,'#shut');
  await page.keyboard.press('r');await page.waitForTimeout(540);
  await page.keyboard.press('c');await page.waitForTimeout(400);
  const spot=await position(page,ctx,mailSpot(id,seat));
  await shot(page,`${label}-${id}-envelope`);await tap(page,spot,touch);
  await page.waitForTimeout(390);
  assert.equal(await page.locator('#game').getAttribute('data-room'),String(id),'点信封不能直接进入相片里的关卡');
  await dialog(page,'roads');await assertLayout(page);
  await page.waitForFunction(()=>[...document.querySelectorAll('.roads img')].every(n=>n.complete&&n.naturalWidth));
  report.views.push({seat,id,spot,label});await shot(page,`${label}-${id}-options`);
}
async function alone(browser,viewport){
  const touch=viewport===portrait,label=String(viewport.width);
  const p=await pageFor(browser,{viewport,isMobile:touch,hasTouch:touch,offline:true},report.errors);
  try{
    await start(p);await show(p,21);
    for(const [id,next] of [[21,22],[22,23],[23,22]]){
      await solve([p],id,label);await letter(p,id,touch,label);
      if(id!==21)assert.match(await p.locator(dest(next)).innerText(),/近路/);
      if(id===22)assert.equal(await p.locator(dest(27)).count(),0);
      await click(p,dest(next));await at(p,next);await closed(p);
    }
    await letter(p,22,touch,`${label}-again`);
    assert.match(await p.locator(dest(27)).innerText(),/近路/);
    await click(p,dest(27));await at(p,27);await closed(p);
    report.checks.push(`${label} 低滩往返和船尾栈桥前置`);
  }catch(e){await shot(p,'post-failed');throw e}
  finally{await p.close()}
}
async function consent(browser,url){
  const pair=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors))),[a,b]=pair;
  try{
    await make(pair,url);await solve(pair,1,'pair');
    for(const option of ['decline','accept']){
      await letter(a,1,false,option);await click(a,dest(4));
      await Promise.all(pair.map(p=>dialog(p,'consent')));await at(a,1);await at(b,1);
      await click(b,`#popup [data-act="${option}"]`);
      await Promise.all(pair.map(closed));await Promise.all(pair.map(p=>at(p,option==='decline'?1:4)));
      report.checks.push(`双人 ${option}`);
    }
    await leave(pair);
  }finally{await Promise.all(pair.map(p=>p.close()))}
}
launch(async browser=>{
  for(const viewport of [portrait,desktop])await alone(browser,viewport);
  await service(url=>consent(browser,url));assert.deepEqual(report.errors,[]);
  report.passed=true;console.log(report.checks);
}).catch(e=>{report.failure=e.message;console.error(e);process.exitCode=1}).finally(()=>save('post-road.json',report));
