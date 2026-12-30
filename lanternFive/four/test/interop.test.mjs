import test from 'node:test';
import assert from 'node:assert/strict';

test('APK 只允许指定的局域网或受信 HTTPS 服务根地址',async()=>{
  const {address,endpoint}=await import('../android/addresses.mjs');
  for(const [raw,server] of [[' 192.168.0.55:19644 ','http://192.168.0.55:19644'],
    ['10.0.0.8','http://10.0.0.8:19644'],['https://duo.example.org/','https://duo.example.org'],
    ['http://172.17.3.1:4000','http://172.17.3.1:4000']])assert.equal(address(raw),server);
  assert.equal(endpoint('https://duo.example.org'),'wss://duo.example.org/coop');
  assert.equal(endpoint('192.168.5.23:19644'),'ws://192.168.5.23:19644/coop');
  for(const raw of ['','http://172.32.0.2','http://public.example.org','http://169.254.1.1:80',
    'http://10.0.0.1:0','https://a:b@example.org','https://example.org/evil','file:///tmp',
    'https://example.org/?q=1','http://192.168.1.1#name','javascript:void(0)'])assert.equal(address(raw),'',raw);
});
test('APK 仅在四版升级路径接受指定的内置页；网页仍需同源，主机与网段校验不可跳过',async()=>{
  const {access}=await import('../android/guard.mjs');
  const {appOrigin}=await import('../android/addresses.mjs');
  const ip='192.168.0.2',host=`${ip}:19644`,origin=appOrigin;
  const req={socket:{localPort:19644,remoteAddress:'192.168.0.8'},headers:{host,origin,upgrade:'websocket'},url:'/coop'};
  const allowed=changes=>access({...req,headers:{...req.headers,...changes}},ip);
  assert.ok(allowed({}));assert.ok(allowed({origin:`http://${host}`}));
  assert.ok(!allowed({origin:origin+'.example.org'}));assert.ok(!allowed({host:'localhost:19644'}));
  assert.ok(!allowed({upgrade:''}));assert.ok(!access({...req,url:'/index.html'},ip));
  assert.ok(!access({...req,socket:{...req.socket,remoteAddress:'203.0.113.2'}},ip));
});
