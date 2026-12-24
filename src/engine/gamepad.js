(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 007 · Phase 4 Steam 准备底座：零依赖 Gamepad API 轮询骨架
  // 无手柄或环境不支持 navigator.getGamepads() 时静默空操作
  // 映射：D-pad / 左摇杆 -> 方向；A(0) -> confirm；B(1) -> cancel；
  //       LB(4) -> quickForm；RB(5) -> speed；Select(8) -> chronicle；Start(9) -> settings
  // ══════════════════════════════════════════════════════════════

  var BUTTON_MAP = {
    0: 'confirm',
    1: 'cancel',
    4: 'quickForm',
    5: 'speed',
    8: 'chronicle',
    9: 'settings',
  };

  function isExploreMode() {
    if (!TSG.Game || TSG.Game.settingsOpen || TSG.Game.chronicleOpen) return false;
    if (TSG.Game.banterQueue && TSG.Game.banterQueue.length > 0) return false;
    if (TSG.Game.storyEpitaphQueue && TSG.Game.storyEpitaphQueue.length > 0) return false;
    var sc = TSG.Game.scene;
    if (sc === 'world' && TSG.WorldScene && TSG.WorldScene.mode === 'explore') return true;
    if (sc === 'town' && TSG.TownWalkScene && TSG.TownWalkScene.mode === 'explore') return true;
    if (sc === 'dungeon' && TSG.DungeonScene && TSG.DungeonScene.mode === 'explore') return true;
    return false;
  }

  function isPressed(btn) {
    if (!btn) return false;
    if (typeof btn === 'object') return !!(btn.pressed || (typeof btn.value === 'number' && btn.value > 0.5));
    return !!btn;
  }

  function dispatchAction(action) {
    if (!action || !TSG.Game) return;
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
      return;
    }
    if (typeof TSG.Game.handleKey === 'function') {
      TSG.Game.handleKey(action);
    }
  }

  TSG.Gamepad = {
    DEADZONE: 0.38,
    enabled: true,
    _prevButtons: {},
    _prevDirs: { up: false, down: false, left: false, right: false },
    _virtualKeys: { up: false, down: false, left: false, right: false },
    _connectedCount: 0,
    _lastId: null,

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

    poll: function () {
      if (!this.enabled) {
        this._virtualKeys = { up: false, down: false, left: false, right: false };
        return false;
      }
      var pads = this._readPads();
      if (!pads || typeof pads.length !== 'number') {
        this._connectedCount = 0;
        this._virtualKeys = { up: false, down: false, left: false, right: false };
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
      this._connectedCount = count;
      if (!active) {
        this._lastId = null;
        this._virtualKeys = { up: false, down: false, left: false, right: false };
        this._prevButtons = {};
        this._prevDirs = { up: false, down: false, left: false, right: false };
        return false;
      }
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

      // 菜单/对话/战斗模式下按边沿触发离散方向键
      if (!isExploreMode()) {
        var dirKeys = ['up', 'down', 'left', 'right'];
        for (var d = 0; d < dirKeys.length; d++) {
          var dk = dirKeys[d];
          if (dirs[dk] && !this._prevDirs[dk]) {
            dispatchAction(dk);
          }
        }
      }
      this._prevDirs = { up: dirs.up, down: dirs.down, left: dirs.left, right: dirs.right };

      var btnIndices = Object.keys(BUTTON_MAP);
      for (var bi = 0; bi < btnIndices.length; bi++) {
        var idx = parseInt(btnIndices[bi], 10);
        var pressed = isPressed(btns[idx]);
        if (pressed && !this._prevButtons[idx]) {
          dispatchAction(BUTTON_MAP[idx]);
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
      };
    },
  };
})();
