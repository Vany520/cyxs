import {bake,blob,box,brass,drum,front,group,milk,prism,radial,rod,star} from '../../lantern100/view/craft.js';
import {moon} from './004-front.mjs';

export const lacquer=0xa93245,teal=0x187571,midnight=0x213856,paper=0xffefc8;
export function hand(root,[name,site,action],at){
  const node=group(root,name,at);node.userData={site,action};return node;
}
export function symbol(g,shape,[x,y,z,r,c]){
  if(shape==='moon')return prism(g,c,[moon(1,r),.026,[x,y,z]]);
  if(shape==='star')return star(g,c,[[x,y,z],r,5]);
  if(shape==='leaf'){
    blob(g,c,[[x,y,z],[r*.63,r,r*.19],[0,0,-.61],12]);
    return rod(g,teal,[[x-r*.59,y-r*.8,z+.03],[x+r*.23,y+r*.34,z+.038],r*.086]);
  }
  drum(g,c,[[x,y,z],r*.56,r*.56,.026,20,front]);
  radial(8,(u,v)=>rod(g,c,[[x+u*r*.75,y+v*r*.75,z],[x+u*r,y+v*r,z],r*.053]));
}
export function envelope(root,at,size){
  const g=group(root,'明天的回信',at);g.scale.setScalar(size);g.userData.action='postcard';
  box(g,paper,[[0,0,0],[1.4,.84,.086],.038]);
  prism(g,milk,[[[-.676,.38],[.676,.38],[0,-.09]],.035,[0,0,.058]]);
  for(const d of [-1,1])rod(g,brass,[[d*.68,-.37,.057],[d*.188,-.018,.057],.014]);
  drum(g,lacquer,[[0,-.069,.102],.132,.132,.043,16,front]);
  star(g,brass,[[0,-.069,.128],.084]);return bake(g);
}

// 只响应在本幕看到的变化。重新进场时实物停在已经达到的位置。
export function turntable(draw){
  let last,epoch,at=0;
  return frame=>{
    const {s,time=0,calm}=frame,n=s.imprint||0;
    const skip=last==null||epoch!==frame.epoch||calm;
    if(skip)at=-Infinity;
    else if(n!==last)at=time;
    last=n;epoch=frame.epoch;
    const age=time-at,u=Math.min(1,age/.42);
    draw(n,{...frame,time,age,kick:Math.sin(Math.PI*u),phase:u,skip});
  };
}
