const assert=require('node:assert/strict');
const {launch,pageFor,start,show,click,shot,assertLayout,save,desktop,portrait,args}=require('./browser.cjs');
const {complete,seatFor}=require('./pointer.cjs');

const touch=args[2]==='touch',physical=args[2]!=='panel',prefix=args[2]||'mouse';
const report={errors:[],steps:[],sites:[],gifts:[],physical,touch};
const choices={1:['rock','paper'],4:['ring','paper'],12:['open','right'],16:['press','lift'],20:['pull','release']};
async function bookmark(page){
  const pin='#popup [data-act=pin]';
  const flip=async id=>{
    await click(page,`.indices [data-id="${id}"]`);
    await page.waitForSelector(`.indices [data-id="${id}"][aria-current=true]`);
  };
  await flip(12);await click(page,pin);await page.waitForSelector(`${pin}.pinned[data-id="12"]`);
  await flip(1);await flip(12);await page.waitForSelector(`${pin}.pinned[data-id="12"]`);
  await click(page,'.keepsakes [data-id="4"]');
  assert.match(await page.locator('.toy p').innerText(),/012.*闷/);
  await click(page,'.toy [data-option=paper]');await click(page,'.toy [data-act=journal]');
  await flip(12);await click(page,'.keepsakes [data-id="4"]');
  assert.match(await page.locator('.toy p').innerText(),/012.*余声/);
  await shot(page,`${prefix}-bookmark`);report.bookmark=true;
}
async function keepsake(page,id){
  await seatFor(page,0);
  await click(page,'#puzzle .gift');
  for(const [i,choice] of choices[id].entries()){
    if(i===1)await click(page,'.toy [data-act=swap]');
    await click(page,`.toy [data-option="${choice}"]`);
    await page.waitForSelector(`.toy[data-count="1,${i}"]`);
    await assertLayout(page);
  }
  await shot(page,`${prefix}-${id}-gift`);
  await click(page,'.toy [data-act=journal]');await assertLayout(page);
  if(id===4)await bookmark(page);
  await click(page,'#dismiss');report.gifts.push(id);
}
async function main(browser){
  const page=await pageFor(browser,{viewport:touch?portrait:desktop,hasTouch:touch,isMobile:touch,offline:true},report.errors);
  try{
    await start(page);
    const ids=args[3]?args[3].split(',').map(Number):[1,4,12,16,20];
    for(const id of ids){
      if(id!==1)await show(page,id);
      await complete([page],id,{physical,touch,report,prefix});
      await page.waitForTimeout(1060);await shot(page,`${prefix}-${id}-end`);
      await keepsake(page,id);
    }
    await click(page,'#album');await assertLayout(page);await shot(page,`${prefix}-album-done`);
    assert.equal(await page.locator('.stamp').count(),ids.length);assert.deepEqual(report.errors,[]);
    report.passed=true;console.log('实测',report.steps.length,report.gifts);
  }catch(e){
    report.issue=e.message;await shot(page,`${prefix}-failed`);
    console.error(await page.locator('#puzzle').innerText(),report.errors);throw e;
  }finally{save(`${prefix}.json`,report)}
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
