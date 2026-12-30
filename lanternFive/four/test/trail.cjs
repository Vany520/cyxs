const assert=require('node:assert/strict');
const {launch,pageFor,start,local,desktop,portrait,shot,save,assertLayout}=require('../../test/browser.cjs');
const {journey}=require('./unassisted.cjs');
const {carry}=require('./carry.cjs');
const {apply,check}=require('./operate.mjs');
const {game}=require('../core/session.mjs');
const {insight}=require('../story/insights.mjs');
const {inPlace}=require('./hand-points.mjs');
const {solveRow,routeOf,closeCase}=require('./walk.mjs');
const {execute,finished}=require('./driver.cjs');
const where={steps:[3.418,1.256,-4.474],paper:[.31,2.457,-4.129],lamp:[-1.482,1.072,-3.312]};
const wait=(p,q)=>p.waitForSelector(q,{timeout:4900});
const trace=(p,i)=>wait(p,`#traceTray[data-index="${i}"]`);
const frame=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));

function traveller(p,journey){
  const {room,input,orientation,slow,report}=journey,viewport=p.viewportSize();
  const {width,height}=viewport,rest=(ms=830,brief=108)=>p.waitForTimeout(slow?ms:brief);
  const photo=name=>shot(p,width+'-'+name);
  async function turn(seat){
    const target=`#game[data-seat="${seat}"]`;
    if(await p.isVisible(target))return;
    await input.button('#swap');await wait(p,target);await rest(550);
  }
  async function step(move){
    await wait(p,`#game[data-rev="${room.w.rev+1}"]`);
    apply(room,move);report.moves.push(move);await frame(p);
    assert.equal(await p.locator('#popup[open][data-kind=casebook]').count(),0);
  }
  async function close(seat){
    await input.button('#backToField');await wait(p,'#fieldBook');
    game.input(room.w,seat,{type:'close',epoch:room.w.epoch});
  }
  async function approach(seat,key){
    await turn(seat);
    if(room.w.players[seat].item===key)return room.draw(seat,key);
    await orientation.face(seat,where[key]);await rest(430);await photo('approach-'+room.w.rev+'-'+key);
    await input.tap({x:width/2,y:height/2});
    await p.locator(`#puzzle[data-site=${key}]:not([hidden])`).waitFor({state:'attached',timeout:4700});
    await wait(p,'#game.clearLens');await rest(940,620);
    const ctx=room.go(seat,key);orientation.settled(ctx);return ctx;
  }
  return {...journey,button:input.button,tap:input.tap,turn,step,close,approach,rest,photo,viewport};
}
async function tool(p,t){
  const {button,room,rest,step,photo}=t;
  await button('#liftTrace');await trace(p,0);await rest();
  await button('#nextTrace');await trace(p,1);await rest();
  await button('#joinTrace[data-mode=pin]');await trace(p,2);await rest();
  await button('#joinTrace[data-mode=join]');await step([1,null,'~make12']);
  assert.equal(room.s.file.maker,-1);await p.getByText(/都还完好/).first().waitFor();await rest(1300);
  await button('#nextTrace');await trace(p,3);await rest(440);await button('#nextTrace');await trace(p,0);
  await wait(p,'#traceTray[data-pinned="1"]');await photo('match');await rest(1320);
  await button('#joinTrace[data-mode=join]');await step([1,null,'~make01']);
  await wait(p,'#game:not(.examining)');await rest(1280);
  await t.approach(1,'steps');await photo('rub');
  await carry(p,{id:1,seat:1,touch:t.touch,slow:t.slow});await step([1,'steps','useKit']);
  await p.locator('#feedback').filter({hasText:room.level.story.tool.effect}).waitFor();
  await rest(2250);await t.close(1);
}
async function pass(p,t,seat){
  const {room,turn,button,rest,step}=t,source=room.level.story.jig.rows[1-seat].note.source;
  await turn(seat);await button('#liftTrace');await trace(p,0);
  for(let i=0;i<source;i++){await button('#nextTrace');await trace(p,i+1);await rest(320)}
  await rest(720);await button('#flipTrace');await wait(p,'#traceTray:not([data-side=front])');await rest(590);
  if(!await p.isVisible('#traceTray[data-side=lit]'))await button('#handheld');
  await wait(p,'#passTrace[data-mode=proof]');await t.photo(`transmit-${seat}`);await rest(1640);
  await button('#passTrace');await step([seat,null,`~send${source}`]);await rest(850);
  if(seat)await button('#lowerTrace');
}
async function print(p,t,seat){
  const {room,button,rest,step,viewport,tap}=t,c=room.level.story,ctx={c,file:room.s.file,seat};
  await t.turn(seat);
  if(!await p.isVisible('#traceTray'))await button('#liftTrace');
  await button('#joinTrace[data-mode=press]');await wait(p,'#handSpace');await rest(1120);await frame(p);
  await t.photo(`palm-${seat}`);await assertLayout(p);
  for(const action of solveRow(c.jig,seat)){
    const area=await p.locator('#handSpace').boundingBox();
    const spot=inPlace(ctx,action,{area,viewport});await tap(spot);await step([seat,null,action]);await rest(640);
  }
  await wait(p,'#game:not(.examining)');await rest(580);
}
async function assemble(p,journey){
  const t=traveller(p,journey);t.report.moves=[];
  await tool(p,t);await pass(p,t,1);await pass(p,t,0);await print(p,t,0);await print(p,t,1);
  await wait(p,'#game[data-proof=true]');assert.equal(await p.locator('#feedback').innerText(),insight(1));
  await t.photo('inference');await t.rest(1420);return t;
}
async function unlock(p,t){
  const {viewport:{width,height},tap,photo,step,rest,approach,room}=t;
  const moves=await routeOf(1);
  for(const [i,move] of moves.entries()){
    const [seat,key,action]=move;
    const ctx=await approach(seat,key),hit=check(ctx,{key,action},[width,height]);
    assert.ok(hit.spot&&!hit.turn,action);await photo('before-'+i+'-'+action);
    await tap(hit.spot);await step(move);await rest(970,575);
    if(moves[i+1]&&moves[i+1][1]!==key)await t.close(seat);
  }
  assert.ok(room.s.file.ending);await rest(690,346);await photo('open-door');
  await tap({x:width/2,y:height/2});await wait(p,'#postSheet');await rest(1600,312);await photo('receipt');
  for(const move of closeCase(1)){
    await execute(p,move,room.w.rev++);
    if(move[2]==='~post')continue;
    await rest(1460,213);await photo('sign-'+move[0]);
  }
  await finished(p,1);await photo('letter');await rest(1660);
}
async function test(browser){
  for(const viewport of [desktop,portrait]){
    const touch=viewport===portrait,report={collected:[],errors:[]};
    const p=await pageFor(browser,{offline:true,viewport,hasTouch:touch,isMobile:touch},report.errors);
    p.setDefaultTimeout(6500);
    try{
      await start(p,local+'#eyes');await p.click('[data-act=embark]');
      const route=await journey(p,report);const t=await assemble(p,route);await unlock(p,t);
      assert.deepEqual(report.errors,[]);report.passed=true;console.log(viewport.width,'从现场操作到回信',report.moves.length+4);
    }catch(e){await shot(p,'halt-'+viewport.width);throw e}
    finally{save(`path-${viewport.width}.json`,report);await p.close()}
  }
}
module.exports={assemble,unlock};
if(require.main===module)launch(test).catch(e=>{console.error(e);process.exitCode=1});
