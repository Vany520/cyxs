const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const {chromium}=require('playwright-core');
const dest=path.resolve(__dirname,'dist/catfolk');fs.mkdirSync(dest,{recursive:true});
const file=n=>path.resolve(dest,n),source=fs.readFileSync(path.resolve(__dirname,'atelier.html'),'utf8');
const bundle=(entry,build)=>esbuild.buildSync({stdin:{contents:entry,resolveDir:__dirname},define:{ART_EXPORT:String(build)},bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline'}).outputFiles[0].text;
const preview=bundle("import './atelier.js'",false);
const release=source.replace('/*ENTRY*/',()=>`/* ${fs.readFileSync(path.resolve(__dirname,'node_modules/three/LICENSE'),'utf8')} */\n${preview.replace(/<\/script/gi,'<\\/script')}`);
fs.writeFileSync(file('成影相随-灯港猫人设定集.html'),release);
const pack=bundle(`import './atelier.js';import * as T from 'three';import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
window.pack=async i=>{const {rig,pose}=window.rigs[i];rig.position.set(0,0,0);rig.rotation.set(0,0,0);
const animated=[];rig.traverse(m=>{if(m.isGroup&&m!==rig)animated.push(m)});
const clips=['Idle','Run','Knock','Jump','Reunion','Keepsake'].map((name,k)=>{const frames=k===1?24:72,duration=k===1?.6:3,rots=animated.map(()=>[]),pos=animated.map(()=>[]),size=animated.map(()=>[]),times=[];
 for(let j=0;j<=frames;j++){const f=j/frames,t=duration*f;pose(j===frames?0:t,f*Math.PI*2,k===1?1:0,k===3,['idle','run','tap','jump','close','work'][k]);times.push(t);animated.forEach((m,a)=>{rots[a].push(...m.quaternion.toArray());pos[a].push(...m.position.toArray());size[a].push(...m.scale.toArray())})}
 const tracks=[];animated.forEach((m,a)=>{for(const [key,arr,stride]of [['quaternion',rots[a],4],['position',pos[a],3],['scale',size[a],3]]){if(!arr.some((v,j)=>Math.abs(v-arr[j%stride])>.00001))continue;const K=stride===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;tracks.push(new K(m.name+'.'+key,times,arr))}});return new T.AnimationClip(name,duration,tracks)});
pose(1);const bin=await new GLTFExporter().parseAsync(rig,{binary:true,trs:true,animations:clips});const gltf=await new GLTFLoader().parseAsync(bin,'');let meshes=0,triangles=0;
gltf.scene.traverse(m=>{if(m.isMesh){meshes++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;for(const name of ['position','normal'])if(!m.geometry.attributes[name].array.every(Number.isFinite))throw Error('Invalid '+name)}});
for(const prefix of ['Arm_','Elbow_','Leg_','Boot_'])for(const side of ['L','R'])if(!gltf.scene.getObjectByName(prefix+side))throw Error('Missing '+prefix+side);
gltf.scene.traverse(node=>{if(node.name.startsWith('Paw_'))throw Error('Old paw '+node.name)});
const mixer=new T.AnimationMixer(gltf.scene);for(const clip of gltf.animations){mixer.clipAction(clip).play();mixer.update(.27);mixer.stopAllAction()}
const size=new T.Box3().setFromObject(gltf.scene).getSize(new T.Vector3()).toArray();if(!meshes||size.some(v=>v<=0||!Number.isFinite(v))||gltf.animations.length!==6)throw Error('invalid model');
const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob([bin]))});return {data,report:{size,meshes,triangles,clips:gltf.animations.map(a=>a.name),bytes:bin.byteLength}}};`,true);
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await browser.newPage({viewport:{width:1150,height:1030}});p.on('pageerror',e=>console.error(e.stack));await p.setContent(source);await p.addScriptTag({content:pack});
 const stats=[];for(let i=0;i<2;i++){const {data,report}=await p.evaluate(i=>window.pack(i),i);console.log(i,report);stats.push(report);fs.writeFileSync(file((i?'月月-星夜送信人':'怡怡-黄昏修灯师')+'.glb'),Buffer.from(data,'base64'))}
 fs.writeFileSync(file('mesh-stats.json'),JSON.stringify(stats,null,2));
 const sheet=await p.evaluate(async()=>{
  document.head.insertAdjacentHTML('beforeend','<style>#canvas{width:590px;height:570px;max-width:none}</style>');
  const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1600;const c=canvas.getContext('2d');c.fillStyle='#f8f2e6';c.fillRect(0,0,2400,1600);
  function text(str,x,y,size,col='#302942',weight='500'){c.fillStyle=col;c.font=weight+' '+size+'px Microsoft YaHei,sans-serif';c.fillText(str,x,y)}
  text('成影相随',85,103,63,'#293450','bold');text('两声回家     /     灯港猫人设定',432,95,31,'#755e55');text('02      CHARACTER  STUDY',1874,92,26,'#705955');
  for(let i=0;i<2;i++){
   const y=146+i*685,line=i?'#525585':'#b96433';c.fillStyle=i?'#e5e8f3':'#f7e4c9';c.beginPath();c.roundRect(65,y,2270,650,36);c.fill();text(i?'月月':'怡怡',119,y+98,58,line,'bold');text(i?'YUEYUE   /   02':'YIYI   /   01',120,y+145,25,line);text(i?'星夜送信人':'黄昏修灯师',120,y+240,31);text(i?'短斗篷 · 邮包':'雏菊 · 花瓣裙',120,y+295,31);
   const colors=i?['444979','9199DB','FFCA56','D2914C']:['F4A052','FFF1DA','128779','F77480'];colors.forEach((v,j)=>{c.fillStyle='#'+v;c.beginPath();c.arc(139,y+379+j*53,18,0,7);c.fill();text('#'+v,175,y+387+j*53,23,line)});
   for(const [j,a] of [0,42,90,180].entries()){
    const im=new Image();im.src=assetView(i,a);await im.decode();const x=565+j*475;c.drawImage(im,x-265,y+23,530,513);c.textAlign='center';text(['正面','斜侧','侧面','背面'][j],x,y+599,27,line);c.textAlign='left'
   }
  }
  text('模型原点在脚底   /   正面朝向 +Z   /   竖直轴 +Y',86,1563,26,'#675567');text('CYXS     /     02',2120,1563,23,'#675567');return canvas.toDataURL('image/png').split(',')[1]
 });fs.writeFileSync(file('灯港猫人-双主角四视图.png'),Buffer.from(sheet,'base64'));
 await p.goto(require('node:url').pathToFileURL(file('成影相随-灯港猫人设定集.html')).href);await p.waitForSelector('#story img');await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));await p.screenshot({path:file('studio.jpg'),quality:92,fullPage:true});
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});