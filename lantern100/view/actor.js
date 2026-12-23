import * as T from 'three';
import {character} from '../cast/index.js';
import {scale} from '../cast/sculpt.js';
import {blob,discard,flat,paint,torus} from '../../lantern3d/mesh.js';
import {ghost,FPS} from '../core/game.mjs';
import {level,side} from '../core/book.mjs';
import {distance,mix} from '../core/motion.mjs';
import {prop} from './props.js';
import {depart} from './train.js';

const shadow=new T.MeshBasicMaterial({color:0x311825,transparent:true,opacity:.23,depthWrite:false});
const phantom=new T.MeshBasicMaterial({color:0x76ebfb,transparent:true,opacity:.43,depthWrite:true});
const tint=[paint(0xffd45e,true),paint(0x56ecff,true)];
const blend=(v,to,speed)=>mix(v,to,1-Math.exp(-speed));
const wrap=r=>Math.atan2(Math.sin(r),Math.cos(r));
const node=(a,name)=>a.root.getObjectByName(name);
const sides=['R','L'];
const turnSpeed=17;
const embrace={radius:.476,stagger:.098};
const tilt=Math.atan2(embrace.stagger,embrace.radius);

function motion(cat){
  const body=node(cat,'Torso'),coat=node(cat,'Swallowtail'),lamp=node(cat,'Lantern');
  const arms=sides.map(x=>node(cat,'Arm_'+x)),legs=sides.map(x=>node(cat,'Leg_'+x));
  const feet=sides.map(x=>node(cat,'Boot_'+x)),elbows=sides.map(x=>node(cat,'Elbow_'+x));
  const nodes=[body,cat.head,cat.tail,coat,lamp,...arms,...legs,...feet].filter(Boolean);
  const before=nodes.map(n=>n.quaternion.clone());
  function ease(dt){
    nodes.forEach((n,j)=>{
      const slow=n===cat.tail||n===coat||n===lamp;
      n.quaternion.slerp(before[j],Math.exp(-dt*(slow?10:23)));before[j].copy(n.quaternion);
    });
  }
  return {body,coat,arms,legs,feet,elbows,lamp,ease};
}
// The two seats share a visual grip point without changing the flight path.
function handhold(cat,m,{p,other,i}){
  const dx=other.x-p.x,dz=other.z-p.z,gap=Math.hypot(dx,dz);
  const radius=T.MathUtils.clamp(gap/2,.512,.555),yaw=Math.atan2(dx,dz);
  cat.root.position.x=p.x+Math.sin(yaw)*(gap/2-radius);
  cat.root.position.z=p.z+Math.cos(yaw)*(gap/2-radius);cat.root.rotation.y=yaw;
  const shoulder=m.arms[0].position,upper=-m.elbows[0].position.y,lower=(i?80:65)*scale;
  const rise=(other.y-p.y)/2+1.238-m.body.position.y-shoulder.y;
  const reach=radius-.05-shoulder.z,length=Math.hypot(reach,rise);
  const bend=.26+Math.max(0,upper+lower-length)*4,flex=lower*Math.sin(bend);
  const armAngle=-Math.PI/2-Math.atan2(rise,reach)+Math.asin(flex/length);
  for(const [j,arm] of m.arms.entries()){
    arm.scale.y=Math.sqrt(length**2-flex**2)/(upper+lower*Math.cos(bend));
    arm.rotation.set(armAngle,0,0);m.elbows[j].rotation.set(-bend,0,0);
  }
}
const endings={reunion:'Reunion',beach:'Sit',sunset:'Sit',windowKnock:'Knock',farewell:'Knock'};
function journey(s,i){
  const p=s.cats[i];
  if(s.boat)return 'Paddle';
  const end=s.finishAt!=null&&endings[level(s.id).event];
  if(end)return end;
  if(s.flight?.name==='spin')return 'Reunion';
  if(s.ready[i])return 'Carry';
  if(p.burst)return 'Dash';
  if(!p.on)return 'Jump';
  if(Math.hypot(p.dx,p.dz)>.21)return 'Run';
  return waiting(s,i,p);
}
function waiting(s,i,p){
  if(p.gesture&&s.t-p.gesture.at<63)return p.gesture.key==='wave'?'Wave':'Knock';
  if(p.item)return 'Carry';
  if(s.open[i]<s.open[1-i]&&s.t%525<113)return 'Wave';
  return 'Idle';
}
function flourish(m,p,{mode,time,speed}){
  const {body,arms,legs,feet,lamp,coat}=m;
  const fall=T.MathUtils.clamp(.5-p.vy/18,0,1),air=mode==='Jump';
  const rebound=Math.sin(Math.PI*Math.min(1,p.pop/.14));
  body.scale.set(1+.036*rebound,1-.088*rebound,1+.036*rebound);
  body.position.y-=.035*rebound;
  if(coat)coat.rotation.x+=speed*.12+Math.sin(time*4)*.018+(air?.108:0);
  if(lamp)lamp.rotation.x=.16*speed+.051*Math.sin(time*6);
  for(const j of [0,1]){
    if(air){
      legs[j].rotation.x=mix(-.99+j*.65,-.03+j*.25,fall);
      feet[j].rotation.x=.39*(1-fall)-.18*fall;
    }
    if(mode==='Sit')legs[j].rotation.x=-1.41;
    reach(m,j,{mode,time,item:p.item});
  }
  if(mode==='Sit')body.position.y=-.39;
  if(mode==='Wave')arms[1].rotation.set(-.41,0,2.26+.32*Math.sin(time*15));
}
function reach(m,j,{mode,time,item}){
  const arm=m.arms[j],hug=mode==='Reunion';
  arm.scale.y=hug?1.195:1;
  if(hug){
    arm.rotation.set(m.coat?-1.419:-1.54,0,side(j)*.043);
    m.elbows[j].rotation.x=m.coat?-.136:-.065;
    m.legs[j].rotation.x=j?.276:-.143;
  }else if(item&&mode!=='Paddle')arm.rotation.set(-1.17+.046*Math.cos(time*5),0,-side(j)*.095);
}
function place(cat,s,i){
  const p=s.cats[i],b=s.boat,d=side(i),event=level(s.id).event;
  if(b){
    cat.root.position.set(b.x+d*.74*Math.cos(b.angle),.79+.048*Math.sin(s.t/40),-b.d+d*.74*Math.sin(b.angle));
    return Math.PI-b.angle;
  }
  cat.root.position.set(p.x,p.y,p.z);
  if(s.finishAt==null)return p.angle;
  if(event==='farewell'){
    cat.root.position.z+=depart(s,i);return -d*1.34;
  }
  if(event==='beach'||event==='sunset')return Math.PI-d*.25;
  if(ghost(s)||event==='windowKnock')return -d*1.36;
  return gather(cat,s,i);
}
function gather(cat,s,i){
  const l=level(s.id),{x,z,span}=l.rows.at(-1),w=l.nodes.at(-1)[i].w;
  const p=s.cats[i],d=side(i),hug=l.event==='reunion';
  const f=Math.min(1,(s.t-s.finishAt)/(hug?266:86));
  const spin=hug?f*f*(3-2*f)*Math.PI*2:0;
  const close=hug?embrace.radius:Math.max(.99,span-w*.5+.69),u=Math.min(1,f*2.1);
  const offset=hug?d*embrace.stagger:0;
  cat.root.position.set(mix(p.x,x+d*close*Math.cos(spin)+offset*Math.sin(spin),u),p.y,
    mix(p.z,z-.717-d*close*Math.sin(spin)+offset*Math.cos(spin),u));
  return hug?spin-d*Math.PI/2-tilt:spin-d*.56;
}
function heldItem(s,i,{mode,dim}){
  const {item}=s.cats[i];
  if(dim||mode==='Reunion')return null;
  if(item!=='shark')return item;
  const {event}=level(s.id);
  if(event==='rack'&&s.devices[i].moves.length)return null;
  if(event==='laundry'&&s.t-s.places[1]?.at<62)return null;
  return item;
}
function expression(cat,m,{s,i,mode,dim,yaw}){
  if(mode==='Reunion'){
    cat.head.rotation.y+=s.flight?side(i)*.213:tilt+side(i)*.592;cat.head.rotation.x-=.094;
    if(!i)m.body.position.y+=.091;
  }
  const p=s.cats[i],other=s.cats[1-i];
  if(mode==='Idle'&&distance(p,other)<5.3&&!dim){
    const look=wrap(Math.atan2(other.x-p.x,other.z-p.z)-yaw);
    cat.head.rotation.y+=T.MathUtils.clamp(look,-.39,.39);
  }
}
function actorShadow(rig,i){
  const shade=blob(rig,shadow,[[0,0,0],[.633,.031,.441]]);
  const halo=torus(rig,tint[i],[[0,0,0],.705,.037,flat]);
  const wave=torus(rig,tint[i],[[0,0,0],.72,.021,flat]);
  return (s,me,pos)=>{
    const p=s.cats[i],a=level(s.id).nodes[p.pad][i],y=p.on?pos.y:a.y;
    shade.visible=!s.boat&&!s.flight&&p.on;shade.position.set(pos.x,y+.036,pos.z);
    halo.visible=!s.boat&&me===i&&s.finishAt==null;halo.position.set(pos.x,pos.y+.067,pos.z);
    wave.visible=s.ring[i]>0;wave.scale.setScalar(1+(1-s.ring[i]/FPS)*1.4);
    wave.position.set(pos.x,pos.y+.16,pos.z);
  };
}
function carrying(cat){
  let held=null;
  return item=>{
    if(item===(held?.userData.item??null))return;
    if(held){held.removeFromParent();discard(held);held=null}
    if(item){
      const plush=item==='shark';
      held=prop(node(cat,'Torso'),item,[[0,plush?.974:1.062,plush?.66:.58],plush?.848:.739,-.12]);
      held.userData.item=item;
    }
  };
}
export function actor(i){
  const rig=new T.Group(),cat=character(i,false),m=motion(cat),carry=carrying(cat),floor=actorShadow(rig,i);
  const parts=[];cat.root.traverse(n=>{if(n.isMesh)parts.push([n,n.material])});rig.add(cat.root);
  let dim=false,last='',speed=0;
  function update(s,me,dt){
    const p=s.cats[i],time=s.t/FPS,mode=journey(s,i),other=s.cats[1-i];
    const echo=ghost(s)&&i!==me;
    if(dim!==echo){dim=echo;parts.forEach(([n,mat])=>n.material=dim?phantom:mat)}
    const yaw=place(cat,s,i),angle=cat.root.rotation.y;
    const fresh=last!==s.id;last=s.id;
    cat.root.rotation.y=fresh||s.flight?yaw:angle+wrap(yaw-angle)*(1-Math.exp(-dt*turnSpeed));
    speed=blend(speed,Math.min(1,Math.hypot(p.dx,p.dz)/6.5),dt*18);
    const cycle=s.boat?(s.t-s.boat.last[i])*.121:p.step;
    cat.pose(time,mode,cycle);carry(heldItem(s,i,{mode,dim}));
    expression(cat,m,{s,i,mode,dim,yaw});
    flourish(m,p,{mode,time,speed});
    cat.tail.rotation.y+=.23*speed*Math.sin(time*5-i);
    m.ease(fresh?1:dt);
    if(s.flight?.name==='spin')handhold(cat,m,{p,other,i});
    cat.dress();floor(s,me,cat.root.position);
  }
  return {rig,update,cat};
}
