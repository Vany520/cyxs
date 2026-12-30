import {T,bake,box,brass,drum,front,group,prism,rod,sides,star,torus} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';
import {shuffled} from '../ui/order.mjs';
import {plateActions,route,totals,values} from '../core/plates.mjs';

const cream=0xffe4a8,jade=0x367b7e,ruby=0xc04130,coal=0x20283a,oak=0x643628;
const palette=[0x194954,0x13574b,0x1e4b65,0x652544,0x30395c];
const gridScale=.669,slot=.707;
const tacks=[['left',-1,0],['right',1,0],['up',0,1],['down',0,-1]];
function action(parent,key,at){
  const knob=group(parent,key,at);
  if(parent.userData.available?.includes(key))knob.userData.trigger=key;
  return knob;
}
function letters(g,word,[x,y,z,size,tint='#fff0ba']){
  if(typeof document==='undefined')return;
  const text=String(word),count=Math.max(text.length,1);
  const c=document.createElement('canvas');c.width=86*count;c.height=96;
  const ink=c.getContext('2d');ink.fillStyle=tint;
  ink.font='bold 79px Microsoft YaHei, sans-serif';ink.textBaseline='middle';ink.textAlign='center';
  ink.fillText(text,c.width/2,49,c.width);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});mat.userData.letters=true;
  const card=new T.Mesh(new T.PlaneGeometry(count*size,size*1.12),mat);
  card.position.set(x,y,z);card.name=text;g.add(card);
}
function mark(g,x,y){
  drum(g,coal,[[x,y,.068],.121,.124,.062,16,front]);
  torus(g,brass,[[x,y,.104],.109,.019]);
}
function slide(g,[x,y],key){
  const cell=action(g,key,[x*gridScale,y*gridScale,.065]);
  const live=!!cell.userData.trigger;
  drum(cell,live?jade:coal,[[0,0,.025],.245,.258,.069,22,front]);
  torus(cell,live?brass:oak,[[0,0,.068],.222,.021]);
  drum(cell,live?cream:brass,[[0,0,.099],.066,.085,.096,10,front]);bake(cell);
}
function matrix(g,value,stamp){
  const course=stamp?[]:route(value),pos=stamp?[+value[1],+value[2]]:course.at(-1);
  for(let x=0;x<=2;x++)for(let y=0;y<=2;y++){
    const direction=tacks.find(([,dx,dy])=>x===pos[0]+dx&&y===pos[1]-dy);
    slide(g,[x-1,1-y],direction?.[0]||'pin');
  }
  if(stamp){
    const tile=action(g,'spin',[(pos[0]-1)*gridScale,(1-pos[1])*gridScale,.28]);
    const model=place(tile,'printblock',{size:.00715});
    model.rotation.z=-Number(value[0])*Math.PI/2;
  }else{
    const path=course.map(([x,y],i)=>[(x-1)*gridScale,(1-y)*gridScale,.203+i*.006]);
    for(const [j,p] of path.slice(1).entries())rod(g,cream,[path[j],p,.044]);
    for(const [x,y,z] of path)drum(g,brass,[[x,y,z],.112,.111,.061,12,front]);
    const end=path.at(-1);star(g,cream,[[end[0],end[1],.299],.216]);
  }
  for(const d of sides){
    place(g,'cog',{at:[d*1.42,.6,.111],size:.0056});
    for(let i=0;i<3;i++)mark(g,d*1.412,.011-i*.338);
  }
}
function rhythm(g,{value,row}){
  const keys=[['soft','轻',jade],['hard','重',ruby],['rest','歇',coal]];
  for(const [i,[key,label,color]] of keys.entries()){
    const pad=action(g,key,[(i-1)*1.085,-.338,.054]);
    place(pad,'striker',{size:.00989,colors:{leather:color}});
    letters(pad,label,[0,0,.268,.33]);
  }
  for(let i=0;i<row.trace.length;i++){
    const x=(i-(row.trace.length-1)/2)*.648,beat=value[i],tint=keys.find(([,b])=>b===beat)?.[2];
    mark(g,x,.708);if(!beat)continue;
    drum(g,tint,[[x,.708,.118],.244,.244,.071,20,front]);
    torus(g,brass,[[x,.708,.154],.212,.018]);letters(g,beat,[x,.708,.162,.267]);
  }
}
function sequence(g,{value,row,seed}){
  const order=shuffled(row.trace.keys(),seed);
  if(order.every((j,i)=>j===i))order.reverse();
  const mid=(order.length-1)/2,dx=3.11/order.length;
  for(const [index,i] of order.entries()){
    const where=value.indexOf(String(i)),used=where!==-1;
    const x=((used?where:index)-mid)*dx;
    box(g,coal,[[(index-mid)*dx,.521,.068],[dx-.037,.811,.039],.067]);
    const key=action(g,`piece${i}`,[x,used?.526:-.452,.092]);
    const h=row.trace[i].length===3?.243:.315;
    box(key,oak,[[0,-.028,.044],[dx-.08,.699,.11],.049]);
    box(key,used?cream:jade,[[0,0,.121],[dx-.114,.61,.057],.041]);
    for(const d of sides)box(key,brass,[[0,.274*d,.149],[dx-.21,.024,.016]]);
    letters(key,row.trace[i],[0,0,.16,h,used?'#48261f':'#fff8da']);bake(key);
  }
}
function balance(g,{value}){
  const weights=values(value),sum=totals(value),tilt=T.MathUtils.clamp((sum[0]-sum[1])*.041,-.26,.26);
  prism(g,brass,[[[-.206,-.17],[0,.908],[.206,-.17]],.072,[0,0,.078]]);
  rod(g,brass,[[-1.08,.736-tilt,.169],[1.08,.736+tilt,.169],.041]);
  drum(g,coal,[[0,.738,.203],.104,.104,.084,12,front]);
  for(const d of sides){
    const x=1.05*d,y=.735+tilt*d;
    const pan=group(g,d<0?'左盘':'右盘',[x,y,.106]);
    for(const edge of sides)rod(pan,brass,[[0,0,.068],[edge*.623,-.539,.075],.016]);
    box(pan,brass,[[0,-.56,.052],[1.384,.119,.153],.034]);
    letters(pan,`${d<0?'左':'右'} ${sum[+(d>0)]}`,[0,-.317,.118,.236]);bake(pan);
  }
  for(const [i,n] of weights.entries()){
    const side=value[i],x=(i-(weights.length-1)/2)*slot;
    const weight=action(g,`weight${i}`,[x,-.915,.124]);
    const shade=side==='左'?ruby:side==='右'?jade:coal;
    place(weight,'mass',{size:.0097,colors:{jade:shade}});
    letters(weight,n,[0,.244,.298,.211]);letters(weight,side,[0,.799,.184,.217]);
  }
}
function confirm(g){
  const button=action(g,'press',[1.853,-.741,.076]);
  place(button,'striker',{size:.00599,colors:{leather:button.userData.trigger?ruby:coal}});
  letters(button,'印',[0,0,.164,.213]);
}
export function machine({c,file,seat}){
  const root=new T.Group(),{kind,rows}=c.jig;
  root.name=c.jig.title;root.userData.available=plateActions(c,file,seat).map(([,action])=>action);
  if(!file.shared[1-seat])root.userData.available=root.userData.available.filter(k=>k!=='press');
  const felt=palette[Math.floor((c.id-1)/10)];place(root,'folio',{size:.01,colors:{felt}});
  const value=file.rows[seat],row=rows[seat],seed=c.id+seat;
  if(kind==='print'||kind==='path')matrix(root,value,kind==='print');
  else ({echo:rhythm,load:balance,sort:sequence})[kind](root,{value,row,seed});
  confirm(root);bake(root);return root;
}
