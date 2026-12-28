(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 14.1 · 正史群像名册目录（220+ 人，独立于战斗数值表）
  // 史料范围：仅收录《三国志》(SGZ)、裴注(PEIZHU)、《华阳国志》(HYGZ) 记载人物
  // 数值隔离：严禁修改 src/data/generals.js 战斗数值或存档结构
  // ══════════════════════════════════════════════════════════════

  var ARCHETYPE_KEYS = [
    'arch_general_heavy',
    'arch_general_light',
    'arch_general_old',
    'arch_strategist',
    'arch_civil_official',
    'arch_scribe',
    'arch_frontier',
    'arch_commoner',
  ];

  var ROLE_TIERS = ['L1', 'L2', 'L3', 'L4'];
  var HIST_SOURCES = ['SGZ', 'PEIZHU', 'HYGZ'];

  var ID_ALIAS_MAP = {
    chen_gong: 'chengong',
    liu_bei: 'liubei',
    guan_yu: 'guanyu',
    zhang_fei: 'zhangfei',
    zhao_yun: 'zhaoyun',
    cao_cao: 'caocao',
    zhuge_liang: 'zhugeliang',
  };

  function stableSeed(str) {
    var s = String(str || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) | 0);
    }
    return (h >>> 0) % 9973 + 1;
  }

  // L1 核心 60 将正史元数据补注（严格保留既有 ID/姓名/阵营/数值零改动）
  // [courtesy, histSource, chapterSpan, origin, bioShort, archetype]
  var L1_META = {
    liubei:       ['字玄德 · 昭烈帝',     'SGZ',    '第1-6章', '涿郡涿县',     '汉室宗亲，宽仁厚德，弘毅自守，于乱世立季汉基业。',           'arch_civil_official'],
    guanyu:       ['字云长 · 前将军',     'SGZ',    '第1-5章', '河东解县',     '以忠义勇烈闻于天下，镇守荆襄，威震华夏。',                 'arch_general_heavy'],
    zhangfei:     ['字翼德 · 车骑将军',   'SGZ',    '第1-5章', '涿郡涿县',     '雄壮威猛，据水断桥，与关羽并称万人之敌。',                 'arch_general_heavy'],
    zhaoyun:      ['字子龙 · 镇东将军',   'SGZ',    '第2-6章', '常山真定',     '沉毅忠勇，长坂抱幼主突围，治军严整始终如一。',               'arch_general_light'],
    zhugeliang:   ['字孔明 · 丞相',       'SGZ',    '第4-7章', '琅邪阳都',     '隆中定策三分天下，治蜀严明，鞠躬尽瘁至五丈原。',             'arch_strategist'],
    huangzhong:   ['字汉升 · 后将军',     'SGZ',    '第5-6章', '南阳人',       '老而益壮，定军山一战斩夏侯渊，勇冠三军。',                 'arch_general_old'],
    machao:       ['字孟起 · 骠骑将军',   'SGZ',    '第5-6章', '扶风茂陵',     '关西骁将，归蜀后威震西南，令羌氐敬服。',                   'arch_general_light'],
    jianyon:      ['字宪和 · 昭德将军',   'SGZ',    '第1-5章', '涿郡人',       '随刘备起于微末，优游讽议，促成成都和平开城。',               'arch_civil_official'],
    caocao:       ['字孟德 · 魏武帝',     'SGZ',    '第2-5章', '沛国谯县',     '奉天子、兴屯田、平定北方，文韬武略皆称绝世。',               'arch_general_heavy'],
    xiahoudun:    ['字元让 · 大将军',     'SGZ',    '第2-5章', '沛国谯县',     '性刚烈忠勤，虽居高位而俭约不营私产。',                     'arch_general_heavy'],
    xiahouyuan:   ['字妙才 · 征西将军',   'SGZ',    '第2-6章', '沛国谯县',     '善千里疾行，平定关陇凉州，后殁于定军山。',                 'arch_general_light'],
    caoren:       ['字子孝 · 大司马',     'SGZ',    '第2-6章', '沛国谯县',     '守樊城、拒江陵，奉法守节，曹魏宗室砥柱。',                 'arch_general_heavy'],
    zhangliao:    ['字文远 · 前将军',     'SGZ',    '第2-6章', '雁门马邑',     '治军严明，逍遥津八百步卒破十万众，威震江东。',               'arch_general_heavy'],
    xuchu:        ['字仲康 · 武卫将军',   'SGZ',    '第2-5章', '沛国谯县',     '勇力绝伦，慎密谨厚，长期宿卫曹操左右。',                   'arch_general_heavy'],
    guojia:       ['字奉孝 · 军师祭酒',   'SGZ',    '第2-4章', '颍川阳翟',     '明察人心，论十胜十败，筹划平河北与北征乌桓。',               'arch_strategist'],
    simayi:       ['字仲达 · 宣帝',       'SGZ',    '第6-8章', '河内温县',     '沉鸷善谋，拒蜀军于渭南，奠定西晋禅代之基。',               'arch_strategist'],
    sunjian:      ['字文台 · 破虏将军',   'SGZ',    '第1-2章', '吴郡富春',     '果烈刚毅，讨董卓先入洛阳，开创江东基业。',                 'arch_general_heavy'],
    sunce:        ['字伯符 · 讨逆将军',   'SGZ',    '第2-3章', '吴郡富春',     '年少英略，横扫江东六郡，奠定吴国立国规模。',               'arch_general_light'],
    zhouyu:       ['字公瑾 · 偏将军',     'SGZ',    '第3-5章', '庐江舒县',     '性度恢廓，精于音律，赤壁决战拒曹魏南下。',                 'arch_strategist'],
    ganning:      ['字兴霸 · 折冲将军',   'SGZ',    '第4-5章', '巴郡临江',     '少任侠好学，轻财敬士，夜袭曹营显奇勇。',                   'arch_general_light'],
    taishici:     ['字子义 · 建昌都尉',   'SGZ',    '第2-4章', '东莱黄县',     '笃烈信义，猿臂善射，守海昏以拒江北之兵。',                 'arch_general_light'],
    chengpu:      ['字德谋 · 荡寇将军',   'SGZ',    '第2-5章', '右北平土垠',   '历仕孙氏三世，老成持重，人皆呼曰程公。',                   'arch_general_old'],
    huanggai:     ['字公覆 · 偏将军',     'SGZ',    '第2-5章', '零陵泉陵',     '资性严毅，历事三主，赤壁率舰先登受创。',                   'arch_general_old'],
    zhangjiao:    ['大贤良师 · 太平道',   'PEIZHU', '第1章',   '巨鹿人',       '创立太平道，逢大饥疫以符水药饵救济流民。',                 'arch_strategist'],
    zhangbao:     ['地公将军 · 太平道',   'SGZ',    '第1章',   '巨鹿人',       '张角之弟，广宗覆没后率余部守下曲阳。',                     'arch_general_light'],
    zhangliang:   ['人公将军 · 太平道',   'SGZ',    '第1章',   '巨鹿人',       '张角之弟，广宗之战统率道众抵御官军。',                     'arch_general_heavy'],
    huaxiong:     ['都督 · 西凉将',       'SGZ',    '第2章',   '关西人',       '董卓部将，汜水阳人之役与孙坚交锋阵亡。',                   'arch_general_heavy'],
    lvbu:         ['字奉先 · 温侯',       'SGZ',    '第2-3章', '五原九原',     '弓马绝伦，辗转并凉与徐州，后于下邳败亡。',                 'arch_general_heavy'],
    dongzhuo:     ['字仲颖 · 相国',       'SGZ',    '第2章',   '陇西临洮',     '领兵入洛掌握朝权，迁都长安后为王允等所除。',               'arch_general_heavy'],
    yuanshao:     ['字本初 · 大将军',     'SGZ',    '第2-3章', '汝南汝阳',     '四世三公，兼并河北四州，官渡失利于曹操。',                 'arch_civil_official'],
    yanliang:     ['河北上将 · 袁军',     'SGZ',    '第3章',   '河北人',       '勇冠袁军，白马围刘延时阵殁于关羽之手。',                   'arch_general_heavy'],
    wenchou:      ['河北名将 · 袁军',     'SGZ',    '第3章',   '河北人',       '与颜良齐名，延津渡口遭伏击战死。',                         'arch_general_heavy'],
    weiyan:       ['字文长 · 前军师',     'SGZ',    '第5-7章', '义阳人',       '善养士卒，镇守汉中十余年，屡拒北来魏军。',                 'arch_general_heavy'],
    jiangwei:     ['字伯约 · 大将军',     'SGZ',    '第7-9章', '天水冀县',     '文武兼备，承诸葛亮遗志数度北伐陇右。',                     'arch_general_light'],
    zhangren:     ['益州从事 · 蜀中将',   'HYGZ',   '第5章',   '蜀郡人',       '忠勇守节，雒城阻击刘备大军，不屈而终。',                   'arch_general_heavy'],
    chengong:     ['字公台 · 谋主',       'SGZ',    '第2-3章', '东郡东武阳',   '刚直多谋，佐吕布周旋徐兖，兵败从容就义。',                 'arch_strategist'],
    zhanghe:      ['字儁乂 · 征西车骑',   'SGZ',    '第3-7章', '河间鄚县',     '用兵巧变，街亭破马谡，木门道中伏阵亡。',                   'arch_general_heavy'],
    dengai:       ['字士载 · 太尉',       'SGZ',    '第8-9章', '义阳棘阳',     '精农政水利，陇右屡抗姜维，渡阴平入成都。',                 'arch_general_heavy'],
    zhonghui:     ['字士季 · 司徒',       'SGZ',    '第8-9章', '颍川长社',     '博学善辨，督军入蜀定汉中，旋即生变遇难。',                 'arch_strategist'],
    simazhao:     ['字子上 · 晋文帝',     'SGZ',    '第8-9章', '河内温县',     '继司马师执掌魏政，遣钟会邓艾平定巴蜀。',                   'arch_civil_official'],
    simayan:      ['字安世 · 晋武帝',     'SGZ',    '第9-10章','河内温县',     '受魏禅建西晋，太康元年平吴一统九州。',                     'arch_civil_official'],
    duyu:         ['字元凯 · 镇南大将军', 'SGZ',    '第9-10章','京兆杜陵',     '博通经传，号称武库，统军南下终结吴晋分立。',               'arch_strategist'],
    lukang:       ['字幼节 · 大司马',     'SGZ',    '第9-10章','吴郡吴县',     '镇守西陵，与晋将羊祜推诚相交，江东栋梁。',                 'arch_general_light'],
    chengyuanzhi: ['黄巾渠帅 · 幽州',     'PEIZHU', '第1章',   '冀幽边境',     '响应太平道起事，于幽州一线与官军周旋。',                   'arch_general_light'],
    dengmao:      ['黄巾副将 · 幽州',     'PEIZHU', '第1章',   '冀幽边境',     '从程远志转战幽燕，聚拢失田饥民成阵。',                     'arch_general_light'],
    caimao:       ['字德珪 · 水军都督',   'PEIZHU', '第4章',   '襄阳人',       '荆州大族，辅刘表整顿水师，后随刘琮归魏。',                 'arch_civil_official'],
    guohuai:      ['字伯济 · 车骑将军',   'SGZ',    '第6-8章', '太原阳曲',     '镇守雍凉三十余年，抚定羌胡，曹魏西防柱石。',               'arch_general_heavy'],
    zhugejin:     ['字子瑜 · 大将军',     'SGZ',    '第4-6章', '琅邪阳都',     '弘雅厚重，公私分明，调停孙刘两邦旧好。',                   'arch_civil_official'],
    luxun:        ['字伯言 · 丞相',       'SGZ',    '第5-6章', '吴郡吴县',     '早年安抚山越，夷陵破蜀、石亭胜魏，出将入相。',               'arch_strategist'],
    lumeng:       ['字子明 · 南郡太守',   'SGZ',    '第4-5章', '汝南富陂',     '折节读书成良帅，奇袭荆州，使东吴疆域鼎盛。',               'arch_general_heavy'],
    xiahouba:     ['字仲权 · 车骑将军',   'SGZ',    '第7-9章', '沛国谯县',     '夏侯渊次子，高平陵后入蜀，助姜维经营陇右。',               'arch_general_light'],
    menghuo:      ['南中豪帅 · 御史中丞', 'HYGZ',   '第6章',   '建宁人',       '随雍闿起兵，受诸葛亮心服安抚后终世守信。',                 'arch_frontier'],
    tianyu:       ['字国让 · 护乌丸校尉', 'SGZ',    '第1-6章', '渔阳雍奴',     '初从刘备，后镇北疆破乌桓鲜卑，清节著称。',                 'arch_general_old'],
    wudang:       ['南中劲旅 · 王平统领', 'HYGZ',   '第6-8章', '南中诸郡',     '平南中后择山地精锐编练，善守险道，名闻两川。',               'arch_frontier'],
    qiangdi:      ['关陇部曲 · 姜维联络', 'SGZ',    '第7-9章', '雍凉诸郡',     '熟悉陇山险径之骑众，屡为北伐提供向导与策应。',               'arch_frontier'],
    shanyue:      ['丹阳山越 · 地方部族', 'SGZ',    '第3-6章', '丹阳会稽',     '居山险以避赋役之越人部曲，东吴屡次抚编。',                 'arch_frontier'],
    yongkai:      ['益州豪族 · 南中',     'HYGZ',   '第6章',   '益州郡',       '先主崩后据郡起兵，联结高定孟获与蜀相抗。',                 'arch_frontier'],
    pangtong:     ['字士元 · 军师中郎将', 'SGZ',    '第4-5章', '襄阳人',       '与诸葛亮齐名号凤雏，献策入蜀，殁于雒城。',                 'arch_strategist'],
    huangyueying: ['沔南才女 · 诸葛妻',   'PEIZHU', '第4-7章', '沔南人',       '黄承彦之女，传闻才智过人，精晓器械与家学。',               'arch_scribe'],
    tianchou:     ['字子泰 · 议郎',       'SGZ',    '第1-3章', '右北平无终',   '率宗族守徐无山，导曹军出卢龙塞，辞封守节。',               'arch_scribe'],
  };

  // L2（具名敌将与偏将）、L3（文官幕僚与治吏）、L4（地方群像与边疆首领）
  // Tuple: [id, name, courtesy, faction, roleTier, histSource, chapterSpan, origin, bioShort, archetype]
  var EXT_ROWS = [
    // ── Task 14.2 高权重正史名人（18 位新入册，tianyu/chengong 已在 L1） ──
    ['manchong',   '满宠',   '字伯宁 · 太尉',       'wei',  'L2', 'SGZ',    '第2-7章', '山阳昌邑',   '守汝南、筑合肥新城，刚毅明断，镇东线数十年。',         'arch_general_heavy'],
    ['mazhong',    '马忠',   '字德信 · 镇南大将军', 'shu',  'L2', 'HYGZ',   '第6-8章', '巴西阆中',   '继李恢张翼督庲降，宽猛相济，南中安堵。',             'arch_general_light'],
    ['zhangyi_ni', '张嶷',   '字伯岐 · 荡寇将军',   'shu',  'L2', 'HYGZ',   '第6-8章', '巴西郡',     '平定越嶲十余载，恩威兼施，后战死狄道。',             'arch_general_heavy'],
    ['luoxian',    '罗宪',   '字令则 · 巴东太守',   'shu',  'L2', 'HYGZ',   '第9-10章','襄阳人',     '蜀亡后孤守永安半年，拒吴军不屈，为后世称颂。',         'arch_general_heavy'],
    ['heqi',       '贺齐',   '字公苗 · 后将军',     'wu',   'L2', 'SGZ',    '第3-6章', '会稽山阴',   '擅平山地越族，军容严整甲仗精明，东吴名将。',           'arch_general_heavy'],
    ['zhuhuan',    '朱桓',   '字休穆 · 前将军',     'wu',   'L2', 'SGZ',    '第5-7章', '吴郡吴县',   '濡须破曹仁，石亭设伏挫曹休，性烈而爱士。',           'arch_general_heavy'],
    ['xunyou',     '荀攸',   '字公达 · 军师尚书令', 'wei',  'L3', 'SGZ',    '第2-5章', '颍川颍阴',   '深谋隐忍，前后献奇策十二，曹操倚为谋主。',           'arch_strategist'],
    ['zhongyao',   '钟繇',   '字元常 · 太傅',       'wei',  'L3', 'SGZ',    '第2-6章', '颍川长社',   '镇关中安抚西州，又精隶楷书艺，称楷书鼻祖。',           'arch_civil_official'],
    ['cuiyan',     '崔琰',   '字季珪 · 尚书',       'wei',  'L3', 'SGZ',    '第3-5章', '清河东武城', '声姿高畅，秉公甄选俊才，为北士清流领袖。',           'arch_civil_official'],
    ['duji',       '杜畿',   '字伯侯 · 尚书仆射',   'wei',  'L3', 'SGZ',    '第3-6章', '京兆杜陵',   '治河东十六年，劝农兴学，为天下第一良吏。',           'arch_civil_official'],
    ['chengyu',    '程昱',   '字仲德 · 卫尉',       'wei',  'L3', 'SGZ',    '第2-5章', '东郡东阿',   '刚毅有胆略，坚守鄄城三邑，屡决军国大疑。',           'arch_strategist'],
    ['qiaozhou',   '谯周',   '字允南 · 光禄大夫',   'shu',  'L3', 'HYGZ',   '第6-9章', '巴西西充国', '研习经史著《古史考》，陈寿师从其学。',               'arch_scribe'],
    ['lvkai',      '吕凯',   '字季平 · 云南太守',   'shu',  'L3', 'HYGZ',   '第6章',   '永昌不韦',   '闭境拒雍闿数岁，坚守蜀汉法度，忠贞不渝。',           'arch_civil_official'],
    ['zhangzhao',  '张昭',   '字子布 · 辅吴将军',   'wu',   'L3', 'SGZ',    '第3-6章', '彭城人',     '孙策托以后事，统理文武政务，刚正敢言。',             'arch_civil_official'],
    ['guyong',     '顾雍',   '字元叹 · 丞相',       'wu',   'L3', 'SGZ',    '第4-7章', '吴郡吴县',   '师从蔡邕，执政十九年宽简寡言，政绩斐然。',           'arch_civil_official'],
    ['buzhi',      '步骘',   '字子山 · 丞相',       'wu',   'L3', 'SGZ',    '第4-7章', '临淮淮阴',   '平定交州二十载，后镇西陵积二十年不懈。',             'arch_civil_official'],
    ['zhanglu',    '张鲁',   '字公祺 · 镇南将军',   'qun',  'L4', 'SGZ',    '第2-5章', '沛国丰县',   '据汉中近三十年，置义舍米肉，封库归曹魏。',           'arch_commoner'],
    ['kebineng',   '轲比能', '鲜卑大人 · 漠南',     'qun',  'L4', 'SGZ',    '第5-7章', '漠南草原',   '推举成鲜卑部帅，仿汉制教战阵，屡交北疆。',           'arch_frontier'],

    // ── L2 蜀汉偏将与名将（19 位） ──
    ['wangping',     '王平',   '字子均 · 镇北大将军', 'shu', 'L2', 'SGZ',    '第6-8章', '巴西宕渠',   '街亭独全其军，镇汉中破曹爽，忠勇沉稳。',             'arch_general_heavy'],
    ['liaohua',      '廖化',   '字元俭 · 右车骑将军', 'shu', 'L2', 'SGZ',    '第5-9章', '襄阳中卢',   '历经兴衰数十载，以果烈闻名，蜀末宿将。',             'arch_general_old'],
    ['zhangyi_bo',   '张翼',   '字伯恭 · 左车骑将军', 'shu', 'L2', 'SGZ',    '第6-9章', '犍为武阳',   '执法严明，曾谏连年用兵，临危仍赴成都。',             'arch_general_heavy'],
    ['huoyi',        '霍弋',   '字绍先 · 庲降都督',   'shu', 'L2', 'HYGZ',   '第8-10章','南郡枝江',   '霍峻之子，抚定南中六郡，蜀亡仍保全边民。',           'arch_general_heavy'],
    ['liufeng',      '刘封',   '副军将军 · 养子',     'shu', 'L2', 'SGZ',    '第5章',   '长沙罗县',   '勇力过人，随征入蜀取上庸，后以失援获罪。',           'arch_general_light'],
    ['mengda',       '孟达',   '字子度 · 宜都太守',   'wei', 'L2', 'SGZ',    '第5-7章', '扶风郿县',   '由蜀转魏据守新城，与诸葛亮通书后败亡。',             'arch_general_light'],
    ['huangquan',    '黄权',   '字公衡 · 车骑将军',   'shu', 'L2', 'HYGZ',   '第5-6章', '巴西阆中',   '初谏刘璋与刘备，夷陵北道受阻而不得还。',             'arch_strategist'],
    ['liyan',        '李严',   '字正方 · 骠骑将军',   'shu', 'L2', 'SGZ',    '第5-7章', '南阳人',     '与诸葛亮同受托孤，治江州筑城，后因运粮免官。',       'arch_civil_official'],
    ['wuyi',         '吴壹',   '字子远 · 车骑将军',   'shu', 'L2', 'HYGZ',   '第5-7章', '陈留人',     '历事刘焉刘璋刘备，镇守汉中，沉稳谨重。',             'arch_general_old'],
    ['wuban',        '吴班',   '字元雄 · 骠骑将军',   'shu', 'L2', 'SGZ',    '第6-7章', '陈留人',     '吴壹族弟，夷陵为前锋，卤城随诸葛亮破魏。',           'arch_general_light'],
    ['chen_dao',     '陈到',   '字叔至 · 征西将军',   'shu', 'L2', 'SGZ',    '第4-6章', '汝南人',     '统白毦精兵，名位亚于赵云，以忠勇著称。',             'arch_general_heavy'],
    ['gaoxiang',     '高翔',   '右将军 · 玄乡侯',     'shu', 'L2', 'SGZ',    '第6-7章', '荆州人',     '随丞相北伐，卤城与魏延吴班协同大破司马懿。',         'arch_general_light'],
    ['jufu',         '句扶',   '字孝兴 · 左将军',     'shu', 'L2', 'HYGZ',   '第6-8章', '巴西汉昌',   '忠勇宽厚，数有战功，名望仅亚于王平。',               'arch_general_heavy'],
    ['fuqian',       '傅佥',   '关中都督 · 傅肜子',   'shu', 'L2', 'HYGZ',   '第8-9章', '义阳人',     '守阳安关，城陷力战不屈，父子两世殉节。',             'arch_general_heavy'],
    ['zhugezhan',    '诸葛瞻', '字思远 · 卫将军',     'shu', 'L2', 'SGZ',    '第9章',   '琅邪阳都',   '诸葛亮之子，绵竹拒邓艾军，父子并殁阵前。',           'arch_general_light'],
    ['madai',        '马岱',   '平北将军 · 陈仓侯',   'shu', 'L2', 'SGZ',    '第5-7章', '扶风茂陵',   '马超从弟，随军征讨，后受命平定魏延之变。',           'arch_general_light'],
    ['guanping',     '关平',   '关羽长子 · 随军将',   'shu', 'L2', 'SGZ',    '第5章',   '河东解县',   '随关羽转战荆州，临沮遇伏与父同日殉难。',             'arch_general_light'],
    ['zhangbao_shu', '张苞',   '张飞长子 · 蜀汉世臣', 'shu', 'L2', 'SGZ',    '第6章',   '涿郡涿县',   '张飞长子，早夭未承爵，其子张遵殁于绵竹。',           'arch_general_light'],
    ['zhaotong',     '赵统',   '赵云长子 · 虎贲中郎', 'shu', 'L2', 'SGZ',    '第7章',   '常山真定',   '袭赵云永昌亭侯爵，宿卫成都以慎勤闻。',               'arch_general_light'],

    // ── L2 曹魏偏将与名将（22 位） ──
    ['yujin',        '于禁',   '字文则 · 左将军',     'wei', 'L2', 'SGZ',    '第2-5章', '泰山巨平',   '治军严整毅重，襄樊水涨失利，晚岁归魏。',             'arch_general_heavy'],
    ['lejin',        '乐进',   '字文谦 · 右将军',     'wei', 'L2', 'SGZ',    '第2-5章', '阳平卫国',   '胆烈善先登，屡建首功，镇合肥拒东吴。',               'arch_general_light'],
    ['xuhuang',      '徐晃',   '字公明 · 右将军',     'wei', 'L2', 'SGZ',    '第2-6章', '河东杨县',   '治军如周亚夫，长驱解樊城围，深得曹操嘉赏。',         'arch_general_heavy'],
    ['caohong',      '曹洪',   '字子廉 · 骠骑将军',   'wei', 'L2', 'SGZ',    '第2-6章', '沛国谯县',   '荥阳舍马救曹操，下辩拒张飞马超，功著宗亲。',         'arch_general_heavy'],
    ['caoxiu',       '曹休',   '字文烈 · 大司马',     'wei', 'L2', 'SGZ',    '第5-6章', '沛国谯县',   '号千里驹，督淮南兵马，石亭中陆逊计受挫。',           'arch_general_light'],
    ['caozhen',      '曹真',   '字子丹 · 大司马',     'wei', 'L2', 'SGZ',    '第5-7章', '沛国谯县',   '宽厚爱士，统筹西线防务，数次抵御北伐。',             'arch_general_heavy'],
    ['caozhang',     '曹彰',   '字子文 · 任城王',     'wei', 'L2', 'SGZ',    '第5章',   '沛国谯县',   '少喜骑射，破代郡乌桓，勇烈著称曹氏诸子。',           'arch_general_light'],
    ['wenpin',       '文聘',   '字仲业 · 后将军',     'wei', 'L2', 'SGZ',    '第4-6章', '南阳宛县',   '原荆州将，守江夏十数载，屡拒吴军北侵。',             'arch_general_heavy'],
    ['zangba',       '臧霸',   '字宣高 · 镇东将军',   'wei', 'L2', 'SGZ',    '第2-6章', '泰山华县',   '据泰山归曹操，安定青徐，为东境重镇。',               'arch_general_heavy'],
    ['lidian',       '李典',   '字曼成 · 破虏将军',   'wei', 'L2', 'SGZ',    '第2-5章', '山阳巨野',   '崇学好礼，合肥之役与张辽乐进抛嫌协同。',             'arch_general_light'],
    ['wangshuang',   '王双',   '字子全 · 魏先锋',     'wei', 'L2', 'SGZ',    '第7章',   '陇西狄道',   '守陈仓追击撤军蜀师，中伏阵亡于途中。',               'arch_general_heavy'],
    ['haozhao',      '郝昭',   '字伯道 · 杂号将军',   'wei', 'L2', 'PEIZHU', '第7章',   '太原人',     '守陈仓二十余日，拒诸葛亮攻城器械而不破。',           'arch_general_heavy'],
    ['chentai',      '陈泰',   '字玄伯 · 尚书右仆射', 'wei', 'L2', 'SGZ',    '第8章',   '颍川许昌',   '陈群之子，任雍州刺史屡解狄道、曲城之围。',           'arch_general_light'],
    ['xuzhi',        '徐质',   '辅国将军 · 魏偏将',   'wei', 'L2', 'SGZ',    '第8章',   '曹魏宗部',   '随陈泰解狄道，与姜维交战于陇西阵殁。',               'arch_general_light'],
    ['wangji',       '王基',   '字伯舆 · 征南将军',   'wei', 'L2', 'SGZ',    '第8-9章', '东莱曲城',   '文武兼备，镇寿春破诸葛诞，深通经术。',               'arch_strategist'],
    ['zhugedan',     '诸葛诞', '字公休 · 征东大将军', 'wei', 'L2', 'SGZ',    '第8-9章', '琅邪阳都',   '镇守淮南，起兵拒司马氏，苦守寿春近一年。',           'arch_general_heavy'],
    ['guanqiujian',  '毌丘俭', '字仲恭 · 镇东将军',   'wei', 'L2', 'SGZ',    '第8章',   '河东闻喜',   '征高句丽铭功丸都，后于淮南起兵讨司马师。',           'arch_general_heavy'],
    ['wenqin',       '文钦',   '字仲若 · 前将军',     'wei', 'L2', 'SGZ',    '第8-9章', '沛国谯县',   '随毌丘俭举兵，败奔东吴，后返援寿春。',               'arch_general_light'],
    ['wenyang',      '文鸯',   '字次骞 · 勇将',       'wei', 'L2', 'PEIZHU', '第8-9章', '沛国谯县',   '文钦之子，年十八单骑夜袭乐嘉营震动晋军。',           'arch_general_light'],
    ['pangde',       '庞德',   '字令明 · 立义将军',   'wei', 'L2', 'SGZ',    '第5章',   '南安狟道',   '初随马超后归魏，樊城力战誓不屈节而终。',             'arch_general_heavy'],
    ['dianwei',      '典韦',   '校尉 · 曹操近卫',     'wei', 'L2', 'SGZ',    '第2章',   '陈留己吾',   '形貌魁梧膂力过人，宛城殿后力战护主而殁。',           'arch_general_heavy'],
    ['wangling',     '王凌',   '字彦云 · 太尉',       'wei', 'L2', 'SGZ',    '第7-8章', '太原祁县',   '镇扬州二十载，欲迎曹彪拒司马懿未成。',               'arch_general_old'],

    // ── L2 东吴偏将与名将（15 位） ──
    ['sunquan',      '孙权',   '字仲谋 · 吴大帝',     'wu',  'L2', 'SGZ',    '第3-8章', '吴郡富春',   '承父兄基业，联蜀拒魏，坐镇江东五十余载。',           'arch_civil_official'],
    ['handang',      '韩当',   '字义公 · 昭武将军',   'wu',  'L2', 'SGZ',    '第2-5章', '辽西令支',   '历仕三世，善弓马骑射，与程普黄盖并称元勋。',         'arch_general_old'],
    ['zhoutai',      '周泰',   '字幼平 · 奋威将军',   'wu',  'L2', 'SGZ',    '第3-5章', '九江下蔡',   '宣城拼身护孙权，遍体创痕，沉毅果敢。',               'arch_general_heavy'],
    ['jiangqin',     '蒋钦',   '字公奕 · 右护军',     'wu',  'L2', 'SGZ',    '第3-5章', '九江寿春',   '起于江左舟师，折节读书，以清节公心闻名。',           'arch_general_light'],
    ['lingtong',     '凌统',   '字公绩 · 偏将军',     'wu',  'L2', 'SGZ',    '第4-5章', '吴郡余杭',   '逍遥津断后保孙权，虽与甘宁有隙而以国为重。',         'arch_general_light'],
    ['xusheng',      '徐盛',   '字文响 · 安东将军',   'wu',  'L2', 'SGZ',    '第4-6章', '琅邪莒县',   '广陵沿江筑疑城，令魏军望风不敢强渡。',               'arch_general_heavy'],
    ['dingfeng',     '丁奉',   '字承渊 · 大司马',     'wu',  'L2', 'SGZ',    '第5-10章','庐江安丰',   '东兴雪夜短兵奋击，吴末资历最老之重臣。',             'arch_general_old'],
    ['panzhang',     '潘璋',   '字文珪 · 右将军',     'wu',  'L2', 'SGZ',    '第4-6章', '东郡发干',   '骁勇善捕，临沮截获关羽，镇守江陵西线。',             'arch_general_heavy'],
    ['zhuran',       '朱然',   '字义封 · 左大司马',   'wu',  'L2', 'SGZ',    '第5-7章', '丹阳故鄣',   '独守江陵半载抗曹真夏侯尚，名重北国。',               'arch_general_heavy'],
    ['quancong',     '全琮',   '字子璜 · 卫将军',     'wu',  'L2', 'SGZ',    '第5-7章', '吴郡钱唐',   '散家财赈饥民，督兵北防淮南并抚山越。',               'arch_civil_official'],
    ['lvdai',        '吕岱',   '字定公 · 大司马',     'wu',  'L2', 'SGZ',    '第4-8章', '广陵海陵',   '清廉奉公，平定交州与山越，寿至九十六。',             'arch_general_old'],
    ['zhugeke',      '诸葛恪', '字元逊 · 太傅',       'wu',  'L2', 'SGZ',    '第7-8章', '琅邪阳都',   '诸葛瑾长子，抚丹阳、胜东兴，后刚愎败于新城。',       'arch_strategist'],
    ['sunhuan',      '孙桓',   '字叔武 · 建武将军',   'wu',  'L2', 'SGZ',    '第5章',   '吴郡富春',   '夷陵险守夷道，与陆逊内外协同阻遏蜀军。',             'arch_general_light'],
    ['chenwu',       '陈武',   '字子烈 · 偏将军',     'wu',  'L2', 'SGZ',    '第3-5章', '庐江松滋',   '统庐江精锐，濡须之役冒阵战死，士卒哀之。',           'arch_general_heavy'],
    ['dongxi',       '董袭',   '字元代 · 偏将军',     'wu',  'L2', 'SGZ',    '第3-5章', '会稽余姚',   '武力过人，濡须船覆仍坚守岗位以身殉军。',             'arch_general_heavy'],

    // ── L2 西晋与群雄/董袁偏将（13 位） ──
    ['yanghu',       '羊祜',   '字叔子 · 征南大将军', 'jin',  'L2', 'SGZ',    '第9-10章','泰山南城',   '镇襄阳广修仁政，与陆抗互信，筹定平吴方略。',         'arch_civil_official'],
    ['wangjun',      '王濬',   '字士治 · 龙骧将军',   'jin',  'L2', 'HYGZ',   '第10章',  '弘农湖县',   '巴蜀造楼船，太康元年顺江东下先入石头城。',           'arch_general_heavy'],
    ['tangbin',      '唐彬',   '字儒宗 · 广武将军',   'jin',  'L2', 'SGZ',    '第10章',  '鲁国邹县',   '为王濬副将，顺流伐吴以纪律严整不妄掠著称。',         'arch_general_light'],
    ['gaoshun',      '高顺',   '陷阵营都尉 · 吕布将', 'qun',  'L2', 'PEIZHU', '第2-3章',   '并州人',     '清白威严，所统陷阵营攻无不克，随吕布就义。',         'arch_general_heavy'],
    ['zhangxiu',     '张绣',   '破羌将军 · 宛城',     'qun',  'L2', 'SGZ',    '第2-3章', '武威祖厉',   '据宛城与曹操相持，听贾诩策归魏并封侯。',             'arch_general_light'],
    ['jiling',       '纪灵',   '袁术上将 · 淮南',     'qun',  'L2', 'PEIZHU', '第2-3章', '山东人',     '奉袁术命攻小沛，因吕布辕门射戟而罢兵。',             'arch_general_heavy'],
    ['quyi',         '麴义',   '袁绍骁将 · 界桥',     'yuan', 'L2', 'PEIZHU', '第2章',   '凉州人',     '久居凉州晓羌战，界桥以先登破公孙瓒白马义从。',       'arch_general_light'],
    ['zhangyan',     '张燕',   '平难中郎将 · 黑山',   'qun',  'L2', 'SGZ',    '第2-3章', '常山真定',   '聚常山赵郡失田百姓自保，后率众归附曹魏。',           'arch_frontier'],
    ['gaolan',       '高览',   '河北将 · 袁军',       'yuan', 'L2', 'SGZ',    '第3章',   '河北人',     '官渡之战与张郃同受猜忌，遂弃营归顺曹操。',           'arch_general_heavy'],
    ['chunyuqiong',  '淳于琼', '字仲简 · 乌巢督',     'yuan', 'L2', 'SGZ',    '第3章',   '颍川人',     '汉末西园八校尉之一，官渡守乌巢粮屯失陷。',           'arch_general_old'],
    ['lijue',        '李傕',   '字稚然 · 大司马',     'dong', 'L2', 'SGZ',    '第2章',   '北地泥阳',   '董卓部将，入长安专政，与郭汜互攻致关中凋敝。',       'arch_general_heavy'],
    ['guosi',        '郭汜',   '后将军 · 董卓部将',   'dong', 'L2', 'SGZ',    '第2章',   '张掖人',     '与李傕反攻长安，内讧不止，旋为部将所杀。',           'arch_general_heavy'],
    ['huangzu',      '黄祖',   '江夏太守 · 刘表将',   'qun',  'L2', 'PEIZHU', '第2-4章', '南阳人',     '据夏口多年阻挡东吴西进，赤壁前夕兵败殁。',           'arch_general_heavy'],
    ['gongsunzan',   '公孙瓒', '字伯珪 · 前将军',     'qun',  'L2', 'SGZ',    '第1-3章', '辽西令支',   '统白马义从守幽州，与袁绍连战易京而终。',             'arch_general_light'],

    // ── L3 曹魏文官幕僚与治吏（16 位） ──
    ['caopi',        '曹丕',   '字子桓 · 魏文帝',     'wei',  'L3', 'SGZ',    '第5-6章', '沛国谯县',   '受汉禅建曹魏，行九品官人法，兼擅诗赋批评。',         'arch_civil_official'],
    ['xunyu',        '荀彧',   '字文若 · 尚书令',     'wei',  'L3', 'SGZ',    '第2-5章', '颍川颍阴',   '居中持重，荐举群贤，被称为王佐之才。',               'arch_civil_official'],
    ['jiaxu',        '贾诩',   '字文和 · 太尉',       'wei',  'L3', 'SGZ',    '第2-6章', '武威姑臧',   '算无遗策，善自保全，促成张绣归魏与曹丕立嗣。',       'arch_strategist'],
    ['chenqun',      '陈群',   '字长文 · 司空',       'wei',  'L3', 'SGZ',    '第3-7章', '颍川许昌',   '制订魏律与九品中正制，风仪端肃，朝野所宗。',         'arch_civil_official'],
    ['liuye',        '刘晔',   '字子扬 · 太中大夫',   'wei',  'L3', 'SGZ',    '第3-7章', '淮南成德',   '汉宗室之后，明察时势，屡料蜀吴军机。',               'arch_strategist'],
    ['dongzhao',     '董昭',   '字公仁 · 司徒',       'wei',  'L3', 'SGZ',    '第2-7章', '济阴定陶',   '首倡迁许都策，熟稔朝章政典，佐魏三世。',             'arch_civil_official'],
    ['huaxin',       '华歆',   '字子鱼 · 太尉',       'wei',  'L3', 'SGZ',    '第3-7章', '平原高唐',   '清廉端严，不置私产，禄赐皆分给宗亲故旧。',           'arch_civil_official'],
    ['wanglang',     '王朗',   '字景兴 · 司徒',       'wei',  'L3', 'SGZ',    '第3-7章', '东海郯县',   '博学善议，著《周易传》，曾劝政宽役减。',             'arch_scribe'],
    ['simafu',       '司马孚', '字叔达 · 安平献王',   'wei',  'L3', 'SGZ',    '第6-9章', '河内温县',   '司马懿弟，性温厚守节，晋代魏后仍自称魏臣。',         'arch_civil_official'],
    ['simashi',      '司马师', '字子元 · 景帝',       'jin',  'L3', 'SGZ',    '第8章',   '河内温县',   '沉毅多谋，辅父掌权，平毌丘俭文钦之乱。',             'arch_civil_official'],
    ['jiangji',      '蒋济',   '字子通 · 太尉',       'wei',  'L3', 'SGZ',    '第4-8章', '楚国平阿',   '晓知兵政，谏慎用民力，高平陵时忧悔旧诺。',           'arch_civil_official'],
    ['xinpi',        '辛毗',   '字佐治 · 卫尉',       'wei',  'L3', 'SGZ',    '第3-7章', '颍川阳翟',   '刚直犯颜，五丈原持节督军止司马懿出战。',             'arch_civil_official'],
    ['yangfu',       '杨阜',   '字义山 · 少府',       'wei',  'L3', 'SGZ',    '第5-7章', '天水冀县',   '凉州名士，常直谏曹叡省营造以纾百姓。',               'arch_civil_official'],
    ['liangxi',      '梁习',   '字子虞 · 大司农',     'wei',  'L3', 'SGZ',    '第3-6章', '陈郡柘县',   '治并州二十余年，抚定边民，称天下治绩第一。',         'arch_civil_official'],
    ['zhenghun',     '郑浑',   '字文公 · 将作大匠',   'wei',  'L3', 'SGZ',    '第3-6章', '河南开封',   '历任郡守兴陂塘劝耕桑，所在丰足。',                   'arch_civil_official'],
    ['cangci',       '仓慈',   '字孝仁 · 敦煌太守',   'wei',  'L3', 'SGZ',    '第6-7章', '淮南人',     '治敦煌抑豪强通西域，卒后西域诸国为之举哀。',         'arch_civil_official'],

    // ── L3 蜀汉文官幕僚与治吏（20 位） ──
    ['liushan',      '刘禅',   '字公嗣 · 孝怀帝',     'shu',  'L3', 'SGZ',    '第6-9章', '涿郡涿县',   '在位四十一年，委政诸葛亮蒋琬费祎以安巴蜀。',         'arch_civil_official'],
    ['fazheng',      '法正',   '字孝直 · 尚书令',     'shu',  'L3', 'SGZ',    '第5章',   '扶风郿县',   '奇谋善断，赞画取益州与汉中之役，惜早卒。',           'arch_strategist'],
    ['mizhu',        '麋竺',   '字子仲 · 安汉将军',   'shu',  'L3', 'SGZ',    '第2-5章', '东海朐县',   '散家财资助刘备，从容雍雅，礼遇居蜀臣之首。',         'arch_civil_official'],
    ['sunqian',      '孙乾',   '字公祐 · 秉忠将军',   'shu',  'L3', 'SGZ',    '第2-5章', '北海人',     '与简雍麋竺并肩出使四方，诚谨笃厚。',                 'arch_civil_official'],
    ['donghe',       '董和',   '字幼宰 · 掌军中郎将', 'shu',  'L3', 'SGZ',    '第5章',   '南郡枝江',   '治蜀清俭自守，与诸葛亮共参署，拾遗补阙。',           'arch_civil_official'],
    ['liuba',        '刘巴',   '字子初 · 尚书令',     'shu',  'L3', 'SGZ',    '第5章',   '零陵蒸阳',   '制蜀科铸直百钱平抑物价，济国理财能臣。',             'arch_scribe'],
    ['feiyi',        '费祎',   '字文伟 · 大将军',     'shu',  'L3', 'SGZ',    '第6-8章', '江夏鄳县',   '接续蒋琬执政，谦素宽和，力主休兵息民。',             'arch_civil_official'],
    ['jiangwan',     '蒋琬',   '字公琰 · 大司马',     'shu',  'L3', 'SGZ',    '第6-8章', '零陵湘乡',   '诸葛亮身后统理国政，方整有威，四境宁谧。',           'arch_civil_official'],
    ['dongyun',      '董允',   '字休昭 · 侍中尚书令', 'shu',  'L3', 'SGZ',    '第6-8章', '南郡枝江',   '董和之子，严持宫规，匡正主德，为蜀四英。',           'arch_civil_official'],
    ['yangyi',       '杨仪',   '字威公 · 中军师',     'shu',  'L3', 'SGZ',    '第6-7章', '襄阳人',     '长于筹办军需与规画部伍，五丈原整师安全东归。',       'arch_scribe'],
    ['xujing',       '许靖',   '字文休 · 司徒',       'shu',  'L3', 'SGZ',    '第5-6章', '汝南平舆',   '海内清名宿望，与从弟许劭品评人物著称。',             'arch_scribe'],
    ['yiji',         '伊籍',   '字机伯 · 昭文将军',   'shu',  'L3', 'SGZ',    '第4-5章', '山阳高平',   '随刘备入蜀，与诸葛亮法正等共定《蜀科》。',           'arch_scribe'],
    ['masu',         '马谡',   '字幼常 · 参军',       'shu',  'L3', 'SGZ',    '第6-7章', '襄阳宜城',   '马良之弟，才器过人善论军计，街亭违节败还。',         'arch_strategist'],
    ['maliang',      '马良',   '字季常 · 侍中',       'shu',  'L3', 'SGZ',    '第4-5章', '襄阳宜城',   '眉有白毛，才德兼优，出使东吴修好，卒于夷陵。',       'arch_civil_official'],
    ['xianglang',    '向朗',   '字巨达 · 左将军',     'shu',  'L3', 'SGZ',    '第5-8章', '襄阳宜城',   '潜心校书聚典籍万卷，奖掖后进不倦。',                 'arch_scribe'],
    ['xiangchong',   '向宠',   '中领军 · 督宿卫',     'shu',  'L3', 'SGZ',    '第6-7章', '襄阳宜城',   '性行淑均，晓畅军事，《出师表》特予荐举。',           'arch_general_light'],
    ['chenzhen',     '陈震',   '字孝起 · 卫尉',       'shu',  'L3', 'SGZ',    '第4-7章', '南阳人',     '屡次奉使东吴，与孙权盟誓分天下，忠笃不辱命。',       'arch_civil_official'],
    ['dengzhi',      '邓芝',   '字伯苗 · 车骑将军',   'shu',  'L3', 'SGZ',    '第6-8章', '义阳新野',   '出使东吴重结蜀吴盟好，性刚简廉洁。',                 'arch_civil_official'],
    ['zongyu',       '宗预',   '字德艳 · 镇军大将军', 'shu',  'L3', 'SGZ',    '第7-9章', '南阳安众',   '不卑不亢出使江东，年逾古稀仍镇守永安。',             'arch_general_old'],
    ['qinmi',        '秦宓',   '字子勅 · 大司农',     'shu',  'L3', 'HYGZ',   '第5-6章', '广汉绵竹',   '蜀中博学名士，以辞辩风骨折服东吴使臣。',             'arch_scribe'],
    ['xushu',        '徐庶',   '字元直 · 右中郎将',   'shu',  'L3', 'SGZ',    '第4章',   '颍川长社',   '早年游学荆襄，荐诸葛亮于刘备，因母辞行。',           'arch_strategist'],

    // ── L3 东吴与群雄/西晋文臣（16 位） ──
    ['zhanghong',    '张纮',   '字子纲 · 长史',       'wu',   'L3', 'SGZ',    '第3-5章', '广陵人',     '与张昭并称二张，献迁秣陵定都之议，精文辞。',         'arch_civil_official'],
    ['lusu',         '鲁肃',   '字子敬 · 横江将军',   'wu',   'L3', 'SGZ',    '第4-5章', '临淮东城',   '豪爽远见，榻上策立鼎足大势，力保孙刘联盟。',         'arch_strategist'],
    ['kanze',        '阚泽',   '字德润 · 太子太傅',   'wu',   'L3', 'SGZ',    '第4-7章', '会稽山阴',   '寒门苦学通经算，谦虚笃实，兼长历法。',               'arch_scribe'],
    ['yufan',        '虞翻',   '字仲翔 · 骑都尉',     'wu',   'L3', 'SGZ',    '第3-6章', '会稽余姚',   '刚直犯颜，徒交州著书讲学，易学造诣极深。',           'arch_scribe'],
    ['luji_wu',      '陆绩',   '字公纪 · 郁林太守',   'wu',   'L3', 'SGZ',    '第4-5章', '吴郡吴县',   '博学精星历，著浑天图，清俭奉官怀橘敬母。',           'arch_scribe'],
    ['xuezong',      '薛综',   '字敬文 · 太子少傅',   'wu',   'L3', 'SGZ',    '第5-7章', '沛国竹邑',   '避乱交州治经史，为吴中文章礼仪名家。',               'arch_scribe'],
    ['huahe',        '华覈',   '字永先 · 东观令',     'wu',   'L3', 'SGZ',    '第9-10章','吴郡武进',   '屡上疏谏止苛政，举荐韦昭主持撰修《吴书》。',         'arch_scribe'],
    ['weizhao',      '韦昭',   '字弘嗣 · 中书仆射',   'wu',   'L3', 'SGZ',    '第9-10章','吴郡云阳',   '吴中史官，总撰《吴书》，秉笔直书不屈。',             'arch_scribe'],
    ['tianfeng',     '田丰',   '字元皓 · 别驾',       'yuan', 'L3', 'SGZ',    '第2-3章', '巨鹿人',     '刚直多谋，力谏勿与曹操速战，狱中闻败慨叹。',         'arch_strategist'],
    ['jushou',       '沮授',   '监军 · 袁绍谋主',     'yuan', 'L3', 'SGZ',    '第2-3章', '广平人',     '献持久耗敌之计而未见用，官渡被执不屈。',             'arch_strategist'],
    ['xuyou',        '许攸',   '字子远 · 袁绍谋士',   'yuan', 'L3', 'SGZ',    '第3章',   '南阳人',     '官渡夜奔曹操，密告乌巢屯粮虚实以定胜局。',           'arch_strategist'],
    ['shenpei',      '审配',   '字正南 · 治中',       'yuan', 'L3', 'SGZ',    '第2-3章', '魏郡阴安',   '忠烈刚毅，死守邺城不降，临终面北以示不屈。',         'arch_civil_official'],
    ['guotu',        '郭图',   '字公则 · 袁军谋士',   'yuan', 'L3', 'SGZ',    '第2-3章', '颍川人',     '仕袁绍父子，力主迎击曹操，后随袁谭。',               'arch_civil_official'],
    ['chenlin',      '陈琳',   '字孔璋 · 建安七子',   'yuan', 'L3', 'SGZ',    '第2-5章', '广陵射阳',   '文辞雄健，曾为袁绍草檄，后归曹操司掌文书。',         'arch_scribe'],
    ['wangcan',      '王粲',   '字仲宣 · 侍中',       'wei',  'L3', 'SGZ',    '第4-5章', '山阳高平',   '建安七子之冠，博闻强记，撰《登楼赋》抒怀。',         'arch_scribe'],
    ['peixiu',       '裴秀',   '字季彦 · 司空',       'jin',  'L3', 'PEIZHU', '第9-10章','河东闻喜',   '制《禹贡地域图》，首倡制图六体，舆图宗师。',         'arch_scribe'],
    ['zhanghua',     '张华',   '字茂先 · 司空',       'jin',  'L3', 'SGZ',    '第10章',  '范阳方城',   '博洽典籍著《博物志》，力挺杜预羊祜伐吴。',           'arch_scribe'],

    // ── L4 地方群像、名儒医匠与史家（28 位） ──
    ['liubiao',      '刘表',   '字景升 · 荆州牧',     'qun',  'L4', 'SGZ',    '第2-4章', '山阳高平',   '据荆州保境安民二十载，兴立学校延揽学士。',           'arch_civil_official'],
    ['liuzhang',     '刘璋',   '字季玉 · 益州牧',     'qun',  'L4', 'HYGZ',   '第5章',   '江夏竟陵',   '承父牧益州，为免兵灾开成都城降刘备。',               'arch_civil_official'],
    ['liuyan',       '刘焉',   '字君郎 · 益州牧',     'qun',  'L4', 'HYGZ',   '第2章',   '江夏竟陵',   '议置州牧以安乱世，入蜀经营成割据雏形。',             'arch_civil_official'],
    ['taoqian',      '陶谦',   '字恭祖 · 徐州牧',     'qun',  'L4', 'SGZ',    '第2章',   '丹阳人',     '早年拒曹，临终以徐州黎元托付刘备。',                 'arch_civil_official'],
    ['kongrong',     '孔融',   '字文举 · 北海相',     'qun',  'L4', 'SGZ',    '第2-3章', '鲁国人',     '孔子二十世孙，好学爱士，建安七子之首。',             'arch_scribe'],
    ['mateng',       '马腾',   '字寿成 · 卫尉',       'qun',  'L4', 'PEIZHU', '第2-5章', '扶风茂陵',   '镇关西羌汉多年，马超之父，后入朝居邺。',             'arch_general_old'],
    ['hansui',       '韩遂',   '字文约 · 凉州帅',     'qun',  'L4', 'SGZ',    '第2-5章', '金城人',     '盘踞陇西三十载，潼关抗曹操，卒于西平。',             'arch_general_old'],
    ['yuanshu',      '袁术',   '字公路 · 淮南',       'qun',  'L4', 'SGZ',    '第2-3章', '汝南汝阳',   '据扬州淮南，因僭立失众心而溃败江淮。',               'arch_civil_official'],
    ['liuyu',        '刘虞',   '字伯安 · 幽州牧',     'qun',  'L4', 'SGZ',    '第1-2章', '东海郯县',   '以宽仁抚幽州，胡汉安堵，与公孙瓒构隙遇害。',         'arch_civil_official'],
    ['gongsundu',    '公孙度', '字升济 · 辽东太守',   'qun',  'L4', 'SGZ',    '第2-3章', '辽东襄平',   '经略辽东并设乐浪带方，通海东诸邦。',                 'arch_frontier'],
    ['gongsunyuan',  '公孙渊', '字文懿 · 辽东侯',     'qun',  'L4', 'SGZ',    '第7-8章', '辽东襄平',   '据襄平周旋魏吴，司马懿率军东征平定辽东。',           'arch_frontier'],
    ['shixie',       '士燮',   '字威彦 · 交趾太守',   'qun',  'L4', 'SGZ',    '第3-6章', '苍梧广信',   '治交州四十余年，广纳避乱中原士人，境内宁静。',       'arch_civil_official'],
    ['zhangji_wei',  '张既',   '字德容 · 凉州刺史',   'wei',  'L4', 'SGZ',    '第3-6章', '冯翊高陵',   '屡安关中与河西走廊，兴郡治化，为西北良牧。',         'arch_civil_official'],
    ['huangfusong',  '皇甫嵩', '字义真 · 太尉',       'qun',  'L4', 'PEIZHU', '第1-2章', '安定朝那',   '平定冀州战事，治军严整，汉末名宿。',                 'arch_general_old'],
    ['zhujun',       '朱儁',   '字公伟 · 太仆',       'qun',  'L4', 'PEIZHU', '第1-2章', '会稽上虞',   '清廉端直，颍川南阳一带平乱，后拒李傕忧愤卒。',       'arch_general_old'],
    ['luzhi',        '卢植',   '字子干 · 尚书',       'qun',  'L4', 'PEIZHU', '第1-2章', '涿郡涿县',   '刘备公孙瓒之师，经学大家，直节不容于权臣。',         'arch_scribe'],
    ['caiyong',      '蔡邕',   '字伯喈 · 中郎将',     'qun',  'L4', 'PEIZHU', '第2章',   '陈留圉县',   '汉末鸿儒，精音律书法与典籍，著述甚丰。',             'arch_scribe'],
    ['caiyan',       '蔡琰',   '字文姬 · 蔡邕女',     'qun',  'L4', 'PEIZHU', '第2-4章', '陈留圉县',   '博学精音律，归汉后凭记忆默写典籍四百余篇。',         'arch_scribe'],
    ['wangyun',      '王允',   '字子师 · 司徒',       'qun',  'L4', 'PEIZHU', '第2章',   '太原祁县',   '密谋诛除董卓，后为李傕郭汜攻入长安殉难。',           'arch_civil_official'],
    ['simahui',      '司马徽', '字德操 · 水镜先生',   'qun',  'L4', 'PEIZHU', '第4章',   '颍川阳翟',   '寓居襄阳，善知人伦，向刘备推荐卧龙凤雏。',           'arch_commoner'],
    ['pangdegong',   '庞德公', '襄阳隐士 · 庞统叔',   'qun',  'L4', 'PEIZHU', '第4章',   '南郡襄阳',   '耕于岘山南，不就州府辟召，品题卧龙凤雏。',           'arch_commoner'],
    ['huangchengyan','黄承彦', '沔南名士 · 诸葛岳父', 'qun',  'L4', 'PEIZHU', '第4章',   '沔南人',     '爽朗高洁，以才女归诸葛亮，隐居隆中侧畔。',           'arch_commoner'],
    ['guanning',     '管宁',   '字幼安 · 北海高士',   'qun',  'L4', 'SGZ',    '第2-7章', '北海朱虚',   '避乱辽东三十七年，讲学修身，辞征召终老。',           'arch_scribe'],
    ['huatuo',       '华佗',   '字元化 · 沛国名医',   'qun',  'L4', 'SGZ',    '第3-4章', '沛国谯县',   '精方药针灸，创五禽戏与麻沸散，泽被后世。',           'arch_commoner'],
    ['xushao',       '许劭',   '字子将 · 汝南名士',   'qun',  'L4', 'PEIZHU', '第1-2章', '汝南平舆',   '主月旦评品题人物，尝谓曹操治世能臣。',               'arch_commoner'],
    ['chenshou',     '陈寿',   '字承祚 · 治书侍御史', 'jin',  'L4', 'HYGZ',   '第10章',  '巴西安全',   '师从谯周，历十载撰《三国志》，史笔谨严。',           'arch_scribe'],
    ['changqu',      '常璩',   '字道将 · 史家',       'jin',  'L4', 'HYGZ',   '第10章',  '蜀郡江原',   '撰成《华阳国志》，保存西南巴蜀珍贵史料。',           'arch_scribe'],
    ['yanpu',        '阎圃',   '张鲁功曹 · 汉中',     'qun',  'L4', 'SGZ',    '第5章',   '巴西人',     '劝张鲁勿妄称王并保全仓廪归魏，识见明达。',           'arch_civil_official'],
    ['lihui',        '李恢',   '字德昂 · 庲降都督',   'shu',  'L4', 'HYGZ',   '第5-6章', '建宁俞元',   '说降马超，南征孤军转战平定建宁，功著西南。',         'arch_general_light'],
    ['wangkang',     '王伉',   '永昌太守 · 守境',     'shu',  'L4', 'HYGZ',   '第6章',   '蜀郡人',     '与吕凯同心闭境坚守永昌，拒雍闿不改汉节。',           'arch_civil_official'],

    // ── L4 边疆部帅与地方首领（12 位） ──
    ['budugen',      '步度根', '鲜卑大人 · 漠南',     'qun',  'L4', 'SGZ',    '第5-7章', '漠南草原',   '与轲比能分领塞外鲜卑部众，数通魏境互市。',           'arch_frontier'],
    ['tadun',        '蹋顿',   '乌桓大人 · 辽西',     'qun',  'L4', 'SGZ',    '第3章',   '辽西塞外',   '统合三郡乌桓，白狼山之役与曹魏骑军交战。',           'arch_frontier'],
    ['qiuliju',      '丘力居', '乌桓大人 · 辽西',     'qun',  'L4', 'SGZ',    '第1-2章', '辽西塞外',   '统五千余落，归附刘虞息兵罢战，保境和好。',           'arch_frontier'],
    ['huchuquan',    '呼厨泉', '南匈奴单于 · 并州',   'qun',  'L4', 'SGZ',    '第3-5章', '并州河东',   '内附留邺，由右贤王去卑监领五部胡众。',               'arch_frontier'],
    ['midang',       '迷当',   '羌族部帅 · 陇右',     'qun',  'L4', 'SGZ',    '第8章',   '陇西羌部',   '应姜维联络于狄道一带出兵，后退归塞西。',             'arch_frontier'],
    ['gaoding',      '高定',   '越嶲豪帅 · 南中',     'qun',  'L4', 'HYGZ',   '第6章',   '越嶲郡',     '初期响应雍闿起兵，后杀雍闿归附蜀军。',               'arch_frontier'],
    ['zhubao',       '朱褒',   '牂柯太守 · 南中',     'qun',  'L4', 'HYGZ',   '第6章',   '牂柯郡',     '与雍闿高定并称南中三帅，受诸葛亮抚定。',             'arch_frontier'],
    ['shamoke',      '沙摩柯', '五溪部帅 · 武陵',     'qun',  'L4', 'SGZ',    '第5章',   '武陵五溪',   '夷陵助蜀汉出击，奋战阵殁于猇亭之役。',               'arch_frontier'],
    ['zulang',       '祖郎',   '陵阳帅 · 山越',       'qun',  'L4', 'SGZ',    '第3章',   '丹阳泾县',   '率丹阳山地部众抗孙策，受招抚后任门下校尉。',         'arch_frontier'],
    ['yanbaihu',     '严白虎', '东吴地方豪帅 · 吴郡', 'qun',  'L4', 'SGZ',    '第3章',   '吴郡乌程',   '聚乡众据险自守，为孙策所破退入余杭山中。',           'arch_frontier'],
    ['bocai',        '波才',   '黄巾渠帅 · 颍川',     'yellow','L4','PEIZHU', '第1章',   '颍川人',     '汉末于颍川起兵，长社之战为皇甫嵩击破。',             'arch_frontier'],
    ['guanhai',      '管亥',   '黄巾渠帅 · 青州',     'yellow','L4','SGZ',    '第2章',   '青州人',     '围孔融于都昌，太史慈突围求援刘备遂解围。',           'arch_frontier'],
  ];

  var _cacheList = null;
  var _cacheById = null;
  var _cacheByName = null;

  // 补录云端武将史中原名册未收的十七人，不改变旧条目次序。
  EXT_ROWS.push(
    ["chendeng","陈登","字元龙","qun","L3","SGZ","第3-5章","下邳淮浦","治广陵，兴水利，守郡有方。","arch_civil_official"],
    ["yanyan","严颜","巴郡太守","shu","L2","SGZ","第6-7章","巴郡临江","守江州，为张飞所擒，临难不屈。","arch_general_heavy"],
    ["guanxing","关兴","字安国","shu","L2","SGZ","第6-8章","河东解县","关羽之子，少有令问，为诸葛亮所器重。","arch_general_heavy"],
    ["huojun","霍峻","字仲邈","shu","L2","SGZ","第6-7章","南郡枝江","以少守葭萌，拒敌经年。","arch_general_heavy"],
    ["xizheng","郤正","字令先","shu","L3","SGZ","第9-10章","河南偃师","任蜀汉秘书令，蜀亡后随刘禅东迁。","arch_civil_official"],
    ["lvyi","吕乂","字季阳","shu","L3","SGZ","第7-9章","南阳","历任郡县，治事严整，后为尚书令。","arch_civil_official"],
    ["furong","傅肜","义阳将领","shu","L2","SGZ","第6-7章","义阳","夷陵兵败，率部断后，力战而死。","arch_general_heavy"],
    ["liuyin","柳隐","字休然","shu","L2","SGZ","第8-10章","蜀郡成都","守黄金围拒钟会。","arch_general_heavy"],
    ["zhangshao","张绍","西乡侯","shu","L3","SGZ","第8-10章","涿郡","张飞次子，袭西乡侯，历任侍中、尚书。","arch_civil_official"],
    ["liaoli","廖立","字公渊","shu","L3","SGZ","第6-7章","武陵临沅","武陵人，曾任长沙太守。","arch_civil_official"],
    ["caozhi","曹植","字子建","wei","L3","SGZ","第4-7章","沛国谯县","曹操之子，建安文士，后封陈王。","arch_civil_official"],
    ["caochun","曹纯","字子和","wei","L2","SGZ","第4-5章","沛国谯县","统领虎豹骑，随曹操南北征战。","arch_general_heavy"],
    ["feiyao","费曜","后将军","wei","L2","SGZ","第7-9章","陇右守将","久守陇右，参与西线战事。","arch_general_heavy"],
    ["simalang","司马朗","字伯达","wei","L3","SGZ","第3-6章","河内温县","司马懿长兄，历任地方官，卒于军中。","arch_civil_official"],
    ["wuyan","吾彦","字士则","wu","L2","SGZ","第8-10章","吴郡吴县","出身寒微，曾任建平太守，镇守江防。","arch_general_heavy"],
    ["taohuang","陶璜","字世英","wu","L3","SGZ","第8-10章","丹阳秣陵","久镇交州，历仕吴、晋。","arch_civil_official"],
    ["weiguan","卫瓘","字伯玉","jin","L3","PEIZHU","第9-10章","河东安邑","随军伐蜀，参与平定钟会之乱。","arch_civil_official"]
  );

  // Task 18.11 · 首批 8 位核心将领《三国志》《华阳国志》正史定论与裴松之注（严格标注出处）
  var ROSTER_HIST_QUOTES = {
    liubei: {
      quoteSource: 'SGZ',
      sgzQuote: '先主弘毅宽厚，知人待士，盖有高祖之风，英雄之器焉。',
      hygzQuote: '',
      peiNote: '',
    },
    guanyu: {
      quoteSource: 'SGZ',
      sgzQuote: '关羽、张飞皆称万人之敌，为世虎臣。羽报效曹公，飞义释严颜，并有国士之风。',
      hygzQuote: '',
      peiNote: '',
    },
    zhangfei: {
      quoteSource: 'PEIZHU',
      sgzQuote: '',
      hygzQuote: '',
      peiNote: '羽善待卒伍而骄於士大夫，飞爱敬君子而不恤小人。',
    },
    zhugeliang: {
      quoteSource: 'SGZ',
      sgzQuote: '诸葛亮之为相国也，抚百姓，示仪轨，约官职，从权制，开诚心，布公道。',
      hygzQuote: '',
      peiNote: '',
    },
    jiangwei: {
      quoteSource: 'SGZ/HYGZ',
      sgzQuote: '维粗有文武，志立功名，而玩众黷武，固执兵端，蜀土所以疲弊。',
      hygzQuote: '见《三国志·姜维传》评及《华阳国志》对北伐民力之记。',
      peiNote: '',
    },
    caocao: {
      quoteSource: 'SGZ',
      sgzQuote: '汉末大乱，雄豪并起，而袁绍虎视四州，强盛莫敌。太祖运筹演谋，鞭挞宇内，揽申、商之法术，该韩、白之奇策。',
      hygzQuote: '',
      peiNote: '',
    },
    zhouyu: {
      quoteSource: 'SGZ',
      sgzQuote: '曹公败于赤壁，周瑜、程普为左右督；瑜性度恢廓，大率为得人。',
      hygzQuote: '',
      peiNote: '',
    },
    lukang: {
      quoteSource: 'SGZ',
      sgzQuote: '抗贞亮筹干，咸镇边疆，殊有祖风，而文武并能。',
      hygzQuote: '',
      peiNote: '',
    },
  };
  // 保留原有引文。云端资料含转述，另标为摘编，不当作逐字引文。
  for(const [id,life] of Object.entries(TSG.RosterLives||{})){
    if(life.histQuote)Object.assign(ROSTER_HIST_QUOTES[id]||={},{
      histQuote:life.histQuote,source:life.source
    });
  }
  TSG.ROSTER_HIST_QUOTES = ROSTER_HIST_QUOTES;

  function buildCatalog() {
    if (_cacheList) return _cacheList;
    var list = [];
    var byId = {};
    var byName = {};

    // 1. L1：严格从 TSG.Roster.getAllEntries() 生成 60 条，顺序与内容零漂移
    var l1Entries = (TSG.Roster && typeof TSG.Roster.getAllEntries === 'function')
      ? TSG.Roster.getAllEntries()
      : [];
    for (var i = 0; i < l1Entries.length; i++) {
      var e = l1Entries[i];
      var m = L1_META[e.id] || [
        e.courtesy || '正史名将',
        'SGZ',
        '第1-10章',
        '中原郡县',
        String(e.bio || '史册略载其名，待后世补注。').slice(0, 40),
        'arch_general_light',
      ];
      var obj = {
        id: e.id,
        name: e.name,
        courtesy: m[0],
        faction: e.faction || 'qun',
        roleTier: 'L1',
        histSource: m[1],
        chapterSpan: m[2],
        origin: m[3],
        bioShort: m[4].slice(0, 40),
        archetype: m[5],
        variantSeed: stableSeed(e.id),
        // 兼容图鉴详情展示字段（绝不反向写回 TSG.GENERALS）
        str: e.str,
        int: e.int,
        spd: e.spd,
        troopType: e.troopType,
        weaponType: e.weaponType,
        color: e.color,
        bio: e.bio || m[4],
        isExt: !!e.isExt,
        isCore: true,
        sgzQuote: (ROSTER_HIST_QUOTES[e.id] && ROSTER_HIST_QUOTES[e.id].sgzQuote) || '',
        hygzQuote: (ROSTER_HIST_QUOTES[e.id] && ROSTER_HIST_QUOTES[e.id].hygzQuote) || '',
        peiNote: (ROSTER_HIST_QUOTES[e.id] && ROSTER_HIST_QUOTES[e.id].peiNote) || '',
        quoteSource: (ROSTER_HIST_QUOTES[e.id] && ROSTER_HIST_QUOTES[e.id].quoteSource) || '',
      };
      list.push(obj);
      byId[obj.id] = obj;
      byName[obj.name] = obj;
    }

    // 2. L2 / L3 / L4：独立扩充正史人物目录
    for (var j = 0; j < EXT_ROWS.length; j++) {
      var r = EXT_ROWS[j];
      var id = r[0];
      if (byId[id]) continue;
      var fac = r[3];
      var facColor = (TSG.FACTION_META && TSG.FACTION_META[fac] && TSG.FACTION_META[fac].color) || '#8f9db5';
      var extObj = {
        id: id,
        name: r[1],
        courtesy: r[2],
        faction: fac,
        roleTier: r[4],
        histSource: r[5],
        chapterSpan: r[6],
        origin: r[7],
        bioShort: r[8].slice(0, 40),
        archetype: r[9],
        variantSeed: stableSeed(id),
        color: facColor,
        bio: r[8],
        isExt: true,
        isCore: false,
      };
      list.push(extObj);
      byId[extObj.id] = extObj;
      byName[extObj.name] = extObj;
    }

    // 风物志按阵营讲述用兵环境，勿把军中通例写作个人事迹。
    const fieldNotes = {
      shu:'蜀道多栈阁，转粮须分段接运。山道狭处，步卒据险，弩手隔谷相援。',
      wei:'中原平野，屯田与转运相济。步卒持阵，骑兵远出侦察，护卫粮道。',
      wu:'江东水网纵横。舟师运兵，登岸后还须步卒扼守津渡。',
      yellow:'乡里聚众，随行粮械多取给当地。步众结队而行，凭乡道沟渠自守。',
      dong:'凉州山川相间，骑队行远，须先寻水草，再定营地。',
      yuan:'河北平野利于驰突。骑兵可掩护两翼，辎重仍须沿大道前行。',
      qun:'州郡各守一方。守城以弓弩控远，出城则需步骑接应。',
      jin:'伐吴须水陆并进。舟师沿江东下，步骑分道控制沿岸要地。'
    };
    for(const entry of list){
      const life=TSG.RosterLives?.[entry.id];
      if(life)Object.assign(entry,life);
      else if(TSG.RosterLives){
        entry.isFieldNote=true;
        entry.bioLong=entry.bioShort+'　兵种考据：'+fieldNotes[entry.faction];
      }
    }
    _cacheList = list;
    _cacheById = byId;
    _cacheByName = byName;
    return list;
  }

  function resolveId(id) {
    if (!id) return '';
    var k = String(id);
    if (ID_ALIAS_MAP[k]) return ID_ALIAS_MAP[k];
    if (TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') {
      return TSG.Assets.resolveAssetId(k);
    }
    return k;
  }

  TSG.RosterCatalog = {
    ARCHETYPE_KEYS: ARCHETYPE_KEYS.slice(),
    ROLE_TIERS: ROLE_TIERS.slice(),
    HIST_SOURCES: HIST_SOURCES.slice(),
    ID_ALIASES: Object.assign({}, ID_ALIAS_MAP),

    getAll: function () {
      return buildCatalog().slice();
    },

    getById: function (id) {
      buildCatalog();
      if (!id) return null;
      var raw = String(id);
      return _cacheById[raw] || _cacheById[resolveId(raw)] || null;
    },

    getByName: function (name) {
      buildCatalog();
      if (!name) return null;
      return _cacheByName[String(name)] || null;
    },

    getHistQuotes: function (id) {
      if (!id) return null;
      var k = resolveId(id);
      return ROSTER_HIST_QUOTES[k] ? Object.assign({}, ROSTER_HIST_QUOTES[k]) : null;
    },

    filter: function (opts) {
      opts = opts || {};
      var all = buildCatalog();
      var tier = opts.roleTier && opts.roleTier !== 'ALL' ? String(opts.roleTier) : null;
      var fac = opts.faction && opts.faction !== 'ALL' ? String(opts.faction) : null;
      var src = opts.histSource && opts.histSource !== 'ALL' ? String(opts.histSource) : null;
      var arch = opts.archetype && opts.archetype !== 'ALL' ? String(opts.archetype) : null;
      var q = opts.query ? String(opts.query).trim() : '';

      return all.filter(function (entry) {
        if (tier && entry.roleTier !== tier) return false;
        if (fac) {
          if (fac === 'qun') {
            if (['qun', 'yellow', 'dong', 'yuan'].indexOf(entry.faction) < 0) return false;
          } else if (entry.faction !== fac) {
            return false;
          }
        }
        if (src && entry.histSource !== src) return false;
        if (arch && entry.archetype !== arch) return false;
        if (q) {
          var hit = entry.name.indexOf(q) >= 0 ||
            entry.id.indexOf(q) >= 0 ||
            (entry.courtesy && entry.courtesy.indexOf(q) >= 0) ||
            (entry.origin && entry.origin.indexOf(q) >= 0);
          if (!hit) return false;
        }
        return true;
      });
    },

    getStats: function () {
      var all = buildCatalog();
      var byTier = { L1: 0, L2: 0, L3: 0, L4: 0 };
      var byHistSource = { SGZ: 0, PEIZHU: 0, HYGZ: 0 };
      var byFaction = {};
      var byArchetype = {};
      for (var i = 0; i < ARCHETYPE_KEYS.length; i++) byArchetype[ARCHETYPE_KEYS[i]] = 0;
      for (var j = 0; j < all.length; j++) {
        var e = all[j];
        byTier[e.roleTier] = (byTier[e.roleTier] || 0) + 1;
        byHistSource[e.histSource] = (byHistSource[e.histSource] || 0) + 1;
        byFaction[e.faction] = (byFaction[e.faction] || 0) + 1;
        byArchetype[e.archetype] = (byArchetype[e.archetype] || 0) + 1;
      }
      return {
        total: all.length,
        byTier: byTier,
        byHistSource: byHistSource,
        byFaction: byFaction,
        byArchetype: byArchetype,
      };
    },
  };
})();
