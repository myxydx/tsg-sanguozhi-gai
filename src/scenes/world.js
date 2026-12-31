(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;
  TSG.siegeDialog = function(town,enemies,phase,state) {
    if (phase==='postDialog' && state && TSG.WuzhangSurvival) {
      const survived=state.storyState?.flags?.zhuge_survived;
      if (town.id==='wuzhang') return survived ? TSG.WuzhangSurvival.SURVIVAL_LINES.slice() : town.postDialog.slice(0,2);
      if (town.id==='changan' && survived && !TSG.WuzhangSurvival.CHANGAN_SURVIVED_LINES.some(
        line=>TSG.isSpeakerDeceased?.(line.speaker,state))) return TSG.WuzhangSurvival.CHANGAN_SURVIVED_LINES.slice();
    }
    if (state && TSG.LATE_SIEGE_REPORTS?.[town.id]) {
      if (phase==='postDialog') return TSG.LATE_SIEGE_REPORTS[town.id].slice();
      const lines=town[phase].filter(line=>!TSG.isSpeakerDeceased(line.speaker,state));
      town={...town,[phase]:lines.length?lines:[{speaker:'军吏',text:'各营已就位，请下令攻城！'}]};
    }
    const present=id=>enemies.some(e=>e.id===id);
    const absent=town.garrison.filter(g=>!present(g.id)).map(g=>TSG.GENERALS[g.id].name);
    const beats=town[phase] || [];
    if(!absent.length)return beats.slice();
    if(town.id==='hulao' && !present('lvbu')) return phase==='preDialog'
      ? [{speaker:enemies[0].name,text:'虎牢险要，西凉将士随我守关！'}]
      : [{speaker:'刘备',text:'虎牢已破，全军整顿，进军洛阳！'}];
    const lines=beats.filter(b=>!absent.includes(b.speaker)).map(b=>({...b,text:b.text
      .replace('吕布身侧','董卓身侧').replace('邓艾、钟会分守左右','晋军分守左右')
      .replace('文远将军与公台先生','公台先生').replace('张文远乃真丈夫','徐州守军不可小觑')
      .replace('张儁乂','魏军守将').replaceAll('郭淮','曹真')}));
    if(phase==='preDialog'){
      if(town.id==='xuzhou' && !present('zhangliao')) lines.unshift({speaker:enemies[0].name,text:'今日由我领军，徐州将士，列阵迎敌！'});
      if(town.id==='luoyang' && !present('lvbu')) lines.push({speaker:enemies[1].name,text:'西凉军听令，守住宫门！'});
      if(town.id==='hanzhong' && !present('zhanghe')) lines.unshift({speaker:enemies[0].name,text:'扼住栈道，不许蜀军越过定军山！'});
      if(town.id==='qishan' && present('caozhen')) lines.push({speaker:'曹真',text:'伯约守住营门，劲弩掩护两翼！'});
    }
    return lines;
  };

  var siegeNotes = {
    qingfeng:'集中攻击一名敌将，兵力过半损失时及时用赤心丹。',
    sishui:'关羽可先挫华雄兵力。对铁壁守军先破甲，再集中进攻。',
    hulao:'刘备、关羽、张飞一同出阵，首回合补兵获盾。吕布半血转锋矢，锁定者防御。',
    xinye:'开战先护住军师。准备烟幕弹，首轮可用防御稳住阵脚。',
    chibi:'诸葛亮须在阵中撑到第二回合，方可借东风火攻。',
    chengdu:'军师及以上每三回合主将抗物伤。提前破甲，或用计策。',
    hanzhong:'赵云或黄忠可助破阵。入关前备好补兵药与复活道具。',
    xuchang:'史诗守军每三回合优先攻击军师，请提前防御或掩护。',
    jianye:'司马炎偶数回合减物伤。三十回合后，双方物伤逐步提高。'
  };

  // 大地图和洞内共用同一套换装操作，焦点和返回位置由各自场景保存。
  TSG.FieldGear = {
    handle(scene,action){
      if (scene.mode === 'equip') {
        var ui = scene.equipUI;
        var slots = TSG.EQUIP_SLOTS;
        var party = scene.state.party;
        var gen = party[ui.genIdx] || party[0];
        TSG.syncLegacyEquipFields(gen);
        var curSlot = slots[ui.slotIdx];
        var bag = scene.state.gearBag = scene.state.gearBag || [];
        var matching = bag.map(function (entry, idx) {
          return { entry: entry, idx: idx, item: TSG.ITEMS[entry.id] };
        }).filter(function (x) { return x.item && x.item.type === curSlot; });

        if (ui.focus === 'gen') {
          if (action === 'up') { ui.genIdx = (ui.genIdx - 1 + party.length) % party.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.genIdx = (ui.genIdx + 1) % party.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'slot'; ui.errorMsg = ''; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel') { scene.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'slot') {
          if (action === 'up') { ui.slotIdx = (ui.slotIdx - 1 + slots.length) % slots.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.slotIdx = (ui.slotIdx + 1) % slots.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'left'||action === 'right') { ui.slotIdx=(ui.slotIdx+3)%6; ui.errorMsg=''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm') { ui.focus = 'bag'; ui.bagIdx = 0; ui.errorMsg = ''; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel') { ui.focus = 'gen'; ui.errorMsg = ''; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'bag') {
          var bLen = matching.length + 1;
          if (action === 'up') { ui.bagIdx = (ui.bagIdx - 1 + bLen) % bLen; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.bagIdx = (ui.bagIdx + 1) % bLen; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'slot'; ui.errorMsg = ''; TSG.Audio.playSFX('cancel'); }
          else if (action === 'confirm') {
            var oldId = gen.equip[curSlot];
            if (ui.bagIdx < matching.length) {
              var picked = matching[ui.bagIdx];
              var eqCheck = TSG.canUnitEquipItem ? TSG.canUnitEquipItem(gen, picked.item) : { ok: true };
              if (!eqCheck.ok) {
                ui.errorMsg = eqCheck.reason;
                TSG.Audio.playSFX('cancel');
                return;
              }
              ui.errorMsg = '';
              bag.splice(picked.idx, 1);
              TSG.replaceGear(scene.state,gen,curSlot,picked.entry);
              TSG.Audio.playSFX('buy');
            } else if (oldId) {
              TSG.replaceGear(scene.state,gen,curSlot,null);
              TSG.Audio.playSFX('cancel');
            }
            ui.focus = 'slot';
            ui.bagIdx = 0;
          }
        }
        return;
      }


    },
    draw(scene,ctx,W,H){
      const ren=TSG.Renderer;
        const selfWe=scene;
        ren.drawEquipScreen(ctx, 44, 52, W - 88, H - 104, scene.state, scene.equipUI, {
          onGenHover: function (i) { selfWe.equipUI.focus = 'gen'; selfWe.equipUI.genIdx = i; },
          onGenClick: function (i) { selfWe.equipUI.focus = 'gen'; selfWe.equipUI.genIdx = i; selfWe.handleKey('confirm'); },
          onSlotHover: function (i) { selfWe.equipUI.focus = 'slot'; selfWe.equipUI.slotIdx = i; },
          onSlotClick: function (i) { selfWe.equipUI.focus = 'slot'; selfWe.equipUI.slotIdx = i; selfWe.handleKey('confirm'); },
          onBagHover: function (i) { selfWe.equipUI.focus = 'bag'; selfWe.equipUI.bagIdx = i; },
          onBagClick: function (i) { selfWe.equipUI.focus = 'bag'; selfWe.equipUI.bagIdx = i; selfWe.handleKey('confirm'); },
        });
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          ctx.fillStyle = '#0E0D0C';
          ctx.fillRect(W - 146, 58, 86, 26);
          ctx.strokeStyle = C.boxInner;
          ctx.strokeRect(W - 145.5, 58.5, 85, 25);
          ren.drawText(ctx, '返回 [X]', W - 103, 65, C.text, 12, 'center', false);
          TSG.UIHitbox.register('world_equip_back', W - 146, 58, 86, 26, function () { selfWe.handleKey('cancel'); });
        }

    }
  };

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
    // Task 13.4 · 默认关闭全局小地图，还原 FC 原版沉浸视野
    showMinimap: false,
    eraBriefExpanded: false,

    getEncounterDangerRatio: function () {
      var minSteps = (TSG.CONFIG && TSG.CONFIG.MIN_STEPS_BETWEEN_BATTLES) || 8;
      var maxSteps = Math.max(minSteps + 4, Math.round(minSteps * 2));
      return Math.max(0, Math.min(1, (this.stepsSinceBattle || 0) / maxSteps));
    },

    enter: function (gameState, silent) {
      if (TSG.Branch && TSG.Branch.recoverIfCorrupted) {
        TSG.Branch.recoverIfCorrupted(gameState);
      }
      if (TSG.Assets && typeof TSG.Assets.warmupForChapter === 'function' && gameState) {
        TSG.Assets.warmupForChapter(gameState.chapterIdx || 0);
      }
      if(TSG.openingRegion(gameState)&&TSG.outsideOpening(gameState.playerX,gameState.playerY)){
        const home=TSG.TOWNS.taoyuan;
        gameState.playerX=home.x;gameState.playerY=home.y+1;
        TSG.Game?.toast?.('首章行军范围已调整，队伍已回到桃园村外。');
      }
      if(gameState.chapterIdx>0&&TSG.campaignBorder?.(gameState.playerX,gameState.playerY,gameState)){
        const id=['luoyang','hulao','sishui','guangzong'].find(k=>gameState.townOwners?.[k]==='shu')||'taoyuan';
        const home=TSG.TOWNS[id];gameState.playerX=home.x;gameState.playerY=home.y;
        TSG.Game.toast('前线改道，队伍已回到'+home.name);
      }
      this.state = gameState;
      if(gameState.sealedMo && gameState.chapterIdx>=5){
        (gameState.gearBag ||= []).push({id:'mojing',plus:0});delete gameState.sealedMo;
        TSG.Game.toast('墨家封匣开启，获得宝物「墨经残卷」');
      }
      this.crushRun = null;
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
      if (!silent && TSG.Audio) TSG.Audio.playBGM('world');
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

    playDialog: function (lines, afterFn, aftermath) {
      this.aftermath=aftermath;this.letters=0;
      if (!lines || lines.length === 0) {
        if (afterFn) afterFn();
        return;
      }
      var inBranch = !!(TSG.Branch && typeof TSG.Branch.isActive === 'function' && TSG.Branch.isActive());
      this.dialogQueue = (!inBranch && TSG.sanitizeDialogLines && this.state)
        ? TSG.sanitizeDialogLines(lines, this.state)
        : lines.slice();
      if(!this.dialogQueue.length){afterFn?.();return}
      this.afterDialog = afterFn || null;
      this.mode = 'dialog';
    },

    nextFormation: function(){
      const s=this.state,order=TSG.FORMATION_ORDER,start=order.indexOf(s.formation);
      for(let i=1;i<=order.length;i++){
        const f=TSG.FORMATIONS[order[(start+i)%order.length]];
        if(f&&(!f.lakeBook||s.reedLake?.book)&&TSG.canUseFormation(s,f.id).ok)return f;
      }
      return TSG.FORMATIONS.san;
    },
    formationLabel:function(){
      const f=this.nextFormation();
      return this.state.party.length<5?'换阵需五将':'换'+f.name+' · '+TSG.formationCost(f)+'策';
    },
    getStrategist: function () {
      var sid = this.state.strategistId;
      return this.state.party.slice(0,5).find(function (g) { return g.id === sid; }) || this.state.party[0];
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
        if (((s.debugUnlockAll || s.debugTravel) || (owners[tid] || t.defaultOwner) === s.factionId) && TSG.isFastTravelUnlocked(s,tid)) res.push(t);
      });
      return res;
    },

    openFastTravel: function () {
      var ftStatus = TSG.getFastTravelUnlockStatus ? TSG.getFastTravelUnlockStatus(this.state) : { unlocked: false, reason: '驿道未通：当前战局尚未开通官驿传送（需推进主线章节解锁）。' };
      if (!ftStatus.unlocked) {
        if (TSG.Audio) TSG.Audio.playSFX('cancel');
        this.say(ftStatus.reason);
        return false;
      }
      var owned = this.getOwnedTownList();
      if (owned.length === 0) {
        this.say('暂无已占领城池可供驿站传送。');
        return false;
      }
      this.fastTravelIdx = 0;
      this.mode = 'fastTravel';
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
      return true;
    },

    startNormalEncounter: function (info) {
      if (!info) return;
      this.crushRun=null;
      TSG.Game.startBattle(info.foes, {
        isSiege: false,
        bgType: info.wildBg || 'plain',
        landmark: TSG.TOWNS.baidi_v && Math.abs(this.state.playerX-TSG.TOWNS.baidi_v.x)+Math.abs(this.state.playerY-TSG.TOWNS.baidi_v.y)<=10 ? 'baidi_v' : null,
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
      var bonus = { goldPct: 0 };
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
      if(!this.state.chapterIdx){expGain=Math.floor(expGain*.46);goldGain=Math.floor(goldGain*.24);}
      goldGain = TSG.fieldGold(this.state, goldGain);
      TSG.changeGold(this.state, goldGain, '碾压');
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
      this.state.stats.battlesWon = (this.state.stats.battlesWon || 0) + 1;
      this.state.stats.killsSoldiers = (this.state.stats.killsSoldiers || 0) + killsSoldiers;
      this.state.stats.killsGenerals = (this.state.stats.killsGenerals || 0) + (info.foes ? info.foes.length : 0);

      var prevLeadLv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (this.state.party[0] ? this.state.party[0].lv : 1);
      var leveled = [];
      if (typeof TSG.grantTeamExp === 'function') {
        var tResC = TSG.grantTeamExp(this.state, expGain);
        if (tResC && tResC.leveled) {
          (this.state.party || []).forEach(function (g) {
            if (g) leveled.push(g.name + 'Lv' + g.lv);
          });
        }
        (this.state.reserves || []).forEach(function (r) { if (r) r.wounded = false; });
      } else {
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
      }
      var curTeamLvC = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (this.state.party[0] ? this.state.party[0].lv : 1);
      if (curTeamLvC > prevLeadLv) {
        var learned=TSG.learnedSince(this.state,prevLeadLv);
      }
      if (TSG.checkAchievements) TSG.checkAchievements(this.state);
      if (TSG.Audio) TSG.Audio.playSFX('confirm');
      var lvTail = learned ? ' · 习得 '+learned : leveled.length > 0 ? (' · 升级:' + leveled.slice(0, 3).join('、')) : '';
      if (TSG.Game && TSG.Game.toast) {
        var run = this.crushRun || (this.crushRun={count:0,xp:0,gold:0});
        run.count++;run.xp+=expGain;run.gold+=goldGain;
        if(lvTail||run.count===1||run.count%5===0)
          TSG.Game.toast('连破 '+run.count+' 队 · 经验 '+run.xp+' · 金 '+run.gold+lvTail);
      }
    },

    convoy: function(){
      const s=this.state;
      if(s.chapterIdx!==1||s.townOwners.sishui!=='shu'||s.townOwners.hulao==='shu')return null;
      const near=t=>Math.abs(s.playerX-t.x)+Math.abs(s.playerY-t.y)<=2;
      const t=TSG.TOWNS;
      if(near(t.chenliu_v)&&s.visitedTowns?.chenliu_v)return {x:t.hulao.x+3,y:t.hulao.y,name:'虎牢关外'};
      if(near(t.sishui))return {x:t.chenliu_v.x-1,y:t.chenliu_v.y,name:'陈留驿站'};
      return null;
    },
    caveTrail: function () {
      const state=this.state, x=state.playerX, y=state.playerY;
      const key=[x,y,state.chapterIdx,state.debugUnlockAll,TSG.openingRegion(state)].join(',');
      if(this._trailKey===key)return this._caveTrail;
      this._trailKey=key;
      this._caveTrail=[];
      if(!Object.values(TSG.DUNGEONS||{}).some(d=>Math.abs(x-d.worldX)+Math.abs(y-d.worldY)<=22))return [];
      const queue=[{x,y,n:0}], seen=new Set([x+','+y]);
      for(let i=0;i<queue.length;i++){
        const a=queue[i];
        if(a.n>=22)continue;
        for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const u=a.x+dx,v=a.y+dy,k=u+','+v;
          if(seen.has(k))continue;
          seen.add(k);
          const tile=TSG.worldTile(u,v,state);
          if(!TSG.isWalkableTile(tile)||TSG.Front?.northGate(state,u,v))continue;
          const next={x:u,y:v,n:a.n+1,prev:a};
          if(tile==='D'&&TSG.getDungeonAtWorld(u,v)){
            for(let p=next;p.prev;p=p.prev)this._caveTrail.unshift(p);
            return this._caveTrail;
          }
          if(!'CGV'.includes(tile))queue.push(next);
        }
      }
      return [];
    },

    tryMove: function (dx, dy, dirName) {
      if (this.mode !== 'explore' || this.moving) return false;
      this.dir = dirName;
      var nx = this.state.playerX + dx;
      var ny = this.state.playerY + dy;
      var ch = TSG.worldTile(nx,ny,this.state);
      if(!TSG.isWalkableTile(ch))return false;
      if(TSG.Front?.northGate(this.state,nx,ny)){
        this.say('北道栈桥已断，暂缓西行。'+TSG.Front.hint(this.state));
        return false;
      }
      if (!TSG.isWalkableTile(ch)) {
        if(TSG.campaignBorder?.(nx,ny,this.state)&&this.borderWarned!==this.state.chapterIdx){
          this.borderWarned=this.state.chapterIdx;
          TSG.Game.toast('前路尚未开放。'+TSG.Front.hint(this.state));
        }
        return false;
      }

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
      if(TSG.ITEMS[tr.itemId]?.type==='book' && !(this.state.chapterIdx>=5)){
        TSG.Game.toast('宝匣尚有封印，第六章起可开启');return true;
      }
      this.state.openedTreasures[tr.id] = true;
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
      this.state.stats.treasuresFound = (this.state.stats.treasuresFound || 0) + 1;
      var msgs = [];
      var rewardTxt = [];
      if (tr.gold) {
        TSG.changeGold(this.state, tr.gold, '宝箱');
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
            if (g.equip[slot]) return false;
            if (TSG.canUnitEquipItem && !TSG.canUnitEquipItem(g, it).ok) return false;
            return true;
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
          speaker: '战功荣誉',
          text: '成就解锁「' + newAch.map(function (a) { return a.name; }).join('、') + '」！',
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

      const node=TSG.SUB_BOSSES?.find(n=>n.mapPos.x===nx&&n.mapPos.y===ny);
      if(node&&TSG.Front.launch(TSG.Game,node))return;
      this.stepsSinceBattle++;
      this.state.travelSteps=(this.state.travelSteps||0)+1;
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
        var owner = this.state.townOwners[town.id] || town.defaultOwner;
        // 关口地形只有一格宽，己方可直接穿行；原有确认键仍可进关。
        if(town.id==='hulao'&&owner===this.state.factionId){
          TSG.Game.toast('虎牢关 · 左右通行，确认入关');
          return;
        }
        this.stepsSinceBattle = 0;
        if (owner === this.state.factionId) {
          TSG.Audio.playSFX('enterTown');
          var enterTownNow = function () { TSG.Game.enterTown(town, true); };
          // P0-6: triggerStoryFlowAtTown 内部无论是否命中事件都会调用 enterTownNow，避免双调用
          if (typeof this.triggerStoryFlowAtTown === 'function') {
            this.triggerStoryFlowAtTown(town.id, enterTownNow);
          } else {
            TSG.Game.enterTown(town);
          }
        } else {
          var self = this;
          TSG.Audio.playSFX('confirm');
          this.pendingTown = town;
          this.confirmIdx = 0;
          // 1226-Debug Item 26 · 战前对话内嵌进战斗开场（仅保留清风寨单骑警告）
          var rb = this.state.recruitedBrothers || {};
          if (town.id === 'qingfeng' && !rb.oathDone && !this.state.storyState?.flags?.oath_completed) {
            this.playDialog([{ speaker: '刘备', text: '兵力未齐，不妨先'+([!rb.zhangfei&&'去桃园村找张飞',!rb.guanyu&&'到涿郡寻关羽'].filter(Boolean).join('、')||'回桃园结义')+'，再战也不迟。' }], function () {
              self.mode = 'siegeConfirm';
              self.confirmIdx = TSG.Branch?.getAvailableForTown?.(self.state,town.id,true)?.length?2:1;
            });
          } else {
            this.mode = 'siegeConfirm';
            this.confirmIdx = 0;
          }
        }
        return;
      }

      // 踩雷遇敌
      if (this.stepsSinceBattle >= TSG.CONFIG.MIN_STEPS_BETWEEN_BATTLES) {
        var chance = TSG.CONFIG.ENCOUNTER_CHANCE_GRASS;
        if (ch === 'T') chance = TSG.CONFIG.ENCOUNTER_CHANCE_FOREST;
        else if (ch === '=' || ch === 'B') chance = TSG.CONFIG.ENCOUNTER_CHANCE_ROAD;
        var patrol=TSG.getZoneAt(nx,ny,this.state.chapterIdx);
        if(TSG.getTeamLevel(this.state)>=patrol.lvRange[1]+6)chance*=0.70;
        if (Math.random() < chance) {
          this.stepsSinceBattle = 0;
          var foes = TSG.rollWildEncounter(nx, ny, this.state.chapterIdx);
          // 刘备单人起步阶段限制野外遇敌为 1 名，确保能安全往返桃园村与涿郡
          if ((this.state.party || []).length <= 1 && foes.length > 1) {
            foes = foes.slice(0, 1);
          }
          var wildBg = 'plain';
          if (ch === 'T') wildBg = 'forest';
          else if (TSG.getTile && (TSG.getTile(nx - 1, ny) === '^' || TSG.getTile(nx + 1, ny) === '^' || TSG.getTile(nx, ny - 1) === '^' || TSG.getTile(nx, ny + 1) === '^')) {
            wildBg = 'mountain';
          }
          var zName = patrol.name;
          var partyArr = this.state.party || [];
          var allyAvgLv = partyArr.reduce(function (s, g) { return s + (g ? g.lv : 1); }, 0) / Math.max(1, partyArr.length);
          var enemyAvgLv = foes.reduce(function (s, e) { return s + (e ? e.lv : 1); }, 0) / Math.max(1, foes.length);
          var encInfo = { foes: foes, wildBg: wildBg, zoneName: zName, allyAvgLv: Math.round(allyAvgLv), enemyAvgLv: Math.round(enemyAvgLv) };
          if (allyAvgLv - enemyAvgLv >= 8) {
            // #8 · 强弱碾压自动驱散（等级领先 ≥8 级免进战斗、不中断行军心流）
            var fleeGold = Math.max(8, Math.round(enemyAvgLv * 4));
            TSG.changeGold(this.state, fleeGold, '驱散');
            if (TSG.Game && TSG.Game.toast) {
              TSG.Game.toast('敌众望风而逃！缴获散粮 +' + fleeGold + 'G');
            }
            return;
          }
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
      if(this.mode==='dialog')this.letters=TSG.readLetters(this.letters,dt,this.dialogQueue[0]?.text||'');
      if (this.mode !== 'explore') return;
      if(!this.moving&&this.state.travelSteps && this.state.travelSteps%60===0 && this.state.autoSteps!==this.state.travelSteps &&
         !TSG.Game.transition&&!TSG.Battle.active&&!TSG.CutscenePlayer?.isActive()&&!this.state.branchSnapshot){
        this.state.autoSteps=this.state.travelSteps;
        TSG.Save?.save('auto',this.state);
      }
      if (this.moving) {
        var stepDur = (TSG.getWalkStepDuration && this.state) ? TSG.getWalkStepDuration(this.state, 'world') : this.moveDuration;
        this.moveProgress += dt / stepDur;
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
          if(TSG.Camp)TSG.Camp.read();
          const size=this.dialogQueue[0]?.text?.length||0;
          if(action==='confirm'&&this.letters<size){this.letters=size;return;}
          this.letters=0;
          this.dialogQueue.shift();
          if(!this.dialogQueue.length)this.aftermath=null;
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
        if(action==='left')action='up';if(action==='right')action='down';
        if (this.confirmIdx >= optCount) this.confirmIdx = 0;
        if (action === 'up') {
          this.confirmIdx = (this.confirmIdx - 1 + optCount) % optCount;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.confirmIdx = (this.confirmIdx + 1) % optCount;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'quickForm') {
          TSG.Game.toast(this.state.party.length<5?'需 5 人出战方可布阵':TSG.castFormation(this.state,this.nextFormation()).reason);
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
            if (TSG.Front) {
              this.mode = 'explore';
              if (TSG.Front.intercept(TSG.Game, pt.id)) {
                this.state.playerX = this.fromX = this.toX = this.prevX;
                this.state.playerY = this.fromY = this.toY = this.prevY;
                return;
              }
            }
            var enemies = (typeof TSG.createSiegeEnemies === 'function')
              ? TSG.createSiegeEnemies(pt, this.state)
              : pt.garrison.map(function (entry) { return TSG.createGeneral(entry.id, entry.lv); });
            this.mode = 'explore';
            var preBeats = TSG.siegeDialog(pt,enemies,'preDialog',this.state);
            var launchSiege = function (handoffOpts) {
              var merged = Object.assign({
                isSiege: true,
                townId: pt.id,
                bgType: (pt.id === 'chibi' || pt.id === 'jiangxia') ? 'water' : 'siege',
                sceneSource: 'siege',
                preDialogBeats: preBeats,
                playPrelude: true,
                introText: pt.name+' · 两军列阵',
              }, handoffOpts || {});
              TSG.Game.startBattle(enemies, merged);
            };
            if (TSG.CutscenePlayer && typeof TSG.CutscenePlayer.tryPlayBeforeSiege === 'function') {
              TSG.CutscenePlayer.tryPlayBeforeSiege(pt, this.state, launchSiege);
            } else {
              launchSiege({});
            }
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
        if(action==='quickForm'&&TSG.Camp){TSG.Camp.arrange();return}
        if (action === 'minimap') {
          // 1226-Debug Item 1 · 天下大势图已移除
          return;
        } else if (action === 'fastTravel') {
          this.openFastTravel();
        } else if (action === 'cancel') {
          this.mode = 'menu';
          this.menuIdx = 0;
          TSG.Audio.playSFX('confirm');
        } else if (action === 'confirm') {
          if(!this.moving&&this.tryOpenTreasureAt(this.state.playerX,this.state.playerY))return;
          const ride=this.convoy();
          if(ride&&!this.moving){
            const s=this.state;
            TSG.Game.transitionTo(()=>{
              s.playerX=ride.x;s.playerY=ride.y;this.enter(s,true);
              TSG.Game.toast('随粮车抵达'+ride.name+'，向左或向右入关进驿。');
            },'fade',.3);
            return;
          }
          var px = this.state.playerX;
          var py = this.state.playerY;
          var fdx = this.dir === 'left' ? -1 : (this.dir === 'right' ? 1 : 0);
          var fdy = this.dir === 'up' ? -1 : (this.dir === 'down' ? 1 : 0);
          if (this.tryOpenTreasureAt(px, py) || this.tryOpenTreasureAt(px + fdx, py + fdy)) {
            return;
          }
          if(TSG.campaignBorder?.(px,py,this.state))return;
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
            return;
          }
          // TASK-26.3 闭环：大地图渡口坐船 / 栈道山洞跨区衔接
          if (TSG.getRegionTransitionAt) {
            var rtHit = TSG.getRegionTransitionAt(px, py, this.state);
            if (rtHit && rtHit.transition) {
              var rt = rtHit.transition;
              if (!rtHit.unlocked) {
                this.say('【' + rt.name + '】尚未通航，推进至第 ' + ((rt.requireChapter || 0) + 1) + ' 章后开放。');
                return;
              }
              if (rt.kind === 'cave' && rt.dungeonId && TSG.DUNGEONS && TSG.DUNGEONS[rt.dungeonId]) {
                if (TSG.Audio) TSG.Audio.playSFX('enterTown');
                TSG.Game.enterDungeon(TSG.DUNGEONS[rt.dungeonId]);
                return;
              }
              var dest = rtHit.direction === 'forward' ? rt.to : rt.from;
              if(TSG.campaignBorder?.(dest.x,dest.y,this.state)){this.say('渡口暂未开放。');return;}
              this.state.playerX = dest.x;
              this.state.playerY = dest.y;
              if (TSG.Audio) TSG.Audio.playSFX('enterTown');
              this.say('乘船经【' + rt.name + '】抵达对岸。' + (rt.desc || ''));
              return;
            }
          }
        }
        return;
      }

      if (this.mode === 'hubrisCycle') {
        if (action === 'cancel' || action === 'confirm') {
          this.mode = this.hubrisReturnMode || 'status';
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        }
        return;
      }

      if (this.mode === 'status') {
        var partySt = this.state.party || [];
        if (typeof this.statusIdx !== 'number' || this.statusIdx >= partySt.length) this.statusIdx = 0;
        if (action === 'up') {
          if (partySt.length > 0) this.statusIdx = (this.statusIdx - 1 + partySt.length) % partySt.length;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          if (partySt.length > 0) this.statusIdx = (this.statusIdx + 1) % partySt.length;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          if (this.statusSwapIdx === undefined || this.statusSwapIdx === null) {
            this.statusSwapIdx = this.statusIdx;
            TSG.Audio.playSFX('cursor');
          } else if (this.statusSwapIdx === this.statusIdx) {
            this.statusSwapIdx = null;
            TSG.Audio.playSFX('cancel');
          } else if (partySt[this.statusSwapIdx] && partySt[this.statusIdx]) {
            var tmpG = partySt[this.statusSwapIdx];
            partySt[this.statusSwapIdx] = partySt[this.statusIdx];
            partySt[this.statusIdx] = tmpG;
            this.statusSwapIdx = null;
            TSG.Audio.playSFX('confirm');
            if (TSG.Game && TSG.Game.toast) TSG.Game.toast('已调整出阵位序！1号位默认为大将。');
          }
        } else if (action === 'right' || action === 'left') {
          var pickSt = partySt[this.statusIdx];
          if (pickSt) {
            this.state.strategistId = pickSt.id;
            var maxSpSt = TSG.getMaxSP ? TSG.getMaxSP(pickSt, this.state) : 0;
            this.state.sp = Math.min(this.state.sp, maxSpSt);
            TSG.Audio.playSFX('confirm');
            if (TSG.Game && TSG.Game.toast) TSG.Game.toast('已任命 ' + pickSt.name + ' 为军师！（SP上限:' + maxSpSt + '）');
          }
        } else if (action === 'quickForm') {
          var fGateS = TSG.canUseFormation ? TSG.canUseFormation(this.state, 'heyi') : { ok: true };
          if (!fGateS.ok) {
            this.state.formation = 'san';
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            if (TSG.Game && TSG.Game.toast) TSG.Game.toast(fGateS.reason);
          } else {
            var fmList = (TSG.FORMATION_ORDER || ['san']).map(function (id) { return TSG.FORMATIONS[id]; });
            var curI = fmList.findIndex(function (f) { return f && f.id === TSG.WorldScene.state.formation; });
            var stCur = this.getStrategist();
            var tLvSt = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : 1;
            var nxtFm = fmList[0];
            for (var fi = 1; fi <= fmList.length; fi++) {
              var cd = fmList[(curI + fi) % fmList.length];
              if (!cd) continue;
              if (cd.lakeBook && !(this.state.reedLake && this.state.reedLake.book)) continue;
              if (cd.requireStrategist && (!stCur || stCur.id !== cd.requireStrategist)) continue;
              if ((cd.unlockLv || 1) <= tLvSt && (cd.minInt || 0) <= (stCur ? TSG.getGeneralInt(stCur) : 0)) {
                nxtFm = cd; break;
              }
            }
            var cast=TSG.castFormation(this.state,nxtFm);if(!cast.ok){TSG.Game.toast(cast.reason);return}
            TSG.Audio.playSFX('confirm');
            if (TSG.Game && TSG.Game.toast) TSG.Game.toast('切换阵型为「' + nxtFm.name + '」');
          }
        } else if (action === 'cycleHubris') {
          this.hubrisReturnMode = 'status';
          this.mode = 'hubrisCycle';
          TSG.Audio.playSFX('confirm');
        } else if (action === 'cancel') {
          this.statusSwapIdx = null;
          this.mode = 'menu';
          TSG.Audio.playSFX('cancel');
        }
        return;
      }

      if (this.mode === 'achievements' || this.mode === 'map' || this.mode === 'skillTree') {
        if (action === 'cancel' || action === 'confirm') {
          this.mode = 'menu';
          TSG.Audio.playSFX('cancel');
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
            if (!TSG.Save.confirmSlot(slotOrder[this.subIdx],this.state,false)) return;
            TSG.Audio.playSFX('confirm');
            TSG.Game.loadState(loaded);
          } else {
            TSG.Audio.playSFX('cancel');
            this.say(TSG.Save.slotProblem(slotOrder[this.subIdx]));
          }
        }
        return;
      }

      if(this.mode==='equip')return TSG.FieldGear.handle(this,action);

      if (this.mode === 'menu') {
        var front = TSG.Game.optionalFront?.() || [];
        var len = 7 + front.length;
        if (action === 'up') { this.menuIdx = (this.menuIdx - 1 + len) % len; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.menuIdx = (this.menuIdx + 1) % len; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'explore'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          if (this.menuIdx === 0) {
            if(TSG.Camp){TSG.Camp.arrange();return;}
            this.mode = 'status';
          } else if (this.menuIdx === 1) {
            this.mode = 'equip';
            this.equipUI = { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 };
          } else if (this.menuIdx === 2) {
            var needHeal = (this.state.party || []).some(function (g) { return g && g.soldiers > 0 && g.soldiers < g.maxSoldiers; });
            if (!needHeal) {
              const fallen=this.state.party.filter(g=>g.soldiers<=0).map(g=>g.name);
              this.say(fallen.length?'存活武将已满兵。'+fallen.join('、')+'需招魂或回宿屋。':'全军兵力已满，无需耗费策略点！');
              return;
            }
            if (this.state.sp < 4) {
              this.say('策略点不足（需要4点）！');
              return;
            }
            this.state.sp -= 4;
            this.state.party.forEach(function (g) {
              if (g.soldiers > 0) g.soldiers = Math.min(g.maxSoldiers, g.soldiers + 450);
            });
            TSG.Audio.playSFX('heal');
            this.say('赤心计消耗 4 策，每支存活部队最多恢复 450 兵力。');
          } else if (this.menuIdx === 3) {
            var fGateM = this.state.party.length<5 ? {ok:false,reason:'需 5 人出战方可布阵'} : {ok:true};
            if (!fGateM.ok) {
              this.state.formation = 'san';
              if (TSG.Audio) TSG.Audio.playSFX('cancel');
              this.say(fGateM.reason);
              return;
            }
            var nextForm=this.nextFormation();
            var cast=TSG.castFormation(this.state,nextForm);if(!cast.ok){TSG.Game.toast(cast.reason);return}
            this.say('切换阵型为「' + nextForm.name + '」：' + nextForm.desc);
          } else if (this.menuIdx === 4) {
            if (!TSG.Save.confirmSlot(1,this.state,true)) return;
            var ok = TSG.Save.save(1, this.state);
            this.say(ok ? '已快速存档至栏位 1！' : '存档失败。');
          } else if (this.menuIdx === 5) {
            this.mode = 'loadSlot';
            this.subIdx = 0;
          } else if (this.menuIdx === 6+front.length) {
            TSG.Game.goTitle();
          } else if(front[this.menuIdx-6]){
            const id=front[this.menuIdx-6];
            this.mode='explore';
            if(id==='finale'){TSG.Game.finishCampaign();return;}
            this.prevX=this.state.playerX;
            this.prevY=this.state.playerY;
            this.pendingTown=TSG.TOWNS[id];
            this.confirmIdx=0;
            this.mode='siegeConfirm';
          }
        }
      }
    },

    render: function (ctx) {
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var time = this.state.journey?.still ? 0 : Date.now();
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

      // agy #13 · 16×16 静态地形区块离屏缓存（零 getImageData；仅静态陆地瓦片入缓存，水面/城池/地宫/宝箱实时叠绘）
      var useChunkCache = (typeof document !== 'undefined' && typeof document.createElement === 'function' && ctx && typeof ctx.drawImage === 'function');
      var CHUNK = 16;
      const opening=[TSG.openingRegion(this.state),this.state.chapterIdx,this.state.debugUnlockAll,this.state.debugTravel,this.state.townOwners.sishui,this.state.townOwners.luoyang].join('/');
      if(this._openingRegion!==opening){this._openingRegion=opening;this._terrainChunks={};}
      if (useChunkCache) {
        if (!this._terrainChunks) this._terrainChunks = {};
        var cStartX = Math.floor(startCol / CHUNK);
        var cEndX = Math.floor(endCol / CHUNK);
        var cStartY = Math.floor(startRow / CHUNK);
        var cEndY = Math.floor(endRow / CHUNK);
        for (var cy = cStartY; cy <= cEndY; cy++) {
          for (var cx = cStartX; cx <= cEndX; cx++) {
            var ck = cx + ',' + cy;
            var chunkCv = this._terrainChunks[ck];
            if (!chunkCv) {
              chunkCv = document.createElement('canvas');
              chunkCv.width = CHUNK * T;
              chunkCv.height = CHUNK * T;
              var cctx = chunkCv.getContext && chunkCv.getContext('2d');
              if (cctx) {
                for (var ly = 0; ly < CHUNK; ly++) {
                  var gy = cy * CHUNK + ly;
                  if (gy >= TSG.MAP_HEIGHT) break;
                  for (var lx = 0; lx < CHUNK; lx++) {
                    var gx = cx * CHUNK + lx;
                    if (gx >= TSG.MAP_WIDTH) break;
                    var gch = TSG.worldTile(gx,gy,this.state);
                    if (gch !== '~' && gch !== 'W' && gch !== 'C' && gch !== 'G' && gch !== 'V' && gch !== 'D') {
                      ren.drawTile(cctx, gch, lx * T, ly * T, 0, null, gx, gy, null);
                    }
                  }
                }
                this._terrainChunks[ck] = chunkCv;
              } else {
                useChunkCache = false;
                break;
              }
            }
            if (useChunkCache && chunkCv) {
              ctx.drawImage(chunkCv, cx * CHUNK * T - camPxX, cy * CHUNK * T - camPxY);
            }
          }
          if (!useChunkCache) break;
        }
      }

      // 绘制大地图瓦片（平滑像素偏移）并收集据点/地宫文字标签以便置顶绘制
      var mapLabels = [];
      const path=this.mode==='explore'?this.caveTrail():[], end=path[path.length-1];
      for (var my = startRow; my <= endRow; my++) {
        for (var mx = startCol; mx <= endCol; mx++) {
          var sx = mx * T - camPxX;
          var sy = my * T - camPxY;
          var ch = TSG.worldTile(mx,my,this.state);
          var tw = (ch === 'C' || ch === 'G' || ch === 'V') ? TSG.getTownAt(mx, my) : null;
          var owner = tw ? (this.state.townOwners[tw.id] || tw.defaultOwner) : null;
          var isDynamicTile = (ch === '~' || ch === 'W' || ch === 'C' || ch === 'G' || ch === 'V' || ch === 'D');
          if (!useChunkCache || isDynamicTile) {
            ren.drawTile(ctx, ch, sx, sy, time, owner, mx, my, tw);
          }
          if(TSG.isWalkableTile(ch)&&TSG.Front?.northGate(this.state,mx,my)){
            ctx.fillStyle='#312221';ctx.fillRect(sx,sy+9,T,13);
            ctx.fillStyle='#cd9a52';
            for(let i=0;i<4;i++)ctx.fillRect(sx+i*8,sy+10,5,10);
            ctx.fillStyle='#9e3529';ctx.fillRect(sx+T/2-4,sy+6,8,20);
            if((mx+my)%5===0)ren.drawText(ctx,'断桥',sx+T/2,sy-6,C.gold,12,'center',true);
          }
          if (tw) {
            mapLabels.push({
              text: tw.name,
              cx: sx + T / 2,
              y: sy + T + (tw.id === 'chibi' ? 5 : 3),
              color: '#E6DEC8',
              borderColor: '#8C6D32',
            });
          }
          if (ch === 'D' && TSG.getDungeonAtWorld) {
            var dgLabel = TSG.getDungeonAtWorld(mx, my);
            if (dgLabel) {
              mapLabels.push({
                text: dgLabel.name+(end?.x===mx&&end.y===my?' · '+path.length+'步':''),
                cx: sx + T / 2,
                y: sy + T + 1,
                color: '#C8A252',
                borderColor: '#8C6D32',
              });
            }
          }
          var tr = TSG.getTreasureAt ? TSG.getTreasureAt(mx, my) : null;
          if (tr && ren.drawTreasure) {
            var opened = !!(this.state.openedTreasures && this.state.openedTreasures[tr.id]);
            var dPlayer = Math.hypot(mx - this.state.playerX, my - this.state.playerY);
            ren.drawTreasure(ctx, sx, sy, tr, opened, time, dPlayer);
            // TASK-26.3 · 隐藏道具/补给点克制像素闪光亮点提示
            if (tr.hidden && !opened) {
              var pulse = Math.sin(time * 0.006 + mx * 0.7 + my * 1.1);
              if (pulse > -0.25) {
                var cxH = sx + Math.floor(T / 2);
                var cyH = sy + Math.floor(T / 2);
                ctx.fillStyle = pulse > 0.45 ? '#FFF3C4' : '#C8A252';
                ctx.fillRect(cxH - 1, cyH - 4, 2, 8);
                ctx.fillRect(cxH - 4, cyH - 1, 8, 2);
              }
            }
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

      for(const p of path){
        const x=p.x*T-camPxX+T/2-(p.x-p.prev.x)*T/2;
        const y=p.y*T-camPxY+T/2-(p.y-p.prev.y)*T/2;
        ctx.fillStyle='#674424';ctx.fillRect(x-3,y-2,6,5);
        ctx.fillStyle=(p.n+Math.floor(time/260))%4?'#efbf68':'#fff3ae';ctx.fillRect(x-2,y-2,4,3);
      }
      for(const node of TSG.SUB_BOSSES||[]){
        const x=node.mapPos.x*T-camPxX,y=node.mapPos.y*T-camPxY;
        if(x<0||x>W||y<0||y>H||!TSG.Front.allowed(this.state,node))continue;
        ctx.fillStyle='#501e19';
        ctx.fillRect(x+3,y+2,T-6,T-4);
        ren.drawText(ctx,'战',x+T/2,y+T/2,C.gold,14,'center',true);
      }
      // 五大地域生态氛围微粒（桃园飞花 / 北疆细雪扬沙 / 荆楚江雾 / 巴蜀山岚 / 江东花絮）
      var isTaoyuanNear = Math.abs(this.state.playerX - 324) <= 18 && Math.abs(this.state.playerY - 30) <= 16;
      var regionKeyNow = (TSG.getRegionKey && typeof TSG.getRegionKey === 'function')
        ? TSG.getRegionKey(this.state.playerX, this.state.playerY) : 'central';
      var ambientColor = isTaoyuanNear ? 'rgba(249, 168, 212, 0.72)'
        : regionKeyNow === 'north' ? 'rgba(226, 232, 240, 0.45)'
        : regionKeyNow === 'jingchu' ? 'rgba(186, 218, 224, 0.32)'
        : regionKeyNow === 'bashu' ? 'rgba(194, 224, 206, 0.32)'
        : regionKeyNow === 'jiangdong' ? 'rgba(244, 210, 198, 0.44)'
        : 'rgba(218, 198, 152, 0.28)';
      var ambientCount = isTaoyuanNear ? 10 : 8;
      ctx.fillStyle = ambientColor;
      for (var ptI = 0; ptI < ambientCount; ptI++) {
        var ppx = ((ptI * 127 + Math.floor(time / 30)) % (W + 40)) - 20;
        var ppy = ((ptI * 83 + Math.floor(time / 38)) % (H - 90)) + 48;
        ctx.fillRect(ppx, ppy, isTaoyuanNear ? 3 : 4, regionKeyNow === 'jingchu' || regionKeyNow === 'bashu' ? 2 : 3);
      }

      // 绘制经典吞食天地排队行军队列（按屏幕 Y 深度排序，防止前后穿模）
      var fac = TSG.FACTIONS[this.state.factionId];
      var fCol = fac ? fac.color : C.shu;
      if (TSG.Journey) TSG.Journey.field(ctx,this,camPxX,camPxY,time);
      var drawActors = [];
      for (var pi = Math.min(5,this.state.party.length) - 1; pi >= 1; pi--) {
        var follower = this.state.party[pi];
        var tPos = this.trail[pi - 1];
        if (!tPos) continue;
        var fwx = this.moving ? ((tPos.prevX + (tPos.x - tPos.prevX) * t) * T) : (tPos.x * T);
        var fwy = this.moving ? ((tPos.prevY + (tPos.y - tPos.prevY) * t) * T) : (tPos.y * T);
        var fx = Math.round(fwx - camPxX);
        var fy = Math.round(fwy - camPxY);
        if (fx > -T && fy > -T && fx < W && fy < H) {
          drawActors.push({ x: fx, y: fy, dir: tPos.dir || this.dir, frame: this.stepFrame + pi, color: follower.color || fCol, unit: follower, trail: tPos, isLeader: false });
        }
      }
      var leader = this.state.party[0] || { id: 'liubei', color: fCol, accent: '#ffd85a' };
      var px = Math.round(leaderWX - camPxX);
      var py = Math.round(leaderWY - camPxY);
      drawActors.push({ x: px, y: py, dir: this.dir, frame: this.stepFrame, color: fCol, unit: leader, isLeader: true });
      drawActors.sort(function (a, b) {
        if (a.y !== b.y) return a.y - b.y;
        return a.isLeader ? 1 : (b.isLeader ? -1 : 0);
      });
      for (var ai = 0; ai < drawActors.length; ai++) {
        var act = drawActors[ai];
        ren.drawPlayerSprite(ctx, act.x, act.y, act.dir, act.frame, act.color, act.unit, this.moving, { progress:t,trail:act.trail,ground:act.isLeader?TSG.getTile(this.toX,this.toY):'quiet' });
      }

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
          const overlaps = top => drawActors.some(a =>
            a.x < pillX+pillW && a.x+T > pillX && a.y-10 < top+pillH && a.y+T > top);
          if (overlaps(pillY)) {
            const above = pillY - T - pillH - 12;
            const below = pillY + T + 6;
            if (above >= 48 && !overlaps(above)) pillY = above;
            else if (below + pillH < H && !overlaps(below)) pillY = below;
            else pillX = px > W/2 ? px-pillW-6 : px+T+6;
          }
          ctx.fillStyle = 'rgba(14, 13, 12, 0.78)';
          ctx.fillRect(pillX, pillY, pillW, pillH);
          ctx.strokeStyle = lbl.borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1);
          ren.drawText(ctx, lbl.text, pillX + pillW / 2, pillY + 2, lbl.color, 12, 'center', true);
        }
        ctx.restore();
      }

      // #20 · 三国地标古碑巡礼（6 处历史古迹碑刻，靠近可调查并收录至 state.visitedSteles）
      var WORLD_STELES = TSG.WORLD_STELES || (TSG.WORLD_STELES = [
        { id: 'stele_taoyuan', name: '桃园古碑', x: 326, y: 31, lines: ['【桃园旧址】「建安之前，三义盟于桃下，不求同生，但愿同死。」', '碑侧桃花虽落，春风犹带故人意气。'] },
        { id: 'stele_hulao', name: '虎牢古垒碑', x: 256, y: 122, lines: ['【虎牢古垒】「关东诸侯盟于酸枣，惟玄德兄弟与孙文台血战关前。」', '残垣尚存箭痕，风过如闻金鼓。'] },
        { id: 'stele_longzhong', name: '隆中茅庐碑', x: 218, y: 186, lines: ['【隆中旧庐】「草庐对罢，天下三分之势已定于方寸。」', '竹影摇窗，犹见羽扇指点山河。'] },
        { id: 'stele_chibi', name: '赤壁古岸碑', x: 248, y: 214, lines: ['【赤壁古岸】「黄盖火船顺东南风而发，曹军楼船灰飞烟灭。」', '江涛拍石，千载犹存焦烟气。'] },
        { id: 'stele_baidi', name: '白帝托孤碑', x: 162, y: 204, lines: ['【白帝城畔】「君才十倍曹丕，必能安国，终定大事。」', '三峡猿声凄清，孤臣之志由此长存。'] },
        { id: 'stele_wuzhang', name: '五丈原秋风碑', x: 148, y: 128, lines: ['【五丈原】「秋风五丈原，鞠躬尽瘁，死而后已。」', '星落秋原，营垒犹整齐如生。'] },
      ]);
      for (var sti = 0; sti < WORLD_STELES.length; sti++) {
        var stObj = WORLD_STELES[sti];
        const key=stObj.id.slice(6),story=this.state.storyState?.flags||{};
        if(key==='taoyuan'&&!this.state.recruitedBrothers?.oathDone&&!story.oath_completed)continue;
        if(key==='longzhong'&&!this.state.party.concat(this.state.reserves||[]).some(u=>u.id==='zhugeliang')&&!this.state.memorials?.zhugeliang)continue;
        if(key==='baidi'&&!story.a2_e10_baidi_entrust_done)continue;
        if(key==='wuzhang'&&!story.dead_zhuge_liang&&!this.state.memorials?.zhugeliang)continue;
        if((key==='hulao'||key==='chibi')&&this.state.townOwners?.[key]!=='shu')continue;
        var stx = stObj.x * T - camPxX;
        var sty = stObj.y * T - camPxY;
        if (stx > -T && sty > -T && stx < W && sty < H) {
          var stSeen = !!(this.state.visitedSteles && this.state.visitedSteles[stObj.id]);
          ctx.fillStyle = '#3a342c';
          ctx.fillRect(stx + 10, sty + 22, 12, 6);
          ctx.fillStyle = stSeen ? '#9c8a6e' : '#C8A252';
          ctx.fillRect(stx + 12, sty + 8, 8, 15);
          ctx.fillStyle = '#E6DEC8';
          ctx.fillRect(stx + 14, sty + 11, 4, 2);
          ctx.fillRect(stx + 14, sty + 15, 4, 2);
          if (!stSeen && this.mode==='explore' && !TSG.Game?.chronicleOpen && !TSG.EventStage?.current && Math.abs(this.state.playerX - stObj.x) + Math.abs(this.state.playerY - stObj.y) <= 2) {
            this.state.visitedSteles = this.state.visitedSteles || {};
            this.state.visitedSteles[stObj.id] = true;
            if (TSG.Game && TSG.Game.toast && typeof document !== 'undefined') {
              try { TSG.Game.toast('巡礼古碑【' + stObj.name + '】已收录！' + stObj.lines[0]); } catch (e) {}
            }
          }
        }
      }

      // #2 · 大地图季节色温微调（随章节年份春夏秋冬渐变，低饱和克制，零额外贴图）
      var chSeasonIdx = (this.state && typeof this.state.chapterIdx === 'number') ? this.state.chapterIdx : 0;
      var seasonVeils = [
        'rgba(180, 220, 165, 0.04)', 'rgba(190, 215, 160, 0.04)',
        'rgba(235, 185, 110, 0.05)', 'rgba(225, 170, 95, 0.06)',
        'rgba(210, 145, 78, 0.07)', 'rgba(195, 130, 72, 0.07)',
        'rgba(130, 165, 205, 0.08)', 'rgba(120, 155, 198, 0.09)',
        'rgba(175, 135, 92, 0.07)', 'rgba(145, 155, 178, 0.06)',
      ];
      ctx.fillStyle = seasonVeils[chSeasonIdx] || seasonVeils[0];
      ctx.fillRect(0, 44, W, H - 44);

      // #11 · 大地图主线目标罗盘微标（目标在屏外时指向方位并显示估算步距）
      var compTarget = null;
      if (TSG.Front && TSG.Front.next) {
        var fnNext = TSG.Front.next(this.state);
        if (fnNext && fnNext.mapPos) compTarget = { name: fnNext.name, x: fnNext.mapPos.x, y: fnNext.mapPos.y };
      }
      if (!compTarget && TSG.CHAPTERS && TSG.CHAPTERS[chSeasonIdx]) {
        var chTgs = TSG.CHAPTERS[chSeasonIdx].targets || [];
        for (var cti = 0; cti < chTgs.length; cti++) {
          var ctw = TSG.TOWNS && TSG.TOWNS[chTgs[cti]];
          if (ctw && this.state.townOwners && this.state.townOwners[ctw.id] !== 'shu') {
            compTarget = { name: ctw.name, x: ctw.x, y: ctw.y };
            break;
          }
        }
      }
      const toRelay=this.state.chapterIdx===1&&this.state.townOwners.sishui==='shu'&&!this.state.visitedTowns?.chenliu_v&&this.state.townOwners.hulao!=='shu';
      if(toRelay)compTarget=TSG.TOWNS.chenliu_v;
      if(!this.state.chapterIdx){
        const recruit=TSG.getFieldTargets(this.state)[0];
        if(recruit==='taoyuan'||recruit==='zhuojun')compTarget=TSG.TOWNS[recruit];
      }
      if(TSG.Game.optionalFront?.().length)compTarget=null;
      if (compTarget && this.mode === 'explore') {
        var cdx = compTarget.x - this.state.playerX;
        var cdy = compTarget.y - this.state.playerY;
        var cDist = Math.abs(cdx) + Math.abs(cdy);
        if (cDist > 10) {
          var cAng = Math.atan2(cdy, cdx);
          var arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
          var aIdx = ((Math.round(cAng / (Math.PI / 4)) % 8) + 8) % 8;
          var compTxt = arrows[aIdx] + ' ' + compTarget.name + ' · ' + cDist + '步';
          ctx.fillStyle = 'rgba(14, 13, 12, 0.80)';
          ctx.fillRect(W - 186, 52, 174, 22);
          ctx.strokeStyle = '#8C6D32';
          ctx.lineWidth = 1;
          ctx.strokeRect(W - 185.5, 52.5, 173, 21);
          ren.drawText(ctx, compTxt, W - 99, 57, '#D8B36A', 11, 'center', true);
        }
      }

      // S6 · 精简大地图流云数量（4→2 朵极淡流云，保持画面纯净且兼顾高空层次）
      var clShift = Math.floor(time / 95) % (W + 260);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (var ci = 0; ci < 2; ci++) {
        var cpx = ((ci * 480 + clShift) % (W + 260)) - 130;
        var cpy = 76 + ci * 220;
        var cw = 64 + ci * 18;
        ctx.fillStyle = 'rgba(230, 222, 200, 0.11)';
        ctx.fillRect(cpx + 14, cpy, cw - 28, 4);
        ctx.fillRect(cpx + 4, cpy + 4, cw - 8, 5);
      }
      ctx.restore();

      // 顶部状态条（墨底遮罩 + 安全内边距）
      ren.drawBox(ctx, 6, 6, W - 12, 40);
      var st = this.getStrategist();
      var ch = TSG.CHAPTERS[this.state.chapterIdx || 0] || TSG.CHAPTERS[0];
      var targetNames = ch.targets.filter(function (tid) {
        return TSG.WorldScene.state.townOwners[tid] !== TSG.WorldScene.state.factionId;
      }).map(function (tid) {
        var tw = TSG.TOWNS[tid];
        return tw.name + '(Lv' + (tw.recLv || 1) + ')';
      }).join('、') || '全达成';
      if (TSG.Front) targetNames = TSG.Front.hint(this.state);
      if(toRelay)targetNames='东南 · 陈留驿站补给';
      const ride=this.convoy();
      const here=TSG.getTownAt(this.state.playerX,this.state.playerY);
      const box=TSG.getTreasureAt?.(this.state.playerX,this.state.playerY);
      if(!this.moving&&this.mode==='explore'){
        const prompt=box&&!this.state.openedTreasures?.[box.id]&&!box.hidden?'确认 · 开箱':ride?'确认 · 随粮车赴'+ride.name:'';
        if(prompt){
          const width=prompt.length*14+16,x=Math.max(6,Math.min(W-width-6,px+16-width/2)),y=Math.max(52,py-29);
          ctx.fillStyle='#221a13';ctx.fillRect(x,y,width,23);
          ren.drawText(ctx,prompt,x+width/2,y+4,C.gold,13,'center',true);
        }
      }
      if(here?.id==='hulao'&&this.state.townOwners.hulao==='shu')targetNames='确认入关 · 左右通行';

      ctx.fillStyle = 'rgba(200,162,82,.07)';
      for (let x = 18; x < W - 20; x += 12) ctx.fillRect(x, 37, 6, 2);
      ctx.fillStyle = '#8C6D32';
      for (const x of [196, 466, 656, W - 152]) ctx.fillRect(x, 14, 1, 24);
      ctx.fillStyle = '#B83B2A';
      ctx.fillRect(14, 14, 4, 23);
      ren.drawFittedText(ctx, '第' + ch.num + '章·' + ch.year + ' ' + ch.title, 22, 18, 170, C.gold, 12, true);
      ren.drawText(ctx, '目标', 204, 18, '#9DC9AF', 12, 'left', true);
      ren.drawFittedText(ctx, targetNames, 234, 17, 226, '#FFDF92', 13, true);
      ren.drawFittedText(ctx, '金 ' + this.state.gold, 474, 18, 76, C.gold, 12);
      ren.drawFittedText(ctx, '策 ' + this.state.sp + '/' + TSG.getMaxSP(st, this.state), 554, 18, 96, C.text, 12);
      var encRatio = this.getEncounterDangerRatio ? this.getEncounterDangerRatio() : 0;
      var encColor = encRatio >= 0.75 ? '#B83B2A' : (encRatio >= 0.45 ? '#C8A252' : '#5A8F7B');
      ren.drawText(ctx, '敌情', 664, 18, '#A89F8D', 11, 'left', false);
      ren.drawBar(ctx, 692, 19, 64, 8, encRatio, encColor, '#0E0D0C', { cells: 8 });
      var ftHudOk = TSG.isFastTravelUnlocked ? TSG.isFastTravelUnlocked(this.state) : false;
      ren.drawText(ctx, ftHudOk ? '[T]驿' : '[T]驿(闭)', W - 78, 17, ftHudOk ? '#C8A252' : '#6E685C', 12, 'right');
      ren.drawText(ctx, '[X]菜单', W - 16, 17, C.dim, 12, 'right');

      // Task 18.10 · 仅显示当前任务邻近局部战区小地图（严禁全局透视缩略图）
      if (this.mode === 'explore' && ren.drawLocalTaskMinimap) {
        var mmX = (TSG.Touch && TSG.Touch.enabled) ? W - 212 : W - 158;
        ren.drawLocalTaskMinimap(ctx, mmX, 54, 146, 98, this.state, time);
      }

      // 右下角仅在显著状态时显示克制文本（骄心 >= 40 或哀兵必胜）
      if (this.mode === 'explore') {
        var brTexts = [];
        if (TSG.Hubris) {
          var hv = TSG.Hubris.getValue(this.state);
          var ht = TSG.Hubris.getTier(hv);
          if (hv >= 40) brTexts.push('骄心:' + hv + (ht.id !== 'safe' ? '(' + ht.label + ')' : ''));
        }
        if (TSG.Buffs && TSG.Buffs.has(this.state, 'aibing_bisheng')) {
          brTexts.push('哀兵必胜');
        }
        if (brTexts.length > 0) {
          var brStr = brTexts.join(' · ');
          ren.drawText(ctx, brStr, W - 14, H - 24, '#E6DEC8', 12, 'right', true);
          if (TSG.UIHitbox && TSG.UIHitbox.register) {
            var selfHb = this;
            TSG.UIHitbox.register('world_hubris_badge', W - 210, H - 34, 200, 26, function () {
              selfHb.hubrisReturnMode = 'explore';
              selfHb.mode = 'hubrisCycle';
              if (TSG.Audio) TSG.Audio.playSFX('confirm');
            });
          }
        }
      }

      // 弹窗覆盖层（1226-Debug Items 1/2：已移除军略技能树、天下大势图，战功成就迁至【史册】）
      if (this.mode === 'skillTree' || this.mode === 'achievements' || this.mode === 'map') {
        this.mode = 'explore';
      }
      if (this.mode === 'menu') {
        var selfWm = this;
        var wMenuItems = ['编队 / 军师', '装备换装(6格)', '恢复4策·各≤450 共+'+this.state.party.reduce((n,g)=>n+(g.soldiers>0?Math.min(450,g.maxSoldiers-g.soldiers):0),0), this.formationLabel(), '快速存档', '读取存档'];
        for (const id of TSG.Game.optionalFront?.() || []) {
          wMenuItems.push(id === 'finale' ? '终章 · 剑阁抉择' : '挑战 · ' + TSG.TOWNS[id].name);
        }
        wMenuItems.push('返回标题');
        if (this.menuIdx >= wMenuItems.length) this.menuIdx = 0;
        ren.drawMenu(ctx, 20, 62, 236, 30 + 34*wMenuItems.length, wMenuItems, this.menuIdx, {
          lineH: 34, size: 15, hitboxPrefix: 'world_menu',
          onItemHover: function (i) { selfWm.menuIdx = i; },
          onItemClick: function (i) { selfWm.menuIdx = i; selfWm.handleKey('confirm'); },
        });
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          ctx.fillStyle = '#0E0D0C';
          const closeY=100+wMenuItems.length*34;
          ctx.fillRect(20, closeY, 92, 28);
          ctx.strokeStyle = C.boxInner;
          ctx.strokeRect(20.5, closeY+.5, 91, 27);
          ren.drawText(ctx, '返回 [X]', 66, closeY+8, C.text, 12, 'center', false);
          TSG.UIHitbox.register('world_menu_back', 20, closeY, 92, 28, function () { selfWm.handleKey('cancel'); });
        }
      } else if (this.mode === 'equip') {
        TSG.FieldGear.draw(this,ctx,W,H);
      } else if (this.mode === 'hubrisCycle' && ren.drawHubrisCycleDiagram) {
        var selfHc = this;
        ren.drawHubrisCycleDiagram(ctx, 88, 76, W - 176, H - 152, this.state);
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          TSG.UIHitbox.register('world_hubris_close', 0, 0, W, H, function () {
            selfHc.mode = selfHc.hubrisReturnMode || 'status';
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
          });
        }
      } else if (this.mode === 'status') {
        var selfSt = this;
        if (typeof this.statusIdx !== 'number' || this.statusIdx >= this.state.party.length) this.statusIdx = 0;
        ren.drawBox(ctx, 56, 52, W - 112, H - 104);
        ren.drawGoldFrame(ctx,56,52,W-112,H-104);
        var effFmSt = TSG.getEffectiveFormation ? TSG.getEffectiveFormation(this.state) : (TSG.FORMATIONS[this.state.formation] || TSG.FORMATIONS.san);
        var fmNeed5St = (this.state.party && this.state.party.length < (TSG.FORMATION_MIN_PARTY || 5)) ? '（需集齐5人成阵）' : '';
        var tLvShow = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (this.state.party[0] ? this.state.party[0].lv : 1);
        ren.drawText(ctx, '队伍整备 · 队Lv.' + tLvShow + ' · 阵型：' + effFmSt.name + fmNeed5St + ' · 后备' + (this.state.reserves ? this.state.reserves.length : 0) + '人', W / 2, 70, C.gold, 17, 'center', true);
        var wSyns = TSG.getActiveSynergies ? TSG.getActiveSynergies(this.state.party.slice(0,5)) : [];
        var wSynLine = wSyns.length > 0
          ? ('激活羁绊：' + wSyns.map(function (s) { return '「' + s.name + '」' + s.desc; }).join('  ·  '))
          : '激活羁绊：暂无（↑↓选人，Enter交换位序，←→任命军师，[Q]换阵）';
        ren.drawText(ctx, wSynLine.length > 68 ? (wSynLine.slice(0, 68) + '…') : wSynLine, W / 2, 96, wSyns.length > 0 ? '#fbbf24' : '#9aa4c8', 12, 'center', wSyns.length > 0);
        this.state.party.forEach(function (g, i) {
          TSG.syncLegacyEquipFields(g);
          var y = 122 + i * (selfSt.state.party.length>5?59:76);
          var isSel = (selfSt.statusIdx === i);
          var isSwap = (selfSt.statusSwapIdx === i);
          if (isSel || isSwap) {
            ctx.fillStyle = isSwap ? 'rgba(200, 162, 82, 0.24)' : 'rgba(255, 255, 255, 0.08)';
            ctx.fillRect(72, y - 4, 652, 70);
            ctx.strokeStyle = isSwap ? '#ffd85a' : '#8c6d32';
            ctx.lineWidth = isSwap ? 2 : 1;
            ctx.strokeRect(72.5, y - 3.5, 651, 69);
          }
          var eqSummary = TSG.EQUIP_SLOTS.map(function (sl) {
            var id = g.equip[sl];
            return id && TSG.ITEMS[id] ? (TSG.ITEMS[id].name + (g.equipPlus[sl] ? '+' + g.equipPlus[sl] : '')) : '-';
          }).join(' / ');
          var slotTag = i === 0 ? '[1·大将] ' : ('[' + (i + 1) + '位] ');
          var rkTag = (g.rank && TSG.getRankMeta) ? (' [' + TSG.getRankMeta(g).name + ']') : '';
          var roleMeta = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          var passMeta = TSG.getGeneralPassive ? TSG.getGeneralPassive(g.id) : null;
          var stTraitSt = (g.id === TSG.WorldScene.state.strategistId && TSG.getStrategistTrait) ? TSG.getStrategistTrait(g) : null;
          var tm = g.temper || { blade: 0, guard: 0, swift: 0, mind: 0 };
          var tmTxt = '磨炼:刃+' + tm.blade + '/骨+' + tm.guard + '/步+' + tm.swift + '/谋+' + tm.mind;
          var ageSt = (TSG.OfficerAge && TSG.OfficerAge.getAge) ? TSG.OfficerAge.getAge(g.id, TSG.WorldScene.state) : null;
          var ageTag = typeof ageSt === 'number' ? (' · ' + ageSt + '岁') : '';
          if (ren.drawPortrait) ren.drawPortrait(ctx, 84, y, 60, g);
          ren.drawText(ctx, (isSwap ? '★' : '') + slotTag + g.name + rkTag + (g.id === TSG.WorldScene.state.strategistId ? ' [军师]' : '') + (roleMeta ? ('  ' + roleMeta.name) : '') + '  Lv.' + g.lv + ageTag, 156, y, isSel ? '#ffd85a' : C.gold, 13, 'left', true);
          ren.drawText(ctx, '兵 ' + g.soldiers + '/' + g.maxSoldiers + '  攻' + TSG.getGeneralAtk(g) + ' 防' + TSG.getGeneralDef(g) + ' 智' + TSG.getGeneralInt(g) + ' 速' + TSG.getGeneralSpd(g), 156, y + 21, '#E6DEC8', 12);
          var descSt = stTraitSt ? ('军师特质【' + stTraitSt.name + '】' + stTraitSt.desc) : (passMeta ? ('被动【' + passMeta.name + '】' + passMeta.desc) : (roleMeta ? roleMeta.desc : ''));
          ren.drawText(ctx, descSt.length > 44 ? (descSt.slice(0, 43) + '…') : descSt, 156, y + 39, '#5A8F7B', 11);
          ren.drawText(ctx, (tmTxt + '  |  ' + eqSummary).slice(0, 56), 156, y + 55, '#A89F8D', 10);
          ren.drawBar(ctx, 548, y + 4, 164, 9, g.soldiers / g.maxSoldiers, C.hpGreen);
          if (TSG.positionText && effFmSt.slotAtk && effFmSt.slotDef) {
            const mod = TSG.positionText(effFmSt.slotAtk[i], effFmSt.slotDef[i]);
            ctx.fillStyle = '#20332c';
            ctx.fillRect(548, y + 19, 164, 18);
            ren.drawText(ctx, (TSG.TROOP_TYPES[g.troopType]?.short || '步') + ' · ' + mod, 630, y + 21, '#bde5ca', 11, 'center', true);
          }
          if (TSG.UIHitbox && TSG.UIHitbox.register) {
            TSG.UIHitbox.register('st_row_' + i, 72, y - 4, 652, 70, function () {
              selfSt.statusIdx = i;
              selfSt.handleKey('confirm');
            }, function () { selfSt.statusIdx = i; });
          }
        });

        // 底部快捷按钮：任命军师 / 切换阵型 / 哀兵骄兵循环图
        var bY = H - 84;
        var btns = [
          { id: 'st_strat', x: 84, w: 140, lbl: '→ 任命军师', fn: function () { selfSt.handleKey('right'); } },
          { id: 'st_form', x: 240, w: 140, lbl: '[Q] 切换阵型', fn: function () { selfSt.handleKey('quickForm'); } },
          { id: 'st_hubris', x: 396, w: 180, lbl: '哀兵与骄兵', fn: function () { selfSt.handleKey('cycleHubris'); } },
        ];
        btns.forEach(function (bt) {
          ctx.fillStyle = '#181511';
          ctx.fillRect(bt.x, bY, bt.w, 26);
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 1;
          ctx.strokeRect(bt.x + 0.5, bY + 0.5, bt.w - 1, 25);
          ren.drawText(ctx, bt.lbl, bt.x + bt.w / 2, bY + 6, C.gold, 12, 'center', true);
          if (TSG.UIHitbox && TSG.UIHitbox.register) TSG.UIHitbox.register(bt.id, bt.x, bY, bt.w, 26, bt.fn);
        });
        ren.drawText(ctx, '按 X 返回', W - 84, bY + 6, C.dim, 13, 'right');
      } else if (this.mode === 'loadSlot') {
        var selfWl = this;
        var slots = ['auto', 1, 2, 3].map(function (s) {
          return TSG.Save.slotCard ? TSG.Save.slotCard(s) : (function () {
            var sum = TSG.Save.getSummary(s);
            var lbl = s === 'auto' ? '自动档' : ('栏位' + s);
            var rTag = sum ? (sum.campaignRoute === 'fantasy' ? '[IF] ' : '[史诗] ') : '';
            return sum ? (lbl + ': ' + rTag + '第' + sum.chapterNum + '章 ' + sum.chapterTitle + '  ' + sum.owned + '/' + sum.totalTowns + '城') : (lbl + ': 空');
          })();
        });
        ren.drawMenu(ctx,W/2-300,170,600,224,slots,this.subIdx,{
          lacquer:true,lineH:50,size:15,hitboxPrefix:'world_load',
          onItemHover: function (i) { selfWl.subIdx = i; },
          onItemClick: function (i) { selfWl.subIdx = i; selfWl.handleKey('confirm'); },
        });
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          ctx.fillStyle = '#0E0D0C';
          ctx.fillRect(W / 2 - 48, 404, 96, 28);
          ctx.strokeStyle = C.boxInner;
          ctx.strokeRect(W / 2 - 47.5, 404.5, 95, 27);
          ren.drawText(ctx, '返回 [X]', W / 2, 412, C.text, 12, 'center', false);
          TSG.UIHitbox.register('world_load_back', W / 2 - 48, 404, 96, 28, function () { selfWl.handleKey('cancel'); });
        }
      } else if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        if(this.aftermath){
          TSG.EventStage?.illustrate(ctx,this.aftermath,W,H);
        }
        line={...line,text:line.text.slice(0,this.letters)};
        var speakerGen = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(line.portraitId || line.speaker) : null;
        ren.dialogueFrame(ctx,20,H-154,W-40,134,line.speaker,speakerGen?92:0);
        var textX = 44;
        var maxW = W - textX - 44;
        if (speakerGen && ren.drawPortrait) {
          ren.drawPortrait(ctx, 38, H - 134, 92, speakerGen);
          textX = 148;
          maxW = W - textX - 44;
        }
        ren.drawWrappedText(ctx,line.text,textX,H-124,maxW,25,C.text,17,false);
        ren.pageArrow(ctx,W-52,H-48);
      } else if (this.mode === 'siegeConfirm' && this.pendingTown) {
        var pt = this.pendingTown;
        var avgLv = Math.round(this.state.party.slice(0,5).reduce(function (s, g) { return s + g.lv; }, 0) / Math.max(1, Math.min(5,this.state.party.length)));
        var warn = avgLv < (pt.recLv || 1) ? ('均Lv.' + avgLv + ' 偏低') : ('均Lv.' + avgLv + ' 可试战');
        var relief = pt.id === 'guandu' && TSG.Front?.guandu(this.state);
        var rosterList = (typeof TSG.siegeRoster === 'function') ? TSG.siegeRoster(pt, this.state) : (pt.garrison || []);
        var garSummary = rosterList.map(function (ge, i) {
          var tpl = TSG.GENERALS && TSG.GENERALS[ge.id];
          var tt = ge.troopType || ((tpl && TSG.getTroopType) ? TSG.getTroopType(tpl) : 'inf');
          var ts = (TSG.TROOP_TYPES && TSG.TROOP_TYPES[tt]) ? TSG.TROOP_TYPES[tt].short : '步';
          return (relief?relief[i]:(tpl ? tpl.name : ge.id)) + '[' + ts + ']';
        }).join(' · ');
        var curFmObj = TSG.getEffectiveFormation ? TSG.getEffectiveFormation(this.state) : ((TSG.FORMATIONS && TSG.FORMATIONS[this.state.formation]) || { name: '散开阵' });
        var fmUnder5 = this.state.party && this.state.party.length < (TSG.FORMATION_MIN_PARTY || 5);
        var scPreList = (TSG.Branch && typeof TSG.Branch.getAvailableForTown === 'function')
          ? TSG.Branch.getAvailableForTown(this.state, pt.id, true)
          : [];
        var scPreBr = scPreList[0] || null;
        var scMenuH = scPreBr ? 182 : 146;
        var scMenuY = H - scMenuH - 20;
        var scItems = ['攻城不可撤 · 请先补给', '[Q] '+this.formationLabel()];
        if (scPreBr) scItems.push('［支线］' + (scPreBr.entryLabel || scPreBr.title));
        scItems.push('暂且退兵（稍后再战）');
        var scHighlight = this.confirmIdx === 0 ? 0 : (scPreBr ? (this.confirmIdx === 1 ? 2 : 3) : 2);
        var scEra = (typeof TSG.getChapterEraSummary === 'function') ? TSG.getChapterEraSummary(this.state.chapterIdx || 0) : null;
        var sbRow = (TSG.STRATEGIST_BRIEFS && TSG.STRATEGIST_BRIEFS[pt.id]) || null;
        var fmMatched = !!(sbRow && sbRow.recommendedForm && curFmObj && curFmObj.name === sbRow.recommendedForm && !fmUnder5);
        var scout = sbRow ? (sbRow.brief + (sbRow.recommendedForm ? ('（宜用' + sbRow.recommendedForm + (fmMatched ? ' · ✓已列此阵' : '') + '）') : '')) : siegeNotes[pt.id];
        if (pt.id==='hulao' && !TSG.siegeRoster(pt,this.state).some(g=>g.id==='lvbu'))
          scout='西凉军据险而守，先破前锋。';
        if (pt.id === 'chibi') scout += this.state.party.some(g=>g.id==='zhugeliang' && g.soldiers>0) ? '孔明已出阵。' : '孔明未就绪。';
        var preview=Object.create(TSG.Battle);
        preview.state=this.state;
        var missing=this.state.party.reduce((n,g)=>n+Math.max(0,g.maxSoldiers-g.soldiers),0);
        var heals=preview.getAvailableSkills().filter(k=>k.fx==='heal'&&k.target==='ally_all');
        var casts=heals.length?Math.floor(this.state.sp/Math.min(...heals.map(k=>preview.getSkillCost(k)))):0;
        var report=TSG.Journey?.book(this.state).duels[pt.id];
        var retry=report?.result==='lost'&&report.turn;
        const panelTop=H-206-(retry?24:0)-(scout?36:0);
        ren.drawBox(ctx,20,panelTop,W-360,H-20-panelTop);
        const ready = avgLv >= (pt.recLv || 1);
        const accent = ready ? '#92d9bb' : '#ffac79';
        const line = (label,y,color,size=13,bold=false) =>
          ren.drawText(ctx,label,40,y,color,size,'left',bold,W-400);
        ren.drawFittedText(ctx,'攻打 · '+pt.name,40,panelTop+13,W-660,'#ffe0a0',18,true);
        ren.drawText(ctx,'参考（不限）Lv.'+(pt.recLv||1)+'    '+warn,W-360,panelTop+15,accent,16,'right',true,240);
        ctx.fillStyle='#705936';
        ctx.fillRect(40,panelTop+40,W-400,1);
        if(scout) {
          var stAdvisor = (this.state.party || []).find(function (g) { return g && g.id === TSG.WorldScene.state.strategistId; }) || (this.state.party && this.state.party[0]);
          if (stAdvisor && ren.drawPortrait) {
            ren.drawPortrait(ctx, 40, panelTop + 46, 36, stAdvisor, { breathAmp: 0 });
            ren.drawWrappedText(ctx, (stAdvisor.name || '军师') + '建言：' + scout, 84, panelTop + 46, W - 446, 18, '#ecd4a2', 13, false);
          } else {
            ren.drawWrappedText(ctx, '军情：' + scout, 40, panelTop + 46, W - 400, 18, '#ecd4a2', 13, false);
          }
        }
        if(retry) line('上次第 '+report.turn+' 回合败退 · '+report.form+' · 首退 '+(report.first||'未记'),H-161,'#ffc79e');
        line(missing?'缺兵 '+missing:'兵力已满',H-136,missing?'#ffac79':'#92d9bb',14,true);
        ren.drawText(ctx,'招魂丹 '+(this.state.items?.zhaohundan||0)+' 份    策力 '+this.state.sp+'    '+(heals.length?'当前策力最多可施群疗 '+casts+' 次（按最低消耗）':'未习得群疗'),172,H-136,C.text,13,'left',false,W-532);
        line('敌阵   '+(garSummary||'未知'),H-109,'#ffcab1');
        line('我阵   '+curFmObj.name,H-84,'#98dfc3',14,true);
        ren.drawText(ctx,fmUnder5?'五人方可成阵':'Q / ← → 换阵',W-360,H-84,'#cec4b1',12,'right');
        line(TSG.formatFormationPreview ? TSG.formatFormationPreview(curFmObj) : pt.desc,H-62,'#d5cbb7',12);
        if(scEra) line(scEra.eraSpan+' · '+scEra.keyEvent+'   '+scEra.factionSituation.slice(0,18)+(scEra.factionSituation.length>18?'…':''),H-41,'#b7ad98',12);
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
          var tasks=TSG.Journey && TSG.Journey.todo(selfFT.state,tw);
          return '[' + rName + '·' + tTag + '] ' + tw.name + (tasks ? ' · '+tasks : '  (推荐Lv.' + (tw.recLv || 1) + ')');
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
        ren.drawText(ctx, (this.crushIdx === 0 ? '▶ ' : '') + '[Space/点击] 铁骑碾压（经验八成，金随库存折算）', btn1X + btn1W / 2, btnY + 7, this.crushIdx === 0 ? C.gold : C.text, 13, 'center', this.crushIdx === 0);
        ren.drawBox(ctx, btn2X, btnY, btn2W, btnH, this.crushIdx === 1 ? C.gold : C.boxInner);
        ren.drawText(ctx, (this.crushIdx === 1 ? '▶ ' : '') + '[Esc] 正常交战', btn2X + btn2W / 2, btnY + 7, this.crushIdx === 1 ? C.gold : C.text, 13, 'center', this.crushIdx === 1);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('crush_auto', btn1X, btnY, btn1W, btnH, function () { selfCr.crushIdx = 0; selfCr.handleKey('confirm'); }, function () { selfCr.crushIdx = 0; });
          TSG.UIHitbox.register('crush_fight', btn2X, btnY, btn2W, btnH, function () { selfCr.crushIdx = 1; selfCr.handleKey('confirm'); }, function () { selfCr.crushIdx = 1; });
        }
      } else if (this.mode === 'message') {
        ren.drawBox(ctx, 20, H - 134, W - 40, 114);
        ren.drawWrappedText(ctx, this.message, 46, H - 106, W - 110, 26, C.text, 17, true);
        ren.drawText(ctx, '▼', W - 40, H - 50, C.gold, 16);
      }
    },
  };
})();
