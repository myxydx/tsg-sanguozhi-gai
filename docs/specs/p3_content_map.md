SPEC\_08: Phase 3 叙事核心、地图探索与像素美术接入规格书（P3-1 / P3-2）

对应本地文件：`docs/specs/p3_content_map.md`关联路线图任务：`P3-1`、`P3-2`（目标版本 `v1.0.0`，前置依赖：`SPEC_05_P0Fixes`、`SPEC_06_Phase2Core`）配套内容资产：《P3-1 叙事与剧情内容资产包（可直接导入 story.js）》执行铁律（一任务一会话）：本规格书包含 P3-1（叙事核心）与 `P3-2`（地图探索与美术接入）两大独立开发包。agy 必须严格拆分为 2 次独立会话 逐一执行、验收并 `git commit`（先 `P3-1` → 再 `P3-2`），严禁单次会话混改。

# 1. 全局硬约束与防回归红线

- **技术架构**：零依赖原生 JS IIFE（`window.TSG`），100% 兼容 `file://` 双击运行，严禁 ES Modules、构建工具与运行时 `fetch()`。
- **Canvas 跨域防污染**：所有通过 `<img>` 加载的本地立绘与背景图在 `file://` 下可能触发画布污染；因此**通关战史长卷图导出**（`canvas.toDataURL`）必须使用独立离屏 Canvas 仅绘制纯程序化竹简底纹、朱砂篆印与矢量/像素文字，严禁在导出画布上绘制外部 `<img>` 位图，保证 `file://` 下 100% 可导出下载。
- **声明式驱动**：太守民情、战后民风、军帐夜话、动态战报与列传尾声一律通过配置表查表驱动，严禁在 `src/scenes/` 中写按特定城池/武将 ID 硬编码的 `if/else`。
- **存档无损兼容**：所有新增 `TSG.Game.state` 字段必须在 `TSG.Save.normalize()` 中补齐默认值，旧存档 100% 可读。
- **严禁越界（黑名单红线）**：禁止引入年代四季变色、史官野史双轨、宣纸噪点暗纹、战场环境粒子、天时全局滤镜、朝堂屏风篆印或太守战斗属性加成。

## 2. 子任务 P3-1：叙事与文本核心升级包

### 2.1 数据结构契约（`TSG.Game.state` & `TSG.Save.normalize()`）

- `state.governors`：`Object`（`{ [townId]: generalId }`），默认 `{}`，记录各已占领城池任命的编外太守（**零战斗属性加成**）。
- `state.dispatches`：`Array<string>`，默认 `[]`，记录已缴获并解锁的敌军密信 ID。
- `state.unitStats`：`Object`（`{ [generalId]: { battles: 0, kills: 0, dmgDealt: 0, dmgTaken: 0 } }`），默认 `{}`，用于计算单场 MVP 与通关《季汉列传》前 5 主力。

### 2.2 独立数据资产文件（新建 `src/data/story_assets.js`）

为避免存量 `src/data/story.js` 过度膨胀，新建 `src/data/story_assets.js`（在 `index.html` 中紧随 `story.js` 同步加载），完整录入《P3-1 叙事与剧情内容资产包》中的 9 组数据表：


- `TSG.CHAPTER_CARDS`（Ch 0\~9 竖排古卷标题卡）
- `TSG.HIST_NOTES`（6 大战役 `[史注]` 正史/演义双视角批注）
- `TSG.ENEMY_DISPATCHES`（6 封战利品敌军密信/塘报）
- `TSG.BATTLE_DUEL_LINES`（核心战役阵前交锋与关键剧情杀，含 `requireParty` 校验字段）
- `TSG.GOVERNOR_FLAVOR`（20 名核心武将 + 默认太守民情对话）
- `TSG.CAMP_TALKS`（12 核心将 × 3 状态军帐夜话）
- `TSG.TOWN_AFTERMATH_LINES`（3 类地域 × 2 种声望/史官倾向战后民情）
- `TSG.CHRONICLE_TEMPLATES`（6 类战局春秋笔法动态实录模板）
- `TSG.EPILOGUE_BIOS`（15 名将专属列传 + 4 套通用职能兜底模板）

### 2.3 核心功能与渲染规格

- **文本排版规范与极简 3 色语义着色（`src/engine/renderer.js`）**：
    - 在通用富文本绘制函数中支持极简内联标记（仅限 3 色，严禁五颜六色）：
        - `{g:文本}` → 暗金 `#C8A252`（武将名 / 重要地名）
        - `{p:文本}` → 青玉 `#5A8F7B`（正面状态 / 仁德增益）
        - `{r:文本}` → 朱砂 `#B83B2A`（危机 / 减益 / 敌军名）
    - 保持单屏对话框 ≤ 45 字、每句 ≤ 20 字的排版安全区。
- **章节开篇"竖排古卷"过场标题卡**：
    - 每次 `state.chapterIdx` 推进进入新章节时，播放 `2.0s` 墨黑底竖排古卷标题卡（右侧纪年 + 中央大号暗金章回名 + 左侧小号史评），支持按任意键/点击跳过，同步触发一声低沉战鼓音效。
- **史官竹简 `[H]` 终极体与专属竹片皮肤（独立模块 `src/scenes/chronicle_ui.js`）**：
    - **竹片卷轴皮肤**：将 `[H]` 界面改造为竖向拼接竹片视觉风格（深褐墨底 `#161411` + 暗金竖向竹节分隔线 + 朱砂红泥印鉴），清晰区别于普通军务菜单，不使用噪点暗纹。
    - **动态战报实录**：每次攻城/Boss 战结束时，从 `state.unitStats` 计算本场 MVP，结合回合数、剩余兵力%、阵型与是否携带 `underdogActive`，按 `TSG.CHRONICLE_TEMPLATES` 自动生成春秋笔法实录写入史官卷宗。
    - **`[史注]` 角标与敌军密信页签**：若某战役在 `TSG.HIST_NOTES` 有配置，条目标题右侧显示暗金 `[史注]` 按钮，点击弹出正史/演义对比卡；竹简顶部新增 `[密信]` 页签，集中阅览已缴获的 `state.dispatches`。
- **阵前交锋与关键剧情杀**：
    - 进入攻城/Boss 战时，查表 `TSG.BATTLE_DUEL_LINES` 并严格校验 `requireParty`（要求武将必须在当前出战阵中）与 `chapterIdx`；严格遵守整场最多触发 2 次台词（开战 1 次 + 半血变阵 1 次）。
    - 官渡战若满足条件（`guanyu` 在队），触发颜良剧情杀演出（1 次专属台词 + 首回合强制重创/斩杀颜良节点）。
- **城池生态：编外太守、战后民情与军帐夜话（`src/scenes/town_walk.js`）**：
    - **编外太守**：在已占领城池的军务菜单新增"委任太守"，仅可从 `state.reserves`（编外武将）中选任 1 人写入 `state.governors[townId]`（调回主力队时自动卸任）；**零战斗属性加成**。
    - **动态百姓对话**：城内百姓 NPC 优先展示当前太守的 `TSG.GOVERNOR_FLAVOR` 吐槽（若有太守），其余 NPC 按该城地域分类 + 玩家仁德声望/史官倾向，从 `TSG.TOWN_AFTERMATH_LINES` 读取战后民情。
    - **军帐夜话**：城内同伴对话按当前 `state.underdogActive`（哀兵）→ `state.hubris >= 60`（骄心）→ 常态休整的优先级，查表 `TSG.CAMP_TALKS` 并强制校验在队状态。
- **通关终局：《季汉列传》与战史长卷图导出**：
    - 通关 Ch 9 建业后，按 `state.unitStats` 综合评分抓取前 5 名出战武将，从 `TSG.EPILOGUE_BIOS`（无专属则按职能自动兜底）生成专属个人列传页。
    - 结局页底部提供 `[保存《季汉本纪》战史长卷]` 按钮：用独立离屏 Canvas（宽 `720px`，高度按条目自适应）绘制纯程序化竖版竹简长图（含通关谥评、前 5 名将列传、全 10 章史官动态实录与朱砂落款印），通过 `toDataURL('image/png')` 触发本地下载。

### 2.4 主线嵌入式支线快照钩子（独立轻量模块 `src/engine/branch.js`）

- **定位**：支持在 Ch 3 / Ch 4\~5 / Ch 6 / Ch 8 主线节点直接嵌入《白马与独行》《江东平越》《南中攻心》《陇右孤军》4 条短支线，无需新增大地图或改变 24 城结构。
- **数据结构契约（`TSG.Game.state` & `TSG.Save.normalize()`）**：
    - `state.branchSnapshot`：`Object | null`，默认 `null`，暂存进入支线前的 `{ party, reserves, strategistId, gold }` 快照。
    - `state.completedBranches`：`Array<string>`，默认 `[]`，记录已完成的支线 ID（防重复触发）。
- **核心生命周期 API（`window.TSG.Branch`）**：
    - **1.** `start(branchId)`：读取 `TSG.BRANCHES[branchId]` 配置；若未完成则将当前主力阵容深拷贝存入 `state.branchSnapshot`，临时替换为配置指定的历史小队（2\~3 人，附带预设等级与装备，不写入主力成长），按序播放开篇对白并拉起 1\~2 场指定 `bgType` 战斗。
    - **2.** `finish(branchId, won)`：无论胜负（或战败允许重打/跳过）退出支线时，强制从 `state.branchSnapshot` 100% 恢复玩家原阵容并置空快照；通关后写入 `state.completedBranches`，自动解锁该支线对应的 `[密信]` 与 `[史注]`，发放少量军资奖励，无缝回流主线。
- **硬约束**：支线内严禁增减主力武将经验、严禁触发主力 `hubris`（骄心值）或 `injuredIds`（负伤），彻底杜绝污染主线平衡。
- **支线快照防软锁兜底（`TSG.Branch.recoverIfCorrupted()`）**：
    - 每次读档或切换回大地图场景时，校验若 `state.branchSnapshot !== null` 且当前并不处于支线战斗会话内，自动触发无损恢复并清空快照，彻底杜绝因意外刷新浏览器或关闭窗口导致玩家主力阵容永久丢失。
    - 若 `state.party` 异常为空，强制从 `state.reserves` 中按原顺序补齐前 5 名武将。
- **新增美术资产命名对齐（`assets/portraits/<id>.jpg`）**：补充 `zhangliao`、`zhugejin`、`luxun`、`lumeng`、`xiahouba`、`guohuai`、`menghuo`、`tianyu`、`dengai`、`lukang`、`wudang`、`qiangdi` 12 组立绘与战斗精灵 ID，缺图自动降级。

### 2.5 轻量级可收集武将池与《季汉将录》图鉴（独立子任务 `P3-4`）

- **核心设计目标**：保留原版海量收将的收集乐趣，但不为凑数武将硬写小传或画专属立绘，避免开发周期膨胀。
- **双层武将池契约（新建 `src/data/roster_ext.js`）**：
    - **核心层（60 组）**：现有完整 40×40 立绘、32×32 战斗小人、专属小传（`TSG.CHARACTER_BIOS`）及专属台词的人物保持不变。
    - **收集层（60\~80 名轻量在野/敌军武将）**：仅配置 `{ id, name, faction, weaponType, atk, def, int, spd, genericTraitId }`，**无小传、无专属立绘**（头像自动使用程序化像素/阵营徽记兜底）。
- **数据结构契约（`TSG.Game.state` & `TSG.Save.normalize()`）**：
    - `state.collectedIds`：`Array<string>`，默认 `[]`，记录本局已收编并点亮图鉴的全部武将 ID（核心层 + 收集层）。
- **无痛收编途径（告别玄学与 Bug）**：
    - **1. 酒馆拜访招募**：各已占领城池酒馆随章节解锁对应在野轻量武将，消耗少量黄金即可直接入编成所。
    - **2. 攻城战后劝降**：攻克据点后，若本场敌军包含未收集武将，按当前声望概率弹出极简单行劝降提示（`仁德声望越高，劝降成功率越高`），确认后直接入 `state.reserves` 并点亮 `state.collectedIds`。
- **《季汉将录》图鉴界面**：在 `[H]` 史官竹简顶部新增 `[将录]` 页签，顶部显示简洁收集进度 `已收编 X / Y`，网格展示已收集名将（核心将可点击查看正史小传与立绘，轻量将仅显示姓名、五维与兵种标签）。

## 3. 子任务 P3-2：大地图、地宫探索与像素美术统一

### 3.1 数据结构契约（`TSG.Game.state` & `TSG.Save.normalize()`）

- `state.exploredWorld`：`Array<string>`（以 `4×4` 区块粒度压缩存储，如 `"12,8"`），默认 `[]`，用于大地图战争迷雾持久化。
- `state.exploredDungeon`：`Object`（`{ [dungeonId_floor]: Array<string> }`），默认 `{}`，用于地宫迷雾记录。

### 3.2 大地图自然切割、五区色温与据点表现（`src/data/maps.js`、`src/scenes/world.js`、`src/engine/renderer.js`）

- **天然地理版图切割**：
    - 在不改变 `140×100` 矩阵坐标体系及 24 据点连通性的前提下，于 `maps.js` 边缘与区域交界处补齐不可通行的连绵山脉（秦岭/大巴山/太行）、长江与黄河主干水系及东海海域，将规整大长方形切割出巴蜀盆地、关中咽喉、荆楚水网与江东轮廓。
    - 保持 `checkMapCoordinates()` 静态巡检 100% 通过（0 宝箱/据点卡死或长在树上）。
- **五区域"古舆图"低饱和色温分区**：
    - 渲染器根据大地图区块所属州郡，为平地/草地/林地/山地应用 5 套低饱和复古色板：
        - 北疆（幽/冀）：冷灰枯黄
        - 中原（司/豫/徐）：赭石土黄
        - 荆楚（荆）：深黛水绿
        - 巴蜀（益/汉中）：苍翠峻岭
        - 江东（扬）：青灰水乡
    - 未探索区域叠加半透明深墨迷雾（`rgba(14, 13, 12, 0.55)`），玩家行军自动揭开周围 `6` 格半径。
- **24 座据点三级轮廓与易帜动态**：
    - 在 `maps.js` 为据点配置 `tier: 'village' | 'city' | 'pass'`（村寨 / 重镇 / 雄关），绘制 3 种辨识度清晰的像素建筑轮廓。|---|帧低频微动，每 `0.6s` 切 1 帧，克制不花哨）。
- **`[Tab]` 微缩地图势力版图动态着色**：
    - 按 `state.townOwners` 实时为各城池周围势力范围染上半透明蜀（暗红金）/ 魏（深靛青）/ 吴（墨绿）色块，直观反馈季汉疆域扩张。

### 3.3 探索体验升级：地宫火把迷雾、驿站传送与遇敌减负（`src/scenes/dungeon.js`、`src/scenes/world.js`）

- **地宫火把视野与战争迷雾**：
    - 24×18 地宫引入三态视野：
        - 玩家当前周围半径 `3.5` 格（曼哈顿/欧氏距离）为**火把明亮区**（100% 可见，含怪物与宝箱）；
        - 已探索但离开视野的区域为**暗影记忆区**（仅显示地形轮廓，压暗 `65%`，隐藏动态怪物）；
        - 未探索区域为**纯墨黑迷雾**（彻底解决"一屏看懂无探索感"的问题）。
- **已占领城池"驿站快速传送"**：
    - 在大地图按 `[T]` 或在已占领城池内选择"驿站"，弹出已占领城池列表（接入 `TSG.UIHitbox` 鼠标点选），免费/极低成本一键传送至任意已占领城池门口。
- **野外遇敌预警条与低级怪自动碾压**：
    - 大地图顶栏右侧增加极简步数警戒条（绿 → 暗金 → 朱砂），直观提示即将遇敌，告别无征兆暗雷。
    - 野外遇敌触发时，若敌军平均等级低于我方出战平均等级 `>= 5` 级，弹出极简快捷条：`[Space/点击] 铁骑碾压（免战直接获 80% 经验与黄金）` / `[Esc] 正常交战`。
- **隐藏要素弱提示（拒绝盲撞贴墙）**：
    - 全地图及地宫中的隐藏秘宝或密信残卷位置，在靠近 `3` 格内时地表呈现极微弱的暗金像素星点闪烁（每 `1.2s` 闪 1 帧）；或在对应城池百姓/酒馆传闻中给出方位线索，不逼迫玩家无提示贴墙按空格。

### 3.4 像素立绘与粗糙复古背景资产管线（`src/engine/assets.js`、`src/scenes/main.js`、`src/engine/battle.js`）

- **全军 40×40 粗颗粒像素立绘与新角色 ID 命名约定**：沿用现有 `assets/portraits/<id>.jpg` 异步加载与 `24×24` 像素头像自动降级管线，不改动核心加载架构；新增支线及剧情角色 ID 统一按小写拼音/专属标识命名（`zhangliao`、`zhugejin`、`luxun`、`lumeng`、`xiahouba`、`guohuai`、`menghuo`、`tianyu`、`dengai`、`lukang`、`wudang`、`qiangdi`），图片缺失时自动降级至程序化色块/像素头像。
- **标题主视觉与场景战场背景加载（100% 兼容 `file://` 与缺图降级）**：
    - 扩展 `TSG.Assets` 预加载以下可选背景位图（采用 `imageSmoothingEnabled = false` 最近邻绘制，保留粗颗粒像素质感）：
        - `title_main` → `assets/bg/title_main.jpg`（标题画面主视觉，上方居中留白区域渲染游戏标题）
        - `battle_siege` → `assets/bg/battle_siege.jpg`
        - `battle_cave` → `assets/bg/battle_cave.jpg`
        - `battle_plain` → `assets/bg/battle_plain.jpg`
        - `battle_forest` → `assets/bg/battle_forest.jpg`
        - `battle_mountain` → `assets/bg/battle_mountain.jpg`
        - `battle_water` → `assets/bg/battle_water.jpg`
    - **静默降级铁律**：若任意 `.jpg` 尚未放入 `assets/bg/` 或加载失败，自动无缝回退至现有 Canvas 程序化绘制场景背景，零报错。

## 4. 文件变更清单与加载顺序

- **新增文件**：
    - `src/data/story_assets.js`（P3-1 全量 9 组叙事配置数据表）
    - `src/scenes/chronicle_ui.js`（P3-1 史官竹片皮肤、`[史注]` 弹窗、密信页签、通关列传与长卷图离屏导出）
    - `src/engine/branch.js`（P3-1 主线嵌入式短支线快照钩子、`TSG.Branch` 生命周期 API 与防污染恢复）
    - `src/data/roster_ext.js`（P3-4 扩展收集层武将基础配置表）
- **修改模块清单**：
    - `index.html`（按序同步引入 `story_assets.js`、`roster_ext.js`、`branch.js` 与 `chronicle_ui.js`）
    - `src/engine/save.js`（`normalize()` 补齐 `governors`、`dispatches`、`unitStats`、`collectedIds`、`branchSnapshot`、`completedBranches`、`exploredWorld`、`exploredDungeon`）
    - `src/engine/renderer.js`（极简 3 色语义着色、章节古卷标题卡、五区古舆图色温、三级据点与易帜、微缩地图势力着色、地宫三态火把迷雾）
    - `src/engine/assets.js`（新增 `assets/bg/*.jpg` 可选预加载与最近邻像素绘制支持）
    - `src/engine/battle.js`（记录 `unitStats`、动态战报生成、阵前交锋与官渡剧情杀、场景位图背景优先渲染与降级）
    - `src/scenes/town_walk.js`（编外太守委任、动态太守/战后民情、军帐夜话联动骄心与哀兵）
    - `src/scenes/world.js` & `src/scenes/dungeon.js`（大地图迷雾记录、驿站快速传送、遇敌预警条与低级碾压、地宫火把视野更新）
    - `src/data/maps.js`（山脉/水系地理切割、24 据点 `tier` 标注）

## 5. 分步验收标准与收尾动作

- **`P3-1` 验收**：
    - 推进章节正确播放 2 秒竖排古卷标题卡；对话富文本 3 色着色清晰且无文字重合。
    - `[H]` 史官竹简呈竖向竹片皮肤，攻城战后自动写入含真实 MVP/回合数的春秋实录；`[史注]` 与 `[密信]` 可正常阅览。
    - 委任编外太守后城内百姓对话切换，且我方战斗面板属性零变化；军帐夜话随骄心/哀兵正确切换且无时间线穿帮。
    - `TSG.Branch` 支线生命周期正常闭环：进入支线自动快照当前阵容，临时历史小队战斗胜负均能 100% 无损还原玩家原阵容，主力经验/骄心/负伤零污染，结算正确解锁 `[密信]` 与 `[史注]`。
    - 通关页正确展示前 5 主力《季汉列传》，且在 `file://` 下点击导出战史长卷图可成功下载 PNG 无跨域报错。
    - 验收通过后勾选 `P3-1` 并 `git commit`。
- **`P3-2` 验收**：
    - 大地图呈现五区古舆图色温与山脉/水系地理轮廓，攻克据点后城头易帜且 `[Tab]` 微缩地图势力色块实时更新；`node tests/sim_balance.js` 坐标巡检 0 报错。
    - 进入地宫仅可见火把周围 3.5 格，已走过区域呈暗影记忆态、未探索区全黑；驿站传送、遇敌警戒条与低级怪自动碾压均正常运作。
    - `assets/bg/` 为空时静默降级至程序化背景零报错；放入 `title_main.jpg` / `battle_*.jpg` 后以锐利像素方式正常显示。
    - 验收通过后勾选 `P3-2`，更新 `docs/CHANGELOG.md` 并 `git commit`。
- **`P3-4` 验收**：
    - 酒馆与战后劝降均能正确收编轻量级武将并点亮 `state.collectedIds`；轻量武将编入队伍及编成所正常可用且头像自动降级正常显示。
    - `[H]` 史官竹简 `[将录]` 页签正确统计并展示收集总数，核心名将与轻量武将详情弹窗区分展示无报错。
    - 验收通过后勾选 `P3-4` 并 `git commit`。


