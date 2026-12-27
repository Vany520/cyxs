import {blob,box,brass,flat,honey,milk,oak,prism,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,pearl,setPiece,wheel} from './studio.mjs';
import {aqua,cherry,lemon,mint,plum} from './midway.mjs';
import {flag,post,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function feathers(g){
  const wings=sides.map(d=>{
    const fan=moving(g,'纸翼');
    prism(fan,d<0?mint:pearl,[[[0,0],[1.359*d,.554],[d*.934,-.204],[.782*d,-.126],[.452*d,-.476]],.054,[0,0,0]]);
    rod(fan,cherry,[[0,.03,.076],[d*1.304,.562,.076],.049]);
    for(let j=1;j<=3;j++)rod(fan,honey,[[d*.145*j,0,.066],[d*.414*j,.38*j-.689,.066],.024]);return fan;
  });
  return v=>wings.forEach((h,i)=>{h.rotation.z=-sides[i]*v});
}
function wings(g){
  post(g,[0,0,2.513,.182]);rod(g,oak,[[-.738,2.121,0],[.738,2.121,0],.091]);
  const wing=handle(g,'unfold wear',[0,1.51,.256]),fold=feathers(wing);
  for(const d of sides)torus(wing,green,[[d*.224,0,.122],.189,.056]);
  return s=>{fold(s.open?0:1.193);wing.visible=!s.wing};
}
function jumpboard(g){
  const plank=handle(g,'stand leap',[-1.351,.678,.019]);
  box(plank,cherry,[[.196,0,0],[1.673,.232,1.469],.066]);
  for(const d of sides)box(plank,pearl,[[.549,.122,d*.471],[.608,.029,.133],.023]);
  for(let j=0;j<4;j++)torus(g,brass,[[-1.292,.141+j*.142,-.055],.389,.063,flat]);
  const net=moving(g,'软网');
  for(let i=-4;i<=4;i++){
    const p=i*.224;
    thread(net,aqua,[[[.126,.626,p],[1.117,.294,p],[2.074,.774,p]],.038]);
    thread(net,pearl,[[[1.089+p,.617,-.943],[1.089+p,.369,0],[1.089+p,.617,.943]],.029]);
  }
  const target=moving(g,'一双白鞋印',[1.639,1.002,-.28]);
  box(target,green,[[0,0,0],[1.047,.124,1.402],.054]);
  for(const d of sides)blob(target,milk,[[0,.072,d*.269],[.343,.036,.161]]);
  const shadow=moving(g,'翼尖投影');
  for(const d of sides)blob(shadow,plum,[[0,0,d*.277],[.219,.033,.098]]);
  knob(g,'wait',[-1.855,.51,.826,lemon,.224]);
  return s=>{plank.rotation.z=[.01,.493,.221][s.angle];plank.position.y=s.ready?.577:.726;
    shadow.visible=s.wing&&!s.flight;shadow.position.set([.404,2.107,1.636][s.angle],s.angle?1.134:.706,-.277)};
}
function spring(g){
  bench(g,[2.233,.604,1.592]);
  const bracket=handle(g,'angle',[-.739,.789,.017]);
  prism(bracket,green,[[[0,0],[1.469,0],[1.469,.398]],.59,[0,0,-.266]]);
  rod(bracket,honey,[[-.127,0,.344],[1.518,.411,.344],.067]);
  const crank=wheel(g,'angle',[-.666,.849,.519,.376]);
  const peg=handle(g,'lock loosen',[.686,1.096,.424]);
  rod(peg,oak,[[0,-.417,0],[0,.513,0],.092]);blob(peg,cherry,[[0,.521,0],[.223,.217,.212]]);
  const rope=handle(g,'cross');steps(rope,[0,.038,-.934,1.357,6]);
  return s=>{bracket.rotation.z=[-.117,.521,.207][s.angle];crank.rotation.z=s.angle*1.031;
    peg.position.y=s.lock?.885:1.172;rope.visible=s.ramp===2};
}
function landing(g){
  for(const d of sides)post(g,[d*.91,-.315,1.543,.141,green]);
  const platform=handle(g,'bridge return',[0,1.189,-.469]);steps(platform,[0,0,0,1.739,6]);
  const ring=handle(g,'unlock',[0,1.623,.047]);torus(ring,cherry,[[0,0,0],.301,.079]);
  return s=>{platform.rotation.x=[-1.15,-.293,.458][s.ramp];ring.position.y=s.ramp?1.946:1.628};
}
function flight(s,t){
  const safe=s.flight===2,x=-1.2+(safe?2.84:2.106)*t;
  return {x,z:-2.945-t*.218,y:.708+(safe?.363:-.307)*t+1.862*Math.sin(t*Math.PI),face:1.248,motion:t>0&&t<1?'Jump':'Carry'};
}
export function build({level}){
  const leap=transfer(1.012);let poseNow;
  function set(g){
    const back=moving(g,'在风里的纸翼'),flap=feathers(back);
    for(const d of sides){
      post(g,[d*2.456,-4.582,3.693,.144]);flag(g,[d*2.456,4.531,-4.582,.997,d<0?green:cherry]);
    }
    const bridge=steps(g,[1.714,1.015,-2.465,1.219,9]);bridge.rotation.order='YXZ';bridge.rotation.y=1.284;
    return (s,f)=>{
      const t=leap(s.flight?1:0,f);poseNow=flight(s,t);
      back.visible=!!f.players?.some(p=>p.item==='jumpboard')&&(s.ready||!!s.flight);
      back.position.set(poseNow.x-.203,poseNow.y+1.101,poseNow.z-.17);back.rotation.y=.809;
      flap(.18-.516*Math.sin(t*Math.PI));bridge.visible=!!s.ramp;bridge.rotation.x=s.ramp===2?.247:-.794;
    };
  }
  const pose=(s,p)=>p.item==='jumpboard'&&(s.ready||s.flight)?poseNow:undefined;
  return setPiece(level,fairground,{parts:{wings,jumpboard,spring,landing},pose,set});
}
