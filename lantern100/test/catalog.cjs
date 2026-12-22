const fs=require('node:fs'),path=require('node:path');
const {fileURLToPath,pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const {pixels}=require('./browser.cjs');
const assert=require('node:assert/strict');
const base=path.resolve(process.argv[2]),url=pathToFileURL(path.join(base,'百关图鉴.html')).href;
const output=path.resolve(__dirname,'../../dist/check100');

async function all(p){
  const summary=await p.evaluate(async()=>{
    const $=s=>document.querySelector(s),links=new Set(),names=new Set();
    const points=async()=>{
      document.querySelectorAll('a[href]').forEach(a=>links.add(a.href));
      for(const image of document.querySelectorAll('img[src]')){
        await image.decode();if(!image.naturalWidth)throw Error(image.src);links.add(image.src);
      }
    };
    for(const tab of document.querySelectorAll('#pages button')){
      tab.click();$('#start').click();await points();$('#end').click();await points();
      for(const el of document.querySelectorAll('article button')){
        el.click();names.add($('#title').textContent);
        for(const b of document.querySelectorAll('#film button')){b.click();await points()}
        $('#exit').click();
      }
    }
    return {urls:[...links],count:names.size};
  });
  assert.equal(summary.count,100);assert.equal(summary.urls.filter(x=>x.endsWith('.glb')).length,100);
  for(const file of summary.urls){
    const location=fileURLToPath(file);
    assert.ok(!path.relative(base,location).startsWith('..'));assert.ok(fs.statSync(location).size>0,location);
  }
  console.log('Catalog',summary.count,'scenes,',summary.urls.length,'local links');
}
async function inspect(p,width){
  await p.selectOption('#chapter','8');await p.click('#start');
  const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  assert.ok(await fit());await p.screenshot({path:path.join(output,'catalog-'+width+'.png')});
  await p.getByRole('button',{name:'这次你弹给我听'}).click();await p.waitForSelector('#detail');
  await p.locator('#film button').nth(1).click();await p.locator('#scene').evaluate(n=>n.decode());
  assert.ok(await fit());await p.screenshot({path:path.join(output,'catalog-detail-'+width+'.png')});
  await p.click('#orbit');await p.waitForSelector('#atelier');await pixels(p);
  assert.equal(await p.inputValue('#landscapes'),'84');await p.click('#modelExit');assert.ok(await p.isVisible('#home'));
}
async function main(){
  if(!fs.existsSync(path.join(base,'百关图鉴.html')))throw Error('尚未收集素材');
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const [width,height] of [[1366,850],[390,844],[320,568]]){
      const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000});
      const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.context().setOffline(true);
      await p.goto(url);if(width===1366)await all(p);
      await inspect(p,width);assert.deepEqual(errors,[]);await p.close();console.log(width,'offline studio link OK');
    }
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
