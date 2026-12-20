import {networkInterfaces} from 'node:os';
import {start,stop} from './server.mjs';
import {createInterface} from 'node:readline/promises';
const lan=process.argv.includes('--lan');
const choices=Object.entries(networkInterfaces()).flatMap(([name,ips])=>(ips||[]).map(v=>({...v,name})))
  .filter(v=>v.family==='IPv4'&&!v.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v.address));
async function choose(){
  if(!lan)return '';
  if(!choices.length)throw Error('没有找到局域网地址，请检查电脑和手机是否连上同一个 Wi-Fi。');
  if(choices.length===1)return choices[0].address;
  choices.forEach((item,i)=>console.log(i+1,item.name,item.address));
  const input=createInterface({input:process.stdin,output:process.stdout});
  try{
    const n=Number(await input.question('请选择与手机同一网络的编号，回车取消 '));
    if(!choices[n-1])throw Error('已取消。');return choices[n-1].address;
  }finally{input.close()}
}
try{
  const ip=await choose(),url=await start({lan:ip});
  console.log('成影相随 · 灯港奇遇');console.log('电脑打开',url);
  if(ip)console.log('同一局域网的手机打开',url.replace('127.0.0.1',ip));
  console.log('房主选择「双人同行」并建房，搭档填写六位房间号。');
  console.log('按 Ctrl+C 关闭房间服务。');
  process.on('SIGINT',()=>{stop();process.exitCode=0});
}catch(e){console.error(e.message);stop();process.exitCode=1}
