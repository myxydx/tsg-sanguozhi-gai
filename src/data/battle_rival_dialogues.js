(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 16.3 · 阵前旧识 / 宿敌 on_battle_open 羁绊对白池
  // 规则：
  //   1. 每场最多触发 1 组、严格 ≤2 句，绝不拖慢战斗节奏
  //   2. 按「双方存活在场武将 ID」双向门控，每存档每组仅触发一次
  //   3. 零 Math.random() 调用、零 P0/P1 禁用词、零数值平衡改动
  // ══════════════════════════════════════════════════════════════

  var BATTLE_RIVAL_DIALOGUES = [
    {
      id: 'rival_zhangliao_guanyu',
      title: '阵前旧识 · 雁门解县',
      pair: ['zhangliao', 'guanyu'],
      availability: 'campaign_live',
      sourceNote: '三国志·张辽传',
      beats: [
        { speaker: '张辽', portraitId: 'zhangliao', stage: 'on_battle_open', text: '云长久违！今日各奉其主，辽绝不以私谊废军令。' },
        { speaker: '关羽', portraitId: 'guanyu', stage: 'on_battle_open', text: '文远乃真丈夫。既列阵相向，请以青龙刀见真章。' },
      ],
    },
    {
      id: 'rival_zhaoyun_jiangwei',
      title: '阵前旧识 · 薪火相传',
      pair: ['zhaoyun', 'jiangwei'],
      availability: 'campaign_live',
      sourceNote: '三国志·姜维传',
      beats: [
        { speaker: '赵云', portraitId: 'zhaoyun', stage: 'on_battle_open', text: '天水少年竟有如此沉毅胆识，枪法进退亦见章法。' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '晚辈久闻常山赵子龙之名，今日斗胆请教一二。' },
      ],
    },
    {
      id: 'rival_weiyan_huangzhong',
      title: '阵前旧识 · 宿将争锋',
      pair: ['weiyan', 'huangzhong'],
      availability: 'campaign_live',
      sourceNote: '三国志·黄忠传/魏延传',
      beats: [
        { speaker: '魏延', portraitId: 'weiyan', stage: 'on_battle_open', text: '老将军筋骨犹健，今日切莫再留手，痛快战一场。' },
        { speaker: '黄忠', portraitId: 'huangzhong', stage: 'on_battle_open', text: '小子口气不小，先接住黄某这一记满月硬弓再说。' },
      ],
    },
    {
      id: 'rival_pangtong_zhouyu',
      title: '阵前旧识 · 江汉双才',
      pair: ['pangtong', 'zhouyu'],
      availability: 'branch_or_ext_reserve',
      sourceNote: '预留：庞统待补正式战斗来源（ROSTER_EXT）',
      beats: [
        { speaker: '庞统', portraitId: 'pangtong', stage: 'on_battle_open', text: '公瑾布阵果真严密，统正欲试一试江东水陆法度。' },
        { speaker: '周瑜', portraitId: 'zhouyu', stage: 'on_battle_open', text: '士元奇策虽利，却未必能破瑜这阵前鼓角。' },
      ],
    },
    {
      id: 'rival_pangtong_lusu',
      title: '阵前旧识 · 旧友各行',
      pair: ['pangtong', 'lusu'],
      availability: 'branch_or_ext_reserve',
      sourceNote: '预留：庞统、鲁肃待补正式战斗来源（ROSTER_EXT/RosterCatalog）',
      beats: [
        { speaker: '鲁肃', portraitId: 'lusu', stage: 'on_battle_open', text: '士元何苦兵戈相见？我两邦本该守望共拒强敌。' },
        { speaker: '庞统', portraitId: 'pangtong', stage: 'on_battle_open', text: '子敬一片公心我岂不知，只叹时势难容两全。' },
      ],
    },
    {
      id: 'rival_simayi_zhugeliang',
      title: '阵前宿敌 · 渭水棋局',
      pair: ['simayi', 'zhugeliang'],
      availability: 'campaign_live',
      sourceNote: '三国志·诸葛亮传 / 晋书·宣帝纪',
      beats: [
        { speaker: '司马懿', portraitId: 'simayi', stage: 'on_battle_open', text: '丞相远来转运艰难，懿只需高垒深沟，看谁熬得久。' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', stage: 'on_battle_open', text: '仲达善忍，亮亦知民生之艰；此局终须有个分晓。' },
      ],
    },
    {
      id: 'rival_simayi_jiangwei',
      title: '阵前宿敌 · 陇右余响',
      pair: ['simayi', 'jiangwei'],
      availability: 'campaign_live',
      sourceNote: '三国志·姜维传',
      beats: [
        { speaker: '司马懿', portraitId: 'simayi', stage: 'on_battle_open', text: '丞相既殁，伯约犹执孤军北上，倒有几分昔日气象。' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '丞相遗志未竟，维岂敢因前路艰险而轻言止步。' },
      ],
    },
    {
      id: 'rival_dengai_jiangwei',
      title: '阵前宿敌 · 陇山双壁',
      pair: ['dengai', 'jiangwei'],
      availability: 'campaign_live',
      sourceNote: '三国志·邓艾传/姜维传',
      beats: [
        { speaker: '邓艾', portraitId: 'dengai', stage: 'on_battle_open', text: '伯约精于兵势，然蜀中粮道险远，久战终伤根本。' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '士载善营屯田，亦是我生平最不容轻视之对手。' },
      ],
    },
    {
      id: 'rival_lukang_yanghu',
      title: '阵前旧识 · 羊陆之交',
      pair: ['lukang', 'yanghu'],
      availability: 'branch_or_ext_reserve',
      sourceNote: '预留：羊祜待补正式战斗来源（RosterCatalog）',
      beats: [
        { speaker: '陆抗', portraitId: 'lukang', stage: 'on_battle_open', text: '叔子赠药之谊铭记在心，唯西陵防线寸步不能让。' },
        { speaker: '羊祜', portraitId: 'yanghu', stage: 'on_battle_open', text: '幼节守土尽忠，吾二人纵为敌手，亦不失信义。' },
      ],
    },
  ];

  function normId(unit) {
    if (!unit) return '';
    var raw = typeof unit === 'string' ? unit : (unit.id || unit.baseId || unit.rosterId || '');
    if (!raw) return '';
    if (TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') {
      return TSG.Assets.resolveAssetId(raw);
    }
    return String(raw);
  }

  function aliveIdSet(arr) {
    var set = {};
    if (!Array.isArray(arr)) return set;
    for (var i = 0; i < arr.length; i++) {
      var u = arr[i];
      if (!u) continue;
      if (typeof u.soldiers === 'number' && u.soldiers <= 0) continue;
      var id = normId(u);
      if (id) set[id] = true;
    }
    return set;
  }

  function findBattleRivalDialogue(party, enemies, state) {
    var allySet = aliveIdSet(party);
    var enemySet = aliveIdSet(enemies);
    var seen = (state && state.triggeredRivalDialogues) || {};
    for (var i = 0; i < BATTLE_RIVAL_DIALOGUES.length; i++) {
      var item = BATTLE_RIVAL_DIALOGUES[i];
      if (!item || seen[item.id]) continue;
      var a = item.pair[0];
      var b = item.pair[1];
      if ((allySet[a] && enemySet[b]) || (allySet[b] && enemySet[a])) {
        return {
          id: item.id,
          title: item.title,
          pair: item.pair.slice(),
          beats: item.beats.slice(0, 2),
          seenKey: item.id,
        };
      }
    }
    return null;
  }

  function getBattleRivalDialogueAudit() {
    var live = 0;
    var reserve = 0;
    var missingSet = {};
    var gens = TSG.GENERALS || {};
    for (var i = 0; i < BATTLE_RIVAL_DIALOGUES.length; i++) {
      var item = BATTLE_RIVAL_DIALOGUES[i];
      if (item.availability === 'campaign_live') live++;
      else reserve++;
      for (var j = 0; j < item.pair.length; j++) {
        var pid = item.pair[j];
        if (!gens[pid]) missingSet[pid] = true;
      }
    }
    return {
      total: BATTLE_RIVAL_DIALOGUES.length,
      campaignLiveCount: live,
      reserveCount: reserve,
      reserveMissingCombatIds: Object.keys(missingSet),
    };
  }

  TSG.BATTLE_RIVAL_DIALOGUES = BATTLE_RIVAL_DIALOGUES;
  TSG.findBattleRivalDialogue = findBattleRivalDialogue;
  TSG.getBattleRivalDialogueAudit = getBattleRivalDialogueAudit;
})();
