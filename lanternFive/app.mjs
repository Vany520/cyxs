import {el,setup,flash} from '../lanternBox/ui/ink.mjs';
import {game} from './core/session.mjs';
import {names} from './core/gifts.mjs';
import {channel} from './core/channel.mjs';
import {stage} from './view/stage.mjs';
import {controls} from './ui/controls.mjs';
import {commandDesk} from './ui/actions.mjs';
import {hud} from './ui/hud.mjs';
import {footfalls} from './view/footfalls.mjs';
import {soundscape} from './ui/audio.mjs';
import {consent,kind,popup,team,hide} from './ui/paper.mjs';

const session={world:game.create(),seat:0,mode:'solo',code:'',photos:[]};
const ready=()=>['playing','solo'].includes(session.mode);
const maxDt=.12,seconds=1000,hz=60;

function notifications(){
  let epoch=0,notice=0,proposal=null;
  function reset(){
    const w=session.world;
    epoch=w.epoch;notice=w.notice.index;proposal=null;
  }
  function refresh(){
    if(!ready())return;
    const {world:w,seat}=session;
    if(epoch!==w.epoch){hide();reset();flash('')}
    if(proposal!==w.request?.serial){
      proposal=w.request?.serial;
      if(w.request)consent(session);
      else if(kind()==='consent')hide();
    }
    if(w.notice.index!==notice){
      notice=w.notice.index;
      if(w.notice.gift)flash(`收进手账 · ${names[w.notice.gift]}`);
      else if(w.notice.seat==null||w.notice.seat===seat)flash(w.notice.text);
    }
  }
  return {reset,refresh};
}
function advance(dt){
  if(session.mode!=='solo'||popup().open)return;
  const steps=Math.ceil(dt*hz);
  for(let i=0;i<steps;i++)game.tick(session.world,dt/steps);
}
function begin(){
  setup();const scene=stage(el('world'),el('puzzle')),display=hud(),note=notifications();
  const feet=footfalls(),audio=soundscape();
  function change(message){
    ui.release();feet.reset();note.reset();flash(message);scene.rig.reset();desk.reset();
    if(ready())hide();else team(session);
  }
  const transport=channel(session,change,flash);
  const ui=controls({run:(...args)=>desk.run(...args),send:transport.send,rig:scene.rig});
  const desk=commandDesk(session,{...transport,ui,audio,rig:scene.rig});
  transport.resumeRoom();
  popup().addEventListener('cancel',e=>{e.preventDefault();desk.run('dismiss')});
  let last=performance.now();
  function frame(now){
    const dt=Math.max(0,Math.min(maxDt,(now-last)/seconds));last=now;
    ui.step();advance(dt);note.refresh();display(session);desk.redraw();
    const events=feet(session.world);
    audio.frame(session,events,{popup:popup().open,yaw:scene.rig.yaw});
    const calm=audio.calm;
    el('game').classList.toggle('still',calm);
    const live=scene.draw(session,session.mode==='solo'&&popup().open?0:dt,{events,calm});
    desk.place(live);
    el('boot').hidden=true;requestAnimationFrame(frame);
  }
  frame(last);
}
try{begin()}catch(error){
  console.error(error);el('boot').textContent='场景载入失败，请用支持 WebGL 2 的浏览器打开。';
}
