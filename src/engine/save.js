(function () {
  window.TSG = window.TSG || {};

  var PREFIX = 'tsg_fc_save_';

  function getStorage() {
    if (TSG.StorageAdapter && typeof TSG.StorageAdapter.getItem === 'function') {
      return TSG.StorageAdapter;
    }
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    return null;
  }

  TSG.Save = {
    getKey: function (slot) {
      if (slot === 'auto') return PREFIX + 'auto';
      return PREFIX + (slot || 1);
    },

    normalize: function (d) {
      if (!d) return null;
      d.factionId = 'shu';
      if (typeof d.chapterIdx !== 'number' || d.chapterIdx < 0) d.chapterIdx = 0;
      if (d.chapterIdx >= TSG.CHAPTERS.length) d.chapterIdx = TSG.CHAPTERS.length - 1;
      d.townOwners = d.townOwners || {};
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        if (!d.townOwners[tid]) d.townOwners[tid] = TSG.TOWNS[tid].defaultOwner;
      });
      d.reserves = d.reserves || [];
      d.items = d.items || {};
      d.recruitedHidden = d.recruitedHidden || {};
      d.openedTreasures = d.openedTreasures || {};
      d.stats = d.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0, flawlessSieges: 0, noDungeonBosses: 0, underdogWins: 0, flawlessJianye: 0 };
      if (typeof d.stats.eventsTriggered !== 'number') d.stats.eventsTriggered = 0;
      if (typeof d.stats.maxForge !== 'number') d.stats.maxForge = 0;
      if (typeof d.stats.flawlessSieges !== 'number') d.stats.flawlessSieges = 0;
      if (typeof d.stats.noDungeonBosses !== 'number') d.stats.noDungeonBosses = 0;
      if (typeof d.stats.underdogWins !== 'number') d.stats.underdogWins = 0;
      if (typeof d.stats.flawlessJianye !== 'number') d.stats.flawlessJianye = 0;
      d.unlockedAchievements = d.unlockedAchievements || {};
      d.clearedDungeons = d.clearedDungeons || {};
      d.openedDungeonChests = d.openedDungeonChests || {};
      d.activeBuffs = Array.isArray(d.activeBuffs)
        ? d.activeBuffs.filter(function (b) {
          return b && typeof b.id === 'string' && b.id &&
            b.source !== 'camp' && b.stackGroup !== 'camp_edict' && b.stackGroup !== 'town_supply' &&
            (b.battlesLeft === -1 || (typeof b.battlesLeft === 'number' && b.battlesLeft > 0));
        }).map(function (b) {
          return {
            id: b.id,
            source: b.source || 'dungeon',
            battlesLeft: b.battlesLeft === -1 ? -1 : Math.floor(b.battlesLeft),
            stackGroup: b.stackGroup || b.source || 'dungeon',
            payload: (b.payload && typeof b.payload === 'object') ? Object.assign({}, b.payload) : {},
          };
        })
        : [];
      // 自动迁移旧存档 caveEffects -> activeBuffs（保留最多 3 条 FIFO）
      if (Array.isArray(d.caveEffects) && d.caveEffects.length > 0) {
        d.caveEffects.forEach(function (e) {
          if (!e || typeof e.id !== 'string' || typeof e.battlesLeft !== 'number' || e.battlesLeft <= 0) return;
          if (TSG.ROGUE_EFFECTS && !TSG.ROGUE_EFFECTS[e.id]) return;
          if (TSG.Buffs && TSG.Buffs.add) {
            TSG.Buffs.add(d, {
              id: e.id,
              source: 'dungeon',
              battlesLeft: Math.floor(e.battlesLeft),
              stackGroup: 'dungeon',
              payload: {},
            });
          } else {
            d.activeBuffs.push({
              id: e.id,
              source: 'dungeon',
              battlesLeft: Math.floor(e.battlesLeft),
              stackGroup: 'dungeon',
              payload: {},
            });
          }
        });
      }
      d.caveEffects = [];
      d.townHiddenFound = d.townHiddenFound || {};
      d.skillPoints = (typeof d.skillPoints === 'number') ? d.skillPoints : 1;
      d.unlockedNodes = d.unlockedNodes || {};
      d.gearBag = d.gearBag || [];
      if (typeof d.openingPlayed !== 'boolean') d.openingPlayed = true;
      // 刘备单人开局与桃园结义招募状态归一化（旧档若已有张飞/关羽自动标为已结识）
      d.recruitedBrothers = (d.recruitedBrothers && typeof d.recruitedBrothers === 'object')
        ? {
            zhangfei: !!d.recruitedBrothers.zhangfei,
            guanyu: !!d.recruitedBrothers.guanyu,
            oathDone: !!d.recruitedBrothers.oathDone,
          }
        : { zhangfei: false, guanyu: false, oathDone: false };
      var allUnits = (d.party || []).concat(d.reserves || []);
      for (var bi = 0; bi < allUnits.length; bi++) {
        var bu = allUnits[bi];
        if (!bu) continue;
        if (bu.id === 'zhangfei') d.recruitedBrothers.zhangfei = true;
        if (bu.id === 'guanyu') d.recruitedBrothers.guanyu = true;
      }
      if (d.recruitedBrothers.zhangfei && d.recruitedBrothers.guanyu) {
        d.recruitedBrothers.oathDone = true;
      }
      function migrateGen(g) {
        if (!g) return;
        if (typeof g.rank !== 'number' || g.rank < 0) g.rank = 0;
        g.wounded = !!g.wounded;
        if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(g);
      }
      if (d.party) d.party.forEach(migrateGen);
      if (d.reserves) d.reserves.forEach(migrateGen);
      if (typeof d.taxStepsLeft !== 'number') d.taxStepsLeft = 0;
      if (typeof d.reputation !== 'number') d.reputation = 0;
      d.hubris = (typeof d.hubris === 'number' && isFinite(d.hubris))
        ? Math.max(0, Math.min(100, Math.round(d.hubris)))
        : 0;
      d.difficulty = (d.difficulty && TSG.DIFFICULTIES && TSG.DIFFICULTIES[d.difficulty]) ? d.difficulty : 'normal';
      d.choices = d.choices && typeof d.choices === 'object' ? d.choices : {};
      d.seenBondBanters = d.seenBondBanters && typeof d.seenBondBanters === 'object' ? d.seenBondBanters : {};
      // P3-1 · 叙事核心字段向后兼容归一化
      d.governors = (d.governors && typeof d.governors === 'object' && !Array.isArray(d.governors)) ? d.governors : {};
      d.dispatches = Array.isArray(d.dispatches) ? d.dispatches.filter(function (id) { return typeof id === 'string' && id; }) : [];
      d.unitStats = (d.unitStats && typeof d.unitStats === 'object' && !Array.isArray(d.unitStats)) ? d.unitStats : {};
      d.branchSnapshot = (d.branchSnapshot && typeof d.branchSnapshot === 'object' && !Array.isArray(d.branchSnapshot)) ? d.branchSnapshot : null;
      d.completedBranches = Array.isArray(d.completedBranches) ? d.completedBranches.filter(function (id) { return typeof id === 'string' && id; }) : [];
      // P3-4 · [将录] 已见/已录名册向后兼容归一化
      var rsClean = {};
      if (d.rosterSeen && typeof d.rosterSeen === 'object' && !Array.isArray(d.rosterSeen)) {
        Object.keys(d.rosterSeen).forEach(function (rid) {
          if (d.rosterSeen[rid]) rsClean[rid] = true;
        });
      }
      d.rosterSeen = rsClean;
      if (TSG.Roster && typeof TSG.Roster.syncFromState === 'function') {
        TSG.Roster.syncFromState(d);
      }
      // Task 001 · StoryState 向后兼容归一化
      if (TSG.StoryState && typeof TSG.StoryState.normalize === 'function') {
        d.storyState = TSG.StoryState.normalize(d.storyState).toPlain();
      } else if (!d.storyState || typeof d.storyState !== 'object') {
        d.storyState = { version: 1, flags: {}, if_metrics: { loyalty: 0, mercy: 0, renown: 0, hubris: 0 }, epitaph_gallery: [], completedEvents: [], debt_to_cao: 100 };
      }
      // P3-2 · 大地图与地宫战争迷雾持久化字段归一化
      if (Array.isArray(d.exploredWorld)) {
        var ewSeen = {};
        var ewClean = [];
        for (var ewi = 0; ewi < d.exploredWorld.length; ewi++) {
          var ewk = d.exploredWorld[ewi];
          if (typeof ewk === 'string' && ewk && !ewSeen[ewk]) {
            ewSeen[ewk] = true;
            ewClean.push(ewk);
          }
        }
        d.exploredWorld = ewClean;
      } else {
        d.exploredWorld = [];
      }
      if (d.exploredDungeon && typeof d.exploredDungeon === 'object' && !Array.isArray(d.exploredDungeon)) {
        var edClean = {};
        Object.keys(d.exploredDungeon).forEach(function (dk) {
          var arr = d.exploredDungeon[dk];
          if (!Array.isArray(arr)) return;
          var dSeen = {};
          var dList = [];
          for (var edi = 0; edi < arr.length; edi++) {
            var ek = arr[edi];
            if (typeof ek === 'string' && ek && !dSeen[ek]) {
              dSeen[ek] = true;
              dList.push(ek);
            }
          }
          edClean[dk] = dList;
        });
        d.exploredDungeon = edClean;
      } else {
        d.exploredDungeon = {};
      }
      d.chronicle = (d.chronicle && typeof d.chronicle === 'object' && Array.isArray(d.chronicle.entries))
        ? d.chronicle
        : { entries: [], honest: 0, spin: 0, pendingIdx: -1, nextMoraleBonus: 0 };
      if (typeof d.chronicle.honest !== 'number') d.chronicle.honest = 0;
      if (typeof d.chronicle.spin !== 'number') d.chronicle.spin = 0;
      if (typeof d.chronicle.pendingIdx !== 'number') d.chronicle.pendingIdx = -1;
      if (typeof d.chronicle.nextMoraleBonus !== 'number') d.chronicle.nextMoraleBonus = 0;
      // 自动迁移旧存档 chronicle.nextMoraleBonus -> activeBuffs.chronicle_morale
      if (d.chronicle.nextMoraleBonus > 0) {
        var migBonus = d.chronicle.nextMoraleBonus;
        d.chronicle.nextMoraleBonus = 0;
        if (TSG.Buffs && TSG.Buffs.add) {
          TSG.Buffs.add(d, {
            id: 'chronicle_morale',
            source: 'chronicle',
            battlesLeft: 1,
            stackGroup: 'chronicle',
            payload: { moraleBonus: migBonus },
          });
        } else {
          d.activeBuffs.push({
            id: 'chronicle_morale',
            source: 'chronicle',
            battlesLeft: 1,
            stackGroup: 'chronicle',
            payload: { moraleBonus: migBonus },
          });
        }
      }
      if (!d.mapVersion || d.mapVersion < 2) {
        if (typeof d.playerX === 'number' && typeof d.playerY === 'number') {
          d.playerX = Math.round(d.playerX * 3);
          d.playerY = Math.round(d.playerY * 3);
        }
        d.mapVersion = 2;
      }
      if (d.playerX == null || d.playerY == null || d.playerX < 0 || d.playerY < 0 || d.playerX >= TSG.MAP_WIDTH || d.playerY >= TSG.MAP_HEIGHT || (TSG.isWalkableTile && TSG.getTile && !TSG.isWalkableTile(TSG.getTile(d.playerX, d.playerY)))) {
        var home = TSG.TOWNS.taoyuan || TSG.TOWNS.zhuojun;
        d.playerX = home.x;
        d.playerY = home.y + 1;
      }
      return d;
    },

    save: function (slot, state) {
      try {
        var st = getStorage();
        if (!st || !st.setItem) return false;
        var payload = {
          version: 2,
          savedAt: new Date().toLocaleString('zh-CN'),
          data: JSON.parse(JSON.stringify(state)),
        };
        st.setItem(this.getKey(slot), JSON.stringify(payload));
        return true;
      } catch (e) {
        return false;
      }
    },

    load: function (slot) {
      try {
        var st = getStorage();
        if (!st || !st.getItem) return null;
        var raw = st.getItem(this.getKey(slot));
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        var norm = parsed && parsed.data ? this.normalize(parsed.data) : null;
        if (norm && TSG.Branch && TSG.Branch.recoverIfCorrupted) {
          TSG.Branch.recoverIfCorrupted(norm);
        }
        return norm;
      } catch (e) {
        return null;
      }
    },

    getSummary: function (slot) {
      try {
        var st = getStorage();
        if (!st || !st.getItem) return null;
        var raw = st.getItem(this.getKey(slot));
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        var d = parsed && parsed.data;
        if (!d) return null;
        var chIdx = typeof d.chapterIdx === 'number' ? Math.min(d.chapterIdx, TSG.CHAPTERS.length - 1) : 0;
        var ch = TSG.CHAPTERS[chIdx];
        var owned = Object.keys(d.townOwners || {}).filter(function (k) {
          return TSG.TOWNS[k] && d.townOwners[k] === 'shu';
        }).length;
        return {
          savedAt: parsed.savedAt || '',
          factionName: TSG.PROTAGONIST.name,
          chapterNum: ch.num,
          chapterYear: ch.year,
          chapterTitle: ch.title,
          gold: d.gold,
          owned: owned,
          totalTowns: Object.keys(TSG.TOWNS).length,
          partyCount: d.party ? d.party.length : 0,
        };
      } catch (e) {
        return null;
      }
    },

    remove: function (slot) {
      try {
        var st = getStorage();
        if (!st || !st.removeItem) return false;
        st.removeItem(this.getKey(slot));
        return true;
      } catch (e) {
        return false;
      }
    },

    saveSettings: function (s) {
      try {
        var st = getStorage();
        if (!st || !st.setItem) return false;
        var clean = {
          bgmVol: typeof s.bgmVol === 'number' ? Math.max(0, Math.min(1, s.bgmVol)) : 0.7,
          sfxVol: typeof s.sfxVol === 'number' ? Math.max(0, Math.min(1, s.sfxVol)) : 0.8,
          sfxMuted: !!s.sfxMuted,
          audioMode: s.audioMode === 'synth' ? 'synth' : 'hd',
          battleSpeed: s.battleSpeed === 2 ? 2 : 1,
          difficulty: (s.difficulty && TSG.DIFFICULTIES && TSG.DIFFICULTIES[s.difficulty]) ? s.difficulty : 'normal',
          commandMode: s.commandMode === 'squad' ? 'squad' : 'manual',
        };
        st.setItem('tsg_fc_settings_v1', JSON.stringify(clean));
        return true;
      } catch (e) {
        return false;
      }
    },

    loadSettings: function () {
      try {
        var st = getStorage();
        if (!st || !st.getItem) return null;
        var raw = st.getItem('tsg_fc_settings_v1');
        if (!raw) return null;
        var s = JSON.parse(raw);
        if (!s || typeof s !== 'object') return null;
        return {
          bgmVol: typeof s.bgmVol === 'number' ? Math.max(0, Math.min(1, s.bgmVol)) : 0.7,
          sfxVol: typeof s.sfxVol === 'number' ? Math.max(0, Math.min(1, s.sfxVol)) : 0.8,
          sfxMuted: !!s.sfxMuted,
          audioMode: s.audioMode === 'synth' ? 'synth' : 'hd',
          battleSpeed: s.battleSpeed === 2 ? 2 : 1,
          difficulty: (s.difficulty && TSG.DIFFICULTIES && TSG.DIFFICULTIES[s.difficulty]) ? s.difficulty : 'normal',
          commandMode: s.commandMode === 'squad' ? 'squad' : 'manual',
        };
      } catch (e) {
        return null;
      }
    },

    exportAllJSON: function () {
      var slots = ['auto', 1, 2, 3];
      var saves = {};
      var self = this;
      var st = getStorage();
      slots.forEach(function (slot) {
        try {
          if (!st || !st.getItem) return;
          var raw = st.getItem(self.getKey(slot));
          if (raw) saves[String(slot)] = JSON.parse(raw);
        } catch (e) { /* skip broken slot */ }
      });
      var settings = this.loadSettings() || (TSG.SETTINGS ? Object.assign({}, TSG.SETTINGS) : null);
      return JSON.stringify({
        app: 'tsg_fc',
        version: 2,
        exportedAt: new Date().toISOString(),
        settings: settings,
        saves: saves,
      }, null, 2);
    },

    importAllJSON: function (rawStr) {
      try {
        var obj = JSON.parse(rawStr);
        if (!obj || typeof obj !== 'object' || obj.app !== 'tsg_fc' || !obj.saves || typeof obj.saves !== 'object') {
          return { ok: false, error: '存档文件格式无效' };
        }
        var allowed = ['auto', '1', '2', '3'];
        var count = 0;
        var self = this;
        var st = getStorage();
        if (!st || !st.setItem) return { ok: false, error: '存储不可用' };
        allowed.forEach(function (k) {
          var payload = obj.saves[k];
          if (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object') {
            var slotKey = k === 'auto' ? 'auto' : parseInt(k, 10);
            st.setItem(self.getKey(slotKey), JSON.stringify(payload));
            count++;
          }
        });
        if (obj.settings && typeof obj.settings === 'object') {
          this.saveSettings(obj.settings);
          if (TSG.SETTINGS) {
            var loaded = this.loadSettings();
            if (loaded) Object.assign(TSG.SETTINGS, loaded);
          }
        }
        return { ok: true, count: count };
      } catch (e) {
        return { ok: false, error: 'JSON 解析失败：' + (e && e.message ? e.message : '未知错误') };
      }
    },

    markCleared: function () {
      try {
        var st = getStorage();
        if (!st || !st.setItem) return false;
        st.setItem('tsg_fc_cleared_v1', '1');
        return true;
      } catch (e) {
        return false;
      }
    },

    isCleared: function () {
      try {
        var st = getStorage();
        if (!st || !st.getItem) return false;
        return st.getItem('tsg_fc_cleared_v1') === '1';
      } catch (e) {
        return false;
      }
    },
  };
})();
