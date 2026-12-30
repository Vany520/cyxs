import {bake,blob,box,brass,drum,flat,front,group,prism,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {arch,berry,chain,copper,ink,ivory,leaf,lit,pennant,teak} from './compass.mjs';

const pink=0xe45d74,cream=0xffecbf,mint=0x2baeb3,lemon=0xf9b343,plum=0x82405b;
const parade=[berry,mint,pink,0x7b6ab3,lemon,leaf,0x477bb9,0xbc354b,0xe8793c,ink];
function tent(g,x,color){
  const stand=group(g,'风琴小篷',[x,0,-1.269]);
  drum(stand,color,[[0,.676,0],1.394,1.361,2.777,8]);
  drum(stand,cream,[[0,2.475,0],.19,1.742,1.182,8]);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    rod(stand,j%2?cream:color,[[0,3.126,0],[1.75*Math.cos(a),1.941,1.75*Math.sin(a)],.038]);
  }
  box(stand,teak,[[0,1.264,1.294],[1.632,1.263,.125],.087]);
  box(stand,lemon,[[0,.723,1.423],[1.777,.127,.541],.031]);
  pennant(stand,[0,3.911,0],color);bake(stand);
}
function market(east,west,id){
  const c=parade[id-31];
  for(const wall of [east,west]){
    for(const d of sides)tent(wall,d*3.576,d<0?c:plum);
    if(id===37)continue;
    for(const d of sides)rod(wall,teak,[[d*2.261,1.12,-1.65],[d*2.261,3.834,-1.65],.113]);
    box(wall,teak,[[0,3.79,-1.739],[4.891,.223,.186]]);
    for(let j=-2;j<=2;j++)place(wall,'awning',{at:[j*.95,2.669,-1.84],size:.019,colors:{canvas:j%2?cream:c}});
    box(wall,plum,[[0,.491,-.795],[4.891,1.197,1.086],.069]);
    box(wall,ivory,[[0,1.144,-.801],[4.907,.152,1.239],.041]);
    for(let j=-2;j<=2;j++)star(wall,lit,[[j*.91,.621,-.196],.263]);
  }
}
function bigtop({south,ceiling},id){
  const color=parade[id-31];
  for(let j=0;j<16;j++){
    const a=Math.PI*j/8,b=a+Math.PI/8;
    const panel=group(ceiling,'彩条顶');panel.rotation.y=-a;
    const length=9.11;
    const fabric=prism(panel,j%2?cream:color,[[[0,0],[length,1.844],[length,-1.844]],.048,[0,8.524,0],[Math.PI/2,0,-.309]]);
    fabric.rotation.order='ZXY';
    rod(ceiling,copper,[[0,8.471,0],[8.826*Math.cos(b),5.62,8.826*Math.sin(b)],.043]);
  }
  torus(ceiling,lit,[[0,5.98,0],3.431,.083,flat]);
  for(const d of sides){
    place(south,'valance',{at:[d*3.153,0,-.373],size:[.024,.012,.02],colors:{cloth:color}});
    place(south,'baluster',{at:[d*5.566,0,-.616],size:[.035,.061,.033],colors:{post:color}});
  }
}
function wheel(g,id){
  for(const d of sides)rod(g,teak,[[2.24*d,-1,-2.89],[0,3.16,-2.89],.168]);
  const ride=group(g,'回旋舱',[0,3.168,-2.462]),n=id===40?8:6;
  for(const r of [.867,3.094])torus(ride,copper,[[0,0,0],r,.132]);
  const cars=[];
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,x=3.09*Math.cos(a),y=3.09*Math.sin(a);
    rod(ride,i%2?berry:cream,[[0,0,0],[x,y,0],.059]);
    const car=group(ride,'转车',[x,y,.229]);
    box(car,i%2?mint:berry,[[0,-.703,0],[1.144,.631,.858],.183]);
    torus(car,brass,[[0,-.532,0],.562,.049,null,Math.PI]);star(car,lit,[[0,-.698,.44],.173]);
    bake(car);cars.push(car);
  }
  place(ride,'cog',{at:[0,0,.25],size:.018});bake(ride);
  return t=>{ride.rotation.z=t*.18;for(const car of cars)car.rotation.z=-ride.rotation.z};
}
function ribbons(g,id){
  rod(g,teak,[[-5.242,4.955,-1.146],[5.242,4.955,-1.146],.09]);
  for(const d of sides)rod(g,teak,[[d*5.235,-.53,-1.146],[d*5.235,4.955,-1.146],.123]);
  for(const d of sides){
    const x=d*2.781;
    place(g,'baluster',{at:[x,0,-.572],size:[.023,.048,.023],colors:{post:mint}});
    place(g,'belfry',{at:[x,4.431,-.233],size:.012});
  }
  const mobiles=[];
  for(let j=-3;j<=3;j++){
    const x=j*1.155,y=4.424-.185*Math.abs(j);
    const top=group(g,'风筝线',[x,y,-1.147]);
    rod(top,brass,[[0,1.23,0],[0,-1.15,0],.022]);
    if(id===35||id===37){
      prism(top,j%2?cream:mint,[[[-.626,-.86],[0,-1.751],[.683,-.858],[0,-1.078]],.091,[0,0,0]]);
      thread(top,berry,[[[0,-1.3,0],[-.323,-2.27,0],[.151,-2.634,.187]],.03]);
    }else{
      const c=[pink,lemon,mint,cream][(j+3)%4];
      blob(top,c,[[0,-1.211,0],[.66,.77,.662],null,14]);
      blob(top,lit,[[-.228,-.92,.551],[.081,.154,.043]]);
      if(id===33)torus(top,cream,[[0,-1.169,.591],.279,.061]);
    }
    bake(top);mobiles.push(top);
  }
  return t=>mobiles.forEach((n,i)=>{n.rotation.z=.185*Math.sin(t+1.713*i)});
}
function curtain(g,id){
  arch(g,[0,3.215,-.727],[2.529,parade[id-31]]);
  if(id===31)for(const d of sides)star(g,lit,[[d*.726,3.571,-.386],.697,5]);
  if(id===39)for(let j=-3;j<=3;j++)tent(g,j*3.254,parade[j+3]);
  if(id===36)for(let j=-2;j<=2;j++){
    const x=j*1.343;
    box(g,leaf,[[x,1.304,-.45],[1.207,2.61,1.344],.079]);
    box(g,teak,[[x,2.28,.239],[1.116,.138,.061]]);
    place(g,'insignia',{at:[x,1.681,.236],size:.013});
  }
  if(id===38)for(const d of sides)place(g,'cog',{at:[d*1.675,3.358,-.834],size:.035});
}
export function fairStage(walls,id){
  const {west,east,south}=walls;market(east,west,id);
  if([31,32,36,38].includes(id))bigtop(walls,id);
  chain(south,[[-6.775,4.593,-.467],[6.775,4.593,-.467]]);
  for(const side of [west,east])place(side,'belfry',{at:[0,3.467,-.088],size:.012});
  if([32,40].includes(id))return wheel(south,id);
  if([33,34,35,37].includes(id))return ribbons(south,id);
  curtain(south,id);
}
