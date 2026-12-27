const assert=require('node:assert/strict');
const {launch,pageFor,start,click,shot,show,assertLayout,save,desktop,portrait,pixels}=require('./browser.cjs');
const {cast,position,tap,seatFor}=require('./pointer.cjs');

const report={errors:[],views:[]};
async function capture(page,name){
  await assertLayout(page);
  assert.equal(await page.locator('#puzzle').isVisible(),false,name);
  assert.equal(await page.locator('#game').getAttribute('data-rev'),'0',name);
  const frame=`${page.viewportSize().width}-${name}`;
  await shot(page,frame);
  report.views.push({frame,...await pixels(page)});
}
async function walk(page,ctx,[x,z]){
  const spot=await position(page,ctx,[x,0,z]);
  await tap(page,spot,ctx.touch);await page.waitForTimeout(640);
  Object.assign(ctx.p,{x,z});
}
async function ring(page,touch){
  await show(page,34);
  const pair=cast(34,touch);
  for(const seat of [0,1]){
    await seatFor(page,seat);
    await walk(page,pair[seat],[seat?1.02:-1.02,1.91]);
  }
  await capture(page,'parade');
}
async function fabrics(page,touch,id){
  await show(page,id);await seatFor(page,0);
  await page.waitForTimeout(690);await capture(page,`${id}-closed`);
  const [p]=cast(id,touch);
  await walk(page,p,[-2.08,.24]);await capture(page,`${id}-open`);
  await click(page,'#jump');await page.waitForTimeout(810);
}
async function shore(page,touch){
  for(const id of [24,29,45,50]){
    await show(page,id);await seatFor(page,0);
    const [p]=cast(id,touch);
    await walk(page,p,id===24?[.256,-.871]:id===29?[-3.092,.356]:[-.12,-.412]);
    await page.waitForTimeout(540);
    await click(page,'#jump');await page.waitForTimeout(722);
    await capture(page,`${id}-landing`);
  }
}
async function run(browser,viewport){
  const touch=viewport===portrait;
  const page=await pageFor(browser,{offline:true,hasTouch:touch,isMobile:touch,viewport},report.errors);
  try{
    await start(page);await ring(page,touch);await shore(page,touch);
    for(const id of [42,47])await fabrics(page,touch,id);
    assert.deepEqual(report.errors,[]);
  }catch(e){await shot(page,'failure');throw e}
  finally{await page.close()}
}
launch(async browser=>{
  for(const view of [desktop,portrait])await run(browser,view);
  report.passed=true;console.log(report.views.map(v=>v.frame));
}).catch(e=>{report.failure=e.message;console.error(e);process.exitCode=1}).finally(()=>save('stroll.json',report));
