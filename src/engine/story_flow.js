(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 002 / Task 003 · ACT_1 / ACT_2 场景流编排器
  // (Cutscene -> PreBattleDialogue -> BattleSlice -> Settlement -> EpitaphCard)
  // 零依赖原生 JS IIFE，兼容 file:// 与无头模拟器，空闲绝不阻断交互
  // ══════════════════════════════════════════════════════════════

  var STAGES = ['Cutscene', 'PreBattleDialogue', 'BattleSlice', 'Settlement', 'EpitaphCard'];
  var DIALOGUE_STAGES = ['pre_battle_map', 'on_battle_open', 'on_boss_phase', 'post_battle'];

  // 1226-Debug Item 21 · 严格章节/城池/前置/互斥校验表（彻底杜绝击破张角误触发千里走单骑与过场复用）
  var EVENT_GATE_RULES = {
    A1_E01_YELLOW_TURBAN_PROLOGUE: {
      minChapter: 0, maxChapter: 0,
      towns: ['taoyuan', 'zhuojun'],
      allowOnChapterAdvance: true,
    },
    A1_E02_REC_GUAN_ZHANG: {
      minChapter: 0, maxChapter: 1,
      towns: ['taoyuan', 'zhuojun', 'qingfeng'],
      requireBrothersOath: true,
    },
    A1_E05_HULAO_VANGUARD: {
      minChapter: 1, maxChapter: 2,
      towns: ['hulao'],
      requiresTownOwned: ['guangzong','sishui'],
      forbidTowns: ['taoyuan', 'zhuojun', 'qingfeng', 'guangzong'],
    },
    A1_E06_FIVE_PASSES_SLICE: {
      minChapter: 2, maxChapter: 3,
      towns: ['luoyang', 'xuzhou'],
      requiresTownOwned: ['hulao'],
      forbidTowns: ['taoyuan', 'zhuojun', 'qingfeng', 'guangzong', 'sishui'],
    },
    A1_E08_THREE_VISITS_LONGZHONG: {
      minChapter: 3, maxChapter: 4,
      towns: ['longzhong_v', 'xinye'],
      forbidTowns: ['taoyuan', 'zhuojun', 'qingfeng', 'guangzong', 'sishui', 'hulao'],
    },
    A1_E09_CHANGBAN_REC_ZHAO: {
      minChapter: 4, maxChapter: 5,
      towns: ['jiangxia', 'chibi'],
      forbidTowns: ['taoyuan', 'zhuojun', 'qingfeng', 'guangzong', 'sishui', 'hulao', 'luoyang', 'xuzhou'],
    },
    A1_E10_ACT1_EPITAPH_HOOK: {
      minChapter: 4, maxChapter: 5,
      minYear: 208, maxYear: 214,
      towns: ['chibi', 'jingzhou'],
      forbidTowns: ['taoyuan', 'zhuojun', 'qingfeng', 'guangzong', 'sishui', 'hulao'],
    },
    // TASK-27.4 · 公孙渊事件（238年）时序纠偏：迁回 Ch7 五丈原后、姜维北伐前，严禁长安战后错播
    A4_E01_GONGSUN_YUAN_SIDE: {
      minChapter: 7, maxChapter: 7,
      minYear: 234, maxYear: 240,
      towns: ['wuzhang'],
      requiresTownOwned: ['wuzhang'],
      forbidTowns: ['changan', 'xuchang', 'jianye'],
      forbiddenTownsOwned: ['changan', 'xuchang', 'jianye'],
    },
  };

  function getEventGateRule(evtId) {
    return (evtId && EVENT_GATE_RULES[evtId]) || null;
  }

  function hasTownOwned(gameState, townId) {
    if (!gameState || !townId || !gameState.townOwners) return false;
    return gameState.townOwners[townId] === (gameState.factionId || 'shu');
  }

  var ACT1_TOWN_HINTS = {
    A1_E01_YELLOW_TURBAN_PROLOGUE: ['taoyuan', 'zhuojun'],
    A1_E02_REC_GUAN_ZHANG: ['taoyuan', 'zhuojun', 'qingfeng'],
    A1_E05_HULAO_VANGUARD: ['hulao'],
    A1_E06_FIVE_PASSES_SLICE: ['luoyang', 'xuzhou'],
    A1_E08_THREE_VISITS_LONGZHONG: ['longzhong_v', 'xinye'],
    A1_E09_CHANGBAN_REC_ZHAO: ['jiangxia', 'chibi'],
    A1_E10_ACT1_EPITAPH_HOOK: ['chibi', 'jingzhou'],
  };

  var CITY_ALIASES = {
    baidi: ['baidi', 'baidi_v'],
    jiangling: ['jiangling', 'jingzhou'],
    changsha: ['changsha', 'jingzhou', 'jiangxia'],
    fancheng: ['fancheng', 'xinye', 'jingzhou'],
    jiameng: ['jiameng', 'hanzhong', 'chengdu'],
    nanzhong: ['nanzhong', 'chengdu'],
    jieting: ['jieting', 'qishan'],
    chencang: ['chencang', 'changan', 'qishan', 'wuzhang'],
    xiangping: ['xiangping', 'wuzhang', 'changan', 'xuchang', 'chengdu'],
    dangu: ['dangu', 'changan', 'xuchang', 'chengdu'],
    tazhong: ['tazhong', 'changan', 'xuchang', 'chengdu'],
    mianzhu: ['mianzhu', 'chengdu', 'xuchang', 'changan'],
    xiling: ['xiling', 'jianye', 'jiangxia'],
  };

  function getEventTownCandidates(evt) {
    if (!evt) return [];
    var out = [];
    var rule = getEventGateRule(evt.id);
    if (rule && Array.isArray(rule.towns)) {
      rule.towns.forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
    }
    if (ACT1_TOWN_HINTS[evt.id]) {
      ACT1_TOWN_HINTS[evt.id].forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
    }
    var cid = evt.city_id;
    if (cid) {
      var list = CITY_ALIASES[cid] ? CITY_ALIASES[cid] : [cid];
      list.forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
    }
    return out;
  }

  function eventMatchesTown(evt, townId) {
    if (!evt || !townId) return false;
    var cands = getEventTownCandidates(evt);
    return cands.indexOf(townId) >= 0;
  }

  function hasGeneralAliveInGame(gameState, id) {
    if (!gameState) return false;
    var pool = (gameState.party || []).concat(gameState.reserves || []);
    for (var i = 0; i < pool.length; i++) {
      var g = pool[i];
      if (g && g.id === id && (typeof g.soldiers !== 'number' || g.soldiers > 0)) return true;
    }
    return false;
  }

  function hasRecruitedBrother(gameState, id) {
    if (!gameState) return false;
    var rb = gameState.recruitedBrothers || {};
    if (rb[id] === true) return true;
    var pool = (gameState.party || []).concat(gameState.reserves || []);
    for (var i = 0; i < pool.length; i++) {
      if (pool[i] && pool[i].id === id) return true;
    }
    return false;
  }

  function meetsBrotherOathPrereq(gameState) {
    return hasRecruitedBrother(gameState, 'zhangfei') && hasRecruitedBrother(gameState, 'guanyu');
  }

  function getEventsList(actData) {
    var src = actData || TSG.ACT1_EVENTS;
    return (src && Array.isArray(src.events)) ? src.events : [];
  }

  function extractEpitaphCards(evt) {
    var list = [];
    if (!evt) return list;
    if (Array.isArray(evt.epitaph_cards) && evt.epitaph_cards.length > 0) {
      for (var i = 0; i < evt.epitaph_cards.length; i++) {
        var c = evt.epitaph_cards[i];
        if (c && c.style === 'black_screen_white_text') list.push(c);
      }
    } else if (evt.epitaph_card && evt.epitaph_card.style === 'black_screen_white_text') {
      list.push(evt.epitaph_card);
    }
    return list;
  }

  function wrapLines(text, maxChars) {
    var s = String(text || '');
    if (!s) return [];
    var limit = Math.max(6, Math.floor(maxChars || 18));
    var rawParagraphs = s.split(/\r?\n/);
    var out = [];
    for (var p = 0; p < rawParagraphs.length; p++) {
      var para = rawParagraphs[p].trim();
      if (!para) continue;
      for (var i = 0; i < para.length; i += limit) {
        out.push(para.slice(i, i + limit));
      }
    }
    return out;
  }

  function ensureStoryState(storyState) {
    if (TSG.StoryState && typeof TSG.StoryState.normalize === 'function') {
      if (storyState && typeof storyState.setFlag === 'function') return storyState;
      return TSG.StoryState.normalize(storyState);
    }
    var obj = storyState || { flags: {}, if_metrics: {}, epitaph_gallery: [], debt_to_cao: 100 };
    if (!obj.setFlag) {
      obj.setFlag = function (k, v) { obj.flags[k] = v === undefined ? true : v; };
      obj.hasFlag = function (k) { return !!obj.flags[k]; };
      obj.unlockEpitaph = function (e) { obj.epitaph_gallery.push(e); };
    }
    return obj;
  }

  var EVENT_CHOICES = {
    A1_E09_CHANGBAN_REC_ZHAO: {
      id: 'choice_a1_e09',
      eventId: 'A1_E09_CHANGBAN_REC_ZHAO',
      title: '长坂坡前：携民与疾行',
      speaker: '赵云',
      prompt: '曹军轻骑逼近当阳，身后尚有数万荆襄百姓步履维艰。此刻是结阵护民缓缓南渡，还是轻骑先行直趋夏口？',
      options: [
        {
          key: 'escort_civilians',
          label: '携民渡江，结阵护持',
          desc: '保全百姓免遭践踏，朝望与民心皆固，后续可积淀光复根本。',
          chronicleText: '当阳长坂之际，刘备不忍弃荆襄数万百姓，令赵云断后结阵护民南渡，虽行军迟缓而仁声播于江汉。',
          flags: { civilians_saved: true, a1_e09_civilians_escorted: true },
          metrics: { court_stability: 10 },
          aftermathLines: [
            { speaker: '刘备', text: '济大事必以人为本。今人归吾，吾何忍弃去！' },
            { speaker: '赵云', text: '末将请为后拒，护持百姓周全，决不令曹骑近前！' },
          ],
        },
        {
          key: 'rush_ahead',
          label: '轻骑先行，速奔夏口',
          desc: '舍弃辎重与行民急行保军，虽脱一时之危，然民心受损。',
          chronicleText: '当阳警急，军议决计轻骑先赴夏口以全兵力，行民离散于道，一时虽脱追兵而民望颇损。',
          flags: { a1_e09_civilians_escorted: false },
          metrics: {},
          aftermathLines: [
            { speaker: '刘备', text: '兵势紧急，只得暂令百姓自散，待日后再图安抚。' },
          ],
        },
      ],
    },
    A3_E02_QISHAN_JIETING: {
      id: 'choice_a3_e02',
      eventId: 'A3_E02_QISHAN_JIETING',
      title: '祁山朝议：肃政安民',
      speaker: '诸葛亮',
      prompt: '北伐初挫，陇右归附之民待迁，成都朝中又渐生朋党私议。此番当如何处置？',
      options: [
        {
          key: 'stabilize_court_and_settle',
          label: '严明赏罚，肃政安民',
          desc: '整顿法纪、抑止近习干政，并妥善安置迁民，稳固后方根基。',
          chronicleText: '祁山初挫，丞相自贬三等以明法度，严抑近习私议，并妥善安置陇右迁民，蜀中朝野由是复安。',
          flags: { civilians_saved: true, a3_e02_civilians_settled: true },
          metrics: { court_stability: 35, huang_hao_influence: -40 },
          aftermathLines: [
            { speaker: '诸葛亮', text: '赏罚明则百官守法，迁民安则蜀中不扰，如此方能再图北进。' },
          ],
        },
        {
          key: 'centralize_military',
          label: '专任军务，暂置朝议',
          desc: '一切先以前线兵事为重，朝局清肃与迁民安置留待来日。',
          chronicleText: '祁山军务紧急，朝议暂搁而不问内廷朋党，专力整饬汉中前线防务，后方政局隐患未除。',
          flags: {},
          metrics: { court_stability: 15, huang_hao_influence: -10 },
          aftermathLines: [
            { speaker: '诸葛亮', text: '眼下军情如火，且先整饬汉中防务，朝议容后再议。' },
          ],
        },
      ],
    },
    A3_E04_SUPPLY_LIMIT_SWITCH: {
      id: 'choice_a3_e04',
      eventId: 'A3_E04_SUPPLY_LIMIT_SWITCH',
      title: '陈仓粮道：节粮与抢攻',
      speaker: '姜维',
      prompt: '蜀道崎岖，转运日艰。大军出陈仓后，是改行木牛流马稳守粮道，还是轻装疾进抢攻？',
      options: [
        {
          key: 'preserve_supply_line',
          label: '木牛流马，节粮固道',
          desc: '沿途设仓屯运、节制耗费，大幅留存后续北伐与守御粮储。',
          chronicleText: '陈仓道险，军中以木牛流马分段屯运、严节军粮，虽进军稍缓而关陇后继有资。',
          flags: { a3_e04_supply_preserved: true },
          metrics: { supply_reserve_ratio: 0.22 },
          aftermathLines: [
            { speaker: '姜维', text: '粮道不绝，三军心定。纵然时日稍久，亦能与敌持久周旋。' },
          ],
        },
        {
          key: 'forced_march_burn',
          label: '轻装疾进，耗粮抢攻',
          desc: '尽倾现粮急攻关陇，虽图一时之速，却令后方粮储大损。',
          chronicleText: '陈仓之役军议决计轻装疾进、倾粮抢攻，一时迫敌甚急，然粮储骤减难支久战。',
          flags: { a3_e04_supply_preserved: false },
          metrics: { supply_reserve_ratio: 0.08 },
          aftermathLines: [
            { speaker: '姜维', text: '既已倾粮进兵，唯有速求一决，切忌旷日持久。' },
          ],
        },
      ],
    },
    A4_E03_TAZHONG_GARRISON: {
      id: 'choice_a4_e03',
      eventId: 'A4_E03_TAZHONG_GARRISON',
      title: '沓中屯田：清侧与避祸',
      speaker: '姜维',
      prompt: '黄皓于成都弄权日盛，廖化、张翼等老将犹在阵前。是上表劾皓、屯田固本，还是暂避沓中、静观其变？',
      options: [
        {
          key: 'curb_huang_hao_and_garrison',
          label: '表劾黄皓，屯田固本',
          desc: '联合朝中忠良抑止宦竖，令老将协防汉中险要，朝局大为清明。',
          chronicleText: '姜维上表切劾黄皓干政，联合忠良清肃朝纲，并遣廖化、张翼等宿将分守险要，蜀汉朝局一振。',
          flags: {},
          metrics: { court_stability: 35, huang_hao_influence: -40 },
          setVeteransIfAlive: true,
          aftermathLines: [
            { speaker: '姜维', text: '内去奸佞，外固关隘，诸位老将仍在，我季汉尚有可为。' },
          ],
        },
        {
          key: 'retreat_to_tazhong_only',
          label: '避祸沓中，暂缓清侧',
          desc: '但求避嫌保身，不问成都朝政，朝局与老将协防皆难见起色。',
          chronicleText: '姜维为避内廷猜忌，引军远屯沓中而不问成都政事，宦竖益专，前线与朝廷渐生隔阂。',
          flags: {},
          metrics: { court_stability: 10, huang_hao_influence: -5 },
          aftermathLines: [
            { speaker: '姜维', text: '孤军远屯沓中，只盼朝中勿生内变，且走且看罢。' },
          ],
        },
      ],
    },
    A4_E04_JIange_YINPING_MIANZHU: {
      id: 'choice_a4_e04',
      eventId: 'A4_E04_JIange_YINPING_MIANZHU',
      title: '剑阁烽火：护民与弃邑',
      speaker: '姜维',
      prompt: '钟会压境剑阁，阴平传警。危急之际，是稳据剑阁先护蜀民并收拢余粮，还是弃守外邑全军后撤？',
      options: [
        {
          key: 'protect_jiange_civilians',
          label: '据守剑阁，先护蜀民',
          desc: '护送外邑百姓退入关内并清野存粮，保住民心与最后决战底气。',
          chronicleText: '剑阁告警，守军先护外邑蜀民退入关内并清野存粮，虽军务倍繁而蜀中民心不散。',
          flags: { civilians_saved: true, a4_e04_civilians_protected: true },
          metrics: { court_stability: 5, supply_reserve_ratio: 0.05 },
          aftermathLines: [
            { speaker: '姜维', text: '但得关隘未破、百姓安然，纵千难万险，亦当护此一脉汉室火种。' },
          ],
        },
        {
          key: 'abandon_outer_towns',
          label: '弃守外邑，悉兵退保',
          desc: '舍弃外邑百姓仓促退守，民心散乱，难以维系大局。',
          chronicleText: '剑阁危急，守军仓促弃守外邑、悉兵退保关隘，沿途百姓流离，蜀中人心大为动摇。',
          flags: { civilians_saved: false, a4_e04_civilians_protected: false },
          metrics: {},
          aftermathLines: [
            { speaker: '姜维', text: '势迫至此，难顾周全……唯愿城内尚可支撑片刻。' },
          ],
        },
      ],
    },
  };

  var METRIC_RULES = {
    court_stability: { defaultBase: 0, min: 0, max: 100, decimals: 0 },
    huang_hao_influence: { defaultBase: 100, min: 0, max: 100, decimals: 0 },
    supply_reserve_ratio: { defaultBase: 0, min: 0, max: 1, decimals: 4 },
  };

  function applyIfMetricDelta(ss, key, delta, defaultBase, minVal, maxVal, decimals) {
    if (!ss || !key) return 0;
    ss.if_metrics = ss.if_metrics || {};
    var cur = (typeof ss.if_metrics[key] === 'number' && isFinite(ss.if_metrics[key]))
      ? ss.if_metrics[key]
      : defaultBase;
    var next = cur + (Number(delta) || 0);
    if (typeof minVal === 'number' && next < minVal) next = minVal;
    if (typeof maxVal === 'number' && next > maxVal) next = maxVal;
    if (decimals && decimals > 0) {
      var pow = Math.pow(10, decimals);
      next = Math.round(next * pow) / pow;
    }
    ss.if_metrics[key] = next;
    return next;
  }

  function syncCanonicalDeceasedFlags(ss) {
    if (!ss || !ss.flags) return ss;
    var pairs = [
      [['a2_e05_pangtong_deceased'], 'dead_pang_tong'],
      [['a2_e08_guan_family_deceased', 'dead_guan_family'], 'dead_guan_yu'],
      [['a2_e09_zhangfei_deceased', 'epitaph_zhang_fei_unlocked'], 'dead_zhang_fei'],
      [['epitaph_zhao_yun_unlocked'], 'dead_zhao_yun'],
      [['epitaph_zhuge_liang_unlocked'], 'dead_zhuge_liang'],
    ];
    for (var i = 0; i < pairs.length; i++) {
      var sources = pairs[i][0];
      var target = pairs[i][1];
      if (target === 'dead_zhuge_liang' && ss.flags.zhuge_survived) {
        ss.flags.dead_zhuge_liang = false;
        continue;
      }
      if (ss.hasFlag(target)) continue;
      for (var j = 0; j < sources.length; j++) {
        if (ss.hasFlag(sources[j])) {
          ss.setFlag(target, true);
          break;
        }
      }
    }
    return ss;
  }

  function applyRecruits(gameState, res) {
    if (!Array.isArray(gameState.party)) return;
    // P1-13: 同步落实 StoryFlow res.recruits 到队伍/替补
    if (Array.isArray(res.recruits) && res.recruits.length > 0 && TSG.GENERALS && TSG.createGeneral) {
      var curLvRec = TSG.getTeamLevel ? TSG.getTeamLevel(gameState) : ((gameState.party && gameState.party[0]) ? gameState.party[0].lv : 1);
      res.recruits.forEach(function (rid) {
        if (rid && !TSG.GENERALS[rid]) rid = rid.replace(/_/g, '');
        if (!rid || !(TSG.GENERALS[rid] || TSG.EXTRA_BATTLE_TEMPLATES?.[rid]) || TSG.CampaignRoute?.retired(gameState,rid)) return;
        var poolAll = (gameState.party || []).concat(gameState.reserves || []);
        if (poolAll.some(function (u) { return u && u.id === rid; })) return;
        var ngRec = TSG.createGeneral(rid, curLvRec);
        if (TSG.recalcGeneral) TSG.recalcGeneral(ngRec, gameState);
        if ((gameState.party || []).length < ((TSG.CONFIG && TSG.CONFIG.MAX_PARTY) || 5)) {
          gameState.party.push(ngRec);
        } else {
          gameState.reserves = gameState.reserves || [];
          gameState.reserves.push(ngRec);
        }
        if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(gameState, rid, 'recruited');
      });
    }
  }

  function meetsRequires(evt, ss) {
    var reqs = Array.isArray(evt.requires_flags) ? evt.requires_flags : [];
    for (var i = 0; i < reqs.length; i++) {
      if (!ss.hasFlag(reqs[i])) return false;
    }
    var forbids = Array.isArray(evt.forbids_flags) ? evt.forbids_flags : [];
    for (var j = 0; j < forbids.length; j++) {
      if (ss.hasFlag(forbids[j])) return false;
    }
    // 终局分支严格互斥保护（避免跨线串线）
    if (evt.id === 'A4_E05A_ENDING_HISTORICAL' && ss.hasFlag('if_route_unlocked')) return false;
    if (evt.id === 'A4_E05B_ENDING_IF_CHANGAN' && !ss.hasFlag('if_route_unlocked')) return false;
    if (evt.id === 'A4_E06A_AFTERMATH_LU_KANG' && !ss.hasFlag('aftermath_a_unlocked')) return false;
    if (evt.id === 'A4_E06B_AFTERMATH_META_CHEAT' && !(ss.hasFlag('end_hist_done') && ss.hasFlag('end_if_done'))) return false;
    return true;
  }

  TSG.StoryFlow = {
    STAGES: STAGES,
    DIALOGUE_STAGES: DIALOGUE_STAGES,
    EVENT_CHOICES: EVENT_CHOICES,
    EVENT_GATE_RULES: EVENT_GATE_RULES,
    lastEpitaphLayout: null,

    getEventChoices: function (eventId) {
      return (eventId && EVENT_CHOICES[eventId]) ? EVENT_CHOICES[eventId] : null;
    },

    applyEventChoice: function (eventId, choiceKey, storyState, gameState) {
      var ss = ensureStoryState(storyState);
      var cfg = this.getEventChoices(eventId);
      if (!cfg) return { ok: false, reason: 'no_choice_config', storyState: ss };
      if (ss.hasFlag('choice_applied_' + eventId)) {
        return { ok: true, skipped: true, choiceKey: ss.flags['choice_' + eventId] || null, storyState: ss };
      }
      var opt = null;
      for (var i = 0; i < cfg.options.length; i++) {
        if (cfg.options[i] && cfg.options[i].key === choiceKey) {
          opt = cfg.options[i];
          break;
        }
      }
      if (!opt) return { ok: false, reason: 'invalid_choice_key', storyState: ss };

      if (opt.flags && typeof opt.flags === 'object') {
        Object.keys(opt.flags).forEach(function (fk) {
          ss.setFlag(fk, opt.flags[fk]);
        });
      }
      if (opt.metrics && typeof opt.metrics === 'object') {
        Object.keys(opt.metrics).forEach(function (mk) {
          var rule = METRIC_RULES[mk] || { defaultBase: 0, min: -999999, max: 999999, decimals: 0 };
          applyIfMetricDelta(ss, mk, opt.metrics[mk], rule.defaultBase, rule.min, rule.max, rule.decimals);
        });
      }
      if (opt.setVeteransIfAlive) {
        if (!ss.hasFlag('dead_jiang_wei')) {
          ss.setFlag('jiang_wei_alive_check', true);
          ss.setFlag('jiang_wei_alive', true);
        }
        if (!ss.hasFlag('dead_liao_hua')) ss.setFlag('liao_hua_alive', true);
        if (!ss.hasFlag('dead_zhang_yi')) ss.setFlag('zhang_yi_alive', true);
      }
      ss.setFlag('choice_' + eventId, opt.key);
      ss.setFlag('choice_applied_' + eventId, true);
      if (gameState && gameState.chronicle && Array.isArray(gameState.chronicle.entries) && opt.chronicleText) {
        var yr = (TSG.OfficerAge && TSG.OfficerAge.getYear) ? (TSG.OfficerAge.getYear(gameState) + '年') : '汉末';
        gameState.chronicle.entries.push({
          townId: 'choice_' + eventId,
          townName: cfg.title || eventId,
          year: yr,
          verdict: opt.key,
          title: (cfg.title || eventId) + ' · ' + opt.label,
          text: opt.chronicleText,
        });
      }
      return { ok: true, skipped: false, choiceKey: opt.key, option: opt, storyState: ss };
    },

    applyWuzhangSupplyChoice: function (gameStateOrStoryState, optKey) {
      var isGameState = !!(
        gameStateOrStoryState &&
        typeof gameStateOrStoryState === 'object' &&
        typeof gameStateOrStoryState.setFlag !== 'function' &&
        (
          Object.prototype.hasOwnProperty.call(gameStateOrStoryState, 'storyState') ||
          Array.isArray(gameStateOrStoryState.party) ||
          Object.prototype.hasOwnProperty.call(gameStateOrStoryState, 'choices')
        )
      );
      var ss = isGameState
        ? ensureStoryState(gameStateOrStoryState.storyState)
        : ensureStoryState(gameStateOrStoryState);
      var key = optKey === 'b' ? 'b' : 'a';
      if (ss.hasFlag('wuzhang_supply_settled')) {
        return {
          ok: true,
          skipped: true,
          choiceKey: ss.flags.wuzhang_supply_choice || key,
          ratio: (ss.if_metrics && typeof ss.if_metrics.supply_reserve_ratio === 'number') ? ss.if_metrics.supply_reserve_ratio : 0,
          storyState: ss,
        };
      }
      var rule = METRIC_RULES.supply_reserve_ratio;
      var delta = key === 'b' ? 0.20 : 0.05;
      var ratio = applyIfMetricDelta(ss, 'supply_reserve_ratio', delta, rule.defaultBase, rule.min, rule.max, rule.decimals);
      ss.setFlag('wuzhang_supply_settled', true);
      ss.setFlag('wuzhang_supply_choice', key);
      if (isGameState) {
        gameStateOrStoryState.storyState = ss.toPlain();
      }
      return { ok: true, skipped: false, choiceKey: key, ratio: ratio, storyState: ss };
    },

    syncCanonicalDeceasedFlags: syncCanonicalDeceasedFlags,

    getBeatsByStage: function (evt, stage) {
      if (!evt) return [];
      var beats = Array.isArray(evt.dialogue_beats) ? evt.dialogue_beats : null;
      if (beats && beats.length > 0) {
        if (!stage) return beats.slice();
        var filtered = [];
        for (var i = 0; i < beats.length; i++) {
          if (beats[i] && beats[i].stage === stage) filtered.push(beats[i]);
        }
        return filtered;
      }
      if (!stage && Array.isArray(evt.dialogue)) return evt.dialogue.slice();
      return [];
    },

    findBattleOpenBeats: function (gameState, opts) {
      opts = opts || {};
      var townId = opts.townId || null;
      if (!townId) return null;
      var ss = this.syncFromGameState(gameState);
      var activeActId = this.getActiveActId(ss);
      var activeAct = this.getActData(activeActId);
      var list = getEventsList(activeAct);
      var sameActFallback = null;
      for (var ei = 0; ei < list.length; ei++) {
        var evt = list[ei];
        if (!evt) continue;
        if (!eventMatchesTown(evt, townId)) continue;
        var gRule = getEventGateRule(evt.id);
        if (gRule && gRule.forbidTowns && gRule.forbidTowns.indexOf(townId) >= 0) continue;
        var openBeats = this.getBeatsByStage(evt, 'on_battle_open');
        if (openBeats.length === 0) continue;
        var evtSeenKey = 'battle_open_seen_' + evt.id;
        if (ss.hasFlag(evtSeenKey) || ss.hasFlag('played_event_' + evt.id) || ss.completedEvents?.includes(evt.id)) continue;
        // 行军入口提供真实城防对白，不能用未解锁的同幕剧情替代。
        if (opts.campaign && !this.validateEventTrigger(evt,gameState,{trigger:'battleOpen',townId}).ok) continue;
        if (meetsRequires(evt, ss)) {
          return {
            actId: activeActId,
            eventId: evt.id,
            title: evt.title || evt.id,
            beats: openBeats,
            seenFlagKey: evtSeenKey,
          };
        }
        // P0-7: 仅允许同幕内回退（兼容跳关/首战测试），严禁跨幕串戏（如 ACT_2 樊城漏入 ACT_1 新野）
        if (evt.basis === 'if_branch' || evt.basis === 'meta' ||
            evt.forbids_flags?.some(function (key) { return ss.hasFlag(key); })) continue;
        if (!sameActFallback) {
          sameActFallback = {
            actId: activeActId,
            eventId: evt.id,
            title: evt.title || evt.id,
            beats: openBeats,
            seenFlagKey: evtSeenKey,
          };
        }
      }
      return sameActFallback;
    },

    validateDialogueSafeArea: function (beats, viewports) {
      var list = Array.isArray(beats) ? beats : [];
      var vps = Array.isArray(viewports) && viewports.length > 0
        ? viewports
        : [{ width: 960, height: 640 }, { width: 390, height: 844 }, { width: 375, height: 667 }];
      var errors = [];
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var txt = String((b && b.text) || '');
        if (txt.length > 45) {
          errors.push('beat[' + i + '] exceeds 45 chars: ' + txt.length);
        }
      }
      var boxW = 960 - 24;
      var boxH = 144;
      var portraitSize = 96;
      var textX = 140;
      var textMaxW = boxW - (textX - 12) - 32;
      for (var v = 0; v < vps.length; v++) {
        var vp = vps[v];
        var scale = Math.min(vp.width / 960, vp.height / 640);
        if (scale <= 0) errors.push('invalid viewport scale');
        var scaledTextW = textMaxW * scale;
        var scaledBoxH = boxH * scale;
        if (scaledTextW < 240 || scaledBoxH < 50) {
          errors.push('viewport ' + vp.width + 'x' + vp.height + ' dialogue safe area too small');
        }
      }
      return {
        ok: errors.length === 0,
        errors: errors,
        checkedBeats: list.length,
        checkedViewports: vps.length,
        layout: { boxW: boxW, boxH: boxH, portraitSize: portraitSize, textX: textX, textMaxW: textMaxW },
      };
    },

    getActData: function (actId) {
      if (actId === 'ACT_1') return TSG.ACT1_EVENTS || null;
      if (actId === 'ACT_2') return TSG.ACT2_EVENTS || null;
      if (actId === 'ACT_3') return TSG.ACT3_EVENTS || null;
      if (actId === 'ACT_4') return TSG.ACT4_EVENTS || null;
      return null;
    },

    getAllActs: function () {
      var out = [];
      if (TSG.ACT1_EVENTS) out.push({ id: 'ACT_1', data: TSG.ACT1_EVENTS });
      if (TSG.ACT2_EVENTS) out.push({ id: 'ACT_2', data: TSG.ACT2_EVENTS });
      if (TSG.ACT3_EVENTS) out.push({ id: 'ACT_3', data: TSG.ACT3_EVENTS });
      if (TSG.ACT4_EVENTS) out.push({ id: 'ACT_4', data: TSG.ACT4_EVENTS });
      return out;
    },

    getActiveActId: function (storyState) {
      var ss = ensureStoryState(storyState);
      if (ss.hasFlag('act3_cleared') && TSG.ACT4_EVENTS) return 'ACT_4';
      if (ss.hasFlag('act2_cleared') && TSG.ACT3_EVENTS) return 'ACT_3';
      if (ss.hasFlag('act1_cleared') && TSG.ACT2_EVENTS) return 'ACT_2';
      return 'ACT_1';
    },

    getActiveActData: function (storyState) {
      return this.getActData(this.getActiveActId(storyState));
    },

    getEventTownCandidates: getEventTownCandidates,

    syncFromGameState: function (gameState) {
      var ss = ensureStoryState(gameState && gameState.storyState);
      if (gameState) {
        if (typeof gameState.reputation === 'number' && (!ss.if_metrics || !ss.if_metrics.renown)) {
          ss.if_metrics.renown = gameState.reputation;
        }
        if (typeof gameState.hubris === 'number') {
          ss.if_metrics.hubris = gameState.hubris;
        }
        if (hasGeneralAliveInGame(gameState, 'jiangwei') && !ss.hasFlag('dead_jiang_wei')) {
          ss.setFlag('jiang_wei_alive', true);
        }
        if (hasGeneralAliveInGame(gameState, 'liaohua')) ss.setFlag('liao_hua_alive', true);
        if (hasGeneralAliveInGame(gameState, 'zhangyi_bo') || hasGeneralAliveInGame(gameState, 'zhangyi')) ss.setFlag('zhang_yi_alive', true);
        if (hasRecruitedBrother(gameState, 'zhangfei')) ss.setFlag('recruited_zhangfei', true);
        if (hasRecruitedBrother(gameState, 'guanyu')) ss.setFlag('recruited_guanyu', true);
        syncCanonicalDeceasedFlags(ss);
        if (gameState.choices && gameState.choices.wuzhang && !ss.hasFlag('wuzhang_supply_settled')) {
          this.applyWuzhangSupplyChoice(ss, gameState.choices.wuzhang);
        }
        gameState.storyState = ss.toPlain();
      }
      return ss;
    },

    validateEventTrigger: function (evt, gameState, context) {
      if (!evt || !evt.id) return { ok: false, reason: 'invalid_event' };
      var ctx = context || {};
      var ss = ensureStoryState(gameState && gameState.storyState);
      var trigger = ctx.trigger || 'manual';
      var townId = ctx.townId || null;
      var chIdx = (gameState && typeof gameState.chapterIdx === 'number') ? gameState.chapterIdx : 0;

      // 防过场复用：同一事件已播放或已完成则绝不重复触发
      if (ss.hasFlag('played_event_' + evt.id)) return { ok: false, reason: 'already_played' };
      if (Array.isArray(ss.completedEvents) && ss.completedEvents.indexOf(evt.id) >= 0) {
        return { ok: false, reason: 'already_completed' };
      }
      if (!meetsRequires(evt, ss)) return { ok: false, reason: 'requires_flags_unmet' };

      if (trigger==='enterTown' && townId && gameState?.townOwners?.[townId] &&
          !hasTownOwned(gameState,townId)) return {ok:false,reason:'town_not_owned'};
      if(TSG.Front&&!TSG.Front.eventAllowed(gameState,evt.id))return {ok:false,reason:'campaign_gate'};
      var rule = getEventGateRule(evt.id);
      if (rule) {
        if (rule.requireBrothersOath && !meetsBrotherOathPrereq(gameState)) {
          return { ok: false, reason: 'brothers_oath_unmet' };
        }
        if (trigger !== 'manual') {
          if (typeof rule.minChapter === 'number' && chIdx < rule.minChapter) {
            return { ok: false, reason: 'chapter_too_early' };
          }
          if (trigger !== 'siegeCheckpoint' && typeof rule.maxChapter === 'number' && chIdx > rule.maxChapter) {
            return { ok: false, reason: 'chapter_too_late' };
          }
          if (townId && rule.forbidTowns && rule.forbidTowns.indexOf(townId) >= 0) {
            return { ok: false, reason: 'forbidden_town' };
          }
          if (rule.forbiddenTownsOwned && rule.forbiddenTownsOwned.length > 0) {
            for (var fti = 0; fti < rule.forbiddenTownsOwned.length; fti++) {
              if (hasTownOwned(gameState, rule.forbiddenTownsOwned[fti])) {
                return { ok: false, reason: 'forbidden_town_owned:' + rule.forbiddenTownsOwned[fti] };
              }
            }
          }
          if (TSG.OfficerAge && TSG.OfficerAge.getYear) {
            var curYr = TSG.OfficerAge.getYear(gameState);
            if (typeof rule.minYear === 'number' && curYr < rule.minYear) {
              return { ok: false, reason: 'year_too_early' };
            }
            if (trigger !== 'siegeCheckpoint' && typeof rule.maxYear === 'number' && curYr > rule.maxYear) {
              return { ok: false, reason: 'year_too_late' };
            }
          }
          if (rule.requiresTownOwned && rule.requiresTownOwned.length > 0) {
            for (var rti = 0; rti < rule.requiresTownOwned.length; rti++) {
              if (!hasTownOwned(gameState, rule.requiresTownOwned[rti])) {
                return { ok: false, reason: 'required_town_not_owned:' + rule.requiresTownOwned[rti] };
              }
            }
          }
          if (trigger === 'chapterAdvance' && !rule.allowOnChapterAdvance) {
            return { ok: false, reason: 'not_chapter_advance_event' };
          }
        } else if (townId && rule.forbidTowns && rule.forbidTowns.indexOf(townId) >= 0) {
          return { ok: false, reason: 'forbidden_town' };
        }
      } else if (trigger === 'chapterAdvance') {
        return { ok: false, reason: 'not_chapter_advance_event' };
      }
      return { ok: true, reason: '' };
    },

    findLiveEventForContext: function (gameState, context) {
      var ctx = context || {};
      var ss = this.syncFromGameState(gameState);
      var trigger = ctx.trigger || 'manual';
      var townId = ctx.townId || null;
      var forceEventId = ctx.forceEventId || null;
      var activeActId = this.getActiveActId(ss);
      var activeActData = this.getActData(activeActId);
      var self = this;

      // 1226-Debug Item 5 · 强制校验桃园结义前置招募条件，支持在第二位兄弟入队时精准触发
      if (forceEventId === 'A1_E02_REC_GUAN_ZHANG') {
        if (!meetsBrotherOathPrereq(gameState)) return null;
        var a1Data = this.getActData('ACT_1');
        var a1List = getEventsList(a1Data);
        for (var fi = 0; fi < a1List.length; fi++) {
          if (a1List[fi] && a1List[fi].id === 'A1_E02_REC_GUAN_ZHANG') {
            if (!this.validateEventTrigger(a1List[fi],gameState,ctx).ok) return null;
            return { actId: 'ACT_1', actData: a1Data, event: a1List[fi] };
          }
        }
        return null;
      }

      if (activeActData) {
        var eligible = this.getNextEligibleEvents(ss, activeActData).filter(function (ev) {
          return self.validateEventTrigger(ev, gameState, ctx).ok;
        });
        if (trigger === 'siegeCheckpoint') {
          // 只补齐当前战役以前的事件，保留招募、占城、前置与互斥检查。
          var pending = eligible.find(function (ev) {
            return ev.id.slice(0, 6) <= ctx.through && ev.id !== 'A4_E06B_AFTERMATH_META_CHEAT';
          });
          return pending ? { actId: activeActId, actData: activeActData, event: pending } : null;
        }
        if (townId && (trigger === 'enterTown' || trigger === 'afterSiege')) {
          for (var i = 0; i < eligible.length; i++) {
            if (eventMatchesTown(eligible[i], townId)) {
              return { actId: activeActId, actData: activeActData, event: eligible[i] };
            }
          }
          // 1226-Debug Item 21 · 严格禁止无视 townId 的 afterSiege 盲兜底（修复击破张角误触发千里走单骑）
          return null;
        }
        if (trigger === 'chapterAdvance' && eligible.length > 0) {
          return { actId: activeActId, actData: activeActData, event: eligible[0] };
        }
        if (trigger === 'manual' && eligible.length > 0) {
          return { actId: activeActId, actData: activeActData, event: eligible[0] };
        }
      }

      if (trigger === 'manual') {
        var all = this.getAllActs();
        for (var a = 0; a < all.length; a++) {
          var list = this.getNextEligibleEvents(ss, all[a].data).filter(function (ev) {
            return self.validateEventTrigger(ev, gameState, ctx).ok;
          });
          if (list.length > 0) {
            return { actId: all[a].id, actData: all[a].data, event: list[0] };
          }
        }
      }
      return null;
    },

    relieveGarrison: function (state) {
      const recruits=TSG.tazhongRelief?.(state);
      if (!recruits?.length) return false;
      applyRecruits(state,{recruits});
      state.storyState.flags.tazhong_relief=true;
      return true;
    },

    executeLiveEvent: function (gameState, eventId, actData, opts) {
      var ss = this.syncFromGameState(gameState);
      var targetAct = actData || this.getActiveActData(ss);
      if (ss.hasFlag('played_event_' + eventId) || ss.completedEvents?.includes(eventId)) {
        return {ok:false,error:'already_completed: ' + eventId};
      }
      var res = this.triggerEvent(eventId, ss, targetAct, Object.assign({}, opts || {}, { _gameState: gameState }));
      if (res.ok && gameState) {
        ss.setFlag('played_event_' + eventId, true);
        if(res.event.if_gate_eval==='ACT4_RESTORE_CHANGAN'&&['history','fantasy'].includes(gameState.campaignRoute)){
          const alternate=gameState.campaignRoute==='fantasy';
          ss.setFlag('if_route_unlocked',alternate);
          ss.setFlag('if_score_met',alternate);
          ss.setFlag('if_score_below_threshold',!alternate);
        }
        gameState.storyState = ss.toPlain();
        const year = res.event.year_ce;
        if (year && year >= (gameState.campaignYear || 0)) {
          gameState.campaignYear = year;
          gameState.campaignMonth = res.event.month_ce || null;
        }
        TSG.CampaignRoute?.reconcile(gameState);
        applyRecruits(gameState, res);
        if (this.relieveGarrison(gameState)) {
          res.dialogue.push({speaker:'旁白',text:'沓中换防，荆益步、弩、骑各部应调补入军中。'});
        }
        if (ss.hasFlag('battle_open_seen_' + eventId)) {
          res.dialogue = res.dialogue.filter((line,i)=>res.event.dialogue_beats?.[i]?.stage !== 'on_battle_open');
        }
        // 死亡事件先结算再演出，保留原话作史录，避免把遗言分派给其他武将。
        res.dialogue = res.dialogue.map(line=>TSG.isSpeakerDeceased?.(line.speaker,gameState)
          ? {speaker:'旁白', text:'史载' + line.speaker + '之言：“' + line.text + '”'}
          : {...line, storyCast:true});
        if (TSG.Save && typeof TSG.Save.save === 'function') {
          TSG.Save.save('auto', gameState);
        }
      }
      return res;
    },

    // Task 005 · 克复长安 IF 线 3 条硬判据（确定性评估）
    evaluateAct4IfGate: function (storyState, input) {
      var ss = ensureStoryState(storyState);
      var src = (input && typeof input === 'object') ? input : {};
      var m = ss.if_metrics || {};
      var courtStability = typeof src.court_stability === 'number'
        ? src.court_stability
        : (typeof m.court_stability === 'number' ? m.court_stability : 0);
      var huangHaoInfluence = typeof src.huang_hao_influence === 'number'
        ? src.huang_hao_influence
        : (typeof m.huang_hao_influence === 'number' ? m.huang_hao_influence : 100);
      var supplyReserveRatio = typeof src.supply_reserve_ratio === 'number'
        ? src.supply_reserve_ratio
        : (typeof m.supply_reserve_ratio === 'number' ? m.supply_reserve_ratio : 0);
      var civiliansSaved = typeof src.civilians_saved === 'boolean'
        ? src.civilians_saved
        : ss.hasFlag('civilians_saved');
      var jiangWeiAliveCheck = typeof src.jiang_wei_alive_check === 'boolean'
        ? src.jiang_wei_alive_check
        : (ss.hasFlag('jiang_wei_alive_check') || (ss.hasFlag('jiang_wei_alive') && !ss.hasFlag('dead_jiang_wei')));
      var liaoHuaAlive = typeof src.liao_hua_alive === 'boolean'
        ? src.liao_hua_alive
        : ss.hasFlag('liao_hua_alive');
      var zhangYiAlive = typeof src.zhang_yi_alive === 'boolean'
        ? src.zhang_yi_alive
        : ss.hasFlag('zhang_yi_alive');

      var c1 = (courtStability >= 70) && (huangHaoInfluence <= 30);
      var c2 = (supplyReserveRatio >= 0.35) && (civiliansSaved === true);
      // 旧档可能同时保留生存与阵亡标记，阵亡优先。
      if (ss.hasFlag('dead_jiang_wei')) jiangWeiAliveCheck = false;
      if (ss.hasFlag('dead_liao_hua')) liaoHuaAlive = false;
      if (ss.hasFlag('dead_zhang_yi')) zhangYiAlive = false;
      var c3 = !!jiangWeiAliveCheck && (liaoHuaAlive === true || zhangYiAlive === true);
      return {
        unlocked: !!(c1 && c2 && c3),
        IF_C1_COURT: c1,
        IF_C2_LOGISTICS: c2,
        IF_C3_VETERANS: c3,
        snapshot: {
          court_stability: courtStability,
          huang_hao_influence: huangHaoInfluence,
          supply_reserve_ratio: supplyReserveRatio,
          civilians_saved: civiliansSaved,
          jiang_wei_alive_check: !!jiangWeiAliveCheck,
          liao_hua_alive: liaoHuaAlive,
          zhang_yi_alive: zhangYiAlive,
        },
      };
    },

    // Task 10.2 · 第 4 幕多结局与彩蛋分支确定性路由（严格互斥）
    resolveAct4EndingRoute: function (storyState, input) {
      var ss = ensureStoryState(storyState);
      var ifGate = this.evaluateAct4IfGate(ss, input);
      var allEndings = [
        'A4_E05A_ENDING_HISTORICAL',
        'A4_E05B_ENDING_IF_CHANGAN',
        'A4_E06A_AFTERMATH_LU_KANG',
        'A4_E06B_AFTERMATH_META_CHEAT',
      ];
      if (!ss.hasFlag('if_gate_check')) {
        return {
          route: 'pending',
          nextEventId: null,
          eligibleEndingIds: [],
          blockedEndingIds: allEndings.slice(),
          ifGate: ifGate,
          metaCheatReady: false,
        };
      }
      var hasHist = ss.hasFlag('end_hist_done');
      var hasIf = ss.hasFlag('end_if_done');
      var hasAfterA = ss.hasFlag('aftermath_a_unlocked');
      var hasLuKang = ss.hasFlag('dead_lu_kang');
      var hasMeta = ss.hasFlag('meta_complete');
      var ifUnlocked = ss.hasFlag('if_route_unlocked');

      if (hasHist && hasIf) {
        return {
          route: 'dual_meta',
          nextEventId: hasMeta ? null : 'A4_E06B_AFTERMATH_META_CHEAT',
          eligibleEndingIds: hasMeta ? [] : ['A4_E06B_AFTERMATH_META_CHEAT'],
          blockedEndingIds: ['A4_E05A_ENDING_HISTORICAL', 'A4_E05B_ENDING_IF_CHANGAN'],
          ifGate: ifGate,
          metaCheatReady: true,
        };
      }
      if (ifUnlocked) {
        return {
          route: 'if_changan',
          nextEventId: hasIf ? null : 'A4_E05B_ENDING_IF_CHANGAN',
          eligibleEndingIds: hasIf ? [] : ['A4_E05B_ENDING_IF_CHANGAN'],
          blockedEndingIds: [
            'A4_E05A_ENDING_HISTORICAL',
            'A4_E06A_AFTERMATH_LU_KANG',
            'A4_E06B_AFTERMATH_META_CHEAT',
          ],
          ifGate: ifGate,
          metaCheatReady: false,
        };
      }
      var histNext = !hasHist
        ? 'A4_E05A_ENDING_HISTORICAL'
        : ((hasAfterA && !hasLuKang) ? 'A4_E06A_AFTERMATH_LU_KANG' : null);
      return {
        route: 'historical',
        nextEventId: histNext,
        eligibleEndingIds: histNext ? [histNext] : [],
        blockedEndingIds: [
          'A4_E05B_ENDING_IF_CHANGAN',
          'A4_E06B_AFTERMATH_META_CHEAT',
        ],
        ifGate: ifGate,
        metaCheatReady: false,
      };
    },

    // Task 10.2 · 跨章节 Flag 追踪器（检视 ACT_1..ACT_4 完成度、缺失前置与状态完整性）
    getCrossChapterFlagTracker: function (storyState) {
      var ss = ensureStoryState(storyState);
      var clearedMap = {
        ACT_1: 'act1_cleared',
        ACT_2: 'act2_cleared',
        ACT_3: 'act3_cleared',
        ACT_4: null,
      };
      var acts = {};
      var all = this.getAllActs();
      for (var i = 0; i < all.length; i++) {
        var entry = all[i];
        var events = getEventsList(entry.data);
        var completedCount = 0;
        var missingFlags = [];
        var seenMiss = {};
        for (var j = 0; j < events.length; j++) {
          var ev = events[j];
          var isDone = (typeof ss.isEventCompleted === 'function' && ss.isEventCompleted(ev.id)) ||
            (Array.isArray(ss.completedEvents) && ss.completedEvents.indexOf(ev.id) >= 0);
          if (isDone) completedCount++;
          var reqs = Array.isArray(ev.requires_flags) ? ev.requires_flags : [];
          for (var r = 0; r < reqs.length; r++) {
            if (!ss.hasFlag(reqs[r]) && !seenMiss[reqs[r]]) {
              seenMiss[reqs[r]] = true;
              missingFlags.push(reqs[r]);
            }
          }
        }
        var cFlag = clearedMap[entry.id] || null;
        var nextEligible = this.getNextEligibleEvents(ss, entry.data).map(function (e) { return e.id; });
        acts[entry.id] = {
          completedCount: completedCount,
          totalCount: events.length,
          clearedFlag: cFlag,
          cleared: cFlag ? ss.hasFlag(cFlag) : (ss.hasFlag('end_hist_done') || ss.hasFlag('end_if_done')),
          nextEligibleIds: nextEligible,
          missingFlags: missingFlags,
        };
      }
      var routeState = this.resolveAct4EndingRoute(ss);
      var integrityErrors = [];
      if (ss.hasFlag('aftermath_a_unlocked') && !ss.hasFlag('end_hist_done')) {
        integrityErrors.push('aftermath_a_unlocked set without end_hist_done');
      }
      if (ss.hasFlag('act4_if_cleared') && !ss.hasFlag('end_if_done')) {
        integrityErrors.push('act4_if_cleared set without end_if_done');
      }
      if (ss.hasFlag('meta_complete') && !(ss.hasFlag('end_hist_done') && ss.hasFlag('end_if_done'))) {
        integrityErrors.push('meta_complete set without both end_hist_done and end_if_done');
      }
      if (ss.hasFlag('if_gate_check') && ss.hasFlag('if_route_unlocked') && ss.hasFlag('end_hist_done') && !ss.hasFlag('end_if_done')) {
        integrityErrors.push('historical ending reached while if_route_unlocked is true');
      }
      return {
        activeActId: this.getActiveActId(ss),
        acts: acts,
        ifGate: routeState.ifGate,
        endings: {
          historicalDone: ss.hasFlag('end_hist_done'),
          ifChanganDone: ss.hasFlag('end_if_done'),
          aftermathADone: ss.hasFlag('aftermath_a_unlocked'),
          aftermathBDone: ss.hasFlag('aftermath_b_unlocked'),
          metaComplete: ss.hasFlag('meta_complete'),
        },
        routeState: routeState,
        integrityErrors: integrityErrors,
      };
    },

    // Task 10.2 · 合并过往周目结局旗标以安全解锁 A4_E06B 彩蛋，不触碰 tsg_fc_cleared_v1
    applyCrossRunEndingRecord: function (storyState, completedRunFlags) {
      var ss = ensureStoryState(storyState);
      var src = (completedRunFlags && typeof completedRunFlags === 'object') ? completedRunFlags : {};
      var allowed = ['end_hist_done', 'end_if_done', 'aftermath_a_unlocked', 'aftermath_b_unlocked', 'act4_if_cleared'];
      for (var i = 0; i < allowed.length; i++) {
        var k = allowed[i];
        if (src[k]) ss.setFlag(k, true);
      }
      return ss;
    },

    validateAct: function (actData, extraDeclaredFlags) {
      var src = actData || TSG.ACT1_EVENTS;
      if (!src || !Array.isArray(src.events)) {
        return { ok: false, errors: ['invalid actData'], warnings: [], pendingPatches: [], checkedCount: 0, checkedFlagLinks: 0 };
      }
      var flagList = [];
      if (Array.isArray(src.declared_flags)) flagList = flagList.concat(src.declared_flags);
      if (Array.isArray(src.external_requires_flags)) flagList = flagList.concat(src.external_requires_flags);
      if (Array.isArray(extraDeclaredFlags)) flagList = flagList.concat(extraDeclaredFlags);

      var epitaphEntries = [];
      for (var i = 0; i < src.events.length; i++) {
        var cards = extractEpitaphCards(src.events[i]);
        for (var j = 0; j < cards.length; j++) {
          epitaphEntries.push(cards[j]);
        }
      }
      if (TSG.DeathProtocolValidator && typeof TSG.DeathProtocolValidator.validate === 'function') {
        return TSG.DeathProtocolValidator.validate(epitaphEntries, flagList);
      }
      return { ok: true, errors: [], warnings: [], pendingPatches: [], checkedCount: epitaphEntries.length, checkedFlagLinks: 0 };
    },

    getEventById: function (eventId, actData) {
      var list = getEventsList(actData);
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === eventId) return list[i];
      }
      return null;
    },

    getNextEligibleEvents: function (storyState, actData) {
      var ss = ensureStoryState(storyState);
      var list = getEventsList(actData);
      var eligible = [];
      for (var i = 0; i < list.length; i++) {
        var evt = list[i];
        if (!evt) continue;
        var sets = Array.isArray(evt.sets_flags) ? evt.sets_flags : [];
        var alreadyCompleted = (typeof ss.isEventCompleted === 'function' && ss.isEventCompleted(evt.id)) ||
          (Array.isArray(ss.completedEvents) && ss.completedEvents.indexOf(evt.id) >= 0);
        var alreadyDone = alreadyCompleted || (sets.length > 0 && sets.every(function (f) { return ss.hasFlag(f); }));
        if (!alreadyDone && meetsRequires(evt, ss)) {
          eligible.push(evt);
        }
      }
      return eligible;
    },

    triggerEvent: function (eventId, storyState, actData, opts) {
      var evt = this.getEventById(eventId, actData);
      if (!evt) {
        return { ok: false, error: 'event_not_found: ' + eventId };
      }
      var ss = ensureStoryState(storyState);
      if (!meetsRequires(evt, ss)) {
        return { ok: false, error: 'requires_flags_unmet: ' + eventId, missing: evt.requires_flags };
      }

      var choiceResult = null;
      if (opts && opts.choiceKey) {
        choiceResult = this.applyEventChoice(evt.id, opts.choiceKey, ss, opts._gameState || null);
      }

      var sets = Array.isArray(evt.sets_flags) ? evt.sets_flags : [];
      for (var i = 0; i < sets.length; i++) {
        ss.setFlag(sets[i], true);
      }
      if (typeof ss.markEventCompleted === 'function') {
        ss.markEventCompleted(evt.id);
      } else {
        if (!Array.isArray(ss.completedEvents)) ss.completedEvents = [];
        if (ss.completedEvents.indexOf(evt.id) < 0) ss.completedEvents.push(evt.id);
      }

      var cards = extractEpitaphCards(evt);
      for (var ci = 0; ci < cards.length; ci++) {
        ss.unlockEpitaph(cards[ci]);
        if (cards[ci].gallery_flag) ss.setFlag(cards[ci].gallery_flag, true);
      }
      var epitaphUnlocked = cards.length > 0 ? cards[0] : null;
      syncCanonicalDeceasedFlags(ss);

      var ifGateResult = null;
      if (evt.if_gate_eval === 'ACT4_RESTORE_CHANGAN') {
        ifGateResult = this.evaluateAct4IfGate(ss);
        ss.setFlag('if_route_unlocked', ifGateResult.unlocked);
        ss.setFlag('if_score_met', ifGateResult.unlocked);
        ss.setFlag('if_score_below_threshold', !ifGateResult.unlocked);
      }

      return {
        ok: true,
        event: evt,
        stage: evt.stage,
        stageIndex: STAGES.indexOf(evt.stage),
        sets_flags: sets.slice(),
        recruits: Array.isArray(evt.recruits) ? evt.recruits.slice() : [],
        dialogue: Array.isArray(evt.dialogue) ? evt.dialogue.slice() : [],
        epitaph_card: epitaphUnlocked,
        epitaph_cards: cards,
        epitaph_status: evt.epitaph_status || (epitaphUnlocked && epitaphUnlocked.epitaph_status) || null,
        if_gate_result: ifGateResult,
        choice_result: choiceResult,
        city_id: evt.city_id || null,
        mechanic_tag: evt.mechanic_tag || null,
        slice_id: evt.slice_id || null,
        wuchao_mode: evt.wuchao_mode || null,
        storyState: ss,
      };
    },

    // 运行指定幕（或全链）顺序验证流水线（Cutscene -> PreBattleDialogue -> BattleSlice -> Settlement -> EpitaphCard）
    createRunner: function (storyState, actData) {
      var ss = ensureStoryState(storyState);
      var events = getEventsList(actData);
      var activeEpitaph = null;
      var activeEpitaphQueue = [];
      return {
        storyState: ss,
        activeEpitaph: activeEpitaph,
        activeEpitaphQueue: activeEpitaphQueue,
        visitedStages: [],
        completedEvents: [],
        stepNext: function () {
          var nextList = TSG.StoryFlow.getNextEligibleEvents(ss, actData);
          if (nextList.length === 0) return { ok: false, done: true };
          var res = TSG.StoryFlow.triggerEvent(nextList[0].id, ss, actData);
          if (res.ok) {
            this.completedEvents.push(res.event.id);
            if (this.visitedStages[this.visitedStages.length - 1] !== res.stage) {
              this.visitedStages.push(res.stage);
            }
            if (res.epitaph_cards && res.epitaph_cards.length > 0) {
              this.activeEpitaphQueue = res.epitaph_cards.slice();
              this.activeEpitaph = res.epitaph_cards[0];
            } else if (res.epitaph_card) {
              this.activeEpitaphQueue = [res.epitaph_card];
              this.activeEpitaph = res.epitaph_card;
            }
          }
          return res;
        },
        dismissEpitaph: function () {
          if (this.activeEpitaphQueue && this.activeEpitaphQueue.length > 1) {
            this.activeEpitaphQueue.shift();
            this.activeEpitaph = this.activeEpitaphQueue[0];
          } else {
            this.activeEpitaphQueue = [];
            this.activeEpitaph = null;
          }
        },
        totalCount: function () {
          return events.length;
        },
      };
    },

    // 黑底白字挽歌卡（自适应 960x640 桌面与 390x844 / 375x667 移动端安全区，多行自动换行，空闲态绝不阻断）
    renderEpitaphCard: function (ctx, W, H, card, opts) {
      if (!ctx || !card) {
        this.lastEpitaphLayout = null;
        return false;
      }
      opts = opts || {};
      var sa = opts.safeArea || {};
      var isNarrow = W <= 520;
      var safeTop = typeof sa.top === 'number' ? sa.top : (isNarrow ? 44 : 24);
      var safeBottom = typeof sa.bottom === 'number' ? sa.bottom : (isNarrow ? 34 : 24);
      var safeLeft = typeof sa.left === 'number' ? sa.left : (isNarrow ? 16 : 32);
      var safeRight = typeof sa.right === 'number' ? sa.right : (isNarrow ? 16 : 32);

      var boxX = Math.round(safeLeft + (isNarrow ? 8 : 32));
      var boxY = Math.round(safeTop + (isNarrow ? 12 : 24));
      var boxW = Math.max(180, Math.round(W - safeLeft - safeRight - (isNarrow ? 16 : 64)));
      var boxH = Math.max(220, Math.round(H - safeTop - safeBottom - (isNarrow ? 24 : 48)));
      var innerPadX = isNarrow ? 18 : 48;
      var innerW = Math.max(120, boxW - innerPadX * 2);
      var cx = Math.round(boxX + boxW * 0.5);

      var eraSize = isNarrow ? 12 : 14;
      var nameSize = isNarrow ? 24 : 32;
      var preSize = isNarrow ? 13 : 16;
      var farSize = isNarrow ? 14 : 18;
      var epiSize = isNarrow ? 15 : 20;
      var hintSize = isNarrow ? 11 : 12;

      var preLines = wrapLines(card.premonition || '', Math.floor(innerW / preSize));
      var farLines = wrapLines(card.farewell || '', Math.floor(innerW / farSize));
      var epiRaw = card.epitaph ? ('「' + card.epitaph + '」') : '';
      var epiLines = wrapLines(epiRaw, Math.floor(innerW / epiSize));
      var isPending = !!(card.patch_pending_epitaph || card.epitaph_status === 'patch_pending_epitaph');

      ctx.save();
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1.5;
      for(let x=boxX+8;x<boxX+boxW-24;x+=28){
        ctx.fillStyle='rgba(200,162,82,.045)';ctx.fillRect(x,boxY+5,24,boxH-10);
        ctx.fillStyle='#c8a25212';ctx.fillRect(x+1,boxY+5,1,boxH-10);
        for(const y of [boxY+17,boxY+boxH-17]){
          ctx.fillStyle='#614b2a';ctx.fillRect(x,y,26,1);
          ctx.fillStyle='#ab884b';ctx.fillRect(x+10,y-2,4,5);
        }
      }
      TSG.Renderer?.drawGoldFrame?.(ctx,boxX,boxY,boxW,boxH);
      ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1);

      var ren = TSG.Renderer;
      var drawn = [];
      var drawT = function (text, x, y, color, size, align, bold) {
        drawn.push({ text: String(text), x: Math.round(x), y: Math.round(y), size: size, color: color });
        if (ren && typeof ren.drawText === 'function') {
          ren.drawText(ctx, text, x, y, color, size, align || 'center', !!bold);
        } else if (ctx.fillText) {
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
        }
      };

      // 挽歌只在现场播放时起落，静态史录和布局巡检保持原样。
      if(opts.elapsed!=null&&!isNarrow&&ren?.drawPortrait&&TSG.Staging){
        const hero=TSG.Assets?.resolveSpeaker?.(card.name);
        if(hero)TSG.Staging.portrait(ctx,ren,hero,boxX+32,boxY+36,86,'哀',opts.elapsed);
        const p=TSG.Game?.state?.journey?.still?1:Math.min(1,opts.elapsed/.85);
        ctx.fillStyle='#ae905e';ctx.fillRect(cx-100*p,boxY+29,200*p,1);
        ctx.globalAlpha=.45+.55*p;
      }
      var curY = boxY + (isNarrow ? 34 : 52);
      if (card.era) {
        drawT(card.era, cx, curY, '#c6a568', eraSize, 'center', true);
        curY += eraSize + (isNarrow ? 14 : 20);
      }
      drawT(card.name || '无名将士', cx, curY, '#E6DEC8', nameSize, 'center', true);
      curY += nameSize + (isNarrow ? 10 : 14);
      if (isPending) {
        drawT('[待补铭文]', cx, curY, '#C8A252', eraSize, 'center', false);
        curY += eraSize + (isNarrow ? 14 : 20);
      } else {
        curY += isNarrow ? 16 : 26;
      }

      var maxContentY = boxY + boxH - (hintSize + 36);
      var preStep = preSize + 9;
      for (var i = 0; i < preLines.length && curY <= maxContentY; i++) {
        drawT(preLines[i], cx, curY, '#C9BFAA', preSize, 'center', false);
        curY += preStep;
      }
      curY += isNarrow ? 12 : 18;
      var farStep = farSize + 10;
      for (var j = 0; j < farLines.length && curY <= maxContentY; j++) {
        drawT(farLines[j], cx, curY, '#E6DEC8', farSize, 'center', false);
        curY += farStep;
      }
      curY += isNarrow ? 14 : 22;
      var epiStep = epiSize + 12;
      for (var k = 0; k < epiLines.length && curY <= maxContentY; k++) {
        drawT(epiLines[k], cx, curY, '#C8A252', epiSize, 'center', true);
        curY += epiStep;
      }

      var hintY = boxY + boxH - (isNarrow ? 24 : 34);
      drawT('点击 / 按任意键收起铭文', cx, hintY, '#8C6D32', hintSize, 'center', false);
      ctx.restore();

      this.lastEpitaphLayout = {
        viewport: { W: W, H: H },
        safeArea: { top: safeTop, bottom: safeBottom, left: safeLeft, right: safeRight },
        box: { x: boxX, y: boxY, w: boxW, h: boxH },
        isPendingPatch: isPending,
        linesDrawn: drawn,
        maxYUsed: Math.max(curY, hintY),
        withinSafeArea: (
          boxX >= safeLeft &&
          boxY >= safeTop &&
          (boxX + boxW) <= (W - safeRight) &&
          (boxY + boxH) <= (H - safeBottom) &&
          hintY <= (H - safeBottom)
        ),
      };
      return true;
    },
  };
})();
