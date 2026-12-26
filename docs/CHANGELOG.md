# 《吞食天地：三国志改》版本更新规范与日志（CHANGELOG）

> 与 Google Docs [GDD、ROADMAP 与版本更新规范](https://docs.google.com/document/d/1O6cfymVnzi7xb1ptbeiMyMI_rBRDE6PT-JZQ2tvfY0s/edit) 保持同步。

## 版本号规则（Semantic Versioning）

采用 `v主版本.次版本.修订号`（如 `v0.10.0`）：

* **主版本（Major）**：`v0.x` 为开发与测试期；完成 Phase 1~3 且全 10 章平衡回归通过后发布 `v1.0.0`。
* **次版本（Minor）**：每完成一个 Phase 或上线一个独立大系统（如 `BuffEngine`、军营常驻 Buff）递增。
* **修订号（Patch）**：Bug 修复、数值微调、文案润色或立绘资产补充时递增。

## 版本更新记录模板（每次发布必填）

```markdown
## [v0.X.Y] - YYYY-MM-DD
### 新增 (Added)
- 简述新功能及涉及文件

### 变更与重构 (Changed)
- 简述逻辑调整、数值改动或架构重构

### 修复 (Fixed)
- 简述修复的 Bug

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 TSG.Game.state 字段：是/否
- 旧存档兼容策略：说明 TSG.Save.normalize() 的迁移逻辑
```

---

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

## [v1.0.20] - 2026-12-26

> 执行 `1226-Debug 续补`（全部 14 项：编号 20–33），直接落地于 `master` 主分支。

### 新增与变更 (Added & Changed)
- **20. 史册精简**（`src/scenes/chronicle_ui.js`、`src/scenes/town.js`）：移除史册 `［史传］` 页签（精简为 4 页签：`chronicle`、`dispatches`、`roster`、`achievements`，旧 `'story'` 自动归一化至 `'chronicle'`）及城池内政中的 `storyFlow` 入口。
- **21. 剧情线重构与防串场**（`src/engine/story_flow.js`）：新增 `EVENT_GATE_RULES` 与 `validateEventTrigger()`，拦截 `played_event_<id>` 复用并强校验章节区间/禁入城池/前置占城条件；移除 `afterSiege` 盲兜底，根治击破广宗张角后误触发 `A1_E06_FIVE_PASSES_SLICE`（千里走单骑）。
- **22. 讨董阵营纠偏**（`src/data/maps.js`）：汜水关 `sishui.garrison` 移除混编黄巾兵，改为西凉系部队（`huaxiong + 3× xiliang`）。
- **23. 阵型渐进解锁与首章降压**（`src/data/skills.js`、`src/config.js`、`src/data/generals.js`、`src/engine/battle.js`）：阵型按队伍等级分批开放（`san Lv1` / `heyi Lv4` / `yulin Lv8` / `fengshi Lv12` / `bagua Lv18`）；下调邓茂、程远志、张宝、张梁早期属性并校准 `SIEGE_BALANCE_OVERRIDES`。
- **24. 策略系削弱**（`src/data/skills.js`、`src/engine/battle.js`）：下调火/水/落石威力与赤心/万复恢复上限，收紧计策倍率 `(0.65 + intel/125)`、`yixin` 混乱率/回合数（攻城 1 回合）及 `shieldTurns` 物理防御加成（`1.45×`）。
- **25. 正史克制清洗与八卦专属**（`src/config.js`、`src/data/maps.js`、`src/data/story.js`、`src/data/skills.js`、`src/engine/buffs.js`、`src/engine/battle.js`）：清洗「暗影龙玺/龙玺魔军/黄天雷劫/七星续命灯/暗坛/星坛/妖术/炼化/黑气」等奇幻措辞（全量扫描 0 残留）；`thunderDue()` 保留防雷减伤机制并改名为「黄巾火矢齐射」；敌方原 `bagua` 替换为等数值 `yanzheng`（严整阵），「八卦阵」严格限定诸葛亮任军师专属。
- **26. 战前对话内嵌**（`src/scenes/world.js`、`src/engine/battle.js`）：敌城撞入跳过大地图 `preDialog` 直接弹出 `siegeConfirm`（保留清风寨单骑提醒），并将 `preDialogBeats` 传入战斗开场 `openDialogue` 播放。
- **27. 队伍调序与军师系统**（`src/scenes/world.js`、`src/scenes/town.js`、`src/engine/battle.js`）：大地图 `status` 支持交互式调序（`↑↓` 选人、`Enter` 换位、`1号位=大将`）、指定军师（`←→` / 按钮）、快捷换阵（`Q` / 按钮）；城池编成所标注 `[1·大将]`、新增 `[Q] 切换阵型` 按钮并展示军师特质与已解锁军师技；战斗顶栏展示 `师:名(特质)`。
- **28. 战败回城锚点**（`src/scenes/main.js`、`src/scenes/town_walk.js`、`src/engine/save.js`）：持久化 `lastTownId`（仅己方城池更新），战败回城返回最近访问的己方城池而非固定回桃园村。
- **29. 队伍经验制**（`src/data/generals.js`、`src/engine/save.js`、`src/engine/battle.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`）：新增 `getTeamLevel`、`calcUnitMaxSoldiers`、`syncPartyToTeamLevel`、`grantTeamExp`；出阵与后备共享队伍等级（零换人重练惩罚），并兼容旧存档 `party[0].exp`；个人兵力上限由个人属性 × 队伍等级联动计算。
- **30. 去除出戏提示**（`src/scenes/main.js`、`src/engine/battle.js`）：隐藏剧情过场 `banterTitle`、战斗 `openDialogueMeta.title` 及 `【剧情事件·xxx】` / `【白马剧情杀】` 角标前缀。
- **31. 剧情前序动画**（`src/data/story.js`、`src/engine/battle.js`、`src/scenes/world.js`）：新增声明式 `TSG.BATTLE_PRELUDES` 与战斗 `prelude` 阶段（汜水关华雄连斩俞涉/潘凤后关羽请战、虎牢关、官渡），直接于战场背景上演出后切入战斗。
- **32. 调试控制台**（`src/engine/debug_console.js`、`index.html`、`src/scenes/main.js`）：新增零依赖 DOM 控制台（`` ` `` / `F9` 开关，打开时拦截画布输入），提供快捷按钮与指令 `kill/killall/秒杀`、`lv <N>`、`goto <townId>`、`jump <ch|+1>`、`heal`、`gold <N>`、`recruit <id>`、`flag <k> [bool]`、`help`。
- **33. 哀兵/骄兵循环图**（`src/engine/renderer.js`、`src/scenes/world.js`、`src/scenes/chronicle_ui.js`、`src/scenes/main.js`）：新增 `TSG.Renderer.drawHubrisCycleDiagram()`，可视化展示 `沉稳 (0–59)` → `轻敌 (60–89)` → `骄兵 (90–100)` → `哀兵必胜` 四节点、触发条件与精确 Buff/Debuff；可从大地图队伍面板（`[C]`/按钮）、右下角状态徽章与史册 `［本纪］` 打开。

### 验证与回归 (Verified)
- **全量测试**：**`24/24 PASS, 0 FAIL`**（新增 `tests/verify_021_1226_debug_part3.js` 14/14；同步更新 `verify_007` / `verify_008` / `verify_017` / `verify_019` 对 Item 20 & 25 的预期断言）。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (PASS=18 WARN=0 ALERT=0)`、`strategist 65.37% (PASS=15 WARN=3 ALERT=0)`、`epic 40.74% (PASS=9 WARN=9 ALERT=0)`、`[COORD CHECK] PASS (0 errors)`。
- **过场 / 文本 / 红线**：`audit_cutscenes.js` **`30 事件 / 604 拍，broken=0 / misaligned=0`**；`scan_text_audit.js` **`15 文件，P0=0 / P1=6`**；奇幻词扫描 **`0`**；`FORBIDDEN_API: 0`；无 `package.json`/`node_modules/`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `lastTownId`、`teamLv`、`teamExp`、`teamNextExp`）。
- 旧存档兼容策略：`TSG.Save.normalize()` 自动归一化 `lastTownId`（校验属主否则回退 `taoyuan`）与队伍等级/经验并调用 `TSG.syncPartyToTeamLevel()`；`grantTeamExp()` 兼容读取旧 `party[0].exp`。

---

## [v1.0.19] - 2026-12-26

> 执行 `1226-Debug 续补`（全部 7 项：编号 13、14、15、16、17、18、19），直接落地于 `master` 主分支。

### 新增与修复 (Added & Fixed)
- **13. 将录恢复完整 244 人库与解锁门控**（`src/data/roster_ext.js`、`src/engine/save.js`、`src/scenes/chronicle_ui.js`、`src/engine/battle.js`、`src/scenes/town_walk.js`、`src/scenes/town.js`、`src/scenes/main.js`）：`TSG.Roster.getCounts()` 切换至完整 `TSG.RosterCatalog`（**244 人**）；新增 `state.rosterStatus`（与旧 `rosterSeen` 双向同步兼容），区分 **已登场 / 已交战 / 已招募** 三态并自动打标；`ChronicleUI` 移除未见剪影与 L2–L4 默认全暴露逻辑，未出场武将绝不在将录中暴露。
- **14. 主地图与城内小人重构**（`src/engine/sprites.js`、`src/engine/actor_anim.js`、`src/engine/renderer.js`、`src/scenes/world.js`、`src/scenes/town_walk.js`）：统一 `OVERWORLD_SPEC`（`36×36` 绘制，脚底居中对齐 `32×32` 瓦片锚点 `(16, 30)`）；名将接入仓库既有 `assets/battle/*_2f.png` 高精像素图（含左右翻转与北行背披标识），无 `_2f` 角色与城内居民升级为全新 **24×24 四方向像素小人**（`OVERWORLD_HD_24`），替代旧 16×16 占位；大地图行军队列按 `y` 深度排序，城内 NPC 交互自动转向面向玩家并对齐 `36×42` 点击热区。
- **15. 客栈休息防重复扣费**（`src/config.js`、`src/scenes/town_walk.js`、`src/scenes/town.js`）：新增 `TSG.needsInnRest()`；在扣款前统一校验全队/后备 HP、负伤、SP 与地宫诅咒状态，全满时直接拦截扣款并提示「您已经不需要休息了。」。
- **16. 残兵战斗逻辑修正**（`src/engine/battle.js`）：新增 `getSoldierStrengthFactor()` 与 `checkResidualRout()`，消除旧版 `0.55` 高底线与固定保底伤害；残兵按比例与绝对兵力折损，极低兵力（`<=20` 兵）施加硬伤害上限（5 兵普攻上限 ≤7、会心 ≤10），极低兵力普通敌兵可触发军心溃散。
- **17. 阵法人数门槛（满 5 人成阵）**（`src/config.js`、`src/engine/battle.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/engine/save.js`）：新增 `TSG.FORMATION_MIN_PARTY = 5`、`TSG.canUseFormation()`、`TSG.getEffectiveFormation()`；不足 5 人时强制中和为 `san`（散开阵）并禁止切换阵法，提示需集齐 5 人；编队调离降至 `<5` 人及旧档加载时自动恢复散开阵。
- **18. 早期血量/兵力曲线回收**（`src/data/generals.js`、`src/config.js`、`src/engine/battle.js`）：下调前期敌兵模板基数（`shanzei 150/42`、`huangjin 140/40`、`chengyuanzhi 340/68`、`dengmao 300/62`），拆出 `DIFFICULTY_BANDS[0]`（Ch0 独立倍率）并收束 Lv.1–5 野外缩放，实测 `wildLv2=192`、`qingfeng=802`、`guangzong=1702`（普通难度）。
- **19. 武器锁定规则**（`src/data/generals.js`、`src/engine/renderer.js`、`src/scenes/town.js`、`src/scenes/world.js`）：新增 `TSG.getNativeWeaponType()`、`TSG.getAllowedWeaponTypes()`、`TSG.canUnitEquipItem()`，按武将/兵种锁定武器类型（如关羽仅限装备 `[刀]` 类），防具/头盔/盾牌/坐骑/兵书一律不设限；对齐全库 `TSG.GENERALS` 默认初始武器；装备面板将不可用武器置灰标注 `[不可用]` 并显示具体原因。

### 验证与回归 (Verified)
- **全量测试**：**`23/23 PASS, 0 FAIL`**（新增 `tests/verify_020_1226_debug_part2.js`；同步更新 `verify_013` / `verify_014` 对 Item 13 的预期断言）。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (PASS=18 WARN=0 ALERT=0)`、`strategist 70.93% (PASS=16 WARN=2 ALERT=0)`、`epic 45.56% (PASS=10 WARN=8 ALERT=0)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS`。
- **过场 / 文本 / 红线**：`audit_cutscenes.js` **`30 事件 / 604 拍，broken=0 / misaligned=0`**；`scan_text_audit.js` **`15 文件，P0=0 / P1=5`**；`FORBIDDEN_API: 0`；无 `package.json`/`node_modules/`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增可选字段 `rosterStatus`，与旧 `rosterSeen` 双向同步）。
- 旧存档兼容策略：`TSG.Save.normalize()` 自动归一化 `rosterStatus` 并同步 `party/reserves` 为 `recruited`，且在 `party.length < 5` 时自动将阵型重置为 `'san'`。

---

## [v1.0.18] - 2026-12-26

> 执行 `1226-Debug 紧急修复`（全部 10 项：编号 1、2、3、4、5、6、7、8、9、12），直接落地于 `master` 主分支。

### 新增与修复 (Added & Fixed)
- **1. 移除冗余功能入口**（`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/main.js`）：彻底移除大地图与城池的「军略技能树」「天下大势图」入口与面板，暂时隐藏城池「内政」入口；大地图 `[X]` 菜单收敛为 7 项，城池主菜单收敛为 8 项，同步移除 `[Tab]图` 提示。
- **2. 战功成就迁入【史册】**（`src/scenes/chronicle_ui.js`）：在右上角【史册】竹简面板新增第 5 页签 `［战功］`（双列滚动/滚轮浏览，维持只读无属性加成）。
- **3. 驿站传送锁定**（`src/config.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`、`src/scenes/main.js`）：新增 `TSG.getFastTravelUnlockStatus()` / `TSG.isFastTravelUnlocked()`，默认前期锁定（菜单置灰「未通驿」、点击提示未通驿），预留按章节 flag `fast_travel_unlocked` 解锁。
- **4. 战斗节奏优化（1x 干脆利落）**（`src/engine/battle.js`）：将 `PACING` 调整为 `meleeDuration=0.36s`、`skillDuration=0.44s`、`autoMsgHold=0.42s`、`floatLife=0.85s`、`floatRiseSpeed=30`、`hitFlashDur=0.09s`、`recoilDur=0.16s`，保留按键快进与 `2x` 倍速。
- **5. 桃园结义流程修复与过场恢复**（`src/engine/story_flow.js`、`src/scenes/main.js`、`src/scenes/town_walk.js`）：对 `A1_E02_REC_GUAN_ZHANG` 强制校验张飞与关羽均已招募（杜绝单人刘备提前触发），并在第二位兄弟入队时调用 `playPeachGardenOathCutscene()` 恢复桃林落英 + 三兄弟并列立绘过场演出。
- **6. 文字清晰度根治**（`style.css`、`src/scenes/main.js`、`src/engine/renderer.js`）：画布 CSS 改用 `image-rendering: auto`（像素精灵继续逐次关闭 smoothing），`applyCanvasScaling` 将后备分辨率提升至精确匹配屏幕物理像素且不低于 `1920×1280`；常规 UI 字号（`<=20px`）用锐利 1px 暗影取代粗 `strokeText`。
- **7. 城池「谈」字 NPC 交互修复**（`src/scenes/town_walk.js`、`src/scenes/main.js`）：抽出 `interactWithNpc()`，支持正前方与四周正交相邻自动转向交互、保证 `banter` 对话兜底非空，并注册 `UIHitbox` 点击热区。
- **8. 接入 GPT 8 首音乐**（`assets/audio/bgm_*.mp3`、`src/engine/audio.js`）：全部 8 首母带化 MP3（各 `480,812` bytes）正式落盘至 `assets/audio/`，加固 `setBGMVolume()`（先清淡入定时器）与 `_applyGainTargets()` 对活跃 HD `Audio` 元素的即时音量/静音同步。
- **9. 敌方小人接入准备**（`src/engine/assets.js`、`src/engine/sprites.js`）：新增 `ENEMY_TROOP_SPRITE_SLOTS` 与 `TSG.Sprites.getEnemySpriteSpec()`，统一对齐 `48×48` 帧（`96×48` 双帧表 → `60px` 渲染尺寸、`anchorY=0.58`、`footOffsetY=25`），支持 `enemy_<troopType>_2f.png` 通配回退及紧凑占位比例。
- **12. 山洞机制裁剪**（`src/scenes/dungeon.js`）：移除全部 Roguelike（`buildRogueRun`、秘策碑 `R`、奇遇 `M`、`perkPick`、`floorChoice`、多层递进与重刷补给箱），保留固定单层布局、火把战争迷雾（`exploredDungeon`）与宝箱拾取持久化（`openedDungeonChests`）。

### 验证与回归 (Verified)
- **全量测试**：**`23/23 PASS, 0 FAIL`**（新增 `tests/verify_019_1226_debug.js`；同步更新 `verify_007`/`008`/`010_desktop_and_portraits`/`013`/`018` 断言）。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：与 `v1.0.17` 完全一致零回归（`normal 100.00% (18/0/0)`、`strategist 78.33% (ALERT=0)`、`epic 63.89% (0 TOO_HARD / 0 TIMEOUT_RISK)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS`）。
- **过场 / 文本 / 红线**：`audit_cutscenes.js` **`30 事件 / 604 拍，broken=0 / misaligned=0`**；`scan_text_audit.js` **`15 文件，P0=0 / P1=5`**；`8/8` MP3 在盘；无 `package.json`/`node_modules/`；变更 `src/` 零 `fetch(` / `getImageData(`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（完全兼容 `v1.0.17` 存档；预留 `fastTravelUnlocked` / `storyState.flags.fast_travel_unlocked`）。

---
## [v1.0.17] - 2026-12-26

> **主分支锁定版发布**：按用户确认解除冻结，将 `v1.0.16-rc2`（`77692a9` / `a7a2f61`，**141 项正式视觉资产**）与 `v1.0.17-task018`（`23f92e8` / `767adc1`，**Task 18 全部 15 项 Debug 与精简改动**）正式合入主分支 `master` 并打标 `v1.0.17`；此前 `master` 上未提交试作文件已无损备份至 `git stash`。

### 合并内容 (Merged)
- **视觉资产全量上线（`v1.0.16-rc2`）**：立绘 `85/85`、原型底图 `8/8`、战斗 2 帧精灵 `36/36`、战役/结局背景 `12/12`（合计 **`141`** 项正式视觉资产，`TSG_ASSET_VERSION = '1.0.16'`；8 首 Lyria MP3 仍由 14 曲 Web Audio 合成器静默回退）。
- **Task 18 全量修复（`v1.0.17-task018`）**：18.1–18.12 全部合入（立绘回退硬化、敌军 2f 接线、桃园结义过场修复与 30 事件零错乱审计、城池对齐与漂移云、四系武器特效、去前/中/后排与军师/辅政护卫减伤 `×0.80`、大将标识与专属「仁德」飘字、零回合「敌情」查看、局部任务小地图与克制色板、8 条正史定论·裴注、7 条低频酒馆彩蛋）。

### 验收结果 (Verified)
- **全量自动化测试**：**`22/22 PASS, 0 FAIL`**（`verify_006` 实测正式视觉资产 **`141/141 HTTP 200`**，`verify_018` 实测 18.1–18.12 全通）。
- **过场与文本审计**：`audit_cutscenes.js` **`30 事件 / 604 拍，brokenCount = 0 / misalignedCount = 0`**；`scan_text_audit.js` **`15 文件，P0 = 0 / P1 = 5`**。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18/0/0)`、`strategist 78.33% (10/8/0 ALERT=0)`、`epic 63.89% (10/3/5 TOO_EASY / 0 TOO_HARD / 0 TIMEOUT_RISK)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`。
- **资产与零依赖红线**：立绘 `85`、原型底图 `8`、战斗 2f `36`、背景 `12`（合计 `141`）；`audio_mp3 = 0`（14 曲 Web Audio 合成器回退）；根目录无 `package.json`/`node_modules/`。

---

## [v1.0.17-task018] - 2026-12-25

> 执行 `SYNC_HUB [TASK-18] 实机 Debug 15 项清单与视听/文案/战斗精简专项`（隔离分支 `feat/agy-task18-debug`，基线 `cada200` / `v1.0.16-rc1`，严格预览制，未触碰正式 `assets/`）。

### 新增与完善 (Added & Changed)
- **18.1–18.2 立绘回退与敌军 2 帧精灵接线**（`src/engine/portrait_variants.js`、`src/engine/renderer.js`、`src/engine/assets.js`、`src/engine/sprites.js`）：新增 `resolveArchetypeForUnit(unit)`，黄巾等敌将无正式 JPG 时统一经由 `PortraitVariants` 渲染（`chengyuanzhi` → `arch_general_heavy`），移除 `drawPortrait` 的 `roleTier !== "L1"` 限制并在 `drawCutInBanner`/`drawDualDialog` 补齐回退；新增只读 `getPortraitAndBattleMappingAudit()`；升级非 2f 战斗精灵兜底造型（阵营肩甲/金边/统帅羽冠）。
- **18.3 桃园结义过场对齐与全 30 事件审计**（`src/scenes/town_walk.js`、`src/scenes/main.js`、`tools/audit_cutscenes.js`）：`resolveNpcPortrait` 对旁白/系统/调查/发现私藏返回 `null`，`renderBanterOverlay` 单框绘制并经 `resolveArchetypeForUnit` 确定性解析 15 名平民/武将头像；新增 `tools/audit_cutscenes.js` 全量审计 **30 事件 / 604 拍，`brokenCount = 0 / misalignedCount = 0`**（报告见 `tests/reports/cutscene_audit_latest.json`）。
- **18.4 城池网格对齐与漂移像素云**（`src/scenes/town_walk.js`、`src/scenes/world.js`）：移除废弃 `"3": "铁"` 铁匠铺牌匾，按双排屋顶/檐墙对齐并限定 `"5"` 旗帜及 4 种地标绘制于 32×32 单元格内，迁开遮挡门口的地标坐标；大地图黑块云影替换为低饱和漂移像素轻云。
- **18.5 音频审计（只读实测）**：实测 `assets/audio/` 仅含 `.keep`，**`0/8` 真实 Lyria MP3 在盘**，全部 8 个通道静默回退至 **`14` 首 Web Audio 合成音轨**（`-14 LUFS` / `0.45s` crossfade / `128 kbps` / `30s` loop 规格）。
- **18.6 四系武器特效（仅我方触发）**（`src/config.js`、`src/data/generals.js`、`src/engine/battle.js`、`src/engine/renderer.js`）：剑先手（`spdBonus: 8`、`initBonus: 12`、`evadeBonus: 0.05`）、弓连射（`doubleChance: 0.22`、`doubleMult: 0.45`）、枪会心（`critBonus: 0.12`、`defIgnore: 0.08`）、刀防反（`counterChance: 0.18`、`counterDefBonus: 0.12`、`counterMult: 0.45`、`killMorale: 4`）；`critBonus`/`doubleChance`/`counterChance`/`defIgnore` 在 `battle.js` 限定仅我方生效；换装界面新增 `特性[剑/弓/枪/刀/扇]` 显示。
- **18.7–18.9 去前/中/后排、大将显示与「敌情」检查**（`src/config.js`、`src/engine/battle.js`、`src/engine/actor_anim.js`、`src/scenes/town.js`、`src/scenes/world.js`）：中性化 `TSG.ROW_SLOTS` 并移除战斗/大地图/编成所 `[前]/[中]/[后]` 标签与阵位阶梯；新增与阵位序号无关的军师/辅政护卫减伤（有存活非军师/辅政队友时受物伤 `×0.80`）并将攻城地宫敌军系数微调至 `1.20`；统一 `我军大将`/`敌军大将` 与 `[大将]` 前缀、底座漆金细环及仅大将触发「仁德」飘字；战斗菜单索引 `6` 新增零回合消耗「敌情」查看面板。
- **18.10–18.12 局部小地图、正史定论·裴注与低频酒馆彩蛋**（`src/engine/renderer.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/data/roster_catalog_200.js`、`src/scenes/chronicle_ui.js`、`src/data/story_assets.js`、`src/scenes/town_walk.js`）：新增 `24×14` 局部「当前战区」小地图（保持全国 `showMinimap = false`）并收敛信息面板霓虹色至 `TSG.UI_PALETTE`；收录 **8 条** 《三国志》/《华阳国志》/裴注引文并支持编年史名册 `[正史定论·裴注]` 切换；新增 **7 条** 低频酒馆《新三国》风味彩蛋（`visits % 3 === 2` 且每存档 `seenFlavorEggs` 仅一次，零渗入正剧事件 JSON）。

### 验证与回归 (Verified)
- **自动化测试**：全套 **`22/22 PASS, 0 FAIL`**（新增 `tests/verify_018_debug_and_polish.js`；同步更新 `tests/verify_013_polish_pass.js` 的 `我军大将/敌军大将` 断言）。
- **过场与文本审计**：`audit_cutscenes.js` **`30 事件 / 604 拍，broken=0 / misaligned=0`**；`scan_text_audit.js` **`15 文件，P0 = 0 / P1 = 5`**。
- **平衡模拟（`sim_balance.js --runs=30 --seed=42`，1620 场）**：`normal 100.00% (18/0/0)`、`strategist 78.33% (10/8/0 ALERT=0)`、`epic 63.89% (10/3/5 TOO_EASY / 0 TOO_HARD / 0 TIMEOUT_RISK)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS (0 errors)`。相对 `v1.0.16-rc1`（`strategist 70.93%` / `epic 54.26%`）分别上浮 `+7.40%` / `+9.63%`，系 18.6 我方武器特效与 18.7 军师/辅政护卫减伤（`×0.80`）的预期结果。
- **资产与零依赖红线**：`git diff --name-only cada200 -- assets/` 为空；无 `package.json`/`node_modules/`；变更 `src/` 零 `fetch(` / `getImageData(`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：仅按需写入可选映射 `seenFlavorEggs: {}`（100% 向前兼容旧存档，缺省视为空对象）。
- 正式 `assets/` 改动：无（严格预览制，未执行 `--apply`）。

---

## [v1.0.16-rc2] - 2026-12-25

> 经用户明确确认执行 `promote_preview_assets.js --apply --version=1.0.16`（隔离分支 `feat/agy-task17-rc1`，基线 `adc340b`），将全部 109 项通过质检的预览视觉资产正式入库 `assets/`。

### 变更与入库 (Changed & Applied)
- **正式视觉资产全量上线（`141` 项，`overwritesLive: 0`）**：将 `preview/output/` 中全部 `109` 项新视觉资产复制入 `assets/`（`66` 立绘 + `8` 原型底图 + `30` 战斗 2 帧精灵 + `5` 标志性战役/结局背景），`validationErrorCount: 0`，`overwritesLive: 0`；正式 `assets/` 现合计 **`141` 项**（立绘 **`85/85`**、原型底图 **`8/8`**、战斗精灵 **`36/36`**、背景 **`12/12`**）。8 首 Lyria MP3 原声仍待外部投放（运行时由 14 曲 Web Audio 合成器静默回退）。
- **注册表与版本刷新**（`src/engine/assets.js`、`tools/promote_preview_assets.js`、`index.html`、`src/config.js`、`docs/ASSET_PRODUCTION_MATRIX.csv`）：新增 `LIVE_ARCHETYPE_FILES` 并接入 `MANIFEST.archetypes`；修复 `buildFullCatalog()` 对已入库原型底图与背景的状态判定；`PORTRAIT_IDS` 动态涵盖全部 85 张立绘；`getAssetPairingAudit()` 纳入 `RosterCatalog` 与 `TASK14_PORTRAIT_IDS`；统一刷新 `window.TSG_ASSET_VERSION = '1.0.16'`。
- **审计报告与回归校验**：保留 `tests/reports/promote_preview_dryrun.json` 作为入库前依据，新增 `tests/reports/promote_preview_applied.json`；同步更新既有测试中入库前硬编码计数/版本号断言，全套 **`21/21 PASS`**（`verify_006` 实测 `141/141 HTTP 200`）；`scan_text_audit.js` 维持 15 文件 `P0 = 0 / P1 = 5`；`sim_balance.js`（种子 42，1620 场）零数值回归（`normal 100.00%`、`strategist 70.93%`、`epic 54.26%`、`timeout=0`、`[COORD CHECK] PASS`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（存档 100% 兼容 `v1.0.16-rc1`）。

---
## [v1.0.16-rc1] - 2026-12-25

> 执行 `SYNC_HUB [TASK-17] 合并收口出新测试版（v1.0.16-rc1）、广宗雷劫修复、战斗/探索 UX 与 GPT 独立复核分工`（隔离分支 `feat/agy-task17-rc1`，基线 `698e8aa`）。

### 新增与修复 (Added & Fixed)
- **17.1 早期可验证支线收口合并**（`src/scenes/reed_lake.js`、`src/scenes/workshop.js`、`src/data/portraits.js`、`src/engine/save.js`、`src/scenes/town_walk.js`、`src/scenes/world.js`、`src/scenes/main.js`、`src/engine/battle.js`、`index.html`）：合入桃园旧渡与三处机关房支线（数组注册幂等化），补入 `huangyueying`/`tianchou` 24×24 像素头像，`Save.normalize()` 兼容初始化 `reedLake`/`workshops`/`townVisitCounts`（保留 `triggeredRivalDialogues`），补齐 `lakeBook`/`workshop` 技能与阵型门控、`tianchou` 水计 -2 SP、`huangyueying` 机弩计破甲 +1 回合。
- **17.2 广宗雷劫防御修复**（`src/engine/battle.js`）：单独移植 `thunderDue()`、清除 `defending` 前的 `guarded` 快照与状态栏 `⚡ 雷云将聚！本回合防御可减雷伤` 预警，保持剩 1 回合护盾先到期、剩 2 回合仍减伤顺序。实测无防 `425` / 全防 `232`、单人防御（关羽）`134/79/147`、混乱跳过不减伤、1T 护盾 `425` / 2T 护盾 `232`、连续双雷与张角退场无雷伤全部准确。
- **17.3 三将战斗/阵型预览与 15 文件扩扫称谓收口**（`src/engine/battle.js`、`src/config.js`、`src/scenes/world.js`、`src/data/generals.js`、`src/data/maps.js`、`src/data/dungeons.js`、`tools/scan_text_audit.js`）：统一周瑜单体/群体反灼 `firemaster` 豁免；虎牢关吕布半血转锋矢增加锁定目标预告与 `[锁定:武将名]` 提示（确定性 `aliveAllies()[0]`）；五丈原司马懿半血同阵改为 `敌军重整`；新增 `TSG.formatFormationPreview()` 区分 `物防` 与 `计耗` 并注明不减雷劫/计伤。清理 GPT 扩扫 8 行命中（保留 `huangjin`/`shanzei`/`dc_qf_2` 原 ID）及 3 处系统词，扫描范围扩至全 **15 文件**，**`P0 = 0`**、`P1 = 5`。
- **17.4 探索提示、装备双维预览、山果选将与 184 群像全覆盖**（`src/data/dungeons.js`、`src/scenes/dungeon.js`、`src/scenes/reed_lake.js`、`src/engine/renderer.js`、`src/data/town_roster_npcs.js`、`src/data/battle_rival_dialogues.js`）：剑阁古栈道分路前与铁闸门补充方向提示；桃园旧渡石印错印改为原地重置重试；新增 `TSG.previewEquipStats()` 在换装界面并列预览 `普攻/计策/SP上限`；山果支持上下选择受益武将并预览速度增量；`getActiveTownNPCs()` 改为未见者优先 + `townVisitCounts` 轮换，达成 **`184/184` 全覆盖**；补齐 `getBattleRivalDialogueAudit()` 区分 6 组现役与 3 组预留（`pangtong`/`lusu`/`yanghu`）。
- **验证与回归**（`tests/verify_017_rc1.js`）：全套 **`21/21 PASS`**；`promote_preview_assets.js --dry-run` 维持 `109/109` 零错误、`overwritesLive: 0`；`sim_balance.js`（种子 42，1620 场）：`normal 100.00% (18/18 PASS)`、`strategist 70.93% (0 ALERT)`、`epic 54.26% (0 TOO_HARD，hulao 40.00%→56.67% 因吕布半血锁定改为确定性前排预告)`、`timeout=0`、`BOSS_PHASE_SKIP=0`、`[COORD CHECK] PASS`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是，新增可选对象 `reedLake: {}`、`workshops: {}`、`townVisitCounts: {}`（旧存档由 `TSG.Save.normalize()` 自动迁移，100% 向前兼容）。
- 正式 `assets/` 改动：无（严格预览制，未执行 `--apply`）。

---

## [v1.0.15-task016] - 2026-12-25

> 执行 `SYNC_HUB [TASK-16] 内容与素材丰满度专项（244 人入戏、羁绊对白、P1 叙事补强与 109 项资产实机接线）`（隔离分支 `feat/agy-task16-content-enrichment`，基线 `561062d`）。

### 新增与完善 (Added & Changed)
- **16.1 109 项预览资产全量像素质检与 Contact Sheet**（`tools/qa_preview_assets.js`、`tests/reports/preview_asset_qa.json`、`preview/contact_sheet.html`、`preview/contact_sheet_data.js`）：批量校验 `preview/output/` 全部 109 项（66 名人立绘 / 8 原型底图 / 30 2帧精灵 / 5 背景）分辨率、sRGB 色域、体积、品红残留（max=0）、双帧重心对齐（bottomDiff max=0）与暗炭底一致性（borderLuma 20.64–72.56），**`109/109 PASS`（`review=0 / error=0`）**。
- **16.2 244 人正史名册全量入戏挂载**（`src/data/town_roster_npcs.js`、`src/scenes/town_walk.js`、`index.html`）：将 `TSG.RosterCatalog` 全部 **184 名 L2–L4**（`L2: 76 / L3: 64 / L4: 44`）映射至 24 座城池（每人一句 ≤25 字时代短句，反映赋税/粮役/战损/风物），在 6 套城池布局预置安全非阻塞 `rosterSlots` 并支持对话、`markSeen` 与 `TSG.PortraitVariants` 微调头像渲染。
- **16.3 阵前旧识 / 宿敌 `on_battle_open` 羁绊对白池**（`src/data/battle_rival_dialogues.js`、`src/engine/battle.js`、`src/engine/save.js`、`index.html`）：新增 9 组（覆盖全部 7 对：张辽↔关羽、赵云↔姜维、魏延↔黄忠、庞统↔周瑜/鲁肃、司马懿↔诸葛亮/姜维、邓艾↔姜维、陆抗↔羊祜），严格 ≤2 句/场、存活单位双向门控、每存档仅触发一次，且不抢占主线 `on_battle_open`。
- **16.4 18 条 P1 文案收口与底层/平民视角补强**（`src/data/story.js`、`src/data/story_assets.js`、`data/story/act1..4_events.json`、`src/data/act1..4_events.js`、`tools/scan_text_audit.js`）：清理 16 条 P1（仅保留 2 条正史原话引述），扫描范围扩至全 **9** 文件，**`P0 = 0`，`P1: 18 → 2`**；四幕补入黄巾农妇、幽州流民、荆州迁民、巴蜀农户、峡口老卒、南中寨民、运粮民夫、陇右被迁民、成都老农与关中老农直接发言，并收口 `A4_E05A` 出处（《三国志·姜维传》/裴注）与 `A4_E05B` 战后粮源（渭南屯田/郑白旧渠/汉中转运）。
- **16.5 36 将 `*_2f.png` 与 12 张战役背景全场景接线**（`src/engine/assets.js`、`src/engine/battle.js`、`src/engine/renderer.js`、`src/scenes/main.js`）：新增 `LANDMARK_BG_ROUTES`、`TERRAIN_BG_ROUTES`、`resolveBattleSceneRoute()` 与 `drawLandmarkParticles()`，5 大标志性战役/结局背景（`battle_hulao`/`battle_chibi`/`battle_wuzhang`/`battle_jianye`/`ending_shuhan`）及 36 将 `*_2f.png` 均已完成接线（模拟就绪 100% 生效，缺图零 404 静默回退）。
- **验证与回归**（`tests/verify_016_content_enrichment.js`、`tests/verify_009`、`verify_011`、`verify_012`、`verify_014`）：全套 **`20/20 PASS`**；`sim_balance.js`（种子 42，1620 场）与 Task 13–15 基线逐项一致零回归。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是，新增可选对象 `triggeredRivalDialogues: {}`（旧存档由 `TSG.Save.normalize()` 自动补齐为空对象，100% 向前兼容）。
- 正式 `assets/` 改动：无（严格预览制，未执行 `--apply`）。

---

## [v1.0.14-task015] - 2026-12-25

> 执行 `SYNC_HUB [TASK-15] 8 首 Lyria BGM 接入、Task 14 底图/名人立绘批产与 12 项缺口收尾`（隔离分支 `feat/agy-task15-assets-and-audio`，基线 `fb8cd2c`）。

### 新增与完善 (Added & Changed)
- **15.1 8 通道 Lyria MP3 双音源加固与验收墙升级**（`src/engine/audio.js`、`preview/asset_review.html`）：新增 `AUDIO_CHANNEL_SPECS`（`-14 LUFS` / `128kbps` / `30s` 循环 / `0.45s` Crossfade / 末尾 3 秒切点测试），`getAudioAudit()` 输出完整 8 通道与 `fallbackSynthTracks: 14`；修复 `epitaph`（→ `chronicle`）与 `ending_if`（→ `epilogue`）在 `hd` 模式缺 MP3 时未走 `_resolveSynthTrack()` 回退的问题，新增 `resetHdStatus()`；`preview/asset_review.html` 新增 `原型底图 (8)` 页签（联动 `TSG.PortraitVariants` 实时展示蜀/魏/吴微调预览）、第 5 张概览卡与响度规范栏。
- **15.2 8 张通用原型底图批产与洗图**（`preview/output/portraits/archetypes/arch_*.jpg`）：补齐全部 8 张中性暗炭底 `169×169` sRGB JPG 原型底图（`arch_general_heavy`、`arch_general_light`、`arch_general_old`、`arch_strategist`、`arch_civil_official`、`arch_scribe`、`arch_frontier`、`arch_commoner`），零金边残留。
- **15.3 20 名 Task 14 正史名人立绘齐备**（`preview/output/portraits/*.jpg`）：新增 `sheet_portraits_4` 无框 `4×4` 切片模式与单图洗图管线（`tools/slice_asset_sheets.js`），补齐 18 张新增名人立绘（`xunyou`、`zhongyao`、`cuiyan`、`manchong`、`duji`、`chengyu`、`mazhong`、`zhangyi_ni`、`luoxian`、`qiaozhou`、`lvkai`、`zhangzhao`、`guyong`、`buzhi`、`heqi`、`zhuhuan`、`zhanglu`、`kebineng`），连同既有 `tianyu`、`chengong` 全部 20 项 `169×169` sRGB JPG 就绪。
- **15.4 原 12 项配额缺口清零与全量干跑校验**（`preview/output/battle/*_2f.png`、`preview/output/bg/*.jpg`、`tools/promote_preview_assets.js`、`tests/reports/promote_preview_dryrun.json`）：补齐晋 5 将（`simayi, simazhao, simayan, dengai, zhonghui`）+ 吴 5 将（`sunce, taishici, ganning, lumeng, luxun`）共 10 张 `96×48` RGBA PNG（纯品红 `#FF00FF` 净底去边）及 `battle_hulao`、`ending_shuhan` 2 张 `1440×960` 3:2 JPG；`promote_preview_assets.js --dry-run` 验证 **`109/109` 预览资产零错误、`overwritesLive: 0`、`quotaPendingCount: 0`、`task15PendingCount: 0`**（正式 `assets/` 零改动）。
- **验证与回归**（`tests/verify_012_multiplatform_and_p0.js`、`tests/verify_015_audio_and_preview_assets.js`）：全套 **`19/19 PASS`**；`sim_balance.js`（种子 42，1620 场）与 Task 13/14 基线逐项一致零回归。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（严格预览制，未执行 `--apply`，正式 `assets/` 未修改）。

---

## [v1.0.13-task014] - 2026-12-25

> 执行 `SYNC_HUB [TASK-14] 220+ 正史名册扩充、名人立绘目录登记与非名人原型微调渲染器`（隔离分支 `feat/agy-task14-roster220`，基线 `836dc80`）。

### 新增与完善 (Added & Changed)
- **14.1 220+ 正史名册独立数据层**（`src/data/roster_catalog_200.js`、`index.html`）：新增零依赖 IIFE 模块 `window.TSG.RosterCatalog`，在保留既有 60 名 L1 核心将顺序与映射零改动的基础上，扩充至 **244 名** 正史记载人物（`L1: 60 / L2: 76 / L3: 64 / L4: 44`；典出 `SGZ: 196 / PEIZHU: 24 / HYGZ: 24`），统一 11 项 Schema（`id/name/courtesy/faction/roleTier/histSource/chapterSpan/origin/bioShort/archetype/variantSeed`），100% 唯一 ID 与姓名，严格独立于 `src/data/generals.js` 战斗数值表。
- **14.2 20 名正史名人立绘登记与 8 原型底图矩阵刷新**（`src/engine/assets.js`、`src/data/roster_ext.js`、`tools/export_asset_matrix.js`、`docs/ASSET_PRODUCTION_MATRIX.csv`、`preview/asset_review_data.js`）：预登记全部 20 位高权重正史名人（18 项新增 `planned`、`tianyu` 保持 `pending_p1`、`chen_gong` 别名指向既有 `chengong`）与 8 张通用原型底图键位 `assets/portraits/archetypes/arch_*.jpg`（`CATALOG.portraits` 67→85，`CATALOG.archetypes` 8），未落盘项零 404 静默降级；缺口表刷新至 113 行数据。
- **14.3 非名人原型微调合成渲染器**（`src/engine/portrait_variants.js`、`src/engine/renderer.js`、`index.html`）：实现 `TSG.PortraitVariants` 确定性离屏 Canvas 合成器，仅使用 `drawImage()`、`fillRect()` 与 `globalCompositeOperation`（零像素缓冲读取、零 `fetch()`，100% `file://` 安全），支持 8 类原型底图与程序化像素剪影兜底，按 `faction` 与 `variantSeed` 叠加阵营色带、冠饰、须发与背景暗纹并缓存复用。
- **14.4 图鉴分级筛选、城内 NPC 接线与 7 文件文案审计**（`src/scenes/chronicle_ui.js`、`src/scenes/town_walk.js`、`tools/scan_text_audit.js`、`tests/verify_014_roster220_and_variants.js`）：`［将录］` 页签新增层级（`全部/L1核心/L2敌将/L3文吏/L4群像`）与势力（`全/蜀/魏/吴/晋/群`）双维筛选及可点击热区；`town_walk.js` 为非名将城内 NPC 接入原型微调立绘解析并在招募/入城时同步 `markSeen`；`tools/scan_text_audit.js` 扩展覆盖 `src/data/roster_catalog_200.js`（全 7 文件 **`P0 = 0`**、`P1 = 18`）；新增 `verify_014_roster220_and_variants.js`（全套 **`18/18 PASS`**）；`sim_balance.js`（种子 42，1620 场）与 Task 13 基线逐项一致零回归。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（严守旧档兼容与战斗数值隔离）。

---

## [v1.0.12-task013] - 2026-12-25

> 执行 `SYNC_HUB [TASK-13] 质感打磨与 FC 原版还原专项（Polish Pass）`（隔离分支 `feat/agy-task13-polish`，基线 `c225153`）。

### 新增与完善 (Added & Changed)
- **13.1 武将收集图鉴更新**（`src/data/roster_ext.js`、`src/scenes/chronicle_ui.js`）：补入 `huangyueying`、`tianchou` 与 `TSG.Roster.getCatalogSyncAudit()`，对齐 `60/60` 非杂兵图鉴与 `TSG.Assets.CATALOG.portraits`（67 项零遗漏）；未收集武将绘制简洁 FC 剪影占位框。
- **13.2 数据统计/成就剥离数值 Buff**（`src/config.js`、`src/data/generals.js`、`src/engine/battle.js`、`src/scenes/world.js`、`src/engine/save.js`）：20 项 `TSG.ACHIEVEMENTS` 全部改为只读荣誉记录（`bonus: null`、`rewardText: '荣誉战功'`），`TSG.getAchievementBonuses()` 恒返全 0；移除 `recalcGeneral` / `getMaxSP` / `Battle` / `WorldScene` 全部成就数值消费；`TSG.Save.normalize()` 自动清洗 `source='achievement'/'stats'` 残留词条并兼容旧档。
- **13.2 平衡补偿校准**（`src/config.js`）：因剥离成就加成后 `strategist`/`epic` 跌至 `22.04%`/`9.26%`，重新校准 `TSG.DIFFICULTY_BANDS`（保留 `normal` 原值）及 `xinye.strategist` / `chibi.strategist` 两个单点修正；种子 42（54 组 / 1620 场）收敛为 `normal 100.00% (18/18 PASS)`、`strategist 70.93% (0 ALERT)`、`epic 53.33% (0 TOO_HARD, xuzhou PASS)`、`0` 超时、`0 BOSS_PHASE_SKIP`。
- **13.3 去掉无意义网页风边框**（`style.css`、`src/engine/renderer.js`、`src/scenes/chronicle_ui.js`、`src/scenes/town.js`、`src/scenes/main.js`）：去除 `border-radius`、投影与多重套娃内框，保留 Task 12 移动端安全区/防穿透红线；`drawBox` / `drawPortrait` 还原为单层黑底漆金 FC 边框。
- **13.4 小地图收敛/移除**（`src/scenes/world.js`、`src/scenes/dungeon.js`、`src/engine/touch.js`）：大地图默认关闭并停止渲染全局小地图（`Tab` 不再弹出全局缩略图）；移除地宫右上角缩略图。
- **13.5 战斗中显示大将头像**（`src/engine/battle.js`）：新增 `getCommanderPortraitRects()`，在非 `openDialogue` 阶段于左上/右上以锐利像素渲染双方主将头像与兵力信息，调整 5 槽纵坐标（`152 + slot * 58`）保障零遮挡。
- **13.6 血条/兵力条与士气条还原原版**（`src/engine/renderer.js`、`src/engine/battle.js`）：`drawBar` 与 `drawMoraleBar` 改为纯平涂高对比 FC 条（零渐变/高光/延迟残影条）。
- **13.7 画面精简**（`src/scenes/world.js`、`src/scenes/town_walk.js`、`src/scenes/dungeon.js`、`src/engine/battle.js`）：移除彩色 `敌情` 进度条、冗长引导语、浮动 `[弱火]/[铁甲]` 小角标与霓虹词条胶囊。
- **13.8 战斗节奏降速**（`src/engine/battle.js`）：新增集中式 `TSG.Battle.PACING`（`meleeDuration=0.96s`、`rangedDuration=0.94s`、`skillDuration=1.06s`、`defendDuration=0.68s`、`itemDuration=0.70s`、`autoMsgHold=1.05s`、`manualMsgHold=0.42s`、`floatLife=1.55s`、`hitFlashDur=0.16s`、`recoilDur=0.36s`、`skipImpactGuard=0.12s`），保留按键/点击快进。
- **13.9 Happy Ending 结尾画面**（`src/scenes/main.js`）：在尾声末尾新增只读 `renderHappyEnding()`（支持正史/IF 长安双标题且不改动互斥标志，展示最多 5 位幸存将领群像与 `THE END`）及 `?capture=happy_ending`。
- **13.10 遇敌切入动效**（`src/engine/renderer.js`、`src/scenes/main.js`）：`drawTransition('shutter')` 重构为护眼两拍暗金提示 + `12×8` 棋盘格收束转场（`0.62s`），消除刺眼白闪 `#fff8dc`。
- **13.11 升级独立结论面板**（`src/engine/battle.js`）：`handleVictory()` 生成结构化 `levelUpSummary`（精确列出 `武将名 升至 Lv.X｜兵力上限 +XXX、武力 +X、智力 +X`），渲染居中独立 FC 结论框并支持按键/点击关闭继续。
- **新增综合验收脚本**：`tests/verify_013_polish_pass.js`（全套 `17/17 PASS`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（严守旧档兼容，`unlockedAchievements` 与 `stats` 原样保留）。

---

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

## [v1.0.9-task010] - 2026-12-25

> 执行 `SYNC_HUB [TASK-10] 后期高难基建与全流程稳定性攻坚`（隔离分支 `feat/agy-task10-hardcore`，基线 `30093eb`）。

### 新增与完善 (Added & Changed)
- **10.1 全流程 E2E 自动通关机器人**（`tests/e2e_playthrough_bot.js`、`tests/reports/e2e_bot_report.json`）：
  - 模拟玩家从标题 → 桃园/涿郡兄弟招募门控 → 清风山洞 → 18 场主线攻城战 → 4 幕存读档往返 → 全 30 事件（含正史、IF 长安、彩蛋 `A4_E06B`）完整跑通，`softLocks: 0`，`10/10` 战中 `on_battle_open` 对白先绘战场并锁输入。
- **10.2 跨章节 Flag 追踪器与多结局互斥路由**（`src/engine/story_flow.js`、`tests/verify_010_if_endings_routing.js`）：
  - 补全 `changsha` 并扩展 `jiameng`/`fancheng`/`chencang`/`mianzhu` 城市别名（30/30 事件映射真实城池）；`findBattleOpenBeats` 改用按事件隔离的 `battle_open_seen_<eventId>` 防跨幕遮蔽；新增 `resolveAct4EndingRoute()`、`getCrossChapterFlagTracker()`、`applyCrossRunEndingRecord()` 并强化四结局严格互斥。
- **10.3 存档健壮性、Schema 校验与存储容错**（`src/engine/storage_adapter.js`、`src/engine/save.js`、`src/scenes/main.js`、`tests/verify_010_save_resilience.js`）：
  - 新增 `forImport()`、`canRemove()`，修复 `localStorage` 配额溢出回退内存误报成功缺陷；强化 `validateSlotPayload()` 拦截非法版本（如 `999`）、未知/重复/超编武将、空壳记录与负等级；首写前预检 `removeItem` 回滚能力；普通保存路径引入写后回读校验；无持久存储导入明确提示仅本次会话有效。
- **10.4 山洞/迷宫视野与隐藏交互重构 + 静态坐标校验**（`src/scenes/dungeon.js`、`src/scenes/town_walk.js`、`src/scenes/world.js`、`tests/verify_010_map_and_dungeon_coords.js`）：
  - 清理 6 套城内布局遗留孤立 `'D'` 门（并修正 `town`/`mountain` 第 3 行宽度至 24 列）；补充城内隐藏角 `'H'`、大地图隐藏宝箱及地宫宝箱面朝确认键触发；重构地宫 `computeTileLight()` 整数阶梯像素光照遮罩（含壁火暖晕）与整数缩略图单元格。
- **10.5 整数倍像素缩放、桌面端打包基建与 4 将立绘验收**（`style.css`、`src/scenes/main.js`、`index.html`、`src/engine/assets.js`、`desktop/`、`tools/build_desktop.{js,ps1}`、`assets/portraits/{pangtong,lumeng,guohuai,dengai}.jpg`、`tests/verify_010_desktop_and_portraits.js`）：
  - 实现 1080p/2K/4K/Steam Deck 严格整数倍像素缩放与 CSS `image-rendering: pixelated`；补齐零根依赖 Electron/NW.js 打包模板与一键暂存脚本（校验 32 项离线资产与 `steam_cloud_adapter.js` 接线）；合入并验收 4 张 `169×169` 像素立绘，升级 `window.TSG_ASSET_VERSION = '1.0.9'`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（旧版 v0/v1 存档、`mapVersion: 1`、`caveEffects`、`chronicle.nextMoraleBonus`、`camp_edict` 100% 自动迁移兼容）。

---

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

## [v1.0.7-task008] - 2026-12-24

> 执行 `SYNC_HUB TASK: 008_steam_compliance_and_packaging_prep`（Google Doc `1nyWsgZ_o9yZeKkt3YwjyB7QuJprTSGksCkz7v_qhIsc`）。

### 新增与完善 (Added & Changed)
- **P4-1 原创更名与 Steam AI 内容披露清单**（`docs/STEAM_COMPLIANCE.md`、`src/config.js`）：
  - 全仓审计用户可见界面（`index.html`、`src/scenes/main.js`）、非用户可见注释与文档中的第三方商标/IP 联想字样；
  - 新增声明式品牌配置 `TSG.BRAND`（支持 `window.TSG_BRAND_OVERRIDE` 切换原创候选名《季汉本纪：九州逆命》），并明确冻结 6 组既有存档 Key 与导出标识（`tsg_fc_save_*`、`tsg_fc_settings_v1`、`tsg_fc_cleared_v1`、`tsg_audio_prefs`、`app: 'tsg_fc'`）；
  - 完成 Steamworks **Pre-Generated vs Live-Generated AI** 披露核对表与中英文商店页披露草稿（区分 19 张立绘 + 7 张背景 + 5 张暂缓 P1 立绘、AI 辅助起草经史料校订文本 + Web Audio 程序化 13 曲/6 首暂缓 Lyria BGM、以及纯代码驱动引擎 + 核心 6 将 `*_2f.png` 精灵表）。
- **P4-2 成就桥接层 `TSG.SteamBridge`**（`src/engine/steam_bridge.js`、`src/config.js`、`src/scenes/main.js`、`index.html`）：
  - 将全部 20 项 `TSG.ACHIEVEMENTS` 1:1 映射至 `ACH_01`–`ACH_20`，提供 `unlockAchievement(id)`、`syncAll(unlockedIds)`、`isAvailable()`、`setRuntime()` 与错误隔离；
  - 无 Steamworks 运行时时静默空操作并保留本地成就追踪；已挂载至 `TSG.checkAchievements()` 新解锁触发与 `TSG.Game.loadState()` 读档补同步。
- **Steam Deck / 手柄全场景导航闭环**（`src/engine/gamepad.js`、`src/scenes/chronicle_ui.js`）：
  - 扩展 `TSG.Gamepad` 覆盖大地图/城池/地宫探索、城池子菜单（含 `LB/RB` 栏位切换）、战斗指令网格（`A/B/X/Y/LB/RB`）与 `[H]` 史官竹简/四幕史传页签（无条件 `LB/RB` 切页签、传入正 `dt` 时方向键长按连发，无手柄零开销静默空操作）；
  - `TSG.ChronicleUI` `［史传］` 页签新增 `storyCursor` 焦点高亮与 `tabPrev/tabNext` 键盘/手柄支持（可纯手柄触发幕间事件与挽歌卡重阅）。
- **桌面封装与 Steam Cloud 接入指引**（`docs/STEAM_PACKAGING_GUIDE.md`）：
  - 提供外部目录 Electron `package.json` / `main.js` / `preload.js` 最小模板、3 步 `TSG.StorageAdapter` 切换 Steam Cloud (`steam_cloud_adapter.js`) 示例，以及 7 BG + 19 立绘 + 6 `*_2f.png` 离线打包清单；
  - 主仓库继续保持零依赖（无 `package.json` / `node_modules`、`window.TSG_ASSET_VERSION = '1.0.7'` 未变）；6 首 Lyria BGM 与余下 5 张 P1 立绘维持暂缓。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：6 组存储 Key 与 JSON 导出标识完全冻结不变，100% 向后兼容；`file://` 离线运行零 Regression。

---

## [v1.0.6-task007] - 2026-12-24

> 执行 `SYNC_HUB TASK: 007_live_loop_portraits_sprites_and_steam_prep`（Google Doc `1J7YgRg8TksKRXgSOrGR3NuCAU_Ibxb9ZIdI64J_6Ar8`）。

### 修复与新增 (Fixed & Added)
- **对话立绘与核心 6 将 `*_2f.png` 实机绘制链路彻底收口**（`src/engine/assets.js`、`src/engine/sprites.js`、`src/engine/renderer.js`、`src/scenes/main.js`、`index.html`）：
  - `window.TSG_ASSET_VERSION` 升至 **`1.0.7`**，`PIXEL_PORTRAIT_SIZE` 升至 `64×64`（保持 `imageSmoothingEnabled = false` 锐利复古像素质感）；
  - `TSG.Assets.resolveSpeaker()` 先经 `resolveAssetId()` 归一化 canonical/legacy 别名并支持 `CharArtLoader` 兜底，修复 `liu_bei` / `guan_yu` / `zhang_fei` / `zhao_yun` / `cao_cao` / `zhuge_liang` 及中文名解析；
  - 新增 `loadingPortraits` 去重、`_notifyAssetReady()` → `TSG.Game.requestRedraw()`（`onload` 即时重绘，含 `_inRender` 防重入保护）、`drawHDPortrait()` 自动触发未启动清单立绘按需加载及 `_drawStats` 实时遥测（`?debug=assets` 条扩宽至 `540px` 显示 `HD:.. 2F:..`）；
  - `TSG.Sprites.drawBattle()` 移除 `!flash` 对 `*_2f.png` 的拦截，兼容 `unit.id / baseId / tplId`，并实时统计 `battle2fDraws` / `battleFallbacks`。
- **`TSG.StoryFlow`（`ACT_1–ACT_4`）正式接入主循环**（`src/engine/story_state.js`、`src/engine/story_flow.js`、`src/scenes/main.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/chronicle_ui.js`、`src/engine/save.js`）：
  - `StoryState` 新增 `completedEvents[]` 持久化与 `markEventCompleted / isEventCompleted`，旧存档自动迁移为 `[]`；
  - `StoryFlow` 新增 `CITY_ALIASES`、`ACT1_TOWN_HINTS`、`syncFromGameState()`、`findLiveEventForContext()`、`executeLiveEvent()`；
  - 接入进城、战后结算、章节切换、`town.js` 政务菜单 `［史传］` 与 `[H]` 史官竹简第 4 页签 `［史传］四幕本纪`（含 IF 门控状态、挽歌重阅与 `[推演当前幕间事件]`），黑底白字挽歌卡按需覆盖且空闲不阻断。
- **`[Ch2] xuzhou [epic/basic]` 精准平衡微调**（`src/config.js`、`tests/reports/balance_latest.csv`）：
  - 仅微调 `TSG.SIEGE_BALANCE_OVERRIDES.xuzhou.epic` 为 `{ hpMult: 1.48, atkMult: 1.34, defMult: 1.04 }`；
  - 30-run 回归结果：`normal 100.00% (18/18 PASS)`、`strategist 72.22% (14 PASS, 4 WARN)`、`epic 52.96% (14 PASS, 4 WARN, 0 ALERT)`，`xuzhou [epic/basic]` 从 `76.67% TOO_EASY` 收敛至 **`40.00% / 9.03 turns PASS`**，`0` 超时、`0 BOSS_PHASE_SKIP`。
- **Phase 4（Steam 准备）底座**（`src/engine/storage_adapter.js`、`src/engine/gamepad.js`、`src/engine/save.js`、`src/engine/audio.js`、`index.html`、`src/scenes/main.js`）：
  - 新增 `TSG.StorageAdapter` 收拢 `save.js` 与 `audio.js` 全部存储读写（保留 `localStorage` 回退以兼容独立测试与 `file://`）；
  - 新增零依赖 `TSG.Gamepad` 轮询骨架（D-Pad/左摇杆 + `A/B/LB/RB/Select/Start`，无手柄静默空操作）；
  - 未引入 Electron / NW.js / `package.json`；6 首 Lyria BGM 与余下 5 张 P1 立绘维持暂缓。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：`storyState` 内新增可选 `completedEvents: string[]`
- 旧存档兼容策略：`TSG.StoryState.normalize()` 与 `TSG.Save.normalize()` 对缺失 `completedEvents` 的旧存档自动补齐为 `[]`，100% 向后兼容。

---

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

## [v1.0.4-task005] - 2026-12-22

> 执行 `SYNC_HUB TASK: 005_act4_story_wiring`（Google Doc `1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10`）。

### 新增 (Added)
- **ACT_4 全量剧情接入与双结局分支**（`data/story/acts.json`、`data/story/act4_events.json`、`src/data/act1_events.js`、`src/data/act4_events.js`、`index.html`）：
  - `acts.json` 启用 `ACT_4 (ready, 235-280, 8 events)`，至此 **ACT_1–ACT_4 四幕全部 `ready`**；
  - 完整落盘 8 项事件：`A4_E01_GONGSUN_YUAN_SIDE`（辽东对照支线挽歌）、`A4_E02_LONGYOU_DANGU`（段谷创痕）、`A4_E03_TAZHONG_GARRISON`（沓中屯麦）、`A4_E04_JIange_YINPING_MIANZHU`（诸葛瞻/尚双挽歌 + IF 门禁求值）、`A4_E05A_ENDING_HISTORICAL`（正史姜维终局）、`A4_E05B_ENDING_IF_CHANGAN`（克复长安 IF 终局）、`A4_E06A_AFTERMATH_LU_KANG`（陆抗后日谈）、`A4_E06B_AFTERMATH_META_CHEAT`（双线完本彩蛋 `meta_complete`）。
- **克复长安 IF 线 3 条硬判据与互斥路由**（`src/engine/story_flow.js`）：
  - 新增确定性评估器 `TSG.StoryFlow.evaluateAct4IfGate()`：`IF_C1_COURT`（`court_stability >= 70 && huang_hao_influence <= 30`）、`IF_C2_LOGISTICS`（`supply_reserve_ratio >= 0.35 && civilians_saved === true`）、`IF_C3_VETERANS`（`jiang_wei_alive_check && (liao_hua_alive || zhang_yi_alive)`）；
  - `meetsRequires()` 支持 `forbids_flags` 确保正史与 IF 结局严格互斥，`getActData()`/`getActiveActId()` 接入 `ACT_4`。
- **ACT_4 城池生态映射与综合验收脚本**（`src/data/maps.js`、`tests/verify_005_act4_story_wiring.js`、`docs/SYNC_HUB/inbox/005_act4_story_wiring.md`）：映射 `xiangping / dangu`（`north_plains`）、`tazhong / jianmen / yinping / mianzhu`（`shu_mountain`）、`xiling`（`jing_river`）。
- **`[Ch2] xuzhou [epic/basic]`（`TOO_EASY`, win=76.67%）**：仅记录轻调建议（未改动战斗数值基线）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（复用 `storyState`）
- 旧存档兼容策略：100% 兼容旧存档。

---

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

## [v1.0.1] - 2026-12-22

> 核心 6 将 2 帧外部战斗精灵表落地与 `SYNC_HUB` 同步（暂缓 6 首 Lyria BGM MP3 与剩余 5 张 P1 立绘 JPG；`ACT_2/3/4` 维持占位待下一步推进）。

### 新增 (Added)
- **曹操专属战斗精灵与核心 6 将 2 帧外部战斗精灵表**（`src/engine/sprites.js`、`tools/build_core6_spritesheets.js`、`assets/battle/*_2f.png`）：
  - 在 `BESPOKE_BATTLE` 与 `BESPOKE_PALETTES` 补齐 `caocao` 24×24 专属 3 帧像素矩阵（魏王金漆冠、玄蓝战甲、绯红披风、倚天剑突刺）；
  - 新增零依赖 Node.js 导出脚本 `tools/build_core6_spritesheets.js`（仅用内置 `fs/path/vm/zlib`），生成 6 张 `96×48` 8-bit RGBA 透明底 2 帧精灵表（左半 `idle`、右半 `attack`）：`liubei_2f.png`、`guanyu_2f.png`、`zhangfei_2f.png`、`zhaoyun_2f.png`、`caocao_2f.png`、`zhugeliang_2f.png`。
- **清单位点注册与 2 帧切片兼容**（`src/engine/assets.js`、`data/assets/characters_manifest.json`、`src/engine/char_art_loader.js`、`src/engine/sprites.js`）：
  - `TSG.Assets.MANIFEST.battle`、`characters_manifest.json` 与 `TSG.CharArtLoader` 同步挂载 6 张 `assets/battle/*_2f.png`；
  - `TSG.Sprites.drawBattle()` 新增横排 2 帧精灵表自动切片支持（`naturalWidth >= naturalHeight * 1.8` 时按 `idle/attack` 裁切半幅绘制，避免整张压缩变形）。
- **回执与验收增强**（`tests/verify_002_story_art_city_visuals.js`、`docs/SYNC_HUB/outbox/core6_spritesheets_and_sync.receipt.json`）：新增 PNG 文件头与 `96×48` IHDR 校验、`onload` 路径 2 帧切片 (`sx=0/48`) 断言、`drawBattle` 2 帧切片断言及 `onerror` 缺图静默回退回归。

### 修复 (Fixed)
- **解耦 `CharArtLoader.preloadCore6()` 精灵表加载**（`src/engine/char_art_loader.js`）：将 `meta.spriteSheet` 异步加载移至 `hasHDPortrait()` 早返回之前，确保立绘已缓存时外部 2 帧精灵表仍正常加载。
- **`build_sync_hub.js` 版本号正则**（`tools/build_sync_hub.js`）：放宽 `getLatestChangelogBlock` 正则以匹配带预发布后缀的版本标题（如 `v1.0.0-task002`、`v1.0.1`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧存档；缺失外部贴图时静默回退至内置像素精灵与 24×24 头像。

---

## [v1.0.0-task002] - 2026-12-22

> 执行 `SYNC_HUB TASK: 002_story_art_city_visuals`（Google Doc `1CufbOx7UCuZF9FF89lF12NMm-svKPDXBf5oui6b12dA`）。

### 新增 (Added)
- **ACT_1 剧情资产与场景流编排**（`data/story/acts.json`、`data/story/act1_events.json`、`src/data/act1_events.js`、`src/engine/story_flow.js`、`index.html`）：
  - `acts.json` 保留 `ACT_1 (ready)` 与 `ACT_2 / ACT_3 / ACT_4 (placeholder)` 索引占位；
  - `act1_events.json` 完整落盘 7 项 ACT_1 事件（含 `A1_E02_REC_GUAN_ZHANG`、`A1_E08_THREE_VISITS_LONGZHONG`、`A1_E09_CHANGBAN_REC_ZHAO`、`A1_E06_FIVE_PASSES_SLICE` 及 `black_screen_white_text` 挽歌卡钩子）；
  - `TSG.StoryFlow` 串联 `Cutscene -> PreBattleDialogue -> BattleSlice -> Settlement -> EpitaphCard` 五阶段，写入 `TSG.StoryState` 标志位并支持 `renderEpitaphCard()`（空闲态非阻断）。
- **核心 6 将拼豆立绘与 2 帧小人轻量加载器**（`data/assets/characters_manifest.json`、`src/engine/char_art_loader.js`、`index.html`）：挂载 `TSG.CharArtLoader`（`liu_bei / guan_yu / zhang_fei / zhao_yun / cao_cao / zhuge_liang`），支持静态 40×40 拼豆风立绘与 2 帧 `idle / attack` 小人绘制及缺图静默回退（零 404 盲探，零启动阻塞）。
- **4 类差异化城池生态与地标**（`src/data/maps.js`、`src/scenes/town_walk.js`）：新增 `TSG.CITY_BIOMES`（`north_plains`、`jing_river`、`shu_mountain`、`nanzhong_mist`）、`TSG.CITY_BIOME_MAP`（全部 28 座城池映射 `biome` 与 `landmark_id`）及 `TSG.getTownBiome()`（未映射回退 `north_plains`）；`town_walk.js` 按生态切换背景底色、墙垛样式（平顶砖垛 / 河岸护堤 / 苔岩木梁 / 尖顶木栅）、地标绘制、雾层与氛围粒子。
- **综合验收脚本与回执**（`tests/verify_002_story_art_city_visuals.js`、`docs/SYNC_HUB/inbox/002_story_art_city_visuals.md`、`docs/SYNC_HUB/outbox/002_story_art_city_visuals.receipt.json`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（复用 Task 001 `storyState`）
- 旧存档兼容策略：100% 兼容旧存档。

---

## [v1.0.0-task001] - 2026-12-22

> 执行 `SYNC_HUB TASK: 001_p0_mobile_and_five_passes`（Google Doc `1gGGPlR2hFqoLB_6MPvuPGvKIq10zzcxGKEE-4MjvLi8`）与全量贴图素材零 404 配对。

### 新增 (Added)
- **SYNC_HUB 文件化收发目录**：新建 `docs/SYNC_HUB/inbox/001_p0_mobile_and_five_passes.md` 与回执 `docs/SYNC_HUB/outbox/001_p0_mobile_and_five_passes.receipt.json`，并登记至 `docs/gdocs_manifest.json`。
- **`StoryState` 与 `death_protocol` 校验器**（`src/engine/story_state.js`、`src/engine/save.js`、`index.html`）：挂载 `TSG.StoryState`（`flags / if_metrics / epitaph_gallery / debt_to_cao / serialize() / deserialize()`）与 `TSG.DeathProtocolValidator`（强制校验 `premonition / farewell / epitaph` 必填与 `requiresFlags / setsFlags / flagLinks` 断链）；`TSG.Save.normalize()` 无损补齐旧存档 `storyState`。
- **`A1_E06_FIVE_PASSES_SLICE` 最小可运行切片**（`src/data/five_passes_slice.js`、`index.html`）：千里走单骑关羽护送切片（`basis: 'romance'`，`escort_move / cleave / extract_zone`，五关守将与挽歌协议，Win/Loss/Turn 3 存读档闭环）；**乌巢火起（`WUCHAO_EVENT`）严格锁定 `mode: 'cutscene_only', playable: false`**。
- **综合无头验收脚本**（`tests/verify_001_p0_mobile_and_five_passes.js`）：覆盖 `schema_and_flags`、`mobile_390x844_boot`（含 `375×667`）、`pointer_hit_offset_px`（`0px`）、`save_restore_turn3` 与磁盘贴图零孤儿/零 404 校验。

### 修复与重构 (Fixed & Changed)
- **启动解耦与致命卡死修复**（`src/scenes/main.js`、`index.html`、`style.css`）：
  - **修复致命缺陷**：移除 `main.js` `update(dt)` 中误调用 `this.renderPrologueBrief(ctx, W, H, ren)` 导致的 `ReferenceError` RAF 冻结，并移除竖屏 `update()` 硬阻断。
  - 首帧同步绘制并立即启动 RAF（`<= 2s` on `390×844` & `375×667`），贴图预加载改为 `setTimeout(..., 0)` 异步分批调度；RAF 内 `update/render` 分段 `try/catch`；监听全局 `error / unhandledrejection` 激活非阻断兜底按钮 `#fallbackEntryOverlay > #fallbackStartBtn`。
- **统一 `PointerEvent`、`>=44px` 热区与非阻断竖屏提示**（`src/engine/touch.js`、`src/engine/renderer.js`、`src/scenes/main.js`、`style.css`）：支持 `PointerEvent` 环境统一绑定 `pointerdown/pointermove/pointerup/pointercancel`（不重复绑 `click`），新增 `TSG.Game.getCanvasMetrics()` 精确映射 `getBoundingClientRect()` 与 DPR（`1..2`）；`UIHitbox` 与 `Touch` 胶囊/快捷项最小热区统一提升至 `44px`；`html, body` 启用 `100dvh + overflow: hidden + env(safe-area-inset-*)`，`#gameCanvas` `touch-action: none`、按钮 `touch-action: manipulation`；竖屏改为顶部非阻断提示条，不再全屏遮罩拦截操作。
- **全量贴图素材零 404 配对**（`src/engine/assets.js`、`src/data/roster_ext.js`、`src/scenes/world.js`、`src/scenes/main.js`、`assets/README.md`）：建立声明式 `TSG.Assets.MANIFEST`（`7/7` 背景 JPG + `19/19` 立绘 JPG + `5` `pendingPortraits`），启动期仅优先加载 `title_main` 并按批异步加载其余已登记资产（杜绝 404 盲探）；补录 `pangtong` 至 `TSG.ROSTER_EXT` 清零孤儿贴图；新增 `TSG.Assets.resolveSpeaker()` 与 `getAssetPairingAudit()` 并接入对话/夜话/抉择/尾声。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增可选字段 `storyState`）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动通过 `TSG.StoryState.normalize()` 无损补齐默认值，100% 兼容旧存档。

---

## [v1.0.0-p4] - 2026-12-22

> 策略动效收口（`SPEC_06` / `src/engine/battle_vfx.js`）。

### 新增 (Added)
- **克制像素帧战斗特效模块 `TSG.BattleVFX`**（`src/engine/battle_vfx.js`、`index.html`）：
  - 6 系计策（`fire / water / rock / heal / mind / dark·shield`）全部改为 4 帧步进整数像素网格演出，严守低饱和矿物质古风色板（漆金 `#C8A252`、朱砂 `#B83B2A`、赭焰 `#C97A3E`、青玉 `#5A8F7B`、靛水 `#5B768A`、磐石 `#7A6D5C`、墨紫 `#3E3245`、宣纸 `#E6DEC8`、墨黑 `#0E0D0C`）。
  - 物理与状态反馈（`slash / thrust / guard / armorBreak / synergy`）收口为像素刀弧、直刺枪芒、方盾格挡、裂甲铁片与虚线金珠联携；新增 `drawProjectile()` 像素羽箭与方印符弹。
  - 严禁全屏闪光、严禁 `createRadialGradient` 霓虹光晕、严禁 `getImageData()`。

### 变更与重构 (Changed)
- `src/engine/renderer.js`：`drawSpellFX` 优先委托 `TSG.BattleVFX.draw()`（保留原有降级兜底）。
- `src/engine/battle.js`：远程箭矢与计策弹道接入 `TSG.BattleVFX.drawProjectile()`，兜底分支同步去除高亮圆球与纯白闪色。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档。

---

## [v1.0.0-p3] - 2026-12-22

> 基于 `SPEC_07_AudioPolish` 逐项复核与边界补强。

### 变更与修复 (Changed & Fixed)
- **首次解锁 BGM 保底起播**（`src/engine/audio.js`）：`unlock()` 恢复/初始化 `AudioContext` 后，若当前未静音且存在待播 `bgmName` 但 synth 与 HD 均未起播，立即补播 `playBGM(this.bgmName, true)`，杜绝缺失 MP3 场景下首次点击/触控后偶发静音。
- **`ui_confirm` 起音包络精确对齐 SPEC_07**（`src/engine/audio.js`）：`tone()` 支持可选 `attackSec` 参数，`ui_confirm` 双正弦（`880Hz + 1320Hz`, `0.09s`）严格设为 `0.004s` 起音。
- **只读巡检接口 `TSG.Audio.getAudioAudit()`**（`src/engine/audio.js`）：导出防疲劳母线参数（`5200Hz / Q=0.7`、`compressor -14/18/6/0.005/0.15`）、分轨增益、Crossfade（`0.45s`）、6 首 Lyria MP3 状态及 3 项古典 UI / 5 系武器音效清单。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档与 `localStorage['tsg_audio_prefs']`。

---

## [v1.0.0-p2] - 2026-12-22

> 基于 `SPEC_11_ArtAndPrologue` 需求 3（开局史期导语与全局历史背景描述）。

### 新增 (Added)
- **开局 3 屏克制史期导语**（`src/data/story_assets.js`、`src/scenes/main.js`）：新增 `TSG.PROLOGUE_BRIEF`（时代坐标 / 各方处境 / 开局视角，单屏 ≤ 45 字、每句 ≤ 20 字、零系统词）；`startNewGame()` 先进入 `prologueBrief` 场景（配合 `chronicle` 古琴留白 BGM 与 `ui_scroll / ui_seal` 音效），支持键盘/鼠标/触控逐屏推进、回退及右上 `[跳过]` 一键直入第一章。
- **全 10 章历史时期摘要**（`src/data/story_assets.js`、`src/engine/renderer.js`、`src/scenes/world.js`、`src/scenes/chronicle_ui.js`）：为 `TSG.CHAPTER_CARDS` 补充 `eraSpan / keyEvent / factionSituation` 与统一只读入口 `TSG.getChapterEraSummary()`；竖排章回过场补充顶部纪年跨度与底部格局简注；大地图左上新增可折叠 `[史期]` 简报条（新开局默认展开一次，读档默认收起）；攻城战前情报窗补充 1 行 `史期`；`[H]` 史官竹简首屏顶部补充「当前史期」信息带。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档。

---

## [v1.0.0-p1] - 2026-12-22

> 基于 `SPEC_11_ArtAndPrologue` 需求 2 与需求 1 巡检钩子。

### 新增 (Added)
- **`SPEC_11` 本地镜像与登记**：新增 `docs/specs/art_and_prologue.md` 并登记至 `docs/gdocs_manifest.json`。
- **独立动画与姿态状态机 `TSG.ActorAnim`**（`src/engine/actor_anim.js`、`index.html`）：
  - **4 向步态帧**：大地图/城内/地宫 `getOverworldGait` 静止归位，移动时 4 拍周期左右摆步 + 1px 微伏 + 低饱和扬尘微点，声明式叠加阵营肩带与兵种轮廓标识（骑/弓/策/盾），与 `TSG.Touch` 虚拟 D-Pad 同步无跳帧。
  - **战斗 7 态姿态机**：`idle / advance / attack / cast / hurt / guard / ko` 统一解析与渲染；5 系武器（枪/刀/剑/弓/扇）`WEAPON_POSE_OFFSETS` 随姿态跟随偏移，敌方自动镜像；`hurt` 收紧至 `80ms` 宣纸米白柔和轮廓叠加，`cast` 改为克制漆金/青玉像素符点环，`guard` 身前漆金像素方盾，`ko` 倒伏灰暗压扁态不突兀消失。
- **立绘只读审计钩子**（`src/engine/assets.js`、`assets/README.md`）：新增 `TSG.Assets.getPortraitAudit()`（零 `fetch()` / 零 `getImageData()`），实时输出 `PORTRAIT_IDS` 的 `loaded / missing / pending / coveragePct / fallbackIds`。

### 变更与重构 (Changed)
- `src/engine/sprites.js`、`src/engine/renderer.js`、`src/engine/battle.js`、`src/scenes/world.js`、`src/scenes/town_walk.js`、`src/scenes/dungeon.js`：通过轻量钩子接入 `TSG.ActorAnim`（保留无头模拟器与缺省降级兜底）；`battle.js` 将 `hitFlashTimer` 由 `0.16s` 收紧为 `0.08s`、`recoilTimer` 为 `0.24s` 并透传 `advancing / casting / hurt / hitFlash`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档。

---

## [v0.15.1-hotfix] - 2026-12-22

> 基于 `v1.0.0-rc1`（`1628434`）的 P0 移动端 H5 触控专项热修补丁。

### 修复 (Fixed)
- **横屏画布盒模型与安全区/顶栏触控冲突**（`style.css`）：将 `@media (pointer: coarse), (max-width: 960px)` 与全屏模式下的 `#gameCanvas` 尺寸由 `width: 100%; height: 100%` 改为 `width: auto; height: auto; max-width: 100%; max-height: 100%; aspect-ratio: 3 / 2; object-fit: contain`，消除宽屏手机横屏 DOM 盒拉伸错位；为 `.cabinet` 补齐 `safe-area-inset-*` 安全区内边距，为 `.cabinet-header` 补齐 `touch-action: pan-x; flex-shrink: 0` 防止顶栏横向滑动与按钮点击被拦截。
- **热区坐标黑边偏移与失效签章**（`src/scenes/main.js`、`src/engine/touch.js`、`src/engine/renderer.js`）：`canvasEventToLogical` 与 `TSG.Touch._touchToLogical` fallback 精确扣减 `object-fit: contain` 黑边偏移；修正 `chapter_card_skip` 与 `victory_export_scroll` 误传 `{ onClick }` 对象的热区注册签章，并在 `TSG.UIHitbox.register` 内增加对象参数容错归一化。
- **相邻列表项 40px 扩展热区抢占**（`src/engine/renderer.js`）：`TSG.UIHitbox.hitTest` 改为两阶段判定（Pass 1 顶层精确命中；Pass 2 仅移动端未命中时对 `< 40px` 小热区做对称外扩并按距中心最近优先），彻底解决紧凑菜单上下行误触。
- **胶囊展开穿透、史册单指滑动与防卡键**（`src/engine/touch.js`）：展开态 `[捷]` 胶囊点击外部关闭时吞掉事件不再穿透底层；放开 `chronicleOpen` 态下的垂直拖动 `handleWheel` 滚动；`DPAD.deadzone` 微调为 `12`，D-Pad/确认/返回命中半径适当外扩，`touchstart` 即时触发 `handleMove`；补齐 `orientationchange` 延迟 120ms 二次校准、`visualViewport` resize、`blur`、`visibilitychange` 及 `touches.length === 0` 残留清理，杜绝多指中断与切屏导致的卡键/竖屏锁死。
- **补齐移动端无键盘必经场景点击分支**（`src/scenes/main.js`）：`handleCanvasClick` 补齐 `loadMenu` 槽位选择与框外取消、`chapterCard` 点击跳过、`victory` 翻页推进，以及 `world / town / dungeon` 在 `dialog / message` 模式下的点击推进对话。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容旧档与桌面端 JSON 备份导入/导出。

---

## [v1.0.0-rc1] - 2026-12-22

### 新增 (Added)
- **SPEC_10 本地镜像与清单登记**：新增 `docs/specs/p3_4_balance_tuning.md` 并登记至 `docs/gdocs_manifest.json`。
- **4 段短支线声明式城池/战前挂载**（`src/data/story_assets.js`、`src/engine/branch.js`、`src/scenes/town.js`、`src/scenes/world.js`）：为 `baima_duxing`（官渡战前/城内）、`jiangdong_pingyue`（赤壁/荆州）、`nanzhong_gongxin`（成都/汉中）、`longyou_gujun`（长安）补充 `triggerTowns / minChapter / entryLabel / requireOwned`；城池「城池内政」与攻城确认窗动态接入，完成后无损还原快照并返回原场景，自动解锁密信、史注与赏金。
- **外延名册与 `[将录]` 页签**（`src/data/roster_ext.js`、`index.html`、`src/engine/save.js`、`src/engine/battle.js`、`src/scenes/chronicle_ui.js`）：新建 `TSG.ROSTER_EXT`（14 位外延/支线/后期人物）与 `TSG.Roster` 索引（去重并剔除通用兵种）；`TSG.Save.normalize()` 补齐并迁移 `state.rosterSeen`；战斗开局自动记录已逢武将；史官竹简扩展第 3 页签 `［将录］群雄名册`（支持滚轮/拖动/键盘浏览与立绘降级展示）。
- **声明式全 10 章 × 3 难度平衡调参**（`src/config.js`、`src/engine/battle.js`）：新增 `TSG.DIFFICULTY_BANDS`、`TSG.SIEGE_BALANCE_OVERRIDES` 与 `TSG.getBattleBalanceTuning()`（含 `bossHpMult`、`earlyTurnDmgCap`）；消除旧版 `chHpMult × enemyHp` 双重乘算与虎牢关 `BOSS_PHASE_SKIP`。54 组回归（`--runs=30 --seed=42`）：`ALERT` 由 `35` 降至 **`0`**，`PASS` 由 `13` 升至 **`48/54`**（`normal 18/18`、`strategist 17/18`、`epic 13/18`、`timeout=0`、`[COORD CHECK] PASS`）。

### 修复 (Fixed)
- **史官竹简热区回调签章修复**（`src/scenes/chronicle_ui.js`）：将原误传 `{ onClick: fn }` 对象的 `TSG.UIHitbox.register` 调用统一修正为函数签章，恢复 `[本纪]`/`[密信]`/`[将录]`/`[史注]` 全部鼠标与触控点击响应。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `rosterSeen: Record<string, true>`）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动补齐空对象并从 `party / reserves / governors / completedBranches` 回填已见武将，100% 兼容旧档。

---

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

## [v0.14.0] - 2026-12-22

### 新增 (Added)
- **SPEC_07 本地镜像与音频资源目录**：新增 `docs/specs/audio_polish.md`、`assets/audio/.keep` 及 `assets/README.md` 6 首 Lyria 3 高清原声曲目命名规范。
- **防疲劳总母线与分轨音量持久化**（`src/engine/audio.js`、`src/config.js`、`src/engine/save.js`）：总母线串联 `BiquadFilterNode(lowpass, 5200Hz, Q=0.7)` → `DynamicsCompressorNode(threshold:-14, knee:18, ratio:6, attack:0.005, release:0.15)` → `ctx.destination`；拆分独立 `bgmGain` / `sfxGain` 子母线，默认 BGM `70%` / SFX `80%` / `audioMode: 'hd'`，独立持久化至 `localStorage['tsg_audio_prefs']` 并与 `TSG.Save.saveSettings` 同步。
- **双音源切换与 0.45s 无缝 Crossfade**（`src/engine/audio.js`）：新增 `HD_TRACK_MAP`（原生 `new Audio(path)` + `loop=true`，严禁 `fetch()`）、`setAudioMode('hd'|'synth')`、`toggleAudioMode()` 与 `playBgm`/`playSfx` 别名；同曲目不重头播，切歌 `0.45s` 平滑淡出/淡入；`.mp3` 缺失或 `onerror` 时自动静默回退 Web Audio 合成器（含 `NotAllowedError` 自动解锁重试）。
- **史官/朝堂古琴留白专曲**（`src/engine/audio.js`、`src/scenes/main.js`）：新增 `TRACKS.chronicle`（`tempo: 64`, `style: 'guqin'`，>65% 留白休止，无打击乐）及 `playGuqin()`；开启 `[H]` 史官竹简时自动切换并在关闭后恢复原 BGM，重大抉择场景同步切至 `chronicle`。
- **古典器物 UI 音效与 5 系武器命中音效**（`src/engine/audio.js`、`src/config.js`、`src/engine/battle.js`、`src/scenes/chronicle_ui.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`）：程序化实现 `ui_scroll`（竹片轻擦）、`ui_confirm`（玉石/木筹泛音）、`ui_seal`（朱砂篆印闷响）并柔化 `cancel`；实现 `hit_spear / hit_blade / hit_sword / hit_bow / hit_fan`，在战斗攻击结算中按武器系别精确路由，计策起手附带 `hit_fan` 拂风音。
- **系统设置菜单扩展**（`src/scenes/main.js`）：升级为 10 行（新增 `BGM 音量`、`音效音量` 滑块与 `音源模式` 切换），顶栏音效按钮实时显示音量百分比。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档/设置兼容策略：`localStorage['tsg_audio_prefs']` 与 `TSG.Save.loadSettings()` 均提供默认值回退，100% 兼容旧档与旧设置。

---

## [v0.13.0] - 2026-12-21

### 新增 (Added)
- **大地图自然地理切割与五区古舆图**（`src/data/maps.js`、`src/engine/renderer.js`）：新增 `TSG.MAP_REGIONS` / `TSG.getMapRegion()`，在不改变 `140×100` 尺寸与 24 城/20 宝/7 地宫坐标的前提下雕刻不规则边疆山脉、渤海/东海/杭州湾海岸线、太行/大巴山/秦岭支脊、黄河/长江自然河湾与洞庭/鄱阳/太湖水网；为平地/林地/山地应用北疆、中原、荆楚、巴蜀、江东 5 套低饱和古舆图色板。
- **据点三级建筑轮廓与微缩地图势力版图**（`src/data/maps.js`、`src/engine/renderer.js`）：保留既有数字 `tier (1..3)` 供商店/宿屋使用，新增 `fortTier ('village'|'city'|'pass')` 与 `TSG.getTownFortTier()`；重绘村寨/重镇/雄关 3 种像素轮廓及 0.6s 2 帧易帜旗帜；新增离屏 `getTerritoryOverlayCanvas()`，在 `[Tab]` 微缩地图与天下大势图按 `state.townOwners` 实时着色势力版图并附简化图例。
- **大地图/地宫战争迷雾与隐藏弱提示**（`src/scenes/world.js`、`src/scenes/dungeon.js`、`src/engine/renderer.js`）：大地图按 `4×4` 区块记录 `state.exploredWorld`（行军及己方据点自动揭开 6 格半径，未探叠加半透明深墨迷雾）；地宫按 `dungeonId_floor` 记录 `state.exploredDungeon`，实现三态火把视野（`<=3.5` 明亮区 / 已探 `>3.5` 压暗 65% 并隐藏动态实体 / 未探纯墨黑）；隐藏秘宝在 3 格内以 1.2s 周期微弱暗金星点提示。
- **驿站传送、遇敌警戒条与低级怪自动碾压**（`src/config.js`、`src/scenes/main.js`、`src/scenes/world.js`、`src/scenes/town.js`、`src/scenes/town_walk.js`）：新增 `[T]` 快捷键与城池「驿站传送」菜单（`TSG.Game.fastTravelToTown` 仅限已占领城池，接入 `TSG.UIHitbox`）；顶栏加入三色遇敌警戒条（青玉→暗金→朱砂）；野外遇敌均级低于我方 ≥5 级时弹出快捷条支持免战「铁骑碾压」（直获 80% 经验/黄金与后备 60% 经验）。
- **可选复古背景位图管线与 12 组新立绘 ID**（`src/engine/assets.js`、`src/engine/renderer.js`、`assets/bg/.keep`、`assets/README.md`）：`PORTRAIT_IDS` 增补至 24 组（缺图降级 24×24 像素头像）；新增 `BG_FILES`（`title_main` + 6 战场地形）与 `drawRetroBackground()`（强制最近邻、cover 等比裁切、无 `getImageData`），`assets/bg/` 为空时静默回退程序化背景。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `exploredWorld: string[]` 与 `exploredDungeon: Record<string, string[]>`）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动补齐并去重迁移旧档，`startNewGame()` 显式初始化。

---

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

## [v0.11.3] - 2026-12-21

### 新增 (Added)
- 战斗底部计策菜单重构为双栏网格（`cols: 2`），清晰标注 `[系别] 名称 SP 单/群`，配合右侧单行说明与悬停/点击切换。
- 新增 `[R]` 一键重复上回合指令（`repeatLastRound()`，自动校验目标存活与 SP 余量并回退普攻）。
- 新增 `TSG.Battle.handleMove(x, y)`，支持鼠标悬停目标/指令实时高亮与克制预览；`src/scenes/world.js` 攻城确认弹窗新增敌军阵容/兵种情报预览及 `[Q]`/←→/按钮一键换阵。
- 补齐单位级克制微演出：`displaySoldiers` 血条缓降（朱砂拖尾）、`hitFlashTimer`（`0.12s` 受击闪白，无全屏泛光）、`会心` / `格挡` 浮字反馈。

### 变更与重构 (Changed)
- `src/engine/renderer.js`：`drawSpellFX` 其余计策像素动画（`heal` / `mind` / `dark` / `shield`）进一步收敛至漆金/青玉/宣纸低饱和古风色板。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（`displaySoldiers` / `hitFlashTimer` 均为战斗运行时临时字段）
- 旧存档兼容策略：100% 兼容既有存档与 `file://` 运行架构。

---

## [v0.11.2] - 2026-12-21

### 新增 (Added)
- 在 `TSG.Game.state` 新增显性刻度 `hubris`（`0..100`），在 `src/engine/buffs.js` 新增 `TSG.Hubris` 辅助模块（`0..59` 沉稳、`60..89` 轻敌士气 -5、`90..100` 骄兵士气 -10 且敌方暴击 +5%）。
- 在 `TSG.BUFF_DEFS` 注册 `aibing_bisheng`（哀兵必胜）：攻城/Boss 战战败重开时清零骄心、开战士气 +15、全军攻防 +8%（含计策减伤 8%），胜战后自动消散；野外战败不触发。
- 在 `src/scenes/world.js` 右下角与 `src/engine/battle.js` 顶部次行显示 `骄心`、`[轻敌]`/`[骄兵]` 与 `[哀兵必胜]` 紧凑角标。

### 变更与重构 (Changed)
- `src/data/story.js`：史官“直书”裁定泄压骄心 `-20`。
- `src/engine/buffs.js`：`edict_discipline`（严明军纪令）胜战泄压骄心 `-15`。
- `src/engine/battle.js`：普通胜战骄心 `+6`，高余兵（>80%）攻城胜战骄心 `+12`（启用严明军纪令时改为泄压）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `hubris: 0`）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动补齐并钳制 `hubris` 至 `0..100`。

---

## [v0.11.1] - 2026-12-21

### 新增 (Added)
- 同步保存 `SPEC_04_MouseHitbox` 规格书至 `docs/specs/mouse_hitbox.md`。
- 在 `src/engine/renderer.js` 新增轻量级帧级注册表 `TSG.UIHitbox`（支持 `beginFrame`、`register`、`hitTest`、`handleMove`、`handleClick`、`handleRightClick`、`handleWheel`），逆序遍历顶层优先命中。
- 在 `src/scenes/main.js` 新增 `canvasEventToLogical(e)` 坐标换算（兼容 2× HiDPI 与全屏缩放），并在 `render()` 每帧调用 `TSG.UIHitbox.beginFrame()`，统一路由 `click` / `mousemove` / `contextmenu`（右键返回）/ `wheel`（滚轮翻页）。

### 变更与重构 (Changed)
- `src/engine/renderer.js`：增强 `drawMenu`、`drawSkillTree`、`drawEquipScreen` 支持可选 hitbox 回调与低饱和暖金悬停高亮。
- `src/scenes/town.js`：全部城池子菜单（主菜单、军令与补给、商店/出售、6 格换装、锻造与 6 槽直切标签栏、军略技能树、编队换位/任命军师、内政晋升、存档栏位、消息弹窗）完整接入 `TSG.UIHitbox`，与纯键盘操作 100% 共存。
- 同步更新 `docs/CURRENT_STATE.md` 与根目录 `CURRENT_STATE.md`（纳入 `src/engine/buffs.js`、`tests/sim_balance.js`、`TSG.UIHitbox`、`activeBuffs` 及 Phase 1~2.2 完成状态）。

### 修复 (Fixed)
- 移除 `src/scenes/town.js` 中 `handleKey` 内误置的 `campBuffs` 重复绘制块。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容既有存档与 `file://` 双击运行架构。

---

## [v0.11.0] - 2026-12-20

### 新增 (Added)
- 同步保存 `SPEC_03_CampBuffs` 规格书至 `docs/specs/camp_buffs.md`。
- 在 `src/engine/buffs.js` 中注册 4 项免费常驻出征军令（`edict_supply` 屯田休养令、`edict_vanguard` 先登陷阵令、`edict_discipline` 严明军纪令、`edict_forage` 因粮于敌令，`stackGroup: 'camp_edict'` 上限 1，`battlesLeft: -1`）与 4 项 5 战名城风物补给（`supply_wine` 蜀锦椒酒、`supply_herbs` 荆襄药囊、`supply_arrows` 幽燕强弩矢、`supply_tea` 建业清茗，`stackGroup: 'town_supply'` 上限 1，`battlesLeft: 5`）。
- 在 `src/scenes/town.js` 主菜单新增「军令与补给」双栏子界面（左颁布军令、右采买风物补给，支持高亮当前生效项与剩余战次显示）。
- 在 `src/scenes/world.js` 大地图右下角与 `src/engine/battle.js` 战斗顶部词条条新增军令/补给紧凑角标展示。

### 变更与重构 (Changed)
- `src/engine/buffs.js`：`TSG.Buffs.add()` 通用化支持 `GROUP_CAPS`（`dungeon: 3, camp_edict: 1, town_supply: 1`）按组自动覆盖/FIFO；`getModifiers()` 新增 `allyMagicTakenMult` 聚合。
- `src/engine/battle.js`：向 `onDamageCalc` 透传 `attackerSlot`/`defenderSlot`，并在敌方计策与雷劫伤害中接入 `allyMagicTakenMult`（严明军纪令减伤覆盖物理与计策）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否（完全复用 `state.activeBuffs`）
- 旧存档兼容策略：100% 兼容，战败不清除/不扣除 `source: 'camp'` 的军令与补给。

---

## [v0.10.6] - 2026-12-20

### 新增 (Added)
- 同步保存 `SPEC_01_BuffEngine` 规格书至 `docs/specs/buff_engine.md`。
- 新增零依赖统一 Buff 调度层 `src/engine/buffs.js`（挂载 `TSG.BUFF_DEFS` 与 `TSG.Buffs`），支持声明式钩子 `onBattleStart` / `onTurnStart` / `onDamageCalc` / `onBattleWin`、战次自动递减归零清理、`dungeon` 组 3 槽 FIFO 上限与战败清理瞬时 Buff。
- 在 `index.html` 的 `src/engine/battle.js` 之前插入 `<script src="src/engine/buffs.js"></script>`。

### 变更与重构 (Changed)
- `src/scenes/main.js`：`startNewGame()` 末尾强制接入 `TSG.Save.normalize(this.state)`，彻底统一开局与读档字段；`startBattle()` 统一经由 `TSG.Buffs` 注册 `chronicle_morale` 与 `strategic_choice`。
- `src/data/dungeons.js`、`src/data/story.js`、`src/scenes/dungeon.js`、`src/scenes/world.js`：将地宫词条添加/净化、史官润色士气奖励及 UI 读取统一迁移至 `TSG.Buffs`。
- `src/engine/battle.js`：在开战、伤害结算、回合初、战后结算 4 处生命周期节点接入 `TSG.Buffs.trigger(...)` 与 `TSG.Buffs.getModifiers(...)`，移除散落的 `caveEffects` / `nextMoraleBonus` / `strategicEffect` 硬编码分支。

### 修复 (Fixed)
- 修复 `startNewGame()` 与 `TSG.Save.normalize()` 双轨初始化字段不一致的技术债（`P1-1`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：是（新增 `activeBuffs` 数组作为跨战 Buff 唯一存储入口）
- 旧存档兼容策略：`TSG.Save.normalize()` 自动将旧存档非空 `caveEffects` 迁移至 `activeBuffs`（`source: 'dungeon', stackGroup: 'dungeon'`，FIFO 上限 3）并清空原数组；将 `chronicle.nextMoraleBonus > 0` 迁移为 `chronicle_morale`（`battlesLeft: 1`）并归零原字段。

---

## [v0.10.5] - 2026-12-20

### 新增 (Added)
- 同步最新定稿路线图至 `docs/ROADMAP.md`（新增全局开发红线及 Phase 1.5~4）。
- 同步保存 `SPEC_05_P0Fixes` 规格书至 `docs/specs/p0_fixes.md`。
- 在 `src/engine/renderer.js` 收拢低饱和古风全局界面色板常量 `TSG.UI_PALETTE`（墨黑 `rgba(14,13,12,0.88)`、漆金 `#C8A252` / `#8C6D32`、朱砂 `#B83B2A`、青玉 `#5A8F7B`、宣纸 `#E6DEC8`）。
- 在 `src/data/story.js` 新增 `TSG.sanitizeDialogLines(lines, state)` 历史时间线与在队状态硬校验助手，并在 `src/scenes/main.js`、`src/scenes/town_walk.js` 对战败复盘与军帐闲谈接入校验。
- 在 `tests/sim_balance.js` 新增 `checkMapCoordinates()` 静态坐标巡检（扫描 20 处野外秘宝、24 座据点及 7 座地宫入口与宝箱）。

### 变更与重构 (Changed)
- `src/config.js` / `src/engine/renderer.js`：收敛全局 UI 色板与 `drawBox` 默认暗底遮罩及细边，并扩充 `drawBattleBackdrop` 支持 `cave` / `forest` / `mountain` / `plain` / `water` / `siege`。
- `src/data/skills.js` / `src/engine/battle.js`：重设回复计策百分比与硬上限——`chixin`（赤心计）SP 提至 5、回复 25%~35% 最大兵力（硬上限 40%）；`wanfu`（完复计）SP 提至 12、全军回复 35%~45%；`guwu`（鼓舞士气）SP 提至 8、全军回复 24%~35%。
- `src/config.js` / `src/engine/battle.js` / `src/data/maps.js`：全局难度粗调（`normal`: HP×2.8 / ATK×1.25，`strategist`: HP×3.6 / ATK×1.50，`epic`: HP×4.5 / ATK×1.75），叠加 Ch 3~5（HP×1.35、双防×1.20）与 Ch 6~9（HP×1.80、双防×1.35）阶梯补强及 5 大 Boss 主将额外 ×1.6 兵力；补强 Ch 4 江夏守军。`normal` 平均回合拉长至 `5.00`（原 ~1.9），5 大 Boss 在 `normal` 下变阵触发率全部达 `100.00%`。
- 战斗词条名词大减法：面向玩家的提示/浮字/战报收敛为 `增攻`、`减防`、`混乱`、`灼烧`/`中毒`、`士气` 五个直觉词（内部数值字段不变）。
- 战斗台词硬节流：野战/地宫小怪战 0 句台词；攻城战/Boss 战最多 2 次（开战入场 + Boss 半血变阵），关闭所有被动/普攻/技能随机触发的 cut-in 与台词弹窗。

### 修复 (Fixed)
- 修复 `src/data/maps.js` 中 2 处落在树林 `T` 上的野外秘宝坐标（`t_ty_gold`: `112,9` → `112,8`；`t_yy_mount`: `119,17` → `119,16`），坐标巡检 0 报错。
- 修复 `src/data/story.js` 官渡战败复盘与默认战败复盘中未出山诸葛亮提前发言的问题；清理 `CAMP_BANTER[0]` 与 `src/data/dungeons.js` 7 座地宫 `clearDialog` 中历史人物口中的系统玩法词并移至 `[提示]` 行。
- 修复 `dungeon.js` / `world.js` / `battle.js` 战斗背景未强绑定场景的问题，地宫遇敌/伏兵/祭坛 Boss 强制使用 `cave` 洞窟背景。
- 修复 `tests/sim_balance.js` 非 Boss 关仍输出变阵率的问题（现非 Boss 关输出 `N/A`）。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容既有存档与 `file://` 双击直接运行架构，无 npm 依赖。

---

## [v0.9.1] - 2026-12-20

### 新增 (Added)
- 同步保存 `SPEC_02_SimBalance` 规格书至 `docs/specs/sim_balance.md`。
- 实现零依赖 Node.js `vm` 无头战斗平衡回归脚本 `tests/sim_balance.js`（仅使用内置模块 `fs`、`path`、`vm`，支持 Mulberry32 确定性种子、`basic` / `smart` 双档策略、`--with-dungeon-buffs` 对比开关、自动化平衡门禁与 `--strict` 模式）。
- 运行 `node tests/sim_balance.js --runs=30 --seed=42` 生成首份全 10 章 × 3 难度基准回归报告 `tests/reports/balance_latest.csv`（54 组用例、1,620 场战斗，耗时 < 1 秒，同种子 SHA256 逐字节一致）。
- 初始化本地 `docs/ROADMAP.md` 与 `docs/CHANGELOG.md`（对齐 Google Docs 协作基线），并勾选 `P1-3`。

### 变更与重构 (Changed)
- 未修改 `src/` 下任何源码文件；脚本在检测 `src/engine/buffs.js` 不存在时自动平滑回退至基线 `TSG.addCaveEffect`，为后续 `P1-1`/`P1-2` 落地预留前向兼容。

### 修复 (Fixed)
- 无。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 是否变更 `TSG.Game.state` 字段：否
- 旧存档兼容策略：100% 兼容既有存档与 `file://` 双击运行架构，无 npm 依赖。

---

## [v0.9.0-baseline] - 2026-12-20

### 新增 (Added)
- 完成《吞食天地：三国志改》主体玩法闭环：10 章主线、140×100 九州大地图、24 据点、54 武将、7 座肉鸽地宫、6 槽装备与锻造、7 羁绊、10 专属被动、5 大 Boss 机制、动态史官竹简、程序化大河剧音频与 12 张 40×40 像素化立绘。
- 建立双端协作基线文档 `CURRENT_STATE.md`、`GDD.md`、`ROADMAP.md` 与 `CHANGELOG.md`。

### 数据结构与存档兼容性 (Data & Save Compatibility)
- 确立 `TSG.Game.state` 为全局持久化基准结构，支持自动档 + 3 手动档及 JSON 导入导出。
