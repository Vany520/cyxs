import {blob,box,drum,rod,star,torus,thread,sides,group,bake,flat,radial,spindle,pot,
  staticGroup,stringLights,glow,red,ink,milk,brass,rust,oak,cocoa,jade,rose,lantern} from './craft.js';
import {prop} from './props.js';
import {arcPoint} from '../core/spin.mjs';
import {between} from '../core/motion.mjs';
import {FPS} from '../core/game.mjs';
import {preview} from '../core/devices.mjs';
const progress=(s,item)=>item?Math.min(1,(s.t-item.at)/62):0;

function wheel(root,at){
  const base=staticGroup(root,'摩天轮',at);
  for(const d of sides)rod(base,ink,[[d*2.31,-5,0],[0,0,0],.168]);
  const arms=staticGroup(base,'轮轴',[0,0,.1]);
  const cabins=[];
  for(const r of [3.44,3.198,1.42])torus(arms,r===3.44?red:glow,[[0,0,0],r,r===3.44?.155:.047]);
  radial(12,(x,y,a,j)=>{
    rod(arms,brass,[[0,0,0],[x*3.37,y*3.37,0],.067]);
    const car=staticGroup(arms,'轿厢'+j,[x*3.44,y*3.44,.29]);cabins.push(car);
    box(car,j%2?jade:red,[[0,-.24,0],[.812,.911,.689],.2]);
    box(car,glow,[[0,-.179,0],[.692,.352,.725],.078]);
    rod(car,brass,[[0,.161,.374],[0,-.429,.374],.038]);
  });
  star(arms,glow,[[0,0,.21],.777,5]);
  return t=>{arms.rotation.z=t*.168;for(const car of cabins)car.rotation.z=-arms.rotation.z};
}
function roundabout(root,at){
  const g=staticGroup(root,'木马亭',at),spinner=staticGroup(g,'旋转木马',[0,0,0]);
  drum(g,brass,[[0,1.51,0],.182,.223,4.31]);drum(g,red,[[0,4.14,0],.01,2.756,1.731,16]);
  star(g,glow,[[0,5.244,0],.412,5]);
  drum(g,jade,[[0,.26,0],2.657,2.657,.413,24]);torus(g,brass,[[0,.451,0],2.642,.078,flat]);
  radial(16,(u,v,a,j)=>{
    rod(g,milk,[[0,5,0],[2.734*u,3.29,2.734*v],.045]);
    blob(g,j%2?red:milk,[[u*2.59,3.241,v*2.59],[.26,.321,.614],[0,-a,0],8]);
  });
  const horses=[];
  radial(6,(u,v,a,j)=>{
    const horse=staticGroup(spinner,'木马'+j,[u*1.743,1.607,v*1.743]);horse.rotation.y=-a;horses.push(horse);
    rod(spinner,brass,[[u*1.743,.46,v*1.743],[u*1.743,3.46,v*1.743],.069]);
    blob(horse,milk,[[0,0,0],[.28,.295,.534]]);blob(horse,red,[[0,.176,0],[.31,.158,.266]]);
    blob(horse,milk,[[0,.383,.423],[.186,.379,.201],[.21,0,0]]);
    blob(horse,milk,[[0,.559,.572],[.201,.197,.287]]);
    for(const d of sides){
      rod(horse,milk,[[0,0,.342*d],[0,-.422,.521*d],.086]);
      blob(horse,ink,[[d*.182,.594,.568],[.041,.041,.041]]);
    }
  });
  return t=>{spinner.rotation.y=t*.422;horses.forEach((m,j)=>m.position.y=1.602+.252*Math.sin(t*2+j))};
}
function catchNet(root){
  const net=staticGroup(root,'接应网',[0,0,0]);
  for(let j=-5;j<=5;j++){
    const y=-1.414+.722*(j/5)**2;
    thread(net,milk,[[[j*.692,y+.722,-.122],[j*.692,y,-1.72],[j*.692,y+.722,-3.34]],.032]);
    thread(net,milk,[[[-3.46,y+.722,-1.72+j*.322],[0,y,-1.72+j*.322],[3.46,y+.722,-1.72+j*.322]],.029]);
  }
}
function arc(root,l){
  const g=group(root,'星光弧线'),dots=[];
  catchNet(root);
  for(let j=1;j<=20;j++){
    const p=arcPoint(l,j/21);dots.push(blob(g,glow,[[p.x,p.y,p.z],[.069,.069,.069],null,8]));
  }
  const line=rod(root,brass,[[0,0,0],[0,1,0],.036]);
  const src=arcPoint(l,1);line.visible=false;
  return s=>{
    g.visible=s.stage===0&&!s.open[1];
    dots.forEach((m,j)=>m.scale.setScalar(.063+.035*Math.sin(s.t/17-j*.51)));
    line.visible=s.flight?.name==='pull';
    if(!line.visible)return;
    const p=s.cats[0],to=line.position.clone().set(p.x,p.y+.8,p.z),from=to.clone().set(src.x,src.y+.32,src.z);
    line.position.copy(from).lerp(to,.5);line.scale.y=from.distanceTo(to);
    line.quaternion.setFromUnitVectors(to.clone().set(0,1,0),to.sub(from).normalize());
  };
}
export function fair(root,l){
  const c=l.rows.at(-1),g=staticGroup(root,'灯火游园会',[c.x,0,c.z-3.12]);
  const turn=wheel(g,[5.61,2.712,-2.65]),play=roundabout(g,[-6.84,-.93,-.47]);
  stringLights(g,[[-8.023,5.263,.691],[7.617,4.857,0]],true);
  for(const d of sides){
    rod(g,brass,[[d*7,-5,0],[d*7,5.26,0],.096]);
    for(let j=0;j<4;j++){
      const at=[d*6.033,-.16,3.17+j*2.741];
      lantern(g,at);rod(g,ink,[at,[at[0],-7.48,at[2]],.111]);
    }
    thread(g,brass,[[[d*6.033,-.29,3.17],[d*6.033,-.29,7],[d*6.033,-.29,11.39]],.069]);
  }
  const launch=l.event==='spin'?arc(root,l):null;
  return s=>{turn(s.t/FPS);play(s.t/FPS);launch?.(s)};
}
function clothes(root,at){
  const g=staticGroup(root,'风中的床单',at),sheets=[];
  thread(g,oak,[[[-6.55,4.261,0],[0,3.514,0],[6.55,4.261,0]],.041]);
  for(const d of sides){
    rod(g,oak,[[d*6.55,-1,0],[d*6.55,4.571,0],.138]);spindle(g,[d*6.55,4.083,.149],.356);
    pot(g,[d*5.5,0,1.201],rose);
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.72,y=3.514+.749*(x/6.55)**2;
    const cloth=staticGroup(g,'晾衣'+i,[x,y,0]),h=i%2?1.874:1.167;
    box(cloth,[0xb6dfe4,milk,0xf8b976][(i+3)%3],[[0,-h/2,0],[1.47,h,.054],.021]);
    for(const d of sides){
      box(cloth,rust,[[d*.526,-.042,.092],[.097,.359,.084],.023]);
      box(cloth,milk,[[0,-h+.216+d*.068,.033],[1.461,.046,.011]]);
    }
    star(cloth,brass,[[0,-h/2,.04],.19]);sheets.push(cloth);
  }
  return t=>sheets.forEach((m,j)=>m.rotation.x=-.17-.174*Math.sin(t*2.65+j));
}
function sharkLine(root,l){
  const at=l.nodes[1][1],a={x:-3.96,y:1.34,z:1.313},b={x:at.x+1.41,y:at.y+2.07,z:at.z-.371};
  const g=staticGroup(root,'晾绳');
  for(const p of [a,b])rod(g,oak,[[p.x,p.y,p.z],[p.x,-.081,p.z],.078]);
  rod(g,brass,[[a.x,a.y,a.z],[b.x,b.y,b.z],.034]);
  const shark=prop(root,'shark',[[0,0,0],1.533]);
  const pegs=[.46,.54,.62].map(f=>{const p=between(a,b,f);return prop(root,'peg',[[p.x,p.y,p.z],.771])});
  return s=>{
    const loose=s.stage?3:s.devices[1].moves.length;
    const pos=s.open[1]?3:preview(l.rounds[0].tasks[0].puzzle,s.devices[0]).pos;
    const f=progress(s,s.places[1]),p=between(a,b,.557-loose*.06-f*.37);
    shark.position.set(p.x,p.y-.463+(pos-3)*.191,p.z);shark.rotation.z=.19+.031*Math.sin(s.t/25);
    shark.visible=f<1;pegs.forEach((m,j)=>m.visible=2-j>=loose);
  };
}
export function rooftops(root,l){
  const c=l.rows.at(-1),wind=clothes(root,[c.x,c.y,c.z-2.39]);
  const slide=l.event==='laundry'?sharkLine(root,l):null;
  prop(root,'basket',[[4.303,.446,1.616],1.61]);
  return s=>{wind(s.t/FPS);slide?.(s)};
}
