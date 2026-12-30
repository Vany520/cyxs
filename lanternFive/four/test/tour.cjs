const {writeFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {launch,pageFor,start,show,args,out,save,assertLayout,shot,portrait}=require('../../test/browser.cjs');
const {levels}=require('../core/session.mjs');
const {look}=require('../view/eyes.mjs');
const {inputs}=require('./unassisted.cjs');
const mobile=args[3]==='mobile',photos=args[3]==='photos';
const ids=args[2]&&args[2]!=='all'?args[2].split(',').map(Number):levels.map(l=>l.id);
const size=mobile?portrait:{width:1100,height:720};
const report={errors:[],frames:[],issues:[]};
async function view(p,id,side){
  const data=await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const from=document.getElementById('world'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    canvas.width=from.width;canvas.height=from.height;ctx.drawImage(from,0,0);
    const picture=canvas.toDataURL('image/jpeg',.92).split(',')[1];
    canvas.width=148;canvas.height=96;ctx.drawImage(from,0,0,148,96);
    const pixels=new Uint32Array(ctx.getImageData(0,0,148,96).data.buffer);
    const colors=new Set(pixels).size;
    ok({picture,colors});
  }))));
  writeFileSync(join(out,`${id}-${side}.jpg`),Buffer.from(data.picture,'base64'));
  if(data.colors<150)report.issues.push({id,side,colors:data.colors});
  report.frames.push({id,side,colors:data.colors});
}
async function tour(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await p.waitForSelector('#arrival:not([hidden])');await p.waitForTimeout(210);
  await assertLayout(p);await view(p,id,'start');
  if(photos)return;
  const {button,drag}=inputs(p,mobile);
  await button('#arrival [data-act=embark]');await p.waitForSelector('#fieldBook');
  const half=Math.PI/look().speed;
  await drag(half,0);await view(p,id,'rear');
  await button('#perspective');await p.waitForSelector('#game.firstPerson');await view(p,id,'first');
  await drag(half,0);await view(p,id,'south');
  await drag(half/2,0);await view(p,id,'east');
  await drag(half,0);await view(p,id,'west');
  await button('#perspective');await p.waitForSelector('#game:not(.firstPerson)');await p.keyboard.press('c');
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport:size,hasTouch:mobile,isMobile:mobile},report.errors);
  p.setDefaultTimeout(8500);
  try{
    await start(p);
    for(const id of ids){
      await tour(p,id);save('tour.json',report);
      console.log(id,report.frames.length,report.errors.length,report.issues.length);
    }
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.issues,[]);
  }catch(e){await shot(p,'stop');throw e}finally{save('tour.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
