(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P3-4 · 外延名册与 [将录] 索引（零破坏旧存档、复用既有立绘/头像降级管线）
  // ══════════════════════════════════════════════════════════════
  var GENERIC_TROOP_IDS = {
    shanzei: true,
    huangjin: true,
    xiliang: true,
    jingbing: true,
    shuijun: true,
    jinbing: true,
    hubao: true,
    qibing: true,
    shanyue_sub: true,
  };

  TSG.ROSTER_EXT = {
    zhugejin: {
      id: 'zhugejin', name: '诸葛瑾', courtesy: '字子瑜 · 大将军', faction: 'wu', era: '赤壁/江东',
      str: 56, int: 86, spd: 68, troopType: 'str', weaponType: 'fan', color: '#45b868',
      bio: '诸葛亮长兄，仕吴厚重弘雅，公私分明，维系孙刘微薄旧谊。', isExt: true,
    },
    luxun: {
      id: 'luxun', name: '陆逊', courtesy: '字伯言 · 丞相', faction: 'wu', era: '江东/夷陵',
      str: 70, int: 96, spd: 84, troopType: 'str', weaponType: 'sword', color: '#38bdf8',
      bio: '吴郡大族，早年平丹阳山越，夷陵火烧连营破刘备，石亭再破曹休。', isExt: true,
    },
    lumeng: {
      id: 'lumeng', name: '吕蒙', courtesy: '字子明 · 南郡太守', faction: 'wu', era: '江东/荆州',
      str: 84, int: 86, spd: 78, troopType: 'nav', weaponType: 'blade', color: '#2e8f48',
      bio: '汝南富陂人，折节读书成大将，白衣渡江奇袭荆州，使东吴达疆域巅峰。', isExt: true,
    },
    xiahouba: {
      id: 'xiahouba', name: '夏侯霸', courtesy: '字仲权 · 车骑将军', faction: 'shu', era: '陇右/北伐',
      str: 86, int: 68, spd: 78, troopType: 'cav', weaponType: 'spear', color: '#C8A252',
      bio: '夏侯渊次子，高平陵之变后南奔归蜀，助姜维北伐陇右。', isExt: true,
    },
    guohuai: {
      id: 'guohuai', name: '郭淮', courtesy: '字伯济 · 车骑将军', faction: 'wei', era: '雍凉/北伐',
      str: 80, int: 84, spd: 76, troopType: 'inf', weaponType: 'spear', color: '#5C7699',
      bio: '太原阳曲人，镇守雍凉三十余年，极擅抚定羌胡，曹魏关陇支柱。', isExt: true,
    },
    menghuo: {
      id: 'menghuo', name: '孟获', courtesy: '南中夷帅 · 御史中丞', faction: 'qun', era: '南中',
      str: 88, int: 54, spd: 70, troopType: 'inf', weaponType: 'blade', color: '#B83B2A',
      bio: '建宁豪强，随雍闿叛蜀，武侯攻心收服后自治南中，终蜀之世不复反。', isExt: true,
    },
    tianyu: {
      id: 'tianyu', name: '田豫', courtesy: '字国让 · 护乌丸校尉', faction: 'wei', era: '幽燕/北疆',
      str: 78, int: 82, spd: 76, troopType: 'cav', weaponType: 'spear', color: '#6E8FA3',
      bio: '渔阳雍奴人，早年曾随刘备，后守北疆破鲜卑、乌桓，清节闻名曹魏。', isExt: true,
    },
    dengai: {
      id: 'dengai', name: '邓艾', courtesy: '字士载 · 太尉', faction: 'wei', era: '陇右/入蜀',
      str: 82, int: 92, spd: 82, troopType: 'cav', weaponType: 'spear', color: '#5C7699',
      bio: '义阳棘阳人，精水利屯田，陇右屡破姜维，孤军偷渡阴平直逼成都。', isExt: true,
    },
    lukang: {
      id: 'lukang', name: '陆抗', courtesy: '字幼节 · 大司马', faction: 'wu', era: '西陵/归晋',
      str: 76, int: 92, spd: 80, troopType: 'nav', weaponType: 'sword', color: '#5A8F7B',
      bio: '陆逊次子，西陵大破晋军，与羊祜互赠药酒，留“羊陆之交”佳话。', isExt: true,
    },
    wudang: {
      id: 'wudang', name: '无当飞军', courtesy: '南中精锐 · 劲旅', faction: 'shu', era: '南中/北伐',
      str: 82, int: 66, spd: 84, troopType: 'arc', weaponType: 'bow', color: '#5A8F7B',
      bio: '诸葛亮平定南中后择夷汉壮勇编练，善山战守险，由王平统领镇守汉中。', isExt: true,
    },
    qiangdi: {
      id: 'qiangdi', name: '羌氐义军', courtesy: '陇右援骑 · 劲旅', faction: 'shu', era: '陇右/北伐',
      str: 84, int: 56, spd: 88, troopType: 'cav', weaponType: 'spear', color: '#C8A252',
      bio: '姜维北伐时联络的关陇羌氐部曲，往来险道如飞，屡扰曹魏西线防备。', isExt: true,
    },
    duyu: {
      id: 'duyu', name: '杜预', courtesy: '字元凯 · 镇南大将军', faction: 'jin', era: '归晋',
      str: 66, int: 94, spd: 76, troopType: 'str', weaponType: 'sword', color: '#7E6B99',
      bio: '京兆杜陵人，号“杜武库”，太康元年力主伐吴，终结三国百年分裂。', isExt: true,
    },
    shanyue: {
      id: 'shanyue', name: '山越首领', courtesy: '丹阳山豪 · 地方', faction: 'qun', era: '江东平越',
      str: 78, int: 52, spd: 76, troopType: 'inf', weaponType: 'blade', color: '#8C6D32',
      bio: '盘踞丹阳、会稽群山的古越部族首领，与东吴拉锯数十年。', isExt: true,
    },
    yongkai: {
      id: 'yongkai', name: '雍闿', courtesy: '益州郡豪强 · 南中', faction: 'qun', era: '南中',
      str: 72, int: 68, spd: 70, troopType: 'inf', weaponType: 'sword', color: '#8C6D32',
      bio: '汉末益州郡豪族，先主崩后联络孟获起兵南中，终为夷帅高定部所杀。', isExt: true,
    },
    pangtong: {
      id: 'pangtong', name: '庞统', courtesy: '字士元 · 军师中郎将', faction: 'shu', era: '赤壁/入蜀',
      str: 48, int: 96, spd: 74, troopType: 'str', weaponType: 'fan', color: '#5A8F7B',
      bio: '襄阳人，号“凤雏”，与诸葛亮齐名。献策取益州，惜于围攻雒城时中流矢卒。', isExt: true,
    },
    huangyueying: {
      id: 'huangyueying', name: '黄月英', courtesy: '沔南奇女 · 机巧', faction: 'shu', era: '隆中/北伐',
      str: 46, int: 94, spd: 72, troopType: 'str', weaponType: 'fan', color: '#5A8F7B',
      bio: '黄承彦之女，诸葛亮之妻，精天文地理与木牛流马机巧之学。', isExt: true,
    },
    tianchou: {
      id: 'tianchou', name: '田畴', courtesy: '字子泰 · 议郎', faction: 'qun', era: '幽燕/白狼山',
      str: 74, int: 84, spd: 82, troopType: 'cav', weaponType: 'sword', color: '#8C6D32',
      bio: '右北平无终人，率宗族耕守徐无山，拒封侯爵，以节义闻名北疆。', isExt: true,
    },
  };

  TSG.Roster = {
    isGenericId: function (id) {
      return !!(id && GENERIC_TROOP_IDS[id]);
    },

    normalizeId: function (id) {
      if (typeof id !== 'string' || !id) return '';
      if (TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') {
        return TSG.Assets.resolveAssetId(id);
      }
      return id;
    },

    getFullCatalogEntries: function () {
      if (TSG.RosterCatalog && typeof TSG.RosterCatalog.getAll === 'function') {
        return TSG.RosterCatalog.getAll();
      }
      return this.getAllEntries();
    },

    ensureStatusMaps: function (state) {
      if (!state) return { seen: {}, status: {} };
      state.rosterSeen = (state.rosterSeen && typeof state.rosterSeen === 'object' && !Array.isArray(state.rosterSeen))
        ? state.rosterSeen
        : {};
      state.rosterStatus = (state.rosterStatus && typeof state.rosterStatus === 'object' && !Array.isArray(state.rosterStatus))
        ? state.rosterStatus
        : {};
      return { seen: state.rosterSeen, status: state.rosterStatus };
    },

    markStatus: function (state, ids, stage) {
      if (!state || !ids) return 0;
      var maps = this.ensureStatusMaps(state);
      var st = (stage === 'recruited' || stage === 'fought') ? stage : 'appeared';
      var arr = Array.isArray(ids) ? ids : [ids];
      var changed = 0;
      var self = this;
      arr.forEach(function (rawId) {
        var id = self.normalizeId(rawId);
        if (!id || GENERIC_TROOP_IDS[id]) return;
        var cur = maps.status[id];
        if (!cur || typeof cur !== 'object') {
          cur = { appeared: false, fought: false, recruited: false };
          maps.status[id] = cur;
        }
        var dirty = false;
        if (!cur.appeared) { cur.appeared = true; dirty = true; }
        if (st === 'fought' && !cur.fought) { cur.fought = true; dirty = true; }
        if (st === 'recruited' && !cur.recruited) { cur.recruited = true; dirty = true; }
        if (!maps.seen[id]) { maps.seen[id] = true; dirty = true; }
        if (dirty) changed++;
      });
      return changed;
    },

    getAllEntries: function () {
      var list = [];
      var seen = {};
      var bios = TSG.CHARACTER_BIOS || {};
      var core = TSG.GENERALS || {};
      Object.keys(core).forEach(function (id) {
        if (core[id]?.archetype || GENERIC_TROOP_IDS[id] || seen[id]) return;
        var g = core[id];
        if (!g || !g.name) return;
        seen[id] = true;
        var bioObj = bios[id] || {};
        list.push({
          id: id,
          name: g.name,
          courtesy: bioObj.title || '',
          faction: g.faction || 'qun',
          str: g.str || 60,
          int: g.int || 60,
          spd: g.spd || 60,
          troopType: (TSG.getTroopType ? TSG.getTroopType(g) : (g.troopType || 'inf')),
          weaponType: g.weaponType || 'sword',
          color: g.color || '#C8A252',
          bio: bioObj.bio || g.bio || '史册略载其名，待后世补注。',
          isExt: false,
        });
      });
      var ext = TSG.ROSTER_EXT || {};
      Object.keys(ext).forEach(function (id) {
        if (seen[id]) return;
        var e = ext[id];
        if (!e || !e.name) return;
        seen[id] = true;
        var bioObj = bios[id] || {};
        list.push({
          id: id,
          name: e.name,
          courtesy: e.courtesy || bioObj.title || '',
          faction: e.faction || 'qun',
          era: e.era || '',
          str: e.str || 60,
          int: e.int || 60,
          spd: e.spd || 60,
          troopType: e.troopType || 'inf',
          weaponType: e.weaponType || 'sword',
          color: e.color || '#C8A252',
          bio: bioObj.bio || e.bio || '史册略载其名，待后世补注。',
          isExt: true,
        });
      });
      return list;
    },

    markSeen: function (state, ids, stage) {
      return this.markStatus(state, ids, stage || 'appeared');
    },

    isUnlocked: function (state, id) {
      if (!state || !id) return false;
      var norm = this.normalizeId(id);
      if (!norm || GENERIC_TROOP_IDS[norm]) return false;
      if (state.rosterSeen && (state.rosterSeen[norm] || state.rosterSeen[id])) return true;
      var st = state.rosterStatus && (state.rosterStatus[norm] || state.rosterStatus[id]);
      return !!(st && (st.appeared || st.fought || st.recruited));
    },

    getStatus: function (state, id) {
      if (!state || !id) return { appeared: false, fought: false, recruited: false };
      var norm = this.normalizeId(id);
      var st = (state.rosterStatus && (state.rosterStatus[norm] || state.rosterStatus[id])) || null;
      var seenFlag = !!(state.rosterSeen && (state.rosterSeen[norm] || state.rosterSeen[id]));
      return {
        appeared: !!(seenFlag || (st && (st.appeared || st.fought || st.recruited))),
        fought: !!(st && st.fought),
        recruited: !!(st && st.recruited),
      };
    },

    getStatusBadge: function (state, id) {
      var st = this.getStatus(state, id);
      if (st.recruited) return { key: 'recruited', label: '已招募', color: '#5A8F7B' };
      if (st.fought) return { key: 'fought', label: '已交战', color: '#B83B2A' };
      if (st.appeared) return { key: 'appeared', label: '已登场', color: '#C8A252' };
      return null;
    },

    syncFromState: function (state) {
      if (!state) return 0;
      var maps = this.ensureStatusMaps(state);
      var changed = 0;
      var recruitedIds = [];
      var appearedIds = [];
      var foughtIds = [];
      (state.party || []).forEach(function (g) { if (g && g.id) recruitedIds.push(g.id); });
      (state.reserves || []).forEach(function (g) { if (g && g.id) recruitedIds.push(g.id); });
      if (state.governors && typeof state.governors === 'object') {
        Object.keys(state.governors).forEach(function (tid) {
          if (state.governors[tid]) appearedIds.push(state.governors[tid]);
        });
      }
      if (Array.isArray(state.completedBranches) && TSG.BRANCHES) {
        state.completedBranches.forEach(function (bid) {
          var br = TSG.BRANCHES[bid];
          if (!br || !Array.isArray(br.stages)) return;
          br.stages.forEach(function (st) {
            (st.party || []).forEach(function (u) { if (u && u.id) appearedIds.push(u.id); });
            (st.enemies || []).forEach(function (u) { if (u && u.id) foughtIds.push(u.id); });
          });
        });
      }
      // 双向同步既有 rosterSeen 与 rosterStatus
      var self = this;
      Object.keys(maps.seen).forEach(function (rid) {
        if (!maps.seen[rid] || GENERIC_TROOP_IDS[rid]) return;
        var norm = self.normalizeId(rid);
        if (!norm || GENERIC_TROOP_IDS[norm]) return;
        if (!maps.status[norm] || typeof maps.status[norm] !== 'object') {
          maps.status[norm] = { appeared: true, fought: false, recruited: false };
          changed++;
        } else if (!maps.status[norm].appeared) {
          maps.status[norm].appeared = true;
          changed++;
        }
      });
      Object.keys(maps.status).forEach(function (rid) {
        var stObj = maps.status[rid];
        if (!stObj || (!stObj.appeared && !stObj.fought && !stObj.recruited)) return;
        var norm = self.normalizeId(rid);
        if (!norm || GENERIC_TROOP_IDS[norm]) return;
        if (!maps.seen[norm]) { maps.seen[norm] = true; changed++; }
      });
      changed += this.markStatus(state, appearedIds, 'appeared');
      changed += this.markStatus(state, foughtIds, 'fought');
      changed += this.markStatus(state, recruitedIds, 'recruited');
      return changed;
    },

    getCounts: function (state) {
      var full = this.getFullCatalogEntries();
      var l1 = this.getAllEntries();
      var seenCount = 0;
      var l1Seen = 0;
      var appeared = 0;
      var fought = 0;
      var recruited = 0;
      for (var i = 0; i < full.length; i++) {
        var e = full[i];
        var st = this.getStatus(state, e.id);
        if (st.appeared || st.fought || st.recruited) {
          seenCount++;
          if (!e.roleTier || e.roleTier === 'L1') l1Seen++;
        }
        if (st.appeared) appeared++;
        if (st.fought) fought++;
        if (st.recruited) recruited++;
      }
      return {
        seen: seenCount,
        total: full.length,
        l1Seen: l1Seen,
        l1Total: l1.length,
        appeared: appeared,
        fought: fought,
        recruited: recruited,
      };
    },

    getCatalogSyncAudit: function () {
      var all = this.getAllEntries();
      var full = this.getFullCatalogEntries();
      var rosterIds = {};
      full.concat(all).forEach(function (e) { if (e && e.id) rosterIds[e.id] = true; });
      var catPortraits = (TSG.Assets && TSG.Assets.CATALOG && TSG.Assets.CATALOG.portraits) || {};
      var catKeys = Object.keys(catPortraits);
      var task14Extra = {};
      if (TSG.Assets && Array.isArray(TSG.Assets.TASK14_PORTRAIT_IDS)) {
        TSG.Assets.TASK14_PORTRAIT_IDS.forEach(function (tid) {
          var norm = TSG.Assets.resolveAssetId ? TSG.Assets.resolveAssetId(tid) : tid;
          if (norm && !rosterIds[norm]) task14Extra[norm] = true;
        });
      }
      var nonGenericCat = catKeys.filter(function (id) { return !GENERIC_TROOP_IDS[id] && !TSG.GENERALS?.[id]?.archetype; });
      var missingInRoster = nonGenericCat.filter(function (id) { return !rosterIds[id] && !task14Extra[id] && !TSG.TownGuests?.find(id); });
      var missingInCatalog = all.map(function (e) { return e.id; }).filter(function (id) { return !catPortraits[id]; });
      var readyPortraitCount = 0;
      nonGenericCat.forEach(function (id) {
        if (catPortraits[id] && catPortraits[id].status === 'ready') readyPortraitCount++;
      });
      return {
        rosterTotal: all.length,
        catalogTotal: catKeys.length,
        catalogNonGenericTotal: nonGenericCat.length,
        catalogTask14ExtraCount: Object.keys(task14Extra).length,
        rosterCatalogTotal: (TSG.RosterCatalog && TSG.RosterCatalog.getStats) ? TSG.RosterCatalog.getStats().total : all.length,
        missingInRoster: missingInRoster,
        missingInCatalog: missingInCatalog,
        readyPortraitCount: readyPortraitCount,
      };
    },
  };
})();
