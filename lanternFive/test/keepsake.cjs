const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {launch,service,pageFor,start,click,shot,save,show,portrait,assertLayout}=require('./browser.cjs');
const {make,leave}=require('./duet.cjs');
const {cast,approach}=require('./pointer.cjs');
const report={errors:[]},act=name=>`#popup [data-act=${name}]`;
const wait=(p,key)=>p.locator(key).first().waitFor({timeout:12500});
const mail='<b>只有你知道</b> 明天一起去看海。';
async function open(p){await click(p,'#menu');await click(p,act('memories'));await assertLayout(p)}
async function letter(p){
  await open(p);await click(p,act('inbox'));await click(p,act('write'));
  await p.locator('#stationery').fill(mail);await click(p,act('postLetter'));await wait(p,'.envelope');
  await assertLayout(p);await click(p,'#dismiss');
}
async function checkMail(p){
  await wait(p,'#journal[data-mail]');await click(p,'#talk');await click(p,'#letters');
  await click(p,'.envelope');await wait(p,'#letterBody');
  assert.equal(await p.locator('#letterBody').textContent(),mail);assert.equal(await p.locator('#letterBody b').count(),0);
  await shot(p,'letter');await click(p,'#dismiss');
}
async function photo(p){
  await open(p);await click(p,act('shots'));await wait(p,'.snapshot');
  const quality=await p.locator('.snapshot img').first().evaluate(async n=>{
    await n.decode();const c=document.createElement('canvas');c.width=72;c.height=48;const g=c.getContext('2d');
    g.drawImage(n,0,0,72,48);return new Set(new Uint32Array(g.getImageData(0,0,72,48).data.buffer)).size;
  });
  assert.ok(quality>300);await click(p,'.snapshot');await assertLayout(p);await shot(p,'photo');
  const download=p.waitForEvent('download');await click(p,act('develop'));assert.match((await download).suggestedFilename(),/\.webp$/);
  await click(p,'#dismiss');return quality;
}
async function saveHere(p){
  await open(p);await click(p,act('storage'));await click(p,act('saveHere'));await wait(p,'#savedSlot');
  await assertLayout(p);await shot(p,'save');await click(p,'#dismiss');
}
async function resume(p,online){
  await open(p);await click(p,act('storage'));await click(p,`[data-act=continueTrip][data-duo="${online}"]`);
  await click(p,act('takeTrip'));
}
async function chooseFile(p,buffer){
  const opened=p.waitForEvent('filechooser');await click(p,act('importTrip'));
  await (await opened).setFiles({name:'旅行.json',mimeType:'application/json',buffer});
}
async function transfer(browser,url,file){
  const p=await pageFor(browser,{},report.errors);
  try{
    await p.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new Error('已禁用本地存储')}});
    });
    await start(p,url);await show(p,7);await click(p,'#menu');await click(p,act('storage'));
    await click(p,act('saveHere'));await wait(p,'#savedSlot');
    assert.match(await p.locator('#savedSlot').innerText(),/未能保存/);
    await chooseFile(p,Buffer.from('{"trip":{}}'));
    await p.getByText(/无法识别这份存档/).waitFor();
    assert.equal(await p.locator('#game').getAttribute('data-room'),'7');
    await chooseFile(p,file);await wait(p,act('takeTrip'));await click(p,act('takeTrip'));
    await wait(p,'#game[data-room="12"][data-photos="1"]');
    await open(p);await wait(p,'[data-first=lean]');await click(p,act('shots'));await wait(p,'.snapshot');
    await p.locator('.snapshot img').evaluate(n=>n.decode());report.imported=true;
  }finally{await p.close()}
}
async function exportFile(p){
  await click(p,'#talk');await p.locator('#words').fill('仅在此窗口可见');await click(p,'#say');
  await wait(p,'#thread li');await click(p,'#foldTalk');
  await click(p,'#menu');await click(p,act('storage'));const download=p.waitForEvent('download');
  await click(p,act('exportTrip'));const file=await download;
  assert.match(file.suggestedFilename(),/\.json$/);
  const buf=await readFile(await file.path()),data=JSON.parse(buf.toString());
  assert.equal(data.trip.mail[0].text,mail);assert.equal(data.photos.length,1);
  assert.equal(data.trip.thread,undefined);assert.doesNotMatch(buf.toString(),/仅在此窗口可见/);
  await click(p,'#dismiss');report.exportedBytes=buf.length;return buf;
}
async function single(browser,url){
  const p=await pageFor(browser,{viewport:portrait,hasTouch:true,isMobile:true},report.errors);
  try{
    await start(p,url);await click(p,'#menu');assert.equal(await p.locator(act('memories')).count(),1);await click(p,'#dismiss');
    await letter(p);await click(p,'#swap');await checkMail(p);await click(p,'#swap');
    await click(p,'#bond');await click(p,'.orbit [data-action=lean]');await wait(p,'#photo');
    await p.waitForTimeout(1050);await click(p,'#photo');await wait(p,'#game[data-photos="1"]');await click(p,'#release');
    report.colors=await photo(p);await approach(p,cast(1,true)[0],{key:'steps'});
    await click(p,'#peek');await click(p,'[data-option=receive]');await wait(p,'#game[data-rev="1"]');await show(p,12);
    await saveHere(p);const file=await exportFile(p);
    await p.reload();await wait(p,'#game[data-room="1"]');await resume(p,false);
    await wait(p,'#game[data-room="12"][data-photos="1"]');await open(p);await wait(p,'[data-first=lean]');
    await shot(p,'trip');await click(p,'#dismiss');await show(p,1);await approach(p,cast(1,true)[0],{key:'steps'});
    assert.equal(await p.locator('[data-option=receive]').count(),0);await wait(p,'#peek.recorded');report.solo=true;
    await transfer(browser,url,file);
  }catch(e){await shot(p,'failed-save');throw e}finally{await p.close()}
}
async function double(browser,url){
  const pages=await Promise.all([0,1].map(()=>pageFor(browser,{},report.errors))),[a,b]=pages;
  try{
    await make(pages,url);await letter(a);await checkMail(b);
    await open(a);await click(a,act('takePhoto'));for(const p of pages)await wait(p,'#game[data-photos="1"]');
    await saveHere(b);await b.reload();await wait(b,'#game[data-mode=playing][data-seat="1"]');
    await wait(a,'#game[data-mode=playing]');await leave(pages);await resume(b,true);await wait(b,'#roomCode');
    await click(a,'#team');await a.locator('#joinCode').fill(await b.locator('#roomCode').innerText());await click(a,act('joinRoom'));
    await wait(b,'#game[data-seat="1"][data-mode=playing][data-photos="1"]');await open(a);await click(a,act('inbox'));
    await wait(a,'.envelope');assert.match(await a.locator('.envelope').innerText(),/已读/);report.paired=true;
  }catch(e){await shot(a,'failed-a');await shot(b,'failed-b');throw e}
  finally{await Promise.all(pages.map(p=>p.close()))}
}
service(url=>launch(async browser=>{
  try{await single(browser,url);await double(browser,url);assert.deepEqual(report.errors,[]);console.log('信箱、合影、存档、刷新与双席恢复通过')}
  finally{save('memory.json',report)}
})).catch(e=>{console.error(e);process.exitCode=1});
