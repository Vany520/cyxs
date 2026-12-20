const melodies=[[262,330,392,494,523],[294,349,440,523,587],[330,415,494,554,660],[247,294,370,440,494],[220,277,370,415,554]];
const cues={jump:[0],dash:[1,3],flip:[3],open:[0,2,4],note:[2],bridge:[0,1],fall:[2,0],win:[0,2,3,4,3,4],
  knock:[1,1],solved:[0,1,3,4],pick:[4],thread:[2,3],checkpoint:[2,4],call:[3,2],duet:[1,2],lantern:[4,3],flower:[1,2,3],miss:[1,0]};
export function music(){
  let audio,bus,active=true,chapter=0,beat=0,next=0;
  function live(){
    if(!window.AudioContext||!active)return;
    if(!audio){audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);bus.gain.value=.66}
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }
  function bell(f,delay,{volume=.085,tail=.46,kind='sine'}={}){
    if(!audio||!active||document.hidden)return;
    const t=audio.currentTime+delay,o=audio.createOscillator(),amp=audio.createGain();
    o.frequency.value=f;o.type=kind;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+.018);
    amp.gain.exponentialRampToValueAtTime(.0001,t+tail);o.connect(amp).connect(bus);o.start(t);o.stop(t+tail+.01);
  }
  function cue(name,i=0){
    cues[name]?.forEach((n,j)=>bell(melodies[chapter][n]*(i===1?.749:1),j*.169,{
      volume:name==='knock'&&j?.043:.095,tail:name==='knock'?.108:.49,kind:['knock','jump','fall'].includes(name)?'triangle':'sine'}));
  }
  function play(ch){
    chapter=ch;if(!active||!audio||audio.currentTime<next)return;
    const scale=melodies[ch],n=[0,2,3,1,4,3,2,1,0,1,3,2,1,2,3,4][beat%16];
    next=audio.currentTime+[.83,.7,.55,.91,1.07][ch];
    bell(scale[n]*.5,0,{tail:2.6,volume:.037});if(beat%4===0)bell(scale[0]*.25,0,{tail:3.6,volume:.045});beat++;
  }
  return {live,cue,play,mute(off){active=!off;if(bus)bus.gain.value=active?.66:0;if(active)live()}};
}
