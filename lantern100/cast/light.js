import * as T from 'three';
import {canvas,texture} from './textile.js';

// A few broad reflectors for the curved leather, glazed eyes and metalwork.
function softbox(){
  const w=256,h=w/2,data=new Float32Array(w*h*4);
  const pane=(x,y,[u,v,a,b])=>Math.abs(x-u)<a&&Math.abs(y-v)<b;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w,v=j/h;
    let light=.12+.4*v;
    if(pane(u,v,[.679,.627,.058,.083]))light=5.6;
    if(pane(u,v,[.858,.532,.018,.149]))light=7.3;
    if(pane(u,v,[.21,.72,.168,.074]))light=4;
    if(pane(u,v,[.747,.37,.15,.024]))light=1.8;
    data.set([light,light*.978,light*.95,1],4*(j*w+i));
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;return map;
}
function contact(){
  const p=canvas(256,64);p.translate(128,32);p.scale(128,32);
  const ramp=p.createRadialGradient(0,0,0,0,0,1);
  for(const [t,c] of [[0,'#391711ad'],[.22,'#44201872'],[.59,'#5e332e25'],[1,'#6a454200']])ramp.addColorStop(t,c);
  p.fillStyle=ramp;p.fillRect(-1,-1,2,2);
  const map=texture(p);map.wrapS=map.wrapT=T.ClampToEdgeWrapping;return map;
}
export function portraitLights(scene){
  const key=new T.DirectionalLight(0xffebd9,1.96);key.position.set(-3,5,5);
  const fill=new T.DirectionalLight(0xffeddf,.47);fill.position.set(5,2,3);
  const rim=new T.DirectionalLight(0xffecda,2.79);rim.position.set(-2,3,-5);
  const lights=new T.Group();lights.add(key,fill,rim,new T.HemisphereLight(0xfffafa,0xffdccb,1.27));
  const env=softbox(),map=contact(),shades=new T.Group();scene.add(lights,shades);
  const paper=new T.Color(0xf2eae9),blueprint=new T.Color(0x183244);
  const mats=[.54,.81].map(opacity=>new T.SpriteMaterial({map,opacity,transparent:true,depthWrite:false}));
  function ground(x,b){
    const shadow=new T.Group();shades.add(shadow);shadow.position.set(x,0,0);
    for(const d of [-1,0,1]){
      const oval=new T.Sprite(mats[+!!d]);shadow.add(oval);
      oval.position.set((b?.16:.235)*d,d?.002:.034,0);
      oval.scale.set(d?.66:2.23,d?.079:.232,1);
    }
    return shadow;
  }
  function enable(visible,wire=false){
    lights.visible=visible;shades.visible=visible&&!wire;
    scene.environment=visible&&!wire?env:null;scene.environmentIntensity=.256;
    if(visible)scene.background=wire?blueprint:paper;
  }
  function release(){env.dispose();map.dispose();mats.forEach(m=>m.dispose())}
  enable(true);return {enable,ground,release,clear:()=>shades.clear()};
}
