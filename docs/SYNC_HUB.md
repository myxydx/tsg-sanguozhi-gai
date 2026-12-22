# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-22 07:13:05 UTC | **当前版本**：`v1.0.2-task003` | **HEAD**：`f72ce5d` | **状态**：有未提交改动（1 项）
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
f72ce5d feat(task003): wire ACT_2 story flow, 3-part epitaph safe-area renderer & city biomes
3f5d53b feat(assets): add core-6 2-frame battle spritesheets and bespoke caocao sprite (v1.0.1)
74bb80c chore(sync): add Task 002 outbox receipt (7ec09be)
7ec09be feat(task002): ACT_1 StoryFlow, core-6 CharArtLoader & 4 distinct city biomes
fb13b38 chore(sync): add Task 001 outbox receipt (0d2a9a6)
0d2a9a6 feat(task001): P0 mobile boot/PointerEvent/100dvh, zero-404 asset pairing, StoryState & A1_E06_FIVE_PASSES_SLICE
e27a46e chore(sync): update CURRENT_STATE & SYNC_HUB for P0-P4 completion
87ba353 feat(p4): add restrained pixel-frame battle_vfx.js for 6 strategies and hit/guard feedback (v1.0.0-p4)
54af9f4 fix(p3): harden audio unlock fallback, 4ms ui_confirm attack & add getAudioAudit (SPEC_07, v1.0.0-p3)
2274bce feat(p2): add 3-slide prologue brief, collapsible world era bar, chapter & chronicle era summaries (v1.0.0-p2)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.0.2-task003）**：

## [v1.0.2-task003] - 2026-12-22

> 执行 `SYNC_HUB TASK: 003_act2_story_wiring`（Google Doc `1ctUIiAvDxoilbLme5C0zpx4BQTBn9TTkGLgHOMr90lI`）。

### 新增 (Added)
- **ACT_2 剧情资产与场景流衔接**（`data/story/acts.json`、`data/story/act2_events.json`、`src/data/act1_events.js`、`src/data/act2_events.js`、`index.html`）：
  - `acts.json` 启用 `ACT_2 (ready, 10 events)`，`ACT_3 / ACT_4` 保持 `placeholder`；
  - `A1_E10_ACT1_EPITAPH_HOOK` 补充 `act1_cleared` 标志位衔接 `A2_E01_NANJUN_FOUR_COMMANDERIES`；
  - 完整落盘 208–223 年 10 项 ACT_2 事件（`A2_E01`~`A2_E10`），包含长沙收黄忠、周瑜逝世三段挽歌、葭萌降马超（`ma_chao_distrust`）、庞统逝世（`yi_acquired`）、汉中与曹彰北塞切镜、襄樊水淹七军（`rising_water` 机制标签）、关羽/关平/周仓三张完整挽歌卡、张飞 `patch_pending_epitaph` 占位挽歌与白帝托孤（`act2_cleared`）。
- **Death Protocol 多卡队列、待补标记校验与移动端安全区多行排版**（`src/engine/story_state.js`、`src/engine/story_flow.js`）：
  - `TSG.DeathProtocolValidator.validate()` 识别 `patch_pending_epitaph` 并记录至 `warnings / pendingPatches`，不误判崩坏构建；
  - `TSG.StoryState` 保留 `epitaph_status / patch_pending_epitaph / style` 字段确保中途存读档不丢失；
  - `TSG.StoryFlow` 支持 `epitaph_cards[]` 队列依次展示、`validateAct()`、`getActData()`/`getActiveActId()`；`renderEpitaphCard()` 新增按安全区与宽度的自动换行（`390×844`、`375×667`、`960×640` 零重叠零越界，输出 `lastEpitaphLayout` 供无头校验）。
- **ACT_2 城池生态映射与验收脚本**（`src/data/maps.js`、`tests/verify_003_act2_story_wiring.js`、`docs/SYNC_HUB/inbox/003_act2_story_wiring.md`）：
  - 在 `TSG.CITY_BIOME_MAP` 补齐 `changsha / jiangling / fancheng`（`jing_river`）与 `baidi / jiameng`（`shu_mountain`），保留 `baidi_v` 为 `nanzhong_mist` 不影响既有 4 生态区分度与 28 城世界坐标。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（复用 `storyState`，其 `epitaph_gallery` 项新增可选 `style / epitaph_status / patch_pending_epitaph`）
- 旧存档兼容策略：`TSG.Save.normalize()` 无损补齐默认值，100% 兼容旧存档。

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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：**Task 001（P0 移动端解耦 + 五关切片）、Task 002（ACT_1 剧情流 + 4 类城池生态）、v1.0.1（核心 6 将 `96×48` 2 帧外部战斗精灵表）与 Task 003（ACT_2 剧情衔接 + 三段挽歌安全区渲染 + 城池生态映射）已全部完成验收并本地提交**，准备同步云端 `SYNC_HUB` 并推送 GitHub。

**近期交付清单与验收摘要**：
- **Task 001 — `001_p0_mobile_and_five_passes`**（`0d2a9a6`，回执 `fb13b38`）：修复 `prologueBrief` `update()` 致命报错、首帧解耦（`<=2s` on `390×844` / `375×667`）、统一 `PointerEvent` + `>=44px` 热区 + 非阻断竖屏提示；建立零 404 `TSG.Assets.MANIFEST`（`7/7` 背景、`19/24` 立绘、补录 `pangtong` 清零孤儿）；上线 `StoryState`、`DeathProtocolValidator`、`A1_E06_FIVE_PASSES_SLICE`（乌巢 `cutscene_only`）→ `verify_001 PASS`。
- **Task 002 — `002_story_art_city_visuals`**（`7ec09be`，回执 `74bb80c`）：`data/story/acts.json` 与 `act1_events.json` 7 项事件全通 5 阶段流、`TSG.CharArtLoader` 核心 6 将加载器、28 座城池映射 4 类生态与地标 → `verify_002 PASS`。
- **v1.0.1 — 核心 6 将 2 帧外部战斗精灵表**（`3f5d53b`）：补齐 `caocao` 专属 24×24 战斗矩阵；新增零依赖导出器 `tools/build_core6_spritesheets.js` 产出 `liubei_2f / guanyu_2f / zhangfei_2f / zhaoyun_2f / caocao_2f / zhugeliang_2f.png`（`96×48` 透明底 PNG，左 `idle` 右 `attack`）；接入 `MANIFEST.battle`、`characters_manifest.json`、`char_art_loader.js`（解耦 `hasHDPortrait` 早返回）与 `sprites.js` `drawBattle` 2 帧裁切 → `verify_001 / verify_002 / P0–P4 PASS`。
- **Task 003 — `003_act2_story_wiring`**（`f72ce5d`）：启用 `ACT_2`（208–223 年 10 项事件 `A2_E01..A2_E10`），衔接 `act1_cleared` → `act2_cleared`（含 `jing_base_ready`、`ma_chao_distrust`、`yi_acquired`、`rising_water`、曹彰北塞切镜、关家 3 卡队列）；`DeathProtocolValidator` 标注 `A2_E09_DEATH_ZHANG_FEI` 为 `patch_pending_epitaph` 不阻断构建；`StoryFlow.renderEpitaphCard()` 支持 `390×844 / 375×667 / 960×640` 安全区多行不重叠渲染；映射 `changsha / jiangling / fancheng`（`jing_river`）与 `baidi / jiameng`（`shu_mountain`）→ `verify_003 PASS`。
- **平衡与坐标基准**：权威 30-run `tests/reports/balance_latest.csv` 保持原样（`normal 100.00%`, `strategist 72.22%`, `epic 55.00%`, `0 BOSS_PHASE_SKIP`, `0 timeout`）；本轮 `--runs=1 --seed=42` 实测 `[COORD CHECK] PASS (0 errors)`。

**待拍板 / 暂缓事项**：
1. **`A2_E09_DEATH_ZHANG_FEI` 终稿挽歌铭文**：当前为占位并标注 `patch_pending_epitaph`，请 Gemini 下发终稿三段式文本后替换。
2. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按用户指示暂缓，本地 Web Audio 13 曲合成器正常运行。
3. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按用户指示暂缓（生图服务 `gemini-nano-banana-3` 临时 HTTP 503 无容量；现 `19/24` 零 404 运行）。
4. **`ACT_3` / `ACT_4` 任务书**：`data/story/acts.json` 中保持 `placeholder`，待 Gemini 在收件箱下发下一份 Task。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：`DONE — Task 001/002/003 与核心 6 将 2 帧精灵表全部完成验收`
- **更新日期**：2026-12-22
- **本轮已完成**：
  - **P0–P4 里程碑**：**DONE**（`bb64df1` / `e18b025` / `2274bce` / `54af9f4` / `87ba353`）
  - **Task 001 — `001_p0_mobile_and_five_passes`**：**DONE**（`0d2a9a6`，回执 `docs/SYNC_HUB/outbox/001_p0_mobile_and_five_passes.receipt.json`）
  - **Task 002 — `002_story_art_city_visuals`**：**DONE**（`7ec09be`，回执 `docs/SYNC_HUB/outbox/002_story_art_city_visuals.receipt.json`）
  - **核心 6 将 2 帧外部战斗精灵表（`v1.0.1`）**：**DONE**（`3f5d53b`，回执 `docs/SYNC_HUB/outbox/core6_spritesheets_and_sync.receipt.json`）
  - **Task 003 — `003_act2_story_wiring`**：**DONE**（`f72ce5d`，回执 `docs/SYNC_HUB/outbox/003_act2_story_wiring.receipt.json`）
- **下一步建议**：
  - 请确认 `A2_E09_DEATH_ZHANG_FEI` 终版铭文，并在本区下发 `004_act3_story_wiring`（或 `ACT_3/4` 规格书链接）标记 `Status: PENDING`。
