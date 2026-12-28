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
      wave2:{"lines":[["荥阳守将","休走！两侧伏兵已备，火起封道！"],["关羽","暗箭伏火，终非正道——破阵！","大将","稳住阵脚，防其火攻！"]],"bgDim":"0.35","sfx":"fire_whoosh","shake":"light","spriteMove":"wave2_enemies -> right_enter"},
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
      prelude:{"lines":[["旁白","淮南旱荒，百姓流离，袁术却于寿春僭号称帝，天下共讨之。"],["纪灵","陛下既已受命，尔等织席之辈，也敢犯我淮南中军？"]],"bgDim":"0.35","sfx":"war_drum","spriteMove":"jiling -> right_advance"},
      openingCue:{"lines":[["刘备","民饥而僭号，失信于天下，今日奉诏讨之！","大将","寿春失道寡助，破其中军！"],["纪灵","休得狂言，看枪！"]]},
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
})(window.TSG);
