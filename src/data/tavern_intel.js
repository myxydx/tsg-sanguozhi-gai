(function () {
  'use strict';

  var TSG = window.TSG = window.TSG || {};

  // 依正史人物性情与兵事背景拟写，易帜后议论随本作战局而设。
  // 未读取项目文件，未核验离线校验器的额外约束。

  TSG.TAVERN_INTEL = {
    qingfeng: {
      before: '寨前山径虽窄，后坡运粮的小路却少有人守。',
      after: '山口撤了私卡，挑柴的又敢独自下山了。'
    },
    guangzong: {
      before: '黄巾诸营白日戒备甚严，入夜换哨时最是疏懈。',
      after: '城外流民陆续归来，都在打听谁家还有余种。'
    },
    sishui: {
      before: '关前骑卒惯于驰突，引入沟渠之间便难回马。',
      after: '关门重开，东来的粮车已在驿亭外排成了行。'
    },
    hulao: {
      before: '关下精骑虽锐，山道狭处却容不得几骑并行。',
      after: '守关的换了旗号，往洛阳去的车马又多了。'
    },
    luoyang: {
      before: '城郭广大，守卒多聚宫门，外郭几处缺口无人照应。',
      after: '旧市才搭起几间草棚，便有人来寻当年的铺面。'
    },
    xuzhou: {
      before: '守军倚泗水列阵，上游浅滩却可徒涉。',
      after: '泗水渡头又收起了麦子，北来的商船也肯停泊了。'
    },
    guandu: {
      before: '袁军粮车尽往乌巢，押运的兵比前些日子少了。',
      after: '河北败卒沿河求渡，南岸的粮价倒落了些。'
    },
    xinye: {
      before: '北军多是骑卒，城南田埂交错，最难放马。',
      after: '城头旗号一换，南下的百姓把渡船都雇尽了。'
    },
    jiangxia: {
      before: '守军舟师尽泊大江，支汊水浅，大船转不得身。',
      after: '江上撤了几道船栅，卖鱼的清早便能赶到市里。'
    },
    chibi: {
      before: '北军多有疾疫，战船又首尾相接，仓促间难以散开。',
      after: '北军退走，江南各县总算能留些壮丁耕田了。'
    },
    jingzhou: {
      before: '沿江烽候只防兵船，寻常商舟往来查得甚松。',
      after: '新来的守军照旧开市，城中人家才敢卸下门板。'
    },
    chengdu: {
      before: '城中粮足兵多，只是诸将各有去就，未必肯死守。',
      after: '官府重定田宅归属，城外农户都盼着早些下种。'
    },
    hanzhong: {
      before: '守军分据山头，定军山南坡高处可俯瞰其营。',
      after: '山北迁走的人家多了，谷中好些熟田还荒着。'
    },
    qishan: {
      before: '魏军据险不出，陇上麦熟，割麦时必得分兵。',
      after: '营前换了旗帜，陇上的麦子也换了人来收。'
    },
    wuzhang: {
      before: '魏军深沟高垒，渭北诸道却是运粮必经之处。',
      after: '两军争过的那片滩地，如今又有人牵牛来耕了。'
    },
    changan: {
      before: '城南守备虽密，渭桥一断，关东援兵便难接应。',
      after: '长安换了旗号，西来的胡商都在问关津旧例。'
    },
    xuchang: {
      before: '城外屯田散布各处，守军若出护粮，城中便空了。',
      after: '屯田吏重新造册，老农只问今年该交几成租。'
    },
    jianye: {
      before: '江防重兵尽在上游，石头城下须防轻舟乘流而至。',
      after: '江口的兵船卸了甲仗，南北商旅又能同船过江了。'
    }
  };

  TSG.VOICE_STYLE_PROFILES = {
    liubei: {
      tone: '温厚恳切，以人情起言，遇大事自任其责，少言威势。',
      preferredTerms: [
        '备',
        '诸君',
        '百姓',
        '信义',
        '相托',
        '不忍',
        '愧负'
      ],
      avoidTerms: [
        '孤意已决',
        '悉数诛之',
        '何惜百姓',
        '唯我独尊'
      ],
      sampleLine: '诸君肯随备至此，备又怎忍弃百姓独去？'
    },
    guanyu: {
      tone: '庄重简劲，重恩义而自负武勇，断语居多，少作解释。',
      preferredTerms: [
        '关某',
        '君侯',
        '故主',
        '恩义',
        '报恩',
        '受命',
        '何足忧'
      ],
      avoidTerms: [
        '小弟斗胆',
        '饶我一命',
        '且看风色',
        '权宜改事'
      ],
      sampleLine: '厚恩当报，故主不可负，关某去意已定。'
    },
    zhangfei: {
      tone: '直烈果决，短句催促，临阵声势迫人，粗中自有机断。',
      preferredTerms: [
        '我',
        '大哥',
        '诸将',
        '快去',
        '休走',
        '来战',
        '断后'
      ],
      avoidTerms: [
        '窃以为',
        '容再筹议',
        '伏惟明察',
        '从长计议'
      ],
      sampleLine: '桥这头有我，谁敢过来决一死战？'
    },
    zhugeliang: {
      tone: '持重明晰，先陈利害再定进退，言及国事常以职分自责。',
      preferredTerms: [
        '亮',
        '臣',
        '先帝',
        '陛下',
        '汉室',
        '宜',
        '不可不察',
        '尽臣之职'
      ],
      avoidTerms: [
        '尽在掌中',
        '天意助我',
        '必胜无疑',
        '区区小计'
      ],
      sampleLine: '先帝以大事托臣，臣岂敢以一时之利误国？'
    },
    caocao: {
      tone: '雄健通达，论兵直切利害，善用反问，赏才与决断并见。',
      preferredTerms: [
        '孤',
        '诸君',
        '用兵',
        '得人',
        '时机',
        '何患',
        '为我所用'
      ],
      avoidTerms: [
        '小人惶恐',
        '听天由命',
        '非名门不用',
        '不敢自专'
      ],
      sampleLine: '使孤早得此人，何至于在此久费兵粮？'
    },
    zhouyu: {
      tone: '从容明快，陈说水陆形势时层次分明，临事敢于请兵决战。',
      preferredTerms: [
        '瑜',
        '将军',
        '江东',
        '舟师',
        '精兵',
        '水势',
        '请战'
      ],
      avoidTerms: [
        '既生瑜',
        '妒恨',
        '甘拜下风',
        '坐待成败'
      ],
      sampleLine: '请将军付瑜精兵三万，自当为江东破之。'
    },
    simayi: {
      tone: '沉静审慎，惯从粮道与时日推断敌情，受激时尤少动声色。',
      preferredTerms: [
        '诸将',
        '且待',
        '未可',
        '粮尽',
        '持重',
        '何急',
        '自退'
      ],
      avoidTerms: [
        '速战决胜',
        '倾巢而出',
        '一死相拼',
        '受辱必报'
      ],
      sampleLine: '他远来求战，我若应他，倒替他省了粮。'
    },
    jiangwei: {
      tone: '坚毅而有锐气，熟论陇右地势，常由眼前军机说到继承旧志。',
      preferredTerms: [
        '维',
        '丞相',
        '陇右',
        '羌胡',
        '进兵',
        '可乘',
        '旧志',
        '未敢忘'
      ],
      avoidTerms: [
        '偏安足矣',
        '坐守终身',
        '大事已休',
        '何必北行'
      ],
      sampleLine: '陇右诸羌尚可招集，丞相旧志，维未敢忘。'
    }
  };
  // TASK-36 · 10 名剧情完结后在野敌将的区域酒馆行踪传闻与正史克制归附短对白（零 P0 / 零新增 P1）
  TSG.WILD_CAPTURE_RUMORS = {
    chengyuanzhi: {
      townIds: ['zhuojun', 'guangzong', 'yuyang'],
      rumor: '听闻广宗败散后，旧部程远志流落冀州原野，若在北郊巡遇或可招安。',
      captureLines: [
        '程远志：大势既去，流落草野亦非久计。',
        '程远志：将军既肯宽宥旧过，愿执戈随行，以补前愆。',
      ],
    },
    dengmao: {
      townIds: ['zhuojun', 'guangzong', 'qingfeng'],
      rumor: '冀州山野近来有人见过邓茂，身旁只剩数名散卒，已无战意。',
      captureLines: [
        '邓茂：昔日随众起事，终究难敌正师。',
        '邓茂：蒙将军不杀之恩，此后但听军令差遣。',
      ],
    },
    lijue: {
      townIds: ['luoyang', 'sishui', 'hulao'],
      rumor: '长安旧部散落中原，有商旅在中原腹地撞见李傕旧骑游荡。',
      captureLines: [
        '李傕：关中既平，某已成无根浮萍。',
        '李傕：将军若不弃西凉粗人，愿为前驱效命。',
      ],
    },
    guosi: {
      townIds: ['luoyang', 'xuzhou', 'chenliu_v'],
      rumor: '洛阳以东官道外常有西凉散骑出没，传言领头的正是郭汜。',
      captureLines: [
        '郭汜：连年奔走，麾下士卒早已厌战。',
        '郭汜：既败于将军阵前，愿卸旧旗归入麾下。',
      ],
    },
    zangba: {
      townIds: ['xuzhou', 'guandu', 'chenliu_v'],
      rumor: '徐州战事平息后，泰山臧霸仍在兖徐郊野巡行，颇念旧部生计。',
      captureLines: [
        '臧霸：泰山子弟所求者，不过乱世安身立命。',
        '臧霸：将军仁名远播，霸愿率余部归附帐下。',
      ],
    },
    lidian: {
      townIds: ['xinye', 'guandu', 'wancheng_v'],
      rumor: '博望新野战罢，闻说李典巡视中原边野，常以兵书自随。',
      captureLines: [
        '李典：将军治军严整，非寻常辈可比。',
        '李典：典素慕儒将之风，既已交锋落败，愿听节制。',
      ],
    },
    wenpin: {
      townIds: ['jingzhou', 'jiangxia', 'xiangyang_v'],
      rumor: '荆州归定之后，文聘仍徘徊荆楚水乡，只愿保一方百姓无虞。',
      captureLines: [
        '文聘：昔守荆州不能保全，心常愧之。',
        '文聘：今见将军抚民有道，聘愿效犬马之劳以安乡里。',
      ],
    },
    caimao: {
      townIds: ['jiangxia', 'chibi', 'jingzhou'],
      rumor: '江夏赤壁既定，蔡瑁残余水卒多隐于荆楚泽畔，船桨尚存。',
      captureLines: [
        '蔡瑁：荆州水路曲折，非久居江汉者不能悉知。',
        '蔡瑁：既已兵败势穷，愿以水师旧识为将军效力。',
      ],
    },
    zhangren: {
      townIds: ['chengdu', 'baidi_v', 'hanzhong'],
      rumor: '益州既定，蜀中名将张任曾现身秦蜀古道，独守旧节不肯轻降。',
      captureLines: [
        '张任：蜀中既安，百姓免于兵燹，任亦无复多言。',
        '张任：将军既以礼相待，愿执长枪护卫益州北门。',
      ],
    },
    wangshuang: {
      townIds: ['wuzhang', 'qishan', 'hanzhong'],
      rumor: '陇右秦蜀古道近有悍将王双流落山间，力大善战，仍思一较短长。',
      captureLines: [
        '王双：好身手！某平生最服真本事。',
        '王双：既输得心服口服，往后便随将军冲锋陷阵。',
      ],
    },
  };

  TSG.getWildCaptureTavernRumor = function (townId, state) {
    if (!townId || !state || !TSG.WildCapture) return null;
    var keys = Object.keys(TSG.WILD_CAPTURE_RUMORS);
    for (var i = 0; i < keys.length; i++) {
      var gid = keys[i];
      var info = TSG.WILD_CAPTURE_RUMORS[gid];
      if (!info || !Array.isArray(info.townIds) || info.townIds.indexOf(townId) < 0) continue;
      if (TSG.WildCapture.canCaptureInWild(gid, state)) {
        return { id: gid, rumor: info.rumor, captureLines: info.captureLines };
      }
    }
    return null;
  };
})();
