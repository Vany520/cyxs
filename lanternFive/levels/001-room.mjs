import * as T from 'three';
import {blob,bloom,box,brass,cocoa,drum,flat,front,group,honey,jade,lantern,milk,oak,pot,prism,
  radial,rod,sides,stack,star,stringLights,thread,torus} from '../../lantern100/view/craft.js';
import {deck,inlay} from '../../lanternBox/rooms/workshop.mjs';
import {hand,turntable,envelope} from './lettercraft.mjs';
import {lit} from './pastimes.mjs';
import {patchX,patchZ} from './letters.mjs';

const walnut=0x593037,lagoon=0x216563,linen=0xffdfab,cherry=0xb93c47;
function gable(g){
  for(const [x,w] of [[-2.4,8.19],[5.94,1.08]]){
    box(g,lagoon,[[x,2.48,-5.17],[w,5.02,.28],.03]);
    for(let u=x-w/2;u<x+w/2;u+=.44)box(g,0x2f7c73,[[u,2.55,-5],[.058,4.84,.08],.025]);
  }
  box(g,lagoon,[[3.54,4.54,-5.19],[3.84,.98,.32]]);
  for(const side of sides){
    const x=6.42*side;
    box(g,walnut,[[x,1.65,-3.27],[.21,3.33,3.86],.05]);
    box(g,lagoon,[[x-side*.13,1.7,-3.23],[.12,3.1,3.72]]);
    box(g,honey,[[x,3.32,-3.26],[.38,.15,3.91],.05]);
    box(g,walnut,[[x,1.68,-1.31],[.34,3.46,.32],.05]);
    box(g,walnut,[[x,2.56,-4.88],[.33,5.25,.34],.06]);
    rod(g,walnut,[[x,3.29,-4.9],[side*4.36,5.1,-4.9],.15]);
    lantern(g,[x,2.19,-1.1]);
  }
  box(g,walnut,[[0,5.04,-4.94],[13.26,.34,.45],.06]);
  box(g,honey,[[0,5.2,-4.81],[13.21,.09,.46],.03]);
  stringLights(g,[[-6.32,4.85,-4.44],[-3.47,4.56,-4.58]]);
  stringLights(g,[[2.04,4.79,-4.6],[6.28,4.85,-4.4]],true);
}

function arch(parent,sky){
  const g=group(parent,'望港拱窗',[-.81,0,-4.81]);
  const r=2.56,y=2.74;
  const shape=new T.Shape();
  shape.moveTo(-r,1.05);shape.lineTo(-r,y);
  shape.absarc(0,y,r,Math.PI,0,true);shape.lineTo(r,1.05);
  const geo=new T.ShapeGeometry(shape,32),{position,uv}=geo.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.49+position.getX(i)/6.6,(position.getY(i)-1.05)/4.25);
  const pane=new T.Mesh(geo,new T.MeshBasicMaterial(sky?{map:sky}:{color:0x82d8e9}));
  pane.material.userData.local=true;
  g.add(pane);
  for(const [radius,tone,size] of [[2.66,walnut,.17],[2.54,brass,.058],[2.22,oak,.046]]){
    torus(g,tone,[[0,y,.07],radius,size,null,Math.PI]);
    for(const d of sides)box(g,tone,[[radius*d,1.94,.07],[size*2,1.67,size*2]]);
  }
  for(let i=1;i<8;i++){
    const a=i*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a);
    rod(g,walnut,[[dx*.86,y+dy*.86,.08],[dx*r,y+dy*r,.08],.045]);
    star(g,brass,[[dx*2.39,y+dy*2.39,.13],.13]);
  }
  torus(g,oak,[[0,y,.08],.86,.055,null,Math.PI]);
  box(g,walnut,[[0,y,.085],[5.12,.107,.115]]);
  box(g,honey,[[0,1.07,.19],[5.34,.22,.48],.055]);
  for(const d of sides)rod(g,brass,[[1.12*d,y,.1],[1.12*d,1.04,.1],.04]);
}

function drape(g,side){
  const cloth=group(g,'绣边窗帘',[-.81+side*2.54,0,-4.51]);
  for(let i=0;i<6;i++){
    const a=(i-2.5)*.119*side;
    const curve=[[a-side*.35,4.72,0],[a-side*.15,3.73,.09],[a*.58,2.29,.08],[a,1.34,.2]];
    thread(cloth,i%2?0xe6614a:0xb93241,[curve,.108,13]);
  }
  box(cloth,brass,[[0,2.28,.11],[.65,.137,.35],.042]);
  bloom(cloth,milk,[0,2.3,.295,.2]);
}

function bed(root){
  const g=group(root,'星星拼布床',[-4.81,0,-3.04]);
  box(g,oak,[[0,.4,0],[2.58,.71,3.19],.16]);
  box(g,walnut,[[0,1.04,-1.52],[2.51,1.94,.24],.105]);
  box(g,milk,[[0,.8,0],[2.52,.31,3.05],.15]);
  box(g,0xfab243,[[0,.94,.42],[2.64,.44,2.33],.21]);
  box(g,linen,[[0,1.14,-.48],[2.59,.22,.42],.092]);
  for(const d of sides){
    box(g,milk,[[d*.56,1.11,-.97],[1.08,.42,.79],.18,[.28,0,d*.06]]);
    for(const end of sides){
      const h=end<0?2.05:1.12;
      box(g,oak,[[1.22*d,h/2,end*1.51],[.175,h,.17],.04]);
      blob(g,brass,[[1.22*d,h,end*1.51],[.15,.15,.15]]);
    }
    drum(g,brass,[[d*.58,.48,1.61],.089,.098,.094,12,front]);
  }
  g.userData.site='quilt';
  const frame=group(g,'床头小画',[0,2.91,-1.76]);
  box(frame,walnut,[[0,0,0],[1.65,1.18,.15],.05]);
  box(frame,jade,[[0,0,.09],[1.47,.99,.05],.02]);
  star(frame,brass,[[0,0,.138],.41,5]);star(frame,cherry,[[0,0,.228],.356,5]);
  for(const d of sides)star(frame,milk,[[d*.53,d*.13,.17],.172,5]);
}

function rosette(root,index){
  const d=index-1,action=['stitchL','stitchC','stitchR'][index];
  const node=hand(root,['绣线','quilt',action],[-4.81+d*.74,1.175,-2.01]);
  bloom(node,milk,[0,0,-.75,.241,-Math.PI/2]);
  for(let i=0;i<4;i++)box(node,cherry,[[0,0,-.52+i*.092],[.027,.024,.058]]);
  drum(node,0xed9244,[[0,0,0],.29,.29,.026,24]);
  const stitch=group(node,'两色绣片',[0,.033,0]);
  const tile=group(root,'毯上绣片',[patchX*d,.069,patchZ]);
  const faces=[cherry,milk].map((color,i)=>{
    const mark=star(stitch,color,[[0,0,0],d?.204:.26,5]);
    mark.rotation.x=i?Math.PI/2:-Math.PI/2;mark.scale.z=.043;return mark;
  });
  inlay(tile,milk,[[0,0,0],d?.253:.47,5]);
  return (n,{skip,dt=1/60,kick})=>{
    const on=lit(n,index),target=on?Math.PI:0;
    stitch.rotation.x+=(target-stitch.rotation.x)*(skip?1:Math.min(1,dt*13));
    faces[1].visible=stitch.rotation.x>Math.PI/2;faces[0].visible=!faces[1].visible;
    stitch.position.y=.029+Math.abs(Math.sin(stitch.rotation.x))*.25;
    tile.visible=on;tile.scale.setScalar(1+kick*.19);
  };
}
export function embroidery(root){
  const stars=[0,1,2].map(i=>rosette(root,i));
  const mail=envelope(root,[-4.81,1.32,-3.59],.84);mail.userData.site='quilt';
  return turntable((n,frame)=>{
    for(const draw of stars)draw(n,frame);
    mail.visible=n===5;mail.rotation.x=-.73;mail.position.y=1.47+frame.kick*.33;
  });
}

function carpet(g){
  const rug=group(g,'晨星地毯',[0,0,patchZ]);
  for(const [w,h,c,y] of [[6.8,4.3,cocoa,.01],[6.68,4.18,linen,.02],[6.55,4.06,cherry,.03]]){
    box(rug,c,[[0,y,0],[w,.012,h]]);
  }
  for(const side of sides){
    for(let i=-9;i<=9;i++)box(rug,linen,[[3.48*side,.022,i*.211],[.22,.02,.07]]);
    for(let i=-10;i<=10;i++)box(rug,honey,[[i*.298,.04,1.86*side],[.104,.01,.104],0,[0,.78,0]]);
    for(let i=-2;i<=2;i++)inlay(rug,i%2?honey:linen,[[patchX*side,.047,i*.631],i%2?.11:.182]);
  }
  for(const r of [1.37,1.51])torus(rug,0xf2964e,[[0,.041,0],r,.019,flat]);
  inlay(rug,0xec8150,[[0,.044,0],1.31,8]);
  inlay(rug,cherry,[[0,.053,0],.78,8]);
}

function print(wall){
  const frame=group(wall,'挂在床头的帆船画',[.06,2.265,.095]);
  thread(frame,brass,[[[-.61,.49,0],[0,.823,0],[.61,.49,0]],.021]);
  drum(frame,oak,[[0,.824,.011],.065,.065,.073,10,front]);
  box(frame,walnut,[[0,0,0],[1.576,1.098,.154],.048]);
  box(frame,linen,[[0,0,.083],[1.453,.983,.033],.014]);
  box(frame,0x88c7d2,[[0,0,.109],[1.304,.846,.032]]);
  drum(frame,0xffc65f,[[-.334,.175,.148],.136,.136,.037,18,front]);
  prism(frame,0xb23f43,[[[-.371,-.095],[.452,-.095],[.317,-.247],[-.26,-.247]],.031,[0,0,.137]]);
  prism(frame,milk,[[[.04,.334],[-.257,-.065],[.04,-.065]],.023,[0,0,.15]]);
  prism(frame,0xffd489,[[[.097,.237],[.097,-.064],[.353,-.064]],.023,[0,0,.15]]);
  for(const d of sides)box(frame,jade,[[d*.289,-.296,.14],[.504,.047,.036],.014]);
}

function ledge(wall){
  const shelf=group(wall,'门旁的小搁板',[0,2.026,.155]);
  box(shelf,oak,[[0,0,.164],[2.161,.116,.596],.038]);
  box(shelf,honey,[[0,.057,.425],[2.204,.057,.122],.018]);
  for(const d of sides)rod(shelf,walnut,[[.806*d,-.349,0],[.806*d,-.045,.377],.048]);
  const flowers=group(shelf,'窗边花盆',[-.52,.058,.22]);
  flowers.scale.setScalar(.69);pot(flowers,[0,0,0],milk);
  for(const [x,c,h] of [[.125,cherry,.413],[.32,0xf5ba4e,.571],[.55,jade,.492],[.791,linen,.43]]){
    const r=x>.7?-.197:0;
    box(shelf,c,[[x,h*.5+.08,.186],[.173,h,.282],.018,[0,0,r]]);
    box(shelf,honey,[[x-.1*r,h*.67+.085,.331],[.136,.043,.03],0,[0,0,r]]);
  }
  const ivy=group(shelf,'垂藤',[-.56,.26,.508]);
  thread(ivy,0x416343,[[[0,0,-.108],[.095,-.26,.046],[-.047,-.554,.03],[.06,-1.13,.063]],.024]);
  for(let i=0;i<6;i++){
    const side=i%2?1:-1;
    blob(ivy,i%3?0x74a84a:0xaac152,[[side*.124,-.307-i*.138,.06],[.168,.068,.103],[0,0,-side*.64],9]);
  }
}

function railing(g,d){
  const rail=group(g,'低木栏',[6.436*d,0,1.821]);
  for(const y of [.184,.659])box(rail,oak,[[0,y,0],[.142,.126,6.179],.035]);
  box(rail,honey,[[0,.739,0],[.173,.07,6.196],.025]);
  for(let i=-4;i<=4;i++){
    const post=i%2===0,z=i*.75;
    box(rail,post?walnut:oak,[[0,.373,z],[.153,post?.916:.73,.144],.027]);
    if(post)drum(rail,brass,[[0,.864,z],.102,.121,.072,10]);
  }
}

function wicker(parent){
  const g=group(parent,'藤编花篮');
  drum(g,oak,[[0,.521,0],.958,.776,1.014,24]);
  radial(26,(u,v)=>rod(g,honey,[[.779*u,.072,.779*v],[.951*u,1,.951*v],.039,5]));
  for(let i=0;i<8;i++){
    const r=.778+i*.026;
    torus(g,i%2?honey:0xca773d,[[0,.078+i*.128,0],r,.059,flat]);
  }
  torus(g,linen,[[0,1.022,0],.949,.071,flat]);
  torus(g,oak,[[0,.999,0],.887,.067,[0,.789,0],Math.PI]);
  pot(g,[0,.776,0]);
}

export function room(root,sky){
  const g=group(root,'阁楼');
  deck(g,'B',{w:13,d:10});gable(g);arch(g,sky);bed(g);carpet(g);
  for(const side of sides){
    drape(g,side);
    const wall=group(g,'侧墙细木作',[6.203*side,0,-3.17]);
    wall.rotation.y=-side*Math.PI/2;
    for(const y of [.229,1.194,3.081])box(wall,0x2f8171,[[0,y,0],[3.374,.054,.082]]);
    for(let x=-1.36;x<=1.36;x+=.531)box(wall,0x1e524e,[[x,1.625,-.025],[.029,3.171,.031]]);
    if(side<0)print(wall);else ledge(wall);
    railing(g,side);
    const shelf=group(g,'旅行读物',[5.46*side,.02,3.55]);
    shelf.scale.setScalar(.68);
    if(side===-1)wicker(shelf);
    else{
      stack(shelf,[0,0,0],3);
      const dark=group(shelf,'未亮的港灯',[0,1.06,0]);
      dark.scale.setScalar(1.48);lantern(dark,[0,0,0],lagoon);
      torus(dark,brass,[[0,1.04,0],.18,.031]);
    }
  }
}
