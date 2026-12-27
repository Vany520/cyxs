const assert=require('node:assert/strict');
const {launch,pageFor,start,click,shot,save,assertLayout,verifyCollection}=require('./browser.cjs');
const {chapters,optional}=require('../core/voyage.mjs');
const {complete}=require('./pointer.cjs');
const report={errors:[],steps:[],sites:[],forks:[]};
const mainRoad=[1,7,5,4,6,8,9,10,11,13,14,17,12,16,18,20,
  21,23,24,25,27,28,29,30,31,32,35,36,37,38,39,40,41,42,43,46,47,48,49,50];
const sideRoad=[19,3,15,2,26,22,34,33,45,44];
const branch=`[data-act=chapter][data-id="${chapters.length}"]`;
async function choices(page){
  await click(page,'#album');await click(page,branch);
  return page.locator('.print').evaluateAll(items=>items.map(item=>+item.dataset.id));
}
async function along(page,id,i){
  const paths=await choices(page);report.forks.push({id,paths});
  if(!i)assert.deepEqual(paths,[1]);
  assert.ok(paths.includes(id),`${id} 不在信上`);
  if([8,20,28,38,50].includes(id))await shot(page,`fork-${id}`);
  await click(page,'#dismiss');
  if(i)await click(page,`#puzzle [data-act=depart][data-id="${id}"]`);
  await page.waitForSelector(`#game[data-room="${id}"]`);
  await complete([page],id,{report,prefix:'story',physical:false});
  await assertLayout(page);
}
async function play(browser){
  const page=await pageFor(browser,{offline:true},report.errors);
  try{
    await start(page);
    for(const [i,id] of mainRoad.entries())await along(page,id,i);
    assert.deepEqual(await choices(page),optional);
    for(const id of sideRoad){
      await click(page,`.print[data-id="${id}"]`);
      await complete([page],id,{report,prefix:'story',physical:false});
      await choices(page);
    }
    assert.equal(await page.locator('.print').count(),0);
    await click(page,'#popup [data-act=journal]');
    await verifyCollection(page);
    await assertLayout(page);await shot(page,'story-complete');
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.failure=e.message;await shot(page,'story-failed');throw e}
  finally{save('story.json',report);await page.close()}
}
launch(play).catch(e=>{console.error(e);process.exitCode=1});
