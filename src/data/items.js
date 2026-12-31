(function () {
  window.TSG = window.TSG || {};

  TSG.EQUIP_SLOTS = ['weapon', 'helmet', 'armor', 'shield', 'mount', 'book'];
  TSG.SLOT_NAMES = {
    weapon: '武器',
    helmet: '头盔',
    armor: '铠甲',
    shield: '盾牌',
    mount: '坐骑',
    book: '宝物',
  };

  TSG.ITEMS = {
    // ===== 武器 (weapon) · 五大兵系（枪/刀/剑/弓/扇） =====
    duanjian: { id: 'duanjian', name: '短剑', type: 'weapon', weaponType: 'sword', atk: 12, price: 120, desc: '攻击+12' },
    qingtongjian: { id: 'qingtongjian', name: '青铜双剑', type: 'weapon', weaponType: 'sword', atk: 40, spdBonus: 4, price: 520, desc: '攻击+40 速度+4' },
    yitianjian: { id: 'yitianjian', name: '倚天佩剑', type: 'weapon', weaponType: 'sword', atk: 74, spdBonus: 6, price: 1520, desc: '攻击+74 速度+6' },
    tieqiang: { id: 'tieqiang', name: '铁枪', type: 'weapon', weaponType: 'spear', atk: 24, price: 280, desc: '攻击+24' },
    liangyinqiang: { id: 'liangyinqiang', name: '镔铁枪', type: 'weapon', weaponType: 'spear', atk: 52, price: 720, desc: '攻击+52' },
    longdanqiang: { id: 'longdanqiang', name: '龙胆亮银枪', type: 'weapon', weaponType: 'spear', atk: 92, spdBonus: 9, price: 1680, desc: '攻击+92 速度+9' },
    huanshoudao: { id: 'huanshoudao', name: '环首大刀', type: 'weapon', weaponType: 'blade', atk: 20, price: 230, desc: '攻击+20' },
    gangdao: { id: 'gangdao', name: '钢刀', type: 'weapon', weaponType: 'blade', atk: 38, price: 460, desc: '攻击+38' },
    gudingdao: { id: 'gudingdao', name: '厚背刀', type: 'weapon', weaponType: 'blade', atk: 54, price: 760, desc: '攻击+54' },
    qinglongdao: { id: 'qinglongdao', name: '青龙偃月刀', type: 'weapon', weaponType: 'blade', atk: 76, armorPierce: 0.05, price: 1580, desc: '攻击+76 破甲+5%' },
    pozhidao: { id: 'pozhidao', name: '破阵重刀', type: 'weapon', weaponType: 'blade', atk: 84, price: 1860, desc: '攻击+84' },
    sangmugong: { id: 'sangmugong', name: '桑木猎弓', type: 'weapon', weaponType: 'bow', atk: 16, price: 180, desc: '攻击+16' },
    luorigong: { id: 'luorigong', name: '角背弓', type: 'weapon', weaponType: 'bow', atk: 44, price: 580, desc: '攻击+44' },
    chuanyunnu: { id: 'chuanyunnu', name: '穿云连弩', type: 'weapon', weaponType: 'bow', atk: 72, critBonus: 0.04, price: 1480, desc: '攻击+72 暴击+4%' },
    baiyushan: { id: 'baiyushan', name: '白羽策扇', type: 'weapon', weaponType: 'fan', atk: 10, intBonus: 5, price: 200, desc: '攻击+10 智力+5' },
    heyushan: { id: 'heyushan', name: '雁羽扇', type: 'weapon', weaponType: 'fan', atk: 26, intBonus: 10, spBonus: 6, price: 620, desc: '攻击+26 智力+10 SP+6' },
    qixingshan: { id: 'qixingshan', name: '七星羽扇', type: 'weapon', weaponType: 'fan', atk: 44, intBonus: 15, spSave: 0.04, price: 1420, desc: '攻击+44 智力+15 节谋+4%' },
    fangtianji: { id: 'fangtianji', name: '方天画戟', type: 'weapon', weaponType: 'spear', atk: 89, armorPierce: 0.05, lifesteal: 0.02, price: 2180, desc: '攻击+89 破甲+5% 吸血+2%' },
    zhangbashemao: {
      id: 'zhangbashemao', name: '丈八蛇矛', type: 'weapon', weaponType: 'spear', atk: 84, strBonus: 8, armorPierce: 0.06, price: 0, hidden: true,
      desc: '神兵·攻击+84 武力+8 破甲+6%',
    },
    qixingbao: {
      id: 'qixingbao', name: '七星宝刀', type: 'weapon', weaponType: 'blade', atk: 68, intBonus: 10, lifesteal: 0.05, price: 0, hidden: true,
      desc: '神兵·攻击+68 智力+10 吸血+5%',
    },
    yuyushan: {
      id: 'yuyushan', name: '羽扇纶巾', type: 'weapon', weaponType: 'fan', atk: 52, intBonus: 18, spSave: 0.06, price: 0, hidden: true,
      desc: '神兵·攻击+52 智力+18 节谋+6%',
    },
    qilinjian: {
      id: 'qilinjian', name: '麒麟宝剑', type: 'weapon', weaponType: 'sword', atk: 88, armorPierce: 0.06, price: 0, hidden: true,
      desc: '神兵·攻击+88 破甲+6%',
    },

    // ===== 头盔 (helmet) =====
    gejin: { id: 'gejin', name: '葛巾', type: 'helmet', def: 6, hpBonus: 40, price: 110, desc: '防御+6 兵力+40' },
    tiedoumou: { id: 'tiedoumou', name: '铁兜鍪', type: 'helmet', def: 14, hpBonus: 100, price: 280, desc: '防御+14 兵力+100' },
    liangyinkui: { id: 'liangyinkui', name: '亮银盔', type: 'helmet', def: 26, hpBonus: 200, price: 720, desc: '防御+26 兵力+200' },
    fengchikui: {
      id: 'fengchikui', name: '凤翅紫金冠', type: 'helmet', def: 42, hpBonus: 360, antiConfuse: 0.25, price: 0, hidden: true,
      desc: '神冠·防御+42 兵力+360 抗混乱+25%',
    },

    // ===== 铠甲 (armor) =====
    bujia: { id: 'bujia', name: '布甲', type: 'armor', def: 10, price: 100, desc: '防御+10' },
    pijia: { id: 'pijia', name: '皮甲', type: 'armor', def: 20, price: 260, desc: '防御+20' },
    suozijia: { id: 'suozijia', name: '锁子甲', type: 'armor', def: 32, price: 440, desc: '防御+32' },
    tiekai: { id: 'tiekai', name: '铁铠', type: 'armor', def: 46, price: 780, desc: '防御+46' },
    huangjinkai: { id: 'huangjinkai', name: '黄金铠', type: 'armor', def: 64, magicResist: 0.06, price: 1480, desc: '防御+64 策防+6%' },
    chitu_armor: {
      id: 'chitu_armor', name: '赤兔铁甲', type: 'armor', def: 58, spdBonus: 15, price: 0, hidden: true,
      desc: '神铠·防御+58 速度+15',
    },
    longlindun: {
      id: 'longlindun', name: '龙鳞圣铠', type: 'armor', def: 82, magicResist: 0.10, price: 0, hidden: true,
      desc: '神铠·防御+82 策防+10%',
    },
    baguapao: {
      id: 'baguapao', name: '八卦鹤氅', type: 'armor', def: 68, magicResist: 0.10, spBonus: 8, price: 0, hidden: true,
      desc: '神铠·防御+68 策防+10% SP+8',
    },

    // ===== 盾牌 (shield) =====
    mudun: { id: 'mudun', name: '木盾', type: 'shield', def: 8, price: 110, desc: '防御+8' },
    tiedun: { id: 'tiedun', name: '铁圆盾', type: 'shield', def: 18, price: 300, desc: '防御+18' },
    xipidun: { id: 'xipidun', name: '犀皮大盾', type: 'shield', def: 32, dmgReduce: 0.06, price: 760, desc: '防御+32 减伤+6%' },
    xuantiedun: {
      id: 'xuantiedun', name: '玄铁宝盾', type: 'shield', def: 48, dmgReduce: 0.12, price: 0, hidden: true,
      desc: '神盾·防御+48 减伤+12%',
    },

    // ===== 坐骑 (mount) =====
    liema: { id: 'liema', name: '劣马', type: 'mount', spdBonus: 6, price: 160, desc: '速度+6' },
    zaohongma: { id: 'zaohongma', name: '枣红马', type: 'mount', spdBonus: 14, critBonus: 0.03, price: 400, desc: '速度+14 暴击+3%' },
    jueying: { id: 'jueying', name: '绝影', type: 'mount', spdBonus: 28, critBonus: 0.08, price: 1280, desc: '速度+28 暴击+8%' },
    feidian: {id:'feidian',name:'爪黄飞电',type:'mount',spdBonus:30,critBonus:.08,price:0,hidden:true,desc:'速度+30，暴击+8%，行军加快'},
    dilu: {
      id: 'dilu', name: '的卢', type: 'mount', spdBonus: 24, critBonus: 0.06, price: 0, hidden: true,
      desc: '名驹·速度+24 暴击+6%',
    },
    chitu: {
      id: 'chitu', name: '赤兔马', type: 'mount', spdBonus: 40, critBonus: 0.12, price: 0, hidden: true,
      desc: '神驹·速度+40 暴击+12%',
    },

    // ===== 兵书 (book) =====
    sanlue: { id: 'sanlue', name: '三略', type: 'book', intBonus: 8, spBonus: 8, price: 360, desc: '智力+8 SP上限+8' },
    qingnang: {
      id: 'qingnang', name: '青囊书', type: 'book', intBonus: 12, regenPct: 0.04, price: 0, hidden: true,
      desc: '奇书·智力+12 每回合回兵4%',
    },
    taiping: {
      id: 'taiping', name: '太平要术', type: 'book', intBonus: 18, spBonus: 16, spSave: 0.06, price: 0, hidden: true,
      desc: '奇书·智力+18 SP+16 节谋+6%',
    },
    sunzi: {
      id: 'sunzi', name: '孙子兵法', type: 'book', intBonus: 24, spBonus: 20, allPct: 0.08, spSave: 0.08, price: 0, hidden: true,
      desc: '圣书·智力+24 SP+20 攻防+8% 节谋+8%',
    },

    // ===== 消耗品 =====
    chixindan: {
      id: 'chixindan', name: '赤心丹', type: 'consumable', price: 60,
      effect: 'heal', power: 550, desc: '恢复单体550兵力',
    },
    dachixindan: {
      id: 'dachixindan', name: '大赤心丹', type: 'consumable', price: 180,
      effect: 'heal', power: 1600, desc: '恢复单体1600兵力',
    },
    ningshendan: {
      id: 'ningshendan', name: '凝神丹', type: 'consumable', price: 320,
      effect: 'sp', power: 55, desc: '恢复军师策略点55点',
    },
    zhaohundan: {
      id: 'zhaohundan', name: '招魂丹', type: 'consumable', price: 180,
      effect: 'revive', power: 0.5, desc: '复苏阵亡武将并恢复50%兵力',
    },
    zhifudan: {
      id: 'zhifudan', name: '智复丹', type: 'consumable', price: 150,
      effect: 'sp', power: 25, desc: '恢复军师策略点25点',
    },
    zhaoxiangling: {
      id: 'zhaoxiangling', name: '招降令', type: 'consumable', price: 260,
      effect: 'recruit', power: 35, desc: '提高战后劝降成功率35%',
    },
    yanmudan: {
      id: 'yanmudan', name: '烟幕弹', type: 'consumable', price: 220,
      effect: 'smoke', power: 2, desc: '战斗使用，令战场起大雾并降低敌军命中2回合',
    },
    pojiashi: {
      id: 'pojiashi', name: '破甲矢', type: 'consumable', price: 180,
      effect: 'armorBreak', power: 3, desc: '战斗使用，令目标破甲3回合（受物理伤害+12%）',
    },
    zhifengfu: {
      id: 'zhifengfu', name: '止风符', type: 'consumable', price: 200,
      effect: 'shiftWeather', power: 1, desc: '战斗使用，扭转战局天气（雾→晴，晴/雨→大风，大风→暴雨）',
    },
    tishenmuren: {
      id: 'tishenmuren', name: '替身木人', type: 'consumable', price: 380,
      effect: 'decoy', power: 0.4, desc: '战斗使用，令我方1人获得替身护符，抵挡1次致命伤并回复至40%兵力',
    },
    bazhenfu: {
      id: 'bazhenfu', name: '八阵符', type: 'consumable', price: 980,
      effect: 'shieldAll', power: 2, desc: '高阶军备：全军结阵护体2回合（所受物理与计策伤害大减）',
    },
    jixingliang: {
      id: 'jixingliang', name: '急行军粮', type: 'consumable', price: 820,
      effect: 'moraleHeal', power: 550, desc: '高阶军备：全军补粮恢复550兵力并提振士气+12',
    },
    jiuzhuanzhaohun: {
      id: 'jiuzhuanzhaohun', name: '九转招魂丹', type: 'consumable', price: 1180,
      effect: 'revive', power: 1.0, desc: '高阶军备：复苏阵亡武将并恢复100%满编兵力',
    },
  };

  TSG.isEquipItem = function (item) {
    return item && TSG.EQUIP_SLOTS.indexOf(item.type) >= 0;
  };

  // 商店只卖制式兵器。旧存档、武将原配与剧情奖励仍使用原 ID。
  for(const [base,name] of Object.entries({yitianjian:'百炼长剑',longdanqiang:'精钢长枪',qinglongdao:'偃月大刀',fangtianji:'破甲重戟',qixingshan:'军师羽扇',jueying:'乌骓马'})){
    const id='army_'+base;
    TSG.ITEMS[id]={...TSG.ITEMS[base],id,name};
  }
  TSG.SHOPS = {
    1: [
      'duanjian', 'huanshoudao', 'tieqiang', 'sangmugong', 'baiyushan',
      'gejin', 'bujia', 'pijia', 'mudun', 'liema',
      'chixindan', 'zhifudan', 'zhaohundan',
    ],
    2: [
      'qingtongjian', 'tieqiang', 'liangyinqiang', 'gangdao', 'gudingdao', 'luorigong', 'heyushan',
      'tiedoumou', 'pijia', 'suozijia', 'tiekai',
      'tiedun', 'zaohongma', 'sanlue', 'chixindan', 'dachixindan', 'zhifudan', 'zhaohundan',
      'yanmudan', 'pojiashi', 'zhifengfu', 'tishenmuren',
    ],
    3: [
      'army_yitianjian', 'army_longdanqiang', 'gudingdao', 'army_qinglongdao', 'pozhidao', 'chuanyunnu', 'army_qixingshan', 'army_fangtianji',
      'liangyinkui', 'tiekai', 'huangjinkai',
      'xipidun', 'army_jueying', 'sanlue', 'chixindan', 'dachixindan', 'zhifudan', 'ningshendan', 'zhaohundan', 'jiuzhuanzhaohun',
      'yanmudan', 'pojiashi', 'zhifengfu', 'tishenmuren', 'bazhenfu', 'jixingliang',
    ],
  };
})();
