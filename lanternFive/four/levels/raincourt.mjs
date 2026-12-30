import {bake,blob,box,brass,drum,flat,front,group,pot,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {arch,balcony,berry,chain,copper,ivory,lamps,leaf,teak} from './compass.mjs';

const jade=0x5eaa70,water=0x54b7c1,slate=0x264555,plum=0xe96972;
function wisteria(g,y){
  for(let i=0;i<9;i++){
    const x=(i-4)*.446,len=.57+.41*Math.cos(4*i)**2;
    const top=y-.085*(i%2);
    thread(g,leaf,[[[x,top,0],[x+.087,top-.43,.116],[x,top-len,.043]],.016]);
    for(let j=0;j<5;j++){
      const r=.158-.017*j,c=j===0?jade:(i+j)%2?0xd19cc6:0x975896;
      blob(g,c,[[x+Math.cos(j*4)*r*.49,top-j*.192*len,.093],[r,r*1.278,r],null,7]);
    }
  }
}
function court({south,west,east},id){
  for(const wall of [east,west]){
    balcony(wall,{color:leaf,height:.818,posts:4});
    for(const d of sides){
      const x=d*3.367;
      place(wall,'trellis',{at:[x,0,-.36],size:id===17?.013:.0105});
      pot(wall,[x,.03,-.541],d===1?plum:ivory);
      const hedge=group(wall,'湿润的灌木',[x,-.646,-2.596]);
      for(let j=-3;j<=3;j++)blob(hedge,(j+id)%2?jade:leaf,[[j*.74,.149*Math.cos(j),0],[.757,1.579,.892],null,9]);
      bake(hedge);
    }
    rod(wall,leaf,[[-3.397,3.17,0],[3.397,3.17,0],.059]);
    if(id!==18)wisteria(wall,3.17);
    else lamps(wall,[0,2.6,-.259]);
  }
  balcony(south,{color:leaf,posts:7});
  for(const d of sides)place(south,'baluster',{at:[d*5.289,0,-.482],size:[.024,.04,.024],colors:{post:leaf}});
}
function arbor(g){
  for(let i=-1;i<=1;i++){
    const h=i?.0112:.0144;
    place(g,'trellis',{at:[i*3.302,0,-.481],size:h});
    const tuft=group(g,'花藤',[i*3.302,0,-.479]);wisteria(tuft,h*308);bake(tuft);
  }
  chain(g,[[-5.29,3.948,-.481],[5.29,3.948,-.481]]);
}
function awash(g,id){
  const colors=id===15?[0x298c88,0xf3bf49]:[0xb34850,0xf4e4c2];
  for(let i=-6;i<=6;i++)place(g,'awning',{at:[i*.856,4.07,-1.452],size:[.0172,.015,.013],colors:{canvas:colors[+!(i%2)]}});
  for(const d of sides)lamps(g,[d*4.56,3.17,-.113]);
  const pieces=[];
  rod(g,teak,[[-5.41,3.69,-.116],[5.41,3.69,-.116],.057]);
  for(let i=-3;i<=3;i++){
    const x=i*1.149,towel=group(g,'雨后晾架',[x,3.678,-.111]),h=1.45+.456*Math.sin(i+.235);
    box(towel,colors[+!!(i%2)],[[0,-h/2,.04],[.903,h,.057],.035]);
    for(const d of sides){
      box(towel,copper,[[d*.31,0,.075],[.064,.285,.136],.019]);
      box(towel,leaf,[[0,-h+.257+d*.056,.075],[.91,.05,.026]]);
    }
    bake(towel);pieces.push(towel);
  }
  return t=>pieces.forEach((v,i)=>{v.rotation.x=.136*Math.sin(1.81*t+i)});
}
function sluice(g,id){
  const wheel=group(g,'雨水轮',[id===13?-2:1.87,1.538,-1.693]);
  for(const d of sides)torus(wheel,teak,[[0,0,d*.398],1.97,.121]);
  place(wheel,'cog',{at:[0,0,.479],size:.018});
  for(let j=0;j<12;j++){
    const a=Math.PI*j/6,x=1.961*Math.cos(a),y=1.961*Math.sin(a);
    rod(wheel,copper,[[0,0,0],[x,y,0],.057]);
    box(wheel,j%2?leaf:jade,[[x,y,0],[.49,.137,1.158],.024,[0,0,a]]);
  }
  bake(wheel);
  const rail=group(g,'集水道',[-1.184,3.717,-1.989]);rail.rotation.z=id===13?.156:-.156;
  box(rail,teak,[[0,0,0],[6.718,.267,1.047],.057]);
  box(rail,water,[[0,.141,0],[6.686,.091,.899],.033]);bake(rail);
  for(const d of sides)box(g,teak,[[d*3.369,1.47,-2.034],[.346,4.729,.366],.03]);
  return (t,{s})=>{wheel.rotation.z=t*(s.done?.59:.134)*(id===13?1:-1)};
}
function fountain(g){
  const f=group(g,'并蒂泉池',[0,0,-2.852]);
  for(let j=0;j<3;j++){
    const r=3.37-j*.998,y=j*1.18;
    drum(f,slate,[[0,y,0],r,r-.264,.74,36]);
    drum(f,water,[[0,y+.389,0],r-.093,r-.093,.064,36]);
    torus(f,copper,[[0,y+.369,0],r,.073,flat]);
  }
  const jets=[];
  drum(f,slate,[[0,1.369,0],.698,1.181,2.447,18]);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.46;
    jets.push(rod(f,water,[[x,2.871,0],[x,4.386,0],.07]));
  }
  for(const d of sides)pot(g,[d*3.253,.101,-.541],plum);
  return t=>jets.forEach((jet,i)=>{jet.scale.y=.656+.247*Math.sin(t*2.073+i);jet.position.y=2.7+.742*jet.scale.y});
}
function crystal(g,{ceiling}){
  for(let j=-2;j<=2;j++){
    const x=j*2.681;
    place(g,'trellis',{at:[x,0,-.351],size:[.0107,.014,.014]});
    box(g,leaf,[[x,.965,-.422],[2.41,.116,.571],.061]);pot(g,[x,1.042,-.437],ivory);
    const rose=group(ceiling,'拱顶玻璃',[0,6.28,x*.825]);
    for(const d of sides)rod(rose,leaf,[[d*7.06,-1.617,0],[0,.798,0],.113]);bake(rose);
  }
  for(const d of sides)box(ceiling,leaf,[[d*6.96,4.65,0],[.29,.228,11.67]]);
  chain(g,[[-6.96,4.55,-.33],[6.96,4.55,-.33]]);
}
function vane(g){
  const wind=group(g,'旧风车',[0,3.825,-2.058]);
  drum(g,ivory,[[0,1.875,-2.79],.675,1.28,5.092,12]);
  drum(wind,berry,[[0,0,.101],.434,.447,.672,12,front]);
  for(let j=0;j<4;j++){
    const panel=group(wind,'叶风翼');panel.rotation.z=j*Math.PI/2;
    box(panel,teak,[[0,1.462,0],[.091,2.932,.123]]);
    box(panel,j%2?berry:ivory,[[.356,1.967,0],[.642,1.93,.09],.032]);
    for(let k=0;k<4;k++)box(panel,copper,[[.324,1.173+k*.521,.068],[.737,.042,.044]]);bake(panel);
  }
  return t=>{wind.rotation.z=t*.226};
}
function organ(g){
  arch(g,[0,2.79,-.446],[2.31,leaf]);
  for(let i=-6;i<=6;i++){
    const h=3.19+.987*Math.cos(i*.617),x=i*.608;
    drum(g,i%2?leaf:jade,[[x,h/2,-.354],.185,.174,h,12]);
    drum(g,copper,[[x,h,-.354],.21,.22,.14,14]);star(g,ivory,[[x,h-.35,-.141],.117]);
  }
}
export function rainStage(walls,id){
  court(walls,id);
  if(id===17)return crystal(walls.south,walls);
  return ({11:arbor,12:awash,13:sluice,14:fountain,15:awash,18:vane,19:organ,20:sluice})[id](walls.south,id);
}
