import {endpoint,mobileApp,roomServer} from './addresses.mjs';
import './device.mjs';

// 保持原来的房间握手、票据、同步和重连。仅 APK 的固定内置页选择另一台房间主机。
class RoomSocket extends globalThis.WebSocket{
  constructor(url){
    super(mobileApp?endpoint(roomServer()):url);
  }
}
export {RoomSocket as WebSocket};
