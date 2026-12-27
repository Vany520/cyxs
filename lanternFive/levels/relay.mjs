export {page,fail,win,prop,workshop} from './workshop.mjs';

// 同一站可以接连操作；转手时要重新核对新角色的站位。这些路线只由测试读取。
export const trip=(...stops)=>stops.flatMap(([seat,key,...actions])=>actions.map(action=>[seat,key,action]));
export function attempt([action,label],ok,[patch,yes,no]){
  return [action,label,ok?patch:{},ok?yes:no];
}
export const wrap=(value,delta,count)=>(value+count+delta)%count;
export const lit=(mask,key)=>Boolean(mask&key);
