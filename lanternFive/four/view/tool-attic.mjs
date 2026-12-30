import {box,brass,drum,front,group,honey,ink,jade,milk,oak,prism,red,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {moon} from '../../levels/004-front.mjs';
import {berry,cobalt,disk,flax,frame,hoop,lens,pine,print,rivet,ruler,shaft,sheet,shuttle,steel} from './tool-parts.mjs';

function chalk(g){
  box(g,honey,[[.065,-.04,-.079],[2.14,1.46,.075],.033,[.015,.02,-.083]]);
  sheet(g,0xfff0bf,[2.28,1.58,.29]);
  for(let i=0;i<5;i++)box(g,0xb38556,[[-.321,.409-i*.187,.047],[1.126-i*.062,.022,.014]]);
  box(g,berry,[[.623,0,0],[.295,1.61,.249],.03]);
  for(const x of [.53,.713])box(g,brass,[[x,0,.128],[.024,1.61,.012]]);
  const pen=group(g,'短粉笔',[-.38,.05,.23]);pen.rotation.z=.549;
  shaft(pen,0xfffdf3,[0,0,0,1.603,.136]);
  rod(pen,pine,[[.041,0,0],[.443,0,0],.139,20]);star(pen,brass,[[.22,.01,.142],.09,5]);
  print(g,berry,[.62,-.269,.183,.26]);
  for(const d of sides)box(g,oak,[[-.237,d*.272,-.165],[1.12+d*.318,.087,.028],.013]);
}
function carbon(g){
  sheet(g,milk,[2.94,.902,.19]);
  for(const d of sides){
    const k=group(g,'跟印',[.32*d,0,d*.063]);k.rotation.z=d*.29;
    box(k,d>0?ink:cobalt,[[.16,0,0],[.511,.318,.048],.019]);
    box(k,d>0?ink:cobalt,[[-.259,0,0],[.182,.269,.052],.023]);
  }
  box(g,cobalt,[[-1.11,0,0],[.416,.936,.103],.037]);rivet(g,[-1.11,.022,.065],.11);
  for(let i=0;i<5;i++)disk(g,ink,[.95+.117*(i%3),Math.sin(i*21)*.264,.071,.037,.049]);
}
function crescent(g){
  frame(g,pine,[2.1,1.47]);box(g,lens,[[0,0,0],[2.04,1.412,.06]]);
  prism(g,brass,[moon(1,.51),.074,[0,0,.035]]);
  for(const d of sides){
    box(g,honey,[[d*.943,0,0],[.275,.392,.202],.035]);rivet(g,[d*.943,0,.104]);
    star(g,berry,[[d*.651,d*.461,-.104],.103]);
  }
  torus(g,milk,[[0,0,-.06],.588,.027]);
}
function pin(g){
  shaft(g,pine,[0,.609,0,2.66,.111]);
  thread(g,berry,[[[-1.19,.61,0],[-.99,-.052,0],[-.182,-.742,0],[.381,-.383,0]],.029,25]);
  const k=group(g,'别针',[.377,-.31,0]);k.rotation.z=.89;
  torus(k,brass,[[0,0,0],.117,.042]);
  rod(k,brass,[[-.113,0,0],[-.093,-1.136,0],.039]);
  rod(k,steel,[[.118,0,0],[-.035,-1.187,0],.029]);
  box(k,brass,[[-.071,-1.063,0],[.168,.316,.124],.055]);
  for(const x of [-.3,0,.3])disk(g,flax,[x,.61,.097,.067,.041]);
}
function rolling(g){
  sheet(g,milk,[3,1.09,.129]);
  for(const x of [-1.2,-.132,.97]){
    prism(g,cobalt,[moon(1,.311),.027,[x,0,.053]]);
    disk(g,oak,[x,.416,-.041,.055,.043]);
  }
  const inkRoll=group(g,'沾墨铜轮',[.474,0,.32]);
  drum(inkRoll,cobalt,[[0,0,0],.253,.253,1.048,28]);
  for(const d of sides)drum(inkRoll,brass,[[0,d*.551,0],.277,.277,.111,22]);
  box(g,oak,[[.469,0,.639],[.067,1.45,.131],.031]);
}
function listen(g){
  ruler(g,honey,[9,3.002]);
  thread(g,berry,[[[-1.33,-.112,.19],[-.72,-.45,.26],[.853,-.395,.245],[1.32,.062,.181]],.036]);
  for(const x of [-.66,0,.66])torus(g,berry,[[x,-.434,.195],.097,.049]);
  box(g,pine,[[1.44,0,0],[.254,.71,.33],.076]);disk(g,brass,[1.44,0,.169,.085]);
}
function clamp(g,moonPad=false){
  const face=moonPad?cobalt:pine;
  for(const d of sides){
    const k=group(g,'夹臂',[0,d*.167,0]);k.rotation.z=-d*.102;
    box(k,moonPad?brass:honey,[[0,0,0],[2.617,.197,.379],.051]);
    box(k,face,[[-.825,0,0],[1.057,.232,.413],.053]);
    box(k,face,[[1.041,-d*.045,0],[.512,.081,.422],.023]);
    rivet(k,[-1.05,0,.214]);
  }
  hoop(g,oak,[.017,.205]);rivet(g,[.017,0,.194],.12);
  if(moonPad)prism(g,brass,[moon(1,.522),.071,[.932,0,.252]]);
  else box(g,0xda6936,[[1.115,0,0],[.642,.602,.518],.095]);
  star(g,milk,[[.915,0,-.309],.138]);
}
function shade(g){
  frame(g,brass,[2.43,1.341]);
  for(const d of sides){
    box(g,ink,[[d*.606,0,0],[1.028,1.299,.094],.029]);
    box(g,pine,[[d*1.016,0,0],[.139,1.38,.167]]);
    star(g,brass,[[d*.54,.31,d*.061],.129]);
  }
  box(g,red,[[0,-.689,0],[.428,.238,.224],.055]);rivet(g,[0,-.689,.115]);
}
export const atticTools=[chalk,g=>shuttle(g,12,cobalt),carbon,crescent,pin,rolling,listen,clamp,shade,g=>clamp(g,true)];
