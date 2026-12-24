# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-24 16:54:02 UTC | **当前版本**：`v1.0.8-task009` | **HEAD**：`d9124e2` | **状态**：有未提交改动（1 项）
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
d9124e2 chore(sync): add Task 009 outbox receipt (bd274bf)
bd274bf feat(task009): expand ACT_1-4 scripts, add on_battle_open dialogue hook & remove forge/campBuffs/siegeReward (v1.0.8-task009)
bcc3f73 feat(assets): replace 15 portraits & core-6 2f battle sprites with Gemini pixel art (v1.0.8)
5cb1cd8 chore(sync): update SYNC_HUB for Task 008 (v1.0.7-task008)
bd1ce5e chore(sync): add Task 008 outbox receipt (dea01b4)
dea01b4 feat(task008): add Steam compliance/packaging docs, 20-achievement SteamBridge & full Gamepad loop (v1.0.7-task008)
e1881ff chore(sync): update SYNC_HUB for Task 007 (v1.0.6-task007)
ec216a7 chore(sync): add Task 007 outbox receipt (c1355ea)
c1355ea feat(task007): fix live portrait/2f draw paths, wire StoryFlow loop, tune xuzhou epic & add Steam prep base (v1.0.6-task007)
08f9785 chore(sync): update SYNC_HUB for Task 005 & Task 006 (v1.0.5-task006)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.0.8-task009）**：

## [v1.0.8-task009] - 2026-12-25

> 执行 `SYNC_HUB TASK: 009_full_script_and_inbattle_dialogue`（Google Doc `1NyKcolVZz13trSGwNkXtbIclmjxR-t4JjCh3xRqxpOc`），同步完成城池与战后简化重构及 Gemini 像素风美术替换。

### 新增与完善 (Added & Changed)
- **战中开场对白钩子 `stage: "on_battle_open"`**（`src/engine/battle.js`、`src/engine/story_flow.js`）：
  - `TSG.StoryFlow` 新增 `DIALOGUE_STAGES`、`getBeatsByStage()`、`findBattleOpenBeats()`、`validateDialogueSafeArea()`；
  - `TSG.Battle` 新增 `openDialogue` 阶段：先完整绘制战场背景、天候、阵型光环与双方精灵（含核心 6 将 `*_2f.png`），再渲染底部对白框与 `TSG.Assets.drawHDPortrait()` 新版立绘（缺图静默回退），并锁定战斗指令直到玩家通过 `Enter/Space/Z/X`、点击或手柄 `A/B` 推进完毕。
- **全 4 幕多节拍剧本扩充（30 事件 / 264 节拍）**（`data/story/act1..4_events.json`、`src/data/act1..4_events.js`）：
  - 保留全部既有事件 ID、旗标、三段式 `death_protocol` 挽歌与 `IF_C1..C3` 判据；
  - 所有 30 项事件均扩充至 `8–16` 个顺序节拍（`dialogue_beats` + 兼容镜像 `dialogue`），单屏 `≤45` 字、分句 `≤20` 字、零系统词/零蔑称，并将 11 场核心交锋迁移至 `stage: "on_battle_open"`（乌巢保持 `cutscene_only`）。
- **交互减法与简化重构**（`src/scenes/town.js`、`src/scenes/town_walk.js`、`src/scenes/world.js`、`src/scenes/main.js`、`src/engine/save.js`、`src/engine/battle.js`、`src/engine/gamepad.js`）：
  - 城池菜单精简为 10 项：移除 **「铁匠铺强化」(`forge`)** 与 **「军令与补给」(`campBuffs`)** 及 6 套城内布局的 `forge` 门点、大地图/战斗对应角标；`TSG.Save.normalize()` 自动过滤旧档残留的 `camp_edict` / `town_supply`；保留 `TSG.ACHIEVEMENTS` 20 项 ID 不变以兼容 `TSG.SteamBridge`；
  - 移除攻城/Boss 战后的 **3 选 1 军政界面 (`siegeReward`)**，攻城胜利直接进入战后对白、`StoryFlow` 与章节推进；
  - 同步保留工作区现有体验打磨（敌军弱点特性 `ENEMY_TRAIT_DEFS`、4 系 16 节点军略技能树、开局直达章节卡、标题 BGM 等）。
- **Gemini 像素风资产替换（`bcc3f73`，`v1.0.8`）**：
  - 替换 15 张原生像素风立绘（`169×169` JPG，保留锐利原图渲染）与核心 6 将 2 帧透明 PNG 战斗精灵表（`96×48` RGBA）；`window.TSG_ASSET_VERSION = '1.0.8'`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（旧存档 `camp_edict` / `town_supply` 自动清洗迁移，100% 向后兼容）。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 100.00% | 4.78 | 18 | 0 | 0 | 0 |
| strategist | 74.63% | 9.24 | 12 | 6 | 0 | 0 |
| epic | 53.15% | 9.10 | 9 | 5 | 4 | 0 |

**Boss 变阵触发告警**：无（normal 难度 5 大 Boss 均为 100%）。

**非 PASS 异常条目（共 4 条）**：
- [Ch5] jingzhou (荆州) [epic/basic] win=73.33% turns=9.40 status=TOO_EASY
- [Ch6] hanzhong (汉中) [epic/basic] win=73.33% turns=9.57 status=TOO_EASY
- [Ch7] wuzhang (五丈原) [epic/basic] win=86.67% turns=10.87 status=TOO_EASY
- [Ch9] jianye (建业·归晋行宫) [epic/basic] win=76.67% turns=11.93 status=TOO_EASY

### 完整 `tests/reports/balance_latest.csv`（54 组用例）

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
0,qingfeng,清风寨,false,normal,basic,30,100.00,5.03,6,4.00,82.81,21.47,N/A,0,PASS
0,qingfeng,清风寨,false,strategist,basic,30,76.67,9.27,16,2.63,48.59,42.33,N/A,0,PASS
0,qingfeng,清风寨,false,epic,basic,30,30.00,8.10,13,1.10,21.02,36.80,N/A,0,WARN
0,guangzong,广宗,true,normal,basic,30,100.00,4.17,6,5.00,82.24,21.90,100.00,0,PASS
0,guangzong,广宗,true,strategist,basic,30,83.33,6.87,9,3.80,54.33,34.40,100.00,0,PASS
0,guangzong,广宗,true,epic,basic,30,50.00,8.30,13,1.90,25.87,42.00,100.00,0,PASS
1,sishui,汜水关,false,normal,basic,30,100.00,4.07,6,5.00,82.42,21.13,N/A,0,PASS
1,sishui,汜水关,false,strategist,basic,30,86.67,6.90,11,3.17,43.42,36.93,N/A,0,WARN
1,sishui,汜水关,false,epic,basic,30,40.00,7.37,13,1.53,20.90,37.47,N/A,0,WARN
1,hulao,虎牢关,true,normal,basic,30,100.00,5.23,8,4.10,65.40,31.27,100.00,0,PASS
1,hulao,虎牢关,true,strategist,basic,30,66.67,6.67,8,1.77,28.34,42.73,100.00,0,PASS
1,hulao,虎牢关,true,epic,basic,30,40.00,7.00,11,0.80,12.11,44.37,100.00,0,WARN
2,luoyang,洛阳,true,normal,basic,30,100.00,5.53,7,5.00,82.29,36.40,100.00,0,PASS
2,luoyang,洛阳,true,strategist,basic,30,86.67,8.13,10,3.50,55.12,55.97,100.00,0,WARN
2,luoyang,洛阳,true,epic,basic,30,50.00,9.00,15,1.77,26.21,59.83,100.00,0,PASS
2,xuzhou,徐州,false,normal,basic,30,100.00,4.13,5,5.00,90.13,27.93,N/A,0,PASS
2,xuzhou,徐州,false,strategist,basic,30,90.00,7.60,11,4.27,66.21,54.73,N/A,0,WARN
2,xuzhou,徐州,false,epic,basic,30,36.67,8.87,12,1.40,21.66,65.13,N/A,0,PASS
3,guandu,官渡,false,normal,basic,30,100.00,4.00,5,5.00,84.75,33.40,N/A,0,PASS
3,guandu,官渡,false,strategist,basic,30,73.33,9.30,15,3.20,51.11,73.17,N/A,0,PASS
3,guandu,官渡,false,epic,basic,30,53.33,9.07,15,2.20,37.39,72.70,N/A,0,PASS
3,xinye,新野,false,normal,basic,30,100.00,4.17,5,5.00,87.27,40.33,N/A,0,PASS
3,xinye,新野,false,strategist,basic,30,90.00,9.63,13,4.23,69.14,79.90,N/A,0,WARN
3,xinye,新野,false,epic,basic,30,33.33,8.87,15,1.47,24.19,72.23,N/A,0,WARN
4,jiangxia,江夏,false,normal,basic,30,100.00,4.30,5,5.00,84.25,30.00,N/A,0,PASS
4,jiangxia,江夏,false,strategist,basic,30,46.67,8.30,13,2.13,35.07,56.33,N/A,0,WARN
4,jiangxia,江夏,false,epic,basic,30,60.00,8.83,16,2.67,42.55,59.27,N/A,0,PASS
4,chibi,赤壁水寨,true,normal,basic,30,100.00,4.20,5,5.00,86.49,28.07,100.00,0,PASS
4,chibi,赤壁水寨,true,strategist,basic,30,50.00,7.00,12,2.23,36.68,46.93,60.00,0,PASS
4,chibi,赤壁水寨,true,epic,basic,30,40.00,7.27,15,1.73,27.68,46.10,60.00,0,WARN
5,jingzhou,荆州,false,normal,basic,30,100.00,4.13,5,5.00,90.87,29.30,N/A,0,PASS
5,jingzhou,荆州,false,strategist,basic,30,60.00,9.77,16,2.73,45.52,62.63,N/A,0,PASS
5,jingzhou,荆州,false,epic,basic,30,73.33,9.40,14,3.40,57.29,66.33,N/A,0,TOO_EASY
5,chengdu,成都,false,normal,basic,30,100.00,4.43,5,5.00,95.72,27.80,N/A,0,PASS
5,chengdu,成都,false,strategist,basic,30,93.33,10.53,16,4.47,75.47,68.30,N/A,0,WARN
5,chengdu,成都,false,epic,basic,30,50.00,10.30,17,2.20,35.20,64.57,N/A,0,PASS
6,hanzhong,汉中,false,normal,basic,30,100.00,4.93,6,5.00,89.40,29.30,N/A,0,PASS
6,hanzhong,汉中,false,strategist,basic,30,70.00,9.53,13,3.33,54.73,49.50,N/A,0,PASS
6,hanzhong,汉中,false,epic,basic,30,73.33,9.57,22,3.47,57.79,49.70,N/A,0,TOO_EASY
6,qishan,祁山大营,false,normal,basic,30,100.00,5.10,6,5.00,90.34,28.57,N/A,0,PASS
6,qishan,祁山大营,false,strategist,basic,30,70.00,10.40,15,3.33,56.17,50.37,N/A,0,PASS
6,qishan,祁山大营,false,epic,basic,30,60.00,9.37,16,2.90,48.47,46.77,N/A,0,PASS
7,wuzhang,五丈原,true,normal,basic,30,100.00,5.20,6,5.00,94.14,29.40,100.00,0,PASS
7,wuzhang,五丈原,true,strategist,basic,30,73.33,11.37,17,3.43,57.95,55.37,100.00,0,PASS
7,wuzhang,五丈原,true,epic,basic,30,86.67,10.87,16,4.03,69.06,53.70,100.00,0,TOO_EASY
7,changan,长安,false,normal,basic,30,100.00,5.70,7,5.00,95.03,34.37,N/A,0,PASS
7,changan,长安,false,strategist,basic,30,76.67,11.90,19,3.67,62.31,62.93,N/A,0,PASS
7,changan,长安,false,epic,basic,30,56.67,10.67,17,2.83,50.18,56.20,N/A,0,PASS
8,xuchang,许昌,true,normal,basic,30,100.00,5.23,6,5.00,95.28,31.67,100.00,0,PASS
8,xuchang,许昌,true,strategist,basic,30,70.00,9.90,19,3.40,60.19,53.23,100.00,0,PASS
8,xuchang,许昌,true,epic,basic,30,46.67,9.10,18,2.20,38.13,47.20,100.00,0,PASS
9,jianye,建业·归晋行宫,true,normal,basic,30,100.00,6.47,8,5.00,93.17,40.00,100.00,0,PASS
9,jianye,建业·归晋行宫,true,strategist,basic,30,80.00,13.27,19,3.87,68.25,71.97,93.33,0,PASS
9,jianye,建业·归晋行宫,true,epic,basic,30,76.67,11.93,17,3.60,61.40,64.80,90.00,0,TOO_EASY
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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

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

**待拍板 / 暂缓事项**：
1. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按要求暂缓，Web Audio 13 曲合成器正常运行。
2. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按要求暂缓（现 `19/24` 零 404 运行）；另有 4 张旧厚涂立绘（`pangtong / lumeng / guohuai / dengai`）待补像素版。
3. **商业化正式更名、外部 Electron 打包与上述 4 个 `epic` `TOO_EASY` 关卡收紧**：待 Gemini/用户拍板。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：`DONE — Task 009 及城池/战后简化重构全部完成验收并已推送 origin/master`
- **更新日期**：2026-12-25
- **本轮已完成**：
  - **P0–P4 里程碑**：**DONE**
  - **Task 001–008 + Gemini 像素风资产 `v1.0.8`**：**DONE**（`bcc3f73`）
  - **Task 009 — `009_full_script_and_inbattle_dialogue` + 移除铁匠铺/军令补给/战后三选一**：**DONE**（`bd274bf`，回执 `docs/SYNC_HUB/outbox/009_full_script_and_inbattle_dialogue.receipt.json`，已推送 `origin/master`）
- **下一步建议**：
  - 如需推进 `Task 010`（例如微调 4 处 `epic` `TOO_EASY`、补齐剩余 4 张像素立绘、启动正式更名/Steam 打包构建），请在本区追加 `PENDING` 指令。
