import {makeGame,step,operate,still,FPS} from '../core/game.mjs';
import {level,exists} from '../core/book.mjs';
import {sideAction,fresh,note} from '../core/memory.mjs';

export function practice(id,receive,emit){
  const v={s:makeGame(id),solo:true,mode:'play',paused:[false,false],round:1,...fresh()};
  let me=0,remainder=0,input=[still(),still()];
  function freeze(){
    input=[still(),still()];remainder=0;
    v.s.cats.forEach(p=>{p.walk=null;p.buf=0;p.queue=false});
  }
  function pause(value){
    v.mode=value?'pause':v.side?'side':'play';v.paused[me]=value;freeze();receive(v);
  }
  function change(to){
    if(!exists(to))return;
    v.s=makeGame(to);Object.assign(v,fresh());v.ms=null;v.round++;remainder=0;me=0;v.paused=[false,false];pause(false);
  }
  function send(op,data={}){
    if(op==='note'){note(v,me,data.text);receive(v)}
    if(op==='pause')pause(data.value);
    if(op==='again')change(v.s.id);
    if(op==='next'&&v.s.won)change(level(v.s.id).index+1);
    if(op==='row'&&v.mode==='play')operate(v.s,data.id,'row',emit);
    if(['quest','turn','return'].includes(op)&&['play','side'].includes(v.mode)){
      if(sideAction(v,op==='turn'?data.tile%2:me,{op,...data})){
        freeze();v.mode=v.side?'side':'play';
        if(v.memory)emit('memory',me);
      }
      receive(v);
    }
  }
  function move(x,z,held,cmd){
    if(v.mode!=='play')return;
    input[me]={x,z,held};if(cmd)operate(v.s,me,cmd,emit);
    if(v.s.boat&&['left','right'].includes(cmd))operate(v.s,1-me,cmd,emit);
  }
  function tick(dt){
    if(v.mode!=='play')return;
    remainder+=dt*FPS;
    while(remainder>=1&&!v.s.won){step(v.s,input,emit);remainder--}
    if(v.s.won){v.mode='won';v.ms=Math.ceil((v.s.finishAt??v.s.t)*1000/FPS);receive(v)}
  }
  return {send,move,tick,begin:()=>receive(v),visibility:hidden=>{if(hidden&&v.mode==='play')pause(true)},
    swap(){input=[still(),still()];me=1-me;return me}};
}
