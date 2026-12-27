import {Group} from 'three';
import {coast} from './020-coast.mjs';
import {nursery} from './020-seed.mjs';
import {hoist,pose} from './020-hoist.mjs';
import {kite} from './020-kite.mjs';
import {harborMail} from './homecoming.mjs';

export function build(){
  const root=new Group();
  root.name='风车水塔';
  const wind=coast(root),seed=nursery(root),basket=hoist(root),sail=kite(root),post=harborMail(root);
  function update(frame){
    const {s,time=0}=frame;
    wind(time);seed(s,time);basket(s,time);sail(frame);post(frame);
  }
  return {root,update,pose};
}
