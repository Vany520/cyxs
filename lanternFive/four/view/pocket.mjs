import {ready} from '../core/plates.mjs';
import {originalInk} from './underprint.mjs';

export function combine(file,a,b){
  const belongs=i=>Number.isInteger(i)&&file.found[i]>=0;
  if(file.maker>=0||a===b||!belongs(a)||!belongs(b))return null;
  return `~make${Math.min(a,b)}${Math.max(a,b)}`;
}
export function canLift({file,seat}){
  return ready(file)&&file.shared.every(Boolean)&&!file.stamps[seat];
}
export function plateNote(ctx){
  if(!canLift(ctx))return null;
  const {title:name,text,rule}=originalInk(ctx.c,ctx.seat);
  return {name,text,rule};
}
