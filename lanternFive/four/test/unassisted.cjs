const assert=require('node:assert/strict');
const {launch,pageFor,start,shot,pixels,save,desktop,portrait,assertLayout}=require('../../test/browser.cjs');
const {studio}=require('./line-of-sight.mjs');
const {apply,check}=require('./operate.mjs');
const {aim,look,eyes}=require('../view/eyes.mjs');
const {game}=require('../core/session.mjs');
const {evidence,sight}=require('../view/evidence.mjs');
const plan=[
  {seat:0,i:0,where:[.1,.81,-2.86]},
  {seat:0,i:2,where:[-4.58,1.29,-3.02]},
  {seat:1,i:1,where:[2.774,.089,-3.284]},
  {seat:1,i:3,where:[.792,2.536,-3.872]}
];
function inputs(p,touch){
  const {width,height}=p.viewportSize();
  const tap=({x,y})=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const button=id=>touch?p.tap(id):p.click(id);
  async function drag(dx,dy,slow){
    const parts=Math.max(1,Math.ceil(Math.abs(dx)/(width*.74)),Math.ceil(Math.abs(dy)/(height*.58)));
    const c=touch?await p.context().newCDPSession(p):null;
    const event=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
    const x=Math.round((width-dx/parts)/2),y=Math.round((height-dy/parts)/2);
    for(let k=0;k<parts;k++){
      if(touch){
        await event('touchStart',{x,y});await event('touchMove',{x:x+dx/parts,y:y+dy/parts});await event('touchEnd');
      }else{
        const steps=slow?Math.max(3,Math.round(Math.hypot(dx,dy)/parts/9)):3;
        await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx/parts,y+dy/parts,{steps});await p.mouse.up();
      }
    }
    await c?.detach();await p.waitForTimeout(166);
  }
  return {tap,button,drag};
}
function camera(w){
  const direction=w.players.map(p=>({yaw:Math.atan2(p.x,p.z+4.2),pitch:.062}));
  return function turn(seat,where){
    const current=direction[seat],goal=aim(eyes(w.players[seat]),where),arc=current.yaw-goal.yaw;
    return [Math.atan2(Math.sin(arc),Math.cos(arc))/look().speed,(goal.pitch-current.pitch)/look().speed];
  };
}
function recorder(room,gesture,slow){
  const turn=camera(room.w),original=new Map();
  async function face(seat,where){
    let [dx,dy]=turn(seat,where);
    const previous=original.get(seat);
    if(previous){
      const first=turn(seat,previous);
      dx-=first[0];dy-=first[1];
    }
    await gesture.drag(dx,dy,slow);
  }
  function settled(ctx){original.set(ctx.seat,sight(ctx))}
  return {face,settled};
}
async function journey(p,report,slow=false){
  const room=await studio(1,evidence),{width,height}=p.viewportSize(),touch=width<600;
  const input=inputs(p,touch),orientation=recorder(room,input,slow);
  await p.waitForSelector('#game.firstPerson');await p.waitForSelector('#sightLine');
  report.start=await pixels(p);
  for(const {seat,i,where} of plan){
    const {key,name}=room.level.story.finds[i],action='take'+i;
    if(!await p.isVisible(`#game[data-seat="${seat}"]`))await input.button('#swap');
    await p.waitForSelector(`#game[data-seat="${seat}"]`);await orientation.face(seat,where);
    await shot(p,`${width}-look-${i}`);await input.tap({x:width/2,y:height/2});
    await p.locator(`#puzzle[data-site=${key}]:not([hidden])`).waitFor({state:'attached',timeout:5000});
    await p.waitForSelector('#game.clearLens');await p.waitForTimeout(slow?1070:670);
    const ctx=room.go(seat,key),hit=check(ctx,{key,action},[width,height]);
    orientation.settled(ctx);assert.ok(hit.spot&&!hit.turn,`${key}:${action}`);
    await shot(p,`${width}-before-${i}`);await input.tap(hit.spot);
    await p.locator('#feedback').filter({hasText:name}).waitFor({timeout:2900});
    apply(room,[seat,key,action]);await assertLayout(p);await shot(p,`${width}-after-${i}`);
    if(!i)await revealPaper(p,input,slow);
    if(slow)await p.waitForTimeout(980);
    await input.button('#backToField');await p.waitForSelector('#fieldBook');
    game.input(room.w,seat,{type:'close',epoch:room.w.epoch});
    report.collected.push(name);console.log(name,hit.spot);
  }
  await p.waitForSelector('#game[data-count="4"][data-rev="4"]');
  await shot(p,`${width}-all-four`);assert.deepEqual(report.errors,[]);
  return {room,input,orientation,slow,touch,report};
}
async function revealPaper(p,input,slow){
  await input.button('#liftTrace');await p.waitForSelector('#game.examining');
  await p.waitForTimeout(slow?1300:295);await input.button('#flipTrace');
  await p.waitForSelector('#traceTray[data-side=back]');await p.waitForTimeout(slow?1040:278);
  await input.button('#handheld');await p.waitForSelector('#traceTray[data-side=lit]');
  await p.waitForTimeout(slow?2120:213);await shot(p,p.viewportSize().width+'-note');await input.button('#lowerTrace');
}
async function checkBoth(browser){
  for(const viewport of [desktop,portrait]){
    const touch=viewport===portrait,report={errors:[],collected:[]};
    const p=await pageFor(browser,{offline:true,viewport,isMobile:touch,hasTouch:touch},report.errors);
    p.setDefaultTimeout(7400);
    try{
      await start(p);await p.click('[data-view=eye]');await p.click('#arrival [data-act=embark]');
      await journey(p,report);report.passed=true;
    }catch(e){await shot(p,'miss-'+viewport.width);throw e}
    finally{save(`unassisted-${viewport.width}.json`,report);await p.close()}
  }
}
module.exports={journey,inputs};
if(require.main===module)launch(checkBoth).catch(e=>{console.error(e);process.exitCode=1});
