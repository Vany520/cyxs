export const version='homeward-2.0';
export const validCode=value=>typeof value==='string'&&/^[1-9]\d{6,18}$/.test(value)&&BigInt(value)<=9223372036854775807n;
export const cutoff={away:120000,pair:30000,lobby:900000,heartbeat:5500,axis:480};
export const clean=text=>text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu,' ').trim();
export const meaningful=s=>!!s.replace(/[\s\u200b-\u200f\u2060\ufeff]/gu,'');
export function nickname(raw,i){
  const name=typeof raw==='string'?clean(raw.slice(0,256)):'';
  if(!meaningful(name))return i?'旅人乙':'旅人甲';
  const chunks=new Intl.Segmenter('zh-CN',{granularity:'grapheme'}).segment(name);
  return [...chunks].slice(0,12).map(g=>g.segment).join('');
}
