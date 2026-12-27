import {Color,InstancedMesh,MeshBasicMaterial,Object3D,OctahedronGeometry} from 'three';

const colors={rug:[0xffd085,0xffefd2],boards:[0xd7a06d,0xffe6af],wet:[0x91dbe5,0xf3fffe],
  water:[0x4fc3d2,0xe9ffff],stone:[0xbed4ce,0xffefd4],sand:[0xf6b35e,0xffe5a2],tile:[0xd96145,0xffb277]};
const count=10,span=.38,impactTime=.21,turn=Math.PI*2;
function marks(scene){
  const mesh=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial(),count);
  const dummy=new Object3D(),tint=new Color();
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  let start=-Infinity,height=0,radius=0;
  function scatter({floor,type},where,time){
    const wet=floor==='water'||floor==='wet',small=type==='step';
    if(small&&floor!=='water')return;
    mesh.position.copy(where);start=time;
    mesh.count=small?4:wet?count:6;
    height=small?.15:wet?.44:.19;radius=small?.034:wet?.058:.035;
    for(let i=0;i<mesh.count;i++)mesh.setColorAt(i,tint.setHex(colors[floor][i%2]));
    mesh.instanceColor.needsUpdate=true;
  }
  function draw(time,reset){
    if(reset)start=-Infinity;
    const u=(time-start)/span;
    mesh.visible=u>=0&&u<1;
    if(!mesh.visible)return;
    for(let i=0;i<mesh.count;i++){
      const a=turn*i/mesh.count+.18,r=.32+u*(.44+.18*(i%3));
      const y=4*u*(1-u)*height*(.73+.18*(i%3));
      const size=radius*(1-u*u);
      dummy.position.set(Math.cos(a)*r,.097+y,Math.sin(a)*r*.78);
      dummy.rotation.set(u*4,a,a+u*3);
      dummy.scale.set(size*.74,size*1.65,size*.67);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  return {scatter,draw};
}

export function contact(scene,seat){
  const dust=marks(scene);
  let last=-Infinity;
  return (frame,pivot,snap)=>{
    const {events,time,calm}=frame,event=events.find(e=>e.seat===seat);
    if(snap||calm)last=-Infinity;
    if(!calm&&event&&event.type!=='lift'){
      dust.scatter(event,pivot.position,time);
      if(event.type==='land')last=time;
    }
    dust.draw(time,calm||snap);
    const x=(time-last)/impactTime;
    return x>=0&&x<1?.084*Math.cos(5.8*x)*(1-x)**2:0;
  };
}
