(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;

  TSG.WorldScene = {
    state: null,
    dir: 'down',
    stepFrame: 0,
    moving: false,
    moveProgress: 0,
    moveDuration: 0.155,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    stepsSinceBattle: 0,
    mode: 'explore', // explore, menu, status, equip, skillTree, achievements, map, loadSlot, message, dialog, siegeConfirm, fastTravel, crushPrompt
    menuIdx: 0,
    subIdx: 0,
    fastTravelIdx: 0,
    pendingCrush: null,
    crushIdx: 0,
    _exploredSet: null,
    treeBranch: 0,
    treeTier: 0,
    equipUI: { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 },
    message: '',
    afterMsg: null,
    dialogQueue: [],
    afterDialog: null,
    pendingTown: null,
    confirmIdx: 0,
    prevX: 0,
    prevY: 0,
    trail: [],
    showMinimap: true,
    eraBriefExpanded: false,

    enter: function (gameState) {
      if (TSG.Branch && TSG.Branch.recoverIfCorrupted) {
        TSG.Branch.recoverIfCorrupted(gameState);
      }
      this.state = gameState;
      this.mode = 'explore';
      this.eraBriefExpanded = !!(gameState && !gameState.openingPlayed);
      this.moving = false;
      this.moveProgress = 0;
      this.fromX = gameState.playerX;
      this.fromY = gameState.playerY;
      this.toX = gameState.playerX;
      this.toY = gameState.playerY;
      this.pendingCrush = null;
      this.crushIdx = 0;
      this.trail = [];
      for (var i = 1; i <= 4; i++) {
        var ty = gameState.playerY + i;
        var posY = TSG.isWalkableTile(TSG.getTile(gameState.playerX, ty)) ? ty : gameState.playerY;
        this.trail.push({
          x: gameState.playerX,
          y: posY,
          prevX: gameState.playerX,
          prevY: posY,
          dir: this.dir || 'down',
        });
      }
      if (TSG.Audio) TSG.Audio.playBGM('world');
    },

    triggerStoryFlowAtTown: function (townId, afterFn) {
      if (TSG.Game && typeof TSG.Game.checkAndTriggerStoryFlow === 'function') {
        return TSG.Game.checkAndTriggerStoryFlow({ trigger: 'enterTown', townId: townId }, afterFn);
      }
      if (afterFn) afterFn();
      return false;
    },

    say: function (msg, afterFn) {
      this.message = msg;
      this.afterMsg = afterFn || null;
      this.mode = 'message';
    },

    playDialog: function (lines, afterFn) {
      if (!lines || lines.length === 0) {
        if (afterFn) afterFn();
        return;
      }
      this.dialogQueue = lines.slice();
      this.afterDialog = afterFn || null;
      this.mode = 'dialog';
    },

    getStrategist: function () {
      var sid = this.state.strategistId;
      return this.state.party.find(function (g) { return g.id === sid; }) || this.state.party[0];
    },

    // 兼容旧存档与外部调用：大地图已取消战争迷雾，全部区域默认可见
    syncExploredSet: function () {
      this._exploredSet = null;
    },

    revealAround: function () {},

    isWorldTileExplored: function () {
      return true;
    },

    getOwnedTownList: function () {
      var s = this.state;
      if (!s || !TSG.TOWNS) return [];
      var owners = s.townOwners || {};
      var res = [];
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        var t = TSG.TOWNS[tid];
        if ((owners[tid] || t.defaultOwner) === s.factionId) res.push(t);
      });
      return res;
    },

    openFastTravel: function () {
      var owned = this.getOwnedTownList();
      if (owned.length === 0) {
        this.say('暂无已占领城池可供驿站传送。');
        return;
      }
      this.fastTravelIdx = 0;
      this.mode = 'fastTravel';
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
    },

    startNormalEncounter: function (info) {
      if (!info) return;
      TSG.Game.startBattle(info.foes, {
        isSiege: false,
        bgType: info.wildBg || 'plain',
        sceneSource: 'world',
        introText: '在' + info.zoneName + '遭遇敌军巡逻队！',
      });
    },

    executeAutoCrush: function () {
      var info = this.pendingCrush;
      this.pendingCrush = null;
      this.mode = 'explore';
      if (!info || !this.state) return;
      var self = this;
      var bonus = TSG.getAchievementBonuses ? TSG.getAchievementBonuses(this.state) : { goldPct: 0 };
      var expGain = 0;
      var goldGain = 0;
      var killsSoldiers = 0;
      (info.foes || []).forEach(function (e) {
        expGain += 38 + e.lv * 28;
        goldGain += 32 + e.lv * 24;
        killsSoldiers += (e.maxSoldiers || e.soldiers || 0);
      });
      var bMods = (TSG.Buffs && TSG.Buffs.getModifiers) ? TSG.Buffs.getModifiers(this.state) : { goldMult: 1, expMult: 1 };
      var diffObj = (TSG.DIFFICULTIES && TSG.DIFFICULTIES[this.state.difficulty || 'normal']) || { expMult: 1 };
      goldGain = Math.floor(goldGain * (1 + (bonus.goldPct || 0)) * (bMods.goldMult || 1) * 0.80);
      expGain = Math.floor(expGain * (bMods.expMult || 1) * (diffObj.expMult || 1) * 0.80);
      this.state.gold += goldGain;
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
      this.state.stats.battlesWon = (this.state.stats.battlesWon || 0) + 1;
      this.state.stats.killsSoldiers = (this.state.stats.killsSoldiers || 0) + killsSoldiers;
      this.state.stats.killsGenerals = (this.state.stats.killsGenerals || 0) + (info.foes ? info.foes.length : 0);

      var prevLeadLv = this.state.party[0] ? this.state.party[0].lv : 1;
      var leveled = [];
      (this.state.party || []).forEach(function (g) {
        if (!g || g.soldiers <= 0) return;
        g.exp = (g.exp || 0) + expGain;
        var didLv = false;
        while (g.lv < TSG.CONFIG.MAX_LEVEL && g.exp >= g.nextExp) {
          g.exp -= g.nextExp;
          g.lv++;
          TSG.recalcGeneral(g, self.state);
          didLv = true;
        }
        if (didLv) {
          g.soldiers = g.maxSoldiers;
          g.wounded = false;
          leveled.push(g.name + 'Lv' + g.lv);
        }
      });
      var reserveExp = Math.floor(expGain * 0.60);
      (this.state.reserves || []).forEach(function (r) {
        if (!r) return;
        r.wounded = false;
        r.exp = (r.exp || 0) + reserveExp;
        var didRLv = false;
        while (r.lv < TSG.CONFIG.MAX_LEVEL && r.exp >= r.nextExp) {
          r.exp -= r.nextExp;
          r.lv++;
          TSG.recalcGeneral(r, self.state);
          didRLv = true;
        }
        if (didRLv) {
          r.soldiers = r.maxSoldiers;
          leveled.push(r.name + '备Lv' + r.lv);
        }
      });
      if (this.state.party[0] && this.state.party[0].lv > prevLeadLv) {
        this.state.skillPoints = (this.state.skillPoints || 0) + (this.state.party[0].lv - prevLeadLv);
      }
      if (TSG.checkAchievements) TSG.checkAchievements(this.state);
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
      var lvTail = leveled.length > 0 ? (' · 升级:' + leveled.slice(0, 3).join('、')) : '';
      if (TSG.Game && TSG.Game.toast) {
        TSG.Game.toast('铁骑碾压！获经验 ' + expGain + '、黄金 ' + goldGain + '（80%免战）' + lvTail);
      }
    },

    tryMove: function (dx, dy, dirName) {
      if (this.mode !== 'explore' || this.moving) return false;
      this.dir = dirName;
      var nx = this.state.playerX + dx;
      var ny = this.state.playerY + dy;
      var ch = TSG.getTile(nx, ny);
      if (!TSG.isWalkableTile(ch)) return false;

      // 更新队列目标与平滑插值起点
      this.prevX = this.state.playerX;
      this.prevY = this.state.playerY;
      this.fromX = this.state.playerX;
      this.fromY = this.state.playerY;
      this.toX = nx;
      this.toY = ny;

      var newTrail = [];
      newTrail.push({
        x: this.prevX,
        y: this.prevY,
        prevX: this.trail[0] ? this.trail[0].x : this.prevX,
        prevY: this.trail[0] ? this.trail[0].y : this.prevY,
        dir: dirName,
      });
      for (var i = 0; i < 3; i++) {
        var cur = this.trail[i];
        var next = this.trail[i + 1];
        if (cur) {
          newTrail.push({
            x: cur.x,
            y: cur.y,
            prevX: next ? next.x : cur.x,
            prevY: next ? next.y : cur.y,
            dir: cur.dir || dirName,
          });
        }
      }
      this.trail = newTrail;

      this.moving = true;
      this.moveProgress = 0;
      this.stepFrame++;
      if (TSG.Audio) TSG.Audio.playSFX('step');
      return true;
    },

    tryOpenTreasureAt: function (tx, ty) {
      var tr = TSG.getTreasureAt ? TSG.getTreasureAt(tx, ty) : null;
      if (!tr) return false;
      this.state.openedTreasures = this.state.openedTreasures || {};
      if (this.state.openedTreasures[tr.id]) return false;
      this.state.openedTreasures[tr.id] = true;
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
      this.state.stats.treasuresFound = (this.state.stats.treasuresFound || 0) + 1;
      var msgs = [];
      var rewardTxt = [];
      if (tr.gold) {
        this.state.gold += tr.gold;
        rewardTxt.push('黄金 ' + tr.gold);
      }
      if (tr.itemId && TSG.ITEMS[tr.itemId]) {
        var it = TSG.ITEMS[tr.itemId];
        if (it.type === 'consumable') {
          this.state.items[tr.itemId] = (this.state.items[tr.itemId] || 0) + 1;
          rewardTxt.push('「' + it.name + '」');
        } else if (TSG.isEquipItem && TSG.isEquipItem(it)) {
          var slot = it.type;
          // 若队内有空槽位则直接装备，否则存入军械库
          var emptyG = this.state.party.find(function (g) {
            TSG.syncLegacyEquipFields(g);
            return !g.equip[slot];
          });
          if (emptyG) {
            emptyG.equip[slot] = tr.itemId;
            emptyG.equipPlus[slot] = 0;
            TSG.syncLegacyEquipFields(emptyG);
            TSG.recalcGeneral(emptyG, this.state);
            rewardTxt.push((it.hidden ? '秘宝「' : '「') + it.name + '」（已由 ' + emptyG.name + ' 穿戴）');
          } else {
            this.state.gearBag = this.state.gearBag || [];
            this.state.gearBag.push({ id: tr.itemId, plus: 0 });
            rewardTxt.push((it.hidden ? '秘宝「' : '「') + it.name + '」（已存入军械库）');
          }
        }
      }
      TSG.Audio.playSFX('treasure');
      msgs.push({
        speaker: tr.hidden ? '发现秘宝' : '开启宝箱',
        text: '发现了【' + tr.name + '】！获得：' + rewardTxt.join('、') + '！',
      });
      var newAch = TSG.checkAchievements ? TSG.checkAchievements(this.state) : [];
      if (newAch.length > 0) {
        TSG.Audio.playSFX('achievement');
        msgs.push({
          speaker: '战功成就',
          text: '成就解锁「' + newAch.map(function (a) { return a.name + '(' + a.rewardText + ')'; }).join('、') + '」！',
        });
      }
      this.playDialog(msgs);
      return true;
    },

    finishStep: function () {
      this.state.playerX = this.toX;
      this.state.playerY = this.toY;
      this.fromX = this.toX;
      this.fromY = this.toY;
      this.moving = false;
      var nx = this.state.playerX;
      var ny = this.state.playerY;
      var ch = TSG.getTile(nx, ny);

      this.stepsSinceBattle++;
      if (this.state.taxStepsLeft > 0) this.state.taxStepsLeft--;

      // 判定野外宝箱与隐藏神兵
      if (this.tryOpenTreasureAt(nx, ny)) return;

      // 判定地下迷宫入口
      var dg = (ch === 'D' && TSG.getDungeonAtWorld) ? TSG.getDungeonAtWorld(nx, ny) : null;
      if (dg) {
        this.stepsSinceBattle = 0;
        if (TSG.Audio) TSG.Audio.playSFX('enterTown');
        TSG.Game.enterDungeon(dg);
        return;
      }

      // 判定城池/关隘/村庄
      var town = TSG.getTownAt(nx, ny);
      if (town) {
        this.stepsSinceBattle = 0;
        var owner = this.state.townOwners[town.id] || town.defaultOwner;
        if (owner === this.state.factionId) {
          TSG.Audio.playSFX('enterTown');
          var enterTownNow = function () { TSG.Game.enterTown(town); };
          if (!this.triggerStoryFlowAtTown(town.id, enterTownNow)) {
            enterTownNow();
          }
        } else {
          var self = this;
          TSG.Audio.playSFX('confirm');
          this.pendingTown = town;
          this.confirmIdx = 0;
          var lines = (town.preDialog && town.preDialog.length)
            ? town.preDialog.slice()
            : [{ speaker: town.name, text: town.desc }];
          // 若尚未结识关羽、张飞且单人闯关清风寨，给出贴心提示
          var rb = this.state.recruitedBrothers || {};
          if (town.id === 'qingfeng' && (this.state.party || []).length < 3 && !rb.oathDone) {
            lines.unshift({ speaker: '刘备', text: '（单骑难破山寨……不妨先去桃园村结识张飞、涿郡寻访关羽，结义后再战也不迟！）' });
          }
          this.playDialog(lines, function () {
            self.mode = 'siegeConfirm';
            self.confirmIdx = 0;
          });
        }
        return;
      }

      // 踩雷遇敌
      if (this.stepsSinceBattle >= TSG.CONFIG.MIN_STEPS_BETWEEN_BATTLES) {
        var chance = TSG.CONFIG.ENCOUNTER_CHANCE_GRASS;
        if (ch === 'T') chance = TSG.CONFIG.ENCOUNTER_CHANCE_FOREST;
        else if (ch === '=' || ch === 'B') chance = TSG.CONFIG.ENCOUNTER_CHANCE_ROAD;
        if (Math.random() < chance) {
          this.stepsSinceBattle = 0;
          var foes = TSG.rollWildEncounter(nx, ny);
          // 刘备单人起步阶段限制野外遇敌为 1 名，确保能安全往返桃园村与涿郡
          if ((this.state.party || []).length <= 1 && foes.length > 1) {
            foes = foes.slice(0, 1);
          }
          var wildBg = 'plain';
          if (ch === 'T') wildBg = 'forest';
          else if (TSG.getTile && (TSG.getTile(nx - 1, ny) === '^' || TSG.getTile(nx + 1, ny) === '^' || TSG.getTile(nx, ny - 1) === '^' || TSG.getTile(nx, ny + 1) === '^')) {
            wildBg = 'mountain';
          }
          var zName = TSG.getZoneAt(nx, ny).name;
          var partyArr = this.state.party || [];
          var allyAvgLv = partyArr.reduce(function (s, g) { return s + (g ? g.lv : 1); }, 0) / Math.max(1, partyArr.length);
          var enemyAvgLv = foes.reduce(function (s, e) { return s + (e ? e.lv : 1); }, 0) / Math.max(1, foes.length);
          var encInfo = { foes: foes, wildBg: wildBg, zoneName: zName, allyAvgLv: Math.round(allyAvgLv), enemyAvgLv: Math.round(enemyAvgLv) };
          if (allyAvgLv - enemyAvgLv >= 5) {
            this.pendingCrush = encInfo;
            this.crushIdx = 0;
            this.mode = 'crushPrompt';
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
            return;
          }
          this.startNormalEncounter(encInfo);
        }
      }
    },

    update: function (dt, heldKeys) {
      if (this.mode !== 'explore') return;
      if (this.moving) {
        this.moveProgress += dt / this.moveDuration;
        if (this.moveProgress >= 1) {
          var overflow = this.moveProgress - 1;
          this.moveProgress = 0;
          this.finishStep();
          // 无缝衔接下一步，彻底消除卡顿
          if (this.mode === 'explore') {
            var started = false;
            if (heldKeys.up) started = this.tryMove(0, -1, 'up');
            else if (heldKeys.down) started = this.tryMove(0, 1, 'down');
            else if (heldKeys.left) started = this.tryMove(-1, 0, 'left');
            else if (heldKeys.right) started = this.tryMove(1, 0, 'right');
            if (started) this.moveProgress = Math.min(0.45, overflow);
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
      if (this.mode === 'dialog') {
        if (action === 'confirm' || action === 'cancel') {
          TSG.Audio.playSFX('cursor');
          this.dialogQueue.shift();
          if (this.dialogQueue.length === 0) {
            var dcb = this.afterDialog;
            this.afterDialog = null;
            this.mode = 'explore';
            if (dcb) dcb();
          }
        }
        return;
      }

      if (this.mode === 'siegeConfirm') {
        var preBrList = (TSG.Branch && typeof TSG.Branch.getAvailableForTown === 'function' && this.pendingTown)
          ? TSG.Branch.getAvailableForTown(this.state, this.pendingTown.id, true)
          : [];
        var preBr = preBrList[0] || null;
        var optCount = preBr ? 3 : 2;
        if (this.confirmIdx >= optCount) this.confirmIdx = 0;
        if (action === 'up') {
          this.confirmIdx = (this.confirmIdx - 1 + optCount) % optCount;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.confirmIdx = (this.confirmIdx + 1) % optCount;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'left' || action === 'right' || action === 'quickForm') {
          var fOrd = TSG.FORMATION_ORDER || ['san'];
          var avForms = fOrd.filter(function (fid) {
            var f = TSG.FORMATIONS && TSG.FORMATIONS[fid];
            if (!f) return false;
            var lead = TSG.WorldScene.state.party[0];
            var st = TSG.WorldScene.getStrategist();
            return (!f.unlockLv || (lead && lead.lv >= f.unlockLv)) && (!f.minInt || (st && TSG.getGeneralInt(st) >= f.minInt));
          });
          if (avForms.length > 0) {
            var curFi = avForms.indexOf(this.state.formation);
            var step = action === 'left' ? -1 : 1;
            this.state.formation = avForms[(curFi + step + avForms.length) % avForms.length];
            TSG.Audio.playSFX('cursor');
          }
        } else if (action === 'cancel') {
          TSG.Audio.playSFX('cancel');
          this.moving = false;
          this.moveProgress = 0;
          this.state.playerX = this.prevX;
          this.state.playerY = this.prevY;
          this.fromX = this.prevX;
          this.fromY = this.prevY;
          this.toX = this.prevX;
          this.toY = this.prevY;
          this.pendingTown = null;
          this.mode = 'explore';
        } else if (action === 'confirm') {
          if (this.confirmIdx === 0 && this.pendingTown) TSG.Audio.playSFX('ui_seal');
          else TSG.Audio.playSFX('confirm');
          var pt = this.pendingTown;
          this.pendingTown = null;
          this.moving = false;
          this.moveProgress = 0;
          if (preBr && this.confirmIdx === 1 && pt) {
            this.mode = 'explore';
            TSG.Branch.start(this.state, preBr.id, null, { returnScene: 'world', returnTown: pt });
          } else if (this.confirmIdx === 0 && pt) {
            var enemies = pt.garrison.map(function (entry) {
              return TSG.createGeneral(entry.id, entry.lv);
            });
            this.mode = 'explore';
            TSG.Game.startBattle(enemies, {
              isSiege: true,
              townId: pt.id,
              bgType: (pt.id === 'chibi' || pt.id === 'jiangxia') ? 'water' : 'siege',
              sceneSource: 'siege',
              introText: '攻打「' + pt.name + '」决战开始！（推荐 Lv.' + (pt.recLv || 1) + '）',
            });
          } else {
            this.state.playerX = this.prevX;
            this.state.playerY = this.prevY;
            this.fromX = this.prevX;
            this.fromY = this.prevY;
            this.toX = this.prevX;
            this.toY = this.prevY;
            this.mode = 'explore';
          }
        }
        return;
      }

      if (this.mode === 'message') {
        if (action === 'confirm' || action === 'cancel') {
          var cb = this.afterMsg;
          this.afterMsg = null;
          this.mode = 'explore';
          if (cb) cb();
        }
        return;
      }

      if (this.mode === 'crushPrompt') {
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
          this.crushIdx = this.crushIdx === 0 ? 1 : 0;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          var encCancel = this.pendingCrush;
          this.pendingCrush = null;
          this.mode = 'explore';
          if (TSG.Audio) TSG.Audio.playSFX('confirm');
          this.startNormalEncounter(encCancel);
        } else if (action === 'confirm') {
          if (this.crushIdx === 0) {
            this.executeAutoCrush();
          } else {
            var encFight = this.pendingCrush;
            this.pendingCrush = null;
            this.mode = 'explore';
            if (TSG.Audio) TSG.Audio.playSFX('confirm');
            this.startNormalEncounter(encFight);
          }
        }
        return;
      }

      if (this.mode === 'fastTravel') {
        var ftList = this.getOwnedTownList();
        if (ftList.length === 0) { this.mode = 'explore'; return; }
        if (action === 'up') { this.fastTravelIdx = (this.fastTravelIdx - 1 + ftList.length) % ftList.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.fastTravelIdx = (this.fastTravelIdx + 1) % ftList.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'explore'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var ftTown = ftList[this.fastTravelIdx];
          if (ftTown) {
            this.mode = 'explore';
            TSG.Game.fastTravelToTown(ftTown.id);
          }
        }
        return;
      }

      if (this.mode === 'explore') {
        if (action === 'minimap') {
          this.showMinimap = !this.showMinimap;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'fastTravel') {
          this.openFastTravel();
        } else if (action === 'cancel') {
          this.mode = 'menu';
          this.menuIdx = 0;
          TSG.Audio.playSFX('confirm');
        } else if (action === 'confirm') {
          var px = this.state.playerX;
          var py = this.state.playerY;
          var fdx = this.dir === 'left' ? -1 : (this.dir === 'right' ? 1 : 0);
          var fdy = this.dir === 'up' ? -1 : (this.dir === 'down' ? 1 : 0);
          if (this.tryOpenTreasureAt(px, py) || this.tryOpenTreasureAt(px + fdx, py + fdy)) {
            return;
          }
          var t = TSG.getTownAt(px, py);
          if (t) {
            var owner = this.state.townOwners[t.id] || t.defaultOwner;
            if (owner === this.state.factionId) TSG.Game.enterTown(t);
            return;
          }
          var dgAt = (TSG.getTile(px, py) === 'D' && TSG.getDungeonAtWorld) ? TSG.getDungeonAtWorld(px, py) : null;
          if (dgAt) {
            if (TSG.Audio) TSG.Audio.playSFX('enterTown');
            TSG.Game.enterDungeon(dgAt);
          }
        }
        return;
      }

      if (this.mode === 'status' || this.mode === 'achievements' || this.mode === 'map') {
        if (action === 'cancel' || action === 'confirm') {
          this.mode = 'menu';
          TSG.Audio.playSFX('cancel');
        }
        return;
      }

      if (this.mode === 'skillTree') {
        var bCountW = TSG.TREE_BRANCHES.length;
        var brCurW = TSG.SKILL_TREE[TSG.TREE_BRANCHES[this.treeBranch]];
        var tCountW = (brCurW && brCurW.nodes) ? brCurW.nodes.length : 4;
        if (action === 'left') { this.treeBranch = (this.treeBranch + bCountW - 1) % bCountW; TSG.Audio.playSFX('cursor'); }
        else if (action === 'right') { this.treeBranch = (this.treeBranch + 1) % bCountW; TSG.Audio.playSFX('cursor'); }
        else if (action === 'up') { this.treeTier = (this.treeTier + tCountW - 1) % tCountW; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.treeTier = (this.treeTier + 1) % tCountW; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var br = TSG.SKILL_TREE[TSG.TREE_BRANCHES[this.treeBranch]];
          var nd = br && br.nodes[this.treeTier];
          if (nd && TSG.unlockTreeNode(this.state, nd.id)) {
            TSG.Audio.playSFX('levelUp');
          } else {
            TSG.Audio.playSFX('cancel');
          }
        }
        return;
      }

      if (this.mode === 'loadSlot') {
        var slotOrder = ['auto', 1, 2, 3];
        if (action === 'up') { this.subIdx = (this.subIdx + 3) % 4; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % 4; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var loaded = TSG.Save.load(slotOrder[this.subIdx]);
          if (loaded) {
            TSG.Audio.playSFX('confirm');
            TSG.Game.loadState(loaded);
          } else {
            TSG.Audio.playSFX('cancel');
            this.say('该栏位暂无存档。');
          }
        }
        return;
      }

      if (this.mode === 'equip') {
        var ui = this.equipUI;
        var slots = TSG.EQUIP_SLOTS;
        var party = this.state.party;
        var gen = party[ui.genIdx] || party[0];
        TSG.syncLegacyEquipFields(gen);
        var curSlot = slots[ui.slotIdx];
        var bag = this.state.gearBag = this.state.gearBag || [];
        var matching = bag.map(function (entry, idx) {
          return { entry: entry, idx: idx, item: TSG.ITEMS[entry.id] };
        }).filter(function (x) { return x.item && x.item.type === curSlot; });

        if (ui.focus === 'gen') {
          if (action === 'up') { ui.genIdx = (ui.genIdx - 1 + party.length) % party.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.genIdx = (ui.genIdx + 1) % party.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'slot'; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'slot') {
          if (action === 'up') { ui.slotIdx = (ui.slotIdx - 1 + slots.length) % slots.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.slotIdx = (ui.slotIdx + 1) % slots.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'bag'; ui.bagIdx = 0; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'gen'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'bag') {
          var bLen = matching.length + 1;
          if (action === 'up') { ui.bagIdx = (ui.bagIdx - 1 + bLen) % bLen; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.bagIdx = (ui.bagIdx + 1) % bLen; TSG.Audio.playSFX('cursor'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'slot'; TSG.Audio.playSFX('cancel'); }
          else if (action === 'confirm') {
            var oldId = gen.equip[curSlot];
            var oldPlus = gen.equipPlus[curSlot] || 0;
            if (ui.bagIdx < matching.length) {
              var picked = matching[ui.bagIdx];
              bag.splice(picked.idx, 1);
              if (oldId) bag.push({ id: oldId, plus: oldPlus });
              gen.equip[curSlot] = picked.entry.id;
              gen.equipPlus[curSlot] = picked.entry.plus || 0;
              TSG.Audio.playSFX('buy');
            } else if (oldId) {
              bag.push({ id: oldId, plus: oldPlus });
              gen.equip[curSlot] = null;
              gen.equipPlus[curSlot] = 0;
              TSG.Audio.playSFX('cancel');
            }
            TSG.syncLegacyEquipFields(gen);
            TSG.recalcGeneral(gen, this.state);
            ui.focus = 'slot';
            ui.bagIdx = 0;
          }
        }
        return;
      }

      if (this.mode === 'menu') {
        var len = 10;
        if (action === 'up') { this.menuIdx = (this.menuIdx - 1 + len) % len; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.menuIdx = (this.menuIdx + 1) % len; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'explore'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          if (this.menuIdx === 0) {
            this.mode = 'status';
          } else if (this.menuIdx === 1) {
            this.mode = 'equip';
            this.equipUI = { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 };
          } else if (this.menuIdx === 2) {
            this.mode = 'skillTree';
            this.treeBranch = 0;
            this.treeTier = 0;
          } else if (this.menuIdx === 3) {
            this.mode = 'achievements';
          } else if (this.menuIdx === 4) {
            if (this.state.sp < 4) {
              this.say('策略点不足（需要4点）！');
              return;
            }
            this.state.sp -= 4;
            this.state.party.forEach(function (g) {
              if (g.soldiers > 0) g.soldiers = Math.min(g.maxSoldiers, g.soldiers + 450);
            });
            TSG.Audio.playSFX('heal');
            this.say('施展野外赤心计（-4SP），全军各恢复 450 兵力！');
          } else if (this.menuIdx === 5) {
            var forms = TSG.FORMATION_ORDER.map(function (id) { return TSG.FORMATIONS[id]; });
            var curIdx = forms.findIndex(function (f) { return f.id === TSG.WorldScene.state.formation; });
            var st = this.getStrategist();
            var nextForm = forms[0];
            for (var i = 1; i <= forms.length; i++) {
              var cand = forms[(curIdx + i) % forms.length];
              if (cand.unlockLv <= (st ? st.lv : 1) && cand.minInt <= (st ? st.int : 0)) {
                nextForm = cand;
                break;
              }
            }
            this.state.formation = nextForm.id;
            this.say('切换阵型为「' + nextForm.name + '」：' + nextForm.desc);
          } else if (this.menuIdx === 6) {
            this.mode = 'map';
          } else if (this.menuIdx === 7) {
            var ok = TSG.Save.save(1, this.state);
            this.say(ok ? '已快速存档至栏位 1！' : '存档失败。');
          } else if (this.menuIdx === 8) {
            this.mode = 'loadSlot';
            this.subIdx = 0;
          } else if (this.menuIdx === 9) {
            TSG.Game.goTitle();
          }
        }
      }
    },

    render: function (ctx) {
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var time = Date.now();
      var t = this.moving ? Math.min(1, this.moveProgress) : 0;

      // 领队平滑世界像素坐标
      var leaderWX = this.moving ? (this.fromX + (this.toX - this.fromX) * t) * T : this.state.playerX * T;
      var leaderWY = this.moving ? (this.fromY + (this.toY - this.fromY) * t) * T : this.state.playerY * T;

      // 60fps 平滑像素卷轴摄像机（Math.round 避免1px裂缝）
      var maxCamX = TSG.MAP_WIDTH * T - W;
      var maxCamY = TSG.MAP_HEIGHT * T - H;
      var camPxX = Math.round(Math.max(0, Math.min(maxCamX, leaderWX - W / 2 + T / 2)));
      var camPxY = Math.round(Math.max(0, Math.min(maxCamY, leaderWY - H / 2 + T / 2)));

      var startCol = Math.max(0, Math.floor(camPxX / T));
      var endCol = Math.min(TSG.MAP_WIDTH - 1, Math.ceil((camPxX + W) / T));
      var startRow = Math.max(0, Math.floor(camPxY / T));
      var endRow = Math.min(TSG.MAP_HEIGHT - 1, Math.ceil((camPxY + H) / T));

      // 绘制大地图瓦片（平滑像素偏移）并收集据点/地宫文字标签以便置顶绘制
      var mapLabels = [];
      for (var my = startRow; my <= endRow; my++) {
        for (var mx = startCol; mx <= endCol; mx++) {
          var sx = mx * T - camPxX;
          var sy = my * T - camPxY;
          var ch = TSG.getTile(mx, my);
          var tw = (ch === 'C' || ch === 'G' || ch === 'V') ? TSG.getTownAt(mx, my) : null;
          var owner = tw ? (this.state.townOwners[tw.id] || tw.defaultOwner) : null;
          ren.drawTile(ctx, ch, sx, sy, time, owner, mx, my, tw);
          if (tw) {
            mapLabels.push({
              text: tw.name,
              cx: sx + T / 2,
              y: sy + T + 1,
              color: '#E6DEC8',
              borderColor: owner === this.state.factionId ? 'rgba(90, 143, 123, 0.75)' : 'rgba(200, 162, 82, 0.55)',
            });
          }
          if (ch === 'D' && TSG.getDungeonAtWorld) {
            var dgLabel = TSG.getDungeonAtWorld(mx, my);
            if (dgLabel) {
              mapLabels.push({
                text: '[地宫]' + dgLabel.name,
                cx: sx + T / 2,
                y: sy + T + 1,
                color: '#C8A252',
                borderColor: 'rgba(200, 162, 82, 0.65)',
              });
            }
          }
          var tr = TSG.getTreasureAt ? TSG.getTreasureAt(mx, my) : null;
          if (tr && ren.drawTreasure) {
            var opened = !!(this.state.openedTreasures && this.state.openedTreasures[tr.id]);
            var dPlayer = Math.hypot(mx - this.state.playerX, my - this.state.playerY);
            ren.drawTreasure(ctx, sx, sy, tr, opened, time, dPlayer);
          } else {
            // 丰富大地图地貌景致（纯视觉装饰，零碰撞影响）
            var hSc = ((mx * 73856093) ^ (my * 19349663)) >>> 0;
            if (ch === 'T' && Math.abs(mx - 324) <= 14 && Math.abs(my - 30) <= 12) {
              // 桃园粉樱花簇
              ctx.fillStyle = '#f9a8d4';
              ctx.fillRect(sx + 6, sy + 5, 6, 4);
              ctx.fillRect(sx + 18, sy + 8, 5, 4);
              ctx.fillStyle = '#fce7f3';
              ctx.fillRect(sx + 10, sy + 12, 4, 3);
            } else if (ch === '.' && !tr) {
              // 村庄近郊农田麦浪
              var nearVillage = (mx >= 316 && mx <= 332 && my >= 23 && my <= 37) ||
                (mx >= 280 && mx <= 296 && my >= 27 && my <= 39) ||
                (mx >= 340 && mx <= 356 && my >= 39 && my <= 51);
              if (nearVillage && (hSc % 7 === 0)) {
                var sway = Math.floor(time / 500 + mx) % 2;
                ctx.fillStyle = '#b7953b';
                ctx.fillRect(sx + 4, sy + 8, 24, 4);
                ctx.fillRect(sx + 4, sy + 16, 24, 4);
                ctx.fillStyle = '#e6c864';
                ctx.fillRect(sx + 6 + sway, sy + 8, 8, 2);
                ctx.fillRect(sx + 14 - sway, sy + 16, 8, 2);
              } else if (hSc % 11 === 0) {
                // 平原野花与路边碎石
                ctx.fillStyle = (hSc % 22 === 0) ? '#fef08a' : '#f1f5f9';
                ctx.fillRect(sx + (hSc % 20) + 5, sy + ((hSc >> 4) % 18) + 6, 3, 3);
                ctx.fillStyle = '#86efac';
                ctx.fillRect(sx + (hSc % 20) + 5, sy + ((hSc >> 4) % 18) + 9, 3, 2);
              } else if (hSc % 17 === 0) {
                ctx.fillStyle = '#8b857a';
                ctx.fillRect(sx + 10, sy + 18, 5, 3);
                ctx.fillRect(sx + 16, sy + 20, 3, 2);
              }
            } else if (ch === '~' && (hSc % 29 === 0)) {
              // 江河湖面帆影（缓慢上下轻晃）
              var bob = Math.floor(time / 480 + mx) % 2;
              ctx.fillStyle = '#5c3a21';
              ctx.fillRect(sx + 9, sy + 18 + bob, 14, 4);
              ctx.fillStyle = '#e6dec8';
              ctx.fillRect(sx + 14, sy + 8 + bob, 6, 10);
              ctx.fillStyle = '#c8a252';
              ctx.fillRect(sx + 13, sy + 7 + bob, 2, 12);
            } else if (ch === '^' && (hSc % 31 === 0)) {
              // 山岭间古烽火台微景
              ctx.fillStyle = '#6b5e50';
              ctx.fillRect(sx + 11, sy + 9, 10, 10);
              ctx.fillStyle = '#a89f91';
              ctx.fillRect(sx + 10, sy + 8, 12, 3);
              var bf = Math.floor(time / 220 + mx) % 2;
              ctx.fillStyle = bf ? '#ff8a24' : '#ffd85a';
              ctx.fillRect(sx + 14, sy + 4, 4, 4);
            }
          }
        }
      }

      // 若在桃园近郊，飘散柔和粉色花瓣
      if (Math.abs(this.state.playerX - 324) <= 18 && Math.abs(this.state.playerY - 30) <= 16) {
        ctx.fillStyle = 'rgba(249, 168, 212, 0.72)';
        for (var ptI = 0; ptI < 8; ptI++) {
          var ppx = ((ptI * 127 + Math.floor(time / 28)) % (W + 40)) - 20;
          var ppy = ((ptI * 83 + Math.floor(time / 36)) % (H - 80)) + 48;
          ctx.fillRect(ppx, ppy, 3, 2);
        }
      }

      // 绘制经典吞食天地排队行军队列（平滑插值随行）
      var fac = TSG.FACTIONS[this.state.factionId];
      var fCol = fac ? fac.color : C.shu;
      for (var pi = this.state.party.length - 1; pi >= 1; pi--) {
        var follower = this.state.party[pi];
        var tPos = this.trail[pi - 1];
        if (!tPos) continue;
        var fwx = this.moving ? ((tPos.prevX + (tPos.x - tPos.prevX) * t) * T) : (tPos.x * T);
        var fwy = this.moving ? ((tPos.prevY + (tPos.y - tPos.prevY) * t) * T) : (tPos.y * T);
        var fx = Math.round(fwx - camPxX);
        var fy = Math.round(fwy - camPxY);
        if (fx > -T && fy > -T && fx < W && fy < H) {
          ren.drawPlayerSprite(ctx, fx, fy, tPos.dir || this.dir, this.stepFrame + pi, follower.color || fCol, follower, this.moving);
        }
      }
      var leader = this.state.party[0] || { id: 'liubei', color: fCol, accent: '#ffd85a' };
      var px = Math.round(leaderWX - camPxX);
      var py = Math.round(leaderWY - camPxY);
      ren.drawPlayerSprite(ctx, px, py, this.dir, this.stepFrame, fCol, leader, this.moving);

      // 置顶绘制据点/村庄/地宫名牌，避免被相邻瓦片或行军队列遮挡截断
      if (mapLabels.length > 0) {
        ctx.save();
        ctx.font = 'bold 12px ' + TSG.CONFIG.FONT;
        for (var li = 0; li < mapLabels.length; li++) {
          var lbl = mapLabels[li];
          var textW = 0;
          if (ctx.measureText) {
            var mm = ctx.measureText(lbl.text);
            if (mm && typeof mm.width === 'number') textW = mm.width;
          }
          if (!textW) {
            for (var ciL = 0; ciL < lbl.text.length; ciL++) {
              textW += lbl.text.charCodeAt(ciL) > 127 ? 12 : 7.2;
            }
          }
          var pillW = Math.ceil(textW) + 10;
          var pillH = 16;
          var pillX = Math.max(4, Math.min(W - pillW - 4, Math.round(lbl.cx - pillW / 2)));
          var pillY = Math.max(48, Math.min(H - pillH - 4, Math.round(lbl.y)));
          ctx.fillStyle = 'rgba(14, 13, 12, 0.78)';
          ctx.fillRect(pillX, pillY, pillW, pillH);
          ctx.strokeStyle = lbl.borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1);
          ren.drawText(ctx, lbl.text, pillX + pillW / 2, pillY + 2, lbl.color, 12, 'center', true);
        }
        ctx.restore();
      }

      // 飘动的高空像素云影（单路径非重叠分层矩形，彻底消除半透明叠缝）
      var clShift = Math.floor(time / 55) % (W + 280);
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 36, 0.08)';
      ctx.beginPath();
      for (var ci = 0; ci < 3; ci++) {
        var cpx = ((ci * 390 + clShift) % (W + 280)) - 150;
        var cpy = 132 + ci * 162;
        ctx.rect(cpx + 28, cpy - 16, 72, 16);
        ctx.rect(cpx, cpy, 128, 22);
        ctx.rect(cpx + 18, cpy + 22, 92, 12);
      }
      ctx.fill();
      ctx.restore();

      // 顶部状态条（墨底遮罩 + 安全内边距）
      ren.drawBox(ctx, 6, 6, W - 12, 40);
      var owned = Object.keys(this.state.townOwners).filter(function (k) {
        return TSG.TOWNS[k] && TSG.WorldScene.state.townOwners[k] === TSG.WorldScene.state.factionId;
      }).length;
      var totalTowns = Object.keys(TSG.TOWNS).length;
      var st = this.getStrategist();
      var ch = TSG.CHAPTERS[this.state.chapterIdx || 0] || TSG.CHAPTERS[0];
      var targetNames = ch.targets.filter(function (tid) {
        return TSG.WorldScene.state.townOwners[tid] !== TSG.WorldScene.state.factionId;
      }).map(function (tid) {
        var tw = TSG.TOWNS[tid];
        return tw.name + '(Lv' + (tw.recLv || 1) + ')';
      }).join('、') || '全达成';
      var rbHud = this.state.recruitedBrothers;
      if (rbHud && !rbHud.oathDone && (this.state.chapterIdx || 0) === 0) {
        var missB = [];
        if (!rbHud.zhangfei) missB.push('张飞(桃园)');
        if (!rbHud.guanyu) missB.push('关羽(涿郡)');
        if (missB.length > 0) targetNames = '结识' + missB.join('/');
      }
      if (targetNames.length > 20) targetNames = targetNames.slice(0, 19) + '…';
      ren.drawText(ctx, '第' + ch.num + '章·' + ch.year + ' ' + ch.title, 18, 17, C.gold, 13, 'left', true);
      ren.drawText(ctx, '目标:' + targetNames, 198, 17, C.danger, 12);
      ren.drawText(ctx, '金:' + this.state.gold, 412, 17, C.gold, 13);
      ren.drawText(ctx, 'SP:' + this.state.sp + '/' + TSG.getMaxSP(st, this.state), 494, 17, C.spBlue, 13);
      ren.drawText(ctx, '城:' + owned + '/' + totalTowns, 588, 17, C.hpGreen, 13);
      // P3-2 · 野外遇敌警戒条（青玉 → 暗金 → 朱砂）
      var dRatio = Math.min(1, this.stepsSinceBattle / 28);
      var dCol = dRatio >= 0.8 ? '#B83B2A' : (dRatio >= 0.5 ? '#C8A252' : '#5A8F7B');
      ren.drawText(ctx, '敌情', 654, 18, C.dim, 11, 'left', false);
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(682, 20, 52, 10);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(682.5, 20.5, 51, 9);
      ctx.fillStyle = dCol;
      ctx.fillRect(684, 22, Math.round(48 * dRatio), 6);
      ren.drawText(ctx, '[T]驿 [Tab]图 [X]单', W - 16, 18, C.text, 12, 'right');

      // 右上角可开关大地图迷你缩略图
      if (this.mode === 'explore' && this.showMinimap && ren.drawMinimap) {
        ren.drawMinimap(ctx, W - 180, 52, 168, 120, this.state);
      }

      // 左上 [史期] 简报条已按玩家反馈移除，避免剧透并保持大地图视野清爽

      // 左下角地宫携带词条紧凑提示条
      var wCave = (TSG.Buffs ? TSG.Buffs.getActive(this.state, { stackGroup: 'dungeon' }) : (this.state.caveEffects || [])).filter(function (e) { return e && e.battlesLeft > 0; });
      if (wCave.length > 0 && this.mode === 'explore') {
        var approxW = function (s, sz) {
          var w = 0;
          for (var k = 0; k < s.length; k++) w += s.charCodeAt(k) > 127 ? sz : sz * 0.6;
          return w;
        };
        var totalW = 62;
        var segs = [];
        wCave.forEach(function (ef, idx) {
          var def = TSG.ROGUE_EFFECTS && TSG.ROGUE_EFFECTS[ef.id];
          if (!def) return;
          var isCurse = def.kind === 'debuff';
          var label = (isCurse ? '[咒]' : '') + def.name + '(' + ef.battlesLeft + '战)';
          if (idx > 0) totalW += approxW(' · ', 12);
          totalW += approxW(label, 12) + 4;
          segs.push({ label: label, isCurse: isCurse });
        });
        var boxW = Math.min(W - 24, Math.ceil(totalW + 20));
        ren.drawBox(ctx, 10, H - 36, boxW, 28);
        var cx = 20;
        ren.drawText(ctx, '词条：', cx, H - 28, C.gold, 12, 'left', true);
        cx += 44;
        segs.forEach(function (sg, idx) {
          if (idx > 0) {
            ren.drawText(ctx, ' · ', cx, H - 28, '#8a95bd', 12, 'left', false);
            cx += approxW(' · ', 12);
          }
          ren.drawText(ctx, sg.label, cx, H - 28, sg.isCurse ? '#f080ff' : '#8ce8ff', 12, 'left', true);
          cx += approxW(sg.label, 12) + 4;
        });
      }

      // 右下角常驻军令/风物补给/骄心/哀兵必胜紧凑角标（P2-1 / P2-3）
      if (this.mode === 'explore') {
        var brParts = [];
        if (TSG.Hubris) {
          var hv = TSG.Hubris.getValue(this.state);
          var ht = TSG.Hubris.getTier(hv);
          brParts.push({ text: '骄心:' + hv + (ht.id !== 'safe' ? '(' + ht.label + ')' : ''), color: ht.color });
        }
        if (TSG.Buffs && TSG.BUFF_DEFS) {
          if (TSG.Buffs.has(this.state, 'aibing_bisheng')) {
            brParts.push({ text: '[哀兵必胜]', color: '#5A8F7B' });
          }
        }
        if (brParts.length > 0) {
          var approxW2 = function (s, sz) {
            var w = 0;
            for (var k = 0; k < s.length; k++) w += s.charCodeAt(k) > 127 ? sz : sz * 0.6;
            return w;
          };
          var fullStr = brParts.map(function (p) { return p.text; }).join(' ');
          var bw = Math.min(540, Math.ceil(approxW2(fullStr, 12) + 26));
          ren.drawBox(ctx, W - bw - 10, H - 36, bw, 28);
          var rxCursor = W - 22;
          for (var bi = brParts.length - 1; bi >= 0; bi--) {
            var part = brParts[bi];
            ren.drawText(ctx, part.text, rxCursor, H - 28, part.color, 12, 'right', true);
            rxCursor -= approxW2(part.text, 12) + 10;
          }
        }
      }

      // 弹窗覆盖层
      if (this.mode === 'menu') {
        ren.drawMenu(ctx, 20, 62, 236, 366, [
          '队伍状态', '装备换装(6格)', '军略技能树', '战功成就', '野外恢复(4SP)', '切换阵型', '天下大势图', '快速存档', '读取存档', '返回标题',
        ], this.menuIdx, { lineH: 34, size: 15 });
      } else if (this.mode === 'equip') {
        ren.drawEquipScreen(ctx, 44, 52, W - 88, H - 104, this.state, this.equipUI);
      } else if (this.mode === 'skillTree') {
        ren.drawSkillTree(ctx, 44, 52, W - 88, H - 104, this.state, this.treeBranch, this.treeTier);
      } else if (this.mode === 'achievements') {
        var stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 };
        var ulk = this.state.unlockedAchievements || {};
        var achs = TSG.ACHIEVEMENTS || [];
        ren.drawBox(ctx, 40, 48, W - 80, H - 96);
        ren.drawText(ctx, '战功成就与永久加成（共 ' + achs.length + ' 项）', W / 2, 66, C.gold, 20, 'center', true);
        ren.drawText(
          ctx,
          '歼敌: ' + (stats.killsSoldiers || 0) + '兵 / ' + (stats.killsGenerals || 0) + '将   胜场: ' + (stats.battlesWon || 0) + '   迷宫: ' + Object.keys(this.state.clearedDungeons || {}).length + '/7   事件: ' + (stats.eventsTriggered || 0),
          W / 2, 92, '#9ae6b4', 12, 'center'
        );
        var colW = Math.floor((W - 140) / 2);
        achs.forEach(function (a, i) {
          var col = i % 2;
          var row = Math.floor(i / 2);
          var ax = 64 + col * (colW + 16);
          var ay = 118 + row * 44;
          var ok = !!ulk[a.id];
          ren.drawText(ctx, (ok ? '★ ' : '○ ') + a.name + '  (' + a.rewardText + ')', ax, ay, ok ? C.gold : '#8a95bd', 13, 'left', ok);
          ren.drawText(ctx, a.desc + (ok ? ' [已生效]' : ''), ax + 16, ay + 18, ok ? '#7dffab' : '#687088', 11);
        });
        ren.drawText(ctx, '按 X / Enter 返回', W / 2, H - 68, C.dim, 14, 'center');
      } else if (this.mode === 'status') {
        ren.drawBox(ctx, 56, 52, W - 112, H - 104);
        ren.drawText(ctx, '出阵武将一览（阵型：' + TSG.FORMATIONS[this.state.formation].name + '   后备名将：' + (this.state.reserves ? this.state.reserves.length : 0) + '人）', W / 2, 70, C.gold, 18, 'center', true);
        var wSyns = TSG.getActiveSynergies ? TSG.getActiveSynergies(this.state.party) : [];
        var wSynLine = wSyns.length > 0
          ? ('激活羁绊：' + wSyns.map(function (s) { return '「' + s.name + '」' + s.desc; }).join('  ·  '))
          : '激活羁绊：暂无（可回城在编成所调整阵容与前/中/后阵位）';
        ren.drawText(ctx, wSynLine.length > 68 ? (wSynLine.slice(0, 68) + '…') : wSynLine, W / 2, 96, wSyns.length > 0 ? '#fbbf24' : '#9aa4c8', 12, 'center', wSyns.length > 0);
        this.state.party.forEach(function (g, i) {
          TSG.syncLegacyEquipFields(g);
          var y = 122 + i * 80;
          var eqSummary = TSG.EQUIP_SLOTS.map(function (sl) {
            var id = g.equip[sl];
            return id && TSG.ITEMS[id] ? (TSG.ITEMS[id].name + (g.equipPlus[sl] ? '+' + g.equipPlus[sl] : '')) : '-';
          }).join(' / ');
          var rkTag = (g.rank && TSG.getRankMeta) ? (' [' + TSG.getRankMeta(g).name + ']') : '';
          var rKey = TSG.getSlotRow ? TSG.getSlotRow(i) : (i <= 1 ? 'front' : (i === 2 ? 'mid' : 'back'));
          var rMeta = (TSG.ROW_SLOTS && TSG.ROW_SLOTS[rKey]) || { name: '前锋', color: '#f59e0b' };
          var roleMeta = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          var passMeta = TSG.getGeneralPassive ? TSG.getGeneralPassive(g.id) : null;
          var tm = g.temper || { blade: 0, guard: 0, swift: 0, mind: 0 };
          var tmTxt = '磨炼:刃+' + tm.blade + '/骨+' + tm.guard + '/步+' + tm.swift + '/谋+' + tm.mind;
          if (ren.drawPortrait) ren.drawPortrait(ctx, 84, y, 60, g);
          ren.drawText(ctx, '[' + rMeta.name + ']', 156, y, rMeta.color || '#f59e0b', 13, 'left', true);
          ren.drawText(ctx, g.name + rkTag + (g.id === TSG.WorldScene.state.strategistId ? ' [军师]' : '') + (roleMeta ? ('  ' + roleMeta.name) : '') + '  Lv.' + g.lv, 212, y, C.gold, 14, 'left', true);
          ren.drawText(ctx, '兵 ' + g.soldiers + '/' + g.maxSoldiers + '  攻' + TSG.getGeneralAtk(g) + ' 防' + TSG.getGeneralDef(g) + ' 智' + TSG.getGeneralInt(g) + ' 速' + TSG.getGeneralSpd(g), 156, y + 21, '#e2e8ff', 12);
          ren.drawText(ctx, (passMeta ? ('被动【' + passMeta.name + '】' + passMeta.desc) : (roleMeta ? roleMeta.desc : '')), 156, y + 39, '#8ce8ff', 11);
          ren.drawText(ctx, tmTxt + '  |  ' + eqSummary, 156, y + 56, '#9ae6b4', 10);
          ren.drawBar(ctx, 628, y + 4, 240, 9, g.soldiers / g.maxSoldiers, C.hpGreen);
        });
        ren.drawText(ctx, '按 X / Enter 返回', W / 2, H - 74, C.dim, 14, 'center');
      } else if (this.mode === 'map') {
        ren.drawStrategicMap(ctx, 56, 56, W - 112, H - 112, this.state);
      } else if (this.mode === 'loadSlot') {
        var slots = ['auto', 1, 2, 3].map(function (s) {
          var sum = TSG.Save.getSummary(s);
          var lbl = s === 'auto' ? '自动档' : ('栏位' + s);
          return sum
            ? (lbl + ': 第' + sum.chapterNum + '章 ' + sum.chapterTitle + '  ' + sum.owned + '/' + sum.totalTowns + '城')
            : (lbl + ': 空');
        });
        ren.drawMenu(ctx, W / 2 - 210, 170, 420, 224, slots, this.subIdx, { lineH: 46, size: 15 });
      } else if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        var speakerGen = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(line.speaker) : null;
        if (!speakerGen && TSG.GENERALS) {
          var gKeys = Object.keys(TSG.GENERALS);
          for (var gi = 0; gi < gKeys.length; gi++) {
            if (TSG.GENERALS[gKeys[gi]].name === line.speaker) {
              speakerGen = TSG.GENERALS[gKeys[gi]];
              break;
            }
          }
        }
        ren.drawBox(ctx, 20, H - 154, W - 40, 134);
        var textX = 44;
        var maxW = W - 108;
        if (speakerGen && ren.drawPortrait) {
          ren.drawPortrait(ctx, 38, H - 134, 92, speakerGen);
          textX = 148;
          maxW = W - 208;
        }
        ren.drawText(ctx, '【' + line.speaker + '】', textX, H - 136, C.gold, 16, 'left', true);
        ren.drawWrappedText(ctx, line.text, textX, H - 102, maxW, 25, C.text, 17, false);
        if (Math.floor(Date.now() / 320) % 2 === 0) {
          ren.drawText(ctx, '▼', W - 52, H - 48, C.gold, 16);
        }
      } else if (this.mode === 'siegeConfirm' && this.pendingTown) {
        var pt = this.pendingTown;
        var avgLv = Math.round(this.state.party.reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, this.state.party.length));
        var warn = avgLv < (pt.recLv || 1) ? ('均Lv.' + avgLv + ' 偏低') : ('均Lv.' + avgLv + ' 充足');
        var garSummary = (pt.garrison || []).map(function (ge) {
          var tpl = TSG.GENERALS && TSG.GENERALS[ge.id];
          var tt = (tpl && TSG.getTroopType) ? TSG.getTroopType(tpl) : 'inf';
          var ts = (TSG.TROOP_TYPES && TSG.TROOP_TYPES[tt]) ? TSG.TROOP_TYPES[tt].short : '步';
          return (tpl ? tpl.name : ge.id) + '[' + ts + ']';
        }).join(' · ');
        var curFmObj = (TSG.FORMATIONS && TSG.FORMATIONS[this.state.formation]) || { name: '散开阵' };
        var scPreList = (TSG.Branch && typeof TSG.Branch.getAvailableForTown === 'function')
          ? TSG.Branch.getAvailableForTown(this.state, pt.id, true)
          : [];
        var scPreBr = scPreList[0] || null;
        var scMenuH = scPreBr ? 182 : 146;
        var scMenuY = H - scMenuH - 20;
        var scItems = ['挥师攻城（开始决战）', '一键换阵（' + curFmObj.name + '）'];
        if (scPreBr) scItems.push('［支线］' + (scPreBr.entryLabel || scPreBr.title));
        scItems.push('暂且退兵（稍后再战）');
        var scHighlight = this.confirmIdx === 0 ? 0 : (scPreBr ? (this.confirmIdx === 1 ? 2 : 3) : 2);
        var scEra = (typeof TSG.getChapterEraSummary === 'function') ? TSG.getChapterEraSummary(this.state.chapterIdx || 0) : null;
        ren.drawBox(ctx, 20, H - 184, W - 360, 164);
        ren.drawText(ctx, '攻打【' + pt.name + '】 推荐Lv.' + (pt.recLv || 1) + '  (' + warn + ')', 40, H - 166, C.gold, 16, 'left', true);
        if (scEra) {
          ren.drawText(ctx, '史期：' + scEra.eraSpan + ' · ' + scEra.keyEvent + '（' + scEra.factionSituation.slice(0, 18) + (scEra.factionSituation.length > 18 ? '…' : '') + '）', 40, H - 138, '#C8A252', 11, 'left', false);
        }
        ren.drawText(ctx, '敌阵：' + (garSummary || '未知'), 40, H - 114, C.text, 13);
        ren.drawText(ctx, '我阵：' + curFmObj.name + '  （[Q]/←→ 或点击右侧一键换阵）', 40, H - 84, C.hpGreen, 13);
        ren.drawText(ctx, pt.desc, 40, H - 52, C.dim, 12);
        ren.drawMenu(ctx, W - 328, scMenuY, 308, scMenuH, scItems, scHighlight, {
          lineH: 38, size: 14, hitboxPrefix: 'siege_confirm',
          onItemHover: function (i) {
            if (i === 0) TSG.WorldScene.confirmIdx = 0;
            else if (i === 1) return;
            else if (scPreBr && i === 2) TSG.WorldScene.confirmIdx = 1;
            else TSG.WorldScene.confirmIdx = scPreBr ? 2 : 1;
          },
          onItemClick: function (i) {
            if (i === 1) TSG.WorldScene.handleKey('quickForm');
            else {
              if (i === 0) TSG.WorldScene.confirmIdx = 0;
              else if (scPreBr && i === 2) TSG.WorldScene.confirmIdx = 1;
              else TSG.WorldScene.confirmIdx = scPreBr ? 2 : 1;
              TSG.WorldScene.handleKey('confirm');
            }
          },
        });
      } else if (this.mode === 'fastTravel') {
        var selfFT = this;
        var ftList = this.getOwnedTownList();
        var ftPageSize = 9;
        var ftStart = Math.max(0, Math.min(Math.max(0, ftList.length - ftPageSize), this.fastTravelIdx - 4));
        if (ftList.length <= ftPageSize) ftStart = 0;
        var ftSlice = ftList.slice(ftStart, ftStart + ftPageSize);
        var ftItems = ftSlice.map(function (tw) {
          var rk = TSG.getMapRegion ? TSG.getMapRegion(tw.x, tw.y) : 'central';
          var rName = (TSG.MAP_REGIONS && TSG.MAP_REGIONS[rk]) ? TSG.MAP_REGIONS[rk].name : '九州';
          var tTag = tw.type === 'village' ? '村' : (tw.type === 'gate' ? '关' : '城');
          return '[' + rName + '·' + tTag + '] ' + tw.name + '  (推荐Lv.' + (tw.recLv || 1) + ')';
        });
        if (TSG.UIHitbox) {
          TSG.UIHitbox.setRightClick(function () { selfFT.mode = 'explore'; if (TSG.Audio) TSG.Audio.playSFX('cancel'); });
          TSG.UIHitbox.setWheel(function (dy) { selfFT.handleKey(dy > 0 ? 'down' : 'up'); });
        }
        ren.drawBox(ctx, W / 2 - 220, 96, 440, 448, C.gold);
        ren.drawText(ctx, '驿站快速传送（已占领 ' + ftList.length + ' 座据点）', W / 2, 114, C.gold, 18, 'center', true);
        ren.drawMenu(ctx, W / 2 - 196, 152, 392, 332, ftItems, this.fastTravelIdx - ftStart, {
          lineH: 34, size: 15, hitboxPrefix: 'world_ft',
          onItemHover: function (i) { selfFT.fastTravelIdx = ftStart + i; },
          onItemClick: function (i) { selfFT.fastTravelIdx = ftStart + i; selfFT.handleKey('confirm'); },
        });
        ren.drawText(ctx, '↑↓ / 滚轮 选择 · Enter / 点击 传送 · X / 右键 返回', W / 2, 504, C.dim, 12, 'center');
      } else if (this.mode === 'crushPrompt' && this.pendingCrush) {
        var selfCr = this;
        var pc = this.pendingCrush;
        if (TSG.UIHitbox) {
          TSG.UIHitbox.setRightClick(function () { selfCr.handleKey('cancel'); });
        }
        ren.drawBox(ctx, 20, H - 102, W - 40, 86, C.gold);
        ren.drawText(ctx, '遭遇弱敌：' + pc.zoneName + '巡逻队（我均Lv.' + pc.allyAvgLv + ' vs 敌均Lv.' + pc.enemyAvgLv + '）', 40, H - 84, C.gold, 15, 'left', true);
        var btn1X = 40, btnY = H - 52, btn1W = 360, btn2X = 420, btn2W = 190, btnH = 28;
        ren.drawBox(ctx, btn1X, btnY, btn1W, btnH, this.crushIdx === 0 ? C.gold : C.boxInner);
        ren.drawText(ctx, (this.crushIdx === 0 ? '▶ ' : '') + '[Space/点击] 铁骑碾压（获80%经验与金）', btn1X + btn1W / 2, btnY + 7, this.crushIdx === 0 ? C.gold : C.text, 13, 'center', this.crushIdx === 0);
        ren.drawBox(ctx, btn2X, btnY, btn2W, btnH, this.crushIdx === 1 ? C.gold : C.boxInner);
        ren.drawText(ctx, (this.crushIdx === 1 ? '▶ ' : '') + '[Esc] 正常交战', btn2X + btn2W / 2, btnY + 7, this.crushIdx === 1 ? C.gold : C.text, 13, 'center', this.crushIdx === 1);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('crush_auto', btn1X, btnY, btn1W, btnH, function () { selfCr.crushIdx = 0; selfCr.handleKey('confirm'); }, function () { selfCr.crushIdx = 0; });
          TSG.UIHitbox.register('crush_fight', btn2X, btnY, btn2W, btnH, function () { selfCr.crushIdx = 1; selfCr.handleKey('confirm'); }, function () { selfCr.crushIdx = 1; });
        }
      } else if (this.mode === 'message') {
        ren.drawBox(ctx, 20, H - 134, W - 40, 114);
        ren.drawWrappedText(ctx, this.message, 46, H - 106, W - 110, 26, C.text, 17, true);
        ren.drawText(ctx, '▼', W - 52, H - 48, C.gold, 16);
      }
    },
  };
})();
