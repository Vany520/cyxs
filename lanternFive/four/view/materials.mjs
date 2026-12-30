import {blob,box,brass,drum,flat,honey,ink,milk,oak,prism,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,frame,lens,pine,print,ruler,shaft,sheet,steel,wings} from './tool-parts.mjs';

function spindle(g,c){
  shaft(g,honey,[0,0,0,.86,.102]);
  for(const d of sides)rod(g,c,[[d*.134,0,0],[d*.172,0,0],.11]);
  box(g,oak,[[.061,.014,.104],[.281,.043,.024]]);
}
function cord(g,c){
  const turns=Array.from({length:22},(_,i)=>{
    const a=i*.51;
    return [.307*Math.cos(a),.203*Math.sin(a),i*.005+.02*Math.sin(a*.5)];
  });
  turns.push([.043,-.109,0],[.305,-.181,.06],[.398,-.036,.059]);
  thread(g,c,[turns,.038,46]);
  for(const i of [2,8,16,22])blob(g,i%4?brass:flax,[turns[i],[.066,.059,.066]]);
}
function spool(g,c){
  drum(g,oak,[[0,0,0],.148,.148,.42,16]);
  for(const d of sides){
    drum(g,brass,[[0,.21*d,0],.237,.237,.048,20]);
    drum(g,ink,[[0,.235*d,0],.053,.053,.014,12]);
  }
  for(let i=-3;i<=3;i++)torus(g,c,[[0,i*.05,0],.159,.033,flat]);
  thread(g,c,[[[0,.124,.19],[.224,.008,.122],[.292,-.149,.073],[.452,-.153,.087]],.033]);
}
function clamp(g,c){
  for(const d of sides)box(g,honey,[[0,.08*d,0],[.782,.104,.176],.025,[0,0,d*.141]]);
  disk(g,brass,[-.094,0,0,.089,.206]);disk(g,c,[-.094,0,.114,.048,.024]);
  box(g,c,[[.15,0,0],[.067,.347,.212],.021]);
}
function rim(g,c){
  torus(g,brass,[[0,0,0],.246,.052]);torus(g,c,[[0,0,.018],.178,.036]);
  for(const d of sides)rod(g,milk,[[.151*d,0,0],[.264*d,0,0],.042]);
}
function tube(g,c){
  shaft(g,c,[0,0,0,.769,.118]);
  for(const d of sides){
    torus(g,brass,[[d*.372,0,0],.099,.029,[0,1.571,0]]);
    rod(g,ink,[[d*.386,0,0],[d*.39,0,0],.075]);
  }
  rod(g,flax,[[-.179,.047,.108],[.149,.047,.108],.018]);
}
function cup(g,c,n){
  drum(g,lens,[[0,0,0],.231,.167,.508,24]);
  drum(g,c,[[0,.048*n-.252,0],.204,.152,.096*n,24]);
  torus(g,brass,[[0,.254,0],.222,.028,flat]);
  for(let i=0;i<n;i++)rod(g,milk,[[-.111,i*.095-.124,.197],[.052,i*.095-.124,.199],.017]);
}
function bladder(g){
  const leaf=0x5c8d58;
  blob(g,leaf,[[0,-.052,0],[.204,.218,.083],null,20]);
  drum(g,leaf,[[0,.139,0],.076,.115,.137,20]);
  torus(g,flax,[[0,.191,0],.087,.015,flat]);
  torus(g,brass,[[0,.219,0],.079,.014,flat]);
  drum(g,ink,[[0,.219,0],.066,.066,.01,18]);
  thread(g,flax,[[[0,-.257,.028],[0,-.074,.085],[0,.036,.079],[0,.156,.075]],.008]);
  for(const d of sides)for(let i=0;i<3;i++){
    const y=i*.079-.172;
    thread(g,pine,[[[0,y,.08],[d*.072,y+.041,.078],[d*.133,y+.078,.061]],.007]);
  }
}
function sling(g){
  for(const d of sides){
    const x=d*.209;
    torus(g,brass,[[x,.17,0],.061,.017]);
    box(g,cobalt,[[x,.07,0],[.081,.118,.043],.013]);
    disk(g,flax,[x,.087,.019,.018,.021]);
  }
  const points=[[-.27,.067],[-.119,-.018],[.128,-.018],[.27,.067],[.238,-.144],[.146,-.211],[0,-.237],[-.157,-.213],[-.254,-.127]];
  prism(g,cobalt,[points,.112,[0,0,-.056]]);
  for(const d of sides){
    const z=d*.06;
    thread(g,flax,[[[-.26,.051,z],[-.141,-.016,z],[.037,-.037,z],[.136,-.019,z],[.249,.037,z]],.017]);
    for(let j=-3;j<=3;j++)box(g,milk,[[j*.062,-.149+.031*j*j/5,z],[.037,.01,.01]]);
  }
}
function bottle(g,c){
  blob(g,lens,[[0,-.062,0],[.212,.22,.183],null,20]);
  blob(g,c,[[0,-.099,0],[.194,.142,.154]]);
  drum(g,flax,[[0,.177,0],.107,.112,.158]);
  drum(g,oak,[[0,.255,0],.119,.119,.074]);
  torus(g,brass,[[0,.113,0],.113,.019,flat]);
}
function plume(g,c){
  for(let i=-4;i<=4;i++)for(const d of sides){
    const r=.066+.033*Math.sqrt(16-i*i);
    blob(g,d<0?milk:c,[[i*.065,d*r*.51,0],[.041,r*.679,.032],[0,0,-d*.616]]);
  }
  rod(g,honey,[[-.437,0,.029],[.307,0,.029],.021]);
}
function grain(g,c){
  disk(g,honey,[0,0,0,.302,.057]);torus(g,brass,[[0,0,.044],.29,.018]);
  for(let j=0;j<24;j++){
    const a=2.4*j,t=.235*Math.sqrt(j/24);
    blob(g,[c,flax,milk][j%3],[[Math.cos(a)*t,Math.sin(a)*t,.096-.23*t],[.057,.067,.057],null,7]);
  }
}
function roll(g,c){
  sheet(g,milk,[.584,.451,.064]);
  for(const d of sides)shaft(g,flax,[0,d*.219,0,.657,.084]);
  box(g,c,[[0,0,0],[.115,.606,.172],.025]);print(g,berry,[0,0,.106,.104]);
}
function net(g,c){
  frame(g,honey,[.606,.434]);
  for(let i=-2;i<=2;i++){
    rod(g,c,[[-.298,i*.071,0],[.298,i*.071,0],.014]);
    rod(g,c,[[i*.101,-.206,.012],[i*.101,.206,.012],.014]);
  }
}
function strips(g,c){
  for(const d of sides){
    box(g,d<0?c:flax,[[0,d*.084,d*.021],[.789,.163,.034],.014,[0,0,-d*.19]]);
    rod(g,d<0?milk:c,[[-.317,d*.147,.051],[.044,d*.074,.049],.018]);
  }
}
function pin(g,c){
  torus(g,brass,[[.209,0,0],.109,.025,[0,0,-1.571],Math.PI]);
  for(const d of sides)rod(g,steel,[[-.31,.107*d,0],[.219,.107*d,0],.025]);
  box(g,c,[[-.246,0,0],[.167,.274,.103],.052]);
}
function sash(g,c){
  box(g,c,[[0,0,0],[.736,.406,.118],.052]);
  for(const d of sides)box(g,flax,[[0,d*.154,.063],[.662,.025,.021]]);
  star(g,brass,[[0,0,.067],.116]);
}
function chalk(g,c){
  rod(g,milk,[[-.378,0,0],[.378,0,0],.109,16]);
  rod(g,c,[[.129,0,0],[.296,0,0],.112,16]);
}
function brush(g,c){
  rod(g,oak,[[-.401,0,0],[.103,0,0],.073]);
  box(g,brass,[[.102,0,0],[.128,.283,.139],.027]);
  for(let i=-4;i<=4;i++)rod(g,i%2?flax:c,[[.159,.023*i,0],[.374,.047*i,0],.031]);
}
function weight(g,c){
  torus(g,brass,[[0,.199,0],.088,.034]);
  drum(g,milk,[[0,-.059,0],.081,.207,.384,13]);
  torus(g,c,[[0,-.159,0],.178,.028,flat]);
}
function measure(g,c,n){g.scale.setScalar(.319);ruler(g,c,[n,2.667,.703])}
function wing(g,c){g.scale.setScalar(.29);wings(g,[1.15,c])}
function film(g,c){
  box(g,lens,[[0,0,0],[.714,.445,.06],.024]);
  for(const side of sides)rod(g,c,[[-.32,.204*side,0],[.32,.204*side,0],.031]);
  rod(g,milk,[[-.24,-.106,.044],[-.092,.126,.044],.02]);
}
function note(g,c){
  box(g,flax,[[0,0,0],[.813,.474,.069],.028]);
  prism(g,milk,[[[-.398,.213],[0,-.068],[.398,.213]],.021,[0,0,.034]]);
  print(g,c,[0,-.046,.074,.095]);
}
export const materials={spindle,cord,spool,clamp,rim,tube,cup,bottle,plume,grain,roll,net,strips,
  pin,sash,chalk,brush,weight,measure,wing,film,note,seal:(g,c)=>print(g,c,[0,0,0,.259]),
  mask:(g,c)=>frame(g,c,[.642,.406]),bladder,sling,wire:g=>cord(g,steel),line:g=>spool(g,berry)};
