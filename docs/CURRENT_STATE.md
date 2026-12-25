# CURRENT_STATE — 《吞食天地：三国志改》项目现状基线

> 本文档与项目根目录 `CURRENT_STATE.md` 及 Google Docs 在线协作文档保持同步，供跨平台（Gemini / Antigravity）协同架构设计与迭代使用。

## 1. 技术栈与项目目录树（最多 3 层）

- **技术栈**：原生 HTML5 Canvas（逻辑分辨率 `960×640`，内部 `1920×1280` 2× HiDPI 渲染缓冲）+ CSS3 + 零依赖原生 JavaScript（IIFE 挂载至全局 `window.TSG` 命名空间，无构建工具、无 ES Modules、无第三方运行时库）+ Web Audio API（程序化大河剧管弦/8-bit 合成器与音效）+ `localStorage` / JSON 文件导入导出存档。

```text
Game/
├── index.html                      # 唯一运行入口、顶栏快捷按钮、移动端视口与脚本加载清单
├── style.css                       # 街机外框、顶栏按钮、Toast、全屏与移动端横屏防误触样式
├── PROJECT_SPEC.md                 # 多 Agent 部门文件归属契约与红线约束
├── CURRENT_STATE.md                # 当前项目结构、状态与技术债基线（本文档）
├── assets/
│   ├── README.md                   # 本地贴图资产规范说明与待补清单
│   ├── bg/                         # 7/7 张 P0 复古背景 JPG（1440×960）
│   ├── portraits/                  # 19/24 张预加载立绘 JPG（运行时离屏量化为 40×40 像素风）
│   ├── battle/                     # 核心 6 将 2 帧透明 PNG 战斗精灵表（6/6 *_2f.png 已就位，96×48）
│   └── tiles/                      # 外部地图图块贴图扩展目录（当前仅 .keep 占位）
├── docs/
│   ├── ARCHITECTURE.md             # 早期玩法循环与分层架构说明
│   ├── CURRENT_STATE.md            # 本地 docs 同步镜像（供跨端协作归档）
│   └── classics/                   # 公版史料库（《三国志》《华阳国志》《三国演义》文本）
└── src/
    ├── config.js                   # 全局常量、键位、兵种克制、天气、阵位、职能、羁绊、武器系、章节与成就
    ├── data/
    │   ├── skills.js               # 15 项军师计策、5 大阵型、3 系×3 阶全军共享技能树
    │   ├── items.js                # 6 槽装备（含 5 系共 22 把武器）、8 种消耗品与 Tier 1~3 商店清单
    │   ├── generals.js             # 54 名武将模板、5 阶官职、4 维实战磨炼、10 项专属被动与职能映射
    │   ├── roster_ext.js           # P3-4 外延名册 TSG.ROSTER_EXT（15 人，含庞统零孤儿配对）与 [将录] 索引 TSG.Roster
    │   ├── five_passes_slice.js    # Task 001 A1_E06_FIVE_PASSES_SLICE（千里走单骑 romance 切片，乌巢 cutscene_only）
    │   ├── act1_events.js          # Task 002 data/story/acts.json 与 act1_events.json 零 fetch 运行时镜像（含 act1_cleared）
    │   ├── act2_events.js          # Task 003/004 data/story/act2_events.json 零 fetch 运行时镜像（含张飞终稿挽歌）
    │   ├── act3_events.js          # Task 004 data/story/act3_events.json 零 fetch 运行时镜像（225–234 年 5 事件）
    │   ├── act4_events.js          # Task 005 data/story/act4_events.json 零 fetch 运行时镜像（235–280 年 8 事件，含双结局与 IF 门禁）
    │   ├── dungeons.js             # 7 座 24×18 地宫地图、7 种生态标识与肉鸽词条/奇遇构建器
    │   ├── maps.js                 # 140×100 九州大地图、24 座据点配置、20 处野外秘宝与主线攻城对白
    │   ├── story.js                # 开场/尾声、军帐议事、地方志、战败复盘、羁绊短剧、战略抉择、魏吴幕间、彩蛋与史官系统
    │   └── portraits.js            # 32 张 24×24 字符色板像素头像数据
    ├── engine/
    │   ├── audio.js                # Web Audio 合成器（13 首 64 步四声道配乐、战斗高潮动态分层、40+ 音效）
    │   ├── save.js                 # 自动档+3 手动档读写、存档结构向后兼容归一化（含 activeBuffs 旧档迁移）、JSON 导入导出
    │   ├── assets.js               # Task 001/006/007 MANIFEST 零 404 清单、canonical/legacy 别名、core-6 优先分批预加载、HTTP ?v=1.0.7、64×64 像素化、onload 重绘与 _drawStats
    │   ├── storage_adapter.js      # Task 007 Phase 4 Steam 云存档薄层适配器 TSG.StorageAdapter（默认 localStorage，异常/无头内存回退）
    │   ├── steam_bridge.js         # Task 008 Phase 4/P4-2 Steamworks 20 项成就桥接层 TSG.SteamBridge（ACH_01..ACH_20，无运行时静默空操作）
    │   ├── gamepad.js              # Task 007/008 Phase 4 零依赖 Gamepad API 全场景导航闭环（探索/菜单/战斗/[H]四幕史传，支持 dt 连发）
    │   ├── story_state.js          # Task 001/003/007 StoryState（flags/if_metrics/epitaph_gallery/completedEvents/debt_to_cao）与 DeathProtocolValidator
    │   ├── story_flow.js           # Task 002–005/007 ACT_1–ACT_4 5 阶段场景流编排器（含主循环 CITY_ALIASES/findLiveEventForContext/executeLiveEvent 与安全区挽歌卡）
    │   ├── char_art_loader.js      # Task 002 / v1.0.1 核心 6 将拼豆立绘与 2 帧（idle/attack）外部精灵表加载器（characters_manifest.json 镜像）
    │   ├── sprites.js              # 图块、行走小人、12 名专属（含曹操）+通用战斗精灵、5 系武器像素叠加、2 帧外部精灵表切片与头像绘制
    │   ├── actor_anim.js           # P1/SPEC_11 4 向步行步态与战斗 7 态姿态机（含 5 系武器跟随与 80ms 柔和受击）
    │   ├── battle_vfx.js           # P4/SPEC_06 克制像素帧 6 系计策与命中/格挡/弹道特效（零霓虹零全屏闪）
    │   ├── renderer.js             # 低饱和古风色板 TSG.UI_PALETTE、两阶段 TSG.UIHitbox（44px 兜底无抢占）、漆金 UI、6 战场背景、7 地宫生态
    │   ├── touch.js                # 移动端 H5 触控适配 TSG.Touch（竖屏提示、虚拟 D-Pad、双圆钮、[捷] 胶囊、拖动滚轮）
    │   ├── buffs.js                # 统一 Buff 调度层 TSG.Buffs 与 TSG.BUFF_DEFS（地宫词条/史官润色/战略抉择/军令/风物补给）
    │   └── battle.js               # 回合制战斗引擎（场景背景强绑定、回复百分比上限、词条大减法、台词硬节流、4 处 Buff 钩子）
    └── scenes/
        ├── town.js                 # 城池菜单交互（全子菜单支持 TSG.UIHitbox 鼠标点选/悬停/右键返回/滚轮，含「军令与补给」）
        ├── town_walk.js            # 4 类 22×16 城内步行探索、NPC 地方志与军帐同伴对话（含时间线校验）
        ├── dungeon.js              # 1~3 层轻度肉鸽地宫探索、石碑选词条/转咒、奇遇与祭坛 Boss 结算（强制 cave 背景，对话已接入 resolveSpeaker）
        ├── world.js                # 大地图平滑卷轴移动、野外遇敌、拾取秘宝、主菜单、状态/成就面板、常驻军令/补给角标
        └── main.js                 # 主循环、HiDPI 画布与逻辑坐标换算、startNewGame 统一归一化、设置、史官竹简与彩蛋
tests/
├── sim_balance.js                  # 零依赖 Node.js vm 无头战斗平衡回归脚本与静态坐标巡检
└── reports/balance_latest.csv      # 全 10 章 × 3 难度模拟回归报告
```

---

## 2. 已实现的功能模块清单

| 功能模块 | 状态 | 所在文件与说明 |
| --- | --- | --- |
| 九州大地图与 10 章主线推进 | 完整 | `maps.js`, `world.js`, `main.js`：`140×100` 地图、24 据点、咽喉关隘解锁、微缩地图 `[Tab]`、20 处野外秘宝 |
| 城内步行与城池军务系统 | 完整 | `town_walk.js`, `town.js`：4 套城池布局、宿屋回满与净咒、商店/锻造、6 槽装备、前中后编队换位、官职晋升、隐藏名将寻访 |
| 回合制战术战斗核心 | 完整 | `battle.js`：逐将下令/全军快捷双模式、前2/中1/后2阵位、6 大职能、5 兵种克制、5 系武器机制、4 动态天气、全军士气条 |
| 历史羁绊与武将战术被动 | 完整 | `config.js`, `generals.js`, `battle.js`：7 大既有羁绊 + 6 组 2~3 人微羁绊、10 名核心武将专属战术被动及 10 名军师专属特质 `STRATEGIST_TRAITS` |
| Boss 专属机制与战中演出 | 完整 | `battle.js`, `renderer.js`：张角/吕布/周瑜/司马懿/司马炎 5 套独立机制与半血变阵、8 场战中剧情事件、Cut-in 横幅、命中顿帧、战报 `[L]` |
| 轻度肉鸽地宫探索 | 完整 | `dungeons.js`, `dungeon.js`：7 座 `24×18` 差异化生态地宫、1~3 层深入抉择、石碑 3 选 1 混合词条/转咒、4 类奇遇、跨战 3 槽 `caveEffects`、破坛削弱守军 15% |
| 多维养成与成就系统 | 完整 | `skills.js`, `generals.js`, `config.js`：等级成长、全军 3 系×3 阶技能树、5 阶官职、4 维实战磨炼（斩敌/受击/先手/施计）、20 项成就奖励 |
| 历史叙事、双线抉择与全景幕间 | 完整 | `story.js`, `maps.js`, `main.js`：10 章正史风攻城对白、5 大战役战前双线战略抉择、8 组羁绊短剧、6 幕魏/吴/晋双人立绘朝堂幕间剧 |
| 动态史官系统与通关现代彩蛋 | 完整 | `story.js`, `main.js`：`[H]`《季汉本纪·史官竹简》（攻城实录、直书不讳 vs 润色粉饰及春秋夹注、动态谥评）+ 通关后《武侯的现代锦囊》4 选项彩蛋 |
| 大河剧程序化音频系统 | 完整 | `audio.js`：13 首 64 步四声道曲目、战斗高潮铜管/太鼓动态分层 `setIntensity`、40+ 差异化音效、10% 步进音量与静音控制 |
| 存档管理、难度与系统设置 | 完整 | `save.js`, `main.js`：自动档 + 3 手动档兼容迁移、普通/军师/史诗三档难度、1x/2x 变速、全屏切换、JSON 备份导出/导入 |
| 40×40 复古像素化立绘管线 | 半成品 | `assets.js`, `portraits.js`：已接入 12 张核心角色 JPG 离屏 40×40 像素化立绘；余下名将（如姜维、黄忠、马超、吕布）暂自动回退至 24×24 字符像素头像（共 32 张独立像素头像） |
| 鼠标点击交互 | 已升级 | `renderer.js`, `main.js`, `town.js`, `battle.js`：引入帧级 `TSG.UIHitbox` 注册表，标题/设置/史官/战斗及全部城池子菜单均支持鼠标点击、悬停高亮、右键返回与滚轮翻页 |
| 常驻跨战军营/行军正面 Buff | 已完成 | `buffs.js`, `town.js`, `world.js`, `battle.js`：基于 `TSG.Buffs` 实现 4 项免费常驻出征军令与 4 项 5 战名城风物补给 |
| 统一 Buff 调度层与开局归一化 | 已完成 | `buffs.js`, `save.js`, `main.js`, `battle.js`：`activeBuffs` 统一存储与旧存档无损迁移，`startNewGame()` 接入 `TSG.Save.normalize()` |
| 外部精灵/图块贴图目录 | 部分就绪 (v1.0.1) | `assets/battle/` 已落盘核心 6 将 2 帧透明 PNG 精灵表（`liubei_2f` / `guanyu_2f` / `zhangfei_2f` / `zhaoyun_2f` / `caocao_2f` / `zhugeliang_2f.png`，`96×48`），已接入 `MANIFEST.battle`、`characters_manifest.json`、`char_art_loader.js` 与 `sprites.js`；余下 58 张战斗精灵与 `assets/tiles/` 仍走内置像素矩阵回退 |
| 骄兵必败 / 哀兵必胜动态循环 | 已完成 | `buffs.js`, `save.js`, `story.js`, `battle.js`, `world.js`：显性刻度 `hubris (0..100)`、轻敌/骄兵阈值惩罚、史官直书与军纪令泄压、攻城战败重开触发 `aibing_bisheng` |
| 战斗 UI 重构与克制微演出 | 已完成 | `battle.js`, `renderer.js`, `world.js`, `main.js`：双栏计策网格、`[R]` 重复上回合指令、悬停预览、攻城战前情报与 `[Q]` 换阵、血条缓降、`hitFlashTimer` 闪白、低饱和 6 系像素动画 |
| 策略深度与武将轮换体系 | 已完成 | `skills.js`, `generals.js`, `config.js`, `save.js`, `battle.js`, `town.js`, `town_walk.js`：9 节点机制化技能树、军师特质 `STRATEGIST_TRAITS`、6 组微羁绊、后备 60% 经验共享与战后 `[伤]` 轮换机制 |
| 叙事与文本核心升级包（P3-1） | 已完成 | `story_assets.js`, `chronicle_ui.js`, `branch.js`, `renderer.js`, `battle.js`, `town.js`, `town_walk.js`, `main.js`：3 色富文本、2s 竖排古卷章节卡、竹简 `[本纪]/[密信]/[史注]`、离屏战史长卷导出、`TSG.Branch` 支线快照隔离、编外太守/战后民情/动态夜话与官渡剧情杀 |
| 大地图、地宫探索与像素美术统一（P3-2） | 已完成 | `maps.js`, `renderer.js`, `world.js`, `dungeon.js`, `town.js`, `town_walk.js`, `assets.js`, `save.js`, `main.js`：自然山河切割、五区古舆图色温、三级据点 `fortTier` 易帜、微缩地图势力版图、4×4 大地图迷雾与地宫三态火把视野、`[T]` 驿站传送、遇敌警戒条、低级怪自动碾压、24 立绘 ID 与 `assets/bg/*.jpg` 静默降级管线 |
| 音频基础打磨包（P3-3） | 已完成 | `audio.js`, `battle.js`, `config.js`, `save.js`, `main.js`, `chronicle_ui.js`, `world.js`, `town.js`, `town_walk.js`：防疲劳低通+压限母线、BGM/SFX 分轨音量与 `tsg_audio_prefs` 持久化、`0.45s` Crossfade、Lyria 3 双音源静默降级、`chronicle` 古琴留白专曲、古典器物 UI 音效与 5 系武器命中音效 |
| 移动端 H5 触控可测性（P3.5 + P0 热修） | 已完成 | `touch.js`, `index.html`, `style.css`, `renderer.js`, `main.js`：桌面零回归、竖屏提示、探索态 D-Pad/双圆钮、`[捷]` 胶囊、黑边坐标反算、两阶段 `UIHitbox` 无抢占、防穿透/防卡键、史册单指滑动与无键盘场景点击（`bb64df1`） |
| 全 10 章新系统平衡回归测试 | 已完成 (P3-4 / Task 007) | `config.js`, `battle.js`, `tests/sim_balance.js`：声明式分段与逐章调参落地；当前 `--runs=30 --seed=42` 为 `normal 18/18 (100.00%)`、`strategist 14/18 (4 WARN)`、`epic 14/18 (4 WARN, 0 ALERT)`、`0 BOSS_PHASE_SKIP / 0 timeout / 0 coord errors` |
| 短支线入口挂载与外延名册 `[将录]` | 已完成 (P3-4) | `story_assets.js`, `branch.js`, `town.js`, `world.js`, `roster_ext.js`, `chronicle_ui.js`, `save.js`：4 段短支线挂载城池/战前入口，新增 14 人外延名册与史官竹简第 3 页签 `[将录]` |
| 全角色 4 向步态/战斗姿态与立绘审计（P1） | 已完成 | `actor_anim.js`, `assets.js`, `sprites.js`, `renderer.js`, `battle.js`, `world.js`, `town_walk.js`, `dungeon.js`：4 向步态与兵种微特征、`idle/advance/attack/cast/hurt/guard/ko` 7 态、5 系武器跟随、80ms 宣纸米白受击与 `getPortraitAudit()`（`e18b025`） |
| 开局 3 屏史期导语与章节史期摘要（P2） | 已完成 | `story_assets.js`, `main.js`, `renderer.js`, `world.js`, `chronicle_ui.js`：`TSG.PROLOGUE_BRIEF`、`TSG.getChapterEraSummary()`、可跳过导语页、大地图可折叠 `[史期]` 条、攻城战前情报与 `[H]` 竹简史期信息带（`2274bce`） |
| 音频打磨与巡检补强（P3） | 已完成 | `audio.js`：`unlock()` 首次交互保底起播 BGM、`ui_confirm` 4ms 起音包络对齐 `SPEC_07` 与只读 `getAudioAudit()`（`54af9f4`） |
| Task 001 移动端启动解耦、`PointerEvent` 与贴图零 404 配对 | 已完成 | `main.js`, `touch.js`, `renderer.js`, `assets.js`, `roster_ext.js`, `world.js`, `style.css`, `index.html`：修复 `prologueBrief` `update()` 致命报错、首帧与资源加载解耦、`try/catch + unhandledrejection` 兜底按钮、统一 `PointerEvent` + `getBoundingClientRect()/DPR` (`0px` 误差) + `>=44px` 热区、`100dvh + safe-area` 非阻断竖屏提示；`MANIFEST` 登记 `7/7` 背景 + `19/19` 立绘 JPG（补录 `pangtong` 清零孤儿，5 `pendingPortraits` 零 404 盲探） |
| Task 002 ACT_1 剧情场景流、核心 6 将加载器与 4 类城池生态 | 已完成 (v1.0.1 补齐 6 表) | `data/story/*.json`, `act1_events.js`, `story_flow.js`, `data/assets/characters_manifest.json`, `char_art_loader.js`, `assets/battle/*_2f.png`, `tools/build_core6_spritesheets.js`, `maps.js`, `town_walk.js`, `tests/verify_002_story_art_city_visuals.js`：7 项 ACT_1 事件全通 5 阶段流、核心 6 将 `96×48` 2 帧外部战斗精灵表全通且缺图静默回退、全部 28 座城池映射 4 类差异化生态与地标（未映射回退 `north_plains`）；6 首 BGM 与余下 5 张 P1 立绘暂缓 |
| Task 003 ACT_2 剧情衔接、三段挽歌校验与城池生态延续 | 已完成 (v1.0.2/v1.0.3 终稿) | `data/story/act2_events.json`, `act2_events.js`, `acts.json`, `story_state.js`, `story_flow.js`, `maps.js`, `tests/verify_003_act2_story_wiring.js`：10 项 ACT_2 事件衔接 `act1_cleared`→`act2_cleared`（含 `rising_water`、`ma_chao_distrust`、`yi_acquired`、关家 3 卡队列）；Task 004 已补齐 `A2_E09_DEATH_ZHANG_FEI` 终稿三段式挽歌并清零 `patch_pending_epitaph` 警告 |
| Task 004 ACT_3 剧情衔接、赵云/诸葛亮终稿挽歌与 `*_2f.png` 实机接线 | 已完成 (v1.0.3) | `data/story/act3_events.json`, `act3_events.js`, `acts.json`, `story_flow.js`, `maps.js`, `sprites.js`, `main.js`, `tests/verify_004_act3_story_wiring.js`：5 项 ACT_3 事件衔接 `act2_cleared`→`act3_cleared`（南中安辑/街亭之裂/赵云终稿挽歌/木牛流马交接/五丈原落幕），ACT_2 & ACT_3 零 `patch_pending_epitaph` 警告，`390×844`/`375×667`/`960×640` 安全区零重叠；`Sprites.drawBattle` 自动解析 `*_2f` 且 `main.js` 回调启动 `preloadCore6()` |
| Task 005 ACT_4 剧情衔接、IF 硬判据双结局路由与全 4 幕完结 | 已完成 (v1.0.4) | `data/story/act4_events.json`, `act4_events.js`, `acts.json`, `story_flow.js`, `maps.js`, `tests/verify_005_act4_story_wiring.js`：8 项 ACT_4 事件衔接 `act3_cleared`→正史/IF 双结局与双线完本彩蛋 `meta_complete`；`evaluateAct4IfGate()` 实现 `IF_C1_COURT / IF_C2_LOGISTICS / IF_C3_VETERANS` 确定性求值与 `forbids_flags` 互斥路由；5 张挽歌安全区渲染通过；7 座城池生态映射完成；`ACT_1–ACT_4` 全 4 幕 `ready`；6 首 BGM 与余下 5 张 P1 立绘维持暂缓 |
| Task 006 线上资产根因修复、子路径 200 验证与 Steam 就绪审计 | 已完成 (v1.0.5) | `assets.js`, `char_art_loader.js`, `sprites.js`, `dungeon.js`, `index.html`, `main.js`, `tests/verify_006_live_assets_and_steam_prep.js`：补齐 canonical/legacy 别名映射、core-6 `*_2f.png` 优先预加载与共享缓存（零重复下载）、HTTP-only `?v=1.0.5` 缓存穿透（`file://` 跳过）、地宫 `resolveSpeaker()`、`battle2f` 审计与 `?debug=assets` 可选条；`/tsg-sanguozhi-gai/` 子路径实测 `32/32 HTTP 200`；Phase 4 Steam 只读清单已出 |
| Task 007 实机立绘/`*_2f` 链路收口、`StoryFlow` 接入主循环、徐州微调与 Steam 底座 | 已完成 (v1.0.6) | `assets.js`, `sprites.js`, `renderer.js`, `story_state.js`, `story_flow.js`, `storage_adapter.js`, `gamepad.js`, `save.js`, `audio.js`, `config.js`, `world.js`, `town.js`, `chronicle_ui.js`, `main.js`, `index.html`, `tests/verify_007_live_loop_and_steam_base.js`：`TSG_ASSET_VERSION = '1.0.7'`、`64×64` 像素化、`onload` 自动重绘、`drawBattle` 去 `!flash` 拦截（core-6 零回退）；`ACT_1–ACT_4` 接入主循环与 `[H]` `［史传］` 页签并持久化 `completedEvents`；`xuzhou [epic/basic]` 收敛至 `40.00% PASS`（54 组 0 ALERT）；`TSG.StorageAdapter` 与 `TSG.Gamepad` 就绪，未加打包依赖 |
| Task 008 Steam 合规清单、`SteamBridge`、手柄全闭环与打包指引 | 已完成 (v1.0.7) | `docs/STEAM_COMPLIANCE.md`, `docs/STEAM_PACKAGING_GUIDE.md`, `src/engine/steam_bridge.js`, `src/engine/gamepad.js`, `src/scenes/chronicle_ui.js`, `src/config.js`, `src/scenes/main.js`, `index.html`, `tests/verify_008_steam_prep.js`：声明式 `TSG.BRAND` 更名映射与 6 组冻结存档 Key + Steam AI 披露核对表；`TSG.SteamBridge` 1:1 映射 20 项成就至 `ACH_01`–`ACH_20`（无运行时静默空操作，接入 `checkAchievements`/`loadState`）；`TSG.Gamepad` 覆盖大地图/城池菜单/战斗指令/`[H]` 史官竹简与四幕史传页签；外部目录 Electron 与 `StorageAdapter` 切换指引就绪；仓库零依赖未变，6 BGM 与 5 P1 立绘维持暂缓 |
| Task 009 全 4 幕多节拍剧本、`on_battle_open` 对白钩子与交互简化 | 已完成 (v1.0.8) | `data/story/act1..4_events.json`, `src/data/act1..4_events.js`, `src/engine/story_flow.js`, `src/engine/battle.js`, `src/scenes/town.js`, `src/scenes/town_walk.js`, `src/scenes/world.js`, `src/scenes/main.js`, `src/engine/save.js`, `src/engine/gamepad.js`, `tests/verify_009_full_script_and_inbattle_dialogue.js`：30 事件扩至 264 节拍（含 11 处 `on_battle_open` 交锋与 HD 立绘先背景后对白锁定推进）；移除城池「铁匠铺强化」「军令与补给」与战后 `siegeReward` 三选一；同步 Gemini 15 张像素立绘与核心 6 将 `*_2f.png`（`bcc3f73`, `v1.0.8`） |
| Task 010 后期高难基建与全流程稳定性攻坚 | 已完成待审 (`feat/agy-task10-hardcore`, `v1.0.9`) | `storage_adapter.js`, `save.js`, `story_flow.js`, `dungeon.js`, `town_walk.js`, `world.js`, `main.js`, `style.css`, `assets.js`, `index.html`, `desktop/`, `tools/build_desktop.{js,ps1}`, `tests/e2e_playthrough_bot.js`, `tests/verify_010_*.js`：14/14 测试全绿、`softLocks: 0`、IF 三硬判据/多结局严格互斥、存档容错与配额修复、6 孤立门修复与分阶火把光照、1080p/2K/4K 整数倍像素缩放、Electron/NW.js 暂存打包脚本、4 张新像素立绘（`pangtong/lumeng/guohuai/dengai`，`v1.0.9` 零 404） |
| Task 011 全量视听素材管线与 6 文件文案扫描器 | 已完成待审 (`feat/agy-task11-asset-pipeline`, `v1.0.10`) | `assets.js`, `audio.js`, `tools/export_asset_matrix.js`, `tools/process_portraits.js`, `tools/process_sprites_2f.js`, `tools/scan_text_audit.js`, `preview/asset_review.html`, `docs/ASSET_PRODUCTION_MATRIX.csv`, `tests/reports/text_audit_latest.json`, `tests/verify_011_asset_pipeline.js`：CATALOG 扩容（67 立绘/36 精灵/12 背景/8 BGM）零 404、双离线洗图脚本自测通过、4 页签 `file://` 验收墙、6 文件只读扫描检出 34 条（P0=16/P1=18，`act1..4` P0=0）、15/15 测试全绿 |
| Task 001 `StoryState`、`death_protocol` 校验器与五关切片 | 已完成 | `story_state.js`, `five_passes_slice.js`, `save.js`, `tests/verify_001_p0_mobile_and_five_passes.js`：`StoryState` 序列化接入 `Save.normalize()`、`DeathProtocolValidator` 必填/断链校验、`A1_E06_FIVE_PASSES_SLICE`（`basis: romance`，乌巢 `cutscene_only`），Win/Loss/Turn 3 存读档恢复全绿 |
| 克制像素帧策略动效收口（P4） | 已完成 | `battle_vfx.js`, `renderer.js`, `battle.js`：6 系计策 4 帧像素网格演出、斩/刺/盾挡/破甲/联携反馈与像素羽箭/符印弹道（`87ba353`） |

---

## 3. 当前核心数据结构与字段定义

### 3.1 全局存档状态 `TSG.Game.state`（`main.js` / `save.js`）
```js
{
  factionId: 'shu',                 // 固定蜀汉主角线
  difficulty: 'normal',             // 'normal' | 'strategist' | 'epic'
  chapterIdx: 0,                    // 当前章节索引 (0..9，对应 TSG.CHAPTERS)
  gold: 300,                        // 全军黄金
  sp: 20,                           // 全军共享策略点（上限由军师智力+兵书+技能树+成就决定）
  formation: 'san',                 // 当前阵型 ID ('san' | 'heyi' | 'yulin' | 'fengshi' | 'bagua')
  strategistId: 'liubei',           // 当前任命军师的武将 ID
  reputation: 0,                    // 仁德声望（影响劝降率、史官谥评等）
  hubris: 0,                        // 骄心刻度 (0..100)：>=60 轻敌，>=90 骄兵；史官直书/严明军纪令可泄压
  governors: {},                    // P3-1 编外太守映射 { [townId]: generalId }（零战斗加成）
  dispatches: [],                   // P3-1 已缴获敌军密信 ID 列表
  unitStats: {},                    // P3-1 武将生涯战绩 { [id]: { battles, kills, dmgDealt, dmgTaken } }
  branchSnapshot: null,             // P3-1 嵌入式短支线快照（退出/读档自动恢复并置空）
  completedBranches: [],            // P3-1 已完成支线 ID 列表
  rosterSeen: {},                   // P3-4 [将录] 已逢武将 ID 映射 { [id]: true }
  exploredWorld: [],                // P3-2 大地图 4×4 区块已探索列表 ["bx,by"]
  exploredDungeon: {},              // P3-2 地宫已探索格映射 { ["dungeonId_floor"]: ["x,y"] }
  skillPoints: 1,                   // 可用军略技能树点数
  unlockedNodes: { [nodeId]: true },// 已点亮的技能树节点
  party: [ General, ... ],          // 出战队伍（最多 5 人，数组下标 0..1 前锋、2 中军、3..4 后军）
  reserves: [ General, ... ],       // 编外待命武将列表
  items: { [itemId]: count },       // 消耗品背包数量映射
  gearBag: [ { id, plus }, ... ],   // 未穿戴装备背包（支持强化等级 plus）
  townOwners: { [townId]: faction },// 24 座据点当前归属阵营
  playerX: 108, playerY: 11,        // 大地图玩家当前格坐标
  taxStepsLeft: 0,                  // 税收步数冷却计数
  recruitedHidden: { [townId]: true },
  openedTreasures: { [key]: true },
  clearedDungeons: { [dungeonId]: floorCleared },
  openedDungeonChests: { [chestId]: true },
  townHiddenFound: { [key]: true },
  caveEffects: [],                  // 旧版兼容字段（normalize 时自动迁移至 activeBuffs 并清空）
  activeBuffs: [                    // 跨战/单场 Buff 唯一存储入口（P1-2 / P2-1）
    { id: 'beishui', source: 'dungeon', battlesLeft: 4, stackGroup: 'dungeon', payload: {} }
  ],
  choices: { [townId]: 'a' | 'b' }, // 5 大历史节点双线抉择记录
  seenBondBanters: { [banterId]: true },
  chronicle: {                      // 史官竹简数据
    entries: [ { townId, year, title, honestText, spinText, barbText, verdict } ],
    honest: 0, spin: 0, pendingIdx: -1, nextMoraleBonus: 0
  },
  stats: {                          // 生涯统计（驱动 20 项成就）
    killsSoldiers, killsGenerals, battlesWon, treasuresFound,
    eventsTriggered, maxForge, flawlessSieges, noDungeonBosses, underdogWins, flawlessJianye
  },
  unlockedAchievements: { [achId]: true },
  openingPlayed: true
}
```

### 3.2 武将实例 `General`（`generals.js`）
```js
{
  id: 'guanyu', name: '关羽', faction: 'shu',
  str: 97, int: 76, spd: 82,        // 武力、智力、速度基础值
  lv: 1, exp: 0, nextExp: 35,
  maxSoldiers: 270, soldiers: 270,  // 兵力即生命值（HP）
  troopType: 'cav',                 // 兵种：'cav'骑 | 'inf'步 | 'arc'弓 | 'str'策 | 'nav'水
  weaponType: 'blade',              // 当前生效武器系：'spear' | 'blade' | 'sword' | 'bow' | 'fan'
  rank: 0,                          // 官职阶位 0..4（校尉→大将军）
  equip: { weapon, helmet, armor, shield, mount, book },       // 6 槽装备 itemId 或 null
  equipPlus: { weapon, helmet, armor, shield, mount, book },   // 6 槽强化等级 (+0..+10)
  temper: { blade: 0, guard: 0, swift: 0, mind: 0 },           // 4 维实战磨炼永久加成等级
  temperExp: { blade: 0, guard: 0, swift: 0, mind: 0 },        // 磨炼累计熟练度
  recruitable: true, recruitRate: 0.25, bio: '...',
  wounded: false,                   // 战后负伤休养标记（0 兵力撤退时置 true，攻速 -15%，住宿屋或后备休整消除）
  // 以下为战斗内临时状态字段（开战/每回合重置）：
  confused: 0, defending: false, armorBreak: 0, mDefBreak: 0, decoy: false
}
```
- **派生契约函数**：`TSG.getGeneralRole(g)` 返回 6 大职能（`vanguard / bulwark / raider / archer / tactician / support`）；`TSG.getGeneralPassive(id)` 返回核心武将专属战术被动；`TSG.getSlotRow(idx)` 按队伍下标映射 `front (0,1) / mid (2) / back (3,4)`。

### 3.3 大地图、据点与地宫（`maps.js` / `dungeons.js`）
- **大地图 `TSG.WORLD_MAP`**：`100` 行 × `140` 列字符矩阵（`.`平原、`T`森林、`^`山脉、`~`水域、`=`道路、`B`桥梁、`V/C/G`村镇城关、`D`地宫入口）。
- **据点 `TSG.TOWNS[id]`**：`{ id, name, x, y, type: 'village'|'city'|'gate', defaultOwner, tier: 1..3, tax, freeInn?, recLv, bonusGold, hiddenGeneral, hiddenCost, storyJoin?, preDialog[], postDialog[], garrison: [{ id, lv }] }`。
- **地宫 `TSG.DUNGEONS[id]`**：`{ id, name, biome, biomeName, worldX, worldY, linkedTown, recLv, spawn: {x,y}, encounterPool, lvRange, chests: { 'x,y': { id, name, gold, itemId } }, boss: [{ id, lv }], map: string[18] (每行24字符) }`；运行时通过 `TSG.buildRogueRun()` 生成 1~3 层带 `R`（秘策碑）与 `M`（奇遇）的楼层布局。

### 3.4 战斗运行时状态 `TSG.Battle`（`battle.js`）
- 单例对象直接维护当场战局：`active`, `state`, `enemies[]`, `isSiege`, `townId`, `dungeonId`, `dungeonFloor`, `turnNum`, `phase` (`'command'|'subSkill'|'subForm'|'subItem'|'targetEnemy'|'targetAlly'|'message'|'recruit'`), `orderIdx`, `manualOrders[]`, `roundQueue[]`, `terrain` (`plain/water/mountain/siege/dungeon`), `weather` (`clear/wind/rain/fog`), `enemyFormation`, `phaseShifted`, `morale` (`0..100`), `activeSynergies[]`, `synergySet`, `taoyuanInterceptsLeft`, `caveEffects`, `shieldTurns`, `enemyBlindTurns`, `battleLog[]`, `cutin`, `hitstopTimer`, `pendingRecruits[]`。

### 3.5 物品与装备 `TSG.ITEMS[id]`（`items.js`）
- **装备项**：`{ id, name, type: 'weapon'|'helmet'|'armor'|'shield'|'mount'|'book', weaponType?, atk?, def?, intBonus?, spdBonus?, spBonus?, critBonus?, armorPierce?, lifesteal?, magicResist?, dmgReduce?, regenPct?, allPct?, spSave?, antiConfuse?, price, hidden?, desc }`。
- **消耗品项**：`{ id, name, type: 'consumable', effect: 'heal'|'revive'|'sp'|'recruit'|'smoke'|'armorBreak'|'shiftWeather'|'decoy', power, price, desc }`。

---

## 4. 现有硬编码逻辑或明显的技术债

1. **核心大文件职责过载**：
   - `src/engine/renderer.js`（~3260 行）、`src/engine/battle.js`（~2860 行）、`src/scenes/main.js`（~2030 行）、`src/data/story.js`（~1130 行）体量较大。其中 `main.js` 同时承担了主循环、顶栏 DOM 绑定、系统设置、战后军政三选一、战略双线抉择、羁绊短剧、魏吴幕间剧、史官竹简与通关彩蛋 9 类状态渲染与输入分发。
2. **缺乏统一的 Buff / 状态效果调度层（下一阶段核心重构点）**：
   - 跨战增益/减益目前分散在 `state.caveEffects`（地宫词条）、`state.chronicle.nextMoraleBonus`（史官润色单次加成）与 `opts.strategicEffect`（战前抉择一次性参数）三处；战内状态（`confused`, `defending`, `armorBreak`, `mDefBreak`, `decoy`, `shieldTurns`, `enemyBlindTurns`）也以散装字段硬编码在回合结算各分支中，尚未抽象出统一的 `BuffEngine`（触发时机如 `onBattleStart / onTurnStart / onHit / onBattleWin` 与持续战次/回合自动递减）。
3. **城池 ID 与武将 ID 硬编码散落引擎层**：
   - `battle.js`、`main.js`、`dungeon.js` 内存在多处按具体 ID 判断的硬编码分支，例如：攻城削弱映射 `weakenMap`、特定城池初始天气与敌方阵型、BGM 场景路由（`chibi` / `northExp` / `finalBoss`）、5 大 Boss 专属技能（`zhangjiao / lvbu / zhouyu / simayi / simayan`）及 10 名武将被动逻辑，尚未完全收敛至 `maps.js` / `generals.js` 的声明式配置字段。
4. **新开局状态与读档归一化双轨维护**：
   - `main.js` 的 `startNewGame()` 初始化 `this.state` 时未显式列出后期新增的部分字段（如 `stats.flawlessSieges` 等高难统计项及 `state.chronicle`），目前依赖业务模块运行期 `ensure()` 或读档时 `TSG.Save.normalize()` 兜底补齐，建议后续令 `startNewGame()` 直接统一走一次 `TSG.Save.normalize()`。
5. **历史遗留装备双字段并存**：
   - 武将对象上同时存有 6 槽 `g.equip` / `g.equipPlus` 与早期 2 槽遗留字段 `g.weapon / g.armor / g.weaponPlus / g.armorPlus`，依赖 `TSG.syncLegacyEquipFields(g)` 同步，存在冗余。
6. **UI 鼠标命中框与绘制坐标手写耦合**：
   - `main.js` 各弹窗与菜单的 `handleCanvasClick` 依赖与 `render*` 相同的手写坐标/行高常量，修改 UI 布局时需双处同步调整。
7. **无工程化测试入口与全局加载顺序强依赖**：
   - 为满足零依赖 `file://` 双击运行，19 个 `<script>` 严格依赖 `index.html` 中的声明顺序挂载 `window.TSG`；仓库内尚未内置一键运行的冒烟/平衡回归脚本目录（此前测试脚本均建在临时目录）。

---

## 5. 当前项目的运行入口与数据加载方式

- **运行入口**：
  - 直接在浏览器双击打开根目录 `index.html`（完全支持 `file://` 本地协议，无需本地服务器或构建步骤；亦兼容任意静态 Web 容器）。
  - 页面触发 `window.addEventListener('DOMContentLoaded', () => TSG.Game.init())`（位于 `src/scenes/main.js` 末尾），完成 `1920×1280`（2× HiDPI）Canvas 上下文初始化、键鼠/顶栏按钮事件绑定、本地设置恢复与立绘预加载后，进入 `requestAnimationFrame` 驱动的 `TSG.Game.update(dt)` / `TSG.Game.render()` 主循环。
- **数据加载方式**：
  1. **静态游戏数据（同步脚本注入）**：所有配置、技能、物品、武将、地宫、地图、剧本、像素头像均封装为原生 JS IIFE 文件，由 `index.html` 按 `config.js` → `src/data/*.js`（7 个）→ `src/engine/*.js`（6 个）→ `src/scenes/*.js`（5 个）的固定顺序同步加载至 `window.TSG`，全程不使用 `fetch()` 或 ES `import`，彻底规避浏览器 `file://` 跨域拦截。
  2. **本地图像资产（异步无污染加载与自动降级）**：`TSG.Assets.preloadAll()` 通过 `new Image()` 异步读取 `assets/portraits/<id>.jpg`，加载成功后在 `40×40` 离屏 Canvas 上完成复古像素化缓存（不设置 `crossOrigin`、严禁调用 `getImageData()`，避免 `file://` Tainted Canvas 报错）；若立绘文件不存在或未加载完成，渲染层自动无损降级为 `src/data/portraits.js` 中的 `24×24` 字符色板像素头像。
  3. **用户存档与设置（`localStorage` + JSON 文件流）**：运行期通过 `localStorage` 持久化 4 个存档栏位（`tsg_fc_save_auto`、`tsg_fc_save_1..3`）、系统设置（`tsg_fc_settings_v1`）与通关标记（`tsg_fc_cleared_v1`），读取时统一经过 `TSG.Save.normalize()` 做缺省字段迁移；系统设置内支持通过 Blob 下载导出全量 JSON 备份文件，以及通过隐藏 `<input type="file">` + `FileReader` 离线导入恢复。
