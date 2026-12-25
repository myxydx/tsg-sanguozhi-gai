(function () {
  window.TSG = window.TSG || {};

  // 本地高清立绘与资产预加载器（兼容 file:// 双击，仅使用 Image + drawImage，严禁 fetch / getImageData）
  // Task 001：精确 MANIFEST 零 404 盲探 + 分批非阻塞预加载 + 全量配对审计
  var PORTRAIT_FILES = {
    caocao: 'assets/portraits/caocao.jpg',
    dengai: 'assets/portraits/dengai.jpg',
    guanyu: 'assets/portraits/guanyu.jpg',
    guohuai: 'assets/portraits/guohuai.jpg',
    liubei: 'assets/portraits/liubei.jpg',
    lumeng: 'assets/portraits/lumeng.jpg',
    luxun: 'assets/portraits/luxun.jpg',
    pangtong: 'assets/portraits/pangtong.jpg',
    simayan: 'assets/portraits/simayan.jpg',
    simayi: 'assets/portraits/simayi.jpg',
    weiyan: 'assets/portraits/weiyan.jpg',
    xiahouba: 'assets/portraits/xiahouba.jpg',
    zhangfei: 'assets/portraits/zhangfei.jpg',
    zhangjiao: 'assets/portraits/zhangjiao.jpg',
    zhangliao: 'assets/portraits/zhangliao.jpg',
    zhaoyun: 'assets/portraits/zhaoyun.jpg',
    zhouyu: 'assets/portraits/zhouyu.jpg',
    zhugejin: 'assets/portraits/zhugejin.jpg',
    zhugeliang: 'assets/portraits/zhugeliang.jpg',
  };

  var PENDING_PORTRAIT_IDS = ['menghuo', 'tianyu', 'lukang', 'wudang', 'qiangdi'];

  var BG_FILES = {
    title_main: 'assets/bg/title_main.jpg',
    battle_siege: 'assets/bg/battle_siege.jpg',
    battle_cave: 'assets/bg/battle_cave.jpg',
    battle_plain: 'assets/bg/battle_plain.jpg',
    battle_forest: 'assets/bg/battle_forest.jpg',
    battle_mountain: 'assets/bg/battle_mountain.jpg',
    battle_water: 'assets/bg/battle_water.jpg',
  };

  var CORE_BATTLE_FILES = {
    liubei_2f: 'assets/battle/liubei_2f.png',
    guanyu_2f: 'assets/battle/guanyu_2f.png',
    zhangfei_2f: 'assets/battle/zhangfei_2f.png',
    zhaoyun_2f: 'assets/battle/zhaoyun_2f.png',
    caocao_2f: 'assets/battle/caocao_2f.png',
    zhugeliang_2f: 'assets/battle/zhugeliang_2f.png',
  };

  var CORE_PORTRAIT_ORDER = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang'];

  // Task 006 · canonical(snake_case) <-> legacy ID 别名映射，杜绝 liu_bei vs liubei 静默回退
  var ID_ALIASES = {
    liu_bei: 'liubei',
    guan_yu: 'guanyu',
    zhang_fei: 'zhangfei',
    zhao_yun: 'zhaoyun',
    cao_cao: 'caocao',
    zhuge_liang: 'zhugeliang',
  };

  var optionalCache = {};
  var loadingPortraits = {};

  function resolveAssetId(id) {
    if (!id) return '';
    var k = String(id);
    return ID_ALIASES[k] || k;
  }

  function getAssetVersion() {
    if (typeof window !== 'undefined' && window.TSG_ASSET_VERSION) {
      return String(window.TSG_ASSET_VERSION);
    }
    return '1.0.9';
  }

  // 仅在 http:/https: 协议下附加缓存穿透版本号，file:// 与无 protocol 无头环境严格跳过
  function withVersion(relPath) {
    if (!relPath || typeof relPath !== 'string') return relPath;
    if (relPath.indexOf('?') >= 0) return relPath;
    if (typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:')) {
      return relPath + '?v=' + encodeURIComponent(getAssetVersion());
    }
    return relPath;
  }

  TSG.Assets = {
    PORTRAIT_IDS: [
      'liubei', 'guanyu', 'zhangfei', 'zhaoyun',
      'zhugeliang', 'pangtong', 'weiyan', 'zhangjiao',
      'caocao', 'zhouyu', 'simayi', 'simayan',
      // P3-2 · 支线与后期新增 12 组角色 ID（未落盘项不盲探 404，自动静默降级至 24×24 像素头像）
      'zhangliao', 'zhugejin', 'luxun', 'lumeng',
      'xiahouba', 'guohuai', 'menghuo', 'tianyu',
      'dengai', 'lukang', 'wudang', 'qiangdi',
    ],
    PENDING_PORTRAIT_IDS: PENDING_PORTRAIT_IDS,
    ID_ALIASES: ID_ALIASES,
    BG_FILES: BG_FILES,
    MANIFEST: {
      bg: BG_FILES,
      portraits: PORTRAIT_FILES,
      pendingPortraits: PENDING_PORTRAIT_IDS,
      battle: CORE_BATTLE_FILES,
      tiles: {},
    },
    portraits: {},
    backgrounds: {},
    pixelCache: {},
    PIXEL_PORTRAIT_SIZE: 64,
    loadedCount: 0,
    failedCount: 0,
    _assetRevision: 0,
    _started: false,
    _drawStats: {
      hdPortraitDraws: 0,
      portraitFallbacks: 0,
      battle2fDraws: 0,
      battleFallbacks: 0,
      onloadRedraws: 0,
      lastPortraitId: null,
      lastBattle2fId: null,
    },

    resetDrawStats: function () {
      this._drawStats = {
        hdPortraitDraws: 0,
        portraitFallbacks: 0,
        battle2fDraws: 0,
        battleFallbacks: 0,
        onloadRedraws: 0,
        lastPortraitId: null,
        lastBattle2fId: null,
      };
    },

    getDrawStats: function () {
      return Object.assign({}, this._drawStats);
    },

    _notifyAssetReady: function () {
      this._assetRevision++;
      if (TSG.Game && typeof TSG.Game.requestRedraw === 'function') {
        try {
          if (TSG.Game.requestRedraw()) {
            this._drawStats.onloadRedraws++;
          }
        } catch (e) {}
      }
    },

    resolveAssetId: resolveAssetId,
    withVersion: withVersion,

    // 统一按 MANIFEST 查询可选资产（未登记不发 404 请求，支持 canonical/legacy 别名与 *_2f 自动匹配）
    get: function (category, key) {
      if (!category || !key) return null;
      var normKey = resolveAssetId(key);
      if (category === 'portraits') {
        var readyP = this.getPortrait(normKey);
        if (readyP) return readyP;
      }
      if (category === 'bg') {
        return this.getBackground(key);
      }
      var bucket = this.MANIFEST && this.MANIFEST[category];
      if (!bucket) return null;
      var path = bucket[key] || bucket[normKey] || (category === 'battle' ? bucket[normKey + '_2f'] : null);
      if (!path || typeof Image === 'undefined') return null;
      var self = this;
      var entry = optionalCache[path];
      if (!entry) {
        entry = { status: 'loading', img: new Image() };
        entry.img.onload = function () {
          entry.status = 'ready';
          self._notifyAssetReady();
        };
        entry.img.onerror = function () {
          entry.status = 'missing';
          self._assetRevision++;
        };
        entry.img.src = withVersion(path);
        optionalCache[path] = entry;
      }
      if (entry.status === 'ready' && entry.img.complete && entry.img.naturalWidth > 0) {
        return entry.img;
      }
      return null;
    },

    // 按需加载单张立绘（用于后续补齐 pendingPortraits 后直接触发，零启动 404）
    loadPortraitOnDemand: function (id, onDone) {
      var normId = resolveAssetId(id);
      if (!normId || typeof Image === 'undefined') {
        if (onDone) onDone(false);
        return false;
      }
      var existing = this.getPortrait(normId);
      if (existing) {
        if (onDone) onDone(true);
        return true;
      }
      if (loadingPortraits[normId]) {
        if (onDone) loadingPortraits[normId].push(onDone);
        return true;
      }
      var self = this;
      var src = (this.MANIFEST && this.MANIFEST.portraits && this.MANIFEST.portraits[normId]) || ('assets/portraits/' + normId + '.jpg');
      loadingPortraits[normId] = onDone ? [onDone] : [];
      var img = new Image();
      img.onload = function () {
        self.portraits[normId] = img;
        self.pixelCache[normId] = null;
        self.getPixelizedPortrait(normId);
        self.loadedCount++;
        var cbs = loadingPortraits[normId] || [];
        delete loadingPortraits[normId];
        self._notifyAssetReady();
        for (var i = 0; i < cbs.length; i++) cbs[i](true);
      };
      img.onerror = function () {
        self.portraits[normId] = null;
        self.failedCount++;
        self._assetRevision++;
        var cbs = loadingPortraits[normId] || [];
        delete loadingPortraits[normId];
        for (var i = 0; i < cbs.length; i++) cbs[i](false);
      };
      img.src = withVersion(src);
      return true;
    },

    // 非阻塞分批预加载：第 1 批仅 title_main，随后优先核心 6 将 *_2f.png(3.4KB) 与核心 6 立绘
    preloadAll: function (onDone) {
      if (this._started) {
        if (onDone) onDone(this.loadedCount);
        return;
      }
      this._started = true;
      var self = this;
      var queue = [];
      var seenPortrait = {};

      if (BG_FILES.title_main) {
        queue.push({ kind: 'bg', key: 'title_main', src: BG_FILES.title_main });
      }
      // 优先加载核心 6 将 2 帧外部战斗精灵表（仅 ~3.4KB）与核心 6 将立绘，避免首战/对话等待后期立绘
      Object.keys(CORE_BATTLE_FILES).forEach(function (bk) {
        queue.push({ kind: 'battle', key: bk, src: CORE_BATTLE_FILES[bk] });
      });
      CORE_PORTRAIT_ORDER.forEach(function (pid) {
        if (PORTRAIT_FILES[pid]) {
          seenPortrait[pid] = true;
          queue.push({ kind: 'portrait', key: pid, src: PORTRAIT_FILES[pid] });
        }
      });
      Object.keys(BG_FILES).forEach(function (bk) {
        if (bk !== 'title_main') queue.push({ kind: 'bg', key: bk, src: BG_FILES[bk] });
      });
      Object.keys(PORTRAIT_FILES).forEach(function (pid) {
        if (!seenPortrait[pid]) queue.push({ kind: 'portrait', key: pid, src: PORTRAIT_FILES[pid] });
      });

      // 未落盘的 pendingPortraits 不在启动时盲探（消除 404 控制台报错），标记为 null 供降级与审计
      for (var pi = 0; pi < PENDING_PORTRAIT_IDS.length; pi++) {
        var ppid = PENDING_PORTRAIT_IDS[pi];
        if (!(ppid in self.portraits)) self.portraits[ppid] = null;
      }

      if (queue.length === 0) {
        if (onDone) onDone(0);
        return;
      }

      var remaining = queue.length;
      function finishOne() {
        remaining--;
        if (remaining <= 0) {
          if (typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:') &&
              typeof console !== 'undefined' && typeof console.info === 'function') {
            console.info('[TSG Assets]', self.getLiveAssetSummary());
          }
          if (onDone) onDone(self.loadedCount);
        }
      }

      function loadItem(item) {
        if (typeof Image === 'undefined') {
          if (item.kind === 'portrait') {
            self.portraits[item.key] = null;
            self.failedCount++;
          } else if (item.kind === 'battle') {
            optionalCache[item.src] = { status: 'missing', img: null };
          } else {
            self.backgrounds[item.key] = null;
          }
          finishOne();
          return;
        }
        var img = new Image();
        if (item.kind === 'battle') {
          optionalCache[item.src] = { status: 'loading', img: img };
        } else if (item.kind === 'portrait') {
          if (!loadingPortraits[item.key]) loadingPortraits[item.key] = [];
        }
        img.onload = function () {
          if (item.kind === 'portrait') {
            self.portraits[item.key] = img;
            self.pixelCache[item.key] = null;
            self.getPixelizedPortrait(item.key);
            var pcbs = loadingPortraits[item.key] || [];
            delete loadingPortraits[item.key];
            for (var c = 0; c < pcbs.length; c++) pcbs[c](true);
          } else if (item.kind === 'battle') {
            optionalCache[item.src] = { status: 'ready', img: img };
          } else {
            self.backgrounds[item.key] = img;
          }
          self.loadedCount++;
          self._notifyAssetReady();
          finishOne();
        };
        img.onerror = function () {
          if (item.kind === 'portrait') {
            self.portraits[item.key] = null;
            self.failedCount++;
            var ecbs = loadingPortraits[item.key] || [];
            delete loadingPortraits[item.key];
            for (var c2 = 0; c2 < ecbs.length; c2++) ecbs[c2](false);
          } else if (item.kind === 'battle') {
            optionalCache[item.src] = { status: 'missing', img: img };
          } else {
            self.backgrounds[item.key] = null;
          }
          self._assetRevision++;
          finishOne();
        };
        img.src = withVersion(item.src);
      }

      // 第 1 批仅立即启动 title_main，其余每批 4 张异步调度
      var idx = 0;
      loadItem(queue[idx++]);

      function scheduleNextBatch() {
        if (idx >= queue.length) return;
        var batchEnd = Math.min(queue.length, idx + 4);
        while (idx < batchEnd) {
          loadItem(queue[idx++]);
        }
        if (idx < queue.length && typeof setTimeout === 'function') {
          setTimeout(scheduleNextBatch, 16);
        }
      }

      if (idx < queue.length) {
        if (typeof setTimeout === 'function') setTimeout(scheduleNextBatch, 16);
        else scheduleNextBatch();
      }
    },

    getBackground: function (key) {
      if (!key) return null;
      var img = this.backgrounds && this.backgrounds[key];
      if (img && img.complete && img.naturalWidth > 0) return img;
      return null;
    },

    // P3-2 · 可选复古背景位图绘制（强制最近邻，无 getImageData，100% 兼容 file:// 与缺图静默降级）
    drawRetroBackground: function (ctx, key, x, y, w, h, opts) {
      var img = this.getBackground(key);
      if (!img || !ctx || !ctx.drawImage) return false;
      opts = opts || {};
      var iw = img.naturalWidth || img.width || w;
      var ih = img.naturalHeight || img.height || h;
      if (iw <= 0 || ih <= 0) return false;

      // cover 等比裁切
      var targetRatio = w / Math.max(1, h);
      var srcRatio = iw / ih;
      var sx = 0, sy = 0, sw = iw, sh = ih;
      if (srcRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) * 0.5;
      } else if (srcRatio < targetRatio) {
        sh = iw / targetRatio;
        sy = (ih - sh) * 0.5;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, sx, sy, sw, sh, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      if (opts.scrimAlpha && opts.scrimAlpha > 0) {
        ctx.fillStyle = 'rgba(14, 13, 12, ' + opts.scrimAlpha + ')';
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      }
      ctx.restore();
      return true;
    },

    // 统一按 id(含 canonical 别名) 或中文名检索 TSG.GENERALS / TSG.ROSTER_EXT / CharArtLoader
    resolveSpeaker: function (speakerOrUnit) {
      if (!speakerOrUnit) return null;
      if (typeof speakerOrUnit === 'object') {
        if (speakerOrUnit.id) {
          var normObjId = resolveAssetId(speakerOrUnit.id);
          if (normObjId !== speakerOrUnit.id) {
            return Object.assign({}, speakerOrUnit, { id: normObjId });
          }
          return speakerOrUnit;
        }
        if (speakerOrUnit.name) return this.resolveSpeaker(speakerOrUnit.name);
        return null;
      }
      var rawKey = String(speakerOrUnit);
      var key = resolveAssetId(rawKey);
      var pools = [TSG.GENERALS, TSG.ROSTER_EXT];
      for (var p = 0; p < pools.length; p++) {
        var pool = pools[p];
        if (!pool) continue;
        if (pool[key]) return pool[key];
        if (pool[rawKey]) return pool[rawKey];
      }
      for (var p2 = 0; p2 < pools.length; p2++) {
        var pool2 = pools[p2];
        if (!pool2) continue;
        var ids = Object.keys(pool2);
        for (var i = 0; i < ids.length; i++) {
          var item = pool2[ids[i]];
          if (item && (item.name === rawKey || item.name === key)) return item;
        }
      }
      if (TSG.CharArtLoader && typeof TSG.CharArtLoader.getEntry === 'function') {
        var cMeta = TSG.CharArtLoader.getEntry(rawKey) || TSG.CharArtLoader.getEntry(key);
        if (cMeta) {
          return { id: cMeta.legacyId, name: cMeta.name, color: cMeta.color, accent: '#E6DEC8', faction: 'shu' };
        }
      }
      return null;
    },

    getPortrait: function (id) {
      var normId = resolveAssetId(id);
      if (!normId) return null;
      var img = this.portraits[normId];
      if (img && img.complete && img.naturalWidth > 0) return img;
      return null;
    },

    // 将高清立绘统一量化缓存至 40×40 离屏画布，与复古像素风场景和谐统一（严禁 getImageData，兼容 file://）
    getPixelizedPortrait: function (id) {
      var normId = resolveAssetId(id);
      var cached = this.pixelCache[normId];
      if (cached) return cached;
      var img = this.getPortrait(normId);
      if (!img || typeof document === 'undefined' || !document.createElement) return img;
      var sz = this.PIXEL_PORTRAIT_SIZE || 40;
      var off = document.createElement('canvas');
      off.width = sz;
      off.height = sz;
      var octx = off.getContext('2d');
      if (!octx) return img;
      octx.imageSmoothingEnabled = true;

      var iw = img.naturalWidth;
      var ih = img.naturalHeight;
      // 新版原生像素风立绘 (<=256px) 直接保留锐利原图，避免二次模糊降采样
      if (iw > 0 && ih > 0 && iw <= 256 && ih <= 256) {
        this.pixelCache[normId] = img;
        return img;
      }
      var side = Math.min(iw, ih);
      var sx = (iw - side) * 0.5;
      var sy = Math.min((ih - side) * 0.16, ih - side);
      var hasFilter = ('filter' in octx);
      if (hasFilter) octx.filter = 'contrast(1.22) saturate(0.86)';
      octx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
      if (hasFilter) octx.filter = 'none';
      this.pixelCache[normId] = off;
      return off;
    },

    hasHDPortrait: function (id) {
      return !!this.getPortrait(resolveAssetId(id));
    },

    // SPEC_11 · 需求 1 + Task 006：立绘与 core-6 *_2f.png 只读巡检钩子（严禁 fetch / getImageData）
    getPortraitAudit: function () {
      var ids = this.PORTRAIT_IDS || [];
      var loaded = [];
      var missing = [];
      var pending = [];
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        var slot = this.portraits[id];
        if (slot && slot.complete && slot.naturalWidth > 0) {
          loaded.push(id);
        } else if (slot === null) {
          missing.push(id);
        } else if (this._started && typeof Image === 'undefined') {
          missing.push(id);
        } else {
          pending.push(id);
        }
      }
      var fallbackIds = [];
      if (TSG.Roster && typeof TSG.Roster.getAllEntries === 'function') {
        var allRoster = TSG.Roster.getAllEntries();
        for (var j = 0; j < allRoster.length; j++) {
          var rid = allRoster[j] && allRoster[j].id;
          if (!rid) continue;
          if (loaded.indexOf(rid) < 0 && fallbackIds.indexOf(rid) < 0) {
            fallbackIds.push(rid);
          }
        }
      }
      var battleKeys = Object.keys(this.MANIFEST.battle || {});
      var bLoaded = [];
      var bMissing = [];
      var bPending = [];
      for (var bi = 0; bi < battleKeys.length; bi++) {
        var bk = battleKeys[bi];
        var bp = this.MANIFEST.battle[bk];
        var be = optionalCache[bp];
        if (be && be.status === 'ready' && be.img && be.img.complete && be.img.naturalWidth > 0) {
          bLoaded.push(bk);
        } else if (be && be.status === 'missing') {
          bMissing.push(bk);
        } else {
          bPending.push(bk);
        }
      }
      var total = ids.length;
      return {
        total: total,
        readyCount: loaded.length,
        missingCount: missing.length,
        pendingCount: pending.length,
        coveragePct: total > 0 ? Math.round((loaded.length / total) * 1000) / 10 : 0,
        loaded: loaded,
        missing: missing,
        pending: pending,
        fallbackIds: fallbackIds,
        battle2f: {
          total: battleKeys.length,
          readyCount: bLoaded.length,
          missingCount: bMissing.length,
          pendingCount: bPending.length,
          loaded: bLoaded,
          missing: bMissing,
          pending: bPending,
          fallbackIds: bMissing.concat(bPending),
        },
      };
    },

    getLiveAssetSummary: function () {
      var pa = this.getPortraitAudit();
      var bgKeys = Object.keys(this.MANIFEST.bg || {});
      var bgReady = 0;
      for (var i = 0; i < bgKeys.length; i++) {
        if (this.getBackground(bgKeys[i])) bgReady++;
      }
      var ds = this._drawStats || { hdPortraitDraws: 0, battle2fDraws: 0 };
      return 'v' + getAssetVersion() +
        ' | BG ' + bgReady + '/' + bgKeys.length +
        ' | PT ' + pa.readyCount + '/' + pa.total + ' (miss:' + pa.missingCount + ')' +
        ' | B2F ' + pa.battle2f.readyCount + '/' + pa.battle2f.total +
        ' | rev:' + this._assetRevision +
        ' | HD:' + ds.hdPortraitDraws + ' 2F:' + ds.battle2fDraws;
    },

    // Task 001 · 全量贴图素材配对审计（bg / portrait / orphan 检查 / 零 404 盲探）
    getAssetPairingAudit: function () {
      var bgKeys = Object.keys(this.MANIFEST.bg || {});
      var manifestPortraitKeys = Object.keys(this.MANIFEST.portraits || {});
      var orphanedPortraits = [];
      var pairedPortraits = [];
      var core = TSG.GENERALS || {};
      var ext = TSG.ROSTER_EXT || {};
      for (var i = 0; i < manifestPortraitKeys.length; i++) {
        var pid = manifestPortraitKeys[i];
        if (core[pid] || ext[pid]) {
          pairedPortraits.push(pid);
        } else {
          orphanedPortraits.push(pid);
        }
      }
      var bgReady = [];
      for (var b = 0; b < bgKeys.length; b++) {
        if (this.getBackground(bgKeys[b])) bgReady.push(bgKeys[b]);
      }
      return {
        bgTotal: bgKeys.length,
        bgReadyCount: bgReady.length,
        portraitManifestCount: manifestPortraitKeys.length,
        portraitPendingCount: (this.MANIFEST.pendingPortraits || []).length,
        pairedPortraits: pairedPortraits,
        orphanedPortraits: orphanedPortraits,
        battleManifestCount: Object.keys(this.MANIFEST.battle || {}).length,
        tilesManifestCount: Object.keys(this.MANIFEST.tiles || {}).length,
        zero404ManifestDriven: true,
      };
    },

    // 若本地立绘就绪则以像素量化统一风格锐利绘制并返回 true；未开始加载的清单立绘自动触发按需加载；否则返回 false 交由 24×24 像素头像回退
    drawHDPortrait: function (ctx, id, x, y, w, h, opts) {
      var normId = resolveAssetId(id);
      var src = this.getPixelizedPortrait(normId);
      if (!src) {
        if (normId && this.MANIFEST && this.MANIFEST.portraits && this.MANIFEST.portraits[normId] &&
            !(normId in this.portraits) && !loadingPortraits[normId]) {
          this.loadPortraitOnDemand(normId);
        }
        this._drawStats.portraitFallbacks++;
        return false;
      }
      opts = opts || {};
      var breath = opts.breath ? Math.sin(opts.breath) * (opts.breathAmp || 1.0) : 0;
      var shakeX = opts.shakeX || 0;
      var alpha = typeof opts.alpha === 'number' ? opts.alpha : 1;
      var r = opts.radius || 0;

      ctx.save();
      if (opts.clip !== false) {
        ctx.beginPath();
        if (r > 0 && ctx.roundRect) {
          ctx.roundRect(x, y, w, h, r);
        } else if (r > 0) {
          ctx.moveTo(x + r, y);
          ctx.lineTo(x + w - r, y);
          ctx.quadraticCurveTo(x + w, y, x + w, y + r);
          ctx.lineTo(x + w, y + h - r);
          ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          ctx.lineTo(x + r, y + h);
          ctx.quadraticCurveTo(x, y + h, x, y + h - r);
          ctx.lineTo(x, y + r);
          ctx.quadraticCurveTo(x, y, x + r, y);
        } else {
          ctx.rect(x, y, w, h);
        }
        ctx.clip();
      }
      ctx.globalAlpha *= alpha;
      // 强制最近邻缩放，保持与全作复古像素一致的克制质感
      ctx.imageSmoothingEnabled = false;

      var drawX = Math.round(x + shakeX);
      var drawY = Math.round(y + breath);
      var drawW = Math.round(w);
      var drawH = Math.round(h);
      var sw = src.width || src.naturalWidth || 80;
      var sh = src.height || src.naturalHeight || 80;
      if (opts.flipX) {
        ctx.translate(drawX + drawW, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(src, 0, 0, sw, sh, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(src, 0, 0, sw, sh, drawX, drawY, drawW, drawH);
      }

      if (opts.tintColor && opts.tintAlpha) {
        ctx.fillStyle = opts.tintColor;
        ctx.globalAlpha = opts.tintAlpha;
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
      this._drawStats.hdPortraitDraws++;
      this._drawStats.lastPortraitId = normId;
      return true;
    },
  };
})();
