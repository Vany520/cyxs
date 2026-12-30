const assert=require('node:assert/strict');
const {launch,pageFor,portrait,start,show,shot,save,assertLayout}=require('../../test/browser.cjs');
const {hook}=require('../../test/listen.cjs');
const {caseAt}=require('../story/index.mjs');
const {clipping}=require('../story/letters.mjs');
const {secondLook}=require('../story/voices.mjs');
const {route,execute,finished,button,book,wait,witness,reveal,switchSeat}=require('./driver.cjs');
const report={errors:[],checks:[]};
const log=message=>{console.log(message);report.checks.push(message)};
const take=(page,s)=>page.locator(s).tap();
const action=(page,tag)=>take(page,button(tag));
async function readChapter(p){
  const c=caseAt(1);
  await finished(p,1);await witness(p,'truth');
  await action(p,'readFold');await wait(p,'.foldedNote');
  assert.equal(await p.locator('.handLine').count(),1);assert.equal(await p.locator('.missingLeaf').count(),9);
  const letter=await p.locator('.foldedNote').innerText();
  assert.ok(letter.includes(clipping(1).text));assert.ok(!letter.includes(clipping(10).text));
  await witness(p,'letter');await action(p,'caseStory');await action(p,'oldBook');
  await wait(p,'.recto');const text=await p.locator('.spread').innerText();
  assert.ok([c.truth,c.after,...c.finds.map(f=>f.name)].every(t=>text.includes(t)));
  await witness(p,'record');await action(p,'readFold');await take(p,'.backFold');
  await wait(p,'.indices button[aria-current=true]');await take(p,'.indices [data-id="10"]');
  assert.ok(!(await p.locator('.spread').innerText()).includes(caseAt(10).truth));
  await take(p,'#dismiss');await take(p,'#journal');await wait(p,'.finished');
  const choices=await p.locator('.nextClips button').evaluateAll(nodes=>nodes.map(n=>+n.dataset.id));
  assert.deepEqual(choices,[4,2]);await take(p,'.nextClips [data-id="2"]');await wait(p,'#game[data-room="2"]');
  log('回看第一幕完整证据、跳关不剧透、进入小径');
}
async function retry(p){
  await take(p,'#arrival [data-act=embark]');await show(p,1);assert.ok(!await p.isVisible('#arrival'));
  await take(p,'#menu');await action(p,'reset');await action(p,'replay');
  await wait(p,'#game[data-count="0"][data-done=""] #arrival');await witness(p,'again');
  await take(p,'#arrival [data-act=embark]');await take(p,'#journal');await action(p,'oldBook');
  await wait(p,'.keepsakes [data-id="1"]');assert.equal(await p.locator('.caseWho').count(),0);
  await take(p,'#dismiss');log('重玩清掉本幕调查、保留原信与纪念物、开场可重读');
}
async function wrong(p,rev){
  await reveal(p,'bag');
  await take(p,'.reading [data-act=giveClue]');
  const text=await p.locator('#deskResult').innerText();
  assert.ok(text.includes(secondLook(caseAt(1),0)));
  assert.equal(await p.locator('#thread li').count(),0);
  await witness(p,'consult');
  for(const i of [0,3])await take(p,`[data-find="${i}"]`);
  await take(p,'[data-record="~make03"]');await wait(p,`#game[data-rev="${rev+1}"]`);
  assert.match(await p.locator('#deskResult').innerText(),/完好/);
  assert.equal(await p.locator('.caseObjects button').count(),4);
  await witness(p,'wrong');await take(p,'#dismiss');
}
async function first(p){
  const list=await route(1);let rev=0;
  await take(p,'#arrival [data-act=embark]');
  for(const move of list){
    if(move[2]==='~make01')await wrong(p,rev++);
    if(move[2]==='~send2'){
      await execute(p,[0,null,'~send3'],rev++);
      assert.match(await p.locator('#deskResult').innerText(),/没法解释/);
      await witness(p,'wrong-note');
    }
    await execute(p,move,rev++);
  }
  log('拿错材料与递错物证不会消耗或堵住进程');
  await readChapter(p);await retry(p);
}
async function listen(p,silent){
  const sound=p.locator('.matchTrace .listen');
  await p.waitForTimeout(480);await p.evaluate(()=>window.resetMeter());await sound.tap();
  await wait(p,'.matchTrace .beat');await witness(p,silent?'mute':'sound');
  await wait(p,'.matchTrace [aria-pressed=false]');
  const reading=await p.evaluate(()=>window.readMeter());
  const clips=reading.clips.map(c=>c.duration);
  if(silent){assert.equal(reading.peak,0);assert.deepEqual(clips,[])}
  else {assert.ok(reading.peak>.005);assert.deepEqual(clips,[130,130,170])}
  report[silent?'silent':'audio']={clips,peak:reading.peak};
}
async function echo(p){
  await show(p,7);await take(p,'#arrival [data-act=embark]');
  const list=(await route(7)).slice(0,8);
  for(const [rev,move] of list.entries())await execute(p,move,rev);
  await switchSeat(p,0);await reveal(p,'press');await listen(p,false);
  await take(p,'#dismiss');await take(p,'#menu');await action(p,'sound');await take(p,'#dismiss');
  await reveal(p,'press');await listen(p,true);await assertLayout(p);
  log('第七幕声纹两轻一重一歇，静音仍有可见拍点');
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,hasTouch:true,isMobile:true,viewport:portrait},report.errors);
  p.setDefaultTimeout(6000);await p.addInitScript(hook);
  try{
    await start(p);await first(p);await echo(p);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.failure=e.message;await shot(p,'issue');throw e}
  finally{save('desk.json',report)}
}).catch(e=>{console.error(e);process.exitCode=1});
