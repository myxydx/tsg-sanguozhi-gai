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
    }
  ];
})();
