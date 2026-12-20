const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const dir=path.resolve(process.argv[2]||'dist/lantern3d'),out=path.resolve(process.argv[3]||'dist/qa3d');fs.mkdirSync(out,{recursive:true});
async function test(browser,[width,height]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<500});
  const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  await p.goto(pathToFileURL(path.join(dir,'gallery.html')).href);await p.waitForSelector('#title:not(:empty)');
  async function shot(id){
    await p.waitForTimeout(210);
    const {hash,colors}=await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
      const c=document.createElement('canvas');c.width=110;c.height=64;const ctx=c.getContext('2d');
      ctx.drawImage(document.querySelector('canvas'),0,0,c.width,c.height);const pixels=new Uint32Array(ctx.getImageData(0,0,110,64).data.buffer);
      done({hash:pixels.reduce((h,n)=>(31*h+n)>>>0,0),colors:new Set(pixels).size});
    })));
    assert(colors>30,id+' '+colors);await p.screenshot({path:path.join(out,`model-${id}-${width}.png`)});return hash;
  }
  const start=await shot('pair');await p.click('[data-mode="1"]');await p.click('#back');assert.notEqual(start,await shot('back'));
  await p.selectOption('#motion','Run');const a=await shot('run');assert.notEqual(a,await shot('step'));
  await p.click('[data-mode=level]');await p.selectOption('#list','38');await shot('station');
  await p.click('#wire');await p.click('#next');await shot('rails');await p.click('#wire');await p.selectOption('#list','50');await shot('end');
  assert.equal(await p.locator('#list option').count(),50);assert.deepEqual(errors,[]);await p.close();console.log('gallery pass',width,height);
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});try{for(const size of [[1200,736],[390,844],[844,390]])await test(b,size)}finally{await b.close()}})();
