import {historyLimit} from '../core/conversation.mjs';

// 同一房间的两席共用基线。每次有席位加入或重连，都向两端重新发送完整快照。
export function publisher(){
  const prior=new Map();
  let lastSeq=0,lastEpoch;
  function changed(name,value){
    const text=JSON.stringify(value);
    if(text===prior.get(name))return false;
    prior.set(name,text);return true;
  }
  return (world,full=false)=>{
    const {states,thread,...fields}=world,patch={};
    const current=world.current;
    for(const [name,value] of Object.entries(fields))if(changed(name,value))patch[name]=value;
    // 换幕时也核对旧幕，避免两次广播之间的最后一次触碰丢失。
    const ids=full||lastEpoch!==world.epoch?Object.keys(states):[current];
    for(const id of ids){
      if(changed(`level:${id}`,states[id]))(patch.states??={})[id]=states[id];
    }
    lastEpoch=world.epoch;
    const seq=thread.at(-1)?.seq||0;
    if(seq>lastSeq)patch.thread=thread.filter(m=>m.seq>lastSeq);
    lastSeq=seq;
    return full?{world}:{patch};
  };
}
export function receive(previous,{world,patch}){
  if(world)return world;
  if(!previous||!patch)return previous;
  const next={...previous,...patch};
  if(patch.states)next.states={...previous.states,...patch.states};
  if(patch.thread)next.thread=[...previous.thread,...patch.thread].slice(-historyLimit);
  return next;
}
