(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Epic E12 · 统一叙事导演层 TSG.Director（合并多套过场/对话公共管线）
  // 统一负责：已故/归隐发言清洗、对白期间 BGM 自动压低、打字机节拍音与跳过防穿透
  // ══════════════════════════════════════════════════════════════
  var activeCount = 0;

  TSG.Director = {
    prepareLines: function (lines, state) {
      if (!Array.isArray(lines) || lines.length === 0) return [];
      var cleaned = (TSG.sanitizeDialogLines && state)
        ? TSG.sanitizeDialogLines(lines, state)
        : lines.slice();
      return cleaned.map(function (ln) {
        if (typeof ln === 'string') return { speaker: '旁白', text: ln };
        return {
          speaker: (ln && ln.speaker) || '旁白',
          text: (ln && ln.text) || '',
          portraitId: (ln && ln.portraitId) || null,
          roleLabel: ln?.roleLabel || '',
        };
      });
    },

    beginDialogue: function (tag) {
      activeCount++;
      if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(0.75);
      if (TSG.FocusStack && tag) TSG.FocusStack.push('dlg_' + tag);
    },

    endDialogue: function (tag) {
      activeCount = Math.max(0, activeCount - 1);
      if (TSG.FocusStack && tag) TSG.FocusStack.remove('dlg_' + tag);
      if (activeCount === 0 && TSG.Audio && TSG.Audio.setDucking) {
        TSG.Audio.setDucking(1.0);
      }
    },

    reset: function () {
      activeCount = 0;
      if (TSG.FocusStack && typeof TSG.FocusStack.clear === 'function') TSG.FocusStack.clear();
      if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(1.0);
    },

    tickTypewriterSfx: function (charIdx, ch) {
      if (!TSG.Audio || !TSG.Audio.playSFX) return;
      if (charIdx > 0 && charIdx % 4 === 0 && !/[，。！？、；：…—\s]/.test(ch || '')) {
        TSG.Audio.playSFX('type');
      }
    },

    isActive: function () {
      return activeCount > 0;
    },
  };

  // Epic E7 · 声明式 6 态精灵动作状态机配置表（兼容现有 2 帧表与未来 6 帧扩展表）
  TSG.SPRITE_ANIM_STATES = {
    idle:    { frame: 0, dur: 0.60, offX: 0,  offY: 0,  tint: null },
    advance: { frame: 0, dur: 0.14, offX: 12, offY: -2, tint: null },
    attack:  { frame: 1, dur: 0.18, offX: 22, offY: 0,  tint: null },
    cast:    { frame: 1, dur: 0.28, offX: 4,  offY: -3, tint: '#D8B36A' },
    hurt:    { frame: 0, dur: 0.22, offX: -8, offY: 1,  tint: '#B83B2A' },
    ko:      { frame: 0, dur: 0.40, offX: -6, offY: 6,  tint: '#4A4338' },
  };

  // #37 · 战斗与营帐台词防重复池（记录近期使用，低频佳句不连刷）
  var recentVoiceMap = {};
  TSG.VoicePool = {
    pick: function (heroId, kind) {
      if (!heroId || !TSG.HERO_VOICE_LINES || !TSG.HERO_VOICE_LINES[heroId]) return '';
      var line = TSG.HERO_VOICE_LINES[heroId][kind];
      if (!line) return '';
      var key = heroId + ':' + kind;
      var now = Date.now();
      if (recentVoiceMap[key] && (now - recentVoiceMap[key]) < 12000) return '';
      recentVoiceMap[key] = now;
      return line;
    },
    reset: function () { recentVoiceMap = {}; },
  };
})();
