import {T,aqua,bake,blob,box,brass,cast,copper,cream,deep,dial,drum,flat,group,handle,hot,milk,
  moveTo,navy,place,plaque,red,rod,scarlet,sides,switchText,teal,thread,torus,wallText} from './parts.mjs';
import {workshop} from './workshop.mjs';
import {horizon,floor} from './horizon.mjs';
import {capacity} from '../rules/glass.mjs';
import {greenhouse,leaves,lotus} from './nursery.mjs';

const aquaGlass=new T.MeshStandardMaterial({color:0xc9f8ff,opacity:.146,transparent:true,depthWrite:false,roughness:.26});
const base=1.206,unit=.328,radius=.633;
function tank(g,i){
  const height=capacity[i]*unit+.848,x=(i-1)*1.955,z=-.971;
  const jar=group(g,'刻度舱',[x,base,z]);
  for(const y of [0,height]){
    drum(jar,teal,[[0,y,0],.73,.736,.274,30]);
    torus(jar,brass,[[0,y,0],.745,.044,flat]);
  }
  for(const d of sides)rod(jar,brass,[[d*radius,0,0],[d*radius,height,0],.044]);
  for(let j=0;j<=capacity[i];j++)box(jar,navy,[[-.303,.154+j*unit,.604],[j===4?.43:.223,.034,.051]]);
  plaque(jar,`${['大','中','小'][i]} ${capacity[i]}`,[[0,height,.782],.821,.376]);
  drum(jar,aquaGlass,[[0,height*.5,0],radius,radius,height,32]);
  rod(jar,milk,[[.312,.194,.552],[.312,height-.153,.552],.019]);
  const flow=group(jar,'水位',[0,.137,0]);
  drum(flow,0x159bb9,[[0,.5,0],.604,.604,1,30]);
  const light=group(jar,'浮灯');
  torus(light,aqua,[[0,0,0],.604,.03,flat]);
  if(i!==2){
    drum(light,brass,[[0,.025,0],.289,.232,.059,16]);
    blob(light,hot,[[0,.168,.198],[.161,.201,.16],null,12]);
  }
  bake(jar);bake(light);
  flow.scale.y=i===0?capacity[i]*unit:.005;
  return frame=>{
    const n=Number(frame.s.water[i]);
    flow.scale.y=moveTo(flow.scale.y,n*unit+.005,frame);
    light.position.y=flow.position.y+flow.scale.y;
  };
}
function wheels(g){
  const taps=['ab','bc','ca'].map((action,i)=>{
    const x=(i-1)*.634;
    const w=handle(g,action,[x,.993,.293]);
    cast(w,'valve',[[0,0,0],.535]);
    wallText(g,['大 › 中','中 › 小','小 › 大'][i],[[x,1.406,.201],.587,.205]);
    const show=switchText(g,Array.from({length:capacity[i]+1},(_,n)=>`${n}`),[[x,1.675,.199],.348,.281]);
    return frame=>{
      const n=+frame.s.water[i];show(n);
      w.rotation.z=moveTo(w.rotation.z,n*1.701,frame);
    };
  });
  return frame=>taps.forEach(fn=>fn(frame));
}
function machine(g){
  const cups=capacity.map((_,i)=>tank(g,i));
  box(g,deep,[[0,.537,-.895],[6.091,1.075,1.612],.189]);
  box(g,teal,[[0,.967,-.13],[2.168,1.908,.59],.107]);
  for(const d of sides){
    box(g,brass,[[d*1.009,.896,.154],[.053,1.674,.063],.026]);
    thread(g,copper,[[[d*2.576,.383,-.435],[d*2.959,.657,-.578],[d*2.844,2.341,-.596],[d*2.494,2.317,-.813]],.104]);
    leaves(g,[d*2.738,.209,-.026],.742);
  }
  return frame=>cups.forEach(fn=>fn(frame));
}
function vent(g){
  drum(g,teal,[[0,.991,-.337],.588,.749,1.976,22]);
  for(const y of [.269,.438,1.927])torus(g,brass,[[0,y,-.337],.658,.077,flat]);
  thread(g,copper,[[[-.485,1.569,-.28],[-.987,1.546,-.328],[-1.087,.149,-.206]],.11]);
  const pump=handle(g,'prime',[0,1.757,.344]);
  rod(pump,brass,[[0,0,0],[0,.467,0],.072]);
  rod(pump,scarlet,[[-.513,0,0],[.513,0,0],.109,16]);bake(pump);
  plaque(g,'排 气',[[0,1.306,.353],.668,.256]);
  dial(g,'drain',[[.37,.905,.434],.184,red,'回']);
  place(g,'globe',{at:[0,2.504,-.34],size:.0067});
  return frame=>{pump.position.y=moveTo(pump.position.y,frame.s.primed?1.489:1.855,frame)};
}
function gauge(g){
  box(g,deep,[[0,1.194,-.327],[1.553,2.413,.776],.118]);
  box(g,copper,[[0,1.597,.081],[.45,1.372,.066],.031]);
  for(let j=0;j<3;j++)wallText(g,`${j+3}`,[[0,1.171+j*.386,.119],.323,.326,'#183648','#fff2be']);
  const ring=group(g,'水线');torus(ring,hot,[[0,0,.178],.214,.039]);
  const lever=handle(g,'adjust',[.466,1.49,.199]);cast(lever,'valve',[[0,0,0],.441]);
  dial(g,'clamp',[[-.463,1.496,.207],.184,red,'夹']);
  return frame=>{
    ring.position.y=moveTo(ring.position.y,1.171+frame.s.mark*.386,frame);
    lever.rotation.z=moveTo(lever.rotation.z,frame.s.mark*2.09,frame);
  };
}
function pool(g){
  drum(g,teal,[[0,.362,-.71],1.706,1.516,.72,40]);
  drum(g,0x218e9d,[[0,.718,-.71],1.547,1.547,.082,40]);
  torus(g,brass,[[0,.767,-.71],1.639,.093,flat]);
  for(let i=0;i<6;i++)lotus(g,[1.103*Math.cos(i*.773-.405),.782,-.71-1.12*Math.sin(i*.773-.405)],.326);
  const scroll=handle(g,'haul',[0,.838,0]);
  const lines=sides.map(d=>{
    rod(g,teal,[[d*1.214,.268,-.441],[d*1.214,1.882,-.441],.068]);
    rod(g,brass,[[d*1.214,1.843,-.441],[d*.287,1.843,0],.042]);
    torus(g,copper,[[d*.287,1.841,0],.097,.032]);
    const line=group(scroll,'吊绳',[d*.287,.036,0]);
    rod(line,deep,[[0,0,0],[0,1,0],.018]);return line;
  });
  rod(scroll,cream,[[-.395,0,0],[.395,0,0],.138,18]);
  for(const d of sides)rod(scroll,copper,[[d*.231,0,0],[d*.303,0,0],.151,12]);
  torus(scroll,brass,[[0,.181,0],.152,.032]);bake(scroll);
  return frame=>{
    const {s}=frame;scroll.visible=!s.done;
    scroll.position.y=moveTo(scroll.position.y,s.fixed?1.097:.468,frame);
    for(const line of lines)line.scale.y=1.809-scroll.position.y;
    scroll.position.z=frame.calm?0:.012*Math.sin(frame.time*2.13);
  };
}
export function build({level}){
  const {root,posts:p,complete,animate}=workshop(level);
  horizon(root,2);floor(root,level.size,[0xbdd4bd,0xcadebd,deep]);greenhouse(root);
  for(const d of sides){
    rod(root,copper,[[d*4.89,.057,-1.55],[d*2.438,.057,-3.829],.079]);
    for(const x of [1.192,1.398])box(root,teal,[[d*x,.009,1.688],[.071,.02,9.64]]);
  }
  box(p.fern,deep,[[0,.447,-.268],[2.194,.863,1.286],.087]);
  leaves(p.fern,[.363,.832,-.167],1.21);
  animate(machine(p.tanks),wheels(p.tanks),gauge(p.gauge),vent(p.vent),pool(p.pool));
  return complete({tanks:[0,.465,.21],vent:[-.257,.841,.413,.508],gauge:[0,.744,.129],pool:[0,.829,.688],fern:[-.332,1.053,.287]});
}
