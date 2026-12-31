(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 14.3 · 非名人原型微调合成渲染器（零 getImageData / 零 fetch）
  // 仅使用 offscreen Canvas、drawImage()、fillRect() 与 globalCompositeOperation
  // 100% file:// 安全无跨域污染，同一 ID 跨帧确定性复用缓存
  // ══════════════════════════════════════════════════════════════

  var FACTION_PALETTES = {
    shu:    { bg: '#162019', band: '#3A6B4A', trim: '#C8A252', accent: '#62A87A', tint: 'rgba(58, 128, 86, 0.28)' },
    wei:    { bg: '#141B26', band: '#354F73', trim: '#B8C4D6', accent: '#5C82B2', tint: 'rgba(60, 92, 138, 0.28)' },
    wu:     { bg: '#221616', band: '#7D322E', trim: '#D1A654', accent: '#B84A3E', tint: 'rgba(148, 56, 48, 0.26)' },
    jin:    { bg: '#1C1724', band: '#544075', trim: '#CFC0A6', accent: '#836AA8', tint: 'rgba(92, 70, 132, 0.28)' },
    yellow: { bg: '#211C12', band: '#8C6C26', trim: '#E6D5A8', accent: '#C8A23C', tint: 'rgba(182, 142, 46, 0.28)' },
    dong:   { bg: '#1F141D', band: '#663455', trim: '#C8A252', accent: '#9A5282', tint: 'rgba(116, 56, 94, 0.28)' },
    yuan:   { bg: '#201E14', band: '#7A6B38', trim: '#E6DEC8', accent: '#BBA458', tint: 'rgba(146, 128, 66, 0.26)' },
    qun:    { bg: '#1A1916', band: '#585249', trim: '#C8A252', accent: '#8F8574', tint: 'rgba(110, 102, 88, 0.24)' },
  };

  var VALID_ARCHETYPES = [
    'arch_general_heavy',
    'arch_general_light',
    'arch_general_old',
    'arch_strategist',
    'arch_civil_official',
    'arch_scribe',
    'arch_frontier',
    'arch_commoner',
  ];

  var _canvasCache = {};
  var _cacheHits = 0;
  var _cacheMisses = 0;

  function computeHash(id, seed) {
    var s = String(id || 'anon') + ':' + String(seed || 0);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) | 0);
    }
    return h >>> 0;
  }

  function normalizeArchetype(arch) {
    if (arch && VALID_ARCHETYPES.indexOf(arch) >= 0) return arch;
    return 'arch_civil_official';
  }

  function resolveArchetypeForUnit(unit) {
    if (!unit) return 'arch_commoner';
    if (unit.archetype && VALID_ARCHETYPES.indexOf(unit.archetype) >= 0) return unit.archetype;
    var id = String(unit.id || '').toLowerCase();
    var name = String(unit.name || '');
    var tt = unit.troopType || '';
    var wt = unit.weaponType || '';
    if (id === 'menghuo' || id === 'qiangdi' || id === 'kebineng' || id === 'wudang' || id === 'shanyue' || id === 'yongkai' || /羌|蛮|寨民|南中|山越/.test(name)) {
      return 'arch_frontier';
    }
    if (id === 'huangjin' || id === 'shanzei' || id === 'dc_qf_2' || /农妇|流民|迁民|农户|民夫|老农|渔翁|村中|掌柜|乡勇/.test(name)) {
      return 'arch_commoner';
    }
    if (id === 'huangzhong' || id === 'yanyan' || id === 'chengpu' || id === 'huanggai' || id === 'zhangzhao' || /老卒|老者|长老|宿将/.test(name)) {
      return 'arch_general_old';
    }
    if (/学士|史官|主簿|书佐/.test(name)) return 'arch_scribe';
    if (tt === 'str' || wt === 'fan' || (typeof unit.int === 'number' && unit.int >= 82 && (typeof unit.str !== 'number' || unit.int >= unit.str))) {
      return 'arch_strategist';
    }
    if (tt === 'cav' || tt === 'arc' || wt === 'bow' || /校尉|守关|哨|骑|弓|斥候/.test(name)) {
      return 'arch_general_light';
    }
    if (id === 'lvbu' || id === 'huaxiong' || id === 'dongzhuo' || id === 'zhangfei' || id === 'guanyu' || id === 'xuchu' || id === 'caoren' || id === 'chengyuanzhi' || id === 'dengmao' || (typeof unit.str === 'number' && unit.str >= 80)) {
      return 'arch_general_heavy';
    }
    if (/将|军|都督|太守|尉/.test(name)) return 'arch_general_heavy';
    return 'arch_civil_official';
  }

  function getVariantRecipe(entry) {
    var e = entry || {};
    var id = String(e.id || e.name || 'anon');
    var fac = FACTION_PALETTES[e.faction] ? e.faction : (e.id === 'huangjin' || e.id === 'chengyuanzhi' || e.id === 'dengmao' || e.id === 'zhangjiao' || e.id === 'zhangbao' || e.id === 'zhangliang' ? 'yellow' : 'qun');
    var arch = e.archetype ? normalizeArchetype(e.archetype) : resolveArchetypeForUnit(e);
    var vSeed = (typeof e.variantSeed === 'number' && isFinite(e.variantSeed)) ? Math.floor(Math.abs(e.variantSeed)) : 0;
    var h = computeHash(id, vSeed);
    return {
      id: id,
      faction: fac,
      archetype: arch,
      variantSeed: vSeed || ((h % 9973) + 1),
      hash: h,
      palette: FACTION_PALETTES[fac],
      bgPattern: h % 4,          // 0=斜织纹 1=竖简纹 2=井格纹 3=回角纹
      crestStyle: (h >>> 3) % 4, // 冠饰/缨饰形态
      beardStyle: (h >>> 6) % 4, // 须发微调（0无须 1短须 2长髯 3络腮）
      trimStyle: (h >>> 9) % 3,  // 领口/护肩徽饰
      insigniaPos: (h >>> 11) % 2, // 0=右上 1=左上
    };
  }

  function drawBgPattern(ctx, sz, pal, pattern) {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, sz, sz);
    ctx.fillStyle = 'rgba(230, 222, 200, 0.045)';
    var step = 8;
    var x, y;
    if (pattern === 0) {
      for (y = 0; y < sz; y += step) {
        for (x = (y % (step * 2) === 0 ? 0 : step / 2); x < sz; x += step) {
          ctx.fillRect(x, y, 2, 2);
        }
      }
    } else if (pattern === 1) {
      for (x = 4; x < sz; x += 8) {
        ctx.fillRect(x, 0, 1, sz);
      }
    } else if (pattern === 2) {
      for (y = 6; y < sz; y += 12) ctx.fillRect(0, y, sz, 1);
      for (x = 6; x < sz; x += 12) ctx.fillRect(x, 0, 1, sz);
    } else {
      ctx.fillStyle = 'rgba(200, 162, 82, 0.08)';
      ctx.fillRect(3, 3, sz - 6, 1);
      ctx.fillRect(3, sz - 4, sz - 6, 1);
      ctx.fillRect(3, 3, 1, sz - 6);
      ctx.fillRect(sz - 4, 3, 1, sz - 6);
    }
  }

  function renderProceduralArchetypeBase(ctx, arch, sz, pal, recipe) {
    // 基于 32×32 整数像素网格绘制，保证任意尺寸锐利古风质感
    var u = sz / 32;
    function px(x, y, w, h, col) {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)));
    }

    var isOld = arch === 'arch_general_old';
    var skin = isOld ? '#C8A586' : (arch === 'arch_frontier' ? '#BA8E6A' : '#D9B896');
    var skinShade = isOld ? '#A38063' : (arch === 'arch_frontier' ? '#926B4B' : '#B89270');
    var hairCol = isOld ? '#A9A59B' : '#24201C';
    var robeBase = pal.band;
    var robeDark = '#1A1816';
    var armorMetal = '#6B7278';
    var armorHi = '#9DA4A8';

    // 肩胸轮廓
    if (arch === 'arch_general_heavy') {
      px(4, 21, 24, 11, armorMetal);
      px(6, 22, 20, 10, robeBase);
      px(4, 20, 7, 5, armorHi);
      px(21, 20, 7, 5, armorHi);
      px(5, 21, 5, 3, armorMetal);
      px(22, 21, 5, 3, armorMetal);
      px(11, 21, 10, 3, pal.trim);
      px(14, 24, 4, 8, pal.trim);
    } else if (arch === 'arch_general_light') {
      px(6, 21, 20, 11, robeBase);
      px(6, 20, 5, 4, armorHi);
      px(21, 20, 5, 4, armorHi);
      px(10, 21, 12, 2, pal.trim);
      px(13, 23, 6, 9, armorMetal);
    } else if (arch === 'arch_general_old') {
      px(5, 21, 22, 11, armorMetal);
      px(7, 22, 18, 10, robeBase);
      px(5, 20, 6, 5, armorMetal);
      px(21, 20, 6, 5, armorMetal);
      px(12, 21, 8, 3, pal.trim);
    } else if (arch === 'arch_frontier') {
      px(5, 21, 22, 11, '#4C3D2E');
      px(6, 21, 20, 5, '#6B5A48');
      px(8, 25, 16, 7, robeBase);
      px(11, 21, 10, 2, pal.trim);
    } else if (arch === 'arch_commoner') {
      px(7, 22, 18, 10, '#6B6254');
      px(12, 21, 8, 4, robeBase);
      px(14, 24, 4, 8, '#4F473D');
    } else {
      // 文臣 / 谋士 / 史官：宽袖曲裾
      px(6, 21, 20, 11, robeBase);
      px(11, 21, 10, 11, robeDark);
      px(11, 21, 2, 11, pal.trim);
      px(19, 21, 2, 11, pal.trim);
      px(13, 22, 6, 10, '#2B2823');
      if (arch === 'arch_strategist') {
        px(13, 24, 6, 2, pal.accent);
      } else if (arch === 'arch_scribe') {
        px(12, 23, 8, 3, '#E6DEC8');
      }
    }

    // 颈部与脸型
    px(13, 18, 6, 4, skinShade);
    px(11, 9, 10, 10, skin);
    px(10, 11, 1, 6, skinShade);
    px(21, 11, 1, 6, skinShade);
    px(12, 17, 8, 2, skinShade);

    // 五官（像素克制感）
    px(12, 12, 3, 1, hairCol);
    px(17, 12, 3, 1, hairCol);
    px(13, 14, 1, 1, '#1A1614');
    px(18, 14, 1, 1, '#1A1614');
    px(15, 14, 2, 2, skinShade);
    px(14, 17, 4, 1, '#6E4A3A');

    // 发髻 / 冠盔原型差异
    if (arch === 'arch_general_heavy') {
      px(10, 6, 12, 5, armorMetal);
      px(9, 9, 2, 6, armorMetal);
      px(21, 9, 2, 6, armorMetal);
      px(12, 4, 8, 3, armorHi);
      px(15, 2, 2, 3, pal.accent);
      px(10, 8, 12, 1, pal.trim);
    } else if (arch === 'arch_general_light') {
      px(11, 6, 10, 4, armorMetal);
      px(12, 5, 8, 2, pal.accent);
      px(15, 3, 2, 3, pal.trim);
      px(10, 9, 1, 5, hairCol);
      px(21, 9, 1, 5, hairCol);
    } else if (arch === 'arch_general_old') {
      px(10, 6, 12, 4, armorMetal);
      px(10, 9, 1, 7, hairCol);
      px(21, 9, 1, 7, hairCol);
      px(11, 10, 10, 1, pal.trim);
    } else if (arch === 'arch_strategist') {
      // 纶巾 / 梁冠
      px(10, 5, 12, 5, '#25242A');
      px(12, 3, 8, 3, '#34323B');
      px(11, 8, 10, 1, pal.trim);
      px(15, 4, 2, 2, pal.trim);
      px(22, 6, 2, 6, pal.accent);
    } else if (arch === 'arch_civil_official') {
      // 进贤冠
      px(10, 6, 12, 4, '#24201E');
      px(11, 4, 10, 3, '#35302B');
      px(13, 3, 6, 2, '#1C1917');
      px(14, 7, 4, 1, pal.trim);
      px(9, 8, 14, 1, pal.trim);
    } else if (arch === 'arch_scribe') {
      // 儒生巾
      px(10, 6, 12, 4, '#3A3A38');
      px(12, 4, 8, 3, '#4F4E49');
      px(22, 7, 2, 4, '#E6DEC8');
    } else if (arch === 'arch_frontier') {
      // 毡帽 / 束发环
      px(9, 5, 14, 5, '#4A3A28');
      px(10, 8, 12, 2, pal.trim);
      px(9, 9, 2, 8, hairCol);
      px(21, 9, 2, 8, hairCol);
      px(19, 3, 2, 4, '#D9C8A2');
    } else {
      // 乡野布巾
      px(10, 6, 12, 4, '#5B5347');
      px(11, 9, 10, 1, pal.band);
      px(21, 8, 2, 4, '#5B5347');
    }

    // 须发微调（按 variantSeed）
    var bs = isOld ? Math.max(2, recipe.beardStyle) : recipe.beardStyle;
    if (bs === 1) {
      px(14, 18, 4, 2, hairCol);
    } else if (bs === 2) {
      px(13, 18, 6, 3, hairCol);
      px(14, 21, 4, 4, hairCol);
    } else if (bs === 3) {
      px(11, 16, 2, 3, hairCol);
      px(19, 16, 2, 3, hairCol);
      px(13, 18, 6, 3, hairCol);
    }
  }

  function applyVariantOverlays(ctx, sz, recipe, usedBaseImg) {
    var pal = recipe.palette;
    var u = sz / 32;

    if (usedBaseImg) {
      // 仅对衣甲下半区做阵营染色，保护面部肤色不被染蓝/发紫
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = pal.tint;
      ctx.fillRect(0, Math.round(sz * 0.62), sz, sz - Math.round(sz * 0.62));
      ctx.restore();
    }

    // 阵营色带与衣领徽饰（source-over）
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    var bandH = Math.max(3, Math.round(3 * u));
    ctx.fillStyle = pal.band;
    ctx.fillRect(0, sz - bandH, sz, bandH);
    ctx.fillStyle = pal.trim;
    ctx.fillRect(0, sz - bandH, sz, Math.max(1, Math.round(u)));

    // 领扣 / 徽记微调
    if (recipe.trimStyle === 0) {
      ctx.fillStyle = pal.trim;
      ctx.fillRect(Math.round(14 * u), Math.round(23 * u), Math.max(2, Math.round(4 * u)), Math.max(2, Math.round(2 * u)));
    } else if (recipe.trimStyle === 1) {
      ctx.fillStyle = pal.accent;
      ctx.fillRect(Math.round(8 * u), Math.round(24 * u), Math.max(2, Math.round(3 * u)), Math.max(2, Math.round(5 * u)));
      ctx.fillRect(Math.round(21 * u), Math.round(24 * u), Math.max(2, Math.round(3 * u)), Math.max(2, Math.round(5 * u)));
    }

    // 冠饰点缀（按 crestStyle）
    if (recipe.crestStyle === 1) {
      ctx.fillStyle = pal.trim;
      ctx.fillRect(Math.round(15 * u), Math.round(2 * u), Math.max(2, Math.round(2 * u)), Math.max(2, Math.round(3 * u)));
    } else if (recipe.crestStyle === 2) {
      ctx.fillStyle = pal.accent;
      ctx.fillRect(Math.round(13 * u), Math.round(2 * u), Math.max(2, Math.round(6 * u)), Math.max(1, Math.round(2 * u)));
    }

    // 角落细微阵营印记（screen 提亮，零刺眼）
    ctx.globalCompositeOperation = 'screen';
    var ix = recipe.insigniaPos === 0 ? sz - Math.round(6 * u) : Math.round(2 * u);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(ix, Math.round(2 * u), Math.max(3, Math.round(4 * u)), Math.max(3, Math.round(4 * u)));
    ctx.restore();
  }

  function getVariantCanvas(entry, size) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    var sz = Math.max(16, Math.round(size || 64));
    var cacheKeys = Object.keys(_canvasCache);
    if (cacheKeys.length > 64) {
      delete _canvasCache[cacheKeys[0]];
    }
    var recipe = getVariantRecipe(entry);
    var baseImg = (entry && entry._baseImage) ||
      (TSG.Assets && typeof TSG.Assets.getArchetypeImage === 'function' ? TSG.Assets.getArchetypeImage(recipe.archetype) : null);
    var hasReadyBase = !!(baseImg && (baseImg.complete !== false) && (baseImg.naturalWidth > 0 || baseImg.width > 0));
    var cacheKey = [recipe.id, recipe.faction, recipe.archetype, recipe.variantSeed, sz, hasReadyBase ? 'img' : 'proc'].join('|');

    if (_canvasCache[cacheKey]) {
      _cacheHits++;
      return _canvasCache[cacheKey];
    }

    _cacheMisses++;
    var off = document.createElement('canvas');
    off.width = sz;
    off.height = sz;
    var octx = off.getContext && off.getContext('2d');
    if (!octx) return null;

    octx.imageSmoothingEnabled = false;
    drawBgPattern(octx, sz, recipe.palette, recipe.bgPattern);
    if (hasReadyBase && octx.drawImage) {
      var iw = baseImg.naturalWidth || baseImg.width || sz;
      var ih = baseImg.naturalHeight || baseImg.height || sz;
      octx.drawImage(baseImg, 0, 0, iw, ih, 0, 0, sz, sz);
    } else {
      renderProceduralArchetypeBase(octx, recipe.archetype, sz, recipe.palette, recipe);
    }
    applyVariantOverlays(octx, sz, recipe, hasReadyBase);

    _canvasCache[cacheKey] = off;
    return off;
  }

  TSG.PortraitVariants = {
    FACTION_PALETTES: FACTION_PALETTES,
    VALID_ARCHETYPES: VALID_ARCHETYPES.slice(),
    computeHash: computeHash,
    resolveArchetypeForUnit: resolveArchetypeForUnit,
    getVariantRecipe: getVariantRecipe,
    getVariantCanvas: getVariantCanvas,

    drawVariantPortrait: function (ctx, entry, x, y, w, h, opts) {
      if (!ctx || !ctx.drawImage) return false;
      opts = opts || {};
      var sz = Math.max(32, Math.min(128, Math.round(Math.max(w || 64, h || 64))));
      var canvas = getVariantCanvas(entry, sz);
      if (!canvas) return false;

      var drawX = Math.round(x + (opts.shakeX || 0));
      var drawY = Math.round(y);
      var drawW = Math.round(w);
      var drawH = Math.round(h);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (typeof opts.alpha === 'number') ctx.globalAlpha *= opts.alpha;
      if (opts.flipX) {
        ctx.translate(drawX + drawW, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(canvas, 0, 0, canvas.width || sz, canvas.height || sz, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(canvas, 0, 0, canvas.width || sz, canvas.height || sz, drawX, drawY, drawW, drawH);
      }
      ctx.restore();
      return true;
    },

    getCacheStats: function () {
      return {
        entries: Object.keys(_canvasCache).length,
        hits: _cacheHits,
        misses: _cacheMisses,
      };
    },

    clearCache: function () {
      _canvasCache = {};
      _cacheHits = 0;
      _cacheMisses = 0;
    },
  };
})();
