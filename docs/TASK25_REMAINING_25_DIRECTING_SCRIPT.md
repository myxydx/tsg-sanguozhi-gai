# 《吞食天地：三国志改》— TASK-25 全量剩余 25 场固定战舞台演出剧本（含麦城与夷陵）

文档版本：v1.0（2026-12-28）

适用任务：[TASK-25] 补齐全部剩余 25 场固定子战的完整舞台演出（与 TASK-21 18 场主城大事件、TASK-24 11 个演出节点合拢，实现全 54 场固定战 100% 舞台演出覆盖）

适用模块：src/data/sub_bosses_32.js（TSG.SUB_BOSSES）、src/data/major_events_directing.js、src/engine/battle.js、src/engine/cutscene_player.js、src/engine/director_lab.js

编纂与工程红线（MUST OBEY）：

零 P0、零新增 P1：严守《三国志》与裴注克制基调，不使用"黄巾贼/妖人/蛮王/夷帅/火攻/僭号"等触发审计的词项，不混入后世史家评语，八卦阵限诸葛亮专属。

台词节流：单屏 ≤45 字、分句 ≤20 字；on_battle_open 严格 ≤2 句；midBattleCue 1–2 拍；隐藏「剧情事件」角标；既有挽歌（关氏三段、张飞、赵云、诸葛亮）保持定稿不改写。

原子指令复用（零新增 AI 生图）：严格复用 bgDim、shake、spriteMove、sfx、bgmShift、midBattleCue 六项指令；跳过键释放后才解锁指令，禁止代选首击。

在场与已故门控：全 25 场均强制经过 TSG.sanitizeDialogLines()、inParty 与 dead_* 双校验。

第一部分：第 3 章（官渡、五关与新野｜4 场）

1. 白马渡口（id: baima_ferry）

敌军配置：颜良 + 河北重骑｜在场校验：优先 inParty('guanyu')

战前前序（prelude）：

[bgDim: 0.4] [sfx: horse_neigh] [spriteMove: yanliang -> right_advance]

[旁白] 白马津外旌旗蔽日，河北重骑连破曹军前锋，阵前无人敢应。

[颜良] 曹营诸将，竟无一人敢出阵接某三合？

开场对白（on_battle_open，≤2 句）：

[关羽]（在场）观尔标首，如插标卖首耳——看刀！（缺席回退：[大将] 河北重骑势急，稳住前阵迎击！）

[颜良] 来将何人，竟敢单骑冲阵！

战中转折（midBattleCue，颜良 HP ≤ 50%）：

[shake: heavy] [sfx: blade_clash] [spriteMove: yanliang -> knockback]

[颜良] 阵势被冲散了……护卫中军，不可后退！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 白马之围既解，颜良阵亡。然黄河对岸，袁军主力正沿延津南压。

2. 延津南岸（id: yanjin_south）

敌军配置：文丑 + 河北弓骑｜在场校验：常规在场校验

战前前序（prelude）：

[bgDim: 0.35] [sfx: war_drum] [spriteMove: wenchou -> right_charge]

[旁白] 延津南岸辎重散落，河北骑兵见利争抢，阵型渐乱。

[文丑] 颜良既殁，今日必踏平延津南岸以雪前耻！

开场对白（on_battle_open，≤2 句）：

[文丑] 弓骑齐射，莫放一人渡河！

[大将] 敌骑贪重阵乱，借高坡列盾反击！

战中转折（midBattleCue，第 3 回合或文丑 HP ≤ 50%）：

[shake: medium] [sfx: horse_neigh]

[文丑] 辎重是饵？全军速收阵脚，防其两翼包抄！

战后收束（postBattleBeats）：

[旁白] 延津一战再折河北名将，袁军士气受挫，官渡决战已近在咫尺。

3. 博望坡（id: bowang_slope）

敌军配置：夏侯惇 + 李典｜地形：山林狭道｜在场校验：优先 inParty('zhugeliang') / inParty('zhaoyun')

战前前序（prelude）：

[bgDim: 0.45] [sfx: mountain_wind] [spriteMove: xiahoudun -> right_advance]

[旁白] 博望山道狭窄，两侧枯草丛生。曹军先锋长驱直入。

[李典] 狭道草深，前军不可轻进，恐有伏兵。

[夏侯惇] 刘备势孤，正该一鼓作气踏平新野！

开场对白（on_battle_open，≤2 句）：

[夏侯惇] 装神弄鬼！冲过这道山坡便是平川！

[赵云]（在场）伏兵已成合围，请将军留步！（缺席回退：[大将] 狭道已封，截击曹军先锋！）

战中转折（midBattleCue，夏侯惇 HP ≤ 55% 或第 2 回合）：

[bgDim: 0.5] [sfx: fire_whoosh] [shake: medium] [spriteMove: enemy_all -> knockback]

[旁白] 坡顶烈焰骤起，烟尘封死狭道，曹军前队自相拥挤。

[李典] 果然中伏！后军急开退路，接应元让撤离！

战后收束（postBattleBeats）：

[旁白] 博望一胜稍解新野燃眉之急，然曹军大部仍在许都整备南下。

4. 新野前哨（id: xinye_outpost）

敌军配置：吕旷 + 吕翔｜在场校验：常规在场校验

战前前序（prelude）：

[bgDim: 0.35] [sfx: war_drum] [spriteMove: lvkuang -> right_enter]

[旁白] 曹仁遣河北降将吕旷、吕翔为先锋，抵近新野外围试探虚实。

[吕旷] 曹将军命我兄弟先探虚实，破此哨寨，头功便归我等！

开场对白（on_battle_open，≤2 句）：

[吕翔] 新野兵微，随我冲垮前营！

[大将] 先锋轻进，稳守迎击，挫其锐气！

战中转折（midBattleCue，任一主将 HP ≤ 50%）：

[shake: light] [sfx: blade_clash]

[吕旷] 不可恋战，速发信号请曹仁主力接应！

战后收束（postBattleBeats）：

[旁白] 前哨既破，曹仁中军已逼近新野城下，硬仗就在眼前。

第二部分：第 4 章（长坂、江夏与赤壁｜3 场）

5. 当阳长坂（id: changban_rearguard）

敌军配置：曹纯（虎豹骑）+ 曹休偏师｜联动：civilians_saved｜在场校验：优先 inParty('zhangfei')、inParty('zhaoyun')

战前前序（prelude）：

[bgDim: 0.5] [sfx: horse_neigh] [spriteMove: caochun -> right_charge]

[旁白] 虎豹骑一日一夜急行三百里，当阳长坂尘烟蔽空，随行百姓踉跄南行。

[曹纯] 追上了！虎豹骑全速突击，截断刘备后队！

开场对白（on_battle_open，≤2 句）：

[张飞]（在场）百姓还在渡桥！谁敢过此一步，先问俺手中长矛！（缺席回退：[大将] 死守桥头，护住随行百姓！）

[曹纯] 区区断后残部，也想挡我五千虎豹骑？

战中转折（midBattleCue，第 2 回合或曹纯 HP ≤ 55%）：

[bgDim: 0.4] [sfx: war_drum] [shake: heavy] [spriteMove: zhaoyun -> center_advance]

[赵云]（在场）幼主与甘夫人已脱险，我军稳住桥头，切勿散阵！（缺席回退：[大将] 桥南百姓已散入林中，坚持住！）

[曹休] 桥后尘土飞扬，恐有重伏，不可冒进！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 断桥阻骑，余众辗转南奔夏口。汉水南岸，江夏已在望中。

6. 樊口水哨（id: fankou_navy）

敌军配置：张允 + 荆州水军｜地形：水战

战前前序（prelude）：

[bgDim: 0.4] [sfx: water_flow] [spriteMove: zhangyun -> right_enter]

[旁白] 江雾弥漫，荆州水军沿樊口列舰封江，楼船高耸。

[张允] 江面宽阔，北军虽众，终究要靠我荆州水师定鼎！

开场对白（on_battle_open，≤2 句）：

[张允] 艨艟合围，莫令一艘轻舟冲过樊口！

[大将] 水战借风势而行，以轻舟切其侧翼！

战中转折（midBattleCue，张允 HP ≤ 50%）：

[shake: medium] [sfx: water_flow]

[张允] 船队首尾难顾……快收拢斗舰，守住主航道！

战后收束（postBattleBeats）：

[旁白] 樊口水哨告破，大江航道已开，赤壁水寨近在咫尺。

7. 华容追击道（id: huarong_pursuit）

敌军配置：乐进 + 曹仁断后骑｜位置：赤壁战后、入荆南前

战前前序（prelude）：

[bgDim: 0.5] [sfx: rain_heavy] [spriteMove: yuejin -> right_hold]

[旁白] 赤壁烟焰未息，华容泥道泥泞难行。曹军败卒负草填泥，乐进率精骑断后。

[乐进] 丞相尚未出谷，我等便死战于此，寸步不退！

开场对白（on_battle_open，≤2 句）：

[大将] 曹军败势已成，截住断后骑兵！

[乐进] 纵是残师，也要让尔等崩掉门牙！

战中转折（midBattleCue，乐进 HP ≤ 50%）：

[shake: light] [sfx: horse_neigh]

[乐进] 后队已过泥淖，交替掩护北撤！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 曹操脱身北还，荆襄大势已变。南收江南四郡，正当其时。

第三部分：第 5 章（荆南四郡、入蜀与麦城｜6 场）

8. 零陵道（id: lingling_road）

敌军配置：刘度 + 零陵郡兵

战前前序（prelude）：

[bgDim: 0.35] [sfx: war_drum] [spriteMove: liudu -> right_hold]

[旁白] 荆南四郡初闻赤壁胜讯，零陵太守刘度犹据隘口观望。

[刘度] 荆州易主未定，我零陵郡兵岂能不战而降？

开场对白（on_battle_open，≤2 句）：

[大将] 大势已明，开城安民方为上策！

[刘度] 先过我郡兵防线再谈归附！

战中转折（midBattleCue，刘度 HP ≤ 50%）：

[shake: light]

[刘度] 郡中粮草难支久战……稳住后阵！

战后收束（postBattleBeats）：

[旁白] 零陵归附，百姓照常耕作，南路军资始有依托。

9. 桂阳/武陵道（id: guiyang_wuling_road）

敌军配置：赵范 + 金旋

战前前序（prelude）：

[bgDim: 0.35] [sfx: war_drum] [spriteMove: jinxuan -> right_enter]

[旁白] 武陵金旋与桂阳赵范合兵山道，意图互为犄角。

[金旋] 刘玄德兵力有限，两郡合守，未必不能拒之于外！

开场对白（on_battle_open，≤2 句）：

[赵范] 莫逞血气，先看对方兵势如何。

[大将] 两郡离心，先破前锋，其阵自解！

战中转折（midBattleCue，任一主将 HP ≤ 50%）：

[shake: light]

[金旋] 桂阳军为何后退？莫要自乱阵脚！

战后收束（postBattleBeats）：

[旁白] 武陵、桂阳相继平定，荆南仅余长沙一郡。

10. 长沙城下（id: changsha_outer）

敌军配置：韩玄 + 黄忠 / 魏延｜战后衔接：黄忠、魏延归附

战前前序（prelude）：

[bgDim: 0.4] [sfx: war_drum] [spriteMove: huangzhong -> right_advance]

[旁白] 长沙城外箭楼林立，中郎将黄忠白须挽弓，立于阵前。

[韩玄] 城外便是刘备兵马，黄忠、魏延，还不迎敌！

开场对白（on_battle_open，≤2 句）：

[黄忠] 老夫食荆州禄，今日奉命出战，请赐教！

[关羽]（在场）老将军箭法沉稳，某正欲领教！（缺席回退：[大将] 阵前老将弓马娴熟，切勿轻敌！）

战中转折（midBattleCue，黄忠 HP ≤ 50%）：

[bgDim: 0.35] [sfx: blade_clash] [shake: medium]

[魏延] 韩玄刻薄寡恩，城中百姓早已怨声载道，何苦为他死战！

[黄忠] 军令在身，终需有个交代……

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 长沙开城，黄忠、魏延归附，荆南四郡至此全定。

11. 涪水关（id: fushui_pass）

敌军配置：杨怀 + 高沛｜位置：入蜀首关

战前前序（prelude）：

[bgDim: 0.45] [sfx: mountain_wind] [spriteMove: yanghuai -> right_hold]

[旁白] 益州门户涪水关地势险峻，守将杨怀、高沛早已严阵以待。

[杨怀] 客军久驻葭萌，今既反戈，休想越过涪水半步！

开场对白（on_battle_open，≤2 句）：

[高沛] 依托关墙箭石，耗死来军！

[庞统]（在场）速取涪水关，成都方无回旋之机！（缺席回退：[大将] 抢占关口，不可在险隘久耗！）

战中转折（midBattleCue，杨怀 HP ≤ 50%）：

[shake: medium] [sfx: war_drum]

[杨怀] 关门吃紧！快向雒城求援！

战后收束（postBattleBeats）：

[旁白] 涪水关既下，入蜀北门洞开，前锋直指雒城。

12. 雒城外围（id: luocheng_outer）

敌军配置：张任 + 刘璝｜衔接：庞统落凤坡挽歌（dead_pang_tong）

战前前序（prelude）：

[bgDim: 0.5] [sfx: mountain_wind] [spriteMove: zhangren -> right_enter]

[旁白] 雒城扼守成都咽喉，益州名将张任率强弩伏于山道两侧。

[张任] 益州虽弱，亦有死节之士。今日便叫尔等折戟雒城！

开场对白（on_battle_open，≤2 句）：

[庞统]（在场）此城一破，益州大局便定——进兵！（缺席回退：[大将] 山道强弩密集，结盾缓进！）

[张任] 弓弩手准备——放箭！

战中转折（midBattleCue，张任 HP ≤ 50%）：

[bgDim: 0.45] [sfx: blade_clash] [shake: heavy]

[张任] 蜀中老臣宁死不屈，绝不负刘季玉所托！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_epitaph]

[旁白] 雒城苦战经年终克，然流矢无情，军师庞统陨于阵前。益州之路，代价沉重。

13. 麦城突围战（id: maicheng_breakout｜核心剧情 Boss）

敌军配置：吕蒙 + 潘璋 + 朱然｜门控：襄樊水淹七军之后｜结算红线：无论胜/退均仅结算一次，写入 dead_guan_yu = true，无缝直连关氏三段式挽歌（bgm_epitaph 不断曲、禁叠胜利音）

战前前序（prelude）：

[bgDim: 0.65] [bgmShift: fade_out_600ms -> bgm_boss] [sfx: mountain_wind] [spriteMove: lumeng -> right_enter]

[旁白] 建安二十四年冬，白衣渡江袭取江陵，士卒家眷尽落吴手，军心瓦解。麦城孤悬，外无救兵。

[吕蒙] 关将军威震华夏，然大势已去，江陵家眷皆安，何不早作决断？

[关羽]（在场）某与兄长起于微末，义在终始，岂能向背盟之人屈膝！（缺席回退：[关平] 麦城粮尽，唯有向西突围！）

开场对白（on_battle_open，≤2 句）：

[潘璋] 临沮小道已设重围，今日必留关羽于此！

[关羽]（在场）平儿随我杀出重围，往益州去！（缺席回退：[大将] 杀开血路，不可被合围！）

战中转折（midBattleCue，第 3 回合或任意敌将 HP ≤ 55%）：

[bgDim: 0.6] [sfx: war_drum] [shake: heavy] [spriteMove: zhuran -> right_advance]

[朱然] 东吴三路合围已成，断其西行去路！

[关羽]（在场）马疲卒少，犹当死战——决不苟活！

战后收束（postBattleBeats）：

[bgDim: 0.8] [bgmShift: fade_out_600ms -> bgm_epitaph]

[旁白] 临沮寒风骤紧，残旗折断于荒道。荆州十载经营，一夕倾覆。

（随后静默接续既有「关氏三段式挽歌」，置 dead_guan_yu = true，严禁播放胜利音效。）

第四部分：第 6 章（汉中、伐吴夷陵与初出祁山｜6 场）

14. 宕渠隘口（id: dangqu_pass）

敌军配置：张郃 + 魏军轻步｜在场校验：优先 inParty('zhangfei')（且 !dead_zhang_fei）

战前前序（prelude）：

[bgDim: 0.4] [sfx: mountain_wind] [spriteMove: zhanghe -> right_enter]

[旁白] 张郃率军南下巴西，与蜀军相持于宕渠山道五十余日，步步紧逼。

[张郃] 蜀道虽险，某已察明地形。待其粮尽，巴西自下。

开场对白（on_battle_open，≤2 句）：

[张飞]（在场）相持五十天也够了！俺从山间小道绕过来了，看矛！（缺席回退：[大将] 绕道奇袭张郃中军，截断其首尾！）

[张郃] 山道狭窄，首尾不能相救——稳住中军！

战中转折（midBattleCue，张郃 HP ≤ 50%）：

[shake: medium] [sfx: blade_clash]

[张郃] 骑兵施展不开……弃马走小道退回南郑！

战后收束（postBattleBeats）：

[旁白] 宕渠大捷稳固巴蜀东门，北取汉中之势已成。

15. 定军山（id: dingjunshan）

敌军配置：夏侯渊 + 郭淮｜在场校验：优先 inParty('huangzhong')、inParty('fazheng')

战前前序（prelude）：

[bgDim: 0.45] [sfx: war_drum] [spriteMove: xiahouyuan -> right_advance]

[旁白] 建安二十四年春，夏侯渊亲率轻兵于定军山南修补鹿角。法正登高望之，举旗示意战机已至。

[法正]（在场）敌帅轻出修垒，居高击之，一战可定汉中！（缺席回退：[大将] 夏侯渊阵脚未稳，居高突袭！）

开场对白（on_battle_open，≤2 句）：

[黄忠]（在场）鼓声震天！随老夫冲下山坡，直取夏侯渊！（缺席回退：[大将] 乘势下压，直击敌军主帅！）

[夏侯渊] 蜀军居高扑来——迎敌，不可退后一步！

战中转折（midBattleCue，夏侯渊 HP ≤ 50%）：

[bgDim: 0.4] [sfx: blade_clash] [shake: heavy] [spriteMove: xiahouyuan -> knockback]

[郭淮] 征西将军危矣！各营速向山麓收拢！

[黄忠]（在场）今日定军山，便是汉中定鼎之时！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_world]

[旁白] 夏侯渊阵亡，曹军西线震动，郭淮收拢残部推举张郃稳阵。汉中决战已入终章。

16. 伐吴·巫峡/秭归前哨（id: wuxia_zigui）

敌军配置：孙桓 + 李异｜硬门控：强制校验 dead_guan_yu = true 且 dead_zhang_fei = true（严禁关羽、张飞发言）

战前前序（prelude）：

[bgDim: 0.45] [sfx: water_flow] [spriteMove: sunhuan -> right_hold]

[旁白] 章武元年，汉军沿江东下，巫峡水急滩险。吴将孙桓依峡口筑垒阻截。

[孙桓] 蜀军顺流势急，然峡道逼仄，死守此口便可拖住其先锋！

开场对白（on_battle_open，≤2 句）：

[刘备]（在场）云长、益德之恨未消，此行誓破东吴前阵！（缺席回退：[大将] 峡口已近，强攻吴军水陆前哨！）

[孙桓] 休想轻易出峡——弓弩齐发！

战中转折（midBattleCue，孙桓 HP ≤ 50%）：

[shake: light] [sfx: war_drum]

[孙桓] 峡口难支，速退夷道固守，静候陆大都督军令！

战后收束（postBattleBeats）：

[旁白] 巫峡、秭归相继告破，汉军顺江东进，连营直抵猇亭。

17. 伐吴·猇亭前哨（id: xiaoting_outpost）

敌军配置：徐盛 + 潘璋｜硬门控：强制校验 dead_guan_yu = true 且 dead_zhang_fei = true

战前前序（prelude）：

[bgDim: 0.45] [sfx: mountain_wind] [spriteMove: xusheng -> right_enter]

[旁白] 暑夏将至，汉军深入夷陵数百里，军资转运日渐吃紧。吴军坚壁不出，唯于猇亭设伏牵制。

[徐盛] 陆都督令我等只守不追，消耗蜀军锐气！

开场对白（on_battle_open，≤2 句）：

[潘璋] 汉军连营绵延山林，先截其前哨粮道！

[大将] 吴军拒不决战，破其营垒，逼陆逊出阵！

战中转折（midBattleCue，任一敌将 HP ≤ 50%）：

[shake: medium] [sfx: blade_clash]

[徐盛] 蜀军已入林木避暑，退回大营，时机快到了！

战后收束（postBattleBeats）：

[旁白] 猇亭前哨虽克，然盛夏酷热，汉军移营密林避暑，危机已伏于林间。

18. 夷陵之战（id: yiling｜核心剧情 Boss）

敌军配置：陆逊 + 朱然 + 韩当｜硬门控：强制校验 dead_guan_yu = true 且 dead_zhang_fei = true｜结算红线：阶段守险/撤退型 Boss 战，无论胜/退均仅结算一次，写入 yiling_settled = true，直连 A2_E10_YILING_BAIDI_ENTRUST（白帝托孤），战后 600ms 留白切 bgm_epitaph 且禁叠胜利音

战前前序（prelude）：

[bgDim: 0.6] [bgmShift: fade_out_600ms -> bgm_boss] [sfx: mountain_wind] [spriteMove: luxun -> right_enter]

[旁白] 章武二年闰六月，酷暑干风。汉军连营七百里皆倚林木，相持半年，士卒疲惫。

[陆逊] 持重半载，等的就是今日风起。诸将各持茅草，直冲汉军连营！

[刘备]（在场）陆逊果然出兵了——各营相互照应，稳住防线！（缺席回退：[大将] 吴军全线反攻，护住中军大营！）

开场对白（on_battle_open，≤2 句）：

[陆逊] 四十余营首尾难顾，今夜便定江东百年安宁！

[傅肜]（或 [大将]）吴军势猛，死守营门，护陛下西撤！

战中转折（midBattleCue，第 3 回合或陆逊 HP ≤ 55% 触发“暑夏连营烈焰”）：

[bgDim: 0.55] [sfx: fire_whoosh] [shake: heavy] [spriteMove: ally_all -> knockback]

[旁白] 东南风骤起，四十余座林间营盘同时燃起烈焰，烟尘遮蔽江岸，各营联络尽断！

[朱然] 截断上游退路，合围马鞍山！

[刘备]（在场）朕为陆逊所折辱，岂非天耶……弃舟步行，退守白帝城！

战后收束（postBattleBeats）：

[bgDim: 0.75] [bgmShift: fade_out_600ms -> bgm_epitaph]

[旁白] 傅肜断后力战殉国，汉军精锐折损殆尽，退保永安白帝城。荆益十年积蓄，一朝散尽。

（随后静默直连白帝托孤事件，严禁播放胜利音效。）

19. 街亭隘口（id: jieting_pass）

敌军配置：张郃 + 费曜｜硬门控：校验 dead_guan_yu / dead_zhang_fei；联动朝局与护民抉择

在场校验：优先 inParty('wangping')、inParty('masu')

战前前序（prelude）：

[bgDim: 0.45] [sfx: mountain_wind] [spriteMove: zhanghe -> right_advance]

[旁白] 建兴六年首出祁山，南安、天水、安定三郡响应。张郃星夜驰援街亭，直扑蜀军前锋。

[王平]（在场）舍水上山乃兵家大忌！若汲道被断，全军立溃！（缺席回退：[大将] 山上无水，须抢占当道水源！）

[张郃] 蜀军竟弃道登山？传令围山绝水，不战自破！

开场对白（on_battle_open，≤2 句）：

[张郃] 断其水道，全军压上！

[王平]（在场）千人鸣鼓自持，稳住阵脚，绝不可溃！（缺席回退：[大将] 死守山脚汲道，杀出一条生路！）

战中转折（midBattleCue，第 3 回合或张郃 HP ≤ 55%）：

[shake: medium] [sfx: war_drum]

[费曜] 蜀军偏师擂鼓不动，恐有后援，莫要轻逼！

（机制结算：水源受阻导致我方单次回复效率略降，考验稳阵收束。）

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_chronicle]

[旁白] 街亭既失，前军进退失据。诸葛亮挥泪依法斩马谡，引咎自贬三等，拔擢王平。

第五部分：第 7 章（陈仓、五丈原与终局分水岭｜3 场）

20. 陈仓孤城（id: chencang_siege）

敌军配置：郝昭 + 魏守城弩兵｜硬门控：前置校验 !dead_zhuge_liang

战前前序（prelude）：

[bgDim: 0.45] [sfx: war_drum] [spriteMove: haozhao -> right_hold]

[旁白] 建兴六年冬，汉军出散关围陈仓。魏将郝昭城中守兵仅千余人，却早已筑好重墙暗壕。

[郝昭] 魏家法度卿所知也，我受国恩，门户亦重，唯有死守而已！

开场对白（on_battle_open，≤2 句）：

[诸葛亮]（在场）陈仓城小而坚，郝昭善守，须防其反制器械。（缺席回退：[大将] 城头箭石密集，稳步强攻！）

[郝昭] 火箭焚梯，石磨砸车——放箭！

战中转折（midBattleCue，郝昭 HP ≤ 50% 或第 3 回合）：

[bgDim: 0.35] [sfx: blade_clash] [shake: medium]

[郝昭] 纵使城垣崩缺，重墙犹在，休想二十日内踏入半步！

战后收束（postBattleBeats）：

[旁白] 昼夜相攻二十余日，陈仓壁垒终被撼动，然关中援军已近，运粮日艰。

21. 木门道（id: mumen_ambush）

敌军配置：张郃 + 司马懿前军｜硬门控：卤城之战后，前置校验 !dead_zhuge_liang

战前前序（prelude）：

[bgDim: 0.5] [sfx: mountain_wind] [spriteMove: zhanghe -> right_charge]

[旁白] 建兴九年夏，蜀军粮尽退兵。张郃曾谏“归军勿追”，司马懿不听，强令急追至木门峡道。

[张郃] 两侧山崖幽深，恐有伏弩……军令难违，各部戒备！

开场对白（on_battle_open，≤2 句）：

[诸葛亮]（在场）仲达强遣张郃追击，正入我伏弩射程——放箭！（缺席回退：[大将] 魏军已入木门伏击圈，齐射！）

[张郃] 果然中伏！结盾冲出峡谷！

战中转折（midBattleCue，张郃 HP ≤ 50%）：

[bgDim: 0.45] [sfx: blade_clash] [shake: heavy] [spriteMove: zhanghe -> knockback]

[张郃] 膝中飞矢……一世巧变，竟折于此道！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_chronicle]

[旁白] 魏名将张郃阵亡木门道，曹魏西线震惧。然汉军粮尽之困，犹待五丈原终局一决。

22. 洮西/段谷（id: taoxi_dangu）

敌军配置：王经 / 邓艾｜硬门控：强制校验 dead_zhuge_liang = true（严禁诸葛亮发言）

在场校验：优先 inParty('jiangwei')、inParty('zhangyi')

战前前序（prelude）：

[bgDim: 0.45] [sfx: mountain_wind] [spriteMove: dengai -> right_enter]

[旁白] 延熙末年，姜维率军屡出陇右。洮西大捷之后，邓艾星夜布防段谷，截击蜀军粮道。

[张翼]（在场）洮西既胜，可以止矣；连年劳师，百姓疲惫，不宜再进！（缺席回退：[大将] 陇右山道险峻，须防邓艾奇兵！）

[姜维]（在场）丞相遗志未竟，若今日退缩，后世更无出秦川之机！

开场对白（on_battle_open，≤2 句）：

[邓艾] 姜伯约孤军失期，段谷伏兵已成，破阵就在今日！

[姜维]（在场）邓士载果非常人——全军突围，莫乱阵脚！（缺席回退：[大将] 敌军包抄甚急，奋力迎击！）

战中转折（midBattleCue，邓艾 HP ≤ 50% 或第 3 回合）：

[shake: heavy] [sfx: war_drum]

[邓艾] 蜀军虽疲犹悍，合围两翼，压垮其士气！

战后收束（postBattleBeats）：

[旁白] 陇右拉锯多年，蜀中民力已至极限。剑阁与阴平的风声，已在北方渐起。

第六部分：第 8 章（东进中原·许昌挑战线｜1 场）

23. 潼关东口（id: tongguan_east）

敌军配置：陈泰 + 徐质｜定位：后期挑战 / IF 东进前哨（强制校验 dead_*）

战前前序（prelude）：

[bgDim: 0.4] [sfx: war_drum] [spriteMove: chentai -> right_hold]

[旁白] 关中东出，潼关峭壁千仞。陈泰依托关城与骑兵反击阵线，扼守中原西大门。

[陈泰] 蜀军竟能东出关中？守住潼关东口，洛阳许昌方无后患！

开场对白（on_battle_open，≤2 句）：

[徐质] 重骑突阵，先挫来军锐气！

[大将] 关口地狭，稳守反击，破开东进中原之门！

战中转折（midBattleCue，陈泰 HP ≤ 50%）：

[shake: medium] [sfx: horse_neigh]

[陈泰] 关隘难守，步骑交替后撤，回防许昌！

战后收束（postBattleBeats）：

[旁白] 潼关东口已开，中原平川一望无际，许昌大营近在眼前。

第七部分：第 9 章（江南决战·建业挑战线｜2 场）

24. 西陵峡口（id: xiling_gorge）

敌军配置：步协 + 陆抗前军｜地形：水战关隘｜定位：终极挑战前哨（强制校验 dead_*）

战前前序（prelude）：

[bgDim: 0.45] [sfx: water_flow] [spriteMove: lukang -> right_enter]

[旁白] 三峡东口，江流湍急。东吴上游重镇西陵铁锁横江，步协与陆抗前军水陆联防。

[步协] 西陵乃江东上游门户，绝不容敌舰顺流东下！

开场对白（on_battle_open，≤2 句）：

[大将] 铁锁横江，水陆并进，先破西陵岸防！

[步协] 战船列阵，死守峡口！

战中转折（midBattleCue，步协 HP ≤ 50%）：

[shake: medium] [sfx: water_flow]

[陆抗]（传令）前阵已耗尽来军锐气，有序收拢，退守下游防线。

战后收束（postBattleBeats）：

[旁白] 西陵峡口既破，长江中下游水道洞开，石头城遥遥在望。

25. 石头城外郭（id: shitoucheng_outer）

敌军配置：丁奉 + 朱然｜定位：建业终极战前最后壁垒（强制校验 dead_*）

战前前序（prelude）：

[bgDim: 0.5] [sfx: war_drum] [spriteMove: dingfeng -> right_advance]

[旁白] 建业石头城依山临江，四朝老将丁奉与江陵守将朱然联手镇守外郭。

[丁奉] 老夫历仕四朝，雪中短兵犹敢破魏，今日岂畏强敌！

[朱然] 昔守江陵六月未失寸土，石头城外郭，便请来试！

开场对白（on_battle_open，≤2 句）：

[丁奉] 卸甲持短兵，随老夫冲阵！

[大将] 东吴双宿将守关，严整阵型，全力破城！

战中转折（midBattleCue，丁奉或朱然 HP ≤ 50%）：

[bgDim: 0.4] [sfx: blade_clash] [shake: heavy]

[朱然] 稳住城郭防线，绝不让行宫受惊！

战后收束（postBattleBeats）：

[bgmShift: fade_out_600ms -> bgm_chronicle]

[旁白] 石头城外郭终破。百年乱世的最后一战，已在建业归晋行宫前展开。

附录：全 54 场 100% 演出覆盖核对清单（交 GPT 接线）

覆盖闭合公式：18 既存主城大事件（TASK-21） + 11 精修/新增/拆分节点（TASK-24） + 25 本卷剩余子战（TASK-25） = 54 场固定战 100% 舞台演出覆盖。

代码映射：

将本卷 25 场的 prelude、openingCue（on_battle_open）、midBattleCue、postBattleBeats 合入 src/data/sub_bosses_32.js（TSG.SUB_BOSSES 共 36 场）与 src/data/major_events_directing.js；

同步镜像落盘至 docs/TASK25_REMAINING_25_DIRECTING_SCRIPT.md；

重点验证 maicheng_breakout（dead_guan_yu = true + 关氏三段挽歌）与 yiling（yiling_settled = true + 600ms 留白切 bgm_epitaph 直连白帝托孤），禁叠胜利音效；

确保 scan_text_audit.js P0 = 0 且不新增 P1 词项，audit_cutscenes.js broken = 0，既有 sim_balance.js（54 行 CSV）逐字节零回归。
