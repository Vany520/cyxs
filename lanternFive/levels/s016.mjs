import {T,bake,blob,box,brass,group,honey,milk,oak,rod,sides,thread} from '../../lantern100/view/craft.js';
import {room,berry,cedar,pink,sage} from './016-room.mjs';
import {bed,mark} from './016-bed.mjs';
import {orchard} from './outskirts.mjs';
import {shadowLamp} from './016-shade.mjs';
import {linen} from './homecoming.mjs';

export function toy(g){
  const plush=0xffa799,hoof=0xc66a64,dark=0x4d272f;
  blob(g,plush,[[0,.269,0],[.437,.307,.332],null,22]);
  blob(g,0xffb3a5,[[0,.674,.041],[.477,.414,.394],null,24]);
  for(const d of sides){
    blob(g,plush,[[d*.337,.991,.036],[.176,.199,.092],[0,0,-d*.681],12]);
    blob(g,0xcf5a65,[[d*.341,.989,.113],[.112,.139,.041],[0,0,-d*.681],10]);
    blob(g,plush,[[d*.377,.288,.176],[.109,.161,.104],[-.296,0,d*.51]]);
    blob(g,hoof,[[d*.233,.109,.267],[.133,.117,.146]]);
    blob(g,dark,[[d*.192,.757,.396],[.034,.054,.038]]);
    blob(g,milk,[[d*.192-.014,.779,.428],[.014,.012,.013],null,6]);
    blob(g,0xf17b79,[[d*.274,.637,.351],[.081,.045,.022],[0,d*.584,0]]);
    blob(g,berry,[[d*.092,.371,.365],[.119,.081,.057],[0,0,d*.241]]);
  }
  blob(g,0xec7c7b,[[0,.618,.431],[.155,.107,.075]]);
  for(const d of sides)blob(g,0x8e3e4c,[[d*.062,.621,.501],[.018,.037,.016]]);
  blob(g,0xc5365c,[[0,.364,.395],[.061,.061,.062]]);
  for(let j=-3;j<=3;j++){
    const a=j*.171;
    blob(g,0xe2837d,[[0,.666+.42*Math.cos(a),.051+.4*Math.sin(a)],[.013,.017,.023],[a,0,0],6]);
  }
  const nap=mark(group(g,'眯眼'),'pig','pat');
  for(const d of sides)thread(nap,dark,[[[d*.252,.755,.402],[d*.192,.734,.432],[d*.13,.755,.422]],.018,6]);
  bake(nap);bake(g);
  return nap;
}

function basket(g,x){
  box(g,oak,[[x,.273,-1.776],[1.096,.467,1.349],.16]);
  for(let i=0;i<4;i++){
    box(g,i%2?honey:cedar,[[x,.221+i*.094,-1.776],[1.14,.091,1.4],.044]);
  }
  for(const d of sides){
    box(g,oak,[[x+d*.427,.331,-1.049],[.074,.47,.057],.027]);
    box(g,brass,[[x+d*.414,.574,-1.77],[.142,.126,1.42],.055]);
  }
  box(g,cedar,[[x,.59,-1.778],[1.039,.126,1.304],.054]);
}

function stuffing(parent,kind){
  const heavy=kind==='heavy';
  const g=mark(group(parent,heavy?'麦穗枕':'羽毛枕'),'core',kind);
  box(g,heavy?0xffd595:0xffedd8,[[0,0,0],[.997,.436,1.215],.208]);
  const c=heavy?0xa75832:sage;
  rod(g,c,[[0,.221,-.381],[0,.221,.381],.022]);
  for(const d of sides){
    for(let i=0;i<4;i++){
      const length=heavy?.105:.163-Math.abs(i-1.5)*.031;
      blob(g,c,[[d*length*.72,.229,.144-i*.119],[length,.022,.039],
        [0,d*(heavy?.885:.601),0],7]);
    }
    box(g,heavy?honey:pink,[[d*.319,.191,0],[.041,.048,.886],.016]);
  }
  bake(g);
  return g;
}

function cores(root){
  const basketry=mark(group(root,'竹篮'),'core');
  const items=['light','heavy'].map((kind,i)=>{
    const x=3.982+i*1.201;
    basket(basketry,x);
    const p=stuffing(root,kind);
    p.position.set(x,.798,-1.76);
    return p;
  });
  bake(basketry);
  return (s,lerp,time)=>{
    items.forEach((p,i)=>{
      const selected=p.userData.action===s.core;
      p.visible=!(s.filled&&selected);
      const flutter=i?0:Math.sin(time*4)*.068;
      p.position.y=lerp(p.position.y,(selected?1.321:.834)+flutter);
      p.rotation.z=flutter*1.517;
      p.rotation.x=lerp(p.rotation.x,selected?.63:.16);
      p.scale.y=lerp(p.scale.y,i&&selected?.76:1);
    });
  };
}

function pig(root){
  const model=mark(group(root,'豆袋猪',[0,1.2,.231]),'pig','pat');
  const nap=toy(model);
  let count=0,jump=0;
  const pos={middle:[0,1.21,.219],left:[-1.438,1.285,1.194],right:[1.455,1.337,1.169],held:[-.612,1.224,1.378]};
  return (s,lerp,time,dt)=>{
    if(s.pats+s.tries!==count){count=s.pats+s.tries;jump=1;}
    jump=Math.max(0,jump-dt*1.6);
    const [x,y,z]=pos[s.pig];
    const extra=s.pig==='right'&&!s.flat?.291:0;
    model.position.x=lerp(model.position.x,x);
    model.position.y=lerp(model.position.y,y+extra+.16*Math.abs(Math.sin(jump*6)));
    model.position.z=lerp(model.position.z,z);
    model.rotation.y=lerp(model.rotation.y,-x*.247);
    model.rotation.z=lerp(model.rotation.z,s.done?.25:extra*.659);
    model.scale.set(1,1+Math.sin(time*2.8)*.032,1);
    model.userData.action=s.free?'middle':s.pig==='right'?'lift':'pat';
    nap.visible=s.done;
  };
}

export function build(){
  const root=new T.Group();
  room(root);
  const blankets=bed(root),stuff=cores(root),plush=pig(root),breeze=orchard(root);
  const held=root.getObjectByName('豆袋猪'),shade=shadowLamp(root),sleeve=linen(root);
  let speed=1;
  const lerp=(a,b)=>a+(b-a)*speed;
  function update(state){
    const {s,time,dt=.016}=state;
    speed=Math.min(1,dt*9);
    blankets(state,lerp);stuff(s,lerp,time);plush(s,lerp,time,dt);breeze(time);shade(state);sleeve(state);
  }
  function pose(s,p){
    if(p.item==='shade')return {x:p.seat?-3.55:-6.01,z:p.seat?-.74:.84,face:p.seat?-1.64:2.75,motion:'Carry'};
    if(p.item==='pig')return {x:-.82,y:.09,z:s.pig==='held'?2.97:2.68,face:2.76,motion:s.pig==='held'?'Carry':'Idle'};
    if(p.item==='seam')return {x:2.794,y:.08,z:-1.1,face:-1.809,motion:s.core&&!s.filled?'Carry':'Idle'};
  }
  function carry(s,{x,y,z,face}){
    if(s.pig!=='held')return;
    held.position.set(x+.61*Math.sin(face),y+.54,z+.61*Math.cos(face));
    held.rotation.set(-.24,face,.07);held.scale.setScalar(.68);
  }
  return {root,update,pose,carry};
}
