const assert=require('node:assert/strict');
const {launch,pageFor,start,click,show,shot,save,pixels,assertLayout}=require('./browser.cjs');
const {approach,cast,seatFor,position,tap}=require('./pointer.cjs');
const {wideA}=require('./points-a.mjs');
const report={errors:[],checks:[],views:[]};
const viewports=[{width:320,height:568},{width:844,height:390}];
const log=text=>{console.log(text);report.checks.push(text)};
const wait=(page,selector)=>page.waitForSelector(selector,{timeout:6500});
const press=(page,key)=>page.keyboard.press(key);
const option=action=>`#puzzle [data-option="${action}"]`;
const closed=page=>page.locator('#puzzle').waitFor({state:'hidden'});
async function change(page,action){
  const rev=Number(await page.locator('#game').getAttribute('data-rev'));
  await click(page,option(action));await wait(page,`#game[data-rev="${rev+1}"]`);
  return page.locator('.action-text').innerText();
}
function watchAudio(){
  window.effects=[];
  const play=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    window.effects.push({time:this.buffer.duration,state:this.context.state});return play.apply(this,args);
  };
}
async function notebook(page){
  await press(page,'m');await wait(page,'.untouched');await press(page,'Escape');
  const [p]=cast(1);await approach(page,p,{key:'steps'});
  const text=await page.locator('.action-text').innerText();
  await press(page,'h');await wait(page,'#peek[aria-pressed=true]');
  const clue=await page.locator('.action-text').innerText();assert.notEqual(text,clue);
  await click(page,'#peek');await wait(page,'#peek[aria-pressed=false]');
  assert.equal(await page.locator('.action-text').innerText(),text);
  await press(page,'h');await press(page,'m');await wait(page,'.jot');
  assert.equal(await page.locator('.jot').count(),1);assert.equal(await page.locator('.jot p').innerText(),clue);
  await press(page,'Escape');await press(page,'1');await wait(page,'#game[data-rev="1"]');
  await press(page,'e');await closed(page);await press(page,'e');await wait(page,'#puzzle[data-site="steps"]');
  await show(page,4);await show(page,1);await approach(page,cast(1)[0],{key:'steps'});
  assert.equal(await page.locator(option('receive')).count(),0);
  await click(page,'#journal');await wait(page,'.jot');await click(page,'#dismiss');
  await click(page,'#menu');await click(page,'[data-act=reset]');await click(page,'[data-act=replay]');
  await closed(page);await click(page,'#journal');await wait(page,'.untouched');await click(page,'#dismiss');
  log('主动细看，切回物件，手账去重；数字键、E、换幕留痕、重玩仅撤该幕记录');
}
async function mouse(page){
  await press(page,'q');await wait(page,'#game[data-seat="1"]');await press(page,'q');
  await wait(page,'#game[data-seat="0"]');await press(page,'r');
  await page.mouse.move(360,232);await page.mouse.down();await page.mouse.move(470,256,{steps:6});
  await page.mouse.up();await page.mouse.wheel(0,-224);await closed(page);
  await press(page,'c');await press(page,'Space');await press(page,'f');
  await page.keyboard.down('w');await page.waitForTimeout(450);await page.keyboard.up('w');
  await press(page,'r');await page.waitForTimeout(760);
  const [p]=cast(1);await tap(page,await position(page,p,[1.77,0,2.5]),false);
  await page.waitForTimeout(1150);await closed(page);await press(page,'r');
  await page.waitForTimeout(900);await press(page,'c');
  await tap(page,await position(page,p,wideA[1].paper),false);
  await wait(page,'#game[data-seat="1"]');await wait(page,'#puzzle[data-site="paper"]');
  await press(page,'Escape');await closed(page);
  log('鼠标旋转、滚轮、移动、地面点击、回正与回到起点后，点另一侧的纸自动换角并走近');
}
async function sound(page){
  const count=()=>page.evaluate(()=>window.effects.length);
  await press(page,'Escape');await wait(page,'#popup[data-kind=menu]');
  const off=await count();assert.ok(off>0);await click(page,'[data-act=sound]');
  await click(page,'#dismiss');await click(page,'#journal');await click(page,'#dismiss');
  await click(page,'#menu');assert.equal(await count(),off);
  await click(page,'[data-act=sound]');await click(page,'#dismiss');
  assert.ok(await count()>off);
  report.audio=await page.evaluate(()=>window.effects);
  assert.ok(report.audio.some(e=>e.state==='running'));
  log('实按触发浏览器 AudioContext、静音不发声，再开启后恢复');
}
async function gesture(page){
  const box=await page.locator('#stick').boundingBox();assert.ok(box);
  const cdp=await page.context().newCDPSession(page);
  const dispatch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await dispatch('touchStart',[[x,y]]);await dispatch('touchMove',[[x+27,y-36]]);
  await page.waitForTimeout(280);assert.match(await page.locator('#stick div').getAttribute('style'),/translate/);
  await dispatch('touchEnd',[]);await page.waitForFunction(()=>!document.querySelector('#stick div').style.transform);
  const {width,height}=page.viewportSize(),u=width/2,v=height*.42;
  await dispatch('touchStart',[[u-41,v],[u+41,v]]);
  await dispatch('touchMove',[[u-71,v],[u+71,v]]);await dispatch('touchEnd',[]);
  await page.waitForTimeout(290);await closed(page);await shot(page,`zoom-${width}`);
  await click(page,'#menu');await click(page,'[data-act=look]');await press(page,'r');
  await page.waitForTimeout(500);await cdp.detach();
}
async function side(page,id,steps){
  await show(page,id);const pair=cast(id,true);
  for(const [seat,key,action,answer] of steps){
    await seatFor(page,seat);await approach(page,pair[seat],{key});
    const line=await change(page,action);assert.match(line,answer);
    pair[seat].level.apply(pair[seat].s,{seat,key,action});await assertLayout(page);
  }
  await shot(page,`extra-${page.viewportSize().width}-${id}`);
}
async function extras(page){
  await side(page,1,[[0,'fog','circle',/圆/],[1,'fog','ears',/耳朵/],[0,'fog','wipe',/雾散/]]);
  await side(page,4,[[0,'sketch','pie',/饼/],[1,'screen','plate',/碎屑|空盘/],[0,'sketch','clear',/饼屑/]]);
  await side(page,12,[[0,'path','spin',/水珠/],[1,'rail','knock',/鼓/],[1,'rail','left',/花盆/],
    [0,'path','step',/湿透/],[1,'rail','right',/积水/],[0,'path','step',/干石/],[0,'path','press',/闩/],[1,'rail','next',/一齿/]]);
  assert.equal(await page.locator('#puzzle .choice').count(),5);
  const panel=await page.locator('#puzzle').evaluate(n=>({height:n.clientHeight,scroll:n.scrollHeight,
    rail:n.querySelector('.rail button').getBoundingClientRect().bottom,edge:n.getBoundingClientRect().bottom}));
  report.views.push({viewport:page.viewportSize(),panel,...await pixels(page)});
  assert.ok(panel.rail<=panel.edge&&panel.scroll<=panel.height+1,JSON.stringify(panel));
  await side(page,16,[[1,'seam','ask',/哪边/],[0,'pig','pat',/中间/]]);
  await side(page,20,[[0,'basket','leaf',/落叶/],[1,'winch','catch',/叶脉/]]);
}
async function run(browser,viewport){
  const touch=!!viewport;
  const opts=touch?{viewport,hasTouch:true,isMobile:true}:{};
  const page=await pageFor(browser,{...opts,offline:true},report.errors);
  try{
    await page.addInitScript(watchAudio);await start(page);
    await click(page,'#team');await wait(page,'#popup[data-kind=team]');
    assert.equal(await page.locator('#joinCode').count(),0);await click(page,'#dismiss');
    if(touch){await gesture(page);await extras(page);log(`${viewport.width} 摇杆、双指、五幕闲趣和雨院误操作恢复`)}
    else{await notebook(page);await mouse(page);await sound(page)}
  }catch(e){await shot(page,`immersion-failed-${page.viewportSize().width}`);throw e}
  finally{await page.close()}
}
async function main(browser){
  try{
    await run(browser);for(const v of viewports)await run(browser,v);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){report.issue=e.message;throw e}
  finally{save('immersion.json',report)}
}
launch(main).catch(e=>{console.error(e);process.exitCode=1});
