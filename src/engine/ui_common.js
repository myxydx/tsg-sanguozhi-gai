(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // 公共代码基础设施与 UI 统一规范（#1, #2, #4, #5, #6, #7, #25, #26, #27, #28）
  // 零依赖原生 JS IIFE · 100% file:// 离线直开兼容
  // ══════════════════════════════════════════════════════════════

  // #3, #26 · 集中布局常量与三档固定字号层级（标题 / 正文 / 辅助）
  TSG.LAYOUT = {
    TOP_BAR_H: 42,
    BOTTOM_BOX_H: 144,
    PORTRAIT_DLG: 96,
    PORTRAIT_CMD: 64,
    LETTERBOX_H: 32,
  };
  TSG.FONT_SIZES = {
    title: 18,
    body: 14,
    meta: 11,
  };

  // #4 · 分级调试日志（替代静默空 catch，线上静默不崩屏）
  TSG.warnLog = function (tag, msg, err) {
    if (TSG.DEBUG && typeof console !== 'undefined' && console.warn) {
      console.warn('[TSG:' + tag + '] ' + msg, err || '');
    }
  };

  // #1 · 切场景瞬态状态统一清零入口
  TSG.resetSceneTransientState = function () {
    if (TSG.FocusStack && typeof TSG.FocusStack.clear === 'function') {
      TSG.FocusStack.clear();
    }
    if (TSG.UIHitbox && typeof TSG.UIHitbox.clear === 'function') {
      TSG.UIHitbox.clear();
    }
    if (TSG.Game && TSG.Game.heldKeys) {
      Object.keys(TSG.Game.heldKeys).forEach(function (k) { TSG.Game.heldKeys[k] = false; });
    }
  };

  // Epic E2 · 确定性 Mulberry32 PRNG 与状态规范化哈希（供自动化回放与回归定位）
  TSG.Deterministic = {
    createRng: function (seed) {
      var a = (seed >>> 0) || 42;
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    hashState: function (obj) {
      var s = JSON.stringify(obj || {});
      var h = 2166136261;
      for (var i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return ('00000000' + h.toString(16)).slice(-8);
    },
  };

  // Epic E4 · 轻量声明式盒模型排版器（Flex-Lite：自动算边距、网格与热区，消除坐标硬编码）
  TSG.BoxLayout = {
    row: function (x, y, w, h, count, gap) {
      var g = gap || 0;
      var n = Math.max(1, count || 1);
      var itemW = Math.floor((w - g * (n - 1)) / n);
      var rects = [];
      for (var i = 0; i < n; i++) {
        rects.push({ x: Math.round(x + i * (itemW + g)), y: Math.round(y), w: itemW, h: Math.round(h) });
      }
      return rects;
    },
    col: function (x, y, w, h, count, gap) {
      var g = gap || 0;
      var n = Math.max(1, count || 1);
      var itemH = Math.floor((h - g * (n - 1)) / n);
      var rects = [];
      for (var i = 0; i < n; i++) {
        rects.push({ x: Math.round(x), y: Math.round(y + i * (itemH + g)), w: Math.round(w), h: itemH });
      }
      return rects;
    },
  };

  // #2 · 公共列表滚动视窗与热区注册助手
  TSG.ListNav = {
    calcWindow: function (total, idx, visible) {
      var vis = Math.max(1, visible || 8);
      var clampedIdx = total > 0 ? Math.max(0, Math.min(total - 1, idx || 0)) : 0;
      var start = Math.max(0, Math.min(Math.max(0, total - vis), clampedIdx - Math.floor(vis / 2)));
      if (total <= vis) start = 0;
      return { idx: clampedIdx, start: start, count: Math.min(vis, Math.max(0, total - start)) };
    },
    registerRows: function (prefix, x, y, w, rowH, start, count, onPick) {
      if (!TSG.UIHitbox || typeof TSG.UIHitbox.register !== 'function') return;
      for (var i = 0; i < count; i++) {
        (function (realIdx, ry) {
          TSG.UIHitbox.register(prefix + '_' + realIdx, x, ry, w, rowH, function () {
            if (typeof onPick === 'function') onPick(realIdx);
          });
        })(start + i, y + i * rowH);
      }
    },
  };

  // #5, #6, #7, #25, #26, #27, #28 · 全局 UI 统一绘制与排版原语
  var NO_LINE_START = /^[，。！？；：、》」』）】\.,!\?;:\)\]]/;

  TSG.UICommon = {
    // #27 · 统一菜单三态明度与描边规范
    STATE_COLORS: {
      normal:   { bg: 'rgba(14, 13, 12, 0.82)', border: '#6A5B3A', text: '#E6DEC8' },
      selected: { bg: 'rgba(200, 162, 82, 0.24)', border: '#D8B36A', text: '#FFD85A' },
      disabled: { bg: 'rgba(14, 13, 12, 0.55)', border: '#3A342C', text: '#6E685C' },
    },

    // #5 · 统一底栏按键提示格式：[键位] 动词
    formatHint: function (pairs) {
      if (!Array.isArray(pairs)) return '';
      return pairs.map(function (p) {
        return '[' + p[0] + '] ' + p[1];
      }).join('   ');
    },

    // #7 · 统一模态弹窗深墨焦点遮罩
    drawModalBackdrop: function (ctx, W, H, alpha) {
      ctx.fillStyle = 'rgba(11, 14, 20, ' + (typeof alpha === 'number' ? alpha : 0.72) + ')';
      ctx.fillRect(0, 0, Math.round(W), Math.round(H));
    },

    // #6, #25 · 纯整数像素双线古风框（零 0.5px 非整数缩放发虚）
    drawFrame: function (ctx, x, y, w, h, opts) {
      var o = opts || {};
      var ix = Math.round(x), iy = Math.round(y), iw = Math.round(w), ih = Math.round(h);
      var outer = o.border || '#D8B36A';
      var inner = o.inner || '#4A3C26';
      var bg = o.bg || 'rgba(11, 14, 20, 0.92)';
      ctx.fillStyle = bg;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = outer;
      ctx.fillRect(ix, iy, iw, 2);
      ctx.fillRect(ix, iy + ih - 2, iw, 2);
      ctx.fillRect(ix, iy, 2, ih);
      ctx.fillRect(ix + iw - 2, iy, 2, ih);
      ctx.fillStyle = inner;
      ctx.fillRect(ix + 3, iy + 3, iw - 6, 1);
      ctx.fillRect(ix + 3, iy + ih - 4, iw - 6, 1);
      ctx.fillRect(ix + 3, iy + 3, 1, ih - 6);
      ctx.fillRect(ix + iw - 4, iy + 3, 1, ih - 6);
    },

    // #26 · 固定宽度右对齐数字格式化，避免战斗/属性数字横向跳动
    formatNum: function (n, width) {
      var s = String(Math.round(Number(n) || 0));
      var w = width || 4;
      while (s.length < w) s = ' ' + s;
      return s;
    },

    // #28 · 中文标点避头尾断行器（消除行首孤立标点与截字）
    wrapCJK: function (text, maxChars) {
      var str = String(text || '');
      var limit = Math.max(8, maxChars || 28);
      var lines = [];
      var cur = '';
      for (var i = 0; i < str.length; i++) {
        var ch = str[i];
        if (ch === '\n') {
          lines.push(cur);
          cur = '';
          continue;
        }
        cur += ch;
        if (cur.length >= limit) {
          var nextCh = str[i + 1];
          if (nextCh && NO_LINE_START.test(nextCh)) {
            cur += nextCh;
            i++;
          }
          lines.push(cur);
          cur = '';
        }
      }
      if (cur) lines.push(cur);
      return lines;
    },
  };

  // TASK-34.3 · 统一只读叙事调度队列（优先级：主线事件 > 伏笔 > POV 外传 > 群星对话 > 五虎列传），避免单次进城多剧情撞车
  var NARRATIVE_PRIORITY = {
    main: 100,
    foreshadow: 80,
    memorial: 70,
    pov: 60,
    allstar: 50,
    heroStory: 40,
  };
  TSG.NarrativeQueue = {
    PRIORITY: NARRATIVE_PRIORITY,
    sortCandidates: function (items) {
      if (!Array.isArray(items)) return [];
      return items.filter(Boolean).slice().sort(function (a, b) {
        var pa = NARRATIVE_PRIORITY[a.kind] || 0;
        var pb = NARRATIVE_PRIORITY[b.kind] || 0;
        return pb - pa;
      });
    },
    pickHighest: function (items) {
      var sorted = this.sortCandidates(items);
      return sorted.length > 0 ? sorted[0] : null;
    },
  };
})();
