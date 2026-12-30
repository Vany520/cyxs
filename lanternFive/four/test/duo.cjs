const assert=require('node:assert/strict');
const {launch,service,pageFor,start,portrait,click,visit,shot,assertLayout,save,args}=require('../../test/browser.cjs');
const {wait,button,book,reveal,execute,route,witness,finished}=require('./driver.cjs');
const {caseAt}=require('../story/index.mjs');
const {marginalia}=require('../story/margins.mjs');
const {hook}=require('../../test/listen.cjs');
const {appPage}=require('./app-page.cjs');
const report={errors:[],checks:[],rooms:[]};
const note=message=>{report.checks.push(message);console.log(message)};
const state=(p,seat)=>wait(p,`#game[data-mode=playing][data-seat="${seat}"]`);
const both=(pages,query)=>Promise.all(pages.map(p=>wait(p,query)));
const shut=p=>p.locator('#popup').waitFor({state:'hidden'});
const prefix='cyxs.4.0.';

async function join([a,b],url,android){
  await Promise.all([start(a,url),start(b,android||url)]);
  await witness(a,'host');await witness(b,'mobile');
  await click(a,'#arrival [data-act=team]');await click(a,button('createRoom'));
  await wait(a,'#game[data-mode=waiting]');
  const code=await a.locator('#roomCode').innerText();assert.match(code,/^\d{6}$/);
  await b.tap('#team');
  if(android){
    await b.locator('#roomServer').fill(url);await shot(b,'android-server');
    note('APK 解出页与浏览器不同源，使用同一个房间服务');
  }
  await b.locator('#joinCode').fill(code);await b.tap(button('joinRoom'));
  await Promise.all([state(a,0),state(b,1),shut(a),shut(b)]);
  await click(a,'#arrival [data-act=embark]');await b.tap('#arrival [data-act=embark]');
  note('两个独立窗口创建房间、加入并分席');
}
async function talk([a,b]){
  await click(a,'#puzzle [data-act=giveClue]');
  await wait(b,'#talk[data-unread]');await b.tap('#talk');
  assert.ok((await b.locator('#thread').innerText()).includes(caseAt(1).finds[2].fact));
  await b.tap('[data-phrase=ok]');await wait(a,'#speech1');await b.tap('#foldTalk');
  await Promise.all([reveal(a,'bag'),reveal(b,'story')]);
  await click(a,button('draftQuestion'));
  assert.equal(await a.locator('.deskTalk input').inputValue(),caseAt(1).question);
  assert.ok(!(await b.locator('.deskTalk p').innerText()).includes(caseAt(1).question));
  await b.locator('.deskTalk input').fill('你看那两颗星，像不像 <窗上的> 纸夹？');
  await b.keyboard.press('Enter');await a.locator('.deskTalk p').filter({hasText:'<窗上的>'}).waitFor();
  assert.equal(await a.locator('.deskTalk input').inputValue(),caseAt(1).question);
  await a.locator('.deskTalk input').fill('我来查灯案，你再看一眼床角。');await click(a,button('deskSay'));
  await b.locator('.deskTalk p').filter({hasText:'我来查灯案'}).waitFor();
  await click(a,'#popup [data-act=giveClue]');
  await b.locator('.deskTalk p').filter({hasText:'星孔描图纸'}).waitFor();
  await b.tap(button('history'));await wait(b,'.deskTalk li');
  await inFrame(b,'.deskTalk input');
  assert.match(await b.locator('.deskTalk ol').innerText(),/<窗上的>/);
  assert.equal(await b.locator('.deskTalk ol li').count(),5);
  await witness(b,'discussed');await b.tap(button('history'));
  await witness(b,'discussion');await Promise.all([click(a,'#dismiss'),click(b,'#dismiss')]);
  note('共享拾取、出示证物、快捷回应、提问草稿不自动发送、来信不覆盖输入、本幕历史纯文本');
}
async function inFrame(page,query){
  const visible=await page.locator(query).evaluate(el=>{
    const rect=el.getBoundingClientRect(),area=el.closest('dialog').getBoundingClientRect();
    return rect.top>=area.top&&rect.bottom<=area.bottom;
  });
  assert.ok(visible,`手账窗口遮住了 ${query}`);
}
async function startListening(p){
  await reveal(p,'press');await p.tap(button('draftQuestion'));
  assert.equal(await p.locator('.deskTalk input').inputValue(),caseAt(12).jig.rows[1].note.ask);
  await p.locator('.deskTalk input').fill('');
  await p.evaluate(()=>window.resetMeter());await p.tap('.matchTrace .listen');
  await wait(p,'.matchTrace .beat');
}
async function readMargins(pages,id){
  for(const [seat,p] of pages.entries()){
    await reveal(p,'story');await wait(p,'.oldPencil');
    const lines=await p.locator('.oldPencil p').allInnerTexts();
    assert.deepEqual(lines,[0,1].map(n=>marginalia(id,n).ask));
    await p.locator(button('draftQuestion')).click();await inFrame(p,'.deskTalk input');
    assert.equal(await p.locator('.deskTalk input').inputValue(),lines[seat]);
    await p.locator('.deskTalk input').fill('');
    await witness(p,`margins-${id}-${seat}`);await click(p,'#dismiss');
  }
  note(`第 ${id} 幕双人页边字、分席交流草稿、输入框完整可见`);
}
async function verifyListening(p){
  await wait(p,'.matchTrace [aria-pressed=false]');
  const clips=await p.evaluate(()=>window.readMeter().clips.map(c=>c.duration));
  assert.deepEqual(clips,[130,130,130,130]);
  note('雨院两席并行：一侧刻印，另一侧声纹含停拍连续播放');
}
async function saved(p){
  if(await p.isVisible('#popup'))await click(p,'#dismiss');
  await click(p,'#menu');await click(p,button('storage'));await click(p,button('saveHere'));
  await wait(p,'#savedSlot');assert.match(await p.locator('#savedSlot').innerText(),/已保存/);
  const keys=await p.evaluate(()=>Object.keys(localStorage));
  assert.ok(keys.includes(prefix+'duet'));assert.ok(!keys.includes('cyxs.3.1.duet'));
  await click(p,'#dismiss');
}
async function reconnect([a,b],rev){
  await saved(b);await b.reload();
  await Promise.all([state(b,1),state(a,0),shut(a),shut(b)]);
  await both([a,b],`#game[data-rev="${rev}"][data-count="4"]`);
  await reveal(b,'press');await wait(b,`${book} .handOff`);
  await witness(b,'resume');note('刷新月月窗口，恢复原席、四件物证与单边交接');
}
async function depart([a,b],id){
  await click(a,'#album');await visit(a,id);await both([a,b],'#popup[open][data-kind=consent]');
  await b.tap(button('accept'));await both([a,b],`#game[data-room="${id}"]`);
  await Promise.all([shut(a),shut(b)]);
  await click(a,'#arrival [data-act=embark]');await b.tap('#arrival [data-act=embark]');
}
async function leave([a,b]){
  await click(a,'#team');await click(a,button('leave'));await click(a,button('confirmLeave'));
  await both([a,b],'#game[data-mode=solo][data-room="1"][data-count="0"]');
  note('离开双人房，各自的单人旅程未变');
}
async function restore([a,b]){
  await click(b,'#menu');await click(b,button('storage'));
  await click(b,button('continueTrip'));await click(b,button('takeTrip'));await wait(b,'#roomCode');
  await click(a,'#team');await a.locator('#joinCode').fill(await b.locator('#roomCode').innerText());
  await click(a,button('joinRoom'));await Promise.all([state(a,0),state(b,1)]);
  await both([a,b],'#game[data-count="4"][data-room="1"]');
  await reveal(a,'press');await wait(a,'.sharedOK');await click(a,'#dismiss');
  await reveal(b,'press');await wait(b,'.handOff');await click(b,'#dismiss');
  note('双人存档重开，房主为月月，另一人恢复交过的物证');
}
async function finish(pages,id){
  await Promise.all(pages.map(p=>finished(p,id)));
  for(const [seat,p] of pages.entries()){
    await shot(p,`ending-${id}-${seat}`);await click(p,'#dismiss');
    await assertLayout(p);
  }
}
async function scene(pages,id){
  if(id!==1)await depart(pages,id);
  const steps=await route(id);
  for(const [rev,step] of steps.entries()){
    report.current={id,rev,step};
    await execute(pages[step[0]],step,rev);
    await both(pages,`#game[data-rev="${rev+1}"]`);
    if(id===1&&rev===0)await talk(pages);
    if(id===1&&rev===6)await reconnect(pages,rev+1);
    if(rev===7)await witness(pages[1],`press-${id}`);
    if(id===12&&rev===7)await startListening(pages[1]);
    if(id===12&&rev===9)await verifyListening(pages[1]);
    if(step[2]==='~press'&&step[0]===1)await readMargins(pages,id);
  }
  await finish(pages,id);report.rooms.push(id);note(`两席分别操作并看到 ${id} 结局`);
}
async function play(browser,url,android){
  const a=await pageFor(browser,{},report.errors);
  const b=await pageFor(browser,{hasTouch:true,isMobile:true,viewport:portrait},report.errors);
  await b.addInitScript(hook);
  for(const p of [a,b])p.setDefaultTimeout(14500);
  try{
    await join([a,b],url,android);
    for(const id of (args[2]||'1,4,12,50').split(',').map(Number))await scene([a,b],id);
    await leave([a,b]);await restore([a,b]);await leave([a,b]);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){
    console.error(report.current,report.errors);report.failure=e.message;
    for(const [i,p] of [a,b].entries()){
      console.error(await p.locator('#game').innerText());await shot(p,`issue-${i}`);
    }
    throw e;
  }finally{save('duo.json',report)}
}
appPage(args[3],android=>service(url=>launch(browser=>play(browser,url,android))))
  .catch(e=>{console.error(e);process.exitCode=1});
