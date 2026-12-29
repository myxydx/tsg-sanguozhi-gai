(function () {
  'use strict';

  window.TSG = window.TSG || {};

  window.TSG.ERRAND_QUESTS = [
    {
      id: 'errand_zhuojun_letter',
      title: '桃园义勇',
      chapterMin: 0,
      fromTown: 'taoyuan',
      toTown: 'zhuojun',
      giverName: '桃园老塾师',
      receiverName: '涿郡郡吏',
      acceptLines: [
        { speaker: '桃园老塾师', text: '乡里子弟愿从军守土，老朽已将姓名录下。' },
        { speaker: '桃园老塾师', text: '烦请将这份乡里义勇名册送交涿郡郡吏。' }
      ],
      deliverLines: [
        { speaker: '涿郡郡吏', text: '好！桃园一乡，竟有这许多壮士！' },
        { speaker: '涿郡郡吏', text: '明日便遣人前去点集，辛苦足下了。' }
      ],
      rewardGold: 120,
      rewardItem: 'chixindan',
      chronicleNote: '代桃园老塾师送名册至涿郡，乡勇得以应募。'
    },
    {
      id: 'errand_xuzhou_plea',
      title: '洛阳寄书',
      chapterMin: 2,
      fromTown: 'luoyang',
      toTown: 'xuzhou',
      giverName: '洛阳故吏',
      receiverName: '徐州幕僚',
      acceptLines: [
        { speaker: '洛阳故吏', text: '故都残破，东逃的百姓连口粥也喝不上。' },
        { speaker: '洛阳故吏', text: '这封徐州求援密笺，务请亲交徐州幕僚。' }
      ],
      deliverLines: [
        { speaker: '徐州幕僚', text: '原是洛阳故人来书，难民已到城西了么？' },
        { speaker: '徐州幕僚', text: '我这便禀明使君，在西门外设棚施粥。' }
      ],
      rewardGold: 260,
      rewardItem: 'zhifudan',
      chronicleNote: '携洛阳故吏密笺赴徐州，为东逃百姓求得粥粮。'
    },
    {
      id: 'errand_jiangxia_scroll',
      title: '一卷荆江图',
      chapterMin: 4,
      fromTown: 'xinye',
      toTown: 'jiangxia',
      giverName: '新野军使',
      receiverName: '江夏船官',
      acceptLines: [
        { speaker: '新野军使', text: '汉水新涨，几处浅滩都移了地方。' },
        { speaker: '新野军使', text: '请将这卷荆州水路图册带给江夏船官。' }
      ],
      deliverLines: [
        { speaker: '江夏船官', text: '怪道昨日粮船搁浅，原来沙洲已往东移！' },
        { speaker: '江夏船官', text: '有了此图，今夜便可领船过滩了。' }
      ],
      rewardGold: 360,
      rewardItem: 'dachixindan',
      chronicleNote: '自新野送水路图册至江夏，助粮船避开新滩。'
    },
    {
      id: 'errand_hanzhong_grain',
      title: '蜀道转粮',
      chapterMin: 5,
      fromTown: 'chengdu',
      toTown: 'hanzhong',
      giverName: '成都粮曹',
      receiverName: '汉中仓吏',
      acceptLines: [
        { speaker: '成都粮曹', text: '蜀道难行，沿途各驿须轮换人夫运粮。' },
        { speaker: '成都粮曹', text: '劳驾将栈道转运勘合送交汉中仓吏。' }
      ],
      deliverLines: [
        { speaker: '汉中仓吏', text: '两半相合，印记分毫不差。' },
        { speaker: '汉中仓吏', text: '快开仓门！莫叫脚夫们挑着重担久候。' }
      ],
      rewardGold: 480,
      rewardItem: 'ningshendan',
      chronicleNote: '携成都粮曹勘合越栈道，汉中验印收粮。'
    },
    {
      id: 'errand_qishan_tally',
      title: '祁山催粮',
      chapterMin: 6,
      fromTown: 'hanzhong',
      toTown: 'qishan',
      giverName: '汉中督粮官',
      receiverName: '祁山军需官',
      acceptLines: [
        { speaker: '汉中督粮官', text: '前军催粮甚急，首批粮车已出汉中。' },
        { speaker: '汉中督粮官', text: '请持北伐催粮木符，速往祁山交与军需官。' }
      ],
      deliverLines: [
        { speaker: '祁山军需官', text: '木符到了！营中余粮只够三日了。' },
        { speaker: '祁山军需官', text: '我即刻拨人去山口接应粮车。' }
      ],
      rewardGold: 620,
      rewardItem: 'jixingliang',
      chronicleNote: '奉汉中督粮官之托，驰送木符至祁山，前军遣人接粮。'
    },
    {
      id: 'errand_yuyang_salt',
      title: '渔阳盐引',
      chapterMin: 1,
      fromTown: 'yuyang',
      toTown: 'guangzong',
      giverName: '渔阳盐商',
      receiverName: '广宗仓曹',
      acceptLines: [
        { speaker: '渔阳盐商', text: '冀州战后百业待兴，官盐契引耽搁在渔阳多日。' },
        { speaker: '渔阳盐商', text: '烦请将这份渔阳官盐勘合送往广宗仓曹。' }
      ],
      deliverLines: [
        { speaker: '广宗仓曹', text: '盐引终于到了！城中百姓这几月淡食甚苦。' },
        { speaker: '广宗仓曹', text: '多谢足下奔波，我即刻开坊平价发卖。' }
      ],
      rewardGold: 200,
      rewardItem: 'chixindan',
      chronicleNote: '自渔阳携官盐契引赴广宗，解冀州民食之困。'
    },
    {
      id: 'errand_chenliu_forage',
      title: '陈留草料单',
      chapterMin: 3,
      fromTown: 'chenliu_v',
      toTown: 'guandu',
      giverName: '陈留驿丞',
      receiverName: '官渡辎重吏',
      acceptLines: [
        { speaker: '陈留驿丞', text: '黄河以南征集的草料已验讫，清单须速呈前营。' },
        { speaker: '陈留驿丞', text: '劳驾将这份陈留草料簿送交官渡辎重吏。' }
      ],
      deliverLines: [
        { speaker: '官渡辎重吏', text: '账目清楚，正合今夜马料急需！' },
        { speaker: '官渡辎重吏', text: '有劳足下星夜驰递，请收下这点盘缠。' }
      ],
      rewardGold: 320,
      rewardItem: 'zhifudan',
      chronicleNote: '代陈留驿丞送草料簿至官渡，前营军马得济。'
    },
    {
      id: 'errand_chaisang_tea',
      title: '柴桑药札',
      chapterMin: 5,
      fromTown: 'chaisang_v',
      toTown: 'jingzhou',
      giverName: '柴桑老医',
      receiverName: '荆州军医',
      acceptLines: [
        { speaker: '柴桑老医', text: '江汉夏秋多湿热，老夫新配了避暑方子。' },
        { speaker: '柴桑老医', text: '请顺路将这册药札带给荆州军医，也好少些病卒。' }
      ],
      deliverLines: [
        { speaker: '荆州军医', text: '柴桑老医的方子向来稳妥，正合水营将士之用！' },
        { speaker: '荆州军医', text: '替军中弟兄谢过足下，这点药资聊表心意。' }
      ],
      rewardGold: 420,
      rewardItem: 'dachixindan',
      chronicleNote: '携柴桑老医药札送抵荆州，助水陆将士祛暑防疾。'
    },
    {
      id: 'errand_baidi_timber',
      title: '白帝舟木契',
      chapterMin: 5,
      fromTown: 'baidi_v',
      toTown: 'chengdu',
      giverName: '白帝船匠',
      receiverName: '成都工曹',
      acceptLines: [
        { speaker: '白帝船匠', text: '三峡险滩损了几艘粮舟，须向成都请拨楠木修补。' },
        { speaker: '白帝船匠', text: '烦请将这份修船木契送交成都工曹核准。' }
      ],
      deliverLines: [
        { speaker: '成都工曹', text: '江运关乎东防，修舟之事刻不容缓！' },
        { speaker: '成都工曹', text: '我即刻签发木料，有劳足下万里传书。' }
      ],
      rewardGold: 520,
      rewardItem: 'ningshendan',
      chronicleNote: '自白帝渡口递送修舟木契至成都，三峡粮运得以续行。'
    },
    {
      id: 'errand_wuzhang_edict',
      title: '渭滨屯田簿',
      chapterMin: 7,
      fromTown: 'wuzhang',
      toTown: 'changan',
      giverName: '五丈原屯田吏',
      receiverName: '长安户曹',
      acceptLines: [
        { speaker: '五丈原屯田吏', text: '渭滨军民杂耕，今秋新收账册已造毕。' },
        { speaker: '五丈原屯田吏', text: '请将这份屯田租税簿送交长安户曹备查，勿使百姓重税。' }
      ],
      deliverLines: [
        { speaker: '长安户曹', text: '田亩分明，军民相安，实乃关中久违之气象！' },
        { speaker: '长安户曹', text: '户曹即按簿轻徭薄赋，多谢足下奔走。' }
      ],
      rewardGold: 760,
      rewardItem: 'bazhenfu',
      chronicleNote: '携五丈原屯田簿赴长安户曹，关中军民轻徭复业。'
    }
  ];
})();
