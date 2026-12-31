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
  // 沓中换防。七十岁退隐可能使全军只剩一人，沿用益州原有部曲补缺。
  TSG.tazhongRelief = function (state) {
    const f=state.storyState?.flags;
    if (state.campaignRoute!=='fantasy' || !f?.tazhong_ready || f.ending_reached || f.tazhong_relief) return [];
    const roster=state.party.concat(state.reserves||[]);
    if (roster.length>=3) return [];
    return ['shubu','shunu','shuqi','jingnu'].filter(id=>!roster.some(g=>g.id===id)).slice(0,TSG.CONFIG.MAX_PARTY-roster.length);
  };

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
      if (state.campaignRoute === 'history') res.survived = false;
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

  // ─── 3. 五虎列传剧情战（融入主线对应章节与城池，非标题独立章节） ───
  TSG.HERO_SHORT_STORIES = {
    zhaoyun_spotlight: {
      id: 'zhaoyun_spotlight',
      heroId: 'zhaoyun',
      linkedSubBossKeys: ['changban', 'hanshui'],
      title: '赵云列传 · 公孙瓒时期·界桥初试',
      year: '初平二年 · 191年',
      triggerChapterMin: 1,
      triggerChapterMax: 3,
      triggerTowns: ['zhuojun', 'chenliu_v', 'xuzhou'],
      bgType: 'plain',
      partyIds: ['zhaoyun'],
      partyLv: 10,
      enemySpecs: [
        { id: 'wenchou', lv: 8, hpScale: 0.62 },
      ],
      introLines: [
        { speaker: '旁白', text: '初平二年，常山赵云率义从投效公孙瓒。界桥前哨，袁绍大将文丑铁骑骤至，公孙军阵脚动摇！' },
        { speaker: '公孙瓒', text: '文丑骁勇，阵前何人敢挡其锋？' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '常山赵子龙在此！纵只身匹马，岂容河北铁骑踏破幽州义从！' },
        { speaker: '刘备', portraitId: 'liubei', text: '（阵后遥望白袍小将，眼中一亮）好一员胆略兼备的英才——待战罢，备定当亲往结交！' },
      ],
      outroLines: [
        { speaker: '旁白', text: '赵云枪挑敌锋，护公孙瓒安然退阵。战后刘备亲执其手，二人相谈甚欢，自此埋下常山归汉之缘。' },
      ],
    },
    machao_spotlight: {
      id: 'machao_spotlight',
      heroId: 'machao',
      linkedSubBossKeys: ['jiameng'],
      title: '马超列传 · 葭萌关挑灯夜战',
      year: '建安十九年 · 214年',
      triggerChapterMin: 5,
      triggerChapterMax: 6,
      triggerTowns: ['baidi_v', 'chengdu'],
      forbidFlags: ['dead_zhang_fei', 'a2_e10_baidi_entrust_done'],
      bgType: 'mountain',
      partyIds: ['zhangfei', 'liubei'],
      partyLv: 19,
      enemySpecs: [
        { id: 'machao', lv: 19, hpScale: 0.78 },
      ],
      introLines: [
        { speaker: '旁白', text: '葭萌关外火把如昼，西凉锦马超白袍银甲，阵前约斗。' },
        { speaker: '马超', portraitId: 'machao', text: '关西马孟起在此！刘皇叔帐下何人敢与我挑灯再战？' },
        { speaker: '张飞', portraitId: 'zhangfei', text: '哈哈！来得好！俺燕人张翼德陪你杀个痛快！' },
      ],
      outroLines: [
        { speaker: '旁白', text: '力战百余合不分胜负，李恢奉书劝说，马超遂收枪归附汉中军，西川震动。' },
      ],
    },
    huangzhong_spotlight: {
      id: 'huangzhong_spotlight',
      heroId: 'huangzhong',
      linkedSubBossKeys: ['dingjun'],
      title: '黄忠列传 · 定军山法正举旗',
      year: '建安二十四年 · 219年',
      triggerChapterMin: 5,
      triggerChapterMax: 6,
      triggerTowns: ['hanzhong', 'chengdu'],
      forbidFlags: ['dead_huang_zhong'],
      bgType: 'mountain',
      partyIds: ['huangzhong'],
      partyLv: 20,
      enemySpecs: [
        { id: 'xiahouyuan', lv: 19, hpScale: 0.76 },
        { id: 'zhanghe', lv: 18, hpScale: 0.72 },
      ],
      introLines: [
        { speaker: '旁白', text: '定军山高岗之上，法正登峰望见夏侯渊亲修鹿角，急举红旗示警。' },
        { speaker: '法正', text: '夏侯渊轻兵修鹿角，敌势已疲——老将军，此刻可击矣！' },
        { speaker: '黄忠', portraitId: 'huangzhong', text: '鼓声起！随老夫自定军山俯冲而下，直取夏侯渊中军！' },
      ],
      outroLines: [
        { speaker: '旁白', text: '定军山一战功成，夏侯渊授首，汉中门户自此洞开，老将威名震动关陇。' },
      ],
    },
  };

  TSG.runHeroShortStory = function (game, storyId, opts) {
    var spec = TSG.HERO_SHORT_STORIES[storyId];
    if (!game || !spec) return false;
    opts = opts || {};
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
      returnScene: opts.returnScene || null,
      returnTown: opts.returnTown || null,
    } : null;
    if (game.state) {
      game.state.party = squad;
      game.state.reserves = [];
      game.state.strategistId = squad[0].id;
      game.state.sp = TSG.getMaxSP ? TSG.getMaxSP(squad[0], game.state) : 60;
    }
    game.startBattle(enemies, {
      isPostgameBattle: true,
      isHeroStoryBattle: true,
      postgameId: spec.id,
      returnScene: opts.returnScene || null,
      returnTown: opts.returnTown || null,
      bgType: spec.bgType || 'plain',
      introText: spec.title,
      openDialogue: spec.introLines,
      skipRivalDialogue: true,
    });
    return true;
  };

  TSG.tryTriggerHeroStoryForTown = function (game, state, townId) {
    if (!game || !state || !townId || !TSG.HERO_SHORT_STORIES) return null;
    var spec = TSG.peekHeroStoryForTown(state, townId);
    if (!spec) return null;
    return TSG.runHeroShortStory(game, spec.id, { returnScene: 'town', returnTown: TSG.TOWNS && TSG.TOWNS[townId] }) ? spec : null;
  };

  TSG.completeHeroStory = function (state,spec) {
    var f = getFlags(state);
    f['hero_story_' + spec.id] = true;
    if (Array.isArray(state.chronicle?.entries) && !state.chronicle.entries.some(e=>e?.townId==='hero_'+spec.id)) {
      state.chronicle.entries.push({townId:'hero_'+spec.id,townName:'五虎列传',year:spec.year,
        verdict:'honest',title:spec.title,text:spec.outroLines[0].text});
    }
    TSG.Save?.save?.('auto',state);
  };

  TSG.peekHeroStoryForTown = function (state, townId) {
    if (!state || !townId || !TSG.HERO_SHORT_STORIES) return null;
    var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
    var f = getFlags(state);
    var doneSub = (state.completedSubBosses || state.defeatedSubBosses || {});
    var keys = Object.keys(TSG.HERO_SHORT_STORIES);
    for (var i = 0; i < keys.length; i++) {
      var spec = TSG.HERO_SHORT_STORIES[keys[i]];
      if (f['hero_story_' + spec.id + '_done'] || f['hero_story_' + spec.id]) continue;
      if (spec.introLines.some(line=>TSG.isSpeakerDeceased?.(line.speaker,state))) continue;
      if (ch < spec.triggerChapterMin || ch > spec.triggerChapterMax) continue;
      if (!Array.isArray(spec.triggerTowns) || spec.triggerTowns.indexOf(townId) < 0) continue;
      if (Array.isArray(spec.forbidFlags) && spec.forbidFlags.some(function (fl) { return !!f[fl]; })) continue;
      if (Array.isArray(spec.linkedSubBossKeys) && spec.linkedSubBossKeys.some(function (sk) { return !!f['won_' + sk] || !!doneSub[sk] || !!f['sub_boss_' + sk + '_done']; })) continue;
      return spec;
    }
    return null;
  };

  // ─── 4. TASK-27.4 · 四条核心伏笔链（声明式城池/战后触发） ───
  TSG.FORESHADOW_CHAINS = {
    xiangfan_grain_white_robe: {
      id: 'xiangfan_grain_white_robe',
      minChapter: 5,
      maxChapter: 6,
      townId: 'jingzhou',
      flag: 'foreshadow_xiangfan_grain',
      requireFlags: ['won_xiangfan_water'],
      forbidFlags: ['dead_guan_yu'],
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
      forbidFlags: ['dead_zhuge_liang'],
      speaker: '杨仪',
      text: '丞相自祁山、卤城以来，罚二十以上皆亲览，食少事烦……若能于五丈原前保足粮储、劝丞相分权静养，或可转危为安！',
    },
    taoxi_dangu_yinping_path: {
      id: 'taoxi_dangu_yinping_path',
      minChapter: 7,
      maxChapter: 8,
      townId: 'chengdu',
      flag: 'foreshadow_yinping_path',
      requireFlags: ['won_taoxi'],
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
        if (Array.isArray(c.requireFlags) && c.requireFlags.some(function (fl) { return !f[fl]; })) continue;
        if (Array.isArray(c.forbidFlags) && c.forbidFlags.some(function (fl) { return !!f[fl]; })) continue;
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
