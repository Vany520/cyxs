import {box,brass,drum,front,group,honey,oak,prism,rod,sides,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl} from './studio.mjs';
import {cobalt,denim,lagoon,linen,pole,poppy,sheet,tile} from './linen.mjs';
import {flag} from './marina.mjs';
import {transfer} from './travel.mjs';
import {roofCraft} from './roof-craft.mjs';

const chalk=[0xffdea9,0xffe9bc,0xffdca3],clay=[0xc96e52,0xd97952,0xcf6346],stone=[0x9cb9bd,0x8dadae,0xa5c4c2];
function terraceFloor(g,id){
  const roof=[45,49,50].includes(id),blue=[42,47].includes(id),palette=roof?clay:blue?stone:chalk;
  box(g,0xbb694f,[[0,-2.013,0],[13.821,3.876,10.651],.082]);
  const cols=roof?16:10,rows=roof?8:9;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=((i+.5)/cols-.5)*13.821,z=((j+.5)/rows-.5)*10.589,c=palette[(i+j*2)%3];
    box(g,c,[[x,-.06,z],[13.82/cols-.009,.192,10.563/rows-.013],.047]);
    if(roof)rod(g,c,[[x-.422,.003,z-.663],[x-.422,.003,z+.647],.093]);
  }
  for(let j=-7;j<=7;j++){
    rod(g,j%2?tile:poppy,[[j*.927,-.089,5.243],[j*.927,-.611,5.946],.463]);
    box(g,honey,[[j*.927,-1.622,5.356],[.749,1.411,.085],.053]);
    box(g,navy,[[j*.927,-1.622,5.409],[.656,1.254,.046]]);
  }
  for(const d of sides){
    box(g,roof?tile:linen,[[d*6.711,.286,0],[.298,.526,10.491],.057]);
    box(g,cobalt,[[d*6.711,.588,0],[.386,.102,10.586],.031]);
    for(let i=0;i<7;i++)pole(g,[6.721*d,i*1.656-4.979,1.017]);
    rod(g,brass,[[d*6.715,.916,-5.022],[d*6.715,.916,5.032],.038]);
  }
}
function house(g,[x,z,y],j){
  const roof=[green,cobalt,poppy,0xe17953][j%4],wall=[0xe98761,0xf6c386,0xffe0aa,0xb2c2bb][j%4];
  box(g,wall,[[x,y-3.498,z],[3.989,7,3.921]]);
  prism(g,roof,[[[-2.218,0],[0,1.427],[2.218,0]],4.277,[x,y,z-2.162]]);
  for(const d of sides){
    const u=x+d*.948;
    box(g,roof,[[u,y-1.156,z+1.966],[.989,1.568,.111],.054]);
    box(g,denim,[[u,y-1.137,z+2.031],[.789,1.413,.058]]);
    box(g,pearl,[[u,y-1.164,z+2.081],[.799,.079,.043]]);
  }
  box(g,wall,[[x-.921,y+.978,z],[.556,1.684,.669]]);
  box(g,roof,[[x-.921,y+1.846,z],[.682,.224,.784],.056]);
}
function skyline(g,id){
  box(g,0x7091a6,[[0,-5.94,0],[91,.151,75]]);
  for(let j=-5;j<=5;j++){
    house(g,[j*4.133,-14.293+Math.cos(id+j),.974+Math.sin(j*2.146+id)*1.486],j+5);
    house(g,[j*4.265,10.844+Math.cos(j),-2.817+.58*Math.sin(id+j)],j+6);
  }
  for(const d of sides)for(let j=0;j<5;j++){
    const x=d*(9.628+1.131*Math.cos(j+id)),z=j*4.165-8.954;
    house(g,[x,z,.551+1.383*Math.sin(j*1.745+id)-.364*j],j+(d<0?0:2));
  }
  const x=id%2?7.197:-6.431,z=-11.716;
  box(g,0xffc68b,[[x,1.611,z],[2.291,6.61,2.155],.062]);
  drum(g,poppy,[[x,5.981,z],.063,1.869,2.341,4,[0,Math.PI/4,0]]);
  flag(g,[x,8.003,z,1.215,cobalt]);
  drum(g,pearl,[[x,3.734,z+1.082],.69,.69,.181,24,front]);
  torus(g,brass,[[x,3.734,z+1.176],.701,.086]);
  rod(g,navy,[[x-.328,3.929,z+1.236],[x,3.736,z+1.236],.059]);
  rod(g,navy,[[x+.162,4.246,z+1.237],[x,3.736,z+1.237],.043]);
}
function laundry(g,id){
  const cloth=[],high=[42,47].includes(id),open=[44,49,50].includes(id);
  for(const d of sides){
    const x=d*6.083,z=-4.871,h=high?4.978:3.99;
    pole(g,[x,z,h]);
    const end=open?8.935:1.902;
    rod(g,oak,[[x,h-.17,z],[d*end,h-.17,z],.033]);
    for(let j=0;j<(open?2:3);j++){
      const c=[linen,lagoon,0xffc946,0xff886d][(j+id+(d<0?1:0))%4];
      const u=x+d*(.681+j*1.366)*(open?1:-1),height=high?3.08:1.669+.37*Math.sin(j*5.213+id);
      cloth.push(sheet(g,[u,h-.198,z,1.221,height,c,j===1?poppy:cobalt]));
    }
    if(!open)pole(g,[d*end,z,h]);
  }
  return (_,f)=>cloth.forEach(n=>n.wind(f.time,f.calm?0:1.179));
}
function drape(g,d,id){
  const x=d*2.108,z=(id===42?.373:-.229)+d*.487;
  const rail=group(g,'让路的门帘',[x,3.131,z]);rail.rotation.y=d*(id===42?.831:1.052);
  const dx=Math.cos(rail.rotation.y)*1.13,dz=-Math.sin(rail.rotation.y)*1.13;
  rod(g,oak,[[x-dx,3.149,z-dz],[x+dx,3.149,z+dz],.032]);
  for(const end of sides){
    const u=x+end*dx,v=z+end*dz;
    rod(g,oak,[[u,3.149,v],[d*6.717,3.217,v],.026]);
    rod(g,cobalt,[[d*6.717,.611,v],[d*6.717,3.324,v],.056]);
  }
  const striped=sheet(rail,[0,0,0,2.212,2.776,id===42?linen:0xffd087,d>0?poppy:cobalt]);
  const fabric=striped.cloth.children[0].material;
  fabric.transparent=true;fabric.opacity=.69;fabric.depthWrite=false;
  const hem=transfer(.287);
  return (s,f)=>{
    const open=f.players?.some(p=>!p.item&&Math.hypot(p.x-x,p.z-z)<1.493);
    const width=hem(s.done||open?.208:1,f);
    rail.scale.x=width;rail.visible=!f.key;
    rail.position.x=x+d*(1-width)*dx;rail.position.z=z+d*(1-width)*dz;
    striped.wind(f.time,f.calm?0:d*(s.returning?-1.66:.72));
  };
}
function alley(g,id){
  const curtains=sides.map(d=>drape(g,d,id));
  return (s,f)=>curtains.forEach(draw=>draw(s,f));
}
export function terrace(g,{id}){
  terraceFloor(g,id);skyline(g,id);roofCraft(g,id);
  const flutter=laundry(g,id),doors=[42,47].includes(id)?alley(g,id):null;
  return (s,f)=>{flutter(s,f);doors?.(s,f)};
}
