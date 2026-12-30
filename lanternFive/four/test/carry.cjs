const assert=require('node:assert/strict');
const {Raycaster}=require('three');
const {shot}=require('../../test/browser.cjs');
const {studio,eyeCamera}=require('./line-of-sight.mjs');
const {evidence,sight}=require('../view/evidence.mjs');
const {landsOn}=require('../view/delivery.mjs');
const {apply}=require('./operate.mjs');
const {gather}=require('./walk.mjs');
const frame=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
const hand=touch=>touch?{x:278,y:714}:{x:1066,y:671};
const revision=p=>p.locator('#game').getAttribute('data-rev');

async function spot(id,seat,{width:w,height:h}){
  const room=await studio(id,evidence),story=room.level.story,{key}=story.tool;
  for(const move of [...gather(story),[seat,null,'~make01']])apply(room,move);
  const ctx=room.go(seat,key),camera=eyeCamera(ctx,[w,h],sight(ctx)),ray=new Raycaster();
  const at=(x,y)=>{
    ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera);
    return landsOn(ctx,ray,key);
  };
  const candidates=[];
  for(let r=0;r<=.49;r+=.033){
    const n=r?Math.ceil(r*142):1;
    for(let i=0;i<n;i++){
      const x=Math.round(w*(.5+r*Math.cos(i*Math.PI*2/n)));
      const y=Math.round(h*(.5+r*Math.sin(i*Math.PI*2/n)));
      if(y<136||y>h-76||x<16||x>w-16||x<181&&y>h-240||x>w-205&&y>h-187)continue;
      if(!at(x,y))continue;
      candidates.push({x,y});
      if([at(x+6,y),at(x-6,y),at(x,y-6),at(x,y+6)].every(Boolean))return {x,y};
    }
  }
  assert.ok(candidates.length,`${id} 器具没有有效落点`);return candidates[0];
}
async function drag(p,{touch,slow},{to,cancel,name}){
  const from=hand(touch),cdp=touch?await p.context().newCDPSession(p):null;
  async function move(x,y){
    if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});
    else await p.mouse.move(x,y);
  }
  try{
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
    else{await move(from.x,from.y);await p.mouse.down()}
    const steps=slow?42:4;
    for(let i=1;i<=steps;i++){
      await move(from.x+(to.x-from.x)*i/steps,from.y+(to.y-from.y)*i/steps);
      if(slow)await p.waitForTimeout(17);
    }
    await p.waitForSelector('#world.carrying',{timeout:2200});await frame(p);
    if(name)await shot(p,name);
    if(slow)await p.waitForTimeout(370);
    if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
    else await p.mouse.up();
    await p.waitForSelector('#world:not(.carrying)');await frame(p);
  }finally{await cdp?.detach()}
}
async function carry(p,options){
  const {id,seat,touch,slow}=options,viewport=p.viewportSize(),n=await revision(p);
  const to=await spot(id,seat,viewport);
  assert.equal(await p.evaluate(q=>document.elementFromPoint(q.x,q.y)?.id,to),'world');
  if(id===1&&!slow){
    await drag(p,options,{to:{x:viewport.width-32,y:202}});assert.equal(await revision(p),n);
    if(touch){await drag(p,options,{to,cancel:true});assert.equal(await revision(p),n)}
  }
  await drag(p,options,{to,name:`${id}-${viewport.width}-in-hand`});
  await p.waitForSelector(`#game[data-rev="${+n+1}"]`,{timeout:2700});return to;
}
module.exports={carry,spot};
