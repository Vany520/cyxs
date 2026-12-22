const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {levels,chapters,num}=require('../core/book.mjs');
const {run,finish}=require('./play.mjs');
const {boat}=require('./river.mjs');
const {offline,out}=require('./browser.cjs');
const folder=path.join(out,'stills'),thumbs=path.resolve(__dirname,'../art/levels');
const selected=process.env.SCENES?.split(',').map(Number);
const writeThumbs=process.argv.includes('--write');

function save(file,data){fs.writeFileSync(file,Buffer.from(data.split(',')[1],'base64'))}
function init(){
  const canvas=document.createElement('canvas');
  const app=window.Journey3D.world(canvas,key=>window.travel.files[key]);
  const small=document.createElement('canvas');small.width=384;small.height=216;
  const ctx=small.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingQuality='high';app.resize(1280,720);
  window.capture=async({s,end})=>{
    app.center();app.draw(s,0,.2);
    if(!end)await new Promise(resolve=>setTimeout(resolve,102));
    app.draw(s,0,.22);ctx.drawImage(canvas,0,0,384,216);
    const pixels=ctx.getImageData(0,0,384,216).data;
    const unique=new Set(new Uint32Array(pixels.buffer)).size;
    const pos=s.cats.map(p=>app.project({...p,y:p.y+1}));
    const {calls,triangles}=app.renderer.info.render;
    const full=canvas.toDataURL('image/webp',.9),smallPic=small.toDataURL('image/webp',.796);
    app.turn(23,2);app.draw(s,0,.15);ctx.drawImage(canvas,0,0,384,216);
    const shifted=ctx.getImageData(0,0,384,216).data;
    const delta=shifted.reduce((sum,v,i)=>sum+Number(Math.abs(v-pixels[i])>7),0);
    return {unique,full,smallPic,delta,pos,calls,triangles};
  };
}
function check({unique,delta,pos,calls,triangles},l){
  assert.ok(unique>620&&delta>1200&&calls>8&&triangles>3000,l.id+' blank or still');
  if(l.event!=='boat')for(const [x,y,z] of pos)assert.ok(x>.031&&x<.969&&y>.05&&y<.956&&z<1,l.id+' framing '+[x,y,z]);
  return {unique,delta,calls,triangles};
}
function endOf(l){
  const g=run(l.id);
  return (g.s.boat?boat(g,1):finish(g)).s;
}
async function photograph(page,l){
  const name=num(l.index),game=run(l.id);game.tick(38);
  const take=(s,end=false)=>page.evaluate(data=>window.capture(data),{s,end});
  const a=await take(game.s),b=await take(endOf(l),true);
  save(path.join(folder,name+'.webp'),a.full);save(path.join(folder,name+'-end.webp'),b.full);
  if(writeThumbs)save(path.join(thumbs,name+'.webp'),a.smallPic);
  const record={n:l.index,id:l.id,name:l.name,open:check(a,l),end:check(b,l)};
  assert.notEqual(a.smallPic,b.smallPic,l.id+' no change');return record;
}
async function survey(){
  fs.mkdirSync(folder,{recursive:true});if(writeThumbs)fs.mkdirSync(thumbs,{recursive:true});
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const stats=[],errors=[];
  try{
    for(const {ch,name} of chapters){
      const entries=levels.filter(l=>l.ch===ch&&(!selected||selected.includes(l.index)));
      if(!entries.length)continue;
      const page=await b.newPage({viewport:{width:1280,height:720}});
      page.on('pageerror',e=>errors.push(e.message));await page.goto(offline);await page.evaluate(init);
      for(const l of entries){
        try{stats.push(await photograph(page,l))}catch(e){console.error(l.index,e.message);errors.push(l.name+': '+e.message)}
      }
      console.log(name,stats.length,errors.length);await page.close();
    }
  }finally{await b.close()}
  if(!selected)fs.writeFileSync(path.join(out,'render.json'),JSON.stringify(stats,null,2));
  assert.deepEqual(errors,[]);assert.equal(stats.length,selected?.length||100);
}
survey().catch(e=>{console.error(e);process.exitCode=1});
