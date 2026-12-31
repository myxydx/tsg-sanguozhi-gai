(function () {
  window.TSG = window.TSG || {};

  // Zero-fetch file:// mirror of data/story/act4_events.json (Task 009 expanded multi-beat)
  TSG.ACT4_EVENTS = {
    "schema_version": 1,
    "act": "ACT_4",
    "era_span": "235-280",
    "stages": [
      "Cutscene",
      "PreBattleDialogue",
      "BattleSlice",
      "Settlement",
      "EpitaphCard"
    ],
    "external_requires_flags": [
      "act3_cleared"
    ],
    "declared_flags": [
      "liaodong_contrast_done",
      "epitaph_gongsun_yuan_unlocked",
      "dangu_scar",
      "tazhong_ready",
      "dead_zhuge_zhan",
      "epitaph_zhuge_zhan_unlocked",
      "epitaph_zhuge_shang_unlocked",
      "if_gate_check",
      "if_route_unlocked",
      "end_hist_done",
      "aftermath_a_unlocked",
      "epitaph_jiang_wei_unlocked",
      "end_if_done",
      "act4_if_cleared",
      "dead_lu_kang",
      "aftermath_b_unlocked",
      "epitaph_lu_kang_unlocked",
      "meta_complete"
    ],
    "events": [
      {
        "id": "A4_E01_GONGSUN_YUAN_SIDE",
        "act": "ACT_4",
        "year_ce": 238,
        "era_span": "237-238",
        "title": "辽东雪围·偏隅对照",
        "stage": "EpitaphCard",
        "city_id": "xiangping",
        "basis": "history",
        "sidebar": true,
        "epitaph_status": "finalized",
        "requires_flags": [
          "act3_cleared"
        ],
        "sets_flags": [
          "liaodong_contrast_done",
          "epitaph_gongsun_yuan_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "景初二年，司马懿远征辽东襄平。"
          },
          {
            "speaker": "旁白",
            "text": "冰雨连绵，辽东百姓困于围城。"
          },
          {
            "speaker": "旁白",
            "text": "公孙渊负隅偏隅，终至城破身死。"
          },
          {
            "speaker": "姜维",
            "text": "魏廷外强而中权渐移，不可忽也。"
          },
          {
            "speaker": "费祎",
            "text": "西境国力尚弱，宜保境息民为先。"
          },
          {
            "speaker": "姜维",
            "text": "然司马氏专政日固，坐待亦危。"
          },
          {
            "speaker": "廖化",
            "text": "老将尚在，唯忧朝野意见不一。"
          },
          {
            "speaker": "旁白",
            "text": "千里之外的雪围，已成蜀汉对照。"
          }
        ],
        "epitaph_card": {
          "id": "a4_e01_gongsun_yuan_epitaph",
          "character_id": "gongsun_yuan",
          "generalId": "gongsunyuan",
          "name": "公孙渊",
          "year_ce": 238,
          "era": "景初二年（238年）",
          "chapter_id": "ACT_4",
          "protocol_tier": "sidebar",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_gongsun_yuan_unlocked",
          "premonition": "襄平积水浸城，粮道断绝，流星坠营而援军不至。",
          "farewell": "既称燕王以图辽东，败则一死，唯负父祖旧业。",
          "epitaph": "景初二年，襄平陷落，公孙渊亡。\n孤悬辽东自号燕王，难拒大势终化烟尘。\n与季汉孤军守义相映，史笔自辨其异。",
          "epitaph_lines": [
            "景初二年，襄平陷落，公孙渊亡。",
            "孤悬辽东自号燕王，难拒大势终化烟尘。",
            "与季汉孤军守义相映，史笔自辨其异。"
          ],
          "flagLinks": [
            "liaodong_contrast_done",
            "epitaph_gongsun_yuan_unlocked"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "景初二年，司马懿远征辽东襄平。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "冰雨连绵，辽东百姓困于围城。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "公孙渊负隅偏隅，终至城破身死。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "魏廷外强而中权渐移，不可忽也。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "费祎",
            "text": "西境国力尚弱，宜保境息民为先。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "然司马氏专政日固，坐待亦危。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "廖化",
            "text": "老将尚在，唯忧朝野意见不一。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "千里之外的雪围，已成蜀汉对照。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E02_LONGYOU_DANGU",
        "act": "ACT_4",
        "year_ce": 255,
        "era_span": "238-255",
        "title": "陇右拉锯·段谷创痕",
        "stage": "BattleSlice",
        "city_id": "dangu",
        "slice_id": "A4_E02_LONGYOU_DANGU",
        "basis": "history",
        "requires_flags": [
          "liaodong_contrast_done"
        ],
        "sets_flags": [
          "dangu_scar"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "延熙十九年，姜维出兵陇右段谷。"
          },
          {
            "speaker": "旁白",
            "text": "胡济失期未至，蜀军粮道险急。"
          },
          {
            "speaker": "邓艾",
            "text": "段谷地形狭窄，正宜设伏截击。"
          },
          {
            "speaker": "姜维",
            "text": "约期不至，前锋孤悬已入险地。"
          },
          {
            "speaker": "张翼",
            "text": "北伐连年，百姓困乏已至极处。"
          },
          {
            "speaker": "姜维",
            "text": "既成战阵，当先护撤退之士卒。"
          },
          {
            "speaker": "邓艾",
            "text": "紧守高地，勿使蜀军重整旗鼓。"
          },
          {
            "speaker": "姜维",
            "text": "此败在我调度失策，甘受贬黜。"
          },
          {
            "speaker": "旁白",
            "text": "星散死者众多，陇右百姓哀叹。"
          },
          {
            "speaker": "旁白",
            "text": "自此蜀中上下，更添厌战之声。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "延熙十九年，姜维出兵陇右段谷。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "胡济失期未至，蜀军粮道险急。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "邓艾",
            "text": "段谷地形狭窄，正宜设伏截击。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "约期不至，前锋孤悬已入险地。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张翼",
            "text": "北伐连年，百姓困乏已至极处。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "既成战阵，当先护撤退之士卒。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "邓艾",
            "text": "紧守高地，勿使蜀军重整旗鼓。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "此败在我调度失策，甘受贬黜。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "星散死者众多，陇右百姓哀叹。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "自此蜀中上下，更添厌战之声。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E03_TAZHONG_GARRISON",
        "act": "ACT_4",
        "year_ce": 262,
        "era_span": "256-262",
        "title": "沓中屯麦·朝堂暗潮",
        "stage": "Settlement",
        "city_id": "tazhong",
        "basis": "history",
        "requires_flags": [
          "dangu_scar"
        ],
        "sets_flags": [
          "tazhong_ready"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "景耀五年，姜维避祸屯麦于沓中。"
          },
          {
            "speaker": "旁白",
            "text": "成都朝堂暗潮汹涌，宦官干政。"
          },
          {
            "speaker": "姜维",
            "text": "外有强敌窥伺，内有奸佞弄权。"
          },
          {
            "speaker": "姜维",
            "text": "在此种麦蓄粮，稍减蜀民转运。"
          },
          {
            "speaker": "廖化",
            "text": "兵不戢将自焚，愿将军善保其身。"
          },
          {
            "speaker": "张翼",
            "text": "若能清肃朝纲，上下一心方有济。"
          },
          {
            "speaker": "旁白",
            "text": "汉中门户悄然改防，危机迫近。"
          },
          {
            "speaker": "旁白",
            "text": "景耀六年秋，魏军三路大举入蜀。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "景耀五年，姜维避祸屯麦于沓中。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "成都朝堂暗潮汹涌，宦官干政。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "外有强敌窥伺，内有奸佞弄权。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "在此种麦蓄粮，稍减蜀民转运。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "廖化",
            "text": "兵不戢将自焚，愿将军善保其身。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "张翼",
            "text": "若能清肃朝纲，上下一心方有济。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "汉中门户悄然改防，危机迫近。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "景耀六年秋，魏军三路大举入蜀。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E04_JIange_YINPING_MIANZHU",
        "act": "ACT_4",
        "year_ce": 263,
        "title": "剑阁阴平·绵竹忠魂",
        "stage": "EpitaphCard",
        "city_id": "mianzhu",
        "related_cities": [
          "jianmen",
          "yinping",
          "mianzhu"
        ],
        "if_gate_eval": "ACT4_RESTORE_CHANGAN",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "tazhong_ready"
        ],
        "sets_flags": [
          "dead_zhuge_zhan",
          "if_gate_check",
          "epitaph_zhuge_zhan_unlocked",
          "epitaph_zhuge_shang_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "景耀六年，钟会受阻于剑阁雄关。"
          },
          {
            "speaker": "旁白",
            "text": "邓艾竟裹毡滚崖，偷渡阴平小道。"
          },
          {
            "speaker": "诸葛瞻",
            "text": "吾等受国厚恩，惟有死守绵竹。"
          },
          {
            "speaker": "诸葛尚",
            "text": "父子既荷皇恩，岂可退避偷生。"
          },
          {
            "speaker": "邓艾",
            "text": "江油已破，成都近在咫尺之中。"
          },
          {
            "speaker": "诸葛瞻",
            "text": "前无退路，后有成都百万生灵。"
          },
          {
            "speaker": "黄崇",
            "text": "当先据险地，勿使魏骑入平原。"
          },
          {
            "speaker": "诸葛瞻",
            "text": "今日纵然力竭，亦无愧先父之名。"
          },
          {
            "speaker": "旁白",
            "text": "绵竹阵破，诸葛父子并黄崇殉国。"
          },
          {
            "speaker": "旁白",
            "text": "成都城内惊惶，决断迫在眉睫。"
          }
        ],
        "epitaph_cards": [
          {
            "id": "a4_e04_zhuge_zhan_epitaph",
            "character_id": "zhuge_zhan",
            "generalId": "zhugezhan",
            "name": "诸葛瞻",
            "year_ce": 263,
            "era": "景耀六年（263年）",
            "chapter_id": "ACT_4",
            "protocol_tier": "full_three_part",
            "basis": "history",
            "style": "black_screen_white_text",
            "epitaph_status": "finalized",
            "gallery_flag": "epitaph_zhuge_zhan_unlocked",
            "premonition": "邓艾书信诱降，瞻怒斩使者于绵竹军前，回望成都方向知退无生路。",
            "farewell": "吾内不除黄皓，外不制姜维，进不守江油，吾有三罪，何面目复入成都！",
            "epitaph": "景耀六年，卫将军诸葛瞻殉于绵竹。\n武侯血脉不坠其节，一战以酬先帝旧恩。\n虽败犹荣，长照成都北门霜。",
            "epitaph_lines": [
              "景耀六年，卫将军诸葛瞻殉于绵竹。",
              "武侯血脉不坠其节，一战以酬先帝旧恩。",
              "虽败犹荣，长照成都北门霜。"
            ],
            "flagLinks": [
              "dead_zhuge_zhan",
              "epitaph_zhuge_zhan_unlocked"
            ]
          },
          {
            "id": "a4_e04_zhuge_shang_epitaph",
            "character_id": "zhuge_shang",
            "generalId": "zhugeshang",
            "name": "诸葛尚",
            "year_ce": 263,
            "era": "景耀六年（263年）",
            "chapter_id": "ACT_4",
            "protocol_tier": "full_three_part",
            "basis": "history",
            "style": "black_screen_white_text",
            "epitaph_status": "finalized",
            "gallery_flag": "epitaph_zhuge_shang_unlocked",
            "premonition": "年少随父登绵竹阵，闻父既陨，勒马望敌阵重围而不回顾。",
            "farewell": "父子荷国重恩，不早斩黄皓，使倾败至此，用生何为！",
            "epitaph": "景耀六年，尚年十九，策马赴阵殁。\n三世忠贞一脉相承，剑阁风急难折少年骨。\n绵竹双魂，同入季汉列传。",
            "epitaph_lines": [
              "景耀六年，尚年十九，策马赴阵殁。",
              "三世忠贞一脉相承，剑阁风急难折少年骨。",
              "绵竹双魂，同入季汉列传。"
            ],
            "flagLinks": [
              "dead_zhuge_zhan",
              "epitaph_zhuge_shang_unlocked"
            ]
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "景耀六年，钟会受阻于剑阁雄关。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "邓艾竟裹毡滚崖，偷渡阴平小道。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛瞻",
            "text": "吾等受国厚恩，惟有死守绵竹。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛尚",
            "text": "父子既荷皇恩，岂可退避偷生。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "邓艾",
            "text": "江油已破，成都近在咫尺之中。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛瞻",
            "text": "前无退路，后有成都百万生灵。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "黄崇",
            "text": "当先据险地，勿使魏骑入平原。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛瞻",
            "text": "今日纵然力竭，亦无愧先父之名。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "绵竹阵破，诸葛父子并黄崇殉国。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "旁白",
            "text": "成都城内惊惶，决断迫在眉睫。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E05A_ENDING_HISTORICAL",
        "act": "ACT_4",
        "year_ce": 264,
        "title": "正史终局·孤胆殉汉",
        "stage": "EpitaphCard",
        "city_id": "chengdu",
        "branch": "historical",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "if_gate_check"
        ],
        "forbids_flags": [
          "if_route_unlocked"
        ],
        "sets_flags": [
          "end_hist_done",
          "aftermath_a_unlocked",
          "epitaph_jiang_wei_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "炎兴元年冬，后主出降于成都。"
          },
          {
            "speaker": "旁白",
            "text": "城门既开，蜀地百姓免于屠戮。"
          },
          {
            "speaker": "姜维",
            "text": "计策既败，惟有以死报汉室知遇。"
          },
          {
            "speaker": "廖化",
            "text": "老将半生随征，至此再无遗恨。"
          },
          {
            "speaker": "张翼",
            "text": "蜀虽国小，忠义之士未曾负民。"
          },
          {
            "speaker": "旁白",
            "text": "据《三国志·姜维传》及裴注：国亡而孤臣不失其节。"
          },
          {
            "speaker": "旁白",
            "text": "成都雨歇，竹简合卷，静默长存。"
          },
          {
            "speaker": "成都老农",
            "text": "城门开了没遭屠戮，可满街旧衣冠，一夜都换了旗号。"
          },
          {
            "speaker": "旁白",
            "text": "——正史终局·孤胆殉汉。"
          }
        ],
        "epitaph_card": {
          "id": "a4_e05a_jiang_wei_epitaph",
          "character_id": "jiang_wei",
          "generalId": "jiangwei",
          "name": "姜维",
          "year_ce": 264,
          "era": "咸熙元年（264年）",
          "chapter_id": "ACT_4",
          "protocol_tier": "full_three_part",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_jiang_wei_unlocked",
          "premonition": "剑阁闻降诏而将士拔刀斫石，伯约独坐帐中密书“愿陛下忍数日之辱”。",
          "farewell": "吾计不成，乃天命也！然季汉一寸赤心，何曾因国亡而熄！",
          "epitaph": "景耀后一年，姜维殉事于成都。\n承丞相遗志三十载，孤军转战陇右霜。\n我计不成乃天命，胆大如斗照汉末。",
          "epitaph_lines": [
            "景耀后一年，姜维殉事于成都。",
            "承丞相遗志三十载，孤军转战陇右霜。",
            "我计不成乃天命，胆大如斗照汉末。"
          ],
          "flagLinks": [
            "end_hist_done",
            "aftermath_a_unlocked",
            "epitaph_jiang_wei_unlocked"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "炎兴元年冬，后主出降于成都。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "城门既开，蜀地百姓免于屠戮。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "计策既败，惟有以死报汉室知遇。",
            "stage": "post_battle"
          },
          {
            "speaker": "廖化",
            "text": "老将半生随征，至此再无遗恨。",
            "stage": "post_battle"
          },
          {
            "speaker": "张翼",
            "text": "蜀虽国小，忠义之士未曾负民。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "据《三国志·姜维传》及裴注：国亡而孤臣不失其节。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "成都雨歇，竹简合卷，静默长存。",
            "stage": "post_battle"
          },
          {
            "speaker": "成都老农",
            "text": "城门开了没遭屠戮，可满街旧衣冠，一夜都换了旗号。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "——正史终局·孤胆殉汉。",
            "stage": "post_battle"
          }
        ],
        "source_note": "三国志·姜维传 / 华阳国志"
      },
      {
        "id": "A4_E05B_ENDING_IF_CHANGAN",
        "act": "ACT_4",
        "year_ce": 265,
        "era_span": "264-265",
        "title": "克复长安·IF 终局",
        "stage": "Cutscene",
        "city_id": "changan",
        "branch": "if_changan",
        "basis": "if_branch",
        "requires_flags": [
          "if_gate_check",
          "if_route_unlocked"
        ],
        "sets_flags": [
          "end_if_done",
          "act4_if_cleared"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "朝局清明、粮秣充盈、老臣齐心。"
          },
          {
            "speaker": "旁白",
            "text": "内政清明、关陇转运不绝、老臣薪火相承，季汉终迎转机。"
          },
          {
            "speaker": "姜维",
            "text": "今日会师长安，非只为一城之地。"
          },
          {
            "speaker": "姜维",
            "text": "所求者，百年征战从此得安息。"
          },
          {
            "speaker": "廖化",
            "text": "汉中老卒，竟真望见渭水城楼。"
          },
          {
            "speaker": "张翼",
            "text": "严令诸军，入城不得扰民分毫。"
          },
          {
            "speaker": "敌军主将",
            "text": "蜀军军纪如此，百姓已开城门。"
          },
          {
            "speaker": "姜维",
            "text": "传檄天下，休养生息，轻徭薄赋。"
          },
          {
            "speaker": "旁白",
            "text": "长安灯火复明，丞相遗愿终偿。"
          },
          {
            "speaker": "关中老农",
            "text": "不烧麦田、不掠耕牛，关中百姓才敢开仓接济官军。"
          },
          {
            "speaker": "张翼",
            "text": "即启渭南屯田、疏浚郑白旧渠，并开汉中转运以济关中。"
          },
          {
            "speaker": "旁白",
            "text": "——IF 终局·克复长安。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "朝局清明、粮秣充盈、老臣齐心。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "内政清明、关陇转运不绝、老臣薪火相承，季汉终迎转机。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "今日会师长安，非只为一城之地。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "所求者，百年征战从此得安息。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "廖化",
            "text": "汉中老卒，竟真望见渭水城楼。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张翼",
            "text": "严令诸军，入城不得扰民分毫。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "敌军主将",
            "text": "蜀军军纪如此，百姓已开城门。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "传檄天下，休养生息，轻徭薄赋。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "长安灯火复明，丞相遗愿终偿。",
            "stage": "post_battle"
          },
          {
            "speaker": "关中老农",
            "text": "不烧麦田、不掠耕牛，关中百姓才敢开仓接济官军。",
            "stage": "post_battle"
          },
          {
            "speaker": "张翼",
            "text": "即启渭南屯田、疏浚郑白旧渠，并开汉中转运以济关中。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "——IF 终局·克复长安。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E06A_AFTERMATH_LU_KANG",
        "act": "ACT_4",
        "year_ce": 274,
        "era_span": "272-274",
        "title": "西陵余晖·羊陆绝响",
        "stage": "EpitaphCard",
        "city_id": "xiling",
        "branch": "historical",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "aftermath_a_unlocked"
        ],
        "sets_flags": [
          "dead_lu_kang",
          "aftermath_b_unlocked",
          "epitaph_lu_kang_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "晋吴对峙西陵，羊祜与陆抗相望。"
          },
          {
            "speaker": "陆抗",
            "text": "敌我虽分南北，然各守其信义。"
          },
          {
            "speaker": "陆抗",
            "text": "饮其所馈之药，无须猜忌相疑。"
          },
          {
            "speaker": "旁白",
            "text": "西陵水势平缓，江岸暂得安宁。"
          },
          {
            "speaker": "旁白",
            "text": "太康元年（280年），晋师终下建业。"
          },
          {
            "speaker": "旁白",
            "text": "百年兵戈渐歇，九州再归于一。"
          },
          {
            "speaker": "旁白",
            "text": "史册留名者，不止成败，更在人心。"
          },
          {
            "speaker": "旁白",
            "text": "——西陵余晖·羊陆绝响。"
          }
        ],
        "epitaph_card": {
          "id": "a4_e06a_lu_kang_epitaph",
          "character_id": "lu_kang",
          "generalId": "lukang",
          "name": "陆抗",
          "year_ce": 274,
          "era": "凤凰三年（274年）",
          "chapter_id": "ACT_4",
          "protocol_tier": "full_three_part",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_lu_kang_unlocked",
          "premonition": "西陵大捷后疾沉江畔，仍反复上疏吴主固守江防，戒勿贪功失信。",
          "farewell": "江汉之间唯有羊叔子堪为敌手；抗去之后，愿后来者谨保百姓安宁。",
          "epitaph": "凤凰三年，吴大司马陆抗卒。\n羊陆互信留清风，孤柱难支倾厦波。\n自此江东无名将，六年之后三分归一。",
          "epitaph_lines": [
            "凤凰三年，吴大司马陆抗卒。",
            "羊陆互信留清风，孤柱难支倾厦波。",
            "自此江东无名将，六年之后三分归一。"
          ],
          "flagLinks": [
            "dead_lu_kang",
            "aftermath_b_unlocked",
            "epitaph_lu_kang_unlocked"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "晋吴对峙西陵，羊祜与陆抗相望。",
            "stage": "post_battle"
          },
          {
            "speaker": "陆抗",
            "text": "敌我虽分南北，然各守其信义。",
            "stage": "post_battle"
          },
          {
            "speaker": "陆抗",
            "text": "饮其所馈之药，无须猜忌相疑。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "西陵水势平缓，江岸暂得安宁。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "太康元年（280年），晋师终下建业。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "百年兵戈渐歇，九州再归于一。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "史册留名者，不止成败，更在人心。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "——西陵余晖·羊陆绝响。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A4_E06B_AFTERMATH_META_CHEAT",
        "act": "ACT_4",
        "year_ce": 280,
        "title": "史册双卷·锦囊彩蛋",
        "stage": "Cutscene",
        "city_id": "chengdu",
        "branch": "meta",
        "basis": "meta",
        "requires_flags": [
          "end_hist_done",
          "end_if_done"
        ],
        "sets_flags": [
          "meta_complete"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "正史与 IF 双卷，皆已收录竹简。"
          },
          {
            "speaker": "诸葛亮",
            "text": "百年兴亡，原在人心与制度之间。"
          },
          {
            "speaker": "姜维",
            "text": "若能少一分疲民，便多一分生机。"
          },
          {
            "speaker": "刘备",
            "text": "无论成败，终须记得桃园初心。"
          },
          {
            "speaker": "关羽",
            "text": "信义二字，虽千载不改其色。"
          },
          {
            "speaker": "张飞",
            "text": "莫教后人徒叹，只愿世间少战。"
          },
          {
            "speaker": "赵云",
            "text": "护民之志，长存于每一卷史册。"
          },
          {
            "speaker": "旁白",
            "text": "——史册双卷既成，后世武侯锦囊自此启封。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "正史与 IF 双卷，皆已收录竹简。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "百年兴亡，原在人心与制度之间。",
            "stage": "post_battle"
          },
          {
            "speaker": "姜维",
            "text": "若能少一分疲民，便多一分生机。",
            "stage": "post_battle"
          },
          {
            "speaker": "刘备",
            "text": "无论成败，终须记得桃园初心。",
            "stage": "post_battle"
          },
          {
            "speaker": "关羽",
            "text": "信义二字，虽千载不改其色。",
            "stage": "post_battle"
          },
          {
            "speaker": "张飞",
            "text": "莫教后人徒叹，只愿世间少战。",
            "stage": "post_battle"
          },
          {
            "speaker": "赵云",
            "text": "护民之志，长存于每一卷史册。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "——史册双卷既成，后世武侯锦囊自此启封。",
            "stage": "post_battle"
          }
        ]
      }
    ]
  };
})();
