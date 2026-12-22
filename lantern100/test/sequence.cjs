const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {offline,out}=require('./browser.cjs');
const {run,playOne}=require('./play.mjs');
const {level,num}=require('../core/book.mjs');
const {FPS}=require('../core/game.mjs');

function keyframes(n){
  const frames=[],g=run(n),{s}=g;
  const record=label=>frames.push({s:structuredClone(s),label});
  const until=predicate=>{
    for(let k=0;k<48&&!predicate(s);k++)playOne(g,k%2);
    assert.ok(predicate(s),n+' '+s.stage);
  };
  g.tick(28);record('open');
  if(n===38){
    until(s=>s.flight);g.tick(40);record('hug');g.tick(53);record('spin');
    while(s.flight.name==='spin')g.tick();g.tick(70);record('toss');
    while(s.flight)g.tick();record('land');playOne(g,1);g.tick(55);record('pull');
    while(s.flight)g.tick();
  }else{
    const count=level(n).rounds.length*2;
    for(let j=1;j<=count;j++){
      until(s=>s.places.length>=j);g.tick(42);record('action'+j);
    }
  }
  until(s=>s.finishAt!=null);g.tick(69);record('together');g.tick(4*FPS);record('end');
  return frames;
}
function init(){
  const canvas=document.createElement('canvas'),app=Journey3D.world(canvas,k=>travel.files[k]);app.resize(1280,720);
  window.take=async s=>{
    app.center();app.draw(s,0,.12);await new Promise(done=>setTimeout(done,115));app.draw(s,0,.35);
    return canvas.toDataURL('image/webp',.909).split(',')[1];
  };
}
async function shoot(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const target=path.join(out,'sequence');fs.mkdirSync(target,{recursive:true});
  try{
    const p=await browser.newPage();await p.goto(offline);await p.evaluate(init);
    for(const n of process.env.SCENES?.split(',').map(Number)||[16,24,38,46,54,64,68,74,78,79,84,86,99,100]){
      const shots=keyframes(n);
      for(const [j,{label,s}] of shots.entries()){
        const img=await p.evaluate(v=>window.take(v),s);assert.ok(img.length>24000);
        fs.writeFileSync(path.join(target,`${num(n)}-${j}-${label}.webp`),Buffer.from(img,'base64'));
      }
      console.log(n,shots.length);
    }
  }finally{await browser.close()}
}
if(require.main===module)shoot().catch(e=>{console.error(e);process.exitCode=1});
module.exports={keyframes};
