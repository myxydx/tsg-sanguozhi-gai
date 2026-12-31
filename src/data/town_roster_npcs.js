(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 16.2 · 201 位 L2–L4 正史名册人物城池群像挂载表
  // 规则：
  //   1. 全量覆盖 TSG.RosterCatalog 中 L2(84) + L3(73) + L4(44) = 201 人
  //   2. 每位均映射至 TSG.TOWNS 既有 28 座城池之一，契合地域/势力/章节跨度
  //   3. 每人 1 句时代短句（严格 ≤30 字），反映赋税、粮役、战损或风物
  //   4. 零 P0 / 零 P1 禁用词，严守正史克制史观与零战斗数值修改
  // ══════════════════════════════════════════════════════════════

  // Tuple: [townId, roleLabel, minChapter, maxChapter, line]
  var RAW = {
    chendeng: ["xuzhou","郡守",2,4,"徐州连年用兵，劝民复耕比催租更要紧。"],
    yanyan: ["baidi_v","守将",5,6,"巴山一线险道，守城也得替城里人留条退路。"],
    guanxing: ["jingzhou","将领",5,7,"走一遍荆州旧营，才知父亲肩上的担子。"],
    huojun: ["hanzhong","守将",5,6,"守孤城最怕断粮，先点清仓中还剩几日米。"],
    xizheng: ["chengdu","文吏",8,9,"旧卷多经战火，能留一册是一册。"],
    lvyi: ["hanzhong","治吏",6,8,"交粮有定期，莫让人误了春耕。"],
    furong: ["baidi_v","将领",5,6,"我守住渡头，诸军先把伤卒送过江去。"],
    liuyin: ["hanzhong","守将",7,9,"山道入夜难行，守围的烽火不可断。"],
    zhangshao: ["chengdu","文吏",7,9,"家中乡音未改，一听便知是涿郡来人。"],
    liaoli: ["jingzhou","文吏",5,6,"江岸渡口虽小，却系着几县的粮道。"],
    caozhi: ["yecheng_v","文士",3,6,"城外又有征车过去，想来家书也要迟了。"],
    caochun: ["xinye","骑将",3,4,"骑军一夜能走多远，先看马槽里还有多少草。"],
    feiyao: ["qishan","守将",6,8,"陇右各寨相隔甚远，巡骑须按时回报。"],
    simalang: ["luoyang","治吏",2,5,"疫时当先看各营病者，饮水也要细查。"],
    wuyan: ["chaisang_v","守将",7,9,"上游漂下的木屑渐多，须留意造船的动静。"],
    taohuang: ["jianye","郡守",7,9,"远行交州，须先问清沿岸何处能补淡水。"],
    weiguan: ["changan","监军",8,9,"军书往来须逐封验印，差一字便会误事。"],
    // ── Task 14.2 高权重正史名人（18） ──
    manchong:      ['xuchang',      '守将',     1, 6, '许下城濠年年修浚，民夫虽劳，总比敌骑入邑强。'],
    mazhong:       ['chengdu',      '边将',     5, 7, '南中盐铁渐通，各部按期纳贡，再不用年年发兵。'],
    zhangyi_ni:    ['chengdu',      '边将',     5, 7, '越嶲山道重修妥当，汉彝互市，比刀兵更能安边。'],
    luoxian:       ['baidi_v',      '郡守',     8, 9, '永安孤城粮尽援绝，守住城门只为护住蜀中遗民。'],
    heqi:          ['jianye',       '守将',     2, 5, '山越出山垦田编户，郡中税粮和甲士才算着落。'],
    zhuhuan:       ['chibi',        '守将',     4, 6, '濡须坞外水涨船多，修堤屯粮一刻也松懈不得。'],
    xunyou:        ['xuchang',      '幕僚',     1, 4, '军国大事最忌躁进，省一分力气便少累一分百姓。'],
    zhongyao:      ['changan',      '治吏',     1, 5, '关中残破至此，免租安抚流民比征伐更要紧。'],
    cuiyan:        ['yecheng_v',    '治吏',     2, 4, '冀州兵乱后户籍散失，清点丁口先求公道不苛。'],
    duji:          ['luoyang',      '郡守',     2, 5, '河东劝农兴学十余年，百姓丰足才肯帮官军运粮。'],
    chengyu:       ['xuchang',      '幕僚',     1, 4, '三邑孤守时人人饥疲，全靠郡仓按日均分口粮。'],
    qiaozhou:      ['chengdu',      '本土名士', 5, 8, '蜀地转运千里，赋税若过重，百姓终究扛不住。'],
    lvkai:         ['chengdu',      '郡守',     5, 5, '永昌虽隔江远守，闭境保民，决不让郡邑生乱。'],
    zhangzhao:     ['jianye',       '治吏',     2, 5, '江东六郡初定，赋役轻一分，世家与农户才安心。'],
    guyong:        ['jianye',       '治吏',     3, 6, '为政贵在宽简，少兴土木，乡间自然少听怨声。'],
    buzhi:         ['jiangxia',     '守将',     3, 6, '西陵江防耗费甚巨，幸得商船税银支撑多年。'],
    zhanglu:       ['hanzhong',     '郡守',     1, 4, '汉中路旁设义舍米肉，过往流民吃饱便不滋事。'],
    kebineng:      ['yuyang',       '部帅',     4, 6, '塞外寒早羊马瘦，开边互市换些布帛铁锅最实惠。'],

    // ── L2 蜀汉偏将与名将（19） ──
    wangping:      ['hanzhong',     '边将',     5, 7, '阳平关下连夜筑营，山高谷深，粮车全靠人力推。'],
    liaohua:       ['qishan',       '守将',     4, 8, '从荆州打到陇右，老卒腿脚慢了，军纪却不敢松。'],
    zhangyi_bo:    ['chengdu',      '边将',     5, 8, '连年出师汉中，成都米价渐涨，朝堂该早做打算。'],
    huoyi:         ['chengdu',      '边将',     7, 9, '蜀中变故已定，只要南中百姓安堵，兵戈便休。'],
    liufeng:       ['xiangyang_v',  '守将',     4, 4, '上庸山多田少，守城将士半数粮米都要自汉中运。'],
    mengda:        ['xiangyang_v',  '守将',     4, 6, '新城夹在两境之间，朝廷催粮急，百姓早已疲惫。'],
    huangquan:     ['chengdu',      '幕僚',     4, 5, '蜀道崎岖不便水战，贸然东进，折损的是自家子弟。'],
    liyan:         ['baidi_v',      '郡守',     4, 6, '江州城池连年加高，秋霖误了漕运，罪责不敢推。'],
    wuyi:          ['hanzhong',     '边将',     4, 6, '汉中囤粮需防潮湿，每仓都要轮番翻晒核查。'],
    wuban:         ['qishan',       '守将',     5, 6, '前锋营靴底磨穿了三双，还好后方布鞋刚送到。'],
    chen_dao:      ['baidi_v',      '守将',     3, 5, '白毦营驻守峡口，不扰江边渔户，夜巡从不缺岗。'],
    gaoxiang:      ['qishan',       '守将',     5, 6, '陇右风寒草枯，战马饲料减半，先紧着伤卒吃粥。'],
    jufu:          ['hanzhong',     '守将',     5, 7, '巴郡老乡跟着出来多年，打完仗只想早日回家秋收。'],
    fuqian:        ['hanzhong',     '守卒',     7, 8, '阳安关石墙虽旧，只要守卒一口气在，决不退步。'],
    zhugezhan:     ['chengdu',      '守将',     8, 8, '绵竹仓促成军，城外百姓避入城中，须护他们周全。'],
    madai:         ['qishan',       '边将',     4, 6, '关陇旧部熟悉山径，巡哨探路总能少走几里冤枉路。'],
    guanping:      ['jingzhou',     '守将',     4, 4, '荆襄水运繁忙，每船米粮都得过秤记档，免得短缺。'],
    zhangbao_shu:  ['chengdu',      '守卒',     5, 5, '父辈征战半生，如今在成都操练乡勇，只望蜀土太平。'],
    zhaotong:      ['chengdu',      '守卒',     6, 6, '宿卫宫城不敢懈怠，父帅当年治军，素以清谨为先。'],

    // ── L2 曹魏偏将与名将（22） ──
    yujin:         ['xuchang',      '守将',     1, 4, '军法如山不可废，临阵逃役或掠民者，按律严处。'],
    lejin:         ['xuzhou',       '守将',     1, 4, '先登营伤亡最重，战后抚恤银钱必须亲自发到户。'],
    xuhuang:       ['luoyang',      '边将',     1, 5, '洛阳粮道紧要，沿途斥候每五里一哨，不敢有失。'],
    caohong:       ['xuchang',      '守将',     1, 5, '下辩山路难行，牛马死了大半，粮饷全靠人背肩扛。'],
    caoxiu:        ['xuzhou',       '边将',     4, 5, '淮南雨水多，军械易生锈，隔旬就得擦油晾晒。'],
    caozhen:       ['changan',      '边将',     4, 6, '斜谷大雨冲断栈道，各营就地伐木修路，勿扰农忙。'],
    caozhang:      ['yuyang',       '边将',     4, 4, '北境骑战讲究快进快退，冬前须给牧户留足草料。'],
    wenpin:        ['jiangxia',     '守将',     3, 5, '江夏水岸年年崩塌，百姓忙着筑堤，也顺带护城。'],
    zangba:        ['xuzhou',       '边将',     1, 5, '青徐山地多流民，招抚入籍免两年租税，最稳人心。'],
    lidian:        ['xuzhou',       '守将',     1, 4, '与同僚有过节也不打紧，守住合肥城才对得起军民。'],
    wangshuang:    ['qishan',       '守卒',     6, 6, '陈仓城外雪深没膝，换岗哨兵都得烘热了手再握矛。'],
    haozhao:       ['qishan',       '守将',     6, 6, '陈仓城小粮紧，全城军民并力修补垛口，勉强撑住。'],
    chentai:       ['qishan',       '边将',     7, 7, '狄道围急，早日解围才能赶上陇西百姓抢收麦子。'],
    xuzhi:         ['qishan',       '守卒',     7, 7, '陇西坡陡马乏，轻装急行省下的粮袋分给前锋。'],
    wangji:        ['xuzhou',       '边将',     7, 8, '寿春水涝刚退，开仓平籴才能止住粮商哄抬米价。'],
    zhugedan:      ['xuzhou',       '边将',     7, 8, '淮南久驻十万众，每年漕运耗损，账簿上触目惊心。'],
    guanqiujian:   ['yecheng_v',    '边将',     7, 7, '辽东归附后北境渐安，只盼朝廷别再轻启淮南兵端。'],
    wenqin:        ['xuzhou',       '守将',     7, 8, '寿春城外稻田淹了半片，军中只得掺着豆糠熬粥。'],
    wenyang:       ['xuzhou',       '守卒',     7, 8, '年轻气盛单骑冲阵，回头想想，战损弟兄心里不好受。'],
    pangde:        ['hanzhong',     '边将',     4, 4, '汉水暴涨围住营盘，干粮全湿透了，只剩雨水能喝。'],
    dianwei:       ['wancheng_v',   '守卒',     1, 1, '宛城窄巷夜里黑，多点两盏油灯，免得惊扰了街坊。'],
    wangling:      ['xuzhou',       '郡守',     6, 7, '扬州二十年修水利开屯田，百姓终于不用背井离乡。'],

    // ── L2 东吴偏将与名将（15） ──
    sunquan:       ['jianye',       '郡守',     2, 7, '江东人口不及中原三分之一，用兵必须算清折损。'],
    handang:       ['chaisang_v',   '守将',     1, 4, '跟着父子三代走南闯北，这双老手还能替乡亲摇橹。'],
    zhoutai:       ['chaisang_v',   '守将',     2, 4, '宣城旧伤阴雨天就酸疼，好在江边渔市如今太平。'],
    jiangqin:      ['chaisang_v',   '守将',     2, 4, '水军俸禄够家用就成，何必穿锦衣惹百姓非议。'],
    lingtong:      ['chibi',        '守将',     3, 4, '濡须渡口浪急，操舟新卒多练三月，少翻一条船。'],
    xusheng:       ['jianye',       '守将',     3, 5, '广陵沿江扎草人立木城，少打一仗就少死一片人。'],
    dingfeng:      ['jianye',       '边将',     4, 9, '雪夜出营手里就带短兵，冻疮裂了口也得咬牙撑住。'],
    panzhang:      ['jingzhou',     '守将',     3, 5, '江陵城防吃紧，查验过往渡船别忘了给渔民留通道。'],
    zhuran:        ['jingzhou',     '边将',     4, 6, '江陵围了半年，城里井水见底，好在百姓没散心。'],
    quancong:      ['chaisang_v',   '郡守',     4, 6, '荒年粮贵，家中米仓全开给饥民，银钱散了能再挣。'],
    lvdai:         ['chaisang_v',   '边将',     3, 7, '交州路远湿热，九十岁仍不置私田，免得乡人指点。'],
    zhugeke:       ['jianye',       '治吏',     6, 7, '丹阳山民刚下山入籍，耕牛种子可得按期发放。'],
    sunhuan:       ['baidi_v',      '守将',     4, 4, '夷道城墙薄，借山势掘壕固守，不敢白耗士卒性命。'],
    chenwu:        ['jianye',       '守将',     2, 4, '庐江同乡跟着我出海操练，每封家书都托商船带回。'],
    dongxi:        ['chaisang_v',   '守将',     2, 4, '大风浪打歪了楼船，甲板上的弟兄一个也不许松绳。'],

    // ── L2 西晋与群雄/董袁偏将（14） ──
    yanghu:        ['xiangyang_v',  '边将',     8, 9, '襄阳屯田足十年之食，待吴境自乱，兵不血刃最好。'],
    wangjun:       ['chengdu',      '边将',     9, 9, '巴蜀伐木造楼船耗时七年，工匠民夫总算没白受苦。'],
    tangbin:       ['chengdu',      '守将',     9, 9, '顺江东下严禁掠夺，沿途州县才肯主动开城献图。'],
    gaoshun:       ['xuzhou',       '守将',     2, 2, '陷阵营不饮酒不受贿，操练越严，上阵折损越少。'],
    zhangxiu:      ['wancheng_v',   '郡守',     1, 2, '宛城连年过兵，商旅稀少，只盼早日归稳不再换旗。'],
    jiling:        ['chenliu_v',    '守将',     1, 2, '纪某奉袁公之命押粮。汜水道窄，须分作三队，马车才过得去。'],
    quyi:          ['yecheng_v',    '边将',     1, 1, '凉州老兵擅长结盾阵，界桥一仗赢了也折了百余人。'],
    zhangyan:      ['guangzong',    '部帅',     1, 2, '常山乡民躲进黑山避税，种些杂粮只求活过荒年。'],
    gaolan:        ['guandu',       '守卒',     2, 2, '官渡前线粮草紧张，主公疑心渐重，弟兄们都寒心。'],
    chunyuqiong:   ['guandu',       '守卒',     2, 2, '乌巢堆着全军冬粮，夜风一紧，巡营一刻不敢松。'],
    lijue:         ['changan',      '守将',     1, 1, '关中米价涨到一斛五十万钱，城里街坊早搬空了。'],
    guosi:         ['changan',      '守将',     1, 1, '长安城墙处处弹痕，军粮见底，营里都快闹哗变。'],
    huangzu:       ['jiangxia',     '郡守',     1, 3, '江夏水寨扼住江口，商船抽税全拿去修了战船。'],
    gongsunzan:    ['yuyang',       '边将',     0, 2, '易京挖了十重壕沟储谷，幽州打仗打得太久了。'],

    // ── L3 曹魏文官幕僚与治吏（16） ──
    caopi:         ['xuchang',      '治吏',     4, 5, '受禅改元易，让饱经兵乱的百姓喘口气却最难。'],
    xunyu:         ['xuchang',      '幕僚',     1, 4, '定都许县安抚流亡，租税有度才能留住耕农。'],
    jiaxu:         ['changan',      '幕僚',     1, 5, '关中百姓怕极了再起兵戈，能不打的仗尽量不打。'],
    chenqun:       ['xuchang',      '治吏',     2, 6, '修订律法先减苛刑，州郡判案若公允，乡间自少怨。'],
    liuye:         ['xuchang',      '幕僚',     2, 6, '淮南与益州两线用兵，国库转运实在吃不消。'],
    dongzhao:      ['xuchang',      '治吏',     1, 6, '迁都修宫耗尽民力，省下一座台阁能多济千户饥民。'],
    huaxin:        ['xuchang',      '治吏',     2, 6, '俸禄分给穷困故旧便好，官吏清简，地方税赋自然轻。'],
    wanglang:      ['chenliu_v',    '本土名士', 2, 6, '兴役过繁伤了农时，朝廷该多体恤田垄里的庄稼人。'],
    simafu:        ['luoyang',      '治吏',     5, 8, '政局虽变，仓廪律法不可乱，稳住州郡才保百姓。'],
    simashi:       ['luoyang',      '治吏',     7, 7, '淮南军情紧迫，先稳洛阳粮价，切莫惊动坊市。'],
    jiangji:       ['xuchang',      '治吏',     3, 7, '兴修淮南陂塘虽好，莫赶着春耕时强拉民夫。'],
    xinpi:         ['wuzhang',      '幕僚',     2, 6, '持节止战不为怯懦，稳守渭南省下多少中原壮丁。'],
    yangfu:        ['qishan',       '治吏',     4, 6, '宫室再华美也不如百姓仓满，臣宁愿犯颜直谏。'],
    liangxi:       ['yecheng_v',    '郡守',     2, 5, '并州连年兵荒，兴修牛耕屯田后才渐有炊烟。'],
    zhenghun:      ['chenliu_v',    '郡守',     2, 5, '筑好陂塘开好水渠，遇到旱年乡亲也不必四处逃荒。'],
    cangci:        ['changan',      '郡守',     5, 6, '敦煌抑豪强通商道，驼队进城交税，边民日子才稳。'],

    // ── L3 蜀汉文官幕僚与治吏（21） ──
    liushan:       ['chengdu',      '治吏',     5, 8, '朝政交给丞相和大司马打理，只盼蜀中别再起饥荒。'],
    fazheng:       ['hanzhong',     '幕僚',     4, 4, '定军山一战定局，战后赶紧开仓抚恤汉中受灾百姓。'],
    mizhu:         ['xuzhou',       '本土名士', 1, 4, '家财散尽助义军买粮，总比看着乡里遭掠强得多。'],
    sunqian:       ['chenliu_v',    '幕僚',     1, 4, '四方奔走修好结盟，多一分和气便少一分刀兵。'],
    donghe:        ['chengdu',      '治吏',     4, 4, '蜀中官署历来简朴，省下一匹锦缎也是省下民力。'],
    liuba:         ['chengdu',      '治吏',     4, 4, '铸直百钱平抑米价，府库总算不用靠强征铜铁了。'],
    feiyi:         ['hanzhong',     '治吏',     5, 7, '息兵养民并非怯懦，蜀土就这么大，经不起年年耗。'],
    jiangwan:      ['hanzhong',     '治吏',     5, 7, '汉中水路修通后，运粮民夫肩上的担子能轻一半。'],
    dongyun:       ['chengdu',      '治吏',     5, 7, '宫中省下一项无益开支，边塞守卒便多一层冬衣。'],
    yangyi:        ['wuzhang',      '幕僚',     5, 6, '木牛流马核对账册，一袋米也不敢遗落在山沟里。'],
    xujing:        ['chengdu',      '本土名士', 4, 5, '中原士人避乱入蜀，安顿好住处，才肯安心教书育人。'],
    yiji:          ['chengdu',      '治吏',     3, 4, '修订蜀科讲求明慎，百姓懂得法度便少了无谓冤狱。'],
    masu:          ['qishan',       '幕僚',     5, 6, '纸上谈兵终觉浅，山谷无水，扎营一步便铸大错。'],
    maliang:       ['jingzhou',     '幕僚',     3, 4, '南郡与江东相邻，守好盟约才能保住荆州水路商旅。'],
    xianglang:     ['chengdu',      '治吏',     4, 7, '乱世最易散失典籍，多校几卷书，也算替后人留火。'],
    xiangchong:    ['chengdu',      '守将',     5, 6, '宿卫营照规矩巡防，从不仗着军衔向街市摊贩赊账。'],
    chenzhen:      ['jingzhou',     '幕僚',     3, 6, '奉使江东重在守信，盟书落印，两边百姓才能安心耕。'],
    dengzhi:       ['baidi_v',      '幕僚',     5, 7, '粗衣蔬食二十载，江东使者都信咱蜀汉不贪虚名。'],
    zongyu:        ['baidi_v',      '边将',     6, 8, '白帝城外雾重江寒，老夫还能看守两年峡口水路。'],
    qinmi:         ['chengdu',      '本土名士', 4, 5, '绵竹水利靠前人经营，丰年多储粮，战时才能稳阵。'],
    xushu:         ['xinye',        '幕僚',     3, 3, '新野小城兵少粮寡，全赖百姓齐心才撑过那场围困。'],

    // ── L3 东吴与群雄/西晋文臣（17） ──
    zhanghong:     ['jianye',       '治吏',     2, 4, '秣陵依山带江，早早迁来修城，百姓才少受战火惊。'],
    lusu:          ['chaisang_v',   '幕僚',     3, 4, '江东与刘备结盟互保，省下西防军费好安心垦殖。'],
    kanze:         ['chaisang_v',   '本土名士', 3, 6, '抄书算历度寒夜，田赋算准一分，贫户就少被盘剥。'],
    yufan:         ['jianye',       '本土名士', 2, 5, '直谏虽逆耳，可若无人替百姓说话，赋役只会更重。'],
    luji_wu:       ['chaisang_v',   '治吏',     3, 4, '官署清贫无碍读书，观星历定节气，农家种稻更准。'],
    xuezong:       ['jianye',       '治吏',     4, 6, '南来北往避乱士民渐多，设学馆安顿才好教化乡里。'],
    huahe:         ['jianye',       '治吏',     8, 9, '朝廷若再大兴土木，江南老农连织布的桑叶都要枯。'],
    weizhao:       ['jianye',       '本土名士', 8, 9, '修史只求实录得失，功过自有后人评说，不敢添减。'],
    tianfeng:      ['guandu',       '幕僚',     1, 2, '连年征战冀州已疲，持重固守才能护住河北粮仓。'],
    jushou:        ['guandu',       '幕僚',     1, 2, '乌巢粮路最忌轻敌，兵多若乱了章法，反累乡亲。'],
    xuyou:         ['guandu',       '幕僚',     2, 2, '军需账目藏不住虚实，谁握紧粮仓谁就握住胜机。'],
    shenpei:       ['yecheng_v',    '治吏',     1, 2, '邺城军民同心固守，就算城破也不肯失了最后骨气。'],
    guotu:         ['yecheng_v',    '幕僚',     1, 2, '河朔连年分争，世家各保门户，苦的终究是佃农。'],
    chenlin:       ['yecheng_v',    '幕僚',     1, 4, '文辞再雄健，也不如一纸免除杂税的告示暖人心。'],
    wangcan:       ['xiangyang_v',  '本土名士', 3, 4, '登楼远望满目荒草，不知何时百姓才能安稳归乡。'],
    peixiu:        ['luoyang',      '治吏',     8, 9, '重绘舆图明晰山川道里，行军运粮才少绕远路。'],
    zhanghua:      ['luoyang',      '治吏',     9, 9, '天下久分之后终得平息，早日裁撤多余兵役最要紧。'],

    // ── L4 地方群像、名儒医匠与史家（30） ──
    liubiao:       ['xiangyang_v',  '郡守',     1, 3, '荆州立学堂息刀兵二十年，中原避乱者多来此落脚。'],
    liuzhang:      ['chengdu',      '郡守',     4, 4, '父子治蜀十余载，开城息兵只求成都免遭屠戮。'],
    liuyan:        ['chengdu',      '郡守',     1, 1, '巴蜀山险自成屏障，先安抚本土豪族才能站稳脚跟。'],
    taoqian:       ['xuzhou',       '郡守',     1, 1, '徐州兵灾过后田园荒芜，盼后来者善待这一方黎元。'],
    kongrong:      ['xuzhou',       '郡守',     1, 2, '北海屡遭围困，开仓赈饥之外，学堂弦歌不能断。'],
    mateng:        ['changan',      '部帅',     1, 4, '关西汉羌杂居，守信不欺才能一起抵御旱灾流离。'],
    hansui:        ['qishan',       '部帅',     1, 4, '陇西三十载风霜，山间部落要的只是活路与盐巴。'],
    yuanshu:       ['chenliu_v',    '郡守',     1, 2, '盟主催得紧，可诸营各报各的兵数。这一石粮，该拨给谁？'],
    liuyu:         ['yuyang',       '郡守',     0, 1, '幽州胡汉同居，修边市息兵戈，比筑高墙管用多了。'],
    gongsundu:     ['yuyang',       '郡守',     1, 2, '辽东海路渐通，收留了不少躲避中原战祸的流民。'],
    gongsunyuan:   ['yuyang',       '部帅',     6, 7, '襄平雨涝涨水，城里粮道断了，苦了受围的老小。'],
    shixie:        ['jiangxia',     '郡守',     2, 5, '岭南隔山远隔，保住四十载太平，流亡士人争相南来。'],
    zhangji_wei:   ['changan',      '治吏',     2, 5, '河西走廊恢复驿传，驼队商旅再也不用绕道戈壁。'],
    huangfusong:   ['guangzong',    '边将',     0, 1, '广宗久围，城里城外都是饿坏了的乡亲，心里沉重。'],
    zhujun:        ['luoyang',      '边将',     0, 1, '南阳打完仗，得赶紧疏散流民返乡，别耽误了秋播。'],
    luzhi:         ['zhuojun',      '本土名士', 0, 1, '广宗地势险峻，百姓迫于苛政才起事，须恩威并施。'],
    caiyong:       ['luoyang',      '本土名士', 1, 1, '太学石经幸得镌刻完备，兵火若起，这些书最难保。'],
    caiyan:        ['chenliu_v',    '本土名士', 1, 3, '离乱十二载归乡，故宅断壁残垣，先抢录旧籍四百篇。'],
    wangyun:       ['changan',      '治吏',     1, 1, '除暴易而善后难，关中残部躁动，百姓怕又要受难。'],
    simahui:       ['longzhong_v',  '本土名士', 3, 3, '山中听琴种瓜挺好，天下大势自有识时务之人去挑。'],
    pangdegong:    ['longzhong_v',  '本土名士', 3, 3, '耕于岘山脚下自给自足，比做官卷进是非安稳得多。'],
    huangchengyan: ['longzhong_v',  '本土名士', 3, 3, '隆中竹林清幽，冬日备好热茶，常有求贤人来叩门。'],
    guanning:      ['yuyang',       '本土名士', 1, 6, '避乱辽东三十七载，教书织布，不愿再见刀兵相向。'],
    huatuo:        ['chenliu_v',    '本土名士', 2, 3, '兵乱年岁伤病多，教乡亲练五禽戏，少病便少花钱。'],
    xushao:        ['chenliu_v',    '本土名士', 0, 1, '月旦品评不过一席闲谈，谁能安民济世还得看实事。'],
    chenshou:      ['chengdu',      '本土名士', 9, 9, '访遍三方旧档写完史书，只愿字字经得起后人查核。'],
    changqu:       ['chengdu',      '本土名士', 9, 9, '巴蜀风物与旧事散落乡间，趁老者犹在赶紧录成册。'],
    yanpu:         ['hanzhong',     '幕僚',     4, 4, '汉中仓廪封存完整，交接时不毁一粒米，免得饿坏人。'],
    lihui:         ['chengdu',      '边将',     4, 5, '南中路途遥远，打通驿道之后，军资耕牛才运得动。'],
    wangkang:      ['chengdu',      '郡守',     5, 5, '永昌百姓宁可闭城自守，也不愿卷进大姓争乱之中。'],

    // ── L4 边疆部帅与地方首领（12） ──
    budugen:       ['yuyang',       '部帅',     4, 6, '塞上冬草难寻，只要边关准许马匹换粮，部落就安分。'],
    tadun:         ['yuyang',       '部帅',     2, 2, '白狼山风大雪紧，牧民带着牛羊避往山谷熬过冬天。'],
    qiuliju:       ['yuyang',       '部帅',     0, 1, '幽州不抢咱的牲口，部落也不越界掠村，大家相安。'],
    huchuquan:     ['yecheng_v',    '部帅',     2, 4, '五部胡众杂居并州，照汉制耕田纳税，渐渐少了迁徙。'],
    midang:        ['qishan',       '部帅',     7, 7, '狄道山高路滑，收了盐布信物就撤回塞西放牧去了。'],
    gaoding:       ['chengdu',      '部帅',     5, 5, '山谷百姓早烦了打仗，只要不动族里田地便肯归附。'],
    zhubao:        ['chengdu',      '郡守',     5, 5, '牂柯远在万山之中，免去苛征杂役，郡邑才能复业。'],
    shamoke:       ['baidi_v',      '部帅',     4, 4, '五溪山路弯多雾厚，族人拿弓箭出来，只为守住旧盟。'],
    zulang:        ['jianye',       '部帅',     2, 2, '丹阳山里无盐缺铁，既许招抚编户，族人便不再闭寨。'],
    yanbaihu:      ['jianye',       '部帅',     2, 2, '吴郡宗族聚众自保，大势既定，只好退入余杭深山。'],
    bocai:         ['guangzong',    '部帅',     0, 0, '颍川旱荒税重，聚拢饥民讨口饭吃，没想闹出大战。'],
    guanhai:       ['xuzhou',       '部帅',     1, 1, '青州荒地遍野，借点口粮给饿晕的乡亲，并非存心害人。'],
  };

  var FACTION_COLORS = {
    shu: '#5A8F7B',
    wei: '#6E88A8',
    wu: '#B85A4A',
    jin: '#8E7AA8',
    qun: '#C8A252',
    yuan: '#C8A252',
    dong: '#9A6A4E',
    yellow: '#C8A252',
  };

  var ENTRIES = {};
  var BY_TOWN = {};
  Object.keys(RAW).forEach(function (id) {
    var r = RAW[id];
    var obj = {
      id: id,
      townId: r[0],
      roleLabel: r[1],
      minChapter: r[2],
      maxChapter: r[3],
      line: r[4],
    };
    ENTRIES[id] = obj;
    if (!BY_TOWN[obj.townId]) BY_TOWN[obj.townId] = [];
    BY_TOWN[obj.townId].push(id);
  });

  function resolveCatalogEntry(id) {
    if (TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function') {
      return TSG.RosterCatalog.getById(id);
    }
    return null;
  }

  TSG.TownRosterNPCs = {
    ENTRIES: ENTRIES,
    FACTION_COLORS: FACTION_COLORS,

    getById: function (id) {
      return ENTRIES[id] || null;
    },

    getTownRoster: function (townId) {
      var ids = BY_TOWN[townId] || [];
      return ids.map(function (id) {
        var spec = ENTRIES[id];
        var cat = resolveCatalogEntry(id);
        return Object.assign({}, spec, {
          name: cat ? cat.name : id,
          faction: cat ? cat.faction : 'qun',
          roleTier: cat ? cat.roleTier : 'L4',
          archetype: cat ? cat.archetype : 'arch_commoner',
          variantSeed: cat ? cat.variantSeed : 1,
          color: FACTION_COLORS[(cat && cat.faction) || 'qun'] || '#C8A252',
        });
      });
    },

    getActiveTownNPCs: function (townId, state, maxCount) {
      var limit = typeof maxCount === 'number' ? Math.max(0, maxCount) : 3;
      if (limit === 0) return [];
      var full = this.getTownRoster(townId);
      if (!full.length) return [];
      var chIdx = (state && typeof state.chapterIdx === 'number') ? state.chapterIdx : 0;
      // 严禁未来章节人物穿越提前出场剧透；同时排除已在队内武将避免分身
      var inPartySet = {};
      if (state) {
        (state.party || []).concat(state.reserves || []).forEach(function (g) {
          if (g && g.id) inPartySet[g.id] = true;
        });
      }
      full = full.filter(function (item) {
        if (!item) return false;
        if (typeof item.minChapter === 'number' && chIdx < item.minChapter) return false;
        if (inPartySet[item.id]) return false;
        if (TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(item.name, state)) return false;
        if (TSG.CampaignRoute && TSG.CampaignRoute.retired && TSG.CampaignRoute.retired(state, item.id)) return false;
        return true;
      });
      if (!full.length) return [];
      var owner = (state && state.townOwners && state.townOwners[townId]) || null;
      var seenMap = (state && state.rosterSeen) || {};
      var visitCount = (state && state.townVisitCounts && state.townVisitCounts[townId]) || 0;

      // Task 17.4 · 未见者优先（确保各城 201/201 均可相遇），再按章节窗口与占领势力排序
      var hasUnseen = full.some(function (item) { return !seenMap[item.id]; });
      var scored = full.map(function (item, idx) {
        var isSeen = !!seenMap[item.id];
        var inWindow = chIdx >= item.minChapter && chIdx <= item.maxChapter;
        var ownerMatch = owner && item.faction === owner;
        var dist = inWindow ? 0 : Math.min(Math.abs(chIdx - item.minChapter), Math.abs(chIdx - item.maxChapter));
        return {
          item: item,
          idx: idx,
          rank: (isSeen ? 1000 : 0) + (inWindow ? 0 : 100) + dist * 10 + (ownerMatch ? 0 : 3),
        };
      });
      scored.sort(function (a, b) {
        if (a.rank !== b.rank) return a.rank - b.rank;
        return a.idx - b.idx;
      });

      var pickPool = scored.map(function (s) { return s.item; });
      if (pickPool.length <= limit) return pickPool;
      if (hasUnseen) {
        return pickPool.slice(0, limit);
      }
      var offset = (chIdx + visitCount + (townId ? townId.length : 0)) % pickPool.length;
      var out = [];
      for (var i = 0; i < limit; i++) {
        out.push(pickPool[(offset + i) % pickPool.length]);
      }
      return out;
    },

    getCoverageStats: function () {
      var ids = Object.keys(ENTRIES);
      var byTown = {};
      var byTier = { L2: 0, L3: 0, L4: 0 };
      for (var i = 0; i < ids.length; i++) {
        var spec = ENTRIES[ids[i]];
        byTown[spec.townId] = (byTown[spec.townId] || 0) + 1;
        var cat = resolveCatalogEntry(spec.id);
        var tier = cat ? cat.roleTier : 'L4';
        byTier[tier] = (byTier[tier] || 0) + 1;
      }
      return {
        totalMounted: ids.length,
        townsCovered: Object.keys(byTown).length,
        byTown: byTown,
        byTier: byTier,
      };
    },
  };
})();
