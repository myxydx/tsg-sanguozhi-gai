(function () {
  window.TSG = window.TSG || {};

  // 140 x 100 宏大九州大陆（含咽喉关隘封锁、盘山古道、4座补给村庄、24处据点、20处秘宝）
  var MAP_W = 140;
  var MAP_H = 100;

  TSG.TOWNS = {
    // ===== 区域1：幽州河北新手区（y < 21） =====
    taoyuan: {
      id: 'taoyuan', name: '桃园村', x: 108, y: 10, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 100, freeInn: true, recLv: 1,
      desc: '桃林掩映的宁静新手村，宿屋免费休整。',
      rumor: '村东林子里藏着干粮箱，往西去涿郡北侧也能捡到铁枪。记得先在 [X] 菜单「装备换装」穿好 6 格军械，再点亮「军略技能树」！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    zhuojun: {
      id: 'zhuojun', name: '涿郡', x: 96, y: 11, type: 'city', defaultOwner: 'shu',
      tier: 1, tax: 180, recLv: 1,
      desc: '北地义军集结之地，城中隐有白马名将踪迹。',
      rumor: '听说常山有位白袍少年叫赵云，若在「城池内政」备足礼金寻访或许能请得他出山。往东南渔阳村还有补给，南面清风寨是通往广宗的唯一关口！',
      hiddenGeneral: 'zhaoyun', hiddenCost: 260,
      preDialog: [], postDialog: [], garrison: [],
    },
    yuyang: {
      id: 'yuyang', name: '渔阳村', x: 116, y: 15, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 90, freeInn: true, recLv: 1,
      desc: '燕山脚下的猎户村落，可免费歇脚补给。',
      rumor: '村南山脚下似乎埋着一匹良驹的马具，仔细找找或许会有收获！未攻破清风寨前，燕山南坡无路可绕。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },

    // ===== 区域2：冀州广宗（y = 22..34，被清风寨封锁） =====
    qingfeng: {
      id: 'qingfeng', name: '清风寨', x: 92, y: 21, type: 'gate', defaultOwner: 'yellow',
      tier: 1, tax: 160, recLv: 3, bonusGold: 240,
      desc: '燕山南下唯一关口，黄巾先锋盘踞于此。',
      storyJoin: { id: 'jianyon', lv: 3 },
      preDialog: [
        { speaker: '邓茂', text: '哟？瞧这三人穿得跟赶集似的，竟也敢摸到爷爷的清风寨来！怎么，想用草鞋砸死我？' },
        { speaker: '程远志', text: '少废话！大贤良师说过，凡阻拦「黄天」者皆是腐汉走狗！今儿个拿你们三颗人头去广宗邀功！' },
        { speaker: '张飞', text: '嘿嘿，大哥二哥，他们居然先动嘴皮子。待俺一嗓子吼碎这破木栅！' },
        { speaker: '关羽', text: '不可轻敌。对方人多且依寨列阵，若只顾蛮冲反易折损。大哥，请指示集火目标！' },
        { speaker: '刘备', text: '嗯……我们兵力不如对方，不能只靠「总攻」硬拼。先集中火力击破弱敌，若有人负伤就立刻用赤心计或丹药！' },
      ],
      postDialog: [
        { speaker: '简雍', text: '哎呀呀，差点被这群粗汉吓出冷汗！幸好玄德兄及时赶到，不然我这把老骨头都要交代在这寨子里了。' },
        { speaker: '张飞', text: '宪和先生？你怎么也在山贼窝里？莫不是被他们抓来算账的？' },
        { speaker: '简雍', text: '话别说得那么难听嘛。我查访黄巾军粮饷，无意间从程远志身上摸出这封「黄天密信」——你们看这印记，不是普通符纸。' },
        { speaker: '刘备', text: '这……信封上沾着一股冰冷的黑气，仿佛有什么东西在牵引着写信人的神智……' },
        { speaker: '简雍', text: '不错。广宗城的张角近来性情大变，连同族兄弟都说他每晚对着一块黑玉自言自语。玄德兄，我也随你们去走这一遭吧！' },
        { speaker: '系统', text: '燕山关口开启！谋士「简雍」加入队伍，并获赠军略点！' },
      ],
      garrison: [
        { id: 'chengyuanzhi', lv: 4 }, { id: 'dengmao', lv: 3 }, { id: 'shanzei', lv: 3 }, { id: 'shanzei', lv: 3 },
      ],
    },
    guangzong: {
      id: 'guangzong', name: '广宗', x: 76, y: 27, type: 'city', defaultOwner: 'yellow',
      tier: 1, tax: 220, recLv: 5, bonusGold: 340,
      desc: '张角妖术起事之地，藏有「黄天残卷」。',
      rumor: '广宗往南只有黄河上的「汜水关」与「官渡」两座渡口，皆有重兵把守！',
      preDialog: [
        { speaker: '张角', text: '贫道昔年采药济世、符水疗饥，原不过想替冀州饿殍讨一口活路。可督邮索贿、十常侍卖爵，这腐汉苍天何时垂怜过黎民？' },
        { speaker: '刘备', text: '张角，幽燕旱荒与苛政之苦，备亦亲历。然以符咒惑众、驱流民赴死，纵焚尽州郡，活下来的百姓难道就能得安宁？' },
        { speaker: '张角', text: '（袖袍骤鼓，暗紫雷光缠绕太平残卷）……中郎将卢植围广宗久攻不下，皆因天命已易！那夜山中黑玉授吾「黄天雷劫」，旧汉既亡，新天当立！' },
        { speaker: '简雍', text: '不好，他已把饥民怨气与龙玺黑雾祭炼成阵！此人兵力折半后必改结「八卦」固守，城关风燥利于火计，主公当先剪除张宝、张梁双翼！' },
        { speaker: '关羽', text: '救世若入魔道，慈悲亦成灾劫。玄德兄，云长请斩此妖氛，还广宗百姓一口清明之气。' },
      ],
      postDialog: [
        { speaker: '张角', text: '（符幡折断，咳血望天）……原来……雷火里那道低语，从不是替穷人鸣冤……它只贪食乱世白骨……刘玄德，谨防洛阳……那枚龙玺……' },
        { speaker: '简雍', text: '主公且看他掌中这半卷《太平要术》残页，朱砂批注间暗藏「三枚暗影龙玺」旧闻——嗜杀者得其力，亦先失其心。' },
        { speaker: '张飞', text: '呸！管它黄天白玺，拿穷苦乡亲当柴火烧的邪物件，俺老张见一块砸一块！' },
        { speaker: '刘备', text: '（默收残卷，久久望着满地降卒）……若张角初起时亦曾怀怜悯之心，他日我等执戟握权，又该如何自省，方不至误入歧途？' },
        { speaker: '关羽', text: '既知惶恐，便不会失心。先开仓安抚广宗流民、收拢降卒，再南渡黄河，破汜水与官渡之锁！' },
      ],
      garrison: [
        { id: 'zhangjiao', lv: 5 }, { id: 'zhangbao', lv: 5 }, { id: 'zhangliang', lv: 5 },
        { id: 'huangjin', lv: 4 },
      ],
    },

    // ===== 黄河两处唯一桥头关隘（y = 36） =====
    sishui: {
      id: 'sishui', name: '汜水关', x: 62, y: 36, type: 'gate', defaultOwner: 'dong',
      tier: 1, tax: 220, recLv: 6, bonusGold: 360,
      desc: '黄河西渡咽喉，华雄携西凉铁骑把守。',
      preDialog: [
        { speaker: '华雄', text: '关外诸侯皆是酒囊饭袋！刚斩了两名号称骁将的草包，怎的又来几个不知死活的绿袍汉子？' },
        { speaker: '简雍', text: '主公瞧他手中大刀——刃口竟萦绕着与广宗密信一模一样的黑紫雾气！董卓果然拿到了第一枚龙玺！' },
        { speaker: '华雄', text: '哦？倒有几分眼力。相国只分了我一丝「玺气」，我便觉得体内有使不完的蛮力！今日叫你们见识西凉猛将的威风！' },
        { speaker: '关羽', text: '邪气外借之勇，岂能长久。玄德兄，酒且斟下，某去便来！' },
      ],
      postDialog: [
        { speaker: '华雄', text: '可恶……这股黑气反噬得我经脉剧痛……竟还是敌不过你的青龙刀吗……' },
        { speaker: '张飞', text: '痛快！二哥那一刀真是绝了，连酒都没凉透呢！' },
        { speaker: '关羽', text: '莫要大意。华雄不过分得一丝残气便已如此凶悍——镇守虎牢关的吕布，只怕早已被龙玺推向了非人之境。' },
        { speaker: '刘备', text: '全军先过桥去陈留驿站休整、强化 6 格军械。下一战，才是真正的硬仗。' },
      ],
      garrison: [
        { id: 'huaxiong', lv: 7 }, { id: 'xiliang', lv: 6 }, { id: 'xiliang', lv: 6 },
        { id: 'huangjin', lv: 5 },
      ],
    },
    guandu: {
      id: 'guandu', name: '官渡', x: 88, y: 36, type: 'gate', defaultOwner: 'yuan',
      tier: 2, tax: 280, recLv: 13, bonusGold: 520,
      desc: '黄河东渡要塞，袁绍拥河北重兵把守。',
      preDialog: [
        { speaker: '袁绍', text: '孤承四世三公之基，虎视冀青幽并四州，带甲十余万、连营数十里！刘玄德织席贩履之徒，也敢来问津黄河津渡？' },
        { speaker: '颜良', text: '主公何须多费口舌！河北上将颜良在此，白马之前谁能接我一刀，尽管出列！' },
        { speaker: '简雍', text: '主公，曹孟德曾评袁本初「志大而智小，色厉而胆薄，兵多而政令不一」。其鱼鳞阵锐在初锋，然主将若疑、粮心必涣。' },
        { speaker: '关羽', text: '（丹凤眼微阖）颜良、文丑皆河北壮士，惜乎所托非人。玄德兄，某先取其先锋锐气，再破官渡中军！' },
        { speaker: '刘备', text: '昔日在邺城，本初兄亦曾虚席相迎；奈何天下事「非惟天时，抑亦人谋」。三军稳守阵脚，莫令河北骄骑冲乱队列！' },
      ],
      postDialog: [
        { speaker: '袁绍', text: '（旗杆折断，面色灰败）……冀州十万雄师，竟折于区区义旅之手……莫非乌巢旧厄，真要重演在官渡不成……' },
        { speaker: '刘备', text: '本初兄，兵多而骄、贤者不用，虽据四州亦难固守。此番放你北归，望你莫再驱河北父老充作私争筹码。' },
        { speaker: '关羽', text: '白马之威犹在，今观官渡败阵，益知「济大事必以人为本」非虚言也。' },
        { speaker: '简雍', text: '主公，南阳急报刚至——曹仁虎豹骑已压境新野！隆中茅庐那位高吟《梁父》的先生，怕是正静候我军去叩竹扉了！' },
      ],
      garrison: [
        { id: 'yuanshao', lv: 14 }, { id: 'yanliang', lv: 13 }, { id: 'wenchou', lv: 13 },
        { id: 'xiliang', lv: 12 },
      ],
    },

    // ===== 区域3：中原腹地（x = 46..124, y = 38..64） =====
    chenliu_v: {
      id: 'chenliu_v', name: '陈留驿站', x: 74, y: 46, type: 'village', defaultOwner: 'shu',
      tier: 2, tax: 140, freeInn: true, recLv: 7,
      desc: '中原官道上的义军驿站，提供免费休整与二阶商店。',
      rumor: '中原东边的徐州城藏有绝世战铠传闻，西边则是天险虎牢关——不破虎牢，休想踏入洛阳一步！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    xuzhou: {
      id: 'xuzhou', name: '徐州', x: 112, y: 46, type: 'city', defaultOwner: 'qun',
      tier: 2, tax: 290, recLv: 11, bonusGold: 480,
      desc: '东海重镇，张辽与陈宫据守观察天下大势。',
      rumor: '东海礁石旁藏着「赤兔铁甲」，而城北林中似乎还有一卷兵书《太平要术》的线索！',
      hiddenGeneral: 'taishici', hiddenCost: 340,
      preDialog: [
        { speaker: '陈宫', text: '玄德兄，我曾以为天下只有武力才能终结乱世，直到看见你一路不扰百姓、安置流民。' },
        { speaker: '张辽', text: '虽如此，我既受托守备徐州，便不会不战而降！玄德兄，请以真实本领说服我与公台！' },
        { speaker: '刘备', text: '好！刘备敬重文远将军与公台先生之义——全军列阵，堂堂正正一战！' },
        { speaker: '关羽', text: '张文远乃真丈夫，云长今日必全力以赴！' },
      ],
      postDialog: [
        { speaker: '张辽', text: '好一场酣畅淋漓的较量！玄德兄的仁义，非但存于口中，更见于三军法度！' },
        { speaker: '陈宫', text: '徐州东临沧海，粮仓丰足。愿交予玄德兄作为兴复汉室的东方根基。' },
        { speaker: '简雍', text: '（……东境既定，下一步便要留意中原许昌与南阳隆中的动向了。）' },
      ],
      garrison: [
        { id: 'zhangliao', lv: 12 }, { id: 'chengong', lv: 11 }, { id: 'jingbing', lv: 10 },
        { id: 'xiliang', lv: 10 },
      ],
    },
    longzhong_v: {
      id: 'longzhong_v', name: '隆中茅庐', x: 58, y: 54, type: 'village', defaultOwner: 'shu',
      tier: 2, tax: 120, freeInn: true, recLv: 12,
      desc: '苍松翠竹环绕的草庐，传闻卧龙曾居于此。',
      rumor: '竹林深处藏有「羽扇纶巾」与「青囊书」残卷！往东去新野解救百姓，卧龙自会现身。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    xinye: {
      id: 'xinye', name: '新野', x: 66, y: 57, type: 'city', defaultOwner: 'wei',
      tier: 2, tax: 280, recLv: 14, bonusGold: 520,
      desc: '卧龙隐居之邻，黑衣曹军突袭围城。',
      rumor: '隆中竹林的秘宝对军师大有裨益！往南逼近长江江夏渡口，东面赤壁北岸还藏着曹军「水寨暗道」迷宫。',
      storyJoin: { id: 'zhugeliang', lv: 14 },
      preDialog: [
        { speaker: '曹仁', text: '丞相有令，务必要在刘备接触卧龙之前封锁新野！此人谋略太深，绝不能放虎归山！' },
        { speaker: '刘备', text: '子孝将军，百姓何辜，要替你承受战火？让开城门吧！' },
        { speaker: '曹仁', text: '军令如山！休要多言，虎豹骑随我冲杀！' },
        { speaker: '张飞', text: '俺早就手痒了，今天定要把新野城门轰开！' },
      ],
      postDialog: [
        { speaker: '诸葛亮', text: '（轻摇羽扇，缓步出庐）久候了，刘使君。自桃园至新野，使君从未弃百姓于不顾——亮愿倾毕生所学，助使君逆天改命。' },
        { speaker: '刘备', text: '得先生相助，如鱼得水！只是暗影龙玺究竟因何而生？' },
        { speaker: '诸葛亮', text: '亮夜观星象，知三枚龙玺乃上古乱世执念所化。如今洛阳之玺已碎，余下两枚，一枚沉于西川成都，一枚已被司马氏暗中觊觎……' },
        { speaker: '系统', text: '绝世军师「诸葛亮」携天书残页正式加入队伍！' },
      ],
      garrison: [
        { id: 'caoren', lv: 15 }, { id: 'hubao', lv: 14 }, { id: 'xiliang', lv: 14 },
        { id: 'jingbing', lv: 13 },
      ],
    },
    xuchang: {
      id: 'xuchang', name: '许昌', x: 90, y: 52, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 440, recLv: 28, bonusGold: 1000,
      desc: '中原王都，司马昭集结晋军精锐死守。',
      rumor: '许昌城防深厚，建议将主力官职晋升至「车骑/大将军」并适当强化武器防具后再行决战！',
      hiddenGeneral: 'guojia', hiddenCost: 420,
      preDialog: [
        { speaker: '司马昭', text: '（指节轻叩魏晋禅代密诏，冷笑）刘玄德，五十载烽烟下来，天下人心早已倦了！史书说分久必合，合必归晋——你执着于汉祚虚名，徒苦百姓耳！' },
        { speaker: '姜维', text: '（长剑震鸣）司马昭！你口称止戈，却纵权臣弑君、借暗影龙玺钳制百官！伯约宁可冒「玩众黩旅」之讥，亦不许公义蒙尘！' },
        { speaker: '诸葛亮', text: '伯约莫为闲言动怒。法统从不在哪一家姓氏，而在公道与苍生。邓艾、钟会分守左右，须先拆双翼，防司马昭折半转「锋矢」反扑。' },
        { speaker: '司马昭', text: '好个伶牙俐齿的麒麟儿！既然尔等不识大势，今日就在许昌王都，以魏晋精锐送旧汉彻底归土！' },
        { speaker: '刘备', text: '（远望巍峨宫阙，声音沉稳）备自涿郡一碗糙米走到今日，所求早已不是「刘氏天下」。谁肯开仓济民、不踏苍生，方配坐这王都！全军攻城！' },
      ],
      postDialog: [
        { speaker: '司马昭', text: '（单膝撑地，苦笑）……不为刘氏天下，不为野心权柄……原来我算尽魏晋人心，独漏了你们这群肯替苍生扛刀的蠢人……' },
        { speaker: '旁白', text: '许昌王都宫门洞开，挟天子令诸侯的百年阴云散去。然东天建业方向骤起一道漆黑光柱，如垂天墨幕撕裂江雾。' },
        { speaker: '诸葛亮', text: '不好！司马炎携最后一枚龙玺残核遁入建业行宫，布下「三玺归晋」八卦大阵，欲以九州余烬强行铸就伪太平！' },
        { speaker: '关羽', text: '中原既平，许昌已复。大哥，再往前一步，便是桃园至今最后一程了。' },
        { speaker: '姜维', text: '旧史里的许昌与成都从无归路；这一回，请随维一鼓作气，直指建业！' },
      ],
      garrison: [
        { id: 'simazhao', lv: 29 }, { id: 'dengai', lv: 28 }, { id: 'zhonghui', lv: 28 },
        { id: 'jinbing', lv: 27 }, { id: 'jinbing', lv: 27 },
      ],
    },

    // ===== 峡谷唯一关隘：虎牢关（x = 44，封锁司隶与关中） =====
    hulao: {
      id: 'hulao', name: '虎牢关', x: 44, y: 46, type: 'gate', defaultOwner: 'dong',
      tier: 2, tax: 250, recLv: 8, bonusGold: 420,
      desc: '司隶东门天险，不破此关无法西进洛阳！',
      preDialog: [
        { speaker: '吕布', text: '（方天画戟顿地，石裂数寸）酸枣关东十余万诸侯日日置酒高会，无一人敢出汜水半步。赤兔嘶了一整夜，倒只等来你们这三个不知天高地厚的。' },
        { speaker: '刘备', text: '温侯骁勇，举世无双。可你回头望一眼——董卓纵兵焚掠、驱民西迁，你当真甘心替那块吞噬人心的暗影龙玺做利刃？' },
        { speaker: '吕布', text: '（眼神微暗，继而冷哂）弱者才抱紧仁义取暖！这乱世里唯有膂力作主，谁拳头硬，谁说的便是王法！邪玺借我手杀人？我倒嫌它不够痛快！' },
        { speaker: '张飞', text: '好个仗势欺人的恶贼！俺老张这丈八蛇矛，专敲你这等不恤百姓的铁头！' },
        { speaker: '关羽', text: '大哥、三弟切勿单骑冒进。此人折半必转「锋矢」狂攻，唯三人互为犄角、借虎牢山石之威，方能挫其无双连斩！' },
      ],
      postDialog: [
        { speaker: '吕布', text: '（勒住喷吐白沫的赤兔，喘息冷哼）……以三敌一犹能咬住我的画戟，勉强算你们够格让温侯记住名字。' },
        { speaker: '吕布', text: '想碎龙玺？往西去洛阳皇陵吧。义父昨夜癫狂大笑，抱定黑玉嘶喊「天命在我」……刘备，别死在火海里，改日我还得赢回来！' },
        { speaker: '简雍', text: '奇怪，西凉诸将多失本性，这吕奉先虽傲戾，眼神深处竟还留着几分清醒……只是主公，洛阳方向已被焦烟染红了！' },
        { speaker: '刘备', text: '（紧握剑柄，凝望西天火光）拳头硬能压一时，压不住千秋人心。全军整备，趁黑烟未尽，直扑旧都洛阳！' },
      ],
      garrison: [
        { id: 'lvbu', lv: 9 }, { id: 'xiliang', lv: 8 }, { id: 'xiliang', lv: 8 },
        { id: 'xiliang', lv: 8 },
      ],
    },

    // ===== 区域4：司隶洛阳与关中（x = 34..43） =====
    luoyang: {
      id: 'luoyang', name: '洛阳', x: 38, y: 46, type: 'city', defaultOwner: 'dong',
      tier: 2, tax: 320, recLv: 10, bonusGold: 480,
      desc: '东汉旧都，第一枚暗影龙玺沉睡于地宫。',
      rumor: '洛阳西侧废墟闪烁微光，王允遗落的「七星宝刀」正藏在那里！',
      hiddenGeneral: 'machao', hiddenCost: 360,
      preDialog: [
        { speaker: '董卓', text: '（脚踏焦黑宫砖，双目赤红如炭）二百年太学碑林烧作灰又怎样？宗庙沦为狐兔窝又怎样！握住这枚龙玺，四海九卿都要伏在咱脚下发抖！' },
        { speaker: '刘备', text: '董仲颖！昔日你镇守西凉亦曾捍卫边关，何以得志之后反将天下帝都化作炼狱，驱百万黎元赴西迁死路？' },
        { speaker: '吕布', text: '（横戟挡在焦烟之中，声冷如铁）别问了。义父早就听不见人话，唯有方天画戟认得是非。来吧，让我看看你们能毁得了这块石头否！' },
        { speaker: '关羽', text: '皇陵阴气已聚至顶点，华雄与吕布分列鹤翼护驾。若先毁密道祭坛，其势必衰；今城关燥烈，宜以烈火断其前锋！' },
        { speaker: '张飞', text: '俺呸！看这老贼连祖宗牌位都烧光了，今日不锤扁这肥胖魔头，俺老张愧对涿郡乡亲！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '第一枚暗影龙玺在剑锋下崩裂为万千清屑，如迟来的春雨掠过洛阳焦黑残垣与折断石灯。' },
        { speaker: '刘备', text: '（俯身扶起一尊倒塌石灯，掌心微颤）……宫阙焚毁可择木重营，可失散的衣冠与死去的百姓，再也唤不回来了。' },
        { speaker: '简雍', text: '史家说「济大事必以人为本」。主公既常怀愧意，便不会步董卓后尘。只是方才烟尘散尽时，一道黑影似乎逃向了东面徐州与南阳……' },
        { speaker: '关羽', text: '旧都既定，切莫沉溺悲愤。即刻救治流民、严申军纪——唯有如此，三军所向方得人心归附。' },
      ],
      garrison: [
        { id: 'dongzhuo', lv: 11 }, { id: 'lvbu', lv: 10 }, { id: 'huaxiong', lv: 10 },
        { id: 'xiliang', lv: 9 }, { id: 'xiliang', lv: 9 },
      ],
    },
    changan: {
      id: 'changan', name: '长安', x: 38, y: 27, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 390, recLv: 26, bonusGold: 900,
      desc: '西京古都，司马氏已改旗易帜囤积禁卫。',
      rumor: '关中北侧古道旁有龙脉秘匣，传闻藏有「龙鳞圣铠」与「孙子兵法」！下城后可东出函谷直取许昌。',
      preDialog: [
        { speaker: '邓艾', text: '蜀军竟真能突破五丈原……可惜晋军精锐尽出，长安高城绝非野战可比！' },
        { speaker: '钟会', text: '姜维，你本是凉州俊杰，何必陪着一个垂老的旧梦耗尽一生？降了我大晋，关中兵权分你一半！' },
        { speaker: '姜维', text: '（长剑斜指西京城楼，目光澄明）伯约幼读圣贤书，只知「受人之托，忠人之事」。丞相与陛下信我如手足，我岂会为一己富贵背弃初心！' },
        { speaker: '诸葛亮', text: '（轻叹一声，羽扇指向城墙暗门）邓士载善出奇兵，诸位须防其侧翼偷袭——伯约，今日西京便交给你领前锋！' },
      ],
      postDialog: [
        { speaker: '邓艾', text: '竟被姜维识破了我的迂回之计……果然是卧龙亲传。也罢，长安城，归还你们了。' },
        { speaker: '旁白', text: '汉家旌旗时隔数十年重登长安城头，白发老卒跪伏于朱雀大街失声痛哭。' },
        { speaker: '刘备', text: '（轻扶老卒起身，眼眶微热）先生，伯约……我们真的走回长安了。' },
        { speaker: '诸葛亮', text: '陛下，许昌尚有司马昭重兵盘踞。稍作休整，便去完成这最后两步吧！' },
      ],
      garrison: [
        { id: 'dengai', lv: 27 }, { id: 'zhonghui', lv: 26 }, { id: 'jinbing', lv: 25 },
        { id: 'jinbing', lv: 25 }, { id: 'hubao', lv: 25 },
      ],
    },

    // ===== 长江两处唯一桥头关隘（y = 66） =====
    jiangxia: {
      id: 'jiangxia', name: '江夏', x: 72, y: 66, type: 'gate', defaultOwner: 'wei',
      tier: 2, tax: 300, recLv: 16, bonusGold: 560,
      desc: '长江中游唯一水关，蔡瑁扼守渡口。',
      rumor: '听说赤壁水寨北岸（东侧江湾）藏着一处「赤壁水寨暗道」迷宫，若先破暗道可削弱水寨守军！',
      preDialog: [
        { speaker: '蔡瑁', text: '长江天险岂容旱鸭子跨越！水军放箭，把他们拦在北岸！' },
        { speaker: '诸葛亮', text: '蔡都督久习水战，却不知兵贵神速。主公，先夺江夏渡口，赤壁的东风便要到了！' },
        { speaker: '张飞', text: '管什么风不风，俺先踩平这群水鬼！' },
      ],
      postDialog: [
        { speaker: '诸葛亮', text: '江夏渡口已开！主公请看江面——东南风起，云雾聚散，便是赤壁火烧连环船之夜！' },
        { speaker: '关羽', text: '赤壁一战关乎天下三分。众将士，今夜务必随军师号令行事！' },
      ],
      garrison: [
        { id: 'caimao', lv: 17 }, { id: 'hubao', lv: 17 }, { id: 'shuijun', lv: 16 },
        { id: 'shuijun', lv: 16 }, { id: 'hubao', lv: 16 },
      ],
    },
    chibi: {
      id: 'chibi', name: '赤壁水寨', x: 94, y: 66, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 320, recLv: 17, bonusGold: 620,
      desc: '长江东段铁索连舟决战之地，烈火与巨浪交织。',
      hiddenGeneral: 'zhouyu', hiddenCost: 380,
      preDialog: [
        { speaker: '夏侯渊', text: '（指尖拂过铁索寒环，冷笑）北军虽舍鞍马而仗舟楫，却已铁索连舟稳如平地！诸葛亮，你还有甚奇策敢犯江心水寨？' },
        { speaker: '夏侯惇', text: '少跟他嚼舌根！曹公携十余万众南下，今日便教孙刘联军明白，螳臂当车是何下场！' },
        { speaker: '诸葛亮', text: '（羽扇轻指江雾）北军疾疫暗生而连船成锁，正犯兵家大忌。此战兼得江水地利，若已破北岸暗道松其铁锚，水计一发便可令八卦阵脚尽松！' },
        { speaker: '关羽', text: '火烈风猛，往船如箭——诚然快意。然夏侯兄弟皆曹魏股肱，阵稳心齐，切不可因一时顺风轻敌冒进。' },
        { speaker: '刘备', text: '（默望滔滔江面）……兵犹火也，不戢自焚。此战不为夸耀奇谋，唯愿早定乾坤、少伤北地士卒性命！全军登舟，进击！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '赤焰骤起，飞埃绝烂，铁索连环顷刻化作漫江星火。古今鼎峙之局，自此一夜而定。' },
        { speaker: '诸葛亮', text: '「折戟沉沙铁未消」——主公，曹军北退，然江东周公瑾亦非甘居人下之辈，荆益之局方才拉开帷幕。' },
        { speaker: '刘备', text: '（目送江水吞没余烬，声音低沉）周郎之才、北卒之骨，皆随这一炬化灰。我们既承此胜，更不能负了九州生灵。' },
        { speaker: '诸葛亮', text: '亮方才自残焰间窥见微芒——第二枚暗影龙玺，正深藏于西川成都地脉之下。是时候平定荆州、西图天府了！' },
      ],
      garrison: [
        { id: 'xiahouyuan', lv: 18 }, { id: 'xiahoudun', lv: 17 }, { id: 'shuijun', lv: 16 },
        { id: 'hubao', lv: 16 }, { id: 'shuijun', lv: 16 },
      ],
    },

    // ===== 区域5：荆楚与江东（y > 67, x > 33） =====
    jingzhou: {
      id: 'jingzhou', name: '荆州', x: 56, y: 78, type: 'city', defaultOwner: 'qun',
      tier: 2, tax: 320, recLv: 19, bonusGold: 640,
      desc: '九省通衢之地，老将黄忠镇守城垣。',
      rumor: '城西南的襄阳古道曾有名驹「的卢」出没！取下荆州后，便可沿白帝渡口西进巴蜀。',
      preDialog: [
        { speaker: '黄忠', text: '来将何人？老夫虽须发皆白，手中这柄大刀与宝弓，可还没打算退休呢！' },
        { speaker: '关羽', text: '久闻老将军忠勇冠绝荆楚。玄德兄素仰贤名，何苦替暗影潜伏之地死守？' },
        { speaker: '黄忠', text: '（抚须朗笑）呵呵，话虽如此，若未曾堂堂正正交手一场，汉升岂能随便降人？放马过来吧！' },
        { speaker: '刘备', text: '敬重老将军风骨！云长、翼德，今日须以礼相待，全力施为！' },
      ],
      postDialog: [
        { speaker: '黄忠', text: '痛快！老夫这把年纪，还能遇上如此仁义之师与痛快对手，真是三生有幸！' },
        { speaker: '诸葛亮', text: '荆州九郡既平，便是我军进取西川的根基。然而入蜀之前，臣要提醒诸位——益州地底沉睡的第二枚龙玺，远比洛阳那枚更为狡黠。' },
        { speaker: '刘备', text: '既如此，先赴西面「白帝渡口」补给兵甲，再踏蜀道！' },
      ],
      garrison: [
        { id: 'huangzhong', lv: 19 }, { id: 'jingbing', lv: 18 }, { id: 'shuijun', lv: 18 },
        { id: 'jingbing', lv: 18 },
      ],
    },
    baidi_v: {
      id: 'baidi_v', name: '白帝渡口', x: 38, y: 78, type: 'village', defaultOwner: 'shu',
      tier: 3, tax: 160, freeInn: true, recLv: 19,
      desc: '三峡入蜀前的最后补给渡口，宿屋免费休整。',
      rumor: '西进成都的山谷深埋着「丈八蛇矛」，北上汉中前则有一处「剑阁古栈道」迷宫，切记查探！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    jianye: {
      id: 'jianye', name: '建业·归晋行宫', x: 112, y: 78, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 480, recLv: 31, bonusGold: 1500,
      desc: '终章圣地！击碎司马炎「三玺归晋」大阵。',
      rumor: '建业城西南隐有「建业龙玺密殿」，若能先破阵眼杜预，最终决战必能省力不少！',
      hiddenGeneral: 'ganning', hiddenCost: 380,
      preDialog: [
        { speaker: '司马炎', text: '（玄冕垂旒，立于建业石头城前）太康元年，「千寻铁锁沉江底，一片降旛出石头」。刘玄德，你这白帝秋风里的旧梦，居然真走到了朕的面前。' },
        { speaker: '诸葛亮', text: '洛阳碎玺化仁风，成都封玺归山川。晋主，天地间只余你手中这一缕百年执念——以谎言黑雾铸成的八卦大阵，岂能算作太平？' },
        { speaker: '司马炎', text: '执念？不，九州厌乱百年，既无纯善能止干戈，便让朕以三玺刚柔之德强行合之！哪怕背负骂名，也要断尽兵燹！' },
        { speaker: '姜维', text: '若生民只剩顺从与麻木，那便不是诸葛丞相与先主追寻的黎明！建业密殿阵眼既动，今日便让正朔归于人心！' },
        { speaker: '关羽', text: '大哥，自涿郡桃园那一碗浊酒算起，风雨近百载。云长愿陪大哥，斩破这最后一道长夜！' },
        { speaker: '刘备', text: '（回望身后张飞、赵云、孔明与伯约，朗声微笑）从一村桃花到万家灯火——这一战不争姓氏，只护人间永不再灭的微光！全军，进攻！' },
      ],
      postDialog: [
        { speaker: '司马炎', text: '（玉玺滑落阶前，黑雾如退潮消散）……原来真正引动三玺共鸣的，从来不是权柄与杀伐……竟是众生走过长夜仍不熄灭的善意吗……' },
        { speaker: '旁白', text: '清风掠过长江浩渺江面，第三枚暗影龙玺化作温润圣印，沉入千古波涛，金陵王气再无肃杀之色。' },
        { speaker: '诸葛亮', text: '（羽扇轻垂，望向破晓东天）陛下……星象清朗如洗。乱世执念已歇，亮终于能安心重拟劝农疏与蒙学课本了。' },
        { speaker: '姜维', text: '丞相曾言五丈原星火不熄，便有人代汉家守望黎明。旧史太冷，而这一回——春天真的到了。' },
        { speaker: '刘备', text: '（缓步走下石阶，目光掠过每一张熟悉面孔）解甲归耕，开仓济民。这盛世从来不是我刘备一人之功，而是所有并肩走到天明之人的归宿。' },
        { speaker: '旁白', text: '太康元年春，涿郡桃树复开。自桃园一碗酒始，至建业万家灯终——一段本该悲壮落幕的三国长歌，于人间烟火里写就了新章。' },
      ],
      garrison: [
        { id: 'simayan', lv: 32 }, { id: 'duyu', lv: 31 }, { id: 'lukang', lv: 30 },
        { id: 'dengai', lv: 30 }, { id: 'jinbing', lv: 29 },
      ],
    },

    // ===== 区域6：巴蜀西川与秦岭北伐（x < 32） =====
    chengdu: {
      id: 'chengdu', name: '成都', x: 18, y: 78, type: 'city', defaultOwner: 'qun',
      tier: 3, tax: 380, recLv: 20, bonusGold: 720,
      desc: '益州天府之国，地底深埋第二枚暗影龙玺。',
      rumor: '巴蜀西南山坳埋着绝世神兵「丈八蛇矛」；北上汉中前记得查探「剑阁古栈道」迷宫！',
      hiddenGeneral: 'weiyan', hiddenCost: 380,
      preDialog: [
        { speaker: '张任', text: '（立于大城少城之前，神色如霜）老臣寒门出身，蒙益州厚遇，只知「终不复事二主」！刘使君虽有仁名，然军临城下，休怪张任以死相拒！' },
        { speaker: '刘备', text: '（默望两江七桥烟雨，语带愧色）备与刘季玉同为汉室宗亲，今日入川实非私图。成都地底第二枚龙玺已蚀穿锦水灵脉，若不镇之，天府危矣！' },
        { speaker: '诸葛亮', text: '《华阳国志》赞巴蜀「地称天府，原曰华阳」。然张任列「方圆」坚阵固守，宜以破甲兼城关火计徐图，切忌纵兵惊扰城内父老。' },
        { speaker: '张任', text: '若天命果在使君之仁，便先踏过益州烈士这一道关！全军死守，寸步不退！' },
        { speaker: '关羽', text: '此人忠节不贰，堪比古之烈士。三军记牢：胜负归于阵前，入城秋毫无犯！' },
      ],
      postDialog: [
        { speaker: '张任', text: '（拄枪单膝跪地，望见街巷安堵）……城破之日竟无一兵掠民，先开府库而还谷帛……也许，益州百姓真能得遇明主……' },
        { speaker: '旁白', text: '仁德佩剑镇入少城石台，第二枚暗影龙玺散去翻涌浊雾，化作温凉青光融入都江堰奔腾锦水。' },
        { speaker: '诸葛亮', text: '已依约尽取库中金银劳军而还谷帛于民，再明科法以节民力。入主蜀川非为偏安，乃为九州守住一处尚存礼义的灯火之地。' },
        { speaker: '刘备', text: '益州既定，接下来便是北上汉中定军山——莫教魏晋铁骑顺褒斜古道叩问巴蜀！' },
      ],
      garrison: [
        { id: 'zhangren', lv: 21 }, { id: 'jingbing', lv: 20 }, { id: 'xiliang', lv: 20 },
        { id: 'hubao', lv: 19 }, { id: 'jingbing', lv: 19 },
      ],
    },
    hanzhong: {
      id: 'hanzhong', name: '汉中', x: 18, y: 56, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 340, recLv: 22, bonusGold: 760,
      desc: '巴蜀北大门，魏将郭淮与张郃重兵把守。',
      rumor: '汉中南方的「剑阁古栈道」藏有魏军粮站；破关后北伐先锋将在祁山遭遇奇才姜维。',
      preDialog: [
        { speaker: '张郃', text: '（遥指褒斜栈道，目光沉静）汉中北接秦陇、南控巴蜀，乃益州咽喉！郭淮稳守高地，我结「方圆」待敌——蜀军想越定军山，难如登天！' },
        { speaker: '黄忠', text: '（横刀拉弓，豪气干云）鬓角添几根霜丝算个啥！今日定军山金鼓振天，老夫便要替主公踹开这扇北伐大门，叫张儁乂见识汉升手段！' },
        { speaker: '诸葛亮', text: '此地山地险峻，落石之计可增威两成；若先断「剑阁古栈道」魏军粮草，汉中之固不攻已裂三分。' },
        { speaker: '赵云', text: '汉升将军锐气冠绝三军，云愿领亲骑护住左右翼，防魏军巧变迂回。' },
        { speaker: '刘备', text: '（环视群峰云雾）汉中得失系兴汉全局。将士们，以此战告慰入川以来逝去的故友，鼓噪登峰！' },
      ],
      postDialog: [
        { speaker: '张郃', text: '（收兵急退，惊叹回望）……老将推锋必进，竟令我方圆铁壁亦生隙缝……郭淮，暂敛兵锋，退保祁山大营！' },
        { speaker: '黄忠', text: '（纵声大笑，抹去鬓汗）痛快！欢声动谷，一战扬威！主公，往后出祁山、收陇右，可就看年轻俊杰的本事喽！' },
        { speaker: '诸葛亮', text: '定军山既定，汉室威仪再振。只是前方祁山大营驻有一名天水青年——史家他日必赞其「忠勤时事，思虑精密」，万不可轻视。' },
        { speaker: '刘备', text: '（凝望北地关山）旧识虽渐凋零，然贤才代兴，此志不绝。全军整备，进军祁山，会一会那位麒麟儿！' },
      ],
      garrison: [
        { id: 'zhanghe', lv: 22 }, { id: 'guohuai', lv: 22 }, { id: 'hubao', lv: 21 },
        { id: 'hubao', lv: 21 },
      ],
    },
    qishan: {
      id: 'qishan', name: '祁山大营', x: 18, y: 40, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 340, recLv: 23, bonusGold: 800,
      desc: '北伐前沿重镇，青年奇才姜维驻守于此。',
      rumor: '北渡黄河后，五丈原西南侧隐有一座「五丈原星坛」迷宫，破阵可护持七星续命灯！',
      storyJoin: { id: 'jiangwei', lv: 23 },
      preDialog: [
        { speaker: '姜维', text: '（立于城楼风雪之中，眼神敏锐而孤傲）久闻卧龙智谋冠绝天下。可魏廷说你们蜀军贪恋战火、不恤凉州苍生——今日维便要亲眼看看，究竟谁才是乱世之源！' },
        { speaker: '诸葛亮', text: '（遥望城头少年，唇角微扬）好一个文武兼备的麒麟儿……主公，此子并非愚忠之辈，只是尚未看见司马氏篡改龙脉的真相。' },
        { speaker: '郭淮', text: '姜伯约，莫听妖言惑众！守住祁山营门，丞相必有重赏！' },
        { speaker: '刘备', text: '既如此，便以堂正阵势与他对话。若他真能看清人心所向，自会明白我们为何北伐！' },
      ],
      postDialog: [
        { speaker: '姜维', text: '（望着地上碎裂的魏军秘符，脸色剧变）这……军令封蜡之下竟藏着暗影符印！司马懿果然一直拿凉州子弟的性命，在喂养那股黑气！' },
        { speaker: '诸葛亮', text: '伯约，亮自出茅庐以来，一直担心后继无人。今日见你忠贞敏悟，如得平生知己。你可愿随亮走这一遭，护住九州的春天？' },
        { speaker: '姜维', text: '（郑重收剑，单膝跪地）……天水姜维，愿追随丞相与陛下，此生绝不负这份托付！' },
        { speaker: '系统', text: '麒麟儿「姜维」归附加入队伍！' },
      ],
      garrison: [
        { id: 'jiangwei', lv: 24 }, { id: 'guohuai', lv: 23 }, { id: 'hubao', lv: 22 },
        { id: 'hubao', lv: 22 },
      ],
    },
    wuzhang: {
      id: 'wuzhang', name: '五丈原', x: 24, y: 27, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 360, recLv: 25, bonusGold: 860,
      desc: '七星灯逆天改命之地，司马懿列阵阻截。',
      rumor: '五丈原西南的「五丈原星坛」藏有绝品神兵「麒麟宝剑」与「八卦鹤氅」！',
      preDialog: [
        { speaker: '司马懿', text: '（按剑望渭南秋风，眼神深如寒渊）孔明，你罚二十以上皆亲览，食不至数升。这赤星垂芒之夜，便是天命判词——与其耗尽残灯，何不退回剑阁？' },
        { speaker: '诸葛亮', text: '（咳血拭袖，仍静坐七星灯台前）仲达善料生死、精于隐忍，却终究不懂《后出师表》一句：「鞠躬尽力，死而后已。」成败利钝，岂能阻臣寸心？' },
        { speaker: '姜维', text: '（横剑护于帐门，声若金铁）渭滨耕者杂于民居，百姓安堵无私！有维与主公护灯，哪怕北原星坛黑风再烈，也别想吹灭这七盏明火！' },
        { speaker: '刘备', text: '（重重按住孔明微颤双肩）昔年白帝托孤的旧梦太冷了。秋风赤星、死诸葛走生仲达——那样凄绝的结局，备绝不许它再演于五丈原！' },
        { speaker: '关羽', text: '明知不可为而为之，非愚也，大义所迫耳。某虽残躯，今夜亦必替丞相护住汉家最后一线星光！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '秋风在帐外三寸悄然分流，赤芒散去，七盏星灯倏然照亮渭南百里山原，如不屈长虹直贯云霄。' },
        { speaker: '司马懿', text: '（勒马久立，望尽整肃蜀营，长叹）……「天下奇才也」！能料生却难料人心不死——孔明，这一局，终究是仲达输了。' },
        { speaker: '姜维', text: '（眼眶微热，单膝报捷）丞相！天亮了！司马氏全线退往长安，咱们……终于亲眼守到渭水黎明了！' },
        { speaker: '诸葛亮', text: '（深吸清晨寒气，唇角泛起释然淡笑）灯火未熄，志业未绝。陛下、伯约——整肃军容，随亮踏入久违的关中长安！' },
      ],
      garrison: [
        { id: 'simayi', lv: 26 }, { id: 'zhanghe', lv: 25 }, { id: 'xuchu', lv: 25 },
        { id: 'hubao', lv: 24 }, { id: 'jinbing', lv: 24 },
      ],
    },
  };

  // 野外宝箱与隐藏神兵（20处，覆盖全6格装备与六大区域）
  TSG.TREASURES = [
    // 区域1：幽州新手区（无需破关即可寻得）
    { id: 't_ty_gold', x: 112, y: 8, name: '桃园军资箱', gold: 220, itemId: 'chixindan', hidden: false },
    { id: 't_zj_blade', x: 99, y: 6, name: '北地兵器箱', gold: 0, itemId: 'tieqiang', hidden: false },
    { id: 't_yy_mount', x: 119, y: 16, name: '渔阳马具箱', gold: 120, itemId: 'zaohongma', hidden: false },
    // 区域2：冀州广宗
    { id: 't_gz_scroll', x: 70, y: 26, name: '黄巾秘宝', gold: 300, itemId: 'zhaoxiangling', hidden: false },
    { id: 't_gz_book', x: 84, y: 31, name: '黄巾残卷秘匣', gold: 180, itemId: 'taiping', hidden: true },
    // 区域3：中原腹地
    { id: 't_cl_shield', x: 78, y: 49, name: '陈留军械箱', gold: 200, itemId: 'tiedun', hidden: false },
    { id: 't_gd_gold', x: 94, y: 41, name: '官渡粮草箱', gold: 450, itemId: 'zhifudan', hidden: false },
    { id: 't_xz_chitu', x: 120, y: 47, name: '东海礁石秘宝', gold: 250, itemId: 'chitu_armor', hidden: true },
    { id: 't_xz_helm', x: 114, y: 41, name: '徐州古墓神冠', gold: 200, itemId: 'fengchikui', hidden: true },
    { id: 't_xy_yuyu', x: 54, y: 58, name: '隆中竹林秘匣', gold: 200, itemId: 'yuyushan', hidden: true },
    { id: 't_xy_qn', x: 62, y: 52, name: '华佗遗留青囊', gold: 150, itemId: 'qingnang', hidden: true },
    { id: 't_xc_shield', x: 98, y: 55, name: '许昌禁卫宝盾', gold: 400, itemId: 'xuantiedun', hidden: true },
    // 区域4：司隶洛阳与关中
    { id: 't_ly_qixing', x: 36, y: 52, name: '洛阳废墟微光', gold: 250, itemId: 'qixingbao', hidden: true },
    { id: 't_ca_longlin', x: 36, y: 24, name: '关中龙脉圣匣', gold: 400, itemId: 'longlindun', hidden: true },
    { id: 't_ca_sunzi', x: 40, y: 31, name: '函谷石壁圣书', gold: 300, itemId: 'sunzi', hidden: true },
    // 区域5：荆楚与江东
    { id: 't_cb_gold', x: 98, y: 74, name: '赤壁沉船宝藏', gold: 650, itemId: 'gangdao', hidden: false },
    { id: 't_jz_dilu', x: 52, y: 83, name: '襄阳古道名驹', gold: 200, itemId: 'dilu', hidden: true },
    { id: 't_jy_chitu', x: 118, y: 82, name: '江东神驹秘厩', gold: 300, itemId: 'chitu', hidden: true },
    // 区域6：巴蜀西川与北伐
    { id: 't_cd_shemao', x: 11, y: 82, name: '巴蜀古冢神兵', gold: 300, itemId: 'zhangbashemao', hidden: true },
    { id: 't_hz_bribe', x: 24, y: 58, name: '定军山密箱', gold: 500, itemId: 'zhaoxiangling', hidden: false },
  ];

  TSG.getTreasureAt = function (x, y) {
    for (var i = 0; i < TSG.TREASURES.length; i++) {
      var tr = TSG.TREASURES[i];
      if (tr.x === x && tr.y === y) return tr;
    }
    return null;
  };

  // P3-2 · 五区域"古舆图"分区表
  TSG.MAP_REGIONS = {
    north: { id: 'north', name: '北疆', label: '幽/冀' },
    central: { id: 'central', name: '中原', label: '司/豫/徐' },
    jingchu: { id: 'jingchu', name: '荆楚', label: '荆' },
    bashu: { id: 'bashu', name: '巴蜀', label: '益/汉中' },
    jiangdong: { id: 'jiangdong', name: '江东', label: '扬' },
  };

  TSG.getMapRegion = function (mx, my) {
    if (mx <= 33) return 'bashu';
    if (my <= 34 && mx >= 44) return 'north';
    if (my >= 66 && mx >= 34 && mx <= 86) return 'jingchu';
    if (my >= 66 && mx >= 87) return 'jiangdong';
    return 'central';
  };

  TSG.getTownFortTier = function (town) {
    if (!town) return 'city';
    return town.fortTier || (town.type === 'gate' ? 'pass' : (town.type || 'city'));
  };

  // 构建 140x100 自然地理 + 真正咽喉关隘阻断
  (function buildWorldMap() {
    var grid = [];
    for (var y = 0; y < MAP_H; y++) {
      var row = [];
      for (var x = 0; x < MAP_W; x++) {
        var ch = '.';
        // 外围群山边界
        if (x <= 2 || y <= 2 || x >= MAP_W - 3 || y >= MAP_H - 3) {
          ch = '^';
        }
        // P3-2 · 自然海岸线与边疆轮廓切割（不改变 140×100 坐标与 24 据点/20 秘宝/7 地宫位置）
        // 西部陇右/高原轮廓（最西地物 x=11）
        if (x <= 4 + Math.round(2.2 + 2.0 * Math.sin(y * 0.11))) {
          ch = '^';
        }
        // 北部燕山/阴山边疆轮廓
        if (x < 90 && y <= 6 + Math.round(2.0 * Math.sin(x * 0.09))) {
          ch = '^';
        }
        // 西北闲置荒角填充为连绵群山
        if (x <= 43 && y <= 18) {
          ch = '^';
        }
        // 幽州新手区北缘微起伏（避开 t_zj_blade(99,6) 与 t_ty_gold(112,8)）
        if (x >= 90 && y <= 3 + Math.round(Math.max(0, Math.sin(x * 0.17)))) {
          ch = '^';
        }
        // 南部岭南/南蛮群山（最南地物 y=84）
        if (y >= 89 + Math.round(2.5 * Math.sin(x * 0.09))) {
          ch = '^';
        }
        // 东海海域与渤海湾/杭州湾轮廓
        if (x >= 125 + Math.floor(Math.sin(y * 0.13) * 3)) {
          ch = '~';
        }
        if (y >= 19 && y <= 34 && x >= 117 + Math.floor(Math.sin(y * 0.2) * 2)) {
          ch = '~';
        }
        if (y >= 85 && x >= 119 + Math.floor(Math.sin(y * 0.2) * 2)) {
          ch = '~';
        }
        // 装饰性森林（确定性分布）
        if (ch === '.' && ((x * 7 + y * 13) % 17 === 0 || (x * 11 + y * 5) % 23 === 0)) {
          ch = 'T';
        }
        // ===== 天然大屏障（唯有指定敌军关隘可通过！） =====
        // 1. 燕山防线 (y=21..22)：仅在清风寨 (92,21..22) 留口，远离关口处微加山麓起伏
        if (x >= 3 && x <= 125 && (y === 21 || y === 22)) ch = '^';
        if (x >= 34 && x <= 116 && Math.abs(x - 92) >= 5 && y === 20 && ((x * 5) % 7 === 0 || Math.sin(x * 0.23) > 0.55)) {
          ch = '^';
        }
        // 太行支脉山脊（远离广宗(76,27)）
        if (x >= 49 && x <= 52 && y >= 24 && y <= 33 && (x + y) % 5 !== 0) ch = '^';
        // 2. 黄河天险 (y=35..37)：仅在汜水关 (62,35..37) 与 官渡 (88,35..37) 设桥
        if (x >= 3 && x <= 126 && (y === 35 || y === 36 || y === 37)) ch = '~';
        if (x >= 46 && x <= 116 && Math.abs(x - 62) >= 4 && Math.abs(x - 88) >= 4) {
          var yrBend = Math.round(Math.sin(x * 0.16));
          if (yrBend < 0 && y === 34) ch = '~';
          else if (yrBend > 0 && y === 38) ch = '~';
        }
        // 3. 长江天险 (y=65..67)：仅在江夏 (72,65..67) 与 赤壁水寨 (94,65..67) 设桥
        if (x >= 3 && x <= 126 && (y === 65 || y === 66 || y === 67)) ch = '~';
        if (x >= 36 && x <= 122 && Math.abs(x - 72) >= 4 && Math.abs(x - 94) >= 4) {
          var cjBend = Math.round(Math.sin(x * 0.14 + 1.1));
          if (cjBend < 0 && y === 64 && !(x >= 96 && x <= 100)) ch = '~';
          else if (cjBend > 0 && y === 68) ch = '~';
        }
        // 4. 函谷/虎牢峡谷 (x=44..45, y=3..64)：仅在虎牢关 (44..45,46) 留口
        if ((x === 44 || x === 45) && y >= 3 && y <= 64) ch = '^';
        if (y >= 19 && y <= 63 && Math.abs(y - 46) >= 4 && x === 46 && Math.sin(y * 0.25) > 0.35) {
          ch = '^';
        }
        if (y >= 34 && y <= 63 && Math.abs(y - 46) >= 4 && x === 43 && Math.sin(y * 0.21 + 0.8) > 0.45) {
          ch = '^';
        }
        // 5. 巴蜀天险 (x=32..33, y=3..97)：南侧仅在白帝-成都 (32..33,78) 留口，北侧仅在五丈原-长安 (32..33,27) 留口
        if ((x === 32 || x === 33) && y >= 3 && y <= 97) ch = '^';
        if (y >= 19 && y <= 88 && Math.abs(y - 78) >= 4 && Math.abs(y - 27) >= 4) {
          var bsFoothill = Math.round(Math.sin(y * 0.24));
          if (bsFoothill > 0 && x === 31) ch = '^';
          else if (bsFoothill < 0 && x === 34 && !(x === 34 && y >= 24 && y <= 32)) ch = '^';
        }
        // 巴蜀内部：大巴山横脊（留剑阁关道 x=17..19）与秦岭横脊（留汉中-祁山古道 x=17..19）
        if (x >= 4 && x <= 31 && (x < 17 || x > 19)) {
          if (y >= 65 && y <= 67) ch = '^';
          if (y >= 47 && y <= 49) ch = '^';
        }
        // 荆楚/江东水网湖泊（洞庭湖 / 鄱阳湖 / 太湖，避开城池、秘宝、地宫与主干道）
        if (x >= 61 && x <= 67 && y >= 82 && y <= 86 && ((x - 64) * (x - 64) / 9 + (y - 84) * (y - 84) / 4 <= 1.05)) {
          ch = '~';
        }
        if (x >= 84 && x <= 90 && y >= 81 && y <= 85 && ((x - 87) * (x - 87) / 9 + (y - 83) * (y - 83) / 4 <= 1.05)) {
          ch = '~';
        }
        if (x >= 103 && x <= 107 && y >= 71 && y <= 74 && ((x - 105) * (x - 105) / 4 + (y - 72.5) * (y - 72.5) / 2.25 <= 1.1)) {
          ch = '~';
        }

        row.push(ch);
      }
      grid.push(row);
    }

    function carvePath(ax, ay, bx, by) {
      var x = ax, y = ay;
      while (x !== bx) {
        if (grid[y][x] === '~') grid[y][x] = 'B';
        else grid[y][x] = '=';
        x += (bx > x ? 1 : -1);
      }
      while (y !== by) {
        if (grid[y][x] === '~') grid[y][x] = 'B';
        else grid[y][x] = '=';
        y += (by > y ? 1 : -1);
      }
      if (grid[by][bx] === '~') grid[by][bx] = 'B';
      else grid[by][bx] = '=';
    }

    function carveH(y, x1, x2, tile) {
      var a = Math.min(x1, x2), b = Math.max(x1, x2);
      for (var x = a; x <= b; x++) grid[y][x] = tile || (grid[y][x] === '~' ? 'B' : '=');
    }
    function carveV(x, y1, y2, tile) {
      var a = Math.min(y1, y2), b = Math.max(y1, y2);
      for (var y = a; y <= b; y++) grid[y][x] = tile || (grid[y][x] === '~' ? 'B' : '=');
    }

    // 区域1：幽州内部道路（绝不跨过 y=21）
    carvePath(108, 10, 96, 11);
    carvePath(108, 10, 116, 15);
    carvePath(96, 11, 92, 20);
    // 唯一燕山关口：清风寨 (92, 21)
    carveV(92, 20, 23, '=');

    // 区域2：冀州广宗（y=23..34）
    carvePath(92, 23, 76, 27);
    carvePath(76, 27, 62, 34);
    carvePath(76, 27, 88, 34);
    // 唯一黄河双桥：汜水关 (62,36) & 官渡 (88,36)
    carveV(62, 34, 38, 'B');
    carveV(88, 34, 38, 'B');

    // 区域3：中原腹地（x=46..124, y=38..64）
    carvePath(62, 38, 74, 46);
    carvePath(88, 38, 74, 46);
    carvePath(74, 46, 112, 46);
    carvePath(74, 46, 90, 52);
    carvePath(74, 46, 58, 54);
    carvePath(58, 54, 66, 57);
    carvePath(66, 57, 90, 52);
    carvePath(66, 57, 72, 64);
    carvePath(90, 52, 94, 64);
    carvePath(74, 46, 46, 46);
    // 唯一虎牢峡谷：虎牢关 (44, 46)
    carveH(46, 43, 46, '=');

    // 区域4：司隶洛阳 & 关中长安（x=34..43, y=23..64）
    carvePath(43, 46, 38, 46);
    carvePath(38, 46, 38, 27);
    // 蜀北五丈原→长安唯一出口（x=32..33, y=27）
    carveH(27, 24, 38, '=');

    // 唯一长江双桥：江夏 (72,66) & 赤壁 (94,66)
    carveV(72, 64, 68, 'B');
    carveV(94, 64, 68, 'B');

    // 区域5：荆楚与江东（y=68..96, x=34..124）
    carvePath(72, 68, 56, 78);
    carvePath(94, 68, 112, 78);
    carvePath(56, 78, 94, 68);
    carvePath(56, 78, 38, 78);
    // 唯一蜀道入川口：白帝渡口 (38,78) -> 成都 (18,78)
    carveH(78, 18, 38, '=');

    // 区域6：巴蜀西川与秦岭北伐（x=4..31）
    carvePath(18, 78, 18, 56);
    carvePath(18, 56, 18, 40);
    carvePath(18, 40, 24, 27);

    // 写回所有城池/关隘/村庄标志
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });

    // 确保所有宝箱在各自区域内可达，绝不凿穿任何屏障墙/大河！
    TSG.TREASURES.forEach(function (tr) {
      // 确定目标相连的本区域最近城镇
      var regionCheck = function (tx, ty, tw) {
        if (ty <= 20) return tw.y <= 20;
        if (ty <= 34 && tx >= 46) return tw.y >= 23 && tw.y <= 34 && tw.x >= 46;
        if (tx <= 31) return tw.x <= 31;
        if (tx >= 34 && tx <= 43 && ty <= 64) return tw.x >= 34 && tw.x <= 43 && tw.y <= 64;
        if (ty >= 68) return tw.y >= 68 && tw.x >= 34;
        return tw.y >= 38 && tw.y <= 64 && tw.x >= 46;
      };
      var best = null, bestD = 9999;
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        var tw = TSG.TOWNS[tid];
        if (!regionCheck(tr.x, tr.y, tw)) return;
        var d = Math.abs(tw.x - tr.x) + Math.abs(tw.y - tr.y);
        if (d < bestD) { bestD = d; best = tw; }
      });
      if (best) {
        var cx = tr.x, cy = tr.y;
        while (cx !== best.x) {
          var isMainWallX = (cy === 21 || cy === 22) || (cx === 44 || cx === 45) || (cx === 32 || cx === 33);
          if (grid[cy][cx] === '^' && !isMainWallX) grid[cy][cx] = '.';
          else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          cx += best.x > cx ? 1 : -1;
        }
        while (cy !== best.y) {
          var isMainWallY = (cy === 21 || cy === 22) || (cx === 44 || cx === 45) || (cx === 32 || cx === 33);
          if (grid[cy][cx] === '^' && !isMainWallY) grid[cy][cx] = '.';
          else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          cy += best.y > cy ? 1 : -1;
        }
      }
      if (grid[tr.y][tr.x] === '^' || grid[tr.y][tr.x] === '~' || grid[tr.y][tr.x] === 'T') grid[tr.y][tr.x] = '.';
    });

    // 为全部 24 座据点标注三级建筑轮廓字段 fortTier（保留原有数字 tier 供商店/宿屋使用）
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      if (!t.fortTier) {
        t.fortTier = t.type === 'village' ? 'village' : (t.type === 'gate' ? 'pass' : 'city');
      }
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });

    // 写入7座地下迷宫洞口标志并确保四周连通可达（不凿穿任何主山河防线）
    if (TSG.DUNGEONS) {
      var isMainWallTile = function (x, y) {
        return (y === 21 || y === 22) || (x === 44 || x === 45) || (x === 32 || x === 33);
      };
      var isWalkCh = function (ch) {
        return ch === '.' || ch === 'T' || ch === '=' || ch === 'B' || ch === 'C' || ch === 'G' || ch === 'V' || ch === 'D';
      };
      Object.keys(TSG.DUNGEONS).forEach(function (did) {
        var dg = TSG.DUNGEONS[did];
        grid[dg.worldY][dg.worldX] = 'D';
        var dx = dg.worldX, dy = dg.worldY;
        var hasNbr = isWalkCh(grid[dy - 1] && grid[dy - 1][dx]) ||
          isWalkCh(grid[dy + 1] && grid[dy + 1][dx]) ||
          isWalkCh(grid[dy][dx - 1]) ||
          isWalkCh(grid[dy][dx + 1]);
        var linked = dg.linkedTown && TSG.TOWNS[dg.linkedTown];
        if (!hasNbr || linked) {
          var target = linked || TSG.TOWNS.taoyuan;
          if (!target) return;
          var cx = dx, cy = dy;
          // 仅在必要时（无相邻可行格）或遇非主防线障碍时打通路径
          if (!hasNbr) {
            while (cx !== target.x) {
              cx += target.x > cx ? 1 : -1;
              if (grid[cy][cx] === '^' && !isMainWallTile(cx, cy)) grid[cy][cx] = '.';
              else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
            }
            while (cy !== target.y) {
              cy += target.y > cy ? 1 : -1;
              if (grid[cy][cx] === '^' && !isMainWallTile(cx, cy)) grid[cy][cx] = '.';
              else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
            }
          }
        }
      });
    }

    // 再次确保所有城池与地宫标志最优先
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });
    if (TSG.DUNGEONS) {
      Object.keys(TSG.DUNGEONS).forEach(function (did) {
        var dg = TSG.DUNGEONS[did];
        grid[dg.worldY][dg.worldX] = 'D';
      });
    }

    TSG.WORLD_MAP = grid.map(function (r) { return r.join(''); });
  })();

  TSG.MAP_WIDTH = TSG.WORLD_MAP[0].length;
  TSG.MAP_HEIGHT = TSG.WORLD_MAP.length;

  TSG.isWalkableTile = function (ch) {
    return ch === '.' || ch === 'T' || ch === '=' || ch === 'B' || ch === 'C' || ch === 'G' || ch === 'V' || ch === 'D';
  };

  TSG.getTile = function (x, y) {
    if (y < 0 || y >= TSG.MAP_HEIGHT || x < 0 || x >= TSG.MAP_WIDTH) return '^';
    return TSG.WORLD_MAP[y][x];
  };

  TSG.getTownAt = function (x, y) {
    var keys = Object.keys(TSG.TOWNS);
    for (var i = 0; i < keys.length; i++) {
      var t = TSG.TOWNS[keys[i]];
      if (t.x === x && t.y === y) return t;
    }
    return null;
  };

  TSG.ENCOUNTER_ZONES = {
    starter: {
      name: '桃园近郊',
      lvRange: [1, 2],
      pools: [
        ['shanzei', 'shanzei'],
        ['shanzei', 'huangjin'],
      ],
    },
    north: {
      name: '冀州原野',
      lvRange: [3, 6],
      pools: [
        ['huangjin', 'huangjin'],
        ['shanzei', 'huangjin', 'huangjin'],
        ['huangjin', 'xiliang'],
      ],
    },
    central: {
      name: '中原腹地',
      lvRange: [8, 14],
      pools: [
        ['xiliang', 'xiliang'],
        ['xiliang', 'jingbing', 'hubao'],
        ['jingbing', 'hubao'],
      ],
    },
    jingchu: {
      name: '荆楚水乡',
      lvRange: [15, 20],
      pools: [
        ['shuijun', 'shuijun', 'jingbing'],
        ['shuijun', 'hubao'],
        ['jingbing', 'shuijun', 'hubao'],
      ],
    },
    west: {
      name: '秦蜀险道',
      lvRange: [20, 26],
      pools: [
        ['xiliang', 'hubao', 'hubao'],
        ['hubao', 'jinbing'],
        ['jingbing', 'hubao', 'jinbing'],
      ],
    },
    jin: {
      name: '江淮晋境',
      lvRange: [25, 31],
      pools: [
        ['jinbing', 'jinbing', 'shuijun'],
        ['jinbing', 'hubao', 'jinbing'],
        ['jinbing', 'jinbing'],
      ],
    },
  };

  TSG.getZoneAt = function (x, y) {
    if (y <= 21) return TSG.ENCOUNTER_ZONES.starter;
    if (y <= 35 && x >= 45) return TSG.ENCOUNTER_ZONES.north;
    if (x <= 32) return TSG.ENCOUNTER_ZONES.west;
    if (y >= 67 && x >= 88) return TSG.ENCOUNTER_ZONES.jin;
    if (y >= 67) return TSG.ENCOUNTER_ZONES.jingchu;
    return TSG.ENCOUNTER_ZONES.central;
  };

  TSG.rollWildEncounter = function (x, y) {
    var zone = TSG.getZoneAt(x, y);
    var pool = zone.pools[Math.floor(Math.random() * zone.pools.length)];
    var minLv = zone.lvRange[0];
    var maxLv = zone.lvRange[1];
    return pool.map(function (gid) {
      var lv = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
      return TSG.createGeneral(gid, lv);
    });
  };
})();
