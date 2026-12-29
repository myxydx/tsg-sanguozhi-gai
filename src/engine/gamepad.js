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
    // 已清理废弃 skillTree 键位映射
  };

  function getCurrentContext() {
    if(TSG.Camp?.active())return 'camp';
    if (!TSG.Game) return 'other';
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
      if (ctx === 'chronicle') return 'tabPrev';
      if (ctx === 'prologue') return 'left';
      if (ctx === 'town_menu' && TSG.TownScene && TOWN_LR_MODES[TSG.TownScene.mode]) return 'left';
      if (ctx === 'battle') return 'repeat';
      if (ctx === 'world_menu') return 'left';
      return 'quickForm';
    }
    if (btnIdx === 5) {
      if (ctx === 'chronicle') return 'tabNext';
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

  function isPressed(btn) {
    if (!btn) return false;
    if (typeof btn === 'object') return !!(btn.pressed || (typeof btn.value === 'number' && btn.value > 0.5));
    return !!btn;
  }

  function dispatchAction(action) {
    if (!action || !TSG.Game) return;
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

    poll: function (dt) {
      if (!this.enabled) {
        if (this._connectedCount > 0) {
          this._connectedCount = 0;
          this._virtualKeys = { up: false, down: false, left: false, right: false };
          this._prevButtons = {};
          this._prevDirs = { up: false, down: false, left: false, right: false };
          clearDirRepeatTimers(this);
        }
        return false;
      }
      var pads = this._readPads();
      if (!pads || typeof pads.length !== 'number') {
        if (this._connectedCount > 0) {
          this._connectedCount = 0;
          this._lastId = null;
          this._virtualKeys = { up: false, down: false, left: false, right: false };
          this._prevButtons = {};
          this._prevDirs = { up: false, down: false, left: false, right: false };
          clearDirRepeatTimers(this);
        }
        return false;
      }
      var active = null;
      var count = 0;
      for (var i = 0; i < pads.length; i++) {
        var p = pads[i];
        if (p && (p.connected === undefined || p.connected)) {
          count++;
          if (!active) active = p;
        }
      }
      if (!active) {
        if (this._connectedCount > 0 || this._lastId !== null) {
          this._connectedCount = 0;
          this._lastId = null;
          this._virtualKeys = { up: false, down: false, left: false, right: false };
          this._prevButtons = {};
          this._prevDirs = { up: false, down: false, left: false, right: false };
          clearDirRepeatTimers(this);
        }
        return false;
      }
      this._connectedCount = count;
      this._lastId = active.id || 'gamepad';

      var btns = Array.isArray(active.buttons) ? active.buttons : [];
      var axes = Array.isArray(active.axes) ? active.axes : [];
      var dz = this.DEADZONE;
      var dirs = {
        up: isPressed(btns[12]) || (typeof axes[1] === 'number' && axes[1] < -dz),
        down: isPressed(btns[13]) || (typeof axes[1] === 'number' && axes[1] > dz),
        left: isPressed(btns[14]) || (typeof axes[0] === 'number' && axes[0] < -dz),
        right: isPressed(btns[15]) || (typeof axes[0] === 'number' && axes[0] > dz),
      };
      this._virtualKeys = dirs;

      var ctx = getCurrentContext();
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
                this._dirTimers[dk] = this.REPEAT_INTERVAL;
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
      for (var bi = 0; bi < TRACKED_BUTTONS.length; bi++) {
        var idx = TRACKED_BUTTONS[bi];
        var pressed = isPressed(btns[idx]);
        if (pressed && !this._prevButtons[idx]) {
          if (TSG.Game && typeof TSG.Game.setInputSource === 'function') {
            TSG.Game.setInputSource('gamepad');
          }
          var mapped = getContextAction(idx, ctx);
          if (mapped) dispatchAction(mapped);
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