const assert=require('node:assert/strict');
const {launch,pageFor,start,show,shot,save,assertLayout,local,portrait,desktop,args}=require('../../test/browser.cjs');
const {route,execute,walk,switchSeat}=require('./driver.cjs');
const {byId,levels}=require('../core/session.mjs');
const {solveRow}=require('./walk.mjs');
const {applyPlate}=require('../core/plates.mjs');
const {plateNote}=require('../view/pocket.mjs');
const {inPlace}=require('./hand-points.mjs');
const {carry}=require('./carry.cjs');
const touch=args[3]==='touch',viewport=touch?portrait:desktop;
const ids=args[2]==='all'?levels.map(l=>l.id):(args[2]||'1,2,3,5,7').split(',').map(Number);
const report={errors:[],actions:[],passed:[],touch};
const frame=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
const button=(p,sel)=>touch?p.tap(sel):p.click(sel);
const rev=(p,n)=>p.waitForSelector(`#game[data-rev="${n}"]`,{timeout:3800});
const held=(p,n)=>p.waitForSelector(`#traceTray[data-index="${n}"]`);
async function choose(p,index){
  for(let j=0;j<4;j++){
    const id=await p.locator('#traceTray').getAttribute('data-index');
    if(+id===index&&id!==null)return;
    await button(p,'#nextTrace');await p.waitForSelector(`#traceTray[data-index]:not([data-index="${id}"])`);
  }
  throw Error('无法换到物证 '+index);
}
async function free(p){
  if(await p.isVisible('#game.examining'))await button(p,'#lowerTrace');
  if(await p.isVisible('#backToField'))await button(p,'#backToField');
  else if(await p.isVisible('#shut'))await button(p,'#shut');
  await p.waitForSelector('#fieldBook');await p.waitForSelector('#liftTrace');
}
async function make(p,id){
  await free(p);await button(p,'#liftTrace');await p.waitForSelector('#traceTray');
  await choose(p,1);await button(p,'#joinTrace[data-mode=pin]');await held(p,2);
  await button(p,'#joinTrace[data-mode=join]');await rev(p,5);
  await p.locator('#feedback').filter({hasText:'都还完好'}).waitFor();await assertLayout(p);
  await choose(p,0);await p.waitForSelector('#traceTray[data-pinned="1"]');await frame(p);
  await shot(p,`${id}-match`);await button(p,'#joinTrace[data-mode=join]');await rev(p,6);
  await p.waitForSelector('#game:not(.examining)');
}
async function hand(p,ctx,revis){
  const {c,seat}=ctx,index=c.jig.rows[1-seat].note.source;
  await button(p,'#liftTrace');await p.waitForSelector('#traceTray');await choose(p,index);
  await button(p,'#flipTrace');await p.waitForSelector('#traceTray:not([data-side=front])');
  if(!await p.isVisible('#traceTray[data-side=lit]'))await button(p,'#handheld');
  await p.waitForSelector('#passTrace[data-mode=proof]');await p.waitForTimeout(345);
  await shot(p,`${c.id}-${seat}-hand`);await button(p,'#passTrace');await rev(p,revis);
  await p.waitForSelector('#passTrace[data-mode=show]');
}
async function tapPlate(p,ctx,move){
  const area=await p.locator('#handSpace').boundingBox(),viewport=p.viewportSize();
  const spot=inPlace(ctx,move.action,{area,viewport});
  const entry={id:ctx.c.id,seat:ctx.seat,...move,spot};report.current=entry;
  assert.equal(await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id,spot),'handSpace');
  if(touch)await p.touchscreen.tap(spot.x,spot.y);else await p.mouse.click(spot.x,spot.y);
  await rev(p,move.rev+1);await frame(p);
  applyPlate(ctx.c,ctx.file,{seat:ctx.seat,action:move.action});report.actions.push(entry);
}
async function sizes(p,ctx){
  const initial=p.viewportSize();
  for(const [width,height] of [[320,568],[568,320],[667,375],[844,390],[768,1024],[1024,600]]){
    const viewport={width,height};await p.setViewportSize(viewport);await frame(p);await assertLayout(p);
    await shot(p,`size-${ctx.c.id}-${width}`);
    const area=await p.locator('#handSpace').boundingBox();
    const spot=inPlace(ctx,'~press',{area,viewport});
    assert.equal(await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id,spot),'handSpace');
    const bounds=await p.locator('#palm').evaluate(el=>Array.from(el.children,n=>{
      const r=n.getBoundingClientRect();return {id:n.id,t:r.top,b:r.bottom,l:r.left,r:r.right};
    }));
    for(const r of bounds)assert.ok(r.t>=0&&r.b<=height&&r.l>=0&&r.r<=width,JSON.stringify(r));
  }
  await p.setViewportSize(initial);await frame(p);
}
async function engrave(p,ctx,revision){
  const {c,seat}=ctx;
  if(!await p.isVisible('#game.examining'))await button(p,'#liftTrace');
  await button(p,'#joinTrace[data-mode=press]');await p.waitForSelector('#game.onPress #handSpace');await frame(p);
  assert.equal(await p.isVisible('#traceTray'),false);
  if(touch&&seat===1&&[1,13,29,50].includes(c.id))await sizes(p,ctx);
  const note=plateNote(ctx);
  assert.equal(await p.locator('#inkSlip strong').textContent(),note.text);
  assert.equal(await p.locator('#inkSlip p').textContent(),note.rule);
  await assertLayout(p);await shot(p,`${c.id}-${seat}-press`);
  if(c.jig.kind==='echo'){
    await button(p,'#palmSound');await p.waitForSelector('#palmSound[aria-pressed=true]');
    await p.waitForSelector('#palmSound[aria-pressed=false]');
  }
  for(const action of solveRow(c.jig,seat))await tapPlate(p,ctx,{rev:revision++,action});
  await p.waitForSelector('#game:not(.examining)');return revision;
}
async function trial(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await button(p,'[data-act=embark]');const steps=await route(id);
  for(const [i,step] of steps.slice(0,4).entries())await execute(p,step,i);
  await make(p,id);const {story:c,initial}=byId(id),{file}=initial();
  await walk(p,c.tool.key);await button(p,'#clearLens');await p.waitForSelector('#game.clearLens');await p.waitForTimeout(630);
  report.drops??=[];report.drops.push({id,to:await carry(p,{id,seat:1,touch})});
  await rev(p,7);await free(p);await frame(p);
  for(const seat of [1,0]){
    await switchSeat(p,seat);await free(p);await hand(p,{c,seat},9-seat);
    if(seat===1){assert.equal(await p.isVisible('#joinTrace'),false);await free(p)}
  }
  Object.assign(file,{found:[1,1,0,0],maker:1,used:1,shared:[true,true]});
  let revision=9;
  for(const seat of [0,1]){
    await switchSeat(p,seat);revision=await engrave(p,{c,file,seat},revision);
  }
  await p.waitForSelector('#game[data-proof=true]');await shot(p,`${id}-earned`);
  const {insight}=require('../story/insights.mjs');
  assert.equal(await p.locator('#feedback').innerText(),insight(id));
  report.passed.push(id);save('palm.json',report);console.log(id,c.jig.kind,revision);
}
module.exports={choose,free,hand,tapPlate,engrave,make};
if(require.main===module)launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport,isMobile:touch,hasTouch:touch},report.errors);
  p.setDefaultTimeout(7000);
  try{
    await start(p,local+'#eyes');for(const id of ids)await trial(p,id);
    assert.deepEqual(report.passed,ids);assert.deepEqual(report.errors,[]);
  }catch(e){await shot(p,'issue');console.error(report.current,report.errors);throw e}
  finally{save('palm.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
