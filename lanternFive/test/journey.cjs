const assert=require('node:assert/strict');
const {launch,pageFor,start,show,click,shot,assertLayout,save,desktop,portrait,args,flip,verifyCollection}=require('./browser.cjs');
const {chapters,chapter}=require('../core/voyage.mjs');
const {complete,seatFor,cast,position,tap}=require('./pointer.cjs');
const {positionOnWire,wireIds}=require('../levels/001-charms.mjs');
const {controls}=require('../core/souvenirs.mjs');
const {levels}=require('../core/session.mjs');

const touch=args[2]==='touch',physical=args[2]!=='panel',prefix=args[2]||'mouse';
const report={errors:[],steps:[],sites:[],gifts:[],physical,touch};
const choices={1:['rock','paper'],4:['ring','paper'],12:['open','right'],16:['press','lift'],20:['pull','release']};
async function bookmark(page){
  const pin='#popup [data-act=pin]';
  await flip(page,50);await click(page,pin);await page.waitForSelector(`${pin}.pinned[data-id="50"]`);
  await flip(page,1);await flip(page,50);await page.waitForSelector(`${pin}.pinned[data-id="50"]`);
  await flip(page,1);await click(page,'.keepsakes [data-id="4"]');
  assert.match(await page.locator('.toy p').innerText(),/050.*闷/);
  await click(page,'.toy [data-option=paper]');await click(page,'.toy [data-act=journal]');
  await flip(page,50);await flip(page,1);await click(page,'.keepsakes [data-id="4"]');
  assert.match(await page.locator('.toy p').innerText(),/050.*余声/);
  await shot(page,`${prefix}-bookmark`);report.bookmark=true;
}
async function keepsake(page,id){
  await seatFor(page,0);
  await click(page,'#puzzle .gift');
  const moves=choices[id]||[0,1].map(seat=>controls(id,seat)[0]);
  for(const [i,choice] of moves.entries()){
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
async function home(page){
  await click(page,'#dismiss');await show(page,1);await seatFor(page,0);await page.waitForTimeout(720);
  await shot(page,`${prefix}-window`);report.window=[];
  const wire=wireIds(Object.fromEntries(report.gifts.map(id=>[id,{page:50}])));
  for(const [i,id] of wire.entries()){
    const xyz=positionOnWire(i,wire.length);
    await tap(page,await position(page,cast(1)[0],xyz),touch);
    await page.waitForSelector(`.toy[data-id="${id}"]`,{timeout:4800});
    await assertLayout(page);await click(page,'#dismiss');report.window.push(id);
  }
  await click(page,'#journal');
  await verifyCollection(page);
  for(const id of report.gifts){
    await flip(page,id);
    await click(page,`.keepsakes [data-id="${id}"]`);
    await page.waitForSelector(`.toy[data-id="${id}"]`);
    await click(page,'.toy [data-act=journal]');
    await page.waitForSelector(`.indices [data-id="${id}"][aria-current=true]`);
  }
  await click(page,'#dismiss');
}
async function main(browser){
  const page=await pageFor(browser,{viewport:touch?portrait:desktop,hasTouch:touch,isMobile:touch,offline:true},report.errors);
  try{
    await start(page);
    const ids=args[3]?args[3].split(',').map(Number):levels.map(l=>l.id);
    for(const id of ids){
      if(id!==1)await show(page,id);
      await complete([page],id,{physical,touch,report,prefix});
      await page.waitForTimeout(1060);await shot(page,`${prefix}-${id}-end`);
      await keepsake(page,id);
    }
    await click(page,'#album');await assertLayout(page);await shot(page,`${prefix}-album-done`);
    for(const index of chapters.keys()){
      await click(page,`[data-act=chapter][data-id="${index}"]`);
      assert.equal(await page.locator('.stamp').count(),ids.filter(id=>chapter(id)===index).length);
    }
    assert.deepEqual(report.errors,[]);
    if(!args[3])await home(page);
    assert.deepEqual(report.errors,[]);
    report.passed=true;console.log('实测',report.steps.length,report.gifts);
  }catch(e){
    report.issue=e.message;await shot(page,`${prefix}-failed`);
    console.error(await page.locator('#puzzle').innerText(),report.errors);throw e;
  }finally{save(`${prefix}.json`,report)}
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
