const assert=require('node:assert/strict');
const {launch,pageFor,start,show,local,shot,save,desktop,portrait,args}=require('../../test/browser.cjs');
const {route,execute,reveal,isBook,switchSeat,finished}=require('./driver.cjs');
const {studio}=require('./line-of-sight.mjs');
const {check,apply}=require('./operate.mjs');
const {use}=require('./hands.cjs');
const {levels}=require('../core/session.mjs');
const {evidence,sight}=require('../view/evidence.mjs');
const {aim,vantage,look}=require('../view/eyes.mjs');

const touch=args[3]==='touch',viewport=touch?portrait:desktop;
const size=[viewport.width,viewport.height];
const ids=args[2]==='all'?levels.map(l=>l.id):(args[2]||'1').split(',').map(Number);
const report={touch,errors:[],actions:[],passed:[],failures:[]};
const tap=(p,{x,y})=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
const log=()=>save('first-trip.json',report);
const frame=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
const stepTimeout=2700;
async function approach(p,[seat,key]){
  await switchSeat(p,seat);
  const station=`#puzzle[data-site="${key}"]:not([hidden])`;
  if(await p.locator(station).count()){
    if(await isBook(p))await p.locator('#dismiss').click();
  }else{
    await reveal(p,'room');await p.locator(`[data-walk="${key}"]`).click();
    await p.locator(station).waitFor({state:'attached'});
  }
  await p.waitForSelector('#game.firstPerson.clearLens');
  const inMotion=['wheel','eaves','passenger','track','zip','platform','basket','crane','ramp','mapcase'].includes(key);
  await p.waitForTimeout(inMotion?1580:573);
  await p.keyboard.press('c');await frame(p);
}
async function drag(p,{dx,dy}){
  const pieces=Math.max(1,Math.ceil(Math.abs(dx)/(size[0]-.21*size[0])));
  const x=Math.round((size[0]-dx/pieces)/2),y=Math.round((size[1]-dy/pieces)/2);
  const session=touch?await p.context().newCDPSession(p):null;
  for(let i=0;i<pieces;i++){
    const a=x+Math.round(dx/pieces),b=y+Math.round(dy/pieces);
    if(!touch){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b);await p.mouse.up();continue}
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a,y:b}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await session?.detach();await frame(p);
}
function rotation(ctx,to){
  const at=vantage(ctx.p,ctx.base,ctx),here=aim(at,sight(ctx)),there=aim(at,to),speed=look().speed;
  const yaw=here.yaw-there.yaw;
  return {dx:Math.atan2(Math.sin(yaw),Math.cos(yaw))/speed,dy:(there.pitch-here.pitch)/speed};
}
async function physical(p,room,move){
  const [seat,key,action]=move,ctx=room.go(seat,key);
  await approach(p,move);
  const step=report.current;
  if(action==='useKit')step.spot=touch?{x:278,y:714}:{x:1066,y:671};
  else{
    const result=check(ctx,{key,action},size);
    assert.ok(result.spot,JSON.stringify(result));
    if(result.turn){step.drag=rotation(ctx,result.to);await drag(p,step.drag)}
    step.spot=result.spot;
  }
  assert.equal(await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id,step.spot),'world');
  if(args[4]!=='quiet')await shot(p,`${step.id}-${step.rev}-${action}`);
  await tap(p,step.spot);
  await p.waitForSelector(`#game[data-rev="${step.rev+1}"]`,{timeout:stepTimeout});
  const expected=apply(room,move);
  if(action.startsWith('take')&&/^take\d$/.test(action)){
    const name=room.level.story.finds[+action.at(-1)].name;
    assert.ok((await p.locator('#puzzle').textContent()).includes(name),name);
  }else if(!room.s.done&&expected&&await p.locator('#puzzle:not([hidden])').count()){
    assert.ok((await p.locator('#puzzle').textContent()).includes(expected),expected);
  }
}
async function step(p,room,item){
  const {rev,move}=item,[seat,key,action]=move;
  if(key)return physical(p,room,move);
  if(action==='~make01'||action.startsWith('~send')||room.s.file.ending){
    await execute(p,move,rev);apply(room,move);return;
  }
  await switchSeat(p,seat);await reveal(p,'press');
  await p.waitForSelector('.device canvas');
  await use(p,{c:room.level.story,file:room.s.file,seat,rev},action);
}
async function travel(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await p.locator('#arrival [data-act=embark]').click();
  const room=await studio(id,evidence);
  for(const [rev,move] of (await route(id)).entries()){
    const item={id,rev,move};report.current=item;
    await step(p,room,item);report.actions.push(item);
    if(args[4]!=='quiet')console.log(id,rev,move.join(':'),item.spot||'');
  }
  await finished(p,id);await shot(p,`${id}-end`);await p.locator('#dismiss').click();
  report.passed.push(id);console.log('passed',id,report.actions.length);log();
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport,hasTouch:touch,isMobile:touch},report.errors);
  p.setDefaultTimeout(9500);
  try{
    await start(p,local+'#eyes');
    for(const id of ids){
      try{await travel(p,id)}catch(e){
        const info={...report.current,reason:e.message,actual:await p.locator('#puzzle').textContent()};
        report.failures.push(info);console.error(info);await shot(p,`${id}-issue`);log();
        if(await p.isVisible('#dismiss'))await p.locator('#dismiss').click();
      }
    }
    assert.deepEqual(report.errors,[]);assert.equal(report.failures.length,0);assert.deepEqual(report.passed,ids);
  }finally{log();await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
