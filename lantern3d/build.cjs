const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const file=s=>path.resolve(__dirname,s),read=s=>fs.readFileSync(file(s),'utf8');
const dest=process.argv[2]?path.resolve(process.argv[2]):file('../dist/lantern3d');
const packed=(s)=>'data:image/webp;base64,'+fs.readFileSync(file(s)).toString('base64');
function runtimeFiles(src,destination){
  fs.mkdirSync(destination,{recursive:true});
  for(const e of fs.readdirSync(src,{withFileTypes:true})){
    const from=path.join(src,e.name),to=path.join(destination,e.name);
    if(e.isDirectory())runtimeFiles(from,to);else fs.copyFileSync(from,to);
  }
}
const svg=Object.fromEntries(fs.readdirSync(file('lucide/icons')).map(n=>[n.slice(0,-4),read('lucide/icons/'+n)]));
const sprites=['01','02','03','04','05','06','11','12','13','14','15',...Array.from({length:50},(_,i)=>'levels/'+(i+1))];
const frames=offline=>sprites.map(n=>{
  const src=n==='01'&&!offline?'/lobby.webp':packed('art/'+n+'.webp');
  return `<img hidden alt="" id="art${n}" src="${src}">`;
}).join('');
// 只替换原来房间和练习入口的游戏内核，原版服务器与原版运行包都保持原样。
const bridge={name:'lantern',setup(b){
  b.onLoad({filter:/[\\/]display\.js$/},arg=>{
    if(arg.path===file('../display.js'))return {contents:read('../display.js').replace('chengying-screen-1','lantern3d-screen-1')};
  });
  b.onResolve({filter:/^\.\/(adventure|levels|river|extreme)\.mjs$/},arg=>{
    if(!['server.mjs','practice.js','expert-ui.js'].includes(path.basename(arg.importer)))return;
    const target={'./river.mjs':'../river.mjs','./levels.mjs':'campaign.mjs'}[arg.path]||'game.mjs';
    return {path:file(target)};
  });
}};
async function compile(){
  const common={bundle:true,write:false,plugins:[bridge],legalComments:'inline'};
  const [page,server,gallery]=await Promise.all([
    esbuild.build({...common,entryPoints:[file('app.js')],format:'iife',platform:'browser',minify:true,target:'es2021',define:{LUCIDE:JSON.stringify(svg)}}),
    esbuild.build({...common,entryPoints:[file('../mobile/server.mjs')],platform:'node',format:'esm',external:['ws'],target:'node18'}),
    esbuild.build({...common,entryPoints:[file('gallery.js')],platform:'browser',minify:true,target:'es2021',define:{LUCIDE:JSON.stringify(svg)}})
  ]);
  const css=['../expert.css','lobby.css','play.css'].map(read).join('\n');
  const notice=['../node_modules/three/LICENSE','../node_modules/qrcode/LICENSE','lucide/LICENSE'].map(read).join('\n');
  const html=read('index.html').replace('/*style*/',()=>css).replace('/*entry*/',()=>`/*${notice}*/\n`+page.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
  const write=(s,v)=>fs.writeFileSync(path.join(dest,s),v);
  fs.mkdirSync(dest,{recursive:true});
  write('index.html',html.replace('<!--art-->',()=>frames(false)));
  write('offline.html',html.replace('%%MOBILE_URL%%','offline').replace('<!--art-->',()=>frames(true)));
  write('server.mjs',server.outputFiles[0].text);
  fs.copyFileSync(file('launch.mjs'),path.join(dest,'launch.mjs'));
  for(const [name,args] of [['本机双人',''],['同一WiFi双人',' --lan']]){
    write(name+'.cmd',`@echo off\r\nchcp 65001 >nul\r\nnode "%~dp0launch.mjs"${args}\r\npause\r\n`);
  }
  write('gallery.html',read('gallery.html').replace('/*entry*/',()=>`/*${notice}*/\n`+gallery.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')));
  fs.copyFileSync(file('art/01.webp'),path.join(dest,'catfolk.webp'));
  runtimeFiles(file('../node_modules/ws'),path.join(dest,'node_modules/ws'));
  console.log('3D build',dest,fs.statSync(path.join(dest,'offline.html')).size,'bytes');
}
compile().catch(e=>{console.error(e.message);process.exitCode=1});
