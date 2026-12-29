(function(T){
  // 以已攻克城池和战役标志判定，避免跨章节共用的城池别名提前触发。
  const gate=(minChapter,maxChapter,town,requiredFlags=[],forbiddenFlags=[],inParty=[])=>({
    minChapter,maxChapter,requiredTowns:town?[town]:[],requiredFlags,forbiddenFlags,inParty
  });
  T.EventGates={
    EV_01:gate(0,0),EV_02:gate(0,1,null,[],['dead_guan_yu','dead_zhang_fei'],['guanyu','zhangfei']),
    EV_03:gate(0,0,'qingfeng'),EV_04:gate(0,1,'guangzong'),EV_05:gate(1,1,'guangzong'),
    EV_06:gate(1,2,'hulao'),EV_07:gate(2,3,'xuzhou'),
    EV_08:gate(3,3,'xuzhou',['won_bianshui'],['dead_guan_yu']),
    EV_09:gate(5,5,'jingzhou'),EV_10:gate(7,7,'qishan'),
    EV_11:gate(7,10,'wuzhang',['won_jiange','won_mianzhu'],['ev_12_done']),
    EV_12:gate(7,10,'wuzhang',['won_jiange','won_mianzhu'],['ev_11_done']),
    A1_E06:gate(3,4,'xuzhou',['won_bianshui'],['dead_guan_yu']),
    A1_E08:gate(3,4,'guandu'),A1_E09:gate(4,5,'xinye',['won_changban']),
    A1_E10:gate(4,5,'chibi'),
    A2_E01:gate(5,6,'jingzhou'),A2_E02:gate(5,6,'jingzhou'),A2_E03:gate(5,6,'jingzhou'),
    A2_E04:gate(5,6,'jingzhou',['won_jiameng']),A2_E05:gate(5,6,'chengdu'),
    A2_E06:gate(6,6,'hanzhong'),A2_E07:gate(6,6,'chengdu',['won_xiangfan_water']),
    A2_E08:gate(6,6,'chengdu',['won_maicheng_breakout']),
    A2_E09:gate(6,6,'hanzhong',['dead_guan_yu']),
    A2_E10:gate(6,6,'hanzhong',['won_yiling','dead_guan_yu','dead_zhang_fei']),
    A3_E01:gate(6,7,'hanzhong',['won_nanzhong']),A3_E02:gate(6,7,'hanzhong',['won_jieting']),
    A3_E03:gate(6,7,'qishan'),A3_E04:gate(6,7,'qishan'),A3_E05:gate(7,8,'wuzhang'),
    A4_E01:gate(7,10,'wuzhang'),A4_E02:gate(7,10,'wuzhang',['won_taoxi']),
    A4_E03:gate(7,10,'wuzhang'),A4_E04:gate(7,10,'wuzhang',['won_jiange','won_mianzhu']),
    A4_E05:gate(7,10,'wuzhang',['won_jiange','won_mianzhu']),A4_E06:gate(7,10,'wuzhang',['won_jiange','won_mianzhu'])
  };
  T.MajorEvents = [
  {
    "id": 1,
    "towns": [
      "taoyuan"
    ],
    "title": "桃园结义",
    "fx": "petals",
    "prelude": {
      "actor": "liubei",
      "line": "桃花初开，乡勇聚于园外。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "guanyu",
      "line": "愿与诸君共担患难。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "zhangfei",
      "line": "满饮此碗！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "中平元年，涿郡",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 2,
    "towns": [
      "qingfeng"
    ],
    "title": "清风寨初阵",
    "fx": "dust",
    "prelude": {
      "actor": "chengyuanzhi",
      "line": "邓茂，扼住山径！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "dengmao",
      "line": "守住寨门，别让他们合兵！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "山寨武装退守木栅，谨防伏击。",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "liubei",
      "line": "收拢乡勇，勿扰山民。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 3,
    "towns": [
      "guangzong"
    ],
    "title": "广宗破围",
    "fx": "arrows",
    "prelude": {
      "actor": "",
      "line": "三通鼓罢，黄巾列阵。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhangjiao",
      "line": "连年饥馑，官仓不开，叫乡亲们往何处去？",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "zhangjiao",
      "line": "黄巾火矢齐射！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "鼓声歇了，村舍又起炊烟。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 4,
    "towns": [
      "sishui"
    ],
    "title": "温酒斩华雄",
    "fx": "slash",
    "prelude": {
      "actor": "huaxiong",
      "line": "西凉铁骑在此，谁敢出关？",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "caocao",
      "line": "将军且饮此温酒。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "huaxiong",
      "line": "骑队压上，截他归路！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "帐前马蹄又响，杯中酒尚温。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 5,
    "towns": [
      "hulao"
    ],
    "title": "三英战吕布",
    "fx": "horse",
    "prelude": {
      "actor": "lvbu",
      "line": "挡我者，退！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhangfei",
      "line": "休走！燕人张翼德在此！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "lvbu",
      "line": "变锋矢阵，随我破围！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "三骑收缰，关前尘土渐落。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 6,
    "towns": [
      "luoyang"
    ],
    "title": "洛阳焦土",
    "fx": "smoke",
    "prelude": {
      "actor": "dongzhuo",
      "line": "驱车向西，天明前出关！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "",
      "line": "宫室尽焚，百姓扶老携幼，沿道西去。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "烟遮驿道，先护住水井！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "洛阳只余焦土，诸路联军各自引兵而去。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 7,
    "towns": [
      "xuzhou"
    ],
    "title": "徐州让牧",
    "fx": "dust",
    "prelude": {
      "actor": "taoqian",
      "line": "徐州孤危，谁可托付这一州百姓？",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "chendeng",
      "line": "吕布乘夜而来，城门已失！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "lvbu",
      "line": "徐州门户，今日易主！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "更鼓又响，城下尽是避兵的人。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 8,
    "towns": [
      "guandu"
    ],
    "title": "官渡粮争",
    "fx": "fire",
    "prelude": {
      "actor": "",
      "line": "汴水渡口，孤骑已远。斥候又报乌巢粮急。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "yuanshao",
      "line": "军粮一失，十万之众何以久驻？",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "乌巢火起，速救粮车！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "河岸遗下空车，河北军向北退去。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 9,
    "towns": [
      "xinye"
    ],
    "title": "新野与隆中",
    "fx": "dust",
    "prelude": {
      "actor": "",
      "line": "三访隆中，一席话分说荆益形势。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "liubei",
      "line": "新野城小，先把百姓送出南门。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "曹军又至，护住渡口！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "zhugeliang",
      "line": "据荆益，联孙氏，再待天下有变。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 10,
    "towns": [
      "jiangxia"
    ],
    "title": "长坂护民",
    "fx": "horse",
    "prelude": {
      "actor": "liubei",
      "line": "百姓随行，岂可舍他们独走？",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhaoyun",
      "line": "我去接应后队，渡口留船！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "追骑已近，护送老幼过桥！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "渡头点起火把，离散的人循光来寻家眷。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 11,
    "towns": [
      "chibi"
    ],
    "title": "赤壁水寨",
    "fx": "fire",
    "prelude": {
      "actor": "zhugeliang",
      "line": "东南风起，江上可行船了。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhouyu",
      "line": "看准曹军水寨，解缆！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "zhouyu",
      "line": "火船冲阵，后船随我进击！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "火光映彻两岸，江上只余断桅。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 12,
    "towns": [
      "jingzhou"
    ],
    "title": "南郡与四郡",
    "fx": "dust",
    "prelude": {
      "actor": "huangzhong",
      "line": "长沙城下，且试我弓！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "weiyan",
      "line": "城中父老，经不起再围一月了。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "南郡急报，诸路兵马正在合围。",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "lusu",
      "line": "士元，故人重逢，先谈谈荆州的粮运吧。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 13,
    "towns": [
      "chengdu"
    ],
    "title": "落凤坡与成都",
    "fx": "smoke",
    "prelude": {
      "actor": "pangtong",
      "line": "雒城在前，随我攻城！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "machao",
      "line": "马超愿率部归附！",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "城上来使，请暂缓攻势。",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "liuzhang",
      "line": "开城吧，不可再使百姓受苦。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 14,
    "towns": [
      "hanzhong"
    ],
    "title": "定军山",
    "fx": "slash",
    "prelude": {
      "actor": "huangzhong",
      "line": "夏侯渊正在补鹿角，随我下山！",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "",
      "line": "鼓声自山顶传下，魏军前队已乱。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "caocao",
      "line": "收兵守隘，不可轻逐！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "曹军北撤。汉中立足已定，栈道须先修复。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 15,
    "towns": [
      "baidi"
    ],
    "title": "麦城与白帝",
    "fx": "lamp",
    "prelude": {
      "actor": "",
      "line": "麦城孤绝，荆州音书断了。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "",
      "line": "阆中传来噩耗，东征又失一将。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "夷陵一败，沿江营垒尽成灰烬。",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "liubei",
      "line": "嗣子年幼，国事就托付给丞相了。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 16,
    "towns": [
      "qishan"
    ],
    "title": "南中与街亭",
    "fx": "dust",
    "prelude": {
      "actor": "",
      "line": "南中既定，各郡休养。北军粮车始出祁山。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhugeliang",
      "line": "街亭当道，断不可失。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "",
      "line": "马谡舍水上山，街亭已断！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "zhugeliang",
      "line": "用人之失，责在我。西县百姓须妥善安置。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 17,
    "towns": [
      "wuzhang"
    ],
    "title": "五丈秋风",
    "fx": "lamp",
    "prelude": {
      "actor": "simayi",
      "line": "深沟高垒，任他挑战。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhugeliang",
      "line": "依八卦列阵，切勿轻动。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "simayi",
      "line": "敌军重整，守住营门！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "秋风穿帐，中军熄了一灯。",
      "fallback": "军士：收拢队伍，清点伤员。"
    }
  },
  {
    "id": 18,
    "towns": [
      "changan",
      "xuchang",
      "jianye"
    ],
    "title": "沓中与剑阁",
    "fx": "dust",
    "prelude": {
      "actor": "jiangwei",
      "line": "沓中屯田，仍须分兵守险。",
      "fallback": "斥候来报，前军已至。"
    },
    "open": {
      "actor": "zhonghui",
      "line": "剑阁虽险，粮道却长。",
      "fallback": "军士：各守其位，听令而行！"
    },
    "half": {
      "actor": "dengai",
      "line": "从阴平间道进兵！",
      "fallback": "军士：敌阵有变，小心！"
    },
    "after": {
      "actor": "",
      "line": "关山无言，驿骑带来成都的消息。",
      "fallback": "军士：收拢队伍，清点伤员。"
    },
    "endings": {
      "EV_11": "成都纳降。多年以后，陆抗与羊祜各守边境，彼此守信。",
      "EV_12": "长安复局。渭南屯田，流离之家重入户籍。"
    }
  }
];
  // TASK-24 v1.0。每句为 [发言人、正文、缺席代言人、回退正文]。
  T.CampaignDirecting={
    five_passes_gauntlet:{
      prelude:{"lines":[["旁白","许都渐远，官道尽头烟尘骤起，三道关隘依次闭门。"],["关羽","封金挂印已毕，今日只寻兄长，挡路者莫怪。","军士","前方三关紧闭，曹营守将已列阵拦截。"]],"bgDim":"0.45","sfx":"horse_neigh","spriteMove":"guanyu -> center_left"},
      openingCue:{"lines":[["东岭/洛阳守将","丞相军令未至，无文书者，休想过关！"],["关羽","某去意已决，请借道一过！","大将","既无通路，便杀出一条生路！"]]},
      wave2:{"lines":[["荥阳守将","休走！两侧伏兵已备，火起封道！"],["关羽","暗箭伏火，终非正道——破阵！","大将","稳住阵脚，防其纵火！"]],"bgDim":"0.35","sfx":"fire_whoosh","shake":"light","spriteMove":"wave2_enemies -> right_enter"},
      wave3:{"lines":[["蔡阳","渡口已断！今日便拿你首级，去见丞相！"],["关羽","鼓声未歇，这一刀便了结此行！","大将","渡口就在眼前，击溃追兵！"]],"bgmShift":"bgm_boss","sfx":"war_drum","shake":"medium","spriteMove":"caiyang -> right_charge"},
      postBattleBeats:{"lines":[["旁白","渡船离岸，北风卷起残旗。五关尘烟落定，兄长音讯已在河北。"]],"bgmShift":"fade_out_600ms -> bgm_world","sfx":"water_flow"}
    },
    xiangfan_flood:{
      prelude:{"lines":[["旁白","建安二十四年秋，霖雨十余日，汉水暴涨，平地水深数丈。"],["庞德","某受魏王厚恩，今日唯死战耳，休谈旧情！"],["于禁","汉水势急，各营速向高处结阵，不可自乱！"]],"bgDim":"0.4","sfx":"rain_heavy","spriteMove":"pangde -> right_advance"},
      openingCue:{"lines":[["关羽","白马庞德？且看尔等能否挡住荆州水师！","大将","曹军七军压境，迎战！"],["庞德","宁为国家鬼，不为降将——接招！"]]},
      threshold:0.55,
      turn:3,
      midBattleCue:{"lines":[["旁白","堤口崩决，汉水奔涌漫入七军营盘，魏军阵脚大乱！"],["于禁","水势已没营垒……七军难支，这可如何是好！"],["庞德","纵使船覆堤溃，某亦绝不降敌！"]],"bgDim":"0.5","sfx":"flood_roar","shake":"heavy","spriteMove":"enemy_all -> knockback"},
      postBattleBeats:{"lines":[["旁白","七军覆没，庞德力战殉命，襄樊震动。然降卒数万日耗民粮，江东舟师亦已在下游集结。"]],"bgmShift":"fade_out_600ms -> bgm_chronicle"}
    },
    nanzhong_menghuo:{
      prelude:{"lines":[["旁白","泸水雾重，山道崎岖。南中诸部因征粮赋役聚兵拒守。"],["孟获","成都连年征调牛马粮草，山中百姓如何活命？今日休想再进一步！"],["诸葛亮","南中动荡，非兵威可久安。此战重在服其心，莫伤无辜。","大将","严明军纪，勿扰山寨百姓。"]],"bgDim":"0.4","sfx":"mountain_wind","spriteMove":"menghuo -> right_enter"},
      openingCue:{"lines":[["孟获","既敢深入险地，便尝尝南中山兵的厉害！"],["诸葛亮","稳步推进，破其锐气即可，切勿赶尽杀绝。","大将","稳住阵线，防备山林毒雾！"]]},
      threshold:0.45,
      turn:0,
      midBattleCue:{"lines":[["孟获","还没完！山道险隘我们比你们熟，再来过！"],["诸葛亮","纵使再起，破绽仍在阵中。待其心服，方能永定南疆。"]],"bgDim":"0.35","sfx":"war_drum","shake":"medium","spriteMove":"menghuo -> right_rally"},
      postBattleBeats:{"lines":[["孟获","丞相待南人不欺不杀，某心服矣！此后南中必不复反。"],["旁白","蜀军不留外戍，仍任南中大姓自治。后方渐稳，北伐军资始得周转。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    shouchun_yuanshu:{
      prelude:{"lines":[["旁白","淮南旱荒，百姓流离，袁术却于寿春称帝建号，天下共讨之。"],["纪灵","陛下既已受命，尔等织席之辈，也敢犯我淮南中军？"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"jiling -> right_advance"},
      openingCue:{"lines":[["刘备","民饥而妄称帝号，失信于天下，今日奉诏讨之！","大将","寿春失道寡助，破其中军！"],["纪灵","休得狂言，看枪！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["纪灵","中军粮草已竭，各部死战，绝不可退！"]],"shake":"light","sfx":"blade_clash"},
      postBattleBeats:{"lines":[["旁白","淮南中军溃散，袁术穷蹙呕血而亡。中原东路既开，徐州近在眼前。"]]}
    },
    jiangzhou_yanyan:{
      prelude:{"lines":[["旁白","江州城坚水急，巴郡太守严颜白发披甲，亲自登城督战。"],["严颜","昔日曾言\"独坐穷山，放虎自卫\"，今日果然如此！巴郡儿郎，随老夫死守！"]],"bgDim":"0.4","sfx":"war_drum","spriteMove":"yanyan -> right_hold"},
      openingCue:{"lines":[["张飞","老将军好胆色！可这江州城，俺今日定要拿下！","大将","严颜老将死守，全力攻城！"],["严颜","城在人在，放马过来！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["严颜","巴郡守军宁折不弯——死战不退！"]],"shake":"medium","sfx":"war_drum"},
      postBattleBeats:{"lines":[["张飞","大军压境，何以不降而敢拒战？"],["严颜","卿等无状，侵夺我州。我州但有断头将军，无有降将军也！"],["旁白","张飞怒极旋即释然，亲解其缚，引为宾客。自江州以西，沿途守军闻风多降。"]],"bgDim":"0.5","bgmShift":"fade_out_600ms -> bgm_chronicle","spriteMove":"zhangfei -> center_left"}
    },
    jiameng_machao:{
      prelude:{"lines":[["旁白","葭萌关外火把连天，西凉铁骑夜袭关前，蹄声震彻山谷。"],["马超","宗族覆灭，无处容身！今日借此关试一试刘玄德麾下成色！"]],"bgDim":"0.55","sfx":"horse_neigh","spriteMove":"machao -> right_charge"},
      openingCue:{"lines":[["张飞","西凉马孟起？挑灯夜战，正合俺意！","大将","西凉骑兵锋芒正盛，切勿轻退！"],["马超","来得好——看枪！"]]},
      threshold:0.45,
      turn:0,
      midBattleCue:{"lines":[["马超","关中豪杰零落殆尽，竟在此处遇得如此敌手……"],["刘备","孟起之仇在曹不在蜀，何苦为张鲁耗尽残部？","李恢","成都势孤，将军何不弃暗投明？"]],"bgDim":"0.4","sfx":"blade_clash","shake":"medium"},
      postBattleBeats:{"lines":[["旁白","马超罢兵归附，兵临成都城下，益州上下震动。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    hanshui_empty_camp:{
      prelude:{"lines":[["旁白","汉水之畔，曹军大队追骑压境，我军前营兵力单薄，形势危急。"],["徐晃","蜀军孤营在前，全军压上，务必一举踏平！"]],"bgDim":"0.4","sfx":"horse_neigh","spriteMove":"xuhuang -> right_charge"},
      openingCue:{"lines":[["赵云","偃旗息鼓，大开营门！没有我的号令，谁也不许轻动！","大将","沉住气，列阵拒敌！"],["徐晃","营门洞开，莫非内有重伏？前军试探！"]]},
      threshold:0,
      turn:2,
      midBattleCue:{"lines":[["赵云","就是此刻——擂鼓齐射，反击！"],["徐晃","果然有伏！阵脚已乱，速退汉水北岸！"]],"bgDim":"0.35","sfx":"war_drum","shake":"medium","spriteMove":"zhaoyun -> center_advance"},
      postBattleBeats:{"lines":[["旁白","曹军自相践踏退走。次日刘备亲视营垒，叹曰：\"子龙一身都是胆也。\""]]}
    },
    xingshi_wangping:{
      prelude:{"lines":[["旁白","魏大将军曹爽率十余万众南犯汉中，诸将皆议退守汉、乐二城。"],["王平","汉中距涪千里，若放敌入关，便成大祸。今当据兴势险隘死守，绝其后路！"]],"bgDim":"0.45","sfx":"war_drum","spriteMove":"caoshuang -> right_advance"},
      openingCue:{"lines":[["曹爽","蜀军不过数万，竟敢在山隘阻我大军？全线强攻！"],["王平","兴势山道狭窄，步卒结盾，放近再打！"]]},
      threshold:0.55,
      turn:3,
      midBattleCue:{"lines":[["夏侯玄","山道转运艰难，牛马死伤过半，军粮难继，再战必危！"],["王平","魏军粮尽心乱——全军反击！"]],"shake":"light","sfx":"mountain_wind"},
      postBattleBeats:{"lines":[["旁白","魏军久攻不下，粮尽退走，沿途折损甚众。汉中重门由是复安。"]]}
    },
    lucheng_beifa:{
      prelude:{"lines":[["旁白","四出祁山，卤城麦熟。司马懿受诸将所迫，终离营垒列阵迎战。"],["司马懿","诸将皆言畏蜀如虎，今日便与孔明正面一决雌雄。"],["诸葛亮","仲达既出营垒，正合我意。依八阵法度，迎击魏军主力！","大将","魏军主力出营，稳阵迎敌！"]],"bgDim":"0.4","sfx":"war_drum","spriteMove":"simayi -> right_enter"},
      openingCue:{"lines":[["张郃","蜀军阵型严整，不可轻进！"],["诸葛亮","魏延、吴班分翼合击，破其前锋！"]]},
      threshold:0.55,
      turn:0,
      midBattleCue:{"lines":[["司马懿","阵势被破……全军退入大营，闭垒不出！"],["诸葛亮","莫贪深追，速收卤城麦粮以济大军！"]],"bgDim":"0.35","sfx":"blade_clash","shake":"medium"},
      postBattleBeats:{"lines":[["旁白","此战斩获甲首三千，魏军复闭壁自守。然运道逢雨，北伐之难仍在粮草。"]]}
    },
    jiange_defense:{
      openingCue:{"lines":[["钟会","姜伯约，十万大军已抵关下，这剑阁天险你守得住几日？"],["姜维","只要剑阁旗号未倒，尔等便休想越雷池一步！","大将","死守剑阁，绝不退让！"]]},
      postBattleBeats:{"lines":[["旁白","钟会受阻关外，粮道渐竭；然急报忽至，邓艾已偷渡阴平，直逼绵竹。"]]}
    },
    mianzhu_last_stand:{
      prelude:{"lines":[["旁白","阴平绝径已被魏军凿通，江油失守。绵竹城外，诸葛瞻斩杀邓艾诱降使者，列阵迎敌。"],["诸葛瞻","吾父子荷国重恩，今日唯有死战，以报先帝与先父！"],["邓艾","孤军深入，退无归路——全军死战，破绵竹者赏！"]],"bgDim":"0.55","sfx":"war_drum","spriteMove":"dengai -> right_advance"},
      openingCue:{"lines":[["诸葛瞻","宁死疆场，绝不屈膝！"],["邓艾","列阵强攻，一举定蜀！"]]},
      threshold:0.5,
      turn:3,
      midBattleCue:{"lines":[["诸葛尚","父子受国厚恩，未能早除奸佞以致倾败，今日唯以死谢国！"],["邓艾","顽抗至此……邓忠、师纂，合围中军！"]],"bgDim":"0.45","sfx":"blade_clash","shake":"heavy"},
      postBattleBeats:{"lines":[["旁白","绵竹血战既终，残阳映照蜀道。成都与关中之命数，已悬于最后抉择。"]],"bgmShift":"fade_out_600ms -> bgm_epitaph"}
    }
  };
  // TASK-25 制作人剧本 v1.0，复用 TASK-24 发言人及缺席回退结构。
  Object.assign(T.CampaignDirecting,{
    baima_ferry:{
      prelude:{"lines":[["旁白","白马津外旌旗蔽日，河北重骑连破曹军前锋，阵前无人敢应。"],["颜良","曹营诸将，竟无一人敢出阵接某三合？"]],"bgDim":"0.4","sfx":"horse_neigh","spriteMove":"yanliang -> right_advance"},
      openingCue:{"lines":[["关羽","观尔标首，如插标卖首耳——看刀！","大将","河北重骑势急，稳住前阵迎击！"],["颜良","来将何人，竟敢单骑冲阵！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["颜良","阵势被冲散了……护卫中军，不可后退！"]],"shake":"heavy","sfx":"blade_clash","spriteMove":"yanliang -> knockback"},
      postBattleBeats:{"lines":[["旁白","白马之围既解，颜良阵亡。然黄河对岸，袁军主力正沿延津南压。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    yanjin_south:{
      prelude:{"lines":[["旁白","延津南岸辎重散落，河北骑兵见利争抢，阵型渐乱。"],["文丑","颜良既殁，今日必踏平延津南岸以雪前耻！"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"wenchou -> right_charge"},
      openingCue:{"lines":[["文丑","弓骑齐射，莫放一人渡河！"],["大将","敌骑贪重阵乱，借高坡列盾反击！"]]},
      threshold:0.5,
      turn:3,
      midBattleCue:{"lines":[["文丑","辎重是饵？全军速收阵脚，防其两翼包抄！"]],"shake":"medium","sfx":"horse_neigh"},
      postBattleBeats:{"lines":[["旁白","延津一战再折河北名将，袁军士气受挫，官渡决战已近在咫尺。"]]}
    },
    bowang_slope:{
      prelude:{"lines":[["旁白","博望山道狭窄，两侧枯草丛生。曹军先锋长驱直入。"],["李典","狭道草深，前军不可轻进，恐有伏兵。"],["夏侯惇","刘备势孤，正该一鼓作气踏平新野！"]],"bgDim":"0.45","sfx":"mountain_wind","spriteMove":"xiahoudun -> right_advance"},
      openingCue:{"lines":[["夏侯惇","装神弄鬼！冲过这道山坡便是平川！"],["赵云","伏兵已成合围，请将军留步！","大将","狭道已封，截击曹军先锋！"]]},
      threshold:0.55,
      turn:2,
      midBattleCue:{"lines":[["旁白","坡顶烈焰骤起，烟尘封死狭道，曹军前队自相拥挤。"],["李典","果然中伏！后军急开退路，接应元让撤离！"]],"bgDim":"0.5","sfx":"fire_whoosh","shake":"medium","spriteMove":"enemy_all -> knockback"},
      postBattleBeats:{"lines":[["旁白","博望一胜稍解新野燃眉之急，然曹军大部仍在许都整备南下。"]]}
    },
    xinye_outpost:{
      prelude:{"lines":[["旁白","曹仁遣河北降将吕旷、吕翔为先锋，抵近新野外围试探虚实。"],["吕旷","曹将军命我兄弟先探虚实，破此哨寨，头功便归我等！"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"lvkuang -> right_enter"},
      openingCue:{"lines":[["吕翔","新野兵微，随我冲垮前营！"],["大将","先锋轻进，稳守迎击，挫其锐气！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:"any",
      midBattleCue:{"lines":[["吕旷","不可恋战，速发信号请曹仁主力接应！"]],"shake":"light","sfx":"blade_clash"},
      postBattleBeats:{"lines":[["旁白","前哨既破，曹仁中军已逼近新野城下，硬仗就在眼前。"]]}
    },
    changban_rearguard:{
      prelude:{"lines":[["旁白","虎豹骑一日一夜急行三百里，当阳长坂尘烟蔽空，随行百姓踉跄南行。"],["曹纯","追上了！虎豹骑全速突击，截断刘备后队！"]],"bgDim":"0.5","sfx":"horse_neigh","spriteMove":"caochun -> right_charge"},
      openingCue:{"lines":[["张飞","百姓还在渡桥！谁敢过此一步，先问俺手中长矛！","大将","死守桥头，护住随行百姓！"],["曹纯","区区断后残部，也想挡我五千虎豹骑？"]]},
      threshold:0.55,
      turn:2,
      midBattleCue:{"lines":[["赵云","幼主与甘夫人已脱险，我军稳住桥头，切勿散阵！","大将","桥南百姓已散入林中，坚持住！"],["曹休","桥后尘土飞扬，恐有重伏，不可冒进！"]],"bgDim":"0.4","sfx":"war_drum","shake":"heavy","spriteMove":"zhaoyun -> center_advance"},
      postBattleBeats:{"lines":[["旁白","断桥阻骑，余众辗转南奔夏口。汉水南岸，江夏已在望中。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    fankou_navy:{
      prelude:{"lines":[["旁白","江雾弥漫，荆州水军沿樊口列舰封江，楼船高耸。"],["张允","江面宽阔，北军虽众，终究要靠我荆州水师定鼎！"]],"bgDim":"0.4","sfx":"water_flow","spriteMove":"zhangyun -> right_enter"},
      openingCue:{"lines":[["张允","艨艟合围，莫令一艘轻舟冲过樊口！"],["大将","水战借风势而行，以轻舟切其侧翼！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["张允","船队首尾难顾……快收拢斗舰，守住主航道！"]],"shake":"medium","sfx":"water_flow"},
      postBattleBeats:{"lines":[["旁白","樊口水哨告破，大江航道已开，赤壁水寨近在咫尺。"]]}
    },
    huarong_pursuit:{
      prelude:{"lines":[["旁白","赤壁烟焰未息，华容泥道泥泞难行。曹军败卒负草填泥，乐进率精骑断后。"],["乐进","丞相尚未出谷，我等便死战于此，寸步不退！"]],"bgDim":"0.5","sfx":"rain_heavy","spriteMove":"yuejin -> right_hold"},
      openingCue:{"lines":[["大将","曹军败势已成，截住断后骑兵！"],["乐进","纵是残师，也要让尔等崩掉门牙！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["乐进","后队已过泥淖，交替掩护北撤！"]],"shake":"light","sfx":"horse_neigh"},
      postBattleBeats:{"lines":[["旁白","曹操脱身北还，荆襄大势已变。南收江南四郡，正当其时。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    lingling_road:{
      prelude:{"lines":[["旁白","荆南四郡初闻赤壁胜讯，零陵太守刘度犹据隘口观望。"],["刘度","荆州易主未定，我零陵郡兵岂能不战而降？"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"liudu -> right_hold"},
      openingCue:{"lines":[["大将","大势已明，开城安民方为上策！"],["刘度","先过我郡兵防线再谈归附！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["刘度","郡中粮草难支久战……稳住后阵！"]],"shake":"light"},
      postBattleBeats:{"lines":[["旁白","零陵归附，百姓照常耕作，南路军资始有依托。"]]}
    },
    guiyang_wuling_road:{
      prelude:{"lines":[["旁白","武陵金旋与桂阳赵范合兵山道，意图互为犄角。"],["金旋","刘玄德兵力有限，两郡合守，未必不能拒之于外！"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"jinxuan -> right_enter"},
      openingCue:{"lines":[["赵范","莫逞血气，先看对方兵势如何。"],["大将","两郡离心，先破前锋，其阵自解！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:"any",
      midBattleCue:{"lines":[["金旋","桂阳军为何后退？莫要自乱阵脚！"]],"shake":"light"},
      postBattleBeats:{"lines":[["旁白","武陵、桂阳相继平定，荆南仅余长沙一郡。"]]}
    },
    changsha_outer:{
      prelude:{"lines":[["旁白","长沙城外箭楼林立，中郎将黄忠白须挽弓，立于阵前。"],["韩玄","城外便是刘备兵马，黄忠、魏延，还不迎敌！"]],"bgDim":"0.4","sfx":"war_drum","spriteMove":"huangzhong -> right_advance"},
      openingCue:{"lines":[["黄忠","老夫食荆州禄，今日奉命出战，请赐教！"],["关羽","老将军箭法沉稳，某正欲领教！","大将","阵前老将弓马娴熟，切勿轻敌！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:1,
      midBattleCue:{"lines":[["魏延","韩玄刻薄寡恩，城中百姓早已怨声载道，何苦为他死战！"],["黄忠","军令在身，终需有个交代……"]],"bgDim":"0.35","sfx":"blade_clash","shake":"medium"},
      postBattleBeats:{"lines":[["旁白","长沙开城，黄忠、魏延归附，荆南四郡至此全定。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    fushui_pass:{
      prelude:{"lines":[["旁白","益州门户涪水关地势险峻，守将杨怀、高沛早已严阵以待。"],["杨怀","客军久驻葭萌，今既反戈，休想越过涪水半步！"]],"bgDim":"0.45","sfx":"mountain_wind","spriteMove":"yanghuai -> right_hold"},
      openingCue:{"lines":[["高沛","依托关墙箭石，耗死来军！"],["庞统","速取涪水关，成都方无回旋之机！","大将","抢占关口，不可在险隘久耗！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["杨怀","关门吃紧！快向雒城求援！"]],"shake":"medium","sfx":"war_drum"},
      postBattleBeats:{"lines":[["旁白","涪水关既下，入蜀北门洞开，前锋直指雒城。"]]}
    },
    luocheng_outer:{
      prelude:{"lines":[["旁白","雒城扼守成都咽喉，益州名将张任率强弩伏于山道两侧。"],["张任","益州虽弱，亦有死节之士。今日便叫尔等折戟雒城！"]],"bgDim":"0.5","sfx":"mountain_wind","spriteMove":"zhangren -> right_enter"},
      openingCue:{"lines":[["庞统","此城一破，益州大局便定——进兵！","大将","山道强弩密集，结盾缓进！"],["张任","弓弩手准备——放箭！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:"any",
      midBattleCue:{"lines":[["张任","蜀中老臣宁死不屈，绝不负刘季玉所托！"]],"bgDim":"0.45","sfx":"blade_clash","shake":"heavy"},
      postBattleBeats:{"lines":[["旁白","雒城苦战经年终克，然流矢无情，军师庞统陨于阵前。益州之路，代价沉重。"]],"bgmShift":"fade_out_600ms -> bgm_epitaph"}
    },
    maicheng_breakout:{
      prelude:{"lines":[["旁白","建安二十四年冬，白衣渡江袭取江陵，士卒家眷尽落吴手，军心瓦解。麦城孤悬，外无救兵。"],["吕蒙","关将军威震华夏，然大势已去，江陵家眷皆安，何不早作决断？"],["关羽","某与兄长起于微末，义在终始，岂能向背盟之人屈膝！","关平","麦城粮尽，唯有向西突围！"]],"bgDim":"0.65","bgmShift":"fade_out_600ms -> bgm_boss","sfx":"mountain_wind","spriteMove":"lumeng -> right_enter"},
      openingCue:{"lines":[["潘璋","临沮小道已设重围，今日必留关羽于此！"],["关羽","平儿随我杀出重围，往益州去！","大将","杀开血路，不可被合围！"]]},
      threshold:0.55,
      turn:3,
      cueTarget:"any",
      midBattleCue:{"lines":[["朱然","东吴三路合围已成，断其西行去路！"],["关羽","马疲卒少，犹当死战——决不苟活！"]],"bgDim":"0.6","sfx":"war_drum","shake":"heavy","spriteMove":"zhuran -> right_advance"},
      postBattleBeats:{"lines":[["旁白","临沮寒风骤紧，残旗折断于荒道。荆州十载经营，一夕倾覆。"]],"bgDim":"0.8","bgmShift":"fade_out_600ms -> bgm_epitaph"}
    },
    dangqu_pass:{
      prelude:{"lines":[["旁白","张郃率军南下巴西，与蜀军相持于宕渠山道五十余日，步步紧逼。"],["张郃","蜀道虽险，某已察明地形。待其粮尽，巴西自下。"]],"bgDim":"0.4","sfx":"mountain_wind","spriteMove":"zhanghe -> right_enter"},
      openingCue:{"lines":[["张飞","相持五十天也够了！俺从山间小道绕过来了，看矛！","大将","绕道奇袭张郃中军，截断其首尾！"],["张郃","山道狭窄，首尾不能相救——稳住中军！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["张郃","骑兵施展不开……弃马走小道退回南郑！"]],"shake":"medium","sfx":"blade_clash"},
      postBattleBeats:{"lines":[["旁白","宕渠大捷稳固巴蜀东门，北取汉中之势已成。"]]}
    },
    dingjunshan:{
      prelude:{"lines":[["旁白","建安二十四年春，夏侯渊亲率轻兵于定军山南修补鹿角。法正登高望之，举旗示意战机已至。"],["法正","敌帅轻出修垒，居高击之，一战可定汉中！","大将","夏侯渊阵脚未稳，居高突袭！"]],"bgDim":"0.45","sfx":"war_drum","spriteMove":"xiahouyuan -> right_advance"},
      openingCue:{"lines":[["黄忠","鼓声震天！随老夫冲下山坡，直取夏侯渊！","大将","乘势下压，直击敌军主帅！"],["夏侯渊","蜀军居高扑来——迎敌，不可退后一步！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["郭淮","征西将军危矣！各营速向山麓收拢！"],["黄忠","今日定军山，便是汉中定鼎之时！"]],"bgDim":"0.4","sfx":"blade_clash","shake":"heavy","spriteMove":"xiahouyuan -> knockback"},
      postBattleBeats:{"lines":[["旁白","夏侯渊阵亡，曹军西线震动，郭淮收拢残部推举张郃稳阵。汉中决战已入终章。"]],"bgmShift":"fade_out_600ms -> bgm_world"}
    },
    wuxia_zigui:{
      prelude:{"lines":[["旁白","章武元年，汉军沿江东下，巫峡水急滩险。吴将孙桓依峡口筑垒阻截。"],["孙桓","蜀军顺流势急，然峡道逼仄，死守此口便可拖住其先锋！"]],"bgDim":"0.45","sfx":"water_flow","spriteMove":"sunhuan -> right_hold"},
      openingCue:{"lines":[["刘备","云长、益德之恨未消，此行誓破东吴前阵！","大将","峡口已近，强攻吴军水陆前哨！"],["孙桓","休想轻易出峡——弓弩齐发！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["孙桓","峡口难支，速退夷道固守，静候陆大都督军令！"]],"shake":"light","sfx":"war_drum"},
      postBattleBeats:{"lines":[["旁白","巫峡、秭归相继告破，汉军顺江东进，连营直抵猇亭。"]]}
    },
    xiaoting_outpost:{
      prelude:{"lines":[["旁白","暑夏将至，汉军深入夷陵数百里，军资转运日渐吃紧。吴军坚壁不出，唯于猇亭设伏牵制。"],["徐盛","陆都督令我等只守不追，消耗蜀军锐气！"]],"bgDim":"0.45","sfx":"mountain_wind","spriteMove":"xusheng -> right_enter"},
      openingCue:{"lines":[["潘璋","汉军连营绵延山林，先截其前哨粮道！"],["大将","吴军拒不决战，破其营垒，逼陆逊出阵！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:"any",
      midBattleCue:{"lines":[["徐盛","蜀军已入林木避暑，退回大营，时机快到了！"]],"shake":"medium","sfx":"blade_clash"},
      postBattleBeats:{"lines":[["旁白","猇亭前哨虽克，然盛夏酷热，汉军移营密林避暑，危机已伏于林间。"]]}
    },
    yiling:{
      prelude:{"lines":[["旁白","章武二年闰六月，酷暑干风。汉军连营七百里皆倚林木，相持半年，士卒疲惫。"],["陆逊","持重半载，等的就是今日风起。诸将各持茅草，直冲汉军连营！"],["刘备","陆逊果然出兵了——各营相互照应，稳住防线！","大将","吴军全线反攻，护住中军大营！"]],"bgDim":"0.6","bgmShift":"fade_out_600ms -> bgm_boss","sfx":"mountain_wind","spriteMove":"luxun -> right_enter"},
      openingCue:{"lines":[["陆逊","四十余营首尾难顾，今夜便定江东百年安宁！"],["傅肜","吴军势猛，死守营门，护陛下西撤！"]]},
      threshold:0.55,
      turn:3,
      midBattleCue:{"lines":[["旁白","东南风骤起，四十余座林间营盘同时燃起烈焰，烟尘遮蔽江岸，各营联络尽断！"],["朱然","截断上游退路，合围马鞍山！"],["刘备","朕为陆逊所折辱，岂非天耶……弃舟步行，退守白帝城！"]],"bgDim":"0.55","sfx":"fire_whoosh","shake":"heavy","spriteMove":"ally_all -> knockback"},
      postBattleBeats:{"lines":[["旁白","傅肜断后力战殉国，汉军精锐折损殆尽，退保永安白帝城。荆益十年积蓄，一朝散尽。"]],"bgDim":"0.75","bgmShift":"fade_out_600ms -> bgm_epitaph"}
    },
    jieting_pass:{
      prelude:{"lines":[["旁白","建兴六年首出祁山，南安、天水、安定三郡响应。张郃星夜驰援街亭，直扑蜀军前锋。"],["王平","舍水上山乃兵家大忌！若汲道被断，全军立溃！","大将","山上无水，须抢占当道水源！"],["张郃","蜀军竟弃道登山？传令围山绝水，不战自破！"]],"bgDim":"0.45","sfx":"mountain_wind","spriteMove":"zhanghe -> right_advance"},
      openingCue:{"lines":[["张郃","断其水道，全军压上！"],["王平","千人鸣鼓自持，稳住阵脚，绝不可溃！","大将","死守山脚汲道，杀出一条生路！"]]},
      threshold:0.55,
      turn:3,
      midBattleCue:{"lines":[["费曜","蜀军偏师擂鼓不动，恐有后援，莫要轻逼！"]],"shake":"medium","sfx":"war_drum"},
      postBattleBeats:{"lines":[["旁白","街亭既失，前军进退失据。诸葛亮挥泪依法斩马谡，引咎自贬三等，拔擢王平。"]],"bgmShift":"fade_out_600ms -> bgm_chronicle"}
    },
    chencang_siege:{
      prelude:{"lines":[["旁白","建兴六年冬，汉军出散关围陈仓。魏将郝昭城中守兵仅千余人，却早已筑好重墙暗壕。"],["郝昭","魏家法度卿所知也，我受国恩，门户亦重，唯有死守而已！"]],"bgDim":"0.45","sfx":"war_drum","spriteMove":"haozhao -> right_hold"},
      openingCue:{"lines":[["诸葛亮","陈仓城小而坚，郝昭善守，须防其反制器械。","大将","城头箭石密集，稳步强攻！"],["郝昭","火箭焚梯，石磨砸车——放箭！"]]},
      threshold:0.5,
      turn:3,
      midBattleCue:{"lines":[["郝昭","纵使城垣崩缺，重墙犹在，休想二十日内踏入半步！"]],"bgDim":"0.35","sfx":"blade_clash","shake":"medium"},
      postBattleBeats:{"lines":[["旁白","昼夜相攻二十余日，陈仓壁垒终被撼动，然关中援军已近，运粮日艰。"]]}
    },
    mumen_ambush:{
      prelude:{"lines":[["旁白","建兴九年夏，蜀军粮尽退兵。张郃曾谏“归军勿追”，司马懿不听，强令急追至木门峡道。"],["张郃","两侧山崖幽深，恐有伏弩……军令难违，各部戒备！"]],"bgDim":"0.5","sfx":"mountain_wind","spriteMove":"zhanghe -> right_charge"},
      openingCue:{"lines":[["诸葛亮","仲达强遣张郃追击，正入我伏弩射程——放箭！","大将","魏军已入木门伏击圈，齐射！"],["张郃","果然中伏！结盾冲出峡谷！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["张郃","膝中飞矢……一世巧变，竟折于此道！"]],"bgDim":"0.45","sfx":"blade_clash","shake":"heavy","spriteMove":"zhanghe -> knockback"},
      postBattleBeats:{"lines":[["旁白","魏名将张郃阵亡木门道，曹魏西线震惧。然汉军粮尽之困，犹待五丈原终局一决。"]],"bgmShift":"fade_out_600ms -> bgm_chronicle"}
    },
    taoxi_dangu:{
      prelude:{"lines":[["旁白","延熙末年，姜维率军屡出陇右。洮西大捷之后，邓艾星夜布防段谷，截击蜀军粮道。"],["张翼","洮西既胜，可以止矣；连年劳师，百姓疲惫，不宜再进！","大将","陇右山道险峻，须防邓艾奇兵！"],["姜维","丞相遗志未竟，若今日退缩，后世更无出秦川之机！"]],"bgDim":"0.45","sfx":"mountain_wind","spriteMove":"dengai -> right_enter"},
      openingCue:{"lines":[["邓艾","姜伯约孤军失期，段谷伏兵已成，破阵就在今日！"],["姜维","邓士载果非常人——全军突围，莫乱阵脚！","大将","敌军包抄甚急，奋力迎击！"]]},
      threshold:0.5,
      turn:3,
      cueTarget:1,
      midBattleCue:{"lines":[["邓艾","蜀军虽疲犹悍，合围两翼，压垮其士气！"]],"shake":"heavy","sfx":"war_drum"},
      postBattleBeats:{"lines":[["旁白","陇右拉锯多年，蜀中民力已至极限。剑阁与阴平的风声，已在北方渐起。"]]}
    },
    tongguan_east:{
      prelude:{"lines":[["旁白","关中东出，潼关峭壁千仞。陈泰依托关城与骑兵反击阵线，扼守中原西大门。"],["陈泰","蜀军竟能东出关中？守住潼关东口，洛阳许昌方无后患！"]],"bgDim":"0.4","sfx":"war_drum","spriteMove":"chentai -> right_hold"},
      openingCue:{"lines":[["徐质","重骑突阵，先挫来军锐气！"],["大将","关口地狭，稳守反击，破开东进中原之门！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["陈泰","关隘难守，步骑交替后撤，回防许昌！"]],"shake":"medium","sfx":"horse_neigh"},
      postBattleBeats:{"lines":[["旁白","潼关东口已开，中原平川一望无际，许昌大营近在眼前。"]]}
    },
    xiling_gorge:{
      prelude:{"lines":[["旁白","三峡东口，江流湍急。东吴上游重镇西陵铁锁横江，步协与陆抗前军水陆联防。"],["步协","西陵乃江东上游门户，绝不容敌舰顺流东下！"]],"bgDim":"0.45","sfx":"water_flow","spriteMove":"lukang -> right_enter"},
      openingCue:{"lines":[["大将","铁锁横江，水陆并进，先破西陵岸防！"],["步协","战船列阵，死守峡口！"]]},
      threshold:0.5,
      turn:0,
      midBattleCue:{"lines":[["陆抗","（传令）前阵已耗尽来军锐气，有序收拢，退守下游防线。"]],"shake":"medium","sfx":"water_flow"},
      postBattleBeats:{"lines":[["旁白","西陵峡口既破，长江中下游水道洞开，石头城遥遥在望。"]]}
    },
    shitoucheng_outer:{
      prelude:{"lines":[["旁白","建业石头城依山临江，四朝老将丁奉与江陵守将朱然联手镇守外郭。"],["丁奉","老夫历仕四朝，雪中短兵犹敢破魏，今日岂畏强敌！"],["朱然","昔守江陵六月未失寸土，石头城外郭，便请来试！"]],"bgDim":"0.5","sfx":"war_drum","spriteMove":"dingfeng -> right_advance"},
      openingCue:{"lines":[["丁奉","卸甲持短兵，随老夫冲阵！"],["大将","东吴双宿将守关，严整阵型，全力破城！"]]},
      threshold:0.5,
      turn:0,
      cueTarget:"any",
      midBattleCue:{"lines":[["朱然","稳住城郭防线，绝不让行宫受惊！"]],"bgDim":"0.4","sfx":"blade_clash","shake":"heavy"},
      postBattleBeats:{"lines":[["旁白","石头城外郭终破。百年乱世的最后一战，已在建业归晋行宫前展开。"]],"bgmShift":"fade_out_600ms -> bgm_chronicle"}
    }
  });
})(window.TSG);
