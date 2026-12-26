import {Group} from 'three';
import {coast} from './020-coast.mjs';
import {nursery} from './020-seed.mjs';
import {hoist,pose} from './020-hoist.mjs';

export function build(){
  const root=new Group();
  root.name='风车水塔';
  const wind=coast(root),seed=nursery(root),basket=hoist(root);
  function update({s,time=0}){
    wind(time);seed(s,time);basket(s,time);
  }
  return {root,update,pose};
}
