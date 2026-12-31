(function () {
  window.TSG = window.TSG || {};

  var PALETTE = {
    ink: 'rgba(14, 13, 12, 0.88)',
    inkSoft: 'rgba(14, 13, 12, 0.62)',
    inkMask: 'rgba(14, 13, 12, 0.94)',
    gold: '#C8A252',
    goldSoft: 'rgba(200, 162, 82, 0.45)',
    goldFill: 'rgba(200, 162, 82, 0.24)',
    cinnabar: '#B83B2A',
    cinnabarSoft: 'rgba(184, 59, 42, 0.55)',
    cinnabarFill: 'rgba(184, 59, 42, 0.22)',
    jade: '#5A8F7B',
    paper: '#E6DEC8',
  };

  var DPAD = { cx: 96, cy: 544, r: 68, deadzone: 12 };
  var BTN_CONFIRM = { cx: 876, cy: 546, r: 30, label: '确认', action: 'confirm' };
  var BTN_CANCEL = { cx: 798, cy: 560, r: 26, label: '返回', action: 'cancel' };
  var CAPSULE = { x: 908, y: 52, w: 44, h: 36, hitX: 904, hitY: 48, hitW: 52, hitH: 44 };
  var SHORTCUTS = [
    { id: 'chronicle', label: '[H] 史官', x: 868, y: 92, w: 84, h: 44 },
    { id: 'log',       label: '[L] 战报', x: 868, y: 140, w: 84, h: 44 },
    { id: 'minimap',   label: '[Tab] 切模', x: 868, y: 188, w: 84, h: 44 },
    { id: 'speed',    label: '战斗倍速', x: 868, y: 284, w: 84, h: 44 },
    { id: 'repeat',    label: '[R] 复读', x: 868, y: 236, w: 84, h: 44 },
  ];
  var MIN_HIT_SIZE = 44;
  var SCROLL_THRESHOLD = 28;
  var SYNTHETIC_CLICK_GUARD_MS = 450;

  function detectTouchDevice() {
    if (typeof window === 'undefined') return false;
    var search = (window.location && window.location.search) || '';
    if (/[?&]touch=1\b/.test(search)) return true;
    var hasOntouch = ('ontouchstart' in window);
    var maxPoints = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) ? navigator.maxTouchPoints : 0;
    return !!(hasOntouch || maxPoints > 0);
  }

  function detectPortrait() {
    if (typeof window === 'undefined') return false;
    return (window.innerHeight || 0) > (window.innerWidth || 0);
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function inRect(lx, ly, x, y, w, h) {
    return lx >= x && lx <= x + w && ly >= y && ly <= y + h;
  }

  function inCircle(lx, ly, cx, cy, r) {
    var dx = lx - cx;
    var dy = ly - cy;
    return (dx * dx + dy * dy) <= (r * r);
  }

  // Only release a tap into the view where it began.
  function viewKey() {
    var g = TSG.Game || {};
    return [g.scene, g.settingsOpen, g.chronicleOpen, !!g.transition,
      !!TSG.EventStage?.current, !!TSG.CutscenePlayer?.active, TSG.Battle?.phase,
      TSG.WorldScene?.mode, TSG.TownWalkScene?.mode, TSG.DungeonScene?.mode,
      !!g.banterQueue?.length, !!g.storyEpitaphQueue?.length].join('|');
  }

  function cancelledTap(drag, pt) {
    return drag.moved || drag.view !== viewKey() ||
      Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= SCROLL_THRESHOLD;
  }

  TSG.Touch = {
    enabled: detectTouchDevice(),
    isPortrait: detectPortrait(),
    dpadState: { up: false, down: false, left: false, right: false },
    capsuleExpanded: false,
    canvas: null,
    usesPointerEvents: false,
    _initialized: false,
    _lastTouchTime: 0,
    _dpadTouchId: null,
    _actionTouches: {},
    _dragTouch: null,

    setEnabled: function (flag) {
      this.enabled = !!flag;
      if (!this.enabled) {
        this.resetInputs();
        this.capsuleExpanded = false;
      }
      this.isPortrait = detectPortrait();
    },

    resetInputs: function () {
      this._dpadTouchId = null;
      this.dpadState.up = false;
      this.dpadState.down = false;
      this.dpadState.left = false;
      this.dpadState.right = false;
      this._actionTouches = {};
      this._dragTouch = null;
    },

    shouldIgnoreSyntheticClick: function () {
      if (!this._lastTouchTime) return false;
      return (Date.now() - this._lastTouchTime) < SYNTHETIC_CLICK_GUARD_MS;
    },

    updateOrientation: function () {
      var portrait = detectPortrait();
      if (portrait !== this.isPortrait) this.resetInputs();
      this.isPortrait = portrait;
    },

    init: function (canvas) {
      this.canvas = canvas || (typeof document !== 'undefined' ? document.getElementById('gameCanvas') : null);
      this.enabled = detectTouchDevice();
      this.isPortrait = detectPortrait();
      if (this._initialized) return;
      this._initialized = true;

      var self = this;
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('resize', function () { self.updateOrientation(); });
        window.addEventListener('orientationchange', function () {
          self.updateOrientation();
          setTimeout(function () { self.updateOrientation(); }, 120);
        });
        window.addEventListener('blur', function () { self.resetInputs(); });
        function releasePointer(ev) {
          if (self._dragTouch && (ev.pointerId === undefined || self._dragTouch.id === ev.pointerId)) self._dragTouch = null;
          if (self._dpadTouchId !== null && (ev.pointerId === undefined || self._dpadTouchId === ev.pointerId)) self._clearDpad();
          if (ev.pointerId !== undefined && self._actionTouches[ev.pointerId]) delete self._actionTouches[ev.pointerId];
        }
        window.addEventListener('pointerup', releasePointer);
        window.addEventListener('pointercancel', releasePointer);
        this.canvas?.addEventListener?.('lostpointercapture', releasePointer);
        if (window.visualViewport && window.visualViewport.addEventListener) {
          window.visualViewport.addEventListener('resize', function () { self.updateOrientation(); });
        }
      }
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) self.resetInputs();
        });
      }
      var hasPointer = (typeof window !== 'undefined' && ('PointerEvent' in window));
      this.usesPointerEvents = !!hasPointer;
      if (this.canvas && this.canvas.addEventListener) {
        var opts = { passive: false };
        if (hasPointer) {
          this.canvas.addEventListener('pointerdown', function (e) { self.handlePointerEvent('pointerdown', e); }, opts);
          this.canvas.addEventListener('pointermove', function (e) { self.handlePointerEvent('pointermove', e); }, opts);
          this.canvas.addEventListener('pointerup', function (e) { self.handlePointerEvent('pointerup', e); }, opts);
          this.canvas.addEventListener('pointercancel', function (e) { self.handlePointerEvent('pointercancel', e); }, opts);
        } else {
          this.canvas.addEventListener('touchstart', function (e) { self.handleTouchEvent('touchstart', e); }, opts);
          this.canvas.addEventListener('touchmove', function (e) { self.handleTouchEvent('touchmove', e); }, opts);
          this.canvas.addEventListener('touchend', function (e) { self.handleTouchEvent('touchend', e); }, opts);
          this.canvas.addEventListener('touchcancel', function (e) { self.handleTouchEvent('touchcancel', e); }, opts);
        }
      }
    },

    getVirtualKeys: function () {
      return {
        up: !!this.dpadState.up,
        down: !!this.dpadState.down,
        left: !!this.dpadState.left,
        right: !!this.dpadState.right,
      };
    },

    _getSceneMode: function (sceneName) {
      if (sceneName === 'world') return TSG.WorldScene ? TSG.WorldScene.mode : '';
      if (sceneName === 'town') return TSG.TownWalkScene ? TSG.TownWalkScene.mode : '';
      if (sceneName === 'dungeon') return TSG.DungeonScene ? TSG.DungeonScene.mode : '';
      return '';
    },

    _isModalOpen: function () {
      var g = TSG.Game;
      if (!g) return false;
      var inCutscene = !!(TSG.CutscenePlayer && typeof TSG.CutscenePlayer.isActive === 'function' && TSG.CutscenePlayer.isActive());
      var inEpitaph = !!(g.storyEpitaphQueue && g.storyEpitaphQueue.length > 0);
      var inMinigame = !!(TSG.TownWalkScene && (TSG.TownWalkScene.workshop || TSG.TownWalkScene.lake));
      return !!(TSG.Camp?.active?.() || TSG.EventStage?.current || g.currentMemorial?.() || g.settingsOpen || g.chronicleOpen || g.transition || inCutscene || inEpitaph || inMinigame || (g.banterQueue && g.banterQueue.length > 0));
    },

    _isBattleOpenDialogue: function () {
      var g = TSG.Game;
      return !!(g && g.scene === 'battle' && TSG.Battle && TSG.Battle.active && TSG.Battle.phase === 'openDialogue');
    },

    _shouldShowDpad: function (sceneName) {
      if (this._hasExternalPad()) return false;
      if (!this.enabled || this._isModalOpen() || this._isBattleOpenDialogue()) return false;
      if (sceneName !== 'world' && sceneName !== 'town' && sceneName !== 'dungeon') return false;
      return this._getSceneMode(sceneName) === 'explore';
    },

    _hasExternalPad: function () {
      var pad = typeof document !== 'undefined' && document.getElementById && document.getElementById('fieldKeys');
      return !!(pad && pad.offsetHeight && !document.fullscreenElement && !document.webkitFullscreenElement);
    },

    _shouldShowActionBtns: function (sceneName) {
      if (this._hasExternalPad()) return false;
      if (!this.enabled || this._isModalOpen() || this._isBattleOpenDialogue()) return false;
      if (sceneName !== 'world' && sceneName !== 'town' && sceneName !== 'dungeon') return false;
      var mode = this._getSceneMode(sceneName);
      return mode === 'explore' || mode === 'menu' || mode === 'equip' || mode === 'loadSlot';
    },

    _shouldShowCapsule: function (sceneName) {
      if (!this.enabled) return false;
      if (this._isModalOpen() || this._isBattleOpenDialogue()) return false;
      if (['dialog','message'].includes(this._getSceneMode(sceneName))) return false;
      return sceneName === 'world' || sceneName === 'town' || sceneName === 'dungeon' || sceneName === 'battle';
    },

    _touchToLogical: function (touch) {
      if (!touch) return null;
      if (TSG.Game && typeof TSG.Game.canvasEventToLogical === 'function' && this.canvas) {
        return TSG.Game.canvasEventToLogical(touch);
      }
      if (!this.canvas || !this.canvas.getBoundingClientRect) return null;
      var rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      var W = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var H = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var targetRatio = W / H;
      var boxRatio = rect.width / rect.height;
      var drawW = rect.width;
      var drawH = rect.height;
      var offsetX = 0;
      var offsetY = 0;
      if (boxRatio > targetRatio) {
        drawW = rect.height * targetRatio;
        offsetX = (rect.width - drawW) * 0.5;
      } else if (boxRatio < targetRatio) {
        drawH = rect.width / targetRatio;
        offsetY = (rect.height - drawH) * 0.5;
      }
      var x = (touch.clientX - rect.left - offsetX) * (W / drawW);
      var y = (touch.clientY - rect.top - offsetY) * (H / drawH);
      return x >= 0 && x <= W && y >= 0 && y <= H ? { x: x, y: y } : null;
    },

    _updateDpadFromPoint: function (lx, ly) {
      var dx = lx - DPAD.cx;
      var dy = ly - DPAD.cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var horiz = this.dpadState.left || this.dpadState.right;
      var vert = this.dpadState.up || this.dpadState.down;
      this.dpadState.up = false;
      this.dpadState.down = false;
      this.dpadState.left = false;
      this.dpadState.right = false;
      if (dist < DPAD.deadzone || dist > DPAD.r * 2) return;
      if ((horiz || vert) && dist > 20 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 5) {
        if (horiz) dy = 0; else dx = 0;
      }
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx > 0) this.dpadState.right = true;
        else this.dpadState.left = true;
      } else {
        if (dy > 0) this.dpadState.down = true;
        else this.dpadState.up = true;
      }
    },

    _clearDpad: function () {
      this._dpadTouchId = null;
      this.dpadState.up = false;
      this.dpadState.down = false;
      this.dpadState.left = false;
      this.dpadState.right = false;
    },

    _triggerShortcut: function (id) {
      var g = TSG.Game;
      if (!g) return;
      this.capsuleExpanded = false;
      if (id === 'speed') {
        g.adjustSetting(2, 1);
        g.syncTopBarButtons?.();
      } else if (id === 'chronicle') {
        if (typeof g.toggleChronicle === 'function') g.toggleChronicle();
      } else if (id === 'log' || id === 'minimap' || id === 'repeat') {
        if (typeof g.handleKey === 'function') g.handleKey(id);
      }
    },

    // 统一 PointerEvent 入口（桌面鼠标与移动触控同源映射 getBoundingClientRect()）
    handlePointerEvent: function (type, e) {
      if (!e) return;
      var pType = e.pointerType || 'touch';
      var isMouse = (pType === 'mouse');
      if (type === 'pointerdown' && e.button != null && e.button !== 0) return;
      if (pType === 'pen' && type === 'pointermove' && !e.buttons && !e.pressure) return;
      if (type === 'pointerdown' && !isMouse && !this.enabled) {
        this._dragTouch = null;
        if (this.canvas?.style) this.canvas.style.cursor = '';
      }

      // 触屏笔记本插入/使用鼠标时自动切回桌面鼠标悬停与点击管线
      if (isMouse && this.enabled && !this._debugTouch) {
        if (this._dpadTouchId !== null || this._dragTouch || Object.keys(this._actionTouches).length) return;
        this.setEnabled(false);
      }

      // 桌面非触控模式下的 mouse PointerEvent
      if (isMouse && !this.enabled) {
        if (type === 'pointerdown' && TSG.Game && typeof TSG.Game.setInputSource === 'function') {
          TSG.Game.setInputSource('mouse');
        }
        var mPt = this._touchToLogical(e);
        if (!mPt) {
          if (type === 'pointermove' && this._dragTouch) this._dragTouch.moved = true;
          else this._dragTouch = null;
          return;
        }
        if (type === 'pointermove') {
          if (this._dragTouch && Math.hypot(mPt.x - this._dragTouch.startX, mPt.y - this._dragTouch.startY) >= SCROLL_THRESHOLD) this._dragTouch.moved = true;
          if (TSG.Game && !TSG.Game.transition && !TSG.Game.settingsOpen && TSG.UIHitbox) {
            var hit = TSG.UIHitbox.handleMove(mPt.x, mPt.y);
            if (!hit && !TSG.Game.chronicleOpen && TSG.Game.scene === 'battle' && TSG.Battle && TSG.Battle.handleMove) {
              hit = TSG.Battle.handleMove(mPt.x, mPt.y);
            }
            if (this.canvas && this.canvas.style) this.canvas.style.cursor = hit ? 'pointer' : '';
          } else if (this.canvas && this.canvas.style) {
            this.canvas.style.cursor = '';
          }
          return;
        }
        if (type === 'pointerdown') {
          if (e.button !== undefined && e.button !== 0) return;
          if (TSG.Audio && typeof TSG.Audio.unlock === 'function') TSG.Audio.unlock();
          this._dragTouch = { view: viewKey(), id: e.pointerId || 0, startX: mPt.x, startY: mPt.y, lastY: mPt.y, moved: false };
          return;
        }
        if (type === 'pointerup') {
          if (e.button !== undefined && e.button !== 0) return;
          if (!this._dragTouch || this._dragTouch.id !== (e.pointerId || 0)) return;
          var wasDragged = cancelledTap(this._dragTouch, mPt);
          this._dragTouch = null;
          if (!wasDragged && TSG.Game) {
            if (TSG.EventStage?.tap?.(mPt.x,mPt.y)) return;
            var handled = false;
            if (!TSG.Game.transition && !TSG.Game.settingsOpen && !TSG.Game.chronicleOpen && TSG.UIHitbox && typeof TSG.UIHitbox.handleClick === 'function') {
              handled = TSG.UIHitbox.handleClick(mPt.x, mPt.y);
            }
            if (!handled && typeof TSG.Game.handleCanvasClick === 'function') {
              TSG.Game.handleCanvasClick(mPt.x, mPt.y);
            }
          }
          return;
        }
        if (type === 'pointercancel') {
          this._dragTouch = null;
          return;
        }
        return;
      }

      // 触控 / 触控笔 / ?touch=1 调试模式 -> 统一复用核心触摸管线
      if (pType !== 'mouse' && !this.enabled) {
        this.enabled = true;
      }
      if (type === 'pointerdown' && this.canvas && typeof this.canvas.setPointerCapture === 'function' && e.pointerId !== undefined) {
        try { this.canvas.setPointerCapture(e.pointerId); } catch (ce) {}
      }
      var mappedType = type === 'pointerdown' ? 'touchstart'
        : (type === 'pointermove' ? 'touchmove'
        : (type === 'pointerup' ? 'touchend' : 'touchcancel'));
      var fakeTouchEvent = {
        preventDefault: function () { if (typeof e.preventDefault === 'function') e.preventDefault(); },
        changedTouches: [{
          identifier: (e.pointerId !== undefined) ? e.pointerId : 0,
          clientX: e.clientX,
          clientY: e.clientY,
        }],
        touches: (mappedType === 'touchend' || mappedType === 'touchcancel') ? null : [{
          identifier: (e.pointerId !== undefined) ? e.pointerId : 0,
          clientX: e.clientX,
          clientY: e.clientY,
        }],
      };
      if (mappedType === 'touchstart' || mappedType === 'touchmove' || this._dpadTouchId !== null || this._dragTouch !== null || Object.keys(this._actionTouches).length > 0) {
        this.handleTouchEvent(mappedType, fakeTouchEvent);
      }
      if ((type === 'pointerup' || type === 'pointercancel') && this.canvas && typeof this.canvas.releasePointerCapture === 'function' && e.pointerId !== undefined) {
        try { this.canvas.releasePointerCapture(e.pointerId); } catch (re) {}
      }
    },

    handleTouchEvent: function (type, e) {
      if (!this.enabled) return;
      if (type === 'touchstart') {
        if (TSG.Game && typeof TSG.Game.setInputSource === 'function') TSG.Game.setInputSource('touch');
        if (TSG.Audio && typeof TSG.Audio.unlock === 'function') TSG.Audio.unlock();
      }
      // Some mobile browsers grant activation on release only.
      if (type === 'touchend' && (TSG.Audio?._pendingHdRetry ||
          ['suspended', 'interrupted'].includes(TSG.Audio?.ctx?.state))) TSG.Audio.unlock?.();
      this._lastTouchTime = Date.now();
      if (e && typeof e.preventDefault === 'function') e.preventDefault();

      var touches = (e && e.changedTouches) ? e.changedTouches : [];
      var sceneName = (TSG.Game && TSG.Game.scene) || 'title';
      var showDpad = this._shouldShowDpad(sceneName);
      var showBtns = this._shouldShowActionBtns(sceneName);
      var showCapsule = this._shouldShowCapsule(sceneName);

      if (!showDpad && this._dpadTouchId !== null) {
        this._clearDpad();
      }

      for (var i = 0; i < touches.length; i++) {
        var t = touches[i];
        var id = (t.identifier !== undefined) ? t.identifier : 0;
        var pt = this._touchToLogical(t);
        if (!pt) {
          if (type === 'touchstart') continue;
          if (this._dragTouch?.id === id) this._dragTouch = null;
          if (this._dpadTouchId === id) this._clearDpad();
          delete this._actionTouches[id];
          continue;
        }

        if (type === 'touchstart') {
          // 1. 优先命中快捷键悬浮胶囊
          if (showCapsule) {
            if (inRect(pt.x, pt.y, CAPSULE.hitX, CAPSULE.hitY, CAPSULE.hitW, CAPSULE.hitH)) {
              this.capsuleExpanded = !this.capsuleExpanded;
              if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
              continue;
            }
            if (this.capsuleExpanded) {
              var hitShortcut = null;
              for (var s = 0; s < SHORTCUTS.length; s++) {
                var sc = SHORTCUTS[s];
                // 垂直热区兜底扩展至 MIN_HIT_SIZE (44px)
                var padY = (sc.h < MIN_HIT_SIZE) ? (MIN_HIT_SIZE - sc.h) * 0.5 : 0;
                if (inRect(pt.x, pt.y, sc.x, sc.y - padY, sc.w, sc.h + padY * 2)) {
                  hitShortcut = sc;
                  break;
                }
              }
              if (hitShortcut) {
                this._triggerShortcut(hitShortcut.id);
                continue;
              }
              this.capsuleExpanded = false;
              continue;
            }
          }

          // 2. 虚拟 D-Pad
          if (showDpad && inCircle(pt.x, pt.y, DPAD.cx, DPAD.cy, DPAD.r + 14)) {
            if (this._dpadTouchId !== null) continue;
            this._dpadTouchId = id;
            this._updateDpadFromPoint(pt.x, pt.y);
            continue;
          }

          // 3. 右下角确认 / 返回按钮
          if (showBtns) {
            if (Object.keys(this._actionTouches).length &&
                (inCircle(pt.x, pt.y, BTN_CONFIRM.cx, BTN_CONFIRM.cy, BTN_CONFIRM.r + 10) ||
                 inCircle(pt.x, pt.y, BTN_CANCEL.cx, BTN_CANCEL.cy, BTN_CANCEL.r + 10))) continue;
            if (inCircle(pt.x, pt.y, BTN_CONFIRM.cx, BTN_CONFIRM.cy, BTN_CONFIRM.r + 10)) {
              this._actionTouches[id] = 'confirm';
              if (TSG.Game && typeof TSG.Game.handleKey === 'function') TSG.Game.handleKey('confirm');
              continue;
            }
            if (inCircle(pt.x, pt.y, BTN_CANCEL.cx, BTN_CANCEL.cy, BTN_CANCEL.r + 10)) {
              this._actionTouches[id] = 'cancel';
              if (TSG.Game && typeof TSG.Game.handleKey === 'function') TSG.Game.handleKey('cancel');
              continue;
            }
          }

          // 4. 普通画面单指拖动/点击追踪（移动端防孤儿 pointerup 死锁：超时或单指新触控自动覆写旧状态）
          var nowTs = Date.now();
          if (this._dragTouch !== null) {
            var staleDrag = (nowTs - (this._dragTouch.ts || 0)) > 900;
            var singleTouchReset = !this.usesPointerEvents && e?.touches?.length === 1 && this._dpadTouchId === null && Object.keys(this._actionTouches).length === 0;
            if (this._dragTouch.id === id || (!this.usesPointerEvents && staleDrag) || singleTouchReset) {
              this._dragTouch = null;
            }
          }
          if (this._dragTouch === null) {
            this._dragTouch = {
              id: id, view: viewKey(),
              startX: pt.x,
              startY: pt.y,
              lastY: pt.y,
              moved: false,
              ts: nowTs,
            };
            if (TSG.Game && !TSG.Game.transition && !TSG.Game.settingsOpen && TSG.UIHitbox && typeof TSG.UIHitbox.handleMove === 'function') {
              TSG.UIHitbox.handleMove(pt.x, pt.y);
            }
          }
        } else if (type === 'touchmove') {
          if (this._dpadTouchId === id) {
            if (showDpad) this._updateDpadFromPoint(pt.x, pt.y);
            else this._clearDpad();
            continue;
          }
          if (this._actionTouches[id]) continue;
          if (this._dragTouch && this._dragTouch.id === id) {
            var totalDx = pt.x - this._dragTouch.startX;
            var totalDy = pt.y - this._dragTouch.startY;
            var totalDist = Math.sqrt(totalDx * totalDx + totalDy * totalDy);
            var stepDy = pt.y - this._dragTouch.lastY;
            if (!this._dragTouch.moved && totalDist >= SCROLL_THRESHOLD) {
              this._dragTouch.moved = true;
            }
            if (this._dragTouch.view !== viewKey()) { this._dragTouch = null; continue; }
            if (this._dragTouch.moved && Math.abs(stepDy) >= SCROLL_THRESHOLD && Math.abs(totalDy) >= Math.abs(totalDx)) {
              var steps = Math.min(4, Math.floor(Math.abs(stepDy) / SCROLL_THRESHOLD));
              this._dragTouch.lastY += Math.sign(stepDy) * steps * SCROLL_THRESHOLD;
              var allowWheel = !(TSG.Game && (TSG.Game.transition || TSG.Game.settingsOpen));
              if (allowWheel && TSG.UIHitbox && typeof TSG.UIHitbox.handleWheel === 'function') {
                for (var n = 0; n < steps && this._dragTouch && this._dragTouch.view === viewKey(); n++) {
                  if (!TSG.UIHitbox.handleWheel(stepDy > 0 ? -100 : 100)) break;
                }
              }
            }
          }
        } else if (type === 'touchend' || type === 'touchcancel') {
          if (this._dpadTouchId === id) {
            this._clearDpad();
            continue;
          }
          if (this._actionTouches[id]) {
            delete this._actionTouches[id];
            continue;
          }
          if (this._dragTouch && this._dragTouch.id === id) {
            var wasMoved = cancelledTap(this._dragTouch, pt);
            this._dragTouch = null;
            if (type === 'touchend' && !wasMoved && TSG.Game) {
              if(TSG.EventStage?.tap?.(pt.x,pt.y))continue;
              var handled = false;
              if (!TSG.Game.transition && !TSG.Game.settingsOpen && !TSG.Game.chronicleOpen && TSG.UIHitbox) {
                if (typeof TSG.UIHitbox.handleMove === 'function') TSG.UIHitbox.handleMove(pt.x, pt.y);
                if (typeof TSG.UIHitbox.handleClick === 'function') handled = TSG.UIHitbox.handleClick(pt.x, pt.y);
              }
              if (!handled && typeof TSG.Game.handleCanvasClick === 'function') {
                TSG.Game.handleCanvasClick(pt.x, pt.y);
              }
            }
          }
        }
      }

      // 兜底：所有手指均已离开屏幕时清理残留状态，防止多指中断导致卡键/死锁
      if ((type === 'touchend' || type === 'touchcancel') && e && e.touches && e.touches.length === 0) {
        this.resetInputs();
      }
    },

    _drawDpad: function (ctx) {
      var cx = DPAD.cx;
      var cy = DPAD.cy;
      var r = DPAD.r;
      var st = this.dpadState;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = PALETTE.goldSoft;
      ctx.stroke();

      // 内部十字底纹
      ctx.beginPath();
      ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(200, 162, 82, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      var drawArm = function (dir, ax, ay, active) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ax, ay, 18, 0, Math.PI * 2);
        ctx.fillStyle = active ? PALETTE.goldFill : 'rgba(14, 13, 12, 0.55)';
        ctx.fill();
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeStyle = active ? PALETTE.gold : 'rgba(200, 162, 82, 0.35)';
        ctx.stroke();

        ctx.fillStyle = active ? PALETTE.paper : PALETTE.gold;
        ctx.beginPath();
        if (dir === 'up') {
          ctx.moveTo(ax, ay - 7); ctx.lineTo(ax - 6, ay + 4); ctx.lineTo(ax + 6, ay + 4);
        } else if (dir === 'down') {
          ctx.moveTo(ax, ay + 7); ctx.lineTo(ax - 6, ay - 4); ctx.lineTo(ax + 6, ay - 4);
        } else if (dir === 'left') {
          ctx.moveTo(ax - 7, ay); ctx.lineTo(ax + 4, ay - 6); ctx.lineTo(ax + 4, ay + 6);
        } else {
          ctx.moveTo(ax + 7, ay); ctx.lineTo(ax - 4, ay - 6); ctx.lineTo(ax - 4, ay + 6);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      drawArm('up', cx, cy - 38, st.up);
      drawArm('down', cx, cy + 38, st.down);
      drawArm('left', cx - 38, cy, st.left);
      drawArm('right', cx + 38, cy, st.right);

      // 中心圆点
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = (st.up || st.down || st.left || st.right) ? PALETTE.gold : 'rgba(200, 162, 82, 0.35)';
      ctx.fill();
      ctx.restore();
    },

    _drawActionBtn: function (ctx, btn, primary, pressed) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(btn.cx, btn.cy, btn.r, 0, Math.PI * 2);
      ctx.fillStyle = pressed
        ? (primary ? PALETTE.goldFill : PALETTE.cinnabarFill)
        : 'rgba(24,19,14,.79)';
      ctx.fill();
      ctx.lineWidth = primary ? 2 : 1.5;
      ctx.strokeStyle = primary ? PALETTE.gold : PALETTE.cinnabar;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(btn.cx, btn.cy, btn.r - 4, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = primary?'rgba(232,188,94,.62)':'rgba(215,117,80,.58)';
      ctx.stroke();

      ctx.fillStyle = pressed ? '#fff0c4' : PALETTE.paper;
      ctx.font = 'bold 14px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, btn.cx, btn.cy + (pressed?2:0));
      ctx.restore();
    },

    _drawCapsule: function (ctx) {
      ctx.save();
      drawRoundRect(ctx, CAPSULE.x, CAPSULE.y, CAPSULE.w, CAPSULE.h, 6);
      ctx.fillStyle = this.capsuleExpanded ? PALETTE.ink : PALETTE.inkSoft;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = this.capsuleExpanded ? PALETTE.gold : PALETTE.goldSoft;
      ctx.stroke();

      ctx.fillStyle = this.capsuleExpanded ? PALETTE.paper : PALETTE.gold;
      ctx.font = 'bold 14px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('捷', CAPSULE.x + CAPSULE.w / 2, CAPSULE.y + CAPSULE.h / 2 + 1);

      if (this.capsuleExpanded) {
        for (var i = 0; i < SHORTCUTS.length; i++) {
          var sc = SHORTCUTS[i];
          drawRoundRect(ctx, sc.x, sc.y, sc.w, sc.h, 5);
          ctx.fillStyle = PALETTE.ink;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = PALETTE.goldSoft;
          ctx.stroke();

          ctx.fillStyle = PALETTE.paper;
          ctx.font = '12px "Microsoft YaHei", "PingFang SC", sans-serif';
          ctx.fillText(sc.label, sc.x + sc.w / 2, sc.y + sc.h / 2 + 1);
        }
      }
      ctx.restore();
    },

    renderOverlay: function (ctx, sceneName) {
      if (!this.enabled || !ctx) return;
      var W = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var H = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;

      // 竖屏非阻断轻量提示条（绝不遮挡画面或拦截点击）
      if (this.isPortrait && sceneName === 'title') {
        ctx.save();
        var bw = 276, bh = 26, bx = Math.round(W / 2 - bw / 2), by = 8;
        drawRoundRect(ctx, bx, by, bw, bh, 5);
        ctx.fillStyle = PALETTE.ink;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = PALETTE.goldSoft;
        ctx.stroke();
        ctx.fillStyle = PALETTE.gold;
        ctx.font = '12px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('横屏视野更佳 · 竖屏可直接点触', W / 2, by + bh / 2 + 1);
        ctx.restore();
      }

      if (this._shouldShowDpad(sceneName)) {
        this._drawDpad(ctx);
      }
      if (this._shouldShowActionBtns(sceneName)) {
        var confirmPressed = false;
        var cancelPressed = false;
        var keys = Object.keys(this._actionTouches);
        for (var i = 0; i < keys.length; i++) {
          if (this._actionTouches[keys[i]] === 'confirm') confirmPressed = true;
          if (this._actionTouches[keys[i]] === 'cancel') cancelPressed = true;
        }
        this._drawActionBtn(ctx, BTN_CONFIRM, true, confirmPressed);
        this._drawActionBtn(ctx, BTN_CANCEL, false, cancelPressed);
      }
      if (this.capsuleExpanded && !this._shouldShowCapsule(sceneName)) {
        this.capsuleExpanded = false;
      }
      if (this._shouldShowCapsule(sceneName)) {
        this._drawCapsule(ctx);
      }
    },

    // Task 12.2 · 移动端视口热区与 on_battle_open 对白框零遮挡校验
    auditMobileViewport: function (vw, vh) {
      var W = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var H = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var dlgBox = { x: 24, y: 470, w: 912, h: 156 };
      var controls = [
        { id: 'dpad', x: DPAD.cx - DPAD.r, y: DPAD.cy - DPAD.r, w: DPAD.r * 2, h: DPAD.r * 2, hiddenInOpenDialogue: true },
        { id: 'confirm', x: BTN_CONFIRM.cx - BTN_CONFIRM.r, y: BTN_CONFIRM.cy - BTN_CONFIRM.r, w: BTN_CONFIRM.r * 2, h: BTN_CONFIRM.r * 2, hiddenInOpenDialogue: true },
        { id: 'cancel', x: BTN_CANCEL.cx - BTN_CANCEL.r, y: BTN_CANCEL.cy - BTN_CANCEL.r, w: BTN_CANCEL.r * 2, h: BTN_CANCEL.r * 2, hiddenInOpenDialogue: true },
        { id: 'capsule', x: CAPSULE.hitX, y: CAPSULE.hitY, w: CAPSULE.hitW, h: CAPSULE.hitH, hiddenInOpenDialogue: false },
      ].concat(SHORTCUTS.map(function (s) {
        return { id: 'sc_' + s.id, x: s.x, y: s.y, w: s.w, h: s.h, hiddenInOpenDialogue: true };
      }));
      var errors = [];
      var overlaps = [];
      for (var i = 0; i < controls.length; i++) {
        var c = controls[i];
        if (c.w < MIN_HIT_SIZE || c.h < MIN_HIT_SIZE) {
          errors.push(c.id + ' hitbox below 44x44: ' + c.w + 'x' + c.h);
        }
        if (c.x < 0 || c.y < 0 || (c.x + c.w) > W || (c.y + c.h) > H) {
          errors.push(c.id + ' out of logical bounds');
        }
        if (!c.hiddenInOpenDialogue) {
          var hit = !(c.x + c.w <= dlgBox.x || c.x >= dlgBox.x + dlgBox.w || c.y + c.h <= dlgBox.y || c.y >= dlgBox.y + dlgBox.h);
          if (hit) {
            overlaps.push(c.id);
            errors.push(c.id + ' overlaps on_battle_open dialogue box');
          }
        }
      }
      var scaleInfo = (TSG.Game && typeof TSG.Game.computeIntegerScale === 'function')
        ? TSG.Game.computeIntegerScale(vw, vh, 2, W, H)
        : null;
      return {
        ok: errors.length === 0,
        viewport: { width: vw, height: vh },
        isPortrait: vh > vw,
        scaleInfo: scaleInfo,
        hitboxes: controls,
        overlaps: overlaps,
        errors: errors,
      };
    },

    LAYOUT: {
      DPAD: DPAD,
      BTN_CONFIRM: BTN_CONFIRM,
      BTN_CANCEL: BTN_CANCEL,
      CAPSULE: CAPSULE,
      SHORTCUTS: SHORTCUTS,
      MIN_HIT_SIZE: MIN_HIT_SIZE,
      SCROLL_THRESHOLD: SCROLL_THRESHOLD,
    },
  };
})();
