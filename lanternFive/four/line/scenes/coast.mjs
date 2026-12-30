import {bake,blob,box,brass,cream,deep,drum,flat,group,hot,layer,navy,paint,prism,rod,scarlet,
  sides,thread,torus,white} from './parts.mjs';

const wave=paint(0x7bdfdd,true),sea=paint(0x258fb4,true);
function sail(g,[x,z,k]){
  const boat=group(g,'白帆',[x,-2.51,z]);boat.scale.setScalar(k);
  prism(boat,scarlet,[[[-1,0],[-.714,-.352],[.72,-.352],[1,0]],.48,[0,0,0]]);
  rod(boat,navy,[[0,0,0],[0,2.26,0],.048]);
  prism(boat,white,[[[-.081,2.169],[-.986,.142],[-.081,.142]],.036,[0,0,0]]);
  prism(boat,cream,[[[.081,1.914],[.777,.295],[.081,.295]],.036,[0,0,0]]);
  bake(boat);return boat;
}
function beacon(g){
  const tower=group(g,'对岸守望塔',[12,-1.9,-18]);
  blob(tower,0x526576,[[0,-.333,0],[4.1,1.774,3.17],null,9]);
  for(let i=0;i<6;i++)drum(tower,i%2?cream:scarlet,[[0,1+i,0],1.28-i*.089,1.37-i*.089,1.011,15]);
  drum(tower,navy,[[0,6.57,0],1.14,1.067,.287,15]);
  drum(tower,hot,[[0,7.171,0],.689,.676,1.061,15]);
  drum(tower,scarlet,[[0,8.044,0],.076,1.116,.838,15]);
  for(const x of sides)rod(tower,navy,[[x*.491,6.64,.459],[x*.491,7.702,.459],.06]);
  bake(tower);
}
function overlook(g,n){
  const step=16/n;
  for(let i=0;i<=n;i++){
    const x=i*step-8;
    drum(g,cream,[[x,.489,0],.093,.136,.981,9]);
    drum(g,scarlet,[[x,.895,0],.118,.118,.124,9]);
    if(i<n)thread(g,deep,[[[x,.744,0],[x+step/2,.538,0],[x+step,.744,0]],.044]);
  }
  bake(g);
}
function lifeBelt(g,x){
  const r=.504;
  torus(g,cream,[[x,.664,.138],r,.126]);
  for(let j=0;j<4;j++)torus(g,scarlet,[[x,.664,.138],r,.129,[0,0,j*Math.PI/2-.329],.658]);
  for(const d of sides)rod(g,deep,[[x+d*.117,1.125,.138],[x+d*.133,1.241,.06],.027]);
}
function floorPaint(root){
  for(const d of sides){
    const lead=(x,z)=>[d*x,.008,z];
    rod(root,cream,[lead(1.797,-4.211),lead(1.797,-1.558),.024]);
    rod(root,cream,[lead(1.797,-1.558),lead(5.392,-1.558),.024]);
    rod(root,cream,[lead(5.392,-1.558),lead(5.392,1.177),.024]);
    for(let j=0;j<10;j++){
      const x=d*(j*.377+1.939);
      const height=j%4?.25:.52;
      box(root,cream,[[x,.008,-.726],[.101,.012,height]]);
    }
  }
}
export function coast(root){
  const g=group(root,'潮间带');
  floorPaint(root);
  drum(g,sea,[[0,-3,0],63,63,.321,80]);
  for(let j=0;j<219;j++){
    const a=j*2.399,r=11+(j%11)*2.876;
    box(g,j%3?wave:white,[[r*Math.sin(a),-2.817,r*Math.cos(a)],[.93+(j%6)*.42,.021,.083]]);
  }
  for(const d of sides){
    const rail=layer(root,d>0?'east':'west');rail.position.x=d*7.925;rail.rotation.y=d*Math.PI/2;
    rail.scale.x=.748;overlook(rail,7);
    const cross=layer(root,d>0?'south':'north');cross.position.z=d*5.957;
    cross.rotation.y=d>0?Math.PI:0;
    for(const x of [-4.149,4.149])lifeBelt(cross,x);
    overlook(cross,9);
    for(let j=0;j<6;j++){
      const x=d*(8.96+j*.865),z=2.3*Math.sin(j*3.79)-1.2;
      drum(g,0x427078,[[x,-1.7,z],1.345,2.136,2.15+Math.cos(j*7.17),7]);
      torus(g,wave,[[x,-2.767,z],2.338,.057,flat]);
    }
  }
  const boats=[[-17,-16,1.78],[3,-23,2.52],[-5,23,2.1],[22,4,1.593]].map(coords=>sail(g,coords));
  beacon(g);bake(g);
  return ({time,calm})=>boats.forEach((b,i)=>{
    const t=calm?0:time*.706+i*2;b.rotation.z=Math.sin(t)*.084;
    b.position.y=-2.56+Math.sin(2*t)*.103;
  });
}
export function mast(g,i){
  const x=i*1.108,z=-.996;
  for(const d of sides)rod(g,cream,[[x+d*.586,0,z],[x+d*.18,4.612,z],.083]);
  for(let j=0;j<5;j++){
    const k=j%2?1:-1,y=.924*j;
    rod(g,redOxide,[[x+k*(.567-j*.084),y,z],[x-k*(.493-j*.084),y+.934,z],.084]);
  }
  box(g,navy,[[x,4.512,z],[1.446,.179,1.139],.077]);
  drum(g,hot,[[x,4.978,z],.368,.346,.913,12]);
  drum(g,redOxide,[[x,5.615,z],.074,.716,.688,12]);
  rod(g,brass,[[x,5.897,z],[x,6.716,z],.031]);
}
const redOxide=0xca453b;
