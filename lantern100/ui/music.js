const root=[0,2,4,7,5,0,-3,-5,-2,0];
const scale=[0,4,7,11,12,16];
const score=[0,2,3,1,4,3,2,1,0,1,3,2,1,2,3,4];
const response=[4,3,1,2,0,1,2,4,3,2,4,5,3,2,1,0];
const tempo=[.83,.7,.55,.91,1.07,.923,.687,.973,1.14,.844];
const phrases={jump:[0],dash:[1,3],flip:[3],open:[0,2,4],note:[2],bridge:[0,1],fall:[2,0],win:[0,2,3,4,3,4],
  knock:[1,1],solved:[0,1,3,4],pick:[4],thread:[0,2,1],checkpoint:[2,4],call:[3,2],duet:[1,2],lantern:[4,3],
  flower:[1,2,3],miss:[1,0],farewell:[4,3,1,0],together:[0,2,4],ride:[1,2],tuck:[4,2,1],bank:[0],rescue:[2,0]};
const hz=semitones=>261.625565*Math.pow(2,semitones/12);
const notes={tone0:0,tone1:4,tone2:7,tone3:12};
function buses(context,active){
  const gain=(parent,value)=>{
    const node=context.createGain();node.gain.value=value;node.connect(parent);return node;
  };
  const master=gain(context.destination,active?.63:0),song=gain(master,.29),fx=gain(master,.86);
  return {master,song,fx};
}
function voice(ctx,track,{hz,delay=0,volume=.085,tail=.46,kind='sine'}){
  const at=ctx.currentTime+delay,o=ctx.createOscillator(),amp=ctx.createGain();
  o.type=kind;o.frequency.value=hz;
  amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(volume,at+.014);
  amp.gain.exponentialRampToValueAtTime(.0001,at+tail);
  o.connect(amp).connect(track);o.start(at);o.stop(at+tail+.012);
}
function key(ctx,bus,{note,i,ch}){
  const start=ctx.currentTime,gain=bus.song.gain;
  gain.cancelScheduledValues(start);gain.setTargetAtTime(.056,start,.024);gain.setTargetAtTime(.29,start+1.05,.247);
  const f=hz(root[ch]+notes[note]+(i?12:0));
  voice(ctx,bus.fx,{hz:f,volume:.18,tail:1.235});
  voice(ctx,bus.fx,{hz:f*2,volume:.035,tail:.44});
}
export function music(){
  let ctx,bus,active=true,ch=0,beat=0,next=0;
  function live(){
    if(!window.AudioContext||!active)return;
    if(!ctx){ctx=new AudioContext();bus=buses(ctx,active)}
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function mute(off){
    active=!off;if(active&&navigator.userActivation?.hasBeenActive)live();
    if(bus)bus.master.gain.setTargetAtTime(active?.63:0,ctx.currentTime,.018);
  }
  function cue(name,i=0){
    if(!ctx||!active||document.hidden)return;
    if(Object.hasOwn(notes,name))return key(ctx,bus,{note:name,i,ch});
    phrases[name]?.forEach((n,j)=>voice(ctx,bus.fx,{
      hz:hz(root[ch]+scale[n]-(i===1?5:0)),delay:j*.169,volume:name==='knock'&&j?.043:.085,
      tail:name==='knock'?.108:.49,kind:['knock','jump','fall'].includes(name)?'triangle':'sine'
    }));
  }
  function play(index){
    if(ch!==index){ch=index;beat=0;next=0}
    if(!active||!ctx||ctx.currentTime<next)return;
    const line=ch>=5?response:score,pitch=scale[line[beat%line.length]];
    next=ctx.currentTime+tempo[ch];
    voice(ctx,bus.song,{hz:hz(root[ch]+pitch-12),tail:2.6,volume:.097});
    if(beat%4===0)voice(ctx,bus.song,{hz:hz(root[ch]-24),tail:3.4,volume:.077});
    beat++;
  }
  return {live,mute,cue,play};
}
