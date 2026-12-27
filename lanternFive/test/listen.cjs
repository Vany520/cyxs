const assert=require('node:assert/strict');
const {levels}=require('../core/session.mjs');
const {launch,pageFor,start,click,shot,save,show,pixels,assertLayout,args}=require('./browser.cjs');
const result={errors:[],devices:[]};
const wait=(page,ms)=>page.waitForTimeout(ms);
const press=(page,key)=>page.keyboard.press(key);
const meter=page=>page.evaluate(()=>window.readMeter());
const reset=page=>page.evaluate(()=>window.resetMeter());
const frames=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));

// 只旁接分析节点，不能把探针再接回扬声器。
function hook(){
  const connect=AudioNode.prototype.connect,begin=AudioBufferSourceNode.prototype.start;
  let total=0,live=0,ctx,clips=[],peak=0,ticks=0,samples=0,energy=0,contexts=0;
  const vis=[];document.addEventListener('visibilitychange',()=>vis.push(document.visibilityState));
  AudioNode.prototype.connect=function(target,...rest){
    if(target===this.context.destination){
      ctx=this.context;contexts++;
      const analyser=ctx.createAnalyser();analyser.fftSize=2048;
      const buffer=new Float32Array(analyser.fftSize);connect.call(this,analyser);
      setInterval(()=>{
        analyser.getFloatTimeDomainData(buffer);ticks++;
        for(const v of buffer){peak=Math.max(peak,Math.abs(v));energy+=v*v;samples++}
      },21);
    }
    return connect.call(this,target,...rest);
  };
  AudioBufferSourceNode.prototype.start=function(...inputs){
    if(this.loop){live++;total++;this.addEventListener('ended',()=>live--)}
    else clips.push({time:Math.round(performance.now()),duration:Math.round(this.buffer.duration*1000)});
    return begin.apply(this,inputs);
  };
  window.readMeter=()=>({peak,rms:Math.sqrt(energy/Math.max(1,samples)),ticks,clips,contexts,live,total,vis,state:ctx?.state});
  window.resetMeter=()=>{peak=0;ticks=0;samples=0;energy=0;clips=[]};
}
async function checkJump(page,row,touch){
  await reset(page);
  if(touch)await page.locator('#jump').tap();
  else {await press(page,'Space');await wait(page,98);await press(page,'Space')}
  await wait(page,128);await shot(page,`jump-${row.width}`);
  await page.waitForFunction(()=>window.readMeter().clips.some(c=>c.duration===237),null,{timeout:6500});
  await wait(page,390);row.jump=await meter(page);
  const {peak,clips,state,contexts,live}=row.jump;
  assert.deepEqual(clips.map(c=>c.duration),[278,237]);assert.equal(contexts,1);
  assert.equal(state,'running');assert.ok(peak>.01&&peak<.9);assert.equal(live,1);
  await shot(page,`ground-${row.width}`);
}
async function faders(page,row){
  await click(page,'#menu');await assertLayout(page);await shot(page,`sound-${row.width}`);
  const slider=k=>page.locator(`[data-mix=${k}]`);
  await slider('calm').click();await page.waitForSelector('#game.still');
  for(const k of ['ui','motion','space'])await slider(k).press('Home');
  await click(page,'#dismiss');await wait(page,620);await reset(page);
  await press(page,'Space');await wait(page,1020);row.zero=await meter(page);
  assert.equal(await page.locator('#popup').isVisible(),false,'鼠标关菜单后，空格没有用于跳跃');
  assert.equal(row.zero.peak,0);assert.equal(row.zero.live,0);assert.equal(row.zero.clips.length,0);
  await click(page,'#menu');
  for(const k of ['ui','motion','space'])await slider(k).press('End');
  await slider('calm').click();await click(page,'#dismiss');
}
async function tones(page,row){
  row.tones={};
  for(const [value,expected] of [['soft',[142,185]],['off',[]],['air',[278,237]]]){
    await click(page,'#menu');await click(page,`[data-mix=tone][value=${value}]`);
    await click(page,'#dismiss');await reset(page);await press(page,'Space');
    await wait(page,1260);const m=await meter(page);
    row.tones[value]=m.clips.map(c=>c.duration);assert.deepEqual(row.tones[value],expected);
    assert.ok(m.peak>0&&m.live===1);
  }
}
async function greet(page){
  const {position,cast,tap}=require('./pointer.cjs');
  await tap(page,await position(page,cast(1)[0],[1.12,1.12,1.2]),false);
  await click(page,'.orbit [data-act=wave]');
  await wait(page,560);await shot(page,'greeting');
  const sounds=await meter(page);
  assert.equal(sounds.clips.filter(c=>c.duration===129).length,0,'触碰伙伴不应穿过角色走到地上');
  await wait(page,940);
}
async function silence(page,row){
  await click(page,'#menu');await click(page,'[data-act=sound]');await click(page,'#dismiss');
  await wait(page,615);await reset(page);await press(page,'Space');await wait(page,1150);
  row.off=await meter(page);assert.ok(row.off.ticks>0);assert.equal(row.off.peak,0);assert.equal(row.off.live,0);
  await click(page,'#menu');await click(page,'[data-act=sound]');await click(page,'#dismiss');
  await wait(page,530);await reset(page);await press(page,'Space');await wait(page,1100);
  row.on=await meter(page);assert.ok(row.on.peak>.02);assert.equal(row.on.live,1);
}
async function activities(page,row){
  await reset(page);await page.keyboard.down('d');await wait(page,1000);await page.keyboard.up('d');await frames(page);
  row.walk=await meter(page);assert.ok(row.walk.clips.filter(e=>e.duration===129).length>=1);
  await press(page,'r');await frames(page);
  await click(page,'#menu');await click(page,'[data-act=reset]');await click(page,'[data-act=replay]');
  await wait(page,620);row.replay=await meter(page);assert.equal(row.replay.live,1);
  row.rooms={};
  for(const {id} of [...levels.slice(1),levels[0]]){
    await show(page,id);await wait(page,660);await reset(page);await wait(page,480);
    const m=row.rooms[id]=await meter(page);
    assert.equal(m.live,1);assert.equal(m.contexts,1);assert.ok(m.peak>0&&m.peak<.6);
  }
  // Playwright 始终模拟焦点，这里只覆盖浏览器事件的响应，真实切页另测。
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await wait(page,560);await reset(page);await wait(page,320);row.simulatedHidden=await meter(page);
  assert.equal(row.simulatedHidden.peak,0);assert.equal(row.simulatedHidden.live,0);
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await wait(page,780);row.restored=await meter(page);
  assert.equal(row.restored.live,1);assert.equal(row.restored.contexts,1);
  assert.ok(row.restored.peak>0);
}
async function run(browser,viewport){
  const {width}=viewport,touch=width!==1024,row={width};result.devices.push(row);
  const page=await pageFor(browser,{viewport,hasTouch:touch,isMobile:touch},result.errors);
  try{
    await page.addInitScript(hook);await start(page,args[2]);
    page.setDefaultTimeout(7500);
    row.initial=await meter(page);assert.equal(row.initial.contexts,0);
    await checkJump(page,row,touch);await faders(page,row);await silence(page,row);
    await tones(page,row);
    if(!touch){await greet(page);await activities(page,row)}
    row.canvas=await pixels(page);await assertLayout(page);console.log('音频与动效',width,'通过');
  }catch(e){row.failure=String(e);row.last=await meter(page);await shot(page,`audio-failure-${width}`);throw e}
  finally{await page.close();save('audio.json',result)}
}
module.exports={hook};
if(require.main===module)launch(async browser=>{
  for(const v of [{width:1024,height:600},{width:320,height:568},{width:844,height:390}])await run(browser,v);
  assert.deepEqual(result.errors,[]);result.passed=true;save('audio.json',result);
}).catch(e=>{console.error(e);process.exitCode=1});
