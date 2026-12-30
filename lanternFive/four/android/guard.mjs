import {access as original} from '../../link/network.mjs';
import {appOrigin} from './addresses.mjs';
export {webServer,bindAddress} from '../../link/network.mjs';

// 只有升级到四版的房间时才识别内置页来源。主机、端口与对端网段仍由原检查负责。
export function access(req,host){
  const {headers,url,socket}=req;
  if(headers.origin!==appOrigin)return original(req,host);
  if(url!=='/coop'||headers.upgrade?.toLowerCase()!=='websocket')return false;
  return original({socket,headers:{host:headers.host}},host);
}
