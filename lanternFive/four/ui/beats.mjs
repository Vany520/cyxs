import {popup,kind} from '../../ui/paper.mjs';
import {context} from './pieces.mjs';
import {impression} from '../story/proofs.mjs';
import {solved} from '../core/plates.mjs';

const beatMs=475;
export function strike(io,w,beat){
  if(beat==='歇')return;
  io.audio.play(w,{name:'option',data:{option:beat==='轻'?'cuff':'knock'}});
}
function markBeat(io,w,{row,index,pattern,track}){
  const beats=row.querySelectorAll('[data-sound]');
  beats[index-1]?.classList.remove('beat');
  beats[index]?.classList.add('beat');
  const beat=pattern[index];
  if(!beat||beat==='歇')return;
  if(!track)return strike(io,w,beat);
  io.audio.play(w,{name:'option',data:{option:beat==='轻'?'rimSoft':'rimFirm'}});
}
function pressed(button,on){
  button?.setAttribute('aria-pressed',String(on));
  if(button?.dataset.side==='both')button.querySelector('span').textContent=on?'停止合听':'合听两道声纹';
}
function hearing(ctx,side){
  const {c,file,seat,other}=ctx;
  if(c.jig.kind!=='echo')return [];
  if(side==='both')return solved(file)?file.rows:[];
  if(side==='mine'&&!file.shared[other])return [];
  return [impression(c,side==='mine'?seat:other).view];
}
export function listening(session,io){
  let task,button;
  function stop(){
    if(!button)return;
    clearTimeout(task);
    pressed(button,false);button=null;
    for(const cell of popup().querySelectorAll('.beat'))cell.classList.remove('beat');
  }
  function play({side,act}){
    const patterns=hearing(context(session),side);
    if(act==='listenPalm'){
      const control=document.getElementById('palmSound');
      if(button===control||!patterns.length)return stop();
      stop();button=control;pressed(control,true);
      const playNext=index=>{
        if(document.hidden||!control.checkVisibility()||index>=patterns[0].length)return stop();
        strike(io,session.world,patterns[0][index]);
        task=setTimeout(()=>playNext(index+1),beatMs);
      };
      return playNext(0);
    }
    const area={mine:'.matchTrace',other:'.reference',both:'.matchedProof'}[side];
    const target=popup().querySelector(area);
    const clicked=target?.querySelector('.listen');
    if(!clicked||button===clicked||!patterns.length)return stop();
    stop();button=clicked;
    const length=Math.max(...patterns.map(pattern=>pattern.length));
    function tick(index){
      if(document.hidden||kind()!=='casebook'||index>=length)return stop();
      const live=popup().querySelector(area);
      const rows=live?.querySelectorAll('.tokens.echo');
      if(!live?.querySelector('.listen')||rows.length!==patterns.length)return stop();
      button=live.querySelector('.listen');pressed(button,true);
      rows.forEach((row,track)=>markBeat(io,session.world,{row,index,pattern:patterns[track],track}));
      task=setTimeout(()=>tick(index+1),beatMs);
    }
    tick(0);
  }
  popup().addEventListener('close',stop);
  document.addEventListener('visibilitychange',stop);
  return {play,stop};
}
