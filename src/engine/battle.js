(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;

  var weatherShort = { clear: '晴', wind: '风', rain: '雨', fog: '雾' };
  function countAlive(units) {
    var count = 0;
    for (var i = 0; i < units.length; i++) {
      if (units[i] && units[i].soldiers > 0) count++;
    }
    return count;
  }

  const badgeText=new Map();
  function modifier(key,value){
    const id=key+value;
    if(!badgeText.has(id))badgeText.set(id,TSG.modifierLabel(key,value));
    return badgeText.get(id);
  }
  const lineCenter = 268;
  const ranks={zhangjiao:'天公将军',zhangbao:'地公将军',zhangliang:'人公将军'};
  const battleName=u=>ranks[u.id]?ranks[u.id]+' · '+u.name:u.name;
  function rowY(slot,count) {
    return lineCenter + (slot - (Math.min(5,count)-1)/2)*58;
  }
  function formationStats(profile,base,count) {
    const rows=Array.from({length:count},(_,i)=>({
      atk:profile?.slotAtk?.[i] ?? base?.atk ?? 1,
      def:profile?.slotDef?.[i] ?? base?.def ?? 1
    }));
    const first=rows[0];
    const common=first && rows.every(r=>r.atk===first.atk && r.def===first.def);
    return {rows, common, label:common ? [modifier('攻',first.atk),modifier('防',first.def)].filter(Boolean).join(' ') : ''};
  }
  function front(state) {
    return state.party.length > 5 ? state.party.slice(0, 5) : state.party;
  }
  function offensive(skill) {
    return ['attack','confuse','assassinate'].includes(skill.type);
  }
  function potency(skill) {
    return skill.type !== 'attack' ? 1 : skill.target === 'enemy_one' ? .64 : .40;
  }
  function planChance(actor, target) {
    const gap = TSG.getGeneralInt(actor) - TSG.getGeneralInt(target);
    return Math.max(.10, Math.min(.98, .88 + gap * (gap < 0 ? .018 : .003)));
  }
  TSG.Battle = {
    planChance,
    active: false,
    state: null,
    enemies: [],
    isSiege: false,
    townId: null,
    dungeonId: null,
    returnScene: 'world',
    turnNum: 1,
    triggeredEvents: {},
    introText: null,
    onFinish: null,

    phase: 'command', // command, subSkill, subForm, subItem, targetEnemy, targetAlly, message, recruit
    cmdIdx: 0,
    subIdx: 0,
    targetIdx: 0,
    pendingAction: null,
    commands: ['攻击', '阵型', '计策', '道具', '总攻', '撤退', '敌情'],
    manualCommands: ['攻击', '防御', '计策', '道具', '总攻', '撤退', '敌情', '阵型'],
    inspectIdx: 0,
    manualOrders: [],
    lastRoundOrders: [],
    orderIdx: 0,
    guanyuCleaveUsed: false,
    difficulty: null,
    cutin: null,
    cutinCooldownTurn: -1,
    uiRects: [],
    msgQueue: [],
    msgTimer: 0,
    autoRound: false,
    shieldTurns: 0,
    weather: 'clear',
    roundQueue: [],
    fx: null,
    flashUnit: null,
    lungeUnit: null,
    actionAnim: null,
    floatingTexts: [],
    shakeTimer: 0,
    shakeMag: 0,
    pendingRecruits: [],
    recruitIdx: 0,
    recruitBonus: 0,
    activeSynergies: [],
    synergySet: {},
    taoyuanInterceptsLeft: 0,
    wuhuFollowupUsed: false,
    morale: 50,
    enemyBlindTurns: 0,
    hitstopTimer: 0,
    battleLog: [],
    logOpen: false,
    openDialogueQueue: [],
    openDialogueIdx: 0,
    openDialogueMeta: null,
    _battleSceneRenderedBeforeOpenDialogue: false,
    preludeQueue: [],
    preludeIdx: 0,
    preludeTimer: 0,
    preludeMeta: null,

    // 1226-Debug Item 4 · 干脆利落的 1x 默认战斗节奏（声明式集中管理，保留按键/点击快进与 2x 倍速）
    PACING: {
      meleeImpact: 0.18,
      meleeDuration: 0.36,
      rangedImpact: 0.20,
      rangedDuration: 0.36,
      skillImpact: 0.24,
      skillDuration: 0.44,
      defendImpact: 0.12,
      defendDuration: 0.24,
      itemImpact: 0.14,
      itemDuration: 0.28,
      autoMsgHold: 0.42,
      manualMsgHold: 0.26,
      pushMsgAutoHold: 0.32,
      floatLife: 0.85,
      floatRiseSpeed: 30,
      fxSpeed: 2.2,
      hitFlashDur: 0.075,
      recoilDur: 0.16,
      skipImpactGuard: 0.05,
    },

    getCommanderPortraitRects: function () {
      var W = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      return {
        ally: { x: 16, y: 56, size: 64 },
        enemy: { x: W - 80, y: 56, size: 64 },
      };
    },

    getActiveLevelUpSummary: function () {
      if (this.phase !== 'message' || !this.msgQueue || !this.msgQueue[0]) return null;
      return this.msgQueue[0].levelUpSummary || null;
    },

    startPrelude: function (beats, meta) {
      if (TSG.BattleDialogue && TSG.BattleDialogue.startPrelude) {
        return TSG.BattleDialogue.startPrelude(this, beats, meta);
      }
      if (!Array.isArray(beats) || beats.length === 0) return false;
      this.preludeQueue = beats.slice(); this.preludeIdx = 0; this.preludeTimer = 0; this.preludeMeta = meta || {};
      this.phase = 'prelude'; return true;
    },

    advancePrelude: function () {
      if (TSG.BattleDialogue && TSG.BattleDialogue.advancePrelude) {
        return TSG.BattleDialogue.advancePrelude(this);
      }
      if (this.phase !== 'prelude') return false;
      this.preludeIdx++; this.preludeTimer = 0;
      if (this.preludeIdx >= this.preludeQueue.length) {
        var meta = this.preludeMeta; this.preludeQueue = []; this.preludeIdx = 0; this.preludeMeta = null;
        if (meta && Array.isArray(meta.afterOpenDialogue) && meta.afterOpenDialogue.length > 0) this.startOpenDialogue(meta.afterOpenDialogue, meta.afterOpenMeta || null);
        else this.phase = this.msgQueue.length > 0 ? 'message' : 'command';
        return false;
      }
      return true;
    },

    renderPrelude: function (ctx) {
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var boxY = H - 156;
      var boxH = 144;
      var cur = this.preludeQueue[this.preludeIdx] || {};
      var dur = cur.duration || 1.5;
      var p = Math.max(0, Math.min(1, this.preludeTimer / dur));
      var allyX = 270;
      var allyY = 290;
      var enemyX = W - 270;
      var enemyY = 290;
      if (cur.action === 'slash') {
        var clash = p < 0.45 ? (p / 0.45) : 1;
        allyX = 250 + clash * 110;
        enemyX = (W - 250) - clash * 160;
      } else if (cur.action === 'advance') {
        allyX = 210 + p * 140;
        enemyX = W - 270;
      }
      var actorObj = (TSG.GENERALS && TSG.GENERALS[cur.actor]) || { id: cur.actor || 'jingbing', name: cur.actorName || '先锋', color: '#45b868', troopType: 'inf' };
      var enemyObj = (TSG.GENERALS && TSG.GENERALS[cur.enemy]) || this.enemies[0] || { id: 'huaxiong', name: '敌将', color: '#b83b2a', troopType: 'cav' };
      const still=!!this.state.journey?.still;
      if(cur.action==='slash'||cur.action==='advance'){
        ren.drawClash(ctx,actorObj.name,enemyObj.name,this.preludeTimer,still);
      }
      var hitFlash = cur.action === 'slash' && p > 0.42 && p < 0.65;
      var actorFall = cur.action === 'slash' && p >= 0.55;
      if (ren.drawBattleUnit) {
        ctx.save();
        if (actorFall) ctx.globalAlpha = Math.max(0.28, 1 - (p - 0.55) * 1.4);
        ren.drawBattleUnit(ctx, Math.round(allyX), allyY + (actorFall ? Math.round((p - 0.55) * 26) : 0), actorObj, 'ally', {
          isCommander: cur.action === 'advance',
          flash: hitFlash,
          hitFlash: hitFlash,
          hurt: actorFall,
          advancing: cur.action === 'advance' || (cur.action === 'slash' && p < 0.45),
        });
        ctx.restore();
        ren.drawBattleUnit(ctx, Math.round(enemyX), enemyY, enemyObj, 'enemy', {
          isCommander: true,
          attacking: cur.action === 'slash' && p >= 0.35 && p <= 0.65,
        });
      }
      if (cur.action === 'slash' && p >= 0.42 && p <= 0.72 && ren.drawSpellFX) {
        ren.drawSpellFX(ctx, { type: 'slash', x: Math.round(allyX + 18), y: allyY - 6, still, progress: (p - 0.42) / 0.30 });
      }
      if (cur.floatText && ((cur.action === 'slash' && p >= 0.45) || (cur.action === 'advance' && p >= 0.2))) {
        ren.battleText(ctx, cur.floatText, Math.round(allyX), allyY - 58, cur.floatColor || '#C8A252', 18, 'center', true);
      }
      ren.drawBox(ctx, 12, boxY, W - 24, boxH, C.gold);
      var spGen = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(cur.speaker || '') : null;
      var hasPt=!!(spGen&&ren.drawPortrait);
      if(hasPt)TSG.Staging.portrait(ctx,ren,spGen,28,boxY+24,96,cur.text,this.preludeTimer);
      if(hasPt)ren.battleFrame(ctx,28,boxY+24,96);
      var tx = hasPt ? 142 : 34;
      if (cur.speaker && cur.speaker !== '旁白') {
        ren.drawText(ctx, '【' + cur.speaker + '】', tx, boxY + 18, C.gold, 15, 'left', true);
      }
      if (ren.drawWrappedText) {
        ren.drawWrappedText(ctx, cur.text || '', tx, boxY + (cur.speaker && cur.speaker !== '旁白' ? 50 : 38), W - tx - 42, 26, C.text, 17, false);
      } else {
        ren.drawText(ctx, cur.text || '', tx, boxY + 54, C.text, 17, 'left', false);
      }
      ren.drawText(ctx, (this.preludeIdx + 1) + ' / ' + this.preludeQueue.length, W - 34, boxY + 20, C.dim, 12, 'right', false);
      if (Math.floor(Date.now() / 320) % 2 === 0) {
        ren.drawText(ctx, '▼', W - 40, boxY + 108, C.gold, 15, 'center', true);
      }
      this.uiRects.push({ kind: 'prelude', x: 0, y: 0, w: W, h: H });
      if (TSG.UIHitbox && TSG.UIHitbox.register) {
        var selfPr = this;
        TSG.UIHitbox.register('battle_prelude', 0, 0, W, H, function () { selfPr.advancePrelude(); });
        ren.drawText(ctx,'跳过本段 »',W-130,boxY+18,C.gold,15,'center',true);
        TSG.UIHitbox.register('battle_prelude_skip',W-193,boxY+4,124,44,()=>{
          if(selfPr.phase==='prelude')selfPr.handleKey('cancel');
        });
      }
    },

    startOpenDialogue: function (beats, meta) {
      if (!Array.isArray(beats) || beats.length === 0) return false;
      var inBranch = !!(TSG.Branch && typeof TSG.Branch.isActive === 'function' && TSG.Branch.isActive());
      var srcBeats = (!this.subBoss && !inBranch && TSG.sanitizeDialogLines && this.state)
        ? TSG.sanitizeDialogLines(beats, this.state, this.enemies)
        : beats;
      this.openDialogueQueue = srcBeats.map(function (b) {
        return {
          speaker: (b && b.speaker) || '旁白',
          text: (b && b.text) || '',
          portraitId: (b && b.portraitId) || null,
          stage: (b && b.stage) || 'on_battle_open',
        };
      });
      this.openDialogueIdx = 0;
      this.openDialogueMeta = meta || null;
      this._battleSceneRenderedBeforeOpenDialogue = false;
      if (meta && meta.rivalId && this.state) {
        this.state.triggeredRivalDialogues = (this.state.triggeredRivalDialogues && typeof this.state.triggeredRivalDialogues === 'object')
          ? this.state.triggeredRivalDialogues : {};
        this.state.triggeredRivalDialogues[meta.rivalId] = true;
      }
      this.phase = 'openDialogue';
      if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(0.75);
      if(!this.openDialogueQueue.length)this.advanceOpenDialogue();
      return true;
    },

    advanceOpenDialogue: function () {
      if(TSG.Camp)TSG.Camp.read();
      if (this.phase !== 'openDialogue') return false;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('ui_confirm');
      this.openDialogueIdx++;
      if (this.openDialogueIdx >= this.openDialogueQueue.length) {
        var meta = this.openDialogueMeta;
        this.openDialogueQueue = [];
        this.openDialogueIdx = 0;
        this.openDialogueMeta = null;
        if (meta && meta.seenFlagKey && this.state && TSG.StoryState && TSG.StoryState.normalize) {
          var ss = TSG.StoryState.normalize(this.state.storyState);
          ss.setFlag(meta.seenFlagKey, true);
          this.state.storyState = ss.toPlain();
        }
        if (meta && meta.rivalId && this.state) {
          this.state.triggeredRivalDialogues = (this.state.triggeredRivalDialogues && typeof this.state.triggeredRivalDialogues === 'object')
            ? this.state.triggeredRivalDialogues : {};
          this.state.triggeredRivalDialogues[meta.rivalId] = true;
        }
        if (TSG.Audio && TSG.Audio.setDucking) TSG.Audio.setDucking(1.0);
        this.phase = this.msgQueue.length > 0 ? 'message' : 'command';
        return false;
      }
      return true;
    },

    start: function (gameState, enemies, opts, onFinish) {
      opts = opts || {};
      this.active = true;
      this.state = gameState;
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
      this.state.unlockedAchievements = this.state.unlockedAchievements || {};
      var bonus = {};

      const relief=opts.townId==='guandu'&&TSG.Front?.guandu(this.state);
      if(relief){
        opts.preDialogBeats=[{speaker:'袁绍',text:'张郃守住正面，淳于琼回护粮道！'}];
        opts.skipRivalDialogue=true;
      }
      this.enemies = enemies.map(function (e,i) {
        if(relief&&i>0){
          e.name=relief[i];
          e.faction='yuan';
          e.recruitable=false;
          e.id=['yuanshao','hebei_guard','zhanghe','chunyuqiong'][i];
        }
        e.confused = 0;
        e.armorBreak = 0;
        e.mDefBreak = 0;
        e.ironStance = 0;
        e.displaySoldiers = e.soldiers;
        e.hitFlashTimer = 0;
        e.recoilTimer = 0;
        e.recoilDir = 0;
        e.weaponType = TSG.getUnitWeaponType ? TSG.getUnitWeaponType(e) : (e.weaponType || 'sword');
        return e;
      });
      this.difficulty = this.getDifficulty();
      this.isSiege = !!opts.isSiege;
      this.withdrawing=false;
      this.pendingAction = this.frontPhase = null;
      this.subBoss = opts.subBoss || null;
      this.townId = opts.townId || null;
      this.dungeonId = opts.dungeonId || null;
      this.dungeonFloor = opts.dungeonFloor || 1;
      this.isRepeatDelve = !!opts.isRepeatDelve;
      this.returnScene = opts.returnScene || (this.dungeonId ? 'dungeon' : 'world');
      // 强制绑定战斗背景（严禁地宫/攻城静默回退为草原）
      var VALID_BGS = { cave: 1, dungeon: 1, siege: 1, water: 1, plain: 1, forest: 1, mountain: 1 };
      if (opts.sceneSource === 'dungeon' || this.dungeonId || this.returnScene === 'dungeon') {
        this.bgType = 'cave';
      } else if (opts.bgType && VALID_BGS[opts.bgType]) {
        this.bgType = opts.bgType === 'dungeon' ? 'cave' : opts.bgType;
      } else if (this.townId) {
        this.bgType = (this.townId === 'chibi' || this.townId === 'jiangxia') ? 'water' : 'siege';
      } else {
        this.bgType = 'plain';
      }
      // Task 16.5 · 声明式战役背景路由与专属氛围粒子（不改变任何 Math.random 调用次数）
      this.battleSceneRoute = (TSG.Assets && typeof TSG.Assets.resolveBattleSceneRoute === 'function')
        ? TSG.Assets.resolveBattleSceneRoute({
            townId: this.townId, landmark: opts.landmark || this.subBoss?.id,
            bgType: this.bgType,
            dungeonId: this.dungeonId,
            isSiege: this.isSiege,
          })
        : null;
      this.landmarkBgKey = (this.battleSceneRoute && this.battleSceneRoute.isLandmark) ? this.battleSceneRoute.bgKey : null;
      this.ambientParticlePreset = (this.battleSceneRoute && this.battleSceneRoute.particlePreset) || null;
      // 战斗台词硬节流：野战/地宫小怪 0 次；攻城/Boss 战最多 2 次（开战 1 + 半血变阵 1）
      this.quoteCount = 0;
      this.maxQuotes = this.isSiege ? 2 : 0;
      // 统一挂载单场/战略 Buff 至 TSG.Buffs，并构建只读兼容视图 this.caveEffects
      if (TSG.Buffs && TSG.Buffs.ensure) {
        TSG.Buffs.ensure(this.state);
        if (opts.roguePerks && opts.roguePerks.length) {
          opts.roguePerks.forEach(function (id) {
            if (id) TSG.Buffs.add(this.state, { id: id, source: 'battle', battlesLeft: 1, stackGroup: 'battle', payload: {} });
          }, this);
        }
        if (opts.strategicEffect) {
          TSG.Buffs.add(this.state, { id: 'strategic_choice', source: 'strategic', battlesLeft: 1, stackGroup: 'strategic', payload: opts.strategicEffect });
        }
      }
      this.caveEffects = {};
      var ceRef = this.caveEffects;
      var activeStartBuffs = TSG.Buffs ? TSG.Buffs.getActive(this.state) : (this.state.caveEffects || []);
      activeStartBuffs.forEach(function (e) {
        if (e && e.id && (e.battlesLeft === -1 || e.battlesLeft > 0)) ceRef[e.id] = true;
      });
      if (!TSG.Buffs && opts.roguePerks && opts.roguePerks.length) {
        opts.roguePerks.forEach(function (id) { if (id) ceRef[id] = true; });
      }
      this.roguePerks = this.caveEffects;
      this.isBranch = !!opts.isBranch;
      this.isPrologueBattle = !!opts.isPrologueBattle;
      if(this.isPrologueBattle){
        const strength=front(this.state).reduce((v,g)=>v+g.maxSoldiers,0);
        this.enemies.forEach((e,i)=>{
          e.displaySoldiers=e.soldiers=e.maxSoldiers=Math.ceil(strength*(i===0?1.3:1));
        });
      }
      this.isPostgameBattle = !!opts.isPostgameBattle;
      this.postgameId = opts.postgameId || null;
      this.branchId = opts.branchId || null;
      if (this.state && TSG.Roster) {
        var partyIds = (front(this.state) || []).map(function (u) { return u && u.id; });
        var enemyIds = (this.enemies || []).map(function (u) { return u && u.id; });
        if (typeof TSG.Roster.markStatus === 'function') {
          TSG.Roster.markStatus(this.state, partyIds, 'recruited');
          TSG.Roster.markStatus(this.state, enemyIds, 'fought');
        } else if (typeof TSG.Roster.markSeen === 'function') {
          TSG.Roster.markSeen(this.state, partyIds.concat(enemyIds));
        }
      }
      this.battleUnitStats = {};
      if (!this.isBranch && this.state) {
        this.state.unitStats = (this.state.unitStats && typeof this.state.unitStats === 'object') ? this.state.unitStats : {};
        (front(this.state) || []).forEach(function (g) {
          if (!g || !g.id) return;
          if (!this.state.unitStats[g.id]) this.state.unitStats[g.id] = { battles: 0, kills: 0, dmgDealt: 0, dmgTaken: 0 };
          this.state.unitStats[g.id].battles = (this.state.unitStats[g.id].battles || 0) + 1;
        }, this);
      }
      this.firstCasualty = null;
      this.turnNum = 1;
      this.triggeredEvents = {};
      this.zhangjiaoAura = false;
      this.peopleAidActive = false;
      this.peopleArrivedAt = 0;
      this.introText = opts.introText || null;

      // 战场地形判定（与计策威力/命中联动）
      var tKey = this.dungeonId || this.townId || '';
      var TERRAIN_DEFS = {
        plain:    { id: 'plain',    name: '平原', fireMod: 1.0,  waterMod: 1.0,  rockMod: 1.0,  confuseBonus: 0 },
        water:    { id: 'water',    name: '江水', fireMod: 1.0,  waterMod: 1.20, rockMod: 1.0,  confuseBonus: 0 },
        mountain: { id: 'mountain', name: '山地', fireMod: 1.0,  waterMod: 1.0,  rockMod: 1.20, confuseBonus: 0 },
        siege:    { id: 'siege',    name: '城关', fireMod: 1.15, waterMod: 1.0,  rockMod: 1.0,  confuseBonus: 0 },
        dungeon:  { id: 'dungeon',  name: '地宫', fireMod: 1.0,  waterMod: 1.0,  rockMod: 1.15, confuseBonus: 0.10 },
      };
      if (this.subBoss) {
        this.terrain = Object.assign({}, TERRAIN_DEFS[this.subBoss.terrain]);
        if(this.subBoss.battleRule==='fire')this.terrain.fireMod=1.4;
        if(this.subBoss.battleRule==='ambush')this.terrain.rockMod=1.4;
      } else if (tKey === 'jiangxia' || tKey === 'chibi' || tKey === 'chibi_waterway') this.terrain = TERRAIN_DEFS.water;
      else if (tKey === 'qingfeng' || tKey === 'sishui' || tKey === 'hulao' || tKey === 'hanzhong' || tKey === 'qishan' || tKey === 'jiange_pass' || tKey === 'wuzhang' || tKey === 'wuzhang_altar') this.terrain = TERRAIN_DEFS.mountain;
      else if (this.dungeonId) this.terrain = TERRAIN_DEFS.dungeon;
      else if (this.isSiege) this.terrain = TERRAIN_DEFS.siege;
      else this.terrain = TERRAIN_DEFS.plain;

      // 动态天气初始化（赤壁/五丈原多风，江夏多雨，其余以晴朗为主）
      if (this.townId === 'chibi' || this.townId === 'wuzhang') {
        this.weather = 'wind';
      } else if (this.townId === 'jiangxia') {
        this.weather = 'rain';
      } else {
        var wr = Math.random();
        if (wr < 0.55) this.weather = 'clear';
        else if (wr < 0.72) this.weather = 'wind';
        else if (wr < 0.87) this.weather = 'rain';
        else this.weather = 'fog';
      }

      // 敌方阵型与半血变阵
      this.enemyFormations = {
        balanced: { name: '散开阵',   atk: 1.0,  def: 1.0,  mRes: 0 },
        yulin:    { name: '鱼鳞阵',   atk: 1.08, def: 0.96, mRes: 0 },
        heyi:     { name: '鹤翼阵',   atk: 1.04, def: 1.04, mRes: 0 },
        fangyuan: { name: '方圆阵',   atk: 0.94, def: 1.12, mRes: 0.05 },
        yanzheng: { name: '严整阵',   atk: 1.04, def: 1.05, mRes: 0.14 },
        fengshi:  { name: '锋矢突击', atk: 1.12, def: 0.90, mRes: 0 },
      };
      this.enemyFormation = 'balanced';
      this.phaseShifted = false;
      this.stageHalf = false;
      this.lastEnemyHealTurn = -10;
      this.lastPressure = null;
      if (this.isSiege && this.townId && this.enemies.length >= TSG.FORMATION_MIN_PARTY) {
        if (this.townId === 'qingfeng') this.enemyFormation = 'balanced';
        else if (this.townId === 'hulao' || this.townId === 'guandu') this.enemyFormation = 'yulin';
        else if (this.townId === 'chengdu' || this.townId === 'hanzhong' || this.townId === 'xuchang') this.enemyFormation = 'fangyuan';
        else if (this.townId === 'chibi' || this.townId === 'wuzhang' || this.townId === 'jianye') this.enemyFormation = 'yanzheng';
        else this.enemyFormation = 'heyi';
      }

      // P3-4 · 声明式章节分段倍率与逐章单点修正（SPEC_10 4.1 / 4.2）
      var chIdxScale = (this.state && typeof this.state.chapterIdx === 'number') ? this.state.chapterIdx : 0;
      this.balanceTuning = (TSG.getBattleBalanceTuning)
        ? TSG.getBattleBalanceTuning(chIdxScale, this.difficulty ? this.difficulty.id : 'normal', this.townId, this.isSiege)
        : {
          enemyHp: (this.difficulty && this.difficulty.enemyHp) || 1.0,
          enemyAtk: (this.difficulty && this.difficulty.enemyAtk) || 1.0,
          enemyDef: this.isSiege ? (chIdxScale >= 6 ? 1.35 : (chIdxScale >= 3 ? 1.20 : 1.0)) : 1.0,
          bossHpMult: 1.0,
          earlyTurnDmgCap: 0,
        };
      this.enemyDefMult = this.isSiege ? (this.balanceTuning.enemyDef || 1.0) : 1.0;
      var MAJOR_BOSSES = { zhangjiao: 1, lvbu: 1, zhouyu: 1, simayi: 1, simayan: 1 };
      var hpMult = this.balanceTuning.enemyHp || 1.0;
      if (this.isSiege) {
        var bossExtra = this.balanceTuning.bossHpMult || 1.0;
        this.enemies.forEach((e, idx)=>{
          var m = hpMult * (MAJOR_BOSSES[e.id] ? 1.6 : 1.0) * (idx === 0 ? bossExtra : 1.0);
          if (this.townId==='guandu'&&this.difficulty.id==='normal'&&['yanliang','wenchou'].includes(e.id))m*=1.18;
          if (m !== 1.0) {
            e.maxSoldiers = Math.max(10, Math.floor(e.maxSoldiers * m));
            e.soldiers = Math.max(10, Math.floor(e.soldiers * m));
          }
        });
      } else {
        // 1226-Debug Item 18 · 野外早期兵力回收与平滑缩放（避免 Lv.1–2 出现虚高千兵）
        var isWildStart = !this.dungeonId;
        var wildHpMult = hpMult;
        if (isWildStart && this.enemies.length > 0) {
          var enemyAvgLv = this.enemies.reduce(function (sum, e) { return sum + (e ? e.lv : 1); }, 0) / this.enemies.length;
          if (enemyAvgLv <= 2) wildHpMult = Math.min(1.15, Math.max(0.85, hpMult * 0.80));
          else if (enemyAvgLv <= 5) wildHpMult = Math.min(1.45, Math.max(0.95, hpMult * 0.88));
          else wildHpMult = Math.max(1.0, hpMult * 0.90);
        }
        if(opts.isHeroStoryBattle)wildHpMult=1;
        if (wildHpMult !== 1.0) {
          this.enemies.forEach(function (e) {
            e.maxSoldiers = Math.max(10, Math.floor(e.maxSoldiers * wildHpMult));
            e.soldiers = Math.max(10, Math.floor(e.soldiers * wildHpMult));
          });
        }
      }

      // 以同级部队为基准。保留难度和各自兵种的差异，阻止多层关卡倍率叠乘。
      const fullGarrison=this.isSiege&&this.townId==='hanzhong'&&this.difficulty?.id==='epic';
      if(!this.isPrologueBattle&&!this.isBranch&&!this.subBoss&&!fullGarrison){
        const diff=({strategist:1.18,epic:1.34})[this.difficulty?.id]||1;
        // 同级兵额是野战上限。攻城保留守军纵深，避免汜水等关口两回合结束，
        // 也避免史诗难度从荆州起突然撤销上限、叠加所有兵力倍率。
        let siegeCap=1;
        if(this.isSiege&&this.townId&&chIdxScale>0&&this.townId!=='hulao'){
          const defensive=['luoyang','xuzhou','chibi','hanzhong','wuzhang','xuchang'].includes(this.townId);
          const heavy=['xinye','jiangxia','jingzhou','qishan','changan'].includes(this.townId);
          if(this.difficulty.id==='epic')siegeCap=defensive?2.78:heavy?2.04:2.23;
          else if(this.difficulty.id==='strategist')siegeCap=defensive?2.80:heavy?2.26:2.40;
          else siegeCap=1.75;
        }
        const baseline=TSG.GENERALS.liubei;
        this.enemies.forEach((e,i)=>{
          const normal=TSG.calcMaxSoldiers(baseline.baseSoldiers,baseline.soldierGrowth,e.lv||1);
          const leader=this.isSiege&&i===0;
          const raw=TSG.GENERALS[e.id]||TSG.EXTRA_BATTLE_TEMPLATES?.[e.id];
          const native=raw?TSG.calcMaxSoldiers(raw.baseSoldiers,raw.soldierGrowth,e.lv):normal;
          const tier=Math.min(.32,chIdxScale*.045);
          const strength=leader?1.34+tier:this.isSiege ? .91+tier:.78+tier;
          // 近卫、具名副将和同级轻骑的编制有别。
          const unitScale=({gaoshun:1.12,guosi:1.08,bingzhou:.97,xiliang:.91})[e.id]||1;
          const limit=Math.round((normal*.65+Math.min(normal*1.4,native)*.35)*strength*diff*unitScale*siegeCap);
          if(e.maxSoldiers>limit){
            e.soldiers=Math.round(e.soldiers*limit/e.maxSoldiers);
            e.maxSoldiers=limit;
          }
          e.displaySoldiers=e.soldiers;
        });
      }
      const linked = this.isSiege && this.townId && Object.values(TSG.DUNGEONS || {}).find(d=>d.linkedTown===this.townId);
      var weakenMsg = '';
      if (linked) {
        const depth = this.state.caveDepth?.[linked.id];
        const reduction = this.state.clearedDungeons?.[linked.id] ? 25 : depth===3 ? 20 : depth===2 ? 10 : 0;
        if (reduction) {
          for (const e of this.enemies) e.displaySoldiers = e.soldiers = Math.max(1,Math.floor(e.soldiers*(100-reduction)/100));
          let extra = '';
          if (reduction >= 20 && this.enemies[0]) {
            const boss = this.enemies[0], key = linked.penalty;
            boss[key] = Math.max(1,Math.floor(boss[key]*0.9));
            extra = '，主将'+({str:'武力',int:'智力',spd:'速度'})[key]+' -10%';
          }
          weakenMsg = ' （'+linked.name+' · 守军初始兵力 -'+reduction+'%'+extra+'）';
        }
      }

      // W2 · 重大史策抉择战前效应（经由 TSG.Buffs.onBattleStart 统一触发）
      var stratMsg = (opts.strategicEffect || (TSG.Buffs && TSG.Buffs.has(this.state, 'strategic_choice'))) ? ' （史策已定局势）' : '';

      this.onFinish = onFinish || function () {};
      this.cmdIdx = 0;
      this.subIdx = 0;
      this.targetIdx = 0;
      this.orderIdx = 0;
      this.manualOrders = [];
      this.lastRoundOrders = [];
      this.guanyuCleaveUsed = false;
      this.wuhuFollowupUsed = false;
      this.enemyBlindTurns = 0;
      this.hitstopTimer = 0;
      this.deed = '';
      this.battleLog = [];
      this.firstLoss = null;
      this.logOpen = false;
      this.cutin = null;
      this.cutinCooldownTurn = -1;
      this.bossTelegraphTargetId = null;
      this.uiRects = [];
      this.autoRound = false;
      this.shieldTurns = (!TSG.Buffs && (this.caveEffects.startShield || this.caveEffects.tiebi)) ? 1 : 0;
      this.roundQueue = [];
      this.fx = null;
      this.flashUnit = null;
      this.lungeUnit = null;
      this.actionAnim = null;
      this.floatingTexts = [];
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.pendingRecruits = [];
      var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : { recruitBonus: 0 };
      var stStart = this.getStrategist();
      var stTraitStart = (stStart && TSG.getStrategistTrait) ? TSG.getStrategistTrait(stStart) : null;
      this.momentumBonus = false;
      this.recruitBonus = (bonus.recruitBonus || 0) + (tree.recruitBonus || 0) + ((stTraitStart && stTraitStart.id === 'benevolent') ? 8 : 0);
      if (tree.startBattleShield) this.shieldTurns = Math.max(this.shieldTurns || 0, 1);
      if (stTraitStart && stTraitStart.id === 'diplomat') {
        var mspDip = TSG.getMaxSP(stStart, this.state);
        this.state.sp = Math.min(mspDip, this.state.sp + 3);
      } else if (stTraitStart && stTraitStart.id === 'tact_default') {
        var mspDef = TSG.getMaxSP(stStart, this.state);
        this.state.sp = Math.min(mspDef, this.state.sp + 2);
      }
      if (stTraitStart && stTraitStart.id === 'pozhu' && this.isSiege) {
        this.enemies.forEach(function (e) { e.armorBreak = Math.max(e.armorBreak || 0, 1); });
      }
      if (stTraitStart && stTraitStart.id === 'guicai' && this.enemies.length > 0 && Math.random() < 0.35) {
        var randE = this.enemies[Math.floor(Math.random() * this.enemies.length)];
        if (randE) randE.confused = 1;
      }
      this.msgQueue = [];
      front(this.state).forEach(function (g) {
        g.confused = 0;
        g.defending = false;
        g.armorBreak = 0;
        g.decoy = false;
        g.displaySoldiers = g.soldiers;
        g.hitFlashTimer = 0;
        g.recoilTimer = 0;
        g.recoilDir = 0;
        g.weaponType = TSG.getUnitWeaponType ? TSG.getUnitWeaponType(g) : (g.weaponType || 'sword');
      });

      // G2 · 历史羁绊初始化
      this.activeSynergies = (TSG.getActiveSynergies ? TSG.getActiveSynergies(front(this.state)) : []);
      this.synergySet = {};
      var sSet = this.synergySet;
      this.activeSynergies.forEach(function (s) { if (s && s.id) sSet[s.id] = true; });
      this.taoyuanInterceptsLeft = sSet.taoyuan ? 2 : 0;
      if (sSet.wolong_chuan) {
        var mspStart = TSG.getMaxSP(this.getStrategist(), this.state);
        this.state.sp = Math.min(mspStart + 3, this.state.sp + 3);
      }

      // B1 · 全军士气初始化
      var mCfg = TSG.MORALE || { MIN: 0, MAX: 100, START: 50, HIGH: 75, LOW: 25 };
      var startMorale = mCfg.START;
      if (sSet.shuhan_shuangbi) startMorale += 15;
      if (sSet.yijun_xiongshi) startMorale += 10;
      if (sSet.changban_yingjie) startMorale += 8;
      if (sSet.xiliang_tieqi) startMorale += 10;
      if (TSG.getTreeBonuses) startMorale += (TSG.getTreeBonuses(this.state).startMoraleBonus || 0);
      if (stTraitStart && stTraitStart.id === 'benevolent') startMorale += 10;
      // P2-3 · 骄心刻度影响开战士气（0..59 无惩罚，60..89 轻敌-5，>=90 骄兵-10）
      if (TSG.Hubris) {
        var hTierStart = TSG.Hubris.getTier(TSG.Hubris.getValue(this.state));
        if (hTierStart.moralePenalty) startMorale += hTierStart.moralePenalty;
      }
      this.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, startMorale));
      if(this.subBoss){
        TSG.Front.begin(this);
        TSG.EventStage?.campaign(this.state,this.subBoss,this.subBoss.prelude);
        var sbComObj = TSG.SUB_BOSS_COMMENTS && (TSG.SUB_BOSS_COMMENTS[this.subBoss.id] || TSG.SUB_BOSS_COMMENTS[this.subBoss.key]);
        if (sbComObj && sbComObj.brief && typeof this.addLog === 'function') {
          this.addLog('【军师简报】' + sbComObj.brief, '#C8A252');
        }
      }
      // 触发统一 Buff 调度层：onBattleStart
      if (TSG.Buffs && TSG.Buffs.trigger) {
        TSG.Buffs.trigger('onBattleStart', { state: this.state, battle: this });
      }
      this.syncAudioIntensity();

      if (TSG.Audio) {
        if (TSG.Audio.setTempoScale) TSG.Audio.setTempoScale(1.0);
        if (this.isSiege) TSG.Audio.playSFX('bossIntro');
        var bgmKey = 'battle';
        if (this.isPrologueBattle) {
          bgmKey = 'boss';
        } else if (this.isSiege) {
          if (this.townId === 'jianye') bgmKey = 'finalBoss';
          else if (this.townId === 'chibi') bgmKey = 'chibi_epic';
          else if (this.townId === 'hanzhong' || this.townId === 'qishan' || this.townId === 'wuzhang') bgmKey = 'northSiege';
          else bgmKey = 'boss';
        }
        TSG.Audio.playBGM(bgmKey);
      }
      if(this.isSiege&&!this.isBranch)TSG.EventStage?.opening(gameState,this.townId);
      if (this.activeSynergies.length > 0) {
        this.logEvent('激活羁绊：' + this.activeSynergies.map(function (s) { return s.name; }).join('、'));
      }
      // P3-1 · 阵前交锋开战台词（校验 requireParty 与章节；计入整场最多 2 句预算）
      const alternatePass=this.townId==='hulao' && this.enemies[0]?.id!=='lvbu' &&
        this.state.party.concat(this.state.reserves||[]).some(u=>u.id==='lvbu');
      var duelLineMsg = '';
      if (!relief && !alternatePass && this.isSiege && this.townId && TSG.BATTLE_DUEL_LINES && TSG.BATTLE_DUEL_LINES[this.townId]) {
        var dl = TSG.BATTLE_DUEL_LINES[this.townId];
        var reqOk = !dl.requireParty || dl.requireParty.some(function (id) {
          return front(this.state).some(function (g) { return g.id === id && g.soldiers > 0; });
        }, this);
        if (reqOk && dl.intro && (this.battleQuoteCount || 0) < 2) {
          duelLineMsg = '  ' + dl.intro;
          this.battleQuoteCount = (this.battleQuoteCount || 0) + 1;
        }
      }
      this.pushMsg(this.isSiege || this.subBoss ? ((duelLineMsg || this.subBoss?.name || this.introText || '两军列阵。') + weakenMsg) :
        (this.introText || '遭遇敌军！') + stratMsg, 'command');
      this.applyStartOfTurnPassives(true);
      this.checkBattleEvents();

      // Task 009 · 战中开场对白钩子（stage: "on_battle_open"）：战场背景与双方精灵先渲染，输入锁定至对白结束
      this.openDialogueQueue = [];
      this.openDialogueIdx = 0;
      this.openDialogueMeta = null;
      this._battleSceneRenderedBeforeOpenDialogue = false;
      this.preludeQueue = [];
      this.preludeIdx = 0;
      this.preludeTimer = 0;
      this.preludeMeta = null;
      var pendingOpenBeats = null;
      var pendingOpenMeta = null;
      if (Array.isArray(opts.openDialogue) && opts.openDialogue.length > 0) {
        pendingOpenBeats = opts.openDialogue;
        pendingOpenMeta = opts.openDialogueMeta || { source: 'opts' };
      } else if (!alternatePass && this.isSiege && this.townId && TSG.StoryFlow && typeof TSG.StoryFlow.findBattleOpenBeats === 'function') {
        var openHit = TSG.StoryFlow.findBattleOpenBeats(this.state, {
          campaign: opts.sceneSource === 'siege' || !!opts.preDialogBeats,
          townId: this.townId,
          isSiege: this.isSiege,
          enemies: this.enemies,
        });
        if (openHit && Array.isArray(openHit.beats) && openHit.beats.length > 0) {
          // 同幕回退对白也可能由已归队的敌将发言，改用本关已解析的阵前对白。
          const absent=TSG.TOWNS[this.townId]?.garrison?.filter(g=>
            !this.enemies.some(e=>e.id===g.id)).map(g=>TSG.GENERALS[g.id]?.name) || [];
          pendingOpenBeats = opts.preDialogBeats?.length && openHit.beats.some(b=>absent.includes(b.speaker))
            ? opts.preDialogBeats : openHit.beats;
          pendingOpenMeta = {
            actId: openHit.actId,
            eventId: openHit.eventId,
            title: openHit.title,
            seenFlagKey: pendingOpenBeats === openHit.beats ? openHit.seenFlagKey : null,
          };
        }
      }
      if (!pendingOpenBeats && Array.isArray(opts.preDialogBeats) && opts.preDialogBeats.length > 0) {
        pendingOpenBeats = opts.preDialogBeats;
        pendingOpenMeta = { source: 'town_preDialog' };
      }
      // Task 16.3 · 阵前旧识 / 宿敌羁绊对白（即使已有 preDialog 亦可追加拼接，每存档一次；单场最多 1 组）
      var triggerAdded = false;
      if (!opts.skipRivalDialogue && typeof TSG.findBattleRivalDialogue === 'function') {
        var rivalHit = TSG.findBattleRivalDialogue(this.state && front(this.state), this.enemies, this.state);
        if (rivalHit && Array.isArray(rivalHit.beats) && rivalHit.beats.length > 0) {
          triggerAdded = true;
          if (pendingOpenBeats && Array.isArray(pendingOpenBeats) && pendingOpenBeats.length > 0) {
            pendingOpenBeats = pendingOpenBeats.concat(rivalHit.beats.slice(0, 2));
            pendingOpenMeta = Object.assign({}, pendingOpenMeta, { rivalId: rivalHit.id });
          } else {
            pendingOpenBeats = rivalHit.beats;
            pendingOpenMeta = {
              source: 'rival_dialogue',
              rivalId: rivalHit.id,
              title: rivalHit.title,
            };
          }
        }
      }
      // 新增 70 组触发对话：对手交锋(enemyEncounter)优先 > 同队共阵(partySynergy)，单场限 1 组
      if (!opts.skipRivalDialogue && !triggerAdded && typeof TSG.findTriggerDialogueForBattle === 'function') {
        var trigHit = TSG.findTriggerDialogueForBattle(this.state && front(this.state), this.enemies, this.state);
        if (trigHit && Array.isArray(trigHit.beats) && trigHit.beats.length > 0) {
          triggerAdded = true;
          if (pendingOpenBeats && Array.isArray(pendingOpenBeats) && pendingOpenBeats.length > 0) {
            pendingOpenBeats = pendingOpenBeats.concat(trigHit.beats.slice(0, 2));
            pendingOpenMeta = Object.assign({},pendingOpenMeta,{triggerId:trigHit.id,kind:trigHit.kind});
          } else {
            pendingOpenBeats = trigHit.beats;
            pendingOpenMeta = {
              source: 'trigger_dialogue',
              triggerId: trigHit.id,
              kind: trigHit.kind,
              title: trigHit.title,
            };
          }
        }
      }
      // 1226-Debug Item 31 · 关键战役前序过场（sishui 默认播放；hulao/guandu 仅在 opts.playPrelude === true 时播放，兼容 verify_009）
      if(TSG.Journey && !this.isBranch){
        var where=TSG.TOWNS[this.townId]?.name||'野外';
        var journal=TSG.Journey;
        this.enemies.forEach(function(u){journal.meet(this.state,u.id,'交锋于'+where)},this);
        var reply=journal.rematch(this);
        if(reply)pendingOpenBeats=[reply].concat(pendingOpenBeats||[]);
      }
      var preludeBeats = (this.isSiege && this.townId && TSG.BATTLE_PRELUDES && TSG.BATTLE_PRELUDES[this.townId]) || null;
      var shouldPlayPrelude = !alternatePass && !!(preludeBeats && !opts.skipPrelude && (this.townId === 'sishui' || opts.playPrelude === true));
      if (shouldPlayPrelude) {
        this.startPrelude(preludeBeats, {
          townId: this.townId,
          afterOpenDialogue: pendingOpenBeats,
          afterOpenMeta: pendingOpenMeta,
        });
      } else if (pendingOpenBeats) {
        this.startOpenDialogue(pendingOpenBeats, pendingOpenMeta);
      }
    },

    hasSynergy: function (id) {
      return !!(this.synergySet && this.synergySet[id]);
    },

    getUnitRow: function (unit, side) {
      var arr = side === 'enemy' ? this.enemies : (this.state ? front(this.state) : []);
      var idx = arr.indexOf(unit);
      if (idx < 0) idx = 0;
      return TSG.getSlotRow ? TSG.getSlotRow(idx) : (idx <= 1 ? 'front' : (idx === 2 ? 'mid' : 'back'));
    },

    getUnitRole: function (unit) {
      if (TSG.getGeneralRole) return TSG.getGeneralRole(unit);
      return { id: 'vanguard', name: '先登破阵', short: '先登', color: '#f97316', ranged: false, bypassFront: false };
    },

    getUnitWeaponInfo: function (unit) {
      var wType = (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(unit) : (unit && unit.weaponType)) || 'sword';
      var types = TSG.WEAPON_TYPES || {};
      var wDef = types[wType] || types.sword || { id: 'sword', name: '佩剑', short: '剑', color: '#e2e8f0', sfx: 'slashBlade', fx: 'slash', evadeBonus: 0.05, doubleChance: 0.22, doubleMult: 0.45 };
      return { type: wDef.id || wType, def: wDef };
    },

    hasAliveFront: function (side) {
      var arr = side === 'enemy' ? this.enemies : (this.state ? front(this.state) : []);
      for (var i = 0; i < Math.min(2, arr.length); i++) {
        if (arr[i] && arr[i].soldiers > 0) return true;
      }
      return false;
    },

    hasAliveMid: function (side) {
      var arr = side === 'enemy' ? this.enemies : (this.state ? front(this.state) : []);
      return !!(arr[2] && arr[2].soldiers > 0);
    },

    // Task 18.8 · 获取双方大将（仅存活首位主将触发专属标识与光环特效）
    getCommander: function (side) {
      var arr = side === 'enemy' ? (this.enemies || []) : ((this.state && front(this.state)) || []);
      if (arr[0] && arr[0].soldiers > 0) return arr[0];
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && arr[i].soldiers > 0) return arr[i];
      }
      return arr[0] || null;
    },

    isCommanderUnit: function (unit, side) {
      if (!unit || unit.soldiers <= 0) return false;
      return this.getCommander(side) === unit;
    },

    syncAudioIntensity: function () {
      if (!TSG.Audio || !TSG.Audio.setIntensity) return;
      var high = (TSG.MORALE && TSG.MORALE.HIGH) || 75;
      var want = (this.active && (this.morale >= high || this.phaseShifted)) ? 1 : 0;
      TSG.Audio.setIntensity(want);
    },

    addMorale: function (delta, reason) {
      var mCfg = TSG.MORALE || { MIN: 0, MAX: 100, START: 50, HIGH: 75, LOW: 25 };
      var prev = this.morale;
      this.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (this.morale || mCfg.START) + delta));
      if (prev < mCfg.HIGH && this.morale >= mCfg.HIGH) {
        this.logEvent('全军士气高昂（' + this.morale + '）！暴击率 +8%！');
      } else if (prev > mCfg.LOW && this.morale <= mCfg.LOW) {
        this.logEvent('军心动摇（' + this.morale + '）！攻击 -8%、抗混乱下降！');
      } else if (reason && delta !== 0) {
        this.logEvent('士气 ' + (delta > 0 ? '+' : '') + delta + '（' + reason + ' → ' + this.morale + '）');
      }
      this.syncAudioIntensity();
    },

    logEvent: function (txt) {
      if (!txt) return;
      if (!this.battleLog) this.battleLog = [];
      var line = '[T' + (this.turnNum || 1) + '] ' + String(txt).replace(/\s+/g, ' ').trim();
      this.battleLog.push(line);
      // 本场按回合保留，下一战开始时清空。
    },

    triggerHitstop: function (dur) {
      this.hitstopTimer = Math.max(this.hitstopTimer || 0, dur || 0.045);
    },

    onEnemyKilled: function (enemy) {
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('fallen');
      var treeK = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      this.addMorale(treeK.killMomentum ? 10 : 8, '击破' + (enemy ? enemy.name : '敌军'));
      if (treeK.killMomentum) this.momentumBonus = true;
      if (treeK.killSpRegen > 0 && this.state) {
        var maxSpK = TSG.getMaxSP(this.getStrategist(), this.state);
        this.state.sp = Math.min(maxSpK, this.state.sp + treeK.killSpRegen);
      }
      this.triggerHitstop(0.045);
    },

    onAllyKO: function (ally) {
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('fallen');
      if(!this.firstLoss&&ally)this.firstLoss=ally.name;
      this.addMorale(-14, (ally ? ally.name : '我军') + '败退');
      this.triggerHitstop(0.045);
    },

    applyAllyDamage: function (target, incomingDmg, opts) {
      opts = opts || {};
      var dmg = Math.max(0, Math.floor(incomingDmg || 0));
      var result = { unit: target, dmg: dmg, intercepted: false, decoyTriggered: false, killed: false, txt: '' };
      if (!target || target.soldiers <= 0 || dmg <= 0) return result;

      var brothers = { liubei: 1, guanyu: 1, zhangfei: 1 };
      var wouldDie = (target.soldiers - dmg) <= 0;

      // 桃园结义：兄弟濒危时自动挡刀代承致命伤 55%（每战限 2 次）
      if (wouldDie && !opts.noIntercept && this.hasSynergy('taoyuan') && this.taoyuanInterceptsLeft > 0 && brothers[target.id]) {
        var guard = front(this.state).find(function (al) {
          return al !== target && al.soldiers > 0 && brothers[al.id];
        });
        if (guard) {
          this.taoyuanInterceptsLeft--;
          var subDmg = Math.max(1, Math.floor(dmg * 0.55));
          result.unit = guard;
          result.dmg = subDmg;
          result.intercepted = true;
          this.triggerHitstop(0.045);
          if (TSG.Audio) TSG.Audio.playSFX('synergyTrigger');
          this.addMorale(5, '桃园结义');
          var gp = this.getAllyPos(front(this.state).indexOf(guard));
          this.spawnFloat(gp.x, gp.y - 44, '桃园挡刀!', '#fbbf24');
          this.showCutIn(guard.id, guard.name, '桃园结义·代承', null, 'shu', '#fbbf24', { isPassive: true });
          result.txt += ' 【桃园结义】' + guard.name + ' 疾步替 ' + target.name + ' 挡刀，代承 ' + subDmg + ' 伤害！';
          target = guard;
          dmg = subDmg;
          wouldDie = (target.soldiers - dmg) <= 0;
        }
      }

      // 替身木人：抵挡 1 次致命伤并回复至 40% 兵力
      if (wouldDie && target.decoy) {
        target.decoy = false;
        target.soldiers = Math.max(1, Math.floor(target.maxSoldiers * 0.40));
        result.decoyTriggered = true;
        result.dmg = 0;
        if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
        var dp = this.getAllyPos(front(this.state).indexOf(target));
        this.spawnFloat(dp.x, dp.y - 36, '替身!', '#7dffab');
        this.deed='替身木人为'+target.name+'挡下致命一击';
        result.txt += ' 【替身木人】替 ' + target.name + ' 挡下致命一击，回复至 40% 兵力！';
        return result;
      }

      target.soldiers = Math.max(0, target.soldiers - dmg);
      if (!this.isBranch && target.id && this.state && this.state.unitStats) {
        if (!this.state.unitStats[target.id]) this.state.unitStats[target.id] = { battles: 0, kills: 0, dmgDealt: 0, dmgTaken: 0 };
        this.state.unitStats[target.id].dmgTaken = (this.state.unitStats[target.id].dmgTaken || 0) + dmg;
        if (!this.battleUnitStats[target.id]) this.battleUnitStats[target.id] = { dmgDealt: 0, kills: 0, dmgTaken: 0 };
        this.battleUnitStats[target.id].dmgTaken += dmg;
      }
      if (target.soldiers <= 0) {
        result.killed = true;
        this.onAllyKO(target);
      }
      return result;
    },

    tryWuhuFollowup: function (attacker, target, baseDmg) {
      if (!this.hasSynergy('wuhu') || this.wuhuFollowupUsed || !target || target.soldiers <= 0) return '';
      var tigers = { guanyu: 1, zhangfei: 1, zhaoyun: 1, machao: 1, huangzhong: 1 };
      if (!attacker || !tigers[attacker.id]) return '';
      var partner = front(this.state).find(function (al) {
        return al !== attacker && al.soldiers > 0 && tigers[al.id];
      });
      if (!partner) return '';
      this.wuhuFollowupUsed = true;
      var fDmg = Math.max(12, Math.floor(baseDmg * 0.40));
      var prevF = target.soldiers;
      target.soldiers = Math.max(0, target.soldiers - fDmg);
      this.recordDamage(target, prevF - target.soldiers);
      var tp = this.getEnemyPos(this.enemies.indexOf(target));
      this.spawnFloat(tp.x + 14, tp.y - 46, '五虎挟击 -' + fDmg, '#f87171');
      if (TSG.Audio) TSG.Audio.playSFX('synergyTrigger');
      this.addMorale(5, '五虎挟击');
      if (target.soldiers <= 0) this.onEnemyKilled(target);
      return ' 【五虎挟击】' + partner.name + ' 趁势补击 ' + fDmg + ' 伤害！';
    },

    triggerWolongFengchu: function (skill) {
      if (!this.hasSynergy('wolong_fengchu') || !skill) return '';
      if (Math.random() >= 0.50) return '';
      var targetW = skill.fx === 'fire' ? 'wind' : (skill.fx === 'water' ? 'rain' : (this.weather === 'wind' ? 'rain' : 'wind'));
      this.weather = targetW;
      var nw = this.getWeatherObj();
      if (TSG.Audio) TSG.Audio.playSFX('synergyTrigger');
      this.addMorale(8, '卧龙凤雏');
      this.spawnFloat(TSG.CONFIG.WIDTH / 2, 148, '双杰·' + nw.name, nw.color || '#38bdf8');
      return ' 【卧龙凤雏】引动天候转为「' + nw.name + '」，士气+8！';
    },

    openingAttackScale: function () {
      return this.isSiege && !this.isBranch && this.townId === 'hanzhong' &&
        this.difficulty?.id === 'epic' && this.turnNum >= 1 && this.turnNum <= 2 ? 0.89 : 1;
    },

    getDifficulty: function () {
      var id = (this.state && this.state.difficulty) || (TSG.SETTINGS && TSG.SETTINGS.difficulty) || 'normal';
      var map = TSG.DIFFICULTIES || {};
      return map[id] || map.normal || { id: 'normal', name: '普通', enemyHp: 1.0, enemyAtk: 1.0, expMult: 1.0 };
    },

    getCommandMode: function () {
      return (TSG.SETTINGS && TSG.SETTINGS.commandMode === 'squad') ? 'squad' : 'manual';
    },

    isManualMode: function () {
      return this.getCommandMode() === 'manual';
    },

    toggleCommandMode: function () {
      if (!TSG.SETTINGS) TSG.SETTINGS = {};
      TSG.SETTINGS.commandMode = this.isManualMode() ? 'squad' : 'manual';
      if (TSG.Save && TSG.Save.saveSettings) TSG.Save.saveSettings(TSG.SETTINGS);
      this.manualOrders = [];
      this.orderIdx = 0;
      this.cmdIdx = 0;
      if (this.phase === 'command' || this.phase === 'targetEnemy' || this.phase === 'targetAlly' || this.phase === 'subSkill' || this.phase === 'subItem' || this.phase === 'subForm') {
        this.phase = 'command';
      }
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
      var label = this.isManualMode() ? '逐将下令' : '全军快捷';
      if (TSG.Game && TSG.Game.toast) TSG.Game.toast('战斗指令已切换为：' + label);
      return TSG.SETTINGS.commandMode;
    },

    currentOrderUnit: function () {
      var alive = this.aliveAllies();
      if (alive.length === 0) return null;
      if (this.orderIdx < 0) this.orderIdx = 0;
      if (this.orderIdx >= alive.length) this.orderIdx = alive.length - 1;
      return alive[this.orderIdx];
    },

    getActiveUnitForMenu: function () {
      if (this.isManualMode()) return this.currentOrderUnit();
      return this.aliveAllies()[0] || null;
    },

    getReservedSP: function () {
      var sum = 0;
      var self = this;
      (this.manualOrders || []).forEach(function (o) {
        if (o && o.kind === 'skill' && o.skill) sum += self.getSkillCost(o.skill);
      });
      return sum;
    },

    getAvailableSP: function () {
      return Math.max(0, (this.state ? this.state.sp : 0) - this.getReservedSP());
    },

    getReservedItemCount: function (itemId) {
      var n = 0;
      (this.manualOrders || []).forEach(function (o) {
        if (o && o.kind === 'item' && o.itemId === itemId) n++;
      });
      return n;
    },

    showCutIn: function (id, name, title, quote, faction, color, opts) {
      opts = opts || {};
      // 台词硬节流：野战/地宫小怪 0 次；攻城/Boss 战最多 2 次（仅放行入场与半血变阵）
      if (opts.isPassive || (TSG.Front&&!TSG.Front.canSpeak(this.state,name))) return false;
      if (!opts.allowQuote || !this.isSiege) return false;
      if ((this.quoteCount || 0) >= (this.maxQuotes || 0)) return false;
      this.quoteCount = (this.quoteCount || 0) + 1;
      var tpl = (TSG.GENERALS && TSG.GENERALS[id]) || null;
      var cq = (TSG.CUTIN_QUOTES && TSG.CUTIN_QUOTES[id]) || null;
      var finalTitle = title || (cq && cq.title) || '';
      var finalQuote = quote || (cq && cq.quote) || '';
      var finalName = name || (tpl && tpl.name) || '';
      var finalFaction = faction || (tpl && tpl.faction) || 'shu';
      var finalColor = color || (tpl && tpl.color) || '#C8A252';
      this.cutin = {
        id: id,
        name: finalName,
        title: finalTitle,
        quote: finalQuote,
        faction: finalFaction,
        color: finalColor,
        timer: 0,
        replies: opts.replies,
        duration: opts.duration || 1.15,
      };
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cutin');
      return true;
    },

    hasAliveAlly: function (genId) {
      if (!this.state || !front(this.state)) return false;
      return front(this.state).some(function (g) { return g.id === genId && g.soldiers > 0; });
    },

    applyStartOfTurnPassives: function (isInitial) {
      var self = this;
      if (this.hasAliveAlly('liubei')) {
        var totalHealed = 0;
        var cmdAlly = this.getCommander('ally');
        this.aliveAllies().forEach(function (al) {
          if (al.soldiers < al.maxSoldiers) {
            var h = Math.max(1, Math.floor(al.maxSoldiers * 0.03));
            var actual = Math.min(al.maxSoldiers - al.soldiers, h);
            if (actual > 0) {
              al.soldiers += actual;
              totalHealed += actual;
            }
          }
        });
        // Task 18.8 · 仁德等光环特效仅在大将单位上克制显示（全队治疗逻辑不变）
        if (totalHealed > 0 && cmdAlly) {
          var apCmd = self.getAllyPos(front(self.state).indexOf(cmdAlly));
          self.spawnFloat(apCmd.x, apCmd.y - 26, '仁德 +' + totalHealed, '#C8A252');
        }
        if (totalHealed > 0 && !isInitial) {
          this.showCutIn('liubei', '刘备', null, null, 'shu', '#5A8F7B', { isPassive: true });
        }
      }
      // 蜀汉双璧：每 3 回合自动净化我方混乱状态
      if (!isInitial && this.hasSynergy('shuhan_shuangbi') && this.turnNum > 0 && this.turnNum % 3 === 0) {
        var cleansed = 0;
        this.aliveAllies().forEach(function (al) {
          if (al.confused > 0) {
            al.confused = 0;
            cleansed++;
            var cp = self.getAllyPos(front(self.state).indexOf(al));
            self.spawnFloat(cp.x, cp.y - 42, '净心', '#34d399');
          }
        });
        if (cleansed > 0) {
          if (TSG.Audio) TSG.Audio.playSFX('synergyTrigger');
          this.addMorale(5, '蜀汉双璧');
          this.logEvent('【蜀汉双璧】净化我方混乱状态（' + cleansed + '人）！');
        }
      }
    },

    checkBattleEvents: function () {
      if (!this.isSiege || !this.townId) return;
      var self = this;
      var has = function (id) { return front(self.state).some(function (g) { return g.id === id && g.soldiers > 0; }); };
      var mark = function (key) {
        if (self.triggeredEvents[key]) return false;
        self.triggeredEvents[key] = true;
        self.state.stats.eventsTriggered = (self.state.stats.eventsTriggered || 0) + 1;
        if (TSG.checkAchievements) TSG.checkAchievements(self.state);
        return true;
      };

      function strike(unit, fraction) {
        const loss = Math.min(unit.soldiers - 1, Math.floor(unit.maxSoldiers * fraction));
        unit.soldiers -= loss;
        if (loss) self.recordDamage(unit, loss);
        return loss;
      }
      function replenish(amount) {
        let total = 0;
        self.aliveAllies().forEach(function (unit) {
          const gain = Math.min(unit.maxSoldiers - unit.soldiers, amount(unit));
          if (gain <= 0) return;
          unit.soldiers += gain;
          total += gain;
          const p = self.getAllyPos(front(self.state).indexOf(unit));
          self.spawnFloat(p.x, p.y - 26, '+' + gain, '#7dffab');
        });
        return total ? '全军共补 ' + total + ' 兵！' : '';
      }
      function recoverSP(amount) {
        const gain = Math.min(amount, TSG.getMaxSP(self.getStrategist(), self.state) - self.state.sp);
        if (gain <= 0) return '';
        self.state.sp += gain;
        return '策略点 +' + gain + '！';
      }

      if (this.townId === 'guangzong' && this.enemies.some(function (e) { return e.id === 'zhangjiao' && e.soldiers > 0; })) {
        if (this.turnNum === 1 && mark('guangzong_zj_t1')) {
          this.zhangjiaoAura = true;
          this.triggerShake(7, 0.25);
          this.showCutIn('zhangjiao', '张角', '黄天压阵', TSG.BATTLE_SPECIAL_LINES.guangzong[0][2], 'yellow', '#C8A252', { allowQuote: true });
          this.pushMsg('【强敌压境】张角挥动太平黄幡，黄巾死士结阵护主——正面强攻伤害大减！', 'command');
          return;
        } else if (this.turnNum === 2 && mark('guangzong_zj_t2_fall')) {
          // 广宗战改为张角施压后桃园三兄弟凭兄弟齐心破除黄天压阵（民众士气大阵专属最初张角序章战，不在刘备方触发）
          this.zhangjiaoAura = false;
          this.fx = { type: 'fire', chain: true, x: 240, y: lineCenter, progress: 0 };
          this.triggerShake(8, 0.28);
          if (TSG.Audio) TSG.Audio.playSFX('rockCast');
          this.showCutIn('zhangjiao', '张角', '黄天震岳', TSG.BATTLE_SPECIAL_LINES.guangzong[1][2], 'yellow', '#C8A252', { allowQuote: true });
          this.pushMsg('【破阵交锋】张角催动黄巾大阵压境，刘关张互为犄角稳住阵脚，破开了张角的「黄天压阵」！', 'command');
          return;
        }
      }
      if (this.townId === 'sishui' && this.turnNum === 1 && has('guanyu') && mark('sishui_gy')) {
        var hx = this.enemies.find(function (e) { return e.id === 'huaxiong' && e.soldiers > 0; });
        if (hx) {
          var dmg = strike(hx, 0.22);
          this.triggerShake(7, 0.24);
          this.showCutIn('guanyu', '关羽', '温酒斩华雄', null, 'shu', '#5A8F7B', { allowQuote: true });
          this.pushMsg('关羽策马而出震慑华雄，敌将先折损 ' + dmg + ' 兵力！', 'command');
        }
      } else if (this.townId === 'hulao' && this.enemies[0]?.id==='lvbu' && this.turnNum === 1 && has('liubei') && has('guanyu') && has('zhangfei') && mark('hulao_3')) {
        var trio = replenish(() => 180);
        this.shieldTurns = Math.max(this.shieldTurns, 1);
        this.showCutIn('liubei', '刘备', '三英战吕布', TSG.BATTLE_SPECIAL_LINES.hulao[0][2], 'shu', '#5A8F7B', { allowQuote: true, replies:['关羽 · '+TSG.BATTLE_SPECIAL_LINES.hulao[1][2],'张飞 · '+TSG.BATTLE_SPECIAL_LINES.hulao[2][2]] });
        this.pushMsg('刘关张合击，全军获一回合护盾！' + trio, 'command');
      } else if (this.townId === 'guandu' && this.turnNum === 1 && has('guanyu') && mark('guandu_yanliang')) {
        // P3-1 · 官渡颜良关键剧情杀（严格遵守整场 ≤2 句台词）
        var yl = this.enemies.find(function (e) { return (e.id === 'yanliang'||e.id==='hebei_guard') && e.soldiers > 0; });
        if (yl) {
          var ylDmg = yl.soldiers;
          yl.soldiers = 0;
          this.recordDamage(yl, ylDmg, front(this.state).find(function (g) { return g.id === 'guanyu'; }));
          this.onEnemyKilled(yl);
          this.triggerShake(8, 0.28);
          if(yl.id==='hebei_guard'){
            this.pushMsg('关羽击溃河北前锋，袁军中阵已露！','command');
            return;
          }
          var gyLine = (TSG.BATTLE_DUEL_LINES && TSG.BATTLE_DUEL_LINES.guandu && TSG.BATTLE_DUEL_LINES.guandu.scriptedKill)
            ? TSG.BATTLE_DUEL_LINES.guandu.scriptedKill.line
            : '关羽：「吾观颜良，如插标卖首耳！」';
          this.showCutIn('guanyu', '关羽', '白马斩颜良', null, 'shu', '#5A8F7B', { allowQuote: true });
          this.pushMsg(gyLine, 'command');
        }
      } else if (this.townId === 'chibi' && this.turnNum === 2 && has('zhugeliang') && mark('chibi_fire')) {
        var sum = 0;
        this.aliveEnemies().forEach(function (en) {
          var fd = strike(en, 0.24);
          sum += fd;
          var p = self.getEnemyPos(self.enemies.indexOf(en));
          if (fd) self.spawnFloat(p.x, p.y - 26, '火烧 -' + fd, '#ff8a24');
        });
        this.fx = { type: 'fire', chain:true, x: TSG.CONFIG.WIDTH - 240, y: lineCenter, progress: 0 };
        this.triggerShake(9, 0.32);
        if (TSG.Audio) TSG.Audio.playSFX('fire');
        this.showCutIn('zhugeliang', '诸葛亮', '借东风火烧连船', null, 'shu', '#E6DEC8', { allowQuote: true });
        this.pushMsg('诸葛亮乘东南大风火攻连营，敌舰共损兵 ' + sum + '！', 'command');
      } else if (this.townId === 'wuzhang' && this.turnNum === 2 && has('zhugeliang') && mark('wuzhang_lamp')) {
        var sp20 = recoverSP(20);
        this.shieldTurns = Math.max(this.shieldTurns, 2);
        this.showCutIn('zhugeliang', '诸葛亮', '固垒待机', null, 'shu', '#E6DEC8', { allowQuote: true });
        this.pushMsg('诸葛亮稳守营垒！两回合护盾，减轻伤害。' + sp20, 'command');
      } else if (this.townId === 'hanzhong' && this.turnNum === 1 && (has('huangzhong') || has('zhaoyun') || has('liubei')) && mark('hanzhong_dingjun')) {
        if (has('huangzhong')) {
          var hzTgt = this.enemies.find(function (e) { return (e.id === 'zhanghe' || e.id === 'guohuai') && e.soldiers > 0; }) || this.aliveEnemies()[0];
          if (hzTgt) {
            var hzd = strike(hzTgt, 0.20);
            var hzp = this.getEnemyPos(this.enemies.indexOf(hzTgt));
            if (hzd) this.spawnFloat(hzp.x, hzp.y - 26, '奇袭 -' + hzd, '#ffd85a');
            this.triggerShake(7, 0.24);
            this.showCutIn('huangzhong', '黄忠', '定军山奇袭', null, 'shu', '#5A8F7B', { allowQuote: true });
            this.pushMsg('黄忠百步穿杨率先发难，重创 ' + hzTgt.name + ' ' + hzd + ' 兵力！', 'command');
          }
        } else {
          var fEn = this.aliveEnemies()[0];
          if (fEn) {
            var fd2 = strike(fEn, 0.16);
            var fep = this.getEnemyPos(this.enemies.indexOf(fEn));
            if (fd2) this.spawnFloat(fep.x, fep.y - 26, '奇袭 -' + fd2, '#ffd85a');
            this.triggerShake(6, 0.22);
            this.showCutIn(has('zhaoyun') ? 'zhaoyun' : 'liubei', has('zhaoyun') ? '赵云' : '刘备', '定军山奇袭', null, 'shu', '#5A8F7B', { allowQuote: true });
            this.pushMsg('我军奇兵突袭敌阵，' + fEn.name + ' 先折损 ' + fd2 + ' 兵力！', 'command');
          }
        }
      } else if (this.townId === 'qishan' && this.turnNum === 2 && has('zhugeliang') && mark('qishan_jiangwei')) {
        var jw = this.enemies.find(function (e) { return e.id === 'jiangwei' && e.soldiers > 0; });
        if (jw) {
          var jwd = strike(jw, 0.15);
          var jwp = this.getEnemyPos(this.enemies.indexOf(jw));
          if (jwd) this.spawnFloat(jwp.x, jwp.y - 26, '动摇 -' + jwd, '#8ce8ff');
        }
        var sp12 = recoverSP(12);
        this.showCutIn('zhugeliang', '诸葛亮', jw ? '天水智收姜维' : '识破伏兵', null, 'shu', '#E6DEC8', { allowQuote: true });
        this.pushMsg('诸葛亮识破魏军伏兵！' + (jw ? '姜维军心摇动！' : '') + sp12, 'command');
      } else if (this.townId === 'changan' && this.turnNum === 2 && (has('jiangwei') || has('zhugeliang')) && mark('changan_spark')) {
        var heal14 = replenish(al => Math.floor(al.maxSoldiers * 0.14));
        this.shieldTurns = Math.max(this.shieldTurns, 1);
        this.showCutIn(has('jiangwei') ? 'jiangwei' : 'zhugeliang', has('jiangwei') ? '姜维' : '诸葛亮', '西京星火', null, 'shu', '#5A8F7B', { allowQuote: true });
        this.pushMsg('反制奇袭，全军获一回合护盾！' + heal14, 'command');
      } else if (this.townId === 'jianye' && this.turnNum === 3 && has('liubei') && mark('jianye_resonance')) {
        var rSum = 0;
        this.aliveEnemies().forEach(function (en) {
          var rd = strike(en, 0.14);
          rSum += rd;
          var ep = self.getEnemyPos(self.enemies.indexOf(en));
          if (rd) self.spawnFloat(ep.x, ep.y - 26, '齐攻 -' + rd, '#ffd85a');
        });
        var heal15 = replenish(al => Math.floor(al.maxSoldiers * 0.15));
        var sp15 = recoverSP(15);
        this.triggerShake(8, 0.30);
        this.showCutIn('liubei', '刘备', '大义压境', null, 'shu', '#5A8F7B', { allowQuote: true });
        this.pushMsg('三军合围建业，士气振奋！敌军共损 ' + rSum + ' 兵！' + heal15 + sp15, 'command');
      }
    },

    getEffectiveFormation: function () {
      if (TSG.getEffectiveFormation) return TSG.getEffectiveFormation(this.state);
      return (TSG.FORMATIONS && this.state && TSG.FORMATIONS[this.state.formation]) || (TSG.FORMATIONS && TSG.FORMATIONS.san) || { id: 'san', name: '散开阵', atkMod: 1, defMod: 1, spMod: 1, slotAtk: [1, 1, 1, 1, 1], slotDef: [1, 1, 1, 1, 1] };
    },

    getFormationOffsetX: function (slot) {
      var fid = this.getEffectiveFormation().id || 'san';
      if (fid === 'fengshi') return [36, 16, 0, -16, -28][slot] || 0;
      if (fid === 'heyi') return [-10, 14, 24, 14, -10][slot] || 0;
      if (fid === 'yulin') return [12, 24, 30, 24, 12][slot] || 0;
      if (fid === 'bagua') return [-8, 12, -16, 12, -8][slot] || 0;
      return 0;
    },

    getAllyPos: function (slot) {
      return { x: 240 + this.getFormationOffsetX(slot), y: rowY(slot,front(this.state).length) };
    },

    getEnemyPos: function (slot) {
      return { x: TSG.CONFIG.WIDTH - 240, y: rowY(slot,this.enemies.length) };
    },

    spawnFloat: function (x, y, text, color, opts) {
      opts = opts || {};
      var W = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
      var H = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
      var str = String(text == null ? '' : text);
      var size = opts.size;
      if (!size) {
        if (str.indexOf('会心') >= 0 || str.indexOf('升级!') >= 0) {
          size = 20;
        } else if (/减防|仁德|闪避|五虎|二连斩|顺斩|连斩|桃园|替身|净心|识破|混乱|SP|防御|锋刃|铁骨|疾步|心谋|天气|双杰/.test(str)) {
          size = 14;
        } else {
          size = 18;
        }
      }
      var textW = 0;
      for (var i = 0; i < str.length; i++) {
        textW += str.charCodeAt(i) > 127 ? size : size * 0.62;
      }
      var estW = Math.ceil(textW) + 12;
      var estH = size + 6;
      var minX = estW / 2 + 16;
      var maxX = W - estW / 2 - 16;
      var minY = 76;
      var maxY = H - 172;
      var baseX = Math.max(minX, Math.min(maxX, x));
      var baseY = Math.max(minY, Math.min(maxY, y));
      var bias = baseX < W / 2 ? 1 : -1;

      var list = this.floatingTexts;
      var nearbyRecent = 0;
      for (var j = 0; j < list.length; j++) {
        var cur = list[j];
        var ox = cur.originX != null ? cur.originX : cur.x;
        var oy = cur.originY != null ? cur.originY : cur.y;
        if (Math.abs(ox - baseX) <= 70 && Math.abs(oy - baseY) <= 48 && (cur.delay > 0 || (cur.age || 0) < 0.24)) {
          nearbyRecent++;
        }
      }
      var delay = Math.min(0.45, nearbyRecent * 0.13);

      var stepY = Math.max(22, estH + 3);
      var shiftX = Math.min(92, Math.max(54, Math.round(estW * 0.65)));
      var lane = str.startsWith('+') ? -1 : 1;
      var candidates = nearbyRecent ? [[lane*bias*shiftX, 0],[0,0]] : [[0,0]];
      for (var k1 = 1; k1 <= 4; k1++) candidates.push([0, -stepY * k1]);
      for (var k2 = 0; k2 <= 3; k2++) candidates.push([bias * shiftX, -stepY * k2]);
      for (var k3 = 0; k3 <= 2; k3++) candidates.push([-bias * shiftX, -stepY * k3]);
      candidates.push([0, stepY]);

      var chosenX = baseX;
      var chosenY = baseY;
      for (var ci = 0; ci < candidates.length; ci++) {
        var cx = Math.max(minX, Math.min(maxX, baseX + candidates[ci][0]));
        var cy = Math.max(minY, Math.min(maxY, baseY + candidates[ci][1]));
        // Leave room for the commander plates over the entire rise of the text.
        const rise=this.state?.journey?.still?0:this.PACING.floatRiseSpeed*this.PACING.floatLife;
        if(cy-rise-estH/2<123){
          const edge=266+estW*0.58;
          cx=Math.max(edge,Math.min(W-edge,cx));
          cy=Math.max(cy,56+rise+estH/2);
        }
        var overlaps = false;
        for (var fi = 0; fi < list.length; fi++) {
          var ft = list[fi];
          var ftDelay = ft.delay || 0;
          if (Math.abs(ftDelay - delay) >= 0.25) continue;
          var ftW = ft.estW || estW;
          var ftH = ft.estH || estH;
          if (Math.abs(cx - ft.x) < (estW + ftW) * 0.5 + 4 && Math.abs(cy - ft.y) < (estH + ftH) * 0.5 + 3) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          chosenX = cx;
          chosenY = cy;
          break;
        }
      }

      list.push({
        x: chosenX,
        y: chosenY,
        originX: baseX,
        originY: baseY,
        text: str,
        color: color || '#ffffff',
        size: size,
        estW: estW,
        estH: estH,
        delay: delay,
        age: 0,
        life: (this.PACING && this.PACING.floatLife) || 1.55,
        maxLife: (this.PACING && this.PACING.floatLife) || 1.55,
      });
      // S3 · 收拢战斗飘字总层数（同屏最多保留 10 条最新飘字，避免叠字遮挡精灵动作）
      if (list.length > 10) list.shift();
    },

    triggerShake: function (mag, dur) {
      if (TSG.SETTINGS && TSG.SETTINGS.reduceMotion) return;
      this.shakeMag = Math.max(this.shakeMag, mag || 6);
      this.shakeTimer = Math.max(this.shakeTimer, dur || 0.2);
    },

    recordDamage: function (enemy, dmg, actor) {
      // 保留最后一兵，交给下一行动边界处理再起或劝降，避免误记击杀。
      if(this.subBoss&&enemy===this.enemies[0]&&enemy.soldiers<=0&&
         ((this.subBoss.battleRule==='pacify'&&!this.frontPhase.surrender)||this.subBoss.battleRule==='persuade')){
        enemy.soldiers=1;
        dmg--;
      }
      if (dmg <= 0) return;
      if (!this.isBranch && this.state && this.state.stats) {
        this.state.stats.killsSoldiers = (this.state.stats.killsSoldiers || 0) + dmg;
        if (enemy.soldiers <= 0) {
          this.state.stats.killsGenerals = (this.state.stats.killsGenerals || 0) + 1;
        }
      }
      if (!this.isBranch && actor && actor.id && this.state && this.state.unitStats) {
        if (!this.state.unitStats[actor.id]) this.state.unitStats[actor.id] = { battles: 0, kills: 0, dmgDealt: 0, dmgTaken: 0 };
        this.state.unitStats[actor.id].dmgDealt = (this.state.unitStats[actor.id].dmgDealt || 0) + dmg;
        if (enemy.soldiers <= 0) this.state.unitStats[actor.id].kills = (this.state.unitStats[actor.id].kills || 0) + 1;
        if (!this.battleUnitStats[actor.id]) this.battleUnitStats[actor.id] = { dmgDealt: 0, kills: 0, dmgTaken: 0 };
        this.battleUnitStats[actor.id].dmgDealt += dmg;
        if (enemy.soldiers <= 0){
          this.battleUnitStats[actor.id].kills += 1;
          if(!this.deed)this.deed=actor.name+'击退'+enemy.name;
        }
      }
    },

    getBattleMVP: function () {
      var bestName = (this.state && front(this.state) && front(this.state)[0] && front(this.state)[0].name) || '主将';
      var bestScore = -1;
      var self = this;
      Object.keys(this.battleUnitStats || {}).forEach(function (gid) {
        var st = self.battleUnitStats[gid];
        var sc = (st.dmgDealt || 0) + (st.kills || 0) * 350 + (st.dmgTaken || 0) * 0.25;
        if (sc > bestScore) {
          bestScore = sc;
          var found = (front(self.state) || []).find(function (g) { return g.id === gid; });
          if (found && found.name) bestName = found.name;
        }
      });
      return bestName;
    },

    getStrategist: function () {
      var sid = this.state.strategistId;
      for (var i = 0; i < front(this.state).length; i++) {
        if (front(this.state)[i].id === sid && front(this.state)[i].soldiers > 0) return front(this.state)[i];
      }
      var best = null;
      for (var j = 0; j < front(this.state).length; j++) {
        var g = front(this.state)[j];
        if (g.soldiers > 0 && (!best || TSG.getGeneralInt(g) > TSG.getGeneralInt(best))) best = g;
      }
      return best;
    },

    getAvailableSkills: function () {
      var st = this.getStrategist();
      var lv = st ? st.lv : 1;
      var lakeBook = !!(this.state.reedLake && this.state.reedLake.book);
      var workshops = this.state.workshops || {};
      return TSG.SKILL_ORDER.map(function (id) { return TSG.SKILLS[id]; }).filter(function (sk) {
        if (!sk) return false;
        if (sk.lakeBook && !lakeBook) return false;
        if (sk.workshop && !workshops[sk.workshop]) return false;
        return sk.unlockLv <= lv;
      });
    },

    getAvailableFormations: function () {
      var st = this.getStrategist();
      var lv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (st ? st.lv : 1);
      var intel = st ? TSG.getGeneralInt(st) : 0;
      var lakeBook = !!(this.state.reedLake && this.state.reedLake.book);
      return TSG.FORMATION_ORDER.map(function (id) { return TSG.FORMATIONS[id]; }).filter(function (f) {
        if (!f) return false;
        if (f.lakeBook && !lakeBook) return false;
        if (f.requireStrategist && (!st || st.id !== f.requireStrategist)) return false;
        return f.unlockLv <= lv && f.minInt <= intel;
      });
    },

    getUsableItems: function () {
      var inv = this.state.items || {};
      var self = this;
      return Object.keys(inv).map(function (id) {
        var left = inv[id] - (self.isManualMode() ? self.getReservedItemCount(id) : 0);
        return { id: id, item: TSG.ITEMS[id], count: left };
      }).filter(function (x) {
        return x.count > 0 && x.item && x.item.type === 'consumable';
      });
    },

    pushMsg: function (text, nextPhase, afterFn, extra) {
      this.logEvent(text);
      var item = { text: text, nextPhase: nextPhase || null, afterFn: afterFn || null };
      if (extra && typeof extra === 'object') {
        if(extra.rewards)item.rewards=extra.rewards;
        if(extra.recruit)item.recruit=extra.recruit;
        if (extra.levelUpSummary) item.levelUpSummary = extra.levelUpSummary;
      }
      if(!item.levelUpSummary && (extra?.story || item.rewards || item.recruit || nextPhase==='finishWin'||nextPhase==='finishLose')){
        item.reading=item.rewards?((item.rewards.streakMsg||'')+(item.rewards.deed?'  【战功】'+item.rewards.deed:'')) : text;
        item.letters=0;
      }
      this.msgQueue.push(item);
      this.phase = 'message';
      this.msgTimer = this.autoRound ? ((this.PACING && this.PACING.pushMsgAutoHold) || 0.55) : 0.14;
    },

    aliveAllies: function () {
      return front(this.state).filter(function (g) { return g.soldiers > 0; });
    },

    aliveEnemies: function () {
      return this.enemies.filter(function (e) { return e.soldiers > 0; });
    },

    getWeatherObj: function () {
      return (TSG.WEATHERS && TSG.WEATHERS[this.weather]) || {
        id: 'clear', name: '晴朗', desc: '天色清明，无额外修正',
        fireMod: 1.0, waterMod: 1.0, physMod: 1.0, confuseBonus: 0, color: '#ffe89c',
      };
    },

    getWeatherShort: function () {
      return weatherShort[this.weather] || '晴';
    },

    getBossQuote: function (id, keyOrFallback, fallback) {
      var q = TSG.BOSS_QUOTES && TSG.BOSS_QUOTES[id];
      if (typeof q === 'string' && q) return q;
      if (q && typeof q === 'object') {
        if (typeof keyOrFallback === 'string' && q[keyOrFallback]) return q[keyOrFallback];
        if (q.skill) return q.skill;
        if (q.trigger) return q.trigger;
        if (q.intro) return q.intro;
      }
      return fallback || (typeof keyOrFallback === 'string' ? keyOrFallback : '');
    },

    getTroopOf: function (unit) {
      if (!unit) return 'inf';
      if (unit.troopType) return unit.troopType;
      return TSG.getTroopType ? TSG.getTroopType(unit) : 'inf';
    },

    thunderDue: function () {
      return this.isSiege && (this.turnNum + 1) % 3 === 0 &&
        this.enemies.some(function (e) { return e.id === 'zhangjiao' && e.soldiers > 0; });
    },

    checkBossTurnEffects: function (guarded) {
      if (!this.isSiege) return;
      var self = this;
      // 张角：黄巾火矢齐射（每 3 回合释放全军火矢并震屏）
      var zj = this.enemies.find(function (e) { return e.id === 'zhangjiao' && e.soldiers > 0; });
      if (zj && this.turnNum > 0 && this.turnNum % 3 === 0) {
        var zKey = 'zj_thunder_' + this.turnNum;
        if (!this.triggeredEvents[zKey]) {
          this.triggeredEvents[zKey] = true;
          var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
          var total = 0;
          this.aliveAllies().forEach(function (al) {
            var eqAl = TSG.getGeneralEquipBonuses ? TSG.getGeneralEquipBonuses(al) : { magicResist: 0 };
            var rkAl = TSG.getRankMeta ? TSG.getRankMeta(al) : { magicResist: 0 };
            var resMult = 1 - Math.min(0.45, (tree.magicResist || 0) + (eqAl.magicResist || 0) + (rkAl.magicResist || 0));
            var mTaken = (TSG.Buffs && TSG.Buffs.getModifiers) ? (TSG.Buffs.getModifiers(self.state).allyMagicTakenMult || 1) : 1;
            var stTraitZ = (self.getStrategist && TSG.getStrategistTrait) ? TSG.getStrategistTrait(self.getStrategist()) : null;
            if (stTraitZ && stTraitZ.id === 'zhonghu') mTaken *= 0.88;
            var d = Math.max(40, Math.floor((al.maxSoldiers * 0.10 + zj.lv * 12) * resMult * mTaken));
            if (al.id === 'jiangwei') d = Math.floor(d * 0.85);
            if (self.shieldTurns > 0) d = Math.floor(d * 0.55);
            if (al.defending || (guarded && guarded.indexOf(al) !== -1)) d = Math.floor(d * 0.55);
            var aResZ = self.applyAllyDamage(al, d, { noIntercept: false });
            total += aResZ.dmg;
            var ap = self.getAllyPos(front(self.state).indexOf(aResZ.unit));
            if (!aResZ.decoyTriggered) self.spawnFloat(ap.x, ap.y - 26, '火矢 -' + aResZ.dmg, '#ff9c5a');
          });
          this.fx = { type: 'fire', x: 240, y: lineCenter, progress: 0 };
          this.triggerShake(10, 0.34);
          if (TSG.Audio) TSG.Audio.playSFX('rockCast');
          var zNext = countAlive(front(this.state)) === 0 ? 'turnStep' : 'command';
          this.pushMsg('【黄巾火矢齐射】火箭如雨落下，我军共损兵 ' + total + '！', zNext);
          return;
        }
      }
      // 司马炎：军纪轮转·守/御（偶数回合固守物伤-20%，奇数回合严防策伤-25%）
      var smy = this.enemies.find(function (e) { return e.id === 'simayan' && e.soldiers > 0; });
      if (smy && this.turnNum >= 2) {
        var sKey = 'smy_seal_' + this.turnNum;
        if (!this.triggeredEvents[sKey]) {
          this.triggeredEvents[sKey] = true;
          var isGang = this.turnNum % 2 === 0;
          this.pushMsg('【敌军号令】切换为【' + (isGang ? '固阵·减物伤' : '严防·减策伤') + '】！', 'command');
        }
      }
    },

    // 1226-Debug Item 16 + Epic E1 · 委派至 TSG.BattleCalc（保留无加载时兜底）
    getSoldierStrengthFactor: function (attacker) {
      if (TSG.BattleCalc && TSG.BattleCalc.getSoldierStrengthFactor) {
        return TSG.BattleCalc.getSoldierStrengthFactor(attacker);
      }
      var s = Math.max(0, (attacker && attacker.soldiers) || 0);
      var maxS = Math.max(1, (attacker && attacker.maxSoldiers) || s || 1);
      var ratio = s / maxS;
      var base = 0.55 + Math.sqrt(Math.max(1, s)) / 36;
      var remnantMult = Math.min(ratio < 0.25 ? Math.max(0.10, ratio / 0.25) : 1.0, s < 60 ? Math.max(0.08, s / 60) : 1.0);
      return { factor: base * remnantMult, remnantMult: remnantMult, ratio: ratio, isRemnant: remnantMult < 0.999, isCriticalRemnant: (s <= 15 || ratio <= 0.05) };
    },

    checkResidualRout: function (attacker, side) {
      if (TSG.BattleCalc && TSG.BattleCalc.checkResidualRout) {
        return TSG.BattleCalc.checkResidualRout(this, attacker, side);
      }
      if (side !== 'enemy' || !attacker || attacker.soldiers <= 0) return false;
      if (this.subBoss && (attacker.id === 'pangde' || this.subBoss.battleRule === 'resolve')) return false;
      var maxS = Math.max(1, attacker.maxSoldiers || attacker.soldiers);
      if (attacker.soldiers > 10 && (attacker.soldiers / maxS) > 0.035) return false;
      var genericTroops = { shanzei: 1, huangjin: 1, xiliang: 1, jingbing: 1, shuijun: 1, hubao: 1, jinbing: 1 };
      if (!genericTroops[attacker.id] && !TSG.GENERALS[attacker.id]?.localTroop && this.isSiege) return false;
      return Math.random() < 0.70;
    },

    calcPhysDamage: function (attacker, defender, side, attackerSlot, defenderSlot) {
      var form = this.getEffectiveFormation();
      var bonus = { atkPct: 0, defPct: 0, critBonus: 0 };
      var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      var eqAtk = TSG.getGeneralEquipBonuses ? TSG.getGeneralEquipBonuses(attacker) : { critBonus: 0, armorPierce: 0 };
      var eqDef = TSG.getGeneralEquipBonuses ? TSG.getGeneralEquipBonuses(defender) : { dmgReduce: 0 };
      var rkAtk = TSG.getRankMeta ? TSG.getRankMeta(attacker) : { critBonus: 0 };
      var atkWInfo = this.getUnitWeaponInfo(attacker);
      var wType = atkWInfo.type;
      var wDef = atkWInfo.def;
      var atkBase = TSG.getGeneralAtk(attacker) * (side === 'ally' ? (1 + (bonus.atkPct || 0) + (tree.atkPct || 0)) : 1);
      // 羽扇普攻融合：55% 智力 + 45% 攻击
      if (wType === 'fan') {
        var intBaseW = TSG.getGeneralInt(attacker) * (side === 'ally' ? (1 + (bonus.atkPct || 0) + (tree.atkPct || 0)) : 1);
        atkBase = intBaseW * 0.55 + atkBase * 0.45;
      }
      var defBase = TSG.getGeneralDef(defender) * (side === 'enemy' ? (1 + (bonus.defPct || 0) + (tree.defPct || 0)) : 1);
      // 难度与章节双防缩放（野外新手期柔和缩放；攻城与地宫读取 P3-4 声明式分段表）
      var isWild = !this.isSiege && !this.dungeonId;
      var diffAtk = (this.balanceTuning && this.balanceTuning.enemyAtk) ? this.balanceTuning.enemyAtk : ((this.difficulty && this.difficulty.enemyAtk) || 1);
      if (side === 'enemy' && typeof this.openingAttackScale === 'function') diffAtk *= this.openingAttackScale();
      if (this.townId === 'hulao' && this.turnNum <= 2 && this.difficulty.id === 'epic') diffAtk *= 0.80;
      if (this.townId === 'xinye' && this.turnNum <= 2 && this.difficulty.id === 'normal') diffAtk *= 0.88;
      if (this.townId === 'jianye' && this.turnNum <= 3 && this.difficulty.id === 'normal') diffAtk *= 0.88;
      if (side === 'enemy' && diffAtk && diffAtk !== 1) {
        if (isWild && attacker.lv <= 3) {
          atkBase *= 1 + (diffAtk - 1) * 0.75;
        } else {
          atkBase *= diffAtk;
        }
      }
      if (side === 'ally' && this.enemyDefMult && this.enemyDefMult !== 1) {
        var effDefMult = this.enemyDefMult;
        if (this.isSiege && this.turnNum <= 2 && this.balanceTuning && this.balanceTuning.earlyTurnDmgCap > 0 && defender === this.enemies[0]) {
          effDefMult = Math.min(effDefMult, 1 + this.balanceTuning.earlyTurnDmgCap);
        }
        defBase *= effDefMult;
      }
      // 魏延被动：奇袭子午（兵力低于 50% 时攻击 +18%、暴击 +10%）
      var weiyanLowHp = (side === 'ally' && attacker.id === 'weiyan' && attacker.maxSoldiers > 0 && (attacker.soldiers / attacker.maxSoldiers) < 0.5);
      if (weiyanLowHp) atkBase *= 1.18;
      // 敌方阵型攻防修正 + TSG.Buffs.trigger('onDamageCalc')
      var dmgCtx = {
        state: this.state,
        battle: this,
        side: side,
        attacker: attacker,
        defender: defender,
        attackerSlot: attackerSlot,
        defenderSlot: defenderSlot,
        atkMult: 1,
        defMult: 1,
        defIgnore: 0,
        damageMult: 1,
        critBonus: 0,
        spdMult: 1,
      };
      if (TSG.Buffs && TSG.Buffs.trigger) {
        TSG.Buffs.trigger('onDamageCalc', dmgCtx);
      }
      var ef = (this.enemyFormations && this.enemyFormations[this.enemyFormation]) || { atk: 1, def: 1 };
      var foeProfile=TSG.FORMATIONS[this.enemyFormation];
      if (side === 'enemy') {
        atkBase *= foeProfile?.slotAtk?.[attackerSlot] || (ef.atk||1);
      }
      if (side === 'ally') {
        defBase *= foeProfile?.slotDef?.[defenderSlot] || (ef.def || 1);
        if (this.isSiege && this.turnNum <= 2 && this.balanceTuning && this.balanceTuning.earlyTurnDmgCap > 0 && defender === this.enemies[0]) {
          var maxEarlyDef = TSG.getGeneralDef(defender) * (1 + this.balanceTuning.earlyTurnDmgCap);
          if (defBase > maxEarlyDef) defBase = maxEarlyDef;
        }
      }
      atkBase *= dmgCtx.atkMult;
      defBase *= dmgCtx.defMult;
      if (side === 'ally' && attacker.wounded) {
        atkBase *= 0.85;
      }
      if (side === 'ally' && this.momentumBonus) {
        atkBase *= 1.25;
        this.momentumBonus = false;
      }
      var stTraitDmg = (TSG.getStrategistTrait && this.getStrategist) ? TSG.getStrategistTrait(this.getStrategist()) : null;
      if (side === 'ally' && stTraitDmg && stTraitDmg.id === 'stubborn' && attackerSlot <= 1) {
        atkBase *= 1.08;
      }
      if (side === 'ally' && this.hasSynergy('jiangdong_shuangbi') && ((this.terrain && this.terrain.id === 'water') || this.weather === 'rain')) {
        atkBase *= 1.12;
      }
      if (side === 'ally' && this.hasSynergy('dingjun_laojiang') && this.turnNum === 1) {
        atkBase *= 1.12;
      }
      if (side === 'ally') {
        var extraSynPierce = (this.hasSynergy('caowei_liangjiang') && attackerSlot <= 1) ? 0.10 : 0;
        var totalPierce = Math.min(0.45, (tree.armorPierce || 0) + (eqAtk.armorPierce || 0) + dmgCtx.defIgnore + extraSynPierce);
        if (totalPierce > 0) defBase *= (1 - totalPierce);
      }
      // 长枪武器特性：普攻无视目标有效防御（仅我方武器特效）
      if (side === 'ally' && wDef.defIgnore) {
        defBase *= (1 - wDef.defIgnore);
      }
      var atkMod = side === 'ally' ? (form.slotAtk[attackerSlot] || 1) : 1;
      var defMod = side === 'enemy' ? (form.slotDef[defenderSlot] || 1) : 1;
      if (side === 'enemy' && this.shieldTurns > 0) defMod *= 1.45;

      var sf = this.getSoldierStrengthFactor(attacker);
      var raw = (atkBase * atkMod * 2.5 - defBase * defMod * 1.15) * sf.factor;
      if (side === 'ally' && this.autoRound) raw *= (this.isSiege ? 0.78 : 0.80); // 攻城总攻折损更多，野外总攻保留适度战损
      if (side === 'enemy') {
        if (isWild) {
          if (attacker.lv <= 3) raw *= 1.40;
          else if (attacker.lv <= 6) raw *= 1.15;
          else raw *= 1.15;
        } else {
          raw *= 1.20; // 攻城与地宫保持敌军压迫感（Task 18.7 配合军师/辅政护卫减伤）
        }
      }
      // 五大兵种相克
      var mu = TSG.getTroopMatchup ? TSG.getTroopMatchup(this.getTroopOf(attacker), this.getTroopOf(defender)) : { mult: 1.0, label: '', code: 'neu' };
      raw *= (mu.mult || 1.0);
      // 动态天气修正（大雾物伤 -15%）
      var wObj = this.getWeatherObj();
      if (wObj.physMod && wObj.physMod !== 1.0) raw *= wObj.physMod;
      // 张角广宗决战：首回合黄天压阵减伤 55%，倒地后百姓驰援扶起三人，反攻伤害 +12%
      if (this.zhangjiaoAura && side === 'ally' && defender && defender.id === 'zhangjiao') {
        raw *= 0.45;
      }
      if (this.peopleAidActive && side === 'ally') {
        raw *= 1.12;
      }
      // 司马炎：偶数回合「刚玺」物伤 -20%
      if (defender && defender.id === 'simayan' && this.turnNum % 2 === 0) {
        raw *= 0.80;
      }
      // 马超被动：锦马突骑（首回合或攻击步兵时普攻伤害 +18%）
      var machaoBoost = (side === 'ally' && attacker.id === 'machao' && (this.turnNum === 1 || this.getTroopOf(defender) === 'inf'));
      if (machaoBoost) raw *= 1.18;
      // 张飞破甲效果：受物理伤害 +12%
      if (defender && defender.armorBreak > 0) raw *= 1.12;

      // Task 18.7 · 已移除前/中/后排位修正（全员平等阵位）
      // 保留与阵位序号无关的军师/辅政护卫减伤（存活非军师/辅政队友在场时生效）
      if (side === 'enemy') {
        var battleSelf = this;
        var defRole = this.getUnitRole(defender);
        if (defRole && (defRole.id === 'tactician' || defRole.id === 'support')) {
          var hasEscort = this.aliveAllies().some(function (al) {
            if (al === defender) return false;
            var r = battleSelf.getUnitRole(al);
            return r && r.id !== 'tactician' && r.id !== 'support';
          });
          if (hasEscort) raw *= 0.80;
        }
      }
      var bypassedFront = false;

      // B1 · 低士气攻击 -8%
      var mLow = (TSG.MORALE && TSG.MORALE.LOW) || 25;
      var mHigh = (TSG.MORALE && TSG.MORALE.HIGH) || 75;
      if (side === 'ally' && this.morale <= mLow) raw *= 0.92;

      // 建业后期久战，双方疲兵防线逐渐松动，不改早期伤害或回合上限。
      if (this.isSiege && this.townId === 'jianye' && this.turnNum > 30) {
        raw *= 1 + Math.min(1, (this.turnNum - 30) * 0.12);
      }
      if (this.isSiege && this.townId === 'chengdu' && side === 'ally' &&
          this.turnNum % 3 === 0 && defender === this.enemies[0] &&
          this.difficulty.id !== 'normal' && !(defender.armorBreak > 0)) raw *= 0.65;
      var minRaw = sf.isRemnant ? Math.max(1, Math.round(25 * sf.remnantMult)) : 25;
      raw = Math.max(minRaw, raw);
      var spdVal = (TSG.getGeneralSpd ? TSG.getGeneralSpd(attacker) : attacker.spd) * dmgCtx.spdMult * ((side === 'ally' && attacker.wounded) ? 0.85 : 1) * (side === 'ally' ? (1 + (tree.spdPct || 0)) : 1);
      var variance = 0.88 + Math.random() * 0.24;
      var passiveCrit = (side === 'ally' && wDef.critBonus) ? wDef.critBonus : 0; // Task 18.6 · 长枪 +12% 会心（仅我方武器特效）
      if (side === 'ally' && attacker.id === 'huangzhong') passiveCrit += 0.15;
      if (side === 'ally' && this.hasSynergy('guandu_shuangxiong')) passiveCrit += 0.10;
      if (weiyanLowHp) passiveCrit += 0.10;
      var moraleCrit = (side === 'ally' && this.morale >= mHigh) ? 0.08 : 0;
      var hubrisEnemyCrit = (side === 'enemy' && TSG.Hubris) ? (TSG.Hubris.getTier(TSG.Hubris.getValue(this.state)).enemyCritBonus || 0) : 0;
      var critChance = 0.06 + spdVal * 0.0008 + passiveCrit + moraleCrit + hubrisEnemyCrit + (side === 'ally' ? ((bonus.critBonus || 0) + (eqAtk.critBonus || 0) + (rkAtk.critBonus || 0) + dmgCtx.critBonus + (this.autoRound ? 0 : (tree.manualCrit || 0))) : 0);
      if(this.subBoss&&side==='enemy'){
        if(attacker.id==='pangde')critChance+=.25;
        if(this.subBoss.battleRule==='persuade')critChance+=.15;
        if(this.turnNum<3&&['emptyCamp','hold'].includes(this.subBoss.battleRule))raw*=.72;
      }
      critChance = Math.max(0.01, critChance);
      var crit = Math.random() < critChance;
      if (crit) {
        var djBonus = (side === 'ally' && this.hasSynergy('dingjun_laojiang')) ? 0.15 : 0;
        raw *= (1.65 + djBonus + (side === 'ally' ? (tree.critMultBonus || 0) : 0) + (wDef.critDmgBonus || 0));
      }
      if (side === 'enemy' && eqDef.dmgReduce > 0) raw *= (1 - Math.min(0.40, eqDef.dmgReduce));
      if (side === 'enemy' && defender.defending) raw *= (tree.defendEnhance ? 0.40 : 0.55);
      // 技能树 c4「铜墙铁壁」：残血(<25%)减伤 20%
      if (side === 'enemy' && tree.lowHpDmgReduce > 0 && defender.maxSoldiers > 0 && (defender.soldiers / defender.maxSoldiers) < 0.25) {
        raw *= (1 - tree.lowHpDmgReduce);
      }
      // 敌军战术特性：铁甲 / 铁壁固守降低普攻物理伤害（破甲可破除）
      if (side === 'ally' && !(defender && defender.armorBreak > 0)) {
        var dTraits = TSG.getEnemyTraits ? TSG.getEnemyTraits(defender) : [];
        for (var ti = 0; ti < dTraits.length; ti++) {
          if (dTraits[ti].physTaken && dTraits[ti].physTaken < 1) raw *= dTraits[ti].physTaken;
        }
        if (defender && defender.ironStance > 0) raw *= 0.72;
      }
      raw *= dmgCtx.damageMult;
      var minFinal = sf.isRemnant ? Math.max(1, Math.round(18 * sf.remnantMult)) : 18;
      var finalDmg = Math.max(minFinal, Math.floor(raw * variance));
      if(this.isSiege && this.turnNum>25 && this.townId!=='jianye')
        finalDmg+=Math.floor(defender.maxSoldiers*Math.min(.12,(this.turnNum-25)*.01));
      // 初战给玩家留下补兵、用计的回合。按目标满兵计算，残兵仍能正常击溃。
      if ((this.isPrologueBattle || this.state.chapterIdx===0 && !this.isBranch) && defender.maxSoldiers>0) {
        const cap=side==='ally'?(crit ? .58 : .43):(crit ? .40 : .29);
        finalDmg=Math.min(finalDmg,Math.max(1,Math.floor(defender.maxSoldiers*cap)));
      }
      var remnantCapped = false;
      // 1226-Debug Item 16 · 极少残兵（<=20 兵）物理输出硬上限，防止 5 兵压制数十兵
      var attSoldiers = Math.max(0, attacker.soldiers || 0);
      if (attSoldiers <= 20) {
        var capDmg = crit ? Math.max(2, Math.ceil(attSoldiers * 2.0)) : Math.max(1, Math.ceil(attSoldiers * 1.4));
        if (finalDmg > capDmg) {
          finalDmg = capDmg;
          remnantCapped = true;
        }
      }
      return {
        dmg: finalDmg,
        crit: crit,
        matchup: mu,
        guaranteedHit: (side === 'ally' && attacker.id === 'huangzhong'),
        machaoBoost: machaoBoost,
        weiyanLowHp: weiyanLowHp,
        bypassedFront: bypassedFront,
        remnantCapped: remnantCapped,
        weaponType: wType,
        weaponDef: wDef,
      };
    },

    isValidAllyTarget: function (idx, pendingAction) {
      var g = this.state && front(this.state) && front(this.state)[idx];
      if (!g) return false;
      var isRevive = !!(pendingAction && pendingAction.type === 'item' && TSG.ITEMS && TSG.ITEMS[pendingAction.itemId] && TSG.ITEMS[pendingAction.itemId].effect === 'revive');
      return isRevive ? g.soldiers <= 0 : g.soldiers > 0;
    },

    findFirstValidAllyIdx: function (pendingAction) {
      var party = (this.state && front(this.state)) || [];
      for (var i = 0; i < party.length; i++) {
        if (this.isValidAllyTarget(i, pendingAction)) return i;
      }
      return -1;
    },

    startActionAnim: function (cfg, telegraphText) {
      this.actionAnim = {
        kind: cfg.kind || 'melee',
        side: cfg.side || 'ally',
        actor: cfg.actor || null,
        actorPos: cfg.actorPos || { x: 240, y: lineCenter },
        target: cfg.target || null,
        targetPos: cfg.targetPos || { x: 720, y: lineCenter },
        fxColor: cfg.fxColor || '#ffd85a',
        projType: cfg.kind === 'skill' ? null : (cfg.projType || null),
        t: 0,
        impactTime: cfg.impactTime != null ? cfg.impactTime : 0.34,
        duration: cfg.duration != null ? cfg.duration : 0.64,
        impactFired: false,
        onImpact: cfg.onImpact || null,
      };
      this.pushMsg(telegraphText || '', 'turnStep');
    },

    fireActionImpact: function () {
      var anim = this.actionAnim;
      if (!anim || anim.impactFired) return;
      anim.impactFired = true;
      var resTxt = anim.onImpact ? anim.onImpact() : null;
      if (resTxt) {
        if (this.msgQueue.length > 0) this.msgQueue[0].text = resTxt;
        this.logEvent(resTxt);
        if (this.autoRound) this.msgTimer = (this.PACING && this.PACING.autoMsgHold) || 1.05;
      }
    },

    execAttackAction: function (attacker, target, side, aSlot, tSlot) {
      var self = this;
      var aWInfo = this.getUnitWeaponInfo(attacker);
      var tWInfo = this.getUnitWeaponInfo(target);
      var aWDef = aWInfo.def;
      var tWDef = tWInfo.def;
      var atkRole = this.getUnitRole(attacker);
      var isRanged = !!(aWDef.ranged || (atkRole && atkRole.ranged));
      var actorPos = side === 'ally' ? this.getAllyPos(aSlot) : this.getEnemyPos(aSlot);
      if(side==='ally'&&this.autoRound&&TSG.getGeneralInt(attacker)>=70&&TSG.getGeneralInt(attacker)>attacker.str){
        const gain=Math.min(3,1+Math.floor((TSG.getGeneralInt(attacker)-70)/15));
        const delta=Math.min(gain,TSG.getMaxSP(this.getStrategist(),this.state)-this.state.sp);
        if(delta>0){
          this.state.sp+=delta;
          this.spawnFloat(actorPos.x,actorPos.y-32,'运筹  SP +'+delta,'#91ecff');
        }
      }
      var targetPos = side === 'ally' ? this.getEnemyPos(tSlot) : this.getAllyPos(tSlot);
      // 反击判定仍依原兵种规则，动作和投射物随实际武器。
      var shoot = aWInfo.type==='bow'||aWInfo.type==='fan';
      var telegraph = attacker.name+' '+TSG.attackCues[shoot?aWInfo.type:'melee']+' '+target.name+'！';

      this.startActionAnim({
        kind: shoot ? 'ranged' : 'melee',
        side: side,
        actor: attacker,
        actorPos: actorPos,
        target: target,
        targetPos: targetPos,
        fxColor: aWDef.color || '#ffe89c',
        projType: shoot ? (aWInfo.type === 'fan' ? 'orb' : 'arrow') : null,
        impactTime: shoot ? this.PACING.rangedImpact : this.PACING.meleeImpact,
        duration: shoot ? this.PACING.rangedDuration : this.PACING.meleeDuration,
        onImpact: function () {
          // 1226-Debug Item 16 · 残兵极低时普通敌兵可能直接军心溃散
          if (self.checkResidualRout(attacker, side)) {
            var rPos = self.getEnemyPos(aSlot);
            var prevR = attacker.soldiers;
            attacker.soldiers = 0;
            self.recordDamage(attacker, prevR);
            self.onEnemyKilled(attacker);
            self.spawnFloat(rPos.x, rPos.y - 28, '溃散!', '#A89F8D');
            if (TSG.Audio) TSG.Audio.playSFX('flee');
            return attacker.name + ' 仅余数兵，军心溃散逃离战场！';
          }
          // B2 · 烟幕弹致盲效果：敌军物理攻击 40% 落空（弓系命中+10%可抵消10%）
          var blindMiss = Math.max(0, 0.40 - (aWDef.accBonus || 0));
          if (side === 'enemy' && self.enemyBlindTurns > 0 && Math.random() < blindMiss) {
            var bPos = self.getAllyPos(tSlot);
            self.spawnFloat(bPos.x, bPos.y - 28, '烟幕闪避!', '#cbd5e1');
            if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
            return '浓烟弥漫！' + attacker.name + ' 攻击落空，未能击中 ' + target.name + '！';
          }

          // 赵云被动「一身是胆」(14%闪避+反击) 与佩剑特性(+5%闪避)，与强弓命中(+10%)结算
          if (side === 'enemy' && target.soldiers > 0 && attacker.id !== 'huangzhong') {
            var zhaoyunEv = target.id === 'zhaoyun' ? 0.14 : 0;
            var swordEv = tWDef.evadeBonus || 0;
            var treeEv = (TSG.getTreeBonuses ? (TSG.getTreeBonuses(self.state).evadeBonus || 0) : 0);
            var bowAcc = aWDef.accBonus || 0;
            var totalEvade = Math.max(0, zhaoyunEv + swordEv + treeEv - bowAcc);
            if (totalEvade > 0 && Math.random() < totalEvade) {
              if (target.id === 'zhaoyun') {
                var zp = self.getAllyPos(tSlot);
                var apAtt = self.getEnemyPos(aSlot);
                var cntRes = self.calcPhysDamage(target, attacker, 'ally', tSlot, aSlot);
                var cDmg = Math.max(12, Math.floor(cntRes.dmg * 0.65));
                var prevAtt = attacker.soldiers;
                attacker.soldiers = Math.max(0, attacker.soldiers - cDmg);
                self.recordDamage(attacker, prevAtt - attacker.soldiers, target);
                if (attacker.soldiers <= 0) self.onEnemyKilled(attacker);
                attacker.recoilTimer = 0.28;
                attacker.recoilDir = 1;
                self.lungeUnit = target;
                self.flashUnit = attacker;
                self.fx = { type: 'slash', x: apAtt.x, y: apAtt.y, progress: 0 };
                self.spawnFloat(zp.x, zp.y - 28, '闪避!', '#8ce8ff');
                self.spawnFloat(apAtt.x, apAtt.y - 28, '反击 -' + cDmg, '#ffd85a');
                if (TSG.Audio) TSG.Audio.playSFX('thrustSpear');
                self.showCutIn('zhaoyun', '赵云', null, null, 'shu', '#d8e8f8', { isPassive: true });
                var evTxt = '【一身是胆】赵云闪过 ' + attacker.name + ' 攻击，顺势反击造成 ' + cDmg + ' 伤害！';
                if (attacker.soldiers <= 0) evTxt += ' ' + attacker.name + ' 败退！';
                return evTxt;
              } else {
                var epSw = self.getAllyPos(tSlot);
                self.spawnFloat(epSw.x, epSw.y - 28, '闪避!', '#e2e8f0');
                if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
                return target.name + ' 挥剑格开 ' + attacker.name + ' 的攻势（闪避）！';
              }
            }
          }

          var res = self.calcPhysDamage(attacker, target, side, aSlot, tSlot);
          var actualTarget = target;
          var actualSlot = tSlot;
          var dealt = 0;
          var guardTxt = '';
          var skipNormalDmgFloat = false;
          if (side === 'ally') {
            var prevS = target.soldiers;
            target.soldiers = Math.max(0, target.soldiers - res.dmg);
            dealt = prevS - target.soldiers;
            self.recordDamage(target, dealt, attacker);
            if (res.crit) {
              self.addMorale(4, '会心一击');
              self.triggerHitstop(0.055);
            }
            if (target.soldiers <= 0) {
              self.onEnemyKilled(target);
              if (aWDef.killMorale) {
                self.addMorale(aWDef.killMorale, (aWDef.name || '大刀') + '斩敌');
              }
              if (TSG.addTemperExp) {
                var fastIds = { xiliang: 1, hubao: 1, shuijun: 1, zhaoyun: 1, machao: 1, lvbu: 1, xiahouyuan: 1, ganning: 1, sunce: 1, taishici: 1, zhangliao: 1, jiangwei: 1 };
                var tRes = TSG.addTemperExp(attacker, fastIds[target.id] ? 'swift' : 'blade', 1);
                if (tRes.leveled) {
                  var apTm = self.getAllyPos(aSlot);
                  self.spawnFloat(apTm.x, apTm.y - 44, tRes.label, '#ffd85a');
                }
              }
            }
            var eqLife = TSG.getGeneralEquipBonuses ? (TSG.getGeneralEquipBonuses(attacker).lifesteal || 0) : 0;
            if (eqLife > 0 && dealt > 0 && attacker.soldiers > 0 && attacker.soldiers < attacker.maxSoldiers) {
              var drain = Math.floor(dealt * Math.min(0.10, eqLife));
              if (drain > 0) {
                attacker.soldiers = Math.min(attacker.maxSoldiers, attacker.soldiers + drain);
                var apSelf = self.getAllyPos(aSlot);
                self.spawnFloat(apSelf.x, apSelf.y - 24, '+' + drain, '#7dffab');
              }
            }
          } else {
            var aRes = self.applyAllyDamage(target, res.dmg, { noIntercept: false });
            actualTarget = aRes.unit;
            actualSlot = front(self.state).indexOf(actualTarget);
            dealt = aRes.dmg;
            guardTxt = aRes.txt;
            skipNormalDmgFloat = !!aRes.decoyTriggered;
            if (res.crit) self.triggerHitstop(0.075);
            if (actualTarget.soldiers > 0 && TSG.addTemperExp) {
              var gRes = TSG.addTemperExp(actualTarget, 'guard', 1);
              if (gRes.leveled) {
                var dpTm = self.getAllyPos(actualSlot);
                self.spawnFloat(dpTm.x, dpTm.y - 44, gRes.label, '#8ce8ff');
              }
            }
          }

          self.lungeUnit = attacker;
          self.flashUnit = actualTarget;
          if (actualTarget) {
            actualTarget.hitFlashTimer = (self.PACING && self.PACING.hitFlashDur) || 0.16;
            actualTarget.recoilTimer = (self.PACING && self.PACING.recoilDur) || 0.36;
            actualTarget.recoilDir = side === 'ally' ? 1 : -1;
          }
          var tp = side === 'ally' ? self.getEnemyPos(actualSlot) : self.getAllyPos(actualSlot);
          self.fx = { type: aWDef.fx || 'slash', weapon:aWDef.id, dir:side==='ally'?1:-1, x: tp.x, y: tp.y, progress: 0, crit: !!res.crit };
          if (!skipNormalDmgFloat) {
            var fPrefix = res.crit ? '会心 -' : ((side === 'enemy' && actualTarget.defending) ? '格挡 -' : '-');
            var fColor = res.crit ? '#C8A252' : ((side === 'enemy' && actualTarget.defending) ? '#E6DEC8' : '#B83B2A');
            const mu=res.matchup?.code;
            const edge=mu==='adv'?'▲克制 ':mu==='dis'?'▼受制 ':'';
            self.spawnFloat(tp.x, tp.y - 28, edge + fPrefix + dealt, mu==='adv'?'#ffe38d':mu==='dis'?'#9deaff':fColor);
          }
          var treeAtk = TSG.getTreeBonuses ? TSG.getTreeBonuses(self.state) : {};
          if (res.crit && side === 'ally' && treeAtk.critSpRegen > 0) {
            var mspCr = TSG.getMaxSP(self.getStrategist(), self.state);
            self.state.sp = Math.min(mspCr, self.state.sp + treeAtk.critSpRegen);
          }
          if (side === 'ally' && self.turnNum === 1 && treeAtk.firstTurnTrueBreak && target.soldiers > 0) {
            target.armorBreak = Math.max(target.armorBreak || 0, 1);
          }
          if (res.crit) self.triggerShake(7, 0.22);
          if (TSG.Audio) {
            var wSfxMap = { spear: 'hit_spear', blade: 'hit_blade', sword: 'hit_sword', bow: 'hit_bow', fan: 'hit_fan' };
            var wTypeKey = TSG.getUnitWeaponType?.(attacker) || aWInfo?.type;
            var wSfx = wSfxMap[wTypeKey] || aWDef.sfx || (TSG.getWeaponSFX ? TSG.getWeaponSFX(attacker) : 'hit');
            TSG.Audio.playSFX(wSfx);
            TSG.Audio.weaponAccent?.(attacker.equip?.weapon || attacker.weapon,wTypeKey);
            if (res.crit) TSG.Audio.playSFX('crit');
          }
          var txt = attacker.name + ' 攻击 ' + target.name + '，造成 ' + dealt + ' 伤害！' + guardTxt;
          if (res.remnantCapped) txt += '（残兵力竭）';
          if (side === 'ally' && dealt > 0 && aWDef.hitSpRegen) {
            var mspFan = TSG.getMaxSP(self.getStrategist(), self.state);
            var spBeforeFan = self.state.sp;
            self.state.sp = Math.min(mspFan, self.state.sp + aWDef.hitSpRegen);
            var spGainFan = self.state.sp - spBeforeFan;
            if (spGainFan > 0) {
              var apFan = self.getAllyPos(aSlot);
              self.spawnFloat(apFan.x, apFan.y - 42, '+' + spGainFan + 'SP', '#c084fc');
              txt += '（回策+' + spGainFan + 'SP）';
            }
          }
          if (res.matchup && res.matchup.code === 'adv') txt += '（克制！）';
          else if (res.matchup && res.matchup.code === 'dis') txt += '（被克）';
          if (res.bypassedFront) txt += '（奇袭后军！）';
          if (res.crit) {
            var hvCrit = (TSG.VoicePool && attacker) ? TSG.VoicePool.pick(attacker.id, 'crit') : ((TSG.HERO_VOICE_LINES && attacker && TSG.HERO_VOICE_LINES[attacker.id] && TSG.HERO_VOICE_LINES[attacker.id].crit) || '');
            txt = '会心一击！' + (hvCrit ? ('「' + hvCrit + '」') : '') + txt;
          }
          if (side === 'ally' && attacker.id === 'huangzhong' && res.crit) {
            self.showCutIn('huangzhong', '黄忠', null, null, 'shu', '#58b368', { isPassive: true });
          } else if (res.machaoBoost) {
            txt += '（锦马突骑+18%）';
            self.showCutIn('machao', '马超', null, null, 'shu', '#d9d9d9', { isPassive: true });
          } else if (res.weiyanLowHp) {
            txt += '（奇袭子午+18%）';
            self.showCutIn('weiyan', '魏延', null, null, 'shu', '#2e8f48', { isPassive: true });
          }
          var triggeredArmorBreak = false;
          if (side === 'ally' && attacker.id === 'zhangfei' && target.soldiers > 0) {
            target.armorBreak = Math.max(target.armorBreak || 0, 2);
            triggeredArmorBreak = true;
            self.addMorale(3, '减防');
            if (TSG.Audio) TSG.Audio.playSFX('armorBreak');
            self.spawnFloat(tp.x, tp.y - 50, '减防2T', '#C8A252');
            txt += ' 减防 2 回合！';
          }
          if (side === 'ally' && (res.crit || triggeredArmorBreak) && target.soldiers > 0) {
            txt += self.tryWuhuFollowup(attacker, target, res.dmg);
          }
          if (side === 'ally' && attacker.id === 'guanyu' && target.soldiers <= 0 && !self.guanyuCleaveUsed) {
            var other = self.enemies.find(function (e) { return e !== target && e.soldiers > 0; });
            if (other) {
              self.guanyuCleaveUsed = true;
              var clDmg = Math.max(10, Math.floor(res.dmg * 0.45));
              var prevO = other.soldiers;
              other.soldiers = Math.max(0, other.soldiers - clDmg);
              self.recordDamage(other, prevO - other.soldiers);
              if (other.soldiers <= 0) self.onEnemyKilled(other);
              var op = self.getEnemyPos(self.enemies.indexOf(other));
              self.spawnFloat(op.x, op.y - 28, '顺斩 -' + clDmg, '#7dffab');
              self.triggerShake(6, 0.2);
              txt += ' 【武圣顺斩】顺斩 ' + other.name + ' ' + clDmg + ' 伤害！' + (other.soldiers <= 0 ? other.name + ' 败退！' : '');
              self.showCutIn('guanyu', '关羽', null, null, 'shu', '#2ea043', { isPassive: true });
            }
          }
          if (attacker.id === 'lvbu' && actualTarget.soldiers > 0 && Math.random() < 0.28) {
            var d2 = Math.max(15, Math.floor(res.dmg * 0.60));
            if (side === 'ally') {
              var prev2 = actualTarget.soldiers;
              actualTarget.soldiers = Math.max(0, actualTarget.soldiers - d2);
              self.recordDamage(actualTarget, prev2 - actualTarget.soldiers);
              if (actualTarget.soldiers <= 0) self.onEnemyKilled(actualTarget);
            } else {
              var aRes2 = self.applyAllyDamage(actualTarget, d2, { noIntercept: false });
              d2 = aRes2.dmg;
              txt += aRes2.txt;
            }
            self.spawnFloat(tp.x + 12, tp.y - 50, '连斩 -' + d2, '#ff7bff');
            self.triggerShake(6, 0.2);
            var lbq = self.getBossQuote('lvbu', 'skill', '天下无双，谁与争锋！');
            txt += ' 【无双连斩】「' + lbq + '」追加 ' + d2 + ' 伤害！';
          }
          // Task 18.6 · 强弓：概率二连轻射（连射，仅我方武器特效）
          if (side === 'ally' && aWDef.doubleChance && actualTarget.soldiers > 0 && Math.random() < aWDef.doubleChance) {
            var sd2 = Math.max(8, Math.floor(res.dmg * (aWDef.doubleMult || 0.45)));
            if (side === 'ally') {
              var prevSd = actualTarget.soldiers;
              actualTarget.soldiers = Math.max(0, actualTarget.soldiers - sd2);
              self.recordDamage(actualTarget, prevSd - actualTarget.soldiers);
              if (actualTarget.soldiers <= 0) self.onEnemyKilled(actualTarget);
            } else {
              var aResSd = self.applyAllyDamage(actualTarget, sd2, { noIntercept: false });
              sd2 = aResSd.dmg;
              txt += aResSd.txt;
            }
            var dblLabel = aWInfo.type === 'bow' ? '连射' : '二连';
            self.spawnFloat(tp.x + 10, tp.y - 48, dblLabel + ' -' + sd2, '#C8A252');
            txt += ' 【' + dblLabel + '】追加 ' + sd2 + ' 伤害！';
          }
          if(self.subBoss&&side==="enemy")txt+=TSG.Front.counter(self,attacker,actualTarget);
          // Task 18.6 · 大刀：受近战/普攻存活时概率防反（防御状态下概率提升，仅我方武器特效）
          if (side === 'enemy' && tWDef.counterChance && actualTarget.soldiers > 0 && attacker.soldiers > 0 && !isRanged) {
            var cProb = tWDef.counterChance + (actualTarget.defending ? (tWDef.counterDefBonus || 0) : 0);
            if (Math.random() < cProb) {
              var counterSide = side === 'ally' ? 'enemy' : 'ally';
              var cRes = self.calcPhysDamage(actualTarget, attacker, counterSide, actualSlot, aSlot);
              var cAmt = Math.max(10, Math.floor(cRes.dmg * (tWDef.counterMult || 0.45)));
              if (counterSide === 'ally') {
                var prevC = attacker.soldiers;
                attacker.soldiers = Math.max(0, attacker.soldiers - cAmt);
                self.recordDamage(attacker, prevC - attacker.soldiers, actualTarget);
                if (attacker.soldiers <= 0) self.onEnemyKilled(attacker);
              } else {
                var cRefE = self.applyAllyDamage(attacker, cAmt, { noIntercept: false });
                cAmt = cRefE.dmg;
              }
              var atkFPos = side === 'ally' ? self.getAllyPos(aSlot) : self.getEnemyPos(aSlot);
              self.spawnFloat(atkFPos.x, atkFPos.y - 34, '防反 -' + cAmt, '#C8A252');
              if (TSG.Audio) TSG.Audio.playSFX('hit_blade');
              txt += ' 【防反】' + actualTarget.name + ' 挥刀反击 ' + cAmt + ' 伤害！';
              if (attacker.soldiers <= 0) txt += ' ' + attacker.name + ' 败退！';
            }
          }
          if (actualTarget.soldiers <= 0) txt += ' ' + actualTarget.name + ' 败退！';
          return txt;
        },
      }, telegraph);
    },

    execDefendAction: function (unit, slot) {
      var self = this;
      var ap = this.getAllyPos(slot);
      this.startActionAnim({
        kind: 'defend',
        side: 'ally',
        actor: unit,
        actorPos: ap,
        target: unit,
        targetPos: ap,
        fxColor: '#ffd85a',
        impactTime: this.PACING.defendImpact,
        duration: this.PACING.defendDuration,
        onImpact: function () {
          unit.defending = true;
          var treeDef = TSG.getTreeBonuses ? TSG.getTreeBonuses(self.state) : {};
          var msp = TSG.getMaxSP(self.getStrategist(), self.state);
          var spGainAmt = 4 + (treeDef.defendEnhance ? 3 : 0) + (self.hasSynergy('yijun_xiongshi') ? 2 : 0);
          var before = self.state.sp;
          self.state.sp = Math.min(msp, self.state.sp + spGainAmt);
          var gain = self.state.sp - before;
          self.spawnFloat(ap.x, ap.y - 28, '防御' + (gain > 0 ? ' +' + gain + 'SP' : ''), '#E6DEC8');
          if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
          self.fx = { type: 'guard', x: ap.x, y: ap.y, progress: 0 };
          return unit.name + ' 严阵防御（本回合受击 -' + (treeDef.defendEnhance ? '60%' : '45%') + (gain > 0 ? '，恢复 ' + gain + ' SP' : '') + (self.hasSynergy('yijun_xiongshi') ? '·雄师+2' : '') + '）！';
        },
      }, unit.name + ' 举盾列阵，严阵以待！');
    },

    getSkillCost: function (skill) {
      var form = this.getEffectiveFormation();
      var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      var st = this.getStrategist();
      var eqSt = (st && TSG.getGeneralEquipBonuses) ? TSG.getGeneralEquipBonuses(st) : { spSave: 0 };
      var bModsCost = (TSG.Buffs && TSG.Buffs.getModifiers) ? TSG.Buffs.getModifiers(this.state) : { spDiscount: 0, spCostMult: 1 };
      var disc = 1 - Math.min(0.40, (tree.spDiscount || 0) + (eqSt.spSave || 0) + (bModsCost.spDiscount || 0));
      var cost = skill.sp * (form.spMod || 1) * disc;
      // 诸葛亮被动：卧龙奇策（任军师时计策消耗 -20%，最低 1）
      if (st && st.id === 'zhugeliang') cost *= 0.80;
      if (st && st.id === 'tianchou' && skill.fx === 'water') cost -= 2;
      cost *= (bModsCost.spCostMult || 1);
      return Math.max(1, Math.round(cost));
    },

    execSkillAction: function (skill, targetIdx, actorOverride) {
      var st = offensive(skill) && actorOverride || this.getStrategist();
      // P2-11: 军师混乱时不可调度非物理计策
      if (skill.type !== 'phys_skill' && skill.type !== 'phys_all' && st && st.confused > 0) {
        this.pushMsg(st.name + ' 陷入混乱，无法调度计策！', 'turnStep');
        return;
      }
      var cost = this.getSkillCost(skill);
      if (this.state.sp < cost) {
        this.pushMsg('策略点不足！', 'turnStep');
        return;
      }
      this.state.sp -= cost;
      var self = this;
      var fxColMap = { fire: '#ff8a24', water: '#38bdf8', rock: '#C8A252', heal: '#5A8F7B', mind: '#c084fc', dark: '#c084fc', shield: '#ffd85a', slash: '#ffd85a' };
      var actorSlotSk = st ? front(this.state).indexOf(st) : 0;
      var actorPosSk = this.getAllyPos(Math.max(0, actorSlotSk));
      var targetPosSk = { x: TSG.CONFIG.WIDTH - 240, y: lineCenter };
      var isAllyTargetSk = (skill.type === 'heal' || skill.type === 'rally' || skill.type === 'shield');
      if (skill.target === 'enemy_one' && this.enemies[targetIdx] && this.enemies[targetIdx].soldiers > 0) {
        targetPosSk = this.getEnemyPos(targetIdx);
      } else if (skill.target === 'ally_one' && front(this.state)[targetIdx]) {
        targetPosSk = this.getAllyPos(targetIdx);
      } else if (isAllyTargetSk) {
        targetPosSk = { x: 240, y: lineCenter };
      }

      this.startActionAnim({
        kind: 'skill',
        side: 'ally',
        actor: st || this.aliveAllies()[0],
        actorPos: actorPosSk,
        target: skill.target === 'enemy_one' ? (this.enemies[targetIdx] || null) : (skill.target === 'ally_one' ? (front(this.state)[targetIdx] || null) : null),
        targetPos: targetPosSk,
        fxColor: fxColMap[skill.fx] || '#8ce8ff',
        impactTime: this.PACING.skillImpact,
        duration: this.PACING.skillDuration,
        onImpact: function () {
          // 在结算前记录受击位置，保留本次被击倒的目标，排除此前已退场者。
          var targets = skill.target === 'enemy_all'
            ? self.aliveEnemies().map(en => self.getEnemyPos(self.enemies.indexOf(en)))
            : skill.target === 'ally_all'
              ? self.aliveAllies().map(al => self.getAllyPos(front(self.state).indexOf(al))) : null;
          var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(self.state) : {};
          var ach = {};
          var intel = st ? TSG.getGeneralInt(st) : 60;
          if (actorOverride && st && actorOverride !== st) {
            intel = Math.round(intel * 0.85 + TSG.getGeneralInt(actorOverride) * 0.15);
          }
          var mDefScale = self.enemyDefMult && self.enemyDefMult > 1 ? (1 / self.enemyDefMult) : 1;
          var bModsMag = (TSG.Buffs && TSG.Buffs.getModifiers) ? TSG.Buffs.getModifiers(self.state) : { magicMult: 1 };
          var lvMagicScale = (skill.type === 'attack') ? (1 + Math.max(0, (st ? st.lv : 1) - 10) * 0.018) : 1;
          var mult = (0.34 + intel / 85) * potency(skill) * lvMagicScale * (1 + (tree.magicPct || 0) + (ach.magicPct || 0)) * (bModsMag.magicMult || 1) * mDefScale;
          var trn = self.terrain || { fireMod: 1, waterMod: 1, rockMod: 1, confuseBonus: 0 };
          var wObj = self.getWeatherObj();
          var efM = (self.enemyFormations && self.enemyFormations[self.enemyFormation]) || { mRes: 0 };
          var hasWeatherOrTerrainBonus = false;
          if (skill.type === 'attack') {
            if (skill.fx === 'fire') mult *= (trn.fireMod || 1) * (wObj.fireMod || 1);
            else if (skill.fx === 'water') mult *= (trn.waterMod || 1) * (wObj.waterMod || 1);
            else if (skill.fx === 'rock') mult *= (trn.rockMod || 1);
            var stTraitSk = (st && TSG.getStrategistTrait) ? TSG.getStrategistTrait(st) : null;
            if (stTraitSk && stTraitSk.id === 'firemaster' && skill.fx === 'fire') mult *= 1.18;
            hasWeatherOrTerrainBonus = (skill.fx === 'fire' && ((trn.fireMod || 1) > 1 || (wObj.fireMod || 1) > 1)) ||
              (skill.fx === 'water' && ((trn.waterMod || 1) > 1 || (wObj.waterMod || 1) > 1)) ||
              (skill.fx === 'rock' && (trn.rockMod || 1) > 1);
            if (stTraitSk && stTraitSk.id === 'wolong' && hasWeatherOrTerrainBonus) mult *= 1.10;
            var stW = st ? self.getUnitWeaponInfo(st).def : null;
            if (stW && stW.skillBonus) mult *= (1 + stW.skillBonus);
            if (st && self.getUnitRow(st, 'ally') === 'back') mult *= 1.10;
            if (st && st.id === 'zhugeliang' && (skill.fx === 'fire' || skill.fx === 'water' || skill.fx === 'rock')) {
              mult *= 1.12;
              self.showCutIn('zhugeliang', '诸葛亮', null, null, 'shu', '#eef4ff', { isPassive: true });
            }
            mult *= (1 - (efM.mRes || 0));
          }
          if (st && TSG.addTemperExp) {
            var mResT = TSG.addTemperExp(st, 'mind', 1);
            if (mResT.leveled) {
              var spPos = self.getAllyPos(front(self.state).indexOf(st));
              self.spawnFloat(spPos.x, spPos.y - 44, mResT.label, '#8ce8ff');
            }
          }
          if (TSG.Audio) {
            TSG.Audio.playSFX('hit_fan');
            if (skill.type === 'weather') {
              TSG.Audio.playSFX('magic');
            } else {
              var sfxMap = { fire: 'fireCast', water: 'waterCast', rock: 'rockCast', heal: 'heal', mind: 'mind', dark: 'dark', shield: 'guardBlock', slash: 'armorBreak' };
              TSG.Audio.playSFX(sfxMap[skill.fx] || 'magic');
            }
          }

          if (skill.type === 'weather') {
            var order = TSG.WEATHER_ORDER || ['clear', 'wind', 'rain', 'fog'];
            var wi = order.indexOf(self.weather);
            self.weather = order[(wi + 1) % order.length];
            var nw = self.getWeatherObj();
            self.fx = { type: 'wind', x: TSG.CONFIG.WIDTH / 2, y: 200, progress: 0 };
            self.spawnFloat(TSG.CONFIG.WIDTH / 2, 160, '天气·' + nw.name, nw.color || '#9ce6ff');
            return (st ? st.name : '军师') + ' 施展「' + skill.name + '」！天象骤变，战场转为【' + nw.name + '】——' + nw.desc + '！';
          } else if (skill.type === 'phys_skill') {
            var vanguard = actorOverride || self.aliveAllies()[0];
            var pe = self.enemies[targetIdx];
            if (!pe || pe.soldiers <= 0) pe = self.aliveEnemies()[0];
            if (!pe || !vanguard) return '敌军已尽数败退！';
            var pes = self.enemies.indexOf(pe);
            var atk = TSG.getGeneralAtk(vanguard) * (1 + (tree.atkPct || 0));
            var def = TSG.getGeneralDef(pe) * (1 - Math.min(0.85, (skill.armorPierce || 0) + (tree.armorPierce || 0)));
            var pd = Math.max(60, Math.floor((atk * skill.power * 1.70 - def * 0.9) * (0.65 + Math.sqrt(Math.max(1, vanguard.soldiers)) / 36)));
            var oldP = pe.soldiers;
            pe.soldiers = Math.max(0, pe.soldiers - pd);
            self.recordDamage(pe, oldP - pe.soldiers, vanguard);
            if (pe.soldiers <= 0) self.onEnemyKilled(pe);
            else {
              if (skill.id === 'pojia' || skill.breakTurns) pe.armorBreak = Math.max(pe.armorBreak || 0, skill.breakTurns || 2);
              if (self.hasSynergy('wolong_chuan')) pe.mDefBreak = 2;
            }
            var synP = self.triggerWolongFengchu(skill);
            var pep = self.getEnemyPos(pes);
            self.flashUnit = pe;
            pe.recoilTimer = 0.28; pe.recoilDir = 1;
            self.fx = { type: 'slash', x: pep.x, y: pep.y, progress: 0 };
            self.spawnFloat(pep.x, pep.y - 28, '减防 -' + pd, '#C8A252');
            self.triggerShake(6, 0.2);
            return vanguard.name + ' 施展「' + skill.name + '」，重创 ' + pe.name + ' ' + pd + ' 兵力！' + synP + (pe.soldiers <= 0 ? ' ' + pe.name + ' 败退！' : '');
          } else if (skill.type === 'phys_all') {
            var leader = actorOverride || self.aliveAllies()[0];
            var lAtk = TSG.getGeneralAtk(leader) * (1 + (tree.atkPct || 0));
            var pTotal = 0;
            self.triggerShake(7, 0.26);
            self.aliveEnemies().forEach(function (en) {
              var d = Math.max(45, Math.floor((lAtk * skill.power * 1.18 - TSG.getGeneralDef(en) * 0.9) * (0.6 + Math.sqrt(Math.max(1, leader.soldiers)) / 36)));
              var old = en.soldiers;
              en.soldiers = Math.max(0, en.soldiers - d);
              self.recordDamage(en, old - en.soldiers, leader);
              if (en.soldiers <= 0) self.onEnemyKilled(en);
              else if (self.hasSynergy('wolong_chuan')) en.mDefBreak = 2;
              en.recoilTimer = 0.24; en.recoilDir = 1;
              pTotal += d;
              var p = self.getEnemyPos(self.enemies.indexOf(en));
              self.spawnFloat(p.x, p.y - 26, '-' + d, '#ffd85a');
            });
            var synPa = self.triggerWolongFengchu(skill);
            self.fx = { type: 'slash', targets, progress: 0 };
            return leader.name + ' 施展「' + skill.name + '」，敌军全员共损兵 ' + pTotal + '！' + synPa;
          } else if (skill.type === 'rally') {
            var rBase = skill.healPctBase || 0.24;
            var rMax = skill.healPctMax || 0.35;
            var rDrought = (self.subBoss && self.subBoss.battleRule === 'drought') ? 0.65 : 1;
            var rRatio = Math.min(rMax, rBase + Math.max(0, intel - 60) * 0.0015) * rDrought;
            self.aliveAllies().forEach(function (al) {
              var rHeal = Math.max(1, Math.floor(al.maxSoldiers * rRatio));
              al.soldiers = Math.min(al.maxSoldiers, al.soldiers + rHeal);
              al.confused = 0;
              var p3 = self.getAllyPos(front(self.state).indexOf(al));
              self.spawnFloat(p3.x, p3.y - 26, '+' + rHeal, '#5A8F7B');
            });
            self.fx = { type: 'heal', targets, progress: 0 };
            return '「' + skill.name + '」！全军解除混乱并恢复 ' + Math.round(rRatio * 100) + '% 兵力！';
          } else if (skill.type === 'attack') {
            var bossExtra = '';
            if (skill.target === 'enemy_one') {
              var e = self.enemies[targetIdx];
              if (!e || e.soldiers <= 0) e = self.aliveEnemies()[0];
              var es = self.enemies.indexOf(e);
              if (Math.random() >= planChance(st,e)) return e.name+' 识破了「'+skill.name+'」！';
              var dmg = Math.floor(skill.power * mult * (0.9 + Math.random() * 0.2));
              if (self.getUnitRow(e, 'enemy') === 'mid') dmg = Math.floor(dmg * 0.95);
              if (e.mDefBreak > 0) dmg = Math.floor(dmg * 1.15);
              // 敌军属性弱点 / 抗性结算（鼓励玩家运用火/水/落石计策）
              var elemMult = 1.0;
              var eTraits = TSG.getEnemyTraits ? TSG.getEnemyTraits(e) : [];
              for (var eti = 0; eti < eTraits.length; eti++) {
                var etd = eTraits[eti];
                if (skill.fx === 'fire' && etd.fireTaken) elemMult *= etd.fireTaken;
                else if (skill.fx === 'water' && etd.waterTaken) elemMult *= etd.waterTaken;
                else if (skill.fx === 'rock' && etd.rockTaken) elemMult *= etd.rockTaken;
              }
              var isWeakHit = elemMult > 1.01;
              if (isWeakHit && tree.weaknessBonus) elemMult *= (1 + tree.weaknessBonus);
              if (elemMult !== 1.0) dmg = Math.floor(dmg * elemMult);
              if (isWeakHit) {
                bossExtra += ' 【弱点克制!】';
                self.addMorale(3, '弱点克制');
              }
              // 技能树 t3「连环焚舟」：元素计策几率返还 SP
              if ((skill.fx === 'fire' || skill.fx === 'water' || skill.fx === 'rock') && tree.elemSpRefundChance > 0 && Math.random() < tree.elemSpRefundChance) {
                var refAmt = tree.elemSpRefundAmt || 3;
                var mspRf = TSG.getMaxSP(self.getStrategist(), self.state);
                self.state.sp = Math.min(mspRf, self.state.sp + refAmt);
                bossExtra += ' [回' + refAmt + 'SP]';
              }
              if (st && st.id === 'jiangwei' && (self.getTroopOf(e) === 'str' || self.getTroopOf(e) === 'nav' || (e.maxSoldiers > 0 && e.soldiers / e.maxSoldiers < 0.5))) {
                dmg = Math.floor(dmg * 1.15);
                if (e.maxSoldiers > 0 && e.soldiers / e.maxSoldiers < 0.5) e.mDefBreak = Math.max(e.mDefBreak || 0, 1);
                bossExtra += '（幼麟洞察+15%）';
                self.showCutIn('jiangwei', '姜维', null, null, 'shu', '#45b868', { isPassive: true });
              }
              var ep = self.getEnemyPos(es);
              if (e.id === 'simayan' && self.turnNum % 2 === 1) {
                dmg = Math.floor(dmg * 0.75);
                bossExtra += '（柔玺减伤25%）';
              }
              if (e.id === 'simayi' && Math.random() < 0.28) {
                dmg = Math.floor(dmg * 0.5);
                self.state.sp = Math.max(0, self.state.sp - 4);
                self.spawnFloat(ep.x, ep.y - 50, '识破! -4SP', '#c8a0ff');
                bossExtra += ' 【识破】伤害减半并损4SP！';
              }
              if (e.id === 'zhouyu' && skill.fx === 'fire') {
                dmg = Math.floor(dmg * 0.65);
                var stTraitFm = (st && TSG.getStrategistTrait) ? TSG.getStrategistTrait(st) : null;
                var vgd = self.aliveAllies()[0];
                if (stTraitFm && stTraitFm.id === 'firemaster') {
                  bossExtra += ' 【火帅】免疫反灼！';
                } else if (vgd) {
                  var zRef = self.applyAllyDamage(vgd, 100, { noIntercept: false });
                  var vp = self.getAllyPos(front(self.state).indexOf(zRef.unit));
                  if (!zRef.decoyTriggered) self.spawnFloat(vp.x, vp.y - 26, '灼烧 -' + zRef.dmg, '#B83B2A');
                  bossExtra += ' 【灼烧】火伤-35%并反灼 ' + vgd.name + ' ' + zRef.dmg + ' 兵力！' + zRef.txt;
                }
              }
              var prev = e.soldiers;
              if((self.isPrologueBattle||self.state.chapterIdx===0&&!self.isBranch))dmg=Math.min(dmg,Math.max(1,Math.floor(e.maxSoldiers*.55)));
              e.soldiers = Math.max(0, e.soldiers - dmg);
              self.recordDamage(e, prev - e.soldiers, st);
              if (e.soldiers <= 0) self.onEnemyKilled(e);
              else {
                if (self.hasSynergy('wolong_chuan') || (tree.weatherBreak && hasWeatherOrTerrainBonus)) {
                  e.mDefBreak = Math.max(e.mDefBreak || 0, 2);
                  bossExtra += ' [减防2T]';
                }
              }
              bossExtra += self.triggerWolongFengchu(skill);
              self.flashUnit = e;
              e.recoilTimer = 0.28; e.recoilDir = 1;
              self.fx = { type: skill.fx, x: ep.x, y: ep.y, progress: 0 };
              self.spawnFloat(ep.x, ep.y - 28, (isWeakHit ? '弱点 -' : '-') + dmg, isWeakHit ? '#ffd85a' : '#8ce8ff');
              if (st && st.id === 'pangtong' && Math.random() < 0.35) {
                var adj = null;
                if (es - 1 >= 0 && self.enemies[es - 1].soldiers > 0) adj = self.enemies[es - 1];
                else if (es + 1 < self.enemies.length && self.enemies[es + 1].soldiers > 0) adj = self.enemies[es + 1];
                else adj = self.enemies.find(function (other) { return other !== e && other.soldiers > 0; });
                if (adj && Math.random()<planChance(st,adj)) {
                  var spDmg = Math.max(10, Math.floor(dmg * 0.40));
                  var oldAdj = adj.soldiers;
                  adj.soldiers = Math.max(0, adj.soldiers - spDmg);
                  self.recordDamage(adj, oldAdj - adj.soldiers, st);
                  if (adj.soldiers <= 0) self.onEnemyKilled(adj);
                  var adjp = self.getEnemyPos(self.enemies.indexOf(adj));
                  self.spawnFloat(adjp.x, adjp.y - 28, '连环 -' + spDmg, '#ff9c7a');
                  bossExtra += ' 【连环奇谋】溅射 ' + adj.name + ' ' + spDmg + ' 伤害！' + (adj.soldiers <= 0 ? adj.name + ' 败退！' : '');
                  self.showCutIn('pangtong', '庞统', null, null, 'shu', '#f5b82e', { isPassive: true });
                }
              }
              var m = (st ? st.name : '军师') + ' 施展「' + skill.name + '」，' + e.name + ' 损兵 ' + dmg + '！' + bossExtra;
              if (e.soldiers <= 0) m += ' ' + e.name + ' 败退！';
              return m;
            } else {
              var total = 0;
              targets=[];
              var anyWeakHit = false;
              var refundDoneAll = false;
              self.triggerShake(6, 0.26);
              self.aliveEnemies().forEach(function (en) {
                if (Math.random() >= planChance(st,en)) {
                  const pos=self.getEnemyPos(self.enemies.indexOf(en));
                  self.spawnFloat(pos.x,pos.y-28,'识破','#ffd85a');
                  return;
                }
                targets.push(self.getEnemyPos(self.enemies.indexOf(en)));
                var d = Math.floor(skill.power * mult * (0.85 + Math.random() * 0.25));
                if (self.getUnitRow(en, 'enemy') === 'mid') d = Math.floor(d * 0.95);
                if (en.mDefBreak > 0) d = Math.floor(d * 1.15);
                var enElemMult = 1.0;
                var enTraits = TSG.getEnemyTraits ? TSG.getEnemyTraits(en) : [];
                for (var enti = 0; enti < enTraits.length; enti++) {
                  var entd = enTraits[enti];
                  if (skill.fx === 'fire' && entd.fireTaken) enElemMult *= entd.fireTaken;
                  else if (skill.fx === 'water' && entd.waterTaken) enElemMult *= entd.waterTaken;
                  else if (skill.fx === 'rock' && entd.rockTaken) enElemMult *= entd.rockTaken;
                }
                var enWeak = enElemMult > 1.01;
                if (enWeak) anyWeakHit = true;
                if (enWeak && tree.weaknessBonus) enElemMult *= (1 + tree.weaknessBonus);
                if (enElemMult !== 1.0) d = Math.floor(d * enElemMult);
                if (st && st.id === 'jiangwei' && (self.getTroopOf(en) === 'str' || self.getTroopOf(en) === 'nav' || (en.maxSoldiers > 0 && en.soldiers / en.maxSoldiers < 0.5))) {
                  d = Math.floor(d * 1.15);
                  if (en.maxSoldiers > 0 && en.soldiers / en.maxSoldiers < 0.5) en.mDefBreak = Math.max(en.mDefBreak || 0, 1);
                  self.showCutIn('jiangwei', '姜维', null, null, 'shu', '#45b868', { isPassive: true });
                }
                var p = self.getEnemyPos(self.enemies.indexOf(en));
                if (en.id === 'simayan' && self.turnNum % 2 === 1) {
                  d = Math.floor(d * 0.75);
                  bossExtra += ' [司马炎·柔玺-25%]';
                }
                if (en.id === 'simayi' && Math.random() < 0.28) {
                  d = Math.floor(d * 0.5);
                  self.state.sp = Math.max(0, self.state.sp - 4);
                  self.spawnFloat(p.x, p.y - 50, '识破! -4SP', '#c8a0ff');
                  bossExtra += ' 【识破】损4SP！';
                }
                if (en.id === 'zhouyu' && skill.fx === 'fire') {
                  d = Math.floor(d * 0.65);
                  var stTraitFm2 = (st && TSG.getStrategistTrait) ? TSG.getStrategistTrait(st) : null;
                  var vgd2 = self.aliveAllies()[0];
                  if (stTraitFm2 && stTraitFm2.id === 'firemaster') {
                    bossExtra += ' 【火帅】免疫反灼！';
                  } else if (vgd2) {
                    var zBurnAmt = Math.max(40, Math.floor((vgd2.maxSoldiers || 400) * 0.08));
                    var zRef2 = self.applyAllyDamage(vgd2, zBurnAmt, { noIntercept: false });
                    var vp2 = self.getAllyPos(front(self.state).indexOf(zRef2.unit));
                    if (!zRef2.decoyTriggered) self.spawnFloat(vp2.x, vp2.y - 26, '灼烧 -' + zRef2.dmg, '#B83B2A');
                    bossExtra += ' 【灼烧】反灼' + zRef2.dmg + '！' + zRef2.txt;
                  }
                }
                if (self.state && self.state.chapterIdx === 0 && en.maxSoldiers) {
                  d = Math.min(d, Math.floor(en.maxSoldiers * 0.55));
                }
                var old = en.soldiers;
                en.soldiers = Math.max(0, en.soldiers - d);
                self.recordDamage(en, old - en.soldiers, st);
                if (en.soldiers <= 0) self.onEnemyKilled(en);
                else {
                  if (self.hasSynergy('wolong_chuan') || (tree.weatherBreak && hasWeatherOrTerrainBonus)) {
                    en.mDefBreak = Math.max(en.mDefBreak || 0, 2);
                  }
                  if (skill.breakTurns) {
                    var brkT = skill.breakTurns + (st && st.id === 'huangyueying' ? 1 : 0);
                    en.armorBreak = Math.max(en.armorBreak || 0, brkT);
                    bossExtra += ' [破甲' + brkT + 'T]';
                  }
                }
                en.recoilTimer = 0.24; en.recoilDir = 1;
                total += d;
                self.spawnFloat(p.x, p.y - 26, (enWeak ? '弱点 -' : '-') + d, enWeak ? '#ffd85a' : '#8ce8ff');
              });
              if(!targets.length)return '敌军识破了「'+skill.name+'」！';
              if (anyWeakHit) {
                bossExtra += ' 【弱点克制!】';
                self.addMorale(3, '弱点克制');
              }
              if (!refundDoneAll && (skill.fx === 'fire' || skill.fx === 'water' || skill.fx === 'rock') && tree.elemSpRefundChance > 0 && Math.random() < tree.elemSpRefundChance) {
                refundDoneAll = true;
                var refAmtAll = tree.elemSpRefundAmt || 3;
                var mspRfAll = TSG.getMaxSP(self.getStrategist(), self.state);
                self.state.sp = Math.min(mspRfAll, self.state.sp + refAmtAll);
                bossExtra += ' [回' + refAmtAll + 'SP]';
              }
              bossExtra += self.triggerWolongFengchu(skill);
              self.fx = { type: skill.fx, timber: /木/.test(skill.name), targets, progress: 0 };
              return (st ? st.name : '军师') + ' 施展「' + skill.name + '」，敌军共损兵 ' + total + '！' + bossExtra;
            }
          } else if (skill.type === 'heal') {
            if (skill.target === 'ally_one') {
              var a = front(self.state)[targetIdx];
              if (!a || a.soldiers <= 0) {
                return '【' + (a ? a.name : '目标') + '】已阵亡，「' + skill.name + '」无法生效！';
              }
              var hBase = skill.healPctBase || 0.25;
              var hMax = Math.min(skill.id === 'chixin' ? 0.40 : 0.75, skill.healPctMax || 0.38);
              var hRatio = (self.subBoss?.battleRule==="drought"?0.65:1)*Math.min(hMax, hBase + Math.max(0, intel - 50) * 0.002 + (tree.magicPct || 0) * 0.15);
              var heal = Math.max(1, Math.floor(a.maxSoldiers * hRatio));
              a.soldiers = Math.min(a.maxSoldiers, a.soldiers + heal);
              var ap = self.getAllyPos(front(self.state).indexOf(a));
              self.fx = { type: 'heal', x: ap.x, y: ap.y, progress: 0 };
              self.spawnFloat(ap.x, ap.y - 28, '+' + heal, '#5A8F7B');
              return '「' + skill.name + '」为 ' + a.name + ' 恢复了 ' + heal + ' 兵力（' + Math.round(hRatio * 100) + '%）！';
            } else {
              var haBase = skill.healPctBase || 0.35;
              var haMax = Math.min(0.45, skill.healPctMax || 0.45);
              var haRatio = (self.subBoss?.battleRule==="drought"?0.65:1)*Math.min(haMax, haBase + Math.max(0, intel - 60) * 0.0015 + (tree.magicPct || 0) * 0.12);
              self.aliveAllies().forEach(function (al) {
                var each = Math.max(1, Math.floor(al.maxSoldiers * haRatio));
                al.soldiers = Math.min(al.maxSoldiers, al.soldiers + each);
                var p2 = self.getAllyPos(front(self.state).indexOf(al));
                self.spawnFloat(p2.x, p2.y - 26, '+' + each, '#5A8F7B');
              });
              self.fx = { type: 'heal', targets, progress: 0 };
              return '「' + skill.name + '」使全军恢复了 ' + Math.round(haRatio * 100) + '% 兵力！';
            }
          } else if (skill.type === 'confuse') {
            var ce = self.enemies[targetIdx];
            if (!ce || ce.soldiers <= 0) ce = self.aliveEnemies()[0];
            if (!ce) return '敌军已尽数败退！';
            var cep = self.getEnemyPos(self.enemies.indexOf(ce));
            var chance = 0.35 + (intel - TSG.getGeneralInt(ce)) * 0.011 + (tree.confuseBonus || 0) + ((self.terrain && self.terrain.confuseBonus) || 0) + (wObj.confuseBonus || 0);
            self.fx = { type: 'mind', x: cep.x, y: cep.y, progress: 0 };
            if (Math.random() < Math.max(0.04, Math.min(0.68, chance))) {
              ce.confused = self.isSiege ? 1 : 2;
              self.spawnFloat(cep.x, cep.y - 28, '混乱!', '#ffd85a');
              return '「疑心计」奏效！' + ce.name + ' 陷入混乱！';
            } else {
              self.spawnFloat(cep.x, cep.y - 28, '识破', '#b8c4e0');
              return '「疑心计」被 ' + ce.name + ' 看破了！';
            }
          } else if (skill.type === 'shield') {
            self.shieldTurns = Math.max(self.shieldTurns, skill.power);
            self.fx = { type: 'shield', targets, progress: 0 };
            return '「免击计」展开！2回合内我方受到伤害大减！';
          } else if (skill.type === 'assassinate') {
            var ae = self.enemies[targetIdx];
            if (!ae || ae.soldiers <= 0) ae = self.aliveEnemies()[0];
            if (!ae) return '敌军已尽数败退！';
            var aep = self.getEnemyPos(self.enemies.indexOf(ae));
            self.fx = { type: 'dark', x: aep.x, y: aep.y, progress: 0 };
            if (Math.random() >= planChance(st,ae)) return ae.name+' 识破了暗袭！';
            if (Math.random() < 0.22 && !self.isSiege) {
              self.recordDamage(ae, ae.soldiers, st);
              ae.soldiers = 0;
              self.onEnemyKilled(ae);
              self.spawnFloat(aep.x, aep.y - 28, '秒杀!', '#ff6b6b');
              return '「暗杀计」奇袭成功！' + ae.name + ' 当场溃败！';
            } else {
              var admg = Math.floor(ae.maxSoldiers * 0.16 + intel * 2);
              var oldA = ae.soldiers;
              ae.soldiers = Math.max(0, ae.soldiers - admg);
              self.recordDamage(ae, oldA - ae.soldiers, st);
              if (ae.soldiers <= 0) self.onEnemyKilled(ae);
              ae.recoilTimer = 0.28; ae.recoilDir = 1;
              self.spawnFloat(aep.x, aep.y - 28, '-' + admg, '#d88cff');
              return '「暗杀计」重创 ' + ae.name + '，损兵 ' + admg + '！';
            }
          }
          return null;
        },
      }, (st ? st.name : '军师') + ' 凝神施展「' + skill.name + '」！');
    },

    getTerrainSkillHint: function (skill) {
      if (TSG.BattleCalc && TSG.BattleCalc.getTerrainSkillHint) {
        return TSG.BattleCalc.getTerrainSkillHint(this.terrain, this.getWeatherObj());
      }
      var trn = this.terrain;
      return trn ? ('[' + trn.name + ']') : '';
    },

    estimateSkillRange: function (skill) {
      if (!skill) return '';
      var st = offensive(skill) && this.isManualMode() && this.currentOrderUnit() || this.getStrategist();
      var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      var ach = {};
      var intel = st ? TSG.getGeneralInt(st) : 60;
      // 章节阶梯双防同样作用于我方计策伤害（SPEC_05 2.6）
      var efMRes = (this.enemyFormations && this.enemyFormations[this.enemyFormation] && this.enemyFormations[this.enemyFormation].mRes) || 0;
      var mDefScale = this.enemyDefMult && this.enemyDefMult > 1 ? (1 / this.enemyDefMult) : 1;
      var bModsMag = (TSG.Buffs && TSG.Buffs.getModifiers) ? TSG.Buffs.getModifiers(this.state) : { magicMult: 1 };
      var lvMagicEst = (skill.type === 'attack') ? (1 + Math.max(0, (st ? st.lv : 1) - 10) * 0.018) : 1;
      var mult = (0.34 + intel / 85) * potency(skill) * lvMagicEst * (1 + (tree.magicPct || 0) + (ach.magicPct || 0)) * (bModsMag.magicMult || 1) * mDefScale;
      var trn = this.terrain || { fireMod: 1, waterMod: 1, rockMod: 1, confuseBonus: 0 };
      var wObj = this.getWeatherObj();
      var efM = (this.enemyFormations && this.enemyFormations[this.enemyFormation]) || { mRes: 0 };
      if (skill.type === 'weather') {
        var order = TSG.WEATHER_ORDER || ['clear', 'wind', 'rain', 'fog'];
        var nextId = order[(order.indexOf(this.weather) + 1) % order.length];
        var nextW = (TSG.WEATHERS && TSG.WEATHERS[nextId]) || wObj;
        return '切换至: 【' + nextW.name + '】' + nextW.desc;
      } else if (skill.type === 'attack') {
        if (skill.fx === 'fire') mult *= (trn.fireMod || 1) * (wObj.fireMod || 1);
        else if (skill.fx === 'water') mult *= (trn.waterMod || 1) * (wObj.waterMod || 1);
        else if (skill.fx === 'rock') mult *= (trn.rockMod || 1);
        var stTraitSk = (st && TSG.getStrategistTrait) ? TSG.getStrategistTrait(st) : null;
        if (stTraitSk && stTraitSk.id === 'firemaster' && skill.fx === 'fire') mult *= 1.18;
        var hasWeatherOrTerrainBonus = (skill.fx === 'fire' && ((trn.fireMod || 1) > 1 || (wObj.fireMod || 1) > 1)) ||
          (skill.fx === 'water' && ((trn.waterMod || 1) > 1 || (wObj.waterMod || 1) > 1)) ||
          (skill.fx === 'rock' && (trn.rockMod || 1) > 1);
        if (stTraitSk && stTraitSk.id === 'wolong' && hasWeatherOrTerrainBonus) mult *= 1.10;
        var stWEst = st ? this.getUnitWeaponInfo(st).def : null;
        if (stWEst && stWEst.skillBonus) mult *= (1 + stWEst.skillBonus);
        if (st && this.getUnitRow(st, 'ally') === 'back') mult *= 1.10;
        if (st && st.id === 'zhugeliang' && (skill.fx === 'fire' || skill.fx === 'water' || skill.fx === 'rock')) mult *= 1.12;
        mult *= (1 - (efM.mRes || 0));
        var isOne = skill.target === 'enemy_one';
        var lo = Math.floor(skill.power * mult * (isOne ? 0.9 : 0.85));
        var hi = Math.floor(skill.power * mult * 1.1);
        return '预估: ~' + lo + '-' + hi + (isOne ? '' : ' (群)');
      } else if (skill.type === 'heal') {
        var droughtHealMod = (this.subBoss && this.subBoss.battleRule === 'drought') ? 0.65 : 1;
        if (skill.target === 'ally_one') {
          var hhBase = skill.healPctBase || 0.25;
          var hhMax = Math.min(skill.id === 'chixin' ? 0.40 : 0.75, skill.healPctMax || 0.38);
          var hhPct = Math.round(Math.min(hhMax, hhBase + Math.max(0, intel - 50) * 0.002 + (tree.magicPct || 0) * 0.15) * droughtHealMod * 100);
          return '预估恢复: ' + hhPct + '% 最大兵力' + (droughtHealMod < 1 ? ' (干旱)' : '');
        } else {
          var hhaBase = skill.healPctBase || 0.35;
          var hhaMax = Math.min(0.45, skill.healPctMax || 0.45);
          var hhaPct = Math.round(Math.min(hhaMax, hhaBase + Math.max(0, intel - 60) * 0.0015 + (tree.magicPct || 0) * 0.12) * droughtHealMod * 100);
          return '预估恢复: ' + hhaPct + '% 最大兵力 (群' + (droughtHealMod < 1 ? '·干旱' : '') + ')';
        }
      } else if (skill.type === 'rally') {
        var rDroughtEst = (this.subBoss && this.subBoss.battleRule === 'drought') ? 0.65 : 1;
        var rrPct = Math.round(Math.min(skill.healPctMax || 0.35, (skill.healPctBase || 0.24) + Math.max(0, intel - 60) * 0.0015) * rDroughtEst * 100);
        return '预估恢复: ' + rrPct + '% 最大兵力 (群·解混乱' + (rDroughtEst < 1 ? '·干旱' : '') + ')';
      } else if (skill.type === 'phys_skill' || skill.type === 'phys_all') {
        var lead = this.getActiveUnitForMenu();
        var en = this.aliveEnemies()[0];
        if (lead && en) {
          var atk = TSG.getGeneralAtk(lead) * (1 + (tree.atkPct || 0));
          var pierce = skill.type === 'phys_skill' ? Math.min(0.85, (skill.armorPierce || 0) + (tree.armorPierce || 0)) : 0;
          var def = TSG.getGeneralDef(en) * (1 - pierce);
          var k = skill.type === 'phys_skill' ? 1.70 : 1.18;
          var sf = (skill.type === 'phys_skill' ? 0.65 : 0.6) + Math.sqrt(Math.max(1, lead.soldiers)) / 36;
          var minD = skill.type === 'phys_skill' ? 60 : 45;
          var est = Math.max(minD, Math.floor((atk * skill.power * k - def * 0.9) * sf));
          return '预估: ~' + est + (skill.type === 'phys_all' ? ' (群)' : '');
        }
      } else if (skill.type === 'confuse') {
        var enC = this.phase==='targetEnemy'?this.enemies[this.targetIdx]:this.aliveEnemies()[0];
        var cRate = enC ? (0.35 + (intel - TSG.getGeneralInt(enC)) * 0.011 + (tree.confuseBonus || 0) + (trn.confuseBonus || 0) + (wObj.confuseBonus || 0)) : 0.35;
        return '预估命中: ~' + Math.round(Math.max(0.04, Math.min(0.68, cRate)) * 100) + '%';
      } else if (skill.type === 'assassinate') {
        var enA = this.aliveEnemies()[0];
        if (enA) {
          var aDmg = Math.floor(enA.maxSoldiers * 0.16 + intel * 2);
          return '预估: ~' + aDmg + (this.isSiege ? '' : ' (命中后22%秒杀)');
        }
      } else if (skill.type === 'shield') {
        return '预估: 免击护盾 ' + (skill.power || 2) + ' 回合';
      }
      return '';
    },

    queueRound: function (playerChoice) {
      var queue = [];
      var firstAlly = this.aliveAllies()[0];
      if (playerChoice.type === 'skill' && firstAlly) {
        if(offensive(playerChoice.skill))firstAlly=this.getStrategist()||firstAlly;
        queue.push({ side: 'ally', unit: firstAlly, kind: 'skill', skill: playerChoice.skill, targetIdx: playerChoice.targetIdx });
        front(this.state).forEach(function (g) {
          if (g !== firstAlly && g.soldiers > 0) queue.push({ side: 'ally', unit: g, kind: 'attack', targetIdx: -1 });
        });
      } else if (playerChoice.type === 'item' && firstAlly) {
        queue.push({ side: 'ally', unit: firstAlly, kind: 'item', itemId: playerChoice.itemId, targetIdx: playerChoice.targetIdx });
        front(this.state).forEach(function (g) {
          if (g !== firstAlly && g.soldiers > 0) queue.push({ side: 'ally', unit: g, kind: 'attack', targetIdx: -1 });
        });
      } else if (playerChoice.type === 'singleAttack' && firstAlly) {
        queue.push({ side: 'ally', unit: firstAlly, kind: 'attack', targetIdx: playerChoice.targetIdx });
        front(this.state).forEach(function (g) {
          if (g !== firstAlly && g.soldiers > 0) queue.push({ side: 'ally', unit: g, kind: 'attack', targetIdx: -1 });
        });
      } else {
        front(this.state).forEach(function (g) {
          if (g.soldiers > 0) queue.push({ side: 'ally', unit: g, kind: 'attack', targetIdx: -1 });
        });
      }
      // Task 18.6 · 我方行动按速度+佩剑先手加成排序（防御优先，同速按队伍顺序稳定排序）
      var selfQ = this;
      queue = queue.map(function (item, idx) {
        var wi = selfQ.getUnitWeaponInfo(item.unit);
        var init = (TSG.getGeneralSpd ? TSG.getGeneralSpd(item.unit) : item.unit.spd) + ((wi.def && wi.def.initBonus) || 0);
        return { item: item, idx: idx, init: init, isDef: item.kind === 'defend' ? 1 : 0 };
      }).sort(function (a, b) {
        if (b.isDef !== a.isDef) return b.isDef - a.isDef;
        if (b.init !== a.init) return b.init - a.init;
        return a.idx - b.idx;
      }).map(function (x) { return x.item; });
      this.enemies.forEach(function (e) {
        if (e.soldiers > 0) queue.push({ side: 'enemy', unit: e, kind: 'attack', targetIdx: -1 });
      });
      this.roundQueue = queue;
      this.stepTurn();
    },

    pushManualOrder: function (order) {
      var alive = this.aliveAllies();
      if (alive.length === 0) { this.handleDefeat(); return; }
      this.manualOrders[this.orderIdx] = order;
      if (TSG.Camp && !this.autoRound) { TSG.Camp.placed();return; }
      this.orderIdx++;
      if (this.orderIdx >= alive.length) {
        this.launchManualRound();
      } else {
        this.cmdIdx = 0;
        this.phase = 'command';
      }
    },

    undoManualOrder: function () {
      if (this.orderIdx > 0) {
        this.orderIdx--;
        if(TSG.Camp){
          while(this.orderIdx>0&&!this.manualOrders[this.orderIdx])this.orderIdx--;
          this.manualOrders[this.orderIdx]=null;
        }else this.manualOrders.splice(this.orderIdx, 1);
        this.cmdIdx = 0;
        this.phase = 'command';
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cancel');
        return true;
      }
      return false;
    },

    fillAllOutManualOrders: function () {
      var alive = this.aliveAllies();
      for (var i = this.orderIdx; i < alive.length; i++) {
        this.manualOrders[i] = { side: 'ally', unit: alive[i], kind: 'attack', targetIdx: -1 };
      }
      this.orderIdx = alive.length;
      this.autoRound = true;
      this.launchManualRound();
    },

    sortOrders: function (orders) {
      var self=this;
      return orders.map(function(item,index){
        var wi=self.getUnitWeaponInfo(item.unit);
        var speed=(TSG.getGeneralSpd?TSG.getGeneralSpd(item.unit):item.unit.spd)+((wi.def&&wi.def.initBonus)||0);
        return {item:item,index:index,speed:speed,guard:Number(item.kind==='defend')};
      }).sort(function(a,b){return b.guard-a.guard||b.speed-a.speed||a.index-b.index;}).map(function(x){return x.item;});
    },

    launchManualRound: function () {
      var queue = [];
      this.lastRoundOrders = (this.manualOrders || []).filter(function (o) { return !!o; }).map(function (o) {
        return Object.assign({}, o);
      });
      (this.manualOrders || []).forEach(function (o) {
        if (o && o.unit && o.unit.soldiers > 0 && !queue.some(function (q) { return q.unit === o.unit; })) {
          queue.push(o);
        }
      });
      front(this.state).forEach(function (g) {
        if (g.soldiers > 0 && !queue.some(function (q) { return q.unit === g; })) {
          queue.push({ side: 'ally', unit: g, kind: 'attack', targetIdx: -1 });
        }
      });
      queue = this.sortOrders(queue);
      this.enemies.forEach(function (e) {
        if (e.soldiers > 0) queue.push({ side: 'enemy', unit: e, kind: 'attack', targetIdx: -1 });
      });
      this.manualOrders = [];
      this.orderIdx = 0;
      this.roundQueue = queue;
      this.stepTurn();
    },

    // 普通难度中后段避免连续单体指令锁死同一名武将，保留明确预告的点名。
    pressureTarget:function(){
      const all=this.aliveAllies();
      const spread=this.isSiege&&this.difficulty.id==='normal'&&['qishan','xuchang','jianye'].includes(this.townId);
      const choices=spread&&all.length>1?all.filter(g=>g!==this.lastPressure):all;
      const unit=choices[Math.floor(Math.random()*choices.length)];
      this.lastPressure=unit;
      return unit;
    },
    execEnemySkill: function (caster) {
      var self = this;
      var cPos = this.getEnemyPos(Math.max(0, this.enemies.indexOf(caster)));
      var intel = TSG.getGeneralInt(caster);
      var tree = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      var skillDiffAtk = (this.balanceTuning && this.balanceTuning.enemyAtk) ? this.balanceTuning.enemyAtk : ((this.difficulty && this.difficulty.enemyAtk) ? this.difficulty.enemyAtk : 1);
      if (this.townId === 'xinye' && this.turnNum <= 2 && this.difficulty.id === 'normal') skillDiffAtk *= 0.88;
      if(this.townId==='jianye'&&this.turnNum<=3&&this.difficulty.id==='normal')skillDiffAtk*=0.88;
      var mult = (0.55 + intel / 115) * skillDiffAtk;
      var injured = this.aliveEnemies().filter(function (e) { return e.soldiers / e.maxSoldiers < 0.55; });
      const siegeNormal=this.isSiege&&this.difficulty.id==='normal';
      const finalStand=siegeNormal&&this.townId==='jianye'&&(this.turnNum>=12||countAlive(this.enemies)<=2);
      const recovery=Math.max(1, finalStand?4:(siegeNormal&&['changan','chibi'].includes(this.townId)?2:1));
      if (caster.id !== 'jiaxu' && injured.length > 0 && this.turnNum-this.lastEnemyHealTurn>=recovery && Math.random() < (finalStand?0.23:0.45)) {
        this.lastEnemyHealTurn=this.turnNum;
        var tgt = injured[0];
        var tp = this.getEnemyPos(this.enemies.indexOf(tgt));
        this.startActionAnim({
          kind: 'skill',
          side: 'enemy',
          actor: caster,
          actorPos: cPos,
          target: tgt,
          targetPos: tp,
          fxColor: '#7dffab',
          projType: null,
          impactTime: this.PACING.skillImpact,
          duration: this.PACING.skillDuration,
          onImpact: function () {
            var heal = Math.min(tgt.maxSoldiers-tgt.soldiers,Math.floor((finalStand?175:240) * mult));
            tgt.soldiers = Math.min(tgt.maxSoldiers, tgt.soldiers + heal);
            self.fx = { type: 'heal', x: tp.x, y: tp.y, progress: 0 };
            self.spawnFloat(tp.x, tp.y - 28, '+' + heal, '#7dffab');
            if (TSG.Audio) TSG.Audio.playSFX('heal');
            return '敌将 ' + caster.name + ' 施展「赤心计」，为 ' + tgt.name + ' 恢复 ' + heal + ' 兵力！';
          },
        }, '敌将 ' + caster.name + ' 掐诀催动计策！');
        return true;
      }
      var roll = Math.random();
      var aoeReady = !caster._lastAoeTurn || (this.turnNum - caster._lastAoeTurn >= 2);
      if (caster.id !== 'jiaxu' && aoeReady && roll < 0.28 && caster.lv >= 5) {
        caster._lastAoeTurn = this.turnNum;
        this.startActionAnim({
          kind: 'skill',
          side: 'enemy',
          actor: caster,
          actorPos: cPos,
          target: null,
          targetPos: { x: 240, y: lineCenter },
          fxColor: '#C8A252',
          impactTime: this.PACING.skillImpact,
          duration: this.PACING.skillDuration,
          onImpact: function () {
            var tot = 0;
            var rockTargets = new Map();
            self.triggerShake(6, 0.22);
            self.aliveAllies().forEach(function (al) {
              if(Math.random() >= planChance(caster,al)) return;
              var eqAl = TSG.getGeneralEquipBonuses ? TSG.getGeneralEquipBonuses(al) : { magicResist: 0 };
              var rkAl = TSG.getRankMeta ? TSG.getRankMeta(al) : { magicResist: 0 };
              var alResMult = 1 - Math.min(0.45, (tree.magicResist || 0) + (eqAl.magicResist || 0) + (rkAl.magicResist || 0));
              var mTakenR = (TSG.Buffs && TSG.Buffs.getModifiers) ? (TSG.Buffs.getModifiers(self.state).allyMagicTakenMult || 1) : 1;
              var stTraitR = (self.getStrategist && TSG.getStrategistTrait) ? TSG.getStrategistTrait(self.getStrategist()) : null;
              if (stTraitR && stTraitR.id === 'zhonghu') mTakenR *= 0.88;
              var d = Math.floor((140 + caster.lv * 16) * self.openingAttackScale() * mult * alResMult * mTakenR * (0.85 + Math.random() * 0.25));
              if (al.id === 'jiangwei') d = Math.floor(d * 0.85);
              if (self.getUnitRow(al, 'ally') === 'mid') d = Math.floor(d * 0.95);
              if (self.shieldTurns > 0) d = Math.floor(d * 0.55);
              if (al.defending) d = Math.floor(d * 0.55);
              if((self.isPrologueBattle||self.state.chapterIdx===0&&!self.isBranch))d=Math.min(d,Math.max(1,Math.floor(al.maxSoldiers*.26)));
              var aResR = self.applyAllyDamage(al, d, { noIntercept: false });
              aResR.unit.recoilTimer = 0.24; aResR.unit.recoilDir = -1;
              tot += aResR.dmg;
              var ap = self.getAllyPos(front(self.state).indexOf(aResR.unit));
              rockTargets.set(aResR.unit, ap);
              if (!aResR.decoyTriggered) self.spawnFloat(ap.x, ap.y - 26, '-' + aResR.dmg, '#ff9c7a');
            });
            self.fx = { type: 'rock', targets: Array.from(rockTargets.values()), progress: 0 };
            if (TSG.Audio) TSG.Audio.playSFX('rockCast');
            return '敌将 ' + caster.name + ' 施展「落石计」！我军共损兵 ' + tot + '！';
          },
        }, '敌将 ' + caster.name + ' 掐诀催动计策！');
        return true;
      } else if (roll < 0.48) {
        var al = this.pressureTarget();
        var ap2 = this.getAllyPos(front(this.state).indexOf(al));
        this.startActionAnim({
          kind: 'skill',
          side: 'enemy',
          actor: caster,
          actorPos: cPos,
          target: al,
          targetPos: ap2,
          fxColor: '#c084fc',
          impactTime: this.PACING.skillImpact,
          duration: this.PACING.skillDuration,
          onImpact: function () {
            var eqConf = TSG.getGeneralEquipBonuses ? (TSG.getGeneralEquipBonuses(al).antiConfuse || 0) : 0;
            var wObjE = self.getWeatherObj();
            var mLowC = (TSG.MORALE && TSG.MORALE.LOW) || 25;
            var moraleConf = self.morale <= mLowC ? 0.10 : 0;
            var chance = Math.max(0.10, Math.min(0.85, 0.32 + (intel - al.int) * 0.011 + (wObjE.confuseBonus || 0) + moraleConf) - eqConf);
            self.fx = { type: 'mind', x: ap2.x, y: ap2.y, progress: 0 };
            if (TSG.Audio) TSG.Audio.playSFX('mind');
            if (Math.random() < Math.max(0.10, chance)) {
              al.confused = 1;
              self.addMorale(-6, al.name + '陷入混乱');
              self.spawnFloat(ap2.x, ap2.y - 28, '混乱!', '#ffd85a');
              return '敌将 ' + caster.name + ' 施展「疑心计」，' + al.name + ' 陷入混乱！';
            } else {
              self.spawnFloat(ap2.x, ap2.y - 28, '识破', '#b8c4e0');
              return '敌将 ' + caster.name + ' 施展「疑心计」，但被我军识破！';
            }
          },
        }, '敌将 ' + caster.name + ' 掐诀催动计策！');
        return true;
      } else {
        var al2 = this.pressureTarget();
        var isFire = Math.random() < 0.5;
        var ap3Init = this.getAllyPos(front(this.state).indexOf(al2));
        this.startActionAnim({
          kind: 'skill',
          side: 'enemy',
          actor: caster,
          actorPos: cPos,
          target: al2,
          targetPos: ap3Init,
          fxColor: isFire ? '#ff8a24' : '#38bdf8',
          impactTime: this.PACING.skillImpact,
          duration: this.PACING.skillDuration,
          onImpact: function () {
            if(Math.random() >= planChance(caster,al2)) return al2.name+' 识破了敌计！';
            var eqAl2 = TSG.getGeneralEquipBonuses ? TSG.getGeneralEquipBonuses(al2) : { magicResist: 0 };
            var rkAl2 = TSG.getRankMeta ? TSG.getRankMeta(al2) : { magicResist: 0 };
            var al2ResMult = 1 - Math.min(0.45, (tree.magicResist || 0) + (eqAl2.magicResist || 0) + (rkAl2.magicResist || 0));
            var wObjF = self.getWeatherObj();
            var wModF = isFire ? (wObjF.fireMod || 1) : (wObjF.waterMod || 1);
            var mTakenS = (TSG.Buffs && TSG.Buffs.getModifiers) ? (TSG.Buffs.getModifiers(self.state).allyMagicTakenMult || 1) : 1;
            var stTraitS = (self.getStrategist && TSG.getStrategistTrait) ? TSG.getStrategistTrait(self.getStrategist()) : null;
            if (stTraitS && stTraitS.id === 'zhonghu') mTakenS *= 0.88;
            var dmg = Math.floor((190 + caster.lv * 22) * self.openingAttackScale() * mult * wModF * al2ResMult * mTakenS * (0.88 + Math.random() * 0.24));
            if (al2.id === 'jiangwei') dmg = Math.floor(dmg * 0.85);
            if (self.getUnitRow(al2, 'ally') === 'mid') dmg = Math.floor(dmg * 0.95);
            if (self.shieldTurns > 0) dmg = Math.floor(dmg * 0.55);
            if (al2.defending) dmg = Math.floor(dmg * 0.55);
            if((self.isPrologueBattle||self.state.chapterIdx===0&&!self.isBranch))dmg=Math.min(dmg,Math.max(1,Math.floor(al2.maxSoldiers*.34)));
            var aResS = self.applyAllyDamage(al2, dmg, { noIntercept: false });
            aResS.unit.recoilTimer = 0.28; aResS.unit.recoilDir = -1;
            var ap3 = self.getAllyPos(front(self.state).indexOf(aResS.unit));
            self.fx = { type: isFire ? 'fire' : 'water', x: ap3.x, y: ap3.y, progress: 0 };
            if (!aResS.decoyTriggered) self.spawnFloat(ap3.x, ap3.y - 28, '-' + aResS.dmg, '#ff8c7a');
            if (TSG.Audio) TSG.Audio.playSFX(isFire ? 'fireCast' : 'waterCast');
            return '敌将 ' + caster.name + ' 施展「' + (isFire ? '火计' : '水计') + '」，' + al2.name + ' 损兵 ' + aResS.dmg + '！' + aResS.txt;
          },
        }, '敌将 ' + caster.name + ' 掐诀催动计策！');
        return true;
      }
    },

    stepTurn: function () {
      if (!this.firstCasualty) {
        var fallen = front(this.state).find(function (u) { return u.soldiers <= 0; });
        if (fallen) this.firstCasualty = { name:fallen.name, turn:this.turnNum };
      }
      this.lungeUnit = null;
      this.flashUnit = null;
      if(this.subBoss&&TSG.Front.phase(this))return;
      // 首轮即使被计策或追击击倒，张角仍须等乡民破阵后方能败退。
      if (this.zhangjiaoAura && !this.peopleAidActive) {
        const leader = this.enemies.find(e=>e.id==='zhangjiao');
        if (leader && leader.soldiers<=0) {
          leader.soldiers=1;
          this.roundQueue=[];
          this.turnNum=2;
          this.checkBattleEvents();
          return;
        }
      }
      if(this.isPrologueBattle&&!this.peopleAidActive&&countAlive(this.enemies)===0){
        this.enemies[0].soldiers=1;this.roundQueue=[];
      }
      if (countAlive(this.enemies) === 0) { this.handleVictory(); return; }
      if (countAlive(front(this.state)) === 0) { this.handleDefeat(); return; }
      // 敌方主将半血变阵（每场攻城触发 1 次）
      if (this.isSiege && this.enemies.length >= TSG.FORMATION_MIN_PARTY && !this.phaseShifted && this.enemies[0] && this.enemies[0].soldiers > 0 &&
          this.enemies[0].soldiers / this.enemies[0].maxSoldiers <= 0.5) {
        this.phaseShifted = true;
        TSG.EventStage?.midBattleCue(this);
        this.addMorale(-5, '敌将变阵');
        if (TSG.Audio?._hdCurrent) TSG.Audio.playSFX('ui_seal');
        else TSG.Audio?.setTempoScale?.(1.08);
        this.syncAudioIntensity();
        var boss = this.enemies[0];
        var aggro = { lvbu: 1, huaxiong: 1, yanliang: 1, xiahoudun: 1, zhangliao: 1, simazhao: 1 };
        var tact = { zhangjiao: 1, zhugeliang: 1, simayi: 1, simayan: 1, zhouyu: 1, dengai: 1 };
        if(TSG.Journey&&!this.isBranch)TSG.Journey.book(this.state).bosses[boss.id]='兵力降至一半时，'+
          (aggro[boss.id]?'转锋矢，增攻减防':tact[boss.id]?'列严整阵，恢复兵力':'列方圆阵，防御提升');
        if (aggro[boss.id]) {
          this.enemyFormation = 'fengshi';
          this.triggerShake(6, 0.22);
          var teleExtra = '';
          if (boss.id === 'lvbu') {
            var teleTarget = this.aliveAllies()[0];
            this.bossTelegraphTargetId = teleTarget ? teleTarget.id : null;
            if (teleTarget) teleExtra = ' 已锁定目标：' + teleTarget.name + '（防御可减伤）！';
          }
          this.showCutIn(boss.id, boss.name, '锋矢突击·变阵', null, boss.faction, boss.color, { allowQuote: true });
          this.pushMsg('【敌军变阵】' + boss.name + ' 改列「锋矢突击」！增攻、减防！' + teleExtra, 'turnStep');
          return;
        } else if (tact[boss.id]) {
          var wasYanzheng = (this.enemyFormation === 'yanzheng');
          this.enemyFormation = 'yanzheng';
          var rec = Math.floor(boss.maxSoldiers * 0.08);
          boss.soldiers = Math.min(boss.maxSoldiers, boss.soldiers + rec);
          var bp = this.getEnemyPos(0);
          this.spawnFloat(bp.x, bp.y - 28, '+' + rec, '#5A8F7B');
          this.showCutIn(boss.id, boss.name, '严整阵·重整', null, boss.faction, boss.color, { allowQuote: true });
          if (wasYanzheng) {
            this.pushMsg('【敌军重整】' + boss.name + ' 稳固「严整阵」并重整兵力 +' + rec + '！', 'turnStep');
          } else {
            this.pushMsg('【敌军变阵】' + boss.name + ' 改列「严整阵」！防御提升并重整兵力 +' + rec + '！', 'turnStep');
          }
          return;
        } else {
          this.enemyFormation = 'fangyuan';
          this.showCutIn(boss.id, boss.name, '方圆阵·死守', null, boss.faction, boss.color, { allowQuote: true });
          this.pushMsg('【敌军变阵】' + boss.name + ' 改列「方圆阵」！防御提升！', 'turnStep');
          return;
        }
      }
      if (this.roundQueue.length === 0) {
        var guarded = this.thunderDue() ? front(this.state).filter(function (al) { return al && al.defending; }) : null;
        this.turnNum++;
        if (this.shieldTurns > 0) this.shieldTurns--;
        if (this.enemyBlindTurns > 0) this.enemyBlindTurns--;
        if (TSG.Buffs && TSG.Buffs.trigger) {
          TSG.Buffs.trigger('onTurnStart', { state: this.state, battle: this });
        }
        // 新回合重置防御状态、关羽顺斩/五虎挟击次数，并递减破甲/策破回合
        this.guanyuCleaveUsed = false;
        this.wuhuFollowupUsed = false;
        this.manualOrders = [];
        this.orderIdx = 0;
        this.cmdIdx = 0;
        front(this.state).forEach(function (al) {
          al.defending = false;
          if (al.armorBreak > 0) al.armorBreak--;
        });
      this.enemies.forEach(function (en) {
          if (en.armorBreak > 0) en.armorBreak--;
          if (en.mDefBreak > 0) en.mDefBreak--;
          if (en.ironStance > 0) en.ironStance--;
        });
        var treeEnd = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
        var turnSpBonus = (treeEnd.turnSpRegen || 0) + (this.hasSynergy('shu_si_xiang') ? 2 : 0);
        if (turnSpBonus > 0) {
          var mspTurn = TSG.getMaxSP(this.getStrategist(), this.state);
          this.state.sp = Math.min(mspTurn, this.state.sp + turnSpBonus);
        }
        var sRef = this;
        this.aliveAllies().forEach(function (al) {
          if (treeEnd.autoCleanseChance > 0 && al.confused > 0 && Math.random() < treeEnd.autoCleanseChance) {
            al.confused = 0;
          }
          var eqRegen = TSG.getGeneralEquipBonuses ? (TSG.getGeneralEquipBonuses(al).regenPct || 0) : 0;
          var totalRegen = (treeEnd.regenPct || 0) + eqRegen;
          var p = sRef.getAllyPos(front(sRef.state).indexOf(al));
          if (totalRegen > 0) {
            var h = Math.max(10, Math.floor(al.maxSoldiers * totalRegen));
            al.soldiers = Math.min(al.maxSoldiers, al.soldiers + h);
            sRef.spawnFloat(p.x, p.y - 24, '+' + h, '#5A8F7B');
          }
        });
        this.phase = 'command';
        if (this.isPrologueBattle && !this.peopleAidActive && this.turnNum === 2) {
          // 郡兵击溃前阵，败退只发生在序章的临时队伍。
          for(const man of front(this.state)) man.soldiers=0;
          this.prologueRetreat();
          return;
        }
        if(this.isPrologueBattle && this.peopleAidActive){
          this.villagerStrike();
          if(!this.aliveEnemies().length){this.handleVictory();return;}
          this.pushMsg('乡亲们从田埂两侧抄来，官军乱了阵脚！','command');
          return;
        }
        if(this.subBoss && TSG.Front.advance(this))return;
        this.applyStartOfTurnPassives(false);
        this.checkBattleEvents();
        this.checkBossTurnEffects(guarded);
        return;
      }
      var act = this.roundQueue.shift();
      if (act.unit.soldiers <= 0) { this.stepTurn(); return; }
      if (act.unit.confused > 0) {
        act.unit.confused--;
        this.pushMsg(act.unit.name + ' 处于混乱状态，无法行动！', 'turnStep');
        return;
      }
      if (act.side === 'ally') {
        if (act.kind === 'skill') this.execSkillAction(act.skill, act.targetIdx, act.unit);
        else if (act.kind === 'item') this.execItemAction(act.itemId, act.targetIdx);
        else if (act.kind === 'defend') this.execDefendAction(act.unit, front(this.state).indexOf(act.unit));
        else {
          var target = this.enemies[act.targetIdx];
          if (!target || !(target.soldiers > 0)) {
            var living = this.aliveEnemies();
            if (!living.length) { this.handleVictory(); return; }
            target = living[Math.floor(Math.random() * living.length)];
          }
          this.execAttackAction(act.unit, target, 'ally', front(this.state).indexOf(act.unit), this.enemies.indexOf(target));
        }
      } else {
        // 固守型敌军：偶数回合有几率开启铁壁固守（物防上升，鼓励使用计策/破甲）
        var aiTraits = TSG.getEnemyTraits ? TSG.getEnemyTraits(act.unit) : [];
        var canFort = aiTraits.some(function (tr) { return tr.canFortify; });
        if (canFort && !(act.unit.ironStance > 0) && this.turnNum % 2 === 0 && Math.random() < 0.25) {
          act.unit.ironStance = 2;
          var fpPos = this.getEnemyPos(this.enemies.indexOf(act.unit));
          this.spawnFloat(fpPos.x, fpPos.y - 30, '物防↑ 固守', '#eab308');
          if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
          this.pushMsg(act.unit.name + ' 结起【铁壁固守】，物理防御大幅提升！宜用计策或破甲应对！', 'turnStep');
          return;
        }
        // 敌方军师/Boss 战术 AI（约 32% 概率施放计策）
        var isSmart = act.unit.int >= 65 || (this.isSiege && this.enemies.indexOf(act.unit) === 0 && act.unit.int >= 50);
        if (isSmart && Math.random() < 0.32 && this.execEnemySkill(act.unit)) {
          return;
        }
        var allyTarget = null;
        if (act.unit.id === 'lvbu' && this.bossTelegraphTargetId) {
          allyTarget = this.aliveAllies().find(function (u) { return u.id === this.bossTelegraphTargetId; }, this) || null;
          this.bossTelegraphTargetId = null;
        }
        if (!allyTarget && this.isSiege && this.townId === 'xuchang' &&
            this.difficulty.id === 'epic' && this.turnNum % 3 === 0) {
          allyTarget = this.getStrategist();
          if (allyTarget && allyTarget.soldiers <= 0) allyTarget = null;
        }
        if (!allyTarget) {
          allyTarget = this.pressureTarget();
        }
        this.execAttackAction(act.unit, allyTarget, 'enemy', this.enemies.indexOf(act.unit), front(this.state).indexOf(allyTarget));
      }
    },

    execItemAction: function (itemId, targetIdx) {
      var self = this;
      var item = TSG.ITEMS[itemId];
      if (!item || !this.state.items[itemId] || this.state.items[itemId] <= 0) {
        this.pushMsg('军囊已空，无此物可用！', 'turnStep');
        return;
      }
      this.state.items[itemId]--;
      var tPos = (item.effect === 'heal' || item.effect === 'revive' || item.effect === 'decoy')
        ? this.getAllyPos(Math.max(0, targetIdx || 0))
        : (item.effect === 'armorBreak' ? this.getEnemyPos(Math.max(0, targetIdx || 0)) : { x: 240, y: lineCenter });
      this.startActionAnim({
        kind: 'item',
        side: 'ally',
        actor: this.aliveAllies()[0] || front(this.state)[0],
        actorPos: tPos,
        target: null,
        targetPos: tPos,
        fxColor: item.effect === 'armorBreak' ? '#C8A252' : '#7dffab',
        impactTime: this.PACING.itemImpact,
        duration: this.PACING.itemDuration,
        onImpact: function () {
          if (item.effect === 'heal') {
            var a = front(self.state)[targetIdx];
            if (!a || a.soldiers <= 0) {
              self.state.items[itemId] = (self.state.items[itemId] || 0) + 1;
              return (a ? a.name : '目标') + ' 已阵亡，「' + item.name + '」无法生效（仅招魂丹可复苏阵亡武将）！';
            }
            var itemMultH = 1 + (TSG.getTreeBonuses ? (TSG.getTreeBonuses(self.state).itemPotency || 0) : 0);
            var hAmt = Math.min(a.maxSoldiers-a.soldiers,Math.floor(item.power * itemMultH));
            a.soldiers = Math.min(a.maxSoldiers, a.soldiers + hAmt);
            var ap = self.getAllyPos(front(self.state).indexOf(a));
            self.fx = { type: 'heal', x: ap.x, y: ap.y, progress: 0 };
            self.spawnFloat(ap.x, ap.y - 28, '+' + hAmt, '#7dffab');
            if (TSG.Audio) TSG.Audio.playSFX('heal');
            return '使用「' + item.name + '」，' + a.name + ' 恢复了 ' + hAmt + ' 兵力！';
          } else if (item.effect === 'revive') {
            var dead = front(self.state)[targetIdx];
            if (!dead || dead.soldiers > 0) dead = front(self.state).find(function (g) { return g.soldiers <= 0; });
            if (!dead || dead.soldiers > 0) {
              self.state.items[itemId] = (self.state.items[itemId] || 0) + 1;
              return '我军无人阵亡，无需使用招魂丹！';
            }
            var revMult = 1 + (TSG.getTreeBonuses ? (TSG.getTreeBonuses(self.state).itemPotency || 0) : 0);
            var rec = Math.floor(dead.maxSoldiers * item.power * revMult);
            dead.soldiers = Math.max(rec, Math.min(dead.maxSoldiers, dead.soldiers + rec));
            self.deed='招魂丹救回'+dead.name;
            var rp = self.getAllyPos(front(self.state).indexOf(dead));
            self.fx = { type: 'heal', x: rp.x, y: rp.y, progress: 0 };
            self.spawnFloat(rp.x, rp.y - 28, '复苏 +' + rec, '#ffd85a');
            if (TSG.Audio) TSG.Audio.playSFX('heal');
            return '使用「' + item.name + '」，' + dead.name + ' 重返战场！';
          } else if (item.effect === 'sp') {
            var spMultIt = 1 + (TSG.getTreeBonuses ? (TSG.getTreeBonuses(self.state).itemPotency || 0) : 0);
            var spGainIt = Math.floor(item.power * spMultIt);
            var maxSp = TSG.getMaxSP(self.getStrategist(), self.state);
            self.state.sp = Math.min(maxSp, self.state.sp + spGainIt);
            if (TSG.Audio) TSG.Audio.playSFX('heal');
            return '使用「' + item.name + '」，策略点恢复 ' + spGainIt + '！';
          } else if (item.effect === 'recruit') {
            self.state.items[itemId] = (self.state.items[itemId] || 0) + 1;
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            return '战阵之中不可临阵招降；剧情完结后的非核心敌将可于大地图野外战捕获！';
          } else if (item.effect === 'smoke') {
            self.weather = 'fog';
            self.enemyBlindTurns = Math.max(self.enemyBlindTurns || 0, item.power || 2);
            self.fx = { type: 'mind', x: TSG.CONFIG.WIDTH / 2, y: 210, progress: 0 };
            self.spawnFloat(TSG.CONFIG.WIDTH / 2, 160, '大雾·敌盲' + (item.power || 2) + 'T', '#cbd5e1');
            if (TSG.Audio) TSG.Audio.playSFX('magic');
            return '掷出「烟幕弹」！战场升起大雾，敌军命中率降低 ' + (item.power || 2) + ' 回合！';
          } else if (item.effect === 'armorBreak') {
            var aeT = self.enemies[targetIdx];
            if (!aeT || aeT.soldiers <= 0) aeT = self.aliveEnemies()[0];
            if (aeT) {
              var brkTurns = item.power || 3;
              aeT.armorBreak = Math.max(aeT.armorBreak || 0, brkTurns);
              var aePos = self.getEnemyPos(self.enemies.indexOf(aeT));
              self.fx = { type: 'slash', x: aePos.x, y: aePos.y, progress: 0 };
              self.spawnFloat(aePos.x, aePos.y - 36, '减防' + brkTurns + 'T', '#C8A252');
              self.addMorale(3, '减防');
              if (TSG.Audio) TSG.Audio.playSFX('armorBreak');
              return '射出「破甲矢」！' + aeT.name + ' 减防 ' + brkTurns + ' 回合！';
            }
          } else if (item.effect === 'shiftWeather') {
            var nextWId = self.weather === 'fog' ? 'clear' : (self.weather === 'wind' ? 'rain' : 'wind');
            self.weather = nextWId;
            var nwItem = self.getWeatherObj();
            self.fx = { type: 'mind', x: TSG.CONFIG.WIDTH / 2, y: 195, progress: 0 };
            self.spawnFloat(TSG.CONFIG.WIDTH / 2, 155, '天气·' + nwItem.name, nwItem.color || '#9ce6ff');
            if (TSG.Audio) TSG.Audio.playSFX('magic');
            return '祭出「止风符」！战局天气扭转为【' + nwItem.name + '】——' + nwItem.desc + '！';
          } else if (item.effect === 'decoy') {
            var da = front(self.state)[targetIdx];
            if (!da || da.soldiers <= 0) {
              self.state.items[itemId] = (self.state.items[itemId] || 0) + 1;
              return (da ? da.name : '目标') + ' 已阵亡，无法使用替身木人！';
            }
            da.decoy = true;
            var dPos = self.getAllyPos(front(self.state).indexOf(da));
            self.fx = { type: 'shield', x: dPos.x, y: dPos.y, progress: 0 };
            self.spawnFloat(dPos.x, dPos.y - 34, '替身护符', '#7dffab');
            if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
            return '「替身木人」护持 ' + da.name + '！可抵挡 1 次致命伤并回复至 40% 兵力！';
          } else if (item.effect === 'shieldAll') {
            var shT = item.power || 2;
            self.shieldTurns = Math.max(self.shieldTurns || 0, shT);
            self.fx = { type: 'formation', x: 240, y: lineCenter, progress: 0, label: '八阵护军' };
            self.spawnFloat(240, lineCenter - 36, '全军护盾 ' + shT + 'T', '#D8B36A');
            if (TSG.Audio) TSG.Audio.playSFX('guardBlock');
            return '祭出「' + item.name + '」！全军结阵固守，减伤护盾持续 ' + shT + ' 回合！';
          } else if (item.effect === 'moraleHeal') {
            var mhMult = 1 + (TSG.getTreeBonuses ? (TSG.getTreeBonuses(self.state).itemPotency || 0) : 0);
            var mhAmt = Math.floor((item.power || 550) * mhMult);
            var totalRec = 0;
            self.aliveAllies().forEach(function (al) {
              var gain = Math.min(al.maxSoldiers - al.soldiers, mhAmt);
              al.soldiers += gain;
              totalRec += gain;
              var apM = self.getAllyPos(front(self.state).indexOf(al));
              if (gain > 0) self.spawnFloat(apM.x, apM.y - 26, '+' + gain, '#7dffab');
            });
            self.addMorale(12, '急行军粮振军');
            self.fx = { type: 'heal', x: 240, y: lineCenter, progress: 0 };
            if (TSG.Audio) TSG.Audio.playSFX('heal');
            return '分发「' + item.name + '」！全军共补兵 ' + totalRec + '，士气大振（+12）！';
          }
          return null;
        },
      }, '正在使用「' + item.name + '」…');
    },

    handleVictory: function () {
      var selfVic = this;
      // #40 · 功臣列传出阵战功统计 & #38 · 留守练兵所攻城胜后自动锤炼后备武将
      if (this.state && Array.isArray(this.state.party)) {
        this.state.officerMerits = this.state.officerMerits || {};
        this.state.party.forEach(function (g) {
          if (!g || !g.id) return;
          var om = selfVic.state.officerMerits[g.id] || (selfVic.state.officerMerits[g.id] = { battles: 0, sieges: 0 });
          om.battles++;
          if (selfVic.isSiege) om.sieges++;
        });
        if (this.isSiege && this.state.trainingTownId && Array.isArray(this.state.reserves) && TSG.addTemperExp) {
          this.state.reserves.forEach(function (rg) {
            if (rg) TSG.addTemperExp(rg, 'blade', 1);
          });
        }
      }
      if (this.townId === 'jianye') TSG.Audio?.stopBGM?.();
      if (this.subBoss) TSG.Front.withdraw(this);
      if (!this.subBoss?.holdTurns && TSG.Audio) TSG.Audio.playSFX('victory');
      if (this.isPostgameBattle) {
        this.pendingRecruits = [];
        this.pushMsg('此战告捷！史册新章已成……', 'finishWin');
        return;
      }
      if (this.isPrologueBattle) {
        this.pendingRecruits = [];
        TSG.Audio?.playBGM?.('uprising');
        this.pushMsg('贪官溃逃！四方乡民闻风而聚……', 'finishWin');
        return;
      }
      if (this.isBranch) {
        // P3-1 · 支线战斗严格隔离：不计主线经验、金币、骄心、负伤、劝降与成就
        this.pendingRecruits = [];
        this.pushMsg('支线此战告捷！准备回流主线……', 'finishWin');
        return;
      }
      var bonus = { goldPct: 0 };
      var expGain = 0;
      var goldGain = 0;
      var self = this;
      this.enemies.forEach(function (e) {
        expGain += 38 + e.lv * 28;
        goldGain += 32 + e.lv * 24;
      });
      if (this.isSiege) {
        expGain = Math.floor(expGain * 1.45) + 40;
        // 把一部分北伐练级量转移给主线关隘，避免在低级区域反复刷兵。
        if(this.difficulty.id==='normal'&&['qishan','wuzhang','changan','xuchang'].includes(this.townId))
          expGain+=Math.floor((this.state.party[0]?.nextExp||0)*0.35);
        goldGain = Math.floor(goldGain * 1.5) + 120;
        // 高难成就统计
        var allAlive = front(this.state).every(function (g) { return g.soldiers > 0; });
        if (allAlive) {
          this.state.stats.flawlessSieges = (this.state.stats.flawlessSieges || 0) + 1;
          if (this.townId === 'jianye') this.state.stats.flawlessJianye = (this.state.stats.flawlessJianye || 0) + 1;
        }
        var hardMap = { luoyang: 'luoyang_tomb', chibi: 'chibi_waterway', hanzhong: 'jiange_pass', wuzhang: 'wuzhang_altar', jianye: 'jianye_sanctum' };
        if (this.townId && hardMap[this.townId] && !(this.state.clearedDungeons && this.state.clearedDungeons[hardMap[this.townId]])) {
          this.state.stats.noDungeonBosses = (this.state.stats.noDungeonBosses || 0) + 1;
        }
        if (this.townId && TSG.TOWNS && TSG.TOWNS[this.townId] && this.state.party[0]) {
          if (this.state.party[0].lv + 2 <= (TSG.TOWNS[this.townId].recLv || 1)) {
            this.state.stats.underdogWins = (this.state.stats.underdogWins || 0) + 1;
          }
        }
      }
      var streakMsg = '';
      var partyAvgLv = (this.state.party && this.state.party.length > 0)
        ? this.state.party.reduce(function (sum, g) { return sum + (g ? g.lv : 1); }, 0) / this.state.party.length
        : 1;
      if (!this.isSiege) {
        this.state.wildStreak = (this.state.wildStreak || 0) + 1;
        if (!this.dungeonId) {
          if (partyAvgLv <= 4) expGain = Math.floor(expGain * 1.25);
          else if (partyAvgLv <= 6) expGain = Math.floor(expGain * 1.15);
        }
        if (this.state.wildStreak >= 2) {
          var streakPct = Math.min(20, (this.state.wildStreak - 1) * 5);
          var streakMult = 1 + streakPct / 100;
          expGain = Math.floor(expGain * streakMult);
          goldGain = Math.floor(goldGain * streakMult);
          streakMsg = ' 连胜×' + this.state.wildStreak + '(+' + streakPct + '%)';
        }
      }
      var bModsWin = (TSG.Buffs && TSG.Buffs.getModifiers) ? TSG.Buffs.getModifiers(this.state) : { goldMult: 1, expMult: 1 };
      var treeGoldPct = TSG.getTreeBonuses ? (TSG.getTreeBonuses(this.state).goldPct || 0) : 0;
      goldGain = Math.floor(
        goldGain *
        (1 + (bonus.goldPct || 0) + treeGoldPct) *
        (bModsWin.goldMult || 1) *
        ((this.dungeonFloor > 1) ? (1 + 0.20 * (this.dungeonFloor - 1)) : 1)
      );
      if (this.dungeonFloor > 1) expGain = Math.floor(expGain * (1 + 0.20 * (this.dungeonFloor - 1)));
      if(this.subBoss)expGain=Math.floor(expGain*this.subBoss.expMult);
      expGain = Math.floor(expGain * (bModsWin.expMult || 1));
      if (this.difficulty && this.difficulty.expMult && this.difficulty.expMult !== 1) {
        expGain = Math.floor(expGain * this.difficulty.expMult);
      }
      if(!this.isBranch && !this.subBoss && (this.state.chapterIdx||0)<2){
        const early=!this.state.chapterIdx;
        expGain=Math.floor(expGain*(this.isSiege?.82:early?.46:.72));
        goldGain=Math.floor(goldGain*(this.isSiege?.68:early?.24:.53));
      }
      if (!this.isSiege && !this.dungeonId && !this.isBranch) goldGain = TSG.fieldGold(this.state, goldGain);
      TSG.changeGold(this.state, goldGain, '战利');
      this.state.stats.battlesWon = (this.state.stats.battlesWon || 0) + 1;

      var leveled = [];
      var leveledEntries = [];
      var levelUpSummaryEntries = [];
      var prevLeadLv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (this.state.party[0] ? this.state.party[0].lv : 1);
      var oldMaxSpLv = TSG.getMaxSP ? TSG.getMaxSP(this.getStrategist(), this.state) : 0;
      if (typeof TSG.grantTeamExp === 'function') {
        var oldPartyStats = this.state.party.map(function (g) {
          return { max: g.maxSoldiers, str: g.str || 0, int: g.int || 0, spd: g.spd || 0 };
        });
        var tRes = TSG.grantTeamExp(this.state, expGain);
        if (tRes && tRes.leveled) {
          this.state.party.forEach(function (g, idx) {
            var o = oldPartyStats[idx] || { max: 0, str: 0, int: 0, spd: 0 };
            var hpGain = Math.max(0, g.maxSoldiers - o.max);
            var strGain = Math.max(0, (g.str || 0) - o.str);
            var intGain = Math.max(0, (g.int || 0) - o.int);
            var spdGain = Math.max(0, (g.spd || 0) - o.spd);
            leveled.push(g.name + '(Lv' + g.lv + ')');
            leveledEntries.push({ unit: g, slot: idx, lv: g.lv, hpGain: hpGain });
            levelUpSummaryEntries.push({
              id: g.id, name: g.name, isReserve: false,
              oldLv: tRes.oldLv, newLv: tRes.newLv,
              oldMax: o.max, newMax: g.maxSoldiers,
              hpGain: hpGain, strGain: strGain, intGain: intGain, spdGain: spdGain,
              line: g.name + ' 随全军升至 Lv.' + g.lv + '｜兵力上限 +' + hpGain + '、武力 +' + strGain + '、智力 +' + intGain,
            });
          });
        }
        // P1-9: 队伍经验制下仍恢复阵亡负伤标记
        this.state.party.forEach(function (g) { if (g && g.soldiers <= 0) g.wounded = true; });
        (this.state.reserves || []).forEach(function (r) { if (r) r.wounded = false; });
      } else {
        this.state.party.forEach(function (g, idx) {
          if (g.soldiers > 0) {
            g.exp += expGain;
            var oldLv = g.lv;
            var oldMax = g.maxSoldiers;
            var oldStr = g.str || 0;
            var oldInt = g.int || 0;
            var oldSpd = g.spd || 0;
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
              var hpGain = Math.max(0, g.maxSoldiers - oldMax);
              var strGain = Math.max(0, (g.str || 0) - oldStr);
              var intGain = Math.max(0, (g.int || 0) - oldInt);
              var spdGain = Math.max(0, (g.spd || 0) - oldSpd);
              leveled.push(g.name + '(Lv' + g.lv + ')');
              leveledEntries.push({ unit: g, slot: idx, lv: g.lv, hpGain: hpGain });
              levelUpSummaryEntries.push({
                id: g.id,
                name: g.name,
                isReserve: false,
                oldLv: oldLv,
                newLv: g.lv,
                oldMax: oldMax,
                newMax: g.maxSoldiers,
                hpGain: hpGain,
                strGain: strGain,
                intGain: intGain,
                spdGain: spdGain,
                line: g.name + ' 升至 Lv.' + g.lv + '｜兵力上限 +' + hpGain + '、武力 +' + strGain + '、智力 +' + intGain,
              });
            }
          } else {
            g.wounded = true;
          }
        });
      }
      var learned=TSG.learnedSince(this.state,prevLeadLv);
      var treeWin = TSG.getTreeBonuses ? TSG.getTreeBonuses(this.state) : {};
      if (treeWin.spRecoverPct > 0) {
        var msp = TSG.getMaxSP(this.getStrategist(), this.state);
        this.state.sp = Math.min(msp, this.state.sp + Math.floor(msp * treeWin.spRecoverPct));
      }
      if (leveledEntries.length > 0) {
        var mspLv = TSG.getMaxSP(this.getStrategist(), this.state);
        this.state.sp = Math.min(mspLv, this.state.sp + 5);
        leveledEntries.forEach(function (item) {
          var pos = self.getAllyPos(item.slot);
          self.spawnFloat(pos.x, pos.y - 34, '升级! Lv.' + item.lv, '#ffd85a', { size: 20 });
          self.spawnFloat(pos.x, pos.y - 16, '兵力回满 +' + item.hpGain, '#7dffab', { size: 14 });
        });
      }

      // 广宗首胜允许招降两位渠帅，其他攻城仍按通用规则处理。
      this.pendingRecruits = [];
      if(this.isSiege&&this.townId==='guangzong'&&this.state.townOwners?.guangzong!=='shu'){
        const have=new Set([...this.state.party,...(this.state.reserves||[])].map(g=>g.id));
        for(const e of this.enemies)if(['chengyuanzhi','dengmao'].includes(e.id)&&!have.has(e.id))
          this.pendingRecruits.push({...e,amnesty:true});
      }
      if (!this.isSiege && !this.subBoss && !this.dungeonId && !this.isPrologueBattle && !this.isBranch && TSG.WildCapture) {
        for (var wi = 0; wi < this.enemies.length; wi++) {
          var we = this.enemies[wi];
          if (we && we.wildCapturable && TSG.WildCapture.canCaptureInWild(we.id, this.state)) {
            this.pendingRecruits.push(we);
          }
        }
      }

      var dropMsg = '';
      if (this.dungeonId && !this.isSiege) {
        const chapter=this.state.chapterIdx||0;
        if(Math.random()<.04){
          const choices=chapter<2?['gejin','tieqiang','pijia','mudun']:chapter<5?['liangyinqiang','suozijia','tiedun','gangdao']:['huangjinkai','fengchikui','xuantiedun','sanlue'];
          const id=choices[Math.floor(Math.random()*choices.length)];
          (this.state.gearBag ||= []).push({id,plus:0});
          dropMsg=' 缴获「'+TSG.ITEMS[id].name+'」';
        }
      } else if (this.isSiege && Math.random() < 0.25) {
        var dropPool = ['tiedoumou', 'tiedun', 'zaohongma', this.state.chapterIdx>=5?'sanlue':'pijia', 'gangdao', 'suozijia'];
        var dropId = dropPool[Math.floor(Math.random() * dropPool.length)];
        if (TSG.ITEMS[dropId]) {
          this.state.gearBag = this.state.gearBag || [];
          this.state.gearBag.push({ id: dropId, plus: 0 });
          dropMsg = ' 缴获「' + TSG.ITEMS[dropId].name + '」';
        }
      } else if (!this.isSiege && !this.isBranch) {
        var wildDropChance = partyAvgLv <= 5 ? 0.35 : 0.22;
        if (Math.random() < wildDropChance) {
          var roll = Math.random();
          if (partyAvgLv <= 4 && roll < 0.20) {
            var starterGear = ['gejin', 'mudun', 'liema', 'tieqiang'];
            var gDropId = starterGear[Math.floor(Math.random() * starterGear.length)];
            if (TSG.ITEMS[gDropId]) {
              this.state.gearBag = this.state.gearBag || [];
              this.state.gearBag.push({ id: gDropId, plus: 0 });
              dropMsg = ' 缴获「' + TSG.ITEMS[gDropId].name + '」';
            }
          } else if (roll < 0.52) {
            this.state.items = this.state.items || {};
            this.state.items.chixindan = (this.state.items.chixindan || 0) + 1;
            dropMsg = ' 缴获「赤心丹」';
          } else if (roll < 0.78) {
            this.state.items = this.state.items || {};
            this.state.items.zhifudan = (this.state.items.zhifudan || 0) + 1;
            dropMsg = ' 缴获「智复丹」';
          } else {
            var bonusPouch = 40 + Math.floor(partyAvgLv * 15);
            TSG.changeGold(this.state, bonusPouch, '战利');
            dropMsg = ' 缴获「军资袋+' + bonusPouch + '金」';
          }
        }
      }
      var lead = this.state.party[0];
      var expHint = (leveled.length === 0 && lead && lead.lv < TSG.CONFIG.MAX_LEVEL)
        ? ('（距Lv.' + (lead.lv + 1) + '还差' + Math.max(1, lead.nextExp - lead.exp) + '经验）')
        : '';
      var summary = (this.subBoss?.holdTurns ? '掩护撤军，获得经验 ' : '大胜！获得经验 ') + expGain + '、黄金 ' + goldGain + '！' + streakMsg + dropMsg + expHint;
      if (this.deed) summary += '【战功】' + this.deed;
      const rewards = { expGain, goldGain, dropMsg, leveled, streakMsg, expHint, deed: this.deed };
      var levelMsg = null;
      var levelUpSummary = null;
      if (leveled.length > 0) {
        if (!this.subBoss?.holdTurns && TSG.Audio) TSG.Audio.playSFX('levelUp');
        var newMaxSpLv = TSG.getMaxSP ? TSG.getMaxSP(this.getStrategist(), this.state) : oldMaxSpLv;
        var spMaxGain = Math.max(0, newMaxSpLv - oldMaxSpLv);
        levelMsg = '【升级结算】' + leveled.slice(0, 4).join('、') + '！' + (leveledEntries.length > 0 ? '全员兵力回满、策略+5' : '兵力已回满') + (learned ? ' · 习得 '+learned : '');
        levelUpSummary = {
          title: '升级结算',
          entries: levelUpSummaryEntries,
          learned: learned,
          spMaxGain: spMaxGain,
          fullHeal: leveledEntries.length > 0,
        };
      }
      if(!this.isBranch){
        var honours=this.state.honours||(this.state.honours={});
        if(this.deed?.includes('招魂丹'))honours.rescue=true;
        if(this.deed?.includes('替身木人'))honours.shield=true;
        if(this.isSiege&&this.townId){
          if(this.turnNum<=3)honours.swift=true;
          if(this.state.journey?.duels?.[this.townId]?.result==='lost')honours.rematch=true;
        }
      }
      var newAch = TSG.checkAchievements ? TSG.checkAchievements(this.state) : [];
      var nextAfterWin = this.pendingRecruits.length > 0 ? 'recruit' : 'finishWin';
      if (levelMsg && newAch.length > 0) {
        if (!this.subBoss?.holdTurns && TSG.Audio) TSG.Audio.playSFX('achievement');
        this.pushMsg(summary, null, null, { rewards });
        this.pushMsg(levelMsg, null, null, { levelUpSummary: levelUpSummary });
        this.pushMsg('成就达成「' + newAch.map(function (a) { return a.name; }).join('、') + '」！', nextAfterWin);
      } else if (levelMsg) {
        this.pushMsg(summary, null,null,{rewards});
        this.pushMsg(levelMsg, nextAfterWin, null, { levelUpSummary: levelUpSummary });
      } else if (newAch.length > 0) {
        if (TSG.Audio) TSG.Audio.playSFX('achievement');
        this.pushMsg(summary, null,null,{rewards});
        this.pushMsg('成就达成「' + newAch.map(function (a) { return a.name; }).join('、') + '」！', nextAfterWin);
      } else {
        this.pushMsg(summary, nextAfterWin,null,{rewards});
      }
      this.recruitIdx = 0;
    },

    // 序章最初张角战专属：民众士气大阵（万民响应张角方起义抗苛政，而非刘备方）
    villagerStrike: function () {
      this.aliveEnemies().forEach(e=>{
        const p=this.getEnemyPos(this.enemies.indexOf(e));
        const loss=Math.min(e.soldiers,Math.ceil(e.maxSoldiers*.35));
        e.soldiers-=loss;
        e.recoilTimer=.35;
        this.spawnFloat(p.x,p.y-26,'义军 −'+loss,'#ffd46e');
        if(!e.soldiers)this.onEnemyKilled(e);
      });
    },

    prologueRetreat: function () {
      this.autoRound=false;
      this.roundQueue=[];
      this.triggerShake(6,.25);
      const lines=TSG.PROLOGUE_CH0.uprisingLines;
      this.pushMsg(lines[0].speaker+'　'+lines[0].text,null,null,{story:true});
      this.pushMsg(lines[1].speaker+'　'+lines[1].text,null,()=>this.triggerProloguePeopleMorale(),{story:true});
    },

    triggerProloguePeopleMorale: function () {
      if (this.peopleAidActive) return;
      this.peopleArrivedAt = Date.now();
      this.roundQueue = [];
      this.peopleAidActive = true;
      this.villagerStrike();
      var selfR = this;
      (this.state.party || []).forEach(function (al, idx) {
        if (!al) return;
        al.soldiers = Math.max(al.soldiers || 0, Math.floor(al.maxSoldiers * 0.85));
        al.wounded = false;
        al.knockedDown = false;
        al.confused = 0;
        var ap = selfR.getAllyPos(idx);
        selfR.spawnFloat(ap.x, ap.y - 28, '万民响应 · 士气大阵！', '#FFD85A');
      });
      var maxSpR = TSG.getMaxSP ? TSG.getMaxSP(this.getStrategist(), this.state) : 40;
      this.state.sp = Math.min(maxSpR, (this.state.sp || 0) + 15);
      this.addMorale(25, '万民响应 · 黄天大阵');
      this.shieldTurns = Math.max(this.shieldTurns || 0, 1);
      this.fx = { type: 'formation', x: 240, y: 240, progress: 0 };
      this.triggerShake(8, 0.30);
      if (TSG.Audio) TSG.Audio.playSFX('heal');
      for(const l of TSG.PROLOGUE_CH0.uprisingLines.slice(2)) this.pushMsg(l.speaker+'　'+l.text,null,null,{story:true});
      this.pushMsg('乡亲们截断了官军的后路！此后每回合义军自动冲击敌阵。', this.aliveEnemies().length?'command':'turnStep');
    },

    handleDefeat: function () {
      // 最初张角序章战若濒危战败，触发民众士气大阵扶起张角三兄弟（绝不在刘备广宗战触发）
      if (this.isPrologueBattle && !this.peopleAidActive) {
        this.prologueRetreat();
        return;
      }
      if (this.subBoss?.holdTurns) {
        TSG.Front.withdraw(this);
        this.pushMsg('后队已出险，收拢残军，撤！', 'finishLose');
        return;
      }
      if (this.townId === 'jianye') TSG.Audio?.stopBGM?.();
      if (this.state) this.state.wildStreak = 0;
      if (TSG.Audio) TSG.Audio.playSFX('defeat');
      var loss = this.firstCasualty;
      var review = loss ? '第' + loss.turn + '回合' + loss.name + '先退。' : '';
      var supplies = Object.keys(this.state.items || {}).filter(function (id) {
        return this.state.items[id] > 0 && TSG.ITEMS[id] && TSG.ITEMS[id].effect === 'heal';
      },this);
      var tip = supplies.length ? '尚有' + TSG.ITEMS[supplies[0]].name + '可补兵。' : '请回城补充药品。';
      this.pushMsg('全军覆没，退回休整。' + review + '余策力' + this.state.sp + '。' + tip, 'finishLose');
    },

    calcRecruitChance: function (en, withBribe) {
      if(en.amnesty)return 100;
      var base = en.recruitRate || 35;
      var facBonus = this.state.factionId === 'shu' ? 10 : 0;
      var repBonus = Math.min(18, Math.floor((this.state.reputation || 0) / 5));
      var bribeBonus = withBribe ? 28 : 0;
      return Math.min(96, base + facBonus + this.recruitBonus + repBonus + bribeBonus);
    },

    tryRecruit: function (withBribe) {
      var en = this.pendingRecruits[0];
      if (!en) { this.finishBattle(true); return; }
      if (withBribe && !en.amnesty) {
        var cost = TSG.CONFIG.RECRUIT_BRIBE_COST;
        if (this.state.gold < cost) {
          this.pushMsg('黄金不足 ' + cost + '，无法重金礼聘！', 'recruit');
          return;
        }
        TSG.changeGold(this.state, -cost, '招降');
      }
      var chance = this.calcRecruitChance(en, withBribe);
      this.pendingRecruits.shift();
      var next = this.pendingRecruits.length > 0 ? 'recruit' : 'finishWin';
      var rLine = TSG.RECRUIT_LINES && TSG.RECRUIT_LINES[en.id];
      var wildRumor = TSG.WILD_CAPTURE_RUMORS && TSG.WILD_CAPTURE_RUMORS[en.id];
      if (Math.random() * 100 < chance) {
        var recruitLv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : Math.max(1, Math.min(en.lv, this.state.party[0].lv + 1));
        var newG = TSG.createGeneral(en.id, recruitLv);
        if(TSG.Journey&&!this.isBranch)TSG.Journey.meet(this.state,en.id,en.amnesty?'广宗受降':'野外归附');
        var acceptMsg = en.amnesty?en.name+'：承蒙使君保全乡里，愿为前驱！':(wildRumor && Array.isArray(wildRumor.captureLines) && wildRumor.captureLines.length > 0)
          ? wildRumor.captureLines.join(' ')
          : ((rLine && rLine.accept) ? (en.name + '：「' + rLine.accept + '」') : '');
        if (this.state.party.length < TSG.CONFIG.MAX_PARTY) {
          this.state.party.push(newG);
          if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, en.id, 'recruited');
          if (TSG.Audio) TSG.Audio.playSFX('recruit');
          this.pushMsg(acceptMsg ? (acceptMsg + '（加入出阵队伍）') : (en.name + ' 感佩主公诚意，欣然加入出阵队伍！'), next,null,{recruit:en.name});
        } else {
          this.state.reserves.push(newG);
          if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, en.id, 'recruited');
          if (TSG.Audio) TSG.Audio.playSFX('recruit');
          this.pushMsg(acceptMsg ? (acceptMsg + '（编入后方编成所）') : (en.name + ' 归顺！已编入后方编成所！'), next,null,{recruit:en.name});
        }
        if (TSG.checkAchievements) TSG.checkAchievements(this.state);
      } else {
        var refuseMsg = (rLine && rLine.refuse) ? (en.name + '：「' + rLine.refuse + '」') : (en.name + ' 冷哼一声：「宁死不降！」扬长而去。');
        this.pushMsg(refuseMsg, next);
      }
    },

    finishBattle: function (won) {
      if(TSG.Journey)TSG.Journey.result(this,won===true?'won':won==='fled'?'fled':'lost');
      this.active = false;
      this.lungeUnit = null;
      this.flashUnit = null;
      this.actionAnim = null;
      this.fx = null;
      this.logOpen = false;
      if (TSG.Audio) {
        if (TSG.Audio.setTempoScale) TSG.Audio.setTempoScale(1.0);
        if (TSG.Audio.setIntensity) TSG.Audio.setIntensity(0);
      }
      if (this.isPostgameBattle) {
        if (this.onFinish) {
          this.onFinish({ won: won, isPostgameBattle: true, postgameId: this.postgameId });
        }
        return;
      }
      if (this.isPrologueBattle) {
        if (this.onFinish) {
          this.onFinish({ won: won, isPrologueBattle: true });
        }
        return;
      }
      if (this.isBranch) {
        if (this.onFinish) {
          this.onFinish({ won: won, isBranch: true, branchId: this.branchId, returnScene: this.returnScene });
        }
        return;
      }
      var hadAibingBeforeWin = !!(TSG.Buffs && typeof TSG.Buffs.has === 'function' && TSG.Buffs.has(this.state, 'aibing_bisheng'));
      if (TSG.Buffs && TSG.Buffs.trigger) {
        if (won === true) {
          if (TSG.Hubris && !TSG.Buffs.has(this.state, 'edict_discipline')) {
            var totalMaxHpH = front(this.state).reduce(function (a, g) { return a + Math.max(1, g.maxSoldiers || 1); }, 0);
            var totalCurHpH = front(this.state).reduce(function (a, g) { return a + Math.max(0, g.soldiers || 0); }, 0);
            var hDelta = (this.isSiege && totalCurHpH / Math.max(1, totalMaxHpH) > 0.80) ? 12 : 6;
            TSG.Hubris.adjust(this.state, hDelta);
          }
          TSG.Buffs.trigger('onBattleWin', { state: this.state, battle: this, won: won });
        } else if (won === false) {
          TSG.Buffs.clearTransientOnDefeat(this.state);
          // 攻城/Boss 战战败重开触发「哀兵必胜」并清零骄心（野外战败不触发）
          if (this.isSiege) {
            if (TSG.Hubris) this.state.hubris = 0;
            TSG.Buffs.add(this.state, {
              id: 'aibing_bisheng',
              source: 'aibing',
              battlesLeft: 1,
              stackGroup: 'aibing',
              payload: {},
            });
          }
        }
      }
      if (this.state && Array.isArray(this.state.caveEffects) && this.state.caveEffects.length > 0) {
        if (won === true || won === 'fled') {
          this.state.caveEffects = this.state.caveEffects.map(function (e) {
            return { id: e.id, battlesLeft: e.battlesLeft - 1 };
          }).filter(function (e) { return e.battlesLeft > 0; });
        } else if (won === false) {
          this.state.caveEffects = [];
        }
      }
      if (this.onFinish) this.onFinish({ subBoss:this.subBoss, won: won, isSiege: this.isSiege, townId: this.townId, dungeonId: this.dungeonId, isRepeatDelve: this.isRepeatDelve, returnScene: this.returnScene, underdogActive: hadAibingBeforeWin });
    },

    repeatLastRound: function () {
      if(TSG.Camp)return TSG.Camp.repeat();
      if (!this.isManualMode() || this.phase !== 'command') return false;
      if (!this.lastRoundOrders || this.lastRoundOrders.length === 0) return false;
      var alive = this.aliveAllies();
      var aliveEnemies = this.aliveEnemies();
      if (alive.length === 0 || aliveEnemies.length === 0) return false;
      var self = this;
      var spentSp = 0;
      var spentItems = {};
      var replayed = [];
      alive.forEach(function (al) {
        var prev = self.lastRoundOrders.find(function (o) { return o && o.unit === al; });
        if (!prev) {
          replayed.push({ side: 'ally', unit: al, kind: 'attack', targetIdx: -1 });
          return;
        }
        var o = Object.assign({}, prev);
        if (o.kind === 'skill' && o.skill) {
          var cost = self.getSkillCost(o.skill);
          if ((self.state.sp - spentSp) >= cost) {
            spentSp += cost;
            if (o.skill.target === 'enemy_one' && (!self.enemies[o.targetIdx] || self.enemies[o.targetIdx].soldiers <= 0)) {
              o.targetIdx = self.enemies.indexOf(aliveEnemies[0]);
            } else if (o.skill.target === 'ally_one' && (!front(self.state)[o.targetIdx] || front(self.state)[o.targetIdx].soldiers <= 0)) {
              o.targetIdx = front(self.state).indexOf(alive[0]);
            }
          } else {
            o = { side: 'ally', unit: al, kind: 'attack', targetIdx: -1 };
          }
        } else if (o.kind === 'item' && o.itemId) {
          var itObj = TSG.ITEMS && TSG.ITEMS[o.itemId];
          var availCnt = (self.state.items && self.state.items[o.itemId] ? self.state.items[o.itemId] : 0) - (spentItems[o.itemId] || 0);
          if (availCnt <= 0) {
            o = { side: 'ally', unit: al, kind: 'attack', targetIdx: -1 };
          } else {
            spentItems[o.itemId] = (spentItems[o.itemId] || 0) + 1;
            if (itObj && (itObj.effect === 'heal' || itObj.effect === 'decoy') && (!front(self.state)[o.targetIdx] || front(self.state)[o.targetIdx].soldiers <= 0)) {
              o.targetIdx = front(self.state).indexOf(alive[0]);
            } else if (itObj && itObj.effect === 'revive') {
              var dIdx = front(self.state).findIndex(function (g) { return g && g.soldiers <= 0; });
              if (dIdx >= 0) o.targetIdx = dIdx;
              else o = { side: 'ally', unit: al, kind: 'attack', targetIdx: -1 };
            }
          }
        } else if (o.kind === 'attack' && o.targetIdx >= 0) {
          if (!self.enemies[o.targetIdx] || self.enemies[o.targetIdx].soldiers <= 0) {
            o.targetIdx = -1;
          }
        }
        replayed.push(o);
      });
      this.manualOrders = replayed;
      this.orderIdx = alive.length;
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
      this.launchManualRound();
      return true;
    },

    update: function (dt) {
      if (!this.active) return;
      if (this.phase === 'prelude') {
        if (this.shakeTimer > 0) {
          this.shakeTimer = Math.max(0, this.shakeTimer - dt);
          if (this.shakeTimer <= 0) this.shakeMag = 0;
        }
        var curPr = this.preludeQueue[this.preludeIdx];
        var prDur = (curPr && curPr.duration) || 1.5;
        this.preludeTimer += dt;
        if (this.preludeTimer >= prDur) this.advancePrelude();
        return;
      }
      if (this.phase === 'openDialogue') {
        const beat=this.openDialogueQueue[this.openDialogueIdx];
        if(beat){
          beat.time=(beat.time||0)+dt;
          beat.count=TSG.readLetters?.(beat.count||0,dt,beat.text)??beat.text.length;
        }
        if (this.cutin) {
          this.cutin.timer += dt;
          if (this.cutin.timer >= this.cutin.duration) this.cutin = null;
        }
        return;
      }
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
        return;
      }
      var spd = (TSG.CONFIG && TSG.CONFIG.BATTLE_SPEED) || 1;
      var sDt = dt * spd;
      if (this.fx) {
        this.fx.progress += sDt * ((this.PACING && this.PACING.fxSpeed) || 1.25);
        if (this.fx.progress >= 1) this.fx = null;
      }
      if (this.actionAnim) {
        this.actionAnim.t += sDt;
        if (!this.actionAnim.impactFired && this.actionAnim.t >= this.actionAnim.impactTime) {
          this.fireActionImpact();
        }
        if (this.actionAnim && this.actionAnim.t >= this.actionAnim.duration) {
          this.actionAnim = null;
          this.msgTimer = this.autoRound ? ((this.PACING && this.PACING.autoMsgHold) || 1.05) : ((this.PACING && this.PACING.manualMsgHold) || 0.42);
        }
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - sDt);
        if (this.shakeTimer <= 0) this.shakeMag = 0;
      }
      if (this.cutin) {
        this.cutin.timer += dt;
        if (this.cutin.timer >= this.cutin.duration) this.cutin = null;
      }
      // P2-4 · 血条缓降、受击闪白与击退回弹计时
      var lerpUnit = function (u) {
        if (!u) return;
        if (typeof u.displaySoldiers !== 'number') u.displaySoldiers = u.soldiers;
        var diff = u.soldiers - u.displaySoldiers;
        if (Math.abs(diff) <= 0.5) u.displaySoldiers = u.soldiers;
        else u.displaySoldiers += diff * Math.min(1, sDt * 5.5);
        if (u.hitFlashTimer > 0) u.hitFlashTimer = Math.max(0, u.hitFlashTimer - dt);
        if (u.recoilTimer > 0) u.recoilTimer = Math.max(0, u.recoilTimer - sDt);
      };
      if (this.state && Array.isArray(front(this.state))) front(this.state).forEach(lerpUnit);
      if (Array.isArray(this.enemies)) this.enemies.forEach(lerpUnit);
      for (var i = this.floatingTexts.length - 1; i >= 0; i--) {
        var ft = this.floatingTexts[i];
        if (ft.delay > 0) {
          ft.delay = Math.max(0, ft.delay - sDt);
          continue;
        }
        ft.age = (ft.age || 0) + sDt;
        if (!this.state?.journey?.still) ft.y -= sDt * ((this.PACING && this.PACING.floatRiseSpeed) || 16);
        ft.life -= sDt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
      if (this.phase === 'message' && !this.actionAnim) {
        const current=this.msgQueue[0];
        if(current?.rewards)current.elapsed=(current.elapsed||0)+dt;
        if(current?.reading)current.letters=TSG.readLetters?.(current.letters,dt,current.reading)??current.reading.length;
        this.msgTimer = Math.max(0, this.msgTimer - sDt);
        var autoSpeedAdvance = (TSG.CONFIG && TSG.CONFIG.BATTLE_SPEED >= 2 && this.msgQueue.length > 0 && this.msgQueue[0].nextPhase === 'turnStep');
        if ((this.autoRound || autoSpeedAdvance) && this.msgTimer <= 0 && this.msgQueue.length > 0 && this.msgQueue[0].nextPhase === 'turnStep') {
          this.advanceMessage(false);
        }
      }
    },

    advanceMessage: function (isUserInput) {
      if (this.actionAnim && !this.actionAnim.impactFired) {
        if (isUserInput) {
          this.actionAnim.t = this.actionAnim.impactTime;
          this.fireActionImpact();
          return;
        }
        this.fireActionImpact();
        this.actionAnim = null;
      } else if (isUserInput && this.actionAnim && this.actionAnim.impactFired && this.actionAnim.t < this.actionAnim.impactTime + ((this.PACING && this.PACING.skipImpactGuard) || 0.12)) {
        return;
      }
      this.actionAnim = null;
      if (this.msgQueue.length === 0) return;
      const page=this.msgQueue[0];
      if(isUserInput&&page.reading&&page.letters<page.reading.length){
        page.letters=page.reading.length;
        return;
      }
      var msg = this.msgQueue.shift();
      if (msg.afterFn) msg.afterFn();
      if (this.msgQueue.length > 0) { this.msgTimer = this.autoRound ? ((this.PACING && this.PACING.autoMsgHold) || 1.05) : ((this.PACING && this.PACING.manualMsgHold) || 0.42); return; }
      if (msg.nextPhase === 'turnStep') this.stepTurn();
      else if (msg.nextPhase === 'finishWin') this.finishBattle(true);
      else if (msg.nextPhase === 'finishLose') this.finishBattle(false);
      else if (msg.nextPhase === 'recruit') {
        if (this.pendingRecruits.length > 0) { this.phase = 'recruit'; this.recruitIdx = 0; }
        else this.finishBattle(true);
      } else if (msg.nextPhase) {
        this.autoRound = false;
        this.phase = msg.nextPhase;
      } else {
        this.phase = 'command';
      }
    },

    handleKey: function (action) {
      if(TSG.EventStage?.current)return;
      if (!this.active) return;

      // 1226-Debug Item 31 · 战前前序过场动画
      if (this.phase === 'prelude') {
        if (action === 'confirm' || action === 'cancel') {
          if(action==='cancel')this.preludeIdx=this.preludeQueue.length-1;
          this.advancePrelude();
        }
        return;
      }

      // Task 009 · 战中开场对白期间锁定全部战斗指令，仅确认/取消可推进对白
      if (this.phase === 'openDialogue') {
        if (action === 'confirm' || action === 'cancel') {
          const current=this.openDialogueQueue[this.openDialogueIdx];
          if(action==='confirm'&&current&&(current.count||0)<current.text.length){current.count=current.text.length;return;}
          if(action==='cancel')this.openDialogueIdx=this.openDialogueQueue.length-1;
          this.advanceOpenDialogue();
        }
        return;
      }

      if(action==='left'||action==='right'){
        if(this.phase==='subSkill'||this.phase==='subItem'){
          var pair=this.subIdx^1;
          if(pair<(this.phase==='subSkill'?this.getAvailableSkills():this.getUsableItems()).length)this.subIdx=pair;
          TSG.Audio.playSFX('cursor');return;
        }
        if(['subItem','targetEnemy','targetAlly','inspectEnemy','recruit'].includes(this.phase))
          action=action==='left'?'up':'down';
      }
      // T2 · 战报日志开关 [L]
      if(action==='review'&&this.phase==='command'&&this.isManualMode()&&TSG.Camp){TSG.Camp.plan();return;}
      if (action === 'quickForm' && this.phase === 'command') {
        this.subIdx = 0;
        this.phase = 'subForm';
        if (TSG.Audio) TSG.Audio.playSFX('confirm');
        return;
      }
      if (action === 'log') {
        if(TSG.Camp){TSG.Camp.log();return;}
        this.logOpen = !this.logOpen;
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX(this.logOpen ? 'confirm' : 'cancel');
        return;
      }
      if (this.logOpen) {
        if (action === 'cancel' || action === 'confirm') {
          this.logOpen = false;
          if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cancel');
        }
        return;
      }

      if (action === 'minimap') {
        if (this.phase === 'command' || this.phase === 'subSkill' || this.phase === 'subForm' || this.phase === 'subItem' || this.phase === 'targetEnemy' || this.phase === 'targetAlly') {
          this.toggleCommandMode();
        }
        return;
      }

      if (this.phase === 'message') {
        if (action === 'confirm' || action === 'cancel') this.advanceMessage(true);
        return;
      }

      var manual = this.isManualMode();
      var cmds = manual ? this.manualCommands : this.commands;

      if (this.phase === 'inspectEnemy') {
        var eCount = (this.enemies || []).length || 1;
        if (action === 'up') { this.inspectIdx = (this.inspectIdx - 1 + eCount) % eCount; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.inspectIdx = (this.inspectIdx + 1) % eCount; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel' || action === 'confirm') { this.phase = 'command'; TSG.Audio.playSFX('cancel'); }
        return;
      }

      if (this.phase === 'command') {
        if (action === 'repeat') {
          if (!this.repeatLastRound() && TSG.Game && TSG.Game.toast) {
            TSG.Game.toast('暂无可重复的上回合指令');
          }
          return;
        }
        var cmdLen = cmds.length;
        if (action === 'up') {
          if (this.cmdIdx >= 2) this.cmdIdx -= 2;
          else {
            var col = this.cmdIdx % 2;
            var lastRowIdx = cmdLen - 1;
            this.cmdIdx = (lastRowIdx % 2 === col) ? lastRowIdx : Math.max(col, lastRowIdx - 1);
          }
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.cmdIdx = (this.cmdIdx + 2 < cmdLen) ? (this.cmdIdx + 2) : (this.cmdIdx % 2);
          TSG.Audio.playSFX('cursor');
        } else if (action === 'left' || action === 'right') {
          var pairIdx = this.cmdIdx % 2 === 0 ? this.cmdIdx + 1 : this.cmdIdx - 1;
          if (pairIdx < cmdLen) this.cmdIdx = pairIdx;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          if (manual && this.undoManualOrder()) return;
        } else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          if (manual) {
            // manualCommands: ['攻击', '防御', '计策', '道具', '总攻', '撤退']
            var curU = this.currentOrderUnit();
            if (!curU) return;
            if (this.cmdIdx === 0) {
              this.autoRound = false;
              this.pendingAction = { type: 'singleAttack', unit: curU };
              this.targetIdx = this.enemies.findIndex(function (e) { return e.soldiers > 0; });
              this.phase = 'targetEnemy';
            } else if (this.cmdIdx === 1) {
              this.autoRound = false;
              this.pushManualOrder({ side: 'ally', unit: curU, kind: 'defend', targetIdx: -1 });
            } else if (this.cmdIdx === 2) {
              this.subIdx = 0;
              this.phase = 'subSkill';
            } else if (this.cmdIdx === 3) {
              var itemsM = this.getUsableItems();
              if (itemsM.length === 0) this.pushMsg('囊中已无可用道具！', 'command');
              else { this.subIdx = 0; this.phase = 'subItem'; }
            } else if (this.cmdIdx === 4) {
              this.fillAllOutManualOrders();
            } else if (this.cmdIdx === 5) {
              var stRetM = this.getStrategist();
              var trRetM = (stRetM && TSG.getStrategistTrait) ? TSG.getStrategistTrait(stRetM) : null;
              if (this.isSiege) this.pushMsg('攻城决战，无路可退！', 'command');
              else if ((trRetM && trRetM.id === 'diplomat') || Math.random() < 0.68) {
                if (this.state) this.state.wildStreak = 0;
                if (TSG.Audio) TSG.Audio.playSFX('flee');
                this.finishBattle('fled');
              } else {
                this.manualOrders = [];
                this.orderIdx = 0;
                this.pushMsg('撤退受阻！', 'turnStep');
                this.roundQueue = this.enemies.filter(function (e) { return e.soldiers > 0; }).map(function (e) {
                  return { side: 'enemy', unit: e, kind: 'attack', targetIdx: -1 };
                });
              }
            } else if (this.cmdIdx === 6) {
              var fiM = this.enemies.findIndex(function (e) { return e.soldiers > 0; });
              this.inspectIdx = fiM >= 0 ? fiM : 0;
              this.phase = 'inspectEnemy';
            } else if (this.cmdIdx === 7) {
              this.subIdx = 0;
              this.phase = 'subForm';
            }
          } else {
            // squad commands: ['攻击', '总攻', '计策', '阵型', '道具', '撤退']
            if (this.cmdIdx === 0) {
              this.autoRound = false;
              this.pendingAction = { type: 'singleAttack' };
              this.targetIdx = this.enemies.findIndex(function (e) { return e.soldiers > 0; });
              this.phase = 'targetEnemy';
            } else if (this.cmdIdx === 4) {
              this.autoRound = true;
              this.queueRound({ type: 'allOut' });
            } else if (this.cmdIdx === 2) {
              this.subIdx = 0;
              this.phase = 'subSkill';
            } else if (this.cmdIdx === 1) {
              this.subIdx = 0;
              this.phase = 'subForm';
            } else if (this.cmdIdx === 3) {
              var items = this.getUsableItems();
              if (items.length === 0) this.pushMsg('囊中已无可用道具！', 'command');
              else { this.subIdx = 0; this.phase = 'subItem'; }
            } else if (this.cmdIdx === 5) {
              var stRetS = this.getStrategist();
              var trRetS = (stRetS && TSG.getStrategistTrait) ? TSG.getStrategistTrait(stRetS) : null;
              if (this.isSiege) this.pushMsg('攻城决战，无路可退！', 'command');
              else if ((trRetS && trRetS.id === 'diplomat') || Math.random() < 0.68) {
                if (this.state) this.state.wildStreak = 0;
                if (TSG.Audio) TSG.Audio.playSFX('flee');
                this.finishBattle('fled');
              } else {
                this.pushMsg('撤退受阻！', 'turnStep');
                this.roundQueue = this.enemies.filter(function (e) { return e.soldiers > 0; }).map(function (e) {
                  return { side: 'enemy', unit: e, kind: 'attack', targetIdx: -1 };
                });
              }
            } else if (this.cmdIdx === 6) {
              var fiS = this.enemies.findIndex(function (e) { return e.soldiers > 0; });
              this.inspectIdx = fiS >= 0 ? fiS : 0;
              this.phase = 'inspectEnemy';
            }
          }
        }
        return;
      }

      if (this.phase === 'subSkill') {
        var skills = this.getAvailableSkills();
        var availSp = manual ? this.getAvailableSP() : this.state.sp;
        if(action==='up'||action==='down'){
          var col=this.subIdx%2,nRows=Math.ceil((skills.length-col)/2);
          this.subIdx=col+2*((Math.floor(this.subIdx/2)+(action==='up'?-1:1)+nRows)%nRows);
          TSG.Audio.playSFX('cursor');
        }
        else if (action === 'cancel') { this.phase = 'command'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var sk = skills[this.subIdx];
          var cost = this.getSkillCost(sk);
          if (availSp < cost) { this.pushMsg('策略点不足（需要 ' + cost + '）！', 'subSkill'); return; }
          TSG.Audio.playSFX('confirm');
          var skUnit = manual ? this.currentOrderUnit() : null;
          if (sk.target === 'enemy_one') {
            this.pendingAction = { type: 'skill', skill: sk, unit: skUnit };
            this.targetIdx = this.enemies.findIndex(function (e) { return e.soldiers > 0; });
            this.phase = 'targetEnemy';
          } else if (sk.target === 'ally_one') {
            var paSk = { type: 'skill', skill: sk, unit: skUnit };
            var firstAllySk = this.findFirstValidAllyIdx(paSk);
            if (firstAllySk < 0) {
              this.pushMsg('暂无可施展目标！', 'subSkill');
              return;
            }
            this.pendingAction = paSk;
            this.targetIdx = firstAllySk;
            this.phase = 'targetAlly';
          } else if (manual) {
            this.pushManualOrder({ side: 'ally', unit: skUnit, kind: 'skill', skill: sk, targetIdx: 0 });
          } else {
            this.queueRound({ type: 'skill', skill: sk, targetIdx: 0 });
          }
        }
        return;
      }

      if (this.phase === 'subForm') {
        var forms = this.getAvailableFormations();
        if (action==='left'||action==='right'){this.subIdx=(this.subIdx+(action==='left'?-1:1)+forms.length)%forms.length;return;}
        if(action==='up'||action==='down'){
          const col=this.subIdx%2,rows=Math.ceil((forms.length-col)/2);
          this.subIdx=col+2*((Math.floor(this.subIdx/2)+(action==='up'?-1:1)+rows)%rows);
          TSG.Audio.playSFX('cursor');
        }
        else if (action === 'cancel') { this.phase = 'command'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var fm = forms[this.subIdx];
          var fGate = TSG.canUseFormation ? TSG.canUseFormation(this.state, fm.id) : { ok: true };
          if (!fGate.ok) {
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            this.pushMsg(fGate.reason, 'subForm');
            return;
          }
          var result=TSG.castFormation(this.state,fm);
          if(!result.ok){this.pushMsg(result.reason,'subForm');return}
          TSG.Audio.playSFX('confirm');this.phase='command';
          TSG.Game.toast?.(result.reason);
        }
        return;
      }

      if (this.phase === 'subItem') {
        var list = this.getUsableItems();
        if(action==='up'||action==='down'){
          var itemCol=this.subIdx%2,rows=Math.ceil((list.length-itemCol)/2);
          if(rows>0)this.subIdx=itemCol+2*((Math.floor(this.subIdx/2)+(action==='up'?-1:1)+rows)%rows);
          TSG.Audio.playSFX('cursor');
        }
        else if (action === 'cancel') { this.phase = 'command'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var pick = list[this.subIdx];
          TSG.Audio.playSFX('confirm');
          var itUnit = manual ? this.currentOrderUnit() : null;
          if (pick.item.effect === 'heal' || pick.item.effect === 'revive' || pick.item.effect === 'decoy') {
            var paIt = { type: 'item', itemId: pick.id, unit: itUnit };
            var firstAllyIt = this.findFirstValidAllyIdx(paIt);
            if (firstAllyIt < 0) {
              this.pushMsg(pick.item.effect === 'revive' ? '我军无人阵亡，无需使用招魂丹！' : '暂无存活目标！', 'subItem');
              return;
            }
            this.pendingAction = paIt;
            this.targetIdx = firstAllyIt;
            this.phase = 'targetAlly';
          } else if (pick.item.effect === 'armorBreak') {
            this.pendingAction = { type: 'item', itemId: pick.id, unit: itUnit };
            this.targetIdx = Math.max(0, this.enemies.findIndex(function (e) { return e.soldiers > 0; }));
            this.phase = 'targetEnemy';
          } else if (manual) {
            this.pushManualOrder({ side: 'ally', unit: itUnit, kind: 'item', itemId: pick.id, targetIdx: 0 });
          } else {
            this.queueRound({ type: 'item', itemId: pick.id, targetIdx: 0 });
          }
        }
        return;
      }

      if (this.phase === 'targetEnemy') {
        if (action === 'up' || action === 'down') {
          var eLen = this.enemies ? this.enemies.length : 0;
          var eStep = action === 'up' ? -1 : 1;
          var foundEnemy = false;
          for (var ei = 0; ei < eLen; ei++) {
            this.targetIdx = (Math.max(0, this.targetIdx) + eStep + eLen) % eLen;
            if (this.enemies[this.targetIdx] && this.enemies[this.targetIdx].soldiers > 0) {
              foundEnemy = true;
              break;
            }
          }
          if (!foundEnemy) {
            this.phase = 'command';
            return;
          }
          TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          this.phase = (this.pendingAction && this.pendingAction.type === 'skill') ? 'subSkill'
            : ((this.pendingAction && this.pendingAction.type === 'item') ? 'subItem' : 'command');
          TSG.Audio.playSFX('cancel');
        }
        else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          var pa = this.pendingAction;
          pa.targetIdx = this.targetIdx;
          if (manual) {
            var kindM = pa.type === 'singleAttack' ? 'attack' : pa.type;
            this.pushManualOrder({ side: 'ally', unit: pa.unit || this.currentOrderUnit(), kind: kindM, skill: pa.skill, itemId: pa.itemId, targetIdx: pa.targetIdx });
          } else {
            this.queueRound(pa);
          }
        }
        return;
      }

      if (this.phase === 'targetAlly') {
        var partyLen = front(this.state).length;
        if (action === 'up' || action === 'down') {
          var stepDir = action === 'up' ? -1 : 1;
          var nextIdx = this.targetIdx;
          for (var ti = 0; ti < partyLen; ti++) {
            nextIdx = (nextIdx + stepDir + partyLen) % partyLen;
            if (this.isValidAllyTarget(nextIdx, this.pendingAction)) {
              this.targetIdx = nextIdx;
              break;
            }
          }
          TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          this.phase = (this.pendingAction && this.pendingAction.type === 'skill') ? 'subSkill'
            : ((this.pendingAction && this.pendingAction.type === 'item') ? 'subItem' : 'command');
          TSG.Audio.playSFX('cancel');
        }
        else if (action === 'confirm') {
          if (!this.isValidAllyTarget(this.targetIdx, this.pendingAction)) {
            TSG.Audio.playSFX('cancel');
            return;
          }
          TSG.Audio.playSFX('confirm');
          var pa2 = this.pendingAction;
          pa2.targetIdx = this.targetIdx;
          if (manual) {
            this.pushManualOrder({ side: 'ally', unit: pa2.unit || this.currentOrderUnit(), kind: pa2.type, skill: pa2.skill, itemId: pa2.itemId, targetIdx: pa2.targetIdx });
          } else {
            this.queueRound(pa2);
          }
        }
        return;
      }

      if (this.phase === 'recruit') {
        if(this.pendingRecruits[0]?.amnesty){
          if(action==='up'||action==='down')this.recruitIdx=1-this.recruitIdx;
          if(action==='confirm'){
            if(!this.recruitIdx)this.tryRecruit(false);
            else{
              const g=this.pendingRecruits.shift();
              this.pushMsg(g.name+'解甲归乡。',this.pendingRecruits.length?'recruit':'finishWin');
            }
          }
          return;
        }
        if (action === 'up') { this.recruitIdx = (this.recruitIdx + 2) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.recruitIdx = (this.recruitIdx + 1) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          if (this.recruitIdx === 0) this.tryRecruit(false);
          else if (this.recruitIdx === 1) this.tryRecruit(true);
          else {
            var released = this.pendingRecruits.shift();
            TSG.changeGold(this.state, 80, '战利');
            this.pushMsg('释放了 ' + released.name + '，获赠盘缠 80 金。', this.pendingRecruits.length > 0 ? 'recruit' : 'finishWin');
          }
        }
      }
    },

    handleMove: function (x, y) {
      if (!this.active || !this.uiRects) return false;
      for (var i = this.uiRects.length - 1; i >= 0; i--) {
        var r = this.uiRects[i];
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (r.kind === 'enemy' && this.phase === 'targetEnemy' && this.enemies[r.idx] && this.enemies[r.idx].soldiers > 0) {
            this.targetIdx = r.idx;
            return true;
          }
          if (r.kind === 'ally' && this.phase === 'targetAlly' && this.isValidAllyTarget(r.idx, this.pendingAction)) {
            this.targetIdx = r.idx;
            return true;
          }
          if (r.kind === 'sub' && (this.phase === 'subSkill' || this.phase === 'subForm' || this.phase === 'subItem')) {
            this.subIdx = r.idx;
            return true;
          }
          if (r.kind === 'cmd' && this.phase === 'command') {
            this.cmdIdx = r.idx;
            return true;
          }
          if (r.kind === 'inspect' && this.phase === 'inspectEnemy') {
            this.inspectIdx = r.idx;
            return true;
          }
          if (r.kind === 'recruit' && this.phase === 'recruit') {
            this.recruitIdx = r.idx;
            return true;
          }
          if (r.kind === 'toggleLog' || r.kind === 'toggleMode' || r.kind === 'message') {
            return true;
          }
        }
      }
      return false;
    },

    handleClick: function (x, y) {
      if (!this.active || !this.uiRects) return false;
      if (this.phase === 'prelude') {
        this.advancePrelude();
        return true;
      }
      if (this.phase === 'openDialogue') {
        this.handleKey('confirm');
        return true;
      }
      if (this.logOpen) {
        this.logOpen = false;
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cancel');
        return true;
      }
      for (var i = this.uiRects.length - 1; i >= 0; i--) {
        var r = this.uiRects[i];
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (r.kind === 'toggleLog') {
            this.handleKey('log');
            return true;
          } else if (r.kind === 'toggleSpeed') {
            TSG.CONFIG.BATTLE_SPEED = TSG.CONFIG.BATTLE_SPEED === 2 ? 1 : 2;
            if (TSG.SETTINGS) TSG.SETTINGS.battleSpeed = TSG.CONFIG.BATTLE_SPEED;
            if (TSG.Game && TSG.Game.saveSettingsNow) TSG.Game.saveSettingsNow();
            if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
            return true;
          } else if (r.kind === 'toggleMode') {
            this.toggleCommandMode();
            return true;
          } else if (r.kind === 'message') {
            this.advanceMessage(true);
            return true;
          } else if (r.kind === 'subBack' && (this.phase === 'subSkill' || this.phase === 'subForm' || this.phase === 'subItem' || this.phase === 'targetEnemy' || this.phase === 'targetAlly')) {
            this.handleKey('cancel');
            return true;
          } else if (r.kind === 'inspectClose' && this.phase === 'inspectEnemy') {
            this.phase = 'command';
            if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cancel');
            return true;
          } else if (r.kind === 'inspect' && this.phase === 'inspectEnemy') {
            this.inspectIdx = r.idx;
            if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
            return true;
          } else if (r.kind === 'cmd' && this.phase === 'command') {
            this.cmdIdx = r.idx;
            this.handleKey('confirm');
            return true;
          } else if (r.kind === 'sub' && (this.phase === 'subSkill' || this.phase === 'subForm' || this.phase === 'subItem')) {
            this.subIdx = r.idx;
            this.handleKey('confirm');
            return true;
          } else if (r.kind === 'enemy' && this.phase === 'targetEnemy') {
            if (this.enemies[r.idx] && this.enemies[r.idx].soldiers > 0) {
              this.targetIdx = r.idx;
              this.handleKey('confirm');
              return true;
            }
          } else if (r.kind === 'ally' && this.phase === 'targetAlly') {
            if (this.isValidAllyTarget(r.idx, this.pendingAction)) {
              this.targetIdx = r.idx;
              this.handleKey('confirm');
              return true;
            }
          } else if (r.kind === 'recruit' && this.phase === 'recruit') {
            this.recruitIdx = r.idx;
            this.handleKey('confirm');
            return true;
          }
        }
      }
      // 移动端防卡死兜底：结算/消息/升级/败北阶段轻触任意位置均可继续推进
      if (this.phase === 'message' || this.phase === 'victory' || this.phase === 'defeat' || this.phase === 'levelUp' || this.phase === 'prologueDefeat') {
        this.handleKey('confirm');
        return true;
      }
      return false;
    },

    resultTrim: function(ctx,x,y,w) {
      ctx.fillStyle='#B83B2A';
      ctx.fillRect(x+5,y+4,w-10,5);
      ctx.fillStyle='#C8A252';
      ctx.fillRect(x+5,y+9,w-10,1);
      for(const dx of [16,w-32,w/2-8])ctx.fillRect(x+dx,y+3,16,8);
    },

    drawRewards: function(ctx,y,r,letters) {
      const ren=R();
      this.resultTrim(ctx,12,y,936);
      const elapsed=this.state?.journey?.still?1:this.msgQueue[0]?.elapsed||0;
      const columns=[
        ['克敌 · 经验','+'+Math.floor(r.expGain*Math.min(1,elapsed*3))],
        ['战利品','黄金 +'+Math.floor(r.goldGain*Math.min(1,elapsed*3))+(r.dropMsg||'')],
        ['升级',r.leveled.join('、')||r.expHint||'无升级']
      ];
      columns.forEach(([title,value],i)=>{
        ctx.save();
        const p=Math.min(1,Math.max(0,(elapsed-i*.09)*4));
        ctx.translate(0,9*(1-p));ctx.globalAlpha=.5+.5*p;
        const x=34+[0,190,508][i],w=[190,318,390][i];
        ctx.fillStyle=i===0?'#632a20':'#203932';
        ctx.fillRect(x,y+20,w-8,27);
        ren.drawText(ctx,title,x+12,y+25,'#ffdb8d',15,'left',true);
        ren.drawText(ctx,value,x+12,y+61,'#fff0ce',17,'left',true,w-28);
        ctx.restore();
      });
      const note=(r.streakMsg||'')+(r.deed?'  【战功】'+r.deed:'');
      ren.drawText(ctx,note.slice(0,letters),44,y+101,'#99dfbf',15,'left',true,830);
    },

    render: function (ctx) {
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
      var ren = R();
      const still = !!this.state.journey?.still;
      var time = still ? 0 : Date.now();
      var boxY = H - 156;
      var boxH = 144;
      var leftW = 320;
      var rightX = leftW + 24;
      var rightW = W - rightX - 12;
      this.uiRects.length = 0;

      ctx.save();
      if (!still && this.shakeTimer > 0 && this.shakeMag > 0) {
        var reducedShake = !!(TSG.Game && TSG.Game.settings && TSG.Game.settings.reducedShake);
        if (TSG.BattleVFX && typeof TSG.BattleVFX.getShakeOffset === 'function') {
          var shk = TSG.BattleVFX.getShakeOffset(this.shakeTimer * 1000, this.shakeMag >= 5, reducedShake);
          ctx.translate(Math.round(shk.x), Math.round(shk.y));
        } else if (!reducedShake) {
          ctx.translate(Math.round((Math.random() - 0.5) * this.shakeMag * 2), Math.round((Math.random() - 0.5) * this.shakeMag * 2));
        }
      }

      // 分层像素战场背景（优先 5 大标志性战役专属背景，缺图静默回退程序化背景）
      if (ren.drawBattleBackdrop) {
        ren.drawBattleBackdrop(ctx, W, H, this.bgType || (this.dungeonId ? 'cave' : (this.isSiege ? 'siege' : 'plain')), time, this.bgType === 'cave',
          this.landmarkBgKey || (this.terrain?.id==='mountain'?'battle_mountain':this.battleSceneRoute?.bgKey),this.townId);
      } else {
        ctx.fillStyle = '#1b3528';
        ctx.fillRect(0, 0, W, H);
      }
      const landmark=this.subBoss?.key||this.townId;
      if(['hulao','chibi','maicheng_breakout','yiling'].includes(landmark)){
        const tick=still?0:Math.floor(time/155);
        ctx.save();ctx.globalAlpha=.82;
        for(let i=0;i<14;i++){
          const x=i*73+6;
          if(landmark==='hulao'){
            ctx.fillStyle='#382932';ctx.fillRect(x,106,3,44);
            ctx.fillStyle='#b24129';ctx.fillRect(x+3,108,19,12);ctx.fillRect(x+22,108+(tick+i)%3,8,9);
          }else if(landmark==='maicheng_breakout'){
            ctx.fillStyle='#b2c9ce';ctx.fillRect((x+tick*2)%W,92+(i*43+tick*3)%102,3,3);
            ctx.fillStyle='#3d556343';ctx.fillRect(x,105,73,96);
          }else if(landmark==='chibi'&&!this.triggeredEvents.chibi_fire){
            ctx.fillStyle='#292738';ctx.fillRect(x,128+i%3*8,39,6);ctx.fillRect(x+17,103,2,28);
            ctx.fillStyle='#c9b496';for(let j=0;j<5;j++)ctx.fillRect(x+9-j,107+j*4,13+2*j,4);
          }else if(landmark==='chibi'||this.turnNum>=3){
            for(let j=0;j<7;j++){
              ctx.fillStyle=j%2?'#d35029':'#ffa83c';const h=8+(i*17+j*7+tick*9)%24;
              ctx.fillRect(x+5*j,154-h,5,h);
            }
          }else{
            ctx.fillStyle='#b3824a';for(let j=0;j<7;j++)ctx.fillRect(x+18-j*3,120+j*4,6+j*6,4);
            ctx.fillStyle='#493429';ctx.fillRect(x+17,138,8,11);
          }
        }
        ctx.restore();
      }
      const beforeFire = this.townId === 'chibi' && !this.triggeredEvents.chibi_fire;
      if (beforeFire) {
        ctx.fillStyle = '#0a223a88';
        ctx.fillRect(0,0,W,194);
        for(let i=0;i<8;i++){
          ctx.fillStyle='rgba(10,34,58,'+(.53-.06*i)+')';
          ctx.fillRect(0,194+i*18,W,18);
        }
      }
      if (this.bgType === 'water' || this.terrain?.id==='water') {
        // Join adjacent planks, leaving an open waterline under sailors.
        const onDeck=u=>u?.soldiers>0 && this.getTroopOf(u)!=='nav';
        const fleet=(units,dir,position)=>units.forEach((unit,i)=>{
          if(!onDeck(unit))return;
          const p=position.call(this,i);
          const next=onDeck(units[i+1])?position.call(this,i+1):null;
          ren.drawDeck(ctx,p.x,p.y+25,dir,next);
        });
        fleet(front(this.state),1,this.getAllyPos);
        fleet(this.enemies,-1,this.getEnemyPos);
      }
      if (ren.drawWeatherFX) {
        ren.drawWeatherFX(ctx, W, H, this.weather, time);
      }
      if (!still && !beforeFire && this.ambientParticlePreset && ren.drawLandmarkParticles) {
        ren.drawLandmarkParticles(ctx, W, H, this.ambientParticlePreset, time);
      }

      // Task 18.8 · 移除全场阵型光环，仅大将单位展示克制底座金环与专属特效

      // 双方阵名与全席修正共享纵向空间。
      ren.drawBox(ctx, 12, 8, W - 24, 42);
      var st = this.getStrategist();
      var stTraitTop = (st && TSG.getStrategistTrait) ? TSG.getStrategistTrait(st) : null;
      var maxSp = TSG.getMaxSP(st, this.state);
      var form = this.getEffectiveFormation();
      var wObj = this.getWeatherObj();
      const allies=formationStats(form,null,front(this.state).length);
      const foes=formationStats(TSG.FORMATIONS[this.enemyFormation],this.enemyFormations[this.enemyFormation],this.enemies.length);
      ren.drawText(ctx,'阵:'+form.name,24,allies.label?13:21,C.gold,13,'left',true,90);
      if(allies.label)ren.battleText(ctx,allies.label,24,30,'#a5e3ce',12,'left',true,90);
      ren.battleText(ctx,'大将 '+(this.getCommander('ally')?.name||'—'),120,13,C.gold,12,'left',true,106);
      ren.battleText(ctx,'军师 '+(st?.name||'—'),120,30,'#a6dfef',12,'left',true,106);
      const reserved=this.isManualMode()?this.getReservedSP():0;
      if(reserved)ren.drawText(ctx,'已排 '+reserved,232,30,C.gold,11);
      ren.drawText(ctx, reserved?'可用 '+this.getAvailableSP():'SP:' + this.state.sp + '/' + maxSp, 232, reserved?12:21, maxSp > 0 && this.state.sp <= maxSp/4 ? '#ffae84' : '#a6dfef', 13,'left',false,78);
      var wTag = this.getWeatherShort() + (this.enemyBlindTurns > 0 ? ('·盲' + this.enemyBlindTurns) : '');
      const weatherColor=wObj.color||'#f4d18c';
      ctx.fillStyle='#172026';
      ctx.fillRect(314,16,55,26);
      ctx.fillStyle=weatherColor;
      ctx.fillRect(314,16,3,26);
      ren.battleText(ctx,wTag,343,22,weatherColor,13,'center',true,45);

      var mVal = typeof this.morale === 'number' ? this.morale : 50;
      if (ren.drawMoraleBar) {
        ren.drawMoraleBar(ctx, 376, 21, 124, mVal, { h: 16, time, faction:this.state.factionId || front(this.state)[0]?.faction });
      } else {
        ren.drawText(ctx, '士气 ' + mVal, 376, 21, '#E6DEC8', 12, 'left', true);
      }
      // S8 · 士气条旁合一呈现「骄兵 / 哀兵」极简状态微标（改读真实 Hubris 与 Buffs API）
      var hubrisVal = (TSG.Hubris && typeof TSG.Hubris.getValue === 'function') ? TSG.Hubris.getValue(this.state) : ((this.state && this.state.hubris) || 0);
      var hasAibingNow = !!(TSG.Buffs && typeof TSG.Buffs.has === 'function' && TSG.Buffs.has(this.state, 'aibing_bisheng'));
      if (hasAibingNow || hubrisVal >= 90) {
        ren.drawText(ctx, hasAibingNow ? '哀' : '骄', 503, 21, hasAibingNow ? '#7dffab' : '#ff8c7a', 11, 'center', true);
      }

      var trLabel = this.terrain ? this.terrain.name : '平原';
      var efLabel = (this.enemyFormation !== 'balanced' && this.isSiege && this.enemyFormations && this.enemyFormations[this.enemyFormation]) ? ('·' + this.enemyFormations[this.enemyFormation].name) : '';
      var fieldLabel = this.dungeonId ? '地宫' : (this.isSiege ? '攻城' : '野战');
      if (this.subBoss) {
        fieldLabel = this.subBoss.kind;
        if (this.subBoss.waves) fieldLabel = '五关 ' + (this.frontPhase.wave + 1) + '/3';
        if (this.frontPhase.flooded) fieldLabel = '汉水暴涨';
        if (this.frontPhase.risen) fieldLabel = this.frontPhase.surrender ? '心服' : '再起';
        if (this.subBoss.key === 'jiangzhou' && this.enemies.some(e => e.soldiers > 0 && e.ironStance > 0)) fieldLabel = '死守';
      }
      const encounter = fieldLabel + '[' + trLabel + ']' + efLabel;
      ren.drawText(ctx, encounter, W - 24, (typeof foes !== 'undefined' && foes && foes.label) ? 13 : 22, '#E6DEC8', 12, 'right', false, 240);
      if (typeof foes !== 'undefined' && foes && foes.label) ren.battleText(ctx, foes.label, W - 24, 30, '#a5e3ce', 12, 'right', true, 236);
      var manual = this.isManualMode();

      var logPillX = 576;
      var logPillW = 54;
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(logPillX, 17, logPillW, 24);
      ctx.strokeStyle = this.logOpen ? C.gold : '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(logPillX + 0.5, 17.5, logPillW - 1, 23);
      ren.drawText(ctx, '战报 L', logPillX + logPillW / 2, 22, this.logOpen ? C.gold : '#E6DEC8', 11, 'center', false);
      this.uiRects.push({ kind: 'toggleLog', x: logPillX, y: 17, w: logPillW, h: 24 });

      var spdPillX = 636;
      var spdPillW = 46;
      var isFast = TSG.CONFIG.BATTLE_SPEED === 2;
      ctx.fillStyle = isFast ? '#3b2e16' : '#0E0D0C';
      ctx.fillRect(spdPillX, 17, spdPillW, 24);
      ctx.strokeStyle = isFast ? C.gold : '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(spdPillX + 0.5, 17.5, spdPillW - 1, 23);
      ren.drawText(ctx, isFast ? '2x[V]' : '1x[V]', spdPillX + spdPillW / 2, 22, isFast ? C.gold : '#E6DEC8', 11, 'center', false);
      this.uiRects.push({ kind: 'toggleSpeed', x: spdPillX, y: 17, w: spdPillW, h: 24 });

      // Task 13.5 · 还原 FC 原版双方大将头像显示（锐利像素化渲染、零遮挡；openDialogue 期间隐藏避免与对话立绘重复）
      if (this.phase !== 'openDialogue') {
        var cmdRects = this.getCommanderPortraitRects();
        var allyLead = this.getCommander('ally');
        var enemyLead = this.getCommander('enemy');
        if (ctx.imageSmoothingEnabled !== undefined) ctx.imageSmoothingEnabled = false;
        ctx.fillStyle='#0d1115bd';
        ctx.fillRect(16,cmdRects.ally.y,246,64);
        ctx.fillRect(W-262,cmdRects.enemy.y,246,64);
        if (allyLead && ren.drawPortrait) {
          ren.drawPortrait(ctx, cmdRects.ally.x, cmdRects.ally.y, cmdRects.ally.size, allyLead, { breathAmp: 0 });
          ren.battleFrame(ctx,cmdRects.ally.x,cmdRects.ally.y,cmdRects.ally.size);
          var aLeadX = cmdRects.ally.x + cmdRects.ally.size + 10;
          ren.battleText(ctx, ranks[allyLead.id]?battleName(allyLead):'我军大将 · ' + allyLead.name, aLeadX, cmdRects.ally.y + 8, C.gold, 13, 'left', true);
          ren.battleText(ctx, 'Lv.' + allyLead.lv + '  在阵 ' + countAlive(front(this.state)) + ' / ' + front(this.state).length, aLeadX, cmdRects.ally.y + 30, '#E6DEC8', 12, 'left', false);
          if (this.shieldTurns > 0) {
            ren.battleText(ctx, '护盾 '+this.shieldTurns+' 回合', aLeadX, cmdRects.ally.y + 48, '#95dce9', 11, 'left', true);
          }
        }
        if (enemyLead && ren.drawPortrait) {
          ren.drawPortrait(ctx, cmdRects.enemy.x, cmdRects.enemy.y, cmdRects.enemy.size, enemyLead, { breathAmp: 0, flipX: false });
          ren.battleFrame(ctx,cmdRects.enemy.x,cmdRects.enemy.y,cmdRects.enemy.size);
          var eLeadX = cmdRects.enemy.x - 10;
          ren.battleText(ctx, ranks[enemyLead.id] ? battleName(enemyLead) : '敌军大将 · ' + enemyLead.name, eLeadX, cmdRects.enemy.y + 8, '#ff9477', 13, 'right', true);
          ren.battleText(ctx, 'Lv.' + enemyLead.lv + '  在阵 ' + countAlive(this.enemies) + ' / ' + this.enemies.length, eLeadX, cmdRects.enemy.y + 30, '#E6DEC8', 12, 'right', false);
          if (this.bossTelegraphTargetId && this.enemies[0] && this.enemies[0].soldiers > 0) {
            var lockId = this.bossTelegraphTargetId;
            var lockUnit = (front(this.state) || []).find(function (u) { return u && u.id === lockId; });
            if (lockUnit) {
              ren.battleText(ctx, '[锁定:' + lockUnit.name + ']', eLeadX, cmdRects.enemy.y + 50, '#ffd85a', 11, 'right', true);
            }
          }
        }
        if (this.thunderDue()) {
          ctx.fillStyle = '#0E0D0C';
          ctx.fillRect(W / 2 - 150, 54, 300, 22);
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 1;
          ctx.strokeRect(W / 2 - 149.5, 54.5, 299, 21);
          ren.battleText(ctx, '火矢将至！本回合防御可减伤', W / 2, 58, '#ffd85a', 12, 'center', true);
        }
      }

      if (this.phase === 'prelude') {
        this.renderPrelude(ctx);
        ctx.restore();
        return;
      }

      var allyCaveState = null;

      // 我方与敌方动作插值计算（蓄力后撤 → 冲锋残影/远程弹道 → 击退回弹）
      var self = this;
      var anim = this.actionAnim;
      var getAnimTransform = function (unit, side, basePos) {
        var dir = side === 'ally' ? 1 : -1;
        var offX = 0, offY = 0, isAtk = false, isAdv = false, isCast = false, glow = null;
        if (unit && unit.recoilTimer > 0) {
          offX += (unit.recoilDir || -dir) * 18 * Math.sin((unit.recoilTimer / 0.24) * Math.PI);
        }
        if (anim && anim.actor === unit) {
          var t = anim.t;
          if (anim.kind === 'melee') {
            var windEnd = 0.16;
            var hitT = anim.impactTime;
            var dur = anim.duration;
            var dx = (anim.targetPos.x - dir * 56) - basePos.x;
            var dy = anim.targetPos.y - basePos.y;
            if (t < windEnd) {
              var pw = t / windEnd;
              offX += -12 * dir * Math.sin(pw * Math.PI * 0.5);
              offY += -3 * pw;
              isAdv = true;
              isAtk = false;
            } else if (t < hitT) {
              var pd = (t - windEnd) / Math.max(0.01, hitT - windEnd);
              var ease = pd * (2 - pd);
              offX += dx * ease;
              offY += dy * ease - 14 * Math.sin(pd * Math.PI);
              isAdv = t < hitT * 0.7;
              isAtk = !isAdv;
            } else {
              var pr = Math.min(1, (t - hitT) / Math.max(0.01, dur - hitT));
              var easeR = 1 - pr * pr;
              offX += dx * easeR;
              offY += dy * easeR - 10 * Math.sin(pr * Math.PI);
              isAtk = pr < 0.3;
            }
          } else if (anim.kind === 'ranged') {
            if (t < 0.16) {
              offX += -8 * dir * (t / 0.16);
              isAdv = true;
            } else if (t < anim.impactTime + 0.08) {
              offX += 18 * dir;
              isAtk = true;
            } else {
              var prR = Math.min(1, (t - anim.impactTime - 0.08) / Math.max(0.01, anim.duration - anim.impactTime - 0.08));
              offX += 18 * dir * (1 - prR);
            }
          } else if (anim.kind === 'skill') {
            var stepOut = Math.sin(Math.min(1, t / Math.max(0.01, anim.duration)) * Math.PI);
            offX += 22 * dir * stepOut;
            glow = anim.fxColor || '#5A8F7B';
            isCast = true;
            isAtk = t >= 0.18 && t < anim.impactTime + 0.1;
          } else if (anim.kind === 'defend' || anim.kind === 'item') {
            glow = anim.fxColor || '#C8A252';
            isCast = anim.kind === 'item';
          }
        } else if (self.cutin?.replies && side==='ally' && ['liubei','guanyu','zhangfei'].includes(unit.id)) {
          const p=self.cutin.timer/self.cutin.duration;
          offX=22*Math.sin(Math.PI*p);
          isAdv=p<.35;
          isAtk=p>=.35 && p<.8;
        } else if (self.lungeUnit === unit && !anim) {
          offX += 38 * dir;
          isAtk = true;
        }
        return { offX: offX, offY: offY, attacking: isAtk, advancing: isAdv, casting: isCast, castGlow: glow };
      };

      var activeManualUnit = (manual && (this.phase === 'command' || this.phase === 'subSkill' || this.phase === 'subItem' || this.phase === 'targetEnemy' || this.phase === 'targetAlly'))
        ? this.currentOrderUnit() : null;
      function badge(unit,i,y,enemy){
        if(unit.soldiers<=0)return;
        const type=TSG.TROOP_TYPES[self.getTroopOf(unit)]||TSG.TROOP_TYPES.inf;
        const x=enemy?W-291:291;
        ctx.fillStyle='#1b1812ec';ctx.fillRect(x-13,y-12,26,24);
        ctx.fillStyle=type.color;ctx.fillRect(x-13,y+11,26,2);
        ren.battleText(ctx,type.short,x,y-8,type.color,14,'center',true);
      }
      function nameplate(u,i,y,enemy) {
        const x=enemy?W-200:14;
        const selected=self.phase===(enemy?'targetEnemy':'targetAlly') && self.targetIdx===i;
        const active=activeManualUnit===u && u.soldiers>0;
        const danger=u.soldiers>0 && u.soldiers<=u.maxSoldiers/4;
        ctx.fillStyle=selected?'#593c16ed':active?'#40321bef':danger?'#421b1bd9':'#0c1116c9';
        ctx.fillRect(x,y-22,186,44);
        ctx.fillStyle=selected||active?'#ffdb82':danger?'#ff694d':enemy?'#b76651':'#64b899';
        ctx.fillRect(enemy?x+183:x,y-22,3,44);
        if(selected||active){
          ctx.strokeStyle='#ffdb82';
          ctx.strokeRect(x+.5,y-21.5,185,43);
        }
        if(active) {
          ctx.fillStyle='#ffc55830';
          ctx.fillRect(x+3,y-21,182,23);
          ctx.fillStyle='#a83825';
          ctx.fillRect(x+8,y-18,18,17);
          ren.battleText(ctx,'令',x+17,y-16,'#fff1bc',12,'center',true);
        }
      }
      if (this.peopleAidActive) {
        const elapsed = Date.now()-this.peopleArrivedAt;
        for (let j=0;j<5;j++) {
          const progress = Math.min(1,Math.max(0,(elapsed-90*j)/680));
          const x = Math.round(-36+progress*(328+36*j));
          const y = 98+(j%2)*6;
          ren.drawPlayerSprite(ctx,x,y,'right',Math.floor(elapsed/160+j)%2,'#B99762',
            {id:'villager',color:['#83634a','#598575','#986644'][j%3]},progress<1,{roleKind:'villager'});
          ctx.fillStyle='#784322';ctx.fillRect(x+26,y+7,3,18);
          ctx.fillStyle='#ff942e';ctx.fillRect(x+24,y,7,10);
          ctx.fillStyle='#ffed85';ctx.fillRect(x+26,y-2+Math.floor(elapsed/150+j)%3,3,9);
        }
        ren.drawText(ctx,this.isPrologueBattle?'义军冲阵 · 敌军每回合损兵 35%':'乡民助阵 · 攻 +12%',622,106,'#FFDF92',14,'center',true);
      }
      var actorDrawQueue = [];
      front(this.state).forEach(function (g, i) {
        var pos = self.getAllyPos(i);
        var tf = getAnimTransform(g, 'ally', pos);
        if (activeManualUnit === g && g.soldiers > 0) {
          // 只在脚下标示当前行动者，保持骑兵轮廓可见。
          ctx.fillStyle=C.gold;
          ctx.fillRect(pos.x-24,pos.y+24,48,2);
          ctx.fillRect(pos.x-24,pos.y+20,3,4);
          ctx.fillRect(pos.x+21,pos.y+20,3,4);

        }
        if (anim && anim.actor === g && anim.kind === 'melee' && anim.t >= 0.16 && anim.t < anim.impactTime) {
          actorDrawQueue.push({ unit: g, side: 'ally', pos: pos, tf: tf, slot: i, caveState: allyCaveState });
        } else {
          ren.drawBattleUnit(ctx, pos.x, pos.y, g, 'ally', { isCommander: self.isCommanderUnit(g, 'ally'), flash: self.flashUnit === g || g.hitFlashTimer > 0, hitFlash: g.hitFlashTimer > 0, hurt: self.flashUnit === g || g.hitFlashTimer > 0 || g.recoilTimer > 0, lungeX: tf.offX, offsetY: tf.offY, attacking: tf.attacking, advancing: tf.advancing, casting: tf.casting, castGlow: tf.castGlow, slot: i, caveState: allyCaveState, troopType: g.troopType, weaponType: g.weaponType || (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(g) : 'sword') });
        }
        var hpColor = g.soldiers / g.maxSoldiers > 0.5 ? C.hpGreen : (g.soldiers / g.maxSoldiers > 0.25 ? C.hpYellow : C.hpRed);
        nameplate(g,i,pos.y,false);
        badge(g,i,pos.y,false);
        var isCmdA = self.isCommanderUnit(g, 'ally');
        var statusTag = (g.defending ? '[防]' : '') + (g.wounded ? '[伤]' : '') + (g.armorBreak > 0 ? '[减防]' : '') + (g.decoy ? '[替]' : '');

        ren.battleText(ctx, battleName(g) + ' Lv'+g.lv + (statusTag ? (' ' + statusTag) : ''), activeManualUnit===g?45:24, pos.y - 16, (activeManualUnit === g || isCmdA) ? C.gold : (g.soldiers > 0 ? C.text : '#777'), 13, 'left', true,activeManualUnit===g?149:170);
        var lowWarnA = (g.soldiers > 0 && g.soldiers / g.maxSoldiers <= 0.25) ? '▲' : '';
        ren.battleText(ctx, g.soldiers > 0 ? lowWarnA + g.soldiers + '/' + g.maxSoldiers : '败退', 24, pos.y + 6, lowWarnA ? '#ff8874' : (g.soldiers > 0 ? '#E6DEC8' : '#888'), 12,'left',!!lowWarnA,81);
        ren.drawBar(ctx, 110, pos.y + 8, 76, 8, g.soldiers / g.maxSoldiers, hpColor);

        self.uiRects.push({ kind: 'ally', idx: i, x: 16, y: pos.y - 26, w: 396, h: 52 });
      });

      // 敌方武将（Task 13.6/13.7 · 单层简洁血条 + 去彩色弱点角标）
      this.enemies.forEach(function (e, i) {
        var pos = self.getEnemyPos(i);
        var tf = getAnimTransform(e, 'enemy', pos);
        if (anim && anim.actor === e && anim.kind === 'melee' && anim.t >= 0.16 && anim.t < anim.impactTime) {
          actorDrawQueue.push({ unit: e, side: 'enemy', pos: pos, tf: tf, slot: i, caveState: null });
        } else {
          ren.drawBattleUnit(ctx, pos.x, pos.y, e, 'enemy', { isCommander: self.isCommanderUnit(e, 'enemy'), flash: self.flashUnit === e || e.hitFlashTimer > 0, hitFlash: e.hitFlashTimer > 0, hurt: self.flashUnit === e || e.hitFlashTimer > 0 || e.recoilTimer > 0, lungeX: tf.offX, offsetY: tf.offY, attacking: tf.attacking, advancing: tf.advancing, casting: tf.casting, castGlow: tf.castGlow, slot: i, troopType: e.troopType, weaponType: e.weaponType || (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(e) : 'sword') });
        }
        var hpColor = e.soldiers / e.maxSoldiers > 0.5 ? C.hpGreen : (e.soldiers / e.maxSoldiers > 0.25 ? C.hpYellow : C.hpRed);
        nameplate(e,i,pos.y,true);
        badge(e,i,pos.y,true);
        var isCmdE = self.isCommanderUnit(e, 'enemy');
        var abTag = (e.armorBreak > 0 || e.mDefBreak > 0) ? ('[减防' + Math.max(e.armorBreak || 0, e.mDefBreak || 0) + '] ') : '';
        var stTag = e.ironStance > 0 ? '[固守] ' : '';

        ren.battleText(ctx, abTag + stTag + battleName(e) + ' Lv'+e.lv, W - 30, pos.y - 16, isCmdE ? C.gold : (e.soldiers > 0 ? C.text : '#666'), 13, 'right', true,170);
        var lowWarnE = (e.soldiers > 0 && e.soldiers / e.maxSoldiers <= 0.25) ? '▲' : '';
        ren.battleText(ctx, e.soldiers > 0 ? lowWarnE + e.soldiers + '/' + e.maxSoldiers : '败退', W - 30, pos.y + 6, lowWarnE ? '#ff8874' : (e.soldiers > 0 ? '#E6DEC8' : '#888'), 12, 'right',!!lowWarnE,80);
        ren.drawBar(ctx, W - 190, pos.y + 8, 76, 8, e.soldiers / e.maxSoldiers, hpColor);
        if (self.phase === 'targetEnemy' && self.targetIdx === i) ren.drawMark(ctx,'target',pos.x-76,pos.y-16,Date.now());
        self.uiRects.push({ kind: 'enemy', idx: i, x: W - 412, y: pos.y - 26, w: 396, h: 52 });
      });

      // 置顶绘制近战冲锋主体与双残影
      actorDrawQueue.forEach(function (aq) {
        var dirG = aq.side === 'ally' ? 1 : -1;
        ren.drawBattleUnit(ctx, aq.pos.x, aq.pos.y, aq.unit, aq.side, { lungeX: aq.tf.offX - dirG * 34, offsetY: aq.tf.offY, attacking: true, alpha: 0.22, ghost: true, slot: aq.slot });
        ren.drawBattleUnit(ctx, aq.pos.x, aq.pos.y, aq.unit, aq.side, { lungeX: aq.tf.offX - dirG * 17, offsetY: aq.tf.offY, attacking: true, alpha: 0.42, ghost: true, slot: aq.slot });
        ren.drawBattleUnit(ctx, aq.pos.x, aq.pos.y, aq.unit, aq.side, { flash: self.flashUnit === aq.unit || aq.unit.hitFlashTimer > 0, hitFlash: aq.unit.hitFlashTimer > 0, hurt: self.flashUnit === aq.unit || aq.unit.hitFlashTimer > 0 || aq.unit.recoilTimer > 0, lungeX: aq.tf.offX, offsetY: aq.tf.offY, attacking: aq.tf.attacking, advancing: aq.tf.advancing, casting: aq.tf.casting, castGlow: aq.tf.castGlow, slot: aq.slot, caveState: aq.caveState, troopType: aq.unit.troopType, weaponType: aq.unit.weaponType || (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(aq.unit) : 'sword') });
      });

      // 仅远程普攻显示弹道
      if (anim && anim.projType) {
        var pStart = 0.16;
        var pEnd = anim.impactTime;
        if (anim.t >= pStart && anim.t <= pEnd) {
          var pp = (anim.t - pStart) / Math.max(0.01, pEnd - pStart);
          var pxProj = anim.actorPos.x + (anim.targetPos.x - anim.actorPos.x) * pp;
          var pyProj = anim.actorPos.y + (anim.targetPos.y - anim.actorPos.y) * pp - (anim.projType === 'arrow' ? 14 * Math.sin(pp * Math.PI) : 8 * Math.sin(pp * Math.PI));
          var dirP = anim.targetPos.x >= anim.actorPos.x ? 1 : -1;
          if (TSG.BattleVFX && typeof TSG.BattleVFX.drawProjectile === 'function') {
            TSG.BattleVFX.drawProjectile(ctx, {
              kind:anim.projType, color:anim.fxColor, progress:pp,
              sx:anim.actorPos.x,sy:anim.actorPos.y,tx:anim.targetPos.x,ty:anim.targetPos.y,
              arc:anim.projType==='arrow'?-14:-8
            });
          } else {
            ctx.save();
            if (anim.projType === 'arrow') {
              ctx.fillStyle = anim.fxColor || '#C8A252';
              ctx.fillRect(Math.round(pxProj - dirP * 14), Math.round(pyProj - 1), 20, 3);
              ctx.fillStyle = '#E6DEC8';
              ctx.fillRect(Math.round(pxProj + dirP * 4), Math.round(pyProj - 2), 6, 5);
            } else {
              ctx.fillStyle = anim.fxColor || '#5A8F7B';
              ctx.fillRect(Math.round(pxProj - 6), Math.round(pyProj - 6), 12, 12);
              ctx.fillStyle = '#E6DEC8';
              ctx.fillRect(Math.round(pxProj - 2), Math.round(pyProj - 2), 4, 4);
            }
            ctx.restore();
          }
        }
      }

      if (this.fx?.targets) {
        for (const pos of this.fx.targets) ren.drawSpellFX(ctx, {...this.fx, x:pos.x, y:pos.y, still});
      } else if (this.fx?.chain) {
        this.enemies.forEach((unit,i)=>{
          const pos=self.getEnemyPos(i);
          ren.drawSpellFX(ctx,{...self.fx,x:pos.x,y:pos.y,still});
        });
      } else if (this.fx) ren.drawSpellFX(ctx, {...this.fx,still});

      // 伤害飘字（防重叠错峰 + 暗墨托底胶囊 + 弹出缩放）
      this.floatingTexts.forEach(function (ft) {
        if (ft.delay > 0) return;
        var ratio = ft.life / ft.maxLife;
        var alpha = ratio > 0.3 ? 1 : Math.max(0, ratio / 0.3);
        var age = ft.age || 0;
        var pop = !still && age < 0.10 ? (1.16 - 0.16 * (age / 0.10)) : 1;
        var fsz = ft.size || 18;
        var pillW = ft.estW || (fsz * 2 + 12);
        var pillH = ft.estH || (fsz + 6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.round(ft.x), Math.round(ft.y));
        if (pop !== 1) ctx.scale(pop, pop);
        ctx.fillStyle = ft.text.startsWith('▲')?'#552410f5':ft.text.startsWith('▼')?'#103451f5':'#0e0d0ce8';
        ctx.fillRect(Math.round(-pillW / 2), Math.round(-pillH / 2), pillW, pillH);
        ctx.fillStyle=ft.color || C.text;
        ctx.fillRect(Math.round(-pillW/2),Math.round(-pillH/2),2,pillH);
        const inkColor=ft.color==='#B83B2A'?'#ff8874':ft.color==='#5A8F7B'?'#94f2c9':ft.color;
        ren.battleText(ctx,ft.text,0,Math.round(-fsz/2),inkColor,fsz,'center',true,pillW-10);
        ctx.restore();
      });

      ctx.restore();
      // 战场背景与双方精灵（含 *_2f.png）已完成绘制，标记供 on_battle_open 校验
      this._battleSceneRenderedBeforeOpenDialogue = true;

      // 底部操作框（不随震屏抖动）
      var cmds = manual ? this.manualCommands : this.commands;
      var recordMenuRects = function (kind, mx, my, mw, count, lineH, cols) {
        var c = cols || 1;
        var cw = Math.floor((mw - 28) / c);
        for (var ri = 0; ri < count; ri++) {
          var row = Math.floor(ri / c);
          var col = ri % c;
          self.uiRects.push({ kind: kind, idx: ri+(offsetSk||0), x: mx + 12 + col * cw, y: my + 8 + row * lineH, w: cw, h: lineH });
        }
      };

      if (this.phase === 'openDialogue') {
        var ob = this.openDialogueQueue[this.openDialogueIdx] || { speaker: '旁白', text: '' };
        ren.drawBox(ctx, 12, boxY, W - 24, boxH, C.gold);
        var obSpeaker = (TSG.Assets && TSG.Assets.resolveSpeaker) ? TSG.Assets.resolveSpeaker(ob.portraitId || ob.speaker) : null;
        if(!obSpeaker && ob.portraitId)obSpeaker={id:ob.portraitId,name:ob.speaker};
        var obHasPortrait=!!(obSpeaker&&ren.drawPortrait);
        if(obHasPortrait)TSG.Staging.portrait(ctx,ren,obSpeaker,28,boxY+24,96,ob.text,ob.time);
        const meta=this.openDialogueMeta||{};
        const special=(meta.rivalId||meta.triggerId)&&this.openDialogueIdx>=this.openDialogueQueue.length-2;
        const heading=!special?'阵 前':meta.rivalId?'故 人 相 逢':meta.kind==='partySynergy'?'同 袍':'交 锋';
        ren.drawText(ctx,heading,W/2,boxY+18,C.gold,15,'center',true);
        ren.drawText(ctx,'跳过本段 »',W-130,boxY+18,C.gold,15,'center',true);
        const visible=ob.text?.slice(0,ob.count??0)||'';
        var obTextX = obHasPortrait ? 142 : 34;
        var obTextW = W - obTextX - 42;
        var obTitle = '【' + (ranks[ob.portraitId]?battleName({id:ob.portraitId,name:ob.speaker}):ob.speaker || '旁白') + '】';
        ren.drawText(ctx, obTitle, obTextX, boxY + 18, C.gold, 15, 'left', true);
        ren.drawText(ctx, (this.openDialogueIdx + 1) + ' / ' + this.openDialogueQueue.length, W - 34, boxY + 20, C.dim, 12, 'right', false);
        if (ren.drawWrappedText) {
          ren.drawWrappedText(ctx, visible, obTextX, boxY + 50, obTextW, 26, C.text, 17, false);
        } else {
          ren.drawText(ctx, visible, obTextX, boxY + 54, C.text, 17, 'left', false);
        }
        if (Math.floor(Date.now() / 320) % 2 === 0) {
          ren.drawText(ctx, '▼', W - 40, boxY + 108, C.gold, 15, 'center', true);
        }
        this.uiRects.push({ kind: 'openDialogue', x: 0, y: 0, w: W, h: H });
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          TSG.UIHitbox.register('battle_open_dialogue', 0, 0, W, H, function () {
            if(self.phase==='openDialogue')self.handleKey('confirm');
          });
          TSG.UIHitbox.register('battle_dialogue_skip',W-193,boxY+4,124,44,()=>{
            if(self.phase==='openDialogue')self.handleKey('cancel');
          });
        }
      } else if (this.phase === 'inspectEnemy') {
        var eList = this.enemies || [];
        var eLabels = eList.map(function (en) {
          return en.name + ' Lv' + en.lv + (en.soldiers <= 0 ? ' [退]' : '');
        });
        ren.drawMenu(ctx, 12, boxY, leftW, boxH, eLabels, this.inspectIdx, { cols: 1, lineH: 25, size: 13 });
        recordMenuRects('inspect', 12, boxY, leftW, eLabels.length, 25, 1);
        ren.drawBox(ctx, rightX, boxY, rightW, boxH, C.gold);
        var ie = eList[this.inspectIdx] || eList[0];
        if (ie) {
          var ieType = this.getTroopOf(ie);
          var ieMeta = (TSG.TROOP_TYPES && TSG.TROOP_TYPES[ieType]) || { name: '步兵' };
          var ieWInfo = this.getUnitWeaponInfo(ie);
          var ieWName = (ieWInfo && ieWInfo.def && ieWInfo.def.name) || '兵器';
          if (ren.drawPortrait) ren.drawPortrait(ctx, rightX + 18, boxY + 22, 84, ie, { breathAmp: 0 });
          ren.drawText(ctx, (this.isCommanderUnit(ie, 'enemy') ? '[大将] ' : '') + ie.name + '  Lv.' + ie.lv, rightX + 118, boxY + 18, C.gold, 16, 'left', true);
          ren.drawText(ctx, '兵力 ' + ie.soldiers + '/' + ie.maxSoldiers + '   兵种:' + ieMeta.name + '   兵器:' + ieWName, rightX + 118, boxY + 48, '#E6DEC8', 13, 'left', false);
          ren.drawText(ctx, '武 ' + ie.str + '   智 ' + ie.int + '   速 ' + ie.spd + ((ie.armorBreak > 0 || ie.mDefBreak > 0) ? '   [减防中]' : ''), rightX + 118, boxY + 74, '#5A8F7B', 13, 'left', true);
          ren.drawText(ctx, ie.bio || '敌军部将。', rightX + 118, boxY + 100, '#A89F8D', 12, 'left', false);
        }
        ren.drawText(ctx, '[X / 点击返回]', W - 26, boxY + 18, '#A89F8D', 12, 'right', false);
        this.uiRects.push({ kind: 'inspectClose', x: W - 140, y: boxY + 8, w: 120, h: 32 });
      } else if (this.phase === 'command' || this.phase === 'targetEnemy' || this.phase === 'targetAlly') {
        ren.drawMenu(ctx, 12, boxY, leftW, boxH, cmds.map(c=>manual&&c==="总攻"?"余将总攻":c==="撤退"&&this.isSiege?{label:"不可撤",disabled:true}:c), this.cmdIdx, { cols: 2, lineH: 30, size: 15, lacquer:true,command:true,nudge:Math.round(2*Math.sin(time/180)) });
        recordMenuRects('cmd', 12, boxY, leftW, cmds.length, 30, 2);
        ren.drawBox(ctx, rightX, boxY, rightW, boxH);
        if (this.phase === 'targetEnemy') {
          var te = this.enemies[this.targetIdx];
          ren.drawText(ctx, '请选择目标', rightX + 24, boxY + 20, C.gold, 17, 'left', true);
          if (te) {
            var teType = this.getTroopOf(te);
            var teMeta = (TSG.TROOP_TYPES && TSG.TROOP_TYPES[teType]) || { name: '步兵', color: '#3fb950' };
            var leadA = this.getActiveUnitForMenu();
            var muInfo = (leadA && TSG.getTroopMatchup) ? TSG.getTroopMatchup(this.getTroopOf(leadA), teType) : { code: 'neu', label: '' };
            var muTxt=(muInfo.code==='adv'?'▲克制':muInfo.code==='dis'?'▼被克':'相抵')+' ×'+(muInfo.mult||1);
            var muCol = muInfo.code === 'adv' ? '#7dffab' : '#ff8c7a';
            ren.drawText(ctx, ((leadA && TSG.TROOP_TYPES[this.getTroopOf(leadA)]?.name)||'我方')+' → '+teMeta.name, rightX + 168, boxY + 22, teMeta.color || '#cbd6f5', 14, 'left', true);
            if (muTxt) ren.drawText(ctx, muTxt, rightX + rightW - 24, boxY + 22, muCol, 14, 'right', true);
            var pa=this.pendingAction||{},use=TSG.ITEMS[pa.itemId],sk=pa.skill;
            var tacTags = [];
            if (sk && sk.fx === 'water' && (this.terrain?.id === 'water' || this.bgType === 'water')) tacTags.push('水计地利 ↑');
            if (sk && sk.fx === 'rock' && (this.terrain?.id === 'mountain' || this.bgType === 'mountain')) tacTags.push('落石地利 ↑');
            if (sk && sk.fx === 'fire' && this.weather === 'wind') tacTags.push('顺风火计 ↑');
            if (te.ironStance > 0 || te.defending) tacTags.push('敌防高 ↓');
            if (tacTags.length > 0) ren.drawText(ctx, tacTags.join(' · '), rightX + rightW - 24, boxY + 56, '#ffd85a', 12, 'right', true);
            var br=use?.effect==='armorBreak'?use.power:sk?.id==='pojia'?2:sk?.breakTurns?sk.breakTurns+(this.getStrategist()?.id==='huangyueying'?1:0):0;
            if(br)ren.drawText(ctx,(sk?'伤害另计 · ':'')+'破甲 '+(te.armorBreak||0)+' → '+Math.max(te.armorBreak||0,br)+' 回合（取较长值）',rightX+24,boxY+118,C.gold,13);
            ren.drawText(ctx, te.name + '  Lv.' + te.lv + '   武:' + te.str + '  智:' + te.int + '  速:' + te.spd, rightX + 24, boxY + 56, C.text, 15);
            var estDmgStr = pa?.skill && ['attack','assassinate'].includes(pa.skill.type) ? ' · 成功 '+Math.round(planChance(pa.unit||this.getStrategist(),te)*100)+'%' : '';
            if(sk?.type==='confuse') estDmgStr=' · '+this.estimateSkillRange(sk);
            if (leadA && (!pa || !pa.skill)) {
              var estBase = Math.max(12, Math.round(((leadA.str || 60) * 1.45 - (te.str || 50) * 0.52) * (muInfo.mult || 1)));
              estDmgStr = '  · 预估约 ' + Math.round(estBase * 0.9) + '~' + Math.round(estBase * 1.15) + ' 兵';
            }
            var targetLine = '兵力: ' + te.soldiers + '/' + te.maxSoldiers + ((te.armorBreak > 0 || te.mDefBreak > 0) ? ('  [减防' + Math.max(te.armorBreak || 0, te.mDefBreak || 0) + 'T]') : '') + estDmgStr;
            ren.drawText(ctx, targetLine, rightX + 24, boxY + 88, '#E6DEC8', 14, 'left', false, rightW - 48);
          }
        } else if (this.phase === 'targetAlly') {
          var ta = front(this.state)[this.targetIdx];
          var isRevivePick = !!(this.pendingAction && this.pendingAction.type === 'item' && TSG.ITEMS && TSG.ITEMS[this.pendingAction.itemId] && TSG.ITEMS[this.pendingAction.itemId].effect === 'revive');
          ren.drawText(ctx, '请选择我方目标', rightX + 24, boxY + 20, C.gold, 17, 'left', true);
          ren.drawText(ctx, isRevivePick ? '（选择阵亡武将复苏）' : '（仅限存活武将）', rightX + 168, boxY + 22, isRevivePick ? '#ffd85a' : C.dim, 13, 'left', false);
          var drug=TSG.ITEMS[this.pendingAction?.itemId];
          if(ta&&drug?.effect==='heal'){
            var amount=Math.floor(drug.power*(1+(TSG.getTreeBonuses?.(this.state).itemPotency||0)));
            var net=Math.min(amount,ta.maxSoldiers-ta.soldiers);
            ren.drawText(ctx,net?'实补 '+net+' · 溢出 '+(amount-net):'兵力已满，无需用药',rightX+24,boxY+98,C.gold,14);
          }
          if (ta) ren.drawText(ctx, ta.name + '  Lv.' + ta.lv + '  兵力: ' + ta.soldiers + '/' + ta.maxSoldiers, rightX + 24, boxY + 62, C.text, 15);
        } else if (manual) {
          var curO = this.currentOrderUnit();
          var aliveN = countAlive(front(this.state));
          var pInfo = (curO && TSG.getGeneralPassive) ? TSG.getGeneralPassive(curO.id) : null;
          ren.drawText(ctx, '逐将下令 (' + (this.orderIdx + 1) + '/' + aliveN + ')：' + (curO ? curO.name : ''), rightX + 24, boxY + 20, C.gold, 17, 'left', true);
          if (pInfo) {
            ren.drawText(ctx, '被动【' + pInfo.name + '】：' + pInfo.desc, rightX + 24, boxY + 56, '#5A8F7B', 14, 'left', true);
          } else {
            ren.drawText(ctx, this.cmdIdx===4?'余将全部普攻，立即执行本轮指令':'防御减伤45%并回4SP · 可用 '+this.getAvailableSP()+' / 已排 '+this.getReservedSP(), rightX + 24, boxY + 56, '#E6DEC8', 14);
          }
          var undoHint = this.orderIdx > 0 ? 'X撤回 · ' : '';
          var repHint = (this.lastRoundOrders && this.lastRoundOrders.length > 0) ? '[R]复用 · ' : '';
          ren.drawText(ctx, undoHint + repHint + 'P军令 · Tab 切换至全军 · SP:' + this.getAvailableSP(), rightX + 24, boxY + 88, '#99dcc3', 13);
          // 预计出手序微条（前 5 名，按速度降序）
          var orderAll = this.aliveAllies().map(function (u) { return { name: u.name, spd: u.spd || 50, ally: true }; })
            .concat((this.enemies || []).filter(function (e) { return e && e.soldiers > 0; }).map(function (e) { return { name: e.name, spd: e.spd || 50, ally: false }; }))
            .sort(function (a, b) { return b.spd - a.spd; }).slice(0, 5);
          if (orderAll.length > 0) {
            var ordX = rightX + 24;
            ren.drawText(ctx, '先手序:', ordX, boxY + 114, '#A89F8D', 11, 'left', false);
            ordX += 48;
            for (var oi = 0; oi < orderAll.length && ordX < rightX + rightW - 44; oi++) {
              var ou = orderAll[oi];
              var seg = ou.name.slice(0, 3) + (oi < orderAll.length - 1 ? '→' : '');
              ren.drawText(ctx, seg, ordX, boxY + 114, ou.ally ? '#9be0c3' : '#ff9e8a', 11, 'left', false);
              ordX += seg.length * 11 + 8;
            }
          }
        } else {
          var leadP = (this.aliveAllies()[0] && TSG.getGeneralPassive) ? TSG.getGeneralPassive(this.aliveAllies()[0].id) : null;
          ren.drawText(ctx, '全军快捷指令', rightX + 24, boxY + 20, C.gold, 17, 'left', true);
          ren.drawText(ctx, leadP ? ('大将被动【' + leadP.name + '】：' + leadP.desc) : '总攻时全员出击，智将普攻恢复1～3SP', rightX + 24, boxY + 56, leadP ? '#5A8F7B' : '#E6DEC8', 14);
          ren.drawText(ctx, '累计歼敌: ' + (this.state.stats.killsSoldiers || 0) + ' 兵   ·   击溃敌将: ' + (this.state.stats.killsGenerals || 0) + ' 名  ·  Tab 切换至逐将', rightX + 24, boxY + 90, '#A89F8D', 13);
        }
      } else if (this.phase === 'subSkill') {
        var skills = this.getAvailableSkills();
        var availSpDraw = manual ? this.getAvailableSP() : this.state.sp;
        var fxTagMap = { fire: '火', water: '水', rock: '石', heal: '愈', mind: '控', dark: '秘', shield: '护', slash: '武' };
        var sItems = skills.map(function (sk) {
          var cost = self.getSkillCost(sk);
          var fxTag = fxTagMap[sk.fx] || '策';
          var scopeTag = (sk.target === 'enemy_all' || sk.target === 'ally_all') ? '群' : (sk.target === 'all' ? '全' : '单');
          return { label: '[' + fxTag + ']' + sk.name + ' ' + cost + 'SP ' + scopeTag, disabled: availSpDraw < cost };
        });
        var gridW = 456;
        var offsetSk = Math.floor(this.subIdx/16)*16;
        var skillPages = Math.ceil(sItems.length/16);
        sItems=sItems.slice(offsetSk,offsetSk+16);
        var gridRows = Math.ceil(sItems.length / 2);
        var gridH = Math.max(boxH, gridRows * 26 + 24);
        var gridY = H - 12 - gridH;
        ren.drawMenu(ctx, 12, gridY, gridW, gridH, sItems, this.subIdx-offsetSk, { cols: 2, lineH: 26, size: 12 });
        recordMenuRects('sub', 12, gridY, gridW, sItems.length, 26, 2);
        var skRightX = 12 + gridW + 12;
        var skRightW = W - skRightX - 12;
        ren.drawBox(ctx, skRightX, boxY, skRightW, boxH);
        var curSk = skills[this.subIdx];
        if (curSk) {
          var tHint = this.getTerrainSkillHint(curSk);
          var estTxt = this.estimateSkillRange(curSk);
          if(curSk.type==='attack' && curSk.target!=='enemy_one'){
            const actor=manual?this.currentOrderUnit():this.getStrategist();
            const odds=this.aliveEnemies().map(u=>Math.round(100*planChance(actor,u)));
            if(odds.length)estTxt+=' · 各将 '+Math.min(...odds)+'–'+Math.max(...odds)+'%';
          }
          if(curSk.breakTurns){
            var turns=curSk.breakTurns+(this.getStrategist()?.id==='huangyueying'?1:0);
            estTxt=(estTxt||'')+' · 破甲 '+turns+' 回合，与原效果取较长值';
          }
          ren.drawText(ctx, curSk.name+'   可用 '+availSpDraw+' / 已排 '+this.getReservedSP(), skRightX + 20, boxY + 18, C.gold, 17, 'left', true);
          ren.drawText(ctx, tHint, skRightX + skRightW - 20, boxY + 21, C.dim, 12, 'right', false);
          ren.drawText(ctx, curSk.desc, skRightX + 20, boxY + 52, C.text, 14);
          if (estTxt) {
            ren.drawText(ctx, estTxt, skRightX + 20, boxY + 82, C.hpGreen, 13, 'left', true);
          }
          ren.drawText(ctx, (1+offsetSk/16)+' / '+skillPages+'　↑↓ 翻阅　X / ESC 返回', skRightX + 20, boxY + 110, C.dim, 12);
        }
        ctx.fillStyle = '#0E0D0C';
        ctx.fillRect(W - 108, boxY + 106, 84, 24);
        ctx.strokeStyle = C.boxInner;
        ctx.strokeRect(W - 107.5, boxY + 106.5, 83, 23);
        ren.drawText(ctx, '返回 [X]', W - 66, boxY + 112, C.text, 11, 'center', false);
        this.uiRects.push({ kind: 'subBack', idx: 0, x: W - 108, y: boxY + 106, w: 84, h: 24 });
      } else if (this.phase === 'subForm') {
        var forms = this.getAvailableFormations();
        var effFmNow = this.getEffectiveFormation();
        var fItems = forms.map(function (f) {
          var fg = TSG.canUseFormation ? TSG.canUseFormation(self.state, f.id) : { ok: true };
          var lbl = f.name + (effFmNow.id===f.id?' [当前]':' '+TSG.formationCost(f)+'SP'+(!fg.ok?' [未满足]':''));
          return { label: lbl, disabled: !fg.ok };
        });
        const fmW=460, fmH=Math.min(184, Math.max(boxH,Math.ceil(fItems.length/2)*27+24)),fmY=H-12-fmH;
        ren.drawMenu(ctx,12,fmY,fmW,fmH,fItems,this.subIdx,{cols:2,lineH:27,size:13});
        recordMenuRects('sub',12,fmY,fmW,fItems.length,27,2);
        ren.drawBox(ctx,484,fmY,W-496,fmH);
        const curFm=forms[this.subIdx];
        if(curFm){
          const gate=TSG.canUseFormation(this.state,curFm.id);
          ren.drawText(ctx,curFm.name+'   ·   '+TSG.formationCost(curFm)+' 策力',508,fmY+22,C.gold,18,'left',true);
          ren.drawWrappedText(ctx,curFm.desc,508,fmY+57,W-548,22,C.text,15);
          ren.drawText(ctx,gate.ok?'确认变阵  ·  X 返回':gate.reason,508,fmY+fmH-37,gate.ok?C.dim:'#ffa28e',14);
        }
        ctx.fillStyle = '#0E0D0C';
        ctx.fillRect(W - 108, fmY + fmH - 36, 84, 24);
        ctx.strokeStyle = C.boxInner;
        ctx.strokeRect(W - 107.5, fmY + fmH - 35.5, 83, 23);
        ren.drawText(ctx, '返回 [X]', W - 66, fmY + fmH - 30, C.text, 11, 'center', false);
        this.uiRects.push({ kind: 'subBack', idx: 0, x: W - 108, y: fmY + fmH - 36, w: 84, h: 24 });
      } else if (this.phase === 'subItem') {
        var uItems = this.getUsableItems();
        var labels = uItems.map(function (x) { return x.item.name + ' ×' + x.count; });
        var itRows = Math.max(2, Math.ceil(labels.length / 2));
        var itH = Math.max(boxH, itRows * 34 + 28);
        var itY = H - 12 - itH;
        var itW = 420;
        ren.drawMenu(ctx, 12, itY, itW, itH, labels, this.subIdx, { cols: 2, lineH: 34, size: 15 });
        recordMenuRects('sub', 12, itY, itW, labels.length, 34, 2);
        var itRightX = 12 + itW + 12;
        var itRightW = W - itRightX - 12;
        ren.drawBox(ctx, itRightX, boxY, itRightW, boxH);
        var ci = uItems[this.subIdx];
        if (ci) {
          ren.drawText(ctx, ci.item.name, itRightX + 24, boxY + 22, C.gold, 18, 'left', true);
          ren.drawText(ctx, ci.item.desc, itRightX + 24, boxY + 62, C.text, 15);
          ren.drawText(ctx, '按 X / 右键 / [返回] 回指令栏', itRightX + 24, boxY + 108, C.dim, 12);
        }
        ctx.fillStyle = '#0E0D0C';
        ctx.fillRect(W - 108, boxY + 12, 84, 26);
        ctx.strokeStyle = C.boxInner;
        ctx.strokeRect(W - 107.5, boxY + 12.5, 83, 25);
        ren.drawText(ctx, '返回 [X]', W - 66, boxY + 19, C.text, 12, 'center', false);
        this.uiRects.push({ kind: 'subBack', idx: 0, x: W - 108, y: boxY + 12, w: 84, h: 26 });
      } else if (this.phase === 'recruit') {
        var en = this.pendingRecruits[0];
        var p1 = this.calcRecruitChance(en, false);
        var p2 = this.calcRecruitChance(en, true);
        ren.drawBox(ctx, 12, boxY, W - 360, boxH);
        ren.drawPortrait(ctx, 28, boxY + 26, 72, en);
        ren.drawText(ctx, (en.amnesty?'广宗受降 · ':'野外擒获：') + en.name + ' (武' + en.str + ' 智' + en.int + ' 速' + en.spd + ')', 116, boxY + 26, C.gold, 17, 'left', true);
        ren.drawText(ctx, en.bio || '', 116, boxY + 62, '#dbe4ff', 14);
        var repBonus = Math.min(18, Math.floor((this.state.reputation || 0) / 5));
        ren.drawText(ctx, en.amnesty?'大开东门，降将愿随军。满编时转入后备。':'黄金:' + this.state.gold + '  声望加成:+' + repBonus + '%', 116, boxY + 96, '#9ae6b4', 13);
        ren.drawMenu(ctx, W - 336, boxY, 324, boxH, en.amnesty?['准予归附','解甲归乡']:[
          '以礼收编 (' + p1 + '%)',
          '厚赏归附 -300G (' + p2 + '%)',
          '放归山野 (+80G)',
        ], this.recruitIdx, { lineH: 38, size: 15 });
        recordMenuRects('recruit', W - 336, boxY, 324, en.amnesty?2:3, 38, 1);
      } else if (this.phase === 'message') {
        ren.drawBox(ctx, 12, boxY, W - 24, boxH);
        var txt = this.msgQueue[0] ? this.msgQueue[0].text : '';
        const msg=this.msgQueue[0];
        if(msg?.reading)txt=msg.reading.slice(0,msg.letters);
        if(msg?.rewards)this.drawRewards(ctx,boxY,msg.rewards,msg.letters);
        else if(msg?.recruit){
          this.resultTrim(ctx,12,boxY,W-24);
          ren.drawText(ctx,'野外归附 · '+msg.recruit,38,boxY+23, (TSG.UI_PALETTE && TSG.UI_PALETTE.gold) || '#C8A252',19,'left',true);
          ren.drawWrappedText(ctx,txt,38,boxY+61,W-100,26,'#a9efd1',16,true);
        } else if (ren.drawWrappedText) {
          ren.drawWrappedText(ctx, txt, 36, boxY + 34, W - 96, 28, C.text, 18, true);
        } else {
          ren.drawText(ctx, txt, 36, boxY + 52, C.text, 18, 'left', true);
        }
        if(msg?.reading && msg.letters<msg.reading.length)ren.drawText(ctx,'确认 · 全文',W-102,boxY+111,C.gold,13);
        else if (Math.floor(time / 320) % 2 === 0) ren.drawText(ctx, '▼', W - 48, boxY + 106, C.gold, 16);
        this.uiRects.push({ kind: 'message', x: 12, y: boxY, w: W - 24, h: boxH });
      }

      if(this.phase==='message'&&this.msgQueue[0]?.nextPhase==='finishLose'){
        ctx.fillStyle='rgba(19,11,17,.76)';ctx.fillRect(0,0,W,boxY);
        const x=W/2,y=Math.floor(boxY/2);
        ren.drawBox(ctx,x-235,y-93,470,186);
        ren.drawGoldFrame?.(ctx,x-228,y-86,456,172);
        ren.drawText(ctx,'败　北',x,y-63,'#f48b6d',34,'center',true);
        ren.drawText(ctx,(TSG.TOWNS[this.townId]?.name||'阵前')+'　·　第 '+this.turnNum+' 回合',x,y-5,C.gold,17,'center',true);
        const loss=this.isSiege&&this.state.lastFailedSiege===this.townId?5:10;
        ren.drawText(ctx,this.isBranch||this.isPostgameBattle||this.subBoss?.holdTurns?'整顿队伍，再谋战机':'损失 '+Math.ceil(this.state.gold*loss/100)+' 金　·　休整后恢复八成兵力与策力',x,y+39,'#e8d9bb',15,'center');
      }
      if (this.cutin && ren.drawCutInBanner) {
        ren.drawCutInBanner(ctx, {...this.cutin,still});
      }

      // Task 13.11 · 升级独立结论面板
      var lvSum = this.getActiveLevelUpSummary();
      if (lvSum && Array.isArray(lvSum.entries) && lvSum.entries.length > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(0, 0, W, H);
        var lvRows = Math.min(6, lvSum.entries.length);
        var lpX = 120;
        var lpW = W - 240;
        var lpH = Math.min(340, 140 + lvRows * 34);
        var lpY = Math.round((H - lpH) / 2 - 20);
        ren.drawBox(ctx, lpX, lpY, lpW, lpH, C.gold);
        this.resultTrim(ctx,lpX,lpY,lpW);
        ren.drawGoldFrame(ctx,lpX+5,lpY+5,lpW-10,lpH-10);
        ren.drawText(ctx, '◆　全军晋级　·　' + (lvSum.title || '犒赏三军') + '　◆', W / 2, lpY + 20, C.gold, 22, 'center', true);
        for (var lvi = 0; lvi < lvRows; lvi++) {
          var lve = lvSum.entries[lvi];
          ctx.fillStyle=lvi%2?'#1f2823':'#2b251b';
          ctx.fillRect(lpX+22,lpY+59+lvi*34,lpW-44,29);
          ctx.fillStyle='#c8a252';ctx.fillRect(lpX+22,lpY+59+lvi*34,3,29);
          ren.drawText(ctx, lve.line, lpX + 36, lpY + 66 + lvi * 34, '#E6DEC8', 15, 'left', false);
        }
        var footParts = [];
        if (lvSum.fullHeal) footParts.push('兵力已回满');
        if (lvSum.spMaxGain > 0) footParts.push('策略上限 +' + lvSum.spMaxGain);
        if (lvSum.learned) {
          const names=lvSum.learned.split('、');
          const forms=names.filter(n=>Object.values(TSG.FORMATIONS).some(f=>f.name===n));
          const skills=names.filter(n=>!forms.includes(n));
          if(skills.length)footParts.push('习得 '+skills.join('、'));
          if(forms.length)footParts.push('新阵型 · '+forms.join('、'));
          ctx.fillStyle='#205344';ctx.fillRect(lpX+22,lpY+lpH-70,lpW-44,25);
        }
        if (footParts.length > 0) {
          ren.drawText(ctx, footParts.join('  ·  '), W / 2, lpY + lpH - 64, '#ffdf91', 14, 'center', true,lpW-58);
        }
        ren.drawText(ctx, '[按 Enter / Z / 点击 确认继续]', W / 2, lpY + lpH - 34, C.dim, 13, 'center', false);
        ctx.restore();
        this.uiRects.push({ kind: 'message', x: 0, y: 0, w: W, h: H });
        if (TSG.UIHitbox && TSG.UIHitbox.register) {
          TSG.UIHitbox.register('level_up_panel_dismiss', 0, 0, W, H, function () {
            self.advanceMessage(true);
          });
        }
      }

      // T2 · 战报日志浮层 [L]
      if (this.logOpen) {
        ctx.save();
        ctx.fillStyle = 'rgba(4, 6, 16, 0.72)';
        ctx.fillRect(0, 0, W, H);
        var lx = 86, ly = 64, lw = W - 172, lh = H - 128;
        ren.drawBox(ctx, lx, ly, lw, lh, C.gold);
        ren.drawText(ctx, '战 场 战 报（最新 14 条）', W / 2, ly + 18, C.gold, 20, 'center', true);
        var logs = (this.battleLog || []).slice(-14);
        if (logs.length === 0) {
          ren.drawText(ctx, '暂无战报记录。', W / 2, ly + 120, C.dim, 15, 'center');
        } else {
          logs.forEach(function (entry, idx) {
            var ey = ly + 56 + idx * 30;
            var txtCol = entry.indexOf('【') >= 0 ? '#ffd85a' : (entry.indexOf('士气') >= 0 ? '#8ce8ff' : '#eef2ff');
            var clipped = entry.length > 48 ? (entry.slice(0, 48) + '…') : entry;
            ren.drawText(ctx, clipped, lx + 24, ey, txtCol, 13, 'left', false);
          });
        }
        ren.drawText(ctx, '按 L / X / 点击任意处 关闭战报', W / 2, ly + lh - 28, C.dim, 13, 'center');
        ctx.restore();
      }
    },
  };
})();
