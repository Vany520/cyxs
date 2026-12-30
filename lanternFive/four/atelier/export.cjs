const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const {build}=require('esbuild');
const {sessionBinding}=require('../binding.cjs');
const {levels,number}=require('../core/session.mjs');
const line=process.argv.includes('--line');
const [dest,subset,filter]=process.argv.slice(2).filter(value=>value!=='--line');
assert.ok(dest,'请提供导出目录');
const directory=path.resolve(dest);
const candidates=line?levels.slice(0,5):levels;
const ids=subset&&subset!=='all'?subset.split(',').map(Number):candidates.map(l=>l.id);
assert.ok(ids.every(n=>Number.isInteger(n)&&n>=1&&n<=candidates.length));
const labels={room:'场景',kit:'器具',bench:'合印台',machine:'机关演示',evidence:'证物'};
const requests=[{kind:'room'},{kind:'kit'},{kind:line?'machine':'bench'},...[0,1,2,3].map(index=>({kind:'evidence',index}))];
const entries=['core/session.mjs','levels/studio.mjs','levels/s001.mjs','levels/loft.mjs'];
async function assemble(){
  const modules=ids.map(id=>`import {build as s${id}} from '../../levels/s${number(id)}.mjs';`);
  const producer=line?'../line/atelier/exhibits.mjs':'./exhibits.mjs';
  const snippet=[...modules,`import {glb} from './readback.mjs';import {exhibit} from '${producer}';`,
    `const rooms={${ids.map(i=>`${i}:s${i}`).join(',')}};window.emit=req=>glb(req,rooms[req.id],exhibit);`];
  const result=await build({stdin:{contents:snippet.join('\n'),resolveDir:__dirname},plugins:[sessionBinding(entries,line)],
    write:false,bundle:true,platform:'browser',format:'iife',target:'es2021'});
  return result.outputFiles[0].text;
}
async function episode(page,id){
  const results=[],folder=path.join(directory,number(id));fs.mkdirSync(folder,{recursive:true});
  for(const spec of requests){
    if(filter&&spec.kind!==filter)continue;
    const request={id,...spec};
    const {bin,...meta}=await page.evaluate(q=>window.emit(q),request);
    const code=spec.index===undefined?'':String(spec.index+1);
    const file=`${number(id)}-${labels[spec.kind]}${code}.glb`;
    const raw=Buffer.from(bin,'base64');assert.equal(raw.toString('ascii',0,4),'glTF');
    assert.equal(raw.readUInt32LE(8),raw.length);fs.writeFileSync(path.join(folder,file),raw);
    results.push({...request,file,bytes:raw.length,...meta});
  }
  assert.ok(results.length);return results;
}
async function run(){
  const source=await assemble(),browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[],warnings=new Set();let count=0,total=0;
  try{
    const page=await browser.newPage({offline:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='error')errors.push(m.text());
      if(m.type()==='warning')warnings.add(m.text());
    });
    await page.addScriptTag({content:source});
    for(const id of ids){
      const files=await episode(page,id),manifest=path.join(directory,number(id),'index.json');
      const existing=filter&&fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest,'utf8')):[];
      const merged=[...existing.filter(r=>r.kind!==filter),...files];
      fs.writeFileSync(manifest,JSON.stringify(merged,null,2));
      const n=files.reduce((a,r)=>a+r.bytes,0);total+=n;count+=files.length;
      console.log(id,files.length,n);assert.deepEqual(errors,[]);
    }
    console.log({total,count,warnings:[...warnings].slice(0,5)});
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
