(function () {
  window.TSG = window.TSG || {};

  // Zero-fetch file:// mirror of data/story/act2_events.json (Task 009 expanded multi-beat)
  TSG.ACT2_EVENTS = {
    "schema_version": 1,
    "act": "ACT_2",
    "era_span": "208-223",
    "stages": [
      "Cutscene",
      "PreBattleDialogue",
      "BattleSlice",
      "Settlement",
      "EpitaphCard"
    ],
    "external_requires_flags": [
      "act1_cleared"
    ],
    "declared_flags": [
      "jing_base_ready",
      "a2_e02_huangzhong_recruited",
      "a2_e03_zhouyu_deceased",
      "a2_e04_machao_recruited",
      "ma_chao_distrust",
      "a2_e05_pangtong_deceased",
      "yi_acquired",
      "a2_e06_hanzhong_secured",
      "cao_zhang_north_cut_seen",
      "a2_e07_xiangfan_flood_done",
      "a2_e08_guan_family_deceased",
      "a2_e09_zhangfei_deceased",
      "epitaph_zhang_fei_unlocked",
      "a2_e10_baidi_entrust_done",
      "act2_cleared"
    ],
    "events": [
      {
        "id": "A2_E01_NANJUN_FOUR_COMMANDERIES",
        "act": "ACT_2",
        "title": "南郡定局·荆南四郡",
        "stage": "Settlement",
        "city_id": "jiangling",
        "basis": "history",
        "requires_flags": [
          "act1_cleared"
        ],
        "sets_flags": [
          "jing_base_ready"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十四年，南郡久攻耗粮极甚。"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆南四郡米谷丰足，可解燃眉。"
          },
          {
            "speaker": "刘备",
            "text": "兵过之处，切勿惊扰耕种之民。"
          },
          {
            "speaker": "荆州迁民",
            "text": "自当阳南渡，家当早丢在江北，只求此城不再换旗。"
          },
          {
            "speaker": "关羽",
            "text": "江陵水陆交会，须设哨严备北军。"
          },
          {
            "speaker": "张飞",
            "text": "各郡府库已开，先计口核实民籍。"
          },
          {
            "speaker": "赵云",
            "text": "桂阳仓廪完好，足支三军半载。"
          },
          {
            "speaker": "诸葛亮",
            "text": "四郡既定，荆楚始成巩固后方。"
          },
          {
            "speaker": "旁白",
            "text": "然而江东盟约，亦暗生隙端。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十四年，南郡久攻耗粮极甚。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆南四郡米谷丰足，可解燃眉。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "兵过之处，切勿惊扰耕种之民。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "荆州迁民",
            "text": "自当阳南渡，家当早丢在江北，只求此城不再换旗。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "江陵水陆交会，须设哨严备北军。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "张飞",
            "text": "各郡府库已开，先计口核实民籍。",
            "stage": "post_battle"
          },
          {
            "speaker": "赵云",
            "text": "桂阳仓廪完好，足支三军半载。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "四郡既定，荆楚始成巩固后方。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "然而江东盟约，亦暗生隙端。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E02_REC_HUANG_ZHONG",
        "act": "ACT_2",
        "title": "长沙收将·老当益壮",
        "stage": "Settlement",
        "city_id": "changsha",
        "basis": "history",
        "requires_flags": [
          "jing_base_ready"
        ],
        "sets_flags": [
          "a2_e02_huangzhong_recruited"
        ],
        "recruits": [
          "huang_zhong"
        ],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十四年，关羽率军抵长沙。"
          },
          {
            "speaker": "旁白",
            "text": "城内百姓闭户，军粮仅敷旬日。"
          },
          {
            "speaker": "关羽",
            "text": "长沙守将老成，切不可轻视。"
          },
          {
            "speaker": "黄忠",
            "text": "汉升虽老，犹能挽强弓守孤城。"
          },
          {
            "speaker": "关羽",
            "text": "将军忠于职守，关某敬佩三分。"
          },
          {
            "speaker": "关羽",
            "text": "今日两军对垒，各凭本事分晓。"
          },
          {
            "speaker": "黄忠",
            "text": "昨日马失前蹄，君不趁危相加。"
          },
          {
            "speaker": "黄忠",
            "text": "此等义气，胜于十万精兵之威。"
          },
          {
            "speaker": "关羽",
            "text": "城破勿扰百姓，长沙可免兵火。"
          },
          {
            "speaker": "黄忠",
            "text": "既遇仁义之师，某愿归降效力。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十四年，关羽率军抵长沙。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "城内百姓闭户，军粮仅敷旬日。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "长沙守将老成，切不可轻视。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "黄忠",
            "text": "汉升虽老，犹能挽强弓守孤城。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "将军忠于职守，关某敬佩三分。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "今日两军对垒，各凭本事分晓。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "黄忠",
            "text": "昨日马失前蹄，君不趁危相加。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "黄忠",
            "text": "此等义气，胜于十万精兵之威。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "城破勿扰百姓，长沙可免兵火。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "黄忠",
            "text": "既遇仁义之师，某愿归降效力。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E03_DEATH_ZHOU_YU",
        "act": "ACT_2",
        "title": "巴丘陨星·江东遗愿",
        "stage": "EpitaphCard",
        "city_id": "jiangling",
        "basis": "history",
        "requires_flags": [
          "a2_e02_huangzhong_recruited"
        ],
        "sets_flags": [
          "a2_e03_zhouyu_deceased"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十五年，周瑜病卒于巴丘。"
          },
          {
            "speaker": "周瑜",
            "text": "西取巴蜀，本欲为江东固上游。"
          },
          {
            "speaker": "周瑜",
            "text": "惜天不假年，中道竟阻于病榻。"
          },
          {
            "speaker": "鲁肃",
            "text": "公瑾安心，肃当继续维护联盟。"
          },
          {
            "speaker": "周瑜",
            "text": "北敌未平，切莫先与西邻相煎。"
          },
          {
            "speaker": "旁白",
            "text": "是年周瑜年仅三十六，江东震悼。"
          },
          {
            "speaker": "诸葛亮",
            "text": "公瑾才略绝伦，惜各为其主耳。"
          },
          {
            "speaker": "旁白",
            "text": "江陵风急，孤灯长照旧盟书。"
          }
        ],
        "epitaph_card": {
          "id": "a2_e03_zhouyu_epitaph",
          "generalId": "zhouyu",
          "name": "周瑜",
          "era": "建安十五年（210年）",
          "basis": "history",
          "style": "black_screen_white_text",
          "premonition": "江陵秋雨寒入帐帷，瑜伏案圈点蜀道图，咳血染墨而不止。",
          "farewell": "公瑾虽欲与诸君并取巴蜀、直逼中原，天不假年；鲁子敬可代任事。",
          "epitaph": "赤壁火照大江寒，三十六载绝弦音；江东风流止巴丘，遗策空余二分图。",
          "flagLinks": [
            "a2_e03_zhouyu_deceased"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十五年，周瑜病卒于巴丘。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "周瑜",
            "text": "西取巴蜀，本欲为江东固上游。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "周瑜",
            "text": "惜天不假年，中道竟阻于病榻。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "鲁肃",
            "text": "公瑾安心，肃当继续维护联盟。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "周瑜",
            "text": "北敌未平，切莫先与西邻相煎。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "是年周瑜年仅三十六，江东震悼。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "公瑾才略绝伦，惜各为其主耳。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "江陵风急，孤灯长照旧盟书。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E04_REC_MA_CHAO",
        "act": "ACT_2",
        "title": "葭萌来降·锦马归营",
        "stage": "Settlement",
        "city_id": "jiameng",
        "basis": "history",
        "requires_flags": [
          "a2_e03_zhouyu_deceased"
        ],
        "sets_flags": [
          "a2_e04_machao_recruited",
          "ma_chao_distrust"
        ],
        "recruits": [
          "ma_chao"
        ],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十九年，马超率部至葭萌关。"
          },
          {
            "speaker": "旁白",
            "text": "西凉故土兵燹，士卒多有思归意。"
          },
          {
            "speaker": "马超",
            "text": "家室散失，惟求一安身之处。"
          },
          {
            "speaker": "张飞",
            "text": "葭萌关前，先听你报上名号。"
          },
          {
            "speaker": "马超",
            "text": "扶风马孟起，不敢相欺于关下。"
          },
          {
            "speaker": "刘备",
            "text": "孟起半生飘零，备甚为怜惜。"
          },
          {
            "speaker": "刘备",
            "text": "若愿同护益州，城外万民免战。"
          },
          {
            "speaker": "张飞",
            "text": "既是豪杰归诚，且收兵议事。"
          },
          {
            "speaker": "马超",
            "text": "今得明主相待，超愿效力前驱。"
          },
          {
            "speaker": "旁白",
            "text": "成都望见旗帜，遂决意开城归附。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十九年，马超率部至葭萌关。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "西凉故土兵燹，士卒多有思归意。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "马超",
            "text": "家室散失，惟求一安身之处。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张飞",
            "text": "葭萌关前，先听你报上名号。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "马超",
            "text": "扶风马孟起，不敢相欺于关下。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "刘备",
            "text": "孟起半生飘零，备甚为怜惜。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "刘备",
            "text": "若愿同护益州，城外万民免战。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张飞",
            "text": "既是豪杰归诚，且收兵议事。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "马超",
            "text": "今得明主相待，超愿效力前驱。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "成都望见旗帜，遂决意开城归附。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E05_DEATH_PANG_TONG",
        "act": "ACT_2",
        "title": "雒城折翼·益州初定",
        "stage": "EpitaphCard",
        "city_id": "chengdu",
        "basis": "history",
        "requires_flags": [
          "a2_e04_machao_recruited"
        ],
        "sets_flags": [
          "a2_e05_pangtong_deceased",
          "yi_acquired"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安十九年，进军雒城，道阻山险。"
          },
          {
            "speaker": "庞统",
            "text": "益州久经乱政，速定方可安民。"
          },
          {
            "speaker": "刘备",
            "text": "士元勿躁，前路山道易藏伏兵。"
          },
          {
            "speaker": "庞统",
            "text": "机不可失，某自当前行督战。"
          },
          {
            "speaker": "旁白",
            "text": "流矢骤至，庞统竟殁于雒城之下。"
          },
          {
            "speaker": "刘备",
            "text": "损我股肱，虽得西川亦难欢颜。"
          },
          {
            "speaker": "诸葛亮",
            "text": "士元遗愿，在于蜀中法度清明。"
          },
          {
            "speaker": "旁白",
            "text": "凤雏折翼，年仅三十六岁。"
          }
        ],
        "epitaph_card": {
          "id": "a2_e05_pangtong_epitaph",
          "generalId": "pangtong",
          "name": "庞统",
          "era": "建安十九年（214年）",
          "basis": "history",
          "style": "black_screen_white_text",
          "premonition": "蜀道乱石横陈，士元望雒城箭楼低声叹曰：今日取城，或难兼全。",
          "farewell": "主公入主益州大局已定，统先行一步，勿以一人之失误全军进止。",
          "epitaph": "凤雏振翅越巴山，一矢陨命雒城关；益州既定君不见，青史长留士元名。",
          "flagLinks": [
            "a2_e05_pangtong_deceased",
            "yi_acquired"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安十九年，进军雒城，道阻山险。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "庞统",
            "text": "益州久经乱政，速定方可安民。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "士元勿躁，前路山道易藏伏兵。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "庞统",
            "text": "机不可失，某自当前行督战。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "流矢骤至，庞统竟殁于雒城之下。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "刘备",
            "text": "损我股肱，虽得西川亦难欢颜。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "士元遗愿，在于蜀中法度清明。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "凤雏折翼，年仅三十六岁。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E06_HANZHONG_CAO_ZHANG_CUT",
        "act": "ACT_2",
        "title": "汉中称王·北塞曹彰",
        "stage": "Cutscene",
        "city_id": "hanzhong",
        "basis": "history",
        "requires_flags": [
          "yi_acquired"
        ],
        "sets_flags": [
          "a2_e06_hanzhong_secured",
          "cao_zhang_north_cut_seen"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安二十四年，汉中定军山战起。"
          },
          {
            "speaker": "旁白",
            "text": "褒斜栈道崎岖，运粮牛马疲敝。"
          },
          {
            "speaker": "黄忠",
            "text": "汉中失之则益州危，今日须定。"
          },
          {
            "speaker": "法正",
            "text": "山势高峻，宜待敌疲而击其虚。"
          },
          {
            "speaker": "刘备",
            "text": "北军曹彰亦援斜谷，切莫追过。"
          },
          {
            "speaker": "诸葛亮",
            "text": "曹操既退，当急迁汉民休养生息。"
          },
          {
            "speaker": "旁白",
            "text": "是年秋，刘备于汉中称汉中王。"
          },
          {
            "speaker": "旁白",
            "text": "然襄樊霖雨将至，风波暗涌。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安二十四年，汉中定军山战起。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "褒斜栈道崎岖，运粮牛马疲敝。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "黄忠",
            "text": "汉中失之则益州危，今日须定。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "法正",
            "text": "山势高峻，宜待敌疲而击其虚。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "北军曹彰亦援斜谷，切莫追过。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "曹操既退，当急迁汉民休养生息。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "是年秋，刘备于汉中称汉中王。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "然襄樊霖雨将至，风波暗涌。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E07_FLOOD_SEVEN_ARMIES",
        "act": "ACT_2",
        "title": "襄樊霖雨·水淹七军",
        "stage": "BattleSlice",
        "city_id": "fancheng",
        "mechanic_tag": "rising_water",
        "basis": "history",
        "requires_flags": [
          "yi_acquired"
        ],
        "sets_flags": [
          "a2_e07_xiangfan_flood_done"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安二十四年秋，汉水连日暴雨。"
          },
          {
            "speaker": "旁白",
            "text": "襄樊田舍尽没，两军粮道皆阻。"
          },
          {
            "speaker": "关羽",
            "text": "霖雨不止，汉水暴涨逾数丈。"
          },
          {
            "speaker": "关羽",
            "text": "于禁七军屯于洼地，已成孤岛。"
          },
          {
            "speaker": "曹军校尉",
            "text": "水势骤起，高地难容数万兵马。"
          },
          {
            "speaker": "关羽",
            "text": "可驾舟逼降，勿纵兵滥杀降卒。"
          },
          {
            "speaker": "关平",
            "text": "降军三万余，然营中存粮不足。"
          },
          {
            "speaker": "关羽",
            "text": "先取江陵漕粮，切勿断了民食。"
          },
          {
            "speaker": "旁白",
            "text": "水淹七军威震华夏，然江东已动。"
          },
          {
            "speaker": "关羽",
            "text": "东吴吕蒙竟渡江，后路已断。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安二十四年秋，汉水连日暴雨。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "襄樊田舍尽没，两军粮道皆阻。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "霖雨不止，汉水暴涨逾数丈。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "于禁七军屯于洼地，已成孤岛。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "曹军校尉",
            "text": "水势骤起，高地难容数万兵马。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "可驾舟逼降，勿纵兵滥杀降卒。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关平",
            "text": "降军三万余，然营中存粮不足。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "关羽",
            "text": "先取江陵漕粮，切勿断了民食。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "水淹七军威震华夏，然江东已动。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "关羽",
            "text": "东吴吕蒙竟渡江，后路已断。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E08_DEATH_GUAN_FAMILY",
        "act": "ACT_2",
        "title": "麦城孤烟·父子忠烈",
        "stage": "EpitaphCard",
        "city_id": "jiangling",
        "basis": "history",
        "requires_flags": [
          "a2_e07_xiangfan_flood_done"
        ],
        "sets_flags": [
          "a2_e08_guan_family_deceased"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建安二十四年冬，江陵失守。"
          },
          {
            "speaker": "旁白",
            "text": "士卒家属尽在城中，军心遂散。"
          },
          {
            "speaker": "关羽",
            "text": "既至麦城，惟有与子共赴大义。"
          },
          {
            "speaker": "关平",
            "text": "儿随父亲半生，今夜绝不独生。"
          },
          {
            "speaker": "旁白",
            "text": "雪雾封山，父子二人尽忠于麦城。"
          },
          {
            "speaker": "刘备",
            "text": "痛哉云长，三十载患难竟绝于此。"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆州既失，隆中全策已折其半。"
          },
          {
            "speaker": "旁白",
            "text": "临沮风雪掩忠骨，父子义从同赴国难，清风长存史册。"
          }
        ],
        "epitaph_cards": [
          {
            "id": "a2_e08_guanyu_epitaph",
            "generalId": "guanyu",
            "name": "关羽",
            "era": "建安二十四年（219年）",
            "basis": "history",
            "style": "black_screen_white_text",
            "premonition": "荆江烽火未熄，关羽登麦城北望，见雪压旗杆而汉军粮尽无援。",
            "farewell": "玉可碎而不可改其白，竹可焚而不可毁其节；吾与平儿归义汉室，无所愧也。",
            "epitaph": "威震华夏水淹七军，孤城落日临沮断魂；青龙偃月今何在，千古独称关壮缪。",
            "flagLinks": [
              "a2_e08_guan_family_deceased"
            ]
          },
          {
            "id": "a2_e08_guanping_epitaph",
            "generalId": "guanping",
            "name": "关平",
            "era": "建安二十四年（219年）",
            "basis": "history",
            "style": "black_screen_white_text",
            "premonition": "突围夜雪蔽道，关平勒马回护父后，明知吴军伏骑已合围山谷。",
            "farewell": "父帅先走，孩儿愿以一身挡此关口，生同军伍，死亦不离。",
            "epitaph": "随征半生无怨尤，临沮血溅父子同归；史笔虽简名未泯，忠孝长存麦城烟。",
            "flagLinks": [
              "a2_e08_guan_family_deceased"
            ]
          },
          {
            "id": "a2_e08_zhoucang_epitaph",
            "generalId": "zhoucang",
            "name": "周仓",
            "era": "建安二十四年（219年）",
            "basis": "romance",
            "style": "black_screen_white_text",
            "premonition": "麦城鼓角骤歇，周仓攥紧偃月刀柄望向西山，久久不闻还马之声。",
            "farewell": "将军与少将军既已殉节，某受重恩多年，岂敢独生于世。",
            "epitaph": "卧牛山归义不回头，执刀相随十余秋；麦城城头挥剑殉主，赤心不愧忠义传。",
            "flagLinks": [
              "a2_e08_guan_family_deceased"
            ]
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建安二十四年冬，江陵失守。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "士卒家属尽在城中，军心遂散。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关羽",
            "text": "既至麦城，惟有与子共赴大义。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "关平",
            "text": "儿随父亲半生，今夜绝不独生。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "雪雾封山，父子二人尽忠于麦城。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "痛哉云长，三十载患难竟绝于此。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "荆州既失，隆中全策已折其半。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "临沮风雪掩忠骨，父子义从同赴国难，清风长存史册。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E09_DEATH_ZHANG_FEI",
        "act": "ACT_2",
        "title": "阆中夜变·桃园独余",
        "stage": "EpitaphCard",
        "city_id": "chengdu",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "a2_e08_guan_family_deceased"
        ],
        "sets_flags": [
          "a2_e09_zhangfei_deceased",
          "epitaph_zhang_fei_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "章武元年，张飞驻兵阆中整军。"
          },
          {
            "speaker": "旁白",
            "text": "营中连日赶制白旗白甲，士卒疲惫。"
          },
          {
            "speaker": "张飞",
            "text": "限期三日备齐甲仗，逾期依法处。"
          },
          {
            "speaker": "刘备",
            "text": "昔日屡劝翼德，切莫轻刑士卒。"
          },
          {
            "speaker": "旁白",
            "text": "是夜阆中骤变，帐下卒竟生祸心。"
          },
          {
            "speaker": "刘备",
            "text": "噫，飞死矣。桃园三杰今余一人。"
          },
          {
            "speaker": "诸葛亮",
            "text": "痛失猛将，东征之事更须慎思。"
          },
          {
            "speaker": "旁白",
            "text": "阆江夜涛不止，空余孤灯照甲。"
          }
        ],
        "epitaph_card": {
          "id": "a2_e09_zhangfei_epitaph",
          "character_id": "zhang_fei",
          "generalId": "zhangfei",
          "name": "张飞",
          "year_ce": 221,
          "era": "章武元年（221年）",
          "chapter_id": "ACT_2",
          "protocol_tier": "full_three_part",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_zhang_fei_unlocked",
          "premonition": "闻关羽殉难，白袍缟素，连日饮酒鞭挞部下；阆中大营擂鼓誓师，急于三日内发兵伐吴，未及合兵已生内变。",
          "premonition_detail": {
            "lead_scenes": 2,
            "signals": [
              "闻关羽殉难，白袍缟素，连日饮酒鞭挞部下",
              "阆中大营擂鼓誓师，急于三日内发兵伐吴，未及合兵已生内变"
            ]
          },
          "farewell": "二哥先去了……大哥还在江陵等着俺！待俺提这丈八蛇矛，踏平东吴，再回来与兄弟们吃酒！",
          "farewell_detail": {
            "speaker_id": "zhang_fei",
            "line_semi_classical": "二哥先去了……大哥还在江陵等着俺！待俺提这丈八蛇矛，踏平东吴，再回来与兄弟们吃酒！"
          },
          "epitaph": "章武元年，车骑将军张飞遇害于阆中。\n猛如雷霆，烈如秋霜；兄弟未及合兵，已先赴黄泉。\n自此桃园三义，独余昭烈一人。",
          "epitaph_lines": [
            "章武元年，车骑将军张飞遇害于阆中。",
            "猛如雷霆，烈如秋霜；兄弟未及合兵，已先赴黄泉。",
            "自此桃园三义，独余昭烈一人。"
          ],
          "flagLinks": [
            "a2_e09_zhangfei_deceased",
            "epitaph_zhang_fei_unlocked"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "章武元年，张飞驻兵阆中整军。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "营中连日赶制白旗白甲，士卒疲惫。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "张飞",
            "text": "限期三日备齐甲仗，逾期依法处。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "昔日屡劝翼德，切莫轻刑士卒。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "是夜阆中骤变，帐下卒竟生祸心。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "噫，飞死矣。桃园三杰今余一人。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "痛失猛将，东征之事更须慎思。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "阆江夜涛不止，空余孤灯照甲。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A2_E10_YILING_BAIDI_ENTRUST",
        "act": "ACT_2",
        "title": "夷陵烽熄·白帝托孤",
        "stage": "EpitaphCard",
        "city_id": "baidi",
        "basis": "history",
        "requires_flags": [
          "a2_e09_zhangfei_deceased"
        ],
        "sets_flags": [
          "a2_e10_baidi_entrust_done",
          "act2_cleared"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "章武二年，夷陵连营七百里。"
          },
          {
            "speaker": "陆逊",
            "text": "蜀军连营依林，火势一发则前后难救。"
          },
          {
            "speaker": "刘备",
            "text": "数万子弟折于江岸，吾之过也。"
          },
          {
            "speaker": "旁白",
            "text": "章武三年春，先主病笃于白帝城。"
          },
          {
            "speaker": "刘备",
            "text": "君才十倍曹丕，必能安国终大事。"
          },
          {
            "speaker": "刘备",
            "text": "若嗣子可辅，辅之。勿违民心。"
          },
          {
            "speaker": "诸葛亮",
            "text": "臣敢竭股肱之力，效忠贞之节。"
          },
          {
            "speaker": "巴蜀农户",
            "text": "夷陵败讯传来，村里十户八家挂白，秋耕缺了壮丁。"
          },
          {
            "speaker": "峡口老卒",
            "text": "半辈血洒江岸，唯求后日少兴无名之师。"
          },
          {
            "speaker": "旁白",
            "text": "白帝托孤毕，蜀汉重担悉归卧龙。"
          }
        ],
        "epitaph_card": {
          "id": "a2_e10_liubei_epitaph",
          "generalId": "liubei",
          "name": "刘备",
          "era": "章武三年（223年）",
          "basis": "history",
          "style": "black_screen_white_text",
          "premonition": "永安春雾弥漫白帝城，先主自知不起，执丞相手久久不语。",
          "farewell": "君才十倍曹丕，必能安国，终定大事。若嗣子可辅，辅之；如其不才，君可自取。",
          "epitaph": "幽燕织席起微尘，半世颠沛不改仁；白帝一托江山重，季汉孤灯传后人。",
          "flagLinks": [
            "a2_e10_baidi_entrust_done",
            "act2_cleared"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "章武二年，夷陵连营七百里。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "陆逊",
            "text": "蜀军连营依林，火势一发则前后难救。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘备",
            "text": "数万子弟折于江岸，吾之过也。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "章武三年春，先主病笃于白帝城。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "君才十倍曹丕，必能安国终大事。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "若嗣子可辅，辅之。勿违民心。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "臣敢竭股肱之力，效忠贞之节。",
            "stage": "post_battle"
          },
          {
            "speaker": "巴蜀农户",
            "text": "夷陵败讯传来，村里十户八家挂白，秋耕缺了壮丁。",
            "stage": "post_battle"
          },
          {
            "speaker": "峡口老卒",
            "text": "半辈血洒江岸，唯求后日少兴无名之师。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "白帝托孤毕，蜀汉重担悉归卧龙。",
            "stage": "post_battle"
          }
        ]
      }
    ]
  };
})();
