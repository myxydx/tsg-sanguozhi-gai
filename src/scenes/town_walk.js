(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  var T = TSG.CONFIG.TILE;

  // 6 套差异化城池规模与结构布局（village 18×14 / pass 20×18 / town 24×16 / mountain 24×18 / water 26×18 / capital 30×20）
  // # 城墙/栅栏  . 地面  = 石街  T 树木  ~ 水渠  ^ 峭壁  W 屋墙  1宿 2店 3铁 4酒 5府  D 屋门  H 隐藏角落宝物  E 出城口
  // 复用东侧空宅，不改动共享模板。
  const lodgings={
    xiangyang_v:{id:'yangyi',decor:'grain',chapter:5,name:'襄阳粮署',label:'署',line:'一船米要过三道渡口。各营各派一队人来催，米还在船上，人倒先把路堵了。让我来排这趟船期吧。'},
    chengdu:{id:'jiangwan',decor:'records',chapter:6,name:'成都留府',label:'阁',line:'北去的栈道容不下两辆车并行。我已把回程的空车另排在夜里，明日便能多送一营的口粮。'},
    hanzhong:{id:'wangping',decor:'arms',chapter:7,name:'汉中戍楼',label:'戍',line:'从谷口看山上，什么也看不见。倒过来，山上却看得清每一辆粮车。请拨我一队人，先把山路守住。'}
  };
  var LAYOUTS = {
    village: {
      label: '田园村落',
      bg: '#111b14',
      wallBase: '#5c4028', wallTop: '#855f3b',
      roofBase: '#b8763c', roofTrim: '#2b1b10',
      spawn: { x: 9, y: 11 },
      doors: {
        '4,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '8,3':  { id: 'shop',   label: '商店',   mode: 'shop' },
        '6,8':  { id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '11,8': { id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 6, y: 10, name: '村中老者', color: '#8f9db5', kind: 'info' },
        { x: 13, y: 5, name: '巡林乡勇', color: '#3fb950', kind: 'hint' },
        { x: 9, y: 9, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 3, y: 5 }, { x: 14, y: 6 }, { x: 5, y: 9 }],
      landmark: { x: 9, y: 4 },
      decos: [{ kind: 'lantern', x: 7, y: 5 }, { kind: 'well', x: 11, y: 5 }],
      map: [
        '##################',
        '#T.WWW.WWW.WWW..H#',
        '#T.W1W.W2W.W3W..T#',
        '#..=D===D======..#',
        '#..============..#',
        '#T.==........==.T#',
        '#..==WWW..WWW==..#',
        '#..==W4W..W5W==..#',
        '#..===D====D===..#',
        '#..==........==..#',
        '#T.====.===.===.T#',
        '#..============..#',
        '#T......===.....T#',
        '########EEE#######',
      ],
    },

    town: {
      label: '郡城商邑',
      bg: '#14171c',
      wallBase: '#5b564f', wallTop: '#8e867c',
      roofBase: '#7a5234', roofTrim: '#261a12',
      spawn: { x: 12, y: 13 },
      doors: {
        '6,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '12,3': { id: 'shop',   label: '商店',   mode: 'shop' },
        '9,9':  { id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '15,9': { id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 7, y: 12, name: '郡中长老', color: '#8f9db5', kind: 'info' },
        { x: 16, y: 5, name: '巡城甲士', color: '#3fb950', kind: 'hint' },
        { x: 12, y: 11, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 4, y: 6 }, { x: 19, y: 6 }, { x: 6, y: 7 }],
      landmark: { x: 12, y: 5 },
      decos: [{ kind: 'lantern', x: 9, y: 5 }, { kind: 'well', x: 15, y: 5 }],
      map: [
        '########################',
        '#TT..WWW...WWW...WWW..H#',
        '#T...W1W...W2W...W3W..T#',
        '#....=D=====D=======...#',
        '#..T.===============.T.#',
        '#....==...........==...#',
        '#....==...........==...#',
        '#....==.WWW...WWW.==...#',
        '#..T.==.W4W...W5W.==.T.#',
        '#....====D=====D====...#',
        '#..T.==...........==.T.#',
        '#....==...=====...==...#',
        '#....==...=====...==...#',
        '#....===============...#',
        '#T........=====.......T#',
        '##########EEEEE#########',
      ],
    },

    pass: {
      label: '雄关险隘',
      bg: '#161412',
      wallBase: '#4b4540', wallTop: '#786e64',
      roofBase: '#5d473d', roofTrim: '#231b18',
      spawn: { x: 10, y: 15 },
      doors: {
        '6,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '10,3': { id: 'shop',   label: '商店',   mode: 'shop' },
        '5,10': { id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '15,10':{ id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 7, y: 13, name: '守关校尉', color: '#8f9db5', kind: 'info' },
        { x: 10, y: 5, name: '哨兵队长', color: '#f59e0b', kind: 'hint' },
        { x: 10, y: 12, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 8, y: 7 }, { x: 12, y: 7 }, { x: 8, y: 9 }],
      landmark: { x: 10, y: 6 },
      decos: [{ kind: 'lantern', x: 7, y: 11 }, { kind: 'lantern', x: 13, y: 11 }],
      map: [
        '####################',
        '##^..WWW.WWW.WWW..H#',
        '##^..W1W.W2W.W3W..^#',
        '##...=D===D=====..##',
        '##...===========..##',
        '##^^^...=====...^^##',
        '##^^^^..=====..^^^##',
        '##...==..===..==..##',
        '##..WWW..===..WWW.##',
        '##..W4W..===..W5W.##',
        '##...D=========D..##',
        '##...==..===..==..##',
        '##^^.==..===..==.^^#',
        '##...===========..##',
        '##^^^...=====...^^##',
        '##......=====.....##',
        '##^^....=====...^^##',
        '########EEEEE#######',
      ],
    },

    capital: {
      label: '古都皇城',
      bg: '#16131c',
      wallBase: '#5e5652', wallTop: '#968b84',
      roofBase: '#8f3028', roofTrim: '#261412',
      spawn: { x: 15, y: 16 },
      doors: {
        '6,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '14,3': { id: 'shop',   label: '商店',   mode: 'shop' },
        '5,11': { id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '26,11':{ id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 10, y: 15, name: '京都学士', color: '#8f9db5', kind: 'info' },
        { x: 18, y: 5, name: '禁卫军官', color: '#f59e0b', kind: 'hint' },
        { x: 15, y: 12, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 8, y: 8 }, { x: 22, y: 8 }, { x: 16, y: 9 }],
      landmark: { x: 15, y: 4 },
      decos: [{ kind: 'lantern', x: 11, y: 14 }, { kind: 'lantern', x: 20, y: 14 }, { kind: 'well', x: 8, y: 15 }],
      map: [
        '##############################',
        '#H...WWW.....WWW.....WWW....=#',
        '#....W1W.....W2W.....W3W....=#',
        '#....=D=======D=============.#',
        '#..T.=======================.#',
        '#..T.==...=============...==.#',
        '#....==...==TT=====TT==...==.#',
        '#....==...==~~=====~~==...==.#',
        '#....==...==~~=====~~==...==.#',
        '#...WWW...=============..WWW.#',
        '#...W4W...=============..W5W.#',
        '#....D====...=======...===D..#',
        '#....==......=======......==.#',
        '#..T.==..T...=======...T..==.#',
        '#....==......=======......==.#',
        '#....=======================.#',
        '#....==......=======......==.#',
        '#T...====....=======....====T#',
        '#T...........=======........T#',
        '#############EEEEEEE##########',
      ],
    },

    mountain: {
      label: '峻岭要塞',
      bg: '#161614',
      wallBase: '#4c4640', wallTop: '#7a7066',
      roofBase: '#506470', roofTrim: '#1f262b',
      spawn: { x: 12, y: 15 },
      doors: {
        '6,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '12,3': { id: 'shop',   label: '商店',   mode: 'shop' },
        '4,11': { id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '20,11':{ id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 7, y: 14, name: '山寨老卒', color: '#8f9db5', kind: 'info' },
        { x: 12, y: 7, name: '哨兵队长', color: '#3fb950', kind: 'hint' },
        { x: 12, y: 12, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 4, y: 7 }, { x: 19, y: 7 }, { x: 8, y: 8 }],
      landmark: { x: 12, y: 8 },
      decos: [{ kind: 'lantern', x: 8, y: 12 }, { kind: 'well', x: 16, y: 12 }],
      map: [
        '########################',
        '#^^..WWW...WWW...WWW..H#',
        '#^^..W1W...W2W...W3W..^#',
        '#....=D=====D=======...#',
        '#..^.===============.^.#',
        '#....==...^^^^^...==...#',
        '#..^.==..^^^^^^^..==.^.#',
        '#....==...........==...#',
        '#..^.===============.^.#',
        '#..WWW...=======...WWW.#',
        '#..W4W...=======...W5W.#',
        '#...D=====.....=====D..#',
        '#..^.==...=====...==.^.#',
        '#....==...=====...==...#',
        '#..^.===============.^.#',
        '#^^.......=====......^^#',
        '#^^.......=====......^^#',
        '##########EEEEE#########',
      ],
    },

    water: {
      label: '江东水城',
      bg: '#0e1726',
      wallBase: '#485464', wallTop: '#76869c',
      roofBase: '#2f5680', roofTrim: '#14263b',
      spawn: { x: 13, y: 15 },
      doors: {
        '7,3':  { id: 'inn',    label: '宿屋',   mode: 'inn' },
        '13,3': { id: 'shop',   label: '商店',   mode: 'shop' },
        '10,11':{ id: 'tavern', label: '酒馆',   mode: 'tavern' },
        '16,11':{ id: 'hall',   label: '军府',   mode: 'menu' },
      },
      npcs: [
        { x: 8, y: 14, name: '渡口老渔翁', color: '#8f9db5', kind: 'info' },
        { x: 13, y: 8, name: '水师哨卒', color: '#4c8dff', kind: 'hint' },
        { x: 13, y: 12, name: '随军幕僚', color: '#ffd85a', kind: 'banter' },
      ],
      rosterSlots: [{ x: 5, y: 8 }, { x: 20, y: 8 }, { x: 12, y: 8 }],
      landmark: { x: 13, y: 6 },
      decos: [{ kind: 'lantern', x: 9, y: 8 }, { kind: 'well', x: 17, y: 8 }],
      map: [
        '##########################',
        '#~~...WWW...WWW...WWW...H#',
        '#~~...W1W...W2W...W3W...~#',
        '#.....=D=====D=======....#',
        '#.....===============....#',
        '#~~...==...........==..~~#',
        '#~~~~===~~~=====~~~===~~~#',
        '#~~~~===~~~=====~~~===~~~#',
        '#.....==...........==....#',
        '#.....==.WWW...WWW.==....#',
        '#..~~.==.W4W...W5W.==.~~.#',
        '#.....====D=====D====....#',
        '#..~~.==...=====...==.~~.#',
        '#..~~.==...=====...==.~~.#',
        '#.....===============....#',
        '#~~........=====.......~~#',
        '#~~........=====.......~~#',
        '###########EEEEE##########',
      ],
    },
  };

  function getTownStyle(town) {
    if (!town) return 'town';
    if (town.type === 'village') return 'village';
    var id = town.id || '';
    if (id === 'luoyang' || id === 'changan' || id === 'xuchang' || id === 'chengdu' || id === 'jianye') return 'capital';
    if (id === 'jiangxia' || id === 'chibi' || id === 'jingzhou') return 'water';
    if (id === 'hanzhong' || id === 'wuzhang') return 'mountain';
    if (town.type === 'gate' || id === 'qingfeng' || id === 'sishui' || id === 'hulao' || id === 'guandu' || id === 'qishan') return 'pass';
    return 'town';
  }

  var TOWN_REFLECTIONS = {
    taoyuan: '（望向院外微斜的桃枝）……无论将来走到哪一座王城，我都希望自己还记得离开这片桃林时的模样。',
    zhuojun: '昔年张、苏二位商长慨然赠资，乡亲们打铁筹粮。这份幽燕重义之情，备有生一日，绝不敢负。',
    yuyang: '燕山风沙虽紧，山民待客却格外厚道。先在此歇脚听风，探明前路险隘，方好整军南行。',
    qingfeng: '此关险峭，正因贼众阻道才令商旅断绝。既已踏入燕山南麓，便须以严整法度还幽州一条通途。',
    guangzong: '（低声）……张角也曾是采药济饥之人，却终究迷失于狂热与邪玺。愿广宗百姓再不必受符水与刀兵之苦。',
    sishui: '昔年诸侯会盟而不肯先登，徒留空名。今日既过汜水，凡险关皆当由我等亲身担当，莫教后人徒叹。',
    guandu: '黄河沙鸥依旧，当年十万大军争衡之地，转眼只余芦苇枯骨。可见兵多不如心齐，粮广不如人谋。',
    chenliu_v: '中原四通之地，驿火彻夜不熄。百姓议论纷纭，盼的从来不是谁称王称霸，只是一口安稳饭食。',
    xuzhou: '陶公临终托付「非刘备不能安此州也」，每思及此，备便不敢有半分懈怠。当以宽仁抚慰徐境黎元。',
    longzhong_v: '苍松翠竹间清泉石径，果真隔绝尘嚣。不知先生那卷未合的舆图里，究竟替苍生谋下了怎样的生路？',
    xinye: '城垣虽小，却曾见证卧龙出山前夜的微光。能于飘零之中遇此知己，实乃乱世难得的幸事。',
    xuchang: '（仰望森严宫阙）……挟天子而令诸侯之旧辙，已教中原耗竭数十年。这一回，当教王城重归公道。',
    hulao: '绝壁千仞，暮云低垂。关楼虽险，却拦不住讨伐暴虐之心——只望关后洛阳，尚留几分人间烟火。',
    luoyang: '（俯身抚过焦黑砖墙）……二百年太学弦歌付之一炬。城可再筑，被战火惊碎的人心，却要靠半生仁政去缝补。',
    changan: '渭水依旧东流，汉唐雄风犹在砖石之间。既重返关中故都，便更须谨记：兴复汉室，终须落脚于民安。',
    jiangxia: '江汉交汇，晨雾连波。水陆协防最忌急躁冒进，须看清江风潮信，方能替天下争得一线转机。',
    chibi: '（望向赭色江壁）……一夕业火照红半边江天，也灼疼了无数北地生灵。唯愿后世吟咏此地时，少几分悲怆。',
    jingzhou: '荆襄北据汉沔、西通巴蜀，自古乃用武枢机。若能善待州中士民与老将，必可成兴汉坚盾。',
    baidi_v: '（听着峡口涛声）……江石拍岸如诉往事。若真有托孤之夜，唯愿君臣心神无贰，永不负这江月苍茫。',
    jianye: '石头城踞江控险，秦淮夜色里却透着旧朝暮气。此番登岸，只求为百年兵戈画下安稳休止之笔。',
    chengdu: '《华阳国志》盛赞「地称天府」。既得锦官沃野，更须节制民力、明正法度，才不负李冰与前人遗泽。',
    hanzhong: '褒斜为前门、汉水贯群峰。定军山一战虽振汉室威仪，可北望长安之路漫漫，仍需步步踏实前行。',
    qishan: '陇右霜风劲急，群峦列屏。此地既出伯约那般文武兼资的俊杰，我等更应以至诚相待，莫使良才明珠暗投。',
    wuzhang: '（久久立于原风之中）……渭滨耕者安堵，星灯摇曳不熄。无论旧史如何唏嘘，今夜决不教孔明孤身面对秋风。',
  };

  var CHAPTER_MOODS = [
    '幽燕风雪初起，我等尚在草创之际，更须珍惜每一分民心。',
    '黄天与邪玺之祸初露端倪，行止之间切记守住本心。',
    '旧都虽残、群雄割据，唯行仁义之师方能抚安流离。',
    '天下大势如棋局未明，人谋尽处，方敢仰问天时。',
    '江面风波暗涌，此行关乎九州鼎峙之局，万不可轻进。',
    '益州素思安宁，入城之后当以节制民力为第一要务。',
    '群山雄关虽险，然贤才代兴，兴汉之志绝不会断绝。',
    '秋风渐寒而星灯未熄，我等当并肩护住这份济世初心。',
    '王都近在咫尺，此战所争者非止一姓，乃百年公道。',
    '终局将临，惟愿战火尽歇之后，万家灯火长明不灭。',
  ];

  function buildInfoDialog(town, npcName, styleKey, state) {
    var lore = (TSG.CITY_LORE && TSG.CITY_LORE[town.id]) || town.desc || '此地风物淳厚，值得细细走访。';
    var leader = (state && state.party && state.party[0]) ? state.party[0] : null;
    var leaderName = (leader && leader.name) ? leader.name : '刘备';
    var chIdx = Math.min(CHAPTER_MOODS.length - 1, Math.max(0, (state && state.chapterIdx) || 0));
    if(chIdx===0&&['taoyuan','zhuojun'].includes(town.id)){
      const funded=state?.journey?.villageAid;
      return [{speaker:npcName,text:funded?'新募的乡勇正跟着队伍操练，干粮也备齐了。':'近来村外盗匪出没，市集上的人都盼有人能领头守村。'},
        {speaker:leaderName,text:funded?'多谢乡亲相助。此去定尽力保境安民。':'我去问问，有谁愿同我一道护住乡里。'}];
    }
    var baseRef = TOWN_REFLECTIONS[town.id];
    if (!baseRef) {
      var styleFallback = {
        village: '乡野宁静，最见天下根本。',
        capital: '古都风霜厚重，尤显兴亡之重。',
        mountain: '险关屏护一方，亦考验行军章法。',
        water: '江水浩荡，最宜静观风势变幻。',
      };
      baseRef = (styleFallback[styleKey] || '此地风土令人驻足。') + CHAPTER_MOODS[chIdx];
    }
    var lines = [];
    // P3-1 · 若本城已委任编外太守，优先展示太守民情评价（零战斗加成）
    var govId = (state && state.governors && town && state.governors[town.id]) ? state.governors[town.id] : null;
    if (govId && TSG.getGovernorFlavor) {
      lines.push({ speaker: npcName, text: TSG.getGovernorFlavor(govId) });
    } else {
      lines.push({ speaker: npcName, text: lore });
    }
    // P3-1 · 已占领城池按地域 + 声望/史官倾向展示战后民情动态变迁
    if (state && state.townOwners && town && state.townOwners[town.id] === 'shu' && TSG.TOWN_AFTERMATH_LINES && TSG.getTownRegionKey) {
      var regionKey = TSG.getTownRegionKey(town.id);
      var chData = (TSG.Chronicle && TSG.Chronicle.ensure) ? TSG.Chronicle.ensure(state) : { honest: 0, spin: 0 };
      var isHigh = ((state.reputation || 0) >= 20) || (chData.honest >= chData.spin && (state.reputation || 0) >= 0);
      var pool = (TSG.TOWN_AFTERMATH_LINES[regionKey] && TSG.TOWN_AFTERMATH_LINES[regionKey][isHigh ? 'high' : 'low']) || [];
      if (pool.length > 0) {
        var pickIdx = ((town.id || '').length + (state.chapterIdx || 0)) % pool.length;
        lines.push({ speaker: npcName, text: pool[pickIdx] });
      }
    }
    lines.push({ speaker: leaderName, text: baseRef });
    if (town.freeInn) {
      lines.push({
        speaker: npcName,
        text: '远行辛苦，本处宿屋全免盘缠。几位将军尽可歇脚调息、涤除行旅寒瘴，乡亲们早已备好了热粥与干草。',
      });
    }
    return lines;
  }

  function buildHintDialog(town, npcName, styleKey, state) {
    var found = !!(state && state.townHiddenFound && state.townHiddenFound[town.id]);
    var patrols = {
      village: {
        report: '村口木栅与东坡林道今早刚巡过一遍，眼下无贼踪扰民。乡亲们在驿道旁晒着粮草，只盼义军平安凯旋。',
        tip: '对了将军，村北角老屋旁草丛里似乎遗落着一只补给匣，不妨去看看，或许能派上用场。',
        done: '角落里的补给匣已经被将军收妥了？如此便好，免得夜里招来山雀与野鼠糟蹋粮药。',
      },
      capital: {
        report: '内外宫墙与东西坊市皆已增设更哨，城中士民虽仍观望时局，倒也未再起喧哗。铁匠铺与军府今夜照常灯明。',
        tip: '禀将军，皇城北墙僻角砖缝下常有前朝遗落的私藏军资，巡卒不便擅动，将军不妨亲自去瞧瞧。',
        done: '北角砖缝下的旧藏已由将军接管，卑职这便记入军册，免得闲杂人等再靠近窥伺。',
      },
      mountain: {
        report: '关楼烽燧与两侧峭壁栈道皆已逐一核验，山风骤紧，夜间寒露重，出关前务必先在宿屋补齐兵粮与伤药。',
        tip: '崖壁转角背风处藏着一具昔年守军留下的行军秘匣，位置隐蔽，将军巡城时时不妨细看。',
        done: '崖角那具旧匣既已取出，想必也能替三军添几分底气。卑职继续守望关道，随时听候调遣！',
      },
      water: {
        report: '水门铁链与渡口泊船今晨皆已查点，江雾散得慢，舟师哨卒正盯紧上下游帆影，城内坊市照常开张。',
        tip: '将军留心：北面水渠尽头岸石边似有一只封蜡铜匣，许是往来商旅慌乱遗落，沿岸寻寻便知。',
        done: '渠畔那只封蜡匣子已经收走了？眼下水路平顺，将军若要出海图谋大局，不妨再逛逛酒馆听听风声。',
      },
      town: {
        report: '本城四门守备严整，市井商旅往来有序。若有要事，可赴府邸或酒馆详问。',
        tip: '城角墙根处似有前任留下的旧补给匣，仔细找找或有收获。',
        done: '城角旧匣既已妥善收存，城中便再无遗留秘物。将军请自便！',
      },
      pass: {
        report: '雄关险隘，日夜烽堠不断。军士皆枕戈待旦，以防敌军突袭关门。',
        tip: '关墙内侧石隙间偶见旧军遗匣，巡查至此不妨探看一番。',
        done: '关墙旧匣已经取出，守军士气大振。愿将军旗开得胜！',
      },
    };
    var cfg = patrols[styleKey] || patrols.village;
    var outLines = [
      { speaker: npcName, text: cfg.report },
      { speaker: npcName, text: found ? cfg.done : cfg.tip },
    ];
    // P2-18: 主动提示隐藏工坊石灯与桃园古井线索
    if (town && town.id === 'taoyuan' && TSG.ReedLake && typeof TSG.ReedLake.getHint === 'function') {
      var rlHint = TSG.ReedLake.getHint(state);
      if (rlHint) outLines.push({ speaker: npcName, text: rlHint });
    } else if (town && TSG.Workshop && typeof TSG.Workshop.getHint === 'function') {
      var wsHint = TSG.Workshop.getHint(town.id, state);
      if (wsHint) outLines.push({ speaker: npcName, text: wsHint });
    }
    return outLines;
  }

  let folk;
  function townFace(ctx,name,person,x,y,size) {
    if(!name || name==='旁白' || typeof Image==='undefined')return false;
    if (!folk) {folk=new Image();folk.src='assets/portraits/town_folk.png';}
    if (!folk.naturalWidth || (person && !person._useVariant && !/^npc_|^arch_/.test(person.id)))return false;
    if(person?.id && !person.id.startsWith('arch_') && TSG.Assets?.getPortrait?.(person.id))return false;
    const roles=[/村老|长者|老人|村长|里正|长老|老丈/,/老妇|婆婆|老妪/,/农夫|乡亲|佃户|村民/,/织户|织女|姑娘|阿妹|少女/,/商|掌柜|店主/,/女店|老板娘/,/铁匠|工匠/,/哨|守|巡/,/史官|军师|幕僚|先生/,/书生|学子/,/使|驿|信/,/兵|将|军|校尉/,/船|渔/,/童|小儿/,/医|郎中/,/妇|大嫂/];
    let n=roles.findIndex(re=>re.test(name));
    if(n<0)n=person?.archetype?.includes('general')?11:[8,9,10,4,2][name.charCodeAt(0)%5];
    const w=folk.naturalWidth/4,h=folk.naturalHeight/4;
    ctx.drawImage(folk,w*(n%4)+2,h*Math.floor(n/4)+2,w-4,h-4,x,y,size,size);
    ctx.strokeStyle='#ba9555';ctx.strokeRect(x+.5,y+.5,size-1,size-1);
    return true;
  }

  function resolveNpcPortrait(speaker, town, state) {
    if (!speaker) return null;
    const guest=TSG.TownGuests?.find(speaker);
    if(guest)return guest;
    if (TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function') {
      var rcById = TSG.RosterCatalog.getById(speaker);
      var rcByName = (!rcById && TSG.RosterCatalog.getByName) ? TSG.RosterCatalog.getByName(speaker) : null;
      var rcHit = rcById || rcByName;
      if (rcHit && rcHit.roleTier !== 'L1') {
        return {
          id: rcHit.id,
          name: rcHit.name,
          faction: rcHit.faction || 'qun',
          archetype: rcHit.archetype || 'arch_commoner',
          variantSeed: rcHit.variantSeed || 1,
          _useVariant: true,
        };
      }
    }
    if (TSG.Assets && typeof TSG.Assets.resolveSpeaker === 'function') {
      var found = TSG.Assets.resolveSpeaker(speaker);
      if (found) return found;
    }
    if (TSG.GENERALS) {
      var gKeys = Object.keys(TSG.GENERALS);
      for (var gi = 0; gi < gKeys.length; gi++) {
        if (TSG.GENERALS[gKeys[gi]].name === speaker) {
          return TSG.GENERALS[gKeys[gi]];
        }
      }
    }
    if (speaker === '旁白' || speaker === '系统' || speaker === '调查' || speaker === '发现私藏') return null;
    var archMap = {
      '村中老者': 'arch_commoner',
      '渡口老渔翁': 'arch_commoner',
      '宿屋掌柜': 'arch_commoner',
      '酒馆掌柜': 'arch_commoner',
      '京都学士': 'arch_scribe',
      '郡中长老': 'arch_civil_official',
      '守关校尉': 'arch_general_light',
      '巡城甲士': 'arch_general_light',
      '哨兵队长': 'arch_general_light',
      '巡林乡勇': 'arch_general_light',
      '水师哨卒': 'arch_general_light',
      '禁卫军官': 'arch_general_light',
      '山寨老卒': 'arch_general_old',
    };
    var arch = archMap[speaker] || 'arch_commoner';
    var tid = (town && town.id) || 'town';
    var owner = (state && state.townOwners && state.townOwners[tid]) || 'qun';
    var seed = (TSG.PortraitVariants && TSG.PortraitVariants.computeHash)
      ? (TSG.PortraitVariants.computeHash(tid + '_' + speaker, 0) % 9973) + 1
      : ((tid.length * 31 + speaker.length * 17) % 997) + 1;
    return {
      id: 'npc_' + tid + '_' + speaker,
      name: speaker,
      faction: owner,
      archetype: arch,
      variantSeed: seed,
      _useVariant: true,
    };
  }

  TSG.TownWalkScene = {
    resolveNpcPortrait: resolveNpcPortrait,
    state: null,
    town: null,
    styleKey: 'village',
    biomeKey: 'north_plains',
    biomeTheme: null,
    landmarkId: 'oath_stele',
    layout: LAYOUTS.village,
    LAYOUTS: LAYOUTS,
    getTownStyle: getTownStyle,
    px: 11,
    py: 12,
    fromX: 11,
    fromY: 12,
    toX: 11,
    toY: 12,
    dir: 'up',
    stepFrame: 0,
    moving: false,
    moveProgress: 0,
    moveDuration: 0.145,
    trail: [],
    mode: 'explore', // explore, dialog, service
    dialogQueue: [],
    afterDialog: null,
    npcs: [],

    enter: function (gameState, town, keepPos) {
      this.state = gameState;
      this.town = town;
      this.arrivalUntil = keepPos ? 0 : Date.now()+2200;
      if(!folk && typeof Image!=='undefined'){folk=new Image();folk.src='assets/portraits/town_folk.png';}
      this.styleKey = getTownStyle(town);
      this.biomeKey = (TSG.getTownBiome ? TSG.getTownBiome(town) : ((town && town.biome) || 'north_plains'));
      this.biomeTheme = (TSG.CITY_BIOMES && TSG.CITY_BIOMES[this.biomeKey]) || (TSG.CITY_BIOMES && TSG.CITY_BIOMES.north_plains) || null;
      this.landmarkId = (town && town.landmark_id) || (this.biomeTheme && this.biomeTheme.defaultLandmark) || 'oath_stele';
      this.layout = LAYOUTS[this.styleKey] || LAYOUTS.village;
      this.lodging=lodgings[town.id];
      if(this.lodging){
        const x=this.layout.map[2].indexOf('3'),map=this.layout.map.slice();
        map[3]=map[3].slice(0,x)+'D'+map[3].slice(x+1);
        this.layout={...this.layout,map,doors:{...this.layout.doors,[x+',3']:{id:'visit',label:this.lodging.name,mode:'visit'}}};
      }
      if (!keepPos) {
        this.px = this.layout.spawn.x;
        this.py = this.layout.spawn.y;
        this.fromX = this.px; this.fromY = this.py;
        this.toX = this.px; this.toY = this.py;
        this.dir = 'up';
        this.trail = [];
        for (var i = 1; i <= 4; i++) {
          this.trail.push({ x: this.px, y: this.py, prevX: this.px, prevY: this.py, dir: 'up' });
        }
      }
      this.moving = false;
      this.moveProgress = 0;
      this.mode = 'explore';
      this.lake = null;
      this.workshop = null;
      if (!keepPos && gameState && town && town.id) {
        gameState.townVisitCounts = (gameState.townVisitCounts && typeof gameState.townVisitCounts === 'object' && !Array.isArray(gameState.townVisitCounts))
          ? gameState.townVisitCounts : {};
        gameState.townVisitCounts[town.id] = (gameState.townVisitCounts[town.id] || 0) + 1;
        var ownTW = (gameState.townOwners && gameState.townOwners[town.id]) || town.defaultOwner;
        if (ownTW === gameState.factionId) gameState.lastTownId = town.id;
      }
      var self = this;
      var hasCompanion = !!(gameState && Array.isArray(gameState.party) && gameState.party.length >= 2);
      this.npcs = this.layout.npcs.filter(function (n) { return n.kind !== 'banter' || hasCompanion; }).map(function (n) {
        var lines = null;
        var txt = '';
        if (n.kind === 'info') {
          lines = buildInfoDialog(town, n.name, self.styleKey, gameState);
          // Luxury #3 · 18 主城酒馆战前/战后差异化正史情报（TSG.TAVERN_INTEL）
          var intelRow = (town && TSG.TAVERN_INTEL) ? TSG.TAVERN_INTEL[town.id] : null;
          var ownedByShu = !!(town && gameState && gameState.townOwners && gameState.townOwners[town.id] === 'shu');
          if (intelRow && lines && lines.length > 0) {
            var intelTxt = ownedByShu ? intelRow.after : intelRow.before;
            if (intelTxt) lines = lines.concat([{ speaker: n.name, text: intelTxt }]);
          } else {
            // #25 · 郡县易帜兜底
            var chNow = (gameState && typeof gameState.chapterIdx === 'number') ? gameState.chapterIdx : 0;
            if (ownedByShu && chNow >= 2 && lines && lines.length > 0 && town.id !== 'taoyuan' && town.id !== 'zhuojun') {
              var civicNote = chNow >= 6
                ? '（街市安稳）自季汉旌旗立于城头，税赋减轻，商旅渐复旧观。'
                : '（易帜新象）城头已换季汉旗号，军纪严明，百姓得以安耕。';
              lines = lines.concat([{ speaker: n.name, text: civicNote }]);
            }
          }
          txt = lines[0].text;
        } else if (n.kind === 'hint') {
          lines = buildHintDialog(town, n.name, self.styleKey, gameState);
          txt = lines[0].text;
        } else {
          txt = '主公若想听听诸位同僚对当前局势的看法，随时找我一叙！';
        }
        return { x: n.x, y: n.y, name: n.name, color: n.color, kind: n.kind, dir: n.dir || 'down', text: txt, dialogLines: lines };
      });
      // 桃园村招募张飞 / 涿郡招募关羽（仅在尚未结识时动态出现）
      gameState.recruitedBrothers = gameState.recruitedBrothers || { zhangfei: false, guanyu: false, oathDone: false };
      var rb = gameState.recruitedBrothers;
      var hasUnit = function (gid) {
        var pool = (gameState.party || []).concat(gameState.reserves || []);
        return pool.some(function (u) { return u && u.id === gid; });
      };
      if (town && town.id === 'taoyuan' && !rb.zhangfei && !hasUnit('zhangfei')) {
        this.npcs.push({
          x: 11, y: 9, name: '张飞', color: '#1f6f3c', kind: 'recruit_zhangfei', dir: 'down',
          generalId: 'zhangfei', unit: { id: 'zhangfei', color: '#1f6f3c', accent: '#222222' },
          text: '俺姓张名飞，字翼德！',
        });
      }
      if (town && town.id === 'zhuojun' && !rb.guanyu && !hasUnit('guanyu')) {
        this.npcs.push({
          x: 14, y: 11, name: '关羽', color: '#2ea043', kind: 'recruit_guanyu', dir: 'down',
          generalId: 'guanyu', unit: { id: 'guanyu', color: '#2ea043', accent: '#ff5252' },
          text: '关某愿随玄德兄同行！',
        });
      }
      // TASK-26.1 · 桃园/涿郡乡民互动小任务 NPC
      // 为村镇/驿传任务优先使用独立安全街面坐标，避免抢占本土名士 rosterSlots
      var questExtraSlots = [{ x: 6, y: 10 }, { x: 15, y: 10 }, { x: 8, y: 11 }, { x: 13, y: 11 }, { x: 4, y: 10 }, { x: 17, y: 10 }];
      var pickQuestSlot = function (selfRef) {
        var doorsQ = (selfRef.layout && selfRef.layout.doors) || {};
        var poolQ = questExtraSlots.concat((selfRef.layout && selfRef.layout.rosterSlots) || []);
        return poolQ.find(function (c) {
          return c && selfRef.isWalkable(c.x, c.y) && !doorsQ[c.x + ',' + c.y] && !selfRef.npcs.some(function (n) { return n.x === c.x && n.y === c.y; });
        });
      };
      if (Array.isArray(TSG.VILLAGE_QUESTS) && town && town.id) {
        var selfVQ = this;
        var doorsVQ = (selfVQ.layout && selfVQ.layout.doors) || {};
        TSG.VILLAGE_QUESTS.forEach(function (vq) {
          if (!vq || vq.townId !== town.id) return;
          var qx = vq.x, qy = vq.y;
          if (!selfVQ.isWalkable(qx, qy) || doorsVQ[qx + ',' + qy] || selfVQ.npcs.some(function (n) { return n.x === qx && n.y === qy; })) {
            var alt = pickQuestSlot(selfVQ);
            if (alt) { qx = alt.x; qy = alt.y; }
          }
          selfVQ.npcs.push({
            x: qx, y: qy, name: vq.npcName, color: '#C8A252', kind: 'village_quest', dir: 'down',
            questId: vq.id, role: vq.role || 'elder', text: (vq.dialog && vq.dialog[0] && vq.dialog[0].text) || '',
          });
        });
      }
      // 经典 FC 送信/驿传小流程 NPC（仅挂于独立空位，不挤占本土名士 rosterSlots）
      if (Array.isArray(TSG.ERRAND_QUESTS) && town && town.id && gameState) {
        var selfEQ = this;
        var eqMap = gameState.errandQuests || (gameState.errandQuests = {});
        var curChEQ = typeof gameState.chapterIdx === 'number' ? gameState.chapterIdx : 0;
        TSG.ERRAND_QUESTS.forEach(function (eq) {
          if (!eq || curChEQ < (eq.chapterMin || 0)) return;
          var stEQ = eqMap[eq.id] || 'open';
          var isGiver = (eq.fromTown === town.id && stEQ !== 'done');
          var isReceiver = (eq.toTown === town.id && stEQ === 'accepted');
          if (!isGiver && !isReceiver) return;
          var slotEQ = pickQuestSlot(selfEQ);
          if (!slotEQ) return;
          selfEQ.npcs.push({
            x: slotEQ.x, y: slotEQ.y,
            name: isReceiver ? eq.receiverName : eq.giverName,
            color: isReceiver ? '#7dffab' : '#ffd85a',
            kind: isReceiver ? 'errand_receiver' : 'errand_giver',
            dir: 'down',
            errandId: eq.id,
            text: eq.title,
          });
        });
      }
      // 若队伍有第二名武将，用其配色装饰随军幕僚NPC
      if (gameState.party && gameState.party[1]) {
        var p1 = gameState.party[1];
        this.npcs.forEach(function (n) {
          if (n.kind === 'banter') {
            n.name = p1.name;
            n.color = p1.color || '#ffd85a';
            n.unit = p1;
          }
        });
      }
      const visitor=TSG.TownGuests?.visitors.find(g=>g.town===town.id&&gameState.chapterIdx>=g.chapters[0]&&gameState.chapterIdx<=g.chapters[1]);
      if(visitor && !TSG.CampaignRoute?.retired(gameState,visitor.id)){
        const spot=pickQuestSlot(this);
        if(spot)this.npcs.push({...spot,kind:'visitor',rosterId:visitor.id,name:visitor.name,color:visitor.color,roleLabel:visitor.roleLabel});
      }
      // Task 16.2 · 挂载 244 人正史名册 L2–L4 本土人物至城池安全空位
      if (TSG.TownRosterNPCs && typeof TSG.TownRosterNPCs.getActiveTownNPCs === 'function' && town && town.id) {
        var rosterSlots = this.layout.rosterSlots || [];
        var activeLocals = TSG.TownRosterNPCs.getActiveTownNPCs(town.id, gameState, rosterSlots.length || 3);
        for (var rli = 0; rli < activeLocals.length; rli++) {
          var loc = activeLocals[rli];
          if(this.npcs.some(n=>n.rosterId===loc.id))continue;
          if(TSG.isSpeakerDeceased?.(loc.name,gameState)||TSG.CampaignRoute?.retired(gameState,loc.id))continue;
          if(Object.values(lodgings).some(r=>r.id===loc.id)&&((this.lodging?.id===loc.id&&gameState.chapterIdx>=this.lodging.chapter)||gameState.party.concat(gameState.reserves||[]).some(u=>u.id===loc.id)))continue;
          var chosenSlot = null;
          for (var si = 0; si < rosterSlots.length; si++) {
            var cand = rosterSlots[si];
            if (!cand) continue;
            if (cand.x === this.px && cand.y === this.py) continue;
            var occ = this.npcs.some(function (en) { return en.x === cand.x && en.y === cand.y; });
            if (occ) continue;
            if (!this.isWalkable(cand.x, cand.y)) continue;
            chosenSlot = cand;
            break;
          }
          if (!chosenSlot) break;
          this.npcs.push({
            x: chosenSlot.x,
            y: chosenSlot.y,
            name: loc.name,
            color: loc.color || '#C8A252',
            kind: 'roster_local',
            rosterId: loc.id,
            roleLabel: loc.roleLabel || '本土名士',
            faction: loc.faction || 'qun',
            archetype: loc.archetype || 'arch_commoner',
            variantSeed: loc.variantSeed || 1,
            text: loc.line,
          });
        }
      }
      if (gameState && gameState.governors && town && gameState.governors[town.id] && TSG.Roster && TSG.Roster.markSeen) {
        TSG.Roster.markSeen(gameState, gameState.governors[town.id]);
      }
      // agy #4 & #17 · 统一进城叙事优先级调度（每次进城至多触发 1 条：伏笔 > POV 外传 > 群星对话 > 五虎列传；
      // 若我军重伤回城补给（均兵<55%），不强制打断补给节奏，待休整后再次进城或对话触发）
      var partyInjured = false;
      if (gameState && Array.isArray(gameState.party) && gameState.party.length > 0) {
        var hpSum = 0, maxSum = 0;
        for (var pi = 0; pi < gameState.party.length; pi++) {
          hpSum += Math.max(0, gameState.party[pi].soldiers || 0);
          maxSum += Math.max(1, gameState.party[pi].maxSoldiers || 1);
        }
        partyInjured = (hpSum / maxSum) < 0.55;
      }
      var triggeredTownNarrative = false;
      if (gameState && town && town.id && TSG.triggerForeshadowForTown) {
        var fsHit = TSG.triggerForeshadowForTown(gameState, town.id);
        if (fsHit && fsHit.text) {
          this.playDialog([{ speaker: fsHit.speaker || '军报', text: fsHit.text }]);
          triggeredTownNarrative = true;
        }
      }
      // #17 · 历史人物陨落后的生者悼念/遗志连锁台词（每故将至多触发 1 次，严格正史克制）
      if (!triggeredTownNarrative && !partyInjured && !keepPos && this.mode === 'explore' && gameState && gameState.storyState && gameState.storyState.flags) {
        var sfM = gameState.storyState.flags;
        gameState.seenMemorials = gameState.seenMemorials || {};
        var partyIdsM = (gameState.party || []).map(function (g) { return g && g.id; });
        var memorials = [
          { flag: 'dead_pang_tong', key: 'mem_pangtong', spId: 'liubei', speaker: '刘备', text: '落凤坡一别，士元再不能同议进蜀之策。吾辈当守其志，不负贤才。' },
          { flag: 'dead_guan_yu', key: 'mem_guanyu', spId: 'liubei', speaker: '刘备', text: '云长既逝，桃园旧盟已缺一角。今日整军西望，惟愿不堕当年初誓。' },
          { flag: 'dead_zhang_fei', key: 'mem_zhangfei', spId: 'zhugeliang', speaker: '诸葛亮', text: '翼德将军忠勇一生，竟陨于营帐。军中上下当戒骄戒躁，慎之又慎。' },
          { flag: 'dead_zhao_yun', key: 'mem_zhaoyun', spId: 'zhugeliang', speaker: '诸葛亮', text: '子龙久历战阵，临终犹念北伐大计。斯人已去，汉室又折一柱。' },
          { flag: 'dead_zhuge_liang', key: 'mem_zhugeliang', spId: 'jiangwei', speaker: '姜维', text: '丞相星落五丈原，遗书犹在案头。维虽不才，敢不竭力以继北伐之志！' },
        ];
        for (var mi = 0; mi < memorials.length; mi++) {
          var mm = memorials[mi];
          if (sfM[mm.flag] && !gameState.seenMemorials[mm.key] && partyIdsM.indexOf(mm.spId) >= 0) {
            gameState.seenMemorials[mm.key] = true;
            this.playDialog([{ speaker: mm.speaker, text: mm.text }]);
            triggeredTownNarrative = true;
            break;
          }
        }
      }
      this.deferredNarrative = null;
      this.narrativeConfirm = null;
      this.narrativeConfirmIdx = 0;
      if (!triggeredTownNarrative && !partyInjured && !keepPos && this.mode === 'explore' && gameState && town && town.id) {
        var candidates = [];
        var povHit = (TSG.POVStories && TSG.POVStories.peekForTown) ? TSG.POVStories.peekForTown(gameState, town.id) : null;
        if (povHit && Array.isArray(povHit.beats) && povHit.beats.length > 0) {
          candidates.push({
            kind: 'pov',
            title: povHit.title || '外传密报',
            beats: povHit.beats,
            onConsume: function () { TSG.POVStories.markSeen(gameState, povHit); },
          });
        }
        var starHit = (TSG.AllstarDialogues && TSG.AllstarDialogues.peekForTown) ? TSG.AllstarDialogues.peekForTown(gameState, town.id) : null;
        if (starHit && Array.isArray(starHit.beats) && starHit.beats.length > 0) {
          candidates.push({
            kind: 'allstar',
            title: starHit.title || '群星对谈',
            beats: starHit.beats,
            onConsume: function () { TSG.AllstarDialogues.markSeen(gameState, starHit); },
          });
        }
        var heroStoryPreview = (TSG.peekHeroStoryForTown) ? TSG.peekHeroStoryForTown(gameState, town.id) : null;
        if (heroStoryPreview) {
          candidates.push({
            kind: 'heroStory',
            title: heroStoryPreview.title || '五虎列传',
            run: function () { TSG.tryTriggerHeroStoryForTown(TSG.Game, gameState, town.id); },
          });
        }
        var pendingItem = (TSG.NarrativeQueue && TSG.NarrativeQueue.pickHighest)
          ? TSG.NarrativeQueue.pickHighest(candidates)
          : (candidates[0] || null);
        if (pendingItem) {
          this.promptDeferredNarrative(pendingItem);
          triggeredTownNarrative = true;
        }
      }
      if (TSG.Journey && !keepPos) TSG.Journey.visit(this);
      if (TSG.Audio) TSG.Audio.playBGM('town');
    },

    // TASK-32.2 · 进城轻量确认条：避免强制打断回城补给，选否保留在城内军帐 NPC 处随时触发
    promptDeferredNarrative: function (item) {
      if (!item) return;
      this.narrativeConfirm = item;
      this.narrativeConfirmIdx = 0;
      this.mode = 'narrativeConfirm';
    },

    deferNarrativeToCampNpc: function (item) {
      if (!item) return;
      this.deferredNarrative = item;
      this.narrativeConfirm = null;
      this.mode = 'explore';
      var exists = (this.npcs || []).some(function (n) { return n && n.kind === 'camp_herald'; });
      if (!exists && Array.isArray(this.npcs)) {
        var hx = Math.max(2, (this.px || 8) - 2);
        var hy = Math.max(2, (this.py || 8) - 1);
        var doorsMap = (this.layout && this.layout.doors) || {};
        var selfDefer = this;
        var isOccupied = function (tx, ty) {
          if (doorsMap[tx + ',' + ty]) return true;
          return (selfDefer.npcs || []).some(function (n) { return n && n.x === tx && n.y === ty; });
        };
        if ((typeof this.isWalkable === 'function' && !this.isWalkable(hx, hy)) || isOccupied(hx, hy)) {
          var offsets = [[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1],[-2,0],[2,0],[0,-2],[0,2]];
          for (var oi = 0; oi < offsets.length; oi++) {
            var cx = (this.px || 8) + offsets[oi][0];
            var cy = (this.py || 8) + offsets[oi][1];
            if ((typeof this.isWalkable !== 'function' || this.isWalkable(cx, cy)) && !isOccupied(cx, cy)) {
              hx = cx; hy = cy; break;
            }
          }
        }
        this.npcs.push({
          x: hx, y: hy, dir: 'down', kind: 'camp_herald',
          name: '军帐传令官', label: '报', portraitId: 'jianyon',
        });
      }
      if (TSG.Game && TSG.Game.toast) {
        TSG.Game.toast('已保留【' + (item.title || '军帐密报') + '】，可在城内「军帐传令官」处随时查看');
      }
    },

    runNarrativeItem: function (item) {
      if (!item) return;
      this.narrativeConfirm = null;
      this.deferredNarrative = null;
      this.mode = 'explore';
      if (typeof item.onConsume === 'function') item.onConsume();
      if (typeof item.run === 'function') {
        item.run();
      } else if (Array.isArray(item.beats) && item.beats.length > 0) {
        this.playDialog(item.beats.map(line=>({...line,storyCast:true})),()=>{
          TSG.Save?.save?.('auto',this.state);
        });
      }
    },

    playDialog: function (lines, afterFn) {
      if (!lines || !lines.length) { if (afterFn) afterFn(); return; }
      this.dialogQueue = (TSG.Director && TSG.Director.prepareLines)
        ? TSG.Director.prepareLines(lines, this.state)
        : (TSG.sanitizeDialogLines ? TSG.sanitizeDialogLines(lines, this.state) : lines.slice());
      if(!this.dialogQueue.length){afterFn?.();return;}
      this.talkLetters=0;this.talkFreeze=Date.now();
      this.afterDialog = afterFn || null;
      this.mode = 'dialog';
    },

    getTile: function (x, y) {
      var m = this.layout.map;
      if (y < 0 || y >= m.length || x < 0 || x >= m[0].length) return '#';
      return m[y][x];
    },

    isWalkable: function (x, y) {
      var ch = this.getTile(x, y);
      if (ch === '#' || ch === 'W' || ch === '1' || ch === '2' || ch === '3' || ch === '4' || ch === '5' ||
          ch === 'T' || ch === '~' || ch === '^') return false;
      for (var i = 0; i < this.npcs.length; i++) if (this.npcs[i].x === x && this.npcs[i].y === y) return false;
      return true;
    },

    openService: function (doorMode) {
      if(doorMode==='visit'){
        const s=this.state,room=this.lodging,g=TSG.GENERALS[room.id];
        const absent=TSG.isSpeakerDeceased?.(g.name,s)?g.name+'已故，故居仍留着旧日陈设。':
          s.party.some(u=>u.id===room.id)?g.name+'已随军同行，屋中无人。':
          s.reserves?.some(u=>u.id===room.id)?g.name+'已在营中候命。':'';
        if(absent){
          this.playDialog([{speaker:'旁白',text:absent}]);return;
        }
        if(s.chapterIdx<room.chapter||s.townOwners[this.town.id]!==s.factionId){
          this.playDialog([{speaker:'旁白',text:room.name+'的主人外出未归。第'+(room.chapter+1)+'章起，待此地安定再来寻访。'}]);return;
        }
        TSG.Camp?.invite(this,room);return;
      }
      if (doorMode === 'inn') {
        if (TSG.Journey && TSG.Journey.inn(this)) return;
        var restCheck = TSG.needsInnRest ? TSG.needsInnRest(this.state) : { needed: true };
        if (!restCheck.needed) {
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
          this.playDialog([{ speaker: '宿屋掌柜', text: restCheck.reason || '您已经不需要休息了。' }]);
          return;
        }
        var cost = this.town.freeInn ? 0 : Math.max(40, this.town.tier * 35);
        if (cost > 0 && this.state.gold < cost) {
          this.playDialog([{ speaker: '宿屋掌柜', text: '黄金不足！住店休整需要 ' + cost + ' 金。' }]);
          return;
        }
        if (cost > 0) TSG.changeGold(this.state, -cost, '城务');
        this.state.party.forEach(function (g) { g.soldiers = g.maxSoldiers; g.wounded = false; });
        (this.state.reserves || []).forEach(function (g) { if (g) { g.soldiers = g.maxSoldiers; g.wounded = false; } });
        var st = this.state.party.find(function (g) { return g.id === TSG.TownWalkScene.state.strategistId; }) || this.state.party[0];
        this.state.sp = TSG.getMaxSP(st, this.state);
        var cleansed = TSG.cleanseCaveDebuffs ? TSG.cleanseCaveDebuffs(this.state) : 0;
        if (TSG.Audio) {
          if (TSG.Audio) TSG.Audio.playSFX('innRest');
          if (cleansed) TSG.Audio.playSFX('purify');
        }
        var innMsg = this.town.freeInn ? '乡亲免费招待！全军兵力与策略点已回满。' : ('全军休整完毕（-' + cost + 'G），兵力与策略点已回满！');
        if (cleansed) innMsg += '同时为你驱散了身上的地宫诅咒！';
        this.playDialog([{ speaker: '宿屋掌柜', text: innMsg }]);
        return;
      }
      if (doorMode === 'tavern') {
        var rm = this.town.rumor || '听说多探迷宫、多找角落秘宝，能大大提升攻城胜算！';
        var tLines = TSG.Journey ? TSG.Journey.tavern(this.state, this.town, rm) : [{ speaker: '酒馆掌柜', text: rm }];
        var capHint = (TSG.getWildCaptureTavernRumor && this.town) ? TSG.getWildCaptureTavernRumor(this.town.id, this.state) : null;
        if (capHint && capHint.rumor) {
          tLines = tLines.concat([{ speaker: '酒馆掌柜', text: '【在野风闻】' + capHint.rumor }]);
        }
        this.playDialog(tLines);
        return;
      }
      if (doorMode === 'fastTravel') {
        var ftGate = TSG.getFastTravelUnlockStatus ? TSG.getFastTravelUnlockStatus(this.state) : { unlocked: false, reason: '驿道未通：当前战局尚未开通官驿传送（需推进主线章节解锁）。' };
        if (!ftGate.unlocked) {
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
          this.playDialog([{ speaker: '驿丞', text: ftGate.reason }]);
          return;
        }
      }
      this.mode = 'service';
      TSG.TownScene.enter(this.state, this.town, true);
      if (doorMode === 'shop') { TSG.TownScene.mode = 'shop'; TSG.TownScene.subIdx = 0; }
      else if (doorMode === 'fastTravel') { TSG.TownScene.mode = 'fastTravel'; TSG.TownScene.subIdx = 0; }
      else { TSG.TownScene.mode = 'menu'; TSG.TownScene.idx = 0; }
    },

    checkHiddenSpot: function (tx, ty) {
      if (this.getTile(tx, ty) !== 'H') return false;
      this.state.townHiddenFound = this.state.townHiddenFound || {};
      if (this.state.townHiddenFound[this.town.id]) {
        this.playDialog([{ speaker: '调查', text: '角落里已经搜刮干净了。' }]);
        return true;
      }
      this.state.townHiddenFound[this.town.id] = true;
      var gold = 140 + (this.town.tier || 1) * 90;
      TSG.changeGold(this.state, gold, '城务');
      this.state.items.chixindan = (this.state.items.chixindan || 0) + 1;
      this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 };
      this.state.stats.treasuresFound = (this.state.stats.treasuresFound || 0) + 1;
      if (TSG.Audio) TSG.Audio.playSFX('treasure');
      TSG.checkAchievements(this.state);
      this.playDialog([{ speaker: '发现私藏', text: '在' + this.town.name + '墙角发现隐秘补给！获得黄金 ' + gold + ' 与「赤心丹」×1！' }]);
      return true;
    },

    tryMove: function (dx, dy, dirName) {
      if (this.mode !== 'explore' || this.moving) return false;
      this.dir = dirName;
      var nx = this.px + dx, ny = this.py + dy;
      if (!this.isWalkable(nx, ny)) return false;
      var newTrail = [{ x: this.px, y: this.py, prevX: this.trail[0] ? this.trail[0].x : this.px, prevY: this.trail[0] ? this.trail[0].y : this.py, dir: dirName }];
      for (var i = 0; i < 3; i++) {
        var cur = this.trail[i], nxt = this.trail[i + 1];
        if (cur) newTrail.push({ x: cur.x, y: cur.y, prevX: nxt ? nxt.x : cur.x, prevY: nxt ? nxt.y : cur.y, dir: cur.dir || dirName });
      }
      this.trail = newTrail;
      this.fromX = this.px; this.fromY = this.py;
      this.toX = nx; this.toY = ny;
      this.moving = true;
      this.moveProgress = 0;
      this.stepFrame++;
      if (TSG.Audio) TSG.Audio.playSFX('step');
      return true;
    },

    finishStep: function () {
      this.px = this.toX; this.py = this.toY;
      this.fromX = this.px; this.fromY = this.py;
      this.moving = false;
      var ch = this.getTile(this.px, this.py);
      if (ch === 'E') {
        TSG.Game.exitTown();
        return;
      }
      var door = this.layout.doors[this.px + ',' + this.py];
      if (door) {
        this.openService(door.mode);
        return;
      }
      if (ch === 'H') {
        this.checkHiddenSpot(this.px, this.py);
      }
    },

    interactWithNpc: function (npc) {
      if (!npc) return false;
      if (TSG.Journey && TSG.Journey.greet(this,npc)) return true;
      // 1226-Debug Item 14 · 交互时 NPC 自动转向面向玩家
      if (this.dir === 'left') npc.dir = 'right';
      else if (this.dir === 'right') npc.dir = 'left';
      else if (this.dir === 'up') npc.dir = 'down';
      else if (this.dir === 'down') npc.dir = 'up';
      if (npc.kind === 'camp_herald' && this.deferredNarrative) {
        var dn = this.deferredNarrative;
        this.runNarrativeItem(dn);
        return true;
      }
      if (npc.kind === 'errand_giver' || npc.kind === 'errand_receiver') {
        var selfEqI = this;
        var eqDef = (TSG.ERRAND_QUESTS || []).find(function (x) { return x.id === npc.errandId; });
        if (!eqDef) return false;
        this.state.errandQuests = this.state.errandQuests || {};
        var curSt = this.state.errandQuests[eqDef.id] || 'open';
        if (npc.kind === 'errand_giver') {
          if (curSt === 'accepted') {
            this.playDialog([{ speaker: eqDef.giverName, text: '书信已托付于足下，烦请送交 ' + eqDef.receiverName + '。' }]);
            return true;
          }
          this.playDialog(eqDef.acceptLines || [], function () {
            selfEqI.state.errandQuests[eqDef.id] = 'accepted';
            if (TSG.Audio) TSG.Audio.playSFX('confirm');
            if (TSG.Game && TSG.Game.toast) TSG.Game.toast('已受托送信【' + eqDef.title + '】→ 前往 ' + (TSG.TOWNS && TSG.TOWNS[eqDef.toTown] ? TSG.TOWNS[eqDef.toTown].name : eqDef.toTown));
          });
          return true;
        }
        if (npc.kind === 'errand_receiver' && curSt === 'accepted') {
          this.playDialog(eqDef.deliverLines || [], function () {
            selfEqI.state.errandQuests[eqDef.id] = 'done';
            if (TSG.changeGold) TSG.changeGold(selfEqI.state, eqDef.rewardGold || 100, '驿传');
            else selfEqI.state.gold = (selfEqI.state.gold || 0) + (eqDef.rewardGold || 100);
            if (eqDef.rewardItem) {
              selfEqI.state.items = selfEqI.state.items || {};
              selfEqI.state.items[eqDef.rewardItem] = (selfEqI.state.items[eqDef.rewardItem] || 0) + 1;
            }
            if (eqDef.chronicleNote && selfEqI.state.chronicle && Array.isArray(selfEqI.state.chronicle.entries)) {
              selfEqI.state.chronicle.entries.push({
                id: 'errand_' + eqDef.id,
                title: '驿传 · ' + eqDef.title,
                text: eqDef.chronicleNote,
                honestText: eqDef.chronicleNote,
                honest: true,
              });
            }
            selfEqI.npcs = (selfEqI.npcs || []).filter(function (itemN) { return itemN !== npc; });
            if (TSG.Save && TSG.Save.save) TSG.Save.save('auto', selfEqI.state);
            if (TSG.Audio) TSG.Audio.playSFX('treasure');
            var itName = (eqDef.rewardItem && TSG.ITEMS && TSG.ITEMS[eqDef.rewardItem]) ? (' + ' + TSG.ITEMS[eqDef.rewardItem].name) : '';
            selfEqI.playDialog([{speaker:'获得谢礼',text:'驿传已达【'+eqDef.title+'】！获得 '+(eqDef.rewardGold||100)+' 金'+itName}]);
          });
          return true;
        }
      }
      if (npc.kind === 'village_quest' && TSG.PrologueCh0) {
        var selfVq = this;
        var vqDef = (TSG.VILLAGE_QUESTS || []).find(function (x) { return x.id === npc.questId; });
        if (!vqDef) return false;
        var doneMap = (this.state && this.state.villageQuestsDone) || {};
        if (doneMap[vqDef.id]) {
          this.playDialog(vqDef.doneDialog || [{ speaker: vqDef.npcName, text: '一路保重！' }]);
          return true;
        }
        this.playDialog(vqDef.dialog || [], function () {
          var res = TSG.PrologueCh0.completeVillageQuest(selfVq.state, vqDef.id);
          if (res && res.ok) {
            if (TSG.Audio) TSG.Audio.playSFX('levelUp');
            TSG.Save?.save('auto',selfVq.state);
            selfVq.playDialog([{speaker:'获得资助',text:res.label||'乡民相助完成！'}]);
          }
        });
        return true;
      }
      if (npc.kind === 'recruit_zhangfei' || npc.kind === 'recruit_guanyu') {
        var selfRec = this;
        var gidRec = npc.generalId;
        if(TSG.CampaignRoute?.retired(this.state,gidRec)){
          this.playDialog([{speaker:'乡人',text:'故人已去，乡里仍念他的恩义。'}]);
          return;
        }
        var dLines = gidRec === 'zhangfei'
          ? (TSG.RECRUIT_ZHANGFEI_DIALOG || [{ speaker: '张飞', text: '俺愿随大哥起事！' }])
          : (TSG.RECRUIT_GUANYU_DIALOG || [{ speaker: '关羽', text: '关某愿随玄德兄同行！' }]);
        if (TSG.Journey) dLines = TSG.Journey.join(this,gidRec,dLines);
        dLines=dLines.map(l=>l.speaker===npc.name?{...l,introduction:true}:l);
        this.playDialog(dLines, function () {
          var st = selfRec.state;
          st.recruitedBrothers = st.recruitedBrothers || { zhangfei: false, guanyu: false, oathDone: false };
          var lv = TSG.getTeamLevel ? TSG.getTeamLevel(st) : ((st.party && st.party[0] && st.party[0].lv) ? Math.max(1, st.party[0].lv) : 1);
          var already = (st.party || []).concat(st.reserves || []).some(function (u) { return u && u.id === gidRec; });
          if (!already && TSG.createGeneral) {
            var newGen = TSG.createGeneral(gidRec, lv);
            if(TSG.Journey)TSG.Journey.meet(st,gidRec,'入队');
            if (st.party.length < (TSG.CONFIG.MAX_PARTY || 5)) st.party.push(newGen);
            else { st.reserves = st.reserves || []; st.reserves.push(newGen); }
            TSG.recalcGeneral(newGen,st);
          }
          st.recruitedBrothers[gidRec] = true;
          if(!st.recruitedBrothers.guanyu||!st.recruitedBrothers.zhangfei)TSG.Save?.save('auto',st);
          if (TSG.Roster && typeof TSG.Roster.markStatus === 'function') TSG.Roster.markStatus(st, gidRec, 'recruited');
          else if (TSG.Roster && TSG.Roster.markSeen) TSG.Roster.markSeen(st, gidRec);
          selfRec.npcs = selfRec.npcs.filter(function (item) { return item !== npc; });
          if (TSG.Audio) TSG.Audio.playSFX('levelUp');
          if (TSG.Game && TSG.Game.toast) TSG.Game.toast('「' + (gidRec === 'zhangfei' ? '张飞' : '关羽') + '」加入了队伍！');
          if (st.recruitedBrothers.zhangfei && st.recruitedBrothers.guanyu && !st.recruitedBrothers.oathDone) {
            TSG.changeGold(st,100,'结义');
            if (TSG.Game && typeof TSG.Game.playPeachGardenOathCutscene === 'function') {
              TSG.Game.playPeachGardenOathCutscene(()=>{TSG.Audio?.playBGM('town');selfRec.playDialog([{speaker:'刘备',text:'两位贤弟，咱们先去拜访乡亲，筹些粮草，再招募守村的乡勇。'}]);});
            } else {
              st.recruitedBrothers.oathDone = true;
              if (TSG.StoryState && TSG.StoryState.normalize) {
                var ss = TSG.StoryState.normalize(st.storyState);
                ss.setFlag('a1_e01_prologue_done', true);
                ss.setFlag('a1_e02_guan_zhang_recruited', true);
                st.storyState = ss.toPlain();
              }
              if (TSG.PEACH_GARDEN_OATH_DIALOG && TSG.PEACH_GARDEN_OATH_DIALOG.length) {
                selfRec.playDialog(TSG.PEACH_GARDEN_OATH_DIALOG);
              }
            }
          }
        });
        return true;
      }
      if (npc.kind === 'banter') {
        // 优先纳入新增 40 组同队共阵/营地闲谈未读池（复用 seenTriggerDialogues 去重）
        if (typeof TSG.peekTriggerSynergyForParty === 'function' && this.state) {
          var synHit = TSG.peekTriggerSynergyForParty(this.state);
          if (synHit && Array.isArray(synHit.beats) && synHit.beats.length > 0) {
            var synLines = TSG.sanitizeDialogLines ? TSG.sanitizeDialogLines(synHit.beats, this.state) : synHit.beats;
            if (synLines && synLines.length > 0) {
              if (typeof TSG.markTriggerDialogueSeen === 'function') TSG.markTriggerDialogueSeen(this.state, synHit.id);
              this.playDialog(synLines,()=>TSG.Save?.save?.('auto',this.state));
              return true;
            }
          }
        }
        if (TSG.getTavernFlavorEgg && this.state) {
          var eggLine = TSG.getTavernFlavorEgg(this.state, this.town && this.town.id);
          if (eggLine&&TSG.sanitizeDialogLines([eggLine],this.state).length) {
            this.playDialog([eggLine]);
            return true;
          }
        }
        this._banterToggle = ((this._banterToggle || 0) + 1) % 2;
        if (this._banterToggle === 1 && TSG.CAMP_TALKS && TSG.getCampTalk) {
          var moodKey = (TSG.Buffs && TSG.Buffs.has && TSG.Buffs.has(this.state, 'aibing_bisheng'))
            ? 'underdog'
            : (((this.state && this.state.hubris) || 0) >= 60 ? 'hubris' : 'normal');
          var talkPool = (this.state.party || []).filter(g=>{ return g && g.id && g.soldiers !== 0 && !TSG.isSpeakerDeceased?.(g.name,this.state) && (TSG.CAMP_TALKS[g.id] || TSG.HERO_VOICE_LINES?.[g.id]?.camp); });
          if (talkPool.length > 0) {
            var pickedG = talkPool[(this.state.campTalkIndex || 0) % talkPool.length];
            this.state.campTalkIndex = (this.state.campTalkIndex || 0) + 1;
            var talkTxt = TSG.getCampTalk(pickedG.id, moodKey) || TSG.HERO_VOICE_LINES?.[pickedG.id]?.camp;
            if (talkTxt) {
              var cLines = [{ speaker: pickedG.name, text: talkTxt }];
              if (TSG.sanitizeDialogLines) cLines = TSG.sanitizeDialogLines(cLines, this.state);
              if (cLines.length > 0) {
                this.playDialog(cLines);
                return true;
              }
            }
          }
        }
        if (TSG.CAMP_BANTER) {
          var chIdx = Math.min(TSG.CAMP_BANTER.length - 1, Math.max(0, this.state.chapterIdx || 0));
          var lines = TSG.CAMP_BANTER[chIdx];
          if (TSG.sanitizeDialogLines) lines = TSG.sanitizeDialogLines(lines, this.state);
          if (lines && lines.length) {
            this.playDialog(lines);
            return true;
          }
        }
        this.playDialog([{ speaker: npc.name || '随军幕僚', text: npc.text || '主公若想听听诸位同僚对当前局势的看法，随时找我一叙！' }]);
        return true;
      }
      if(npc.kind==='visitor'){
        const g=TSG.TownGuests.find(npc.rosterId);
        if(TSG.RosterCatalog?.getById(g.id))TSG.Roster?.markSeen?.(this.state,g.id);
        this.playDialog(g.lines.map(text=>({speaker:g.name,portraitId:g.id,roleLabel:g.roleLabel,text})));
        return true;
      }
      if (npc.kind === 'roster_local') {
        if (TSG.isSpeakerDeceased?.(npc.name,this.state) || TSG.CampaignRoute?.retired(this.state,npc.rosterId)) return false;
        if (TSG.Roster && typeof TSG.Roster.markSeen === 'function' && npc.rosterId) {
          TSG.Roster.markSeen(this.state, npc.rosterId);
        }
        this.playDialog([{
          speaker: npc.name,
          portraitId: npc.rosterId,
          roleLabel: npc.roleLabel || '',
          text: npc.text || TSG.RosterCatalog?.getById(npc.rosterId)?.bioShort || '城里正忙着清点粮仓，若要问军情，请往军府一行。',
        }]);
        return true;
      }
      if (npc.kind === 'info') {
        this.playDialog(npc.dialogLines?.length?npc.dialogLines:buildInfoDialog(this.town, npc.name, this.styleKey, this.state));
        return true;
      }
      if (npc.kind === 'hint') {
        this.playDialog(buildHintDialog(this.town, npc.name, this.styleKey, this.state));
        return true;
      }
      this.playDialog([{ speaker: npc.name, text: npc.text || ('敝处是'+this.town.name+'，宿屋能歇脚，集市可添置兵器。') }]);
      return true;
    },

    interact: function () {
      var curX = this.moving ? this.toX : this.px;
      var curY = this.moving ? this.toY : this.py;
      var dx = this.dir === 'left' ? -1 : (this.dir === 'right' ? 1 : 0);
      var dy = this.dir === 'up' ? -1 : (this.dir === 'down' ? 1 : 0);
      var tx = curX + dx, ty = curY + dy;
      const facing=this.npcs.find(n=>n.x===tx&&n.y===ty);
      if(facing)return this.interactWithNpc(facing);
      if (this.checkHiddenSpot(curX, curY) || this.checkHiddenSpot(tx, ty)) return;
      // 角落/树旁隐藏宝物：允许按确认键触发四周正交相邻的未搜刮 H 点
      var adj = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var ai = 0; ai < adj.length; ai++) {
        if (this.checkHiddenSpot(curX + adj[ai][0], curY + adj[ai][1])) return;
      }
      var door = this.layout.doors[curX + ',' + curY] || this.layout.doors[tx + ',' + ty];
      if (door) { this.openService(door.mode); return; }
      // 1226-Debug Item 7 · 先查正前方，未命中再查四周正交相邻 NPC 并自动转向交互
      for (var i = 0; i < this.npcs.length; i++) {
        var npc = this.npcs[i];
        if (npc.x === tx && npc.y === ty) {
          this.interactWithNpc(npc);
          return;
        }
      }
      for (var j = 0; j < this.npcs.length; j++) {
        var adjNpc = this.npcs[j];
        var md = Math.abs(adjNpc.x - curX) + Math.abs(adjNpc.y - curY);
        if (md === 1) {
          if (adjNpc.x < curX) this.dir = 'left';
          else if (adjNpc.x > curX) this.dir = 'right';
          else if (adjNpc.y < curY) this.dir = 'up';
          else if (adjNpc.y > curY) this.dir = 'down';
          this.interactWithNpc(adjNpc);
          return;
        }
      }
      if (TSG.Workshop && TSG.Workshop.inspect(this, tx, ty)) return;
      if (TSG.ReedLake) TSG.ReedLake.inspect(this, tx, ty);
    },

    update: function (dt, heldKeys) {
      if (this.workshop) { TSG.Workshop.update(this, dt, heldKeys); return; }
      if (this.lake) { TSG.ReedLake.update(this, dt, heldKeys); return; }
      if(this.mode==='dialog'){
        this.talkLetters=TSG.readLetters(this.talkLetters||0,dt,this.dialogQueue[0]?.text||'');return;
      }
      if (this.mode !== 'explore') return;
      if (this.moving) {
        var stepDur = ((TSG.getWalkStepDuration && this.state) ? TSG.getWalkStepDuration(this.state, 'town') : this.moveDuration) * 0.85;
        this.moveProgress += dt / stepDur;
        if (this.moveProgress >= 1) {
          var ov = this.moveProgress - 1;
          this.moveProgress = 0;
          this.finishStep();
          if (this.mode === 'explore') {
            var started = false;
            if (heldKeys.up) started = this.tryMove(0, -1, 'up');
            else if (heldKeys.down) started = this.tryMove(0, 1, 'down');
            else if (heldKeys.left) started = this.tryMove(-1, 0, 'left');
            else if (heldKeys.right) started = this.tryMove(1, 0, 'right');
            if (started) this.moveProgress = Math.min(0.45, ov);
          }
        }
        return;
      }
      if (heldKeys.up) this.tryMove(0, -1, 'up');
      else if (heldKeys.down) this.tryMove(0, 1, 'down');
      else if (heldKeys.left) this.tryMove(-1, 0, 'left');
      else if (heldKeys.right) this.tryMove(1, 0, 'right');
    },

    handleKey: function (action) {
      if (this.workshop) { TSG.Workshop.input(this, action); return; }
      if (this.lake) { TSG.ReedLake.input(this, action); return; }
      if (this.mode === 'service') {
        TSG.TownScene.handleKey(action);
        return;
      }
      if (this.mode === 'narrativeConfirm' && this.narrativeConfirm) {
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
          this.narrativeConfirmIdx = this.narrativeConfirmIdx === 0 ? 1 : 0;
          if (TSG.Audio) TSG.Audio.playSFX('cursor');
        } else if (action === 'confirm') {
          if (TSG.Audio) TSG.Audio.playSFX('confirm');
          if (this.narrativeConfirmIdx === 0) this.runNarrativeItem(this.narrativeConfirm);
          else this.deferNarrativeToCampNpc(this.narrativeConfirm);
        } else if (action === 'cancel') {
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
          this.deferNarrativeToCampNpc(this.narrativeConfirm);
        }
        return;
      }
      if (this.mode === 'dialog') {
        if (action === 'confirm' || action === 'cancel') {
          TSG.Audio.playSFX(action === 'confirm' ? 'ui_confirm' : 'ui_scroll');
          if(TSG.Camp)TSG.Camp.read();
          const len=this.dialogQueue[0]?.text?.length||0;
          if(action==='confirm' && this.talkLetters<len){this.talkLetters=len;return;}
          this.talkLetters=0;
          this.dialogQueue.shift();
          if (this.dialogQueue.length === 0) {
            var cb = this.afterDialog; this.afterDialog = null;
            this.mode = 'explore';
            if (cb) cb();
          }
        }
        return;
      }
      if (action === 'confirm') {
        this.interact();
      } else if (action === 'fastTravel') {
        this.openService('fastTravel');
      } else if (action === 'cancel') {
        this.openService('menu');
      }
    },

    render: function (ctx) {
      if (this.workshop) { TSG.Workshop.render(this, ctx); return; }
      if (this.lake) { TSG.ReedLake.render(this, ctx); return; }
      if (this.mode === 'service') {
        TSG.TownScene.render(ctx);
        return;
      }
      var W = TSG.CONFIG.WIDTH, H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var time = this.mode==='dialog'?this.talkFreeze:Date.now();
      var ly = this.layout;
      var bt = this.biomeTheme || {
        id: this.biomeKey || 'north_plains',
        name: '北疆平原',
        bg: ly.bg || '#1A1612',
        wallBase: ly.wallBase,
        wallTop: ly.wallTop,
        wallStyle: 'flat_battlement',
        roofBase: ly.roofBase,
        roofTrim: ly.roofTrim,
        groundTint: null,
        fogTint: null,
        accent: '#C8A252',
        particleColor: 'rgba(206, 178, 126, 0.42)',
        particleKind: 'dust',
      };
      var map = ly.map;
      var rows = map.length, cols = map[0].length;
      var mapW = cols * T, mapH = rows * T;
      var tCam = this.moving ? Math.min(1, this.moveProgress) : 0;
      var camPX = (this.moving ? this.fromX + (this.toX - this.fromX) * tCam : this.px) * T + T * 0.5;
      var camPY = (this.moving ? this.fromY + (this.toY - this.fromY) * tCam : this.py) * T + T * 0.5;
      var offX = mapW <= W ? Math.floor((W - mapW) / 2) : Math.max(W - mapW, Math.min(0, Math.round(W * 0.5 - camPX)));
      var offY = mapH <= (H - 52) ? Math.max(46, Math.floor((H - mapH) / 2) + 20) : Math.max(H - mapH, Math.min(48, Math.round(H * 0.5 - camPY)));

      ctx.fillStyle = bt.bg || ly.bg || '#0f1622';
      ctx.fillRect(0, 0, W, H);

      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var ch = map[y][x];
          var sx = offX + x * T, sy = offY + y * T;
          if (ch === '#') {
            ctx.fillStyle = bt.wallBase || ly.wallBase;
            ctx.fillRect(sx, sy, T, T);
            if (bt.wallStyle === 'wood_stockade') {
              // 南中迷雾：尖顶木栅寨墙
              ctx.fillStyle = bt.wallTop || '#5A7D6A';
              for (var pxW = 2; pxW < T; pxW += 7) {
                ctx.fillRect(sx + pxW, sy + 2, 5, T - 6);
                ctx.fillRect(sx + pxW + 1, sy, 3, 2);
              }
              ctx.fillStyle = '#1C261A';
              ctx.fillRect(sx, sy + 10, T, 2);
              ctx.fillRect(sx, sy + 22, T, 2);
            } else if (bt.wallStyle === 'mossy_cliff') {
              // 巴蜀山城：青苔岩壁 + 原木梁柱
              ctx.fillStyle = bt.wallTop || '#73806B';
              ctx.fillRect(sx + 2, sy + 4, 14, 11);
              ctx.fillRect(sx + 16, sy + 12, 14, 12);
              ctx.fillStyle = 'rgba(92, 134, 82, 0.55)';
              ctx.fillRect(sx + 1, sy + 2, 10, 4);
              ctx.fillRect(sx + 18, sy + 10, 9, 3);
            } else if (bt.wallStyle === 'river_dock') {
              // 荆江水城：深青护堤 + 浅水浪缘
              ctx.fillStyle = bt.wallTop || '#4A7A85';
              ctx.fillRect(sx + 1, sy + 2, T - 2, 12);
              ctx.fillRect(sx + 3, sy + 16, T - 6, 8);
              ctx.fillStyle = 'rgba(130, 200, 210, 0.35)';
              ctx.fillRect(sx, sy + T - 4, T, 2);
            } else {
              // north_plains：沙赭石色平顶城垛
              ctx.fillStyle = bt.wallTop || ly.wallTop;
              ctx.fillRect(sx + 2, sy + 2, 13, 10);
              ctx.fillRect(sx + 17, sy + 2, 13, 10);
              ctx.fillRect(sx + 8, sy + 15, 16, 10);
            }
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.fillRect(sx, sy + T - 3, T, 3);
            if(!bt.wallStyle || !['wood_stockade','mossy_cliff','river_dock'].includes(bt.wallStyle)){
              ctx.fillStyle='#32261c66';ctx.fillRect(sx,sy+26,T,6);
              ctx.fillStyle='#b9a17b';for(let i=0;i<2;i++)ctx.fillRect(sx+i*16,sy,10,5);
              if(map[y]?.[x-1]==='E'||map[y]?.[x+1]==='E'){
                ctx.fillStyle='#523426';ctx.fillRect(sx+7,sy,18,T);
                ctx.fillStyle='#b47c45';ctx.fillRect(sx+10,sy,4,T);
                ctx.fillStyle='#d8ab60';ctx.fillRect(sx+6,sy+6,20,3);
              }
            }
          } else if (ch === 'W' || ch === '1' || ch === '2' || ch === '3' || ch === '4' || ch === '5') {
            // Task 18.4 · 严格对齐 32×32 网格的两行建筑（上排屋脊，下排檐壁+门牌，移除已废止的铁匠铺“铁”牌）
            var isBuildingChar = function (c) { return c === 'W' || c === '1' || c === '2' || c === '3' || c === '4' || c === '5'; };
            var hasBelow = (y + 1 < rows) && isBuildingChar(map[y + 1][x]);
            var hasAbove = (y - 1 >= 0) && isBuildingChar(map[y - 1][x]);
            if (hasBelow && !hasAbove) {
              // 以门牌识别整座屋顶，避免同一栋建筑出现三种颜色。
              const sign=Array.from(map[y+1]).slice(Math.max(0,x-1),x+2).join('').match(/[1-5]/)?.[0];
              const roof={'1':'#805238','2':'#465865','3':'#497066','4':'#914932','5':'#364347'}[sign];
              ctx.fillStyle = roof || bt.roofBase || ly.roofBase;
              ctx.fillRect(sx, sy, T, T);
              ctx.fillStyle = bt.roofTrim || ly.roofTrim;
              ctx.fillRect(sx, sy, T, 4);
              ctx.fillStyle = 'rgba(230,222,200,0.14)';
              ctx.fillRect(sx, sy + 4, T, 3);
              ctx.fillStyle = 'rgba(0,0,0,0.22)';
              for (var rx = 4; rx < T; rx += 6) ctx.fillRect(sx + rx, sy + 7, 2, T - 7);
              const outerLeft=!isBuildingChar(map[y][x-1]),outerRight=!isBuildingChar(map[y][x+1]);
              ctx.fillStyle=sign==='5'?'#e4ae61':'#432e28';
              for(let i=0;i<3;i++){
                if(outerLeft)ctx.fillRect(sx+i*4,sy+21+i*3,5,3);
                if(outerRight)ctx.fillRect(sx+T-5-i*4,sy+21+i*3,5,3);
              }
              if(!outerLeft&&!outerRight&&sign){
                ctx.fillStyle='#382523';ctx.fillRect(sx+3,sy+2,26,6);
                ctx.fillStyle='#d6a354';
                if(sign==='5'){ctx.fillRect(sx+1,sy+1,30,3);ctx.fillRect(sx+7,sy-3,18,4)}
                if(sign==='1')ctx.fillRect(sx+6,sy+4,20,2);
                if(sign==='4'){ctx.fillStyle='#c74b27';ctx.fillRect(sx+10,sy+2,12,10)}
                if(sign==='2')for(let j=0;j<3;j++)ctx.fillRect(sx+7+j*8,sy+1,3,9);
              }
            } else {
              // 下排：檐口阴影 + 墙体 + 居中招牌（严格不越界）
              ctx.fillStyle = bt.roofTrim || ly.roofTrim;
              ctx.fillRect(sx, sy, T, 5);
              ctx.fillStyle = bt.wallBase || ly.wallBase;
              ctx.fillRect(sx, sy + 5, T, T - 9);
              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.fillRect(sx, sy + T - 4, T, 4);
              ctx.fillStyle = 'rgba(230,222,200,0.10)';
              ctx.fillRect(sx + 2, sy + 6, 2, T - 10);
              ctx.fillRect(sx + T - 4, sy + 6, 2, T - 10);
            }
            if (hasAbove) {
              ctx.fillStyle = '#2A1C17';
              ctx.fillRect(sx,sy+4,T,2);
              ctx.fillStyle = '#B78D54';
              for (let i=3;i<T;i+=6) ctx.fillRect(sx+i,sy+3,3,2);
              if (ch === 'W' && (map[y][x+1] !== 'W' || map[y][x-1] !== 'W')) {
                const lamp = sx+13;
                ctx.fillStyle = '#FFB35125';
                ctx.fillRect(lamp-6,sy+6,18,21);
                ctx.fillStyle = '#512A1D';
                ctx.fillRect(lamp+2,sy+5,2,21);
                ctx.fillStyle = '#B83B2A';
                ctx.fillRect(lamp-1,sy+10,8,11);
                ctx.fillStyle = '#FFCF72';
                ctx.fillRect(lamp+1,sy+11,4,8);
              }
            }
            var lbl = ch==='3'&&this.lodging?this.lodging.label:{ '1': '宿', '2': '店', '4': '酒', '5': '府' }[ch];
            if (lbl) {
              var bannerBg = { '3':'#294749', '1': '#2C4A3A', '2': '#2B3E54', '4': '#5B4024', '5': '#4B2A26' }[ch];
              ctx.fillStyle = '#0E0D0C';
              ctx.fillRect(sx + 5, sy + 6, T - 10, T - 11);
              ctx.fillStyle = bannerBg;
              ctx.fillRect(sx + 6, sy + 7, T - 12, T - 13);
              ctx.strokeStyle = '#C8A252';
              ctx.lineWidth = 1;
              ctx.strokeRect(sx + 5.5, sy + 6.5, T - 11, T - 12);
              ren.drawText(ctx, lbl, sx + 16, sy + 9, '#E6DEC8', 13, 'center', true);
              if (ch === '5') {
                // 军府小旗严格收束在本格右上角
                var fw = Math.floor(time / 260) % 2;
                ctx.fillStyle = '#C8A252';
                ctx.fillRect(sx + T - 6, sy + 1, 1, 8);
                ctx.fillStyle = '#B83B2A';
                ctx.fillRect(sx + T - 5, sy + 1 + fw, 4, 3);
              }
            }
          } else if (ch === 'T' || ch === '~' || ch === '^' || ch === '=') {
            if(ch!=='=')ren.drawTile(ctx,ch,sx,sy,time,'shu',x,y,null,map);
            if (ch === '=') {
              ctx.fillStyle='#7d735d';ctx.fillRect(sx,sy,T,T);
              for (let i=0;i<3;i++) {
                const rowY = sy+1+i*10;
                const seam = sx+((i+y)%2 ? 10 : 21);
                ctx.fillStyle = (x+y+i)%3 ? '#a3957a' : '#b19f80';
                ctx.fillRect(sx,rowY,T,9);
                ctx.fillStyle = '#3B302897';
                ctx.fillRect(seam,rowY,1,9);
                ctx.fillStyle = '#E6DEC850';
                ctx.fillRect(sx+2,rowY,6,1);
              }
            }
            if (ch === '~' && (x + y + Math.floor(time / 480)) % 3 === 0) {
              ctx.fillStyle = 'rgba(210,240,255,0.45)';
              ctx.fillRect(sx + 6, sy + 14, 8, 2);
            }
          } else if (ch === 'D') {
            ctx.fillStyle = '#24170f';
            ctx.fillRect(sx, sy, T, T);
            ctx.fillStyle = '#4a301e';
            ctx.fillRect(sx + 4, sy + 4, T - 8, T - 6);
            ctx.fillStyle = '#1a100a';
            ctx.fillRect(sx + 8, sy + 8, T - 16, T - 10);
            // 门口暖色灯笼光晕
            var lg = Math.floor(time / 280 + x) % 2 ? '#ffd85a' : '#ff9f43';
            ctx.fillStyle = lg;
            ctx.fillRect(sx + 3, sy + 4, 4, 5);
            ctx.fillRect(sx + T - 7, sy + 4, 4, 5);
          } else if (ch === 'E') {
            ctx.fillStyle='#c3a673';ctx.fillRect(sx,sy,T,T);
            ctx.fillStyle = 'rgba(120,77,34,0.12)';
            ctx.fillRect(sx, sy, T, T);
          } else {
            ren.drawTile(ctx,'.',sx,sy,time,'shu',x,y,null,map);
            if(ch==='.' && (x===1||x===cols-2) && y>2 && y<rows-2 && y%4===0){
              ctx.fillStyle='#473324';ctx.fillRect(sx+6,sy+22,22,4);
              if((x+y)%3===0){
                for(let j=0;j<4;j++){
                  ctx.fillStyle='#6e4631';ctx.fillRect(sx+5,sy+6+4*j,22,4);
                  ctx.fillStyle='#dfad64';ctx.fillRect(sx+6,sy+6+4*j,4,3);
                }
              }else{
                ctx.fillStyle='#93592f';ctx.fillRect(sx+9,sy+8,14,15);
                ctx.fillStyle='#cf9955';ctx.fillRect(sx+9,sy+6,14,4);
                ctx.fillStyle='#412c21';for(const a of [11,19])ctx.fillRect(sx+8,sy+a,16,2);
              }
            }
            if (bt.groundTint) {
              ctx.fillStyle = bt.groundTint;
              ctx.fillRect(sx, sy, T, T);
            }
            if (ch === 'H' && !(this.state.townHiddenFound && this.state.townHiddenFound[this.town.id])) {
              var hDist = Math.hypot(x - this.px, y - this.py);
              ren.drawTreasure(ctx, sx, sy, { hidden: true }, false, time, hDist);
              const glow=3+Math.floor(2*Math.sin(time/180));
              ctx.fillStyle='#ffc1434a';ctx.fillRect(sx+7,sy+6,18,18);
              ctx.fillStyle='#fff3a2';ctx.fillRect(sx+15-glow,sy+14,2*glow+2,2);ctx.fillRect(sx+15,sy+14-glow,2,2*glow+2);
            }
          }
        }
      }

      // #13 · 城内四季天气与灯火同步（全 10 章均有对应季节微粒：春夏花絮/细风、秋冬落叶/飞雪）
      var twCh = (this.state && typeof this.state.chapterIdx === 'number') ? this.state.chapterIdx : 0;
      ctx.save();
      var isWinter = (twCh === 6 || twCh === 7);
      var isSpring = (twCh <= 2);
      var pCount = isSpring ? 10 : 14;
      ctx.fillStyle = isWinter
        ? 'rgba(226, 236, 248, 0.52)'
        : (isSpring ? 'rgba(246, 186, 202, 0.46)' : 'rgba(214, 152, 84, 0.46)');
      for (var wi = 0; wi < pCount; wi++) {
        var wx = ((wi * 79 + Math.floor(time / (isWinter ? 38 : 28))) % (W + 40)) - 20;
        var wy = ((wi * 53 + Math.floor(time / (isWinter ? 24 : 34))) % (H - 90)) + 44;
        ctx.fillRect(wx, wy, isWinter ? 2 : 3, 2);
      }
      ctx.restore();
      // 城池生态专属地标（严格收束于自身 32×32 地砖内，零越界零遮门）
      var lmTile = ly.landmark || { x: Math.floor(cols / 2), y: 6 };
      var lmX = offX + lmTile.x * T + 16;
      var lmY = offY + lmTile.y * T;
      if (this.biomeKey === 'jing_river') {
        ctx.fillStyle = '#14333C';
        ctx.fillRect(lmX - 15, lmY + 6, 30, 20);
        ctx.fillStyle = '#6E5034';
        for (var pl = 0; pl < 4; pl++) ctx.fillRect(lmX - 13 + pl * 7, lmY + 8, 5, 16);
        ctx.fillStyle = '#9C7A52';
        ctx.fillRect(lmX - 14, lmY + 4, 3, 22);
        ctx.fillRect(lmX + 11, lmY + 4, 3, 22);
      } else if (this.biomeKey === 'shu_mountain') {
        ctx.fillStyle = '#3E3328';
        ctx.fillRect(lmX - 14, lmY + 6, 4, 22);
        ctx.fillRect(lmX + 10, lmY + 6, 4, 22);
        ctx.fillStyle = '#6B5540';
        ctx.fillRect(lmX - 16, lmY + 3, 32, 5);
        ctx.fillStyle = '#5A7852';
        ctx.fillRect(lmX - 14, lmY + 1, 12, 2);
        ctx.fillRect(lmX + 2, lmY + 1, 12, 2);
      } else if (this.biomeKey === 'nanzhong_mist') {
        ctx.fillStyle = '#3D3022';
        ctx.fillRect(lmX - 13, lmY + 6, 4, 22);
        ctx.fillRect(lmX + 9, lmY + 6, 4, 22);
        ctx.fillStyle = '#5A8F7B';
        ctx.fillRect(lmX - 14, lmY + 3, 28, 4);
        ctx.fillStyle = '#C8A252';
        ctx.fillRect(lmX - 2, lmY + 8, 4, 18);
        ctx.fillStyle = '#B83B2A';
        ctx.fillRect(lmX - 1, lmY + 11, 2, 7);
      } else {
        ctx.fillStyle = '#4A3F32';
        ctx.fillRect(lmX - 10, lmY + 21, 20, 7);
        ctx.fillStyle = '#8C7A62';
        ctx.fillRect(lmX - 7, lmY + 4, 14, 18);
        ctx.fillStyle = '#C8A252';
        ctx.fillRect(lmX - 4, lmY + 8, 8, 2);
        ctx.fillRect(lmX - 4, lmY + 13, 8, 2);
      }

      // 广场纯装饰点缀（像素石灯笼与古井，不影响碰撞与寻路）
      var selfTW = this;
      var decos = ly.decos || [];
      for (var di = 0; di < decos.length; di++) {
        var dc = decos[di];
        var dx = offX + dc.x * T, dy = offY + dc.y * T;
        if (dc.kind === 'lantern') {
          var lFlk = Math.floor(time / 300 + di) % 2;
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(dx + 9, dy + 25, 14, 4);
          ctx.fillStyle = '#6f6a64';
          ctx.fillRect(dx + 12, dy + 17, 8, 10);
          ctx.fillRect(dx + 10, dy + 24, 12, 3);
          ctx.fillStyle = '#8c857d';
          ctx.fillRect(dx + 8, dy + 9, 16, 3);
          ctx.fillRect(dx + 10, dy + 6, 12, 3);
          ctx.fillRect(dx + 14, dy + 4, 4, 2);
          ctx.fillStyle = lFlk ? '#ffdf6b' : '#ffb048';
          ctx.fillRect(dx + 12, dy + 12, 8, 5);
          ctx.fillStyle = 'rgba(255,216,90,0.20)';
          ctx.fillRect(dx + 8, dy + 10, 16, 10);
          // P2-18: 有隐藏机关工坊的城池石灯增加金色闪光提示与点击热区
          if (selfTW.town && (selfTW.town.id === 'luoyang' || selfTW.town.id === 'longzhong_v' || selfTW.town.id === 'hanzhong')) {
            if ((time % 900) < 450) {
              ctx.fillStyle = '#ffe58f';
              ctx.fillRect(dx + 15, dy + 1, 2, 5);
              ctx.fillRect(dx + 13, dy + 3, 6, 1);
            }
            if (TSG.UIHitbox && TSG.UIHitbox.register && TSG.Workshop && typeof TSG.Workshop.tryOpen === 'function') {
              TSG.UIHitbox.register('town_deco_lantern_' + di, dx, dy, T, T, function () {
                TSG.Workshop.tryOpen(selfTW, selfTW.town, selfTW.state);
              });
            }
          }
        } else if (dc.kind === 'well') {
          var wSh = Math.floor(time / 420) % 2;
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(dx + 5, dy + 23, 22, 5);
          ctx.fillStyle = '#5c5852';
          ctx.fillRect(dx + 6, dy + 10, 20, 15);
          ctx.fillStyle = '#8a847c';
          ctx.fillRect(dx + 6, dy + 10, 20, 4);
          ctx.fillRect(dx + 8, dy + 17, 6, 4);
          ctx.fillRect(dx + 17, dy + 19, 6, 4);
          ctx.fillStyle = '#1b477a';
          ctx.fillRect(dx + 9, dy + 12, 14, 5);
          ctx.fillStyle = wSh ? '#6cb8ff' : '#3e84cc';
          ctx.fillRect(dx + 11 + wSh * 2, dy + 13, 4, 2);
          // 井架木梁
          ctx.fillStyle = '#4f3018';
          ctx.fillRect(dx + 7, dy + 3, 2, 11);
          ctx.fillRect(dx + 23, dy + 3, 2, 11);
          ctx.fillRect(dx + 6, dy + 2, 20, 3);
          // P2-18: 桃园古井增加微光提示与点击热区
          if (selfTW.town && selfTW.town.id === 'taoyuan') {
            if ((time % 900) < 450) {
              ctx.fillStyle = '#ffe58f';
              ctx.fillRect(dx + 15, dy - 1, 2, 5);
              ctx.fillRect(dx + 13, dy + 1, 6, 1);
            }
            if (TSG.UIHitbox && TSG.UIHitbox.register && TSG.ReedLake && typeof TSG.ReedLake.tryOpen === 'function') {
              TSG.UIHitbox.register('town_deco_well_' + di, dx, dy, T, T, function () {
                TSG.ReedLake.tryOpen(selfTW, selfTW.town, selfTW.state);
              });
            }
          }
        }
      }

      // NPC 居民、可招募兄弟与随军幕僚（营地闲谈）
      if (TSG.Journey) TSG.Journey.townArt(this,ctx,offX,offY,time);
      for (let npcIdx = 0; npcIdx < this.npcs.length; npcIdx++) {
        const npc = this.npcs[npcIdx];
        var u = npc.unit || (npc._sprite ||= { name:npc.name, mapStyle: selfTW.styleKey, id: npc.kind === 'banter' ? 'jianyon' : (npc.rosterId || 'soldier'), color: npc.color, accent: '#ffd85a' });
        var nxPx = offX + npc.x * T;
        var nyPx = offY + npc.y * T;
        var pose = TSG.Journey && TSG.Journey.pose(selfTW,npc,time);
        if (pose==='shake') nxPx += Math.round(Math.sin(time/85)*2);
        if(!TSG.TownGuests?.draw(ctx,npc.rosterId,selfTW.state.journey?.still?0:Math.floor(time/240)%6,nxPx,nyPx,T))
          ren.drawPlayerSprite(ctx, nxPx, nyPx, npc.dir || 'down', 0, npc.color, u, false, npc._drawOpts ||= { roleKind: npc.kind });
        if (TSG.Journey && npc.kind==='hint') {
          TSG.Journey.flag(ctx,nxPx-23,nyPx+4,selfTW.state.townOwners[selfTW.town.id]||selfTW.town.defaultOwner,selfTW.styleKey);
        }
        if (pose) TSG.Journey.hand(ctx,nxPx,nyPx,npc,pose,time);
        if ((npc.kind === 'recruit_zhangfei' || npc.kind === 'recruit_guanyu')) {
          if(Math.abs(npc.x-selfTW.px)+Math.abs(npc.y-selfTW.py)<=4){
            ctx.fillStyle='#271d14';ctx.fillRect(nxPx-3,nyPx-13,33,17);
            ren.drawText(ctx,npc.name,nxPx+13,nyPx-12,'#ffdf92',13,'center',true);
          }
          var qBob = Math.floor(time / 280) % 2;
          ctx.save();
          ctx.fillStyle = '#ffde76';
          ctx.fillRect(nxPx+6,nyPx+27,20,2);
          ctx.fillStyle = '#42230f';
          ctx.fillRect(nxPx+28,nyPx-8-qBob*2,16,18);
          ren.drawText(ctx, '！', nxPx+36, nyPx-8-qBob*2, '#ffd85a', 15, 'center', true);
          ctx.restore();
        }
        if (TSG.UIHitbox && selfTW.mode === 'explore') {
          TSG.UIHitbox.register('town_npc_' + npcIdx, nxPx - 2, nyPx - 10, 36, 42, npc._onTap ||= function () {
            if (selfTW.mode === 'explore') {
              if (npc.x < selfTW.px) selfTW.dir = 'left';
              else if (npc.x > selfTW.px) selfTW.dir = 'right';
              else if (npc.y < selfTW.py) selfTW.dir = 'up';
              else if (npc.y > selfTW.py) selfTW.dir = 'down';
              selfTW.interactWithNpc(npc);
            }
          });
        }
      }

      // 排队行军绘制
      var t = this.moving ? Math.min(1, this.moveProgress) : 0;
      var lwx = (this.moving ? this.fromX + (this.toX - this.fromX) * t : this.px) * T;
      var lwy = (this.moving ? this.fromY + (this.toY - this.fromY) * t : this.py) * T;
      for (var pi = Math.min(5,this.state.party.length) - 1; pi >= 1; pi--) {
        var fol = this.state.party[pi];
        var tp = (TSG.Journey && TSG.Journey.spread(this,pi)) || this.trail[pi - 1];
        if (!tp) continue;
        var fx = Math.round(offX + (this.moving ? tp.prevX + (tp.x - tp.prevX) * t : tp.x) * T);
        var fy = Math.round(offY + (this.moving ? tp.prevY + (tp.y - tp.prevY) * t : tp.y) * T);
        ren.drawPlayerSprite(ctx, fx, fy, tp.dir || this.dir, this.stepFrame + pi, fol.color, fol, this.moving, { progress: t, trail: tp });
      }
      ren.drawPlayerSprite(ctx, Math.round(offX + lwx), Math.round(offY + lwy), this.dir, this.stepFrame, '#3fb950', this.state.party[0], this.moving, { progress: t });

      // Task 002 · 生态氛围雾层与粒子（风沙 / 江雾 / 山岚 / 翠雾）
      if (bt.fogTint) {
        ctx.fillStyle = bt.fogTint;
        ctx.fillRect(offX, offY, cols * T, rows * T);
      }
      for (var pt = 0; pt < 10; pt++) {
        var speedDiv = bt.particleKind === 'dust' ? 24 : (bt.particleKind === 'mist' ? 46 : 36);
        var pxp = offX + ((pt * 73 + Math.floor(time / speedDiv)) % (cols * T));
        var pyp = offY + ((pt * 53 + Math.floor(time / 34)) % (rows * T));
        ctx.fillStyle = bt.particleColor || 'rgba(206, 178, 126, 0.42)';
        if (bt.particleKind === 'mist' || bt.particleKind === 'fog') {
          ctx.fillRect(pxp, pyp, 14, 3);
        } else if (bt.particleKind === 'dust') {
          ctx.fillRect(pxp, pyp, 4, 2);
        } else {
          ctx.fillRect(pxp, pyp, 3, 3);
        }
      }

      // 顶部提示（Task 13.7 · 简洁标题与基础信息）
      ren.drawBox(ctx, 12, 8, W - 24, 38);
      if (this.arrivalUntil>Date.now() && this.mode==='explore') {
        ctx.save();ctx.globalAlpha=Math.min(1,(this.arrivalUntil-Date.now())/450);
        ren.drawBox(ctx,W/2-130,68,260,58,'#D9AF65');
        ren.drawText(ctx,this.town.name.split('').join('  '),W/2,82,'#ffe5aa',25,'center',true);ctx.restore();
      }
      ren.drawText(ctx, '【' + this.town.name + '】', 28, 18, C.gold, 14, 'left', true);
      if(this.lodging&&this.state.chapterIdx>=this.lodging.chapter&&!(this.state.party.some(g=>g.id===this.lodging.id)||this.state.reserves?.some(g=>g.id===this.lodging.id))&&!TSG.isSpeakerDeceased?.(TSG.GENERALS[this.lodging.id].name,this.state))
        ren.drawText(ctx,'城东北 · '+this.lodging.name+'可访贤',W/2,18,C.gold,13,'center');
      ren.drawText(ctx, '金:' + this.state.gold + '  [X]菜单', W - 28, 18, '#E6DEC8', 13, 'right');

      if (this.mode === 'narrativeConfirm' && this.narrativeConfirm) {
        var ncSelf = this;
        var ncW = 580, ncH = 152, ncX = Math.floor((W - ncW) / 2), ncY = H - ncH - 28;
        ren.drawBox(ctx, ncX, ncY, ncW, ncH, C.gold);
        ren.drawText(ctx, '【军帐密报】', ncX + 24, ncY + 16, C.gold, 15, 'left', true);
        ren.drawWrappedText(ctx, '军帐中有【' + (this.narrativeConfirm.title || '军帐密报') + '】密报/列传，是否立即查看？（选否将保留在城内军帐 NPC 处随时触发）', ncX + 24, ncY + 46, ncW - 48, 22, C.text, 14, false);
        var ncBtns = ['立即查看', '稍后在军帐查看'];
        for (var nbi = 0; nbi < 2; nbi++) {
          var nbx = ncX + 44 + nbi * 260, nby = ncY + 104, nbw = 228, nbh = 34;
          var nbSel = this.narrativeConfirmIdx === nbi;
          ctx.fillStyle = nbSel ? 'rgba(200, 162, 82, 0.25)' : 'rgba(20, 18, 16, 0.85)';
          ctx.fillRect(nbx, nby, nbw, nbh);
          ctx.strokeStyle = nbSel ? C.gold : '#6A5B3A';
          ctx.strokeRect(nbx + 0.5, nby + 0.5, nbw - 1, nbh - 1);
          ren.drawText(ctx, (nbSel ? '▶ ' : '') + ncBtns[nbi], nbx + nbw / 2, nby + 9, nbSel ? C.gold : C.text, 14, 'center', nbSel);
          if (TSG.UIHitbox) {
            (function (idxBtn) {
              TSG.UIHitbox.register('town_narrative_confirm_' + idxBtn, nbx, nby, nbw, nbh, function () {
                if (idxBtn === 0) ncSelf.runNarrativeItem(ncSelf.narrativeConfirm);
                else ncSelf.deferNarrativeToCampNpc(ncSelf.narrativeConfirm);
              });
            })(nbi);
          }
        }
      }

      if (this.mode === 'dialog' && this.dialogQueue.length > 0) {
        var line = this.dialogQueue[0];
        var speakerGen = resolveNpcPortrait(line.portraitId || line.speaker, this.town, this.state);
        ren.drawBox(ctx, 20, H - 154, W - 40, 134);
        ren.drawGoldFrame(ctx,20,H-154,W-40,134);
        var textX = 44;
        var maxW = W - textX - 44;
        if (speakerGen && ren.drawPortrait) {
          if(!townFace(ctx,line.speaker,speakerGen,38,H-134,92))ren.drawPortrait(ctx, 38, H - 134, 92, speakerGen);
          textX = 148;
          maxW = W - textX - 44;
        }
        var headerLabel = line.roleLabel ? (line.speaker + ' · ' + line.roleLabel) : line.speaker;
        ren.drawText(ctx, '【' + headerLabel + '】', textX, H - 136, C.gold, 16, 'left', true);
        ren.drawWrappedText(ctx, line.text.slice(0,this.talkLetters), textX, H - 111, maxW, 25, C.text, 17, false);
        ren.drawText(ctx, '▼', W - 40, H - 50, C.gold, 15);
      }
    },
  };
})();
