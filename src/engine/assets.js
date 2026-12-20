(function () {
  window.TSG = window.TSG || {};

  // 本地高清立绘与资产预加载器（兼容 file:// 双击，仅使用 Image + drawImage，严禁 getImageData）
  TSG.Assets = {
    PORTRAIT_IDS: [
      'liubei', 'guanyu', 'zhangfei', 'zhaoyun',
      'zhugeliang', 'pangtong', 'weiyan', 'zhangjiao',
      'caocao', 'zhouyu', 'simayi', 'simayan',
    ],
    portraits: {},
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
      var remaining = ids.length;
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
