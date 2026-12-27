const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('esbuild');
const sceneCount=50;

const local=name=>path.resolve(__dirname,name);
const read=name=>fs.readFileSync(local(name),'utf8');
const target=path.resolve(process.argv[2]||local('../dist/lanternFive'));
const icons='../lantern3d/lucide/icons';
const licenses={three:'../node_modules/three/LICENSE',lucide:'../lantern3d/lucide/LICENSE',
  dijkstrajs:'../node_modules/dijkstrajs/LICENSE.md',ws:'../node_modules/ws/LICENSE'};
const list=(folder,ext)=>fs.readdirSync(local(folder)).filter(n=>n.endsWith(ext)).sort();
function image(name){
  const type=name.endsWith('.jpg')?'jpeg':'webp';
  return `data:image/${type};base64,${fs.readFileSync(local(name),'base64')}`;
}
function art(){
  const items={sea:image('../lantern100/art/sea.webp')};
  for(let id=1;id<=sceneCount;id++){
    const file=`prints/${id}.jpg`;
    if(process.argv.includes('--shoot')&&!fs.existsSync(local(file)))continue;
    items[id]=image(file);
  }
  return JSON.stringify(items);
}
function assets(){
  const svg=[icons,'icons'].flatMap(dir=>list(dir,'.svg').map(n=>[path.basename(n,'.svg'),read(`${dir}/${n}`)]));
  return {LUCIDE:JSON.stringify(Object.fromEntries(svg)),SKY:JSON.stringify(image('../lanternBox/art/sky.webp')),
    PORTRAITS:JSON.stringify(['yiyi','yueyue'].map(n=>image(`../lanternBox/art/${n}.webp`)))};
}
async function bundle(name,options,notices){
  const result=await esbuild.build({entryPoints:[local(name)],write:false,bundle:true,minify:true,
    legalComments:'inline',...options});
  const license=notices.map(n=>`/* ${n}\n${read(licenses[n])} */`).join('\n');
  return `${license}\n${result.outputFiles[0].text}`;
}
async function browser(){
  const script=await bundle('app.mjs',{platform:'browser',target:'es2021',format:'iife',define:assets()},
    ['three','lucide','dijkstrajs']);
  const css=[read('../lanternBox/ui/hud.css'),...list('ui','.css').map(n=>read(`ui/${n}`))].join('\n');
  return read('index.html').replace('/*style*/',()=>css).replace('<!--plates-->',art)
    .replace('<!--game-->',()=>`<script>${script.replace(/<\/script/gi,'<\\/script')}</script>`);
}
async function compile(){
  const server=bundle('serve.mjs',{platform:'node',target:'node24',format:'cjs',
    define:{'process.env.WS_NO_BUFFER_UTIL':'true','process.env.WS_NO_UTF_8_VALIDATE':'true'}},['ws','dijkstrajs']);
  const [page,launch]=await Promise.all([browser(),server]);
  fs.mkdirSync(target,{recursive:true});
  fs.writeFileSync(path.join(target,'index.html'),page);
  fs.writeFileSync(path.join(target,'launch.cjs'),launch);
  console.log(target,'HTML',Buffer.byteLength(page),'Node',Buffer.byteLength(launch));
}
compile().catch(error=>{console.error(error);process.exitCode=1});
