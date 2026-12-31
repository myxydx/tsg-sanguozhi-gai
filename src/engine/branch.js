(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P3-1 · 主线嵌入式短支线快照钩子（TSG.Branch）
  // 严格隔离：支线期间不增减主力经验、骄心、负伤、Buff 或统计
  // ══════════════════════════════════════════════════════════════
  function buildUnit(spec, defaultLv) {
    var id = spec.id;
    var lv = spec.lv || defaultLv || 10;
    if (TSG.GENERALS && TSG.GENERALS[id] && TSG.createGeneral) {
      return TSG.createGeneral(id, lv);
    }
    var tpl = (TSG.BRANCH_GUEST_TEMPLATES && TSG.BRANCH_GUEST_TEMPLATES[id]) || {
      id: id, name: id, faction: 'other', str: 72, int: 65, spd: 70, soldiersBase: 210, troopType: 'inf', weaponType: 'sword', color: '#8C6D32',
    };
    var maxS = Math.round((tpl.soldiersBase || 200) + lv * 22);
    return {
      id: tpl.id,
      name: tpl.name,
      faction: tpl.faction || 'other',
      str: tpl.str || 72,
      int: tpl.int || 65,
      spd: tpl.spd || 70,
      lv: lv,
      exp: 0,
      nextExp: 100,
      maxSoldiers: maxS,
      soldiers: maxS,
      troopType: tpl.troopType || 'inf',
      weaponType: tpl.weaponType || 'sword',
      rank: 0,
      color: tpl.color || '#8C6D32',
      equip: { weapon: null, helmet: null, armor: null, shield: null, mount: null, book: null },
      equipPlus: { weapon: 0, helmet: 0, armor: 0, shield: 0, mount: 0, book: 0 },
      temper: { blade: 0, guard: 0, swift: 0, mind: 0 },
      temperExp: { blade: 0, guard: 0, swift: 0, mind: 0 },
      recruitable: false,
      wounded: false,
    };
  }

  TSG.Branch = {
    _session: null, // { branchId, stageIdx, onComplete, state }

    isActive: function () {
      return !!this._session;
    },

    buildUnit: buildUnit,

    recoverIfCorrupted: function (state) {
      if (!state) return false;
      var recovered = false;
      if (state.branchSnapshot && !this.isActive()) {
        var snap = state.branchSnapshot;
        if (Array.isArray(snap.party) && snap.party.length > 0) state.party = snap.party;
        if (Array.isArray(snap.reserves)) state.reserves = snap.reserves;
        if (snap.strategistId) state.strategistId = snap.strategistId;
        if (typeof snap.gold === 'number') state.gold = snap.gold;
        if (typeof snap.sp === 'number') state.sp = snap.sp;
        if (snap.formation) state.formation = snap.formation;
        state.branchSnapshot = null;
        recovered = true;
      }
      if ((!Array.isArray(state.party) || state.party.length === 0) && Array.isArray(state.reserves) && state.reserves.length > 0) {
        state.party = state.reserves.splice(0, Math.min(5, state.reserves.length));
        recovered = true;
      }
      return recovered;
    },

    canStart: function (state, branchId) {
      if (!state || !TSG.BRANCHES || !TSG.BRANCHES[branchId]) return false;
      if (this.isActive()) return false;
      var done = Array.isArray(state.completedBranches) ? state.completedBranches : [];
      return done.indexOf(branchId) < 0;
    },

    getAvailableForTown: function (state, townId, isPreSiege) {
      if (!state || !townId || !TSG.BRANCHES) return [];
      var self = this;
      var out = [];
      Object.keys(TSG.BRANCHES).forEach(function (bid) {
        var br = TSG.BRANCHES[bid];
        if (!br || !self.canStart(state, br.id || bid)) return;
        var towns = Array.isArray(br.triggerTowns) && br.triggerTowns.length > 0
          ? br.triggerTowns
          : (br.triggerTown ? [br.triggerTown] : []);
        if (towns.indexOf(townId) < 0) return;
        if (isPreSiege && br.requireOwned) return;
        if (typeof br.minChapter === 'number' && ((state.chapterIdx || 0) < br.minChapter)) return;
        out.push(br);
      });
      return out;
    },

    start: function (state, branchId, onComplete, opts) {
      if (!this.canStart(state, branchId)) {
        if (onComplete) onComplete(false);
        return false;
      }
      opts = opts || {};
      var br = TSG.BRANCHES[branchId];
      // 深拷贝快照（含 items 背包，防支线消耗主角稀有道具）
      state.branchSnapshot = {
        party: JSON.parse(JSON.stringify(state.party || [])),
        reserves: JSON.parse(JSON.stringify(state.reserves || [])),
        items: JSON.parse(JSON.stringify(state.items || {})),
        strategistId: state.strategistId || '',
        gold: typeof state.gold === 'number' ? state.gold : 0,
        sp: typeof state.sp === 'number' ? state.sp : 20,
        formation: state.formation || 'san',
      };
      this._session = {
        branchId: branchId,
        stageIdx: 0,
        state: state,
        onComplete: onComplete || null,
        returnScene: opts.returnScene || (TSG.Game && TSG.Game.scene) || 'world',
        returnTown: opts.returnTown || (TSG.TownScene && TSG.TownScene.town) || null,
      };
      this._launchStage(0);
      return true;
    },

    _launchStage: function (stageIdx) {
      var sess = this._session;
      if (!sess) return;
      var br = TSG.BRANCHES[sess.branchId];
      var stage = br && br.stages && br.stages[stageIdx];
      if (!stage) {
        this.finish(sess.branchId, true);
        return;
      }
      sess.stageIdx = stageIdx;
      var state = sess.state;
      state.party = (stage.party || []).map(function (sp) { return buildUnit(sp, 18); });
      state.reserves = [];
      state.strategistId = state.party[0] ? state.party[0].id : '';
      state.sp = 30;
      var enemies = (stage.enemies || []).map(function (sp) { return buildUnit(sp, 16); });
      var lines = stageIdx === 0 ? br.introLines : br.midLines;
      var startBattleFn = function () {
        if (TSG.Game && TSG.Game.startBattle) {
          TSG.Game.startBattle(enemies, {
            isSiege: false,
            isBranch: true,
            skipRivalDialogue: true,
            branchId: br.id,
            townId: br.triggerTown,
            bgType: stage.bgType || 'plain',
            introText: '支线「' + br.title + '」第 ' + (stageIdx + 1) + ' 战！',
          });
        }
      };
      if (lines && lines.length > 0 && TSG.Game && typeof TSG.Game.playBanterOverlay === 'function') {
        TSG.Game.playBanterOverlay('支线 · ' + br.title, lines, startBattleFn);
      } else if (lines && lines.length > 0 && TSG.WorldScene && TSG.WorldScene.playDialog && TSG.Game && TSG.Game.scene === 'world') {
        TSG.WorldScene.playDialog(lines, startBattleFn);
      } else {
        startBattleFn();
      }
    },

    onStageResult: function (won) {
      var sess = this._session;
      if (!sess) return false;
      var br = TSG.BRANCHES[sess.branchId];
      if (!won) {
        this.finish(sess.branchId, false);
        return true;
      }
      if (br && br.stages && sess.stageIdx + 1 < br.stages.length) {
        this._launchStage(sess.stageIdx + 1);
        return true;
      }
      this.finish(sess.branchId, true);
      return true;
    },

    finish: function (branchId, won) {
      var sess = this._session;
      var state = sess ? sess.state : (TSG.Game && TSG.Game.state);
      var cb = sess ? sess.onComplete : null;
      this._session = null;
      if (!state) {
        if (cb) cb(!!won);
        return false;
      }
      // 无论胜负，100% 恢复原主力阵容与快照资源
      if (state.branchSnapshot) {
        var snap = state.branchSnapshot;
        state.party = JSON.parse(JSON.stringify(snap.party || []));
        state.reserves = JSON.parse(JSON.stringify(snap.reserves || []));
        if (snap.items) state.items = JSON.parse(JSON.stringify(snap.items));
        state.strategistId = snap.strategistId || (state.party[0] ? state.party[0].id : '');
        state.gold = typeof snap.gold === 'number' ? snap.gold : state.gold;
        state.sp = typeof snap.sp === 'number' ? snap.sp : state.sp;
        state.formation = snap.formation || state.formation;
        state.branchSnapshot = null;
      }
      var br = TSG.BRANCHES && TSG.BRANCHES[branchId];
      if (won && br) {
        state.completedBranches = Array.isArray(state.completedBranches) ? state.completedBranches : [];
        if (state.completedBranches.indexOf(branchId) < 0) {
          state.completedBranches.push(branchId);
        }
        if (br.dispatchId) {
          state.dispatches = Array.isArray(state.dispatches) ? state.dispatches : [];
          if (state.dispatches.indexOf(br.dispatchId) < 0) {
            state.dispatches.push(br.dispatchId);
          }
        }
        if (br.goldBonus) TSG.changeGold(state,br.goldBonus,'外传');
        if (TSG.Roster && typeof TSG.Roster.syncFromState === 'function') {
          TSG.Roster.syncFromState(state);
        }
      }
      var retScene = sess ? (sess.returnScene || 'world') : 'world';
      var retTown = sess ? (sess.returnTown || null) : null;
      var restoreScene = function () {
        if (TSG.Save && typeof TSG.Save.save === 'function') TSG.Save.save('auto', state);
        if (TSG.Game) {
          if (retScene === 'town' && retTown) {
            TSG.Game.scene = 'town';
            if (TSG.TownWalkScene && typeof TSG.TownWalkScene.enter === 'function') {
              TSG.TownWalkScene.enter(state, retTown, true);
              TSG.TownWalkScene.mode = 'explore';
            } else if (TSG.TownScene && typeof TSG.TownScene.enter === 'function') {
              TSG.TownScene.enter(state, retTown, true);
            }
            if (TSG.Audio && typeof TSG.Audio.playBGM === 'function') TSG.Audio.playBGM('town');
          } else {
            TSG.Game.scene = 'world';
            if (TSG.WorldScene && typeof TSG.WorldScene.enter === 'function') TSG.WorldScene.enter(state);
            if (typeof TSG.Game.syncWorldBGM === 'function') TSG.Game.syncWorldBGM();
          }
          if (typeof TSG.Game.toast === 'function' && br) {
            TSG.Game.toast(won
              ? ('支线「' + br.title + '」已完成！解锁密信与史注' + (br.goldBonus ? (' · +' + br.goldBonus + 'G') : ''))
              : ('支线「' + br.title + '」撤回，已无损还原主力阵容'));
          }
        }
        if (cb) cb(!!won);
      };
      if (won && br && br.outroLines && br.outroLines.length > 0 && TSG.Game && typeof TSG.Game.playBanterOverlay === 'function') {
        TSG.Game.playBanterOverlay('支线 · ' + br.title, br.outroLines, restoreScene);
      } else {
        restoreScene();
      }
      return true;
    },
  };
})();
