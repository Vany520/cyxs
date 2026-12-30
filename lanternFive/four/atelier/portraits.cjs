const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {build}=require('esbuild');
const target=path.resolve(process.argv[2]);
const save=(name,data)=>fs.writeFileSync(path.join(target,name),Buffer.from(data,'base64'));
const figure={name:'letters-cast',setup(builder){
  builder.onResolve({filter:/cast\/index\.js$/},args=>{
    if(path.basename(args.importer)==='portrait.js')return {path:path.join(__dirname,'figure.mjs')};
  });
}};
async function capture(page,id){
  const name=['怡怡','月月'][id];
  const {bin,stats,poses}=await page.evaluate(id=>window.figure({id}),id);
  assert.equal(stats.clips.length,17);assert.equal(stats.tail[0],0);
  assert.ok(stats.normalMaps>=2&&stats.faces>30000);
  assert.ok(Math.abs(stats.height-(id?759:749)/320)<.055);
  assert.equal(stats.unshaded,0);
  save(name+'.glb',bin);save(name+'-调查动作.png',poses);
  for(const [suffix,mode] of [['三视图','turn'],['面部','head'],['斜侧','angle'],['背饰','rear']]){
    save(name+'-'+suffix+'.png',await page.evaluate(arg=>window.photo(arg),{id,mode}));
  }
  save(name+'-基础动作.png',await page.evaluate(arg=>window.sequence(arg),{id,angle:id?-.71:.71}));
  console.log(name,stats.faces,stats.clips.length);return {name,...stats};
}
async function main(){
  fs.mkdirSync(target,{recursive:true});
  const js=await build({entryPoints:[path.join(__dirname,'contact.mjs')],bundle:true,write:false,plugins:[figure]});
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage(),errors=[],rows=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/binding|no target|not found/i.test(m.text()))errors.push(m.text())});
    await page.addScriptTag({content:js.outputFiles[0].text});
    for(const seat of [0,1])rows.push(await capture(page,seat));
    for(const [i,name] of ['正面','斜侧','侧面','背面'].entries()){
      save(name+'.png',await page.evaluate(angle=>window.photo({mode:'pair',angle}),[0,.65,Math.PI/2,Math.PI][i]));
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(target,'stats.json'),JSON.stringify(rows,null,2));
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
