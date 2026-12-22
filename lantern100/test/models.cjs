const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const {createHash}=require('node:crypto');
const {levels,num}=require('../core/book.mjs');
const {items}=require('../core/format.mjs');
const dest=path.resolve(process.argv[2]||'dist/lantern100-models');
const examples=process.env.SCENES?.split(',').map(Number);
const requests=levels.filter(l=>!examples||examples.includes(l.index)).map(l=>({type:'场景',name:l.name,id:l.id,file:num(l.index)+'-'+l.name}));
for(const [id,name] of Object.entries(items))requests.push({type:'道具',id,name,file:id+'-'+name});

async function save(page,request){
  const {stats,bin}=await page.evaluate(q=>window.packageModel(q),request);
  const buffer=Buffer.from(bin,'base64');
  assert.equal(buffer.subarray(0,4).toString(),'glTF');assert.equal(buffer.readUInt32LE(8),buffer.length);
  assert.ok(stats.meshes>0&&stats.triangles>0,request.file);
  const file=request.type+'/'+request.file+'.glb';
  fs.writeFileSync(path.join(dest,file),buffer);
  const hash=createHash('sha256').update(buffer).digest('hex');
  return {...request,file,...stats,bytes:buffer.length,hash};
}
async function run(){
  const js=buildSync({entryPoints:[path.resolve(__dirname,'pack.js')],bundle:true,write:false});
  const b=await chromium.launch({channel:'chrome'}),rows=[],errors=[];let page;
  try{
    for(const sub of ['场景','道具'])fs.mkdirSync(path.resolve(dest,sub),{recursive:true});
    for(const [i,request] of requests.entries()){
      if(i%8===0){
        await page?.close();page=await b.newPage();page.on('pageerror',e=>errors.push(e.message));
        await page.addScriptTag({content:js.outputFiles[0].text});
      }
      rows.push(await save(page,request));
      if(i%10===9)console.log(i+1,request.name,rows.at(-1).bytes);
    }
    assert.deepEqual(errors,[]);assert.equal(new Set(rows.map(r=>r.hash)).size,rows.length);
    if(!examples)assert.equal(rows.length,131);
    fs.writeFileSync(path.join(dest,'inventory.json'),JSON.stringify(rows,null,2));
    console.log('Validated GLB assets:',rows.length,'bytes',rows.reduce((n,v)=>n+v.bytes,0));
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
