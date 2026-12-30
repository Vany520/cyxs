const assert=require('node:assert/strict');
const {args,launch,pageFor,start,show,shot,save,local,desktop,portrait,assertLayout}=require('../../test/browser.cjs');
const {route,execute,wait,book,finished}=require('./driver.cjs');
const {inputs}=require('./unassisted.cjs');
const {studio}=require('./line-of-sight.mjs');
const {evidence,sight}=require('../view/evidence.mjs');
const {aim,vantage,look}=require('../view/eyes.mjs');
const {apply,check}=require('./operate.mjs');
const report={errors:[],rounds:[]},sheet=`${book}[data-tab=letter] #postSheet`;
const sizes=args[2]==='small'?[{width:320,height:568},{width:568,height:320}]:[desktop,portrait];
const name=(row,key)=>`${row.id}-${row.width}-${key}`;
const task=key=>`${book} [data-record="~${key}"]`;
const endSite=id=>id===1?'steps':'eaves';
function monitor(){
  const bus=window.__THREE_DEVTOOLS__=new EventTarget();
  bus.addEventListener('observe',({detail:g})=>{
    if(!g.isWebGLRenderer)return;
    const paint=g.render;
    g.render=function(scene,cam){
      const out=paint.call(this,scene,cam);
      if(this.domElement.id==='world')window.returnView=()=>{
        const box=scene.getObjectByName('昨天')||scene.getObjectByName('今天');
        const note=box.getObjectByName('明天的回信');
        const pos=note.getWorldPosition(cam.position.clone()).project(cam);
        const model=scene.getObjectByName('两个人的回信');
        return {offset:Math.hypot(pos.x,pos.y),seen:note.visible,held:!!model,depth:note.position.z,
          seals:model?.children.filter(n=>n.name==='封蜡'&&n.visible).length,
          stars:box.children.filter(n=>n.name==='星印'&&n.visible).length};
      };
      return out;
    };
  });
}
const inspect=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(window.returnView())))));
async function operate(p,row,scene){
  const {tap,drag}=inputs(p,row.touch),{width,height}=p.viewportSize();
  const room=await studio(row.id,evidence),[seat,key,action]=scene.at(-1);
  for(const step of scene.slice(0,-1))apply(room,step);
  const ctx=room.go(seat,key),hit=check(ctx,{key,action},[width,height]);
  assert.ok(hit.spot,`${key}:${action}`);
  await p.keyboard.press('x');await wait(p,'#game.firstPerson.clearLens');await p.waitForTimeout(545);
  if(hit.turn){
    const at=vantage(ctx.p,ctx.base,ctx),a=aim(at,sight(ctx)),b=aim(at,hit.to),speed=look().speed;
    await drag((a.yaw-b.yaw)/speed,(b.pitch-a.pitch)/speed);
  }
  await shot(p,name(row,'before'));await tap(hit.spot);
}
async function approach(p,row){
  const {id,touch}=row,steps=await route(id),scene=steps.slice(0,-3);
  const {button}=inputs(p,touch);
  if(id!==1)await show(p,id);
  await button('#arrival [data-act=embark]');
  for(const [rev,move] of scene.slice(0,-1).entries())await execute(p,move,rev);
  const last=scene.at(-1);
  await wait(p,`#puzzle[data-site=${endSite(id)}] [data-option="${last[2]}"]`);
  await operate(p,row,scene);
  await wait(p,`#game.firstPerson.clearLens[data-rev="${scene.length}"]`);
  await p.waitForTimeout(865);row.after=await inspect(p);await shot(p,name(row,'box'));
  await p.waitForTimeout(850);row.auto=await p.isVisible('#popup');
  assert.ok(row.after.seen&&row.after.offset<.05,JSON.stringify(row));assert.equal(row.auto,false);
  return scene.length;
}
async function handle(p,row){
  const {tap,button,drag}=inputs(p,row.touch),{width,height}=p.viewportSize();
  const center=()=>tap({x:width/2,y:height/2});
  if(row.touch)await center();else await p.keyboard.press('e');
  await wait(p,sheet);await p.waitForTimeout(420);await assertLayout(p);await shot(p,name(row,'blank'));
  assert.ok((await inspect(p)).held);await button('#dismiss');
  await p.waitForSelector('#popup',{state:'hidden'});assert.equal((await inspect(p)).held,false);
  await drag(147,24);await p.waitForTimeout(370);const turned=await inspect(p);
  assert.ok(turned.offset>.2);await p.keyboard.press('c');assert.ok((await inspect(p)).offset<.05);
  await center();await wait(p,sheet);
  await button('#postSheet [data-act=caseStory]');await wait(p,`${book}[data-tab=story]`);
  assert.equal((await inspect(p)).held,false);
  await button(`${book} [data-act=folio]`);await wait(p,sheet);
  await button('#dismiss');await p.waitForSelector('#popup',{state:'hidden'});
  if(row.touch)await button('#liftTrace');else await p.keyboard.press('i');
  await wait(p,sheet);assert.equal((await inspect(p)).held,true);
}
async function sign(p,row,rev){
  const {button}=inputs(p,row.touch),final=row.id===50;
  await button(task('sign0'));await wait(p,`#game[data-rev="${++rev}"]`);
  const one=await inspect(p);assert.equal(one.stars,1);assert.equal(one.seals,1);
  assert.equal(await p.isVisible(task('post')),false);
  if(final){await button(task('sign1'));await wait(p,`#game[data-rev="${++rev}"]`)}
  await button(`${book} [data-act=turnOver]`);await button(task('sign0'));
  await wait(p,`#game[data-rev="${++rev}"]`);await wait(p,task('post'));await p.waitForTimeout(420);
  const pair=await inspect(p);assert.equal(pair.stars,2);assert.equal(pair.seals,2);
  await shot(p,name(row,'sealed'));await assertLayout(p);
  await button(`${book} [data-act=turnOver]`);await wait(p,task('post'));await p.waitForTimeout(310);
  await button(task('post'));await wait(p,`#game[data-rev="${++rev}"]`);
  await p.waitForTimeout(268);row.sent=await inspect(p);await shot(p,name(row,'posting'));
  assert.ok(!row.sent.held&&row.sent.seen&&row.sent.depth<row.after.depth);
  await finished(p,row.id);await button('#dismiss');await p.waitForTimeout(1320);await assertLayout(p);
  row.final=await inspect(p);assert.ok(!row.final.seen&&!row.final.held&&row.final.stars===2);
  assert.equal(await p.isVisible('#popup'),false);row.passed=true;
}
async function play(browser,viewport,id){
  const touch=viewport!==desktop,row={id,width:viewport.width,touch};report.rounds.push(row);
  const p=await pageFor(browser,{viewport,isMobile:touch,hasTouch:touch,offline:true},report.errors);
  p.setDefaultTimeout(6100);
  try{
    await p.addInitScript(monitor);await start(p,local);
    const rev=await approach(p,row);await handle(p,row);await sign(p,row,rev);console.log(row);
  }catch(e){row.error=e.message;await shot(p,name(row,'issue'));console.error(e.message)}
  finally{save('post.json',report);await p.close()}
}
launch(async browser=>{
  for(const size of sizes)for(const id of [1,50])await play(browser,size,id);
  assert.deepEqual(report.errors,[]);assert.ok(report.rounds.every(r=>r.passed));
  report.passed=true;save('post.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
