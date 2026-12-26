import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {once} from 'node:events';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {assets,serve} from '../core/http.mjs';

const header='<script type="application/json" id="plates">';
const plate={1:'data:image/jpeg;base64,ZGlhcnk=',sea:'data:image/webp;base64,c2Vh'};
const html=`<title>拾光手账</title>${header}${JSON.stringify(plate)}</script>`;
const page=`<title>拾光手账</title>${header}{"1":"/art/1","sea":"/art/sea"}</script>`;
const host='127.0.0.1';
async function local(t){
  const server=createServer(serve(assets(html)));server.listen(0,host);await once(server,'listening');
  const port=server.address().port;
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  return (path,accept,method='GET')=>new Promise((resolve,reject)=>{
    const headers=accept?{'Accept-Encoding':accept}:{};
    const req=request({host,port,path,method,headers},res=>{
      const chunks=[];res.on('data',chunk=>chunks.push(chunk));
      res.on('end',()=>resolve({status:res.statusCode,h:res.headers,body:Buffer.concat(chunks)}));
    });
    req.on('error',reject);req.end();
  });
}
test('首屏按浏览器接收能力使用 br、gzip 或明文，解压后相同且不内嵌图版',async t=>{
  const get=await local(t);
  const cases=[['gzip, deflate, br','br'],['gzip,br;q=0','gzip'],['br;q=0.4,gzip;q=0.9','gzip'],
    ['br, gzip;q=0.2','br'],['BR ; q=1','br'],['br;q=0,gzip;q=0'],['deflate'],[]];
  const decode={br:brotliDecompressSync,gzip:gunzipSync};
  for(const [accept,expect] of cases){
    const {h,status,body}=await get('/',accept);
    assert.equal(status,200);assert.equal(h['content-encoding'],expect,accept);
    assert.equal(h.vary,'Accept-Encoding');assert.equal(+h['content-length'],body.length);
    assert.equal((expect?decode[expect](body):body).toString(),page);
    const head=await get('/index.html?local',''+(accept||''),'HEAD');
    assert.equal(head.body.length,0);assert.equal(+head.h['content-length'],body.length);
    assert.equal(head.h['content-encoding'],expect);
  }
});
test('图片独立缓存，非试玩资源和未开放方法不提供服务',async t=>{
  const get=await local(t);
  for(const [path,kind,content] of [['/art/1','jpeg','diary'],['/art/sea','webp','sea']]){
    const {status,body,h}=await get(path,'gzip,br');assert.equal(status,200);
    assert.equal(h['content-type'],`image/${kind}`);assert.equal(h['content-encoding'],undefined);
    assert.equal(body.toString(),content);assert.match(h['cache-control'],/max-age=/);
  }
  assert.equal((await get('/other')).status,404);
  assert.equal((await get('/',null,'POST')).status,405);
  assert.throws(()=>assets('坏页'),/图版/);
});
