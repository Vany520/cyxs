const assert=require('node:assert/strict');
const {launch,local,start,pageFor,portrait,assertLayout,pixels,shot,save}=require('../../../test/browser.cjs');
const {execute,book,wait,reveal,walk,route}=require('../../test/driver.cjs');
const {walkthrough}=require('./runbook.mjs');
const {openings}=require('../domain.mjs');

const [, , , ,mode='eye',last='6']=process.argv;
const eye=mode.includes('eye'),phone=mode.includes('phone'),target=Number(last);
async function state(page){
  return page.evaluate(()=>({game:{...document.querySelector('#game')?.dataset},
    title:document.title,modal:document.querySelector('dialog[open]')?.innerText?.slice(0,480),
    panel:document.getElementById('puzzle')?.innerText?.slice(0,310)}));
}
async function visit(page,id){
  await wait(page,`#game[data-room="${id}"]`);
  const title=await page.locator('#episode').innerText();
  assert.equal(title,openings[id-1]?.title||'镜中铅字');
  await page.waitForTimeout(630);
  await shot(page,`${id}-enter`);await assertLayout(page);
  await page.locator('#arrival [data-act=embark]').click();
  const stats=await pixels(page);await shot(page,`${id}-room`);
  return stats;
}
async function end(page,level){
  await wait(page,`${book} .finished`);
  const text=await page.locator(`${book} .finished`).innerText();
  assert.ok(text.includes(level.story.truth)&&text.includes(level.story.after),text);
  assert.ok(!text.includes('undefined'),text);
  await shot(page,`${level.id}-closing`);await assertLayout(page);
  const next=page.locator(`${book} [data-act=depart]`).first();
  assert.equal(await next.getAttribute('data-id'),String(level.id+1));
  if(level.id<target)await next.click();
}
async function inspect(page,tab,name){
  await reveal(page,tab);
  await assertLayout(page);await shot(page,name);
  const display=await page.locator(book).innerText();
  assert.doesNotMatch(display,/undefined|合印|压印/);
}
async function run(page,level){
  const {id}=level,steps=walkthrough(level,false),stats=await visit(page,id);
  for(const [rev,m] of steps.entries()){
    console.log(id,rev,m.join('/'));
    if(eye&&rev===15&&id===1)await page.locator('#puzzle [data-act="folio"].warm').click();
    await execute(page,m,rev);
    if(rev===4)await inspect(page,'bag',`${id}-kit`);
    if(rev===5)await inspect(page,'press',`${id}-notes`);
    if(rev===7)await inspect(page,'press',`${id}-both`);
    if(rev===9){await assertLayout(page);await shot(page,`${id}-panel`)}
  }
  await end(page,level);
  return {id,...stats,actions:steps.length};
}
async function play(browser){
  const errors=[],done=[];
  const page=await pageFor(browser,phone?{viewport:portrait,isMobile:true,hasTouch:true}:{},errors);
  page.setDefaultTimeout(13800);page.on('pageerror',e=>console.warn(e.stack?.slice(0,430)));
  try{
    await start(page,local+(eye?'#eyes':''));
    for(const level of openings.slice(0,target))done.push(await run(page,level));
    if(target>=6){
      const stats=await visit(page,6);await walk(page,'leftDie');
      const steps=await route(6);
      for(const [rev,m] of steps.entries()){
        if(rev===8){
          await reveal(page,'press');
          await page.locator(`${book} [data-act=showKeys][aria-pressed=false]`).click();
        }
        await execute(page,m,rev);
      }
      await wait(page,`${book} .finished`);await shot(page,'6-closing');
      done.push({id:6,...stats,actions:steps.length});
    }
    assert.deepEqual(errors,[]);save('walk',{done,errors});console.log(done);
  }catch(error){
    await shot(page,'failure').catch(()=>{});console.error(await state(page),errors.slice(0,2));throw error;
  }finally{await page.close()}
}
launch(play).catch(e=>{console.error(e);process.exitCode=1});
