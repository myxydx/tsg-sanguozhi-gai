/*
 * 吞食天地：三国志改 — 动作时序与切曲纯函数（TASK-19 · DirectorLab）
 * 来源：TASK-19_TSG-Kit/director.js（零依赖原生 JS IIFE，仅含纯函数，不含循环/键盘/样例战斗）。
 * - pose(kind, ms, side): 返回渲染偏移与闪白帧参数
 * - crossed(kind, before, now): 单调时间轴跨过命中点判定（由调用方按动作 ID 去重）
 * - music(state): 按场景状态布尔值返回建议 bgm_<key> 后缀
 */
(function (w) {
  'use strict';
  var T = (w.TSG = w.TSG || {});
  var times = {
    strike: [360, 144],
    heavy:  [360, 182],
    cast:   [440, 255],
    thrust: [360, 126],
  };

  function pose(kind, ms, side) {
    if (side === undefined) side = 1;
    var pair = times[kind] || times.strike;
    var length = pair[0];
    var hit = pair[1];
    var p = Math.min(1, Math.max(0, ms / length));
    var r = hit / length;
    var a = kind === 'cast' ? 2 : (kind === 'thrust' ? 11 : (kind === 'heavy' ? 6 : 8));
    var wind = kind === 'heavy' ? 4 : 2;
    var v = p < r * 0.55
      ? -wind * p / (r * 0.55)
      : (p < r ? -wind + (a + wind) * (p - r * 0.55) / (r * 0.45) : a * Math.pow((1 - p) / (1 - r), 2));
    var d = ms - hit;
    return {
      x: side * Math.round(v),
      y: kind === 'cast' ? -Math.round(3 * Math.sin(p * Math.PI)) : 0,
      frame: +(p > r * 0.55 && p < 0.76),
      recoil: side * (d < 0 ? 0 : (d < 40 ? 4 : (d < 92 ? 2 : 0))),
      flash: d >= 0 && d < 42,
      hit: hit,
      length: length,
    };
  }

  function crossed(kind, before, now) {
    var h = pose(kind, 0).hit;
    return before < h && now >= h;
  }

  function music(s) {
    s = s || {};
    if (s.epitaph) return 'epitaph';
    if (s.ending) return 'ending_hist';
    if (s.boss) return 'boss';
    if (s.fight) return 'battle';
    if (s.chapter) return 'chronicle';
    if (s.cave) return 'dungeon';
    return s.title ? 'title' : 'world';
  }

  T.DirectorLab = {
    times: times,
    pose: pose,
    crossed: crossed,
    music: music,
  };
})(window);
