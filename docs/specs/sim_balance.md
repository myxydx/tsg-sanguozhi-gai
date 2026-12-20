# SPEC_02: 无头战斗平衡回归脚本（tests/sim_balance.js）

对应本地文件：`docs/specs/sim_balance.md`  
关联路线图任务：`P1-3`（目标版本 `v0.10.0`）  
Google Docs 原文：[吞食天地：三国志改 — SPEC_02_SimBalance（无头战斗平衡回归脚本规格书）](https://docs.google.com/document/d/1wvqF2WdPLySUhe6jwaqooXV4SHqsEZ108q3ll8WDGLY/edit)

## 1. 目标与硬约束

* **目标**：在本地仓库内置零依赖的 Node.js 无头战斗模拟器 `tests/sim_balance.js`，脱离浏览器与 Canvas 渲染，一键模拟全 10 章关键攻城战与 Boss 战在 3 档难度下的真实战局，输出结构化 CSV 报告供 Gemini 端（Phase 3）执行数值平衡调优。
* **硬约束**：
  * **零外部依赖**：仅使用 Node.js 内置模块（`fs`、`path`、`vm`），严禁引入 `package.json` 第三方库或浏览器模拟框架（如 jsdom / puppeteer）。
  * **兼容既有 IIFE 架构**：直接按 `index.html` 加载顺序将原生 JS 注入沙箱，严禁改动游戏源码的 `window.TSG` 挂载方式或破坏 `file://` 双击运行。
  * **最小侵入原则**：`src/engine/battle.js` 仅允许在确有异步定时/动画阻塞时增加极简的 `headless` 快速推进开关，不得改变浏览器端的任何战斗计算逻辑。

## 2. Node.js `vm` 无头沙箱加载方案

### 2.1 最小浏览器环境 Mock

脚本启动时通过 `vm.createContext(sandbox)` 构造沙箱，注入以下极简桩对象：

* `window: sandbox`、`globalThis: sandbox`、`self: sandbox`
* `localStorage`：基于内存 `Map` 的 `getItem / setItem / removeItem` 实现
* `document`：返回空桩对象的 `getElementById / createElement / addEventListener`
* `Image`：空构造函数；`requestAnimationFrame` / `setTimeout`：无头模式下同步直通或空操作
* `Math.random`：替换为可配置种子的确定性伪随机数生成器（Mulberry32），保证每次回归测试结果 100% 可复现

### 2.2 脚本加载顺序（严格对齐 `index.html`）

按顺序使用 `vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename })` 加载：

* `src/config.js`
* 数据层：`src/data/skills.js`、`items.js`、`generals.js`、`dungeons.js`、`maps.js`、`story.js`（跳过纯视觉文件 `portraits.js`）
* 引擎桩注入：在加载 `battle.js` 前，向 `sandbox.TSG` 挂载空桩 `Audio`、`Assets`、`Sprites`、`Renderer`（屏蔽音效播放、Cut-in 横幅、顿帧计时器与画布绘制调用）
* 核心引擎：`src/engine/save.js`、`src/engine/buffs.js`（若存在则加载）、`src/engine/battle.js`

## 3. 无头战斗驱动器与玩家 AI 策略

### 3.1 回合推进循环

* 调用 `TSG.Battle.start(...)` 初始化战局后，在 `while (TSG.Battle.active && turn < MAX_TURNS)` 循环中自动消耗 `message` 阶段并驱动 `command` 阶段提交指令。
* **单场回合上限**：`MAX_TURNS = 40`。超过 40 回合仍未分出胜负强制终止，记为 `timeout_loss`（用于捕获无限回血/刮痧死局）。

### 3.2 双档位玩家模拟策略（`--policy`）

为区分"数值墙"与"策略深度"，提供两套确定性决策策略：

* **`basic`（基准玩家，默认）**：
  * 模拟普通玩家操作：按默认阵型与编队出战；兵力 < 35% 时使用背包回复道具；军师/策士在队友兵力 < 55% 时优先施放回复计策，否则对敌方血量最高单位施放输出计策；物理武将优先普攻敌方前排或低防目标。
* **`smart`（进阶策略玩家）**：
  * 在 `basic` 基础上启用战术优化：优先集火残血或敌方策士/高威胁目标；根据敌方兵种与阵位利用武器/兵种克制选目标；开局前 2 回合优先挂破甲/降策防或控场计策；根据战场天气切换收益最高的阵型。

## 4. 全 10 章 × 3 难度基准测试矩阵

### 4.1 测试靶点（动态读取，严禁硬编码敌军数值）

遍历 `TSG.CHAPTERS`（`chapterIdx: 0..9`），从 `TSG.TOWNS` 中自动提取每章的核心攻城战据点（含张角、吕布、周瑜、司马懿、司马炎 5 大 Boss 战），与 3 档难度（`normal` / `strategist` / `epic`）做笛卡尔积。

### 4.2 基准我方队伍生成器 `buildBenchmarkState(chapterIdx, difficulty, opts)`

通过 `TSG.Save.normalize()` 生成干净存档状态，按章节进度动态装配符合玩家正常发育水平的 5 人队伍（前锋 2、中军 1、后军 2）：

| 章节区间 | 队伍等级基准 | 装备档位与强化（equipPlus） | 官职阶位（rank） | 技能树点数与磨炼等级 |
| :--- | :--- | :--- | :--- | :--- |
| Ch 0 ~ 1（初期） | `town.recLv + lvOffset` | Tier 1，全套 `+0 ~ +1` | `0 ~ 1` | 1~2 点，磨炼 Lv 0~1 |
| Ch 2 ~ 4（前期） | `town.recLv + lvOffset` | Tier 1~2，全套 `+2 ~ +3` | `1 ~ 2` | 3~4 点，磨炼 Lv 1~2 |
| Ch 5 ~ 7（中后期） | `town.recLv + lvOffset` | Tier 2~3，全套 `+4 ~ +6` | `2 ~ 3` | 5~7 点，磨炼 Lv 2~3 |
| Ch 8 ~ 9（终章） | `town.recLv + lvOffset` | Tier 3，全套 `+7 ~ +8` | `3 ~ 4` | 8~9 点，磨炼 Lv 3~4 |

* 武将池按章节解锁进度从 `TSG.GENERALS` 自动编成（例如初期刘关张+早期队友，中后期编入赵云/诸葛亮/五虎/姜维），并合理分配前中后阵位以触发常规历史羁绊。
* 支持 `--with-dungeon-buffs` 开关：测试接入 `TSG.Buffs`（地宫词条 + 破坛削弱 15%）前后的胜率差值，直接验证 Phase 1 `BuffEngine` 生效情况。

## 5. 输出格式与平衡验收阈值

### 5.1 输出文件与字段契约

默认每次每个 `(townId, difficulty)` 组合运行 `N = 50` 场，输出 CSV 至 `tests/reports/balance_latest.csv`，表头严格固定如下：

```csv
chapterIdx,townId,townName,isBoss,difficulty,policy,runs,winRatePct,avgTurns,maxTurns,avgSurvivingAllies,avgRemainingHpPct,avgSpUsed,bossPhaseShiftRatePct,timeoutCount,status
```

### 5.2 自动化平衡判定门禁（`status` 字段）

脚本根据以下阈值自动打标，并在终端汇总异常列表：

| 难度档位 | 评估策略 | 合格胜率区间（`PASS`） | 平均回合区间 | 异常标记规则 |
| :--- | :--- | :--- | :--- | :--- |
| `normal` | `basic` | `80% ~ 100%` | `4 ~ 12` | 胜率 `< 70%` 标 `TOO_HARD`；回合 `< 3` 标 `TOO_EASY`；回合 `> 16` 标 `TOO_SLOW` |
| `strategist` | `basic` | `50% ~ 85%` | `6 ~ 16` | 胜率 `< 40%` 标 `TOO_HARD`；胜率 `> 95%` 标 `TOO_EASY`；回合 `> 22` 标 `TOO_SLOW` |
| `epic` | `smart` | `35% ~ 75%` | `8 ~ 22` | `smart` 胜率 `< 20%` 标 `TOO_HARD`（数值墙）；`basic` 胜率 `> 70%` 标 `TOO_EASY` |

* **通用异常**：任意组合 `timeoutCount > 0` 标 `TIMEOUT_RISK`；若 Boss 战中 `bossPhaseShiftRatePct < 50%`（未触发半血变阵即被秒杀或团灭），在终端追加 `BOSS_PHASE_SKIP` 警告。

## 6. 命令行接口（CLI）规范

```bash
node tests/sim_balance.js \
  --runs=50 \
  --seed=42 \
  --diff=all \
  --chapter=all \
  --policy=basic \
  --lv-offset=0 \
  --with-dungeon-buffs=false \
  --out=tests/reports/balance_latest.csv \
  --strict=false
```

* `--strict=true` 时，若存在任何运行时崩溃或 `TOO_HARD` / `TIMEOUT_RISK` 关卡，进程以退出码 `1` 退出；默认模式仅在发生脚本报错时返回非 0。

## 7. 验收标准与收尾动作

* 执行 `node tests/sim_balance.js --runs=30 --seed=42` 在 10 秒内跑完全 10 章 × 3 难度模拟，全程零报错、零死循环。
* 成功生成 `tests/reports/balance_latest.csv`，且两次使用相同 `--seed` 运行产生的 CSV 内容逐字节一致。
* 5 大 Boss 战均有正确的 `bossPhaseShiftRatePct` 统计；开启 `--with-dungeon-buffs=true` 时能观测到 `TSG.Buffs` 钩子生效带来的胜率或回合数变化。
* **文档收尾**：验收通过后，勾选本地 `docs/ROADMAP.md` 中的 `P1-3`，在 `docs/CHANGELOG.md` 追加记录，并将 `tests/reports/balance_latest.csv` 上传或同步给 Gemini 进入 Phase 3 数值调优。
