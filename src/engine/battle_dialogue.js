(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Luxury #5 · 从 battle.js 物理拆解的战前过场与开场对白模块（battle_dialogue.js）
  // 零依赖原生 JS IIFE · 100% file:// 兼容
  // ══════════════════════════════════════════════════════════════
  TSG.BattleDialogue = {
    startPrelude: function (battle, beats, meta) {
      if (!Array.isArray(beats) || beats.length === 0) return false;
      battle.preludeQueue = beats.slice();
      battle.preludeIdx = 0;
      battle.preludeTimer = 0;
      battle.preludeMeta = meta || {};
      var first = battle.preludeQueue[0];
      if (first && first.shake) battle.triggerShake(first.shake, 0.25);
      if (first && first.action === 'slash' && TSG.Audio) TSG.Audio.playSFX('hit_blade');
      battle.phase = 'prelude';
      return true;
    },

    advancePrelude: function (battle) {
      if (battle.phase !== 'prelude') return false;
      battle.preludeIdx++;
      battle.preludeTimer = 0;
      if (battle.preludeIdx >= battle.preludeQueue.length) {
        var meta = battle.preludeMeta;
        battle.preludeQueue = [];
        battle.preludeIdx = 0;
        battle.preludeMeta = null;
        if (meta && Array.isArray(meta.afterOpenDialogue) && meta.afterOpenDialogue.length > 0) {
          battle.startOpenDialogue(meta.afterOpenDialogue, meta.afterOpenMeta || null);
        } else {
          battle.phase = battle.msgQueue.length > 0 ? 'message' : 'command';
        }
        return false;
      }
      var cur = battle.preludeQueue[battle.preludeIdx];
      if (cur && cur.shake) battle.triggerShake(cur.shake, 0.26);
      if (cur && cur.action === 'slash' && TSG.Audio) TSG.Audio.playSFX('hit_blade');
      return true;
    },

    startOpenDialogue: function (battle, beats, meta) {
      if (!Array.isArray(beats) || beats.length === 0) return false;
      var inBranch = !!(TSG.Branch && typeof TSG.Branch.isActive === 'function' && TSG.Branch.isActive());
      var srcBeats = (!battle.subBoss && !inBranch && TSG.sanitizeDialogLines && battle.state)
        ? TSG.sanitizeDialogLines(beats, battle.state, battle.enemies)
        : beats;
      battle.openDialogueQueue = srcBeats.map(function (b) {
        return {
          speaker: (b && b.speaker) || '旁白',
          text: (b && b.text) || '',
          portraitId: (b && b.portraitId) || null,
          stage: (b && b.stage) || 'on_battle_open',
        };
      });
      battle.openDialogueIdx = 0;
      battle.openDialogueMeta = meta || null;
      battle._battleSceneRenderedBeforeOpenDialogue = false;
      if (meta && meta.rivalId && battle.state) {
        battle.state.triggeredRivalDialogues = (battle.state.triggeredRivalDialogues && typeof battle.state.triggeredRivalDialogues === 'object')
          ? battle.state.triggeredRivalDialogues : {};
        battle.state.triggeredRivalDialogues[meta.rivalId] = true;
      }
      battle.phase = 'openDialogue';
      if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(0.75);
      if (!battle.openDialogueQueue.length) battle.advanceOpenDialogue();
      return true;
    },

    advanceOpenDialogue: function (battle) {
      if (TSG.Camp) TSG.Camp.read();
      if (battle.phase !== 'openDialogue') return false;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('ui_confirm');
      battle.openDialogueIdx++;
      if (battle.openDialogueIdx >= battle.openDialogueQueue.length) {
        var meta = battle.openDialogueMeta;
        battle.openDialogueQueue = [];
        battle.openDialogueIdx = 0;
        battle.openDialogueMeta = null;
        if (meta && meta.seenFlagKey && battle.state && TSG.StoryState && TSG.StoryState.normalize) {
          var ss = TSG.StoryState.normalize(battle.state.storyState);
          ss.setFlag(meta.seenFlagKey, true);
          battle.state.storyState = ss.toPlain();
        }
        if (meta && meta.rivalId && battle.state) {
          battle.state.triggeredRivalDialogues = (battle.state.triggeredRivalDialogues && typeof battle.state.triggeredRivalDialogues === 'object')
            ? battle.state.triggeredRivalDialogues : {};
          battle.state.triggeredRivalDialogues[meta.rivalId] = true;
        }
        if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(1.0);
        battle.phase = battle.msgQueue.length > 0 ? 'message' : 'command';
        return false;
      }
      return true;
    },
  };
})();
