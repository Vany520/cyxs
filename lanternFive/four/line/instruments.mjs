import {instrument as legacy} from '../view/instruments.mjs';
import {keepsake} from './scenes/objects.mjs';
export const instrument=id=>id<=5?keepsake(id):legacy(id);
