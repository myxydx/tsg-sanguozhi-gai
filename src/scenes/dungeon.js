(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;

  TSG.DungeonScene = {
    TORCH_RADIUS: 6,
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
      this.maxFloors = TSG.DUNGEON_MAX_FLOORS;
      this.switches = {};
      this.runMap = TSG.caveFloor(dungeon,1).map;
      this.floorChests = dungeon.chests;
      this.floorChoiceIdx = 0;
      this.px = dungeon.spawn.x;
      this.py = dungeon.spawn.y;
      this.fromX = this.px;
      this.fromY = this.py;
      this.toX = this.px;
      this.toY = this.py;
      this.moving = false;
      this.moveProgress = 0;
      this.moveDuration = (TSG.getWalkStepDuration && gameState) ? TSG.getWalkStepDuration(gameState, 'town') : 0.145;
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
      this.revealTorchAround(this.px, this.py, 6);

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

    changeFloor: function (n) {
      const back = n < this.floor;
      this.switches[this.floor] = this.switchOn;
      this.gateFlash = null;
      const data = TSG.caveFloor(this.dungeon,n);
      this.floor = n;
      this.runMap = data.map;
      this.floorChests = data.chests;
      this.switchOn = !!this.switches[n];
      this.openedRunChests = {};
      const y = back ? data.map.findIndex(r=>r.includes('D')) : data.spawn.y;
      this.px = this.fromX = this.toX = back ? data.map[y].indexOf('D') : data.spawn.x;
      this.py = this.fromY = this.toY = y;
      this.trail = Array.from({length:4},()=>({x:this.px,y,prevX:this.px,prevY:y,dir:'up'}));
      this.syncDungeonFog();
      this.revealTorchAround(this.px,y,5);
      this.snapCamera();
      const depth = this.state.caveDepth ||= {};
      const id = this.dungeon.id;
      if (n > (depth[id] || 1) && !this.state.clearedDungeons?.[id]) {
        depth[id] = n;
        const town = TSG.TOWNS[this.dungeon.linkedTown];
        const attr = {str:'武力',int:'智力',spd:'速度'}[this.dungeon.penalty];
        this.playDialog([{speaker:n===2?'截断粮道':this.dungeon.sabotage,
          text:town.name+'守军初始兵力降低'+(n===2?'10%。':'20%，敌方主将'+attr+'降低10%。')+'击败最深处的守将，初始兵力降幅提升至25%。'}]);
      }
    },

    descendNextFloor: function () {
      if (this.floor < this.maxFloors) this.changeFloor(this.floor+1);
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
        if (TSG.Save && TSG.Save.save) TSG.Save.save('auto', this.state);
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
      this.dialogQueue = (TSG.Director && TSG.Director.prepareLines)
        ? TSG.Director.prepareLines(lines, this.state)
        : lines.slice();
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
            if (arr.length < rows * cols) arr.push(tk);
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

    getEncounterDangerRatio: function () {
      return Math.max(0, Math.min(1, (this.stepsSinceBattle || 0) / 14));
    },

    openPerkStele: function (nodeKey) {
      this.usedNodes[nodeKey] = true;
      TSG.changeGold(this.state, 160, '探险');
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
      this.playDialog([{ speaker: '古碑记事', text: '石碑镌刻着前人行军札记，旁侧遗落军资 160 金。' }]);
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
        if (this.state.gold >= 90 && ((this.state.items && this.state.items.chixindan) || 0) < 10) {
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
          var baseTeamLvD = TSG.getTeamLevel ? TSG.getTeamLevel(self.state) : (self.state.party[0]?.lv || 4);
          var avgLv = Math.min(TSG.CONFIG.MAX_LEVEL || 50, Math.max(self.dungeon.lvRange[0], Math.min(self.dungeon.lvRange[1] + 2, baseTeamLvD)) + lvBoost);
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
          var moveGateHint = (this.dungeon && this.dungeon.id === 'jiange_pass')
            ? '铁闸门紧锁！退回南侧岔口向东行至哨台，踩下刻有「机」字的石板 即可开启。'
            : '铁闸门紧紧锁着！先找到迷宫里的刻有「机」字的石板 才能开启。';
          this.playDialog([{ speaker: '提示', text: moveGateHint }]);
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
      var chest = this.dungeon && this.floorChests && this.floorChests[key];
      if(chest && TSG.ITEMS[chest.itemId]?.type==='book' && !(this.state.chapterIdx>=5))
        chest={...chest,itemId:'tiedoumou'};
      if (!chest) return false;
      this.state.openedDungeonChests = this.state.openedDungeonChests || {};
      if (!this.state.openedDungeonChests[chest.id]) {
        this.state.openedDungeonChests[chest.id] = true;
        this.openedRunChests[key] = true;
        this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 };
        this.state.stats.treasuresFound = (this.state.stats.treasuresFound || 0) + 1;
        var got = [];
        if (!this.state.chapterIdx) chest={...chest,gold:Math.floor((chest.gold||0)*.35)};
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
          this.revealTorchAround(this.px, this.py, 7.0);
          if (this.state && Array.isArray(this.state.party)) {
            this.state.party.forEach(function (g) {
              if (g && g.soldiers > 0) {
                g.soldiers = Math.min(g.maxSoldiers, g.soldiers + Math.ceil(g.maxSoldiers * 0.15));
              }
            });
          }
          if (TSG.Journey) TSG.Journey.switchHint(this);
          if (TSG.Audio) TSG.Audio.playSFX('forge');
          this.playDialog([{ speaker: '石闸火盆', text: '咔嚓——！石闸应声而开，壁上火盆次第燃亮！暗渠退水、雾气尽散，全军休整恢复 15% 兵力，可直赴祭坛深处。' }]);
          return true;
        }
        if (ch === 'L' && !this.switchOn) {
          var gateHint = (this.dungeon && this.dungeon.id === 'jiange_pass')
            ? '铁闸门紧锁！退回南侧岔口向东行至哨台，踩下刻有「机」字的石板 即可开启。'
            : '铁闸门紧紧锁着！先找到迷宫里的刻有「机」字的石板 才能开启。';
          this.playDialog([{ speaker: '提示', text: gateHint }]);
          return true;
        }
        if (ch === 'E' && i === 0) {
          if (this.floor > 1) {
            this.changeFloor(this.floor - 1);
            return true;
          }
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
      if (ch === 'D') return this.descendNextFloor();
      if (ch === 'E') {
        if (this.floor > 1) return this.changeFloor(this.floor-1);
        this.clearRunState();
        if (TSG.Audio) TSG.Audio.playSFX('enterTown');
        TSG.Game.exitDungeon();
        return;
      }

      // #5 · 踩机关开启石闸/点亮火盆（退水启门 + 驱散周边迷雾 + 全军整备恢复 15% 兵力）
      if (ch === 'S' && !this.switchOn) {
        this.switchOn = true;
        this.revealTorchAround(this.px, this.py, 7.0);
        if (this.state && Array.isArray(this.state.party)) {
          this.state.party.forEach(function (g) {
            if (g && g.soldiers > 0) {
              g.soldiers = Math.min(g.maxSoldiers, g.soldiers + Math.ceil(g.maxSoldiers * 0.15));
            }
          });
        }
        if (TSG.Journey) TSG.Journey.switchHint(this);
        if (TSG.Audio) TSG.Audio.playSFX('forge');
        this.playDialog([{ speaker: '石闸火盆', text: '咔嚓——！石闸应声而开，壁上火盆次第燃亮！暗渠退水、雾气尽散，全军休整恢复 15% 兵力，可直赴祭坛深处。' }]);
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
        var dlg = this.isRepeatRun
          ? [{ speaker: '地宫守卫', text: curFloor > 1 ? ('竟能踏入第 ' + curFloor + ' 层深渊？接招吧！') : '又来挑战本窟守军了吗？且看尔等本事！' }]
          : (this.dungeon.bossDialog || [{ speaker: '守坛敌将', text: '擅闯禁地者，受死！' }]);
        this.playDialog(dlg, function () {
          var avgLv = Math.round(self.state.party.reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, self.state.party.length));
          var lvBoost = curFloor - 1;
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
      if (this.stepsSinceBattle >= 14 && Math.random() < 0.065) {
        this.stepsSinceBattle = 0;
        var pool = this.dungeon.encounterPool[Math.floor(Math.random() * this.dungeon.encounterPool.length)];
        var minLv = this.dungeon.lvRange[0], maxLv = this.dungeon.lvRange[1];
        var avg = Math.round(this.state.party.reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, this.state.party.length));
        var floorBoost = 2 * ((this.floor || 1) - 1);
        const count=1+Math.floor(Math.random()*Math.min(4,2+(this.floor||1)));
        var enemies = Array.from({length:count},function (_,i) {
          var id=pool[i%pool.length];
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

    menuChoices(){
      if(this.mode==='medicine')return this.medicines().map(i=>i.name+' ×'+this.state.items[i.id]).concat('返回');
      if(this.mode==='patient')return this.state.party.map(g=>g.name+'   '+g.soldiers+' / '+g.maxSoldiers).concat('返回');
      return ['继续探索','编队与军师','装备换装','使用药品','全军恢复  ·  4 策','离开山洞'];
    },
    medicines(){
      return Object.values(TSG.ITEMS).filter(i=>i.effect==='heal' && this.state.items?.[i.id]>0);
    },
    openMenu(mode='menu',idx=0){
      this.mode=mode;this.menuIdx=idx;this.menuNotice='';
      TSG.Audio?.playSFX('cursor');
    },
    handleMenu(action){
      const len=this.menuChoices().length;
      if(['up','down','left','right'].includes(action)){
        const step=action==='up'||action==='left'?-1:1;
        this.menuIdx=(this.menuIdx+step+len)%len;this.menuNotice='';
        TSG.Audio?.playSFX('cursor');return;
      }
      const i=this.menuIdx,s=this.state;
      if(action==='cancel'||(action==='confirm'&&this.mode!=='menu'&&i===len-1)){
        if(this.mode==='patient')return this.openMenu('medicine');
        if(this.mode==='medicine')return this.openMenu('menu',3);
        return this.openMenu('explore');
      }
      if(action!=='confirm')return;
      if(this.mode==='medicine'){
        this.medicine=this.medicines()[i];return this.openMenu('patient');
      }
      if(this.mode==='patient'){
        const g=s.party[i],item=this.medicine;
        if(!g.soldiers||g.soldiers>=g.maxSoldiers){this.menuNotice='请选择受伤且仍能出战的武将';return;}
        if(!s.items[item.id])return this.openMenu('medicine');
        const amount=Math.min(item.power,g.maxSoldiers-g.soldiers);
        g.soldiers+=amount;s.items[item.id]--;
        this.openMenu('menu',3);this.menuNotice=g.name+'恢复 '+amount+' 兵力';TSG.Audio?.playSFX('heal');return;
      }
      if(i===0)return this.openMenu('explore');
      if(i===1)return TSG.Camp?.arrange();
      if(i===2){this.equipUI={focus:'gen',genIdx:0,slotIdx:0,bagIdx:0};this.mode='equip';return;}
      if(i===3){if(!this.medicines().length){this.menuNotice='无补兵药。招魂丹在战斗中使用，也可回宿屋。';return;}return this.openMenu('medicine');}
      if(i===4){
        if(s.sp<4){this.menuNotice='策力不足';return;}
        const wounded=s.party.filter(g=>g.soldiers>0&&g.soldiers<g.maxSoldiers);
        if(!wounded.length){this.menuNotice='可出战将士兵力已满';return;}
        s.sp-=4;for(const g of wounded)g.soldiers=Math.min(g.maxSoldiers,g.soldiers+450);
        this.menuNotice='已施赤心计，每队最多恢复 450 兵力';TSG.Audio?.playSFX('heal');return;
      }
      this.exitIdx=0;this.mode='exitConfirm';
    },
    handleKey: function (action) {
      if(this.mode==='equip')return TSG.FieldGear.handle(this,action);
      if(['menu','medicine','patient'].includes(this.mode))return this.handleMenu(action);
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
        this.openMenu();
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

      ctx.fillStyle = '#12100E';
      ctx.fillRect(0, 0, W, H);
      var t = this.moving ? Math.min(1, this.moveProgress) : 0;
      var curPx = this.moving ? (this.fromX + (this.toX - this.fromX) * t) : this.px;
      var curPy = this.moving ? (this.fromY + (this.toY - this.fromY) * t) : this.py;
      var wallTorches = this.getWallTorches();
      var lightPx = this.px;
      var lightPy = this.py;
      const still = this.state.journey?.still;
      var torchFlick = still ? 0 : Math.floor(time / 240) % 2;

      function stone(x,y,sx,sy,wall){
        const edge=wall&&map[y+1]?.[x]!=='#';
        ctx.fillStyle=wall?'#3e3631':'#b29365';ctx.fillRect(sx,sy,T,T);
        for(let i=0;i<4;i++){
          const d=(x*7+y*11+i*3)%9;
          if(!wall){ctx.fillStyle=i%2?'#c4a677':'#987950';ctx.fillRect(sx+d*3,sy+i*8+2,4,2);continue}
          ctx.fillStyle=['#57483f','#645449','#51453d'][d%3];
          ctx.fillRect(sx,sy+i*8,T,7);
          ctx.fillStyle='#796552';ctx.fillRect(sx+d,sy+i*8,18,2);
          ctx.fillStyle='#382f29';ctx.fillRect(sx+d*3,sy+i*8+2,2,6);
        }
        if(edge){ctx.fillStyle='#291f1e';ctx.fillRect(sx,sy+26,T,6)}
      }
      // 正式山洞地图渲染：与大地图一致的 FC 岩土色板与清晰瓦片逻辑（零紫黑糊雾/零肉鸽霓虹格）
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

          if (!isLit && !isMem) {
            // 未到达的区域仅显示山形与走向，保留机关、宝箱与守将的探索空间。
            stone(x,y,sx,sy,ch==='#');
            ctx.fillStyle='rgba(23,20,18,0.64)';
            ctx.fillRect(sx,sy,T,T);
            continue;
          }

          if (ch === '#') {
            stone(x,y,sx,sy,true);
          } else {
            stone(x,y,sx,sy,false);
            if (ch === 'E' || ch === 'D') {
              ren.drawMark(ctx,ch==='D'?'down':this.floor>1?'up':'exit',sx,sy);
              if(ch!=='D')ren.drawText(ctx,this.floor>1?'回上一层':'离开山洞',sx+16,sy+4,'#fff2b5',12,'center',true);
            } else if (ch === 'S') {
              ren.drawMark(ctx,this.switchOn?'on':'switch',sx,sy);
            } else if (ch === 'L') {
              if (!this.switchOn) {
                ctx.fillStyle = '#5C574F';
                ctx.fillRect(sx, sy, T, T);
                ctx.fillStyle = '#24211D';
                for (var bx = 4; bx < T; bx += 7) ctx.fillRect(sx + bx, sy + 2, 3, T - 4);
                ctx.fillStyle = '#8C6D32';
                ctx.fillRect(sx + 2, sy + 13, T - 4, 5);
              }
            } else if (isLit && ch === 'F') {
              ctx.fillStyle = '#6B4824';
              ctx.fillRect(sx + 13, sy + 16, 6, 12);
              ctx.fillStyle = torchFlick ? '#C8A252' : '#F2C96B';
              ctx.fillRect(sx + 11, sy + 7, 10, 10);
              ctx.fillStyle = '#FFF5D6';
              ctx.fillRect(sx + 14, sy + 9, 4, 6);
            } else if (isLit && ch === 'T') {
              var chObj = this.floorChests && this.floorChests[key];
              var permOpen = chObj && this.state.openedDungeonChests && this.state.openedDungeonChests[chObj.id];
              var opened = !!permOpen;
              ren.drawTreasure(ctx, sx, sy, { hidden: false }, opened, time, dist);
              if (!opened && dist <= 3 && (still || time % 1200 < 180)) {
                ctx.fillStyle = '#F2C96B';
                ctx.fillRect(sx + 15, sy + 3, 2, 5);
                ctx.fillRect(sx + 13, sy + 5, 6, 1);
              }
            } else if (isLit && ch === 'B' && !this.bossDefeatedThisRun) {
              ctx.fillStyle = this.isRepeatRun ? 'rgba(200, 162, 82, 0.24)' : 'rgba(184, 59, 42, 0.28)';
              ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
              var bGen = TSG.GENERALS[this.dungeon.boss[0].id];
              if (bGen) ren.drawPlayerSprite(ctx, sx, sy, 'down', Math.floor(time / 400) % 2, bGen.color, bGen, false, { roleKind: 'sentry' });
            }
          }

          if (TSG.Journey) TSG.Journey.wall(this, ctx, ch, x, y, sx, sy);
          // 岩洞火把暖橘光晕渲染（消费 computeTileLight 算出的 warmGlow）
          if (isLit && light && light.warmGlow > 0.04) {
            var pulseGlow = 0.88 + 0.12 * Math.sin(time / 240 + x * 0.7 + y * 0.5);
            ctx.fillStyle = 'rgba(244, 174, 82, ' + Math.min(0.24, light.warmGlow * 0.22 * pulseGlow).toFixed(3) + ')';
            ctx.fillRect(sx, sy, T, T);
          }
          // 清晰克制的探索阴影（已探索但超出火把视野仅柔和压暗，保持地貌与大地图同等锐利）
          if (!isLit && isMem) {
            ctx.fillStyle = 'rgba(14, 12, 10, 0.42)';
            ctx.fillRect(sx, sy, T, T);
          } else if (isLit && dist > 3.2) {
            ctx.fillStyle = 'rgba(14, 12, 10, 0.14)';
            ctx.fillRect(sx, sy, T, T);
          }
        }
      }

      // 排队行军绘制（与大地图完全一致的四向队列跟随）
      var lwx = curPx * T;
      var lwy = curPy * T;
      for (var pi = Math.min(5,this.state.party.length) - 1; pi >= 1; pi--) {
        var fol = this.state.party[pi];
        var tp = this.trail[pi - 1];
        if (!tp) continue;
        var fx = Math.round(offX + (this.moving ? tp.prevX + (tp.x - tp.prevX) * t : tp.x) * T);
        var fy = Math.round(offY + (this.moving ? tp.prevY + (tp.y - tp.prevY) * t : tp.y) * T);
        ren.drawPlayerSprite(ctx, fx, fy, tp.dir || this.dir, this.stepFrame + pi, fol.color, fol, this.moving, { progress: t, trail: tp });
      }
      var lead = this.state.party[0];
      ren.drawPlayerSprite(ctx, Math.round(offX + lwx), Math.round(offY + lwy), this.dir, this.stepFrame, '#3fb950', lead, this.moving, { progress: t });

      // 顶部状态条（与大地图 world.js 完全一致的漆金排版与遇敌警戒条）
      ren.drawBox(ctx, 6, 6, W - 12, 40);
      ctx.fillStyle = 'rgba(200,162,82,.07)';
      for (var gx = 18; gx < W - 20; gx += 12) ctx.fillRect(gx, 37, 6, 2);
      ctx.fillStyle = '#8C6D32';
      for (const dxBar of [220, 468, 658, W - 98]) ctx.fillRect(dxBar, 14, 1, 24);
      ctx.fillStyle = '#B83B2A';
      ctx.fillRect(14, 14, 4, 23);
      var stD = this.state.party.find(function (g) { return g.id === TSG.DungeonScene.state.strategistId; }) || this.state.party[0];
      var dgGoal = this.bossDefeatedThisRun ? '已破守将 · 可寻宝箱/出洞' : (this.switchOn ? this.floor<3?'闸门已开 · 寻下层石阶':'闸门已开 · 击破守将' : '寻石板机关 [机] 开铁闸');
      ren.drawFittedText(ctx, this.dungeon.name + ' · ' + this.floor + '/3层 · 箱' + Object.values(this.floorChests).filter(c=>this.state.openedDungeonChests?.[c.id]).length + '/' + Object.keys(this.floorChests).length, 22, 18, 192, C.gold, 12, true);
      ren.drawText(ctx, '目标', 228, 18, '#9DC9AF', 12, 'left', true);
      ren.drawFittedText(ctx, dgGoal, 258, 17, 204, '#FFDF92', 13, true);
      ren.drawFittedText(ctx, '金 ' + (this.state.gold || 0), 476, 18, 76, C.gold, 12);
      ren.drawFittedText(ctx, '策 ' + (this.state.sp || 0) + '/' + (TSG.getMaxSP ? TSG.getMaxSP(stD, this.state) : 50), 556, 18, 96, C.text, 12);
      var dgEncRatio = this.getEncounterDangerRatio ? this.getEncounterDangerRatio() : 0;
      var dgEncColor = dgEncRatio >= 0.75 ? '#B83B2A' : (dgEncRatio >= 0.45 ? '#C8A252' : '#5A8F7B');
      ren.drawText(ctx, '敌情', 666, 18, '#A89F8D', 11, 'left', false);
      ren.drawBar(ctx, 694, 19, 64, 8, dgEncRatio, dgEncColor, '#0E0D0C', { cells: 8 });
      ren.drawText(ctx, '[X] 菜单', W - 18, 17, C.dim, 12, 'right');
      var selfDg = this;
      if (this.mode === 'explore' && TSG.UIHitbox && TSG.UIHitbox.register) {
        TSG.UIHitbox.register('dungeon_exit_btn', W - 86, 4, 82, 34, function () {
          selfDg.openMenu();
        });
      }

      if(this.mode==='equip'){TSG.FieldGear.draw(this,ctx,W,H);return;}
      if(['menu','medicine','patient'].includes(this.mode)){
        ctx.fillStyle='rgba(7,10,12,.6)';ctx.fillRect(0,0,W,H);
        const items=this.menuChoices(),title={menu:'洞中整备',medicine:'选择药品',patient:'选择武将'}[this.mode];
        ren.drawBox(ctx,164,104,632,420);
        ren.drawGoldFrame(ctx,164,104,632,420);
        ren.drawText(ctx,title,198,132,C.gold,24,'left',true);
        ren.drawText(ctx,this.dungeon.name+'  ·  第 '+this.floor+' 层',754,138,C.text,16,'right');
        ren.drawMenu(ctx,194,182,270,248,items,this.menuIdx,{
          lineH:37,size:16,hitboxPrefix:'cave_action',
          onItemHover:i=>{this.menuIdx=i;},
          onItemClick:i=>{this.menuIdx=i;this.handleKey('confirm');}
        });
        this.state.party.forEach((g,i)=>{
          const y=184+48*i;
          ren.drawPortrait(ctx,490,y,40,g);
          ren.drawText(ctx,g.name,542,y+3,C.text,15,'left',true);
          ren.drawText(ctx,g.soldiers+' / '+g.maxSoldiers,760,y+3,C.text,14,'right');
          ren.drawBar(ctx,542,y+26,218,7,g.soldiers/g.maxSoldiers,'#69B495','#332B24');
        });
        ren.drawText(ctx,this.menuNotice||(this.mode==='medicine'?'招魂丹限战斗，或回宿屋复苏':'策力 '+this.state.sp+'   ·   金 '+this.state.gold),198,467,C.gold,16);
        ren.drawText(ctx,'返回 [X]',750,467,C.text,15,'right');
        TSG.UIHitbox?.register('cave_back',650,446,120,54,()=>this.handleKey('cancel'));
        return;
      }
      if (this.mode === 'exitConfirm') {
        ren.drawBox(ctx, Math.floor(W / 2 - 150), Math.floor(H / 2 - 72), 300, 144, C.gold);
        ren.drawGoldFrame(ctx,W/2-150,H/2-72,300,144);
        ren.drawText(ctx, '离开地宫？', W / 2, Math.floor(H / 2 - 50), C.gold, 18, 'center', true);
        ren.drawText(ctx, '离开将重置本窟机关进度', W / 2, Math.floor(H / 2 - 22), C.dim, 12, 'center');
        if (TSG.Journey) ren.drawText(ctx,TSG.Journey.boxes(this),W/2,H/2-4,C.text,12,'center');
        var exOpts = ['继续探索', '退出至大地图'];
        for (var ei = 0; ei < 2; ei++) {
          var exSel = (this.exitIdx || 0) === ei;
          var exBx = W/2-122+ei*128, exBy = H/2+14, exBw = 116, exBh = 33;
          ctx.fillStyle=exSel?'#684021':'#242019';
          ctx.fillRect(exBx, exBy, exBw, exBh);
          ctx.strokeStyle=exSel?'#d9b35e':'#655133';
          ctx.strokeRect(exBx+0.5, exBy+0.5, exBw-1, exBh-1);
          ren.drawText(ctx, (exSel ? '▶ ' : '  ') + exOpts[ei], W / 2 - 64 + ei * 128, Math.floor(H / 2 + 22), exSel ? C.gold : C.text, 15, 'center', exSel);
          if (TSG.UIHitbox && TSG.UIHitbox.register) {
            (function (optIdx) {
              TSG.UIHitbox.register('dungeon_exit_opt_' + optIdx, exBx - 4, exBy - 6, exBw + 8, exBh + 12, function () {
                selfDg.exitIdx = optIdx;
                selfDg.handleKey('confirm');
              }, function () {
                selfDg.exitIdx = optIdx;
              });
            })(ei);
          }
        }
      }

      if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        var sg = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(line.portraitId || line.speaker) : null;
        ren.dialogueFrame(ctx,20,H-150,W-40,130,line.speaker,sg?88:0);
        var tx = 44;
        if (sg && ren.drawPortrait) { ren.drawPortrait(ctx, 38, H - 130, 88, sg); tx = 146; }
        ren.drawWrappedText(ctx,line.text,tx,H-120,W-tx-44,24,C.text,17,false);
        ren.pageArrow(ctx,W-52,H-46);
      }
    },
  };
})();
