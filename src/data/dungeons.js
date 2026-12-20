(function () {
  window.TSG = window.TSG || {};

  // # 石墙  . 地面  E 出口  S 机关  L 铁闸门  F 火把  T 宝箱  B 祭坛精英
  // 每座迷宫严格 24x18
  TSG.DUNGEONS = {
    qingfeng_cave: {
      id: 'qingfeng_cave',
      name: '清风山洞',
      biome: 'cave',
      biomeName: '青峰岩洞',
      worldX: 102,
      worldY: 16,
      linkedTown: 'qingfeng',
      recLv: 2,
      desc: '清风寨后山的暗道，摧毁粮仓祭坛可削弱清风寨守军 15% 兵力！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['shanzei', 'shanzei'], ['shanzei', 'huangjin']],
      lvRange: [2, 3],
      introDialog: [
        { speaker: '简雍', text: '（……若未曾进洞先听乡亲提过：山贼竟把暗哨与粮草藏在这山洞里。）' },
        { speaker: '张飞', text: '嘿嘿，踩开里头的石板机关就能打开铁闸门！待俺进去捣了他的老窝！' },
      ],
      bossDialog: [
        { speaker: '山贼头目', text: '谁这么大胆，竟敢摸进清风山洞烧我粮草？弟兄们，上！' },
      ],
      clearDialog: [
        { speaker: '关羽', text: '粮仓已毁，清风寨守军士气大挫。' },
        { speaker: '提示', text: '[提示] 通关「清风山洞」：攻打清风寨时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'dengmao', lv: 3 }, { id: 'shanzei', lv: 2 }, { id: 'shanzei', lv: 2 },
      ],
      chests: {
        '20,2': { id: 'dc_qf_1', name: '山洞藏金箱', gold: 260, itemId: 'gejin' },
        '3,2': { id: 'dc_qf_2', name: '山贼私藏宝匣', gold: 150, itemId: 'mudun' },
      },
      map: [
        '########################',
        '#F....................F#',
        '#..T....######......T..#',
        '#.......#....#.........#',
        '#..##...#..B.#...##....#',
        '#..##...##LL##...##....#',
        '#......................#',
        '####..F...##...F..######',
        '#.........##...........#',
        '#..###..........###....#',
        '#..#.#..######..#.#..S.#',
        '#..#.#..#F..F#..#.#....#',
        '#....#..#....#..#..##..#',
        '#..F.#..........#..##..#',
        '#....######..####......#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    guangzong_crypt: {
      id: 'guangzong_crypt',
      name: '广宗黄巾地宫',
      biome: 'crypt',
      biomeName: '黄巾地窖',
      worldX: 80,
      worldY: 26,
      linkedTown: 'guangzong',
      recLv: 4,
      desc: '张角暗中祭炼「黄天残卷」的地下祭坛，摧毁后可大幅削弱广宗敌军！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['huangjin', 'huangjin'], ['huangjin', 'xiliang']],
      lvRange: [4, 5],
      introDialog: [
        { speaker: '简雍', text: '这股阴冷的黑气……果然是从广宗城外的地宫里散出来的。' },
        { speaker: '刘备', text: '小心脚下的机关与火把影里的黄巾伏兵，切勿冒进。' },
      ],
      bossDialog: [
        { speaker: '张宝', text: '地公祭坛岂容外人亵渎！看我召来地宫妖兵！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '妖坛碎裂，黑雾消散了大半。' },
        { speaker: '提示', text: '[提示] 通关「广宗黄巾地宫」：攻打广宗时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'zhangbao', lv: 5 }, { id: 'huangjin', lv: 4 }, { id: 'huangjin', lv: 4 },
      ],
      chests: {
        '20,2': { id: 'dc_gz_1', name: '地宫铜匣', gold: 340, itemId: 'tiedoumou' },
        '2,4': { id: 'dc_gz_2', name: '道士密箱', gold: 220, itemId: 'sanlue' },
      },
      map: [
        '########################',
        '#F..##............##..F#',
        '#...##..##LL##..##..T..#',
        '#.......#F..F#.........#',
        '#.T.##..#..B.#..##.###.#',
        '#...##..######..##.#S#.#',
        '#..................#.#.#',
        '###..F..######..F..#...#',
        '#.......#....#.....###.#',
        '#..###..#.##.#..##.....#',
        '#..#.#..#.##.#..##..F..#',
        '#..#.#..........##.....#',
        '#..#.#..######.....##..#',
        '#..F.#..#F..F#..F..##..#',
        '#....#..#....#.....##..#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    luoyang_tomb: {
      id: 'luoyang_tomb',
      name: '洛阳皇陵密道',
      biome: 'tomb',
      biomeName: '帝王金陵',
      worldX: 36,
      worldY: 42,
      linkedTown: 'luoyang',
      recLv: 9,
      desc: '董卓偷藏第一枚暗影龙玺的皇陵地宫，毁掉祭坛后攻克洛阳事半功倍！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['xiliang', 'xiliang'], ['xiliang', 'hubao']],
      lvRange: [8, 10],
      introDialog: [
        { speaker: '简雍', text: '汉室先帝的皇陵竟被董卓改造成暗影祭坛……实在罪无可恕！' },
        { speaker: '关羽', text: '玄德兄，铁闸机关多半藏在右侧密室。先破祭坛，再取洛阳！' },
      ],
      bossDialog: [
        { speaker: '华雄', text: '又见面了！相国命我死守龙玺祭坛，休想再往前一步！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '皇陵暗影祭坛已毁，第一枚龙玺失去根基。' },
        { speaker: '提示', text: '[提示] 通关「洛阳皇陵密道」：攻打洛阳时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'huaxiong', lv: 10 }, { id: 'xiliang', lv: 9 }, { id: 'xiliang', lv: 9 },
        { id: 'hubao', lv: 8 },
      ],
      chests: {
        '20,2': { id: 'dc_ly_1', name: '皇陵御宝', gold: 520, itemId: 'liangyinkui' },
        '3,2': { id: 'dc_ly_2', name: '西凉将军秘匣', gold: 380, itemId: 'xipidun' },
      },
      map: [
        '########################',
        '#F....................F#',
        '#..T..#####LL#####..T..#',
        '#.....#F...B....F#.....#',
        '#.##..#..........#..##.#',
        '#.##..############..##.#',
        '#........F....F........#',
        '####..##........##..####',
        '#.....##..####..##.....#',
        '#..F..##..#..#..##..F..#',
        '#.........#..#......S..#',
        '#.######..#..#..######.#',
        '#.#F..F#........#F..F#.#',
        '#.#....#..####..#....#.#',
        '#......#..#..#..#......#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    chibi_waterway: {
      id: 'chibi_waterway',
      name: '赤壁水寨暗道',
      biome: 'waterway',
      biomeName: '赤壁水寨',
      worldX: 98,
      worldY: 62,
      linkedTown: 'chibi',
      recLv: 16,
      desc: '曹军藏于长江北岸的铁索暗渠，截断火油补给可削弱赤壁水寨守军 15% 兵力！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['shuijun', 'shuijun'], ['shuijun', 'hubao']],
      lvRange: [15, 17],
      introDialog: [
        { speaker: '诸葛亮', text: '此暗道通向曹军铁索锚地。若能先行截断其火油与链索枢纽，赤壁一战胜算更增。' },
        { speaker: '赵云', text: '末将愿为前锋，只是潮湿甬道易伏精兵，请主公留意两侧火把。' },
      ],
      bossDialog: [
        { speaker: '蔡瑁', text: '竟有人摸进我水寨暗渠！休想碰这铁索机关半根毫毛！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '铁索枢纽已松，火油尽倾江心。' },
        { speaker: '提示', text: '[提示] 通关「赤壁水寨暗道」：攻打赤壁水寨时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'caimao', lv: 16 }, { id: 'shuijun', lv: 15 }, { id: 'shuijun', lv: 15 },
        { id: 'hubao', lv: 15 },
      ],
      chests: {
        '20,2': { id: 'dc_cb_1', name: '水寨沉铁箱', gold: 600, itemId: 'liangyinkui' },
        '3,2': { id: 'dc_cb_2', name: '都督私藏宝匣', gold: 500, itemId: 'xipidun' },
      },
      map: [
        '########################',
        '#F....................F#',
        '#..T...####LL####...T..#',
        '#..#...#F..B...F#...#..#',
        '#..#...#........#...#..#',
        '#..##..##########..##..#',
        '#.........F..F.........#',
        '###..###........###..###',
        '#....#.#..####..#.#....#',
        '#.S..#.#..#..#..#.#..F.#',
        '#.#..#....#..#....#..#.#',
        '#.#..###..#..#..###..#.#',
        '#.#F...#........#...F#.#',
        '#..##..#..####..#..##..#',
        '#......#........#......#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    jiange_pass: {
      id: 'jiange_pass',
      name: '剑阁古栈道',
      biome: 'cliff',
      biomeName: '剑阁栈道',
      worldX: 14,
      worldY: 60,
      linkedTown: 'hanzhong',
      recLv: 21,
      desc: '入汉中必经的峭壁密栈，摧毁魏军前哨粮站可削弱汉中守军 15% 兵力！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['hubao', 'xiliang'], ['hubao', 'hubao']],
      lvRange: [20, 22],
      introDialog: [
        { speaker: '黄忠', text: '嘿，蜀道难，这暗藏在绝壁里的古栈道更险。偏偏魏军把转运粮仓藏在了此处！' },
        { speaker: '诸葛亮', text: '先踏石板机关开启铁闸，截断其栈道补给，汉中之战便可少流许多血。' },
      ],
      bossDialog: [
        { speaker: '张郃', text: '料到蜀军会走奇道！今日便叫你们见识老夫的巧变阵势！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '粮道既断，汉中魏军必然人心惶惶。' },
        { speaker: '提示', text: '[提示] 通关「剑阁古栈道」：攻打汉中时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'zhanghe', lv: 21 }, { id: 'hubao', lv: 20 }, { id: 'hubao', lv: 20 },
        { id: 'xiliang', lv: 20 },
      ],
      chests: {
        '20,2': { id: 'dc_jg_1', name: '栈道军械箱', gold: 750, itemId: 'tiekai' },
        '3,2': { id: 'dc_jg_2', name: '古道良驹匣', gold: 650, itemId: 'jueying' },
      },
      map: [
        '########################',
        '#F..#..............#..F#',
        '#..T#..####LL####..#T..#',
        '#...#..#F......F#..#...#',
        '#...#..#...B....#..#...#',
        '##..#..##########..#..##',
        '#......F........F......#',
        '#..####..##..##..####..#',
        '#..#.....#....#.....#..#',
        '#..#..F..#.##.#..F..#..#',
        '#..#.....#.##.#.....#..#',
        '#..###...#....#...###..#',
        '#....#...##..##...#..S.#',
        '###..#..F......F..#..#.#',
        '#....#............#....#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    wuzhang_altar: {
      id: 'wuzhang_altar',
      name: '五丈原星坛',
      biome: 'altar',
      biomeName: '五丈星坛',
      worldX: 20,
      worldY: 31,
      linkedTown: 'wuzhang',
      recLv: 24,
      desc: '司马懿暗设的锁星祭坛，破除后不仅削弱五丈原守军 15% 兵力，更能护持七星灯！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['hubao', 'jinbing'], ['hubao', 'hubao']],
      lvRange: [23, 25],
      introDialog: [
        { speaker: '姜维', text: '丞相，北原地下竟另有一座逆星祭坛！司马懿是想借地脉压制七星灯的灵光！' },
        { speaker: '诸葛亮', text: '好深沉的冢虎……伯约，随我一同入坛破阵！' },
      ],
      bossDialog: [
        { speaker: '郭淮', text: '仲达早料到孔明会来毁坛！奉命死守星台，谁敢越雷池一步！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '星脉复明！今夜秋风再大，也吹不灭这盏续命灯了。' },
        { speaker: '提示', text: '[提示] 通关「五丈原星坛」：攻打五丈原时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'guohuai', lv: 25 }, { id: 'hubao', lv: 24 }, { id: 'hubao', lv: 24 },
        { id: 'jinbing', lv: 23 },
      ],
      chests: {
        '20,2': { id: 'dc_wz_1', name: '星坛御剑匣', gold: 900, itemId: 'qilinjian' },
        '3,2': { id: 'dc_wz_2', name: '北原仙鹤宝盒', gold: 800, itemId: 'baguapao' },
      },
      map: [
        '########################',
        '#F....................F#',
        '#..T..#####LL#####..T..#',
        '#.##..#F........F#..##.#',
        '#.....#....B.....#.....#',
        '#..#..############..#..#',
        '#..#..F..........F..#..#',
        '#..#..###..##..###..#..#',
        '#.....#.#..##..#.#.....#',
        '####..#.#......#.#..####',
        '#S....#..######..#.....#',
        '#..#..#..#F..F#..#..#..#',
        '#..#.....#....#.....#..#',
        '#..####..#.##.#..####..#',
        '#......F.#....#.F......#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },

    jianye_sanctum: {
      id: 'jianye_sanctum',
      name: '建业龙玺密殿',
      biome: 'sanctum',
      biomeName: '建业龙殿',
      worldX: 106,
      worldY: 84,
      linkedTown: 'jianye',
      recLv: 30,
      desc: '司马炎用以汇聚三玺执念的归晋密殿，毁掉阵眼可削弱建业终战守军 15% 兵力！',
      spawn: { x: 2, y: 15 },
      encounterPool: [['jinbing', 'jinbing'], ['jinbing', 'hubao']],
      lvRange: [29, 31],
      introDialog: [
        { speaker: '刘备', text: '这便是最后一座暗影密殿了。踏进去，百年的烽火与遗憾，都该有个了结。' },
        { speaker: '关羽', text: '从桃园到现在，兄弟们走过千山万水。这最后一战，某依然陪大哥走在前头。' },
      ],
      bossDialog: [
        { speaker: '杜预', text: '我乃晋室名帅杜预！只要三玺密殿不倒，归晋之势便如破竹！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '归晋阵眼已碎，司马炎的最后依仗动摇了。' },
        { speaker: '提示', text: '[提示] 通关「建业龙玺密殿」：攻打建业·归晋行宫时敌军兵力 -15%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'duyu', lv: 30 }, { id: 'jinbing', lv: 29 }, { id: 'jinbing', lv: 29 },
        { id: 'jinbing', lv: 29 },
      ],
      chests: {
        '20,2': { id: 'dc_jy_1', name: '密殿神戟箱', gold: 1200, itemId: 'fangtianji' },
        '3,2': { id: 'dc_jy_2', name: '金甲圣宝匣', gold: 1000, itemId: 'huangjinkai' },
      },
      map: [
        '########################',
        '#F....................F#',
        '#..T..#####LL#####..T..#',
        '#.....#F...B....F#.....#',
        '#.###.#..........#.###.#',
        '#...#.############.#...#',
        '#...#.##........##.#...#',
        '###.#....F.##.F....#.###',
        '#...####...##...####...#',
        '#...#..#...##...#..#.S.#',
        '#...#..#..####..#..#...#',
        '#.###..#........#..###.#',
        '#.#F...###.##.###...F#.#',
        '#.#......#.##.#......#.#',
        '#...###..........###...#',
        '#.E....................#',
        '#F....................F#',
        '########################',
      ],
    },
  };

  TSG.getDungeonAtWorld = function (x, y) {
    var keys = Object.keys(TSG.DUNGEONS);
    for (var i = 0; i < keys.length; i++) {
      var d = TSG.DUNGEONS[keys[i]];
      if (d.worldX === x && d.worldY === y) return d;
    }
    return null;
  };

  // ===== 山洞/地宫风险收益型 Roguelike 系统（祝福与诅咒均可带出山洞，持续 N 场战斗含攻城 Boss 战） =====
  TSG.ROGUE_PERKS = [
    { id: 'beishui', name: '背水狂澜', kind: 'mixed', battles: 4, gain: '物理攻+22%',        cost: '受击伤害+12%',     desc: '物理攻+22%，受击伤害+12%',         color: '#ff9c7a' },
    { id: 'shihun',  name: '暗影噬魂', kind: 'mixed', battles: 4, gain: '策威+28%，策耗-20%', cost: '每回合自损3%兵',   desc: '策威+28%，策耗-20%，每回合自损3%兵', color: '#c8a0ff' },
    { id: 'tanlang', name: '贪狼行军', kind: 'mixed', battles: 4, gain: '经验+45%，黄金+50%', cost: '敌攻+10%',         desc: '经验+45%，黄金+50%，敌攻+10%',       color: '#ffd85a' },
    { id: 'pojun',   name: '破军锋刃', kind: 'mixed', battles: 4, gain: '破甲+20%，暴击+10%', cost: '我方防御-10%',     desc: '破甲+20%，暴击+10%，我方防御-10%',   color: '#ffe878' },
    { id: 'tiebi',   name: '铁壁死守', kind: 'mixed', battles: 4, gain: '减伤18%，首回合护盾', cost: '物理攻-10%',      desc: '减伤18%，首回合护盾，物理攻-10%',    color: '#8ce8ff' },
    { id: 'huichun', name: '战意回春', kind: 'mixed', battles: 4, gain: '胜战回兵22%，每回合+4SP', cost: '黄金-20%',    desc: '胜战回兵22%，每回合+4SP，黄金-20%',  color: '#7dffab' },
  ];

  TSG.ROGUE_DEBUFFS = [
    { id: 'curse_chill', name: '地宫寒毒', kind: 'debuff', battles: 3, desc: '速度-12%，暴击-5%', color: '#c084fc' },
    { id: 'curse_rust',  name: '蚀甲瘴气', kind: 'debuff', battles: 3, desc: '防御-12%',          color: '#c084fc' },
    { id: 'curse_drain', name: '摄魂迷雾', kind: 'debuff', battles: 3, desc: '计策消耗+25%',      color: '#c084fc' },
    { id: 'curse_bleed', name: '暗影灼伤', kind: 'debuff', battles: 3, desc: '每回合全军损兵4%',  color: '#d946ef' },
  ];

  TSG.ROGUE_EFFECTS = {};
  TSG.ROGUE_PERKS.forEach(function (p) { TSG.ROGUE_EFFECTS[p.id] = p; });
  TSG.ROGUE_DEBUFFS.forEach(function (d) { TSG.ROGUE_EFFECTS[d.id] = d; });
  TSG.ROGUE_PERK_MAP = TSG.ROGUE_EFFECTS;

  TSG.addCaveEffect = function (state, id) {
    if (!state || !id) return null;
    var def = TSG.ROGUE_EFFECTS[id];
    if (!def) return null;
    var battles = def.battles || (def.kind === 'debuff' ? 3 : 4);
    if (TSG.Buffs && TSG.Buffs.add) {
      return TSG.Buffs.add(state, {
        id: id,
        source: 'dungeon',
        battlesLeft: battles,
        stackGroup: 'dungeon',
        payload: {},
      });
    }
    if (!Array.isArray(state.caveEffects)) state.caveEffects = [];
    var existingIdx = -1;
    for (var i = 0; i < state.caveEffects.length; i++) {
      if (state.caveEffects[i] && state.caveEffects[i].id === id) {
        existingIdx = i;
        break;
      }
    }
    var entry = { id: id, battlesLeft: battles };
    if (existingIdx >= 0) {
      state.caveEffects.splice(existingIdx, 1);
      state.caveEffects.push(entry);
    } else {
      if (state.caveEffects.length >= 3) {
        state.caveEffects.shift();
      }
      state.caveEffects.push(entry);
    }
    return entry;
  };

  TSG.cleanseCaveDebuffs = function (state) {
    if (!state) return 0;
    var removed = 0;
    if (TSG.Buffs && TSG.Buffs.removeByFilter) {
      removed += TSG.Buffs.removeByFilter(state, function (b, def) {
        var rDef = TSG.ROGUE_EFFECTS && TSG.ROGUE_EFFECTS[b.id];
        return (def && def.kind === 'debuff') || (rDef && rDef.kind === 'debuff');
      });
    }
    if (Array.isArray(state.caveEffects) && state.caveEffects.length > 0) {
      var before = state.caveEffects.length;
      state.caveEffects = state.caveEffects.filter(function (e) {
        var def = e && TSG.ROGUE_EFFECTS[e.id];
        return def && def.kind !== 'debuff';
      });
      removed += (before - state.caveEffects.length);
    }
    return removed;
  };

  TSG.DUNGEON_MAX_FLOORS = 3;

  TSG.buildRogueRun = function (dungeon, isRepeat, floor) {
    var curFloor = Math.max(1, Math.min(TSG.DUNGEON_MAX_FLOORS, floor || 1));
    var grid = dungeon.map.map(function (row) { return row.split(''); });
    var h = grid.length;
    var w = grid[0].length;
    var sx = dungeon.spawn.x;
    var sy = dungeon.spawn.y;

    // BFS 找出铁闸门开启前可达的空地 '.'
    var seen = {};
    var queue = [[sx, sy]];
    seen[sx + ',' + sy] = true;
    var candidates = [];
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      var cur = queue.shift();
      var cx = cur[0], cy = cur[1];
      if (grid[cy][cx] === '.' && (Math.abs(cx - sx) + Math.abs(cy - sy) >= 4)) {
        candidates.push({ x: cx, y: cy });
      }
      for (var i = 0; i < dirs.length; i++) {
        var nx = cx + dirs[i][0], ny = cy + dirs[i][1];
        var key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[key]) continue;
        var ch = grid[ny][nx];
        if (ch === '#' || ch === 'L') continue;
        seen[key] = true;
        queue.push([nx, ny]);
      }
    }

    // 洗牌候选格并尽量分散放置秘策碑 (R) + 奇遇点 (M)，深层略增奇遇数量
    for (var j = candidates.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var tmp = candidates[j]; candidates[j] = candidates[r]; candidates[r] = tmp;
    }
    var picked = [];
    var pickFar = function (minDist) {
      for (var k = 0; k < candidates.length; k++) {
        var c = candidates[k];
        if (picked.some(function (p) { return p.x === c.x && p.y === c.y; })) continue;
        var ok = picked.every(function (p) { return Math.abs(p.x - c.x) + Math.abs(p.y - c.y) >= minDist; });
        if (ok) { picked.push(c); return c; }
      }
      for (var m = 0; m < candidates.length; m++) {
        var c2 = candidates[m];
        if (!picked.some(function (p) { return p.x === c2.x && p.y === c2.y; })) { picked.push(c2); return c2; }
      }
      return null;
    };

    var steles = [];
    var mysteries = [];
    var steleCount = 2;
    var mysteryCount = curFloor >= 3 ? 3 : 2;
    for (var s = 0; s < steleCount; s++) {
      var pR = pickFar(5);
      if (pR) { grid[pR.y][pR.x] = 'R'; steles.push(pR.x + ',' + pR.y); }
    }
    for (var u = 0; u < mysteryCount; u++) {
      var pM = pickFar(4);
      if (pM) { grid[pM.y][pM.x] = 'M'; mysteries.push(pM.x + ',' + pM.y); }
    }

    return {
      map: grid.map(function (r) { return r.join(''); }),
      steles: steles,
      mysteries: mysteries,
      isRepeat: !!isRepeat,
      floor: curFloor,
    };
  };
})();
