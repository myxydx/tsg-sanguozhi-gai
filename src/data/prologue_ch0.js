(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // TASK-26.1 · 第 0 章太平道序章（声明式配置，不改既有 chapterIdx 0–9）
  // 流程：施药救民 -> 痛击贪官污吏（可游玩短战）-> 聚众起义 -> 黑屏大势旁白 -> 刘备桃园线
  // ══════════════════════════════════════════════════════════════
  TSG.PROLOGUE_CH0 = {
    id: 'prologue_ch0',
    title: '第 0 章 · 太平道起事',
    year: '中平元年 · 184年春',
    partyIds: ['zhangjiao', 'zhangbao', 'zhangliang'],
    partyLv: 4,
    battleSpec: {
      title: '痛击贪官污吏',
      bgType: 'plain',
      introText: '冀州荒村 · 郡吏催租逼民，张角三兄弟挺身抗拒！',
      enemies: [
        { templateId: 'shanzei', id: 'corrupt_duyou', name: '贪官督邮', lv: 2, hpScale: 0.72, atkScale: 0.72, faction: 'qun', troopType: 'inf' },
        { templateId: 'shanzei', id: 'tax_bailiff_1', name: '催租郡兵', lv: 1, hpScale: 0.62, atkScale: 0.68, faction: 'qun', troopType: 'inf' },
        { templateId: 'shanzei', id: 'tax_bailiff_2', name: '催租郡兵', lv: 1, hpScale: 0.62, atkScale: 0.68, faction: 'qun', troopType: 'inf' },
      ],
    },
    phases: [
      {
        id: 'heal_civilians',
        label: '一 · 施药救民',
        bgKey: 'plain',
        bgm: 'prologue',
        beats: [
          { speaker: '旁白', text: '汉末灾荒连年，冀州旱蝗交作，乡民易子而食，官府仍苛征田赋不止。' },
          { speaker: '张角', portraitId: 'zhangjiao', text: '（舀起草药煎汤）乡亲们慢些饮，先护住脾胃。朝廷不管百姓死活，太平道不能坐视。' },
          { speaker: '张宝', portraitId: 'zhangbao', text: '兄长，村口来了一队催租的郡吏，正强抢乡亲仅剩的口粮！' },
          { speaker: '张梁', portraitId: 'zhangliang', text: '走！今日便叫这些鱼肉乡里的贪官看看，穷苦人不是任人宰割的羔羊！' },
        ],
      },
      {
        id: 'fight_corrupt_officials',
        label: '二 · 痛击贪官污吏',
        type: 'battle',
        bgm: 'uprising',
        openDialogue: [
          { speaker: '贪官督邮', text: '好大胆的乱民！敢抗拒官府催租，统统拿入大牢！' },
          { speaker: '张角', portraitId: 'zhangjiao', text: '横征暴敛，逼民绝路——今日替冀州父老讨个公道！' },
        ],
      },
      {
        id: 'uprising_oath',
        label: '三 · 聚众起义',
        bgKey: 'hulao',
        bgm: 'uprising',
        beats: [
          { speaker: '旁白', text: '贪官溃逃，四方饥民闻风而聚，头系黄巾，十余万众一时响应。' },
          { speaker: '张角', portraitId: 'zhangjiao', text: '苍天已死，黄天当立！岁在甲子，天下大吉！' },
          { speaker: '张梁', portraitId: 'zhangliang', text: '三十六方同日举事，直指州郡官署！' },
        ],
      },
      {
        id: 'han_twilight_narration',
        label: '序幕 · 东汉末年大势',
        bgKey: 'title',
        bgm: 'council',
        darkScreen: true,
        beats: [
          { speaker: '旁白', text: '中平元年春，黄巾席卷八州，四百年大汉威权自此倾颓。' },
          { speaker: '旁白', text: '朝廷急诏各地募兵平乱，州牧割据渐起，乱世群雄纷纷踏上舞台。' },
          { speaker: '旁白', text: '幽州涿郡，一处寻常桃林之下，织席贩履的刘备正望向榜文——三国大幕，由此开启。' },
        ],
      },
    ],
  };

  // TASK-26.1 · 桃园/涿郡乡民互动小任务（声明式配置，每项严格仅结算一次）
  TSG.VILLAGE_QUESTS = [
    {
      id: 'taoyuan_elder_grain',
      townId: 'taoyuan',
      npcName: '桃园村老',
      x: 11,
      y: 8,
      role: 'elder',
      dialog: [
        { speaker: '桃园村老', text: '玄德啊，听闻你要应募护乡？村里虽清贫，大伙凑了些干粮军资，望你保境安民！' },
        { speaker: '刘备', portraitId: 'liubei', text: '多谢长老与乡亲厚意，备定不负涿郡父老所托。' },
      ],
      doneDialog: [
        { speaker: '桃园村老', text: '一路保重，待平定乱局，村里桃树还等着你们凯旋。' },
      ],
      reward: { gold: 120, maxSoldiersBonus: 20, label: '乡民资助：军资 +120 金，全队兵力上限 +20' },
    },
    {
      id: 'taoyuan_weaver_sandals',
      townId: 'taoyuan',
      npcName: '桃园织户',
      x: 5,
      y: 9,
      role: 'merchant',
      dialog: [
        { speaker: '桃园织户', text: '刘家郎君常帮邻里搬运麻草，这两瓶伤药与盘缠你且带上，行军路上用得着！' },
        { speaker: '刘备', portraitId: 'liubei', text: '乡邻相助之情，备铭记于心。' },
      ],
      doneDialog: [
        { speaker: '桃园织户', text: '草履结实，伤药备齐，莫要伤了自己。' },
      ],
      reward: { gold: 80, items: { chixindan: 2 }, label: '乡邻相助：赤心丹 ×2，军资 +80 金' },
    },
    {
      id: 'zhuojun_smith_blade',
      townId: 'zhuojun',
      npcName: '涿郡铁匠',
      x: 16,
      y: 8,
      role: 'smith',
      dialog: [
        { speaker: '涿郡铁匠', text: '你们几位是替乡亲出头的义士！这柄刚淬好火的短剑和百两盘缠拿去，别空手对敌！' },
        { speaker: '刘备', portraitId: 'liubei', text: '好剑！待击退黄巾流众，再来登门致谢。' },
      ],
      doneDialog: [
        { speaker: '涿郡铁匠', text: '炉火还旺着，刀剑若钝了随时回涿郡修整。' },
      ],
      reward: { gold: 100, gear: 'duanjian', items: { chixindan: 1 }, label: '铁匠赠兵：短剑 ×1，赤心丹 ×1，军资 +100 金' },
    },
  ];

  // TASK-26.1 · Ch0 (Lv.1-4) 野外遭遇平滑缩放配置（不影响 18 主城攻城数值）
  TSG.STARTER_WILD_CALIBRATION = {
    maxChapterIdx: 0,
    maxTeamLv: 4,
    soldierScale: 0.72,
    atkScale: 0.80,
    minSoldiers: 45,
  };

  TSG.PrologueCh0 = {
    phaseIdx: 0,
    beatIdx: 0,
    active: false,

    reset: function () {
      this.phaseIdx = 0;
      this.beatIdx = 0;
      this.active = true;
    },

    getCurrentPhase: function () {
      return TSG.PROLOGUE_CH0.phases[this.phaseIdx] || null;
    },

    getCurrentBeat: function () {
      var ph = this.getCurrentPhase();
      if (!ph || !Array.isArray(ph.beats)) return null;
      return ph.beats[this.beatIdx] || null;
    },

    buildTempParty: function () {
      var lv = TSG.PROLOGUE_CH0.partyLv || 4;
      return TSG.PROLOGUE_CH0.partyIds.map(function (id) {
        var g = TSG.createGeneral(id, lv);
        g.soldiers = g.maxSoldiers;
        return g;
      });
    },

    buildBattleEnemies: function () {
      var spec = TSG.PROLOGUE_CH0.battleSpec;
      return spec.enemies.map(function (e) {
        var g = TSG.createGeneral(e.templateId, e.lv);
        g.id = e.id;
        g.name = e.name;
        g.faction = e.faction || 'qun';
        g.troopType = e.troopType || 'inf';
        g.recruitable = false;
        g.soldiers = g.maxSoldiers = Math.max(35, Math.round(g.maxSoldiers * (e.hpScale || 0.7)));
        g.atk = Math.max(12, Math.round(g.atk * (e.atkScale || 0.72)));
        return g;
      });
    },

    completeVillageQuest: function (state, questId) {
      if (!state || !questId) return { ok: false, alreadyDone: false };
      var q = TSG.VILLAGE_QUESTS.find(function (x) { return x.id === questId; });
      if (!q) return { ok: false, alreadyDone: false };
      state.villageQuestsDone = state.villageQuestsDone || {};
      if (state.villageQuestsDone[questId]) {
        return { ok: false, alreadyDone: true, quest: q };
      }
      state.villageQuestsDone[questId] = true;
      var rw = q.reward || {};
      if (rw.gold) state.gold = (state.gold || 0) + rw.gold;
      if (rw.maxSoldiersBonus && Array.isArray(state.party)) {
        state.party.forEach(function (g) {
          g.maxSoldiers = (g.maxSoldiers || 100) + rw.maxSoldiersBonus;
          g.soldiers = Math.min(g.maxSoldiers, (g.soldiers || 0) + rw.maxSoldiersBonus);
        });
      }
      if (rw.items) {
        state.items = state.items || {};
        Object.keys(rw.items).forEach(function (ik) {
          state.items[ik] = (state.items[ik] || 0) + rw.items[ik];
        });
      }
      if (rw.gear) {
        state.gearBag = state.gearBag || [];
        state.gearBag.push({ id: rw.gear, plus: 0 });
      }
      return { ok: true, alreadyDone: false, quest: q, label: rw.label || '' };
    },
  };
})();
