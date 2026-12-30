import * as prior from '../../levels/letters.mjs';
import {dossiers} from './cases.mjs';
export {patchX,patchZ,withLetters,stamped} from '../../levels/letters.mjs';

const emblems=['star','sun','wind','moon','mail'];
const notes=dossiers.map(({keepsake:[,title,,letter]},i)=>({title,letter,icon:emblems[i]}));
export const story=id=>notes[id-1]??prior.story(id);
export const isLetter=note=>!!note.text&&story(note.id)?.letter===note.text;
