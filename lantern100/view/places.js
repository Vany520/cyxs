import {T,box,blob,drum,rod,star,torus,thread,flat,sides,group,bake,staticGroup,radial,spindle,
  pot,bloom,stringLights,glow,ice,red,ink,milk,brass,mint,leaf,rust,oak,cocoa,jade,honey,sky,
  rose,stack,dialFace,lantern,prism} from './craft.js';
import {prop} from './props.js';
import {arcPoint} from '../core/spin.mjs';
import {between,mix} from '../core/motion.mjs';
import {FPS} from '../core/game.mjs';
import {preview} from '../core/devices.mjs';

const lightBeam=new T.MeshBasicMaterial({color:0xffef88,transparent:true,opacity:.19,depthWrite:false});
const pane=new T.MeshBasicMaterial({color:0x91cdf1,transparent:true,opacity:.15,depthWrite:false});
const progress=(s,item)=>item?Math.min(1,(s.t-item.at)/62):0;
export function bayWindow(g,[x,y,z],r){
  const base=group(g,'拱窗',[x,y,z]);
  for(const d of sides){
    box(base,oak,[[d*r,1.5,0],[.36,3.3,.46],.076]);
    box(base,honey,[[d*(r-.22),1.5,.011],[.109,3.33,.49],.031]);
    box(base,oak,[[d*r*.51,1.5,0],[.095,3.15,.139]]);
    rod(base,oak,[[0,3,0],[d*r*.701,3+r*.702,0],.065]);
  }
  box(base,oak,[[0,3,0],[r*2,.153,.19]]);box(base,oak,[[0,1.52,0],[.15,3,.198]]);
  box(base,pane,[[0,1.51,-.112],[2*r,3,.02]]);
  torus(base,oak,[[0,3,0],r,.225,null,Math.PI]);torus(base,brass,[[0,3,.062],r-.213,.055,null,Math.PI]);
  box(base,oak,[[0,0,.106],[r*2+.79,.285,.8],.062]);
  box(base,honey,[[0,.15,.15],[r*2+.861,.106,.924],.038]);
  bake(base);return base;
}
function shelves(g,d){
  const u=staticGroup(g,'藏书架',[d*6.49,0,-2.2]);u.rotation.y=-d*.82;
  for(let n=0;n<4;n++){
    const y=n*1.89;
    box(u,oak,[[0,y-.094,0],[4.78,.197,1.26],.053]);
    for(let j=0;j<10;j++){
      const h=1.31+.34*Math.cos(j*17+n),x=.426*(j-4.5),c=[rust,ink,jade,cocoa,honey][(n+j)%5];
      box(u,c,[[x,h/2,.064],[.396,h,.99],.049]);
      box(u,brass,[[x,h*.772,.573],[.282,.055,.04]]);
      box(u,brass,[[x,h*.222,.573],[.282,.055,.04]]);
    }
  }
  sides.forEach(q=>box(u,oak,[[2.26*q,2.579,0],[.21,6.27,1.25]]));
}
export function attic(root,l){
  const c=l.rows.at(-1),g=staticGroup(root,'阁楼工坊',[c.x,c.y,c.z-2.58]);
  bayWindow(g,[0,.14,0],4.094);
  const floor=staticGroup(root,'地板',[0,-2.64,1]);
  for(let j=-8;j<=8;j++)box(floor,j%2?0x945237:0x97583d,[[0,0,j*1.526],[33,.24,1.512]]);
  box(g,oak,[[0,-2.12,-.434],[36,4.149,.825]]);
  for(const d of sides){
    box(g,0x517e78,[[d*4.809,2.958,-.74],[1.153,9.12,1.021],.144]);
    box(g,oak,[[d*9.32,3.89,4.199],[.381,13.386,11.769],.032,[0,-d*.226,0]]);
    box(g,0x98523a,[[d*13,3.42,-1.065],[6,13.296,1.218]]);
    for(let j=0;j<8;j++)box(g,oak,[[d*(4.67+j*.81),2.135,-.578],[.039,12.451,.209]]);
    box(g,oak,[[d*6.95,-.781,1.344],[2.942,.29,2.126],.092]);
    stack(g,[d*6.95,-.64,1.348],7);pot(g,[d*7.09,1.83,1.274],rose);
  }
  for(const d of sides){
    shelves(g,d);pot(g,[d*3.41,.346,.44],rose);
    box(g,rust,[[d*7.49,3,-1.25],[6.62,11,1.16]]);
    rod(g,oak,[[d*9.9,.02,0],[0,9.4,0],.37]);
    box(g,oak,[[d*4.7,-1.858,4.75],[2.325,3.015,2.411],.076]);
    stack(g,[d*4.7,-.35,4.75],d>0?5:3);lantern(g,[d*3.441,.356,.13]);
  }
  stringLights(g,[[-5,5.42,.671],[5,5.42,.671]]);
  prop(g,'letter',[[.7,.427,.486],1.1,-.4]).rotation.x=-1.48;
  const runner=staticGroup(root,'案头',[0,0,2.65]);
  stack(runner,[-4.45,.01,-1.69],3);pot(runner,[4.735,0,-1.956]);
  prop(runner,'plane',[[4.43,.239,1.837],1.076,-1]);
  prop(runner,'letter',[[-.21,.058,2.049],1.45,-.31]).rotation.x=-1.56;
  const sun=group(g,'透光百叶',[-3.81,3.103,.317]);
  for(let j=0;j<9;j++)box(sun,j%2?oak:rust,[[1.813,-.159-j*.301,0],[3.65,.278,.091],.04,[.31,0,0]]);
  bake(sun);sun.visible=l.event==='window';
  const shaft=drum(g,lightBeam,[[-.326,1.7,2.6],1.08,1.712,5.11,18,[1.02,0,-.839]]);
  return s=>{const t=progress(s,s.places[0]);sun.scale.y=1-.97*t;shaft.visible=t>.25};
}
function archGarden(g){
  torus(g,leaf,[[0,2.63,0],2.85,.211,null,Math.PI]);
  for(const d of sides){
    rod(g,oak,[[d*2.85,0,0],[d*2.85,2.65,0],.15]);
    for(let j=0;j<6;j++)box(g,milk,[[d*(3.224+j*.511),.61,-.241],[.36,1.591,.19],.101]);
    box(g,honey,[[d*4.51,.971,-.411],[3.075,.201,.221]]);
    pot(g,[d*2.83,0,.13],rose);
  }
  for(let j=0;j<20;j++){
    const a=j*Math.PI/19,x=Math.cos(a)*2.82,y=Math.sin(a)*2.82+2.65;
    blob(g,leaf,[[x,y,0],[.461,.406,.427],null,8]);bloom(g,j%2?rose:milk,[x,y,.36,.252]);
  }
}
export function garden(root,l){
  const c=l.rows.at(-1),g=staticGroup(root,'花房',[c.x,c.y,c.z-2.995]);archGarden(g);
  box(g,0x65955a,[[0,-2.62,4.775],[44,.611,24.261]]);
  for(let j=0;j<11;j++)box(g,j%2?0x9dbfa1:0xafd0a4,[[0,-2.22,j*1.48],[13.3,.18,1.456],.063]);
  for(const d of sides){
    box(g,0x6b9559,[[d*5.976,-1.469,7.163],[2.801,1.952,17.066],.46]);
    box(g,0x7fa76a,[[d*3.929,-1.74,.298],[5.03,3.032,1.081],.184]);
  }
  for(const d of sides){
    for(let j=0;j<7;j++){
      const x=d*(6.62+.671*Math.sin(j)),z=j*2;
      blob(g,j%2?leaf:0x529964,[[x,-.43,z],[1.28,1.41,1.36],null,10]);
      for(let n=0;n<4;n++)bloom(g,[0x9592ee,rose,milk][(n+j)%3],[x+.567*Math.sin(n*12),.79+.36*Math.cos(n*5),z+n*.343,.416,-.72]);
    }
    if(l.event==='quilt')prop(g,'pillow',[[d*1.352,.577,1.343],1.91,d*.21]);
  }
  const fold=staticGroup(root,'被角',[0,0,2.65]);fold.visible=l.event==='quilt';
  for(let j=-4;j<=4;j++)blob(fold,j%2?mint:0xffd8b1,[[j*.88,.01,-1.925],[.61,.37+.15*Math.sin(j*2),.873],null,10]);
  const tuck=l.event==='quilt'?bedtime(root,c):null;
  return s=>{fold.scale.y=1-.934*progress(s,s.places[0]);tuck?.(s)};
}
function bedtime(root,c){
  const soft=staticGroup(root,'床中央的枕垫',[c.x,c.y+.072,c.z]);
  box(soft,milk,[[0,0,0],[1.46,.155,1.18],.075]);
  box(soft,rose,[[0,.079,0],[1.31,.128,1.06],.062]);
  const toy=prop(root,'pig',[[0,0,0],1.167]);
  return s=>{
    soft.visible=s.stage===1;toy.visible=s.finishAt!=null;
    if(!toy.visible)return;
    const f=Math.min(1,(s.t-s.finishAt)/88),p=s.cats[0];
    toy.position.set(mix(p.x,c.x,f),c.y+.709+.48*Math.sin(f*Math.PI)+.179*(1-f),mix(p.z+.42,c.z,f));
    toy.rotation.set(-.13*f,.571*(1-f),-.123*f);
  };
}
function sandcastle(g,[x,y,z]){
  const c=0xe5a356;
  box(g,c,[[x,y+.379,z],[2.18,.817,1.71],.18]);
  for(const d of sides)for(const f of sides){
    const a=x+d*.851,b=z+f*.657;
    drum(g,0xf7bf79,[[a,y+.63,b],.31,.471,1.26,10]);
    drum(g,0xe6984e,[[a,y+1.503,b],.032,.391,.551,10]);
  }
  box(g,oak,[[x,y+.29,z+.877],[.509,.617,.09],.037]);prop(g,'flag',[[x,y+1.47,z],1.44]);
}
export function shore(root,l){
  const g=staticGroup(root,'潮池',[0,-.24,0]),a=l.rows.at(-1);
  const water=lagoon(root,a.z-3.8);
  blob(g,0xf2c07b,[[-5.97,-.15,-3.74],[2.38,.37,2.164]]);
  sandcastle(g,[-5.99,.11,-3.74]);prop(g,'bucket',[[4.52,.587,1.293],1.083]);
  for(const d of sides)for(let j=0;j<7;j++){
    const x=d*(6.18+Math.cos(j*4)*1.06),z=6.75-j*2.134;
    blob(g,j%2?0x9e7964:0xc19370,[[x,-.034,z],[.967,.446,.749],null,9]);
    if(j%2)prop(g,'shell',[[x,.207,z],.746,j]);
  }
  const foam=staticGroup(root,'浪花',[0,-.045,0]);
  for(let j=-17;j<=17;j++){
    const x=j*.443,z=a.z-2.132+.261*Math.sin(x*2);
    blob(foam,0xe5fcf7,[[x,0,z],[.42,.08,.213],null,8]);
  }
  const dam=staticGroup(root,'贝壳堤',[0,0,0]);
  for(let n=0;n<7;n++)prop(dam,'shell',[[-.582+n*.421,.147,.14-n*.175],.62,.652]);
  const trough=staticGroup(root,'沙沟',[0,0,0]);
  thread(trough,0x4abfcb,[[[-2.96,-.281,1.883],[-1.957,-.284,1.692],[.482,-.284,.84],[.56,-.36,-1.5]],.331]);
  const trail=Array.from({length:26},()=>blob(root,0xc38a57,[[0,0,0],[.108,.012,.162],null,7]));
  trail.forEach(m=>m.visible=false);let n=0,prev=[null,null];
  return s=>{
    const t=s.t/FPS;foam.position.z=Math.sin(t*1.46)*.35;water(t);
    dam.visible=l.event==='beach'&&s.places.length>=2;trough.visible=l.event==='beach'&&!!s.places.length;
    s.cats.forEach((p,i)=>{
      if(!p.on||p.pad||Math.floor(p.step/1.69)===prev[i])return;
      prev[i]=Math.floor(p.step/1.69);const step=trail[n++%trail.length];step.visible=true;
      step.position.set(p.x+(n%2?.143:-.143),p.y+.035,p.z);step.rotation.y=p.angle;
    });
  };
}

function lagoon(root,far){
  const g=staticGroup(root,'退潮线',[0,-.163,0]),w=82;
  const surface=new T.PlaneGeometry(w,18-far,58,37),pos=surface.attributes.position,colors=[];
  for(let j=0;j<pos.count;j++){
    const u=pos.getX(j),v=pos.getY(j),wave=Math.sin(u*2.54+v*1.816)*Math.sin(v*4.14);
    const c=new T.Color(0x34c3c4).lerp(new T.Color(0x2b94c7),.37+.29*Math.sin(v*.267)+wave*.22);
    c.toArray(colors,3*j);pos.setZ(j,wave*.027);
  }
  surface.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const water=new T.Mesh(surface,new T.MeshBasicMaterial({vertexColors:true}));
  water.name='潮线';water.rotation.x=-Math.PI/2;water.position.z=(18+far)/2;root.add(water);water.position.y=-.182;
  for(let j=0;j<275;j++){
    const x=14.459*Math.sin(j*853.71),z=far+(9-far)*((j*331)%389)/389;
    blob(g,j%4?0x6bdace:0xedffed,[[x,.021,z],[.117+.231*Math.abs(Math.sin(j)),.014,.033],null,6]);
  }
  return t=>{g.position.x=Math.sin(t*.68)*.41;g.position.y=-.161+Math.sin(t)*.027};
}
