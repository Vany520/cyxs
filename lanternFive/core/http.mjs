import {brotliCompressSync,constants,gzipSync} from 'node:zlib';

const plateStart='<script type="application/json" id="plates">';
const html='text/html; charset=utf-8';
const ok=200,missing=404,unsupported=405,unacceptable=406;
const params={
  [constants.BROTLI_PARAM_MODE]:constants.BROTLI_MODE_TEXT,
  [constants.BROTLI_PARAM_QUALITY]:10,
};

// 离线版自带所有图。本机启动时才拆出图版，并且只压缩一次。
export function assets(raw){
  const start=raw.indexOf(plateStart)+plateStart.length,end=raw.indexOf('</script>',start);
  if(start<plateStart.length||end<start)throw Error('场景图版不完整');
  const items=JSON.parse(raw.slice(start,end)),files=new Map();
  for(const [name,data] of Object.entries(items)){
    const [,type,encoded]=/^data:(image\/(?:jpeg|webp));base64,(.+)$/.exec(data);
    const path=`/art/${name}`;
    files.set(path,{type,identity:Buffer.from(encoded,'base64')});items[name]=path;
  }
  const identity=Buffer.from(raw.slice(0,start)+JSON.stringify(items)+raw.slice(end));
  const gzip=gzipSync(identity,{level:9}),br=brotliCompressSync(identity,{params});
  files.set('/',{identity,type:html,gzip,br});files.set('/index.html',files.get('/'));
  return files;
}

function encoding(file,header=''){
  const ranked=new Map();
  for(const token of header.toLowerCase().split(',')){
    const [name,quality]=token.trim().split(/\s*;\s*q\s*=\s*/);
    const q=Number(quality??1);
    ranked.set(name,q>=0&&q<=1?q:0);
  }
  const star=ranked.get('*');
  const score=name=>ranked.get(name)??(name==='identity'?0:star??0);
  const options=['br','gzip','identity'].filter(key=>file[key]&&score(key)>0);
  if(options.length)return options.sort((a,b)=>score(b)-score(a))[0];
  return (ranked.get('identity')??star)===0?null:'identity';
}

export function serve(files){
  return (req,res)=>{
    const file=files.get(req.url.split('?')[0]);
    if(!file)return res.writeHead(missing).end();
    if(!['HEAD','GET'].includes(req.method))return res.writeHead(unsupported,{Allow:'GET, HEAD'}).end();
    const type=encoding(file,req.headers['accept-encoding']);
    if(!type)return res.writeHead(unacceptable).end();
    if(type!=='identity')res.setHeader('Content-Encoding',type);
    const bytes=file[type];
    res.writeHead(ok,{'Content-Type':file.type,'Content-Length':bytes.length,'X-Content-Type-Options':'nosniff',
      'Cache-Control':file.gzip?'no-store':'private, max-age=300',Vary:'Accept-Encoding'});
    res.end(req.method==='HEAD'?undefined:bytes);
  };
}
