(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 002 · 核心 6 将静态拼豆立绘与 2 帧（idle/attack）小人轻量加载器
  // Zero-dep native JS IIFE, mirrors data/assets/characters_manifest.json
  // 缺失资源静默回退，绝不阻塞启动或抛控制台错误
  // ══════════════════════════════════════════════════════════════

  var CORE_CHARACTERS = {
    liu_bei: {
      legacyId: 'liubei',
      name: '刘备',
      portrait: 'assets/portraits/liubei.jpg',
      spriteSheet: 'assets/battle/liubei_2f.png',
      fallbackArchetype: 'lord',
      frames: ['idle', 'attack'],
      color: '#B83B2A',
    },
    guan_yu: {
      legacyId: 'guanyu',
      name: '关羽',
      portrait: 'assets/portraits/guanyu.jpg',
      spriteSheet: 'assets/battle/guanyu_2f.png',
      fallbackArchetype: 'blade',
      frames: ['idle', 'attack'],
      color: '#2E6B4F',
    },
    zhang_fei: {
      legacyId: 'zhangfei',
      name: '张飞',
      portrait: 'assets/portraits/zhangfei.jpg',
      spriteSheet: 'assets/battle/zhangfei_2f.png',
      fallbackArchetype: 'spear',
      frames: ['idle', 'attack'],
      color: '#3B3734',
    },
    zhao_yun: {
      legacyId: 'zhaoyun',
      name: '赵云',
      portrait: 'assets/portraits/zhaoyun.jpg',
      spriteSheet: 'assets/battle/zhaoyun_2f.png',
      fallbackArchetype: 'spear',
      frames: ['idle', 'attack'],
      color: '#D4CFC4',
    },
    cao_cao: {
      legacyId: 'caocao',
      name: '曹操',
      portrait: 'assets/portraits/caocao.jpg',
      spriteSheet: 'assets/battle/caocao_2f.png',
      fallbackArchetype: 'lord',
      frames: ['idle', 'attack'],
      color: '#3E5A80',
    },
    zhuge_liang: {
      legacyId: 'zhugeliang',
      name: '诸葛亮',
      portrait: 'assets/portraits/zhugeliang.jpg',
      spriteSheet: 'assets/battle/zhugeliang_2f.png',
      fallbackArchetype: 'strategist',
      frames: ['idle', 'attack'],
      color: '#5A8F7B',
    },
  };

  var LEGACY_TO_CANONICAL = {};
  Object.keys(CORE_CHARACTERS).forEach(function (cid) {
    LEGACY_TO_CANONICAL[cid] = cid;
    var leg = CORE_CHARACTERS[cid].legacyId;
    if (leg) LEGACY_TO_CANONICAL[leg] = cid;
  });

  var portraitStatus = {}; // key -> 'ready' | 'fallback' | 'loading'
  var spriteImages = {};   // key -> { status, img }

  function resolveCanonical(charKey) {
    if (!charKey) return null;
    var k = String(charKey);
    return LEGACY_TO_CANONICAL[k] || null;
  }

  TSG.CharArtLoader = {
    MANIFEST: {
      schema_version: 1,
      style: 'perler_bead_pixel_40x40',
      frames: ['idle', 'attack'],
      characters: CORE_CHARACTERS,
    },
    CORE_IDS: ['liu_bei', 'guan_yu', 'zhang_fei', 'zhao_yun', 'cao_cao', 'zhuge_liang'],

    resolveCanonical: resolveCanonical,

    getEntry: function (charKey) {
      var cid = resolveCanonical(charKey);
      return cid ? CORE_CHARACTERS[cid] : null;
    },

    preloadCore6: function (onDone) {
      var ids = this.CORE_IDS;
      var remaining = ids.length;
      var self = this;

      function finishOne() {
        remaining--;
        if (remaining <= 0 && typeof onDone === 'function') onDone(self.getAudit());
      }

      for (var i = 0; i < ids.length; i++) {
        (function (cid) {
          var meta = CORE_CHARACTERS[cid];
          if (!meta) {
            finishOne();
            return;
          }
          // 仅当清单中显式声明外部 spriteSheet 时才加载（优先复用 TSG.Assets.get 共享缓存，零重复请求）
          if (meta.spriteSheet && typeof Image !== 'undefined') {
            var sharedKey = meta.legacyId + '_2f';
            var sharedImg = (TSG.Assets && typeof TSG.Assets.get === 'function' && TSG.Assets.MANIFEST && TSG.Assets.MANIFEST.battle && TSG.Assets.MANIFEST.battle[sharedKey])
              ? TSG.Assets.get('battle', sharedKey)
              : null;
            if (sharedImg) {
              spriteImages[cid] = { status: 'ready', img: sharedImg };
            } else if (!spriteImages[cid]) {
              var sp = { status: 'loading', img: new Image() };
              sp.img.onload = function () { sp.status = 'ready'; };
              sp.img.onerror = function () { sp.status = 'fallback'; };
              sp.img.src = (TSG.Assets && typeof TSG.Assets.withVersion === 'function')
                ? TSG.Assets.withVersion(meta.spriteSheet)
                : meta.spriteSheet;
              spriteImages[cid] = sp;
            }
          }
          // 优先复用 TSG.Assets 按需/已加载缓存，缺失静默标为 fallback
          if (TSG.Assets && typeof TSG.Assets.hasHDPortrait === 'function' && TSG.Assets.hasHDPortrait(meta.legacyId)) {
            portraitStatus[cid] = 'ready';
            finishOne();
            return;
          }
          if (TSG.Assets && typeof TSG.Assets.loadPortraitOnDemand === 'function') {
            portraitStatus[cid] = 'loading';
            TSG.Assets.loadPortraitOnDemand(meta.legacyId, function (ok) {
              portraitStatus[cid] = ok ? 'ready' : 'fallback';
              finishOne();
            });
          } else {
            portraitStatus[cid] = 'fallback';
            finishOne();
          }
        })(ids[i]);
      }
    },

    // 对话框静态拼豆立绘（优先 40×40 量化立绘，缺失自动无缝回退 24×24 像素头像）
    drawDialoguePortrait: function (ctx, charKey, x, y, size, opts) {
      if (!ctx) return { ok: false, source: 'none' };
      opts = opts || {};
      var meta = this.getEntry(charKey);
      var targetId = meta ? meta.legacyId : String(charKey || '');
      var sz = Math.round(size || 80);

      if (TSG.Assets && typeof TSG.Assets.drawHDPortrait === 'function') {
        var drewHD = TSG.Assets.drawHDPortrait(ctx, targetId, Math.round(x), Math.round(y), sz, sz, {
          clip: opts.clip !== false,
          radius: opts.radius !== undefined ? opts.radius : 4,
          flipX: !!opts.flipX,
        });
        if (drewHD) {
          if (meta) portraitStatus[resolveCanonical(charKey)] = 'ready';
          return { ok: true, source: 'perler_jpg', id: targetId };
        }
      }

      if (meta) portraitStatus[resolveCanonical(charKey)] = 'fallback';
      if (TSG.Sprites && typeof TSG.Sprites.drawPortrait === 'function') {
        var unitFallback = { id: targetId, color: (meta && meta.color) || '#C8A252', accent: '#E6DEC8' };
        TSG.Sprites.drawPortrait(ctx, unitFallback, Math.round(x), Math.round(y), sz / 24, { pixelOnly: true });
        return { ok: true, source: 'pixel_fallback', id: targetId };
      }

      ctx.save();
      ctx.fillStyle = (meta && meta.color) || '#3B3734';
      ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
      ctx.restore();
      return { ok: true, source: 'solid_fallback', id: targetId };
    },

    // 2 帧最小动画小人绘制（animState: 'idle' | 'attack'；无外部图时回退内置精灵）
    drawMiniSprite: function (ctx, charKey, animState, x, y, scale, opts) {
      if (!ctx) return { ok: false, source: 'none' };
      opts = opts || {};
      var cid = resolveCanonical(charKey);
      var meta = cid ? CORE_CHARACTERS[cid] : null;
      var targetId = meta ? meta.legacyId : String(charKey || '');
      var sc = scale || 2;
      var state = (animState === 'attack') ? 'attack' : 'idle';
      var frameIdx = (typeof opts.frame === 'number')
        ? (Math.abs(Math.floor(opts.frame)) % 2)
        : (state === 'attack' ? 1 : (Math.floor(((opts.timeMs || Date.now()) / 380)) % 2));
      var flipX = !!opts.flipX;

      var spImg = null;
      if (meta && TSG.Assets && typeof TSG.Assets.get === 'function') {
        spImg = TSG.Assets.get('battle', meta.legacyId + '_2f') || TSG.Assets.get('battle', meta.legacyId);
      }
      var spEntry = cid && spriteImages[cid];
      if (!spImg && spEntry && spEntry.status === 'ready' && spEntry.img && spEntry.img.complete && spEntry.img.naturalWidth > 0) {
        spImg = spEntry.img;
      }
      if (spImg && ctx.drawImage) {
        var sw = Math.floor(spImg.naturalWidth / 2);
        var sh = spImg.naturalHeight;
        var sx = frameIdx * sw;
        var dw = Math.round(24 * sc);
        var dh = Math.round(24 * sc);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (flipX) {
          ctx.translate(Math.round(x) + dw, Math.round(y));
          ctx.scale(-1, 1);
          ctx.drawImage(spImg, sx, 0, sw, sh, 0, 0, dw, dh);
        } else {
          ctx.drawImage(spImg, sx, 0, sw, sh, Math.round(x), Math.round(y), dw, dh);
        }
        ctx.restore();
        return { ok: true, source: 'spritesheet', animState: state, frameIdx: frameIdx };
      }

      // 回退内置像素战斗/大地图精灵（2 帧呼吸/突刺）
      var drawFrame = state === 'attack' ? (frameIdx === 1 ? 2 : 1) : frameIdx;
      var unitObj = { id: targetId, color: (meta && meta.color) || '#C8A252', accent: '#E6DEC8' };
      if (TSG.Sprites && typeof TSG.Sprites.drawBattle === 'function') {
        TSG.Sprites.drawBattle(ctx, unitObj, drawFrame, Math.round(x), Math.round(y), sc, flipX, false, state);
        return { ok: true, source: 'sprite_fallback', animState: state, frameIdx: frameIdx };
      }
      ctx.save();
      ctx.fillStyle = unitObj.color;
      ctx.fillRect(Math.round(x) + (state === 'attack' && frameIdx === 1 ? (flipX ? -4 : 4) : 0), Math.round(y), Math.round(16 * sc), Math.round(20 * sc));
      ctx.restore();
      return { ok: true, source: 'rect_fallback', animState: state, frameIdx: frameIdx };
    },

    getAudit: function () {
      var out = [];
      for (var i = 0; i < this.CORE_IDS.length; i++) {
        var cid = this.CORE_IDS[i];
        var meta = CORE_CHARACTERS[cid];
        var hasHD = !!(TSG.Assets && TSG.Assets.hasHDPortrait && TSG.Assets.hasHDPortrait(meta.legacyId));
        var sp = spriteImages[cid];
        var sharedReady = !!(TSG.Assets && typeof TSG.Assets.get === 'function' && TSG.Assets.get('battle', meta.legacyId + '_2f'));
        out.push({
          id: cid,
          legacyId: meta.legacyId,
          portrait: hasHD ? 'ready' : (portraitStatus[cid] || 'fallback'),
          sprite: (sharedReady || (sp && sp.status === 'ready')) ? 'ready' : 'fallback',
          frames: meta.frames.slice(),
        });
      }
      return {
        total: this.CORE_IDS.length,
        characters: out,
      };
    },
  };
})();
