import {T,brass,drum,flat,glow,group,star,torus} from '../../lantern100/view/craft.js';
import {space} from '../core/path.mjs';
import {green,pearl} from './studio.mjs';
import {aqua,cherry,lemon} from './midway.mjs';

const duration=1.46,count=36,reach=.647;
const palette=[cherry,lemon,aqua,pearl];
function shower(g){
  const stand=group(g,'巡游礼花');stand.userData.baked=true;
  const paper=new T.InstancedMesh(new T.BoxGeometry(.096,.051,.182),new T.MeshBasicMaterial(),count);
  paper.name='环线彩纸';paper.visible=false;paper.frustumCulled=false;stand.add(paper);
  const dummy=new T.Object3D(),tint=new T.Color();
  for(let j=0;j<count;j++)paper.setColorAt(j,tint.setHex(palette[(j+Math.floor(j/5))%palette.length]));
  let start=-Infinity,from;
  return (f,launch,reset)=>{
    if(reset||f.calm)start=-Infinity;
    else if(launch){start=f.time;from=launch}
    const t=(f.time-start)/duration;
    paper.visible=t>=0&&t<1;
    if(!paper.visible)return;
    for(let i=0;i<count;i++){
      const a=i*2.398,r=t*(1.522+.391*(i%5)),h=4*t*(1-t)*(1.97+.304*(i%6));
      const {x,z}=from[i%2].position;
      dummy.position.set(x+Math.cos(a)*r,.12+h,z+Math.sin(a)*r*.75);
      dummy.rotation.set(t*7+a,t*8+i,t*5-a);dummy.scale.setScalar(Math.min(1,6*(1-t)));
      dummy.updateMatrix();paper.setMatrixAt(i,dummy.matrix);
    }
    paper.instanceMatrix.needsUpdate=true;
  };
}
function medallion(g,[x,z,c]){
  drum(g,green,[[x,.064,z],.301,.293,.061,12]);
  torus(g,brass,[[x,.098,z],.264,.047,flat]);
  const starlet=star(g,c,[[x,.106,z],.201,5]);starlet.rotation.x=flat[0];starlet.scale.z=.084;
  const lamp=group(g,'踏灯',[x,.132,z]);lamp.visible=false;
  drum(lamp,glow,[[0,0,0],.222,.222,.036,12]);
  torus(lamp,glow,[[0,0,0],.41,.027,flat]);
  return lamp;
}
function under(player,pads){
  if(!player||player.hop||player.item)return;
  return pads.find(({position:p})=>Math.hypot(p.x-player.x,p.z-player.z)<reach);
}
function concert(g,pads){
  const release=shower(g);
  let together=false,epoch,then=Infinity;
  return f=>{
    const a=under(f.players?.[0],pads),b=under(f.players?.[1],pads);
    const both=!!(a&&b&&a!==b),reset=epoch!==f.epoch||then>f.time||Boolean(f.key);
    for(const n of pads)n.visible=n===a||n===b;
    release(f,both&&!together?[a,b]:null,reset);
    epoch=f.epoch;then=f.time;together=both;
  };
}
export function parade(g,level,inner){
  const {id}=level,area=space(level),pads=[];
  const radius=id===32?4.7:id===34?2.182:3.534,z0=id===32?-.165:.15;
  for(const r of [radius-.29,radius])torus(g,inner?green:pearl,[[0,.052,z0],r,.037,flat]);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=radius-.151,x=r*Math.cos(a),z=r*Math.sin(a)+z0;
    if(area.free({x,z}))pads.push(medallion(g,[x,z,inner?cherry:lemon]));
  }
  return concert(g,pads);
}
