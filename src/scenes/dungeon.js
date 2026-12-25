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
    moveDuration: 0.215,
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
      this.floor = 1;
      this.maxFloors = TSG.DUNGEON_MAX_FLOORS || 3;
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
      // 每次入洞动态生成秘策碑(R)与奇遇点(M)，构成风险收益 Roguelike 探索循环
      if (TSG.buildRogueRun) {
        var run = TSG.buildRogueRun(dungeon, this.isRepeatRun, this.floor);
        this.runMap = run.map;
      } else {
        this.runMap = dungeon.map.slice();
      }
      this.snapCamera();
      this.trail = [];
      for (var i = 1; i <= 4; i++) {
        this.trail.push({ x: this.px, y: this.py, prevX: this.px, prevY: this.py, dir: 'up' });
      }
      this.mode = 'explore';
      if (TSG.Audio) TSG.Audio.playBGM(this.getBGMKey());
      if (this.isRepeatRun) {
        this.playDialog([{ speaker: '地宫秘境', text: '【重探·肉鸽模式】已刷新 2 座秘策碑 [策]、2 处奇遇 [奇]、补给宝箱与守护精英！击破本层守卫后还可深入第 2~3 层！' }]);
      } else if (dungeon.introDialog && dungeon.introDialog.length) {
        this.playDialog(dungeon.introDialog.concat([
          { speaker: '系统', text: '本窟已刷新「秘策碑 [策]」与「奇遇 [奇]」！获得的祝福（含代价）与诅咒均可带出山洞，击破首层守卫后还可选择深入下层！' },
        ]));
      }
    },

    descendNextFloor: function () {
      this.floor = Math.min(this.maxFloors, (this.floor || 1) + 1);
      this.floorChoiceIdx = 0;
      this.px = this.dungeon.spawn.x;
      this.py = this.dungeon.spawn.y;
      this.fromX = this.px;
      this.fromY = this.py;
      this.toX = this.px;
      this.toY = this.py;
      this.dir = 'up';
      this.moving = false;
      this.moveProgress = 0;
      this.stepsSinceBattle = 0;
      this.usedNodes = {};
      this.openedRunChests = {};
      this.perkChoices = [];
      this.perkIdx = 0;
      this.steleLore = '';
      this.switchOn = false;
      this.bossDefeatedThisRun = false;
      this.syncDungeonFog();
      this.revealTorchAround(this.px, this.py, 3.5);
      this.trail = [];
      for (var i = 1; i <= 4; i++) {
        this.trail.push({ x: this.px, y: this.py, prevX: this.px, prevY: this.py, dir: 'up' });
      }
      if (TSG.buildRogueRun) {
        var run = TSG.buildRogueRun(this.dungeon, this.isRepeatRun, this.floor);
        this.runMap = run.map;
      } else {
        this.runMap = this.dungeon.map.slice();
      }
      this.snapCamera();
      if (TSG.Audio) TSG.Audio.playSFX('descend');
      var lvBoost = 2 * (this.floor - 1);
      this.playDialog([{
        speaker: '地宫第 ' + this.floor + ' 层',
        text: '踏入【' + this.dungeon.name + '】第 ' + this.floor + ' 层！已刷新新的秘策碑 [策]、奇遇 [奇]、机关与宝箱。守卫等级 +' + lvBoost + '，击破可获更丰厚黄金与经验！',
      }]);
    },

    onBossCleared: function (result) {
      var dg = this.dungeon;
      var floor = this.floor || 1;
      var self = this;
      this.bossDefeatedThisRun = true;
      this.mode = 'explore';
      if (TSG.Audio) TSG.Audio.playBGM(this.getBGMKey());

      var afterClear = function () {
        if (floor < self.maxFloors) {
          self.floorChoiceIdx = 0;
          self.mode = 'floorChoice';
        }
      };

      if (floor === 1 && !result.isRepeatDelve && !(this.state.clearedDungeons && this.state.clearedDungeons[dg.id])) {
        this.state.clearedDungeons = this.state.clearedDungeons || {};
        this.state.clearedDungeons[dg.id] = true;
        this.state.skillPoints = (this.state.skillPoints || 0) + 1;
        if (TSG.checkAchievements) TSG.checkAchievements(this.state);
        this.playDialog(dg.clearDialog || [{ speaker: '系统', text: '迷宫破除！获赠军略点 +1！' }], afterClear);
      } else if (floor === 1) {
        var g1 = 240 + (dg.recLv || 2) * 30;
        this.state.gold += g1;
        this.state.items.chixindan = (this.state.items.chixindan || 0) + 1;
        this.playDialog([{ speaker: '试炼通关', text: '重探【' + dg.name + '】第 1 层完成！额外获赏黄金 ' + g1 + ' 与「赤心丹」×1！' }], afterClear);
      } else if (floor === 2) {
        var g2 = 340 + (dg.recLv || 2) * 45;
        this.state.gold += g2;
        this.state.items.zhifudan = (this.state.items.zhifudan || 0) + 1;
        this.playDialog([{ speaker: '深层捷报', text: '攻破【' + dg.name + '】第 2 层！额外获赏黄金 ' + g2 + ' 与「智复丹」×1！前方即是终层秘殿！' }], afterClear);
      } else {
        var g3 = 560 + (dg.recLv || 2) * 65;
        this.state.gold += g3;
        this.state.items.chixindan = (this.state.items.chixindan || 0) + 2;
        this.state.items.zhifudan = (this.state.items.zhifudan || 0) + 1;
        this.state.items.zhaohundan = (this.state.items.zhaohundan || 0) + 1;
        if (TSG.Audio) TSG.Audio.playSFX('treasure');
        this.playDialog([{ speaker: '地宫制霸', text: '全破【' + dg.name + '】第 3 层终极秘殿！重赏黄金 ' + g3 + '、「赤心丹」×2、「智复丹」×1、「招魂丹」×1！可继续搜刮或经 [出] 携词条返回大地图。' }]);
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
        this.state.gold += 200;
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
          this.state.gold += gGain;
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
          this.state.gold -= 90;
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
        if (chest.gold) { this.state.gold += chest.gold; got.push('黄金 ' + chest.gold); }
        if (chest.itemId && TSG.ITEMS[chest.itemId]) {
          this.state.gearBag = this.state.gearBag || [];
          this.state.gearBag.push({ id: chest.itemId, plus: 0 });
          got.push('「' + TSG.ITEMS[chest.itemId].name + '」（已存入军械库）');
        }
        if (TSG.Audio) TSG.Audio.playSFX('treasure');
        if (TSG.checkAchievements) TSG.checkAchievements(this.state);
        this.playDialog([{ speaker: '开启宝箱', text: '发现【' + chest.name + '】！获得：' + got.join('、') + '！' }]);
        return true;
      } else if ((this.isRepeatRun || this.floor > 1) && !this.openedRunChests[key]) {
        this.openedRunChests[key] = true;
        var rGold = 120 + (this.dungeon.recLv || 2) * 20 + (this.floor - 1) * 70;
        this.state.gold += rGold;
        var rItem = Math.random() < 0.5 ? 'chixindan' : 'zhifudan';
        this.state.items[rItem] = (this.state.items[rItem] || 0) + 1;
        if (TSG.Audio) TSG.Audio.playSFX('treasure');
        this.playDialog([{ speaker: '补给箱', text: '第 ' + this.floor + ' 层发现补给！获得黄金 ' + rGold + ' 与「' + TSG.ITEMS[rItem].name + '」×1！' }]);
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
          if (TSG.Audio) TSG.Audio.playSFX('forge');
          this.playDialog([{ speaker: '机关', text: '咔嚓——！远处的铁闸门缓缓升起了！现在可以前往祭坛深处。' }]);
          return true;
        }
        if (ch === 'R' && !this.usedNodes[key]) { this.openPerkStele(key); return true; }
        if (ch === 'M' && !this.usedNodes[key]) { this.triggerMystery(key); return true; }
        if (ch === 'L' && !this.switchOn) {
          this.playDialog([{ speaker: '提示', text: '铁闸门紧紧锁着！先找到迷宫里的石板机关 [S] 才能开启。' }]);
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

      // 秘策碑 (R)
      if (ch === 'R' && !this.usedNodes[key]) {
        this.openPerkStele(key);
        return;
      }

      // 奇遇点 (M)
      if (ch === 'M' && !this.usedNodes[key]) {
        this.triggerMystery(key);
        return;
      }

      // 踩机关开启铁闸门
      if (ch === 'S' && !this.switchOn) {
        this.switchOn = true;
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
          ? [{ speaker: '地宫守卫', text: curFloor > 1 ? ('竟能踏入第 ' + curFloor + ' 层深渊？接招吧！') : '又来挑战本窟试炼了吗？拿出你们集齐的秘策吧！' }]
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
      if (this.mode === 'floorChoice') {
        if (action === 'up' || action === 'down') {
          this.floorChoiceIdx = (this.floorChoiceIdx + 1) % 2;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          if (this.floorChoiceIdx === 0) {
            this.clearRunState();
            if (TSG.Audio) TSG.Audio.playSFX('enterTown');
            TSG.Game.exitDungeon();
          } else {
            this.descendNextFloor();
          }
        } else if (action === 'cancel') {
          this.mode = 'explore';
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        }
        return;
      }
      if (this.mode === 'perkPick') {
        if (action === 'up') {
          this.perkIdx = (this.perkIdx - 1 + this.perkChoices.length) % this.perkChoices.length;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.perkIdx = (this.perkIdx + 1) % this.perkChoices.length;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          var pick = this.perkChoices[this.perkIdx];
          if (pick && pick.isTransmute) {
            if ((this.state.gold || 0) < 150) {
              if (TSG.Audio) TSG.Audio.playSFX('cancel');
              var selfTr = this;
              this.playDialog([{ speaker: '秘策碑', text: '黄金不足 150，无法启动「炼化诅咒」秘阵！' }], function () {
                selfTr.mode = 'perkPick';
              });
              return;
            }
            this.state.gold -= 150;
            var cleansed = TSG.cleanseCaveDebuffs ? TSG.cleanseCaveDebuffs(this.state) : 0;
            var perkList = (TSG.ROGUE_PERKS || []).slice();
            var heldMap = {};
            var heldList = TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || []);
            heldList.forEach(function (e) { if (e && e.id) heldMap[e.id] = true; });
            var freshPerks = perkList.filter(function (p) { return !heldMap[p.id]; });
            var cand = freshPerks.length > 0 ? freshPerks : perkList;
            var blessed = cand.length > 0 ? cand[Math.floor(Math.random() * cand.length)] : null;
            if (blessed && TSG.addCaveEffect) TSG.addCaveEffect(this.state, blessed.id);
            if (TSG.Audio) TSG.Audio.playSFX('purify');
            this.mode = 'explore';
            var bTxt = blessed ? ('并凝练出随机祝福【' + blessed.name + '】（收益：' + blessed.gain + '，持续 ' + blessed.battles + ' 战）！') : '军阵气运焕然一新！';
            this.playDialog([{ speaker: '炼化诅咒', text: '消耗 150 黄金，净化了 ' + cleansed + ' 道地宫诅咒，' + bTxt }]);
          } else if (pick && TSG.addCaveEffect) {
            var before = (TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || [])).slice();
            var existed = before.some(function (e) { return e.id === pick.id; });
            var replacedName = '';
            if (!existed && before.length >= 3) {
              var oldDef = TSG.ROGUE_EFFECTS[before[0].id];
              replacedName = oldDef ? oldDef.name : before[0].id;
            }
            TSG.addCaveEffect(this.state, pick.id);
            if (TSG.Audio) TSG.Audio.playSFX('levelUp');
            this.mode = 'explore';
            var tail = replacedName ? ('（替换最旧词条「' + replacedName + '」）') : (existed ? '（已刷新持续战数）' : '');
            this.playDialog([{ speaker: '获得秘策', text: '【' + pick.name + '】收益：' + pick.gain + ' ｜ 代价：' + pick.cost + '（持续 ' + pick.battles + ' 战，可带出山洞）' + tail }]);
          } else {
            this.mode = 'explore';
          }
        } else if (action === 'cancel') {
          this.mode = 'explore';
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        }
        return;
      }
      if (this.mode === 'dialog') {
        if (action === 'confirm' || action === 'cancel') {
          TSG.Audio.playSFX('cursor');
          this.dialogQueue.shift();
          if (this.dialogQueue.length === 0) {
            var cb = this.afterDialog; this.afterDialog = null;
            this.mode = 'explore';
            if (cb) cb();
          }
        }
        return;
      }
      if (action === 'confirm') {
        this.interact();
      } else if (action === 'cancel') {
        this.clearRunState();
        TSG.Game.exitDungeon();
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
      var torchFlick = Math.floor(time / 240) % 2;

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
              var openedB = (this.isRepeatRun || this.floor > 1) ? !!this.openedRunChests[key] : !!permOpenB;
              ren.drawTreasure(ctx, sx, sy, { hidden: false }, openedB, time, dist);
              if (!openedB && dist <= 3 && (time % 1200) < 180) {
                ctx.fillStyle = '#C8A252';
                ctx.fillRect(sx + 15, sy + 3, 2, 5);
                ctx.fillRect(sx + 13, sy + 5, 6, 1);
              }
            } else if (isLit && ch === 'B' && !this.bossDefeatedThisRun) {
              ctx.fillStyle = this.isRepeatRun ? 'rgba(200, 162, 82, 0.22)' : 'rgba(184, 59, 42, 0.26)';
              ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
              var bGenB = TSG.GENERALS[this.dungeon.boss[0].id];
              if (bGenB) ren.drawPlayerSprite(ctx, sx, sy, 'down', Math.floor(time / 400) % 2, bGenB.color, bGenB);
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
              var opened = (this.isRepeatRun || this.floor > 1) ? !!this.openedRunChests[key] : !!permOpen;
              ren.drawTreasure(ctx, sx, sy, { hidden: false }, opened, time, dist);
            } else if (isLit && ch === 'B' && !this.bossDefeatedThisRun) {
              ctx.fillStyle = this.isRepeatRun ? 'rgba(200, 162, 82, 0.28)' : 'rgba(184, 59, 42, 0.30)';
              ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
              var bGen = TSG.GENERALS[this.dungeon.boss[0].id];
              if (bGen) ren.drawPlayerSprite(ctx, sx, sy, 'down', Math.floor(time / 400) % 2, bGen.color, bGen);
            }
          }

          // 三态分阶像素光照遮罩：壁火暖晕 + 整数阶梯暗度（PC / 移动端零闪烁零撕裂）
          if (light.warmGlow && isLit) {
            ctx.fillStyle = torchFlick ? 'rgba(200, 162, 82, 0.06)' : 'rgba(200, 162, 82, 0.04)';
            ctx.fillRect(sx, sy, T, T);
          }
          if (light.darknessAlpha > 0) {
            ctx.fillStyle = 'rgba(10, 9, 12, ' + light.darknessAlpha + ')';
            ctx.fillRect(sx, sy, T, T);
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
        ren.drawPlayerSprite(ctx, fx, fy, tp.dir || this.dir, this.stepFrame + pi, fol.color, fol, this.moving);
      }
      var lead = this.state.party[0];
      ren.drawPlayerSprite(ctx, Math.round(offX + lwx), Math.round(offY + lwy), this.dir, this.stepFrame, '#3fb950', lead, this.moving);

      if (ren && ren.drawDungeonAtmosphere) {
        ren.drawDungeonAtmosphere(ctx, biome, W, H, time);
      }

      // 顶部栏
      ren.drawBox(ctx, 12, 8, W - 24, 38);
      var recShow = (this.dungeon.recLv || 1) + 2 * ((this.floor || 1) - 1);
      var biomeLabel = this.dungeon.biomeName ? ('[' + this.dungeon.biomeName + '] ') : '';
      ren.drawText(ctx, biomeLabel + this.dungeon.name + ' · 第' + (this.floor || 1) + '/' + this.maxFloors + '层' + (this.isRepeatRun ? ' (重探试炼)' : '  推荐Lv.' + recShow), 28, 18, C.gold, 14, 'left', true);
      ren.drawText(ctx, '机关:' + (this.switchOn ? '已开' : '未开') + '   [X]出洞(词条保留)', W - 28, 18, '#dbe4ff', 13, 'right');

      // 右上角地宫缩略图（展示异形洞窟已探索廊道与关键目标）
      if (this.mode === 'explore') {
        var mmX = W - 144, mmY = 54, mmW = 132, mmH = 98;
        ctx.fillStyle = 'rgba(10, 9, 11, 0.82)';
        ctx.fillRect(mmX, mmY, mmW, mmH);
        ctx.strokeStyle = 'rgba(200, 162, 82, 0.65)';
        ctx.lineWidth = 1;
        ctx.strokeRect(mmX + 0.5, mmY + 0.5, mmW - 1, mmH - 1);
        var cellPx = Math.max(2, Math.floor(Math.min((mmW - 10) / cols, (mmH - 10) / rows)));
        var mOffX = Math.floor(mmX + (mmW - cols * cellPx) / 2);
        var mOffY = Math.floor(mmY + (mmH - rows * cellPx) / 2);
        for (var my = 0; my < rows; my++) {
          for (var mx = 0; mx < cols; mx++) {
            var mch = map[my][mx];
            if (mch === ' ') continue;
            if (!this.isDungeonTileExplored(mx, my)) continue;
            var rx = mOffX + mx * cellPx;
            var ry = mOffY + my * cellPx;
            if (mch === '#') ctx.fillStyle = '#3a3542';
            else if (mch === 'E') ctx.fillStyle = '#5A8F7B';
            else if (mch === 'S') ctx.fillStyle = this.switchOn ? '#7dffab' : '#ffd85a';
            else if (mch === 'L') ctx.fillStyle = this.switchOn ? '#5A8F7B' : '#9ca3af';
            else if (mch === 'B' && !this.bossDefeatedThisRun) ctx.fillStyle = '#ef4444';
            else if (mch === 'T') ctx.fillStyle = '#C8A252';
            else ctx.fillStyle = '#6f6775';
            ctx.fillRect(rx, ry, cellPx, cellPx);
          }
        }
        var pmmX = mOffX + this.px * cellPx;
        var pmmY = mOffY + this.py * cellPx;
        ctx.fillStyle = (Math.floor(time / 240) % 2 === 0) ? '#62ff96' : '#ffe866';
        ctx.fillRect(pmmX - 1, pmmY - 1, cellPx + 2, cellPx + 2);
      }

      // 底部已携带肉鸽词条栏（祝福与诅咒均带出山洞）
      var caveList = (TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || [])).filter(function (e) { return e && e.battlesLeft > 0; });
      if (caveList.length > 0 && this.mode === 'explore') {
        ren.drawBox(ctx, 20, H - 46, W - 40, 34);
        var cx = 36;
        ren.drawText(ctx, '携带词条：', cx, H - 36, C.gold, 13, 'left', true);
        cx += 68;
        var approxW = function (s, sz) {
          var w = 0;
          for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 127 ? sz : sz * 0.6;
          return w;
        };
        caveList.forEach(function (ef, idx) {
          var def = TSG.ROGUE_EFFECTS && TSG.ROGUE_EFFECTS[ef.id];
          if (!def) return;
          var isCurse = def.kind === 'debuff';
          var label = (isCurse ? '[咒]' : '') + def.name + '(' + ef.battlesLeft + '战)';
          if (idx > 0) {
            ren.drawText(ctx, ' · ', cx, H - 36, '#8a95bd', 13, 'left', false);
            cx += approxW(' · ', 13);
          }
          ren.drawText(ctx, label, cx, H - 36, isCurse ? '#f080ff' : '#8ce8ff', 13, 'left', true);
          cx += approxW(label, 13) + 4;
        });
      }

      // 秘策三选一弹窗（明确列出收益与代价；若有诅咒则追加第 4 项「炼化诅咒」）
      if (this.mode === 'perkPick' && this.perkChoices.length > 0) {
        var isFull = (TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || [])).length >= 3;
        var hasExtra = this.perkChoices.length > 3;
        var boxY = hasExtra ? 82 : 116;
        var boxH = hasExtra ? 464 : 396;
        var rowStep = hasExtra ? 72 : 80;
        var rowH = hasExtra ? 62 : 68;
        var startY = hasExtra ? 186 : 208;
        ren.drawBox(ctx, 110, boxY, W - 220, boxH);
        ren.drawText(ctx, '秘策碑 · 三选一（持续 4 战，可带出山洞含攻城战）', W / 2, boxY + 24, C.gold, 19, 'center', true);
        if (this.steleLore) {
          ren.drawText(ctx, this.steleLore, W / 2, boxY + 50, '#cbd6f5', 12, 'center');
        }
        if (isFull) {
          ren.drawText(ctx, '※ 词条栏已满(3/3)，选择新秘策将替换最旧词条', W / 2, boxY + (this.steleLore ? 70 : 52), '#ff9c7a', 12, 'center');
        }
        var self = this;
        this.perkChoices.forEach(function (pk, i) {
          var py = startY + i * rowStep;
          var sel = i === self.perkIdx;
          ctx.fillStyle = pk.isTransmute ? (sel ? '#3b245c' : '#211430') : (sel ? '#24325c' : '#141930');
          ctx.fillRect(142, py, W - 284, rowH);
          ctx.strokeStyle = sel ? (pk.isTransmute ? '#e8a0ff' : C.gold) : (pk.isTransmute ? '#7a4a9e' : '#4a5478');
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(142, py, W - 284, rowH);
          var badge = pk.isTransmute ? '[净化炼化]' : ('[' + pk.battles + '战]');
          ren.drawText(ctx, (sel ? '▶ ' : '  ') + pk.name + '  ' + badge, 162, py + 8, pk.color || C.gold, 16, 'left', sel);
          ren.drawText(ctx, '收益：' + (pk.gain || pk.desc), 186, py + (hasExtra ? 34 : 38), pk.isTransmute ? '#e8c4ff' : '#7dffab', 13);
          if (pk.cost) {
            ren.drawText(ctx, '代价：' + pk.cost, 460, py + (hasExtra ? 34 : 38), pk.isTransmute ? '#ffd85a' : '#ff9c7a', 13);
          }
        });
        ren.drawText(ctx, '↑/↓ 选择 · Enter 激活 · X 放弃', W / 2, boxY + boxH - 34, C.dim, 13, 'center');
      }

      // 击破本层 Boss 后的递进选择弹窗（见好就收 vs 深入下层）
      if (this.mode === 'floorChoice') {
        var nextF = (this.floor || 1) + 1;
        ren.drawBox(ctx, 130, 176, W - 260, 268);
        ren.drawText(ctx, '本层守卫已击溃！是否继续深入？', W / 2, 204, C.gold, 22, 'center', true);
        ren.drawText(ctx, '当前进度：第 ' + (this.floor || 1) + '/' + this.maxFloors + ' 层  ·  已携带词条可带出地宫', W / 2, 238, '#cbd6f5', 13, 'center');
        var fOpts = [
          { title: '见好就收（携词条离开地宫）', desc: '保留当前全部秘策与诅咒返回大地图，整备后再战' },
          { title: '深入第 ' + nextF + ' 层（更强守卫 · 新秘策碑与奇遇 · 经验/金币提升）', desc: '敌军等级 +' + (2 * (nextF - 1)) + ' · 刷新机关、秘策碑、奇遇与补给宝箱' },
        ];
        var selfFc = this;
        fOpts.forEach(function (op, idx) {
          var oy = 272 + idx * 68;
          var sel = idx === selfFc.floorChoiceIdx;
          ctx.fillStyle = sel ? '#24325c' : '#141930';
          ctx.fillRect(160, oy, W - 320, 56);
          ctx.strokeStyle = sel ? C.gold : '#4a5478';
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(160, oy, W - 320, 56);
          ren.drawText(ctx, (sel ? '▶ ' : '  ') + op.title, 178, oy + 10, sel ? C.gold : '#eef2ff', 15, 'left', sel);
          ren.drawText(ctx, op.desc, 202, oy + 33, '#9ae6b4', 12);
        });
        ren.drawText(ctx, '↑/↓ 选择 · Enter 确认 · X 暂留本层搜刮', W / 2, 416, C.dim, 12, 'center');
      }

      if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        var sg = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(line.speaker) : null;
        if (!sg && TSG.GENERALS) {
          var gKeys = Object.keys(TSG.GENERALS);
          for (var gi = 0; gi < gKeys.length; gi++) if (TSG.GENERALS[gKeys[gi]].name === line.speaker) { sg = TSG.GENERALS[gKeys[gi]]; break; }
        }
        ren.drawBox(ctx, 20, H - 150, W - 40, 130);
        var tx = 44, mw = W - 108;
        if (sg && ren.drawPortrait) { ren.drawPortrait(ctx, 38, H - 130, 88, sg); tx = 146; mw = W - 208; }
        ren.drawText(ctx, '【' + line.speaker + '】', tx, H - 132, C.gold, 16, 'left', true);
        ren.drawWrappedText(ctx, line.text, tx, H - 98, mw, 24, C.text, 16, false);
        ren.drawText(ctx, '▼', W - 52, H - 46, C.gold, 15);
      }
    },
  };
})();
