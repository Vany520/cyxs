import * as T from 'three';
import {face} from './head.js';
import {surface} from './coat.js';
import {limbs} from './limbs.js';
import {lamplighter} from './lamplighter.js';
import {postman} from './postman.js';
import {fit,trousers} from './trousers.js';
import {plume} from './tail.js';
import {lock,part,sides,soft,tailored} from './sculpt.js';
import {occlusion} from './finish.js';
import {groom} from './nap.js';
import {eyelids} from './blink.js';
import {drape} from './drape.js';
export {moves} from '../../lantern3d/cast.js';
export {clipFor} from './actions.js';

function lids(head,b){
  const cx=b?55:64,y=b?-20:-24,closed=part(head,'Closed',[0,y,0]);
  for(const d of sides){
    const points=[[-28,-3,.58],[-15,4,2.37],[0,7,3.4],[13,6,3.35],[24,2,2.71],[33,6,.26]];
    lock(closed,'matte',[b?0x291531:0x462427,points.map(([x,h,r])=>[d*(cx+x),h,surface(b,cx+x,y+h)+3,r]),2]);
  }
  return closed;
}
function poseFace(actor,info){
  const {head,home,ears,closed,blinkEyes,b}=actor;
  const {t,hug,breath,stride,loop,cycle,mode}=info;
  const close=loop?mode==='Idle'?Math.cos(cycle+2.21+Number(b)*2.64):0:Math.cos(t*1.83+Number(b)*2.64);
  const blink=hug?1:Math.max(0,close)**140;
  head.rotation.set(.007*breath+.023*stride,.018*Math.sin((loop?cycle:t*1.13)-.86),hug?(b?.14:-.14):0);
  head.position.y=home+.0038*breath;
  blinkEyes(soft(blink/.92));
  for(const i of [0,1]){
    ears[i].rotation.z=sides[i]*.054*Math.max(0,Math.sin((loop?cycle:t*3.2)+i))**9;
  }
  const cover=soft((blink-.568)/.21);
  closed.scale.y=.001+.999*cover;closed.position.z=-.034*(1-cover);
}
function gesture(limb,info){
  const {d,leg,foot,arm,elbow}=limb;
  const {b,t,stride,air,mode,cycle,loop}=info,run=mode==='Run';
  const rest=(b?.526:.681)+.011*Math.sin((loop?cycle:t*2.4)+d);
  leg.rotation.x=air?.64*d:.77*stride*d;foot.rotation.x=air?.16:-.24*stride*d;
  arm.rotation.set(-.043-.76*d*stride,0,d*(air?1.1:run?.43:rest));
  elbow.rotation.set(-.122-.23*Math.abs(stride),0,d*.032);
  action(limb,info);
}
function action({d,arm,elbow,leg},{mode,b,t,cycle}){
  if(mode==='Knock'&&d===(b?1:-1)){
    const beat=Math.max(0,1-Math.abs(t%1.6-.36)*9,.77-Math.abs(t%1.6-.72)*10);
    arm.rotation.set(-1.16-beat*.47,0,d*.11);elbow.rotation.x=-.9+beat*.63;
  }
  if(mode==='Reunion'||mode==='Carry'){
    arm.rotation.set(-1.16,0,-d*.112);elbow.rotation.x=-.52;
  }
  if(mode==='Dash'){arm.rotation.x=.97;leg.rotation.x=.68*d}
  if(mode==='Paddle'){
    leg.rotation.x=-1.48;arm.rotation.set(-1+.52*Math.sin(cycle),0,d*.39);elbow.rotation.x=-.34;
  }
}
function animate(rig,t,options){
  const {mode,cycle,loop}=options,{tail,b,coat,body}=rig;
  const run=mode==='Run',stride=run?Math.sin(cycle):0,air=mode==='Jump',dash=mode==='Dash';
  const breath=Math.sin((loop?cycle:t*2.4)+Number(b)),hug=mode==='Reunion';
  poseFace(rig,{t,hug,stride,breath,...options});
  body.position.y=Math.abs(stride)*.058+(mode==='Paddle'?-.22:0);
  body.rotation.set(dash?.275:run?.073:0,.057*stride,0);
  tail.rotation.set(.035*Math.cos(cycle)+.045*breath,.079*Math.sin((loop?cycle:t*2.14)+Number(b)),.082*stride);
  if(b){
    coat.cape.rotation.x=.013+.125*Math.abs(stride)+(dash?.15:0);
    coat.scarf.rotation.z=.131*breath;
  }else coat.lamp.rotation.z=.068*stride;
  for(const limb of rig.limbs)gesture(limb,{b,t,stride,air,...options});
  rig.dress();
}
export function character(id,fine=true,fibers=true){
  const b=id===1,root=new T.Group();root.name=b?'Yueyue':'Yiyi';root.fine=fine;
  const body=part(root,'Torso'),{head,ears,eyes}=face(body,b),closed=lids(head,b);
  const coat=b?postman(body):lamplighter(body),tail=plume(body,b);
  const outfit=trousers(body,b),arms=limbs(body,b);
  tailored(root);
  const dress=drape(coat.cape,arms);
  const rig={b,root,body,head,ears,closed,coat,tail,limbs:arms,dress,
    home:head.position.y,blinkEyes:eyelids(eyes,b)};
  const joints=fit(outfit,rig,b),unshaded=occlusion(root);
  if(fine&&fibers)groom(root);
  const pose=(t,mode='Idle',cycle=t*11)=>animate(rig,t,{mode,cycle});
  const loop=(t,mode,cycle)=>animate(rig,t,{mode,cycle,loop:true});
  pose(.76);
  return {root,head,tail,pose,loop,dress,unshaded,dispose:()=>joints.dispose()};
}
