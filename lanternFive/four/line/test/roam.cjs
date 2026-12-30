const assert=require('node:assert/strict');
const {args,launch,pageFor,start,local,portrait,desktop,shot,pixels,assertLayout,save,show}=require('../../../test/browser.cjs');
const {book,button,reveal,wait}=require('../../test/driver.cjs');
const {model,reach}=require('./viewpoints.mjs');
const {openings}=require('../domain.mjs');

const report={errors:[],visits:[],loaded:[]};
const entry=(args[2]||local)+'#eyes';
async function drag(p,dx){
  const {width,height}=p.viewportSize(),x=width/2,y=height/2;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y-18,{steps:6});await p.mouse.up();
}
async function walk(p,touch){
  if(!touch){
    await p.keyboard.down('w');await p.waitForTimeout(160);await drag(p,170);await p.keyboard.up('w');return;
  }
  const c=await p.context().newCDPSession(p),stick=await p.locator('#stick').boundingBox();
  const dispatch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2,up={id:1,x,y:y-39};
  await dispatch('touchStart',{id:1,x,y});await dispatch('touchMove',up);await p.waitForTimeout(200);
  await dispatch('touchStart',up,{id:2,x:126,y:432});await dispatch('touchMove',up,{id:2,x:294,y:416});
  await p.waitForTimeout(176);await dispatch('touchEnd');await c.detach();
  assert.equal(await p.locator('#stick div').evaluate(n=>n.style.transform),'');
}
async function canvas(p){
  return p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
    const c=document.createElement('canvas');c.width=96;c.height=64;
    const g=c.getContext('2d');g.drawImage(document.querySelector('#world'),0,0,c.width,c.height);
    done([...new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)]);
  })));
}
async function measure(p,tag,fn){
  const a=await canvas(p);await fn();await p.waitForTimeout(310);const b=await canvas(p);
  const changed=a.filter((n,i)=>n!==b[i]).length/a.length;
  assert.ok(changed>.32,`${tag} ${changed}`);
  await shot(p,tag);return changed;
}
async function restore(p,name){
  const storage=async()=>{await p.click('#menu');await p.click(button('storage'))};
  await storage();await p.click(button('saveHere'));await wait(p,'#savedSlot');
  assert.ok(await p.evaluate(()=>localStorage.getItem('cyxs.4.1.solo')!=null));
  await p.reload();await wait(p,'#game[data-count="0"]');await storage();
  await p.click(button('continueTrip'));await p.click(button('takeTrip'));await wait(p,'#game[data-count="1"]');
  await reveal(p,'bag');const text=await p.locator(book).innerText();
  assert.ok(text.includes(openings[0].story.finds[1].name),text);await shot(p,name+'-resumed');
  await p.click('#dismiss');report.loaded.push(name);
}
async function board(p,touch){
  const {width,height}=p.viewportSize(),name=touch?'phone':'desktop';
  const tap=({x,y})=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const scene=await model(1),ctx=scene.draw(0,'car');
  await p.click('#arrival [data-act=embark]');await wait(p,'#game.firstPerson');await p.waitForTimeout(350);
  await shot(p,name+'-start');
  await tap(touch?{x:314,y:406}:{x:803,y:388});await wait(p,'#game.clearLens');
  assert.equal(await p.locator('#puzzle').getAttribute('data-site'),'car');
  await p.waitForTimeout(450);await tap(reach(ctx,'take1',[width,height]));
  await wait(p,'#game[data-count="1"]');await shot(p,name+'-found');
  await p.click('#backToField');await wait(p,'#fieldBook');await restore(p,name);
}
async function travel(p,touch){
  const prefix=touch?'phone':'desktop';
  await start(p,entry);await board(p,touch);
  for(const {id,title} of openings){
    if(id>1){await show(p,id);await p.click('#arrival [data-act=embark]')}
    await wait(p,'#game.firstPerson');await assertLayout(p);
    const label=prefix+'-'+id,stats=await pixels(p);
    const view=await measure(p,label+'-walk',()=>walk(p,touch));
    await p.click('#perspective');await wait(p,'#game:not(.firstPerson)');
    const orbit=await measure(p,label+'-orbit',()=>drag(p,touch?-120:-226));
    await assertLayout(p);await p.click('#perspective');await wait(p,'#game.firstPerson');
    report.visits.push({prefix,title,view,orbit,...stats});
    console.log(prefix,id,view.toFixed(3),orbit.toFixed(3));
  }
}
launch(async browser=>{
  for(const touch of [false,true]){
    const p=await pageFor(browser,{viewport:touch?portrait:desktop,hasTouch:touch,isMobile:touch},report.errors);
    p.setDefaultTimeout(7400);
    try{await travel(p,touch)}catch(e){await shot(p,'roam-issue');throw e}
    finally{save('roam.json',report);await p.close()}
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.visits.length,10);report.passed=true;save('roam.json',report);
}).catch(e=>{console.error(e,report.errors);process.exitCode=1});
