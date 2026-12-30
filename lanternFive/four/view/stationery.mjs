import {CanvasTexture,DoubleSide,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';

const width=1080,height=680,full=Math.PI*2;
const tones=['#b53a32','#266f76'];
function grain(c){
  const tint=c.createLinearGradient(0,0,width,height);
  tint.addColorStop(0,'#ffe0ae');tint.addColorStop(.21,'#fff4d6');tint.addColorStop(.71,'#ffefcc');tint.addColorStop(1,'#ecbb86');
  c.fillStyle=tint;c.fillRect(0,0,width,height);
  c.fillStyle='#aa54251a';
  for(let i=1;i<6600;i++){
    const x=(i*9173)%width,y=(i*i*3557+i*173)%height;
    c.fillRect(x,y,i%6+.4,.87);
  }
  for(const [x,y] of [[0,164],[0,449]]){
    const crease=c.createLinearGradient(x,y-9,x,y+11);
    crease.addColorStop(0,'#fff8dd00');crease.addColorStop(.49,'#dca36746');
    crease.addColorStop(.5,'#fffdf1bd');crease.addColorStop(1,'#ffe8bc00');
    c.fillStyle=crease;c.fillRect(31,y-9,width-62,20);
  }
}
function border(c){
  c.save();c.translate(width/2,height/2);
  for(const d of [1,-1]){
    c.scale(d,d);
    for(let i=0;i<26;i++){
      const x=i*40-522;
      c.fillStyle=tones[i%2];c.beginPath();c.moveTo(x,-329);c.lineTo(x+22,-329);
      c.lineTo(x+13,-315);c.lineTo(x-9,-315);c.fill();
    }
    for(let i=0;i<16;i++){
      const y=i*39-300;
      c.fillStyle=tones[i%2];c.beginPath();c.moveTo(514,y);c.lineTo(514,y+21);
      c.lineTo(529,y+12);c.lineTo(529,y-9);c.fill();
    }
  }
  c.restore();c.strokeStyle='#b58752';c.lineWidth=1.8;c.strokeRect(34,34,width-68,height-68);
}
function mark(c,today){
  c.save();c.translate(898,196);c.rotate(-.218);c.globalAlpha=.28;c.strokeStyle=tones[+today];
  for(const radius of [93,85,62]){
    c.lineWidth=radius===85?2:5;c.beginPath();c.arc(0,0,radius,0,full);c.stroke();
  }
  c.lineWidth=3;
  for(let i=0;i<36;i++){
    c.rotate(full/36);c.beginPath();c.moveTo(0,79);c.lineTo(0,70);c.stroke();
  }
  c.beginPath();c.arc(0,0,37,Math.PI,full);c.lineTo(37,39);c.lineTo(-37,39);c.closePath();
  c.moveTo(0,-37);c.lineTo(0,39);c.moveTo(-37,0);c.lineTo(37,0);c.stroke();
  for(let i=-1;i<=1;i++){
    const y=i*17;c.beginPath();c.moveTo(-25,y+12);
    c.bezierCurveTo(35,y-27,68,y+41,140,y+8);c.stroke();
  }
  c.restore();
}
export function stationery(today){
  const page=document.createElement('canvas');page.width=width;page.height=height;
  const c=page.getContext('2d');grain(c);border(c);mark(c,today);
  const map=new CanvasTexture(page);map.colorSpace=SRGBColorSpace;
  const face=new MeshBasicMaterial({map,side:DoubleSide});face.userData.letters=true;
  const sheet=new PlaneGeometry(1,1,32,16),v=sheet.attributes.position;
  for(let i=0;i<v.count;i++){
    const edge=Math.pow(v.getX(i)*2,6),fold=Math.cos(v.getY(i)*8);
    v.setZ(i,edge*(.024-.025*fold)-.003*fold);
  }
  const paper=new Mesh(sheet,face);paper.name='有折痕的航空信笺';return paper;
}
