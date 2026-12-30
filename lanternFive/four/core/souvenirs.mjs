import {collection as keepsakes} from '../../core/souvenirs.mjs';
export {controls,fiddle,labels} from '../../core/souvenirs.mjs';

const lantern=keepsakes[50].slice();
lantern[6]='箱窗映着两颗小小的星。外圈亮了，灯芯也亮了。';
export const collection={...keepsakes,50:lantern};
