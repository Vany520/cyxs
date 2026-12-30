import {bake,blob,box,brass,drum,flat,front,group,prism,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {arch,balcony,berry,chain,copper,ice,ink,ivory,lamps,leaf,lit,teak} from './compass.mjs';

const flax=0xffedcc,teal=0x377d94,plum=0x80304b,slate=0x435073,melon=0xdb6241;
const roofs=[slate,melon,leaf,0x97403b,plum];
function block(g,[x,y,z],index){
  const color=roofs[index%5],wall=index%2?0xf7c88d:0x8b4442;
  box(g,wall,[[x,y-3.74,z],[4.506,7.479,3.764]]);
  for(const d of sides){
    box(g,color,[[x,y+.715,z+d*1.072],[4.71,.218,2.788],.037,[d*.62,0,0]]);
    box(g,ink,[[x+d*1.311,y-1.428,z+1.901],[1.042,1.473,.137]]);
    for(let j=0;j<4;j++)box(g,j===index%4?teal:lit,[[x+d*1.311+((j%2)-.5)*.451,y-1.428+(Math.floor(j/2)-.5)*.653,z+1.975],[.374,.51,.037]]);
  }
  rod(g,color,[[x-2.357,y+1.571,z],[x+2.357,y+1.571,z],.186]);
  place(g,'dormer',{at:[x,y-.272,z+1.293],size:.014,colors:{roof:color}});
}
function horizon(g,id){
  const seed=g.name==='west'?3:7;
  for(let i=-2;i<=2;i++){
    const j=i+id+seed;
    block(g,[i*4.557,1.462*Math.sin(j*2.578)-1.764,-6.516-Math.cos(j)],j);
  }
  balcony(g,{color:roofs[id%5],posts:5,height:.881});
  for(const d of sides){
    const x=d*3.895;
    place(g,'baluster',{at:[x,0,-.277],size:[.017,.027,.017],colors:{post:teak}});
    lamps(g,[x,3.078,-.277],.00484);
  }
}
function hanging(g,id){
  const pieces=[];
  for(const d of sides){
    const height=d>0?3.861:2.383,z=d>0?-2.742:-.524;
    rod(g,copper,[[-6.66,height,z],[6.66,height,z],.036]);
    for(let j=-2;j<=2;j++){
      const x=j*2.396+d*.435,h=1.678+.585*Math.cos(id+j+d);
      const item=group(g,'单夹布面',[x,height,z]);
      const dye=[teal,flax,melon,slate,flax][(id+j+d)%5];
      box(item,id===47?plum:dye,[[0,-h*.5,0],[2.043,h,.049],.024]);
      for(const side of sides){
        box(item,teak,[[side*.739,-.036,.038],[.069,.253,.12],.019]);
        box(item,ivory,[[0,-h+.147+side*.045,.027],[2.045,.032,.017]]);
      }
      if(id===47)for(let k=-2;k<=2;k++)star(item,copper,[[k*.384,-h*.5,.033],.096,4]);
      if(id===43)for(let k=-3;k<=3;k++)box(item,flax,[[k*.281,-h*.38,.042],[.088,.414,.035]]);
      if(id===42)torus(item,brass,[[0,-h*.46,.025],.388,.017]);
      bake(item);pieces.push(item);
    }
  }
  return t=>pieces.forEach((m,i)=>{m.rotation.x=.142*Math.sin(t+i);m.rotation.z=.037*Math.cos(t*1.7+i*5)});
}
function photo(g){
  box(g,teak,[[0,1.97,-.782],[4.383,2.79,1.546],.194]);
  for(let i=0;i<5;i++)drum(g,i%2?ink:teak,[[0,1.963,.102+i*.162],1.263-.12*i,1.263-.12*i,.194,20,front]);
  place(g,'porthole',{at:[0,1.963,.828],size:.018});
  drum(g,teal,[[0,1.965,.944],.537,.484,.051,22,front]);
  blob(g,ice,[[-.168,2.14,1.004],[.146,.211,.053]]);
  for(const d of sides)place(g,'valance',{at:[d*3.516,.028,.075],size:[.026,.011,.016],colors:{cloth:plum}});
}
function parcels(g,id){
  arch(g,[0,3.871,-1.137],[2.25,teak]);
  const hanger=group(g,'回送台',[0,4.917,-.689]);
  const shelf=group(g,'回送箱',[0,1.1,-.693]);
  box(shelf,id===46?teal:teak,[[0,.084,0],[2.71,1.386,1.219],.144]);
  for(const d of sides){
    box(shelf,copper,[[d*.864,.084,0],[.178,1.409,1.246],.024]);
    rod(shelf,teak,[[d*.877,.7,0],[d*.877,4.19,0],.034]);
  }
  place(shelf,'insignia',{at:[0,.168,.621],size:.019});
  place(hanger,'cog',{size:.021});bake(shelf);
  if(id===46)for(const d of sides)place(g,'belfry',{at:[d*3.127,3.288,-.435],size:.024});
  return (t,ctx)=>{shelf.position.y=ctx.s.done?2.96:1.816+.816*Math.cos(t*.879);hanger.rotation.z=-shelf.position.y};
}
function sundial(g,id){
  const scene=group(g,'港钟日轨',[0,2.868,-1.47]);
  place(scene,'porthole',{size:.052,colors:{bronze:ink}});
  drum(scene,slate,[[0,0,-.168],2.28,2.28,.215,52,front]);
  for(let j=0;j<12;j++)star(scene,j%2?lit:ice,[[1.457*Math.cos(j*.524),1.457*Math.sin(j*.524),.27],.126]);
  const hand=group(scene,'影针',[0,0,.349]);
  prism(hand,id===45?teal:ivory,[[[0,-.514],[.164,0],[0,1.393],[-.161,0]],.106,[0,0,0]]);
  drum(hand,copper,[[0,0,.167],.169,.169,.219,10,front]);bake(hand);bake(scene);
  return t=>{hand.rotation.z=-t*.073};
}
function letters(g){
  place(g,'beacon',{at:[0,-.869,-5.56],size:.0258});
  for(const d of sides){
    place(g,'trellis',{at:[3.581*d,0,-1.866],size:.0134});
    const line=[[-1.397,2.281,-.729],[1.541*d,2.013,-1.373],[5.916*d,3.674,-2.417]];
    thread(g,copper,[line,.017]);
    for(let j=0;j<5;j++)place(g,'insignia',{at:[d*(1.296+j),1.917+j*j*.079,-1.239-j*.23],size:.011,rot:[0,0,.23*Math.sin(j)]});
  }
}
export function rooftopStage({east,west,south},id){
  for(const g of [east,west,south])horizon(g,id);
  if(id===50)return letters(south);
  chain(south,[[-6.692,4.341,-.261],[6.692,4.341,-.261]]);
  if(id===44)return photo(south);
  if(id===45||id===49)return sundial(south,id);
  if(id===46||id===48)return parcels(south,id);
  return hanging(south,id);
}
