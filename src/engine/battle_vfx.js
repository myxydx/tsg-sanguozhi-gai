(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P4 · 策略动效与命中/格挡克制像素帧演出（SPEC_06 / battle_vfx.js）
  // 铁律：纯整数像素网格、低饱和古风矿物质色板、零全屏闪光、零霓虹径向光晕、零 getImageData
  // ══════════════════════════════════════════════════════════════

  var PAL = {
    ink: '#0E0D0C',
    gold: '#C8A252',
    goldDim: '#8C6D32',
    cinnabar: '#B83B2A',
    ochre: '#C97A3E',
    ember: '#A6542B',
    jade: '#5A8F7B',
    jadeDim: '#3B6153',
    indigo: '#5B768A',
    indigoDim: '#384D5C',
    stone: '#7A6D5C',
    stoneDark: '#4D4438',
    stoneLight: '#A89A86',
    plum: '#3E3245',
    plumDim: '#29202E',
    paper: '#E6DEC8',
    iron: '#6E747A',
  };

  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function pxBox(ctx, x, y, w, h, color, lw) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.5;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }

  function drawLabel(ctx, text, x, y, color, size) {
    if (TSG.Renderer && typeof TSG.Renderer.drawText === 'function') {
      TSG.Renderer.drawText(ctx, text, Math.round(x), Math.round(y), color, size || 13, 'center', true);
    } else if (ctx.fillText) {
      ctx.fillStyle = color;
      ctx.fillText(text, Math.round(x), Math.round(y));
    }
  }

  // 4 帧步进像素演化（0..3）
  function stepFrame(p) {
    return Math.max(0, Math.min(3, Math.floor(p * 4)));
  }

  function drawFire(ctx, cx, cy, p, f) {
    var rise = f * 8;
    // 阶梯式低饱和火舌柱（3 列像素簇）
    var cols = [-18, 0, 18];
    var heights = [20 + f * 6, 30 + f * 8, 18 + ((f + 1) % 3) * 8];
    for (var i = 0; i < cols.length; i++) {
      var bx = cx + cols[i];
      var h = Math.max(10, heights[i] - (f === 3 ? 10 : 0));
      var topY = cy + 18 - h - Math.floor(rise * 0.4);
      pxRect(ctx, bx - 7, topY + 6, 14, h - 6, PAL.cinnabar);
      pxRect(ctx, bx - 5, topY + 2, 10, Math.max(6, h - 10), PAL.ochre);
      pxRect(ctx, bx - 3, topY, 6, Math.max(4, Math.floor(h * 0.45)), PAL.gold);
      if (f <= 2) pxRect(ctx, bx - 1, topY + 2, 2, 4, PAL.paper);
    }
    // 火星像素粒
    var sparks = [[-26, -12], [-10, -28], [6, -24], [24, -14], [-4, -36], [14, -32]];
    for (var s = 0; s < sparks.length; s++) {
      var sp = sparks[s];
      var sx = cx + sp[0] + (s % 2 === 0 ? -f * 2 : f * 2);
      var sy = cy + sp[1] - f * 6;
      pxRect(ctx, sx, sy, s % 2 === 0 ? 4 : 3, s % 2 === 0 ? 4 : 3, s % 3 === 0 ? PAL.gold : PAL.ochre);
    }
  }

  function drawWater(ctx, cx, cy, p, f) {
    var shift = (f - 1) * 10;
    var bandH = f === 3 ? 12 : 24;
    var baseY = cy + 12 - bandH;
    // 靛蓝阶梯像素浪带
    pxRect(ctx, cx - 44 + shift * 0.3, baseY + 6, 88, bandH - 2, PAL.indigoDim);
    pxRect(ctx, cx - 38 + shift * 0.5, baseY + 2, 76, Math.max(8, bandH - 8), PAL.indigo);
    // 像素浪峰与宣纸白浪花
    for (var i = -3; i <= 3; i++) {
      var wx = cx + i * 12 + shift * 0.4;
      var wy = baseY - (((i + f) % 2 === 0) ? 6 : 2);
      pxRect(ctx, wx - 4, wy, 8, 5, PAL.indigo);
      pxRect(ctx, wx - 2, wy - 2, 5, 3, PAL.paper);
    }
    // 飞溅水沫像素块
    for (var d = 0; d < 6; d++) {
      var dx = cx + (d - 2.5) * 14 + shift * 0.3;
      var dy = baseY - 8 - ((d + f) % 3) * 6;
      pxRect(ctx, dx, dy, 3, 3, PAL.paper);
    }
  }

  function drawRock(ctx, cx, cy, p, f) {
    var rocks = [
      { ox: -28, oy: -54, sz: 18 },
      { ox: 2, oy: -68, sz: 22 },
      { ox: -8, oy: -42, sz: 16 },
    ];
    var drop = Math.min(1, f / 2) * 52;
    for (var i = 0; i < rocks.length; i++) {
      var rk = rocks[i];
      var rx = cx + rk.ox;
      var ry = cy + rk.oy + drop + (f === 3 ? 6 : 0);
      if (f < 2) pxRect(ctx, rx + 2, ry - 12, rk.sz - 4, 10, 'rgba(122, 109, 92, 0.35)');
      pxRect(ctx, rx, ry, rk.sz, rk.sz, PAL.stoneDark);
      pxRect(ctx, rx + 2, ry + 2, rk.sz - 5, rk.sz - 5, PAL.stone);
      pxRect(ctx, rx + 3, ry + 3, 5, 4, PAL.stoneLight);
    }
    if (f >= 2) {
      var spread = (f - 1) * 14;
      for (var d = 0; d < 8; d++) {
        var ang = (d / 8) * Math.PI * 2;
        pxRect(ctx, cx + Math.cos(ang) * spread, cy + 12 + Math.sin(ang) * (spread * 0.4), 5, 4, d % 2 === 0 ? PAL.stoneLight : PAL.stone);
      }
    }
  }

  function drawHeal(ctx, cx, cy, p, f) {
    var pad = 16 + f * 7;
    pxBox(ctx, cx - pad, cy - Math.floor(pad * 0.65), pad * 2, Math.floor(pad * 1.3), PAL.jade, 2);
    pxBox(ctx, cx - Math.floor(pad * 0.6), cy - Math.floor(pad * 0.4), Math.floor(pad * 1.2), Math.floor(pad * 0.8), PAL.paper, 1);
    // 4 枚上升青玉十字微尘
    var offsets = [[-22, -4], [22, -10], [-10, -20], [14, -22]];
    for (var i = 0; i < offsets.length; i++) {
      var hx = cx + offsets[i][0];
      var hy = cy + offsets[i][1] - f * 5;
      var col = (i + f) % 2 === 0 ? PAL.jade : PAL.paper;
      pxRect(ctx, hx - 1, hy - 4, 3, 9, col);
      pxRect(ctx, hx - 4, hy - 1, 9, 3, col);
    }
  }

  function drawMind(ctx, cx, cy, p, f) {
    // 旋转漆金像素八卦断环（4 帧方角切换，无平滑霓虹环）
    var r = 18 + f * 4;
    var segs = [
      [cx - r, cy - r, 10, 3],
      [cx + r - 10, cy - r, 10, 3],
      [cx - r, cy + r - 3, 10, 3],
      [cx + r - 10, cy + r - 3, 10, 3],
      [cx - r, cy - r, 3, 10],
      [cx + r - 3, cy - r, 3, 10],
      [cx - r, cy + r - 10, 3, 10],
      [cx + r - 3, cy + r - 10, 3, 10],
    ];
    for (var i = 0; i < segs.length; i++) {
      if ((i + f) % 2 === 0) pxRect(ctx, segs[i][0], segs[i][1], segs[i][2], segs[i][3], PAL.gold);
      else pxRect(ctx, segs[i][0], segs[i][1], segs[i][2], segs[i][3], PAL.goldDim);
    }
    drawLabel(ctx, '？', cx, cy - 12 - f * 3, PAL.gold, 16);
  }

  function drawDark(ctx, cx, cy, p, f) {
    var sz = 52 - f * 4;
    var half = Math.floor(sz * 0.5);
    pxRect(ctx, cx - half, cy - half, sz, sz, 'rgba(62, 50, 69, 0.55)');
    pxBox(ctx, cx - half, cy - half, sz, sz, PAL.goldDim, 1.5);
    // 阶梯像素交叉符纹
    for (var k = -3; k <= 3; k++) {
      pxRect(ctx, cx + k * 5 - 2, cy + k * 5 - 2, 4, 4, k % 2 === 0 ? PAL.gold : PAL.paper);
      pxRect(ctx, cx + k * 5 - 2, cy - k * 5 - 2, 4, 4, k % 2 === 0 ? PAL.paper : PAL.goldDim);
    }
  }

  function drawShield(ctx, cx, cy, p, f) {
    var pad = 22 + f * 3;
    pxBox(ctx, cx - pad, cy - pad, pad * 2, pad * 2, PAL.gold, 2);
    pxBox(ctx, cx - 16, cy - 16, 32, 32, PAL.paper, 1);
    pxRect(ctx, cx - 2, cy - pad - 2, 4, 4, PAL.gold);
    pxRect(ctx, cx - 2, cy + pad - 2, 4, 4, PAL.gold);
    pxRect(ctx, cx - pad - 2, cy - 2, 4, 4, PAL.gold);
    pxRect(ctx, cx + pad - 2, cy - 2, 4, 4, PAL.gold);
  }

  function drawGuard(ctx, cx, cy, p, f) {
    var pad = 16 + f * 5;
    pxRect(ctx, cx - 12, cy - 16, 24, 32, 'rgba(14, 13, 12, 0.62)');
    pxBox(ctx, cx - 12, cy - 16, 24, 32, PAL.gold, 2);
    pxRect(ctx, cx - 2, cy - 10, 4, 20, PAL.goldDim);
    pxRect(ctx, cx - 8, cy - 2, 16, 4, PAL.goldDim);
    pxBox(ctx, cx - pad, cy - pad, pad * 2, pad * 2, PAL.goldDim, 1);
    // 四角暗金火花
    var sp = 14 + f * 6;
    pxRect(ctx, cx - sp, cy - sp, 4, 4, PAL.paper);
    pxRect(ctx, cx + sp - 4, cy - sp, 4, 4, PAL.gold);
    pxRect(ctx, cx - sp, cy + sp - 4, 4, 4, PAL.gold);
    pxRect(ctx, cx + sp - 4, cy + sp - 4, 4, 4, PAL.paper);
    drawLabel(ctx, '格挡', cx, cy - 34 - f * 3, PAL.gold, 13);
  }

  function drawArmorBreak(ctx, cx, cy, p, f) {
    // 裂纹像素线 + 飞溅暗铁甲片
    var spread = 8 + f * 9;
    pxRect(ctx, cx - 8, cy - 8, 16, 16, 'rgba(184, 59, 42, 0.45)');
    var rays = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (var r = 0; r < rays.length; r++) {
      var rx = rays[r][0], ry = rays[r][1];
      for (var st = 0; st < 3; st++) {
        pxRect(ctx, cx + rx * (4 + st * 6), cy + ry * (4 + st * 5), 4, 4, st === 0 ? PAL.gold : PAL.cinnabar);
      }
      // 飞溅甲片
      pxRect(ctx, cx + rx * spread, cy + ry * (spread - 2) + f * f, 6, 5, r % 2 === 0 ? PAL.iron : PAL.stoneLight);
    }
  }

  function drawThrust(ctx, cx, cy, fx, f) {
    var dir = fx.dir || 1;
    var len = 36 + f * 12;
    var sx = cx - dir * Math.floor(len * 0.6);
    var ex = cx + dir * Math.floor(len * 0.4);
    var minX = Math.min(sx, ex);
    pxRect(ctx, minX, cy - 3, Math.abs(ex - sx), 6, PAL.goldDim);
    pxRect(ctx, minX + 4, cy - 2, Math.max(8, Math.abs(ex - sx) - 8), 4, PAL.gold);
    pxRect(ctx, ex - dir * 6, cy - 1, 10, 2, PAL.paper);
    // 刺击点竖向像素短线
    pxRect(ctx, ex, cy - 10 - f * 2, 2, 20 + f * 4, PAL.paper);
    pxRect(ctx, ex + dir * (4 + f * 4), cy - 6, 4, 2, PAL.gold);
    pxRect(ctx, ex + dir * (4 + f * 4), cy + 4, 4, 2, PAL.gold);
  }

  function drawSlash(ctx, cx, cy, p, f) {
    // 4 帧阶梯像素弯月刀弧（右上 -> 左下斜劈）+ 宣纸十字刃芒
    var startStep = Math.max(-3, -3 + f);
    var endStep = Math.min(3, f);
    for (var s = startStep; s <= endStep + 1; s++) {
      var x = cx + s * 8 - 4;
      var y = cy - s * 7 + (s === 0 ? -4 : 0);
      pxRect(ctx, x, y, 8, 6, PAL.goldDim);
      pxRect(ctx, x + 2, y + 1, 5, 4, PAL.gold);
      if (s === endStep) pxRect(ctx, x + 2, y + 1, 3, 3, PAL.paper);
    }
    // 中心十字刃芒
    var arm = Math.max(4, 14 - f * 3);
    pxRect(ctx, cx - arm, cy - 1, arm * 2, 2, PAL.paper);
    pxRect(ctx, cx - 1, cy - arm, 2, arm * 2, PAL.paper);
    // 克制火星颗粒
    pxRect(ctx, cx - 14 - f * 4, cy - 12 - f * 3, 3, 3, PAL.gold);
    pxRect(ctx, cx + 12 + f * 4, cy + 10 + f * 3, 3, 3, PAL.ochre);
  }

  function drawSynergy(ctx, cx, cy, fx, p, f) {
    var x1 = (typeof fx.x1 === 'number') ? fx.x1 : (cx - 56);
    var y1 = (typeof fx.y1 === 'number') ? fx.y1 : (cy + 12);
    var x2 = (typeof fx.x2 === 'number') ? fx.x2 : (cx + 56);
    var y2 = (typeof fx.y2 === 'number') ? fx.y2 : (cy - 12);
    var midX = (x1 + x2) * 0.5;
    var midY = (y1 + y2) * 0.5 - 38;
    var col = fx.color || PAL.gold;

    // 10 点阶梯像素虚线弧连接双将
    var dots = 10;
    for (var i = 0; i <= dots; i++) {
      var u = i / dots;
      var inv = 1 - u;
      var bx = inv * inv * x1 + 2 * inv * u * midX + u * u * x2;
      var by = inv * inv * y1 + 2 * inv * u * midY + u * u * y2;
      var active = Math.abs(i - (f * 3)) <= 1;
      pxRect(ctx, bx - 2, by - 2, active ? 5 : 3, active ? 5 : 3, active ? PAL.paper : col);
    }
    pxBox(ctx, x1 - 7, y1 - 7, 14, 14, col, 1.5);
    pxBox(ctx, x2 - 7, y2 - 7, 14, 14, col, 1.5);
  }

  TSG.BattleVFX = {
    PALETTE: PAL,
    SUPPORTED_TYPES: ['fire', 'water', 'rock', 'heal', 'mind', 'dark', 'shield', 'slash', 'thrust', 'guard', 'armorBreak', 'synergy'],

    draw: function (ctx, fx) {
      if (!ctx || !fx) return false;
      var p = Math.max(0, Math.min(1, typeof fx.progress === 'number' ? fx.progress : 0));
      if(fx.still)p=.48;
      var f = stepFrame(p);
      var cx = Math.round(fx.x || 0);
      var cy = Math.round(fx.y || 0);
      var type = fx.type || 'slash';
      var alpha = Math.max(0.2, 1 - p * 0.45);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha *= alpha;

      const light=({fire:'#ff862f',water:'#7fdfff',heal:'#8effc7',rock:'#ebbd78',flash:'#ffedc3',mind:'#d6adff',slash:'#ffe8b1'})[type];
      if(light){
        ctx.save();
        ctx.shadowColor=light;
        ctx.shadowBlur=fx.chain?22:9;
        ctx.globalAlpha*=fx.chain ? .85 : .48;
        const radius=12+f*6;
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4;
          const x=cx+Math.round(radius*Math.cos(angle));
          const y=cy+Math.round(radius*Math.sin(angle)*.55);
          pxRect(ctx,x-3,y,7,2,light);
          if(type==='heal'||type==='flash')pxRect(ctx,x,y-3,2,8,'#fffbe3');
          if(type==='rock')pxRect(ctx,x+2,y+2,4,4,'#563c29');
          if(type==='water')pxRect(ctx,x,y-4,2,3,'#f0ffff');
          if(type==='fire')pxRect(ctx,x,y-8-f*4,3,8+f*4,light);
        }
        ctx.restore();
      }
      if (type === 'fire') {
        if(fx.chain){
          ctx.shadowColor='#ff650e';ctx.shadowBlur=14;
          drawFire(ctx,cx-37,cy+8,p,(f+1)%4);
          drawFire(ctx,cx+36,cy+5,p,(f+2)%4);
        }
        drawFire(ctx,cx,cy,p,f);
      }
      else if(type==='flash'){
        pxRect(ctx,cx-24,cy-1,48,3,'#fff6d5');
        pxRect(ctx,cx-1,cy-26,3,52,'#fff6d5');
      }
      else if (type === 'water') drawWater(ctx, cx, cy, p, f);
      else if (type === 'rock') drawRock(ctx, cx, cy, p, f);
      else if (type === 'heal') drawHeal(ctx, cx, cy, p, f);
      else if (type === 'mind') drawMind(ctx, cx, cy, p, f);
      else if (type === 'dark') drawDark(ctx, cx, cy, p, f);
      else if (type === 'shield') drawShield(ctx, cx, cy, p, f);
      else if (type === 'guard') drawGuard(ctx, cx, cy, p, f);
      else if (type === 'armorBreak') drawArmorBreak(ctx, cx, cy, p, f);
      else if (type === 'thrust') drawThrust(ctx, cx, cy, fx, f);
      else if (type === 'synergy') drawSynergy(ctx, cx, cy, fx, p, f);
      else if (type === 'formation') {
        var rF = 24 + f * 12;
        pxBox(ctx, cx - rF, cy - Math.round(rF * 0.55), rF * 2, Math.round(rF * 1.1), PAL.gold, 2);
        pxBox(ctx, cx - Math.round(rF * 0.72), cy - Math.round(rF * 0.38), Math.round(rF * 1.44), Math.round(rF * 0.76), PAL.paper, 1);
        for (var fi = 0; fi < 8; fi++) {
          var fa = (fi / 8) * Math.PI * 2 + p * 0.6;
          pxRect(ctx, cx + Math.cos(fa) * rF - 2, cy + Math.sin(fa) * (rF * 0.55) - 2, 4, 4, fi % 2 === 0 ? PAL.gold : PAL.paper);
        }
        if (fx.label) drawLabel(ctx, fx.label, cx, cy - 34 - f * 2, PAL.gold, 14);
      }
      else drawSlash(ctx, cx, cy, p, f);

      // GPT #6 · 会心朱砂红 + 宣纸金像素冲击线（纯整数像素，零霓虹）
      if (fx.crit) {
        var spreadC = 14 + f * 10;
        for (var ci = 0; ci < 6; ci++) {
          var ca = (ci / 6) * Math.PI * 2 + 0.35;
          var x1 = cx + Math.cos(ca) * spreadC;
          var y1 = cy + Math.sin(ca) * (spreadC * 0.65);
          pxRect(ctx, x1 - 4, y1 - 1, 8, 2, ci % 2 === 0 ? PAL.cinnabar : PAL.gold);
          pxRect(ctx, x1 - 1, y1 - 4, 2, 8, ci % 2 === 0 ? PAL.gold : PAL.paper);
        }
        pxRect(ctx, cx - 26 + f * 4, cy - 2, 52 - f * 8, 3, PAL.cinnabar);
        pxRect(ctx, cx - 18 + f * 3, cy - 1, 36 - f * 6, 1, PAL.paper);
      }

      ctx.restore();
      return true;
    },

    // 克制像素羽箭与漆金/青玉符印弹道（取代高亮圆球）
    drawProjectile: function (ctx, projType, px, py, dir, color) {
      if (!ctx) return false;
      var d = dir >= 0 ? 1 : -1;
      var x = Math.round(px);
      var y = Math.round(py);
      var col = color || PAL.gold;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (projType === 'arrow') {
        pxRect(ctx, x - d * 12, y - 1, 18, 2, col);
        pxRect(ctx, x + d * 4, y - 2, 5, 4, PAL.paper);
        // 尾羽
        pxRect(ctx, x - d * 14, y - 3, 4, 2, PAL.cinnabar);
        pxRect(ctx, x - d * 14, y + 1, 4, 2, PAL.cinnabar);
      } else {
        // 像素方印符弹
        pxRect(ctx, x - 6, y - 6, 12, 12, PAL.ink);
        pxBox(ctx, x - 6, y - 6, 12, 12, col, 1.5);
        pxRect(ctx, x - 2, y - 2, 4, 4, PAL.paper);
        pxRect(ctx, x - d * 10, y - 1, 4, 2, col);
      }
      ctx.restore();
      return true;
    },
  };
})();
