import * as T from 'three';
import {catRig,designs} from './cat-rig.js';
import scenes from './art/catfolk/story-art.json';
import {story as pages,prologue} from './story.mjs';
const $=s=>document.querySelector(s);
const canvas=$('canvas'),web=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
const stage=new T.Scene(),cam=new T.OrthographicCamera(-3,3,1.65,-1.65,.1,60);
const cats=designs.map((_,i)=>catRig(i));cats.forEach(c=>stage.add(c.rig));
stage.add(new T.HemisphereLight(0xfff7e8,0xeacce9,1.79));
const key=new T.DirectionalLight(0xffecd7,2.05);key.position.set(-4,6,5);stage.add(key);
const edge=new T.DirectionalLight(0xe1ebff,2.45);edge.position.set(2,3,-4);stage.add(edge);
const shine=new T.DirectionalLight(0xffffff,.41);shine.position.set(4,2,5);stage.add(shine);
let turn=0,tilt=.11,scale=1,pose='idle',mode=-1,pin=false,drag,x,y,spin=false;
const shadow=document.createElement('canvas');shadow.width=shadow.height=128;const sc=shadow.getContext('2d'),fill=sc.createRadialGradient(64,64,2,64,64,64);fill.addColorStop(0,'#241b4c70');fill.addColorStop(1,'#241b4c00');sc.fillStyle=fill;sc.fillRect(0,0,128,128);
const shadows=cats.map(()=>{const m=new T.Mesh(new T.PlaneGeometry(2.7,2.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;stage.add(m);return m});
function frame(t){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const ratio=w/h,extent=Math.max(1.50,(mode<0?2.13:1.30)/ratio)/scale;
 if(canvas.width!==Math.round(w*1.75)||canvas.height!==Math.round(h*1.75))web.setSize(Math.round(w*1.75),Math.round(h*1.75),false);
 cam.left=-extent*ratio;cam.right=-cam.left;cam.bottom=-extent;cam.top=extent;cam.updateProjectionMatrix();cam.position.set(0,1.18+8*Math.sin(tilt),8*Math.cos(tilt));cam.lookAt(0,1.18,0);
 cats.forEach((c,i)=>{const side=i?1:-1;c.rig.visible=shadows[i].visible=mode<0||i===mode;if(!c.rig.visible)return;
  c.rig.position.set(mode<0?side*(pose==='close'?.55:.955):0,0,0);shadows[i].position.copy(c.rig.position);
  c.rig.rotation.y=turn-(mode<0&&pose==='close'?side*1.31:0);
  c.pose(pin?.9:t,t*11,pose==='run'?1:0,pose==='jump',pose);if(pose==='jump')c.rig.position.y=.12+.09*Math.sin(t*4)
 });web.render(stage,cam)
}
function animate(ms){if(!pin){if(spin)turn+=.008;frame(ms*.001);requestAnimationFrame(animate)}}
function select(n){mode=n;turn=0;scale=1;document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cat===mode)));$('#name').textContent=n<0?'怡怡和月月' :designs[n].name+' · '+designs[n].title;$('#bio').textContent=['一个认得每一盏灯，一个认得每一道门。她们的阁楼门铃坏了很多年，谁都没再提起要修。','她把月月送的雏菊别在耳边，又照着花瓣做了盏小灯。全灯港的灯她都能修好，唯独阁楼那只门铃，她每次拿起工具，都会想起月月说的那句「别修」。','月月认识每一条小巷，连拆掉的旧门牌都记得。她把怡怡修好的星坠别在斗篷上。等人的时候，她会捏住它，尾尖悄悄画圈。'][n+1];$('#color').innerHTML=(n<0?[0xf4a052,0xf77480,0x128779,0x444979,0xffca56]:n?[0x444979,0x9199db,0xffca56,0xd2914c]:[0xf4a052,0xfff1da,0x128779,0xf77480]).map(v=>`<i style="background:#${v.toString(16).padStart(6,'0')}"></i>`).join('')}
function choose(action){pose=action;if(action==='close'){select(-1);spin=false}document.querySelectorAll('[data-pose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pose===pose)))}
const tale=[38,39,50].map((level,j)=>['0'+(j+1),['暮色站台','灯港双轨','雏菊与星光'][j],pages[level].text,...pages[level].dialogue]);
function story(j){const [n,name,caption,a,b]=tale[j];$('#story').innerHTML=`<img src="${scenes[j]}" alt="${name}"><section><small>第 ${n} 幕</small><h2>${name}</h2><p>${caption}</p><p><strong>怡怡</strong>　${a}<br><strong>月月</strong>　${b}</p></section>`;document.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.shot===j)))}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cat!==undefined){select(+d.cat);choose('idle')}
 if(d.pose)choose(d.pose);
 if(d.deg!==undefined){turn=Number(d.deg)*Math.PI/180;tilt=.045;spin=false}
 if(d.shot!==undefined)story(+d.shot);
 if(b.id==='spin')spin=!spin;if(b.id==='reset'){turn=0;tilt=.11;spin=false;scale=1}
 $('#spin').textContent=spin?'停下':'自动旋转';if(d.zoom)scale=T.MathUtils.clamp(scale+(+d.zoom),.75,1.65)
});
canvas.onpointerdown=e=>{if(drag!=null)return;drag=e.pointerId;x=e.clientX;y=e.clientY;spin=false;$('#spin').textContent='自动旋转';canvas.setPointerCapture(drag)};
canvas.onpointermove=e=>{if(e.pointerId!==drag)return;turn+=(e.clientX-x)*.015;tilt=T.MathUtils.clamp(tilt+(e.clientY-y)*.008,-.14,.7);x=e.clientX;y=e.clientY};
canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null};
$('#lore').innerHTML=prologue.map(([title,copy],idx)=>`<div><small>0${idx+1}</small><h3>${title}</h3><p>${copy}</p></div>`).join('');
select(-1);story(0);requestAnimationFrame(animate);
if(ART_EXPORT){
 window.assetView=(i,angle,mood='idle')=>{pin=true;select(i);pose=mood;turn=angle*Math.PI/180;tilt=.045;frame(.9);return canvas.toDataURL('image/png')};
 window.rigs=cats
}
