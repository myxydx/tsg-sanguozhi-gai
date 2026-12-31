/**
 * src/engine/sprite_anim_6f.js (TASK-35.1 + TASK-35.3)
 * 核心 8 将 6 状态战斗动作帧控制器（待机/挥击/受击/施策/倒地/胜利，其余角色无缝沿用双帧兼容回退）
 * 以及 3 大高光历史节点过场插画时间轴控制器（桃园结义/出师表/五丈原：渐显/题签/静默定格/可跳过）
 */
(function () {
  'use strict';

  window.TSG = window.TSG || {};

  const ENEMY_IDS = ["war_zhangjiao","war_zhangbao","war_zhangliang","war_huangjin","war_huangjin_archer","war_shanzei","war_inf","war_arc","war_cav","war_nav","war_mage","war_corrupt_duyou","war_tax_captain","war_tax_archer","war_tax_bailiff","war_caohong","war_caozhen","war_guosi","war_lijue","war_sunjian","war_wangshuang","war_wuyi","war_caozhang","war_sunli","war_wenqin"];
  const SUPPORT_IDS = ['sunquan','fazheng','zhugejin','sunqian','mifang','huangyueying','feiyi','dengzhi'];
  var HERO_6F_IDS = [
    ...SUPPORT_IDS, ...ENEMY_IDS,
    'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'caocao', 'lvbu', 'simayi',
    // TASK-36-gpt · 第二梯队 10 名将（含马超骑兵防裁切评估，维持 288×48 保证 5 人阵列零重叠）
    'machao', 'huangzhong', 'jiangwei', 'zhouyu', 'luxun', 'dengai', 'zhonghui', 'zhangjiao', 'xiahouyuan', 'zhangliao',
    // 39 名专属 2 帧武将全量升级为专属 6 帧（image_gen 手绘后 4 帧，统一朝左 Y=45）
    'jiangwan', 'jianyon', 'pangtong', 'wangping', 'weiyan', 'yangyi',
    'caimao', 'caoren', 'guohuai', 'guojia', 'lidian', 'wenpin', 'xiahoudun', 'xuchu', 'yujin', 'zhanghe',
    'chengpu', 'ganning', 'huanggai', 'lukang', 'lumeng', 'sunce', 'taishici',
    'duyu', 'simayan', 'simazhao',
    'chengong', 'huangquan', 'zangba', 'zhangren', 'chengyuanzhi', 'dengmao',
    'wenchou', 'yanliang', 'yuanshao', 'dongzhuo', 'gaoshun', 'huaxiong', 'jiaxu',
  ];
  var TROOP_6F_IDS = [
    'shanzei', 'huangjin', 'huangjin_archer', 'guanbing', 'xiliang', 'enemy_general', 'enemy_boss',
    'jingbing', 'shuijun', 'hubao', 'jinbing',
    'hebei', 'xuzubing', 'bingzhou', 'liangbu', 'weibu', 'weiqi', 'weinu', 'weishui',
    'jingshui', 'jingnu', 'shubu', 'shunu', 'shuqi', 'jinqi', 'jinshui',
  ];
  var MODEL_6F_IDS = [
    'model_shu_general', 'model_wei_general', 'model_wu_general', 'model_jin_general',
    'model_cavalry_general', 'model_archer_general', 'model_strategist', 'model_yellow_priest',
  ];
  var ALL_6F_IDS = HERO_6F_IDS.concat(TROOP_6F_IDS, MODEL_6F_IDS);
  var sheetIds = new Set(ALL_6F_IDS);
  var ARCHETYPE_6F_FALLBACK = {
    cav: 'xiliang',
    arc: 'huangjin_archer',
    nav: 'shuijun',
    inf: 'guanbing',
  };
  var STATE_INDEX = { idle: 0, attack: 1, hit: 2, cast: 3, down: 4, victory: 5 };
  var STATE_DURATION_MS = { idle: 520, attack: 260, hit: 240, cast: 380, down: 9999, victory: 600 };

  window.TSG.SpriteAnim6F = {
    SUPPORT_IDS, ENEMY_IDS,
    HERO_IDS: HERO_6F_IDS,
    TROOP_IDS: TROOP_6F_IDS,
    ALL_IDS: ALL_6F_IDS,
    ARCHETYPE_FALLBACK: ARCHETYPE_6F_FALLBACK,
    STATE_INDEX: STATE_INDEX,
    STATE_DURATION_MS: STATE_DURATION_MS,
    FRAME_W: 48,
    FRAME_H: 48,
    SHEET_W: 288,
    has6F: function (id) {
      return sheetIds.has(id);
    },
    getSheetPath: function (id, troopType) {
      if (this.has6F(id)) return 'assets/battle/' + id + '_6f.png';
      if (typeof ARCHETYPE_6F_FALLBACK[troopType] === 'string') {
        return 'assets/battle/' + ARCHETYPE_6F_FALLBACK[troopType] + '_6f.png';
      }
      return null;
    },
    getFrameRect: function (id, stateName, troopType) {
      if (this.has6F(id) || (typeof ARCHETYPE_6F_FALLBACK[troopType] === 'string')) {
        var idx = typeof STATE_INDEX[stateName] === 'number' ? STATE_INDEX[stateName] : 0;
        return { sx: idx * 48, sy: 0, sw: 48, sh: 48, is6F: true, nativeFacing: 'left' };
      }
      var f2 = (stateName === 'attack' || stateName === 'cast' || stateName === 'victory') ? 1 : 0;
      return { sx: f2 * 48, sy: 0, sw: 48, sh: 48, is6F: false };
    },
  };

  var CUTSCENE_ILLUSTS = {
    uprising_oath: illustration('uprising','黄巾起义'),
    hulao_duel: illustration('duel','三英战吕布 · 合击'),
    EV_03: illustration('yellow_turban', '黄巾起事'),
    EV_06: illustration('hulao_three', '三英战吕布'),
    EV_07: illustration('xuzhou_entrust', '徐州让牧'),
    EV_08: illustration('five_passes', '千里走单骑'),
    guandu: illustration('guandu_wuchao', '乌巢火起'),
    EV_09: illustration('longzhong_plan', '隆中对策'),
    A1_E09_CHANGBAN_REC_ZHAO: illustration('changban_bridge', '长坂当阳桥'),
    jiangdong: illustration('jiangdong_oath', '孙刘结盟'),
    chengdu: illustration('hanzhong_entry', '剑门入蜀'),
    dingjun: illustration('dingjun_hill', '定军山'),
    A2_E07_FLOOD_SEVEN_ARMIES: illustration('fan_flood', '水淹七军'),
    A2_E10_YILING_BAIDI_ENTRUST: illustration('yiling_fire', '火烧连营'),
    A3_E01_NANZHONG_PACIFY: illustration('nanman_pacify', '五月渡泸'),
    tianshui: illustration('tianshui_jiangwei', '天水收姜维'),
    jieting: illustration('jieting_fall', '街亭失守'),
    kongcheng: illustration('kongcheng_lute', '空城抚琴'),
    gaopingling: illustration('gaopingling', '高平陵之变'),
    taoxi: illustration('taoxi_victory', '洮西大捷'),
    jiange: illustration('jiange_last_stand', '剑阁守险'),
    yinping: illustration('yinping_march', '偷渡阴平'),
    A4_E06A_AFTERMATH_LU_KANG: illustration('xiling_lukang', '西陵余晖'),
    A4_E05B_ENDING_IF_CHANGAN: illustration('if_changan_fall', '克复长安'),
    EV_12: illustration('if_luoyang_han', '还于旧都'),
    peace: illustration('ending_peace', '九州承平'),
    EV_02: {
      id: 'cutscene_peach_oath',
      src: 'assets/bg/cutscene_peach_oath.jpg',
      title: '桃园结义',
      subtitle: '不求同年同月同日生，只愿同年同月同日死',
      fadeInMs: 650,
      holdMs: 2400,
    },
    A3_E01_CHUSHIBIAO: {
      id: 'cutscene_chushibiao',
      src: 'assets/bg/cutscene_chushibiao.jpg',
      title: '前出师表',
      subtitle: '鞠躬尽瘁，死而后已',
      fadeInMs: 700,
      holdMs: 2600,
    },
    EV_10: {
      id: 'cutscene_wuzhang_star',
      src: 'assets/bg/cutscene_wuzhang_star.jpg',
      title: '秋风五丈原',
      subtitle: '星落秋风五丈原，汉祚犹存一片心',
      fadeInMs: 800,
      holdMs: 2800,
    },
    CHIBI_FIRE: {
      id: 'cutscene_chibi_fire',
      src: 'assets/bg/cutscene_chibi_fire.jpg',
      title: '赤壁火船',
      subtitle: '东风借火照大江，三国鼎足自此始',
      fadeInMs: 700,
      holdMs: 2500,
    },
    A2_E10_BAIDI_ENTRUST: {
      id: 'cutscene_baidi_entrust',
      src: 'assets/bg/cutscene_baidi_entrust.jpg',
      title: '白帝托孤',
      subtitle: '君才十倍曹丕，必能安国，终定大事',
      fadeInMs: 800,
      holdMs: 2800,
    },
    TAIKANG_WU: {
      id: 'cutscene_taikang_wu',
      src: 'assets/bg/cutscene_taikang_wu.jpg',
      title: '太康伐吴',
      subtitle: '王濬楼船下益州，金陵王气黯然收',
      fadeInMs: 750,
      holdMs: 2600,
    },
  };

  function illustration(name, title) {
    var id = 'cutscene_' + name;
    return { id: id, src: 'assets/bg/' + id + '.jpg', title: title, fadeInMs: 700, holdMs: 2400 };
  }

  // 城池战后、前线战役和四幕对白共用插画，保持旧演出编号可用。
  var aliases = {
    oath:'EV_02', taoyuan:'EV_02', guangzong:'EV_03', hulao:'EV_06', xuzhou:'EV_07',
    bianshui:'EV_08', xinye:'EV_09', changban:'A1_E09_CHANGBAN_REC_ZHAO', jiangxia:'A1_E09_CHANGBAN_REC_ZHAO',
    chibi:'CHIBI_FIRE', hanzhong:'dingjun', xiangfan_water:'A2_E07_FLOOD_SEVEN_ARMIES',
    yiling:'A2_E10_YILING_BAIDI_ENTRUST', baidi:'A2_E10_BAIDI_ENTRUST',
    nanzhong:'A3_E01_NANZHONG_PACIFY', qishan:'jieting', chushibiao:'A3_E01_CHUSHIBIAO',
    wuzhang:'EV_10', xiling:'A4_E06A_AFTERMATH_LU_KANG', EV_11:'jiange',
    taikang:'TAIKANG_WU', jianye:'TAIKANG_WU',
    A1_E01_YELLOW_TURBAN_PROLOGUE:'EV_03', A1_E02_REC_GUAN_ZHANG:'EV_02',
    A1_E05_HULAO_VANGUARD:'EV_06', A1_E06_FIVE_PASSES_SLICE:'EV_08',
    A1_E08_THREE_VISITS_LONGZHONG:'EV_09', A2_E05_DEATH_PANG_TONG:'chengdu',
    A2_E06_HANZHONG_CAO_ZHANG_CUT:'dingjun', A3_E02_QISHAN_JIETING:'jieting',
    A3_E05_DEATH_ZHUGE_LIANG:'EV_10', A4_E02_LONGYOU_DANGU:'taoxi',
    A4_E04_JIange_YINPING_MIANZHU:'jiange', A4_E05A_ENDING_HISTORICAL:'jiange'
  };
  // 按原始对白的零基序号切镜，选项追加的台词不占序号。
  var beats = {
    A1_E06_FIVE_PASSES_SLICE: {9:'guandu'},
    A2_E10_YILING_BAIDI_ENTRUST: {3:'baidi'},
    A3_E02_QISHAN_JIETING: {0:'chushibiao', 1:'tianshui', 2:'jieting', 8:'kongcheng', 9:'tianshui'},
    A4_E01_GONGSUN_YUAN_SIDE: {3:'gaopingling', 7:null},
    A4_E04_JIange_YINPING_MIANZHU: {1:'yinping'},
    A4_E06A_AFTERMATH_LU_KANG: {4:'taikang', 5:'peace'}
  };
  window.TSG.CutsceneIllust = {
    CATALOG: CUTSCENE_ILLUSTS,
    getForEvent: function (eventId, index) {
      var cuts = beats[eventId];
      if (cuts && Number.isInteger(index)) {
        for (var i = index; i >= 0; i--) {
          if (i in cuts) { eventId = cuts[i]; break; }
        }
      }
      var key = aliases[eventId] || eventId;
      return CUTSCENE_ILLUSTS[key] || null;
    },
    computeTimeline: function (elapsedMs, spec) {
      var s = spec || { fadeInMs: 700, holdMs: 2400 };
      var fade = Math.max(1, s.fadeInMs || 700);
      var hold = Math.max(1, s.holdMs || 2400);
      var alpha = Math.max(0, Math.min(1, elapsedMs / fade));
      var titleAlpha = Math.max(0, Math.min(1, (elapsedMs - fade * 0.4) / 450));
      var done = elapsedMs >= (fade + hold);
      return { alpha: alpha, titleAlpha: titleAlpha, done: done, skippable: elapsedMs >= 250 };
    },
  };
})();
