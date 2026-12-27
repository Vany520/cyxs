const assert=require('node:assert/strict');
const {launch,service,pageFor,click,shot,save,assertLayout}=require('./browser.cjs');
const {ask,leave,make}=require('./duet.cjs');
const {cast,approach,operate,routes}=require('./pointer.cjs');
const {trip}=require('../levels/relay.mjs');
const {names}=require('../core/gifts.mjs');

const choices={
  38:[...routes[38].slice(0,4),...trip([1,'passenger','decline','basket','wait','basket'],[0,'arm','lift'],
    [1,'hook','red','catch']),...routes[38].slice(5)],
  44:[[1,'shutter','focus'],...routes[44].slice(0,8),[0,'frame','view'],...routes[44].slice(8)],
  50:[[0,'box','insert'],...routes[50].slice(0,4),...trip([0,'box','back','push'],[1,'bend','park','turn','hold']),
    ...routes[50].slice(6)]
};
const report={errors:[],cases:[],passed:false};
const option=action=>`#puzzle [data-option="${action}"]`;
const rev=(page,n)=>page.waitForSelector(`#game[data-rev="${n}"]`,{timeout:6500});
async function check(pages,id,action){
  const [a,b]=pages;
  if(id===38&&['decline','wait'].includes(action)){
    assert.equal(await a.locator([option('launch'),option('lift')].join(',')).count(),0);
    await shot(a,`38-${action}`);
  }
  if(id===38&&action==='lift'){
    await b.waitForTimeout(640);await shot(b,'38-basket');
  }
  if(id===44&&action==='print'){
    assert.match(await b.locator('.action-text').textContent(),/空空的窗框/);
    await shot(b,'44-only-window');
  }
  if(id===50&&action==='back'){
    await a.waitForTimeout(1450);await shot(a,'50-back');
  }
}
async function play(pages,id){
  await ask(pages,id);
  const pair=cast(id),steps=[];
  for(const [i,move] of choices[id].entries()){
    const [seat,key,action]=move,page=pages[seat],ctx=pair[seat];
    await page.bringToFront();await approach(page,ctx,{key});
    if(id===44&&action==='print')assert.match(await page.locator(option(action)).innerText(),/窗景/);
    if(id===50&&action==='back')await page.waitForTimeout(1430);
    steps.push(await operate(page,ctx,{move,i,id,physical:true}));
    await Promise.all(pages.map(p=>rev(p,i+1)));
    await check(pages,id,action);
  }
  for(const p of pages){
    await p.bringToFront();await assertLayout(p);
    assert.equal(await p.locator(`#puzzle .gift[data-id="${id}"]`).innerText(),names[id]);
  }
  if(id===44){
    await click(pages[1],'#journal');
    assert.match(await pages[1].locator('.echo').innerText(),/只留下了窗景/);
    await click(pages[1],'#dismiss');
  }
  report.cases.push({id,steps,gift:names[id]});
}
async function run(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors)));
  try{
    await make(pages,url);
    for(const key of Object.keys(choices))await play(pages,+key);
    await leave(pages);assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){
    report.failure=String(e);
    for(const [i,p] of pages.entries())await shot(p,`failure-${i}`);
    throw e;
  }finally{save('detours.json',report)}
}
service(url=>launch(browser=>run(browser,url))).catch(e=>{console.error(e);process.exitCode=1});
