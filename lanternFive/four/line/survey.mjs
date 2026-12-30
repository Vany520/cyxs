// 坐标约定：站在物件正面，局部 +Z 朝玩家。站位、模型、眼高取景共用这一份测绘。
const halfTurn=Math.PI,turn=halfTurn/2,angle=.52,normal=1.87;
// 主体水平半角的正切。窄屏只补足机关所需视野，平时的走动和手动缩放仍跟随相机。
const framing={signal:.49,tanks:.565,east:.548,west:.548,stage:.54,beam:.505,map:.55,motor:.56,roll:.51};
const distances={map:8.5,motor:5.82,tanks:6.83,stage:5.94,beam:5.94,vane:5.23};
function frameAngle(key,aspect,base){
  const spread=framing[key];
  if(!spread||aspect>=.92)return base;
  return Math.max(base,Math.min(108,Math.atan(spread/aspect)*360/Math.PI));
}
function point(key,name,operator,[x,z,yaw=0,lift=1.22,recess=normal]){
  const at=[x+recess*Math.sin(yaw),z+recess*Math.cos(yaw)];
  return {key,name,operator,at,focus:[x,lift,z],yaw,range:distances[key]??4.55,pitch:.33};
}
const surveys=[
  {
    size:[15,12],spawn:[[-1.45,3.25],[1.6,3.15]],
    blocks:[[0,-4.4,14.95,3.21],[-4.36,-1.9,2.55,1.1],[4.5,-1.85,2.46,1.23],
      [-6.27,1.82,1.94,2.85],[6.26,2.09,1.6,2.76]],
    sites:[point('signal','联动信号台',0,[-4.35,-1.77,angle,1.22,2.6]),point('roll','翻牌发车钟',1,[4.5,-1.71,-angle]),
      point('car','红车侧门',0,[1.47,-2.85,0,1.35]),point('punch','售票小亭',1,[-5.57,1.78,turn])],
    extra:[5.83,2.06,-turn,.84]
  },
  {
    size:[15,13],spawn:[[-1.54,3.6],[.82,3.6]],
    blocks:[[.02,-4.36,6.6,2.36],[-5.55,-2.3,2.28,2.58],[5.55,-2.15,2.45,2.1],
      [3.32,2.88,3.35,2.69],[-5.77,2.9,2.65,1.54]],
    sites:[point('tanks','三舱阀轮',0,[0,-3.46,0,1.68,2.46]),point('vent','黄铜气泵',1,[5.06,-1.62,-.91]),
      point('gauge','旧水尺',0,[-5.02,-1.8,.93,1.22,2.1]),point('pool','浮灯莲池',1,[2.65,2.37,-2.28,.78,2.12])],
    extra:[-5.1,2.65,1.92,.93]
  },
  {
    size:[16,12],spawn:[[-1.6,3.32],[1.6,3.32]],
    blocks:[[-5.95,-1.53,2.41,2.48],[5.95,-1.53,2.41,2.48],[-1.76,-4.75,2.15,1.95],
      [1.92,-4.7,2.63,2.04],[5.82,3.35,1.84,1.86]],
    sites:[point('west','西风筒',0,[-5.46,-.99,.86,1.43,2.27]),point('east','东风筒',1,[5.46,-.99,-.86,1.43,2.27]),
      point('vane','双尾风袋',0,[-1.76,-4.1,0,1.56,2.3]),point('receiver','卷纸收报机',1,[1.92,-4.1])],
    extra:[5.47,2.93,-2.35,1.38]
  },
  {
    size:[16,13],spawn:[[-1.09,4.38],[1.09,-4.38]],
    blocks:[[0,0,8.74,1.77],[-4.46,2.8,1.65,2.19],[4.53,-2.85,1.82,2.07],[6.88,2.25,1.73,2.23]],
    sites:[point('stage','台前纸景',0,[0,1.05,0,1.44,2.32]),point('beam','幕后的灯轨',1,[0,-1.05,halfTurn,1.36,2.33]),
      point('lens','取景框',0,[-3.93,2.89,turn]),point('hood','蓝镜灯罩',1,[3.93,-2.95,-turn])],
    extra:[6.43,2.03,-turn,.96]
  },
  {
    size:[16,13],spawn:[[-1.86,3.86],[1.61,3.72]],
    blocks:[[0,-2.41,5.55,4.36],[-5.5,-2.61,2.24,2.7],[5.55,-2.55,2.12,2.68],
      [5.68,2.4,2.52,2.08],[-5.53,2.5,2.36,2.3]],
    sites:[point('map','排路台',0,[0,-.43,0,1.884,3.58]),point('motor','发条放车机',1,[5.17,1.92,-2.13,1.54,2.54]),
      point('vault','月牙邮局',0,[-5.06,-1.98,.6,1.22,2.25]),point('bridge','吊桥绞盘',1,[5.09,-1.89,-.6,1.22,2.25])],
    extra:[-5.12,2.06,2.13,1.1,2.35]
  }
];
export function survey({id,keepsake:[key,name],relays}){
  const {size,spawn,blocks,sites,extra}=surveys[id-1];
  const pairs=sites.map(t=>({...t,peer:relays[1-t.operator].key}));
  const nook={...point(key,name,undefined,extra),extra:true};
  return {size,spawn,blocks,sites:[...pairs,nook],frameAngle};
}
