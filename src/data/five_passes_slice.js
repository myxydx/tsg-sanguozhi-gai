(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 001 · A1_E06_FIVE_PASSES_SLICE（千里走单骑最小可运行切片）
  // basis: 'romance'（明确演义取材标签）
  // wuchao: cutscene_only（严格不可操作，仅过场收束）
  // ══════════════════════════════════════════════════════════════

  var SLICE_ID = 'A1_E06_FIVE_PASSES_SLICE';
  var BASIS = 'romance';

  var PASS_DEFS = [
    {
      id: 'dongling',
      name: '东岭关',
      wardenId: 'kongxiu',
      wardenName: '孔秀',
      hp: 36,
      maxHp: 36,
      atk: 14,
      carriageThreat: 8,
      debtDelta: -15,
      flag: 'pass_dongling_cleared',
      basis: 'romance',
    },
    {
      id: 'luoyang',
      name: '洛阳关',
      wardenId: 'hanfu',
      wardenName: '韩福·孟坦',
      hp: 40,
      maxHp: 40,
      atk: 16,
      carriageThreat: 10,
      debtDelta: -15,
      flag: 'pass_luoyang_cleared',
      basis: 'romance',
    },
    {
      id: 'sishui',
      name: '汜水关',
      wardenId: 'bianxi',
      wardenName: '卞喜',
      hp: 42,
      maxHp: 42,
      atk: 17,
      carriageThreat: 10,
      debtDelta: -20,
      flag: 'pass_sishui_cleared',
      basis: 'romance',
    },
    {
      id: 'xingyang',
      name: '荥阳城',
      wardenId: 'wangzhi',
      wardenName: '王植',
      hp: 42,
      maxHp: 42,
      atk: 18,
      carriageThreat: 12,
      debtDelta: -20,
      flag: 'pass_xingyang_cleared',
      basis: 'romance',
    },
    {
      id: 'huanghe',
      name: '黄河渡口',
      wardenId: 'qinqi',
      wardenName: '秦琪',
      hp: 40,
      maxHp: 40,
      atk: 19,
      carriageThreat: 12,
      debtDelta: -30,
      flag: 'pass_huanghe_cleared',
      basis: 'romance',
    },
  ];

  var DECLARED_FLAGS = [
    'pass_dongling_cleared',
    'pass_luoyang_cleared',
    'pass_sishui_cleared',
    'pass_xingyang_cleared',
    'pass_huanghe_cleared',
    'a1_e06_five_passes_cleared',
    'a1_e06_five_passes_failed',
    'a1_e06_wuchao_seen',
  ];

  var DEATH_PROTOCOLS = [
    {
      id: 'guanyu_escort_fallen',
      generalId: 'guanyu',
      name: '关羽',
      era: '建安五年',
      basis: 'romance',
      premonition: '关塞五重无文书，孤骑护车渡大河，刀未锈而马已疲。',
      farewell: '兄长在北，不敢以死失信。若二位嫂夫人能安抵冀州，此身虽折亦无悔。',
      epitaph: '挂印封金辞曹去，千里孤骑折五关。',
      requiresFlags: [],
      setsFlags: ['a1_e06_five_passes_failed'],
      flagLinks: ['a1_e06_five_passes_failed'],
    },
    {
      id: 'dongling_kongxiu',
      generalId: 'kongxiu',
      name: '孔秀',
      era: '建安五年',
      basis: 'romance',
      premonition: '无丞相文书而放行，他日谁保东岭关守将性命。',
      farewell: '职守所在，岂敢私放。',
      epitaph: '奉法守关阻赤兔，一刀寂然留名东岭。',
      requiresFlags: [],
      setsFlags: ['pass_dongling_cleared'],
      flagLinks: ['pass_dongling_cleared'],
    },
    {
      id: 'huanghe_qinqi',
      generalId: 'qinqi',
      name: '秦琪',
      era: '建安五年',
      basis: 'romance',
      premonition: '渡口北风骤紧，来骑单刀直取渡船。',
      farewell: '蔡阳外甥在此，休想强渡。',
      epitaph: '渡口截舟逢义勇，黄河岸畔止兵锋。',
      requiresFlags: ['pass_xingyang_cleared'],
      setsFlags: ['pass_huanghe_cleared'],
      flagLinks: ['pass_xingyang_cleared', 'pass_huanghe_cleared'],
    },
  ];

  var WUCHAO_EVENT = {
    id: 'a1_e06_wuchao_cutscene',
    title: '乌巢火起',
    mode: 'cutscene_only',
    playable: false,
    basis: 'history',
    lines: [
      '关羽渡河未久，官渡方向夜色骤赤。',
      '曹操率精骑夜袭乌巢，火焚袁军粮秣。',
      '此役火起乌巢、粮尽官渡，天下大势遂定于北方。',
    ],
  };

  function clonePasses() {
    var out = [];
    for (var i = 0; i < PASS_DEFS.length; i++) {
      var p = PASS_DEFS[i];
      out.push({
        id: p.id,
        name: p.name,
        wardenId: p.wardenId,
        wardenName: p.wardenName,
        hp: p.hp,
        maxHp: p.maxHp,
        atk: p.atk,
        carriageThreat: p.carriageThreat,
        debtDelta: p.debtDelta,
        flag: p.flag,
        basis: p.basis,
        cleared: false,
      });
    }
    return out;
  }

  function ensureStoryState(raw) {
    if (TSG.StoryState && typeof TSG.StoryState.normalize === 'function') {
      return TSG.StoryState.normalize(raw);
    }
    var fallback = raw || { flags: {}, if_metrics: { loyalty: 0, mercy: 0, renown: 0, hubris: 0 }, epitaph_gallery: [], debt_to_cao: 100 };
    return fallback;
  }

  function finalizeLoss(run, reason) {
    run.status = 'lost';
    var dp = DEATH_PROTOCOLS[0];
    if (run.storyState && run.storyState.setFlag) {
      run.storyState.setFlag('a1_e06_five_passes_failed', true);
      run.storyState.unlockEpitaph({
        id: dp.id,
        generalId: dp.generalId,
        name: dp.name,
        era: dp.era,
        premonition: dp.premonition,
        farewell: dp.farewell,
        epitaph: dp.epitaph,
        basis: dp.basis,
        unlockedAt: run.turn,
      });
    }
    run.log.push('[败阵] ' + reason + ' · 触发 death_protocol: ' + dp.id);
    return { ok: true, status: 'lost', event: 'loss', reason: reason, deathProtocol: dp };
  }

  TSG.FivePassesSlice = {
    SLICE_ID: SLICE_ID,
    BASIS: BASIS,
    PASS_DEFS: PASS_DEFS,
    DECLARED_FLAGS: DECLARED_FLAGS,
    DEATH_PROTOCOLS: DEATH_PROTOCOLS,
    WUCHAO_EVENT: WUCHAO_EVENT,

    validateSchema: function () {
      if (!TSG.DeathProtocolValidator || typeof TSG.DeathProtocolValidator.validate !== 'function') {
        return { ok: false, errors: ['TSG.DeathProtocolValidator missing'], checkedCount: 0, checkedFlagLinks: 0 };
      }
      return TSG.DeathProtocolValidator.validate(DEATH_PROTOCOLS, DECLARED_FLAGS);
    },

    createRun: function (opts) {
      opts = opts || {};
      var ss = ensureStoryState(opts.storyState || { debt_to_cao: 100, if_metrics: { loyalty: 10, mercy: 0, renown: 0, hubris: 0 } });
      return {
        sliceId: SLICE_ID,
        basis: BASIS,
        turn: 0,
        status: 'active', // 'active' | 'won' | 'lost'
        pos: 0,
        extractPos: PASS_DEFS.length,
        guanYu: {
          id: 'guanyu',
          name: '关羽',
          hp: typeof opts.guanYuHp === 'number' ? opts.guanYuHp : 120,
          maxHp: 120,
          atk: typeof opts.guanYuAtk === 'number' ? opts.guanYuAtk : 44,
        },
        carriage: {
          name: '车驾',
          hp: typeof opts.carriageHp === 'number' ? opts.carriageHp : 80,
          maxHp: 80,
        },
        passes: clonePasses(),
        storyState: ss,
        wuchaoCutscene: null,
        log: ['[启程] ' + SLICE_ID + '（取材：' + BASIS + '）关羽护车辞曹北上。'],
      };
    },

    step: function (run, action, opts) {
      if (!run || run.status !== 'active') {
        return { ok: false, status: run ? run.status : 'invalid', event: 'inactive' };
      }
      opts = opts || {};
      run.turn += 1;

      var curPass = (run.pos >= 0 && run.pos < run.passes.length) ? run.passes[run.pos] : null;
      var evt = 'noop';

      if (action === 'cleave') {
        if (!curPass || curPass.cleared) {
          run.log.push('T' + run.turn + '：当前关口已清，可推进护送（escort_move）。');
          evt = 'no_target';
        } else {
          var dmg = typeof opts.cleaveDmg === 'number' ? opts.cleaveDmg : run.guanYu.atk;
          curPass.hp = Math.max(0, curPass.hp - dmg);
          if (curPass.hp <= 0) {
            curPass.cleared = true;
            if (run.storyState && run.storyState.setFlag) {
              run.storyState.setFlag(curPass.flag, true);
              run.storyState.adjustDebtToCao(curPass.debtDelta);
              run.storyState.addMetric('renown', 5);
              run.storyState.addMetric('loyalty', 3);
            }
            run.log.push('T' + run.turn + '：关羽斩「' + curPass.wardenName + '」，破「' + curPass.name + '」。');
            evt = 'pass_cleared';
          } else {
            var eDmg = typeof opts.forceEnemyDmg === 'number' ? opts.forceEnemyDmg : curPass.atk;
            var cDmg = typeof opts.forceCarriageDmg === 'number' ? opts.forceCarriageDmg : Math.floor(curPass.carriageThreat * 0.6);
            run.guanYu.hp = Math.max(0, run.guanYu.hp - eDmg);
            run.carriage.hp = Math.max(0, run.carriage.hp - cDmg);
            run.log.push('T' + run.turn + '：关羽劈砍「' + curPass.wardenName + '」(-' + dmg + ')，受反击(-' + eDmg + '，车驾-' + cDmg + ')。');
            evt = 'cleave_exchange';
          }
        }
      } else if (action === 'escort_move') {
        if (curPass && !curPass.cleared) {
          var ambushDmg = typeof opts.forceEnemyDmg === 'number' ? opts.forceEnemyDmg : Math.max(4, Math.floor(curPass.atk * 0.65));
          var cartHit = typeof opts.forceCarriageDmg === 'number' ? opts.forceCarriageDmg : curPass.carriageThreat;
          run.guanYu.hp = Math.max(0, run.guanYu.hp - ambushDmg);
          run.carriage.hp = Math.max(0, run.carriage.hp - cartHit);
          run.log.push('T' + run.turn + '：「' + curPass.name + '」未破，强行护车遇伏（关羽-' + ambushDmg + '，车驾-' + cartHit + '）。');
          evt = 'ambush';
        } else {
          if (run.pos < run.extractPos) {
            run.pos += 1;
            var roadDmg = typeof opts.forceEnemyDmg === 'number' ? opts.forceEnemyDmg : 0;
            var roadCart = typeof opts.forceCarriageDmg === 'number' ? opts.forceCarriageDmg : 0;
            if (roadDmg > 0) run.guanYu.hp = Math.max(0, run.guanYu.hp - roadDmg);
            if (roadCart > 0) run.carriage.hp = Math.max(0, run.carriage.hp - roadCart);
            run.log.push('T' + run.turn + '：护送车驾前进至节点 ' + run.pos + '/' + run.extractPos + '。');
            evt = (run.pos >= run.extractPos) ? 'extract_ready' : 'moved';
          } else {
            evt = 'extract_ready';
          }
        }
      } else if (action === 'extract_zone') {
        if (run.pos >= run.extractPos && run.guanYu.hp > 0 && run.carriage.hp > 0) {
          run.status = 'won';
          run.wuchaoCutscene = {
            id: WUCHAO_EVENT.id,
            title: WUCHAO_EVENT.title,
            mode: WUCHAO_EVENT.mode,
            playable: false,
            basis: WUCHAO_EVENT.basis,
            lines: WUCHAO_EVENT.lines.slice(),
          };
          if (run.storyState && run.storyState.setFlag) {
            run.storyState.setFlag('a1_e06_five_passes_cleared', true);
            run.storyState.setFlag('a1_e06_wuchao_seen', true);
            run.storyState.addMetric('mercy', 4);
          }
          run.log.push('T' + run.turn + '：车驾抵黄河渡口安然撤离！触发「乌巢火起」纯过场（cutscene_only）。');
          return {
            ok: true,
            status: 'won',
            event: 'extracted',
            wuchaoCutscene: run.wuchaoCutscene,
          };
        }
        run.log.push('T' + run.turn + '：尚未抵达撤离点（当前 ' + run.pos + '/' + run.extractPos + '）。');
        return { ok: false, status: run.status, event: 'extract_not_ready' };
      } else {
        return { ok: false, status: run.status, event: 'unknown_action' };
      }

      if (run.guanYu.hp <= 0) return finalizeLoss(run, '关羽力竭坠马');
      if (run.carriage.hp <= 0) return finalizeLoss(run, '护送车驾折损');

      return { ok: true, status: run.status, event: evt };
    },

    serializeRun: function (run) {
      if (!run || typeof run !== 'object') return '{}';
      var ssPlain = (run.storyState && typeof run.storyState.toPlain === 'function')
        ? run.storyState.toPlain()
        : (TSG.StoryState ? TSG.StoryState.normalize(run.storyState).toPlain() : run.storyState);
      return JSON.stringify({
        sliceId: run.sliceId || SLICE_ID,
        basis: run.basis || BASIS,
        turn: run.turn || 0,
        status: run.status || 'active',
        pos: run.pos || 0,
        extractPos: run.extractPos || PASS_DEFS.length,
        guanYu: Object.assign({}, run.guanYu),
        carriage: Object.assign({}, run.carriage),
        passes: Array.isArray(run.passes) ? run.passes.map(function (p) { return Object.assign({}, p); }) : clonePasses(),
        storyState: ssPlain,
        wuchaoCutscene: run.wuchaoCutscene ? Object.assign({}, run.wuchaoCutscene, { lines: (run.wuchaoCutscene.lines || []).slice() }) : null,
        log: Array.isArray(run.log) ? run.log.slice() : [],
      });
    },

    deserializeRun: function (input) {
      var parsed = null;
      if (typeof input === 'string') {
        parsed = JSON.parse(input);
      } else if (input && typeof input === 'object') {
        parsed = input;
      }
      if (!parsed || typeof parsed !== 'object') return this.createRun();
      return {
        sliceId: parsed.sliceId || SLICE_ID,
        basis: parsed.basis || BASIS,
        turn: typeof parsed.turn === 'number' ? parsed.turn : 0,
        status: parsed.status || 'active',
        pos: typeof parsed.pos === 'number' ? parsed.pos : 0,
        extractPos: typeof parsed.extractPos === 'number' ? parsed.extractPos : PASS_DEFS.length,
        guanYu: Object.assign({ id: 'guanyu', name: '关羽', hp: 120, maxHp: 120, atk: 44 }, parsed.guanYu || {}),
        carriage: Object.assign({ name: '车驾', hp: 80, maxHp: 80 }, parsed.carriage || {}),
        passes: Array.isArray(parsed.passes) && parsed.passes.length === PASS_DEFS.length
          ? parsed.passes.map(function (p) { return Object.assign({}, p); })
          : clonePasses(),
        storyState: ensureStoryState(parsed.storyState),
        wuchaoCutscene: parsed.wuchaoCutscene ? Object.assign({}, parsed.wuchaoCutscene, { lines: (parsed.wuchaoCutscene.lines || []).slice() }) : null,
        log: Array.isArray(parsed.log) ? parsed.log.slice() : [],
      };
    },
  };
})();
