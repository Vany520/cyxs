import {MathUtils} from 'three';
import {gestures} from '../core/bond.mjs';

const smooth=MathUtils.smoothstep,blend=MathUtils.lerp;
const direction=seat=>seat?-1:1;
const pulse=(t,hz)=>Math.sin(t*hz);
const close=new Set(['hug','lean','tickle']);
const emoteSeconds=3.2;

function joints(cat){
  const find=name=>cat.root.getObjectByName(name);
  const limbs=[-1,1].map(d=>{
    const side=d<0?'R':'L';
    return {d,arm:find('Arm_'+side),elbow:find('Elbow_'+side),ear:find('Ear'+side),leg:find('Leg_'+side)};
  });
  return {...cat,limbs,body:find('Torso')};
}
function reach(rig,selector,[x,z,bend=-.18]){
  for(const {d,arm,elbow} of rig.limbs){
    if(selector&&selector!==d)continue;
    arm.rotation.x=blend(arm.rotation.x,x,rig.weight);
    arm.rotation.z=blend(arm.rotation.z,d*z,rig.weight);
    elbow.rotation.x=blend(elbow.rotation.x,bend,rig.weight);
  }
}
function fold(rig,angle){
  for(const {leg} of rig.limbs)leg.rotation.x=blend(leg.rotation.x,angle,rig.weight);
}
function nod({head,weight},[x,y=0,z=0]){
  head.rotation.x+=weight*x;head.rotation.y+=weight*y;head.rotation.z+=weight*z;
}
function shift({root,weight},dy){root.position.y+=weight*dy}
function ride(r,{lead,beat}){
  if(lead){r.body.rotation.x+=.225*r.weight;reach(r,0,[1.13,.31,.43]);return}
  shift(r,.57+beat*.024);r.body.rotation.x+=.14*r.weight;
  fold(r,-1.21);reach(r,0,[-1.17,.43,-.33]);nod(r,[.07,0,.18]);
}
function cradle(r,{lead,beat,side}){
  if(lead){reach(r,0,[-1.25,.23,-.78]);nod(r,[.18,side*.27]);return}
  shift(r,.67+beat*.016);fold(r,-.47);
  r.body.rotation.x-=1.03*r.weight;r.body.position.z=.83*r.weight;
  reach(r,0,[-.48,.32,-1.26]);nod(r,[.68,-side*.84,.08]);
}
function headPat(r,{lead,t,beat,side}){
  if(lead){
    r.body.rotation.x+=.108*r.weight;
    reach(r,-side,[-2.48+(r.calm?0:.08*pulse(t,9)),.18,.53]);nod(r,[.06,-side*.91,.16]);return;
  }
  fold(r,-1.45);shift(r,-.425+beat*.02);nod(r,[.33,0,-side*.13]);
  reach(r,0,[-.69,.38]);
}
function lift(r,{lead,t}){
  const low=1-smooth(t,.7,2.3);
  reach(r,lead?1:-1,[-1.51+(lead?.68:-.44)*low,.07,-.21]);
  if(lead){r.body.rotation.x+=r.weight*(low*.3-.06);nod(r,[.3*low]);return}
  fold(r,-1.26*low);shift(r,-.42*low);nod(r,[-.11*low]);
}
function five(r,{side,t}){
  const clap=smooth(t,.18,.74)*(1-smooth(t,1.32,2.26));
  reach(r,-side,[-2.35+.56*clap,.29,-.75+.61*clap]);
  r.body.rotation.x+=.055*r.weight*clap;shift(r,.05*clap);nod(r,[-.22,-side*.29]);
}
function hug(r,{beat,side}){
  r.body.rotation.z-=.24*r.weight;
  reach(r,-1,[-1.42,.51,-.45]);reach(r,1,[-1.14,.29,-.76]);
  nod(r,[.05,.85,-side*.12]);shift(r,beat*.009);
}
function dance(r,{side,beat,t,calm}){
  const swing=calm?0:pulse(t,3.85),spin=calm?0:smooth(t,2.1,4.6)*Math.PI*2;
  r.body.rotation.y+=spin;r.body.rotation.z+=.095*beat;shift(r,.091*Math.abs(swing));
  for(const {d,leg} of r.limbs)leg.rotation.x=side*.42*d*swing;
  reach(r,side,[-1.31,.07,-.18]);reach(r,-side,[-1.43-swing*.45,1.26,-.26]);
  nod(r,[0,0,.12*beat]);
}
const moves={back:ride,cradle,pat:headPat,lift,five,dance,hug,
  hand(r,{side}){reach(r,side,[-.21,1.4,-.13]);nod(r,[0,.23*side])},
  lean(r,{side}){shift(r,-.405);fold(r,-1.47);reach(r,0,[-.73,.26]);nod(r,[.13,0,-side*.14])},
  tickle(r,{lead,t,beat}){
    const shake=r.calm?0:pulse(t,18);
    if(lead){reach(r,1,[-1.31+shake*.16,.47]);reach(r,-1,[-1.31-shake*.16,.47]);return}
    reach(r,0,[-.94,1.01+.16*beat]);nod(r,[-.24,0,.12*beat]);shift(r,.037*shake);
  }
};
// 低头、转头、偏头、耳朵下垂量、手臂姿态、闭眼。
const emotions={
  laugh:[-.12,0,.08,-.09,[-1.7,.92,-.4],true],shy:[.32,.24,.16,.33,[-1.64,-.23,-1.21]],
  sweet:[-.18,.07,.31,-.12,[-1.2,-.32,-.69]],hurt:[.21,-.2,-.19,.51,[-.32,.32]],
  angry:[.18,0,0,.39,[-.54,-.29,-1.08]],think:[0,.19,-.36,.16,[-1.64,.14,-1.08]],
  wow:[-.14,0,0,-.22,[-1.74,.73]],cry:[.24,0,.17,.55,[-1.81,.16,-1.51],true],
  love:[-.07,0,-.18,-.1,[-1.33,-.36,-.45]],kiss:[-.11,0,.12,.13,[-1.56,-.22,-.97],true],
  miss:[-.24,.37,.13,.33,[-.57,-.31,-.78]],cheer:[-.07,0,0,-.12,[-1.3,-.46,-.51]]
};
function express(r,moving,{mood,t,beat}){
  const [x,y,z,ear,arm]=emotions[mood];
  nod(r,[x,y,z+beat*.055]);
  for(const {ear:node,d} of r.limbs)node.rotation.z-=r.weight*d*(ear+beat*.076);
  r.tail.rotation.y+=r.weight*beat*.27;
  if(moving)return;
  reach(r,mood==='think'?-1:0,arm);
  if(mood==='cheer')reach(r,0,[-1.26,-.38+(r.calm?0:Math.sin(t*14)*.17),-.65]);
  if(['wow','laugh','cheer'].includes(mood))shift(r,Math.abs(beat)*.061);
  if(mood==='angry')r.body.rotation.y+=beat*.105*r.weight;
}
function recent(frame,seat){
  const event=frame.thread?.findLast(m=>m.seat===seat&&m.kind==='emote');
  if(event?.epoch!==frame.epoch||!event||frame.time-event.at>emoteSeconds)return;
  return event;
}
export function performance(cat,seat){
  const rig=joints(cat),side=direction(seat);
  function prepare(frame,base){
    rig.body.position.z=0;
    const {pair,time,calm}=frame,event=recent(frame,seat),active=pair?.phase==='active'&&!pair.play;
    if(!active&&!event)return null;
    const t=time-(active?pair.start:event.at),mood=event?.mood;
    const duration=active?gestures[pair.action].time:emoteSeconds;
    const weight=smooth(t,0,.38)*(duration?1-smooth(t,duration-.42,duration):1);
    const shut=active?close.has(pair.action)||pair.action==='pat'&&pair.by!==seat:emotions[mood][5];
    const mode=shut&&weight>.58&&base==='Idle'?'Reunion':base;
    const info={t,calm,beat:calm?0:pulse(t,6.4+seat*.09),side,lead:pair?.by===seat,mood};
    const draw=()=>{
      Object.assign(rig,{calm,weight});
      if(active)moves[pair.action](rig,info);
      if(event)express(rig,active||base!=='Idle',info);
      cat.dress();
    };
    return {mode,draw,raised:active&&!info.lead&&['back','cradle'].includes(pair.action)};
  }
  return prepare;
}
