import {box,brass,drum,front,honey,milk,oak,prism,rod,sides,star,thread,torus} from '../../../lantern100/view/craft.js';
import {moon} from '../../levels/004-front.mjs';
import {disk,flax,pine,berry,sheet} from './tool-parts.mjs';

function steps(g,c){
  for(const d of sides){
    box(g,c,[[d*.136,.079+d*.041,.042],[.167,.19,.017],.008,[0,0,-.158*d]]);
    box(g,c,[[d*.15,-.081+d*.041,.042],[.117,.069,.017],.006]);
  }
}
function waves(g,c){
  for(let j=-1;j<=1;j++){
    const path=Array.from({length:9},(_,i)=>[(i-4)*.081,j*.112+.042*Math.sin(i*1.57),.041]);
    thread(g,c,[path,.014,26]);
  }
}
function lines(g,c){
  for(const d of sides){
    box(g,c,[[0,d*.078,.038],[.581,.028,.014]]);
    box(g,oak,[[d*.211,0,.034],[.024,.341,.014]]);
  }
}
function sound(g,c){
  for(let i=-4;i<=4;i++){
    const y=.048+.125*Math.abs(Math.sin(i*1.7));
    rod(g,c,[[i*.063,-y,.045],[i*.063,y,.045],.017]);
  }
}
function route(g,c){
  const path=[[-.28,.123,.043],[.078,.132,.043],[-.047,-.019,.043],[.227,-.134,.043]];
  for(let i=1;i<path.length;i++)rod(g,c,[path[i-1],path[i],.023]);
  for(const point of path)disk(g,c,[...point,.044,.027]);
}
function paired(g,c,pin){
  for(const d of sides){
    if(!pin){star(g,c,[[d*.16,d*.051,.039],.101,5]);continue}
    disk(g,brass,[d*.169,0,.044,.088,.049]);
    disk(g,pine,[d*.169,0,.079,.042,.026]);
  }
}
function grid(g,c,n){
  for(let i=0;i<n;i++){
    const x=(i/(n-1)-.5)*.522,y=Math.sin(i*3.95)*.064;
    disk(g,c,[x,y,.043,.053,.02]);torus(g,honey,[[x,y,.053],.052,.014]);
  }
}
function memo(g,c){
  for(let i=-1;i<=1;i++)box(g,c,[[-.064,.09*i,.041],[i?.335:.486,.019,.016]]);
  disk(g,berry,[.224,-.086,.047,.074,.034]);star(g,brass,[[.224,-.086,.067],.044]);
}
function stamp(g,c){
  for(const d of sides)box(g,c,[[0,d*.164,.041],[.731,.034,.014]]);
  for(let i=-2;i<=2;i++)disk(g,c,[.131,i*.052,.043,.013,.018]);
  star(g,c,[[-.102,0,.039],.127]);
}
function worn(g,c){
  for(const r of [.127,.184])torus(g,c,[[0,0,.043],r,.017,null,5.45]);
  box(g,oak,[[.182,-.043,.045],[.06,.019,.019],0,[0,0,.615]]);
}
function crook(g,c){
  rod(g,c,[[-.304,.042,.048],[-.081,.042,.048],.024]);
  rod(g,c,[[.089,.152,.048],[.089,-.062,.048],.024]);
  torus(g,c,[[.178,-.062,.048],.089,.024,[0,0,Math.PI],Math.PI]);
}
function bell(g,c){
  prism(g,c,[[[-.178,-.079],[-.122,.019],[-.113,.114],[0,.176],[.116,.114],[.122,.019],[.178,-.079]],.032,[0,0,.032]]);
  disk(g,brass,[0,-.12,.051,.044,.03]);
}
function crescent(g,c){prism(g,c,[moon(1,.184),.03,[0,0,.041]])}
function frame(g,c){
  for(const d of sides){
    box(g,c,[[0,d*.172,.041],[.594,.04,.022]]);
    box(g,c,[[d*.28,0,.041],[.043,.344,.022]]);
  }
}
const marks={memo,steps,waves,lines,sound,route,stamp,worn,crook,bell,crescent,frame,
  stars:(g,c)=>paired(g,c,false),pins:(g,c)=>paired(g,c,true)};
export function imprint(g,c,pattern){
  sheet(g,milk,[.839,.551,.096]);
  if(pattern.startsWith('holes'))return grid(g,c,Number(pattern.at(-1)));
  marks[pattern](g,c);
}
export function onBack(g,n,chapter){
  const mark=drum(g,n%2?berry:pine,[[.236,-.098,-.042],.084,.084,.022,18,front]);
  mark.name='藏书印';star(g,flax,[[.236,-.098,-.068],.055,chapter+4]);
  for(let i=0;i<=n;i++)box(g,oak,[[-.241+.073*i,.094,-.036],[.024,.094,.015]]);
}
