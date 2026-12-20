import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {character,moves} from './cast.js';
import {levels,num,chapters} from './campaign.mjs';
import {mount} from './miniature.js';
import {flat,drum,torus,bake,group,discard} from './mesh.js';
const $=id=>document.getElementById(id),icons=LUCIDE;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.04,1000);
const gl=new T.WebGLRenderer({canvas:$('studio'),alpha:true,antialias:true});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const control=new OrbitControls(camera,gl.domElement);control.enableDamping=true;control.dampingFactor=.15;control.autoRotateSpeed=1.82;
const actors=[character(0),character(1)],stage=group(scene,'Stage');
let mode='pair',building,motor,time=0,prev=0,playing=true,wire=false;
const key=new T.DirectionalLight(0xfff3d4,2.18);key.position.set(-3.5,6,4.7);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00025;key.shadow.normalBias=.012;
const rim=new T.DirectionalLight(0xffdfbf,2.11);rim.position.set(3,4,-4);
scene.add(key,rim,new T.HemisphereLight(0xfff4f2,0xd6d3fe,1.61));
drum(stage,0x1b5759,[[0,-.18,0],2.9,2.78,.32,80]);drum(stage,0xffdf90,[[0,-.27,0],2.88,2.89,.049,80]);
drum(stage,0xfff2d2,[[0,-.029,0],2.85,2.89,.05,80]);
for(const r of [2.51,2.62])torus(stage,0xe9b857,[[0,0,0],r,.017,flat]);
bake(stage);actors.forEach(c=>scene.add(c.root));
function frame(reverse=false){
  const portrait=innerWidth<innerHeight,scale=portrait?1.39:1;
  let center=new T.Vector3(0,portrait?.9:1.11,0),direction=new T.Vector3(0,.108,reverse?-1:1);
  let radius=Math.max(5.96*scale,(mode==='pair'?8.61:4.48)/camera.aspect);
  if(building){
    const box=new T.Box3().setFromObject(building,true),span=box.getSize(new T.Vector3());center=box.getCenter(center);
    radius=Math.max((portrait?2.32:2.05)*span.z/(portrait?1:Math.min(camera.aspect,1.75)),2.12*span.x/Math.min(1,camera.aspect));
    direction=new T.Vector3(portrait?.085:.97,.94,portrait?.73:.46);if(reverse)direction.multiply(new T.Vector3(-1,1,-1));
  }
  control.target.copy(center);camera.position.copy(direction.normalize().multiplyScalar(radius)).add(center);
  control.minDistance=building?3:1.72;control.maxDistance=radius*2.31;control.update();
}
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  gl.setPixelRatio(Math.min(1.65,devicePixelRatio));gl.setSize(innerWidth,innerHeight,false);frame();
}
function wireframe(){scene.traverse(m=>{if(m.isMesh)m.material.wireframe=wire});$('wire').setAttribute('aria-pressed',wire)}
function update(){
  if(building){scene.remove(building);discard(building);building=null;motor=null}
  const map=mode==='level';stage.visible=!map;key.castShadow=!map;
  stage.scale.setScalar(mode==='pair'?1:.64);document.body.classList.toggle('scenery',map);
  for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===mode);
  $('motion').hidden=map;$('list').hidden=!map;
  actors.forEach((c,i)=>{c.root.visible=mode==='pair'||String(i)===mode;c.root.position.x=mode==='pair'?i?1.14:-1.14:0});
  if(map){
    const l=levels[$('list').selectedIndex];building=group(scene,'Set');motor=mount(building,l);
    $('title').textContent=l.place;$('description').textContent=chapters[l.ch]+' · '+l.name;
  }else{
    $('title').textContent=({pair:'怡怡与月月',0:'怡怡',1:'月月'})[mode];
    $('description').textContent=({pair:'黄昏修灯师 · 星夜送信人',0:'黄昏修灯师 · 雏菊与黄铜灯',1:'星夜送信人 · 星坠与邮包'})[mode];
  }
  wireframe();frame();
}
for(const e of document.querySelectorAll('[data-symbol]')){e.innerHTML=icons[e.dataset.symbol];e.setAttribute('aria-label',e.title)}
for(const e of document.querySelectorAll('[data-mode]'))e.onclick=()=>{mode=e.dataset.mode;update()};
for(const [j,label] of ['待机','奔跑','起跳','敲窗','重逢','划桨','冲刺','搬运'].entries())$('motion').add(new Option(label,moves[j]));
levels.forEach(l=>$('list').add(new Option(num(l.index)+'　'+l.name,l.index)));
$('list').onchange=update;
function next(d){const el=mode==='level'?$('list'):$('motion');el.selectedIndex=(el.selectedIndex+d+el.length)%el.length;if(el===$('list'))update()}
$('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1);$('front').onclick=()=>frame();$('back').onclick=()=>frame(true);
$('spin').onclick=()=>{$('spin').setAttribute('aria-pressed',control.autoRotate=!control.autoRotate)};
$('wire').onclick=()=>{wire=!wire;wireframe()};
$('play').onclick=()=>{playing=!playing;$('play').innerHTML=icons[playing?'pause':'play']};
window.addEventListener('resize',resize);resize();update();
function loop(now){
  const dt=Math.min(.08,(now-prev)/1000);prev=now;if(playing)time+=dt;
  const name=$('motion').value;
  for(const a of actors)if(a.root.visible){
    a.pose(time,name,name==='Paddle'?time*6.28:time*11);
    a.root.position.y=name==='Paddle'?.23:name==='Jump'?.43*Math.abs(Math.sin(time*3)):0;
  }
  motor?.animate(time);control.update(dt);gl.render(scene,camera);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
