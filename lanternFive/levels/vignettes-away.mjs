import {blob,bloom,box,brass,drum,flat,front,group,honey,ink,jade,milk,oak,prism,red,rod,sides,sky,star,thread,torus} from '../../lantern100/view/craft.js';

const ocean=0x137ca2,navy=0x1e3954,peach=0xffb28b,sand=0xf6ca7f;
const spring=part=>(_,f)=>{part.position.y=.15*f.kick};
const flutter=part=>(_,f)=>{part.rotation.z=Math.sin(f.time*3)*.055+f.kick*.15};
function plaque(g,c=milk){
  box(g,oak,[[0,.54,-.17],[1.54,1.13,.14],.06]);
  box(g,c,[[0,.54,-.083],[1.38,.967,.085],.034]);
  for(const x of [-.59,.59])blob(g,brass,[[x,.931,-.024],[.042,.042,.04]]);
}
function shell(g,[x,y,z],c){
  for(let i=-2;i<=2;i++)blob(g,c,[[x+i*.107,y+.113-.032*Math.abs(i),z],[.093,.251,.123],[0,0,-i*.34]]);
  torus(g,brass,[[x,y-.12,z+.028],.075,.036]);
}
function dish(g,a,b){
  drum(g,milk,[[0,.137,0],.801,.46,.253,28]);torus(g,ocean,[[0,.258,0],.782,.037,flat]);
  blob(a,sky,[[0,.271,0],[.733,.084,.73]]);
  torus(a,milk,[[-.16,.34,.07],.226,.023,flat]);shell(b,[.368,.473,-.09],peach);
  return (_,f)=>{a.scale.y=1+.04*Math.sin(f.time*4)+.22*f.kick};
}
function claws(g,a,b){
  blob(g,red,[[0,.32,0],[.494,.308,.392]]);
  for(const d of sides){
    const h=d<0?a:b;
    blob(g,milk,[[.19*d,.567,.127],[.118,.13,.11]]);blob(g,ink,[[.18*d,.59,.215],[.05,.06,.039]]);
    rod(h,red,[[d*.31,.299,0],[d*.625,.582,0],.084]);
    for(const j of sides)blob(h,red,[[d*.65+j*.127,.734,.014],[.088,.246,.139],[0,0,-j*.4]]);
  }
  return (_,f)=>{a.rotation.z=f.kick*.27;b.rotation.z=-a.rotation.z};
}
function bottle(g,a,b){
  blob(g,ocean,[[0,.393,0],[.408,.421,.412]]);drum(g,sky,[[0,.772,0],.154,.217,.611,24]);
  torus(g,milk,[[0,1.077,0],.168,.038,flat]);box(g,milk,[[0,.39,.394],[.344,.288,.043],.02]);
  prism(a,red,[[[.15,1.01],[.777,.813],[.15,.63]],.073,[0,0,0]]);
  for(const y of [.437,.632])rod(b,sky,[[-.779,y,.11],[-.332,y,.11],.033]);
  return (n,f)=>{a.rotation.y=n===3?Math.sin(f.time*5)*.373:.79};
}
function footprint(g,a,b){
  blob(g,sand,[[0,.153,0],[.866,.23,.8]]);
  for(let i=0;i<4;i++)blob(g,honey,[[-.469+i*.213,.326,-.305],[.079,.064,.098]]);
  shell(a,[0,.477,.094],milk);torus(b,ocean,[[0,.317,0],.542,.03,flat]);return spring(a);
}
function crown(g,a,b){
  drum(g,sand,[[0,.278,0],.582,.723,.551,10]);star(g,red,[[0,.337,.622],.176]);
  prism(g,honey,[[[-.239,.52],[0,1.042],[.24,.52]],.29,[0,0,-.15]]);
  for(const d of sides){
    const h=d<0?a:b;rod(h,oak,[[d*.39,.49,0],[d*.39,1.24,0],.029]);
    prism(h,d<0?red:ocean,[[[0,0],[d*.451,-.144],[0,-.283]],.061,[d*.39,1.251,0]]);
  }
  return (_,f)=>{a.rotation.y=.251*Math.sin(f.time*2.35);b.rotation.y=-a.rotation.y};
}
function feather(g,a,b){
  plaque(g);blob(g,milk,[[-.579,.948,.179],[.16,.468,.046],[0,0,.53]]);
  rod(g,navy,[[-.323,.461,.21],[-.761,1.361,.21],.03]);
  blob(a,ocean,[[0,.477,.04],[.104,.119,.061]]);
  for(const d of sides)thread(b,ocean,[[[0,.472,.029],[d*.184,.662,.029],[d*.423,.695,.029]],.044]);
  return flutter(b);
}
function knots(g,a,b){
  drum(g,oak,[[0,.444,0],.23,.269,.901,16]);drum(g,honey,[[0,.94,0],.349,.349,.164,16]);
  for(let i=0;i<3;i++)torus(g,milk,[[0,.21+.14*i,0],.342,.07,flat]);
  for(const d of sides)torus(d<0?a:b,d<0?red:brass,[[d*.268,.635,.373],.31,.071,[.19,d*.53,.14]]);
  return spring(b);
}
function wakes(g,a,b){
  drum(g,ocean,[[0,.092,0],.858,.751,.179,24]);
  for(const d of sides){
    const h=d<0?a:b,x=d*.31;
    blob(g,honey,[[x,.228,-.22],[.176,.097,.378]]);
    for(const j of sides)rod(h,milk,[[x,.247,-.18],[x+j*.195,.254,.448],.036]);
  }
  return (_,f)=>{a.position.z=.085*Math.cos(f.time*3);b.position.z=-a.position.z};
}
function echo(g,a,b){
  blob(g,navy,[[0,.198,0],[.547,.273,.481]]);
  drum(g,peach,[[0,.592,0],.405,.164,.894,20,[.36,.39,-1.41]]);
  torus(g,brass,[[.396,.659,-.09],.397,.054,[0,.994,0]]);
  for(const d of sides)torus(d<0?a:b,d<0?sky:brass,[[d*.635,.617,0],.298,.038,[0,.682,0]]);
  return (_,f)=>{a.position.x=.07*Math.sin(f.time*4);b.position.x=-a.position.x};
}
function ticket(g,a,b){
  prism(g,milk,[[[-.647,.405],[.667,.405],[.392,0],[-.362,0]],.369,[0,0,-.185]]);
  for(const d of sides)box(g,red,[[d*.267,.241,.191],[.069,.321,.031],.012,[0,0,-.186]]);
  prism(a,sand,[[[.277,.39],[.791,.39],[.791,.827]],.167,[0,0,-.074]]);
  prism(b,ocean,[[[-.061,.396],[-.645,.431],[-.061,1.177]],.08,[0,0,0]]);
  return flutter(g);
}
function confetti(g,a,b){
  plaque(g,navy);
  for(let j=0;j<6;j++)box(g,j%2?sky:red,[[.209*j-.55,.024,.316],[.153,.036,.15],.012,[0,.827*j,0]]);
  for(const d of sides)prism(d<0?a:b,brass,[[[0,1],[d*.127,.68],[d*.436,.674],[d*.23,.45],[d*.29,.129],[0,.296]],.046,[0,0,.034]]);
  return (_,f)=>{a.position.x=-f.kick*.127;b.position.x=f.kick*.127};
}
function chime(g,a,b){
  rod(g,oak,[[-.63,0,0],[-.63,1.198,0],.066]);rod(g,oak,[[-.64,1.198,0],[.169,1.198,0],.072]);
  torus(g,brass,[[0,1.071,0],.138,.044]);drum(g,brass,[[0,.675,0],.186,.47,.62,24]);
  torus(g,honey,[[0,.357,0],.473,.073,flat]);
  for(const d of sides)rod(a,sky,[[d*.55,.45,.267],[d*.75,.519,.272],.037]);
  blob(b,red,[[0,.257,.165],[.165,.17,.159]]);return (_,f)=>{g.rotation.z=f.kick*.241};
}
function candy(g,a,b){
  drum(g,red,[[0,.22,0],.365,.229,.427,16]);rod(g,oak,[[0,.149,0],[0,1.079,0],.049]);
  torus(g,milk,[[0,.82,0],.125,.063,flat]);
  for(const d of [-1,0,1])blob(a,milk,[[d*.244,d?.915:1.084,0],[.313,.33,.269]]);
  blob(b,red,[[.184,1.105,.224],[.18,.179,.116]]);return flutter(g);
}
function bubbles(g,a,b){
  rod(g,oak,[[.772,.053,0],[.252,.456,0],.075]);torus(g,brass,[[0,.654,0],.437,.061]);
  blob(g,ocean,[[0,.647,-.093],[.418,.427,.051]]);
  torus(a,sky,[[0,.692,.124],.569,.058]);torus(b,milk,[[.132,.681,.233],.247,.049]);
  star(a,milk,[[-.227,.93,.122],.086]);return (_,f)=>{b.position.x=.096*Math.cos(f.time*2);a.position.y=.06*f.kick};
}
function wings(g,a,b){
  const rest=g.position.y;
  prism(g,brass,[[[-.189,.663],[.189,.663],[0,.032]],.306,[0,0,-.14]]);
  for(const d of sides){
    const h=d<0?a:b;
    prism(h,milk,[[[0,.625],[d*.841,1.045],[d*.598,.362],[0,.246]],.072,[0,0,-.038]]);
    rod(h,red,[[d*.106,.462,.072],[d*.644,.736,.072],.031]);
  }
  return (_,f)=>{a.rotation.y=.27*Math.cos(f.time*4);b.rotation.y=-a.rotation.y;g.position.y=rest+f.kick*.248};
}
function stamp(g,a,b){
  plaque(g);for(const d of sides)rod(g,honey,[[d*.68,.996,0],[0,.491,0],.029]);
  torus(a,red,[[0,.476,.059],.332,.04]);
  for(const d of sides)blob(b,red,[[d*.078,.473,.086],[.104,.196,.029],[0,0,-d*.628]]);
  return (n,f)=>{b.rotation.z=n===3?Math.PI*f.phase:0;b.position.y=n===3?.945*f.phase:0};
}
function hand(g,x,c){
  blob(g,c,[[x,.246,.13],[.331,.195,.138]]);
  for(let i=-2;i<3;i++)blob(g,c,[[x+i*.123,.451-Math.abs(i)*.04,.13],[.069,.217,.08],[0,0,-i*.174]]);
}
function plane(g,a,b){
  rod(g,oak,[[-.621,0,0],[-.621,1.257,0],.063]);
  prism(g,red,[[[0,0],[.683,-.19],[0,-.36]],.043,[-.621,1.257,0]]);
  const dart=group(g,'停下的纸机');prism(dart,milk,[[[-.37,0],[.553,.11],[-.202,-.276]],.221,[0,0,0]]);
  prism(a,sky,[[[-.42,.161],[.438,.08],[-.166,-.157]],.052,[0,0,.246]]);hand(b,.353,peach);
  return (n,f)=>{const t=n===3?f.phase:0;dart.position.set(-.14+t*.455,.98-.241*t+.235*f.kick,0);a.position.copy(dart.position)};
}
function buckle(g,a,b){
  box(g,navy,[[0,.488,0],[.476,.924,.133],.041]);
  for(const y of [.322,.741])box(g,brass,[[0,y,.098],[.763,.09,.1],.035]);
  for(const d of sides)rod(g,brass,[[d*.344,.312,.101],[d*.344,.779,.101],.05]);
  box(a,red,[[0,.268,.208],[.394,.463,.11],.026]);drum(b,brass,[[0,.518,.271],.14,.14,.105,12,front]);
  return (n,f)=>{a.position.y=n===3?.234*f.phase:0};
}
function berry(g,a,b){
  drum(g,jade,[[0,.187,0],.553,.328,.37,16]);torus(g,brass,[[0,.368,0],.548,.041,flat]);
  blob(a,red,[[0,.676,0],[.412,.433,.414]]);
  for(const d of sides){
    blob(b,jade,[[d*.209,1.051,0],[.281,.103,.148],[0,0,d*.41]]);
    for(const y of [.53,.759])blob(a,milk,[[d*.137,y,.38],[.029,.056,.042]]);
  }
  return spring(a);
}
function telescope(g,a,b){
  drum(g,navy,[[0,.649,0],.574,.441,.69,24,front]);torus(g,brass,[[0,.649,.33],.567,.079]);
  for(const d of sides)box(g,sky,[[d*.219,.672,.354],[.37,.397,.046],.031]);
  box(a,milk,[[.22,.658,.403],[.18,.315,.064],.032]);
  for(const d of sides)box(b,milk,[[.22+.117*d,.745,.399],[.119,.123,.067],.021,[0,0,-.365*d]]);
  return flutter(g);
}
function flags(g,a,b){
  for(const d of sides){
    rod(g,oak,[[d*.724,0,0],[d*.724,1.2,0],.054]);
    box(g,brass,[[d*.292,.921,.069],[.091,.254,.105],.026]);
    prism(d<0?a:b,d<0?ocean:red,[[[-.28,0],[.28,0],[0,-.62]],.057,[d*.291,.912,.009]]);
  }
  thread(g,milk,[[[-.731,1.09,0],[0,.92,0],[.731,1.09,0]],.038]);
  return (_,f)=>{a.rotation.x=.217*Math.sin(f.time*3);b.rotation.x=.243*Math.cos(f.time*3)};
}
function shadows(g,a,b){
  plaque(g,sand);hand(a,-.32,navy);hand(b,.32,oak);
  return (n,f)=>{const t=n===3?f.phase:0;a.rotation.z=-.19*t;b.rotation.z=.19*t;a.position.y=b.position.y=.111+f.kick*.21};
}
function shoes(g,a,b){
  for(const d of sides){
    const h=d<0?a:b;
    box(g,oak,[[d*.348,.117,0],[.459,.157,.93],.071]);
    blob(h,honey,[[d*.348,.354,.116],[.243,.211,.431]]);
    box(h,red,[[d*.348,.51,.164],[.409,.091,.136],.041]);
  }
  return (_,f)=>{a.position.y=.211*f.kick;b.rotation.x=.3*f.kick};
}
function skyFrame(g,a,b){
  plaque(g,navy);box(a,sky,[[0,.55,-.012],[1.219,.847,.054],.026]);
  prism(g,red,[[[-.552,.144],[.174,.481],[.598,.134]],.083,[0,0,.037]]);
  for(const i of [-1,0,1])blob(b,milk,[[i*.211,.791-.071*Math.abs(i),.098],[.202,.122,.064]]);
  return (_,f)=>{b.position.x=Math.sin(f.time*1.44)*.153};
}
function bow(g,a,b){
  for(const d of sides){
    thread(g,red,[[[d*.71,.136,.166],[d*.253,.194,.039],[0,.482,.114]],.083]);
    torus(d<0?a:b,red,[[d*.318,.628,0],.278,.084,[0,d*.579,0]]);
  }
  blob(g,brass,[[0,.471,.145],[.197,.154,.132]]);return flutter(g);
}
function cushion(g,a,b){
  box(g,honey,[[0,.144,0],[1.471,.283,.97],.131]);
  blob(a,sand,[[0,.338,0],[.701,.217,.467]]);
  prism(b,ocean,[[[-.41,.422],[.319,.412],[.127,.639],[-.088,1.021],[-.183,.791]],.271,[0,0,-.147]]);
  for(const d of sides)blob(g,milk,[[d*.64,.156,.461],[.044,.061,.051]]);
  return (_,f)=>{a.scale.y=1+.18*f.kick;b.rotation.z=f.kick*.26};
}
function tent(g,a,b){
  box(g,milk,[[0,.124,0],[1.441,.197,.931],.052]);
  for(const d of sides){
    const h=d<0?a:b;
    box(h,d<0?red:ocean,[[d*.337,.589,0],[.086,1.148,.887],.034,[0,0,d*.641]]);
    rod(h,milk,[[0,1.045,.456],[d*.66,.143,.456],.045]);
    box(g,navy,[[.451*d,.212,.039],[.176,.069,.808],.022]);
  }
  return spring(b);
}
function basket(g,a,b){
  rod(g,oak,[[-.831,1.058,0],[.831,1.058,0],.047]);
  const p=group(g,'来往的小篮');
  for(const d of sides)rod(p,oak,[[0,1.08,0],[d*.39,.488,0],.032]);
  drum(p,honey,[[0,.289,0],.441,.291,.389,14]);torus(p,red,[[0,.477,0],.436,.046,flat]);
  bloom(a,red,[0,.653,.183,.244,-.161]);star(b,brass,[[.684,.828,.197],.109]);
  return (n,f)=>{p.position.x=a.position.x=n===3?-.347+.694*f.phase:-.347;p.rotation.z=.076*Math.sin(f.time*3)};
}
function sunshine(g,a,b){
  plaque(g,red);hand(a,-.14,sand);hand(b,.123,peach);b.position.z=.087;
  const light=group(g,'穿孔的日光');star(light,milk,[[0,0,0],.138,8]);
  return (n,f)=>{light.position.set(n===3?0:-.171,n?.31:.822,.471);light.rotation.z=f.time};
}
function letter(g,a,b){
  plaque(g);box(g,ocean,[[0,1.051,0],[.214,.291,.166],.056]);
  for(let i=0;i<3;i++)box(g,honey,[[0,.834-i*.157,.031],[.938,.037,.023]]);
  prism(a,sand,[[[.619,.441],[.619,.117],[.268,.117]],.055,[0,0,.065]]);
  for(const d of sides){
    box(b,red,[[-.347,.289+.117*d,.063],[.311,.033,.021]]);
    box(b,red,[[-.347+d*.143,.289,.063],[.027,.242,.021]]);
  }
  return (_,f)=>{a.rotation.x=.26*f.kick};
}
export const awayCrafts={21:dish,22:claws,23:bottle,24:footprint,25:crown,26:feather,27:knots,28:wakes,29:echo,30:ticket,
  31:confetti,32:chime,33:candy,34:bubbles,35:wings,36:stamp,37:plane,38:buckle,39:berry,40:telescope,
  41:flags,42:shadows,43:shoes,44:skyFrame,45:bow,46:cushion,47:tent,48:basket,49:sunshine,50:letter};
