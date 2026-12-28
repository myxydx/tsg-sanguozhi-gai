(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;

  TSG.DungeonScene = {
    TORCH_RADIUS: 3.75,
    WALL_TORCH_RADIUS: 2.4,
    state: null,
    dungeon: null,
    runMap: null,
    _wallTorches: null,
    _wallTorchKey: '',
    usedNodes: {},
    openedRunChests: {},
    perkChoices: [],
    perkIdx: 0,
    steleLore: '',
    floor: 1,
    maxFloors: 3,
    floorChoiceIdx: 0,
    isRepeatRun: false,
    bossDefeatedThisRun: false,
    px: 2,
    py: 15,
    fromX: 2,
    fromY: 15,
    toX: 2,
    toY: 15,
    dir: 'up',
    stepFrame: 0,
    moving: false,
    _exploredSet: null,
    _exploredFloorKey: '',
    moveProgress: 0,
    moveDuration: 0.16,
    camPxX: 0,
    camPxY: 0,
    stepsSinceBattle: 0,
    switchOn: false,
    trail: [],
    mode: 'explore', // explore, dialog, perkPick, floorChoice
    dialogQueue: [],
    afterDialog: null,

    pickLore: function (category, fallback) {
      var lore = TSG.CAVE_LORE && TSG.CAVE_LORE[category];
      if (Array.isArray(lore) && lore.length > 0) {
        return lore[Math.floor(Math.random() * lore.length)];
      }
      return fallback || '';
    },

    getBGMKey: function () {
      var id = this.dungeon ? this.dungeon.id : '';
      if (id === 'chibi_waterway') return 'chibi';
      if (id === 'jiange_pass' || id === 'wuzhang_altar') return 'northExp';
      return 'dungeon';
    },

    enter: function (gameState, dungeon) {
      this.state = gameState;
      this.dungeon = dungeon;
      this.gateFlash = null;
      this.floor = 1;
      // 1226-Debug Item 12 · 移除山洞 Roguelike 要素（固定单层布局，保留战争迷雾与宝箱持久化）
      this.maxFloors = 1;
      this.floorChoiceIdx = 0;
      this.px = dungeon.spawn.x;
      this.py = dungeon.spawn.y;
      this.fromX = this.px;
      this.fromY = this.py;
      this.toX = this.px;
      this.toY = this.py;
      this.moving = false;
      this.moveProgress = 0;
      this.stepsSinceBattle = 0;
      this.usedNodes = {};
      this.openedRunChests = {};
      this.perkChoices = [];
      this.perkIdx = 0;
      this.steleLore = '';
      this.bossDefeatedThisRun = false;
      this.isRepeatRun = !!(gameState.clearedDungeons && gameState.clearedDungeons[dungeon.id]);
      this.switchOn = false;
      this.syncDungeonFog();
      this.revealTorchAround(this.px, this.py, 3.5);
      this.runMap = dungeon.map.slice();
      this.snapCamera();
      this.trail = [];
      for (var i = 1; i <= 4; i++) {
        this.trail.push({ x: this.px, y: this.py, prevX: this.px, prevY: this.py, dir: 'up' });
      }
      this.mode = 'explore';
      if (TSG.Audio) TSG.Audio.playBGM(this.getBGMKey());
      if (this.isRepeatRun) {
        this.playDialog([{ speaker: '地宫探索', text: '此窟此前已通。可继续查看地形或搜寻尚未开启的宝箱。' }]);
      } else if (dungeon.introDialog && dungeon.introDialog.length) {
        this.playDialog(dungeon.introDialog.slice());
      }
    },

    descendNextFloor: function () {
      // 1226-Debug Item 12 · 已移除多层肉鸽递进，保留空实现避免旧调用报错
      return false;
    },

    onBossCleared: function (result) {
      var dg = this.dungeon;
      this.bossDefeatedThisRun = true;
      this.mode = 'explore';
      if (TSG.Audio) TSG.Audio.playBGM(this.getBGMKey());

      if (!(this.state.clearedDungeons && this.state.clearedDungeons[dg.id])) {
        this.state.clearedDungeons = this.state.clearedDungeons || {};
        this.state.clearedDungeons[dg.id] = true;
        var firstGold = 240 + (dg.recLv || 2) * 30;
        TSG.changeGold(this.state, firstGold, '探险');
        if (TSG.checkAchievements) TSG.checkAchievements(this.state);
        this.playDialog(dg.clearDialog || [{ speaker: '系统', text: '迷宫守卫已被击破！获得黄金 ' + firstGold + '。' }]);
      } else {
        this.playDialog([{ speaker: '地宫探索', text: '守卫已击退，可继续搜寻尚未开启的宝箱或经出口返回大地图。' }]);
      }
    },

    clearRunState: function () {
      // 仅清理本窟节点与弹窗状态，绝不清空 state.caveEffects（祝福与诅咒需带出山洞）
      this.usedNodes = {};
      this.perkChoices = [];
      this.steleLore = '';
    },

    playDialog: function (lines, afterFn) {
      if (!lines || !lines.length) { if (afterFn) afterFn(); return; }
      this.dialogQueue = lines.slice();
      this.afterDialog = afterFn || null;
      this.mode = 'dialog';
    },

    getFloorFogKey: function () {
      var did = (this.dungeon && this.dungeon.id) || 'cave';
      return did + '_' + (this.floor || 1);
    },

    syncDungeonFog: function () {
      var fk = this.getFloorFogKey();
      this._exploredFloorKey = fk;
      var map = {};
      if (this.state) {
        if (!this.state.exploredDungeon || typeof this.state.exploredDungeon !== 'object' || Array.isArray(this.state.exploredDungeon)) {
          this.state.exploredDungeon = {};
        }
        var arr = this.state.exploredDungeon[fk];
        if (!Array.isArray(arr)) {
          arr = [];
          this.state.exploredDungeon[fk] = arr;
        }
        for (var i = 0; i < arr.length; i++) {
          if (typeof arr[i] === 'string' && arr[i]) map[arr[i]] = true;
        }
      }
      this._exploredSet = map;
    },

    revealTorchAround: function (cx, cy, radius) {
      if (!this.state || !this.dungeon) return;
      var fk = this.getFloorFogKey();
      if (!this._exploredSet || this._exploredFloorKey !== fk) this.syncDungeonFog();
      var r = (typeof radius === 'number' && radius > 0) ? radius : 3.5;
      var r2 = r * r;
      var m = this.runMap || this.dungeon.map;
      if (!m || !m.length) return;
      var rows = m.length, cols = m[0].length;
      var minX = Math.max(0, Math.floor(cx - r));
      var maxX = Math.min(cols - 1, Math.ceil(cx + r));
      var minY = Math.max(0, Math.floor(cy - r));
      var maxY = Math.min(rows - 1, Math.ceil(cy + r));
      var arr = this.state.exploredDungeon[fk];
      for (var ty = minY; ty <= maxY; ty++) {
        var dy = ty - cy;
        for (var tx = minX; tx <= maxX; tx++) {
          var dx = tx - cx;
          if (dx * dx + dy * dy > r2) continue;
          var tk = tx + ',' + ty;
          if (!this._exploredSet[tk]) {
            this._exploredSet[tk] = true;
            arr.push(tk);
          }
        }
      }
    },

    isDungeonTileExplored: function (x, y) {
      var fk = this.getFloorFogKey();
      if (!this._exploredSet || this._exploredFloorKey !== fk) this.syncDungeonFog();
      return !!this._exploredSet[x + ',' + y];
    },

    getTile: function (x, y) {
      var m = this.runMap || this.dungeon.map;
      if (y < 0 || y >= m.length || x < 0 || x >= m[0].length) return ' ';
      return m[y][x];
    },

    isWalkable: function (ch) {
      if (ch === '#' || ch === ' ') return false;
      if (ch === 'L' && !this.switchOn) return false;
      return true;
    },

    getTargetCam: function () {
      var W = TSG.CONFIG.WIDTH, H = TSG.CONFIG.HEIGHT;
      var m = this.runMap || (this.dungeon && this.dungeon.map) || [];
      if (!m.length) return { x: 0, y: 0 };
      var mapPxW = m[0].length * T;
      var mapPxH = m.length * T;
      var t = this.moving ? Math.min(1, this.moveProgress) : 0;
      var pwx = (this.moving ? this.fromX + (this.toX - this.fromX) * t : this.px) * T + T / 2;
      var pwy = (this.moving ? this.fromY + (this.toY - this.fromY) * t : this.py) * T + T / 2;
      var tx = mapPxW <= W ? -Math.floor((W - mapPxW) / 2) : Math.max(0, Math.min(mapPxW - W, pwx - W / 2));
      var ty = mapPxH <= H ? -Math.floor((H - mapPxH) / 2) : Math.max(0, Math.min(mapPxH - H, pwy - H / 2));
      return { x: tx, y: ty };
    },

    snapCamera: function () {
      var tc = this.getTargetCam();
      this.camPxX = tc.x;
      this.camPxY = tc.y;
    },

    openPerkStele: function (nodeKey) {
      var allPerks = (TSG.ROGUE_PERKS || []).slice();
      var held = {};
      var activeCaveNow = TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || []);
      activeCaveNow.forEach(function (e) {
        if (e && e.id) held[e.id] = true;
      });
      var shuffle = function (arr) {
        for (var i = arr.length - 1; i > 0; i--) {
          var r = Math.floor(Math.random() * (i + 1));
          var tmp = arr[i]; arr[i] = arr[r]; arr[r] = tmp;
        }
        return arr;
      };
      // 优先抽取尚未持有的风险收益秘策
      var unheld = shuffle(allPerks.filter(function (p) { return !held[p.id]; }));
      var already = shuffle(allPerks.filter(function (p) { return !!held[p.id]; }));
      var pool = unheld.concat(already);
      this.usedNodes[nodeKey] = true;
      if (pool.length === 0) {
        TSG.changeGold(this.state, 200, '探险');
        this.playDialog([{ speaker: '秘策碑', text: '石碑灵气已尽，获赠黄金 200！' }]);
        return;
      }
      this.perkChoices = pool.slice(0, Math.min(3, pool.length));
      var activeForDebuff = TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || []);
      var hasDebuff = activeForDebuff.some(function (e) {
        if (!e || e.battlesLeft <= 0) return false;
        var def = TSG.ROGUE_EFFECTS && TSG.ROGUE_EFFECTS[e.id];
        return def && def.kind === 'debuff';
      });
      if (hasDebuff) {
        this.perkChoices.push({
          id: '__transmute__',
          name: '炼化诅咒',
          gain: '净化全部诅咒 + 获随机祝福',
          cost: '消耗 150 黄金',
          color: '#e8a0ff',
          isTransmute: true,
        });
      }
      this.perkIdx = 0;
      this.steleLore = this.pickLore('stele', '');
      this.mode = 'perkPick';
      if (TSG.Audio) TSG.Audio.playSFX('magic');
    },

    triggerMystery: function (nodeKey) {
      this.usedNodes[nodeKey] = true;
      var self = this;
      var roll = Math.random();
      if (roll < 0.25) {
        // 地下灵泉：回兵 + 回满 SP + 净化全部诅咒（保留祝福）
        this.state.party.forEach(function (g) {
          if (g.soldiers > 0) g.soldiers = Math.min(g.maxSoldiers, g.soldiers + Math.floor(g.maxSoldiers * 0.5));
          else g.soldiers = Math.floor(g.maxSoldiers * 0.3);
        });
        var st = this.state.party.find(function (g) { return g.id === self.state.strategistId; }) || this.state.party[0];
        this.state.sp = TSG.getMaxSP(st, this.state);
        var cleansed = TSG.cleanseCaveDebuffs ? TSG.cleanseCaveDebuffs(this.state) : 0;
        if (TSG.Audio) TSG.Audio.playSFX(cleansed > 0 ? 'purify' : 'heal');
        var cMsg = cleansed > 0 ? (' 同时净化了 ' + cleansed + ' 道地宫诅咒（保留秘策祝福）！') : '';
        var spLore = this.pickLore('spring', '');
        this.playDialog([{ speaker: '奇遇·地下灵泉', text: (spLore ? (spLore + ' ') : '') + '清泉甘冽！全军恢复 50% 兵力（阵亡者复苏 30%），策略点回满！' + cMsg }]);
      } else if (roll < 0.55) {
        // 暗影陷阱 / 诅咒古匣（约 30% 概率）：给少量黄金或丹药 + 附加随机地宫诅咒
        var debuffs = TSG.ROGUE_DEBUFFS || [];
        var pickedDebuff = debuffs.length > 0 ? debuffs[Math.floor(Math.random() * debuffs.length)] : null;
        var rewardTxt = '';
        if (Math.random() < 0.5) {
          var gGain = 80 + (this.dungeon.recLv || 2) * 18 + (this.floor - 1) * 45;
          TSG.changeGold(this.state, gGain, '探险');
          rewardTxt = '黄金 ' + gGain;
        } else {
          var itemId = Math.random() < 0.5 ? 'chixindan' : 'zhifudan';
          this.state.items[itemId] = (this.state.items[itemId] || 0) + 1;
          rewardTxt = '「' + TSG.ITEMS[itemId].name + '」×1';
        }
        var curseTxt = '';
        if (pickedDebuff && TSG.addCaveEffect) {
          TSG.addCaveEffect(this.state, pickedDebuff.id);
          curseTxt = ' 不料触发暗影机关，全军中了【' + pickedDebuff.name + '】（' + pickedDebuff.desc + '，持续 ' + pickedDebuff.battles + ' 战，可去地下灵泉或宿屋净化）！';
        }
        if (TSG.Audio) TSG.Audio.playSFX('curse');
        var cbLore = this.pickLore('curseBox', '');
        this.playDialog([{ speaker: '奇遇·诅咒古匣', text: (cbLore ? (cbLore + ' ') : '') + '开启暗影古匣，获得 ' + rewardTxt + '！' + curseTxt }]);
      } else if (roll < 0.80) {
        // 云游行商赠礼/交易
        var mLore = this.pickLore('merchant', '');
        var mPre = mLore ? (mLore + ' ') : '';
        if (this.state.gold >= 90) {
          TSG.changeGold(this.state, -90, '探险');
          this.state.items.chixindan = (this.state.items.chixindan || 0) + 2;
          this.state.items.zhifudan = (this.state.items.zhifudan || 0) + 1;
          if (TSG.Audio) TSG.Audio.playSFX('buy');
          this.playDialog([{ speaker: '奇遇·洞中行商', text: mPre + '以 90 金从行商处换得「赤心丹」×2 与「智复丹」×1，物超所值！' }]);
        } else {
          this.state.items.chixindan = (this.state.items.chixindan || 0) + 1;
          if (TSG.Audio) TSG.Audio.playSFX('heal');
          this.playDialog([{ speaker: '奇遇·洞中行商', text: mPre + '行商见主公囊中羞涩，慨然相赠「赤心丹」×1！' }]);
        }
      } else {
        // 伏兵奇袭（高收益小战）
        var aLore = this.pickLore('ambush', '黑暗中杀出一队精锐斥候！击退可获额外历练与黄金！');
        this.playDialog([{ speaker: '奇遇·暗影伏兵', text: aLore }], function () {
          var pool = self.dungeon.encounterPool[Math.floor(Math.random() * self.dungeon.encounterPool.length)];
          var lvBoost = 2 * ((self.floor || 1) - 1);
          var avgLv = Math.min(TSG.CONFIG.MAX_LEVEL || 50, Math.max(self.dungeon.lvRange[0], Math.min(self.dungeon.lvRange[1] + 2, self.state.party[0].lv)) + lvBoost);
          var enemies = pool.map(function (id) { return TSG.createGeneral(id, avgLv); });
          TSG.Game.startBattle(enemies, {
            isSiege: false,
            dungeonId: self.dungeon.id,
            bgType: 'cave',
            sceneSource: 'dungeon',
            returnScene: 'dungeon',
            dungeonFloor: self.floor || 1,
            roguePerks: ['exp35', 'gold40'],
            introText: '奇遇伏兵战！',
          });
        });
      }
    },

    tryMove: function (dx, dy, dirName) {
      if (this.mode !== 'explore' || this.moving) return false;
      this.dir = dirName;
      var nx = this.px + dx;
      var ny = this.py + dy;
      var ch = this.getTile(nx, ny);
      if (!this.isWalkable(ch)) {
        if (ch === 'L' && !this.switchOn) {
          this.playDialog([{ speaker: '提示', text: '铁闸门紧紧锁着！先找到迷宫里的石板机关 [S] 才能开启。' }]);
        }
        return false;
      }
      var newTrail = [{ x: this.px, y: this.py, prevX: this.trail[0] ? this.trail[0].x : this.px, prevY: this.trail[0] ? this.trail[0].y : this.py, dir: dirName }];
      for (var i = 0; i < 3; i++) {
        var cur = this.trail[i], nxt = this.trail[i + 1];
        if (cur) newTrail.push({ x: cur.x, y: cur.y, prevX: nxt ? nxt.x : cur.x, prevY: nxt ? nxt.y : cur.y, dir: cur.dir || dirName });
      }
      this.trail = newTrail;
      this.fromX = this.px; this.fromY = this.py;
      this.toX = nx; this.toY = ny;
      this.moving = true;
      this.moveProgress = 0;
      this.stepFrame++;
      if (TSG.Audio) TSG.Audio.playSFX('step');
      return true;
    },

    getWallTorches: function () {
      var m = this.runMap || (this.dungeon && this.dungeon.map) || [];
      var fk = this.getFloorFogKey();
      if (this._wallTorches && this._wallTorchKey === fk) return this._wallTorches;
      var list = [];
      for (var y = 0; y < m.length; y++) {
        var row = m[y];
        for (var x = 0; x < row.length; x++) {
          if (row[x] === 'F') list.push({ x: x, y: y });
        }
      }
      this._wallTorches = list;
      this._wallTorchKey = fk;
      return list;
    },

    // Task 10.4 · 确定性分阶像素火把光照（杜绝移动闪烁与亚像素缝隙）
    computeTileLight: function (x, y, playerX, playerY, wallTorches) {
      var dPlayer = Math.hypot(x - playerX, y - playerY);
      var effDist = dPlayer;
      var warmGlow = dPlayer <= 2.4 ? 1 : 0;
      if (Array.isArray(wallTorches) && wallTorches.length > 0) {
        var maxR = this.WALL_TORCH_RADIUS || 2.4;
        for (var i = 0; i < wallTorches.length; i++) {
          var wt = wallTorches[i];
          // 仅在玩家附近或已探索壁火周围提供局部暖光
          if (Math.hypot(wt.x - playerX, wt.y - playerY) > 6.5) continue;
          var dw = Math.hypot(x - wt.x, y - wt.y);
          if (dw <= maxR) {
            var mapped = dw * ((this.TORCH_RADIUS || 3.75) / maxR);
            if (mapped < effDist) effDist = mapped;
            if (dw <= 1.5) warmGlow = 1;
          }
        }
      }
      if (effDist <= 1.8) return { level: 4, darknessAlpha: 0, isLit: true, warmGlow: warmGlow };
      if (effDist <= 2.7) return { level: 3, darknessAlpha: 0.14, isLit: true, warmGlow: warmGlow };
      if (effDist <= 3.5) return { level: 2, darknessAlpha: 0.34, isLit: true, warmGlow: 0 };
      if (effDist <= (this.TORCH_RADIUS || 3.75) + 0.45) return { level: 1, darknessAlpha: 0.54, isLit: true, warmGlow: 0 };
      return { level: 0, darknessAlpha: 0.70, isLit: false, warmGlow: 0 };
    },

    openChestAt: function (tx, ty) {
      var ch = this.getTile(tx, ty);
      if (ch !== 'T') return false;
      var key = tx + ',' + ty;
      var chest = this.dungeon && this.dungeon.chests && this.dungeon.chests[key];
      if (!chest) return false;
      this.state.openedDungeonChests = this.state.openedDungeonChests || {};
      if (!this.state.openedDungeonChests[chest.id]) {
        this.state.openedDungeonChests[chest.id] = true;
        this.openedRunChests[key] = true;
        this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 };
        this.state.stats.treasuresFound = (this.state.stats.treasuresFound || 0) + 1;
        var got = [];
        if (chest.gold) { TSG.changeGold(this.state, chest.gold, '探险'); got.push('黄金 ' + chest.gold); }
        if (chest.itemId && TSG.ITEMS[chest.itemId]) {
          this.state.gearBag = this.state.gearBag || [];
          this.state.gearBag.push({ id: chest.itemId, plus: 0 });
          got.push('「' + TSG.ITEMS[chest.itemId].name + '」（已存入军械库）');
        }
        if (TSG.Audio) TSG.Audio.playSFX('treasure');
        if (TSG.checkAchievements) TSG.checkAchievements(this.state);
        this.playDialog([{ speaker: '开启宝箱', text: '发现【' + chest.name + '】！获得：' + got.join('、') + '！' }]);
        return true;
      }
      return false;
    },

    interact: function () {
      if (this.mode !== 'explore') return false;
      var dx = this.dir === 'left' ? -1 : (this.dir === 'right' ? 1 : 0);
      var dy = this.dir === 'up' ? -1 : (this.dir === 'down' ? 1 : 0);
      var targets = [[this.px, this.py], [this.px + dx, this.py + dy]];
      for (var i = 0; i < targets.length; i++) {
        var tx = targets[i][0], ty = targets[i][1];
        var ch = this.getTile(tx, ty);
        var key = tx + ',' + ty;
        if (ch === 'T' && this.openChestAt(tx, ty)) return true;
        if (ch === 'S' && !this.switchOn) {
          this.switchOn = true;
          if (TSG.Journey) TSG.Journey.switchHint(this);
          if (TSG.Audio) TSG.Audio.playSFX('forge');
          this.playDialog([{ speaker: '机关', text: '咔嚓——！远处的铁闸门缓缓升起了！现在可以前往祭坛深处。' }]);
          return true;
        }
        if (ch === 'L' && !this.switchOn) {
          var gateHint = (this.dungeon && this.dungeon.id === 'jiange_pass')
            ? '铁闸门紧锁！退回南侧岔口向东行至哨台，踩下石板机关 [S] 即可开启。'
            : '铁闸门紧紧锁着！先找到迷宫里的石板机关 [S] 才能开启。';
          this.playDialog([{ speaker: '提示', text: gateHint }]);
          return true;
        }
        if (ch === 'E' && i === 0) {
          this.clearRunState();
          if (TSG.Audio) TSG.Audio.playSFX('enterTown');
          TSG.Game.exitDungeon();
          return true;
        }
      }
      return false;
    },

    finishStep: function () {
      this.px = this.toX; this.py = this.toY;
      this.fromX = this.px; this.fromY = this.py;
      this.moving = false;
      this.stepsSinceBattle++;
      this.revealTorchAround(this.px, this.py, this.TORCH_RADIUS || 3.75);
      var ch = this.getTile(this.px, this.py);
      var key = this.px + ',' + this.py;

      // 出口返回大地图（祝福与诅咒带出山洞，不清空 state.caveEffects）
      if (ch === 'E') {
        this.clearRunState();
        if (TSG.Audio) TSG.Audio.playSFX('enterTown');
        TSG.Game.exitDungeon();
        return;
      }

      // 踩机关开启铁闸门
      if (ch === 'S' && !this.switchOn) {
        this.switchOn = true;
        if (TSG.Journey) TSG.Journey.switchHint(this);
        if (TSG.Audio) TSG.Audio.playSFX('forge');
        this.playDialog([{ speaker: '机关', text: '咔嚓——！远处的铁闸门缓缓升起了！现在可以前往祭坛深处。' }]);
        return;
      }

      // 宝箱（首通给核心装备；重探给补给金丹）
      if (ch === 'T' && this.openChestAt(this.px, this.py)) {
        return;
      }

      // 祭坛精英 Boss（首通削弱主城+军略点；可深入 2~3 层递增挑战）
      if (ch === 'B' && !this.bossDefeatedThisRun) {
        var self = this;
        var curFloor = this.floor || 1;
        var dlg = (this.isRepeatRun || curFloor > 1)
          ? [{ speaker: '地宫守卫', text: curFloor > 1 ? ('竟能踏入第 ' + curFloor + ' 层深渊？接招吧！') : '又来挑战本窟守军了吗？且看尔等本事！' }]
          : (this.dungeon.bossDialog || [{ speaker: '守坛敌将', text: '擅闯禁地者，受死！' }]);
        this.playDialog(dlg, function () {
          var avgLv = Math.round(self.state.party.reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, self.state.party.length));
          var lvBoost = 2 * (curFloor - 1);
          var foes = self.dungeon.boss.map(function (e) {
            var baseLv = self.isRepeatRun ? Math.min(self.dungeon.recLv + 5, Math.max(e.lv, avgLv)) : e.lv;
            var lv = Math.min(TSG.CONFIG.MAX_LEVEL || 50, baseLv + lvBoost);
            return TSG.createGeneral(e.id, lv);
          });
          TSG.Game.startBattle(foes, {
            isSiege: true,
            dungeonId: self.dungeon.id,
            bgType: 'cave',
            sceneSource: 'dungeon',
            dungeonFloor: curFloor,
            isRepeatDelve: self.isRepeatRun,
            introText: '【' + self.dungeon.name + ' · 第' + curFloor + '层】' + (self.isRepeatRun || curFloor > 1 ? '深层精英战！' : '祭坛精英战！'),
          });
        });
        return;
      }

      // 迷宫随机遇敌（自动读取 state.caveEffects）
      if (this.stepsSinceBattle >= 9 && Math.random() < 0.14) {
        this.stepsSinceBattle = 0;
        var pool = this.dungeon.encounterPool[Math.floor(Math.random() * this.dungeon.encounterPool.length)];
        var minLv = this.dungeon.lvRange[0], maxLv = this.dungeon.lvRange[1];
        var avg = Math.round(this.state.party.reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, this.state.party.length));
        var floorBoost = 2 * ((this.floor || 1) - 1);
        var enemies = pool.map(function (id) {
          var baseLv = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
          var lv = TSG.DungeonScene.isRepeatRun ? Math.min(maxLv + 4, Math.max(baseLv, avg - 1)) : baseLv;
          return TSG.createGeneral(id, Math.min(TSG.CONFIG.MAX_LEVEL || 50, lv + floorBoost));
        });
        TSG.Game.startBattle(enemies, {
          isSiege: false,
          dungeonId: this.dungeon.id,
          bgType: 'cave',
          sceneSource: 'dungeon',
          dungeonFloor: this.floor || 1,
          returnScene: 'dungeon',
          introText: '在' + this.dungeon.name + '（第' + (this.floor || 1) + '层）阴影中遭遇伏兵！',
        });
      }
    },

    update: function (dt, heldKeys) {
      var tc = this.getTargetCam();
      var camLerp = 1 - Math.exp(-7.5 * dt);
      this.camPxX += (tc.x - this.camPxX) * camLerp;
      this.camPxY += (tc.y - this.camPxY) * camLerp;
      if (this.mode !== 'explore') return;
      if (this.moving) {
        this.moveProgress += dt / this.moveDuration;
        if (this.moveProgress >= 1) {
          var ov = this.moveProgress - 1;
          this.moveProgress = 0;
          this.finishStep();
          if (this.mode === 'explore') {
            var started = false;
            if (heldKeys.up) started = this.tryMove(0, -1, 'up');
            else if (heldKeys.down) started = this.tryMove(0, 1, 'down');
            else if (heldKeys.left) started = this.tryMove(-1, 0, 'left');
            else if (heldKeys.right) started = this.tryMove(1, 0, 'right');
            if (started) this.moveProgress = Math.min(0.35, ov);
          }
        }
        return;
      }
      if (heldKeys.up) this.tryMove(0, -1, 'up');
      else if (heldKeys.down) this.tryMove(0, 1, 'down');
      else if (heldKeys.left) this.tryMove(-1, 0, 'left');
      else if (heldKeys.right) this.tryMove(1, 0, 'right');
    },

    handleKey: function (action) {
      if (this.mode === 'floorChoice' || this.mode === 'perkPick') {
        this.mode = 'explore';
        return;
      }
      if (this.mode === 'dialog') {
        if (action === 'confirm' || action === 'cancel') {
          TSG.Audio.playSFX('cursor');
          if(TSG.Camp)TSG.Camp.read();
          this.dialogQueue.shift();
          if (this.dialogQueue.length === 0) {
            var cb = this.afterDialog; this.afterDialog = null;
            this.mode = 'explore';
            if (cb) cb();
          }
        }
        return;
      }
      if (this.mode === 'exitConfirm') {
        if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
          this.exitIdx = ((this.exitIdx || 0) + 1) % 2;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          this.mode = 'explore';
          TSG.Audio.playSFX('cancel');
        } else if (action === 'confirm') {
          if ((this.exitIdx || 0) === 1) {
            this.clearRunState();
            TSG.Game.exitDungeon();
          } else {
            this.mode = 'explore';
            TSG.Audio.playSFX('cancel');
          }
        }
        return;
      }
      if (action === 'confirm') {
        this.interact();
      } else if (action === 'cancel') {
        this.exitIdx = 0;
        this.mode = 'exitConfirm';
        if (TSG.Audio) TSG.Audio.playSFX('cursor');
      }
    },

    render: function (ctx) {
      var W = TSG.CONFIG.WIDTH, H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var time = Date.now();
      var map = this.runMap || this.dungeon.map;
      var rows = map.length, cols = map[0].length;
      var camX = Math.round(this.camPxX);
      var camY = Math.round(this.camPxY);
      var offX = -camX;
      var offY = -camY;
      var startCol = Math.max(0, Math.floor(camX / T) - 1);
      var endCol = Math.min(cols - 1, Math.ceil((camX + W) / T) + 1);
      var startRow = Math.max(0, Math.floor(camY / T) - 1);
      var endRow = Math.min(rows - 1, Math.ceil((camY + H) / T) + 1);

      ctx.fillStyle = '#0A090B';
      ctx.fillRect(0, 0, W, H);
      var biome = (this.dungeon && this.dungeon.biome) || 'cave';
      var useBiomeTiles = !!(ren && ren.drawDungeonTile);
      var t = this.moving ? Math.min(1, this.moveProgress) : 0;
      var curPx = this.moving ? (this.fromX + (this.toX - this.fromX) * t) : this.px;
      var curPy = this.moving ? (this.fromY + (this.toY - this.fromY) * t) : this.py;
      // 整数格点驱动光照遮罩，避免移动中边缘格子明暗闪烁
      var wallTorches = this.getWallTorches();
      var lightPx = this.px;
      var lightPy = this.py;
      const still=this.state.journey?.still;
      var torchFlick = still?0:Math.floor(time / 240) % 2;
      // 光照仅绘在已点亮的格子中，探索和记忆判定沿用 computeTileLight。
      const lights=[];
      function glow(x,y,r,reach){
        if(!ctx.createRadialGradient)return;
        const cx=offX+(x+.5)*T,cy=offY+(y+.5)*T;
        const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r*T);
        g.addColorStop(0,'rgba(255,188,87,.20)');
        g.addColorStop(.52,'rgba(236,148,50,.06)');
        g.addColorStop(1,'rgba(14,13,12,0)');
        // 每个光源共享一张连续渐变，跨砖缝保持一致。明暗判定仍按整数格。
        const fog=ctx.createRadialGradient(cx,cy,0,cx,cy,reach*T);
        for(const [stop,a] of [[0,0],[.36,0],[.56,.14],[.75,.34],[.9,.54],[1,.7]]){
          fog.addColorStop(stop,'rgba(10,9,12,'+a+')');
        }
        lights.push({x,y,r,g,reach,fog});
      }
      glow(curPx,curPy,4.2,(this.TORCH_RADIUS||3.75)+.9);
      for(const torch of wallTorches){
        if(Math.hypot(torch.x-lightPx,torch.y-lightPy)>6.5)continue;
        glow(torch.x,torch.y,2.4+(still?0:.08*Math.sin(time/260)),(this.WALL_TORCH_RADIUS||2.4)+.55);
      }

      for (var y = startRow; y <= endRow; y++) {
        for (var x = startCol; x <= endCol; x++) {
          var ch = map[y][x];
          if (ch === ' ') continue;
          var sx = Math.round(offX + x * T), sy = Math.round(offY + y * T);
          var key = x + ',' + y;
          var dist = Math.hypot(x - lightPx, y - lightPy);
          var light = this.computeTileLight(x, y, lightPx, lightPy, wallTorches);
          var isLit = light.isLit;
          var isMem = !isLit && this.isDungeonTileExplored(x, y);

          // 三态视野 1：未探索区域 -> 纯墨黑迷雾
          if (!isLit && !isMem) {
            ctx.fillStyle = '#0A090B';
            ctx.fillRect(sx, sy, T, T);
            continue;
          }

          if (useBiomeTiles) {
            var tileCh = ch;
            if (ch === 'L') tileCh = this.switchOn ? '.' : 'D';
            else if (ch === 'F' || ch === 'T') tileCh = '.';
            else if (ch === 'R' && (this.usedNodes[key] || !isLit)) tileCh = '.';
            else if (ch === 'M' && (this.usedNodes[key] || !isLit)) tileCh = '.';
            else if (ch === 'B' && (this.bossDefeatedThisRun || !isLit)) tileCh = '.';
            ren.drawDungeonTile(ctx, biome, tileCh, sx, sy, T, time);
            if (ch === 'E') {
              ren.drawText(ctx, '出', sx + 16, sy + 9, '#E6DEC8', 12, 'center', true);
            } else if (ch === 'S') {
              if (this.switchOn) {
                ctx.fillStyle = 'rgba(90, 143, 123, 0.72)';
                ctx.fillRect(sx + 6, sy + 6, T - 12, T - 12);
              }
              ren.drawText(ctx, this.switchOn ? '开' : '机', sx + 16, sy + 9, '#10121c', 12, 'center', true);
            } else if (isLit && ch === 'R' && !this.usedNodes[key]) {
              ren.drawText(ctx, '策', sx + 16, sy + 9, '#fff', 12, 'center', true);
            } else if (isLit && ch === 'M' && !this.usedNodes[key]) {
              ren.drawText(ctx, '奇', sx + 16, sy + 9, '#fff', 12, 'center', true);
            } else if (isLit && ch === 'F') {
              ctx.fillStyle = '#5e3c1e';
              ctx.fillRect(sx + 13, sy + 16, 6, 12);
              ctx.fillStyle = torchFlick ? '#C8A252' : '#E6C270';
              ctx.fillRect(sx + 11, sy + 7, 10, 10);
              ctx.fillStyle = '#E6DEC8';
              ctx.fillRect(sx + 14, sy + 9, 4, 6);
            } else if (isLit && ch === 'T') {
              var chObjB = this.dungeon.chests && this.dungeon.chests[key];
              var permOpenB = chObjB && this.state.openedDungeonChests && this.state.openedDungeonChests[chObjB.id];
              var openedB = !!permOpenB;
              ren.drawTreasure(ctx, sx, sy, { hidden: false }, openedB, time, dist);
              if(!openedB&&dist<=3&&(still||time%1200<180)){
                ctx.fillStyle = '#C8A252';
                ctx.fillRect(sx + 15, sy + 3, 2, 5);
                ctx.fillRect(sx + 13, sy + 5, 6, 1);
              }
            } else if (isLit && ch === 'B' && !this.bossDefeatedThisRun) {
              ctx.fillStyle = this.isRepeatRun ? 'rgba(200, 162, 82, 0.22)' : 'rgba(184, 59, 42, 0.26)';
              ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
              var bGenB = TSG.GENERALS[this.dungeon.boss[0].id];
              if (bGenB) ren.drawPlayerSprite(ctx, sx, sy, 'down', Math.floor(time / 400) % 2, bGenB.color, bGenB, false, { roleKind:'sentry' });
            }
          } else if (ch === '#') {
            ctx.fillStyle = '#2d2a36';
            ctx.fillRect(sx, sy, T, T);
            ctx.fillStyle = '#474254';
            ctx.fillRect(sx + 2, sy + 2, T - 4, 12);
            ctx.fillRect(sx + 2, sy + 18, 13, 12);
            ctx.fillRect(sx + 17, sy + 18, 13, 12);
          } else {
            ctx.fillStyle = (x + y) % 2 === 0 ? '#1b1822' : '#201c28';
            ctx.fillRect(sx, sy, T, T);
            if (ch === 'E') {
              ctx.fillStyle = '#5A8F7B';
              ctx.fillRect(sx + 4, sy + 6, T - 8, T - 12);
              ren.drawText(ctx, '出', sx + 16, sy + 9, '#fff', 12, 'center', true);
            } else if (ch === 'S') {
              ctx.fillStyle = this.switchOn ? '#5A8F7B' : '#C8A252';
              ctx.fillRect(sx + 7, sy + 7, T - 14, T - 14);
              ren.drawText(ctx, this.switchOn ? '开' : '机', sx + 16, sy + 9, '#10121c', 12, 'center', true);
            } else if (isLit && ch === 'R' && !this.usedNodes[key]) {
              var pulseR = Math.floor(time / 220) % 2;
              ctx.fillStyle = pulseR ? '#246c9e' : '#3296d8';
              ctx.fillRect(sx + 6, sy + 4, T - 12, T - 8);
              ctx.fillStyle = '#c8f2ff';
              ctx.fillRect(sx + 8, sy + 6, T - 16, 4);
              ren.drawText(ctx, '策', sx + 16, sy + 10, '#fff', 12, 'center', true);
            } else if (isLit && ch === 'M' && !this.usedNodes[key]) {
              var pulseM = Math.floor(time / 260) % 2;
              ctx.fillStyle = pulseM ? '#b56e18' : '#e09a24';
              ctx.fillRect(sx + 6, sy + 6, T - 12, T - 12);
              ren.drawText(ctx, '奇', sx + 16, sy + 9, '#fff', 12, 'center', true);
            } else if (ch === 'L') {
              if (!this.switchOn) {
                ctx.fillStyle = '#5c6070';
                ctx.fillRect(sx, sy, T, T);
                ctx.fillStyle = '#24262e';
                for (var bx = 4; bx < T; bx += 8) ctx.fillRect(sx + bx, sy, 3, T);
              }
            } else if (isLit && ch === 'F') {
              ctx.fillStyle = '#5e3c1e';
              ctx.fillRect(sx + 13, sy + 16, 6, 12);
              ctx.fillStyle = torchFlick ? '#C8A252' : '#E6C270';
              ctx.fillRect(sx + 11, sy + 7, 10, 10);
              ctx.fillStyle = '#E6DEC8';
              ctx.fillRect(sx + 14, sy + 9, 4, 6);
            } else if (isLit && ch === 'T') {
              var chObj = this.dungeon.chests && this.dungeon.chests[key];
              var permOpen = chObj && this.state.openedDungeonChests && this.state.openedDungeonChests[chObj.id];
              var opened=!!permOpen;
              ren.drawTreasure(ctx, sx, sy, { hidden: false }, opened, time, dist);
            } else if (isLit && ch === 'B' && !this.bossDefeatedThisRun) {
              ctx.fillStyle = this.isRepeatRun ? 'rgba(200, 162, 82, 0.28)' : 'rgba(184, 59, 42, 0.30)';
              ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
              var bGen = TSG.GENERALS[this.dungeon.boss[0].id];
              if (bGen) ren.drawPlayerSprite(ctx, sx, sy, 'down', Math.floor(time / 400) % 2, bGen.color, bGen, false, { roleKind:'sentry' });
            }
          }

          if(ch==='#'){
            const seam=(x*7+y*13)%14;
            ctx.fillStyle='#eddab126';ctx.fillRect(sx+3+seam,sy+3,11,2);
            ctx.fillStyle='#0d0b0a55';ctx.fillRect(sx+5+seam,sy+5,2,6);
            ctx.fillRect(sx+2,sy+T-4,T-4,2);
          }
          if(TSG.Journey)TSG.Journey.wall(this,ctx,ch,x,y,sx,sy);
          let nearest=null,distance=Infinity;
          if(isLit)for(const source of lights){
            const d=((x-source.x)**2+(y-source.y)**2)/source.reach**2;
            if(d<distance){nearest=source;distance=d}
            if(Math.abs(x-source.x)>source.r+1||Math.abs(y-source.y)>source.r+1)continue;
            ctx.fillStyle=source.g;ctx.fillRect(sx,sy,T,T);
          }
          if(nearest||light.darknessAlpha>0){
            ctx.fillStyle=nearest?.fog||'rgba(10,9,12,'+light.darknessAlpha+')';
            ctx.fillRect(sx,sy,T,T);
          }
        }
      }

      // 排队行军绘制（位于火把明亮区内）
      var lwx = curPx * T;
      var lwy = curPy * T;
      for (var pi = this.state.party.length - 1; pi >= 1; pi--) {
        var fol = this.state.party[pi];
        var tp = this.trail[pi - 1];
        if (!tp) continue;
        var fx = Math.round(offX + (this.moving ? tp.prevX + (tp.x - tp.prevX) * t : tp.x) * T);
        var fy = Math.round(offY + (this.moving ? tp.prevY + (tp.y - tp.prevY) * t : tp.y) * T);
        ren.drawPlayerSprite(ctx, fx, fy, tp.dir || this.dir, this.stepFrame + pi, fol.color, fol, this.moving, { progress: t, trail: tp });
      }
      var lead = this.state.party[0];
      ren.drawPlayerSprite(ctx, Math.round(offX + lwx), Math.round(offY + lwy), this.dir, this.stepFrame, '#3fb950', lead, this.moving, { progress: t });

      if (ren && ren.drawDungeonAtmosphere) {
        ren.drawDungeonAtmosphere(ctx, biome, W, H, time);
      }

      // 顶部栏（1226-Debug Item 12 · 移除肉鸽层数与词条提示，保留固定地宫与迷雾）
      ren.drawBox(ctx, 12, 8, W - 24, 38);
      ren.drawText(ctx, this.dungeon.name + '  Lv.' + (this.dungeon.recLv || 1), 28, 18, C.gold, 14, 'left', true);
      ren.drawText(ctx, '机关:' + (this.switchOn ? '已开' : '未开') + '   [X]出洞', W - 28, 18, '#E6DEC8', 13, 'right');

      if (this.mode === 'exitConfirm') {
        ren.drawBox(ctx, Math.floor(W / 2 - 150), Math.floor(H / 2 - 72), 300, 144, C.gold);
        ren.drawGoldFrame(ctx,W/2-150,H/2-72,300,144);
        ren.drawText(ctx, '离开地宫？', W / 2, Math.floor(H / 2 - 50), C.gold, 18, 'center', true);
        ren.drawText(ctx, '离开将重置本窟机关进度', W / 2, Math.floor(H / 2 - 22), C.dim, 12, 'center');
        if (TSG.Journey) ren.drawText(ctx,TSG.Journey.boxes(this),W/2,H/2-4,C.text,12,'center');
        var exOpts = ['继续探索', '确认离开'];
        for (var ei = 0; ei < 2; ei++) {
          var exSel = (this.exitIdx || 0) === ei;
          ctx.fillStyle=exSel?'#684021':'#242019';
          ctx.fillRect(W/2-122+ei*128,H/2+14,116,33);
          ctx.strokeStyle=exSel?'#d9b35e':'#655133';
          ctx.strokeRect(W/2-121.5+ei*128,H/2+14.5,115,32);
          ren.drawText(ctx, (exSel ? '▶ ' : '  ') + exOpts[ei], W / 2 - 64 + ei * 128, Math.floor(H / 2 + 22), exSel ? C.gold : C.text, 15, 'center', exSel);
        }
      }

      if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        var sg = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(line.speaker) : null;
        if (!sg && TSG.GENERALS) {
          var gKeys = Object.keys(TSG.GENERALS);
          for (var gi = 0; gi < gKeys.length; gi++) if (TSG.GENERALS[gKeys[gi]].name === line.speaker) { sg = TSG.GENERALS[gKeys[gi]]; break; }
        }
        ren.dialogueFrame(ctx,20,H-150,W-40,130,line.speaker,sg?88:0);
        var tx = 44, mw = W - 108;
        if (sg && ren.drawPortrait) { ren.drawPortrait(ctx, 38, H - 130, 88, sg); tx = 146; mw = W - 208; }
        ren.drawWrappedText(ctx,line.text,tx,H-120,mw,24,C.text,16,false);
        ren.pageArrow(ctx,W-52,H-46);
      }
    },
  };
})();
