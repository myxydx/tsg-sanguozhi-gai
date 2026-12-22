# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）

> **最后自动同步**：2026-12-22 03:03:58 UTC | **当前版本**：`v1.0.0-p4`（基于 `v1.0.0-rc1`） | **HEAD**：`87ba353` | **状态**：工作区干净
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
87ba353 feat(p4): add restrained pixel-frame battle_vfx.js for 6 strategies and hit/guard feedback (v1.0.0-p4)
54af9f4 fix(p3): harden audio unlock fallback, 4ms ui_confirm attack & add getAudioAudit (SPEC_07, v1.0.0-p3)
2274bce feat(p2): add 3-slide prologue brief, collapsible world era bar, chapter & chronicle era summaries (v1.0.0-p2)
e18b025 feat(p1): add 4-dir gait & battle pose machine actor_anim.js and portrait audit hook (v1.0.0-p1)
9b492d6 chore(sync): push P0 mobile touch hotfix (v0.15.1-hotfix, bb64df1) to SYNC_HUB
bb64df1 fix(touch): fix mobile H5 aspect-ratio mapping, hitbox overlap, capsule passthrough & scroll (v0.15.1-hotfix)
1628434 fix(qa): commit verified QA fixes across battle, dungeon, map, renderer, save & main
4337ae5 chore(deploy): add .gitignore and .nojekyll for GitHub Pages
08713bc feat(assets): generate P0 retro backgrounds (7/7) and P1 portrait JPGs (7/12)
3d441bd docs(assets): add complete missing asset inventory & specs to assets/README.md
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

---

<!-- SYNC_HUB_MANUAL_START -->

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：**本轮指令队列 P0 → P1 → P2 → P3 → P4 已全部开发、独立验收、逐项本地 `git commit` 并完成 30-run 全量零回归验证**，准备推送 GitHub（含 GitHub Pages 远程测试）。

**P0–P4 全量交付清单与验收摘要**：
- **P0 — 移动端 H5 触控修复**（`v0.15.1-hotfix` / `bb64df1`）：横屏 `3:2` 盒模型与 `safe-area-inset-*` / 顶栏 `pan-x`、黑边坐标反算、两阶段 `UIHitbox` 无抢占、对象签章容错、胶囊防穿透、史册单指拖动、防卡键/120ms 旋转校准、补齐无键盘场景点击 → `verify_p0_touch_hotfix.js PASS`、`verify_p3_5.js PASS`。
- **P1 — 武将与战斗小人动画面向 + 立绘审计**（`v1.0.0-p1` / `e18b025`）：镜像登记 `SPEC_11_ArtAndPrologue`（`docs/specs/art_and_prologue.md`）；新建 `src/engine/actor_anim.js`，接入大地图/城内/地宫 4 向步态（含兵种轮廓与阵营肩带）及战斗 7 态姿态机（`idle / advance / attack / cast / hurt / guard / ko`、5 系武器跟随、`80ms` 宣纸米白受击叠加）；`src/engine/assets.js` 新增只读 `getPortraitAudit()`（当前 19/24 JPG，余 5 张待配额恢复）→ `verify_p1_actor_anim.js PASS`。
- **P2 — 战斗标题与开局史期导语**（`v1.0.0-p2` / `2274bce`）：`src/data/story_assets.js` 新增 3 屏正史 `TSG.PROLOGUE_BRIEF`（零系统词）与 10 章 `TSG.getChapterEraSummary()`；`startNewGame()` 接入可跳过 `prologueBrief` 场景；竖排章回卡、大地图左上可折叠 `[史期]` 简报条、攻城战前情报与 `[H]` 史官竹简首屏同步接入史期摘要 → `verify_p2_prologue.js PASS`。
- **P3 — 音效打磨核对与补强**（`v1.0.0-p3` / `54af9f4`）：`src/engine/audio.js` 加固 `unlock()` 首次交互保底起播 BGM、`ui_confirm` 严格 `0.004s` 起音对齐 `SPEC_07`，新增只读 `getAudioAudit()`（防疲劳 `5200Hz/Q=0.7` + 压限 `-14/18/6`、`0.7/0.8` 分轨、`0.45s` Crossfade、6 首 Lyria MP3 双音源降级）→ `verify_p3_audio_audit.js PASS`。
- **P4 — 策略动效收口**（`v1.0.0-p4` / `87ba353`）：新建 `src/engine/battle_vfx.js`，将 6 系计策与 `slash / thrust / guard / armorBreak / synergy` 及远程羽箭/符印弹道收口为 4 帧步进整数像素网格演出（零 `createRadialGradient`、零全屏闪光、零霓虹纯白）→ `verify_p4_battle_vfx.js PASS`。
- **全量回归（`node tests/sim_balance.js --runs=30 --seed=42`，1620 场）**：
  - `tests/reports/balance_latest.csv` **零字节差异**（P0–P4 零数值回归）；`normal 100.00% (18/18 PASS)`、`strategist 72.22% (14 PASS, 4 WARN, 0 ALERT)`、`epic 55.00% (13 PASS, 4 WARN, 1 pre-existing TOO_EASY: xuzhou 76.67%)`、`0 BOSS_PHASE_SKIP`、`0 timeout`、`[COORD CHECK] PASS (0 errors)`。

**后续非阻塞待办**：
1. **待配额恢复补齐剩余 5 张 P1 立绘 JPG**：`menghuo`、`tianyu`、`lukang`、`wudang`、`qiangdi`（当前已就位 `19/24` JPG + `7/7` P0 背景 JPG）。
2. **P0 音频**：6 首 Lyria 3 `.mp3`（`assets/audio/bgm_*.mp3`）。
3. **真机复测与 `v1.0.0` 正式封板** / **Phase 4（Steam）**。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 `Status` 设为 `PENDING`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：`DONE — P0 → P1 → P2 → P3 → P4 已全部完成验收并同步推送 GitHub`
- **更新日期**：2026-12-22
- **本轮已完成**：
  - **P0 — 移动端 H5 触控修复（`v0.15.1-hotfix`）**：**DONE**（2026-12-22，`bb64df1`）
  - **P1 — 武将与战斗小人动画面向 + 立绘审计（`v1.0.0-p1`）**：**DONE**（2026-12-22，`e18b025`）
  - **P2 — 战斗标题与开局史期导语（`v1.0.0-p2`）**：**DONE**（2026-12-22，`2274bce`）
  - **P3 — 音效打磨（`v1.0.0-p3`）**：**DONE**（2026-12-22，`54af9f4`）
  - **P4 — 策略动效收口（`v1.0.0-p4`）**：**DONE**（2026-12-22，`87ba353`）
- **已登记的云端 SPEC 文档（均已写入 `docs/gdocs_manifest.json`）**：
  - `SPEC_09_MobileTouch`：https://docs.google.com/document/d/1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg/edit
  - `SPEC_11_ArtAndPrologue`：https://docs.google.com/document/d/1NSrmjzfSlDWYsxRZbJjMKdAqPaH1CnfaCPw9hLtwMns/edit（本地镜像 `docs/specs/art_and_prologue.md`）
  - `SPEC_07_AudioPolish`：https://docs.google.com/document/d/1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw/edit
- **下一步建议**：
  - 在 GitHub Pages 远程测试链接（https://myxydx.github.io/tsg-sanguozhi-gai/）进行真机与桌面复测；如需调整 `xuzhou epic (76.67% TOO_EASY)` 或推进剩余 5 张立绘 JPG / 6 首 MP3 / Phase 4（Steam），请在本区追加 `PENDING` 指令。
