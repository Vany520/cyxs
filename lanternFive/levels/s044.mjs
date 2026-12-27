import {blob,box,brass,drum,front,honey,milk,oak,prism,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,handle,moving,navy,setPiece} from './studio.mjs';
import {cobalt,denim,linen,pole,poppy,sheet} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function cloth(g){
  for(const d of sides)pole(g,[1.113*d,-.146,2.967]);
  rod(g,honey,[[-1.266,2.715,-.146],[1.265,2.715,-.146],.079]);
  const curtain=handle(g,'lift shade',[0,2.626,-.133]);
  const white=sheet(curtain,[0,0,0,2.209,2.327,linen,cobalt]);
  const ring=handle(g,'hook',[.927,2.174,.193]);torus(ring,brass,[[0,0,0],.229,.074]);
  const roll=transfer(.66);
  return (s,f)=>{
    white.wind(f.time);curtain.scale.y=roll(s.done?1:s.cloth?.27:1,f);
    curtain.rotation.x=s.done?-1.186:0;ring.position.y=s.cloth===2?2.645:2.152;
  };
}
function choice(g,side){
  const stars=sides.map(d=>{
    const h=handle(g,d<0?'portrait':'view',[d*.451,.776,.813]);
    box(h,d<0?poppy:cobalt,[[0,0,0],[.647,.537,.177],.068]);
    if(d<0)star(h,brass,[[0,0,.101],.202,5]);
    else prism(h,linen,[[[-.221,-.138],[-.021,.137],[.198,-.138]],.039,[0,0,.104]]);
    return h;
  });
  return s=>stars.forEach((n,i)=>{n.visible=s.focus;n.position.z=s[side]===i+1?.934:.811});
}
function frame(g){
  bench(g,[2.197,.679,1.49]);
  const view=handle(g,'slide',[0,1.678,0]);
  for(const d of sides){
    box(view,oak,[[d*.836,0,0],[.161,1.567,.197],.035]);
    box(view,honey,[[0,d*.709,0],[1.756,.137,.193],.048]);
    rod(view,brass,[[d*.757,.026,0],[d*.512,.026,0],.032]);
  }
  const star=choice(g,'left');
  return s=>{view.rotation.z=s.slide?0:-.287;view.position.x=s.slide?0:-.304;star(s)};
}
function mirror(g){
  pole(g,[0,0,2.277]);
  const reflector=handle(g,'angle',[0,1.766,0]);
  drum(reflector,0xc1e5ec,[[0,0,0],.917,.917,.168,24,front]);
  torus(reflector,cobalt,[[0,0,.088],.942,.083]);
  for(let j=0;j<3;j++)rod(reflector,milk,[[-.594+j*.381,-.321,.099],[-.183+j*.38,.367,.099],.061]);
  const star=choice(g,'right');
  return s=>{reflector.rotation.y=[.245,-.168,-.871][s.angle];star(s)};
}
function photo(g){
  const print=moving(g,'今天下午的屋顶',[0,1.741,.977]);
  box(print,milk,[[0,0,0],[2.373,1.844,.072],.053]);
  box(print,denim,[[0,.084,.042],[2.159,1.431,.038],.041]);
  for(const d of sides){
    prism(print,poppy,[[[-.723,0],[0,.517],[.723,0]],.057,[.392*d,-.636,.076]]);
    blob(print,linen,[[d*.651,.403,.127],[.299,.103,.051]]);
  }
  const shadow=moving(print,'两道剪影');
  for(const d of sides){
    const x=.328*d,y=d<0?.066:-.066;
    blob(shadow,navy,[[x,.083+y,.152],[.323,.298,.091]]);
    for(const k of sides)blob(shadow,navy,[[x+k*.187,.299+y,.177],[.098,.179,.064],[0,0,-k*.417]]);
    blob(shadow,navy,[[x,-.362,.151],[.271,.276,.061]]);
  }
  return s=>{print.visible=s.printed;shadow.visible=s.people};
}
function shutter(g){
  for(const x of [-.841,.841,0])rod(g,oak,[[x,0,x?.534:-.789],[0,1.398,0],.084]);
  box(g,honey,[[0,1.833,0],[2.057,1.304,1.082],.105]);
  const lens=handle(g,'focus',[0,1.801,.528]);
  drum(lens,navy,[[0,0,.122],.511,.556,.342,24,front]);
  for(const r of [.369,.524])torus(lens,brass,[[0,0,.295],r,.041]);
  blob(lens,cobalt,[[0,0,.319],[.328,.329,.088]]);blob(lens,milk,[[-.119,.138,.396],[.064,.064,.034]]);
  const button=handle(g,'print',[.668,2.526,.039]);drum(button,poppy,[[0,0,0],.202,.217,.187,16]);
  const show=photo(g);
  return s=>{lens.rotation.z=s.focus?.638:0;button.position.y=s.printed?2.447:2.524;show(s)};
}
function set(g){
  const backdrop=sheet(g,[0,4.468,-4.949,5.134,3.727,linen,poppy]);
  rod(g,oak,[[-3.276,4.461,-4.948],[3.326,4.461,-4.948],.064]);
  return (s,f)=>{backdrop.wind(f.time);backdrop.cloth.scale.y=s.cloth===2?.227:1};
}
export const build=({level})=>setPiece(level,terrace,{parts:{sheet:cloth,frame,mirror,shutter},set});
