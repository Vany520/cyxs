const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const dest=path.resolve(process.argv[2]||'dist/check100/portrait');
const preview=process.argv.includes('--preview');
const save=(name,data)=>fs.writeFileSync(path.join(dest,name),Buffer.from(data,'base64'));
const labels=['怡怡','月月'];
function verify(stats,boy){
  const {height,chin,shoulder,eyeGap,faces,tail,clips,normalMaps}=stats;
  const close=(actual,target,delta)=>assert.ok(Math.abs(actual-target)<delta,`${actual} vs ${target}`);
  close(height,boy?759/320:749/320,.049);
  close(chin/height,boy?476/759:461/749,.018);
  close(shoulder/height,boy?411/759:408/749,.025);
  close(eyeGap/height,boy?109/759:130/749,.014);
  assert.ok(faces>30000&&faces<350000,`detail: ${faces}`);
  assert.equal(stats.unshaded,0,'bake missing; run node lantern100/test/bake.cjs');
  assert.ok(normalMaps>=2,'missing material relief');
  assert.ok(tail[0]===0&&tail[2]<0);
  assert.deepEqual(clips,['Idle','Run','Jump','Knock','Reunion','Paddle','Dash','Carry']);
}
async function capture(page,i){
  const name=labels[i];
  const {bin,stats}=await page.evaluate(opt=>window.figure(opt),{id:i,preview});
  console.log(name,JSON.stringify(stats));
  if(bin)save(name+'.glb',bin);
  for(const [suffix,mode] of [['三视图','turn'],['面部','head'],['斜侧','angle'],['背饰','rear']]){
    save(name+'-'+suffix+'.png',await page.evaluate(arg=>window.photo(arg),{id:i,mode}));
  }
  save(name+'-动作.png',await page.evaluate(arg=>window.sequence(arg),{id:i,angle:i?-.71:.71}));
  return {name,...stats};
}
async function main(){
  fs.mkdirSync(dest,{recursive:true});
  const script=buildSync({entryPoints:[path.join(__dirname,'portrait.js')],bundle:true,write:false});
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.addScriptTag({content:script.outputFiles[0].text});
    const stats=[];
    for(const i of [0,1])stats.push(await capture(p,i));
    save('表情.png',await p.evaluate(()=>window.expressions()));
    for(const [i,name] of ['正面','斜侧','侧面','背面'].entries()){
      save(name+'.png',await p.evaluate(angle=>window.photo({mode:'pair',angle}),[0,.65,Math.PI/2,Math.PI][i]));
    }
    fs.writeFileSync(path.join(dest,'stats.json'),JSON.stringify(stats,null,2));
    assert.deepEqual(errors,[]);stats.forEach(verify);
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
