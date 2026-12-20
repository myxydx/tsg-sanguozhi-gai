# SPEC_03: 常驻跨战军营与行军正面 Buff（P2-1）

> 对应 Google Docs：[SPEC_03_CampBuffs](https://docs.google.com/document/d/1X85QL6kM5gmc0k2UDM3Dl0EqCJ51cab6Xc4HYmLngtk/edit)
> 对应本地文件：`docs/specs/camp_buffs.md`
> 关联路线图任务：`P2-1`（目标版本 `v0.11.0`，前置依赖：`SPEC_01_BuffEngine`）

## 1. 目标与设计原则

- **目标**：缓解传统 JRPG 频繁回城住宿屋的跑图疲劳，同时增强大地图行军与攻城前的策略准备感。完全基于 `SPEC_01` 的 `TSG.Buffs` 调度层实现，零硬编码侵入 `battle.js`。
- **三类常驻/跨战正面机制**：
  - **出征军令（`stackGroup: 'camp_edict'`，上限 1，常驻 `battlesLeft: -1`）**：在任意己方城池的“军帐/内政”菜单颁布，全军生效，切换新军令自动覆盖旧军令。
  - **名城风物补给（`stackGroup: 'town_supply'`，上限 1，持续 `battlesLeft: 5`）**：在特定等级/区域己方城池花费少量黄金采买特产补给，提供 5 场跨战增益。
  - **战后休整（被动常驻或军令联动）**：通过 `onBattleWin` 钩子自动回复阵亡外的存活武将部分兵力与策略点，降低野外遇敌消耗。

## 2. 声明式配置表（写入 `src/engine/buffs.js` 的 `TSG.BUFF_DEFS`）

### 2.1 四大出征军令（免费颁布，切城可换）

| Buff ID | 名称 | 正史风文案（desc） | 触发钩子与数值效果 |
| --- | --- | --- | --- |
| `edict_supply` | **屯田休养令** | 寓兵于农，战罢辄整。每次胜战后全军自动收拢散卒。 | `onBattleWin`：存活我方武将回复 `12%` 最大兵力，全军回复 `15%` 最大 SP。 |
| `edict_vanguard` | **先登陷阵令** | 悬赏先登，锐气逼人。开战即占先机，首回合锋芒毕露。 | `onBattleStart`：初始士气 `+12`；`onDamageCalc`：仅第 1 回合我方前锋（下标 0..1）物理伤害 `×1.15`。 |
| `edict_discipline` | **严明军纪令** | 令行禁止，稳扎稳打。全军守御严密，不易为敌计所惑。 | `onDamageCalc`：我方受到的计策与物理伤害统一 `×0.92`（即减伤 8%）。 |
| `edict_forage` | **因粮于敌令** | 掠敌辎重，以战养战。克敌制胜时缴获倍增。 | `onBattleWin`：本场获得黄金 `+25%`，经验值 `+15%`。 |

### 2.2 四大名城风物补给（持续 5 战）

| Buff ID | 名称 | 售价（金） | 正史风文案（desc） | 触发钩子与数值效果 |
| --- | --- | --- | --- | --- |
| `supply_wine` | **蜀锦椒酒** | 120 | 巴蜀烈酒御寒壮胆，连战五阵士气不衰。 | `onBattleStart`：初始士气 `+15`；每回合初若士气 `< 50` 额外 `+5`。 |
| `supply_herbs` | **荆襄药囊** | 150 | 采江汉草药配伍随军，每回合缓释伤疲。 | `onTurnStart`：我方全体存活武将每回合回复 `4%` 最大兵力。 |
| `supply_arrows` | **幽燕强弩矢** | 180 | 精铁破甲箭簇，后军齐射可穿重甲。 | `onDamageCalc`：我方后军（下标 3..4）及弓兵系普攻无视目标 `15%` 防御（`defIgnore += 0.15`）。 |
| `supply_tea` | **建业清茗** | 160 | 吴越名茶清心醒脑，军师运筹帷幄不竭。 | `onTurnStart`：全军每回合自动回复 `3` 点 SP。 |

## 3. UI 入口与状态展示规范

- **城池菜单接入（`src/scenes/town.js`）**：
  - 在城池主菜单新增“军令与补给”入口。
  - 左侧列出 4 项出征军令（高亮当前生效项，选择即调用 `TSG.Buffs.add(state, { id, source: 'camp', battlesLeft: -1, stackGroup: 'camp_edict' })`）。
  - 右侧列出 4 项风物补给（显示售价、剩余战次，购买扣金并调用 `TSG.Buffs.add`）。
- **大地图与战前状态栏（`src/scenes/world.js` / `src/engine/battle.js`）**：
  - 大地图右下角与战斗顶部词条栏以紧凑角标形式展示当前生效的 `activeBuffs`（如 `[军令:屯田休养] [补给:荆襄药囊(4)]`）。

## 4. 验收标准与收尾动作

- 颁布军令后切换另一项军令，旧军令自动被替换，不会叠加生效。
- 采买风物补给后连续完成 5 场战斗，第 5 场战后自动失效；战败不扣除剩余战次。
- `edict_supply` 的战后自动回血/回 SP 在大地图与地宫战斗结算后均正确生效，且不超过 `maxSoldiers` / 最大 SP 上限。
- 运行 `node tests/sim_balance.js --runs=30 --seed=42` 确认新增 Buff 定义无语法与运行时异常。
- 验收通过后，在本地 `docs/ROADMAP.md` 勾选 `P2-1` 并在 `docs/CHANGELOG.md` 追加记录。
