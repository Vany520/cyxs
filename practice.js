import {action,revive,signal,FPS} from './adventure.mjs';
import {levels} from './levels.mjs';
import {paddle,markFork} from './river.mjs';
import {restartRun,tickRun,riddleFor,solve,sideQuest} from './extreme.mjs';
export function practice(level,receive){
 let i=0,lag=0,events=[],seq=0,paused=false,ended=false;
 const r={round:1};restartRun(r,level,true);
 const idle=()=>({x:0,z:0,held:false});let controls=[idle(),idle()];
 function record(ev,who){events.push([++seq,ev,who]);if(events.length>10)events.shift()}
 function sendFrame(){const s=r.s;receive({s,room:'practice',mode:s.won?'won':paused?'pause':r.puzzle?'riddle':'play',puzzle:riddleFor(r,i),present:[true,true],round:r.round,events,votes:['',''],pause:[paused,paused]})}
 return {begin:sendFrame,move(x,z,held,act){const s=r.s;if(s.boat||r.puzzle||s.trial?.buffer||s.won)return;controls[i]={x,z,held};if(act==='jump'||act==='dash')action(s.cats[i],act);if(act==='call'){const e=signal(s,i);record(e,i);if(e!=='plunge')s.ring[i]=190}if(act==='rescue')revive(s,i)},
  swap(){controls=[idle(),idle()];i=1-i;return i},
  tick(dt){if(ended||paused||r.s.won||r.puzzle||document.hidden)return;const relay=r.s.level===23&&r.s.stage===0&&r.s.gate.flight&&!r.s.gate.choice;
   lag+=dt*FPS*(relay?.4:r.s.gate.phase==='flight'?.74:1);while(lag>=1&&!r.s.won&&!r.puzzle){tickRun(r,controls,record);lag--}sendFrame()},
  visibility(h){if(h)controls=[idle(),idle()]},stop(){ended=true},leave(){ended=true},
  send(op,props){if(op==='pause')paused=props.value;
   if(op==='fork'&&!paused&&!r.puzzle)markFork(r.s,i,props.dir);
   if(op==='row'&&!paused&&!r.puzzle)paddle(r.s,props.id,record);
   if(['quest','dismiss','backToTrail'].includes(op)){sideQuest(r,i,{op,...props});paused=false;controls=[idle(),idle()];lag=0}
   if(['solve','share','undoVote'].includes(op)&&r.puzzle){if(op==='solve'){solve(r,i,{op,...props},record);if(r.puzzle)solve(r,1-i,{op,...props},record)}else if(op==='share'){solve(r,i,{op,...props},record);solve(r,1-i,{op,...props},record)}}
   if((op==='next'||op==='again')&&r.s.won){restartRun(r,op==='next'?Math.min(levels.length,r.s.level+1):r.s.level,true);lag=0;events=[];r.round++;controls=[idle(),idle()]}
   sendFrame()}
 }
}
