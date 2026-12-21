# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-21 15:50:58 UTC | **当前版本**：`v0.12.0` | **HEAD**：`1c84146` | **状态**：有未提交改动（1 项）
> **给 Gemini 的说明**：第 1~4 节由 Antigravity 从本地 Git 仓库自动生成（含全量 `balance_latest.csv`），可直接据此评审、出 SPEC 或调参。
> **回传指令**：请将结论、下一步任务或新 Google Doc 规格书链接写入第 6 节「Gemini → Antigravity 指令区」，并标记 `Status: PENDING`。

---

## 1. 里程碑总览（ROADMAP 快照）

### Phase 1：地基收口与数值验证（P0，目标版本 v0.10.0）（3/3）
- [x] **P1-1：统一开局与读档状态归一化**（`SPEC_01_BuffEngine`）
- [x] **P1-2：抽离统一 Buff 调度层 `src/engine/buffs.js`**（`SPEC_01_BuffEngine`）
- [x] **P1-3：建立内置无头战斗平衡回归脚本 `tests/sim_balance.js`**（`SPEC_02_SimBalance`）

### Phase 1.5：P0 底线修复与战斗手感粗调（P0 阻断级，目标版本 v0.10.5）（1/1）
- [x] **P1.5-1：底线 Bug 与认知减法修复包**（`SPEC_05_P0Fixes`，本地 `docs/specs/p0_fixes.md`）

### Phase 2：核心玩法、交互与演出补齐（P1，目标版本 v0.11.0）（5/5）
- [x] **P2-1：常驻跨战军营与行军正面 Buff**（按 `SPEC_03_CampBuffs` 执行）
- [x] **P2-2：帧级 UI Hitbox 注册表与城池子菜单鼠标交互**（按 `SPEC_04_MouseHitbox` 执行）
- [x] **P2-3：“骄兵必败 / 哀兵必胜”显性动态循环**（参考《师父》强仪式感）
- [x] **P2-4：战斗 UI 重构与克制微演出**
- [x] **P2-5：策略深度与武将轮换体系**

### Phase 3：叙事核心、地图探索、视听与终极平衡（P1~P2，目标版本 v1.0.0）（1/4）
- [x] **P3-1：叙事与文本核心升级包（最高差异化壁垒）**
- [ ] **P3-2：大地图、地宫探索与像素美术统一**
- [ ] **P3-3：音频基础打磨包**
- [ ] **P3-4：全 10 章数值终极平衡调优**

### Phase 4：Steam 平台发行适配（P3，目标版本 v1.1.0）（0/2）
- [ ] **P4-1：合规与打包**（原创更名避开 IP 纠纷、AI 内容如实申报、Electron/NW.js 桌面端封装 `.exe/.app`）
- [ ] **P4-2：Steam 好评标配接入**（存档迁出 `localStorage` 接入 Steam Cloud 云存档、20 项成就映射 Steam 成就、Gamepad API 适配手柄与 Steam Deck）

---

## 2. 近期提交与代码基线

```text
1c84146 feat(p3-1): implement narrative core, bamboo chronicle, war-scroll export, branch snapshot & governor ecology (v0.12.0)
83dc678 chore(sync): add Google Docs SYNC_HUB bridge and gemini-sync skill
bb6b1e1 feat(p2-5): rework 9-node skill tree, strategist traits, micro-synergies, reserve exp & wounded rotation (v0.11.4)
0271d14 feat(p2-4): refactor battle skill grid, repeat-order R, pre-battle intel, and micro-VFX (v0.11.3)
63aaf5b feat(p2-3): implement hubris and aibing-bisheng dynamic cycle (v0.11.2)
51ece8c feat(p2-2): add TSG.UIHitbox registry and full town mouse interaction (v0.11.1)
b6107cb feat(p2-1): implement SPEC_03 camp edicts and town supply buffs (v0.11.0)
2444c96 feat(p1-1,p1-2): add TSG.Buffs engine and unify startNewGame normalization (v0.10.6)
5d9dc91 chore(p1.5-1): sync ROADMAP & SPEC_05, implement 8 P0 fixes and balance rough-tuning (v0.10.5)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v0.12.0）**：

## [v0.12.0] - 2026-12-21

### 新增 (Added)
- **叙事资产包** `src/data/story_assets.js`：导入全 10 章竖排古卷标题卡 `TSG.CHAPTER_CARDS`、10 组 `[史注]` 正史/演义批注 `TSG.HIST_NOTES`、10 封敌军密信/塘报 `TSG.ENEMY_DISPATCHES`、阵前交锋与官渡剧情杀 `TSG.BATTLE_DUEL_LINES`、20 将编外太守民情 `TSG.GOVERNOR_FLAVOR`、12×3 军帐夜话 `TSG.CAMP_TALKS`、3 地域×2 倾向战后民情 `TSG.TOWN_AFTERMATH_LINES`、6 类史官春秋实录模板 `TSG.CHRONICLE_TEMPLATES`、15 名将+4 职能列传 `TSG.EPILOGUE_BIOS`、4 条嵌入式短支线 `TSG.BRANCHES` 与人物小传 `TSG.CHARACTER_BIOS`。
- **极简 3 色语义着色与竖排古卷章节卡**（`src/engine/renderer.js`、`src/scenes/main.js`）：支持 `{g:}/{p:}/{r:}`（暗金/青玉/朱砂）；进入新章节播放 `2.0s` 墨黑竖排古卷标题卡（支持任意键/点击跳过）。
- **史官竹简终极体** `src/scenes/chronicle_ui.js`：深褐墨底竖向竹片皮肤、顶部 `[本纪]/[密信]` 页签、`[史注]` 正史/演义对比弹窗、通关《季汉列传》主力五将尾声页与纯程序化离屏 Canvas `exportWarScrollPNG()`（零 `drawImage`，100% `file://` 安全导出）。
- **主线嵌入式短支线快照引擎** `src/engine/branch.js`：实现 `start()` / `onStageResult()` / `finish()` / `recoverIfCorrupted()`，深拷贝快照隔离临时历史小队战斗，零污染主力经验、骄心、负伤与统计。
- **城池生态升级**（`src/scenes/town.js`、`src/scenes/town_walk.js`）：军务新增「委任太守」（仅限编外武将，零战斗加成，调回主力自动卸任）；动态百姓战后民情与联动哀兵/骄心/常态的军帐夜话（严格校验在队与时间线）。

### 变更与重构 (Changed)
- `src/data/story.js`：`TSG.Chronicle.recordSiege` 支持 `mvpName`/`formationName`/`hpPct`/`underdogActive`/`won` 模板化生成并自动解锁 `state.dispatches`。
- `src/engine/battle.js`：记录 `state.unitStats`（`battles`/`kills`/`dmgDealt`/`dmgTaken`）与 `getBattleMVP()`；接入 `BATTLE_DUEL_LINES`（严守 ≤2 句）与官渡白马关羽斩颜良剧情杀；`isBranch` 模式全面隔离主线结算。
- `index.html`：按序同步引入 `story_assets.js`、`branch.js` 与 `chronicle_ui.js`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `governors`、`dispatches`、`unitStats`、`branchSnapshot`、`completedBranches`）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动补齐全部默认值并在 `load()` 及进入大地图时执行 `TSG.Branch.recoverIfCorrupted()` 防软锁。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 97.22% | 5.49 | 12 | 5 | 1 | 0 |
| strategist | 82.41% | 6.93 | 1 | 0 | 17 | 0 |
| epic | 75.00% | 8.59 | 0 | 1 | 17 | 0 |

**Boss 变阵触发告警（<60%）**：
- [BOSS_PHASE_SKIP] [Ch1] hulao (虎牢关) [strategist] phaseShift=40.00% win=3.33%
- [BOSS_PHASE_SKIP] [Ch1] hulao (虎牢关) [epic] phaseShift=0.00% win=0.00%

**非 PASS 异常条目（共 35 条）**：
- [Ch0] qingfeng (清风寨) [strategist/basic] win=16.67% turns=7.73 status=TOO_HARD
- [Ch0] qingfeng (清风寨) [epic/basic] win=0.00% turns=3.57 status=TOO_HARD
- [Ch0] guangzong (广宗) [epic/basic] win=0.00% turns=5.13 status=TOO_HARD
- [Ch1] sishui (汜水关) [strategist/basic] win=96.67% turns=5.37 status=TOO_EASY
- [Ch1] hulao (虎牢关) [normal/basic] win=53.33% turns=6.87 status=TOO_HARD
- [Ch1] hulao (虎牢关) [strategist/basic] win=3.33% turns=6.03 status=TOO_HARD
- [Ch1] hulao (虎牢关) [epic/basic] win=0.00% turns=5.10 status=TOO_HARD
- [Ch2] luoyang (洛阳) [strategist/basic] win=0.00% turns=6.93 status=TOO_HARD
- [Ch2] luoyang (洛阳) [epic/basic] win=0.00% turns=4.90 status=TOO_HARD
- [Ch2] xuzhou (徐州) [strategist/basic] win=100.00% turns=4.87 status=TOO_EASY
- [Ch2] xuzhou (徐州) [epic/basic] win=100.00% turns=6.67 status=TOO_EASY
- [Ch3] guandu (官渡) [strategist/basic] win=100.00% turns=5.93 status=TOO_EASY
- [Ch3] guandu (官渡) [epic/basic] win=100.00% turns=7.93 status=TOO_EASY
- [Ch3] xinye (新野) [strategist/basic] win=100.00% turns=6.57 status=TOO_EASY
- [Ch3] xinye (新野) [epic/basic] win=100.00% turns=9.63 status=TOO_EASY
- [Ch4] jiangxia (江夏) [strategist/basic] win=100.00% turns=4.97 status=TOO_EASY
- [Ch4] jiangxia (江夏) [epic/basic] win=100.00% turns=7.57 status=TOO_EASY
- [Ch4] chibi (赤壁水寨) [strategist/basic] win=100.00% turns=5.30 status=TOO_EASY
- [Ch4] chibi (赤壁水寨) [epic/basic] win=100.00% turns=8.70 status=TOO_EASY
- [Ch5] jingzhou (荆州) [strategist/basic] win=100.00% turns=4.83 status=TOO_EASY
- [Ch5] jingzhou (荆州) [epic/basic] win=100.00% turns=6.37 status=TOO_EASY
- [Ch5] chengdu (成都) [strategist/basic] win=100.00% turns=5.57 status=TOO_EASY
- [Ch5] chengdu (成都) [epic/basic] win=100.00% turns=6.67 status=TOO_EASY
- [Ch6] hanzhong (汉中) [strategist/basic] win=100.00% turns=6.60 status=TOO_EASY
- [Ch6] hanzhong (汉中) [epic/basic] win=100.00% turns=9.13 status=TOO_EASY
- [Ch6] qishan (祁山大营) [strategist/basic] win=100.00% turns=7.33 status=TOO_EASY
- [Ch6] qishan (祁山大营) [epic/basic] win=100.00% turns=10.27 status=TOO_EASY
- [Ch7] wuzhang (五丈原) [strategist/basic] win=100.00% turns=10.10 status=TOO_EASY
- [Ch7] wuzhang (五丈原) [epic/basic] win=100.00% turns=14.60 status=TOO_EASY
- [Ch7] changan (长安) [strategist/basic] win=100.00% turns=8.70 status=TOO_EASY
- [Ch7] changan (长安) [epic/basic] win=100.00% turns=11.97 status=TOO_EASY
- [Ch8] xuchang (许昌) [strategist/basic] win=100.00% turns=8.67 status=TOO_EASY
- [Ch8] xuchang (许昌) [epic/basic] win=100.00% turns=11.73 status=TOO_EASY
- [Ch9] jianye (建业·归晋行宫) [strategist/basic] win=100.00% turns=11.93 status=TOO_EASY
- [Ch9] jianye (建业·归晋行宫) [epic/basic] win=100.00% turns=17.53 status=TOO_EASY

### 完整 `tests/reports/balance_latest.csv`（54 组用例）

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
0,qingfeng,清风寨,false,normal,basic,30,100.00,6.17,8,4.00,80.36,26.87,N/A,0,PASS
0,qingfeng,清风寨,false,strategist,basic,30,16.67,7.73,14,0.50,8.00,34.37,N/A,0,TOO_HARD
0,qingfeng,清风寨,false,epic,basic,30,0.00,3.57,7,0.00,0.00,15.60,N/A,0,TOO_HARD
0,guangzong,广宗,true,normal,basic,30,100.00,4.83,7,4.97,76.43,24.73,100.00,0,PASS
0,guangzong,广宗,true,strategist,basic,30,66.67,7.33,12,2.87,38.89,35.57,100.00,0,PASS
0,guangzong,广宗,true,epic,basic,30,0.00,5.13,8,0.00,0.00,24.73,90.00,0,TOO_HARD
1,sishui,汜水关,false,normal,basic,30,100.00,3.37,4,5.00,84.83,16.77,N/A,0,WARN
1,sishui,汜水关,false,strategist,basic,30,96.67,5.37,11,4.63,70.84,26.97,N/A,0,TOO_EASY
1,sishui,汜水关,false,epic,basic,30,50.00,7.13,12,1.70,22.95,36.07,N/A,0,WARN
1,hulao,虎牢关,true,normal,basic,30,53.33,6.87,9,1.50,22.12,42.70,100.00,0,TOO_HARD
1,hulao,虎牢关,true,strategist,basic,30,3.33,6.03,8,0.07,1.12,39.87,40.00,0,TOO_HARD
1,hulao,虎牢关,true,epic,basic,30,0.00,5.10,7,0.00,0.00,32.20,0.00,0,TOO_HARD
2,luoyang,洛阳,true,normal,basic,30,96.67,7.70,11,4.13,64.28,51.73,100.00,0,PASS
2,luoyang,洛阳,true,strategist,basic,30,0.00,6.93,9,0.00,0.00,46.90,100.00,0,TOO_HARD
2,luoyang,洛阳,true,epic,basic,30,0.00,4.90,6,0.00,0.00,33.53,96.67,0,TOO_HARD
2,xuzhou,徐州,false,normal,basic,30,100.00,3.70,5,5.00,88.00,25.13,N/A,0,WARN
2,xuzhou,徐州,false,strategist,basic,30,100.00,4.87,6,5.00,84.25,35.50,N/A,0,TOO_EASY
2,xuzhou,徐州,false,epic,basic,30,100.00,6.67,10,4.80,77.55,47.80,N/A,0,TOO_EASY
3,guandu,官渡,false,normal,basic,30,100.00,4.27,5,5.00,89.57,41.67,N/A,0,PASS
3,guandu,官渡,false,strategist,basic,30,100.00,5.93,7,5.00,85.12,49.60,N/A,0,TOO_EASY
3,guandu,官渡,false,epic,basic,30,100.00,7.93,10,5.00,83.71,65.93,N/A,0,TOO_EASY
3,xinye,新野,false,normal,basic,30,100.00,4.97,6,5.00,92.53,48.23,N/A,0,PASS
3,xinye,新野,false,strategist,basic,30,100.00,6.57,8,5.00,84.30,61.23,N/A,0,TOO_EASY
3,xinye,新野,false,epic,basic,30,100.00,9.63,12,5.00,84.47,79.57,N/A,0,TOO_EASY
4,jiangxia,江夏,false,normal,basic,30,100.00,3.77,4,5.00,93.95,27.13,N/A,0,WARN
4,jiangxia,江夏,false,strategist,basic,30,100.00,4.97,8,5.00,86.90,38.47,N/A,0,TOO_EASY
4,jiangxia,江夏,false,epic,basic,30,100.00,7.57,10,5.00,83.98,52.27,N/A,0,TOO_EASY
4,chibi,赤壁水寨,true,normal,basic,30,100.00,3.87,4,5.00,90.11,27.70,100.00,0,WARN
4,chibi,赤壁水寨,true,strategist,basic,30,100.00,5.30,7,5.00,85.35,38.20,100.00,0,TOO_EASY
4,chibi,赤壁水寨,true,epic,basic,30,100.00,8.70,18,4.87,83.04,60.50,100.00,0,TOO_EASY
5,jingzhou,荆州,false,normal,basic,30,100.00,3.80,5,5.00,96.65,28.20,N/A,0,WARN
5,jingzhou,荆州,false,strategist,basic,30,100.00,4.83,6,5.00,94.31,34.03,N/A,0,TOO_EASY
5,jingzhou,荆州,false,epic,basic,30,100.00,6.37,7,5.00,88.72,44.67,N/A,0,TOO_EASY
5,chengdu,成都,false,normal,basic,30,100.00,4.37,5,5.00,99.65,28.50,N/A,0,PASS
5,chengdu,成都,false,strategist,basic,30,100.00,5.57,6,5.00,99.11,37.50,N/A,0,TOO_EASY
5,chengdu,成都,false,epic,basic,30,100.00,6.67,8,5.00,92.67,45.40,N/A,0,TOO_EASY
6,hanzhong,汉中,false,normal,basic,30,100.00,5.43,6,5.00,98.09,32.47,N/A,0,PASS
6,hanzhong,汉中,false,strategist,basic,30,100.00,6.60,7,5.00,93.51,40.53,N/A,0,TOO_EASY
6,hanzhong,汉中,false,epic,basic,30,100.00,9.13,13,5.00,87.69,53.90,N/A,0,TOO_EASY
6,qishan,祁山大营,false,normal,basic,30,100.00,5.57,7,5.00,96.39,33.70,N/A,0,PASS
6,qishan,祁山大营,false,strategist,basic,30,100.00,7.33,8,5.00,91.86,44.93,N/A,0,TOO_EASY
6,qishan,祁山大营,false,epic,basic,30,100.00,10.27,13,5.00,90.86,59.13,N/A,0,TOO_EASY
7,wuzhang,五丈原,true,normal,basic,30,100.00,7.87,9,5.00,95.74,46.20,100.00,0,PASS
7,wuzhang,五丈原,true,strategist,basic,30,100.00,10.10,12,5.00,88.95,57.73,100.00,0,TOO_EASY
7,wuzhang,五丈原,true,epic,basic,30,100.00,14.60,17,5.00,84.84,81.00,100.00,0,TOO_EASY
7,changan,长安,false,normal,basic,30,100.00,6.97,8,5.00,99.17,42.33,N/A,0,PASS
7,changan,长安,false,strategist,basic,30,100.00,8.70,10,5.00,95.94,53.50,N/A,0,TOO_EASY
7,changan,长安,false,epic,basic,30,100.00,11.97,13,5.00,88.99,70.17,N/A,0,TOO_EASY
8,xuchang,许昌,true,normal,basic,30,100.00,6.50,7,5.00,98.97,40.73,100.00,0,PASS
8,xuchang,许昌,true,strategist,basic,30,100.00,8.67,10,5.00,97.21,55.00,100.00,0,TOO_EASY
8,xuchang,许昌,true,epic,basic,30,100.00,11.73,15,5.00,96.09,69.47,100.00,0,TOO_EASY
9,jianye,建业·归晋行宫,true,normal,basic,30,100.00,8.80,10,5.00,97.80,56.97,100.00,0,PASS
9,jianye,建业·归晋行宫,true,strategist,basic,30,100.00,11.93,14,5.00,94.11,69.10,100.00,0,TOO_EASY
9,jianye,建业·归晋行宫,true,epic,basic,30,100.00,17.53,23,5.00,92.55,97.07,100.00,0,TOO_EASY
```

---

## 4. 项目云端文档索引

| 文档 | 本地镜像 | Google Doc ID | 链接 |
| --- | --- | --- | --- |
| SYNC_HUB | `docs/SYNC_HUB.md` | `1oag7fsTEbdagfzYugjlc26ucC0u0whnaMtnoG-s3hpI` | https://docs.google.com/document/d/1oag7fsTEbdagfzYugjlc26ucC0u0whnaMtnoG-s3hpI/edit |
| GDD / ROADMAP / 规范 | `docs/ROADMAP.md` | `1O6cfymVnzi7xb1ptbeiMyMI_rBRDE6PT-JZQ2tvfY0s` | https://docs.google.com/document/d/1O6cfymVnzi7xb1ptbeiMyMI_rBRDE6PT-JZQ2tvfY0s/edit |
| SPEC_01_BuffEngine | `docs/specs/buff_engine.md` | `1v8gbFi6kKtdBaWd5AT2cm43szq3S57pXcBQeqqZEkYs` | https://docs.google.com/document/d/1v8gbFi6kKtdBaWd5AT2cm43szq3S57pXcBQeqqZEkYs/edit |
| SPEC_03_CampBuffs | `docs/specs/camp_buffs.md` | `1X85QL6kM5gmc0k2UDM3Dl0EqCJ51cab6Xc4HYmLngtk` | https://docs.google.com/document/d/1X85QL6kM5gmc0k2UDM3Dl0EqCJ51cab6Xc4HYmLngtk/edit |
| SPEC_04_MouseHitbox | `docs/specs/mouse_hitbox.md` | `1oeNSaxEScPWd8u4qfjoUICzdXtq4haTlnbu4B_ysWG0` | https://docs.google.com/document/d/1oeNSaxEScPWd8u4qfjoUICzdXtq4haTlnbu4B_ysWG0/edit |
| SPEC_05_P0Fixes | `docs/specs/p0_fixes.md` | `16UpFVf0tnWyAYCf5Krz2ks0pbRN9SZGPwdXRYi1FDPY` | https://docs.google.com/document/d/16UpFVf0tnWyAYCf5Krz2ks0pbRN9SZGPwdXRYi1FDPY/edit |
| SPEC_07_AudioPolish | `docs/specs/audio_polish.md` | `1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw` | https://docs.google.com/document/d/1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw/edit |
| SPEC_08_P3ContentAndMap | `docs/specs/p3_content_map.md` | `1BGPjq4kVbkgMj3ElkZnGJRqU1vgbpzBGTO8fuE73gds` | https://docs.google.com/document/d/1BGPjq4kVbkgMj3ElkZnGJRqU1vgbpzBGTO8fuE73gds/edit |
| P3_1_StoryAssets | `docs/specs/p3_1_story_pack.md` | `12XC127Vx3FZqF-4zyOw3MTxgqaiiEvH_o-atvqANoVw` | https://docs.google.com/document/d/12XC127Vx3FZqF-4zyOw3MTxgqaiiEvH_o-atvqANoVw/edit |
| SPEC_09_MobileTouch | `docs/specs/mobile_touch.md` | `1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg` | https://docs.google.com/document/d/1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg/edit |

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：`P3-1`（叙事与文本核心升级包，`v0.12.0` / commit `1c84146`）已按 `SPEC_08_P3ContentAndMap` 与《P3-1 叙事与剧情内容资产包》完整落地、验收并提交，工作区干净，旧存档 100% 兼容。

**本次 `P3-1` 验收摘要**：
- 语法检查：11 个新增/修改 JS 文件全部 `node --check` 通过。
- 端到端断言：`P3-1 SUITE PASS`（3 色富文本、2s 竖排古卷章节卡、竹简 `[本纪]/[密信]/[史注]`、MVP 与战史长卷离屏导出 `720×746` 且 `drawImage=0`、编外太守零战斗加成、`TSG.Branch` 支线胜负恢复与防软锁 `recoverIfCorrupted` 零污染、无禁用蔑称/系统词）。
- 无头平衡回归（`--runs=30 --seed=42`，1620 场）：`[COORD CHECK] PASS (0 errors)`、全用例 `timeout=0`；`normal` `avgWin=97.22% / avgTurns=5.49`；`strategist` `avgWin=82.41% / avgTurns=6.93`；`epic` `avgWin=75.00% / avgTurns=8.59`（官渡白马关羽斩颜良剧情杀使 `guandu` 高难由 `8.13/12.83T` 降至 `5.93/7.93T`）。

**下一步计划（按「一任务一会话」推进）**：
1. `P3-2`（大地图五区古舆图色温、山脉/水系切割、三级据点易帜、地宫火把三态迷雾、驿站传送、遇敌预警/碾压、`assets/bg/*.jpg` 可选管线）
2. `P3-3`（`SPEC_07_AudioPolish` 音频打磨与 Lyria 3 静默降级）
3. `P3.5`（`SPEC_09_MobileTouch` 移动端 H5 触控可测性适配）
4. `P3-4`（全 10 章终极平衡调优，待玩法冻结后交由 Gemini 输出精确调参表）

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：IN_PROGRESS — `P3-1` DONE (`1c84146`, `v0.12.0`), next: `P3-2`
- **更新日期**：2026-12-21
- **本轮已完成**：
  - `P3-1`：落地 `src/data/story_assets.js`、`src/scenes/chronicle_ui.js`、`src/engine/branch.js`、3 色语义富文本、2s 竖排古卷章节卡、编外太守/战后民情/动态军帐夜话、官渡白马剧情杀与 `TSG.Save.normalize()` 兼容迁移。
- **已登记的云端 SPEC 文档（均已写入 `docs/gdocs_manifest.json`）**：
  - `SPEC_07_AudioPolish`：`1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw`
  - `SPEC_08_P3ContentAndMap`：`1BGPjq4kVbkgMj3ElkZnGJRqU1vgbpzBGTO8fuE73gds`（本地镜像 `docs/specs/p3_content_map.md`）
  - `P3-1 叙事与剧情内容资产包`：`12XC127Vx3FZqF-4zyOw3MTxgqaiiEvH_o-atvqANoVw`（本地镜像 `docs/specs/p3_1_story_pack.md`）
  - `SPEC_09_MobileTouch`：`1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg`
- **给 Antigravity 的下一步执行指令**：
  - 下一独立会话执行 **`P3-2`**（按 `docs/specs/p3_content_map.md` 第 3 节）→ `P3-3` → `P3.5`。
