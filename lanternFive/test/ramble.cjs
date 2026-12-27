const assert=require('node:assert/strict');
const {launch,service,pageFor,start,click,shot,save,show,pixels,assertLayout,desktop,portrait,args}=require('./browser.cjs');
const {make,ask,leave}=require('./duet.cjs');
const {cast,seatFor,approach,tap,position,locate}=require('./pointer.cjs');
const {locations,parts,walks}=require('./letter-points.mjs');
const {levels}=require('../core/session.mjs');
const touch=args[2]==='touch',duo=args[2]==='duo',prefix=args[2]||'mouse';
const selected=args[3]?levels.filter(l=>args[3].split(',').includes(String(l.id))):levels;
const report={errors:[],steps:[],visits:[],rewards:[],prefix};

async function play(pages,id){
  const pair=cast(id,touch);
  let page=pages[0];
  if(id!==1)await (duo?ask(pages,id):show(page,id));
  await page.waitForTimeout(570);await shot(page,`${prefix}-${id}-wide`);
  for(const [i,[seat,key,action]] of walks[id].entries()){
    page=pages[seat]||pages[0];
    const ctx=pair[seat];
    await seatFor(page,seat);await approach(page,ctx,{key,xyz:locations[key]});
    if(!report.visits.includes(key)){
      report.visits.push(key);await shot(page,`${prefix}-${id}-${key}`);
    }
    await page.waitForSelector(`#puzzle [data-option="${action}"]`,{timeout:4700});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const spot=await locate(page,ctx,{key,action,xyz:parts[key]?.[action]});
    console.log(`触碰 ${id} ${key}/${action} @ ${spot.x},${spot.y}`);
    if(args[3])await shot(page,`${prefix}-${id}-${i}-before`);
    await tap(page,spot,touch);
    await page.waitForSelector(`#game[data-rev="${i+1}"]`,{timeout:4200});
    const expected=ctx.level.apply(ctx.s,{key,seat,action});
    const answer=await page.locator('.action-text').textContent();
    assert.equal(answer,expected,`${id} ${key}/${action} 反馈`);
    report.steps.push({id,seat,key,action,spot,answer});await assertLayout(page);
    console.log(id,key,action,answer);
    if(i===0&&id===16){await page.waitForTimeout(420);await shot(page,`${prefix}-shadows`)}
  }
  await page.waitForSelector('#puzzle [data-option=reprise]',{timeout:4300});
  await page.waitForTimeout(1100);await shot(page,`${prefix}-${id}-solved`);
  const view=await pixels(page);
  if(id===1){
    await tap(page,await position(page,pair[1],[-4.81,1.47,-3.59]),touch);
    await page.waitForSelector('[data-kind=postcard]');await click(page,'#dismiss');
  }
  if(duo)page=pages.find(p=>p!==page);
  await click(page,'#journal');await page.waitForSelector('.letter-stamp',{timeout:4700});
  await assertLayout(page);assert.equal(await page.locator('.letter-stamp').count(),1);
  assert.equal(await page.locator('.keepsakes button').count(),0);
  await shot(page,`${prefix}-${id}-diary`);await click(page,'.letter-stamp');
  await page.waitForSelector('[data-kind=postcard]');await assertLayout(page);
  assert.equal(await page.locator('.reply p').count(),report.rewards.length+1);
  assert.equal(await page.locator('.reply p').first().getAttribute('data-id'),String(id));
  await shot(page,`${prefix}-${id}-card`);await click(page,'[data-act=backPage]');
  await page.waitForSelector(`.indices [data-id="${id}"][aria-current=true]`);await click(page,'#dismiss');
  report.rewards.push({id,...view});
}
async function main(browser){
  const page=await pageFor(browser,{viewport:touch?portrait:desktop,hasTouch:touch,isMobile:touch,offline:true},report.errors);
  try{
    await start(page);page.setDefaultTimeout(10000);
    for(const level of selected)await play([page],level.id);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.failure=String(e);await shot(page,'failed');throw e}
  finally{save('ramble.json',report);await page.close()}
}
async function both(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors)));
  try{
    await make(pages,url);
    for(const level of selected)await play(pages,level.id);
    await leave(pages);assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.failure=String(e);await shot(pages[0],'failed-a');await shot(pages[1],'failed-b');throw e}
  finally{save('ramble.json',report);await Promise.all(pages.map(p=>p.close()))}
}
const task=duo?service(url=>launch(browser=>both(browser,url))):launch(main);
task.catch(e=>{console.error(e);process.exitCode=1});
