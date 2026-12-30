const {createServer}=require('node:http');
const {once}=require('node:events');
const {readFileSync}=require('node:fs');
const {appOrigin}=require('../android/addresses.mjs');
const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; "+
  "media-src blob:; connect-src ws: wss: blob: data:; base-uri 'none'; form-action 'none'; frame-src 'none'";

// 在有真实回环地址的独立来源加载 APK 解出的原始字节，浏览器照常执行来源与本地网络策略。
async function appPage(path,run){
  if(!path)return run();
  const html=readFileSync(path);
  const server=createServer((req,res)=>{
    if(req.headers.host!==new URL(appOrigin).host||req.url!=='/index.html')return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':policy,
      'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end(html);
  });
  server.listen(Number(new URL(appOrigin).port),'127.0.0.1');await once(server,'listening');
  try{return await run(`${appOrigin}/index.html`)}finally{server.close();server.closeAllConnections()}
}
module.exports={appPage};
