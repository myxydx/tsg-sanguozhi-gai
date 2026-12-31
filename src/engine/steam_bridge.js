(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 008 · Phase 4 / P4-2：Steamworks 32 项成就桥接层
  // 零依赖原生 JS IIFE，未挂载 Steam 运行时时静默空操作（保留本地成就追踪）
  // 100% 兼容 file:// 双击运行与无头测试环境
  // ══════════════════════════════════════════════════════════════

  var ACHIEVEMENT_MAP = Object.freeze({
    kill_5k: 'ACH_01',
    kill_25k: 'ACH_02',
    kill_80k: 'ACH_03',
    gen_15: 'ACH_04',
    roster_8: 'ACH_05',
    chest_5: 'ACH_06',
    win_15: 'ACH_07',
    win_40: 'ACH_08',
    dungeon_1: 'ACH_09',
    dungeon_3: 'ACH_10',
    town_5: 'ACH_11',
    town_12: 'ACH_12',
    event_2: 'ACH_13',
    forge_5: 'ACH_14',
    flawless_siege: 'ACH_15',
    no_dungeon_boss: 'ACH_16',
    underdog_win: 'ACH_17',
    temper_master: 'ACH_18',
    event_6: 'ACH_19',
    flawless_jianye: 'ACH_20',
    prologue_done: 'ACH_21',
    village_helper: 'ACH_22',
    oath_brothers: 'ACH_23',
    roster_50: 'ACH_24',
    roster_100: 'ACH_25',
    subboss_10: 'ACH_26',
    subboss_25: 'ACH_27',
    choice_recorded: 'ACH_28',
    honest_scribe: 'ACH_29',
    civilians_guard: 'ACH_30',
    formation_master: 'ACH_31',
    retire_witness: 'ACH_32',
  });

  var _customRuntime = null;
  var _customRuntimeName = '';
  var _unlockedCache = {};

  function resolveRuntime() {
    if (_customRuntime) {
      return { runtime: _customRuntime, name: _customRuntimeName || 'custom' };
    }
    if (typeof window !== 'undefined') {
      if (window.TSG_STEAM_RUNTIME && typeof window.TSG_STEAM_RUNTIME === 'object') {
        return { runtime: window.TSG_STEAM_RUNTIME, name: 'window.TSG_STEAM_RUNTIME' };
      }
      if (window.steamworks && typeof window.steamworks === 'object') {
        return { runtime: window.steamworks, name: 'window.steamworks' };
      }
    }
    return null;
  }

  function hasUnlockFn(rt) {
    if (!rt || typeof rt !== 'object') return false;
    if (typeof rt.activateAchievement === 'function') return true;
    if (typeof rt.unlockAchievement === 'function') return true;
    if (rt.achievement && typeof rt.achievement.activate === 'function') return true;
    return false;
  }

  function invokeRuntimeUnlock(rt, steamId) {
    if (typeof rt.activateAchievement === 'function') {
      return rt.activateAchievement(steamId);
    }
    if (typeof rt.unlockAchievement === 'function') {
      return rt.unlockAchievement(steamId);
    }
    if (rt.achievement && typeof rt.achievement.activate === 'function') {
      return rt.achievement.activate(steamId);
    }
    return false;
  }

  TSG.SteamBridge = {
    ACHIEVEMENT_MAP: ACHIEVEMENT_MAP,

    setRuntime: function (runtime, name) {
      if (!hasUnlockFn(runtime)) return false;
      _customRuntime = runtime;
      _customRuntimeName = name ? String(name) : 'custom';
      return true;
    },

    resetRuntime: function () {
      _customRuntime = null;
      _customRuntimeName = '';
      return true;
    },

    isAvailable: function () {
      var resolved = resolveRuntime();
      return !!(resolved && hasUnlockFn(resolved.runtime));
    },

    getRuntimeName: function () {
      var resolved = resolveRuntime();
      if (!resolved || !hasUnlockFn(resolved.runtime)) return 'none';
      return resolved.name;
    },

    getApiName: function (localId) {
      if (!localId || !Object.prototype.hasOwnProperty.call(ACHIEVEMENT_MAP, localId)) {
        return null;
      }
      return ACHIEVEMENT_MAP[localId];
    },

    getAllMappings: function () {
      var defs = Array.isArray(TSG.ACHIEVEMENTS) ? TSG.ACHIEVEMENTS : [];
      var defMap = {};
      for (var i = 0; i < defs.length; i++) {
        if (defs[i] && defs[i].id) defMap[defs[i].id] = defs[i];
      }
      var keys = Object.keys(ACHIEVEMENT_MAP);
      var out = [];
      for (var k = 0; k < keys.length; k++) {
        var localId = keys[k];
        var d = defMap[localId];
        out.push({
          localId: localId,
          steamId: ACHIEVEMENT_MAP[localId],
          name: d ? d.name : '',
          desc: d ? d.desc : '',
        });
      }
      return out;
    },

    unlockAchievement: function (id) {
      var localId = (id === null || id === undefined) ? '' : String(id);
      var steamId = this.getApiName(localId);
      if (!steamId) {
        return { ok: false, mode: 'invalid', localId: localId, steamId: null };
      }
      _unlockedCache[localId] = true;
      var resolved = resolveRuntime();
      if (!resolved || !hasUnlockFn(resolved.runtime)) {
        return { ok: true, mode: 'noop', localId: localId, steamId: steamId };
      }
      try {
        invokeRuntimeUnlock(resolved.runtime, steamId);
        return { ok: true, mode: 'steam', localId: localId, steamId: steamId };
      } catch (e) {
        return {
          ok: false,
          mode: 'error',
          localId: localId,
          steamId: steamId,
          error: (e && e.message) ? String(e.message) : 'steam_unlock_failed',
        };
      }
    },

    syncAll: function (unlockedIds) {
      var list = [];
      if (Array.isArray(unlockedIds)) {
        list = unlockedIds.slice();
      } else if (unlockedIds && typeof unlockedIds === 'object') {
        var keys = Object.keys(unlockedIds);
        for (var i = 0; i < keys.length; i++) {
          if (unlockedIds[keys[i]]) list.push(keys[i]);
        }
      }
      var seen = {};
      var steamIds = [];
      var synced = 0;
      for (var j = 0; j < list.length; j++) {
        var lid = list[j];
        if (!lid || seen[lid]) continue;
        seen[lid] = true;
        var res = this.unlockAchievement(lid);
        if (res.steamId) {
          steamIds.push(res.steamId);
          if (res.ok) synced++;
        }
      }
      return {
        ok: true,
        available: this.isAvailable(),
        synced: synced,
        totalMapped: Object.keys(ACHIEVEMENT_MAP).length,
        steamIds: steamIds,
      };
    },

    getLocalUnlocked: function () {
      return Object.assign({}, _unlockedCache);
    },

    resetLocalCache: function () {
      _unlockedCache = {};
      return true;
    },
  };
})();