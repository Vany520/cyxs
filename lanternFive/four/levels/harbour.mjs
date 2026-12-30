import {bake,blob,box,brass,drum,flat,front,group,prism,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {arch,berry,chain,copper,ink,ivory,lamps,leaf,lit,pennant,teak} from './compass.mjs';

const teal=0x236b82,pink=0xec8766,sand=0xe5a363,stone=0x525769,lime=0xffedc7;
function bollard(g,x,h){
  drum(g,teak,[[x,h/2-1,-.42],.16,.226,h+2,10]);
  for(const y of [h,h-.15])drum(g,brass,[[x,y,-.42],.216,.23,.081,10]);
}
function moor(g){
  const step=g.userData.span/4;
  for(let i=-2;i<=2;i++){
    const x=step*i,h=i===0?1.283:1.648;
    bollard(g,x,h);if(i===2)continue;
    thread(g,teak,[[[x,h-.136,-.42],[x+step*.5,.66,-.42],[x+step,1.117,-.42]],.048]);
  }
  for(const d of sides){
    torus(g,ivory,[[d*step,.953,-.167],.456,.134]);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      torus(g,berry,[[d*step,.953,-.167],.456,.139,[0,0,a-.274],.548]);
    }
  }
}
function cliffs(wall,inside){
  for(let i=-3;i<=3;i++){
    const x=i*1.87,r=1.483+.336*Math.cos(i*4.27),h=inside?3.05+.5*Math.cos(i*2.777):-.883;
    blob(wall,i%2?stone:0x367283,[[x,h-1,-2.257],[r,inside?4.25:2.27,r],[0,i*.86,.135],6]);
    if(i%2)continue;
    for(let j=-1;j<=1;j++){
      const x0=x+j*.211;
      rod(wall,j?pink:berry,[[x,-.457,-.859],[x0,.517+.216*j,-.789],.066]);
      blob(wall,pink,[[x0,.529+.216*j,-.789],[.091,.156,.091],null,7]);
    }
  }
}
function cave({ceiling,south},id){
  const crystals=[];
  for(let j=-3;j<=3;j++){
    const x=j*2.26,h=6.546+.518*Math.cos(2.51*j);
    blob(ceiling,stone,[[x,h,0],[2.247,1.653,7.128],[0,.036*j,.24],7]);
    if(j%2===0)continue;
    const c=group(ceiling,'盐柱',[x,4.406,j*.536]);
    for(let k=-1;k<=1;k++)drum(c,k?0x39b6af:0x9ff6dd,[[k*.288,.34*k,0],.333,.018,1.537,5,[0,0,k*.227]]);
    bake(c);crystals.push(c);
  }
  for(const d of sides){
    blob(south,stone,[[d*4.52,1.158,-2.429],[2.506,4.961,1.956],null,8]);
    place(south,'porthole',{at:[d*3.515,2.298,-.615],size:.023});
    lamps(south,[d*3.515,2.298,-.259],.0056);
  }
  arch(south,[0,1.539,-.817],[1.966,id===29?teal:stone]);
  if(id===29)for(let j=1;j<=3;j++)torus(south,lit,[[0,1.6,-2.482*j],1.61-j*.21,.058]);
  else net(south);
  return t=>crystals.forEach((v,i)=>{v.rotation.y=.14*Math.cos(t+i)});
}
function net(g){
  for(const d of sides)bollard(g,d*1.98,3.482);
  for(let i=-4;i<=4;i++){
    const y=2.436+i*.256;
    thread(g,ivory,[[[-1.978,y,-.42],[0,y-.612,-.623],[1.978,y,-.42]],.026]);
    const x=i*.474;
    thread(g,ivory,[[[x,.868+.147*Math.abs(i),-.42],[x,1.851,-.623],[x,2.893+.144*Math.abs(i),-.42]],.023]);
  }
}
function ship(g,id){
  const boat=group(g,'灯港邮驳',[0,.167,-4.542]);
  prism(boat,teal,[[[-4.12,1],[-3.039,-.772],[2.877,-.772],[4.323,1]],2.456,[0,0,-1.128]]);
  box(boat,copper,[[0,1.041,0],[8.551,.178,2.763],.076]);
  for(let i=-2;i<=2;i++)place(boat,'porthole',{at:[i*1.366,.267,1.35],size:.01});
  rod(boat,teak,[[0,1.081,0],[0,6.527,0],.112]);
  for(const d of sides){
    const h=d<0?6.36:5.35;
    prism(boat,d<0?ivory:id===23?berry:leaf,[[[d*.158,1.432],[d*.158,h],[d*3.222,1.43]],.093,[0,0,.024]]);
    thread(boat,teak,[[[0,6.324,0],[d*1.734,3.53,0],[d*4.092,1,0]],.034]);
  }
  for(let j=0;j<3;j++)star(boat,berry,[[-.733,2.139+j*.792,.142],.224]);
  bake(boat);
  return t=>{boat.position.y=.119+.17*Math.sin(t*1.138);boat.rotation.z=.039*Math.cos(t*.813)};
}
function castle(g){
  for(let j=-2;j<=2;j++){
    const x=j*2.132,h=3.978-Math.abs(j)*.902;
    drum(g,sand,[[x,h/2-.7,-2.031],.765,1.266,h+1.4,12]);
    drum(g,ivory,[[x,h,-2.031],.914,.866,.239,12]);
    for(let k=0;k<6;k++)box(g,sand,[[x+Math.cos(k*1.047)*.757,h+.248,-2.031+Math.sin(k*1.047)*.757],[.31,.44,.31],.028]);
    pennant(g,[x,h+1.115,-2.031],j%2?berry:teal);
  }
}
function channel(g,id){
  const n=id===28?6:3,span=id===28?1.946:3.435;
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*span,h=1.87+.652*Math.sin(i+id);
    arch(g,[x,h,-2.219],[span*.469,i%2?teak:teal]);
    if(id===21)for(let j=0;j<9;j++)box(g,lime,[[x-span*.47,.545+j*.213,-2.09],[j%3?.142:.35,.054,.056]]);
    if(id===28)pennant(g,[x,h+1.807,-2.227],i%2?pink:leaf);
  }
}
function cranes(g){
  const hooks=[];
  for(const d of sides){
    const x=d*4.758;
    box(g,ink,[[x,2,-1.57],[.541,7.032,.543],.07]);
    box(g,berry,[[x-d*1.49,5.457,-1.57],[4.53,.47,.714],.058]);
    rod(g,copper,[[x,3.488,-1.57],[x-d*2.293,5.47,-1.57],.11]);
    place(g,'cog',{at:[d*1.48,5.418,-1.168],size:.012});
    const hook=group(g,'吊钩',[d*1.48,5.48,-1.16]);
    rod(hook,teak,[[0,0,0],[0,-3.218,0],.038]);torus(hook,copper,[[0,-3.468,0],.253,.064,null,4.834]);
    bake(hook);hooks.push(hook);
  }
  return t=>hooks.forEach((v,i)=>{v.rotation.z=.185*Math.cos(t+i)});
}
export function bayStage(walls,id){
  const low=[22,24,25,26,29].includes(id),under=id===22||id===29;
  for(const g of [walls.west,walls.east]){
    if(low)cliffs(g,under);else moor(g);
    if(!under)place(g,'beacon',{at:[g===walls.east?-4:4,-1.28,-7.52],size:.022});
  }
  if(under)return cave(walls,id);
  const g=walls.south;
  if(id===24){cliffs(g,false);net(g);return}
  if(id===25)return castle(g);
  if([23,27].includes(id))return ship(g,id);
  if(id===30)return cranes(g);
  if(id===26){place(g,'beacon',{at:[0,-1.27,-5.44],size:.029});chain(g,[[-6,3,0],[6,3,0]]);return}
  channel(g,id);
}
