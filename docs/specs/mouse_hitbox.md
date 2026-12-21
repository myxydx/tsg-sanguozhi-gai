# SPEC_04: 帧级 UI Hitbox 注册表与城池鼠标交互（P2-2）

> 对应 Google Docs：[SPEC_04_MouseHitbox](https://docs.google.com/document/d/1oeNSaxEScPWd8u4qfjoUICzdXtq4haTlnbu4B_ysWG0/edit)
> 对应本地文件：`docs/specs/mouse_hitbox.md`
> 关联路线图任务：`P2-2`（目标版本 `v0.11.0`）

## 1. 目标与现状痛点

- **痛点**：`main.js` 各弹窗的 `handleCanvasClick` 依赖与 `render*` 手写同步的坐标/行高常量，修改 UI 布局易导致点击错位；城池子菜单（宿屋、商店、出售、6 格换装、锻造、技能树、编队换位、内政晋升、存档）缺少鼠标点选支持。
- **目标**：在 `renderer.js` 中引入极简的**帧级 UI Hitbox 注册表（`TSG.UIHitbox`）**，实现“绘制即注册点击热区”，彻底解耦渲染坐标与点击判定，并补齐全部城池子菜单的鼠标点击与悬停高亮。
- **硬约束**：
  - 零依赖原生 JS IIFE，严禁引入 DOM 覆盖层破坏 Canvas 复古像素整体感。
  - 与现有键盘操作（方向键 / Enter / Esc）100% 共存，鼠标悬停同步更新选中索引。
  - 仅重构城池菜单与后续新增弹窗，不强行重写已稳定运行的 `battle.js` 鼠标逻辑。

## 2. 核心架构：`TSG.UIHitbox`（轻量级帧级注册表）

在 `src/engine/renderer.js` 中挂载 `TSG.UIHitbox`：
- `beginFrame()`：每帧 `render()` 开头清空上一帧热区与右键/滚轮回调。
- `register(id, x, y, w, h, onClick, onHover)`：绘制按钮/列表项时顺手注册逻辑分辨率 `960×640` 热区。
- `handleMove(lx, ly)`：逆序遍历（顶层优先），更新 `hoverId` 并触发 `onHover`。
- `handleClick(lx, ly)`：逆序遍历，命中首个热区后执行 `onClick` 并返回 `true`。
- `handleRightClick()` / `handleWheel(deltaY)`：支持右键返回与滚轮翻页。

## 3. 城池子菜单鼠标交互接入范围（`src/scenes/town.js`）

- 城池主菜单、商店/出售列表、6 格换装与锻造、技能树与编队换位、军令与补给、存档与内政晋升、消息弹窗全部接入 `TSG.UIHitbox.register(...)` 与悬停高亮。

## 4. 文件变更清单

- **修改**：
  - `src/engine/renderer.js`：新增 `TSG.UIHitbox`，增强 `drawMenu` / `drawSkillTree` / `drawEquipScreen` 支持可选 hitbox 回调。
  - `src/scenes/main.js`：新增 `canvasEventToLogical(e)`，在 `render()` 调用 `beginFrame()`，将 `mousemove` / `click` / `contextmenu` / `wheel` 路由给 `TSG.UIHitbox`。
  - `src/scenes/town.js`：为全部子菜单注册 `TSG.UIHitbox` 热区与悬停反馈。

## 5. 验收标准与收尾动作

- 窗口缩放及全屏切换后，鼠标点击城池菜单按钮仍精准命中。
- 纯鼠标操作可完成“进城 → 住宿屋 → 买装备 → 换装 → 锻造 → 调整编队 → 颁布军令 → 存档 → 退出城池”全流程。
- 键盘与鼠标交替使用无状态冲突。
- 勾选 `docs/ROADMAP.md` 中 `P2-2`，追加 `docs/CHANGELOG.md`，并更新同步 `CURRENT_STATE.md`。
