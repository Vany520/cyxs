import {blob,box,brass,drum,flat,front,glow,group,honey,milk,oak,prism,red,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {symbol} from './lettercraft.mjs';
import {loads} from './l005.mjs';
import {aligned} from './l009.mjs';

const indigo=0x293959,green=0x286a66,wine=0xa03643,cedar=0x562d35;
function track(g){
  const guides=[[3.84,1.671],[3.159,.203],[1.332,-.284],[-1.714,-.284],[-3.045,-1.882]];
  for(const [x,z] of guides){
    drum(g,cedar,[[x,.083,z],.141,.153,.109,14]);torus(g,brass,[[x,.124,z],.112,.031,flat]);
  }
  const wire=group(g,'刹片牵引索');
  for(let i=1;i<guides.length;i++){
    const [x,z]=guides[i-1],[u,v]=guides[i];rod(wire,indigo,[[x,.067,z],[u,.067,v],.031]);
  }
  const rug=group(g,'炉火刺绣',[-.38,.092,2.253]);rug.rotation.x=-Math.PI/2;
  for(let j=0;j<10;j++)for(const d of sides){
    const x=(j-4.5)*.415;
    box(rug,honey,[[x,d*1.708,0],[.167,.167,.014],0,[0,0,Math.PI/4]]);
  }
  for(const d of sides)torus(rug,brass,[[0,0,.002],1.054+d*.081,.024]);
  for(const d of sides)rod(g,oak,[[d*.707,3.698,-3.013],[d*.707,4.481,-4.781],.082]);
  return s=>{wire.position.y=s.brake?.034:0};
}
function roofWalk(g){
  for(const d of sides)for(let i=0;i<8;i++){
    const x=3.437-i*.962,z=-1.337+i*.372+Math.sin(i*.834)*.372+d*.246;
    const gait=group(g,'瓦上潮痕',[x,.066,z]);gait.rotation.z=1.737+.21*Math.sin(i);gait.rotation.x=-Math.PI/2;
    const col=d>0?0x7bc1ce:0x394d72;
    blob(gait,col,[[0,0,0],[d>0?.094:.148,.206,.019]]);
    for(let j=-1;j<=1;j++)blob(gait,col,[[j*.072,.231-.039*Math.abs(j),0],[.031,.051,.018],null,7]);
  }
  const linen=group(g,'屋顶晾床单'),sheets=[];
  for(const [x,y] of [[-3.836,3.592],[2.946,3.883]])rod(linen,honey,[[x,0,-4.701],[x,y,-4.701],.074]);
  rod(linen,oak,[[-3.836,3.529,-4.701],[2.946,3.883,-4.701],.031]);
  for(let i=0;i<3;i++){
    const sheet=group(linen,'迎风布',[i*1.618-2.316,3.598+i*.09,-4.682]);
    sheets.push(sheet);
    box(sheet,[0xfdeabe,0x45a897,0xf8c255][i],[[0,-.628,0],[1.267,1.298,.071],.027]);
    for(const d of sides)box(sheet,red,[[d*.48,0,0],[.062,.225,.121],.013]);
    for(const y of [-1.113,-1.188])box(sheet,indigo,[[0,y,.047],[1.241,.023,.016]]);
  }
  return (s,f)=>{sheets.forEach((sheet,i)=>{sheet.rotation.x=-.22-(s.done?.43:.118)*Math.sin(i+f.time*1.838)})};
}
function cellar(g){
  for(const d of sides){
    const channel=[[0,.085,-2.361],[d*1.752,.085,-1.061],[d*3.706,.085,-1.237]];
    thread(g,cedar,[channel,.077]);thread(g,brass,[channel.map(([x,y,z])=>[x,y+.043,z]),.045]);
    for(let j=0;j<3;j++){
      const x=d*(5.913-j*.472),z=-4.256;
      drum(g,green,[[x,1.036+j*.446,z],.136,.138,2.02+j*.877,11]);
      for(let i=0;i<=2;i++)torus(g,brass,[[x,.288+i*(.783+j*.376),z],.151,.038,flat]);
    }
  }
  const dial=group(g,'秤心',[.347,.064,1.751]);dial.rotation.x=-Math.PI/2;
  drum(dial,indigo,[[0,0,0],1.413,1.414,.041,48,front]);
  for(const r of [1.37,1.535])torus(dial,honey,[[0,0,.028],r,.036]);
  const beam=group(dial,'两边轻重');
  box(beam,brass,[[0,0,.061],[2.29,.073,.062]]);star(beam,honey,[[0,0,.104],.309,6]);
  for(const d of sides)for(let i=0;i<4;i++)star(dial,i===3?brass:milk,[[d*.761,.296+.186*i,.032],.079]);
  return s=>{const [a,b]=loads(s);beam.rotation.z=.094*(a-b)};
}
function books(g){
  for(const d of sides){
    const sheet=group(g,'书页毯',[1.742*d,.067,1.927]);sheet.rotation.x=-Math.PI/2;
    box(sheet,green,[[0,0,0],[3.479,3.534,.048],.024]);
    box(sheet,0xf8d593,[[-d*.035,.011,.028],[3.167,3.206,.013]]);
    for(let j=0;j<9;j++){
      const w=2.394-.6*(j%3===1);
      box(sheet,0xd89b60,[[-d*.123,j*.276-1.082,.05],[w,.051,.017]]);
    }
    symbol(sheet,'moon',[0,.086,.073,.531,red]);
  }
  box(g,wine,[[.232,.128,2.123],[.221,.029,3.985]]);
  const lintel=group(g,'过纸轴');
  rod(lintel,oak,[[-4.004,2.751,-3.242],[4.004,2.751,-3.242],.063]);
  const scroll=group(lintel,'两端纸卷');
  for(const d of sides){
    box(scroll,milk,[[2.13*d,2.745,-3.22],[1.41,.346,.115],.017]);
    for(const k of sides)drum(scroll,indigo,[[2.13*d+.458*k,2.768,-3.145],k<0?.074:.04,.04,.032,10,front]);
  }
  return s=>{scroll.visible=s.a||s.b};
}
function clock(g){
  const dial=group(g,'钟面嵌花',[0,.062,2.019]);dial.rotation.x=-Math.PI/2;
  for(const r of [1.812,2.134])torus(dial,cedar,[[0,0,0],r,.042]);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(dial,i%3?oak:wine,[[1.982*Math.cos(a),1.982*Math.sin(a),0],[.213,i%3?.077:.163,.035],.015,[0,0,a]]);
  }
  const hand=group(dial,'钟面摆针');
  rod(hand,green,[[0,-.26,.051],[0,1.625,.051],.065]);star(hand,brass,[[0,0,.084],.346,8]);
  const route=group(g,'折纸桥');
  for(const d of sides){
    const side=group(route,'纸带',[d*2.315,1.62,-2.916]);side.rotation.z=d*.198;
    box(side,0xffdea3,[[0,0,0],[2.088,.333,.138],.036]);
    for(let j=-1;j<=1;j++)box(side,red,[[j*.667,0,.079],[.053,.319,.024]]);
  }
  return (s,f)=>{hand.rotation.z=s.done?-f.time*.297:-.325*s.span;route.visible=s.low;route.position.y=.119*s.span};
}
function samples(g){
  const heat=group(g,'秤井送来的热板',[-2.023,.331,-4.271]);
  box(heat,red,[[0,0,0],[1.191,.561,1.032],.061]);
  box(heat,glow,[[0,.296,0],[1.013,.162,.981],.045]);
  const stencil=group(g,'夹层的纸模',[-2.023,.998,-4.057]);
  box(stencil,milk,[[0,0,0],[.873,.711,.091],.037]);symbol(stencil,'moon',[0,0,.064,.298,wine]);
  const ink=group(g,'小掌印');
  for(let i=0;i<4;i++){
    const sheet=group(i===3?ink:g,'炉边试纸',[-1.647+i*1.025,.089,1.415+Math.sin(i*2)*.614]);
    sheet.rotation.set(-Math.PI/2,0,.35*Math.sin(i+1));
    box(sheet,milk,[[0,0,0],[1.19,1.167,.023],.01]);
    for(const d of sides){
      const c=d>0?indigo:wine;
      if(i===1&&d>0)continue;
      const x=d*.269,y=i===3?0:d*.223;
      blob(sheet,c,[[x,y,.026],[.179,.197,.027]]);
      for(let k=-1;k<=1;k++)blob(sheet,c,[[x+k*.139,y+.259-.059*Math.abs(k),.026],[.049,.093,.037]]);
    }
  }
  for(const d of sides)for(let j=0;j<3;j++){
    const x=2.326*d+.174*j,z=2.639+.233*j;
    rod(g,[green,red,indigo][j],[[x,.124,z],[x+.684,.124,z-.168],.065]);
  }
  return (s,{gifts})=>{ink.visible=s.ink;heat.visible=!!gifts?.[5];stencil.visible=!!gifts?.[6]};
}
function beams(g){
  const compass=group(g,'星镜盘',[0,.089,1.784]);compass.rotation.x=-Math.PI/2;
  for(const r of [1.39,1.597,2.044])torus(compass,honey,[[0,0,0],r,.027]);
  const rays=[];
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4;
    const petal=group(compass,'方位');petal.rotation.z=a;
    prism(petal,i%2?green:0xe39065,[[[-.114,.532],[0,i%2?1.164:1.729],[.114,.532]],.017,[0,0,.057]]);
    star(petal,milk,[[0,1.83,.052],.091]);
  }
  for(let i=0;i<3;i++){
    const light=group(g,'光路');rays.push(light);
    for(const d of sides)rod(light,glow,[[d*4.031,1.863+i*.132,-2.241],[.527*(i-1),1.83+i*.228,-2.919],.014]);
  }
  return s=>rays.forEach((h,i)=>{h.visible=aligned(s)&&!(s.shut&1<<i)&&s.screen!==1});
}
function goodnight(g){
  const shadow=group(g,'港灯照出的双影',[0,2.986,-4.739]);
  for(const d of sides){
    const x=d*1.312;
    blob(shadow,0xf4cc80,[[x,0,0],[.463,.453,.079]]);
    for(const k of sides)blob(shadow,0xf4cc80,[[x+k*.278,.364,.01],[.153,.263,.048],[0,0,-k*.38]]);
    blob(shadow,0xf4cc80,[[x,-.644,0],[.357,.442,.061]]);
    const wreath=group(g,'归家的星',[d*2.936,.083,2.753]);wreath.rotation.x=-Math.PI/2;
    for(let j=0;j<6;j++)star(wreath,j%2?milk:honey,[[d*.321*j,Math.cos(j*2)*.431,.021],.103]);
  }
  return s=>{shadow.visible=s.catch};
}
const craft={2:track,3:roofWalk,5:cellar,6:books,7:clock,8:samples,9:beams,10:goodnight};
export function traces(g,id){return craft[id](g)}
