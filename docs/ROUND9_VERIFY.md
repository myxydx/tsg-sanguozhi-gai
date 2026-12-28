# 第九轮 50 项核查与复测

依据 [第九轮建议](ROUND9_QA_50.md) 和 [改版规格第 2 节](UI_ART_OVERHAUL_30.md)。基线取本轮动手前的工作区，含先前未提交的改动。**改前已完成 21 项，部分 10 项，未做 19 项。改后 50 项均已落实到代码。** 表内“完成”指实现状态，主观听感、全设备画面验收范围另列于末尾。

保留原存档格式、剧情分支、数值公式、五人成阵门槛与既有测试断言。阵容调整沿用原部曲兵力预算，未另行加强文丑或修改难度系数。补齐的 13 位将录人物仅作守军，不新增招降入口。具名将原有招降规则继续生效，所有战场临时兵种、阵营、兵额都在创建敌军时设置。将录中的原始阵营不随单场势力改变。

## 逐项核查

原过滤函数位于 `src/scenes/world.js`，本轮移至 `src/data/maps.js` 供模拟器与正式流程共用。下表列出改后入口。驻军项共同使用 `src/data/generals.js` 的 `TSG.createGeneral`、`TSG.getTroopType` 和 `src/engine/sprites.js` 的 `drawBattle`。

|编号|改前|改后|核查与落实情况|文件、函数或数据键|
|---|---|---|---|---|
|01|部分|已完成|洛阳已有凉州枪兵代吕布，缺具名替补。改用郭汜，移除敌方吕布台词，李傕只出现一次。|`src/data/maps.js` siegeRoster；`src/scenes/world.js` siegeDialog|
|02|已完成|已完成|原先已能用魏军劲弩替代郭淮。本次按 25 换曹真，姜维仍居首，交锋记录读取实战敌军。|`src/data/maps.js` siegeRoster；`src/engine/battle.js` start → Roster.markStatus、Journey.meet|
|03|已完成|已完成|原先已过滤邓艾、钟会。保留许昌替补与招降去重，建业另按 26 避免双铁骑。|`src/data/maps.js` siegeRoster；`src/engine/battle.js` handleVictory、recordDamage|
|04|部分|已完成|原有半血门槛和锁定，但虎牢只有四席。补足五席，军情注明受锁定者防御。四席对照不触发。|`src/data/maps.js` TOWNS.hulao；`src/engine/battle.js` stepTurn；`src/scenes/world.js` siegeNotes|
|05|已完成|已完成|军情检查孔明出阵和存活。第二回合再次检查，候补或首回合退场均无火攻。|`src/scenes/world.js` render；`src/engine/battle.js` checkBattleEvents.has|
|06|已完成|已完成|赤壁按实际损兵汇总、飘字及记功。五人各两兵合计损五兵。|`src/engine/battle.js` checkBattleEvents.strike、recordDamage|
|07|已完成|已完成|汜水、汉中、祁山、建业共用留一兵的实际扣减。1、2、5000 兵用例均不记击杀。|`src/engine/battle.js` checkBattleEvents.strike|
|08|已完成|已完成|虎牢、长安、建业仅显示实际补兵。满兵无绿字，缺三补三，护盾独立生效。|`src/engine/battle.js` checkBattleEvents.replenish|
|09|已完成|已完成|五丈原、祁山按策力余量截断。差一点报一点，满值不报。|`src/engine/battle.js` checkBattleEvents.recoverSP|
|10|已完成|已完成|五丈原事件已写“两回合护盾，减轻伤害”，保留原回合数与结算。|`src/engine/battle.js` checkBattleEvents 的 wuzhang_lamp 分支|
|11|已完成|已完成|姜维退场时改用“识破伏兵”，不点名，仍可回策。|`src/engine/battle.js` checkBattleEvents 的 qishan_jiangwei 分支|
|12|部分|已完成|已有白马斩颜良，缺分组对照。保留剧情杀，张郃率原河北骑，文丑和颜良原数值未动。|`src/engine/battle.js` checkBattleEvents；`src/data/maps.js` createSiegeEnemies；tests/round9_compare.js|
|13|部分|已完成|旧 Promise 成败和错误回调已有实例检查，补齐 oncanplay。Chrome 连续强制播放两次后高清仍在推进，无合成计时器。|`src/engine/audio.js` playBGM、_stopHdElement|
|14|部分|已完成|已有共享过滤但只覆盖五个身份。扩展至全部驻军，预览、正式开战、模拟和流程机器人共用解析逻辑。|`src/data/maps.js` siegeRoster、createSiegeEnemies；`src/scenes/world.js` render、handleKey|
|15|未做|已完成|吕布、高顺、张辽、并州骑、西凉骑。后三队旧兵额平分给四个副席。高顺将录覆盖第 2–3 章。|`src/data/maps.js` TOWNS.hulao、createSiegeEnemies；`src/data/generals.js` GENERAL_ROLE_MAP；`src/data/roster_catalog_200.js` gaoshun|
|16|未做|已完成|华雄、郭汜、两队西凉骑。保留四席与关羽事件，移除战败建议中错误的五人变阵说明。|`src/data/maps.js` TOWNS.sishui；`src/data/story.js` DEFEAT_ADVICE；`src/engine/battle.js` checkBattleEvents|
|17|未做|已完成|董卓、吕布或郭汜、李傕、贾诩、西凉骑。贾诩只走既有单体计策，不施治疗或群体落石。|`src/data/maps.js` TOWNS.luoyang、siegeRoster；`src/engine/battle.js` execEnemySkill|
|18|未做|已完成|张辽、陈宫、臧霸、徐州戍卒。张辽归队后陈宫领军，末席补并州骑，战前战后均过滤旧对白。|`src/data/maps.js` TOWNS.xuzhou、siegeRoster；`src/scenes/world.js` siegeDialog；`src/scenes/main.js` finishSiegeVictory|
|19|未做|已完成|官渡张郃临时属袁军，可战后招降。入队按常规模板生成，已招则汉中由郭淮领军，五丈原也不再敌对。|`src/data/maps.js` TOWNS.guandu、createSiegeEnemies、siegeRoster；`src/engine/battle.js` tryRecruit|
|20|未做|已完成|曹仁、李典、虎豹骑、魏军盾卒。保留骑兵与盾卒，李典用守将定位。|`src/data/maps.js` TOWNS.xinye；`src/data/generals.js` GENERAL_ROLE_MAP|
|21|未做|已完成|蔡瑁、文聘、劲弩、两队水师。同步改掉战败建议中的虎豹骑。|`src/data/maps.js` TOWNS.jiangxia；`src/data/story.js` DEFEAT_ADVICE|
|22|未做|已完成|夏侯渊、夏侯惇、于禁、两队水师。仅本战统一水军，预览和战斗脚下波纹一致。|`src/data/maps.js` TOWNS.chibi、siegeRoster、createSiegeEnemies；`src/engine/actor_anim.js` drawBattleActor|
|23|未做|已完成|黄忠、魏延、荆州兵、水师。魏延已归队则由荆州兵替补。原对白没有要求魏延敌对，成都访贤仍检查全队。|`src/data/maps.js` TOWNS.jingzhou、siegeRoster；`src/scenes/town.js` recruitHiddenGeneralNow|
|24|未做|已完成|张任、吴壹、黄权、蜀郡轻骑、益州强弩。吴壹与黄权沿用刘璋方 qun，黄权采用陈宫谋士模板。|`src/data/maps.js` TOWNS.chengdu；`src/data/generals.js` GENERALS、createGeneral|
|25|未做|已完成|汉中张郃、郭淮、曹洪、盾卒。祁山姜维、郭淮或曹真、王双、劲弩。消除两关重复虎豹骑。|`src/data/maps.js` TOWNS.hanzhong、TOWNS.qishan、siegeRoster|
|26|未做|已完成|建业保留司马炎、杜预。陆抗席改晋军铁骑，邓艾已归队时改用舟师和铁骑各一，末席晋军精锐。|`src/data/maps.js` TOWNS.jianye、siegeRoster；`src/data/story.js` DEFEAT_ADVICE|
|27|部分|已完成|已有赤兔、双翎与戟尖，普通敌马偏灰。改为棕色，保持比例与落脚点。|`src/engine/actor_anim.js` mount、warCrest、drawBattleActor|
|28|已完成|已完成|杜预已有陆逊底图、裁剪和独立冠服装饰，陆抗另用简雍底图。本轮建业已撤陆抗。|`src/engine/sprites.js` drawBattle；`src/engine/actor_anim.js` drawBattleActor|
|29|已完成|已完成|郭淮已有待机和攻击两组裁剪带，按左右镜像转换源坐标，另绘弓。|`src/engine/sprites.js` bowBodies.guohuai、drawBattle、drawBow|
|30|已完成|已完成|非水军按脚底衔接甲板，水军脚下保留浪纹。|`src/engine/battle.js` render 的 fleet；`src/engine/renderer.js` drawDeck|
|31|已完成|已完成|火攻触发前压暗远景并抑制粒子，触发后逐席播放火焰。|`src/engine/battle.js` render、checkBattleEvents；`src/engine/renderer.js` drawSpellFX|
|32|已完成|已完成|祁山使用 battle_mountain，山景上叠加暗色营垒。|`src/engine/assets.js` resolveBattleSceneRoute；`src/engine/renderer.js` drawBattleBackdrop、drawNightCamp|
|33|已完成|已完成|渡口用独立水寨标记，名牌与行军队列碰撞时向上、下或侧面避让。|`src/engine/renderer.js` drawTile；`src/scenes/world.js` render 的 overlaps|
|34|部分|已完成|原有浅滩和小块树冠，截图中边缘仍整齐。补赤壁渐变岸线和错位树冠，通行格与桥头不动。|`src/engine/renderer.js` drawTile 的 T、~ 分支|
|35|部分|已完成|已有协同短句、两条回应，缺三人动作。共用一次切入的计时器同步推进、出击，未增加时长。|`src/engine/battle.js` checkBattleEvents、render.getAnimTransform；`src/engine/renderer.js` drawCutInBanner|
|36|已完成|已完成|姓名、兵力和飘字已有局部暗底和描边，雨天加强底色。|`src/engine/battle.js` render.nameplate、badge、floatingTexts；`src/engine/renderer.js` battleText|
|37|已完成|已完成|等级、缺兵按状态着色加粗，史期及按键降级，标题适宽。|`src/scenes/world.js` render；`src/engine/renderer.js` drawFittedText|
|38|部分|已完成|已写当前策力最多可施次数，补明按最低消耗估算。|`src/scenes/world.js` render 的 heals、casts；`src/engine/battle.js` getSkillCost|
|39|已完成|已完成|顶部标当前模式，底部提示 Tab 切换目的模式。|`src/engine/battle.js` render、isManualMode|
|40|已完成|已完成|令牌与姓名共用高亮行，底板从横坐标 14 起，兵力条在下一行。|`src/engine/battle.js` render.nameplate|
|41|已完成|已完成|按队列高度居中，位置函数复用于动作、光标、飘字和点击。祁山四席首末纵坐标和为 536。|`src/engine/battle.js` rowY、getEnemyPos、getAllyPos、render、handleClick|
|42|已完成|已完成|相同攻防值汇总至阵名区，有差异才逐席显示。每帧按当前阵法计算。|`src/engine/battle.js` formationStats、render.badge|
|43|未做|已完成|北伐攻城使用 northSiege，高清走首领录音，合成走已有 northExp。撤军恢复行军曲。|`src/engine/battle.js` start；`src/engine/audio.js` HD_TRACK_MAP、SYNTH_FALLBACK_ALIAS；`src/scenes/main.js` syncWorldBGM|
|44|未做|已完成|赤壁改用现有 chibi 合成编曲，单独设定增益，普通野战保持原曲。|`src/engine/audio.js` playBGM、_startBGMTimer；`src/engine/battle.js` start|
|45|未做|已完成|终战使用现有 finalBoss 编曲，胜败结算入口即停曲。|`src/engine/audio.js` playBGM；`src/engine/battle.js` handleVictory、handleDefeat|
|46|未做|已完成|魏、吴幕间采用各自合成编曲并记忆进度。史册与议事保留安静的高清录音。|`src/engine/audio.js` playBGM、_startSynthTrack、_startBGMTimer|
|47|部分|已完成|原有合成变速和战后复位。高清变阵新增印章音配合切入，不改变录音速率。|`src/engine/battle.js` stepTurn、finishBattle；`src/engine/audio.js` playSFX、setTempoScale|
|48|未做|已完成|降低号角增益，在 750 毫秒内的切入改用错峰鼓点，命中声原样保留。|`src/engine/audio.js` playSFX 的 bossIntro、cutin、hit|
|49|未做|已完成|城内使用已有 town 编曲。短暂进出按合成步数或高清播放秒数续播，北伐行军仍走 northExp。|`src/engine/audio.js` playBGM、_startSynthTrack；`src/scenes/main.js` syncWorldBGM|
|50|未做|已完成|正史按原尾声从头进入，IF 从已有合成尾声后半段切入并加长淡入淡出，通关加载共用路线判断。|`src/scenes/main.js` playEndingMusic、loadState、getHappyEndingSummary；`src/engine/audio.js` _startSynthTrack|

## 回归结果

- `node tests/release_check.js` 输出 `PASS 33 checks and both endings`。EV_11 经 27 个事件，EV_12 经 26 个事件，各 18 场攻城、4 次存档、0 软锁。原有文本扫描仍提示两处“汉贼”用语，未改变剧情引文。
- 新增 [verify_round9.js](../tests/verify_round9.js)，与 [verify_siege_ui.js](../tests/verify_siege_ui.js) 一起覆盖 18 关创建、出阵和候补替补、未招状态、重复解析、战前战后对白、残兵和恢复边界、锁定目标、播放请求竞态和双模式路由。
- `node tools/check_round8.js` 使用本机现有 Playwright 与 Chrome，通过 36 组关卡及路线检查，以及装备、补给、编队、焦点、重启和存档隔离检查。未在项目根目录安装包。精灵对齐测试通过 43 张图及两个别名。
- Chrome 通过 file:// 载入游戏，用战斗初始化方法抽看 [虎牢](../dist/r9-hulao.png)、[赤壁军情](../dist/r9-scout.png)、[赤壁战斗](../dist/r9-chibi.png)、[祁山](../dist/r9-qishan.png)、[建业](../dist/r9-jianye.png)。图片在本地 dist 目录。两次强制重播 boss 后约 900 毫秒，当前高清元素播放进度约 0.85 秒，未暂停，合成计时器关闭。旧通关快照的结局摘要分别识别为正史和 IF。
- 未做耳机、外放及不同设备的听感盲测或响度仪校准。音乐选择依据现有编曲、运行时播放状态及增益设置。图像检查为抽样，未逐一覆盖全部天气、动作帧与屏幕尺寸。

## 原快照对照

[round9_compare.js](../tests/round9_compare.js) 读取本地 `dist/round4/2026/*-before.json`，每次深拷贝，固定相同的 5 个随机种子。官渡无关羽组把关羽与首位候补简雍互换。表中回合为每组五次战斗的平均值，含败退场次。改前使用当时的 siegeRoster 与 createGeneral，改后使用 createSiegeEnemies。可用旧快照覆盖六关，其他关卡由双线通关和专项测试覆盖。

|关卡|改前平均回合|改后平均回合|改前败退|改后败退|
|---|---:|---:|---:|---:|
|官渡，有关羽|4.8|5.0|0|0|
|官渡，无关羽|12.6|14.2|1|1|
|赤壁|13.8|13.2|0|0|
|祁山|12.6|11.2|0|0|
|长安|15.4|15.4|0|0|
|许昌|12.4|13.6|0|0|
|建业|14.0|12.6|0|0|

官渡无关羽组平均多 1.6 回合，许昌多 1.2 回合。小样本内各组败退数未增加，不能据此推断所有难度的胜率不变。虎牢基础兵额为吕布 1640 加四席各 603，合计 4052，与改前相同。此处未计战斗初始化时的章节、难度及战前效果。
