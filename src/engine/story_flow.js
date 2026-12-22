(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 002 · ACT_1 场景流编排器（Cutscene -> PreBattleDialogue -> BattleSlice -> Settlement -> EpitaphCard）
  // 零依赖原生 JS IIFE，兼容 file:// 与无头模拟器，空闲绝不阻断交互
  // ══════════════════════════════════════════════════════════════

  var STAGES = ['Cutscene', 'PreBattleDialogue', 'BattleSlice', 'Settlement', 'EpitaphCard'];

  function getEventsList(actData) {
    var src = actData || TSG.ACT1_EVENTS;
    return (src && Array.isArray(src.events)) ? src.events : [];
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

  function meetsRequires(evt, ss) {
    var reqs = Array.isArray(evt.requires_flags) ? evt.requires_flags : [];
    for (var i = 0; i < reqs.length; i++) {
      if (!ss.hasFlag(reqs[i])) return false;
    }
    return true;
  }

  TSG.StoryFlow = {
    STAGES: STAGES,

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
        var alreadyDone = sets.length > 0 && sets.every(function (f) { return ss.hasFlag(f); });
        if (!alreadyDone && meetsRequires(evt, ss)) {
          eligible.push(evt);
        }
      }
      return eligible;
    },

    triggerEvent: function (eventId, storyState, actData) {
      var evt = this.getEventById(eventId, actData);
      if (!evt) {
        return { ok: false, error: 'event_not_found: ' + eventId };
      }
      var ss = ensureStoryState(storyState);
      if (!meetsRequires(evt, ss)) {
        return { ok: false, error: 'requires_flags_unmet: ' + eventId, missing: evt.requires_flags };
      }

      var sets = Array.isArray(evt.sets_flags) ? evt.sets_flags : [];
      for (var i = 0; i < sets.length; i++) {
        ss.setFlag(sets[i], true);
      }

      var epitaphUnlocked = null;
      if (evt.epitaph_card && evt.epitaph_card.style === 'black_screen_white_text') {
        ss.unlockEpitaph(evt.epitaph_card);
        epitaphUnlocked = evt.epitaph_card;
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
        slice_id: evt.slice_id || null,
        wuchao_mode: evt.wuchao_mode || null,
        storyState: ss,
      };
    },

    // 运行完整 ACT_1 顺序验证流水线（Cutscene -> PreBattleDialogue -> BattleSlice -> Settlement -> EpitaphCard）
    createRunner: function (storyState, actData) {
      var ss = ensureStoryState(storyState);
      var events = getEventsList(actData);
      var activeEpitaph = null;
      return {
        storyState: ss,
        activeEpitaph: activeEpitaph,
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
            if (res.epitaph_card) this.activeEpitaph = res.epitaph_card;
          }
          return res;
        },
        dismissEpitaph: function () {
          this.activeEpitaph = null;
        },
        totalCount: function () {
          return events.length;
        },
      };
    },

    // 黑底白字挽歌卡（仅在 card 存在时绘制，空闲态直接 return，绝不阻断点击）
    renderEpitaphCard: function (ctx, W, H, card) {
      if (!ctx || !card) return false;
      ctx.save();
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(64.5, 56.5, W - 129, H - 113);

      var ren = TSG.Renderer;
      var drawT = function (text, x, y, color, size, align, bold) {
        if (ren && typeof ren.drawText === 'function') {
          ren.drawText(ctx, text, x, y, color, size, align || 'center', !!bold);
        } else if (ctx.fillText) {
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
        }
      };

      drawT(card.era || '', W / 2, 128, '#8C6D32', 14, 'center', true);
      drawT(card.name || '无名将士', W / 2, 168, '#E6DEC8', 32, 'center', true);
      drawT(card.premonition || '', W / 2, 260, '#C9BFAA', 16, 'center', false);
      drawT(card.farewell || '', W / 2, 312, '#E6DEC8', 18, 'center', false);
      drawT('「' + (card.epitaph || '') + '」', W / 2, 392, '#C8A252', 20, 'center', true);
      drawT('点击 / 按任意键收起铭文', W / 2, H - 96, '#8C6D32', 12, 'center', false);
      ctx.restore();
      return true;
    },
  };
})();
