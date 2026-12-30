import {T,bake,group} from '../../../lantern100/view/craft.js';
import {materials} from './materials.mjs';
import {imprint,onBack} from './imprints.mjs';
import {caseAt} from '../story/index.mjs';

// 顺序固定为两份材料、两份观察样本。背印的角数与章次对应。
const designs=[null,
  'chalk memo stars pins','spindle cord worn route','strips grain steps spindle','crescent film bell cord',
  'pin wire measure4 holes3','strips rim crescent memo','cord measure3 memo rim','seal clamp lines steps',
  'film clamp crook crescent','crescent wire lines rim',
  'rim net waves strips','memo rim worn strips','spindle plume rim route','spindle measure5 cup3 cup2',
  'spool rim holes2 lines','plume spindle sound sash','film mask steps lines','tube line crescent holes4',
  'bladder tube cord measure3','measure6 tube lines stamp',
  'film wire spindle lines','grain net route steps','rim strips wing worn','grain mask waves holes2',
  'mask cord crescent spindle','plume tube route holes3','bottle brush cord lines','seal sash roll memo',
  'wire rim waves lines','spindle clamp measure7 measure6',
  'stars mask crescent rim','spindle rim worn stamp','spindle roll grain crook','rim bottle plume sound',
  'wing seal route steps','pin spindle roll cord','wing clamp measure4 waves','sash pins steps strips',
  'chalk memo lines holes4','rim spindle cord measure3',
  'spool weight lines cord','strips clamp route pins','measure6 spindle steps lines','film mask holes3 rim',
  'spindle line measure4 crook','sling rim lines steps','cord holes5 memo clamp','memo cord pins rim',
  'film memo stamp frame','seal note crook route'
];
const dyes=[0xb84036,0x1e796c,0x245f89,0x974560,0x506a48];
export function specimen(id,i){
  const c=caseAt(id),chapter=Math.floor((id-1)/10);
  const dye=id===1&&i===0?0x217469:dyes[(chapter+i)%dyes.length];
  const root=new T.Group(),part=group(root,c.finds[i].name);
  const name=designs[id].split(' ')[i],make=materials[name.replace(/\d$/,'')];
  if(make)make(part,dye,Number(name.at(-1)));
  else{imprint(part,dye,name);onBack(part,i,chapter)}
  bake(part);
  const bounds=new T.Box3().setFromObject(part,true),size=bounds.getSize(new T.Vector3());
  part.position.sub(bounds.getCenter(new T.Vector3()));
  root.name=c.finds[i].name;root.userData.pattern=name;
  root.userData.dimensions=size.toArray();return root;
}
