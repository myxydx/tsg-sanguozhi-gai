(function () {
  window.TSG = window.TSG || {};

  // 本地高清立绘与资产预加载器（兼容 file:// 双击，仅使用 Image + drawImage，严禁 getImageData）
  TSG.Assets = {
    PORTRAIT_IDS: [
      'liubei', 'guanyu', 'zhangfei', 'zhaoyun',
      'zhugeliang', 'pangtong', 'weiyan', 'zhangjiao',
      'caocao', 'zhouyu', 'simayi', 'simayan',
      // P3-2 · 支线与后期新增 12 组角色 ID（缺图自动静默降级至 24×24 像素头像）
      'zhangliao', 'zhugejin', 'luxun', 'lumeng',
      'xiahouba', 'guohuai', 'menghuo', 'tianyu',
      'dengai', 'lukang', 'wudang', 'qiangdi',
    ],
    BG_FILES: {
      title_main: 'assets/bg/title_main.jpg',
      battle_siege: 'assets/bg/battle_siege.jpg',
      battle_cave: 'assets/bg/battle_cave.jpg',
      battle_plain: 'assets/bg/battle_plain.jpg',
      battle_forest: 'assets/bg/battle_forest.jpg',
      battle_mountain: 'assets/bg/battle_mountain.jpg',
      battle_water: 'assets/bg/battle_water.jpg',
    },
    portraits: {},
    backgrounds: {},
    pixelCache: {},
    PIXEL_PORTRAIT_SIZE: 40,
    loadedCount: 0,
    failedCount: 0,
    _started: false,

    preloadAll: function (onDone) {
      if (this._started) {
        if (onDone) onDone(this.loadedCount);
        return;
      }
      this._started = true;
      var self = this;
      var ids = this.PORTRAIT_IDS;
      var bgKeys = Object.keys(this.BG_FILES || {});
      var remaining = ids.length + bgKeys.length;
      if (remaining === 0) {
        if (onDone) onDone(0);
        return;
      }
      function finishOne() {
        remaining--;
        if (remaining <= 0 && onDone) onDone(self.loadedCount);
      }
      ids.forEach(function (id) {
        if (typeof Image === 'undefined') {
          self.failedCount++;
          finishOne();
          return;
        }
        var img = new Image();
        img.onload = function () {
          self.portraits[id] = img;
          self.pixelCache[id] = null;
          self.getPixelizedPortrait(id);
          self.loadedCount++;
          finishOne();
        };
        img.onerror = function () {
          self.portraits[id] = null;
          self.failedCount++;
          finishOne();
        };
        img.src = 'assets/portraits/' + id + '.jpg';
      });
      bgKeys.forEach(function (bk) {
        if (typeof Image === 'undefined') {
          self.backgrounds[bk] = null;
          finishOne();
          return;
        }
        var bgImg = new Image();
        bgImg.onload = function () {
          self.backgrounds[bk] = bgImg;
          self.loadedCount++;
          finishOne();
        };
        bgImg.onerror = function () {
          self.backgrounds[bk] = null;
          finishOne();
        };
        bgImg.src = self.BG_FILES[bk];
      });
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

    getPortrait: function (id) {
      if (!id) return null;
      var img = this.portraits[id];
      if (img && img.complete && img.naturalWidth > 0) return img;
      return null;
    },

    // 将高清立绘统一量化缓存至 40×40 离屏画布，与复古像素风场景和谐统一（严禁 getImageData，兼容 file://）
    getPixelizedPortrait: function (id) {
      var cached = this.pixelCache[id];
      if (cached) return cached;
      var img = this.getPortrait(id);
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
      var side = Math.min(iw, ih);
      var sx = (iw - side) * 0.5;
      var sy = Math.min((ih - side) * 0.16, ih - side);
      var hasFilter = ('filter' in octx);
      if (hasFilter) octx.filter = 'contrast(1.22) saturate(0.86)';
      octx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
      if (hasFilter) octx.filter = 'none';
      this.pixelCache[id] = off;
      return off;
    },

    hasHDPortrait: function (id) {
      return !!this.getPortrait(id);
    },

    // SPEC_11 · 需求 1：立绘加载与缺失只读巡检钩子（严禁 fetch / getImageData）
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
      };
    },

    // 若本地立绘就绪则以 80×80 像素统一风格锐利绘制并返回 true；否则返回 false 交由 24×24 像素头像回退
    drawHDPortrait: function (ctx, id, x, y, w, h, opts) {
      var src = this.getPixelizedPortrait(id);
      if (!src) return false;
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
      return true;
    },
  };
})();
