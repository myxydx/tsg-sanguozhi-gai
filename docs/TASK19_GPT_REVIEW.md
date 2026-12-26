# TASK-19 · GPT 19.4 差异复核

> 历史报告，适用于 b2dafbe 与 f895063。后续 71bf6e5 和 v1.1.0 已更新结局、阵亡检查与通关测试。当前验收见 [第二轮测试说明](ROUND2_TEST.md)。

2026-12-26 ｜ **工程基准通过，首段与双结局暂缓签收。** 保留基准工具和双帧接线，先修结局与死亡发言，再扩展后续章节。未修改运行时代码、存档、平衡或云端状态。

依据为 [SYNC_HUB 第 5、6 节](https://docs.google.com/document/d/1oag7fsTEbdagfzYugjlc26ucC0u0whnaMtnoG-s3hpI/edit)（读取版本 03:35:28 UTC，REVIEW_READY）、[制作人执行案](../preview/task19_lab/制作人执行案.md) 与 [AGY 差异表](TASK19_DIFF_REPORT.md)。远端 feat/agy-task19-benchmark 取回时已到 f895063。下文“共同”指 b2dafbe 和 f895063。对两个提交分别用 git archive 导出，独立执行 tests/verify_*.js，未使用正在变动的工作树作测试输入。

|版本|范围|复核结果|
|---|---|---|
|b2dafbe|相对 fea6261 的工程基准|26/26 套退出码为 0，verify_023 为 9/9。83 行出场表，32 个独立双帧、18 个战斗单位缺专图、33 个剧情 NPC。|
|f97234e|交接|仅更新本地 SYNC_HUB。云端另有 Gemini 的审校意见。|
|f895063|7 张 80×40 双帧图、资源和渲染接线、矩阵与测试|26/26 套通过，verify_023 为 10/10。36 个独立双帧、14 个战斗单位缺专图。后续提交未改结局或战斗数值。|

## 签收差异与复验条件

|版本及对象|复现路径与证据|处理意见|
|---|---|---|
|共同 · P0 IF_C1/C2|[story_flow.js](../src/engine/story_flow.js#L475) 无外部 input 时读数字指标和护民旗标。普通事件未写入朝局稳定、黄皓影响、补给比例、护民结果。verify_023 第 7 项把答案直接传作 input。|采用 Gemini 的事件挂载方向。朝议或屯田写前两项，粮道与战前补给写比例，护民结果写 flags.civilians_saved。保留 70、30、0.35 和护民成功四项要求。结算要早于最终分流，避免先缓存失败结果。|
|共同 · P0 IF 存档|独立读取 [IF 样档](TASK19_SAVE_IF.json) 后执行 Save.normalize。原档 resolveEndingScene 为 EV_12，但 evaluateAct4IfGate(st.storyState).unlocked 为 false。在内存副本移除 if_score_met、if_score_below_threshold、if_route_unlocked 后重算为 EV_11。布尔量放入 if_metrics 经 normalizeMetrics 变为 1，判定从 flags 取值。|已解锁旧档保持兼容。新增从游戏事件开始、不预设结局的正反例，保存、读档、再次判定均须一致。不要清除玩家旧档标记。|
|共同 · P0 IF_C3|[名册](../src/data/roster_catalog_200.js#L135) 和城镇 NPC 用 zhangyi_bo，[存活同步](../src/engine/story_flow.js#L344) 查 zhangyi。以姜维在队、前三个数值 80/20/0.45、护民旗标为真、无廖化为对照，给预备队一名 80 兵武将，执行 syncFromGameState。zhangyi_bo 得 EV_11，改为 zhangyi 或 liaohua 得 EV_12。|兼容张翼两个 ID。确认剧情 NPC 在正常路线如何获得存活状态，不能仅靠名单展示。分别测试仅廖化、仅张翼、两人均亡和姜维阵亡。|
|共同 · 双结局锁及三城|重新从磁盘独立载入 HIST、IF，分别播放并推进到结束，另一结局均返回 locked:ending_reached。旧长安测试预置 if_score_met。依赖表中长安、许昌、建业 chapterIdx 为 7、8、9。|签收互斥锁及已占城归属保留。尚缺从已占长安旧档继续推进的完整路径。保留城池、章节和旧档。|
|共同 · 五丈原后发言|第 6 项只测缺席。chapterIdx=7，诸葛亮留队且 flags.dead_zhuge_liang=true，sanitizeDialogLines 仍保留署名“诸葛亮”。|现时对白先检查死亡旗标，再查在场条件。补在队、预备队、读档用例，回忆与挽歌另行处理。|
|共同 · 桃园至汜水|两个招募顺序仅结义一次。预设广宗战后状态未串到过五关。直接调用 advancePrelude 后首敌兵力不变。战败测试只覆盖 Save.normalize。|保留现有断言。按 Gemini 修订验村口借粮、结义落花与木箱替代、广宗收尾及讨董目标、汜水关羽缺席替代台词。补实际战败回城、再战、按键释放及触屏合成 click。|
|共同 · 动作和音频|DirectorLab 已加载，未见正式战斗调用。第 9 项交替用 16/8ms 步长各 10 次，统计回调次数。第 1 项核对映射与 8 个文件，测试音频为桩。|仅签收函数和文件。真实 1x、2x、连按、触屏、切后台、低帧率各 20 次，核兵力差和指令次数。补两段录像、切曲听感及输入延迟，未实测前不全局加速。|
|f895063 · 广宗同屏冲突|山贼、黄巾、程远志、邓茂补专图。另三张为共享图。张宝、张梁同在 [广宗守军](../src/data/maps.js#L82)，[别名表](../src/engine/sprites.js#L2551) 都指向 enemy_general_2f，西凉兵也使用此图。出场表仍记 portrait+proc_24。|保留接线，修正导出工具对共享图的标注。先用冠饰和兵器区分张宝、张梁，提交同屏去色对照。14 是缺专图数，不能当作运行时缺图数。|

## 史诗汉中 · 维持冻结

b2dafbe 标准回归用 node tests/sim_balance.js --runs=30 --seed=42，54 行与归档一致，42 PASS、12 WARN、0 ALERT，地图坐标检查通过。按下表三个种子分别以 --runs=100 --diff=epic --policy=basic 运行。在隔离副本 runSingleBattle 内，每次 steps++ 后首次发现 state.party 有 soldiers <= 0 时记录当前 turnNum，结算后按策略和胜负分组。统计的是模拟循环首次观察到的减员回合。

|种子|基础策略胜场 / 100|平均首次减员回合|第 2 回合结束前已减员场次（含第 2 回合）|其中胜场|
|---|---:|---:|---:|---:|
|42|20|2.72|52|5|
|101|23|2.86|48|6|
|2026|14|2.55|55|6|

合计 57/300。早减员组胜率 17/155（11.0%），其余为 40/145（27.6%）。种子 2026 触发独立 smart 复核，另 100 场赢 58 场，未混入基础策略。三个种子均为 WARN。另跑 tools/diag_hanzhong_epic.js，无装备组每个种子均为 0 胜，平均首次减员 2.14、2.17、2.12 回合。两套模拟不能混用，平均值也不能解释为每一局的减员时间。

先用同装备同策略记录前两回合敌方行动顺序与伤害来源，再决定是否做单参数对照。现有结果支持优先检查早期减员，尚不足以确定应降低哪一项倍率。
