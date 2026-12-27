import {blob,box,brass,drum,flat,glow,group,honey,oak,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl} from './studio.mjs';
import {aqua,basket,cherry,lemon,mint,plum} from './midway.mjs';

function mark(g,[x,z,c,r]){
  const flower=star(g,c,[[x,.074,z],r,5]);flower.rotation.x=flat[0];flower.scale.z=.066;
}
function entry(g){
  box(g,0xb73443,[[0,.049,.774],[4.115,.035,9.053],.012]);
  for(const d of sides){
    box(g,brass,[[d*1.851,.073,.774],[.062,.024,9.03]]);
    for(let i=0;i<11;i++)mark(g,[d*1.596,i*.667-1.763,pearl,.118]);
  }
  for(const d of sides){
    torus(g,lemon,[[d*.512,.082,1.931],.817,.033,flat]);
    mark(g,[d*.638,1.933,d<0?mint:pearl,.377]);
  }
}
function sweets(g){
  for(const d of sides){
    const path=Array.from({length:14},(_,i)=>[(i-6.5)*.838,.064,3.814+.23*d+.336*Math.sin(i)]);
    thread(g,d<0?cherry:pearl,[path,.044,46]);
    for(let j=0;j<3;j++){
      const x=d*(3.08+j*.986);
      blob(g,j%2?mint:0xffaba3,[[x,.864,-5.941],[1.326,1.27,.973],null,10]);
    }
  }
}
function flight(g){
  for(let i=0;i<5;i++){
    const x=(i-2)*.829;
    box(g,i%2?pearl:0x217982,[[x,.048,1.323],[.794,.025,6.32]]);
    for(const z of [-1.614,4.206])drum(g,brass,[[x,.069,z],.091,.091,.032,10]);
  }
  for(const d of sides){
    const x=d*9.7;
    rod(g,navy,[[x,-4,-8],[x,4.068,-8],.172]);
    for(let i=0;i<4;i++)box(g,i%2?cherry:pearl,[[x,2.854+.584*i,-8],[.459,.584,.481],.067]);
  }
}
function wind(g){
  for(const d of sides){
    const arc=d>0?1.616:2.616,x=d*1.022;
    torus(g,d<0?pearl:aqua,[[x,.069,.774],arc,.048,[flat[0],0,d<0?.997:-2.111],Math.PI*1.527]);
    for(let j=0;j<3;j++){
      const z=4.107+j*.222;
      thread(g,j===1?lemon:pearl,[[[d*.14,.066,z],[d*2.146,.067,z-.813],[d*4.769,.071,z-.534]],.038]);
    }
  }
  mark(g,[-1.011,1.192,lemon,.524]);mark(g,[1.432,1.698,pearl,.312]);
}
function mail(g){
  for(const d of sides){
    const chute=group(g,'分信暗轨',[d*2.536,.051,-1.521]);chute.rotation.y=d*2.129;
    box(chute,navy,[[0,0,0],[1.243,.05,4.368]]);
    for(let j=-6;j<=6;j++){
      const z=j*.329;
      box(chute,j%4?0x516b76:lemon,[[0,.041,z],[1.114,.063,.29],.017]);
    }
  }
  for(const r of [1.916,2.109])torus(g,r<2?cherry:green,[[0,.067,-.14],r,.044,flat]);
  for(let j=0;j<8;j++){
    const letter=group(g,'回程盖戳',[(j-3.5)*1.152,.052,3.761+.122*Math.sin(j)]);
    letter.rotation.y=.233*Math.cos(3.339*j);
    box(letter,pearl,[[0,0,0],[.847,.034,.559],.021]);
    for(const d of sides)rod(letter,j%2?green:cherry,[[d*.398,.029,-.232],[0,.029,.045],.023]);
    drum(letter,cherry,[[0,.053,.066],.073,.081,.026,9]);
  }
}
function net(g){
  box(g,0x754453,[[0,.049,1.719],[4.488,.018,5.823]]);
  for(let j=-6;j<=6;j++){
    const z=1.719+j*.461;
    rod(g,mint,[[-2.178,.067,z],[2.178,.067,z],.027]);
    rod(g,honey,[[j*.364,.065,-1.111],[j*.364,.065,4.507],.029]);
  }
  for(const d of sides)rod(g,brass,[[d*2.234,.082,-1.176],[d*2.234,.082,4.682],.059]);
}
function balloons(g,id){
  const cloud=[];
  for(const side of sides){
    const balloon=group(g,'漂在棚顶上',[side*7.248,2.161,-11.413]);cloud.push(balloon);
    balloon.scale.setScalar(side>0?1.176:.813);
    const c=side>0?cherry:aqua;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      blob(balloon,i%2?pearl:c,[[.846*Math.cos(a),1.826,.846*Math.sin(a)],[.571,1.487,.571],null,11]);
    }
    drum(balloon,brass,[[0,.488,0],.689,.467,.392,12]);
    for(const d of sides)rod(balloon,oak,[[d*.378,.406,0],[d*.281,-.56,0],.038]);
    basket(balloon,[0,-.934,0,.529,c]);
  }
  return t=>cloud.forEach((n,i)=>{
    n.position.y=(id===34?3.314:1.836)+.553*Math.sin(t*.534+i*2);
    n.rotation.z=.061*Math.sin(t*.44+i);
  });
}
function terraceLights(g){
  for(const d of sides)for(let i=0;i<6;i++){
    const x=d*(1.341+i*2.468),y=-.638+Math.cos(i*2.228+d),z=-9.766-i*.216;
    box(g,i%2?navy:plum,[[x,y-2.18,z],[2.433,4.36,2.373]]);
    for(let j=0;j<8;j++)if((i+j)%3){
      const u=x+((j%4)-1.5)*.497,v=y-.46-Math.floor(j/4)*.878;
      box(g,glow,[[u,v,z+1.19],[.271,.479,.036]]);
    }
  }
  for(const r of [1.672,1.783])torus(g,brass,[[0,.068,1.714],r,.026,flat]);
  mark(g,[0,1.714,lemon,.918]);
}
export function scenery(g,id){
  const scenes={31:entry,33:sweets,35:flight,36:mail,37:wind,38:net,40:terraceLights};
  scenes[id]?.(g);
  if([34,35,37].includes(id))return balloons(g,id);
}
