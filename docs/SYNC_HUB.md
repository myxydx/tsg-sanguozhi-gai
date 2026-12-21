# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-21 15:29:48 UTC | **当前版本**：`v0.11.4` | **HEAD**：`bb6b1e1` | **状态**：有未提交改动（4 项）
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

### Phase 3：叙事核心、地图探索、视听与终极平衡（P1~P2，目标版本 v1.0.0）（0/4）
- [ ] **P3-1：叙事与文本核心升级包（最高差异化壁垒）**
- [ ] **P3-2：大地图、地宫探索与像素美术统一**
- [ ] **P3-3：音频基础打磨包**
- [ ] **P3-4：全 10 章数值终极平衡调优**

### Phase 4：Steam 平台发行适配（P3，目标版本 v1.1.0）（0/2）
- [ ] **P4-1：合规与打包**（原创更名避开 IP 纠纷、AI 内容如实申报、Electron/NW.js 桌面端封装 `.exe/.app`）
- [ ] **P4-2：Steam 好评标配接入**（存档迁出 `localStorage` 接入 Steam Cloud 云存档、20 项成就映射 Steam 成就、Gamepad API 适配手柄与 Steam Deck）

---

## 2. 近期提交与代码基线

```text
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

**最新版本变更（v0.11.4）**：

## [v0.11.4] - 2026-12-21

### 新增 (Added)
- 军师专属战术特质 `TSG.STRATEGIST_TRAITS` 与 `TSG.getStrategistTrait(gen)`（`src/data/generals.js`），为 10 位核心军师赋予差异化开战/施计/减伤特质（如 `wolong` 奇策、`lianhuan` 连环、`firemaster` 火帅免疫周瑜火计反灼、`zhonghu` 隐忍全军受策伤 -12%、`guicai` 鬼才、`pozhu` 破竹、`diplomat` 善辩、`benevolent` 仁望、`stubborn` 刚谋、`qilin` 洞察），并在城池编队面板展示。
- 新增 6 组 2~3 人微羁绊（`src/config.js`）：`changban_yingjie`、`dingjun_laojiang`、`shu_si_xiang`、`jiangdong_shuangbi`、`caowei_liangjiang`、`guandu_shuangxiong`。
- 新增后备武将 60% 战后经验共享与阵亡「负伤休养（`wounded`）」轮换机制（`src/engine/battle.js`、`src/engine/save.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`）：0 兵力撤退武将战后挂 `[伤]`（攻速 -15%），后备休整或住宿屋可消除；同步在战斗 HUD 与城池编队面板显示 `[伤]` 标识。

### 变更与重构 (Changed)
- `src/data/skills.js`：保持既有 9 个节点 ID（`m1..m3`、`c1..c3`、`s1..s3`）兼容旧存档，重做为改变回合规则的机制型质变节点（首回合破甲、暴击回 SP、斩敌势头、强化防御、开战护盾、自动净除、回合回 SP、天气/地形联动破防等），并更新 `getTreeBonuses` 布尔/数值聚合。
- `src/engine/battle.js`：完整接入 9 节点机制、军师特质（含 `zhonghu` 策伤减免与 `firemaster` 火计反灼免疫）、6 组微羁绊及负伤轮换结算。

### 修复 (Fixed)
- 修复 `execAttackAction` 内 `tree` 未定义导致的 `ReferenceError`（`critSpRegen` / `firstTurnTrueBreak` 改用局部 `treeAtk`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（`General` 新增布尔字段 `wounded`，默认 `false`）
- 旧存档兼容策略：`TSG.Save.normalize()` / `migrateGen(g)` 自动补齐 `g.wounded = !!g.wounded`，技能树节点沿用原 ID，100% 兼容旧档。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 97.22% | 5.56 | 12 | 5 | 1 | 0 |
| strategist | 82.41% | 7.05 | 1 | 0 | 17 | 0 |
| epic | 74.63% | 8.86 | 0 | 1 | 17 | 0 |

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
- [Ch3] guandu (官渡) [strategist/basic] win=100.00% turns=8.13 status=TOO_EASY
- [Ch3] guandu (官渡) [epic/basic] win=93.33% turns=12.83 status=TOO_EASY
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
3,guandu,官渡,false,normal,basic,30,100.00,5.60,6,5.00,83.71,51.07,N/A,0,PASS
3,guandu,官渡,false,strategist,basic,30,100.00,8.13,10,5.00,81.00,71.03,N/A,0,TOO_EASY
3,guandu,官渡,false,epic,basic,30,93.33,12.83,29,4.37,72.88,105.10,N/A,0,TOO_EASY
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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：Phase 1（P1-1~P1-3）、Phase 1.5（P1.5-1）与 Phase 2（P2-1~P2-5）已全部完成并封板（`v0.11.4` / commit `bb6b1e1`），工作区干净，旧存档 100% 兼容。

**本次重点请 Gemini 对齐（Phase 3 规格立项优先级）**：
1. **P3-1 叙事与文本核心升级包**：是否单独出 `SPEC_06` 锁定单屏 ≤45 字 / 每句 ≤20 字规范、史官竹简 `[史注]` 双视角、敌军密信、无战斗加成编外太守与《季汉列传》尾声长卷导出范围？
2. **P3-2 大地图 / 地宫与像素美术统一**：剩余 42 位武将 40×40 拼豆像素风立绘资产来源与生成策略、标题画面主视觉，以及地宫火把迷雾 / 驿站传送 / 遇敌预警条的交互规格。
3. **P3-3 音频基础打磨**：Web Audio 压限器 / 分轨音量 / 淡入淡出 + 8-bit 合成器与 Lyria 3 高清原声双音源切换的本地资产目录与 `file://` 加载约定。
4. **P3-4 全 10 章数值终极平衡**：上方已附最新 `balance_latest.csv` 全量 54 行；前 3 章高难过难（`qingfeng` / `guangzong` / `hulao` / `luoyang`），Ch3~Ch9 偏易且高难回合偏长（`wuzhang` 14.60T / `jianye` 17.53T）。请确认是否在玩法冻结后统一输出最终调参表。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：IDLE
- **更新日期**：—
- **本轮决策与优先级**：
  - （待填写）
- **新增/更新的云端 SPEC 文档（粘贴 Google Doc 链接或 ID）**：
  - （暂无）
- **给 Antigravity 的下一步执行指令**：
  - （待填写）
