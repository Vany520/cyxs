const assert=require('node:assert/strict');
const {launch,service,pageFor,start,show,click,shot,save,assertLayout,pixels,portrait,args}=require('./browser.cjs');
const {make,ask,leave}=require('./duet.cjs');
const {cast,position,tap}=require('./pointer.cjs');
const {outings}=require('../core/outings.mjs');
const report={errors:[],passed:[],samples:[]},mode=args[2]||'desk';
const wait=(p,selector)=>p.locator(selector).first().waitFor({timeout:10500});
const data=p=>p.locator('#recess').evaluate(n=>({...n.dataset,progress:n.querySelector('strong')?.innerText}));
const slot=n=>`#recess [data-slot="${n}"]`;
const step=(p,n)=>wait(p,`#recess[data-step="${n}"]:not([hidden])`);
async function makeGame(pages,id){
  const [a,b]=pages;
  if(id>1){if(b)await ask(pages,id);else await show(a,id)}
  await assertLayout(a);await click(a,'#playNow');
  if(b){await wait(b,'#yesPair');await click(b,'#yesPair')}
  for(const p of pages)await step(p,0);
  await a.waitForTimeout(470);await assertLayout(a);
  await shot(a,`before-${id}`);
}
function select({type,id},s){
  if(type==='race'){
    const score=Number(s.progress.split('/')[0]);
    return (id+score+Math.ceil(score/2))%3;
  }
  if(type==='echo')return Number(s.step)%3;
  if(type==='style'||type==='build')return [1,0,0,1][s.step];
  if(type==='duel')return [1,0,1,1,0,0][s.step];
  if(type==='ride')return 1;
  return 0;
}
async function turn(pages,def,s){
  const p=pages[s.turn]||pages[0];await p.bringToFront();
  await step(p,s.step);
  const choice=slot(select(def,s));
  if(pages[1]){
    const other=pages[1-Number(s.turn)];await step(other,s.step);
    assert.equal(await other.locator(choice).isDisabled(),true);
  }
  if(def.type==='catch'&&s.phase==='flight')await p.waitForTimeout(1270);
  if(def.type==='aim')await p.waitForTimeout(295);
  if(def.type==='ride')await p.waitForTimeout(640);
  if(def.id===1&&Number(s.step)<2)await pillow(p,select(def,s));
  else if(mode==='touch')await p.tap(choice);else await click(p,choice);
  await step(pages[0],Number(s.step)+1);
}
async function pillow(p,index){
  const ctx=cast(1)[0];
  ctx.pair={phase:'active'};ctx.arrangement={focus:[0,1.012,2.88]};
  const point=await position(p,ctx,[index?.56:-.56,.38,3.44]);
  await tap(p,point,mode==='touch');
  (report.picks??=[]).push({index,...point});
}
async function play(pages,id){
  const [a,b]=pages,def=outings[id];await makeGame(pages,id);
  for(let i=0;i<48;i++){
    const s=await data(a);if(s.done==='true')break;
    await turn(pages,def,s);
  }
  for(const p of pages){await wait(p,'#recess .won');await assertLayout(p)}
  await a.waitForTimeout(840);await shot(a,`after-${id}`);
  if(id%5===0||id===1)report.samples.push({id,...await pixels(a)});
  const stamp=await a.locator('.won').innerText();assert.ok(stamp.includes(def.stamp));
  if(id===1){
    await click(a,'[data-act=again]');
    if(b){await wait(b,'#recess .won');await click(b,'[data-act=again]')}
    for(const p of pages)await step(p,0);
  }
  await click(b||a,'#release');await a.locator('#recess').waitFor({state:'hidden'});
  assert.equal(await a.locator('#game').getAttribute('data-rev'),'0');
  report.passed.push(id);console.log(id,def.title,stamp);
}
async function run(browser,url){
  const opts=mode==='touch'?{viewport:portrait,isMobile:true,hasTouch:true}:{};
  const a=await pageFor(browser,opts,report.errors),pages=[a];a.setDefaultTimeout(9500);
  try{
    if(url){pages.push(await pageFor(browser,{},report.errors));await make(pages,url)}
    else await start(a);
    const list=args[3]?args[3].split(',').map(Number):Object.values(outings).map(o=>o.id);
    for(const id of list){await play(pages,id);save('outings.json',report)}
    await click(a,'#menu');await click(a,'[data-act=memories]');await assertLayout(a);
    assert.equal(await a.locator('[data-stamp]').count(),list.length);await shot(a,'book');await click(a,'#dismiss');
    if(url)await leave(pages);assert.deepEqual(report.errors,[]);report.success=true;
  }catch(e){report.problem=String(e);console.error(report.errors);await shot(a,'failed');throw e}
  finally{save('outings.json',report)}
}
const runAll=mode==='duo'?service(url=>launch(b=>run(b,url))):launch(b=>run(b));
runAll.catch(e=>{console.error(e);process.exitCode=1});
