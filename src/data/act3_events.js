(function () {
  window.TSG = window.TSG || {};

  // Zero-fetch file:// mirror of data/story/act3_events.json (Task 009 expanded multi-beat)
  TSG.ACT3_EVENTS = {
    "schema_version": 1,
    "act": "ACT_3",
    "era_span": "225-234",
    "stages": [
      "Cutscene",
      "PreBattleDialogue",
      "BattleSlice",
      "Settlement",
      "EpitaphCard"
    ],
    "external_requires_flags": [
      "act2_cleared"
    ],
    "declared_flags": [
      "nanzhong_stable",
      "jieting_lost",
      "dead_zhao_yun",
      "epitaph_zhao_yun_unlocked",
      "jiang_wei_ready",
      "dead_zhuge_liang",
      "epitaph_zhuge_liang_unlocked",
      "act3_cleared"
    ],
    "events": [
      {
        "id": "A3_E01_NANZHONG_PACIFY",
        "act": "ACT_3",
        "year_ce": 225,
        "title": "五月渡泸·安辑南中",
        "stage": "Settlement",
        "city_id": "nanzhong",
        "basis": "history",
        "source_note": "华阳国志",
        "requires_flags": [
          "act2_cleared"
        ],
        "sets_flags": [
          "nanzhong_stable"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建兴三年，南中数郡叛乱不宁。"
          },
          {
            "speaker": "旁白",
            "text": "若不先安南境，北伐则腹背受敌。"
          },
          {
            "speaker": "诸葛亮",
            "text": "五月渡泸，深入不毛，实非得已。"
          },
          {
            "speaker": "马谡",
            "text": "攻心为上，攻城为下，宜宽其心。"
          },
          {
            "speaker": "诸葛亮",
            "text": "不留兵、不运粮，免致汉夷怨怼。"
          },
          {
            "speaker": "赵云",
            "text": "军纪严整，南中百姓渐肯出市。"
          },
          {
            "speaker": "诸葛亮",
            "text": "即以其人治其地，岁输耕牛军资。"
          },
          {
            "speaker": "南中寨民",
            "text": "不留汉兵、不夺耕牛，山谷里才敢开门换盐铁。"
          },
          {
            "speaker": "旁白",
            "text": "南中既定，北伐粮饷始得来源。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建兴三年，南中数郡叛乱不宁。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "若不先安南境，北伐则腹背受敌。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "五月渡泸，深入不毛，实非得已。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "马谡",
            "text": "攻心为上，攻城为下，宜宽其心。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "不留兵、不运粮，免致汉夷怨怼。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "赵云",
            "text": "军纪严整，南中百姓渐肯出市。",
            "stage": "post_battle"
          },
          {
            "speaker": "诸葛亮",
            "text": "即以其人治其地，岁输耕牛军资。",
            "stage": "post_battle"
          },
          {
            "speaker": "南中寨民",
            "text": "不留汉兵、不夺耕牛，山谷里才敢开门换盐铁。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "南中既定，北伐粮饷始得来源。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A3_E02_QISHAN_JIETING",
        "act": "ACT_3",
        "year_ce": 228,
        "title": "初出祁山·街亭之裂",
        "stage": "BattleSlice",
        "city_id": "jieting",
        "related_cities": [
          "qishan",
          "jieting"
        ],
        "slice_id": "A3_E02_QISHAN_JIETING",
        "basis": "history",
        "requires_flags": [
          "nanzhong_stable"
        ],
        "sets_flags": [
          "jieting_lost"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建兴六年春，诸葛亮上表出师。"
          },
          {
            "speaker": "旁白",
            "text": "陇右三郡望风归附，关中震动。"
          },
          {
            "speaker": "诸葛亮",
            "text": "街亭为咽喉要道，当依山阻水。"
          },
          {
            "speaker": "马谡",
            "text": "居高临下，势如破竹，毋庸多虑。"
          },
          {
            "speaker": "王平",
            "text": "若舍水道而上山，军无水何战。"
          },
          {
            "speaker": "张郃",
            "text": "蜀军自绝汲道，围山便可不战胜。"
          },
          {
            "speaker": "王平",
            "text": "鸣鼓自守，掩护各营退保汉中。"
          },
          {
            "speaker": "诸葛亮",
            "text": "此战之失，实由亮明不知人。"
          },
          {
            "speaker": "旁白",
            "text": "遂贬自身三等，迁西县民入汉中。"
          },
          {
            "speaker": "姜维",
            "text": "得见丞相严明至此，维心已定。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建兴六年春，诸葛亮上表出师。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "陇右三郡望风归附，关中震动。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "街亭为咽喉要道，当依山阻水。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "马谡",
            "text": "居高临下，势如破竹，毋庸多虑。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "王平",
            "text": "若舍水道而上山，军无水何战。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "张郃",
            "text": "蜀军自绝汲道，围山便可不战胜。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "王平",
            "text": "鸣鼓自守，掩护各营退保汉中。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛亮",
            "text": "此战之失，实由亮明不知人。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "旁白",
            "text": "遂贬自身三等，迁西县民入汉中。",
            "stage": "post_battle"
          },
          {
            "speaker": "姜维",
            "text": "得见丞相严明至此，维心已定。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A3_E03_DEATH_ZHAO_YUN",
        "act": "ACT_3",
        "year_ce": 229,
        "title": "汉中白霜·常山绝响",
        "stage": "EpitaphCard",
        "city_id": "hanzhong",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "jieting_lost"
        ],
        "sets_flags": [
          "dead_zhao_yun",
          "epitaph_zhao_yun_unlocked"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建兴七年，赵云卒于汉中军次。"
          },
          {
            "speaker": "赵云",
            "text": "昔在箕谷，兵少而全师而还。"
          },
          {
            "speaker": "赵云",
            "text": "所忧者，非一己功名，乃蜀民疲。"
          },
          {
            "speaker": "诸葛亮",
            "text": "子龙一身是胆，更难得清廉持重。"
          },
          {
            "speaker": "刘禅",
            "text": "先帝昔称子龙忠顺，追谥顺平侯。"
          },
          {
            "speaker": "姜维",
            "text": "老成凋谢，后辈当承其谨慎之风。"
          },
          {
            "speaker": "旁白",
            "text": "汉中白霜覆甲，常山旧将安眠。"
          },
          {
            "speaker": "旁白",
            "text": "军中自发素服相送，无声致哀。"
          }
        ],
        "epitaph_card": {
          "id": "a3_e03_zhaoyun_epitaph",
          "character_id": "zhao_yun",
          "generalId": "zhaoyun",
          "name": "赵云",
          "year_ce": 229,
          "era": "建兴七年（229年）",
          "chapter_id": "ACT_3",
          "protocol_tier": "full_three_part",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_zhao_yun_unlocked",
          "premonition": "箕谷收兵后白发已霜，汉中营中夜检旧甲；常问北伐粮道能撑几何，唯虑蜀中百姓劳顿。",
          "premonition_detail": {
            "lead_scenes": 1,
            "signals": [
              "箕谷收兵后白发已霜，汉中营中夜检旧甲",
              "常问北伐粮道能撑几何，唯虑蜀中百姓劳顿"
            ]
          },
          "farewell": "昔日界桥一诺，长坂护民，云未曾负先帝。如今北伐之路尚远，云先行一步，替丞相守着那盏灯。",
          "farewell_detail": {
            "speaker_id": "zhao_yun",
            "line_semi_classical": "昔日界桥一诺，长坂护民，云未曾负先帝。如今北伐之路尚远，云先行一步，替丞相守着那盏灯。"
          },
          "epitaph": "建兴七年，镇东将军赵云卒。\n白马从龙，终老边庭；汉室宿将，又少一人。\n一身都是胆，更难得一生不负民。",
          "epitaph_lines": [
            "建兴七年，镇东将军赵云卒。",
            "白马从龙，终老边庭；汉室宿将，又少一人。",
            "一身都是胆，更难得一生不负民。"
          ],
          "flagLinks": [
            "dead_zhao_yun",
            "epitaph_zhao_yun_unlocked"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建兴七年，赵云卒于汉中军次。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "赵云",
            "text": "昔在箕谷，兵少而全师而还。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "赵云",
            "text": "所忧者，非一己功名，乃蜀民疲。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "子龙一身是胆，更难得清廉持重。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "刘禅",
            "text": "先帝昔称子龙忠顺，追谥顺平侯。",
            "stage": "post_battle"
          },
          {
            "speaker": "姜维",
            "text": "老成凋谢，后辈当承其谨慎之风。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "汉中白霜覆甲，常山旧将安眠。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "军中自发素服相送，无声致哀。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A3_E04_SUPPLY_LIMIT_SWITCH",
        "act": "ACT_3",
        "year_ce": 231,
        "era_span": "230-233",
        "title": "木牛流马·剑阁传薪",
        "stage": "Cutscene",
        "city_id": "chencang",
        "mechanic_tag": "supply_limit",
        "basis": "history",
        "requires_flags": [
          "dead_zhao_yun"
        ],
        "sets_flags": [
          "jiang_wei_ready"
        ],
        "recruits": [
          "jiang_wei"
        ],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建兴九年，蜀军连番北出祁山。"
          },
          {
            "speaker": "旁白",
            "text": "秦岭峻岭重重，运粮十石仅存三。"
          },
          {
            "speaker": "诸葛亮",
            "text": "国力有限，不可因粮尽空劳士卒。"
          },
          {
            "speaker": "姜维",
            "text": "木牛流马既成，可稍缓肩挑之苦。"
          },
          {
            "speaker": "诸葛亮",
            "text": "然蜀道之难，非一器可尽解。"
          },
          {
            "speaker": "运粮民夫",
            "text": "栈道背粮百里，三人运米只够一人吃，肩都磨穿了。"
          },
          {
            "speaker": "诸葛亮",
            "text": "今将兵法要义，悉数授与伯约。"
          },
          {
            "speaker": "姜维",
            "text": "维虽不敏，必铭记稳重蓄力之道。"
          },
          {
            "speaker": "陇右被迁民",
            "text": "拔县迁往汉中，旧宅田垄都弃了，只盼新地免租。"
          },
          {
            "speaker": "旁白",
            "text": "剑阁夜火明灭，薪火自此相传。"
          }
        ],
        "epitaph_card": null,
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建兴九年，蜀军连番北出祁山。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "秦岭峻岭重重，运粮十石仅存三。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "国力有限，不可因粮尽空劳士卒。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "木牛流马既成，可稍缓肩挑之苦。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "然蜀道之难，非一器可尽解。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "运粮民夫",
            "text": "栈道背粮百里，三人运米只够一人吃，肩都磨穿了。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "今将兵法要义，悉数授与伯约。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "姜维",
            "text": "维虽不敏，必铭记稳重蓄力之道。",
            "stage": "post_battle"
          },
          {
            "speaker": "陇右被迁民",
            "text": "拔县迁往汉中，旧宅田垄都弃了，只盼新地免租。",
            "stage": "post_battle"
          },
          {
            "speaker": "旁白",
            "text": "剑阁夜火明灭，薪火自此相传。",
            "stage": "post_battle"
          }
        ]
      },
      {
        "id": "A3_E05_DEATH_ZHUGE_LIANG",
        "act": "ACT_3",
        "year_ce": 234,
        "title": "秋风五丈·星落渭滨",
        "stage": "EpitaphCard",
        "city_id": "wuzhang",
        "basis": "history",
        "epitaph_status": "finalized",
        "requires_flags": [
          "jiang_wei_ready"
        ],
        "forbids_flags": [
          "zhuge_survived"
        ],
        "sets_flags": [
          "dead_zhuge_liang",
          "epitaph_zhuge_liang_unlocked",
          "act3_cleared"
        ],
        "recruits": [],
        "dialogue": [
          {
            "speaker": "旁白",
            "text": "建兴十二年，蜀军出斜谷屯五丈原。"
          },
          {
            "speaker": "旁白",
            "text": "司马懿坚壁不战，欲以岁月耗蜀。"
          },
          {
            "speaker": "诸葛亮",
            "text": "分兵屯田渭滨，百姓安居无扰。"
          },
          {
            "speaker": "司马懿",
            "text": "孔明食少事烦，岂能久驻原上。"
          },
          {
            "speaker": "姜维",
            "text": "丞相日夜亲理簿书，请稍歇息。"
          },
          {
            "speaker": "诸葛亮",
            "text": "臣子受托孤之重，何敢贪惜残躯。"
          },
          {
            "speaker": "诸葛亮",
            "text": "若有变故，当依序缓退入汉中。"
          },
          {
            "speaker": "杨仪",
            "text": "军民齐退，反旗鸣鼓，魏军不敢逼。"
          },
          {
            "speaker": "司马懿",
            "text": "观其营垒遗迹，真天下奇才也。"
          },
          {
            "speaker": "旁白",
            "text": "秋风五丈原，星落渭水之滨。"
          }
        ],
        "epitaph_card": {
          "id": "a3_e05_zhugeliang_epitaph",
          "character_id": "zhuge_liang",
          "generalId": "zhugeliang",
          "name": "诸葛亮",
          "year_ce": 234,
          "era": "建兴十二年（234年）",
          "chapter_id": "ACT_3",
          "protocol_tier": "full_three_part",
          "basis": "history",
          "style": "black_screen_white_text",
          "epitaph_status": "finalized",
          "gallery_flag": "epitaph_zhuge_liang_unlocked",
          "premonition": "秋风夜起五丈原，丞相亲校簿书至漏尽，食少事繁而星光渐微；仍叮嘱杨仪、姜维缓师全军。",
          "premonition_detail": {
            "lead_scenes": 2,
            "signals": [
              "渭南相持百余日，亮夙兴夜寐，罚二十以上皆亲览",
              "密书遗命部署退军节度，以姜维断后、蒋琬费祎承政"
            ]
          },
          "farewell": "吾死之后，勿发丧，依节度徐徐退师。蜀中百姓劳苦久矣，保境安民，莫忘先帝遗志。",
          "farewell_detail": {
            "speaker_id": "zhuge_liang",
            "line_semi_classical": "吾死之后，勿发丧，依节度徐徐退师。蜀中百姓劳苦久矣，保境安民，莫忘先帝遗志。"
          },
          "epitaph": "建兴十二年，武乡侯诸葛亮薨于五丈原。\n渭水秋风断鼓角，隆中一诺二十七载。\n鞠躬尽瘁死而后已，长留清气照汉川。",
          "epitaph_lines": [
            "建兴十二年，武乡侯诸葛亮薨于五丈原。",
            "渭水秋风断鼓角，隆中一诺二十七载。",
            "鞠躬尽瘁死而后已，长留清气照汉川。"
          ],
          "flagLinks": [
            "dead_zhuge_liang",
            "epitaph_zhuge_liang_unlocked",
            "act3_cleared"
          ]
        },
        "dialogue_beats": [
          {
            "speaker": "旁白",
            "text": "建兴十二年，蜀军出斜谷屯五丈原。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "旁白",
            "text": "司马懿坚壁不战，欲以岁月耗蜀。",
            "stage": "pre_battle_map"
          },
          {
            "speaker": "诸葛亮",
            "text": "分兵屯田渭滨，百姓安居无扰。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "司马懿",
            "text": "孔明食少事烦，岂能久驻原上。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "姜维",
            "text": "丞相日夜亲理簿书，请稍歇息。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛亮",
            "text": "臣子受托孤之重，何敢贪惜残躯。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "诸葛亮",
            "text": "若有变故，当依序缓退入汉中。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "杨仪",
            "text": "军民齐退，反旗鸣鼓，魏军不敢逼。",
            "stage": "on_battle_open"
          },
          {
            "speaker": "司马懿",
            "text": "观其营垒遗迹，真天下奇才也。",
            "stage": "on_boss_phase"
          },
          {
            "speaker": "旁白",
            "text": "秋风五丈原，星落渭水之滨。",
            "stage": "post_battle"
          }
        ]
      }
    ]
  };
})();
