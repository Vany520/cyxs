import {aqua,bake,blob,box,brass,cast,copper,cream,deep,dial,drum,front,group,handle,hot,milk,
  moveTo,navy,place,plaque,red,rod,scarlet,sides,stringLights,switchText,teal,thread,torus,wallText} from './parts.mjs';
import {workshop} from './workshop.mjs';
import {horizon,floor} from './horizon.mjs';
import {coast,mast} from './coast.mjs';
import {bearings,calls,pulse} from '../rules/wind.mjs';

const beats=['轻','重','歇'];
function mark(g,x){
  const well=group(g,'报格',[x,1.898,.103]);
  box(well,cream,[[0,0,0],[.298,.317,.046],.022]);
  const values=[drum(well,teal,[[0,0,.044],.067,.067,.058,16,front]),
    box(well,scarlet,[[0,0,.049],[.218,.077,.046],.022]),torus(well,deep,[[0,0,.04],.097,.023])];
  const active=box(well,hot,[[0,-.19,.05],[.282,.046,.034]]);
  return (text,lit)=>{values.forEach((v,i)=>{v.visible=beats[i]===text});active.visible=lit};
}
function code(g,seat){
  const marks=Array.from({length:4},(_,i)=>mark(g,(i-1.5)*.362));
  let chime=0,since=-Infinity;
  return ({s,time,calm})=>{
    const {phase}=s,heard=seat===0?phase===1:phase===3;
    if(chime!==s.chime){chime=s.chime;since=time}
    const show=s.phase===4||heard?calls[seat]:phase%2?s.beats:'';
    const focus=heard&&!calm?Math.floor((time-since)/pulse):-1;
    marks.forEach((fn,j)=>fn(show[j],j===focus));
  };
}
function horn(g,seat){
  mast(g,seat?1:-1);
  box(g,seat?teal:scarlet,[[0,1.079,-.395],[1.991,2.122,.94],.173]);
  for(const y of [.201,1.669,2.113])box(g,brass,[[0,y,-.289],[2.028,.058,.765],.026]);
  const flare=handle(g,'listen',[0,2.924,-.442]);
  cast(flare,'horn',[[0,0,0],1.688,[.274,0,seat?.281:-.172]]);
  const strip=code(g,seat);
  const pads=['soft','firm','rest'].map((a,i)=>dial(g,a,[[(i-1)*.476,1.301,.161],.174,[teal,red,deep][i],beats[i]]));
  const buttons=[['listen','听'],['erase','清'],['answer','发']].map(([a,label],i)=>{
    const key=handle(g,a,[(i-1)*.467,.853,.148]);
    plaque(key,label,[[0,0,.028],.318,.25]);return key;
  });
  for(const d of sides)rod(g,navy,[[d*.808,.369,.079],[d*.808,1.55,.083],.046]);
  plaque(g,seat?'东':'西',[[seat?.962:-.962,2.205,.081],.389,.4]);
  return frame=>{
    const {s}=frame,answer=s.phase===(seat?1:3);
    const listen=s.bearing===2&&s.phase<4&&Number(s.phase>=2)===seat;
    strip(frame);pads.forEach(n=>{n.visible=answer});
    buttons[0].visible=listen;buttons[1].visible=answer&&!!s.beats;buttons[2].visible=answer&&s.beats.length===4;
  };
}
function vane(g){
  drum(g,deep,[[0,1.89,-.478],.079,.162,3.72,16]);
  for(const y of [2.274,2.446,3.472])drum(g,brass,[[0,y,-.478],.104,.109,.091,16]);
  blob(g,hot,[[0,3.774,-.478],[.149,.144,.149]]);
  box(g,navy,[[0,1.19,-.238],[1.547,1.427,.61],.182]);
  const board=switchText(g,bearings,[[0,1.648,.105],1.317,.317]);
  const turn=handle(g,'gust',[0,1.193,.167]);place(turn,'cog',{size:.0056});
  const arm=group(g,'风袋',[0,3.286,-.478]);
  for(const v of [-.295,.295])rod(arm,cream,[[0,0,0],[.692,v,0],.027]);
  const sock=group(arm,'双尾');
  for(let j=0;j<6;j++){
    const r=.388-j*.037;
    drum(sock,j%2?milk:scarlet,[[.773+j*.373,0,0],r,r-.037,.38,24,[0,0,Math.PI/2]]);
  }
  for(const d of sides)thread(sock,scarlet,[[[2.795,d*.1,0],[3.212,d*.141,.135],[3.59,d*.283,0]],.061]);
  bake(sock);bake(arm);
  return frame=>{
    const {s,time,calm}=frame;board(s.bearing);
    arm.rotation.y=moveTo(arm.rotation.y,[Math.PI,-1.01,0][s.bearing],frame);
    turn.rotation.z=moveTo(turn.rotation.z,s.bearing*1.41,frame);
    sock.rotation.z=calm?0:.051*Math.sin(time*3.67);
  };
}
function receiver(g){
  box(g,copper,[[0,.889,-.437],[1.91,1.733,.919],.163]);
  box(g,navy,[[0,1.243,.076],[1.587,.714,.185],.076]);
  const lamps=sides.map(d=>{
    place(g,'cog',{at:[d*.465,1.982,-.149],size:.0091});
    return blob(group(g,'回声'),aqua,[[d*.454,1.981,-.078],[.086,.086,.046]]);
  });
  const paper=handle(g,'release',[0,1.374,.208]);
  box(paper,milk,[[0,0,0],[1.062,.543,.064],.022]);
  wallText(paper,'● ━ ○ ●',[[0,.058,.037],.887,.229,'#993e42','#fff6d7']);
  wallText(paper,'● ● ━ ○',[[0,-.149,.037],.887,.173,'#1d554d','#fff6d7']);
  return ({s})=>{lamps.forEach((n,i)=>{n.visible=s.phase>=2+i*2});paper.visible=s.phase===4&&!s.done};
}
function chart(g){
  for(const d of sides)rod(g,navy,[[d*.553,0,-.067],[0,1.448,-.264],.069]);
  cast(g,'objective',[[0,1.72,-.478],.802]);
  rod(g,brass,[[0,1.509,-.401],[0,2.146,-1.946],.273]);
}
export function build({level}){
  const {root,posts:p,complete,animate}=workshop(level);
  horizon(root,3);floor(root,level.size,[0xbb7749,0xcf9357,0x63362c]);
  animate(coast(root),horn(p.west,0),horn(p.east,1),vane(p.vane),receiver(p.receiver));
  chart(p.chart);
  stringLights(root,[[-6.87,4.59,-1.231],[6.87,4.59,-1.231]],true);
  for(const d of sides)box(root,cream,[[d*6.817,.019,2.882],[.051,.035,5.802]]);
  return complete({west:[0,.51,.171],east:[0,.51,.171],vane:[0,.705,.213],receiver:[0,.696,.158],chart:[0,1.138,.013]});
}
