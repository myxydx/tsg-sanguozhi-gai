# TASK-19 工程基准核验与差异表（agy）

- **基线 HEAD**：`fea6261`（基于 `v1.0.20` `2c6090f` + 全量演出包）
- **独立分支**：`feat/agy-task19-benchmark`
- **制作人执行案**：https://docs.google.com/document/d/1o_NVvOqnardIZg0h24J_4U9ciHV2-tt2dOSgO2h10CY/edit
- **工程试验包**：已隔离安装至 `preview/task19_lab/`（含 36 张双帧样稿、`director.js`、`index.html`、`test.js`、`smoke.js`；未覆盖现有名将 36 张贴图，未合入试验台循环或键盘监听）

## 1. 交付文件

| 文件 | 用途 | 摘要 |
| --- | --- | --- |
| `src/engine/director_lab.js` | 纯函数接入 `TSG.DirectorLab` | 零依赖 IIFE：`times` / `pose` / `crossed` / `music` |
| `docs/TASK19_APPEARANCE_MATRIX.csv` | 实际出场资产去重与缺口表 | 共 83 行（50 个独立战斗单位 + 33 个剧情 NPC），立绘缺口 **0**，双帧缺口 **18**（Ch1–2 缺 `shanzei/chengyuanzhi/dengmao/huangjin/zhangbao/zhangliang/xiliang`） |
| `docs/TASK19_CHAPTER_TOWN_DEPS.csv` | 十章与 28 城池依赖表 | 覆盖 `chapterIdx`、推荐等级、守军、战前/战后演出与 IF 门控备注 |
| `docs/TASK19_IF_STATES.json` | IF 四态测试夹具与默认状态对照 | `fail_c1_court` / `fail_c2_logistics` / `fail_c3_veterans` / `pass_all` + 未注入默认状态 |
| `docs/TASK19_SAVE_HIST.json` / `docs/TASK19_SAVE_IF.json` | 正史 / IF 双结局测试存档 | 可直接用于回放与互斥校验 |
| `docs/TASK19_HANZHONG_EPIC_DIAG.json` | 史诗汉中 3 种子败因诊断 | 无装备基线观测首个减员回合（Turn 2.12–2.17），未改动任何平衡数值 |
| `tests/verify_023_task19_benchmark.js` | TASK-19 首轮复现自动化单测 | **9/9 PASS** |

## 2. 首轮必须复现与 19.3 联合核验结果

| 编号 / ID | 项 | 结果 | 证据 / 复现路径 |
| --- | --- | --- | --- |
| `EV_02` | 关张两种招募顺序均只结义一次 | **PASS** | `verify_023` Test 2；`zhangfei->guanyu` 与 `guanyu->zhangfei` 均只放行一次，完成后锁 `ev_02_done` + `oath_completed` |
| `guangzong -> EV_08` | 广宗后无过五关 | **PASS** | `verify_023` Test 3；`StoryFlow` 与 `CutscenePlayer` 均拦截 |
| `sishui` prelude | 汜水前序跳过不代选 | **PASS** | `verify_023` Test 4；跳过前序与开场对白后敌兵力零变化（不触发误攻击） |
| `lastTownId` | 战败回城再试无剧情丢失 | **PASS** | `verify_023` Test 5；`Save.normalize()` 完整保留 `lastTownId`、`ev_02_done` 与 `oathDone` |
| `post-wuzhang` | 五丈原后已故人物不再发言 | **PASS（部分约束）** | `verify_023` Test 6；`TSG.sanitizeDialogLines` 仅拦截不在 `party/reserves` 中的晚登场/缺席人物；建议 Gemini/后续任务补齐显式 `dead_*` 名单映射检查 |
| **`IF_C1/C2/C3`（19.3 阻塞项）** | **内政入口隐藏后朝局条件可达性** | **BLOCKED（已复现）** | `src/engine/story_flow.js` `evaluateAct4IfGate()` 读取 `court_stability >= 70`、`huang_hao_influence <= 30`、`supply_reserve_ratio >= 0.35`、`civilians_saved === true`；**全库 `src/scenes/*.js` 与 `src/data/*.js` 目前没有任何事件/菜单写入这 4 个字段**，正常游玩默认值为 `0 / 100 / 0 / false`，**必然落入正史结局（`EV_11`）**。按 19.3「先复现再改」，本轮未擅自改写条件，待 Gemini / 制作人决定是通过主线/支线事件写入还是调整判据。 |
| `legacy_changan` | 旧档已占长安也能继续 | **PASS** | `verify_023` Test 8；`Save.normalize()` 保留 `townOwners.changan = 'shu'`，正常路由至 `EV_12` |
| `EV_11/EV_12` | 双结局不能在同一周目连播 | **PASS** | `verify_023` Test 8；`EV_12` 完成后锁定 `ending_reached`，`canTriggerScene('EV_11')` 返回 `false` |
| `timing 1x/2x` | 重复 20 次无重复结算 | **PASS** | `verify_023` Test 1 & Test 9；`DirectorLab.crossed` 各步长均精确触发 1 次；实机 `Battle.startActionAnim` 20 次重复 `onImpact` 均精确触发 1 次 |
| `8 BGM` | 8 首 MP3 在盘与切曲映射 | **PASS** | `verify_023` Test 1；`title/world/chronicle/dungeon/battle/boss/epitaph/ending_hist` 全部存在（各 480,812 B）；建议按执行案第 4 节做人工听感验收 |

## 3. 史诗汉中多种子复测（`sim_balance.js --runs=100 --diff=epic`，只读观测）

| 种子 | 汉中胜率 | 平均回合 | 状态 | 全表 epic 平均胜率 |
| ---: | ---: | ---: | --- | ---: |
| `42` | `20.00%` | `9.58` | `WARN` | `43.06%` (`PASS=11 WARN=7 ALERT=0`) |
| `101` | `23.00%` | `9.66` | `WARN` | `41.17%` (`PASS=11 WARN=7 ALERT=0`) |
| `2026` | `14.00%` | `9.18` | `WARN` | `40.44%` (`PASS=11 WARN=7 ALERT=0`) |

- **败因观测**（`docs/TASK19_HANZHONG_EPIC_DIAG.json`，无装备基线）：300 场均在第 `2.12–2.17` 回合出现首个减员，SP 耗尽与残兵溃散均为 `0%`，主因为前 2–3 回合敌军爆发伤害压力偏高。本轮未修改任何战斗数值。
- **标准回归**（`sim_balance.js --runs=30 --seed=42`）：`normal 100.00% (18/18 PASS)`、`strategist 65.37% (15 PASS, 3 WARN, 0 ALERT)`、`epic 40.74% (9 PASS, 9 WARN, 0 ALERT)`、`[COORD CHECK] PASS (0 errors)`。

## 4. 差异表（待 GPT / Gemini 签收）

| 版本 | ID | 问题 | 本轮改动 | 复现路径 | 验收证据 |
| --- | --- | --- | --- | --- | --- |
| `v1.0.20+task19` | `IF_C1/IF_C2` | 正常游玩无入口写入 `court_stability`/`huang_hao_influence`/`supply_reserve_ratio`/`civilians_saved` | **仅复现并导出四态夹具，未改业务** | 见 `docs/TASK19_IF_STATES.json` `uninjectedDefault` | `verify_023` Test 7 |
| `v1.0.20+task19` | `dead_*` 发言校验 | `sanitizeDialogLines` 依据 `party/reserves` 过滤，未直接读取 `dead_zhuge_liang` 等旗标 | 已验证缺席时拦截；待补显式 `dead_*` 映射 | `verify_023` Test 6 | 待 Gemini 30 事件表 |
| `v1.0.20+task19` | `Ch1–2 sprites` | 7 个早期敌军单位缺 `*_2f.png`（其余立绘 0 缺失） | 已导出缺口表并隔离试验包 36 张样稿 | `docs/TASK19_APPEARANCE_MATRIX.csv` | 首轮零生图预算 |
| `v1.0.20+task19` | `preview/task19_lab` | 试验台纯函数需接入工程但不带循环/监听 | 新增 `src/engine/director_lab.js` 并隔离 `preview/task19_lab/` | `node preview/task19_lab/test.js` | `PASS` / `Mock canvas PASS` |
| `v1.0.20+task19` | `实机录像` | 当前无头执行环境无人工录制视频工具 | **待用户在浏览器/OBS 录制桃园→汜水实机片段** | 打开 `index.html` 与 `preview/task19_lab/index.html` | 待补充 |
