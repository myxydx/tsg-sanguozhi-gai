(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // TASK-28.1 · 五虎将与跨阵营核心人物 POV 外传（8 篇，声明式 IIFE）
  // 严守《三国志》/裴注/《华阳国志》克制基调，零新增 AI 生图
  // 挂载于城池军帐/客栈夜话、章节过渡幕间及【史册】回看（绝不打断战斗）
  // ══════════════════════════════════════════════════════════════
  var POV_LIST = [
    {
      id: 'pov_guanyu_xiangfan',
      code: 'POV-01',
      group: 'five_tigers',
      heroId: 'guanyu',
      title: '关羽 · 青灯孤守·襄樊前夜',
      year: '建安二十四年夏 · 219年',
      minChapter: 5,
      maxChapter: 6,
      triggerScope: 'town',
      townIds: ['jingzhou', 'xiangyang_v'],
      requireParty: [],
      forbidFlags: ['dead_guan_yu', 'dead_guan_family'],
      checkAliveIds: ['guanyu'],
      rosterUnlockIds: ['guanyu', 'liaohua'],
      directing: { bgDim: 0.55, bgmShift: 'chronicle', sfx: 'rain_heavy' },
      beats: [
        { speaker: '旁白', text: '建安二十四年夏，江陵城头霖雨不绝。中军帐内孤灯摇曳，案上摊着《左氏春秋》。' },
        { speaker: '王甫', text: '君侯，北伐襄樊在即，江陵防务空虚。麋芳、傅士仁素来心怀怨望，不可不防。' },
        { speaker: '关羽', portraitId: 'guanyu', text: '粮草军械若有延误，军法岂能徇私？待我破了曹仁，回来再与他们算账。' },
        { speaker: '王甫', text: '东吴吕蒙近日称病回建业，陆逊代守陆口，书信措辞谦卑，恐非真心示弱。' },
        { speaker: '关羽', portraitId: 'guanyu', text: '陆逊一介书生，何足挂齿。兄长已定汉中，若此时不从荆州北进，天下何时可定？' },
        { speaker: '廖化', text: '君侯，军中老卒多是当年随您自许都、新野一路南下的弟兄，大家皆愿随您北上。' },
        { speaker: '关羽', portraitId: 'guanyu', text: '（微顿）十年了……当年许都辞别曹公，张文远曾问我归期。这一仗，总要给弟兄们一个交代。' },
        { speaker: '旁白', text: '雨声渐急。案头灯花爆裂，北面樊城烽烟未起，东面江雾已悄然压境。' },
      ],
    },
    {
      id: 'pov_zhangfei_dangqu',
      code: 'POV-02',
      group: 'five_tigers',
      heroId: 'zhangfei',
      title: '张飞 · 宕渠夜饮·粗中有细',
      year: '建安二十年 · 215年',
      minChapter: 5,
      maxChapter: 6,
      triggerScope: 'town',
      townIds: ['chengdu', 'baidi_v', 'hanzhong'],
      requireParty: [],
      forbidFlags: ['dead_zhang_fei', 'a2_e09_zhangfei_deceased'],
      checkAliveIds: ['zhangfei'],
      rosterUnlockIds: ['zhangfei', 'yanyan'],
      directing: { bgDim: 0.45, bgmShift: 'chronicle', sfx: 'mountain_wind' },
      beats: [
        { speaker: '旁白', text: '宕渠山道积雾未散，帐外降卒正在清点缴获的魏军战马。' },
        { speaker: '雷铜', text: '将军，张郃素以用兵巧变闻名，竟被您从山间小道截断首尾，真乃奇功！' },
        { speaker: '张飞', portraitId: 'zhangfei', text: '巧变？山道窄得连马都掉不了头，他骑兵再精，也得乖乖下马步行。' },
        { speaker: '严颜', text: '将军昔日在江州礼遇老夫，今日又以奇正破张郃，巴蜀士民无不敬服。' },
        { speaker: '张飞', portraitId: 'zhangfei', text: '老将军别夸俺了。俺敬重的是你这样宁折不弯的硬汉，最见不得账下油滑敷衍之辈。' },
        { speaker: '严颜', text: '将军爱敬君子，然军中士卒劳苦，鞭挞过重恐生怨隙，还望将军少饮烈酒，稍加宽宥。' },
        { speaker: '张飞', portraitId: 'zhangfei', text: '（沉吟）大哥也常这么说……可这乱世军纪松一寸，阵前就得多死百十号人。罢了，今夜少喝两碗。' },
        { speaker: '旁白', text: '巴西既定，剑阁以北战云密布。然军中积怨未消，来日阆中之祸已伏草蛇灰线。' },
      ],
    },
    {
      id: 'pov_zhaoyun_remonstrance',
      code: 'POV-03',
      group: 'five_tigers',
      heroId: 'zhaoyun',
      title: '赵云 · 汉水止戈·直臣之谏',
      year: '建安十九年 · 214年',
      minChapter: 5,
      maxChapter: 6,
      triggerScope: 'town',
      townIds: ['chengdu'],
      requireParty: ['zhaoyun'],
      forbidFlags: ['dead_zhao_yun', 'epitaph_zhao_yun_unlocked'],
      checkAliveIds: ['zhaoyun'],
      rosterUnlockIds: ['zhaoyun', 'liubei', 'jianyon'],
      directing: { bgDim: 0.4, bgmShift: 'chronicle', sfx: 'ui_scroll' },
      beats: [
        { speaker: '旁白', text: '成都初定，诸将议欲将城中房舍及城外园地桑田，分赐有功将士。' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '主公，霍去病曾言「匈奴未灭，无用家为」。今国仇未雪，岂可先夺蜀民田宅以自肥？' },
        { speaker: '刘备', portraitId: 'liubei', text: '子龙所言甚是。益州百姓初经兵燹，正该归还田宅，令其安居复业。' },
        { speaker: '简雍', portraitId: 'jianyon', text: '呵呵，满朝文武皆盼封赏，唯独子龙敢泼这盆冷水。' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '简宪和说笑了。当年常山从军，我便说过：天下汹汹，所求者不过百姓得安。' },
        { speaker: '刘备', portraitId: 'liubei', text: '只是如今荆州势危、曹军压境汉中，这一仗怕是还得连年打下去。' },
        { speaker: '赵云', portraitId: 'zhaoyun', text: '只要是对阵曹魏、匡扶汉室之战，云愿为前驱。唯望他日莫因一时意气，轻弃大局。' },
        { speaker: '旁白', text: '一语成谶。数年后夷陵东征前夕，力排众议苦谏者，依然唯有这位白袍老将。' },
      ],
    },
    {
      id: 'pov_machao_west',
      code: 'POV-04',
      group: 'five_tigers',
      heroId: 'machao',
      title: '马超 · 西凉残梦·孤臣之问',
      year: '建安二十年 · 215年',
      minChapter: 5,
      maxChapter: 6,
      triggerScope: 'town',
      townIds: ['chengdu', 'baidi_v'],
      requireParty: ['machao'],
      forbidFlags: ['dead_ma_chao'],
      checkAliveIds: ['machao'],
      rosterUnlockIds: ['machao', 'madai'],
      directing: { bgDim: 0.55, bgmShift: 'epitaph', sfx: 'mountain_wind' },
      beats: [
        { speaker: '旁白', text: '成都夜雨，马超独坐阶前擦拭长枪。自潼关败后，父弟宗族二百余口尽丧曹手。' },
        { speaker: '马岱', text: '兄长，彭羕方才派人传话，言语颇有怨望，似乎想拉拢我等西凉旧部。' },
        { speaker: '马超', portraitId: 'machao', text: '荒唐！我等羁旅归附，本就如履薄冰，岂可听信狂士妄言？明日便如实禀报主公。' },
        { speaker: '马岱', text: '兄长当年威震关中，连曹操都割须弃袍，如今在益州却处处谨小慎微……' },
        { speaker: '马超', portraitId: 'machao', text: '岱弟，那时候父兄尚在，凉州铁骑还在身后。如今马氏一门，只剩你我二人了。' },
        { speaker: '马超', portraitId: 'machao', text: '只要有朝一日能再踏入关中，望一眼槐里故土，这点委屈算得了什么。' },
        { speaker: '旁白', text: '枪尖映出冷雨。直至章武二年病逝，马超终究未能再回关中，临终唯以宗族托付刘备。' },
      ],
    },
    {
      id: 'pov_huangzhong_dingjun',
      code: 'POV-05',
      group: 'five_tigers',
      heroId: 'huangzhong',
      title: '黄忠 · 定军白发·老骥伏枥',
      year: '建安二十四年春 · 219年',
      minChapter: 6,
      maxChapter: 6,
      triggerScope: 'town',
      townIds: ['hanzhong', 'chengdu'],
      requireParty: ['huangzhong'],
      forbidFlags: ['dead_huang_zhong'],
      checkAliveIds: ['huangzhong'],
      rosterUnlockIds: ['huangzhong', 'fazheng'],
      directing: { bgDim: 0.4, bgmShift: 'chronicle', sfx: 'war_drum' },
      beats: [
        { speaker: '旁白', text: '阳平关外寒风猎猎，年逾六旬的黄忠独自校紧铁胎弓弦，双手稳如磐石。' },
        { speaker: '法正', text: '老将军，关云长远在荆州，闻听您位列前锋，听说颇有微词。' },
        { speaker: '黄忠', portraitId: 'huangzhong', text: '（淡笑）关将军威震华夏，瞧不上我这荆州降将，也在情理之中。' },
        { speaker: '法正', text: '那明日定军山之战，夏侯渊素以轻骑急袭闻名，老将军有几分把握？' },
        { speaker: '黄忠', portraitId: 'huangzhong', text: '军中从不凭嘴舌论资历，只凭阵前首级说话。军师只需替老夫看好山势战机。' },
        { speaker: '法正', text: '好！明日夏侯渊出营修补鹿角之时，我于山顶举白旗为号。' },
        { speaker: '黄忠', portraitId: 'huangzhong', text: '旗起，老夫便率军直冲敌阵！叫天下人看看，白发之弓还能不能射穿中军！' },
      ],
    },
    {
      id: 'pov_caocao_xunyu',
      code: 'POV-06',
      group: 'cross_faction',
      heroId: 'caocao',
      title: '曹操与荀彧 · 许都孤灯·汉臣与魏公',
      year: '建安十七年 · 212年',
      minChapter: 4,
      maxChapter: 5,
      triggerScope: 'interlude',
      townIds: ['jingzhou', 'xiangyang_v', 'baidi_v'],
      requireParty: [],
      forbidFlags: [],
      checkAliveIds: [],
      rosterUnlockIds: ['caocao', 'xunyu'],
      directing: { bgDim: 0.6, bgmShift: 'chronicle', sfx: 'ui_scroll' },
      beats: [
        { speaker: '旁白', text: '建安十七年，许都相府。自赤壁折戟，曹魏整军经武，朝堂却因「进爵魏公」暗流涌动。' },
        { speaker: '曹操', portraitId: 'caocao', text: '文若，自兖州起兵至今二十载，你为孤守住后方、举荐贤才，功莫大焉。' },
        { speaker: '荀彧', text: '明公兴义兵以匡朝宁国，彧不敢辞劳。然九锡魏公之议，实非君子爱人以德之道。' },
        { speaker: '曹操', portraitId: 'caocao', text: '（沉默片刻）若无孤在，不知几人称帝、几人称王。如今大业未竟，难道还要拘泥虚名？' },
        { speaker: '荀彧', text: '虚名背后，是汉室四百年正朔，也是当年你我约定「兴复汉室」的初心。' },
        { speaker: '曹操', portraitId: 'caocao', text: '初心……天下人要的是太平饭，不是一张空诏书。罢了，你先退下吧。' },
        { speaker: '旁白', text: '这一夜之后，君臣二十年相知终成绝响。同年冬，荀彧忧死寿春。' },
      ],
    },
    {
      id: 'pov_zhouyu_lusu',
      code: 'POV-07',
      group: 'cross_faction',
      heroId: 'zhouyu',
      title: '周瑜与鲁肃 · 柴桑听涛·江东之策',
      year: '建安十三年秋 · 208年',
      minChapter: 4,
      maxChapter: 4,
      triggerScope: 'interlude',
      townIds: ['jiangxia', 'chaisang_v', 'xiangyang_v'],
      requireParty: [],
      forbidFlags: [],
      checkAliveIds: [],
      rosterUnlockIds: ['zhouyu', 'lusu'],
      directing: { bgDim: 0.45, bgmShift: 'world', sfx: 'water_flow' },
      beats: [
        { speaker: '旁白', text: '柴桑江畔，曹军八十万檄文已至，江东群臣主降者众。' },
        { speaker: '鲁肃', text: '公瑾，张子布等江东旧族皆劝将军迎降，唯恐兵连祸结、损及宗族田产。' },
        { speaker: '周瑜', portraitId: 'zhouyu', text: '众人皆可降曹操，唯独将军与你我不可降。迎降不过保住官爵，将军却会失去江东基业。' },
        { speaker: '鲁肃', text: '联刘抗曹虽是良策，可刘玄德枭雄之姿，若真破了曹操，荆州归属必成隐患。' },
        { speaker: '周瑜', portraitId: 'zhouyu', text: '眼下大敌当前，先联手破曹再说。只要江东水师尚在，长江天险便握在我手。' },
        { speaker: '鲁肃', text: '既如此，肃便去与诸葛孔明敲定合兵之期。江东存亡，在此一举。' },
      ],
    },
    {
      id: 'pov_jiangwei_dengai',
      code: 'POV-08',
      group: 'cross_faction',
      heroId: 'jiangwei',
      title: '姜维与邓艾 · 陇右双影·迟暮棋局',
      year: '延熙十八年 · 255年',
      minChapter: 7,
      maxChapter: 8,
      triggerScope: 'interlude',
      townIds: ['qishan', 'wuzhang', 'chengdu', 'changan'],
      requireParty: [],
      forbidFlags: [],
      checkAliveIds: [],
      requireAnyFlags: ['dead_zhuge_liang', 'zhuge_survived'],
      rosterUnlockIds: ['jiangwei', 'dengai'],
      directing: { bgDim: 0.55, bgmShift: 'chronicle', sfx: 'mountain_wind' },
      beats: [
        { speaker: '旁白', text: '陇右风沙渐起。相隔百里，两座大营的烛火在夜色中遥遥相对。' },
        { speaker: '邓艾', portraitId: 'dengai', text: '（魏营）我本棘阳寒门屯田吏，口吃少言，承蒙太傅提拔方至今日。姜维善战，却孤军无援。' },
        { speaker: '姜维', portraitId: 'jiangwei', text: '（汉营）我本天水降将，蒙丞相国士相待。朝中黄皓弄权，蜀土疲弊，可若停下北伐，季汉便只剩坐以待毙。' },
        { speaker: '邓艾', portraitId: 'dengai', text: '他攻我陇右，我便修渠屯田、断其粮道；只要耗干蜀中民力，剑阁再险也终有破绽。' },
        { speaker: '姜维', portraitId: 'jiangwei', text: '邓士载步步为营，实乃劲敌。纵使明知前路维艰，这一局，维也只能落子到底。' },
        { speaker: '旁白', text: '两个出身相似的寒门将帅，在三国的最后十年里，以万里山川为盘，走完了乱世的终章。' },
      ],
    },
  ];

  TSG.POV_STORIES = POV_LIST;

  function hasFlag(state, key) {
    return !!(state && state.storyState && state.storyState.flags && state.storyState.flags[key]);
  }

  function inRoster(state, id) {
    if (!state || !id) return false;
    var p = Array.isArray(state.party) ? state.party : [];
    var r = Array.isArray(state.reserves) ? state.reserves : [];
    return p.some(function (g) { return g && g.id === id; }) || r.some(function (g) { return g && g.id === id; });
  }

  TSG.POVStories = {
    getAll: function () {
      return POV_LIST;
    },

    getById: function (id) {
      return POV_LIST.find(function (p) { return p.id === id; }) || null;
    },

    getUnlockedList: function (state) {
      var seen = (state && state.seenPovStories) || {};
      return POV_LIST.filter(function (p) { return !!seen[p.id]; });
    },

    canTrigger: function (state, story, ctx) {
      if (!state || !story) return { ok: false, reason: 'invalid_args' };
      var seen = state.seenPovStories || {};
      if (seen[story.id]) return { ok: false, reason: 'already_seen' };
      var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
      if (typeof story.minChapter === 'number' && ch < story.minChapter) return { ok: false, reason: 'chapter_too_early' };
      if (typeof story.maxChapter === 'number' && ch > story.maxChapter) return { ok: false, reason: 'chapter_too_late' };
      if (ctx && ctx.townId && Array.isArray(story.townIds) && story.townIds.length > 0) {
        if (story.townIds.indexOf(ctx.townId) < 0) return { ok: false, reason: 'town_mismatch' };
      }
      if (Array.isArray(story.requireParty)) {
        for (var i = 0; i < story.requireParty.length; i++) {
          if (!inRoster(state, story.requireParty[i])) return { ok: false, reason: 'missing_party_' + story.requireParty[i] };
        }
      }
      if (Array.isArray(story.forbidFlags)) {
        for (var f = 0; f < story.forbidFlags.length; f++) {
          if (hasFlag(state, story.forbidFlags[f])) return { ok: false, reason: 'forbidden_flag_' + story.forbidFlags[f] };
        }
      }
      if (Array.isArray(story.requireAnyFlags) && story.requireAnyFlags.length > 0) {
        var anyOk = story.requireAnyFlags.some(function (fk) { return hasFlag(state, fk); });
        if (!anyOk) return { ok: false, reason: 'missing_required_flag' };
      }
      if (Array.isArray(story.checkAliveIds) && TSG.OfficerAge && TSG.OfficerAge.isRetired) {
        for (var a = 0; a < story.checkAliveIds.length; a++) {
          if (TSG.OfficerAge.isRetired(story.checkAliveIds[a], state)) {
            return { ok: false, reason: 'retired_' + story.checkAliveIds[a] };
          }
        }
      }
      if (story.beats.some(b=>TSG.isSpeakerDeceased?.(b.speaker,state))) return {ok:false, reason:'speaker_unavailable'};
      return { ok: true };
    },

    peekForTown: function (state, townId) {
      if (!state || !townId) return null;
      for (var i = 0; i < POV_LIST.length; i++) {
        var st = POV_LIST[i];
        var chk = this.canTrigger(state, st, { townId: townId });
        if (chk.ok) return st;
      }
      return null;
    },

    markSeen: function (state, storyOrId) {
      if (!state || !storyOrId) return;
      var st = typeof storyOrId === 'string'
        ? POV_LIST.find(function (p) { return p.id === storyOrId; })
        : storyOrId;
      if (!st) return;
      state.seenPovStories = state.seenPovStories || {};
      state.seenPovStories[st.id] = true;
      if (Array.isArray(st.rosterUnlockIds) && TSG.Roster && TSG.Roster.markSeen) {
        st.rosterUnlockIds.forEach(function (rid) { TSG.Roster.markSeen(state, rid); });
      }
    },

    triggerForTown: function (state, townId) {
      var st = this.peekForTown(state, townId);
      if (st) this.markSeen(state, st);
      return st;
    },
  };
})();
