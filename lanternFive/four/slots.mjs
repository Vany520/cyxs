// 旧版和四版可以在同一来源下打开，进度和重连票据不共用槽位。
import {version} from './edition.mjs';
const slot=key=>key.replace(/^cyxs\.3\.1\./,`cyxs.${version}.`);
const storage=area=>({
  getItem:key=>globalThis[area].getItem(slot(key)),
  setItem:(key,value)=>globalThis[area].setItem(slot(key),value),
  removeItem:key=>globalThis[area].removeItem(slot(key))
});
export const localStorage=storage('localStorage');
export const sessionStorage=storage('sessionStorage');
