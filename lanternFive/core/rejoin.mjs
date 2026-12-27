const key='cyxs.3.1.rejoin',expiry=30000;
export function ticket(){
  try{
    const saved=JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if(!saved||performance.getEntriesByType('navigation')[0]?.type!=='reload')return;
    if(Date.now()>=saved.until||!/^\d{6}$/.test(saved.code)||!/^[a-f0-9]{48}$/.test(saved.token))return;
    return saved;
  }catch{return}
}
export function onRefresh(get){
  function remember(){
    const {code,token}=get();
    if(!token)return;
    try{sessionStorage.setItem(key,JSON.stringify({code,token,until:Date.now()+expiry}))}catch{}
  }
  globalThis.addEventListener?.('pagehide',remember);
  return ()=>{
    globalThis.removeEventListener?.('pagehide',remember);
    try{sessionStorage.removeItem(key)}catch{}
  };
}
