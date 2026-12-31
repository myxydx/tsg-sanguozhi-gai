(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 008 · Phase 4 Steam Deck / 手柄全场景导航闭环
  // 零依赖原生 JS IIFE，无手柄或环境不支持 navigator.getGamepads() 时静默空操作
  // - 大地图/城池/地宫探索：D-Pad / 左摇杆连续移动；X 驿站传送；Y 微缩地图；Select 史册；Start 设置
  // - 城池菜单与子界面：D-Pad/左摇杆焦点切换（支持 dt 长按连发）；A 确认；B 返回；LB/RB 页签/栏位切换
  // - 战斗指令网格：方向键选指令/目标；A 确认；B 撤回/取消；X/LB 重复上回合；Y 战报；RB 1x/2x 变速
  // - [H] 史官竹简 / 四幕史传：LB/RB 无条件切换 4 个页签；↑/↓ 选择事件或挽歌卡；A 确认；B/Select 收卷
  // ══════════════════════════════════════════════════════════════

  var TOWN_LR_MODES = {
    equip: true,
    shop: true,
    formation: true,
  };

  TSG.getKeyGlyph = function (action) {
    var src = (TSG.Game && TSG.Game.lastInputSource) || 'keyboard';
    var padMap = { confirm: 'A', cancel: 'B', chronicle: 'Select', settings: 'Start', fastTravel: 'X', log: 'Y', speed: 'RB', repeat: 'LB' };
    var touchMap = { confirm: '确认', cancel: '返回', chronicle: '史册', settings: '设置', fastTravel: '传送', log: '战报', speed: '倍速', repeat: '复用' };
    var kbMap = { confirm: 'Z/Enter', cancel: 'X/Esc', chronicle: 'H', settings: 'O', fastTravel: 'T', log: 'L', speed: 'V', repeat: 'R' };
    var tbl = src === 'gamepad' ? padMap : (src === 'touch' ? touchMap : kbMap);
    return tbl[action] || kbMap[action] || action;
  };

  function getCurrentContext() {
    if(TSG.Camp?.active())return 'camp';
    if (!TSG.Game) return 'other';
    if (TSG.EventStage?.current || TSG.Game.currentMemorial?.()) return 'overlay';
    if (TSG.Game.settingsOpen) return 'settings';
    if (TSG.Game.chronicleOpen) return 'chronicle';
    if (TSG.CutscenePlayer && typeof TSG.CutscenePlayer.isActive === 'function' && TSG.CutscenePlayer.isActive()) return 'banter';
    if (TSG.Game.storyEpitaphQueue && TSG.Game.storyEpitaphQueue.length > 0) return 'epitaph';
    if (TSG.Game.banterQueue && TSG.Game.banterQueue.length > 0) return 'banter';
    var sc = TSG.Game.scene;
    if (sc === 'world') {
      return (TSG.WorldScene && TSG.WorldScene.mode === 'explore') ? 'world_explore' : 'world_menu';
    }
    if (sc === 'town') {
      if (TSG.TownWalkScene && (TSG.TownWalkScene.workshop || TSG.TownWalkScene.lake)) return 'town_menu';
      return (TSG.TownWalkScene && TSG.TownWalkScene.mode === 'explore') ? 'town_explore' : 'town_menu';
    }
    if (sc === 'dungeon') {
      return (TSG.DungeonScene && TSG.DungeonScene.mode === 'explore') ? 'dungeon_explore' : 'dungeon_menu';
    }
    if (sc === 'battle') return 'battle';
    if (sc === 'prologueBrief') return 'prologue';
    if (sc === 'title') return 'title';
    return 'other';
  }

  function isExploreContext(ctx) {
    return ctx === 'world_explore' || ctx === 'town_explore' || ctx === 'dungeon_explore';
  }

  function getContextAction(btnIdx, ctx) {
    if (btnIdx === 0) return 'confirm';
    if (btnIdx === 1) return 'cancel';
    if (ctx === 'overlay') return null;
    if (btnIdx === 2) {
      if (ctx === 'battle') return 'repeat';
      if (ctx === 'world_explore' || ctx === 'town_explore') return 'fastTravel';
      return null;
    }
    if (btnIdx === 3) {
      if (ctx === 'battle') return 'log';
      if (ctx === 'world_explore') return 'chronicle';
      return null;
    }
    if (btnIdx === 4) {
      if (ctx === 'chronicle' || ctx === 'camp') return 'tabPrev';
      if (ctx === 'prologue') return 'left';
      if (ctx === 'town_menu' && TSG.TownScene && TOWN_LR_MODES[TSG.TownScene.mode]) return 'left';
      if (ctx === 'battle') return 'repeat';
      if (ctx === 'world_menu') return 'left';
      return 'quickForm';
    }
    if (btnIdx === 5) {
      if (ctx === 'chronicle' || ctx === 'camp') return 'tabNext';
      if (ctx === 'prologue') return 'right';
      if (ctx === 'town_menu' && TSG.TownScene && TOWN_LR_MODES[TSG.TownScene.mode]) return 'right';
      if (ctx === 'world_menu') return 'right';
      if (ctx === 'battle') return 'speed';
      return null;
    }
    if (btnIdx === 8) return 'chronicle';
    if (btnIdx === 9) return 'settings';
    return null;
  }

  var TRACKED_BUTTONS = [0, 1, 2, 3, 4, 5, 8, 9];

  var INPUT_BUTTONS = TRACKED_BUTTONS.concat([12, 13, 14, 15]);

  function isPressed(btn) {
    if (!btn) return false;
    if (typeof btn === 'object') return !!(btn.pressed || (typeof btn.value === 'number' && btn.value > 0.5));
    return typeof btn === 'number' ? btn > 0.5 : !!btn;
  }

  function dispatchAction(action) {
    if (!action || !TSG.Game) return;
    TSG.Audio?.unlock?.();
    if(TSG.Camp?.active()){TSG.Camp.pad(action);return;}
    if (action === 'settings' && typeof TSG.Game.toggleSettings === 'function') {
      TSG.Game.toggleSettings();
      return;
    }
    if (action === 'chronicle' && typeof TSG.Game.toggleChronicle === 'function') {
      TSG.Game.toggleChronicle();
      return;
    }
    if (action === 'speed') {
      TSG.CONFIG.BATTLE_SPEED = TSG.CONFIG.BATTLE_SPEED === 2 ? 1 : 2;
      if (TSG.SETTINGS) TSG.SETTINGS.battleSpeed = TSG.CONFIG.BATTLE_SPEED;
      if (typeof TSG.Game.saveSettingsNow === 'function') TSG.Game.saveSettingsNow();
      if (typeof TSG.Game.syncTopBarButtons === 'function') TSG.Game.syncTopBarButtons();
      if (typeof TSG.Game.toast === 'function') TSG.Game.toast('战斗速度：' + TSG.CONFIG.BATTLE_SPEED + 'x');
      return;
    }
    if (typeof TSG.Game.handleKey === 'function') {
      TSG.Game.handleKey(action);
    }
  }

  function clearDirRepeatTimers(self) {
    self._dirTimers.up = 0;
    self._dirTimers.down = 0;
    self._dirTimers.left = 0;
    self._dirTimers.right = 0;
  }

  TSG.Gamepad = {
    DEADZONE: 0.38,
    REPEAT_INITIAL_DELAY: 0.36,
    REPEAT_INTERVAL: 0.11,
    enabled: true,
    _prevButtons: {},
    _prevDirs: { up: false, down: false, left: false, right: false },
    _dirTimers: { up: 0, down: 0, left: 0, right: 0 },
    _virtualKeys: { up: false, down: false, left: false, right: false },
    _connectedCount: 0,
    _lastId: null,

    getCurrentContext: getCurrentContext,
    getContextAction: getContextAction,

    _readPads: function () {
      if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
        return null;
      }
      try {
        return navigator.getGamepads();
      } catch (e) {
        return null;
      }
    },

    reset: function () {
      this._connectedCount = 0;
      this._lastId = this._slot = this._context = null;
      this._prevButtons = {};
      this._prevDirs = this._virtualKeys = {};
      clearDirRepeatTimers(this);
    },

    poll: function (dt) {
      var pads = this.enabled && !(typeof document !== 'undefined' && document.hidden) &&
        !TSG.DebugConsole?.isOpen?.() && this._readPads();
      var count = 0, slot = -1, best = -1;
      for (var i = 0; i < (pads?.length || 0); i++) {
        var p = pads[i];
        if (!p || (p.connected !== undefined && !p.connected)) continue;
        count++;
        var busy = (Number.isFinite(p.axes?.[0]) && Math.abs(p.axes[0]) > this.DEADZONE) ||
          (Number.isFinite(p.axes?.[1]) && Math.abs(p.axes[1]) > this.DEADZONE) ||
          INPUT_BUTTONS.some(k => isPressed(p.buttons?.[k]));
        var score = (busy ? 2 : 0) + (i === this._slot ? 1 : 0);
        if (score > best) { slot = i; best = score; }
      }
      if (slot < 0) {
        if (this._connectedCount) this.reset();
        return false;
      }
      var active = pads[slot], id = active.id || 'gamepad';
      if (slot !== this._slot || id !== this._lastId) this.reset();
      this._slot = slot;
      this._connectedCount = count;
      this._lastId = id;

      var btns = active.buttons || [], axes = active.axes || [];
      var ctx = getCurrentContext(), dz = this.DEADZONE;
      var prev = this._prevDirs;
      function axis(value, neg, pos, minus, plus) {
        if (neg || pos) return Number(pos) - Number(neg);
        if (!Number.isFinite(value)) return 0;
        var held = value < 0 ? prev[minus] : prev[plus];
        return Math.abs(value) > dz * (held ? 0.75 : 1) ? value : 0;
      }
      var x = axis(axes[0], isPressed(btns[14]), isPressed(btns[15]), 'left', 'right');
      var y = axis(axes[1], isPressed(btns[12]), isPressed(btns[13]), 'up', 'down');
      if (!isExploreContext(ctx) && x && y) {
        if (Math.abs(x) > Math.abs(y)) y = 0;
        else x = 0;
      }
      var dirs = { up:y<0, down:y>0, left:x<0, right:x>0 };
      this._virtualKeys = dirs;
      if (ctx !== this._context) {
        for (var key in dirs) this._dirTimers[key] = this.REPEAT_INITIAL_DELAY;
        this._context = ctx;
      }
      var hasDt = typeof dt === 'number' && isFinite(dt) && dt > 0;

      // 菜单/对话/战斗/史册模式下按边沿触发离散方向键；传入正 dt 时支持长按连发
      var anyDirActive = !!(dirs.up || dirs.down || dirs.left || dirs.right);
      if (anyDirActive && TSG.Game && typeof TSG.Game.setInputSource === 'function') {
        TSG.Game.setInputSource('gamepad');
      }
      if (!isExploreContext(ctx)) {
        var dirKeys = ['up', 'down', 'left', 'right'];
        for (var d = 0; d < dirKeys.length; d++) {
          var dk = dirKeys[d];
          if (dirs[dk]) {
            if (!this._prevDirs[dk]) {
              this._dirTimers[dk] = this.REPEAT_INITIAL_DELAY;
              dispatchAction(dk);
            } else if (hasDt) {
              this._dirTimers[dk] -= dt;
              if (this._dirTimers[dk] <= 0) {
                this._dirTimers[dk] = Math.max(this.REPEAT_INTERVAL / 2, this.REPEAT_INTERVAL + this._dirTimers[dk]);
                dispatchAction(dk);
              }
            }
          } else {
            this._dirTimers[dk] = 0;
          }
        }
      } else {
        clearDirRepeatTimers(this);
      }
      this._prevDirs = { up: dirs.up, down: dirs.down, left: dirs.left, right: dirs.right };

      // 动作与肩键始终严格边沿触发（防止长按重复确认/切页）
      var consumed = false;
      for (var bi = 0; bi < TRACKED_BUTTONS.length; bi++) {
        var idx = TRACKED_BUTTONS[bi];
        var pressed = isPressed(btns[idx]);
        if (pressed && !this._prevButtons[idx]) {
          if (TSG.Game && typeof TSG.Game.setInputSource === 'function') {
            TSG.Game.setInputSource('gamepad');
          }
          var mapped = getContextAction(idx, ctx);
          if (mapped && !consumed) {
            consumed = true;
            dispatchAction(mapped);
          }
        }
        this._prevButtons[idx] = pressed;
      }
      return true;
    },

    getVirtualKeys: function () {
      return {
        up: !!this._virtualKeys.up,
        down: !!this._virtualKeys.down,
        left: !!this._virtualKeys.left,
        right: !!this._virtualKeys.right,
      };
    },

    isConnected: function () {
      return this._connectedCount > 0;
    },

    getStatus: function () {
      return {
        enabled: !!this.enabled,
        connected: this._connectedCount > 0,
        count: this._connectedCount,
        id: this._lastId,
        context: getCurrentContext(),
      };
    },
  };
})();