(function () {
  window.TSG = window.TSG || {};

  var PREFIX = 'tsg_fc_save_';
  var SUPPORTED_VERSIONS = [1, 2];
  // 时长仅用于本机栏位展示，不随正式存档序列化。
  const playClock=new WeakMap();
  function readClock(slot,stamp){
    try{
      const rec=JSON.parse(getStorage().getItem('tsg_ui_clock_'+slot));
      if(rec?.stamp===stamp&&Number.isFinite(rec?.seconds)&&rec.seconds>=0)return rec.seconds;
    }catch(e){}
    return null;
  }

  function getStorage() {
    if (TSG.StorageAdapter && typeof TSG.StorageAdapter.getItem === 'function') {
      return TSG.StorageAdapter;
    }
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    return null;
  }

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function isSupportedVersion(v) {
    // 兼容早期未写 version 字段的旧版存档 (v0)
    if (v === undefined || v === null) return true;
    if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) return false;
    return SUPPORTED_VERSIONS.indexOf(v) >= 0;
  }

  function validDifficulty(value) {
    return typeof value === 'string' && TSG.DIFFICULTIES &&
      Object.prototype.hasOwnProperty.call(TSG.DIFFICULTIES, value) ? value : 'normal';
  }

  // Limits exceed authored maps, including old 30-bit rows.
  var MAX_COORD = 4095, MAX_FOG = 65536;
  function validCoord(value) {
    return /^[0-9]{1,4}$/.test(value) && Number(value) <= MAX_COORD;
  }

  function isKnownGeneralId(id) {
    if (!id || typeof id !== 'string') return false;
    if (!TSG.GENERALS) return true;
    if (TSG.GENERALS && Object.prototype.hasOwnProperty.call(TSG.GENERALS, id)) return true;
    if (!Object.keys(TSG.GENERALS).length) return true;
    if (TSG.EXTRA_BATTLE_TEMPLATES && Object.prototype.hasOwnProperty.call(TSG.EXTRA_BATTLE_TEMPLATES, id)) return true;
    if (TSG.ROSTER_EXT && Object.prototype.hasOwnProperty.call(TSG.ROSTER_EXT, id)) return true;
    if (TSG.BRANCH_GUEST_TEMPLATES && Object.prototype.hasOwnProperty.call(TSG.BRANCH_GUEST_TEMPLATES, id)) return true;
    return false;
  }

  function cleanSettings(s) {
    return {
      bgmVol: typeof s.bgmVol === 'number' && isFinite(s.bgmVol) ? Math.max(0, Math.min(1, s.bgmVol)) : 0.7,
      sfxVol: typeof s.sfxVol === 'number' && isFinite(s.sfxVol) ? Math.max(0, Math.min(1, s.sfxVol)) : 0.8,
      sfxMuted: !!s.sfxMuted,
      audioMode: s.audioMode === 'synth' ? 'synth' : 'hd',
      battleSpeed: s.battleSpeed === 2 ? 2 : 1,
      difficulty: validDifficulty(s.difficulty),
      commandMode: s.commandMode === 'squad' ? 'squad' : 'manual',
    };
  }

  function validateUnitRecord(unit, seenIds, maxLv) {
    if (!isPlainObject(unit)) return '武将记录不是有效对象';
    if (typeof unit.id !== 'string' || !unit.id.trim()) return '存在缺失或空 id 的武将';
    var id = unit.id.trim();
    if (id !== unit.id) return '武将 id 包含非法空白字符';
    if (!isKnownGeneralId(id)) return '未知武将 id: ' + id;
    if (seenIds[id]) return '存在重复武将 id: ' + id;
    seenIds[id] = true;

    if (typeof unit.lv !== 'number' || !isFinite(unit.lv) || unit.lv < 1 || unit.lv > maxLv) {
      return '武将 ' + id + ' 等级非法: ' + unit.lv;
    }
    var hasSoldiers = (typeof unit.soldiers === 'number' && isFinite(unit.soldiers));
    var hasMaxSoldiers = (typeof unit.maxSoldiers === 'number' && isFinite(unit.maxSoldiers));
    if (!hasSoldiers || !Number.isInteger(unit.soldiers)) {
      return '武将 ' + id + ' 当前兵力须为整数';
    }
    if (hasSoldiers && unit.soldiers < 0) return '武将 ' + id + ' 兵力为负';
    if (hasMaxSoldiers && unit.maxSoldiers <= 0) return '武将 ' + id + ' 最大兵力非法';
    return null;
  }

  function count(n) {
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }

  function repairRoster(d) {
    var units = (d.party || []).concat(d.reserves);
    units.forEach(function (g) {
      var tpl = TSG.GENERALS?.[g.id] || TSG.EXTRA_BATTLE_TEMPLATES?.[g.id];
      if (TSG.RANKS) g.rank = Math.min(count(g.rank), TSG.RANKS.length - 1);
      if (tpl) ['str','int','spd'].forEach(function (key) {
        if (!Number.isFinite(g[key]) || g[key] < 1 || g[key] > Math.max(100,tpl[key])) g[key] = tpl[key];
      });
      g.soldiers = count(g.soldiers);
      if (!TSG.EQUIP_SLOTS || !TSG.ITEMS || !TSG.syncLegacyEquipFields) return;
      if (!isPlainObject(g.equip)) g.equip = null;
      if (!isPlainObject(g.equipPlus)) g.equipPlus = null;
      TSG.syncLegacyEquipFields(g);
      TSG.EQUIP_SLOTS.forEach(function (slot) {
        var item = TSG.ITEMS[g.equip[slot]];
        if (!item || item.type !== slot) g.equip[slot] = null;
        g.equipPlus[slot] = g.equip[slot] ? count(g.equipPlus[slot]) : 0;
      });
      TSG.syncLegacyEquipFields(g);
    });
    var strategist = (d.party || []).slice(0,5).find(function (g) { return g.id === d.strategistId; }) || (d.party && d.party[0]);
    if (strategist) {
      d.strategistId = strategist.id;
      if (TSG.getMaxSP && TSG.ITEMS) d.sp = Math.min(count(d.sp), TSG.getMaxSP(strategist,d));
    }
    var assigned = new Set();
    Object.keys(d.governors).forEach(function (town) {
      var id = d.governors[town];
      if (!TSG.TOWNS[town] || assigned.has(id) || !d.reserves.some(function (g) { return g.id === id; })) {
        delete d.governors[town];
      } else assigned.add(id);
    });
    // 派遣记录存的是城池和支线事件 ID，不是武将 ID。
    var dispatchIds = new Set(Object.keys(TSG.TOWNS));
    Object.keys(TSG.BRANCHES || {}).forEach(function (id) { dispatchIds.add(TSG.BRANCHES[id].dispatchId); });
    d.dispatches = Array.from(new Set(d.dispatches.filter(function (id) {
      return dispatchIds.has(id) || (!TSG.BRANCHES && /^branch_/.test(id));
    })));
    d.gold = count(d.gold);
    d.skillPoints = count(d.skillPoints);
    d.taxStepsLeft = count(d.taxStepsLeft);
    if (TSG.ITEMS) {
      d.gearBag = (Array.isArray(d.gearBag) ? d.gearBag : []).filter(function (g) {
        return g && TSG.isEquipItem(TSG.ITEMS[g.id]);
      });
      d.gearBag.forEach(function (g) { g.plus = count(g.plus); });
      if (!isPlainObject(d.items)) d.items = {};
      Object.keys(d.items).forEach(function (id) {
        if (!Object.prototype.hasOwnProperty.call(TSG.ITEMS,id)) delete d.items[id];
        else d.items[id] = count(d.items[id]);
      });
    }
  }

  TSG.Save = {
    SUPPORTED_VERSIONS: SUPPORTED_VERSIONS.slice(),
    MAX_VERSION: 2,

    getKey: function (slot) {
      if (slot === 'auto') return PREFIX + 'auto';
      return PREFIX + (slot || 1);
    },

    isSupportedVersion: isSupportedVersion,

    getPersistenceInfo: function () {
      var st = getStorage();
      var hasAdapter = !!(TSG.StorageAdapter && st === TSG.StorageAdapter);
      var backend = hasAdapter && TSG.StorageAdapter.getBackendName
        ? TSG.StorageAdapter.getBackendName()
        : (st ? 'localStorage' : 'none');
      var persistent = hasAdapter && TSG.StorageAdapter.isPersistent
        ? !!TSG.StorageAdapter.isPersistent()
        : (!!st && backend !== 'memory');
      var canRemove = hasAdapter && TSG.StorageAdapter.canRemove
        ? !!TSG.StorageAdapter.canRemove()
        : !!(st && typeof st.removeItem === 'function');
      return {
        persistent: persistent,
        backend: backend,
        canRemove: canRemove,
        warning: persistent ? null : '当前无持久存储，存档仅在本次会话有效',
      };
    },

    validateSlotPayload: function (payload, includeState) {
      if (!isPlainObject(payload)) return { ok: false, error: '栏位结构无效' };
      if (!isSupportedVersion(payload.version)) {
        return { ok: false, error: '不支持的存档版本: ' + String(payload.version) };
      }
      var d = payload.data;
      if (!isPlainObject(d)) return { ok: false, error: '存档 data 字段无效' };
      if (d.chapterIdx != null && (!Number.isInteger(d.chapterIdx) ||
          d.chapterIdx < 0 || d.chapterIdx >= TSG.CHAPTERS.length)) {
        return { ok:false, error:'章节编号无效' };
      }
      var maxParty = (TSG.CONFIG && TSG.CONFIG.MAX_MARCH) || 5;
      var maxLv = ((TSG.CONFIG && TSG.CONFIG.MAX_LEVEL) || 50) * 2;
      if (!Array.isArray(d.party) || d.party.length === 0) {
        return { ok: false, error: '队伍为空' };
      }
      if (d.party.length > maxParty) {
        return { ok: false, error: '队伍超编 (' + d.party.length + '/' + maxParty + ')' };
      }
      if (d.reserves != null && !Array.isArray(d.reserves)) {
        return { ok: false, error: '替补名单格式无效' };
      }
      var seenIds = {};
      for (var i = 0; i < d.party.length; i++) {
        var pe = validateUnitRecord(d.party[i], seenIds, maxLv);
        if (pe) return { ok: false, error: pe };
      }
      if (Array.isArray(d.reserves)) {
        for (var j = 0; j < d.reserves.length; j++) {
          var re = validateUnitRecord(d.reserves[j], seenIds, maxLv);
          if (re) return { ok: false, error: re };
        }
      }
      try {
        var clone = JSON.parse(JSON.stringify(d));
        var normalized = this.normalize(clone);
        if (!normalized) return { ok: false, error: '存档归一化失败' };
      } catch (e) {
        return { ok: false, error: '存档迁移异常' };
      }
      return includeState ? { ok: true, state: normalized } : { ok: true };
    },

    normalize: function (d) {
      if (!isPlainObject(d)) return null;
      if (d.party != null && (!Array.isArray(d.party) || !d.party.every(isPlainObject))) return null;
      if (d.reserves != null && (!Array.isArray(d.reserves) || !d.reserves.every(isPlainObject))) return null;
      d.factionId = 'shu';
      if (!Number.isInteger(d.chapterIdx) || d.chapterIdx < 0) d.chapterIdx = 0;
      if (d.chapterIdx >= TSG.CHAPTERS.length) d.chapterIdx = TSG.CHAPTERS.length - 1;
      if (!isPlainObject(d.townOwners)) d.townOwners = {};
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        if (!d.townOwners[tid] || (TSG.FACTION_META && !Object.prototype.hasOwnProperty.call(TSG.FACTION_META,d.townOwners[tid]))) d.townOwners[tid] = TSG.TOWNS[tid].defaultOwner;
      });
      d.reserves = d.reserves || [];
      d.items = d.items || {};
      d.recruitedHidden = d.recruitedHidden || {};
      d.openedTreasures = d.openedTreasures || {};
      if (!isPlainObject(d.stats)) d.stats = {};
      for (var stat of ['killsSoldiers', 'killsGenerals', 'battlesWon', 'treasuresFound', 'eventsTriggered',
        'maxForge', 'flawlessSieges', 'noDungeonBosses', 'underdogWins', 'flawlessJianye']) {
        d.stats[stat] = count(d.stats[stat]);
      }
      if (!isPlainObject(d.unlockedAchievements)) d.unlockedAchievements = {};
      d.clearedDungeons = d.clearedDungeons || {};
      d.openedDungeonChests = d.openedDungeonChests || {};
      d.activeBuffs = Array.isArray(d.activeBuffs)
        ? d.activeBuffs.filter(function (b) {
          return b && typeof b.id === 'string' && b.id &&
            b.source !== 'camp' && b.source !== 'achievement' && b.source !== 'stats' &&
            b.stackGroup !== 'achievement' &&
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
      d.reedLake = (d.reedLake && typeof d.reedLake === 'object' && !Array.isArray(d.reedLake)) ? d.reedLake : {};
      d.workshops = (d.workshops && typeof d.workshops === 'object' && !Array.isArray(d.workshops)) ? d.workshops : {};
      d.townVisitCounts = (d.townVisitCounts && typeof d.townVisitCounts === 'object' && !Array.isArray(d.townVisitCounts)) ? d.townVisitCounts : {};
      d.triggeredRivalDialogues = (d.triggeredRivalDialogues && typeof d.triggeredRivalDialogues === 'object') ? d.triggeredRivalDialogues : {};
      d.skillPoints = (typeof d.skillPoints === 'number') ? d.skillPoints : 0;
      d.unlockedNodes = d.unlockedNodes || {};
      d.gearBag = d.gearBag || [];
      if (typeof d.openingPlayed !== 'boolean') d.openingPlayed = true;
      // 刘备单人开局与桃园结义招募状态归一化（旧档若已有张飞/关羽自动标为已结识）
      var hadExplicitRb = !!(d.recruitedBrothers && typeof d.recruitedBrothers === 'object');
      var explicitOathFalse = hadExplicitRb && d.recruitedBrothers.oathDone === false;
      d.recruitedBrothers = hadExplicitRb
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
      if (d.recruitedBrothers.zhangfei && d.recruitedBrothers.guanyu && !explicitOathFalse) {
        d.recruitedBrothers.oathDone = true;
      }
      function migrateGen(g) {
        if (!g) return;
        if (typeof g.rank !== 'number' || g.rank < 0) g.rank = 0;
        g.wounded = !!g.wounded;
        if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(g);
        if (typeof g.maxSoldiers === 'number' && g.maxSoldiers > 0 && typeof g.soldiers === 'number' && g.soldiers > g.maxSoldiers) {
          g.soldiers = g.maxSoldiers;
        }
      }
      if (d.party) d.party.forEach(migrateGen);
      if (d.reserves) d.reserves.forEach(migrateGen);
      if (typeof d.taxStepsLeft !== 'number') d.taxStepsLeft = 0;
      if (typeof d.reputation !== 'number') d.reputation = 0;
      d.hubris = (typeof d.hubris === 'number' && isFinite(d.hubris))
        ? Math.max(0, Math.min(100, Math.round(d.hubris)))
        : 0;
      d.difficulty = validDifficulty(d.difficulty);
      d.choices = d.choices && typeof d.choices === 'object' ? d.choices : {};
      d.seenBondBanters = d.seenBondBanters && typeof d.seenBondBanters === 'object' ? d.seenBondBanters : {};
      // P3-1 · 叙事核心字段向后兼容归一化
      d.governors = (d.governors && typeof d.governors === 'object' && !Array.isArray(d.governors)) ? d.governors : {};
      d.dispatches = Array.isArray(d.dispatches) ? d.dispatches.filter(function (id) { return typeof id === 'string' && id; }) : [];
      d.unitStats = (d.unitStats && typeof d.unitStats === 'object' && !Array.isArray(d.unitStats)) ? d.unitStats : {};
      d.branchSnapshot = (d.branchSnapshot && typeof d.branchSnapshot === 'object' && !Array.isArray(d.branchSnapshot)) ? d.branchSnapshot : null;
      d.completedBranches = Array.isArray(d.completedBranches) ? d.completedBranches.filter(function (id) { return typeof id === 'string' && id; }) : [];
      // P3-4 / 1226-Debug Item 13 · [将录] 已见/状态名册向后兼容归一化（双向同步）
      var rsClean = {};
      if (d.rosterSeen && typeof d.rosterSeen === 'object' && !Array.isArray(d.rosterSeen)) {
        Object.keys(d.rosterSeen).forEach(function (rid) {
          if (d.rosterSeen[rid]) rsClean[rid] = true;
        });
      }
      d.rosterSeen = rsClean;
      var rstClean = {};
      if (d.rosterStatus && typeof d.rosterStatus === 'object' && !Array.isArray(d.rosterStatus)) {
        Object.keys(d.rosterStatus).forEach(function (rid) {
          var ent = d.rosterStatus[rid];
          if (!ent || typeof ent !== 'object') return;
          var ap = !!(ent.appeared || ent.fought || ent.recruited);
          var fo = !!ent.fought;
          var rc = !!ent.recruited;
          if (ap || fo || rc) {
            rstClean[rid] = { appeared: ap, fought: fo, recruited: rc };
            rsClean[rid] = true;
          }
        });
      }
      d.rosterStatus = rstClean;
      if (TSG.Roster && typeof TSG.Roster.syncFromState === 'function') {
        TSG.Roster.syncFromState(d);
      }
      // 1226-Debug Item 17 · 出阵不足 5 人时强制恢复散开阵
      var minFormParty = TSG.FORMATION_MIN_PARTY || 5;
      if (!Array.isArray(d.party) || d.party.length < minFormParty) {
        d.formation = 'san';
      }
      // 1226-Debug Item 28 · 战败回城锚点（最近访问的友方城池）
      var startTownId = (TSG.PROTAGONIST && TSG.PROTAGONIST.startTown) || 'taoyuan';
      var lastTw = d.lastTownId && TSG.TOWNS && TSG.TOWNS[d.lastTownId];
      if (!lastTw || ((d.townOwners && d.townOwners[d.lastTownId] && d.townOwners[d.lastTownId] !== (d.factionId || 'shu')))) {
        d.lastTownId = startTownId;
      }
      // 1226-Debug Item 29 · 队伍经验制归一化（旧档取全员最高等级同步全队）
      if (typeof TSG.syncPartyToTeamLevel === 'function') {
        if (typeof d.teamLv !== 'number' || d.teamLv < 1) {
          var maxG = 1;
          (d.party || []).concat(d.reserves || []).forEach(function (g) {
            if (g && typeof g.lv === 'number' && g.lv > maxG) maxG = Math.floor(g.lv);
          });
          d.teamLv = maxG;
        }
        if (typeof d.teamExp !== 'number' || !isFinite(d.teamExp) || d.teamExp < 0) d.teamExp = 0;
        TSG.syncPartyToTeamLevel(d);
      }
      // Task 001 · StoryState 向后兼容归一化
      if (TSG.StoryState && typeof TSG.StoryState.normalize === 'function') {
        d.storyState = TSG.StoryState.normalize(d.storyState).toPlain();
      } else if (!d.storyState || typeof d.storyState !== 'object') {
        d.storyState = { version: 1, flags: {}, if_metrics: { loyalty: 0, mercy: 0, renown: 0, hubris: 0 }, epitaph_gallery: [], completedEvents: [], debt_to_cao: 100 };
      }
      // TASK-19.3-WIRE · 旧档已故将领显式 dead_* 标志位非破坏补齐（保留原有 IF 指标与城池归属）
      if (d.storyState && d.storyState.flags && typeof d.storyState.flags === 'object') {
        var sf = d.storyState.flags;
        if (sf.played_cutscene_EV_02 && sf.a1_e02_guan_zhang_recruited) {
          const done = d.storyState.completedEvents ||= [];
          if (!done.includes('A1_E02_REC_GUAN_ZHANG')) done.push('A1_E02_REC_GUAN_ZHANG');
          sf.played_event_A1_E02_REC_GUAN_ZHANG = true;
        }
        // 旧版剑阁与绵竹共用一个胜场。仅首次迁移补齐，避免新版过剑阁即跳过绵竹。
        for(const id of ['hanjin_escort','wulin_camp','wancheng_line']){
          delete sf[id];
          delete sf['won_'+id];
          delete sf['sub_'+id+'_done'];
        }
        delete sf.won_hanjin;
        delete sf.won_wulin;
        delete sf.won_wancheng;
        if(!sf.route54&&sf.won_jiange)sf.won_mianzhu=true;
        sf.route54=true;
        if (sf.a2_e05_pangtong_deceased) sf.dead_pang_tong = true;
        if (sf.a2_e08_guan_family_deceased || sf.dead_guan_family) sf.dead_guan_yu = true;
        if (sf.a2_e09_zhangfei_deceased || sf.epitaph_zhang_fei_unlocked) sf.dead_zhang_fei = true;
        if (sf.epitaph_zhao_yun_unlocked) sf.dead_zhao_yun = true;
        if (sf.epitaph_zhuge_liang_unlocked || (sf.act3_cleared && d.townOwners?.wuzhang==='shu')) sf.dead_zhuge_liang = true;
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
          var rawVal = d.exploredDungeon[dk];
          if (dk === '__proto__') return;
          var dSeen = Object.create(null);
          var dList = [];
          if (typeof rawVal === 'string' && rawVal.indexOf('bmp:') === 0) {
            // TASK-32.1 · 解压紧凑行位图迷雾（bmp:y:hexMask;...）还原运行时数组
            var rowsB = rawVal.slice(4).split(';');
            for (var rbi = 0; rbi < rowsB.length; rbi++) {
              if (!rowsB[rbi]) continue;
              var partsB = rowsB[rbi].split(':');
              if (partsB.length !== 2) continue;
              var ryB = partsB[0];
              if (!validCoord(ryB)) continue;
              var words = partsB[1].split('.');
              for (var wi = 0; wi < words.length && wi * 30 <= MAX_COORD && dList.length < MAX_FOG; wi++) {
                if (!/^[0-9a-z]{1,6}$/i.test(words[wi])) continue;
                var mask = parseInt(words[wi], 36);
                if (!isFinite(mask) || mask <= 0 || mask >= 1073741824) continue;
                var baseX = wi * 30;
                for (var bit = 0; bit < 30; bit++) {
                  if (baseX + bit <= MAX_COORD && dList.length < MAX_FOG && (mask & (1 << bit))) {
                    var ekB = (baseX + bit) + ',' + ryB;
                    if (!dSeen[ekB]) { dSeen[ekB] = true; dList.push(ekB); }
                  }
                }
              }
            }
            edClean[dk] = dList;
            return;
          }
          if (typeof rawVal === 'string' && rawVal.indexOf('rle:') === 0) {
            // agy #14 · 解压紧凑行游程迷雾（rle:y:x1-x2,x3;...）还原运行时数组
            var rowsR = rawVal.slice(4).split(';');
            var expanded = 0;
            for (var ri = 0; ri < rowsR.length; ri++) {
              if (!rowsR[ri]) continue;
              var partsR = rowsR[ri].split(':');
              if (partsR.length !== 2) continue;
              var ryR = partsR[0];
              if (!validCoord(ryR)) continue;
              var segs = partsR[1].split(',');
              for (var si = 0; si < segs.length; si++) {
                if (expanded >= MAX_FOG * 2 || dList.length >= MAX_FOG) break;
                var endpoints = segs[si].split('-');
                if (endpoints.length > 2 || !endpoints.every(validCoord)) continue;
                var dash = segs[si].indexOf('-');
                if (dash > 0) {
                  var aR = parseInt(segs[si].slice(0, dash), 10);
                  var bR = parseInt(segs[si].slice(dash + 1), 10);
                  if (isFinite(aR) && isFinite(bR)) {
                    expanded += Math.max(0, bR - aR + 1);
                    for (var xR = aR; xR <= bR && dList.length < MAX_FOG; xR++) {
                      var ekR = xR + ',' + ryR;
                      if (!dSeen[ekR]) { dSeen[ekR] = true; dList.push(ekR); }
                    }
                  }
                } else {
                  var xS = parseInt(segs[si], 10);
                  if (isFinite(xS)) {
                    var ekS = xS + ',' + ryR;
                    if (!dSeen[ekS]) { dSeen[ekS] = true; dList.push(ekS); }
                  }
                }
              }
            }
            edClean[dk] = dList;
            return;
          }
          if (!Array.isArray(rawVal)) return;
          for (var edi = 0; edi < rawVal.length; edi++) {
            var ek = rawVal[edi];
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
      if (!d.visitedSteles || typeof d.visitedSteles !== 'object' || Array.isArray(d.visitedSteles)) d.visitedSteles = {};
      if (!d.seenMemorials || typeof d.seenMemorials !== 'object' || Array.isArray(d.seenMemorials)) d.seenMemorials = {};
      if (!d.officerMerits || typeof d.officerMerits !== 'object' || Array.isArray(d.officerMerits)) d.officerMerits = {};
      if (!d.errandQuests || typeof d.errandQuests !== 'object' || Array.isArray(d.errandQuests)) d.errandQuests = {};
      if (typeof d.trainingTownId !== 'string') d.trainingTownId = '';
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
      if (typeof d.prologueCompleted !== 'boolean') d.prologueCompleted = true;
      if (!isPlainObject(d.villageQuestsDone)) d.villageQuestsDone = {};
      if (!isPlainObject(d.retiredGenerals)) d.retiredGenerals = {};
      if (!isPlainObject(d.seenPovStories)) d.seenPovStories = {};
      if (!isPlainObject(d.seenAllstarDialogues)) d.seenAllstarDialogues = {};
      if (!isPlainObject(d.seenTriggerDialogues)) d.seenTriggerDialogues = {};
      if (d.storyState && d.storyState.flags && d.storyState.flags.zhuge_survived) {
        d.storyState.flags.dead_zhuge_liang = false;
        d.storyState.flags.epitaph_zhuge_liang_unlocked = false;
      }
      TSG.CampaignRoute?.reconcile(d);
      if (typeof repairRoster === 'function') repairRoster(d);
      return d;
    },

    invalidateSlots: function () { this._labels = null; },
    tickClock(state,seconds){
      if(state)playClock.set(state,(playClock.get(state)||0)+seconds);
    },
    slotCard(slot){
      const title=this.slotLabel(slot),info=this._cards?.[slot];
      if(!info)return {label:title,detail:'—'};
      const t=info.seconds;
      const duration=t==null?'未记录':Math.floor(t/3600)+'时'+String(Math.floor(t/60)%60).padStart(2,'0')+'分';
      const rBadge = '[' + (info.routeLabel || (info.campaignRoute === 'fantasy' ? 'IF' : '史诗')) + '] ';
      return {label:title+'  '+rBadge+info.chapterTitle,detail:'等级 '+info.level+'　·　时长 '+duration+'　·　'+info.place+'　·　'+info.gold+' 金',leadIds:info.leadIds||[]};
    },

    slotProblem: function (slot) {
      try {
        var raw = getStorage().getItem(this.getKey(slot));
        if (raw == null) return '空栏';
        var parsed = JSON.parse(raw);
        if (!isSupportedVersion(parsed.version)) return '版本不兼容';
        return this.validateSlotPayload(parsed).ok ? '' : '损坏';
      } catch (e) { return '损坏或不可读'; }
    },

    slotLabel: function (slot, detailed) {
      if (!this._labels) {
        var labels = {}, newest = -1, newestSlot;
        this._details = {};
        this._cards = {};
        ['auto',1,2,3].forEach(function (key) {
          var summary = this.getSummary(key);
          this._cards[key]=summary;
          var prefix = key === 'auto' ? '自动档' : '手动 ' + key;
          if (!summary) labels[key] = prefix + ' · ' + this.slotProblem(key);
          else {
            var diff = (TSG.DIFFICULTIES || {})[summary.difficulty];
            labels[key] = prefix + '  第' + summary.chapterNum + '章 ' + (diff ? diff.name : '普通') + '  ' + summary.savedAt;
            this._details[key] = '  ' + summary.chapterTitle + '  ' + summary.gold + '金';
            var stamp = summary.timestamp || Date.parse(summary.savedAt);
            if (stamp > newest) { newest = stamp; newestSlot = key; }
          }
        },this);
        if (newestSlot != null) labels[newestSlot] = '★ ' + labels[newestSlot];
        this._labels = labels;
      }
      return this._labels[slot] + (detailed && this._details[slot] || '');
    },

    confirmSlot: function (slot, state, write) {
      this.invalidateSlots();
      var problem = this.slotProblem(slot);
      if (write && problem === '空栏') return true;
      if (!write && !state) return true;
      if (typeof window.confirm !== 'function') return !problem;
      var prompt = write ? '覆盖此栏位？' : '放弃未保存的进度并读取？将返回世界地图。';
      if (write && problem) prompt = '存档' + problem + '，建议先在设置导出备份。仍要覆盖？';
      return window.confirm(prompt + '\n当前第' + (state.chapterIdx + 1) + '章 · ' + state.gold + ' 金\n' + this.slotLabel(slot,true));
    },

    save: function (slot, state) {
      this.invalidateSlots();
      var prior = slot === 'auto' ? this.slotProblem(slot) : '';
      var ok = (!prior || prior === '空栏') && this.writeSlot(slot,state);
      if (slot === 'auto') {
        var changed = this.autoFailed !== !ok;
        this.autoFailed = !ok;
        if (changed && TSG.Game && TSG.Game.toast && typeof document !== 'undefined') {
          if (!ok) TSG.Game.toast('自动存档失败，请从设置导出备份');
          else if (this._warned) TSG.Game.toast('自动存档已恢复');
          this._warned = !ok;
        }
      }
      return ok;
    },

    writeSlot: function (slot, state) {
      if(TSG.Game?._prologueBackup && state===TSG.Game.state)state=TSG.Game._prologueBackup;
      if (!state || !Array.isArray(state.party) || !state.party.some(function (g) { return g && g.soldiers > 0; })) return false;
      if (state.party.concat(state.reserves || []).some(function (g) {
        return !g || !Number.isInteger(g.soldiers) || g.soldiers < 0;
      })) return false;
      if (state.chapterIdx != null && (!Number.isInteger(state.chapterIdx) ||
          state.chapterIdx < 0 || state.chapterIdx >= TSG.CHAPTERS.length)) return false;
      try {
        var st = getStorage();
        if (!st || typeof st.setItem !== 'function') return false;
        var key = this.getKey(slot);
        var clonedData = JSON.parse(JSON.stringify(state));
        // TASK-32.1 · 落盘时将 exploredDungeon 压缩为行位图（bmp:y:base36Words;...），大幅缩减 localStorage 体积
        if (clonedData.exploredDungeon && typeof clonedData.exploredDungeon === 'object') {
          Object.keys(clonedData.exploredDungeon).forEach(function (dk) {
            var arr = clonedData.exploredDungeon[dk];
            if (!Array.isArray(arr) || arr.length < 16) return;
            var byRow = {};
            for (var i = 0; i < arr.length; i++) {
              var sp = String(arr[i]).split(',');
              if (sp.length !== 2 || !sp.every(validCoord)) continue;
              var rx = parseInt(sp[0], 10), ry = parseInt(sp[1], 10);
              if (!isFinite(rx) || !isFinite(ry) || rx < 0) continue;
              if (!byRow[ry]) byRow[ry] = [];
              var wIdx = Math.floor(rx / 30);
              while (byRow[ry].length <= wIdx) byRow[ry].push(0);
              byRow[ry][wIdx] |= (1 << (rx % 30));
            }
            var rowStrs = [];
            Object.keys(byRow).sort(function (a, b) { return a - b; }).forEach(function (rk) {
              var words = byRow[rk].map(function (m) { return m ? m.toString(36) : ''; });
              rowStrs.push(rk + ':' + words.join('.'));
            });
            clonedData.exploredDungeon[dk] = 'bmp:' + rowStrs.join(';');
          });
        }
        var payload = {
          version: 2,
          timestamp: Date.now(),
          savedAt: new Date().toLocaleString('zh-CN'),
          data: clonedData,
        };
        var serialized = JSON.stringify(payload);
        var res = st.setItem(key, serialized);
        if (res === false) return false;
        if (typeof st.getItem === 'function' && st.getItem(key) !== serialized) return false;
        if(playClock.has(state)){
          try{st.setItem('tsg_ui_clock_'+slot,JSON.stringify({stamp:payload.timestamp,seconds:playClock.get(state)}))}catch(e){}
        }
        return true;
      } catch (e) {
        return false;
      }
    },

    load: function (slot) {
      try {
        var st = getStorage();
        if (!st || typeof st.getItem !== 'function') return null;
        var raw = st.getItem(this.getKey(slot));
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        var check = this.validateSlotPayload(parsed, true);
        if (!check.ok) return null;
        var norm = check.state;
        if (norm && TSG.Branch && TSG.Branch.recoverIfCorrupted) {
          TSG.Branch.recoverIfCorrupted(norm);
        }
        if(norm)playClock.set(norm,readClock(slot,parsed.timestamp)||0);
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
        var vRes = this.validateSlotPayload(parsed, true);
        if (!vRes.ok) return null;
        var d = vRes.state;
        if (!d) return null;
        var chIdx = d.chapterIdx || 0;
        var ch = TSG.CHAPTERS[chIdx];
        var owned = Object.keys(d.townOwners || {}).filter(function (k) {
          return TSG.TOWNS[k] && d.townOwners[k] === 'shu';
        }).length;
        return {
          timestamp: parsed.timestamp,
          difficulty: d.difficulty || 'normal',
          savedAt: parsed.savedAt || '',
          factionName: TSG.PROTAGONIST.name,
          campaignRoute:d.campaignRoute,
          routeLabel: d.campaignRoute === 'fantasy' ? 'IF' : '史诗',
          chapterNum: ch.num,
          chapterYear: ch.year,
          chapterTitle: ch.title,
          level:d.teamLv||d.party?.[0]?.lv||1,
          seconds:readClock(slot,parsed.timestamp),
          leadIds: Array.isArray(d.party) ? d.party.slice(0, 3).map(function (g) { return g && g.id; }).filter(Boolean) : [],
          place:Object.values(TSG.TOWNS).find(t=>t.x===d.playerX&&t.y===d.playerY)?.name||
            (d.playerX!=null?'野外 ('+d.playerX+','+d.playerY+')':'驻地 '+(TSG.TOWNS[d.lastTownId]?.name||'未知')),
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
      this.invalidateSlots();
      try {
        var st = getStorage();
        if (!st || typeof st.removeItem !== 'function') return false;
        var key = this.getKey(slot);
        if (st.removeItem(key) === false || (st.getItem && st.getItem(key) != null)) return false;
        try { st.removeItem('tsg_ui_clock_' + slot); } catch (ignored) {}
        return true;
      } catch (e) {
        return false;
      }
    },

    saveSettings: function (s) {
      try {
        var st = getStorage();
        if (!st || typeof st.setItem !== 'function' || !isPlainObject(s)) return false;
        var key = 'tsg_fc_settings_v1';
        var serialized = JSON.stringify(cleanSettings(s));
        var res = st.setItem(key, serialized);
        if (res === false) return false;
        if (typeof st.getItem === 'function' && st.getItem(key) !== serialized) return false;
        return true;
      } catch (e) {
        return false;
      }
    },

    loadSettings: function () {
      try {
        var st = getStorage();
        if (!st || typeof st.getItem !== 'function') return null;
        var raw = st.getItem('tsg_fc_settings_v1');
        if (!raw) return null;
        var s = JSON.parse(raw);
        if (!isPlainObject(s)) return null;
        return cleanSettings(s);
      } catch (e) {
        return null;
      }
    },

    exportAllJSON: function () {
      var slots = ['auto', 1, 2, 3];
      var saves = {}, unreadable = {};
      var self = this;
      var st = getStorage();
      slots.forEach(function (slot) {
        try {
          if (!st || !st.getItem) throw new Error('storage unavailable');
          var raw = st.getItem(self.getKey(slot));
          if (raw != null) {
            try {
              var payload = JSON.parse(raw);
              if (self.validateSlotPayload(payload).ok) saves[String(slot)] = payload;
              else unreadable[String(slot)] = raw;
            }
            catch (err) { unreadable[String(slot)] = raw; }
          }
        } catch (e) { throw new Error('无法读取栏位 ' + slot); }
      });
      var settings = this.loadSettings() || (TSG.SETTINGS ? Object.assign({}, TSG.SETTINGS) : null);
      var savesStr = JSON.stringify(saves);
      var fnv = 2166136261;
      for (var fi = 0; fi < savesStr.length; fi++) {
        fnv ^= savesStr.charCodeAt(fi);
        fnv = Math.imul(fnv, 16777619) >>> 0;
      }
      return JSON.stringify({
        app: 'tsg_fc',
        version: 2,
        schemaVersion: 2,
        releaseName: (typeof window !== 'undefined' && window.TSG_RELEASE_NAME) ? window.TSG_RELEASE_NAME : 'v1.2.0-stable',
        checksum: ('00000000' + fnv.toString(16)).slice(-8),
        exportedAt: new Date().toISOString(),
        settings: settings,
        saves: saves,
        unreadable: unreadable,
      }, null, 2);
    },

    importAllJSON: function (rawStr) {
      this.invalidateSlots();
      var obj;
      try {
        obj = JSON.parse(String(rawStr).replace(/^\uFEFF/, ''));
      } catch (e) {
        return { ok: false, error: 'JSON 解析失败（文件可能损坏或被截断）' };
      }
      if (!isPlainObject(obj) || obj.app !== 'tsg_fc' || !isSupportedVersion(obj.version) ||
          !isPlainObject(obj.saves) || (obj.settings != null && !isPlainObject(obj.settings))) {
        return { ok: false, error: '存档文件格式或版本不兼容' };
      }
      if (Object.prototype.hasOwnProperty.call(obj, 'checksum')) {
        if (typeof obj.checksum !== 'string' || !/^[0-9a-f]{8}$/i.test(obj.checksum)) {
          return { ok: false, error: '备份校验码格式错误，未覆盖存档' };
        }
        var checkStr = JSON.stringify(obj.saves);
        var cFnv = 2166136261;
        for (var ci = 0; ci < checkStr.length; ci++) {
          cFnv ^= checkStr.charCodeAt(ci);
          cFnv = Math.imul(cFnv, 16777619) >>> 0;
        }
        var calcHex = ('00000000' + cFnv.toString(16)).slice(-8);
        if (calcHex !== obj.checksum.toLowerCase()) {
          return { ok: false, error: '存档备份校验失败（内容已被篡改或截断），未覆盖现有存档' };
        }
      }

      // 全部栏位预检通过后才允许写入；迁移仅在深拷贝副本上试跑，不修改备份原文
      var changes = [];
      var slots = ['auto', '1', '2', '3'];
      for (var i = 0; i < slots.length; i++) {
        var slot = slots[i];
        if (!Object.prototype.hasOwnProperty.call(obj.saves, slot)) continue;
        var payload = obj.saves[slot];
        var check = this.validateSlotPayload(payload);
        if (!check.ok) {
          return { ok: false, error: '栏位 ' + slot + ' 数据无效（' + check.error + '），未覆盖存档' };
        }
        var slotKey = slot === 'auto' ? 'auto' : parseInt(slot, 10);
        changes.push({ key: this.getKey(slotKey), value: JSON.stringify(payload) });
      }
      var count = changes.length;
      if (!count) return { ok: false, error: '备份中没有可导入的存档' };
      var settings = obj.settings ? cleanSettings(Object.assign({}, TSG.SETTINGS, this.loadSettings(), obj.settings)) : null;
      if (settings) changes.push({ key: 'tsg_fc_settings_v1', value: JSON.stringify(settings) });

      var pInfo = this.getPersistenceInfo();
      var st = getStorage();
      if (!st || typeof st.setItem !== 'function' || typeof st.getItem !== 'function') {
        return { ok: false, error: '存储不可用' };
      }
      if (typeof st.forImport === 'function') st = st.forImport();
      if (!st || typeof st.setItem !== 'function' || typeof st.getItem !== 'function') {
        return { ok: false, error: '存储不可用' };
      }

      for (var bi = 0; bi < changes.length; bi++) {
        try {
          var bv = st.getItem(changes[bi].key);
          changes[bi].before = (bv === undefined ? null : bv);
        } catch (readErr) {
          return { ok: false, error: '读取现有存档失败，已取消导入' };
        }
      }

      // 若需要新建栏位但后端不支持 removeItem，在首写前立即拦截，杜绝半截写入残留
      var createsNewKey = changes.some(function (entry) { return entry.before == null; });
      var backendCanRemove = (TSG.StorageAdapter && st === TSG.StorageAdapter && typeof TSG.StorageAdapter.canRemove === 'function')
        ? TSG.StorageAdapter.canRemove()
        : (typeof st.removeItem === 'function');
      if (createsNewKey && !backendCanRemove) {
        return { ok: false, error: '当前存储后端不支持删除回滚，为防写入残留已取消导入' };
      }

      var written = 0;
      try {
        while (written < changes.length) {
          var entry = changes[written];
          if ((st.getItem(entry.key) ?? null) !== entry.before) throw new Error('slot changed');
          written++;
          var wr = st.setItem(entry.key, entry.value);
          if (wr === false || st.getItem(entry.key) !== entry.value) {
            throw new Error('write failed');
          }
        }
      } catch (e) {
        var restored = true;
        while (written > 0) {
          var prev = changes[--written];
          try {
            var cur = st.getItem(prev.key);
            if ((cur === undefined ? null : cur) === prev.before) continue;
            if (prev.before == null) {
              if (typeof st.removeItem !== 'function') { restored = false; continue; }
              var rm = st.removeItem(prev.key);
              if (rm === false) restored = false;
            } else {
              var rr = st.setItem(prev.key, prev.before);
              if (rr === false) restored = false;
            }
            var after = st.getItem(prev.key);
            if ((after === undefined ? null : after) !== prev.before) restored = false;
          } catch (restoreError) {
            restored = false;
          }
        }
        return {
          ok: false,
          restored: restored,
          error: restored ? '存储失败，原存档未改变' : '恢复不完整，请检查各栏位和设置',
        };
      }

      if (settings && TSG.SETTINGS) Object.assign(TSG.SETTINGS, settings);
      return {
        ok: true,
        count: count,
        persistent: pInfo.persistent,
        warning: pInfo.persistent ? null : '当前无持久存储，导入结果仅在本次会话有效',
      };
    },

    // 仅合并本机双卷收藏，绝不把另一条线的旗标写入当前存档。
    endingVolumes: function (flags) {
      try {
        const store = getStorage(), key = 'tsg_story_volumes_v1';
        let mask = Number(store.getItem(key)) & 3;
        if (flags?.ending_reached && !!flags.ev_11_done !== !!flags.ev_12_done) {
          mask |= flags.ev_11_done ? 1 : 2;
          store.setItem(key,String(mask));
        }
        return mask;
      } catch (_) { return 0; }
    },

    markCleared: function () {
      try {
        var st = getStorage();
        if (!st || typeof st.setItem !== 'function') return false;
        var res = st.setItem('tsg_fc_cleared_v1', '1');
        if (res === false) return false;
        if (typeof st.getItem === 'function' && st.getItem('tsg_fc_cleared_v1') !== '1') return false;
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
