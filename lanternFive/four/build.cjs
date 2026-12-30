const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('esbuild');
const {sessionBinding}=require('./binding.cjs');
const local=file=>path.resolve(__dirname,'..',file);
const read=file=>fs.readFileSync(local(file),'utf8');
const line=process.argv.includes('--line');
const target=path.resolve(process.argv.slice(2).find(v=>!v.startsWith('--'))||local(line?'../dist/line':'../dist/letters'));
const {version,edition}=require(line?'./line/edition.mjs':'./edition.mjs');
const files=(dir,ext)=>fs.readdirSync(local(dir)).sort().filter(n=>n.endsWith(ext)).map(n=>`${dir}/${n}`);
const images=['yiyi','yueyue'].map(n=>`../lanternBox/art/${n}.webp`);
const asset=file=>`data:image/${file.endsWith('.jpg')?'jpeg':'webp'};base64,${fs.readFileSync(local(file),'base64')}`;
const entries=['core/session.mjs','core/souvenirs.mjs','ui/hud.mjs','ui/actions.mjs','ui/book.mjs','ui/foley.mjs',
  'view/stage.mjs','view/actors.mjs','levels/studio.mjs','levels/s001.mjs','levels/loft.mjs',
  'ui/paper.mjs','ui/photos.mjs','ui/storage.mjs','ui/controls.mjs'];
const notices={three:'../node_modules/three/LICENSE',lucide:'../lantern3d/lucide/LICENSE',
  dijkstrajs:'../node_modules/dijkstrajs/LICENSE.md',ws:'../node_modules/ws/LICENSE'};
function assets(){
  const svg=['../lantern3d/lucide/icons','icons'].flatMap(dir=>files(dir,'.svg'));
  const icons=Object.fromEntries(svg.map(file=>[path.basename(file,'.svg'),read(file)]));
  return {LUCIDE:JSON.stringify(icons),SKY:JSON.stringify(asset('../lanternBox/art/sky.webp')),
    PORTRAITS:JSON.stringify(images.map(asset))};
}
function pictures(){
  const plates={sea:asset('../lantern100/art/sea.webp')};
  const photos=files('four/prints','.jpg');
  if(photos.length!==50)throw Error('五十幕实拍图版缺失');
  for(const file of photos){
    const id=path.basename(file,'.jpg'),replace=`four/line/prints/${id}.jpg`;
    plates[id]=asset(line&&Number(id)<=5?replace:file);
  }
  return JSON.stringify(plates);
}
async function bundle(entry,options,licenses){
  const result=await esbuild.build({entryPoints:[local(entry)],write:false,bundle:true,minify:true,
    legalComments:'inline',plugins:[sessionBinding(entries,line)],...options});
  const notice=licenses.map(key=>`/* ${key}\n${read(notices[key])} */`).join('\n');
  return `${notice}\n${result.outputFiles[0].text}`;
}
async function browser(){
  const code=await bundle('app.mjs',{platform:'browser',target:'es2021',format:'iife',define:assets(),
    inject:[local('four/slots.mjs'),local('four/android/transport.mjs')]},['three','lucide','dijkstrajs']);
  const css=['../lanternBox/ui/hud.css',...files('ui','.css'),...files('four/ui','.css')].map(read).join('\n');
  return read('index.html').replace('成影相随 · 同行',`成影相随 ${version} · ${edition}`)
    .replace('title="拾光手账"','title="调查手账"').replace('title="场景相册"','title="五十幕相册"')
    .replace('/*style*/',()=>css).replace('<!--plates-->',pictures)
    .replace('<!--game-->',()=>`<script>${code.replace(/<\/script/gi,'<\\/script')}</script>`);
}
async function build(){
  const server=bundle('four/serve.mjs',{platform:'node',target:'node24',format:'cjs',
    define:{'process.env.WS_NO_BUFFER_UTIL':'true','process.env.WS_NO_UTF_8_VALIDATE':'true'}},['dijkstrajs','ws']);
  const [html,js]=await Promise.all([browser(),server]);
  fs.mkdirSync(target,{recursive:true});
  fs.writeFileSync(path.join(target,'index.html'),html);
  fs.writeFileSync(path.join(target,'launch.cjs'),js);
  console.log(target,'HTML',Buffer.byteLength(html),'Node',Buffer.byteLength(js));
}
build().catch(e=>{console.error(e);process.exitCode=1});
