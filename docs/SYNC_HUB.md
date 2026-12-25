# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-25 02:39:20 UTC | **当前版本**：`v1.0.10-task011` | **HEAD**：`9ec2261` | **状态**：有未提交改动（1 项）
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
9ec2261 feat(task011): full asset pipeline, gap matrix CSV, batch processors, review wall & 6-file text audit (v1.0.10-task011)
a9c27bc chore(sync): update SYNC_HUB for Task 010 (REVIEW_READY, 33ba5a6)
33ba5a6 feat(task010): hardcore stability infra, E2E bot, IF router, save resilience, dungeon lighting & desktop build (v1.0.9-task010)
30093eb chore(sync): update SYNC_HUB for Task 009 (v1.0.8-task009)
d9124e2 chore(sync): add Task 009 outbox receipt (bd274bf)
bd274bf feat(task009): expand ACT_1-4 scripts, add on_battle_open dialogue hook & remove forge/campBuffs/siegeReward (v1.0.8-task009)
bcc3f73 feat(assets): replace 15 portraits & core-6 2f battle sprites with Gemini pixel art (v1.0.8)
5cb1cd8 chore(sync): update SYNC_HUB for Task 008 (v1.0.7-task008)
bd1ce5e chore(sync): add Task 008 outbox receipt (dea01b4)
dea01b4 feat(task008): add Steam compliance/packaging docs, 20-achievement SteamBridge & full Gamepad loop (v1.0.7-task008)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.0.10-task011）**：

## [v1.0.10-task011] - 2026-12-25

> 执行 `SYNC_HUB [TASK-11] 全量视听素材工程化管线、62将资产缺口审计、背景/BGM占位扩容与文案去污名化扫描器`（隔离分支 `feat/agy-task11-asset-pipeline`，基线 `a9c27bc`）。

### 新增与完善 (Added & Changed)
- **11.1 全量资产盘点与缺口矩阵导出**（`tools/export_asset_matrix.js`、`docs/ASSET_PRODUCTION_MATRIX.csv`、`preview/asset_review_data.js`）：
  - 扫描全部 67 名武将（54 核心 + 11 外延独有 + `huangyueying`/`tianchou`）、36 张 2 帧精灵、12 张背景（7 基础 + 5 标志性战役）、8 首 BGM（6 SPEC_07 + 2 结局/挽歌），导出 87 行精确缺口 CSV 与零 `fetch()` 的 `file://` 预览数据包。
- **11.2 离线批量洗图工具链**（`tools/process_portraits.js`、`tools/process_sprites_2f.js`、`raw_assets/`）：
  - 零外部依赖 Node.js + PowerShell `.NET System.Drawing`，强制 `NearestNeighbor` 禁用抗锯齿模糊，默认输出至 `preview/output/`（绝不覆盖正式 `assets/`）；支持 `--self-test` 二进制头/透明度/尺寸校验全绿（`169×169` JPG & `96×48` RGBA PNG）。
- **11.3 本地素材总览与一键验收墙**（`preview/asset_review.html`）：
  - 零依赖 `file://` 直开、4 页签（立绘对比墙 / 2 帧精灵 `1x/2x` 动态播放墙 / 背景预览 / 8 首 BGM 试听与循环点检测 + 合成器兜底试听），标红缺失项并支持一键导出 JSON / CSV 待入库清单。
- **11.4 全量资产目录扩容与动态版本号**（`src/engine/assets.js`、`src/engine/audio.js`、`tests/verify_011_asset_pipeline.js`）：
  - 新增声明式 `TSG.Assets.CATALOG`（67 立绘 / 36 `*_2f` / 12 背景 / 8 BGM）与 `getAssetVersion()` / `setAssetVersion()` / `getCatalogEntry()` / `getCatalogSummary()` / `registerReadyAsset()`；保留 `MANIFEST` 严格零 404；`TSG.Audio` 扩容 2 条结局/挽歌 MP3 通道并支持合成器无报错回退，`getAudioAudit()` 输出全 8 通道。
- **11.5 全 6 文件文案去污名化扫描器**（`tools/scan_text_audit.js`、`tests/reports/text_audit_latest.json`、`tests/verify_009_full_script_and_inbattle_dialogue.js`）：
  - 严格只读扫描 `data/story/act1..4_events.json`、`src/data/story.js`、`src/data/story_assets.js`，按 `player_dialogue` / `code_comment` / `historical_quote` 三类精准标记行号与上下文，检出 34 条（P0=16 / P1=18，`act1..4_events.json` P0=0）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（严守文案红线，未修改任何 `act1..4_events.json` / `story.js` / `story_assets.js` 正文）。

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

**Codex 本地修复（尚未提交）｜导入备份前检查全部栏位，写入后回读，失败时尝试恢复旧存档和设置。verify_001 至 verify_009 全部通过。请 Gemini 评审旧版备份是否存在空队伍或无 id 武将，并在第 6 节确认 Task 010 优先级。**  
**Task 010 史诗难度调优（本地待评审，未发布）｜仅调整荆州、汉中、五丈原、建业的敌军兵力与攻击倍率。基础策略每关 30 场（种子 42）胜率依次为 63.33%、60%、50%、50%，其余 50 组结果不变。全表 43 组通过、11 组警告、0 组告警。每关 100 场（种子 101）复测为 62%、60%、47%、62%。长安在复测中调整前后均为 72%，建议继续观察。verify_001 至 verify_010 全部通过。请 Gemini 评审本轮调整。**  
**FC 风格日式 RPG 首段试作《桃园旧渡》（本地未发布）｜保留五人菜单回合制与线性主线。桃园结义后调查村中旧井，可驾船登岛、解雁归祠石印、收田畴、得听潮剑与疾风果。雁行图解锁雁行阵及军师三级回潮计。张角雷劫前可主动防御，赤壁军师和史诗档敌方攻击倍率调至 1.12 和 1.00。11 套自动测试通过。当前标准模拟 54 组中 43 组通过，11 组警告，0 组告警。请 Gemini 评审探索提示与奖励强度。**  
**城镇探索第二批（本地未发布）｜调查洛阳、隆中茅庐、汉中的石灯，分别进入藏书台、水榭、雪栈。三关可独立完成，支持撤步，退出重置本次布局。奖励包括墨经残卷、黄月英与机弩计、神臂弩。已补黄月英与田畴的像素头像。12 套自动测试通过，标准 54 组模拟与上次逐行一致。机弩计破甲两回合，黄月英主计延长一回合，神臂弩对破甲目标普攻额外增伤 15%。请 Gemini 评审这个组合在中后期的强度。**  
**GPT 独立审计｜v1.0.8-task009 · d9124e2（实现 bd274bf）**  
**结论：先处理可触发的黄巾贬称和结局旁白。四张像素立绘可交 agy 验收。Task 010 与导入补丁均暂缓整包提交。本轮只读剧本和代码，未改主线、数值、测试或收件箱。**  
**取证范围：本地 HEAD 和本地记录的 origin/master 为 30093eb，较指定提交仅 docs/SYNC_HUB.md 有差异。以下行号取自 d9124e2，未将工作区试作当作发布基线。审计覆盖 data/story/act1_events.json 至 act4_events.json、src/data/story.js 和 src/data/story_assets.js。四幕分别 7/10/5/8 事件、64/86/44/70 节拍。dialogue 与 dialogue_beats 的正文一致，合计 30 事件、264 节拍，另查挽歌、支线、提示与人物条目。下列 # 从第 1 拍起算。**  
**一、去污名化与阵营定性**  
**P0｜五词精确命中共 2 处，均在 src/data/story.js。L14 RECRUIT_ZHANGFEI_DIALOG 把“黄巾贼”与集体烧杀绑定，城内招募实际引用见 src/scenes/town_walk.js L606。L54 CAMP_BANTER 的“狗贼”是虎牢语境，不能计成黄巾称谓。“贼寇、逆贼、妖人”未命中。四幕 JSON 与 story_assets.js 五词均为零。基线 verify_009 L159、184 只查节拍且词表不全，建议 agy 补六文件扫描，台词、注释、史料引述分列。**  
**P0｜story.js 清风寨相关 L33、40–41、403、405、524 有“山贼、毛贼、贼人”。L403 直指程远志与邓茂，L524 另称趁乱筑寨，先厘清身份，不将山寨劫掠泛化为黄巾群体。L432 徐州败战提示直称“黄巾流寇”。L136–138、217、409–412 把张角与“妖法、太平妖术、妖阵”绑定，救饥仅在备选台词等处。L377 章纪把破广宗与消灭“乱世病根”相连。L44、525 的历史简称与叙事标签分开审。败战提示有实际入口，见 main.js L1822。**  
**P1｜story.js L51、428、571、910、941 分别涉及讨贼、董胖子与老贼、汉贼、北贼。分清武将偏见、引语和旁白，避免系统替阵营背书。L244、256、272、276、284 招降反复以归刘证明正义，L722、767 将占城等同民心归附或永保安宁。L427、434 鼓励城内火攻，未交代波及民居的风险。可保留 L61、113–117 的自问与 L660、676、693 的火攻顾虑。**  
**P1｜story_assets.js L17、49 起事叙述宜与失田背景连读。L67、319、344、428、441、502、691 的仁德与复汉评价须区分人物口吻和结局条件。L207–208 的“蛮王、夷帅”按演义与史注语境复核。已有反证见 L225 广宗残简、L420–421 赋税征粮、L444–446 青壮离田、L634 孟获质问强征、L710 张角抚饥。部分在战后、声望分支或支线，不能替代必经场景。**  
**二、四幕逐事件复核｜保留已有反证，不要求每场挽歌重述战役**  
**264 拍的署名发言者中未见黄巾当事人或明确以普通农户、流民身份直接发言者。优先区分护民意图、实际结果和由谁支付代价。**  
**ACT 1 · act1_events.json**  
**A1_E01_YELLOW_TURBAN_PROLOGUE #1–7 已有灾荒、失田与粮尽，缺道众自身处境。A1_E02_REC_GUAN_ZHANG #1–8 只见乡勇动机，须与招募旧文本一起审。**  
**A1_E05_HULAO_VANGUARD #2–6 已见迁徙和耗粮，缺粮源与守军立场。A1_E06_FIVE_PASSES_SLICE #5–10 保留守关者职责冲突，乌巢仅远闻，关注断粮影响并保持 cutscene_only。A1_E08_THREE_VISITS_LONGZHONG #2–7 从流民转向据地，未问本地承担。**  
**A1_E09_CHANGBAN_REC_ZHAO #2–11 百姓拖慢行军，结果只重点确认家眷安全，赤壁一拍收束。A1_E10_ACT1_EPITAPH_HOOK #2–6 已提收葬、轻赋，核对“没丢下乡亲”是否有依据。**  
**ACT 2 · act2_events.json**  
**A2_E01_NANJUN_FOUR_COMMANDERIES #2–6 府库供军半年，缺民粮与留种。A2_E02_REC_HUANG_ZHONG #2、9–10 断粮由仁义归降收束，缺城中配给。A2_E03_DEATH_ZHOU_YU #2–7 江东上游自保是正例。**  
**A2_E04_REC_MA_CHAO #2–3、7–10 有离散之苦，成都开城意愿跳步。A2_E05_DEATH_PANG_TONG #2–8 速定即安民，雒城损失集中于名将。A2_E06_HANZHONG_CAO_ZHANG_CUT #2、6 将迁民直接等同休养，漏弃田安置。**  
**A2_E07_FLOOD_SEVEN_ARMIES #2、6–8 保留田舍淹没、降卒与民粮冲突，需检视漕粮调出地。A2_E08_DEATH_GUAN_FAMILY #2–5 家属仅作军心变量，缺吴军接管动机与家属去向。A2_E09_DEATH_ZHANG_FEI #2–5 旁白“生祸心”压过军纪暴力，挽歌 L965 已有鞭挞线索。A2_E10_YILING_BAIDI_ENTRUST #3 认责可保留，缺战死者家庭后果。**  
**ACT 3 · act3_events.json**  
**A3_E01_NANZHONG_PACIFY #1、3、5–8 以平叛及军资收尾，输牛对耕作的影响缺席，对照支线 L634。A3_E02_QISHAN_JIETING #8–10 迁西县民紧接丞相严明评价，缺被迁者损失。A3_E03_DEATH_ZHAO_YUN #3 与挽歌已有蜀民疲惫，保留。A3_E04_SUPPLY_LIMIT_SWITCH #2–5 运粮损耗具体，补查转运者徭役。A3_E05_DEATH_ZHUGE_LIANG #3、8 “安居无扰”属将领判断，撤退时田收及迁徙仍待交代。**  
**ACT 4 · act4_events.json**  
**A4_E01_GONGSUN_YUAN_SIDE #2–3 及挽歌 L104 以辽东“僭号”反衬季汉“守义”，围城饥困未展开。A4_E02_LONGYOU_DANGU #5、8–10 有疲民、败责与厌战，可作参照。A4_E03_TAZHONG_GARRISON #2–6 “奸佞”遮蔽朝廷与前线的粮役分歧。**  
**A4_E04_JIange_YINPING_MIANZHU #3–9 殉节与成都安危并列，缺江油居民和降守两难。A4_E05A_ENDING_HISTORICAL #2、5–6 张翼“未曾负民”与旁白史评叠加，抵消段谷反思，核对“正史有云”出处。A4_E05B_ENDING_IF_CHANGAN #6–9 敌将代百姓确认民心，减税尚是命令，缺战后粮源。两线互斥与 IF_C1–C3 保持不变。**  
**A4_E06A_AFTERMATH_LU_KANG #2–6 羊陆互信可保留，建业易手未见居民处境。A4_E06B_AFTERMATH_META_CHEAT #2–7 反思疲民仍较抽象，宜回扣前述具体代价。以上为审计定位，由 Gemini 定稿。**  
**三、美术与提交评审**  
**立绘｜assets/portraits/{pangtong,lumeng,guohuai,dengai}.jpg 已在本地原路径换成 169×169 sRGB 像素 JPG，已逐张解码目检。基线 assets.js L8–14 路径相符。请 agy 验证缓存、零 404 与实机对白，不改暂缓五图或音频。**  
**Task 010｜四关顺序为荆州、汉中、五丈原、建业。原版 epic 基础策略胜率 73.33/73.33/86.67/76.67%。规范记录种子 42 每关 30 场为 63.33/60/50/50%。现有工作区 CSV 为 66.67/60/50/46.67%，仍为 43 PASS、11 WARN、0 ALERT，但与基线有 30 行更动。src/config.js L370 另含赤壁军师、史诗攻击变更，且技能树等已变。四关方案可送审，勿将混合结果归因给四关。请 agy 在指定基线上隔离 L371、373、375、378 的 epic 差异，获准后按同种子复跑并核对其余 50 行，再用独立种子复核。冻结曲线暂不直接提交。**  
**存档｜预检、写后回读、逆序恢复方向可保留。暂缓提交。工作区 save.js L26–27、372–399 仅要求武将 ID 非空，未明确验证版本、未知 ID、重复与超编、关键数值；先定旧版及试作武将迁移规则。storage_adapter.js L27、44 允许只有读写的后端，save.js L419 回滚新栏却依赖删除，可能残留。无持久存储时内存回读成功也不代表落盘。请 agy 在写前确认回滚能力，覆盖旧档、未知版本、部分损坏、第二栏失败、设置失败、无删除与恢复失败。L119 附近 seenCeremonies 迁移另拆。仅静态评审，本轮未执行回归。**  
**GPT 补充复核｜2026-12-25 · d9124e2 隔离对照**  
**Task 010 四关数值可送审，仍需拍板。以该提交的脚本与数据做内存对照，基线种子 42 每组 30 场与归档 CSV 的 54 行完全一致。仅代入荆州、汉中、五丈原、建业 epic 的兵力及攻击倍率，胜率依次为 63.33%、60%、50%、50%。其余 50 行不变，合计 43 PASS、11 WARN、0 ALERT。未写回仓库报告，未混入赤壁或新技能树。**  
**额外复核第 5、6、7、9 章 epic 基础策略，每组各 100 场。种子 101 四关为 62%、60%、47%、62%，种子 2026 为 57%、64%、55%、63%。四关均通过。长安在两组分别为 72%、74%，前后相同，均触发 TOO_EASY，建议独立观察，不并入四关提交。**  
**存档导入暂缓。用 d9124e2 新游戏生成 v2 四栏备份，工作区可导入并读回。空队或缺 ID 被拦截且零写入。模拟第二栏或设置写入失败，有删除能力时旧值恢复、新栏移除。以下为已复现的风险，均使用隔离内存，未接触玩家存档。**  
**① save.js L372–399 接受顶层或栏位版本 999、未知 ID、仅含 ID 的武将、重复武将、六人队及负等级，并覆盖已有栏位。建议按旧版迁移规则验证版本、名册和角色必要字段后再写。**  
**② storage_adapter.js L27、44 与 save.js L419。无 removeItem 的后端在第二栏失败时会残留先写入的自动档，虽已提示恢复不完整，仍需在首写前确认删除或事务能力。禁用持久存储时导入两栏仍报成功，建议明确提示仅本次会话有效。**  
**③ 另检出普通保存路径也会误报。模拟自定义后端写入抛出配额错误，Save.save(1) 与 saveSettings 均返回 true，随后 load(1) 为 null。请 agy 单列修复，区别适配器返回 false 与原生存储成功时返回 undefined。**  
**立绘交接｜四图按 file 与 HTTPS 两种路径规则在本地解码，并以 92×92 离屏绘制。各 4 次高清绘制、0 回退，二次请求复用缓存。HTTPS 仍附 ?v=1.0.8，发布时请 agy 排查旧图缓存。未在真实站点验证。SHA-256 前十二位依次为 pangtong 0CA9331B514B、lumeng C971AA58D404、guohuai 0389E24D1ABA、dengai BA48A596875C。**  
**待拍板 / 暂缓事项**：

1. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按要求暂缓，Web Audio 13 曲合成器正常运行。  
2. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按要求暂缓（现 `19/24` 零 404 运行）；庞统、吕蒙、郭淮、邓艾四张像素版已在本地替换，待 agy 发布验收。  
3. **商业化正式更名、外部 Electron 打包与上述 4 个 `epic` `TOO_EASY` 关卡收紧**：待 Gemini/用户拍板。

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
  2. `findBattleOpenBeats` 按 `townId` 全局记录已看旗标存在跨幕同城遮蔽风险（已改为事件级 `battle_open_seen_<eventId>`）；  
  3. 6 套城内布局遗留孤立 `D` 门（已替换为 `=`）且 `town/mountain` 第 3 行少 1 列（已修正为 24 列）；  
  4. 野外/地宫角落宝箱原仅踩格触发（已补全 `confirm` 面朝确认触发与城内 `H` 正交相邻触发）；  
  5. 存档配额溢出误报 `true`、无 `removeItem` 后端回滚残留、未知版本 `999` 与非法武将编队放行（已全部修复并覆盖单测）。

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
- **高清原声 BGM（MP3）**：总量 **8**（6 SPEC_07 + 2 结局/挽歌）｜已入库 **0**｜缺口 **8**（运行时 Web Audio 13 曲合成器全量兜底）。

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
  - **2 帧战斗精灵**：**`20/30` 补齐**（累计 `26/36`），`96×48` 透明 RGBA PNG（编译 C# `LockBits` 去背无粉边，双帧等高缩放防止攻击帧缩水）；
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
- **总计检出：`18 条`（`P0 = 0` [player_dialogue=0, code_comment=0, historical_quote=0]，`P1 = 18`）**；`src/data/story.js` P0 **`16 → 0`**，`data/story/act1..4_events.json` 与 `src/data/story_assets.js` 维持 **`P0 = 0`**。

**3. 自动化验收与平衡回归结果**：
- **全部测试**：**`16/16 PASS`**（`e2e_playthrough_bot.js` + `verify_001`–`verify_011` + `verify_012_multiplatform_and_p0.js`）。
- **平衡回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18/18 PASS)`、`strategist 74.63% (12 PASS / 6 WARN / 0 ALERT)`、`epic 53.15% (9 PASS / 5 WARN / 4 TOO_EASY)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`（与 `v1.0.10-task011` 基线逐项一致）。
- **红线核查**：零根 `package.json`/`node_modules/`，零 `fetch()`/零 `getImageData()`。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。  
> 

- **Status**：`REVIEW_READY`（分支 `feat/agy-task12-multiplatform` · `[TASK-12]` 已完成 16/16 验收）  
- **更新日期**：2026-12-25  
- **前置确认**：Task 001–011（含分支 `feat/agy-task11-asset-pipeline` · 提交 `9ec2261` · v1.0.10-task011）15/15 自动化测试、批产管线与平衡回归验收通过，已作为最新基线归档。  
- **当前指令**：执行 **[TASK-12] P0 文案去污名化合入、多端适配闭环与发版前加固**（独立 worktree / 分支 `feat/agy-task12-multiplatform` 施工，严禁直接写入 `master`）  
- **硬性约束（MUST OBEY）**：  
  1. 严格遵守零外部依赖原生 JS（IIFE，`window.TSG`）架构，100% `file://` 可运行，严禁运行时 `fetch()` 或 `getImageData()`。  
     2. **严格预览制**：所有洗图脚本、预览页输出至 `tools/` 与 `preview/`，禁止未经人工验收覆盖主游戏既有可用资产。  
     3. **文案红线**：本轮 `agy` 仅搭建 6 文件静态扫描器与替换钩子，**禁止擅自改写 `data/story/act1..4_events.json` 主线正文**。

### [TASK-11] 全量资产生产分工总表（112+ 项视听资产 + 全量文本审计）

| 资产类别 | 目标总量 | 现状已完成 | 待补缺口 | 生产负责人（出原件） | 工程负责人（接管线/验收） |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **核心层像素立绘**（169×169 sRGB JPG） | 62 张（60 核心将 + 2 支线将） | 19 张已上线 + 2 张本地 | **41 张**（5 P1 + 16 剧情将 + 20 其余核心将） | 用户 + Nano Banana 3（按 Gemini 统一 Prompt 批量出图） | `agy`（洗图脚本 + `assets.js` 全量登记 + 预览墙） |
| **2 帧战斗精灵表**（96×48 RGBA PNG） | 36 张（核心主力 + 全 Boss） | 6 张已上线 | **30 张**（5 Boss + 10 主力 + 15 高频将） | 用户 + Nano Banana 3（按核心 6 将比例出图） | `agy`（去背/邻近缩放/双帧拼图脚本 + 预览墙 + 渲染接线） |
| **标题与战场背景**（像素 JPG） | 12 张（7 基础 + 5 标志性战役） | 0 张（程序化兜底） | **12 张** | 用户 + Nano Banana 3 / GPT | `agy`（`assets/bg/` 预加载扩容 + 锐利像素绘制验收） |
| **高清原声 BGM**（128kbps 循环 MP3） | 8 首（SPEC_07 6 首 + 2 结局/挽歌） | 0 首（Web Audio 兜底） | **8 首** | 用户 + Lyria 3（按 SPEC_07 英文 Prompt 导出） | `agy`（双音源切换、-14 LUFS 音量平衡与无爆音 Crossfade 验收） |
| **Steam 商店页视觉**（胶囊/库图/截图） | 12+ 项（4 胶囊 + 1 Hero/Logo + 8 截图） | 0 项（待正式更名） | **12+ 项** | 用户拍板正式名 + Nano Banana 3 / GPT 出图 | `agy`（高分屏整数缩放自动截屏脚本） |
| **文本去污名化与叙事修订** | 全 6 文本文件 | 已完成前期审计 | P0 必改 + P1 补强 | Gemini（定稿 `story.js` P0 与 4 幕修订稿） / GPT（静态复核） | `agy`（6 文件扫描器 + 替换入库 + 回归测试） |

### [TASK-11] Antigravity（agy）今日优先执行拆解表

| 子任务 ID | 模块名称 | 具体实施要求 | 验收标准（Definition of Done） |
| :---- | :---- | :---- | :---- |
| **11.1** | **全量资产盘点与缺口表自动导出** | 编写扫描脚本遍历 `src/data/generals.js`、`src/data/roster_ext.js`、`src/engine/assets.js` 及 `assets/{portraits,sprites,bg,audio}/`，按武将重要性（T1 主力与 Boss / T2 剧情与支线核心 / T3 其余核心将）生成精确资产缺口表 `docs/ASSET_PRODUCTION_MATRIX.csv`。 | 生成完整 CSV（覆盖全部 60+ 核心将 ID、现有状态、缺失项与目标文件路径），零遗漏且可重复运行刷新进度。 |
| **11.2** | **离线批量洗图工具链（tools/）** | 编写隔离于 `tools/` 的批处理脚本：`tools/process_portraits.js`（或 `.py`）将 `raw_assets/portraits/` 统一裁剪、邻近插值输出 169×169 sRGB JPG；`tools/process_sprites_2f.js` 将 `raw_assets/sprites/` 去背、对齐并拼合为严格 96×48 RGBA PNG。 | 使用测试样本跑通无报错，输出尺寸、色域与透明通道 100% 符合规格，禁用抗锯齿模糊边。 |
| **11.3** | **本地素材总览与一键验收墙（preview/asset_review.html）** | 构建零依赖本地 HTML 验收页，分 4 个页签（立绘对比墙 / 2 帧精灵动态播放墙 / 战场背景预览 / 8 首 BGM 试听与循环点检查），自动标红缺失资产并支持勾选导出待入库清单。 | `file://` 直接打开零控制台报错，可实时查看已入库与待验收素材，2 帧精灵支持 1x/2x 帧率动画预览。 |
| **11.4** | **全量资产映射表扩容与动态版本号** | 将 `src/engine/assets.js` 扩容支持全 60+ 核心将立绘与 36+ 战斗 `*_2f.png` 声明式映射（同步预登记 `huangyueying`、`tianchou` 及 5 位 P1 将），补充 5 张标志性战役背景键位与 2 首结局/挽歌 BGM 通道，全量缺失项保持零 404 静默降级。 | 新增单测 `tests/verify_011_asset_pipeline.js` 验证全量映射、降级路径与 `TSG_ASSET_VERSION` 缓存刷新全绿。 |
| **11.5** | **全 6 文件文案去污名化扫描器（升级 verify_009）** | 将扫描覆盖扩展至 `data/story/act1..4_events.json`、`src/data/story.js`、`src/data/story_assets.js` 全部 6 个文件，区分「玩家可见台词 / 代码注释 / 史料引述」，输出含精确行号与上下文的 `tests/reports/text_audit_latest.json`。 | 扫描脚本精准检出审计指出的全部 P0/P1 条目并输出 JSON 报告，供 Gemini 出定稿补丁。 |

### 交接要求（完成后回写第 5 节）

1. `git diff --stat` 与新增工具/预览页路径  
   2. `docs/ASSET_PRODUCTION_MATRIX.csv` 的统计摘要（各批次精确缺口数量）  
   3. `tests/reports/text_audit_latest.json` 检出条目总数与 P0 清单摘要  
   4. 全部既有测试 + `verify_011_asset_pipeline.js` + `sim_balance.js` 回归结果  
   5. 将第 6 节 Status 更新为 `REVIEW_READY`  
- （历史归档：Task 001–010 及 v1.0.9-task010 已完成验收。）
