(function (root) {
  'use strict';

  var TSG = root.TSG = root.TSG || {};
  var round = Math.round;
  var PI = Math.PI;
  var TAU = PI * 2;

  function palette() {
    var p = TSG.UI_PALETTE || {};
    return {
      red: p.cinnabar || p.CINNABAR || p.red || p.RED || '#B83B2A',
      gold: p.gold || p.GOLD || p.paperGold || p.PAPER_GOLD || '#C8A252',
      jade: p.jade || p.JADE || p.green || p.GREEN || '#5A8F7B',
      water: p.water || p.WATER || p.blue || p.BLUE || '#4A7C8C',
      ink: p.ink || p.INK || p.black || p.BLACK || '#151412',
      ivory: p.ivory || p.IVORY || p.paper || p.PAPER || p.white || '#E6DEC8'
    };
  }

  function clamp01(value) {
    value = Number(value);
    return isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  }

  function offset(dx, dy) {
    return { dx: round(dx) || 0, dy: round(dy) || 0 };
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), Math.max(1, round(w)), Math.max(1, round(h)));
  }

  // 使用整数像素逐点绘制，避免斜线产生半透明边缘。
  function line(ctx, x0, y0, x1, y1, color, size) {
    x0 = round(x0);
    y0 = round(y0);
    x1 = round(x1);
    y1 = round(y1);
    size = Math.max(1, round(size || 1));
    var dx = Math.abs(x1 - x0);
    var sx = x0 < x1 ? 1 : -1;
    var dy = -Math.abs(y1 - y0);
    var sy = y0 < y1 ? 1 : -1;
    var err = dx + dy;
    var e2;
    ctx.fillStyle = color;
    while (true) {
      ctx.fillRect(x0, y0, size, size);
      if (x0 === x1 && y0 === y1) break;
      e2 = err * 2;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function cross(ctx, x, y, radius, color) {
    radius = Math.max(1, round(radius));
    rect(ctx, x - radius, y, radius * 2 + 1, 1, color);
    rect(ctx, x, y - radius, 1, radius * 2 + 1, color);
  }

  // 数值 phase 为 0 至 1 的攻击进度。左侧向右，右侧向左。
  // 字符串 phase 可直接指定动作阶段，hit 和 hurt 表示受击。
  function getStrikeOffset(phase, side) {
    var dir = side === 'enemy' || side === 'right' || side === -1 ? -1 : 1;
    if (typeof phase === 'string') {
      switch (phase) {
        case 'windup': return offset(-2 * dir, 0);
        case 'strike':
        case 'attack':
        case 'lunge': return offset(9 * dir, -1);
        case 'hit':
        case 'hurt':
        case 'recoil': return offset(-4 * dir, 0);
        case 'recover': return offset(3 * dir, 0);
        default: return offset(0, 0);
      }
    }
    var t = clamp01(phase);
    var d;
    if (t < 0.16) {
      d = -2 * t / 0.16;
    } else if (t < 0.36) {
      d = -2 + 11 * (t - 0.16) / 0.20;
    } else if (t < 0.46) {
      d = 9;
    } else {
      d = 9 * Math.pow((1 - t) / 0.54, 2);
    }
    return offset(dir * d, d > 5 ? -1 : 0);
  }

  function getCritHitstopMs() {
    return 75;
  }

  // timerMs 为剩余震屏毫秒数，普通命中 90ms，暴击 150ms。
  function getShakeOffset(timerMs, isCrit, reducedShake) {
    var remaining = Number(timerMs);
    if (reducedShake || !isFinite(remaining) || remaining <= 0) return offset(0, 0);
    var duration = isCrit ? 150 : 90;
    remaining = Math.min(duration, remaining);
    var frame = ((duration - remaining) / 12) | 0;
    var xs = [1, -1, 1, -1, 0, 1, -1, 0];
    var ys = [-1, 1, 0, -1, 1, 0, 1, -1];
    var strength = (isCrit ? 4 : 2) * remaining / duration;
    return offset(xs[frame % 8] * strength, ys[frame % 8] * strength * 0.65);
  }

  function drawHitFlash(ctx, x, y, progress, isCrit) {
    var t = clamp01(progress);
    if (!ctx || t >= 1 || !isFinite(x) || !isFinite(y)) return;
    x = round(x);
    y = round(y);
    var c = palette();
    var radius = round((isCrit ? 14 : 9) * (0.45 + 0.55 * Math.sin(PI * t)));
    var i, a, inner, outer, reach;
    ctx.save();
    try {
      ctx.imageSmoothingEnabled = false;
      var alpha = ctx.globalAlpha;
      ctx.globalAlpha = alpha * (1 - t);
      if (isCrit) {
        reach = round(12 + 15 * t);
        line(ctx, x - reach, y + round(reach * 0.72), x + reach, y - round(reach * 0.72), c.red, 3);
        line(ctx, x - reach + 5, y + round(reach * 0.72) + 3, x + reach - 3, y - round(reach * 0.72) + 2, c.red, 1);
        line(ctx, x - reach + 3, y + round(reach * 0.72) - 4, x + reach - 6, y - round(reach * 0.72) - 2, c.red, 1);
      }
      for (i = 0; i < 8; i++) {
        a = i * PI / 4;
        inner = round(radius * t);
        outer = radius + (i % 2 === 0 ? 3 : 0);
        line(ctx, x + round(Math.cos(a) * inner), y + round(Math.sin(a) * inner), x + round(Math.cos(a) * outer), y + round(Math.sin(a) * outer), i % 2 ? c.gold : c.ivory, 1);
      }
      if (t < 0.55) {
        ctx.globalAlpha = alpha * (1 - t / 0.55);
        var core = Math.max(1, round((isCrit ? 5 : 3) * (1 - t)));
        rect(ctx, x - core, y - core, core * 2 + 1, core * 2 + 1, c.ivory);
        cross(ctx, x, y, core + 3, c.gold);
      }
    } finally {
      ctx.restore();
    }
  }

  function drawFire(ctx, x, y, t, c) {
    var frame = round(t * 12);
    var i, j, px, py, height, width, drift, u;
    for (i = 0; i < 7; i++) {
      px = x + (i - 3) * 4;
      height = round((13 + (3 - Math.abs(i - 3)) * 4 + ((i * 7 + frame * 3) % 7)) * (0.4 + 0.6 * Math.sin(PI * t)));
      for (j = 0; j < height; j += 2) {
        u = j / height;
        drift = round(Math.sin(frame * 0.8 + i * 2 + j * 0.28) * (1 + 2 * u));
        width = Math.max(1, round(5 * (1 - u)));
        py = y + 5 - j - round(t * 5);
        rect(ctx, px + drift - round(width / 2), py, width, 2, c.red);
        if (u < 0.48 && i % 2 === 0) rect(ctx, px + drift, py, 2, 2, c.gold);
      }
    }
    for (i = 0; i < 9; i++) {
      u = (t + i * 0.137) % 1;
      px = x + ((i * 11) % 27) - 13 + round(Math.sin(u * TAU + i) * 3);
      py = y - 7 - round(u * 28);
      rect(ctx, px, py, 1 + (i % 2), 2, i % 3 ? c.red : c.gold);
    }
  }

  function drawWater(ctx, x, y, t, c) {
    var i, j, u, rx, ry, a, px, py, lastX, lastY;
    var alpha = ctx.globalAlpha;
    for (i = 0; i < 3; i++) {
      u = (t + i / 3) % 1;
      rx = round(4 + u * 22);
      ry = round(2 + u * 8);
      ctx.globalAlpha = alpha * (1 - u * 0.65);
      lastX = x + rx;
      lastY = y + 3;
      for (j = 1; j <= 40; j++) {
        a = j * TAU / 40;
        px = x + round(Math.cos(a) * rx);
        py = y + 3 + round(Math.sin(a) * ry);
        line(ctx, lastX, lastY, px, py, j > 23 && j < 30 ? c.ivory : c.water, 1);
        lastX = px;
        lastY = py;
      }
    }
    ctx.globalAlpha = alpha;
    for (i = 0; i < 8; i++) {
      u = (t + i * 0.113) % 1;
      px = x + round((i % 2 ? 1 : -1) * (4 + u * (9 + i)));
      py = y - round(4 * u * (1 - u) * (10 + (i % 4) * 3));
      rect(ctx, px, py, 2, 3, c.water);
      rect(ctx, px, py, 1, 1, c.ivory);
    }
  }

  function drawHeal(ctx, x, y, t, c) {
    var i, u, px, py, r;
    var alpha = ctx.globalAlpha;
    for (i = 0; i < 14; i++) {
      u = (t + i * 0.071) % 1;
      px = x + ((i * 17) % 31) - 15 + round(Math.sin(u * TAU + i) * 3);
      py = y + 10 - round(u * 38);
      ctx.globalAlpha = alpha * Math.sin(PI * u);
      r = 1 + (i % 3);
      if (i % 3 === 0) {
        cross(ctx, px, py, r + 1, c.jade);
        rect(ctx, px, py, 1, 1, c.ivory);
      } else {
        rect(ctx, px, py, r, r, c.jade);
      }
    }
    ctx.globalAlpha = alpha;
    var size = round(4 + Math.sin(PI * t) * 3);
    var cy = y - round(t * 12);
    rect(ctx, x - 1, cy - size, 3, size * 2 + 1, c.jade);
    rect(ctx, x - size, cy - 1, size * 2 + 1, 3, c.jade);
    cross(ctx, x, cy, size - 2, c.ivory);
  }

  function point(x, y, radius, angle) {
    return { x: x + round(Math.cos(angle) * radius), y: y + round(Math.sin(angle) * radius) };
  }

  function connect(ctx, a, b, color, size) {
    line(ctx, a.x, a.y, b.x, b.y, color, size);
  }

  function drawBagua(ctx, x, y, radius, c) {
    var i, j, a, b, p, q, cx, cy, tx, ty, bits;
    var trigrams = [7, 3, 5, 1, 0, 4, 2, 6];
    for (i = 0; i < 8; i++) {
      a = -PI / 2 + i * PI / 4;
      b = a - PI / 8;
      p = point(x, y, radius, b);
      q = point(x, y, radius, b + PI / 4);
      connect(ctx, p, q, c.gold, 1);
      p = point(x, y, radius - 9, b);
      q = point(x, y, radius - 9, b + PI / 4);
      connect(ctx, p, q, c.gold, 1);
      tx = -Math.sin(a);
      ty = Math.cos(a);
      bits = trigrams[i];
      for (j = 0; j < 3; j++) {
        cx = x + round(Math.cos(a) * (radius - 8 + j * 2));
        cy = y + round(Math.sin(a) * (radius - 8 + j * 2));
        if ((bits >> j) & 1) {
          line(ctx, cx - round(tx * 3), cy - round(ty * 3), cx + round(tx * 3), cy + round(ty * 3), c.gold, 1);
        } else {
          line(ctx, cx - round(tx * 3), cy - round(ty * 3), cx - round(tx * 2), cy - round(ty * 2), c.gold, 1);
          line(ctx, cx + round(tx * 2), cy + round(ty * 2), cx + round(tx * 3), cy + round(ty * 3), c.gold, 1);
        }
      }
    }
  }

  function drawFormation(ctx, x, y, t, c, opts) {
    var radius = round(9 + 6 * Math.sin(PI * t));
    var nodes = [];
    var center = { x: x, y: y };
    var i, p;
    for (i = 0; i < 4; i++) {
      nodes.push(point(x, y, radius, -PI / 2 + i * PI / 2));
    }
    for (i = 0; i < nodes.length; i++) {
      p = nodes[i];
      connect(ctx, p, nodes[(i + 1) % 4], c.gold, 1);
      connect(ctx, p, center, c.gold, 1);
    }
    if (opts && opts.isZhuge) {
      drawBagua(ctx, x, y, radius + 15, c);
    }
    for (i = 0; i < nodes.length; i++) {
      p = nodes[i];
      rect(ctx, p.x - 2, p.y - 2, 5, 5, c.ink);
      rect(ctx, p.x - 1, p.y - 1, 3, 3, c.gold);
      rect(ctx, p.x, p.y, 1, 1, c.ivory);
    }
    rect(ctx, x - 2, y - 2, 5, 5, c.gold);
    cross(ctx, x, y, 3, c.ivory);
  }

  function drawStrategyFX(ctx, type, x, y, progress, opts) {
    var t = clamp01(progress);
    if (!ctx || t <= 0 || t >= 1 || !isFinite(x) || !isFinite(y)) return;
    x = round(x);
    y = round(y);
    var c = palette();
    ctx.save();
    try {
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha *= Math.min(1, t * 6, (1 - t) * 5);
      switch (type) {
        case 'fire':
          drawFire(ctx, x, y, t, c);
          break;
        case 'water':
          drawWater(ctx, x, y, t, c);
          break;
        case 'heal':
          drawHeal(ctx, x, y, t, c);
          break;
        case 'formation':
          drawFormation(ctx, x, y, t, c, opts);
          break;
      }
    } finally {
      ctx.restore();
    }
  }

  // 接口约定基于本任务说明，尚未在目标项目中运行验证。
  TSG.BattleVFX = {
    getStrikeOffset: getStrikeOffset,
    getCritHitstopMs: getCritHitstopMs,
    getShakeOffset: getShakeOffset,
    drawHitFlash: drawHitFlash,
    drawStrategyFX: drawStrategyFX
  };
})(window);

