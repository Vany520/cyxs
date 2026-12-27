import {blob,bloom,box,brass,drum,flat,front,honey,jade,milk,oak,prism,radial,red,rod,sides,sky,star,thread,torus} from '../../lantern100/view/craft.js';
import {midnight,teal,symbol} from './lettercraft.mjs';

const disc=(g,c,r)=>drum(g,c,[[0,0,0],r,r,.131,24,front]);
function buoy(g,h){
  drum(g,red,[[0,0,0],.082,.234,.472,16]);
  for(const d of sides)torus(h,milk,[[0,d*.079,0],.166-d*.024,.034,flat]);
  torus(g,brass,[[0,.261,0],.079,.032]);
}
function crab(g,h){
  blob(g,red,[[0,0,0],[.231,.16,.14]]);
  for(const d of sides){
    blob(g,milk,[[d*.107,.121,.086],[.053,.061,.046]]);
    rod(h,red,[[d*.161,-.021,0],[d*.293,.092,0],.038]);
    for(const j of sides)blob(h,red,[[d*.286+j*.047,.157,0],[.041,.105,.069],[0,0,-j*.423]]);
  }
}
function bottle(g,h){
  blob(g,sky,[[0,-.066,0],[.231,.237,.2]]);drum(g,teal,[[0,.167,0],.106,.126,.216,14]);
  drum(h,honey,[[0,.296,0],.083,.081,.077,12]);torus(h,milk,[[0,-.071,.184],.096,.018]);
}
function pool(g,h){
  disc(g,sky,.292);torus(g,honey,[[0,0,0],.302,.055]);
  for(const d of sides)torus(h,milk,[[d*.087,0,.078],.13,.016]);
  star(h,red,[[.144,.145,.103],.09,5]);
}
function castle(g,h){
  drum(g,honey,[[0,-.066,0],.174,.279,.408,12]);
  for(const d of sides)box(g,brass,[[d*.16,.133,0],[.094,.131,.134],.018]);
  rod(h,oak,[[0,.067,0],[0,.346,0],.022]);prism(h,red,[[[0,0],[.216,-.077],[0,-.122]],.038,[0,.336,0]]);
  box(g,oak,[[0,-.174,.223],[.142,.207,.039],.018]);
}
function feather(g,h){
  box(g,teal,[[0,0,0],[.336,.676,.083],.04]);
  symbol(h,'leaf',[0,.046,.083,.237,milk]);rod(h,brass,[[-.183,-.271,.13],[.101,.204,.13],.019]);
}
function spool(g,h,id){
  const c=id===27?oak:id===33?red:teal;
  disc(g,c,.261);torus(g,brass,[[0,0,.06],.282,.039]);
  for(const r of [.087,.147,.207])torus(h,id===33?milk:honey,[[0,0,.086],r,.03]);
  if(id===45)for(const d of sides)torus(h,red,[[d*.099,.031,.156],.094,.036]);
  else blob(h,id===27?red:sky,[[.146,.174,.11],[.076,.065,.056]]);
}
function skiff(g,h){
  prism(g,teal,[[[-.372,.074],[.378,.074],[.243,-.175],[-.236,-.175]],.182,[0,0,-.094]]);
  for(let j=0;j<6;j++)blob(h,brass,[[(j-2.5)*.105,.102,.08],[.043,.071,.043]]);
  for(const d of sides)rod(h,oak,[[d*.34,-.198,.121],[-d*.081,.221,.122],.021]);
}
function conch(g,h){
  for(let i=0;i<3;i++)blob(g,i%2?milk:0xf3ac8e,[[(i-1)*.166,0,0],[.169,.147+i*.059,.129]]);
  torus(h,brass,[[.136,0,.119],.157,.029]);torus(h,red,[[.117,0,.137],.077,.021]);
}
function arm(g,h,id){
  rod(g,oak,[[0,-.329,0],[0,.23,0],.047]);blob(g,brass,[[0,0,.065],[.084,.084,.083]]);
  rod(h,teal,[[-.318,.048,.079],[.318,.048,.079],.039]);
  for(const d of sides){
    const x=d*.241;rod(h,milk,[[x,.045,.079],[x,-.189,.079],.016]);
    if(id===30)drum(h,honey,[[x,-.183,.082],.122,.049,.119,12]);
    else box(h,d<0?red:sky,[[x,-.163,.079],[.191,.153,.107],.035]);
  }
}
function ticket(g,h){
  for(const d of sides){
    box(g,d>0?teal:red,[[d*.087,0,0],[.263,.552,.086],.031,[0,0,-d*.318]]);
    star(h,brass,[[.123*d,.121,.058],.108,5]);
  }
  box(g,brass,[[0,-.103,.064],[.388,.085,.117],.026]);
}
function carousel(g,h){
  rod(g,brass,[[0,-.261,0],[0,.331,0],.043]);drum(g,red,[[0,.217,0],.069,.34,.145,12]);
  drum(g,teal,[[0,-.232,0],.327,.298,.085,16]);
  blob(h,milk,[[0,-.038,.083],[.182,.105,.082]]);blob(h,milk,[[.141,.053,.077],[.117,.087,.064]]);
  for(const d of sides)rod(h,oak,[[d*.102,-.036,.081],[d*.157,-.184,.086],.029]);
}
function bubble(g,h){
  disc(g,sky,.278);torus(g,teal,[[0,0,0],.292,.029]);rod(g,brass,[[.124,-.133,0],[.328,-.343,0],.045]);
  star(h,milk,[[-.113,.096,.081],.107]);torus(h,milk,[[.092,-.042,.077],.084,.015]);
}
function glider(g,h,id){
  if(id===35)for(let i=0;i<4;i++)torus(g,brass,[[0,-.263+i*.075,0],.087,.023,flat]);
  blob(g,red,[[0,0,0],[.075,.168,.1]]);
  for(const d of sides){
    const y=id===35?.152:.289;
    prism(h,d===1?milk:sky,[[[0,y],[.363*d,id===35?.278:-.132],[d*.173,-.084],[0,-.081]],.091,[0,0,0]]);
  }
}
function seal(g,h){
  box(g,milk,[[0,0,0],[.662,.449,.108],.034]);
  for(const d of sides)rod(g,honey,[[d*.31,.193,.083],[0,-.031,.083],.027]);
  torus(h,red,[[0,0,.098],.129,.035]);star(h,red,[[0,0,.098],.076,5]);
}
function float(g,h){
  box(g,teal,[[0,-.159,0],[.633,.136,.254],.04]);
  for(const d of sides)drum(g,brass,[[d*.198,-.253,.149],.082,.082,.059,14,front]);
  blob(h,red,[[0,.056,.034],[.227,.201,.184]]);
  for(const d of sides)symbol(h,'leaf',[d*.081,.232,.046,.096,jade]);
}
function wheel(g,h){
  disc(g,midnight,.291);torus(g,brass,[[0,0,.04],.281,.027]);
  radial(6,(...point)=>{
    const [x,y,,i]=point;
    rod(h,honey,[[0,0,.082],[.271*x,.271*y,.082],.015]);
    box(h,i%2?red:sky,[[.27*x,.27*y,.088],[.112,.107,.097],.026]);
  });star(h,brass,[[0,0,.119],.095,6]);
}
function hanger(g,h){
  torus(g,brass,[[0,.217,0],.081,.027]);
  for(const d of sides)rod(g,oak,[[0,.149,0],[d*.339,-.047,0],.031]);
  rod(g,oak,[[-.34,-.06,0],[.34,-.06,0],.036]);box(h,red,[[0,-.127,.041],[.331,.353,.087],.027]);
}
function sleeve(g,h){
  drum(g,teal,[[0,0,0],.191,.092,.577,16,[0,0,1.28]]);
  torus(h,milk,[[-.279,.08,0],.191,.037,[0,1.161,0]]);star(h,brass,[[.038,0,.166],.082]);
}
function clips(g,h){
  for(const d of sides){
    box(d<0?g:h,d<0?red:teal,[[d*.094,0,0],[.152,.618,.139],.024,[0,0,d*.337]]);
    box(d<0?g:h,honey,[[d*.128,-.184,.019],[.182,.141,.157],.017]);
  }
  disc(g,brass,.077);
}
function picture(g,h){
  box(g,oak,[[0,0,0],[.683,.508,.117],.041]);box(g,sky,[[0,0,.063],[.574,.409,.043],.017]);
  prism(g,red,[[[-.23,-.159],[.08,.012],[.239,-.159]],.043,[0,0,.085]]);
  for(const d of sides)blob(h,milk,[[d*.067,.097,.119],[.082,.059,.041]]);
}
function shark(g,h){
  blob(g,sky,[[0,0,0],[.309,.182,.157]]);blob(g,milk,[[.033,-.079,.028],[.227,.117,.143]]);
  blob(g,midnight,[[.155,.037,.14],[.032,.041,.029]]);
  prism(h,teal,[[[-.135,.128],[-.114,.317],[.071,.135]],.073,[0,0,0]]);
  prism(h,teal,[[[-.373,-.166],[-.213,0],[-.372,.169],[-.342,0]],.052,[0,0,0]]);
}
function tent(g,h){
  prism(g,milk,[[[-.337,-.192],[0,.282],[.337,-.192]],.192,[0,0,-.091]]);
  prism(h,teal,[[[-.153,-.191],[0,.088],[.148,-.191]],.04,[0,0,.107]]);
  for(const d of sides)rod(g,red,[[0,.309,.097],[d*.354,-.231,.097],.034]);
}
function basket(g,h){
  drum(g,honey,[[0,-.117,0],.276,.193,.267,14]);torus(g,oak,[[0,.197,0],.083,.03]);
  thread(g,teal,[[[-.262,.01,0],[0,.236,0],[.262,.008,0]],.024]);bloom(h,red,[0,.061,.127,.142,-.343]);
}
function sundial(g,h){
  disc(g,honey,.278);torus(g,red,[[0,0,.068],.268,.034]);
  radial(12,(u,v)=>rod(g,milk,[[u*.184,v*.184,.086],[u*.233,v*.233,.086],.015]));
  rod(h,midnight,[[0,0,.098],[.121,.184,.098],.019]);symbol(h,'sun',[-.102,.098,.098,.079,brass]);
}
function caseLight(g,h){
  box(g,teal,[[0,0,0],[.51,.478,.234],.057]);
  for(const d of sides)box(g,honey,[[d*.281,-.043,0],[.128,.295,.192],.044]);
  drum(g,midnight,[[0,0,.116],.168,.168,.058,22,front]);torus(h,brass,[[0,0,.184],.132,.032]);
}
export const travelForms={21:buoy,22:crab,23:bottle,24:pool,25:castle,26:feather,27:spool,28:skiff,29:conch,30:arm,
  31:ticket,32:carousel,33:spool,34:bubble,35:glider,36:seal,37:glider,38:arm,39:float,40:wheel,
  41:hanger,42:sleeve,43:clips,44:picture,45:spool,46:shark,47:tent,48:basket,49:sundial,50:caseLight};
