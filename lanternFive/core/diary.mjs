import {line} from './conversation.mjs';

const histories=new WeakMap();
const shutterTime=2;
export const maxSteps=7500,mailLimit=32,letterLength=240;
export function trace(w){
  if(!histories.has(w))histories.set(w,[]);
  return histories.get(w);
}
export function record(w,event){
  const steps=trace(w);
  if(steps.length<=maxSteps)steps.push(event);
}
export function souvenir(w,g,seat){
  if(g.id!==1)return record(w,[g.id,seat,'@',g.action||null]);
  if(g.hands.includes('folded'))return;
  for(const i of [1-seat,seat])record(w,[g.id,i,'@',g.hands[i]]);
}
function letter({w},p,cmd){
  const text=line(cmd.text,letterLength);
  if(!text)return;
  const seq=(w.mail.at(-1)?.seq||0)+1;
  w.mail.push({seq,seat:p.seat,id:w.current,at:Math.floor(w.elapsed),text,opened:false});
  if(w.mail.length>mailLimit)w.mail.shift();
}
function openLetter({w},p,{seq}){
  const note=w.mail.find(n=>n.seq===seq);
  if(note&&p.seat!==note.seat)note.opened=true;
}
function photo({w},p){
  if(w.capture&&w.elapsed-w.capture.at<shutterTime)return;
  w.capture={serial:++w.serial,seat:p.seat,id:w.current,epoch:w.epoch,at:w.elapsed};
}
export const correspondence={letter,openLetter,photo};
