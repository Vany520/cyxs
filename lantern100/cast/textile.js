import * as T from 'three';

const cloths=new Map(),relief=new Map(),surfaces=new Map();
const settings={
  fur:[.88,0,'pile',.98],wool:[.91,0,'weave',.49],cord:[.83,0,'ribs',.422],
  hide:[.54,.025,'hide',.25],matte:[.8,0],satin:[.54,0],brass:[.31,.46],
  pin:[.249,.239],lacquer:[.34,.06],lining:[.93,0,'weave',.32],iris:[.32,.035],
  glass:[.29,.19],glow:[.44,.08],silk:[.55,0,'weave',.23]
};
function rng(start){
  let seed=start;
  return ()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
}
export function canvas(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:true});
}
export function texture(source,srgb=true){
  const t=new T.CanvasTexture(source.canvas);
  if(srgb)t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function tuft(field,n,s){
  const {x,y,a,h,r,curl,depth}=s,cos=Math.cos(a),sin=Math.sin(a),reach=Math.ceil(h*.83);
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
    const t=(i*sin+j*cos)/h+.5;
    if(t<=0||t>=1)continue;
    const crest=4*t*(1-t),width=.41+r*crest*(1.33-t*.77);
    const u=(i*cos-j*sin+curl*crest)/width;
    if(Math.abs(u)>=1.65)continue;
    const k=(x+n+i)%n+((y+n+j)%n)*n;
    const ridge=Math.exp(-2.7*u*u)-.42*Math.exp(-4.3*(u-.89)**2);
    const peak=(ridge*depth+.042)*crest;
    field[k]=field[k]*(1-.46*crest)+peak;
  }
}
function pile(n){
  const rand=rng(96513),field=new Float32Array(n*n),f=Math.PI*2/n;
  for(let i=0;i<7800;i++){
    const x=Math.floor(rand()*n),y=Math.floor(rand()*n),large=i<3700;
    const wind=.72*Math.sin((x*7+y*5)*f)+.68*Math.sin((x*12-y*8)*f)+.43*Math.cos((x*13+y*14)*f);
    const h=(large?29:13)*(.49+rand()*.8),curl=h*(rand()-.5)*.56;
    const r=(large?3.7:1.18)*(.68+rand()*.71),depth=(large?.227:.102)*(.5+rand());
    tuft(field,n,{x,y,a:wind+(rand()-.5)*.84,h,r,curl,depth});
  }
  return field.map(v=>v+.38);
}
function weave(name,n){
  const data=new Float32Array(n*n),rand=rng(745);
  const yarn=x=>Math.sin(x*Math.PI*2/n);
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){
    const fine=(rand()-.5)*.28,stitch=yarn(32*u)*yarn(32*v);
    const x=u+.29*yarn(v*4+u*2),thread=yarn(24*x),rib=1-(1-thread)**2*.39;
    const cloth=stitch*.21+.15*(yarn(64*u)+yarn(64*v));
    const grain=fine+.12*yarn(u*23+v*37)*yarn(u*19-v*16)+.03*stitch;
    const val=name==='ribs'?.59*rib+cloth*.16+fine*.57:name==='hide'?grain:cloth+fine*.6;
    data[u+v*n]=.47+val*.48;
  }
  return data;
}
function yarn(kind){
  if(relief.has(kind))return relief.get(kind);
  const n=kind==='pile'?512:256,norm=canvas(n),albedo=canvas(n);
  const heights=kind==='pile'?pile(n):weave(kind,n),a=norm.createImageData(n,n),b=albedo.createImageData(n,n);
  const at=(x,y)=>heights[(x+n)%n+((y+n)%n)*n];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),du=(at(x-1,y)-at(x+1,y))*1.8,dv=(at(x,y+1)-at(x,y-1))*1.8;
    const m=127/Math.hypot(du,dv,1);
    a.data[i]=128+m*du;a.data[i+1]=128+m*dv;a.data[i+2]=128+m;a.data[i+3]=255;
    const value=244+(at(x,y)-.5)*(kind==='pile'?96:41);
    b.data[i]=b.data[i+1]=b.data[i+2]=value;b.data[i+3]=255;
  }
  norm.putImageData(a,0,0);albedo.putImageData(b,0,0);
  const result={map:texture(albedo),normalMap:texture(norm,false)};
  relief.set(kind,result);return result;
}
function material(name,fine){
  const opts={vertexColors:true,name};
  if(name==='glint')return new T.MeshBasicMaterial(opts);
  const [roughness,metalness,pattern,k]=settings[name];
  Object.assign(opts,{roughness,metalness});
  if(name==='lining')opts.side=T.DoubleSide;
  if(name==='glow')Object.assign(opts,{emissive:0xff9936,emissiveIntensity:.53});
  if(name==='brass'||name==='pin')Object.assign(opts,{emissive:0x7d3c11,emissiveIntensity:.21});
  if(pattern&&fine)Object.assign(opts,yarn(pattern),{normalScale:new T.Vector2(k,k)});
  return new T.MeshStandardMaterial(opts);
}
export function fabric(name,fine){
  const kind=!fine&&['fur','hide','wool','cord','silk','satin'].includes(name)?'matte':name;
  const key=kind+fine;
  if(!cloths.has(key))cloths.set(key,material(kind,fine));
  return cloths.get(key);
}
export function mapped(style,options,art){
  const {fine,name}=options;
  const key=name+fine;
  if(!surfaces.has(key)){
    const m=fabric(style,fine).clone();m.name=name;
    m.map=texture(art());m.map.wrapS=m.map.wrapT=T.ClampToEdgeWrapping;
    if(style==='fur'&&fine){
      m.normalMap=m.normalMap.clone();m.normalMap.repeat.set(3,.73);m.normalScale.setScalar(.91);
    }
    surfaces.set(key,m);
  }
  return surfaces.get(key);
}
