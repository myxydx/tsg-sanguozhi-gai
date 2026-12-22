# SPEC_11: 立绘替换、全角色动画面向与开局史期导语规格书

> 镜像来源：Google Doc `SPEC_11_ArtAndPrologue`（`1NSrmjzfSlDWYsxRZbJjMKdAqPaH1CnfaCPw9hLtwMns`）
> **关联目标**：v1.0.0 正式封板前补强包（基于 `v1.0.0-rc1` / `9df63b3` 基线与 `SYNC_HUB`）

## 1. 全局硬约束与防回归红线

- **零依赖原生 JS IIFE**：挂载至 `window.TSG`，100% 兼容 `file://` 双击运行；严禁构建工具、ES Modules、运行时 `fetch()` 或 `getImageData()`（防 Canvas 跨域污染）。
- **声明式驱动**：禁止在 `src/engine/` 与 `src/scenes/` 中按具体武将 ID 或城池 ID 写硬编码 `if/else`；立绘映射、动画面向帧表与史期导语一律配置化。
- **存量保护与存档兼容**：不推倒重构 `battle.js` / `renderer.js` / `main.js` 核心循环；新功能优先独立模块并通过钩子接入；不变更或无损补齐 `TSG.Game.state` 字段（旧存档 100% 可读）。
- **视觉与叙事克制**：严守"漆金 `#C8A252` + 朱砂 `#B83B2A` + 青玉 `#5A8F7B` + 宣纸 `#E6DEC8` + 墨黑 `rgba(14,13,12,0.88)`"色板；史期导语与人物台词保持正史克制风，严禁现代玩法系统词。

## 2. 需求 1：全量立绘替换与降级闭环

- **目标**：替换并补齐 `assets/portraits/<id>.jpg`（运行时离屏量化为 `40×40` 拼豆像素风立绘），消除"部分核心将靠 24×24 字符像素头像兜底"的割裂感。
- **资产清单与落位**：
  - 既有 12 张核心立绘统一按新版拼豆像素风规范重投/替换（保留同名覆盖，无需改代码）。
  - 补齐 `SPEC_08` / `SPEC_10` 登记的 12 张新增武将立绘 JPG（`zhangliao`、`zhugejin`、`luxun`、`lumeng`、`xiahouba`、`guohuai`、`menghuo`、`tianyu`、`dengai`、`lukang`、`wudang`、`qiangdi`），以及其余未覆盖名将的按需批次补齐。
- **加载与降级契约（`src/engine/assets.js`）**：
  - 维持 `assets/portraits/<id>.jpg` 优先异步加载 → 失败/缺失自动降级至 `portraits.js` 像素头像的静默兜底。
  - 新增 `TSG.Assets.getPortraitAudit()` 只读巡检接口（返回已加载/缺失 ID 列表），供 QA 核对替换进度，不阻断 `file://` 运行。

## 3. 需求 2（最高优先级）：大地图与战斗全角色动画面向与帧升级

- **痛点**：当前大地图行走小人与战斗精灵仍偏早期简版，缺少统一的多方向行走帧、受击/施法/冲锋姿态与阵营/兵种视觉区分。
- **独立模块与接入（新建 `src/engine/actor_anim.js`，挂载 `window.TSG.ActorAnim`）**：
  - **大地图与城内步行（`world.js` / `town_walk.js` / `sprites.js`）**：
    - 支持 4 向（上/下/左/右）独立步态帧切换（静止帧 + 左右摆步帧，按移动速度驱动，停步归位）。
    - 区分主将/阵营色带与兵种轮廓（步/骑/弓/策/盾），保持与 `TSG.Touch` 虚拟 D-Pad 同步无跳帧。
  - **战斗精灵姿态机（`battle.js` / `renderer.js` / `sprites.js`）**：
    - 统一姿态枚举：`idle`（待机呼吸 2 帧）、`advance`（前冲/列阵）、`attack`（斩击/突刺/齐射姿态）、`cast`（施计举诀）、`hurt`（受击后仰 + 80ms 柔和米白叠加）、`guard`（格挡盾形姿态）、`ko`（退场倒伏/灰暗）。
    - 5 系武器像素叠加随姿态跟随偏移，敌方阵营自动镜像朝向，严禁全屏闪光与高饱和霓虹特效。
  - **性能与兼容性**：所有帧在离屏 Canvas 缓存或轻量程序化矩阵绘制，1x/2x 变速与无头模拟器（`tests/sim_balance.js`）空桩兼容。

## 4. 需求 3：开局史期导语与全局剧情背景描述

- **目标**：在开局与关键转场处向玩家清晰交代历史时期、割据格局与汉季存续背景，降低首屏跳戏感。
- **开局史期导语（`src/data/story_assets.js` + `main.js` / `renderer.js`）**：
  - 新增 `TSG.PROLOGUE_BRIEF`（3 屏克制史观导语，单屏 ≤ 45 字、每句 ≤ 20 字）：
    1. **时代坐标**：东汉末年，中平元年（184 年），黄巾四起，州郡失序。
    2. **各方处境**：朝廷威微，豪强并起，无绝对正邪，唯求存续与安民。
    3. **开局视角**：以蜀汉视角起步，自幽冀边地行军，记录乱世代偿。
  - 交互要求：支持点击/按键逐屏推进或一键跳过；新开局首次进入大地图时同步弹出 1 条 `[史期]` 简报条（可折叠）。
- **章节与据点历史背景卡**：
  - 复用 `TSG.CHAPTER_CARDS` 竖排古卷过场，补充各章"历史时期摘要"（纪年跨度 + 核心事件 + 阵营态势），在 `[H]` 史官竹简首屏与攻城战前情报面板提供只读查阅。

## 5. 文件变更清单与执行顺序

| 优先级 | 核心目标 | 影响文件 / 模块 | 具体改造说明 |
| --- | --- | --- | --- |
| **P0** | 动画与面向系统（需求 2） | `src/engine/actor_anim.js`、`index.html`、`sprites.js`、`renderer.js`、`world.js`、`town_walk.js`、`battle.js` | 新建 `actor_anim.js`；在 `index.html` 紧随 `sprites.js` 引入；挂载 4 向步态与战斗姿态状态机；接入各场景渲染与更新钩子。 |
| **P1** | 史期导语与背景卡（需求 3） | `src/data/story_assets.js`、`main.js`、`renderer.js` | 补充 `TSG.PROLOGUE_BRIEF` 及章节时期摘要配置；接入开局 3 屏走字、大地图首屏折叠简报条及 `[H]` 竹简历史时期面板。 |
| **P2** | 立绘补齐与降级巡检（需求 1） | `src/engine/assets.js`、`assets/README.md`、`assets/portraits/*.jpg` | 实现 `TSG.Assets.getPortraitAudit()` 只读巡检接口；投放更新 12 张核心立绘与 12 张新增立绘 JPG。 |

## 6. 验收标准与收尾动作

1. `file://` 打开 `index.html` 零控制台报错，`tests/sim_balance.js` 回归与坐标巡检通过。
2. 大地图/城内角色具备 4 向行走动画，战斗角色具备 `idle / advance / attack / cast / hurt / guard / ko` 姿态与武器跟随。
3. 新开局可阅读开局史期导语（可跳过），`[H]` 竹简与战前情报能查看当前历史时期摘要。
4. 替换后的 `assets/portraits/*.jpg` 正常离屏量化显示，缺失项静默降级不报错。
5. 同步更新本地 `ROADMAP.md` / `CHANGELOG.md` 与 `SYNC_HUB` 第 5~6 节。
