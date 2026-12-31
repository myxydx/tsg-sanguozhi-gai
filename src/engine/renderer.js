(function () {
  window.TSG = window.TSG || {};

  // 全局低饱和古风界面色板（漆金 / 朱砂 / 青玉 / 宣纸 / 墨黑）
  TSG.UI_PALETTE = {
    inkBg: 'rgba(14, 13, 12, 0.88)',
    inkSolid: '#0E0D0C',
    inkTop: 'rgba(22, 20, 18, 0.92)',
    inkBot: 'rgba(14, 13, 12, 0.94)',
    gold: '#C8A252',
    goldDim: '#8C6D32',
    cinnabar: '#B83B2A',
    jade: '#5A8F7B',
    text: '#E6DEC8',
    dim: '#A89F8D',
  };
  var P = TSG.UI_PALETTE;
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;

  function hash2(x, y) {
    return Math.abs(((x * 73856093) ^ (y * 19349663)) % 1000);
  }

  var minimapTerrainCache = null;
  var territoryOverlayCache = null;

  // P3-2 · 五区域低饱和"古舆图"矿物质色板
  var REGION_PALETTES = {
    north: {
      plainTint: 'rgba(148, 144, 122, 0.24)',
      forestTint: 'rgba(92, 96, 84, 0.26)',
      frost: true,
      miniPlain: '#7A7968',
      miniForest: '#55594B',
      miniMtn: '#6F7270',
    },
    central: {
      plainTint: 'rgba(176, 134, 72, 0.22)',
      forestTint: 'rgba(116, 98, 56, 0.20)',
      frost: false,
      miniPlain: '#8C774E',
      miniForest: '#5F5A3A',
      miniMtn: '#6B5D4D',
    },
    jingchu: {
      plainTint: 'rgba(42, 92, 86, 0.26)',
      forestTint: 'rgba(28, 74, 70, 0.26)',
      frost: false,
      miniPlain: '#3E665E',
      miniForest: '#2A4D48',
      miniMtn: '#4A5854',
    },
    bashu: {
      plainTint: 'rgba(34, 88, 58, 0.28)',
      forestTint: 'rgba(22, 68, 44, 0.28)',
      frost: false,
      miniPlain: '#3A6949',
      miniForest: '#264C35',
      miniMtn: '#4A5C4E',
    },
    jiangdong: {
      plainTint: 'rgba(74, 108, 114, 0.24)',
      forestTint: 'rgba(52, 84, 88, 0.24)',
      frost: false,
      miniPlain: '#557276',
      miniForest: '#3C585C',
      miniMtn: '#546266',
    },
  };

  // P3-2 · 低饱和阵营旗帜与势力领土色表
  var FACTION_BANNER_PAL = {
    shu:    { flag: '#B83B2A', trim: '#C8A252', terr: 'rgba(184, 59, 42, 0.34)', dot: '#B83B2A' },
    wei:    { flag: '#3E5A80', trim: '#A8B6C8', terr: 'rgba(62, 90, 128, 0.34)', dot: '#3E5A80' },
    wu:     { flag: '#2F6B52', trim: '#B8A262', terr: 'rgba(47, 107, 82, 0.34)', dot: '#2F6B52' },
    yellow: { flag: '#B8933A', trim: '#E6DEC8', terr: 'rgba(184, 147, 58, 0.26)', dot: '#B8933A' },
    dong:   { flag: '#7A4E6C', trim: '#C8A252', terr: 'rgba(122, 78, 108, 0.28)', dot: '#7A4E6C' },
    yuan:   { flag: '#9C884C', trim: '#E6DEC8', terr: 'rgba(156, 136, 76, 0.26)', dot: '#9C884C' },
    jin:    { flag: '#5F4D7D', trim: '#C8B8A2', terr: 'rgba(95, 77, 125, 0.30)', dot: '#5F4D7D' },
    qun:    { flag: '#6F767E', trim: '#C8C0B0', terr: 'rgba(111, 118, 126, 0.22)', dot: '#6F767E' },
  };

  function getRegionKey(mx, my) {
    if (TSG.getMapRegion) return TSG.getMapRegion(mx, my);
    if (mx <= 33) return 'bashu';
    if (my <= 34 && mx >= 44) return 'north';
    if (my >= 66 && mx >= 34 && mx <= 86) return 'jingchu';
    if (my >= 66 && mx >= 87) return 'jiangdong';
    return 'central';
  }

  function getMinimapTerrainColor(tile, mx, my) {
    var rk = getRegionKey(mx, my);
    var rp = REGION_PALETTES[rk] || REGION_PALETTES.central;
    if (tile === '~') {
      var nyR = my / (TSG.MAP_HEIGHT || 300);
      return (nyR >= 0.33 && nyR <= 0.39) ? '#7A6842' : '#2C4D6B';
    }
    if (tile === '^') {
      return rp.miniMtn;
    }
    if (tile === 'T') {
      return rp.miniForest;
    }
    if (tile === '=') return '#9E855B';
    if (tile === 'B') return '#B89A64';
    if (tile === 'V' || tile === 'C' || tile === 'G') return rp.miniPlain;
    if (tile === 'D') return '#4F3E57';
    return rp.miniPlain;
  }

  function getMinimapTerrainCanvas(mapW, mapH) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    if (minimapTerrainCache && minimapTerrainCache.w === mapW && minimapTerrainCache.h === mapH) {
      return minimapTerrainCache.canvas;
    }
    var cv = document.createElement('canvas');
    cv.width = mapW;
    cv.height = mapH;
    var cctx = cv.getContext && cv.getContext('2d');
    if (!cctx) return null;
    for (var my = 0; my < mapH; my++) {
      for (var mx = 0; mx < mapW; mx++) {
        var tile = TSG.getTile ? TSG.getTile(mx, my) : '.';
        cctx.fillStyle = getMinimapTerrainColor(tile, mx, my);
        cctx.fillRect(mx, my, 1, 1);
      }
    }
    minimapTerrainCache = { w: mapW, h: mapH, canvas: cv };
    return cv;
  }

  function buildTerritoryKey(state) {
    var owners = (state && state.townOwners) || {};
    var towns = TSG.TOWNS || {};
    var keys = Object.keys(towns).sort();
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
      var tid = keys[i];
      parts.push(tid + ':' + (owners[tid] || towns[tid].defaultOwner || 'qun'));
    }
    return parts.join('|');
  }

  function getTerritoryOverlayCanvas(mapW, mapH, state) {
    if (typeof document === 'undefined' || !document.createElement || !TSG.TOWNS) return null;
    var snapKey = mapW + 'x' + mapH + '|' + buildTerritoryKey(state);
    if (territoryOverlayCache && territoryOverlayCache.key === snapKey) {
      return territoryOverlayCache.canvas;
    }
    var ow = Math.min(210, mapW);
    var oh = Math.min(150, mapH);
    var sx = mapW / ow;
    var sy = mapH / oh;
    var cv = document.createElement('canvas');
    cv.width = ow;
    cv.height = oh;
    var cctx = cv.getContext && cv.getContext('2d');
    if (!cctx) return null;
    cctx.clearRect(0, 0, ow, oh);
    var owners = (state && state.townOwners) || {};
    var townsArr = Object.keys(TSG.TOWNS).map(function (tid) {
      var tw = TSG.TOWNS[tid];
      return { x: tw.x / sx, y: tw.y / sy, owner: owners[tid] || tw.defaultOwner || 'qun' };
    });
    var maxDistSq = Math.pow(ow * 0.125, 2);
    for (var my = 0; my < oh; my++) {
      var wmy = Math.floor(my * sy);
      for (var mx = 0; mx < ow; mx++) {
        var wmx = Math.floor(mx * sx);
        var tile = TSG.getTile ? TSG.getTile(wmx, wmy) : '.';
        if (tile === '~' || tile === '^') continue;
        var bestOwner = null;
        var bestD2 = maxDistSq + 1;
        for (var ti = 0; ti < townsArr.length; ti++) {
          var t = townsArr[ti];
          var dx = mx - t.x;
          var dy = my - t.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestOwner = t.owner;
          }
        }
        if (bestOwner) {
          var bPal = FACTION_BANNER_PAL[bestOwner] || FACTION_BANNER_PAL.qun;
          cctx.fillStyle = bPal.terr;
          cctx.fillRect(mx, my, 1, 1);
        }
      }
    }
    territoryOverlayCache = { key: snapKey, canvas: cv };
    return cv;
  }

  // 帧级 UI Hitbox 注册表（P2-2：绘制即注册热区，逆序命中顶层优先）
  TSG.UIHitbox = {
    zones: [],
    hoverId: null,
    onRightClick: null,
    onWheel: null,

    beginFrame: function () {
      this.zones.length = 0;
      this.onRightClick = null;
      this.onWheel = null;
    },

    register: function (id, x, y, w, h, onClick, onHover) {
      var fnClick = onClick;
      var fnHover = onHover;
      if (fnClick && typeof fnClick === 'object') {
        fnHover = fnClick.onHover || fnHover || null;
        fnClick = fnClick.onClick || null;
      }
      this.zones.push({
        id: id,
        x: x,
        y: y,
        w: w,
        h: h,
        onClick: typeof fnClick === 'function' ? fnClick : null,
        onHover: typeof fnHover === 'function' ? fnHover : null,
      });
    },

    setRightClick: function (fn) {
      this.onRightClick = typeof fn === 'function' ? fn : null;
    },

    setWheel: function (fn) {
      this.onWheel = typeof fn === 'function' ? fn : null;
    },

    hitTest: function (lx, ly) {
      // Pass 1: 精确命中（顶层逆序优先），彻底消除相邻行热区扩展互相抢占
      for (var i = this.zones.length - 1; i >= 0; i--) {
        var z = this.zones[i];
        if (lx >= z.x && lx <= z.x + z.w && ly >= z.y && ly <= z.y + z.h) {
          return z;
        }
      }
      // Pass 2: 仅移动端开启小按钮 44px 对称外扩兜底，按距中心最近优先
      var minSize = (TSG.Touch && TSG.Touch.enabled) ? 44 : 0;
      if (minSize > 0) {
        var best = null;
        var bestDistSq = Infinity;
        for (var j = this.zones.length - 1; j >= 0; j--) {
          var z2 = this.zones[j];
          var padX = (z2.w > 0 && z2.w < minSize) ? (minSize - z2.w) * 0.5 : 0;
          var padY = (z2.h > 0 && z2.h < minSize) ? (minSize - z2.h) * 0.5 : 0;
          if (padX === 0 && padY === 0) continue;
          if (lx >= z2.x - padX && lx <= z2.x + z2.w + padX && ly >= z2.y - padY && ly <= z2.y + z2.h + padY) {
            var cx = z2.x + z2.w * 0.5;
            var cy = z2.y + z2.h * 0.5;
            var dx = lx - cx;
            var dy = ly - cy;
            var dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              best = z2;
            }
          }
        }
        return best;
      }
      return null;
    },

    handleMove: function (lx, ly) {
      var hit = this.hitTest(lx, ly);
      this.hoverId = hit ? hit.id : null;
      if (hit && typeof hit.onHover === 'function') hit.onHover();
      return !!hit;
    },

    handleClick: function (lx, ly) {
      var hit = this.hitTest(lx, ly);
      if (hit && typeof hit.onClick === 'function') {
        hit.onClick();
        return true;
      }
      return false;
    },

    handleRightClick: function () {
      if (typeof this.onRightClick === 'function') {
        this.onRightClick();
        return true;
      }
      return false;
    },

    handleWheel: function (deltaY) {
      if (typeof this.onWheel === 'function') {
        this.onWheel(deltaY);
        return true;
      }
      return false;
    },
  };

  TSG.previewEquipStats = function (gen, slot, nextItemId, nextPlus, state) {
    if (!gen || !slot) return null;
    function cloneGenWith(itemId, plusVal) {
      var eq = Object.assign({}, gen.equip || {});
      var ep = Object.assign({}, gen.equipPlus || {});
      eq[slot] = itemId || null;
      ep[slot] = itemId ? (plusVal || 0) : 0;
      var c = Object.assign({}, gen, { equip: eq, equipPlus: ep });
      if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(c);
      return c;
    }
    function calcMetrics(g) {
      var atk = TSG.getGeneralAtk ? TSG.getGeneralAtk(g) : (g.str || 0);
      var intel = TSG.getGeneralInt ? TSG.getGeneralInt(g) : (g.int || 0);
      var wId = g.equip && g.equip.weapon;
      var wObj = (wId && TSG.ITEMS && TSG.ITEMS[wId]) || null;
      var wType = (wObj && wObj.weaponType) || (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(g) : 'sword');
      // 羽扇普攻融合 55% 智力 + 45% 攻击，其他兵器按纯物攻预估
      var physEst = wType === 'fan' ? Math.round(intel * 0.55 + atk * 0.45) : Math.round(atk);
      var stratEst = Math.round(220 * (0.8 + intel / 95));
      var spMax = TSG.getMaxSP ? TSG.getMaxSP(g, state) : Math.round(intel * 1.2);
      return { atk: Math.round(atk), physEst: physEst, stratEst: stratEst, spMax: Math.round(spMax) };
    }
    var cur = calcMetrics(gen);
    var nxt = calcMetrics(cloneGenWith(nextItemId, nextPlus));
    return {
      curAtk: cur.atk,
      nextAtk: nxt.atk,
      atkDelta: nxt.atk - cur.atk,
      curPhysEst: cur.physEst,
      nextPhysEst: nxt.physEst,
      physDelta: nxt.physEst - cur.physEst,
      curStratEst: cur.stratEst,
      nextStratEst: nxt.stratEst,
      stratDelta: nxt.stratEst - cur.stratEst,
      curSpMax: cur.spMax,
      nextSpMax: nxt.spMax,
      spDelta: nxt.spMax - cur.spMax,
    };
  };

  TSG.getFieldTargets = function (state) {
    var ch = TSG.CHAPTERS && TSG.CHAPTERS[state.chapterIdx || 0];
    var brothers = state.recruitedBrothers;
    if(TSG.Game?.state===state&&TSG.Game.optionalFront?.().length)return [];
    if (!state.chapterIdx && brothers && !brothers.oathDone && state.townOwners?.qingfeng!=='shu') {
      if (!brothers.zhangfei) return ['taoyuan'];
      if (!brothers.guanyu) return ['zhuojun'];
    }
    if(state.chapterIdx===1&&state.townOwners?.sishui==='shu'&&!state.visitedTowns?.chenliu_v&&state.townOwners.hulao!=='shu')return ['chenliu_v'];
    if(state.chapterIdx===2&&state.townOwners?.luoyang!=='shu')return ['luoyang'];
    return ((ch && ch.targets) || []).filter(function (id) {
      return TSG.TOWNS[id] && (!state.townOwners || state.townOwners[id] !== state.factionId);
    });
  };

  TSG.Renderer = {
    drawBox: function (ctx, x, y, w, h, borderColor) {
        x = Math.round(x); y = Math.round(y);
        w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
        ctx.save();
        var ink = '#0A0806', bronze = borderColor || '#B28D4B';
        var gold = '#E2C278', glint = '#F3DB99', shade = '#573F21';
        function px(a, b, c, d, col) {
            var l = Math.max(0, a), t = Math.max(0, b);
            var r = Math.min(w, a + c), f = Math.min(h, b + d);
            if (r <= l || f <= t) return;
            ctx.fillStyle = col;
            ctx.fillRect(x + l, y + t, r - l, f - t);
        }
        function plate(i, cut, col) {
            var a = w - i * 2, b = h - i * 2;
            if (a < 1 || b < 1) return;
            cut = Math.min(cut, Math.floor((a - 1) / 2), Math.floor((b - 1) / 2));
            px(i + cut, i, a - cut * 2, b, col);
            for (var j = 0; j < cut; j++) {
                px(i + j, i + cut - j, 1, b - (cut - j) * 2, col);
                px(w - i - j - 1, i + cut - j, 1, b - (cut - j) * 2, col);
            }
        }
        plate(0, 3, ink);
        plate(1, 2, shade);
        px(3, 1, w - 6, 1, bronze);
        px(1, 3, 1, h - 6, bronze);
        px(2, 2, 1, 1, bronze);
        px(w - 3, 2, 1, 1, '#8F6A35');
        px(2, h - 3, 1, 1, '#8F6A35');
        plate(2, 1, '#76562B');
        px(3, 2, w - 6, 1, gold);
        px(2, 3, 1, h - 6, gold);
        px(3, h - 3, w - 6, 1, '#98703A');
        px(w - 3, 3, 1, h - 6, '#805E30');
        plate(3, 0, '#342518');
        if (w > 8 && h > 8) {
            px(4, 4, w - 8, h - 8, '#19130F');
            for (var row = 8; row < h - 5; row += 6) {
                px(5, row, w - 10, 1, '#1F1812');
                if (row + 1 < h - 5) px(5, row + 1, w - 10, 1, '#17110D');
            }
            px(4, 4, 3, h - 8, '#120D0A');
            px(w - 7, 4, 3, h - 8, '#120D0A');
            px(7, 5, 1, h - 10, '#21180F');
            px(w - 8, 5, 1, h - 10, '#21180F');
            px(5, 4, w - 10, 1, '#100C09');
            px(5, h - 5, w - 10, 1, '#302116');
        }
        var groove = Math.min(3, Math.floor((Math.min(w, h) - 1) / 2));
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#261B12';
        ctx.strokeRect(x + groove + 0.5, y + groove + 0.5, Math.max(0, w - groove * 2 - 1), Math.max(0, h - groove * 2 - 1));
        if (w >= 56 && h >= 32) {
            function mount(right, bottom) {
                function m(a, b, c, d, col) {
                    px(right ? w - 2 - a - c : 2 + a, bottom ? h - 2 - b - d : 2 + b, c, d, col);
                }
                m(0, 0, 7, 2, shade);
                m(0, 2, 2, 5, shade);
                m(2, 2, 4, 1, '#422C17');
                m(2, 3, 1, 3, '#422C17');
                m(1, 0, 6, 1, bronze);
                m(0, 1, 1, 6, bronze);
                m(1, 1, 5, 1, gold);
                m(1, 2, 1, 4, gold);
                m(5, 1, 2, 3, bronze);
                m(4, 3, 3, 1, gold);
                m(4, 2, 1, 1, '#76562B');
                m(1, 5, 3, 2, bronze);
                m(3, 4, 1, 3, gold);
                m(2, 4, 1, 1, '#76562B');
                m(2, 2, 2, 2, glint);
                m(3, 3, 1, 1, '#D4A955');
                m(6, 0, 1, 1, glint);
                m(0, 6, 1, 1, glint);
            }
            mount(false, false); mount(true, false);
            mount(false, true); mount(true, true);
        }
        if (w >= 180 && h >= 64) {
            var mid = Math.floor(w / 2);
            px(mid - 10, 1, 20, 3, ink);
            px(mid - 8, 0, 16, 5, shade);
            px(mid - 6, 1, 12, 5, ink);
            px(mid - 9, 1, 18, 2, bronze);
            px(mid - 7, 0, 14, 1, gold);
            px(mid - 6, 2, 12, 3, '#926B34');
            px(mid - 5, 1, 10, 3, gold);
            px(mid - 4, 2, 8, 2, '#674421');
            px(mid - 3, 1, 6, 4, '#412214');
            px(mid - 2, 1, 4, 3, '#A63022');
            px(mid - 2, 1, 3, 1, '#D95835');
            px(mid - 2, 1, 1, 1, glint);
            px(mid - 8, 1, 2, 1, glint);
            px(mid + 6, 1, 2, 1, glint);
            px(mid - 5, h - 4, 10, 3, ink);
            px(mid - 4, h - 4, 8, 2, bronze);
            px(mid - 3, h - 5, 6, 3, shade);
            px(mid - 2, h - 5, 4, 3, gold);
            px(mid - 1, h - 4, 2, 2, '#956B31');
            px(mid - 1, h - 5, 2, 1, glint);
        }
        ctx.restore();
    },

    drawUnitShadow: function (ctx, x, y, rx, ry) {
      var sx = Math.round(x);
      var sy = Math.round(y);
      var radX = Math.max(8, rx || 20);
      var radY = Math.max(3, ry || 6);
      ctx.save();
      if (ctx.ellipse && ctx.beginPath && ctx.fill) {
        ctx.fillStyle = 'rgba(6, 8, 16, 0.24)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 1, radX + 4, radY + 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(4, 6, 12, 0.48)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, radX, radY, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(4, 6, 12, 0.46)';
        ctx.fillRect(sx - radX, sy - Math.floor(radY * 0.6), radX * 2, Math.max(4, Math.floor(radY * 1.2)));
        ctx.fillStyle = 'rgba(4, 6, 12, 0.25)';
        ctx.fillRect(sx - radX + 4, sy + Math.floor(radY * 0.5), Math.max(4, radX * 2 - 8), 3);
      }
      ctx.restore();
    },

    drawMoraleBar: function (ctx, x, y, w, morale, opts) {
      // 逐段平涂，保持像素边缘和零渐变 API 契约。
      opts = opts || {};
      var M = TSG.MORALE || { MIN: 0, MAX: 100, START: 50, HIGH: 75, LOW: 25 };
      var minV = typeof M.MIN === 'number' ? M.MIN : 0;
      var maxV = typeof M.MAX === 'number' ? M.MAX : 100;
      var highT = typeof M.HIGH === 'number' ? M.HIGH : 75;
      var lowT = typeof M.LOW === 'number' ? M.LOW : 25;
      var val = Math.max(minV, Math.min(maxV, typeof morale === 'number' ? morale : (M.START || 50)));
      var ratio = (maxV > minV) ? (val - minV) / (maxV - minV) : 0;
      var bx = Math.round(x);
      var by = Math.round(y);
      var bw = Math.max(88, Math.round(w || 160));
      var bh = Math.max(14, Math.min(18, Math.round(opts.h || 16)));
      var isHigh = val >= highT;
      var isLow = val <= lowT;
      const tones = isLow ? ['#762428','#a83225','#d45335','#ff9264']
        : opts.faction === 'wei' ? ['#243861','#305788','#4786ae','#89c6dd']
        : opts.faction === 'wu' ? ['#69202b','#96392d','#c35533','#ea9c50']
        : ['#154238','#226654','#39866c','#79b699'];

      ctx.save();
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(bx, by, bw, bh);
      var fillW = Math.max(0, Math.round((bw - 2) * ratio));
      if (fillW > 0) {
        tones.forEach((color,i)=>{
          const start=Math.floor(i*fillW/4);
          ctx.fillStyle=color;
          ctx.fillRect(bx+1+start,by+1,Math.floor((i+1)*fillW/4)-start,bh-2);
        });
      }
      if (isLow || isHigh) {
        ctx.shadowColor=isLow?'#ff7049':'#ffda80';
        ctx.shadowBlur=5+2*Math.sin((opts.time||0)/260);
      }
      ctx.strokeStyle = isLow?'#ff8255':isHigh?'#ffda80':'#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      ctx.shadowBlur=0;
      var fontSize = 11;
      var textY = by + Math.max(1, Math.floor((bh - fontSize) / 2) - 1);
      this.battleText(ctx, '士气 ' + Math.round(val), bx + bw / 2, textY, '#E6DEC8', fontSize, 'center', true);
      ctx.restore();
    },

    battleFrame: function(ctx,x,y,size) {
      ctx.save();
      ctx.shadowColor='#ffcf70';
      ctx.shadowBlur=5;
      ctx.strokeStyle='#C8A252';
      ctx.lineWidth=2;
      ctx.strokeRect(x-2,y-2,size+4,size+4);
      ctx.shadowBlur=0;
      ctx.strokeStyle='#8C6D32';
      ctx.strokeRect(x+1,y+1,size-2,size-2);
      ctx.fillStyle='#ffe6a5';
      for(const a of [x-2,x+size-2])for(const b of [y-2,y+size-2])ctx.fillRect(a,b,4,4);
      ctx.restore();
    },

    battleText: function(ctx,text,x,y,color,size,align,bold,width) {
      this.drawText(ctx,text,x,y,color,size,align,bold,width,true);
    },

    drawText: function (ctx, text, x, y, color, size, align, bold, maxWidth, ink) {
      var rx = Math.round(x);
      var ry = Math.round(y);
      var sz = Math.max(12, Math.round(size || 15));
      ctx.save();
      ctx.font = (bold ? 'bold ' : '') + sz + 'px ' + (sz>=17 ? 'HanText, ' : '') + TSG.CONFIG.FONT;
      ctx.textAlign = align || 'left';
      ctx.textBaseline = 'top';
      // 1226-Debug Item 6 · 常规 UI 汉字使用锐利 1px 暗影，避免粗描边发虚；超大标题保留细描边
      if (maxWidth > 0 && ctx.measureText && ctx.measureText(text).width > maxWidth) {
        ctx.translate(rx, ry);
        ctx.scale(maxWidth / ctx.measureText(text).width, 1);
        rx = ry = 0;
      }
      const rgb=/^#([0-9a-f]{6})$/i.exec(color||'');
      const darkInk=rgb && [0,2,4].every(i=>parseInt(rgb[1].slice(i,i+2),16)<150);
      if (!darkInk && (sz >= 24 || ink)) {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = 'rgba(4, 6, 14, 0.90)';
        ctx.strokeText(text, rx, ry);
      } else if(!darkInk) {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.58)';
        ctx.fillText(text, rx + 1, ry + 1);
      }
      ctx.fillStyle = color || C.text;
      ctx.fillText(text, rx, ry);
      ctx.restore();
    },

    // P3-1 · 极简 3 色语义着色解析（仅限暗金/青玉/朱砂）
    parseRichText: function (text) {
      var str = String(text || '');
      var re = /\{([gpr]):([^}]*)\}/g;
      var colorMap = { g: '#C8A252', p: '#5A8F7B', r: '#B83B2A' };
      var tokens = [];
      var last = 0;
      var m;
      while ((m = re.exec(str)) !== null) {
        if (m.index > last) {
          tokens.push({ text: str.slice(last, m.index), color: null });
        }
        tokens.push({ text: m[2], color: colorMap[m[1]] || null });
        last = re.lastIndex;
      }
      if (last < str.length) {
        tokens.push({ text: str.slice(last), color: null });
      }
      return tokens;
    },

    drawRichText: function (ctx, text, x, y, maxW, lineH, defaultColor, size, bold) {
      var sz = Math.max(12, Math.round(size || 16));
      var lh = Math.round(lineH || (sz + 8));
      var rx = Math.round(x);
      var ry = Math.round(y);
      var baseCol = defaultColor || C.text;
      var tokens = this.parseRichText(text);
      var chars = [];
      for (var t = 0; t < tokens.length; t++) {
        var tk = tokens[t];
        var col = tk.color || baseCol;
        for (var c = 0; c < tk.text.length; c++) {
          chars.push({ ch: tk.text[c], color: col });
        }
      }
      ctx.save();
      ctx.font = (bold ? 'bold ' : '') + sz + 'px ' + (sz>=17 ? 'HanText, ' : '') + TSG.CONFIG.FONT;
      var measure = function (s) {
        if (ctx.measureText) {
          var mm = ctx.measureText(s);
          if (mm && typeof mm.width === 'number') return mm.width;
        }
        var w = 0;
        for (var k = 0; k < s.length; k++) w += s.charCodeAt(k) > 255 ? sz : sz * 0.56;
        return w;
      };
      var lines = [[]];
      var curW = 0;
      for (var i = 0; i < chars.length; i++) {
        var item = chars[i];
        if (item.ch === '\n') {
          lines.push([]);
          curW = 0;
          continue;
        }
        var cw = measure(item.ch);
        if (curW > 0 && curW + cw > maxW) {
          lines.push([item]);
          curW = cw;
        } else {
          lines[lines.length - 1].push(item);
          curW += cw;
        }
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = sz >= 24 ? 3.4 : 2.6;
      ctx.strokeStyle = 'rgba(4, 6, 14, 0.92)';
      for (var li = 0; li < lines.length; li++) {
        var line = lines[li];
        var cx = rx;
        var cy = ry + li * lh;
        // 合并相邻同色字符以保持零重叠与绘制效率
        var segs = [];
        for (var j = 0; j < line.length; j++) {
          var chItem = line[j];
          if (segs.length > 0 && segs[segs.length - 1].color === chItem.color) {
            segs[segs.length - 1].text += chItem.ch;
          } else {
            segs.push({ text: chItem.ch, color: chItem.color });
          }
        }
        for (var s = 0; s < segs.length; s++) {
          var sg = segs[s];
          var sgx = Math.round(cx);
          if (sz >= 24) {
            ctx.lineWidth = 2.0;
            ctx.strokeStyle = 'rgba(4, 6, 14, 0.90)';
            ctx.strokeText(sg.text, sgx, cy);
          } else {
            ctx.fillStyle = 'rgba(4, 6, 14, 0.88)';
            ctx.fillText(sg.text, sgx + 1, cy + 1);
          }
          ctx.fillStyle = sg.color;
          ctx.fillText(sg.text, sgx, cy);
          cx += measure(sg.text);
        }
      }
      ctx.restore();
      return lines.length;
    },

    // P3-1 · 章节开篇"竖排古卷"过场标题卡（2.0s，墨黑 + 漆金 + 朱砂篆印）
    drawVerticalChapterCard: function (ctx, card, elapsedSec, W, H) {
      var alpha = 1;
      if (elapsedSec < 0.28) alpha = Math.max(0, elapsedSec / 0.28);
      else if (elapsedSec > 3.25) alpha = Math.max(0, (3.6 - elapsedSec) / 0.35);
      ctx.save();
      ctx.fillStyle = '#0B0A09';
      ctx.fillRect(0, 0, W, H);
      const scene=['guangzong','hulao','xuzhou','guandu','chibi','chengdu','dingjun','wuzhang','taoxi','jianye'][card?.chapterIdx];
      const art=scene&&TSG.CutsceneIllust?.getForEvent(scene);
      if(art&&TSG.Staging?.draw(ctx,this,W,H,art.id,elapsedSec,.66,false)){
        const place=TSG.Staging.camera(art.id,0).place.split(' · ').pop();
        this.drawText(ctx,place,W*.78,304,'#ffe5ae',16,'center',true);
      }
      ctx.globalAlpha = alpha;
      for(const x of [48,W-64]){
        ctx.fillStyle='#573921';ctx.fillRect(x,35,16,H-70);
        ctx.fillStyle='#c8a252';ctx.fillRect(x+3,35,3,H-70);
        for(const y of [32,H-44])ctx.fillRect(x-2,y,20,12);
      }
      // 外框细暗金边
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 2;
      ctx.strokeRect(56.5, 44.5, W - 113, H - 89);
      ctx.strokeStyle = 'rgba(200, 162, 82, 0.32)';
      ctx.lineWidth = 1;
      ctx.strokeRect(66.5, 54.5, W - 133, H - 109);

      // 竖向竹节分隔线
      var drawVCol = function (str, colX, startY, sz, stepY, color, bold) {
        var s = String(str || '');
        for (var i = 0; i < s.length; i++) {
          TSG.Renderer.drawText(ctx, s[i], colX, startY + i * stepY, color, sz, 'center', bold);
        }
      };

      // 右侧竖排纪年
      ctx.strokeStyle = 'rgba(140, 109, 50, 0.35)';
      ctx.beginPath();
      ctx.moveTo(W * 0.65, 110);
      ctx.lineTo(W * 0.65, H - 120);
      ctx.moveTo(W * 0.35, 110);
      ctx.lineTo(W * 0.35, H - 120);
      ctx.stroke();

      var chNumLabel = '第' + ((card && typeof card.chapterIdx === 'number' ? card.chapterIdx : 0) + 1) + '章';
      const era=String(card?.era||'');
      const step=Math.min(34,Math.floor(340/Math.max(1,era.length)));
      ctx.fillStyle='#902f22';ctx.fillRect(W*.72-21,118,42,era.length*step+32);
      ctx.strokeStyle='#e2b97a';ctx.strokeRect(W*.72-18,121,36,era.length*step+26);
      drawVCol(era,W*.72,138,Math.min(22,step-2),step,'#fff1cd',true);
      drawVCol(chNumLabel,W*.78,178,20,30,'#c8a252',true);

      // 中央大号暗金章回名
      const title=card?.title||'季汉风云', pitch=Math.min(76,Math.floor(374/title.length));
      drawVCol(title,W*.5,(H-title.length*pitch)/2,Math.min(54,pitch-5),pitch,'#efca79',true);

      // 左侧小号史评（自动分两竖列以防溢出）
      var comment = (card && card.comment) || '';
      var col1 = comment.slice(0, 11);
      var col2 = comment.slice(11, 22);
      drawVCol(col1, W * 0.28, 132, 18, 28, '#E6DEC8', false);
      if (col2) drawVCol(col2, W * 0.22, 148, 18, 28, '#C9BFAA', false);

      // 左下朱砂篆印「季汉」
      var sx = Math.round(W * 0.15 - 22), sy = H - 138;
      ctx.fillStyle = '#B83B2A';
      ctx.fillRect(sx, sy, 44, 44);
      ctx.strokeStyle = '#E6DEC8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + 3.5, sy + 3.5, 37, 37);
      this.drawText(ctx, '季', sx + 22, sy + 4, '#E6DEC8', 15, 'center', true);
      this.drawText(ctx, '汉', sx + 22, sy + 22, '#E6DEC8', 15, 'center', true);

      // 顶部纪年跨度与底部格局简注（SPEC_11 需求 3）
      if (card && card.eraSpan) {
        this.drawText(ctx, card.eraSpan + (card.keyEvent ? ('  ·  ' + card.keyEvent) : ''), W / 2, 74, '#A89F8D', 13, 'center', false);
      }
      if (card && card.factionSituation) {
        this.drawText(ctx, card.factionSituation, W / 2, H - 102, '#C9BFAA', 13, 'center', false);
      }

      this.drawText(ctx, '按任意键 / 点击跳过', W / 2, H - 72, '#8C6D32', 13, 'center', false);
      ctx.restore();
    },

    drawWrappedText: function (ctx, text, x, y, maxW, lineH, color, size, bold) {
      var str = String(text || '');
      if (str.indexOf('{g:') >= 0 || str.indexOf('{p:') >= 0 || str.indexOf('{r:') >= 0) {
        return this.drawRichText(ctx, str, x, y, maxW, lineH, color, size, bold);
      }
      var sz = Math.max(12, Math.round(size || 16));
      var lh = Math.round(lineH || (sz + 8));
      var rx = Math.round(x);
      var ry = Math.round(y);
      var lines = this.wrapPlainText(ctx,str,maxW,sz,bold);
      for (var l = 0; l < lines.length; l++) {
        this.drawText(ctx, lines[l], rx, ry + l * lh, color, sz, 'left', bold);
      }
      return lines.length;
    },

    wrapPlainText: function(ctx,str,maxW,sz,bold) {
      ctx.save();
      ctx.font = (bold ? 'bold ' : '') + sz + 'px ' + (sz>=17 ? 'HanText, ' : '') + TSG.CONFIG.FONT;
      var measure = function (s) {
        if (ctx.measureText) {
          var m = ctx.measureText(s);
          if (m && typeof m.width === 'number') return m.width;
        }
        var w = 0;
        for (var k = 0; k < s.length; k++) w += s.charCodeAt(k) > 255 ? sz : sz * 0.56;
        return w;
      };
      var NO_LINE_START = '，。！？；：、》」』）】”’…—·';
      var NO_LINE_END = '《「『（【“‘';
      var lines = [];
      var paragraphs = str.split('\n');
      for (var p = 0; p < paragraphs.length; p++) {
        var line = '';
        var para = paragraphs[p];
        for (var i = 0; i < para.length; i++) {
          var ch = para[i];
          var test = line + ch;
          if (line.length > 0 && measure(test) > maxW) {
            if (NO_LINE_START.indexOf(ch) >= 0 && line.length > 1) {
              // 避头：将行首禁则标点吸收到当前行末，或把前一字下推
              lines.push(line + ch);
              line = '';
            } else if (NO_LINE_END.indexOf(line[line.length - 1]) >= 0 && line.length > 1) {
              // 避尾：将行尾开引号推入下一行
              lines.push(line.slice(0, -1));
              line = line[line.length - 1] + ch;
            } else {
              lines.push(line);
              line = ch;
            }
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
      }
      ctx.restore();
      return lines;
    },

    drawSkillTree: function (ctx, x, y, w, h, state, selBranch, selTier, opts) {
      opts = opts || {};
      this.drawBox(ctx, x, y, w, h, C.gold);
      var sp = state.skillPoints || 0;
      var unlocked = state.unlockedNodes || {};
      this.drawText(ctx, '全军共享 · 蜀汉军略技能树', x + 28, y + 18, C.gold, 21, 'left', true);
      this.drawText(ctx, '可用军略点: ' + sp + ' 点   （升级 / 攻城各 +1）', x + w - 28, y + 22, sp > 0 ? '#7dffab' : C.dim, 15, 'right', true);

      var branches = TSG.TREE_BRANCHES || ['martial', 'command', 'strategy', 'tactics'];
      var bLen = branches.length;
      var gapX = bLen >= 4 ? 10 : 12;
      var colW = Math.floor((w - 48 - (bLen - 1) * gapX) / bLen);
      var maxTiers = 3;
      for (var bt = 0; bt < bLen; bt++) {
        var bObj = TSG.SKILL_TREE[branches[bt]];
        if (bObj && bObj.nodes && bObj.nodes.length > maxTiers) maxTiers = bObj.nodes.length;
      }
      var startY = y + 82;
      var nodeH = maxTiers >= 4 ? 58 : 72;
      var rowStep = maxTiers >= 4 ? 72 : 104;
      var selNode = null;
      var selBr = null;

      for (var b = 0; b < bLen; b++) {
        var br = TSG.SKILL_TREE[branches[b]];
        if (!br) continue;
        var cx = x + 24 + b * (colW + gapX);
        this.drawText(ctx, br.name, cx + colW / 2, y + 54, br.color, 16, 'center', true);

        // 连接线
        for (var k = 0; k < br.nodes.length - 1; k++) {
          var nA = br.nodes[k];
          var lineOn = !!unlocked[nA.id];
          ctx.save();
          ctx.strokeStyle = lineOn ? br.color : '#445070';
          ctx.lineWidth = lineOn ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(cx + colW / 2, startY + k * rowStep + nodeH);
          ctx.lineTo(cx + colW / 2, startY + (k + 1) * rowStep);
          ctx.stroke();
          ctx.restore();
        }

        // 节点框
        for (var t = 0; t < br.nodes.length; t++) {
          var node = br.nodes[t];
          var ny = startY + t * rowStep;
          var isU = !!unlocked[node.id];
          var canU = TSG.canUnlockNode ? TSG.canUnlockNode(state, node.id) : false;
          var isSel = (b === selBranch && t === selTier);
          if (isSel) { selNode = node; selBr = br; }
          var border = isSel ? C.gold : (isU ? br.color : (canU ? '#9ae6b4' : '#4d587a'));
          this.drawBox(ctx, cx, ny, colW, nodeH, border);
          if (isSel) {
            ctx.fillStyle = 'rgba(255, 216, 90, 0.12)';
            ctx.fillRect(cx + 4, ny + 4, colW - 8, nodeH - 8);
          }
          var tag = isU ? '★已学' : (canU ? '○可点' : '·锁');
          var tagCol = isU ? '#7dffab' : (canU ? C.gold : '#687088');
          this.drawText(ctx, node.name, cx + 12, ny + 10, isU ? '#ffffff' : (canU ? '#eef2ff' : '#8a95bd'), maxTiers >= 4 ? 14 : 16, 'left', isSel || isU);
          this.drawText(ctx, tag, cx + colW - 10, ny + 12, tagCol, 11, 'right', isU || canU);
          this.drawText(ctx, '耗 ' + node.cost + ' 点 · 第' + node.tier + '层', cx + 12, ny + (maxTiers >= 4 ? 33 : 44), C.dim, 11);
          if (TSG.UIHitbox && (opts.onSelect || opts.onActivate)) {
            (function (bb, tt) {
              TSG.UIHitbox.register(
                'skilltree_' + bb + '_' + tt,
                cx, ny, colW, nodeH,
                opts.onActivate ? function () { opts.onActivate(bb, tt); } : null,
                opts.onSelect ? function () { opts.onSelect(bb, tt); } : null
              );
            })(b, t);
          }
        }
      }

      // 底部详情框
      var dY = y + h - 108;
      this.drawBox(ctx, x + 22, dY, w - 44, 88, selBr ? selBr.color : C.boxBorder);
      if (selNode) {
        var uFlag = !!unlocked[selNode.id];
        var cFlag = TSG.canUnlockNode ? TSG.canUnlockNode(state, selNode.id) : false;
        this.drawText(ctx, selBr.name + ' · ' + selNode.name + '（消耗 ' + selNode.cost + ' 军略点）', x + 42, dY + 14, C.gold, 16, 'left', true);
        this.drawWrappedText(ctx, selNode.desc, x + 42, dY + 42, w - 120, 22, '#eef2ff', 14);
        var hint = uFlag ? '[已生效]' : (cFlag ? '按 Enter/Z 点亮' : (selNode.req && !unlocked[selNode.req] ? '需先点亮上一层' : '军略点不足'));
        this.drawText(ctx, hint, x + w - 44, dY + 16, cFlag ? '#7dffab' : C.dim, 13, 'right', cFlag);
      }
      this.drawText(ctx, '↑↓←→ 选择   Enter / Z 点亮   X / ESC 返回', x + w / 2, y + h - 18, C.dim, 12, 'center');
    },

    // 商店和随队换装共用试装图。只替换预览槽，确认时由场景写入装备。
    drawFitting: function(c,u,width,height,options){
      const {slot,item,preview,plus,small,onSlot}=options;
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
      rect(0,0,width,height,'#151419');
      const mid=width/2;
      if(!u){this.gearIcon(c,item,mid-48,30,96);return}
      const eq={...u.equip};
      if(preview)eq[slot]=item?.id;
      const size=small?172:height, mounted=!!eq.mount;
      const scale=mounted?(size>=210?3:2):(size>=210?4:3);
      const base=mounted?Math.floor(size/2)+scale*9:Math.floor(size/2)+(scale===4?60:56);
      const name=(it,n)=>it?it.name+(n?' +'+n:''):'空';
      const original=name(TSG.ITEMS[u.equip?.[slot]],u.equipPlus?.[slot]);
      this.drawText(c,u.name+(preview?(item?' · 试装':' · 卸装'):' · 现装'),mid,8,'#ffda89',size>200?18:16,'center',true);
      const floor=base+(mounted?8:-5)*scale;
      rect(mid-52,floor,104,6,'#785539');rect(mid-46,floor+6,92,3,'#473829');
      c.save();c.imageSmoothingEnabled=false;c.translate(mid-16*scale,base-31*scale);c.scale(scale,scale);
      TSG.Sprites?.drawOverworld?.(c,u,'down',0,0,0,1,{});
      c.restore();
      if(mounted){
        const [coat,shade]=({chitu:['#ce492b','#7b2927'],dilu:['#e6eee8','#9da8b6'],jueying:['#545473','#2c2643'],army_jueying:['#545473','#2c2643'],feidian:['#dfa954','#815333'],zaohongma:['#af462b','#6f3026']})[eq.mount]||['#a97750','#6b4437'];
        const ink='#241e26';
        const block=(x,y,w,h,color)=>rect(mid+x*scale,base+y*scale,w*scale,h*scale,color);
        // 鞍面压住武将脚部，前腿与后腿分别落在木台上。
        for(const x of [-12,-8,6,10]){
          block(x,-1,3,9,ink);block(x+1,-1,1,7,coat);
        }
        block(-18,-5,5,8,ink);block(-20,0,4,5,ink);
        block(-15,-7,29,9,ink);block(-14,-6,27,7,shade);block(-13,-6,23,4,coat);
        block(-8,-7,15,7,'#872d2c');block(-8,-2,15,1,'#edb957');
        block(-3,-7,5,8,ink);block(-2,-7,3,6,'#38505a');block(-2,0,4,1,'#ebbe72');
        block(7,-14,8,14,ink);block(9,-14,6,12,coat);
        block(9,-18,3,5,ink);block(14,-17,2,4,ink);
        block(10,-15,8,8,ink);block(14,-12,8,6,ink);
        block(11,-14,6,6,coat);block(15,-11,6,4,coat);
        block(14,-13,2,2,ink);block(18,-11,1,4,'#ebbe72');block(20,-9,1,1,ink);
        block(10,-8,4,1,'#ebbe72');block(6,-9,5,1,'#ebbe72');
      }
      const icon=(key,dx,dy,n)=>{if(eq[key])this.gearIcon(c,TSG.ITEMS[eq[key]],mid+dx*scale,base+dy*scale,n*scale)};
      icon('weapon',5,mounted?-29:-25,17);icon('shield',-17,-18,11);icon('armor',-5,-17,10);
      if(eq.helmet)this.gearIcon(c,TSG.ITEMS[eq.helmet],mid-8*scale,base-41*scale,16*scale);
      this.drawText(c,(preview?'原配 · ':TSG.SLOT_NAMES[slot]+' · ')+original,mid,size-24,'#ffda89',15,'center',true,146);
      const sw=small?164:Math.floor((width-(scale===4?190:160))/2),sh=small?45:Math.floor((height-28)/3);
      TSG.EQUIP_SLOTS.forEach((key,i)=>{
        const active=key===slot,gear=TSG.ITEMS[eq[key]],pad=small?4:6;
        const x=i<3?pad:width-sw-pad,y=(small?175:8)+(i%3)*(sh+6);
        rect(x,y,sw,sh,active?'#644a29':'#26242a');rect(x,y,3,sh,active?'#f9c863':'#4d4942');
        const n=sh>55?40:32,tx=x+n+13;
        this.gearIcon(c,gear,x+8,y+Math.floor((sh-n)/2),n);
        this.drawText(c,TSG.SLOT_NAMES[key]+(active&&preview?(item?' · 试穿':' · 卸下'):''),tx,y+sh/2-19,active?'#f4cd7d':'#c4b491',sh>55?15:13,'left',true);
        this.drawText(c,name(gear,active&&preview?plus:u.equipPlus?.[key]),tx,y+sh/2+1,'#f7eddb',sh>55?18:15,'left',true,x+sw-tx-4);
        onSlot?.(i,x,y,sw,sh);
      });
    },

    drawEquipScreen: function (ctx, x, y, w, h, state, ui, opts) {
      opts = opts || {};
      this.drawBox(ctx, x, y, w, h, C.gold);
      var party = state.party || [];
      var gen = party[ui.genIdx] || party[0];
      if (!gen) return;
      if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(gen);
      var slots = TSG.EQUIP_SLOTS || ['weapon', 'helmet', 'armor', 'shield', 'mount', 'book'];
      var curSlot = slots[ui.slotIdx] || 'weapon';
      var bag = state.gearBag || [];
      var matching = bag.map(function (entry, idx) {
        return { entry: entry, idx: idx, item: TSG.ITEMS[entry.id] };
      }).filter(function (x) { return x.item && x.item.type === curSlot; });

      const inBag=ui.focus==='bag', candidate=inBag ? matching[ui.bagIdx] : null;
      const allowed=!candidate||!TSG.canUnitEquipItem||TSG.canUnitEquipItem(gen,candidate.item).ok;
      const register=(key,i,bx,by,bw,bh,click,hover)=>{
        if(TSG.UIHitbox && (click||hover)) TSG.UIHitbox.register(key+'_'+i,bx,by,bw,bh,
          click?()=>click(i):null,hover?()=>hover(i):null);
      };
      const panelW=w-296, panelH=h-288, panelX=x+22, panelY=y+100;
      this.drawText(ctx,'装备换装',panelX,y+14,C.gold,20,'left',true);
      this.drawText(ctx,'军械库 · '+bag.length+' 件',panelX+panelW+16,y+18,C.gold,15,'left',true);
      const step=(w-40)/party.length;
      party.forEach((g,i)=>{
        const bx=panelX+Math.floor(step*i),by=y+48,bw=Math.floor(step)-5,active=g===gen;
        ctx.fillStyle=active?(ui.focus==='gen'?'#644a29':'#205441'):'#26242a';
        ctx.fillRect(bx,by,bw,38);
        if(active){ctx.strokeStyle='#f9c863';ctx.strokeRect(bx+.5,by+.5,bw-1,37)}
        this.drawText(ctx,g.name+' Lv'+g.lv,bx+bw/2,by+11,active?'#fff1cd':'#c4b491',15,'center',active,bw-8);
        register('equip_gen',i,bx,by,bw,38,opts.onGenClick,opts.onGenHover);
      });
      ctx.save();ctx.translate(panelX,panelY);
      this.drawFitting(ctx,gen,panelW,panelH,{
        slot:curSlot,preview:inBag&&allowed,item:candidate?.item,plus:candidate?.entry.plus,
        onSlot:(i,sx,sy,sw,sh)=>register('equip_slot',i,panelX+sx,panelY+sy,sw,sh,opts.onSlotClick,opts.onSlotHover)
      });
      ctx.restore();
      this.drawText(ctx,(ui.focus==='slot'?'方向键选部位':'↑↓ 选择')+'    确认 '+(inBag?(candidate?'穿戴':'卸下'):ui.focus==='gen'?'选择部位':'试穿')+'    X / Esc 返回',panelX+panelW/2,panelY+panelH+13,C.dim,14,'center');

      // 右列：匹配槽位的军械库物品 + 卸下（1226-Debug Item 19 · 不可装备武器置灰标注）
      var bLabels = matching.map(function (m) {
        var chk = TSG.canUnitEquipItem ? TSG.canUnitEquipItem(gen, m.item) : { ok: true };
        var baseLbl = m.item.name + (m.entry.plus ? '+' + m.entry.plus : '');
        return chk.ok ? baseLbl : { label: baseLbl + ' [不可用]', disabled: true };
      });
      bLabels.push({label:(matching.length?'':'无备选 · ')+'[卸下当前装备]',color:'#ffab79'});
      var bagWinSize = 8;
      var bagStart = Math.max(0, Math.min(Math.max(0, bLabels.length - bagWinSize), (ui.bagIdx || 0) - 3));
      var visibleBag = bLabels.slice(bagStart, bagStart + bagWinSize);
      var visibleBagIdx = Math.max(0, Math.min(visibleBag.length - 1, (ui.bagIdx || 0) - bagStart));
      this.drawMenu(ctx, panelX+panelW+14, panelY, 238, panelH+36, visibleBag, visibleBagIdx, {
        lineH: 29, size: 14, staticCursor: ui.focus !== 'bag',
        borderColor: ui.focus === 'bag' ? C.gold : C.boxInner,
        hitboxPrefix: 'equip_bag',
        onItemHover: opts.onBagHover ? function (i) { opts.onBagHover(bagStart + i); } : undefined,
        onItemClick: opts.onBagClick ? function (i) { opts.onBagClick(bagStart + i); } : undefined,
      });
      if (bLabels.length > bagWinSize) {
        this.drawText(ctx, (bagStart + 1) + '-' + Math.min(bLabels.length, bagStart + bagWinSize) + '/' + bLabels.length, x + w - 114, y + 18, C.dim, 11, 'right', false);
      }

      // 底部属性与详情
      var botY = y + h - 148;
      this.drawBox(ctx, x + 22, botY, w - 44, 126);
      this.drawPortrait(ctx, x + 40, botY + 20, 84, gen);
      this.drawText(ctx, gen.name + '  攻:' + TSG.getGeneralAtk(gen) + '  防:' + TSG.getGeneralDef(gen) + '  智:' + TSG.getGeneralInt(gen) + '  速:' + TSG.getGeneralSpd(gen) + '  兵:' + gen.maxSoldiers, x + 144, botY + 18, C.gold, 15, 'left', true);
      var eqId = gen.equip[curSlot];
      var eqObj = eqId ? TSG.ITEMS[eqId] : null;
      var selBag = (ui.focus === 'bag' && matching[ui.bagIdx]) ? matching[ui.bagIdx] : null;
      var selBagCheck = (selBag && TSG.canUnitEquipItem) ? TSG.canUnitEquipItem(gen, selBag.item) : { ok: true, reason: '' };
      var infoText = selBag
        ? ('备选: ' + selBag.item.name + ' — ' + selBag.item.desc)
        : (eqObj ? ('当前' + TSG.SLOT_NAMES[curSlot] + ': ' + eqObj.name + ' — ' + eqObj.desc) : ('当前' + TSG.SLOT_NAMES[curSlot] + ': 空'));
      this.drawText(ctx,infoText,x+144,botY+40,'#eef2ff',13,'left',false,w-184);
      if (ui.focus === 'bag' && selBag && !selBagCheck.ok) {
        this.drawText(ctx, '✖ 不可装备：' + selBagCheck.reason, x + 144, botY + 78, '#B83B2A', 12, 'left', true);
      } else if (ui.errorMsg) {
        this.drawText(ctx, '✖ ' + ui.errorMsg, x + 144, botY + 78, '#B83B2A', 12, 'left', true);
      } else if (ui.focus === 'bag' && TSG.previewEquipStats) {
        var candEntry = matching[ui.bagIdx] || null;
        var pv = TSG.previewEquipStats(gen, curSlot, candEntry ? candEntry.entry.id : null, candEntry ? (candEntry.entry.plus || 0) : 0, state);
        if (pv) {
          var fmtDelta = function (n) { return n > 0 ? ('+' + n) : String(n); };
          var pvLine = '普攻预估 ' + pv.curPhysEst + '→' + pv.nextPhysEst + ' (' + fmtDelta(pv.physDelta) + ')' +
            '  ｜  计策预估 ' + pv.curStratEst + '→' + pv.nextStratEst + ' (' + fmtDelta(pv.stratDelta) + ')' +
            '  ｜  SP上限 ' + pv.curSpMax + '→' + pv.nextSpMax;
          var pvCol = (pv.physDelta > 0 || pv.stratDelta > 0) ? '#9be0c3' : ((pv.physDelta < 0 || pv.stratDelta < 0) ? '#ffd67a' : '#E6DEC8');
          this.drawText(ctx, pvLine, x + 144, botY + 78, pvCol, 12, 'left', true);
        }
      }
      if (curSlot === 'weapon') {
        var allowedWt = TSG.getAllowedWeaponTypes ? TSG.getAllowedWeaponTypes(gen) : [];
        var allowedTxt = allowedWt.map(function (wt) { return (TSG.WEAPON_TYPES && TSG.WEAPON_TYPES[wt] && TSG.WEAPON_TYPES[wt].name) || wt; }).join('/');
        var wtInspectItem = selBag ? selBag.item : eqObj;
        var wtInspectType = (wtInspectItem && wtInspectItem.weaponType) || (TSG.getNativeWeaponType ? TSG.getNativeWeaponType(gen) : (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(gen) : 'sword'));
        var wtMeta = TSG.WEAPON_TYPES && TSG.WEAPON_TYPES[wtInspectType];
        if (wtMeta && ui.focus !== 'bag') {
          this.drawText(ctx, '限定兵系：[' + allowedTxt + ']  ｜  特性[' + wtMeta.short + ']：' + wtMeta.desc, x + 144, botY + 59, '#C8A252', 12, 'left', false, w - 184);
        } else if (wtMeta && ui.focus === 'bag') {
          this.drawText(ctx, '限定[' + allowedTxt + ']  特性[' + wtMeta.short + ']：' + wtMeta.desc, x + 144, botY + 59, '#C8A252', 12, 'left', false, w - 184);
        }
      }
      if(inBag && !selBag) this.drawText(ctx,'卸下后放回军械库',x+144,botY+100,C.dim,13);
    },

    // TASK-26.4 · FC 原版 5 人平行前后错位阵型偏移表（-1 后排 / 0 中排 / 1 前排，严禁 9 宫格）
    FORMATION_STAGGER: {
      san:       [0, 0, 0, 0, 0],
      heyi:      [1, 0, -1, 0, 1],
      chongfang: [1, -1, 1, -1, 1],
      bailang:   [-1, 1, 1, 1, -1],
      yulin:     [-1, 0, 1, 0, -1],
      fengshi:   [-1, 0, 1, 0, -1],
      fangyuan:  [0, 1, -1, 1, 0],
      bagua:     [0, 1, 0, -1, 0],
    },

    drawFormationDiagram: function (ctx, x, y, w, h, formationId) {
      var bx = Math.round(x), by = Math.round(y), bw = Math.round(w), bh = Math.round(h);
      var stg = (this.FORMATION_STAGGER && this.FORMATION_STAGGER[formationId]) || [0, 0, 0, 0, 0];
      ctx.save();
      ctx.fillStyle = '#12100E';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      // 3 条纵向虚参考线（后 / 中 / 前），明确 5 人平行前后错位
      var colX = [bx + Math.round(bw * 0.24), bx + Math.round(bw * 0.50), bx + Math.round(bw * 0.76)];
      ctx.fillStyle = 'rgba(140, 109, 50, 0.25)';
      for (var ci = 0; ci < 3; ci++) {
        ctx.fillRect(colX[ci], by + 16, 1, bh - 22);
      }
      this.drawText(ctx, '后   中   前', bx + bw / 2, by + 3, '#A89F8D', 10, 'center', false);
      var rowStep = Math.floor((bh - 22) / 5);
      for (var i = 0; i < 5; i++) {
        var offset = stg[i] || 0;
        var px = colX[offset + 1];
        var py = by + 18 + i * rowStep + Math.floor(rowStep / 2);
        ctx.fillStyle = i === 0 ? '#C8A252' : '#5A8F7B';
        ctx.fillRect(px - 6, py - 4, 12, 8);
        ctx.strokeStyle = '#E6DEC8';
        ctx.strokeRect(px - 5.5, py - 3.5, 11, 7);
        this.drawText(ctx, String(i + 1), bx + 9, py - 5, '#A89F8D', 9, 'left', false);
      }
      ctx.restore();
    },

    drawBar: function (ctx, x, y, w, h, ratio, color, bgColor, opts) {
        opts = opts || {};
        x = Math.round(x); y = Math.round(y);
        w = Math.max(0, Math.round(w)); h = Math.max(0, Math.round(h));
        if (!w || !h) return;
        ratio = Number(ratio);
        ratio = Number.isNaN(ratio) ? 0 : Math.max(0, Math.min(1, ratio));
        color = color || '#BD3B27';
        bgColor = bgColor || '#14100D';
        ctx.save();
        function p(a, b, c, d, col) {
            var l = Math.max(0, a), t = Math.max(0, b);
            var r = Math.min(w, a + c), f = Math.min(h, b + d);
            if (r <= l || f <= t) return;
            ctx.fillStyle = col;
            ctx.fillRect(x + l, y + t, r - l, f - t);
        }
        function tint(col, amount, fallback) {
            var s = String(col).trim();
            if (/^#[0-9a-f]{3}$/i.test(s)) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
            var rgb;
            if (/^#[0-9a-f]{6}$/i.test(s)) {
                rgb = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
            } else {
                var match = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);
                if (!match) return fallback;
                rgb = [Number(match[1]), Number(match[2]), Number(match[3])];
            }
            for (var j = 0; j < 3; j++) {
                var v = rgb[j];
                rgb[j] = Math.max(0, Math.min(255, Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount))));
            }
            return 'rgb(' + rgb.join(',') + ')';
        }
        var shine = opts.highlight || tint(color, 0.46, '#FFE0A0');
        var low = opts.shadowColor || tint(color, -0.39, '#582318');
        var crest = tint(color, 0.19, '#E7B363');
        var ink = '#0D0A08', bronze = opts.borderColor || '#7E6236';
        var framed = opts.frame !== false && opts.border !== false;
        var pad = framed ? (h >= 7 && w >= 9 ? 2 : h >= 3 && w >= 5 ? 1 : 0) : 0;
        var cut = pad === 2 && h >= 9 && w >= 16 ? 2 : pad ? 1 : 0;
        function slab(i, notch, col) {
            var a = w - i * 2, b = h - i * 2;
            p(i + notch, i, a - 2 * notch, b, col);
            for (var k = 0; k < notch; k++) {
                p(i + k, i + notch - k, 1, b - 2 * (notch - k), col);
                p(w - i - k - 1, i + notch - k, 1, b - 2 * (notch - k), col);
            }
        }
        if (pad) {
            slab(0, cut, ink);
            if (pad === 2) {
                slab(1, cut - 1, bronze);
                p(2, 1, w - 4, 1, '#9A7840');
                p(2, h - 2, w - 4, 1, '#B28D4B');
                p(1, 2, 1, h - 4, '#624823');
                p(w - 2, 2, 1, h - 4, '#A78344');
                if (w >= 16) {
                    p(2, 1, 2, 1, '#C6A15C');
                    p(w - 4, h - 2, 2, 1, '#E2C278');
                }
            } else if (w >= 7) {
                p(1, 0, w - 2, 1, '#624823');
                p(1, h - 1, w - 2, 1, bronze);
            }
        }
        var iw = w - 2 * pad, ih = h - 2 * pad;
        p(pad, pad, iw, ih, bgColor);
        if (ih >= 3) {
            p(pad, pad, iw, 1, '#0D0A08');
            p(pad, pad + ih - 1, iw, 1, '#2D2116');
        }
        var fw = ratio === 0 ? 0 : Math.min(iw, Math.max(1, Math.round(iw * ratio)));
        if (fw > 0) {
            p(pad, pad, fw, ih, color);
            if (ih >= 2) p(pad, pad, fw, 1, shine);
            if (ih >= 3) p(pad, pad + ih - 1, fw, 1, low);
            if (ih >= 6) p(pad, pad + 1, fw, 1, crest);
            if (fw >= 3 && ih >= 4) {
                p(pad, pad + 1, 1, ih - 2, crest);
                p(pad + fw - 1, pad + 1, 1, ih - 2, low);
            }
        }
        if (opts.cells && iw >= 4) {
            var cells = opts.cells === true ? 10 : Math.floor(Number(opts.cells));
            cells = Math.min(Math.floor(iw / 2), Number.isFinite(cells) ? cells : 0);
            var baseAlpha = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1;
            for (var i = 1; i < cells; i++) {
                var tick = Math.round(iw * i / cells);
                if (tick < 1 || tick >= iw) continue;
                var major = i % 5 === 0;
                ctx.globalAlpha = baseAlpha * (major ? 0.76 : 0.48);
                p(pad + tick, pad, 1, ih, opts.tickColor || '#160F09');
                ctx.globalAlpha = baseAlpha;
                if (ih >= 4) {
                    p(pad + tick, pad, 1, major ? 2 : 1, '#362414');
                    p(pad + tick, pad + ih - 1, 1, 1, '#4A341D');
                }
                if (major && pad === 2) p(pad + tick, h - 2, 1, 1, '#E2C278');
            }
            ctx.globalAlpha = baseAlpha;
        }
        ctx.restore();
    },

    // 16 格图标，商店与试装共用同一套兵器轮廓。
    gearIcon:function(c,it,x,y,size){
      if(TSG.drawGearPixel && it?.id && TSG.ITEMS?.[it.id]){
        c.save();TSG.drawGearPixel(c,TSG.ITEMS[it.id],x,y,size);c.restore();return;
      }
      if(!it)return;
      c.save();c.translate(x,y);c.scale(size/16,size/16);
      const gold='#e7b85c',steel='#c5dce1',dark='#637f92',red='#ae5032',wood='#b97b45';
      const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
      const kind=it.weaponType||it.type;
      if(size===20){
        r(0,0,16,16,'#100f0e');
        r(0,0,5,1,'#87683a');r(11,15,5,1,'#87683a');
      }
      switch(kind){
        case 'consumable':
          r(5,1,6,3,gold);r(6,4,4,2,steel);r(4,6,8,9,red);r(3,8,10,5,red);
          r(4,8,2,3,'#f69066');r(7,8,3,5,gold);r(8,9,1,3,'#70251d');break;
        case 'bow':
          for(let i=0;i<14;i++){r(3+Math.round(6*Math.sin(i*Math.PI/13)),1+i,2,1,gold)}
          r(3,1,1,14,steel);r(1,7,14,1,wood);r(12,6,2,3,steel);r(1,6,2,3,red);r(9,6,2,4,gold);break;
        case 'fan':
          r(7,7,2,9,wood);
          for(let i=-2;i<=2;i++)for(let j=0;j<9;j++){
            const x=7+Math.round(i*(1+j/4)),y=9-j+Math.abs(i);
            r(x,y,2,1,j<3?dark:steel);if(j===8)r(x,y,2,1,'#fff6d7');
          }
          r(4,9,8,2,gold);break;
        case 'helmet':
          r(2,6,12,7,dark);r(4,4,8,6,steel);r(7,1,2,10,gold);r(8,1,5,2,red);r(1,10,14,2,gold);break;
        case 'armor':
          {
          const light=it.id==='bujia'||it.id==='pijia'||it.id==='baguapao',base=it.id==='huangjinkai'?gold:light?(it.id==='pijia'?wood:'#8ba494'):steel;
          r(1,3,14,5,light?base:dark);r(4,4,8,11,base);r(6,3,4,3,'#33273a');
          if(light){
            for(let i=0;i<4;i++){r(9-i,5+i,1,2,'#fff0ca');r(4+i*2,12,1,3,'#49655b')}
            r(2,6,2,2,gold);r(12,6,2,2,gold);
          }else{
            for(let j=0;j<4;j++)for(let i=0;i<3;i++){
              const sx=4+i*3+j%2,sy=6+j*2;
              r(sx,sy,2,2,dark);r(sx,sy,1,1,'#fff2cf');
            }
            for(const x of [2,12]){r(x,4,2,2,gold);r(x,4,1,1,'#fff3cc')}
          }
          r(4,10,8,2,red);r(7,10,2,2,gold);break;
        }
        case 'shield':
          r(2,2,12,10,gold);r(4,12,8,2,gold);r(6,14,4,1,gold);r(3,3,10,8,dark);
          r(7,3,2,10,steel);r(5,6,6,3,gold);r(7,6,2,2,red);break;
        case 'mount':
          r(2,6,4,9,'#764331');r(4,4,7,11,wood);r(4,2,2,3,wood);r(8,1,2,4,wood);
          r(9,6,6,5,wood);r(8,5,2,2,'#201415');r(11,6,1,5,gold);r(5,10,6,1,red);r(14,8,1,1,'#211510');break;
        case 'book':
          r(2,2,12,12,'#467686');r(3,2,2,12,gold);r(9,3,3,7,steel);
          r(5,12,9,2,'#efdeae');for(let j=3;j<12;j+=3)r(2,j,4,1,'#fff6db');break;
        default:{
          const spear=kind==='spear',blade=kind==='blade';
          for(let i=1;i<15;i++){
            const shaft=i<5||spear&&i<11;
            r(i,15-i,2,1,shaft?wood:dark);
            if(!shaft)r(i,15-i,1,1,'#f0ffff');
          }
          if(spear){r(12,1,3,3,steel);r(11,3,2,2,'#fff');r(9,5,2,5,red);r(8,5,3,1,gold)}
          else{
            if(blade)for(let i=5;i<=14;i++){
              const y=15-i-(i>=11?1:0),w=i>12?15-i:3;
              r(i,y,1,w,dark);r(i,y+w,1,1,'#fff5da');
            }
            for(let i=1;i<4;i++)r(2+i,8+i,2,1,gold);r(1,13,2,2,red)}
        }
      }
      c.restore();
    },
    drawGoldFrame: function (ctx, x, y, w, h, opts) {
        opts = opts || {};
        x = Math.round(x); y = Math.round(y);
        w = Math.max(0, Math.round(w)); h = Math.max(0, Math.round(h));
        if (w < 1 || h < 1) return;
        ctx.save();
        var ink = opts.ink || '#0A0806';
        var rim = opts.borderColor || opts.color || opts.gold || '#B28D4B';
        var light = opts.highlight || '#E2C278';
        var dark = opts.shadowColor || '#573F21';
        var hot = '#F3DB99';
        function p(a, b, c, d, col) {
            var l = Math.max(0, a), t = Math.max(0, b);
            var r = Math.min(w, a + c), f = Math.min(h, b + d);
            if (r <= l || f <= t) return;
            ctx.fillStyle = col;
            ctx.fillRect(x + l, y + t, r - l, f - t);
        }
        function rail(i, cut, hi, lo) {
            var a = w - 2 * i, b = h - 2 * i;
            if (a <= 0 || b <= 0) return;
            cut = Math.min(cut, Math.floor((a - 1) / 2), Math.floor((b - 1) / 2));
            p(i + cut, i, a - cut * 2, 1, hi);
            p(i, i + cut, 1, b - cut * 2, hi);
            p(i + cut, h - 1 - i, a - cut * 2, 1, lo);
            p(w - 1 - i, i + cut, 1, b - cut * 2, lo);
            for (var n = 1; n <= cut; n++) {
                p(i + cut - n, i + n, 1, 1, hi);
                p(w - 1 - i - cut + n, i + n, 1, 1, n === cut ? lo : hi);
                p(i + cut - n, h - 1 - i - n, 1, 1, n === cut ? hi : lo);
                p(w - 1 - i - cut + n, h - 1 - i - n, 1, 1, lo);
            }
        }
        var fill = typeof opts.fill === 'string' ? opts.fill : opts.fillColor || opts.bgColor || opts.background;
        if (opts.fill === true && !fill) fill = '#19130F';
        if (typeof fill === 'string' && opts.fill !== false) {
            p(2, 2, w - 4, h - 4, fill);
            p(3, 1, w - 6, 1, fill);
            p(3, h - 2, w - 6, 1, fill);
        }
        var thin = opts.thin || opts.compact || w < 28 || h < 18;
        rail(0, thin ? 1 : 3, ink, ink);
        rail(1, thin ? 0 : 2, rim, dark);
        if (w > 5 && h > 5) rail(2, thin ? 0 : 1, light, '#8A6633');
        if (!thin) {
            rail(3, 0, '#382817', '#382817');
            if (opts.inner !== false) rail(4, 0, '#674A27', '#A67C3D');
            p(7, 1, Math.min(12, w - 14), 1, '#D0AB60');
            p(w - 19, h - 2, Math.min(12, w - 14), 1, '#745128');
            if (opts.corners !== false && opts.ornate !== false && w >= 40 && h >= 24) {
                function fitting(rx, ry) {
                    function q(a, b, c, d, col) {
                        p(rx ? w - a - c : a, ry ? h - b - d : b, c, d, col);
                    }
                    q(2, 2, 8, 2, dark);
                    q(2, 4, 2, 6, dark);
                    q(3, 2, 7, 1, light);
                    q(2, 3, 1, 7, light);
                    q(3, 3, 5, 1, rim);
                    q(3, 4, 1, 4, rim);
                    q(4, 4, 3, 3, '#392615');
                    q(4, 4, 2, 2, hot);
                    q(5, 5, 1, 1, '#C39645');
                    q(7, 3, 2, 3, rim);
                    q(6, 5, 3, 1, light);
                    q(3, 7, 3, 2, rim);
                    q(5, 6, 1, 3, light);
                    q(9, 2, 1, 1, hot);
                    q(2, 9, 1, 1, hot);
                }
                if(w>=220 && h>=96 && opts.ornate!==false){
                  // 角部回纹与两侧朱砂铆钉
                  for(const right of [false,true])for(const bottom of [false,true]){
                    const step=(a,b,c,d,col)=>p(right?w-a-c:a,bottom?h-b-d:b,c,d,col);
                    step(6,6,25,2,rim);step(6,6,2,19,rim);
                    step(12,7,2,5,light);step(12,11,10,1,light);
                    step(21,8,1,4,light);step(16,8,2,2,dark);
                    step(7,13,5,2,light);step(11,13,1,9,light);step(7,21,5,1,light);
                    step(27,5,5,5,dark);step(28,6,3,3,'#ae4126');step(28,6,1,1,hot);
                  }
                }
                fitting(false, false); fitting(true, false);
                fitting(false, true); fitting(true, true);
            }
            if (w >= 96 && h >= 36 && opts.ornate !== false && opts.studs !== false) {
                var mid = Math.floor(w / 2);
                for (var edge = 0; edge < 2; edge++) {
                    var yy = edge ? h - 5 : 1;
                    p(mid - 6, yy + 1, 12, 2, dark);
                    p(mid - 4, yy, 8, 4, '#684923');
                    p(mid - 3, yy, 6, 3, rim);
                    p(mid - 2, yy, 4, 1, light);
                    p(mid - 1, yy + 1, 2, 2, opts.accent || '#A63022');
                    p(mid - 1, yy + 1, 1, 1, hot);
                    p(mid - 6, yy + 1, 1, 1, light);
                    p(mid + 5, yy + 1, 1, 1, light);
                }
            }
        }
        ctx.restore();
    },

    drawFittedText: function (ctx, text, x, y, width, color, size, bold) {
      ctx.save();
      ctx.font = (bold ? 'bold ' : '') + size + 'px ' + TSG.CONFIG.FONT;
      const measure = str => ctx.measureText?.(str)?.width || str.length * size;
      let label = String(text);
      if (measure(label) > width) {
        while (label && measure(label + '…') > width) label = label.slice(0,-1);
        label += '…';
      }
      ctx.restore();
      this.drawText(ctx,label,x,y,color,size,'left',bold);
    },

    dialogueFrame: function (ctx, x, y, w, h, speaker, portraitOffset) {
        x = Math.round(x); y = Math.round(y);
        w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
        portraitOffset = Math.max(0, Math.round(Number(portraitOffset) || 0));
        ctx.save();
        this.drawBox(ctx, x, y, w, h);
        this.drawGoldFrame(ctx,x,y,w,h);
        function p(a, b, c, d, col) {
            if (c <= 0 || d <= 0) return;
            ctx.fillStyle = col;
            ctx.fillRect(x + a, y + b, c, d);
        }
        var ink = '#0A0806', gold = '#E2C278', rim = '#B28D4B';
        var dark = '#573F21', hot = '#F3DB99';
        if (w >= 32 && h >= 20) {
            p(5, 3, w - 10, 4, '#2C2016');
            p(5, h - 7, w - 10, 4, '#2C2016');
            p(8, 3, w - 16, 1, '#75512B');
            p(8, 4, w - 16, 1, '#47301D');
            p(8, 6, w - 16, 1, '#100C09');
            p(8, h - 7, w - 16, 1, '#100C09');
            p(8, h - 5, w - 16, 1, '#49321F');
            p(8, h - 4, w - 16, 1, '#906936');
            for (var k = 14; k < w - 16; k += 12) {
                p(k, 4, 4, 1, '#573A21');
                p(k + 4, 5, 2, 1, '#3C2919');
                p(k, h - 5, 3, 1, '#5B3E24');
            }
            for (var side = 0; side < 2; side++) {
                var sx = side ? w - 7 : 3;
                p(sx, 7, 4, h - 14, '#100C09');
                p(sx + 1, 8, 2, h - 16, '#70532F');
                p(sx + (side ? 2 : 1), 9, 1, h - 18, '#AB8951');
                p(sx + (side ? 1 : 2), 9, 1, h - 18, '#634727');
                for (var sy = 13; sy < h - 10; sy += 7) {
                    p(sx + 1, sy, 2, 1, '#846137');
                }
                for (var end = 0; end < 2; end++) {
                    var ey = end ? h - 10 : 6;
                    p(sx - 1, ey, 6, 4, ink);
                    p(sx, ey, 4, 3, dark);
                    p(sx, ey, 4, 1, gold);
                    p(sx + 1, ey + 1, 2, 1, rim);
                    p(sx + 1, ey, 1, 1, hot);
                }
            }
            function bracket(rx, ry) {
                function b(a, v, c, d, col) {
                    p(rx ? w - a - c : a, ry ? h - v - d : v, c, d, col);
                }
                b(2, 2, 10, 2, dark);
                b(2, 4, 2, 5, dark);
                b(3, 2, 9, 1, gold);
                b(2, 3, 1, 5, gold);
                b(3, 3, 6, 1, rim);
                b(3, 4, 1, 3, rim);
                b(4, 4, 3, 3, '#422C17');
                b(4, 4, 2, 2, hot);
                b(5, 5, 1, 1, '#C69649');
                b(8, 3, 2, 3, rim);
                b(7, 5, 3, 1, gold);
                b(11, 2, 1, 1, hot);
            }
            bracket(false, false); bracket(true, false);
            bracket(false, true); bracket(true, true);
        }
        var name = speaker == null ? '' : String(speaker).trim();
        if (name && w >= 44 && h >= 18) {
            var fontSize = w < 100 ? 10 : 12;
            ctx.font = 'bold ' + fontSize + 'px "SimSun", "Songti SC", "Noto Serif CJK SC", serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            var tw = ctx.measureText ? Math.ceil(ctx.measureText(name).width) : Array.from(name).length * fontSize;
            var seal = false;
            var inset = w >= 80 ? 10 : 5;
            var pw = Math.min(w - inset * 2, Math.max(seal ? 54 : 30, tw + (seal ? 29 : 14)));
            var ph = 20;
            var ox = Math.max(inset, Math.min(inset + portraitOffset, w - inset - pw));
            var oy = -Math.min(10, Math.max(0, y));
            function n(a, b, c, d, col) { p(ox + a, oy + b, c, d, col); }
            n(2, 1, pw - 4, ph, ink);
            n(0, 3, pw, ph - 5, ink);
            n(2, 0, pw - 4, ph, ink);
            n(1, 2, pw - 2, ph - 4, dark);
            n(2, 1, pw - 4, ph - 2, rim);
            n(3, 1, pw - 6, 1, gold);
            n(1, 3, 1, ph - 6, gold);
            n(2, ph - 3, pw - 4, 2, '#745027');
            n(pw - 3, 3, 2, ph - 6, '#694622');
            n(3, 3, pw - 6, ph - 6, '#3A170F');
            n(4, 3, pw - 8, 1, gold);
            n(3, 4, 1, ph - 8, gold);
            n(4, 4, pw - 8, ph - 8, '#8A261C');
            n(4, 4, pw - 8, 1, '#C54A2D');
            n(5, 5, pw - 10, 1, '#A63321');
            n(4, ph - 6, pw - 8, 2, '#681A14');
            n(4, ph - 4, pw - 8, 1, '#B28D4B');
            n(pw - 4, 4, 1, ph - 8, '#B28D4B');
            n(3, 1, 3, 1, hot);
            n(pw - 6, 1, 3, 1, hot);
            n(1, 4, 1, 2, hot);
            var tx = 7;

            ctx.font = 'bold ' + fontSize + 'px "SimSun", "Songti SC", "Noto Serif CJK SC", serif';
            ctx.textAlign = 'center';
            var room = Math.max(1, pw - tx - 6);
            var cx = x + ox + tx + Math.floor(room / 2);
            var cy = y + oy + 10;
            ctx.fillStyle = '#38110B';
            ctx.fillText(name, cx + 1, cy + 1, room);
            ctx.fillStyle = '#FFE5A2';
            ctx.fillText(name, cx, cy, room);
        }
        ctx.restore();
    },

    pageArrow(ctx,x,y){
      const dy=TSG.Game?.state?.journey?.still?0:Math.round(3*Math.sin(Date.now()/210));
      ctx.save();
      for(let i=0;i<5;i++){
        ctx.fillStyle=i<2?'#ffdf91':'#c8a252';
        ctx.fillRect(x-9+2*i,y+3+dy+2*i,18-4*i,2);
      }
      ctx.restore();
    },

    drawMenu: function (ctx, x, y, w, h, items, selectedIdx, opts) {
      opts = opts || {};
      var lineH = opts.lineH || 26;
      var size = opts.size || 15;
      var cols = opts.cols || 1;
      var colW = Math.floor((w - 28) / cols);
      this.drawBox(ctx, x, y, w, h, opts.borderColor);
      if (opts.lacquer) this.drawGoldFrame(ctx,x,y,w,h);
      var blink = Math.floor(Date.now() / 520) % 2 === 0;
      for (var i = 0; i < items.length; i++) {
        var row = Math.floor(i / cols);
        var col = i % cols;
        var ix = x + 16 + col * colW;
        var iy = y + 12 + row * lineH;
        var item = items[i];
        var label = typeof item === 'string' ? item : item.label;
        var disabled = typeof item === 'object' && item.disabled;
        var color = disabled ? '#93929a' : item.color || (i === selectedIdx ? C.gold : C.text);
        var zoneId = (opts.hitboxPrefix || 'menu') + '_' + i;
        var isHover = !!(TSG.UIHitbox && TSG.UIHitbox.hoverId === zoneId);
        // 统一国风菜单选中与悬停光标（暖墨金底 + 单枚朱砂/鎏金竖标 + 单枚右指像素金箭）
        {
            const selected = i === selectedIdx;
            const hovered = Boolean(isHover);
            const mx = Math.round(ix);
            const my = Math.round(iy);
            const mw = Math.max(0, Math.round(colW));
            const mh = Math.max(0, Math.round(lineH));

            if ((selected || hovered) && mw >= 14 && mh >= 9) {
                ctx.save();
                ctx.globalAlpha = 1;
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
                ctx.shadowColor = 'transparent';

                const inset = opts && opts.compact ? 0 : 1;
                const top = my + inset;
                const height = mh - inset * 2;
                const cy = my + Math.floor(mh / 2);

                if (selected) {
                    ctx.fillStyle = 'rgba(200, 162, 82, 0.20)';
                    ctx.fillRect(mx - 2, top, mw, height);
                    ctx.fillStyle = opts.lacquer ? '#B83B2A' : (disabled ? '#93929a' : '#C8A252');
                    ctx.fillRect(mx - 2, top, 3, height);

                    // 单枚右指像素金箭
                    var arrowX = mx + 5 + (opts.nudge || 0);
                    ctx.fillStyle = disabled ? '#93929a' : (blink || opts.staticCursor ? '#ffe6a8' : '#F2CC79');
                    ctx.fillRect(arrowX, cy - 3, 1, 7);
                    ctx.fillRect(arrowX + 1, cy - 2, 1, 5);
                    ctx.fillRect(arrowX + 2, cy - 1, 1, 3);
                    ctx.fillRect(arrowX + 3, cy, 1, 1);
                } else {
                    // 悬停弱于键盘选中，不画箭头避免双光标错觉
                    ctx.fillStyle = 'rgba(200, 162, 82, 0.09)';
                    ctx.fillRect(mx - 2, top, mw, height);
                    ctx.fillStyle = 'rgba(200, 162, 82, 0.45)';
                    ctx.fillRect(mx - 2, top + 1, 1, height - 2);
                }

                ctx.restore();
            }
        }
        if(item.detail!==undefined){
          ctx.fillStyle=i===selectedIdx?'#392817':'#1c1914';
          ctx.fillRect(ix+12,iy-2,colW-20,lineH-4);
          ctx.strokeStyle=i===selectedIdx?'#c8a252':'#54432c';
          ctx.strokeRect(ix+12.5,iy-1.5,colW-21,lineH-5);
          this.drawFittedText(ctx,label,ix+24,iy+3,colW-42,color,size,true);
          this.drawFittedText(ctx,item.detail,ix+24,iy+23,colW-42,'#c8bdab',13,false);
          const slotIndex=i;
          if(TSG.UIHitbox&&opts.onItemClick)TSG.UIHitbox.register(zoneId,ix-4,iy-2,colW-4,lineH-2,()=>opts.onItemClick(slotIndex),()=>opts.onItemHover?.(slotIndex));
          continue;
        }
        const textY=iy+Math.max(0,Math.floor((lineH-size)/2));
        if(item.price)this.drawText(ctx,item.price,ix+colW-16,textY,i===selectedIdx?'#ffe0a0':'#d9bb7d',size,'right',true);
        if(opts.gearItems)this.gearIcon(ctx,opts.gearItems[i],ix+12,iy+Math.floor((lineH-20)/2),20);
        if(opts.gearItems)this.drawFittedText(ctx,label,ix+38,textY,colW-156,color,size,i===selectedIdx);
        else this.drawText(ctx,label,ix+15,textY,color,size,'left',i===selectedIdx);
        if (TSG.UIHitbox && (opts.onItemClick || opts.onItemHover)) {
          (function (idx) {
            TSG.UIHitbox.register(
              zoneId,
              ix - 2, iy, colW, lineH,
              opts.onItemClick ? function () { opts.onItemClick(idx); } : null,
              opts.onItemHover ? function () { opts.onItemHover(idx); } : null
            );
          })(i);
        }
      }
    },

    drawMark: function(ctx,key,x,y,time=0){
      const r=(i,j,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+i*2,y+j*2,w*2,h*2)};
      const gold='#ffcf57',ivory='#fff6b7',dark='#261929',red='#d73520';
      if(key==='target'||key==='ally'){
        const n=Math.round(Math.sin(time/130));
        for(let j=-5;j<=5;j++){
          const w=10-2*Math.abs(j);
          r(2+n,7+j,w+3,1,dark);
          if(w)r(3+n,7+j,w+1,1,gold);
          if(w>2)r(4+n,7+j,w-2,1,key==='ally'?'#3ac699':red);
        }
        r(5+n,7,5,1,ivory);return;
      }
      if(key==='switch'||key==='on'){
        const on=key==='on';
        r(1,10,14,5,dark);r(2,10,12,3,'#996741');r(3,10,10,1,gold);
        for(let i=0;i<8;i++)r(7+(on?1:-1)*Math.floor(i/2),10-i,2,2,'#cad5d0');
        const k=on?11:4;
        r(k-3,1,6,6,dark);r(k-2,2,4,4,on?'#43d8a5':red);r(k-1,2,2,1,ivory);
        r(5,13,6,1,on?'#42deab':gold);return;
      }
      r(1,4,14,11,'#252434');r(3,2,10,4,'#282333');
      for(let i=0;i<5;i++){
        const j=key==='up'?4-i:i;
        r(2+i,4+j*2,12-i*2,2,'#5c5c65');r(2+i,4+j*2,12-i*2,1,'#c6b99a');
      }
      if(key==='exit'){
        r(5,4,6,8,ivory);r(6,2,4,3,ivory);r(6,7,4,5,'#9ccf7d');
      }else{
        const down=key==='down';
        r(7,5,2,6,dark);
        for(let i=0;i<4;i++)r(4+i,down?8+i:7-i,8-2*i,1,gold);
        r(7,5,2,6,gold);
      }
    },

    drawTownGround: function(ctx,ch,px,py,time,ax,ay,map){
      const seed=hash2(ax,ay),near=(i,j)=>map[ay+j]?.[ax+i];
      const p=['#629246','#6c9b4a','#78a34f','#96bb5f'];
      // 每格 16 个逻辑像素。色块在全图坐标上采样，不随相机或分块移动。
      const dot=(x,y,w,d,col)=>{
        const l=Math.max(0,x),r=Math.min(16,x+w),t=Math.max(0,y),b=Math.min(16,y+d);
        if(l<r&&t<b){ctx.fillStyle=col;ctx.fillRect(px+l*2,py+t*2,(r-l)*2,(b-t)*2)}
      };
      const meadow=()=>{
        dot(0,0,16,16,p[1]);
        for(let j=0;j<16;j+=2){
          let start=0,last=1;
          for(let i=0;i<=16;i+=2){
            const u=ax*16+i,v=ay*16+j;
            const val=Math.sin(u*.029+v*.048)+Math.cos(v*.097-u*.019)+.56*Math.sin(u*.113+v*.13);
            const k=val>1.12?2:val<-.86?0:1;
            if(k!==last||i===16){if(last!==1)dot(start,j,i-start,2,p[last]);last=k;start=i}
          }
        }
        for(let i=0;i<3;i++){
          const k=hash2(ax*5+i,ay*7+i),x=k%14,y=(k>>4)%15;
          dot(x,y,2,1,p[i]);if(i===1&&k%4===1){dot(x+1,y-1,1,1,p[3]);dot(x+3,y,1,1,p[3])}
        }
      };
      if(ch==='.'){meadow();return}
      if(ch==='T'){
          const leaf=['#293f2d','#3a5b31','#54823b','#90ab4c'];
          meadow();
          dot(5,13,7,2,'#426538');dot(7,9,2,5,'#61422a');
          for(let d=-5;d<=5;d++){
            const width=Math.round(Math.sqrt(28-d*d));
            dot(8-width,6+d,width*2,1,leaf[d>2?0:1]);
            dot(9-width,6+d,width*2-3,1,leaf[d<-2?3:2]);
          }
          dot(4,6,3,1,leaf[3]);dot(9,3,2,1,leaf[3]);
          return;
        }
      if(ch==='^'){
        const stone=['#403c37','#655b4b','#928167','#bfab82'];
        const top=near(0,-1)!=='^',bottom=near(0,1)!=='^';
        dot(0,0,16,16,top?p[1]:stone[1]);
        for(let i=0;i<16;i++){
          const u=ax*16+i;
          const phase=Math.sin(ay*27.13)*12,angle=u*.141+phase;
          const ridge=Math.round(5+3*Math.sin(angle)+2*Math.sin(u*.37+phase)+Math.sin(u*.69));
          const shade=Math.cos(angle)+.85*Math.cos(u*.37+phase)+.28*Math.cos(u*.69);
          const foot=bottom?14+Math.floor(Math.sin(u*.45)):16;
          dot(i,ridge,1,foot-ridge,stone[shade<0?2:0]);dot(i,ridge,1,1,stone[3]);
          for(let j=ridge+2;j<foot;j++){
            const ledge=shade+.43*Math.sin(u*.8+j*.66)+.4*Math.sin(u*.23-j*.51);
            dot(i,j,1,1,stone[ledge<-.6?2:ledge>.75?0:1]);
          }
          if(bottom)dot(i,foot,1,3,p[0]);

        }
        return;
      }
      if(ch==='~'){
        const water=['#285670','#326880','#488493','#8bbab1'];
        dot(0,0,16,16,water[0]);
        for(let edge=0;edge<4;edge++){
          const bank=near([-1,1,0,0][edge],[0,0,-1,1][edge]);
          if('~BGC'.includes(bank||'?'))continue;
          for(let i=0;i<16;i+=2){
            const d=Math.round(2+Math.sin(((edge<2?ay:ax)*16+i)*.29)+.6*Math.cos(i*1.1));
            const strip=(l,c)=>edge<2?dot(edge?16-l:0,i,l,2,c):dot(i,edge===3?16-l:0,2,l,c);
            strip(d+5,water[1]);strip(d+3,water[2]);strip(d+1,water[3]);strip(d,'#9b8858');strip(d-1,p[0]);
          }
          if(seed%3===0&&edge===2){dot(3,1,1,4,p[0]);dot(5,2,1,4,p[0]);dot(3,1,1,1,'#dfc267')}
        }
        const tick=Math.floor(time/430);
        for(let i=0;i<2;i++){
          const wave=(seed+tick+i*5)%13;
          if(wave<8)dot(2+wave,5+i*6+(seed>>3)%3,wave<4?3:2,1,water[wave===4?3:2]);
        }
        return;
      }
    },

    drawTile: function (ctx, ch, px, py, time, townOwner, mx, my, town, localMap) {
      if(localMap)return this.drawTownGround(ctx,ch,px,py,time,mx,my,localMap);
      var h = hash2(mx || (px >> 5), my || (py >> 5));
      var S = TSG.Sprites;
      var hasCoord = (mx != null && my != null);
      var rk = hasCoord ? getRegionKey(mx, my) : 'central';
      var rp = REGION_PALETTES[rk] || REGION_PALETTES.central;
      if (S) {
        if (ch === '.') {
          S.drawTile(ctx, (h % 5 === 0) ? 'plain2' : 'plain1', px, py, 2);
          // P3-2 · 五区域低饱和古舆图色温覆盖
          ctx.fillStyle = rp.plainTint;
          ctx.fillRect(px, py, T, T);
          if (h % 13 === 0) {
            ctx.fillStyle = '#d8cfb2';
            ctx.fillRect(px + 8, py + 10, 2, 2);
            ctx.fillStyle = '#9ea692';
            ctx.fillRect(px + 22, py + 20, 2, 2);
          } else if (h % 11 === 0) {
            ctx.fillStyle = '#6f6c5a';
            ctx.fillRect(px + 14, py + 18, 4, 2);
            ctx.fillRect(px + 16, py + 16, 2, 2);
          }
          if (hasCoord && rk === 'north' && h % 17 === 0) {
            ctx.fillStyle = 'rgba(218, 214, 198, 0.36)';
            ctx.fillRect(px + 6 + (h % 14), py + 6 + (h % 12), 2, 2);
          } else if (hasCoord && rk === 'central' && h % 9 === 0) {
            ctx.fillStyle = 'rgba(182, 142, 74, 0.28)';
            ctx.fillRect(px + (h % 20) + 4, py + ((h >> 2) % 18) + 4, 2, 2);
          }
          return;
        }
        if (ch === '=') {
          // Symmetric connections. Grass fills the unconnected corners of each junction.
          const connects=(dx,dy)=>!hasCoord||!TSG.getTile||'=BCGVD'.includes(TSG.getTile(mx+dx,my+dy));
          const n=connects(0,-1),s=connects(0,1),e=connects(1,0),w=connects(-1,0);
          S.drawTile(ctx,'plain1',px,py,2);
          for(let j=0;j<16;j++)for(let i=0;i<16;i++){
            const u=Math.abs(i-7.5),v=Math.abs(j-7.5);
            const d=Math.min(Math.hypot(u,v),(j<8?n:s)?u:20,(i<8?w:e)?v:20);
            const k=hash2((mx||0)*16+i,(my||0)*16+j)%31;
            if(d>5.5+(k<6?1:0))continue;
            ctx.fillStyle=d>4.5?(k%2?'#918951':'#998855'):d>3.5?'#b39963':k<2?'#c0a46d':k===4?'#e2c98b':'#d4b778';
            ctx.fillRect(px+i*2,py+j*2,2,2);
          }
          return;
        }
        if (ch === 'B') {
          S.drawTile(ctx, 'bridge', px, py, 2);
          for (const x of [3,26]) {
            ctx.fillStyle = '#493321';
            ctx.fillRect(px+x,py+7,4,18);
            ctx.fillStyle = '#C69B60';
            ctx.fillRect(px+x,py+7,4,3);
            ctx.fillRect(px+x,py+21,4,3);
          }
          return;
        }
        if (ch === 'T') {
          S.drawTile(ctx, 'forest', px, py, 2);
          if (rk === 'jiangdong' || rk === 'jingchu') {
            // 树冠分层错位，避开相邻道路和桥格。
            const x = px + 2 + (h % 18), y = py + 2 + ((h >>> 5) % 11);
            ctx.fillStyle=['#112f3570','#3b563320','#a6a13d36'][h%3];
            ctx.fillRect(px+2,py+4,28,24);
            const edge=px+(h%2 ? 0 : 14);
            const top=py+8+(h%10);
            ctx.fillStyle='#163f32';
            ctx.fillRect(edge,top,18,9);
            ctx.fillStyle=h%3?'#326344':'#487335';
            ctx.fillRect(edge+1,top-3,15,9);
            ctx.fillRect(edge+4,top-6,9,4);
            ctx.fillStyle='#79934b';
            ctx.fillRect(edge+5,top-6,6,2);
            ctx.fillStyle = ['#31614A','#417159','#275244'][h%3];
            ctx.fillRect(x,y+3,9,7);
            ctx.fillRect(x+2,y,5,4);
            ctx.fillStyle = h%2 ? '#879C56' : '#6CA178';
            ctx.fillRect(x+2,y,4,2);
            ctx.fillRect(x,y+4,3,2);
          }
          if (TSG.getTile && hasCoord) {
            // 四邻域树冠重叠层，柔化成片森林棋盘感
            if (TSG.getTile(mx, my - 1) === 'T') {
              ctx.fillStyle = 'rgba(26, 62, 42, 0.48)';
              ctx.fillRect(px + 4, py, T - 8, 5);
            }
            if (TSG.getTile(mx - 1, my) === 'T') {
              ctx.fillStyle = 'rgba(26, 62, 42, 0.36)';
              ctx.fillRect(px, py + 6, 4, T - 12);
            }
          }
          ctx.fillStyle = rp.forestTint;
          ctx.fillRect(px, py, T, T);
          return;
        }
        if (ch === '^') {
          S.drawTile(ctx, 'mountain', px, py, 2);
          if (TSG.getTile && hasCoord && TSG.getTile(mx, my + 1) !== '^') {
            ctx.fillStyle = 'rgba(18, 16, 14, 0.42)';
            ctx.fillRect(px + 2, py + T - 3, T - 4, 3);
            ctx.fillStyle = 'rgba(130, 114, 86, 0.35)';
            ctx.fillRect(px + 6, py + T - 5, 6, 2);
            ctx.fillRect(px + 18, py + T - 5, 6, 2);
          }
          if (rp.frost) {
            ctx.fillStyle = 'rgba(208, 212, 206, 0.56)';
            ctx.fillRect(px + 12, py + 4, 8, 2);
            ctx.fillRect(px + 10, py + 6, 4, 2);
            ctx.fillStyle = 'rgba(230, 226, 214, 0.68)';
            ctx.fillRect(px + 14, py + 2, 4, 2);
          } else if (rk === 'central') {
            ctx.fillStyle = 'rgba(138, 112, 72, 0.22)';
            ctx.fillRect(px, py, T, T);
          } else if (rk === 'bashu') {
            ctx.fillStyle = 'rgba(26, 62, 42, 0.22)';
            ctx.fillRect(px, py, T, T);
          }
          return;
        }
        if (ch === '~') {
          const isYellowRiver=hasCoord&&my/(TSG.MAP_HEIGHT||300)>=.33&&my/(TSG.MAP_HEIGHT||300)<=.39;
          const deep=hasCoord&&TSG.getTile&&[[-1,0],[1,0],[0,1],[0,-1]].every(([dx,dy])=>TSG.getTile(mx+dx,my+dy)==='~');
          ctx.fillStyle=isYellowRiver?'#92784e':deep?'#235374':'#356e82';
          ctx.fillRect(px,py,32,32);
          for(let k=0;k<3;k++){
            const phase=(h+k*19+Math.floor(time/480))%6;
            const x=px+2*((h>>>(k*3))%9)+2,y=py+4+k*10;
            ctx.fillStyle=isYellowRiver?'#ad9260':deep?'#31638a':'#448699';
            ctx.fillRect(x,y,10,2);ctx.fillRect(x+8,y-2,4,2);
            if(phase<3){
              ctx.fillStyle=isYellowRiver?'#ddbf85':deep?'#6898af':'#9bc9c6';
              ctx.fillRect(x+phase*2,y-2,4,1);
            }
          }
          if (TSG.getTile && hasCoord) {
            // 从水格边缘向内铺草、浅滩和断续浪花。桥孔下留水。
            for (let side=0; side<4; side++) {
              const vertical = side >= 2, sign = side%2 ? -1 : 1;
              const near = TSG.getTile(mx-(vertical?sign:0), my-(vertical?0:sign));
              if (near === '~' || near === 'B') continue;
              const strip = (along,depth,len,width,color) => {
                const start = sign > 0 ? depth : T-depth-width;
                ctx.fillStyle = color;
                if (vertical) ctx.fillRect(px+start,py+along,width,len);
                else ctx.fillRect(px+along,py+start,len,width);
              };
              for (let i=0; i<4; i++) {
                const v = (h >>> (side*2+i)) & 3;
                const inlet = mx>=262 && mx<=302 && my>=188 && my<=210 && near!== '='
                  ? ((hash2(mx+side,my+i) % 4)*2) : 0;
                if(inlet) {
                  strip(i*8,0,8,inlet,'#536e3d');
                  strip(i*8+2,0,3,inlet+2,'#77924d');
                }
                strip(i*8,inlet,8,5+v,isYellowRiver?'#998359':'#46787A');
                strip(i*8,inlet,8,2+(v&1),'#938458');
                if (v) strip(i*8,inlet,5,2,'#627541');
                if (v!==1) strip(i*8+1,inlet+4+v,5,1,isYellowRiver?'#E1C892':'#A9C9BF');
              }
            }
          }
          return;
        }
        if (ch === 'D') {
          S.drawTile(ctx, 'cave', px, py, 2);
          ctx.fillStyle = '#171412';
          ctx.fillRect(px+10,py+15,12,11);
          ctx.fillRect(px+13,py+12,6,3);
          ctx.fillStyle = '#877254';
          for (let i=0;i<3;i++) ctx.fillRect(px+11-i*2,py+24+i*2,10+i*4,1);
          var pulseD = Math.floor(time / 600) % 2;
          ctx.fillStyle = pulseD ? 'rgba(200, 162, 82, 0.42)' : 'rgba(140, 109, 50, 0.32)';
          ctx.fillRect(px + 11, py + 13, 3, 3);
          ctx.fillRect(px + 18, py + 13, 3, 3);
          return;
        }
        if (ch === 'V' || ch === 'C' || ch === 'G') {
          // P3-2 · 三级据点像素建筑轮廓（village / city / pass）+ 0.6s 2 帧易帜旗帜
          var fortTier = (TSG.getTownFortTier && town)
            ? TSG.getTownFortTier(town)
            : (ch === 'V' ? 'village' : (ch === 'G' ? 'pass' : 'city'));
          var bPal = FACTION_BANNER_PAL[townOwner] || FACTION_BANNER_PAL.qun;
          const dock = town?.id === 'chibi';
          const rect = (x,y,w,h,color) => {
            ctx.fillStyle = color;
            ctx.fillRect(px+x,py+y,w,h);
          };

          // 地面基底
          S.drawTile(ctx, 'plain1', px, py, 2);
          ctx.fillStyle = rp.plainTint;
          ctx.fillRect(px, py, T, T);

          ctx.save();
          const zoom=fortTier==='village'?1.125:(town?.tier||0)>=4?1.5:1.25;
          ctx.translate(px+16,py+28);ctx.scale(zoom,zoom);ctx.translate(-px-16,-py-28);
          if (dock) {
            rect(0,0,32,32,'#254C59');
            for (let x=2;x<31;x+=6) {
              rect(x,10,3,16,'#493023');
              rect(x,10,3,3,'#C29C65');
            }
            rect(1,13,30,4,'#91613B');
            rect(5,17,22,2,'#D4AC70');
            rect(2,21,28,4,'#482C21');
            rect(6,25,20,3,'#7A4326');
            rect(3,28,10,1,'#9FC5BC');
            rect(19,29,11,1,'#9FC5BC');
            rect(12,1,2,21,'#382116');
            for (let i=0;i<4;i++) rect(9-i*2,3+i*4,10+i*2,3,'#E4D4A8');
          } else if (fortTier === 'village') {
            // 村寨：低矮木栅 + 茅瓦农舍 + 小旗
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.fillRect(px + 4, py + 23, 24, 5);
            ctx.fillStyle = '#5E462E';
            ctx.fillRect(px + 5, py + 18, 22, 6);
            ctx.fillStyle = '#8C6D46';
            ctx.fillRect(px + 7, py + 14, 10, 9);
            ctx.fillStyle = '#4A3A28';
            ctx.fillRect(px + 5, py + 11, 14, 4);
            ctx.fillRect(px + 8, py + 9, 8, 2);
            ctx.fillStyle = '#755A3B';
            ctx.fillRect(px + 18, py + 16, 7, 7);
            ctx.fillStyle = '#3F3124';
            ctx.fillRect(px + 17, py + 14, 9, 3);
            ctx.fillStyle = '#241B14';
            ctx.fillRect(px + 10, py + 19, 4, 4);
            for (let i=0;i<4;i++) rect(9-i*2,8+i*2,6+i*4,2,i%2?'#B08A4E':'#D8AE62');
            rect(18,14,8,2,'#B08A4E');
          } else if (fortTier === 'pass') {
            // 雄关：厚重石关隘城墙 + 垛口烽台 + 双侧箭楼 + 大纛战旗
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.fillRect(px + 1, py + 24, 30, 6);
            ctx.fillStyle = '#3D3833';
            ctx.fillRect(px + 1, py + 11, 30, 15);
            ctx.fillStyle = '#5C554C';
            ctx.fillRect(px + 2, py + 12, 28, 12);
            // 双侧箭楼
            ctx.fillStyle = '#46403A';
            ctx.fillRect(px + 2, py + 6, 7, 9);
            ctx.fillRect(px + 23, py + 6, 7, 9);
            ctx.fillStyle = '#2E2620';
            ctx.fillRect(px + 1, py + 5, 9, 3);
            ctx.fillRect(px + 22, py + 5, 9, 3);
            // 中央城垛
            ctx.fillStyle = '#786F64';
            ctx.fillRect(px + 10, py + 10, 3, 3);
            ctx.fillRect(px + 15, py + 10, 3, 3);
            ctx.fillRect(px + 19, py + 10, 3, 3);
            // 关隘拱门
            ctx.fillStyle = '#141110';
            ctx.fillRect(px + 12, py + 18, 8, 8);
            ctx.fillStyle = '#2C2017';
            ctx.fillRect(px + 13, py + 19, 6, 7);
            // 暗金灯火
            ctx.fillStyle = '#C8A252';
            ctx.fillRect(px + 9, py + 19, 2, 2);
            ctx.fillRect(px + 21, py + 19, 2, 2);
            for (const x of [2,7,23,28]) rect(x,2,2,4,'#A09277');
            rect(11,15,10,2,'#B4A183');
          } else {
            // 重镇：青砖城垣 + 重檐城楼 + 拱门 + 军旗
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.fillRect(px + 2, py + 24, 28, 6);
            ctx.fillStyle = '#4A4742';
            ctx.fillRect(px + 3, py + 13, 26, 13);
            ctx.fillStyle = '#6E685F';
            ctx.fillRect(px + 4, py + 14, 24, 10);
            // 垛口
            ctx.fillStyle = '#8C8478';
            for (var bt = 4; bt <= 24; bt += 5) ctx.fillRect(px + bt, py + 11, 3, 2);
            // 重檐角楼
            ctx.fillStyle = '#332C26';
            ctx.fillRect(px + 8, py + 7, 16, 5);
            ctx.fillStyle = '#524034';
            ctx.fillRect(px + 10, py + 8, 12, 3);
            ctx.fillStyle = '#241E1A';
            ctx.fillRect(px + 6, py + 5, 20, 3);
            ctx.fillStyle = '#C8A252';
            ctx.fillRect(px + 11, py + 4, 10, 1);
            // 拱门
            ctx.fillStyle = '#141110';
            ctx.fillRect(px + 12, py + 19, 8, 7);
            ctx.fillStyle = '#C8A252';
            ctx.fillRect(px + 9, py + 20, 2, 2);
            ctx.fillRect(px + 21, py + 20, 2, 2);
            rect(5,5,3,2,'#BA834C');
            rect(7,9,18,1,'#C18C52');
            rect(9,3,13,2,'#713524');
          }
          if (town?.id === 'jiangxia' || town?.id === 'baidi_v') {
            rect(0,26,32,6,'#345866');
            for (let x=8;x<24;x+=4) rect(x,25,3,7,'#B18A58');
          }
          // 一面旗同时传达归属与据点类型，旗根固定，旗尾错相起伏。
          const pole = fortTier === 'pass' && !dock ? 14 : 21;
          rect(pole,-3,2,15,'#382319');
          rect(pole,-4,2,2,'#FAD17D');
          for (let i=0;i<4;i++) {
            const y = -3 + Math.round(Math.sin(time/360 + i*.8 + h%7)*i*.55);
            const length = dock && i===3 ? 4 : fortTier==='pass' && !dock ? 8-i*2 : 7;
            rect(pole+2+i*2,y,2,length,bPal.flag);
            rect(pole+2+i*2,y,2,1,bPal.trim);
            rect(pole+2+i*2,y+length-1,2,1,bPal.trim);
          }
          ctx.restore();
          return;
        }
      }
      ctx.fillStyle = '#2d6e32';
      ctx.fillRect(px, py, T, T);
    },

    drawPlayerSprite: function (ctx, px, py, dir, stepFrame, factionColor, general, moving, opts) {
      opts = opts || {};
      // 转角处跟随者仍在走上一段路，按自己的格间位移朝向。
      var trail = opts.trail;
      if (trail) {
        var vx = trail.x - trail.prevX, vy = trail.y - trail.prevY;
        if (vx || vy) dir = vx ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
        else moving = false;
      }
      if (TSG.ActorAnim && typeof TSG.ActorAnim.drawOverworldActor === 'function') {
        TSG.ActorAnim.drawOverworldActor(ctx, general, dir || 'down', stepFrame, px, py, 2, {
          factionColor: factionColor || C.shu,
          moving: !!moving,
          roleKind: opts.roleKind || null,
          ground: opts.ground,
          progress: opts.progress,
        });
        return;
      }
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(px + 6, py + 27, 20, 4);
      if (TSG.Sprites) {
        var unit = general || { id: 'liubei', color: factionColor || C.shu, accent: '#ffd85a' };
        TSG.Sprites.drawOverworld(ctx, unit, dir || 'down', 1 + (stepFrame & 1) * 2 + (opts.progress < 0.5 ? 0 : 1), px, py, 2, { moving: !!moving, roleKind: opts.roleKind || null });
      } else {
        ctx.fillStyle = factionColor || C.shu;
        ctx.fillRect(px + 8, py + 8, 16, 20);
      }
      ctx.restore();
    },

    drawTitleBackdrop: function (ctx, W, H, time) {
      var cw = W || 960;
      var ch = H || 640;
      var t = (time == null) ? Date.now() : time;
      // P3-2 · 优先尝试本地主视觉 title_main.jpg（缺图静默回退程序化背景）
      if (TSG.Assets && TSG.Assets.drawRetroBackground && TSG.Assets.drawRetroBackground(ctx, 'title_main', 0, 0, cw, ch, { scrimAlpha: 0.25 })) {
        if (ctx.createLinearGradient) {
          ctx.save();
          var tg = ctx.createLinearGradient(0, 0, 0, ch);
          tg.addColorStop(0, 'rgba(14, 13, 12, 0.88)');
          tg.addColorStop(0.32, 'rgba(14, 13, 12, 0.12)');
          tg.addColorStop(0.68, 'rgba(14, 13, 12, 0.22)');
          tg.addColorStop(1, 'rgba(14, 13, 12, 0.94)');
          ctx.fillStyle = tg;
          ctx.fillRect(0, 0, cw, ch);
          ctx.restore();
        }
        return;
      }
      if (TSG.Assets && TSG.Assets.backgrounds && TSG.Assets.backgrounds.title_main === undefined && typeof Image !== 'undefined') {
        ctx.fillStyle = '#120E0B';
        ctx.fillRect(0, 0, cw, ch);
        return;
      }
      ctx.save();

      // 1. 分层像素夜空 → 暗赤黎明地平线色带（纯阶梯像素色带 + 抖动过渡）
      var skyBands = [
        '#070a1c', '#0b0e26', '#101330', '#171738',
        '#22183a', '#301936', '#421a30', '#581f2c',
        '#6e2628', '#863026', '#9e3e26', '#6b2922',
      ];
      var horizonY = Math.floor(ch * 0.72);
      var bandH = Math.ceil(horizonY / skyBands.length);
      for (var bi = 0; bi < skyBands.length; bi++) {
        var by = bi * bandH;
        ctx.fillStyle = skyBands[bi];
        ctx.fillRect(0, by, cw, bandH + 1);
        // 像素抖动过渡缝（隔 12px 交错 6×3 像素砖）
        if (bi > 0) {
          ctx.fillStyle = skyBands[bi - 1];
          for (var dx = ((bi % 2) * 6); dx < cw; dx += 12) {
            ctx.fillRect(dx, by, 6, 3);
          }
        }
      }

      // 黎明地平线暗赤霞光带
      ctx.fillStyle = 'rgba(220, 88, 48, 0.16)';
      ctx.fillRect(0, horizonY - 46, cw, 46);
      ctx.fillStyle = 'rgba(255, 138, 66, 0.14)';
      ctx.fillRect(0, horizonY - 20, cw, 20);
      // 底层暗大地基底
      ctx.fillStyle = '#120b12';
      ctx.fillRect(0, horizonY, cw, ch - horizonY);

      // 2. 星辰微闪（含十字微芒亮星）
      for (var si = 0; si < 56; si++) {
        var sx = (si * 137 + 29) % cw;
        var sy = (si * 71 + 17) % Math.floor(ch * 0.50);
        var twinkle = Math.sin(t / (360 + (si % 7) * 95) + si * 1.9);
        if (twinkle < -0.55) continue;
        var isBig = (si % 6 === 0);
        var fadeSky = 1 - (sy / (ch * 0.54));
        ctx.fillStyle = si % 4 === 0 ? '#ffe8b0' : (si % 3 === 0 ? '#d8e8ff' : '#fff7d4');
        ctx.globalAlpha = Math.max(0.22, Math.min(0.95, (0.55 + twinkle * 0.45) * fadeSky));
        if (isBig) {
          ctx.fillRect(sx, sy, 3, 3);
          if (twinkle > 0.25) {
            ctx.fillRect(sx - 2, sy + 1, 7, 1);
            ctx.fillRect(sx + 1, sy - 2, 1, 7);
          }
        } else {
          ctx.fillRect(sx, sy, 2, 2);
        }
      }
      ctx.globalAlpha = 1;

      // 淡金古月（左上天空，烘托史诗氛围）
      var moonX = Math.floor(cw * 0.16);
      var moonY = Math.floor(ch * 0.14);
      ctx.fillStyle = 'rgba(255, 226, 150, 0.10)';
      ctx.fillRect(moonX - 18, moonY - 14, 52, 44);
      ctx.fillStyle = 'rgba(255, 232, 168, 0.18)';
      ctx.fillRect(moonX - 10, moonY - 6, 36, 28);
      ctx.fillStyle = '#ffe9b2';
      ctx.fillRect(moonX, moonY - 2, 20, 22);
      ctx.fillRect(moonX - 4, moonY + 2, 28, 14);
      ctx.fillStyle = '#fff8dc';
      ctx.fillRect(moonX + 2, moonY, 12, 12);
      // 弯月暗影遮罩
      ctx.fillStyle = '#0e112b';
      ctx.fillRect(moonX + 9, moonY - 3, 18, 22);
      ctx.fillRect(moonX + 13, moonY + 1, 14, 14);

      // 3. 缓慢漂移的分层像素云带（严格非重叠阶梯条带）
      var cloudShift = Math.floor(t / 130);
      for (var ci = 0; ci < 5; ci++) {
        var cSpan = cw + 240;
        var clx = ((ci * 235 + cloudShift) % cSpan) - 120;
        var cly = Math.floor(horizonY * 0.42) + (ci % 3) * 34;
        var clw = 80 + (ci % 3) * 24;
        ctx.fillStyle = '#331c30';
        ctx.fillRect(clx + 26, cly - 10, clw - 52, 6);
        ctx.fillRect(clx + 12, cly - 4, clw - 24, 8);
        ctx.fillRect(clx, cly + 4, clw, 10);
        // 霞光照亮的云底边（贴齐底缘无重叠）
        ctx.fillStyle = '#7c3632';
        ctx.fillRect(clx + 4, cly + 14, clw - 8, 2);
      }

      // 4. 缓慢滚动的双层远山剪影
      // 远山层
      var farScroll = Math.floor(t / 110);
      var farStep = 96;
      var farCount = Math.ceil(cw / farStep) + 3;
      var farBaseIdx = Math.floor(farScroll / farStep);
      var farOff = farScroll % farStep;
      for (var fi = 0; fi < farCount; fi++) {
        var fId = farBaseIdx + fi;
        var fh = 54 + (hash2(fId, 11) % 66);
        var fx = fi * farStep - farOff - 16;
        var levels = Math.floor(fh / 10);
        for (var lv = 0; lv < levels; lv++) {
          var lw = (farStep + 34) - lv * 14;
          if (lw < 16) lw = 16;
          var lx = fx + Math.floor((farStep + 34 - lw) / 2);
          var ly = horizonY - lv * 10 - 12;
          ctx.fillStyle = '#241428';
          ctx.fillRect(lx, ly, lw, 11);
          // 黎明赤红山脊微光
          if (lv >= levels - 2) {
            ctx.fillStyle = '#5a242c';
            ctx.fillRect(lx + 4, ly, Math.max(4, lw - 8), 2);
          }
        }
      }

      // 中景山脊层
      var midScroll = Math.floor(t / 70);
      var midStep = 128;
      var midCount = Math.ceil(cw / midStep) + 3;
      var midBaseIdx = Math.floor(midScroll / midStep);
      var midOff = midScroll % midStep;
      for (var mi = 0; mi < midCount; mi++) {
        var mId = midBaseIdx + mi;
        var mh = 34 + (hash2(mId, 37) % 44);
        var mx = mi * midStep - midOff - 24;
        var mLevels = Math.floor(mh / 8);
        for (var ml = 0; ml < mLevels; ml++) {
          var mlw = (midStep + 48) - ml * 18;
          if (mlw < 20) mlw = 20;
          var mlx = mx + Math.floor((midStep + 48 - mlw) / 2);
          var mly = horizonY - ml * 8 + 18;
          ctx.fillStyle = '#190e1e';
          ctx.fillRect(mlx, mly, mlw, 9);
          ctx.fillStyle = '#331824';
          ctx.fillRect(mlx + mlw - Math.max(6, Math.floor(mlw * 0.25)), mly, Math.max(6, Math.floor(mlw * 0.25)), 2);
        }
      }

      // 5. 缓慢滚动的古城垛与箭楼剪影 + 烽火微光
      var wallY = horizonY + 14;
      var wallScroll = Math.floor(t / 48);
      var tileW = 28;
      var wallOff = wallScroll % tileW;
      var wallIdx0 = Math.floor(wallScroll / tileW);
      var wallCols = Math.ceil(cw / tileW) + 2;

      // 城墙主体
      ctx.fillStyle = '#120b16';
      ctx.fillRect(0, wallY, cw, ch - wallY);
      // 城砖顶边暗红反光
      ctx.fillStyle = '#3b1d22';
      ctx.fillRect(0, wallY, cw, 3);

      for (var wi = 0; wi < wallCols; wi++) {
        var wId = wallIdx0 + wi;
        var wx = wi * tileW - wallOff;
        // 垛口剪影
        ctx.fillStyle = '#120b16';
        ctx.fillRect(wx + 2, wallY - 12, 16, 12);
        ctx.fillStyle = '#4a2224';
        ctx.fillRect(wx + 2, wallY - 12, 16, 2);
        // 箭窗微弱火光
        if (wId % 4 === 0) {
          ctx.fillStyle = '#2e161d';
          ctx.fillRect(wx + 8, wallY + 12, 4, 9);
          ctx.fillStyle = Math.floor(t / 280 + wId) % 2 === 0 ? '#783424' : '#a84824';
          ctx.fillRect(wx + 9, wallY + 14, 2, 4);
        }
        // 定期出现的古城箭楼与烽火台
        if (((wId % 14) + 14) % 14 === 5) {
          var twX = wx - 16;
          var twY = wallY - 48;
          ctx.fillStyle = '#120b16';
          ctx.fillRect(twX, twY + 18, 60, 30);
          // 飞檐屋顶
          ctx.fillRect(twX - 8, twY + 12, 76, 8);
          ctx.fillRect(twX - 2, twY + 5, 64, 7);
          ctx.fillRect(twX + 10, twY, 40, 5);
          // 屋檐赤霞边
          ctx.fillStyle = '#5c2824';
          ctx.fillRect(twX - 8, twY + 12, 76, 2);
          ctx.fillRect(twX + 10, twY, 40, 2);
          // 楼阁暖光窗
          var winLit = Math.floor(t / 220 + wId) % 2 === 0;
          ctx.fillStyle = winLit ? '#ff9d38' : '#d66828';
          ctx.fillRect(twX + 14, twY + 26, 8, 8);
          ctx.fillRect(twX + 38, twY + 26, 8, 8);
          // 烽火盆
          var fxBase = twX + 26;
          var fyBase = twY - 6;
          ctx.fillStyle = 'rgba(255, 110, 36, 0.22)';
          ctx.fillRect(fxBase - 12, fyBase - 16, 32, 24);
          ctx.fillStyle = winLit ? '#ff5a1f' : '#ff902a';
          ctx.fillRect(fxBase, fyBase - 6, 8, 10);
          ctx.fillStyle = '#ffe278';
          ctx.fillRect(fxBase + 2, fyBase - 3, 4, 6);
        }
      }

      // 前景地台暗色衬底（保障底部操作提示清晰）
      var groundY = ch - 82;
      ctx.fillStyle = '#0d0810';
      ctx.fillRect(0, groundY, cw, ch - groundY);
      ctx.fillStyle = '#2b161b';
      ctx.fillRect(0, groundY, cw, 2);

      // 6. 迎风飘扬的三面蜀/魏/吴像素战旗（分列左右两侧，避开中央标题与菜单）
      var drawWarBanner = function (px, topY, baseY, flagW, flagH, mainCol, shadeCol, trimCol, charLabel, phase) {
        // 旗杆暗影与金属高光
        ctx.fillStyle = '#09060a';
        ctx.fillRect(px - 2, topY - 4, 7, baseY - topY + 6);
        ctx.fillStyle = '#3b2e2a';
        ctx.fillRect(px, topY, 4, baseY - topY);
        ctx.fillStyle = '#7c6458';
        ctx.fillRect(px, topY, 1, baseY - topY);
        // 金色枪尖顶缨
        ctx.fillStyle = trimCol;
        ctx.fillRect(px - 1, topY - 12, 6, 12);
        ctx.fillRect(px + 1, topY - 17, 2, 6);
        ctx.fillStyle = '#e03e36';
        ctx.fillRect(px - 4, topY - 4, 3, 6);
        ctx.fillRect(px + 5, topY - 4, 3, 6);

        // 迎风阶梯波浪旗面（燕尾战旗）
        var segW = 6;
        var cols = Math.ceil(flagW / segW);
        for (var k = 0; k < cols; k++) {
          var sx = px + 4 + k * segW;
          var sway = Math.round(Math.sin(t / 190 - k * 0.62 + phase) * (1.2 + k * 0.42));
          var sy = topY + 4 + sway;
          var isTail = (k >= cols - 2);
          if (isTail) {
            // 燕尾缺口
            var notch = (k === cols - 1) ? 8 : 4;
            ctx.fillStyle = mainCol;
            ctx.fillRect(sx, sy, segW, Math.max(4, Math.floor(flagH / 2) - notch));
            ctx.fillRect(sx, sy + Math.floor(flagH / 2) + notch, segW, Math.max(4, Math.floor(flagH / 2) - notch));
            ctx.fillStyle = trimCol;
            ctx.fillRect(sx, sy, segW, 2);
            ctx.fillRect(sx, sy + flagH - 2, segW, 2);
          } else {
            ctx.fillStyle = (k % 3 === 1) ? shadeCol : mainCol;
            ctx.fillRect(sx, sy, segW, flagH);
            // 旗面金边
            ctx.fillStyle = trimCol;
            ctx.fillRect(sx, sy, segW, 2);
            ctx.fillRect(sx, sy + flagH - 2, segW, 2);
            if (k === 0) ctx.fillRect(sx, sy, 2, flagH);
          }
        }
        // 旗面正中汉字（随旗浪轻微起伏）
        var charSway = Math.round(Math.sin(t / 190 - 2.0 + phase) * 2.2);
        var charX = px + 4 + Math.floor((flagW - 12) * 0.5);
        var charY = topY + 4 + charSway + Math.floor((flagH - 20) * 0.5);
        ctx.save();
        ctx.font = 'bold 20px ' + TSG.CONFIG.FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillText(charLabel, charX + 1, charY + 1);
        ctx.fillStyle = trimCol;
        ctx.fillText(charLabel, charX, charY);
        ctx.restore();
      };

      // 左前：蜀汉青绿战旗（主视角略大）
      drawWarBanner(Math.floor(cw * 0.10), Math.floor(ch * 0.42), ch - 68, 72, 38, '#2ea043', '#1d6b2e', '#ffd85a', '蜀', 0.0);
      // 右中远：曹魏湛蓝战旗
      drawWarBanner(Math.floor(cw * 0.74), Math.floor(ch * 0.46), ch - 82, 60, 32, '#3d74e0', '#244a99', '#e6f0ff', '魏', 2.1);
      // 右前：东吴赤红战旗
      drawWarBanner(Math.floor(cw * 0.85), Math.floor(ch * 0.42), ch - 68, 66, 36, '#d9413b', '#942420', '#ffd85a', '吴', 4.2);

      // 7. 缓慢上升的赤红火星（战火余烬）
      for (var ei = 0; ei < 28; ei++) {
        var eSpeed = 24 + (ei % 5) * 9;
        var eLife = (t * 0.001 * eSpeed + ei * 37) % (ch * 0.86);
        var ey = ch - 18 - eLife;
        var exBase = (ei * 97 + 41) % cw;
        var ex = Math.round(exBase + Math.sin(t / 460 + ei * 1.4) * (10 + (ei % 4) * 5));
        var eProg = eLife / (ch * 0.86);
        var eSize = ei % 5 === 0 ? 4 : (ei % 2 === 0 ? 3 : 2);
        ctx.globalAlpha = Math.max(0.15, (1 - eProg) * 0.92);
        ctx.fillStyle = ei % 3 === 0 ? '#ff3b24' : (ei % 3 === 1 ? '#ff8428' : '#ffd45a');
        ctx.fillRect(ex, Math.round(ey), eSize, eSize);
      }

      // 8. 飘落的淡粉桃花瓣（致敬桃园初心）
      for (var pi = 0; pi < 26; pi++) {
        var pFallSpd = 26 + (pi % 4) * 10;
        var py = ((t * 0.001 * pFallSpd + pi * 53) % (ch + 24)) - 12;
        var pxDrift = ((t * 0.001 * (16 + (pi % 3) * 8) + pi * 119) % (cw + 40));
        var px = (cw + 20 - pxDrift + Math.sin(t / 420 + pi * 1.7) * 18) % cw;
        if (px < 0) px += cw;
        var pFlip = Math.floor(t / 280 + pi) % 2;
        ctx.globalAlpha = 0.58 + (pi % 3) * 0.14;
        ctx.fillStyle = pi % 3 === 0 ? '#ffd0dc' : '#ffa0b8';
        if (pFlip === 0) {
          ctx.fillRect(Math.round(px), Math.round(py), 4, 2);
          ctx.fillStyle = '#fff0f5';
          ctx.fillRect(Math.round(px + 1), Math.round(py), 2, 1);
        } else {
          ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
          ctx.fillStyle = '#f27898';
          ctx.fillRect(Math.round(px + 2), Math.round(py + 2), 1, 1);
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    },

    drawWeatherFX: function (ctx, W, H, weatherId, time) {
      var cw = W || 960;
      var ch = H || 640;
      var t = (time == null) ? Date.now() : time;
      var id = weatherId || 'clear';
      ctx.save();

      if (id === 'clear') {
        // 轻微日光微尘点（极淡，不干扰战斗读数）
        for (var ci = 0; ci < 18; ci++) {
          var cx = Math.round(((ci * 113 + Math.sin(t / 1200 + ci * 1.3) * 28 + t * 0.008) % cw + cw) % cw);
          var cy = Math.round(48 + ((ci * 79 + Math.cos(t / 980 + ci * 1.9) * 18) % (ch - 220)));
          var pulse = 0.10 + 0.14 * (0.5 + 0.5 * Math.sin(t / 650 + ci * 2.1));
          ctx.globalAlpha = pulse;
          ctx.fillStyle = ci % 2 === 0 ? '#fff6c8' : '#ffffff';
          var sz = ci % 4 === 0 ? 3 : 2;
          ctx.fillRect(cx, cy, sz, sz);
          if(ci%4===0){ctx.fillRect(cx-2,cy+1,7,1);ctx.fillRect(cx+1,cy-2,1,7)}
        }
        // 极淡斜射像素阳光缕
        ctx.fillStyle = 'rgba(255, 245, 200, 0.035)';
        for (var rb = 0; rb < 3; rb++) {
          var rbx = Math.floor(cw * (0.18 + rb * 0.28) + Math.sin(t / 2400 + rb) * 20);
          for (var rs = 0; rs < 6; rs++) {
            ctx.fillRect(rbx - rs * 16, rs * 38, 44, 38);
          }
        }
      } else if (id === 'wind') {
        // 高速斜飞的半透明风线
        for (var wi = 0; wi < 14; wi++) {
          var wSpd = 380 + (wi % 4) * 110;
          var wLen = 58 + (wi % 3) * 34;
          var wx = cw + wLen - (((t * 0.001 * wSpd) + wi * 173) % (cw + wLen * 2));
          var wy = 56 + ((wi * 67) % Math.max(120, ch - 210));
          var stepY = Math.round(Math.sin(t / 140 + wi) * 2);
          ctx.globalAlpha = 0.14 + (wi % 3) * 0.08;
          ctx.fillStyle = wi % 2 === 0 ? '#d8f4ff' : '#a8d8ee';
          ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(wLen * 0.55), 2);
          ctx.fillRect(Math.round(wx + wLen * 0.50), Math.round(wy + 2 + stepY), Math.round(wLen * 0.45), 2);
        }
        // 飘动枯叶像素
        for (var li = 0; li < 18; li++) {
          var lSpd = 210 + (li % 5) * 46;
          var lx = cw + 20 - (((t * 0.001 * lSpd) + li * 131) % (cw + 40));
          var ly = 64 + ((li * 59 + t * 0.042 + Math.sin(t / 210 + li * 1.6) * 26) % Math.max(140, ch - 190));
          if(li%3===0){
            ctx.globalAlpha=.26;ctx.fillStyle='#f6da8c';
            ctx.fillRect(Math.round(lx)+6,Math.round(ly),15,1);
          }
          var lFlip = Math.floor(t / 150 + li) % 3;
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = li % 3 === 0 ? '#d99e42' : (li % 3 === 1 ? '#b8682c' : '#e8c468');
          if (lFlip === 0) ctx.fillRect(Math.round(lx), Math.round(ly), 5, 3);
          else if (lFlip === 1) ctx.fillRect(Math.round(lx), Math.round(ly), 4, 4);
          else ctx.fillRect(Math.round(lx), Math.round(ly), 3, 5);
        }
      } else if (id === 'rain') {
        // 轻微冷暗阴云氛围层
        ctx.fillStyle = 'rgba(14, 28, 56, 0.16)';
        ctx.fillRect(0, 0, cw, ch - 156);
        // 远近双层斜落冷蓝白雨丝（像素斜阶梯线）
        for (var ri = 0; ri < 64; ri++) {
          var near = ri >= 36;
          var rSpd = near ? 640 : 420;
          var rSpan = ch - 140;
          var rxBase = (ri * 83 + 17) % (cw + 120);
          var rProg = ((t * 0.001 * rSpd) + ri * 47) % (rSpan + 40);
          var ry = rProg - 30;
          var rx = rxBase - rProg * 0.28;
          if (rx < -16) rx += (cw + 120);
          if (ry > ch - 175) continue;
          ctx.globalAlpha = near ? 0.56 : 0.30;
          ctx.fillStyle = near ? '#c4e6ff' : '#7cb8e8';
          var segs = near ? 3 : 2;
          for (var rs = 0; rs < segs; rs++) {
            ctx.fillRect(Math.round(rx - rs * 2), Math.round(ry + rs * 6), near ? 2 : 1, 7);
          }
        }
        // 地面微溅水花像素
        for (var sp = 0; sp < 16; sp++) {
          var spPhase = ((t / 90 + sp * 3.7) % 6);
          if (spPhase > 3) continue;
          var spx = 24 + ((sp * 119 + Math.floor(t / 540) * 67) % (cw - 48));
          var spy = 208 + ((sp * 53) % Math.max(80, ch - 380));
          ctx.globalAlpha = 0.58 - spPhase * 0.14;
          ctx.fillStyle = spPhase < 1 ? '#ffffff' : '#9ed4ff';
          var spread = Math.floor(spPhase) * 3;
          ctx.fillRect(spx - spread - 1, spy, 2, 2);
          ctx.fillRect(spx + spread, spy, 2, 2);
          ctx.fillRect(spx-spread,spy+2,spread*2+1,1);
          if (spPhase < 1.5) ctx.fillRect(spx, spy - 2, 2, 2);
        }
      } else if (id === 'fog') {
        // 淡青白薄雾底纱
        ctx.fillStyle = 'rgba(206, 228, 232, 0.08)';
        ctx.fillRect(0, 0, cw, ch - 156);
        // 数道缓缓横移的半透明淡青白薄雾带（阶梯像素边缘）
        var bands = [
          { y: 92,  h: 44, spd: 18, alpha: 0.11, w: 340 },
          { y: 158, h: 52, spd: -14, alpha: 0.14, w: 420 },
          { y: 232, h: 48, spd: 22, alpha: 0.12, w: 380 },
          { y: 312, h: 56, spd: -19, alpha: 0.15, w: 460 },
          { y: 392, h: 46, spd: 15, alpha: 0.11, w: 360 },
        ];
        for (var fb = 0; fb < bands.length; fb++) {
          var bd = bands[fb];
          for (var copy = 0; copy < 3; copy++) {
            var span = cw + bd.w;
            var rawX = (copy * Math.floor(span / 2.2) + t * 0.001 * bd.spd);
            var fx = ((rawX % span) + span) % span - bd.w;
            ctx.globalAlpha = bd.alpha*.45;
            for(let j=1;j<=3;j++)ctx.fillRect(Math.round(fx)-j*14,bd.y+j*6,bd.w+j*28,bd.h-j*12);
            ctx.globalAlpha = bd.alpha;
            ctx.fillStyle = fb % 2 === 0 ? '#d6ecee' : '#e4f2f2';
            ctx.fillRect(Math.round(fx), bd.y, bd.w, bd.h);
            // 阶梯柔化雾带上下缘
            ctx.globalAlpha = bd.alpha * 0.55;
            ctx.fillRect(Math.round(fx + 24), bd.y - 8, bd.w - 48, 8);
            ctx.fillRect(Math.round(fx + 20), bd.y + bd.h, bd.w - 40, 8);
            ctx.globalAlpha = bd.alpha * 0.35;
            ctx.fillRect(Math.round(fx + 52), bd.y - 14, bd.w - 104, 6);
          }
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    },

    // Task 16.5 · 5 大标志性战役与结局专属像素微粒子（低饱和克制氛围）
    drawLandmarkParticles: function (ctx, W, H, preset, time) {
      if (!ctx || !preset) return false;
      var cw = W || 960;
      var ch = H || 640;
      var t = (time == null) ? Date.now() : time;
      ctx.save();
      if (preset === 'embers') {
        for (var ei = 0; ei < 14; ei++) {
          var ex = ((ei * 79 + Math.sin(t / 700 + ei) * 18) % cw + cw) % cw;
          var ey = ch - 160 - (((t * 0.045) + ei * 53) % Math.max(120, ch - 200));
          ctx.globalAlpha = 0.28 + (ei % 3) * 0.14;
          ctx.fillStyle = ei % 2 === 0 ? '#D48A45' : '#C8A252';
          ctx.fillRect(Math.round(ex), Math.round(ey), ei % 3 === 0 ? 3 : 2, ei % 3 === 0 ? 3 : 2);
        }
      } else if (preset === 'fire_wind') {
        for (var fi = 0; fi < 16; fi++) {
          var fx = cw + 16 - (((t * 0.14) + fi * 97) % (cw + 32));
          var fy = 70 + ((fi * 61 - t * 0.02 + Math.sin(t / 320 + fi) * 14) % Math.max(120, ch - 240) + Math.max(120, ch - 240)) % Math.max(120, ch - 240);
          ctx.globalAlpha = 0.30 + (fi % 3) * 0.12;
          ctx.fillStyle = fi % 3 === 0 ? '#C85A3A' : '#D49A50';
          ctx.fillRect(Math.round(fx), Math.round(fy), 4, 2);
        }
      } else if (preset === 'autumn_wind') {
        for (var ai = 0; ai < 14; ai++) {
          var ax = cw + 12 - (((t * 0.09) + ai * 113) % (cw + 24));
          var ay = 64 + ((ai * 57 + t * 0.03) % Math.max(140, ch - 230));
          ctx.globalAlpha = 0.34 + (ai % 2) * 0.16;
          ctx.fillStyle = ai % 3 === 0 ? '#C8A252' : '#A6804A';
          ctx.fillRect(Math.round(ax), Math.round(ay), 3, 2);
        }
      } else if (preset === 'rain_mist') {
        for (var mi = 0; mi < 8; mi++) {
          var mx = ((mi * 149 + t * 0.025) % (cw + 200)) - 100;
          var my = 120 + (mi % 4) * 76;
          ctx.globalAlpha = 0.10;
          ctx.fillStyle = '#B8CFD6';
          ctx.fillRect(Math.round(mx), Math.round(my), 110, 12);
        }
      } else if (preset === 'dawn_petals') {
        for (var pi = 0; pi < 12; pi++) {
          var px = ((pi * 97 + Math.floor(t / 55)) % (cw + 20)) - 10;
          var py = ((pi * 71 + Math.floor(t / 65)) % Math.max(120, ch - 40)) + 20;
          ctx.globalAlpha = 0.48;
          ctx.fillStyle = pi % 2 === 0 ? '#E8C6C8' : '#E6DEC8';
          ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
        }
      }
      ctx.restore();
      return true;
    },

    drawDeck: function(ctx,x,foot,dir,next) {
      ctx.save();
      ctx.translate(x,foot);ctx.scale(dir,1);
      if(next){
        const shift=(next.x-x)*dir;
        for(let j=0;j<5;j++){
          const left=-62+Math.round(shift*j/5);
          ctx.fillStyle='#281e1b';ctx.fillRect(left-3,15+j*6,160,6);
          ctx.fillStyle=j%2?'#65432e':'#805636';ctx.fillRect(left,15+j*6,154,5);
          ctx.fillStyle='#c09558';ctx.fillRect(left+150,15+j*6,2,6);
        }
      }
      ctx.fillStyle='#171921';ctx.fillRect(-65,-15,160,next?30:36);
      for(let i=0;i<5;i++){
        const y=-14+i*6;
        ctx.fillStyle=['#805637','#996e48','#755033'][i%3];
        ctx.fillRect(-62,y,154,5);
        ctx.fillStyle='#d5a669';ctx.fillRect(-61,y,152,1);
        for(let j=0;j<3;j++){
          ctx.fillStyle='#513124';ctx.fillRect(-56+j*46+i%2*17,y,2,5);
          ctx.fillStyle='#b08052';ctx.fillRect(-51+j*46+i%2*17,y+3,18,1);
        }
      }
      if(!next){
        ctx.fillStyle='#492928';ctx.fillRect(-64,15,158,5);
        ctx.fillStyle='#c59851';ctx.fillRect(-64,15,158,1);
        ctx.fillStyle='#251b19';ctx.fillRect(-58,20,146,3);
        ctx.fillStyle='#9dd4ce99';ctx.fillRect(-53,23,53,1);ctx.fillRect(46,23,35,1);
      }
      for(const k of [-60,82]){
        ctx.fillStyle='#38231b';ctx.fillRect(k,8,7,13);
        ctx.fillStyle='#edbd7e';ctx.fillRect(k,8,7,2);
      }
      ctx.restore();
    },

    drawNightCamp: function(ctx,w,h,t) {
      ctx.fillStyle='#08183392';ctx.fillRect(0,0,w,h);
      for(let i=0;i<12;i++){
        const x=38+i*80+(i*23)%32,y=105+(i*19)%42;
        for(let r=0;r<10;r++){
          ctx.fillStyle='#111d29';ctx.fillRect(x-3*r,y+2*r,6*r+1,2);
          ctx.fillStyle='#273440';ctx.fillRect(x-3*r,y+2*r,2*r+1,2);
        }
        if(i%3===1){
          ctx.fillStyle='#111822';ctx.fillRect(x,y-33,2,36);
          for(let j=0;j<5;j++){
            ctx.fillStyle=j===4?'#ae8650':'#773c36';
            ctx.fillRect(x+2+j*4,y-31+Math.round(2*Math.sin(j+t/460)),4,11-j);
          }
        }
        ctx.save();
        ctx.globalAlpha=i%3===0 ? .46 : .84;
        ctx.shadowColor='#ffa042';ctx.shadowBlur=10;
        ctx.fillStyle='#e37832';ctx.fillRect(x-4,y+12,7,7);
        ctx.fillStyle='#ffdf93';ctx.fillRect(x-2,y+13,3,4+Math.round(Math.sin(i+t/150)));
        ctx.restore();
      }
    },

    drawBattleBackdrop: function (ctx, W, H, isSiege, time, isDungeon, theme,town) {
      var cw = W || 960;
      var ch = H || 640;
      var t = (time == null) ? Date.now() : time;
      var mode = 'plain';
      if (typeof isSiege === 'string') mode = isSiege;
      else if (typeof theme === 'string' && theme.indexOf('battle_') !== 0) mode = theme;
      else if (isDungeon) mode = 'cave';
      else if (isSiege) mode = 'siege';
      if (mode === 'cave') mode = 'dungeon';
      if (mode === 'field') mode = 'plain';

      // Task 16.5 · 优先绘制标志性战役专属背景图（未落盘/未登记零 404 静默回退程序化背景）
      if (typeof theme === 'string' && theme.indexOf('battle_') === 0 && TSG.Assets && TSG.Assets.drawRetroBackground) {
        if (TSG.Assets.drawRetroBackground(ctx, theme, 0, 0, cw, ch, { scrimAlpha: 0.24 })) {
          ctx.save();
          ctx.fillStyle='#1715222b';
          ctx.fillRect(0,0,cw,ch);
          // 远景微雾与前景站位地面阴影带，增强像素武将与厚涂背景的空间融合
          ctx.fillStyle = 'rgba(20, 18, 16, 0.22)';
          ctx.fillRect(0, Math.round(ch * 0.28), cw, 28);
          ctx.fillStyle = 'rgba(14, 12, 10, 0.28)';
          ctx.fillRect(0, Math.round(ch * 0.56), cw, Math.round(ch * 0.20));
          if(town==='qishan')this.drawNightCamp(ctx,cw,ch,t);
          ctx.fillStyle = 'rgba(14, 13, 12, 0.45)';
          ctx.fillRect(0, Math.max(0, ch - 156), cw, 156);
          ctx.restore();
          return;
        }
      }

      // 使用纯程序化复古像素分层战场背景（禁用写实位图，呈现 FC/SFC 颗粒感）
      var horizonY = Math.round(Math.min(220, Math.max(176, ch * 0.31)));
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      var drawMtnLayer = function (baseY, count, minH, maxH, colLeft, colRight, seed) {
        var step = Math.ceil((cw + 120) / count);
        for (var i = 0; i < count; i++) {
          var peakX = i * step - 40 + (hash2(i, seed) % 36);
          var peakH = minH + (hash2(i + 17, seed + 5) % Math.max(12, maxH - minH));
          var halfW = Math.round(step * (0.72 + (hash2(i, seed + 9) % 30) / 100));
          if (ctx.beginPath && ctx.moveTo && ctx.lineTo && ctx.closePath) {
            ctx.fillStyle = colLeft;
            ctx.beginPath();
            ctx.moveTo(peakX - halfW, baseY);
            ctx.lineTo(peakX, baseY - peakH);
            ctx.lineTo(peakX + Math.round(halfW * 0.14), baseY);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = colRight;
            ctx.beginPath();
            ctx.moveTo(peakX, baseY - peakH);
            ctx.lineTo(peakX + halfW, baseY);
            ctx.lineTo(peakX + Math.round(halfW * 0.10), baseY);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = colLeft;
            ctx.fillRect(peakX - Math.round(halfW * 0.5), baseY - Math.round(peakH * 0.65), halfW, Math.round(peakH * 0.65));
          }
        }
      };

      var drawGroundPerspective = function (topCol, botCol, seamCol) {
        // 阶梯像素色带地面（无平滑渐变，突出复古像素质感）
        var bands = 6;
        var gH = ch - horizonY + 16;
        var bH = Math.ceil(gH / bands);
        var hexToRgb = function (h) {
          var s = (h || '#223322').replace('#', '');
          if (s.length !== 6) return [34, 51, 34];
          return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
        };
        var c1 = hexToRgb(topCol), c2 = hexToRgb(botCol);
        for (var bi = 0; bi < bands; bi++) {
          var p = bi / (bands - 1);
          var r = Math.round(c1[0] + (c2[0] - c1[0]) * p);
          var g = Math.round(c1[1] + (c2[1] - c1[1]) * p);
          var b = Math.round(c1[2] + (c2[2] - c1[2]) * p);
          var by = horizonY + bi * bH;
          ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
          ctx.fillRect(-16, by, cw + 32, bH + 1);
          if (bi > 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            for (var dx = (bi % 2) * 8; dx < cw + 16; dx += 16) {
              ctx.fillRect(dx, by, 8, 4);
            }
          }
        }
        // 透视横向地层像素砖缝（越靠近前景间距越宽）
        ctx.fillStyle = seamCol;
        var yAcc = horizonY + 10;
        var gap = 10;
        while (yAcc < ch) {
          ctx.fillRect(-16, Math.round(yAcc), cw + 32, gap > 24 ? 3 : 2);
          yAcc += gap;
          gap = Math.round(gap * 1.28);
        }
        // 零星像素草石质感点
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        for (var tx = 0; tx < 28; tx++) {
          var pxT = ((tx * 73 + 19) % (cw - 24)) + 8;
          var pyT = horizonY + 14 + ((tx * 47) % Math.max(40, ch - horizonY - 120));
          ctx.fillRect(Math.floor(pxT / 4) * 4, Math.floor(pyT / 4) * 4, (tx % 2 === 0 ? 8 : 4), 4);
        }
      };

      if (mode === 'dungeon') {
        // 深邃紫曜石地宫穹顶渐变
        if (ctx.createLinearGradient) {
          var dg = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
          dg.addColorStop(0, '#090712');
          dg.addColorStop(0.55, '#19122c');
          dg.addColorStop(1, '#2b1f44');
          ctx.fillStyle = dg;
        } else {
          ctx.fillStyle = '#18112a';
        }
        ctx.fillRect(-16, -16, cw + 32, horizonY + 36);

        // 远景拱廊暗影
        ctx.fillStyle = '#110c1e';
        for (var arch = 0; arch < cw; arch += 120) {
          ctx.fillRect(arch + 18, 28, 84, horizonY - 28);
          ctx.fillStyle = '#251c3b';
          ctx.fillRect(arch + 10, 14, 100, 14);
          ctx.fillStyle = '#110c1e';
        }

        // 石柱列廊与暖金火把光晕池
        for (var px = 36; px < cw; px += 120) {
          var flk = Math.sin(t / 130 + px * 0.13);
          var flk2 = Math.floor(t / 110 + px) % 2;
          // 柔和火把光池
          if (ctx.createRadialGradient) {
            var halo = ctx.createRadialGradient(px + 12, 108, 4, px + 12, 108, 62 + flk * 5);
            halo.addColorStop(0, 'rgba(255, 198, 92, 0.36)');
            halo.addColorStop(0.45, 'rgba(255, 128, 42, 0.14)');
            halo.addColorStop(1, 'rgba(255, 96, 24, 0)');
            ctx.fillStyle = halo;
            ctx.fillRect(px - 56, 42, 136, 136);
          } else {
            ctx.fillStyle = 'rgba(255, 168, 64, 0.16)';
            ctx.fillRect(px - 24, 72, 72, 72);
          }
          // 柱体、柱头与基座
          ctx.fillStyle = '#1d162d';
          ctx.fillRect(px, 18, 26, horizonY - 18);
          ctx.fillStyle = '#382c54';
          ctx.fillRect(px + 2, 18, 7, horizonY - 18);
          ctx.fillStyle = '#130e1e';
          ctx.fillRect(px + 20, 18, 6, horizonY - 18);
          ctx.fillStyle = '#473966';
          ctx.fillRect(px - 6, 16, 38, 12);
          ctx.fillRect(px - 6, horizonY - 14, 38, 14);
          // 摇曳火把
          ctx.fillStyle = '#5a3820';
          ctx.fillRect(px + 11, 110, 4, 18);
          ctx.fillStyle = '#3a2a1e';
          ctx.fillRect(px + 7, 107, 12, 4);
          ctx.fillStyle = flk2 ? '#ff8e28' : '#ffb83c';
          ctx.fillRect(px + 8, 94 - (flk2 ? 2 : 0), 10, 13 + (flk2 ? 2 : 0));
          ctx.fillStyle = '#fff0a8';
          ctx.fillRect(px + 10, 99, 6, 7);
        }

        // 地宫石板地面与透视光缝
        drawGroundPerspective('#2b233d', '#151120', 'rgba(84, 68, 118, 0.25)');
        ctx.fillStyle = 'rgba(130, 90, 200, 0.16)';
        ctx.fillRect(0, horizonY - 16, cw, 20);
        // 地上火光倒影池
        for (var lp = 36; lp < cw; lp += 120) {
          ctx.fillStyle = 'rgba(255, 168, 68, 0.08)';
          ctx.fillRect(lp - 24, horizonY + 8, 74, 24);
        }
        // 微光古符文
        for (var dr = 0; dr < 10; dr++) {
          var drx = 42 + (dr * 97) % Math.max(120, cw - 84);
          var dry = horizonY + 26 + ((dr * 61) % Math.max(80, ch - horizonY - 190));
          var runeGlow = Math.floor(t / 480 + dr) % 2 === 0;
          ctx.fillStyle = runeGlow ? 'rgba(162, 122, 232, 0.30)' : 'rgba(104, 78, 166, 0.18)';
          ctx.fillRect(drx, dry, 12, 2);
          ctx.fillRect(drx + 5, dry - 5, 2, 12);
          ctx.fillRect(drx + 2, dry + 7, 8, 2);
        }
        ctx.fillStyle = '#534375';
        ctx.fillRect(-16, horizonY - 2, cw + 32, 3);
        ctx.restore();
        return;
      }

      if (mode === 'water') {
        // 赤壁江战：暮金赤霞天空 + 氤氲江雾
        if (ctx.createLinearGradient) {
          var wg = ctx.createLinearGradient(0, 0, 0, horizonY);
          wg.addColorStop(0, '#101d3b');
          wg.addColorStop(0.50, '#2a3558');
          wg.addColorStop(0.82, '#6b3e42');
          wg.addColorStop(1, '#a86442');
          ctx.fillStyle = wg;
        } else {
          ctx.fillStyle = '#243054';
        }
        ctx.fillRect(-16, -16, cw + 32, horizonY + 20);

        // 远景赤崖与薄雾山峦
        drawMtnLayer(horizonY - 2, 8, 36, 78, '#28263e', '#3e3348', 31);
        drawMtnLayer(horizonY + 4, 10, 22, 48, '#1d2236', '#2e2b40', 67);
        ctx.fillStyle = 'rgba(232, 166, 118, 0.18)';
        ctx.fillRect(0, horizonY - 24, cw, 26);

        // 远景浮荡烟柱与火船剪影
        var ships = [0.16, 0.34, 0.56, 0.78];
        for (var sh = 0; sh < ships.length; sh++) {
          var sb = Math.round(cw * ships[sh] + Math.sin(t / 900 + sh * 1.7) * 8);
          var sy = horizonY - 12 + (sh % 2) * 5;
          var isFireShip = (sh === 1 || sh === 2);
          if (isFireShip) {
            // 远景浓烟
            ctx.fillStyle = 'rgba(42, 30, 34, 0.42)';
            for (var sm = 0; sm < 3; sm++) {
              var smy = sy - 26 - ((t / 40 + sm * 24 + sh * 19) % 62);
              var smx = sb + Math.round(Math.sin(t / 420 + sm + sh) * 10);
              ctx.fillRect(smx - 8, Math.round(smy), 20 + sm * 6, 9);
            }
          }
          // 船体与桅帆
          ctx.fillStyle = '#18141e';
          ctx.fillRect(sb - 24, sy, 48, 8);
          ctx.fillRect(sb - 30, sy - 4, 10, 6);
          ctx.fillRect(sb + 20, sy - 5, 10, 7);
          ctx.fillRect(sb - 2, sy - 30, 3, 30);
          ctx.fillStyle = isFireShip ? '#5a2d24' : '#3a3444';
          ctx.fillRect(sb + 1, sy - 26, 16, 18);
          if (isFireShip) {
            var wf2 = Math.floor(t / 130 + sh) % 2;
            ctx.fillStyle = wf2 ? '#ff6b24' : '#ff9e36';
            ctx.fillRect(sb - 10, sy - 10, 12, 10);
            ctx.fillStyle = '#ffe878';
            ctx.fillRect(sb - 6, sy - 7, 6, 6);
          }
        }

        // 江面水色透视渐变 + 粼粼波光与火影倒映
        drawGroundPerspective('#1e4a76', '#0c1f38', 'rgba(130, 198, 238, 0.14)');
        for (var wv = 0; wv < 26; wv++) {
          var wy = horizonY + 12 + ((wv * 17) % Math.max(120, ch - horizonY - 24));
          var wSpan = 28 + Math.round(((wy - horizonY) / ch) * 60);
          var wx = Math.round(((wv * 119 + t * (0.018 + (wv % 3) * 0.01)) % (cw + wSpan) + cw + wSpan) % (cw + wSpan) - wSpan);
          var warm = (wv % 3 === 0);
          ctx.fillStyle = warm ? 'rgba(255, 188, 98, 0.34)' : 'rgba(164, 224, 255, 0.28)';
          ctx.fillRect(wx, wy, wSpan, wy > horizonY + 120 ? 3 : 2);
        }
        // 火船在水面的摇曳红金倒影
        for (var rf = 0; rf < 2; rf++) {
          var rfx = Math.round(cw * (rf === 0 ? 0.34 : 0.56));
          for (var rr = 0; rr < 7; rr++) {
            var rrw = 34 - rr * 3 + Math.round(Math.sin(t / 150 + rr + rf) * 6);
            ctx.fillStyle = rr % 2 === 0 ? 'rgba(255, 134, 48, 0.26)' : 'rgba(255, 220, 112, 0.22)';
            ctx.fillRect(rfx - Math.round(rrw / 2), horizonY + 8 + rr * 12, rrw, 4);
          }
        }
        // 前景暗色木栈边缘
        ctx.fillStyle = 'rgba(255, 214, 152, 0.22)';
        ctx.fillRect(-16, horizonY - 1, cw + 32, 2);
        ctx.restore();
        return;
      }

      if (mode === 'siege') {
        // 攻城战：烽烟暮空渐变 + 地平线火光霞带
        if (ctx.createLinearGradient) {
          var sg = ctx.createLinearGradient(0, 0, 0, horizonY);
          sg.addColorStop(0, '#140c20');
          sg.addColorStop(0.42, '#2d162c');
          sg.addColorStop(0.78, '#5c242c');
          sg.addColorStop(1, '#8c3b2e');
          ctx.fillStyle = sg;
        } else {
          ctx.fillStyle = '#34192a';
        }
        ctx.fillRect(-16, -16, cw + 32, horizonY + 20);

        // 漂移赤霞战云
        var sShift = Math.floor(t / 120) % (cw + 180);
        for (var sc = 0; sc < 4; sc++) {
          var scx = Math.floor(((sc * 290 + sShift) % (cw + 180)) - 90);
          var scy = 48 + (sc % 2) * 28;
          ctx.fillStyle = 'rgba(138, 66, 56, 0.45)';
          ctx.fillRect(scx, scy + 6, 92, 10);
          ctx.fillStyle = 'rgba(84, 36, 42, 0.55)';
          ctx.fillRect(scx + 14, scy - 2, 62, 10);
        }

        // 远景大气层叠山峦与袅袅烽烟
        drawMtnLayer(horizonY - 8, 9, 44, 88, '#281626', '#3d2232', 11);
        for (var smk = 0; smk < 3; smk++) {
          var baseX = Math.round(cw * (0.20 + smk * 0.30));
          for (var sp = 0; sp < 5; sp++) {
            var rise = (t * 0.025 + sp * 28 + smk * 41) % 130;
            var sw = 20 + Math.round(rise * 0.45);
            ctx.fillStyle = 'rgba(34, 22, 26, ' + (0.42 - (rise / 130) * 0.32).toFixed(3) + ')';
            ctx.fillRect(baseX + Math.round(Math.sin(t / 500 + sp + smk) * 14) - Math.round(sw / 2), Math.round(horizonY - 34 - rise), sw, 14);
          }
        }

        // 雄伟古城垣与城楼剪影 + 迎风战旗
        ctx.fillStyle = '#2d1f20';
        ctx.fillRect(0, horizonY - 46, cw, 48);
        ctx.fillStyle = '#4a3632';
        ctx.fillRect(0, horizonY - 46, cw, 3);
        for (var k = 0; k < cw; k += 24) {
          ctx.fillStyle = '#2d1f20';
          ctx.fillRect(k, horizonY - 58, 14, 12);
          ctx.fillStyle = '#5e4640';
          ctx.fillRect(k, horizonY - 58, 14, 2);
          if (k % 96 === 0) {
            // 箭孔微火
            ctx.fillStyle = Math.floor(t / 220 + k) % 2 ? '#ff9d3b' : '#b84228';
            ctx.fillRect(k + 5, horizonY - 30, 4, 8);
          }
        }
        // 左右箭楼剪影
        var towers = [Math.round(cw * 0.14), Math.round(cw * 0.78)];
        for (var tw = 0; tw < towers.length; tw++) {
          var tx = towers[tw];
          ctx.fillStyle = '#211618';
          ctx.fillRect(tx - 24, horizonY - 82, 48, 38);
          ctx.fillRect(tx - 32, horizonY - 88, 64, 9);
          ctx.fillRect(tx - 18, horizonY - 96, 36, 9);
          ctx.fillStyle = '#6c382c';
          ctx.fillRect(tx - 32, horizonY - 88, 64, 2);
          ctx.fillStyle = '#ff9a38';
          ctx.fillRect(tx - 10, horizonY - 72, 6, 6);
          ctx.fillRect(tx + 4, horizonY - 72, 6, 6);
        }
        // 飘扬战旗
        for (var bf = 0; bf < 5; bf++) {
          var bfx = 100 + bf * Math.round((cw - 200) / 4);
          var wave = Math.round(Math.sin(t / 180 + bf * 1.4) * 2.5);
          ctx.fillStyle = '#1f1412';
          ctx.fillRect(bfx, horizonY - 88, 3, 32);
          ctx.fillStyle = '#be3030';
          ctx.fillRect(bfx + 3, horizonY - 88 + wave, 18, 11);
          ctx.fillStyle = '#ffd85a';
          ctx.fillRect(bfx + 3, horizonY - 88 + wave, 18, 2);
          ctx.fillRect(bfx + 8, horizonY - 84 + wave, 4, 4);
        }

        // 透视焦土攻城战地平面
        drawGroundPerspective('#4c3932', '#261b18', 'rgba(120, 88, 72, 0.22)');
        ctx.fillStyle = '#73574c';
        ctx.fillRect(-16, horizonY - 2, cw + 32, 3);
        // 地面裂痕与遗落箭矢
        for (var cr = 0; cr < 8; cr++) {
          var crx = 34 + (cr * 119) % Math.max(120, cw - 68);
          var cry = horizonY + 24 + ((cr * 59) % Math.max(90, ch - horizonY - 190));
          ctx.fillStyle = 'rgba(26, 18, 16, 0.6)';
          ctx.fillRect(crx, cry, 16, 2);
          ctx.fillRect(crx + 10, cry + 2, 12, 2);
        }
        for (var ar = 0; ar < 7; ar++) {
          var arx = 64 + (ar * 131) % Math.max(120, cw - 110);
          var ary = horizonY + 32 + ((ar * 73) % Math.max(90, ch - horizonY - 200));
          ctx.fillStyle = '#6b5344';
          ctx.fillRect(arx, ary, 13, 2);
          ctx.fillStyle = '#b8aca0';
          ctx.fillRect(arx + 12, ary - 1, 3, 2);
          ctx.fillStyle = '#b84236';
          ctx.fillRect(arx - 2, ary - 2, 3, 2);
        }
        // 升腾火星
        for (var e = 0; e < 22; e++) {
          var ex = (e * 79 + Math.floor(t / 15) + Math.round(Math.sin(t / 300 + e) * 8)) % cw;
          var ey = horizonY + 95 - ((Math.floor(t / 18) + e * 33) % 210);
          ctx.fillStyle = e % 3 === 0 ? '#ff5722' : (e % 2 === 0 ? '#ffb347' : '#ffe88a');
          ctx.fillRect(ex, ey, e % 4 === 0 ? 4 : 2, e % 4 === 0 ? 4 : 2);
        }
        ctx.restore();
        return;
      }

      if (mode === 'forest') {
        // 幽深林地战场（低饱和苍青树海）
        if (ctx.createLinearGradient) {
          var frg = ctx.createLinearGradient(0, 0, 0, horizonY);
          frg.addColorStop(0, '#141f1c');
          frg.addColorStop(0.55, '#20332b');
          frg.addColorStop(1, '#314536');
          ctx.fillStyle = frg;
        } else {
          ctx.fillStyle = '#1e2f28';
        }
        ctx.fillRect(-16, -16, cw + 32, horizonY + 20);
        drawMtnLayer(horizonY + 2, 8, 36, 70, '#22322b', '#2c4036', 23);
        for (var ft = 0; ft < 22; ft++) {
          var ftx = (ft * 48 + (ft % 3) * 11) % cw;
          var fth = 42 + (hash2(ft, 71) % 34);
          ctx.fillStyle = ft % 2 === 0 ? '#18291e' : '#213829';
          ctx.fillRect(ftx, horizonY - fth, 28, fth + 6);
          ctx.fillStyle = '#2d4935';
          ctx.fillRect(ftx + 4, horizonY - fth - 8, 20, 12);
          ctx.fillStyle = '#111c14';
          ctx.fillRect(ftx + 11, horizonY - 8, 6, 10);
        }
        drawGroundPerspective('#2f422b', '#1b2619', 'rgba(130, 150, 110, 0.14)');
        ctx.fillStyle = '#485d3d';
        ctx.fillRect(-16, horizonY - 1, cw + 32, 3);
        ctx.restore();
        return;
      }

      if (mode === 'mountain') {
        // 险峻山地战场（青灰岩峰与赭石坡地）
        if (ctx.createLinearGradient) {
          var mng = ctx.createLinearGradient(0, 0, 0, horizonY);
          mng.addColorStop(0, '#1e2228');
          mng.addColorStop(0.55, '#3b4147');
          mng.addColorStop(1, '#756e62');
          ctx.fillStyle = mng;
        } else {
          ctx.fillStyle = '#363b42';
        }
        ctx.fillRect(-16, -16, cw + 32, horizonY + 20);
        drawMtnLayer(horizonY + 2, 7, 74, 134, '#2f3238', '#4a4e54', 37);
        ctx.fillStyle = 'rgba(200, 194, 178, 0.16)';
        ctx.fillRect(0, horizonY - 26, cw, 26);
        drawMtnLayer(horizonY + 4, 10, 38, 76, '#463f38', '#60564b', 61);
        drawGroundPerspective('#564b3d', '#2c251f', 'rgba(165, 146, 120, 0.18)');
        ctx.fillStyle = '#756754';
        ctx.fillRect(-16, horizonY - 1, cw + 32, 3);
        ctx.restore();
        return;
      }

      // plain: 暖阳原野战场（默认，低饱和古风）
      if (ctx.createLinearGradient) {
        var fg = ctx.createLinearGradient(0, 0, 0, horizonY);
        fg.addColorStop(0, '#1f4478');
        fg.addColorStop(0.45, '#467cb0');
        fg.addColorStop(0.80, '#96bdd4');
        fg.addColorStop(1, '#e6d3a6');
        ctx.fillStyle = fg;
      } else {
        ctx.fillStyle = '#386da0';
      }
      ctx.fillRect(-16, -16, cw + 32, horizonY + 20);

      // 暖日微晕
      var sunX = Math.round(cw * 0.78);
      var sunY = 66;
      if (ctx.createRadialGradient) {
        var sg2 = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 110);
        sg2.addColorStop(0, 'rgba(255, 246, 206, 0.72)');
        sg2.addColorStop(0.32, 'rgba(255, 224, 150, 0.28)');
        sg2.addColorStop(1, 'rgba(255, 210, 128, 0)');
        ctx.fillStyle = sg2;
        ctx.fillRect(sunX - 110, sunY - 110, 220, 220);
      } else {
        ctx.fillStyle = 'rgba(255, 242, 186, 0.45)';
        ctx.fillRect(sunX - 22, sunY - 22, 44, 44);
      }

      // 轻盈流云
      var shift = Math.floor(t / 130) % (cw + 180);
      for (var c = 0; c < 4; c++) {
        var cx = Math.floor(((c * 280 + shift) % (cw + 180)) - 90);
        var cy = 54 + (c % 2) * 28;
        ctx.fillStyle = 'rgba(206, 222, 238, 0.50)';
        ctx.fillRect(cx, cy + 8, 86, 8);
        ctx.fillStyle = 'rgba(255, 250, 236, 0.75)';
        ctx.fillRect(cx + 6, cy + 2, 72, 8);
        ctx.fillRect(cx + 20, cy - 5, 42, 8);
      }

      // 双层大气透视远山 + 地平线薄雾融合带
      drawMtnLayer(horizonY + 2, 9, 48, 92, '#4d7788', '#6e96a0', 13);
      ctx.fillStyle = 'rgba(232, 226, 198, 0.26)';
      ctx.fillRect(0, horizonY - 22, cw, 24);
      drawMtnLayer(horizonY + 4, 11, 24, 52, '#2d5c42', '#447c52', 41);

      // 远景烽火台与树影轮廓
      ctx.fillStyle = '#264c38';
      ctx.fillRect(cw - 176, horizonY - 34, 24, 34);
      ctx.fillRect(cw - 180, horizonY - 40, 32, 8);
      for (var tr = 0; tr < 12; tr++) {
        var trx = (tr * 89 + 24) % cw;
        ctx.fillStyle = tr % 2 === 0 ? '#244d34' : '#305e3b';
        ctx.fillRect(trx, horizonY - 14 - (tr % 3) * 4, 16, 14 + (tr % 3) * 4);
      }

      // 暖阳透视原野草地
      drawGroundPerspective('#4a7f3a', '#244d26', 'rgba(196, 222, 128, 0.16)');
      ctx.fillStyle = '#84a858';
      ctx.fillRect(-16, horizonY - 1, cw + 32, 3);

      // 地面碎草与野花微点
      for (var g2 = 0; g2 < 22; g2++) {
        var gx = (g2 * 83) % cw;
        var gy2 = horizonY + 18 + ((g2 * 47) % Math.max(100, ch - horizonY - 180));
        ctx.fillStyle = g2 % 2 === 0 ? '#5b9442' : '#3c7334';
        ctx.fillRect(gx, gy2, 6, 4);
        ctx.fillRect(gx + 2, gy2 - 3, 3, 3);
      }
      for (var fl = 0; fl < 9; fl++) {
        var flx = (fl * 101 + 37) % cw;
        var fly = horizonY + 28 + ((fl * 67) % Math.max(90, ch - horizonY - 190));
        ctx.fillStyle = fl % 3 === 0 ? '#ffe88a' : (fl % 3 === 1 ? '#f4b6c2' : '#fff7dc');
        ctx.fillRect(flx, fly, 3, 3);
      }
      // 飘落秋叶（暖金/赭橙）
      for (var lf = 0; lf < 14; lf++) {
        var lSpd = 28 + (lf % 4) * 10;
        var lfx = Math.round(((cw + 40 - ((t * 0.001 * lSpd + lf * 97) % (cw + 80))) + Math.sin(t / 460 + lf * 1.4) * 18 + cw) % cw);
        var lfy = Math.round(48 + ((t * 0.001 * (18 + (lf % 3) * 8) + lf * 53) % Math.max(120, ch - 190)));
        ctx.fillStyle = lf % 3 === 0 ? '#e8b64c' : (lf % 3 === 1 ? '#d47c32' : '#f4d278');
        ctx.fillRect(lfx, lfy, lf % 2 === 0 ? 5 : 4, lf % 2 === 0 ? 3 : 4);
      }
      ctx.restore();
    },

    drawBattleUnit: function (ctx, x, y, unit, side, opts) {
      opts = opts || {};
      var hasActorAnim = !!(TSG.ActorAnim && typeof TSG.ActorAnim.drawBattleActor === 'function');
      if (unit.soldiers <= 0 && !hasActorAnim) return;
      ctx.save();
      var flash = opts.flash;
      var lungeX = opts.lungeX || 0;
      var offsetY = opts.offsetY || 0;
      var isGhost = !!opts.ghost;
      var isKO = unit.soldiers <= 0;
      var isAttacking = !!(opts.attacking || opts.pose === 'lunge' || Math.abs(lungeX) > 4);
      var frame = isAttacking ? 2 : (Math.floor(Date.now() / 360 + (opts.slot || 0)) % 2);
      var ux = Math.round(x + lungeX);
      var uy = Math.round(y + offsetY);
      var flip = side === 'enemy';
      if (typeof opts.alpha === 'number') ctx.globalAlpha *= opts.alpha;

      var tNow = TSG.Battle?.state?.journey?.still ? 0 : Date.now();
      var scFb = 2.5;
      if (hasActorAnim) {
        // 地宫祝福微光（仅存活非残影）
        if (!isGhost && !isKO && opts.caveState === 'blessing') {
          var bPulseA = Math.floor(tNow / 340 + (opts.slot || 0)) % 2;
          ctx.fillStyle = bPulseA ? 'rgba(200, 162, 82, 0.28)' : 'rgba(200, 162, 82, 0.16)';
          ctx.fillRect(ux - 21, uy + 20, 42, 4);
        }
        TSG.ActorAnim.drawBattleActor(ctx, x, y, unit, side, opts);
        if (isKO) {
          ctx.restore();
          return;
        }
      } else {
        // 接地椭圆锚点影
        if (!isGhost) this.drawUnitShadow(ctx, ux, Math.round(y) + 23, 21, 6);

        // 施法 / 防御脉冲光环
        if (opts.castGlow && !isGhost) {
          var gp = (Date.now() % 600) / 600;
          ctx.save();
          ctx.strokeStyle = opts.castGlow;
          ctx.globalAlpha *= (0.78 - gp * 0.48);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          if (ctx.ellipse) ctx.ellipse(ux, uy + 8, 22 + gp * 22, 10 + gp * 9, 0, 0, Math.PI * 2);
          else ctx.arc(ux, uy + 4, 22 + gp * 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = opts.castGlow;
          for (var spk = 0; spk < 4; spk++) {
            var sa = gp * Math.PI * 2 + spk * (Math.PI / 2);
            ctx.fillRect(Math.round(ux + Math.cos(sa) * 26) - 2, Math.round(uy - 6 - gp * 22 + Math.sin(sa) * 10), 4, 4);
          }
          ctx.restore();
        }

        // 地宫状态光效（祝福：脚下淡金微光边）
        if (!isGhost && opts.caveState === 'blessing') {
          var bPulse = Math.floor(tNow / 340 + (opts.slot || 0)) % 2;
          ctx.fillStyle = bPulse ? 'rgba(255, 224, 128, 0.34)' : 'rgba(255, 212, 96, 0.22)';
          ctx.fillRect(ux - 21, uy + 20, 42, 4);
          ctx.fillRect(ux - 17, uy + 24, 34, 3);
          ctx.fillStyle = 'rgba(255, 245, 190, 0.45)';
          ctx.fillRect(ux - 18, uy + 19, 3, 2);
          ctx.fillRect(ux + 15, uy + 19, 3, 2);
          ctx.fillRect(ux - 2, uy + 25, 4, 2);
        }

        if(flash){
          ctx.fillStyle='#ffd885';
          for(var spark=0;spark<3;spark++)ctx.fillRect(ux+(flip?-1:1)*(13+spark*4),uy-20+spark*7,4,3);
        }
        if (TSG.Sprites) {
          var halfFb = Math.round(12 * scFb);
          TSG.Sprites.drawBattle(ctx, unit, frame, ux - halfFb, uy - Math.round(14 * scFb), scFb, flip, flash, isAttacking ? 'attack' : 'idle');
        } else {
          ctx.fillStyle = flash ? '#ffffff' : unit.color;
          ctx.fillRect(ux - 18, uy - 24, 36, 46);
        }
      }

      // 地宫状态光效（诅咒：脚下与四周暗紫色摇曳雾气像素）
      if (opts.caveState === 'curse') {
        for (var cm = 0; cm < 5; cm++) {
          var phase = tNow / 260 + cm * 1.3 + (opts.slot || 0);
          var cmx = ux + Math.round(Math.sin(phase) * 16 + (cm - 2) * 7);
          var cmy = uy + 20 - Math.round(((tNow / 35 + cm * 11) % 34));
          ctx.fillStyle = cm % 2 === 0 ? 'rgba(138, 68, 196, 0.52)' : 'rgba(92, 42, 138, 0.46)';
          ctx.fillRect(cmx - 2, cmy, cm % 3 === 0 ? 5 : 4, 3);
        }
        ctx.fillStyle = 'rgba(120, 56, 178, 0.28)';
        ctx.fillRect(ux - 20, uy + 21, 40, 4);
      }

      if (unit.confused > 0) {
        ctx.fillStyle='#0e0d0ce6';
        ctx.fillRect(ux-10,uy-50,20,19);
        this.battleText(ctx, '乱', ux, uy - 48, '#ffd85a', 14, 'center', true);
      }
      // 官职达到镇军将军(rank >= 2)及以上显示金色勋章星点
      if (!isGhost && unit.rank >= 2) {
        var crestCol = unit.rank >= 4 ? '#ffe866' : (unit.rank >= 3 ? '#ffcf5c' : '#d8c47a');
        ctx.fillStyle = crestCol;
        ctx.fillRect(ux + (flip ? -27 : 21), uy - 28, 4, 4);
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(ux + (flip ? -26 : 22), uy - 27, 2, 2);
      }

      // 兵种与阵位统一由战斗 HUD 在静止位置绘制。
      ctx.restore();
    },

    drawSpellFX: function (ctx, fx) {
      if (!fx) return;
      if (TSG.BattleVFX && typeof TSG.BattleVFX.draw === 'function') {
        TSG.BattleVFX.draw(ctx, fx);
        return;
      }
      ctx.save();
      var p = Math.max(0, Math.min(1, typeof fx.progress === 'number' ? fx.progress : 0));
      var cx = fx.x || 0;
      var cy = fx.y || 0;
      var alpha = Math.max(0.12, 1 - p * 0.55);
      ctx.globalAlpha = alpha;
      var type = fx.type || 'slash';

      if (type === 'fire') {
        // 炽焰爆裂光环 + 翻涌火柱 + 火星飞溅
        if (ctx.createRadialGradient) {
          var fg = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, 44 + p * 34);
          fg.addColorStop(0, 'rgba(255, 245, 168, 0.72)');
          fg.addColorStop(0.45, 'rgba(255, 110, 28, 0.45)');
          fg.addColorStop(1, 'rgba(180, 20, 0, 0)');
          ctx.fillStyle = fg;
          ctx.fillRect(cx - 86, cy - 86, 172, 150);
        }
        for (var i = 0; i < 12; i++) {
          var ang = (i / 12) * Math.PI * 2 + p * 1.8;
          var dist = 10 + p * (28 + (i % 3) * 14);
          var fxX = cx + Math.cos(ang) * dist * 0.95;
          var fy = cy - p * 36 + Math.sin(ang) * dist * 0.55;
          var sz = Math.max(4, 16 - p * 8 + (i % 3) * 4);
          ctx.fillStyle = i % 3 === 0 ? '#ff2a00' : (i % 2 === 0 ? '#ff8a24' : '#ffe85a');
          ctx.fillRect(fxX - sz * 0.5, fy - sz * 0.5, sz, sz * 1.15);
          if (i % 2 === 0) {
            ctx.fillStyle = '#fff9c4';
            ctx.fillRect(fxX - 2, fy - 3, 4, 4);
          }
        }
      } else if (type === 'water') {
        // 狂澜奔涌弧浪 + 飞沫水星
        ctx.fillStyle = 'rgba(28, 132, 248, 0.72)';
        ctx.fillRect(cx - 56, cy - 22 + Math.sin(p * 12) * 7, 112, Math.max(12, 46 * (1 - p * 0.25)));
        if (ctx.beginPath && ctx.quadraticCurveTo && ctx.stroke) {
          for (var wv = 0; wv < 3; wv++) {
            var wy = cy - 18 + wv * 14 + Math.cos(p * 11 + wv) * 6;
            ctx.strokeStyle = wv === 0 ? '#e6f9ff' : '#80d8ff';
            ctx.lineWidth = wv === 0 ? 4 : 3;
            ctx.beginPath();
            ctx.moveTo(cx - 58, wy + 6);
            ctx.quadraticCurveTo(cx - 16, wy - 18, cx + 10, wy + 4);
            ctx.quadraticCurveTo(cx + 34, wy - 12, cx + 60, wy + 2);
            ctx.stroke();
          }
        }
        for (var wd = 0; wd < 10; wd++) {
          var wdx = cx + (wd - 4.5) * 14;
          var wdy = cy - 10 - Math.sin(p * Math.PI) * (18 + (wd % 3) * 12);
          ctx.fillStyle = wd % 2 === 0 ? '#ffffff' : '#9fe3ff';
          ctx.fillRect(wdx, wdy, 4, 4);
        }
      } else if (type === 'rock') {
        // 落石破空 + 崩溅碎砾与扬尘
        var rocks = [[-36, -68, 26], [4, -84, 30], [-12, -52, 22]];
        for (var rk = 0; rk < rocks.length; rk++) {
          var rx = cx + rocks[rk][0];
          var ry = cy + rocks[rk][1] + Math.min(1, p * 1.2) * 74;
          var rs = rocks[rk][2];
          ctx.fillStyle = 'rgba(180, 162, 132, 0.25)';
          ctx.fillRect(rx + 2, ry - 20, rs - 4, 22);
          ctx.fillStyle = '#4a423a';
          ctx.fillRect(rx, ry, rs, rs);
          ctx.fillStyle = '#8e8274';
          ctx.fillRect(rx + 2, ry + 2, rs - 6, rs - 6);
          ctx.fillStyle = '#e0d8cc';
          ctx.fillRect(rx + 4, ry + 4, 7, 5);
        }
        if (p > 0.35) {
          var dp = (p - 0.35) / 0.65;
          for (var pb = 0; pb < 8; pb++) {
            var pa = (pb / 8) * Math.PI * 2;
            ctx.fillStyle = pb % 2 === 0 ? '#b8a892' : '#6f655a';
            ctx.fillRect(cx + Math.cos(pa) * dp * 46, cy + 12 + Math.sin(pa) * dp * 18, 6, 5);
          }
        }
      } else if (type === 'thrust') {
        // 锐利长枪穿刺流光 + 冲击气环
        var dir = fx.dir || 1;
        var len = 76 + p * 54;
        var startX = cx - dir * (len * 0.65);
        var tipX = cx + dir * (len * 0.35);
        ctx.strokeStyle = 'rgba(110, 214, 255, 0.65)';
        ctx.lineWidth = Math.max(2, 14 * (1 - p * 0.5));
        ctx.beginPath();
        ctx.moveTo(startX, cy);
        ctx.lineTo(tipX, cy);
        ctx.stroke();

        ctx.strokeStyle = '#ffd85a';
        ctx.lineWidth = Math.max(1.5, 7 * (1 - p * 0.45));
        ctx.beginPath();
        ctx.moveTo(startX + dir * 12, cy);
        ctx.lineTo(tipX + dir * 4, cy);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(startX + dir * 24, cy);
        ctx.lineTo(tipX + dir * 10, cy);
        ctx.stroke();

        // 刺击点扩散气环
        if (ctx.ellipse && ctx.beginPath) {
          ctx.strokeStyle = 'rgba(255, 244, 196, ' + (1 - p).toFixed(3) + ')';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(cx + dir * 12, cy, 6 + p * 12, 12 + p * 30, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (var ts = 0; ts < 6; ts++) {
          var sx = tipX + dir * (p * (14 + ts * 8));
          var sy = cy + (ts - 2.5) * (6 + p * 10);
          ctx.fillStyle = ts % 2 === 0 ? '#ffffff' : '#ffe278';
          ctx.fillRect(sx, sy, 6, 2);
        }
      } else if (type === 'guard') {
        // 铁壁盾挡古金光环与护纹
        var rOut = 20 + p * 34;
        var rIn = 12 + p * 18;
        ctx.strokeStyle = 'rgba(255, 212, 92, ' + (1 - p * 0.45).toFixed(3) + ')';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fff5c4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
        ctx.stroke();

        for (var gq = 0; gq < 4; gq++) {
          var ga = gq * (Math.PI / 2) + p * 0.6;
          ctx.fillStyle = '#ffe88a';
          ctx.fillRect(cx + Math.cos(ga) * rOut - 3, cy + Math.sin(ga) * rOut - 3, 6, 6);
        }
        this.drawText(ctx, '格挡', cx, cy - 36 - p * 10, '#ffe88a', 14, 'center', true);
      } else if (type === 'armorBreak') {
        // 破甲碎裂：赤金爆闪 + 飞溅甲片棱 shard
        var flashR = Math.max(4, Math.round((1 - p) * 28));
        ctx.fillStyle = 'rgba(255, 96, 56, ' + (0.65 * (1 - p)).toFixed(3) + ')';
        ctx.beginPath();ctx.arc(cx,cy,flashR,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle = '#ffd85a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 24 - p * 10, cy - 22 - p * 6);
        ctx.lineTo(cx - 2, cy);
        ctx.lineTo(cx + 22 + p * 12, cy - 16 - p * 8);
        ctx.moveTo(cx - 2, cy);
        ctx.lineTo(cx + 18 + p * 10, cy + 24 + p * 8);
        ctx.moveTo(cx - 2, cy);
        ctx.lineTo(cx - 22 - p * 12, cy + 16 + p * 6);
        ctx.stroke();

        var shards = [
          [-1, -1.1, '#ff7b4a', 10],
          [1.2, -0.7, '#ffd85a', 12],
          [0.9, 1.1, '#e6eefc', 9],
          [-1.1, 0.8, '#ff5a36', 11],
          [0.1, -1.3, '#fff3b0', 8],
          [-0.2, 1.3, '#cbd5e1', 8],
        ];
        for (var si = 0; si < shards.length; si++) {
          var sd = shards[si];
          var shx = cx + sd[0] * (12 + p * 44);
          var shy = cy + sd[1] * (10 + p * 36) + p * p * 16;
          ctx.fillStyle = sd[2];
          if (ctx.beginPath && ctx.moveTo && ctx.lineTo && ctx.closePath) {
            ctx.beginPath();
            ctx.moveTo(shx, shy - sd[3] * 0.6);
            ctx.lineTo(shx + sd[3] * 0.7, shy + sd[3] * 0.3);
            ctx.lineTo(shx - sd[3] * 0.5, shy + sd[3] * 0.5);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(shx - 4, shy - 4, 8, 8);
          }
        }
      } else if (type === 'synergy') {
        // 羁绊金链联携弧线（连接 x1,y1 -> x2,y2；缺省时优雅回退为围绕 cx,cy 的金弧）
        var x1 = (typeof fx.x1 === 'number') ? fx.x1 : (cx - 64);
        var y1 = (typeof fx.y1 === 'number') ? fx.y1 : (cy + 14);
        var x2 = (typeof fx.x2 === 'number') ? fx.x2 : (cx + 64);
        var y2 = (typeof fx.y2 === 'number') ? fx.y2 : (cy - 14);
        var midX = (x1 + x2) * 0.5;
        var midY = (y1 + y2) * 0.5 - 46 - Math.sin(p * Math.PI) * 18;
        var linkCol = fx.color || '#ffd85a';

        if (ctx.beginPath && ctx.quadraticCurveTo && ctx.stroke) {
          ctx.strokeStyle = 'rgba(255, 200, 64, 0.36)';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(midX, midY, x2, y2);
          ctx.stroke();

          ctx.strokeStyle = linkCol;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(midX, midY, x2, y2);
          ctx.stroke();

          ctx.strokeStyle = '#fff9d6';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(midX, midY, x2, y2);
          ctx.stroke();
        }
        // 沿弧飞驰的流光金珠
        for (var bd = 0; bd < 3; bd++) {
          var u = (p + bd * 0.24) % 1;
          var inv = 1 - u;
          var bx = inv * inv * x1 + 2 * inv * u * midX + u * u * x2;
          var by = inv * inv * y1 + 2 * inv * u * midY + u * u * y2;
          ctx.fillStyle = '#fffef0';
          ctx.fillRect(bx - 4, by - 4, 8, 8);
          ctx.fillStyle = linkCol;
          ctx.fillRect(bx - 6, by - 2, 12, 4);
          ctx.fillRect(bx - 2, by - 6, 4, 12);
        }
        // 起止星芒锚点
        var endPts = [[x1, y1], [x2, y2]];
        for (var ep = 0; ep < endPts.length; ep++) {
          var ex = endPts[ep][0];
          var ey = endPts[ep][1];
          ctx.strokeStyle = linkCol;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ex, ey, 10 + Math.sin(p * Math.PI) * 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ex - 3, ey - 3, 6, 6);
        }
      } else if (type === 'heal') {
        ctx.strokeStyle = '#5A8F7B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 16 + p * 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#E6DEC8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 8 + p * 22, 0, Math.PI * 2);
        ctx.stroke();
        for (var h = 0; h < 4; h++) {
          var hx = cx + (h % 2 === 0 ? -22 : 22) * (0.6 + p * 0.5);
          var hy = cy - 10 - h * 8 - p * 24;
          ctx.fillStyle = h % 2 === 0 ? '#5A8F7B' : '#E6DEC8';
          ctx.fillRect(hx - 2, hy - 6, 4, 12);
          ctx.fillRect(hx - 6, hy - 2, 12, 4);
        }
      } else if (type === 'mind') {
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 2;
        for (var r2 = 0; r2 < 4; r2++) {
          ctx.beginPath();
          ctx.arc(cx, cy - 16, 8 + p * 20 + r2 * 8, p * 5 + r2, p * 5 + r2 + Math.PI * 1.3);
          ctx.stroke();
        }
        this.drawText(ctx, '?', cx, cy - 28 - p * 12, '#C8A252', 18, 'center', true);
      } else if (type === 'dark') {
        ctx.fillStyle = 'rgba(54, 38, 62, 0.58)';
        ctx.fillRect(cx - 34, cy - 34, 68, 68);
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 30, cy - 30);
        ctx.lineTo(cx + 30, cy + 30);
        ctx.moveTo(cx + 30, cy - 30);
        ctx.lineTo(cx - 30, cy + 30);
        ctx.stroke();
        ctx.strokeStyle = '#E6DEC8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 22 * (1 - p * 0.3), cy - 22 * (1 - p * 0.3), 44 * (1 - p * 0.3), 44 * (1 - p * 0.3));
      } else if (type === 'shield') {
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cx - 36 - p * 5, cy - 36 - p * 5, 72 + p * 10, 72 + p * 10);
        ctx.strokeStyle = '#E6DEC8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 24, cy - 24, 48, 48);
      } else {
        // 'slash' / 'phys' / 默认：弯月流光双弧刀斩 + 交叉爆闪星火
        var sSweep = -0.9 + p * 0.5;
        if (ctx.beginPath && ctx.arc && ctx.stroke) {
          // 外层琥珀刀弧光晕
          ctx.strokeStyle = 'rgba(255, 146, 43, 0.68)';
          ctx.lineWidth = 11 * (1 - p * 0.35);
          ctx.beginPath();
          ctx.arc(cx - 10, cy + 12, 46, sSweep - 1.1, sSweep + 0.85);
          ctx.stroke();
          // 中层耀金刀弧
          ctx.strokeStyle = '#fff0a8';
          ctx.lineWidth = 5.5 * (1 - p * 0.3);
          ctx.beginPath();
          ctx.arc(cx - 10, cy + 12, 46, sSweep - 1.0, sSweep + 0.9);
          ctx.stroke();
          // 内层纯白刃光
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx - 8, cy + 10, 48, sSweep - 0.85, sSweep + 0.85);
          ctx.stroke();
          // 副弧交叉斩击
          ctx.strokeStyle = '#ffd85a';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx + 12, cy - 8, 38, 1.4 - p * 0.4, 3.0 - p * 0.2);
          ctx.stroke();
        }
        // 中心十字爆闪
        var burst = Math.max(4, Math.round((1 - p) * 14));
        ctx.fillStyle = '#fffef0';
        ctx.fillRect(cx - Math.floor(burst / 2), cy - Math.floor(burst / 2), burst, burst);
        ctx.fillRect(cx - burst, cy - 1, burst * 2, 2);
        ctx.fillRect(cx - 1, cy - burst, 2, burst * 2);
        // 飞溅星火
        var spread = p * 32;
        var sparks = [
          [-1, -1, '#ffd85a', 6],
          [1, -0.8, '#ffffff', 4],
          [-0.8, 1, '#ff9234', 5],
          [1.1, 0.9, '#ffd85a', 6],
          [0.2, -1.3, '#fff5b0', 4],
          [-1.3, 0.1, '#ffaa3b', 4],
        ];
        for (var sp = 0; sp < sparks.length; sp++) {
          var sk = sparks[sp];
          var sx = Math.round(cx + sk[0] * (12 + spread));
          var sy = Math.round(cy + sk[1] * (10 + spread));
          ctx.fillStyle = sk[2];
          ctx.fillRect(sx, sy, sk[3], sk[3]);
        }
      }
      ctx.restore();
    },

    drawTreasure: function (ctx, px, py, treasure, opened, time, distToPlayer) {
      ctx.save();
      if (treasure && treasure.hidden) {
        if (!opened) {
          if (typeof distToPlayer === 'number' && distToPlayer > 3) {
            ctx.restore();
            return;
          }
          // P3-2 · 隐藏要素弱提示：每 1.2s 闪烁 1 帧暗金像素星点
          if ((time % 1200) < 180) {
            var cx = px + Math.floor(T / 2);
            var cy = py + Math.floor(T / 2);
            ctx.fillStyle = '#C8A252';
            ctx.fillRect(cx - 2, cy, 5, 1);
            ctx.fillRect(cx, cy - 2, 1, 5);
            ctx.fillStyle = '#E6DEC8';
            ctx.fillRect(cx, cy, 1, 1);
          }
        }
        ctx.restore();
        return;
      }
      if (TSG.Sprites) {
        TSG.Sprites.drawTile(ctx, opened ? 'chestOpen' : 'chestClosed', px, py, 2);
        ctx.fillStyle=opened?'#312a25':'#ffe19a';
        ctx.fillRect(px+7,py+14,18,opened?5:2);
        if(!opened){ctx.fillStyle='#fff1b2';ctx.fillRect(px+14,py+14,4,6)}
      }
      ctx.restore();
    },

    drawPortrait: function (ctx, x, y, size, general, opts) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      var resolvedGen = (TSG.Assets && typeof TSG.Assets.resolveSpeaker === 'function')
        ? TSG.Assets.resolveSpeaker(general)
        : null;
      var g = resolvedGen || ((typeof general === 'string')
        ? { id: (TSG.Assets && TSG.Assets.resolveAssetId) ? TSG.Assets.resolveAssetId(general) : general, color: '#3fb950', accent: '#ffd85a' }
        : (general || { id: 'default', color: '#3fb950', accent: '#ffd85a' }));
      var portraitId = g.id && TSG.Assets && TSG.Assets.resolveAssetId ? TSG.Assets.resolveAssetId(g.id) : g.id;
      var o = opts || {};
      var fMeta = (TSG.FACTION_META && TSG.FACTION_META[g.faction]) || { color: '#3fb950' };
      var px = Math.round(x);
      var py = Math.round(y);
      var sz = Math.round(size);

      // Task 13.3 · 单层 FC 方框（无外阴影/三重嵌套框/四角铆钉）
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(px, py, sz, sz);
      ctx.strokeStyle = '#C8A252';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, Math.max(0, sz - 2), Math.max(0, sz - 2));

      var inner = Math.max(8, sz - 4);
      var ix = px + 2;
      var iy = py + 2;
      var drewHD = false;
      if (!o.pixelOnly && !o.forceVariant && portraitId && TSG.Assets && typeof TSG.Assets.drawHDPortrait === 'function') {
        drewHD = TSG.Assets.drawHDPortrait(ctx, portraitId, ix, iy, inner, inner, {
          clip: true,
          radius: 0,
          breath: o.breath !== undefined ? o.breath : 0,
          breathAmp: o.breathAmp !== undefined ? o.breathAmp : 0,
          shakeX: o.shakeX || 0,
          flipX: !!o.flipX,
        });
        ctx.imageSmoothingEnabled = false;
      }
      var drewVariant = false;
      if (!drewHD && !o.pixelOnly && TSG.PortraitVariants && typeof TSG.PortraitVariants.drawVariantPortrait === 'function') {
        var rcMatch = (TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function' && portraitId)
          ? TSG.RosterCatalog.getById(portraitId)
          : null;
        // Task 18.1 · 缺高清实图时统一走 PortraitVariants 原型微调（含 L1/L2 敌将如程远志），杜绝退回旧 demo 24×24 头像
        var variantEntry = rcMatch ? Object.assign({}, rcMatch, { faction: g.faction || rcMatch.faction, id: g.id || rcMatch.id, name: g.name || rcMatch.name }) : g;
        drewVariant = TSG.PortraitVariants.drawVariantPortrait(ctx, variantEntry, ix, iy, inner, inner, o);
        ctx.imageSmoothingEnabled = false;
      }
      if (!drewHD && !drewVariant && TSG.Sprites && typeof TSG.Sprites.drawPortrait === 'function') {
        TSG.Sprites.drawPortrait(ctx, g, ix, iy, inner / 24, { pixelOnly: true });
      }
      // 情绪差分与暮年年龄态低开销视觉微调（#27）
      var mood = o.mood || '';
      var ageStage = o.ageStage || '';
      if (!ageStage && portraitId && TSG.OfficerAge && typeof TSG.OfficerAge.getAge === 'function' && TSG.Game && TSG.Game.state) {
        var curAge = TSG.OfficerAge.getAge(portraitId, TSG.Game.state);
        if (typeof curAge === 'number' && curAge >= 55) ageStage = 'elder';
      }
      var hasRealOldPortrait = !!(portraitId && TSG.Assets && typeof TSG.Assets.hasAgePortraitVariant === 'function' && TSG.Assets.hasAgePortraitVariant(portraitId, 'old'));
      if (ageStage === 'elder' && !hasRealOldPortrait) {
        ctx.fillStyle = 'rgba(218, 214, 206, 0.14)';
        ctx.fillRect(ix, iy, inner, Math.round(inner * 0.34));
      }
      if (mood === 'anger' || mood === 'injured') {
        ctx.fillStyle = mood === 'anger' ? 'rgba(184, 59, 42, 0.18)' : 'rgba(140, 24, 24, 0.24)';
        ctx.fillRect(ix, iy, inner, inner);
        ctx.strokeStyle = '#C84B31';
        ctx.lineWidth = 2;
        ctx.strokeRect(ix + 1, iy + 1, inner - 2, inner - 2);
      } else if (mood === 'grief') {
        ctx.fillStyle = 'rgba(30, 42, 58, 0.24)';
        ctx.fillRect(ix, iy, inner, inner);
      } else if (mood === 'joy') {
        ctx.fillStyle = 'rgba(244, 208, 112, 0.12)';
        ctx.fillRect(ix, iy, inner, inner);
      }
      ctx.restore();
    },

    drawFormationAura: function (ctx, x, y, formationId, time) {
      ctx.save();
      var pulse = 0.28 + 0.16 * Math.sin(time / 240);
      if (formationId === 'bagua') {
        ctx.strokeStyle = 'rgba(110, 210, 255, ' + pulse + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 134, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(x - 90, y - 90, 180, 180);
      } else if (formationId === 'fengshi') {
        ctx.strokeStyle = 'rgba(255, 200, 80, ' + pulse + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 50, y - 140);
        ctx.lineTo(x + 74, y);
        ctx.lineTo(x - 50, y + 140);
        ctx.stroke();
      } else if (formationId === 'heyi') {
        ctx.strokeStyle = 'rgba(110, 240, 140, ' + pulse + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x - 10, y, 128, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      } else if (formationId === 'yulin') {
        ctx.strokeStyle = 'rgba(255, 110, 90, ' + pulse + ')';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 42, y - 135, 92, 270);
      }
      ctx.restore();
    },

    // Task 18.10 / P2-4 · 右上角局部战区小地图（64x40 视野 + 超屏目标边缘方向标）
    drawLocalTaskMinimap: function (ctx, x, y, w, h, state, time = Date.now()) {
      if (!ctx || !state) return false;
      var rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
      var mapW = (TSG.MAP_WIDTH || 64);
      var mapH = (TSG.MAP_HEIGHT || 44);
      var winW = Math.min(mapW, 64), winH = Math.min(mapH, 40);
      var px = typeof state.playerX === 'number' ? state.playerX : 10;
      var py = typeof state.playerY === 'number' ? state.playerY : 10;
      var x0 = Math.max(0, Math.min(mapW - winW, Math.round(px - winW / 2)));
      var y0 = Math.max(0, Math.min(mapH - winH, Math.round(py - winH / 2)));
      var headH = 18;
      var innerX = rx + 6, innerY = ry + headH, innerW = rw - 12, innerH = rh - headH - 6;
      var cw = innerW / winW, chH = innerH / winH;

      ctx.save();
      ctx.fillStyle = 'rgba(14, 13, 12, 0.88)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
      this.drawGoldFrame(ctx,rx,ry,rw,rh);
      this.drawText(ctx, '坐标 '+px+','+py, rx + rw / 2, ry + 5, '#E4C57E', 12, 'center', true);

      for (var dy = 0; dy < winH; dy++) {
        for (var dx = 0; dx < winW; dx++) {
          var t=TSG.worldTile?.(x0+dx,y0+dy,state)??TSG.getTile?.(x0+dx,y0+dy)??'.';
          if (t === '~') ctx.fillStyle = '#22303B';
          else if (t === '^') ctx.fillStyle = '#2F2C27';
          else if (t === '=') ctx.fillStyle = '#5A5242';
          else if (t === 'T') ctx.fillStyle = '#1D2920';
          else ctx.fillStyle = '#151814';
          ctx.fillRect(Math.floor(innerX + dx * cw), Math.floor(innerY + dy * chH), Math.ceil(cw), Math.ceil(chH));
        }
      }

      const pulse = state.journey?.still ? 1 : .5 + .5*Math.sin(time/290);
      const mapX = x => innerX + (x-x0+.5)*cw;
      const mapY = y => innerY + (y-y0+.5)*chH;
      const ux = mapX(px), uy = mapY(py);
      let offscreenLabel = '';
      const mark = (point, pin) => {
        const dx = mapX(point.x)-ux, dy = mapY(point.y)-uy;
        const color = pin ? '#FF98D9' : '#FF795C';
        // 沿玩家到目标的射线找边界，避免远处目标全部挤到角落。
        const edgeX = innerX + (dx>0 ? innerW : 0);
        const edgeY = innerY + (dy>0 ? innerH : 0);
        const scale = Math.min(dx ? (edgeX-ux)/dx : Infinity, dy ? (edgeY-uy)/dy : Infinity);
        const x = Math.round(ux+dx*Math.min(1,scale));
        const y = Math.round(uy+dy*Math.min(1,scale));
        if (scale < 1) {
          const angle = Math.atan2(dy,dx);
          const a = Math.cos(angle), b = Math.sin(angle);
          ctx.fillStyle = color;
          ctx.globalAlpha = .65 + pulse*.35;
          for (let i=0;i<=4;i++) {
            for (const side of [-1,1]) {
              ctx.fillRect(Math.round(x-a*i*1.5-side*b*i)-1,Math.round(y-b*i*1.5+side*a*i)-1,2,2);
            }
          }
          ctx.globalAlpha = 1;
          if (!pin && !offscreenLabel) {
            const dir = (Math.abs(dx)>Math.abs(dy)*.4 ? (dx<0?'西':'东') : '') +
              (Math.abs(dy)>Math.abs(dx)*.4 ? (dy<0?'北':'南') : '');
            offscreenLabel = '→'+dir+' '+point.name;
          }
        }
        if (pin || scale >= 1) {
          const fx = Math.min(innerX+innerW-8,x), fy = Math.max(innerY+8,y);
          ctx.fillStyle = '#E6DEC8';
          ctx.fillRect(fx,fy-8,1,9);
          ctx.fillStyle = color;
          ctx.fillRect(fx+1,fy-8,6,4);
          ctx.fillRect(fx+1,fy-4,3,1);
        }
      };
      for (const tid of TSG.getFieldTargets(state)) {
        if (TSG.TOWNS[tid]) mark(TSG.TOWNS[tid],false);
      }
      if (offscreenLabel) {
        ctx.fillStyle = 'rgba(14,13,12,.9)';
        ctx.fillRect(rx+6,ry+rh,rw-12,18);
        this.drawText(ctx,offscreenLabel,rx+rw/2,ry+rh+3,'#FFDF9E',12,'center',true,rw-20);
      }
      const radius = 3 + Math.round(2*pulse);
      ctx.strokeStyle = '#C8A252';
      ctx.strokeRect(Math.round(ux)-radius+.5,Math.round(uy)-radius+.5,radius*2,radius*2);
      ctx.fillStyle = pulse>.5 ? '#FFF3B0' : '#E5B447';
      ctx.fillRect(Math.round(ux)-2,Math.round(uy)-2,5,5);
      ctx.restore();
      return true;
    },

    drawStrategicMap: function (ctx, x, y, w, h, state) {
      this.drawBox(ctx, x, y, w, h);
      var pad = 22;
      var innerX = x + pad;
      var innerY = y + 46;
      var innerW = w - pad * 2;
      var innerH = h - 98;
      var cw = innerW / TSG.MAP_WIDTH;
      var ch = innerH / TSG.MAP_HEIGHT;
      var blink = Math.floor(Date.now() / 260) % 2 === 0;
      var chapter = TSG.CHAPTERS[state.chapterIdx || 0] || TSG.CHAPTERS[0];
      var targets = chapter ? chapter.targets : [];

      var stratBase = getMinimapTerrainCanvas(TSG.MAP_WIDTH, TSG.MAP_HEIGHT);
      if (stratBase && ctx.drawImage) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(stratBase, innerX, innerY, innerW, innerH);
      } else {
        var step = Math.max(1, Math.floor(TSG.MAP_WIDTH / 140));
        for (var my = 0; my < TSG.MAP_HEIGHT; my += step) {
          for (var mx = 0; mx < TSG.MAP_WIDTH; mx += step) {
            var tile = TSG.getTile(mx, my);
            ctx.fillStyle = getMinimapTerrainColor(tile, mx, my);
            ctx.fillRect(innerX + mx * cw, innerY + my * ch, Math.ceil(cw * step), Math.ceil(ch * step));
          }
        }
      }

      // P3-2 · 势力版图动态着色（蜀暗红金 / 魏深靛青 / 吴墨绿）
      var stratTerr = getTerritoryOverlayCanvas(TSG.MAP_WIDTH, TSG.MAP_HEIGHT, state);
      if (stratTerr && ctx.drawImage) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(stratTerr, innerX, innerY, innerW, innerH);
      }

      var stratTownLabels = [];
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        var t = TSG.TOWNS[tid];
        var owner = state.townOwners[tid] || t.defaultOwner;
        var bPalS = FACTION_BANNER_PAL[owner] || FACTION_BANNER_PAL.qun;
        var tx = innerX + t.x * cw;
        var ty = innerY + t.y * ch;
        var isTarget = targets.indexOf(tid) >= 0 && owner !== state.factionId;

        if (isTarget && blink) {
          ctx.strokeStyle = '#C8A252';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx - 8, ty - 8, 18, 18);
        }
        ctx.fillStyle = '#0E0D0C';
        ctx.fillRect(tx - 5, ty - 5, 12, 12);
        ctx.fillStyle = bPalS.flag;
        ctx.fillRect(tx - 4, ty - 4, 10, 10);
        stratTownLabels.push({ name: t.name, tx: tx, ty: ty, isTarget: isTarget });
      });

      stratTownLabels.forEach(function (lbl) {
        var estW = 0;
        for (var ci = 0; ci < lbl.name.length; ci++) {
          estW += lbl.name.charCodeAt(ci) > 127 ? 12 : 7;
        }
        var alignRight = (lbl.tx + 8 + estW) > (innerX + innerW - 4);
        var lx = alignRight ? (lbl.tx - 8) : (lbl.tx + 8);
        TSG.Renderer.drawText(ctx, lbl.name, lx, lbl.ty - 7, lbl.isTarget ? '#C8A252' : '#E6DEC8', 11, alignRight ? 'right' : 'left', lbl.isTarget);
      });

      if (blink) {
        var px = innerX + state.playerX * cw;
        var py = innerY + state.playerY * ch;
        ctx.strokeStyle = '#62ff96';
        ctx.lineWidth = 2;
        ctx.strokeRect(px - 6, py - 6, 14, 14);
      }

      this.drawText(ctx, '天下大势图（按 X / ESC 返回）', x + w / 2, y + 14, C.gold, 18, 'center', true);
      var ownedCount = Object.keys(state.townOwners).filter(function (k) {
        return TSG.TOWNS[k] && state.townOwners[k] === state.factionId;
      }).length;
      var targetNames = targets.filter(function (tid) {
        return state.townOwners[tid] !== state.factionId;
      }).map(function (tid) {
        var t = TSG.TOWNS[tid];
        return t.name + '(Lv' + (t.recLv || 1) + ')';
      }).join('、') || '已达成';
      this.drawText(
        ctx,
        '第' + chapter.num + '章·' + chapter.year + '「' + chapter.title + '」   目标: ' + targetNames + '   金: ' + state.gold,
        x + w / 2,
        y + h - 42,
        '#E6DEC8',
        14,
        'center'
      );
      // 势力色块图例
      var lgY = y + h - 22;
      var lgItems = [['蜀', FACTION_BANNER_PAL.shu.flag], ['魏', FACTION_BANNER_PAL.wei.flag], ['吴', FACTION_BANNER_PAL.wu.flag], ['晋', FACTION_BANNER_PAL.jin.flag], ['群', FACTION_BANNER_PAL.qun.flag]];
      var lgX = x + w / 2 - 125;
      for (var li = 0; li < lgItems.length; li++) {
        ctx.fillStyle = lgItems[li][1];
        ctx.fillRect(lgX, lgY + 1, 10, 10);
        this.drawText(ctx, lgItems[li][0], lgX + 14, lgY, '#A89F8D', 11, 'left', false);
        lgX += 52;
      }
    },

    drawMinimap: function (ctx, x, y, w, h, state) {
      if (!ctx || !state) return;
      var CW = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var CH = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var mapW = TSG.MAP_WIDTH || 140;
      var mapH = TSG.MAP_HEIGHT || 100;
      if (mapW <= 0 || mapH <= 0) return;

      // 边界判断：确保小地图完整留在画布内且不小于最小可读尺寸
      var bw = Math.min(CW, Math.max(88, Math.round(w || 168)));
      var bh = Math.min(CH, Math.max(68, Math.round(h || 120)));
      var bx = Math.max(0, Math.min(CW - bw, Math.round(x || 0)));
      var by = Math.max(0, Math.min(CH - bh, Math.round(y || 0)));

      var padX = 6;
      var padTop = 6;
      var padBottom = 18;
      var innerX = bx + padX;
      var innerY = by + padTop;
      var innerW = Math.max(1, bw - padX * 2);
      var innerH = Math.max(1, bh - padTop - padBottom);
      var cw = innerW / mapW;
      var ch = innerH / mapH;

      var now = Date.now();
      var blinkFast = Math.floor(now / 260) % 2 === 0;
      var pulsePhase = Math.floor(now / 320) % 3;
      var chapters = TSG.CHAPTERS || [];
      var chapter = chapters[state.chapterIdx || 0] || chapters[0] || { targets: [] };
      var targets = chapter.targets || [];
      var townOwners = state.townOwners || {};
      var clearedDungeons = state.clearedDungeons || {};

      ctx.save();

      // 半透明深蓝黑边框底板（不死板遮挡主画面）
      ctx.fillStyle = 'rgba(7, 11, 24, 0.78)';
      ctx.fillRect(bx, by, bw, bh);
      // 顶部微高光横条
      ctx.fillStyle = 'rgba(138, 152, 216, 0.12)';
      ctx.fillRect(bx + 2, by + 2, bw - 4, 8);
      // 外框与内细框
      ctx.strokeStyle = 'rgba(218, 226, 255, 0.80)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      ctx.strokeStyle = 'rgba(112, 130, 198, 0.52)';
      ctx.strokeRect(bx + 2.5, by + 2.5, bw - 5, bh - 5);
      // 四角金色像素铆钉
      ctx.fillStyle = 'rgba(255, 216, 90, 0.90)';
      ctx.fillRect(bx + 1, by + 1, 2, 2);
      ctx.fillRect(bx + bw - 3, by + 1, 2, 2);
      ctx.fillRect(bx + 1, by + bh - 3, 2, 2);
      ctx.fillRect(bx + bw - 3, by + bh - 3, 2, 2);

      // 裁切地形与标记至内框区域，严防溢出画布或边框
      ctx.save();
      if (ctx.beginPath && ctx.rect && ctx.clip) {
        ctx.beginPath();
        ctx.rect(innerX, innerY, innerW, innerH);
        ctx.clip();
      }

      // 140x100 大地图微缩地形（浏览器端走离屏缓存单次 blit，无 DOM 时回退逐格绘制）
      var cached = getMinimapTerrainCanvas(mapW, mapH);
      if (cached && ctx.drawImage) {
        var prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cached, innerX, innerY, innerW, innerH);
        if (prevSmooth !== undefined) ctx.imageSmoothingEnabled = prevSmooth;
      } else {
        var tileW = Math.ceil(cw);
        var tileH = Math.ceil(ch);
        for (var my = 0; my < mapH; my++) {
          for (var mx = 0; mx < mapW; mx++) {
            var tile = TSG.getTile ? TSG.getTile(mx, my) : '.';
            ctx.fillStyle = getMinimapTerrainColor(tile, mx, my);
            ctx.fillRect(
              Math.floor(innerX + mx * cw),
              Math.floor(innerY + my * ch),
              tileW,
              tileH
            );
          }
        }
      }

      // P3-2 · 微缩地图势力版图动态着色（随 state.townOwners 实时更新）
      var miniTerr = getTerritoryOverlayCanvas(mapW, mapH, state);
      if (miniTerr && ctx.drawImage) {
        var prevSmoothT = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(miniTerr, innerX, innerY, innerW, innerH);
        if (prevSmoothT !== undefined) ctx.imageSmoothingEnabled = prevSmoothT;
      }

      // 7 座迷宫洞口：脉冲紫点（未通关高对比脉冲，已通关低调暗紫）
      var dungeons = TSG.DUNGEONS || {};
      var dKeys = Object.keys(dungeons);
      for (var di = 0; di < dKeys.length; di++) {
        var dg = dungeons[dKeys[di]];
        if (!dg || dg.worldX == null || dg.worldY == null) continue;
        var dx = Math.round(innerX + Math.max(0, Math.min(mapW - 1, dg.worldX)) * cw);
        var dy = Math.round(innerY + Math.max(0, Math.min(mapH - 1, dg.worldY)) * ch);
        var isCleared = !!clearedDungeons[dg.id];
        if (!isCleared) {
          var ringCol = pulsePhase === 0
            ? 'rgba(220, 140, 255, 0.85)'
            : (pulsePhase === 1 ? 'rgba(186, 98, 255, 0.55)' : 'rgba(255, 210, 120, 0.65)');
          ctx.fillStyle = ringCol;
          var hr = pulsePhase === 1 ? 3 : 2;
          ctx.fillRect(dx - hr, dy - hr, hr * 2 + 1, hr * 2 + 1);
          ctx.fillStyle = '#180c24';
          ctx.fillRect(dx - 2, dy - 2, 4, 4);
          ctx.fillStyle = pulsePhase === 0 ? '#f0c4ff' : '#c678ff';
          ctx.fillRect(dx - 1, dy - 1, 2, 2);
        } else {
          ctx.fillStyle = 'rgba(20, 12, 28, 0.85)';
          ctx.fillRect(dx - 2, dy - 2, 4, 4);
          ctx.fillStyle = '#7e5ba3';
          ctx.fillRect(dx - 1, dy - 1, 2, 2);
        }
      }

      // 24 座城镇/关隘/村落：按归属染色 + 当前章节目标城池闪烁金色外圈
      var towns = TSG.TOWNS || {};
      var tKeys = Object.keys(towns);
      var targetCoords = [];
      for (var ti = 0; ti < tKeys.length; ti++) {
        var tid = tKeys[ti];
        var t = towns[tid];
        if (!t || t.x == null || t.y == null) continue;
        var owner = townOwners[tid] || t.defaultOwner;
        var bPalM = FACTION_BANNER_PAL[owner] || FACTION_BANNER_PAL.qun;
        var tx = Math.round(innerX + Math.max(0, Math.min(mapW - 1, t.x)) * cw);
        var ty = Math.round(innerY + Math.max(0, Math.min(mapH - 1, t.y)) * ch);
        var isVillage = t.type === 'village';
        var isTarget = targets.indexOf(tid) >= 0 && owner !== state.factionId;

        if (isVillage) {
          ctx.fillStyle = '#0E0D0C';
          ctx.fillRect(tx - 2, ty - 2, 5, 5);
          ctx.fillStyle = bPalM.flag;
          ctx.fillRect(tx - 1, ty - 1, 3, 3);
        } else {
          ctx.fillStyle = '#0E0D0C';
          ctx.fillRect(tx - 3, ty - 3, 6, 6);
          ctx.fillStyle = bPalM.flag;
          ctx.fillRect(tx - 2, ty - 2, 4, 4);
        }

        if (isTarget) {
          targetCoords.push({ x: tx, y: ty });
        }
      }

      // 置顶绘制未攻克目标城池的闪烁金色外圈，确保不被相邻节点遮盖
      for (var gi = 0; gi < targetCoords.length; gi++) {
        var tc = targetCoords[gi];
        var ox = blinkFast ? 5 : 4;
        var sz = blinkFast ? 10 : 8;
        ctx.strokeStyle = blinkFast ? '#ffe866' : 'rgba(255, 200, 64, 0.72)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tc.x - ox + 0.5, tc.y - ox + 0.5, sz, sz);
        if (blinkFast) {
          ctx.fillStyle = '#fff8c4';
          ctx.fillRect(tc.x - ox, tc.y - ox, 2, 2);
          ctx.fillRect(tc.x + ox - 1, tc.y - ox, 2, 2);
          ctx.fillRect(tc.x - ox, tc.y + ox - 1, 2, 2);
          ctx.fillRect(tc.x + ox - 1, tc.y + ox - 1, 2, 2);
        }
      }

      // 视口范围框（在 420x300 宏大九州上标注当前 30x20 视野）
      var vwTiles = (TSG.CONFIG && TSG.CONFIG.VIEW_COLS) || 30;
      var vhTiles = (TSG.CONFIG && TSG.CONFIG.VIEW_ROWS) || 20;
      var vxStart = Math.max(0, Math.min(mapW - vwTiles, (state.playerX || 0) - vwTiles / 2));
      var vyStart = Math.max(0, Math.min(mapH - vhTiles, (state.playerY || 0) - vhTiles / 2));
      ctx.strokeStyle = 'rgba(230, 222, 200, 0.72)';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(innerX + vxStart * cw) + 0.5, Math.round(innerY + vyStart * ch) + 0.5, Math.max(4, Math.round(vwTiles * cw)), Math.max(3, Math.round(vhTiles * ch)));

      // 玩家当前坐标：高亮闪烁十字 + 圆点标记
      var clampedPX = Math.max(0, Math.min(mapW - 1, state.playerX || 0));
      var clampedPY = Math.max(0, Math.min(mapH - 1, state.playerY || 0));
      var px = Math.round(innerX + clampedPX * cw);
      var py = Math.round(innerY + clampedPY * ch);

      // 黑色十字底影保证在任意地形上高辨识度
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(px - 5, py - 1, 10, 3);
      ctx.fillRect(px - 1, py - 5, 3, 10);

      var crossCol = blinkFast ? '#62ff96' : '#ffe866';
      ctx.fillStyle = crossCol;
      ctx.fillRect(px - 4, py, 8, 1);
      ctx.fillRect(px, py - 4, 1, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - 1, py - 1, 3, 3);
      if (blinkFast) {
        ctx.fillStyle = '#62ff96';
        ctx.fillRect(px, py, 1, 1);
      }

      ctx.restore();

      // 地图内框细线
      ctx.strokeStyle = 'rgba(92, 110, 168, 0.72)';
      ctx.lineWidth = 1;
      ctx.strokeRect(innerX - 0.5, innerY - 0.5, innerW + 1, innerH + 1);

      // 底边势力图例（蜀/魏/吴） + 紧凑提示 [Tab]小地图
      var footY = by + bh - 14;
      ctx.fillStyle = FACTION_BANNER_PAL.shu.flag;
      ctx.fillRect(bx + 8, footY + 3, 5, 5);
      this.drawText(ctx, '蜀', bx + 15, footY, '#E6DEC8', 9, 'left', false);
      ctx.fillStyle = FACTION_BANNER_PAL.wei.flag;
      ctx.fillRect(bx + 29, footY + 3, 5, 5);
      this.drawText(ctx, '魏', bx + 36, footY, '#E6DEC8', 9, 'left', false);
      ctx.fillStyle = FACTION_BANNER_PAL.wu.flag;
      ctx.fillRect(bx + 50, footY + 3, 5, 5);
      this.drawText(ctx, '吴', bx + 57, footY, '#E6DEC8', 9, 'left', false);
      var zObj = (TSG.getZoneAt && state.playerX != null && state.playerY != null) ? TSG.getZoneAt(state.playerX, state.playerY,state.chapterIdx) : null;
      var zLabel = zObj ? zObj.name : '';
      this.drawText(ctx, zLabel ? zLabel : '[Tab]图', bx + bw - 6, footY, '#C8A252', 9, 'right', false);

      ctx.restore();
    },

    drawClash: function(ctx,left,right,time,still) {
      ctx.save();
      const shift=still?0:Math.round(time*270)%86;
      for(let i=0;i<27;i++){
        const x=272-i*2;
        ctx.fillStyle=i===0||i===26?'#d4ae5c':i<3||i>23?'#508977':'#0b1719f2';
        ctx.fillRect(x,151+i*2,468,2);
      }
      for(let i=0;i<6;i++){
        ctx.fillStyle=i%2?'#ffda8299':'#87cfbd88';
        const d=shift+i*37%80;
        ctx.fillRect(109+d,160+i*7,54,2);
        ctx.fillRect(797-d,160+i*7,54,2);
      }
      this.battleText(ctx,left,412,168,'#aff5d4',19,'right',true,135);
      this.battleText(ctx,right,548,168,'#ffad88',19,'left',true,135);
      ctx.fillStyle='#9d3024';ctx.fillRect(458,157,44,42);
      this.battleText(ctx,'战',480,163,'#ffdf8d',26,'center',true);
      ctx.restore();
    },

    drawCutInBanner: function (ctx, cutin) {
      if (!ctx || !cutin) return;
      var CW = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var CH = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var dur = (typeof cutin.duration === 'number' && cutin.duration > 0) ? cutin.duration : 1.4;
      var rawT = (typeof cutin.timer === 'number') ? cutin.timer : 0;
      var p = Math.max(0, Math.min(1, rawT / dur));

      // 三段式缓动：滑入(0~0.16) → 停留微移(0.16~0.80) → 滑出(0.80~1.0)
      var offsetX = 0;
      var fade = 1;
      if (p < 0.16) {
        var tIn = p / 0.16;
        var easeIn = 1 - Math.pow(1 - tIn, 3);
        offsetX = -(1 - easeIn) * (CW + 120);
        fade = Math.min(1, tIn * 1.4);
      } else if (p <= 0.80) {
        var tHold = (p - 0.16) / 0.64;
        offsetX = (tHold - 0.5) * 14;
        fade = 1;
      } else {
        var tOut = (p - 0.80) / 0.20;
        var easeOut = tOut * tOut * tOut;
        offsetX = easeOut * (CW + 120);
        fade = Math.max(0, 1 - tOut * 1.1);
      }

      if(cutin.still){offsetX=0;fade=1;rawT=0;p=.5}
      var fMeta = (TSG.FACTION_META && cutin.faction && TSG.FACTION_META[cutin.faction]) || null;
      var accent = cutin.color || (fMeta && fMeta.color) || C.gold || '#ffd85a';
      var gold = C.gold || '#ffd85a';
      var bandTop = Math.round(CH * 0.30);
      var bandH = 148;
      var skew = 34;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // 轻微暗幕压低背景干扰
      ctx.globalAlpha = 0.42 * fade;
      ctx.fillStyle = '#050712';
      ctx.fillRect(0, 0, CW, CH);

      ctx.globalAlpha = Math.max(0, Math.min(1, fade));

      // 斜切大带坐标（左低右高，凌厉切入感）
      var bx0 = Math.round(offsetX - 60);
      var bx1 = Math.round(offsetX + CW + 60);
      var drawPoly = function (pts, fillCol, strokeCol, lw) {
        if (ctx.beginPath && ctx.moveTo && ctx.lineTo && ctx.closePath) {
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
          if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
          if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = lw || 2; ctx.stroke(); }
        } else if (fillCol) {
          ctx.fillStyle = fillCol;
          ctx.fillRect(pts[0][0], Math.min(pts[0][1], pts[1][1]), pts[1][0] - pts[0][0], bandH);
        }
      };

      // 外层金色阴影斜边
      drawPoly([
        [bx0, bandTop + skew - 8],
        [bx1, bandTop - 8],
        [bx1, bandTop + bandH + 8],
        [bx0, bandTop + skew + bandH + 8],
      ], 'rgba(0,0,0,0.68)', null);

      // 主黑漆底带
      drawPoly([
        [bx0, bandTop + skew],
        [bx1, bandTop],
        [bx1, bandTop + bandH],
        [bx0, bandTop + skew + bandH],
      ], '#091c1c', null);

      // 上下阵营色与金色双轨切边
      drawPoly([
        [bx0, bandTop + skew - 4],
        [bx1, bandTop - 4],
        [bx1, bandTop + 4],
        [bx0, bandTop + skew + 4],
      ], accent, null);
      drawPoly([
        [bx0, bandTop + skew + 4],
        [bx1, bandTop + 4],
        [bx1, bandTop + 8],
        [bx0, bandTop + skew + 8],
      ], gold, null);
      drawPoly([
        [bx0, bandTop + skew + bandH - 8],
        [bx1, bandTop + bandH - 8],
        [bx1, bandTop + bandH - 4],
        [bx0, bandTop + skew + bandH - 4],
      ], gold, null);
      drawPoly([
        [bx0, bandTop + skew + bandH - 4],
        [bx1, bandTop + bandH - 4],
        [bx1, bandTop + bandH + 4],
        [bx0, bandTop + skew + bandH + 4],
      ], accent, null);

      // 裁切至斜切主带内绘制高速速度线
      ctx.save();
      if (ctx.beginPath && ctx.moveTo && ctx.lineTo && ctx.closePath && ctx.clip) {
        ctx.beginPath();
        ctx.moveTo(bx0, bandTop + skew + 8);
        ctx.lineTo(bx1, bandTop + 8);
        ctx.lineTo(bx1, bandTop + bandH - 8);
        ctx.lineTo(bx0, bandTop + skew + bandH - 8);
        ctx.closePath();
        ctx.clip();
      }
      // 阵营色调内光带
      ctx.globalAlpha = 0.16 * fade;
      ctx.fillStyle = accent;
      ctx.fillRect(0, bandTop + 14, CW, bandH);
      // 动态像素速度线
      var streakTick = rawT * 1250;
      for (var si = 0; si < 18; si++) {
        var slen = 64 + (si % 4) * 44;
        var sx = Math.round(((si * 137 + streakTick * (0.9 + (si % 3) * 0.25)) % (CW + slen * 2)) - slen);
        var sy = Math.round(bandTop + 18 + (si * 17) % (bandH - 22));
        ctx.globalAlpha = (si % 3 === 0 ? 0.34 : 0.18) * fade;
        ctx.fillStyle = si % 4 === 0 ? '#ffffff' : (si % 2 === 0 ? gold : accent);
        ctx.fillRect(sx, sy, slen, si % 5 === 0 ? 3 : 2);
        ctx.fillStyle='#7bcbb6';
        ctx.fillRect(sx+Math.floor(slen/2),sy-2,slen,1);
      }
      ctx.restore();

      ctx.globalAlpha = fade;

      // 漆金头像框（优先使用高清立绘 + 呼吸微动，缺失时无损回退 24x24 像素头像）
      var portSize = 120;
      var portX = Math.round(offsetX + 116);
      var portY = Math.round(bandTop + 26);
      // 头像底盘与外光晕
      ctx.fillStyle = 'rgba(255, 212, 92, 0.16)';
      ctx.fillRect(portX - 11, portY - 11, portSize + 22, portSize + 22);
      ctx.fillStyle = '#070914';
      ctx.fillRect(portX - 8, portY - 8, portSize + 16, portSize + 16);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(portX - 7, portY - 7, portSize + 14, portSize + 14);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(portX - 3, portY - 3, portSize + 6, portSize + 6);
      // 角标 L 型金印
      ctx.fillStyle = '#fff6cc';
      ctx.fillRect(portX - 8, portY - 8, 12, 3);
      ctx.fillRect(portX - 8, portY - 8, 3, 12);
      ctx.fillRect(portX + portSize - 4, portY - 8, 12, 3);
      ctx.fillRect(portX + portSize + 5, portY - 8, 3, 12);
      ctx.fillRect(portX - 8, portY + portSize + 5, 12, 3);
      ctx.fillRect(portX - 8, portY + portSize - 4, 3, 12);
      ctx.fillRect(portX + portSize - 4, portY + portSize + 5, 12, 3);
      ctx.fillRect(portX + portSize + 5, portY + portSize - 4, 3, 12);

      var portraitUnit = {
        id: (cutin.id && TSG.Assets && TSG.Assets.resolveAssetId) ? TSG.Assets.resolveAssetId(cutin.id) : (cutin.id || 'default'),
        color: accent,
        accent: gold,
        faction: cutin.faction || 'shu',
      };
      var drewHD = false;
      if (TSG.Assets && typeof TSG.Assets.drawHDPortrait === 'function') {
        drewHD = TSG.Assets.drawHDPortrait(ctx, portraitUnit.id, portX, portY, portSize, portSize, {
          clip: true,
          radius: 4,
          breath: rawT * 4.2,
          breathAmp: 1.4,
          shakeX: p < 0.16 ? (1 - p / 0.16) * -3 : 0,
        });
        ctx.imageSmoothingEnabled = false;
      }
      if (!drewHD) {
        var cutinVar = false;
        if (TSG.PortraitVariants && typeof TSG.PortraitVariants.drawVariantPortrait === 'function') {
          cutinVar = TSG.PortraitVariants.drawVariantPortrait(ctx, portraitUnit, portX, portY, portSize, portSize, {});
          ctx.imageSmoothingEnabled = false;
        }
        if (!cutinVar) {
          var hasPortrait = TSG.Sprites && typeof TSG.Sprites.drawPortrait === 'function' && (
            (TSG.Sprites.PORTRAITS && (TSG.Sprites.PORTRAITS[TSG.Sprites.getPortraitKey ? TSG.Sprites.getPortraitKey(portraitUnit) : portraitUnit.id] || TSG.Sprites.PORTRAITS.warrior)) ||
            (TSG.Assets && TSG.Assets.get && TSG.Assets.get('portraits', portraitUnit.id))
          );
          if (hasPortrait) {
            TSG.Sprites.drawPortrait(ctx, portraitUnit, portX, portY, 5, { pixelOnly: true });
          } else {
            ctx.fillStyle = accent;
            ctx.fillRect(portX + 16, portY + 16, portSize - 32, portSize - 32);
            this.drawText(ctx, (cutin.name || '?').slice(0, 1), portX + portSize / 2, portY + 38, '#E6DEC8', 42, 'center', true);
          }
        }
      }

      this.battleFrame(ctx,portX,portY,portSize);
      if(cutin.replies){
        cutin.replies.forEach((reply,i)=>{
          const x=portX+495+i*144,y=bandTop+63;
          const lit=cutin.still || Math.abs(p-.32-i*.27)<.15;
          ctx.save();
          ctx.fillStyle=lit?'#28634f':'#11282a';
          ctx.fillRect(x,y,136,35);
          ctx.shadowColor='#ffda75';ctx.shadowBlur=lit?10:0;
          ctx.strokeStyle=lit?'#ffeaaa':'#5A8F7B';ctx.strokeRect(x,y,136,35);
          ctx.shadowBlur=0;
          this.battleText(ctx,reply,x+68,y+9,lit?'#fff1be':'#addbc9',15,'center',true);
          ctx.restore();
        });
      }
      // 武将名、特技/战法称号、台词
      var textX = Math.round(portX + portSize + 34);
      var maxTextW = Math.max(200, CW - 270 - 34);
      var genName = cutin.name || '';
      var skillTitle = cutin.title || '';
      var quote = cutin.quote || '';

      if (skillTitle) {
        var tagW = Math.min(maxTextW, Math.max(96, skillTitle.length * 18 + 26));
        ctx.fillStyle = accent;
        ctx.fillRect(textX, bandTop + 30, tagW, 24);
        ctx.fillStyle = '#0c0f1e';
        ctx.fillRect(textX + 2, bandTop + 32, tagW - 4, 20);
        this.drawText(ctx, '【' + skillTitle + '】', textX + 10, bandTop + 34, gold, 14, 'left', true);
      }

      if (genName) {
        this.drawText(ctx, genName, textX + 2, bandTop + 62, '#ffffff', 36, 'left', true);
      }

      if (quote) {
        ctx.fillStyle = gold;
        ctx.fillRect(textX, bandTop + 104, Math.min(maxTextW - 12, 360), 2);
        this.drawWrappedText(ctx, '「' + quote + '」', textX, bandTop + 112, maxTextW, 22, '#fff5d4', 17, false);
      }

      ctx.restore();
    },

    drawDualDialog: function (ctx, opts) {
      if (!ctx || !opts) return;
      var CW = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var CH = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var fKey = opts.faction || 'shu';
      var palettes = {
        wei: {accent:'#9cd4ef',header:'#122734',muted:'#465269',plate:'#0d2028'},
        wu: {accent:'#82dbc1',header:'#12342f',muted:'#426659',plate:'#102b25'},
        jin: { accent: '#9b72cf', header: '#1d142e', muted: '#514663', plate: '#171026' },
        shu: {accent:'#edbe69',header:'#3b1c13',muted:'#765537',plate:'#401c16'},
      };
      var pal = palettes[fKey] || palettes.shu;
      var gold = '#e5be62';
      var goldDim = '#9a8048';
      var now = (typeof opts.time === 'number') ? opts.time : Date.now();
      var activeSide = (opts.activeSide === 'left' || opts.activeSide === 'right') ? opts.activeSide : null;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // 1. 全屏沉静暗幕遮罩
      ctx.fillStyle=pal.plate+'eb';
      ctx.fillRect(0, 0, CW, CH);
      // 殿柱与斗拱只使用各自朝廷的墨色和辅色。
      ctx.save();
      ctx.globalAlpha=.32;
      ctx.fillStyle=pal.muted;
      for(const pillar of [36,CW/2-132,CW/2+132,CW-36]){
        ctx.fillRect(pillar-8,86,16,CH-240);
        for(let i=0;i<4;i++)ctx.fillRect(pillar-32+i*6,62+i*6,64-i*12,5);
        ctx.fillRect(pillar-15,CH-205,30,9);
      }
      ctx.fillStyle=pal.accent;ctx.fillRect(0,60,CW,2);
      ctx.restore();

      // 2. 顶部卷轴标题栏（阵营暗色漆底 + 克制古金细线）
      var headerH = 54;
      ctx.fillStyle = pal.header;
      ctx.fillRect(0, 0, CW, headerH);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(0, 0, CW, 4);
      ctx.fillStyle = goldDim;
      ctx.fillRect(0, headerH - 3, CW, 1);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(0, headerH - 2, CW, 2);

      // 卷轴两端古金微钉
      ctx.fillStyle = gold;
      ctx.fillRect(18, Math.floor(headerH / 2) - 2, 4, 4);
      ctx.fillRect(CW - 22, Math.floor(headerH / 2) - 2, 4, 4);

      var titleStr = opts.title || '';
      var subStr = opts.subtitle || '';
      if (titleStr && subStr) {
        this.drawText(ctx, titleStr + '  ·  ' + subStr, CW / 2, 16, '#f4dfa4', 18, 'center', true);
      } else if (titleStr) {
        this.drawText(ctx, titleStr, CW / 2, 16, '#f4dfa4', 19, 'center', true);
      } else if (subStr) {
        this.drawText(ctx, subStr, CW / 2, 18, '#d4d8e4', 15, 'center', false);
      }

      // 3. 底部克制漆金对话栏坐标
      var boxX = 48;
      var boxW = CW - 96;
      var boxH = 162;
      var boxY = CH - boxH - 28;

      // 4. 左右 160×160 漆金立绘框（80×80 像素立绘精确 2× 整数倍锐利绘制）
      var portSize = 160;
      var pad = 6;
      var sideMargin = Math.max(boxX + 32, Math.round(CW * 0.11));
      var leftX = sideMargin;
      var rightX = CW - sideMargin - portSize;
      var portY = Math.round(Math.max(headerH + 42, (boxY + headerH - portSize) * 0.5));

      var self = this;
      var drawSidePortrait = function (pid, px, py, side) {
        if (!pid) return;
        var isActive = (activeSide === side);
        var isDimmed = (activeSide !== null && !isActive);
        const pose=TSG.Staging.pose(px,opts.fullLine||opts.text,opts.beatTime??1,isActive);
        px=Math.round(px+pose.dx);py=Math.round(py+pose.dy);
        var frameX = px - pad;
        var frameY = py - pad;
        var frameSz = portSize + pad * 2;

        // 柔和外投影
        ctx.fillStyle = 'rgba(2, 4, 12, 0.62)';
        ctx.fillRect(frameX + 4, frameY + 5, frameSz, frameSz);

        // 漆器底盘
        ctx.fillStyle = '#090c18';
        ctx.fillRect(frameX, frameY, frameSz, frameSz);

        // 边框层次：发言方古金微亮 + 阵营细丝；倾听方沉静灰蓝
        ctx.strokeStyle = isActive ? '#3b2b12' : '#181e2c';
        ctx.lineWidth = 3;
        ctx.strokeRect(frameX + 0.5, frameY + 0.5, frameSz - 1, frameSz - 1);

        ctx.strokeStyle = isActive ? gold : pal.muted;
        ctx.lineWidth = isActive ? 2 : 1.5;
        ctx.strokeRect(frameX + 1.5, frameY + 1.5, frameSz - 3, frameSz - 3);

        ctx.strokeStyle = isActive ? pal.accent : '#2a3140';
        ctx.lineWidth = 1;
        ctx.strokeRect(frameX + 4.5, frameY + 4.5, frameSz - 9, frameSz - 9);

        // 发言方四角古金微钉
        if (isActive) {
          ctx.fillStyle = '#fff0b8';
          ctx.fillRect(frameX, frameY, 4, 4);
          ctx.fillRect(frameX + frameSz - 4, frameY, 4, 4);
          ctx.fillRect(frameX, frameY + frameSz - 4, 4, 4);
          ctx.fillRect(frameX + frameSz - 4, frameY + frameSz - 4, 4, 4);
        }

        // 像素化立绘优先绘制；缺失时回退至 24×24 像素头像（6×=144×144 整数倍居中）
        var normPid = (TSG.Assets && TSG.Assets.resolveAssetId) ? TSG.Assets.resolveAssetId(pid) : pid;
        var drewHD = false;
        if (TSG.Assets && typeof TSG.Assets.drawHDPortrait === 'function') {
          drewHD = TSG.Assets.drawHDPortrait(ctx, normPid, px, py, portSize, portSize, {
            clip: true,
            radius: 0,
            breath: isActive ? now * 0.0022 : 0,
            breathAmp: isActive ? 0.6 : 0,
            tintColor: isDimmed ? '#000000' : null,
            tintAlpha: isDimmed ? 0.48 : 0,
          });
          ctx.imageSmoothingEnabled = false;
        }
        if (!drewHD) {
          ctx.fillStyle = '#0c1020';
          ctx.fillRect(px, py, portSize, portSize);
          var dualVar = false;
          if (TSG.PortraitVariants && typeof TSG.PortraitVariants.drawVariantPortrait === 'function') {
            dualVar = TSG.PortraitVariants.drawVariantPortrait(ctx, { id: normPid, faction: fKey }, px, py, portSize, portSize, {});
          }
          if (!dualVar) {
            if (TSG.Sprites && typeof TSG.Sprites.drawPortrait === 'function') {
              var pScale = 6;
              var pDrawSz = 24 * pScale;
              var pOff = Math.floor((portSize - pDrawSz) / 2);
              TSG.Sprites.drawPortrait(ctx, {
                id: pid,
                color: pal.accent,
                accent: gold,
                faction: fKey,
              }, px + pOff, py + pOff, pScale, { pixelOnly: true });
            } else {
              ctx.fillStyle = pal.header;
              ctx.fillRect(px + 24, py + 24, portSize - 48, portSize - 48);
              self.drawText(ctx, String(pid).slice(0, 1).toUpperCase(), px + portSize / 2, py + 58, '#E6DEC8', 36, 'center', true);
            }
          }
          if (isDimmed) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
            ctx.fillRect(px, py, portSize, portSize);
          }
          ctx.imageSmoothingEnabled = false;
        }
        if(isActive&&pose.mood==='sad'){
          ctx.fillStyle='#122a4255';ctx.fillRect(px,py,portSize,portSize);
        }else if(isActive&&pose.mood==='joy'){
          ctx.save();ctx.shadowBlur=16;ctx.strokeStyle=ctx.shadowColor='#ffdc88';
          ctx.strokeRect(frameX,frameY,frameSz,frameSz);ctx.restore();
        }
      };

      drawSidePortrait(opts.leftId, leftX, portY, 'left');
      drawSidePortrait(opts.rightId, rightX, portY, 'right');

      // 5. 底部漆金对话栏
      this.drawBox(ctx, boxX, boxY, boxW, boxH, '#c9a350');
      this.drawGoldFrame(ctx,boxX,boxY,boxW,boxH);
      this.pageArrow(ctx,boxX+26,boxY+boxH-30);
      // 阵营色名牌签（随发言方靠左或靠右，克制古典）
      var speaker = opts.speaker || '';
      if (speaker) {
        var nameW = Math.max(112, Math.min(280, speaker.length * 20 + 36));
        var nameH = 30;
        var nameX = (activeSide === 'right') ? (boxX + boxW - nameW - 32) : (boxX + 32);
        var nameY = boxY - 17;
        ctx.fillStyle = pal.plate;
        ctx.fillRect(nameX, nameY, nameW, nameH);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(nameX + 0.5, nameY + 0.5, nameW - 1, nameH - 1);
        ctx.strokeStyle = goldDim;
        ctx.lineWidth = 1;
        ctx.strokeRect(nameX + 2.5, nameY + 2.5, nameW - 5, nameH - 5);
        this.drawText(ctx, speaker, nameX + nameW / 2, nameY + 6, pal.accent, 17, 'center', true,nameW-12);
      }

      // 正文自动换行
      this.drawWrappedText(ctx, opts.text || '', boxX + 32, boxY + 26, boxW - 64, 27, '#f0ead6', 18, false);

      // 底部操作提示
      var hintText = opts.hint || '继续  ◆';
      var hintBright = TSG.Game?.state?.journey?.still || Math.floor(now / 480) % 2 === 0;
      this.drawText(ctx, hintText, boxX + boxW - 26, boxY + boxH - 26, hintBright ? '#efce89' : '#bdab87', 14, 'right', false);

      ctx.restore();
    },

    drawTransition: function (ctx, tr) {
      if (!ctx || !tr) return;
      var CW = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var CH = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var p = Math.max(0, Math.min(1, typeof tr.progress === 'number' ? tr.progress : 0));
      var cover = 0;
      if (tr.phase === 'out') {
        cover = p;
      } else if (tr.phase === 'in') {
        cover = 1 - p;
      } else {
        cover = p <= 0.5 ? p * 2 : (1 - p) * 2;
      }
      cover = Math.max(0, Math.min(1, cover));
      var col = tr.color || '#060810';

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (tr.type === 'shutter' || tr.type === 'encounter') {
        // Task 13.10 · 克制护眼的 FC 棋盘格/百叶窗遇敌切入动效（去除刺眼白闪）
        if (p < 0.22) {
          var beat = Math.floor(p / 0.075) % 2;
          ctx.fillStyle = beat === 0 ? 'rgba(14, 13, 12, 0.55)' : 'rgba(200, 162, 82, 0.22)';
          ctx.fillRect(0, 0, CW, CH);
          ctx.strokeStyle = '#C8A252';
          ctx.lineWidth = 4;
          ctx.strokeRect(2, 2, CW - 4, CH - 4);
        } else {
          var wp = p <= 0.5 ? (p - 0.22) / 0.28 : 1 - (p - 0.5) / 0.5;
          wp = Math.max(0, Math.min(1, wp));
          var cols = 12;
          var rows = 8;
          var cellW = Math.ceil(CW / cols);
          var cellH = Math.ceil(CH / rows);
          for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
              // 按四周向中心收敛，形成干脆的 FC 遇敌收束感
              var distEdge = Math.min(c, cols - 1 - c, r, rows - 1 - r) / 4;
              var localP = Math.max(0, Math.min(1, (wp * 1.45) - distEdge * 0.45));
              if (localP <= 0) continue;
              var fw = Math.ceil(cellW * localP);
              var fh = Math.ceil(cellH * localP);
              var cx = c * cellW + Math.floor((cellW - fw) / 2);
              var cy = r * cellH + Math.floor((cellH - fh) / 2);
              ctx.fillStyle = col === '#060810' ? '#0E0D0C' : col;
              ctx.fillRect(cx, cy, fw, fh);
              if (localP > 0.1 && localP < 0.92) {
                ctx.fillStyle = '#C8A252';
                ctx.fillRect(cx, cy, fw, 1);
              }
            }
          }
          if (Math.abs(p - 0.5) < 0.04) {
            ctx.fillStyle = '#0E0D0C';
            ctx.fillRect(0, 0, CW, CH);
          }
        }
      } else {
        // 默认 'fade'：平滑黑幕/自定义色淡入淡出
        if (cover > 0.001) {
          ctx.globalAlpha = cover;
          ctx.fillStyle = col;
          ctx.fillRect(0, 0, CW, CH);
        }
      }

      ctx.restore();
    },

    drawDungeonTile: function (ctx, biome, ch, x, y, size, tick) {
      if (!ctx) return;
      var s = Math.max(8, Math.round(size || 32));
      var px = Math.round(x || 0);
      var py = Math.round(y || 0);
      var t = tick || 0;
      var h = hash2(Math.floor(px / s) + 3, Math.floor(py / s) + 7);
      var u = Math.max(1, Math.floor(s / 16));
      var pulse = Math.floor(t / 280 + h) % 2;

      var palettes = {
        cave: {
          floorA: '#2a3338', floorB: '#222a2f', floorEdge: '#3e4c52', speck: '#4f7a56',
          wallBase: '#171c20', wallFace: '#313c42', wallTop: '#4a5a62', wallHi: '#628a68',
          accent: '#f0b44c', glow: '#ffe082',
        },
        crypt: {
          floorA: '#2b2019', floorB: '#221913', floorEdge: '#473323', speck: '#a87c24',
          wallBase: '#140e0a', wallFace: '#3a291c', wallTop: '#593e28', wallHi: '#d9a426',
          accent: '#f5b82e', glow: '#fff08a',
        },
        tomb: {
          floorA: '#332d22', floorB: '#2a251c', floorEdge: '#66532e', speck: '#b8923a',
          wallBase: '#1a150e', wallFace: '#453b27', wallTop: '#786336', wallHi: '#e6be5a',
          accent: '#51cf96', glow: '#ffe88a',
        },
        waterway: {
          floorA: '#4a3826', floorB: '#3c2d1e', floorEdge: '#6b533a', speck: '#2c8a9e',
          wallBase: '#0b2230', wallFace: '#12394f', wallTop: '#1d5673', wallHi: '#56c2d6',
          accent: '#4cd3e8', glow: '#b8f4ff',
        },
        cliff: {
          floorA: '#543c28', floorB: '#44301f', floorEdge: '#7a593c', speck: '#948d84',
          wallBase: '#0d1424', wallFace: '#1c2638', wallTop: '#465061', wallHi: '#8a9ab8',
          accent: '#dce8ff', glow: '#ffffff',
        },
        altar: {
          floorA: '#1f1d38', floorB: '#18162e', floorEdge: '#3b3569', speck: '#7a98ff',
          wallBase: '#0b0a18', wallFace: '#242045', wallTop: '#3e3875', wallHi: '#9ea8ff',
          accent: '#82b1ff', glow: '#e0f0ff',
        },
        sanctum: {
          floorA: '#3d2a2d', floorB: '#302023', floorEdge: '#7a4f38', speck: '#d9a426',
          wallBase: '#1c0b0e', wallFace: '#5e1a20', wallTop: '#9c262b', wallHi: '#f0c048',
          accent: '#ffd85a', glow: '#63e6be',
        },
      };
      var p = palettes[biome] || palettes.cave;
      var bk = palettes[biome] ? biome : 'cave';

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      var drawFloorBase = function () {
        ctx.fillStyle = ((Math.floor(px / s) + Math.floor(py / s)) % 2 === 0) ? p.floorA : p.floorB;
        ctx.fillRect(px, py, s, s);
        ctx.fillStyle = p.floorEdge;
        ctx.fillRect(px, py, s, Math.max(1, u));
        ctx.fillRect(px, py, Math.max(1, u), s);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(px, py + s - u, s, u);
        ctx.fillRect(px + s - u, py, u, s);

        if (bk === 'cave') {
          if (h % 3 === 0) {
            ctx.fillStyle = p.speck;
            ctx.fillRect(px + u * 3, py + u * 10, u * 3, u * 2);
            ctx.fillRect(px + u * 4, py + u * 9, u * 2, u);
          } else if (h % 4 === 0) {
            ctx.fillStyle = '#4c5960';
            ctx.fillRect(px + u * 10, py + u * 5, u * 2, u * 2);
          }
        } else if (bk === 'crypt') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(px + u * 2, py + u * 7, s - u * 4, u);
          if (h % 5 === 0) {
            ctx.fillStyle = p.speck;
            ctx.fillRect(px + u * 6, py + u * 4, u * 2, u * 4);
            ctx.fillRect(px + u * 5, py + u * 6, u * 4, u);
          }
        } else if (bk === 'tomb') {
          // 帝王金陵：嵌金青玉花砖纹
          ctx.fillStyle = 'rgba(230, 190, 90, 0.36)';
          ctx.fillRect(px + u * 3, py + u * 3, s - u * 6, u);
          ctx.fillRect(px + u * 3, py + s - u * 4, s - u * 6, u);
          ctx.fillRect(px + u * 3, py + u * 3, u, s - u * 6);
          ctx.fillRect(px + s - u * 4, py + u * 3, u, s - u * 6);
          if (h % 3 === 0) {
            ctx.fillStyle = '#3da87a';
            ctx.fillRect(px + u * 7, py + u * 7, u * 2, u * 2);
          }
        } else if (bk === 'waterway') {
          // 赤壁水寨：湿润船板缝 + 铁钉
          for (var pl = 0; pl < 3; pl++) {
            var ply = py + Math.floor(s * (pl + 1) / 3.4);
            ctx.fillStyle = 'rgba(10, 22, 30, 0.55)';
            ctx.fillRect(px, ply, s, u);
          }
          ctx.fillStyle = '#202e38';
          ctx.fillRect(px + u * 2, py + u * 2, u, u);
          ctx.fillRect(px + s - u * 3, py + s - u * 3, u, u);
          if (h % 4 === 0 && pulse) {
            ctx.fillStyle = 'rgba(86, 194, 214, 0.38)';
            ctx.fillRect(px + u * 5, py + u * 8, u * 4, u);
          }
        } else if (bk === 'cliff') {
          // 剑阁栈道：横木栈道与铆钉
          for (var cl = 0; cl < 4; cl++) {
            var clx = px + Math.floor(s * cl / 4);
            ctx.fillStyle = cl % 2 === 0 ? '#5e422b' : '#4a3422';
            ctx.fillRect(clx, py + u, Math.max(2, Math.floor(s / 4) - 1), s - u * 2);
          }
          ctx.fillStyle = '#2b1e14';
          ctx.fillRect(px, py + u * 2, s, u);
          ctx.fillRect(px, py + s - u * 3, s, u);
        } else if (bk === 'altar') {
          // 五丈星坛：靛蓝黑曜石 + 星纹
          ctx.fillStyle = 'rgba(130, 177, 255, 0.24)';
          ctx.fillRect(px + u * 7, py + u * 2, u, s - u * 4);
          ctx.fillRect(px + u * 2, py + u * 7, s - u * 4, u);
          if (h % 3 === 0) {
            ctx.fillStyle = pulse ? '#d8e8ff' : '#7a98ff';
            ctx.fillRect(px + u * 7, py + u * 7, u * 2, u * 2);
          }
        } else if (bk === 'sanctum') {
          // 建业龙殿：御用绛红金边大理石
          ctx.fillStyle = 'rgba(240, 192, 72, 0.30)';
          ctx.fillRect(px + u * 2, py + u * 2, s - u * 4, u);
          ctx.fillRect(px + u * 2, py + s - u * 3, s - u * 4, u);
          if (h % 2 === 0) {
            ctx.fillStyle = 'rgba(255, 224, 130, 0.14)';
            ctx.fillRect(px + u * 5, py + u * 5, s - u * 10, s - u * 10);
          }
        }
      };

      if (ch === '#') {
        if (bk === 'waterway') {
          // 水寨暗涛水域与船舷木桩
          ctx.fillStyle = p.wallBase;
          ctx.fillRect(px, py, s, s);
          var wShift = (Math.floor(t / 260) + (h % 4)) % 4;
          ctx.fillStyle = p.wallTop;
          ctx.fillRect(px + u * (1 + wShift), py + u * 3, u * 6, u * 2);
          ctx.fillRect(px + u * (7 - wShift), py + u * 10, u * 6, u * 2);
          ctx.fillStyle = p.wallHi;
          ctx.fillRect(px + u * (2 + wShift), py + u * 3, u * 3, u);
          if (h % 3 === 0) {
            ctx.fillStyle = '#3b2b1d';
            ctx.fillRect(px + u * 5, py + u * 2, u * 6, u * 11);
            ctx.fillStyle = '#6b5139';
            ctx.fillRect(px + u * 6, py + u * 2, u * 2, u * 9);
          }
        } else if (bk === 'cliff') {
          // 剑阁悬崖深渊与山岩
          ctx.fillStyle = p.wallBase;
          ctx.fillRect(px, py, s, s);
          if (h % 2 === 0) {
            ctx.fillStyle = p.wallFace;
            ctx.fillRect(px + u, py + u * 2, s - u * 2, s - u * 4);
            ctx.fillStyle = p.wallTop;
            ctx.fillRect(px + u * 2, py + u * 2, s - u * 4, u * 4);
            ctx.fillStyle = p.wallHi;
            ctx.fillRect(px + u * 3, py + u * 2, u * 5, u * 2);
          } else {
            ctx.fillStyle = 'rgba(180, 206, 240, 0.22)';
            var drift = Math.floor(t / 180 + h) % 6;
            ctx.fillRect(px + u * drift, py + u * 6, u * 7, u * 2);
            ctx.fillRect(px + u * (drift + 2), py + u * 11, u * 5, u);
          }
        } else {
          // 立体岩壁 / 墓墙 / 黄巾符柱 / 龙殿朱漆金柱
          ctx.fillStyle = p.wallBase;
          ctx.fillRect(px, py, s, s);
          ctx.fillStyle = p.wallTop;
          ctx.fillRect(px + u, py + u, s - u * 2, Math.floor(s * 0.56));
          ctx.fillStyle = p.wallFace;
          ctx.fillRect(px + u, py + Math.floor(s * 0.54), s - u * 2, s - Math.floor(s * 0.54) - u);
          ctx.fillStyle = p.wallHi;
          ctx.fillRect(px + u * 2, py + u * 2, s - u * 4, u * 2);
          // 砖缝/饰纹
          ctx.fillStyle = p.wallBase;
          ctx.fillRect(px + u, py + Math.floor(s * 0.52), s - u * 2, u);
          ctx.fillRect(px + Math.floor(s * 0.48), py + u, u, Math.floor(s * 0.44));
          if (bk === 'crypt' && h % 2 === 0) {
            // 黄巾符纸柱
            ctx.fillStyle = '#e6b830';
            ctx.fillRect(px + u * 6, py + u * 4, u * 4, u * 8);
            ctx.fillStyle = '#a82424';
            ctx.fillRect(px + u * 7, py + u * 5, u * 2, u * 2);
            ctx.fillRect(px + u * 7, py + u * 8, u * 2, u * 3);
          } else if (bk === 'sanctum') {
            // 朱漆龙纹金箍
            ctx.fillStyle = '#f0c048';
            ctx.fillRect(px + u * 2, py + u * 4, s - u * 4, u);
            ctx.fillRect(px + u * 2, py + s - u * 4, s - u * 4, u);
          } else if (bk === 'tomb') {
            ctx.fillStyle = '#e6be5a';
            ctx.fillRect(px + u * 5, py + u * 4, u * 6, u * 6);
            ctx.fillStyle = '#3da87a';
            ctx.fillRect(px + u * 6, py + u * 5, u * 4, u * 4);
          } else if (bk === 'altar' && h % 2 === 0) {
            ctx.fillStyle = pulse ? '#c8e0ff' : '#7a98ff';
            ctx.fillRect(px + u * 7, py + u * 5, u * 2, u * 5);
            ctx.fillRect(px + u * 5, py + u * 7, u * 6, u);
          } else if (bk === 'cave' && h % 3 === 0) {
            ctx.fillStyle = p.wallHi;
            ctx.fillRect(px + u * 3, py + u * 8, u * 3, u * 3);
          }
        }
        ctx.restore();
        return;
      }

      // 所有可行走/交互格先铺设地面
      drawFloorBase();

      if (ch === 'P' || ch === '@') {
        // 出生点微光印记
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = Math.max(1, u);
        ctx.strokeRect(px + u * 3 + 0.5, py + u * 3 + 0.5, s - u * 6 - 1, s - u * 6 - 1);
      } else if (ch === 'S') {
        // 机关/祭坛火盆开关
        ctx.fillStyle = '#14121a';
        ctx.fillRect(px + u * 3, py + u * 3, s - u * 6, s - u * 6);
        ctx.fillStyle = p.accent;
        ctx.fillRect(px + u * 4, py + u * 4, s - u * 8, s - u * 8);
        ctx.fillStyle = pulse ? '#ffffff' : p.glow;
        ctx.fillRect(px + u * 6, py + u * 6, s - u * 12, s - u * 12);
      } else if (ch === 'B') {
        // BOSS 祭纹印记
        ctx.fillStyle = 'rgba(184, 31, 36, 0.36)';
        ctx.fillRect(px + u, py + u, s - u * 2, s - u * 2);
        ctx.strokeStyle = pulse ? '#ff6b6b' : '#ffd85a';
        ctx.lineWidth = Math.max(1, u);
        ctx.strokeRect(px + u * 2 + 0.5, py + u * 2 + 0.5, s - u * 4 - 1, s - u * 4 - 1);
        ctx.fillStyle = pulse ? '#fff0a6' : '#ff4d4d';
        ctx.fillRect(px + u * 6, py + u * 4, u * 4, u * 8);
        ctx.fillRect(px + u * 4, py + u * 6, u * 8, u * 4);
      } else if (ch === 'D') {
        // 封印/上锁石门
        ctx.fillStyle = '#140f12';
        ctx.fillRect(px + u, py + u, s - u * 2, s - u * 2);
        ctx.fillStyle = p.wallFace;
        ctx.fillRect(px + u * 2, py + u * 2, s - u * 4, s - u * 4);
        ctx.fillStyle = p.wallTop;
        for (var bar = 0; bar < 3; bar++) {
          ctx.fillRect(px + u * (3 + bar * 4), py + u * 2, u * 2, s - u * 4);
        }
        ctx.fillStyle = '#ffd85a';
        ctx.fillRect(px + u * 6, py + u * 6, u * 4, u * 4);
        ctx.fillStyle = '#c92a2a';
        ctx.fillRect(px + u * 7, py + u * 7, u * 2, u * 2);
      } else if (ch === 'E') {
        // 出口石阶/传送光阵
        ctx.fillStyle = '#0c0c18';
        ctx.fillRect(px + u * 2, py + u * 2, s - u * 4, s - u * 4);
        for (var st = 0; st < 4; st++) {
          ctx.fillStyle = st % 2 === 0 ? p.glow : p.accent;
          ctx.fillRect(px + u * (2 + st), py + u * (2 + st * 3), s - u * (4 + st * 2), u * 2);
        }
        if (pulse) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + u * 6, py + u * 2, u * 4, u * 2);
        }
      } else if (ch === 'C') {
        // 宝箱
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(px + u * 2, py + u * 11, s - u * 4, u * 3);
        ctx.fillStyle = '#141016';
        ctx.fillRect(px + u * 2, py + u * 4, s - u * 4, u * 9);
        ctx.fillStyle = '#b06d24';
        ctx.fillRect(px + u * 3, py + u * 5, s - u * 6, u * 7);
        ctx.fillStyle = '#ffd85a';
        ctx.fillRect(px + u * 3, py + u * 8, s - u * 6, u);
        ctx.fillRect(px + u * 7, py + u * 7, u * 2, u * 3);
        if (pulse) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + u * 4, py + u * 5, u * 2, u);
        }
      } else if (ch === 'R') {
        // 遗物/古碑
        ctx.fillStyle = '#12101a';
        ctx.fillRect(px + u * 4, py + u * 2, s - u * 8, s - u * 4);
        ctx.fillStyle = '#6f7c91';
        ctx.fillRect(px + u * 5, py + u * 3, s - u * 10, s - u * 6);
        ctx.fillStyle = pulse ? '#ffffff' : p.glow;
        ctx.fillRect(px + u * 7, py + u * 5, u * 2, u * 6);
        ctx.fillRect(px + u * 6, py + u * 7, u * 4, u);
      } else if (ch === 'M') {
        // 奇遇/神秘事件光符
        ctx.strokeStyle = pulse ? p.glow : p.accent;
        ctx.lineWidth = Math.max(1, u);
        ctx.strokeRect(px + u * 3 + 0.5, py + u * 3 + 0.5, s - u * 6 - 1, s - u * 6 - 1);
        this.drawText(ctx, '?', px + Math.floor(s / 2), py + Math.floor(s * 0.22), pulse ? '#ffffff' : p.glow, Math.max(10, Math.floor(s * 0.56)), 'center', true);
      }

      ctx.restore();
    },

    drawDungeonAtmosphere: function (ctx, biome, w, h, tick) {
      if (!ctx) return;
      var cw = w || 960;
      var ch = h || 640;
      var t = tick || 0;
      var bk = biome || 'cave';

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (bk === 'cave') {
        // 青峰岩洞：幽冷岩洞暗角 + 零星暖色火把浮尘
        ctx.fillStyle = 'rgba(8, 16, 20, 0.20)';
        ctx.fillRect(0, 0, cw, 28);
        ctx.fillRect(0, ch - 28, cw, 28);
        for (var i = 0; i < 20; i++) {
          var mx = Math.round(((i * 97 + Math.sin(t / 700 + i) * 26) % cw + cw) % cw);
          var my = Math.round(((i * 61 - t * 0.018) % ch + ch) % ch);
          ctx.globalAlpha = 0.24 + 0.22 * (0.5 + 0.5 * Math.sin(t / 320 + i * 1.7));
          ctx.fillStyle = i % 3 === 0 ? '#ffd88a' : '#8ab89c';
          ctx.fillRect(mx, my, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
        }
      } else if (bk === 'crypt') {
        // 黄巾地窖：上升焦黄火星余烬
        ctx.fillStyle = 'rgba(26, 14, 4, 0.16)';
        ctx.fillRect(0, 0, cw, 34);
        ctx.fillRect(0, ch - 34, cw, 34);
        for (var ci = 0; ci < 26; ci++) {
          var ex = Math.round(((ci * 83 + Math.sin(t / 380 + ci * 1.3) * 18) % cw + cw) % cw);
          var ey = Math.round(ch - (((t * 0.024 + ci * 47) % ch)));
          ctx.globalAlpha = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t / 190 + ci));
          ctx.fillStyle = ci % 3 === 0 ? '#fff08a' : (ci % 2 === 0 ? '#ff9d2e' : '#e05824');
          ctx.fillRect(ex, ey, ci % 5 === 0 ? 4 : 2, ci % 5 === 0 ? 4 : 2);
        }
      } else if (bk === 'tomb') {
        // 帝王金陵：缓缓飘落的金箔香灰 + 微弱金芒柱
        ctx.fillStyle = 'rgba(235, 190, 80, 0.04)';
        for (var tb = 0; tb < 3; tb++) {
          ctx.fillRect(Math.round(cw * (0.2 + tb * 0.3)), 0, 56, ch);
        }
        for (var ti = 0; ti < 24; ti++) {
          var tx = Math.round(((ti * 103 + Math.sin(t / 920 + ti * 2.1) * 24) % cw + cw) % cw);
          var ty = Math.round(((ti * 71 + t * 0.015) % ch));
          ctx.globalAlpha = 0.32 + 0.30 * (0.5 + 0.5 * Math.sin(t / 400 + ti));
          ctx.fillStyle = ti % 3 === 0 ? '#fff3bf' : (ti % 4 === 0 ? '#63e6be' : '#f0c048');
          ctx.fillRect(tx, ty, 3, 2);
        }
      } else if (bk === 'waterway') {
        // 赤壁水寨：江面青蓝薄雾带 + 反光水星
        for (var wb = 0; wb < 4; wb++) {
          var wy = Math.round(72 + wb * Math.floor(ch / 4.2));
          var wx = Math.round(((t * (wb % 2 === 0 ? 0.028 : -0.022) + wb * 240) % (cw + 320) + cw + 320) % (cw + 320) - 160);
          ctx.globalAlpha = 0.11;
          ctx.fillStyle = wb % 2 === 0 ? '#6fd4e8' : '#b8f4ff';
          ctx.fillRect(wx - 220, wy, 280, 26);
          ctx.fillRect(wx + 120, wy + 8, 220, 18);
        }
        for (var wi = 0; wi < 18; wi++) {
          var wx2 = Math.round((wi * 97 + Math.sin(t / 300 + wi) * 14) % cw);
          var wy2 = Math.round((wi * 79) % ch);
          ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t / 240 + wi * 2);
          ctx.fillStyle = '#c8f8ff';
          ctx.fillRect(wx2, wy2, 5, 2);
        }
      } else if (bk === 'cliff') {
        // 剑阁栈道：疾速掠过的山涧云风线
        for (var fi = 0; fi < 16; fi++) {
          var flen = 56 + (fi % 4) * 36;
          var fx = Math.round(cw + flen - ((t * (0.11 + (fi % 3) * 0.04) + fi * 147) % (cw + flen * 2)));
          var fy = Math.round((fi * 59 + Math.sin(t / 220 + fi) * 12) % ch);
          ctx.globalAlpha = 0.14 + (fi % 3) * 0.07;
          ctx.fillStyle = fi % 2 === 0 ? '#e6f0ff' : '#b0c8e8';
          ctx.fillRect(fx, fy, flen, 2);
          ctx.fillRect(fx + 14, fy + 3, Math.floor(flen * 0.6), 2);
        }
      } else if (bk === 'altar') {
        // 五丈星坛：星辉闪烁与上升星尘
        ctx.fillStyle = 'rgba(18, 12, 46, 0.18)';
        ctx.fillRect(0, 0, cw, 24);
        ctx.fillRect(0, ch - 24, cw, 24);
        for (var ai = 0; ai < 28; ai++) {
          var ax = Math.round(((ai * 89 + Math.sin(t / 640 + ai * 1.6) * 20) % cw + cw) % cw);
          var ay = Math.round(ch - (((t * 0.025 + ai * 53) % ch)));
          var tw = 0.5 + 0.5 * Math.sin(t / 210 + ai * 2.4);
          ctx.globalAlpha = 0.25 + 0.60 * tw;
          ctx.fillStyle = ai % 3 === 0 ? '#ffffff' : (ai % 2 === 0 ? '#82b1ff' : '#c4a8ff');
          ctx.fillRect(ax, ay, 2, 2);
          if (ai % 6 === 0 && tw > 0.6) {
            ctx.fillRect(ax - 2, ay, 6, 1);
            ctx.fillRect(ax, ay - 2, 1, 6);
          }
        }
      } else if (bk === 'sanctum') {
        // 建业龙殿：浮游暗金龙玺光点 + 皇室绯红暗角
        ctx.fillStyle = 'rgba(54, 8, 14, 0.18)';
        ctx.fillRect(0, 0, cw, 30);
        ctx.fillRect(0, ch - 30, cw, 30);
        for (var si = 0; si < 24; si++) {
          var sx = Math.round(((si * 107 + Math.sin(t / 520 + si * 1.9) * 22) % cw + cw) % cw);
          var sy = Math.round(ch - (((t * 0.032 + si * 43) % ch)));
          ctx.globalAlpha = 0.28 + 0.36 * (0.5 + 0.5 * Math.sin(t / 260 + si));
          ctx.fillStyle = si % 4 === 0 ? '#63e6be' : (si % 2 === 0 ? '#ffd85a' : '#ff6b6b');
          ctx.fillRect(sx, sy, si % 5 === 0 ? 4 : 3, si % 5 === 0 ? 4 : 3);
        }
      } else {
        // 未知地貌回退为洞窟浮尘
        for (var di = 0; di < 14; di++) {
          var dx = Math.round((di * 113 + t * 0.01) % cw);
          var dy = Math.round((di * 67) % ch);
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = '#c8d6e0';
          ctx.fillRect(dx, dy, 2, 2);
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    },

    // 1226-Debug Item 33 · 哀兵/骄兵连胜连败循环图
    drawHubrisCycleDiagram: function (ctx, x, y, w, h, state) {
      var hv = (TSG.Hubris && TSG.Hubris.getValue) ? TSG.Hubris.getValue(state) : 0;
      var tier = (TSG.Hubris && TSG.Hubris.getTier) ? TSG.Hubris.getTier(hv) : { id: 'safe', label: '沉稳', color: '#5A8F7B' };
      var hasAibing = !!(TSG.Buffs && TSG.Buffs.has && TSG.Buffs.has(state, 'aibing_bisheng'));
      var activeNode = hasAibing ? 'aibing' : tier.id;

      this.drawBox(ctx, x, y, w, h, '#C8A252');
      this.drawGoldFrame(ctx,x,y,w,h);
      this.drawText(ctx, '哀兵与骄兵 · 战意消长', x + w / 2, y + 18, '#C8A252', 19, 'center', true);
      this.drawText(ctx, '当前状态：' + (hasAibing ? '哀兵必胜' : tier.label) + '（骄心刻度 ' + hv + '/100）', x + w / 2, y + 46, hasAibing ? '#7dffab' : tier.color, 14, 'center', true);

      const gaugeX=x+w/2-110;
      ctx.fillStyle='#463824';ctx.fillRect(gaugeX,y+68,220,5);
      ctx.fillStyle=tier.color;ctx.fillRect(gaugeX,y+68,Math.round(hv*2.2),5);
      ctx.fillStyle='#f4d795';
      for(const pct of [60,90])ctx.fillRect(gaugeX+Math.round(pct*2.2),y+66,2,9);
      var nw = Math.min(280, Math.floor((w - 200) / 2));
      var nh = 112;
      var lx = x + 36;
      var rx = x + w - 36 - nw;
      var ty = y + 88;
      var by = y + h - 86 - nh;

      var drawNode = function (ren, id, nx, ny, title, cond, effect, col) {
        var isOn = (activeNode === id);
        ctx.save();
        ctx.fillStyle = isOn ? 'rgba(200, 162, 82, 0.20)' : '#141210';
        ctx.fillRect(nx, ny, nw, nh);
        ctx.strokeStyle = isOn ? '#ffd85a' : col;
        ctx.lineWidth = isOn ? 2.5 : 1.5;
        ctx.strokeRect(nx + 0.5, ny + 0.5, nw - 1, nh - 1);
        ren.drawText(ctx, (isOn ? '◆ ' : '') + title, nx + nw / 2, ny + 14, isOn ? '#ffd85a' : col, 15, 'center', true);
        ren.drawText(ctx, cond, nx + nw / 2, ny + 39, '#E6DEC8', 13, 'center', false);
        ctx.fillStyle='#665236';ctx.fillRect(nx+14,ny+59,nw-28,1);
        ren.drawWrappedText(ctx, effect, nx + 14, ny + 67, nw - 28, 18, '#cbc0a9', 12, false);
        ctx.restore();
      };

      drawNode(this, 'safe', lx, ty, '沉稳 (0–59)', '常规初始 / 哀兵胜战消散', '无负面减益；每胜一场骄心 +6（高血攻城 +12）', '#5A8F7B');
      drawNode(this, 'careless', rx, ty, '轻敌 (60–89)', '连胜积骄心达 60', '开战士气 -5；胜战继续推高骄心', '#C8A252');
      drawNode(this, 'arrogant', rx, by, '骄兵 (90–100)', '连胜积骄心达 90', '开战士气 -10；敌方会心率 +5%', '#B83B2A');
      drawNode(this, 'aibing', lx, by, '哀兵必胜', '攻城/Boss 战败后触发', '骄心清零；开战士气 +15、全军攻防 +8%、策伤 -8%（持续1战）', '#7dffab');

      var drawArrow = function (ren, x1, y1, x2, y2, lbl, lxOff, lyOff, col) {
        ctx.save();
        ctx.strokeStyle = col || '#C8A252';
        ctx.fillStyle = col || '#C8A252';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        var ang = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 9 * Math.cos(ang - 0.45), y2 - 9 * Math.sin(ang - 0.45));
        ctx.lineTo(x2 - 9 * Math.cos(ang + 0.45), y2 - 9 * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
        if (lbl) ren.drawText(ctx, lbl, (x1 + x2) / 2 + (lxOff || 0), (y1 + y2) / 2 + (lyOff || 0), '#E6DEC8', 11, 'center', true);
        ctx.restore();
      };

      drawArrow(this, lx + nw + 8, ty + nh / 2, rx - 8, ty + nh / 2, '连胜 +6/+12', 0, -18, '#C8A252');
      drawArrow(this, rx + nw / 2, ty + nh + 6, rx + nw / 2, by - 6, '骄心 ≥ 90', 38, -6, '#B83B2A');
      drawArrow(this, rx - 8, by + nh / 2, lx + nw + 8, by + nh / 2, '攻城战败 · 清零骄心', 0, -18, '#7dffab');
      drawArrow(this, lx + nw / 2, by - 6, lx + nw / 2, ty + nh + 6, '雪耻获胜后回稳', -44, -6, '#5A8F7B');

      this.drawText(ctx, '提示：骄心仅在胜利时积累；若战败触发【哀兵必胜】，下场决战重振旗鼓后回归【沉稳】。', x + w / 2, y + h - 54, '#A89F8D', 12, 'center', false);
      this.drawText(ctx, '按 X / Esc / 点击返回', x + w / 2, y + h - 28, '#C8A252', 12, 'center', true);
    },
  };
})();

// 共享镜头只读取游戏设置，时间由播放者提供。横移量按画面宽度计。
(function(T){
  'use strict';
  const shots={
    peach_oath:['中平元年 · 涿郡','petal',1,0],
    uprising:['中平元年 · 巨鹿','gold',1,-1],
    duel:['初平元年 · 虎牢关','fire',-1,0],
    yellow_turban:['中平元年 · 广宗','fire',-1,1],
    hulao_three:['初平元年 · 虎牢','fire',1,-1],
    xuzhou_entrust:['兴平元年 · 徐州','leaf',-1,0],
    five_passes:['建安五年 · 汴水','rain',0,-1],
    guandu_wuchao:['建安五年 · 乌巢','fire',1,1],
    longzhong_plan:['建安十二年 · 隆中','snow',1,0],
    changban_bridge:['建安十三年 · 当阳','leaf',0,1],
    jiangdong_oath:['建安十三年 · 江东','gold',1,-1],
    chibi_fire:['建安十三年 · 赤壁','fire',0,-1],
    hanzhong_entry:['建安十九年 · 益州','gold',-1,1],
    dingjun_hill:['建安二十四年 · 定军山','leaf',1,1],
    fan_flood:['建安二十四年 · 樊城','rain',-1,-1],
    yiling_fire:['章武二年 · 夷陵','fire',-1,-1],
    baidi_entrust:['章武三年 · 白帝城','rain',1,0],
    nanman_pacify:['建兴三年 · 南中','rain',0,1],
    chushibiao:['建兴五年 · 成都','gold',1,0],
    tianshui_jiangwei:['建兴六年 · 天水','snow',0,1],
    jieting_fall:['建兴六年 · 街亭','leaf',-1,-1],
    kongcheng_lute:['建兴六年 · 西城','leaf',1,0],
    wuzhang_star:['建兴十二年 · 五丈原','leaf',-1,1],
    gaopingling:['正始十年 · 洛阳','snow',-1,0],
    taoxi_victory:['延熙十八年 · 洮西','gold',0,1],
    jiange_last_stand:['景耀六年 · 剑阁','rain',1,1],
    yinping_march:['景耀六年 · 阴平','snow',1,-1],
    xiling_lukang:['凤凰元年 · 西陵','leaf',0,-1],
    taikang_wu:['太康元年 · 建业','rain',-1,1],
    if_changan_fall:['兴汉别传 · 长安','gold',0,-1],
    if_luoyang_han:['兴汉别传 · 洛阳','gold',-1,-1],
    ending_peace:['终卷 · 九州','gold',-1,0]
  };
  const still=()=>T.Game?.state?.journey?.still||T.Game?.settings?.reducedShake;
  const colors={fire:'#ff994b',leaf:'#df803d',snow:'#f6fcff',rain:'#bed4e9',gold:'#ffdc88',petal:'#ffc1cb'};
  function camera(id,time){
    const [place,fx,push,pan]=shots[id.replace(/^cutscene_/,'')];
    const t=still()?0:time||0, u=Math.min(1,t/10), p=u*u*(3-2*u);
    const shake=fx==='fire'?Math.sin(t*55)*Math.max(0,1-t*1.4)*2:0;
    return {place,fx,t,zoom:1.075+push*(p-.5)*.09,x:pan*(p-.5)*.025,shake};
  }
  function draw(ctx,ren,w,h,id,time,shade=.24,caption=true,framing=null){
    const img=T.Assets?.getBackground?.(id);
    if(!img?.naturalWidth||!shots[id?.replace(/^cutscene_/,'')])return false;
    const {place,fx,t,zoom,x,shake}=camera(id,time);
    // 等比铺满，保留镜头移动余量。
    const follow=still()?null:framing;
    const scale=Math.max(w/img.naturalWidth,h/(img.naturalHeight||540))*zoom*(follow?.camScale||1);
    const dw=img.naturalWidth*scale,dh=(img.naturalHeight||540)*scale;
    ctx.save();
    const left=(w-dw)/2+w*x+shake+(follow?.camOffsetX||0);
    ctx.drawImage(img,Math.max(w-dw,Math.min(0,left)),(h-dh)/2,dw,dh);
    ctx.fillStyle='rgba(12,10,16,'+shade+')';ctx.fillRect(0,0,w,h);
    ctx.fillStyle=colors[fx];
    for(let i=0;i<40;i++){
      const v=(fx==='rain'?320:fx==='fire'?-63:fx==='gold'?-21:32)*(1+i%4*.23);
      const px=((i*173+t*12)%w)+12*Math.sin(i+t),py=((i*89+v*t)%h+h)%h;
      ctx.globalAlpha=.38+.22*Math.sin(t*2+i);
      if(fx==='rain'){
        for(let j=0;j<5;j++)ctx.fillRect(px-j,py+j*3,1,3);
      }else if(fx==='leaf'||fx==='petal'){
        ctx.beginPath();ctx.ellipse(px,py,5,2,i+t*1.7,0,Math.PI*2);ctx.fill();
      }else ctx.fillRect(px,py,i%3+1,fx==='fire'?4:2);
    }
    ctx.globalAlpha=1;
    if(t<.82&&!still()){
      const ink=ctx.createLinearGradient(0,0,w,0), edge=t/.82;
      ink.addColorStop(edge,'#21190900');ink.addColorStop(Math.min(1,edge+.22),'#21190999');
      ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);
    }
    if(caption&&ren){
      const title=Object.values(T.CutsceneIllust.CATALOG).find(c=>c.id===id)?.title||'';
      ctx.fillStyle='#17120eda';ctx.fillRect(24,20,206,68);
      ctx.strokeStyle='#ba9555';ctx.strokeRect(27,23,200,62);
      ctx.fillStyle='#992d20';ctx.fillRect(36,31,26,46);
      ['本','紀'].forEach((c,i)=>ren.drawText(ctx,c,49,34+20*i,'#ffe7ba',16,'center',true));
      ren.drawText(ctx,title,74,30,'#ffe2a1',19,'left',true);
      ren.drawText(ctx,place,74,59,'#dfcda4',13,'left');
    }
    ctx.restore();return true;
  }
  function emotion(text){
    if(/悲|泪|殒|死别|遗命|逝|哀|陨|殁|……/.test(text))return 'sad';
    if(/岂敢|杀|贼|怒|斩|休走|受死/.test(text))return 'angry';
    if(/大捷|大喜|幸甚|善哉|太平|喜|胜了|万岁/.test(text))return 'joy';
    return /[！？?!]|报——/.test(text)?'shock':'calm';
  }
  function pose(x,text,time,active=true){
    const mood=emotion(text), t=still()||!active?1:Math.min(1,(time||0)/.4);
    const dx=(x>400?1:-1)*24*(1-t)**3+(mood==='angry'?Math.sin(t*25)*5*(1-t):0);
    const dy=mood==='shock'?-10*Math.sin(t*Math.PI):0;
    return {mood,dx:Math.round(dx),dy:Math.round(dy)};
  }
  function portrait(ctx,ren,gen,x,y,size,text,time,active=true){
    const {mood,dx,dy}=pose(x,text,time,active);
    ctx.save();ctx.translate(dx,dy);
    const gold=mood==='joy';
    ctx.strokeStyle=active?(gold?'#ffdb64':mood==='angry'?'#df6548':'#d8b16d'):'#736451';
    ctx.lineWidth=gold?3:1;
    if(active){ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=gold?16:5;}
    ctx.strokeRect(x-2,y-2,size+4,size+4);ctx.shadowBlur=0;
    ren.drawPortrait(ctx,x,y,size,gen,{breathAmp:0});
    if(!active||mood==='sad'){
      ctx.fillStyle=active?'#17294255':'#0c101977';ctx.fillRect(x,y,size,size);
    }
    ctx.restore();
  }
  T.Staging={shots,camera,draw,emotion,pose,portrait};
})(window.TSG);
