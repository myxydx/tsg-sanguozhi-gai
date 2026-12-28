# TASK-23 固定战与剧情验收

基线 `b11cdb7`，分支 `feat/gpt-task23-50-bosses-and-yiling`。10 章分布为 2 / 2 / 2 / 7 / 7 / 9 / 9 / 6 / 3 / 3。沿用 18 座原城与既有美术。地图中“战”字触发前哨，绕行到目标城也按同一顺序检查。旧档已攻克的城不补打前哨。三座终盘挑战可独立进入。

## 剧情与地图

- 洛阳北桥和进入秦蜀高等级区的通路分别校验。洛阳胜后显示“东进徐州”。地图 HUD 与战斗门控共用同一顺序。
- 徐州之后走白马、延津、汴水，再入官渡。官渡换防并停用重复的白马斩将台词。长坂、汉津承接江夏。
- 按制作人章序，成都后接襄樊、麦城，再入汉中。将襄樊的前置从汉中改为已得益州并完成襄樊水哨。麦城写入关羽退场标志，调用原关氏挽歌。汉中推进至张飞挽歌。伐吴与夷陵校验关、张退场，夷陵结算后接白帝托孤。
- 麦城、夷陵守四回合，第三回合进入转折。提前获胜或全军败退也会衔接剧情，败退保留可行动成员。南中、街亭与洮西按新战果推进，终局保留原有分流。
- StoryFlow、过场、舞台、城内对白和战斗发言检查章节、战果、角色在场与退场标志。挽歌原文保持不变。
- 将名依据制作人清单，战役编组及先后属游戏编排。入蜀人物参照[《三国志·先主传》及裴注](https://www.shidianguji.com/zh/book/HY2028/chapter/1l8fykwwohfdb)。

## 回归

- 33 个 `tests/verify*.js` 全通过，含 `verify_027_50bosses_yiling_and_gates.js` 的门控、指引、败退、存档、重复结算与禁用 API 检查。FORBIDDEN_API=0。
- `node tests/sim_balance.js --runs=30 --seed=42` 共 54 行，与原版逐字节相同。SHA-256 为 `40820ACA2438617C9AD183E712EB52613CB522DE607E49B9BE73BAF5B3310C70`。
- `node tests/sim_balance_sub_bosses.js --runs=30 --seed=42` 共 2880 次，超时 0。普通难度 32/32 PASS，960/960 胜。军师 31 场偏易、1 场警告，史诗 29 场偏易、3 场通过。模拟使用推荐等级与基准装备。
- `node tests/e2e_playthrough_bot.js` 史实 EV_11、IF EV_12 均无软锁。机器人沿用原有等级与配装辅助，检查的是流程。Edge 从 file:// 启动，抽查洛阳北桥与白马渡口。
- `node tools/audit_cutscenes.js` 覆盖 604 拍，broken=0、misaligned=0。`node tools/scan_text_audit.js --campaign` 扩展到 19 文件，P0=0。6 条既有 P1 为 story.js 571、898 的“汉贼”，generals.js 103 和 config.js 655 的“火攻”，maps.js 246 的“恶贼”及 273 的“老贼”。

## 新增固定战挂载与验证表

每个难度栏依次列出原门禁判定、胜场和平均回合。所有战役经验倍率 0.45。

|章|战役|ID|坐标|目标城|等级|普通|军师|史诗|
|---|---|---|---|---|---|---|---|---|
|3|白马渡口|baima|264,111|guandu|13|PASS 30/30 4.53|TOO_EASY 30/30 6.73|TOO_EASY 30/30 8.27|
|3|延津南岸|yanjin|264,110|guandu|14|PASS 30/30 4.50|TOO_EASY 30/30 6.73|TOO_EASY 30/30 8.27|
|3|汴水关隘|bianshui|264,109|guandu|14|PASS 30/30 4.17|TOO_EASY 30/30 6.13|TOO_EASY 30/30 7.33|
|3|博望坡|bowang|200,171|xinye|16|PASS 30/30 4.70|TOO_EASY 30/30 8.07|TOO_EASY 26/30 9.40|
|3|新野前哨|xinye_outpost|199,171|xinye|17|PASS 30/30 5.70|TOO_EASY 30/30 9.53|PASS 12/30 11.63|
|4|当阳长坂|changban|216,196|jiangxia|17|PASS 30/30 4.93|TOO_EASY 30/30 8.03|TOO_EASY 23/30 10.37|
|4|汉津接应战|hanjin|216,197|jiangxia|18|PASS 30/30 4.17|TOO_EASY 30/30 6.70|TOO_EASY 30/30 7.90|
|4|樊口水哨|fankou|282,196|chibi|19|PASS 30/30 4.43|TOO_EASY 30/30 6.53|TOO_EASY 30/30 8.13|
|4|乌林前寨|wulin|282,197|chibi|20|PASS 30/30 6.63|WARN 26/30 10.73|PASS 15/30 11.17|
|4|华容追击道|huarong|168,230|jingzhou|21|PASS 30/30 5.30|TOO_EASY 30/30 8.07|TOO_EASY 29/30 9.93|
|5|零陵道|lingling|168,231|jingzhou|21|PASS 30/30 4.33|TOO_EASY 30/30 6.77|TOO_EASY 30/30 7.97|
|5|桂阳武陵道|guiyang|168,232|jingzhou|22|PASS 30/30 5.97|TOO_EASY 30/30 9.63|TOO_EASY 26/30 12.03|
|5|长沙城下|changsha|168,233|jingzhou|22|PASS 30/30 6.27|TOO_EASY 30/30 10.57|PASS 15/30 11.70|
|5|涪水关|fushui|56,234|chengdu|23|PASS 30/30 6.20|TOO_EASY 30/30 9.70|TOO_EASY 28/30 12.20|
|5|雒城外围|luocheng|55,234|chengdu|24|PASS 30/30 4.60|TOO_EASY 30/30 6.77|TOO_EASY 30/30 8.10|
|5|襄樊水哨|xiangfan_water|54,172|hanzhong|25|PASS 30/30 4.60|TOO_EASY 30/30 7.10|TOO_EASY 30/30 8.90|
|5|麦城突围战|maicheng_breakout|54,171|hanzhong|25|PASS 30/30 5.00|TOO_EASY 30/30 5.00|TOO_EASY 30/30 5.00|
|6|宕渠隘口|dangqu|54,170|hanzhong|25|PASS 30/30 4.93|TOO_EASY 30/30 6.93|TOO_EASY 30/30 7.97|
|6|定军山|dingjun|54,169|hanzhong|26|PASS 30/30 6.10|TOO_EASY 30/30 8.70|TOO_EASY 30/30 11.43|
|6|巫峡秭归前哨|wuxia_zigui|54,125|qishan|27|PASS 30/30 5.63|TOO_EASY 30/30 8.90|TOO_EASY 30/30 10.33|
|6|猇亭前哨|xiaoting_outpost|54,124|qishan|27|PASS 30/30 7.20|TOO_EASY 30/30 11.23|TOO_EASY 25/30 13.43|
|6|夷陵之战|yiling|54,123|qishan|28|PASS 30/30 5.00|TOO_EASY 30/30 5.00|TOO_EASY 29/30 4.97|
|6|昆明南中道|nanzhong|54,122|qishan|29|PASS 30/30 8.47|TOO_EASY 30/30 12.50|TOO_EASY 24/30 14.57|
|6|街亭隘口|jieting|54,121|qishan|30|PASS 30/30 6.83|TOO_EASY 30/30 11.07|TOO_EASY 25/30 13.07|
|7|陈仓孤城|chencang|72,83|wuzhang|30|PASS 30/30 5.13|TOO_EASY 30/30 7.17|TOO_EASY 30/30 8.53|
|7|木门道|mumen|72,82|wuzhang|31|PASS 30/30 4.33|TOO_EASY 30/30 6.37|TOO_EASY 30/30 6.80|
|7|洮西段谷|taoxi|112,81|changan|33|PASS 30/30 7.50|TOO_EASY 30/30 11.27|TOO_EASY 29/30 14.60|
|7|剑阁绵竹|jiange|113,81|changan|34|PASS 30/30 8.37|TOO_EASY 30/30 13.17|TOO_EASY 30/30 15.00|
|8|潼关东口|tongguan|268,156|xuchang|35|PASS 30/30 5.03|TOO_EASY 30/30 6.63|TOO_EASY 30/30 7.43|
|8|宛城防线|wancheng|269,156|xuchang|37|PASS 30/30 6.07|TOO_EASY 30/30 8.20|TOO_EASY 30/30 9.43|
|9|西陵峡口|xiling|334,234|jianye|39|PASS 30/30 4.80|TOO_EASY 30/30 6.13|TOO_EASY 30/30 6.93|
|9|石头城外郭|shitou|335,234|jianye|41|PASS 30/30 5.63|TOO_EASY 30/30 7.10|TOO_EASY 30/30 8.20|
