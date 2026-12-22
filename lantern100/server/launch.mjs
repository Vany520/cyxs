import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {homedir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {createInterface} from 'node:readline/promises';
import {lanAddresses,start} from './http.mjs';
import {openStore} from './store.mjs';
import {credentials} from './tls.mjs';

const args=process.argv.slice(2),has=flag=>args.includes('--'+flag);
const arg=name=>args.find(v=>v.startsWith('--'+name+'='))?.slice(name.length+3);
const dir=dirname(resolve(process.argv[1]));
const base=process.env.LOCALAPPDATA||join(homedir(),'.local','share');
const root=join(base,'ChengYing','Homeward-2'),storePath=join(root,'records');
const status=join(root,'runtime.json'),stopFile=join(root,'stop.request');
const state=()=>{try{return JSON.parse(readFileSync(status,'utf8'))}catch{return null}};
const save=value=>writeFileSync(status,JSON.stringify(value),{mode:0o600});
const port=Number(arg('port')??19628);

async function address(){
  if(!has('lan')&&!arg('lan'))return '';
  const list=lanAddresses();
  if(arg('lan')){
    if(list.includes(arg('lan')))return arg('lan');
    throw Error('未找到指定的本机私网地址。');
  }
  if(!list.length)throw Error('请将电脑和手机接入同一 Wi-Fi。');
  if(list.length===1)return list[0];
  list.forEach((ip,i)=>console.log(i+1,ip));
  const reader=createInterface({input:process.stdin,output:process.stdout});
  try{
    const i=Number(await reader.question('请选择与手机同一网络的地址编号：'))-1;
    if(!list[i])throw Error('已取消。');return list[i];
  }finally{reader.close()}
}
function report(current){
  console.log('成影相随 · 百关归途');
  if(!current?.active)return console.log('百关服务未运行。');
  console.log('本机地址',current.url);
  if(current.mobile){
    console.log('同一 Wi-Fi',current.mobile,'\n证书 SHA-256',current.fingerprint);
    console.log('证书文件',current.certFile,'\n仅使用已核验且受信任的证书。切勿发送私钥。');
  }
  console.log('停止服务请运行“停止百关服务.cmd”，或在服务窗口按 Ctrl+C。');
}
async function requestStop(){
  const current=state();if(!current?.active)return report(current);
  writeFileSync(stopFile,current.instance,{mode:0o600});
  for(let i=0;i<40;i++){
    await delay(150);const info=state();
    if(info&&(!info.active||info.instance!==current.instance))return console.log('百关服务已停止。');
  }
  throw Error('未收到当前实例的停止确认，请检查启动窗口。');
}
function supervise(service,store,tls){
  const instance=randomUUID();
  const current={instance,active:true,url:service.url,mobile:service.mobile,fingerprint:tls?.fingerprint,certFile:tls?.certFile};
  save(current);report(current);
  let closing=false;
  async function shutdown(){
    if(closing)return;closing=true;clearInterval(timer);
    try{await service.stop();save({instance,active:false})}finally{store.dispose()}
  }
  const timer=setInterval(()=>{
    if(!existsSync(stopFile))return;
    try{if(readFileSync(stopFile,'utf8')===instance)shutdown()}catch{}
  },680);
  process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
async function launch(){
  if(has('stop'))return requestStop();
  if(has('status'))return report(state());
  if(!Number.isInteger(port)||port<0||port>65535)throw Error('端口无效');
  const lan=await address();
  const initialize=has('init')&&!existsSync(root);
  if(!initialize&&!existsSync(storePath))throw Error('未找到发号库。首次部署请用 --init；已有记录请恢复原数据卷，禁止重置。');
  const store=openStore(storePath,{initialize});let service;
  try{
    const tls=lan?credentials(join(root,'tls'),lan,{cert:arg('cert'),key:arg('key')}):undefined;
    service=await start({dir,store,port,lan,tls});supervise(service,store,tls);
  }catch(e){await service?.stop();store.dispose();throw e}
}
launch().catch(e=>{
  if(e.message==='storage'){
    console.error('发号库已被占用或发号记录校验失败。切换模式前请先停止旧实例；请勿清空数据。');
    if(state()?.active)report(state());
  }else console.error(e.code==='EADDRINUSE'?'端口被占用，请另选 --port=端口号。':e.message);
  process.exitCode=1;
});
