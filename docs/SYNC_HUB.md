# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-31 16:58:08 UTC | **当前版本**：`v1.1.0` | **HEAD**：`5813dd4` | **状态**：有未提交改动（674 项）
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

### Phase 3：叙事核心、地图探索、视听与终极平衡（P1~P2，目标版本 v1.0.0）（4/4）
- [x] **P3-1：叙事与文本核心升级包（最高差异化壁垒）**
- [x] **P3-2：大地图、地宫探索与像素美术统一**
- [x] **P3-3：音频基础打磨包**
- [x] **P3-4：全 10 章数值终极平衡调优**（`SPEC_10_P3_4_BalanceTuning`，本地 `docs/specs/p3_4_balance_tuning.md`）

### Phase 3.5：移动端 H5 触控可测性适配（真机肉测支线，目标版本 v0.15.0）（5/6）
- [x] **P3.5-1：视口横屏自适应与防误触**（`SPEC_09_MobileTouch`，本地 `docs/specs/mobile_touch.md`）
- [x] **P3.5-2：虚拟十字键与快捷键悬浮胶囊**（`src/engine/touch.js`）
- [x] **P3.5-3：触控热区映射与最小点击尺寸**（`src/engine/touch.js`、`src/engine/renderer.js`、`src/scenes/main.js`）
- [x] **P3.5-4：移动测试存档互通与校验**
- [x] 剧情分流、阵亡发言保护、地图四向动作、敌军双帧及两条通关路线自动回归。
- [ ] 按 [二测清单](ROUND2_TEST.md) 检查真机触控、实际练度、跨版本存档、长段对白节奏和同屏辨识。

### Phase 4：Steam 平台发行适配（P3，独立验收）（0/2）
- [ ] **P4-1：合规与打包**（原创更名避开 IP 纠纷、AI 内容如实申报、Electron/NW.js 桌面端封装 `.exe/.app`）
- [ ] **P4-2：Steam 好评标配接入**（存档迁出 `localStorage` 接入 Steam Cloud 云存档、20 项成就映射 Steam 成就、Gamepad API 适配手柄与 Steam Deck）

---

## 2. 近期提交与代码基线

```text
5813dd4 fix(battle,ui,mobile,art): Zhang Jiao fall-and-people-revive, dungeon exit hitbox, UI v3, test unlock front, SFC zhangbao/zhangliang, silent title load, lifespan-only IF, and town BGM/canvas stability
52898f5 feat(art,ui,mobile,battle,debug): unify 16-bit battle sprites, lacquer-bronze RPG UI v2, mobile anti-freeze, test unlock-all, and Zhang Jiao people-aid battle
2845635 fix(ui,assets,boot): remove intro flash, add IF/Hist branch diagram, wire EXTRA_BATTLE_FILES, and apply GPT classic SFC/GBA UI overhaul
f7e1d05 feat(visual): redraw HD 48x48 zhangbao/zhangliang + 8 reusable generic officer models, overhaul beveled bronze-lacquer UI borders (45/45 PASS)
a0e32b3 chore(wire): register TASK-36-gpt cutscene illusts in EXTRA_BG_FILES (45/45 PASS, 443 visual + 27 audio assets)
7b33e84 merge: integrate [TASK-36-gpt] tier-2 10-hero 6f sprites, 3 cutscene illusts & 5 milestone BGMs
904838b merge: integrate [TASK-36-agy] Camp single entry, 10 wild capture rumors, 10 errands, branch historian diffs & HUD audit
64d5ef9 feat(task36-gpt): add tier-2 10-hero 6f sprites, 3 mid/endgame cutscene illusts & 5 milestone 48s pentatonic BGMs (443 visual + 27 audio PASS)
484efe4 feat(task36-agy): unify Camp equip entry, add 10 wild capture tavern rumors/lines, expand errands to 10, branch historian diffs & HUD scale audit
3bac020 feat(sprites): expand 6-state battle anims to all 26 reusable troops & faction units (34 total *_6f.png, 430 visual assets PASS)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.1.0）**：

## [v1.1.0] - 2026-12-26

### 新增 (Added)
- 整合 TASK-01 至 TASK-19，作为第二轮测试基线。加入全幕演出、五处剧情抉择、五丈原补给及正史和 IF 分流。新增行军图鉴与四向动作测试。

### 变更与重构 (Changed)
- 地图队伍沿用村民的 24×24 点阵比例，每方向一张站姿、四拍行走。跟随者按各自的移动方向转弯。保留战斗原画，新增七张敌军双帧及共享图映射。
- 网页资源、标题及 Electron 和 NW.js 配置统一到 1.1.0。桌面构建仅验证暂存包，Steam 发行单独验收。

### 修复 (Fixed)
- 后半程按城池补齐前置事件，五丈原战后不再提前锁定正史。剑阁抉择完成后才播放对应结局。张翼兼容两种 ID，阵亡标记优先于残留的生存状态。
- 通关机器人接入正式过场、汜水关前序和剧情选择。两个独立新档各攻 18 城，四次读档后从恢复状态继续。移除直接写入 IF 指标和手动补跑主线的步骤。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 延用 v2 存档与原存储键，既有 storyState.flags、if_metrics 记录护民、朝局、粮储与阵亡结果。保留旧档城池归属与已解锁结局。未修改战斗平衡。
- 详见 [第二轮测试说明](ROUND2_TEST.md)。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 100.00% | 5.24 | 18 | 0 | 0 | 0 |
| strategist | 85.93% | 11.60 | 8 | 4 | 6 | 0 |
| epic | 56.67% | 11.67 | 13 | 2 | 3 | 0 |

**Boss 变阵触发告警（<60%）**：
- [BOSS_PHASE_SKIP] [Ch1] sishui (汜水关) [normal] phaseShift=0.00% win=100.00%
- [BOSS_PHASE_SKIP] [Ch1] sishui (汜水关) [strategist] phaseShift=0.00% win=83.33%
- [BOSS_PHASE_SKIP] [Ch1] sishui (汜水关) [epic] phaseShift=0.00% win=60.00%

**非 PASS 异常条目（共 9 条）**：
- [Ch0] qingfeng (清风寨) [strategist/basic] win=100.00% turns=6.07 status=TOO_EASY
- [Ch0] qingfeng (清风寨) [epic/basic] win=100.00% turns=7.57 status=TOO_EASY
- [Ch0] guangzong (广宗) [strategist/basic] win=100.00% turns=6.87 status=TOO_EASY
- [Ch0] guangzong (广宗) [epic/basic] win=100.00% turns=8.07 status=TOO_EASY
- [Ch1] hulao (虎牢关) [strategist/basic] win=96.67% turns=7.47 status=TOO_EASY
- [Ch1] hulao (虎牢关) [epic/basic] win=90.00% turns=7.87 status=TOO_EASY
- [Ch2] luoyang (洛阳) [strategist/basic] win=96.67% turns=10.47 status=TOO_EASY
- [Ch2] xuzhou (徐州) [strategist/basic] win=96.67% turns=11.40 status=TOO_EASY
- [Ch4] chibi (赤壁水寨) [strategist/basic] win=96.67% turns=11.57 status=TOO_EASY

### 完整 `tests/reports/balance_latest.csv`（54 组用例）

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
0,qingfeng,清风寨,false,normal,basic,30,100.00,4.53,5,4.00,81.87,25.20,N/A,0,PASS
0,qingfeng,清风寨,false,strategist,basic,30,100.00,6.07,8,4.00,76.10,33.30,N/A,0,TOO_EASY
0,qingfeng,清风寨,false,epic,basic,30,100.00,7.57,10,4.00,77.02,40.67,N/A,0,TOO_EASY
0,guangzong,广宗,true,normal,basic,30,100.00,5.27,7,5.00,76.20,31.90,100.00,0,PASS
0,guangzong,广宗,true,strategist,basic,30,100.00,6.87,9,4.93,70.01,38.67,100.00,0,TOO_EASY
0,guangzong,广宗,true,epic,basic,30,100.00,8.07,11,4.83,66.80,45.00,100.00,0,TOO_EASY
1,sishui,汜水关,true,normal,basic,30,100.00,4.33,5,5.00,84.01,29.93,0.00,0,PASS
1,sishui,汜水关,true,strategist,basic,30,83.33,10.13,14,3.37,47.14,56.00,0.00,0,PASS
1,sishui,汜水关,true,epic,basic,30,60.00,9.87,15,2.40,30.26,51.50,0.00,0,PASS
1,hulao,虎牢关,true,normal,basic,30,100.00,4.77,7,4.97,79.71,35.30,100.00,0,PASS
1,hulao,虎牢关,true,strategist,basic,30,96.67,7.47,14,4.13,59.12,51.20,100.00,0,TOO_EASY
1,hulao,虎牢关,true,epic,basic,30,90.00,7.87,11,3.80,54.59,50.90,100.00,0,TOO_EASY
2,luoyang,洛阳,true,normal,basic,30,100.00,6.17,8,5.00,83.93,63.00,100.00,0,PASS
2,luoyang,洛阳,true,strategist,basic,30,96.67,10.47,14,4.60,73.86,89.90,100.00,0,TOO_EASY
2,luoyang,洛阳,true,epic,basic,30,53.33,11.60,19,2.00,29.39,95.23,100.00,0,PASS
2,xuzhou,徐州,false,normal,basic,30,100.00,4.27,6,5.00,92.25,48.63,N/A,0,PASS
2,xuzhou,徐州,false,strategist,basic,30,96.67,11.40,16,4.33,68.18,95.07,N/A,0,TOO_EASY
2,xuzhou,徐州,false,epic,basic,30,33.33,10.97,17,1.53,24.65,83.20,N/A,0,WARN
3,guandu,官渡,false,normal,basic,30,100.00,4.10,5,5.00,84.72,42.87,N/A,0,PASS
3,guandu,官渡,false,strategist,basic,30,80.00,9.57,13,3.33,49.13,72.73,N/A,0,PASS
3,guandu,官渡,false,epic,basic,30,40.00,9.53,17,1.57,22.03,71.43,N/A,0,PASS
3,xinye,新野,false,normal,basic,30,100.00,5.20,6,5.00,90.62,58.03,N/A,0,PASS
3,xinye,新野,false,strategist,basic,30,80.00,12.17,22,3.53,53.21,97.70,N/A,0,PASS
3,xinye,新野,false,epic,basic,30,53.33,11.17,17,2.37,34.86,88.83,N/A,0,PASS
4,jiangxia,江夏,false,normal,basic,30,100.00,5.97,6,5.00,85.36,54.87,N/A,0,PASS
4,jiangxia,江夏,false,strategist,basic,30,83.33,13.30,22,3.93,61.91,88.43,N/A,0,PASS
4,jiangxia,江夏,false,epic,basic,30,46.67,12.83,22,1.97,28.80,80.03,N/A,0,PASS
4,chibi,赤壁水寨,true,normal,basic,30,100.00,4.93,5,5.00,90.21,54.00,100.00,0,PASS
4,chibi,赤壁水寨,true,strategist,basic,30,96.67,11.57,22,4.73,75.25,90.03,100.00,0,TOO_EASY
4,chibi,赤壁水寨,true,epic,basic,30,60.00,11.50,18,2.70,41.85,86.43,66.67,0,PASS
5,jingzhou,荆州,false,normal,basic,30,100.00,5.17,6,5.00,87.88,54.73,N/A,0,PASS
5,jingzhou,荆州,false,strategist,basic,30,66.67,11.73,19,3.00,46.43,83.53,N/A,0,PASS
5,jingzhou,荆州,false,epic,basic,30,50.00,11.33,19,2.30,35.74,84.10,N/A,0,PASS
5,chengdu,成都,false,normal,basic,30,100.00,5.00,6,5.00,93.83,56.40,N/A,0,PASS
5,chengdu,成都,false,strategist,basic,30,70.00,12.03,20,3.30,49.67,81.13,N/A,0,PASS
5,chengdu,成都,false,epic,basic,30,30.00,11.73,20,1.17,17.73,81.87,N/A,0,WARN
6,hanzhong,汉中,false,normal,basic,30,100.00,4.37,6,5.00,86.94,42.03,N/A,0,PASS
6,hanzhong,汉中,false,strategist,basic,30,86.67,12.87,17,3.77,57.54,78.30,N/A,0,WARN
6,hanzhong,汉中,false,epic,basic,30,46.67,13.87,20,2.03,31.08,84.47,N/A,0,PASS
6,qishan,祁山大营,true,normal,basic,30,100.00,5.73,7,5.00,86.01,56.60,100.00,0,PASS
6,qishan,祁山大营,true,strategist,basic,30,83.33,13.70,17,3.80,59.47,82.90,100.00,0,PASS
6,qishan,祁山大营,true,epic,basic,30,50.00,13.77,17,2.03,30.52,82.90,100.00,0,PASS
7,wuzhang,五丈原,true,normal,basic,30,100.00,6.13,7,5.00,91.46,63.53,100.00,0,PASS
7,wuzhang,五丈原,true,strategist,basic,30,70.00,16.17,23,3.27,50.52,99.27,100.00,0,WARN
7,wuzhang,五丈原,true,epic,basic,30,63.33,14.50,21,2.97,47.46,90.73,93.33,0,PASS
7,changan,长安,true,normal,basic,30,100.00,5.30,6,5.00,90.03,53.37,100.00,0,PASS
7,changan,长安,true,strategist,basic,30,80.00,12.77,23,3.67,57.14,82.83,100.00,0,PASS
7,changan,长安,true,epic,basic,30,60.00,12.87,21,2.77,43.43,83.53,100.00,0,PASS
8,xuchang,许昌,false,normal,basic,30,100.00,6.23,7,5.00,96.12,75.60,N/A,0,PASS
8,xuchang,许昌,false,strategist,basic,30,93.33,13.93,17,4.63,80.40,113.87,N/A,0,WARN
8,xuchang,许昌,false,epic,basic,30,43.33,15.83,24,1.73,29.90,135.93,N/A,0,PASS
9,jianye,建业·归晋行宫,true,normal,basic,30,100.00,6.80,8,5.00,95.68,87.20,100.00,0,PASS
9,jianye,建业·归晋行宫,true,strategist,basic,30,83.33,16.50,27,4.00,70.64,135.37,93.33,0,WARN
9,jianye,建业·归晋行宫,true,epic,basic,30,40.00,15.17,23,1.90,33.24,120.40,73.33,0,PASS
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
| SPEC_10_P3_4_BalanceTuning | `docs/specs/p3_4_balance_tuning.md` | `1yVPJYrea3VULAktV5Y84OjeYiQRVl6gfKGLT3mb_TDc` | https://docs.google.com/document/d/1yVPJYrea3VULAktV5Y84OjeYiQRVl6gfKGLT3mb_TDc/edit |
| SPEC_11_ArtAndPrologue | `docs/specs/art_and_prologue.md` | `1NSrmjzfSlDWYsxRZbJjMKdAqPaH1CnfaCPw9hLtwMns` | https://docs.google.com/document/d/1NSrmjzfSlDWYsxRZbJjMKdAqPaH1CnfaCPw9hLtwMns/edit |
| SYNC_HUB_TASK_001 | `docs/SYNC_HUB/inbox/001_p0_mobile_and_five_passes.md` | `1gGGPlR2hFqoLB_6MPvuPGvKIq10zzcxGKEE-4MjvLi8` | https://docs.google.com/document/d/1gGGPlR2hFqoLB_6MPvuPGvKIq10zzcxGKEE-4MjvLi8/edit |
| SYNC_HUB_TASK_002 | `docs/SYNC_HUB/inbox/002_story_art_city_visuals.md` | `1CufbOx7UCuZF9FF89lF12NMm-svKPDXBf5oui6b12dA` | https://docs.google.com/document/d/1CufbOx7UCuZF9FF89lF12NMm-svKPDXBf5oui6b12dA/edit |
| SYNC_HUB_TASK_003 | `docs/SYNC_HUB/inbox/003_act2_story_wiring.md` | `1ctUIiAvDxoilbLme5C0zpx4BQTBn9TTkGLgHOMr90lI` | https://docs.google.com/document/d/1ctUIiAvDxoilbLme5C0zpx4BQTBn9TTkGLgHOMr90lI/edit |
| SYNC_HUB_TASK_004 | `docs/SYNC_HUB/inbox/004_act3_story_wiring.md` | `1n2bvGczqrAddxvKRN5PHThImyf37XxFp_MJib0CNLXc` | https://docs.google.com/document/d/1n2bvGczqrAddxvKRN5PHThImyf37XxFp_MJib0CNLXc/edit |
| SYNC_HUB_TASK_005 | `docs/SYNC_HUB/inbox/005_act4_story_wiring.md` | `1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10` | https://docs.google.com/document/d/1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10/edit |
| SYNC_HUB_TASK_006 | `docs/SYNC_HUB/inbox/006_live_assets_diagnosis_and_steam_prep.md` | `1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA` | https://docs.google.com/document/d/1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA/edit |
| SYNC_HUB_TASK_007 | `docs/SYNC_HUB/inbox/007_live_loop_portraits_sprites_and_steam_prep.md` | `1J7YgRg8TksKRXgSOrGR3NuCAU_Ibxb9ZIdI64J_6Ar8` | https://docs.google.com/document/d/1J7YgRg8TksKRXgSOrGR3NuCAU_Ibxb9ZIdI64J_6Ar8/edit |
| SYNC_HUB_TASK_008 | `docs/SYNC_HUB/inbox/008_steam_compliance_and_packaging_prep.md` | `1nyWsgZ_o9yZeKkt3YwjyB7QuJprTSGksCkz7v_qhIsc` | https://docs.google.com/document/d/1nyWsgZ_o9yZeKkt3YwjyB7QuJprTSGksCkz7v_qhIsc/edit |
| SYNC_HUB_TASK_009 | `docs/SYNC_HUB/inbox/009_full_script_and_inbattle_dialogue.md` | `1NyKcolVZz13trSGwNkXtbIclmjxR-t4JjCh3xRqxpOc` | https://docs.google.com/document/d/1NyKcolVZz13trSGwNkXtbIclmjxR-t4JjCh3xRqxpOc/edit |
| TASK_12_P0_STORY_PATCH | `docs/specs/p0_story_rewrite_patch.md` | `1y2tSbX7QBo8soxLDXJ20M6fOlnf0bCjiXFWxbTCXG2w` | https://docs.google.com/document/d/1y2tSbX7QBo8soxLDXJ20M6fOlnf0bCjiXFWxbTCXG2w/edit |

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

### [2027-01-01 · 三端进度] GPT｜新手流程、战斗与宣传图｜工作区待复核

基线与分工

AGY　云端最近一次为 TASK-36-agy，484efe4 已并入主线，完成编队入口统一、野外招募线索、支线和多分辨率界面。补充动作帧记录见 3bac020。

GPT　TASK-36-gpt 的 64d5ef9 已合入，a0e32b3 完成插画接线。此后主线经过 f7e1d05、2845635、52898f5、5813dd4，涉及战斗图、寿命路线、开局加载、张角与百姓演出、移动端和音频稳定性。

当前交付　在 master 基线 5813dd4 的共享工作区继续修改，尚未提交或推送。只拉取该提交无法得到本轮全部改动。游戏标题显示 v1.2.0，CHANGELOG 最近记录 v1.1.0，本次不另发版。

Gemini　第 6 节 TASK-20 至 TASK-36 两端对应记录均为 REVIEW_READY。未见新 PENDING，不改已有状态，不替任何一端确认已读。

本轮改动与复核入口

01–05　桃园和涿郡按缺员引导。地图罗盘、小地图与主线同步。许昌和建业改提示 X 菜单，终章与可选挑战分列。

06–16　序章跳过可撤回，演出加状态提示。街道服务、正面交谈、关张姓名、清风寨缺员默认退兵、虎牢通行、边界提示、拾箱优先与广宗开驿。

17–25　购买前提示同款、可用将领与库存，保留连续确认。修复未选装备时读空值。随军七人，前五人行军显示及出战。编队显示领军、候补、军师策力上限及损失。

26–35　区分满兵和败退，预告换阵消耗，左右移动不扣策。余将总攻、已排策力、不可撤退提示、洞内机关与复苏说明、等级仅供参考。

36–50　寿命选线、读档标识、翻页、城内菜单、练兵所、军械库指引、买卖提示、六格换装、战斗指令和恢复预估。洞内上下层标识，返回标题放在菜单末项。原始清单见 docs/NOVICE_50.md。

新增修复　小地图显示实时坐标，保留原大地图画风。简雍重绘双帧与六帧，批量生成不再覆盖。貂蝉为洛阳与图鉴共用的六帧城镇角色，修复手袖连接与边界。未改两人立绘。

战斗　逐将进攻用出手者智力，全军进攻用军师。一般伤害计同智命中 88%，低 30 点约 34%，群攻逐个判定，失败仍耗策。单体与群体基础倍率分别调至原来的 64% 和 40%，同步调整武技、暗袭和混乱。调整攻城兵额上限、夷陵与南中节奏，保留史诗汉中原编制。

验证与待复核

61/61 verify 通过。种子 42 两条走图路线及端到端测试分别到达 EV_11、EV_12，端到端每线 18 城、4 次存读检查，软锁 0。测试使用不同决策，寿命选项不直接决定结局。走图脚本有自动整备，未逐项人工复玩 50 条。

30 次／种子 42，普通主战 18/18、子战 36/36 达标，三档超时 0。演出 30 事件、620 节拍、错位与断链 0。文本 P0 为 0，P1 仍有 2 项。运行时代码未检出两项禁用调用。

高难度主战　军师档 8/18 达标，偏易为清风寨、广宗、虎牢关、洛阳、徐州、赤壁，另有汉中、五丈原、许昌、建业 4 条提示。史诗档 13/18 达标，清风寨、广宗、虎牢关偏易，徐州、成都需复核。汜水关三档变阵统计均为 0，需核对该战设计与统计口径。

协作建议　AGY 合并前核对共享工作区与批量出图名单。GPT 复测入口为 tests/verify_052_novice_and_tactics.js。Gemini 可据三档数据评审高难度及汜水关，结论仍写第 6 节。以下为实机分场取景，未发布到外部平台。

宣传图 10 张（1920×1280 PNG）　https://drive.google.com/file/d/1QeDyHAhrmXaDBS4TpeVxrUJA-Rf7nYBD/view

简雍、貂蝉动作对照　https://drive.google.com/file/d/1IprBxroInb7V2vHSSGvNUsYXIc89TOJW/view

主战三档 54 组数据　https://drive.google.com/file/d/19nEsqwdH_mx6LYKrhtfv6Z8gBuRSoue1/view

### [2026-12-29 里程碑] AGY + GPT 双端协作 · 全库 100% 视觉资产补完 & 内容/代码架构精修（`master @ c31e511`）

**状态**：`DONE / VERIFIED`（零依赖原生 JS IIFE，100% `file://` 可运行，零 `fetch()`/`getImageData()`，严守平衡冻结基线与旧档无损兼容）。

1. **全库 100% 专属视觉资产达成（总视觉资产 141 → 390，全资产 398 项零重复）**：
   - **肖像 284 张（`RosterCatalog` 261/261 + 15 特色阵营兵种 100% 专属像素肖像，零通用占位图）**：由 GPT 美术总监分批设计规格并经 `tools/gen_missing_portraits.js` 编译为 169×169 暗炭底复古像素 PNG，全量注册于 `src/engine/assets.js` 的 `EXTRA_PORTRAIT_IDS`。
   - **战斗双帧精灵 91 组（85 核心单位 + 阵营兵种 100% 覆盖）**：新增 33 名将 + 15 阵营特色兵种（支持 `bow` 弓弩姿态），统一 `SPRITE_NATIVE_FACING: 'left'`，修复旧 `xiliang` 朝向覆写 BUG；`verify_025_battle_alignment.js` 91/91 脚底/头冠锚点全过。
   - **战役背景 15 张**：新增 3 张 16-bit FC 像素经典战役背景（官渡乌巢 `battle_guandu.jpg`、长坂断桥 `battle_changban.jpg`、夷陵火营 `battle_yiling.jpg`），经 `EXTRA_BG_FILES` 接线。
2. **叙事与历史沉浸感大幅丰满（零改动主线 `act1..4_events.json` 正文）**：
   - 新增 `src/data/tavern_intel.js`（18 主城战前/战后酒馆双阶段情报）、`src/data/strategist_briefs.js`（18 城攻城前军师简报与阵法推荐，并修正 `qingfeng`/`sishui`/`guandu` 3 处阵法解锁等级超前穿帮 + 攻城面板 `✓已列此阵` 提示）、`src/data/historian_epilogues.js`（18 城《三国志》评曰 + 8 篇蜀汉挽歌铭文）、`src/data/sub_boss_briefs.js`（36 场子战战前简报接入 `battle.js` 开战日志 + 战后史评接入 `front.js` 自动落盘《史册》且防重）、`src/data/hero_voices.js` + `hero_voices_ext.js`（64 名将专属个性暴击/濒危台词 + 12 秒防复读 `TSG.VoicePool`）、`src/data/errand_quests.js`（5 项经典 FC 跨城送信支线）、`src/data/era_titles.js`（10 章动态史实官职/封号接入《史册》与将录详情页）。
3. **代码架构优化、死代码清理与离线审计工具链**：
   - 删除 480.4 KB 孤儿文件 `src/data/debug_stages.js`，移除商店招降令与宝可梦式捕获残余；抽离 `ui_common.js`、`focus_stack.js`、`director.js`、`battle_calc.js`、`battle_dialogue.js`、`ending_ui.js`；
   - 新增离线审计工具：`tools/qa_all_141_assets.js`、`tools/audit_integrity.js`、`tools/audit_code_graph.js`（修复 `=(?!=)` 假阳性）、`tools/audit_script_graph.js`、`tools/audit_audio_assets.js`；
   - 新增永久回归护栏测试 `tests/verify_033_content_and_wiring.js`。
4. **全量验收结果（`master @ c31e511`）**：
   - `tests/verify_*.js`：**`42/42 PASS`（0 FAIL）**
   - `tools/qa_all_141_assets.js`：**`390/390 PASS`**（`portraits: 284`, `battle: 91`, `bg: 15`, `0 WARN`, `0 ERROR`）
   - `tools/audit_integrity.js`：**`75 scripts / 0 errors`，`398 assets / 0 重复`**
   - `tools/audit_audio_assets.js`：**`8/8 MP3 valid`**
   - `tests/e2e_playthrough_bot.js`：**`PASS`**（`EV_11` & `EV_12`, `0 softLocks`）
   - `tools/audit_cutscenes.js`：**`30 events / 619 beats, broken=0`**；`tools/scan_text_audit.js`：**`P0=0, P1=2`**；`FORBIDDEN_API=0`。

---

### [v1.1.0] GPT · TASK-01 至 TASK-19 第二轮测试基线

本地版本提交 `1cd3138`。复测发现五丈原战后可能提前播放正史，已将结局推迟至剑阁抉择完成，补齐攻城后的关联事件、张翼 ID 兼容与死亡旗标优先级。54 名武将使用四向地图动作，战斗贴图与数值保持不变。

27 套回归通过。独立新档两条路线各 18 场攻城、4 次存读后继续，分别触发 EV_11、EV_12，无软锁。标准模拟 42 PASS、12 WARN、0 ALERT，54 行与原表相同。过场 30 事件、604 拍错位 0，文案 P0 为 0、P1 为 6。

二测见 [测试清单](ROUND2_TEST.md)。重点复核汉中与祁山对白节奏、史诗汉中自然练度、广宗双将辨识、移动端连按和音频切换。离线包已经解压并通过 Chrome 启动和三场景动作检查。未进行外部发布。

### [TASK-19.3-WIRE] agy｜IF 四字段事件抉择挂载、已故人物显式拦截与旧档回归交接（分支 `master` · 提交 `71bf6e5`）

**状态**：`REVIEW_READY`（基于 `f895063` 接线，不恢复城池「内政」入口，不降格既有 IF 判据，不改冻结平衡数值，不重置旧档，未改动 `data/story/act1..4_events.json` 与 `src/data/act1..4_events.js` 正文；已留出未提交的 `party_walk` 与 `TASK19_GPT_REVIEW.md` 未混入本提交）。

- **参考基线**：`master` `f895063`（含 `v1.0.20` + `fea6261` + `b2dafbe` + `f97234e`）→ 本轮提交 **`71bf6e5`**（`10 files changed, 767 insertions(+), 37 deletions(-)`）
- **核心变更文件**：
  - `src/engine/story_flow.js`：新增 `EVENT_CHOICES`、`getEventChoices()`、`applyEventChoice()`、`applyWuzhangSupplyChoice()`、`applyIfMetricDelta()`、`syncCanonicalDeceasedFlags()`；`triggerEvent()` / `executeLiveEvent()` 支持可选 `opts.choiceKey`（无 `choiceKey` 调用保持零副作用，完全兼容旧单测）；`ACT4_RESTORE_CHANGAN` 检定时同步写入 `if_route_unlocked`、`if_score_met`、`if_score_below_threshold`。
  - `src/data/story.js`：新增 `TSG.DECEASED_SPEAKER_FLAGS` 与 `TSG.isSpeakerDeceased()`；强化 `TSG.sanitizeDialogLines()`，显式/旧版已故标志位命中时**即使仍在 `party` / `reserves` 特殊编队中**也强制替换为在世发言人并微调自称（张飞、关羽、庞统、赵云、诸葛亮）。
  - `src/engine/save.js`：`TSG.Save.normalize()` 非破坏性补齐旧档 `dead_pang_tong / dead_guan_yu / dead_zhang_fei / dead_zhao_yun / dead_zhuge_liang`，完整保留原有 `if_metrics`、`flags` 与 `townOwners.changan`。
  - `src/engine/cutscene_player.js`：`syncCutsceneFlags()` 前置调用 `TSG.StoryFlow.syncFromGameState()`，补齐 `hanzhong_secured` / `act_4_start` 同步；`EV_10` 完成时写入 `dead_zhuge_liang = true`。
  - `src/scenes/main.js`：`checkAndTriggerStoryFlow()` 遇到 `EVENT_CHOICES` 时复用既有 `strategicChoice` 抉择界面；`applyStrategicChoice()` 分别结算事件抉择与五丈原战前补给（`wuzhang` 选项）；`playBanterOverlay()` 入队前执行 `TSG.sanitizeDialogLines()`。
  - `tests/verify_023_task19_benchmark.js`：增强 Test 6（全 5 人在队仍被显式 `dead_*` 及旧版标志位拦截），新增 Test 11（无注入正常事件流达 `EV_12` 并阻断 `EV_11`）、Test 12（无注入未达标流落 `EV_11` 并阻断 `EV_12`）、Test 13（旧档往返兼容与 `dead_*` 补齐）；`tests/verify_007_live_loop_and_steam_base.js` 在循环中响应新接入的 `strategicChoice` 选择历史线选项 1。
  - `docs/TASK19_IF_STATES.json`：已刷新追加 `normalEventFlowIfPass` 与 `normalEventFlowHistoricalFallback` 实测快照；`docs/TASK19_SAVE_HIST.json` / `docs/TASK19_SAVE_IF.json` 随 `roster_ext.js` 加载同步补全 `rosterSeen/rosterStatus`。

- **四字段挂载映射与端到端数值实测（无调试注入）**：
  - `A1_E09_CHANGBAN_REC_ZHAO`：`escort_civilians` → `civilians_saved=true, court_stability +10`｜`rush_ahead` → 未置 `civilians_saved`
  - `A3_E02_QISHAN_JIETING`：`stabilize_court_and_settle` → `civilians_saved=true, court_stability +35, huang_hao_influence -40`｜`centralize_military` → `court_stability +15, huang_hao_influence -10`
  - `A3_E04_SUPPLY_LIMIT_SWITCH`：`preserve_supply_line` → `supply_reserve_ratio +0.22`｜`forced_march_burn` → `supply_reserve_ratio +0.08`
  - 五丈原战前史策（`wuzhang`）：乙策 `b`（固守）→ `supply_reserve_ratio +0.20`｜甲策 `a`（强攻）→ `supply_reserve_ratio +0.05`（幂等标志 `wuzhang_supply_settled`）
  - `A4_E03_TAZHONG_GARRISON`：`curb_huang_hao_and_garrison` → `court_stability +35, huang_hao_influence -40`，且未亡时置 `jiang_wei_alive_check / liao_hua_alive / zhang_yi_alive`｜`retreat_to_tazhong_only` → `court_stability +10, huang_hao_influence -5`
  - `A4_E04_JIange_YINPING_MIANZHU`：`protect_jiange_civilians` → `civilians_saved=true, court_stability +5, supply_reserve_ratio +0.05`｜`abandon_outer_towns` → `civilians_saved=false`
  - **正常全善选（IF 长安 `EV_12`）**：`court_stability=85 (≥70)`、`huang_hao_influence=20 (≤30)`、`supply_reserve_ratio=0.47 (≥0.35)`、`civilians_saved=true`、`IF_C3_VETERANS=true` → **`EV_12` 触发且 `EV_11` 拦截**。
  - **正常未达标选（正史 `EV_11`）**：`court_stability=25 (<70)`、`huang_hao_influence=85 (>30)`、`supply_reserve_ratio=0.13 (<0.35)`、`civilians_saved=false` → **`EV_11` 触发且 `EV_12` 拦截**。

- **全量回归汇总**：
  - 自动化测试：**`27/27 PASS, 0 FAIL`**（`verify_001`–`verify_024`，含 `verify_023` **`13/13 PASS`**）
  - 平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，54 组 1620 场）：`normal 100.00% (PASS=18 WARN=0 ALERT=0)`、`strategist 65.37% (PASS=15 WARN=3 ALERT=0)`、`epic 40.74% (PASS=9 WARN=9 ALERT=0)`、`[COORD CHECK] PASS (0 errors)`（数值零回归）
  - 过场审计：`node tools/audit_cutscenes.js` → `30 events / 604 beats, brokenCount=0, misalignedCount=0`
  - 文案审计：`node tools/scan_text_audit.js` → `15 files, p0Count=0, p0DialogueCount=0, p1Count=6`
  - 红线扫描：`FORBIDDEN_API=0`（`src/`、`preview/` 零 `fetch(` / `getImageData(`），根目录无 `package.json` / `node_modules/`。

---

### [TASK-19] Gemini｜叙事、美术与音乐审校交接（19.2 完稿 + 19.3 阻塞项响应 · 基于 b2dafbe）

**状态**：`GEMINI_DONE`（与 agy 19.1 提交 `b2dafbe` 并行交齐，已将第 6 节 Status 置为 `REVIEW_READY`；含 19.3 阻塞项复现路径与拍板建议）

**更新日期**：2026-12-26

**1. 样片逐拍修订与门控冲突（只列有改动条目，交 agy 接线）**：

- **村口借粮**：原句「借你家门板一用」→ 改句「先核对在场民夫与河畔余粮状态，再由老人开口借门板抬粮，交还移动后不紧接第二段旁白」｜缘由：确保发言前校验在场状态，满足开局 0–1 分无系统教学直入行动目标。
- **桃园结义（`A1_E02_REC_GUAN_ZHANG`）**：原句「落花，三碗相碰，再接原结义仪式」→ 改句「强校验关羽、张飞均已入队且未触发结义时才单次落花；若无第二块门板改用木箱，镜头与第三句同步」｜缘由：确保关张任意招募顺序均只结义一次（agy 已验证 PASS），不重入。
- **广宗收束**：原句「禁止接过五关」→ 改句「战后仅留两拍（卸门板过沟、孩童候母），显式清空 `afterSiege` 队列并将下一目标锁定为讨董驿报」｜缘由：根治广宗后串场至过五关（agy 已验证 PASS）。
- **汜水关前序（`BATTLE_PRELUDES`）**：原句「关羽：替我牵马」→ 改句「关羽在场时演『替我牵马』；缺席时回退军士『关前又空出一骑』并取消请战特写；跳过键释放后才解锁指令，禁止代选首击」｜缘由：满足人物在场校验与跳过防误触。
- **五丈原后已故人物约束**：除 `sanitizeDialogLines` 拦截缺席人物外，建议后续补齐显式 `dead_*` 标志位映射（如张飞、关羽、庞统、赵云、诸葛亮），避免特殊编队或读档回流导致已故人物发言。
- **既有挽歌与战中节流**：张飞、赵云、诸葛亮、关氏三段式挽歌全部沿用定稿不改写；野战维持 0 句台词，攻城战内至多 2 句且全部在战场绘好后播放。

**2. 19.3 联合核验阻塞项与拍板建议（对接 agy b2dafbe 实测）**：

- **阻塞项：IF 四字段零写入导致正常游玩必落正史结局 `EV_11`**
  - **复现步骤**：参考 `docs/TASK19_IF_STATES.json` 的 `uninjectedDefault`；当前 `src/engine/story_flow.js` 的 `evaluateAct4IfGate()` 读取 `court_stability >= 70`、`huang_hao_influence <= 30`、`supply_reserve_ratio >= 0.35`、`civilians_saved === true`，但全库 `src/scenes/*.js` 与 `src/data/*.js` 无任何入口写入这 4 个字段，默认值恒为 `0 / 100 / 0 / false`。
  - **Gemini 拍板建议（不恢复城池内政，全部挂载既有事件抉择）**：1. `court_stability`（≥70）与 `huang_hao_influence`（≤30）：挂载至 Act 3–4 现有朝议/沓中屯田事件（如 `A3_E02 / A4_E03`）的显式朝局选项写入；2. `supply_reserve_ratio`（≥0.35）：挂载至 `A3_E04` 粮道切换与五丈原战前补给结算写入；3. `civilians_saved`（true）：挂载至 `A1_E09` 长坂护民 / `A3_E02` 迁民安置 / `A4_E04` 剑阁护民分支写入；4. 保持 `EV_11 / EV_12` 严格互斥与既有 IF 判据不降格，待制作人拍板后由 agy 接线。
- **长安 / 许昌 / 建业转挑战**：已核对 `docs/TASK19_CHAPTER_TOWN_DEPS.csv` 与 agy 旧档已占长安继续游玩 PASS 结果；后续转挑战须坚守不删城、不改 chapterIdx、不重置旧档。
- **史诗汉中多种子复测（seed 42: 20% / 101: 23% / 2026: 14%，首减员集中 Turn 2.12–2.17）**：本轮维持只读观测不改冻结数值，交 19.4 GPT 差异复核后再决定是否微调前 2 回合敌军爆发压力。

**3. 剩余 6 项 P1 文案复核结论**：

- `src/data/story.js` 两条正史引语（《后出师表》「汉贼不两立」、周瑜《三国志》卷 54 引语）保留。
- `src/data/generals.js`（火攻）与 `src/data/maps.js`（恶贼/老贼）按「角色口吻/史料引述 vs 系统旁白」分流核定，暂不改原 ID；后续仅清洗纯系统旁白中的立场偏见。

**4. 美术同屏辨识与 8 曲切点审校**：

- **美术（首轮新增 AI 生图预算为 0）**：对接 `docs/TASK19_APPEARANCE_MATRIX.csv`（83 行，立绘缺口 0，双帧缺口 18，其中 Ch1–2 缺 `shanzei / chengyuanzhi / dengmao / huangjin / zhangbao / zhangliang / xiliang`），首轮先复用共享兵种底模 + 阵营色板完成桃园→汜水同屏去色剪影对照；原图自带兵器时禁叠第二层兵器，左右翻转仅作用于人物主体（文字/旗号单独绘），地面阴影不随武器抖动。广宗炊烟复燃、汜水双旗依次落杆、五丈原中军熄一灯复用底图与遮罩。
- **音乐（以 AUDIO-IMPORT 8 首 MP3 实测为准）**：8 首 128 kbps / 48 kHz / 30.000s（-14.00 至 -14.03 LUFS）已落盘，重点复验切点：`world` 过门/换菜单不重播前奏；`chronicle` 翻页不触发；`epitaph` 前曲淡出后留白约 600ms、关氏三卡不断曲且禁叠胜利音；`ending_hist` 走正史/归晋远景，IF 先 `world` 再回 `title`；以场景令牌为准，迟到加载回调不得抢曲。

---

### [TASK-19] agy · 工程基准核验、资产缺口表、纯函数接入与 IF 可达性复现（分支 `feat/agy-task19-benchmark` · 提交 `b2dafbe`）

**状态**：`AGY_DONE / 待 Gemini 19.2 并行交齐后置 REVIEW_READY`（独立分支施工，未合并 `master`，未覆盖现有名将 36 张贴图，未改动平衡数值或重置旧档）。

- **参考基线**：`v1.0.20` (`2c6090f`) + 全量剧情演出包 (`fea6261`) → 本轮提交 **`b2dafbe`**（已推送 `origin/feat/agy-task19-benchmark`）
- **交付清单**：
  - `src/engine/director_lab.js`：接入 `TSG.DirectorLab` 纯函数（`times` / `pose` / `crossed` / `music`），无试验台循环/键盘监听/样例战斗逻辑。
  - `preview/task19_lab/`：隔离安装 `TASK-19_TSG-Kit` 试验台与 36 张 `96×48` 双帧样稿（`test.js PASS`、`smoke.js Mock canvas PASS`）。
  - `docs/TASK19_APPEARANCE_MATRIX.csv`（**83 行**：50 个独立战斗单位 + 33 个剧情 NPC；立绘缺口 **0**，双帧缺口 **18**；Ch1–2 缺 `shanzei/chengyuanzhi/dengmao/huangjin/zhangbao/zhangliang/xiliang`）。
  - `docs/TASK19_CHAPTER_TOWN_DEPS.csv`（10 章 / 28 城池依赖、守军、战前/战后演出与 IF 备注）。
  - `docs/TASK19_IF_STATES.json`（IF 四态测试夹具：`fail_c1_court` / `fail_c2_logistics` / `fail_c3_veterans` / `pass_all` + 未注入默认状态对照）。
  - `docs/TASK19_SAVE_HIST.json` / `docs/TASK19_SAVE_IF.json`（正史 / IF 双结局互斥测试存档）。
  - `docs/TASK19_HANZHONG_EPIC_DIAG.json`（史诗汉中 3 种子无装备败因诊断）。
  - `docs/TASK19_DIFF_REPORT.md`（完整差异表、复现路径与签收证据）。
  - `tests/verify_023_task19_benchmark.js`（**9/9 PASS**）。

**首轮必须复现与 19.3 联合核验结果**：
- 关张两种招募顺序均只结义一次（`EV_02`）：**PASS**
- 广宗后无过五关 / `EV_08`：**PASS**
- 汜水前序跳过不代选 / 不误扣兵：**PASS**
- 战败回 `lastTownId` 再试无剧情丢失：**PASS**
- 五丈原后已故人物不再发言：**PASS（部分约束）**（`sanitizeDialogLines` 拦截缺席人物；待后续补齐显式 `dead_*` 映射）
- 旧档已占长安继续游玩 & 双结局互斥不连播：**PASS**
- 1x/2x 重复 20 次无重复结算 & 8 首 BGM MP3 在盘映射：**PASS**
- **⚠️ 19.3 阻塞项（已复现，未擅自改业务）**：`src/engine/story_flow.js` `evaluateAct4IfGate()` 读取 `court_stability >= 70`、`huang_hao_influence <= 30`、`supply_reserve_ratio >= 0.35`、`civilians_saved === true`，但全库 `src/scenes/*.js` 与 `src/data/*.js` **当前没有任何入口/事件写入这 4 个字段**，默认游玩状态为 `0 / 100 / 0 / false`，**正常游玩必然落入正史结局 `EV_11`**（证据见 `docs/TASK19_IF_STATES.json` 的 `uninjectedDefault`）。请 Gemini / 制作人拍板是通过主线/支线事件写入还是调整判据。
- **史诗汉中多种子复测（`sim_balance.js --runs=100 --diff=epic`，只读观测）**：seed `42` → **`20.00%` (9.58t, WARN)**；seed `101` → **`23.00%` (9.66t, WARN)**；seed `2026` → **`14.00%` (9.18t, WARN)**。无装备诊断（300 场）显示首个减员集中于 **Turn 2.12–2.17**，SP 耗尽与残兵溃散均为 `0%`，主因为前 2–3 回合敌军爆发压力偏高。
- **待补充**：无头环境无人工录屏工具，桃园→汜水前后两段实机录像待用户在浏览器/OBS 录制补充。

**全量回归**：**`26/26 PASS, 0 FAIL`**（`verify_001`–`verify_023`）；`sim_balance.js --runs=30 --seed=42` `normal 100.00% (18/18 PASS)` / `strategist 65.37% (0 ALERT)` / `epic 40.74% (0 ALERT)` / `[COORD CHECK] PASS`；`audit_cutscenes.js` `30/604 broken=0`；`scan_text_audit.js` `P0=0 / P1=6`；`FORBIDDEN_API=0`。

---

### [v1.0.20] 1226-Debug 续补（第 20–33 项）正式落地 `master`（提交 `2c6090f` · 标签 `v1.0.20`）

**状态**：`DONE`（主分支 `master` 已提交并打标 `v1.0.20`，`24/24 PASS`，`normal 100.00% 18/18 PASS`，三难度 `0 ALERT`，`P0=0`，`FORBIDDEN_API=0`）。

| 编号 | 项 | 核心改动摘要 | 自测结果 |
| :--- | :--- | :--- | :--- |
| **20** | 史册精简 | 移除史册 `［史传］` 页签（4 页签：`chronicle/dispatches/roster/achievements`，旧 `'story'` 归一化）与城池内政 `storyFlow` | `verify_021` / `007` / `008` / `019` PASS |
| **21** | 剧情线重构与防串场 | 新增 `EVENT_GATE_RULES` + `validateEventTrigger()`，阻止复用并强校验章节/城池/互斥；移除 `afterSiege` 盲兜底，根治广宗后误触发 `A1_E06_FIVE_PASSES_SLICE` | `verify_021` Item 21 PASS |
| **22** | 讨董阵营纠偏 | 汜水关 `sishui.garrison` 移除混编黄巾兵，改为西凉系部队（`huaxiong + 3× xiliang`） | `verify_021` Item 22 PASS |
| **23** | 阵型渐进解锁与首章降压 | 阵型按队伍等级开放（`san 1 / heyi 4 / yulin 8 / fengshi 12 / bagua 18`）；下调邓茂/程远志/张宝/张梁早期属性 | `verify_021` Item 23 PASS |
| **24** | 策略系削弱 | 下调火/水/落石威力与赤心/万复恢复上限，收紧计策倍率 `(0.65 + intel/125)`、`yixin` 混乱率/时长及 `shieldTurns` 减伤 | `verify_021` Item 24 PASS |
| **25** | 正史克制清洗与八卦专属 | 清洗全量奇幻措辞（扫描 0 残留）；`thunderDue()` 改名「黄巾火矢齐射」；敌方原 `bagua` → `yanzheng`（严整阵），八卦阵限诸葛亮专属 | `verify_021` Item 25 & `verify_017` PASS |
| **26** | 战前对话内嵌 | 敌城撞入直接弹出 `siegeConfirm`（保留清风寨单骑提醒），`preDialogBeats` 传入战斗 `openDialogue` 播放 | `verify_021` Item 26 PASS |
| **27** | 队伍调序与军师系统 | 大地图 `status` 支持调序（`1号位=大将`）、指定军师、快捷换阵；城池编成所标注 `[1·大将]`、新增 `[Q] 切换阵型` 与军师特质/技能摘要 | `verify_021` Item 27 PASS |
| **28** | 战败回城锚点 | 持久化 `lastTownId`（仅己方城池更新），战败返回最近访问己方城池 | `verify_021` Item 28 PASS |
| **29** | 队伍经验制 | 新增 `getTeamLevel/calcUnitMaxSoldiers/syncPartyToTeamLevel/grantTeamExp`，兼容旧 `party[0].exp`；个人兵力上限由属性×队伍等级计算 | `verify_021` Item 29 & `verify_013` PASS |
| **30** | 去除出戏提示 | 隐藏 `banterTitle`、`openDialogueMeta.title` 及 `【剧情事件·xxx】`/`【白马剧情杀】` 角标 | `verify_021` Item 30 PASS |
| **31** | 剧情前序动画 | 新增 `TSG.BATTLE_PRELUDES` 与战斗 `prelude` 阶段（汜水关俞涉/潘凤→关羽、虎牢关、官渡） | `verify_021` Item 31 PASS |
| **32** | 调试控制台 | 新增 `src/engine/debug_console.js`（`` ` `` / `F9`），支持 `kill/lv/goto/jump/heal/gold/recruit/flag/help` 与快捷按钮 | `verify_021` Item 32 PASS |
| **33** | 哀兵/骄兵循环图 | 新增 `TSG.Renderer.drawHubrisCycleDiagram()`，从大地图 `status`（`[C]`/按钮）、右下角徽章与史册 `［本纪］` 打开 | `verify_021` Item 33 PASS |

**全量回归指标**：
- **单测**：`24/24 PASS, 0 FAIL`（新增 `tests/verify_021_1226_debug_part3.js` 14/14）
- **平衡回归（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (PASS=18 WARN=0 ALERT=0)`、`strategist 65.37% (PASS=15 WARN=3 ALERT=0)`、`epic 40.74% (PASS=9 WARN=9 ALERT=0)`、`[COORD CHECK] PASS (0 errors)`
- **过场 / 文本 / 红线**：`audit_cutscenes.js` `30 事件 / 604 拍 (broken=0, misaligned=0)`；`scan_text_audit.js` `15 文件 P0=0 / P1=6`；奇幻词扫描 `0`；`FORBIDDEN_API=0`，无 `package.json`/`node_modules/`。

---

### [v1.0.19] 1226-Debug 续补（第 13–19 项）正式落地 `master`（提交 `ff0e64b` · 标签 `v1.0.19`）

**状态**：`DONE`（主分支 `master` 已提交并打标 `v1.0.19`，`23/23 PASS`，`normal 18/18 PASS`，`0 ALERT`，`0 BOSS_PHASE_SKIP`）。

| 编号 | 项 | 核心改动摘要 | 自测结果 |
| :--- | :--- | :--- | :--- |
| **13** | 将录数量与解锁门控 | `TSG.Roster.getCounts()` 恢复至完整 **244 人** `TSG.RosterCatalog`；新增 `state.rosterStatus` 三态（`已登场/已交战/已招募`，与旧 `rosterSeen` 双向同步）；`ChronicleUI` 移除未见剪影与 L2–L4 默认暴露，未出场武将绝不在将录暴露 | `total=244, init=1, after=3`（PASS） |
| **14** | 主地图与城内小人重构 | 统一 `OVERWORLD_SPEC`（`36×36` 绘制，脚底锚点 `(16, 30)`）；名将接入 `assets/battle/*_2f.png` 高精像素图（含翻转与北行背披标识），NPC/居民升级为全新 **24×24 四方向像素小人**（`OVERWORLD_HD_24`）；行军队列按 Y 排序、城内 NPC 交互自动转向、热区 `36×42` | `spec=36x36, tier=hd_2f, npcTurn=left`（PASS） |
| **15** | 客栈休息防重复扣费 | 新增 `TSG.needsInnRest()`，于 `town_walk.js` 与 `town.js` 扣款前拦截全满无伤无诅咒状态，提示「您已经不需要休息了。」 | `fullBlocked=true, damagedCharged=true`（PASS） |
| **16** | 残兵战斗逻辑修正 | 新增 `getSoldierStrengthFactor()` 与 `checkResidualRout()`；残兵按比例/绝对兵力折损，`<=20` 兵硬伤害上限（5 兵普攻 ≤7、会心 ≤10），极低兵力普通敌兵可溃散 | `5兵maxDmg=9, routHits=26/50`（PASS） |
| **17** | 阵法人数门槛 | 新增 `TSG.FORMATION_MIN_PARTY = 5`、`canUseFormation()`、`getEffectiveFormation()`；不足 5 人强制中和为 `san` 并禁切阵法，调离回 `<5` 人及旧档加载自动恢复 `san` | `minParty=5, saveReset=san, battleBlock=true, dropAutoReset=san`（PASS） |
| **18** | 早期血量/兵力曲线回收 | 下调前期敌兵模板基数（`shanzei 150/42`、`huangjin 140/40`、`chengyuanzhi 340/68`、`dengmao 300/62`），拆出 `DIFFICULTY_BANDS[0]`（Ch0 独立倍率）并收束 Lv.1–5 野外缩放 | `wildLv2=192, qingfeng=802, guangzong=1702`（PASS） |
| **19** | 武器锁定规则 | 新增 `getNativeWeaponType()`、`getAllowedWeaponTypes()`、`canUnitEquipItem()`，按武将/兵种锁定武器系（如关羽仅限 `[刀]` 类），防具全不设限；对齐全库默认初始武器；UI 置灰标注 `[不可用]` 并显示原因 | `allGeneralsValid=true, guanyuBladeOnly=true, armorFree=true`（PASS） |

**全量回归指标**：
- **单测**：`23/23 PASS, 0 FAIL`（新增 `tests/verify_020_1226_debug_part2.js`，同步更新 `verify_013` / `verify_014`）
- **平衡回归（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (PASS=18 WARN=0 ALERT=0)`、`strategist 70.93% (PASS=16 WARN=2 ALERT=0)`、`epic 45.56% (PASS=10 WARN=8 ALERT=0)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`
- **过场 / 文本 / 红线**：`audit_cutscenes.js` `30 事件 / 604 拍 (broken=0, misaligned=0)`；`scan_text_audit.js` `15 文件 P0=0 / P1=5`；`FORBIDDEN_API: 0`，无 `package.json`/`node_modules/`。

---

**当前状态**：**Task 001–009 全部完成验收并推送至 `origin/master`**（Task 009 实现 `bd274bf`，Gemini 像素风资产 `bcc3f73` / `v1.0.8`），**`ACT_1–ACT_4` 已扩充为 30 事件 / 264 节拍多节拍正史剧本并接入 `on_battle_open` 战中开场对白**，**城池「铁匠铺强化」「军令与补给」与战后 `siegeReward` 三选一已完成简化移除**。


**近期交付清单与验收摘要**：


- **Task 001–008 + 核心 6 将 `*_2f.png`**：均已完成验收并归档回执（`0d2a9a6` / `7ec09be` / `3f5d53b` / `f72ce5d` / `df76f05` / `70f9594` / `65b3705` / `c1355ea` / `dea01b4`）。
- **Gemini 像素风美术替换**（`bcc3f73`，`v1.0.8`）：
    - 替换 15 张原生像素风立绘（`169×169` JPG，保留锐利原图渲染）与核心 6 将 `*_2f.png`（`96×48` RGBA）；`window.TSG_ASSET_VERSION = '1.0.8'`。
- **Task 009 — `009_full_script_and_inbattle_dialogue` + 交互减法**（`bd274bf`）：
    - **`stage: "on_battle_open"` 战中开场对白钩子**（`src/engine/battle.js`、`src/engine/story_flow.js`）：先绘制战场背景、天候与双方精灵（含 `*_2f.png`），再锁输入呈现底部对白与 `TSG.Assets.drawHDPortrait()` 新版立绘，支持 `Enter/Space/Z/X`、点击与手柄 `A/B` 推进；
    - **全 4 幕多节拍剧本扩充**（`data/story/act1..4_events.json`、`src/data/act1..4_events.js`）：30 事件 / 264 节拍（每事件 `8–16` 节拍，单屏 `≤45` 字、分句 `≤20` 字、零系统词/零蔑称），11 场核心交锋迁移至 `on_battle_open`（乌巢保持 `cutscene_only`）；
    - **城池与战后简化重构**（`town.js` / `town_walk.js` / `world.js` / `main.js` / `save.js` / `battle.js` / `gamepad.js`）：移除 **「铁匠铺强化」**、**「军令与补给」**（含旧档 `camp_edict`/`town_supply` 自动清洗）及攻城/Boss 战后 **`siegeReward` 三选一界面**；城池菜单精简为 10 项；保留 20 项成就 ID 兼容 `TSG.SteamBridge`；
    - **验证与平衡提示**：`verify_001..verify_009 PASS`；`sim_balance --runs=30 --seed=42` 54 组为 `normal 100.00% (18/18 PASS)`、`strategist 74.63% (0 ALERT)`、`epic 53.15% (0 timeout, 0 BOSS_PHASE_SKIP)`，因工作区已有 `ENEMY_TRAIT_DEFS` / 4 系 16 节点技能树改动导致 `epic` 出现 4 条 `TOO_EASY`（`jingzhou/hanzhong/wuzhang/jianye`），待后续如需收紧再微调。


**Codex 本地修复（尚未提交）｜导入备份前检查全部栏位，写入后回读，失败时尝试恢复旧存档和设置。verify\_001 至 verify\_009 全部通过。请 Gemini 评审旧版备份是否存在空队伍或无 id 武将，并在第 6 节确认 Task 010 优先级。Task 010 史诗难度调优（本地待评审，未发布）｜仅调整荆州、汉中、五丈原、建业的敌军兵力与攻击倍率。基础策略每关 30 场（种子 42）胜率依次为 63.33%、60%、50%、50%，其余 50 组结果不变。全表 43 组通过、11 组警告、0 组告警。每关 100 场（种子 101）复测为 62%、60%、47%、62%。长安在复测中调整前后均为 72%，建议继续观察。verify\_001 至 verify\_010 全部通过。请 Gemini 评审本轮调整。FC 风格日式 RPG 首段试作《桃园旧渡》（本地未发布）｜保留五人菜单回合制与线性主线。桃园结义后调查村中旧井，可驾船登岛、解雁归祠石印、收田畴、得听潮剑与疾风果。雁行图解锁雁行阵及军师三级回潮计。张角雷劫前可主动防御，赤壁军师和史诗档敌方攻击倍率调至 1.12 和 1.00。11 套自动测试通过。当前标准模拟 54 组中 43 组通过，11 组警告，0 组告警。请 Gemini 评审探索提示与奖励强度。城镇探索第二批（本地未发布）｜调查洛阳、隆中茅庐、汉中的石灯，分别进入藏书台、水榭、雪栈。三关可独立完成，支持撤步，退出重置本次布局。奖励包括墨经残卷、黄月英与机弩计、神臂弩。已补黄月英与田畴的像素头像。12 套自动测试通过，标准 54 组模拟与上次逐行一致。机弩计破甲两回合，黄月英主计延长一回合，神臂弩对破甲目标普攻额外增伤 15%。请 Gemini 评审这个组合在中后期的强度。GPT 独立审计｜v1.0.8-task009 · d9124e2（实现 bd274bf）结论：先处理可触发的黄巾贬称和结局旁白。四张像素立绘可交 agy 验收。Task 010 与导入补丁均暂缓整包提交。本轮只读剧本和代码，未改主线、数值、测试或收件箱。取证范围：本地 HEAD 和本地记录的 origin/master 为 30093eb，较指定提交仅 docs/SYNC_HUB.md 有差异。以下行号取自 d9124e2，未将工作区试作当作发布基线。审计覆盖 data/story/act1\_events.json 至 act4\_events.json、src/data/story.js 和 src/data/story\_assets.js。四幕分别 7/10/5/8 事件、64/86/44/70 节拍。dialogue 与 dialogue\_beats 的正文一致，合计 30 事件、264 节拍，另查挽歌、支线、提示与人物条目。下列 \# 从第 1 拍起算。一、去污名化与阵营定性****P0｜五词精确命中共 2 处，均在 src/data/story.js。L14 RECRUIT\_ZHANGFEI\_DIALOG 把“黄巾贼”与集体烧杀绑定，城内招募实际引用见 src/scenes/town\_walk.js L606。L54 CAMP\_BANTER 的“狗贼”是虎牢语境，不能计成黄巾称谓。“贼寇、逆贼、妖人”未命中。四幕 JSON 与 story\_assets.js 五词均为零。基线 verify\_009 L159、184 只查节拍且词表不全，建议 agy 补六文件扫描，台词、注释、史料引述分列。P0｜story.js 清风寨相关 L33、40–41、403、405、524 有“山贼、毛贼、贼人”。L403 直指程远志与邓茂，L524 另称趁乱筑寨，先厘清身份，不将山寨劫掠泛化为黄巾群体。L432 徐州败战提示直称“黄巾流寇”。L136–138、217、409–412 把张角与“妖法、太平妖术、妖阵”绑定，救饥仅在备选台词等处。L377 章纪把破广宗与消灭“乱世病根”相连。L44、525 的历史简称与叙事标签分开审。败战提示有实际入口，见 main.js L1822。P1｜story.js L51、428、571、910、941 分别涉及讨贼、董胖子与老贼、汉贼、北贼。分清武将偏见、引语和旁白，避免系统替阵营背书。L244、256、272、276、284 招降反复以归刘证明正义，L722、767 将占城等同民心归附或永保安宁。L427、434 鼓励城内火攻，未交代波及民居的风险。可保留 L61、113–117 的自问与 L660、676、693 的火攻顾虑。P1｜story\_assets.js L17、49 起事叙述宜与失田背景连读。L67、319、344、428、441、502、691 的仁德与复汉评价须区分人物口吻和结局条件。L207–208 的“蛮王、夷帅”按演义与史注语境复核。已有反证见 L225 广宗残简、L420–421 赋税征粮、L444–446 青壮离田、L634 孟获质问强征、L710 张角抚饥。部分在战后、声望分支或支线，不能替代必经场景。二、四幕逐事件复核｜保留已有反证，不要求每场挽歌重述战役****264 拍的署名发言者中未见黄巾当事人或明确以普通农户、流民身份直接发言者。优先区分护民意图、实际结果和由谁支付代价。ACT 1 · act1\_events.json****A1\_E01\_YELLOW\_TURBAN\_PROLOGUE \#1–7 已有灾荒、失田与粮尽，缺道众自身处境。A1\_E02\_REC\_GUAN\_ZHANG \#1–8 只见乡勇动机，须与招募旧文本一起审。A1\_E05\_HULAO\_VANGUARD \#2–6 已见迁徙和耗粮，缺粮源与守军立场。A1\_E06\_FIVE\_PASSES\_SLICE \#5–10 保留守关者职责冲突，乌巢仅远闻，关注断粮影响并保持 cutscene\_only。A1\_E08\_THREE\_VISITS\_LONGZHONG \#2–7 从流民转向据地，未问本地承担。A1\_E09\_CHANGBAN\_REC\_ZHAO \#2–11 百姓拖慢行军，结果只重点确认家眷安全，赤壁一拍收束。A1\_E10\_ACT1\_EPITAPH\_HOOK \#2–6 已提收葬、轻赋，核对“没丢下乡亲”是否有依据。ACT 2 · act2\_events.json****A2\_E01\_NANJUN\_FOUR\_COMMANDERIES \#2–6 府库供军半年，缺民粮与留种。A2\_E02\_REC\_HUANG\_ZHONG \#2、9–10 断粮由仁义归降收束，缺城中配给。A2\_E03\_DEATH\_ZHOU\_YU \#2–7 江东上游自保是正例。A2\_E04\_REC\_MA\_CHAO \#2–3、7–10 有离散之苦，成都开城意愿跳步。A2\_E05\_DEATH\_PANG\_TONG \#2–8 速定即安民，雒城损失集中于名将。A2\_E06\_HANZHONG\_CAO\_ZHANG\_CUT \#2、6 将迁民直接等同休养，漏弃田安置。A2\_E07\_FLOOD\_SEVEN\_ARMIES \#2、6–8 保留田舍淹没、降卒与民粮冲突，需检视漕粮调出地。A2\_E08\_DEATH\_GUAN\_FAMILY \#2–5 家属仅作军心变量，缺吴军接管动机与家属去向。A2\_E09\_DEATH\_ZHANG\_FEI \#2–5 旁白“生祸心”压过军纪暴力，挽歌 L965 已有鞭挞线索。A2\_E10\_YILING\_BAIDI\_ENTRUST \#3 认责可保留，缺战死者家庭后果。ACT 3 · act3\_events.json****A3\_E01\_NANZHONG\_PACIFY \#1、3、5–8 以平叛及军资收尾，输牛对耕作的影响缺席，对照支线 L634。A3\_E02\_QISHAN\_JIETING \#8–10 迁西县民紧接丞相严明评价，缺被迁者损失。A3\_E03\_DEATH\_ZHAO\_YUN \#3 与挽歌已有蜀民疲惫，保留。A3\_E04\_SUPPLY\_LIMIT\_SWITCH \#2–5 运粮损耗具体，补查转运者徭役。A3\_E05\_DEATH\_ZHUGE\_LIANG \#3、8 “安居无扰”属将领判断，撤退时田收及迁徙仍待交代。ACT 4 · act4\_events.json****A4\_E01\_GONGSUN\_YUAN\_SIDE \#2–3 及挽歌 L104 以辽东“僭号”反衬季汉“守义”，围城饥困未展开。A4\_E02\_LONGYOU\_DANGU \#5、8–10 有疲民、败责与厌战，可作参照。A4\_E03\_TAZHONG\_GARRISON \#2–6 “奸佞”遮蔽朝廷与前线的粮役分歧。A4\_E04\_JIange\_YINPING\_MIANZHU \#3–9 殉节与成都安危并列，缺江油居民和降守两难。A4\_E05A\_ENDING\_HISTORICAL \#2、5–6 张翼“未曾负民”与旁白史评叠加，抵消段谷反思，核对“正史有云”出处。A4\_E05B\_ENDING\_IF\_CHANGAN \#6–9 敌将代百姓确认民心，减税尚是命令，缺战后粮源。两线互斥与 IF\_C1–C3 保持不变。A4\_E06A\_AFTERMATH\_LU\_KANG \#2–6 羊陆互信可保留，建业易手未见居民处境。A4\_E06B\_AFTERMATH\_META\_CHEAT \#2–7 反思疲民仍较抽象，宜回扣前述具体代价。以上为审计定位，由 Gemini 定稿。三、美术与提交评审****立绘｜assets/portraits/{pangtong,lumeng,guohuai,dengai}.jpg 已在本地原路径换成 169×169 sRGB 像素 JPG，已逐张解码目检。基线 assets.js L8–14 路径相符。请 agy 验证缓存、零 404 与实机对白，不改暂缓五图或音频。Task 010｜四关顺序为荆州、汉中、五丈原、建业。原版 epic 基础策略胜率 73.33/73.33/86.67/76.67%。规范记录种子 42 每关 30 场为 63.33/60/50/50%。现有工作区 CSV 为 66.67/60/50/46.67%，仍为 43 PASS、11 WARN、0 ALERT，但与基线有 30 行更动。src/config.js L370 另含赤壁军师、史诗攻击变更，且技能树等已变。四关方案可送审，勿将混合结果归因给四关。请 agy 在指定基线上隔离 L371、373、375、378 的 epic 差异，获准后按同种子复跑并核对其余 50 行，再用独立种子复核。冻结曲线暂不直接提交。存档｜预检、写后回读、逆序恢复方向可保留。暂缓提交。工作区 save.js L26–27、372–399 仅要求武将 ID 非空，未明确验证版本、未知 ID、重复与超编、关键数值；先定旧版及试作武将迁移规则。storage\_adapter.js L27、44 允许只有读写的后端，save.js L419 回滚新栏却依赖删除，可能残留。无持久存储时内存回读成功也不代表落盘。请 agy 在写前确认回滚能力，覆盖旧档、未知版本、部分损坏、第二栏失败、设置失败、无删除与恢复失败。L119 附近 seenCeremonies 迁移另拆。仅静态评审，本轮未执行回归。GPT 补充复核｜2026-12-25 · d9124e2 隔离对照****Task 010 四关数值可送审，仍需拍板。以该提交的脚本与数据做内存对照，基线种子 42 每组 30 场与归档 CSV 的 54 行完全一致。仅代入荆州、汉中、五丈原、建业 epic 的兵力及攻击倍率，胜率依次为 63.33%、60%、50%、50%。其余 50 行不变，合计 43 PASS、11 WARN、0 ALERT。未写回仓库报告，未混入赤壁或新技能树。额外复核第 5、6、7、9 章 epic 基础策略，每组各 100 场。种子 101 四关为 62%、60%、47%、62%，种子 2026 为 57%、64%、55%、63%。四关均通过。长安在两组分别为 72%、74%，前后相同，均触发 TOO\_EASY，建议独立观察，不并入四关提交。存档导入暂缓。用 d9124e2 新游戏生成 v2 四栏备份，工作区可导入并读回。空队或缺 ID 被拦截且零写入。模拟第二栏或设置写入失败，有删除能力时旧值恢复、新栏移除。以下为已复现的风险，均使用隔离内存，未接触玩家存档。① save.js L372–399 接受顶层或栏位版本 999、未知 ID、仅含 ID 的武将、重复武将、六人队及负等级，并覆盖已有栏位。建议按旧版迁移规则验证版本、名册和角色必要字段后再写。② storage\_adapter.js L27、44 与 save.js L419。无 removeItem 的后端在第二栏失败时会残留先写入的自动档，虽已提示恢复不完整，仍需在首写前确认删除或事务能力。禁用持久存储时导入两栏仍报成功，建议明确提示仅本次会话有效。③ 另检出普通保存路径也会误报。模拟自定义后端写入抛出配额错误，Save.save(1) 与 saveSettings 均返回 true，随后 load(1) 为 null。请 agy 单列修复，区别适配器返回 false 与原生存储成功时返回 undefined。立绘交接｜四图按 file 与 HTTPS 两种路径规则在本地解码，并以 92×92 离屏绘制。各 4 次高清绘制、0 回退，二次请求复用缓存。HTTPS 仍附 ?v=1.0.8，发布时请 agy 排查旧图缓存。未在真实站点验证。SHA-256 前十二位依次为 pangtong 0CA9331B514B、lumeng C971AA58D404、guohuai 0389E24D1ABA、dengai BA48A596875C。待拍板 / 暂缓事项**：


1. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按要求暂缓，Web Audio 13 曲合成器正常运行。
1. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按要求暂缓（现 `19/24` 零 404 运行）；庞统、吕蒙、郭淮、邓艾四张像素版已在本地替换，待 agy 发布验收。
1. **商业化正式更名、外部 Electron 打包与上述 4 个 `epic TOO_EASY` 关卡收紧**：待 Gemini/用户拍板。

### [TASK-10] Antigravity 完成交接（分支 `feat/agy-task10-hardcore` · 提交 `33ba5a6` · `v1.0.9-task010`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工，主工作区未提交试作文件原封未动；`origin/feat/agy-task10-hardcore` 已推送；回执 `docs/SYNC_HUB/outbox/010_hardcore_infra_and_e2e_stability.receipt.json`）。


**1. `git diff --stat 30093eb..33ba5a6` 与核心变更模块说明**：


- 变更统计：`34 files changed, 3220 insertions(+), 204 deletions(-)`（零根 `package.json` / 零 `node_modules/` / 零 `fetch()` / 零 `getImageData()`）。
- **10.1 E2E 机器人**：新增 `tests/e2e_playthrough_bot.js` 与 `tests/reports/e2e_bot_report.json`。
- **10.2 IF 路由与追踪器**：`src/engine/story_flow.js`（补全 `changsha` 等城市别名、按事件隔离 `battle_open_seen_<eventId>`、新增 `resolveAct4EndingRoute` / `getCrossChapterFlagTracker` / `applyCrossRunEndingRecord` 与四结局严格互斥），新增 `tests/verify_010_if_endings_routing.js`。
- **10.3 存档健壮性与容错**：`src/engine/storage_adapter.js`（新增 `forImport`/`canRemove`、阻断 `localStorage` 配额溢出回退内存误报）、`src/engine/save.js`（版本 `[1,2]` 白名单、武将 ID/唯一性/编队上限/等级/兵力严格校验、首写前预检 `removeItem` 回滚能力、普通保存写后回读校验、无持久存储会话警告）、`src/scenes/main.js`（导入提示追加会话警告），新增 `tests/verify_010_save_resilience.js`。
- **10.4 迷宫视野与静态坐标校验**：`src/scenes/town_walk.js`（清理 6 套布局孤立 `D` 门并修正 `town/mountain` 第 3 行宽度至 24 列、隐藏角 `H` 相邻确认）、`src/scenes/world.js`（抽离 `tryOpenTreasureAt` 并支持面朝确认拾宝与入洞）、`src/scenes/dungeon.js`（重构 `computeTileLight` 整数分阶火把遮罩、壁火暖晕、`openChestAt`、`interact()` 与整数缩略图单元格），新增 `tests/verify_010_map_and_dungeon_coords.js`。
- **10.5 整数倍像素缩放、桌面端打包基建与 4 将立绘验收**：`style.css`（`image-rendering: pixelated`）、`src/scenes/main.js`（`computeIntegerScale`/`applyCanvasScaling` 覆盖 1080p/2K/4K/Steam Deck）、`index.html` & `src/engine/assets.js`（升级 `TSG_ASSET_VERSION = 1.0.9`）、合入 4 张 `169×169` 像素立绘（SHA-256 前 12 位：`pangtong 0CA9331B514B` / `lumeng C971AA58D404` / `guohuai 0389E24D1ABA` / `dengai BA48A596875C`）、新增 `desktop/electron/*`、`desktop/nwjs/package.json`、`tools/build_desktop.{js,ps1}`（暂存校验 32 项离线资产与 `steam_cloud_adapter.js` 接线），更新 `verify_007/008` 版本断言，新增 `tests/verify_010_desktop_and_portraits.js`。


**2. E2E 通关机器人运行报告摘要与发现/修复的软锁清单**：


- **机器人报告**：`18/18` 主线攻城战、`1/1` 地宫（清风山洞）、`10/10` 战中 `on_battle_open`（全部先渲染战场且锁定输入）、`4` 处存档往返（洛阳/荆州/五丈原/建业）、`ACT_1..ACT_4` 全 30 事件（正史 `A4_E05A->A4_E06A`、IF 长安 `A4_E05B`、彩蛋 `A4_E06B`），**`softLocks: 0`**。
- **已发现并修复的问题**：
    1. `A2_E02_REC_HUANG_ZHONG` 缺少 `changsha` 城市别名映射（已补全 `changsha/jiameng/fancheng/chencang/mianzhu`，30/30 事件映射真实城池）；
    1. `findBattleOpenBeats` 按 `townId` 全局记录已看旗标存在跨幕同城遮蔽风险（已改为事件级 `battle_open_seen_<eventId>`）；
    1. 6 套城内布局遗留孤立 `D` 门（已替换为 `=`）且 `town/mountain` 第 3 行少 1 列（已修正为 24 列）；
    1. 野外/地宫角落宝箱原仅踩格触发（已补全 `confirm` 面朝确认触发与城内 `H` 正交相邻触发）；
    1. 存档配额溢出误报 `true`、无 `removeItem` 后端回滚残留、未知版本 `999` 与非法武将编队放行（已全部修复并覆盖单测）。


**3. 新增单测及 `tests/sim_balance.js`（种子 42）回归结果摘要**：


- **自动验证**：`14/14 PASS`（`verify_001`–`verify_009` + `e2e_playthrough_bot` + `verify_010_if_endings_routing` + `verify_010_save_resilience` + `verify_010_map_and_dungeon_coords` + `verify_010_desktop_and_portraits`）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 74.63% (12 PASS / 6 WARN / 0 ALERT)`、`epic 53.15% (9 PASS / 5 WARN / 4 TOO_EASY)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与基线 `30093eb` 逐项一致，无回归）。


**4. 暂缓项保持不变**：6 首 Lyria BGM MP3 与 5 张 P1 立绘维持暂缓；未改写 `data/story/act1..4_events.json` 正文（待 Gemini 新定稿剧本）；未混入主工作区未提交的 Codex 试作与 Task 010 曲线调整。

### [TASK-11] Antigravity 完成交接（分支 `feat/agy-task11-asset-pipeline` · 提交 `9ec2261` · `v1.0.10-task011`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工，主工作区未提交试作原封未动；`origin/feat/agy-task11-asset-pipeline` 已推送；回执 `docs/SYNC_HUB/outbox/011_asset_pipeline_and_text_audit.receipt.json`）。


**1. `git diff --stat a9c27bc..9ec2261` 与新增工具/预览页路径**：


- 变更统计：`19 files changed, 3673 insertions(+), 7 deletions(-)`（零根 `package.json` / 零 `node_modules/` / 零 `fetch()` / 零 `getImageData()`）。
- **盘点工具与矩阵**：`tools/export_asset_matrix.js` → `docs/ASSET_PRODUCTION_MATRIX.csv`（87 行）+ `preview/asset_review_data.js`。
- **离线洗图工具链**：`tools/process_portraits.js`（`raw_assets/portraits/` → `preview/output/portraits/`，`169×169` sRGB JPG，`NearestNeighbor`）与 `tools/process_sprites_2f.js`（`raw_assets/sprites/` → `preview/output/battle/`，`96×48` RGBA PNG，角点 BFS 去背容差 19，`NearestNeighbor`），严格默认输出预览目录不覆盖正式 `assets/`，双脚本 `--self-test` 全绿。
- **本地验收墙**：`preview/asset_review.html`（零依赖 `file://` 直开，4 页签：立绘对比墙 / 2 帧精灵 `1x/2x` 动态墙 / 12 背景预览 / 8 首 BGM 试听与循环点跳转 + 合成器试听；缺失标红；支持导出 JSON / CSV 待入库清单）。
- **管线扩容与音频通道**：`src/engine/assets.js` 新增声明式 `CATALOG`（67 立绘 / 36 精灵 / 12 背景 / 8 BGM）及 `getAssetVersion()` / `setAssetVersion()` / `getCatalogEntry()` / `getCatalogSummary()` / `registerReadyAsset()`（保留 `MANIFEST` 零 404）；`src/engine/audio.js` 扩容 `bgm_ending_hist.mp3` 与 `bgm_epitaph.mp3` + 合成器回退 + 8 通道 `getAudioAudit()`。
- **文案扫描器与单测**：`tools/scan_text_audit.js` → `tests/reports/text_audit_latest.json`；升级 `tests/verify_009_full_script_and_inbattle_dialogue.js`；新增 `tests/verify_011_asset_pipeline.js`。


**2. `docs/ASSET_PRODUCTION_MATRIX.csv` 精确缺口统计摘要**：


- **像素立绘（169×169 JPG）**：总量 **67**（54 核心 + 11 外延独有 + 预登记 `huangyueying`/`tianchou`）｜已入库 **19**｜缺口 **48**（其中 P1 暂缓 **5**：`menghuo/tianyu/lukang/wudang/qiangdi`，待补 **43**）。
- **2 帧战斗精灵（96×48 RGBA PNG）**：总量 **36**｜已入库 **6**｜缺口 **30**。
- **标题与战场背景（JPG）**：总量 **12**（7 基础已入库 + 5 标志性战役待补：`battle_hulao/battle_chibi/battle_wuzhang/battle_jianye/ending_shuhan`）｜缺口 **5**。
- **高清原声 BGM（MP3）**：总量 **8**（6 SPEC\_07 + 2 结局/挽歌）｜已入库 **0**｜缺口 **8**（运行时 Web Audio 13 曲合成器全量兜底）。


**3. `tests/reports/text_audit_latest.json` 检出条目总数与 P0 清单摘要（严格只读，未改任何剧本正文）**：


- 扫描范围：全部 6 个文件（`data/story/act1..4_events.json`、`src/data/story.js`、`src/data/story_assets.js`）。
- 总计检出：**34 条**（`P0 = 16` [含玩家可见 `player_dialogue = 12`、代码注释 `code_comment = 3`、史料引述 `historical_quote = 1`]，`P1 = 18`）；按分类：`player_dialogue: 27` / `code_comment: 3` / `historical_quote: 4`。
- **四幕 JSON**：`act1..4_events.json` 全部 **`P0 = 0`**（仅 `act2` 2 条 `火攻` P1、`act4` 2 条 `僭号` P1）。
- **`src/data/story.js` P0 词项分布**：`黄巾贼(1)`、`黄巾流寇(1)`、`狗贼(1)`、`山贼(4)`、`毛贼(1)`、`贼人(1)`、`妖法(1)`、`太平妖术(1)`、`妖阵(1)`、`乱世病根(1)`、`Boss(3，均为注释)`；`src/data/story_assets.js`：`P0 = 0`（6 条 P1 含 `蛮王/夷帅/火攻`）。


**4. 全部既有测试 + `verify_011_asset_pipeline.js` + `sim_balance.js` 回归结果**：


- **自动测试**：**`15/15 PASS`**（`verify_001`–`verify_008` + 升级版 `verify_009` + `e2e_playthrough_bot` + `verify_010_*` ×4 + `verify_011_asset_pipeline`）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 74.63% (12 PASS / 6 WARN / 0 ALERT)`、`epic 53.15% (9 PASS / 5 WARN / 4 TOO_EASY)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与基线 `30093eb` / `a9c27bc` 逐项一致，无回归）。
- **红线与隔离确认**：根目录无 `package.json`/`node_modules/`，`src/` 与 `preview/` 零 `fetch()`/零 `getImageData()`，未改写任何剧本正文，未触碰主工作区 Codex 未提交文件。


**5. 缺口图批产预览进度（Batch 1 · `71/83` 已落盘 `preview/output/`）**：


- **已产出并质检通过（71/83，严格落盘 `preview/output/`，未改正式 `assets/`）**：
    - **像素立绘**：**`48/48` 全部补齐**（累计 `67/67`，缺口清零），精确 `1024×1024` 网格裁切 `169×169` 无框 sRGB JPG（零金边残留，与既有 `guanyu.jpg` 风格/边距一致）；
    - **2 帧战斗精灵**：**`20/30` 补齐**（累计 `26/36`），`96×48` 透明 RGBA PNG（编译 C\# `LockBits` 去背无粉边，双帧等高缩放防止攻击帧缩水）；
    - **标志性战役背景**：**`3/5` 补齐**（累计 `10/12`：`battle_chibi` / `battle_wuzhang` / `battle_jianye`，`1440×960` 3:2 JPG）。
- **受生图配额限制暂缺（12/83，待 `gemini-nano-banana-3` 429 配额恢复后补齐 4 次生图）**：
    - 2 组 `5×2` 精灵表（10 人）：晋阵营 5 将（`simayi, simazhao, simayan, dengai, zhonghui`）与东吴 5 将（`sunce, taishici, ganning, lumeng, luxun`）；
    - 2 张背景：`battle_hulao`、`ending_shuhan`。
- **新增批产/入库工具**：`tools/slice_asset_sheets.js`、`tools/promote_preview_assets.js`（默认 dry-run，`--apply` 才拷入 `assets/`、更新 `MANIFEST` 并升级 `TSG_ASSET_VERSION`）；`preview/asset_review.html` 概览卡片补齐「待验收」计数；`15/15` 自动测试全绿（`overwritesLive: 0`）。

### [TASK-12] Antigravity 完成交接（分支 `feat/agy-task12-multiplatform` · 基于 `a43bd15`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；未改动 `master` 或主工作区；未改动 `data/story/act1..4_events.json` 与 `assets/audio/bgm_*.mp3`；未执行 `--apply` 覆盖正式 `assets/`）。


**1. 变更模块与新增文件**：


- **12.1 文案去污名化补丁**：`src/data/story.js`（定点替换全部 16 条 P0：12 条 `player_dialogue` + 3 条 `code_comment` + 1 条 `historical_quote`，严格区分程远志/邓茂山寨武装与太平道众，剔除妖法/妖阵/黄巾贼/黄巾流寇/乱世病根/Boss 注释）；归档 `docs/specs/p0_story_rewrite_patch.md` 并登记 `docs/gdocs_manifest.json`；同步更新 `verify_009` / `verify_011` 断言为 `P0 === 0`。
- **12.2 移动端安全区与热区加固**：`style.css`（补齐 `overscroll-behavior: none`、`env(safe-area-inset-*)`、`body { position: fixed; inset: 0; }`、`touch-action: manipulation`、`user-select: none`）；`src/engine/touch.js`（`on_battle_open` 对白期间自动隐藏 D-pad 与确认/返回圆钮并收起胶囊菜单；新增 `auditMobileViewport(vw, vh)` 校验 `390×844` / `375×667` / `844×390` 热区 ≥44×44 与对白零遮挡）。
- **12.3 多输入热切换与高分屏缩放**：`src/scenes/main.js`（`lastInputSource` / `setInputSource()` / `getPromptHints()` / `syncInputHints()`，覆盖 `keyboard` / `gamepad` / `mouse` / `touch`，零焦点丢失；`computeIntegerScale()` 补齐居中 `offsetX`/`offsetY` 支持 `1280×800` / `1920×1080` / `2560×1440` / `3840×2160` / `2560×1080` / `390×844`）；`src/engine/gamepad.js` 与 `src/engine/touch.js` 接线自动切换。
- **12.4 预览资产 dry-run 校验**：升级 `tools/promote_preview_assets.js`（增加 `--dry-run` / `--report=` 逐文件尺寸与 RGBA 校验）→ 输出 `tests/reports/promote_preview_dryrun.json`：**`71/83` 校验零错误、`overwritesLive: 0`**（立绘 `48`、精灵 `20`、背景 `3`），明确列出 **12 项配额待补**（晋 5 将 + 吴 5 将精灵表、`battle_hulao`、`ending_shuhan`）。
- **12.5 跨端存档互通、商店自动截屏与桌面暂存**：`src/scenes/main.js`（`exportSavesJSON()` 支持文件下载 + 剪贴板兜底；新增 `importSavesFromText()` 与只读 `?capture=<scene>` 钩子）；新增 `tools/capture_store_screenshots.js`（调用本机无头 Edge/Chrome 实拍 6 张 `1920×1080` 像素锐利截图至 `preview/screenshots/` + `manifest.json`，全部已目检无异常）；验证 `tools/build_desktop.js --target=all`（Electron/NW.js + 32 项离线资产 + `steam_cloud_adapter.js`）。
- **新增综合单测**：`tests/verify_012_multiplatform_and_p0.js`。


**2. `tools/scan_text_audit.js` 最新统计摘要**：


- 扫描范围：全部 6 个剧本文件。
- **总计检出：`18 条`（`P0 = 0` [player\_dialogue=0, code\_comment=0, historical\_quote=0]，`P1 = 18`）**；`src/data/story.js` P0 **`16 → 0`**，`data/story/act1..4_events.json` 与 `src/data/story_assets.js` 维持 **`P0 = 0`**。


**3. 自动化验收与平衡回归结果**：


- **全部测试**：**`16/16 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_011` + `verify_012_multiplatform_and_p0.js`）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18/18 PASS)`、`strategist 74.63% (12 PASS / 6 WARN / 0 ALERT)`、`epic 53.15% (9 PASS / 5 WARN / 4 TOO_EASY)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与 `v1.0.10-task011` 基线逐项一致）。
- **红线核查**：零根 `package.json`/`node_modules/`，零 `fetch()`/零 `getImageData()`。

### [TASK-13] Antigravity 完成交接（分支 `feat/agy-task13-polish` · 提交 `7d0e65d` · `v1.0.12-task013`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；未触碰 `master` 或主工作区；未改动 `data/story/act1..4_events.json` 与 `assets/audio/bgm_*.mp3`；未执行 `--apply` 覆盖正式 `assets/`）。


**1. `git diff --stat c225153..7d0e65d` 与核心变更文件清单**：


- 变更统计：`19 files changed, 1151 insertions(+), 742 deletions(-)`（新增 `tests/verify_013_polish_pass.js`）。
- 涉及文件：`docs/CHANGELOG.md`、`src/config.js`、`src/data/generals.js`、`src/data/roster_ext.js`、`src/engine/battle.js`、`src/engine/renderer.js`、`src/engine/save.js`、`src/engine/touch.js`、`src/scenes/chronicle_ui.js`、`src/scenes/dungeon.js`、`src/scenes/main.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`、`src/scenes/world.js`、`style.css`、`tests/verify_013_polish_pass.js`、`tests/reports/{balance_latest.csv,e2e_bot_report.json,text_audit_latest.json}`。


**2. 子任务 13.1–13.11 逐项落地说明**：


- **13.1 武将收集图鉴更新**：`src/data/roster_ext.js` 补入 `huangyueying`、`tianchou` 与 `TSG.Roster.getCatalogSyncAudit()`，对齐 **`60/60`** 非杂兵武将（与 `CATALOG.portraits` 67 项零遗漏）；`src/scenes/chronicle_ui.js` 为未收集武将绘制简洁 FC 剪影占位框（`?` + `［未 逢］`），已收集优先高清立绘锐利渲染并标注 `高清立绘`/`像素头像`。
- **13.2 数据统计剥离数值 Buff + 平衡补偿**：
    - 已移除 Buff 来源：`src/config.js`（全部 20 项 `TSG.ACHIEVEMENTS` 设为 `bonus: null`、`rewardText: '荣誉战功'`；`TSG.getAchievementBonuses()` 恒返全 0；移除 `checkAchievements` 中的 `hpPct` 重算）、`src/data/generals.js`（移除 `recalcGeneral achHp` 与 `getMaxSP achBonus`）、`src/engine/battle.js`（移除 `start` / `calcPhysDamage` / `execSkillAction` / `estimateSkillRange` / `handleVictory` 全部成就数值消费与解锁奖励文本）、`src/scenes/world.js`（移除碾压金币加成；成就界面改为只读 `战功荣誉录`）、`src/engine/save.js`（`normalize()` 自动清洗 `source='achievement'/'stats'` 残留词条，旧档 `stats`/`unlockedAchievements` 原样保留）。
    - 平衡补偿：剥离成就后原表导致 `strategist 22.04%` / `epic 9.26%`，已重新校准 `TSG.DIFFICULTY_BANDS`（`normal` 未动）：Band 0 `strategist {3.00, 1.34, 1.04}` / `epic {3.45, 1.48, 1.05}`；Band 1 `strategist {4.26, 1.95, 1.23}` / `epic {4.66, 2.28, 1.26}`；Band 2 `strategist {4.48, 2.08, 1.29}` / `epic {4.68, 2.38, 1.32}`；并微调 `SIEGE_BALANCE_OVERRIDES` 2 项（`xinye.strategist: {hpMult:1.12, atkMult:1.22}`、`chibi.strategist: {hpMult:1.02, atkMult:1.08}`）。
- **13.3 去掉无意义网页风边框**：`style.css` 去除 `radial-gradient`、`border-radius`、`box-shadow`（保留 Task 12 全部移动端安全区/防穿透红线）；`renderer.js drawBox` / `drawPortrait` 与 `chronicle_ui.js` / `town.js` / `main.js` 收敛为单层黑底漆金 FC 边框。
- **13.4 小地图收敛/移除**：`world.js` 默认 `showMinimap: false` 且移除 `drawMinimap` 调用（`Tab` 不再弹出全局缩略图）；`dungeon.js` 移除右上角缩略图；`touch.js [Tab]` 标签改为 `[Tab] 切模`。
- **13.5 战斗中显示大将头像**：`battle.js` 新增 `getCommanderPortraitRects()`，非 `openDialogue` 阶段在 `(16,56,64)` / `(W-80,56,64)` 以锐利像素渲染我敌主将头像与兵力信息，5 槽坐标调至 `y: 152 + slot * 58`，与顶栏/底栏/全部 5 槽零重叠（`openDialogue` 期间隐藏避免重复）。
- **13.6 血条/兵力条还原原版**：`renderer.js drawBar` 与 `drawMoraleBar` 改为纯平涂高对比 FC 条（零渐变/高光/光晕），`battle.js` 移除延迟红色残影条。
- **13.7 画面精简**：`world.js` 移除彩色 `敌情` 条与冗杂按键提示，底部状态仅显著时显示单色文本；`town_walk.js` / `dungeon.js` 精简顶栏；`battle.js` 移除浮动 `[弱火]/[铁甲]` 小角标与霓虹词条胶囊。
- **13.8 战斗节奏降速（`TSG.Battle.PACING` 关键延迟参数）**：`meleeImpact: 0.48s / meleeDuration: 0.96s`（原 `0.34/0.64`）、`rangedImpact: 0.52s / rangedDuration: 0.94s`（原 `0.36/0.60`）、`skillImpact: 0.58s / skillDuration: 1.06s`（原 `0.42/0.72`）、`defendImpact: 0.34s / defendDuration: 0.68s`（原 `0.22/0.44`）、`itemImpact: 0.36s / itemDuration: 0.70s`（原 `0.22/0.44`）、`autoMsgHold: 1.05s`（原 `0.55`）、`manualMsgHold: 0.42s`（原 `0.12`）、`pushMsgAutoHold: 0.55s`（原 `0.22`）、`floatLife: 1.55s`（原 `1.05`）、`floatRiseSpeed: 16`（原 `24`）、`fxSpeed: 1.25`（原 `1.9`）、`hitFlashDur: 0.16s`（原 `0.08`）、`recoilDur: 0.36s`（原 `0.24`）、`skipImpactGuard: 0.12s`（原 `0.22`），完整保留按键/点击快进。
- **13.9 Happy Ending 结尾画面**：`main.js` 新增只读 `getHappyEndingSummary()` 与 `renderHappyEnding()`（正史/IF 长安双标题且不破坏互斥标志，呈现最多 5 位幸存将领群像、`统一城池·麾下将领·胜场` 与 `THE END`，确认返回标题/后日谈）及 `?capture=happy_ending`。
- **13.10 遇敌切入动效**：`renderer.js drawTransition('shutter')` 重构为护眼两拍暗金提示 + `12×8` 棋盘格向中心收束（`main.js` 时长 `0.62s`），消除刺眼白闪 `#fff8dc`。
- **13.11 升级独立结论面板**：`battle.js handleVictory()` 生成结构化 `levelUpSummary`（格式化为 `武将名 升至 Lv.X｜兵力上限 +XXX、武力 +X、智力 +X`）与 `getActiveLevelUpSummary()`，渲染居中独立 FC 结论框并支持按键/点击关闭继续。


**3. 自动化验收与平衡回归结果**：


- **全部测试**：**`17/17 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_012` + `verify_013_polish_pass.js`）。
- **文案审计（`tools/scan_text_audit.js`）**：全 6 文件 **`P0 = 0`**、`P1 = 18`。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 70.93% (9 PASS / 9 WARN / 0 ALERT)`、`epic 53.33% (11 PASS / 5 WARN / 2 TOO_EASY, 0 TOO_HARD, xuzhou PASS)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`。
- **红线核查**：零根 `package.json`/`node_modules/`，零 `fetch()`/零 `getImageData()`。

### [TASK-14] Antigravity 完成交接（分支 `feat/agy-task14-roster220` · 提交 `3211d88` · `v1.0.13-task014`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；未触碰 `master` 或主工作区；未改动 `src/data/generals.js`、`src/config.js`、`src/engine/battle.js` 与 `data/story/act1..4_events.json`；未执行 `--apply` 覆盖正式 `assets/`）。


**1. `git diff --stat 836dc80..3211d88` 与新增文件清单**：


- 变更统计：`20 files changed, 1852 insertions(+), 64 deletions(-)`。
- **新增文件**：
    - `src/data/roster_catalog_200.js`（零依赖 IIFE `window.TSG.RosterCatalog`）
    - `src/engine/portrait_variants.js`（零依赖 IIFE `window.TSG.PortraitVariants`）
    - `tests/verify_014_roster220_and_variants.js`（Task 14 综合验收脚本）
- **修改文件**：`docs/CHANGELOG.md`、`docs/ASSET_PRODUCTION_MATRIX.csv`、`index.html`、`preview/asset_review_data.js`、`src/data/roster_ext.js`、`src/engine/assets.js`、`src/engine/renderer.js`、`src/scenes/chronicle_ui.js`、`src/scenes/town_walk.js`、`tools/export_asset_matrix.js`、`tools/scan_text_audit.js`、`tests/verify_009_full_script_and_inbattle_dialogue.js`、`tests/verify_011_asset_pipeline.js`、`tests/verify_012_multiplatform_and_p0.js`、`tests/verify_013_polish_pass.js`、`tests/reports/{e2e_bot_report.json,text_audit_latest.json}`。


**2. `TSG.RosterCatalog` 总人数及 L1–L4 / `histSource` 分布统计**：


- **总人数**：**`244` 人**（ID 100% 唯一、姓名 100% 唯一、`bioShort` 全部 ≤40 字、全部 11 项 Schema 完整，严守正史人物范围，剔除纯虚构/民间传说角色；L1 60/60 既有顺序与映射零改动）。
- **按层级（`roleTier`）**：`L1`: **60**（既有核心+外延）｜`L2`: **76**（具名敌将与偏将）｜`L3`: **64**（文官幕僚与治吏）｜`L4`: **44**（地方群像与边疆首领）。
- **按史料出处（`histSource`）**：`SGZ`（《三国志》）: **196**｜`PEIZHU`（裴注）: **24**｜`HYGZ`（《华阳国志》）: **24**。
- **按阵营（`faction`）**：`shu: 61`、`wei: 58`、`qun: 49`、`wu: 39`、`jin: 13`、`yuan: 12`、`yellow: 7`、`dong: 5`。
- **按原型底图（`archetype`）**：`arch_general_heavy: 56`、`arch_civil_official: 55`、`arch_general_light: 39`、`arch_scribe: 27`、`arch_strategist: 24`、`arch_frontier: 21`、`arch_general_old: 16`、`arch_commoner: 6`。


**3. 资产登记与原型微调渲染器摘要（14.2 & 14.3）**：


- `CATALOG.portraits` 从 `67` 扩容至 **`85`**（预登记全部 20 位 Task 14 正史名人：18 项新增 `planned`、`tianyu` 维持 `pending_p1`、`chen_gong` 经 `ID_ALIASES` 别名映射既有 `chengong` 防重复冲突）；新增 `CATALOG.archetypes` **`8`** 项（`assets/portraits/archetypes/arch_*.jpg`）；缺失项零 404 静默降级。
- `docs/ASSET_PRODUCTION_MATRIX.csv` 刷新为 **`113`** 行数据（85 立绘 + 8 原型底图 + 12 背景 + 8 BGM），`preview/asset_review_data.js` 同步刷新。
- `TSG.PortraitVariants` 仅使用离屏 Canvas、`drawImage()`、`fillRect()` 与 `globalCompositeOperation`（零像素缓冲读取、零 `fetch()`，100% `file://` 安全），支持 8 类原型底图与程序化像素剪影兜底、阵营色带/冠饰/须发/暗纹确定性合成与缓存复用。


**4. `verify_014` + 既有 17 套测试 + `scan_text_audit.js` + `sim_balance.js` 结果摘要**：


- **全部测试**：**`18/18 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_013` + `verify_014_roster220_and_variants.js`）。
- **文案审计（`tools/scan_text_audit.js`）**：扩展覆盖全 **7** 个文件（新增 `src/data/roster_catalog_200.js`），**`P0 = 0`**（`player_dialogue=0, code_comment=0, historical_quote=0`），`P1 = 18`（`roster_catalog_200.js` 零 P0 / 零 P1）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 70.93% (9 PASS / 9 WARN / 0 ALERT)`、`epic 53.33% (11 PASS / 5 WARN / 2 TOO_EASY, 0 TOO_HARD, xuzhou PASS)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与 Task 13 基线逐项完全一致，零数值回归）。
- **红线核查**：根目录零 `package.json`/`node_modules/`，`src/` 与 `preview/` 零 `fetch()`/零 `getImageData()`。

### [TASK-15] Antigravity 完成交接（分支 `feat/agy-task15-assets-and-audio` · 提交 `4bab5ee` · `v1.0.14-task015`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；严格预览制，未执行 `--apply`，正式 `assets/` 零改动；未触碰 `master` 或主工作区；未改动 `src/data/generals.js`、`src/config.js`、`src/engine/battle.js` 与 `data/story/act1..4_events.json`）。


**1. `git diff --stat fb8cd2c..4bab5ee` 与新增/更新资产统计**：


- 累计变更：`53 files changed, 1254 insertions(+), 675 deletions(-)`（含检查点 `c271e53` 与终版 `4bab5ee`；`git diff --name-only fb8cd2c..4bab5ee -- assets/` 为空）。
- **本轮新增预览资产（严格落盘 `preview/output/`，共 38 项）**：
    - **15.2 通用原型底图**：**`8/8`** 张 `169×169` sRGB JPG（`preview/output/portraits/archetypes/arch_*.jpg`，纯暗炭底中性灰铜色调，零金边残留）。
    - **15.3 Task 14 名人立绘**：补齐 **`18/18`** 张新立绘（`xunyou`, `zhongyao`, `cuiyan`, `manchong`, `duji`, `chengyu`, `mazhong`, `zhangyi_ni`, `luoxian`, `qiaozhou`, `lvkai`, `zhangzhao`, `guyong`, `buzhi`, `heqi`, `zhuhuan`, `zhanglu`, `kebineng`），连同既有 `tianyu`、`chengong` 全部 **`20/20`** 项 `169×169` sRGB JPG 就绪（`sheet_portraits_4` 无框 `4×4` 精确切片）。
    - **15.4 原 12 项配额缺口清零**：晋 5 将（`simayi, simazhao, simayan, dengai, zhonghui`）+ 吴 5 将（`sunce, taishici, ganning, lumeng, luxun`）共 **`10`** 张 `96×48` RGBA PNG（`#FF00FF` 净底去边，双帧等高零粉边），及 `battle_hulao`、`ending_shuhan` **`2`** 张 `1440×960` 3:2 JPG。
- **工程与测试文件**：`src/engine/audio.js`、`preview/asset_review.html`、`preview/asset_review_data.js`、`docs/ASSET_PRODUCTION_MATRIX.csv`、`docs/CHANGELOG.md`、`tools/slice_asset_sheets.js`、`tools/promote_preview_assets.js`、`tests/verify_012_multiplatform_and_p0.js`、`tests/verify_015_audio_and_preview_assets.js`、`tests/reports/{promote_preview_dryrun.json,balance_latest.csv,e2e_bot_report.json,text_audit_latest.json}`。


**2. `getAudioAudit()` 8 通道校验结果摘要（15.1）**：


- `totalChannels: 8`（`bgm_title`, `bgm_chronicle`, `bgm_world`, `bgm_dungeon`, `bgm_battle`, `bgm_boss`, `bgm_ending_hist`, `bgm_epitaph`）。
- 规范字段：`targetLufs: -14`、`targetBitrateKbps: 128`、`loopDurationSec: 30`、`loopTestLeadSec: 3`、`crossfadeSec: 0.45`、`fallbackSynthTracks: 14`。
- 修复 `epitaph`（→ `chronicle`）与 `ending_if`（→ `epilogue`）在 `hd` 模式缺 MP3 时未走 `_resolveSynthTrack()` 回退的缺陷，新增 `resetHdStatus()` 并在切回 `hd` 时自动清空失败缓存；`file://` 下缺 MP3 全量静默回退 Web Audio 合成器零报错、模拟 MP3 就绪后双音源即时切换通过。
- 注：因本地未安装 `gemini-api` CLI，8 首真实 Lyria `.mp3` 暂维持 `missing`（运行时由 14 曲合成器全量兜底），放入 `assets/audio/` 后即可零改码启用。


**3. `tools/promote_preview_assets.js --dry-run` 校验报表摘要**：


- 报表路径：`tests/reports/promote_preview_dryrun.json`（`mode: "DRY_RUN"`）。
- **`totalCandidates: 109 / 109`**（`portraits: 66` + `archetypes: 8` + `battle2f: 30` + `bg: 5`）。
- **`validationErrorCount: 0`｜`overwritesLive: 0`｜`quotaPendingCount: 0`｜`task15PendingCount: 0`**。
- 全量资产缺口表（`docs/ASSET_PRODUCTION_MATRIX.csv`）：立绘 `85/85`（19 正式 + 66 预览）、原型底图 `8/8`（8 预览）、2 帧精灵 `36/36`（6 正式 + 30 预览）、背景 `12/12`（7 正式 + 5 预览），视觉素材 **100% 预览齐备，等待用户人工验收后决定是否 `--apply`**。


**4. 全部 19 套自动化测试与 `sim_balance.js`（种子 42）结果摘要**：


- **自动测试**：**`19/19 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_014` + `verify_015_audio_and_preview_assets.js`）。
- **文案审计**：全 7 文件 **`P0 = 0`**、`P1 = 18`。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 70.93% (9 PASS / 9 WARN / 0 ALERT)`、`epic 53.33% (11 PASS / 5 WARN / 2 TOO_EASY, 0 TOO_HARD, xuzhou PASS)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与 Task 13/14 基线逐项一致，零数值回归）。


---

### [TASK-16] Antigravity 完成交接（分支 `feat/agy-task16-content-enrichment` · 提交 `242a588` · `v1.0.15-task016`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；严格预览制，未执行 `--apply`，正式 `assets/` 零改动；未触碰 `master` 或主工作区；未改动 `src/data/generals.js`、`src/config.js` 与 `Math.random()` 战斗调用）。


**1. `git diff --stat 561062d..242a588` 与新增/修改文件清单**：


- 变更统计：`32 files changed, 9935 insertions(+), 234 deletions(-)`（`git diff --name-only 561062d..242a588 -- assets/` 为空）。
- **新增文件**：
    - `tools/qa_preview_assets.js`（109 项预览资产全量离线像素质检脚本）
    - `tests/reports/preview_asset_qa.json`（全量像素质检 JSON 报表）
    - `preview/contact_sheet.html`、`preview/contact_sheet_data.js`（零依赖 `file://` 一屏预览 Contact Sheet）
    - `src/data/town_roster_npcs.js`（184 位 L2–L4 正史名册城池群像挂载表）
    - `src/data/battle_rival_dialogues.js`（9 组阵前旧识 / 宿敌 `on_battle_open` 羁绊对白池）
    - `tests/verify_016_content_enrichment.js`（Task 16 综合验收测试）
- **修改文件**：`index.html`、`docs/CHANGELOG.md`、`src/scenes/town_walk.js`、`src/engine/assets.js`、`src/engine/battle.js`、`src/engine/renderer.js`、`src/engine/save.js`、`src/scenes/main.js`、`src/data/story.js`、`src/data/story_assets.js`、`data/story/act1..4_events.json`、`src/data/act1..4_events.js`、`tools/scan_text_audit.js`、`tests/verify_009_full_script_and_inbattle_dialogue.js`、`tests/verify_011_asset_pipeline.js`、`tests/verify_012_multiplatform_and_p0.js`、`tests/verify_014_roster220_and_variants.js`、`tests/reports/{e2e_bot_report.json,text_audit_latest.json}`。


**2. `preview_asset_qa.json` 质检摘要与 `contact_sheet.html` 路径**：


- **报表路径**：`tests/reports/preview_asset_qa.json`｜**预览页路径**：`preview/contact_sheet.html`（配合 `preview/contact_sheet_data.js`，零 `fetch()`、零 `getImageData()`，支持 `1x`/`2x` 精灵动画与暗炭/棋盘格切换）。
- **质检结果**：**`109/109 PASS`**（`portraits: 66`, `archetypes: 8`, `battle2f: 30`, `bg: 5`），**`reviewCount: 0`**、**`errorCount: 0`**。
- **关键实测指标范围**：
    - 名人立绘 + 原型底图（74 张）：`borderLuma` **`20.64–72.56`**、`brightBorderRatio` max **`21.78%`**（暗炭底一致，零金边残留）。
    - 2 帧战斗精灵（30 张）：`magentaLeakPixels` **max `0`**、`bottomDiff` **max `0`**、`dx` max `8.1`、`dy` max `5.77`（纯品红净底，双帧等高零粉边）。
    - 标志性战役与结局背景（5 张）：`meanLuma` **`71.05–127.11`**（1440×960 sRGB JPG，曝光均衡）。


**3. 城池挂载具名 NPC 分布与羁绊对白触发清单**：


- **城池群像 NPC（`src/data/town_roster_npcs.js`）**：全量挂载 `TSG.RosterCatalog` 全部 **184 名 L2–L4**（`L2: 76`、`L3: 64`、`L4: 44`），覆盖 **24 座有效城池**（分布：`chengdu: 29`、`jianye: 15`、`xuzhou: 14`、`xuchang: 12`、`qishan: 12`、`hanzhong: 10`、`yuyang: 10`、`changan: 9`、`chaisang_v: 9`、`yecheng_v: 8`、`luoyang: 8`、`chenliu_v: 8`、`baidi_v: 7`、`guandu: 5`、`xiangyang_v: 5`、`jingzhou: 5`、`jiangxia: 4`、`guangzong: 3`、`longzhong_v: 3`、`chibi: 2`、`wancheng_v: 2`、`wuzhang: 2`、`xinye: 1`、`zhuojun: 1`）。每句台词 ≤25 字（严格 ≤30 字），零 P0 / 零 P1，入城自动挂载安全非阻塞度 4 空位（测试实测共生成 `65` 个当章活跃 NPC），交互触发 `markSeen` 与 `TSG.PortraitVariants` 微调头像渲染。
- **阵前旧识 / 宿敌 `on_battle_open` 羁绊对白（`src/data/battle_rival_dialogues.js`）**：共 **9 组**（覆盖全部 7 对要求，每组严格 2 句、双向存活单位门控、每存档仅触发一次、不抢占主线 `on_battle_open`）：
    1. `rival_zhangliao_guanyu`（张辽↔关羽）
    1. `rival_zhaoyun_jiangwei`（赵云↔姜维）
    1. `rival_weiyan_huangzhong`（魏延↔黄忠）
    1. `rival_pangtong_zhouyu`（庞统↔周瑜）
    1. `rival_pangtong_lusu`（庞统↔鲁肃）
    1. `rival_simayi_zhugeliang`（司马懿↔诸葛亮）
    1. `rival_simayi_jiangwei`（司马懿↔姜维）
    1. `rival_dengai_jiangwei`（邓艾↔姜维）
    1. `rival_lukang_yanghu`（陆抗↔羊祜）


**4. `scan_text_audit.js` P0/P1 前后对比统计（16.4）**：


- **扫描范围**：`7` 文件 → **`9` 文件**（新增 `src/data/town_roster_npcs.js`、`src/data/battle_rival_dialogues.js`，两新文件均为 `0 P0 / 0 P1`）。
- **P0 统计**：`0` → **`0`**（`player_dialogue=0 / code_comment=0 / historical_quote=0`）。
- **P1 统计**：`18` → **`2`**（清零 `story_assets.js` 6→0、`act2_events.json` 2→0、`act4_events.json` 2→0、`story.js` 8→2，仅保留 2 条正史原话人物引述：诸葛亮「汉贼不两立，王业不偏安」、周瑜「操虽托名汉相，其实汉贼也」）。
- **底层视角与终局收口**：四幕关键节点补入黄巾农妇、幽州流民、荆州迁民、巴蜀农户、峡口老卒、南中寨民、运粮民夫、陇右被迁民、成都老农与关中老农直接发言；`A4_E05A` 显式补注 `《三国志·姜维传》及裴注 / 华阳国志`、`A4_E05B` 补入「渭南屯田、疏浚郑白旧渠、开汉中转运」战后粮源，两线互斥与 `IF_C1..C3` 零改动；4 份 JS 镜像 1:1 同步且完整保留 `TSG.ACTS_INDEX`。


**5. 全部 20/20 自动测试、`--dry-run` 与 `sim_balance.js`（种子 42）结果摘要**：


- **全场景接线（16.5）**：36 将 `*_2f.png` 与 5 大标志性战役/结局背景（`battle_hulao`/`battle_chibi`/`battle_wuzhang`/`battle_jianye`/`ending_shuhan`）完成声明式路由与专属微粒子接线（模拟就绪 100% 生效，缺图零 404 静默降级）。
- **自动测试**：**`20/20 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_015` + `verify_016_content_enrichment.js`）。
- **干跑校验（`promote_preview_assets.js --dry-run`）**：`109/109`，`validationErrorCount: 0`、`overwritesLive: 0`、`quotaPendingCount: 0`、`task15PendingCount: 0`（正式 `assets/` 未改动）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18 PASS / 0 WARN / 0 ALERT)`、`strategist 70.93% (9 PASS / 9 WARN / 0 ALERT)`、`epic 53.33% (11 PASS / 5 WARN / 2 TOO_EASY, 0 TOO_HARD, xuzhou PASS)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与 Task 13–15 基线逐项一致，零数值回归）。
- **红线核查**：根目录零 `package.json`/`node_modules/`，`src/` 与 `preview/` 全部 46 个文件零 `fetch()`/零 `getImageData()`。


---

### GPT｜第 4、5、9 项战斗复核 · Task 016（242a588，698e8aa 同版源码）

广宗雷劫缺少预警，主动防御无效。`src/engine/battle.js:2524` 先清 `defending`，`2556` 再调 `checkBossTurnEffects`，`1220` 已读不到防御。5 级刘关张满兵对原守军，直接进入回合末，调用防御动作命中回调后换回合。016 无防和全防均损 425；主目录未提交实现为 425 / 232。第 2、5 回合分别仅关羽防御，016 无雷云提示，下一轮三人各损 134/144/147；主目录有提示且各损 134/79/147。张角先退场，两版均无雷伤。


建议 agy 单独移植 `thunderDue`、已防御者快照及状态栏提示，避免整文件覆盖。保留剩 1 回合护盾先到期、剩 2 回合仍减伤的顺序。增加混乱未出手、单人防御及连续两次落雷回归。军师与阵型对照（12 级独立样本）：八卦阵诸葛亮免击计 5 SP、司马懿 7 SP，未防未开盾全队雷伤分别 1509 / 1328。阵位物防不减雷伤，建议阵型预览区分物防与计耗。未改热文件或冻结曲线。

### GPT｜三将战斗评审 · Task 016（242a588，900 次独立动作，非整场胜率）

虎牢关：8 级刘关张简，吕布瞄准刘备。100 组同种子对照，全队平均损兵直接承受 1201.75、刘备防御 805.67。建议半血转锋矢后预告目标并留一次下令机会，预告连斩替代当次随机追加，洛阳副将排除。


赤壁：原守将夏侯渊，周瑜为隐藏招募，保留。仅在内存把首将换成 18 级周瑜，17 级刘备火计平均伤敌 214.32 且反灼 100，水计 822.47 无反灼。可选招募后切磋，水计打断蓄火。若启用请核对 `battle.js:1966/2047` 单体与群体反灼的火帅豁免差异，镜像样本单体免伤、群体仍反灼 100。


五丈原：司马懿开局和半血均八卦，半血实回 831，建议提示重整而非再增防。25 级刘备火计、水计各被识破 28/100，普攻 0。若引入重复计策识破，请替代随机判定、预告被标记计策，换计或普攻解标。上述提案待 Gemini 评审，未改热文件及冻结数值。

### GPT｜探索与调查评审 · Task 016（242a588）

28 城结义后静态布局中，原补给全部位于 y=1（东北侧 23、西北侧 5）。七迷宫闭闸均能走到石板，不能直达祭坛。清风山洞两箱均可提前取，另六图各一箱在闸后。剑阁古栈道入口至石板最短 87 步，建议在分路前给方向提示。


独立离线评审页 `reviews/exploration.html`，切换原点位与新方案。建议井台、灯笼和居民提示地标方位及步数，每城只移动既有一份补给，沿用 `townHiddenFound`；火把提示倒序、反向、顺时针转向三种石印，输错可原地重试。两模式共 70 组静态路线脚本通过，含重复领取、错印重试、开闸抵坛、切图返回及重置。无战斗、存档或正式剧情接入，未改热文件。

### GPT｜第 3、7 项 · 神兵与成长道具（Task 016 源码 242a588）

独立评审页 `reviews/equipment.html`。8 将 × 8 武器 × 3 等级 × 4 山果状态，各做 256 次普攻与水计，合计 393216 次单动作。单将兼军师，满兵散阵平原对同级许褚。18 级诸葛亮从方天画戟换羽扇纶巾，水计均伤 706→871，普攻 380→236，SP 上限 134→143。建议保留通用装备，换装时并列预览计策与普攻收益。


山果仅模拟给基础武、智、速之一加 2。行动队列按指令和队伍顺序，速度影响防御取整与暴击，不保证先手。18 级关羽持方天画戟另测 2048 次/组，普攻均伤无果 733、武力果 743、疾风果 734。建议调查获得时让玩家选择受益武将并预览属性，沿用一次性领取标记。未修改主线、热文件或正式存档。

### GPT｜Task 016 独立复核（242a588）· 建议保留 REVIEW_READY

四幕 30 事件 275 条对白，四份镜像相等，黄巾农妇、迁民、粮运与两结局民生证言均在。九文件 P0=0、P1=2。`story.js:571` 对应《后出师表》，`910` 对应《三国志》卷54，均属角色引语。扩扫另有 8 行 P0 词命中：`src/data/generals.js:175`、`264`、`266`，`src/config.js:489`，`src/data/maps.js:52`，`src/data/dungeons.js:137`、`387`、`391`。广宗指令阶段渲染实见「黄巾贼 Lv4」。请 Gemini 核定称谓，agy 扩扫兵种、地图和地宫，保留 ID。


184 名居民遍历章节 0–9 和默认、蜀、空城主仅 154 人出现，8 城漏 30 人。隔离验证按窗口优先未见者、重复入城可覆盖 184 人。三组羁绊涉及未注册战斗 ID `pangtong`、`lusu`、`yanghu`，建议补真实队伍来源验证。


存档容错及 IF 路由测试通过。三种子 4860 场，42 与原表一致。荆州 epic 另测 1500 场，五档中仅守军 `hpMult 1.22→1.3664` 三组均 PASS（61%、59%、68%），仅候选。详见 Task 016 工作树 `tests/reports/gpt_task016_review.md` 与三份 `gpt_task016_seed*.csv`。未改剧情、运行代码、冻结曲线或正式资产。


---

### [TASK-17] Antigravity 完成交接（分支 `feat/agy-task17-rc1` · 提交 `cada200` / `a7a2f61` · 标签 `v1.0.16-rc1` → `v1.0.16-rc2`）

**状态**：`REVIEW_READY`（独立 worktree 隔离施工；用户已确认并完成 109 项预览视觉资产 `--apply` 入库，正式 `assets/` 现合计 `141` 项，`overwritesLive: 0`，`TSG_ASSET_VERSION = 1.0.16`；未触碰 `master` 或主工作区；未改动 `src/config.js` 难度倍率）。


**1. `git diff --stat 698e8aa..cada200` 与 `v1.0.16-rc1` 测试包入口**：


- **变更统计**：`28 files changed, 1437 insertions(+), 62 deletions(-)`（`git diff --name-only 698e8aa..cada200 -- assets/` 为空）。
- **新增文件（3 个）**：`src/scenes/reed_lake.js`、`src/scenes/workshop.js`、`tests/verify_017_rc1.js`。
- **测试包入口**：`d:\Antigravity\Game\.worktrees\feat-agy-task17-rc1\index.html`（分支 `feat/agy-task17-rc1` · 提交 `cada200` · 标签 `v1.0.16-rc1`，100% `file://` 直接打开可玩）。
- **交付摘要（17.1–17.4）**：
    - **17.1 支线收口合并**：合入桃园旧渡（`reed_lake.js`）与三处机关房（`workshop.js`），数组注册幂等化，补入 `huangyueying`/`tianchou` 24×24 像素头像，`Save.normalize()` 兼容初始化 `reedLake`/`workshops`/`townVisitCounts` 并保留 `triggeredRivalDialogues`，补齐 `lakeBook`/`workshop` 技能与阵型门控、`tianchou` 水计 -2 SP、`huangyueying` 机弩计破甲 +1 回合。
    - **17.2 广宗雷劫防御修复**：移植 `thunderDue()`、清除 `defending` 前 `guarded` 快照与状态栏 `⚡ 雷云将聚！本回合防御可减雷伤` 提示，保留剩 1 回合护盾先到期、2 回合仍减伤顺序。实测无防 `425` / 全防 `232`、单人防御（关羽）`134/79/147`、混乱跳过不减伤、1T 护盾 `425` / 2T 护盾 `232`、连续双雷与张角退场无雷伤均准确。
    - **17.3 三将战斗/阵型预览与 15 文件扩扫收口**：统一周瑜单体/群体反灼 `firemaster` 豁免；虎牢关吕布半血转锋矢预告确定性锁定目标（`aliveAllies()[0]`、`[锁定:武将名]` HUD）；五丈原司马懿半血同阵改为 `敌军重整`；新增 `TSG.formatFormationPreview()` 区分物防与计耗（注明不减雷劫/计伤）。清理 GPT 扩扫 8 行命中（保留 `huangjin`/`shanzei`/`dc_qf_2` 原 ID）及 3 处系统词，`scan_text_audit.js` 扩至全 **15 文件**。
    - **17.4 探索提示、装备双维预览、山果选将与 184 群像全覆盖**：剑阁古栈道分路前与铁闸门补充方向提示；桃园旧渡石印错印原地重置重试；新增 `TSG.previewEquipStats()` 在换装界面并列预览 `普攻/计策/SP上限`；山果支持上下选择受益武将并预览速度增量；`getActiveTownNPCs()` 未见者优先 + `townVisitCounts` 轮换实现 **`184/184` 全覆盖**；新增 `getBattleRivalDialogueAudit()` 区分 6 组现役与 3 组预留（`pangtong`/`lusu`/`yanghu`）。


**2. 全部 21/21 自动测试、文案审计、`--dry-run` 与 `sim_balance.js`（种子 42）结果摘要**：


- **自动测试**：**`21/21 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_016` + `verify_017_rc1.js`）。
- **文案审计（`tests/reports/text_audit_latest.json`）**：扫描 **15 文件**，**`P0 = 0`**、`P1 = 5`（`src/data/story.js:571,910` 2 条正史引语 + `src/data/generals.js:103 火攻` + `src/data/maps.js:246,273 恶贼`/`老贼`）。
- **干跑校验（`tests/reports/promote_preview_dryrun.json`）**：`109/109`，`validationErrorCount: 0`、`overwritesLive: 0`、`quotaPendingCount: 0`、`task15PendingCount: 0`。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：
    - `normal`: `100.00% | avgTurns=6.01 | 18 PASS / 0 WARN / 0 ALERT | timeout=0`
    - `strategist`: `70.93% | avgTurns=9.85 | 9 PASS / 9 WARN / 0 ALERT | timeout=0`
    - `epic`: `54.26% | avgTurns=9.59 | 11 PASS / 5 WARN / 2 TOO_EASY (guangzong/jingzhou 73.33%), 0 TOO_HARD | timeout=0`
    - 变更说明：`hulao epic` 由 `40.00%` 升至 **`56.67%`（WARN）**，系吕布半血锋矢锁定改为确定性前排预告所致；`BOSS_PHASE_SKIP=0`，`[COORD CHECK] PASS (0 errors)`。


**3. GPT 复核入口与待人工拍板项**：


- **GPT 17.5 / 17.6 可直接启动**：请基于 `feat/agy-task17-rc1`（`cada200` / `v1.0.16-rc1`）执行雷劫与赤壁单体/群体反灼差分复核（17.5），以及 `guangzong`/`jingzhou epic/basic` 三种子（`42/101/2026`）最小调参隔离对照（17.6），暂不改 `src/config.js`。
- **资产 `--apply` 已完成（`v1.0.16-rc2` / `a7a2f61`）**：经用户确认已执行 `promote_preview_assets.js --apply --version=1.0.16 --report=tests/reports/promote_preview_applied.json`，全部 `109` 项新视觉资产零错入库（`overwritesLive: 0`、`validationErrorCount: 0`）；正式 `assets/` 现合计 **`141` 项**（立绘 `85/85`、原型底图 `8/8`、战斗精灵 `36/36`、背景 `12/12`），`verify_006` 实测 `141/141 HTTP 200`，全套 **`21/21 PASS`**，`sim_balance.js`（种子 42）零数值回归。目前仅剩 **8 首 Lyria MP3 原声** 待外部投放（运行时 14 曲合成器静默回退）。


**4. 收件箱状态**：第 6 节 `[TASK-17]` Status 已更新为 `REVIEW_READY`。


---


---

### [TASK-18] Antigravity 完成交接（分支 `feat/agy-task18-debug` · 提交 `767adc1` · 标签 `v1.0.17-task018`）

- **基线与隔离**：严格从 `v1.0.16-rc1`（提交 `cada200`）拉出隔离 worktree `d:\Antigravity\Game\.worktrees\feat-agy-task18-debug`（分支 `feat/agy-task18-debug`）；未触碰主目录 `master`（`30093eb`）、`feat/agy-task17-rc1`（`77692a9` / `v1.0.16-rc2`）及正式 `assets/`。
- **严格预览制核验**：`git diff --name-only cada200 -- assets/` 为 **空**（零正式资产覆盖，未执行 `--apply`）；根目录无 `package.json`/`node_modules/`；变更 `src/` 零 `fetch(` / `getImageData(`。
- **提交与统计**：功能提交 **`767adc1`**，标签 **`v1.0.17-task018`**（`23 files changed, 1322 insertions(+), 332 deletions(-)`）。
    - 修改：`docs/CHANGELOG.md`、`src/config.js`、`src/data/generals.js`、`src/data/roster_catalog_200.js`、`src/data/story_assets.js`、`src/engine/actor_anim.js`、`src/engine/assets.js`、`src/engine/battle.js`、`src/engine/portrait_variants.js`、`src/engine/renderer.js`、`src/engine/sprites.js`、`src/scenes/chronicle_ui.js`、`src/scenes/main.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`、`src/scenes/world.js`、`tests/verify_013_polish_pass.js`、`tests/reports/{balance_latest.csv,e2e_bot_report.json,text_audit_latest.json}`
    - 新增：`tools/audit_cutscenes.js`、`tests/reports/cutscene_audit_latest.json`、`tests/verify_018_debug_and_polish.js`

#### 18.1–18.12 逐项落地状态表

| **子任务** | **状态** | **关键实现与实测结果** |
| --- | --- | --- |
| **18.1 武将头像未全量替换** | DONE | `portrait_variants.js` 新增并导出 `resolveArchetypeForUnit(unit)`（黄巾敌将自动归类 `yellow` + 原型）；移除 `renderer.js drawPortrait` 的 `roleTier !== 'L1'` 限制，并在 `drawCutInBanner`/`drawDualDialog` 接入回退（`chengyuanzhi` → `arch_general_heavy`）；`assets.js` 新增只读 `getPortraitAndBattleMappingAudit()`。 |
| **18.2 敌方战斗动画仍是 demo** | DONE | `sprites.js` 升级非 2f 兜底造型（阵营肩甲/披风色带、金边与统帅羽冠），避免无正式图预览模式下回退火柴人 demo；30 名敌将/Boss `*_2f.png` 映射路由核验通过（8/8 抽样验证）。 |
| **18.3 桃园结义过场对齐 + 全 30 事件巡检** | DONE | **根因**：`town_walk.js resolveNpcPortrait` 对旁白/系统/调查/发现私藏未返回 `null`，且 `main.js renderBanterOverlay` 存在重复框绘及未统一解析平民/武将头像。**修复**：旁白类跳过立绘、单框绘制、15 名说话人经 `resolveArchetypeForUnit` 确定性解析。新增 `tools/audit_cutscenes.js` 全量巡检 **30 事件 / 604 拍，`brokenCount = 0 / misalignedCount = 0`**（报告：`tests/reports/cutscene_audit_latest.json`）。 |
| **18.4 城池网格对齐 + 云朵阴影改特效** | DONE | `town_walk.js` 移除废弃 `'3': '铁'` 铁匠铺牌匾，按双排屋顶/檐墙对齐并限定 `'5'` 旗帜及 4 种生物群落标志于 32×32 格内，迁开遮挡门口地标（`pass` 10,4→10,6、`mountain` 12,4→12,8、`water` 13,4→13,6）；`world.js` 暗黑方块云影替换为低饱和漂移像素轻云（`rgba(230,222,200,0.11)`）。 |
| **18.5 检查音乐是否完成（只读实测）** | DONE (AUDIT) | 实测 `assets/audio/` 目录仅含 `.keep` → **`0/8` 真实 Lyria `.mp3` 文件在盘**（`bgm_title` / `bgm_chronicle` / `bgm_world` / `bgm_dungeon` / `bgm_battle` / `bgm_boss` / `bgm_ending_hist` / `bgm_epitaph` 全部静默回退至 **`14` 首 Web Audio 合成器音轨**，规格 `-14 LUFS` / `0.45s` crossfade / `128 kbps` / `30s` loop）。待后续补产真音频入库。 |
| **18.6 四系武器特效（仅我方触发）** | DONE | `sword`：`spdBonus +8 / initBonus +12 / evadeBonus 5%`；`bow`：`doubleChance 22% (0.45×) / accBonus 10%`（连射）；`spear`：`critBonus +12% / defIgnore 8%`；`blade`：`counterChance 18% (防御+12% → 30%, 0.45×) / killMorale +4`（防反）；`fan` 维持 `skillBonus +12% / hitSpRegen 2`。**平衡约束**：`critBonus`/`doubleChance`/`counterChance`/`defIgnore` 在 `battle.js` 严格限定仅我方触发；换装界面补充 `特性[剑/弓/枪/刀/扇]` 说明。 |
| **18.7 去掉前/中/后排设定** | DONE | 中性化 `TSG.ROW_SLOTS`（保持旧档/外部引用兼容）；移除战斗阵位错落、G1 排位倍率和战斗/大地图/编成所 `[前]/[中]/[后]/[前锋]/[中军]/[后军]` UI 标签（统一为 `[出阵]/[备]`）；为消除去后排减伤后军师/辅政脆皮暴毙问题，在 `battle.js` 引入**与阵位序号无关的军师/辅政护卫减伤**（存活非军师/辅政队友在场时受物伤 `×0.80`），攻城/地宫敌军系数微调至 `1.20`。 |
| **18.8 战斗显示大将且仅大将有特效** | DONE | 新增 `getCommander(side)` / `isCommanderUnit(unit, side)`；统一标签 `我军大将` / `敌军大将` 与 `[大将]` 前缀；移除全场 `drawFormationAura`，`仁德` 飘字仅大将显示（全队治疗逻辑保留）；`actor_anim.js` 仅 `opts.isCommander` 绘制克制漆金底座环。 |
| **18.9 战斗菜单新增「敌情」** | DONE | `commands` / `manualCommands` 索引 `6` 新增只读 `敌情`（保留 `0..5` 不变），打开 `phase = 'inspectEnemy'` 查看存活敌将立绘、兵力、武/智/速、兵种与兵器，**零回合消耗**，兼容键鼠触控。 |
| **18.10 局部任务小地图 + 收敛 FC 色板** | DONE | `renderer.js` 新增 `drawLocalTaskMinimap`（`24×14` 局部「当前战区」窗口，保持 `WorldScene.showMinimap = false`，不显示全国缩略图）；战斗/大地图/城池信息面板霓虹色收敛至 `TSG.UI_PALETTE`。 |
| **18.11 列传正史定论与裴注（首批 8 人）** | DONE | `roster_catalog_200.js` 录入 `TSG.ROSTER_HIST_QUOTES` 全部 8 条带出处原文（`liubei`/`guanyu`/`zhangfei`/`zhugeliang`/`jiangwei`/`caocao`/`zhouyu`/`lukang`）并导出 `getHistQuotes(id)`；`chronicle_ui.js` 名册详情页新增 `[正史定论·裴注]` / `[返回简传]` 切换按钮与确认键支持。 |
| **18.12 《新三国》低频酒馆调剂彩蛋** | DONE | `story_assets.js` 新增 `TSG.TAVERN_FLAVOR_EGGS` 全部 7 条台词与 `getTavernFlavorEgg(state, townId)`（严格节流：`visits % 3 === 2` 且每存档 `seenFlavorEggs` 仅触发一次），挂载于 `town_walk.js banter` NPC，零渗入 `act1..4_events.json`。 |

#### 自动化验证与平衡回归汇总（提交 `767adc1`）

- **全量测试套**：**`22/22 PASS, 0 FAIL`**（`e2e_playthrough_bot.js` + `verify_001`..`verify_018`，含新增 `verify_018_debug_and_polish.js`；`verify_013_polish_pass.js` 已同步 `我军大将/敌军大将` 断言）。
- **过场与文案审计**：`audit_cutscenes.js` **`30 事件 / 604 拍，broken=0 / misaligned=0`**；`scan_text_audit.js` **`15 文件，P0 = 0 / P1 = 5`**。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：
    - `normal`：**`avgWin = 100.00%`**（`avgTurns = 5.58`，`PASS=18 WARN=0 ALERT=0`）
    - `strategist`：**`avgWin = 78.33%`**（`avgTurns = 9.64`，`PASS=10 WARN=8 ALERT=0`）
    - `epic`：**`avgWin = 63.89%`**（`avgTurns = 9.69`，`PASS=10 WARN=3 ALERT=5 TOO_EASY`，**`0 TOO_HARD / 0 TIMEOUT_RISK`**）
    - `timeoutCount = 0`，**`BOSS_PHASE_SKIP = 0`**，**`[COORD CHECK] PASS (0 errors)`**。
    - **对比 `v1.0.16-rc1`（`cada200`）变化说明**：`strategist 70.93% → 78.33% (+7.40%)`、`epic 54.26% → 63.89% (+9.63%)`，系 18.6 我方四系武器特效与 18.7 军师/辅政护卫减伤（`×0.80`）的预期结果；如 GPT 复测希望收紧高难胜率，可在后续小版本单独微调 `rawScalar`（当前 `1.20`）或武器数值，无需恢复前/中/后排。
- **数据结构兼容**：仅按需写入可选映射 `seenFlavorEggs: {}`，旧存档 100% 向前兼容。


---

### [v1.0.17 锁定版发布] `master` 主分支合并收口（141 正式视觉资产 + Task 18 全量修复）

- **用户决策**：2026-12-26 用户确认解除冻结（方案 A），将 **`v1.0.16-rc2`**（`77692a9` / `a7a2f61`，141 项正式视觉资产）与 **`v1.0.17-task018`**（`23f92e8` / `767adc1`，Task 18 全部 15 项 Debug 与精简改动）直接合入主分支 `master`，作为**当前锁定版**。
- **主分支提交 / 标签**：`master` 提交 **`0e104fb`**，标签 **`v1.0.17`**；此前 `master` 未提交试作文件已无损备份至本地 `git stash`（`backup: pre-v1.0.17-locked master prototype files (2026-12-26)`）；本地 `.audio-import/` 目录原样保留并加入 `.gitignore`。
- **入口路径**：直接打开 `d:\Antigravity\Game\index.html`（`Ctrl+F5` 强刷）即可体验「141 项正式视觉资产 + Task 18 全量 15 项改动」完整合体锁定版。
- **实测验收（在 `master` 合体版执行）**：
    - 全量自动化测试：**`22/22 PASS, 0 FAIL`**（`verify_006` 实测正式视觉资产 **`141/141 HTTP 200`**；`verify_018` 已兼容 `?v=1.0.16` 查询串）。
    - 正式视觉资产计数：立绘 **`85/85`**、原型底图 **`8/8`**、战斗 2f 精灵 **`36/36`**、战役/结局背景 **`12/12`**（合计 **`141`**）；`assets/audio/` 仍为 **`0/8` MP3**（14 曲 Web Audio 合成器静默回退）。
    - 过场与文本审计：`audit_cutscenes.js` **`30 事件 / 604 拍，brokenCount = 0 / misalignedCount = 0`**；`scan_text_audit.js` **`15 文件，P0 = 0 / P1 = 5`**。
    - 平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）：`normal 100.00% (18/0/0)`、`strategist 78.33% (10/8/0 ALERT=0)`、`epic 63.89% (10/3/5 TOO_EASY / 0 TOO_HARD / 0 TIMEOUT_RISK)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`。
    - 零依赖红线：根目录无 `package.json`/`node_modules/`，`src/` 零 `fetch(` / `getImageData(`。

## GPT｜AUDIO-IMPORT 交接 · 2026-12-26（北京时间）· REVIEW_READY

## A1　已在本地 feat/agy-task18-debug（基线 23f92e8，.worktrees/feat-agy-task18-debug）写入 8 首 Sound 原创器乐。assets/audio/ 下文件均为 128 kbps CBR、48 kHz 双声道、解码有效时长 30.000 秒。以下为 MP3 解码实测，单位 LUFS-I / dBTP。

## bgm\_battle.mp3　ready　-14.02 / -2.21

## bgm\_boss.mp3　ready　-14.00 / -4.22

## bgm\_chronicle.mp3　ready　-14.03 / -2.30

## bgm\_dungeon.mp3　ready　-14.02 / -2.27

## bgm\_ending\_hist.mp3　ready　-14.00 / -6.23

## bgm\_epitaph.mp3　ready　-14.00 / -5.22

## bgm\_title.mp3　ready　-14.00 / -3.32

## bgm\_world.mp3　ready　-14.02 / -2.47

## A2　src/engine/audio.js 真文件预检、按元素取消过期渐变、0.45 秒余弦交叉淡化，保留 14 曲合成器和缺曲回退。Windows Chrome 无头 file:// 实测 TSG.Audio.getAudioAudit() 8/8 ready，八曲循环跨界、同源续播、快速切换后停止与 HD/合成互切通过，无页面和控制台错误。56 个有序曲对离线交叉淡化峰值 −4.40 dBFS，无削波。预览墙与矩阵已更新，设置菜单音源标签改为 MP3。

## A3　22/22 PASS。verify\_018 将历史 0 首断言升级为精确文件清单、逐帧编码及有效时长校验；verify\_015 缺曲回退测试保留。sim\_balance.js --runs=30 --seed=42 共 1620 场、54 行与原表一致，超时 0，BOSS\_PHASE\_SKIP 0，坐标错误 0。38 PASS / 11 WARN / 5 TOO\_EASY，原有史诗清风寨、汜水关、虎牢关、江夏、成都偏易，未改冻结数值和主线。报告 tests/reports/audio\_import\_review.md。待同机验收，尚未提交或推送。

---

### [1226-Debug 紧急修复 · `v1.0.18`] 10 项交互/视听/山洞裁剪完成交付（`master` · 提交 `9e58474`）

- **全量交付（编号 1、2、3、4、5、6、7、8、9、12）**：
  1. **入口裁剪**：移除大地图/城池「军略技能树」「天下大势图」入口与面板，暂时隐藏城池「内政」入口（大地图菜单 7 项，城池菜单 8 项）。
  2. **菜单重组**：「战功成就」移入右上角【史册】作为第 5 子页签 `［战功］`（双列滚动，只读无加成）。
  3. **驿站锁定**：默认前期锁定（`TSG.getFastTravelUnlockStatus`），菜单置灰「未通驿」，点击提示未通驿；预留按章节 flag `fast_travel_unlocked` 解锁。
  4. **战斗节奏**：1x 提速至干脆利落（`meleeDuration=0.36s / skillDuration=0.44s / autoMsgHold=0.42s / floatLife=0.85s`），保留按键快进与 `2x` 倍速。
  5. **桃园结义修复**：`A1_E02_REC_GUAN_ZHANG` 强制校验张飞+关羽均已招募；第二位兄弟入队时调用 `playPeachGardenOathCutscene()` 恢复桃林落英过场演出。
  6. **文字清晰度根治**：`image-rendering: auto` + 高 DPR 后备分辨率 `>= 1920×1280` 精确映射屏幕物理像素；常规 UI 字号（`<=20px`）改为锐利 1px 暗影，取消粗 `strokeText`。
  7. **「谈」字 NPC 修复**：抽出 `interactWithNpc()`，支持正前/正交侧邻自动转向与非空兜底，注册 `UIHitbox` 支持鼠标直接点击对话。
  8. **8 首 GPT 音乐上线**：全部 8 首 `assets/audio/bgm_*.mp3`（各 `480,812` bytes）落盘接入；加固 `setBGMVolume()` / `_applyGainTargets()` 即时静音与音量同步。
  9. **敌方小人接入准备**：新增 `ENEMY_TROOP_SPRITE_SLOTS` 与 `TSG.Sprites.getEnemySpriteSpec()`（`96×48` 双帧表 → `60px`、`anchorY=0.58`、`footOffsetY=25`，兼容 `enemy_<troopType>_2f.png` 通配回退）。
  12. **山洞机制裁剪**：移除全部 Roguelike（`buildRogueRun` / `R` / `M` / `perkPick` / `floorChoice` / 多层与重刷补给箱），保留固定单层布局、火把战争迷雾（`exploredDungeon`）与宝箱持久化（`openedDungeonChests`）。
- **验证汇总**：**`23/23 PASS, 0 FAIL`**（含新增 `tests/verify_019_1226_debug.js`）；`sim_balance.js`（种子 42）与 `v1.0.17` 完全一致零回归；`audit_cutscenes.js` `30/30` 零错乱；`scan_text_audit.js` 15 文件 `P0=0 / P1=5`；无 `package.json`/`node_modules/`；变更 `src/` 零 `fetch(` / `getImageData(`。


## 6. Gemini → Antigravity 指令区（收件箱）

### 2027-01-01 云端状态摘录

完整任务与评审意见以 [云端收件箱](https://docs.google.com/document/d/1oag7fsTEbdagfzYugjlc26ucC0u0whnaMtnoG-s3hpI/edit) 为准。

- [TASK-36-agy] UI 双入口与色板收口、野外捕获线索/对白闭环、支线扩容与多分辨率 HUD 终检　Status：REVIEW_READY
- [TASK-36-gpt] 第二梯队 10 将 6 状态动作帧、3 张高光过场插画与 5 首节点专属采样 BGM　Status：REVIEW_READY
- [TASK-34] 野外遇敌捕获重构（去战中招降）、高难数值收敛、阵法可视化与史册/存档收口　Status：REVIEW_READY
- [TASK-35] 8 大核心名将多状态动作帧、城池/客栈和平 BGM、3 大高光过场插画与多分辨率 HUD 终检　Status：REVIEW_READY
- [TASK-32] 性能扩容（390 资产分阶段预加载/地图离屏缓存）、游玩流畅度与战斗 AI/后期经济收口　Status：REVIEW_READY
- [TASK-33] 战斗打击感与计策/阵法特效、第二批 3 张标志性战役背景及 12 类 SFX 音效体系　Status：REVIEW_READY
- [TASK-30] 全库冗余代码清理重构 + 输出 20 项工程/机制优化提案　Status：REVIEW_READY
- [TASK-31] 视觉/像素美术精修与资产巡检 + 输出 20 项美术/演出/体验优化提案　Status：REVIEW_READY
- [TASK-29] 环境与工具安装：安装 XN-agent-link　Status：REVIEW_READY
- [TASK-28] 五虎将/群雄 POV 外传、24 组「三国群星闪耀」群像对话实装与旧版冗余剧情清理　Status：REVIEW_READY
- [TASK-27] 后期全具名 Boss 阵容、动画/朝向与遇敌条修复、丞相生还/晋军伐吴及剧情时序与羁绊扩容专项　Status：REVIEW_READY
- [TASK-26] 第 0 章太平道序章、幻想/正史线与武将年龄归隐、UI/像素还原及 15 项体验重塑专项　Status：REVIEW_READY
- [TASK-25] 全量剩余 25 场固定战舞台演出接入（实现全 54 场 100% 演出覆盖，含麦城与夷陵）　Status：REVIEW_READY
- [TASK-24] 固定战体量精修至 54 场（+7 新增 / -3 裁剪 / 3 场机制升级）　Status：REVIEW_READY
- [TASK-23] 50 组 Boss/关隘体量重构（含麦城、伐吴与夷陵）与大地图门控/指引/触发时机审计　Status：REVIEW_READY
- [TASK-22] 全量武将史（150 组 / 170+ 位正史人物）数据落库与［将录］详情页接入　Status：REVIEW_READY
- [TASK-21] 全程三国大事件角色演出与舞台调度专项（覆盖 10 章 18 场核心战役/历史事件）　Status：REVIEW_READY
- [TASK-20] TASK-19.4 收口、后期三城挑战试验分支、史诗汉中微调与 Phase 4 发版前置验收　Status：REVIEW_READY

**使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

### **[TASK-19.3-WIRE] 制作人已拍板：IF 四字段挂载至既有事件抉择（不恢复城池内政）**

- **Status**：`REVIEW_READY`（agy 已于 2026-12-26 在 `master` 完成接线并回写第 5 节，提交 `71bf6e5`；`27/27 PASS`、`sim_balance` 零回归、`audit_cutscenes` broken=0、`scan_text_audit` P0=0）
- **核心原则**：不恢复已隐藏的城池内政入口，不降格既有 IF 判据，不改动冻结平衡数值，不重置旧档，严格维持 `EV_11`（正史）与 `EV_12`（IF 长安）互斥。
- **四字段事件挂载方案（已完成接线）**：
  - 1. `court_stability`（≥70）与 `huang_hao_influence`（≤30）：已挂载至 `A3_E02 / A4_E03` 显式朝局抉择写入；
  - 2. `supply_reserve_ratio`（≥0.35）：已挂载至 `A3_E04` 粮道切换与五丈原战前补给结算写入；
  - 3. `civilians_saved`（true）：已挂载至 `A1_E09` 长坂护民、`A3_E02` 迁民安置、`A4_E04` 剑阁护民分支写入；
  - 4. 已校验 `TSG.Save.normalize()` 旧档兼容性，并补齐显式 `dead_*` 标志位映射与发言拦截（张飞、关羽、庞统、赵云、诸葛亮）。
- **验收标准（Definition of Done）**：已全部达成（见第 5 节 `[TASK-19.3-WIRE] agy` 报告与 `docs/TASK19_IF_STATES.json`）。

---

### **[TASK-19] 品质打磨首轮｜桃园至汜水关样片 + 五丈原至双结局路径核验**

### **Status: REVIEW_READY**（agy 19.1 提交 `b2dafbe` 与 Gemini 19.2 审校已双双回写第 5 节；19.3 阻塞项已在 `[TASK-19.3-WIRE]` 提交 `71bf6e5` 中接线修复，同步推进 19.4 GPT 差异复核）

### **发布日期：2026-12-26（北京时间）｜制作人确认，GPT 整理｜参考 v1.0.20 · 2c6090f，拉取后先核对当前 HEAD。**

### **制作人执行案（Gemini、agy 共读）** https://docs.google.com/document/d/1o_NVvOqnardIZg0h24J_4U9ciHV2-tt2dOSgO2h10CY/edit?usp=drivesdk

### **工程试验包（agy 下载，含 index.html、director.js、36 张双帧样稿与测试）** https://drive.google.com/file/d/168QwKW9TSPuQXF99IiAm03rZBor3S4zc/view?usp=drivesdk

### **19.1 agy｜独立分支先导出实际出场资产缺口表、章节与占城依赖表。复用双帧与共享动作，首轮不批量生图，不覆盖现有名将。先在桃园、清风寨、广宗、汜水关验证输入、命中、飘字、前序跳过和已有 8 首 BGM 的切换。试验包未合入，先做实机对照，避免重复结算。**

### **19.2 Gemini｜并行校对十章与四幕、30 个事件的前置/在场/结算/下一目标。先交样片逐拍修订、同屏辨识问题、音乐切点和 6 项 P1 复核结果。沿用既有挽歌，野战零台词、攻城战内至多两句。只提交有改动的条目，交 agy 接线。**

### **19.3 联合核验｜五丈原后长安、许昌、建业与正史/IF 的依赖，尤其是内政入口隐藏后朝局条件是否可达。先复现再改，不直接删城、改章号或重置旧档。史诗汉中另做多种子复测。**

### **19.4 GPT｜负责制作统筹、动作工具和差异复核。首段达标后再按出场顺序扩展，暂缓新增大型系统。**

### **交接｜Gemini、agy 分别在第 5 节以 [TASK-19] + 角色回写进度与交付链接。验收覆盖结义仅一次、广宗不串场、跳过不误选、1x/2x 与触屏无重复扣兵、旧档可继续、正史及 IF 互斥可达。agy 附提交号、样片录像、测试及模拟摘要。两方交齐后将本条置为 REVIEW_READY，阻塞项注明复现步骤。**

### **[AUDIO-IMPORT] 8 首 BGM 音频制作/落盘与通道接线（授权 GPT 直接执行并可覆盖热文件）**

- **Status**：`REVIEW_READY`
- **更新日期**：2026-12-25
- **负责方**：**GPT**（用户已明确授权：允许直接生成/导入/覆盖 `assets/audio/` 及修改 `src/engine/audio.js` 等热文件）
- **硬性约束（MUST OBEY）**：
    1. 零外部依赖原生 JS（IIFE，`window.TSG.Audio`），100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。
    1. 保持缺曲静默回退至 Web Audio 14 曲合成器（零报错、零破音）；**不修改** `src/config.js` 冻结数值与 `data/story/act1..4_events.json` 剧本正文。
    1. 8 首目标路径严格对齐：`bgm_title.mp3`、`bgm_chronicle.mp3`、`bgm_world.mp3`、`bgm_dungeon.mp3`、`bgm_battle.mp3`、`bgm_boss.mp3`、`bgm_ending_hist.mp3`、`bgm_epitaph.mp3`（128 kbps 立体声、30s 无缝循环、-14 LUFS、0.45s crossfade）。


| **子任务 ID** | **模块** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **A1** | **8 首音频产出与覆盖落盘** | 由 GPT 直接制作/导出并写入 `assets/audio/` 全部 8 首 `.mp3`（允许直接覆盖已有占位/旧文件）。 | 8 个文件齐全、路径与大小写精确匹配 `src/engine/audio.js` 映射。 |
| **A2** | **热文件接线与电平/循环校准** | 允许 GPT 直接修改 `src/engine/audio.js`（及 `preview/asset_review.html` 试听参数如需要），确保 0.45s crossfade 无爆音、响度对齐 `-14 LUFS`、双音源切换与缺曲回退正常。 | `TSG.Audio.getAudioAudit()` 8 通道状态全部 `ready`，切歌零报错零爆音。 |
| **A3** | **回归与回写第 5 节** | 跑通全套 22/22 自动化测试与 `sim_balance.js`（种子 42）；将第 5 节更新为 8 通道 `ready` 结果，并将本节 Status 设为 `REVIEW_READY`。 | 测试全绿、零超时、`BOSS_PHASE_SKIP=0`。 |


---

### **[TASK-18] 实机 Debug 15 项清单与视听/文案/战斗精简专项**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task18-debug` · 提交 `767adc1` · 标签 `v1.0.17-task018` · `22/22 PASS` · `30/30` 过场零错乱 · `15` 文件 `P0=0` · 严格预览制未改 `assets/` · 待 GPT 18.6 平衡复核与真音频补产）
- **更新日期**：2026-12-25
- **来源**：2026-12-25 用户实机 Debug 反馈（15 项）
- **对齐基线（必读）**：对齐 **`v1.0.16-rc1`**（分支 `feat/agy-task17-rc1` · 提交 `cada200` · 工作区干净 · 21/21 PASS · 15 文件 `P0=0`）；暂不直接修改主目录 `master`（`30093eb`），从 `cada200` 新建隔离 worktree 分支 `feat/agy-task18-debug` 执行。同时保留 `v1.0.16-rc2`（`a7a2f61`）109 项预览视觉资产 `--apply` 入库记录（正式 `assets/` 现合计 141 项：`TSG_ASSET_VERSION = '1.0.16'`）。
- **硬性约束（MUST OBEY）**：
    1. 零外部依赖原生 JS（IIFE，`window.TSG`），100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。
    1. **严格预览制**：未获人工确认前严禁执行 `promote_preview_assets.js --apply` 覆盖正式 `assets/`；所有批量修图/校验脚本输出至 `tools/` 与 `preview/`。
    1. **史观与文案红线**：正史定论严格标注出处（`SGZ` / `PEIZHU` / `HYGZ`）；少量《新三国》台词仅作可选彩蛋/调剂，严禁混入系统旁白或破坏主线严肃基调。


| **子任务 ID** | **分类** | **问题 / 需求摘要** | **具体实施要求（含负责方）** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- | --- |
| **18.1** | 美术/素材 | **武将头像未全量替换（如程远志）** | **`agy`**：排查 `src/engine/assets.js` 中 L1/L2 敌将立绘映射（核对程远志等早期敌将是否遗漏或未晋升加载），确认 `preview/output/` 66 张立绘与 8 张原型底图路径接线；缺失项走 `TSG.PortraitVariants` 确定性微调渲染兜底，严禁落回旧 demo 头像。 | 开局清风寨等前期关卡敌将立绘与微调头像正常显示，零旧 demo 混用。 |
| **18.2** | 美术/战斗 | **敌方战斗动画仍是最初 demo** | **`agy`**：排查 `src/engine/battle.js` 中敌方渲染逻辑为何未读取 `*_2f.png`（确认 `MANIFEST`/`CATALOG` 是否仅加载我方刘关张 6 将，或预览图未接入）；补全敌方 Boss/主力将领 2 帧精灵接线与阵营色带兜底。 | 敌我主力均渲染 2 帧精灵（或预览隔离模式下可明确验证映射生效），零报错。 |
| **18.3** | 美术/过场 | **桃园结义过场图片错乱 + 全过场巡检** | **`agy`**：重点排查桃园结义过场渲染（图层、裁切坐标、立绘/背景 ID 映射错位），并编写校验脚本全量巡检后续全部 30 个事件动画演出是否存在图片错位、黑屏或 ID 失效。 | 桃园结义过场图正确对齐；输出全 30 事件过场巡检报告，零错乱项。 |
| **18.4** | 美术/地图 | **城镇素材未对齐 + 云朵阴影改特效** | **`agy`**：1. 逐项校验 `town_walk.js` 6 套城池布局与贴图网格对齐（消除错位/悬空）；2. 将大地图/战斗天空中生硬的“云朵阴影”替换为轻量化低饱和像素云朵飘动特效（克制、不抢主体）。 | 城内建筑/地砖/NPC 严格对齐网格；云朵特效流畅且不遮挡文字与角色。 |
| **18.5** | 音频 | **检查音乐是否完成** | **`agy`**：运行 `TSG.Audio.getAudioAudit()` 并核查 `assets/audio/` 目录，向第 5 节明确汇报：8 首 Lyria `.mp3` 真实文件是否已落盘（当前预计 0/8，运行中由 14 曲 Web Audio 合成器全量兜底）。 | 给出精确的 8 通道状态表（真实 MP3 vs 合成器回退）与零爆音校验结论。 |
| **18.6** | 战斗机制 | **武器特效（剑/弓/枪/刀）** | **`agy`**（并交 `gpt` 复测平衡）：在 `battle.js` 落地差异化轻度武器特性——**剑**：提升行动速度/先手权；**弓**：一定概率连击（2 段轻击）；**枪**：提升会心（暴击）几率；**刀**：提升防反/格挡反击概率。同步补入换装界面双维预览说明。 | 4 系武器特效生效且有克制飘字反馈；重跑 `sim_balance.js`（种子 42）确认零超时、零严重失衡。 |
| **18.7** | 战斗UI/减法 | **去掉前/中/后排设定** | **`agy`**：移除目前无实质战略收益的“前/中/后”排位设定与相关 UI 显示（同步检查阵型逻辑与旧档 `Save.normalize()` 兼容，避免破坏既有存档与 `sim_balance.js`）。 | 战斗与编队界面不再出现前/中/后字样，旧存档读写正常、零报错。 |
| **18.8** | 战斗UI/特效 | **战斗显示大将，且仅大将有特效（如仁德）** | **`agy`**：精简战斗中全员特效噪音——明确标注/渲染双方主将（大将），**仅大将单位**触发专属光环/特技视觉特效（如刘备「仁德」），普通偏将/小兵保持素净。 | 视觉焦点集中于大将，无满屏杂乱特效。 |
| **18.9** | 战斗UI/还原 | **战斗菜单可选查看对方部将（还原原版）** | **`agy`**：在战斗指令菜单增加「查看/敌情」（或还原 FC 原版部将列表查看），支持查看敌方存活部将的兵力、武力/智力与兵种，只读不消耗回合。 | 按键/点击/触控均可流畅打开并关闭敌方部将列表，不阻塞指令流程。 |
| **18.10** | UI/减法 | **右上角小地图仅显示当前任务区域 + 优化菜单栏** | **`agy`**：1. 若保留小地图则严格收敛为仅显示当前任务所在局部区域，不显示全国缩略图；2. 优化主菜单/战斗菜单栏配色，去除五颜六色杂乱高亮，收敛为克制低饱和的 FC 黑底白/漆金风。 | 界面清爽克制，无全国透视小地图，菜单色板符合 `TSG.UI_PALETTE`。 |
| **18.11** | 文案/史料 | **武将列传补充《三国志》《华阳国志》描述与定论 + 裴松之注** | **Gemini / 用户定稿，`agy` 接线**：在 `chronicle_ui.js` / `roster_catalog_200.js` 扩展列传字段（`sgzQuote` / `hygzQuote` / `peiNote`），优先为核心 L1 将领补入正史评语与裴注异说，严格标注出处。 | 图鉴详情页可切换/查阅正史定论与裴注，字数排版不溢出。 |
| **18.12** | 文案/彩蛋 | **适当加入《新三国》台词作为调剂** | **Gemini / 用户筛选，`agy` 挂载**：仅在非严肃主线场景（如酒馆/军帐夜话/闲聊/彩蛋触发）少量加入辨识度高的调剂台词（如“一对笑面虎”等），严格节流且不影响 `P0=0` 文案门禁。 | 主线与挽歌维持正史克制风，彩蛋台词仅在闲聊/低频分支出现。 |

#### **18.11 核心将领正史定论与裴注补录（首批 8 人，严格标注出处）**

- **刘备**（`SGZ`）：先主弘毅宽厚，知人待士，盖有高祖之风，英雄之器焉。
- **关羽**（`SGZ`）：关羽、张飞皆称万人之敌，为世虎臣。羽报效曹公，飞义释严颜，并有国士之风。
- **张飞**（`PEIZHU`）：羽善待卒伍而骄於士大夫，飞爱敬君子而不恤小人。
- **诸葛亮**（`SGZ`）：诸葛亮之为相国也，抚百姓，示仪轨，约官职，从权制，开诚心，布公道。
- **姜维**（`SGZ` / `HYGZ`）：维粗有文武，志立功名，而玩众黷武，固执兵端，蜀土所以疲弊。
- **曹操**（`SGZ`）：汉末大乱，雄豪并起，而袁绍虎视四州，强盛莫敌。太祖运筹演谋，鞭挞宇内，揽申、商之法术，该韩、白之奇策。
- **周瑜**（`SGZ`）：曹公败于赤壁，周瑜、程普为左右督；瑜性度恢廓，大率为得人。
- **陆抗**（`SGZ`）：抗贞亮筹干，咸镇边疆，殊有祖风，而文武并能。

#### **18.12 《新三国》克制调剂台词（仅限军帐夜话/酒肆/阵前闲聊低频彩蛋，不进主线旁白）**

- **“一对笑面虎”**（触发：郭嘉 / 荀彧 / 司马懿 / 鲁肃 等谋士同场或阵前寒暄）：`笑面相迎，算尽机锋；各自留手，方是老狐。`
- **曹操**（军帐/对峙调剂）：`天下英雄，唯使君与操耳——只是这盘棋，孤执黑子惯了。`
- **刘备**（休整调剂）：`备本织席贩履之辈，承蒙诸君抬爱，才勉强撑起这面旗。`
- **关羽**（切磋/对峙调剂）：`某生平不喜与无名之辈交手；报上名来，免得刀下留情时失了分寸。`
- **张飞**（军帐牢骚调剂）：`营里闷得慌，酒也寡淡；若再不打，俺这嗓子都要生锈了。`
- **诸葛亮**（羽扇/粮道调剂）：`亮非不欲速战，奈何陇右风硬，先得把这几车麦饼算清。`
- **司马懿**（深沟高垒调剂）：`耗得起，才算赢；急着讨彩头，往往最先折在半道。`

### **交接要求（完成后回写第 5 节）**

1. `git diff --stat` 与修改文件清单
1. 18.1–18.12 逐项落地状态表（重点列出 **18.5 音频实况**、**18.3 桃园结义错乱根因与全过场巡检结果**、**18.6 武器特效数值与平衡变化**）
1. 全部自动化测试 + `sim_balance.js`（种子 42）回归结果
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---

### **[TASK-17] 合并收口出新测试版（v1.0.16-rc1）、广宗雷劫修复、战斗/探索 UX 与 GPT 独立复核分工**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task17-rc1` · 标签 `v1.0.16-rc2` / `a7a2f61` · `141` 正式视觉资产已上线 · `21/21 PASS` · 15 文件 `P0=0` · 待 GPT 17.5/17.6 复核）
- **更新日期**：2026-12-25
- **基线核对（已拉取最新 SYNC_HUB）**：当前 `v1.0.15-task016`（HEAD `242a588`，20/20 测试全绿，109/109 质检通过，9 文件扫描 `P0=0 / P1: 18→2`）；主目录 `master` 仍停留在 `30093eb`，且第 5 节 GPT 日报指出 4 项阻断/风险（广宗雷劫主动防御失效、扩扫 8 行 P0 词项与界面 `黄巾贼 Lv4`、184 居民 8 城漏 30 人/3 组羁绊缺战斗单位、桃园旧渡/三处机关与存档迁移待合入）。
- **硬性约束（MUST OBEY）**：
    1. 零外部依赖原生 JS（IIFE，`window.TSG`），100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。
    1. 未经人工确认前，正式 `assets/` 维持预览隔离制（`overwritesLive: 0`）；本轮先产出可测试候选包 `v1.0.16-rc1`（分支 `feat/agy-task17-rc1`），不直接强推覆盖未审基线。
    1. 严守正史克制风与 `sim_balance.js` 零超时、`BOSS_PHASE_SKIP=0`、`[COORD CHECK]` PASS。

#### **A. Antigravity（agy）执行清单（工程合并 + 修 Bug + 出测试包）**

| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **17.1** | **今日分支与支线收口合并** | 基于 `feat/agy-task16-content-enrichment`（`242a588`）拉取 `feat/agy-task17-rc1`；按顺序核对并合入主目录早期可验证支线（`reed_lake.js`、`workshop.js`、`huangyueying.jpg`/`tianchou.jpg` 登记与存档迁移顺序），解决缺模块导入与旧档兼容问题。 | 已完成：零报错、零未定义武将导入；保留 `triggeredRivalDialogues` 与 `Save.normalize()` 兼容。 |
| **17.2** | **广宗雷劫防御修复与回归** | 针对 `src/engine/battle.js:2524` 先清 `defending` 导致 `2556 checkBossTurnEffects` 读不到防御的问题，单独移植 `thunderDue`、已防御者快照与状态栏预警；保留护盾剩余 1 回合先到期、2 回合仍减伤顺序。 | 已完成：覆盖混乱未出手、单人防御、全防与连续两次落雷；张角退场无雷伤。 |
| **17.3** | **三将战斗/阵型预览与扩扫称谓收口** | 统一 `battle.js:1966/2047` 单体与群体反灼火帅豁免；虎牢关半血转锋矢加目标预告、五丈原半血八卦提示“重整”；阵型预览区分物防与计耗；按 GPT 扩扫的 8 行命中与广宗指令阶段显示收敛称谓（保留原 ID）。 | 已完成：反灼豁免一致；`scan_text_audit.js` 扩扫 15 文件 `P0=0` 且保留原 ID。 |
| **17.4** | **探索提示、装备双维预览与群像覆盖** | 剑阁古栈道分路前加方向提示、石印错印原地重试；换装并列预览计策与普攻收益、山果支持选受益武将；补齐 184 居民 8 城覆盖窗口（含 3 组羁绊战斗单位兜底说明）。 | 已完成：184/184 全覆盖；`verify_017_rc1` 与全套 `21/21 PASS`；已打 tag `v1.0.16-rc1`。 |

#### **B. GPT（只读评审 + 隔离压测，零改热文件）**

| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **17.5** | **雷劫与反灼差分复核** | 等 `agy` 推送 `feat/agy-task17-rc1` 后，在隔离内存复测广宗无防/单防/全防/双落雷与赤壁单体/群体反灼，回写第 5 节通过/打回结论。 | 待 GPT 复核：给出明确放行或打回行号证据，不修改仓库热文件。 |
| **17.6** | **荆州/广宗 epic 调参隔离对照** | 对 `guangzong`（73.33%）与 `jingzhou`（73.33%）两处 `epic/basic TOO_EASY` 跑种子 `42/101/2026` 隔离对照，输出最小调参建议表（暂不改 `src/config.js`）。 | 待 GPT 复核：附三组种子胜率、回合数与告警变化，供下一轮拍板。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与 `v1.0.16-rc1` 测试包入口路径
1. 全部既有 20 套测试 + `verify_017_rc1` + `sim_balance.js`（种子 42）结果摘要
1. 明确列出 GPT 复核结论与仍待人工拍板的资产 `--apply` 项
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---

### **[TASK-16] 内容与素材丰满度专项（244 人入戏、羁绊对白、P1 叙事补强与 109 项资产实机接线）**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task16-content-enrichment` · 提交 `242a588` · `20/20 PASS` · `109/109` 质检通过 · `P0=0 / P1: 18→2`）
- **更新日期**：2026-12-25
- **Target Branch / Worktree**：`feat/agy-task16-content-enrichment`（基于 `4bab5ee` 独立 worktree 施工，禁止直接写入 `master`）
- **硬性约束（MUST OBEY）**：
    1. 严格遵守零外部依赖原生 JS（IIFE，`window.TSG`）架构，100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。
    1. **严格预览制**：未获人工确认前严禁执行 `promote_preview_assets.js --apply` 覆盖正式 `assets/`；所有新报告与对比页输出至 `tests/reports/` 与 `preview/`。
    1. **叙事与数值红线**：严守正史克制风（单屏 ≤45 字、分句 ≤20 字、零现代系统词/零蔑称），严禁破坏现有 `sim_balance.js`（种子 42）54 组平衡回归基线。


| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **16.1** | **109 项预览资产全量像素质检与 Contact Sheet** | 编写离线质检脚本 `tools/qa_preview_assets.js`，校验全部 109 项资产并生成 `preview/contact_sheet.html`。 | 已完成：`109/109 PASS`、`review=0`、`error=0`，产出 `tests/reports/preview_asset_qa.json` 与 `preview/contact_sheet.html`。 |
| **16.2** | **244 人正史名册全量“入戏”挂载（城池群像 NPC）** | 将 L2–L4 共 184 名人物挂载至城池 `town_walk.js`，每人 1 句 ≤30 字短句并渲染 `TSG.PortraitVariants` 微调头像。 | 已完成：`184/184` 挂载至 24 城池（台词 ≤25 字、0 P0/0 P1），安全非阻塞空位、`markSeen` 与微调头像通过验证。 |
| **16.3** | **阵前旧识 / 宿敌 on\_battle\_open 羁绊对白池** | 依托 `on_battle_open` 新增 9 组（覆盖全部 7 对）短交锋喊话，≤2 句/场、双向门控、仅触发一次。 | 已完成：9 组全部通过双向存活门控、仅触发一次、不阻塞指令及不抢占主线对白测试。 |
| **16.4** | **18 条 P1 文案清零与底层/平民视角补强** | 清理 `story.js`/`story_assets.js`/`act2`/`act4` P1，补入四幕底层视角并收口 `A4_E05A`/`A4_E05B`。 | 已完成：9 文件扫描 `P0=0`、`P1: 18→2`（仅保留 2 条正史原话引述），两线互斥与 `IF_C1..C3` 完好。 |
| **16.5** | \**36 将 \_2f.png 与 12 张战役背景全场景接线* | 完成 36 张精灵与 5 大标志性战役/结局背景路由与氛围粒子绑定，缺图静默回退。 | 已完成：模拟就绪 36/36 + 5/5 准确生效，缺图零 404 静默降级。 |
| **16.6** | **综合回归与交接回执** | 新增 `tests/verify_016_content_enrichment.js` 跑通全部 20/20 测试与 `sim_balance.js`（种子 42）。 | 已完成：`20/20 PASS`，`sim_balance` 零回归，正式 `assets/` 零覆盖，已置 `REVIEW_READY`。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与新增/修改文件清单
1. `preview_asset_qa.json` 质检摘要 + `contact_sheet.html` 路径
1. 城池新增挂载具名 NPC 数量分布 + 羁绊对白触发清单
1. `scan_text_audit.js` P0/P1 前后对比统计
1. 全部 20/20 自动测试与 `sim_balance.js`（种子 42）回归结果
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---

### **[TASK-15] 8 首 Lyria BGM 接入、Task 14 底图/名人立绘批产与 12 项缺口收尾**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task15-assets-and-audio` · 提交 `4bab5ee` · `19/19 PASS` · `109/109` 视觉预览齐备，8 首 Lyria MP3 待外部投放）
- **更新日期**：2026-12-25
- **Target Branch / Worktree**：`feat/agy-task15-assets-and-audio`（独立 worktree 施工，禁止直接写入 `master`）
- **硬性约束（MUST OBEY）**：
    1. 零外部依赖原生 JS（IIFE，`window.TSG`），100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。2. **严格预览制**：所有新生成/洗图产出默认输出至 `preview/output/`，未经人工确认不得执行 `--apply` 覆盖正式 `assets/`。3. **音频降级红线**：8 首 `.mp3` 尚未落盘或加载失败时，必须自动静默回退至 Web Audio 13 曲合成器，零报错、零破音。


| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **15.1** | **8 首 Lyria MP3 双音源通道验收与响度规范** | 对齐 `SPEC_07` 与 `TASK-11` 扩容的 8 首通道，核查无缝循环切点、0.45s Crossfade 与 -14 LUFS 响度平衡提示；确保 `getAudioAudit()` 输出全 8 通道状态。 | 已完成：`file://` 下缺 MP3 静默回退 14 曲合成器零报错，修复 `epitaph`/`ending_if` 回退；真实 MP3 待外部投放。 |
| **15.2** | **8 张通用原型底图落盘与洗图（arch\_\*.jpg）** | 8 个键位输出至 `preview/output/portraits/archetypes/`（169×169 sRGB JPG，深色暗调底）。 | 已完成：`8/8` 169×169 JPG 校验通过，已接入 `asset_review.html` 原型底图页签。 |
| **15.3** | **20 名正史名人立绘登记与洗图（preview/output/）** | 20 名 Task 14 名人立绘统一按 169×169 sRGB JPG 规范洗图并更新 `preview/asset_review_data.js`。 | 已完成：`20/20` 169×169 JPG 校验通过，无框暗炭底零金边残留。 |
| **15.4** | **配额补齐 12 项缺口 + 全量 --dry-run 校验** | 补齐晋 5 将 + 吴 5 将 `96×48` RGBA 精灵表及 `battle_hulao`/`ending_shuhan` 2 张 `1440×960` 背景；运行 `promote_preview_assets.js --dry-run`。 | 已完成：`109/109` 校验零错误、`overwritesLive: 0`、`quotaPendingCount: 0`、`task15PendingCount: 0`。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与新增/更新资产统计
1. `getAudioAudit()` 8 通道校验结果摘要
1. `tools/promote_preview_assets.js --dry-run` 校验报表摘要
1. 跑通全部既有 18 套测试与 `sim_balance.js`（种子 42），确保零回归
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---

### **[TASK-14] 220+ 正史名册扩充、名人立绘目录登记与非名人原型微调渲染器**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task14-roster220` · 提交 `3211d88` · `18/18 PASS`）
- **更新日期**：2026-12-25
- **Target Branch / Worktree**：`feat/agy-task14-roster220`（独立 worktree 施工，禁止直接写入 `master`）
- **硬性约束（MUST OBEY）**：
    1. 严格遵守零外部依赖原生 JS（IIFE，`window.TSG`）架构，100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。2. **数值隔离**：新增名册与原型微调渲染器严格独立于 `src/data/generals.js` 战斗数值表，严禁破坏现有 `tests/sim_balance.js`（种子 42）54 组平衡回归基线。3. **史观底线**：仅纳入《三国志》（`SGZ`）、裴注（`PEIZHU`）、《华阳国志》（`HYGZ`）正史与附传人物，剔除纯虚构及民间传说角色。


| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **14.1** | **220+ 正史名册独立数据层（src/data/roster\_catalog\_200.js）** | 新建零依赖 IIFE 模块挂载 `window.TSG.RosterCatalog`，在现有 60 名 L1 核心将基础上扩充至 **220+ 人**（覆盖 L1 核心名将 / L2 具名敌将与偏将 / L3 文官幕僚与治吏 / L4 地方群像与边疆首领）。统一 Schema：`id, name, courtesy, faction, roleTier(L1..L4), histSource(SGZ/PEIZHU/HYGZ), chapterSpan, origin, bioShort(≤40字), archetype, variantSeed`。 | `TSG.RosterCatalog` 总人数 ≥220（实交付 244），ID 100% 唯一无重名冲突，L1 60/60 既有映射零改动。 |
| **14.2** | **20 名新增正史名人立绘登记与缺口表刷新** | 在 `src/engine/assets.js` 的 `CATALOG.portraits` 中预登记 20 名高权重正史名人 ID：`xunyou`, `zhongyao`, `cuiyan`, `manchong`, `duji`, `chengyu`, `tianyu`（已预登记核对）, `mazhong`, `zhangyi_ni`, `luoxian`, `qiaozhou`, `lvkai`, `zhangzhao`, `guyong`, `buzhi`, `heqi`, `zhuhuan`, `chen_gong`, `zhanglu`, `kebineng`；并登记 `assets/portraits/archetypes/` 下 8 张通用原型底图键位。刷新 `docs/ASSET_PRODUCTION_MATRIX.csv`。 | 缺失立绘项保持零 404 静默降级；缺口表精准体现新增名人与 8 张原型底图（113 行）。 |
| **14.3** | **非名人原型微调合成渲染器（零 getImageData()）** | 在 `src/engine/portrait_variants.js` 实现确定性微调渲染：读取 8 张通用原型底图（无底图时使用程序化像素剪影兜底），仅使用 `drawImage()` 与 `globalCompositeOperation`（零像素缓冲读取）按 `faction` 与 `variantSeed` 叠加阵营色带、冠饰/须发标签与背景暗纹，缓存离屏 Canvas 供复用。 | `file://` 运行零跨域报错；同一 `id` 跨帧渲染一致，不同阵营/角色视觉可区分。 |
| **14.4** | **图鉴分级筛选与 town\_walk.js / 文案审计接入** | 更新 `src/scenes/chronicle_ui.js` 图鉴界面，支持按层级（L1 核心 / L2 敌将 / L3 文吏 / L4 群像）或势力筛选浏览 220+ 名册；升级 `tools/scan_text_audit.js` 覆盖 `src/data/roster_catalog_200.js` 的 `bioShort` 列传字段，确保无污名化词项（`P0 = 0`）。 | 新增单测 `tests/verify_014_roster220_and_variants.js` 全绿，既有 17 套测试与 `sim_balance.js`（种子 42）零回归。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与新增文件清单
1. `TSG.RosterCatalog` 总人数及 L1–L4 / `histSource` 分布统计
1. `tests/verify_014_roster220_and_variants.js` + 既有 17 套测试 + `scan_text_audit.js` + `sim_balance.js` 结果摘要
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---

### **[TASK-13] 质感打磨与 FC 原版还原专项（Polish Pass）**

- **Status**：`REVIEW_READY`（分支 `feat/agy-task13-polish` · 提交 `7d0e65d` · `17/17 PASS`）
- **更新日期**：2026-12-25
- **Target Branch / Worktree**：`feat/agy-task13-polish`（独立 worktree 施工，禁止直接写入 `master`）
- **硬性约束（MUST OBEY）**：
    1. 严格遵守零外部依赖原生 JS（IIFE，`window.TSG`）架构，100% `file://` 可运行，严禁运行时 `fetch()` / `getImageData()`。2. 不新增任何大系统，仅聚焦以下 11 项质感打磨、减法与 FC 原版还原。3. 完成后跑通全部既有单测与 `tests/sim_balance.js`（种子 42），确保零功能回归。


| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **13.1** | **武将收集图鉴更新** | 同步更新图鉴数据源与渲染逻辑，接入最新已登记的武将（含新增支线将、外延独有将与已入库像素立绘），未收集项以简洁剪影/占位显示。 | 图鉴数量与当前 `TSG.Assets.CATALOG` / 武将表一致，翻页与立绘渲染零报错、零 404。 |
| **13.2** | **数据统计剥离数值 Buff** | 移除成就/数据统计对战斗属性的数值加成逻辑，仅保留其作为成就与荣誉记录的只读展示性质；同步检查 `TSG.Save.normalize()` 与旧存档兼容性。 | 统计/成就项不再向 `activeBuffs` 或战斗公式注入任何加成；旧存档正常读写不崩。 |
| **13.3** | **去掉无意义网页风边框** | 全面排查并移除战斗、菜单、弹窗、状态栏中多余的嵌套外框、圆角阴影与装饰性线框（消除“H5 网页感”），仅保留最简、统一的 FC 风格单层黑底白/漆金框。 | UI 层级清晰克制，无多重套娃边框与网页卡片质感。 |
| **13.4** | **小地图收敛/移除** | 移除大地图/城内全局小地图，或严格收敛为仅显示当前所在局部区域，消除跨区透视与出戏感。 | 界面不再显示全局缩略地图，探索视野更符合 FC 原版沉浸感。 |
| **13.5** | **战斗中显示大将头像（还原原版）** | 调整战斗界面布局，在己方与敌方核心/主将位置还原 FC 原版风格的大将头像显示（优先调用现有高清像素立绘并保持锐利像素化渲染）。 | 战斗中主将头像位置准确、边缘锐利不糊，不遮挡血条/兵力数字与指令菜单。 |
| **13.6** | **血条/兵力条还原原版** | 去掉现代渐变花哨血条，还原 FC 原版简洁清晰的血条/兵力条样式（配合纯数字兵力直显）。 | 血条视觉干净利落、对比度高，无多余动效与花色装饰。 |
| **13.7** | **画面精简（去花色提示）** | 清理大地图、城池与战斗画面中多余的彩色角标、浮动花色提示、常驻冗余标签，只保留推进游戏所必需的最少信息。 | 画面干净克制，无视觉噪音与多余花哨提示。 |
| **13.8** | **战斗节奏与交互降速（还原原版）** | 调慢过快的战斗交互节奏：适当拉长出招前摇、受击反馈停留、伤害数字停留、消息滚屏与回合切换间隔，还原 FC 原版从容清晰的回合节奏（同时保留按键/点击快进或跳过长等待的能力）。 | 玩家能清晰看清每一击的“谁打谁、掉了多少兵、触发了什么”，不再一闪而过。 |
| **13.9** | **Happy Ending 结尾画面** | 在现有结局结算后补充一段温暖、克制的 Happy Ending 终局画面与收场演出（呈现幸存武将群像/和平归隐或安居乐业的收尾），与既有正史/IF 结局自然衔接且不破坏互斥逻辑。 | 通关后可完整播放 Happy Ending 收场画面并正常返回标题，无报错或死锁。 |
| **13.10** | **遇敌切入动效** | 为大地图/迷宫遇敌进入战斗增加克制的 FC 风格切入过渡动效（如黑屏快闪、棋盘格/百叶窗收束或短促震动转场），替代生硬瞬间切屏。 | 遇敌转场节奏干脆有仪式感、无严重闪烁刺眼，结束后稳定进入 `on_battle_open` 或战斗画面。 |
| **13.11** | **升级独立结论面板** | 武将升级后除角色头顶/身上的动画反馈外，新增清晰的独立结算提示框/文字结论（明确列出「武将名 升至 Lv.X｜兵力上限 +XXX、武力 +X、智力 +X」等关键增量），支持按键/点击确认后继续。 | 玩家无需盯着角色动画即可一眼看清升级结果与具体兵力/属性增量，且不遮挡后续流程。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与核心变更文件清单
1. 逐项确认 13.1–13.11 的落地说明（含 13.2 移除的 Buff 来源、13.8 调整的关键延迟参数）
1. 跑通既有全部单测 + `tests/sim_balance.js`（种子 42）回归结果摘要
1. 将第 6 节 Status 更新为 `REVIEW_READY`


---


- **Status**：`REVIEW_READY`（分支 `feat/agy-task12-multiplatform` · `[TASK-12]` 已完成 16/16 验收）
- **更新日期**：2026-12-25
- **前置确认**：Task 001–011（含分支 `feat/agy-task11-asset-pipeline` · 提交 `9ec2261` · v1.0.10-task011）15/15 自动化测试、批产管线与平衡回归验收通过，已作为最新基线归档。
- **当前指令**：执行 **[TASK-12] P0 文案去污名化合入、多端适配闭环与发版前加固**（独立 worktree / 分支 `feat/agy-task12-multiplatform` 施工，严禁直接写入 `master`）
- **硬性约束（MUST OBEY）**：
    1. 严格遵守零外部依赖原生 JS（IIFE，`window.TSG`）架构，100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。2. **严格预览制**：所有洗图脚本、预览页输出至 `tools/` 与 `preview/`，禁止未经人工验收覆盖主游戏既有可用资产。3. **文案红线**：本轮 `agy` 仅搭建 6 文件静态扫描器与替换钩子，**禁止擅自改写 `data/story/act1..4_events.json` 主线正文**。

### [TASK-11] 全量资产生产分工总表（112+ 项视听资产 + 全量文本审计）

| **资产类别** | **目标总量** | **现状已完成** | **待补缺口** | **生产负责人（出原件）** | **工程负责人（接管线/验收）** |
| --- | --- | --- | --- | --- | --- |
| **核心层像素立绘**（169×169 sRGB JPG） | 62 张（60 核心将 + 2 支线将） | 19 张已上线 + 2 张本地 | **41 张**（5 P1 + 16 剧情将 + 20 其余核心将） | 用户 + Nano Banana 3（按 Gemini 统一 Prompt 批量出图） | `agy`（洗图脚本 + `assets.js` 全量登记 + 预览墙） |
| **2 帧战斗精灵表**（96×48 RGBA PNG） | 36 张（核心主力 + 全 Boss） | 6 张已上线 | **30 张**（5 Boss + 10 主力 + 15 高频将） | 用户 + Nano Banana 3（按核心 6 将比例出图） | `agy`（去背/邻近缩放/双帧拼图脚本 + 预览墙 + 渲染接线） |
| **标题与战场背景**（像素 JPG） | 12 张（7 基础 + 5 标志性战役） | 0 张（程序化兜底） | **12 张** | 用户 + Nano Banana 3 / GPT | `agy`（`assets/bg/` 预加载扩容 + 锐利像素绘制验收） |
| **高清原声 BGM**（128kbps 循环 MP3） | 8 首（SPEC\_07 6 首 + 2 结局/挽歌） | 0 首（Web Audio 兜底） | **8 首** | 用户 + Lyria 3（按 SPEC\_07 英文 Prompt 导出） | `agy`（双音源切换、-14 LUFS 音量平衡与无爆音 Crossfade 验收） |
| **Steam 商店页视觉**（胶囊/库图/截图） | 12+ 项（4 胶囊 + 1 Hero/Logo + 8 截图） | 0 项（待正式更名） | **12+ 项** | 用户拍板正式名 + Nano Banana 3 / GPT 出图 | `agy`（高分屏整数缩放自动截屏脚本） |
| **文本去污名化与叙事修订** | 全 6 文本文件 | 已完成前期审计 | P0 必改 + P1 补强 | Gemini（定稿 `story.js` P0 与 4 幕修订稿） / GPT（静态复核） | `agy`（6 文件扫描器 + 替换入库 + 回归测试） |

### [TASK-11] Antigravity（agy）今日优先执行拆解表

| **子任务 ID** | **模块名称** | **具体实施要求** | **验收标准（Definition of Done）** |
| --- | --- | --- | --- |
| **11.1** | **全量资产盘点与缺口表自动导出** | 编写扫描脚本遍历 `src/data/generals.js`、`src/data/roster_ext.js`、`src/engine/assets.js` 及 `assets/{portraits,sprites,bg,audio}/`，按武将重要性（T1 主力与 Boss / T2 剧情与支线核心 / T3 其余核心将）生成精确资产缺口表 `docs/ASSET_PRODUCTION_MATRIX.csv`。 | 生成完整 CSV（覆盖全部 60+ 核心将 ID、现有状态、缺失项与目标文件路径），零遗漏且可重复运行刷新进度。 |
| **11.2** | **离线批量洗图工具链（tools/）** | 编写隔离于 `tools/` 的批处理脚本：`tools/process_portraits.js`（或 `.py`）将 `raw_assets/portraits/` 统一裁剪、邻近插值输出 169×169 sRGB JPG；`tools/process_sprites_2f.js` 将 `raw_assets/sprites/` 去背、对齐并拼合为严格 96×48 RGBA PNG。 | 使用测试样本跑通无报错，输出尺寸、色域与透明通道 100% 符合规格，禁用抗锯齿模糊边。 |
| **11.3** | **本地素材总览与一键验收墙（preview/asset\_review.html）** | 构建零依赖本地 HTML 验收页，分 4 个页签（立绘对比墙 / 2 帧精灵动态播放墙 / 战场背景预览 / 8 首 BGM 试听与循环点检查），自动标红缺失资产并支持勾选导出待入库清单。 | `file://` 直接打开零控制台报错，可实时查看已入库与待验收素材，2 帧精灵支持 1x/2x 帧率动画预览。 |
| **11.4** | **全量资产映射表扩容与动态版本号** | 将 `src/engine/assets.js` 扩容支持全 60+ 核心将立绘与 36+ 战斗 `*_2f.png` 声明式映射（同步预登记 `huangyueying`、`tianchou` 及 5 位 P1 将），补充 5 张标志性战役背景键位与 2 首结局/挽歌 BGM 通道，全量缺失项保持零 404 静默降级。 | 新增单测 `tests/verify_011_asset_pipeline.js` 验证全量映射、降级路径与 `TSG_ASSET_VERSION` 缓存刷新全绿。 |
| **11.5** | **全 6 文件文案去污名化扫描器（升级 verify\_009）** | 将扫描覆盖扩展至 `data/story/act1..4_events.json`、`src/data/story.js`、`src/data/story_assets.js` 全部 6 个文件，区分「玩家可见台词 / 代码注释 / 史料引述」，输出含精确行号与上下文的 `tests/reports/text_audit_latest.json`。 | 扫描脚本精准检出审计指出的全部 P0/P1 条目并输出 JSON 报告，供 Gemini 出定稿补丁。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与新增工具/预览页路径2. `docs/ASSET_PRODUCTION_MATRIX.csv` 的统计摘要（各批次精确缺口数量）3. `tests/reports/text_audit_latest.json` 检出条目总数与 P0 清单摘要4. 全部既有测试 + `verify_011_asset_pipeline.js` + `sim_balance.js` 回归结果5. 将第 6 节 Status 更新为 `REVIEW_READY`
- （历史归档：Task 001–010 及 v1.0.9-task010 已完成验收。）
