const assert=require('node:assert/strict');
const {launch,pageFor,start,shot,save,args,local,assertLayout,desktop,portrait}=require('../../test/browser.cjs');
const {walk}=require('./driver.cjs');
const {look}=require('../view/eyes.mjs');
const report={errors:[],frames:[]},touch=args[2]==='touch';
const frame=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
const size=touch?portrait:desktop;
async function screen(p,name,previous=[]){
  await frame(p);await shot(p,name);
  const px=await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>{
    const cc=document.createElement('canvas');cc.width=132;cc.height=88;
    const ctx=cc.getContext('2d');ctx.drawImage(document.querySelector('#world'),0,0,132,88);
    ok([...new Uint32Array(ctx.getImageData(0,0,132,88).data.buffer)]);
  })));
  const colors=new Set(px).size,changed=px.filter((x,i)=>x!==previous[i]).length;
  report.frames.push({name,colors,changed});save('look.json',report);console.log(name,colors,changed);
  assert.ok(colors>115,name);if(previous.length)assert.ok(changed>1400,name);
  return px;
}
async function input(p){
  const c=await p.context().newCDPSession(p);
  const dispatch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function drag(dx,dy){
    const x=Math.round((size.width-dx)/2),y=Math.round((size.height-dy)/2);
    if(touch){
      await dispatch('touchStart',{x,y});await dispatch('touchMove',{x:x+dx,y:y+dy});
      await dispatch('touchEnd');return;
    }
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up();
  }
  async function zoom(){
    if(!touch)return p.mouse.wheel(0,-182);
    await dispatch('touchStart',{x:122,y:306},{x:230,y:306});
    await dispatch('touchMove',{x:99,y:306},{x:253,y:306});await dispatch('touchEnd');
  }
  async function turn(){
    const n=touch?2:1;
    for(let j=0;j<n;j++)await drag(Math.round(Math.PI/look().speed/n),0);
  }
  return {drag,turn,zoom,press:sel=>touch?p.locator(sel).tap():p.locator(sel).click()};
}
async function inspect(p){
  const {turn,zoom,drag,press}=await input(p);
  await start(p,local);await p.waitForTimeout(450);await assertLayout(p);
  await press('#arrival [data-act=embark]');await p.waitForSelector('#fieldBook');
  const front=await screen(p,'room');await turn();
  const rear=await screen(p,'orbit',front);await turn();await screen(p,'restored',rear);
  await press('#perspective');await p.waitForSelector('#game.firstPerson');
  const eye=await screen(p,'eyes',front);await turn();const wall=await screen(p,'reverse',eye);
  await press('#swap');await p.waitForSelector('#game[data-seat="1"]');
  const friend=await screen(p,'other',wall);await press('#swap');await screen(p,'return',friend);
  await turn();await drag(0,-209);const above=await screen(p,'ceiling',eye);await drag(0,209);
  await zoom();await screen(p,'zoom',above);await p.keyboard.press('c');
  await walk(p,'lamp');await p.waitForTimeout(550);await screen(p,'desk');await assertLayout(p);
  await press('#clearLens');await p.waitForSelector('#game.clearLens');await screen(p,'drawer');
  const target={x:Math.round(size.width*.56),y:Math.round(size.height*.57)};
  if(touch)await p.touchscreen.tap(target.x,target.y);else await p.mouse.click(target.x,target.y);
  await p.waitForSelector('#game[data-count="1"]',{timeout:2700});
  await p.locator('#feedback').filter({hasText:'短粉笔'}).waitFor({timeout:2100});
  await press('#clearLens');await p.waitForSelector('#puzzle .newClue');await screen(p,'discovery');
  await press('#shut');await p.keyboard.press('x');await p.waitForSelector('#perspective[aria-pressed=false]');
  await screen(p,'exit');assert.deepEqual(report.errors,[]);
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport:size,hasTouch:touch,isMobile:touch},report.errors);
  p.setDefaultTimeout(9000);
  try{await inspect(p)}finally{save('look.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
