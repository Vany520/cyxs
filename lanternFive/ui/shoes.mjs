// 鞋底短促的受力，叠在织物、木腔和湿石各自的摩擦声下。
const surfaces={
  rug:{body:114,cut:580,grain:.78,tail:.025},
  boards:{body:163,cut:1200,grain:.57,tail:.043},
  stone:{body:194,cut:1860,grain:.73,tail:.027},
  sand:{body:102,cut:1570,grain:1.21,tail:.019},
  tile:{body:218,cut:1620,grain:.45,tail:.036},
  wet:{body:147,cut:1760,grain:1,tail:.031,drips:3},
  water:{body:121,cut:1360,grain:1.36,tail:.036,drips:7}
};
const moves={lift:[.278,.175],land:[.237,.203],step:[.129,.081],push:[.142,.119],pad:[.185,.148]};
const tau=Math.PI*2;

export function texture(rate,cut,seed){
  const slow=1-Math.exp(-tau*cut*.24/rate),fast=1-Math.exp(-tau*cut/rate);
  let a=0,b=0,base=0;
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    a+=fast*(seed/2147483648-1-a);b+=fast*(a-b);base+=slow*(b-base);
    return (b-base)*Math.sqrt(rate/cut);
  };
}
function sole(t,f,tauDecay){
  if(t<=0)return 0;
  const phase=tau*f*(t+.0028*(1-Math.exp(-t/.01)));
  return (1-Math.exp(-t/.0038))*Math.exp(-t/tauDecay)*(Math.sin(phase)+.3*Math.sin(phase*1.68));
}
function drops(t,n,side){
  let sound=0;
  for(let i=0;i<n;i++){
    const age=t-.018-.019*i-.004*side;
    if(age>0)sound+=sole(age,436+((i+side)*191)%460,.012)*.28;
  }
  return sound;
}
function force(type,s,side){
  const f=s.body*(side?1.047:1),tail=s.tail;
  if(type==='push')return t=>sole(t,f*.87,.027);
  if(type==='pad')return t=>sole(t,f*.79,.024)+.61*sole(t-.039,f*.96,.031);
  if(type==='lift')return t=>.69*sole(t,f,.024)+.16*sole(t-.014,f*1.32,.025);
  if(type==='land')return t=>sole(t,f*.92,tail)+.72*sole(t-.043,f*1.17,tail*.89);
  return t=>sole(t,f,tail*.79)+.33*sole(t-.022,f*.89,.016);
}
export function shoe(name,rate){
  const [type,material,foot]=name.split(':'),s=surfaces[material],side=Number(foot);
  const [length,peak]=moves[type],data=new Float32Array(Math.round(length*rate));
  const lifting=type==='lift',soft=type==='push'||type==='pad',press=force(type,s,side);
  const grain=texture(rate,soft?449:lifting?650:s.cut,317+side),cloth=texture(rate,780,7843-side);
  const drips=lifting||soft?0:s.drips||0;
  let max=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,x=i/(data.length-1),sweep=Math.sin(x*Math.PI)**2;
    const scuff=grain()*s.grain*(1-Math.exp(-t/.007))*Math.exp(-t/.048);
    const swish=lifting?cloth()*sweep*.34:0;
    data[i]=(press(t)+scuff*(soft?.33:1)+swish+drops(t,drips,side))*Math.min(1,(1-x)*7);
    max=Math.max(max,Math.abs(data[i]));
  }
  const gain=peak/max;
  for(let i=0;i<data.length;i++)data[i]*=gain;
  return data;
}
