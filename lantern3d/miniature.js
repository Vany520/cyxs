import {restartRun} from './game.mjs';
import {gateFor} from './locks.mjs';
import {base,side} from './campaign.mjs';
import {machine} from './signals.js';
import {decks} from './sets.js';
import {landmark} from './landmarks.js';
import {river} from './port.js';

export function mount(root,l){
  const r={};restartRun(r,l.index,true);const {s}=r;
  const tower=landmark(root,l,[9.22,-1.37,-9.2]);
  if(s.boat){river(root)(s,0,0);return tower}
  decks(root,l)(s,0,0);
  for(const z of l.zones){
    s.stage=z.gi;s.gate=gateFor(z,l.index);if(s.gate.fixed)continue;
    const p=base(s);s.cats.forEach((c,i)=>Object.assign(c,{x:p.x+side(i)*1.29,y:p.y,z:p.z+1.75}));
    const gate=machine(root,s);gate.draw(s,0);gate.g.name='Zone_'+z.gi+'_'+z.key;
  }
  for(const obj of root.children){
    if(obj.userData.row==null)continue;obj.visible=true;
    const arm=obj.getObjectByName('Signal_arm');if(arm)arm.visible=true;
  }
  return tower;
}
