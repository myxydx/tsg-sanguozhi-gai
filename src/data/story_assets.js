(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P3-1 叙事与剧情内容资产包（声明式配置驱动）
  // 红线：正史克制风、无玩法系统词、去污名化称谓（黄巾军/太平道众/流民军）
  // ══════════════════════════════════════════════════════════════

  // 0. SPEC_11 · 需求 3：开局史期导语（3 屏克制正史导语，单屏 <= 45 字、每句 <= 20 字，无玩法系统词）
  TSG.PROLOGUE_BRIEF = [
    {
      id: 'era',
      tag: '其一 · 时代坐标',
      era: '中平元年（184）',
      lines: [
        '东汉末年，中平元年，',
        '黄巾四起，州郡失序。',
      ],
    },
    {
      id: 'factions',
      tag: '其二 · 各方处境',
      era: '汉室倾颓',
      lines: [
        '朝廷威微，豪强并起，',
        '无绝对正邪，唯求存续与安民。',
      ],
    },
    {
      id: 'perspective',
      tag: '其三 · 开局视角',
      era: '季汉初起',
      lines: [
        '以蜀汉视角起步，自幽冀边地行军，',
        '记乱世代偿，录兴废春秋。',
      ],
    },
  ];

  // 1. 全 10 章"竖排古卷"过场标题卡（附声明式历史时期摘要）
  TSG.CHAPTER_CARDS = [
    {
      chapterIdx: 0,
      era: '中平元年',
      eraSpan: '184–189 年',
      keyEvent: '黄巾起事·汉灵末年',
      factionSituation: '朝廷征调州郡，太平道众据冀青，豪强初蓄兵力。',
      title: '黄巾起事',
      comment: '大饥岁荒，道众聚起，州郡裂土英雄生。',
    },
    {
      chapterIdx: 1,
      era: '初平元年',
      eraSpan: '190–193 年',
      keyEvent: '关东讨董·迁都长安',
      factionSituation: '董卓挟天子居洛阳，关东联军各守地界，互不相下。',
      title: '虎牢伐董',
      comment: '广宗一别数载，今赴汜水，共讨董卓。',
    },
    {
      chapterIdx: 2,
      era: '初平元年',
      eraSpan: '190–198 年',
      keyEvent: '董卓西迁·洛阳兵火',
      factionSituation: '董卓驱民西迁，诸侯各持己见，洛阳百姓亟待救援。',
      title: '洛阳烽火',
      comment: '虎牢门开，西去的车辙尽头，洛阳烟起。',
    },
    {
      chapterIdx: 3,
      era: '建安五年',
      eraSpan: '199–205 年',
      keyEvent: '官渡争衡·河北易手',
      factionSituation: '袁绍拥四州之众南下，曹操扼守官渡，刘备辗转汝南。',
      title: '官渡风云',
      comment: '徐州麦熟，北来粮车都被征往官渡。',
    },
    {
      chapterIdx: 4,
      era: '建安十三年',
      eraSpan: '207–209 年',
      keyEvent: '三顾茅庐·赤壁水战',
      factionSituation: '曹军南下荆襄，孙刘暂结盟好，依托江防拒北师。',
      title: '赤壁焚舟',
      comment: '新野送来急报，曹军已向江夏征船。',
    },
    {
      chapterIdx: 5,
      era: '建安十九年',
      eraSpan: '211–215 年',
      keyEvent: '入蜀定益·鼎足初成',
      factionSituation: '曹操稳中原，孙权固江东，刘备跨荆益初成鼎足。',
      title: '西入益州',
      comment: '赤壁余烬未冷，荆州渡头来了西川客。',
    },
    {
      chapterIdx: 6,
      era: '建安二十四年',
      eraSpan: '217–223 年',
      keyEvent: '汉中之战·称王立国',
      factionSituation: '曹魏失汉中退守关陇，孙刘荆州生隙，三国分立渐定。',
      title: '汉中称王',
      comment: '成都新粮入仓，北运的栈道却断在汉中。',
    },
    {
      chapterIdx: 7,
      era: '建兴十二年',
      eraSpan: '228–234 年',
      keyEvent: '五出祁山·秋风五丈',
      factionSituation: '蜀汉以一州北抗曹魏，司马懿坚壁消耗，僵持渭水。',
      title: '秋风五丈',
      comment: '祁山辎重连夜北送，渭水对岸已立魏营。',
    },
    {
      chapterIdx: 8,
      era: '延熙年间',
      eraSpan: '238–262 年',
      keyEvent: '凉州拉锯·问鼎中原',
      factionSituation: '姜维倚陇右牵制曹魏，司马氏渐执魏政，三国疲敝。',
      title: '问鼎中原',
      comment: '渭桥一夜，旧图重展，许昌尚有水路可通。',
    },
    {
      chapterIdx: 9,
      era: '咸熙至太康',
      eraSpan: '263–280 年',
      keyEvent: '江东风急·建业决战',
      factionSituation: '许昌易帜，诸军沿江布防，建业城下将有一场恶战。',
      title: '江东决战',
      comment: '许昌战罢，江东残部退守建业，封了渡口。',
    },
  ];

  TSG.getChapterEraSummary = function (chapterIdx) {
    var list = TSG.CHAPTER_CARDS || [];
    var idx = (typeof chapterIdx === 'number' && !isNaN(chapterIdx))
      ? Math.max(0, Math.min(list.length - 1, Math.floor(chapterIdx)))
      : 0;
    var card = list[idx] || list[0];
    if (!card) return null;
    return {
      chapterIdx: idx,
      era: card.era || '',
      eraSpan: card.eraSpan || card.era || '',
      keyEvent: card.keyEvent || card.title || '',
      factionSituation: card.factionSituation || card.comment || '',
      title: card.title || '',
    };
  };

  // 2. 核心战役与支线 [史注]（正史 / 演义双视角批注）
  TSG.HIST_NOTES = {
    guangzong: {
      id: 'guangzong',
      title: '广宗·张角',
      romance: '刘关张桃园结义，屡破黄巾军，广宗助阵威震河北。',
      history: '《三国志·先主传》载刘备随校尉邹靖讨黄巾军有功，除安喜尉；广宗主战者实为卢植、董卓与皇甫嵩，张角病死于破城之前。',
    },
    hulao: {
      id: 'hulao',
      title: '虎牢关·吕布',
      romance: '三英战吕布，酣斗数十合，方迫使飞将退回关内。',
      history: '正史并无虎牢关三英战吕布之事。真正击破董卓军、斩华雄并逼退吕布入关者，乃长沙太守孙坚。',
    },
    guandu: {
      id: 'guandu',
      title: '官渡',
      romance: '关羽斩颜良诛文丑，千里走单骑归汉，威震华夏。',
      history: '关羽确于白马阵中刺颜良于万众之中；然文丑系为曹军诱敌乱阵所杀，非关羽所斩。刘备彼时已在汝南袭扰曹军后方。',
    },
    chibi: {
      id: 'chibi',
      title: '赤壁水寨·周瑜',
      romance: '诸葛亮草船借箭、七星坛借东风，谈笑间樯橹灰飞烟灭。',
      history: '《三国志·周瑜传》明载以艨艟走舸纵火破舟乃黄盖献策、周瑜决断，适逢东南风急，北军舟卒折损惨重。',
    },
    wuzhang: {
      id: 'wuzhang',
      title: '五丈原·司马懿',
      romance: '武侯六出祁山，空城计退仲达，五丈原禳星未成而终。',
      history: '诸葛亮实为五次北伐，空城计纯属虚构。司马懿深知蜀军粮道险远，故坚壁不出、以逸待劳，非畏战也。',
    },
    jianye: {
      id: 'jianye',
      title: '建业·归晋终局',
      romance: '三分归晋，炎汉与东吴相继覆亡，英雄时代落幕。',
      history: '司马氏代魏建晋后，吴蜀旧臣多隐逸或死节。本纪以此为终局，乃存季汉一脉不绝之志。',
    },
    baima_duxing: {
      id: 'baima_duxing',
      title: '北疆乌桓与鲜卑',
      isBranch: true,
      romance: '白马之战关羽一刀定胜负，北境似无大战事。',
      history: '东汉末幽并边郡汉胡杂居，曹操平乌桓后鲜卑坐大。曹魏终其一朝半数精兵牵制于北疆（田豫、牵招镇守），难倾全力南下。',
    },
    jiangdong_pingyue: {
      id: 'jiangdong_pingyue',
      title: '江南山越与东吴立国',
      isBranch: true,
      romance: '东吴坐拥六郡兵精粮足，常与蜀汉争锋荆襄。',
      history: '东吴人口远逊曹魏，陆逊、贺齐、诸葛恪半生皆在平山越、补兵源。山越之患与世家诉求决定了东吴重守江而争荆州。',
    },
    nanzhong_gongxin: {
      id: 'nanzhong_gongxin',
      title: '南中大姓与无当飞军',
      isBranch: true,
      romance: '演义多描绘七擒南中豪帅孟获之奇闻。',
      history: '诸葛亮南征实为平定汉人大姓（雍闿、朱褒）及其拉拢的南中豪帅孟获。战后不留重兵，收编精锐组建“无当飞军”，充实北伐军资。',
    },
    longyou_gujun: {
      id: 'longyou_gujun',
      title: '凉州羌氐与后三国',
      isBranch: true,
      romance: '五丈原后故事急转直下，徒余寥寥数语。',
      history: '姜维依托天水出身与凉州旧望，以一州之地牵制曹魏十余年；郭淮、邓艾以屯田抚羌应对。234年至280年三代耗尽元气，终归于晋。',
    },
  };

  // 3. 战利品"敌军密信 / 塘报"
  TSG.ENEMY_DISPATCHES = {
    guangzong: {
      id: 'guangzong',
      townId: 'guangzong',
      title: '广宗战后 · 《太平道残简》',
      text: '大贤良师卧病日久，官军围城日紧。饥民求活而起，幽州乡勇锋锐甚于北军。尔等速引饥民退守下曲阳，切勿与关、张二将正面争锋。苍天若不佑我，当以死殉道。',
    },
    hulao: {
      id: 'hulao',
      townId: 'hulao',
      title: '虎牢关战后 · 《西凉军报·李儒呈董太师》',
      text: '关东诸侯十余万，日夜饮宴，各惜兵力，不足为虑。唯孙坚骁勇，另有一客将刘玄德，虽无寸土，然麾下二人有万人之敌。洛阳已不可守，请太师早决迁都长安之议，勿恋旧京。',
    },
    chibi: {
      id: 'chibi',
      townId: 'chibi',
      title: '赤壁战后 · 《江东水军密折·周瑜呈吴侯》',
      text: '曹公败退北归，荆州残破。刘备此人枭雄也，兼有关羽、张飞熊虎之将，必非久屈人下者。今借南郡予之，无异养虎贻患。请主公速筑宫室以留备，分其将领，否则他日必成江东心腹之患。',
    },
    chengdu: {
      id: 'chengdu',
      townId: 'chengdu',
      title: '成都战后 · 《曹魏细作塘报·呈魏王》',
      text: '刘备已定益州，法正、诸葛亮分掌机要，蜀道险峻，粮秣渐足。关羽在荆州水陆并进，频频窥伺襄樊。若不早遣使联吴袭其后背，恐汉中、襄阳两线俱危。',
    },
    wuzhang: {
      id: 'wuzhang',
      townId: 'wuzhang',
      title: '五丈原战后 · 《魏军大营秘札·司马懿致辛毗》',
      text: '孔明食少事烦，其能久乎？蜀军连弩虽利、木牛虽巧，然千里运粮，士有饥色。吾非不能战，乃不须战也。诸将请战者，卿持节止之。待秋风起、蜀粮尽，不战而屈人之兵，上策也。',
    },
    xuchang: {
      id: 'xuchang',
      townId: 'xuchang',
      title: '许昌战后 · 《晋室急报·洛阳枢密》',
      text: '汉军竟越秦岭、破长安，兵锋直抵许洛。关中旧民闻汉旗复至，多有箪食壶浆者。速调青、徐、幽、冀四州精锐勤王，并敕建业行宫严备。此非昔日偏安之蜀，乃百战死士也。',
    },
    branch_baima: {
      id: 'branch_baima',
      townId: 'guandu',
      title: '支线密信 · 《北疆边报·田豫呈曹公》',
      text: '幽、并二州连年苦旱，鲜卑轲比能复聚众南窥。豫虽竭力修筑塞垣，然精骑多调往官渡。请公早定河北，勿使胡骑乘虚而入中原。',
    },
    branch_pingyue: {
      id: 'branch_pingyue',
      townId: 'chibi',
      title: '支线密信 · 《江东户籍密录·陆逊呈吴侯》',
      text: '丹阳、会稽山越啸聚数万，逃避赋役。臣已分兵招抚，得精卒万余、民户数万。然北有张辽虎视合肥，西有荆州卧虎，江东实难两线并用。',
    },
    branch_nanzhong: {
      id: 'branch_nanzhong',
      townId: 'chengdu',
      title: '支线密信 · 《南中平定奏疏·诸葛亮呈后主》',
      text: '南中既定，移其劲卒青羌万余家于蜀，编为无当飞军，由王平统之；并出其金银、丹漆、耕牛、战马，以给军资。自此国富兵足，方可议北伐。',
    },
    branch_longyou: {
      id: 'branch_longyou',
      townId: 'qishan',
      title: '支线密信 · 《陇右屯守军报·姜维呈朝》',
      text: '大军北出陇右，郭淮、邓艾据险相拒。臣请移兵屯田、固守要隘，积粮养锐以候中原之变，切忌冒进耗尽蜀中民力。',
    },
  };

  // 4. 阵前交锋专属台词与关键剧情杀（整场最多 2 句：开战 1 + 变阵/剧情杀 1）
  TSG.BATTLE_DUEL_LINES = {
    hulao: {
      requireParty: ['guanyu', 'zhangfei'],
      intro: '吕布：「关东诸侯皆插标卖首，敢近吾画戟？」 张飞：「燕人张翼德在此，休得狂吠！」',
      phaseShift: '吕布：「好力气！赤兔，随我冲阵！」',
    },
    guandu: {
      requireParty: ['guanyu'],
      intro: '颜良：「河北名将在此，曹营竟遣降将出阵？」',
      phaseShift: '关羽：「吾观颜良，如插标卖首耳。」',
      scriptedKill: {
        actorId: 'guanyu',
        targetId: 'yanliang',
        line: '关羽：「吾观颜良，如插标卖首耳！一刀足矣！」',
      },
    },
    chibi: {
      requireParty: ['zhugeliang'],
      intro: '夏侯渊：「赤壁南岸已布铁骑，汉军若敢踏江而来，必教片甲不回！」',
      phaseShift: '夏侯渊：「稳住阵脚，绝不可让刘备军站稳南岸！」',
    },
    wuzhang: {
      requireParty: ['zhugeliang', 'jiangwei'],
      intro: '司马懿：「蜀道艰难，远来疲敝。既至五丈原，何不早归？」',
      phaseShift: '司马懿：「全军变阵，绝不可放汉军过渭水！」',
    },
  };

  // 5. 编外太守专属城池民情（20 将 + 通用默认，零战斗加成）
  TSG.GOVERNOR_FLAVOR = {
    mizhu: '“糜太守轻徭薄赋，又开仓平抑粮价，这城里总算有了些太平气象。”',
    sunqian: '“孙太守待人宽厚，凡有邻里争讼皆好言断之，城中少见怨声。”',
    jianyon: '“简太守虽不拘小节，却最懂体恤民情，近来集市税捐轻了不少。”',
    guanyu: '“关将军坐镇此地，宵小闻风丧胆，只是他素来孤高，士绅都不敢近前。”',
    zhangfei: '“张将军治军极严，街上再无泼皮滋事，只是大伙儿见了他嗓门还是发怵。”',
    zhaoyun: '“赵将军巡城秋毫无犯，连田间一穗麦子都不许士卒踩踏，真乃仁义之师。”',
    huangzhong: '“老将军虽鬓发皆白，每日仍亲登城楼巡视，有他在，城里人都睡得安稳。”',
    machao: '“马将军威名赫赫，城外游骑皆不敢近，只是西凉军纪肃杀，街市静了些。”',
    weiyan: '“魏太守日夜修筑城防、操练乡勇，虽性子孤傲，却教人觉得城池固若金汤。”',
    pangtong: '“庞太守半日便理清了积压数月的卷宗，听闻前几日还在酒肆里听曲儿呢。”',
    fazheng: '“法太守赏罚极明，昔日盘踞城中的豪强一夜间老实了许多，大快人心。”',
    xushu: '“徐先生行事周密，近日广开义学、安抚流民，城里读书声又响起来了。”',
    jiangwei: '“姜将军整日研读兵书、修缮武库，城中青壮受其感召，纷纷投效义军。”',
    guanping: '“小关将军沉稳有度，巡街时常帮着老弱搬运粮草，极受街坊敬重。”',
    guanxing: '“关兴将军年少英发，治城宽严并济，大伙儿都说颇有乃父当年之风。”',
    zhangbao: '“张苞将军性子爽直，昨日还亲手替城西老丈赶走了强买强卖的恶霸。”',
    madai: '“马将军行事低调干练，暗中肃清了不少敌军细作，城防滴水不漏。”',
    wangping: '“王将军虽不识几个大字，守城布防却一丝不苟，连老卒都赞不绝口。”',
    liaohua: '“廖将军是百战老将，凡事亲力亲为，城中粮仓与水井皆查验得妥妥当当。”',
    yanyan: '“严老将军本就是本地宿望，由他抚慰乡里，城中士民无不心悦诚服。”',
    default: '“太守坐镇以来，城中治安渐稳，商旅往来比战前多了不少。”',
  };

  TSG.getGovernorFlavor = function (govId) {
    return (govId && TSG.GOVERNOR_FLAVOR[govId]) || TSG.GOVERNOR_FLAVOR.default;
  };

  // 6. 军帐夜话动态台词（12 核心将 × 3 状态）
  TSG.CAMP_TALKS = {
    liubei: {
      normal: '兵戈未息，百姓流离。我辈多撑一日，汉室便多一分生机。',
      hubris: '连捷虽喜，然骄兵必败。当年袁本初亦曾坐拥四州。',
      underdog: '胜败乃兵家常事。只要诸君尚在，备纵百折亦不回。',
    },
    guanyu: {
      normal: '青龙刀锋犹冷，只待主公一声令下，取敌上将首级。',
      hubris: '天下英雄，多是插标卖首之徒。明日破城，何须费力？',
      underdog: '是羽大意轻敌，愧对兄长。来日再战，必雪此耻！',
    },
    zhangfei: {
      normal: '天天窝在城里闷得慌，啥时候再杀出去痛快打一场？',
      hubris: '哈哈！那帮人见了俺丈八蛇矛就腿软，直接碾过去便是！',
      underdog: '竟着了他们的道！快整军，俺非挑了他大营不可！',
    },
    zhaoyun: {
      normal: '甲胄已擦拭妥当，营中哨探也已轮换，主公可安心歇息。',
      hubris: '连战连捷，将士渐生懈怠。云请命今夜加派暗哨，以防劫营。',
      underdog: '军阵未乱，尚有一战之力。明日云愿为前锋，先破其锐气。',
    },
    zhugeliang: {
      normal: '天下三分，粮草与人心皆是根本。今夜细看舆图，谋定后动。',
      hubris: '近来军中颇有轻敌之气。亮已嘱史官直书得失，望诸将自省。',
      underdog: '此败非战之罪，乃谋算未周。敌军既骄，正是我军反击之时。',
    },
    pangtong: {
      normal: '循规蹈矩难成大业，明日攻城，不妨走一步险棋。',
      hubris: '主公莫笑，世人皆畏曹军势大，如今看来也不过如此。',
      underdog: '哼，倒小瞧了对手。给我半夜工夫，换一套法子破他。',
    },
    huangzhong: {
      normal: '莫道老夫年迈，弓弦尚硬，百步之内犹可穿杨。',
      hubris: '接连破阵，老夫这把老骨头反倒越战越轻快了！',
      underdog: '一时受挫何足挂齿！明日老夫亲率敢死队，再夺先登！',
    },
    machao: {
      normal: '父兄血仇未报，西凉铁骑一日不敢卸甲。',
      hubris: '中原步卒不堪一击，若给超三千铁骑，旬日可定关中。',
      underdog: '敌军竟敢挡我铁骑！休整一夜，明日定教其血债血偿。',
    },
    weiyan: {
      normal: '守土非我所长，若论奇袭险道，军中无人出延之右。',
      hubris: '敌军不过土鸡瓦狗，何必如此谨慎，早该直取长安！',
      underdog: '可恨！若依我奇兵之计，何至于此！再来一战，定破其阵！',
    },
    fazheng: {
      normal: '兵者诡道也。敌人最得意之处，往往便是其破绽所在。',
      hubris: '顺风顺水之际，最易漏算暗箭。主公，不妨把后路先看清。',
      underdog: '吃一堑长一智。敌军招数已露，明日便拿他自己的法子治他。',
    },
    jiangwei: {
      normal: '丞相遗志未竟，维日夜不敢忘怀，唯有练兵备战。',
      hubris: '连克重镇，北伐似有转机，然关陇地形险恶，不可不慎。',
      underdog: '纵使孤军深入、屡战屡败，汉旗一日不倒，维便一日不退。',
    },
    xushu: {
      normal: '敌军动向已有端倪，我已记在简上，明晨呈与主公过目。',
      hubris: '大胜之后必有伏忧，请主公严明军纪，勿使士卒扰民。',
      underdog: '阵脚虽损，幸未伤及根本。今夜重整旗鼓，明日尚可挽回。',
    },
  };

  TSG.getCampTalk = function (genId, moodKey) {
    var entry = genId && TSG.CAMP_TALKS[genId];
    if (!entry) return null;
    return entry[moodKey] || entry.normal || null;
  };

  // 7. 战后民情动态变迁词库（3 类地域 × 2 种声望/史官倾向）
  TSG.TOWN_AFTERMATH_LINES = {
    zhongyuan: {
      high: [
        '久违汉家威仪，想不到有生之年还能再见赤旗入关。',
        '大军进城不掠一针一线，比当年董卓、曹兵强出百倍。',
        '官府已开仓赈济孤寡，街市这几日渐渐热闹起来了。',
      ],
      low: [
        '换了旗号，赋税倒是一分未减，苦的终究是咱们平头百姓。',
        '城头告示写得天花乱坠，可昨儿征粮的兵卒凶神恶煞的。',
        '嘘，小声些！如今城里耳目众多，莫议论军务。',
      ],
    },
    jingchu: {
      high: [
        '水战打完便疏通了渡口，渔船商船又能照常行走了。',
        '听闻刘皇叔仁德播于江汉，如今亲眼见了，果然名不虚传。',
        '乡里子弟多愿投效水师，只求早日平定江北、安居乐业。',
      ],
      low: [
        '江面上战船来往不绝，寻常渔户连下网都不敢出远门。',
        '这仗打了一年又一年，不知何时才是个头啊。',
        '听闻城中大户早把家财转移了，留咱们在这儿担惊受怕。',
      ],
    },
    bashu: {
      high: [
        '蜀道虽难，官军却自备粮草不扰乡里，老少皆感念其恩。',
        '栈道修通后，山外盐铁运了进来，日子比从前宽裕多了。',
        '汉中既固，北伐义师便有了后盾，乡亲们都盼着捷报呢。',
      ],
      low: [
        '青壮大多被征去运粮修栈道了，田里的活计全靠老弱撑着。',
        '北伐虽是大义，可年年用兵，蜀中仓廪怕是快见底了。',
        '听说史官笔下尽是凯歌，可各家各户的苦楚谁又记得？',
      ],
    },
  };

  TSG.getTownRegionKey = function (townId) {
    var jingchu = { xinye: 1, jiangxia: 1, chibi: 1, jingzhou: 1, baidi_v: 1, jianye: 1, longzhong_v: 1 };
    var bashu = { chengdu: 1, hanzhong: 1, qishan: 1, wuzhang: 1 };
    if (jingchu[townId]) return 'jingchu';
    if (bashu[townId]) return 'bashu';
    return 'zhongyuan';
  };

  // 8. 史官动态战报实录词库（6 类战局）
  TSG.CHRONICLE_TEMPLATES = {
    flawless: [
      '{year}，{mvp}率部列{formation}攻{town}，{turns}合而克，士卒几无折损。',
      '{year}，破{town}于{turns}合之间，{mvp}功冠全军，师出有名，秋毫无损。',
    ],
    blitz: [
      '{year}，我军奇袭{town}，{mvp}冲锋陷阵，甫及{turns}合敌军便溃。',
      '{year}，{town}之役兵贵神速，{mvp}挥师直入，仅{turns}合即定乾坤。',
    ],
    hardfought: [
      '{year}，血战{town}凡{turns}合，将士死伤枕藉，赖{mvp}力挽狂澜始克之。',
      '{year}，攻{town}受阻，激战{turns}合方下；{mvp}浴血奋战，堪称惨胜。',
    ],
    underdog: [
      '{year}，前师受挫而复振，{mvp}率哀兵再叩{town}，{turns}合破敌雪耻。',
      '{year}，知耻后勇，{mvp}以{formation}复攻{town}，一战而洗前辱。',
    ],
    normal: [
      '{year}，大军进逼{town}，以{formation}周旋{turns}合，{mvp}建首功，遂下其城。',
      '{year}，{town}守军颇顽，我军战{turns}合而胜，{mvp}临阵调度有方。',
    ],
    defeat: [
      '{year}，攻{town}不利，战至{turns}合被迫敛兵暂退，史官直书其失以诫来者。',
      '{year}，{town}城坚难下，我军失利退守，诸将皆引以为耻，誓图再举。',
    ],
  };

  TSG.formatChronicleTemplate = function (category, vars, seedIdx) {
    var pair = TSG.CHRONICLE_TEMPLATES[category] || TSG.CHRONICLE_TEMPLATES.normal;
    var tpl = pair[Math.abs(seedIdx || 0) % pair.length];
    vars = vars || {};
    return tpl
      .replace(/\{year\}/g, vars.year || '汉末')
      .replace(/\{town\}/g, vars.town || '重镇')
      .replace(/\{mvp\}/g, vars.mvp || '主将')
      .replace(/\{turns\}/g, String(vars.turns || 1))
      .replace(/\{formation\}/g, vars.formation || '散开阵');
  };

  // 9. 通关《季汉列传》个人动态尾声（15 名将 + 4 职能兜底）
  TSG.EPILOGUE_BIOS = {
    generals: {
      liubei: '起于幽州微末，百折而不挠。以仁德结天下豪杰，立基于蜀，谥曰昭烈，光照青史。',
      guanyu: '万人之敌，威震华夏。自广宗至中原，单刀赴阵未尝怯战，忠义之名，千载之下犹凛凛有生气。',
      zhangfei: '勇冠三军，声震山岳。每逢险关必为前驱，粗中有细，随兄长转战四方，功列汉室元勋。',
      zhaoyun: '常胜将军，进退有度。历战数十载，未尝轻损一卒，忠慎清廉，实乃季汉柱石之臣。',
      zhugeliang: '受任于败军之际，奉命于危难之间。运筹帷幄，以弱胜强，一心北定中原，无愧武侯之名。',
      pangtong: '才气纵横，善出奇谋。屡于绝境中另辟蹊径，以奇兵破敌胆，世人皆叹凤雏非池中之物。',
      huangzhong: '白首从军，老而弥坚。定军山之威名未老，百步穿杨屡建奇功，为后世老将立千古楷模。',
      machao: '西凉锦马，纵横关陇。率铁骑冲阵所向披靡，既雪家仇，亦成复汉大业之雄师劲旅。',
      weiyan: '性虽孤傲，然用兵奇险果决。屡担北伐重任，破关斩将，以实功证其志，名垂季汉武库。',
      fazheng: '奇画策算，如臂使指。赏罚严明，辅佐先主定益州、图关中，实乃汉室中兴第一谋主。',
      jiangwei: '承武侯遗志，九伐中原不改其心。虽历尽艰险，始终心系汉祚，忠烈之志天地可鉴。',
      xushu: '早识明主，筹谋细密。于草创之际定军制、安民心，淡泊名利，功成后隐然有高士之风。',
      wangping: '起自寒微，沉毅谨严。凡所守御之地，敌军莫能越雷池一步，以稳重立功，深得军心。',
      madai: '沉稳干练，善察机变。随军转战万里，屡于危局中护卫中军、肃清后患，功在社稷。',
      guanping: '随父征战，沉稳有度。虽居名将之后而不骄，屡破强敌，终成季汉中生代栋梁之才。',
    },
    roles: {
      vanguard: '{name}本非显赫世家，然随军转战数十役，每战必先登陷阵，以血肉之躯立下战功。',
      tactician: '{name}隐于幕府，运筹帷幄。虽不以武勇闻名，然屡出奇计化险为夷，史官特为立传以彰其智。',
      bulwark: '{name}治军严整，善守阵脚。每逢危难辄稳住三军，使主力得以克敌制胜，实乃无名柱石。',
      raider: '{name}善袭敌后，往来如风。屡断敌军粮道与阵型，以奇功载入《季汉本纪》，令后人赞叹。',
      archer: '{name}善袭敌后，往来如风。屡断敌军粮道与阵型，以奇功载入《季汉本纪》，令后人赞叹。',
      support: '{name}隐于幕府，运筹帷幄。虽不以武勇闻名，然屡出奇计化险为夷，史官特为立传以彰其智。',
    },
  };

  // 10. 支线临时角色属性模板（不在 TSG.GENERALS 中的历史人物，缺图自动降级）
  TSG.BRANCH_GUEST_TEMPLATES = {
    zhugejin: { id: 'zhugejin', name: '诸葛瑾', faction: 'wu', str: 56, int: 86, spd: 68, soldiersBase: 210, troopType: 'str', weaponType: 'fan', color: '#45b868' },
    luxun: { id: 'luxun', name: '陆逊', faction: 'wu', str: 70, int: 96, spd: 84, soldiersBase: 250, troopType: 'str', weaponType: 'sword', color: '#38bdf8' },
    lumeng: { id: 'lumeng', name: '吕蒙', faction: 'wu', str: 84, int: 86, spd: 78, soldiersBase: 260, troopType: 'nav', weaponType: 'blade', color: '#2e8f48' },
    xiahouba: { id: 'xiahouba', name: '夏侯霸', faction: 'shu', str: 86, int: 68, spd: 78, soldiersBase: 260, troopType: 'cav', weaponType: 'spear', color: '#c8a252' },
    menghuo: { id: 'menghuo', name: '孟获', faction: 'other', str: 88, int: 54, spd: 70, soldiersBase: 280, troopType: 'inf', weaponType: 'blade', color: '#b83b2a' },
    tianyu: { id: 'tianyu', name: '田豫', faction: 'wei', str: 78, int: 82, spd: 76, soldiersBase: 230, troopType: 'cav', weaponType: 'spear', color: '#6b7fa6' },
    lukang: { id: 'lukang', name: '陆抗', faction: 'wu', str: 76, int: 92, spd: 80, soldiersBase: 260, troopType: 'nav', weaponType: 'sword', color: '#5a8f7b' },
    wudang: { id: 'wudang', name: '无当飞军', faction: 'shu', str: 82, int: 66, spd: 84, soldiersBase: 240, troopType: 'arc', weaponType: 'bow', color: '#5a8f7b' },
    qiangdi: { id: 'qiangdi', name: '羌氐义军', faction: 'shu', str: 84, int: 56, spd: 88, soldiersBase: 230, troopType: 'cav', weaponType: 'spear', color: '#c8a252' },
    shanyue: { id: 'shanyue', name: '山越首领', faction: 'other', str: 78, int: 52, spd: 76, soldiersBase: 220, troopType: 'inf', weaponType: 'blade', color: '#6d5e46' },
    yongkai: { id: 'yongkai', name: '雍闿', faction: 'other', str: 72, int: 68, spd: 70, soldiersBase: 210, troopType: 'inf', weaponType: 'sword', color: '#8c6d32' },
    wangping: { id: 'wangping', name: '王平', faction: 'shu', str: 80, int: 78, spd: 76, soldiersBase: 250, troopType: 'inf', weaponType: 'spear', color: '#5a8f7b' },
    shanyue_sub: { id: 'shanyue_sub', name: '山越精锐', faction: 'other', str: 70, int: 46, spd: 74, soldiersBase: 190, troopType: 'arc', weaponType: 'bow', color: '#6d5e46' },
  };

  // 11. 嵌入主线的 4 大交叉视角短支线配置（TSG.Branch）
  TSG.BRANCHES = {
    baima_duxing: {
      id: 'baima_duxing',
      title: '白马与独行',
      triggerChapter: 3,
      minChapter: 3,
      triggerTown: 'guandu',
      triggerTowns: ['guandu'],
      entryLabel: '史官告示·白马与独行',
      requireOwned: false,
      dispatchId: 'branch_baima',
      histNoteId: 'baima_duxing',
      goldBonus: 220,
      introLines: [
        { speaker: '张辽', text: '云长，北疆鲜卑、乌桓未靖，曹公急于平定河北。' },
        { speaker: '关羽', text: '文远乃并州忠义之士。今日并肩解白马之围。' },
      ],
      midLines: [
        { speaker: '关羽', text: '既报前恩，便当辞行。前路关隘，唯凭青龙。' },
      ],
      outroLines: [
        { speaker: '张辽', text: '各为其主，此去千里，愿君珍重。' },
      ],
      stages: [
        {
          bgType: 'plain',
          party: [{ id: 'guanyu', lv: 16 }, { id: 'zhangliao', lv: 15 }],
          enemies: [{ id: 'yanliang', lv: 15 }, { id: 'jingbing', lv: 13 }],
        },
        {
          bgType: 'siege',
          party: [{ id: 'guanyu', lv: 17 }],
          enemies: [{ id: 'caoren', lv: 14 }],
        },
      ],
    },
    jiangdong_pingyue: {
      id: 'jiangdong_pingyue',
      title: '江东平越',
      triggerChapter: 4,
      minChapter: 4,
      triggerTown: 'chibi',
      triggerTowns: ['chibi', 'jingzhou'],
      entryLabel: '平越密折·江东平越',
      requireOwned: true,
      dispatchId: 'branch_pingyue',
      histNoteId: 'jiangdong_pingyue',
      goldBonus: 260,
      introLines: [
        { speaker: '诸葛瑾', text: '江东虽有六郡，山越盘踞腹地，兵源捉襟见肘。' },
        { speaker: '陆逊', text: '山越不平，后方难安。今日先清丹阳。' },
      ],
      midLines: [
        { speaker: '吕蒙', text: '江东大族重守江。南郡久借，建业难压群议。' },
      ],
      outroLines: [
        { speaker: '诸葛瑾', text: '我弟辅刘，我事吴侯。公私分明，明日赴荆州。' },
      ],
      stages: [
        {
          bgType: 'forest',
          party: [{ id: 'zhugejin', lv: 18 }, { id: 'luxun', lv: 18 }, { id: 'lumeng', lv: 18 }],
          enemies: [{ id: 'shanyue', lv: 17 }, { id: 'shanyue_sub', lv: 16 }],
        },
        {
          bgType: 'water',
          party: [{ id: 'luxun', lv: 19 }, { id: 'lumeng', lv: 19 }],
          enemies: [{ id: 'shanyue', lv: 18 }, { id: 'shuijun', lv: 17 }],
        },
      ],
    },
    nanzhong_gongxin: {
      id: 'nanzhong_gongxin',
      title: '南中攻心',
      triggerChapter: 6,
      minChapter: 5,
      triggerTown: 'hanzhong',
      triggerTowns: ['chengdu', 'hanzhong'],
      entryLabel: '南中风闻·南中攻心',
      requireOwned: true,
      dispatchId: 'branch_nanzhong',
      histNoteId: 'nanzhong_gongxin',
      goldBonus: 320,
      introLines: [
        { speaker: '诸葛亮', text: '南中大姓联合部帅起兵。后方不宁，何谈北伐？' },
        { speaker: '王平', text: '山林险恶，当稳守阵脚，诱其出林。' },
      ],
      midLines: [
        { speaker: '孟获', text: '汉官强征赋税！纵胜于阵前，岂能服我于山谷？' },
      ],
      outroLines: [
        { speaker: '诸葛亮', text: '不留兵、不运粮，仍以渠帅治部。唯编无当飞军。' },
      ],
      stages: [
        {
          bgType: 'forest',
          party: [{ id: 'zhugeliang', lv: 24 }, { id: 'zhaoyun', lv: 24 }, { id: 'wangping', lv: 23 }],
          enemies: [{ id: 'yongkai', lv: 22 }, { id: 'shanyue_sub', lv: 21 }],
        },
        {
          bgType: 'mountain',
          party: [{ id: 'zhugeliang', lv: 25 }, { id: 'wangping', lv: 24 }],
          enemies: [{ id: 'menghuo', lv: 24 }, { id: 'shanyue', lv: 22 }],
        },
      ],
    },
    longyou_gujun: {
      id: 'longyou_gujun',
      title: '陇右孤军',
      triggerChapter: 8,
      minChapter: 7,
      triggerTown: 'changan',
      triggerTowns: ['changan'],
      entryLabel: '陇右烽燧·陇右孤军',
      requireOwned: true,
      dispatchId: 'branch_longyou',
      histNoteId: 'longyou_gujun',
      goldBonus: 380,
      introLines: [
        { speaker: '夏侯霸', text: '司马氏清除曹氏宗室，洛阳已非昔日魏武之魏。' },
        { speaker: '姜维', text: '今日联羌结氐，可破郭淮防线！' },
      ],
      midLines: [
        { speaker: '郭淮', text: '姜伯约，你引羌胡入关，不怕凉州再遭兵燹？' },
      ],
      outroLines: [
        { speaker: '姜维', text: '趁司马氏内乱以攻代守，乃季汉最后一线生机。' },
      ],
      stages: [
        {
          bgType: 'mountain',
          party: [{ id: 'jiangwei', lv: 30 }, { id: 'xiahouba', lv: 29 }, { id: 'qiangdi', lv: 28 }],
          enemies: [{ id: 'guohuai', lv: 29 }, { id: 'jinbing', lv: 28 }],
        },
        {
          bgType: 'mountain',
          party: [{ id: 'jiangwei', lv: 31 }, { id: 'xiahouba', lv: 30 }],
          enemies: [{ id: 'dengai', lv: 30 }, { id: 'jinbing', lv: 29 }],
        },
      ],
    },
  };

  // 12. 核心与交叉人物正史克制小传
  TSG.CHARACTER_BIOS = {
    liubei: { name: '刘备', title: '字玄德 · 汉昭烈帝', bio: '幽州涿郡人，中山靖王之后，起兵讨黄巾军。百折不挠而弘毅宽厚，终得荆益、进位汉中，以仁德立国季汉。' },
    guanyu: { name: '关羽', title: '字云长 · 汉寿亭侯', bio: '河东解人，白马阵中万众刺颜良，威震华夏。性刚而自矜，终因荆州孤军受魏吴夹击，败走麦城殉节。' },
    zhangfei: { name: '张飞', title: '字翼德 · 车骑将军', bio: '涿郡人，长坂据水断桥，入川义释严颜，宕渠智破张郃，实乃粗中有细之名将。' },
    zhaoyun: { name: '赵云', title: '字子龙 · 顺平侯', bio: '常山真定人，长坂护幼主，汉水以寡击众，一生进退有度、忠慎清廉，深具大臣风度。' },
    zhugeliang: { name: '诸葛亮', title: '字孔明 · 忠武侯', bio: '琅邪阳都人，隆中定三分之策，联吴破曹、治蜀严明。五出北伐，食少事烦，卒于五丈原。' },
    pangtong: { name: '庞统', title: '字士元 · 军师中郎将', bio: '襄阳人，号凤雏，入蜀献上中下三策，围攻雒城时身先士卒，中流矢而卒，年仅三十六。' },
    huangzhong: { name: '黄忠', title: '字汉升 · 后将军', bio: '南阳人，建安二十四年于定军山乘高鼓噪而下，一战斩魏名将夏侯渊，威震汉中。' },
    machao: { name: '马超', title: '字孟起 · 骠骑将军', bio: '扶风茂陵人，世居凉州，甚得羌胡之心。潼关几危曹操，后归先主兵临成都。' },
    weiyan: { name: '魏延', title: '字文长 · 镇北将军', bio: '义阳人，镇守汉中北门十余年滴水不漏。善养士卒，用兵奇险，然性矜高傲物。' },
    fazheng: { name: '法正', title: '字孝直 · 尚书令', bio: '扶风郿人，奇画策算如臂使指，定军山之役实出其谋，为先主最倚重之谋主。' },
    jiangwei: { name: '姜维', title: '字伯约 · 大将军', bio: '天水冀县人，本魏凉州参军，降蜀后承北伐遗志九出陇右，孤勇悲壮冠绝后三国。' },
    xushu: { name: '徐庶', title: '字元直 · 幕府谋士', bio: '颍川人，客居新野时荐诸葛亮于隆中，长坂因老母为曹军所获，含泪北归。' },
    guanping: { name: '关平', title: '关羽长子 · 征虏校尉', bio: '河东人，随父镇守荆州，沉稳干练，于临沮随父殉节，忠烈不坠乃父之风。' },
    wangping: { name: '王平', title: '字子均 · 镇北大将军', bio: '巴西宕渠人，出身寒微，街亭力谏稳军全返，后统无当飞军镇守汉中。' },
    madai: { name: '马岱', title: '马超从弟 · 平北将军', bio: '扶风茂陵人，沉稳低调而善骑战，随武侯南征北伐，为凉州旧部仅存柱石。' },
    yanyan: { name: '严颜', title: '巴郡太守 · 宿将', bio: '巴郡临江人，言“我州但有断头将军，无降将军也”，张飞壮而释之。' },
    caocao: { name: '曹操', title: '字孟德 · 魏武帝', bio: '沛国谯人，迎天子都许，行屯田、唯才是举，官渡破袁绍、平乌桓，奠定曹魏霸业。' },
    simayi: { name: '司马懿', title: '字仲达 · 晋宣帝', bio: '河内温县世家大族，以坚壁消耗拒武侯北伐，晚年高平陵之变开启代魏建晋之局。' },
    lvbu: { name: '吕布', title: '字奉先 · 温侯', bio: '五原九原人，并州边将，便弓马、膂力过人，然轻狡反复，终困下邳。' },
    zhangjiao: { name: '张角', title: '大贤良师 · 太平道首', bio: '巨鹿人，创太平道抚慰饥民，中平元年顺应民困起事，终结东汉旧秩序。' },
    zhouyu: { name: '周瑜', title: '字公瑾 · 大都督', bio: '庐江舒人，赤壁采黄盖火船奇策大破曹军，奠定三分格局，惜卒于巴丘。' },
    zhangliao: { name: '张辽', title: '字文远 · 前将军', bio: '雁门马邑人，白狼山斩蹋顿，合肥逍遥津威震江东，堪称职业军人典范。' },
    zhugejin: { name: '诸葛瑾', title: '字子瑜 · 大将军', bio: '诸葛亮长兄，仕吴厚重弘雅，公私分明，维系孙刘微薄旧谊。' },
    luxun: { name: '陆逊', title: '字伯言 · 丞相', bio: '吴郡大族，早年平丹阳山越，夷陵火烧连营破刘备，石亭再破曹休。' },
    lumeng: { name: '吕蒙', title: '字子明 · 南郡太守', bio: '汝南富陂人，折节读书成大将，白衣渡江奇袭荆州，使东吴达疆域巅峰。' },
    xiahouba: { name: '夏侯霸', title: '字仲权 · 车骑将军', bio: '夏侯渊次子，高平陵之变后南奔归蜀，助姜维北伐陇右。' },
    guohuai: { name: '郭淮', title: '字伯济 · 车骑将军', bio: '太原阳曲人，镇守雍凉三十余年，极擅抚定羌胡，曹魏关陇支柱。' },
    dengai: { name: '邓艾', title: '字士载 · 太尉', bio: '义阳棘阳人，精水利屯田，陇右屡破姜维，孤军偷渡阴平直逼成都。' },
    lukang: { name: '陆抗', title: '字幼节 · 大司马', bio: '陆逊次子，西陵大破晋军，与羊祜互赠药酒，留“羊陆之交”佳话。' },
    menghuo: { name: '孟获', title: '南中豪帅 · 御史中丞', bio: '建宁豪强，随雍闿叛蜀，武侯攻心收服后自治南中，终蜀之世不复反。' },
    liaohua: { name: '廖化', title: '字元俭 · 右车骑将军', bio: '襄阳人，历仕先主、武侯至姜维，乃季汉兴衰的活证人。' },
    duyu: { name: '杜预', title: '字元凯 · 镇南大将军', bio: '京兆杜陵人，号“杜武库”，太康元年力主伐吴，终结三国百年分裂。' },
  };

  // Task 18.12 · 《新三国》克制调剂台词（仅限酒肆/军帐闲聊低频彩蛋，绝不混入主线与挽歌）
  TSG.TAVERN_FLAVOR_EGGS = [
    { id: 'egg_smile_tigers', speaker: '旁白', triggerIds: ['guojia', 'xunyu', 'simayi', 'lusu'], text: '（谋士相视寒暄）笑面相迎，算尽机锋；各自留手，方是老狐。' },
    { id: 'egg_caocao',       speaker: '曹操', triggerIds: ['caocao'], text: '天下英雄，唯使君与操耳——只是这盘棋，孤执黑子惯了。' },
    { id: 'egg_liubei',       speaker: '刘备', triggerIds: ['liubei'], text: '备本织席贩履之辈，承蒙诸君抬爱，才勉强撑起这面旗。' },
    { id: 'egg_guanyu',       speaker: '关羽', triggerIds: ['guanyu'], text: '某生平不喜与无名之辈交手；报上名来，免得刀下留情时失了分寸。' },
    { id: 'egg_zhangfei',     speaker: '张飞', triggerIds: ['zhangfei'], text: '营里闷得慌，酒也寡淡；若再不打，俺这嗓子都要生锈了。' },
    { id: 'egg_zhugeliang',   speaker: '诸葛亮', triggerIds: ['zhugeliang'], text: '亮非不欲速战，奈何陇右风硬，先得把这几车麦饼算清。' },
    { id: 'egg_simayi',       speaker: '司马懿', triggerIds: ['simayi'], text: '耗得起，才算赢；急着讨彩头，往往最先折在半道。' },
  ];

  TSG.getTavernFlavorEgg = function (state, townId) {
    if (!state || !TSG.TAVERN_FLAVOR_EGGS || !TSG.TAVERN_FLAVOR_EGGS.length) return null;
    // 低频节流：仅在特定回访节拍触发，避免冲淡严肃正史主调
    var visits = (state.townVisitCounts && townId) ? (state.townVisitCounts[townId] || 0) : 0;
    if (visits > 0 && visits % 3 !== 2) return null;
    state.seenFlavorEggs = (state.seenFlavorEggs && typeof state.seenFlavorEggs === 'object') ? state.seenFlavorEggs : {};
    var partyIds = {};
    (state.party || []).concat(state.reserves || []).forEach(function (g) {
      if (g && g.id) partyIds[g.id] = true;
    });
    for (var i = 0; i < TSG.TAVERN_FLAVOR_EGGS.length; i++) {
      var e = TSG.TAVERN_FLAVOR_EGGS[i];
      if (state.seenFlavorEggs[e.id] || TSG.isSpeakerDeceased?.(e.speaker,state)) continue;
      var hit = (e.triggerIds || []).some(function (id) { return !!partyIds[id]; });
      if (hit) {
        state.seenFlavorEggs[e.id] = true;
        return { speaker: e.speaker, text: e.text, _flavorEggId: e.id };
      }
    }
    return null;
  };
})();
