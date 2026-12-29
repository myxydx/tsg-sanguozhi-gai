/**
 * src/engine/sprite_anim_6f.js (TASK-35.1 + TASK-35.3)
 * 核心 8 将 6 状态战斗动作帧控制器（待机/挥击/受击/施策/倒地/胜利，其余角色无缝沿用双帧兼容回退）
 * 以及 3 大高光历史节点过场插画时间轴控制器（桃园结义/出师表/五丈原：渐显/题签/静默定格/可跳过）
 */
(function () {
  'use strict';

  window.TSG = window.TSG || {};

  var HERO_6F_IDS = [
    'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'caocao', 'lvbu', 'simayi',
    // TASK-36-gpt · 第二梯队 10 名将（含马超骑兵防裁切评估，维持 288×48 保证 5 人阵列零重叠）
    'machao', 'huangzhong', 'jiangwei', 'zhouyu', 'luxun', 'dengai', 'zhonghui', 'zhangjiao', 'xiahouyuan', 'zhangliao',
  ];
  var TROOP_6F_IDS = [
    'shanzei', 'huangjin', 'huangjin_archer', 'guanbing', 'xiliang', 'enemy_general', 'enemy_boss',
    'jingbing', 'shuijun', 'hubao', 'jinbing',
    'hebei', 'xuzubing', 'bingzhou', 'liangbu', 'weibu', 'weiqi', 'weinu', 'weishui',
    'jingshui', 'jingnu', 'shubu', 'shunu', 'shuqi', 'jinqi', 'jinshui',
  ];
  var ALL_6F_IDS = HERO_6F_IDS.concat(TROOP_6F_IDS);
  var ARCHETYPE_6F_FALLBACK = {
    cav: 'xiliang',
    arc: 'huangjin_archer',
    nav: 'shuijun',
    inf: 'guanbing',
  };
  var STATE_INDEX = { idle: 0, attack: 1, hit: 2, cast: 3, down: 4, victory: 5 };
  var STATE_DURATION_MS = { idle: 520, attack: 260, hit: 240, cast: 380, down: 9999, victory: 600 };

  window.TSG.SpriteAnim6F = {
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
      return ALL_6F_IDS.indexOf(id) >= 0;
    },
    getSheetPath: function (id, troopType) {
      if (this.has6F(id)) return 'assets/battle/' + id + '_6f.png';
      if (troopType && ARCHETYPE_6F_FALLBACK[troopType]) {
        return 'assets/battle/' + ARCHETYPE_6F_FALLBACK[troopType] + '_6f.png';
      }
      return null;
    },
    getFrameRect: function (id, stateName, troopType) {
      if (this.has6F(id) || (troopType && ARCHETYPE_6F_FALLBACK[troopType])) {
        var idx = STATE_INDEX[stateName] != null ? STATE_INDEX[stateName] : 0;
        return { sx: idx * 48, sy: 0, sw: 48, sh: 48, is6F: true, nativeFacing: 'left' };
      }
      var f2 = (stateName === 'attack' || stateName === 'cast' || stateName === 'victory') ? 1 : 0;
      return { sx: f2 * 48, sy: 0, sw: 48, sh: 48, is6F: false };
    },
  };

  var CUTSCENE_ILLUSTS = {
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

  window.TSG.CutsceneIllust = {
    CATALOG: CUTSCENE_ILLUSTS,
    getForEvent: function (eventId) {
      return CUTSCENE_ILLUSTS[eventId] || null;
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
