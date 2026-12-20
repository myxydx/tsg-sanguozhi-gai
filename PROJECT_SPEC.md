# PROJECT_SPEC — 《吞食天地：三国志改》工作室开发契约

> 供所有专职 Agent 开工前速读（控制 Token，免去反复全库扫描）。

## 1. 运行环境与红线约束
- 零依赖纯前端：HTML5 Canvas `960×640` + CSS + classic `<script>` 挂在 `window.TSG` 上（**严禁 ES modules / 构建工具 / 对外链图片 `getImageData()`**），必须支持 `file://` 双击 [index.html](index.html) 运行。
- **用户硬性禁令**：不加觉醒系统、不加必杀技/怒气、不加二周目（NG+）、不加开放支线任务追踪器、不加全图鉴、不加武将专属套装。
- **UI 偏好**：聊天中给选项一律用纯文本编号，不使用 `ask_question` 弹窗。

## 2. 脚本加载顺序（`index.html`）
1. `src/config.js`
2. `src/data/skills.js` → `items.js` → `generals.js` → `dungeons.js` → `maps.js` → `story.js` → `portraits.js`
3. `src/engine/audio.js` → `save.js` → `assets.js` → `sprites.js` → `renderer.js` → `battle.js`
4. `src/scenes/town.js` → `town_walk.js` → `dungeon.js` → `world.js` → `main.js`

## 3. 部门文件归属（并行开发严禁越界）
| 部门 | 专属文件 |
| --- | --- |
| 技术/架构组 | `index.html`, `style.css`, `src/config.js`, `src/engine/save.js`, `PROJECT_SPEC.md` |
| 策划/数值 & 玩法/肉鸽组 | `src/data/skills.js`, `src/data/items.js`, `src/data/generals.js`, `src/data/dungeons.js`, `src/engine/battle.js`, `src/scenes/dungeon.js`, `src/scenes/town.js`, `src/scenes/main.js` |
| 像素美术与场景组 | `src/data/portraits.js`, `src/engine/sprites.js`, `src/engine/renderer.js`, `src/scenes/town_walk.js`, `src/scenes/world.js` |
| 叙事与剧本组 | `src/data/story.js`, `src/data/maps.js`（仅剧情对话文本） |
| FC 音乐与音效组 | `src/engine/audio.js` |
| QA 与平衡测试官 | 仅运行检查并在 scratch 目录编写测试脚本（**只读 `src/`**） |

## 4. 核心数据契约
- **`state.caveEffects`**（最多 3 槽，存档持久化）：`[{ id, battlesLeft }]`
  - 6 条 `mixed`（4 战）：`beishui`, `shihun`, `tanlang`, `pojun`, `tiebi`, `huichun`
  - 4 条 `debuff`（3 战）：`curse_chill`, `curse_rust`, `curse_drain`, `curse_bleed`
  - 工具函数：`TSG.ROGUE_EFFECTS`, `TSG.ROGUE_PERKS`, `TSG.ROGUE_DEBUFFS`, `TSG.addCaveEffect(state, id)`, `TSG.cleanseCaveDebuffs(state)`
- **`TSG.PORTRAITS`**（`src/data/portraits.js`）：每张严格 `24×24`，合法色板字符：`.` `k` `c` `C` `d` `a` `f` `F` `s` `S` `w` `W` `e` `b` `B` `r`，零重复键。
- **`src/data/story.js` 契约**：
  - `TSG.OPENING_DIALOG`: `[{ speaker, text }]`
  - `TSG.CAMP_BANTER`: 10 章二维数组 `[[{ speaker, text }]]`
  - `TSG.RECRUIT_LINES`: `{ [generalId]: { accept: string, refuse: string } }`
  - `TSG.EPILOGUE_SLIDES`: `[{ title, subtitle, speaker?, text }]`
  - `TSG.CAVE_LORE`: `{ stele: string[], spring: string[], curseBox: string[], merchant: string[], ambush: string[] }`
- **音频 API**（`src/engine/audio.js`）：
  - 曲目（13 首，严格 64 步四声道）：`title, world, town, dungeon, battle, boss, finalBoss, epilogue, chibi, northExp, council, weiCourt, wuCourt`
  - 动态分层：`setIntensity(0|1)`（`1` 叠加铜管/双倍太鼓/高频弦乐）
  - 音效：`curse`, `purify`, `chapterStart`, `descend`, `cutin`, `shutter`, `slashBlade`, `thrustSpear`, `heavySmash`, `bowShot`, `fireCast`, `waterCast`, `rockCast`, `armorBreak`, `guardBlock`, `synergyTrigger`
  - 控制方法：`toggleMute()`, `toggleBGM()`, `toggleSFX()`, `setBGMVolume(vol)`, `getBGMVolume()`, `cycleBGMVolume()`, `setTempoScale(scale)`
- **统一像素质感资产加载器**（`src/engine/assets.js`）：
  - `TSG.Assets.preloadAll()`, `getPortrait(id)`, `getPixelizedPortrait(id)`（80×80 离屏量化缓存 + 最近邻缩放）, `hasHDPortrait(id)`, `drawHDPortrait(ctx, id, x, y, w, h, opts)`（读取 `assets/portraits/<id>.jpg`，零外链、严禁 `getImageData`）
- **武器系、魏吴幕间与通关彩蛋**（`src/config.js` / `src/data/items.js` / `src/data/story.js` / `src/engine/save.js`）：
  - `TSG.WEAPON_TYPES`（`spear, blade, sword, bow, fan`）与 `TSG.getUnitWeaponType(unit)`
  - `TSG.INTERLUDES`（6 幕魏/吴/晋群像插叙，按 `afterChapterIdx` 触发）
  - `TSG.MODERN_GIFT_EGG`（通关彩蛋《武侯的现代锦囊》，4 选项，仅剧情重温、非二周目）
  - `TSG.Save.markCleared()` / `isCleared()`（解锁标题彩蛋入口）
- **阵位、职能、羁绊与士气**（`src/config.js` / `src/data/generals.js` / `src/data/items.js` / `src/data/story.js`）：
  - `TSG.ROW_SLOTS`（`front`/`mid`/`back`）与 `TSG.getSlotRow(idx)`；`TSG.ROLES`（6 职能）与 `TSG.getGeneralRole(gen)` / `TSG.getWeaponSFX(gen)`
  - `TSG.SYNERGIES`（7 大历史羁绊）与 `TSG.getActiveSynergies(party)`
  - `TSG.MORALE`（`MIN 0 / MAX 100 / START 50 / HIGH 75 / LOW 25`）
  - 4 种稀缺战术道具：`yanmudan`, `pojiashi`, `zhifengfu`, `tishenmuren`
  - `TSG.BOND_BANTERS`（8 组羁绊短剧，存档字段 `state.seenBondBanters`）
  - `TSG.STRATEGIC_CHOICES`（5 大历史双线抉择，存档字段 `state.choices`）
- **存档、难度与设置**：
  - `TSG.DIFFICULTIES`: `{ normal, strategist, epic }`（`enemyHp`, `enemyAtk`, `expMult`）；`TSG.DIFFICULTY_ORDER`
  - `TSG.SETTINGS`: `{ bgmVol, sfxMuted, battleSpeed, difficulty, commandMode }`（`'manual'` 逐将下令 / `'squad'` 全军快捷）
  - `TSG.Save.save('auto'|1..3, state)` / `load` / `getSummary` / `saveSettings` / `loadSettings` / `exportAllJSON` / `importAllJSON`
  - `TSG.CONFIG.BATTLE_SPEED`（`1` 或 `2`）
- **武将专属战术被动与特写契约**：
  - `TSG.GENERAL_PASSIVES`（`src/data/generals.js`）：10 名核心武将战术被动（非割草）
  - `TSG.CUTIN_QUOTES`（`src/data/story.js`）：10 名武将 + 5 大 Boss 的 `{ title, quote }`
  - `TSG.Renderer.drawCutInBanner(ctx, cutin)` / `drawTransition(ctx, tr)` / `drawDungeonTile(ctx, biome, ch, x, y, size, tick)` / `drawDungeonAtmosphere(ctx, biome, w, h, tick)`
  - 7 大地宫生态 `biome`：`cave`, `crypt`, `tomb`, `waterway`, `cliff`, `altar`, `sanctum`
