/* Auto-generated verbatim from docs/STORY_CUTSCENES_FULL.json (zero-dep file:// safe) */
(function () {
  window.TSG = window.TSG || {};
  TSG.STORY_CUTSCENES_FULL = {
  "meta": {
    "title": "三国孔明传·北伐版 全量剧情演出剧本",
    "version": "1226-full",
    "style_rules": {
      "no_event_banner": true,
      "historical_restraint": true,
      "no_supernatural_alchemy": true,
      "bagua_exclusive_to": "zhuge_liang",
      "no_cross_act_reuse": true
    }
  },
  "scenes": [
    {
      "id": "EV_01",
      "act": "ACT_1_HUANGJIN",
      "title": "涿郡募兵与初识",
      "gate_flags": [
        "act_1_start"
      ],
      "lock_flags": [
        "ev_01_done"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_city",
          "text": "中平元年，冀州黄巾起事，流民涌入涿郡。县库空虚，募兵榜贴在城门下却少人问津。"
        },
        {
          "speaker": "邹靖",
          "role": "npc",
          "camera": "mid_left",
          "text": "玄德，校尉府只拨得这点粮饷。若能拉起一支敢战之卒，守住北境隘口便算功劳。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_right",
          "text": "备不求封侯，只愿乡里少一分劫掠。先清点人手，再去集市寻访可用之才。"
        }
      ]
    },
    {
      "id": "EV_02",
      "act": "ACT_1_HUANGJIN",
      "title": "桃园结义",
      "gate_flags": [
        "recruited_guanyu",
        "recruited_zhangfei"
      ],
      "lock_flags": [
        "ev_02_done",
        "oath_completed"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_orchard",
          "text": "张飞领着二人穿过后院。桃花正盛，石案上摆着三只粗陶碗。他斟满了酒，却迟迟没有端起。"
        },
        {
          "speaker": "张飞",
          "role": "ally",
          "camera": "mid_right",
          "text": "官军只知催科，黄巾只会劫掠。俺这身力气再大，孤零零的也护不住半条街。大哥，话别绕弯子，往后怎么走？"
        },
        {
          "speaker": "关羽",
          "role": "ally",
          "camera": "mid_left",
          "text": "《诗》云：“岂曰无衣？与子同袍。”今日这碗酒饮下去，便是把身后的空处，托给二位了。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "center",
          "text": "备自知德薄，不敢妄称兴复。只愿你我三人，上不负朝廷恩义，下不欺乡里孤寡。今日同心，有难同当。"
        },
        {
          "speaker": "关羽",
          "text": "《论语》有言：“见义不为，无勇也。”关某愿与兄长共赴患难，若负此心，天地共鉴。",
          "camera": "mid_left",
          "role": "ally"
        },
        {
          "speaker": "张飞",
          "text": "俺也一样！",
          "camera": "mid_right",
          "role": "ally"
        },
        {
          "speaker": "刘备",
          "text": "二弟这番话，你倒只用了四个字。",
          "camera": "center",
          "role": "protagonist"
        },
        {
          "speaker": "张飞",
          "text": "那是！二哥把俺要说的都说尽了。往后遇着难处，你们站俺身后，俺先上！",
          "camera": "mid_right",
          "role": "ally"
        },
        {
          "speaker": "旁白",
          "text": "关羽把三只酒碗挪到一处，碗沿轻轻一碰。",
          "camera": "close_cup",
          "role": "narrator"
        },
        {
          "speaker": "关羽",
          "text": "方才说的是同袍。三弟，既是同袍，岂能让你独自当先？",
          "camera": "mid_left",
          "role": "ally"
        },
        {
          "speaker": "刘备",
          "text": "今日起，三人同行。来日若有人问起，便说是涿郡桃园里，一家兄弟。",
          "camera": "center",
          "role": "protagonist"
        },
        {
          "speaker": "张飞",
          "text": "好！大哥，二哥，干了！",
          "camera": "mid_right",
          "role": "ally"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "close_cup",
          "text": "三人以长幼为序，刘备居长，关羽次之，张飞最幼。三碗酒一同洒向桃树根。再抬头时，张飞笑着叫了一声“大哥”。"
        }
      ]
    },
    {
      "id": "EV_03",
      "act": "ACT_1_HUANGJIN",
      "title": "广宗围城与张角末路",
      "gate_flags": [
        "oath_completed",
        "defeated_dengmao"
      ],
      "lock_flags": [
        "ev_03_done",
        "act_1_cleared"
      ],
      "battle_handoff": "BAT_ZHANGJIAO_FINAL",
      "beats": [
        {
          "speaker": "斥候",
          "role": "npc",
          "camera": "mid_left",
          "text": "报！广宗外围栅栏已破，黄巾残部退入坞堡，粮车多半被焚。"
        },
        {
          "speaker": "张角",
          "role": "enemy",
          "camera": "mid_right",
          "text": "那年我背着药囊走了七个村。到第八个村，锅里煮的是榆树皮，仓门上贴着官府的封条。刘备，换你来，揭不揭？"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "揭。还得借秤来，当着全村的人分。"
        },
        {
          "speaker": "张角",
          "role": "enemy",
          "camera": "mid_right",
          "text": "好！明日县吏来拿你，乡亲们抄起锄头护你。你叫他们放下，还是跟你走？"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "我随县吏去。谁揭的封条，谁领罪。"
        },
        {
          "speaker": "张角",
          "role": "enemy",
          "camera": "mid_right",
          "text": "我也去过。等我出狱，作保的里正已经死了。他儿子就站在这面旗下。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "……是备把这事想轻了。可昨夜东门有人背着老母想出城，你的人为何拦他？"
        },
        {
          "speaker": "张角",
          "role": "enemy",
          "camera": "mid_right",
          "text": "围城三月，走一个便少一个守垛口的。若开了门，城里几万口人，谁来保？"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "当年县吏也说，开仓便误了军粮。先生，你救下的人，几时成了你账上的兵额？"
        },
        {
          "speaker": "张角",
          "role": "enemy",
          "camera": "mid_right",
          "text": "……程远志，开东门，送老弱出去。余下愿守这座城的，随我上墙！"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "云长，给他们让出一条路。谁敢向出城的人放箭，军法从事。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "battle_intro",
          "text": "鼓声再起，坞堡前的最后一场拒守无可避免。"
        }
      ]
    },
    {
      "id": "EV_04",
      "act": "ACT_2_DONGZHUO",
      "title": "关东会盟与军粮之忧",
      "gate_flags": [
        "act_1_cleared"
      ],
      "lock_flags": [
        "ev_04_done",
        "act_2_start"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_camp",
          "text": "中平元年，广宗城破。收起黄巾的农人重回田间，讨贼的乡勇却留在各郡太守帐下。几年过去，朝廷再也收不回这些兵马。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_camp",
          "text": "中平六年，汉灵帝驾崩。大将军何进召外兵入京，自己却先死在宫门之内。宦官挟天子出逃，洛阳一夜大乱。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_camp",
          "text": "董卓从西凉赶来，在北邙迎回天子，随即吞并京师兵马，废少帝，立陈留王。百官入朝，都要先看他腰间的剑。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_camp",
          "text": "初平元年，曹操起兵，关东诸侯推袁绍（本初）为盟主。酸枣营外，一支缀满补丁的旧军旗迎风展开。"
        },
        {
          "speaker": "曹操",
          "role": "npc",
          "camera": "mid_left",
          "text": "诸公各怀算计，粮草迟迟不前。若再拖延，董卓便要挟天子西迁了。"
        },
        {
          "speaker": "袁绍",
          "role": "npc",
          "camera": "mid_right",
          "text": "先锋折损已重，切勿轻动。且看前哨能否稳住阵脚。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "我部人微言轻，既入联军，便去汜水前线替诸位探一探虚实。"
        }
      ]
    },
    {
      "id": "EV_05",
      "act": "ACT_2_DONGZHUO",
      "title": "温酒斩华雄",
      "gate_flags": [
        "act_2_start",
        "reached_sishui"
      ],
      "lock_flags": [
        "ev_05_done"
      ],
      "battle_handoff": "BAT_HUAXIONG",
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_pass",
          "text": "汜水关外，孙坚粮车未到。华雄乘夜出关，铁骑踏破营门，直奔那顶赤帻而去。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_pass",
          "text": "祖茂夺过孙坚的赤帻，独自引走追兵。林中刀光一闪，待江东军回头，只见赤帻挂在树桩上。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_pass",
          "text": "天明，华雄把缴来的军旗往阵前一掷。袁术帐下俞涉拍马出营。头通鼓还没打完，空鞍的战马已奔回寨门。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_pass",
          "text": "韩馥拍案而起，遣上将潘凤出战。两柄重刃当空相撞，潘凤巨斧脱手，华雄回马一刀，又折一将。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_pass",
          "text": "传令兵跪在帐前，半晌说不出话。袁绍望着诸侯席间空出的两张坐榻，慢慢放下了酒盏。"
        },
        {
          "speaker": "华雄",
          "role": "enemy",
          "camera": "mid_right",
          "text": "关东诸侯，就这点成色？下一个，谁来送死！"
        },
        {
          "speaker": "关羽",
          "role": "ally",
          "camera": "mid_left",
          "text": "帐外那两匹马，劳烦牵去喂些草料。马背上的仇，关某去报。"
        },
        {
          "speaker": "曹操",
          "role": "npc",
          "camera": "mid_left",
          "text": "贼将气焰正盛，不可久耗。且取热酒一樽，聊壮行色。"
        },
        {
          "speaker": "关羽",
          "role": "ally",
          "camera": "mid_left",
          "text": "酒且斟下，某去便来。若不斩得此獠，某不复见大哥。"
        },
        {
          "speaker": "华雄",
          "role": "enemy",
          "camera": "battle_intro",
          "text": "又是无名之辈——受死！"
        }
      ]
    },
    {
      "id": "EV_06",
      "act": "ACT_2_DONGZHUO",
      "title": "虎牢关前与洛阳焦土",
      "gate_flags": [
        "ev_05_done",
        "defeated_huaxiong"
      ],
      "lock_flags": [
        "ev_06_done",
        "act_2_cleared"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_ruins",
          "text": "虎牢关破时，洛阳城内已升起黑烟。宫阙倾颓，唯余焦土与风声。"
        },
        {
          "speaker": "张飞",
          "role": "ally",
          "camera": "mid_right",
          "text": "打下来却是座空城！董卓那厮跑得倒快。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "盟军散了，乱世才算真正开场。整军备粮，往东去寻安身之处。"
        }
      ]
    },
    {
      "id": "EV_07",
      "act": "ACT_3_XUZHOU",
      "title": "徐州牧让与吕布入局",
      "gate_flags": [
        "act_2_cleared"
      ],
      "lock_flags": [
        "ev_07_done",
        "act_3_start"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "陶谦",
          "role": "npc",
          "camera": "mid_left",
          "text": "徐州四战之地，老夫力竭。玄德仁厚，唯恐难以压服骄兵悍将。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_right",
          "text": "备不敢领牧印，只愿暂留协防，护持城中黎庶。"
        },
        {
          "speaker": "陈登",
          "role": "npc",
          "camera": "mid_left",
          "text": "城外吕布反复无常，切记防其乘虚而入。"
        }
      ]
    },
    {
      "id": "EV_08",
      "act": "ACT_3_XUZHOU",
      "title": "千里走单骑",
      "gate_flags": [
        "act_3_start",
        "xuzhou_dispersed"
      ],
      "lock_flags": [
        "ev_08_done"
      ],
      "battle_handoff": "BAT_GUAN_PASSES",
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_road",
          "text": "许都城门渐远，关羽牵马立于官道分岔。案头封金挂印已齐，唯兄长音讯未绝。"
        },
        {
          "speaker": "守将",
          "role": "enemy",
          "camera": "mid_right",
          "text": "丞相有令，未见文书，不得放行！"
        },
        {
          "speaker": "关羽",
          "role": "ally",
          "camera": "mid_left",
          "text": "曹公厚恩，关某铭记在心；然结义之约，万金难易。今日只求一过。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "bridge_exit",
          "text": "马蹄踏过渡口木桥，尘土落定。此去山高水长，再见已非旧日。"
        }
      ]
    },
    {
      "id": "EV_09",
      "act": "ACT_4_JINGYI_BEIFA",
      "title": "隆中定策与入蜀分路",
      "gate_flags": [
        "ev_08_done",
        "jingzhou_stabilized"
      ],
      "lock_flags": [
        "ev_09_done",
        "act_4_start"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "诸葛亮",
          "role": "ally",
          "camera": "mid_right",
          "text": "跨有荆益，保其岩阻，然后听天下之变。兵法在势，不在虚妄。"
        },
        {
          "speaker": "刘备",
          "role": "protagonist",
          "camera": "mid_left",
          "text": "先生所言，字字切中要害。自今日起，军机大事悉听先生调度。"
        },
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_map",
          "text": "自此分兵守险，巴蜀与汉中渐成棋局。"
        }
      ]
    },
    {
      "id": "EV_10",
      "act": "ACT_4_JINGYI_BEIFA",
      "title": "五丈原前与双线分流",
      "gate_flags": [
        "act_4_start",
        "hanzhong_secured"
      ],
      "lock_flags": [
        "ev_10_done"
      ],
      "battle_handoff": "BAT_WUZHANGYUAN",
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_camp",
          "text": "渭水秋风起，军帐灯火通明。粮道与阵型皆已推演至极限，胜负只在毫厘。"
        },
        {
          "speaker": "诸葛亮",
          "role": "ally",
          "camera": "mid_left",
          "text": "事在人为，成败非一人可强求。姜维，守住阵线，莫乱方寸。"
        },
        {
          "speaker": "姜维",
          "role": "ally",
          "camera": "mid_right",
          "text": "诺。无论前路如何，此旗不倒。"
        }
      ]
    },
    {
      "id": "EV_11",
      "act": "ACT_4_ENDING_HIST",
      "title": "终局·史实归降与余韵",
      "gate_flags": [
        "ev_10_done",
        "if_score_below_threshold"
      ],
      "lock_flags": [
        "ev_11_done",
        "ending_reached"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_valley",
          "text": "剑阁风止，蜀汉君臣卸甲归降。史笔写尽兴衰，唯山野旧卒仍识得昔年旗号。"
        },
        {
          "speaker": "陆抗",
          "role": "npc",
          "camera": "mid_right",
          "text": "疆场已定，休养与治民同等重要。莫再让百姓流离。"
        }
      ]
    },
    {
      "id": "EV_12",
      "act": "ACT_4_ENDING_IF",
      "title": "终局·IF 长安复局",
      "gate_flags": [
        "ev_10_done",
        "if_score_met"
      ],
      "lock_flags": [
        "ev_12_done",
        "ending_reached"
      ],
      "battle_handoff": null,
      "beats": [
        {
          "speaker": "旁白",
          "role": "narrator",
          "camera": "wide_city",
          "text": "关中号角初定，残垣之上重立新秩序。这不是神话里的完美结局，只是多撑过了一个寒冬。"
        },
        {
          "speaker": "姜维",
          "role": "ally",
          "camera": "mid_left",
          "text": "丞相，我们走到了这一步。接下来，该交给活着的人去守了。"
        }
      ]
    }
  ]
};
})();
