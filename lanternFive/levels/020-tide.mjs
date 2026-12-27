import {Mesh,PlaneGeometry,ShaderMaterial} from 'three';

// 近水的长波和碎波错向行进，远端逐渐露出海湾背景。
const vertexShader=`
varying vec2 cell;
void main(){
  cell = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}`;

const fragmentShader=`
uniform float clock;
varying vec2 cell;
float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float wash(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.0-2.0*f);
  float a=mix(hash(i),hash(i+vec2(1,0)),f.x);
  float b=mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x);
  return mix(a,b,f.y);
}
void main(){
  float t=clock*.25;
  vec2 p=cell+vec2(0.0,-4.0);
  float swell=wash(p*vec2(.42,1.5)+vec2(-t,.38*t));
  float depth=smoothstep(-16.0,-2.0,p.y+2.3*swell);
  float chop=wash(p*vec2(1.4,7.5)+vec2(t,-1.6*t)+swell);
  float ripples=wash(p*vec2(2.75,22.0)-vec2(t,t)+chop);
  vec3 ink=mix(vec3(.18,.52,.78),vec3(.12,.72,.76),depth);
  vec3 color=mix(ink,vec3(.55,.94,.90),smoothstep(.30,.95,swell)*.53);
  color+=.13*(chop-.5)+.09*(ripples-.5);
  float gleam=smoothstep(.65,.85,.60*chop+.40*ripples);
  float sun=exp(-.094*(p.x+1.2)*(p.x+1.2));
  color=mix(color,vec3(.97,1.0,.95),gleam*(.45+.5*sun));
  color+=sun*smoothstep(.55,.95,ripples)*vec3(.33,.19,.06);
  gl_FragColor=vec4(color,smoothstep(-18.0,-11.0,p.y+swell*.75));
}`;

export function tide(root){
  const clock={value:0};
  const shader=new ShaderMaterial({uniforms:{clock},vertexShader,fragmentShader,transparent:true,depthWrite:false});
  // 远岸仍在 z=-18，向近岸延伸，避免竖屏时露出水底的天空贴图。
  const sea=new Mesh(new PlaneGeometry(93,46).rotateX(-Math.PI/2).translate(0,0,9),shader);
  sea.name='潮水';
  sea.position.set(0,-1.12,-4);
  root.add(sea);
  return time=>{clock.value=time};
}
