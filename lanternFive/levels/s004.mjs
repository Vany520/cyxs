import * as T from 'three';
import {bake,box,brass,cocoa,drum,flat,group,honey,ink,jade,lantern,milk,oak,pot,radial,red,
  sides,stack,star,torus,blob,thread,prism} from '../../lantern100/view/craft.js';
import {deck,inlay,ladder} from '../../lanternBox/rooms/workshop.mjs';
import {cabinetFront,part} from './004-front.mjs';
import {cabinetBack} from './004-back.mjs';
import {letterpress} from './004-press.mjs';

const mahogany=0x542e39,wine=0x9d3045,indigo=0x2b4268;
const bindings=[wine,0x417488,0xe79651,0x5e4a83,0xf4cf91,0xbc574b,0x199078];

function valance(g,d){
  const flag=group(g,'燕尾书标',[d*4.03,4.02,.34]);
  const fabric=[[-.374,0],[.374,0],[.374,-1.233],[0,-.956],[-.374,-1.233]];
  prism(flag,d<0?wine:jade,[fabric,.061,[0,0,0]]);
  for(const side of sides)box(flag,brass,[[side*.304,-.514,.065],[.022,1.025,.022]]);
  star(flag,milk,[[0,-.545,.089],.237,8]);
  box(flag,honey,[[0,-.032,.09],[.987,.089,.1],.031]);
}

function leaves(g,side){
  const ivy=group(g,'藤蔓',[side*5.823,4.023,.34]);
  const stem=[[0,0,0],[-.448*side,-.129,.146],[-.354*side,-.476,.124],[-.506*side,-.956,.102]];
  thread(ivy,0x375f4e,[stem,.026]);
  for(let i=0;i<7;i++){
    const d=i%2?1:-1;
    blob(ivy,i%3?0x59925b:0x91b951,[[(-.423+.111*d)*side,-.109-i*.126,.143],[.151,.071,.059],[0,0,-side*d*.674],8]);
  }
}

function bay(parent,at,n){
  const g=group(parent,'弧廊藏书',at);
  box(g,indigo,[[0,1.957,-.227],[2.658,3.914,.145]]);
  for(let i=0;i<5;i++){
    const y=.164+.922*i;
    box(g,mahogany,[[0,y,0],[2.732,.16,.59],.039]);
    box(g,honey,[[0,y+.032,.312],[2.651,.045,.039]]);
    if(i===4)break;
    for(let j=0;j<10;j++){
      const k=i*7+j+n,h=.51+(k*13%5)*.055,x=(j-4.5)*.237;
      box(g,bindings[(k+i*4)%bindings.length],[[x,y+.079+h/2,.034],[.214,h,.395]]);
      box(g,brass,[[x,y+.064+h*.741,.249],[.172,.033,.018]]);
    }
  }
  for(const d of sides){
    box(g,oak,[[d*1.284,1.982,.047],[.163,3.964,.544],.034]);
    box(g,brass,[[d*1.284,3.541,.067],[.198,.078,.562]]);
  }
  return g;
}

function library(root){
  const floor=group(root,'同心书轨'),rear=group(root,'书廊背墙');
  deck(floor,'C',{w:14,d:11});
  for(const r of [3.566,3.686,4.534,4.657])torus(floor,r<4?indigo:oak,[[0,.021,0],r,.039,flat]);
  radial(16,(x,z,a,i)=>{
    const pos=[x*4.11,.036,z*4.11];
    if(i%4)box(floor,indigo,[pos,[.19,.015,.19],0,[0,-a+.785,0]]);
    else inlay(floor,wine,[pos,.321,8]);
  });
  for(let i=-2;i<=2;i++)bay(rear,[i*2.71,0,-5.198],i+3);
  for(const side of sides){
    const ledge=group(rear,'藏书上层',[0,0,-5.198]);
    valance(ledge,side);leaves(ledge,side);
    const wing=group(root,'侧廊',[side*6.68,0,-1.09]);
    wing.rotation.y=-side*Math.PI/2;
    for(const i of [-1,0,1])bay(wing,[i*2.669,0,0],i+3);
    ladder(wing,[.43,0,.42],[.86,3.41,8]).rotation.x=-.093;
    lantern(wing,[side*3.81,2.72,.536]);
    const b=group(floor,'散书',[side*5.15,0,3.72]);
    b.scale.setScalar(.716);
    stack(b,[0,0,0],3);pot(b,[0,1.04,0]);
  }
  return rear;
}

function chassis(g){
  box(g,mahogany,[[0,1.831,0],[6.116,3.417,.233],.083]);
  for(const y of [.142,3.535]){
    box(g,mahogany,[[0,y,0],[6.331,.232,1.579],.05]);
    box(g,brass,[[0,y+.087,0],[6.365,.066,1.63],.02]);
  }
  for(const d of sides){
    const x=d*2.976;
    box(g,oak,[[x,1.77,0],[.294,3.46,1.449],.067]);
    for(const y of [.31,3.31])box(g,honey,[[x,y,0],[.34,.15,1.515],.045]);
    for(const z of [-.742,.742]){
      box(g,brass,[[x,1.824,z],[.05,2.633,.038]]);
      star(g,brass,[[x,3.31,z],.131,4]);
    }
    lantern(g,[d*2.654,3.663,0]);
  }
  box(g,cocoa,[[0,3.724,0],[4.56,.27,1.14],.078]);
  for(const d of sides){
    const top=group(g,'柜顶星盘');
    if(d<0)top.rotation.y=Math.PI;
    drum(top,jade,[[0,3.814,.576],.365,.365,.13,22,[Math.PI/2,0,0]]);
    torus(top,brass,[[0,3.814,.651],.375,.045]);
    star(top,milk,[[0,3.814,.673],.265,8]);
  }
}

function reveal(root){
  const g=group(root,'夹层入口',[0,0,-.02]);
  box(g,ink,[[0,1.543,0],[2.3,3.086,.24],.058]);
  for(const d of sides){
    box(g,honey,[[1.169*d,1.553,0],[.161,3.11,.621],.042]);
    const wheel=group(g,'轮桥一角',[d*.521,1.676,.156*d]);
    if(d<0)wheel.rotation.y=Math.PI;
    for(let j=0;j<2;j++){
      const x=-j*1.012;
      torus(wheel,brass,[[x,0,0],.412,.068]);
      radial(8,(u,v,a)=>box(wheel,honey,[[x+.444*u,.444*v,0],[.124,.098,.069],0,[0,0,a]]));
      torus(wheel,0x65c7ba,[[x,0,0],.254,.046,[0,0,j?.27:-.9],Math.PI]);
    }
  }
  return g;
}

function cutaway(root){
  const g=group(root,'低剖面');
  for(const side of sides){
    const site=side===1?'screen':'cord';
    const rail=part(g,'柜背横槽',[[side*1.51,.127,0],site]);
    box(rail,oak,[[0,0,0],[3.055,.219,1.56],.055]);
    box(rail,brass,[[0,.112,0],[2.866,.051,1.395],.017]);
    box(rail,site==='screen'?jade:indigo,[[0,.141,0],[2.696,.054,1.227]]);
    for(const j of [-1,0,1]){
      if(side===1)box(rail,milk,[[j*.656,.214,0],[.529,.139,.96],.05]);
      else torus(rail,red,[[j*.702,.217,0],.233,.064,flat]);
    }
  }
  return (obscured,behind)=>{
    g.visible=obscured;
    g.rotation.y=behind?Math.PI:0;
    g.children[0].userData.site=behind?'sketch':'cord';
    g.children[1].userData.site=behind?'books':'screen';
  };
}

function pose(s,p){
  if(p.item==='press'||p.item==='type')return {x:5.53,z:p.seat?-1.36:1.36,face:p.seat?-.91:-2.23,motion:'Carry'};
  const stance={sketch:[-3.51,1.57,2.11],books:[3.38,1.58,-2.16],screen:[3.45,-1.56,-.943],cord:[-3.5,-1.55,.944]}[p.item];
  if(stance)return {x:stance[0],y:0,z:stance[1],face:stance[2],motion:s.done?'Idle':'Knock'};
}

export function build(){
  const root=new T.Group(),wall=library(root),low=cutaway(root),gap=reveal(root);
  const cabinet=group(root,'活动书柜');chassis(cabinet);
  const front=group(cabinet,'柜前'),back=group(cabinet,'柜背');
  const drawFront=cabinetFront(front),drawBack=cabinetBack(back);
  const chunks=[];root.traverse(n=>{if(n.isGroup)chunks.push(n)});chunks.forEach(bake);
  const print=letterpress(root);
  function update(frame){
    const {s,key,seat,players,time=0,dt=1/60}=frame;
    const behind=key==='screen'||key==='cord'||key==='type'||(!key&&seat===1);
    const me=players?.[seat];
    const farSide=me&&(behind?me.z:-me.z);
    const obscured=Boolean(!key&&farSide>.9&&Math.abs(me.x)<3.28+farSide*.14&&!s.done);
    low(obscured,behind);
    wall.visible=!behind;front.visible=!behind;back.visible=behind;
    cabinet.visible=!obscured;
    drawFront(s,time,dt);drawBack(s,time,dt);print(frame);
    gap.visible=s.done;
    cabinet.position.x=s.done?Math.max(-4.42,cabinet.position.x-4.5*dt):0;
  }
  return {root,update,pose};
}
