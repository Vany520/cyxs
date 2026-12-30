import {T,bake,blob,brass,drum,group} from '../../../lantern100/view/craft.js';
import {discard} from '../../../lantern3d/mesh.js';
import {place} from '../atelier/castings.mjs';
import {instrument} from './instruments.mjs';
import {mailHit} from './mailbox.mjs';
import {target} from '../../view/pick.mjs';

const range=.21,turn=.008,reach=.029,frameTime=495,touchRadius=23;
const up=new T.Vector3(0,1,0),wrist=new T.Vector3(0,-.14,0);
const coats=[0xefab35,0x423766],fur=[0xffe3c2,0x8277a1];
export function fitSleeve(camera,sleeve,x){
  const shoulder=new T.Vector3(.61+x*.32,-1.38,0).unproject(camera).sub(camera.position);
  const forward=camera.getWorldDirection(new T.Vector3());
  shoulder.multiplyScalar(range*.79/shoulder.dot(forward)).add(camera.position);
  sleeve.parent.worldToLocal(shoulder);
  sleeve.position.lerpVectors(wrist,shoulder,.5);
  sleeve.scale.y=wrist.distanceTo(shoulder);
  sleeve.quaternion.setFromUnitVectors(up,shoulder.sub(wrist).normalize().negate());
}
function mitten(parent,seat){
  const hand=group(parent,'握持手套',[.039,-.386,-.029]);
  hand.rotation.z=.394;
  drum(hand,brass,[[0,-.179,0],.207,.219,.064,14]);
  blob(hand,fur[seat],[[0,.028,0],[.234,.239,.194],null,18]);
  blob(hand,fur[seat],[[-.195,.077,.037],[.112,.159,.099],[0,0,-.31],16]);
  for(let j=-1;j<=1;j++)blob(hand,fur[seat],[[j*.104,.138,.092],[.096,.141,.106],[0,0,-.08],13]);
  bake(hand);
  const arm=drum(hand,coats[seat],[[0,-1.162,0],.185,.31,2.029,18]);
  arm.raycast=()=>{};return arm;
}
function handheld(seat,bulb){
  const piece=new T.Group();piece.name='掌心提灯';const sleeve=mitten(piece,seat);
  const lamp=place(piece,'globe',{size:.00646,at:[0,.041,.029]});
  const glass=[];
  lamp.traverse(n=>{
    if(!n.material?.emissive?.getHex())return;
    n.material=n.material.clone();glass.push(n.material);
  });
  const target=group(piece,'调查器具');let current=null;
  piece.traverse(n=>{n.castShadow=n.receiveShadow=false});
  function show(id,lit){
    for(const m of glass){m.emissiveIntensity=lit?1.27:.135;m.color.setHex(lit?0xffffff:0xb1bac9)}
    lamp.visible=!id;target.visible=!!id;
    if(!id||current===id)return;
    discard(target);target.clear();current=id;
    const tool=instrument(id),size=new T.Box3().setFromObject(tool).getSize(new T.Vector3());
    const scale=.933/Math.max(size.x,size.y);
    tool.scale.setScalar(scale);tool.position.set(0,.007,.039);target.add(tool);
    tool.traverse(n=>{n.castShadow=n.receiveShadow=false});
  }
  return {piece,bulb,show,sleeve};
}
function corner(panel,cam,canvas){
  const {clientWidth:w,clientHeight:h}=canvas;
  const rect=panel.getBoundingClientRect();
  const open=!panel.hidden&&!panel.closest('.clearLens'),right=open&&rect.left>w/3;
  const bottom=open&&!right?rect.top:h;
  const span=Math.max(57,Math.min(129,w*.174,h*.191));
  const x=right?rect.left-span*.69:open?w-span*.93:w-Math.max(76,span*1.66);
  const y=bottom-span*.558-(open?19:w<540?92:57);
  const size=span*2*range/(h*cam.projectionMatrix.elements[5]);
  return {size,x:2*x/w-1,y:1-2*y/h,center:{x,y,r:Math.max(touchRadius,span*.31)}};
}
function pin(camera,hand,pos){
  const {piece,bulb}=hand,{size,x,y,phase,active}=pos;
  const forward=camera.getWorldDirection(new T.Vector3());
  const line=new T.Vector3(x,y,0).unproject(camera).sub(camera.position);
  piece.position.copy(camera.position).addScaledVector(line,range/line.dot(forward));
  piece.position.y+=phase*size;piece.scale.setScalar(size);
  piece.quaternion.copy(camera.quaternion);piece.rotateY(-.448);piece.rotateZ(.129+phase*.31);
  fitSleeve(camera,hand.sleeve,x);
  bulb.position.copy(camera.position).addScaledVector(forward,.209);
  bulb.intensity=active?1.895:0;
}
function aimAtCenter(rig,canvas){
  const {camera,click}=rig;
  const center=new T.Vector3(0,0,-1).applyMatrix4(camera.matrixWorld).project(camera);
  const result=click((1+center.x)*canvas.clientWidth/2,(1-center.y)*canvas.clientHeight/2);
  // 地面点击是走路指令，准心调查落空不能变成走路或触发背后的物件。
  return result?.type&&result.type!=='point'?result:null;
}
export function grip(rig,canvas,panel){
  const bulb=new T.PointLight(0xffbd5a,0,4.8,1.55);bulb.name='手灯';
  const hands=coats.map((_,seat)=>handheld(seat,bulb));
  const ray=new T.Raycaster(),{click,camera}=rig;
  let live,active=false,since=0,held,lit=false,rev='',trigger,center;
  rig.handheld=()=>{
    if(!active)return;
    if(trigger&&live.p.item)return {type:'act',action:'useKit',key:live.p.item};
    if(trigger)return {type:'held'};
    lit=!lit;
    return {type:'lantern',lit};
  };
  rig.overLamp=(x,y)=>{
    if(!active)return false;
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const visible=[];
    held.piece.traverseVisible(n=>{if(n.isMesh)visible.push(n)});
    // 线、环和钳口都是空心的。握持点周围保留一个指腹大小的命中区，防止点穿到后面的机关。
    const inside=Math.hypot(x-center.x,y-center.y)<=center.r;
    return inside||ray.intersectObjects(visible,false).length>0;
  };
  function investigate(x,y){
    if(active&&live.s.file.ending){
      ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
      if(mailHit(live,ray))return {type:'letter'};
    }
    const command=click(x,y);
    if(command||!live?.level.observation||!live.p.item||live.pair)return command;
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const part=target(ray,live.root);
    if(part?.key!==live.p.item)return;
    const text=live.level.observation(live.s,part,live.p.seat);
    if(text)return {type:'fieldNote',text};
  }
  rig.click=(x,y)=>rig.overLamp(x,y)?rig.handheld():investigate(x,y);
  rig.inspect=()=>active?aimAtCenter({camera,click:investigate},canvas):undefined;
  return ctx=>{
    live=ctx;active=ctx.firstPerson&&!ctx.pressing&&!ctx.readingMail&&!canvas.classList.contains('applying');
    held=hands[ctx.p.seat];
    // 切换视角、合印只收起模型和亮度，不让整间房因光源数量变化而重编译。
    if(!bulb.parent)ctx.root.parent.add(bulb);
    for(const hand of hands)hand.piece.visible=active&&hand===held;
    if(!active){bulb.intensity=0;return}
    if(!held.piece.parent)ctx.root.parent.add(held.piece);
    const {level,p,s,calm}=ctx,{file}=s;
    ctx.lit=lit;trigger=!ctx.examining&&file.maker>=0&&file.used<0;
    const using=trigger||!!ctx.reach&&!ctx.examining;
    held.show(using?level.id:null,lit);
    const now=performance.now(),change=[level.id,p.item,p.seat,p.reaction].join(':');
    if(change!==rev){since=now;rev=change}
    const reaching=Math.sin(Math.min(1,(now-since)/frameTime)*Math.PI);
    const phase=calm?0:(p.walking?reach*Math.sin(p.step*1.73):turn*Math.cos(ctx.time*2))+.158*reaching;
    const location=corner(panel,camera,canvas);center=location.center;
    if(ctx.reach&&using){
      const amount=ctx.reach.amount??1;
      location.x=T.MathUtils.lerp(location.x,ctx.reach.x,amount);
      location.y=T.MathUtils.lerp(location.y,ctx.reach.y,amount);
    }
    pin(camera,held,{...location,phase:ctx.reach?0:phase,active:lit&&!using});
  };
}
