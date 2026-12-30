import {cue as original,sample as impact} from '../../ui/foley.mjs';
import {fieldCue} from '../edition.mjs';
export {movementKey} from '../../ui/foley.mjs';

// 合听时第二路敲木沿，发声短而亮，与第一路的闷响区分开。
const rimRate=.72;
export function cue(w,action){
  if(action.name==='lantern')return action.data.lit?'wick':'clasp';
  const option=action.data?.option??action.data?.action;
  if(action.name==='option'||action.data?.type==='act'){
    const sound=fieldCue(w.current,option);
    if(sound!=null)return sound;
  }
  if(option==='brace')return 'clasp';
  if(w.current===1&&['upper','lower'].includes(option))return 'ratchet';
  if(w.current===1&&['short','long'].includes(option))return 'step:boards:1';
  if(action.name==='option'&&(option==='rimSoft'||option==='rimFirm'))return option;
  return original(w,action);
}
export function sample(name,rate){
  if(name==='rimSoft')return impact('tap',rate);
  if(name==='rimFirm')return impact('wood',rate*rimRate);
  return impact(name,rate);
}
