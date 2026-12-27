import {games} from './pastimes.mjs';
import {asides} from './aside.mjs';

const stories={
  ...asides,
  1:{end:5,icon:'star',title:'两头的星',letter:'要是天黑得太快，就把被子翻过来。你一颗，我一颗，谁也不用摸黑。',
    sites:[{key:'quilt',name:'床头的星绣',at:[-4.55,-.22],focus:[-4.81,1.84,-3.29],range:6.42,pitch:.62}],
    landing:starPatch},
  4:{end:6,icon:'moon',title:'月亮的背面',letter:'我在书里印了一弯月亮。翻过纸，背面还有你手掌的温度。',
    blocks:[[4.48,0,1.52,1.22]],
    sites:[{key:'press',name:'月弯印台',at:[4.48,1.65],focus:[4.48,1.1,.12],range:4.52,pitch:.39,seat:0,peer:'type'},
      {key:'type',name:'铜活字轮',at:[4.48,-1.65],focus:[4.48,1.14,-.24],range:4.45,pitch:.31,seat:1,peer:'press',yaw:Math.PI}]},
  12:{end:2,icon:'mail',title:'纸船邮差',letter:'信封折成了船。那天的雨很大，它还是从你这岸，漂到了我这岸。',
    sites:[{key:'boat',name:'沟边的纸船',at:[.34,3.86],focus:[1.51,.28,3.66],range:4.59,pitch:.96}],
    landing:riverbank},
  16:{end:4,icon:'sun',title:'灯里的一晚',letter:'你已经睡着了。我把灯影收进这张纸里，这样明晚还能一起看。',
    sites:[{key:'shade',name:'三影走马灯',at:[-3.77,.66],focus:[-5.16,1.54,-.88],range:4.68,pitch:.33,yaw:.28}]},
  20:{end:4,icon:'wind',title:'线的那端',letter:'风把信吹到了明天。写这封回信的时候，线的那端，你还没有松手。',
    blocks:[[3.23,2.24,1.53,.92]],
    sites:[{key:'kite',name:'海堤纸鸢',at:[2.74,3.46],focus:[3.28,1.8,2.09],range:6.48,pitch:.24}]}
};
export const story=id=>stories[id];
export const stamped=(id,n)=>stories[id]?.end===n;
export const isLetter=note=>stories[note.id]?.letter===note.text;
export const patchX=2.38,patchZ=1.29;
function starPatch({x,z}){
  const index=Math.round(x/patchX),r=index===0?.77:.62;
  if(Math.abs(index)>1||Math.hypot(x-index*patchX,z-patchZ)>r)return;
  return {key:'quilt',action:['stitchL','stitchC','stitchR'][index+1]};
}
function riverbank({x,z}){
  const distance=x-1.51;
  if(z<2.74||z>4.55||Math.abs(distance)>1.58||Math.abs(distance)<.17)return;
  return {key:'boat',action:distance<0?'leftBank':'rightBank'};
}
function card(data,n,slot){
  const {key,seat}=slot;
  if(n===data.end)return {text:data.letter,choices:[['reprise','再玩一次']]};
  const {text,clue,moves}=(data.game||games[key])(n,seat);
  return {text,clue,choices:moves.map(([name,label])=>[name,label])};
}
function move(data,s,cmd){
  const {seat,key,action}=cmd,n=s.imprint;
  if(n===data.end){
    if(action!=='reprise')return '';
    s.imprint=0;return '纸页翻回开头，刚才的印记还在。';
  }
  const next=(data.game||games[key])(n,seat).moves.find(([name])=>name===action);
  if(!next)return '';
  s.imprint=next[2];return next[3];
}

// 支线只占用各幕自己的一个有限状态，不改变主线判定、指令或存档。
export function withLetters(level){
  const data=stories[level.id],extra=data.sites.map(t=>({...t,extra:true}));
  const find=key=>extra.find(t=>t.key===key);
  const can=(slot,seat)=>[0,1].includes(seat)&&(slot.seat==null||slot.seat===seat);
  function inspect(s,key,seat){
    const slot=find(key);
    if(!slot)return level.inspect(s,key,seat);
    if(!can(slot,seat))return {text:'隔着一面木板。',choices:[]};
    return card(data,s.imprint,{key,seat});
  }
  function apply(s,cmd){
    const slot=find(cmd.key);
    if(!slot)return level.apply(s,cmd);
    return can(slot,cmd.seat)?move(data,s,cmd):'';
  }
  return {...level,sites:[...level.sites,...extra],blocks:[...level.blocks,...data.blocks||[]],
    letter:data.letter,landing:data.landing,stamped:s=>s.imprint===data.end,
    initial:()=>({...level.initial(),imprint:0}),inspect,apply};
}
