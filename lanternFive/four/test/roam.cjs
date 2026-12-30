const assert=require('node:assert/strict');
const {launch,pageFor,start,local,pixels,desktop,portrait,shot,save,assertLayout}=require('../../test/browser.cjs');
const {route,execute,walk}=require('./driver.cjs');
const {byId}=require('../core/session.mjs');
const {hook}=require('../../test/listen.cjs');
const report={errors:[],trips:[]};
const frame=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
const click=(p,touch,{x,y})=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
const hand=touch=>touch?{x:278,y:714}:{x:1066,y:671};
async function mean(p){
  return p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>{
    const tex=document.getElementById('world'),c=document.createElement('canvas');c.width=160;c.height=100;
    const g=c.getContext('2d');g.drawImage(tex,0,0,160,100);
    const rgba=g.getImageData(15,18,104,65).data;
    let sum=0;
    for(let i=0;i<rgba.length;i+=4)sum+=rgba[i]+rgba[i+1]+rgba[i+2];
    ok(sum*4/(3*rgba.length));
  })));
}
async function walkAndTurn(p,touch){
  if(!touch){
    await p.keyboard.down('w');await p.waitForTimeout(150);
    await p.mouse.move(600,450);await p.mouse.down();await p.mouse.move(754,430,{steps:5});
    await p.mouse.up();await p.waitForTimeout(280);await p.keyboard.up('w');return;
  }
  const c=await p.context().newCDPSession(p),stick=await p.locator('#stick').boundingBox();
  const event=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2,stickUp={id:1,x,y:y-36};
  await event('touchStart',{id:1,x,y});await event('touchMove',stickUp);
  await p.waitForTimeout(173);
  await event('touchStart',stickUp,{id:2,x:162,y:388});
  await event('touchMove',stickUp,{id:2,x:318,y:368});await p.waitForTimeout(283);
  await event('touchEnd');await c.detach();
  assert.equal(await p.locator('#stick div').evaluate(n=>n.style.transform),'');
}
async function roam(p,touch){
  const name=touch?'thumb':'keys',row={name};report.trips.push(row);
  await p.addInitScript(hook);await start(p,local+'#eyes');await p.locator('[data-act=embark]').click();
  await p.waitForSelector('#sightLine');await assertLayout(p);
  row.start=await pixels(p);await shot(p,name+'-front');await walkAndTurn(p,touch);
  row.walk=await pixels(p);await shot(p,name+'-walk');
  await p.keyboard.press('r');await p.keyboard.press('c');await frame(p);
  const desk=touch?{x:143,y:424}:{x:562,y:413};
  await click(p,touch,desk);await p.waitForSelector('#game.clearLens');
  assert.equal(await p.locator('#puzzle').getAttribute('data-site'),'lamp');
  await p.waitForTimeout(720);await shot(p,name+'-dark');row.before=await mean(p);
  await p.evaluate(()=>window.resetMeter());await click(p,touch,hand(touch));await frame(p);
  row.after=await mean(p);await shot(p,name+'-lit');
  row.sound=await p.evaluate(()=>window.readMeter().clips.map(c=>c.duration));
  assert.ok(row.after>row.before+1.5,JSON.stringify(row));assert.ok(row.sound.length);
  await click(p,touch,hand(touch));await frame(p);row.off=await mean(p);
  assert.ok(Math.abs(row.off-row.before)<1.5);await p.keyboard.press('Escape');
  await p.locator('#puzzle').waitFor({state:'hidden'});await p.waitForSelector('#fieldBook');
}
async function trial(p,touch){
  const key='lamp',c=byId(1).story;
  await p.keyboard.press('x');
  for(const [i,step] of (await route(1)).slice(0,5).entries())await execute(p,step,i);
  await walk(p,key);await p.keyboard.press('x');await p.waitForSelector('#game.clearLens');
  await p.waitForTimeout(500);await click(p,touch,hand(touch));
  await p.locator('#feedback').filter({hasText:'这里用不上'}).waitFor();
  assert.equal(await p.locator('#game').getAttribute('data-rev'),'6');
  await p.locator('#clearLens').click();await walk(p,c.tool.key);
  await p.locator('#clearLens').click();await p.waitForSelector('#game.clearLens');
  await p.waitForTimeout(580);await click(p,touch,hand(touch));
  await p.locator('#feedback').filter({hasText:c.tool.effect}).waitFor();
  await shot(p,touch?'thumb-use':'key-use');
  assert.equal(await p.locator('#game').getAttribute('data-rev'),'7');
}
launch(async browser=>{
  for(const touch of [false,true]){
    const p=await pageFor(browser,{offline:true,viewport:touch?portrait:desktop,isMobile:touch,hasTouch:touch},report.errors);
    p.setDefaultTimeout(5700);
    try{await roam(p,touch);await trial(p,touch);console.log(report.trips.at(-1))}
    catch(e){await shot(p,`stop-${+touch}`);throw e}
    finally{save('roam.json',report);await p.close()}
  }
  assert.deepEqual(report.errors,[]);report.passed=true;save('roam.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
