(function () {
  window.TSG = window.TSG || {};

  var C = TSG.CONFIG.COLORS;
  var R = function () { return TSG.Renderer; };

  TSG.Game = {
    canvas: null,
    ctx: null,
    scene: 'title', // title, routeSelect, heroStorySelect, loadMenu, chapterCard, world, town, battle, victory
    state: null,
    titleIdx: 0,
    routeSelectIdx: 0,
    heroStoryIdx: 0,
    loadIdx: 0,
    epilogueIdx: 0,
    choiceInfo: null,
    choiceIdx: 0,
    banterQueue: null,
    banterTitle: '',
    afterBanter: null,
    storyEpitaphQueue: [],
    afterStoryEpitaph: null,
    _inRender: false,
    chapterCardInfo: null,
    prologueIdx: 0,
    interludeInfo: null,
    interludeIdx: 0,
    interludeLeftId: null,
    interludeRightId: null,
    interludeAfterFn: null,
    eggPhase: 'intro', // intro, choose, dialog, card
    eggIdx: 0,
    eggChoice: null,
    eggCardIdx: 0,
    eggReturnScene: 'title',
    settingsOpen: false,
    settingsIdx: 0,
    chronicleOpen: false,
    chronicleIdx: 0,
    dpr: 2,
    transition: null,
    heldKeys: { up: false, down: false, left: false, right: false },
    lastTime: 0,
    toastTimer: null,
    _firstPaintDone: false,
    _firstPaintMs: null,
    _lastRuntimeError: null,
    _errorGuardsInstalled: false,
    _bootStartMs: 0,
    lastInputSource: 'keyboard',

    // Task 12.3 · 多输入源热切换（零焦点重置 + 底部提示同步）
    setInputSource: function (source) {
      if (source !== 'keyboard' && source !== 'gamepad' && source !== 'mouse' && source !== 'touch') return this.lastInputSource;
      if (this.lastInputSource === source) return source;
      this.lastInputSource = source;
      this.syncInputHints();
      return source;
    },

    getPromptHints: function (sceneName) {
      var sc = sceneName || this.scene || 'title';
      var src = this.lastInputSource || 'keyboard';
      if (src === 'gamepad') {
        if (sc === 'battle') return '[A] 确认  [B] 撤回  [X] 重复上回合  [Y] 战报  [RB] 变速  [Select] 史册  [Start] 设置';
        return '[D-Pad/摇杆] 移动  [A] 确认  [B] 返回  [X] 驿站  [Select] 史册  [Start] 设置';
      }
      if (src === 'touch') {
        if (sc === 'battle') return '点触选项确认  右上[捷]展开战报/复读  对白点按推进';
        return '左下摇杆移动  右下[确认/返回]  右上[捷]快捷栏  横屏视野更佳';
      }
      if (src === 'mouse') {
        if (sc === 'battle') return '左键选择指令/目标  右键撤回  滚轮翻页  [L] 战报  [V] 变速';
        return '左键点选/对话  右键返回  滚轮翻页  [H] 史册';
      }
      if (sc === 'battle') return '[方向键/WASD] 选择  [Enter/Z] 确认  [Esc/X] 撤回  [R] 重复  [L] 战报  [V] 变速';
      const walking=(sc==='town'?TSG.TownWalkScene:TSG.WorldScene)?.mode==='explore';
      return '[方向键/WASD] 移动  [Enter/Z] 确认  [Esc/X] '+(walking?'菜单':'返回')+'  [T] 驿站  [H] 史册  [O] 设置';
    },

    syncInputHints: function () {
      if (typeof document === 'undefined' || !document.querySelector) return;
      var bar = document.querySelector('.controls-bar');
      if (!bar) return;
      bar.textContent = this.getPromptHints(this.scene);
    },

    showFallbackEntry: function (msg) {
      if (typeof document === 'undefined' || !document.getElementById) return;
      var ov = document.getElementById('fallbackEntryOverlay');
      var txt = document.getElementById('fallbackEntryMsg');
      if (txt && msg) txt.textContent = String(msg);
      if (ov) {
        ov.hidden = false;
        if (ov.classList && ov.classList.add) ov.classList.add('active');
      }
    },

    hideFallbackEntry: function () {
      if (typeof document === 'undefined' || !document.getElementById) return;
      var ov = document.getElementById('fallbackEntryOverlay');
      if (ov) {
        ov.hidden = true;
        if (ov.classList && ov.classList.remove) ov.classList.remove('active');
      }
    },

    _installGlobalErrorGuards: function () {
      if (this._errorGuardsInstalled) return;
      this._errorGuardsInstalled = true;
      var self = this;
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('error', function (ev) {
          var msg = (ev && ev.message) || '运行时异常';
          self._lastRuntimeError = msg;
          if (!self._firstPaintDone || self.scene === 'title' || self.scene === 'prologueBrief') {
            self.showFallbackEntry('画面初始化异常，可点击下方按钮直接进入：' + String(msg).slice(0, 48));
          }
        });
        window.addEventListener('unhandledrejection', function (ev) {
          var reason = (ev && ev.reason) ? String(ev.reason.message || ev.reason) : '异步任务异常';
          self._lastRuntimeError = reason;
          if (!self._firstPaintDone || self.scene === 'title' || self.scene === 'prologueBrief') {
            self.showFallbackEntry('资源异步加载失败，可点击下方按钮继续：' + reason.slice(0, 48));
          }
        });
      }
    },

    // Task 10.5 · 整数倍像素缩放计算（1080p/2K/4K 严格像素锐利，窄屏/移动端等比自适应）
    computeIntegerScale: function (availW, availH, dpr, logicalW, logicalH) {
      var lw = logicalW || TSG.CONFIG.WIDTH || 960;
      var lh = logicalH || TSG.CONFIG.HEIGHT || 640;
      var ratio = (typeof dpr === 'number' && isFinite(dpr) && dpr > 0) ? dpr : 1;
      var aw = Math.max(1, Number(availW) || lw);
      var ah = Math.max(1, Number(availH) || lh);
      var physW = Math.floor(aw * ratio);
      var physH = Math.floor(ah * ratio);
      var rawPhysScale = Math.min(physW / lw, physH / lh);
      if (rawPhysScale >= 1) {
        var intScale = Math.floor(rawPhysScale);
        var physDrawW = lw * intScale;
        var physDrawH = lh * intScale;
        var intCssW = Math.round((physDrawW / ratio) * 100) / 100;
        var intCssH = Math.round((physDrawH / ratio) * 100) / 100;
        return {
          mode: 'integer',
          integerScale: intScale,
          dpr: ratio,
          availW: aw,
          availH: ah,
          cssW: intCssW,
          cssH: intCssH,
          offsetX: Math.max(0, Math.round(((aw - intCssW) * 0.5) * 100) / 100),
          offsetY: Math.max(0, Math.round(((ah - intCssH) * 0.5) * 100) / 100),
          physDrawW: physDrawW,
          physDrawH: physDrawH,
          aspectRatio: lw / lh,
        };
      }
      var fitScale = Math.min(aw / lw, ah / lh);
      var fitCssW = Math.max(1, Math.floor(lw * fitScale));
      var fitCssH = Math.max(1, Math.floor(lh * fitScale));
      return {
        mode: 'fit',
        integerScale: 0,
        dpr: ratio,
        availW: aw,
        availH: ah,
        cssW: fitCssW,
        cssH: fitCssH,
        offsetX: Math.max(0, Math.round(((aw - fitCssW) * 0.5) * 100) / 100),
        offsetY: Math.max(0, Math.round(((ah - fitCssH) * 0.5) * 100) / 100),
        physDrawW: Math.round(fitCssW * ratio),
        physDrawH: Math.round(fitCssH * ratio),
        aspectRatio: lw / lh,
      };
    },

    applyCanvasScaling: function () {
      if (!this.canvas) return null;
      var isFull = !!(typeof document !== 'undefined' && (document.fullscreenElement || document.webkitFullscreenElement));
      var vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : TSG.CONFIG.WIDTH;
      var vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : TSG.CONFIG.HEIGHT;
      var isCompactMobile = !isFull && (vw <= 900 || vh <= 450);
      var availW = isFull ? vw : Math.max(320, vw - (isCompactMobile ? 16 : 44));
      var availH = isFull ? vh : Math.max(214, vh - (isCompactMobile ? 56 : 124));
      var rawDpr = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && window.devicePixelRatio > 0)
        ? window.devicePixelRatio
        : 1;
      var info = this.computeIntegerScale(availW, availH, rawDpr, TSG.CONFIG.WIDTH, TSG.CONFIG.HEIGHT);
      // P1-20: 避免 1080p@125% 或 3x 手机横屏被 floor(rawPhysScale) 压成邮票画布
      var fitScale = Math.min(availW / TSG.CONFIG.WIDTH, availH / TSG.CONFIG.HEIGHT);
      var fitW = Math.max(320, Math.floor(TSG.CONFIG.WIDTH * fitScale));
      var fitH = Math.max(214, Math.floor(TSG.CONFIG.HEIGHT * fitScale));
      if (info.cssW < fitW * 0.78) {
        info.cssW = fitW;
        info.cssH = fitH;
        info.mode = 'fit';
        info.offsetX = Math.max(0, Math.round(((availW - fitW) * 0.5) * 100) / 100);
        info.offsetY = Math.max(0, Math.round(((availH - fitH) * 0.5) * 100) / 100);
      }
      this._scaleInfo = info;
      if (this.canvas.style) {
        this.canvas.style.width = info.cssW + 'px';
        this.canvas.style.height = info.cssH + 'px';
        // 1226-Debug Item 6 · 整画布采用平滑输出避免汉字锯齿，像素精灵在 drawImage 层逐次关闭 smoothing
        this.canvas.style.imageRendering = 'auto';
      }
      var targetW = TSG.CONFIG.WIDTH * 2;
      var targetH = TSG.CONFIG.HEIGHT * 2;
      this.dpr = targetW / TSG.CONFIG.WIDTH;
      this.dprY = targetH / TSG.CONFIG.HEIGHT;
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dprY, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
      }
      return info;
    },

    init: function () {
      if (this._loopStarted) return;
      this._bootStartMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      this._installGlobalErrorGuards();
      this.canvas = document.getElementById('gameCanvas');
      var devDpr = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && window.devicePixelRatio > 0)
        ? window.devicePixelRatio
        : 2;
      this.dpr = Math.max(1, Math.min(2, devDpr));
      if (this.canvas) {
        this.canvas.width = TSG.CONFIG.WIDTH * this.dpr;
        this.canvas.height = TSG.CONFIG.HEIGHT * this.dpr;
      }
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.applyCanvasScaling();
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
      }
      if (TSG.Touch && TSG.Touch.init) TSG.Touch.init(this.canvas);
      this.applyLoadedSettings();
      if (TSG.Audio && TSG.Audio.playBGM) TSG.Audio.playBGM('title');
      this._loopStarted = true;
      this.bindInputs();
      this.bindUIButtons();
      this.syncTopBarButtons();
      this.syncInputHints();
      this._applyCaptureModeIfRequested();

      // P0 移动端首帧解耦：先完成首帧绘制与 RAF 循环启动，再异步分批预加载贴图资产
      var self = this;
      try {
        if (this.ctx) this.render();
        this._firstPaintDone = true;
        var nowBoot = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        this._firstPaintMs = Math.max(0, Math.round(nowBoot - this._bootStartMs));
        this.hideFallbackEntry();
      } catch (eBoot) {
        this._lastRuntimeError = String((eBoot && eBoot.message) || eBoot);
        this.showFallbackEntry('首帧绘制异常，点击下方按钮重试或直接开始');
      }

      this.lastTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      function loop(now) {
        var curNow = typeof now === 'number' ? now : Date.now();
        var dt = Math.max(0, Math.min(0.05, (curNow - self.lastTime) / 1000));
        self.lastTime = curNow;
        try {
          if(!document.hidden&&self.state&&self.scene !== 'title' && self.scene !== 'loadMenu')TSG.Save?.tickClock?.(self.state,dt);
          self.update(dt);
        } catch (eu) {
          self._lastRuntimeError = String((eu && eu.message) || eu);
          if (!self._firstPaintDone) self.showFallbackEntry('更新循环异常，点击继续');
        }
        try {
          if (self.ctx) {
            if(TSG.Camp)TSG.Camp.tick();
            self.render();
            if(TSG.Camp)TSG.Camp.draw(self.ctx);
            if (self.statusNode && self._statusScene !== self.scene) self._statusTick = 0;
            if (!self._statusTick) {
              self.updateFieldStatus();
              self._statusScene = self.scene;
            }
            self._statusTick = ((self._statusTick || 0) + 1) % 6;
            if(self._renderFault){self._renderFault=false;self.hideFallbackEntry();}
            if (!self._firstPaintDone) {
              self._firstPaintDone = true;
              var tFp = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
              self._firstPaintMs = Math.max(0, Math.round(tFp - self._bootStartMs));
              self.hideFallbackEntry();
            }
          }
        } catch (er) {
          self._lastRuntimeError = String(er?.stack || er);
          if(!self._renderFault)console.error('[TSG]',self.scene,er);
          self._renderFault=true;
          self.showFallbackEntry('渲染异常，点击下方按钮继续');
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);

      if (typeof setTimeout === 'function') {
        setTimeout(function () {
          try {
            if (TSG.Assets && TSG.Assets.preloadAll) {
              TSG.Assets.preloadAll(function () {
                if (TSG.CharArtLoader && TSG.CharArtLoader.preloadCore6) {
                  TSG.CharArtLoader.preloadCore6();
                }
              });
            }
          } catch (ea) {
            self._lastRuntimeError = String((ea && ea.message) || ea);
          }
        }, 0);
        setTimeout(function () {
          if (!self._firstPaintDone) {
            self.showFallbackEntry('启动耗时较长，可点击直接进入游戏');
          }
        }, 5000);
      } else if (TSG.Assets && TSG.Assets.preloadAll) {
        TSG.Assets.preloadAll(function () {
          if (TSG.CharArtLoader && TSG.CharArtLoader.preloadCore6) {
            TSG.CharArtLoader.preloadCore6();
          }
        });
      }
    },

    applyLoadedSettings: function (opts) {
      var fromImport = !!(opts && opts.fromImport);
      if (TSG.Save && TSG.Save.loadSettings) {
        var loaded = TSG.Save.loadSettings();
        if (loaded && TSG.SETTINGS) {
          Object.assign(TSG.SETTINGS, loaded);
        }
      }
      var prefs = (!fromImport && TSG.Audio && TSG.Audio.loadPrefs) ? TSG.Audio.loadPrefs() : null;
      var s = TSG.SETTINGS || { bgmVol: 0.7, sfxVol: 0.8, sfxMuted: false, audioMode: 'hd', battleSpeed: 1, difficulty: 'normal', commandMode: 'manual' };
      if (prefs && TSG.SETTINGS) {
        TSG.SETTINGS.bgmVol = prefs.bgmVolume;
        TSG.SETTINGS.sfxVol = prefs.sfxVolume;
        TSG.SETTINGS.sfxMuted = prefs.sfxMuted;
        TSG.SETTINGS.audioMode = prefs.audioMode;
      }
      TSG.CONFIG.BATTLE_SPEED = s.battleSpeed === 2 ? 2 : 1;
      if (TSG.Audio) {
        if (TSG.Audio.setBGMVolume) TSG.Audio.setBGMVolume(typeof s.bgmVol === 'number' ? s.bgmVol : 0.7);
        if (TSG.Audio.setSFXVolume) TSG.Audio.setSFXVolume(typeof s.sfxVol === 'number' ? s.sfxVol : 0.8);
        TSG.Audio.sfxMuted = !!s.sfxMuted;
        if (TSG.Audio.setAudioMode) TSG.Audio.setAudioMode(s.audioMode === 'synth' ? 'synth' : 'hd');
        if (TSG.Audio._applyGainTargets) TSG.Audio._applyGainTargets();
        if (fromImport && TSG.Audio.savePrefs) TSG.Audio.savePrefs();
      }
    },

    syncTopBarButtons: function () {
      var s = TSG.SETTINGS || {};
      var btnSpeed = document.getElementById('btnSpeed');
      var btnBgm = document.getElementById('btnBgm');
      var btnSfx = document.getElementById('btnSfx');
      var btnMute = document.getElementById('btnMute');
      var btnFs = document.getElementById('btnFullscreen');
      var gMuted = !!(TSG.Audio && TSG.Audio.muted);
      if (btnMute) btnMute.textContent = gMuted ? '开启声音' : '静音';
      if (btnSpeed) btnSpeed.textContent = '⏩ ' + (TSG.CONFIG.BATTLE_SPEED || 1) + 'x';
      if (btnBgm) {
        var vol = (TSG.Audio && TSG.Audio.getBGMVolume) ? TSG.Audio.getBGMVolume() : (typeof s.bgmVol === 'number' ? s.bgmVol : 1.0);
        btnBgm.textContent = (gMuted || vol === 0) ? '🔇 音乐关' : ('🎵 ' + Math.round(vol * 100) + '%');
      }
      if (btnSfx) {
        var sm = TSG.Audio ? !!TSG.Audio.sfxMuted : !!s.sfxMuted;
        var sVol = (TSG.Audio && TSG.Audio.getSFXVolume) ? TSG.Audio.getSFXVolume() : (typeof s.sfxVol === 'number' ? s.sfxVol : 0.8);
        btnSfx.textContent = (sm || sVol === 0) ? '🔇 音效关' : ('🔊 ' + Math.round(sVol * 100) + '%');
      }
      if (btnFs) {
        var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        btnFs.textContent = isFs ? '⛶ 退出全屏' : '⛶ 全屏';
      }
    },

    toggleFullscreen: function () {
      var el = document.querySelector('.screen-wrap') || this.canvas;
      var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      try {
        var target = isFs ? document : el;
        var toggle = isFs ? (document.exitFullscreen || document.webkitExitFullscreen)
          : (el.requestFullscreen || el.webkitRequestFullscreen);
        if (!toggle) return this.toast('当前环境不支持全屏切换');
        var result = toggle.call(target);
        result?.catch?.(() => this.toast('全屏切换被拒绝，请检查浏览器权限'));
      } catch (e) {
        this.toast('当前环境不支持全屏切换');
      }
    },

    toggleSettings: function () {
      if (this.settingsOpen) this.settingsOpen = false;
      else {
        if (this.chronicleOpen) this.toggleChronicle();
        this.resetHeldKeys?.();
        this.settingsOpen = true;
      }
      if (this.settingsOpen) {
        this.settingsIdx = 0;
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
      } else if (TSG.Audio && TSG.Audio.playSFX) {
        TSG.Audio.playSFX('cancel');
      }
    },

    toggleChronicle: function () {
      if (!this.state) {
        this.toast('开始征途后方可启阅《季汉本纪》');
        return;
      }
      if (this.chronicleOpen) {
        this.chronicleOpen = false;
        if(TSG.ChronicleUI)TSG.ChronicleUI.replay=null;
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cancel');
        if (TSG.Audio && this._preChronicleBgm && this._preChronicleBgm !== 'chronicle') {
          var prevB = this._preChronicleBgm;
          this._preChronicleBgm = null;
          TSG.Audio.playBGM(prevB);
        }
      } else {
        this.settingsOpen = false;
        this.resetHeldKeys?.();
        this.chronicleOpen = true;
        this.chronicleIdx = 0;
        if (TSG.Chronicle) TSG.Chronicle.ensure(this.state);
        if (TSG.Audio) {
          if (TSG.Audio.bgmName && TSG.Audio.bgmName !== 'chronicle') {
            this._preChronicleBgm = TSG.Audio.bgmName;
          }
          TSG.Audio.playBGM('chronicle');
          if (TSG.Audio.playSFX) TSG.Audio.playSFX('ui_scroll');
        }
      }
    },

    saveSettingsNow: function () {
      if (TSG.Save && TSG.Save.saveSettings && TSG.SETTINGS) {
        var failed = TSG.Save.saveSettings(TSG.SETTINGS) === false;
        if (failed && !this._settingsFailed) this.toast('设置未能保存，仅本次生效');
        this._settingsFailed = failed;
      }
      this.syncTopBarButtons();
    },

    exportSavesJSON: function () {
      if (!TSG.Save || !TSG.Save.exportAllJSON) return { ok: false, method: 'none', bytes: 0 };
      var data = '';
      try {
        data = TSG.Save.exportAllJSON();
        var backup = JSON.parse(data);
        var damaged = Object.keys(backup.unreadable || {});
        var notice = damaged.length ? '（异常栏位 ' + damaged.join('、') + ' 仅保留原文）' : '';
        if (!damaged.length && !Object.keys(backup.saves || {}).length) {
          this.toast('暂无存档可导出，请先保存进度');
          return { ok:false, method:'none', bytes:0 };
        }
        var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(data).length :
          encodeURIComponent(data).replace(/%[0-9A-F]{2}/g, '_').length;
      } catch (eRead) {
        this.toast('导出存档失败：' + eRead.message);
        return { ok: false, method: 'none', bytes: 0 };
      }
      try {
        if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL && typeof document !== 'undefined' && document.createElement) {
          var blob = new Blob([data], { type: 'application/json;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          try {
            var a = document.createElement('a');
            a.href = url;
            a.download = 'tsg_saves_backup.json';
            document.body.appendChild(a);
            try { a.click(); } finally { document.body.removeChild(a); }
          } finally {
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          }
          this.toast('已导出存档备份 tsg_saves_backup.json' + notice);
          return { ok: true, method: 'download', bytes: bytes, data: data };
        }
      } catch (eDl) {}
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          var copy = navigator.clipboard.writeText(data);
          var result = { ok: true, method: 'clipboard', bytes: bytes, data: data };
          var copied = () => this.toast('已复制存档备份 JSON 至剪贴板' + notice);
          if (copy?.then) {
            result.completion = Promise.resolve(copy).then(() => {
              copied();
              return true;
            }, () => {
              result.ok = false;
              this.toast('复制失败，请允许剪贴板访问后重试');
              return false;
            });
          } else copied();
          return result;
        }
      } catch (eClip) {}
      this.toast('当前环境暂不支持文件下载或剪贴板');
      return { ok: false, method: 'fallback', bytes: bytes, data: data };
    },

    importSavesFromText: function (rawText) {
      if (!TSG.Save || !TSG.Save.importAllJSON) return { ok: false, error: '存档模块不可用' };
      var res = TSG.Save.importAllJSON(String(rawText || ''));
      if (res && res.ok) {
        this.applyLoadedSettings({ fromImport: true });
        this.syncTopBarButtons();
        var msg = '成功导入 ' + res.count + ' 个存档栏位！';
        if (res.warning) msg += '（' + res.warning + '）';
        this.toast(msg);
      } else {
        this.toast('导入失败：' + ((res && res.error) || '格式无效'));
      }
      return res;
    },

    // Task 12.5 · 只读商店截图定位钩子（仅显式 ?capture=<scene> 时触发）
    _applyCaptureModeIfRequested: function () {
      if (typeof location === 'undefined' || !location.search) return false;
      var m = /[?&]capture=([a-z0-9_]+)/i.exec(location.search);
      if (!m) return false;
      var mode = String(m[1]).toLowerCase();
      try {
        if (mode === 'title') {
          this.scene = 'title';
          this.transition = null;
          return true;
        }
        this.startNewGame();
        this.transition = null;
        this.chapterCardInfo = null;
        this.banterQueue = [];
        this.storyEpitaphQueue = [];
        // 截屏演示场景补齐三兄弟便于展示完整队伍、立绘与 2 帧战斗精灵
        if (this.state && TSG.createGeneral && this.state.party && this.state.party.length < 3) {
          this.state.party = [
            TSG.createGeneral('liubei', 6),
            TSG.createGeneral('guanyu', 6),
            TSG.createGeneral('zhangfei', 6),
          ];
        }
        if (mode === 'world') {
          this.scene = 'world';
          if (TSG.WorldScene) {
            if (typeof TSG.WorldScene.enter === 'function') TSG.WorldScene.enter(this.state);
            TSG.WorldScene.mode = 'explore';
          }
          return true;
        }
        if (mode === 'town' && TSG.TownWalkScene && TSG.TOWNS && TSG.TOWNS.taoyuan) {
          this.scene = 'town';
          TSG.TownWalkScene.enter(this.state, TSG.TOWNS.taoyuan);
          return true;
        }
        if (mode === 'battle_open' && TSG.Battle && TSG.createGeneral) {
          var hulaoEnemies = [TSG.createGeneral('lvbu', 5)];
          this.scene = 'battle';
          TSG.Battle.start(this.state, hulaoEnemies, { isSiege: true, townId: 'hulao', bgType: 'siege' }, function () {});
          this.transition = null;
          this.scene = 'battle';
          return true;
        }
        if (mode === 'battle' && TSG.Battle && TSG.createGeneral) {
          var foes = [TSG.createGeneral('caocao', 6), TSG.createGeneral('chengyuanzhi', 4)];
          this.scene = 'battle';
          TSG.Battle.start(this.state, foes, { isSiege: false, bgType: 'plain' }, function () {});
          this.transition = null;
          this.scene = 'battle';
          TSG.Battle.phase = 'cmd';
          return true;
        }
        if (mode === 'chronicle') {
          this.scene = 'world';
          if (TSG.WorldScene && typeof TSG.WorldScene.enter === 'function') TSG.WorldScene.enter(this.state);
          this.chronicleOpen = true;
          this.chronicleIdx = 0;
          return true;
        }
        if (mode === 'happy_ending') {
          var epB = (Array.isArray(TSG.EPILOGUE_SLIDES) ? TSG.EPILOGUE_SLIDES.length : 0);
          this.scene = 'victory';
          this.epilogueIdx = epB + (TSG.ChronicleUI ? 1 : 0);
          return true;
        }
      } catch (eCap) {
        this._lastRuntimeError = String((eCap && eCap.message) || eCap);
      }
      return false;
    },

    triggerImportSaves: function () {
      var input = document.getElementById('saveImportInput');
      if (input) {
        input.value = '';
        input.click();
      } else {
        this.toast('未找到导入控件');
      }
    },

    transitionTo: function (fn, type, duration) {
      this.resetHeldKeys?.();
      this.padKeys = {};
      if (this.heldKeys) {
        this.heldKeys.up = false; this.heldKeys.down = false;
        this.heldKeys.left = false; this.heldKeys.right = false;
      }
      if (TSG.Touch && typeof TSG.Touch.resetInputs === 'function') TSG.Touch.resetInputs();
      if (this.transition && !this.transition.switched && this.transition.fn) {
        this.transition.switched = true;
        try { this.transition.fn(); } catch (et0) { this._lastRuntimeError = String((et0 && et0.message) || et0); }
      }
      this.transition = {
        type: type || 'fade',
        progress: 0,
        duration: duration || (type === 'shutter' ? 0.56 : 0.36),
        switched: false,
        startedAt: Date.now(),
        fn: fn || function () {},
        color: '#060810',
      };
    },

    syncWorldBGM: function () {
      if (!TSG.Audio) return;
      var chIdx = (this.state && typeof this.state.chapterIdx === 'number') ? this.state.chapterIdx : 0;
      if (chIdx >= 7 && chIdx <= 8) TSG.Audio.playBGM('northExp');
      else TSG.Audio.playBGM('world');
    },

    toast: function (msg) {
      var el = document.getElementById('statusToast');
      if (!el || !msg) return;
      // #8 · Toast 最多 2 条排队与去重，避免连续提示互相顶掉
      this._toastQueue = this._toastQueue || [];
      if (this._toastActiveMsg === msg || this._toastQueue.indexOf(msg) >= 0) return;
      if (this._toastActiveMsg) {
        if (this._toastQueue.length < 2) this._toastQueue.push(msg);
        return;
      }
      var selfT = this;
      this._toastActiveMsg = msg;
      el.textContent = msg;
      if (el.classList && typeof el.classList.add === 'function') el.classList.add('show');
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(function () {
        if (el.classList && typeof el.classList.remove === 'function') el.classList.remove('show');
        selfT._toastActiveMsg = null;
        if (selfT._toastQueue && selfT._toastQueue.length > 0) {
          selfT.toast(selfT._toastQueue.shift());
        }
      }, 2200);
    },

    bindCompactControls: function () {
      var game = this;
      var keys = document.getElementById('fieldKeys');
      if (!keys || !keys.querySelectorAll) return;
      this.statusNode = document.getElementById('fieldStatus');
      var more = document.getElementById('btnMore');
      more.onclick = function () {
        var expanded = more.parentNode.classList.toggle('expanded');
        more.setAttribute('aria-expanded', String(expanded));
        more.textContent = expanded ? '收起' : '更多';
        resetPad();
      };
      var padContacts = {};
      function resetPad() {
        padContacts = {};
        game.padKeys = {};
      }
      resetPad();
      window.addEventListener('blur',resetPad);
      window.addEventListener('resize',resetPad);
      function release(event) {
        var action = padContacts[event.pointerId];
        delete padContacts[event.pointerId];
        if (action && !Object.values(padContacts).includes(action)) delete game.padKeys[action];
      }
      window.addEventListener('pointerup',release);
      window.addEventListener('pointercancel',release);
      window.addEventListener('pagehide',resetPad);
      document.addEventListener('visibilitychange',resetPad);
      keys.querySelectorAll('button').forEach(function (button) {
        var action = button.dataset.action;
        function press() {
          game.setInputSource('touch');
          try { if (TSG.Audio && TSG.Audio.unlock) TSG.Audio.unlock(); } catch (_) {}
          game.handleKey(action);
        }
        button.addEventListener('pointerdown',function (event) {
          if (event.button > 0) return;
          event.preventDefault();
          padContacts[event.pointerId] = action;
          try { if (button.setPointerCapture && event.pointerId !== undefined) button.setPointerCapture(event.pointerId); } catch (_) {}
          if (action in game.heldKeys) game.padKeys[action] = true;
          press();
        });
        ['lostpointercapture','pointercancel','pointerup'].forEach(function (e) { button.addEventListener(e,release); });
        button.onclick = function (event) { if (!event.detail || !window.PointerEvent) press(); };
      });
    },

    updateFieldStatus: function () {
      if(this.canvas?.dataset && this.canvas.dataset.scene!==this.scene)this.canvas.dataset.scene=this.scene;
      if (!this.statusNode) return;
      var s = this.state, msg = this.scene;
      if (this.settingsOpen) msg = '系统设置 · ' + ['难度','指令','倍速','音乐','音效','音源','全屏','导出','导入','返回'][this.settingsIdx];
      else if (this.chronicleOpen) msg = '季汉本纪';
      else if (this.scene === 'title') msg = '三国孔明传·北伐版 · ' + this.getTitleMenuItems()[this.titleIdx];
      else if (this.scene === 'loadMenu') msg = TSG.Save.slotLabel(['auto',1,2,3][this.loadIdx]);
      else if (s && this.scene === 'world') {
        var targets = TSG.getFieldTargets(s);
        msg = '第' + (s.chapterIdx + 1) + '章 · ' + (targets.length ? '前往' + TSG.TOWNS[targets[0]].name : '世界地图');
        msg += ' · 金 ' + s.gold + ' · 策力 ' + s.sp;
        if (TSG.WorldScene.mode === 'menu') msg += ' · 菜单第' + (TSG.WorldScene.menuIdx+1) + '项';
      } else if (this.scene === 'town') msg = TSG.TownWalkScene.town.name;
      else if (this.scene === 'dungeon') msg = TSG.DungeonScene.dungeon.name;
      else if (this.scene === 'battle') msg = '战斗 · 第' + TSG.Battle.turnNum + '回合';
      else msg = ({chapterCard:'章节序幕',victory:'战役胜利',prologueBrief:'序章'})[this.scene] || '三国孔明传·北伐版';
      if (TSG.Save.autoFailed) msg = '自动存档失败 · 设置中导出备份';
      if (this.statusNode.textContent !== msg) this.statusNode.textContent = msg;
    },

    bindUIButtons: function () {
      this.bindCompactControls();
      var self = this;
      var btnMute = document.getElementById('btnMute');
      var btnBgm = document.getElementById('btnBgm');
      var btnSfx = document.getElementById('btnSfx');
      var btnSpeed = document.getElementById('btnSpeed');
      var btnSave = document.getElementById('btnQuickSave');
      var btnLoad = document.getElementById('btnQuickLoad');
      var btnSettings = document.getElementById('btnSettings');
      var btnChronicle = document.getElementById('btnChronicle');
      var btnFullscreen = document.getElementById('btnFullscreen');
      var importInput = document.getElementById('saveImportInput');
      var fallbackStartBtn = document.getElementById('fallbackStartBtn');
      if (fallbackStartBtn) {
        fallbackStartBtn.addEventListener('click', function () {
          try { if (TSG.Audio && TSG.Audio.unlock) TSG.Audio.unlock(); } catch (e) {}
          self._lastRuntimeError = null;
          self.hideFallbackEntry();
          try {
            if (self.scene === 'title') {
              self.startNewGame();
            } else if (self.ctx) {
              self.render();
            }
          } catch (ef) {
            self._lastRuntimeError = String((ef && ef.message) || ef);
            self.toast('重试进入失败，请刷新页面');
          }
        });
      }
      if (btnSpeed) {
        btnSpeed.addEventListener('click', function () {
          TSG.CONFIG.BATTLE_SPEED = TSG.CONFIG.BATTLE_SPEED === 2 ? 1 : 2;
          if (TSG.SETTINGS) TSG.SETTINGS.battleSpeed = TSG.CONFIG.BATTLE_SPEED;
          self.saveSettingsNow();
          self.toast('战斗速度已切换为 ' + TSG.CONFIG.BATTLE_SPEED + 'x');
        });
      }
      if (btnBgm) {
        btnBgm.addEventListener('click', function () {
          TSG.Audio.unlock();
          if (TSG.Audio.cycleBGMVolume) {
            var vol = TSG.Audio.cycleBGMVolume();
            if (TSG.SETTINGS) TSG.SETTINGS.bgmVol = vol;
            self.saveSettingsNow();
            self.toast(vol === 0 ? '已关闭背景音乐' : ('背景音乐音量：' + Math.round(vol * 100) + '%'));
          } else if (TSG.Audio.toggleBGM) {
            var bm = TSG.Audio.toggleBGM();
            btnBgm.textContent = bm ? '🔇 音乐关' : '🎵 音乐';
            self.toast(bm ? '已关闭背景音乐' : '已开启背景音乐');
          }
        });
      }
      if (btnSfx) {
        btnSfx.addEventListener('click', function () {
          TSG.Audio.unlock();
          if (TSG.Audio.toggleSFX) {
            var sm = TSG.Audio.toggleSFX();
            if (TSG.SETTINGS) {
              TSG.SETTINGS.sfxMuted = sm;
              if (TSG.Audio.getSFXVolume) TSG.SETTINGS.sfxVol = TSG.Audio.getSFXVolume();
            }
            self.saveSettingsNow();
            self.toast(sm ? '已关闭音效' : '已开启音效');
          }
        });
      }
      if (btnMute) {
        btnMute.addEventListener('click', function () {
          TSG.Audio.unlock();
          var m = TSG.Audio.toggleMute();
          btnMute.textContent = m ? '开启声音' : '静音';
          self.toast(m ? '已全部静音' : '已恢复声音');
        });
      }
      if (btnSave) {
        btnSave.addEventListener('click', function () {
          if (!self.state) {
            self.toast('请先开始游戏后再存档');
            return;
          }
          // P0-9: 拦截全员 0 兵死档快速保存
          var totalHp = ((self._prologueBackup||self.state).party || []).reduce(function (acc, g) { return acc + (g && g.soldiers > 0 ? g.soldiers : 0); }, 0);
          if (totalHp <= 0) {
            self.toast('全军兵力耗尽，不可在阵亡状态存档');
            return;
          }
          if (!TSG.Save.confirmSlot(1,self.state,true)) return;
          var ok = TSG.Save.save(1, self.state);
          self.toast(ok ? '已存至栏位 1，读档返回世界地图' : '存档失败');
        });
      }
      if (btnLoad) {
        btnLoad.addEventListener('click', function () {
          var loaded = TSG.Save.load(1);
          if (!loaded) {
            self.toast('栏位 1 · ' + TSG.Save.slotProblem(1));
            return;
          }
          if (!TSG.Save.confirmSlot(1,self.state,false)) return;
          self.loadState(loaded);
          self.toast('已读取栏位 1 存档');
        });
      }
      if (btnSettings) {
        btnSettings.addEventListener('click', function () {
          TSG.Audio.unlock();
          self.toggleSettings();
        });
      }
      if (btnChronicle) {
        btnChronicle.addEventListener('click', function () {
          TSG.Audio.unlock();
          self.toggleChronicle();
        });
      }
      if (btnFullscreen) {
        btnFullscreen.addEventListener('click', function () {
          self.toggleFullscreen();
        });
      }
      if (importInput) {
        importInput.addEventListener('change', function (ev) {
          var file = ev.target.files && ev.target.files[0];
          if (!file) return;
          if (self._importReader) self._importReader.abort();
          try {
            var reader = self._importReader = new FileReader();
            reader.onload = function () {
              if (self._importReader !== reader) return;
              self._importReader = null;
              self.importSavesFromText(reader.result);
            };
            reader.onerror = function () {
              if (self._importReader !== reader) return;
              self._importReader = null;
              self.toast('无法读取备份，请检查文件权限');
            };
            reader.readAsText(file, 'utf-8');
          } catch (error) {
            self._importReader = null;
            self.toast('读取备份失败，请重新选择文件');
          }
        });
      }
      document.addEventListener('fullscreenchange', function () { self.applyCanvasScaling(); self.syncTopBarButtons(); });
      document.addEventListener('webkitfullscreenchange', function () { self.applyCanvasScaling(); self.syncTopBarButtons(); });
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('resize', function () { self.applyCanvasScaling(); });
        window.visualViewport?.addEventListener?.('resize', function () { self.applyCanvasScaling(); });
      }
    },

    mapKeyAction: function (code) {
      var K = TSG.CONFIG.KEYS;
      if (K.UP.indexOf(code) >= 0) return 'up';
      if (K.DOWN.indexOf(code) >= 0) return 'down';
      if (K.LEFT.indexOf(code) >= 0) return 'left';
      if (K.RIGHT.indexOf(code) >= 0) return 'right';
      if (code === 'NumpadEnter' || K.CONFIRM.indexOf(code) >= 0) return 'confirm';
      if (K.CANCEL.indexOf(code) >= 0) return 'cancel';
      if (K.MUTE.indexOf(code) >= 0) return 'mute';
      if (K.MINIMAP && K.MINIMAP.indexOf(code) >= 0) return 'minimap';
      if (K.SPEED && K.SPEED.indexOf(code) >= 0) return 'speed';
      if (K.SETTINGS && K.SETTINGS.indexOf(code) >= 0) return 'settings';
      if (K.LOG && K.LOG.indexOf(code) >= 0) return 'log';
      if (K.CHRONICLE && K.CHRONICLE.indexOf(code) >= 0) return 'chronicle';
      if (code==='KeyP')return 'review';
      if (K.REPEAT && K.REPEAT.indexOf(code) >= 0) return 'repeat';
      if (K.QUICK_FORM && K.QUICK_FORM.indexOf(code) >= 0) return 'quickForm';
      if (code === 'KeyC') return 'cycleHubris';
      if (code === 'KeyF' && this.scene === 'battle') return 'speed';
      if (code === 'Tab' && this.scene === 'battle' && TSG.Battle && TSG.Battle.phase !== 'command' && TSG.Battle.phase !== 'subSkill' && TSG.Battle.phase !== 'subForm' && TSG.Battle.phase !== 'subItem' && TSG.Battle.phase !== 'targetEnemy' && TSG.Battle.phase !== 'targetAlly') return 'speed';
      if (K.FAST_TRAVEL && K.FAST_TRAVEL.indexOf(code) >= 0) return 'fastTravel';
      return null;
    },

    bindInputs: function () {
      var self = this;
      var pressedCodes = new Map();
      function resetKeys() {
        pressedCodes.clear();
        Object.keys(self.heldKeys).forEach(function (key) { self.heldKeys[key] = false; });
      }
      self.resetHeldKeys = resetKeys;
      window.addEventListener('blur',resetKeys);
      function refreshSlots() { if (TSG.Save) TSG.Save.invalidateSlots(); }
      window.addEventListener('focus',refreshSlots);
      window.addEventListener('storage',refreshSlots);
      function syncVisibility(hidden) {
        if (hidden) {
          TSG.Touch?.resetInputs?.();
          self.stageHeld = null;
          resetKeys(); self.padKeys = {};
          if (TSG.Audio && TSG.Audio.pauseForBackground) TSG.Audio.pauseForBackground();
        } else {
          refreshSlots();
          if (TSG.Audio && TSG.Audio.resumeFromBackground) TSG.Audio.resumeFromBackground();
        }
      }
      document.addEventListener('visibilitychange', function () { syncVisibility(document.hidden); });
      window.addEventListener('pagehide', function () { syncVisibility(true); });
      window.addEventListener('pageshow', function (event) {
        if (event.persisted && !document.hidden) syncVisibility(false);
      });
      // 1226-Debug Item 32 · 调试控制台开关（` 或 F9）；打开时拦截画布输入避免误触
      window.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
        if (e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable)) return;
        if (e.target && e.target.tagName === 'BUTTON' && /^(Space|Enter|NumpadEnter)$/.test(e.code)) return;
        if (e.repeat && /^(Backquote|F9)$/.test(e.code)) return;
        if ((e.code === 'Backquote' || e.code === 'F9') && TSG.DebugConsole && typeof TSG.DebugConsole.toggle === 'function') {
          e.preventDefault();
          resetKeys();
          self.padKeys = {};
          TSG.Touch?.resetInputs?.();
          TSG.DebugConsole.toggle();
          return;
        }
        if (TSG.DebugConsole && TSG.DebugConsole.isOpen && TSG.DebugConsole.isOpen()) {
          return;
        }
        var action = self.mapKeyAction(e.code);
        if (!action) return;
        if (e.target && e.target.tagName === 'BUTTON' && self.canvas && self.canvas.focus) self.canvas.focus();
        if (self.stageHeld === e.code) { e.preventDefault(); return; }
        if (TSG.EventStage?.current) {
          e.preventDefault();
          if (!e.repeat && (action === 'confirm' || action === 'cancel')) {
            self.stageHeld = e.code;
            TSG.EventStage.skip(action==='confirm');
          }
          return;
        }
        e.preventDefault();
        self.setInputSource('keyboard');
        TSG.Audio.unlock();
        if (self.scene === 'title' && TSG.Audio && TSG.Audio.bgmName !== 'title' && TSG.Audio.playBGM) {
          TSG.Audio.playBGM('title');
        }
        var directional = ['up','down','left','right'].includes(action);
        if (e.repeat && !directional) return;
        if (action === 'mute') {
          var m = TSG.Audio.toggleMute();
          var btn = document.getElementById('btnMute');
          if (btn) btn.textContent = m ? '开启声音' : '静音';
          self.toast(m ? '已静音' : '已恢复声音');
          return;
        }
        if (action === 'speed') {
          TSG.CONFIG.BATTLE_SPEED = TSG.CONFIG.BATTLE_SPEED === 2 ? 1 : 2;
          if (TSG.SETTINGS) TSG.SETTINGS.battleSpeed = TSG.CONFIG.BATTLE_SPEED;
          self.saveSettingsNow();
          self.toast('战斗速度已切换为 ' + TSG.CONFIG.BATTLE_SPEED + 'x');
          return;
        }
        if (action === 'settings') {
          if (e.repeat) return;
          self.toggleSettings();
          return;
        }
        if (action === 'chronicle') {
          if (e.repeat) return;
          self.toggleChronicle();
          return;
        }
        if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
          if (!self.settingsOpen && !self.chronicleOpen && !self.transition && (!e.repeat || pressedCodes.has(e.code))) {
            pressedCodes.set(e.code, action);
            self.heldKeys[action] = true;
          }
        }
        if (e.repeat && self.settingsOpen && directional && (action === 'left' || action === 'right') &&
            self.settingsIdx !== 3 && self.settingsIdx !== 4) return;
        if (e.repeat && self.scene === 'town' && TSG.TownWalkScene && (TSG.TownWalkScene.lake || TSG.TownWalkScene.workshop)) return;
        if (e.repeat && !self.settingsOpen && !self.chronicleOpen && self.scene === 'world' && TSG.WorldScene.mode === 'explore') return;
        self.handleKey(action);
      });

      window.addEventListener('blur', function(){ self.stageHeld=null; });
      window.addEventListener('keyup', function (e) {
        if(self.stageHeld===e.code)self.stageHeld=null;
        var action = self.mapKeyAction(e.code);
        if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
          pressedCodes.delete(e.code);
          self.heldKeys[action] = Array.from(pressedCodes.values()).includes(action);
        }
      });

      if (this.canvas) {
        var unifiedPointer = !!(TSG.Touch && TSG.Touch.usesPointerEvents);
        if (!unifiedPointer) {
          this.canvas.addEventListener('click', function (e) {
            if (TSG.Touch && TSG.Touch.shouldIgnoreSyntheticClick && TSG.Touch.shouldIgnoreSyntheticClick()) {
              return;
            }
            self.setInputSource('mouse');
            TSG.Audio.unlock();
            var pt = self.canvasEventToLogical(e);
            if (!pt) return;
            if(TSG.EventStage?.tap?.(pt.x,pt.y))return;
            if (!self.transition && !self.settingsOpen && !self.chronicleOpen && TSG.UIHitbox && TSG.UIHitbox.handleClick(pt.x, pt.y)) {
              return;
            }
            self.handleCanvasClick(pt.x, pt.y);
          });
          this.canvas.addEventListener('mousemove', function (e) {
            var pt = self.canvasEventToLogical(e);
            if (!pt) return;
            if (!self.transition && !self.settingsOpen && TSG.UIHitbox) {
              var hit = TSG.UIHitbox.handleMove(pt.x, pt.y);
              if (!hit && !self.chronicleOpen && self.scene === 'battle' && TSG.Battle && TSG.Battle.handleMove) {
                hit = TSG.Battle.handleMove(pt.x, pt.y);
              }
              self.canvas.style.cursor = hit ? 'pointer' : '';
            } else {
              self.canvas.style.cursor = '';
            }
          });
        }
        this.canvas.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          if (!self.transition && !self.settingsOpen && TSG.UIHitbox) {
            TSG.UIHitbox.handleRightClick();
          }
        });
        this.canvas.addEventListener('wheel', function (e) {
          if (e.ctrlKey || e.metaKey || !e.deltaY) return;
          if (!self.transition && !self.settingsOpen && TSG.UIHitbox && TSG.UIHitbox.handleWheel(e.deltaY)) {
            e.preventDefault();
          }
        }, { passive: false });
      }
    },

    getCanvasMetrics: function () {
      if (!this.canvas || !this.canvas.getBoundingClientRect) return null;
      var rect = this.canvas.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return null;
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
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
      return {
        dpr: this.dpr || 1,
        logicalW: W,
        logicalH: H,
        rect: rect,
        drawW: drawW,
        drawH: drawH,
        offsetX: offsetX,
        offsetY: offsetY,
        scaleX: W / drawW,
        scaleY: H / drawH,
      };
    },

    canvasEventToLogical: function (e) {
      var m = this.getCanvasMetrics();
      if (!m || !e) return null;
      // clientX/Y and rect are CSS pixels. DPR applies only to the backing store.
      var x = (e.clientX - m.rect.left - m.offsetX) * m.scaleX;
      var y = (e.clientY - m.rect.top - m.offsetY) * m.scaleY;
      return x >= 0 && x <= m.logicalW && y >= 0 && y <= m.logicalH ? { x: x, y: y } : null;
    },

    handleCanvasClick: function (cx, cy) {
      if (this.currentMemorial()) return this.handleKey('confirm');
      if(TSG.EventStage?.tap?.(cx,cy))return;
      if (this.transition) return;
      if (this.chronicleOpen && this.state && TSG.Chronicle) {
        if (TSG.ChronicleUI && TSG.UIHitbox && TSG.UIHitbox.handleClick && TSG.UIHitbox.handleClick(cx, cy)) {
          return;
        }
        var Wc = TSG.CONFIG.WIDTH;
        var cbx = 84, cby = 48, cbw = Wc - 168, cbh = 544;
        if (cx < cbx || cx > cbx + cbw || cy < cby || cy > cby + cbh) {
          this.toggleChronicle();
        }
        return;
      }
      if (this.settingsOpen) {
        var W = TSG.CONFIG.WIDTH;
        var boxX = 164, boxY = 56, boxW = W - 328, boxH = 528;
        var startY = boxY + 60, rowH = 42;
        if (cx >= boxX + 20 && cx <= boxX + boxW - 20 && cy >= startY && cy < startY + rowH * 10) {
          var row = Math.floor((cy - startY) / rowH);
          if ((cy - startY) % rowH >= rowH - 6) return;
          this.settingsIdx = row;
          if ((row === 3 || row === 4) && cx >= boxX + 210 && cx <= boxX + 386) {
            var level = Math.max(0, Math.min(10, Math.floor((cx - boxX - 216) / 17) + 1));
            this.adjustSetting(row, 0, level / 10);
            return;
          }
          if (row === 0 || row === 3 || row === 4 || row === 5) {
            this.adjustSetting(row, cx < boxX + boxW - 86 ? -1 : 1);
          } else {
            this.adjustSetting(row, 1);
          }
        } else if (cx < boxX || cx > boxX + boxW || cy < boxY || cy > boxY + boxH) {
          this.toggleSettings();
        }
        return;
      }

      if (this.storyEpitaphQueue?.length) return this.dismissStoryEpitaph();
      if (TSG.CutscenePlayer?.isActive?.()) return TSG.CutscenePlayer.handleClick();
      if (this.banterQueue?.length) return this.advanceBanterOverlay();

      if (this.scene === 'title') {
        var titleItems = this.getTitleMenuItems();
        var titleMenuY = titleItems.length >= 5 ? 286 : 324;
        var mx = TSG.CONFIG.WIDTH / 2 - 160;
        var my = titleMenuY;
        if (cx >= mx && cx <= mx + 320 && cy >= my + 8 && cy < my + 8 + 44 * titleItems.length) {
          this.titleIdx = Math.floor((cy - (my + 8)) / 44);
          this.handleKey('confirm');
        }
        return;
      }

      if (this.scene === 'routeSelect') {
        var rBoxes = [
          { x: 86,  y: 228, w: 380, h: 242, idx: 0 },
          { x: 494, y: 228, w: 380, h: 242, idx: 1 },
        ];
        for (var rbi = 0; rbi < rBoxes.length; rbi++) {
          var rb = rBoxes[rbi];
          if (cx >= rb.x && cx <= rb.x + rb.w && cy >= rb.y && cy <= rb.y + rb.h) {
            this.routeSelectIdx = rb.idx;
            this.handleKey('confirm');
            return;
          }
        }
        return;
      }

      if (this.scene === 'loadMenu') {
        var Wl = TSG.CONFIG.WIDTH;
        var lx0 = 130, lx1 = Wl - 130, ly0 = 178, lineHL = 48, startYL = ly0+10;
        if (cx >= lx0 && cx <= lx1 && cy >= startYL && cy < startYL + lineHL * 4) {
          this.loadIdx = Math.floor((cy - startYL) / lineHL);
          this.handleKey('confirm');
        } else if (cx < lx0 || cx > lx1 || cy < ly0 || cy > ly0 + 232) {
          this.handleKey('cancel');
        }
        return;
      }

      if (this.scene === 'prologueBrief') {
        this.advancePrologueBrief();
        return;
      }

      if (this.scene === 'chapterCard') {
        this._exitChapterCard();
        return;
      }

      if (this.scene === 'victory') {
        this.handleKey('confirm');
        return;
      }

      if (this.scene === 'world' && TSG.WorldScene && (TSG.WorldScene.mode === 'dialog' || TSG.WorldScene.mode === 'message')) {
        this.handleKey('confirm');
        return;
      }
      if (this.scene === 'town' && TSG.TownWalkScene && (TSG.TownWalkScene.mode === 'dialog' || TSG.TownWalkScene.mode === 'message')) {
        this.handleKey('confirm');
        return;
      }
      if (this.scene === 'dungeon' && TSG.DungeonScene && (TSG.DungeonScene.mode === 'dialog' || TSG.DungeonScene.mode === 'message')) {
        this.handleKey('confirm');
        return;
      }

      if (this.scene === 'interlude') {
        this.advanceInterlude();
        return;
      }

      if (this.scene === 'modernEgg') {
        var egg = TSG.MODERN_GIFT_EGG;
        var We = TSG.CONFIG.WIDTH;
        if (this.eggPhase === 'intro' || this.eggPhase === 'dialog') {
          this.advanceModernEgg();
        } else if (this.eggPhase === 'choose' && egg && Array.isArray(egg.options)) {
          for (var ei = 0; ei < egg.options.length; ei++) {
            var eoy = 178 + ei * 84;
            if (cx >= 120 && cx <= We - 120 && cy >= eoy && cy <= eoy + 70) {
              this.eggIdx = ei;
              this.selectModernEggOption(ei);
              return;
            }
          }
        } else if (this.eggPhase === 'card') {
          var cardBtnY = 448;
          for (var bi = 0; bi < 2; bi++) {
            var bx = We / 2 - 188 + bi * 204;
            if (cx >= bx && cx <= bx + 172 && cy >= cardBtnY && cy <= cardBtnY + 46) {
              this.eggCardIdx = bi;
              this.handleModernEggCardConfirm();
              return;
            }
          }
        }
        return;
      }

      if (this.scene === 'strategicChoice' && this.choiceInfo) {
        var Wc = TSG.CONFIG.WIDTH;
        for (var ci = 0; ci < 2; ci++) {
          var cyOpt = 286 + ci * 112;
          if (cx >= 120 && cx <= Wc - 120 && cy >= cyOpt && cy <= cyOpt + 94) {
            this.choiceIdx = ci;
            this.applyStrategicChoice(ci);
            return;
          }
        }
        return;
      }

      if (this.scene === 'town' && TSG.TownWalkScene && TSG.TownWalkScene.mode === 'explore' && TSG.UIHitbox && TSG.UIHitbox.handleClick && TSG.UIHitbox.handleClick(cx, cy)) {
        return;
      }

      if (this.scene === 'battle' && TSG.Battle && TSG.Battle.handleClick) {
        TSG.Battle.handleClick(cx, cy);
      }
    },

    adjustSetting: function (idx, dir, volume) {
      if (!TSG.SETTINGS) TSG.SETTINGS = { bgmVol: 0.7, sfxVol: 0.8, sfxMuted: false, audioMode: 'hd', battleSpeed: 1, difficulty: 'normal', commandMode: 'manual' };
      var s = TSG.SETTINGS;
      if (idx === 0) {
        var ord = TSG.DIFFICULTY_ORDER || ['normal', 'strategist', 'epic'];
        var ci = ord.indexOf(s.difficulty || 'normal');
        if (ci < 0) ci = 0;
        s.difficulty = ord[(ci + dir + ord.length) % ord.length];
        if (this.state) this.state.difficulty = s.difficulty;
        this.saveSettingsNow();
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
      } else if (idx === 1) {
        s.commandMode = s.commandMode === 'squad' ? 'manual' : 'squad';
        this.saveSettingsNow();
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
      } else if (idx === 2) {
        s.battleSpeed = s.battleSpeed === 2 ? 1 : 2;
        TSG.CONFIG.BATTLE_SPEED = s.battleSpeed;
        this.saveSettingsNow();
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
      } else if (idx === 3) {
        var curV = (TSG.Audio && TSG.Audio.getBGMVolume) ? TSG.Audio.getBGMVolume() : (typeof s.bgmVol === 'number' ? s.bgmVol : 0.7);
        var nextV = volume ?? Math.round(Math.max(0, Math.min(1, curV + dir * 0.1)) * 10) / 10;
        s.bgmVol = nextV;
        if (TSG.Audio && TSG.Audio.setBGMVolume) TSG.Audio.setBGMVolume(nextV);
        this.saveSettingsNow();
      } else if (idx === 4) {
        var curSV = (TSG.Audio && TSG.Audio.getSFXVolume) ? TSG.Audio.getSFXVolume() : (typeof s.sfxVol === 'number' ? s.sfxVol : 0.8);
        if (TSG.Audio?.sfxMuted) curSV = 0;
        var nextSV = volume ?? Math.round(Math.max(0, Math.min(1, curSV + dir * 0.1)) * 10) / 10;
        s.sfxVol = nextSV;
        s.sfxMuted = (nextSV === 0);
        if (TSG.Audio && TSG.Audio.setSFXVolume) TSG.Audio.setSFXVolume(nextSV);
        this.saveSettingsNow();
        if (nextSV > 0 && TSG.Audio) TSG.Audio.playSFX('ui_confirm');
      } else if (idx === 5) {
        var nextMode = (TSG.Audio && TSG.Audio.toggleAudioMode)
          ? TSG.Audio.toggleAudioMode()
          : (s.audioMode === 'synth' ? 'hd' : 'synth');
        s.audioMode = nextMode;
        this.saveSettingsNow();
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
      } else if (idx === 6) {
        this.toggleFullscreen();
      } else if (idx === 7) {
        this.exportSavesJSON();
      } else if (idx === 8) {
        this.triggerImportSaves();
      } else if (idx === 9) {
        this.settingsOpen = false;
        if (TSG.Audio) TSG.Audio.playSFX('cancel');
      }
    },

    handleSettingsKey: function (action) {
      var totalRows = 10;
      if (this.settingsIdx >= 6 && (action === 'left' || action === 'right')) return;
      if (action === 'up') { this.settingsIdx = (this.settingsIdx + totalRows - 1) % totalRows; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
      else if (action === 'down') { this.settingsIdx = (this.settingsIdx + 1) % totalRows; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
      else if (action === 'left') this.adjustSetting(this.settingsIdx, -1);
      else if (action === 'right') this.adjustSetting(this.settingsIdx, 1);
      else if (action === 'confirm') this.adjustSetting(this.settingsIdx, 1);
      else if (action === 'cancel') { this.settingsOpen = false; if (TSG.Audio) TSG.Audio.playSFX('cancel'); }
    },

    currentMemorial: function () {
      if (this.transition || this.stageHeld || this.settingsOpen || this.chronicleOpen || this.storyEpitaphQueue?.length || this.banterQueue?.length ||
          TSG.EventStage?.current || TSG.CutscenePlayer?.active || TSG.Camp?.active() ||
          !['world','town','victory'].includes(this.scene)) return null;
      const s = this.state;
      return s?.memorials?.[s.pendingMemorials?.[0]];
    },

    drawMemorial: function (ctx, r) {
      const ren = R();
      ctx.fillStyle = '#100f10';
      ctx.fillRect(0,0,960,640);
      ren.drawBox(ctx,86,70,788,500,'#998259');
      ren.drawText(ctx,'追 思  ·  '+r.name,480,110,'#E9D6AC',28,'center',true);
      ren.drawPortrait(ctx,136,184,144,TSG.GENERALS[r.id] || r,{breathAmp:0});
      const age = r.age ? '   享年'+(r.estimated?'约':'')+r.age+'岁' : '';
      ren.drawText(ctx,r.year+'年'+(r.month?r.month+'月':'')+'   '+r.reason+age,320,196,'#EEE4CE',19,'left',true);
      ren.drawText(ctx,'等级 '+r.lv+'    ·    随军获胜 '+(r.battles||0)+' 场    ·    '+TSG.OfficerAge.getRouteLabel(this.state),320,244,'#C8B891',16);
      ren.drawText(ctx,'史 评',320,304,'#E2C278',18,'left',true);
      ren.drawWrappedText(ctx,r.review,136,358,686,25,'#E0D8C6',16,false);
      ren.drawText(ctx,'确认 / 点击继续    ·    尚有 '+(this.state.pendingMemorials.length-1)+' 人',480,524,'#B9A682',14,'center');
    },

    handleKey: function (action) {
      if (this.currentMemorial()) {
        if (action==='confirm' || action==='cancel') {
          this.state.pendingMemorials.shift();
          if (!this.state.branchSnapshot && this.scene!=='victory') TSG.Save?.save('auto',this.state);
        }
        return;
      }
      if (TSG.Camp && TSG.Camp.active()) return;
      if (this.stageHeld) return;
      if (TSG.EventStage?.current) {
        if (action === 'confirm' || action === 'cancel') TSG.EventStage.skip(action==='confirm');
        return;
      }
      if (this.transition) return;
      if (this.settingsOpen) {
        this.handleSettingsKey(action);
        return;
      }
      if (this.chronicleOpen) {
        if (TSG.ChronicleUI && TSG.ChronicleUI.handleKey) {
          TSG.ChronicleUI.handleKey(action, this.state);
          return;
        }
        var chOpen = this.state && TSG.Chronicle ? TSG.Chronicle.ensure(this.state) : null;
        if (action === 'cancel' || action === 'chronicle') {
          this.toggleChronicle();
        } else if (chOpen && chOpen.pendingIdx >= 0) {
          if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
            this.chronicleIdx = (this.chronicleIdx + 1) % 2;
            if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
          } else if (action === 'confirm') {
            var vResK = TSG.Chronicle.applyVerdict(this.state, this.chronicleIdx === 0 ? 'honest' : 'spin');
            if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
            if (vResK && vResK.msg) this.toast(vResK.msg);
          }
        }
        return;
      }

      if (this.storyEpitaphQueue && this.storyEpitaphQueue.length > 0) {
        if (action === 'confirm' || action === 'cancel') {
          this.dismissStoryEpitaph();
        }
        return;
      }

      if (TSG.CutscenePlayer && TSG.CutscenePlayer.isActive && TSG.CutscenePlayer.isActive()) {
        TSG.CutscenePlayer.handleKey(action);
        return;
      }

      if (this.banterQueue && this.banterQueue.length > 0) {
        if (action === 'confirm' || action === 'cancel') {
          this.advanceBanterOverlay(action==='cancel');
        }
        return;
      }

      if (this.scene === 'strategicChoice') {
        if (action === 'up' || action === 'down') {
          this.choiceIdx = (this.choiceIdx + 1) % 2;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          this.applyStrategicChoice(this.choiceIdx);
        }
        return;
      }

      if (this.scene === 'title') {
        var tItems = this.getTitleMenuItems();
        var tLen = tItems.length;
        if (action === 'up') {
          this.titleIdx = (this.titleIdx - 1 + tLen) % tLen;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.titleIdx = (this.titleIdx + 1) % tLen;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          var pickedTitle = tItems[this.titleIdx];
          if (this.titleIdx === 0) {
            this.scene = 'routeSelect';
            this.routeSelectIdx = 0;
          } else if (this.titleIdx === 1) {
            this.scene = 'loadMenu';
            this.loadIdx = 0;
          } else if (this.titleIdx === 2) {
            this.settingsOpen = true;
            this.settingsIdx = 0;
          } else if (pickedTitle === '太康元年·晋军伐吴' && TSG.JinConquestWu) {
            TSG.JinConquestWu.start(this);
          }
        }
        return;
      }

      if (this.scene === 'routeSelect') {
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
          this.routeSelectIdx = this.routeSelectIdx === 0 ? 1 : 0;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          this.scene = 'title';
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        } else if (action === 'confirm') {
          if (TSG.Audio) TSG.Audio.playSFX('confirm');
          this.startNewGame({ campaignRoute: this.routeSelectIdx === 0 ? 'history' : 'fantasy' });
        }
        return;
      }

      if (this.scene === 'interlude') {
        if (action === 'confirm') {
          this.advanceInterlude();
        } else if (action === 'cancel') {
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
          this.finishInterlude();
        }
        return;
      }

      if (this.scene === 'modernEgg') {
        var eggK = TSG.MODERN_GIFT_EGG;
        var optLen = (eggK && Array.isArray(eggK.options)) ? eggK.options.length : 0;
        if (this.eggPhase === 'intro' || this.eggPhase === 'dialog') {
          if (action === 'confirm') this.advanceModernEgg();
          else if (action === 'cancel') {
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            if (this.eggPhase === 'intro') {
              this.eggPhase = 'choose';
              this.eggIdx = 0;
            } else {
              this.eggPhase = 'card';
              this.eggCardIdx = 0;
            }
          }
        } else if (this.eggPhase === 'choose') {
          if (action === 'up' && optLen > 0) {
            this.eggIdx = (this.eggIdx - 1 + optLen) % optLen;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
          } else if (action === 'down' && optLen > 0) {
            this.eggIdx = (this.eggIdx + 1) % optLen;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
          } else if (action === 'confirm' && optLen > 0) {
            this.selectModernEggOption(this.eggIdx);
          } else if (action === 'cancel') {
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            this.goTitle();
          }
        } else if (this.eggPhase === 'card') {
          if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
            this.eggCardIdx = (this.eggCardIdx + 1) % 2;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
          } else if (action === 'confirm') {
            this.handleModernEggCardConfirm();
          } else if (action === 'cancel') {
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            this.goTitle();
          }
        }
        return;
      }

      if (this.scene === 'loadMenu') {
        var slotOrder = ['auto', 1, 2, 3];
        if (action === 'up') { this.loadIdx = (this.loadIdx + 3) % 4; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.loadIdx = (this.loadIdx + 1) % 4; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.scene = 'title'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var loaded = TSG.Save.load(slotOrder[this.loadIdx]);
          if (loaded) {
            TSG.Audio.playSFX('confirm');
            this.loadState(loaded);
          } else {
            TSG.Audio.playSFX('cancel');
            this.toast(TSG.Save.slotProblem(slotOrder[this.loadIdx]));
          }
        }
        return;
      }

      if (this.scene === 'prologueBrief') {
        if(this.skipPending){
          this.skipPending=false;
          if(action==='cancel')this.skipPrologueBrief();
          return;
        }
        if (action === 'confirm' || action === 'right') {
          this.advancePrologueBrief();
        } else if(this._prologueCanRetry&&action==='repeat'){
          this._prologueCanRetry=false;TSG.PrologueCh0.phaseIdx=1;this._launchPrologueBattle(TSG.PrologueCh0.getCurrentPhase());
        } else if (action === 'left' && TSG.PrologueCh0.beatIdx>0) {
          TSG.PrologueCh0.beatIdx--;this.prologueLetters=0;
          if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'cancel') {
          this.skipPending=true;
        }
        return;
      }

      if (this.scene === 'chapterCard') {
        if (action === 'confirm' || action === 'cancel' || action) {
          this._exitChapterCard();
        }
        return;
      }

      if (this.scene === 'world') {
        TSG.WorldScene.handleKey(action);
      } else if (this.scene === 'town') {
        if (TSG.TownWalkScene) TSG.TownWalkScene.handleKey(action);
        else TSG.TownScene.handleKey(action);
      } else if (this.scene === 'dungeon') {
        TSG.DungeonScene.handleKey(action);
      } else if (this.scene === 'battle') {
        TSG.Battle.handleKey(action);
      } else if (this.scene === 'victory') {
        var activeSlides = this.getActiveEpilogueSlides ? this.getActiveEpilogueSlides(this.state) : [];
        var totalSlides = activeSlides.length + (TSG.ChronicleUI ? 1 : 0) + 1;
        if(action==='right'){this.epilogueIdx=totalSlides-1;return;}
        if (action === 'confirm') {
          if (totalSlides > 0 && this.epilogueIdx < totalSlides - 1) {
            this.epilogueIdx++;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
          } else {
            if (TSG.Save && TSG.Save.markCleared) TSG.Save.markCleared();
            if (!this.startModernEgg('title')) this.goTitle();
          }
        } else if (action === 'cancel') {
          if (totalSlides > 0 && this.epilogueIdx > 0) {
            this.epilogueIdx--;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
          } else if (totalSlides === 0) {
            if (TSG.Save && TSG.Save.markCleared) TSG.Save.markCleared();
            if (!this.startModernEgg('title')) this.goTitle();
          }
        } else if (action === 'chronicle' && TSG.ChronicleUI && TSG.ChronicleUI.exportWarScrollPNG) {
          TSG.ChronicleUI.exportWarScrollPNG(this.state);
          this.toast('已导出《季汉本纪》战史长卷 PNG');
        }
      }
    },

    showPrologueBrief: function () {
      this.prologueShotTime=0;
      if (TSG.PrologueCh0) {
        TSG.PrologueCh0.reset();
        this.prologueLetters=0;this._prologueCanRetry=false;
        this.scene = 'prologueBrief';
        var ph0 = TSG.PrologueCh0.getCurrentPhase();
        if (TSG.Audio && TSG.Audio.playBGM) {
          TSG.Audio.playBGM((ph0 && ph0.bgm) || 'council');
        }
        return;
      }
      this.showChapterCard(TSG.CHAPTERS[0], null);
    },

    advancePrologueBrief: function () {
      if (!TSG.PrologueCh0 || !TSG.PrologueCh0.active) {
        this.skipPrologueBrief();
        return;
      }
      var ph = TSG.PrologueCh0.getCurrentPhase();
      if (!ph) {
        this.skipPrologueBrief();
        return;
      }
      if (ph.type === 'battle') {
        this._launchPrologueBattle(ph);
        return;
      }
      const size=TSG.PrologueCh0.getCurrentBeat()?.text?.length||0;
      if(this.prologueLetters<size){this.prologueLetters=size;return;}
      this._prologueCanRetry=false;
      this.prologueLetters=0;
      var beats = Array.isArray(ph.beats) ? ph.beats : [];
      if (TSG.PrologueCh0.beatIdx + 1 < beats.length) {
        TSG.PrologueCh0.beatIdx++;
        var nb = beats[TSG.PrologueCh0.beatIdx];
        if (nb && nb.flash) this._prologueFlash = 0.45;
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX((nb && nb.sfx) || 'ui_scroll');
        return;
      }
      TSG.PrologueCh0.phaseIdx++;
      TSG.PrologueCh0.beatIdx = 0;
      var nextPh = TSG.PrologueCh0.getCurrentPhase();
      if (!nextPh) {
        this.skipPrologueBrief();
        return;
      }
      if (nextPh.type === 'battle') {
        this._launchPrologueBattle(nextPh);
        return;
      }
      if (TSG.Audio && TSG.Audio.playBGM && nextPh.bgm) {
        TSG.Audio.playBGM(nextPh.bgm);
      }
      var firstB = Array.isArray(nextPh.beats) ? nextPh.beats[0] : null;
      if (firstB && firstB.flash) this._prologueFlash = 0.45;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX((firstB && firstB.sfx) || 'ui_scroll');
    },

    _launchPrologueBattle: function (ph) {
      if (!this.state || !TSG.PrologueCh0) return;
      // 序章战消耗的药品、临时将领及战功只在本场有效。
      this._prologueBackup=this.state;
      this.state=JSON.parse(JSON.stringify(this.state));
      var tmpParty = TSG.PrologueCh0.buildTempParty();
      this.state.party = tmpParty;
      this.state.reserves = [];
      this.state.strategistId = 'zhangjiao';
      this.state.sp = TSG.getMaxSP ? TSG.getMaxSP(tmpParty[0], this.state) : 45;
      var enemies = TSG.PrologueCh0.buildBattleEnemies();
      var spec = TSG.PROLOGUE_CH0.battleSpec;
      this.startBattle(enemies, {
        isPrologueBattle: true,
        bgType: spec.bgType || 'plain',
        introText: spec.introText || spec.title,
        openDialogue: ph.openDialogue || null,
        skipRivalDialogue: true,
      });
    },

    _restorePrologueParty: function () {
      if (this._prologueBackup && this.state) {
        this.state=this._prologueBackup;
        this._prologueBackup = null;
      }
    },

    skipPrologueBrief: function () {
      this._restorePrologueParty();
      if (TSG.PrologueCh0) TSG.PrologueCh0.active = false;
      if (this.state) this.state.prologueCompleted = true;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('ui_seal');
      // 消除开局多余章卡闪跳：直接平滑进入桃园村正式开局
      this._exitingChapterCard = false;
      this._exitChapterCard();
    },

    _exitChapterCard: function () {
      if (this._exitingChapterCard) return;
      this._exitingChapterCard = true;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
      var selfCc = this;
      this.transitionTo(function () {
        selfCc._exitingChapterCard = false;
        selfCc.scene = 'world';
        TSG.WorldScene.enter(selfCc.state);
        if (!selfCc.state.openingPlayed && TSG.OPENING_DIALOG && TSG.OPENING_DIALOG.length > 0) {
          selfCc.state.openingPlayed = true;
          if (TSG.Audio) TSG.Audio.playBGM('council');
          var introLines=TSG.OPENING_DIALOG.slice();
          if(TSG.Journey){
            TSG.Journey.book(selfCc.state).sent=true;
            introLines.push({speaker:'桃园老妇',text:'玄德，烦你到村里桃树下找张飞。替我捎句话，酒先别开，给回村的人留一碗。'});
          }
          TSG.WorldScene.playDialog(introLines, function () {
            selfCc.checkAndTriggerStoryFlow({ trigger: 'chapterAdvance', chapterIdx: selfCc.state.chapterIdx }, function () {
              selfCc.syncWorldBGM();
            });
          });
        } else {
          selfCc.checkAndTriggerStoryFlow({ trigger: 'chapterAdvance', chapterIdx: selfCc.state.chapterIdx }, function () {
            selfCc.syncWorldBGM();
          });
        }
      }, 'fade', 0.35);
    },

    showChapterCard: function (chapter, prevClearText) {
      var self = this;
      var go = function () {
        var idx = (chapter && typeof chapter.num === 'number') ? Math.max(0, chapter.num - 1) : 0;
        var vCard = (TSG.CHAPTER_CARDS && TSG.CHAPTER_CARDS[idx]) || {
          chapterIdx: idx,
          era: (chapter && chapter.year) || '',
          title: (chapter && chapter.title) || '',
          comment: (chapter && chapter.intro) || '',
        };
        self.chapterCardInfo = {
          chapter: chapter,
          vCard: vCard,
          elapsed: 0,
          prevClearText: prevClearText || null,
        };
        self._exitingChapterCard = false;
        self.scene = 'chapterCard';
        if (TSG.Audio) {
          if (TSG.Audio.playSFX) TSG.Audio.playSFX('bossIntro');
          TSG.Audio.playBGM('council');
        }
      };
      if (this.scene === 'title' || this.scene === 'loadMenu' || this.scene === 'prologueBrief') go();
      else this.transitionTo(go, 'fade', 0.35);
    },

    startNewGame: function (opts) {
      this.resetSessionEffects();
      opts = opts || {};
      var fac = TSG.PROTAGONIST;
      var startTown = TSG.TOWNS[fac.startTown];
      var townOwners = {};
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        townOwners[tid] = TSG.TOWNS[tid].defaultOwner;
      });
      townOwners[fac.startTown] = 'shu';

      var party = fac.startParty.map(function (id) {
        return TSG.createGeneral(id, fac.startLv);
      });
      var strategist = party.find(function (g) { return g.id === fac.startStrategist; }) || party[0];

      this.state = {
        factionId: 'shu',
        chapterIdx: 0,
        gold: fac.startGold,
        sp: TSG.getMaxSP(strategist),
        formation: 'san',
        strategistId: strategist.id,
        party: party,
        reserves: [],
        items: JSON.parse(JSON.stringify(fac.startItems)),
        townOwners: townOwners,
        recruitedHidden: {},
        openedTreasures: {},
        clearedDungeons: {},
        openedDungeonChests: {},
        caveEffects: [],
        activeBuffs: [],
        townHiddenFound: {},
        stats: { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 },
        unlockedAchievements: {},
        skillPoints: 0,
        reputation: 0,
        hubris: 0,
        unlockedNodes: {},
        gearBag: [
          { id: 'gejin', plus: 0 },
          { id: 'mudun', plus: 0 },
          { id: 'liema', plus: 0 },
        ],
        openingPlayed: false,
        campaignRoute: opts.campaignRoute || '',
        prologueCompleted: !!opts.skipPrologue,
        villageQuestsDone: {},
        seenBondBanters: {},
        choices: {},
        exploredWorld: [],
        exploredDungeon: {},
        mapVersion: 2,
        difficulty: (TSG.SETTINGS && TSG.SETTINGS.difficulty) || 'normal',
        playerX: startTown.x,
        playerY: startTown.y + 1,
        taxStepsLeft: 0,
      };
      // P1-1: 统一开局与读档状态归一化
      if (TSG.Save && TSG.Save.normalize) {
        this.state = TSG.Save.normalize(this.state);
      }
      if (!this.state.prologueCompleted && TSG.PrologueCh0) {
        this.showPrologueBrief();
      } else {
        this.showChapterCard(TSG.CHAPTERS[0], null);
      }
    },

    // 以旧档已有的战果为准。挑战不补占城、不推进章节、不另发奖励。
    optionalFront: function () {
      var st=this.state, f=st?.storyState?.flags;
      if(st?.townOwners?.wuzhang!=='shu'||!f?.ev_10_done||!f.act3_cleared)return [];
      var ids=['changan','xuchang','jianye'].filter(id=>st.townOwners[id]!=='shu');
      if(!f.ending_reached&&!f.ev_11_done&&!f.ev_12_done)ids.unshift('finale');
      return ids;
    },

    finishCampaign: function () {
      if(!this.optionalFront().includes('finale')||this.scene!=='world')return false;
      if(TSG.Front?.intercept(this,'changan'))return true;
      const st=this.state;
      const finish=()=>{
        const f=st.storyState.flags;
        if(!f.ending_reached||!!f.ev_11_done===!!f.ev_12_done)return;
        f.postgame_complete=true;
        TSG.Save?.endingVolumes?.(f);
        this.scene='victory';
        this.epilogueIdx=0;
        TSG.checkAchievements?.(st);
        TSG.Save?.save('auto',st);
        TSG.Audio?.playBGM('epilogue');
      };
      this.runStoryCheckpoint('A4_E06','wuzhang',true,finish);
      return true;
    },

    runStoryCheckpoint: function (through,townId,ending,finish) {
      let previous=null;
      const next=()=>{
        const context={trigger:'siegeCheckpoint',through,townId};
        const hit=TSG.StoryFlow.findLiveEventForContext(this.state,context);
        if(hit&&hit.event.id!==previous){
          previous=hit.event.id;
          this.checkAndTriggerStoryFlow(context,next);
          return;
        }
        if(ending&&this.state.storyState.flags.if_gate_check&&
           TSG.CutscenePlayer?.playEndingIfReady(this.state,finish))return;
        finish();
      };
      next();
    },

    syncChapterProgress: function (showCard) {
      var prevIdx = this.state.chapterIdx || 0;
      var prevClear = null;
      var advanced = false;

      while (this.state.chapterIdx < TSG.CHAPTERS.length) {
        var ch = TSG.CHAPTERS[this.state.chapterIdx];
        var done = ch.targets.every(function (tid) {
          return TSG.Game.state.townOwners[tid] === 'shu';
        });
        if (!done) break;
        prevClear = ch.clearText;
        this.state.chapterIdx++;
        advanced = true;
      }

      // P0-1: 推进至第 2 章（广宗已破）后自动开通官驿传送
      if (this.state.chapterIdx >= 1) {
        this.state.fastTravelUnlocked = true;
        if (this.state.storyState && this.state.storyState.flags) {
          this.state.storyState.flags.fast_travel_unlocked = true;
        } else if (TSG.StoryState && TSG.StoryState.normalize) {
          var ssFt = TSG.StoryState.normalize(this.state.storyState);
          ssFt.setFlag('fast_travel_unlocked', true);
          this.state.storyState = ssFt.toPlain();
        }
      }
      if (advanced) TSG.CampaignRoute?.reconcile(this.state);

      var owned = Object.keys(TSG.TOWNS).filter(function (k) {
        return TSG.Game.state.townOwners[k] === 'shu';
      }).length;
      var total = Object.keys(TSG.TOWNS).length;

      if (this.state.chapterIdx >= TSG.CHAPTERS.length || owned >= total) {
        this.state.chapterIdx = TSG.CHAPTERS.length - 1;
        this.scene = 'victory';
        if(this.state.storyState?.flags?.ending_reached)TSG.Save?.markCleared?.();
        TSG.Save?.endingVolumes?.(this.state.storyState?.flags);
        this.epilogueIdx = 0;
        if (TSG.JinConquestWu && TSG.JinConquestWu.unlock) {
          TSG.JinConquestWu.unlock(this.state);
        }
        if (TSG.Audio) {
          TSG.Audio.playSFX('levelUp');
          if (TSG.Audio.setTempoScale) TSG.Audio.setTempoScale(1.0);
          this.playEndingMusic();
        }
        return 'victory';
      }

      if (advanced && this.state.chapterIdx > prevIdx && showCard) {
        this.showChapterCard(TSG.CHAPTERS[this.state.chapterIdx], prevClear);
        return 'chapterCard';
      }
      return 'world';
    },

    playEndingMusic: function () {
      const isIf=this.getHappyEndingSummary(this.state).isIf;
      TSG.Audio?.playBGM(isIf?'ending_if':'epilogue');
    },

    resetSessionEffects: function () {
      // 离开旧进度时丢弃队列与回调，避免触发旧战斗结算或过场。
      if (TSG.Battle) {
        var battle = TSG.Battle;
        battle.active = false;
        battle.state = battle.onFinish = battle.actionAnim = battle.fx = null;
        battle.flashUnit = battle.lungeUnit = battle.lastPressure = battle.cutin = null;
        battle.preludeMeta = battle.openDialogueMeta = null;
        battle.pendingAction = battle.frontPhase = battle.subBoss = null;
        for (var key of ['enemies', 'roundQueue', 'msgQueue', 'pendingRecruits', 'uiRects',
          'manualOrders', 'lastRoundOrders', 'preludeQueue', 'openDialogueQueue', 'floatingTexts']) {
          battle[key] = [];
        }
      }
      if (TSG.CutscenePlayer) {
        TSG.CutscenePlayer.active = false;
        TSG.CutscenePlayer.currentScene = null;
        TSG.CutscenePlayer.stateRef = TSG.CutscenePlayer.onComplete = TSG.CutscenePlayer.onBattleHandoff = null;
      }
      TSG.EventStage?.skip?.();
      this._prologueBackup=null;
      if(TSG.PrologueCh0)TSG.PrologueCh0.active=false;
      if (TSG.Camp && TSG.Camp.active && TSG.Camp.active()) {
        try { document.getElementById('camp')?.close?.(); } catch (e) {}
      }
      if (TSG.Director && typeof TSG.Director.reset === 'function') TSG.Director.reset();
      if (TSG.Audio) {
        TSG.Audio._resumeSeconds = {};
        TSG.Audio._resumeSteps = {};
      }
      this.transition = null;
      this.banterQueue = null;
      this.storyEpitaphQueue = [];
      this.choiceInfo = null;
      this.settingsOpen = false;
      this.chronicleOpen = false;
      this.stageHeld = this.afterBanter = this.afterStoryEpitaph = this._epitaphPrevBgm = null;
      this.interludeInfo = this.interludeAfterFn = null;
      this.chapterCardInfo = null;
      this._exitingChapterCard = this._prologueCanRetry = false;
      if (TSG.WorldScene) {
        var world = TSG.WorldScene;
        world.state = world.pendingTown = world.pendingCrush = world.statusSwapIdx = null;
        world.afterMsg = world.afterDialog = world.aftermath = null;
        world.dialogQueue = [];
        world.stepsSinceBattle = 0;
      }
    },

    loadState: function (loadedState) {
      var self = this;
      if (!loadedState) return;
      this.resetSessionEffects();
      this.state = loadedState;
      TSG.StoryFlow?.relieveGarrison?.(loadedState);
      if (this.state) {
        if (!this.state.seenBondBanters) this.state.seenBondBanters = {};
        if (!this.state.choices) this.state.choices = {};
      }
      if (this.state && this.state.difficulty && TSG.SETTINGS) {
        TSG.SETTINGS.difficulty = this.state.difficulty;
      }
      if (this.state && this.state.unlockedAchievements && TSG.SteamBridge && typeof TSG.SteamBridge.syncAll === 'function') {
        TSG.SteamBridge.syncAll(this.state.unlockedAchievements);
      }
      this.transitionTo(function () {
        if(self.state.storyState?.flags?.ending_reached&&Object.keys(TSG.TOWNS).every(id=>self.state.townOwners[id]==='shu')){
          TSG.Save?.endingVolumes?.(self.state.storyState?.flags);
          self.scene='victory';self.epilogueIdx=0;self.playEndingMusic();return;
        }
        self.scene = 'world';
        TSG.WorldScene.enter(self.state);
        self.syncWorldBGM();
      }, 'fade', 0.32);
    },

    getTitleMenuItems: function () {
      var items = ['开始征战', '读取存档', '系统设置'];
      if (TSG.JinConquestWu && TSG.JinConquestWu.isUnlocked(this.state)) {
        items.push('太康元年·晋军伐吴');
      }
      return items;
    },

    goTitle: function () {
      this.resetSessionEffects();
      this.scene = 'title';
      this.titleIdx = 0;
      if (TSG.Audio) TSG.Audio.playBGM('title');
    },

    // 魏吴幕间剧
    syncInterludePortraits: function () {
      this.interludeTime=this.interludeLetters=0;
      var info = this.interludeInfo;
      if (!info || !Array.isArray(info.lines)) return;
      var line = info.lines[this.interludeIdx];
      if (line && line.portraitId) {
        if (line.side === 'right') this.interludeRightId = line.portraitId;
        else this.interludeLeftId = line.portraitId;
      }
      if (!this.interludeLeftId) {
        var firstL = info.lines.find(function (l) { return l && l.side !== 'right' && l.portraitId; });
        if (firstL) this.interludeLeftId = firstL.portraitId;
      }
      if (!this.interludeRightId) {
        var firstR = info.lines.find(function (l) { return l && l.side === 'right' && l.portraitId; });
        if (firstR) this.interludeRightId = firstR.portraitId;
      }
    },

    checkAndPlayInterlude: function (clearedChapterIdx, afterFn, startAt) {
      var list = TSG.INTERLUDES;
      if (!Array.isArray(list) || list.length === 0) {
        if (afterFn) afterFn();
        return false;
      }
      var found = null;
      for (var i = startAt || 0; i < list.length; i++) {
        if (list[i] && list[i].afterChapterIdx === clearedChapterIdx &&
            !this.state?.storyState?.flags?.['played_interlude_'+list[i].id]) {
          found = list[i];
          break;
        }
      }
      if (!found || !Array.isArray(found.lines) || found.lines.length === 0) {
        if (afterFn) afterFn();
        return false;
      }
      var self = this;
      var enter = function () {
        self.interludeInfo = {...found,lines:found.lines.map(line=>
          TSG.isSpeakerDeceased?.(line.speaker,self.state)
            ? {speaker:'旁白',text:line.speaker+'昔言：“'+line.text+'”',side:line.side}
            : line)};
        self.interludeIdx = 0;
        self.interludeAfterFn = function () {
          self.checkAndPlayInterlude(clearedChapterIdx,afterFn,i+1);
        };
        self.interludeLeftId = null;
        self.interludeRightId = null;
        self.syncInterludePortraits();
        self.scene = 'interlude';
        if (TSG.Audio && found.bgm) TSG.Audio.playBGM(found.bgm);
      };
      if (this.transition) enter();
      else this.transitionTo(enter, 'fade', 0.36);
      return true;
    },

    advanceInterlude: function () {
      var info = this.interludeInfo;
      if (!info || !Array.isArray(info.lines)) { this.finishInterlude(); return; }
      if (TSG.Audio) TSG.Audio.playSFX('cursor');
      const size=info.lines[this.interludeIdx]?.text?.length||0;
      if(this.interludeLetters<size){this.interludeLetters=size;return;}
      if (this.interludeIdx < info.lines.length - 1) {
        this.interludeIdx++;
        this.syncInterludePortraits();
      } else {
        this.finishInterlude();
      }
    },

    finishInterlude: function () {
      if (this.interludeInfo?.id && this.state?.storyState?.flags) {
        this.state.storyState.flags['played_interlude_'+this.interludeInfo.id]=true;
        TSG.Save?.save?.('auto',this.state);
      }
      var cb = this.interludeAfterFn;
      this.interludeInfo = null;
      this.interludeIdx = 0;
      this.interludeLeftId = null;
      this.interludeRightId = null;
      this.interludeAfterFn = null;
      if (cb) {
        cb();
      } else {
        this.scene = 'world';
        if (this.state && TSG.WorldScene) TSG.WorldScene.enter(this.state);
        this.syncWorldBGM();
      }
    },

    // 通关后日谈彩蛋：《武侯的现代锦囊》
    startModernEgg: function (returnScene) {
      var egg = TSG.MODERN_GIFT_EGG;
      if (!egg) return false;
      this.eggReturnScene = returnScene || 'title';
      this.eggPhase = (Array.isArray(egg.intro) && egg.intro.length > 0) ? 'intro' : 'choose';
      this.eggIdx = 0;
      this.eggChoice = null;
      this.eggCardIdx = 0;
      this.scene = 'modernEgg';
      if (TSG.Audio) TSG.Audio.playBGM('wuCourt');
      return true;
    },

    selectModernEggOption: function (optIdx) {
      var egg = TSG.MODERN_GIFT_EGG;
      if (!egg || !Array.isArray(egg.options)) return;
      var opt = egg.options[optIdx];
      if (!opt) return;
      this.eggChoice = opt;
      this.eggIdx = 0;
      this.eggPhase = (Array.isArray(opt.lines) && opt.lines.length > 0) ? 'dialog' : 'card';
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
    },

    advanceModernEgg: function () {
      var egg = TSG.MODERN_GIFT_EGG;
      if (!egg) { this.goTitle(); return; }
      if (TSG.Audio) TSG.Audio.playSFX('cursor');
      if (this.eggPhase === 'intro') {
        var intro = Array.isArray(egg.intro) ? egg.intro : [];
        if (this.eggIdx < intro.length - 1) {
          this.eggIdx++;
        } else {
          this.eggPhase = 'choose';
          this.eggIdx = 0;
        }
      } else if (this.eggPhase === 'dialog') {
        var lines = (this.eggChoice && Array.isArray(this.eggChoice.lines)) ? this.eggChoice.lines : [];
        if (this.eggIdx < lines.length - 1) {
          this.eggIdx++;
        } else {
          this.eggPhase = 'card';
          this.eggCardIdx = 0;
        }
      }
    },

    handleModernEggCardConfirm: function () {
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
      if (this.eggCardIdx === 0) {
        this.eggPhase = 'choose';
        this.eggIdx = 0;
        this.eggChoice = null;
      } else {
        this.goTitle();
      }
    },

    requestRedraw: function () {
      if (!this.ctx || !this._firstPaintDone || this._inRender) return false;
      this.render();
      return true;
    },

    showStoryEpitaphCards: function (cards, afterFn) {
      var list = Array.isArray(cards) ? cards.filter(Boolean) : (cards ? [cards] : []);
      if (list.length === 0) {
        if (afterFn) afterFn();
        return false;
      }
      this.epitaphTime=0;
      this.storyEpitaphQueue = list.slice();
      this.afterStoryEpitaph = afterFn || null;
      this._epitaphPrevBgm = (TSG.Audio && TSG.Audio.bgmName) ? TSG.Audio.bgmName : 'world';
      if(TSG.Audio?.bgmName==='epitaph')this._epitaphPrevBgm='world';
      else if(TSG.Audio?.playEpitaph)TSG.Audio.playEpitaph();
      else if (TSG.Audio && TSG.Audio.playBGM) TSG.Audio.playBGM('epitaph');
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('ui_seal');
      return true;
    },

    dismissStoryEpitaph: function () {
      if (!this.storyEpitaphQueue || this.storyEpitaphQueue.length === 0) return;
      this.epitaphTime=0;
      this.storyEpitaphQueue.shift();
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
      if (this.storyEpitaphQueue.length === 0) {
        var prevB = this._epitaphPrevBgm || 'world';
        this._epitaphPrevBgm = null;
        if(TSG.Audio?.bgmName==='epitaph')TSG.Audio.playBGM(prevB);
        var cb = this.afterStoryEpitaph;
        this.afterStoryEpitaph = null;
        if (cb) cb();
      }
    },

    checkAndTriggerStoryFlow: function (context, afterFn) {
      if (!this.state || !TSG.StoryFlow || typeof TSG.StoryFlow.findLiveEventForContext !== 'function') {
        if (afterFn) afterFn();
        return false;
      }
      var ctxObj = context || { trigger: 'manual' };
      var hit = TSG.StoryFlow.findLiveEventForContext(this.state, ctxObj);
      if (!hit || !hit.event) {
        if (afterFn) afterFn();
        return false;
      }
      if (TSG.Audio && TSG.Audio.playBGM) {
        var evtIdM = hit && hit.event && hit.event.id;
        if (evtIdM === 'A1_E08_THREE_VISITS_LONGZHONG') TSG.Audio.playBGM('longzhong');
        else if (evtIdM === 'A1_E02_REC_GUAN_ZHANG') TSG.Audio.playBGM('oath_peach');
      }
      var actZhMap = { ACT_1: '第一幕', ACT_2: '第二幕', ACT_3: '第三幕', ACT_4: '第四幕' };
      var evChoice = (typeof TSG.StoryFlow.getEventChoices === 'function')
        ? TSG.StoryFlow.getEventChoices(hit.event.id)
        : null;
      if (evChoice && !ctxObj.choiceKey) {
        this.choiceInfo = {
          kind: 'storyEvent',
          prevScene: this.scene,
          hit: hit,
          choice: evChoice,
          afterFn: afterFn || null,
        };
        this.choiceIdx = 0;
        this.scene = 'strategicChoice';
        if (TSG.Audio) TSG.Audio.playBGM('chronicle');
        return true;
      }
      var res = TSG.StoryFlow.executeLiveEvent(
        this.state,
        hit.event.id,
        hit.actData,
        ctxObj.choiceKey ? { choiceKey: ctxObj.choiceKey } : undefined
      );
      if (!res || !res.ok) {
        if (afterFn) afterFn();
        return false;
      }
      var self = this;
      var finishEpitaph = function () {
        if (res.epitaph_cards && res.epitaph_cards.length > 0) {
          self.showStoryEpitaphCards(res.epitaph_cards, afterFn);
        } else if (res.epitaph_card) {
          self.showStoryEpitaphCards([res.epitaph_card], afterFn);
        } else if (afterFn) {
          afterFn();
        }
      };
      var lines = this.storyIllustratedLines(hit.event, res.dialogue);
      if (lines.length > 0) {
        var actLabel = actZhMap[hit.actId] || (hit.event.year_ce ? (hit.event.year_ce + '年') : '史传');
        var title = actLabel + ' · ' + (hit.event.title || hit.event.id);
        this.playBanterOverlay(title, lines, finishEpitaph);
      } else {
        if (!ctxObj.choiceKey) TSG.EventStage?.story(this.state, hit.event.id);
        finishEpitaph();
      }
      return true;
    },

    playPeachGardenOathCutscene: function (afterFn) {
      if (!this.state) { if (afterFn) afterFn(); return false; }
      var rb = this.state.recruitedBrothers || {};
      var pool = (this.state.party || []).concat(this.state.reserves || []);
      var hasZF = !!rb.zhangfei || pool.some(function (u) { return u && u.id === 'zhangfei'; });
      var hasGY = !!rb.guanyu || pool.some(function (u) { return u && u.id === 'guanyu'; });
      if (!hasZF || !hasGY) return false;
      if (TSG.Audio && TSG.Audio.playBGM) TSG.Audio.playBGM('oath_peach');
      // 1226-full · 优先通过 CutscenePlayer 严格门控播放 EV_02 桃园结义
      if (TSG.CutscenePlayer && typeof TSG.CutscenePlayer.canTriggerScene === 'function' &&
          TSG.CutscenePlayer.canTriggerScene('EV_02', this.state).ok) {
        return TSG.CutscenePlayer.playScene('EV_02', this.state, {
          onComplete: function () {
            TSG.Save?.save('auto',TSG.Game.state);
            if (afterFn) afterFn();
          },
        });
      }
      TSG.EventStage?.story(this.state,'oath');
      var oathLines = null;
      if (TSG.StoryFlow && typeof TSG.StoryFlow.findLiveEventForContext === 'function') {
        var hit = TSG.StoryFlow.findLiveEventForContext(this.state, { forceEventId: 'A1_E02_REC_GUAN_ZHANG' });
        if (hit && hit.event) {
          var res = TSG.StoryFlow.executeLiveEvent(this.state, hit.event.id, hit.actData);
          if (res && res.ok && Array.isArray(res.dialogue) && res.dialogue.length > 0) {
            oathLines = res.dialogue.filter(function (l) { return l && l.text; });
          }
        }
      }
      if (!oathLines || oathLines.length === 0) {
        oathLines = (TSG.PEACH_GARDEN_OATH_DIALOG && TSG.PEACH_GARDEN_OATH_DIALOG.length > 0)
          ? TSG.PEACH_GARDEN_OATH_DIALOG.slice()
          : [
              { speaker: '旁白', text: '暮春桃林，落英如雨。刘备、关羽、张飞备乌牛白马、祭告天地。' },
              { speaker: '刘备', text: '念刘备、关羽、张飞，虽异姓，既结为兄弟，则同心协力，救困扶危！' },
              { speaker: '关羽', text: '上报国家，下安黎庶。不求同年同月同日生，只愿同年同月同日死。' },
              { speaker: '张飞', text: '皇天后土，实鉴此心！背义忘恩，天人共戮！' },
            ];
      }
      this.banterOathTheme = true;
      var self = this;
      this.playBanterOverlay('桃园结义 · 誓共患难', oathLines, function () {
        self.banterOathTheme = false;
        if (self.state) {
          self.state.recruitedBrothers = self.state.recruitedBrothers || { zhangfei: true, guanyu: true, oathDone: false };
          self.state.recruitedBrothers.oathDone = true;
          if (TSG.StoryState && TSG.StoryState.normalize) {
            var ss = TSG.StoryState.normalize(self.state.storyState);
            ss.setFlag('a1_e01_prologue_done', true);
            ss.setFlag('a1_e02_guan_zhang_recruited', true);
            self.state.storyState = ss.toPlain();
          }
          if (TSG.Save && TSG.Save.save) TSG.Save.save('auto', self.state);
        }
        if (afterFn) afterFn();
      });
      return true;
    },

    storyIllustratedLines: function (event, lines) {
      if (!Array.isArray(lines)) return [];
      return lines.map(function (line, index) {
        if (!line || !line.text) return null;
        var cg = TSG.CutsceneIllust?.getForEvent(event.id, index);
        return cg ? Object.assign({}, line, { storyBg: cg.id }) : line;
      }).filter(Boolean);
    },

    playBanterOverlay: function (title, lines, afterFn) {
      if (!lines || lines.length === 0) {
        if (afterFn) afterFn();
        return;
      }
      var safeLines = (TSG.sanitizeDialogLines && this.state)
        ? TSG.sanitizeDialogLines(lines, this.state)
        : lines.slice();
      if(!safeLines.length){afterFn?.();return}
      this.banterTitle = title || '';
      this.banterLetters=0;
      this.banterTime=this.banterShotTime=0;
      this.banterQueue = safeLines;
      this.afterBanter = afterFn || null;
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
    },

    advanceBanterOverlay: function (skip=false) {
      if(TSG.Camp)TSG.Camp.read();
      if (!this.banterQueue || this.banterQueue.length === 0) return;
      if (TSG.Audio) TSG.Audio.playSFX('cursor');
      const size=this.banterQueue[0].text?.length||0;
      if(!skip&&this.banterLetters<size){this.banterLetters=size;return;}
      this.banterLetters=0;
      this.banterTime=0;
      const previous=this.banterQueue.shift();
      if(skip)this.banterQueue.length=0;
      if(previous.storyBg!==this.banterQueue[0]?.storyBg)this.banterShotTime=0;
      if (this.banterQueue.length === 0) {
        var cb = this.afterBanter;
        this.banterQueue = null;
        this.banterTitle = '';
        this.banterOathTheme = false;
        this.afterBanter = null;
        if (cb) cb();
      }
    },

    checkAndPlayBondBanter: function (afterFn) {
      if (!this.state || !TSG.BOND_BANTERS || !TSG.BOND_BANTERS.length) {
        if (afterFn) afterFn();
        return false;
      }
      if (!this.state.seenBondBanters) this.state.seenBondBanters = {};
      var partyIds = {};
      (this.state.party || []).forEach(function (g) { if (g && g.id) partyIds[g.id] = true; });
      var found = null;
      for (var i = 0; i < TSG.BOND_BANTERS.length; i++) {
        var b = TSG.BOND_BANTERS[i];
        if (!b || this.state.seenBondBanters[b.id]) continue;
        if(b.id==='taoyuan_oath'&&this.state.chapterIdx<2)continue;
        if(b.lines?.some(l=>TSG.isSpeakerDeceased?.(l.speaker,this.state)))continue;
        var reqs = b.requires || [];
        var ok = reqs.length > 0 && reqs.every(function (id) { return !!partyIds[id]; });
        if (ok) { found = b; break; }
      }
      if (!found) {
        if (afterFn) afterFn();
        return false;
      }
      this.state.seenBondBanters[found.id] = true;
      if (TSG.Audio) TSG.Audio.playBGM('council');
      this.playBanterOverlay('羁绊幕间 · ' + found.title, found.lines, afterFn);
      return true;
    },

    applyStrategicChoice: function (optIdx) {
      var info = this.choiceInfo;
      if (!info || !info.choice) return;
      var opt = info.choice.options[optIdx] || info.choice.options[0];
      if(TSG.Camp)TSG.Camp.choice(opt.label);
      if (!opt) return;
      if (info.kind === 'storyEvent' && info.hit && info.hit.event) {
        var prevScene = info.prevScene || 'world';
        var hitEv = info.hit;
        var afterEvFn = info.afterFn || null;
        var actZhMapEv = { ACT_1: '第一幕', ACT_2: '第二幕', ACT_3: '第三幕', ACT_4: '第四幕' };
        var evTitle = (actZhMapEv[hitEv.actId] || (hitEv.event.year_ce ? (hitEv.event.year_ce + '年') : '史传')) + ' · ' + (hitEv.event.title || hitEv.event.id);
        this.choiceInfo = null;
        this.scene = prevScene;
        if (TSG.Audio) TSG.Audio.playSFX('ui_seal');
        var evRes = (TSG.StoryFlow && TSG.StoryFlow.executeLiveEvent)
          ? TSG.StoryFlow.executeLiveEvent(this.state, hitEv.event.id, hitEv.actData, { choiceKey: opt.key })
          : null;
        if (!evRes || !evRes.ok) {
          if (afterEvFn) afterEvFn();
          return;
        }
        var selfEv = this;
        var finishEvEpitaph = function () {
          if (evRes.epitaph_cards && evRes.epitaph_cards.length > 0) {
            selfEv.showStoryEpitaphCards(evRes.epitaph_cards, afterEvFn);
          } else if (evRes.epitaph_card) {
            selfEv.showStoryEpitaphCards([evRes.epitaph_card], afterEvFn);
          } else if (afterEvFn) {
            afterEvFn();
          }
        };
        var illustratedLines = this.storyIllustratedLines(hitEv.event, evRes.dialogue);
        if(hitEv.event.id==='A4_E04_JIange_YINPING_MIANZHU'&&this.state.storyState.flags.won_mianzhu){
          // 守城对白已在绵竹开战时演出，战报后承接成都军情和原版挽歌。
          illustratedLines=illustratedLines.slice(-1);
        }
        var combinedLines = []
          .concat(Array.isArray(opt.aftermathLines) ? opt.aftermathLines : [])
          .concat(illustratedLines);
        if (combinedLines.length > 0) {
          this.playBanterOverlay(evTitle, combinedLines, finishEvEpitaph);
        } else {
          finishEvEpitaph();
        }
        return;
      }
      if (!this.state.choices) this.state.choices = {};
      this.state.choices[info.townId] = opt.key;
      if (info.townId === 'wuzhang' && TSG.StoryFlow && typeof TSG.StoryFlow.applyWuzhangSupplyChoice === 'function') {
        TSG.StoryFlow.applyWuzhangSupplyChoice(this.state, opt.key);
      }
      if (info.townId === 'wuzhang' && (opt.key === 'b' || opt.key === 'B')) {
        this.state.storyState = this.state.storyState || { flags: {}, if_metrics: {} };
        this.state.storyState.flags = this.state.storyState.flags || {};
        this.state.storyState.flags.wuzhang_delegate_rest = true;
      }
      if (typeof opt.repDelta === 'number') {
        this.state.reputation = Math.max(0, (this.state.reputation || 0) + opt.repDelta);
      }
      if (typeof opt.goldDelta === 'number') {
        TSG.changeGold(this.state,Math.max(-this.state.gold,opt.goldDelta),'抉择');
      }
      if (opt.itemReward && opt.itemReward.id) {
        this.state.items = this.state.items || {};
        this.state.items[opt.itemReward.id] = (this.state.items[opt.itemReward.id] || 0) + (opt.itemReward.qty || 1);
      }
      var eff = {
        enemyHpMod: opt.enemyHpMod,
        playerHpMod: opt.playerHpMod,
        startWeather: opt.startWeather,
        enemyArmorBreak: opt.enemyArmorBreak,
        moraleBonus: opt.moraleBonus,
      };
      var enemies = info.enemies;
      var battleOpts = Object.assign({}, info.opts || {}, { _choiceResolved: true, strategicEffect: eff });
      var aftermath = opt.aftermathLines || [];
      var title = info.choice.title;
      this.choiceInfo = null;
      if (TSG.Audio) TSG.Audio.playSFX('ui_seal');
      var self = this;
      var launch = function () {
        self.startBattle(enemies, battleOpts);
      };
      if(TSG.Camp)aftermath.forEach(l=>TSG.Camp.record?.(l));
      if (aftermath.length > 0 && typeof this.playBanterOverlay === 'function') {
        this.playBanterOverlay(title || '军议既定', aftermath, launch);
      } else {
        launch();
      }
    },

    getActiveEpilogueSlides: function (state) {
      var st = state || this.state;
      var happySummary = this.getHappyEndingSummary ? this.getHappyEndingSummary(st) : { isIf: false };
      var flags = (st && st.storyState && st.storyState.flags) ? st.storyState.flags : {};
      if (!happySummary.isIf) {
        return [
          { speaker: '旁白', title: '蜀汉忠烈 · 剑阁霜雪', text: '炎兴元年冬，邓艾偷渡阴平，绵竹战罢，姜维闻诏罢兵。四十三载季汉星火，终留青史铮铮铁骨。' },
          { speaker: '旁白', title: '西陵江色 · 羊陆之风', text: '数载之后，荆襄江畔羊祜与陆抗各守其土，信使往来不废大义，乱世烟尘渐归沉静。' },
          { speaker: '旁白', title: '太康一统 · 百年烟波', text: '自中平黄巾起兵至太康元年王濬楼船下益州，九十六载三分风云，终归江海一统。' },
        ];
      }
      var base = (Array.isArray(TSG.EPILOGUE_SLIDES) && TSG.EPILOGUE_SLIDES.length > 0) ? TSG.EPILOGUE_SLIDES : [];
      return base.map(function (sl) {
        var idKey = sl.portraitId || sl.speakerId || TSG.Assets?.resolveSpeaker(sl.speaker)?.id;
        if (TSG.isSpeakerDeceased?.(sl.speaker, st) || (idKey && TSG.CampaignRoute?.retired(st,idKey))) {
          var extraEp = TSG.EXTRA_EPITAPHS && TSG.EXTRA_EPITAPHS[idKey];
          return Object.assign({}, sl, {
            speaker: '旁白', portraitId: null, speakerId: null,
            title: (sl.title || sl.speaker) + ' · 青史追思',
            text: (extraEp && (extraEp.text || extraEp.epitaph)) || ('兴复大业终成，后人于' + (sl.speaker || '故将') + '祠前祭酒告慰：昔日宏愿，今日已酬。'),
          });
        }
        return sl;
      });
    },

    // 1226-Debug Item 28 · 战败回城锚点（优先返回最近访问的友方城池，其次最近友方城，最后桃园村）
    getRespawnTown: function (state) {
      var st = state || this.state;
      var startId = (TSG.PROTAGONIST && TSG.PROTAGONIST.startTown) || 'taoyuan';
      if (!st || !TSG.TOWNS) return TSG.TOWNS ? TSG.TOWNS[startId] : null;
      var fac = st.factionId || 'shu';
      var owners = st.townOwners || {};
      if (st.lastTownId && TSG.TOWNS[st.lastTownId] && (owners[st.lastTownId] === fac || (!owners[st.lastTownId] && TSG.TOWNS[st.lastTownId].defaultOwner === fac))) {
        return TSG.TOWNS[st.lastTownId];
      }
      var px = typeof st.playerX === 'number' ? st.playerX : 0;
      var py = typeof st.playerY === 'number' ? st.playerY : 0;
      var best = null, bestD = 999999;
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        if (owners[tid] !== fac) return;
        var tw = TSG.TOWNS[tid];
        var d = Math.abs(tw.x - px) + Math.abs(tw.y - py);
        if (d < bestD) { bestD = d; best = tw; }
      });
      return best || TSG.TOWNS[startId];
    },

    enterTown: function (town, storyChecked) {
      if (this.state && town && town.id) {
        var fac = this.state.factionId || 'shu';
        var own = (this.state.townOwners && this.state.townOwners[town.id]) || town.defaultOwner;
        if (own === fac) {
          this.state.lastTownId = town.id;
          (this.state.visitedTowns ||= {})[town.id]=true;
        }
      }
      if (this.state && TSG.Save) TSG.Save.save('auto', this.state);
      var self = this;
      this.transitionTo(function () {
        self.scene = 'town';
        if (TSG.TownWalkScene) TSG.TownWalkScene.enter(self.state, town, false);
        else TSG.TownScene.enter(self.state, town, false);
        self.checkAndPlayBondBanter(function () {
          if (storyChecked) {
            if (TSG.Audio) TSG.Audio.playBGM('town');
            return;
          }
          self.checkAndTriggerStoryFlow({ trigger: 'enterTown', townId: town.id }, function () {
            if (TSG.Audio) TSG.Audio.playBGM('town');
          });
        });
      }, 'fade', 0.30);
    },

    findSafeTownTile: function (town) {
      if (!town) return { x: 0, y: 0 };
      var offs = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]];
      if (TSG.getTile && TSG.isWalkableTile) {
        for (var i = 0; i < offs.length; i++) {
          var tx = town.x + offs[i][0];
          var ty = town.y + offs[i][1];
          if (TSG.isWalkableTile(TSG.getTile(tx, ty))) return { x: tx, y: ty };
        }
      }
      return { x: town.x, y: town.y };
    },

    exitTown: function () {
      var self = this;
      this.transitionTo(function () {
        self.scene = 'world';
        // 虎牢关上下是山。出城停在关口，让下一步自由选择东西，确认可重新入关。
        const s=self.state,gate=TSG.TOWNS.hulao;
        const atPass=gate&&(TSG.TownWalkScene?.town?.id==='hulao'||s.playerX===gate.x&&s.playerY===gate.y)&&s.townOwners?.hulao===(s.factionId||'shu');
        const safePos=atPass?gate:self.findSafeTownTile({x:s.playerX,y:s.playerY});
        self.state.playerX = safePos.x;
        self.state.playerY = safePos.y;
        TSG.WorldScene.enter(s);
        self.syncWorldBGM();
        if(!self.state.branchSnapshot)TSG.Save?.save('auto',self.state);
      }, 'fade', 0.30);
    },

    enterDungeon: function (dungeon) {
      var self = this;
      this.transitionTo(function () {
        self.scene = 'dungeon';
        TSG.DungeonScene.enter(self.state, dungeon);
      }, 'fade', 0.34);
    },

    exitDungeon: function () {
      var self = this;
      this.transitionTo(function () {
        self.scene = 'world';
        TSG.WorldScene.enter(self.state);
        self.syncWorldBGM();
        var ny = self.state.playerY + 1;
        if (TSG.isWalkableTile(TSG.getTile(self.state.playerX, ny))) {
          self.state.playerY = ny;
          TSG.WorldScene.fromY = ny;
          TSG.WorldScene.toY = ny;
        }
      }, 'fade', 0.34);
    },

    fastTravelToTown: function (townId) {
      if (!this.state || !this.state.townOwners || !TSG.TOWNS || !TSG.TOWNS[townId]) return false;
      var ftStatus = TSG.getFastTravelUnlockStatus ? TSG.getFastTravelUnlockStatus(this.state, townId) : { unlocked: false, reason: '驿道未通：当前战局尚未开通官驿传送（需推进主线章节解锁）。' };
      if (!ftStatus.unlocked) {
        if (TSG.Audio) TSG.Audio.playSFX('cancel');
        if (this.toast) this.toast(ftStatus.reason);
        return false;
      }
      if (!(this.state.debugUnlockAll || this.state.debugTravel) && this.state.townOwners[townId] !== this.state.factionId) return false;
      var t = TSG.TOWNS[townId];
      var cands = [
        [t.x, t.y + 1],
        [t.x, t.y - 1],
        [t.x - 1, t.y],
        [t.x + 1, t.y],
        [t.x, t.y],
      ];
      if(t.id==='hulao')cands.unshift([t.x,t.y]);
      var destX = t.x;
      var destY = t.y;
      for (var i = 0; i < cands.length; i++) {
        var cx = cands[i][0], cy = cands[i][1];
        if (TSG.isWalkableTile && TSG.isWalkableTile(TSG.worldTile(cx,cy,this.state))) {
          destX = cx;
          destY = cy;
          break;
        }
      }
      var self = this;
      if (TSG.Audio) TSG.Audio.playSFX('enterTown');
      this.transitionTo(function () {
        self.state.playerX = destX;
        self.state.playerY = destY;
        self.scene = 'world';
        TSG.WorldScene.enter(self.state);
        TSG.WorldScene.stepsSinceBattle = 0;
        self.syncWorldBGM();
        if (self.toast) self.toast('驿马疾驰，已抵达「' + t.name + '」城门外！');
      }, 'fade', 0.28);
      return true;
    },

    startBattle: function (enemies, opts) {
      opts = opts || {};
      // W2 · 重大史策抉择拦截（赤壁 / 成都 / 汉中 / 祁山 / 五丈原）
      if (opts.isSiege && opts.townId && !opts._choiceResolved && TSG.STRATEGIC_CHOICES && TSG.STRATEGIC_CHOICES[opts.townId]) {
        if (!this.state.choices) this.state.choices = {};
        if (!this.state.choices[opts.townId]) {
          this.choiceInfo = {
            choice: TSG.STRATEGIC_CHOICES[opts.townId],
            townId: opts.townId,
            enemies: enemies,
            opts: opts,
          };
          this.choiceIdx = 0;
          this.scene = 'strategicChoice';
          if (TSG.Audio) TSG.Audio.playBGM('chronicle');
          return;
        }
      }
      if (this.transition && this.transition.type === 'shutter' && !this.transition.switched) return;
      if (opts.strategicEffect && TSG.Buffs && TSG.Buffs.add) {
        TSG.Buffs.add(this.state, {
          id: 'strategic_choice',
          source: 'strategic',
          battlesLeft: 1,
          stackGroup: 'strategic',
          payload: opts.strategicEffect,
        });
        delete opts.strategicEffect;
      }
      var self = this;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('shutter');
      this.transitionTo(function () {
        self.scene = 'battle';
        TSG.Battle.start(self.state, enemies, opts, function (result) {
          self.onBattleFinish(result);
        });
      }, 'shutter', 0.62);
    },

    onBattleFinish: function (result) {
      if (result && result.isPostgameBattle) {
        var retScene = (this._postgameBackup && this._postgameBackup.returnScene) || result.returnScene || null;
        var retTown = (this._postgameBackup && this._postgameBackup.returnTown) || result.returnTown || null;
        if (this._postgameBackup && this.state) {
          this.state.party = this._postgameBackup.party;
          this.state.reserves = this._postgameBackup.reserves;
          this.state.strategistId = this._postgameBackup.strategistId;
          this.state.sp = this._postgameBackup.sp;
          this._postgameBackup = null;
        }
        var selfPg = this;
        var epLines = null;
        var epTitle = '短章终幕';
        if (result.won && result.postgameId === 'jin_conquest_wu_280' && TSG.JinConquestWu) {
          epLines = TSG.JinConquestWu.epilogueLines;
          epTitle = TSG.JinConquestWu.title;
        } else if (result.won && result.postgameId && TSG.HERO_SHORT_STORIES && TSG.HERO_SHORT_STORIES[result.postgameId]) {
          if (retScene === 'town') TSG.completeHeroStory(this.state,TSG.HERO_SHORT_STORIES[result.postgameId]);
          epLines = TSG.HERO_SHORT_STORIES[result.postgameId].outroLines;
          epTitle = TSG.HERO_SHORT_STORIES[result.postgameId].title;
        }
        var finishReturn = function () {
          if (retScene === 'town' && retTown && TSG.TownWalkScene) {
            selfPg.scene = 'town';
            TSG.TownWalkScene.enter(selfPg.state, retTown, true);
          } else if (retScene === 'world' && TSG.WorldScene) {
            selfPg.scene = 'world';
            TSG.WorldScene.enter(selfPg.state);
            selfPg.syncWorldBGM();
          } else {
            selfPg.goTitle();
          }
        };
        if (retScene === 'town' || retScene === 'world') {
          finishReturn();
          if (epLines && epLines.length > 0 && typeof this.playBanterOverlay === 'function') {
            this.playBanterOverlay(epTitle, epLines, function () {
              if (selfPg.toast) selfPg.toast('列传演出完成，已收录至【史册】！');
            });
          }
        } else {
          this.goTitle();
          if (epLines && epLines.length > 0 && typeof this.playBanterOverlay === 'function') {
            this.playBanterOverlay(epTitle, epLines, function () {
              if (selfPg.toast) selfPg.toast('短章通关！历史长卷已收束。');
            });
          } else if (this.toast) {
            this.toast(result.won ? '短章通关！历史长卷已收束。' : '短章暂歇，可于标题随时再战。');
          }
        }
        return;
      }
      if (result && result.isPrologueBattle) {
        this._restorePrologueParty();
        if (TSG.PrologueCh0) {
          if (!result.won) {
            // agy #10 · 第 0 章张角序章战败提供重打提示，兼顾挑战与零卡关
            this._prologueCanRetry = true;
            if (this.toast) this.toast('太平道暂退一步：按 [R] 重整阵势再战，或按 Enter 继续起义');
          } else {
            this._prologueCanRetry = false;
          }
          this.prologueLetters=0;
          this.prologueShotTime=0;
          TSG.PrologueCh0.phaseIdx = 2; // 聚众起义
          TSG.PrologueCh0.beatIdx = 0;
          TSG.PrologueCh0.active = true;
          var nextPh = TSG.PrologueCh0.getCurrentPhase();
          if (TSG.Audio && TSG.Audio.playBGM && nextPh && nextPh.bgm) {
            TSG.Audio.playBGM(nextPh.bgm);
          }
        }
        this.scene = 'prologueBrief';
        return;
      }
      if(result?.subBoss && TSG.Front.finish(this,result))return;
      // P3-1 · 支线战斗回流：由 TSG.Branch 无损还原原阵容
      if (result && result.isBranch && TSG.Branch && TSG.Branch.isActive()) {
        TSG.Branch.onStageResult(!!result.won);
        return;
      }
      if (result.won === 'fled') {
        this.scene = result.returnScene === 'dungeon' ? 'dungeon' : 'world';
        if (this.scene === 'world') { TSG.WorldScene.enter(this.state); this.syncWorldBGM(); }
        else if (TSG.Audio && TSG.DungeonScene && TSG.DungeonScene.getBGMKey) TSG.Audio.playBGM(TSG.DungeonScene.getBGMKey());
        return;
      }
      if (result.won) {
        // 迷宫祭坛精英战胜利（交由 DungeonScene 处理 1~3 层递进选择 / 首通削弱 / 重探奖励）
        if (result.isSiege && result.dungeonId && TSG.DUNGEONS && TSG.DUNGEONS[result.dungeonId]) {
          var dg = TSG.DUNGEONS[result.dungeonId];
          this.scene = 'dungeon';
          if (TSG.DungeonScene && TSG.DungeonScene.onBossCleared) {
            TSG.DungeonScene.onBossCleared(result);
          } else {
            TSG.DungeonScene.bossDefeatedThisRun = true;
            TSG.DungeonScene.mode = 'explore';
            if (TSG.Audio) TSG.Audio.playBGM(TSG.DungeonScene && TSG.DungeonScene.getBGMKey ? TSG.DungeonScene.getBGMKey() : 'dungeon');
            TSG.DungeonScene.playDialog(dg.clearDialog || [{ speaker: '系统', text: '迷宫已破，守军援路断绝！' }]);
          }
          return;
        }
        if (result.returnScene === 'dungeon') {
          this.scene = 'dungeon';
          TSG.DungeonScene.mode = 'explore';
          if (TSG.Audio) TSG.Audio.playBGM(TSG.DungeonScene && TSG.DungeonScene.getBGMKey ? TSG.DungeonScene.getBGMKey() : 'dungeon');
          return;
        }
        if (result.isSiege && result.townId) {
          if (['changan', 'xuchang', 'jianye'].includes(result.townId) && this.state.townOwners[result.townId] === 'shu') {
            this.scene = 'world';
            TSG.WorldScene.enter(this.state);
            this.syncWorldBGM();
            return;
          }
          this.state.lastFailedSiege = null;
          // TASK-27.3 闭环：先结算五丈原丞相生还判据，若生还则跳过熄灯哀乐镜头
          var wzSurvivedNow = false;
          if (result.townId === 'wuzhang' && TSG.WuzhangSurvival && typeof TSG.WuzhangSurvival.applyOutcome === 'function') {
            var wzOut = TSG.WuzhangSurvival.applyOutcome(this.state);
            if (wzOut && wzOut.survived) {
              wzSurvivedNow = true;
              if (this.state.storyState && this.state.storyState.flags) {
                this.state.storyState.flags.act3_cleared = true;
              }

            }
          }
          if (!wzSurvivedNow) {
            TSG.EventStage?.after(this.state, result.townId);
          }
          this.state.townOwners[result.townId] = 'shu';
          TSG.CampaignRoute?.reconcile(this.state);
          this.state.lastTownId = result.townId;
          var town = TSG.TOWNS[result.townId];
          var bonus = town.bonusGold || 350;
          TSG.changeGold(this.state, bonus, '攻城');
          var honours=TSG.checkAchievements?.(this.state);
          if(honours?.length)this.toast('战功 · '+honours.map(a=>a.name).join('、'));

          // 剧情名将自动加入
          if (town.storyJoin) {
            var sj = town.storyJoin;
            var allIds = this.state.party.concat(this.state.reserves || []).map(function (g) { return g.id; });
            if (allIds.indexOf(sj.id) < 0 && TSG.GENERALS[sj.id] && !TSG.CampaignRoute?.retired(this.state,sj.id)) {
              if(TSG.Journey)TSG.Journey.meet(this.state,sj.id,'归附于'+town.name);
              var newG = TSG.createGeneral(sj.id, TSG.getTeamLevel(this.state));
              if (this.state.party.length < TSG.CONFIG.MAX_PARTY) {
                this.state.party.push(newG);
              } else {
                this.state.reserves.push(newG);
              }
              newG.exp=this.state.teamExp||0; TSG.recalcGeneral(newG,this.state); newG.soldiers=newG.maxSoldiers;
              if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, sj.id, 'recruited');
              if (TSG.Audio) TSG.Audio.playSFX('recruit');
            }
          }

          var chIdx = this.state.chapterIdx || 0;
          if (TSG.Chronicle && TSG.Chronicle.recordSiege) {
            var chMeta = TSG.CHAPTERS && TSG.CHAPTERS[chIdx];
            var casCount = 0;
            if (this.state.party) {
              this.state.party.forEach(function (pg) { if (pg && pg.soldiers <= 0) casCount++; });
            }
            var totalMaxHpC = Math.max(1, (this.state.party || []).reduce(function (a, g) { return a + Math.max(1, g.maxSoldiers || 1); }, 0));
            var totalCurHpC = (this.state.party || []).reduce(function (a, g) { return a + Math.max(0, g.soldiers || 0); }, 0);
            var formObjC = TSG.FORMATIONS && TSG.FORMATIONS[this.state.formation];
            TSG.Chronicle.recordSiege(this.state, {
              townId: result.townId,
              townName: town.name,
              year: chMeta ? chMeta.year : '汉末',
              turns: (TSG.Battle && TSG.Battle.turnNum) || 0,
              casualties: casCount,
              mvpName: (TSG.Battle && TSG.Battle.getBattleMVP) ? TSG.Battle.getBattleMVP() : '',
              formationName: formObjC ? formObjC.name : '散开阵',
              hpPct: Math.round((totalCurHpC / totalMaxHpC) * 100),
              underdogActive: !!(result.underdogActive || (TSG.Buffs && TSG.Buffs.has && TSG.Buffs.has(this.state, 'aibing_bisheng'))),
              won: true,
            });
            this.toast('史官已记「' + town.name + '之役」，按 [H] 查看本纪');
          }
          this.finishSiegeVictory(town, bonus);
          return;
        }
        this.scene = 'world';
        TSG.WorldScene.enter(this.state);
        this.syncWorldBGM();
      } else {
        if (result && result.isSiege && result.townId && TSG.Chronicle && TSG.Chronicle.recordSiege && TSG.TOWNS && TSG.TOWNS[result.townId]) {
          var dTown = TSG.TOWNS[result.townId];
          var dChMeta = TSG.CHAPTERS && TSG.CHAPTERS[this.state.chapterIdx || 0];
          var dForm = TSG.FORMATIONS && TSG.FORMATIONS[this.state.formation];
          TSG.Chronicle.recordSiege(this.state, {
            townId: result.townId,
            townName: dTown.name,
            year: dChMeta ? dChMeta.year : '汉末',
            turns: (TSG.Battle && TSG.Battle.turnNum) || 0,
            casualties: (this.state.party || []).length,
            mvpName: (TSG.Battle && TSG.Battle.getBattleMVP) ? TSG.Battle.getBattleMVP() : '',
            formationName: dForm ? dForm.name : '散开阵',
            hpPct: 0,
            underdogActive: false,
            won: false,
          });
        }
        if (TSG.DungeonScene && TSG.DungeonScene.clearRunState) TSG.DungeonScene.clearRunState();
        this.state.caveEffects = [];
        if (TSG.Buffs && TSG.Buffs.clearTransientOnDefeat) {
          TSG.Buffs.clearTransientOnDefeat(this.state);
        }
        var home = this.getRespawnTown(this.state);
        this.state.lastTownId = home.id;
        var safeHome = this.findSafeTownTile(home);
        this.state.playerX = safeHome.x;
        this.state.playerY = safeHome.y;
        const siege=result.isSiege&&result.townId;
        const repeat=siege&&this.state.lastFailedSiege===siege;
        const lostGold=Math.ceil(this.state.gold*(repeat?0.05:0.10));
        if(siege)this.state.lastFailedSiege=siege;
        TSG.changeGold(this.state,-lostGold,'败退');
        this.state.party.forEach(function (g) {
          g.soldiers = Math.max(1, Math.floor(g.maxSoldiers * 0.8));
        });
        var st = this.state.party.find(function (g) { return g.id === TSG.Game.state.strategistId; }) || this.state.party[0];
        this.state.sp = Math.floor(TSG.getMaxSP(st, this.state) * 0.8);
        this.scene = 'world';
        TSG.WorldScene.enter(this.state);
        this.syncWorldBGM();
        var debriefKey = (result && result.townId) ? result.townId : 'default';
        var debriefLines = (TSG.DEFEAT_ADVICE && (TSG.DEFEAT_ADVICE[debriefKey] || TSG.DEFEAT_ADVICE.default)) || null;
        if (debriefLines && TSG.sanitizeDialogLines) debriefLines = TSG.sanitizeDialogLines(debriefLines, this.state);
        if (debriefLines && debriefLines.length > 0 && TSG.WorldScene.playDialog) {
          var notice = [{ speaker: '军报', text: '退守「' + home.name + '」重整兵马（损失'+lostGold+'金，恢复80%兵力及策力）。' }];
          TSG.WorldScene.playDialog(notice.concat(debriefLines));
        } else {
          TSG.WorldScene.say('退守「' + home.name + '」重整兵马（损失'+lostGold+'金，恢复80%兵力及策力）。');
        }
      }
    },

    finishSiegeVictory: function (town, bonus) {
      if (!town) return;
      var self = this;
      var afterPost = function () {
        var prevChIdx = self.state.chapterIdx || 0;
        const extra=['changan','xuchang','jianye'].includes(town.id);
        const pending=extra&&self.optionalFront().some(id=>id!=='finale');
        var outcome = extra&&(pending||self.state.storyState.flags.postgame_complete)
          ? null : self.syncChapterProgress(false);
        // P0-1: 推进至第 2 章（广宗已破）后自动开通官驿传送
        if (self.state.chapterIdx >= 1) {
          self.state.fastTravelUnlocked = true;
          if (self.state.storyState && self.state.storyState.flags) {
            self.state.storyState.flags.fast_travel_unlocked = true;
          } else if (TSG.StoryState && TSG.StoryState.normalize) {
            var ssFt = TSG.StoryState.normalize(self.state.storyState);
            ssFt.setFlag('fast_travel_unlocked', true);
            self.state.storyState = ssFt.toPlain();
          }
        }

        if (TSG.Save) TSG.Save.save('auto', self.state);
        if (outcome === 'victory') {
          return;
        }
        // 末三城可任选顺序。章节暂缓推进时，仅在下一章目标尚未攻克时播放对应幕间。
        if (pending && !self.state.storyState.flags.postgame_complete) {
          var cleared = TSG.CHAPTERS.findIndex(function (ch) {
            return ch.targets.includes(town.id) && ch.targets.every(id => self.state.townOwners[id] === 'shu');
          });
          var next = TSG.CHAPTERS[cleared + 1];
          if (cleared >= prevChIdx && next && next.targets.some(id => self.state.townOwners[id] !== 'shu')) {
            self.checkAndPlayInterlude(cleared, function () {
              self.scene = 'world';
              self.syncWorldBGM();
              self.toast('攻克【' + town.name + '】！缴获军资 ' + bonus + ' 金！');
            });
            return;
          }
        }
        var newChIdx = self.state.chapterIdx || 0;
        if (newChIdx > prevChIdx) {
          var nextCh = TSG.CHAPTERS[newChIdx];
          var prevClear = TSG.CHAPTERS[newChIdx - 1] ? TSG.CHAPTERS[newChIdx - 1].clearText : null;
          self.checkAndPlayInterlude(newChIdx - 1, function () {
            self.showChapterCard(nextCh, prevClear);
          });
          return;
        }
        var owned = Object.keys(TSG.TOWNS).filter(function (k) {
          return TSG.Game.state.townOwners[k] === 'shu';
        }).length;
        var total = Object.keys(TSG.TOWNS).length;
        TSG.WorldScene.say('攻克【' + town.name + '】！缴获军资 ' + bonus + ' 金！');
      };

      this.scene = 'world';
      TSG.WorldScene.enter(this.state);
      var runBanterThenAfter = function () {
        var runAfterCutscene = function () {
          self.checkAndPlayBondBanter(function () {
            // 同一城池可承载多个前后相依的事件。每次等待对白、抉择和挽歌全部结束。
            var through = {
              chibi: 'A1_E10', jingzhou: 'A2_E03', chengdu: 'A2_E05',
              hanzhong: TSG.Front?'A2_E09':'A2_E10', qishan: 'A3_E04', wuzhang: 'A4_E01',
              changan: 'A4_E02', xuchang: 'A4_E04', jianye: 'A4_E06',
            }[town.id];
            var finish = function () {
              self.syncWorldBGM();
              afterPost();
            };
            if (!through || !TSG.StoryFlow) {
              self.checkAndTriggerStoryFlow({ trigger: 'afterSiege', townId: town.id, chapterIdx: self.state.chapterIdx }, finish);
              return;
            }
            // 三城任意顺序。全部攻克仍兼容旧路线，也可提前在野外行军菜单收束。
            const late=['changan','xuchang','jianye'];
            const last=late.includes(town.id)&&late.every(id=>self.state.townOwners[id]==='shu');
            if(late.includes(town.id)){
              if(self.state.storyState.flags.ending_reached){finish();return;}
              through=last?'A4_E06':'A4_E02';
              if(town.id==='xuchang'&&!last)through='A4_E03';
            }
            self.runStoryCheckpoint(through,town.id,last,finish);
          });
        };
        if (TSG.CutscenePlayer && typeof TSG.CutscenePlayer.tryPlayAfterSiege === 'function') {
          TSG.CutscenePlayer.tryPlayAfterSiege(town.id, self.state, runAfterCutscene);
          return;
        }
        runAfterCutscene();
      };
      if (town.postDialog && town.postDialog.length > 0) {
        if (TSG.Audio) TSG.Audio.playBGM('council');
        TSG.WorldScene.playDialog(TSG.siegeDialog(town,TSG.Battle.enemies,'postDialog',self.state), function () {
          runBanterThenAfter();
        },town.id);
      } else {
        runBanterThenAfter();
      }
    },

    update: function (dt) {
      if(TSG.DebugConsole?.isOpen())return;
      if(this.currentMemorial()){TSG.Gamepad?.poll(dt);return;}
      if(TSG.Camp?.active()){TSG.Gamepad?.poll(dt);return;}
      if (this.transition) {
        var pending = this.transition;
        this.transition.progress += dt / (this.transition.duration || 0.36);
        if (!this.transition.switched && this.transition.progress >= 0.5) {
          this.transition.switched = true;
          if (this.transition.fn) {
            try { this.transition.fn(); } catch (et1) { this._lastRuntimeError = String((et1 && et1.message) || et1); }
          }
        }
        if (pending !== this.transition) return;
        var timedOut = this.transition.startedAt && (Date.now() - this.transition.startedAt > 1800);
        if (this.transition.progress >= 1 || timedOut) {
          if (!this.transition.switched && this.transition.fn) {
            this.transition.switched = true;
            try { this.transition.fn(); } catch (et2) { this._lastRuntimeError = String((et2 && et2.message) || et2); }
          }
          if (pending === this.transition) this.transition = null;
        }
        return;
      }
      if (TSG.Gamepad && TSG.Gamepad.poll) TSG.Gamepad.poll(dt);
      if (this.transition || this.currentMemorial() || TSG.Camp?.active()) return;
      if(TSG.EventStage?.update(dt))return;
      if(this.chronicleOpen)TSG.ChronicleUI?.updateFilm?.(dt);
      if (this.settingsOpen || this.chronicleOpen) return;
      if (this.storyEpitaphQueue?.length){this.epitaphTime=(this.epitaphTime||0)+dt;return;}
      if (TSG.CutscenePlayer && TSG.CutscenePlayer.isActive && TSG.CutscenePlayer.isActive()) {
        TSG.CutscenePlayer.update(dt);
        return;
      }
      if (this.banterQueue?.length){
        this.banterTime=(this.banterTime||0)+dt;
        this.banterShotTime=(this.banterShotTime||0)+dt;
        this.banterLetters=TSG.readLetters(this.banterLetters||0,dt,this.banterQueue[0].text||'');return;}
      var moveKeys = {
        up: !!this.heldKeys.up,
        down: !!this.heldKeys.down,
        left: !!this.heldKeys.left,
        right: !!this.heldKeys.right,
      };
      if (this.padKeys) {
        for (var key in moveKeys) moveKeys[key] = moveKeys[key] || !!this.padKeys[key];
      }
      if (TSG.Touch && TSG.Touch.enabled && TSG.Touch.getVirtualKeys) {
        var vk = TSG.Touch.getVirtualKeys();
        moveKeys.up = moveKeys.up || !!vk.up;
        moveKeys.down = moveKeys.down || !!vk.down;
        moveKeys.left = moveKeys.left || !!vk.left;
        moveKeys.right = moveKeys.right || !!vk.right;
      }
      if (TSG.Gamepad && TSG.Gamepad.getVirtualKeys) {
        var gk = TSG.Gamepad.getVirtualKeys();
        moveKeys.up = moveKeys.up || !!gk.up;
        moveKeys.down = moveKeys.down || !!gk.down;
        moveKeys.left = moveKeys.left || !!gk.left;
        moveKeys.right = moveKeys.right || !!gk.right;
      }
      if (this.scene === 'world') {
        TSG.WorldScene.update(dt, moveKeys);
      } else if (this.scene === 'prologueBrief') {
        const text=TSG.PrologueCh0?.getCurrentBeat()?.text||'';
        this.prologueShotTime=(this.prologueShotTime||0)+dt;
        this.prologueLetters=TSG.readLetters(this.prologueLetters||0,dt,text);
      } else if(this.scene==='interlude'&&this.interludeInfo){
        const line=this.interludeInfo.lines[this.interludeIdx];
        this.interludeTime=(this.interludeTime||0)+dt;
        this.interludeLetters=TSG.readLetters(this.interludeLetters||0,dt,line?.text);
      } else if (this.scene === 'chapterCard' && this.chapterCardInfo) {
        this.chapterCardInfo.elapsed = (this.chapterCardInfo.elapsed || 0) + dt;
        if (this.chapterCardInfo.elapsed >= 3.6) {
          this._exitChapterCard();
        }
      } else if (this.scene === 'town' && TSG.TownWalkScene) {
        TSG.TownWalkScene.update(dt, moveKeys);
      } else if (this.scene === 'dungeon' && TSG.DungeonScene) {
        TSG.DungeonScene.update(dt, moveKeys);
      } else if (this.scene === 'battle') {
        TSG.Battle.update(dt);
      }
    },

    render: function () {
      if (this._inRender) return;
      this._inRender = true;
      try {
        var ctx = this.ctx;
        var W = TSG.CONFIG.WIDTH;
        var H = TSG.CONFIG.HEIGHT;
        var ren = R();
        if (ctx.setTransform) ctx.setTransform(this.dpr || 1, 0, 0, this.dprY || this.dpr || 1, 0, 0);
        if (TSG.UIHitbox && TSG.UIHitbox.beginFrame) TSG.UIHitbox.beginFrame();
        ctx.imageSmoothingEnabled = false;
        if(this.scene!=='victory')this.lastScrollPage=null;
        const memorial=this.currentMemorial();
        if(memorial) return this.drawMemorial(ctx,memorial);

      if (this.scene === 'title') {
        if (!this.titleArt && TSG.Assets && TSG.Assets._started && typeof Image !== 'undefined') {
          this.titleArt = new Image();
          this.titleArt.src = 'assets/bg/ji_han.png';
        }
        if (this.titleArt?.naturalWidth) {
          ctx.drawImage(this.titleArt,0,0,W,H);
        } else if (ren.drawTitleBackdrop) {
          ren.drawTitleBackdrop(ctx, W, H, Date.now());
        } else {
          var g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#0a0d24');
          g.addColorStop(0.6, '#1a1e3e');
          g.addColorStop(1, '#3b1c1c');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);

          ctx.fillStyle = '#fff5b8';
          for (var i = 0; i < 42; i++) {
            var sx = (i * 113) % W;
            var sy = (i * 61) % 280;
            ctx.fillRect(sx, sy, (i % 3 === 0 ? 3 : 2), (i % 3 === 0 ? 3 : 2));
          }
        }

        ctx.save();
        const center = W / 2;
        ctx.font = '72px HanTitle, LiSu, STKaiti, KaiTi, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#130F09';
        ctx.fillText('三国孔明传',center+2,179);
        ctx.fillStyle = '#E9C777';
        ctx.fillText('三国孔明传',center,176);
        ctx.fillStyle = '#C8A252';
        for (const dx of [-177,85]) ctx.fillRect(center+dx,240,92,1);
        ctx.fillStyle = '#B83B2A';
        ctx.fillRect(center+208,148,32,55);
        ctx.strokeStyle = '#F9D9A6';
        ctx.lineWidth = 1;
        ctx.strokeRect(center+210.5,150.5,27,50);
        ctx.restore();
        ren.drawText(ctx,'季',center+224,155,'#FFF0CC',18,'center',true);
        ren.drawText(ctx,'漢',center+224,177,'#FFF0CC',18,'center',true);
        ren.drawText(ctx,'北 伐 版',center,228,'#E6DEC8',22,'center',true);

        var titleItems = this.getTitleMenuItems();
        var titleMenuY = titleItems.length >= 5 ? 286 : 324;
        var titleMenuH = 20 + titleItems.length * 44;
        var selfTitle = this;
        ren.drawMenu(ctx, W / 2 - 160, titleMenuY, 320, titleMenuH, titleItems, this.titleIdx, {
          lineH: 44, size: 19, lacquer: true,
          hitboxPrefix: 'title_menu',
          onItemHover: function (idx) { selfTitle.titleIdx = idx; },
          onItemClick: function (idx) { selfTitle.titleIdx = idx; selfTitle.handleKey('confirm'); },
        });
        for (var tiB = 3; tiB < titleItems.length; tiB++) {
          ren.drawText(ctx, '✦', W / 2 + 132, titleMenuY + 12 + tiB * 44, '#c9a94e', 15, 'center', true);
        }
      } else if (this.scene === 'routeSelect') {
        ctx.fillStyle = '#14100D';
        ctx.fillRect(0, 0, W, H);
        if(this.titleArt?.naturalWidth) {
          ctx.drawImage(this.titleArt,0,0,W,H);
          ctx.fillStyle='rgba(9,18,18,.72)';ctx.fillRect(0,0,W,H);
        }
        ren.drawText(ctx, '武 将 寿 命 规 则', W / 2, 104, '#EFE4CA', 30, 'center', true);
        ren.drawText(ctx, '仅影响武将退场时间，战斗难度另行设置', W / 2, 160, '#B9A682', 16, 'center');
        var rCards = [
          { x:86, y:228, w:380, h:242, title:'史诗线', tag:'依史纪年', lines:['武将按生卒年月度过一生。','仅知卒年时，按年份结算。','卒年未详者随剧情而定。'] },
          { x:494, y:228, w:380, h:242, title:'IF线', tag:'延年同行', lines:['武将可随军至七十岁。','剧情中注定的离世仍会发生。','生年未详者按估算年龄计算。'] }
        ];
        for (var rci = 0; rci < rCards.length; rci++) {
          var rc = rCards[rci];
          var rSel = this.routeSelectIdx === rci;
          ren.drawBox(ctx, rc.x, rc.y, rc.w, rc.h, rSel ? '#E2C278' : '#6A5B44');
          ren.drawText(ctx, (rSel ? '▶ ' : '') + rc.title, rc.x + rc.w / 2, rc.y + 22, rSel ? '#F4ECD8' : '#BDB6A5', 18, 'center', true);
          ren.drawText(ctx, '［' + rc.tag + '］', rc.x + rc.w / 2, rc.y + 52, rci === 0 ? '#7EC4A8' : '#E2B66A', 13, 'center', true);
          for (var rli = 0; rli < rc.lines.length; rli++) {
            ren.drawText(ctx, '· ' + rc.lines[rli], rc.x + 24, rc.y + 92 + rli * 32, '#E6DEC8', 13, 'left', false);
          }
        }
        ren.drawText(ctx, '←/→ 切换设定   Enter / 点击 启程   Esc 返回标题', W / 2, H - 36, '#A8A293', 13, 'center');
      } else if (this.scene === 'loadMenu') {
        ctx.fillStyle = '#14110d';
        ctx.fillRect(0, 0, W, H);
        ren.drawText(ctx, '选择存档栏位', W / 2, 92, C.gold, 34, 'center', true);
        var items = ['auto', 1, 2, 3].map(function (s) {
          return TSG.Save.slotCard ? TSG.Save.slotCard(s) : (function () {
            var sum = TSG.Save.getSummary(s);
            var lbl = s === 'auto' ? '自动档 '+(sum?.savedAt||'') : ('手动 ' + s);
            var rTag = sum ? (sum.campaignRoute === 'fantasy' ? '[IF] ' : '[史诗] ') : '';
            return sum ? (lbl + '：' + rTag + '第' + sum.chapterNum + '章·' + sum.chapterYear + ' ' + sum.chapterTitle + '  ' + sum.gold + '金') : (lbl + '：暂无存档');
          })();
        });
        ren.drawMenu(ctx,130,178,W-260,232,items,this.loadIdx,{lacquer:true,lineH:48,size:16});
        // agy #20 · 读档卡片右侧叠绘主力前 3 将迷你头像缩略图
        if (TSG.Assets && TSG.Assets.drawHDPortrait) {
          for (var lsi = 0; lsi < items.length; lsi++) {
            var lIds = items[lsi] && items[lsi].leadIds;
            if (!Array.isArray(lIds) || lIds.length === 0) continue;
            var rowY = 178 + 18 + lsi * 48;
            for (var pi = 0; pi < Math.min(3, lIds.length); pi++) {
              var px = W - 150 - (Math.min(3, lIds.length) - pi) * 32;
              TSG.Assets.drawHDPortrait(ctx, lIds[pi], px, rowY + 4, 28, 28, { radius: 2 });
              ctx.strokeStyle = lsi === this.loadIdx ? C.gold : '#6A5B3A';
              ctx.lineWidth = 1;
              ctx.strokeRect(px + 0.5, rowY + 4.5, 27, 27);
            }
          }
        }
        ren.drawText(ctx, (this.lastInputSource === 'touch' || (TSG.Touch && TSG.Touch.enabled)) ? '点选存档读取 · 点框外返回' : 'Enter / Z 读取   X / ESC 返回', W / 2, 450, C.dim, 15, 'center');
      } else if (this.scene === 'prologueBrief') {
        this.renderPrologueBrief(ctx, W, H, ren);
      } else if (this.scene === 'chapterCard' && this.chapterCardInfo) {
        var selfCcR = this;
        if (ren.drawVerticalChapterCard && this.chapterCardInfo.vCard) {
          ren.drawVerticalChapterCard(ctx, this.chapterCardInfo.vCard, this.chapterCardInfo.elapsed || 0, W, H);
          if (TSG.UIHitbox) {
            TSG.UIHitbox.register('chapter_card_skip', 0, 0, W, H, function () {
              selfCcR._exitChapterCard();
            });
          }
        } else {
          var ch = this.chapterCardInfo.chapter;
          var prev = this.chapterCardInfo.prevClearText;
          ctx.fillStyle = '#0b0e1e';
          ctx.fillRect(0, 0, W, H);
          ren.drawBox(ctx, 84, 92, W - 168, H - 184, C.gold);
          ren.drawGoldFrame(ctx,84,92,W-168,H-184);
          ctx.fillStyle='#862f21';ctx.fillRect(W/2-165,155,330,38);
          if (prev) {
            ren.drawText(ctx, prev, W / 2, 122, '#9ae6b4', 15, 'center');
          }
          ren.drawText(ctx, '第 ' + ch.num + ' 章（' + ch.year + '）', W / 2, 162, '#ff8f7a', 24, 'center', true);
          ren.drawText(ctx, ch.title, W / 2, 206, C.gold, 44, 'center', true);
          var chronicle = (TSG.CHAPTER_CHRONICLES && TSG.CHAPTER_CHRONICLES[ch.num - 1]) || null;
          if (chronicle) {
            ren.drawWrappedText(ctx, chronicle, 132, 272, W - 264, 24, '#ffdca8', 15, false);
            ren.drawWrappedText(ctx, ch.intro, 132, 368, W - 264, 24, '#eef2ff', 15, false);
          } else {
            ren.drawWrappedText(ctx, ch.intro, 148, 306, W - 296, 26, '#eef2ff', 17, false);
          }
          var tNames = ch.targets.map(function (tid) {
            var tw = TSG.TOWNS[tid];
            return tw.name + '(Lv' + (tw.recLv || 1) + ')';
          }).join('、');
          ren.drawText(ctx, '本章战略目标：攻克「' + tNames + '」', W / 2, 434, '#8ce8ff', 17, 'center', true);
          if (Math.floor(Date.now() / 360) % 2 === 0) {
            ren.drawText(ctx, '按 Enter / Z 挥师出征 ▼', W / 2, 488, C.gold, 16, 'center');
          }
        }
      } else if (this.scene === 'world') {
        TSG.WorldScene.render(ctx);
      } else if (this.scene === 'town') {
        if (TSG.TownWalkScene) TSG.TownWalkScene.render(ctx);
        else TSG.TownScene.render(ctx);
      } else if (this.scene === 'dungeon') {
        TSG.DungeonScene.render(ctx);
      } else if (this.scene === 'battle') {
        TSG.Battle.render(ctx);
      } else if (this.scene === 'strategicChoice' && this.choiceInfo) {
        var sc = this.choiceInfo.choice;
        var scGrad = ctx.createLinearGradient(0, 0, 0, H);
        scGrad.addColorStop(0, '#090d20');
        scGrad.addColorStop(0.55, '#171f3b');
        scGrad.addColorStop(1, '#261822');
        ctx.fillStyle = scGrad;
        ctx.fillRect(0, 0, W, H);
        ren.drawBox(ctx, 76, 60, W - 152, H - 120, C.gold);
        ren.drawText(ctx, '重大史策 · ' + sc.title, W / 2, 92, C.gold, 28, 'center', true);
        var scGen = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(sc.speaker) : null;
        if (!scGen && sc.speaker && TSG.GENERALS) {
          Object.keys(TSG.GENERALS).forEach(function (gk) {
            if (!scGen && TSG.GENERALS[gk].name === sc.speaker) scGen = TSG.GENERALS[gk];
          });
        }
        var pX = 114, pW = W - 228;
        if (scGen) {
          if (ren.drawPortrait) ren.drawPortrait(ctx, 114, 146, 98, scGen, { breathAmp: 0 });
          pX = 232;
          pW = W - 346;
        }
        ren.drawText(ctx, '【' + sc.speaker + '】', pX, 144, '#8ce8ff', 16, 'left', true);
        ren.drawWrappedText(ctx, sc.prompt, pX, 174, pW, 24, '#eef2ff', 15, false);
        var selfSc = this;
        sc.options.forEach(function (opt, idx) {
          var oy = 286 + idx * 112;
          var sel = idx === selfSc.choiceIdx;
          ctx.fillStyle = sel ? '#253560' : '#141b33';
          ctx.fillRect(120, oy, W - 240, 94);
          ctx.strokeStyle = sel ? C.gold : '#4e5980';
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(120, oy, W - 240, 94);
          ren.drawText(ctx, (sel ? '▶ ' : '  ') + (idx === 0 ? '甲策 · ' : '乙策 · ') + opt.label, 146, oy + 18, sel ? C.gold : '#dce6ff', 20, 'left', sel);
          ren.drawWrappedText(ctx, opt.desc, 172, oy + 52, W - 320, 22, '#cbd6f5', 14, false);
        });
        ren.drawText(ctx, '↑/↓ 选择方略   Enter / Z / 点击 决断出师', W / 2, H - 96, C.dim, 14, 'center');
      } else if (this.scene === 'victory') {
        var epSlides = this.getActiveEpilogueSlides ? this.getActiveEpilogueSlides(this.state) : ((Array.isArray(TSG.EPILOGUE_SLIDES) && TSG.EPILOGUE_SLIDES.length > 0) ? TSG.EPILOGUE_SLIDES : []);
        var happySummary = this.getHappyEndingSummary ? this.getHappyEndingSummary(this.state) : { isIf: false };
        var showEpSlides = epSlides;
        var happyIdx = showEpSlides.length + (TSG.ChronicleUI ? 1 : 0);
        var totalEp = happyIdx + 1;
        const scrollKey=(happySummary.isIf?'if':'hist')+this.epilogueIdx;
        if(this.lastScrollPage!==scrollKey){
          this.lastScrollPage=scrollKey;this.scrollStarted=Date.now();
        }
        const pageTime=this.state?.journey?.still?10:(Date.now()-this.scrollStarted)/1000;
        if (this.epilogueIdx >= happyIdx) {
          this.renderHappyEnding(ctx, W, H, ren);
        } else if (TSG.ChronicleUI && this.epilogueIdx >= showEpSlides.length) {
          // P3-1 · 通关《季汉列传》主力五虎页 + 纯程序化战史长卷图导出
          var top5Ep = TSG.ChronicleUI.getTop5Epilogue(this.state);
          var selfVic = this;
          ctx.fillStyle = '#161411';
          ctx.fillRect(0, 0, W, H);
          if (TSG.ChronicleUI.drawBambooSkin) TSG.ChronicleUI.drawBambooSkin(ctx, 56, 36, W - 112, H - 72);
          ren.drawText(ctx, happySummary.isIf ? '《季 汉 列 传》 · 兴汉功臣五将' : '《季 汉 列 传》 · 季汉忠烈五将', W / 2, 58, '#C8A252', 26, 'center', true);
          ren.drawText(ctx, '尾声画卷  ' + (this.epilogueIdx + 1) + ' / ' + totalEp, W - 148, 66, '#d6bb88', 14, 'right');
          var rowY = 100;
          top5Ep.forEach(function (g, gi) {
            ctx.save();
            const reveal=Math.min(1,Math.max(0,(pageTime-gi*.11)*3));
            ctx.globalAlpha=.35+.65*reveal;
            ctx.translate(0,10*(1-reveal));
            ctx.fillStyle = gi%2?'#201c15':'#2b2419';
            ctx.fillRect(88, rowY, W - 176, 72);
            ctx.strokeStyle = 'rgba(140, 109, 50, 0.45)';
            ctx.strokeRect(88.5, rowY + 0.5, W - 177, 71);
            ren.drawText(ctx, (gi + 1) + '. ' + g.name + '（Lv' + g.lv + '）', 104, rowY + 8, '#C8A252', 15, 'left', true);
            ren.drawText(ctx, '出阵 ' + g.battles + ' · 斩将 ' + g.kills + ' · 输出 ' + g.dmgDealt, W - 104, rowY + 9, '#98d5bd', 14, 'right', false);
            ren.drawWrappedText(ctx, g.bio, 104, rowY + 32, W - 208, 18, '#E6DEC8', 13, false);
            ctx.restore();
            rowY += 78;
          });
          // [保存《季汉本纪》战史长卷] 按钮
          var btnW = 300, btnH = 38, btnX = Math.round(W / 2 - btnW / 2), btnY = H - 108;
          ctx.fillStyle = 'rgba(184, 59, 42, 0.85)';
          ctx.fillRect(btnX, btnY, btnW, btnH);
          ctx.strokeStyle = '#C8A252';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(btnX + 0.5, btnY + 0.5, btnW - 1, btnH - 1);
          ren.drawText(ctx, '保存《季汉本纪》战史长卷 [H]', W / 2, btnY + 10, '#E6DEC8', 15, 'center', true);
          if (TSG.UIHitbox) {
            TSG.UIHitbox.register('victory_export_scroll', btnX, btnY, btnW, btnH, function () {
              TSG.ChronicleUI.exportWarScrollPNG(selfVic.state);
              selfVic.toast('已导出《季汉本纪》战史长卷 PNG');
            });
          }
          ren.drawText(ctx, '按 Enter / Z 进入终局画面   ·   X / ESC 上一页'+(TSG.Camp?'   ·   J 故人余卷':''), W / 2, H - 60, '#B8B09A', 13, 'center');
        } else if (showEpSlides.length > 0) {
          var sIdx = Math.max(0, Math.min(showEpSlides.length - 1, this.epilogueIdx || 0));
          var slide = showEpSlides[sIdx];
          var isLast = sIdx === totalEp - 1;
          var vg = ctx.createLinearGradient(0, 0, 0, H);
          vg.addColorStop(0, '#0b0e20');
          vg.addColorStop(0.55, '#171c36');
          vg.addColorStop(1, '#2d1b24');
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, W, H);
          const sequence=happySummary.isIf
            ? ['oath','bianshui','hulao','changban','chushibiao','A4_E05B_ENDING_IF_CHANGAN','EV_12']
            : ['jiange','xiling','taikang'];
          const art=TSG.CutsceneIllust.getForEvent(sequence[sIdx]||'peace');
          TSG.Staging.draw(ctx,ren,W,H,art.id,pageTime,.35,false);
          ctx.fillStyle='#100e13b8';ctx.fillRect(76,76,W-152,H-152);
          ren.drawGoldFrame(ctx,76,76,W-152,H-152);
          ren.drawText(ctx, '尾声画卷  ' + (sIdx + 1) + ' / ' + totalEp, W - 108, 102, C.dim, 13, 'right');
          const scrollTitle=slide.title||'黄巾至归晋 · 天下一统';
          ren.drawText(ctx,scrollTitle,W/2,136,C.gold,Math.min(38,Math.floor((W-216)/scrollTitle.length)),'center',true);
          ctx.fillStyle='#8c6d32';ctx.fillRect(W/2-160,181,320,1);
          if (slide.subtitle) {
            ren.drawText(ctx, slide.subtitle, W / 2, 192, '#ff9c7a', 19, 'center', true);
          }

          var epGen = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(slide.speaker) : null;
          if (!epGen && slide.speaker && TSG.GENERALS) {
            if (TSG.GENERALS[slide.speaker]) {
              epGen = TSG.GENERALS[slide.speaker];
            } else {
              var gks = Object.keys(TSG.GENERALS);
              for (var ek = 0; ek < gks.length; ek++) {
                if (TSG.GENERALS[gks[ek]].name === slide.speaker) { epGen = TSG.GENERALS[gks[ek]]; break; }
              }
            }
          }

          var textX = 128;
          var textW = W - 256;
          var textY = 258;
          if (epGen && ren.drawPortrait) {
            TSG.Staging.portrait(ctx,ren,epGen,126,248,96,slide.text,pageTime);
            ren.drawText(ctx, '【' + epGen.name + '】', 174, 360, C.gold, 15, 'center', true);
            textX = 256;
            textW = W - 384;
            textY = 256;
          } else if (slide.speaker) {
            ren.drawText(ctx, '【' + slide.speaker + '】', textX, 232, C.gold, 17, 'left', true);
            textY = 266;
          }
          ctx.save();ctx.globalAlpha=.25+.75*Math.min(1,pageTime*1.7);
          ren.drawWrappedText(ctx, slide.text || '', textX, textY, textW, 30, '#eef2ff', 18, false);
          ctx.restore();

          if (isLast) {
            if(TSG.Camp)ren.drawText(ctx,'[J] 故人近况与未尽之事', W/2,466,C.text,14,'center');
            ren.drawText(ctx, '攻克全部 ' + Object.keys(TSG.TOWNS).length + ' 座重镇   |   麾下武将: ' + (this.state.party.length + this.state.reserves.length) + ' 名   |   结余黄金: ' + this.state.gold, W / 2, 438, '#9ae6b4', 16, 'center');
            ren.drawText(ctx, (TSG.MODERN_GIFT_EGG ? '按 Enter / Z 开启后日谈' : '按 Enter / Z 返回标题画面') + (sIdx > 0 ? '   ·   X / ESC 上一页' : ''), W / 2, 492, C.gold, 16, 'center');
          } else if (Math.floor(Date.now() / 360) % 2 === 0) {
            ren.drawText(ctx, '按 Enter / Z 翻至下一页 ▼' + (sIdx > 0 ? '   ·   X / ESC 上一页' : ''), W / 2, 492, C.gold, 16, 'center');
          }
        } else {
          ctx.fillStyle = '#14182e';
          ctx.fillRect(0, 0, W, H);
          ren.drawBox(ctx, 84, 96, W - 168, H - 192, C.gold);
          ren.drawText(ctx, '黄巾至归晋 · 天下一统！', W / 2, 174, C.gold, 44, 'center', true);
          ren.drawText(ctx, '自 184 年桃园结义至 280 年三分归晋，百年乱世终告终结！', W / 2, 272, '#fff', 20, 'center');
          ren.drawText(ctx, '攻克全部 ' + Object.keys(TSG.TOWNS).length + ' 座重镇   |   麾下武将: ' + (this.state.party.length + this.state.reserves.length) + ' 名   |   结余黄金: ' + this.state.gold, W / 2, 340, '#9ae6b4', 17, 'center');
          ren.drawText(ctx, '按 Enter / Z 返回标题画面', W / 2, 442, C.dim, 16, 'center');
        }
        if(this.epilogueIdx<happyIdx){
          ctx.fillStyle='#16100cdd';ctx.fillRect(W-160,8,148,40);
          ren.drawText(ctx,'直至终卷  →',W-86,18,'#edce8b',16,'center',true);
          TSG.UIHitbox?.register('ending_skip',W-160,8,148,40,()=>{this.epilogueIdx=happyIdx;});
        }
      } else if (this.scene === 'interlude' && this.interludeInfo) {
        var il = this.interludeInfo;
        var ilLine = il.lines[this.interludeIdx] || il.lines[0] || { speaker: '', text: '', side: 'left' };
        this.renderDualDialogCompat(ctx, W, H, ren, {
          leftId: this.interludeLeftId,
          rightId: this.interludeRightId,
          activeSide: ilLine.side || 'left',
          speaker: ilLine.speaker || '',
          text: (ilLine.text||'').slice(0,this.interludeLetters),
          fullLine: ilLine.text,
          beatTime: this.interludeTime,
          faction: il.faction || 'wei',
          title: il.title || '',
          subtitle: il.subtitle || '',
          hint: '确认 / 点击 继续   ·   取消 跳过幕间',
          time: this.state?.journey?.still?0:Date.now(),
        });
        ren.drawText(ctx,'跳过幕间 »',W-98,18,'#f2d699',15,'center',true);
        TSG.UIHitbox?.register('interlude_skip',W-164,4,132,46,()=>{
          if(this.interludeInfo===il)this.finishInterlude();
        });
      } else if (this.scene === 'modernEgg' && TSG.MODERN_GIFT_EGG) {
        this.renderModernEgg(ctx, W, H, ren);
      }

      if (TSG.CutscenePlayer && TSG.CutscenePlayer.isActive && TSG.CutscenePlayer.isActive()) {
        TSG.UIHitbox?.beginFrame?.();
        TSG.CutscenePlayer.render(ctx, W, H, ren);
      }else if (this.banterQueue && this.banterQueue.length > 0) {
        TSG.UIHitbox?.beginFrame?.();
        this.renderBanterOverlay(ctx, W, H, ren);
      }

      if (this.storyEpitaphQueue && this.storyEpitaphQueue.length > 0 && TSG.StoryFlow && TSG.StoryFlow.renderEpitaphCard) {
        TSG.UIHitbox?.beginFrame?.();
        TSG.StoryFlow.renderEpitaphCard(ctx, W, H, this.storyEpitaphQueue[0],{elapsed:this.epitaphTime});
      }

      if (this.settingsOpen) {
        this.renderSettingsOverlay(ctx, W, H, ren);
      }
      if (this.chronicleOpen && this.state) {
        TSG.UIHitbox?.beginFrame?.();
        this.renderChronicleOverlay(ctx, W, H, ren);
      }
      if (this.transition && ren.drawTransition) {
        ren.drawTransition(ctx, this.transition);
      }
      if (TSG.Touch && TSG.Touch.renderOverlay) {
        TSG.Touch.renderOverlay(ctx, this.scene);
      }
      if (typeof window !== 'undefined' && window.location && typeof window.location.search === 'string' &&
          window.location.search.indexOf('debug=assets') >= 0 && TSG.Assets && TSG.Assets.getLiveAssetSummary) {
        ctx.save();
        ctx.fillStyle = 'rgba(14, 13, 12, 0.85)';
        ctx.fillRect(8, 8, 540, 22);
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 1;
        ctx.strokeRect(8.5, 8.5, 539, 21);
        if (ren && ren.drawText) {
          ren.drawText(ctx, TSG.Assets.getLiveAssetSummary(), 14, 12, '#E6DEC8', 11, 'left', false);
        }
        ctx.restore();
      }
      if(!this.transition)TSG.EventStage?.draw(ctx,ren,W,H);
      if(!this.transition&&(TSG.EventStage?.current||TSG.CutscenePlayer?.isActive?.())){
        ctx.fillStyle='#211911';ctx.fillRect(14,12,76,26);
        ren.drawText(ctx,'剧情中',52,17,'#ffdf92',14,'center',true);
      }
      } finally {
        this._inRender = false;
      }
    },

    // Task 13.9 + Luxury #5 · 委派至 TSG.EndingUI（保留无加载兜底）
    getHappyEndingSummary: function (state) {
      if (TSG.EndingUI && TSG.EndingUI.getHappyEndingSummary) {
        return TSG.EndingUI.getHappyEndingSummary(state || this.state);
      }
      var st = state || this.state || {};
      var route = (TSG.StoryFlow && TSG.StoryFlow.resolveAct4EndingRoute && st.storyState) ? TSG.StoryFlow.resolveAct4EndingRoute(st.storyState) : null;
      var ssEnd = (st.storyState && st.storyState.flags) ? st.storyState.flags : {};
      var isIf = !!(route && (route.route === 'if_changan' || route.activeEnding === 'A4_E05B_ENDING_IF_CHANGAN'));
      if (!isIf && !(route && route.route === 'historical') && (ssEnd.ev_12_done || ssEnd.if_score_met)) isIf = true;
      return {
        isIf: isIf,
        title: isIf ? '归田安澜 · 季汉长明' : '山河复安 · 故人长念',
        subtitle: isIf ? '关中归复 · 刀兵入库 · 百姓安居' : '百年战火终息 · 旧部归田安居',
        cast: (st.party || []).slice(0, 5).map(function (g) { return { general: g, name: g.name, closing: isIf ? '移屯关中' : '归田安居' }; }),
        ownedCount: 0, totalTowns: TSG.TOWNS ? Object.keys(TSG.TOWNS).length : 28,
        rosterCount: ((st.party ? st.party.length : 0) + (st.reserves ? st.reserves.length : 0)),
        battlesWon: (st.stats && st.stats.battlesWon) || 0,
      };
    },

    // 两线最终画面共用承平图，缺图回退到原背景。
    renderHappyEnding: function (ctx, W, H, ren) {
      var info = this.getHappyEndingSummary(this.state);
      var now = this.state?.journey?.still?0:Date.now();
      var peace = TSG.CutsceneIllust?.getForEvent('peace');
      var usedEndingBg = (peace && TSG.Staging.draw(ctx,ren,W,H,peace.id,Math.max(0,now-(this.scrollStarted||now))/1000,.30,false)) ||
        TSG.Assets?.drawRetroBackground?.(ctx, 'ending_shuhan', 0, 0, W, H, { scrimAlpha: 0.30 });
      if (!usedEndingBg) {
        // 分层平涂暖黄昏/黎明像素天空（克制无闪烁）
        ctx.fillStyle = '#2B2220';
        ctx.fillRect(0, 0, W, Math.floor(H * 0.24));
        ctx.fillStyle = '#4A3429';
        ctx.fillRect(0, Math.floor(H * 0.24), W, Math.floor(H * 0.22));
        ctx.fillStyle = '#7C543A';
        ctx.fillRect(0, Math.floor(H * 0.46), W, Math.floor(H * 0.20));
        ctx.fillStyle = '#B88454';
        ctx.fillRect(0, Math.floor(H * 0.66), W, Math.floor(H * 0.14));
        ctx.fillStyle = '#1E2A22';
        ctx.fillRect(0, Math.floor(H * 0.80), W, Math.ceil(H * 0.20));

        // 远处宁静山影与村落剪影
        ctx.fillStyle = '#181B18';
        ctx.fillRect(0, Math.floor(H * 0.74), 220, 42);
        ctx.fillRect(140, Math.floor(H * 0.70), 160, 68);
        ctx.fillRect(660, Math.floor(H * 0.72), 200, 56);
        ctx.fillRect(780, Math.floor(H * 0.68), 180, 78);
      }

      // 轻柔慢速桃花飘落
      if (ren && ren.drawLandmarkParticles) {
        ren.drawLandmarkParticles(ctx, W, H, 'dawn_petals', now);
      } else {
        ctx.fillStyle = 'rgba(249, 198, 210, 0.55)';
        for (var pi = 0; pi < 10; pi++) {
          var pxp = ((pi * 97 + Math.floor(now / 55)) % (W + 20)) - 10;
          var pyp = ((pi * 71 + Math.floor(now / 65)) % (H - 40)) + 20;
          ctx.fillRect(pxp, pyp, 3, 2);
        }
      }

      const accent=info.isIf?'#f1c976':'#accdc8';
      ctx.fillStyle=info.isIf?'#68210840':'#12273977';ctx.fillRect(0,0,W,H);
      if (usedEndingBg) {
        ctx.fillStyle='rgba(12, 10, 14, 0.58)';
        ctx.fillRect(76, 66, W - 152, H - 132);
      } else {
        ren.drawBox(ctx, 76, 66, W - 152, H - 132, '#C8A252');
      }
      ren.drawGoldFrame(ctx,76,66,W-152,H-132);
      ctx.fillStyle=accent;ctx.fillRect(W/2-156,145,312,1);
      ren.drawText(ctx,info.title,W/2,94,accent,Math.min(40,Math.floor((W-212)/info.title.length)),'center',true);
      ren.drawText(ctx, info.subtitle, W / 2, 154, '#E6DEC8', 16, 'center', false);

      // 幸存武将群像横向居中陈列
      var cast = info.cast;
      var pSize = 72;
      var pGap = 28;
      var rowW = cast.length * pSize + Math.max(0, cast.length - 1) * pGap;
      var startX = Math.round(W / 2 - rowW / 2);
      var pY = 224;
      for (var ci = 0; ci < cast.length; ci++) {
        var entry = cast[ci];
        var cx = startX + ci * (pSize + pGap);
        ctx.fillStyle=info.isIf?'#382515':'#192825';
        ctx.fillRect(cx-9,pY-9,pSize+18,140);
        ctx.strokeStyle=accent;ctx.strokeRect(cx-9.5,pY-9.5,pSize+19,141);
        ren.drawGoldFrame(ctx,cx-5,pY-5,pSize+10,pSize+10);
        if (ren.drawPortrait) {
          ren.drawPortrait(ctx, cx, pY, pSize, entry.general, { breathAmp: 0 });
        }
        ren.drawText(ctx, entry.name, cx + pSize / 2, pY + pSize + 12, '#C8A252', 14, 'center', true);
        ren.drawText(ctx, entry.closing, cx + pSize / 2, pY + pSize + 34, '#E6DEC8', 12, 'center', false);
        // #40 · 功臣列传：清晰标注本局出阵战功，与正史记载相呼应
        var omE = this.state && this.state.officerMerits && entry.general && this.state.officerMerits[entry.general.id];
        if (omE && omE.battles > 0) {
          ren.drawText(ctx, '本局 ' + omE.battles + '战' + (omE.sieges > 0 ? ('·' + omE.sieges + '城') : ''), cx + pSize / 2, pY + pSize + 52, '#9ae6b4', 10, 'center', false);
        }
      }

      ren.drawText(
        ctx,
        '麾下将领 ' + info.rosterCount + ' 名   ·   胜场 ' + info.battlesWon,
        W / 2, 396, '#5A8F7B', 15, 'center', true
      );
      ren.drawText(ctx, '自中平元年（184）起，至海内复安之日——百姓重归阡陌，人间烟火常在。', W / 2, 434, '#E6DEC8', 14, 'center', false);
      ren.drawText(ctx, '—  T H E   E N D  —', W / 2, 480, '#C8A252', 20, 'center', true);
      ren.drawText(ctx, '按 Enter / Z / 点击 返回标题画面   ·   X / ESC 上一页', W / 2, 524, '#A89F8D', 12, 'center', false);
    },

    renderDualDialogCompat: function (ctx, W, H, ren, opts) {
      if (ren && ren.drawDualDialog) {
        ren.drawDualDialog(ctx, opts);
        return;
      }
      // 兼容回退：克制的双立绘漆金对话幕布
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#090c1a');
      bgGrad.addColorStop(1, opts.faction === 'wu' ? '#241318' : (opts.faction === 'wei' ? '#101a30' : '#161b2a'));
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      if (opts.title) ren.drawText(ctx, opts.title, W / 2, 42, C.gold, 28, 'center', true);
      if (opts.subtitle) ren.drawText(ctx, opts.subtitle, W / 2, 82, '#cbd6f5', 14, 'center');
      var drawSide = function (pid, x, active) {
        if (!pid || !TSG.GENERALS || !TSG.GENERALS[pid]) return;
        ctx.save();
        if (!active) ctx.globalAlpha = 0.45;
        ren.drawBox(ctx, x, 138, 176, 176, active ? C.gold : '#525e84');
        var hd = (TSG.Assets && TSG.Assets.drawHDPortrait)
          ? TSG.Assets.drawHDPortrait(ctx, pid, x + 8, 146, 160, 160, { radius: 4 })
          : false;
        if (!hd && ren.drawPortrait) ren.drawPortrait(ctx, x + 12, 150, 152, TSG.GENERALS[pid]);
        ctx.restore();
      };
      drawSide(opts.leftId, 96, opts.activeSide !== 'right');
      drawSide(opts.rightId, W - 272, opts.activeSide === 'right');
      ren.drawBox(ctx, 44, H - 196, W - 88, 156, C.gold);
      if (opts.speaker) ren.drawText(ctx, '【' + opts.speaker + '】', 72, H - 174, C.gold, 17, 'left', true);
      ren.drawWrappedText(ctx, opts.text || '', 72, H - 134, W - 144, 28, C.text, 17, false);
      if (opts.hint) ren.drawText(ctx, opts.hint, W / 2, H - 64, C.dim, 12, 'center');
    },

    renderModernEgg: function (ctx, W, H, ren) {
      var egg = TSG.MODERN_GIFT_EGG;
      if (!egg) return;
      if (this.eggPhase === 'intro') {
        var intro = Array.isArray(egg.intro) ? egg.intro : [];
        var rawIl = intro[this.eggIdx] || intro[0] || { speaker: '', text: '', side: 'left' };
        var il = (typeof rawIl === 'string') ? { speaker: '旁白', text: rawIl, side: 'left' } : rawIl;
        this.renderDualDialogCompat(ctx, W, H, ren, {
          leftId: 'zhugeliang',
          rightId: 'jiangwei',
          activeSide: il.side || (il.speaker === '姜维' ? 'right' : 'left'),
          speaker: il.speaker || '',
          text: il.text || '',
          faction: 'shu',
          title: egg.title || '武侯的现代锦囊',
          subtitle: egg.subtitle || '通关后日谈 · 彩蛋',
          hint: 'Enter / 点击 继续   ·   X / ESC 直达锦囊 (' + (this.eggIdx + 1) + '/' + intro.length + ')',
          time: Date.now(),
        });
      } else if (this.eggPhase === 'choose') {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#0a0d1c');
        g.addColorStop(1, '#1a2138');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ren.drawBox(ctx, 76, 52, W - 152, H - 104, C.gold);
        ren.drawText(ctx, egg.title || '武侯的现代锦囊', W / 2, 86, C.gold, 30, 'center', true);
        ren.drawText(ctx, '若可携一物跨越千年赠予故人，你愿开启哪一只锦囊？', W / 2, 132, '#dce6ff', 15, 'center');
        var opts = Array.isArray(egg.options) ? egg.options : [];
        var selfE = this;
        opts.forEach(function (op, i) {
          var oy = 178 + i * 84;
          var sel = i === selfE.eggIdx;
          ctx.fillStyle = sel ? 'rgba(214, 178, 86, 0.16)' : 'rgba(14, 19, 38, 0.88)';
          ctx.fillRect(120, oy, W - 240, 70);
          ctx.strokeStyle = sel ? C.gold : '#525f88';
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(120.5, oy + 0.5, W - 241, 69);
          ren.drawText(ctx, (sel ? '▶ ' : '  ') + op.label, 148, oy + 14, sel ? C.gold : '#eef2ff', 18, 'left', sel);
          ren.drawText(ctx, op.desc || '', 176, oy + 42, '#cbd6f5', 13, 'left');
        });
        ren.drawText(ctx, '↑/↓ 选择   Enter / 点击 拆启锦囊   X / ESC 返回标题', W / 2, H - 84, C.dim, 13, 'center');
      } else if (this.eggPhase === 'dialog' && this.eggChoice) {
        var dLines = Array.isArray(this.eggChoice.lines) ? this.eggChoice.lines : [];
        var dl = dLines[this.eggIdx] || dLines[0] || { speaker: '', text: '', side: 'left' };
        this.renderDualDialogCompat(ctx, W, H, ren, {
          leftId: 'zhugeliang',
          rightId: 'jiangwei',
          activeSide: dl.side || (dl.speaker === '姜维' ? 'right' : 'left'),
          speaker: dl.speaker || '',
          text: dl.text || '',
          faction: 'shu',
          title: this.eggChoice.label || egg.title || '',
          subtitle: egg.title || '武侯的现代锦囊',
          hint: 'Enter / 点击 继续   ·   X / ESC 跳过至纪念卡 (' + (this.eggIdx + 1) + '/' + dLines.length + ')',
          time: Date.now(),
        });
      } else if (this.eggPhase === 'card' && this.eggChoice) {
        var cg = ctx.createLinearGradient(0, 0, 0, H);
        cg.addColorStop(0, '#090c1a');
        cg.addColorStop(0.55, '#171c30');
        cg.addColorStop(1, '#261e1a');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, W, H);
        ren.drawBox(ctx, 118, 96, W - 236, H - 192, C.gold);
        ren.drawText(ctx, '通关纪念 · ' + (egg.title || '武侯的现代锦囊'), W / 2, 136, '#c9a94e', 14, 'center', true);
        ren.drawText(ctx, this.eggChoice.cardTitle || this.eggChoice.label || '', W / 2, 192, C.gold, 32, 'center', true);
        ren.drawWrappedText(ctx, this.eggChoice.cardQuote || '', 176, 274, W - 352, 32, '#f4ebd0', 19, false);
        var btns = ['重选一件', '返回标题'];
        for (var bi = 0; bi < 2; bi++) {
          var bx = W / 2 - 188 + bi * 204;
          var by = 448;
          var bSel = bi === this.eggCardIdx;
          ctx.fillStyle = bSel ? 'rgba(214, 178, 86, 0.22)' : 'rgba(14, 19, 38, 0.9)';
          ctx.fillRect(bx, by, 172, 46);
          ctx.strokeStyle = bSel ? C.gold : '#5d698c';
          ctx.lineWidth = bSel ? 2 : 1;
          ctx.strokeRect(bx + 0.5, by + 0.5, 171, 45);
          ren.drawText(ctx, (bSel ? '▶ ' : '') + btns[bi], bx + 86, by + 13, bSel ? C.gold : '#dce6ff', 16, 'center', bSel);
        }
        ren.drawText(ctx, '←/→ 选择   Enter / 点击 确认', W / 2, H - 118, C.dim, 12, 'center');
      }
    },

    renderPrologueBrief: function (ctx, W, H, ren) {
      if(!TSG.PrologueCh0?.active){ctx.fillStyle='#0b0a09';ctx.fillRect(0,0,W,H);return;}
      var selfP = this;
      var ph = (TSG.PrologueCh0 && TSG.PrologueCh0.getCurrentPhase) ? TSG.PrologueCh0.getCurrentPhase() : null;
      var beat = (TSG.PrologueCh0 && TSG.PrologueCh0.getCurrentBeat) ? TSG.PrologueCh0.getCurrentBeat() : null;
      const reading=beat&&this.prologueLetters<beat.text?.length;
      if(reading)beat={...beat,text:beat.text.slice(0,this.prologueLetters)};
      var isDark = !!(ph && ph.darkScreen);
      const isUprising=ph?.id==='uprising_oath';

      ctx.save();
      ctx.fillStyle = '#0B0A09';
      ctx.fillRect(0, 0, W, H);
      if(!isDark && typeof Image!=='undefined'){
        if(!this.juluArt){this.juluArt=new Image();this.juluArt.src='assets/bg/julu.png';}
        const img=this.juluArt;
        const uprising=isUprising && TSG.Staging?.draw(ctx,ren,W,H,'cutscene_uprising',this.prologueShotTime||0,.18,false);
        if(!uprising && img.naturalWidth){
          const half=img.naturalHeight/2;
          ctx.drawImage(img,0,ph?.id==='uprising_oath'?half+4:0,img.naturalWidth,half-4,0,0,W,H);
        }
        if(uprising||img.naturalWidth){
          const fade=ctx.createLinearGradient(0,0,0,H);
          fade.addColorStop(0,'#0a0806eb');fade.addColorStop(.25,'#140a0738');
          fade.addColorStop(.57,'#150b0514');fade.addColorStop(1,'#0a0705f8');
          ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
        }
      }
      ren.drawGoldFrame(ctx,48,40,W-96,H-80);

      // 顶部章节标、阶段进度条与跳过按钮
      var phList = (TSG.PROLOGUE_CH0 && TSG.PROLOGUE_CH0.phases) || [];
      var curPhIdx = (TSG.PrologueCh0 && typeof TSG.PrologueCh0.phaseIdx === 'number') ? TSG.PrologueCh0.phaseIdx : 0;
      // 巨鹿起义的张角在左上方，题签移到天空留白处。
      ctx.save();
      if(isUprising){
        ctx.translate(310,0);
        ctx.fillStyle='#150e0bcc';ctx.fillRect(70,58,203,69);
      }
      ren.drawText(ctx, (TSG.PROLOGUE_CH0 && TSG.PROLOGUE_CH0.title) || '第 0 章 · 太平道起事', 84, 68, '#C8A252', 16, 'left', true);
      ren.drawText(ctx,ph?.label||'序幕',84,94,'#9EC9AB',15,'left',true);
      for (var piDot = 0; piDot < phList.length; piDot++) {
        var dotX = 84 + piDot * 44;
        var dotY = 116;
        ctx.fillStyle = piDot < curPhIdx ? '#5A8F7B' : (piDot === curPhIdx ? '#C8A252' : '#332C24');
        ctx.fillRect(dotX, dotY, 34, 4);
      }
      var bannerTxt = (beat && beat.banner) || (ph && ph.id === 'uprising_oath' ? '【苍天已死 · 黄天当立】冀州三十六方同日举事' : '');
      if (bannerTxt) {
        const ribbon=Math.min(W-148,Math.max(202,bannerTxt.length*16+36));
        ctx.fillStyle='#211509ce';
        ctx.fillRect(82,130,ribbon,32);
        ctx.fillStyle='#ca9848';ctx.fillRect(82,130,3,32);
        ren.drawText(ctx,bannerTxt,98,138,'#ffe3aa',14,'left',true,ribbon-25);
      }
      ctx.restore();
      if (this._prologueFlash && this._prologueFlash > 0) {
        ctx.fillStyle = 'rgba(242, 201, 107, ' + Math.min(0.45, this._prologueFlash) + ')';
        ctx.fillRect(0, 0, W, H);
        this._prologueFlash = Math.max(0, this._prologueFlash - 0.03);
      }
      var skX = W - 196, skY = 66, skW = 112, skH = 34;
      ctx.fillStyle = 'rgba(14, 13, 12, 0.90)';
      ctx.fillRect(skX, skY, skW, skH);
      ctx.strokeStyle = '#C8A252';
      ctx.lineWidth = 1;
      ctx.strokeRect(skX + 0.5, skY + 0.5, skW - 1, skH - 1);
      ren.drawText(ctx, this.skipPending?'确认跳过 [Esc]':'跳过序章 [Esc]', skX + skW / 2, skY + 9, '#E6DEC8', 13, 'center', false);
      if (TSG.UIHitbox) {
        TSG.UIHitbox.register('prologue_skip', skX, skY, skW, skH, function () {
          selfP.handleKey('cancel');
        });
      }

      if (isDark) {
        // 黑屏大势旁白模式
        ren.drawText(ctx, (TSG.PROLOGUE_CH0 && TSG.PROLOGUE_CH0.year) || '中平元年 · 184年春', W / 2, 180, '#C8A252', 26, 'center', true);
        var darkText = (beat && beat.text) || '';
        const whole=TSG.PrologueCh0.getCurrentBeat()?.text||'';
        const cited=['董卓','曹操','袁绍','孙坚','刘备','张飞'].filter(name=>whole.includes(name));
        if(whole.includes('大丈夫'))cited.push('张飞');
        cited.forEach((name,i)=>{
          const g=TSG.Assets.resolveSpeaker(name);
          if(g)TSG.Staging.portrait(ctx,ren,g,W/2-64+(i-(cited.length-1)/2)*158,232,128,whole,this.prologueShotTime);
        });
        const chunks=ren.wrapPlainText(ctx,whole,W-230,21,false);
        let left=darkText.length;
        for(const [i,part] of chunks.entries()){
          const width=part.length*21;
          ren.drawText(ctx,part.slice(0,Math.max(0,left)),Math.round((W-width)/2),(cited.length?401:271)+i*36,'#E6DEC8',21,'left',false);
          left-=part.length;
        }
      } else {
        // 三兄弟像素剪影/立绘展示（说话者上浮高亮+名牌）+ 底部对话框
        var castIds = (TSG.PROLOGUE_CH0 && TSG.PROLOGUE_CH0.partyIds) || ['zhangjiao', 'zhangbao', 'zhangliang'];
        var castTitles = { zhangjiao: '天公将军 · 张角', zhangbao: '地公将军 · 张宝', zhangliang: '人公将军 · 张梁' };
        for (var pi = 0; pi < castIds.length; pi++) {
          var cid = castIds[pi];
          var isSpeaking = !!(beat && beat.portraitId === cid);
          if(isUprising&&!isSpeaking)continue;
          var px = isUprising ? 96 : 96 + pi * 137;
          var py = isSpeaking ? 270 : 284;
          ctx.save();
          ctx.globalAlpha = (!beat || !beat.portraitId || isSpeaking) ? 1.0 : 0.75;
          if (ren.drawPortrait) {
            ren.drawPortrait(ctx, px, py, 112, (TSG.GENERALS && TSG.GENERALS[cid]) || { id: cid }, { breathAmp: isSpeaking ? 1.5 : 0 });
          }
          ctx.restore();
          ctx.strokeStyle = isSpeaking ? '#F2C96B' : '#574329';
          ctx.lineWidth = isSpeaking ? 2 : 1;
          ctx.strokeRect(px + 0.5, py + 0.5, 111, 111);
          ctx.fillStyle = isSpeaking ? 'rgba(200, 162, 82, 0.22)' : 'rgba(14, 13, 12, 0.78)';
          ctx.fillRect(px, py + 114, 112, 22);
          ren.drawText(ctx, castTitles[cid] || cid, px + 56, py + 118, isSpeaking ? '#F2C96B' : '#A89F8D', 12, 'center', isSpeaking);
        }
        // 底部对话框
        var bx = 78, by = H - 208, bw = W - 156, bh = 132;
        ctx.fillStyle = 'rgba(14, 13, 12, 0.92)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 2;
        ren.drawGoldFrame(ctx,bx,by,bw,bh);
        var spk = (beat && beat.speaker) || '旁白';
        ren.drawText(ctx, spk, bx + 22, by + 16, spk === '旁白' ? '#A89F8D' : '#C8A252', 16, 'left', true);
        var lineTxt = (beat && beat.text) || '';
        ren.drawWrappedText(ctx,lineTxt,bx+22,by+44,bw-44,26,'#F4EAD3',20,false);
      }

      ren.drawText(ctx, this.skipPending?'再按 Esc 跳过整段 · Enter 继续阅读':this._prologueCanRetry?'R 重新出战 · Enter 继续':'← 回看　·　Enter '+(reading?'补全':'下一句')+'　·　Esc 跳过整段', W / 2, H - 68, '#A89F8D', 13, 'center', false);
      ctx.restore();
    },

    renderBanterOverlay: function (ctx, W, H, ren) {
      var line = this.banterQueue[0];
      if(line?.text)line={...line,text:line.text.slice(0,this.banterLetters)};
      if (!line) return;
      ctx.save();
      if (this.banterOathTheme) {
        // 1226-Debug Item 5 · 桃园结义过场演出（暮春桃林落英 + 三兄弟并列立绘）
        var og = ctx.createLinearGradient(0, 0, 0, H);
        og.addColorStop(0, 'rgba(32, 14, 18, 0.88)');
        og.addColorStop(0.55, 'rgba(54, 22, 26, 0.86)');
        og.addColorStop(1, 'rgba(18, 12, 10, 0.94)');
        ctx.fillStyle = og;
        ctx.fillRect(0, 0, W, H);
        var nowO = Date.now();
        for (var pi = 0; pi < 22; pi++) {
          var ppx = ((pi * 97 + Math.floor(nowO / 28)) % (W + 40)) - 20;
          var ppy = ((pi * 67 + Math.floor(nowO / 22)) % (H - 160));
          ctx.fillStyle = pi % 2 === 0 ? 'rgba(244, 168, 180, 0.65)' : 'rgba(232, 194, 200, 0.42)';
          ctx.fillRect(ppx, ppy, 5, 3);
        }
        ren.drawText(ctx, '桃 园 结 义 · 誓 共 患 难', W / 2, 74, '#C8A252', 26, 'center', true);
        var oathIds = ['liubei', 'guanyu', 'zhangfei'];
        for (var oi = 0; oi < oathIds.length; oi++) {
          var ox = Math.floor(W / 2 - 220 + oi * 164);
          var oy = 148;
          if (ren.drawPortrait) {
            ren.drawPortrait(ctx, ox, oy, 112, { id: oathIds[oi] }, { breathAmp: 0 });
          }
          var gNm = (TSG.GENERALS && TSG.GENERALS[oathIds[oi]]) ? TSG.GENERALS[oathIds[oi]].name : oathIds[oi];
          ren.drawText(ctx, gNm, ox + 56, oy + 124, '#E6DEC8', 15, 'center', true);
        }
      } else {
        if (line.storyBg) TSG.Staging.draw(ctx,ren,W,H,line.storyBg,this.banterShotTime,.18);
        ctx.fillStyle = 'rgba(4, 6, 16, 0.35)';
        ctx.fillRect(0, H - 178, W, 178);
      }

      var spKey = line.portraitId || line.speaker;
      var isNarrator = (!line.speaker || line.speaker === '旁白' || line.speaker === '系统');
      var spGen = (!isNarrator && TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(spKey) : null;
      if (!isNarrator && !spGen && line.speaker && TSG.GENERALS) {
        if (TSG.GENERALS[line.speaker]) spGen = TSG.GENERALS[line.speaker];
        else {
          var gKeys = Object.keys(TSG.GENERALS);
          for (var i = 0; i < gKeys.length; i++) {
            if (TSG.GENERALS[gKeys[i]].name === line.speaker) { spGen = TSG.GENERALS[gKeys[i]]; break; }
          }
        }
      }
      if (!isNarrator && !spGen) {
        var spName = String(line.speaker || '');
        var spArch = (TSG.PortraitVariants && TSG.PortraitVariants.resolveArchetypeForUnit)
          ? TSG.PortraitVariants.resolveArchetypeForUnit({ name: spName })
          : 'arch_commoner';
        var spFac = /曹军|魏/.test(spName) ? 'wei' : (/黄巾/.test(spName) ? 'yellow' : (/巴蜀|成都|汉中|诸葛尚|黄崇|关中/.test(spName) ? 'shu' : 'qun'));
        var spSeed = (TSG.PortraitVariants && TSG.PortraitVariants.computeHash)
          ? (TSG.PortraitVariants.computeHash('ev_' + spName, 0) % 9973) + 1
          : (spName.length * 37 + 11);
        spGen = { id: 'ev_' + spName, name: spName, faction: spFac, archetype: spArch, variantSeed: spSeed, _useVariant: true };
      }
      ren.dialogueFrame(ctx,20,H-160,W-40,142,line.speaker,spGen?102:0);
      var textX = 44;
      var maxW = W - textX - 44;
      if (spGen && ren.drawPortrait) {
        TSG.Staging.portrait(ctx,ren,spGen,38,H-140,102,this.banterQueue[0].text,this.banterTime);
        textX = 156;
        maxW = W - textX - 44;
      }
      // 1226-Debug Item 30 · 隐藏出戏的「剧情事件/ACT_x」右上角标，直接进入对话
      ren.drawWrappedText(ctx,line.text,textX,H-128,maxW,25,C.text,17,false);
      // 轻量「跳过本段」胶囊按钮（防多周目连点疲劳）
      if (this.banterQueue?.length) {
        var bSkW = 112, bSkH = 42, bSkX = W - 142, bSkY = H - 210;
        ctx.fillStyle = 'rgba(20, 16, 12, 0.78)';
        ctx.fillRect(bSkX, bSkY, bSkW, bSkH);
        ctx.strokeStyle = '#8C6D32';
        ctx.strokeRect(bSkX + 0.5, bSkY + 0.5, bSkW - 1, bSkH - 1);
        ren.drawText(ctx, '跳过本段 ⏭', bSkX + bSkW / 2, bSkY + 12, '#E6DEC8', 15, 'center', false);
        if (TSG.UIHitbox) {
          var selfBnt = this;
          TSG.UIHitbox.register('banter_skip_all', bSkX, bSkY, bSkW, bSkH, function () {
            selfBnt.advanceBanterOverlay(true);
          });
        }
      }
      ren.pageArrow(ctx,W-52,H-48);
      ctx.restore();
    },

    renderSettingsOverlay: function (ctx, W, H, ren) {
      ctx.save();
      ctx.fillStyle = 'rgba(4, 6, 14, 0.72)';
      ctx.fillRect(0, 0, W, H);
      var boxX = 164, boxY = 56, boxW = W - 328, boxH = 528;
      ren.drawBox(ctx, boxX, boxY, boxW, boxH, C.gold);
      ren.drawGoldFrame(ctx,boxX,boxY,boxW,boxH);
      ren.drawText(ctx, '系 统 设 置', W / 2, boxY + 18, C.gold, 24, 'center', true);

      var s = TSG.SETTINGS || { bgmVol: 0.7, sfxVol: 0.8, sfxMuted: false, audioMode: 'hd', battleSpeed: 1, difficulty: 'normal', commandMode: 'manual' };
      var diffMeta = (TSG.DIFFICULTIES && TSG.DIFFICULTIES[s.difficulty || 'normal']) || { name: '普通', desc: '' };
      var bgmPct = Math.round(((TSG.Audio && TSG.Audio.getBGMVolume) ? TSG.Audio.getBGMVolume() : (typeof s.bgmVol === 'number' ? s.bgmVol : 0.7)) * 100);
      var sfxPct = (TSG.Audio && TSG.Audio.sfxMuted) ? 0 : Math.round(((TSG.Audio && TSG.Audio.getSFXVolume) ? TSG.Audio.getSFXVolume() : (typeof s.sfxVol === 'number' ? s.sfxVol : 0.8)) * 100);
      var aMode = (TSG.Audio && TSG.Audio.getAudioMode) ? TSG.Audio.getAudioMode() : (s.audioMode || 'hd');
      var aModeLabel = aMode === 'synth' ? '复古合成 (8-bit)' : '高清原声 (HD)';
      var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);

      var rows = [
        { label: '游戏难度', value: '◀  ' + diffMeta.name + '  ▶', desc: diffMeta.desc || '' },
        { label: '战斗指令', value: s.commandMode === 'squad' ? '全军快捷' : '逐将下令', desc: '逐将可分别攻击/防御/计策/道具' },
        { label: '战斗速度', value: (TSG.CONFIG.BATTLE_SPEED || 1) + 'x', desc: '快捷键 V' },
        { label: 'BGM 音量', value: '◀  ' + bgmPct + '%  ▶', desc: '点击音量条定位，或用左右键调节 10%' },
        { label: '音效音量', value: '◀  ' + sfxPct + '%  ▶', desc: '点击音量条定位，0% 即静音' },
        { label: '音源模式', value: '◀  ' + aModeLabel + '  ▶', desc: '缺失高清音轨时自动静默回退复古合成器' },
        { label: '全屏模式', value: isFs ? '退出全屏' : '进入全屏', desc: '切换浏览器全屏显示' },
        { label: '导出存档', value: 'JSON 备份', desc: '下载 tsg_saves_backup.json' },
        { label: '导入存档', value: '读取备份文件', desc: '覆盖并恢复存档栏位与设置' },
        { label: '返回游戏', value: '', desc: '' },
      ];

      var startY = boxY + 60;
      var rowH = 42;
      var selfSet = this;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var ry = startY + i * rowH;
        var sel = i === this.settingsIdx;
        if (TSG.UIHitbox) {
          (function (rowIdx) {
            TSG.UIHitbox.register('settings_row_' + rowIdx, boxX + 20, ry, boxW - 40, rowH - 6, function () {
              selfSet.settingsIdx = rowIdx;
              selfSet.adjustSetting(rowIdx, 1);
            }, function () {
              selfSet.settingsIdx = rowIdx;
            });
          })(i);
        }
        ctx.fillStyle='#28221a';ctx.fillRect(boxX+20,ry,boxW-40,rowH-6);
        ctx.fillStyle=sel?'#b83b2a':'#675335';ctx.fillRect(boxX+20,ry,4,rowH-6);
        if (sel) {
          ctx.fillStyle = 'rgba(200, 162, 82, 0.16)';
          ctx.fillRect(boxX + 20, ry, boxW - 40, rowH - 6);
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 1;
          ctx.strokeRect(boxX + 20.5, ry + 0.5, boxW - 41, rowH - 7);
        }
        ren.drawText(ctx, (sel ? '▶ ' : '  ') + r.label, boxX + 34, ry + 8, sel ? C.gold : C.text, 15, 'left', sel);
        if(i===3||i===4){
          const level=i===3?bgmPct:sfxPct;
          for(let bar=0;bar<10;bar++){
            ctx.fillStyle=bar*10<level?(sel?'#92dcbb':'#c8a252'):'#524634';
            ctx.fillRect(boxX+216+bar*17,ry+12,14,10);
          }
        }
        if (r.value) {
          ren.drawText(ctx,r.value,boxX+boxW-38,ry+8,sel?'#99e2be':'#e6dec8',14,'right',sel);
        }
      }

      var cur = rows[this.settingsIdx];
      ren.drawText(ctx, (cur && cur.desc) ? cur.desc : '↑↓ 选择   ←→ / Enter 调整   O/F2/Esc 关闭', W / 2, boxY + boxH - 32, C.dim, 12, 'center');
      ctx.restore();
    },

    renderChronicleOverlay: function (ctx, W, H, ren) {
      if (TSG.ChronicleUI && TSG.ChronicleUI.render) {
        TSG.ChronicleUI.render(ctx, W, H, ren, this.state);
        return;
      }
      if (!TSG.Chronicle) return;
      var ch = TSG.Chronicle.ensure(this.state);
      var ep = TSG.Chronicle.getEpithet(this.state);
      ctx.save();
      ctx.fillStyle = 'rgba(4, 6, 14, 0.78)';
      ctx.fillRect(0, 0, W, H);
      var bx = 104, by = 62, bw = W - 208, bh = 516;
      ren.drawBox(ctx, bx, by, bw, bh, '#c9a94e');
      ren.drawText(ctx, '季 汉 本 纪 · 史 官 竹 简', W / 2, by + 18, '#ffd85a', 24, 'center', true);
      ren.drawText(ctx, '军报存卷', W / 2, by + 54, '#e6cf9c', 15, 'center', true);
      ren.drawText(ctx, ep.desc, W / 2, by + 79, '#b8b09a', 13, 'center');

      ctx.strokeStyle = 'rgba(201, 169, 78, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx + 32, by + 106);
      ctx.lineTo(bx + bw - 32, by + 106);
      ctx.stroke();

      var list = ch.entries || [];
      if (list.length === 0) {
        ren.drawText(ctx, '竹简未落墨——攻克重镇后，史官将执笔呈简候裁。', W / 2, by + 230, '#a8a08c', 16, 'center');
      } else {
        var recent = list.slice(-4);
        var ey = by + 120;
        for (var i = recent.length - 1; i >= 0; i--) {
          var e = recent[i];
          var isPend = (ch.pendingIdx === (list.length - recent.length + i));
          ctx.fillStyle = isPend ? 'rgba(214, 178, 86, 0.12)' : 'rgba(255, 248, 224, 0.04)';
          ctx.fillRect(bx + 30, ey, bw - 60, 74);
          var badge = isPend ? '［待批］' : (e.verdict === 'spin' ? '［润色］' : '［直书］');
          var badgeCol = isPend ? '#ffd85a' : (e.verdict === 'spin' ? '#f59e0b' : '#7dffab');
          ren.drawText(ctx, badge + ' ' + e.title, bx + 42, ey + 7, badgeCol, 14, 'left', true);
          var bodyText = e.verdict === 'spin' ? e.spinText : e.honestText;
          ren.drawWrappedText(ctx, bodyText, bx + 42, ey + 28, bw - 88, 19, '#f0e8d4', 13, false);
          if (e.verdict === 'spin' && e.barbText) {
            ren.drawText(ctx, e.barbText, bx + 42, ey + 51, '#c49b57', 12, 'left', false);
          }
          ey += 81;
        }
      }

      if (ch.pendingIdx >= 0) {
        var vby = by + bh - 78;
        var vbw = Math.floor((bw - 104) / 2);
        var vOpts = [
          { label: '直书不讳', sub: '不隐得失 · 青史留名' },
          { label: '润色捷报', sub: '鼓舞人心 · 史留微言' },
        ];
        for (var vi = 0; vi < 2; vi++) {
          var vbx = bx + 42 + vi * (vbw + 20);
          var sel = vi === this.chronicleIdx;
          ctx.fillStyle = sel ? 'rgba(214, 178, 86, 0.24)' : 'rgba(18, 22, 34, 0.9)';
          ctx.fillRect(vbx, vby, vbw, 44);
          ctx.strokeStyle = sel ? '#ffd85a' : '#6c6858';
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(vbx + 0.5, vby + 0.5, vbw - 1, 43);
          ren.drawText(ctx, (sel ? '▶ ' : '') + vOpts[vi].label, vbx + vbw / 2, vby + 8, sel ? '#ffd85a' : '#e6e0d0', 14, 'center', sel);
          ren.drawText(ctx, vOpts[vi].sub, vbx + vbw / 2, vby + 26, '#a9a290', 12, 'center', false);
        }
        ren.drawText(ctx, '←/→ 选择   Enter / 点击 落笔   H / Esc 收卷', W / 2, by + bh - 26, '#a9a290', 12, 'center');
      } else {
        ren.drawText(ctx, '按 H / Esc 或点击卷外收起史册', W / 2, by + bh - 34, '#a9a290', 13, 'center');
      }
      ctx.restore();
    },
  };

  window.addEventListener('DOMContentLoaded', function () {
    TSG.Game.init();
  });
})();
