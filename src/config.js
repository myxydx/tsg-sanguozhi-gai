(function () {
  window.TSG = window.TSG || {};

  // 骑兵属性不决定名将的绘制方式。
  TSG.isMountedTroop = unit => !!(unit && (unit.localTroop || TSG.GENERALS?.[unit.id]?.localTroop ||
    ['xiliang','hubao','bingzhou','weiqi','shuqi','jinqi','tax_captain'].includes(unit.id)));
  TSG.CONFIG = {
    WIDTH: 960,
    HEIGHT: 640,
    TILE: 32,
    VIEW_COLS: 30,
    VIEW_ROWS: 20,
    MAX_PARTY: 5, MAX_MARCH: 7,
    MAX_LEVEL: 50,
    HUD_HEIGHT: 40,
    MIN_STEPS_BETWEEN_BATTLES: 18,
    ENCOUNTER_CHANCE_GRASS: 0.08,
    ENCOUNTER_CHANCE_FOREST: 0.12,
    ENCOUNTER_CHANCE_ROAD: 0.025,
    RECRUIT_BRIBE_COST: 300,
    BATTLE_SPEED: 1,
    FONT: '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "SimHei", sans-serif',
    COLORS: {
      bg: '#0E0D0C',
      boxFill: 'rgba(14, 13, 12, 0.88)',
      boxBorder: '#C8A252',
      boxInner: '#8C6D32',
      text: '#E6DEC8',
      dim: '#A89F8D',
      gold: '#C8A252',
      hpGreen: '#5A8F7B',
      hpYellow: '#C8A252',
      hpRed: '#B83B2A',
      spBlue: '#6E8FA3',
      danger: '#B83B2A',
      shu: '#5A8F7B',
      wei: '#5C7699',
      wu: '#B83B2A',
      yellow: '#C8A252',
      dong: '#8A5F7D',
      yuan: '#B8A05E',
      jin: '#7E6B99',
      neutral: '#A89F8D',
    },
    KEYS: {
      UP: ['ArrowUp', 'KeyW'],
      DOWN: ['ArrowDown', 'KeyS'],
      LEFT: ['ArrowLeft', 'KeyA'],
      RIGHT: ['ArrowRight', 'KeyD'],
      CONFIRM: ['KeyZ', 'Enter', 'Space'],
      CANCEL: ['KeyX', 'Escape', 'Backspace'],
      MUTE: ['KeyM'],
      MINIMAP: ['Tab'],
      SPEED: ['KeyV'],
      SETTINGS: ['KeyO', 'F2'],
      LOG: ['KeyL'],
      CHRONICLE: ['KeyH'],
      REPEAT: ['KeyR'],
      QUICK_FORM: ['KeyQ'],
      FAST_TRAVEL: ['KeyT'],
    },
  };

  // Task 17.3 / P2-6 · 阵型预览区分物防与计耗（按真实 slotAtk/slotDef 区间显示）
  TSG.formatFormationPreview = function (form) {
    if (!form) return '';
    function fmtRange(arr, fallback) {
      if (Array.isArray(arr) && arr.length > 0) {
        var mn = arr[0], mx = arr[0];
        for (var i = 1; i < arr.length; i++) {
          if (arr[i] < mn) mn = arr[i];
          if (arr[i] > mx) mx = arr[i];
        }
        if (Math.abs(mx - mn) > 0.005) return mn.toFixed(2) + '~' + mx.toFixed(2);
        return mn.toFixed(2);
      }
      return (typeof fallback === 'number' ? fallback : 1).toFixed(2);
    }
    var atk = fmtRange(form.slotAtk, form.atkMod);
    var def = fmtRange(form.slotDef, form.defMod);
    var sp = (typeof form.spMod === 'number' ? form.spMod : 1).toFixed(2);
    return '物攻×' + atk + '  物防×' + def + '（不减雷劫/计伤）｜计策消耗×' + sp;
  };

  // 1226-Debug Item 3 · 驿站传送锁定判定（预留按章节 flag fast_travel_unlocked 解锁）
  TSG.getFastTravelUnlockStatus = function (state, townId) {
    var flags = (state && state.storyState && state.storyState.flags) || {};
    if ((state?.debugUnlockAll || state?.debugTravel) && (!townId || TSG.TOWNS?.[townId])) return { unlocked: true, reason: '' };
    var globalUnlocked = !!(state && state.fastTravelUnlocked === true) || !!flags.fast_travel_unlocked;
    if (!globalUnlocked) {
      return {
        unlocked: false,
        reason: '驿道未通：攻克广宗、进入第二章后开通官驿。',
      };
    }
    if(townId&&!TSG.TOWNS?.[townId])return {unlocked:false,reason:'驿站不存在。'};
    if (townId && TSG.TOWNS && TSG.TOWNS[townId]) {
      var town = TSG.TOWNS[townId];
      if(TSG.campaignBorder?.(town.x,town.y,state))return {unlocked:false,reason:'前线未通，暂不可前往。'};
      if(TSG.openingRegion?.(state)&&TSG.outsideOpening(town.x,town.y))return {unlocked:false,reason:"山河阻隔，待本章结束后再前往。"};
      var chIdx = (state && typeof state.chapterIdx === 'number') ? state.chapterIdx : 0;
      var visited = !!(state && state.visitedTowns && state.visitedTowns[townId]);
      var owned = !!(state && state.townOwners && state.townOwners[townId] === state.factionId);
      var roadChapter=({yecheng_v:1,chenliu_v:1,wancheng_v:2,longzhong_v:3,xiangyang_v:4,chaisang_v:4,baidi_v:5})[townId];
      var targetChapter=TSG.CHAPTERS?.findIndex(c=>c.targets?.includes(townId))??-1;
      if (Math.max(town.unlockChapter||0,roadChapter||0,targetChapter)>chIdx) {
        return {
          unlocked: false,
          reason: '该城驿道尚未打通，暂不可传送。',
        };
      }
      var reached = visited || state.journey?.visits?.[townId] || state.lastTownId===townId ||
        (owned && town.defaultOwner!==state.factionId);
      if (!owned || !reached) {
        return {
          unlocked: false,
          reason: '该城驿道尚未打通，暂不可传送。',
        };
      }
    }
    return { unlocked: true, reason: '' };
  };

  TSG.isFastTravelUnlocked = function (state, townId) {
    return TSG.getFastTravelUnlockStatus(state, townId).unlocked;
  };

  // 1226-Debug Item 15 · 客栈休息必要性检查（全员满兵力/无负伤/满SP且无可净化诅咒时拦截扣款）
  TSG.needsInnRest = function (state) {
    if (!state) return { needed: false, reason: '您已经不需要休息了。' };
    var party = Array.isArray(state.party) ? state.party : [];
    var reserves = Array.isArray(state.reserves) ? state.reserves : [];
    var hasHpLoss = party.some(function (g) {
      return g && ((typeof g.maxSoldiers === 'number' && g.soldiers < g.maxSoldiers) || !!g.wounded);
    });
    var hasReserveWounded = reserves.some(function (g) { return g && (!!g.wounded || (typeof g.maxSoldiers === 'number' && g.soldiers < g.maxSoldiers)); });
    var strategist = party.find(function (g) { return g && g.id === state.strategistId; }) || party[0] || null;
    var maxSp = (typeof TSG.getMaxSP === 'function') ? TSG.getMaxSP(strategist, state) : (state.sp || 0);
    var hasSpLoss = (typeof state.sp === 'number') ? (state.sp < maxSp) : false;
    var hasDebuff = false;
    var negIds = { curse_atk: 1, curse_def: 1, curse_spd: 1, curse_sp: 1, miasma: 1, poisoned: 1, fatigued: 1 };
    if (TSG.Buffs && typeof TSG.Buffs.getActive === 'function') {
      var actBuffs = TSG.Buffs.getActive(state);
      hasDebuff = actBuffs.some(function (b) {
        var bDef = (b && TSG.BUFF_DEFS && TSG.BUFF_DEFS[b.id]) || null;
        return b && (b.isDebuff || b.kind === 'debuff' || (bDef && bDef.kind === 'debuff') || negIds[b.id] || (b.id && String(b.id).indexOf('curse') === 0));
      });
    } else if (Array.isArray(state.caveEffects)) {
      hasDebuff = state.caveEffects.some(function (e) {
        return e && (e.isDebuff || e.kind === 'debuff' || negIds[e.id] || (e.id && String(e.id).indexOf('curse') === 0));
      });
    }
    if (!hasHpLoss && !hasReserveWounded && !hasSpLoss && !hasDebuff) {
      return { needed: false, reason: '您已经不需要休息了。' };
    }
    return { needed: true, reason: '' };
  };

  // 1226-Debug Item 17 · 阵法人数门槛（出阵须满 5 人方可成阵）
  TSG.FORMATION_MIN_PARTY = 5;
  TSG.canUseFormation = function (state, formationId) {
    var req = TSG.FORMATION_MIN_PARTY || 5;
    var count = (state && Array.isArray(state.party)) ? state.party.length : 0;
    if (!formationId || formationId === 'san') {
      return { ok: true, count: count, required: req, reason: '' };
    }
    var fm = TSG.FORMATIONS && TSG.FORMATIONS[formationId];
    if(!fm)return {ok:false,reason:'没有此阵法'};
    if(fm.lakeBook&&!state?.reedLake?.book)return {ok:false,reason:'尚未取得阵书'};
    var officer=state?.party?.find(g=>g.id===state.strategistId);
    if(officer && fm.minInt && TSG.getGeneralInt && TSG.getGeneralInt(officer)<fm.minInt)
      return {ok:false,reason:'军师智力须达到 '+fm.minInt};
    if (fm && fm.requireStrategist) {
      var stId = state && state.strategistId;
      if (stId !== fm.requireStrategist) {
        var reqName = (TSG.GENERALS && TSG.GENERALS[fm.requireStrategist] && TSG.GENERALS[fm.requireStrategist].name) || fm.requireStrategist;
        return {
          ok: false,
          count: count,
          required: req,
          reason: '「' + fm.name + '」为' + reqName + '专属阵法，须由' + reqName + '出任军师方可布设！',
        };
      }
      // P2-2: 战斗中专属军师阵亡后自动失效并降级散开阵
      if (TSG.Battle && TSG.Battle.active && state && Array.isArray(state.party)) {
        var reqUnit = state.party.find(function (u) { return u && u.id === fm.requireStrategist; });
        if (!reqUnit || (typeof reqUnit.soldiers === 'number' && reqUnit.soldiers <= 0)) {
          return {
            ok: false,
            count: count,
            required: req,
            reason: '专属军师已阵亡，「' + fm.name + '」自动散阵！',
          };
        }
      }
    }
    if (count < req) {
      return {
        ok: false,
        count: count,
        required: req,
        reason: '出阵不足 ' + req + ' 人（当前 ' + count + '/' + req + ' 人），需集齐 ' + req + ' 人方可布阵！',
      };
    }
    if (fm && typeof fm.unlockLv === 'number') {
      var teamLv = (TSG.getTeamLevel ? TSG.getTeamLevel(state) : ((state && state.teamLv) || (state && state.party && state.party[0] && state.party[0].lv) || 1));
      if (teamLv < fm.unlockLv) {
        return {
          ok: false,
          count: count,
          required: req,
          reason: '「' + fm.name + '」需队伍等级达到 ' + fm.unlockLv + ' 级方可研习！',
        };
      }
    }
    return { ok: true, count: count, required: req, reason: '' };
  };

  TSG.formationCost=f=>({san:0,heyi:2,yulin:3,fengshi:4,bagua:6,yanxing:3,fangyuan:2,chongheng:3,jixing:4,yizi:5}[f.id]||0);
  TSG.modifierLabel=(key,n)=>n===1?'':key+(n>1?'+':'')+Math.round((n-1)*100)+'%';
  TSG.positionText=(a,d)=>[TSG.modifierLabel('攻',a),TSG.modifierLabel('防',d)].filter(Boolean).join(' ')||'无修正';
  TSG.attackCues={fan:'挥扇引风攻向',bow:'挽弓蓄势瞄准',melee:'挺兵疾冲攻向'};
  TSG.slotSummary=f=>'位次攻/防%  '+f.slotAtk.map((v,i)=>Math.round(v*100)+'/'+Math.round(f.slotDef[i]*100)).join('  ');
  TSG.castFormation=function(s,f){
    var gate=TSG.canUseFormation(s,f.id);
    if(!gate.ok)return gate;
    if(f.id===s.formation)return {ok:true,reason:'当前已是'+f.name};
    var cost=TSG.formationCost(f);
    var reserved=0;
    if(TSG.Battle?.active&&TSG.Battle.state===s){
      var old=s.formation;
      try{s.formation=f.id;reserved=TSG.Battle.getReservedSP()}finally{s.formation=old}
    }
    if(s.sp<cost+reserved)return {ok:false,reason:'策力不足，须为已下军令留出 '+reserved+' 点策力'};
    s.sp-=cost;s.formation=f.id;
    return {ok:true,reason:'布下'+f.name+' · 消耗 '+cost+' 点策力'};
  };
  TSG.getEffectiveFormation = function (state) {
    var fallback = (TSG.FORMATIONS && TSG.FORMATIONS.san) || {
      id: 'san', name: '散开阵', atkMod: 1, defMod: 1, spMod: 1,
      slotAtk: [1, 1, 1, 1, 1], slotDef: [1, 1, 1, 1, 1], desc: '平衡阵型，攻守无明显短板',
    };
    var fid = (state && state.formation) || 'san';
    if (fid === 'san') return fallback;
    var gate = TSG.canUseFormation(state, fid);
    if (!gate.ok) return fallback;
    return (TSG.FORMATIONS && TSG.FORMATIONS[fid]) || fallback;
  };

  // Task 18.7 · 已移除前/中/后排位差异，保留中性兼容对象避免外部引用报错
  TSG.ROW_SLOTS = {
    front: { id: 'front', name: '出阵', short: '', color: '#C8A252', physTakenMult: 1.0, physDealMult: 1.0, guardsBack: false, skillMult: 1.0, desc: '全员平等出阵' },
    mid:   { id: 'mid',   name: '出阵', short: '', color: '#C8A252', physTakenMult: 1.0, physDealMult: 1.0, auraCritDef: 0, skillMult: 1.0, desc: '全员平等出阵' },
    back:  { id: 'back',  name: '出阵', short: '', color: '#C8A252', physTakenMult: 1.0, physDealMult: 1.0, rangedFull: true, skillMult: 1.0, desc: '全员平等出阵' },
  };

  TSG.getSlotRow = function (idx) {
    if (idx <= 1) return 'front';
    if (idx === 2) return 'mid';
    return 'back';
  };

  // 声明式敌军战术特性与属性弱点（鼓励合理运用火/水/落石与破甲技能）
  TSG.ENEMY_TRAIT_DEFS = {
    fire_weak:  { id: 'fire_weak',  badge: '弱火', color: '#ff8a24', fireTaken: 1.45 },
    water_weak: { id: 'water_weak', badge: '弱水', color: '#38bdf8', waterTaken: 1.45, fireTaken: 0.85 },
    rock_weak:  { id: 'rock_weak',  badge: '弱石', color: '#d4a359', rockTaken: 1.40 },
    iron_armor: { id: 'iron_armor', badge: '铁甲', color: '#94a3b8', physTaken: 0.82, fireTaken: 1.35, rockTaken: 1.35 },
    fortify:    { id: 'fortify',    badge: '固守', color: '#eab308', canFortify: true },
  };
  TSG.ENEMY_TRAIT_MAP = {
    shanzei:  ['fire_weak'],
    huangjin: ['fire_weak'],
    shuijun:  ['fire_weak'],
    xiliang:  ['water_weak'],
    huaxiong: ['water_weak'],
    zhouyu:   ['water_weak'],
    jingbing: ['rock_weak'],
    zhanghe:  ['rock_weak'],
    guohuai:  ['rock_weak'],
    hubao:    ['iron_armor'],
    caoren:   ['iron_armor'],
    xuchu:    ['iron_armor'],
    zhangren: ['iron_armor'],
    dengai:   ['iron_armor'],
    dongzhuo: ['iron_armor', 'fortify'],
    jinbing:  ['iron_armor', 'fortify'],
    simayan:  ['iron_armor', 'fortify'],
  };
  TSG.getEnemyTraits = function (unit) {
    if (!unit || !unit.id) return [];
    var ids = TSG.ENEMY_TRAIT_MAP[unit.id] || [];
    var out = [];
    for (var i = 0; i < ids.length; i++) {
      var def = TSG.ENEMY_TRAIT_DEFS[ids[i]];
      if (def) out.push(def);
    }
    return out;
  };

  // 六大战术职能原型
  TSG.ROLES = {
    vanguard:  { id: 'vanguard',  name: '先登破阵', short: '先登', color: '#C8A252', ranged: false, bypassFront: false, desc: '前锋主力，高额正面输出与减防' },
    bulwark:   { id: 'bulwark',   name: '铁壁护军', short: '铁壁', color: '#3fb950', ranged: false, bypassFront: false, desc: '坚实承伤，防御与援护核心' },
    raider:    { id: 'raider',    name: '轻骑袭后', short: '轻骑', color: '#facc15', ranged: false, bypassFront: true,  desc: '可绕过前锋直切敌方后军' },
    archer:    { id: 'archer',    name: '游弩点杀', short: '游弩', color: '#58b8ff', ranged: true,  bypassFront: false, desc: '后军满额输出，精准点杀' },
    tactician: { id: 'tactician', name: '军师控场', short: '军师', color: '#c084fc', ranged: true,  bypassFront: false, desc: '计策与天候操控核心' },
    support:   { id: 'support',   name: '良医辅政', short: '辅政', color: '#4ade80', ranged: true,  bypassFront: false, desc: '鼓舞士气、回复与净化辅助' },
  };

  // 七大历史羁绊化学反应（机制联动，非数值堆砌）
  TSG.SYNERGIES = [
    {
      id: 'taoyuan',
      name: '桃园结义',
      short: '桃园',
      color: '#fbbf24',
      desc: '刘关张同阵，兄弟濒危时自动挡刀代承致命伤（每战限2次）',
      check: function (ids) {
        var c = 0;
        if (ids.liubei) c++;
        if (ids.guanyu) c++;
        if (ids.zhangfei) c++;
        return c === 3;
      },
    },
    {
      id: 'wuhu',
      name: '五虎挟击',
      short: '五虎',
      color: '#f87171',
      desc: '关羽、张飞、赵云、马超、黄忠同阵，暴击或减防后，另一位五虎免费补一记合击（每回合1次）',
      check: function (ids) {
        return ['guanyu','zhangfei','zhaoyun','machao','huangzhong'].every(id=>ids[id]);
      },
    },
    {
      id: 'wolong_chuan',
      name: '卧龙传承',
      short: '传承',
      color: '#a78bfa',
      desc: '开战策略点+3，计策命中令目标减防2回合',
      check: function (ids) { return !!(ids.zhugeliang && ids.jiangwei); },
    },
    {
      id: 'wolong_fengchu',
      name: '卧龙凤雏',
      short: '双杰',
      color: '#38bdf8',
      desc: '计策命中50%顺势引动有利天候并提升士气+8',
      check: function (ids) { return !!(ids.zhugeliang && ids.pangtong); },
    },
    {
      id: 'shuhan_shuangbi',
      name: '蜀汉双璧',
      short: '双璧',
      color: '#34d399',
      desc: '初始士气+15，每3回合自动净化我方混乱状态',
      check: function (ids) { return !!(ids.liubei && ids.zhugeliang); },
    },
    {
      id: 'xiliang_tieqi',
      name: '西凉铁骑',
      short: '铁骑',
      color: '#C8A252',
      desc: '轻骑突袭锋锐，奇袭破敌更易得手',
      check: function (ids) { return !!(ids.machao && (ids.weiyan || ids.zhaoyun)); },
    },
    {
      id: 'yijun_xiongshi',
      name: '义军雄师',
      short: '雄师',
      color: '#60a5fa',
      desc: '队内≥3种职能时，初始士气+10且防御额外回2SP',
      check: function (ids, party) {
        var roles = {};
        var count = 0;
        (party || []).forEach(function (g) {
          if (!g) return;
          var r = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          var rid = r ? r.id : 'vanguard';
          if (!roles[rid]) {
            roles[rid] = true;
            count++;
          }
        });
        return count >= 3;
      },
    },
    // P2-5 · 新增 6 组 2~3 人微羁绊
    {
      id: 'changban_yingjie',
      name: '长坂护主',
      short: '长坂',
      color: '#E6DEC8',
      desc: '赵云首回合闪避+20%，开战士气+8',
      check: function (ids) { return !!(ids.liubei && ids.zhaoyun); },
    },
    {
      id: 'dingjun_laojiang',
      name: '定军奇兵',
      short: '定军',
      color: '#C8A252',
      desc: '暴击伤害+15%，首回合出击增攻+12%',
      check: function (ids) { return !!(ids.huangzhong && ids.weiyan); },
    },
    {
      id: 'shu_si_xiang',
      name: '隆中幕府',
      short: '幕府',
      color: '#5A8F7B',
      desc: '每回合初额外恢复 2 点策略点',
      check: function (ids) { return !!(ids.zhugeliang && ids.jianyon); },
    },
    {
      id: 'jiangdong_shuangbi',
      name: '江东水师',
      short: '水师',
      color: '#B83B2A',
      desc: '江水或暴雨下全军增攻+12%',
      check: function (ids) { return !!(ids.zhouyu && (ids.ganning || ids.taishici)); },
    },
    {
      id: 'caowei_liangjiang',
      name: '魏武铁骑',
      short: '魏骑',
      color: '#5C7699',
      desc: '主力物理攻击额外破防+10%',
      check: function (ids) { return !!(ids.zhangliao && (ids.xiahoudun || ids.xiahouyuan)); },
    },
    {
      id: 'guandu_shuangxiong',
      name: '河北双雄',
      short: '双雄',
      color: '#C8A252',
      desc: '同阵时全军暴击+10%',
      check: function (ids) { return !!(ids.yanliang && ids.wenchou); },
    },
  ];

  TSG.getActiveSynergies = function (party) {
    var ids = {};
    (party || []).forEach(function (g) {
      if (g && g.id) ids[g.id] = true;
    });
    return TSG.SYNERGIES.filter(function (s) {
      try { return !!s.check(ids, party || []); } catch (e) { return false; }
    });
  };

  // 全军士气阈值
  TSG.MORALE = { MIN: 0, MAX: 100, START: 50, HIGH: 75, LOW: 25 };

  // 五大武器系（克制差异化，非武将专属套装）
  // Task 18.6 · 差异化四系武器特效（剑先手/弓连射/枪会心/刀防反）+ 羽扇策击
  TSG.WEAPON_TYPES = {
    sword: { id: 'sword', name: '佩剑', short: '剑', color: '#E6DEC8', sfx: 'hit_sword', fx: 'slash', spdBonus: 8, initBonus: 12, evadeBonus: 0.05, desc: '先手速度+8，闪避+5%' },
    bow:   { id: 'bow',   name: '强弓', short: '弓', color: '#C8A252', sfx: 'hit_bow',   fx: 'thrust', ranged: true, accBonus: 0.10, doubleChance: 0.22, doubleMult: 0.45, desc: '22%概率二连轻射，命中+10%' },
    spear: { id: 'spear', name: '长枪', short: '枪', color: '#C8A252', sfx: 'hit_spear', fx: 'thrust', critBonus: 0.12, defIgnore: 0.08, desc: '会心率+12%，破防8%' },
    blade: { id: 'blade', name: '大刀', short: '刀', color: '#C8A252', sfx: 'hit_blade', fx: 'slash', counterChance: 0.18, counterDefBonus: 0.12, counterMult: 0.45, killMorale: 4, desc: '18%防反（防御30%），斩敌士气+4' },
    fan:   { id: 'fan',   name: '羽扇', short: '扇', color: '#5A8F7B', sfx: 'hit_fan',   fx: 'mind', ranged: true, skillBonus: 0.12, hitSpRegen: 2, desc: '计策威力+12%，普攻回2SP' },
  };

  // 三档难度（写入存档 state.difficulty，默认 normal）
  TSG.DIFFICULTIES = {
    normal: {
      id: 'normal',
      name: '普通',
      enemyHp: 2.8,
      enemyAtk: 1.25,
      expMult: 1.0,
      desc: '标准三国战局，适合首次游玩',
    },
    strategist: {
      id: 'strategist',
      name: '军师',
      enemyHp: 3.6,
      enemyAtk: 1.50,
      expMult: 1.10,
      desc: '敌军兵强马壮，须善用兵种、天气与计策',
    },
    epic: {
      id: 'epic',
      name: '史诗',
      enemyHp: 4.5,
      enemyAtk: 1.75,
      expMult: 1.20,
      desc: '九死一生之北伐征途，步步为营',
    },
  };
  TSG.DIFFICULTY_ORDER = ['normal', 'strategist', 'epic'];

  // P3-4 / Task 13.2 / 1226-Debug Item 18 · 声明式章节分段倍率（拆出 Ch0 新手期回收虚高兵力）
  TSG.DIFFICULTY_BANDS = [
    {
      minCh: 0, maxCh: 0,
      normal:     { enemyHp: 1.25, enemyAtk: 1.18, enemyDef: 1.56 },
      strategist: { enemyHp: 1.48, enemyAtk: 1.48, enemyDef: 1.72 },
      epic:       { enemyHp: 1.68, enemyAtk: 1.58, enemyDef: 1.78 },
    },
    {
      minCh: 1, maxCh: 2,
      normal:     { enemyHp: 2.40, enemyAtk: 1.12, enemyDef: 1.02 },
      strategist: { enemyHp: 3.12, enemyAtk: 1.38, enemyDef: 1.06 },
      epic:       { enemyHp: 3.60, enemyAtk: 1.54, enemyDef: 1.08 },
    },
    {
      minCh: 3, maxCh: 5,
      normal:     { enemyHp: 3.35, enemyAtk: 1.46, enemyDef: 1.19 },
      strategist: { enemyHp: 4.35, enemyAtk: 1.98, enemyDef: 1.24 },
      epic:       { enemyHp: 4.78, enemyAtk: 2.30, enemyDef: 1.27 },
    },
    {
      minCh: 6, maxCh: 9,
      normal:     { enemyHp: 3.65, enemyAtk: 1.62, enemyDef: 1.31 },
      strategist: { enemyHp: 4.62, enemyAtk: 2.13, enemyDef: 1.31 },
      epic:       { enemyHp: 4.92, enemyAtk: 2.42, enemyDef: 1.34 },
    },
  ];

  // P3-4 · 逐章攻城单点声明式修正表（SPEC_10 4.2，无 battle.js 硬编码）
  TSG.SIEGE_BALANCE_OVERRIDES = {
    qingfeng:  { normal: { hpMult: 1.42, atkMult: 1.18, defMult: 1.56 }, strategist: { hpMult: 1.46, atkMult: 1.31, defMult: 1.58 }, epic: { hpMult: 1.42, atkMult: 1.28, defMult: 1.56 } },
    guangzong: { normal: { hpMult: 1.08, atkMult: 1.12, defMult: 1.60 }, strategist: { hpMult: 1.18, atkMult: 1.25, defMult: 1.50 }, epic: { hpMult: 1.18, atkMult: 1.16, defMult: 1.48 } },
    sishui:    { normal: { hpMult: 1.42 }, strategist: { hpMult: 1.25, atkMult: 1.12 }, epic: { hpMult: 1.20, atkMult: 1.00 } },
    hulao:     { all: { bossHpMult: 1.35, earlyTurnDmgCap: 0.25 }, normal: { hpMult: 0.62, atkMult: 0.90 }, strategist: { hpMult: 0.56, atkMult: 0.88 }, epic: { hpMult: 0.58, atkMult: 0.84, defMult: 0.94 } },
    luoyang:   { normal: { hpMult: 0.95 }, strategist: { hpMult: 0.86, atkMult: 0.92 }, epic: { hpMult: 0.80, atkMult: 0.87 } },
    xuzhou:    { normal: { hpMult: 1.45 }, strategist: { hpMult: 1.48, atkMult: 1.33 }, epic: { hpMult: 1.35, atkMult: 1.25, defMult: 1.00 } },
    guandu:    { normal: { hpMult: 1.10 }, all: { atkMult: 1.18 }, strategist: { hpMult: 1.15, atkMult: 1.10 }, epic: { hpMult: 0.98, atkMult: 0.98 } },
    xinye:     { normal: { hpMult: 0.95, atkMult: 0.97 }, strategist: { hpMult: 1.04, atkMult: 1.14 }, epic: { hpMult: 0.90, atkMult: 1.06 } },
    jiangxia:  { normal: { hpMult: 0.99, defMult: 0.91, atkMult: 1.10 }, strategist: { hpMult: 1.10, atkMult: 1.14 }, epic: { hpMult: 0.96, atkMult: 1.04 } },
    chibi:     { normal: { hpMult: 1.03, defMult: 0.95 }, strategist: { hpMult: 1.00, atkMult: 1.02 }, epic: { hpMult: 0.90, atkMult: 0.95 } },
    jingzhou:  { normal: { hpMult: 1.22, atkMult: 1.32 }, strategist: { hpMult: 1.26, atkMult: 1.46 }, epic: { hpMult: 1.18, atkMult: 1.28 } },
    chengdu:   { normal: { hpMult: 1.18, atkMult: 1.32 }, strategist: { hpMult: 1.35, atkMult: 1.56 }, epic: { hpMult: 1.26, atkMult: 1.42 } },
    hanzhong:  { normal: { hpMult: 1.20, atkMult: 1.30 }, strategist: { hpMult: 1.21, atkMult: 1.32 }, epic: { hpMult: 1.02, atkMult: 1.18 } },
    qishan:    { normal: { hpMult: 1.12, atkMult: 1.19 }, strategist: { hpMult: 1.12, atkMult: 1.22 }, epic: { hpMult: 1.04, atkMult: 1.15 } },
    wuzhang:   { all: { atkMult: 1.18 }, normal: { hpMult: 0.86, atkMult: 0.86, defMult: 0.94 }, strategist: { hpMult: 0.86, atkMult: 0.96 }, epic: { hpMult: 0.70, atkMult: 0.90 } },
    changan:   { normal: { defMult: 0.94, atkMult: 0.95 }, all: { hpMult: 1.05, atkMult: 1.22 }, strategist: { hpMult: 0.89, atkMult: 1.02 }, epic: { hpMult: 0.84, atkMult: 0.94 } },
    xuchang:   { normal: { atkMult: 0.89, defMult: 0.91, hpMult: 0.95 }, all: { atkMult: 1.18 }, strategist: { hpMult: 0.91, atkMult: 1.00 }, epic: { hpMult: 0.82, atkMult: 0.98 } },
    jianye:    { normal: { hpMult: 0.84, defMult: 0.93, atkMult: 0.96 }, strategist: { hpMult: 1.00, atkMult: 1.11 }, epic: { hpMult: 0.78, atkMult: 1.06 } },
  };

  TSG.getBattleBalanceTuning = function (chapterIdx, difficultyId, townId, isSiege) {
    var diffKey = TSG.DIFFICULTIES && TSG.DIFFICULTIES[difficultyId] ? difficultyId : 'normal';
    var ch = (typeof chapterIdx === 'number' && chapterIdx >= 0) ? Math.floor(chapterIdx) : 0;
    var bands = TSG.DIFFICULTY_BANDS || [];
    var band = bands[0];
    for (var i = 0; i < bands.length; i++) {
      if (ch >= bands[i].minCh && ch <= bands[i].maxCh) {
        band = bands[i];
        break;
      }
    }
    var base = (band && band[diffKey]) || (TSG.DIFFICULTIES && TSG.DIFFICULTIES[diffKey]) || { enemyHp: 1.0, enemyAtk: 1.0, enemyDef: 1.0 };
    var out = {
      enemyHp: typeof base.enemyHp === 'number' ? base.enemyHp : 1.0,
      enemyAtk: typeof base.enemyAtk === 'number' ? base.enemyAtk : 1.0,
      enemyDef: typeof base.enemyDef === 'number' ? base.enemyDef : 1.0,
      bossHpMult: 1.0,
      earlyTurnDmgCap: 0,
    };
    if (isSiege && townId && TSG.SIEGE_BALANCE_OVERRIDES && TSG.SIEGE_BALANCE_OVERRIDES[townId]) {
      var ov = TSG.SIEGE_BALANCE_OVERRIDES[townId];
      var applyOv = function (part) {
        if (!part) return;
        if (typeof part.hpMult === 'number') out.enemyHp *= part.hpMult;
        if (typeof part.atkMult === 'number') out.enemyAtk *= part.atkMult;
        if (typeof part.defMult === 'number') out.enemyDef *= part.defMult;
        if (typeof part.bossHpMult === 'number') out.bossHpMult *= part.bossHpMult;
        if (typeof part.earlyTurnDmgCap === 'number') out.earlyTurnDmgCap = part.earlyTurnDmgCap;
      };
      applyOv(ov.all);
      applyOv(ov[diffKey]);
    }
    return out;
  };

  // 只折算野战新增战利品，低储备、攻城和固定收入照常。
  TSG.changeGold = function(s, delta, label) {
    s.gold = (s.gold || 0) + delta;
    TSG.Journey?.cash(s,delta,label);
  };
  TSG.fieldGold = function(s, amount) {
    var reserve = s.chapterIdx ? 2500 + 1900 * s.chapterIdx : 900;
    return Math.floor(amount / Math.pow(Math.max(1, s.gold / reserve), 3));
  };

  // 全局系统设置（通过 TSG.Save.saveSettings / loadSettings 持久化）
  TSG.SETTINGS = {
    bgmVol: 0.7,
    sfxVol: 0.8,
    sfxMuted: false,
    audioMode: 'hd', // 'hd' 高清原声 (HD) | 'synth' 复古合成 (8-bit)
    battleSpeed: 1,
    difficulty: 'normal',
    commandMode: 'manual', // 'manual' 逐将下令 | 'squad' 全军快捷
  };

  // 五大兵种相克系统：骑→步→弓/策→水→骑
  TSG.TROOP_TYPES = {
    cav: { id: 'cav', name: '骑兵', short: '骑', color: '#f59e0b', beats: ['inf'] },
    inf: { id: 'inf', name: '步兵', short: '步', color: '#3fb950', beats: ['arc', 'str'] },
    arc: { id: 'arc', name: '弓弩', short: '弓', color: '#58b8ff', beats: ['nav'] },
    str: { id: 'str', name: '谋士', short: '策', color: '#c8a0ff', beats: ['nav'] },
    nav: { id: 'nav', name: '水甲', short: '水', color: '#38bdf8', beats: ['cav'] },
  };

  TSG.getTroopMatchup = function (atkType, defType) {
    var a = TSG.TROOP_TYPES[atkType] || TSG.TROOP_TYPES.inf;
    var d = TSG.TROOP_TYPES[defType] || TSG.TROOP_TYPES.inf;
    if (a.beats.indexOf(d.id) >= 0) return { mult: 1.20, label: '克制+20%', code: 'adv' };
    if (d.beats.indexOf(a.id) >= 0) return { mult: 0.85, label: '被克-15%', code: 'dis' };
    return { mult: 1.0, label: '', code: 'neu' };
  };

  // 战局动态天气系统（军师可通过「祈风计」主动更改）
  TSG.WEATHERS = {
    clear: { id: 'clear', name: '晴朗', desc: '天色清明，无额外修正', fireMod: 1.0,  waterMod: 1.0,  physMod: 1.0,  confuseBonus: 0,    color: '#ffe89c' },
    wind:  { id: 'wind',  name: '大风', desc: '烈风劲吹，火计威力+30%', fireMod: 1.30, waterMod: 1.0,  physMod: 1.0,  confuseBonus: 0,    color: '#9ce6ff' },
    rain:  { id: 'rain',  name: '暴雨', desc: '水计+30%，火计-25%',     fireMod: 0.75, waterMod: 1.30, physMod: 1.0,  confuseBonus: 0,    color: '#6bb8ff' },
    fog:   { id: 'fog',   name: '大雾', desc: '物伤-15%，疑心命中+15%', fireMod: 1.0,  waterMod: 1.0,  physMod: 0.85, confuseBonus: 0.15, color: '#cbd5e1' },
  };
  TSG.WEATHER_ORDER = ['clear', 'wind', 'rain', 'fog'];

  TSG.PROTAGONIST = {
    id: 'shu',
    name: '刘备军',
    short: '蜀',
    color: '#3fb950',
    startTown: 'taoyuan',
    startGold: 300,
    startLv: 1,
    startParty: ['liubei'],
    startStrategist: 'liubei',
    startItems: { chixindan: 5, zhaohundan: 1, zhifudan: 2, zhaoxiangling: 1 },
    desc: '自桃园村起兵，汇聚贤才、定鼎九州，谱写季汉兴亡史诗（184～280）！',
  };

  TSG.FACTIONS = {
    shu: TSG.PROTAGONIST,
  };

  TSG.FACTION_META = {
    shu: { name: '蜀', color: '#3fb950' },
    wei: { name: '魏', color: '#4c8dff' },
    wu: { name: '吴', color: '#f05048' },
    yellow: { name: '黄巾', color: '#e8b930' },
    dong: { name: '董卓', color: '#b45bd8' },
    yuan: { name: '袁绍', color: '#d8be4c' },
    jin: { name: '晋', color: '#a875ff' },
    qun: { name: '群雄', color: '#8f9db5' },
  };

  TSG.CHAPTERS = [
    {
      num: 1,
      year: '184年',
      title: '桃园初试',
      recLv: 2,
      targets: ['qingfeng', 'guangzong'],
      intro: '燕山南麓流众四起，冀州烽烟初燃。先赴清风寨平定关道练兵，再取广宗平定黄巾主力！',
      clearText: '广宗既定！缴获的太平道册中记载着天下郡县兵粮虚实，洛阳动荡亦已迫在眉睫。',
    },
    {
      num: 2,
      year: '190年',
      title: '讨董双关',
      recLv: 6,
      targets: ['sishui', 'hulao'],
      intro: '董卓挟西凉铁骑专擅朝政，镇守汜水、虎牢二关。破双关、斩华雄、战吕布！',
      clearText: '双关告破！吕布临退前冷笑：「董相已退守洛阳焚城西迁，想追便西进吧！」',
    },
    {
      num: 3,
      year: '190年',
      title: '洛阳烽火',
      recLv: 10,
      targets: ['luoyang', 'xuzhou'],
      intro: '虎牢已破。沿关道西进，救出洛阳百姓，截击董卓！',
      clearText: '旧都重光，徐州归附！然北方官渡与南阳新野局势渐紧，中原争霸序幕拉开。',
    },
    {
      num: 4,
      year: '200年',
      title: '卧龙出山',
      recLv: 13,
      targets: ['guandu', 'xinye'],
      intro: '河北袁绍屯兵官渡，新野亦有曹军精骑压境。解围之日，隆中卧龙将出山辅佐！',
      clearText: '诸葛亮纵论天下大势：先定荆州赤壁、西取益州天府，方可成鼎足北伐之局！',
    },
    {
      num: 5,
      year: '208年',
      title: '烈火赤壁',
      recLv: 16,
      targets: ['jiangxia', 'chibi'],
      intro: '夺江夏水营，先护渔船离岸，再借东南风烧断赤壁连舟。',
      clearText: '赤壁烈火照彻江天，曹军北退，天下进入三分新局！',
    },
    {
      num: 6,
      year: '214年',
      title: '西川基业',
      recLv: 19,
      targets: ['jingzhou', 'chengdu'],
      intro: '平定荆州门户，挥师西入天府成都，奠定益州根基！',
      clearText: '天府归心！刘备军以仁德安民，蜀汉基业稳如泰山。',
    },
    {
      num: 7,
      year: '219年',
      title: '汉中兴汉',
      recLv: 22,
      targets: ['hanzhong', 'qishan'],
      intro: '夺汉中要塞、进军祁山大营。北境奇才姜维尚在迷惘，待仁义之师感化！',
      clearText: '麒麟儿姜维归蜀！卧龙与麒麟双星耀世，北伐号角全面吹响！',
    },
    {
      num: 8,
      year: '228年',
      title: '秋风五丈',
      recLv: 25,
      targets: ['wuzhang', 'changan'],
      intro: '秋风五丈原，两军渭滨相持！破司马懿坚壁严阵，直取古都长安！',
      clearText: '渭南天明！诸葛亮与三军稳守大阵，蜀汉大军浩荡踏入关中长安！',
    },
    {
      num: 9,
      year: '263年',
      title: '王都决战',
      recLv: 28,
      targets: ['xuchang'],
      intro: '司马昭集晋室重兵据守许昌。今日便是新旧法统的正面决战！',
      clearText: '许昌王都易帜！司马昭败走江东，欲汇合水陆残部作最后一搏。',
    },
    {
      num: 10,
      year: '280年',
      title: '一统九州',
      recLv: 31,
      targets: ['jianye'],
      intro: '太康元年，晋帝司马炎据守建业行宫。挥师完成最终决战，还天下百年太平！',
      clearText: '建业烽烟尽散，九州重归统一！蜀汉改写百年乱世，百姓安居乐业！',
    },
  ];

  // Task 13.2 · 数据统计/成就剥离数值 Buff，仅保留只读荣誉记录与 Steam 成就映射
  TSG.ACHIEVEMENTS = [
    {
      id: 'kill_5k', name: '千人斩', desc: '累计歼敌兵力 5,000',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.killsSoldiers || 0) >= 5000; },
      bonus: null,
    },
    {
      id: 'kill_25k', name: '万人敌', desc: '累计歼敌兵力 25,000',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.killsSoldiers || 0) >= 25000; },
      bonus: null,
    },
    {
      id: 'kill_80k', name: '无双战神', desc: '累计歼敌兵力 80,000',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.killsSoldiers || 0) >= 80000; },
      bonus: null,
    },
    {
      id: 'gen_15', name: '名将克星', desc: '累计击败敌将 15 名',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.killsGenerals || 0) >= 15; },
      bonus: null,
    },
    {
      id: 'roster_8', name: '乱世伯乐', desc: '麾下拥有武将达到 8 名',
      rewardText: '荣誉战功',
      check: function (s) { return ((s.party ? s.party.length : 0) + (s.reserves ? s.reserves.length : 0)) >= 8; },
      bonus: null,
    },
    {
      id: 'chest_5', name: '寻宝达人', desc: '开启野外宝箱/秘宝 5 处',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.treasuresFound || 0) >= 5; },
      bonus: null,
    },
    {
      id: 'win_15', name: '连战连捷', desc: '累计取得战斗胜利 15 场',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.battlesWon || 0) >= 15; },
      bonus: null,
    },
    {
      id: 'win_40', name: '百战雄师', desc: '累计取得战斗胜利 40 场',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.battlesWon || 0) >= 40; },
      bonus: null,
    },
    {
      id: 'dungeon_1', name: '初探地宫', desc: '通关 1 座地下迷宫/祭坛',
      rewardText: '荣誉战功',
      check: function (s) { return Object.keys(s.clearedDungeons || {}).length >= 1; },
      bonus: null,
    },
    {
      id: 'dungeon_3', name: '破阵奇兵', desc: '通关 3 座地下迷宫/祭坛',
      rewardText: '荣誉战功',
      check: function (s) { return Object.keys(s.clearedDungeons || {}).length >= 3; },
      bonus: null,
    },
    {
      id: 'town_5', name: '割据一方', desc: '亲自攻下 5 座敌城',
      rewardText: '荣誉战功',
      check: function (s) {
        return Object.keys(s.townOwners || {}).filter(function (k) { return TSG.TOWNS[k] && TSG.TOWNS[k].defaultOwner!=='shu' && s.townOwners[k] === 'shu'; }).length >= 5;
      },
      bonus: null,
    },
    {
      id: 'town_12', name: '中兴汉室', desc: '亲自攻下 12 座敌城',
      rewardText: '荣誉战功',
      check: function (s) {
        return Object.keys(s.townOwners || {}).filter(function (k) { return TSG.TOWNS[k] && TSG.TOWNS[k].defaultOwner!=='shu' && s.townOwners[k] === 'shu'; }).length >= 12;
      },
      bonus: null,
    },
    {
      id: 'event_2', name: '名场面见证者', desc: '触发 2 次战中剧情事件',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.eventsTriggered || 0) >= 2; },
      bonus: null,
    },
    {
      id: 'forge_5', name: '整军备战', desc: '累计获得 8 场战斗胜利',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.battlesWon || 0) >= 8 || (s.stats.maxForge || 0) >= 5; },
      bonus: null,
    },
    // 高难挑战成就
    {
      id: 'flawless_siege', name: '完胜破城', desc: '无一人阵亡攻克任意敌方城关',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.flawlessSieges || 0) >= 1; },
      bonus: null,
    },
    {
      id: 'no_dungeon_boss', name: '孤军强袭', desc: '未破对应地宫直接攻克核心重镇',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.noDungeonBosses || 0) >= 1; },
      bonus: null,
    },
    {
      id: 'underdog_win', name: '以弱胜强', desc: '主将低于推荐≥2级攻克城关',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.underdogWins || 0) >= 1; },
      bonus: null,
    },
    {
      id: 'temper_master', name: '百战成钢', desc: '任意武将单项实战磨炼达到 +8',
      rewardText: '荣誉战功',
      check: function (s) {
        var all = (s.party || []).concat(s.reserves || []);
        return all.some(function (g) {
          if (!g || !g.temper) return false;
          return (g.temper.blade || 0) >= 8 || (g.temper.guard || 0) >= 8 || (g.temper.swift || 0) >= 8 || (g.temper.mind || 0) >= 8;
        });
      },
      bonus: null,
    },
    {
      id: 'event_6', name: '史诗亲历', desc: '累计触发 6 次战中剧情事件',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.eventsTriggered || 0) >= 6; },
      bonus: null,
    },
    {
      id: 'flawless_jianye', name: '太平盛世', desc: '无一人阵亡通关终章建业',
      category: 'challenge',
      rewardText: '荣誉战功',
      check: function (s) { return (s.stats.flawlessJianye || 0) >= 1; },
      bonus: null,
    },
    // TASK-26.3 · 战功扩容（保留原 20 项兼容 SteamBridge，扩充至 32 项，严格只读零加成）
    {
      id: 'prologue_done', name: '太平初起', desc: '完成第 0 章太平道起事序章',
      category: 'campaign',
      rewardText: '荣誉战功',
      check: function (s) { return !!s.prologueCompleted; },
      bonus: null,
    },
    {
      id: 'village_helper', name: '乡里义助', desc: '完成任意桃园或涿郡乡民互动小任务',
      category: 'explore',
      rewardText: '荣誉战功',
      check: function (s) { return Object.keys(s.villageQuestsDone || {}).length >= 1; },
      bonus: null,
    },
    {
      id: 'oath_brothers', name: '桃园结义', desc: '刘关张三兄弟聚首桃园完成结义',
      category: 'campaign',
      rewardText: '荣誉战功',
      check: function (s) { return !!(s.recruitedBrothers && s.recruitedBrothers.oathDone); },
      bonus: null,
    },
    {
      id: 'subboss_10', name: '征战十阵', desc: '累计攻克 10 场主线子战关隘',
      category: 'campaign',
      rewardText: '荣誉战功',
      check: function (s) {
        var f = (s.storyState && s.storyState.flags) || {};
        return Object.keys(f).filter(function (k) { return k.indexOf('won_') === 0 && f[k]; }).length >= 10;
      },
      bonus: null,
    },
    {
      id: 'subboss_25', name: '沙场宿将', desc: '累计攻克 25 场主线子战关隘',
      category: 'challenge',
      rewardText: '荣誉战功',
      check: function (s) {
        var f = (s.storyState && s.storyState.flags) || {};
        return Object.keys(f).filter(function (k) { return k.indexOf('won_') === 0 && f[k]; }).length >= 25;
      },
      bonus: null,
    },
    {
      id: 'choice_recorded', name: '史笔留痕', desc: '完成任意一次历史双选项抉择',
      category: 'choice',
      rewardText: '荣誉战功',
      check: function (s) {
        var f = (s.storyState && s.storyState.flags) || {};
        return Object.keys(f).some(function (k) { return k.indexOf('choice_applied_') === 0 && f[k]; });
      },
      bonus: null,
    },
    {
      id: 'honest_scribe', name: '秉笔直书', desc: '在【史册】本纪累计直书达 3 次',
      category: 'choice',
      rewardText: '荣誉战功',
      check: function (s) { return ((s.chronicle && s.chronicle.honest) || 0) >= 3; },
      bonus: null,
    },
    {
      id: 'civilians_guard', name: '济世安民', desc: '在乱世抉择中护持百姓免遭兵燹',
      category: 'choice',
      rewardText: '荣誉战功',
      check: function (s) { return !!(s.storyState && s.storyState.flags && s.storyState.flags.civilians_saved); },
      bonus: null,
    },
    {
      id: 'roster_50', name: '群英荟萃', desc: '【将录】累计收录 50 位正史人物',
      category: 'explore',
      rewardText: '荣誉战功',
      check: function (s) { return Object.keys(s.rosterSeen || {}).length >= 50; },
      bonus: null,
    },
    {
      id: 'roster_100', name: '汉末群像', desc: '【将录】累计收录 100 位正史人物',
      category: 'explore',
      rewardText: '荣誉战功',
      check: function (s) { return Object.keys(s.rosterSeen || {}).length >= 100; },
      bonus: null,
    },
    {
      id: 'formation_master', name: '阵法初成', desc: '启用非散开阵法编队征战',
      category: 'tactics',
      rewardText: '荣誉战功',
      check: function (s) { return !!(s.formation && s.formation !== 'san' && (s.stats && s.stats.battlesWon || 0) >= 1); },
      bonus: null,
    },
    {
      id: 'retire_witness', name: '功成身退', desc: '见证麾下老将年届归隐山林',
      category: 'choice',
      rewardText: '荣誉战功',
      check: function (s) {
        return Object.keys(s.retiredGenerals || {}).length >= 1
          || Object.keys(s.retired || {}).length >= 1
          || Object.keys(s.memorials || {}).length >= 1;
      },
      bonus: null,
    },
  ];
  // 补齐既有 20 项战功分类标签（战役/战术/探索/抉择/挑战）
  TSG.ACHIEVEMENT_CATEGORIES = [
    { id: 'campaign', label: '战役' },
    { id: 'tactics', label: '战术' },
    { id: 'explore', label: '探索' },
    { id: 'choice', label: '抉择' },
    { id: 'challenge', label: '挑战' },
  ];
  (function assignDefaultAchCategories() {
    var catMap = {
      kill_5k: 'campaign', kill_25k: 'campaign', kill_80k: 'challenge',
      gen_15: 'campaign', gen_40: 'challenge', roster_8: 'explore',
      win_10: 'campaign', win_30: 'campaign', win_80: 'challenge',
      town_5: 'campaign', town_12: 'campaign', town_20: 'challenge',
      treasure_5: 'explore', treasure_15: 'explore', chest_5: 'explore',
      dungeon_1: 'explore', dungeon_3: 'explore', dungeon_all: 'explore',
      forge_5: 'tactics', no_dungeon_boss: 'challenge',
      flawless_siege: 'challenge', flawless_jianye: 'challenge',
      underdog_win: 'tactics', temper_master: 'tactics', event_2: 'choice', event_6: 'choice',
    };
    TSG.ACHIEVEMENTS.forEach(function (a) {
      if (!a.category) a.category = catMap[a.id] || 'campaign';
    });
  })();

  // Phase 4 / P4-1 · 声明式品牌与发行更名配置（严禁改动下列冻结存档 Key 以保障旧档 100% 兼容）
  // 商业化发行前可通过 window.TSG_BRAND_OVERRIDE = TSG.BRAND.steamCandidate 一键切换原创标题
  var brandOverride = (typeof window !== 'undefined' && window.TSG_BRAND_OVERRIDE && typeof window.TSG_BRAND_OVERRIDE === 'object')
    ? window.TSG_BRAND_OVERRIDE
    : null;
  TSG.BRAND = {
    title: (brandOverride && brandOverride.title) || '三国孔明传·北伐版',
    titleDisplay: (brandOverride && brandOverride.titleDisplay) || '三国孔明传',
    subtitle: (brandOverride && brandOverride.subtitle) || '北伐版',
    tagline: (brandOverride && brandOverride.tagline) || '北伐版',
    badge: (brandOverride && brandOverride.badge) || 'FC RETRO',
    scrollTitle: (brandOverride && brandOverride.scrollTitle) || '季汉本纪',
    steamCandidate: {
      title: '季汉本纪：九州逆命',
      titleDisplay: '季 汉 本 纪',
      titleEn: 'Chronicles of Shu-Han: Mandate Rewritten',
      subtitle: '汉室兴替 · 蜀汉北伐史话（184～280）',
      tagline: '桃园起步 × 宏大九州 × 十章史传抉择 × 四幕群像本纪',
      badge: 'RETRO RPG',
      scrollTitle: '季汉本纪',
    },
    storageKeys: {
      savePrefix: 'tsg_fc_save_',
      saveSlots: ['tsg_fc_save_auto', 'tsg_fc_save_1', 'tsg_fc_save_2', 'tsg_fc_save_3'],
      settingsKey: 'tsg_fc_settings_v1',
      clearedKey: 'tsg_fc_cleared_v1',
      audioPrefsKey: 'tsg_audio_prefs',
      exportAppId: 'tsg_fc',
      frozenForCompatibility: true,
    },
  };

  TSG.LOCAL_HONOURS = [
    ['oath_return','故园三盏','结义后与兄弟重返桃园',s=>s.journey?.bowls],
    ['no_retreat','百战归来','赢得一百场战斗',s=>s.stats?.battlesWon>=100],
    ['siege_rescue','生死相托','以招魂丹救回同伴并取胜',s=>s.honours?.rescue],
    ['siege_shield','险中求生','替身木人挡下致命一击后取胜',s=>s.honours?.shield],
    ['siege_rematch','卷土重来','攻下曾经失守的战场',s=>s.honours?.rematch],
    ['siege_swift','疾如星火','三回合内攻下敌城',s=>s.honours?.swift],
    ['witness','察敌先机','亲见三位守将变阵',s=>Object.keys(s.journey?.bosses||{}).length>=3],
    ['road_notes','四方见闻','在酒馆记下五条不同线索',s=>s.journey?.notes?.length>=5]
  ].map(([id,name,desc,check])=>({id,name,desc,check,rewardText:'荣誉战功',bonus:null}));
  TSG.ALL_HONOURS=TSG.ACHIEVEMENTS.concat(TSG.LOCAL_HONOURS);
  TSG.learnedSince=function(s,lv){
    const now=TSG.getTeamLevel(s);
    return [...Object.values(TSG.SKILLS||{}),...Object.values(TSG.FORMATIONS||{})]
      .filter(k=>!k.workshop&&!k.lakeBook&&k.unlockLv>lv&&k.unlockLv<=now).map(k=>k.name).join('、');
  };
  TSG.checkAchievements = function (state) {
    if (!state) return [];
    state.stats = state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0 };
    state.unlockedAchievements = state.unlockedAchievements || {};
    var newly = [];
    for (var i = 0; i < TSG.ALL_HONOURS.length; i++) {
      var a = TSG.ALL_HONOURS[i];
      if (!state.unlockedAchievements[a.id] && a.check(state)) {
        state.unlockedAchievements[a.id] = true;
        newly.push(a);
        if (i<TSG.ACHIEVEMENTS.length && TSG.SteamBridge && typeof TSG.SteamBridge.unlockAchievement === 'function') {
          TSG.SteamBridge.unlockAchievement(a.id);
        }
      }
    }
    return newly;
  };

  // Task 13.2 · 统计/成就系统不再向任何战斗公式注入数值加成
  TSG.getAchievementBonuses = function () {
    return { atkPct: 0, defPct: 0, critBonus: 0, recruitBonus: 0, goldPct: 0, spMaxBonus: 0, hpPct: 0, magicPct: 0 };
  };
})();

window.TSG_ASSET_VERSION = '1.1.0';
