import {blob,box,brass,drum,front,honey,ink,jade,milk,oak,prism,radial,red,rod,sides,sky,star,tau,thread,torus} from '../../../lantern100/view/craft.js';
import {berry,cobalt,disk,flax,hoop,lens,pine,print,rivet,shaft,sheet,wings} from './tool-parts.mjs';

function ticket(g){
  sheet(g,flax,[2.743,1.135,.117]);
  for(const d of sides){
    const x=d*.689;
    box(g,d<0?pine:berry,[[x,0,.062],[1.192,.903,.035],.011]);
    star(g,brass,[[x,0,.096],.363,5]);
    torus(g,milk,[[x,0,.123],.398,.018]);
    disk(g,ink,[d*.094,.031,-.042,.129,.034]);
    box(g,cobalt,[[0,.486*d,0],[.322,.247,.276],.061]);
    rivet(g,[0,d*.486,.141]);
  }
}
function calibrator(g){
  disk(g,cobalt,[0,0,0,.769,.241]);hoop(g,brass,[0,.789]);
  disk(g,milk,[0,0,.16,.627,.087]);torus(g,jade,[[0,0,.214],.433,.068]);
  radial(12,(x,y,a,i)=>{
    if(i!==1)box(g,i%2?berry:brass,[[x*.682,y*.682,.123],[.182,.079,.09],0,[0,0,a]]);
  });
  box(g,oak,[[0,0,.126],[.336,.33,.823],.038]);rivet(g,[0,0,.541],.095);
}
function sugar(g){
  shaft(g,honey,[0,0,0,3.19,.091]);
  rod(g,milk,[[-.962,0,0],[.837,0,0],.267,22]);
  for(const d of sides){
    const pts=Array.from({length:55},(_,i)=>{
      const angle=i*.56+Math.PI*d*.5;
      return [-.927+.0315*i,Math.cos(angle)*.296,Math.sin(angle)*.296];
    });
    thread(g,d===1?berry:flax,[pts,.071,83]);
    rod(g,brass,[[d*.92,0,0],[d*.818,0,0],.37,20]);
  }
  box(g,oak,[[1.44,0,0],[.61,.29,.131],.051]);
}
function bubbles(g){
  shaft(g,berry,[-.914,0,0,1.223]);hoop(g,honey,[.489,.759]);hoop(g,jade,[.489,.591]);
  disk(g,lens,[.489,0,0,.598,.058]);
  for(const [x,y,r] of [[.294,.209,.193],[.559,.37,.086],[.77,-.213,.071]]){
    blob(g,sky,[[x,y,.099],[r,r,r*.38]]);star(g,milk,[[x-.019,y+.022,.062+r*.68],r*.62]);
  }
  torus(g,brass,[[-1.629,0,0],.149,.052]);
}
function testWing(g){
  wings(g,[.576,brass]);
  for(const d of sides)box(g,berry,[[-1.024,.585*d,.286],[.217,.387,.116],.033,[d*.37,0,.365*d]]);
}
function hook(g){
  shaft(g,pine,[-.808,-.116,0,1.573,.175]);
  thread(g,brass,[[[-.084,-.12,0],[.911,-.122,0],[1.365,-.03,0],[1.484,.42,0],[1.19,.626,0],[.951,.395,0]],.093,28]);
  disk(g,berry,[1.208,.298,-.118,.294,.059]);
  box(g,flax,[[1.18,.184,-.182],[.502,.709,.044],.016,[0,0,-.216]]);
  star(g,cobalt,[[1.14,.124,-.223],.13,5]);
}
function paperPlane(g){
  wings(g,[-.522,berry]);
  for(const d of sides){
    rod(g,brass,[[-.568,0,.235],[-.815,d*.543,.329],.037]);
    box(g,cobalt,[[-.78,d*.529,.379],[.384,.089,.062],.019,[0,0,d*.179]]);
  }
}
function belt(g){
  for(const d of sides){
    box(g,d>0?cobalt:berry,[[0,d*.239,0],[2.964,.37,.097],.043]);
    for(let i=0;i<9;i++)disk(g,flax,[-1.278+.31*i,d*.24,.059,.041,.024]);
    for(const x of [-1.368,1.368])box(g,brass,[[x,.239*d,0],[.143,.397,.176],.037]);
  }
  for(const x of [-.31,.31])box(g,honey,[[x,0,0],[.096,.986,.224],.036]);
  for(const y of [-.443,0,.443])box(g,brass,[[0,y,0],[.696,.087,.221],.03]);
  rivet(g,[0,0,.122]);
}
function transfer(g){
  sheet(g,flax,[2.477,1.443,.078]);
  for(const d of sides){
    torus(g,ink,[[.546*d,0,.071],.481,.032]);
    disk(g,ink,[.63*d,.158*d,0,.079,.154]);
    disk(g,berry,[.506*d,-.186*d,0,.058,.154]);
  }
  rod(g,ink,[[-1.462,-.518,.179],[-1.064,.435,.179],.065]);
  rod(g,red,[[-1.172,.178,.18],[-1.11,.325,.179],.073]);
}
function wheel(g){
  hoop(g,berry,[0,.827,.074]);hoop(g,honey,[0,.661,.042]);
  radial(8,(x,y,a,i)=>{
    rod(g,cobalt,[[0,0,0],[.826*x,.826*y,0],.031]);
    disk(g,brass,[.826*x,.826*y,0,.071,.122]);
    if(i%4===0)box(g,i?cobalt:berry,[[.823*x,-.138,.11],[.314,.306,.244],.073]);
  });
  disk(g,brass,[0,0,0,.174,.325]);star(g,milk,[[0,0,.172],.117,5]);
  shaft(g,oak,[.23,0,-.22,.697,.067]);
}
export const fairTools=[ticket,calibrator,sugar,bubbles,testWing,hook,paperPlane,belt,transfer,wheel];
