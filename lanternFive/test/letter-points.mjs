export const locations={
  quilt:[-4.79,1.19,-2.68],press:[4.48,1.22,.54],type:[4.48,1.28,-.53],
  boat:[1.51,.041,2.83],shade:[-5.41,1.96,-.52],kite:[3.23,.76,2.68]
};
export const parts={
  quilt:{stitchL:[-5.55,1.2,-2.01],stitchC:[-4.81,1.2,-2.01],stitchR:[-4.07,1.2,-2.01]},
  press:{feed:[4.48,.88,.69],print:[4.48,1.54,.69]},type:{rotate:[4.48,1.31,-.64]},
  boat:{leftBank:[.86,.13,3.56],rightBank:[2.16,.13,3.56]},
  shade:{lightUp:[-5.41,1.96,-.52],leafKey:[-5.41,.99,-.24],moonKey:[-5.94,.99,-.24],starKey:[-4.88,.99,-.24]},
  kite:{unwind:[3.6,.76,2.68],windIn:[2.86,.76,2.68],launch:[3.23,1.37,2.33]}
};
export const walks={
  1:[[0,'quilt','stitchL'],[1,'quilt','stitchR']],
  4:[[0,'press','feed'],[1,'type','rotate'],[1,'type','rotate'],[0,'press','print']],
  12:[[1,'boat','rightBank'],[0,'boat','leftBank']],
  16:[[1,'shade','lightUp'],[0,'shade','leafKey'],[1,'shade','moonKey'],[0,'shade','starKey']],
  20:[[0,'kite','unwind'],[0,'kite','unwind'],[1,'kite','launch']]
};
for(let id=1;id<=50;id++){
  if(walks[id])continue;
  const key=`aside${id}`;
  walks[id]=[[0,key,'startPlay'],[1,key,'joinPlay']];
}
