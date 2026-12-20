import * as T from 'three';
import {catRig} from './cat-rig.js';
import {apart,echoOnly} from './story.mjs';
import {riverScene} from './river-view.js';
import {skyScene} from './sky-view.js';
import {station,lastIndex} from './sky.mjs';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clamp,islands,books,shelf,bridge,sun,moon,bells,end,motes,floor} from './physics.mjs';
const PI=Math.PI, tau=2*PI;
let seed=87;function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
function canvasMap(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
const mats=new Map(),geos=new Map();function material(col,unlit=false){if(col.isMaterial)return col;let k=col+':'+unlit;if(!mats.has(k))mats.set(k,unlit?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.82}));return mats.get(k)}
const light=c=>material(c,true);
function geo(id,fn){if(!geos.has(id))geos.set(id,fn());return geos.get(id)}
function add(g,m,x=0,y=0,z=0){g.add(m);m.position.set(x,y,z);return m}
function group(g,...args){return add(g,new T.Group(),...args)}
function mesh(g,k,c,...args){const m=new T.Mesh(k,material(c));m.castShadow=m.receiveShadow=!m.material.isMeshBasicMaterial;return add(g,m,...args)}
function box(g,x,y,z,w,h,d,c,r=0){if(!r){let m=mesh(g,geo('cube',()=>new T.BoxGeometry()),c,x,y,z);m.scale.set(w,h,d);return m}return mesh(g,geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z)}
function ball(g,x,y,z,w,h,d,c){const m=mesh(g,geo('orb',()=>new T.SphereGeometry(1,16,10)),c,x,y,z);m.scale.set(w,h,d);return m}
function cyl(g,x,y,z,a,b,h,c,n=24){return mesh(g,geo('c'+[a,b,h,n].join(),()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z)}
function hoop(g,x,y,z,r,line,c,flat=true){const m=mesh(g,geo('o'+[r,line].join(),()=>new T.TorusGeometry(r,line,7,42)),c,x,y,z);if(flat)m.rotation.x=PI/2;return m}
function shine(g,x,y,z,size,c){let m=mesh(g,geo('twinkle',()=>{let s=new T.Shape();for(let k=0;k<8;k++){let a=k*PI/4,r=k%2?.39:1;s[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.21,bevelSize:.05,bevelThickness:.05,bevelSegments:1})}),c,x,y,z);m.scale.setScalar(size);return m}
function rope(g,pts,c,r=.025){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),18,r,6),c,0,0,0)}
function batch(g){g.updateWorldMatrix(true,true);const batches=new Map();for(const m of [...g.children]){if(!m.isMesh||m.material.transparent)continue;const k=m.geometry.uuid+m.material.uuid;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(m)}for(const ms of batches.values()){if(ms.length<2)continue;const m=ms[0],out=new T.InstancedMesh(m.geometry,m.material,ms.length);ms.forEach((v,i)=>{v.updateMatrix();out.setMatrixAt(i,v.matrix);g.remove(v)});out.castShadow=m.castShadow;out.receiveShadow=m.receiveShadow;g.add(out)}}
const glowMap=canvasMap(96,96,(c,w,h)=>{const grad=c.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'#fff');grad.addColorStop(.26,'#ffffff62');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,w,h)});
function glow(g,x,y,z,w,color,opacity=.55){const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));sprite.scale.set(w,w,1);return add(g,sprite,x,y,z)}
function makeCat(root,i,getFloor=floor){
 const carrier=group(root),{rig,pose}=catRig(i);carrier.add(rig);
 const veil=new T.MeshBasicMaterial({color:i?0x99cbff:0xffcf75,transparent:true,opacity:.39,depthWrite:false});
 const parts=[];rig.traverse(obj=>{if(obj.isMesh)parts.push([obj,obj.material])});let echo=false;
 const shade=new T.MeshBasicMaterial({map:glowMap,transparent:true,color:0x1a0a29,depthWrite:false,opacity:.9});let shadow=mesh(root,new T.PlaneGeometry(2.2,1.8),shade,0,0,0);shadow.rotation.x=-PI/2;const circle=hoop(root,0,0,0,.62,.025,light(i?0x9bdfff:0xffec9f));
 return {carrier,update(p,s,t,selected){
  carrier.visible=selected||!apart(s);if(!carrier.visible){shadow.visible=circle.visible=false;return}
  const nowEcho=!selected&&echoOnly(s);if(nowEcho!==echo){echo=nowEcho;for(const [o,m]of parts){o.material=echo?veil:m;o.castShadow=!echo}}
  const v=clamp(Math.hypot(p.dx,p.dz)/6.5,0,1);carrier.position.set(p.x,p.y,p.z);rig.rotation.y=p.angle;rig.rotation.x=p.burst?.17:0;
  const other=s.cats[1-i],nest=s.level===50&&!echoOnly(s)&&p.on&&other.on&&v<.02&&Math.hypot(other.dx,other.dz)<.15&&Math.hypot(p.x-other.x,p.z-other.z)<1.7&&Math.abs(p.y-other.y)<.15;
  if(nest){
   const heading=Math.hypot(p.x-other.x,p.z-other.z)<.28?(i?-1.36:1.36):Math.atan2(other.x-p.x,other.z-p.z)+(i?-.085:.085);
   carrier.position.x=(p.x+other.x)*.5-Math.sin(heading)*.488;carrier.position.z=(p.z+other.z)*.5-Math.cos(heading)*.488;rig.rotation.y=heading
  }
  const tapping=p.knock>0&&s.t-p.knock<168;
  pose(tapping?(s.t-p.knock)/120:t,p.step,v,!p.on,nest?'close':tapping?'tap':'idle');
  const scale=p.pop?p.pop*1.05:0,unit=s.boat?.76:.88;
  rig.scale.set(unit*(1+scale),unit*((p.burst?.78:p.on?1:1.04)-scale),unit*(p.burst?1.27:1));
  const ground=getFloor(s,p.x,p.z,p.y,i);shadow.visible=ground>-5;shadow.position.set(p.x,ground+.052,p.z);circle.position.set(p.x,ground+.06,p.z);circle.visible=selected&&ground>-5;circle.scale.setScalar(1+Math.sin(t*4)*.04);shade.opacity=clamp(1-(p.y-ground)*.17,.34,.95)}}}
const skyTex=canvasMap(1024,1024,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#11132d');gr.addColorStop(.45,'#292d5a');gr.addColorStop(.72,'#624673');gr.addColorStop(1,'#191329');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<440;i++){c.fillStyle=`rgba(255,232,182,${random()*.7})`;c.beginPath();c.arc(random()*w,random()*h,random()*1.6,0,tau);c.fill()}});
const timber=[0xb46945,0xad623f,0xc17c50,0xc68655,0xba7348];
function deck(g,[a,b,c,d],index){const w=b-a,x=(a+b)/2;box(g,x,-.72,0,w-.3,1.24,d-c-.26,0x623644,.16);box(g,x,-.48,0,w+.05,.13,d-c+.05,0xeaa365,.045);for(let i=0;i<10;i++){let z=c+.48+.96*i;box(g,x,-.158,z,w,.31,.952,timber[(i*2+index)%5],.053);
 for(const side of [a+.28,b-.28])cyl(g,side,.005,z,.048,.048,.016,0x653839,8);
 for(let j=0;j<5;j++){let len=random()*1.3+.15;ball(g,a+1+random()*(w-2),.001,z-.29+random()*.6,len*.52,.002,.012,0x985539)}}
 for(const xx of [a+.75,b-.75]){box(g,xx,-4.48,4.1,.81,7.25,.8,0x583345,.09);box(g,xx,-1.3,4.1,1.1,.21,1.12,0xb8724b,.04)}
 for(let k=0;k<3;k++){const cx=x+(k-1)*w*.305;box(g,cx,-1.05,4.683,w*.27,.65,.2,0x8b4a3c,.06);ball(g,cx,-1.05,4.84,.123,.12,.12,0xffbc58)}
}
function volume(g,a,y,c,w,h,d,tint){box(g,a,y-h/2,c,w-.14,h*.77,d-.14,0xffdaa0,.04);for(const yy of [y-.055,y-h+.055])box(g,a,yy,c,w,.11,d,tint,.055);box(g,a-w/2+.075,y-h*.5,c,.22,h,d,tint,.072);for(let j=0;j<2;j++)box(g,a-w*.5+.08,y-h*.5,c+(j?1:-1)*d*.34,.24,h+.012,.08,0xf1b866,.032);box(g,a+.4,y-h*.55,c+d/2,.3,.05,.45,0xc84850)}
function plant(g,x,z){cyl(g,x,.42,z,.49,.34,.82,0x996668);cyl(g,x,.79,z,.55,.55,.15,0xeeb479);for(let i=0;i<12;i++){let a=i*2.4;const leaf=ball(g,x+Math.cos(a)*.33,1+random()*.7,z+Math.sin(a)*.33,.19,.55+random()*.33,.18,i%2?0x339288:0x7fb977);leaf.rotation.z=-Math.cos(a)*.78;leaf.rotation.x=Math.sin(a)*.78}}
function buildRoom(root){const g=group(root);islands.forEach((p,i)=>deck(g,p,i));
 const colors=[0x3e7d8e,0xbf5553,0x56568f,0x8b4463,0x99724b];
 for(let x=-10;x<=50;x+=6){box(g,x,-.6,-7.5,6,8,.72,0x32283f);box(g,x,3.51,-7.48,6,.22,.9,0x86443a);box(g,x,-.2,-6.84,6,.26,1.38,0x75443b);
 for(let i=0;i<10;i++){let h=1.4+random()*1.86;let xx=x-2.76+i*.6;box(g,xx,h/2-.07,-6.89,.56,h,1.02,colors[Math.floor(random()*5)]);for(let yy of [.3,h-.42])box(g,xx,yy,-6.355,.49,.11,.05,0xf1b369)}
 box(g,x-3,1.58,-6.63,.22,3.9,1.45,0x694144)}
 for(let x=-8;x<52;x+=10){rope(g,[[x,5.5,-6.6],[x+5,3.73,-6.6],[x+10,5.5,-6.6]],0x622d2e,.035);for(let j=0;j<7;j++){let dx=10*j/7;const y=3.66+1.77*((dx-5)/5)**2;ball(g,x+dx,y,-6.52,.098,.142,.098,light(0xffdb8c));if(j%2===0)glow(g,x+dx,y,-6.47,1.3,0xffb351)}}
 for(let x of [0,20,38]){const y=6.8;const disc=cyl(g,x,y,-7.5,3.48,3.48,.28,light(0x485eaa),48);disc.rotation.x=PI/2;hoop(g,x,y,-7.15,3.54,.225,0x955740,false);hoop(g,x,y,-7.13,3.31,.053,0xffcb80,false);ball(g,x+.99,y+.42,-7.16,.93,.93,.12,light(0xffe2a6));glow(g,x+.99,y+.42,-6.9,4.9,0xffdb8d,.36);for(let k=0;k<25;k++){let r=random()*3.17,a=random()*tau;shine(g,x+Math.cos(a)*r,y+Math.sin(a)*r,-7.17,.023+random()*.076,light(0xfceccd))}box(g,x,y,-6.87,.16,7,.16,0x864437);box(g,x,y,-6.86,7,.17,.15,0x864437)}
 for(let x of [-4.4,15,41.9])plant(g,x,-4.94);
 for(let x of [-3.2,34.45]){const z=-4.95;cyl(g,x,.18,z,.72,.8,.22,0xa36538);cyl(g,x,1.63,z,.09,.12,3.1,0xdd984a);cyl(g,x,3.04,z,.63,1.24,1.22,light(0xffb968),12);for(let y of [2.44,3.64])hoop(g,x,y,z,y<3?1.23:.635,.045,0xd48140);ball(g,x,2.46,z,.33,.29,.34,light(0xffefad));glow(g,x,2.52,z+.45,5.5,0xffb452);add(root,new T.PointLight(0xffa451,17,9,2),x,2.5,z+1.12)}
 for(let x of [4.81,23,40.7]){let z=-5.26;cyl(g,x,.67,z,.65,.52,1.34,0x429c99);hoop(g,x,1.34,z,.634,.049,0xffe5ab);cyl(g,x,1.335,z,.55,.55,.02,0x432432);hoop(g,x+.62,.66,z,.365,.09,0x459d94,false);shine(g,x,.7,z+.6,.22,0xffda8b)}
 for(let j=0;j<2;j++)volume(g,19.65,.53+j*.53,-2.975,7.9,.53,3.25,j?0x327982:0xbf4a50);
 const rug=canvasMap(512,300,(c,w,h)=>{c.fillStyle='#723658';c.fillRect(0,0,w,h);c.strokeStyle='#ffcc84';for(let d of [7,12,26]){c.lineWidth=d===12?3:1.6;c.strokeRect(d,d,w-d*2,h-d*2)}c.translate(w/2,h/2);c.beginPath();c.arc(0,0,94,0,tau);c.stroke();for(let j=0;j<12;j++){c.rotate(tau/12);c.beginPath();c.moveTo(0,106);c.lineTo(19,41);c.lineTo(0,18);c.lineTo(-19,41);c.closePath();c.stroke()}});const carpet=mesh(g,new T.PlaneGeometry(4.9,3.75),new T.MeshStandardMaterial({map:rug}),-1.3,.009,.26);carpet.rotation.x=-PI/2;carpet.castShadow=false;
 batch(g);return g}
function tile(root,at,i){const [x,z]=at,c=i?0x86dfff:0xffd275;const g=group(root,x,.024,z);cyl(g,0,.014,0,1.16,1.23,.1,i?0x383879:0x874c31);hoop(g,0,.08,0,1.08,.055,light(c));hoop(g,0,.078,0,.9,.017,light(c));if(i){cyl(g,0,.081,0,.61,.6,.02,light(c));cyl(g,.22,.1,-.16,.55,.55,.02,light(0x393777))}else{cyl(g,0,.08,0,.38,.38,.024,light(c));for(let k=0;k<8;k++){const a=k*PI/4;box(g,.63*Math.cos(a),.08,.63*Math.sin(a),.27,.026,.073,light(c)).rotation.y=-a}}const aura=glow(g,0,.15,0,3.5,c);return aura}
function newBell(root,i){const [x,z]=bells[i],c=i?0x82c7f7:0xe6993a;const g=group(root,x,3.26,z);cyl(g,0,.05,0,.316,.55,.69,c);ball(g,0,.36,0,.32,.22,.32,c);hoop(g,0,-.29,0,.54,.066,0xffec99);ball(g,0,-.42,0,.117,.117,.117,0xffcf6d);cyl(g,0,2.9,0,.023,.023,4.78,0xe6ad53);hoop(root,x,1.1,z,.97,.044,light(i?0x9addff:0xffdc89));const flare=glow(g,0,0,0,2.4,c);return {g,flare}}
function confetti(root){let pool=Array.from({length:64},()=>{let obj=mesh(root,geo('dust',()=>new T.OctahedronGeometry(1)),light(0xffe2a4));obj.visible=false;obj.castShadow=false;return {obj,age:2}}),next=0;return {puff(p,i,n){for(let j=0;j<n;j++){const a=random()*tau,q=pool[next++%pool.length];q.age=0;q.vx=Math.cos(a)*(random()*3+.4);q.vz=Math.sin(a)*2.2;q.vy=random()*3+.6;q.obj.position.set(p.x,p.y+.16,p.z);q.obj.material=light(i?0xb2eaff:0xffdc90);q.obj.visible=true}},tick(dt){for(const q of pool){if(!q.obj.visible)continue;q.age+=dt;q.vy-=9*dt;q.obj.position.addScaledVector(new T.Vector3(q.vx,q.vy,q.vz),dt);q.obj.scale.setScalar(.11*(1-q.age*2));if(q.age>.48)q.obj.visible=false}}}}
export function createWorld(canvas,adventure=null){const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;const root=new T.Scene();root.background=skyTex;root.fog=new T.FogExp2(0x363760,.008);const flat=new T.OrthographicCamera(-9,9,6,-6,.1,90),lens=new T.PerspectiveCamera(45,1,.1,96);let camera=flat;
 const marker=group(root);marker.visible=false;const ring=hoop(marker,0,0,0,.54,.047,light(0x92ffe0));const point=hoop(marker,0,.006,0,.31,.019,light(0xfff9da));const cross=group(marker);for(const sign of [-1,1])box(cross,0,.02,0,.68,.033,.065,light(0xffbb9d)).rotation.y=sign*.785;
 const sunbeam=new T.DirectionalLight(0xffdfae,2.56);root.add(sunbeam,sunbeam.target);sunbeam.castShadow=true;sunbeam.shadow.mapSize.set(1024,1024);Object.assign(sunbeam.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:.3,far:46});sunbeam.shadow.normalBias=.02;sunbeam.shadow.bias=-.00035;root.add(new T.HemisphereLight(0xfff3f1,0xdba8d2,1.58));add(root,new T.DirectionalLight(0xabbfff,1.42),5,6,-9);
 const regular=group(root),journey=adventure?.({T,root,group,mesh,box,hoop,ball,cyl,light,shine,glow,canvasMap,material,geo,add,batch,rope,PI,tau,random,deck,volume,plant,skyTex});
 const getFloor=(s,x,z,y,i)=>journey&&s.level>1?journey.height(s,x,z,y,i):floor(s,x,z,y);
 buildRoom(regular);const cats=[makeCat(root,0,getFloor),makeCat(root,1,getFloor)],pads=[tile(regular,sun,0),tile(regular,moon,1)],bells3=[newBell(regular,0),newBell(regular,1)];
 const path=group(regular);for(let j=0;j<11;j++){const xx=6.39+j*.772;box(path,xx,-.136,1.2,.751,.26,3.6,j%2?0x4360a5:0x536db1,.055);for(let z of [-.46,2.86])box(path,xx,.009,z,.72,.02,.06,light(0x8ceaff));shine(path,xx,.009,1.2,.17,light(0xffdfa2)).rotation.x=-PI/2}
 const floaters=group(regular);books.forEach(([a,b,c,d,h],i)=>volume(floaters,(a+b)/2,h,(c+d)/2,b-a,.54,d-c,i?0xd96c65:0x4686a5));
 hoop(regular,end[0],.055,end[1],2.07,.077,light(0xffdf8a));shine(regular,end[0],.064,end[1],1.3,light(0xffd883)).rotation.x=-PI/2;
 const stars=motes.map(([x,z,y])=>{let g=group(regular,x,y,z);shine(g,0,0,0,.28,light(0xffea91));glow(g,0,0,0,1.34,0xffbd47);return g});const dust=confetti(root);
 let vw,vh,span=0,cx=0,cz=0,highBell=0,ratio=1;function resize(){vw=canvas.clientWidth;vh=canvas.clientHeight;ratio=vw/vh;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.55,Math.sqrt(1900000/(vw*vh))));renderer.setSize(vw,vh,false);span=0}window.addEventListener('resize',resize);resize();
 function project(x,y,z){const v=new T.Vector3(x,y,z).project(camera);return [vw*(1+v.x)/2,vh*(1-v.y)/2]}
 let river,cy=0;
 const mountain=skyScene({root,T,light,mesh,box,cyl,ball,shine,glow,canvasMap,hoop,batch,group,geo});
 let sx=0,sz=0,skyFirst=true;
 const look=new T.Vector3();function draw(s,id,t,dt,both,quiet,view){
 if(!s.sky){mountain.clear();skyFirst=true}
 else if(!view)view={depth:true,yaw:0,pitch:.56};
 if(s.boat){river??=riverScene({T,group,mesh,box,ball,cyl,light,shine,hoop,glow,rope,batch,makeCat,canvasMap});river.draw(renderer,s,t,dt,ratio,quiet);return}
 const p=s.cats[id],q=s.cats[1-id],sep=Math.abs(p.x-q.x),deep=!!view?.depth;
 const together=clamp((9-Math.hypot(p.x-q.x,p.z-q.z))/3,0,1);
 const share=both?1:deep?(s.stage===0?.83:.38)*together:ratio>1.18?clamp((12-sep)/6,0,1):0;
 const zf=ratio<.86?-.1:.1;const mix=span?1-Math.exp(-Math.min(dt,.08)*(quiet?5:8)):1;
 // Keep the overhead bell and the top of Yueyue's boosted arc below the objective bar.
 const relay=s.level===23&&s.stage===0&&!s.gate.fixed;
 const toss=journey&&s.level>1?journey.tossFrame?.(s):null;
 const table=journey&&s.level>1?journey.tableFrame?.(s):null;
 const springView=relay||toss?1:ratio<=1.18?0:journey?journey.springZoom(s):0;
 highBell+=(springView-highBell)*mix;
 const heightMin=11.8+highBell*(3.6+clamp((390-vh)/65,0,1.8));
 const desired=toss?Math.max(toss.width,ratio*heightMin):Math.max(table!=null?13.5:11.55,Math.min(33+highBell*9,ratio*heightMin),share*sep+7);
 span+=(desired-span)*mix;let tx=p.x+(q.x-p.x)*share*.5;tx+=quiet?0:.57+.08*(1-share)*clamp(p.dx,-6.5,6.5);tx=clamp(tx,deep?-3.5:-.77,journey&&s.level>1?journey.maxX(s):39);
 cx+=((toss?toss.x:(table??tx))-cx)*mix;cz+=((toss||table!=null?0:(p.z+(q.z-p.z)*share*.5)*(deep?.77:.45)+zf)-cz)*mix;const height=span/ratio;
 if(deep){camera=lens;lens.aspect=ratio;lens.fov=ratio<1?56:44;
  const d=toss?Math.max(20,span/(2*ratio*Math.tan(lens.fov*PI/360))+6):table!=null?Math.max(15,13.5/(2*ratio*Math.tan(lens.fov*PI/360))+4):Math.max(10.8+highBell*(3.4+together*1.22),10.6/ratio),r=d*Math.cos(view.pitch),ay=1.03+highBell*1.18;
  look.set(cx,ay,cz);lens.position.set(cx+r*Math.sin(view.yaw),ay+d*Math.sin(view.pitch),cz+r*Math.cos(view.yaw));
 }else{camera=flat;flat.left=-span/2;flat.right=span/2;flat.top=height/2;flat.bottom=-height/2;const aimY=(journey&&s.level>1?1.5:1.05)+highBell*.87;look.set(cx,aimY,cz);flat.position.set(cx,21+aimY,cz+25)}
 if(s.sky){
  const base=station(s,id,p.pad),next=station(s,id,Math.min(p.pad+1,lastIndex(s)));
  const smooth=skyFirst?1:1-Math.exp(-dt*9),ground=base.y;
  const yaw=deep?view.yaw:0, pitch=deep?view.pitch:.78,sy=Math.sin(yaw),co=Math.cos(yaw);
  const ahead=clamp((p.x-next.x)*sy+(p.z-next.z)*co,0,8);
  const lead=quiet?1.3:clamp(.5+ahead*.24,1,2.35);
  const followY=ground+1.18+Math.max(0,next.y-ground)*.25+clamp((p.y-ground)*.47,0,3.7);
  sx+=(p.x-sy*lead+clamp((next.x-p.x)*.16,-1,1)-sx)*smooth;
  sz+=(p.z-co*lead-sz)*smooth;cy+=(followY-cy)*smooth;skyFirst=false;
  look.set(sx,cy,sz);
  if(deep){
   lens.fov=ratio<1?60:51;
   const distance=Math.max(ratio<1?13:12.9,8.78/ratio)+(s.level===28?2.1:0),radius=distance*Math.cos(pitch);
   lens.position.set(sx+radius*sy,cy+distance*Math.sin(pitch),sz+radius*co)
  }else{
   const h=Math.max(s.level===28?19:15.5,13.4/ratio);flat.left=-h*ratio*.5;flat.right=-flat.left;flat.top=h*.5;flat.bottom=-flat.top;flat.position.set(sx,cy+26,sz+24)
  }
  sunbeam.position.set(sx-6,cy+14,sz+6);sunbeam.target.position.set(sx,cy,sz)
 }else{sunbeam.position.set(cx-6,13,5);sunbeam.target.position.set(cx,0,0)}
 camera.updateProjectionMatrix();camera.lookAt(look);camera.updateMatrixWorld();
 const aim=view?.landing;marker.visible=!!aim;if(aim){marker.position.set(aim.x,aim.y+.036,aim.z);ring.material=light(aim.safe?0x87ffdb:0xff755e);point.visible=aim.safe;cross.visible=!aim.safe}
 cats.forEach((obj,i)=>{const pp=s.cats[i];obj.update(pp,s,t,id===i);if(pp.burst&&!quiet)dust.puff(pp,i,2)});dust.tick(dt);
 regular.visible=!journey||!(s.level>1);if(journey)journey.update(s,id,t,dt,quiet);if(s.sky)mountain.update(s,id,t,camera,quiet);if(!regular.visible){renderer.render(root,camera);return}
 pads[0].material.opacity=s.lit?.88:.25;pads[1].material.opacity=s.locked?.95:.25;path.visible=s.lit;floaters.visible=s.hit.every(Boolean);
 bells3.forEach(({g,flare},i)=>{const age=s.hit[i]?s.t/120:0;g.rotation.z=quiet?0:age?Math.sin(age*6.5)*.18:Math.cos(t*2+i)*.038;flare.material.opacity=s.hit[i]?.87:.15});
 stars.forEach((g,i)=>{g.visible=!(s.found&1<<i)&&(i!==3||s.lit)&&((i!==6&&i!==7)||floaters.visible);g.position.y=motes[i][2]+.1*Math.sin(t*2.5+i);g.rotation.y=Math.sin(t*2+i)*.65;g.rotation.z=t*.54+i});renderer.render(root,camera)}
 return {draw,project,dust,renderer,resize,reset(){span=0;skyFirst=true}}}
