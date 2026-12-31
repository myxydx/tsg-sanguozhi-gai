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
    uprisingLines:[
      {speaker:'张梁',text:'兄长，村口守不住了！咱们只剩这几个人了！'},
      {speaker:'张角',text:'退到药棚！我来断后，先把孩子们带出去！'},
      {speaker:'巨鹿灾民',text:'大贤良师！往日你救了俺的娃，今日也叫俺替你挡上一刀！'},
      {speaker:'黄巾农妇',text:'把锄头举起来！截住粮车，开仓放粮！'},
      {speaker:'张角',text:'原来这满野的火光，都是自家人。乡亲们，随我破阵！'}
    ],
    battleSpec: {
      title: '痛击贪官污吏',
      bgType: 'plain',
      introText: '冀州巨鹿荒村 · 郡吏督邮强征暴敛，张角三兄弟挺身迎战！',
      enemies: [
        { templateId: 'shanzei', id: 'corrupt_duyou', name: '贪官督邮', lv: 4, hpScale: 1.25, atkScale: 1.05, faction: 'qun', troopType: 'inf' },
        { templateId: 'xiliang', id: 'tax_captain', name: '催租郡尉', lv: 4, hpScale: 1.05, atkScale: 1.02, faction: 'qun', troopType: 'cav' },
        { templateId: 'shanzei', id: 'tax_archer', name: '官府弓手', lv: 3, hpScale: 0.92, atkScale: 1.00, faction: 'qun', troopType: 'arc' },
        { templateId: 'shanzei', id: 'tax_bailiff', name: '催租郡兵', lv: 3, hpScale: 0.95, atkScale: 0.95, faction: 'qun', troopType: 'inf' },
      ],
    },
    phases: [
      {
        id: 'heal_civilians',
        label: '一 · 施药救民',
        bgKey: 'plain',
        bgm: 'prologue',
        beats: [
          { speaker: '旁白', banner: '中平元年春 · 冀州巨鹿', text: '汉末灾荒连年，冀州旱蝗交作，赤地千里，乡民易子而食，官府仍苛征田赋不止。' },
          { speaker: '巨鹿灾民', text: '（跪倒药棚前，声嘶力竭）大贤良师救命啊！家中小儿染了疫热三日未退，官仓紧闭，俺们实在熬不下去了……' },
          { speaker: '张角', portraitId: 'zhangjiao', text: '（俯身扶起灾民，舀起草药煎汤）老人家快起身，这碗清瘟汤先给孩子温服。朝廷只顾在洛阳卖官鬻爵，百姓的活路，太平道来给！' },
          { speaker: '张宝', portraitId: 'zhangbao', text: '（眉峰紧锁，快步入棚）兄长，十余年来我等遍走八州施药救人，徒众已逾数十万——可方才村口又来了一队催租的郡吏！' },
          { speaker: '巨鹿灾民', text: '天杀的督邮！前月刚交完口赋，如今连乡亲们留作来春谷种的半袋粗粮也要强抢，不给便打断腿脚！' },
          { speaker: '张梁', portraitId: 'zhangliang', sfx: 'war_drum', text: '（一把抄起铁枪，怒目圆睁）忍了十年，他们越发把穷苦人当牲口宰割！大哥，莫再与这群虎狼讲什么王法了！' },
          { speaker: '张角', portraitId: 'zhangjiao', sfx: 'ui_seal', banner: '民怨沸腾 · 决意抗官', text: '（缓缓放下药勺，目光冷如寒铁）医得了一时疫病，医不了吃人的世道。二弟、三弟——随我出村，先拿这伙鱼肉乡里的贪官开刀！' },
        ],
      },
      {
        id: 'fight_corrupt_officials',
        label: '二 · 痛击贪官污吏',
        type: 'battle',
        bgm: 'uprising',
        openDialogue: [
          { speaker: '贪官督邮', portraitId:'corrupt_duyou', text: '（马鞭指向药棚，冷笑）好大胆的妖道乱民！蝗灾旱涝关本官何事？京中公卿等着田赋修园囿，少交一粒粟米，统统下狱问斩！' },
          { speaker: '催租郡尉', portraitId:'tax_captain', text: '弓手列阵、骑兵压前！敢抗拒官府催租者，格杀勿论！' },
          { speaker: '张宝', portraitId: 'zhangbao', text: '兄长小心，这伙官兵配有骑卒与弓弩手，不可轻敌——请兄长居中施策，我与三弟护住前阵！' },
          { speaker: '张梁', portraitId: 'zhangliang', text: '管他是郡尉还是督邮，今日叫他们尝尝冀州父老积了十年的怒火！' },
          { speaker: '张角', portraitId: 'zhangjiao', text: '横征暴敛，逼民绝路！太平道众听令——结阵迎敌，替冀州百姓讨个公道！' },
        ],
      },
      {
        id: 'uprising_oath',
        label: '三 · 聚众起义',
        bgKey: 'hulao',
        bgm: 'uprising',
        beats: [
          { speaker: '旁白', sfx: 'war_drum', banner: '官兵溃逃 · 饥民响应', text: '贪官督邮弃甲鼠窜，村口粮车被夺回。四方饥民闻风而聚，纷纷撕下黄布裹头，火把连绵十余里。' },
          { speaker: '巨鹿灾民', text: '官府逼死人啦！横竖是个死，大贤良师带我们活命，咱们跟定太平道了！' },
          { speaker: '张角', portraitId: 'zhangjiao', sfx: 'ui_seal', flash: true, banner: '【苍天已死 · 黄天当立】', text: '（登高举起黄幡，声震原野）四百年大汉气数已尽！苍天已死，黄天当立！岁在甲子，天下大吉！' },
          { speaker: '张宝', portraitId: 'zhangbao', text: '（执符令传檄四方）地公将军张宝在此！传令青、徐、幽、冀、荆、扬、兖、豫八州渠帅，焚官署、开粮仓！' },
          { speaker: '张梁', portraitId: 'zhangliang', sfx: 'war_drum', text: '人公将军张梁领前锋！三十六方同日举事，直指州郡城关！' },
          { speaker: '旁白', text: '烈焰照彻冀州夜空。一场席卷九州的黄巾风暴骤然掀开，也将垂暮的东汉帝国彻底推入群雄并起的乱世。' },
        ],
      },
      {
        id: 'han_twilight_narration',
        label: '序幕 · 东汉末年大势',
        bgKey: 'title',
        bgm: 'council',
        darkScreen: true,
        beats: [
          { speaker: '旁白', text: '中平元年春，黄巾席卷八州，旬月之间天下震动，四百年大汉威权自此倾颓。' },
          { speaker: '旁白', text: '朝廷急诏各地州郡募兵平乱，世家豪强趁势拥兵自重，西凉董卓（仲颖）、陈留曹操（孟德）、河北袁绍（本初）、江东孙坚（文台）各怀其志。' },
          { speaker: '旁白', text: '官军与义众的烽火燃遍中原，真正受苦的，仍是流离失所的九州黎民。' },
          { speaker: '旁白', text: '幽州涿郡，一处寻常桃林之下，织席贩履的刘备（玄德）正凝望城门募兵榜文，长叹一声——' },
          { speaker: '旁白', sfx: 'ui_seal', text: '「大丈夫不与国家出力，何故长叹？」身后传来一声如雷大喝。三国长歌，由此启幕。' },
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
      x: 10,
      y: 9,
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
      y: 10,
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
        if(e.id==='tax_archer'){g.equip.weapon='sangmugong';TSG.syncLegacyEquipFields(g);}
        g.recruitable = false;
        g.soldiers = g.maxSoldiers = Math.max(35, Math.round(g.maxSoldiers * (e.hpScale || 0.7)));
        g.str = Math.max(18, Math.round((g.str || 40) * (e.atkScale || 0.9)));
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
      if (rw.gold) TSG.changeGold(state, rw.gold, '村务');
      if (rw.maxSoldiersBonus && Array.isArray(state.party)) {
        state.party.forEach(function (g) {
          g.villageGuard = (g.villageGuard || 0) + rw.maxSoldiersBonus;
          if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
          else {g.maxSoldiers = (g.maxSoldiers || 100) + rw.maxSoldiersBonus;
            if(g.soldiers>0)g.soldiers+=rw.maxSoldiersBonus;}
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
