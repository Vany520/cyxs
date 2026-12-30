import {locker as original} from '../../ui/storage.mjs';
import {mobileApp,roomServer} from '../android/addresses.mjs';
import {choice,gold,group,hide,kind,show,serverField} from './paper.mjs';

// 原读档器已解析和校验文件。建房只看这份记录的类型，不依赖界面上按钮的字样。
export function locker(session,io){
  if(!mobileApp)return original(session,io);
  let pending;
  function restore(trip,photos){
    pending=null;
    if(!trip.online||roomServer())return io.restore(trip,photos);
    pending={trip,photos};
    show('重开双人房',group(choice('storage','返回','arrow-left'),gold('confirmHost','创建房间','users-round')),'hostTrip');
    document.getElementById('content').prepend(serverField());
  }
  function confirmHost(){
    if(!pending||kind()!=='hostTrip'||session.mode!=='solo'||!roomServer())return;
    const {trip,photos}=pending;pending=null;hide();io.restore(trip,photos);
  }
  return {...original(session,{...io,restore}),confirmHost};
}
