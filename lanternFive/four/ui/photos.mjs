import {download as save,photographer as camera} from '../../ui/photos.mjs';
import {mobileApp} from '../android/addresses.mjs';
import {flash} from '../../../lanternBox/ui/ink.mjs';
export {readPhotos} from '../../ui/photos.mjs';

const prefix='data:image/webp;base64,';
export async function download(href,name){
  if(!mobileApp||!window.LanternFiles)return save(href,name);
  try{
    if(href.startsWith(prefix))return window.LanternFiles.exportFile(name,href.slice(prefix.length));
    if(!href.startsWith('blob:'))throw Error('文件类型不可用');
    const blob=await fetch(href);window.LanternFiles.exportFile(name,await blob.text());
  }catch{flash('无法导出，请再试一次。')}
}
export function photographer(session,io){
  const result=camera(session,io);
  if(mobileApp)result.actions.develop=()=>{
    const img=document.getElementById('negative');
    if(img)download(img.src,`成影相随-${img.alt}.webp`);
  };
  return result;
}
