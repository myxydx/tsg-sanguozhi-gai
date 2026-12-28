(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // TASK-27.3 & 27.4 · 五丈原丞相生还分支、晋军伐吴短章、五虎短剧情战与四条核心伏笔链
  // 零依赖原生 JS IIFE，零新增 AI 生图，复用现有视觉资产与 TSG.Save.normalize() 兼容
  // ══════════════════════════════════════════════════════════════

  var JIN_WU_KEY = 'tsg_unlocked_jin_conquest_wu';

  function getFlags(state) {
    if (!state) return {};
    state.storyState = state.storyState || { flags: {}, if_metrics: {} };
    state.storyState.flags = state.storyState.flags || {};
    return state.storyState.flags;
  }

  function getMetrics(state) {
    if (!state) return {};
    state.storyState = state.storyState || { flags: {}, if_metrics: {} };
    state.storyState.if_metrics = state.storyState.if_metrics || {};
    return state.storyState.if_metrics;
  }

  // ─── 1. 五丈原丞相生还分支（与正史星落严格互斥） ───
  TSG.WuzhangSurvival = {
    MIN_SUPPLY_RATIO: 0.35,

    SURVIVAL_LINES: [
      { speaker: '旁白', text: '渭南秋风渐缓，军中粮道充盈，诸将分理簿书，丞相得以静养旬日，病势渐稳。' },
      { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '（轻抚羽扇，神色转安）多亏诸君分忧、粮储未竭。此身既尚可支，便与尔等共赴长安，续完未竟之志！' },
      { speaker: '姜维', portraitId: 'jiangwei', text: '丞相安康，三军士气大振！八卦阵法仍在，司马氏再难久拒关中！' },
    ],

    CHANGAN_SURVIVED_LINES: [
      { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '昔日隆中对策，今日终见关中旌旗。传令三军：入城秋毫无犯，安抚父老！' },
      { speaker: '姜维', portraitId: 'jiangwei', text: '谨遵丞相军令，关中百姓箪食壶浆，久望汉旗矣！' },
    ],

    evaluate: function (state) {
      if (!state) return { survived: false, reasons: ['no_state'] };
      var f = getFlags(state);
      var m = getMetrics(state);
      var supply = typeof m.supply_reserve_ratio === 'number' ? m.supply_reserve_ratio : 0;
      var hasRestChoice = !!(f.wuzhang_delegate_rest || (state.choices && (state.choices.wuzhang === 'A' || state.choices.wuzhang === 'b' || state.choices.wuzhang === 'B')) || f.wuzhang_supply_choice === 'A' || f.wuzhang_supply_choice === 'b');
      var hasForeshadow = !!(f.foreshadow_qishan_fatigue || f.a3_e04_supply_preserved || f.a3_e02_civilians_settled);
      var reasons = [];
      if (supply < this.MIN_SUPPLY_RATIO) reasons.push('supply_below_0.35');
      if (!hasRestChoice) reasons.push('missing_delegate_rest_choice');
      if (!hasForeshadow) reasons.push('missing_qishan_foreshadow');
      return {
        survived: reasons.length === 0,
        supply: supply,
        hasRestChoice: hasRestChoice,
        hasForeshadow: hasForeshadow,
        reasons: reasons,
      };
    },

    applyOutcome: function (state) {
      var res = this.evaluate(state);
      var f = getFlags(state);
      if (res.survived) {
        f.zhuge_survived = true;
        f.dead_zhuge_liang = false;
        f.epitaph_zhuge_liang_unlocked = false;
        if (state.chronicle && Array.isArray(state.chronicle.entries) && !state.chronicle.entries.some(function (e) { return e.townId === 'wuzhang_survived'; })) {
          state.chronicle.entries.push({
            townId: 'wuzhang_survived',
            townName: '五丈原 · 丞相生还',
            year: '234年秋',
            verdict: 'if_survival',
            title: '渭南分权静养，丞相病愈存身',
            text: '五丈原粮道充盈，诸将分理政务，诸葛亮得以养病转安，亲率大军续筹长安之役。',
          });
        }
      } else {
        f.zhuge_survived = false;
        f.dead_zhuge_liang = true;
      }
      return res;
    },
  };

  // ─── 2. 通关解锁「太康元年·晋军伐吴」独立短章（280年） ───
  TSG.JinConquestWu = {
    id: 'jin_conquest_wu_280',
    title: '太康元年·晋军伐吴',
    year: '280年春',
    STORAGE_KEY: JIN_WU_KEY,

    isUnlocked: function (state) {
      if (state && state.storyState && state.storyState.flags && state.storyState.flags.unlocked_jin_conquest_wu) {
        return true;
      }
      if (TSG.StorageAdapter && TSG.StorageAdapter.getItem) {
        if (TSG.StorageAdapter.getItem(JIN_WU_KEY) === '1') return true;
      }
      if (TSG.Save && TSG.Save.isCleared && TSG.Save.isCleared()) return true;
      return false;
    },

    unlock: function (state) {
      if (state) {
        getFlags(state).unlocked_jin_conquest_wu = true;
      }
      if (TSG.StorageAdapter && TSG.StorageAdapter.setItem) {
        try { TSG.StorageAdapter.setItem(JIN_WU_KEY, '1'); } catch (e) {}
      }
      return true;
    },

    introLines: [
      { speaker: '旁白', text: '太康元年（280年）春，晋武帝司马炎遣杜预、王濬、羊祜旧部六路并进，直指江东建业。' },
      { speaker: '杜预', portraitId: 'duyu', text: '今兵威已振，譬如破竹，数节之后，皆迎刃而解，无复着手处也！' },
      { speaker: '王濬', text: '益州楼船顺流东下，铁锁横江亦难阻我水师直抵石头城！' },
      { speaker: '张悌', text: '吴国虽危，吾为丞相岂可坐视社稷倾覆？纵死版桥，亦不负江东父老！' },
    ],

    epilogueLines: [
      { speaker: '旁白', text: '三月壬申，王濬楼船抵石头城，吴主孙皓出降。自黄巾起事至三国归晋，近百年纷争终落帷幕。' },
      { speaker: '杜预', portraitId: 'duyu', text: '天下复归一统，愿自此息兵养民，不负羊叔子生前平吴之志。' },
    ],

    buildParty: function () {
      return ['duyu', 'wangjun', 'yanghu'].map(function (id) {
        var g = TSG.createGeneral(id, 30);
        g.soldiers = g.maxSoldiers;
        return g;
      });
    },

    buildEnemies: function () {
      return ['lukang', 'zhangti', 'sunhao'].map(function (id) {
        var g = TSG.createGeneral(id, 28);
        g.soldiers = g.maxSoldiers = Math.round(g.maxSoldiers * 0.78);
        g.recruitable = false;
        return g;
      });
    },

    start: function (game) {
      if (!game || !this.isUnlocked(game.state)) return false;
      var self = this;
      var backup = game.state ? {
        party: game.state.party,
        reserves: game.state.reserves,
        strategistId: game.state.strategistId,
        sp: game.state.sp,
      } : null;
      var tempState = game.state || TSG.Save.normalize({
        chapterIdx: 9,
        gold: 0,
        party: this.buildParty(),
        townOwners: {},
      });
      var jinParty = this.buildParty();
      tempState.party = jinParty;
      tempState.reserves = [];
      tempState.strategistId = 'duyu';
      tempState.sp = TSG.getMaxSP ? TSG.getMaxSP(jinParty[0], tempState) : 120;
      game.state = tempState;
      game._postgameBackup = backup;
      game.startBattle(this.buildEnemies(), {
        isPostgameBattle: true,
        postgameId: this.id,
        bgType: 'water',
        introText: '太康元年·晋军伐吴 · 六路楼船直指石头城',
        openDialogue: this.introLines,
        skipRivalDialogue: true,
      });
      return true;
    },
  };

  // ─── 3. 赵云 / 黄忠 / 马超短剧情战（五虎高光独立演出战） ───
  TSG.HERO_SHORT_STORIES = {
    zhaoyun_spotlight: {
      id: 'zhaoyun_spotlight',
      heroId: 'zhaoyun',
      linkedSubBossKeys: ['changban', 'hanshui'],
      title: '赵云短剧情战 · 长坂与汉水空营',
      bgType: 'plain',
      partyIds: ['zhaoyun'],
      partyLv: 18,
      enemySpecs: [
        { id: 'xuhuang', lv: 16, hpScale: 0.75 },
        { id: 'zhanghe', lv: 16, hpScale: 0.72 },
      ],
      introLines: [
        { speaker: '旁白', text: '汉水营门大开，偃旗息鼓。赵云匹马立于营前，神色自若。' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '昔日长坂孤骑护主，今日汉水再拒追兵——传令弓弩伏于营后，待敌迟疑即击！' },
      ],
      outroLines: [
        { speaker: '旁白', text: '追骑疑有重伏，自相惊退。次日刘备巡视营垒，叹曰：「子龙一身都是胆也！」' },
      ],
    },
    huangzhong_spotlight: {
      id: 'huangzhong_spotlight',
      heroId: 'huangzhong',
      linkedSubBossKeys: ['dingjun'],
      title: '黄忠短剧情战 · 定军山法正举旗',
      bgType: 'mountain',
      partyIds: ['huangzhong'],
      partyLv: 20,
      enemySpecs: [
        { id: 'xiahouyuan', lv: 19, hpScale: 0.76 },
        { id: 'zhanghe', lv: 18, hpScale: 0.72 },
      ],
      introLines: [
        { speaker: '法正', text: '夏侯渊轻兵修鹿角，敌势已疲——老将军，此刻可击矣！' },
        { speaker: '黄忠', portraitId: 'huangzhong', text: '鼓声起！随老夫自定军山俯冲而下，直取夏侯渊中军！' },
      ],
      outroLines: [
        { speaker: '旁白', text: '定军山一战功成，夏侯渊授首，汉中门户自此洞开。' },
      ],
    },
    machao_spotlight: {
      id: 'machao_spotlight',
      heroId: 'machao',
      linkedSubBossKeys: ['jiameng'],
      title: '马超短剧情战 · 葭萌关挑灯夜战',
      bgType: 'mountain',
      partyIds: ['zhangfei', 'liubei'],
      partyLv: 19,
      enemySpecs: [
        { id: 'machao', lv: 19, hpScale: 0.78 },
      ],
      introLines: [
        { speaker: '旁白', text: '葭萌关外火把如昼，马超白袍银甲，阵前约斗。' },
        { speaker: '马超', portraitId: 'machao', text: '关西马孟起在此！刘皇叔帐下何人敢与我挑灯再战？' },
      ],
      outroLines: [
        { speaker: '旁白', text: '力战百余合不分胜负，李恢奉书劝说，马超遂收枪归附汉中军。' },
      ],
    },
  };

  TSG.runHeroShortStory = function (game, storyId) {
    var spec = TSG.HERO_SHORT_STORIES[storyId];
    if (!game || !spec) return false;
    var squad = spec.partyIds.map(function (id) {
      var g = TSG.createGeneral(id, spec.partyLv);
      g.soldiers = g.maxSoldiers;
      return g;
    });
    var enemies = spec.enemySpecs.map(function (e) {
      var g = TSG.createGeneral(e.id, e.lv);
      g.soldiers = g.maxSoldiers = Math.max(80, Math.round(g.maxSoldiers * (e.hpScale || 0.75)));
      g.recruitable = false;
      return g;
    });
    game._postgameBackup = game.state ? {
      party: game.state.party,
      reserves: game.state.reserves,
      strategistId: game.state.strategistId,
      sp: game.state.sp,
    } : null;
    if (game.state) {
      game.state.party = squad;
      game.state.reserves = [];
      game.state.strategistId = squad[0].id;
    }
    game.startBattle(enemies, {
      isPostgameBattle: true,
      postgameId: spec.id,
      bgType: spec.bgType || 'plain',
      introText: spec.title,
      openDialogue: spec.introLines,
      skipRivalDialogue: true,
    });
    return true;
  };

  // ─── 4. TASK-27.4 · 四条核心伏笔链（声明式城池/战后触发） ───
  TSG.FORESHADOW_CHAINS = {
    xiangfan_grain_white_robe: {
      id: 'xiangfan_grain_white_robe',
      minChapter: 5,
      maxChapter: 6,
      townId: 'jingzhou',
      flag: 'foreshadow_xiangfan_grain',
      speaker: '军需主簿',
      text: '启禀将军：水淹七军之后，收编降卒三万余人，湘关仓粮消耗骤增；且江东陆口近期商船频密，恐有变故，还望早防！',
    },
    hanzhong_fatigue_huanghao: {
      id: 'hanzhong_fatigue_huanghao',
      minChapter: 6,
      maxChapter: 7,
      townId: 'hanzhong',
      flag: 'foreshadow_hanzhong_fatigue',
      speaker: '汉中参军',
      text: '连年征战，蜀中民力已颇疲惫；近闻成都内廷中常侍黄皓渐得亲信，若不早肃朝纲，恐误北伐大计。',
    },
    qishan_fatigue_wuzhang_survival: {
      id: 'qishan_fatigue_wuzhang_survival',
      minChapter: 6,
      maxChapter: 7,
      townId: 'qishan',
      flag: 'foreshadow_qishan_fatigue',
      speaker: '杨仪',
      text: '丞相自祁山、卤城以来，罚二十以上皆亲览，食少事烦……若能于五丈原前保足粮储、劝丞相分权静养，或可转危为安！',
    },
    taoxi_dangu_yinping_path: {
      id: 'taoxi_dangu_yinping_path',
      minChapter: 7,
      maxChapter: 8,
      townId: 'chengdu',
      flag: 'foreshadow_yinping_path',
      speaker: '剑阁斥候',
      text: '急报：洮西段谷失利后，魏将邓艾屡派细作勘察阴平摩天岭绝径！虽云人迹罕至，仍须严防奇兵偷渡！',
    },
  };

  TSG.triggerForeshadowForTown = function (state, townId) {
    if (!state || !townId) return null;
    var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
    var f = getFlags(state);
    var keys = Object.keys(TSG.FORESHADOW_CHAINS);
    for (var i = 0; i < keys.length; i++) {
      var c = TSG.FORESHADOW_CHAINS[keys[i]];
      if (c.townId === townId && ch >= c.minChapter && ch <= c.maxChapter && !f[c.flag]) {
        f[c.flag] = true;
        if (state.chronicle && Array.isArray(state.chronicle.entries)) {
          var fid = 'foreshadow_' + c.id;
          if (!state.chronicle.entries.some(function (e) { return e && e.townId === fid; })) {
            state.chronicle.entries.push({
              townId: fid,
              townName: '军情伏笔',
              year: (TSG.CHAPTERS && TSG.CHAPTERS[ch] && TSG.CHAPTERS[ch].year) ? TSG.CHAPTERS[ch].year : '',
              verdict: 'foreshadow',
              title: '军情密报 · ' + c.speaker,
              text: c.text,
            });
          }
        }
        return c;
      }
    }
    return null;
  };
})();
