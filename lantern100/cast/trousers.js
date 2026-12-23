import * as T from 'three';
import {bead,form,gauss,mix,part,patch,pipe,raised,scale,sides,smooth,soft,stitch,tau} from './sculpt.js';
import {fold,strap,yellow} from './notions.js';

const indigo=0x34314c;
const overall=[[108,68,43,46],[122,68,46,48],[143,65,52,54],[163,62,55,57],
  [191,60,59,64],[202,60,60,68],[221,60,60,76],[257,58,58,84],[294,53,53,75],[327,44,44,66]];
const breeches=[[96,49,30,37],[119,48,31,38],[138,47,32,37],[155,46,33,38],
  [182,45,35,42],[214,43,38,46],[232,42,39,48],[244,41,41,49],[260,41,41,58],[283,40,40,59]];
const shape=(b,t)=>smooth(b?breeches:overall,t);
function drape(b,a,y){
  const center=b?135:147,k=gauss((y-center)/33),side=Math.sin(a);
  const ripples=1.12*Math.cos(7*a+y*.076)+.72*Math.sin(10*a-y*.094);
  const hem=gauss((y-center+19)/16)*ripples;
  const diagonal=Math.sin((y+side*22)*.187)*gauss((y+side*17-center-24)/29);
  return (hem+diagonal+.67*k*Math.cos(3*a+y*.144))*(b?.49:1.54);
}
function clothPoint(d,b,[u,slice]){
  const [y,cx,w,z]=slice,a=tau*u-Math.PI/2;
  const top=soft((y-(b?244:191))/(b?24:41)),inflation=drape(b,a,y);
  const leg=Math.max(0,cx+(w+inflation)*Math.sin(a)),hip=Math.sin(Math.PI*u)*(cx+w);
  const x=mix(leg,hip,top),depth=z+inflation;
  const pressed=b?0:soft((y-137)/56)*soft(-Math.sin(a)*1.54);
  const thigh=raised(Math.cos(a),1-.71*pressed);
  const front=mix(thigh,raised(Math.cos(Math.PI*u),.91),top);
  const foldShadow=.093*gauss(x/15)*gauss((y-(b?219:189))/40);
  const lining=b?0:.17*gauss(x/22)*gauss((y-205)/15);
  const shade=1+lining-foldShadow-.18*gauss((y-113)/14)+inflation*.025-.12*gauss((y-319)/9);
  return [d*x,y,front*depth,b?indigo:yellow,shade,d*u,y/315];
}
function seams(g,b,d){
  const line=Array.from({length:16},(_,i)=>{
    const [x,y,z]=clothPoint(d,b,[.5,shape(b,.06+i*.057)]);
    return [x+d*.3,y,z];
  });
  pipe(g,b?'wool':'cord',[b?0x292337:0xf1af0d,line,1.08]);
  stitch(g,b?0x9a6b50:0xffde4c,[line.map(([x,y,z])=>[x,y,z+2.5]),.64,6.3]);
}
function pocket(g,d){
  const edge=(u,v)=>{
    const x=32+61*u,slice=shape(false,.702+.191*(v+.16*(2*u-1)**4*(1-v)));
    const angle=1-Math.asin(x/(slice[1]+slice[2]))/Math.PI;
    const [,y,z]=clothPoint(d,false,[angle,slice]);
    return [x*d,y,z-3.35,0xffca1c];
  };
  patch(g,'cord',[19,12,edge,{flip:d>0,tile:[.88,.64]}]);
  const path=[[0,1],[0,.23],[.035,.04],[.18,0],[.5,0],[.82,0],[.965,.04],[1,.23],[1,1],[.5,1],[0,1]];
  const hem=path.map(([u,v])=>edge(u,v).slice(0,3));
  pipe(g,'cord',[0xffd634,hem,2.4]);
  stitch(g,0xc77816,[hem.map(([x,y,z])=>[x*.973,y+1,z-2.81]),.81,5]);
  const slit=[[.416,.956],[.352,.898],[.292,.844],[.245,.824],[.192,.805],[.152,.785]];
  const edgeAt=k=>slit.map(([u,v])=>clothPoint(d,false,[u,shape(false,v+k)]).slice(0,3));
  pipe(g,'cord',[fold,edgeAt(0),2.35]);
  pipe(g,'cord',[0xffd540,edgeAt(-.012),2.93]);
}
export function trousers(body,b){
  const g=part(body,'Dungarees');
  for(const d of sides){
    const memo=[];
    patch(g,b?'wool':'cord',[64,58,(u,v,j)=>{
      const slice=memo[j]??=shape(b,v);
      return clothPoint(d,b,[u,slice]);
    },{flip:d<0,tile:b?[2,1.5]:[5,2]}]);
    seams(g,b,d);
    if(!b)pocket(g,d);
  }
  if(!b){
    const center=Array.from({length:24},(_,i)=>{
      const [x,y,z]=clothPoint(1,false,[0,shape(false,.48+i*.022)]);return [x,y,z+.38];
    });
    pipe(g,'cord',[0xe9a008,center,1.2]);
    stitch(g,0xc98012,[center.slice(11).map(([x,y,z])=>[x+4,y,z]),.92,5.2]);
  }
  return g;
}
export function cuff(g,hip,d){
  const rows=[[94,46,45],[97,48,48],[114,48,49],[122,46,47]].map(([y,w,z])=>[y-hip,w,z,6*d]);
  form(g,'cord',[yellow,rows]);
  for(const y of [99,118])bead(g,'hide',[strap,[6*d,y-hip,0],48,4.35,[Math.PI/2,0,0],1.02]);
}
// Two stitched halves share exactly the same weight on the centre seam.
function skin(mesh,bones,b){
  const geo=mesh.geometry,p=geo.attributes.position,indices=[],weights=[];
  for(let j=0;j<p.count;j++){
    const x=p.getX(j)/scale,y=p.getY(j)/scale;
    const f=soft(((b?284:315)-y)/(b?61:103)),side=soft((x+18)/36);
    indices.push(0,1,2,0);weights.push(1-f,f*(1-side),f*side,0);
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const item=new T.SkinnedMesh(geo,mesh.material);item.name=mesh.name;
  item.castShadow=item.receiveShadow=true;item.frustumCulled=false;
  mesh.parent.add(item);mesh.removeFromParent();item.bind(bones,new T.Matrix4());
}
export function fit(g,rig,b){
  rig.body.updateMatrixWorld(true);
  const joints=new T.Skeleton([rig.body,...rig.limbs.map(l=>l.leg)]);
  for(const mesh of [...g.children])skin(mesh,joints,b);
  return joints;
}
