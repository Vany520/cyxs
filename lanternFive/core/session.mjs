import {level as window} from '../levels/l001.mjs';
import {level as books} from '../levels/l004.mjs';
import {level as rain} from '../levels/l012.mjs';
import {level as pillow} from '../levels/l016.mjs';
import {level as tower} from '../levels/l020.mjs';
import {engine} from './world.mjs';

export const levels=[window,books,rain,pillow,tower];
export const byId=id=>levels.find(l=>l.id===id);
export const game=engine(levels);
export const simulator={...game,create:()=>game.create(true)};
export const roles=['怡怡','月月'];
export const number=id=>String(id).padStart(3,'0');
