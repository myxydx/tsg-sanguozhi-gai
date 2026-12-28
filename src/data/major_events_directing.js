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
})(window.TSG);
