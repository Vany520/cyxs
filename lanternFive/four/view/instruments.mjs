import {T,bake,group} from '../../../lantern100/view/craft.js';
import {atticTools} from './tool-attic.mjs';
import {gardenTools} from './tool-garden.mjs';
import {bayTools} from './tool-bay.mjs';
import {fairTools} from './tool-fair.mjs';
import {roofTools} from './tool-roof.mjs';

const tools=[...atticTools,...gardenTools,...bayTools,...fairTools,...roofTools];
export function instrument(id){
  const item=new T.Group(),body=group(item,'随身器具');
  tools[id-1](body);
  body.traverse(n=>{if(n.isGroup&&n!==body)bake(n)});bake(body);
  const bounds=new T.Box3().setFromObject(body,true);
  body.position.copy(bounds.getCenter(new T.Vector3())).negate();
  return item;
}
