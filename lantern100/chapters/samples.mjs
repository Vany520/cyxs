import {scene,pair} from '../core/format.mjs';
import {dial,course,balance,tune} from '../core/devices.mjs';

export const samples=[
  scene([1,'open-window','窗台初见','照明',1],[
    pair([0,['beam','stairs'],.45,2.18,.51],['shutter','推开百叶'],['lamp','转动台灯'])
  ],{event:'window',ground:'desk',line:'窗台积了一层薄灰。你伸手推开百叶，一束光刚好落在我的脚边。',goal:'走到窗边'}),
  scene([16,'pig-quilt','小猪睡中间','支撑',2],[
    pair([0,['fold','stairs'],-.25,2.05,.56,5.9],['quilt','压住被角','pig'],['pillow','铺平被子','pillow'])
  ],{event:'quilt',ground:'bed',line:'“你睡哪边？” “都行，小猪睡中间。”',goal:'把小猪放在中间'}),
  scene([24,'tide-shell','一起挖到海','引流',3],[
    pair([0,['wet','floor'],1.15,3.02,.06,6.7],
      ['sand','挖沟排水','shovel',course(['沙坑','浅沟','海湾'],[0,1,2],'挖通水路')],
      ['shell','垒出干路','shell',dial(['迎浪','斜滩','背浪'],2,'堤口')])
  ],{event:'beach',ground:'sand',line:'你挖的那条小河真的流到了海里。我把最大的一枚贝壳留给了你。',goal:'一起看海'}),
  scene([38,'spinning-hook','空中接力棒','抛接',3],[
    pair([1,'spin',1.1,1.95,1.85,8.3],['wheel','牵手转圈'],['hook','握紧绳钩','hook'])
  ],{event:'spin',ground:'circus',line:'“等我落地，就换我来接你。”',goal:'并肩谢幕'}),
  scene([46,'sunny-shark','抱住晒好的鲨鱼','配重',3],[
    pair([0,['rope','stairs'],-.45,2.56,.55,6.6],
      ['winch','调整绳高',null,balance(1,3,'调平晾绳')],
      ['peg','松开衣夹',null,tune(['远夹','中夹','近夹'],[0,1,2],'依次松夹')])
  ],{event:'laundry',ground:'tile',line:'它比早上出门时胖了一圈，抱起来全是阳光的味道。',goal:'收好鲨鱼'})
];
