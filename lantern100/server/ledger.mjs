import {createHash,randomUUID} from 'node:crypto';
import {closeSync,fsyncSync,fstatSync,openSync,readFileSync,statSync,writeFileSync,writeSync} from 'node:fs';
import {validCode} from '../core/rules.mjs';

const floor='999999';
const check=v=>{if(!v)throw Error('storage')};
const digest=value=>createHash('sha256').update(value).digest('hex');
const stamp=st=>[st.dev,st.ino,st.size,st.mtimeNs,st.ctimeNs].join(':');
const current=path=>stamp(statSync(path,{bigint:true}));

export function createLedger(path){
  const domain=randomUUID();
  writeFileSync(path,domain+'\n',{flag:'wx',mode:0o600,flush:true});
  return {domain,high:floor};
}
function inspect(path,domain){
  const lines=readFileSync(path,'utf8').split('\n');
  check(lines.pop()===''&&lines.shift()===domain);
  let previous=domain,upper=floor;
  for(const line of lines){
    const parts=line.split(' '),[number,hash]=parts;
    check(parts.length===2&&validCode(number)&&BigInt(number)>BigInt(upper));
    check(hash===digest(previous+' '+number));previous=hash;upper=number;
  }
  return {upper,previous};
}
export function ledger(path,{domain,high}){
  let mark=current(path),{upper,previous}=inspect(path,domain);
  check((high===floor||validCode(high))&&BigInt(upper)>=BigInt(high)&&current(path)===mark);
  function verify(){check(current(path)===mark)}
  function append(number){
    check(validCode(number)&&BigInt(number)>BigInt(upper));
    const hash=digest(previous+' '+number),fd=openSync(path,'r+');
    try{
      check(stamp(fstatSync(fd,{bigint:true}))===mark);
      const line=number+' '+hash+'\n';
      check(writeSync(fd,line,fstatSync(fd).size,'utf8')===line.length);
      fsyncSync(fd);previous=hash;upper=number;
    }finally{closeSync(fd)}
    mark=current(path);
  }
  return {upper,verify,append};
}
