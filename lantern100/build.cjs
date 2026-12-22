const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const {createHash}=require('node:crypto');
const local=name=>path.resolve(__dirname,name),read=name=>fs.readFileSync(local(name),'utf8');
const dest=process.argv[2]?path.resolve(process.argv[2]):local('../dist/lantern100');
const legacy='../lantern3d/',icons=legacy+'lucide/icons/';
const svg=Object.fromEntries(fs.readdirSync(local(icons)).map(n=>[n.slice(0,-4),read(icons+n)]));
const notice=['../node_modules/three/LICENSE','../node_modules/qrcode/LICENSE',legacy+'lucide/LICENSE'].map(read).join('\n');
const portable={name:'screen-key',setup(build){
  build.onLoad({filter:/[\\/]display\.js$/},arg=>{
    if(arg.path===local('../display.js'))return {contents:read('../display.js').replace('chengying-screen-1','lantern100-screen-v2')};
  });
}};
function write(name,bytes){fs.writeFileSync(path.join(dest,name),bytes)}
function resource(name,bytes,extension){
  const v=createHash('sha256').update(bytes).digest('hex').slice(0,12);
  const file=`media/${name}-${v}.${extension}`;write(file,bytes);return file;
}
function collect(){
  const online={},offline={};
  function add(key,file){
    const bytes=fs.readFileSync(local(file));
    online[key]=resource(key,bytes,'webp');offline[key]='data:image/webp;base64,'+bytes.toString('base64');
  }
  for(const key of ['01','02','03','04','05','06','11','12','13','14','15'])add(key,legacy+'art/'+key+'.webp');
  for(const file of fs.readdirSync(local('art')).filter(n=>n.endsWith('.webp')))add(file.slice(0,-5),'art/'+file);
  if(fs.existsSync(local('art/levels'))){
    for(const file of fs.readdirSync(local('art/levels')).filter(n=>n.endsWith('.webp')))add('scene'+file.slice(0,-5),'art/levels/'+file);
  }
  return {online,offline};
}
async function client(entry,globalName){
  const result=await esbuild.build({entryPoints:[local(entry)],bundle:true,write:false,plugins:[portable],legalComments:'inline',
    format:'iife',globalName,platform:'browser',minify:true,target:'es2021',define:{LUCIDE:JSON.stringify(svg)}});
  return `/*${notice}*/\n`+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
}
async function launcher(){
  const server=await esbuild.build({entryPoints:[local('server/launch.mjs')],bundle:true,write:false,legalComments:'inline',
    format:'cjs',platform:'node',target:'node24',external:['bufferutil','utf-8-validate']});
  write('launch.cjs',`/*${read('../node_modules/ws/LICENSE')}*/\n`+server.outputFiles[0].text);
  for(const [name,args] of [['本机双人',''],['同一WiFi双人',' --lan'],['停止百关服务',' --stop'],['查看服务地址',' --status']]){
    write(name+'.cmd',`@echo off\r\nchcp 65001 >nul\r\nnode "%~dp0launch.cjs"${args}\r\npause\r\n`);
  }
}
async function compile(){
  fs.mkdirSync(path.join(dest,'media'),{recursive:true});
  const [boot,world]=await Promise.all([client('ui/entry.js'),client('view/world.js','Journey3D')]);
  const css=[legacy+'lobby.css',legacy+'play.css','ui/game.css','ui/gallery.css'].map(read).join('\n');
  const page=read('index.html').replace('/*style*/',()=>css);
  const {online,offline}=collect(),engine=resource('engine',world,'js');
  const config=(files,file)=>`<script>window.travel=${JSON.stringify({files,engine:file})}</script>`;
  const embed=text=>`<script>${text}</script>`;
  const network=page.replace('<!--assets-->',()=>config(online,engine)).replace('<!--client-->',()=>embed(boot));
  const single=page.replace('<!--assets-->',()=>config(offline,null)).replace('<!--renderer-->',()=>embed(world)).replace('<!--client-->',()=>embed(boot));
  write('index.html',network);write('offline.html',single);
  await launcher();
  console.log('灯港百关版',dest,'在线大厅',Buffer.byteLength(network),'独立离线',Buffer.byteLength(single));
}
compile().catch(e=>{console.error(e);process.exitCode=1});
