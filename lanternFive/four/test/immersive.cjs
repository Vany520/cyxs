const assert=require('node:assert/strict');
const {launch,pageFor,start,service,shot,save,pixels,assertLayout}=require('../../test/browser.cjs');
const report={errors:[],views:[]};
const dimensions=[[1280,800],[390,844],[320,568],[568,320],[844,390],[768,1024]];
const book='#popup[open][data-kind=casebook]';
const step=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
async function photograph(p){
  return p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>{
    const out=document.createElement('canvas');out.width=96;out.height=64;
    const ctx=out.getContext('2d');ctx.drawImage(document.querySelector('#world'),0,0,96,64);
    ok(Array.from(new Uint32Array(ctx.getImageData(0,0,96,64).data.buffer)));
  })));
}
async function follow(p,row){
  const locked=value=>p.waitForFunction(v=>(document.pointerLockElement===document.getElementById('world'))===v,value);
  await p.locator('#mouseLook').click();await locked(true);
  const before=await photograph(p);
  await p.mouse.move(728,395,{steps:4});await step(p);
  const after=await photograph(p);
  row.changed=after.filter((x,i)=>x!==before[i]).length;assert.ok(row.changed>1800);
  await p.keyboard.press('m');await locked(false);await p.waitForSelector(book);
  await p.locator('#dismiss').click();await p.keyboard.press('c');await step(p);
  assert.equal(await p.locator('#game').getAttribute('data-rev'),'0');
}
async function verify(browser,url,[width,height]){
  const touch=width<1000,row={width,height},viewport={width,height};
  const p=await pageFor(browser,{viewport,hasTouch:touch,isMobile:touch},report.errors);
  const press=query=>touch?p.locator(query).tap():p.locator(query).click();
  p.setDefaultTimeout(5400);
  try{
    await start(p,url);await p.waitForTimeout(470);await assertLayout(p);
    await press('#arrival [data-view=eye]');await p.waitForSelector('#game.firstPerson.entering');
    await p.waitForSelector('#arrival [data-view=eye][aria-pressed=true]');await step(p);
    await assertLayout(p);await shot(p,width+'-choose');row.start=await pixels(p);
    await press('#arrival [data-view=orbit]');await p.waitForSelector('#game.entering:not(.firstPerson)');
    await press('#arrival [data-view=eye]');await press('#arrival [data-act=embark]');
    await p.waitForSelector('#fieldBook');await step(p);await assertLayout(p);
    if(!touch)await follow(p,row);
    await press('#journal');await press('button[data-tab=room]');await press('[data-walk=lamp]');
    await p.waitForSelector('#game.clearLens');await p.waitForTimeout(600);await assertLayout(p);
    assert.ok(!await p.isVisible('#puzzle'));await shot(p,width+'-lens');
    await press('#clearLens');await p.waitForSelector('#puzzle');await assertLayout(p);
    await press('#clearLens');await press('#backToField');await p.waitForSelector('#fieldBook');
    assert.equal(await p.locator('#game').getAttribute('data-rev'),'0');
    await press('#perspective');await p.waitForSelector('#game:not(.firstPerson)');
    report.views.push(row);console.log(row);
  }catch(e){await shot(p,width+'-issue');throw e}
  finally{await p.close();save('immersive.json',report)}
}
launch(browser=>service(async url=>{
  for(const size of dimensions)await verify(browser,url,size);
  assert.deepEqual(report.errors,[]);assert.equal(report.views.length,dimensions.length);
})).catch(e=>{console.error(e);process.exitCode=1});
