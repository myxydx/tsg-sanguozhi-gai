(function () {
  'use strict';

  const TSG = window.TSG || (window.TSG = {});

  function freezeRecords(records) {
    Object.keys(records).forEach(function (key) {
      Object.freeze(records[key]);
    });
    return Object.freeze(records);
  }

  const HISTORIAN_COMMENTS = freezeRecords({
    qingfeng: {
      title: '草泽初兴',
      comment: '评曰：汉室陵迟，郡县失政，黄巾一呼而天下响应，盖积弊之所致也。先主起于闾里，合义勇以赴国难，匡时之志自此始矣。'
    },
    guangzong: {
      title: '广宗余烬',
      comment: '评曰：皇甫嵩乘敌之隙，破黄巾于广宗，河北之患由是稍息。然朝廷不修其政，州郡各拥兵众，群雄割据之势已成矣。'
    },
    sishui: {
      title: '诸军异志',
      comment: '评曰：关东诸牧守举兵讨卓，声震京师，而诸军相顾，莫肯先进。独孙坚奋身犯难，破敌于阳人，始知众志之难一也。'
    },
    hulao: {
      title: '关东离心',
      comment: '评曰：董卓据险拥众，诸侯虽会师关东，而谋臣将帅各为身计。及天子西迁，追兵寡援，勤王之师遂散而争地之兵兴矣。'
    },
    luoyang: {
      title: '洛邑成墟',
      comment: '评曰：董卓迁帝长安，焚毁宫室，驱徙百姓，东京二百年之盛一旦尽矣。孙坚入洛，扫除宗庙，而汉家威令终不可复振。'
    },
    xuzhou: {
      title: '徐土屡易',
      comment: '评曰：陶谦以徐州托先主，士民归之，足见宽仁之能得众也。然外御强敌，内失下邳，吕布乘隙而取之，仁而少备之患也。'
    },
    guandu: {
      title: '官渡决势',
      comment: '评曰：袁绍据四州之众，谋多而不能决，终以乌巢之失而全军溃散。曹公以寡制众，善断能用人，河北之势自此易主矣。'
    },
    xinye: {
      title: '新野延贤',
      comment: '评曰：先主寄身荆州，屯兵新野，虽无尺寸之土，而豪杰多归之。三顾草庐，得诸葛亮，始有跨据荆益以图中原之谋。'
    },
    jiangxia: {
      title: '江夏存军',
      comment: '评曰：刘表既没，荆州瓦解，先主败于长坂，赖关羽舟师得济。既与刘琦合兵夏口，复遣使结好江东，颠沛之中犹能自振。'
    },
    chibi: {
      title: '赤壁分疆',
      comment: '评曰：曹公既下荆州，顺流东向，孙刘合谋，周瑜等拒之于赤壁。北军疾疫，舟舰尽焚，江东得全，天下遂有鼎足之势。'
    },
    jingzhou: {
      title: '荆襄覆军',
      comment: '评曰：关羽围樊，降于禁，斩庞德，威震华夏，而后方守备日弛。吕蒙袭取江陵，羽遂败没，先主两路并进之谋亦由是而废。'
    },
    chengdu: {
      title: '蜀中定业',
      comment: '评曰：刘璋暗弱，不能用其才士，先主因迎而入，遂定益州。既得巴蜀之资，乃能养兵兴业，然同宗相攻，亦有负于初盟焉。'
    },
    hanzhong: {
      title: '汉中争衡',
      comment: '评曰：先主与曹公争汉中，法正献谋，黄忠斩夏侯渊于定军山。既据险塞，益州北门遂固，然转输经年，蜀民亦劳甚矣。'
    },
    qishan: {
      title: '街亭失律',
      comment: '评曰：诸葛亮出祁山，陇右三郡响应，关中震动，可谓得其机矣。乃任马谡而失街亭，进无所据，虽明赏罚，终难复初举之势。'
    },
    wuzhang: {
      title: '渭滨遗恨',
      comment: '评曰：诸葛亮据五丈原，分兵屯田，为久驻之计，魏军坚壁不出。相持百余日而亮卒于军，蜀人失其所恃，中原之志遂难伸矣。'
    },
    changan: {
      title: '关中难复',
      comment: '评曰：长安西控陇蜀，东连河洛，实秦汉以来形胜之地也。蜀军屡出秦川，终以道险粮艰，未能越关而定三辅，惜夫。'
    },
    xuchang: {
      title: '许都权移',
      comment: '评曰：曹公迎天子都许，奉朝廷以令诸侯，四方征讨遂有所名。及兵柄既专，政归相府，汉祚虽延二十余年，而大权已去矣。'
    },
    jianye: {
      title: '江东立国',
      comment: '评曰：孙权承父兄之业，任贤使能，徙治建业，凭江以抗北方。及晚岁废立失宜，骨肉相残，江表虽有山川之固，国本已摇矣。'
    }
  });

  const EXTRA_EPITAPHS = freezeRecords({
    pangtong: {
      name: '庞统',
      years: '179—214',
      elegy: '士元雅好人伦，才堪辅世，筹画所及，实有王佐之风。雒城矢下，壮志未申，先主言之，辄为流涕。'
    },
    guanyu: {
      name: '关羽',
      years: '？—219',
      elegy: '云长勇冠三军，报曹公之厚，终不忘故主之恩。威震襄樊而骄于士大夫，荆州一失，身亦随之。'
    },
    zhangfei: {
      name: '张飞',
      years: '？—221',
      elegy: '翼德雄壮威猛，据水断桥，释俘礼士，亦有国士之风。惜其刑杀过差，祸生肘腋，身殒于出师之前。'
    },
    zhaoyun: {
      name: '赵云',
      years: '？—229',
      elegy: '子龙强挚壮猛，长坂抱孤，箕谷敛众，临危而志不乱。随先主于艰难之际，及身既没，后主犹念其忠。'
    },
    huangzhong: {
      name: '黄忠',
      years: '？—220',
      elegy: '汉升勇毅冠军，临阵常先，定军山下一战而斩名将。晚遇明主，遂与关张并列，受爵未久而身已逝。'
    },
    machao: {
      name: '马超',
      years: '176—222',
      elegy: '孟起负西州之望，奋勇潼关，几使强敌失据。宗族既覆，羁旅归蜀，临终惟以从弟相托，其情可哀。'
    },
    zhugeliang: {
      name: '诸葛亮',
      years: '181—234',
      elegy: '孔明抚民以诚，治国以法，虽受刑者亦无怨言。受遗以来，夙夜忧勤，渭滨秋尽，军中遂失其所仰。'
    },
    jiangwei: {
      name: '姜维',
      years: '202—264',
      elegy: '伯约粗有文武，志立功名，而用兵不息，国力日耗。剑阁犹存，成都已降，末路图兴，身死而志不改。'
    }
  });

  // TASK-36 · 五丈原丞相生还线（zhuge_survived）与太康元年·晋军伐吴差分史官长评
  const BRANCH_HISTORIAN_COMMENTS = freezeRecords({
    wuzhang_zhuge_survived: {
      title: '渭滨续命 · 汉祚延年',
      comment: '评曰：五丈原屯田既成，粮运不断，丞相得养沉疴而复出秦川。魏军失于旷日，关中遂动，天下始知持重养民之效，非徒一战之功也。'
    },
    changan_zhuge_survived: {
      title: '关中重光 · 丞相入京',
      comment: '评曰：丞相亲督六军克定长安，入城之日秋毫无犯，复汉旧制以安三辅。先帝兴复汉室之遗愿，至此乃见曙光焉。'
    },
    jianye_taikang_wu: {
      title: '太康元年 · 三国归晋',
      comment: '评曰：太康元年，王濬楼船自益州顺流东下，直指石头城，孙皓面缚舆榇出降。自汉末群雄并起至此百年，分久必合，四海重归一统矣。'
    },
  });

  TSG.getHistorianCommentForTown = function (townId, state) {
    if (!townId) return null;
    var flags = (state && ((state.storyState && state.storyState.flags) || state.storyFlags)) || {};
    if (townId === 'wuzhang' && flags.zhuge_survived) return BRANCH_HISTORIAN_COMMENTS.wuzhang_zhuge_survived;
    if (townId === 'changan' && flags.zhuge_survived) return BRANCH_HISTORIAN_COMMENTS.changan_zhuge_survived;
    if (townId === 'jianye' && (flags.taikang_wu_cleared || flags.ending_reached || (state && state.chapterIdx >= 9))) {
      return BRANCH_HISTORIAN_COMMENTS.jianye_taikang_wu;
    }
    return HISTORIAN_COMMENTS[townId] || null;
  };

  Object.defineProperties(TSG, {
    HISTORIAN_COMMENTS: {
      value: HISTORIAN_COMMENTS,
      writable: false,
      configurable: false,
      enumerable: true
    },
    BRANCH_HISTORIAN_COMMENTS: {
      value: BRANCH_HISTORIAN_COMMENTS,
      writable: false,
      configurable: false,
      enumerable: true
    },
    EXTRA_EPITAPHS: {
      value: EXTRA_EPITAPHS,
      writable: false,
      configurable: false,
      enumerable: true
    }
  });
})();
