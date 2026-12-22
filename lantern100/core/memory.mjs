import {clean,meaningful} from './rules.mjs';

export function fresh(){return {side:null,offer:null,memory:false,notes:['','']}}
export function note(state,seat,text){
  if(!state.s.won||typeof text!=='string'||text.length>80)return;
  const value=clean(text);if(meaningful(value))state.notes[seat]=value;
}
export function postcard(id){
  let seed=17;
  for(const code of id)seed=(Math.imul(seed,37)+code.codePointAt(0))>>>0;
  const tiles=Array.from({length:4},(_,n)=>1+Math.floor(seed/(3**n))%3);
  return {tiles};
}
export function twist(state,seat,tile){
  if(!Number.isInteger(tile)||tile<0||tile>=4||seat!==tile%2)return false;
  const tiles=state.side.tiles;tiles[tile]=(tiles[tile]+1)%4;
  if(tiles.some(Boolean))return false;
  state.side=null;state.memory=true;return true;
}
export function sideAction(state,i,{op,tile}){
  if(state.side){
    if(op==='turn')return twist(state,i,tile);
    if(op!=='return')return false;
    state.side=null;return true;
  }
  if(op==='dismiss')state.offer=null;
  if(op!=='quest'||state.s.finishAt!=null||state.s.flight||state.s.won||state.memory)return false;
  if(!state.solo&&state.offer!==1-i){state.offer=i;return false}
  state.side=postcard(state.s.id);state.offer=null;return true;
}
