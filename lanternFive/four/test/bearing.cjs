const assert=require('node:assert/strict');
const {launch,pageFor,start,show,local,portrait,desktop,shot,pixels,save}=require('../../test/browser.cjs');
const {inputs}=require('./unassisted.cjs');
const {look}=require('../view/eyes.mjs');

const report={errors:[],rooms:[],seats:[]},ids=[1,12,27,40,50];
const quarter=Math.PI/(2*look().speed),strideTime=253;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const distance=(a,b)=>Math.hypot(...diff(a,b));
const forward=v=>Math.atan2(-v[0],-v[2]);
const phase=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function instrument(){
  const events=window.__THREE_DEVTOOLS__=new EventTarget();
  events.addEventListener('observe',({detail:renderer})=>{
    if(!renderer.isWebGLRenderer)return;
    const original=renderer.render;
    renderer.render=function(scene,camera){
      const result=original.call(this,scene,camera);
      if(this.domElement.id==='world')window.readEye=()=>({
        at:camera.position.toArray(),dir:camera.getWorldDirection(camera.position.clone()).toArray(),
        fov:camera.fov,eye:camera.isPerspectiveCamera,triangles:this.info.render.triangles
      });
      return result;
    };
  });
}
const sample=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(window.readEye())))));
async function circle(p,touch){
  const {drag}=inputs(p,touch),views=[await sample(p)];
  for(let n=0;n<4;n++){
    await drag(quarter,0);views.push(await sample(p));
  }
  return views;
}
async function stride(p,touch){
  if(!touch){await p.keyboard.down('w');await p.waitForTimeout(strideTime);await p.keyboard.up('w');return}
  const client=await p.context().newCDPSession(p),stick=await p.locator('#stick').boundingBox();
  const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
  await send('touchStart',{x,y});await send('touchMove',{x,y:y-44});await p.waitForTimeout(strideTime);
  await send('touchEnd');await client.detach();
}
async function advance(p,touch){
  const a=await sample(p),name=touch?'stick':'keys';await shot(p,name+'-from');
  await stride(p,touch);const b=await sample(p);await shot(p,name+'-to');
  const delta=diff(b.at,a.at),length=Math.hypot(...delta);
  assert.ok(length>.52&&dot(delta,a.dir)/length>.98,JSON.stringify({a,b}));
  return {a,b,length};
}
async function independent(p,touch){
  const {button,drag}=inputs(p,touch);
  await drag(163,-52);const before=await sample(p);
  await button('#swap');await p.waitForSelector('#game[data-seat="1"]');
  const other=await sample(p);await drag(-128,67);const turned=await sample(p);
  if(touch){await button('#menu');await button('#popup [data-act=look]')}
  else await p.keyboard.press('c');
  const reset=await sample(p);await button('#swap');await p.waitForSelector('#game[data-seat="0"]');
  const after=await sample(p);
  const row={touch,before,after,other,turned,reset,delta:distance(after.dir,before.dir)};
  report.seats.push(row);console.log('回到第一席的视线误差',touch,row.delta);
  assert.ok(distance(other.dir,turned.dir)>.3&&distance(other.dir,reset.dir)<.001);
  await p.keyboard.press('c');
}
async function room(p,touch,id){
  if(id!==1)await show(p,id);
  const {button}=inputs(p,touch);
  await button('#arrival [data-act=embark]');await p.waitForSelector('#sightLine');
  const views=await circle(p,touch),start=views[0];
  let radians=0;
  for(const [i,v] of views.entries()){
    assert.ok(v.eye&&v.triangles>1000&&distance(start.at,v.at)<.01);
    if(i)radians+=phase(forward(views[i-1].dir),forward(v.dir));
  }
  const degrees=radians*180/Math.PI;
  assert.ok(Math.abs(degrees-360)<1&&dot(start.dir,views[2].dir)<-.97);
  const moving=await pixels(p),row={id,touch,views,degrees,moving};
  if(id===1){row.walk=await advance(p,touch);await independent(p,touch)}
  await button('#perspective');await p.waitForSelector('#game:not(.firstPerson)');
  const orbit=await circle(p,touch);row.orbit=orbit;
  assert.ok(distance(orbit[0].at,orbit[2].at)>4&&distance(orbit[0].at,orbit[4].at)<.4);
  await button('#perspective');await p.waitForSelector('#sightLine');
  console.log(id,touch,degrees,row.walk?.length||'');report.rooms.push(row);
  save('bearing.json',report);
}
launch(async browser=>{
  for(const touch of [false,true]){
    const viewport=touch?portrait:desktop;
    const p=await pageFor(browser,{offline:true,viewport,hasTouch:touch,isMobile:touch},report.errors);
    p.setDefaultTimeout(7000);
    try{
      await p.addInitScript(instrument);await start(p,local+'#eyes');
      for(const id of ids)await room(p,touch,id);
    }catch(e){await shot(p,'bearing-issue');throw e}
    finally{save('bearing.json',report);await p.close()}
  }
  assert.deepEqual(report.errors,[]);assert.ok(report.seats.every(row=>row.delta<.001));
  report.passed=true;save('bearing.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
