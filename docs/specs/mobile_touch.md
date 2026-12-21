# SPEC_09: Phase 3.5 移动端 H5 触控可测性适配规格书（P3.5-1 ~ P3.5-4）

> 镜像来源：Google Doc `SPEC_09_MobileTouch`（`1sxmGLl2FhKHAnsVZ9pmiRGjBn_5_2H0U72ClCJDGUIg`）
> **关联路线图任务**：P3.5-1、P3.5-2、P3.5-3、P3.5-4（实际合入版本 `v0.15.0`，前置依赖：SPEC_04_MouseHitbox）
> **定位**：仅服务于手机浏览器横屏真机肉测，不开发 iOS/Android 原生包，不改动桌面端/Steam 主线核心架构。

## 1. 目标与硬约束

- **技术架构**：零依赖原生 JS IIFE，挂载至 `window.TSG.Touch`，严禁引入构建工具、ES Modules 或第三方触控库。
- **协议兼容**：100% 兼容 `file://` 双击运行，不引入运行时 `fetch()` 与 `getImageData()`。
- **存量防膨胀**：不大幅修改 `renderer.js`、`battle.js`、`main.js` 核心逻辑；所有触控状态、虚拟按键绘制与事件分发集中在独立新建的 `src/engine/touch.js` 中，通过轻量钩子接入。
- **桌面零回归**：非触控设备（桌面端）默认不渲染虚拟 D-Pad 与悬浮胶囊，仅在检测到触控能力（`'ontouchstart' in window || navigator.maxTouchPoints > 0`）或手动开启测试开关（`?touch=1` / `TSG.Touch.setEnabled(true)`）时激活。
- **视觉克制**：虚拟按键与遮罩严格遵守"漆金 `#C8A252` + 朱砂 `#B83B2A` + 墨黑 `rgba(14,13,12,0.88)`"低饱和古风色板，低透明不遮挡核心战场与地图视野。
- **存档不变**：不变更 `TSG.Game.state` 字段结构，旧存档 100% 兼容。

## 2. 数据结构与接口契约（`window.TSG.Touch`）

| 属性 / 方法 | 类型 / 签名 | 说明与职责 |
| --- | --- | --- |
| `enabled` | `boolean` | 运行时自动检测触控设备（支持 `?touch=1` 或 `setEnabled(flag)` 切换以便桌面调试）。 |
| `isPortrait` | `boolean` | 实时反映 `window.innerHeight > window.innerWidth` 状态。 |
| `dpadState` | `object` | `{ up: false, down: false, left: false, right: false }`，与主循环键盘方向状态对齐。 |
| `capsuleExpanded` | `boolean` | 快捷键悬浮胶囊展开态，默认 `false`（收起）。 |
| `init(canvas)` | `function` | 绑定触摸与视口事件；首次 `touchstart` 调用 `TSG.Audio.unlock()` 解锁移动端 Web Audio 上下文。 |
| `renderOverlay(ctx, sceneName)` | `function` | 在逻辑分辨率 `960×640` 画布最顶层绘制虚拟 D-Pad、操作按钮、快捷胶囊或竖屏提示遮罩（仅 `enabled === true` 时生效）。 |
| `getVirtualKeys()` | `function` | 供场景循环（`main.js` / `world.js` / `town_walk.js` / `dungeon.js`）读取方向与动作触发态。 |
| `handleTouchEvent(type, e)` | `function` | 将触摸点映射至 `(0..960, 0..640)`，优先判定虚拟按键热区，未命中则分发至 `TSG.UIHitbox`。 |

## 3. 分项开发规格

### 3.1 P3.5-1：视口横屏自适应与防误触（`style.css`、`index.html`、`src/engine/touch.js`）

- `index.html` 补充移动端 viewport 禁缩放声明：`maximum-scale=1.0, user-scalable=no, viewport-fit=cover`。
- `style.css` 为 `html, body, #gameCanvas` 添加：`touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;`。
- 画布按横屏视口等比缩放居中展示，保持 `960×640` 逻辑比例与坐标系对齐不变。
- 当 `enabled && isPortrait` 状态成立时，在画布顶层绘制全屏墨黑遮罩与漆金文字提示："请横屏游玩"。
- 首次 `touchstart` 触发 `TSG.Audio.unlock()`。

### 3.2 P3.5-2：虚拟十字键与快捷键悬浮胶囊（`src/engine/touch.js`）

- **显示场景控制**：
  - 仅在 `world`、`town`（`TownWalkScene`）、`dungeon` 探索态（`mode === 'explore'`）渲染左下角虚拟 D-Pad（中心 `(96, 544)`，半径 `68px` / 直径 `136px`，死区 `16px`，支持滑动切向与多点触控）。
  - 右下角渲染 `[确认]`（`(876, 546)`，半径 `30px`，漆金描边 → `confirm`）与 `[返回]`（`(798, 560)`，半径 `26px`，朱砂描边 → `cancel`）双圆形按钮。
  - 在 `battle` 与纯菜单界面自动隐藏 D-Pad。
- **快捷键悬浮胶囊**：
  - 屏幕右上角 `[捷]`（逻辑 `{ x: 912, y: 54, w: 40, h: 32 }`，触控热区扩展至高 `40px`），展开 4 项：`[H] 史官`、`[L] 战报`、`[Tab] 图`、`[R] 复读`。

### 3.3 P3.5-3：触控热区映射与最小点击尺寸（`src/engine/touch.js`、`src/engine/renderer.js`、`src/scenes/main.js`）

- `touchstart` / `touchend` 统一映射至 `(0..960, 0..640)`，复用 `TSG.UIHitbox.handleMove` 与 `handleClick`。
- `enabled === true` 时，`TSG.UIHitbox.hitTest` 对高度 `< 40px` 的热区对称垂直扩展至 `40px`（`minHitHeight = 40`），不改变桌面视觉渲染。
- 单指垂直拖动超过阈值（`28px`）时派发 `TSG.UIHitbox.handleWheel`（不触发误点击）。

### 3.4 P3.5-4：移动测试存档互通与真机校验

- 顶栏/设置面板 JSON 存档导入/导出在移动端正常响应，热区不被虚拟按键遮挡。
- 真机校验矩阵：iOS Safari 横屏与 Android Chrome 横屏跑通"开局/导入桌面档 → 大地图移动 → 进城菜单 → 地宫探索 → 战斗与 `[R]` 复读 → 史官竹简 `[H]` → 存档"。
