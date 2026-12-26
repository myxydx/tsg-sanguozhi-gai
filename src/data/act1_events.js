(function () {
  window.TSG = window.TSG || {};

  // Zero-fetch file:// mirror of data/story/acts.json & data/story/act1_events.json
  TSG.ACTS_INDEX = {
    "schema_version": 1,
    "acts": [
      {
        "id": "ACT_1",
        "title": "幽燕初起·三分草创",
        "era_span": "184-208",
        "status": "ready",
        "events_file": "data/story/act1_events.json",
        "event_count": 7
      },
      {
        "id": "ACT_2",
        "title": "荆益鼎立·汉中称王",
        "era_span": "209-223",
        "status": "ready",
        "events_file": "data/story/act2_events.json",
        "event_count": 10
      },
      {
        "id": "ACT_3",
        "title": "祁山北伐·秋风五丈",
        "era_span": "225-234",
        "status": "ready",
        "events_file": "data/story/act3_events.json",
        "event_count": 5
      },
      {
        "id": "ACT_4",
        "title": "陇右孤军·三分归晋",
        "era_span": "235-280",
        "status": "ready",
        "events_file": "data/story/act4_events.json",
        "event_count": 8
      }
    ]
  };

  TSG.ACT1_EVENTS = {
    "schema_version": 1,
    "act": "ACT_1",
    "stages": [
      "Cutscene",
      "PreBattleDialogue",
      "BattleSlice",
      "Settlement",
      "EpitaphCard"
    ],
    "declared_flags": [
      "a1_e01_prologue_done",
      "a1_e02_guan_zhang_recruited",
      "a1_e05_hulao_seen",
      "a1_e06_five_passes_ready",
      "a1_e06_wuchao_cutscene_only",
      "a1_e08_zhugeliang_recruited",
      "a1_e09_zhaoyun_recruited",
      "a1_e10_epitaph_seen",
      "act1_cleared"
    ],
    "events": [
      {
        "id": "A1_E01_YELLOW_TURBAN_PROLOGUE",
        "act": "ACT_1",
        "title": "中平起事·幽燕烽火",
        "stage": "Cutscene",
        "basis": "history",
        "requires_flags": [],
        "sets_flags": [
          "a1_e01_prologue_done"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "中平元年（184年），幽冀岁荒。"
          },
          {
            "speaker": "旁白",
            "text": "流民失田，太平道众结社起事。"
          },
          {
            "speaker": "旁白",
            "text": "州郡发檄，各县急募乡勇守城。"
          },
          {
            "speaker": "刘备",
            "text": "岁荒至此，百姓实无生路。"
          },
          {
            "speaker": "刘备",
            "text": "邹校尉所托，在于护住桑梓。"
          },
          {
            "speaker": "旁白",
            "text": "涿县粮仓将尽，官道流民日众。"
          },
          {
            "speaker": "刘备",
            "text": "既领乡勇，先安老幼，再图止戈。"
          },
          {
            "speaker": "黄巾农妇",
            "text": "旱了三年租税不减，不裹黄巾，娃连草根都啃不上。"
          },
          {
            "speaker": "幽州流民",
            "text": "官兵来征粮，道众来拉丁，咱只盼明春有种下地。"
          },
          {
            "speaker": "旁白",
            "text": "幽燕暮云低垂，兵戈之世自此始。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "中平元年（184年），幽冀岁荒。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "流民失田，太平道众结社起事。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "州郡发檄，各县急募乡勇守城。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "岁荒至此，百姓实无生路。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "邹校尉所托，在于护住桑梓。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "涿县粮仓将尽，官道流民日众。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "既领乡勇，先安老幼，再图止戈。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "黄巾农妇",
            "text": "旱了三年租税不减，不裹黄巾，娃连草根都啃不上。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "幽州流民",
            "text": "官兵来征粮，道众来拉丁，咱只盼明春有种下地。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "幽燕暮云低垂，兵戈之世自此始。",
            "stage": "pre_battle_map"
          }
        ]
      },
      {
        "id": "A1_E02_REC_GUAN_ZHANG",
        "act": "ACT_1",
        "title": "桃园结义·誓共患难",
        "stage": "Cutscene",
        "basis": "romance",
        "requires_flags": [
          "a1_e01_prologue_done"
        ],
        "sets_flags": [
          "a1_e02_guan_zhang_recruited"
        ],
        "recruits": [
          "guan_yu",
          "zhang_fei"
        ],
        "dialogue": [
          {
            "speaker": "张飞",
            "text": "庄后桃林尚盛，俺愿尽出谷帛。"
          },
          {
            "speaker": "张飞",
            "text": "州郡征兵急切，总得有人护乡里。"
          },
          {
            "speaker": "关羽",
            "text": "关某客游幽州，见民苦久矣。"
          },
          {
            "speaker": "关羽",
            "text": "玄德兄宽仁守信，某愿同行。"
          },
          {
            "speaker": "刘备",
            "text": "备本布衣，无尺土可封二位。"
          },
          {
            "speaker": "刘备",
            "text": "所愿者，惟不负乡亲与本心。"
          },
          {
            "speaker": "张飞",
            "text": "若能保涿郡无恙，何计富贵。"
          },
          {
            "speaker": "旁白",
            "text": "三人共举乡勇，自此同舟共济。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "张飞",
            "text": "庄后桃林尚盛，俺愿尽出谷帛。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "张飞",
            "text": "州郡征兵急切，总得有人护乡里。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "关某客游幽州，见民苦久矣。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "玄德兄宽仁守信，某愿同行。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "备本布衣，无尺土可封二位。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "所愿者，惟不负乡亲与本心。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "张飞",
            "text": "若能保涿郡无恙，何计富贵。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "三人共举乡勇，自此同舟共济。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A1_E05_HULAO_VANGUARD",
        "act": "ACT_1",
        "title": "虎牢关前·各怀异志",
        "stage": "PreBattleDialogue",
        "basis": "history",
        "requires_flags": [
          "a1_e02_guan_zhang_recruited"
        ],
        "sets_flags": [
          "a1_e05_hulao_seen"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "初平元年，诸侯会兵酸枣。"
          },
          {
            "speaker": "旁白",
            "text": "洛阳城外烟尘不绝，百姓迁徙。"
          },
          {
            "speaker": "曹操",
            "text": "诸公日夜置酒，无一人肯先登。"
          },
          {
            "speaker": "曹操",
            "text": "粮草日耗千石，迁延终非久计。"
          },
          {
            "speaker": "刘备",
            "text": "关隘险峻，强攻徒伤士卒。"
          },
          {
            "speaker": "刘备",
            "text": "然若各怀观望，洛阳民命何存。"
          },
          {
            "speaker": "关羽",
            "text": "前方关楼旗动，敌军已列阵。"
          },
          {
            "speaker": "张飞",
            "text": "既是虎牢当前，且先稳住中军。"
          },
          {
            "speaker": "旁白",
            "text": "关下寒风骤起，先锋鼓声震谷。"
          },
          {
            "speaker": "曹操",
            "text": "阵势既开，各营依令进退。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "初平元年，诸侯会兵酸枣。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "洛阳城外烟尘不绝，百姓迁徙。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "曹操",
            "text": "诸公日夜置酒，无一人肯先登。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "曹操",
            "text": "粮草日耗千石，迁延终非久计。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "刘备",
            "text": "关隘险峻，强攻徒伤士卒。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "刘备",
            "text": "然若各怀观望，洛阳民命何存。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "前方关楼旗动，敌军已列阵。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张飞",
            "text": "既是虎牢当前，且先稳住中军。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "关下寒风骤起，先锋鼓声震谷。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "曹操",
            "text": "阵势既开，各营依令进退。",
            "stage": "on_boss_phase"
          }
        ]
      },
      {
        "id": "A1_E06_FIVE_PASSES_SLICE",
        "act": "ACT_1",
        "title": "千里走单骑·五关护车",
        "stage": "BattleSlice",
        "basis": "romance",
        "slice_id": "A1_E06_FIVE_PASSES_SLICE",
        "wuchao_mode": "cutscene_only",
        "requires_flags": [
          "a1_e05_hulao_seen"
        ],
        "sets_flags": [
          "a1_e06_five_passes_ready",
          "a1_e06_wuchao_cutscene_only"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安五年，关羽护送车驾北归。"
          },
          {
            "speaker": "旁白",
            "text": "沿途五关严查，车马滞留泥道。"
          },
          {
            "speaker": "关羽",
            "text": "曹公昔日有约，某今日辞行。"
          },
          {
            "speaker": "关羽",
            "text": "车中皆是旧眷，绝不可受惊扰。"
          },
          {
            "speaker": "守关将",
            "text": "未见公文印信，不敢擅放车马。"
          },
          {
            "speaker": "关羽",
            "text": "关防有度，关某不敢相强。"
          },
          {
            "speaker": "关羽",
            "text": "然兄长音讯已明，须尽速归阵。"
          },
          {
            "speaker": "张飞",
            "text": "兄长安心护车，外围交由俺看顾。"
          },
          {
            "speaker": "旁白",
            "text": "风雪扑面，五关长路惟守信义。"
          },
          {
            "speaker": "旁白",
            "text": "官渡北岸火光冲天，乌巢粮草尽焚之讯已传至营中。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安五年，关羽护送车驾北归。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "沿途五关严查，车马滞留泥道。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "曹公昔日有约，某今日辞行。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "车中皆是旧眷，绝不可受惊扰。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "守关将",
            "text": "未见公文印信，不敢擅放车马。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "关防有度，关某不敢相强。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "然兄长音讯已明，须尽速归阵。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张飞",
            "text": "兄长安心护车，外围交由俺看顾。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "风雪扑面，五关长路惟守信义。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "官渡北岸火光冲天，乌巢粮草尽焚之讯已传至营中。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A1_E08_THREE_VISITS_LONGZHONG",
        "act": "ACT_1",
        "title": "三顾茅庐·隆中对策",
        "stage": "Settlement",
        "basis": "history",
        "requires_flags": [
          "a1_e06_five_passes_ready"
        ],
        "sets_flags": [
          "a1_e08_zhugeliang_recruited"
        ],
        "recruits": [
          "zhuge_liang"
        ],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十二年，刘备三顾隆中草庐。"
          },
          {
            "speaker": "旁白",
            "text": "汉水南岸流民渐多，荆州未安。"
          },
          {
            "speaker": "刘备",
            "text": "汉室倾颓，百姓流离于道路。"
          },
          {
            "speaker": "刘备",
            "text": "备不揣庸陋，愿闻安民之策。"
          },
          {
            "speaker": "诸葛亮",
            "text": "曹操拥兵百万，不可急与争锋。"
          },
          {
            "speaker": "诸葛亮",
            "text": "江东历三世，可为援而不可图。"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆益地险民富，乃安身立业之基。"
          },
          {
            "speaker": "刘备",
            "text": "先生之言，拨开数十年迷雾。"
          },
          {
            "speaker": "诸葛亮",
            "text": "既承厚意，亮愿尽微薄之力。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十二年，刘备三顾隆中草庐。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "汉水南岸流民渐多，荆州未安。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "汉室倾颓，百姓流离于道路。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "备不揣庸陋，愿闻安民之策。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "曹操拥兵百万，不可急与争锋。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "江东历三世，可为援而不可图。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆益地险民富，乃安身立业之基。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "先生之言，拨开数十年迷雾。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "既承厚意，亮愿尽微薄之力。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A1_E09_CHANGBAN_REC_ZHAO",
        "act": "ACT_1",
        "title": "长坂孤骑·子龙归阵",
        "stage": "Settlement",
        "basis": "history",
        "requires_flags": [
          "a1_e08_zhugeliang_recruited"
        ],
        "sets_flags": [
          "a1_e09_zhaoyun_recruited"
        ],
        "recruits": [
          "zhao_yun"
        ],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十三年，曹军南下荆襄。"
          },
          {
            "speaker": "旁白",
            "text": "百姓十余万随行，日行仅十余里。"
          },
          {
            "speaker": "刘备",
            "text": "夫济大事者，必以人为本。"
          },
          {
            "speaker": "刘备",
            "text": "民既归我，焉忍弃之于道途。"
          },
          {
            "speaker": "赵云",
            "text": "主公先行护民，某返阵寻人。"
          },
          {
            "speaker": "张飞",
            "text": "长坂桥头水急，俺在此断后。"
          },
          {
            "speaker": "曹操",
            "text": "刘备重民而不速走，可令轻骑追。"
          },
          {
            "speaker": "赵云",
            "text": "幼主与夫人无恙，请主公宽心。"
          },
          {
            "speaker": "诸葛亮",
            "text": "江夏水营已定，速议东吴联军。"
          },
          {
            "speaker": "周瑜",
            "text": "赤壁江雾初散，曹军连船将动。"
          },
          {
            "speaker": "旁白",
            "text": "一夕江火照天，天下三分初定。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十三年，曹军南下荆襄。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "百姓十余万随行，日行仅十余里。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "夫济大事者，必以人为本。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "刘备",
            "text": "民既归我，焉忍弃之于道途。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "赵云",
            "text": "主公先行护民，某返阵寻人。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张飞",
            "text": "长坂桥头水急，俺在此断后。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "曹操",
            "text": "刘备重民而不速走，可令轻骑追。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "赵云",
            "text": "幼主与夫人无恙，请主公宽心。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛亮",
            "text": "江夏水营已定，速议东吴联军。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "周瑜",
            "text": "赤壁江雾初散，曹军连船将动。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "旁白",
            "text": "一夕江火照天，天下三分初定。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A1_E10_ACT1_EPITAPH_HOOK",
        "act": "ACT_1",
        "title": "长坂余烬·忠义挽歌",
        "stage": "EpitaphCard",
        "basis": "romance",
        "requires_flags": [
          "a1_e09_zhaoyun_recruited"
        ],
        "sets_flags": [
          "a1_e10_epitaph_seen",
          "act1_cleared"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "长坂余烬未冷，江汉烽烟渐收。"
          },
          {
            "speaker": "刘备",
            "text": "此役死伤枕藉，当先收葬枯骨。"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆州士民惶惶，宜轻赋以安之。"
          },
          {
            "speaker": "赵云",
            "text": "北军虽退，后路粮运仍需严护。"
          },
          {
            "speaker": "关羽",
            "text": "江夏水寨尚稳，可暂作凭依。"
          },
          {
            "speaker": "张飞",
            "text": "这一程苦战，总算没丢下乡亲。"
          },
          {
            "speaker": "旁白",
            "text": "史笔留痕，忠义二字不轻落墨。"
          },
          {
            "speaker": "旁白",
            "text": "第一幕终，荆益新局徐徐展开。"
          }
        ],
        "epitaph_card": {
          "id": "a1_changban_fallen_vanguard",
          "generalId": "zhaoyun",
          "name": "长坂殿后卒",
          "era": "建安十三年",
          "basis": "history",
          "style": "black_screen_white_text",
          "premonition": "江陵道上尘埃蔽日，后军断桥者皆知未必生还。",
          "farewell": "夫人与小儿先渡，某等守此桥头片刻。",
          "epitaph": "名姓未登列传，然长坂生灵因之得渡。"
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "长坂余烬未冷，江汉烽烟渐收。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "此役死伤枕藉，当先收葬枯骨。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆州士民惶惶，宜轻赋以安之。",
            "stage": "post_battle"
          },
          {
            "speaker": "赵云",
            "text": "北军虽退，后路粮运仍需严护。",
            "stage": "post_battle"
          },
          {
            "speaker": "关羽",
            "text": "江夏水寨尚稳，可暂作凭依。",
            "stage": "post_battle"
          },
          {
            "speaker": "张飞",
            "text": "这一程苦战，总算没丢下乡亲。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "史笔留痕，忠义二字不轻落墨。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "第一幕终，荆益新局徐徐展开。",
            "stage": "post_battle"
          }
        ]
      }
    ]
  };
})();
