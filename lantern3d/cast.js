import * as T from 'three';
import {face} from './faces.js';
import {group,bake,sides,tau} from './mesh.js';
import {leg,arm,mechanic,courier,plume} from './wardrobe.js';

export const moves=['Idle','Run','Jump','Knock','Reunion','Paddle','Dash','Carry'];
export function character(id){
  const boy=id===1,root=new T.Group();root.name=boy?'Yueyue':'Yiyi';
  const body=group(root,'Torso',[0,0,0]);
  const {head,ears,eyes}=face(body,boy),home=head.position.y;
  const limbs=sides.map(d=>({...leg(body,d,boy),...arm(body,d,boy),d}));
  const coat=boy?courier(body):{lamp:mechanic(body)},tail=plume(body,boy);
  bake(body);
  function pose(t,mode='Idle',cycle=t*11){
    const run=mode==='Run',air=mode==='Jump',hug=mode==='Reunion',dash=mode==='Dash';
    const stride=run?Math.sin(cycle):0,breath=Math.sin(t*2.4+id),bounce=Math.abs(stride)*.063;
    const blink=hug?.065:1-.94*Math.pow(Math.max(0,Math.cos(t*1.83+id*2.64)),156);
    const beat=mode==='Knock'?Math.max(0,1-Math.abs(t%1.6-.36)*9, .77-Math.abs(t%1.6-.72)*10):0;
    head.rotation.set(-.042+breath*.023+stride*.028,Math.sin(t*.98)*.055,hug?(boy?.14:-.14):0);
    head.position.y=home+breath*.011;
    body.position.y=bounce+(mode==='Paddle'?-.22:0);
    body.rotation.set(dash?.31:run?.09:0,.063*stride,0);
    tail.rotation.set(.071*Math.cos(cycle)+.068*breath,.135*Math.sin(t*2.14+id),.09*stride);
    if(boy){coat.cape.rotation.x=.11+Math.abs(stride)*.24+(dash?.38:0);coat.scarf.rotation.z=.22*breath}
    else coat.lamp.rotation.z=.07*stride;
    eyes.forEach(e=>e.scale.y=blink);
    ears.forEach((e,j)=>e.rotation.z=sides[j]*.082*Math.pow(Math.max(0,Math.sin(t*3.2+j)),9));
    limbs.forEach((limb,j)=>swing(limb,{mode,active:j===id,stride,air,beat,cycle}));
  }
  return {root,pose,tail,head};
}
function swing(l,{mode,active,stride,air,beat,cycle}){
  const {d,leg,foot,arm,elbow}=l;
  leg.rotation.x=air?.64*d:.81*stride*d;
  foot.rotation.x=air?.16:-.26*stride*d;
  arm.rotation.set(-.042-.73*d*stride,0,d*(air?1.1:.342));
  elbow.rotation.x=-.165-.25*Math.abs(stride);
  if(mode==='Knock'&&active){arm.rotation.x=-1.08-beat*.54;elbow.rotation.x=-.851+beat*.63}
  if(mode==='Reunion'||mode==='Carry'){arm.rotation.set(-1.2,0,-d*.12);elbow.rotation.x=-.42}
  if(mode==='Dash'){arm.rotation.x=.97;leg.rotation.x=.68*d}
  if(mode==='Paddle'){
    leg.rotation.x=-1.48;arm.rotation.set(-1+.52*Math.sin(cycle),0,d*.39);elbow.rotation.x=-.34;
  }
}

export function clipFor(actor,mode){
  const tracks=[],nodes=[],frames=48;
  const duration=({Run:.58,Jump:.88,Dash:.41,Knock:1.6,Paddle:1})[mode]||3;
  actor.root.traverse(n=>{if(n.isGroup&&n!==actor.root)nodes.push(n)});
  const times=[],records=nodes.map(()=>({quaternion:[],position:[],scale:[]}));
  for(let f=0;f<=frames;f++){
    const k=f===frames?0:f/frames;
    actor.pose(k*duration,mode,k*tau);times.push(duration*f/frames);
    nodes.forEach((node,i)=>Object.keys(records[i]).forEach(key=>records[i][key].push(...node[key].toArray())));
  }
  records.forEach((record,i)=>{
    for(const [key,values] of Object.entries(record)){
      const q=key==='quaternion',stride=q?4:3;
      if(key!=='quaternion'&&!values.some((v,j)=>Math.abs(v-values[j%stride])>.00001))continue;
      const Track=q?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
      tracks.push(new Track(nodes[i].name+'.'+key,times,values));
    }
  });
  return new T.AnimationClip(mode,duration,tracks);
}
