import {port as defaultPort,version} from '../edition.mjs';
export const appOrigin='http://letters-app.localhost:19645';
export const mobileApp=globalThis.location?.origin===appOrigin;
const slot=`cyxs.${version}.endpoint`;
function privateHost(host){
  if(host==='localhost'||host==='127.0.0.1')return true;
  if(!/^\d+\.\d+\.\d+\.\d+$/.test(host))return false;
  const [a,b]=host.split('.').map(Number);
  return a===10||(a===192&&b===168)||(a===172&&b>=16&&b<=31);
}
export function address(raw){
  try{
    const value=raw.trim();
    if(!value||/[?#@\\\s]/.test(value))return '';
    const short=!value.includes('://'),url=new URL(short?`http://${value}`:value);
    if(url.pathname!=='/'||url.port==='0'||url.username||url.password)return '';
    if(url.protocol==='https:')return url.origin;
    if(url.protocol!=='http:'||!privateHost(url.hostname))return '';
    if(short&&!value.includes(':'))url.port=defaultPort;
    return url.origin;
  }catch{return ''}
}
export function endpoint(value){
  const origin=address(value);
  return origin?origin.replace(/^http/,'ws')+'/coop':'';
}
let selected='';
export function roomServer(value){
  if(!mobileApp)return '';
  if(value!==undefined){
    selected=address(value);
    try{globalThis.sessionStorage.setItem(slot,selected)}catch{}
  }
  if(selected)return selected;
  try{return address(globalThis.sessionStorage.getItem(slot)||'')}catch{return ''}
}
