(function () {
  window.TSG = window.TSG || {};

  TSG.GENERALS = {
    // 蜀
    liubei: {
      id: 'liubei', name: '刘备', faction: 'shu', str: 76, int: 78, spd: 74,
      baseSoldiers: 320, soldierGrowth: 105, color: '#3fb950', accent: '#f5d76e',
      recruitable: true, recruitRate: 40, weapon: 'duanjian', armor: 'bujia', bio: '汉室宗亲，仁德服人',
    },
    guanyu: {
      id: 'guanyu', name: '关羽', faction: 'shu', str: 97, int: 76, spd: 80,
      baseSoldiers: 360, soldierGrowth: 122, color: '#2ea043', accent: '#ff5252',
      recruitable: true, recruitRate: 25, weapon: 'huanshoudao', armor: 'bujia', bio: '威震华夏，万人敌',
    },
    zhangfei: {
      id: 'zhangfei', name: '张飞', faction: 'shu', str: 98, int: 46, spd: 76,
      baseSoldiers: 370, soldierGrowth: 125, color: '#1f6f3c', accent: '#222222',
      recruitable: true, recruitRate: 30, weapon: 'tieqiang', armor: 'bujia', bio: '当阳喝断桥，猛张飞',
    },
    zhaoyun: {
      id: 'zhaoyun', name: '赵云', faction: 'shu', str: 96, int: 78, spd: 94,
      baseSoldiers: 580, soldierGrowth: 110, color: '#d8e8f8', accent: '#3fb950',
      recruitable: true, recruitRate: 42, weapon: 'tieqiang', armor: 'pijia', bio: '常山赵子龙，一身是胆',
    },
    zhugeliang: {
      id: 'zhugeliang', name: '诸葛亮', faction: 'shu', str: 42, int: 100, spd: 82,
      baseSoldiers: 460, soldierGrowth: 88, color: '#eef4ff', accent: '#4eb870',
      recruitable: true, recruitRate: 55, weapon: 'baiyushan', armor: 'bujia', bio: '卧龙出山，算无遗策',
    },
    huangzhong: {
      id: 'huangzhong', name: '黄忠', faction: 'shu', str: 93, int: 62, spd: 72,
      baseSoldiers: 540, soldierGrowth: 100, color: '#58b368', accent: '#e8c458',
      recruitable: true, recruitRate: 48, weapon: 'luorigong', armor: 'suozijia', bio: '老当益壮，百步穿杨',
    },
    machao: {
      id: 'machao', name: '马超', faction: 'shu', str: 97, int: 54, spd: 92,
      baseSoldiers: 570, soldierGrowth: 106, color: '#d9d9d9', accent: '#56c271',
      recruitable: true, recruitRate: 38, weapon: 'tieqiang', armor: 'suozijia', bio: '锦马超，西凉雄狮',
    },
    jianyon: {
      id: 'jianyon', name: '简雍', faction: 'shu', str: 52, int: 74, spd: 68,
      baseSoldiers: 420, soldierGrowth: 78, color: '#56a36c', accent: '#c9e0b8',
      recruitable: true, recruitRate: 65, weapon: 'baiyushan', armor: 'bujia', bio: '随军谋士，善辩善谋',
    },

    // 魏
    caocao: {
      id: 'caocao', name: '曹操', faction: 'wei', str: 75, int: 92, spd: 84,
      baseSoldiers: 560, soldierGrowth: 102, color: '#3b6fe8', accent: '#ffd85a',
      recruitable: true, recruitRate: 25, weapon: 'duanjian', armor: 'pijia', bio: '乱世奸雄，挟天子令诸侯',
    },
    xiahoudun: {
      id: 'xiahoudun', name: '夏侯惇', faction: 'wei', str: 92, int: 60, spd: 76,
      baseSoldiers: 560, soldierGrowth: 105, color: '#2b54b8', accent: '#d85040',
      recruitable: true, recruitRate: 38, weapon: 'gangdao', armor: 'pijia', bio: '刚烈独眼，拔矢啖睛',
    },
    xiahouyuan: {
      id: 'xiahouyuan', name: '夏侯渊', faction: 'wei', str: 90, int: 58, spd: 88,
      baseSoldiers: 530, soldierGrowth: 98, color: '#4c8dff', accent: '#c8d8f8',
      recruitable: true, recruitRate: 42, weapon: 'luorigong', armor: 'pijia', bio: '虎步关右，疾如雷霆',
    },
    caoren: {
      id: 'caoren', name: '曹仁', faction: 'wei', str: 86, int: 68, spd: 70,
      baseSoldiers: 560, soldierGrowth: 102, color: '#355fb0', accent: '#b8c4e0',
      recruitable: true, recruitRate: 45, weapon: 'gangdao', armor: 'suozijia', bio: '天人将军，铁壁守城',
    },
    zhangliao: {
      id: 'zhangliao', name: '张辽', faction: 'wei', str: 94, int: 80, spd: 88,
      baseSoldiers: 580, soldierGrowth: 108, color: '#4476e0', accent: '#f0b830',
      recruitable: true, recruitRate: 45, weapon: 'liangyinqiang', armor: 'suozijia', bio: '威震逍遥津，文远将军',
    },
    xuchu: {
      id: 'xuchu', name: '许褚', faction: 'wei', str: 96, int: 42, spd: 70,
      baseSoldiers: 600, soldierGrowth: 112, color: '#2f4d9e', accent: '#f2f2f2',
      recruitable: true, recruitRate: 42, weapon: 'gangdao', armor: 'suozijia', bio: '虎痴大力，曹操近卫',
    },
    guojia: {
      id: 'guojia', name: '郭嘉', faction: 'wei', str: 36, int: 97, spd: 84,
      baseSoldiers: 430, soldierGrowth: 82, color: '#7ea8ff', accent: '#eef2ff',
      recruitable: true, recruitRate: 55, weapon: 'baiyushan', armor: 'bujia', bio: '鬼才奉孝，十胜十败',
    },
    simayi: {
      id: 'simayi', name: '司马懿', faction: 'wei', str: 62, int: 98, spd: 86,
      baseSoldiers: 510, soldierGrowth: 96, color: '#324a94', accent: '#a864d8',
      recruitable: true, recruitRate: 30, weapon: 'heyushan', armor: 'suozijia', bio: '冢虎隐忍，深谋远虑',
    },

    // 吴
    sunjian: {
      id: 'sunjian', name: '孙坚', faction: 'wu', str: 91, int: 74, spd: 82,
      baseSoldiers: 560, soldierGrowth: 104, color: '#e0483e', accent: '#ffd85a',
      recruitable: true, recruitRate: 35, weapon: 'qingtongjian', armor: 'pijia', bio: '江东猛虎，威名赫赫',
    },
    sunce: {
      id: 'sunce', name: '孙策', faction: 'wu', str: 94, int: 72, spd: 90,
      baseSoldiers: 560, soldierGrowth: 106, color: '#f05048', accent: '#f8e0a0',
      recruitable: true, recruitRate: 38, weapon: 'tieqiang', armor: 'pijia', bio: '江东小霸王，锋芒毕露',
    },
    zhouyu: {
      id: 'zhouyu', name: '周瑜', faction: 'wu', str: 74, int: 96, spd: 90,
      baseSoldiers: 500, soldierGrowth: 94, color: '#d83838', accent: '#f5f5f5',
      recruitable: true, recruitRate: 42, weapon: 'heyushan', armor: 'suozijia', bio: '江东周郎，善水战。赤壁一役，采黄盖之计，纵火船破曹军。',
    },
    ganning: {
      id: 'ganning', name: '甘宁', faction: 'wu', str: 94, int: 64, spd: 92,
      baseSoldiers: 540, soldierGrowth: 100, color: '#c93434', accent: '#ffcf56',
      recruitable: true, recruitRate: 48, weapon: 'gangdao', armor: 'pijia', bio: '锦帆游侠，百骑劫魏营',
    },
    taishici: {
      id: 'taishici', name: '太史慈', faction: 'wu', str: 94, int: 66, spd: 86,
      baseSoldiers: 550, soldierGrowth: 102, color: '#e85e4c', accent: '#3c3c4c',
      recruitable: true, recruitRate: 46, weapon: 'luorigong', armor: 'suozijia', bio: '笃烈信义，弓马娴熟',
    },
    chengpu: {
      id: 'chengpu', name: '程普', faction: 'wu', str: 82, int: 78, spd: 72,
      baseSoldiers: 510, soldierGrowth: 92, color: '#b5463c', accent: '#d8c4a0',
      recruitable: true, recruitRate: 58, weapon: 'tieqiang', armor: 'bujia', bio: '江东宿将，稳重多谋',
    },
    huanggai: {
      id: 'huanggai', name: '黄盖', faction: 'wu', str: 86, int: 68, spd: 70,
      baseSoldiers: 520, soldierGrowth: 95, color: '#c44b3c', accent: '#e08b46',
      recruitable: true, recruitRate: 55, weapon: 'huanshoudao', armor: 'pijia', bio: '赤壁苦肉，忠烈老将',
    },

    // 黄巾 / 董卓 / 袁绍 / 群雄
    zhangjiao: {
      id: 'zhangjiao', name: '张角', faction: 'yellow', str: 56, int: 86, spd: 72,
      baseSoldiers: 460, soldierGrowth: 82, color: '#e8b930', accent: '#f5f0c0',
      recruitable: false, recruitRate: 0, weapon: 'baiyushan', armor: 'bujia', bio: '天公将军，善妖术雷火',
    },
    zhangbao: {
      id: 'zhangbao', name: '张宝', faction: 'yellow', str: 62, int: 68, spd: 64,
      baseSoldiers: 340, soldierGrowth: 62, color: '#cfa228', accent: '#805a10',
      recruitable: false, recruitRate: 0, weapon: 'baiyushan', armor: 'bujia', bio: '地公将军',
    },
    zhangliang: {
      id: 'zhangliang', name: '张梁', faction: 'yellow', str: 66, int: 54, spd: 60,
      baseSoldiers: 360, soldierGrowth: 64, color: '#b89020', accent: '#684810',
      recruitable: false, recruitRate: 0, weapon: 'tieqiang', armor: 'bujia', bio: '人公将军',
    },
    huaxiong: {
      id: 'huaxiong', name: '华雄', faction: 'dong', str: 90, int: 46, spd: 74,
      baseSoldiers: 540, soldierGrowth: 98, color: '#9c4ec4', accent: '#f0b830',
      recruitable: false, recruitRate: 0, weapon: 'gangdao', armor: 'suozijia', bio: '西凉猛将，雄踞汜水虎牢',
    },
    lvbu: {
      id: 'lvbu', name: '吕布', faction: 'dong', str: 100, int: 38, spd: 96,
      baseSoldiers: 680, soldierGrowth: 120, color: '#c446d8', accent: '#ff5252',
      recruitable: true, recruitRate: 22, weapon: 'fangtianji', armor: 'tiekai', bio: '马中赤兔，人中吕布',
    },
    dongzhuo: {
      id: 'dongzhuo', name: '董卓', faction: 'dong', str: 78, int: 62, spd: 56,
      baseSoldiers: 620, soldierGrowth: 105, color: '#7a359e', accent: '#ffd85a',
      recruitable: false, recruitRate: 0, weapon: 'gangdao', armor: 'tiekai', bio: '西凉魔王，把持朝政',
    },
    yuanshao: {
      id: 'yuanshao', name: '袁绍', faction: 'yuan', str: 70, int: 72, spd: 64,
      baseSoldiers: 580, soldierGrowth: 98, color: '#d8be4c', accent: '#fff4c8',
      recruitable: true, recruitRate: 30, weapon: 'qingtongjian', armor: 'suozijia', bio: '四世三公，冀州之主',
    },
    yanliang: {
      id: 'yanliang', name: '颜良', faction: 'yuan', str: 93, int: 48, spd: 78,
      baseSoldiers: 550, soldierGrowth: 102, color: '#c0a840', accent: '#e04838',
      recruitable: false, recruitRate: 0, weapon: 'gangdao', armor: 'pijia', bio: '河北上将，勇冠三军',
    },
    wenchou: {
      id: 'wenchou', name: '文丑', faction: 'yuan', str: 92, int: 46, spd: 80,
      baseSoldiers: 540, soldierGrowth: 100, color: '#b89e34', accent: '#f0f0f0',
      recruitable: false, recruitRate: 0, weapon: 'tieqiang', armor: 'pijia', bio: '河北猛将，与颜良齐名',
    },

    // 野怪兵种
    huangjin: {
      id: 'huangjin', name: '黄巾道众', faction: 'yellow', str: 56, int: 32, spd: 54,
      baseSoldiers: 140, soldierGrowth: 40, color: '#cfa028', accent: '#48340c',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '流窜黄巾兵',
    },
    xiliang: {
      id: 'xiliang', name: '西凉骑', faction: 'dong', str: 72, int: 38, spd: 74,
      baseSoldiers: 300, soldierGrowth: 72, color: '#8f4eb5', accent: '#d8c4f0',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '剽悍西凉精骑',
    },
    jingbing: {
      id: 'jingbing', name: '荆州兵', faction: 'qun', str: 64, int: 48, spd: 60,
      baseSoldiers: 280, soldierGrowth: 66, color: '#6b85a0', accent: '#d8e4f0',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '荆州守备军',
    },
    shuijun: {
      id: 'shuijun', name: '江东水军', faction: 'wu', str: 68, int: 52, spd: 68,
      baseSoldiers: 290, soldierGrowth: 68, color: '#c45048', accent: '#58b8ff',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '精通水战之兵',
    },
    hubao: {
      id: 'hubao', name: '虎豹骑', faction: 'wei', str: 84, int: 54, spd: 82,
      baseSoldiers: 380, soldierGrowth: 88, color: '#3b6fe8', accent: '#ffd85a',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '天下精锐重骑',
    },

    // 三国中后期与归晋名将
    weiyan: {
      id: 'weiyan', name: '魏延', faction: 'shu', str: 93, int: 66, spd: 84,
      baseSoldiers: 580, soldierGrowth: 108, color: '#2e8f48', accent: '#f59e0b',
      recruitable: true, recruitRate: 46, weapon: 'gangdao', armor: 'suozijia', bio: '勇猛过人，镇守汉中十年',
    },
    jiangwei: {
      id: 'jiangwei', name: '姜维', faction: 'shu', str: 90, int: 92, spd: 88,
      baseSoldiers: 560, soldierGrowth: 104, color: '#45b868', accent: '#e8f4ff',
      recruitable: true, recruitRate: 52, weapon: 'liangyinqiang', armor: 'tiekai', bio: '麒麟儿，继承卧龙北伐遗志',
    },
    zhangren: {
      id: 'zhangren', name: '张任', faction: 'qun', str: 88, int: 74, spd: 80,
      baseSoldiers: 540, soldierGrowth: 98, color: '#7c8ba4', accent: '#ffd85a',
      recruitable: true, recruitRate: 40, weapon: 'tieqiang', armor: 'suozijia', bio: '益州忠勇名将，擅设伏兵',
    },
    chengong: {
      id: 'chengong', name: '陈宫', faction: 'qun', str: 54, int: 89, spd: 74,
      baseSoldiers: 460, soldierGrowth: 84, color: '#6b7e96', accent: '#d8e8f8',
      recruitable: true, recruitRate: 50, weapon: 'baiyushan', armor: 'pijia', bio: '刚烈谋士，辅佐吕布争霸',
    },
    zhanghe: {
      id: 'zhanghe', name: '张郃', faction: 'wei', str: 91, int: 78, spd: 86,
      baseSoldiers: 580, soldierGrowth: 106, color: '#3b6fe8', accent: '#b8d0ff',
      recruitable: true, recruitRate: 42, weapon: 'luorigong', armor: 'tiekai', bio: '巧变善阵，五子良将',
    },
    dengai: {
      id: 'dengai', name: '邓艾', faction: 'jin', str: 88, int: 92, spd: 82,
      baseSoldiers: 600, soldierGrowth: 112, color: '#8f60e8', accent: '#e8d8ff',
      recruitable: true, recruitRate: 36, weapon: 'liangyinqiang', armor: 'tiekai', bio: '偷渡阴平，奇袭成都',
    },
    zhonghui: {
      id: 'zhonghui', name: '钟会', faction: 'jin', str: 72, int: 91, spd: 84,
      baseSoldiers: 540, soldierGrowth: 98, color: '#9c70f0', accent: '#ffd85a',
      recruitable: true, recruitRate: 34, weapon: 'heyushan', armor: 'suozijia', bio: '年轻才俊，伐蜀主帅',
    },
    simazhao: {
      id: 'simazhao', name: '司马昭', faction: 'jin', str: 68, int: 94, spd: 82,
      baseSoldiers: 590, soldierGrowth: 108, color: '#7a4ad6', accent: '#f5d76e',
      recruitable: false, recruitRate: 0, weapon: 'qixingshan', armor: 'tiekai', bio: '晋王权倾朝野，司马昭之心',
    },
    simayan: {
      id: 'simayan', name: '司马炎', faction: 'jin', str: 74, int: 92, spd: 84,
      baseSoldiers: 680, soldierGrowth: 120, color: '#6b36c9', accent: '#ffd85a',
      recruitable: false, recruitRate: 0, weapon: 'qixingshan', armor: 'huangjinkai', bio: '晋武帝，终结三国乱世',
    },
    duyu: {
      id: 'duyu', name: '杜预', faction: 'jin', str: 78, int: 93, spd: 80,
      baseSoldiers: 610, soldierGrowth: 112, color: '#9a6cf0', accent: '#c8e4ff',
      recruitable: true, recruitRate: 38, weapon: 'qixingshan', armor: 'tiekai', bio: '破竹之势，灭吴名帅',
    },
    lukang: {
      id: 'lukang', name: '陆抗', faction: 'wu', str: 80, int: 94, spd: 84,
      baseSoldiers: 600, soldierGrowth: 110, color: '#d84642', accent: '#f5f0d8',
      recruitable: true, recruitRate: 44, weapon: 'qixingshan', armor: 'tiekai', bio: '江东最后柱石，智勇双全',
    },
    jinbing: {
      id: 'jinbing', name: '晋军精锐', faction: 'jin', str: 88, int: 62, spd: 82,
      baseSoldiers: 460, soldierGrowth: 96, color: '#8458d4', accent: '#ffd85a',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '大晋禁卫甲士',
    },

    // 新手村与前中期补全武将
    shanzei: {
      id: 'shanzei', name: '山寨流众', faction: 'qun', str: 56, int: 24, spd: 50,
      baseSoldiers: 150, soldierGrowth: 42, color: '#7a6855', accent: '#d8c29a',
      recruitable: false, recruitRate: 0, weapon: null, armor: null, bio: '盘踞燕山南麓的失田流众',
    },
    chengyuanzhi: {
      id: 'chengyuanzhi', name: '程远志', faction: 'yellow', str: 70, int: 40, spd: 56,
      baseSoldiers: 300, soldierGrowth: 68, color: '#d4a628', accent: '#5a3e10',
      recruitable: true, recruitRate: 58, weapon: 'tieqiang', armor: 'pijia', bio: '黄巾先锋大将，贪功轻敌',
    },
    dengmao: {
      id: 'dengmao', name: '邓茂', faction: 'yellow', str: 64, int: 36, spd: 52,
      baseSoldiers: 260, soldierGrowth: 52, color: '#b58d22', accent: '#422c0a',
      recruitable: true, recruitRate: 62, weapon: 'tieqiang', armor: 'bujia', bio: '程远志副将，盘踞清风寨',
    },
    caimao: {
      id: 'caimao', name: '蔡瑁', faction: 'wei', str: 70, int: 68, spd: 66,
      baseSoldiers: 460, soldierGrowth: 88, color: '#4c7ad8', accent: '#a8d8ff',
      recruitable: true, recruitRate: 48, weapon: 'tieqiang', armor: 'suozijia', bio: '荆州水军都督，熟谙水战',
    },
    guohuai: {
      id: 'guohuai', name: '郭淮', faction: 'wei', str: 84, int: 78, spd: 76,
      baseSoldiers: 560, soldierGrowth: 102, color: '#3b6fe8', accent: '#dce8ff',
      recruitable: true, recruitRate: 44, weapon: 'luorigong', armor: 'tiekai', bio: '镇守雍凉多年，稳健宿将',
    },
  };

  // 全员通用官职晋升（无专属，4阶晋升）
  TSG.RANKS = [
    { tier: 0, name: '校尉', reqLv: 1, cost: 0, statBonus: 0, hpPct: 0, critBonus: 0, magicResist: 0 },
    { tier: 1, name: '偏将军', reqLv: 8, cost: 400, statBonus: 2, hpPct: 0.05, critBonus: 0, magicResist: 0 },
    { tier: 2, name: '镇军将军', reqLv: 15, cost: 900, statBonus: 4, hpPct: 0.10, critBonus: 0, magicResist: 0 },
    { tier: 3, name: '车骑将军', reqLv: 22, cost: 1600, statBonus: 7, hpPct: 0.14, critBonus: 0.02, magicResist: 0 },
    { tier: 4, name: '大将军', reqLv: 28, cost: 2800, statBonus: 10, hpPct: 0.18, critBonus: 0.03, magicResist: 0.05 },
  ];

  TSG.getRankMeta = function (g) {
    var r = (g && typeof g.rank === 'number') ? g.rank : 0;
    if (r < 0) r = 0;
    if (r >= TSG.RANKS.length) r = TSG.RANKS.length - 1;
    return TSG.RANKS[r];
  };

  TSG.promoteGeneral = function (g, state) {
    if (!g || !state) return { ok: false, msg: '参数错误' };
    var cur = (typeof g.rank === 'number') ? g.rank : 0;
    if (cur >= TSG.RANKS.length - 1) return { ok: false, msg: g.name + ' 已位至大将军，无可再升！' };
    var next = TSG.RANKS[cur + 1];
    if (g.lv < next.reqLv) return { ok: false, msg: '晋升「' + next.name + '」需武将达到 ' + next.reqLv + ' 级！' };
    if (state.gold < next.cost) return { ok: false, msg: '黄金不足！晋升「' + next.name + '」需要 ' + next.cost + ' 金。' };
    var oldMaxSpP = (g.id === state.strategistId && TSG.getMaxSP) ? TSG.getMaxSP(g, state) : 0;
    TSG.changeGold(state, -next.cost, '晋升');
    g.rank = cur + 1;
    TSG.recalcGeneral(g, state);
    if (g.id === state.strategistId && TSG.getMaxSP) {
      var newMaxSpP = TSG.getMaxSP(g, state);
      if (newMaxSpP > oldMaxSpP) state.sp = Math.min(newMaxSpP, (state.sp || 0) + (newMaxSpP - oldMaxSpP));
    }
    return { ok: true, rank: next, msg: g.name + ' 晋升为「' + next.name + '」！武/智/速+' + next.statBonus + ' 兵力+' + Math.round(next.hpPct * 100) + '%！' };
  };

  // 实战磨炼系统（独立于等级之外，严格设上限防割草）
  TSG.TEMPER_CAPS = { blade: 12, guard: 12, swift: 10, mind: 10 };
  TSG.TEMPER_THRESHOLDS = { blade: 3, guard: 6, swift: 3, mind: 4 };
  TSG.TEMPER_LABELS = { blade: '锋刃(攻+1)', guard: '铁骨(防+1)', swift: '疾步(速+1)', mind: '心谋(智+1)' };

  TSG.addTemperExp = function (g, kind, amount) {
    if (!g || !kind || !TSG.TEMPER_CAPS[kind]) return { leveled: false };
    if (!g.temper) g.temper = { blade: 0, guard: 0, swift: 0, mind: 0 };
    if (!g.temperExp) g.temperExp = { blade: 0, guard: 0, swift: 0, mind: 0 };
    var cap = TSG.TEMPER_CAPS[kind];
    if ((g.temper[kind] || 0) >= cap) return { leveled: false };
    g.temperExp[kind] = (g.temperExp[kind] || 0) + (amount || 1);
    var req = TSG.TEMPER_THRESHOLDS[kind] || 4;
    if (g.temperExp[kind] >= req) {
      g.temperExp[kind] -= req;
      g.temper[kind] = Math.min(cap, (g.temper[kind] || 0) + 1);
      return { leveled: true, kind: kind, val: g.temper[kind], label: TSG.TEMPER_LABELS[kind] };
    }
    return { leveled: false };
  };

  TSG.nextExpFor = function (lv) {
    return Math.floor(110 * lv * lv * 0.62 + 115 * lv);
  };

  TSG.calcMaxSoldiers = function (base, growth, lv) {
    return Math.floor(base + growth * (lv - 1));
  };

  // 1226-Debug Item 29 · 队伍经验制：取消个人经验与换人重练惩罚，武将兵力由个人数值与队伍等级联动计算
  TSG.getTeamLevel = function (state) {
    if (!state) return 1;
    if (typeof state.teamLv === 'number' && state.teamLv >= 1) return Math.floor(state.teamLv);
    var pool = (state.party || []).concat(state.reserves || []);
    var maxLv = 1;
    for (var i = 0; i < pool.length; i++) {
      if (pool[i] && typeof pool[i].lv === 'number' && pool[i].lv > maxLv) maxLv = Math.floor(pool[i].lv);
    }
    return maxLv;
  };

  TSG.calcUnitMaxSoldiers = function (tplOrUnit, teamLv) {
    if (!tplOrUnit) return 200;
    var tpl = (tplOrUnit.id && TSG.GENERALS && TSG.GENERALS[tplOrUnit.id]) || tplOrUnit;
    var base = tpl.baseSoldiers || 300;
    var growth = tpl.soldierGrowth || 80;
    var lv = Math.max(1, Math.floor(teamLv || 1));
    var str = (typeof tplOrUnit.str === 'number' ? tplOrUnit.str : tpl.str) || 60;
    var intel = (typeof tplOrUnit.int === 'number' ? tplOrUnit.int : tpl.int) || 60;
    var spd = (typeof tplOrUnit.spd === 'number' ? tplOrUnit.spd : tpl.spd) || 60;
    // 个人三维加权系数（武/智/速共同影响统兵规模，保留武将个体差异）
    var statMod = 0.90 + ((str * 0.45 + intel * 0.35 + spd * 0.20) / 100) * 0.22;
    return Math.max(50, Math.floor((base + growth * (lv - 1)) * statMod));
  };

  TSG.syncPartyToTeamLevel = function (state) {
    if (!state) return 1;
    var tLv = TSG.getTeamLevel(state);
    var maxLv = (TSG.CONFIG && TSG.CONFIG.MAX_LEVEL) || 50;
    if (tLv > maxLv) tLv = maxLv;
    state.teamLv = tLv;
    state.teamExp = (typeof state.teamExp === 'number' && isFinite(state.teamExp) && state.teamExp >= 0) ? Math.floor(state.teamExp) : 0;
    state.teamNextExp = TSG.nextExpFor(tLv);
    var syncOne = function (g) {
      if (!g) return;
      g.lv = tLv;
      g.exp = state.teamExp;
      g.nextExp = state.teamNextExp;
      if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
    };
    (state.party || []).forEach(syncOne);
    (state.reserves || []).forEach(syncOne);
    return tLv;
  };

  TSG.grantTeamExp = function (state, expGain) {
    if (!state) return { leveled: false, oldLv: 1, newLv: 1, entries: [], leveledNames: [] };
    var tLv = TSG.getTeamLevel(state);
    var maxLv = (TSG.CONFIG && TSG.CONFIG.MAX_LEVEL) || 50;
    var oldLv = tLv;
    var prevMax = {};
    var pool = (state.party || []).concat(state.reserves || []);
    pool.forEach(function (g) { if (g && g.id) prevMax[g.id] = g.maxSoldiers || 0; });

    state.teamLv = tLv;
    var leadExp = (state.party && state.party[0] && typeof state.party[0].exp === 'number') ? state.party[0].exp : 0;
    var baseExp = Math.max(typeof state.teamExp === 'number' && state.teamExp >= 0 ? state.teamExp : 0, leadExp);
    state.teamExp = baseExp + Math.max(0, Math.floor(expGain || 0));
    state.teamNextExp = TSG.nextExpFor(tLv);

    var leveled = false;
    while (state.teamLv < maxLv && state.teamExp >= state.teamNextExp) {
      state.teamExp -= state.teamNextExp;
      state.teamLv++;
      state.teamNextExp = TSG.nextExpFor(state.teamLv);
      leveled = true;
    }

    // 同步全部出阵与后备武将（零换人重练惩罚）
    var entries = [];
    var leveledNames = [];
    var syncAfter = function (g, isReserve) {
      if (!g) return;
      g.lv = state.teamLv;
      g.exp = state.teamExp;
      g.nextExp = state.teamNextExp;
      if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
      if (leveled) {
        g.soldiers = g.maxSoldiers;
        g.wounded = false;
        var hpGain = Math.max(0, g.maxSoldiers - (prevMax[g.id] || 0));
        if (!isReserve) leveledNames.push(g.name + '（' + g.lv + '级）');
        entries.push({
          id: g.id,
          name: g.name,
          isReserve: !!isReserve,
          oldLv: oldLv,
          newLv: g.lv,
          oldMax: prevMax[g.id] || 0,
          newMax: g.maxSoldiers,
          hpGain: hpGain,
          strGain: 0,
          intGain: 0,
          spdGain: 0,
          line: g.name + (isReserve ? '[备]' : '') + ' 随队升至 ' + g.lv + ' 级｜兵力上限 +' + hpGain,
        });
      }
    };
    (state.party || []).forEach(function (g) { syncAfter(g, false); });
    (state.reserves || []).forEach(function (g) { syncAfter(g, true); });
    return { leveled: leveled, oldLv: oldLv, newLv: state.teamLv, entries: entries, leveledNames: leveledNames };
  };

  // 地方部曲共用基础兵力曲线，名称、兵种、阵营及战场身份独立。
  const localTroops={
    hebei:['河北骑','yuan','xiliang','cav'],xuzubing:['徐州戍卒','qun','jingbing','inf'],
    bingzhou:['并州骑','qun','xiliang','cav'],liangbu:['凉州枪兵','dong','jingbing','inf'],
    weibu:['魏军盾卒','wei','jingbing','inf'],weiqi:['魏军轻骑','wei','xiliang','cav'],
    weinu:['魏军劲弩','wei','hubao','arc'],weishui:['曹军水师','wei','shuijun','nav'],
    jingshui:['荆州水师','qun','shuijun','nav'],jingnu:['荆州弩手','qun','hubao','arc'],
    shubu:['益州戍卒','qun','jingbing','inf'],shunu:['益州强弩','qun','hubao','arc'],
    shuqi:['蜀郡轻骑','qun','xiliang','cav'],jinqi:['晋军铁骑','jin','hubao','cav'],
    jinshui:['晋军舟师','jin','shuijun','nav']
  };
  Object.entries(localTroops).forEach(([id,[name,faction,base,troopType]])=>{
    TSG.GENERALS[id]={...TSG.GENERALS[base],id,name,faction,troopType,bio:name,localTroop:true,archetype:troopType==='cav'?'arch_frontier':'arch_general_light'};
    if(TSG.ENEMY_TRAIT_MAP?.[base])TSG.ENEMY_TRAIT_MAP[id]=TSG.ENEMY_TRAIT_MAP[base];
  });
  // 沿用将录 ID，访贤入队的数值独立于史料名册。
  for(const [id,name,str,int,spd,type,bio] of [
    ['yangyi','杨仪',42,89,80,'str','字威公，襄阳人。长于筹算粮运，调度部伍。'],
    ['jiangwan','蒋琬',52,93,73,'str','字公琰，诸葛亮北伐时留府，筹集兵粮。'],
    ['wangping','王平',86,79,76,'inf','字子均，持重善守，镇汉中，拒强敌于兴势。']
  ]){
    const scholar=type==='str';
    TSG.GENERALS[id]={id,name,str,int,spd,troopType:type,bio,faction:'shu',
      baseSoldiers:scholar?360:430,soldierGrowth:scholar?89:104,color:scholar?'#468a88':'#448049',
      accent:'#efc986',recruitable:false,recruitRate:0,weapon:scholar?'heyushan':'gangdao',
      armor:scholar?'pijia':'tiekai',archetype:scholar?(id==='yangyi'?'arch_scribe':'arch_civil_official'):'arch_general_heavy'};
  }
  // 守军借用原席位的成长曲线。仅本战出场，不增加访贤或招降入口。
  for (const [id,name,faction,base,troopType] of [
    ['gaoshun','高顺','dong','xiliang','inf'], ['guosi','郭汜','dong','xiliang','cav'],
    ['lijue','李傕','dong','xiliang','inf'], ['jiaxu','贾诩','dong','xiliang','str'],
    ['zangba','臧霸','qun','bingzhou','inf'], ['lidian','李典','wei','weiqi','inf'],
    ['wenpin','文聘','wei','weinu','inf'], ['yujin','于禁','wei','weishui','nav'],
    ['wuyi','吴壹','qun','shubu','inf'], ['huangquan','黄权','qun','shubu','str'],
    ['caohong','曹洪','wei','hubao','inf'], ['caozhen','曹真','wei','weinu','inf'],
    ['wangshuang','王双','wei','hubao','cav']
  ]) {
    const scholar=troopType==='str';
    const model=TSG.GENERALS[scholar?'chengong':base];
    const {baseSoldiers,soldierGrowth}=TSG.GENERALS[base];
    TSG.GENERALS[id]={...model,id,name,faction,troopType,baseSoldiers,soldierGrowth,
      weapon:scholar ? model.weapon : (model.weapon ? 'gangdao' : null),localTroop:false,recruitable:false,recruitRate:0,
      bio:name+'奉命守关。',archetype:scholar?'arch_strategist':'arch_general_heavy'};
  }
  TSG.getTroopType = function (gOrId) {
    var id = typeof gOrId === 'string' ? gOrId : (gOrId && gOrId.id) || '';
    var map = {
      lvbu: 'cav', zhaoyun: 'cav', machao: 'cav', zhangliao: 'cav', xiliang: 'cav', hubao: 'cav', xiahouyuan: 'cav', sunce: 'cav',
      zhugeliang: 'str', simayi: 'str', zhouyu: 'str', guojia: 'str', jianyon: 'str', chengong: 'str', zhangjiao: 'str', zhangbao: 'str',
      simazhao: 'str', zhonghui: 'str', duyu: 'str', lukang: 'str', simashi: 'str', yanghu: 'str', luxun: 'str', chentai: 'str',
      huangzhong: 'arc', taishici: 'arc', zhangren: 'arc', zhanghe: 'arc', guohuai: 'arc',
      caimao: 'nav', shuijun: 'nav', ganning: 'nav', huanggai: 'nav', chengpu: 'nav', caoren: 'nav', wangjun: 'nav',
      caozhang: 'cav', caozhen: 'cav', wenqin: 'cav', sunli: 'cav',
    };
    return TSG.GENERALS[id]?.troopType || map[id] || 'inf';
  };

  // TASK-27.1 · 敌将隐藏忠诚度（hiddenLoyalty 0-100）与永不入队（unrecruitable）
  TSG.HIDDEN_LOYALTY = {
    simayi: 100, caocao: 100, sunquan: 100, luxun: 100,
    simashi: 100, simazhao: 100, simayan: 100, dongzhuo: 100,
    caozhen: 100, duyu: 100, yanghu: 100, lukang: 100,
    zhangti: 100, sunhao: 100, caozhang: 95, wangjun: 94, chentai: 92,
  };
  TSG.UNRECRUITABLE_IDS = {
    simayi: true, caocao: true, sunquan: true, luxun: true,
    simashi: true, simazhao: true, simayan: true, dongzhuo: true,
    caozhen: true, duyu: true, yanghu: true, lukang: true,
    zhangti: true, sunhao: true, caozhang: true, wangjun: true, chentai: true,
  };
  TSG.UNRECRUITABLE_REFUSALS = {
    simayi: '司马懿抚袖冷笑：「老夫受托魏晋，岂会折节他人？」',
    caocao: '曹操按剑而笑：「宁教我负天下人，休教天下人负我！招降之言，不必再提。」',
    sunquan: '孙权正色拒之：「江东三世基业，岂可轻附他人！」',
    luxun: '陆逊拱手辞谢：「逊受吴主知遇，唯守江东耳。」',
    dongzhuo: '董卓怒目喝斥：「杂碎安敢劝降相国！」',
  };
  TSG.getHiddenLoyalty = function (id) {
    if (!id) return 50;
    if (typeof TSG.HIDDEN_LOYALTY[id] === 'number') return TSG.HIDDEN_LOYALTY[id];
    var tpl = (TSG.GENERALS && TSG.GENERALS[id]) || (TSG.EXTRA_BATTLE_TEMPLATES && TSG.EXTRA_BATTLE_TEMPLATES[id]);
    if (tpl && typeof tpl.hiddenLoyalty === 'number') return tpl.hiddenLoyalty;
    return 50;
  };
  TSG.isUnrecruitable = function (id) {
    if (!id) return false;
    if (TSG.UNRECRUITABLE_IDS[id]) return true;
    var tpl = (TSG.GENERALS && TSG.GENERALS[id]) || (TSG.EXTRA_BATTLE_TEMPLATES && TSG.EXTRA_BATTLE_TEMPLATES[id]);
    if (tpl && (tpl.unrecruitable || (typeof tpl.hiddenLoyalty === 'number' && tpl.hiddenLoyalty >= 95))) return true;
    return false;
  };
  TSG.getRefusalLine = function (id) {
    if (TSG.UNRECRUITABLE_REFUSALS[id]) return TSG.UNRECRUITABLE_REFUSALS[id];
    var tpl = (TSG.GENERALS && TSG.GENERALS[id]) || (TSG.EXTRA_BATTLE_TEMPLATES && TSG.EXTRA_BATTLE_TEMPLATES[id]);
    return ((tpl && tpl.name) || '敌将') + '抱拳谢绝：「各为其主，恕难从命。」';
  };

  // TASK-27.1 · 后期 6 大核心战 5 人全具名武将与晋军伐吴扩展战斗模板（保持 TSG.GENERALS L1 60 将冻结结构零污染）
  TSG.EXTRA_BATTLE_TEMPLATES = {
    bocai:{...TSG.GENERALS.chengyuanzhi,id:'bocai',name:'波才',str:73,int:66,spd:61,recruitable:false,bio:'黄巾渠帅，守广宗粮道。'},
    caozhang: { id: 'caozhang', name: '曹彰', faction: 'wei', str: 82, int: 52, spd: 75, baseSoldiers: 290, soldierGrowth: 58, color: '#2b5bb8', accent: '#f5d76e', recruitable: false, recruitRate: 0, hiddenLoyalty: 95, unrecruitable: true, weapon: null, armor: null, bio: '黄须儿，汉中北伐骁将' },
    xuhuang:  { id: 'xuhuang',  name: '徐晃', faction: 'wei', str: 84, int: 68, spd: 74, baseSoldiers: 410, soldierGrowth: 80, color: '#2a56aa', accent: '#c8d6ee', recruitable: true,  recruitRate: 30, hiddenLoyalty: 82, weapon: null, armor: null, bio: '治军严整，周亚夫之风' },
    caozhen:  { id: 'caozhen',  name: '曹真', faction: 'wei', str: 82, int: 76, spd: 74, baseSoldiers: 390, soldierGrowth: 74, color: '#244e9d', accent: '#ffd85a', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: null, armor: null, bio: '曹魏大司马，督军拒蜀于祁山' },
    feiyao:   { id: 'feiyao',   name: '费曜', faction: 'wei', str: 76, int: 62, spd: 70, baseSoldiers: 290, soldierGrowth: 58, color: '#3b64b3', accent: '#d8e2f5', recruitable: false, recruitRate: 0, hiddenLoyalty: 85, weapon: null, armor: null, bio: '后将军，随曹真固守关陇' },
    dailing:  { id: 'dailing',  name: '戴陵', faction: 'wei', str: 75, int: 60, spd: 71, baseSoldiers: 280, soldierGrowth: 56, color: '#3b64b3', accent: '#d8e2f5', recruitable: false, recruitRate: 0, hiddenLoyalty: 84, weapon: null, armor: null, bio: '征蜀护军，随阵祁山与卤城' },
    simashi:  { id: 'simashi',  name: '司马师', faction: 'jin', str: 74, int: 86, spd: 78, baseSoldiers: 410, soldierGrowth: 82, color: '#6f42c1', accent: '#ffd85a', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: null, armor: null, bio: '沉毅果断，继掌魏晋军政' },
    sunli:    { id: 'sunli',    name: '孙礼', faction: 'wei', str: 79, int: 68, spd: 73, baseSoldiers: 330, soldierGrowth: 66, color: '#335ea8', accent: '#e6dec8', recruitable: false, recruitRate: 0, hiddenLoyalty: 88, weapon: null, armor: null, bio: '刚直骁勇，随司马懿拒蜀渭南' },
    chentai:  { id: 'chentai',  name: '陈泰', faction: 'wei', str: 76, int: 80, spd: 76, baseSoldiers: 340, soldierGrowth: 68, color: '#2f5ba3', accent: '#e6dec8', recruitable: false, recruitRate: 0, hiddenLoyalty: 92, unrecruitable: true, weapon: null, armor: null, bio: '征西将军，善筹陇右守御' },
    wenqin:   { id: 'wenqin',   name: '文钦', faction: 'wei', str: 84, int: 60, spd: 80, baseSoldiers: 420, soldierGrowth: 84, color: '#3b64b3', accent: '#e6dec8', recruitable: false, recruitRate: 0, hiddenLoyalty: 78, weapon: null, armor: null, bio: '淮南宿将，骁果善战' },
    wangjun:  { id: 'wangjun',  name: '王濬', faction: 'jin', str: 86, int: 84, spd: 82, baseSoldiers: 520, soldierGrowth: 100, color: '#7e55d0', accent: '#c8e4ff', recruitable: false, recruitRate: 0, hiddenLoyalty: 94, unrecruitable: true, weapon: 'gudingdao', armor: 'tiekai', bio: '益州造楼船顺江直下石头城' },
    yanghu:   { id: 'yanghu',   name: '羊祜', faction: 'jin', str: 80, int: 92, spd: 80, baseSoldiers: 530, soldierGrowth: 100, color: '#7a52c7', accent: '#e6dec8', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: 'qixingshan', armor: 'tiekai', bio: '轻裘缓带镇襄阳，筹划平吴大计' },
    sunquan:  { id: 'sunquan',  name: '孙权', faction: 'wu',  str: 76, int: 88, spd: 80, baseSoldiers: 520, soldierGrowth: 92, color: '#c43b37', accent: '#f5d76e', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: 'yitianjian', armor: 'tiekai', bio: '吴大帝，据江东而制衡天下' },
    luxun:    { id: 'luxun',    name: '陆逊', faction: 'wu',  str: 74, int: 96, spd: 86, baseSoldiers: 500, soldierGrowth: 94, color: '#c8423e', accent: '#f5f0d8', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: 'qixingshan', armor: 'tiekai', bio: '江东大都督，夷陵石亭名帅' },
    zhangti:  { id: 'zhangti',  name: '张悌', faction: 'wu',  str: 78, int: 86, spd: 78, baseSoldiers: 480, soldierGrowth: 92, color: '#b83b2a', accent: '#f5f0d8', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: 'yitianjian', armor: 'tiekai', bio: '东吴丞相，版桥死节以殉吴国' },
    sunhao:   { id: 'sunhao',   name: '孙皓', faction: 'wu',  str: 62, int: 58, spd: 70, baseSoldiers: 440, soldierGrowth: 84, color: '#9c2d28', accent: '#e6dec8', recruitable: false, recruitRate: 0, hiddenLoyalty: 100, unrecruitable: true, weapon: 'yitianjian', armor: 'tiekai', bio: '东吴末帝，太康元年降晋' },
  };

  // 补齐已有列传和剧情引用的随军文官，沿用简雍的兵力成长与初装。
  for (const [id,name,str,int,spd,color,bio] of [
    ['fazheng','法正',52,94,73,'#34645B','善谋奇策，佐定汉中。'],
    ['zhugejin','诸葛瑾',56,86,68,'#783942','以宽和持重调停吴蜀。'],
    ['pangtong','庞统',48,96,74,'#715079','号凤雏，献策取蜀。'],
    ['sunqian','孙乾',47,78,71,'#426453','奔走诸侯之间，长于应对。'],
    ['mifang','糜芳',60,65,63,'#616F42','曾守江陵，掌军资供给。'],
    ['feiyi','费祎',51,91,76,'#487E76','居中理政，出使东吴。'],
    ['dengzhi','邓芝',68,85,72,'#665A78','奉命通吴，重修盟好。']
  ]) {
    TSG.EXTRA_BATTLE_TEMPLATES[id]={...TSG.GENERALS.jianyon,id,name,str,int,spd,color,bio,
      faction:id==='zhugejin'?'wu':'shu',recruitable:false,recruitRate:0};
  }

  TSG.createGeneral = function (id, level, overrideOpts) {
    var tpl = TSG.GENERALS[id] || (TSG.EXTRA_BATTLE_TEMPLATES && TSG.EXTRA_BATTLE_TEMPLATES[id]);
    if (!tpl) {
      throw new Error('Unknown general id: ' + id);
    }
    var lv = Math.max(1, level || 1);
    var maxS = TSG.calcMaxSoldiers(tpl.baseSoldiers, tpl.soldierGrowth, lv);
    var equip = {
      weapon: tpl.weapon || null,
      helmet: tpl.helmet || null,
      armor: tpl.armor || null,
      shield: tpl.shield || null,
      mount: tpl.mount || null,
      book: tpl.book || null,
    };
    var equipPlus = { weapon: 0, helmet: 0, armor: 0, shield: 0, mount: 0, book: 0 };

    var g = {
      id: tpl.id,
      name: tpl.name,
      faction: tpl.faction,
      str: tpl.str,
      int: tpl.int,
      spd: tpl.spd,
      lv: lv,
      exp: 0,
      nextExp: TSG.nextExpFor(lv),
      maxSoldiers: maxS,
      soldiers: maxS,
      equip: equip,
      equipPlus: equipPlus,
      weapon: equip.weapon,
      armor: equip.armor,
      weaponPlus: 0,
      armorPlus: 0,
      color: tpl.color,
      accent: tpl.accent,
      recruitable: tpl.recruitable,
      recruitRate: tpl.recruitRate,
      bio: tpl.bio,
      troopType: TSG.getTroopType(tpl.id),
      rank: 0,
      temper: { blade: 0, guard: 0, swift: 0, mind: 0 },
      temperExp: { blade: 0, guard: 0, swift: 0, mind: 0 },
      confused: 0,
    };
    if (overrideOpts) {
      if (overrideOpts.name) g.name = overrideOpts.name;
      if (overrideOpts.soldiers != null) g.soldiers = overrideOpts.soldiers;
      if (overrideOpts.maxSoldiers != null) g.maxSoldiers = overrideOpts.maxSoldiers;
      if (overrideOpts.weapon !== undefined) { g.weapon = overrideOpts.weapon; g.equip.weapon = overrideOpts.weapon; }
      if (overrideOpts.armor !== undefined) { g.armor = overrideOpts.armor; g.equip.armor = overrideOpts.armor; }
    }
    if (TSG.getUnitWeaponType) g.weaponType = TSG.getUnitWeaponType(g);
    return g;
  };

  TSG.syncLegacyEquipFields = function (g) {
    if (!g) return g;
    if (!g.equip) {
      g.equip = {
        weapon: g.weapon || null,
        helmet: null,
        armor: g.armor || null,
        shield: null,
        mount: null,
        book: null,
      };
    }
    if (!g.equipPlus) {
      g.equipPlus = {
        weapon: g.weaponPlus || 0,
        helmet: 0,
        armor: g.armorPlus || 0,
        shield: 0,
        mount: 0,
        book: 0,
      };
    }
    g.weapon = g.equip.weapon;
    g.armor = g.equip.armor;
    g.weaponPlus = g.equipPlus.weapon || 0;
    g.armorPlus = g.equipPlus.armor || 0;
    if (typeof g.rank !== 'number' || g.rank < 0) g.rank = 0;
    if (!g.troopType && TSG.getTroopType) g.troopType = TSG.getTroopType(g.id);
    if (TSG.getUnitWeaponType) g.weaponType = TSG.getUnitWeaponType(g);
    if (!g.temper) g.temper = { blade: 0, guard: 0, swift: 0, mind: 0 };
    if (!g.temperExp) g.temperExp = { blade: 0, guard: 0, swift: 0, mind: 0 };
    ['blade', 'guard', 'swift', 'mind'].forEach(function (k) {
      if (typeof g.temper[k] !== 'number' || g.temper[k] < 0) g.temper[k] = 0;
      if (typeof g.temperExp[k] !== 'number' || g.temperExp[k] < 0) g.temperExp[k] = 0;
    });
    return g;
  };

  TSG.getGeneralEquipBonuses = function (g) {
    var b = {
      atk: 0, def: 0, strBonus: 0, intBonus: 0, spdBonus: 0,
      hpBonus: 0, critBonus: 0, dmgReduce: 0, regenPct: 0, spBonus: 0, allPct: 0,
      armorPierce: 0, lifesteal: 0, magicResist: 0, spSave: 0, antiConfuse: 0,
    };
    if (!g) return b;
    TSG.syncLegacyEquipFields(g);
    var slots = TSG.EQUIP_SLOTS || ['weapon', 'helmet', 'armor', 'shield', 'mount', 'book'];
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i];
      var id = g.equip[sl];
      var plus = g.equipPlus[sl] || 0;
      if (!id || !TSG.ITEMS[id]) continue;
      var it = TSG.ITEMS[id];
      if (it.atk) b.atk += it.atk;
      if (it.def) b.def += it.def;
      if (it.strBonus) b.strBonus += it.strBonus;
      if (it.intBonus) b.intBonus += it.intBonus;
      if (it.spdBonus) b.spdBonus += it.spdBonus;
      if (it.hpBonus) b.hpBonus += it.hpBonus;
      if (it.critBonus) b.critBonus += it.critBonus;
      if (it.dmgReduce) b.dmgReduce += it.dmgReduce;
      if (it.regenPct) b.regenPct += it.regenPct;
      if (it.spBonus) b.spBonus += it.spBonus;
      if (it.allPct) b.allPct += it.allPct;
      if (it.armorPierce) b.armorPierce += it.armorPierce;
      if (it.lifesteal) b.lifesteal += it.lifesteal;
      if (it.magicResist) b.magicResist += it.magicResist;
      if (it.spSave) b.spSave += it.spSave;
      if (it.antiConfuse) b.antiConfuse += it.antiConfuse;
      // 强化每级克制提升（防具降低单级收益，避免 6 格堆防破坏后期平衡）
      if (plus > 0) {
        if (sl === 'weapon') b.atk += plus * 4;
        else if (sl === 'mount') b.spdBonus += plus * 3;
        else if (sl === 'book') b.intBonus += plus * 2;
        else b.def += plus * 3;
      }
    }
    return b;
  };

  TSG.recalcGeneral = function (g, state) {
    var tpl = TSG.GENERALS[g.id] || TSG.EXTRA_BATTLE_TEMPLATES?.[g.id];
    if (!tpl) return g;
    var oldMax = g.maxSoldiers || tpl.baseSoldiers;
    var eq = TSG.getGeneralEquipBonuses(g);
    var rk = TSG.getRankMeta(g);
    var treeHp = (state && TSG.getTreeBonuses) ? (TSG.getTreeBonuses(state).hpPct || 0) : 0;
    var useTeamFormula = !!(state && typeof state.teamLv === 'number' &&
      (((state.party || []).indexOf(g) >= 0) || ((state.reserves || []).indexOf(g) >= 0)));
    var baseMax = useTeamFormula
      ? TSG.calcUnitMaxSoldiers(g, g.lv)
      : TSG.calcMaxSoldiers(tpl.baseSoldiers, tpl.soldierGrowth, g.lv);
    g.maxSoldiers = (g.villageGuard||0) + Math.floor((baseMax + eq.hpBonus) * (1 + treeHp + (rk.hpPct || 0)));
    if (g.maxSoldiers > oldMax && g.soldiers > 0) {
      g.soldiers = Math.min(g.maxSoldiers, g.soldiers + (g.maxSoldiers - oldMax));
    }
    if (g.soldiers > g.maxSoldiers) g.soldiers = g.maxSoldiers;
    g.nextExp = TSG.nextExpFor(g.lv);
    return g;
  };

  TSG.getGeneralAtk = function (g, bonuses) {
    var eq = bonuses?.atk!=null ? bonuses : TSG.getGeneralEquipBonuses(g);
    var rk = TSG.getRankMeta(g);
    var tm = (g && g.temper && g.temper.blade) ? g.temper.blade : 0;
    return Math.floor((g.str + rk.statBonus + eq.strBonus + eq.atk + tm) * (1 + eq.allPct));
  };

  TSG.getGeneralDef = function (g, bonuses) {
    var eq = bonuses?.atk!=null ? bonuses : TSG.getGeneralEquipBonuses(g);
    var rk = TSG.getRankMeta(g);
    var tmG = (g && g.temper && g.temper.guard) ? g.temper.guard : 0;
    var tmS = (g && g.temper && g.temper.swift) ? g.temper.swift : 0;
    var strVal = g.str + rk.statBonus + eq.strBonus;
    var spdVal = g.spd + rk.statBonus + eq.spdBonus + tmS;
    return Math.floor((Math.floor(strVal * 0.45 + spdVal * 0.25) + eq.def + tmG) * (1 + eq.allPct));
  };

  TSG.getGeneralInt = function (g, bonuses) {
    if (!g) return 60;
    var eq = bonuses?.atk!=null ? bonuses : TSG.getGeneralEquipBonuses(g);
    var rk = TSG.getRankMeta(g);
    var tm = (g.temper && g.temper.mind) ? g.temper.mind : 0;
    return g.int + rk.statBonus + eq.intBonus + tm;
  };

  TSG.getGeneralSpd = function (g, bonuses) {
    if (!g) return 50;
    var eq = bonuses?.atk!=null ? bonuses : TSG.getGeneralEquipBonuses(g);
    var rk = TSG.getRankMeta(g);
    var tm = (g.temper && g.temper.swift) ? g.temper.swift : 0;
    var wt = TSG.getUnitWeaponType ? TSG.getUnitWeaponType(g) : (g.weaponType || '');
    var wDef = (TSG.WEAPON_TYPES && wt && TSG.WEAPON_TYPES[wt]) ? TSG.WEAPON_TYPES[wt] : null;
    var wSpd = (wDef && wDef.spdBonus) ? wDef.spdBonus : 0;
    return g.spd + rk.statBonus + eq.spdBonus + tm + wSpd;
  };

  // Caller has already checked compatibility and removed the incoming item from the bag.
  TSG.replaceGear = function (s,u,slot,entry) {
    const locks=u.gearLocks||={};
    if(u.equip[slot]){
      const old={id:u.equip[slot],plus:u.equipPlus[slot]||0};
      if(locks[slot])old.locked=true;
      s.gearBag.push(old);
    }
    if(entry?.locked)locks[slot]=true;else delete locks[slot];
    u.equip[slot]=entry?.id||null;
    u.equipPlus[slot]=entry?.plus||0;
    TSG.syncLegacyEquipFields(u);
    TSG.recalcGeneral(u,s);
    if(u.id===s.strategistId){
      s.sp=Math.min(s.sp,TSG.getMaxSP(u,s));
      s.formation=TSG.getEffectiveFormation(s).id;
    }
  };

  TSG.getMaxSP = function (strategist, state, bonuses) {
    var eqSp = strategist ? (bonuses||TSG.getGeneralEquipBonuses(strategist)).spBonus : 0;
    var base = strategist ? Math.floor(TSG.getGeneralInt(strategist,bonuses) * 0.5 + strategist.lv * 4 + 12 + eqSp) : 15;
    var treeBonus = (state && TSG.getTreeBonuses) ? (TSG.getTreeBonuses(state).spMaxBonus || 0) : 0;
    return base + treeBonus;
  };

  // 10 名核心武将战术被动（均衡战术特色，非割草）
  TSG.GENERAL_PASSIVES = {
    liubei: { name: '仁德鼓舞', desc: '己方回合开始，全军恢复 3% 最大兵力' },
    guanyu: { name: '武圣顺斩', desc: '普攻斩敌时顺斩另一名敌人 45% 伤害（每回合限 1 次）' },
    zhangfei: { name: '咆哮破胆', desc: '普攻令目标破甲 2 回合，受物理伤害 +12%' },
    zhaoyun: { name: '一身是胆', desc: '闪避率 +14%，闪避物攻后立刻反击 65% 伤害' },
    zhugeliang: { name: '卧龙奇策', desc: '任军师时计策消耗 -20%（最低 1），火/水/石计 +12%' },
    jiangwei: { name: '幼麟洞察', desc: '对谋士/水甲/半血以下敌军计策 +15%，受计策伤害 -15%' },
    huangzhong: { name: '百步穿杨', desc: '普攻必中，暴击率 +15%' },
    machao: { name: '锦马突骑', desc: '首回合或攻击步兵时普攻伤害 +18%' },
    weiyan: { name: '奇袭子午', desc: '兵力低于 50% 时攻击 +18%、暴击 +10%' },
    pangtong: { name: '连环奇谋', desc: '单体计策 35% 概率溅射相邻 1 敌 40% 伤害' },
  };

  TSG.getGeneralPassive = function (genId) {
    var id = typeof genId === 'string' ? genId : (genId && genId.id);
    if (!id) return null;
    return TSG.GENERAL_PASSIVES[id] || null;
  };

  // G1 · 六大战术职能映射（覆盖全部 54 名武将 + 兵种/属性兜底）
  TSG.GENERAL_ROLE_MAP = {
    gaoshun:'bulwark', lidian:'bulwark', wenpin:'bulwark', caohong:'bulwark',
    // 先登破阵 (vanguard)
    guanyu: 'vanguard',
    zhangfei: 'vanguard',
    weiyan: 'vanguard',
    xiahoudun: 'vanguard',
    sunjian: 'vanguard',
    huaxiong: 'vanguard',
    yanliang: 'vanguard',
    wenchou: 'vanguard',
    chengyuanzhi: 'vanguard',
    dengmao: 'vanguard',
    zhangliang: 'vanguard',
    shanzei: 'vanguard',
    huangjin: 'vanguard',

    // 铁壁护军 (bulwark)
    dianwei: 'bulwark',
    xuchu: 'bulwark',
    caoren: 'bulwark',
    zhoucang: 'bulwark',
    huanggai: 'bulwark',
    dongzhuo: 'bulwark',
    chengpu: 'bulwark',
    jingbing: 'bulwark',
    shuijun: 'bulwark',
    jinbing: 'bulwark',
    guohuai: 'bulwark',
    caimao: 'bulwark',

    // 轻骑袭后 (raider)
    zhaoyun: 'raider',
    machao: 'raider',
    zhangliao: 'raider',
    sunce: 'raider',
    ganning: 'raider',
    lvbu: 'raider',
    xiliang: 'raider',
    hubao: 'raider',

    // 游弩点杀 (archer)
    huangzhong: 'archer',
    taishici: 'archer',
    xiahouyuan: 'archer',
    zhangren: 'archer',
    zhanghe: 'archer',

    // 军师控场 (tactician)
    zhugeliang: 'tactician',
    jiangwei: 'tactician',
    pangtong: 'tactician',
    zhouyu: 'tactician',
    simayi: 'tactician',
    simayan: 'tactician',
    simazhao: 'tactician',
    guojia: 'tactician',
    jiaxu: 'tactician',
    xunyu: 'tactician',
    lusu: 'tactician',
    chengong: 'tactician',
    zhangjiao: 'tactician',
    zhangbao: 'tactician',
    dengai: 'tactician',
    zhonghui: 'tactician',
    duyu: 'tactician',
    lukang: 'tactician',

    // 良医辅政 (support)
    liubei: 'support',
    sunquan: 'support',
    fazheng: 'support',
    zhugejin: 'support',
    caocao: 'support',
    yuanshao: 'support',
    jianyon: 'support',
  };

  TSG.getGeneralRole = function (gen) {
    var roles = TSG.ROLES || {};
    var id = typeof gen === 'string' ? gen : (gen && gen.id) || '';
    var tpl = (id && TSG.GENERALS && TSG.GENERALS[id]) || (typeof gen === 'object' ? gen : null);
    var key = TSG.GENERAL_ROLE_MAP[id];
    if (!key && tpl) {
      var tt = tpl.troopType || (TSG.getTroopType ? TSG.getTroopType(tpl) : 'inf');
      if (tt === 'str') key = 'tactician';
      else if (tt === 'arc') key = 'archer';
      else if (tt === 'cav') key = 'raider';
      else if (tt === 'nav') key = 'bulwark';
      else if ((tpl.int || 0) >= 82) key = 'tactician';
      else if ((tpl.spd || 0) >= 88 && (tpl.str || 0) >= 82) key = 'raider';
      else if ((tpl.str || 0) >= 85 && (tpl.spd || 0) <= 74) key = 'bulwark';
      else key = 'vanguard';
    }
    return roles[key] || roles.vanguard || { id: 'vanguard', name: '先登破阵', short: '先登', color: '#f97316', ranged: false, bypassFront: false };
  };

  // 武将固有武器系（不读当前已装备武器，用于武器锁定规则校验）
  var NATIVE_WEAPON_MAP = {
    guanyu: 'blade', weiyan: 'blade', caoren: 'blade', dianwei: 'blade', xuchu: 'blade',
    xiahoudun: 'blade', huaxiong: 'blade', yanliang: 'blade', dongzhuo: 'blade', huanggai: 'blade', ganning: 'blade',
    zhaoyun: 'spear', machao: 'spear', jiangwei: ['spear', 'fan', 'bow'], zhangfei: 'spear', zhangliao: 'spear',
    lvbu: 'spear', sunce: 'spear', wenchou: 'spear', chengyuanzhi: 'spear', dengmao: 'spear',
    zhangliang: 'spear', zhangren: ['bow', 'spear'], caimao: 'spear', chengpu: 'spear', dengai: ['spear', 'fan'], tianchou: 'sword',
    huangzhong: ['bow', 'blade'], taishici: 'bow', xiahouyuan: 'bow', zhanghe: 'bow', guohuai: 'bow',
    zhugeliang: 'fan', pangtong: 'fan', zhouyu: 'fan', simayi: 'fan', simayan: 'fan',
    zhangjiao: 'fan', lusu: 'fan', guojia: 'fan', xunyu: 'fan', jiaxu: 'fan',
    simazhao: 'fan', chengong: 'fan', jianyon: 'fan', zhangbao: 'fan', zhonghui: 'fan', duyu: 'fan', lukang: 'fan',
    fazheng: 'fan', zhugejin: 'fan', sunqian: 'fan', feiyi: 'fan', dengzhi: 'fan', mifang: 'sword', zhangti: ['sword', 'fan'], wangjun: 'blade',
    liubei: 'sword', caocao: 'sword', sunquan: 'sword', sunjian: 'sword', yuanshao: 'sword',
  };

  TSG.getNativeWeaponType = function (unit) {
    if (!unit) return 'sword';
    var id = typeof unit === 'string' ? unit : (unit.id || '');
    if (NATIVE_WEAPON_MAP[id]) {
      return Array.isArray(NATIVE_WEAPON_MAP[id]) ? NATIVE_WEAPON_MAP[id][0] : NATIVE_WEAPON_MAP[id];
    }
    var tpl = (id && TSG.GENERALS && TSG.GENERALS[id]) || (typeof unit === 'object' ? unit : null);
    var tt = (tpl && tpl.troopType) || (TSG.getTroopType ? TSG.getTroopType(id) : 'inf');
    var role = TSG.getGeneralRole ? TSG.getGeneralRole(unit) : null;
    var rId = role ? role.id : '';
    if (tt === 'arc' || rId === 'archer') return 'bow';
    if (tt === 'str' || rId === 'tactician') return 'fan';
    if (tt === 'cav' || rId === 'raider') return 'spear';
    if (tt === 'nav') return 'blade';
    return 'sword';
  };

  // 1226-Debug Item 19 · 武器类型锁定规则（防具/头盔/盾牌/坐骑/兵书不设限）
  TSG.getAllowedWeaponTypes = function (unit) {
    if (!unit) return ['sword'];
    var id = typeof unit === 'string' ? unit : (unit.id || '');
    if (NATIVE_WEAPON_MAP[id]) {
      return Array.isArray(NATIVE_WEAPON_MAP[id]) ? NATIVE_WEAPON_MAP[id].slice() : [NATIVE_WEAPON_MAP[id]];
    }
    var nativeWt = TSG.getNativeWeaponType(unit);
    var tpl = (id && TSG.GENERALS && TSG.GENERALS[id]) || (typeof unit === 'object' ? unit : null);
    var tt = (tpl && tpl.troopType) || (TSG.getTroopType ? TSG.getTroopType(id) : 'inf');
    if (tt === 'inf' && nativeWt === 'sword') return ['sword', 'blade'];
    return [nativeWt];
  };

  TSG.canUnitEquipItem = function (unit, itemOrId) {
    var item = (typeof itemOrId === 'string') ? (TSG.ITEMS && TSG.ITEMS[itemOrId]) : itemOrId;
    if (!unit || !item) return { ok: true, allowed: [], itemWeaponType: null, reason: '' };
    // 防具、头盔、盾牌、坐骑、兵书一律不设限制
    if (item.type !== 'weapon') {
      return { ok: true, allowed: [], itemWeaponType: null, reason: '' };
    }
    var allowed = TSG.getAllowedWeaponTypes(unit);
    var itemWt = item.weaponType || 'sword';
    if (allowed.indexOf(itemWt) >= 0) {
      return { ok: true, allowed: allowed, itemWeaponType: itemWt, reason: '' };
    }
    var wTypes = TSG.WEAPON_TYPES || {};
    var fmtWt = function (wt) { return (wTypes[wt] && wTypes[wt].short) || (wTypes[wt] && wTypes[wt].name) || wt; };
    var allowedLabel = allowed.map(fmtWt).join('/');
    var itemLabel = fmtWt(itemWt);
    var uName = unit.name || unit.id || '该武将';
    return {
      ok: false,
      allowed: allowed,
      itemWeaponType: itemWt,
      reason: uName + '仅限装备[' + allowedLabel + ']类武器（当前为[' + itemLabel + ']）',
    };
  };

  // 五大武器系解析（优先已装备武器 weaponType，其次按武将/职能/兵种兜底）
  TSG.getUnitWeaponType = function (unit) {
    if (!unit) return 'sword';
    var wId = (typeof unit === 'object') ? ((unit.equip && unit.equip.weapon) || unit.weapon) : null;
    if (wId) {
      var item = (TSG.ITEMS && TSG.ITEMS[wId]) || (TSG.EQUIP && TSG.EQUIP[wId]);
      if (item && item.weaponType && (!TSG.WEAPON_TYPES || TSG.WEAPON_TYPES[item.weaponType])) {
        return item.weaponType;
      }
    }
    return TSG.getNativeWeaponType(unit);
  };

  // M2 · 差异化兵器打击音效（优先按当前武装 weaponType 映射，覆盖全部高阶兵器）
  TSG.getWeaponSFX = function (gen) {
    var wt = TSG.getUnitWeaponType ? TSG.getUnitWeaponType(gen) : '';
    if (wt === 'bow') return 'bowShot';
    if (wt === 'spear') return 'thrustSpear';
    if (wt === 'fan') return 'hit_fan';
    var id = typeof gen === 'string' ? gen : (gen && gen.id) || '';
    var role = TSG.getGeneralRole ? TSG.getGeneralRole(gen) : null;
    var smashMap = {
      xuchu: 1, huaxiong: 1, dongzhuo: 1, caoren: 1, huanggai: 1,
      yanliang: 1, dianwei: 1, zhoucang: 1,
    };
    if (smashMap[id] || (role && role.id === 'bulwark')) return 'heavySmash';
    return 'slashBlade';
  };

  // P2-5 · 军师专属战术特质（打破纯看智力）
  TSG.STRATEGIST_TRAITS = {
    liubei:     { id: 'benevolent', name: '仁望', desc: '开战士气+10，战后劝降+8%' },
    jianyon:    { id: 'diplomat',   name: '善辩', desc: '可撤退时必成，开战额外+3SP' },
    zhugeliang: { id: 'wolong',     name: '奇策', desc: '计策消耗-20%，天气加成计策再+10%' },
    pangtong:   { id: 'lianhuan',   name: '连环', desc: '单体计策35%溅射相邻敌军' },
    jiangwei:   { id: 'qilin',      name: '洞察', desc: '对半血以下敌军计策+15%并减防1回合' },
    zhouyu:     { id: 'firemaster', name: '火帅', desc: '火计威力+18%，免疫火计反灼' },
    simayi:     { id: 'zhonghu',    name: '隐忍', desc: '全军所受计策伤害额外-12%' },
    guojia:     { id: 'guicai',     name: '鬼才', desc: '首回合35%令随机敌将陷入混乱' },
    chengong:   { id: 'stubborn',   name: '刚谋', desc: '前锋物攻额外+8%' },
    duyu:       { id: 'pozhu',      name: '破竹', desc: '攻城首回合敌全员减防1回合' },
  };

  TSG.getStrategistTrait = function (gen) {
    if (!gen) return null;
    var id = typeof gen === 'string' ? gen : gen.id;
    if (TSG.STRATEGIST_TRAITS[id]) return TSG.STRATEGIST_TRAITS[id];
    var role = TSG.getGeneralRole ? TSG.getGeneralRole(gen) : null;
    if (role && role.id === 'tactician') return { id: 'tact_default', name: '筹划', desc: '开战策略点+2' };
    return { id: 'default', name: '辅弼', desc: '稳定统筹全军阵法' };
  };
})();
