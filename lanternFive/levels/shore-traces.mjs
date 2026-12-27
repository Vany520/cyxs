import {T,blob,flat,group,thread,torus} from '../../lantern100/view/craft.js';
import {foam,surf} from './marina.mjs';

const limit=28,life=14,floor=.052,waterTime=1.78,sprayTime=.72;
const colors=[new T.Color(0xcc8045),new T.Color(0xaa7259)],fade=new T.Color(0xffd799);
const reach=5.6,protectedBank=-2.74;
function footprints(g){
  const sole=new T.Shape();
  sole.moveTo(-.089,.145);sole.bezierCurveTo(-.21,-.233,-.028,-.301,.093,-.199);
  sole.bezierCurveTo(.166,-.071,.076,.081,.079,.152);sole.quadraticCurveTo(-.01,.265,-.089,.145);
  const geo=new T.ShapeGeometry(sole,5).rotateX(-Math.PI/2);
  const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),limit);
  mesh.frustumCulled=false;mesh.name='沙印';mesh.visible=false;mesh.count=0;
  const layer=group(g,'滩涂');layer.userData.baked=true;layer.add(mesh);
  const dummy=new T.Object3D(),tint=new T.Color();
  return (prints,time)=>{
    mesh.count=prints.length;mesh.visible=mesh.count>0;
    if(!mesh.visible)return;
    for(const [i,m] of prints.entries()){
      const age=(time-m.born)/life;
      dummy.position.set(m.x,floor,m.z);dummy.rotation.y=m.face;
      dummy.scale.setScalar(m.size*(1-.24*age));dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.copy(colors[m.seat]).lerp(fade,age*age));
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  };
}
function leave(prints,{seat,type,side},frame){
  const p=frame.players?.[seat];
  if(!p||p.item||p.rest||p.hop||type==='lift')return;
  const face=p.face||0;
  for(const foot of type==='land'?[-1,1]:[side?1:-1]){
    const x=p.x+Math.cos(face)*foot*.154,z=p.z-Math.sin(face)*foot*.154;
    prints.push({x,z,face:face+foot*.124,seat,born:frame.time,size:seat?1.03:.921});
    if(prints.length>limit)prints.shift();
  }
}
function lip(g){
  const edge=group(g,'抹去脚印的浪边');
  const line=Array.from({length:29},(_,i)=>[(i-14)*.441,0,.087*Math.sin(i*1.73)]);
  thread(edge,surf,[line,.224,46]);thread(edge,foam,[line.map(([x,y,z])=>[x,y,z+.186]),.073,46]);
  for(const [x,,z] of line)blob(edge,foam,[[x,.088,z+.266],[.076,.052,.136],null,7]);
  return (v,bank)=>{
    edge.visible=v>=0&&v<=1;
    if(!edge.visible)return;
    edge.position.set(bank?1.794:0,.072,reach*(v*2-1));
    edge.scale.set(bank?.71:1,.28,1);
  };
}
function sandwalk(g,id){
  const draw=footprints(g),wash=id===24?lip(g):null;
  let lastTide,start=-Infinity,prints=[];
  return (s,f,reset)=>{
    if(reset){prints=[];start=-Infinity}
    else if(wash&&s.tide&&s.tide!==lastTide)start=f.time;
    lastTide=s.tide;
    const v=(f.time-start)/waterTime,front=reach*(Math.min(1,v)*2-1),bank=s.tide===3;
    wash?.(v,bank);
    prints=prints.filter(m=>f.time-m.born<life&&(m.born>=start||m.z>front||bank&&m.x<protectedBank));
    if(!reset)for(const e of f.events||[])leave(prints,e,f);
    draw(prints,f.time);
  };
}
function ripples(g){
  const rings=[0,1].map(()=>{
    const ring=group(g,'潮石涟漪');
    torus(ring,foam,[[0,0,0],.73,.025,flat]);torus(ring,surf,[[0,0,0],.52,.019,flat]);
    return {ring,born:-Infinity};
  });
  return (_,f,reset)=>rings.forEach((entry,seat)=>{
    const {ring}=entry,p=f.players?.[seat];
    if(reset)entry.born=-Infinity;
    else if(p&&!p.item&&f.events?.some(e=>e.seat===seat&&e.type==='land')){
      ring.position.set(p.x,floor,p.z);entry.born=f.time;
    }
    const age=(f.time-entry.born)/sprayTime;ring.visible=age>=0&&age<1;
    if(!ring.visible)return;
    ring.scale.setScalar(.45+age);ring.position.y=floor-.066*age**3;
  });
}
export function shoreTraces(g,id){
  const draw=[22,29].includes(id)?ripples(g):sandwalk(g,id);
  let then=Infinity,epoch;
  return (s,f)=>{
    draw(s,f,f.calm||f.epoch!==epoch||f.time<then);
    then=f.time;epoch=f.epoch;
  };
}
