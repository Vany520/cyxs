import {blob,bloom,box,brass,drum,flat,front,group,honey,jade,milk,oak,red,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {envelope,turntable} from './lettercraft.mjs';
import {awayCrafts} from './vignettes-away.mjs';

const teal=0x117774,sea=0x62cad5,ink=0x253551;
function cloud(g,x,y){
  for(const d of [-1,0,1])blob(g,milk,[[x+d*.28,y-Math.abs(d)*.09,.1],[.26,d?.19:.28,.19]]);
}
function eyes(g,x,y){
  for(const d of sides)blob(g,ink,[[x+d*.089,y,.167],[.034,.061,.037]]);
}
function pane(g,c){
  box(g,oak,[[0,.55,-.158],[1.64,1.14,.133],.078]);
  box(g,c,[[0,.55,-.075],[1.49,1,.047],.023]);
}
function water(g){
  drum(g,teal,[[0,0,0],.812,.699,.21,28]);
  drum(g,sea,[[0,.106,0],.763,.766,.06,28]);
  torus(g,brass,[[0,.114,0],.787,.043,flat]);
}
function portrait(g,a,b){
  pane(g,0xe6c690);
  for(const y of [.224,.567,.876])torus(g,brass,[[0,y,.039],.056,.017]);
  for(const d of sides){
    const h=d<0?a:b;
    box(g,milk,[[d*.38,.55,-.02],[.68,.87,.033],.012]);
    box(g,0xd7ac67,[[.38*d,.511,.009],[.584,.084,.023],.011,[0,0,d*-.131]]);
    blob(h,d<0?honey:jade,[[d*.38,.32,.06],[.26,.179,.085]]);
    blob(h,d<0?ink:oak,[[d*.38,.63,.05],[.261,.282,.075]]);
    blob(h,0xffd6a1,[[d*.38,.57,.112],[.217,.174,.055]]);eyes(h,d*.38,.57);
  }
  return (n,f)=>{g.rotation.x=n?-.21:-.845;g.position.z=n?0:.47;b.position.y=f.kick*.16};
}
function pool(g,a,b){
  const id=g.userData.letter;
  water(g);
  if(id===3){
    rod(g,oak,[[.36,.123,.2],[.67,.67,-.13],.052]);cloud(a,0,.37);
    thread(b,milk,[[[.36,.29,.12],[.61,.47,.06],[.49,.694,.02]],.057]);
  }else{
    for(const d of sides){
      const h=d<0?a:b;
      torus(h,milk,[[.275*d,.15,0],.35,.026,flat]);
      for(let i=0;i<4;i++)bloom(h,i%2?0xff9771:milk,[d*(.275+.26*Math.sin(i*2)),.18,.31*Math.cos(i*2),.133,-1]);
    }
    bloom(g,0xe45572,[0,.2,0,.176,-.76]);
  }
  return (_,f)=>{a.position.y=b.position.y=.03*Math.sin(f.time*2)+f.kick*.163};
}
function sand(g,a,b){
  box(g,oak,[[0,.61,-.21],[1.61,.24,.43],.04,[0,0,-.28]]);
  for(const d of sides)rod(g,brass,[[-.8,.9,-.22+d*.23],[.8,.45,-.22+d*.23],.05]);
  drum(g,red,[[-.53,.52,-.12],.285,.17,.89,12]);
  for(let j=0;j<4;j++)star(a,brass,[[-.44+j*.342,.88-j*.089,.08],.093]);
  blob(b,0xffcf92,[[.28,.24,.27],[.411,.112,.32]]);
  for(let i=-2;i<=2;i++)blob(b,0xffcf92,[[.33+i*.131,.36,.12],[.063,.202,.075],[0,0,-i*.21]]);
  for(let j=0;j<3;j++)star(b,brass,[[.108+j*.161,.376,.34],.075]);
}
function spectacles(g,a,b){
  pane(g,milk);
  for(const d of sides){
    box(g,honey,[[d*.616,.167,.016],[.174,.107,.031],.019,[0,0,d*.263]]);
    torus(g,red,[[d*.563,.882,.014],.099,.029]);
  }
  rod(g,red,[[-.648,.035,.456],[.496,.174,.424],.064]);
  for(const d of sides){
    const h=d<0?a:b;
    torus(h,ink,[[d*.315,.54,0],.257,.043]);
    rod(h,ink,[[d*.568,.61,0],[d*.728,.684,0],.04]);
  }
  box(b,ink,[[0,.56,0],[.188,.057,.061]]);
}
function horn(g,a,b){
  const id=g.userData.letter;
  const c=id===7?milk:0xffb72c;
  drum(g,oak,[[0,.18,0],.216,.389,.366,12]);
  rod(g,brass,[[0,.24,0],[0,.715,0],.046]);
  drum(g,c,[[0,.65,0],.373,.12,1.265,18,[.19,.3,-1.42]]);
  torus(a,brass,[[.581,.753,.14],.36,.053,[.01,1,0]]);
  if(id===7)box(b,red,[[.686,.685,.333],[.223,.423,.044],.012]);
  else cloud(b,.231,1.208);
  return (n,f)=>{g.scale.y=n?1:.715;b.rotation.z=Math.sin(f.time*6.5)*.065};
}
function bread(g,a,b){
  pane(g,0xb74b43);
  for(const i of [-1,0,1]){
    const x=i*.372;
    rod(g,[greenCrayon,brass,0x508acc][i+1],[[x,.04,.313],[x+.376,.123,.624],.065]);
  }
  for(const d of sides)rod(g,honey,[[d*.715,.224,0],[d*.64,.234,0],.028]);
  blob(a,honey,[[0,.56,.01],[.55,.401,.14]]);
  thread(b,oak,[[[-.02,.229,.123],[.096,.44,.173],[-.1,.628,.16],[.09,.89,.115]],.027]);
  return (_,f)=>{a.scale.z=1+f.kick*.74};
}
function mirror(g,a,b){
  drum(g,sea,[[0,.627,-.114],.652,.651,.093,28,front]);
  torus(g,brass,[[0,.627,-.057],.637,.071]);cloud(a,0,.647);
  box(b,red,[[.49,.211,.174],[.364,.483,.34],.027]);
  box(b,ink,[[.49,.438,.174],[.49,.088,.44],.022]);
  return n=>{g.rotation.z=n===3?-.279:0};
}
function shade(g,a,b){
  pane(g,honey);
  blob(g,ink,[[0,.731,.01],[.451,.247,.063]]);
  box(a,ink,[[0,.597,.048],[1.414,.079,.096],.03]);
  for(const d of sides)blob(b,ink,[[d*.262,.282,.026],[.174,.207,.04]]);
}
function drops(g,a,b){
  const id=g.userData.letter;
  for(const d of sides){
    const y=d>0?.28:.56;
    rod(g,teal,[[0,0,0],[d*.391,y,0],.044]);
    blob(g,jade,[[d*.414,y,0],[.51,.122,.391],[0,0,d*.168]]);
  }
  const bead=group(g,'水珠',[-.426,.817,0]);
  blob(bead,sea,[[0,0,0],[.229,.228,.23]]);blob(bead,milk,[[-.078,.088,.19],[.049,.046,.041]]);
  if(id===11){eyes(b,-.398,.826);torus(b,ink,[[-.392,.841,.182],.112,.017,null,Math.PI])}
  torus(a,milk,[[-.425,.674,0],.229,.025,flat]);
  return (n,f)=>{
    const t=id===19&&n===3?f.phase:0;
    bead.position.set(-.427+.844*t,.818-.276*t+Math.sin(t*Math.PI)*.447,0);
    bead.scale.y=n&&n!==3?.55:1;
  };
}
function buds(g,a,b){
  for(const d of sides){
    thread(g,teal,[[[0,.013,0],[d*.15,.343,0],[d*.455,.65,0]],.064]);
    bloom(g,d<0?0xff8352:0xffca39,[d*.465,.739,0,.423,-.4]);
    torus(d<0?a:b,milk,[[d*.466,.736,.129],.452,.021]);
  }
  return (_,f)=>{g.rotation.z=f.kick*.146};
}
function fog(g,a,b){
  pane(g,sea);
  for(const d of sides){
    const x=d*.611;
    rod(g,milk,[[x-.043,.752,0],[x+.054,.918,0],.023]);
    blob(g,teal,[[x,.269,.018],[.046,.11,.039],[0,0,-.072]]);
    blob(g,milk,[[x-.012,.313,.049],[.017,.036,.013]]);
  }
  for(const d of sides){
    const h=d<0?a:b;
    torus(h,milk,[[0,.555,0],.423,.029,[0,0,d*-.5*Math.PI],Math.PI]);
    blob(h,milk,[[d*.156,.617,.009],[.042,.072,.051]]);
    rod(h,milk,[[0,.334,0],[d*.141,.405,0],.027]);
  }
}
function scarf(g,a,b){
  rod(g,oak,[[-.579,0,0],[-.579,1.28,0],.079]);
  box(g,red,[[-.523,.906,0],[.354,.394,.24],.049]);
  thread(a,red,[[[-.566,1.04,0],[.017,.79,.023],[.69,.989,.02]],.12]);
  blob(b,jade,[[.548,1.241,0],[.182,.076,.086],[0,0,.54]]);
  return (_,f)=>{a.rotation.z=.089*Math.sin(f.time*3);b.position.x=.12*Math.cos(f.time*2)};
}
const greenCrayon=0x4ab979;
const crafts={...awayCrafts,2:portrait,3:pool,5:sand,6:spectacles,7:horn,8:bread,9:mirror,10:shade,11:drops,13:pool,14:buds,15:horn,17:fog,18:scarf,19:drops};
export function pastime(root,site){
  const id=Number(site.key.slice(5));
  drum(root,id>10?teal:oak,[[0,.309,0],.68,.798,.61,12]);
  for(const y of [.106,.526])torus(root,brass,[[0,y,0],.806-y*.23,.033,flat]);
  drum(root,honey,[[0,.625,0],.91,.892,.137,18]);
  const g=group(root,site.name,[0,.696,0]);g.userData.moves=['startPlay','joinPlay','reprise'];
  g.userData.letter=id;
  const a=group(g,'第一笔'),b=group(g,'两人合笔'),draw=crafts[id](g,a,b);
  const card=envelope(root,[.49,.688,.69],.55);card.rotation.set(-.54,.2,.176);
  const undo=group(root,'卷回',[0,.35,.763]);undo.userData.moves=['putBack'];
  drum(undo,red,[[0,0,0],.144,.158,.137,13,front]);star(undo,brass,[[0,0,.076],.119]);
  const animate=turntable((n,f)=>{
    a.visible=!!n;b.visible=card.visible=n===3;undo.visible=!!n&&n!==3;
    draw?.(n,f);
  });
  return (_,frame)=>animate(frame);
}
