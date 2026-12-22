# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-22 07:38:52 UTC | **当前版本**：`v1.0.3-task004` | **HEAD**：`5ec8072` | **状态**：工作区干净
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

### Phase 3.5：移动端 H5 触控可测性适配（真机肉测支线，目标版本 v0.15.0）（4/4）
- [x] **P3.5-1：视口横屏自适应与防误触**（`SPEC_09_MobileTouch`，本地 `docs/specs/mobile_touch.md`）
- [x] **P3.5-2：虚拟十字键与快捷键悬浮胶囊**（`src/engine/touch.js`）
- [x] **P3.5-3：触控热区映射与最小点击尺寸**（`src/engine/touch.js`、`src/engine/renderer.js`、`src/scenes/main.js`）
- [x] **P3.5-4：移动测试存档互通与校验**

### Phase 4：Steam 平台发行适配（P3，目标版本 v1.1.0）（0/2）
- [ ] **P4-1：合规与打包**（原创更名避开 IP 纠纷、AI 内容如实申报、Electron/NW.js 桌面端封装 `.exe/.app`）
- [ ] **P4-2：Steam 好评标配接入**（存档迁出 `localStorage` 接入 Steam Cloud 云存档、20 项成就映射 Steam 成就、Gamepad API 适配手柄与 Steam Deck）

---

## 2. 近期提交与代码基线

```text
5ec8072 chore(sync): add Task 004 outbox receipt (df76f05)
df76f05 feat(task004): finalize Zhang Fei epitaph, wire ACT_3 story & live core-6 _2f spritesheets
22f3e4e chore(sync): add Task 003 receipt and refresh SYNC_HUB (v1.0.2)
f72ce5d feat(task003): wire ACT_2 story flow, 3-part epitaph safe-area renderer & city biomes
3f5d53b feat(assets): add core-6 2-frame battle spritesheets and bespoke caocao sprite (v1.0.1)
74bb80c chore(sync): add Task 002 outbox receipt (7ec09be)
7ec09be feat(task002): ACT_1 StoryFlow, core-6 CharArtLoader & 4 distinct city biomes
fb13b38 chore(sync): add Task 001 outbox receipt (0d2a9a6)
0d2a9a6 feat(task001): P0 mobile boot/PointerEvent/100dvh, zero-404 asset pairing, StoryState & A1_E06_FIVE_PASSES_SLICE
e27a46e chore(sync): update CURRENT_STATE & SYNC_HUB for P0-P4 completion
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.0.3-task004）**：

## [v1.0.3-task004] - 2026-12-22

> 执行 `SYNC_HUB TASK: 004_act3_story_wiring`（Google Doc `1n2bvGczqrAddxvKRN5PHThImyf37XxFp_MJib0CNLXc`）并打通核心 6 将外部 `*_2f.png` 实机运行接线。

### 新增 (Added)
- **张飞终稿挽歌补丁（ACT_2）**：在 `data/story/act2_events.json` 与 `src/data/act2_events.js` 替换 `A2_E09_DEATH_ZHANG_FEI` 为终版三段式 Death Protocol，移除 `patch_pending_epitaph` 占位警告，新增 `epitaph_zhang_fei_unlocked`。
- **ACT_3 剧情资产与场景流衔接**（`data/story/acts.json`、`data/story/act3_events.json`、`src/data/act3_events.js`、`src/engine/story_flow.js`、`index.html`）：
  - `acts.json` 启用 `ACT_3 (ready, 225-234, 5 events)`，`ACT_4` 保持 `placeholder`；
  - 完整落盘 `A3_E01_NANZHONG_PACIFY`（《华阳国志》安辑底色）、`A3_E02_QISHAN_JIETING`、`A3_E03_DEATH_ZHAO_YUN`（赵云终稿三段挽歌 + `epitaph_zhao_yun_unlocked`）、`A3_E04_SUPPLY_LIMIT_SWITCH`（`supply_limit` 与姜维交接）、`A3_E05_DEATH_ZHUGE_LIANG`（五丈原三段挽歌 + `epitaph_zhuge_liang_unlocked` + `act3_cleared`）；
  - `TSG.StoryFlow` 接入 `ACT_3` 路由并自动写入 `card.gallery_flag`。
- **ACT_3 城池生态映射与实机验证**（`src/data/maps.js`、`tests/verify_004_act3_story_wiring.js`、`docs/SYNC_HUB/inbox/004_act3_story_wiring.md`）：映射 `nanzhong`（`nanzhong_mist`）、`jieting`（`shu_mountain`）、`chencang`（`north_plains`）；`qishan` 与 `wuzhang` 沿用 `shu_mountain`。

### 变更与修复 (Changed & Fixed)
- **核心 6 将外部 `*_2f.png` 实机接线**（`src/engine/sprites.js`、`src/scenes/main.js`）：
  - `TSG.Sprites.drawBattle()` 在未命中 `battle/<id>` 时自动回退查询 `battle/<id>_2f`（无缝接入 `liubei_2f..zhugeliang_2f.png` 横排 2 帧切片，仍无 404 盲探）；
  - `TSG.Game.init()` 在 `TSG.Assets.preloadAll(onDone)` 完成后串联调用 `TSG.CharArtLoader.preloadCore6()`（不抢占首帧 `title_main.jpg` 批次）。
- **`[Ch2] xuzhou [epic/basic]`（`TOO_EASY`, win=76.67%）**：仅记录轻调建议（保持 0 超时 / 0 `BOSS_PHASE_SKIP` 基线，未改动战斗数值）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（复用 `storyState`）
- 旧存档兼容策略：100% 兼容旧存档；缺失外部贴图仍静默回退。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 100.00% | 4.70 | 18 | 0 | 0 | 0 |
| strategist | 72.22% | 9.01 | 14 | 4 | 0 | 0 |
| epic | 55.00% | 8.83 | 13 | 4 | 1 | 0 |

**Boss 变阵触发告警**：无（normal 难度 5 大 Boss 均为 100%）。

**非 PASS 异常条目（共 1 条）**：
- [Ch2] xuzhou (徐州) [epic/basic] win=76.67% turns=8.87 status=TOO_EASY

### 完整 `tests/reports/balance_latest.csv`（54 组用例）

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
0,qingfeng,清风寨,false,normal,basic,30,100.00,5.07,6,4.00,82.86,21.47,N/A,0,PASS
0,qingfeng,清风寨,false,strategist,basic,30,76.67,9.27,16,2.63,48.59,42.33,N/A,0,PASS
0,qingfeng,清风寨,false,epic,basic,30,30.00,8.13,13,1.10,21.06,36.97,N/A,0,WARN
0,guangzong,广宗,true,normal,basic,30,100.00,4.17,6,5.00,82.24,21.90,100.00,0,PASS
0,guangzong,广宗,true,strategist,basic,30,83.33,6.87,9,3.80,54.33,34.40,100.00,0,PASS
0,guangzong,广宗,true,epic,basic,30,50.00,8.30,13,1.90,25.87,42.00,100.00,0,PASS
1,sishui,汜水关,false,normal,basic,30,100.00,4.07,6,5.00,82.42,21.13,N/A,0,PASS
1,sishui,汜水关,false,strategist,basic,30,86.67,6.97,12,3.17,43.36,37.10,N/A,0,WARN
1,sishui,汜水关,false,epic,basic,30,40.00,7.37,13,1.53,20.86,37.47,N/A,0,WARN
1,hulao,虎牢关,true,normal,basic,30,100.00,5.20,8,4.20,66.73,31.43,100.00,0,PASS
1,hulao,虎牢关,true,strategist,basic,30,73.33,6.57,9,1.93,31.75,39.53,100.00,0,PASS
1,hulao,虎牢关,true,epic,basic,30,40.00,6.80,9,0.97,15.65,43.63,100.00,0,WARN
2,luoyang,洛阳,true,normal,basic,30,100.00,5.40,7,5.00,81.78,37.60,100.00,0,PASS
2,luoyang,洛阳,true,strategist,basic,30,90.00,7.80,11,3.53,54.04,55.00,100.00,0,WARN
2,luoyang,洛阳,true,epic,basic,30,43.33,8.53,11,1.63,25.40,58.67,100.00,0,PASS
2,xuzhou,徐州,false,normal,basic,30,100.00,4.13,5,5.00,90.40,27.33,N/A,0,PASS
2,xuzhou,徐州,false,strategist,basic,30,90.00,7.60,11,4.23,66.68,54.00,N/A,0,WARN
2,xuzhou,徐州,false,epic,basic,30,76.67,8.87,13,3.20,48.81,63.27,N/A,0,TOO_EASY
3,guandu,官渡,false,normal,basic,30,100.00,4.00,5,5.00,85.20,34.07,N/A,0,PASS
3,guandu,官渡,false,strategist,basic,30,70.00,9.27,14,3.20,53.01,75.50,N/A,0,PASS
3,guandu,官渡,false,epic,basic,30,53.33,9.23,18,2.20,35.89,74.97,N/A,0,PASS
3,xinye,新野,false,normal,basic,30,100.00,4.43,5,5.00,87.61,39.77,N/A,0,PASS
3,xinye,新野,false,strategist,basic,30,83.33,9.77,15,3.97,65.15,81.17,N/A,0,PASS
3,xinye,新野,false,epic,basic,30,40.00,8.77,17,1.60,26.33,72.37,N/A,0,PASS
4,jiangxia,江夏,false,normal,basic,30,100.00,4.13,5,5.00,84.12,29.70,N/A,0,PASS
4,jiangxia,江夏,false,strategist,basic,30,50.00,8.73,16,2.23,35.32,59.03,N/A,0,PASS
4,jiangxia,江夏,false,epic,basic,30,63.33,8.50,15,2.83,45.44,58.90,N/A,0,PASS
4,chibi,赤壁水寨,true,normal,basic,30,100.00,4.07,5,5.00,86.36,28.07,100.00,0,PASS
4,chibi,赤壁水寨,true,strategist,basic,30,50.00,6.93,12,2.23,35.83,45.63,60.00,0,PASS
4,chibi,赤壁水寨,true,epic,basic,30,40.00,7.13,14,1.73,27.41,45.17,60.00,0,WARN
5,jingzhou,荆州,false,normal,basic,30,100.00,4.13,5,5.00,90.80,29.30,N/A,0,PASS
5,jingzhou,荆州,false,strategist,basic,30,60.00,9.77,16,2.70,44.70,62.00,N/A,0,PASS
5,jingzhou,荆州,false,epic,basic,30,70.00,9.53,14,3.23,54.21,66.73,N/A,0,PASS
5,chengdu,成都,false,normal,basic,30,100.00,4.43,5,5.00,96.06,29.13,N/A,0,PASS
5,chengdu,成都,false,strategist,basic,30,86.67,10.60,15,4.17,68.23,63.90,N/A,0,WARN
5,chengdu,成都,false,epic,basic,30,63.33,10.83,20,2.83,47.11,66.77,N/A,0,PASS
6,hanzhong,汉中,false,normal,basic,30,100.00,4.83,6,5.00,89.60,27.60,N/A,0,PASS
6,hanzhong,汉中,false,strategist,basic,30,70.00,9.17,15,3.33,57.72,48.20,N/A,0,PASS
6,hanzhong,汉中,false,epic,basic,30,66.67,8.63,16,3.23,54.85,45.17,N/A,0,PASS
6,qishan,祁山大营,false,normal,basic,30,100.00,4.90,6,5.00,90.29,27.20,N/A,0,PASS
6,qishan,祁山大营,false,strategist,basic,30,70.00,10.10,15,3.30,56.80,48.97,N/A,0,PASS
6,qishan,祁山大营,false,epic,basic,30,60.00,9.17,16,2.87,47.61,45.43,N/A,0,PASS
7,wuzhang,五丈原,true,normal,basic,30,100.00,5.50,6,5.00,92.99,30.10,100.00,0,PASS
7,wuzhang,五丈原,true,strategist,basic,30,60.00,11.10,16,2.67,46.35,53.97,100.00,0,PASS
7,wuzhang,五丈原,true,epic,basic,30,66.67,10.23,15,3.13,50.88,49.63,100.00,0,PASS
7,changan,长安,false,normal,basic,30,100.00,5.33,6,5.00,95.02,33.13,N/A,0,PASS
7,changan,长安,false,strategist,basic,30,50.00,10.13,16,2.33,39.44,54.40,N/A,0,PASS
7,changan,长安,false,epic,basic,30,66.67,10.73,19,3.00,49.45,56.27,N/A,0,PASS
8,xuchang,许昌,true,normal,basic,30,100.00,4.87,6,5.00,95.80,29.13,100.00,0,PASS
8,xuchang,许昌,true,strategist,basic,30,70.00,10.07,19,3.23,56.38,54.40,100.00,0,PASS
8,xuchang,许昌,true,epic,basic,30,63.33,8.67,16,3.07,55.14,47.83,100.00,0,PASS
9,jianye,建业·归晋行宫,true,normal,basic,30,100.00,6.00,7,5.00,94.25,37.00,100.00,0,PASS
9,jianye,建业·归晋行宫,true,strategist,basic,30,80.00,11.43,16,3.93,68.76,62.27,96.67,0,PASS
9,jianye,建业·归晋行宫,true,epic,basic,30,56.67,9.57,14,2.70,45.64,46.77,76.67,0,PASS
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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：**Task 001–004、核心 6 将 `96×48` 2 帧外部战斗精灵表及其 `drawBattle`/`preloadCore6` 实机运行接线已全部完成验收、清理提交**（`HEAD: 5ec8072`，工作区干净），准备同步云端 `SYNC_HUB` 并推送 GitHub。

**近期交付清单与验收摘要**：
- **Task 001 — `001_p0_mobile_and_five_passes`**（`0d2a9a6`，回执 `fb13b38`）：首帧解耦、统一 `PointerEvent`、`>=44px` 热区、零 404 `MANIFEST`（`7/7` 背景、`19/24` 立绘、补录 `pangtong` 清零孤儿）、`StoryState` 与五关切片（乌巢 `cutscene_only`）→ `verify_001 PASS`。
- **Task 002 — `002_story_art_city_visuals`**（`7ec09be`，回执 `74bb80c`）：`ACT_1` 7 项事件全通 5 阶段流、`TSG.CharArtLoader`、28 城 4 类生态 → `verify_002 PASS`。
- **v1.0.1 — 核心 6 将 2 帧外部战斗精灵表**（`3f5d53b`）：补齐 `caocao` 专属 24×24 矩阵并导出 `liubei_2f / guanyu_2f / zhangfei_2f / zhaoyun_2f / caocao_2f / zhugeliang_2f.png`（`96×48` 透明底 PNG，左 `idle` 右 `attack`）。
- **Task 003 — `003_act2_story_wiring`**（`f72ce5d`，回执 `22f3e4e`）：启用 `ACT_2` 10 项事件、`390×844 / 375×667 / 960×640` 安全区挽歌渲染、城池生态映射。
- **Task 004 — `004_act3_story_wiring` + 实机 `*_2f.png` 接线**（`df76f05`，回执 `5ec8072`）：
  - 替换 `A2_E09_DEATH_ZHANG_FEI` 为终稿三段式挽歌并移除 `patch_pending_epitaph`（`epitaph_zhang_fei_unlocked`，ACT_2 零警告）；
  - 启用 `ACT_3`（225–234 年 5 项事件 `A3_E01..A3_E05`，含《华阳国志》南中安辑、街亭之裂、赵云终稿挽歌 `epitaph_zhao_yun_unlocked`、`supply_limit` 姜维交接、诸葛亮五丈原落幕 `epitaph_zhuge_liang_unlocked` / `act3_cleared`），ACT_3 零警告；
  - 映射 `nanzhong`（`nanzhong_mist`）、`jieting`（`shu_mountain`）、`chencang`（`north_plains`）；
  - 打通 `TSG.Sprites.drawBattle()` 自动解析 `*_2f` 与 `main.js` `preloadAll(onDone)` 串联 `TSG.CharArtLoader.preloadCore6()` → `verify_001..004 PASS`、`P0–P4 PASS`、`sim_balance --runs=1 --seed=42 [COORD CHECK] PASS`。
- **平衡基准与轻调建议**：权威 30-run `tests/reports/balance_latest.csv` 保持原样（`normal 100.00%`, `strategist 72.22%`, `epic 55.00%`, `0 BOSS_PHASE_SKIP`, `0 timeout`）；`[Ch2] xuzhou [epic/basic]`（`win=76.67% TOO_EASY`）建议后续对 `xuzhou` 史诗守军小幅上调 `+8%..12% HP/DEF` 或 `+1 Lv`（本轮未改数值）。

**待拍板 / 暂缓事项**：
1. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按要求暂缓，Web Audio 13 曲合成器正常运行。
2. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按要求暂缓（现 `19/24` 零 404 运行）。
3. **`ACT_4`（235–280 年）任务书**：`data/story/acts.json` 中保持 `placeholder`，待 Gemini 在收件箱下发 `Task 005`。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：`DONE — Task 004 (004_act3_story_wiring) 与 *_2f.png 实机接线已完成验收`
- **更新日期**：2026-12-22
- **本轮已完成**：
  - **P0–P4 里程碑**：**DONE**（`bb64df1` / `e18b025` / `2274bce` / `54af9f4` / `87ba353`）
  - **Task 001 — `001_p0_mobile_and_five_passes`**：**DONE**（`0d2a9a6`）
  - **Task 002 — `002_story_art_city_visuals`**：**DONE**（`7ec09be`）
  - **核心 6 将 2 帧外部战斗精灵表（`v1.0.1`）**：**DONE**（`3f5d53b`）
  - **Task 003 — `003_act2_story_wiring`**：**DONE**（`f72ce5d`）
  - **Task 004 — `004_act3_story_wiring`**：**DONE**（`df76f05`，回执 `docs/SYNC_HUB/outbox/004_act3_story_wiring.receipt.json`）
- **下一步建议**：
  - 如需推进终章，请在本区下发 `005_act4_story_wiring`（`ACT_4: 235-280 CE`）并标记 `Status: PENDING`。
