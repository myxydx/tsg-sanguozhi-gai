# [TASK-30] agy 代码架构与系统深度审计报告（20 项可落地优化清单）

- **审计分支**：`feat/agy-task30-code-cleanup-and-audit`
- **审计范围**：`src/engine/`、`src/scenes/`、`src/data/`（零触碰 `assets/` 与 `preview/`）
- **编制日期**：2026-12-29

---

## 一、工程架构（4 条）

### 1. [P0] `src/engine/battle.js`（5,000+ 行）与 `src/scenes/main.js`（3,800+ 行）单体热文件过胖
- **现状问题**：`battle.js` 同时承担回合状态机、伤害公式、AI 决策、事件台词、Canvas 渲染与输入热区；`main.js` 同时承担主循环、标题/读档/序章/过场/结局/设置/快捷键，任意小改都极易引发合并冲突与回归。
- **涉及文件**：`src/engine/battle.js`、`src/scenes/main.js`、`index.html`
- **改造方案**：保持零依赖 IIFE 架构，将 `battle.js` 拆分为 `battle_core.js`（状态机/伤害/AI）、`battle_render.js`（Canvas 舞台与 HUD）和 `battle_input.js`（键鼠/触控）；将 `main.js` 的标题/读档/序章渲染抽为 `src/scenes/title_flow.js`。

### 2. [P1] 装备与编队存在双套 UI 入口（Canvas 面板 vs DOM `<dialog id="camp">`）
- **现状问题**：城池/大地图同时存在 Canvas 绘制的装备编队屏与 `camp.js` 的 HTML 弹窗，两套逻辑重复维护且快捷键/鼠标体验割裂。
- **涉及文件**：`src/scenes/camp.js`、`src/scenes/town.js`、`src/scenes/world.js`
- **改造方案**：明确统一为单一主入口（推荐保留 `camp.js` 作为统一行囊/编队/商店扩展层，或保留纯 Canvas 屏作为主视图、仅在需要批量操作时调起），删去重复的状态同步代码。

### 3. [P1] `src/data/debug_stages.js`（492KB）静态快照体积占全 `src/` 近 25%
- **现状问题**：为调试台 18 关跳关硬编码了完整存档 JSON，导致 `file://` 首屏脚本解析耗时偏高，且一旦新增状态字段容易与正式存档结构漂移。
- **涉及文件**：`src/data/debug_stages.js`、`src/engine/stage_test.js`、`index.html`
- **改造方案**：改为仅存每关差异参数（`chapterIdx`、`ownedTowns`、`partyIds`、`lv`、`flags`），运行时经 `TSG.Save.normalize()` 动态合成测试档，体积可压缩至 <15KB 且永不与正式存档脱节。

### 4. [P2] 剧情触发器分散于 `story_flow.js`、`cutscene_player.js`、`event_stage.js`、`town_walk.js` 四处
- **现状问题**：主线 30 事件、旧版 12 幕过场、54 战舞台演出、4 条伏笔、8 篇 POV 与 24 组群星对话各自维护优先级，入城时若多条条件同时满足只能靠先后 `if/else` 截断。
- **涉及文件**：`src/engine/story_flow.js`、`src/engine/cutscene_player.js`、`src/scenes/town_walk.js`
- **改造方案**：建立统一只读调度队列 `TSG.NarrativeQueue`（优先级：主线事件 > 伏笔 > POV 外传 > 群星对话），支持单次进城仅播 1 条高优剧情，其余自动顺延至下次进城。

---

## 二、战斗机制（4 条）

### 5. [P0] 敌方 AI 计策选择缺少冷却与目标优先级分层
- **现状问题**：后期 5 人具名 Boss 战（如长安/建业）中，多员高智敌将同回合连发高伤群策或连续回血，导致 `strategist`/`epic` 难度胜率波动过大。
- **涉及文件**：`src/engine/battle.js`（`pickEnemyAction`）
- **改造方案**：为敌方增加「全队每回合至多 1 次群疗、单将高阶策 2 回合冷却」的显性节奏约束，并将残血集火阈值按难度梯度配置，提升策略博弈可预测性。

### 6. [P1] 兵种克制与地形加成在指令选择阶段缺少即时预估反馈
- **现状问题**：玩家选中敌方目标攻击或施策时，仅在出手后才知道地形（山地落石 +20%、水战水计 +20%）或兵种克制生效，新手难以利用战术机制。
- **涉及文件**：`src/engine/battle.js`（指令目标渲染区）
- **改造方案**：在锁定目标的姓名框旁显示简洁的单行克制标签（如「骑克步 ↑」「水计地利 ↑」「敌防高 ↓」），不增弹窗，直接增强战前决策乐趣。

### 7. [P1] 五人阵法解锁后缺少「阵位受击概率」与「阵型克制」可视化
- **现状问题**：不同阵型（锋矢/方圆/鹤翼/八卦）对 1–5 号位的攻防修正与受击权重已生效，但战斗中玩家只能看到阵型名，感受不到换阵收益。
- **涉及文件**：`src/engine/battle.js`、`src/engine/renderer.js`
- **改造方案**：在战前攻城确认框与战斗内换阵菜单复用 `ren.drawFormationDiagram` 并叠加当前阵型核心收益短句（如「前排防+15% / 策防+10%」）。

### 8. [P2] 招降机制缺少「隐藏忠诚度提示」与「残兵阈值指引」
- **现状问题**：玩家面对 `hiddenLoyalty: 100`（如曹操/司马懿）或兵力仍高于 50% 的可招将领时，反复浪费回合尝试招降才看到拒降台词。
- **涉及文件**：`src/engine/battle.js`、`src/data/generals.js`
- **改造方案**：在战斗「敌情」查看面板为不可招降主帅标注「死志难移」，对可招将领在兵力 ≤35% 时高亮「可劝降」微标。

---

## 三、数值平衡（4 条）

### 9. [P0] `strategist` 与 `epic` 难度中后期（Ch5–Ch7）部分城池胜率偏低
- **现状问题**：当前 `normal` 18/18 保持 100% PASS，但 `sim_balance.js --runs=30 --seed=42` 下 `changan`、`guangzong`、`chengdu` 在 `strategist`/`epic` 偏难（0%–23%），而 `luoyang`/`jiangxia`/`chibi` 偏易（76%–96%）。
- **涉及文件**：`src/data/maps.js`（守军等级）、`tests/sim_balance.js`
- **改造方案**：在不改动 `src/config.js` 冻结全局系数的前提下，微调上述 6 城守军 1–2 级或替换副将兵种配比，使 `strategist` 收敛到 55%–75%、`epic` 收敛到 35%–55%。

### 10. [P1] 第 0 章张角序章战斗缺少「战败重试」快捷回环
- **现状问题**：第 0 章序章战斗调难至 5 回合后，若新手纯普攻未用药/计策导致战败，目前会直接推进到下一幕而没有重打提示。
- **涉及文件**：`src/scenes/main.js`（`onBattleFinish` 的 `isPrologueBattle` 分支）
- **改造方案**：序章战败时弹出「重整太平道阵势再战 / 跳过此战直接起义」二选一，兼顾挑战感与零卡关。

### 11. [P1] 后期黄金通胀（Ch6 后结余常超 5,000G）缺少有意义的消耗口
- **现状问题**：铁匠铺强化与内政刷数值已按规范移除，中后期攻城奖金与野战掉金累积后无处消费，导致经济系统失重。
- **涉及文件**：`src/data/items.js`、`src/scenes/town.js`
- **改造方案**：在 Tier 3 城池商店增设高价一次性战略消耗品（如「八阵符」「急行军粮」「高阶招魂丹」），既提供后期战术弹性又不引入数值膨胀。

### 12. [P2] 36 场支线战 `strategist`/`epic` 难度整体偏易（`TOO_EASY` 占比高）
- **现状问题**：`sim_balance_sub_bosses.js` 显示 `normal` 36/36 PASS，但 `strategist` 下超过 30 场胜率达 96%–100%，高难度玩家缺乏挑战感。
- **涉及文件**：`src/engine/front.js`、`src/data/sub_bosses_32.js`
- **改造方案**：在 `TSG.Front.enemies` 中为 `strategist`/`epic` 难度叠加轻微等级偏移（+1 / +2 Lv），保持 `normal` 难度 100% 零变动。

---

## 四、性能与存档（4 条）

### 13. [P0] 大地图与城池每帧重绘全屏动态瓦片与云雾，低配核显/集显掉帧风险
- **现状问题**：`world.js` 每帧逐格遍历视口内所有瓦片并调用程序化像素填充与文字描边，在 2× DPR（1920×1280）下 CPU 占用偏高。
- **涉及文件**：`src/scenes/world.js`、`src/engine/renderer.js`
- **改造方案**：将静态地形层按 16×16 区块离屏缓存至 `canvas`（仅在章节/视口切换时重绘，零 `getImageData`），每帧仅叠绘动态水面、队伍与 HUD，预计帧耗时降低 50%+。

### 14. [P1] `TSG.Save.save()` 每次自动存档完整序列化整份 `exploredDungeon` 坐标数组
- **现状问题**：探索全部 7 座地宫后，`exploredDungeon` 字符串数组可能增长至数千条 `"x,y"`，拖慢自动存档并占用 `localStorage` 配额。
- **涉及文件**：`src/engine/save.js`、`src/scenes/dungeon.js`
- **改造方案**：将每张地宫的已探索格压缩为行位图（RLE 或每行 bitmask 十六进制串），在 `Save.normalize()` 中同时兼容旧版 `"x,y"` 数组与新版位图，存档体积缩减 80%+。

### 15. [P1] `TSG.Assets.preloadAll()` 启动时一次性触发百余张图片加载
- **现状问题**：开局进入标题页时立即并发创建 140+ `Image` 对象，在弱盘/移动端 H5 环境下造成首屏卡顿与峰值内存上升。
- **涉及文件**：`src/engine/assets.js`
- **改造方案**：改为分阶段按需预加载——首屏仅加载标题/第 0 章/第 1 章资产，其余按当前 `chapterIdx` 提前 1 章后台静默预热。

### 16. [P2] 存档导出 JSON 缺少校验和与版本元信息提示
- **现状问题**：玩家手动导入损坏或半截的 JSON 备份文件时，仅提示「存档格式无效」，难以定位缺失字段。
- **涉及文件**：`src/engine/save.js`
- **改造方案**：导出 JSON 时附加 `schemaVersion`、`releaseName` 与轻量 FNV-1a 校验和，导入失败时给出明确可读原因（版本不兼容 / 校验失败 / 队伍为空）。

---

## 五、游玩流畅度（4 条）

### 17. [P0] 五虎列传与 POV/群星对话进城自动触发时，缺少「稍后在客栈查看」的跳过选项
- **现状问题**：玩家仅想回城买药/宿屋休整时，若恰好命中 POV 外传或五虎列传战斗，会被强制拉入演出，打断补给节奏。
- **涉及文件**：`src/scenes/town_walk.js`、`src/data/task27_content.js`、`src/data/pov_stories.js`
- **改造方案**：触发前弹出轻量确认条「军帐中有【xxx】密报/列传，是否立即查看？（选否将保留在城内军帐 NPC 处随时触发）」，把节奏控制权还给玩家。

### 18. [P1] 战斗 1x/2x 变速开关未在大地图/战斗顶栏提供一键热键
- **现状问题**：切换战斗速度目前需打开系统设置调整，高频刷野或重打 Boss 时操作偏繁琐。
- **涉及文件**：`src/engine/battle.js`、`src/scenes/main.js`
- **改造方案**：在战斗顶栏增加可点击的 `[1x / 2x]` 胶囊按钮并绑定 `F` / `Tab` 快捷切换（同步持久化至 `TSG.SETTINGS.battleSpeed`）。

### 19. [P1] 键盘与手柄操作【史册】长文本翻页时缺少快速翻页提示
- **现状问题**：【将录】与【外传】收录几十条后，逐条按 `↑/↓` 翻找效率偏低。
- **涉及文件**：`src/scenes/chronicle_ui.js`
- **改造方案**：在底栏明确标注 `PgUp/PgDn` 与鼠标滚轮快速翻页，并在【外传】页签增加 `POV 外传 / 季汉 / 曹魏 / 江东 / 群雄` 分类筛选胶囊。

### 20. [P2] 读档界面的 4 个栏位缺少「游戏时长 / 当前路线 / 主力头像缩略」预览
- **现状问题**：玩家同时开正史线与幻想线两个存档时，仅靠纯文字行容易选错栏位。
- **涉及文件**：`src/engine/save.js`、`src/scenes/main.js`、`src/scenes/world.js`
- **改造方案**：在 `TSG.Save.getSummary` 中补充 `playSeconds` 与 `leadIds`（前 3 名主力 ID），读档卡片左侧绘制迷你主力头像并高亮 `[正史]` / `[幻想]` 徽标。
