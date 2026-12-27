import {labels,fiddle} from './souvenirs.mjs';
export const names={...labels,1:'小影戏',4:'口袋书铃',12:'檐雨伞',16:'荞麦小枕',20:'花冠风铃'};
const hands=['rock','paper','scissors'];
const folded=new WeakMap();
const shells={
  1:()=>({hands:['',''],result:''}),4:()=>({stuffed:false,rang:false,page:4}),
  12:()=>({spread:false,stream:''}),16:()=>({shape:'flat'}),20:()=>({bloom:false,spins:0})};
export function newGift(id){return {id,turns:[0,0],...(shells[id]?.()??{a:0,b:0})}}

function theatre(g,seat,action=hands[seat]){
  if(!hands.includes(action)||(!g.result&&g.hands[seat]))return false;
  if(g.result){g.result='';g.hands=['','']}
  // 房间只广播有人出过拳，另一只手也入场后才翻开百叶。
  if(!folded.has(g)){folded.set(g,action);g.hands[seat]='folded';return true}
  g.hands[1-seat]=folded.get(g);folded.delete(g);g.hands[seat]=action;
  const [a,b]=g.hands.map(hand=>hands.indexOf(hand));
  g.result=['平手','怡怡赢了','月月赢了'][(a-b+hands.length)%hands.length];
  return true;
}
function bell(g,seat,action=seat?'paper':'ring'){
  if(action==='paper'&&seat===1){g.stuffed=!g.stuffed;g.rang=false}
  else if(action==='ring')g.rang=!g.stuffed;
  else if(typeof action==='string'&&/^pin:([1-9]|[1-4]\d|50)$/.test(action))g.page=Number(action.slice(4));
  else return false;
  return true;
}
function rain(g,seat,action=seat?'right':'open'){
  if(seat===0&&action==='open'){g.spread=!g.spread;g.stream=''}
  else if(seat===1&&g.spread&&['left','right'].includes(action))g.stream=action;
  else return false;
  return true;
}
function pillow(g,seat,action=seat?'lift':'press'){
  if(seat===0&&action==='press')g.shape='print';
  else if(seat===1&&action==='lift'&&g.shape==='print')g.shape='hill';
  else if(action==='flat')g.shape='flat';
  else return false;
  return true;
}
function petals(g,seat,action=seat?'release':'pull'){
  if(seat===0&&action==='pull')g.bloom=true;
  else if(seat===1&&action==='release'&&g.bloom){g.bloom=false;g.spins++}
  else return false;
  return true;
}
const actions={1:theatre,4:bell,12:rain,16:pillow,20:petals};
export function play(g,seat,action){
  if(!g||![0,1].includes(seat)||!Object.hasOwn(names,g.id))return false;
  if(!(actions[g.id]||fiddle)(g,seat,action))return false;
  g.turns[seat]++;g.last=seat;g.action=g.id===1?'':action||'';
  return true;
}
