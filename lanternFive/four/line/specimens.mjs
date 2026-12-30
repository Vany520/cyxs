import {specimen as legacy} from '../view/specimens.mjs';
import {keepsake} from './scenes/objects.mjs';
export const specimen=(id,i)=>id<=5?keepsake(id,i):legacy(id,i);
