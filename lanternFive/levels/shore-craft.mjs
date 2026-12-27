import {blob,box,brass,drum,flat,group,honey,milk,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl} from './studio.mjs';
import {coral,flag,foam,post,sand,scallop,slate,surf} from './marina.mjs';

function coil(g,[x,z,r]){
  const points=Array.from({length:57},(_,i)=>{
    const radius=r*(.318+i*.012);
    return [x+radius*Math.cos(i*.47),.087,z+radius*Math.sin(i*.47)];
  });
  thread(g,honey,[points,.052,69]);
  for(const d of sides)box(g,green,[[x+d*r*.716,.111,z],[r*.887,.123,.161],.047]);
}
function planks(g,[x,z,length,yaw,tone]){
  const boards=group(g,'接驳道',[x,.069,z]);boards.rotation.y=yaw;
  for(let j=0;j<length;j++){
    const depth=(j-(length-1)*.5)*.482;
    box(boards,tone,[[0,0,depth],[2.19,.053,.469],.017]);
    for(const d of sides)drum(boards,j%3?brass:pearl,[[d*.94,.026,depth],.057,.057,.02,7]);
  }
  for(const d of sides)box(boards,navy,[[1.124*d,0,0],[.071,.086,length*.482]]);
}
function pier(g){
  planks(g,[-.48,1.898,14,.227,0x879da6]);
  for(const d of sides){
    const x=5.614*d;
    coil(g,[x,3.976,.566]);
    post(g,[6.52*d,4.216,1.872,.157,green]);
    for(let j=0;j<3;j++)torus(g,pearl,[[6.52*d,.566+j*.454,4.216],.181,.048,flat]);
  }
}
function basin(g){
  const x=.09,z=-.19;
  drum(g,navy,[[x,.056,z],2.399,2.399,.042,40]);
  drum(g,surf,[[x,.083,z],2.223,2.223,.021,40]);
  for(const r of [2.28,2.444])torus(g,brass,[[x,.082,z],r,.037,flat]);
  for(let j=0;j<5;j++)torus(g,foam,[[x,.099,z],1.337+j*.17,.019,[flat[0],0,j*2.456],1.256]);
  for(const d of sides){
    const v=d*5.677;
    for(let i=0;i<3;i++){
      drum(g,i?0x348d89:green,[[v,.233,-3.98+i*.561],.321,.331,.489,12]);
      torus(g,pearl,[[v,.505,-3.98+i*.561],.31,.037,flat]);
    }
  }
}
function tow(g){
  planks(g,[1.408,-1.721,14,-.184,0xba7043]);
  coil(g,[-3.226,3.183,.922]);coil(g,[5.223,3.591,.681]);
  thread(g,pearl,[[[-4.315,.084,-2.997],[-3.205,.084,-1.14],[-2.051,.084,1.75],[-3,.084,2.46]],.047]);
  thread(g,coral,[[[4.549,.079,-3.038],[2.37,.095,-1.59],[1.338,.093,1.343],[2.726,.071,3.318],[4.662,.083,3.497]],.04]);
}
function castle(g){
  for(const d of sides){
    for(let i=0;i<6;i++){
      const x=d*(6.278-.147*i),z=i*.939-1.582,h=.394+i*.052;
      box(g,0xe9a658,[[x,h*.51,z],[.74,h,.925],.108]);
      box(g,sand,[[x,h+.121,z-.12],[.616,.32,.538],.091]);
    }
    drum(g,sand,[[5.54*d,.462,3.827],.649,.822,.965,12]);
    scallop(g,[5.54*d,.373,4.521,.518,coral]);flag(g,[5.54*d,1.82,3.827,.55,d<0?green:coral]);
  }
}
function tracks(g){
  for(let i=0;i<10;i++){
    const x=.512*i-2.976,z=-3.233+.25*Math.cos(i*1.987);
    for(let j=-1;j<=1;j++)rod(g,0xd39558,[[x,.044,z],[x-.187,.044,z+j*.121],.027]);
  }
  for(const d of sides){
    const base=group(g,'落在沙上的羽片',[d*1.611,.06,3.891]);base.rotation.y=d*.62;
    for(let j=0;j<7;j++)blob(base,j%3?milk:foam,[[0,0,.22-j*.107],[.162,.039,.11],[0,.37,0],7]);
    rod(base,honey,[[0,.033,-.411],[0,.033,.62],.021]);
  }
}
function cavern(g){
  for(const d of sides){
    for(let i=0;i<5;i++){
      const z=i*1.45-2.466,r=.57+.16*Math.cos(i*2.488),x=d*6.196;
      blob(g,slate,[[x,-.004,z],[.63,r*1.423,.914],null,8]);
      for(let j=-1;j<=1;j++)blob(g,j?surf:foam,[[x-.58*d,r*.43,z+j*.21],[.125,.13,.101],null,7]);
    }
    for(const r of [1.82,2.13,2.34])torus(g,r>2?foam:surf,[[d*4.113,.049,-2.151],r,.029,
      [flat[0],0,d<0?-1.49:Math.PI+.182],1.317]);
  }
}
function wharf(g){
  planks(g,[-.929,1.569,15,-.249,0x995145]);
  for(let j=0;j<8;j++){
    const x=1.99+.197*j,z=3.99-j*.934;
    const rivet=star(g,j%2?brass:pearl,[[x,.063,z],.156,5]);rivet.rotation.x=flat[0];rivet.scale.z=.019;
  }
}
const details={21:pier,23:basin,25:castle,26:tracks,27:tow,29:cavern,30:wharf};
export function shoreCraft(g,id){details[id]?.(g)}
