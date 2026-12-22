# 《吞食天地：三国志改》外部素材目录与待补清单

把对应格式的文件放进指定子目录，刷新 [index.html](../index.html) 即可**自动替换显示/播放**；未放置的文件将继续沿用现有静默降级逻辑（内置 24×24 像素头像、11 套专属/通用战斗精灵、19 张像素瓦片、程序化场景背景与 Web Audio 复古合成器），**无需改动任何代码**，100% 兼容 `file://` 双击运行。

---

## 1. 现状总览与优先级汇总

| 优先级 | 类别 | 目录与命名规则 | 现状 / 总数 | 待补数量 | 缺省降级方式 |
| --- | --- | --- | --- | --- | --- |
| **P0** | 复古背景位图 | `assets/bg/<背景键>.jpg` | `7 / 7 ✅` | **0 张** | 程序化场景背景 |
| **P0** | 高清原声音乐（Lyria 3） | `assets/audio/bgm_<曲目>.mp3` | `0 / 6` | **6 首** | Web Audio 复古合成器 |
| **P1** | 预加载立绘（`PORTRAIT_IDS`） | `assets/portraits/<id>.jpg` | `19 / 24` | **5 张** | `24×24` 像素头像 / 通用头像 |
| **P2** | 其余名册立绘（按需加载） | `assets/portraits/<id>.png` | `0 / 34` | **34 张** | `24×24` 像素头像 / 通用头像 |
| **P2** | 战斗精灵（按需加载） | `assets/battle/<id>.png` | `6 / 64`（核心 6 将 `*_2f.png` 已就位 ✅） | **58 张**（余下 51 名将 + 7 兵种） | 12 套专属 / 通用 24×24 战斗精灵 |
| **P2** | 大地图瓦片（按需加载） | `assets/tiles/<瓦片键>.png` | `0 / 19` | **19 张** | 内置 16×16 像素瓦片 |
| **预留** | 武器贴图（`items.js` 22 把 / 5 系） | 暂无外部加载钩子 | — | 仅作规范备案 | `sprites.js` 内置 `WEAPON_OVERLAYS` 5 系像素叠加 |

> 扫描基准：`assets/`、`src/engine/assets.js`、`src/engine/sprites.js`、`src/engine/audio.js`、`src/data/items.js`、`src/data/generals.js`、`src/data/roster_ext.js`、`src/data/portraits.js`。

---

## 2. P0 待补：复古背景位图（7 张，`assets/bg/<背景键>.jpg`）

由 `TSG.Assets.BG_FILES` 预加载，经 `drawRetroBackground()` 以最近邻（`imageSmoothingEnabled = false`）`cover` 等比裁切渲染，**严禁调用 `getImageData()`**。

- **推荐尺寸**：`960×640` 或 `1920×1280`（严格 `3:2` 横版比例，JPG）。
- **视觉基调**：低饱和古风像素/复古水墨质感（漆金 `#C8A252`、朱砂 `#B83B2A`、青玉 `#5A8F7B`、宣纸 `#E6DEC8`、墨黑 `#0E0D0C`），避免霓虹与全屏泛光。

| 状态 | 背景键（ID） | 精确文件路径 | 尺寸 | 用途与构图要点 |
| --- | --- | --- | --- | --- |
| 已就位 ✅ | `title_main` | `assets/bg/title_main.jpg` | `1440×960` | 标题画面主视觉（兼 Steam 母版），**上方居中留白**放置标题文字 |
| 已就位 ✅ | `battle_siege` | `assets/bg/battle_siege.jpg` | `1440×960` | 攻城战（城墙关隘烽火背景，下半部适度暗化承接 UI） |
| 已就位 ✅ | `battle_cave` | `assets/bg/battle_cave.jpg` | `1440×960` | 地宫/洞穴战（幽暗岩壁与火把暖光） |
| 已就位 ✅ | `battle_plain` | `assets/bg/battle_plain.jpg` | `1440×960` | 平原野战（低饱和荒原远山与旌旗） |
| 已就位 ✅ | `battle_forest` | `assets/bg/battle_forest.jpg` | `1440×960` | 山林战（幽深松竹林径） |
| 已就位 ✅ | `battle_mountain` | `assets/bg/battle_mountain.jpg` | `1440×960` | 山地/险关战（峻岭云雾与栈道） |
| 已就位 ✅ | `battle_water` | `assets/bg/battle_water.jpg` | `1440×960` | 水战/赤壁/江夏（江涛战船与暮霭） |

---

## 3. P0 待补：高清原声音乐（6 首，`assets/audio/bgm_<曲目>.mp3`）

由 `src/engine/audio.js` 的 `HD_TRACK_MAP` 通过原生 `new Audio(path)` + `loop = true` 加载（无 `fetch()`），切歌自动 `0.45s` Crossfade。

- **格式要求**：MP3（建议 `128~192 kbps`、`44.1 kHz`、无缝循环首尾剪辑），单曲建议 `90~150s`。

| 状态 | 精确文件名与路径 | 映射场景键（`HD_TRACK_MAP`） | 风格建议 |
| --- | --- | --- | --- |
| 待补 | `assets/audio/bgm_title.mp3` | `title` | 标题开场：沉稳大气、铜管/古筝/太鼓 |
| 待补 | `assets/audio/bgm_chronicle.mp3` | `chronicle`、`council`、`weiCourt`、`wuCourt`、`epilogue` | 史官竹简/朝堂/抉择：古琴留白、零打击乐 |
| 待补 | `assets/audio/bgm_world.mp3` | `world`、`town`、`northExp` | 大地图/城内/北伐：苍茫行军与古镇安宁 |
| 待补 | `assets/audio/bgm_dungeon.mp3` | `dungeon` | 地宫探索：阴冷回响、低音拨弦与悬疑感 |
| 待补 | `assets/audio/bgm_battle.mp3` | `battle`、`chibi` | 常规战/赤壁水战：紧凑战鼓与弦乐推进 |
| 待补 | `assets/audio/bgm_boss.mp3` | `boss`、`finalBoss` | 攻城 Boss/终局战：厚重史诗压迫感 |

---

## 4. P1 待补：预加载立绘 JPG（`assets/portraits/<id>.jpg`，`TSG.Assets.PORTRAIT_IDS`）

> 重要：以下 24 个 ID 已写入 `src/engine/assets.js` 的 `PORTRAIT_IDS` 队列，运行期**强制读取 `.jpg`**，并在离屏 Canvas 自动量化缓存为 `40×40`、以最近邻绘制。
> - **推荐尺寸**：正方形源图（如 `512×512` / `256×256` / `40×40` 拼豆像素风；**严格无塑料圆孔、不做图纸导出**）。
> - **运行时只读巡检**：打开控制台执行 `TSG.Assets.getPortraitAudit()` 查看 `loaded / missing / pending / coveragePct / fallbackIds`，执行 `TSG.Assets.getAssetPairingAudit()` 查看 `bg / portrait / orphanedPortraits / zero404ManifestDriven`（兼容 `file://`，不调用 `fetch()` 与 `getImageData()`）。
> - **零 404 清单驱动**：`TSG.Assets.MANIFEST` 已精确登记磁盘实有 `7/7` 张背景 JPG 与 `19/19` 张立绘 JPG（未落盘的 `menghuo / tianyu / lukang / wudang / qiangdi` 移入 `pendingPortraits`，启动期不再盲探产生 404 报错；落盘后可用 `TSG.Assets.loadPortraitOnDemand(id)` 即时载入）。
> - **孤儿立绘清零**：`pangtong` 已补录进 `TSG.ROSTER_EXT`（`src/data/roster_ext.js`），对话/夜话/抉择/尾声统一通过 `TSG.Assets.resolveSpeaker()` 跨表检索 `GENERALS + ROSTER_EXT`，实现 `19/19` 已落盘立绘 100% 配对（`orphanedPortraits = []`）。

### 4.1 待补 5 张（`.jpg`，待生图配额恢复后补齐）

| 状态 | 武将 / 部队 ID | 精确文件路径 | 名称 | 阵营 | 内置 24px 降级 |
| --- | --- | --- | --- | --- | --- |
| 待补 | `menghuo` | `assets/portraits/menghuo.jpg` | 孟获 | 群雄 | 无（回退通用） |
| 待补 | `tianyu` | `assets/portraits/tianyu.jpg` | 田豫 | 魏 | 无（回退通用） |
| 待补 | `lukang` | `assets/portraits/lukang.jpg` | 陆抗 | 吴 | 有专属 `24×24` |
| 待补 | `wudang` | `assets/portraits/wudang.jpg` | 无当飞军 | 蜀 | 无（回退通用） |
| 待补 | `qiangdi` | `assets/portraits/qiangdi.jpg` | 羌氐义军 | 蜀 | 无（回退通用） |

### 4.2 已就位 19 张（`.jpg`，`1024×1024`，无需重补）

- **原有 12 张**：`caocao`（曹操）、`guanyu`（关羽）、`liubei`（刘备）、`pangtong`（庞统）、`simayan`（司马炎）、`simayi`（司马懿）、`weiyan`（魏延）、`zhangfei`（张飞）、`zhangjiao`（张角）、`zhaoyun`（赵云）、`zhouyu`（周瑜）、`zhugeliang`（诸葛亮）。
- **新增 7 张 ✅**：`zhangliao`（张辽）、`zhugejin`（诸葛瑾）、`luxun`（陆逊）、`lumeng`（吕蒙）、`xiahouba`（夏侯霸）、`guohuai`（郭淮）、`dengai`（邓艾）。

---

## 5. P2 可选待补：其余 34 名武将立绘 PNG（`assets/portraits/<id>.png`）

> **格式关键差异**：以下 34 位名册角色未列入 `TSG.Assets.PORTRAIT_IDS`，由 `TSG.Sprites.drawPortrait` 回退调用 `TSG.Assets.get('portraits', id)`，因此**必须放置 `.png`**（若想改用 `.jpg` 自动 `40×40` 量化管线，需后续另行将其加入 `PORTRAIT_IDS`）。
> - **推荐尺寸**：`96×96` 或 `64×64` 正方形 PNG（无透明或透明底均可，以最近邻绘制）。

### 5.1 优先建议补齐：当前无专属 `24×24` 像素头像（18 位，回退通用 `warrior` / `strategist`）

| ID | 精确路径 | 名称 | 阵营 | 来源 |
| --- | --- | --- | --- | --- |
| `xiahouyuan` | `assets/portraits/xiahouyuan.png` | 夏侯渊 | 魏 | `generals.js` |
| `xuchu` | `assets/portraits/xuchu.png` | 许褚 | 魏 | `generals.js` |
| `guojia` | `assets/portraits/guojia.png` | 郭嘉 | 魏 | `generals.js`（现回退 `strategist`） |
| `sunjian` | `assets/portraits/sunjian.png` | 孙坚 | 吴 | `generals.js` |
| `sunce` | `assets/portraits/sunce.png` | 孙策 | 吴 | `generals.js` |
| `chengpu` | `assets/portraits/chengpu.png` | 程普 | 吴 | `generals.js` |
| `huanggai` | `assets/portraits/huanggai.png` | 黄盖 | 吴 | `generals.js` |
| `zhangbao` | `assets/portraits/zhangbao.png` | 张宝 | 黄巾 | `generals.js`（现回退 `strategist`） |
| `zhangliang` | `assets/portraits/zhangliang.png` | 张梁 | 黄巾 | `generals.js` |
| `yanliang` | `assets/portraits/yanliang.png` | 颜良 | 袁绍 | `generals.js` |
| `wenchou` | `assets/portraits/wenchou.png` | 文丑 | 袁绍 | `generals.js` |
| `chengong` | `assets/portraits/chengong.png` | 陈宫 | 群雄 | `generals.js`（现回退 `strategist`） |
| `zhonghui` | `assets/portraits/zhonghui.png` | 钟会 | 晋 | `generals.js` |
| `chengyuanzhi` | `assets/portraits/chengyuanzhi.png` | 程远志 | 黄巾 | `generals.js` |
| `dengmao` | `assets/portraits/dengmao.png` | 邓茂 | 黄巾 | `generals.js` |
| `caimao` | `assets/portraits/caimao.png` | 蔡瑁 | 魏 | `generals.js` |
| `shanyue` | `assets/portraits/shanyue.png` | 山越首领 | 群雄 | `roster_ext.js` |
| `yongkai` | `assets/portraits/yongkai.png` | 雍闿 | 群雄 | `roster_ext.js` |

### 5.2 次优可选：已有专属 `24×24` 像素头像（16 位）

| ID | 精确路径 | 名称 | 阵营 |
| --- | --- | --- | --- |
| `huangzhong` | `assets/portraits/huangzhong.png` | 黄忠 | 蜀 |
| `machao` | `assets/portraits/machao.png` | 马超 | 蜀 |
| `jianyon` | `assets/portraits/jianyon.png` | 简雍 | 蜀 |
| `jiangwei` | `assets/portraits/jiangwei.png` | 姜维 | 蜀 |
| `xiahoudun` | `assets/portraits/xiahoudun.png` | 夏侯惇 | 魏 |
| `caoren` | `assets/portraits/caoren.png` | 曹仁 | 魏 |
| `zhanghe` | `assets/portraits/zhanghe.png` | 张郃 | 魏 |
| `ganning` | `assets/portraits/ganning.png` | 甘宁 | 吴 |
| `taishici` | `assets/portraits/taishici.png` | 太史慈 | 吴 |
| `huaxiong` | `assets/portraits/huaxiong.png` | 华雄 | 董卓 |
| `lvbu` | `assets/portraits/lvbu.png` | 吕布 | 董卓 |
| `dongzhuo` | `assets/portraits/dongzhuo.png` | 董卓 | 董卓 |
| `yuanshao` | `assets/portraits/yuanshao.png` | 袁绍 | 袁绍 |
| `zhangren` | `assets/portraits/zhangren.png` | 张任 | 群雄 |
| `simazhao` | `assets/portraits/simazhao.png` | 司马昭 | 晋（现映射 `simayi` 头像） |
| `duyu` | `assets/portraits/duyu.png` | 杜预 | 晋 |

---

## 6. P2 可选待补：战斗精灵（`assets/battle/`）与大地图瓦片（`assets/tiles/`）

### 6.1 战斗武将与兵种精灵（`assets/battle/`）

#### 6.1.1 核心 6 将 2 帧透明 PNG 战斗精灵表（已就位 `6 / 6 ✅`）

由 `tools/build_core6_spritesheets.js` 零依赖导出自 `src/engine/sprites.js` 的 `BESPOKE_BATTLE`（含补齐的 `caocao` 专属 24×24 矩阵），已登记至 `TSG.Assets.MANIFEST.battle`、`data/assets/characters_manifest.json` 与 `TSG.CharArtLoader`。

- **尺寸与布局**：`96×48` 8-bit RGBA 透明底 PNG（2× 最近邻整数放大）；左半 `(0..47, 0..47)` 为 `idle` 帧，右半 `(48..95, 0..47)` 为 `attack` 帧，面朝右侧（敌方自动镜像）。
- **缺图回退**：运行期任一文件缺失或加载失败时静默回退至 `TSG.Sprites.drawBattle` 内置像素精灵，零启动阻塞、零报错。

| 状态 | `characters_manifest.json` ID | 精确文件路径 | 尺寸 | 说明 |
| --- | --- | --- | --- | --- |
| 已就位 ✅ | `liu_bei` | `assets/battle/liubei_2f.png` | `96×48` | 刘备（双股剑 · `idle/attack`） |
| 已就位 ✅ | `guan_yu` | `assets/battle/guanyu_2f.png` | `96×48` | 关羽（青龙偃月刀 · `idle/attack`） |
| 已就位 ✅ | `zhang_fei` | `assets/battle/zhangfei_2f.png` | `96×48` | 张飞（丈八蛇矛 · `idle/attack`） |
| 已就位 ✅ | `zhao_yun` | `assets/battle/zhaoyun_2f.png` | `96×48` | 赵云（亮银枪 · `idle/attack`） |
| 已就位 ✅ | `cao_cao` | `assets/battle/caocao_2f.png` | `96×48` | 曹操（倚天剑 · 新增专属精灵 · `idle/attack`） |
| 已就位 ✅ | `zhuge_liang` | `assets/battle/zhugeliang_2f.png` | `96×48` | 诸葛亮（白羽扇 · `idle/attack`） |

#### 6.1.2 其余战斗武将与兵种精灵（`assets/battle/<id>.png`，0 / 58 待补）

- **推荐尺寸**：`48×48` 或 `64×64` **透明底 PNG**，**面朝右侧**（敌方由渲染层自动水平镜像朝左）。
- **内置已有 12 套专属 `24×24` 像素战斗精灵（`BESPOKE_BATTLE`）**：
  `liubei`、`guanyu`、`zhangfei`、`zhaoyun`、`caocao`（新增）、`zhugeliang`、`jiangwei`、`zhangjiao`、`lvbu`、`zhouyu`、`simayi`、`simayan`。
- **其余 45 位名将 ID（现用 `BATTLE` 通用动作帧 + `WEAPON_OVERLAYS`）**：
  - 蜀：`huangzhong`、`machao`、`weiyan`、`jianyon`、`xiahouba`、`wudang`、`qiangdi`
  - 魏：`xiahoudun`、`xiahouyuan`、`caoren`、`zhangliao`、`xuchu`、`guojia`、`zhanghe`、`guohuai`、`tianyu`、`caimao`
  - 吴：`sunjian`、`sunce`、`ganning`、`taishici`、`chengpu`、`huanggai`、`zhugejin`、`luxun`、`lumeng`、`lukang`
  - 晋：`dengai`、`zhonghui`、`simazhao`、`duyu`
  - 群雄/黄巾/董卓/袁绍：`zhangbao`、`zhangliang`、`chengyuanzhi`、`dengmao`、`huaxiong`、`dongzhuo`、`yuanshao`、`yanliang`、`wenchou`、`zhangren`、`chengong`、`menghuo`、`shanyue`、`yongkai`
- **7 类通用兵种 ID（`assets/battle/<id>.png`）**：
  `huangjin`（黄巾贼）、`xiliang`（西凉骑）、`jingbing`（荆州兵）、`shuijun`（江东水军）、`hubao`（虎豹骑）、`jinbing`（晋军精锐）、`shanzei`（山贼喽啰）。
  - 注：`src/engine/sprites.js` 的通用兵种基准帧为 `BATTLE` 的 12 帧（`blade0/1`、`spear0/1`、`halberd0/1`、`strategist0/1`、`lord0/1`、`soldier0/1`）。

### 6.2 大地图瓦片（`assets/tiles/<瓦片键>.png`，0 / 19）

- **推荐尺寸**：`32×32` 或 `16×16` PNG（按 `imageSmoothingEnabled = false` 缩放至 `32×32` 显示）。
- **全部 19 个精确文件名**（较旧文档补齐了 `sparkle0`、`sparkle1`、`cave`）：
  - `assets/tiles/plain1.png`、`assets/tiles/plain2.png`（草地变体）
  - `assets/tiles/forest.png`（树林）
  - `assets/tiles/mountain.png`（山岩）
  - `assets/tiles/water0.png`、`assets/tiles/water1.png`、`assets/tiles/water2.png`（3 帧动态水波）
  - `assets/tiles/road.png`（官道）、`assets/tiles/bridge.png`（桥梁）
  - `assets/tiles/village.png`（村落）、`assets/tiles/city0.png`、`assets/tiles/city1.png`（城池易帜/动画）
  - `assets/tiles/gate0.png`、`assets/tiles/gate1.png`（关隘动画）
  - `assets/tiles/chestClosed.png`、`assets/tiles/chestOpen.png`（宝箱）
  - `assets/tiles/sparkle0.png`、`assets/tiles/sparkle1.png`（隐藏宝物微芒 2 帧）
  - `assets/tiles/cave.png`（地宫洞口）

---

## 7. 武器明细与现状说明（`src/data/items.js` · 22 把 / 5 系）

> **当前无外部武器图片加载钩子**：武器视觉目前全部由 `src/engine/sprites.js` 内置的 `WEAPON_OVERLAYS`（5 套像素叠加：`spear`、`blade`、`sword`、`bow`、`fan`）及专属精灵突刺微芒绘制；以下列表供后续若开放物品图标/武器独立贴图（建议 `24×24` 或 `32×32` 透明底 PNG）时对照备案。

| 武器系（`weaponType`） | 数量 | 武器 ID → 中文名 |
| --- | --- | --- |
| `sword`（佩剑） | 4 | `duanjian`（短剑）、`qingtongjian`（青铜双剑）、`yitianjian`（倚天佩剑）、`qilinjian`（麒麟宝剑 · 隐藏神兵） |
| `spear`（长枪） | 5 | `tieqiang`（铁枪）、`liangyinqiang`（亮银枪）、`longdanqiang`（龙胆亮银枪）、`fangtianji`（方天画戟）、`zhangbashemao`（丈八蛇矛 · 隐藏神兵） |
| `blade`（大刀） | 6 | `huanshoudao`（环首大刀）、`gangdao`（钢刀）、`gudingdao`（古锭刀）、`qinglongdao`（青龙偃月刀）、`pozhidao`（破阵重刀）、`qixingbao`（七星宝刀 · 隐藏神兵） |
| `bow`（强弓） | 3 | `sangmugong`（桑木猎弓）、`luorigong`（落日强弓）、`chuanyunnu`（穿云连弩） |
| `fan`（羽扇） | 4 | `baiyushan`（白羽策扇）、`heyushan`（鹤羽宝扇）、`qixingshan`（七星羽扇）、`yuyushan`（羽扇纶巾 · 隐藏神兵） |
