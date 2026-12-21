# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-21 16:37:49 UTC | **当前版本**：`v1.0.0-rc1` | **HEAD**：`9df63b3` | **状态**：工作区干净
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
9df63b3 feat(p3-4): mount 4 short branches, add roster_ext & [将录] tab, declarative 10-ch balance tuning (v1.0.0-rc1)
ce9ed1c fix(qa): preserve wild HP scaling, floating text anti-overlap & map/town label polish
3917892 chore(sync): push P3-2, P3-3, P3.5 (v0.15.0) & content/art alignment audit to SYNC_HUB
cf2a0c1 feat(p3.5): add mobile H5 touch controls, portrait guard, shortcut capsule & 40px hitbox padding (v0.15.0)
4fadbc6 feat(p3-3): implement anti-fatigue audio bus, crossfade, Lyria dual-source fallback, classical UI & 5-weapon SFX (v0.14.0)
e37b9ec feat(p3-2): carve natural map regions, 3-tier forts, dungeon torch fog, fast travel, auto-crush & retro bg pipeline (v0.13.0)
1f1e739 chore(sync): push P3-1 (v0.12.0) progress and balance report to SYNC_HUB
1c84146 feat(p3-1): implement narrative core, bamboo chronicle, war-scroll export, branch snapshot & governor ecology (v0.12.0)
83dc678 chore(sync): add Google Docs SYNC_HUB bridge and gemini-sync skill
bb6b1e1 feat(p2-5): rework 9-node skill tree, strategist traits, micro-synergies, reserve exp & wounded rotation (v0.11.4)
```

**关键数据结构与红线基线**：
- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。
- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。
- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。

**最新版本变更（v0.15.0）**：

## [v0.15.0] - 2026-12-22

### 新增 (Added)
- **SPEC_09 本地镜像与移动端防误触视口**（`docs/specs/mobile_touch.md`、`index.html`、`style.css`）：`index.html` 补充 `maximum-scale=1.0, user-scalable=no, viewport-fit=cover` 并在 `renderer.js` 后引入 `src/engine/touch.js`；`style.css` 为 `html, body, #gameCanvas` 补充 `touch-action: none` 与禁用选区/长按呼出，新增 `@media (pointer: coarse), (max-width: 960px)` 横屏紧凑样式（隐藏 `.controls-bar`，保持顶栏按钮可点与 `3/2` 画布居中）。
- **独立触控引擎 `TSG.Touch`**（`src/engine/touch.js`）：零依赖 IIFE 自动检测触控设备（支持 `?touch=1` / `setEnabled(flag)`）；桌面端默认 `enabled === false` 零绘制零回归；竖屏（`innerHeight > innerWidth`）渲染墨黑漆金「请横屏游玩」遮罩并阻断移动；首次 `touchstart` 调用 `TSG.Audio.unlock()`。
- **虚拟 D-Pad、双圆钮与 `[捷]` 悬浮胶囊**（`src/engine/touch.js`）：仅在 `world / town / dungeon` 探索态显示左下角 136px 虚拟 D-Pad（16px 死区、支持滑动切向与多点触控）与右下角 `[确认]`/`[返回]` 圆钮（战斗及纯菜单隐藏 D-Pad）；右上角 `[捷]` 胶囊展开 `[H] 史官`、`[L] 战报`、`[Tab] 图`、`[R] 复读`。
- **触控热区兜底与拖动滚动**（`src/engine/renderer.js`、`src/scenes/main.js`）：`TSG.UIHitbox.hitTest` 在 `TSG.Touch.enabled === true` 时对高度 `< 40px` 的热区对称垂直扩展至 `40px`；单指垂直拖动 ≥ `28px` 派发 `handleWheel` 并抑制误点击；主循环合并虚拟方向键并在帧末叠加 `renderOverlay`；新增 `shouldIgnoreSyntheticClick()`（450ms）防双重点击。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档与桌面端 JSON 备份导入/导出。

---

## 3. 最新无头平衡回归（`sim_balance.js`）

| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 100.00% | 4.74 | 18 | 0 | 0 | 0 |
| strategist | 67.78% | 9.06 | 17 | 1 | 0 | 0 |
| epic | 50.74% | 8.75 | 13 | 5 | 0 | 0 |

**Boss 变阵触发告警**：无（normal 难度 5 大 Boss 均为 100%）。

**非 PASS 异常条目（共 0 条）**：
- 无

### 完整 `tests/reports/balance_latest.csv`（54 组用例）

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
0,qingfeng,清风寨,false,normal,basic,30,100.00,5.07,6,4.00,82.86,21.47,N/A,0,PASS
0,qingfeng,清风寨,false,strategist,basic,30,76.67,9.27,16,2.63,48.59,42.33,N/A,0,PASS
0,qingfeng,清风寨,false,epic,basic,30,30.00,8.13,13,1.10,21.06,36.97,N/A,0,WARN
0,guangzong,广宗,true,normal,basic,30,100.00,4.17,6,5.00,82.24,21.90,100.00,0,PASS
0,guangzong,广宗,true,strategist,basic,30,83.33,6.87,9,3.80,54.33,34.40,100.00,0,PASS
0,guangzong,广宗,true,epic,basic,30,50.00,8.30,13,1.90,25.87,42.00,100.00,0,PASS
1,sishui,汜水关,false,normal,basic,30,100.00,4.33,6,5.00,81.93,22.33,N/A,0,PASS
1,sishui,汜水关,false,strategist,basic,30,60.00,6.87,11,2.07,28.52,35.13,N/A,0,PASS
1,sishui,汜水关,false,epic,basic,30,23.33,6.40,10,0.80,10.66,33.73,N/A,0,WARN
1,hulao,虎牢关,true,normal,basic,30,100.00,5.20,6,4.00,64.35,32.20,100.00,0,PASS
1,hulao,虎牢关,true,strategist,basic,30,50.00,6.57,9,1.27,22.87,40.37,100.00,0,PASS
1,hulao,虎牢关,true,epic,basic,30,26.67,6.83,10,0.63,9.34,43.20,100.00,0,WARN
2,luoyang,洛阳,true,normal,basic,30,100.00,5.80,9,4.97,78.95,37.40,100.00,0,PASS
2,luoyang,洛阳,true,strategist,basic,30,66.67,8.37,15,2.63,42.22,56.67,100.00,0,PASS
2,luoyang,洛阳,true,epic,basic,30,20.00,8.07,12,0.77,12.03,52.23,100.00,0,WARN
2,xuzhou,徐州,false,normal,basic,30,100.00,4.20,5,5.00,89.30,28.87,N/A,0,PASS
2,xuzhou,徐州,false,strategist,basic,30,83.33,8.07,12,3.70,59.88,56.57,N/A,0,PASS
2,xuzhou,徐州,false,epic,basic,30,53.33,8.83,14,2.13,31.73,60.60,N/A,0,PASS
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
7,wuzhang,五丈原,true,normal,basic,30,100.00,5.50,6,5.00,92.99,31.57,100.00,0,PASS
7,wuzhang,五丈原,true,strategist,basic,30,60.00,11.10,16,2.67,46.35,55.57,100.00,0,PASS
7,wuzhang,五丈原,true,epic,basic,30,66.67,10.23,15,3.13,50.88,50.83,100.00,0,PASS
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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：**`P3-4`（`v1.0.0-rc1` / commit `9df63b3`）** 已按 `SPEC_10_P3_4_BalanceTuning` 全部落地、通过验证并提交，工作区干净（此前 3 个遗留 QA 优化文件已单独隔离提交为 `ce9ed1c`）。**Phase 1 ~ Phase 3.5 已全部清零**。

**本次 `P3-4` 核心交付与验收摘要**：
- **4 段短支线声明式挂载**：`baima_duxing`（官渡战前/城内）、`jiangdong_pingyue`（赤壁/荆州）、`nanzhong_gongxin`（成都/汉中）、`longyou_gujun`（长安）均通过 `TSG.Branch.getAvailableForTown()` 动态接入城池「城池内政」与攻城确认窗，保持快照隔离、防软锁与防重入，胜利后无损还原主力并解锁对应密信/史注/赏金。
- **外延名册与 `[将录]`**：新建 `src/data/roster_ext.js`（14 人外延名册 + `TSG.Roster` 索引，去重剔除通用兵种）；`TSG.Save.normalize()` 补齐并迁移 `state.rosterSeen`；战斗开局自动记录已逢武将；史官竹简扩展第 3 页签 `［将录］群雄名册` 并修复原 `UIHitbox.register` 对象回调签章 bug。
- **自动化校验**：`node --check` 9/9 通过；`verify_p3_4.js` → `P3-4 SUITE PASS (roster=8/57, tabs=3, branches=4)`。

**全 10 章 × 3 难度平衡收敛对比（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：

| 维度 | 调优前（`v0.15.0`） | 调优后（`v1.0.0-rc1`） |
| --- | --- | --- |
| `normal` | `97.22% / 5.49T` · PASS=12 WARN=5 ALERT=1 | **`100.00% / 4.74T` · PASS=18 WARN=0 ALERT=0** |
| `strategist` | `82.41% / 6.93T` · PASS=1 WARN=0 ALERT=17 | **`67.78% / 9.06T` · PASS=17 WARN=1 ALERT=0** |
| `epic` | `75.00% / 8.59T` · PASS=0 WARN=1 ALERT=17 | **`50.74% / 8.75T` · PASS=13 WARN=5 ALERT=0** |
| 总计 | PASS=13 / WARN=6 / **ALERT=35** | **PASS=48 / 54 · WARN=6 · ALERT=0** |
| `BOSS_PHASE_SKIP` | 2（虎牢关 `40% / 0%`） | **0（虎牢关 `100% / 100% / 100%`）** |
| 超时 / 坐标巡检 | `0` / `0 errors` | **`0` / `0 errors`** |

- 仅余 6 条贴边 `WARN`（均无 `ALERT`）：`qingfeng epic (30%/8.13T)`、`sishui epic (23.33%/6.40T)`、`hulao epic (26.67%/6.83T)`、`luoyang epic (20%/8.07T)`、`chibi epic (40%/7.13T)`、`chengdu strategist (86.67%/10.60T)`。
- 末期 Boss 回合控制：`wuzhang epic 10.23T`、`jianye epic 9.57T`（均远低于 16T 拖沓红线）。

**后续非阻塞待办**：
1. **美术/音频素材批次**：P0 优先补 `assets/bg/title_main.jpg` + 6 张 `battle_*.jpg` + 6 首 Lyria 3 `.mp3`；P1 分批补 12 张新增武将 `40×40` 拼豆像素立绘 JPG（现有静默降级正常运行）。
2. **真机与桌面试玩**：iOS Safari / Android Chrome 横屏触控闭环复测 + 桌面端通关试玩（准备 `v1.0.0` 正式封板）。
3. **Phase 4（Steam 发行适配）**：原创更名合规、AI 内容申报、Electron/NW.js 封装、Steam Cloud / 成就 / Gamepad。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：DONE — `P3-4` (`v1.0.0-rc1`, `9df63b3`) 已完成并验收；Phase 1 ~ Phase 3.5 全清，进入最终真机/桌面试玩与 P0/P1 素材补齐阶段
- **更新日期**：2026-12-22
- **本轮已完成**：
  - `ce9ed1c`：单独隔离提交此前未提交的 3 个 QA 调优文件（`battle.js` / `town.js` / `world.js`）。
  - `9df63b3`（`v1.0.0-rc1`）：按 `SPEC_10_P3_4_BalanceTuning` 挂载 4 段短支线入口、新增 `src/data/roster_ext.js` 与 `[将录]` 页签（含 `UIHitbox` 回调修复）、落地声明式 `DIFFICULTY_BANDS` / `SIEGE_BALANCE_OVERRIDES` 全 10 章 × 3 难度调参（`48/54 PASS`、`ALERT=0`、`BOSS_PHASE_SKIP=0`）。
- **已登记的云端 SPEC 文档（均已写入 `docs/gdocs_manifest.json`）**：
  - `SPEC_07_AudioPolish`：`1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw`（本地镜像 `docs/specs/audio_polish.md`）
  - `SPEC_08_P3ContentAndMap`：`1BGPjq4kVbkgMj3ElkZnGJRqU1vgbpzBGTO8fuE73gds`（本地镜像 `docs/specs/p3_content_map.md`）
  - `P3-1 叙事与剧情内容资产包`：`12XC127Vx3FZqF-4zyOw3MTxgqaiiEvH_o-atvqANoVw`（本地镜像 `docs/specs/p3_1_story_pack.md`）
  - `SPEC_09_MobileTouch`：`1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg`（本地镜像 `docs/specs/mobile_touch.md`）
  - `SPEC_10_P3_4_BalanceTuning`：`1yVPJYrea3VULAktV5Y84OjeYiQRVl6gfKGLT3mb_TDc`（本地镜像 `docs/specs/p3_4_balance_tuning.md`）
- **下一步建议**：
  - 等待 P0/P1 美术音频素材到位或真机肉测 QA 反馈后，再决定 `v1.0.0` 正式版封板与 Phase 4（Steam）启动排期。
