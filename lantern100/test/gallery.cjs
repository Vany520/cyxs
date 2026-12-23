const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,snap,play,pixels,home,offline}=require('./browser.cjs');

async function frame(p,mode){
  const result=await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
    const c=document.getElementById('world'),small=document.createElement('canvas');
    const w=small.width=320,h=small.height=Math.floor(w*c.height/c.width);
    const ctx=small.getContext('2d');ctx.drawImage(c,0,0,w,h);
    const colors=ctx.getImageData(0,0,w,h).data;
    let min=w,max=0;
    for(let k=0;k<colors.length;k+=4){
      if(Math.abs(colors[k]-242)+Math.abs(colors[k+1]-234)+Math.abs(colors[k+2]-233)<81)continue;
      const x=k/4%w;min=Math.min(min,x);max=Math.max(max,x);
    }
    done({min,max,span:(max-min+1)/w,ratio:c.width/innerWidth});
  })));
  const details=mode+JSON.stringify(result);
  assert.ok(result.ratio>1.46,details);
  if(mode==='face')assert.ok(result.span>.84,details);
  else assert.ok(result.min>0&&result.max<319&&result.max>result.min,details);
}
async function portrait(p,width){
  await p.click('[data-show="0"]');
  assert.ok(await p.isVisible('#detailFace'),'portrait control missing');
  await p.click('#animation');const body=await pixels(p);
  await p.click('#detailFace');await snap(p,'studio-yiyi-face-'+width);
  const face=await pixels(p);assert.notEqual(face.hash,body.hash);
  assert.ok(+await p.inputValue('#magnify')>40);
  await p.click('#moveFocus');const {width:w,height:h}=p.viewportSize();
  await p.mouse.move(w*.5,h*.45);await p.mouse.down();await p.mouse.move(w*.5,h*.19,{steps:5});await p.mouse.up();
  const panned=await pixels(p);assert.notEqual(panned.hash,face.hash);
  await snap(p,'studio-yiyi-bib-'+width);await p.click('#front');
  assert.equal(await p.inputValue('#magnify'),'0');
  await p.click('[data-show="1"]');await p.click('#detailFace');await snap(p,'studio-yueyue-face-'+width);
  if(width<500)await frame(p,'face');
  await p.click('#animation');const before=await pixels(p);await p.waitForTimeout(250);
  assert.notEqual((await pixels(p)).hash,before.hash);
  await p.click('#front');await snap(p,'studio-yueyue-'+width);
  await frame(p,'full');
}
async function gestures(p){
  const {width,height}=p.viewportSize(),x=width*.5,y=height*.42;
  await p.click('#animation');await p.mouse.move(x,y);await p.mouse.wheel(0,-180);
  await p.waitForFunction(()=>Number(document.querySelector('#magnify').value)>0);
  await p.click('#front');const front=await pixels(p);
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-158,y+37,{steps:6});await p.mouse.up();
  assert.notEqual((await pixels(p)).hash,front.hash);await snap(p,'studio-orbit-'+width);
  if(width===390){
    const client=await p.context().newCDPSession(p);
    const touch=(type,spread)=>client.send('Input.dispatchTouchEvent',{type,
      touchPoints:spread?[-1,1].map((d,id)=>({id,x:x+spread*d,y})):[]});
    await touch('touchStart',43);await touch('touchMove',71);await touch('touchMove',120);await touch('touchEnd');
    await p.waitForFunction(()=>Number(document.querySelector('#magnify').value)>70);
    await snap(p,'studio-pinch-'+width);await client.detach();
  }
  await p.click('#front');await p.click('#animation');
}
async function direct(browser){
  for(const [i,key] of ['yiyi','yueyue'].entries()){
    const p=await open(browser,{},offline+'#studio/'+key+'/face');
    assert.equal(await p.getAttribute(`[data-show="${i}"]`,'aria-pressed'),'true');
    assert.ok(+await p.inputValue('#magnify')>40);const old=await pixels(p);
    const other=i?'yiyi':'yueyue';await p.goto(offline+'#studio/'+other+'/face');
    await p.waitForSelector(`[data-show="${1-i}"][aria-pressed=true]`,{timeout:2600});
    assert.notEqual((await pixels(p)).hash,old.hash);
    await p.keyboard.press('Escape');assert.ok(await p.isVisible('#home'));
    assert.equal(new URL(p.url()).hash,'');await p.goto(offline+'#studio');await p.waitForSelector('#atelier');
    assert.equal(await p.getAttribute('[data-show=pair]','aria-pressed'),'true');
    await p.goto(offline+'#studio/38');await p.waitForSelector('#landscapes');
    assert.equal(await p.inputValue('#landscapes'),'38');await pixels(p);p.check();await p.close();
  }
}
async function inspect(p,width){
  const stored=()=>p.evaluate(()=>localStorage.getItem('lantern-voyage-100-v2'));
  const before=await stored();assert.ok(await p.isVisible('#gallery'));await p.click('#gallery');
  await p.waitForSelector('#atelier');const pair=await pixels(p);await snap(p,'studio-'+width);
  await frame(p,'pair');
  await gestures(p);
  await p.click('#rear');await snap(p,'studio-back-'+width);assert.notEqual((await pixels(p)).hash,pair.hash);
  await portrait(p,width);
  await p.click('[data-show="1"]');await p.selectOption('#motions','Run');
  await p.click('#wire');await snap(p,'studio-wire-'+width);await p.click('#wire');
  await p.click('[data-show="prop"]');assert.equal(await p.locator('#inventory option').count(),31);
  await p.selectOption('#inventory','shark');await snap(p,'studio-shark-'+width);
  await p.click('[data-show="map"]');assert.equal(await p.locator('#landscapes option').count(),100);
  for(const n of [1,28,38,100]){
    await p.selectOption('#landscapes',String(n));const start=await pixels(p);
    await snap(p,`studio-${width}-${n}`);await p.click('#rotate');await p.waitForTimeout(360);
    assert.notEqual(start.hash,(await pixels(p)).hash);await p.click('#rotate');
  }
  await p.click('#animation');await p.click('#modelExit');assert.equal(await stored(),before);
  await play(p,1);const game=await pixels(p);assert.equal(game.w,width);await home(p);p.check();
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    await direct(browser);
    for(const [width,height] of [[1280,720],[844,390],[390,844],[320,568]]){
      const p=await open(browser,{viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
      await inspect(p,width);await p.close();console.log('3D workshop',width,height);
    }
    const link=await open(browser,{},offline+'#studio/84');await link.waitForSelector('#atelier');
    assert.equal(await link.inputValue('#landscapes'),'84');await pixels(link);await link.keyboard.press('Escape');
    assert.ok(await link.isVisible('#home'));assert.match(await link.textContent('#selection'),/001/);link.check();
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
