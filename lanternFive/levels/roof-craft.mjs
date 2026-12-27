import {box,brass,drum,flat,group,honey,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl} from './studio.mjs';
import {cobalt,denim,lagoon,linen,poppy} from './linen.mjs';

function glass(g,[x,z,w,d]){
  const window=group(g,'铜包边天窗',[x,.043,z]);
  box(window,cobalt,[[0,0,0],[w,.036,d],.016]);
  for(const side of sides)for(const end of sides){
    box(window,end===side?0x91dcdf:denim,[[side*w*.247,.025,end*d*.247],[w*.427,.018,d*.439]]);
    rod(window,pearl,[[side*w*.25-.147,.043,end*d*.25-.133],[side*w*.25+.078,.043,end*d*.25+.196],.021]);
  }
  for(const side of sides){
    box(window,brass,[[0,.039,side*d*.487],[w,.043,.069]]);
    box(window,brass,[[side*w*.482,.039,0],[.061,.043,d]]);
  }
}
function clothLane(g,id){
  const width=id===42?2.576:3.379;
  box(g,id===42?denim:0x418995,[[0,.047,1.205],[width,.029,7.966]]);
  for(const d of sides){
    box(g,linen,[[d*(width/2-.138),.068,1.205],[.056,.012,7.92]]);
    for(let j=0;j<13;j++){
      const z=j*.596-2.37;
      box(g,j%2?0xf8c36e:linen,[[d*(width/2-.33),.069,z],[.153,.018,.156],0,[0,.785,0]]);
    }
  }
  for(let j=0;j<9;j++){
    const x=j*.284-1.147;
    rod(g,pearl,[[x,.071,5.137],[x,.046,5.29],.034]);
  }
}
function studio(g){
  const rug=group(g,'晒暖的暗房毯',[-.361,0,.66]);rug.rotation.y=-.186;
  box(rug,green,[[0,.046,0],[7.11,.023,5.316]]);
  for(const d of sides){
    box(rug,honey,[[d*3.388,.064,0],[.065,.016,5.028]]);
    box(rug,honey,[[0,.065,d*2.487],[6.806,.016,.068]]);
    for(const k of sides){
      const x=d*2.89,z=k*2.02;
      rod(rug,linen,[[x,.067,z],[x-d*.816,.067,z],.048]);
      rod(rug,linen,[[x,.067,z],[x,.067,z-k*.742],.048]);
    }
  }
  torus(rug,brass,[[0,.076,0],1.269,.023,flat]);
  for(const d of sides)glass(g,[d*5.27,3.628,1.625,1.87]);
}
function square(g){
  for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){
    const x=i*.836,z=2.072+.814*j,c=[lagoon,linen,0xffbd5c,poppy,denim][(j+i+10)%5];
    box(g,c,[[x,.047,z],[.832,.026,.807],.012]);
    for(const d of sides)box(g,linen,[[x,.061,z+d*.34],[.499,.008,.024]]);
  }
  for(const d of sides){
    for(let j=0;j<14;j++)box(g,j%2?pearl:denim,[[j*.418-2.713,.058,2.072+d*2.126],[.391,.053,.219],.013]);
  }
}
function yarn(g){
  const path=Array.from({length:23},(_,i)=>{
    const t=i*.372;
    return [4.059-1.068*t,.127,2.117+.791*Math.cos(t*1.91)];
  });
  thread(g,0xffdb8f,[path,.043,65]);
  for(const d of sides)for(const r of [.344,.454])torus(g,linen,[[d*1.929,.111,4.116],r,.041,flat]);
}
function shaft(g){
  for(const d of sides){
    glass(g,[d*1.334,2.99,1.318,2.934]);
    for(let j=0;j<7;j++){
      box(g,j%2?denim:linen,[[d*1.288,.061,j*.397-1.349],[.294,.041,.393]]);
    }
  }
  for(const r of [.572,.663,.771])torus(g,honey,[[4.52,.07,-1.742],r,.046,flat]);
}
function dial(g){
  for(const r of [2.478,2.673])torus(g,brass,[[.853,.105,1.213],r,.031,flat]);
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,r=2.312;
    box(g,j%3?pearl:navy,[[.853+r*Math.cos(a),.107,1.213+r*Math.sin(a)],[j%3?.216:.448,.021,.08],0,[0,-a,0]]);
  }
}
function chimneys(g){
  for(const d of sides)for(let j=0;j<4;j++){
    const x=d*(7.358+j*.541),z=1.618-j*2.713,y=j*.532-.318;
    box(g,0x99403c,[[x,y-1.369,z],[1.064,3.827,1.11]]);
    box(g,pearl,[[x,y+.586,z],[1.196,.256,1.33],.067]);
    drum(g,navy,[[x,y+.861,z],.357,.365,.367,12]);
    drum(g,cobalt,[[x,y+1.164,z],.113,.637,.418,12]);
  }
}
function lines(g){
  const low=[[-6,.072,2.617],[-2.31,.074,3.511],[.146,.073,1.598],[2.049,.073,-2.413]];
  thread(g,cobalt,[low,.057]);
  thread(g,poppy,[low.map(([x,y,z])=>[-x,y,1.616-z]),.045]);
}
const motifs={41:g=>{glass(g,[-1.833,-.239,1.991,2.725]);glass(g,[4.918,2.336,1.893,3.776])},
  42:clothLane,43:lines,44:studio,45:yarn,46:square,47:clothLane,48:shaft,49:dial};
export function roofCraft(g,id){
  motifs[id]?.(g,id);
  if([45,49,50].includes(id))chimneys(g);
}
