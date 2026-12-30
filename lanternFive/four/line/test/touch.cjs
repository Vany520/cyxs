const assert=require('node:assert/strict');
const {args,launch,pageFor,start,show,shot,local,portrait,pixels,save,assertLayout}=require('../../../test/browser.cjs');
const {book,reveal,execute,wait,switchSeat}=require('../../test/driver.cjs');
const {model,assess}=require('./viewpoints.mjs');

const mobile=args[2]==='phone',viewport=mobile?portrait:{width:1366,height:768};
const ids=args[3]?args[3].split(',').map(Number):[1,2,3,4,5];
const report={mobile,viewport,errors:[],frames:[],taps:[]};
const action=(p,q)=>mobile?p.locator(q).tap():p.locator(q).click();
const tap=(p,{x,y})=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y);
const zoom=p=>p.isVisible('#game.clearLens');
const revision=n=>`#game[data-rev="${n}"]`;
async function walk(p,key){
  const here=`#puzzle[data-site="${key}"]:not([hidden])`;
  if(!await p.locator(here).count()){
    await reveal(p,'room');await action(p,`${book} [data-walk="${key}"]`);
    await p.locator(here).waitFor({state:'attached'});
    await wait(p,'#game.clearLens');await p.waitForTimeout(380);
  }else if(await p.isVisible(book))await action(p,'#dismiss');
  if(!await zoom(p))await action(p,'#clearLens');
  await wait(p,'#game.clearLens');
}
async function receive(p){
  await p.waitForTimeout(1280);
  await shot(p,'mail');await tap(p,{x:viewport.width/2,y:viewport.height/2});
  await wait(p,`${book}[data-tab=letter]`);
}
async function physical(p,record){
  const {id,rev,spot,move:[seat,key,a]}=record;
  await switchSeat(p,seat);await walk(p,key);await p.waitForTimeout(160);
  assert.ok(spot,JSON.stringify(record));
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,spot),'world',a);
  if([0,6,8,10,13,16,21].includes(rev)){
    await shot(p,`${id}-${rev}-${key}`);await assertLayout(p);
  }
  await tap(p,spot);
  await p.locator(revision(rev+1)).waitFor({timeout:3900});
  report.taps.push(record);
  if(a==='run'){
    await p.waitForTimeout(1020);await shot(p,'car-forward');
    await p.waitForTimeout(1310);await shot(p,'car-bridge');
    await p.waitForTimeout(1930);await shot(p,'car-arrival');
  }
}
async function keepsake(p,id){
  const toy=`#popup[open] .toy[data-id="${id}"]`;
  await action(p,`${book} .smallGift`);await wait(p,toy);
  const swap=()=>action(p,`${toy} [data-act=swap]`);
  const use=()=>action(p,`${toy} [data-act=toy] >> nth=0`);
  if(!await p.isVisible('#game[data-seat="0"]'))await swap();
  await wait(p,'#game[data-seat="0"]');await use();await wait(p,`${toy}[data-count="1,0"]`);
  await swap();await wait(p,'#game[data-seat="1"]');await use();await wait(p,`${toy}[data-count="1,1"]`);
  await assertLayout(p);await p.waitForTimeout(330);await shot(p,`${id}-toy`);
  await action(p,`${toy} [data-act=journal]`);await wait(p,'#popup[open][data-kind=journal]');
}
async function play(p,id){
  const scene=await model(id),{width,height}=viewport;
  const {route,problems}=assess(scene,[width,height]);assert.deepEqual(problems,[]);
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await action(p,'#arrival [data-act=embark]');await wait(p,'#game.firstPerson');
  report.frames.push({id,...await pixels(p)});
  // 在主谜题前收走支线来信，离开现场后再从手账中核对。
  const steps=[route.at(-1),...route.slice(0,-1)];
  for(const [rev,{move,spot}] of steps.entries()){
    const record={id,rev,move,spot};report.current=record;
    if(move[1])await physical(p,record);
    else{
      if(id===1&&move[2]==='~sign0'&&!move[0])await receive(p);
      await execute(p,move,rev);
    }
  }
  await wait(p,`${book} .finished`);await assertLayout(p);await shot(p,`${id}-finish`);
  await keepsake(p,id);
  await action(p,'#popup [data-act=postcard]');
  const text=await p.locator('#popup').innerText();assert.ok(text.includes(scene.level.letter),text);
  await shot(p,`${id}-note`);await action(p,'#dismiss');
  console.log(`${id}: ${steps.length} actions, ${report.taps.length} world taps total`);
}
launch(async browser=>{
  const p=await pageFor(browser,{viewport,offline:true,isMobile:mobile,hasTouch:mobile},report.errors);
  p.setDefaultTimeout(9400);
  try{
    await start(p,local+'#eyes');
    for(const id of ids)await play(p,id);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){
    console.error(report.current,report.errors.slice(0,2),await p.locator('#game').evaluate(n=>({...n.dataset})));
    await shot(p,'failure');throw e;
  }finally{save('touch.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
