const assert=require('node:assert/strict');
const {launch,pageFor,start,show,shot,save,portrait,desktop}=require('../../test/browser.cjs');
const {route,execute,finished,book}=require('./driver.cjs');
const report={errors:[],results:[]};
const closingWindow=1420;

async function readable(p){
  const colors=await p.locator('#puzzle .departures button').evaluateAll(buttons=>
    buttons.map(button=>getComputedStyle(button).color.match(/\d+/g).slice(0,3).map(Number)));
  function light(rgb){
    const channels=rgb.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
  }
  const hover=[56,66,90];
  assert.equal(colors.length,2);
  return colors.every(rgb=>(light(rgb)+.05)/(light(hover)+.05)>=4.5);
}
async function readOnce(p,id){
  const press=query=>id===1?p.click(query):p.tap(query);
  await start(p);
  if(id!==1)await show(p,id);
  await press('[data-act=embark]');
  for(const [rev,move] of (await route(id)).entries())await execute(p,move,rev);
  await finished(p,id);
  await press(id===1?'#dismiss':`${book} .finished [data-act=embark]`);
  await p.locator('#popup').waitFor({state:'hidden'});
  await p.waitForTimeout(closingWindow);
  const reopened=await p.isVisible('#popup');
  if(id===1)report.contrast=await readable(p);
  report.results.push({id,reopened});await shot(p,`after-${id}`);
  if(reopened)return;
  await press('#journal');await finished(p,id);await press('#dismiss');
  await press('#album');await p.waitForSelector('#popup[open][data-kind=album]');
}
launch(async browser=>{
  for(const id of [1,50]){
    const touch=id===50,viewport=touch?portrait:desktop;
    const p=await pageFor(browser,{offline:true,viewport,isMobile:touch,hasTouch:touch},report.errors);
    p.setDefaultTimeout(7200);
    try{await readOnce(p,id)}finally{save('closing.json',report);await p.close()}
  }
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.results,[1,50].map(id=>({id,reopened:false})));
  assert.equal(report.contrast,true);
}).catch(e=>{console.error(e);process.exitCode=1});
