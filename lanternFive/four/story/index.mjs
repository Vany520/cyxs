import {attic} from './attic.mjs';
import {garden} from './garden.mjs';
import {bay} from './bay.mjs';
import {fair} from './fair.mjs';
import {roof} from './roof.mjs';
import {voiceFor} from './dialogue.mjs';
import {openings} from '../edition.mjs';

const find=([key,verb,name,fact])=>({key,verb,name,fact});
const tool=([name,key,verb,effect])=>({name,key,verb,effect});
const lock=([key,action,reason])=>({key,action,reason});
const jig=(id,[kind,title,...rows])=>({kind,title,rows:rows.map(([name,trace],i)=>({name,trace,note:voiceFor(id,i)}))});
function chapter(c){
  return {...c,finds:c.finds.map(find),tool:tool(c.tool),lock:lock(c.lock),jig:jig(c.id,c.jig)};
}
export const cases=[...attic,...garden,...bay,...fair,...roof].map((item,i)=>openings[i]?.story??chapter(item));
export const caseAt=id=>cases[id-1];
