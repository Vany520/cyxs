import {T,bake,blob,box,brass,cast,coal,copper,cream,deep,dialFace,drum,flat,front,group,handle,hot,layer,
  moveTo,navy,oak,place,plaque,red,rod,scarlet,sides,star,stringLights,switchText,teal,torus} from './parts.mjs';
import {workshop} from './workshop.mjs';
import {horizon,floor} from './horizon.mjs';
import {carriage} from './carriage.mjs';
import {destinations,lowered} from '../rules/station.mjs';

function levers(g){
  box(g,deep,[[0,.842,-.221],[2.221,1.641,.668],.133]);
  box(g,teal,[[0,1.168,.054],[2.05,.93,.206],.085]);
  box(g,brass,[[0,.74,.121],[2.161,.073,.161],.028]);
  plaque(g,'道 岔',[[0,2.409,-.047],1.07,.317]);
  const arms=['west','middle','east'].map((a,i)=>{
    const x=(i-1)*.646;
    box(g,navy,[[x,1.132,.191],[.36,.649,.124],.059]);
    rod(g,navy,[[x,1.15,-.282],[x,2.12,-.282],.088]);
    const lamp=cast(g,'signal',[[x,1.867,-.044],.581]);
    const grip=handle(g,a,[x,1.1,.235]);
    drum(grip,brass,[[0,0,0],.142,.142,.193,12,front]);
    rod(grip,coal,[[0,0,0],[0,.108,.254],.059]);
    rod(grip,i===1?brass:scarlet,[[-.182,.108,.254],[.182,.108,.254],.092,12]);bake(grip);
    const dim=blob(group(g,'灯芯'),navy,[[x,1.867,.05],[.188,.188,.07]]);
    return frame=>{
      const on=!!(frame.s.lights&(1<<i));
      dim.visible=!on;lamp.getObjectByName('bulb').visible=on;
      grip.rotation.x=moveTo(grip.rotation.x,lowered(frame.s.lights,i)?1.02:-.36,frame);
    };
  });
  return frame=>arms.forEach(fn=>fn(frame));
}
function roll(g){
  drum(g,navy,[[0,.43,-.236],.216,.415,.86,16]);
  box(g,deep,[[0,1.27,-.203],[1.841,1.39,.704],.162]);
  for(const d of sides)box(g,brass,[[d*.792,1.31,.158],[.065,1.095,.052],.023]);
  const board=handle(g,'turn',[0,1.557,.201]);
  box(board,brass,[[0,0,0],[1.292,.637,.122],.053]);
  const line=switchText(board,destinations,[[0,0,.073],1.196,.535]);
  rod(board,scarlet,[[.569,-.153,.018],[.829,-.217,.24],.068]);bake(board);
  const bell=handle(g,'depart',[.477,.924,.312]);
  drum(bell,navy,[[0,-.162,0],.227,.265,.092,24]);
  blob(bell,brass,[[0,-.068,0],[.244,.176,.232]]);
  drum(bell,scarlet,[[0,.094,0],.069,.048,.102,12]);bake(bell);
  dialFace(g,[0,2.561,-.176],.599);
  return ({s})=>{line(s.board);bell.position.y=s.arrived?.89:.924};
}
function booth(g){
  box(g,teal,[[0,1.202,-.607],[2.424,2.419,1.141],.088]);
  box(g,hot,[[0,1.727,-.039],[1.94,1.22,.107],.05]);
  for(let i=-3;i<4;i++)rod(g,deep,[[i*.267,1.157,.055],[i*.267,2.35,.055],.025]);
  box(g,oak,[[0,1.018,.013],[2.712,.159,.752],.06]);
  for(let i=-3;i<4;i++)place(g,'awning',{at:[i*.393,2.518,-.548],size:.0076,colors:{canvas:i%2?scarlet:cream}});
  plaque(g,'售 票 处',[[0,2.772,-.288],1.55,.408]);
  for(const d of sides)box(g,brass,[[d*.881,.58,.016],[.046,.702,.051]]);
}
function bench(g){
  for(const y of [.55,.712,.898])box(g,oak,[[0,y,-.141],[2.286,.132,.169],.037]);
  box(g,copper,[[0,.448,.143],[2.286,.149,.739],.052]);
  for(const d of sides)box(g,navy,[[d*.825,.249,.163],[.151,.456,.562],.052]);
  for(let i=0;i<2;i++){
    const h=.757+i*.409;
    box(g,i?red:deep,[[.597,h,.067],[.791,.417,.545],.065]);
    for(const x of [.394,.81])box(g,brass,[[x,h,.069],[.062,.432,.55],.031]);
  }
}
function arcade(root){
  const roof=layer(root,'ceiling');
  for(const d of sides){
    const wall=layer(root,d===1?'east':'west');
    for(const z of [-2.44,1.13,4.829]){
      const x=7.21*d;
      drum(wall,deep,[[x,2.51,z],.135,.2,5.04,12]);
      for(const y of [.29,3.311,4.754])drum(wall,brass,[[x,y,z],.233,.235,.158,12]);
      rod(roof,deep,[[x,3.24,z],[d*5.419,5.154,z],.093]);
      place(wall,'globe',{at:[x-d*.439,3.432,z],size:.0052});
      rod(wall,brass,[[x,3.911,z],[x-d*.468,3.911,z],.035]);
    }
    railing(wall,d);bake(wall);
    stringLights(roof,[[d*7.084,4.739,-2.3],[d*.088,5.233,-2.32]]);
  }
  for(const z of [-2.4,1.13,4.829])box(roof,deep,[[0,5.19,z],[14.62,.164,.161]]);
  for(let j=-8;j<=8;j++)box(roof,j%2?navy:teal,[[j*.9,5.35,1.174],[.91,.169,8.524]]);
  plaque(roof,'灯 港  ·  末 班 站',[[0,4.454,-2.45],3.241,.495]);
  bake(roof);roof.traverse(n=>{n.castShadow=false});
}
function railing(g,d){
  for(const y of [.364,.986])rod(g,brass,[[7.35*d,y,-2.59],[7.35*d,y,5.83],.046]);
  for(let n=-3;n<9;n++)rod(g,deep,[[7.35*d,0,n*.674],[7.35*d,1.029,n*.674],.043]);
}
function platform(root){
  const g=layer(root,'south');
  for(const y of [.251,1.103])rod(g,brass,[[-7.39,y,5.828],[7.39,y,5.828],.058]);
  for(let n=-11;n<=11;n++){
    const x=n*.667;
    rod(g,deep,[[x,0,5.828],[x,1.134,5.828],.051]);
    if(n%3===0)blob(g,hot,[[x,1.178,5.828],[.097,.096,.097],null,9]);
  }
  bake(g);
  for(const d of sides){
    for(let i=0;i<11;i++)box(root,0xbe9267,[[d*(i*.396+1.57),.006,1.177],[.264,.012,.264],0,[0,.785,0]]);
    for(const z of [.969,1.388])box(root,0xc09668,[[d*3.549,.009,z],[4.592,.018,.021]]);
  }
  drum(root,deep,[[0,.012,1.177],1.23,1.23,.021,48]);
  for(const r of [1.104,1.228])torus(root,brass,[[0,.026,1.177],r,.016,flat]);
  const compass=star(root,0xf4b659,[[0,.029,1.177],.873,8]);
  compass.rotation.x=-Math.PI/2;compass.scale.z=.051;
  const light=new T.PointLight(0xffb056,12,7);light.position.set(.53,2.801,-1.612);root.add(light);
}
export function build({level}){
  const {root,posts,animate,complete}=workshop(level);
  horizon(root,1);floor(root,level.size,[0x465771,0x50596e,navy]);arcade(root);platform(root);
  for(const z of [-2.33,-2.079,5.14])box(root,brass,[[0,.011,z],[14.84,.02,.066]]);
  for(let j=-15;j<=15;j++)box(root,cream,[[j*.455,.014,-2.209],[.265,.024,.092]]);
  for(const d of sides)rod(root,navy,[[-40,4,-4.424+d*.324],[40,4,-4.424+d*.324],.034]);
  booth(posts.punch);bench(posts.bench);
  animate(carriage(root,posts.car),levers(posts.signal),roll(posts.roll));
  return complete({signal:[0,.545,.279],roll:[-.286,.928,.226,.61],car:[0,1.299,.281],punch:[0,1.369,.172],bench:[-.288,.792,.214]});
}
