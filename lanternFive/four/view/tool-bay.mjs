import {blob,box,brass,drum,front,group,honey,ink,jade,milk,oak,prism,red,rod,sides,sky,star,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,frame,hoop,lens,pine,print,rivet,shaft,sheet,steel} from './tool-parts.mjs';

function salt(g){
  frame(g,cobalt,[2.53,1.08]);box(g,lens,[[0,0,0],[2.474,1.01,.076]]);
  for(const d of sides){
    shaft(g,d>0?milk:sky,[0,d*.207,.029,2.23,.109]);
    for(let i=0;i<6;i++)box(g,flax,[[-.843+i*.31,d*.216,.142],[.086,.081,.087],0,[0,.34,.46*i]]);
  }
  thread(g,oak,[[[-1.239,0,0],[-1.476,-.079,.114],[-1.481,.392,.14],[-1.221,.316,.041]],.047]);
}
function sieve(g){
  shaft(g,oak,[-.966,0,0,1.486,.137]);hoop(g,brass,[.453,.761,.098]);
  for(let i=-5;i<=5;i++){
    const y=i*.117,x=Math.sqrt(.478-y*y);
    box(g,pine,[[.45,y,0],[2*x,.023,.043]]);
    box(g,pine,[[.45+y,0,0],[.022,2*x,.043]]);
  }
  for(let i=0;i<19;i++){
    const a=i*1.175,r=.076+.145*(i%4);
    box(g,flax,[[.45+r*Math.sin(a),r*Math.cos(a),.079],[.107,.103,.075],.02,[0,0,i]]);
  }
}
function streamers(g){
  hoop(g,honey,[-.661,.559,.135]);
  for(const d of sides){
    const k=group(g,'帆穗',[-.211,.28*d,0]);
    const c=d>0?berry:cobalt;
    thread(k,c,[[[0,0,0],[.392,d*.165,.144],[.803,0,.084],[1.284,-d*.038,.044]],.057]);
    disk(k,brass,[.106,.049*d,0,.122,.241]);
    for(let i=-2;i<=2;i++)rod(k,c,[[1.213,0,0],[1.699,.069*i,.103],.04]);
    shaft(k,brass,[1.227,0,0,.277,.095]);
  }
}
function pan(g){
  frame(g,oak,[2.642,1.269]);
  for(let i=-3;i<=3;i++)box(g,honey,[[i*.35,0,-.056],[.277,1.131,.118],.021]);
  for(let i=-1;i<=1;i++){
    const x=.663*i;
    thread(g,jade,[[[x*.32,-.597,.062],[x*.4,-.19,.092],[x,.117,.095],[x*1.32,.536,.123]],.075]);
    for(const d of sides)blob(g,flax,[[x+.213*d,.133*d,.083],[.111,.086,.077]]);
  }
}
function square(g){
  frame(g,pine,[1.329,1.13]);
  for(const d of sides)box(g,brass,[[d*.534,-.437,.051],[.313,.261,.187],.038]);
  thread(g,honey,[[[-.645,.492,.191],[-1.397,.332,0],[-1.325,-.352,.01],[-.658,-.171,-.127]],.058,21]);
  thread(g,honey,[[[.643,-.122,0],[1.344,.279,.172],[1.496,-.173,.076],[.993,-.543,0]],.055,22]);
  for(const d of sides)disk(g,berry,[d*.63,.15,.085,.14,.05]);
}
function vane(g){
  shaft(g,honey,[-.486,0,0,2.377,.092]);
  prism(g,milk,[[[.22,.067],[.814,.709],[1.703,.579],[1.29,.14],[1.092,.139],[1.182,-.067],[.367,-.181]],.073,[0,0,.045]]);
  rod(g,jade,[[.237,-.141,.137],[1.557,.494,.137],.035]);
  for(let i=0;i<4;i++){
    const x=.661+i*.168;
    rod(g,cobalt,[[x,.07+.086*i,.135],[x+.051,.35+.069*i,.134],.027]);
  }
  box(g,cobalt,[[.711,-.193,0],[1.326,.092,.108],.04]);
}
function brush(g){
  shaft(g,oak,[-.58,0,0,1.796,.193]);
  box(g,honey,[[.391,0,0],[.61,.608,.349],.077]);
  for(let i=-5;i<=5;i++){
    const y=i*.064;
    rod(g,i%2?flax:brass,[[.651,y*.84,0],[1.493,y,.062],.073]);
    rod(g,pine,[[1.244+.045*(i%3),y,.065],[1.49,y,.063],.079]);
  }
  box(g,cobalt,[[.724,0,0],[.278,.706,.383],.057]);rivet(g,[.724,0,.198]);
}
function wax(g){
  sheet(g,cobalt,[2.28,1.497,.394]);
  prism(g,jade,[[[-1.13,-.677],[1.13,-.677],[0,.447]],.053,[0,0,.05]]);
  for(let i=-5;i<=5;i++)box(g,milk,[[i*.187,-.57,.114],[.109,.031,.017]]);
  box(g,flax,[[.467,0,0],[.139,1.534,.265],.033]);print(g,berry,[.457,-.194,.16,.207]);
  for(const d of sides)rod(g,brass,[[0,0,-.059],[d*1.084,.679,-.058],.03]);
}
function eartube(g){
  thread(g,pine,[[[-1.17,.389,0],[-1.228,-.386,.237],[-.69,-.657,.152],[-.219,.136,0],[.337,.163,-.119]],.111,25]);
  const shell=group(g,'双层贝圈',[.805,.117,0]);shell.rotation.y=-.18;
  drum(shell,cobalt,[[0,0,-.072],.613,.473,.307,28,front]);
  for(const r of [.293,.514])torus(shell,flax,[[0,0,.133],r,.057]);
  disk(shell,brass,[0,0,.107,.145]);star(shell,berry,[[0,0,.185],.101]);
  disk(g,berry,[-1.17,.411,.013,.221,.253]);torus(g,brass,[[-1.17,.411,.139],.174,.046]);
}
function opener(g){
  shaft(g,honey,[-.868,0,0,1.546,.216]);
  for(const x of [-1.27,-.458])rivet(g,[x,0,.213]);
  box(g,pine,[[-.112,0,0],[.242,.679,.361],.077]);
  const path=[[0,.236],[1.096,.236],[1.764,.035],[1.624,-.127],[.279,-.261],[0,-.261]];
  prism(g,steel,[path,.096,[0,0,-.048]]);rod(g,ink,[[.084,.012,.064],[1.324,.012,.064],.019]);
  box(g,cobalt,[[.897,-.07,-.079],[.497,.439,.057],.028,[0,0,.162]]);
  for(const y of [-.131,-.003])box(g,milk,[[.871,y,-.126],[.342,.028,.035]]);
}
export const bayTools=[salt,sieve,streamers,pan,square,vane,brush,wax,eartube,opener];
