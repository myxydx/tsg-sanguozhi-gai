# SPEC_10: Phase 3.4 全 10 章 × 3 难度终极平衡调参、支线挂载与外延名册规格书

> 镜像来源：Google Doc `SPEC_10_P3_4_BalanceTuning`（`1yVPJYrea3VULAktV5Y84OjeYiQRVl6gfKGLT3mb_TDc`）
> **关联路线图任务**：P3-4（目标版本 `v1.0.0-rc1` / `v1.0.0`，前置依赖：P3-1 / P3-2 / P3-3 / P3.5 已封板 `v0.15.0` / `cf2a0c1`）

## 1. 全局硬约束与防回归红线

- 零依赖原生 JS IIFE（`window.TSG`），100% 兼容 `file://` 双击运行，严禁 ES Modules、构建工具、运行时 `fetch()` 与 `getImageData()`。
- 严禁在 `src/engine/` 与 `src/scenes/` 新增按城池 ID 或武将 ID 硬编码的 `if/else`；新配置一律声明式查表驱动。
- 存档兼容：涉及 `TSG.Game.state` 变更必须在 `TSG.Save.normalize()` 提供无损默认值补齐。
- 存量保护：仅处理本规格书列明的调参、支线触发入口挂载与外延名册/将录扩展，不推倒重构 `battle.js` / `renderer.js` / `main.js`。

## 2. 4 段 `TSG.BRANCHES` 短支线挂载决策（拍板 #1）

4 段短支线继续保持快照隔离、不改主线经验/骄心/负伤、防软锁兜底，按以下章节与城池/节点挂载（单一触发防重入，完成后自动解锁对应密信/史注）：

| 支线 ID / 题材 | 挂载章节 | 触发城池 / 节点 | 触发入口 |
| --- | --- | --- | --- |
| `baima_duxing` / `branch_baima`（白马与独行） | Ch 3 | `guandu`（官渡） | 城内军帐/驿站旁「史官告示」交互选项（战前/占领后均可触发） |
| `jiangdong_pingyue` / `branch_pingyue`（江东平越） | Ch 4~5 | `chibi` / `jingzhou` | 占领荆州/赤壁后城内军务「平越密折」入口 |
| `nanzhong_gongxin` / `branch_nanzhong`（南中攻心） | Ch 6 | `chengdu` / `hanzhong` | 进驻成都/汉中后城内「南中风闻」入口 |
| `longyou_gujun` / `branch_longyou`（陇右孤军） | Ch 8 | `changan` | 攻克长安后城内「陇右烽燧」入口 |

## 3. 美术与音频资产批次优先级（拍板 #2）

非阻塞静默降级已就绪，按以下批次补齐本地文件：

- **P0（先做，影响观感与试玩）**：`assets/bg/title_main.jpg` + `assets/bg/battle_*.jpg`（6 张）+ 6 首 Lyria 3 `.mp3`（按 `assets/README.md` 命名放入 `assets/audio/`）。
- **P1（分批补齐）**：12 张新增武将 `40×40` 拼豆像素立绘 JPG（`zhangliao`、`zhugejin`、`luxun`、`lumeng`、`xiahouba`、`guohuai`、`menghuo`、`tianyu`、`dengai`、`lukang`、`wudang`、`qiangdi`），严格无塑料圆孔、无图纸导出。

## 4. 全 10 章 × 3 难度精确调参表（基于 `v0.15.0` `balance_latest.csv` 54 组）

现状诊断：

- 前期（Ch 0~2）高难过难且 `hulao` 触发 `BOSS_PHASE_SKIP`（`strategist` 40%、`epic` 0%，`normal` 胜率仅 53.33%）。
- 中后期（Ch 3~9）14 城 `strategist`/`epic` 全线 93.33%~100% 胜率（`TOO_EASY`），剩血多在 84%~99%；`wuzhang` epic 14.60T、`jianye` epic 17.53T。

### 4.1 三档全局分段倍率（`src/config.js` 声明式分段表）

| 章节段 | normal (hp / atk) | strategist (hp / atk) | epic (hp / atk) | 目标定位 |
| --- | --- | --- | --- | --- |
| Ch 0~2（初期） | `×1.45 / ×1.15` | `×1.85 / ×1.30` | `×2.25 / ×1.45` | 解除清风寨/广宗/虎牢/洛阳高难死锁，保底半血变阵 |
| Ch 3~5（中前期） | `×1.95 / ×1.45` | `×2.95 / ×1.85` | `×3.95 / ×2.25` | 压低 84%~99% 剩血，拉出真实掉血与策略博弈 |
| Ch 6~9（中后期） | `×2.15 / ×1.65` | `×3.35 / ×2.15` | `×4.35 / ×2.55` | 抬升攻势压迫，同时上限锁死回合增速（防 17T 拖沓） |

### 4.2 逐章单点修正清单

- **Ch 0（`qingfeng` / `guangzong`）**：`strategist`/`epic` 守军基础攻下调 18%~25%，目标胜率拉回 `normal 95~100%`、`strategist 65~85%`、`epic 45~70%`。
- **Ch 1（`sishui` / `hulao`）**：`sishui strategist` 微调 +12% 守军 HP 脱离 `TOO_EASY`；`hulao` 吕布总 HP 乘算 `×1.35` 且首 2 回合减伤锁在 25% 以内，确保 `strategist`/`epic` 变阵率 ≥ 65%，`normal` 胜率升至 80~95%。
- **Ch 2（`luoyang` / `xuzhou`）**：`luoyang strategist`/`epic` 守军攻防下调 15%~22%；`xuzhou` 守军 HP +20% 脱离 4.87T 速推。
- **Ch 3~5（`guandu`、`xinye`、`jiangxia`、`chibi`、`jingzhou`、`chengdu`）**：攻势 +25%~35%，目标 `strategist` 胜率 65~85%、`epic` 45~75%，剩血降至 45~72%。
- **Ch 6~9（`hanzhong`、`qishan`、`wuzhang`、`changan`、`xuchang`、`jianye`）**：敌军攻击权重高于纯 HP 堆砌，控制 `epic` 平均回合在 10~15T 内（`wuzhang`/`jianye` 避免超 16T）。

## 5. `roster_ext.js` 与 `[将录]` 扩展决策（拍板 #3）

**纳入 P3-4 收口包**（独立新建 `src/data/roster_ext.js`，在 `index.html` 中紧随 `generals.js` 同步加载）：

- 补充外延名册配置与 `[将录]` 查阅索引（复用现有 24 组立绘/头像降级管线，零破坏旧存档）。
- 在 `TSG.Save.normalize()` 为 `[将录]` 已见/已录状态提供默认空对象补齐。

## 6. 验收标准与收尾动作

1. `node --check` 全量通过，`node tests/sim_balance.js --runs=30 --seed=42` 超时数保持 `0`，`[COORD CHECK]` 0 errors。
2. `hulao` 三档 `bossPhaseShiftRatePct` 均 ≥ 60%；Ch 0~9 异常条目较 v0.15.0（35 条）显著收敛。
3. 4 段短支线均可从对应城池入口触发、完成并无损恢复快照；`roster_ext.js` 与 `[将录]` 正常可读。
4. 本地勾选 `ROADMAP.md` 中 `P3-4`，追加 `CHANGELOG.md`（`v1.0.0-rc1`），同步 `SYNC_HUB`。
