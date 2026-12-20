import * as T from 'three';
import {group,box,drum,blob,paint,torus,rod,bake,star,thread,flat,sides} from './mesh.js';
import {landmark,cottage,brass,glow,ice,ink,jade,red,lantern,bloom} from './landmarks.js';
import {gates,branchX,center,splitWidth,bank} from '../river.mjs';

const colors=[
  [0x5c5298,0xffb784,0x946189,0x633c66,0xffd38d,0x365480],
  [0x498dc0,0xffefd2,0x84b7c8,0x5295a8,0xffefb0,0x187883],
  [0x625ba8,0xffb3ae,0xab829f,0x6070a1,0xffdb8b,0x874568],
  [0x172355,0x997eb3,0x735588,0x39436a,0xffc582,0x283561],
  [0x141848,0x85becc,0x4d5b8c,0x414483,0xffda9e,0x39436d]
];
function sky(root,pal){
  const [zenith,edge,haze,deep]=pal.map(c=>new T.Color(c));
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{zen:{value:zenith},edge:{value:edge},mist:{value:haze},deep:{value:deep}},
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform vec3 zen,edge,mist,deep;
      void main(){vec3 d=normalize(v);float h=d.y+.235;
      vec3 col=mix(mix(deep,mist,smoothstep(-.82,.05,h)),edge,smoothstep(-.21,0.,h));
      col=mix(col,zen,smoothstep(-.005,.51,h));gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
      }`});
  const dome=new T.Mesh(new T.SphereGeometry(96,32,24),mat);dome.renderOrder=-10;root.add(dome);
  return dome;
}
function city(g,l,pal){
  const cloud=l.ch===4;
  for(const d of sides)for(let j=0;j<15;j++){
    const y=Math.sin(j*71+d)*3-5,x=d*(15+4*Math.sin(j*3.1)),z=15-j*6;
    const h=6+Math.floor(4*Math.cos(j*7.54+d));
    if(cloud||l.ch===1){
      for(let i=0;i<4;i++)blob(g,cloud?0x91addb:0x457977,[[x+Math.sin(i)*2,y-2+i,z+Math.cos(i)*2],[2.9,2.8,3.58],null,9]);
      if(cloud)star(g,j%2?glow:ice,[[x,y+4,z],.83,5]);
      else drum(g,0x49977c,[[x,y+2,z],.04,3,7,8]);
    }else{
      const a=group(g,'Roofs',[x,y-h*.47,z]);cottage(a,j%3?pal[5]:0x91465b,[h,j%2?glow:ice]);
      a.rotation.y=-d*.93;a.scale.set(1.4,1.35,1.36);a.updateMatrix();
      for(const m of [...a.children]){m.applyMatrix4(a.matrix);g.add(m)}g.remove(a);
    }
    if(j%3===0){
      rod(g,pal[5],[[x,y-14,z],[x,y+4,z],.19]);
      thread(g,ink,[[[x,y+3,z],[x,y+1.45,z-7],[x,y+3,z-14]],.054]);
      for(let i=0;i<7;i++)blob(g,i%2?glow:ice,[[x,y+2.96-1.57*Math.sin(i*.45),z-i*2],[.16,.24,.16],null,8]);
    }
  }
  bake(g);
}
function dust(root,l){
  const g=group(root,'Fireflies');
  let seed=l.index+19;const rng=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  for(let j=0;j<180;j++){
    const a=[(rng()-.5)*49,rng()*22-8,12-rng()*59],r=.027+rng()*.064;
    if(j%7===0)star(g,glow,[a,r*2.4]);else blob(g,j%2?glow:ice,[a,[r,r,r],null,5]);
  }
  return bake(g);
}
export function harbor(root,l,me){
  const mode=l.index===39&&!me?0:l.ch,pal=colors[mode],dome=sky(root,pal);
  root.fog=new T.FogExp2(pal[2],.029);
  const cityscape=group(root,'Harbor'),motes=dust(root,l);
  const focal=landmark(root,l,[9.6,-1.47,-9.21]);
  const photo=document.getElementById('art'+(11+mode));
  if(!photo?.naturalWidth)city(cityscape,{...l,ch:mode},pal);
  const texture=photo?new T.Texture(photo):null;
  if(texture){
    texture.colorSpace=T.SRGBColorSpace;
    if(photo.complete)texture.needsUpdate=true;
    else photo.addEventListener('load',()=>texture.needsUpdate=true,{once:true});
  }
  const far=group(root,'Horizon');
  for(let j=-6;j<=6;j++){
    const h=10+8*Math.cos(j*1.92+l.index);
    box(far,pal[5],[[j*5,-12,-32],[4.85,h+15,4.85]]);
    drum(far,pal[5],[[j*5,h*.5-1.1,-32],0,3.53,7,4,[0,.785,0]]);
  }
  bake(far);
  function background(camera,orbit){
    if(!texture||!photo.naturalWidth)return;
    const ratio=camera.aspect/(photo.naturalWidth/photo.naturalHeight);
    texture.repeat.set(Math.min(1,ratio)*.96,Math.min(1,1/ratio)*.96);
    texture.offset.set((1-texture.repeat.x)*(.5+Math.sin(orbit.yaw)*.33),(1-texture.repeat.y)*.7);
    root.background=texture;dome.visible=false;far.visible=false;cityscape.visible=false;
    const narrow=camera.aspect<.93;
    focal.g.scale.setScalar(narrow?.62:1);
    focal.g.position.set(narrow?5.57:9.22,narrow?-.32:-1.37,narrow?-12.9:-9.2);
    if(l.index===39)focal.g.position.z+=Math.sin(orbit.focus.z*.21)*3;
  }
  function draw(s,i,t){
    const p=s.boat?{x:s.boat.x,y:0,z:-s.boat.d}:s.cats[i];
    const y=s.boat?0:l.rows[s.cats[i].pad].y;
    motes.position.set(p.x+.78*Math.cos(t*.62),y+.68*Math.sin(t*.94),p.z+1.34*Math.sin(t*.44));
    far.position.set(.72*p.x,y,p.z);
    cityscape.position.set(p.x*.66,y,p.z*.82);focal.animate(t);
    if(l.index===39)focal.g.position.z=-13+Math.sin(t*.36)*6;
  }
  return {draw,dome,background,texture};
}
function waterway(root){
  const g=group(root,'Stream');
  box(g,0x4095a2,[[0,-.47,-59],[54,.74,169]]);
  for(let j=-4;j<43;j++){
    const d=j*3,x=center(d);
    for(const q of sides){
      const px=x+(bank+splitWidth(d)*.45+1.81)*q;
      blob(g,j%3?0x39968a:0x4b8e64,[[px,.1,-d],[2.27,.86,2.42],null,9]);
      if(j%3===0)lantern(g,[px,.85,-d]);
      else bloom(g,j%2?0xff9187:0xfff5ae,[px,.97,-d,.63,-.86]);
      const h=(j*1.41)%6;
      box(g,0x78c4cb,[[x+q*h,-.074,-d+q*.21],[1.32,.075,.12]]);
    }
    if(splitWidth(d)>0)blob(g,0x4c8c75,[[x,.12,-d],[.57*splitWidth(d),.6,2.1],null,10]);
  }
  for(const [j,gate] of gates.entries())for(const x of j===2?[branchX(gate.d,-1),branchX(gate.d,1)]:[gate.x]){
    for(const q of sides){
      const a=x+q*2.22;drum(g,jade,[[a,1.63,-gate.d],.14,.21,3.38]);lantern(g,[a,3.25,-gate.d]);
    }
    torus(g,glow,[[x,3.12,-gate.d],2.22,.12,null,Math.PI]);star(g,glow,[[x,5.38,-gate.d],.54,5]);
  }
  bake(g);
}
export function river(root){
  waterway(root);
  const g=group(root,'Ferry'),oars=[];
  blob(g,0x85484b,[[0,.05,0],[1.91,.59,2.76]]);blob(g,brass,[[0,.28,0],[1.91,.46,2.74]]);
  box(g,0xaf6553,[[0,.54,0],[3.2,.32,2.55],.12]);lantern(g,[0,.53,-2.11]);
  for(const d of sides){
    const o=group(g,'Oar',[d*1.13,1.25,.12]);oars.push(o);
    rod(o,ink,[[0,0,0],[d*1.13,-1.07,0],.074]);blob(o,red,[[d*1.18,-1.14,0],[.43,.63,.086],[0,0,d*.73]]);
    bake(o);
  }
  bake(g);
  return (s,me,t)=>{
    const b=s.boat;g.position.set(b.x,Math.sin(t*3)*.056,-b.d);g.rotation.y=-b.angle;
    oars.forEach((o,i)=>o.rotation.x=.93*Math.sin(Math.min(1,(s.t-b.last[i])/52)*Math.PI*2));
  };
}
