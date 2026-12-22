const assert=require('node:assert/strict');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {mkdtempSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {get}=require('node:https');
const {build}=require('./browser.cjs');
const {version}=require('../core/rules.mjs');
const launcher=join(build,'launch.cjs');
const tmp=mkdtempSync(join(tmpdir(),'lantern100-service-'));
const options={env:{...process.env,LOCALAPPDATA:tmp},windowsHide:true,encoding:'utf8'};
const command=(...args)=>spawnSync(process.execPath,[launcher,...args],{...options,timeout:11000});

async function serve(args,test){
  const cp=spawn(process.execPath,[launcher,'--port=0',...args],options),exit=once(cp,'exit');
  let log='';
  try{
    for await(const data of cp.stdout){
      log+=data;const url=log.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];if(!url)continue;
      assert.equal(command('--port=0').status,1);
      await test(url);break;
    }
  }finally{
    if(cp.exitCode==null)assert.equal(command('--stop').status,0);
    assert.equal((await exit)[0],0,log);
  }
  assert.match(log,/127\.0\.0\.1:/);
}
function api(url,fields){
  const headers={'Content-Type':'application/json',Origin:new URL(url).origin};
  return fetch(url+'api',{method:'POST',headers,body:JSON.stringify({version,...fields})}).then(r=>r.json());
}
async function http(){
  let first;
  await serve(['--init'],async url=>{
    const data=await fetch(url+'health').then(r=>r.json());assert.equal(data.version,version);
    assert.equal((await fetch(url+'rooms.sqlite')).status,404);
    assert.equal((await fetch(url+'api',{method:'POST'})).status,403);
    const rooms=await Promise.all(Array.from({length:12},()=>api(url,{op:'create',id:'open-window'})));
    assert.deepEqual(rooms.map(r=>r.room).sort(),Array.from({length:12},(_,i)=>String(1000000+i)));
    first=rooms[0];const join=()=>api(url,{op:'join',room:first.room,nick:'月月'});
    const responses=await Promise.all([join(),join()]);assert.equal(responses.filter(m=>m.error==='pending').length,1);
    const b=responses.find(m=>m.key);assert.ok(!JSON.stringify(b).includes(first.key));assert.ok(!b.view.s&&!b.view.chat);
  });
  await serve([],async url=>{
    const next=await api(url,{op:'create',id:'open-window'});assert.equal(next.room,'1000012');
    const missing=await api(url,{op:'resume',room:first.room,key:first.key});assert.equal(missing.error,'missing');
  });
}
async function tls(){
  const {credentials}=await import('../server/tls.mjs'),{start}=await import('../server/http.mjs');
  const dir=join(tmp,'tls'),tls=credentials(dir,'192.168.1.77');
  assert.equal(credentials(dir,'192.168.1.77').fingerprint,tls.fingerprint);
  assert.match(tls.fingerprint,/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  assert.throws(()=>credentials(dir,'203.0.113.1'),/私网/);
  await assert.rejects(start({dir:build,store:{},lan:'192.168.1.77'}),/TLS/);
  const service=await start({dir:build,store:{},tls});
  try{
    const data=await new Promise((ok,fail)=>{
      get(service.url+'health',{ca:tls.cert},r=>{
        let text='';r.on('data',s=>text+=s);r.on('end',()=>ok(JSON.parse(text)));
      }).on('error',fail);
    });assert.equal(data.version,version);
  }finally{await service.stop()}
}
async function main(){
  assert.ok(existsSync(launcher),'missing bundle');assert.equal(command('--port=0').status,1);
  await http();await tls();console.log('Bundled launcher: lock, unique concurrent rooms, restart, private TLS, stop OK');
}
main().catch(e=>{console.error(e);process.exitCode=1});
