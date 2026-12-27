const assert=require('node:assert/strict');
const {launch,pageFor,start,click,show,shot,save,assertLayout,desktop,portrait}=require('./browser.cjs');
const {cast,approach,locate,tap}=require('./pointer.cjs');
const {build}=require('../levels/s001.mjs');
const report={errors:[],checks:[]};
const option=action=>`#puzzle [data-option="${action}"]`;
async function fog(page,touch){
  const ctx=cast(1,touch)[0],key='fog';
  ctx.view=build({level:ctx.level});
  await approach(page,ctx,{key});
  for(const [i,action] of ['circle','ears','wipe'].entries()){
    await page.waitForSelector(option(action));
    const spot=await locate(page,ctx,{key,action});
    await tap(page,spot,touch);
    await page.waitForSelector(`#game[data-rev="${i+1}"]`,{timeout:4500});
    ctx.level.apply(ctx.s,{key,action,seat:0});
    if(i===1)await shot(page,touch?'touch-fog':'mouse-fog');
  }
  await page.waitForSelector(option('circle'));await assertLayout(page);
}
async function weighed(page,touch){
  const ctx=cast(5,touch)[0];
  await show(page,5);await approach(page,ctx,{key:'bags'});
  await click(page,option('cloth'));await click(page,'#peek');
  await page.waitForSelector('#peek.recorded');await click(page,option('two'));
  await page.waitForSelector('#game[data-rev="2"]');
  for(const id of [8,17,10,20,5])await show(page,id);
  await approach(page,cast(5,touch)[0],{key:'bags'});
  assert.match(await page.locator('.action-text').innerText(),/左3格，右0格/);
  assert.equal(await page.locator(option('cloth')).count(),0);
  await click(page,'#journal');assert.equal(await page.locator('.jot').count(),1);
  assert.match(await page.locator('.jot p').innerText(),/铜扣/);
  await click(page,'#dismiss');await click(page,option('two'));
  await page.waitForSelector('#game[data-rev="1"]');
  assert.equal(await page.locator(option('two')).innerText(),'放入二点袋');
  await shot(page,touch?'touch-weight':'mouse-weight');await assertLayout(page);
}
async function run(browser,viewport){
  const touch=viewport===portrait;
  const page=await pageFor(browser,{viewport,offline:true,hasTouch:touch,isMobile:touch},report.errors);
  page.setDefaultTimeout(10000);
  try{
    await start(page);await fog(page,touch);await weighed(page,touch);
    report.checks.push({width:viewport.width,fog:true,notes:true,progress:true,undo:true});
  }catch(e){report.issue=e.message;await shot(page,'failed');throw e}
  finally{await page.close()}
}
launch(async browser=>{
  for(const viewport of [desktop,portrait])await run(browser,viewport);
  assert.deepEqual(report.errors,[]);report.passed=true;
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>save('revisit.json',report));
