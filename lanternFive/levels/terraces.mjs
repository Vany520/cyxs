import {blob,bloom,box,brass,drum,flat,group,honey,jade,milk,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {drip,green,leafPad,longLeaf,moving,pearl,walnut} from './studio.mjs';
import {windToRoad} from './l018.mjs';

function wreath(g){
  for(const d of sides){
    for(let i=0;i<7;i++){
      const x=d*(2.897+.446*i),z=4.854-.199*i;
      blob(g,i%2?0x479655:0x7ea446,[[x,.164,z],[.543,.263,.44],null,8]);
      bloom(g,[0xff9667,pearl,0xf5c546][i%3],[x,.377,z,.217,-.897]);
    }
    const pole=group(g,'紫藤架',[d*5.835,0,-3.739]);
    for(const h of [0,1.512,2.97])box(pole,oak,[[0,1.806,h],[.163,3.666,.164],.03]);
    box(pole,green,[[0,3.699,1.428],[.294,.208,4.238],.054]);
    for(let i=0;i<13;i++){
      const z=.306*i-.418;
      blob(pole,i%2?jade:green,[[0,3.711,z],[.382,.173,.283],null,8]);
      if(i%3===0)continue;
      const x=.269*Math.sin(i*8.777);
      for(let j=0;j<4;j++)blob(pole,j%2?0xac92d6:0x9076c1,[[x,3.565-j*.128,z],[.144-.019*j,.171,.129],null,7]);
    }
  }
}
function dewPath(g){
  wreath(g);
  const step=group(g,'滴进花门的水');
  for(let j=0;j<9;j++){
    const z=4.262-j*.671,x=-1.067*Math.sin(z*.813)+.302*Math.sin(j*3.3);
    const ring=moving(step,'湿石',[x,.064,z]);
    blob(ring,0x79c1ad,[[0,0,0],[.271,.018,.144],[0,j*.97,0]]);
    blob(ring,milk,[[-.067,.017,0],[.082,.009,.027]]);
  }
  const bud=moving(g,'漂叶桥的花',[5.628,.421,-3.933]);
  for(let j=0;j<3;j++)leafPad(bud,jade,[.652*j,0,-.317*j,.41]);
  return (s,f)=>{bud.visible=!!f.gifts?.[19];step.position.y=.009*Math.sin(f.time*1.757)};
}
function stream(g,[points,w]){
  const line=(h,c,r)=>thread(g,c,[points.map(([x,z])=>[x,h,z]),r,32]);
  line(-.174,green,w+.057);line(-.089,0x49bdc1,w);
  const ripples=group(g,'涟漪');
  for(const [x,z] of points)torus(ripples,0xb8ebdc,[[x,w-.076,z],.116,.016,flat]);
  return ripples;
}
function pier(g){
  const circle=group(g,'两道同轴水纹',[0,.176,-2.844]);
  for(const d of sides){
    torus(circle,milk,[[0,0,0],1.711+.291*d,.024,flat]);
    for(let j=0;j<6;j++){
      const x=d*(1.099+j*.157),z=1.403+j*.511;
      drum(g,honey,[[x,.086,z],.063,.079,.083,8]);
    }
  }
  for(let j=0;j<5;j++){
    const x=1.214*j-2.428;
    box(g,0xeaba78,[[x,.079,4.887],[1.169,.064,.557],.046]);
    for(const d of sides)rod(g,oak,[[x+.434*d,.108,4.709],[x+.434*d,.108,5.112],.027]);
  }
  const rope=moving(g,'系舟绳');
  for(let i=0;i<3;i++)torus(rope,0xf6d497,[[5.422,.13+.077*i,3.548],.447,.066,flat]);
  thread(rope,honey,[[[5.444,.248,3.097],[3.865,.088,3.464],[2.386,.098,2.377],[2.479,.11,1.749]],.05]);
  return (_,f)=>{circle.scale.setScalar(1+Math.sin(f.time*1.61)*.041)};
}
function channels(g){
  const west=stream(g,[[[-5.742,4.886],[-2.831,3.693],[-2.099,1.354],[-2.735,-.791],[-3.546,-1.463]],.231]);
  const east=stream(g,[[[6.123,-2.231],[3.247,-1.511],[2.093,-.087],[.294,-1.453],[0,-3.652]],.231]);
  for(const d of sides)for(let j=0;j<6;j++){
    const x=d*(3.173+.499*j),z=4.677+.181*Math.sin(j);
    blob(g,jade,[[x,.139,z],[.561,.266,.412],null,8]);
    bloom(g,d<0?0xfc8297:0xffaf32,[x,.355,z,.253,-1]);
  }
  const budding=moving(g,'同时开花');
  for(const d of sides)for(let i=0;i<3;i++)bloom(budding,pearl,[d*(1.129+i*.678),.141,1.372+.573*i,.177,-1.05]);
  return s=>{west.visible=s.west>0;east.visible=s.east>0;budding.visible=s.done};
}
function laundry(g){
  const wet=group(g,'屋檐滴水');
  for(let i=0;i<12;i++){
    const x=-5.718+i*1.012;
    const drop=group(wet,'滴水',[x,0,-3.503]);drip(drop,[0,0,0,.058]);
  }
  for(let j=0;j<13;j++){
    const x=4.48*Math.sin(j*2.575),z=2.472+1.433*Math.cos(j*3.667);
    blob(g,0x887068,[[x,.059,z],[.317+.189*Math.sin(j),.016,.213],null,10]);
    rod(g,0xb9d5c3,[[x-.066,.074,z],[x+.071,.074,z],.014]);
  }
  for(const d of sides)thread(g,pearl,[[[d*5.903,3.769,-4.432],[d*6.323,1.57,-1.169],[d*6.59,.829,1.517]],.039]);
  return (s,f)=>wet.children.forEach((h,i)=>{h.position.y=4.061-3.953*((f.time*.58+i*.317)%1)**2});
}
function hothouse(g){
  for(const d of sides){
    const frame=group(g,'温室边架',[6.354*d,0,0]);
    for(let j=0;j<4;j++){
      const z=-4.779+j*2.367;
      box(frame,green,[[0,1.766,z],[.124,3.557,.124],.029]);
      rod(frame,green,[[0,3.536,z],[-d*1.11,4.165,z],.076]);
      for(let i=0;i<3;i++){
        const y=2.918-i*.638;
        rod(frame,oak,[[0,y,z],[-d*.418,y,z],.05]);
        longLeaf(frame,i%2?jade:green,[-d*.409,y,z,.584,d*.636]);
        bloom(frame,i%2?milk:0xfbb657,[-d*.639,y+.365,z,.205,-.314]);
      }
    }
    for(const h of [.794,3.551])rod(frame,green,[[0,h,-4.93],[0,h,2.618],.061]);
  }
  const rail=group(g,'斜坡苗轨',[1.967,.061,2.883]);rail.rotation.y=-.897;
  for(const d of sides)box(rail,green,[[d*.514,0,0],[.109,.084,5.898],.02]);
  for(let j=0;j<10;j++)box(rail,oak,[[0,0,(j-4.5)*.552],[1.369,.048,.159],.023]);
  const soil=moving(g,'湿土印');
  for(let j=0;j<7;j++){
    const x=1.234+j*.522,z=3.849-j*.537;
    for(const d of sides)blob(soil,walnut,[[x+d*.36,.119,z+d*.257],[.132,.028,.086],[0,.722,0]]);
  }
  return s=>{soil.visible=s.done};
}
function wind(g){
  const groups=[0,1].map(k=>{
    const sheaves=[];
    for(let j=0;j<11;j++){
      const x=(k?1:-1)*(1.424+j*.435),z=3.983+.378*Math.sin(j*2.662);
      const stem=moving(g,'堤坡草茎',[x,.061,z]);sheaves.push(stem);
      for(let i=-1;i<=1;i++){
        const y=.456+.141*Math.sin(j*2.754+i);
        rod(stem,i?0x7fab46:0x417a46,[[0,0,0],[.164*i,y,0],.022]);
        blob(stem,i?brass:0xa7ce58,[[i*.166,y,0],[.054,.136,.063],[0,0,-i*.326],6]);
      }
    }
    return sheaves;
  });
  const seed=moving(g,'等风停的苗盘',[5.794,.16,2.588]);
  box(seed,oak,[[0,.197,0],[1.051,.413,.886],.051]);
  for(const d of sides)longLeaf(seed,jade,[0,.356,0,.747,d*.743]);
  const soil=[-.12,.194,-.544,.637];
  for(const [j,x] of soil.entries())box(g,0xca9b70,[[x,.071,4.024-j*.843],[.187,.059,.401],.036,[0,-.237*j,0]]);
  return (s,f)=>{
    seed.visible=!!f.gifts?.[17];
    const down=[s.tail!==1,!s.done&&(!s.sample||windToRoad(s))];
    groups.forEach((sheaves,k)=>sheaves.forEach((h,j)=>{
      h.rotation.z=(down[k]?-1.102:-.039)+.103*Math.sin(f.time*2.7+j*.634);
    }));
    seed.rotation.z=s.done?0:-.226+.083*Math.sin(5*f.time);
  };
}
function walkway(g){
  for(const d of sides){
    const scroll=group(g,'回廊绳结',[d*5.611,-.013,3.602]);
    for(let j=0;j<6;j++)torus(scroll,honey,[[0,.099+.066*j,0],.391,.057,flat]);
    drum(scroll,oak,[[0,.42,0],.213,.314,.935,14]);
    for(const k of sides)longLeaf(scroll,green,[k*.289,.189,0,.981,k*.561]);
    for(let j=0;j<4;j++)bloom(g,j%2?milk:0xf18d82,[d*(2.019+j*.891),.163,4.286+.261*Math.cos(j*4),.222,-1.165]);
  }
  const slack=moving(g,'外廊索');
  const guide=[[-5.686,.131,3.58],[-3.564,.147,2.425],[.057,.164,3.62],[2.454,.13,.897],[4.358,.179,-1.812]];
  thread(slack,honey,[guide,.052,36]);
  const taut=moving(g,'已绷直的索');
  thread(taut,pearl,[[guide[0],guide[1],guide[4]],.04]);
  return s=>{taut.visible=s.taut;slack.visible=!s.taut};
}
const adornments={11:dewPath,13:pier,14:channels,15:laundry,17:hothouse,18:wind,19:walkway};
export function terraces(g,id){return adornments[id](g)}
