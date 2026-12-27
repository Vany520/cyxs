import {T,blob,group} from '../../lantern100/view/craft.js';
import {character} from '../../lantern100/cast/index.js';
import {leap,waveTime} from '../core/motion.mjs';
import {contact} from './contact.mjs';
import {performance} from './poses.mjs';

const pace=1.82/2.35;
const shortest=r=>Math.atan2(Math.sin(r),Math.cos(r));
function weight({root,tail},circle,{p,sink,calm}){
  const height=leap(p),stretch=calm?0:height*.034-sink;
  root.scale.set(pace*(1-stretch*.49),pace*(1+stretch),pace*(1-stretch*.49));
  root.position.y=height+(p.rest?.16:.064);
  root.rotation.x=calm?0:sink*1.12+height*.048;
  if(!calm)tail.rotation.x+=sink*2.6-height*.14;
  circle.scale.set(.6-.19*height,.012,.39-.12*height);
  circle.material.opacity=.23-.14*height;
}
function greeting(cat,seat){
  const side=seat?1:-1,arm=cat.root.getObjectByName(seat?'Arm_L':'Arm_R');
  const elbow=cat.root.getObjectByName(seat?'Elbow_L':'Elbow_R');
  return (p,calm)=>{
    if(!p.gesture||p.item||p.walking||p.hop||p.rest)return;
    const t=waveTime-p.gesture,rise=Math.min(1,t*5,p.gesture*4);
    const swing=calm?0:Math.sin(t*13-seat*1.45);
    arm.rotation.x=-(1.86+.21*swing)*rise;
    arm.rotation.z=side*(.47+rise*(.11+swing*.27));
    elbow.rotation.x=-.75*rise;
    cat.head.rotation.z+=side*.11*rise;
    cat.dress();
  };
}
function motion(p){
  if(p.hop)return 'Jump';
  if(p.walking)return 'Run';
  if(p.gesture&&p.item)return 'Knock';
  if(p.rest)return 'Paddle';
  return p.item?'Carry':'Idle';
}
export function actor(scene,seat){
  const pivot=group(scene,'旅人'),cat=character(seat,false,false);
  pivot.add(cat.root);cat.root.scale.setScalar(pace);
  const shadow=new T.MeshBasicMaterial({color:0x491326,transparent:true,opacity:.23,depthWrite:false});
  const circle=blob(pivot,shadow,[[0,.094,0],[.6,.012,.39]]),feet=contact(scene,seat);
  const lamp=cat.root.getObjectByName('Lantern'),wave=greeting(cat,seat);
  const acting=performance(cat,seat);
  let last='',step=0;
  function draw(view,frame){
    const {players,dt,time,s,epoch,id}=frame,p=players[seat];
    const arrangement=frame.arrangement;
    const pose=view.pose?.(s,p)||arrangement?.poses[seat]||p,stamp=[epoch,id,p.item,!!arrangement].join(':');
    pivot.visible=arrangement?.hidden!==seat;
    const snap=last!==stamp,alpha=snap?1:1-Math.exp(-dt*20);
    pivot.position.x+=(pose.x-pivot.position.x)*alpha;
    pivot.position.z+=(pose.z-pivot.position.z)*alpha;
    pivot.position.y+=((pose.y||0)-pivot.position.y)*alpha;
    const reverse=id===4&&seat===1&&!frame.pair&&!p.gesture&&!p.item&&!p.walking&&p.step===0;
    const face=reverse?Math.PI+.22:pose.face;
    cat.root.rotation.y+=shortest(face-cat.root.rotation.y)*alpha;
    step=snap?p.step:step+(p.step-step)*alpha;
    const carrying=!seat&&s.pig==='held';
    const mode=carrying&&!p.walking?'Carry':pose.motion||motion(p);
    const act=acting(frame,mode);
    cat.pose(time,act?.mode||mode,p.walking?step:time*3.1);
    cat.head.rotation.x-=p.item?.055:p.walking?.035:.179;
    weight(cat,circle,{p,sink:feet(frame,pivot,snap),calm:frame.calm});
    if(carrying)view.carry(s,{x:pivot.position.x,y:pivot.position.y+leap(p),z:pivot.position.z,face:cat.root.rotation.y});
    if(p.gesture&&p.item)cat.head.rotation.z+=.14*Math.sin(p.gesture*6);
    if(!carrying)wave(p,frame.calm);
    act?.draw();circle.visible=!act?.raised&&!arrangement;
    if(lamp)lamp.visible=!(frame.pair?.action==='back'||id===1&&s.lamp&&!s.done||id===4&&s.light&&!s.done);
    last=stamp;
  }
  draw.model=cat.root;
  return draw;
}
