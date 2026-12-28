# 《吞食天地：三国志改》— TASK-24 战役对话、台词与舞台演出剧本

文档版本：v1.0（2026-12-28）

适用任务：[TASK-24] 固定战体量精修至 54 场（3 场原位机制升级 + 7 场新增固定战 + 1 场拆分衔接 + 3 场裁剪清理）

适用模块：src/data/sub_bosses_32.js（TSG.SUB_BOSSES）、src/data/major_events_directing.js、src/engine/battle.js、src/engine/cutscene_player.js、src/engine/director_lab.js

编纂与工程红线（MUST OBEY）：

正史克制：100% 取材《三国志》、裴松之注与《华阳国志》，零神怪/炼化、零"黄巾贼/妖人/蛮王"等贬称、严禁角色说出"陈寿史论/三国志"等后世史家评语、八卦阵仅限诸葛亮专属。

台词与 UI 节流：隐藏「剧情事件」角标；单屏 ≤45 字、分句 ≤20 字；关隘/外郭战开场 on_battle_open ≤2 句；战中转折 midBattleCue 1–2 拍；既有挽歌定稿不改写。

原子指令复用（零新增 AI 生图）：全部演出严格复用 TASK-21 已落地的 6 个零依赖原子指令——bgDim（压暗聚焦）、shake（震屏）、spriteMove（位移/突进/击退/退场）、sfx（音效）、bgmShift（切曲与 600ms 留白）、midBattleCue（战中血量/回合/波次转折）。

在场与已故校验：每场均给出 inParty 与 dead_* 校验及缺席回退句，防止未入队或已故人物违规发言；跳过键释放后才解锁战斗指令，禁止代选首击。

第一部分：3 场原位机制升级战

1. Ch3 过五关斩六将（升级原 汴水关隘｜id: five_passes_gauntlet）

位置与门控：Ch3 官渡前哨线（独立门控 act_3_start，严格禁止串场至 Ch0 广宗）。

在场校验：优先 inParty('guanyu')；若关羽不在队，则由队首大将/护卫军士承接回退句。

战斗机制：单场 3 波连续援军连战（不退出战斗界面、不重置回合状态，换波时短停插入 1 拍过场）。

战前前序（prelude）：

[bgDim: 0.45] [sfx: horse_neigh] [spriteMove: guanyu -> center_left]

[旁白] 许都渐远，官道尽头烟尘骤起，三道关隘依次闭门。

[关羽]（在场）封金挂印已毕，今日只寻兄长，挡路者莫怪。

[回退·军士]（缺席）前方三关紧闭，曹营守将已列阵拦截。

开场对白（on_battle_open，≤2 句）：

[第1波·东岭/洛阳守将] 丞相军令未至，无文书者，休想过关！

[关羽] 某去意已决，请借道一过！（缺席回退：[大将] 既无通路，便杀出一条生路！）

波次切换演出（waveCues）：

第 1 波清场 → 第 2 波（荥阳/滑州守将｜伏兵+火计）：

[bgDim: 0.35] [sfx: fire_whoosh] [shake: light] [spriteMove: wave2_enemies -> right_enter]

[第2波·荥阳守将] 休走！两侧伏兵已备，火起封道！

[关羽] 暗箭伏火，终非正道——破阵！（缺席回退：[大将] 稳住阵脚，防其火攻！）

第 2 波清场 → 第 3 波（黄河渡口守将 + 蔡阳｜重骑压阵）：

[bgmShift: bgm_boss] [sfx: war_drum] [shake: medium] [spriteMove: caiyang -> right_charge]

[蔡阳] 渡口已断！今日便拿你首级，去见丞相！

[关羽] 鼓声未歇，这一刀便了结此行！（缺席回退：[大将] 渡口就在眼前，击溃追兵！）

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world] [sfx: water_flow]

[旁白] 渡船离岸，北风卷起残旗。五关尘烟落定，兄长音讯已在河北。

2. Ch5 威震华夏·战于禁庞德（升级原 襄樊水哨｜id: xiangfan_flood）

位置与门控：Ch5 成都平定后、麦城突围前（requiredTowns: ['chengdu']，前置校验 !dead_guan_yu）。

地形与天候：雨天 / 水战地形；敌方为 于禁 + 庞德（白马重骑、高暴击/免溃散）。

战前前序（prelude）：

[bgDim: 0.4] [sfx: rain_heavy] [spriteMove: pangde -> right_advance]

[旁白] 建安二十四年秋，霖雨十余日，汉水暴涨，平地水深数丈。

[庞德] 某受魏王厚恩，今日唯死战耳，休谈旧情！

[于禁] 汉水势急，各营速向高处结阵，不可自乱！

开场对白（on_battle_open，≤2 句）：

[关羽]（在场）白马庞德？且看尔等能否挡住荆州水师！（缺席回退：[大将] 曹军七军压境，迎战！）

[庞德] 宁为国家鬼，不为降将——接招！

战中转折（midBattleCue，触发条件：第 3 回合开始 或 于禁 HP ≤ 55%）：

[bgDim: 0.5] [sfx: flood_roar] [shake: heavy] [spriteMove: enemy_all -> knockback]

[旁白] 堤口崩决，汉水奔涌漫入七军营盘，魏军阵脚大乱！

[于禁] 水势已没营垒……七军难支，这可如何是好！

[庞德] 纵使船覆堤溃，某亦绝不降敌！

（机制结算：敌方全体受水势创伤与物防下降；于禁士气动摇，庞德免疫溃散并提升反击意图。）

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_chronicle]

[旁白] 七军覆没，庞德力战殉命，襄樊震动。然降卒数万日耗民粮，江东舟师亦已在下游集结。

3. Ch6 征南中·伐孟获（升级原 昆明南中道｜id: nanzhong_menghuo）

位置与门控：Ch6 夷陵/白帝托孤后、初出祁山前（requiredFlags: ['yiling_settled']，强制校验 dead_guan_yu / dead_zhang_fei 不可发言）。

地形与天候：山地 / 毒雾地形；敌方为 孟获 + 雍闿 + 南中精锐。

战前前序（prelude）：

[bgDim: 0.4] [sfx: mountain_wind] [spriteMove: menghuo -> right_enter]

[旁白] 泸水雾重，山道崎岖。南中诸部因征粮赋役聚兵拒守。

[孟获] 成都连年征调牛马粮草，山中百姓如何活命？今日休想再进一步！

[诸葛亮]（在场）南中动荡，非兵威可久安。此战重在服其心，莫伤无辜。（缺席回退：[大将] 严明军纪，勿扰山寨百姓。）

开场对白（on_battle_open，≤2 句）：

[孟获] 既敢深入险地，便尝尝南中山兵的厉害！

[诸葛亮] 稳步推进，破其锐气即可，切勿赶尽杀绝。（缺席回退：[大将] 稳住阵线，防备山林毒雾！）

战中转折（midBattleCue，触发条件：孟获首次 HP ≤ 45% 触发"再起"攻心阶段）：

[bgDim: 0.35] [sfx: war_drum] [shake: medium] [spriteMove: menghuo -> right_rally]

[孟获] 还没完！山道险隘我们比你们熟，再来过！

[诸葛亮] 纵使再起，破绽仍在阵中。待其心服，方能永定南疆。

（机制结算：孟获触发一次"再起"回气与减伤，战败后不触发斩杀动画。）

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[孟获] 丞相待南人不欺不杀，某心服矣！此后南中必不复反。

[旁白] 蜀军不留外戍，仍任南中大姓自治。后方渐稳，北伐军资始得周转。

第二部分：7 场新增固定战（+ 剑阁守险 拆分衔接）

4. Ch2 寿春讨袁术（id: shouchun_yuanshu）

位置与门控：Ch2 洛阳之后、徐州之前（requiredTowns: ['luoyang']）。

敌军配置：纪灵 + 袁术中军（常规 expMult = 0.42）。

战前前序（prelude）：

[bgDim: 0.35] [sfx: war_drum] [spriteMove: jiling -> right_advance]

[旁白] 淮南旱荒，百姓流离，袁术却于寿春僭号称帝，天下共讨之。

[纪灵] 陛下既已受命，尔等织席之辈，也敢犯我淮南中军？

开场对白（on_battle_open，≤2 句）：

[刘备]（在场）民饥而僭号，失信于天下，今日奉诏讨之！（缺席回退：[大将] 寿春失道寡助，破其中军！）

[纪灵] 休得狂言，看枪！

战中转折（midBattleCue，纪灵 HP ≤ 50%）：

[shake: light] [sfx: blade_clash]

[纪灵] 中军粮草已竭，各部死战，绝不可退！

战后收束（postBattleBeats）：

[旁白] 淮南中军溃散，袁术穷蹙呕血而亡。中原东路既开，徐州近在眼前。

5. Ch5 江州义释严颜（id: jiangzhou_yanyan）

位置与门控：Ch5 荆州之后、涪水关前（requiredTowns: ['jingzhou']）。

敌军配置：严颜 + 巴郡守军（高士气死守机制，expMult = 0.45）。

在场校验：优先 inParty('zhangfei')（张飞高光）；缺席回退队首大将。

战前前序（prelude）：

[bgDim: 0.4] [sfx: war_drum] [spriteMove: yanyan -> right_hold]

[旁白] 江州城坚水急，巴郡太守严颜白发披甲，亲自登城督战。

[严颜] 昔日曾言"独坐穷山，放虎自卫"，今日果然如此！巴郡儿郎，随老夫死守！

开场对白（on_battle_open，≤2 句）：

[张飞]（在场）老将军好胆色！可这江州城，俺今日定要拿下！（缺席回退：[大将] 严颜老将死守，全力攻城！）

[严颜] 城在人在，放马过来！

战中转折（midBattleCue，严颜 HP ≤ 50%）：

[shake: medium] [sfx: war_drum]

[严颜] 巴郡守军宁折不弯——死战不退！

（机制结算：严颜高士气免溃散，提升格挡/物防 2 回合。）

战后收束（postBattleBeats，正史"断头将军"演出）：

[bgDim: 0.5] [bgmShift: fade_out_600ms -> bgm_chronicle] [spriteMove: zhangfei -> center_left]

[张飞] 大军压境，何以不降而敢拒战？

[严颜] 卿等无状，侵夺我州。我州但有断头将军，无有降将军也！

[旁白] 张飞怒极旋即释然，亲解其缚，引为宾客。自江州以西，沿途守军闻风多降。

6. Ch5 葭萌关夜战（id: jiameng_machao）

位置与门控：Ch5 雒城外围之后、成都之前（requiredFlags: ['sub_luocheng_done']）。

敌军配置：马超 + 马岱（夜间高机动爆发，expMult = 0.45）。

战前前序（prelude）：

[bgDim: 0.55] [sfx: horse_neigh] [spriteMove: machao -> right_charge]

[旁白] 葭萌关外火把连天，西凉铁骑夜袭关前，蹄声震彻山谷。

[马超] 宗族覆灭，无处容身！今日借此关试一试刘玄德麾下成色！

开场对白（on_battle_open，≤2 句）：

[张飞]（在场）西凉马孟起？挑灯夜战，正合俺意！（缺席回退：[大将] 西凉骑兵锋芒正盛，切勿轻退！）

[马超] 来得好——看枪！

战中转折（midBattleCue，马超 HP ≤ 45% 触发劝降阈值）：

[bgDim: 0.4] [sfx: blade_clash] [shake: medium]

[马超] 关中豪杰零落殆尽，竟在此处遇得如此敌手……

[刘备]（在场）孟起之仇在曹不在蜀，何苦为张鲁耗尽残部？（缺席回退：[李恢] 成都势孤，将军何不弃暗投明？）

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 马超罢兵归附，兵临成都城下，益州上下震动。

7. Ch6 汉水空营战（id: hanshui_empty_camp）

位置与门控：Ch6 定军山之后、汉中之前（requiredFlags: ['sub_dingjunshan_done']）。

敌军配置：徐晃 + 曹军追骑（高攻追击，expMult = 0.45）。

在场校验：优先 inParty('zhaoyun')（赵云高光）；缺席回退黄忠或队首大将。

战前前序（prelude）：

[bgDim: 0.4] [sfx: horse_neigh] [spriteMove: xuhuang -> right_charge]

[旁白] 汉水之畔，曹军大队追骑压境，我军前营兵力单薄，形势危急。

[徐晃] 蜀军孤营在前，全军压上，务必一举踏平！

开场对白（on_battle_open，≤2 句）：

[赵云]（在场）偃旗息鼓，大开营门！没有我的号令，谁也不许轻动！（缺席回退：[大将] 沉住气，列阵拒敌！）

[徐晃] 营门洞开，莫非内有重伏？前军试探！

战中转折（midBattleCue，第 2 回合或我方受击后触发"空营疑兵·士气反转"）：

[bgDim: 0.35] [sfx: war_drum] [shake: medium] [spriteMove: zhaoyun -> center_advance]

[赵云] 就是此刻——擂鼓齐射，反击！

[徐晃] 果然有伏！阵脚已乱，速退汉水北岸！

（机制结算：敌方士气大幅下滑并附加易伤，我方获得坚守反击增益。）

战后收束（postBattleBeats）：

[旁白] 曹军自相践踏退走。次日刘备亲视营垒，叹曰："子龙一身都是胆也。"

8. Ch6 兴势山拒魏（id: xingshi_wangping）

位置与门控：Ch6 祁山大营之后（requiredTowns: ['qishan']，强制校验 dead_guan_yu / dead_zhang_fei 不可发言）。

敌军配置：曹爽 + 夏侯玄 + 司马昭偏师（高兵力压境，expMult = 0.45）。

在场校验：优先 inParty('wangping')（王平高光）；若王平未编入出阵队，以友军守将身份发言。

战前前序（prelude）：

[bgDim: 0.45] [sfx: war_drum] [spriteMove: caoshuang -> right_advance]

[旁白] 魏大将军曹爽率十余万众南犯汉中，诸将皆议退守汉、乐二城。

[王平] 汉中距涪千里，若放敌入关，便成大祸。今当据兴势险隘死守，绝其后路！

开场对白（on_battle_open，≤2 句）：

[曹爽] 蜀军不过数万，竟敢在山隘阻我大军？全线强攻！

[王平] 兴势山道狭窄，步卒结盾，放近再打！

战中转折（midBattleCue，第 3 回合或曹爽 HP ≤ 55%）：

[shake: light] [sfx: mountain_wind]

[夏侯玄] 山道转运艰难，牛马死伤过半，军粮难继，再战必危！

[王平] 魏军粮尽心乱——全军反击！

战后收束（postBattleBeats）：

[旁白] 魏军久攻不下，粮尽退走，沿途折损甚众。汉中重门由是复安。

9. Ch7 卤城之战（id: lucheng_beifa）

位置与门控：Ch7 陈仓孤城之后、木门道之前（requiredFlags: ['sub_chencang_done']，前置校验 !dead_zhuge_liang）。

敌军配置：司马懿 + 张郃 + 郭淮（正面对决主力，expMult = 0.45）。

战前前序（prelude）：

[bgDim: 0.4] [sfx: war_drum] [spriteMove: simayi -> right_enter]

[旁白] 四出祁山，卤城麦熟。司马懿受诸将所迫，终离营垒列阵迎战。

[司马懿] 诸将皆言畏蜀如虎，今日便与孔明正面一决雌雄。

[诸葛亮]（在场）仲达既出营垒，正合我意。依八阵法度，迎击魏军主力！（缺席回退：[大将] 魏军主力出营，稳阵迎敌！）

开场对白（on_battle_open，≤2 句）：

[张郃] 蜀军阵型严整，不可轻进！

[诸葛亮] 魏延、吴班分翼合击，破其前锋！

战中转折（midBattleCue，司马懿 HP ≤ 55%）：

[bgDim: 0.35] [sfx: blade_clash] [shake: medium]

[司马懿] 阵势被破……全军退入大营，闭垒不出！

[诸葛亮] 莫贪深追，速收卤城麦粮以济大军！

战后收束（postBattleBeats）：

[旁白] 此战斩获甲首三千，魏军复闭壁自守。然运道逢雨，北伐之难仍在粮草。

10. Ch7 剑阁守险（拆分）与 绵竹死战（id: jiange_defense & mianzhu_last_stand）

拆分说明：原 剑阁/绵竹 拆分为两场并立固定战，均强制校验 dead_zhuge_liang = true（严禁诸葛亮发言），战后衔接终局分流（EV_11 正史归降 vs EV_12 IF 长安）。

10A. 剑阁守险（id: jiange_defense｜原节点精修）

敌军配置：钟会主力。

开场对白（on_battle_open，≤2 句）：

[钟会] 姜伯约，十万大军已抵关下，这剑阁天险你守得住几日？

[姜维]（在场）只要剑阁旗号未倒，尔等便休想越雷池一步！（缺席回退：[大将] 死守剑阁，绝不退让！）

战后衔接：[旁白] 钟会受阻关外，粮道渐竭；然急报忽至，邓艾已偷渡阴平，直逼绵竹。

10B. 绵竹死战（id: mianzhu_last_stand｜新增核心悲壮战）

敌军配置：邓艾 + 邓忠 + 师纂（expMult = 0.45）。

战前前序（prelude）：

[bgDim: 0.55] [sfx: war_drum] [spriteMove: dengai -> right_advance]

[旁白] 阴平绝径已被魏军凿通，江油失守。绵竹城外，诸葛瞻斩杀邓艾诱降使者，列阵迎敌。

[诸葛瞻] 吾父子荷国重恩，今日唯有死战，以报先帝与先父！

[邓艾] 孤军深入，退无归路——全军死战，破绵竹者赏！

开场对白（on_battle_open，≤2 句）：

[诸葛瞻] 宁死疆场，绝不屈膝！

[邓艾] 列阵强攻，一举定蜀！

战中转折（midBattleCue，邓艾 HP ≤ 50% 或第 3 回合）：

[bgDim: 0.45] [sfx: blade_clash] [shake: heavy]

[诸葛尚] 父子受国厚恩，未能早除奸佞以致倾败，今日唯以死谢国！

[邓艾] 顽抗至此……邓忠、师纂，合围中军！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_epitaph]

[旁白] 绵竹血战既终，残阳映照蜀道。成都与关中之命数，已悬于最后抉择。

（随后按既有 IF 四字段判据严格互斥路由至 EV_11 正史归降 或 EV_12 IF 长安复局。）

第三部分：3 场裁剪战清理清单与 GPT 接线规范

已裁剪的 3 场子战（移除对应地图点、指引与过场触发）：

Ch4 汉津接应战（hanjin_escort）

Ch4 乌林前寨（wulin_camp）

Ch8 宛城防线（wancheng_line）

旧档兼容要求：在 TSG.Save.normalize() 中无害忽略旧档中上述 3 个已完成标志位，确保旧档读档与主线指引零断档。

GPT 工程接线字段映射：

将上述 10 场（含 jiange_defense）的 prelude、openingCue（on_battle_open）、waveCues / midBattleCue、postBattleBeats 写入 src/data/sub_bosses_32.js（导出 TSG.SUB_BOSSES 共 36 场）与 src/data/major_events_directing.js；

所有发言人必须经过 TSG.sanitizeDialogLines() 与 dead_* / inParty 双校验；

跑通 tools/audit_cutscenes.js（broken=0）、tools/scan_text_audit.js（P0=0）与 verify_028（或扩展 verify_027）。
