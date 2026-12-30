import {bake,box,brass,drum,flat,front,group,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {copper,teak,lit,ink,berry,ivory,leaf,arch,lamps,balcony,pendulum,chain} from './compass.mjs';

const schemes={2:[0x72353a,0x402438],4:[0x343149,0x612d3e],5:[0x234457,0x36364d],6:[0x632c3b,0x341e31],
  7:[0x213e57,0x6c3430],8:[0x663039,0x2c202e],10:[0x173454,0x44273c],16:[0x50837a,0x65343c]};
function shelves(g,x){
  const bindings=[berry,leaf,0xe0983d,0x723e57,0xf9d191];
  for(let j=0;j<4;j++){
    const y=.619+j*.79;
    box(g,teak,[[x,y,-.123],[2.76,.11,.437],.02]);
    box(g,copper,[[x,y+.052,.105],[2.698,.022,.012]]);
    for(let i=0;i<12;i++){
      const h=.516+.122*Math.sin(i*41+j*23),u=x+(i-5.5)*.214;
      box(g,bindings[(i+j*7)%5],[[u,y+.055+h/2,-.081],[.199,h,.246],.013]);
      box(g,brass,[[u,y+.114,.053],[.155,.024,.019]]);
    }
  }
}
function brick(g,colors){
  const w=g.userData.span;
  for(let j=0;j<11;j++)for(let i=0;i<11;i++){
    const x=((i+.342*(j%2))/10-.5)*w;
    box(g,colors[(i+j*3)%2],[[x,.249+j*.516,-.372],[w/10-.023,.492,.202],.045]);
  }
}
function wood(g,[base,trim],id){
  const w=g.userData.span;
  box(g,base,[[0,3.7,-.53],[w+.5,7.8,.44]]);
  if(id===5||id===8)brick(g,[trim,base]);
  for(const y of [.15,1.356,4.5,5.475,6.76]){
    box(g,trim,[[0,y,-.241],[w+.44,.23,.442],.039]);
    box(g,copper,[[0,y+.086,-.01],[w,.037,.066]]);
  }
  for(let i=0;i<=6;i++){
    const x=w*(i/6-.5);
    box(g,trim,[[x,2.789,-.165],[.157,5.58,.268],.032]);
    for(const y of [1.339,4.43])drum(g,brass,[[x,y,.014],.074,.064,.08,10,front]);
  }
}
function joists(g,w){
  box(g,0x192e40,[[0,6.227,0],[w+.58,.209,12]]);
  for(let i=-2;i<=2;i++){
    const z=i*2.568;
    box(g,teak,[[0,5.879,z],[w+.7,.579,.358],.04]);
    box(g,copper,[[0,5.612,z],[w+.7,.056,.381]]);
  }
  torus(g,copper,[[0,5.074,0],1.851,.061,flat]);
  for(let i=0;i<8;i++){
    const x=Math.cos(i*Math.PI/4)*1.85,z=Math.sin(i*Math.PI/4)*1.85;
    rod(g,brass,[[x,5.086,z],[x,6.21,z],.021]);
    drum(g,lit,[[x,4.956,z],.101,.133,.267,8]);
  }
}
function sideset({east,west,south,ceiling},id){
  const colors=schemes[id];
  for(const g of [east,west,south])wood(g,colors,id);
  for(const d of sides){
    lamps(south,[d*5.779,3.623,.145],.0059);
    if([4,6,16].includes(id))shelves(east,d*2.248);
    else place(east,'porthole',{at:[d*2.41,2.952,-.053],size:.019});
    if([5,7,8].includes(id)){
      rod(west,copper,[[d*2.579,0,0],[d*2.579,6.15,0],.164]);
      for(const y of [1.64,3.19,4.86])drum(west,brass,[[d*2.579,y,0],.21,.207,.125,12]);
    }else shelves(west,d*2.573);
    if(id!==4)arch(south,[d*4.23,2.83,.046],[1.28,colors[1]]);
  }
  joists(ceiling,14);
}
function weights(g,id){
  const lifts=[];
  for(const d of sides){
    const x=d*(id===2?1.94:2.72);
    place(g,'cog',{at:[x,4.278,.044],size:.011});
    const basket=group(g,'吊架',[x,2.3,.15]);
    for(const side of sides){
      rod(basket,brass,[[side*.378,0,0],[side*.378,3.314,0],.029]);
      box(basket,teak,[[side*.51,.123,.057],[.082,.462,.484]]);
    }
    box(basket,copper,[[0,-.072,.058],[1.213,.108,.482],.04]);
    for(let j=0;j<(d<0?2:3);j++)drum(basket,ink,[[0,.076+.181*j,.083],.376,.411,.171,10]);
    bake(basket);lifts.push(basket);
  }
  return (time,{s})=>lifts.forEach((b,i)=>{b.position.y=1.93+(i?1:-1)*(s.done?0:.63*Math.sin(time*.851))});
}
function furnace(g){
  arch(g,[0,1.58,0],[1.76,ink]);
  drum(g,ink,[[0,1.57,.042],1.512,1.512,.197,28,front]);
  const fire=group(g,'通风火口',[0,1.527,.185]);
  drum(fire,lit,[[0,0,0],1.197,1.197,.063,28,front]);bake(fire);
  for(let j=-3;j<=3;j++)rod(g,teak,[[j*.349,.428,.299],[j*.349,2.612,.299],.06]);
  for(const d of sides)place(g,'belfry',{at:[d*3.976,3.27,.128],size:.018});
  return t=>fire.scale.setScalar(.97+.027*Math.sin(t*3.15));
}
function clock(g){
  const bell=place(g,'belfry',{at:[0,4.18,.287],size:.024});
  const gears=sides.map(d=>place(g,'cog',{at:[d*1.312,2.819,.146],size:.028}));
  const swing=pendulum(bell,.182,2.159);
  return (t,ctx)=>{
    const m=ctx.s.done?0:t;
    swing(m);gears.forEach((v,i)=>{v.rotation.z=(i?1:-1)*m*.32+.073*i});
  };
}
function moon(g,id){
  arch(g,[0,2.402,0],[1.954,teak]);
  drum(g,ink,[[0,2.458,.014],1.864,1.864,.187,44,front]);
  const dial=group(g,'窗背月相',[0,2.458,.142]);
  drum(dial,lit,[[0,0,0],1.129,1.129,.066,28,front]);
  drum(dial,ink,[[.424,.153,.071],1.107,1.107,.066,28,front]);
  for(let i=0;i<16;i++)star(dial,i%2?ivory:copper,[[1.58*Math.cos(i*.3927),1.58*Math.sin(i*.3927),.096],.11]);
  for(const d of sides)place(g,'valance',{at:[2.373*d,0,.19],size:[.008,.011,.007],colors:{cloth:id===16?leaf:berry}});
  bake(dial);return t=>{dial.rotation.z=.24*Math.sin(t*.479)};
}
function typeRack(g){
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
    const x=i*.937,y=1.027+j*.887;
    box(g,(i+j)%2?teak:ink,[[x,y,-.05],[.912,.84,.43],.063]);
    if(i*j%3)star(g,brass,[[x,y,.169],.216]);
    else torus(g,brass,[[x,y,.186],.202,.049]);
  }
}
function study(g){
  for(const d of sides)shelves(g,d*4.17);
  arch(g,[0,2.416,.056],[1.92,teak]);
  for(let i=-1;i<=1;i++){
    place(g,'belfry',{at:[i,3.36-i*i*.43,.168],size:.0096});
    thread(g,copper,[[[0,4.298,.116],[i*.506,3.91,.23],[i,3.466-i*i*.43,.22]],.02]);
  }
}
export function atticStage(parts,id){
  if([3,9].includes(id))return roof(parts,id);
  sideset(parts,id);
  return ({2:weights,4:study,5:weights,6:typeRack,7:clock,8:furnace,10:moon,16:moon})[id](parts.south,id);
}
function roof({west,east,south},id){
  for(const wall of [west,east,south])balcony(wall,{color:ink});
  for(const d of sides){
    const g=d>0?west:east;
    place(g,'dormer',{at:[d*3.42,-.327,-1.628],size:.028});
    place(g,'baluster',{at:[-d*3.26,0,-.214],size:[.021,.043,.021]});
    lamps(g,[-d*3.26,4.721,-.214]);
  }
  chain(south,[[-6.44,3.371,0],[6.44,3.371,0]]);
  if(id===9)return moon(south,id);
  for(let i=-2;i<=2;i++){
    const x=i*2.324,h=2.799+Math.sin(i*4)*1.399;
    box(south,berry,[[x,h/2-1,-1.92],[.913,h+2,.917],.082]);
    box(south,copper,[[x,h,-1.92],[1.197,.247,1.171],.027]);
  }
}
