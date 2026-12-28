// 依战役顺序布点，城池归属仍由原有攻城结算维护。将名参考《三国志》魏、蜀、吴书。
(function(T){
  'use strict';
  const rows = [
    'qingfeng','guangzong','sishui','hulao','luoyang',
    'shouchun 寿春讨袁术 攻坚 334 138 11 纪灵 中军 siege guard',
    'xuzhou',
    'baima 白马渡口 渡口 264 111 13 颜良 北骑 plain rush',
    'yanjin 延津南岸 渡口 264 110 14 文丑 弓骑 plain volley',
    'bianshui 过五关斩六将 关隘 264 109 14 东岭 洛阳 siege passes',
    'guandu',
    'bowang 博望坡 伏击 200 171 16 夏侯惇 李典 mountain fire',
    'xinye_outpost 新野前哨 前哨 199 171 17 吕旷 吕翔 plain rush',
    'xinye',
    'changban 当阳长坂 阻击 216 196 17 曹纯 曹休 plain rush',
    'jiangxia',
    'fankou 樊口水哨 水战 282 196 19 张允 水军 water river',
    'chibi',
    'huarong 华容追击道 追击 168 230 21 乐进 曹仁 plain rush',
    'lingling 零陵道 前哨 168 231 21 刘度 郡兵 plain mend',
    'guiyang 桂阳武陵道 前哨 168 232 22 赵范 金旋 plain guard',
    'changsha 长沙城下 外郭 168 233 22 韩玄 黄忠 魏延 siege volley',
    'jingzhou',
    'jiangzhou 江州义释严颜 攻坚 58 234 23 严颜 巴军 siege resolve',
    'fushui 涪水关 关隘 57 234 23 杨怀 高沛 mountain guard',
    'luocheng 雒城外围 关隘 56 234 24 张任 刘璝 mountain volley',
    'jiameng 葭萌关夜战 关隘 55 234 24 马超 马岱 mountain persuade',
    'chengdu',
    'xiangfan_water 威震华夏·战于禁庞德 水战 54 173 25 于禁 庞德 water flood',
    'maicheng_breakout 麦城突围战 突围 54 172 25 吕蒙 潘璋 朱然 siege breakout',
    'dangqu 宕渠隘口 关隘 54 171 25 张郃 轻步 mountain flank',
    'dingjun 定军山 山战 54 170 26 夏侯渊 郭淮 mountain rush',
    'hanshui 汉水空营战 伏击 54 169 26 徐晃 追骑 plain emptyCamp',
    'hanzhong',
    'wuxia_zigui 巫峡秭归前哨 前哨 54 125 27 孙桓 李异 water river',
    'xiaoting_outpost 猇亭前哨 前哨 54 124 27 徐盛 潘璋 water guard',
    'yiling 夷陵之战 守险 54 123 28 陆逊 朱然 韩当 mountain burn',
    'nanzhong 征南中·伐孟获 营寨 54 122 29 孟获 雍闿 精锐 mountain pacify',
    'jieting 街亭隘口 关隘 54 121 30 张郃 费曜 mountain drought',
    'qishan',
    'xingshi 兴势山拒魏 阻击 72 85 30 曹爽 夏侯玄 昭军 mountain hold',
    'chencang 陈仓孤城 攻坚 72 84 30 郝昭 弩兵 siege guard',
    'lucheng 卤城之战 野战 72 83 31 司马懿 张郃 郭淮 plain rush',
    'mumen 木门道 伏击 72 82 31 张郃 魏军 mountain ambush',
    'wuzhang',
    'taoxi 洮西段谷 野战 111 81 33 王经 邓艾 plain flank',
    'jiange 剑阁守险 关隘 112 81 34 钟会 魏军 mountain guard',
    'mianzhu 绵竹死战 守险 113 81 34 邓艾 邓忠 师纂 siege lastStand',
    'changan',
    'tongguan 潼关东口 关隘 268 156 35 陈泰 徐质 siege rush',
    'xuchang',
    'xiling 西陵峡口 水战 334 234 39 步协 陆抗 water river',
    'shitou 石头城外郭 外郭 335 234 41 丁奉 朱然 siege assault',
    'jianye'
  ];
  const units={中军:"袁术中军",巴军:"巴郡守军",追骑:"曹军追骑",昭军:"司马昭偏师",精锐:"南中精锐",东岭:"东岭守将",洛阳:"洛阳守将",北骑:'河北重骑',弓骑:'河北弓骑',守军:'曹营守军',水军:'荆州水军',郡兵:'零陵郡兵',轻步:'魏军轻步',弩兵:'魏军弩兵',魏军:'魏军前锋'};
  // 模板只提供基础数值，战斗身份和头像使用本人的 ID。
  const ids={东岭:'pass_0_0',洛阳:'pass_0_1',纪灵:"jiling",严颜:"yanyan",马岱:"madai",曹爽:"caoshuang",夏侯玄:"xiahouxuan",邓忠:"dengzhong",师纂:"shizuan",蔡阳:'caiyang',李典:'lidian',吕旷:'lvkuang',吕翔:'lvxiang',曹纯:'caochun',曹休:'caoxiu',文聘:'wenpin',
    张允:'zhangyun',徐晃:'xuhuang',于禁:'yujin',乐进:'lejin',刘度:'liudu',赵范:'zhaofan',金旋:'jinxuan',
    韩玄:'hanxuan',杨怀:'yanghuai',高沛:'gaopei',刘璝:'liugui',庞德:'pangde',吕蒙:'lvmeng',潘璋:'panzhang',
    朱然:'zhuran',孙桓:'sunhuan',李异:'liyi',徐盛:'xusheng',陆逊:'luxun',韩当:'handang',雍闿:'yongkai',
    孟获:'menghuo',费曜:'feiyao',郝昭:'haozhao',王经:'wangjing',陈泰:'chentai',徐质:'xuzhi',满宠:'manchong',
    步协:'buxie',丁奉:'dingfeng'};
  // key 维持既有存档与模拟种子，id 为制作人剧本标识。
  const sceneIds={"bianshui":"five_passes_gauntlet","xiangfan_water":"xiangfan_flood","nanzhong":"nanzhong_menghuo","shouchun":"shouchun_yuanshu","jiangzhou":"jiangzhou_yanyan","jiameng":"jiameng_machao","hanshui":"hanshui_empty_camp","xingshi":"xingshi_wangping","lucheng":"lucheng_beifa","jiange":"jiange_defense","mianzhu":"mianzhu_last_stand"};
  Object.assign(sceneIds,{"baima":"baima_ferry","yanjin":"yanjin_south","bowang":"bowang_slope","xinye_outpost":"xinye_outpost","changban":"changban_rearguard","fankou":"fankou_navy","huarong":"huarong_pursuit","lingling":"lingling_road","guiyang":"guiyang_wuling_road","changsha":"changsha_outer","fushui":"fushui_pass","luocheng":"luocheng_outer","maicheng_breakout":"maicheng_breakout","dangqu":"dangqu_pass","dingjun":"dingjunshan","wuxia_zigui":"wuxia_zigui","xiaoting_outpost":"xiaoting_outpost","yiling":"yiling","jieting":"jieting_pass","chencang":"chencang_siege","mumen":"mumen_ambush","taoxi":"taoxi_dangu","tongguan":"tongguan_east","xiling":"xiling_gorge","shitou":"shitoucheng_outer"});
  const list=T.SUB_BOSSES=[];
  const route=T.MAIN_ROUTE=[];
  const cues={shouchun:'袁术称帝，寿春粮尽，破其中军！',jiangzhou:'巴郡守军誓与城池共存亡！',jiameng:'夜骑来袭，挫其锐气，劝马超归附。',hanshui:'大开营门，偃旗息鼓，待追骑近前再击！',xingshi:'王平据险列阵，待魏军疲惫再反击。',nanzhong:'山中瘴雾深重，此行当以攻心为上。',maicheng_breakout:'麦城粮尽，护住退路，坚持四回合！',yiling:'暑气逼人，守住山口四回合，掩护诸营撤离！',changban:'百姓还在渡河，挡住追骑！',jieting:'汲道已断，药草须省着用。'};
  for(const [i,row] of rows.entries()){
    const chapterIdx=[2,4,7,14,19,30,41,49,51,54].findIndex(n=>i<n);
    const [id,name,kind,x,y,lv,...names]=row.split(' ');
    const prerequisiteId=route[i-1]?.id||null;
    if(!name){
      const town=T.TOWNS[id];
      route.push({id,key:id,name:town.name,chapterIdx,mapPos:{x:town.x,y:town.y},target:id,prerequisiteId});
      continue;
    }
    const target=rows.slice(i).find(r=>!r.includes(' '));
    const battleRule=names.pop(),terrain=names.pop();
    const enemyNames=names.map(n=>units[n]||n);
    const templateIds=names.map((n,j)=>Object.keys(T.GENERALS).find(k=>T.GENERALS[k].name===n)||
      (units[n]?(terrain==='water'?'shuijun':'jingbing'):['caoren','zhangliao','guohuai'][j]));
    const enemyIds=names.map((name,i)=>ids[name]||templateIds[i]);
    const node={id,name,chapterIdx,kind,mapPos:{x:+x,y:+y},recLv:+lv,target,
      gateRule:target==='changan'?'finale':target,prerequisiteId,enemyNames,enemyIds,templateIds,terrain,
      expMult:0.45,oneTimeFlag:'won_'+id,battleRule,openingCue:cues[id]||'',
      holdTurns:['breakout','burn'].includes(battleRule)?4:0};
    if(id==='bianshui')node.waves=[
      ['东岭守将','洛阳守将'],['荥阳守将','滑州守将'],['黄河渡口守将','蔡阳']
    ];
    node.key=id;
    node.id=sceneIds[id]||id;
    if(id==='shouchun')node.expMult=.42;
    const script=T.CampaignDirecting?.[node.id];
    if(script){
      Object.assign(node,script);
      if(node.waves)node.waveCues=[script.wave2,script.wave3];
    }
    list.push(node);
    route.push(node);
  }
})(window.TSG);
