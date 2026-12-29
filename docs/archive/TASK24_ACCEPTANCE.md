# TASK-24 固定战精修验收

基线 `c44627a`，隔离分支 `feat/gpt-task24-54-bosses-refinement`。沿用 `src/data/sub_bosses_32.js` 的入口和原 18 城。10 章分别为 2 / 2 / 3 / 7 / 5 / 11 / 11 / 8 / 2 / 3 场。总计 54 个节点，终盘三座城仍可独立挑战。

## 战役与存档

- 过五关在同一场战斗分三波进行。阵亡敌军的行动清除，保留我方未执行指令、回合、士气与策略点。第二波伏击并放火，第三波蔡阳领重骑。仅末波结算。
- 襄樊为雨天水战，于禁兵力降至 55%或第 3 回合触发一次涨水。于禁动摇，庞德提高暴击并抵抗溃散。南中瘴雾定期消耗兵力，孟获兵力降至 45%或濒败时再起一次，最终归附，不计作斩杀。
- 新增寿春、江州、葭萌、汉水、兴势、卤城、绵竹。江州保留断头将军演出，葭萌战后按原剧情收马超，汉水与兴势先守后反击。兴势排在祁山之后，按制作人指定计入第 6 章。
- 剑阁守险与绵竹死战分别记录。绵竹开战时播放诸葛父子守城对白，战后续接原挽歌。终局在选择收束或完成三城挑战后结算。
- 旧档归一化时忽略汉津、乌林与宛城胜场。旧版已胜剑阁合战的存档同步视为已胜绵竹，新版仅胜剑阁仍须打绵竹。已占城不补打前哨。
- 角色编组与章序取自制作人任务表。江州与兴势人物参考《三国志》[卷三十六](https://zh.wikisource.org/wiki/三國志_(維基文庫點校本)/卷36)及[卷四十四](https://zh.wikisource.org/wiki/三國志_(維基文庫點校本)/卷44)。五关守军使用职称，不添加演义虚构将名。

## 剧本接线

[制作人战役剧本 v1.0](https://docs.google.com/document/d/1L9S6ROb2W5LrG6BAUx_3Vu4uWJBvzsxQgWIWzrneakI/edit) 已镜像到 [TASK24_BATTLE_DIRECTING_SCRIPT.md](TASK24_BATTLE_DIRECTING_SCRIPT.md)。拆分后共 11 个演出节点，剧本 ID 用于场景数据，原键保留给存档与随机种子。按稿中数值执行于禁 55%、孟获与马超 45% 的转折。复用 TASK-21 舞台、跳过键抬起保护和角色缺席回退。Edge 受控测试渲染 64 拍，核对跳过后键锁及释放。

## 验收结果

- `node tests/sim_balance.js --runs=30 --seed=42` 原 54 行逐字节一致。基线与结果 SHA-256 均为 `40820ACA2438617C9AD183E712EB52613CB522DE607E49B9BE73BAF5B3310C70`。
- `node tests/sim_balance_sub_bosses.js --runs=30 --seed=42` 使用原 basic 判定，推荐等级与基准装备。普通 36/36 PASS，1080 次全胜。三档 3240 次，超时 0。军师 31 场偏易、3 场警告，史诗 30 场偏易、2 场警告，其中卤城史诗 2/30 胜。
- 33 个 verify 脚本全部通过。`verify_027_50bosses_yiling_and_gates.js` 校验门控、完整指引、存档迁移、连战、涨水、攻心、劝降。Edge 以 file:// 加载，使用受控回合和兵力验证三项机制及战斗画面渲染。
- `e2e_playthrough_bot.js` 使用既有练度与配装辅助，史实 EV_11 和 IF EV_12 均无软锁。此项不评估自然练级难度。
- `audit_cutscenes.js` 覆盖 604 拍，broken=0，misaligned=0。`scan_text_audit.js` 及扩展参数 `--campaign` 均 P0=0，P1 共 9 条，含原有 6 条及剧本“僭号”两处、“火攻”一处。FORBIDDEN_API=0。沿用原素材，未改冻结配置。

## 子战挂载与验证表

各难度列依次为判定、胜场、平均回合。寿春经验倍率 0.42，其余 0.45。

|章|战役|ID|坐标|目标城|等级|普通|军师|史诗|
|---|---|---|---|---|---|---|---|---|
|2|寿春讨袁术|shouchun_yuanshu|334,138|xuzhou|11|PASS 30/30 4.80|TOO_EASY 30/30 6.80|TOO_EASY 30/30 8.30|
|3|白马渡口|baima|264,111|guandu|13|PASS 30/30 4.53|TOO_EASY 30/30 6.73|TOO_EASY 30/30 8.27|
|3|延津南岸|yanjin|264,110|guandu|14|PASS 30/30 4.13|TOO_EASY 30/30 6.53|TOO_EASY 30/30 7.67|
|3|过五关斩六将|five_passes_gauntlet|264,109|guandu|14|PASS 30/30 7.60|TOO_EASY 30/30 10.50|TOO_EASY 28/30 14.33|
|3|博望坡|bowang|200,171|xinye|16|PASS 30/30 4.70|TOO_EASY 30/30 8.07|TOO_EASY 26/30 9.40|
|3|新野前哨|xinye_outpost|199,171|xinye|17|PASS 30/30 5.70|TOO_EASY 30/30 9.53|PASS 12/30 11.63|
|4|当阳长坂|changban|216,196|jiangxia|17|PASS 30/30 4.93|TOO_EASY 30/30 8.03|TOO_EASY 23/30 10.37|
|4|樊口水哨|fankou|282,196|chibi|19|PASS 30/30 4.43|TOO_EASY 30/30 6.53|TOO_EASY 30/30 8.13|
|4|华容追击道|huarong|168,230|jingzhou|21|PASS 30/30 5.30|TOO_EASY 30/30 8.07|TOO_EASY 29/30 9.93|
|5|零陵道|lingling|168,231|jingzhou|21|PASS 30/30 4.03|TOO_EASY 30/30 5.27|TOO_EASY 30/30 6.43|
|5|桂阳武陵道|guiyang|168,232|jingzhou|22|PASS 30/30 5.97|TOO_EASY 30/30 9.63|TOO_EASY 26/30 12.03|
|5|长沙城下|changsha|168,233|jingzhou|22|PASS 30/30 5.77|TOO_EASY 30/30 10.03|TOO_EASY 27/30 12.17|
|5|江州义释严颜|jiangzhou_yanyan|58,234|chengdu|23|PASS 30/30 4.63|TOO_EASY 30/30 6.63|TOO_EASY 30/30 7.97|
|5|涪水关|fushui|57,234|chengdu|23|PASS 30/30 6.20|TOO_EASY 30/30 9.70|TOO_EASY 28/30 12.20|
|5|雒城外围|luocheng|56,234|chengdu|24|PASS 30/30 4.30|TOO_EASY 30/30 6.37|TOO_EASY 30/30 7.63|
|5|葭萌关夜战|jiameng_machao|55,234|chengdu|24|PASS 30/30 4.40|TOO_EASY 30/30 7.00|TOO_EASY 30/30 9.17|
|5|威震华夏·战于禁庞德|xiangfan_flood|54,173|hanzhong|25|PASS 30/30 4.83|TOO_EASY 30/30 7.37|TOO_EASY 30/30 9.90|
|5|麦城突围战|maicheng_breakout|54,172|hanzhong|25|PASS 30/30 6.90|WARN 28/30 12.37|PASS 16/30 13.13|
|6|宕渠隘口|dangqu|54,171|hanzhong|25|PASS 30/30 4.93|TOO_EASY 30/30 6.93|TOO_EASY 30/30 7.97|
|6|定军山|dingjun|54,170|hanzhong|26|PASS 30/30 6.10|TOO_EASY 30/30 8.70|TOO_EASY 30/30 11.43|
|6|汉水空营战|hanshui_empty_camp|54,169|hanzhong|26|PASS 30/30 4.53|TOO_EASY 30/30 5.93|TOO_EASY 30/30 6.73|
|6|巫峡秭归前哨|wuxia_zigui|54,125|qishan|27|PASS 30/30 5.63|TOO_EASY 30/30 8.90|TOO_EASY 30/30 10.33|
|6|猇亭前哨|xiaoting_outpost|54,124|qishan|27|PASS 30/30 7.20|TOO_EASY 30/30 11.23|TOO_EASY 25/30 13.43|
|6|夷陵之战|yiling|54,123|qishan|28|PASS 30/30 10.50|PASS 21/30 15.80|WARN 4/30 11.20|
|6|征南中·伐孟获|nanzhong_menghuo|54,122|qishan|29|PASS 30/30 11.40|WARN 27/30 17.03|PASS 16/30 15.80|
|6|街亭隘口|jieting|54,121|qishan|30|PASS 30/30 6.83|TOO_EASY 30/30 11.07|TOO_EASY 25/30 13.07|
|6|兴势山拒魏|xingshi_wangping|72,85|wuzhang|30|PASS 30/30 6.53|TOO_EASY 30/30 8.83|TOO_EASY 30/30 10.63|
|7|陈仓孤城|chencang|72,84|wuzhang|30|PASS 30/30 5.13|TOO_EASY 30/30 7.17|TOO_EASY 30/30 8.53|
|7|卤城之战|lucheng_beifa|72,83|wuzhang|31|PASS 30/30 9.70|PASS 20/30 15.40|WARN 2/30 11.50|
|7|木门道|mumen|72,82|wuzhang|31|PASS 30/30 4.33|TOO_EASY 30/30 6.37|TOO_EASY 30/30 6.80|
|7|洮西段谷|taoxi|111,81|changan|33|PASS 30/30 7.50|TOO_EASY 30/30 11.27|TOO_EASY 29/30 14.60|
|7|剑阁守险|jiange_defense|112,81|changan|34|PASS 30/30 5.20|TOO_EASY 30/30 6.73|TOO_EASY 30/30 7.83|
|7|绵竹死战|mianzhu_last_stand|113,81|changan|34|PASS 30/30 10.40|WARN 26/30 16.30|PASS 14/30 15.40|
|8|潼关东口|tongguan|268,156|xuchang|35|PASS 30/30 5.03|TOO_EASY 30/30 6.63|TOO_EASY 30/30 7.43|
|9|西陵峡口|xiling|334,234|jianye|39|PASS 30/30 4.80|TOO_EASY 30/30 6.13|TOO_EASY 30/30 6.93|
|9|石头城外郭|shitou|335,234|jianye|41|PASS 30/30 5.63|TOO_EASY 30/30 7.10|TOO_EASY 30/30 8.20|
