import {cue,sample,movementKey} from './foley.mjs';
import {isLetter} from '../levels/letters.mjs';
import {atmosphere} from './weather.mjs';
import {outings} from '../core/outings.mjs';
import {echoLight} from '../core/play.mjs';

const master=.68,fade=.028,roomRate=16000,roomFade=.34,voiceLimit=7,roomLimit=3;
const defaults={motion:86,space:62,ui:76};
export const gainFor=value=>Math.min(1,Math.max(0,Number(value)||0)/100)**2;
export function placement(a,b,yaw){
  const x=b.x-a.x,z=b.z-a.z;
  const pan=(x*Math.cos(yaw)-z*Math.sin(yaw))*.11;
  return {pan:Math.min(.68,Math.max(-.68,pan)),gain:Math.max(.22,1/(1+.26*Math.hypot(x,z)))};
}
export function channelFor(name,key){
  return ['option','canvas','toy','wave'].includes(name)||['bell','dull'].includes(key)?'motion':'ui';
}
function ramp(node,value,seconds=fade){
  const param=node.gain,now=node.context.currentTime;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
  else{param.cancelScheduledValues(now);param.setValueAtTime(param.value,now)}
  param.linearRampToValueAtTime(value,now+seconds);
}
function bus(ctx,target,initial){
  const node=ctx.createGain();node.gain.value=initial;node.connect(target);return node;
}
function memory(ctx){
  const cache=new Map(),rooms=new Map();
  function store(id,data,rate){
    const buffer=ctx.createBuffer(1,data.length,rate);
    buffer.copyToChannel(data,0);
    const bank=typeof id==='number'?rooms:cache;
    bank.set(id,buffer);
    if(rooms.size>roomLimit)rooms.delete(rooms.keys().next().value);
    return buffer;
  }
  function prepare(id,attach){
    if(rooms.has(id)){
      const buffer=rooms.get(id);rooms.delete(id);rooms.set(id,buffer);
      attach(buffer);return;
    }
    const stream=atmosphere(id,roomRate);
    let job;
    function chunk(){
      const deadline=performance.now()+3;
      do{
        const result=stream.next();
        if(result.done)return attach(store(id,result.value,roomRate));
      }while(performance.now()<deadline);
      job=setTimeout(chunk,0);
    }
    job=setTimeout(chunk,0);
    return ()=>clearTimeout(job);
  }
  return {prepare,read:id=>cache.get(id)||store(id,sample(id,ctx.sampleRate),ctx.sampleRate)};
}
function background({voice,prepare}){
  let request=null,current=null,target=0,cancel;
  return (id,volume)=>{
    if(request===id){
      if(target!==volume)current?.adjust(volume);
      target=volume;return;
    }
    cancel?.();current?.retire(roomFade);current=null;target=volume;request=id;
    if(id)cancel=prepare(id,buffer=>{
      if(request!==id||current)return;
      current=voice(id,'space',{buffer});current.adjust(target);
    });
  };
}
function voices(ctx,buses){
  const {read,prepare}=memory(ctx),playing=new Set();
  function voice(id,channel,{gain=1,pan=0,buffer}={}){
    const loop=!!buffer;
    const source=ctx.createBufferSource(),level=bus(ctx,buses[channel],loop?0:gain);
    const stereo=ctx.createStereoPanner?.();
    source.buffer=buffer||read(id);source.loop=loop;
    if(!loop)source.playbackRate.value=.969+Math.random()*.062;
    if(stereo){stereo.pan.value=pan;source.connect(stereo);stereo.connect(level)}
    else source.connect(level);
    function retire(delay=fade){
      playing.delete(retire);ramp(level,0,delay);source.stop(ctx.currentTime+delay);
    }
    source.onended=()=>{source.disconnect();stereo?.disconnect();level.disconnect();playing.delete(retire)};
    if(!loop){
      if(playing.size>=voiceLimit)playing.values().next().value();
      playing.add(retire);
    }
    source.start();
    return {id,retire,adjust:value=>ramp(level,value,roomFade)};
  }
  return {voice,prepare,stop:()=>playing.forEach(end=>end())};
}
function graph(ctx,settings){
  const out=bus(ctx,ctx.destination,master),limit=ctx.createDynamicsCompressor();
  limit.threshold.value=-8;limit.knee.value=4;limit.ratio.value=10;
  limit.attack.value=.002;limit.release.value=.16;limit.connect(out);
  const tracks={};
  for(const [key,value] of Object.entries(settings))tracks[key]=bus(ctx,limit,gainFor(value));
  const bank=voices(ctx,tracks),weather=background(bank);
  function quiet(off){
    ramp(out,off?0:master);
    if(off){bank.stop();weather(null,0)}
  }
  return {quiet,weather,voice:bank.voice,adjust:key=>ramp(tracks[key],gainFor(settings[key]))};
}

function responses(){
  let epoch,mode,notice,notes,seq,offer,pair;
  const respond=playFeedback();
  return (session,emit)=>{
    const {world:w,seat}=session,other=w.players[1-seat];
    const same=epoch===w.epoch&&mode===session.mode;
    const line=w.thread?.at(-1),active=w.pair?.phase==='active'?w.pair:null;
    if(same&&w.offer&&w.offer.by!==seat&&w.offer.serial!==offer)emit('bell',w.offer.by);
    if(same&&active&&active.serial!==pair)emit(active.action==='five'?'seal':'cloth',seat);
    respond(w,emit);
    if(same&&line&&line.seq!==seq&&line.seat!==seat)emit(line.kind==='share'?'paper':'bubble',line.seat);
    seq=line?.seq;offer=w.offer?.serial;pair=active?.serial;
    if(same&&notes<w.notes.length&&w.notes.slice(notes).some(isLetter))emit('letter',seat);
    else if(same&&notice!==w.notice.index){
      if(w.notice.gift)emit('letter',seat);
      else if(w.online&&w.notice.seat===seat&&other.item){
        const key=cue(w,{name:'canvas',data:{type:'act',key:other.item}});
        emit(key,other.seat);
      }
    }
    epoch=w.epoch;mode=session.mode;notice=w.notice.index;notes=w.notes.length;
  };
}
function playFeedback(){
  let last='',light=-1;
  return (w,emit)=>{
    const g=w.pair?.play;
    if(!g){last='';light=-1;return}
    const key=`${w.pair.serial}:${g.step}`,sound=outings[g.id].sound;
    const reply=echoLight(g,w.elapsed),beats=[sound,'dull','pop'];
    if(reply>=0&&reply!==light)emit(beats[reply],g.turn);
    if(g.last&&key!==last){
      const soundKey=g.type==='echo'?beats[g.last.slot]:sound;
      emit(g.done?'letter':soundKey,g.last.seat);
    }
    last=key;light=reply;
  };
}
function device(settings){
  let ctx,mix,muted=false;
  const active=()=>mix&&!muted&&!document.hidden;
  function unlock(){
    if(muted||document.hidden||!window.AudioContext)return;
    try{
      if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});mix=graph(ctx,settings)}
      if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    }catch{muted=true}
  }
  for(const event of ['keydown','pointerdown','touchend','click'])window.addEventListener(event,unlock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{
    mix?.quiet(muted||document.hidden);
    if(ctx&&!document.hidden)unlock();
  });
  function toggle(){
    muted=!muted;if(!muted)unlock();mix?.quiet(muted||document.hidden);
    if(active()&&settings.ui)mix.voice('tap','ui');
  }
  return {active,toggle,get mix(){return mix},get muted(){return muted}};
}
export function soundscape(){
  const settings={...defaults},media=matchMedia('(prefers-reduced-motion: reduce)');
  const respond=responses(),audio=device(settings);
  let override=null,tone='air';
  function set(key,value){
    if(key==='calm'){override=!!value;return}
    if(key==='tone'&&['air','soft','off'].includes(value)){
      tone=value;
      const name=movementKey({type:'lift',side:0,floor:'rug'},tone);
      if(audio.active()&&settings.motion&&name)audio.mix.voice(name,'motion');
      return;
    }
    if(!Object.hasOwn(settings,key))return;
    settings[key]=Math.min(100,Math.max(0,Number(value)||0));audio.mix?.adjust(key);
  }
  function play(w,action){
    if(!audio.active())return;
    const key=cue(w,action),channel=channelFor(action.name,key);
    if(key&&settings[channel])audio.mix.voice(key,channel);
  }
  function frame(session,events,{popup,yaw}){
    const {world:w,seat,mode}=session;
    const ready=mode==='solo'||mode==='playing';
    function emit(name,from){
      if(!name||!audio.active()||!ready||popup||!settings.motion)return;
      audio.mix.voice(name,'motion',placement(w.players[seat],w.players[from],yaw));
    }
    respond(session,emit);
    if(!audio.active())return;
    for(const e of events)emit(movementKey(e,tone),e.seat);
    const volume=w.current===12&&w.states[12].done?.26:1;
    audio.mix.weather(ready&&settings.space?w.current:null,popup?volume*.18:volume);
  }
  return {settings,toggle:audio.toggle,play,frame,set,get tone(){return tone},get muted(){return audio.muted},get calm(){return override??media.matches}};
}
