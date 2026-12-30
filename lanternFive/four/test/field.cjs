const assert=require('node:assert/strict');
const {launch,pageFor,start,show,assertLayout,shot,save,pixels,portrait,desktop}=require('../../test/browser.cjs');
const {cast,tap,position,approach,seatFor}=require('../../test/pointer.cjs');
const {locations}=require('../../test/letter-points.mjs');
const {caseAt}=require('../story/index.mjs');
const {wait}=require('./driver.cjs');
const result={errors:[],points:[],frames:[],problems:[]};
const spots=[
  {id:1,seat:0,i:0,xyz:[.099,.78,-2.37]},
  {id:1,seat:1,i:2,xyz:[-4.585,1.29,-3.024]},
  {id:4,seat:0,i:2,xyz:[1.89,1.83,1.066]},
  {id:4,seat:1,i:3,xyz:[-.732,1.12,-.974]},
  {id:12,seat:0,i:2,xyz:[.54,.19,1.61]},
  {id:12,seat:1,i:1,xyz:[1.958,.952,1.74]}
];
async function find(p,ctx,spec){
  const {id,seat,i,xyz}=spec,{key,name}=caseAt(id).finds[i];
  const label=`${id}-${key}-${ctx.touch?'touch':'mouse'}`;
  await seatFor(p,seat);await approach(p,ctx,{key,xyz:locations[key]});
  await p.waitForTimeout(530);const hit=await position(p,ctx,xyz);
  await shot(p,label+'-before');
  await tap(p,hit,ctx.touch);
  await p.locator('#puzzle .newClue b').filter({hasText:name}).waitFor({timeout:2700});
  assert.equal(await p.locator(`[data-option=take${i}]`).count(),0);
  await shot(p,label+'-after');await assertLayout(p);
  result.points.push({label,hit,name});console.log(label,name,hit);
}
async function investigate(browser,touch){
  const p=await pageFor(browser,{offline:true,viewport:touch?portrait:desktop,isMobile:touch,hasTouch:touch},result.errors);
  p.setDefaultTimeout(6000);
  await start(p);
  for(const id of [1,4,12]){
    if(id!==1)await show(p,id);
    const enter=p.locator('#arrival [data-act=embark]');
    if(touch)await enter.tap();else await enter.click();
    await wait(p,'#fieldBook');const players=cast(id,touch);
    result.frames.push({id,touch,...await pixels(p)});
    for(const spec of spots.filter(item=>item.id===id)){
      try{await find(p,players[spec.seat],spec)}catch(e){
        result.problems.push({id,touch,i:spec.i,detail:e.message});
        console.error(id,touch,spec.i,e.message);await shot(p,`issue-${id}-${spec.i}-${touch}`);
      }
    }
  }
  await p.close();save('field.json',result);
}
launch(async browser=>{
  for(const touch of [false,true])await investigate(browser,touch);
  assert.deepEqual(result.problems,[]);assert.deepEqual(result.errors,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
