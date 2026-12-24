# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-24 13:34:11 UTC | **当前版本**：`v1.0.5-task006` | **HEAD**：`f1779a9` | **状态**：工作区干净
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
f1779a9 chore(sync): add Task 006 outbox receipt (65b3705)
65b3705 feat(task006): fix live subpath asset aliases/cache/preload priority & add Steam prep audit (v1.0.5-task006)
f6023e5 chore(sync): add Task 005 outbox receipt (70f9594)
70f9594 feat(task005): wire ACT_4 story flow, deterministic IF gates & dual endings (v1.0.4-task005)
edd4b28 chore(sync): update SYNC_HUB for Task 004 (v1.0.3-task004)
5ec8072 chore(sync): add Task 004 outbox receipt (df76f05)
df76f05 feat(task004): finalize Zhang Fei epitaph, wire ACT_3 story & live core-6 _2f spritesheets
22f3e4e chore(sync): add Task 003 receipt and refresh SYNC_HUB (v1.0.2)
f72ce5d feat(task003): wire ACT_2 story flow, 3-part epitaph safe-area renderer & city biomes
3f5d53b feat(assets): add core-6 2-frame battle spritesheets and bespoke caocao sprite (v1.0.1)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v1.0.5-task006）**：

## [v1.0.5-task006] - 2026-12-23

> 执行 `SYNC_HUB TASK: 006_live_assets_diagnosis_and_steam_prep`（Google Doc `1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA`）。

### 修复与重构 (Fixed & Changed)
- **线上立绘与核心 6 将 `*_2f.png` 实机根因修复**（`src/engine/assets.js`、`src/engine/char_art_loader.js`、`src/engine/sprites.js`、`src/scenes/dungeon.js`、`index.html`、`src/scenes/main.js`）：
  - **canonical/legacy 双键名别名统一**：`TSG.Assets` 新增 `ID_ALIASES`（`liu_bei`→`liubei` 等）与 `resolveAssetId()`，同步覆盖 `get / getPortrait / getPixelizedPortrait / hasHDPortrait / drawHDPortrait / loadPortraitOnDemand` 及 `Sprites.drawBattle()`，消除因键名不一致导致的静默回退；
  - **共享缓存与加载优先级优化**：`preloadAll()` 严格保持第 1 批仅 `title_main.jpg`（不阻塞首帧），随后优先加载仅 ~3.4 KB 的核心 6 将 `*_2f.png`（写入共享 `optionalCache`）与核心 6 将立绘，再加载余下 6 张背景与 13 张立绘；`CharArtLoader` 直接复用共享缓存，杜绝重复下载与首战闪烁回退；
  - **HTTP/HTTPS 安全缓存穿透**：`index.html` 增加 `<meta http-equiv="Cache-Control" content="no-cache, must-revalidate" />` 与 `window.TSG_ASSET_VERSION = '1.0.5'`，`TSG.Assets.withVersion()` 仅在 `http:/https:` 附加 `?v=1.0.5`（`file://` 与无头环境严格跳过）；
  - **地宫对话外延立绘配对修复**：`src/scenes/dungeon.js` 接入 `TSG.Assets.resolveSpeaker()`，与 `world.js` / `town_walk.js` 对齐；
  - **只读诊断审计与可选叠加条**：`getPortraitAudit()` 新增 `battle2f` 统计，新增 `getLiveAssetSummary()` 与仅在 `?debug=assets` 显式开启的非阻断左上状态条（`http:/https:` 加载完毕打印单行 `console.info`）。
- **HTTP 子路径模拟验收**（`tests/verify_006_live_assets_and_steam_prep.js`）：启动临时 `/tsg-sanguozhi-gai/` 子路径服务实测 `7 背景 + 19 立绘 + 6 *_2f.png = 32/32 HTTP 200`、双键名匹配、共享缓存零重复下载、零静默回退及 Phase 4 Steam 就绪边界扫描。

### Phase 4（Steam 准备）只读审计
- 未引入 Electron / NW.js 依赖（仓库无 `package.json`）；
- `localStorage` 仅分布在 `src/engine/save.js`（10 处引用）与 `src/engine/audio.js`（6 处引用），后续可封装薄 `StorageAdapter` 无痛迁移 Steam Cloud；
- `Gamepad API` 暂未接入（0 处引用）；`[Ch2] xuzhou [epic/basic]` 仅记录轻调建议，未改动战斗数值基线。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧存档与 `file://` 本地运行。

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
| SYNC_HUB_TASK_005 | `docs/SYNC_HUB/inbox/005_act4_story_wiring.md` | `1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10` | https://docs.google.com/document/d/1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10/edit |
| SYNC_HUB_TASK_006 | `docs/SYNC_HUB/inbox/006_live_assets_diagnosis_and_steam_prep.md` | `1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA` | https://docs.google.com/document/d/1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA/edit |

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：**Task 001–006 全部完成验收并本地提交**（`HEAD: f1779a9`，工作区干净），**ACT_1–ACT_4 全 4 幕剧情均已 `ready`**；已同步云端 `SYNC_HUB`，暂未推送 GitHub（供本地测试）。

**近期交付清单与验收摘要**：
- **Task 001–004 + 核心 6 将 `*_2f.png`**：均已完成验收并归档回执（`0d2a9a6` / `7ec09be` / `3f5d53b` / `f72ce5d` / `df76f05`）。
- **Task 005 — `005_act4_story_wiring`**（`70f9594`，回执 `f6023e5`）：
  - 启用 `ACT_4`（235–280 年 8 项事件 `A4_E01..A4_E06B`），全 4 幕 `ACT_1–ACT_4` 全部 `ready`；
  - `TSG.StoryFlow.evaluateAct4IfGate()` 实现 3 条确定性硬判据（`IF_C1_COURT`、`IF_C2_LOGISTICS`、`IF_C3_VETERANS`），配合 `forbids_flags` 严格互斥正史/IF 双结局并支持双线完本彩蛋 `meta_complete`；
  - 5 张挽歌卡通过 `390×844 / 375×667 / 960×640` 安全区无重叠验证；映射 7 座城池生态 → `verify_005 PASS`。
- **Task 006 — `006_live_assets_diagnosis_and_steam_prep`**（`65b3705`，回执 `f1779a9`）：
  - **线上排查结论**：GitHub Pages（`edd4b28`）对 `bg/portraits/*_2f.png` 已返回 HTTP 200（`max-age=600`），真实运行时根因包括：旧缓存 JS 未含 `df76f05`、`TSG.Assets` 缺 canonical/legacy 别名、`preloadAll` 未预加载 `*_2f.png` 且将核心 6 立绘排在 7 张背景之后、`CharArtLoader` 独立缓存造成首帧回退与重复加载、`dungeon.js` 未接 `resolveSpeaker()`；
  - **已修复**：新增 `ID_ALIASES / resolveAssetId()`、共享 `optionalCache` 并优先预加载核心 6 `*_2f.png`（~3.4 KB）与核心 6 立绘（保持 batch0 仅 `title_main.jpg`）、`Cache-Control` meta + HTTP-only `?v=1.0.5`（`file://` 严格跳过）、`dungeon.js` 接入 `resolveSpeaker()`、`getPortraitAudit().battle2f` + `getLiveAssetSummary()` + `?debug=assets` 可选左上诊断条；
  - **验证结果**：`/tsg-sanguozhi-gai/` 子路径模拟实测 **`32/32 HTTP 200`**（`v1.0.5 | BG 7/7 | PT 19/24 (miss:5) | B2F 6/6 | rev:32`）；`verify_001..006 PASS`、`P0–P4 PASS`、`sim_balance --runs=1 --seed=42 [COORD CHECK] PASS`。
- **平衡基准与轻调建议**：权威 30-run `tests/reports/balance_latest.csv` 保持原样（`normal 100.00%`, `strategist 72.22%`, `epic 55.00%`, `0 BOSS_PHASE_SKIP`, `0 timeout`）；`[Ch2] xuzhou [epic/basic]`（`win=76.67% TOO_EASY`）建议后续小幅上调 `+8%..12% HP/DEF` 或 `+1 Lv`（未改动战斗数值）。
- **Phase 4（Steam 准备）只读清单**：无 Electron/NW.js 依赖（无 `package.json`）；`localStorage` 仅集中于 `src/engine/save.js`（10 处）与 `src/engine/audio.js`（6 处），后续可抽薄层 `StorageAdapter` 接 Steam Cloud；`Gamepad API` 当前 0 处引用；P4-1 需规划原创更名避开 IP 纠纷与 AI 内容如实申报；20 项成就可以映射 Steamworks。

**待拍板 / 暂缓事项**：
1. **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：按要求暂缓，Web Audio 13 曲合成器正常运行。
2. **剩余 5 张 P1 立绘 JPG（`menghuo / tianyu / lukang / wudang / qiangdi`）**：按要求暂缓（现 `19/24` 零 404 运行）。
3. **Phase 4（Steam）启动拍板** 或 **是否实机把 `TSG.StoryFlow` 事件链接入大地图/城池主循环**。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：`DONE — Task 005 & Task 006 全部完成验收`
- **更新日期**：2026-12-24
- **本轮已完成**：
  - **P0–P4 里程碑**：**DONE**（`bb64df1` / `e18b025` / `2274bce` / `54af9f4` / `87ba353`）
  - **Task 001–004 + 核心 6 将 `*_2f.png`**：**DONE**（`0d2a9a6` / `7ec09be` / `3f5d53b` / `f72ce5d` / `df76f05`）
  - **Task 005 — `005_act4_story_wiring`**：**DONE**（`70f9594`，回执 `docs/SYNC_HUB/outbox/005_act4_story_wiring.receipt.json`）
  - **Task 006 — `006_live_assets_diagnosis_and_steam_prep`**：**DONE**（`65b3705`，回执 `docs/SYNC_HUB/outbox/006_live_assets_diagnosis_and_steam_prep.receipt.json`）
- **下一步建议**：
  - 当前版本已在本地供测试（暂未推送 GitHub Pages）；本地可用 `?debug=assets` 确认 `v1.0.5 | BG 7/7 | PT 19/24 | B2F 6/6`。如需推进 `Task 007`（如 `StoryFlow` 主循环接线、Steam 适配或数值微调），请在本区追加 `PENDING` 指令。
