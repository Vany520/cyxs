const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,select,build,out}=require('./browser.cjs');
const {pair}=require('./double.cjs');
const {join}=require('node:path');
const sizes=[[320,568],[360,640],[390,844],[568,320],[667,375],[844,390],[1024,768]];
const hud=['#tools','#rowTools','#goal','#status','#choices','#offer','#identity','#latest','#stick','#moves','#conversation'];
function check(selectors){
  const onScreen=selectors.map(s=>document.querySelector(s)).filter(n=>n.offsetWidth&&getComputedStyle(n).visibility!=='hidden');
  const errors=[];
  onScreen.forEach((el,i)=>{
    const a=el.getBoundingClientRect(),tag=el.id||el.tagName;
    const spill=el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).textOverflow!=='ellipsis';
    if(a.left<0||a.right>innerWidth+1||a.top<0||a.bottom>innerHeight+1||spill)errors.push(tag+' bounds');
    for(const other of onScreen.slice(0,i)){
      const b=other.getBoundingClientRect();
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2){
        errors.push(tag+'/'+(other.id||other.tagName));
      }
    }
  });
  return errors;
}
async function sweep(p,state,errors){
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await p.waitForTimeout(156);
    const issues=await p.evaluate(check,state==='home'?['#home nav','#tools','footer header','.boarding']:hud);
    if(issues.length||[320,568,844].includes(width))await p.screenshot({path:join(out,`fit-${state}-${width}.png`)});
    if(issues.length)errors.push([width,state,issues.join(', ')]);
  }
}
async function interact(a,b){
  await select(a,68);await pair(a,b);
  await a.tap('#call');await a.waitForSelector('#carried');await a.tap('#call');await a.waitForSelector('#choices');
  await b.tap('#chat');await b.fill('#words','我看到闸门了，我们先把水导过来。');await b.keyboard.press('Enter');
  await b.tap('#hideChat');await a.waitForSelector('#latest');await b.tap('#quest');await a.waitForSelector('#offer');
}
async function main(){
  const {start}=await import('../server/http.mjs');
  const service=await start({dir:build,store:{issue:()=> '9223372036854775807',close(){}}});
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const opt={viewport:{width:844,height:390},hasTouch:true,isMobile:true};
    const a=await open(browser,opt,service.url),b=await open(browser,opt,service.url),issues=[];
    await sweep(a,'home',issues);await interact(a,b);await sweep(a,'invite',issues);
    await a.tap('#chat');await a.waitForSelector('#conversation');await sweep(a,'chat',issues);
    a.check();b.check();assert.deepEqual(issues,[]);console.log('2 clients: lobby, 4-action device, invitation and messages on 7 viewports');
  }finally{await browser.close();await service.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
