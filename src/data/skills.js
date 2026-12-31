(function () {
  window.TSG = window.TSG || {};

  TSG.SKILLS = {
    huoji: {
      id: 'huoji',
      name: '火计',
      sp: 5,
      type: 'attack',
      target: 'enemy_one',
      power: 195,
      unlockLv: 1,
      fx: 'fire',
      desc: '以烈火灼烧敌军单体',
    },
    yanhuo: {
      id: 'yanhuo',
      name: '业火计',
      sp: 10,
      type: 'attack',
      target: 'enemy_all',
      power: 225,
      unlockLv: 8,
      fx: 'fire',
      desc: '焚烧敌军全员',
    },
    shuiji: {
      id: 'shuiji',
      name: '水计',
      sp: 6,
      type: 'attack',
      target: 'enemy_one',
      power: 235,
      unlockLv: 3,
      fx: 'water',
      desc: '引水冲击敌军单体',
    },
    hongshui: {
      id: 'hongshui',
      name: '洪水计',
      sp: 12,
      type: 'attack',
      target: 'enemy_all',
      power: 285,
      unlockLv: 12,
      fx: 'water',
      desc: '奔涛席卷敌军全员',
    },
    luoshi: {
      id: 'luoshi',
      name: '落石计',
      sp: 8,
      type: 'attack',
      target: 'enemy_all',
      power: 160,
      unlockLv: 5,
      fx: 'rock',
      desc: '飞石砸击敌军全员',
    },
    chixin: {
      id: 'chixin',
      name: '赤心计',
      sp: 5,
      type: 'heal',
      target: 'ally_one',
      power: 0,
      healPctBase: 0.20,
      healPctMax: 0.30,
      unlockLv: 1,
      fx: 'heal',
      desc: '恢复我方单体约20%~30%兵力',
    },
    wanfu: {
      id: 'wanfu',
      name: '完复计',
      sp: 12,
      type: 'heal',
      target: 'ally_all',
      power: 0,
      healPctBase: 0.26,
      healPctMax: 0.36,
      unlockLv: 20,
      fx: 'heal',
      desc: '恢复我方全员约26%~36%兵力',
    },
    yixin: {
      id: 'yixin',
      name: '疑心计',
      sp: 6,
      type: 'confuse',
      target: 'enemy_one',
      power: 0,
      unlockLv: 4,
      fx: 'mind',
      desc: '惑乱敌军使其无法行动',
    },
    ansha: {
      id: 'ansha',
      name: '暗杀计',
      sp: 12,
      type: 'assassinate',
      target: 'enemy_one',
      power: 0,
      unlockLv: 14,
      fx: 'dark',
      desc: '奇袭敌将，概率秒杀或重创',
    },
    mianji: {
      id: 'mianji',
      name: '免击计',
      sp: 8,
      type: 'shield',
      target: 'ally_all',
      power: 2,
      unlockLv: 6,
      fx: 'shield',
      desc: '2回合内我方大幅减伤',
    },
    qifeng: {
      id: 'qifeng',
      name: '祈风计',
      sp: 8,
      unlockLv: 6,
      type: 'weather',
      target: 'all',
      fx: 'mind',
      desc: '改变战场天气（晴→风→雨→雾）',
    },
    pojia: {
      id: 'pojia',
      name: '破甲斩',
      sp: 5,
      type: 'phys_skill',
      target: 'enemy_one',
      power: 1.95,
      armorPierce: 0.6,
      unlockLv: 7,
      fx: 'slash',
      desc: '重击敌军单体并附加减防效果',
    },
    hengsao: {
      id: 'hengsao',
      name: '横扫千军',
      sp: 10,
      type: 'phys_all',
      target: 'enemy_all',
      power: 1.35,
      unlockLv: 16,
      fx: 'slash',
      desc: '物理横扫敌军全员',
    },
    guwu: {
      id: 'guwu',
      name: '鼓舞士气',
      sp: 8,
      type: 'rally',
      target: 'ally_all',
      power: 0,
      healPctBase: 0.08,
      healPctMax: 0.14,
      unlockLv: 9,
      fx: 'heal',
      desc: '全军解除混乱并恢复8%～14%兵力，受智力影响',
    },
    tianlei: {
      id: 'tianlei',
      name: '连环火矢',
      sp: 11,
      type: 'attack',
      target: 'enemy_one',
      power: 390,
      unlockLv: 13,
      fx: 'fire',
      desc: '集中弩阵与火矢重创敌军单体',
    },
  };

  TSG.SKILL_ORDER = [
    'huoji',
    'chixin',
    'shuiji',
    'yixin',
    'luoshi',
    'mianji',
    'qifeng',
    'yanhuo',
    'wanfu',
    'hongshui',
    'ansha',
    'pojia',
    'hengsao',
    'guwu',
    'tianlei',
  ];

  // 普通研习每级一项。支线秘计另计，始终保留各自的任务条件。
  const lessons = ['huoji','chixin','shuiji','luoshi','pojia','qifeng','yanhuo','wanfu','guwu','hongshui','yixin','tianlei','hengsao','mianji','ansha'];
  lessons.forEach((id,i)=>TSG.SKILLS[id].unlockLv=i+1);
  // 依次为单体火、全体水、破甲、全体落石、单体回复、全体火、全军振奋。
  const higher = [
    ['燎原炬','决堤计','裂甲斩','滚木礌石','回春计','火攻连营','鸣鼓振军'],
    ['焚辎计','引江计','破盾斩','飞岩阵','续命计','火龙阵','重整旗鼓'],
    ['焰矢阵','倒灌计','摧锋斩','崩山计','青囊术','烽火四起','同袍齐心'],
    ['烈焰穿营','白浪滔天','断金斩','石阵合围','金针度厄','风火连天','三军用命'],
    ['赤焰焚旗','江河倒卷','一刀破阵','山崩地裂','妙手回天','赤壁烈焰','众志成城']
  ];
  higher.forEach((row,tier)=>row.forEach((name,col)=>{
    const lv=16+tier*7+col, base=TSG.SKILLS[['huoji','hongshui','pojia','luoshi','chixin','yanhuo','guwu'][col]];
    const id=base.id+'_lv'+lv;
    const sk={...base,id,name,unlockLv:lv,sp:[10,15,9,14,8,17,14][col]+tier*3};
    if(col===2){
      sk.power=+(2.25+tier*.22).toFixed(2);
      sk.breakTurns=2+Math.floor(tier/2);
      sk.desc='单体武技，破甲 '+sk.breakTurns+' 回合';
    }else if(col===4||col===6){
      const pct=(col===4?34:28)+tier*(col===4?7:3);
      sk.healPctBase=pct/100;sk.healPctMax=(pct+7)/100;
      sk.desc=(col===4?'单体恢复':'全军解惑并恢复')+pct+'%～'+(pct+7)+'%兵力';
    }else{
      sk.power=[490,345,0,315,0,390][col]+[135,84,0,85,0,92][col]*tier;
      sk.desc=['火攻单体','水攻全军','','落石攻敌全军','','火攻全军'][col];
      if(col===3){sk.breakTurns=1+Math.floor(tier/2);sk.desc+='，破甲 '+sk.breakTurns+' 回合';}
    }
    TSG.SKILLS[id]=sk;TSG.SKILL_ORDER.push(id);
  }));
  // 初阶军医仅治一人，完整的全队救治留到中期。
  TSG.SKILLS.wanfu.unlockLv=20;
  TSG.SKILLS.chixin_lv20.unlockLv=8;
  Object.assign(TSG.SKILLS.chixin_lv20,{healPctBase:.28,healPctMax:.35,desc:'单体恢复28%～35%兵力，受智力影响'});
  TSG.SKILL_ORDER.sort((a,b)=>TSG.SKILLS[a].unlockLv-TSG.SKILLS[b].unlockLv);

  TSG.FORMATIONS = {
    san: {
      id: 'san',
      name: '散开阵',
      unlockLv: 1,
      minInt: 0,
      atkMod: 1.0,
      defMod: 1.0,
      spMod: 1.0,
      slotAtk: [1.0, 1.0, 1.0, 1.0, 1.0],
      slotDef: [1.0, 1.0, 1.0, 1.0, 1.0],
      desc: '基础阵型，攻守均衡无明显短板',
    },
    heyi: {
      id: 'heyi',
      name: '鹤翼阵',
      unlockLv: 4,
      minInt: 60,
      atkMod: 1.15,
      defMod: 1.05,
      spMod: 1.0,
      slotAtk: [1.12, 1.03, 0.96, 1.03, 1.12],
      slotDef: [0.96, 1.04, 1.12, 1.04, 0.96],
      desc: '双翼主攻，三位居中固守',
    },
    yulin: {
      id: 'yulin',
      name: '鱼鳞阵',
      unlockLv: 8,
      minInt: 68,
      atkMod: 1.25,
      defMod: 0.9,
      spMod: 1.05,
      slotAtk: [1.09, 1.17, 1.24, 1.17, 1.09],
      slotDef: [0.92, 0.9, 0.88, 0.9, 0.92],
      desc: '重甲强攻阵型，中路爆发大增但防御略降',
    },
    fengshi: {
      id: 'fengshi',
      name: '锋矢阵',
      unlockLv: 12,
      minInt: 76,
      atkMod: 1.0,
      defMod: 1.0,
      spMod: 1.0,
      slotAtk: [1.45, 1.31, 1.17, 1.04, 0.9],
      slotDef: [0.8, 1.02, 1.12, 1.18, 1.2],
      desc: '先登爆发阵型，1号位猛攻（+45%）但防脆（-20%），后排坚固',
    },
    bagua: {
      id: 'bagua',
      name: '八卦阵',
      unlockLv: 18,
      minInt: 88,
      requireStrategist: 'zhugeliang',
      atkMod: 1.15,
      defMod: 1.3,
      spMod: 0.85,
      slotAtk: [1.36, 1.21, 1.04, 1.21, 1.36],
      slotDef: [1.16, 1.42, 1.64, 1.42, 1.16],
      desc: '诸葛亮专属稳守阵法，八门变化、固守省策',
    },
  };

  for (const [id,name,unlockLv,atk,def,desc] of [
    ['fangyuan','方圆阵',5,[.92,.95,1,.95,.92],[1.18,1.12,1.1,1.12,1.18],'首尾设盾，稳守待援'],
    ['chongheng','冲衡阵',9,[1.23,1.15,1,.94,.94],[.86,.93,1,1.08,1.08],'前二位合击，后列掩护'],
    ['jixing','箕形阵',13,[1,1.18,.94,1.18,1],[1.08,.95,1.2,.95,1.08],'二、四位侧击，中军坚守'],
    ['yizi','一字阵',17,[1.14,1.14,1.14,1.14,1.14],[.94,.94,.94,.94,.94],'五路并进，攻强守弱']
  ]) TSG.FORMATIONS[id]={id,name,unlockLv,minInt:0,atkMod:1,defMod:1,spMod:1,slotAtk:atk,slotDef:def,desc};
  TSG.FORMATION_ORDER = Object.keys(TSG.FORMATIONS).sort((a,b)=>TSG.FORMATIONS[a].unlockLv-TSG.FORMATIONS[b].unlockLv);

  // 全军共享四系十六节点军略技能树（保留原 m1..m3 / c1..c3 / s1..s3 ID，100% 兼容旧存档）
  TSG.SKILL_TREE = {
    martial: {
      id: 'martial',
      name: '猛将系',
      color: '#B83B2A',
      nodes: [
        {
          id: 'm1', tier: 1, name: '先声夺人', cost: 1, req: null,
          desc: '首回合全军普攻必中，并附加 1 回合减防',
          bonus: { firstTurnTrueBreak: true },
        },
        {
          id: 'm2', tier: 2, name: '破甲重击', cost: 1, req: 'm1',
          desc: '暴击时回复 4 点 SP，减防 15%，解锁「破甲斩」',
          bonus: { critSpRegen: 4, armorPierce: 0.15 },
        },
        {
          id: 'm3', tier: 3, name: '乘胜追击', cost: 2, req: 'm2',
          desc: '斩杀敌将士气+10且下次普攻增攻+25%，解锁「横扫千军」',
          bonus: { killMomentum: true },
        },
        {
          id: 'm4', tier: 4, name: '万夫莫当', cost: 2, req: 'm3',
          desc: '暴击伤害+20%，额外穿透10%，斩杀敌将回4 SP',
          bonus: { critMultBonus: 0.20, armorPierce: 0.10, killSpRegen: 4 },
        },
      ],
    },
    command: {
      id: 'command',
      name: '统帅系',
      color: '#5A8F7B',
      nodes: [
        {
          id: 'c1', tier: 1, name: '固守待援', cost: 1, req: null,
          desc: '防御减伤由 45% 提至 60%，且防御额外回 3 SP',
          bonus: { defendEnhance: true },
        },
        {
          id: 'c2', tier: 2, name: '固若金汤', cost: 1, req: 'c1',
          desc: '开战首回合全军获免击护盾，计策减伤 15%，解锁「鼓舞士气」',
          bonus: { startBattleShield: true, magicResist: 0.15 },
        },
        {
          id: 'c3', tier: 3, name: '仁义之师', cost: 2, req: 'c2',
          desc: '劝降+15%，每回合末回兵5%并50%自解混乱',
          bonus: { recruitBonus: 15, regenPct: 0.05, autoCleanseChance: 0.5 },
        },
        {
          id: 'c4', tier: 4, name: '铜墙铁壁', cost: 2, req: 'c3',
          desc: '全军兵力上限+10%，开战士气+10，残血(<25%)减伤20%',
          bonus: { hpPct: 0.10, startMoraleBonus: 10, lowHpDmgReduce: 0.20 },
        },
      ],
    },
    strategy: {
      id: 'strategy',
      name: '军师系',
      color: '#C8A252',
      nodes: [
        {
          id: 's1', tier: 1, name: '运筹帷幄', cost: 1, req: null,
          desc: '策略点上限 +15，且每回合初自然回复 +2 SP',
          bonus: { spMaxBonus: 15, turnSpRegen: 2 },
        },
        {
          id: 's2', tier: 2, name: '奇门遁甲', cost: 1, req: 's1',
          desc: '疑心计命中 +15%、计策消耗 -15%，解锁「连环火矢」',
          bonus: { confuseBonus: 0.15, spDiscount: 0.15 },
        },
        {
          id: 's3', tier: 3, name: '借势乘风', cost: 2, req: 's2',
          desc: '顺应天气/地形的计策附加 2 回合减防，战后回 30% SP',
          bonus: { weatherBreak: true, spRecoverPct: 0.30 },
        },
        {
          id: 's4', tier: 4, name: '鬼神莫测', cost: 2, req: 's3',
          desc: '计策伤害 +18%，命中敌军属性弱点额外 +15%',
          bonus: { magicPct: 0.18, weaknessBonus: 0.15 },
        },
      ],
    },
    tactics: {
      id: 'tactics',
      name: '奇谋系',
      color: '#4c8dff',
      nodes: [
        {
          id: 't1', tier: 1, name: '观势察微', cost: 1, req: null,
          desc: '命中敌军属性弱点伤害 +15%，全军先手速度 +10%',
          bonus: { weaknessBonus: 0.15, spdPct: 0.10 },
        },
        {
          id: 't2', tier: 2, name: '兵贵神速', cost: 1, req: 't1',
          desc: '普攻闪避 +6%，战后黄金收益 +12%',
          bonus: { evadeBonus: 0.06, goldPct: 0.12 },
        },
        {
          id: 't3', tier: 3, name: '连环焚舟', cost: 2, req: 't2',
          desc: '火/水/落石计策 35% 几率返还 3 点 SP',
          bonus: { elemSpRefundChance: 0.35, elemSpRefundAmt: 3 },
        },
        {
          id: 't4', tier: 4, name: '卧龙天工', cost: 2, req: 't3',
          desc: '计策消耗再 -10%，道具回复与效果 +25%',
          bonus: { spDiscount: 0.10, itemPotency: 0.25 },
        },
      ],
    },
  };

  TSG.TREE_BRANCHES = ['martial', 'command', 'strategy', 'tactics'];

  TSG.findTreeNode = function (nodeId) {
    for (var i = 0; i < TSG.TREE_BRANCHES.length; i++) {
      var br = TSG.SKILL_TREE[TSG.TREE_BRANCHES[i]];
      for (var j = 0; j < br.nodes.length; j++) {
        if (br.nodes[j].id === nodeId) return br.nodes[j];
      }
    }
    return null;
  };

  TSG.getTreeBonuses = function (state) {
    var b = {
      atkPct: 0, defPct: 0, hpPct: 0, manualCrit: 0, armorPierce: 0, critMultBonus: 0,
      magicResist: 0, recruitBonus: 0, regenPct: 0,
      spMaxBonus: 0, magicPct: 0, confuseBonus: 0, spDiscount: 0, spRecoverPct: 0,
      firstTurnTrueBreak: false, critSpRegen: 0, killMomentum: false, killSpRegen: 0,
      defendEnhance: false, startBattleShield: false, autoCleanseChance: 0,
      startMoraleBonus: 0, lowHpDmgReduce: 0,
      turnSpRegen: 0, weatherBreak: false,
      weaknessBonus: 0, spdPct: 0, evadeBonus: 0, goldPct: 0,
      elemSpRefundChance: 0, elemSpRefundAmt: 0, itemPotency: 0,
    };
    if (!state || !state.unlockedNodes) return b;
    Object.keys(state.unlockedNodes).forEach(function (nid) {
      if (!state.unlockedNodes[nid]) return;
      var node = TSG.findTreeNode(nid);
      if (node && node.bonus) {
        Object.keys(node.bonus).forEach(function (k) {
          if (typeof node.bonus[k] === 'boolean') b[k] = b[k] || node.bonus[k];
          else b[k] = (b[k] || 0) + node.bonus[k];
        });
      }
    });
    return b;
  };

  TSG.canUnlockNode = function (state, nodeId) {
    if (!state) return false;
    var node = TSG.findTreeNode(nodeId);
    if (!node) return false;
    var unlocked = state.unlockedNodes || {};
    if (unlocked[nodeId]) return false;
    if (node.req && !unlocked[node.req]) return false;
    return (state.skillPoints || 0) >= node.cost;
  };

  TSG.unlockTreeNode = function (state, nodeId) {
    if (!TSG.canUnlockNode(state, nodeId)) return null;
    var node = TSG.findTreeNode(nodeId);
    state.unlockedNodes = state.unlockedNodes || {};
    state.skillPoints = (state.skillPoints || 0) - node.cost;
    state.unlockedNodes[nodeId] = true;
    // 兵力/策略上限类节点立刻生效
    if (node.bonus && node.bonus.hpPct && state.party) {
      state.party.forEach(function (g) {
        if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
      });
    }
    if (node.bonus && node.bonus.spMaxBonus) {
      state.sp = (state.sp || 0) + node.bonus.spMaxBonus;
    }
    return node;
  };
})();
