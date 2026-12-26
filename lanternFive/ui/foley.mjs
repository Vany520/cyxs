const toys={1:'paper',4:'paper',12:'rain',16:'cloth',20:'wind'};
const metal=g=>g.stuffed?'dull':'bell';
const places={fog:'cloth',paper:'paper',sketch:'paper',books:'paper',cord:'gear',
  rail:'rain',path:'rain',spout:'rain',pig:'cloth',seam:'cloth',core:'cloth',winch:'gear'};
const parts={receive:'paper',slackPool:'gear',slackSea:'gear',press:'wood',
  upperPetal:'wind',lowerPetal:'wind',bell:'dull',bolt:'gear',knock:'wood',leaf:'paper'};
export function cue(w,{name,data={},gift}){
  const g=w.gifts[4];
  if(['journal','page','pin'].includes(name)){
    const page=name==='journal'?w.current:Number(data.id);
    return g?.page===page?metal(g):'paper';
  }
  if(name==='toy')return gift===4&&data.option==='ring'?metal(g):toys[gift];
  if(name==='option'||data.type==='act')return parts[data.option||data.action]||places[data.key]||'wood';
  if(name==='canvas'||name==='sound')return '';
  return ['peek','album','gift'].includes(name)?'paper':'tap';
}

// 单次碰撞的非谐波余振，或缓慢起落的摩擦噪声。所有音色都只在触碰后生成。
const profiles={tap:[.068,.12,930],wood:[.17,.22,401],bell:[.97,.17,1477],dull:[.13,.15,605],
  gear:[.22,.19,527],rain:[.46,.19,.51],paper:[.21,.17,.71],cloth:[.31,.21,.23],wind:[.63,.29,.078]};
function strike(t,f,duration){
  const a=t*Math.PI*2*f,r=t/duration;
  return Math.exp(-5*r)*(Math.sin(a)+.57*Math.sin(a*2.71)+.42*Math.sin(a*4.13)*Math.exp(-22*r));
}
function noise(low,t,name){
  if(name==='paper')return low*(.64+.36*Math.cos(t*131));
  if(name==='rain')return low*.58+Math.sin((7200+t*2180)*t)*Math.exp(-73*(t%.081))*.41;
  return low;
}
export function sample(name,rate){
  const [length,gain,f]=profiles[name],data=new Float32Array(Math.round(length*rate));
  let low=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,n=t/length;
    if(f<1){
      low+=f*(Math.random()*2-1-low);
      data[i]=gain*noise(low,t,name)*Math.sin(Math.PI*n);
    }else{
      const age=name==='gear'&&t>.068?t-.068:t;
      const onset=Math.min(1,age/.0017),fade=Math.min(1,(length-t)/.012);
      data[i]=gain*onset*fade*strike(age,f,Math.min(length,name==='gear'?.07:1));
    }
  }
  return data;
}

const cache=new Map(),active=new Set(),voiceLimit=4;
let ctx,master,quiet=false;
export const muted=()=>quiet;
export function toggle(){
  quiet=!quiet;
  if(master)master.gain.setTargetAtTime(quiet?0:.54,ctx.currentTime,.006);
  if(quiet)for(const source of active)source.stop();
  else playSound('tap');
}
function buffer(name){
  if(!cache.has(name)){
    const data=sample(name,ctx.sampleRate),b=ctx.createBuffer(1,data.length,ctx.sampleRate);
    b.copyToChannel(data,0);cache.set(name,b);
  }
  return cache.get(name);
}
export function playSound(name){
  if(!name||quiet||!window.AudioContext)return;
  try{
    if(!ctx){
      ctx=new AudioContext();master=ctx.createGain();master.gain.value=.54;master.connect(ctx.destination);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    if(active.size>=voiceLimit){const first=active.values().next().value;first.stop();active.delete(first)}
    const source=ctx.createBufferSource();source.buffer=buffer(name);
    source.playbackRate.value=.977+Math.random()*.046;
    source.connect(master);active.add(source);
    source.onended=()=>{source.disconnect();active.delete(source)};
    source.start();
  }catch{quiet=true}
}
