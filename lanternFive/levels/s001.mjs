import * as T from 'three';
import {bake,blob,box,brass,drum,front,group,honey,ink,milk,oak,prism,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {room,embroidery} from './001-room.mjs';
import {windowSet} from './001-window.mjs';
import {charms} from './001-charms.mjs';
import {bedroom} from './homecoming.mjs';

const cream=0xffdd93,mahogany=0x592d38;
const elevation=[.09,.52,1.02];
function hardware(g,name,action,at){
  const part=group(g,name,at);
  part.userData={site:'steps',action};
  return part;
}

function entrance(g){
  for(const side of sides){
    const x=1.92*side;
    box(g,mahogany,[[x,2,-.04],[.22,4.15,.36],.044]);
    box(g,honey,[[x,2,.169],[.082,3.88,.064],.02]);
    box(g,brass,[[x,.26,0],[.32,.52,.44],.04]);
  }
  box(g,oak,[[0,4.06,0],[4.11,.24,.36],.061]);
  box(g,honey,[[0,4.2,.01],[4.26,.099,.41],.032]);
  const hall=group(g,'门后的客厅');
  box(hall,0xeeaa66,[[0,-.062,-1.9],[4.17,.11,4.17]]);
  box(hall,0xffdd92,[[0,2.07,-3.88],[4.17,4.44,.21]]);
  box(hall,0xac3752,[[0,.015,-1.93],[2.89,.05,3.8]]);
  for(const d of sides){
    box(hall,oak,[[d*1.972,2.07,-2],[.15,4.21,4.09]]);
    box(hall,cream,[[d*1.31,.049,-1.91],[.079,.02,3.77]]);
  }
  torus(hall,red,[[0,2.11,-3.71],.65,.061]);
  star(hall,red,[[0,2.11,-3.61],.57,8]);
  return hall;
}

function leaf(g,side){
  const part=group(g,side<0?'左门扇':'右门扇',[1.79*side,0,0]);
  const x=-.894*side;
  box(part,0x934332,[[x,1.979,0],[1.788,3.92,.16],.048]);
  for(let j=-2;j<=2;j++)box(part,0xbb5a3c,[[x+.337*j,1.99,.08],[.325,3.76,.064],.022]);
  for(const h of [.29,1.43,3.65])box(part,mahogany,[[x,h,.13],[1.711,.12,.082],.02]);
  for(const h of [.23,3.56]){
    box(part,ink,[[-side*.239,h,.16],[.482,.206,.079],.022]);
    drum(part,brass,[[-side*.325,h,.211],.058,.058,.03,12,front]);
  }
  torus(part,brass,[[x,3.08,.168],.327,.038]);
  star(part,cream,[[x,3.08,.18],.199,4]);
  return part;
}

function pin(g){
  const bolt=hardware(g,'门销','bolt',[.04,2.165,.26]);
  box(bolt,mahogany,[[0,0,0],[2.48,.281,.22],.048]);
  box(bolt,honey,[[0,.032,.107],[2.42,.112,.046],.023]);
  for(const d of sides){
    box(bolt,brass,[[d*.67,0,.056],[.21,.489,.282],.044]);
    drum(bolt,oak,[[d*.67,0,.255],.114,.114,.16,16,front]);
  }
  torus(bolt,brass,[[.67,-.213,.324],.188,.04]);
  return bolt;
}

function step(g,short){
  const x=short?-.68:.73,w=short?.96:1.62,y=short?elevation[1]:elevation[2];
  const shelf=hardware(g,short?'短影':'长影',short?'short':'long',[x,0,.94]);
  const edge=[[-w/2,.463],[-w/2,-.46]];
  for(const n of short?[0]:[-.32,.32])edge.push([n-.096,-.46],[n-.096,-.29],[n+.096,-.29],[n+.096,-.46]);
  edge.push([w/2,-.46],[w/2,.463]);
  prism(shelf,0x253a5e,[edge,.103,[0,-.103,0],[-Math.PI/2,0,0]]);
  box(shelf,0x6e96bd,[[0,-.04,-.46],[w,.08,.037]]);
  const feet=group(shelf,'撑脚');
  for(const side of sides){
    rod(feet,brass,[[side*w*.32,-.089,.26],[side*w*.32,-y+.062,-.36],.057]);
    blob(feet,brass,[[side*w*.32,-.098,.26],[.077,.079,.079]]);
  }
  const traces=hardware(g,'鞋灰','chalk',[x,y,.245]);
  for(let i=0;i<8;i++)box(traces,0xe09a6c,[[w*(i-3.5)/8,0,0],[w*.093,.07,.034],0,[0,0,.078*(i%2)]]);
  const chalk=group(traces,'粉笔线');
  box(chalk,milk,[[0,0,.028],[w,.076,.031]]);
  return s=>{
    traces.visible=!s.done;chalk.visible=s.chalk;
    shelf.visible=s.open;
    shelf.position.y=elevation[short?s.lower:s.upper];
    feet.visible=s.climb>=(short?1:2);
  };
}

function doors(root){
  const g=hardware(root,'双扇门','chalk',[3.61,0,-4.77]);
  const hall=entrance(g),left=leaf(g,-1),right=leaf(g,1),bolt=pin(g);
  const short=step(g,true),long=step(g,false);
  let angle=0;
  return (s,dt)=>{
    angle=s.done?Math.min(Math.PI*.48,angle+dt*2.18):0;
    left.rotation.y=angle;right.rotation.y=-angle;
    hall.visible=s.done;bolt.visible=!s.done;
    short(s);long(s);
  };
}

function pose(s,p){
  if(p.item==='steps' && s.climb && !s.done){
    return {x:s.climb===1?2.93:4.57,z:-3.79,y:elevation[s.climb],face:Math.PI+.38,motion:'Knock'};
  }
  if(p.item==='lamp')return {x:-2.67,z:-2.18,y:0,face:2.48,motion:'Carry'};
  if(p.item==='paper')return {x:1.52,z:-2.3,y:0,face:-2.66,motion:'Knock'};
  if(p.item==='quilt')return {x:-3.03,z:p.seat?-3.46:-1.87,face:-1.56,motion:'Carry'};
}

export function build({sky}){
  const root=new T.Group();
  room(root,sky);
  const desk=windowSet(root),door=doors(root);
  const staticParts=[];
  root.traverse(n=>{if(n.isGroup)staticParts.push(n)});
  staticParts.forEach(bake);
  const cloth=embroidery(root),wire=charms(root),returning=bedroom(root);
  function update(frame){
    const {s,time=0,dt=1/60}=frame;desk(s,time);door(s,dt);cloth(frame);wire(frame);returning(frame);
  }
  return {root,update,pose};
}
