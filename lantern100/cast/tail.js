import {bead,form,lock,part,soft,tint} from './sculpt.js';
import {strap} from './notions.js';

const apricot=[[0,0,6,22],[0,-3,-40,28],[-28,-7,-87,30],[-82,-12,-129,31],
  [-153,-9,-163,31],[-200,9,-184,35],[-230,43,-193,39],[-235,80,-186,43],
  [-226,107,-175,45],[-217,124,-166,40],[-210,137,-159,30],[-206,145,-155,16],[-205,148,-154,.2]];
const indigo=[[0,0,6,19],[1,-16,-28,23],[17,-47,-49,25.2],[41,-81,-78,26.5],
  [77,-105,-116,27.4],[125,-116,-153,29],[164,-110,-181,31],[194,-95,-198,33],
  [214,-75,-211,36],[222,-59,-216,39.5],[225,-49,-218,38],[226,-39,-219,34],
  [227,-30,-220,27],[227.6,-22.8,-220.6,16],[227.8,-19.3,-220.8,.18]];
function bands(b,a,v){
  const pos=v+.004*Math.sin(13*a+v*32)+.009*Math.sin(4*a-v*47);
  if(b)return tint(0x583873,0xe4c6fa,soft((pos-.548)/.192));
  const stripe=Math.sin(1.9+pos*43+.06*Math.sin(3*a));
  const hue=tint(0xff9e4d,0xc65521,soft((stripe+.11)*2.14));
  return tint(hue,0xffecda,soft((pos-.574)*11));
}
export function plume(body,b){
  const at=b?[0,260,-58]:[0,254,-83];
  const g=part(body,'Tail',at),r=b?24:28;
  const base=part(body,'Tail_socket',at);
  form(base,'hide',[strap,[[-12,r,r],[-6,r+2,r+2],[4,r+2,r+2],[11,r,r]]]).rotation.x=Math.PI/2;
  bead(base,'hide',[b?0x6d3924:0x92481f,[0,0,-10],r,5.3]);
  lock(g,'fur',[0xffffff,b?indigo:apricot,26,{length:98,n:32,tile:[2,4],shape:(p,a,v)=>{
    p[3]=bands(b,a,v);p[4]=.77+.23*soft(v*6)+.054*Math.sin(a*7.1+v*36);return p;
  }}]);
  return g;
}
