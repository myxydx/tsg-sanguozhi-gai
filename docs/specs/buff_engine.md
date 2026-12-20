# SPEC_01: 统一 Buff 调度层（TSG.Buffs）与开局状态归一化

> 对应 Google Docs：[SPEC_01_BuffEngine](https://docs.google.com/document/d/1v8gbFi6kKtdBaWd5AT2cm43szq3S57pXcBQeqqZEkYs/edit)
> 对应本地文件：`docs/specs/buff_engine.md`
> 关联路线图任务：`P1-1`、`P1-2`（目标版本 `v0.10.0`）

## 1. 目标与硬约束

- **目标**：抽离统一的跨战/战内 Buff 调度层 `src/engine/buffs.js`，收拢目前分散在 `state.caveEffects`、`state.chronicle.nextMoraleBonus` 和 `opts.strategicEffect` 的增益/减益逻辑，并修复 `startNewGame()` 与 `TSG.Save.normalize()` 的双轨状态不一致问题，为 Phase 2"常驻军营/行军正面 Buff"提供声明式扩展底座。
- **硬约束**：
  - 严格遵守零依赖原生 JS IIFE 规范，挂载至 `window.TSG.Buffs`。
  - 严禁重构 `battle.js` 核心回合循环，仅在指定生命周期节点插入钩子调用。
  - 必须 100% 向后兼容旧存档（通过 `TSG.Save.normalize()` 自动无损迁移）。

## 2. 数据结构契约

### 2.1 持久化字段（新增至 `TSG.Game.state`）

在 `state` 中新增 `activeBuffs` 数组，作为所有跨战 Buff 的唯一存储入口：

```js
activeBuffs: [
  {
    id: 'beishui',          // 对应 TSG.BUFF_DEFS 中的键名
    source: 'dungeon',      // 来源：'dungeon' | 'chronicle' | 'strategic' | 'camp' | 'battle'（仅单场）
    battlesLeft: 4,         // 剩余生效战次；-1 表示常驻（直到被主动移除或覆盖）
    stackGroup: 'dungeon',  // 互斥/槽位分组；同组超限时按 FIFO 顶替（dungeon 组上限 3）
    payload: {}             // 可选动态参数（如 { moraleBonus: 15 }）
  }
]
```

### 2.2 静态定义表（`TSG.BUFF_DEFS`）

所有 Buff 效果改为声明式定义，集中维护在 `src/engine/buffs.js` 顶部：

```js
TSG.BUFF_DEFS = {
  chronicle_morale: {
    name: '史官润色',
    desc: '开战初始士气提升',
    hooks: {
      onBattleStart(ctx, buff) {
        ctx.battle.morale = Math.min(100, ctx.battle.morale + (buff.payload.moraleBonus || 10));
      }
    }
  }
};
```

## 3. 核心 API 接口（`window.TSG.Buffs`）

- `add(state, buffObj)`：添加 Buff。若存在同 `id` 则刷新 `battlesLeft` 与 `payload`；若 `stackGroup === 'dungeon'` 且同组数量 >= 3，移除最早一条（FIFO）。
- `remove(state, id)`：按 ID 移除指定 Buff。
- `getActive(state, filter)`：返回当前生效的 Buff 列表（支持按 `source` / `stackGroup` / `id` / `kind` 过滤，供 UI 渲染与逻辑查询）。
- `trigger(hookName, ctx)`：按注册顺序执行所有生效 Buff 的对应钩子。支持 4 个标准时机：
  - `onBattleStart(ctx)`：`battle.js` 初始化战局完毕、进入首回合前触发。
  - `onTurnStart(ctx)`：每回合行动队列生成前触发。
  - `onDamageCalc(ctx)`：伤害结算公式内触发（可读写 `ctx.damageMult`、`ctx.defIgnore` 等）。
  - `onBattleWin(ctx)`：战斗胜利结算时触发（用于战后回血、额外掉落等），并在执行完毕后统一对所有 `battlesLeft > 0` 的 Buff 执行 `battlesLeft -= 1`，归零则自动移除。

## 4. 旧存档兼容与双轨修复（`save.js` & `main.js`）

- **`TSG.Save.normalize(state)`**：
  - 确保 `state.activeBuffs` 初始化为数组。
  - **自动迁移**：若旧存档存在非空的 `state.caveEffects`，将其逐条转入 `state.activeBuffs`（`source: 'dungeon', stackGroup: 'dungeon'`）并清空原数组；若 `state.chronicle && state.chronicle.nextMoraleBonus > 0`，转为 `chronicle_morale`（`battlesLeft: 1`）并归零原字段。
- **`main.js` 的 `startNewGame()`**：
  - 构造完初始 `this.state` 后，末尾强制执行 `this.state = TSG.Save.normalize(this.state)`，彻底消除开局与读档字段不一致的技术债。

## 5. 文件变更与加载顺序

- **新增**：`src/engine/buffs.js`
- **修改**：
  - `index.html`：在 `src/engine/battle.js` 之前插入 `<script src="src/engine/buffs.js"></script>`。
  - `src/engine/save.js`：补齐 `activeBuffs` 归一化与旧字段迁移逻辑。
  - `src/scenes/main.js`：`startNewGame()` 接入 `TSG.Save.normalize()`。
  - `src/engine/battle.js`：在开战、回合初、伤害计算、战后结算 4 处接入 `TSG.Buffs.trigger(...)`，替换原有散落的 `caveEffects` / `nextMoraleBonus` / `strategicEffect` 分支。

## 6. 验收标准与收尾动作

- 浏览器 `file://` 直接打开 `index.html` 无控制台报错。
- 新开局存档的 `state` 字段与读档归一化后完全一致。
- 地宫获取词条、史官润色加士气、战前双线抉择效果在战斗中正常触发，且战后 `battlesLeft` 正确递减并在归零后自动消失。
- 导入旧版本 JSON 存档时，原有 `caveEffects` 无损迁移至 `activeBuffs`。
- **文档收尾**：验收通过后，在本地同步更新 `docs/ROADMAP.md`（勾选 P1-1、P1-2）并在 `docs/CHANGELOG.md` 追加变更记录。
