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
      availability: 'campaign_live',
      sourceNote: '三国志·陆抗传 / 晋书·羊祜传',
      beats: [
        { speaker: '陆抗', portraitId: 'lukang', stage: 'on_battle_open', text: '叔子赠药之谊铭记在心，唯西陵防线寸步不能让。' },
        { speaker: '羊祜', portraitId: 'yanghu', stage: 'on_battle_open', text: '幼节守土尽忠，吾二人纵为敌手，亦不失信义。' },
      ],
    },
    // TASK-27.4 · 名将羁绊对话扩容（扩至 22 组，严格 <=2 句、双向存活与 dead_* 门控）
    {
      id: 'rival_zhangfei_lvbu',
      title: '虎牢宿怨 · 环眼横矛',
      pair: ['zhangfei', 'lvbu'],
      availability: 'campaign_live',
      sourceNote: '三国志·张飞传/吕布传',
      beats: [
        { speaker: '张飞', portraitId: 'zhangfei', stage: 'on_battle_open', text: '三姓家奴休走！俺燕人张翼德来取你项上人头！' },
        { speaker: '吕布', portraitId: 'lvbu', stage: 'on_battle_open', text: '环眼村夫，安敢在温侯马前大呼小叫？看戟！' },
      ],
    },
    {
      id: 'rival_guanyu_pangde',
      title: '襄樊死战 · 抬棺迎锋',
      pair: ['guanyu', 'pangde'],
      availability: 'campaign_live',
      sourceNote: '三国志·庞德传',
      beats: [
        { speaker: '庞德', portraitId: 'pangde', stage: 'on_battle_open', text: '吾受魏王厚恩，今日抬棺而来，不斩关羽便以死报命！' },
        { speaker: '关羽', portraitId: 'guanyu', stage: 'on_battle_open', text: '令明果是西凉烈士！既如此，某便以全力相待！' },
      ],
    },
    {
      id: 'rival_zhaoyun_zhanghe',
      title: '长坂箕谷 · 枪戟相逢',
      pair: ['zhaoyun', 'zhanghe'],
      availability: 'campaign_live',
      sourceNote: '三国志·赵云传/张郃传',
      beats: [
        { speaker: '张郃', portraitId: 'zhanghe', stage: 'on_battle_open', text: '常山赵子龙枪法沉稳，今日再度狭路相逢，切莫留手。' },
        { speaker: '赵云', portraitId: 'zhaoyun', stage: 'on_battle_open', text: '儁乂用兵巧变，云亦不敢轻忽半分，请出招！' },
      ],
    },
    {
      id: 'rival_machao_xuchu',
      title: '潼关渭水 · 裸衣虎痴',
      pair: ['machao', 'xuchu'],
      availability: 'campaign_live',
      sourceNote: '三国志·许褚传/马超传',
      beats: [
        { speaker: '许褚', portraitId: 'xuchu', stage: 'on_battle_open', text: '马孟起！昔年潼关未分高下，今日再斗三百回合！' },
        { speaker: '马超', portraitId: 'machao', stage: 'on_battle_open', text: '虎痴勇力过人，超正欲试你手中大刀是否依旧沉重！' },
      ],
    },
    {
      id: 'rival_huangzhong_xiahouyuan',
      title: '定军山巅 · 宿将对决',
      pair: ['huangzhong', 'xiahouyuan'],
      availability: 'campaign_live',
      sourceNote: '三国志·黄忠传/夏侯渊传',
      beats: [
        { speaker: '夏侯渊', portraitId: 'xiahouyuan', stage: 'on_battle_open', text: '白发老卒也敢自山巅俯冲？先尝妙才疾箭！' },
        { speaker: '黄忠', portraitId: 'huangzhong', stage: 'on_battle_open', text: '莫欺老夫年迈！定军山鼓声既起，看刀！' },
      ],
    },
    {
      id: 'rival_liubei_luxun',
      title: '夷陵连营 · 书生大帅',
      pair: ['liubei', 'luxun'],
      availability: 'campaign_live',
      sourceNote: '三国志·陆逊传',
      beats: [
        { speaker: '刘备', portraitId: 'liubei', stage: 'on_battle_open', text: '江东竟以一书生为大都督，莫非欲以虚言挡我十万雄师？' },
        { speaker: '陆逊', portraitId: 'luxun', stage: 'on_battle_open', text: '兵法贵在察势而动，陛下连营七百里，逊已见破绽。' },
      ],
    },
    {
      id: 'rival_jiangwei_zhonghui',
      title: '剑阁关前 · 棋逢对手',
      pair: ['jiangwei', 'zhonghui'],
      availability: 'campaign_live',
      sourceNote: '三国志·钟会传/姜维传',
      beats: [
        { speaker: '钟会', portraitId: 'zhonghui', stage: 'on_battle_open', text: '姜伯约以孤军扼守剑阁，果真名不虚传，然大势难逆。' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '士季自负机略，却不知剑阁险隘从不以兵多论胜负！' },
      ],
    },
    {
      id: 'rival_zhangfei_yanyan',
      title: '江州城下 · 断头将军',
      pair: ['zhangfei', 'yanyan'],
      availability: 'campaign_live',
      sourceNote: '三国志·张飞传',
      beats: [
        { speaker: '严颜', portraitId: 'yanyan', stage: 'on_battle_open', text: '巴郡只有断头将军，绝无降将军！放马过来！' },
        { speaker: '张飞', portraitId: 'zhangfei', stage: 'on_battle_open', text: '好硬的骨头！俺今日便堂堂正正胜过老将军！' },
      ],
    },
    {
      id: 'rival_zhaoyun_xuhuang',
      title: '汉水营前 · 严整对阵',
      pair: ['zhaoyun', 'xuhuang'],
      availability: 'campaign_live',
      sourceNote: '三国志·徐晃传/赵云传',
      beats: [
        { speaker: '徐晃', portraitId: 'xuhuang', stage: 'on_battle_open', text: '赵将军偃旗开营，莫非效仿古人空城疑兵之计？' },
        { speaker: '赵云', portraitId: 'zhaoyun', stage: 'on_battle_open', text: '公明治军素严，是真是假，进前一步便知分晓！' },
      ],
    },
    {
      id: 'rival_zhugeliang_caozhen',
      title: '祁山秋风 · 东西对弈',
      pair: ['zhugeliang', 'caozhen'],
      availability: 'campaign_live',
      sourceNote: '三国志·曹真传/诸葛亮传',
      beats: [
        { speaker: '曹真', portraitId: 'caozhen', stage: 'on_battle_open', text: '孔明屡出祁山，真早已料定你进军之路，严阵以待！' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', stage: 'on_battle_open', text: '子丹久镇关右，确非易与之辈；然汉室大义不可辞也。' },
      ],
    },
    {
      id: 'rival_jiangwei_guohuai',
      title: '陇右长战 · 屡锋旧敌',
      pair: ['jiangwei', 'guohuai'],
      availability: 'campaign_live',
      sourceNote: '三国志·郭淮传/姜维传',
      beats: [
        { speaker: '郭淮', portraitId: 'guohuai', stage: 'on_battle_open', text: '伯约连年窥伺陇西，淮镇守雍凉多年，岂容你越雷池！' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '郭伯济熟知羌胡地形，今日便在陇坂见个高低！' },
      ],
    },
    {
      id: 'rival_jiangwei_chentai',
      title: '洮西对垒 · 智略交锋',
      pair: ['jiangwei', 'chentai'],
      availability: 'campaign_live',
      sourceNote: '三国志·陈泰传',
      beats: [
        { speaker: '陈泰', portraitId: 'chentai', stage: 'on_battle_open', text: '姜将军粮道千里，若不能速克狄道，后军必生变数。' },
        { speaker: '姜维', portraitId: 'jiangwei', stage: 'on_battle_open', text: '陈玄伯识局甚明，正该趁此合围，先破你前锋！' },
      ],
    },
    {
      id: 'rival_liubei_caocao',
      title: '煮酒之后 · 汉中再逢',
      pair: ['liubei', 'caocao'],
      availability: 'campaign_live',
      sourceNote: '三国志·先主传/武帝纪',
      beats: [
        { speaker: '曹操', portraitId: 'caocao', stage: 'on_battle_open', text: '玄德啊，昔年青梅煮酒所言英雄，如今竟在汉中刀兵相见！' },
        { speaker: '刘备', portraitId: 'liubei', stage: 'on_battle_open', text: '曹公志在挟令天下，备唯愿兴复汉室，道不同不相为谋！' },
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
        // TASK-27.4 · 双向存活与 dead_* / 归隐严格门控
        var blocked = false;
        for (var bi = 0; bi < item.beats.length; bi++) {
          var sp = item.beats[bi] && item.beats[bi].speaker;
          if (sp && TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(sp, state)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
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
