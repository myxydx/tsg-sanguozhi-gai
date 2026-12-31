(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // TASK-28.2 · 「三国群星闪耀」24 组高密度群像对话库（声明式 IIFE）
  // 覆盖季汉(A) / 曹魏(B) / 江东(C) / 群雄(D) 四大阵营，每组 6 场共 24 组
  // 挂载于城池酒馆/军帐及章节节点，触发时自动解锁相关武将【将录】词条
  // ══════════════════════════════════════════════════════════════
  var DIALOGUES = [
    // ── A 组：季汉内部思想碰撞（6 组） ──
    {
      id: 'star_zhuge_fazheng',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '诸葛亮 ↔ 法正 · 治蜀刚柔',
      minChapter: 5,
      maxChapter: 6,
      townIds: ['chengdu', 'hanzhong'],
      forbidFlags: ['dead_zhuge_liang'],
      unlockIds: ['zhugeliang', 'fazheng'],
      beats: [
        { speaker: '法正', text: '孔明，蜀中久经宽政，法度松弛；如今严刑峻法，士族怨声颇多，何不稍缓？' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '秦人苦苛政，故高祖约法三章；刘璋暗弱，德政不举，今威之以法，法行则知恩。' },
        { speaker: '法正', text: '（大笑）你我行事一刚一柔，怪不得主公说有你治内、有我谋外，益州可安。' },
      ],
    },
    {
      id: 'star_zhuge_weiyan',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '诸葛亮 ↔ 魏延 · 子午谷之争',
      minChapter: 6,
      maxChapter: 7,
      townIds: ['hanzhong', 'qishan'],
      forbidFlags: ['dead_zhuge_liang'],
      unlockIds: ['zhugeliang', 'weiyan'],
      beats: [
        { speaker: '魏延', portraitId: 'weiyan', text: '丞相，只要给我五千精兵，由子午谷十日直抵长安，夏侯楙必弃城而走！' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '子午谷悬崖绝壁，若魏军在谷口设伏，五千精锐全军覆没，季汉如何承受？' },
        { speaker: '魏延', portraitId: 'weiyan', text: '稳扎稳打固然无失，可曹魏地广人众，拖下去耗死的是我们啊！' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '文长之勇，亮岂不知。只是国小民疲，一战不可轻掷，还请循祁山大道进兵。' },
      ],
    },
    {
      id: 'star_zhuge_liyan',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '诸葛亮 ↔ 李严 · 托孤双臣裂痕',
      minChapter: 7,
      maxChapter: 7,
      townIds: ['baidi_v', 'chengdu', 'hanzhong'],
      forbidFlags: ['dead_zhuge_liang'],
      unlockIds: ['zhugeliang', 'liyan'],
      beats: [
        { speaker: '李严', text: '孔明，前线连年征调运粮，巴蜀雨季路断，民夫逃亡甚众，大军不如暂退。' },
        { speaker: '诸葛亮', portraitId: 'zhugeliang', text: '正方，先帝白帝托孤，命你督办后方粮草。若粮道不继，前线数万将士何以为战？' },
        { speaker: '李严', text: '你只管北伐功名，却把催逼民夫的骂名都压在后方……这担子，严快扛不住了。' },
      ],
    },
    {
      id: 'star_zhaoyun_chendao',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '赵云 ↔ 陈到 · 白毦亲兵',
      minChapter: 4,
      maxChapter: 5,
      townIds: ['jiangxia', 'jingzhou', 'xiangyang_v'],
      forbidFlags: ['dead_zhao_yun'],
      unlockIds: ['zhaoyun', 'chen_dao'],
      beats: [
        { speaker: '陈到', text: '子龙，主公将中军白毦交予我等，每次恶战皆居阵眼，半步不可退。' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '叔至沉稳，有你守住中军旗号，我在前阵冲杀才无后顾之忧。' },
        { speaker: '陈到', text: '只是乱世漫长，不知我等还能护着这面汉旗走多远。' },
      ],
    },
    {
      id: 'star_pangtong_xushu',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '庞统 ↔ 徐庶 · 荆襄名士',
      minChapter: 3,
      maxChapter: 4,
      townIds: ['xinye', 'xiangyang_v', 'jingzhou'],
      forbidFlags: ['dead_pang_tong'],
      unlockIds: ['pangtong', 'xushu'],
      beats: [
        { speaker: '徐庶', text: '士元，我因老母在许都不得不北去，刘使君仁厚求贤，你与孔明务必相助。' },
        { speaker: '庞统', portraitId: 'pangtong', text: '元直放心。孔明长于治国安民，统长于奇谋决断，只是不知刘使君能否容得下兵行险招。' },
        { speaker: '徐庶', text: '乱世之中，能得明主已属不易，切莫因一时意气轻身犯险。' },
      ],
    },
    {
      id: 'star_jiangwei_zhangyi',
      group: 'shu',
      groupLabel: '季汉群星',
      title: '姜维 ↔ 张翼 / 廖化 · 北伐与民生之辩',
      minChapter: 7,
      maxChapter: 8,
      townIds: ['chengdu', 'hanzhong', 'qishan'],
      forbidFlags: ['dead_jiang_wei'],
      unlockIds: ['jiangwei', 'zhangyi_bo', 'liaohua'],
      beats: [
        { speaker: '廖化', text: '伯约，当年关公走麦城时我曾千里求援。如今老夫年逾七旬，蜀中再经不起大败了。' },
        { speaker: '张翼', text: '智不出敌而力少于寇，用之无厌，何以能存？百姓苦于转运久矣！' },
        { speaker: '姜维', portraitId: 'jiangwei', text: '二位老将军之言，维岂不知？可魏军日强，坐守成都亦是亡国，唯攻方可代守！' },
      ],
    },

    // ── B 组：曹魏五子与谋士群像（6 组） ──
    {
      id: 'star_caocao_guojia',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '曹操 ↔ 郭嘉 · 十胜十败',
      minChapter: 3,
      maxChapter: 3,
      townIds: ['chenliu_v', 'guandu', 'xuzhou'],
      forbidFlags: [],
      unlockIds: ['caocao', 'guojia'],
      beats: [
        { speaker: '曹操', portraitId: 'caocao', text: '奉孝，袁绍拥四州之众、十万精兵压境官渡，孤以弱敌强，众将皆有惧色。' },
        { speaker: '郭嘉', portraitId: 'guojia', text: '袁公繁礼多仪，谋而无断；明公用人唯才，决机如神。兵贵神速，不在多寡。' },
        { speaker: '曹操', portraitId: 'caocao', text: '哈哈，每至危局，唯有与奉孝对坐，方觉胸中豁然开朗！' },
      ],
    },
    {
      id: 'star_xunyu_xunyou',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '荀彧 ↔ 荀攸 · 王佐与谋主',
      minChapter: 3,
      maxChapter: 4,
      townIds: ['guandu', 'xuchang', 'xinye'],
      forbidFlags: [],
      unlockIds: ['xunyu', 'xunyou'],
      beats: [
        { speaker: '荀彧', text: '公达，你随明公征战四方，十二奇策无一落空，却从未见你对外人言及半句。' },
        { speaker: '荀攸', text: '谋士之责，在决胜于帷幄，不在沽名于市井。叔父镇守许都，方是定海神针。' },
        { speaker: '荀彧', text: '只愿他日海内平定，我荀氏叔侄能见一个休养生息的天下。' },
      ],
    },
    {
      id: 'star_zhangliao_yuejin_lidian',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '张辽 ↔ 乐进 / 李典 · 摒弃前嫌',
      minChapter: 4,
      maxChapter: 5,
      townIds: ['xuzhou', 'chaisang_v', 'jiangxia'],
      forbidFlags: [],
      unlockIds: ['zhangliao', 'lejin', 'lidian'],
      beats: [
        { speaker: '李典', text: '张文远，我与你素有旧怨，但今日孙权十万大军压境合肥，国事为重，绝不私斗。' },
        { speaker: '张辽', portraitId: 'zhangliao', text: '曼成深明大义！乐文谦守城，你我率八百死士出城逆击，先折孙权锐气！' },
        { speaker: '乐进', text: '放心去吧，只要我乐进还有一口气，合肥城门绝不会破！' },
      ],
    },
    {
      id: 'star_xuhuang_yujin',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '徐晃 ↔ 于禁 · 治军之异',
      minChapter: 5,
      maxChapter: 6,
      townIds: ['xiangyang_v', 'jingzhou', 'xinye'],
      forbidFlags: [],
      unlockIds: ['xuhuang', 'yujin'],
      beats: [
        { speaker: '于禁', text: '公明，你治军严整，魏王赞你有周亚夫之风；只是此番连日暴雨，军营低洼，我心甚忧。' },
        { speaker: '徐晃', text: '文则兄久历沙场，若觉地势不利，当速移高阜。关羽善乘水势，切不可大意。' },
        { speaker: '于禁', text: '军令命我驻守此地，擅移营盘恐遭物议……罢了，再观两日雨势。' },
      ],
    },
    {
      id: 'star_jiaxu_chengyu',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '贾诩 ↔ 程昱 · 乱世生存之道',
      minChapter: 3,
      maxChapter: 4,
      townIds: ['luoyang', 'xinye', 'chenliu_v'],
      forbidFlags: [],
      unlockIds: ['jiaxu', 'chengyu'],
      beats: [
        { speaker: '程昱', text: '文和，你闭门自守，不与朝中权贵往来，连子女婚嫁都不攀高门，何必如此？' },
        { speaker: '贾诩', text: '仲德兄，我本降臣，唯靠审时度势保全身家。功高震主之祸，乱世还见得少吗？' },
        { speaker: '程昱', text: '呵呵，天下谋士，论自保之术，无人能出你贾文和之右。' },
      ],
    },
    {
      id: 'star_simayi_guohuai',
      group: 'wei',
      groupLabel: '曹魏群星',
      title: '司马懿 ↔ 郭淮 · 深沟高垒',
      minChapter: 7,
      maxChapter: 7,
      townIds: ['qishan', 'wuzhang', 'changan'],
      forbidFlags: [],
      unlockIds: ['simayi', 'guohuai'],
      beats: [
        { speaker: '郭淮', portraitId: 'guohuai', text: '司马公，诸葛亮遣使送来巾帼妇人衣饰，众将皆愤恨请战，为何仍闭门不出？' },
        { speaker: '司马懿', portraitId: 'simayi', text: '伯济，他远道运粮，求的是速战；我军背靠关中，要的是久耗。他越急，我越稳。' },
        { speaker: '郭淮', portraitId: 'guohuai', text: '只是诸葛亮若分兵北原，断我陇道如何是好？' },
        { speaker: '司马懿', portraitId: 'simayi', text: '你率兵抢占北原高地即可。只要守住粮道，五丈原的秋风会替我们打赢这一仗。' },
      ],
    },

    // ── C 组：江东四都督与江表名士（6 组） ──
    {
      id: 'star_sunce_zhouyu',
      group: 'wu',
      groupLabel: '江东群星',
      title: '孙策 ↔ 周瑜 · 总角之好',
      minChapter: 2,
      maxChapter: 3,
      townIds: ['xuzhou', 'chenliu_v', 'xinye'],
      forbidFlags: [],
      unlockIds: ['sunce', 'zhouyu'],
      beats: [
        { speaker: '孙策', portraitId: 'sunce', text: '公瑾，当年你我舒城相交，升堂拜母，如今总算在江东打下一片立足之地。' },
        { speaker: '周瑜', portraitId: 'zhouyu', text: '伯符锋芒太盛，江东大族尚未尽服，出行切不可轻骑独往，须防暗箭。' },
        { speaker: '孙策', portraitId: 'sunce', text: '哈哈，有公瑾为我守住大局，天下虽大，何处不可去得？' },
      ],
    },
    {
      id: 'star_sunquan_zhangzhao',
      group: 'wu',
      groupLabel: '江东群星',
      title: '孙权 ↔ 张昭 · 内事与外事',
      minChapter: 4,
      maxChapter: 4,
      townIds: ['chaisang_v', 'jiangxia'],
      forbidFlags: [],
      unlockIds: ['sunquan', 'zhangzhao'],
      beats: [
        { speaker: '张昭', text: '将军，先兄临终嘱托「内事不决问张昭」，老臣力主迎降，实为保全江东百姓免遭涂炭。' },
        { speaker: '孙权', text: '子布公之忠，权岂不知？只是曹操挟天子南下，投降之后，江东士民真能安稳吗？' },
        { speaker: '张昭', text: '将军既已决意主战，老臣虽年迈，亦当竭力稳住后方赋税粮草。' },
      ],
    },
    {
      id: 'star_lusu_lumeng',
      group: 'wu',
      groupLabel: '江东群星',
      title: '鲁肃 ↔ 吕蒙 · 士别三日',
      minChapter: 5,
      maxChapter: 5,
      townIds: ['jingzhou', 'chaisang_v', 'xiangyang_v'],
      forbidFlags: [],
      unlockIds: ['lusu', 'lumeng'],
      beats: [
        { speaker: '鲁肃', text: '子明，昔日我只道你唯有武略，今日议论荆州防务竟有五策应对，实令肃刮目相看！' },
        { speaker: '吕蒙', portraitId: 'lumeng', text: '士别三日，即更刮目相待。大兄如今接掌军务，关羽在西，岂能不日夜研读兵书？' },
        { speaker: '鲁肃', text: '联刘抗曹乃江东根本，然防人之心不可无，子明之策，肃记下了。' },
      ],
    },
    {
      id: 'star_lumeng_ganning',
      group: 'wu',
      groupLabel: '江东群星',
      title: '吕蒙 ↔ 甘宁 · 猛将相惜',
      minChapter: 4,
      maxChapter: 5,
      townIds: ['chaisang_v', 'jingzhou'],
      forbidFlags: [],
      unlockIds: ['lumeng', 'ganning'],
      beats: [
        { speaker: '甘宁', portraitId: 'ganning', text: '子明，主公说「孟德有张辽，孤有甘兴霸」，百骑劫魏营一战，总算没丢江东的脸！' },
        { speaker: '吕蒙', portraitId: 'lumeng', text: '兴霸勇猛无双，只是性情暴烈，莫再动辄杀害帐下小吏，免得主公难做。' },
        { speaker: '甘宁', portraitId: 'ganning', text: '哈哈，满营也就你吕子明敢当面数落我！看你面子，饶他一回。' },
      ],
    },
    {
      id: 'star_luxun_zhuran',
      group: 'wu',
      groupLabel: '江东群星',
      title: '陆逊 ↔ 朱然 · 江东新锐',
      minChapter: 6,
      maxChapter: 6,
      townIds: ['baidi_v', 'jingzhou', 'chaisang_v'],
      forbidFlags: [],
      unlockIds: ['luxun', 'zhuran'],
      beats: [
        { speaker: '朱然', text: '伯言，江东宿将皆轻你年少书生，连日请战而不许，军中颇有怨言。' },
        { speaker: '陆逊', portraitId: 'luxun', text: '义封，刘备亲率大军顺流东下，锐气正盛。此时出战，正中其下怀。' },
        { speaker: '朱然', text: '那要忍到何时？' },
        { speaker: '陆逊', portraitId: 'luxun', text: '忍到盛夏酷暑，忍到他弃舟入林、连营百里疲惫不堪之时，一举破之！' },
      ],
    },
    {
      id: 'star_lukang_yanghu',
      group: 'wu',
      groupLabel: '江东群星',
      title: '陆抗 ↔ 羊祜 · 千古知己',
      minChapter: 8,
      maxChapter: 9,
      townIds: ['chaisang_v', 'jianye', 'jingzhou'],
      forbidFlags: [],
      unlockIds: ['lukang', 'yanghu'],
      beats: [
        { speaker: '羊祜', text: '幼节，两军对垒荆襄，各为其主，然百姓耕作无辜，我军绝不掠民禾麦。' },
        { speaker: '陆抗', text: '叔子德量过人，抗虽居敌国，亦感佩不已。前日所赠药酒，抗已饮下，绝不疑毒。' },
        { speaker: '羊祜', text: '只叹我二人虽相知，却终须在江畔决一胜负。天下分久，总要归于一统。' },
      ],
    },

    // ── D 组：群雄浮沉与乱世寒士（6 组） ──
    {
      id: 'star_yuanshao_tianfeng_jushou',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '袁绍 ↔ 田丰 / 沮授 · 忠言逆耳',
      minChapter: 3,
      maxChapter: 3,
      townIds: ['guandu', 'guangzong', 'chenliu_v'],
      forbidFlags: [],
      unlockIds: ['yuanshao', 'tianfeng', 'jushou'],
      beats: [
        { speaker: '田丰', text: '明公，曹操善用兵，不可轻敌；我军据河北富庶之地，只需分兵骚扰、持久耗之，三年可平！' },
        { speaker: '沮授', text: '元皓所言极是。且应先定后方，切忌急躁南下与曹军决战于官渡。' },
        { speaker: '袁绍', portraitId: 'yuanshao', text: '尔等整日长他人志气！大军已发，田丰慢我军心，先下狱待凯旋再议！' },
      ],
    },
    {
      id: 'star_lvbu_chengong_gaoshun',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '吕布 ↔ 陈宫 / 高顺 · 末路裂痕',
      minChapter: 2,
      maxChapter: 2,
      townIds: ['xuzhou', 'luoyang', 'chenliu_v'],
      forbidFlags: [],
      unlockIds: ['lvbu', 'chengong', 'gaoshun'],
      beats: [
        { speaker: '高顺', text: '将军，您每每举措不肯详思，辄多失误；如今曹军围城，外援已绝，当依陈公台之策出城驻守。' },
        { speaker: '陈宫', text: '只要将军屯兵城外、我守城内，互为犄角，曹操粮尽必退！' },
        { speaker: '吕布', portraitId: 'lvbu', text: '妻妾皆言公台与高顺素来不和，我若出城，城池有失怎么办？还是守在城里稳妥！' },
      ],
    },
    {
      id: 'star_liubiao_kuaiyue',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '刘表 ↔ 蒯越 · 守成之困',
      minChapter: 3,
      maxChapter: 4,
      townIds: ['xiangyang_v', 'xinye', 'jingzhou'],
      forbidFlags: [],
      unlockIds: ['liubiao'], // 蒯越为剧情 NPC，没有图鉴条目。
      beats: [
        { speaker: '蒯越', text: '明公，如今曹操与袁绍相持官渡，正是挥师北袭许都的千载良机！' },
        { speaker: '刘表', text: '异度，荆州百姓安居十余载，学宫兴盛、衣冠南渡，何苦兴兵动众打破这份太平？' },
        { speaker: '蒯越', text: '（长叹）乱世之中，不能进取者，终难自保啊……' },
      ],
    },
    {
      id: 'star_zhanglu_yanpu',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '张鲁 ↔ 阎圃 · 五斗米道与弃城',
      minChapter: 5,
      maxChapter: 6,
      townIds: ['hanzhong', 'chengdu'],
      forbidFlags: [],
      unlockIds: ['zhanglu', 'yanpu'],
      beats: [
        { speaker: '张鲁', text: '曹操大军已过阳平关，诸将皆劝我焚毁府库粮仓，撤入巴中。' },
        { speaker: '阎圃', text: '不可！府库财宝乃国家之物，百姓所仰，切不可焚毁。不如封存待之，反可保全汉中士民。' },
        { speaker: '张鲁', text: '善。我本欲归顺朝廷，只盼汉中百姓免遭兵火。' },
      ],
    },
    {
      id: 'star_liuzhang_zhangren',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '刘璋 ↔ 张任 · 暗弱之主与死节之臣',
      minChapter: 5,
      maxChapter: 5,
      townIds: ['chengdu', 'baidi_v'],
      forbidFlags: [],
      unlockIds: ['liuzhang', 'zhangren'],
      beats: [
        { speaker: '张任', text: '主公，刘备久驻葭萌，收买人心，实乃卧榻之虎，不可再发粮草资敌！' },
        { speaker: '刘璋', text: '玄德与我同宗，当初请他入蜀本为拒张鲁。若轻易翻脸，岂不失信于天下？' },
        { speaker: '张任', text: '臣言尽于此。他日兵临城下，任唯有以一死报益州！' },
      ],
    },
    {
      id: 'star_zhonghui_dengai',
      group: 'qun',
      groupLabel: '群雄群星',
      title: '钟会 ↔ 邓艾 · 功高相忌',
      minChapter: 7,
      maxChapter: 8,
      townIds: ['chengdu', 'changan', 'xuchang'],
      forbidFlags: [],
      unlockIds: ['zhonghui', 'dengai'],
      beats: [
        { speaker: '钟会', portraitId: 'zhonghui', text: '邓士载，我率十万大军牵制姜维于剑阁，你偏师偷渡阴平竟擅自受降成都，眼里还有大将军吗？' },
        { speaker: '邓艾', portraitId: 'dengai', text: '兵贵神速，机不可失。若待公文往返，蜀军回援成都，灭蜀之功便付诸东流！' },
        { speaker: '钟会', portraitId: 'zhonghui', text: '（冷笑）好一个机不可失。待入主成都，看司马公信你还是信我。' },
      ],
    },
  ];

  TSG.ALLSTAR_DIALOGUES = DIALOGUES;

  function hasFlag(state, key) {
    return !!(state && state.storyState && state.storyState.flags && state.storyState.flags[key]);
  }

  TSG.AllstarDialogues = {
    getAll: function () {
      return DIALOGUES;
    },

    getById: function (id) {
      return DIALOGUES.find(function (d) { return d.id === id; }) || null;
    },

    getUnlockedList: function (state) {
      var seen = (state && state.seenAllstarDialogues) || {};
      return DIALOGUES.filter(function (d) { return !!seen[d.id]; });
    },

    canTrigger: function (state, dlg, ctx) {
      if (!state || !dlg) return { ok: false, reason: 'invalid_args' };
      var seen = state.seenAllstarDialogues || {};
      if (seen[dlg.id]) return { ok: false, reason: 'already_seen' };
      var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
      if (typeof dlg.minChapter === 'number' && ch < dlg.minChapter) return { ok: false, reason: 'chapter_too_early' };
      if (typeof dlg.maxChapter === 'number' && ch > dlg.maxChapter) return { ok: false, reason: 'chapter_too_late' };
      if (ctx && ctx.townId && Array.isArray(dlg.townIds) && dlg.townIds.length > 0) {
        if (dlg.townIds.indexOf(ctx.townId) < 0) return { ok: false, reason: 'town_mismatch' };
      }
      if (Array.isArray(dlg.forbidFlags)) {
        for (var i = 0; i < dlg.forbidFlags.length; i++) {
          if (hasFlag(state, dlg.forbidFlags[i])) return { ok: false, reason: 'forbidden_flag_' + dlg.forbidFlags[i] };
        }
      }
      if (dlg.beats.some(b=>TSG.isSpeakerDeceased?.(b.speaker,state))) return {ok:false, reason:'speaker_unavailable'};
      return { ok: true };
    },

    peekForTown: function (state, townId) {
      if (!state || !townId) return null;
      for (var i = 0; i < DIALOGUES.length; i++) {
        var dlg = DIALOGUES[i];
        var chk = this.canTrigger(state, dlg, { townId: townId });
        if (chk.ok) return dlg;
      }
      return null;
    },

    markSeen: function (state, dlgOrId) {
      if (!state || !dlgOrId) return;
      var dlg = typeof dlgOrId === 'string'
        ? DIALOGUES.find(function (d) { return d.id === dlgOrId; })
        : dlgOrId;
      if (!dlg) return;
      state.seenAllstarDialogues = state.seenAllstarDialogues || {};
      state.seenAllstarDialogues[dlg.id] = true;
      if (Array.isArray(dlg.unlockIds) && TSG.Roster && TSG.Roster.markSeen) {
        dlg.unlockIds.forEach(function (rid) { TSG.Roster.markSeen(state, rid); });
      }
    },

    triggerForTown: function (state, townId) {
      var dlg = this.peekForTown(state, townId);
      if (dlg) this.markSeen(state, dlg);
      return dlg;
    },
  };
})();
