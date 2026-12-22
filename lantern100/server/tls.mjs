import {createPrivateKey,X509Certificate} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync} from 'node:fs';
import {isIPv4} from 'node:net';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

export function privateIP(value){
  return isIPv4(value)&&/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(value);
}
function generate(ip,key,cert){
  const bundled=join(process.env.ProgramFiles||'C:/Program Files','Git','usr','bin','openssl.exe');
  const binary=process.platform==='win32'&&existsSync(bundled)?bundled:'openssl';
  const args=['req','-x509','-newkey','rsa:2048','-nodes','-days','90','-sha256','-subj','/CN=Homeward Private LAN',
    '-addext',`subjectAltName=IP:${ip},IP:127.0.0.1,DNS:localhost`,'-addext','basicConstraints=critical,CA:FALSE',
    '-addext','extendedKeyUsage=serverAuth','-keyout',key,'-out',cert];
  const result=spawnSync(binary,args,{windowsHide:true,stdio:'ignore',timeout:20000});
  if(result.status!==0)throw Error('未能生成本机证书。请安装 OpenSSL 3，或提供 --cert 和 --key。');
}
export function credentials(dir,ip,custom={}){
  if(!privateIP(ip))throw Error('仅允许私网 IPv4 地址');
  if(!!custom.cert!==!!custom.key)throw Error('证书与私钥需同时提供');
  const keyFile=custom.key||join(dir,ip+'.key'),certFile=custom.cert||join(dir,ip+'.crt');
  if(!custom.key&&!existsSync(keyFile)&&!existsSync(certFile)){
    mkdirSync(dir,{recursive:true,mode:0o700});generate(ip,keyFile,certFile);
  }
  let key,cert,leaf;
  try{
    key=readFileSync(keyFile);cert=readFileSync(certFile);leaf=new X509Certificate(cert);
    if(!leaf.checkPrivateKey(createPrivateKey(key))||!leaf.checkIP(ip))throw Error();
  }catch{throw Error('证书或私钥与此私网地址不匹配，请核对后启动。')}
  if(Date.now()<Date.parse(leaf.validFrom)||Date.now()>=Date.parse(leaf.validTo))throw Error('证书已过期或尚未生效，请更新证书。');
  return {key,cert,fingerprint:leaf.fingerprint256,certFile,minVersion:'TLSv1.2'};
}
