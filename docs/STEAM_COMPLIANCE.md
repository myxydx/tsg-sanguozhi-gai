# STEAM_COMPLIANCE — 原创更名审计与 Steam AI 内容披露清单

> **归属任务**：`SYNC_HUB TASK: 008_steam_compliance_and_packaging_prep`（Phase 4 / P4-1）  
> **适用基线**：`v1.0.7-task008`（零依赖原生 JS IIFE，`100% file://` 离线运行，`window.TSG_ASSET_VERSION = '1.0.7'`）  
> **兼容性红线**：本阶段仅建立合规审计表、声明式品牌配置 `TSG.BRAND` 与 Steamworks 申报稿，**不破坏既有存档 Key、不改变当前演示页面 `<title>`**，待商业化发行拍板后一键切换。

---

## 1. 遗留 IP 与第三方商标字样审计

### 1.1 用户可见界面（HTML / Canvas / 通关与彩蛋）

| 文件 | 位置 | 当前字符串 | 合规风险等级 | 说明 |
| --- | --- | --- | --- | --- |
| `index.html` | L7 | `<title>吞食天地：三国志改</title>` | **高** | 含 Capcom《吞食天地》/ 光荣《三国志》联想词 |
| `index.html` | L15 | `<span class="title">吞食天地：三国志改</span>` | **高** | 顶栏标题直接面向玩家与商店截图 |
| `index.html` | L16 | `<span class="tag">FC RETRO</span>` | **中** | `FC` 易联想任天堂 Famicom 商标，建议改为 `RETRO RPG` |
| `src/scenes/main.js` | L2046 | `'吞 食 天 地'` | **高** | 主标题 Canvas 醒目大字 |
| `src/scenes/main.js` | L2047 | `'— 暗影龙玺 · 蜀汉逆天改命（184～280）—'` | 低 | 原创副标题，可保留 |
| `src/scenes/main.js` | L2048 | `'桃园新手村起步 × 420×300 宏大九州 × 十章魔改剧情 × 招降名将'` | 低 | 原创卖点文案，建议发行前精简“魔改”措辞 |
| `src/scenes/main.js` | 尾声 / `chronicle_ui.js` / `modernEgg` | `《季汉本纪》`、`黄巾至归晋 · 天下一统`、`武侯的现代锦囊` | **无风险** | 已完全基于公版三国史料与原创设定 |

> 注：本仓库根目录无 `README.md`；发行说明与商店文案以 `docs/` 下各文件及 `assets/README.md` 为审计基准。

### 1.2 非用户可见代码注释（公开源码或开源包前建议清理）

| 文件 | 行号 | 当前注释关键词 | 建议动作 |
| --- | --- | --- | --- |
| `src/engine/sprites.js` | L86 | `经典 FC 地形与建筑点阵` | 替换为 `复古 16×16 地形与建筑点阵` |
| `src/engine/sprites.js` | L455 | `原版 Capcom 吞食天地风格 Q版二头身` | 替换为 `复古像素风 Q版二头身` |
| `src/engine/sprites.js` | L567 | `原版 FC 吞食天地风格 Q版厚实战斗武将` | 替换为 `复古像素风 Q版战斗武将` |
| `src/engine/sprites.js` | L1926 | `光荣三国志风格精绘像素头像` | 替换为 `古风精绘像素头像` |
| `src/scenes/world.js` | L800 | `经典吞食天地排队行军队列` | 替换为 `经典队列行军跟随` |
| `src/engine/audio.js` | L1722 | `经典 FC/SFC 遇敌百叶窗切入呼啸扫频` | 替换为 `复古 RPG 遇敌百叶窗扫频` |
| `src/engine/renderer.js` | L3478 | `经典 FC/SFC 遇敌百叶窗横条切屏` | 替换为 `复古 RPG 遇敌百叶窗切屏` |

### 1.3 文档与商店对外文案

以下文档当前标题含有《吞食天地：三国志改》，在撰写 Steam 商店页面、宣传视频与新闻稿前必须替换为原创发行名：

- `CURRENT_STATE.md` / `docs/CURRENT_STATE.md`
- `PROJECT_SPEC.md`
- `docs/ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/CHANGELOG.md`
- `assets/README.md`

---

## 2. 声明式更名映射表与存档 Key 冻结保障

### 2.1 品牌与展示文案映射表（由 `src/config.js` 的 `TSG.BRAND` 托管）

| 展示位置 / 文件 | 当前字样 | 建议原创 Steam 发行字样 | 对应配置键 / 切换开关 |
| --- | --- | --- | --- |
| 浏览器/窗口 `<title>` (`index.html`) | `吞食天地：三国志改` | `季汉本纪：九州逆命`（英文：`Chronicles of Shu-Han: Mandate Rewritten`） | `TSG.BRAND.steamCandidate.title` / `titleEn` |
| 顶栏标题 (`index.html` `.title`) | `吞食天地：三国志改` | `季汉本纪：九州逆命` | `TSG.BRAND.steamCandidate.title` |
| 顶栏徽标 (`index.html` `.tag`) | `FC RETRO` | `RETRO RPG` | `TSG.BRAND.steamCandidate.badge` |
| 主标题大字 (`src/scenes/main.js`) | `吞 食 天 地` | `季 汉 本 纪` | `TSG.BRAND.steamCandidate.titleDisplay` |
| 主标题副标 (`src/scenes/main.js`) | `暗影龙玺 · 蜀汉逆天改命（184～280）` | `暗影龙玺 · 蜀汉逆天改命（184～280）` | `TSG.BRAND.steamCandidate.subtitle` |
| 标题卖点条 (`src/scenes/main.js`) | `桃园新手村起步 × 420×300 宏大九州 × 十章魔改剧情 × 招降名将` | `桃园起步 × 宏大九州 × 十章史传抉择 × 四幕群像本纪` | `TSG.BRAND.steamCandidate.tagline` |
| 战史长卷标题 (`chronicle_ui.js`) | `《季汉本纪》战史长卷` | `《季汉本纪》战史长卷`（无需修改） | `TSG.BRAND.steamCandidate.scrollTitle` |

> **切换方式**：在不破坏当前测试与在线试玩的前提下，发行构建时仅需在 `index.html` 加载 `config.js` 之前注入 `window.TSG_BRAND_OVERRIDE = { title: '季汉本纪：九州逆命', ... }` 并同步更新 HTML 静态 `<title>` / `.title` / `.tag` 与 `STEAM` 商店素材。

### 2.2 存档 Key 冻结保障（严禁更名）

为保证浏览器试玩档、JSON 导出备份与 Steam Cloud 迁移档 **100% 向后兼容**，以下 `localStorage` / `TSG.StorageAdapter` 键名与导出标识永久冻结，**严禁随品牌更名而更改**：

| 存储键 / 标识 | 所在文件 | 用途 | 状态 |
| --- | --- | --- | --- |
| `tsg_fc_save_auto` | `src/engine/save.js` | 自动存档槽 | **冻结（禁改）** |
| `tsg_fc_save_1` / `tsg_fc_save_2` / `tsg_fc_save_3` | `src/engine/save.js` | 三个手动存档槽 | **冻结（禁改）** |
| `tsg_fc_settings_v1` | `src/engine/save.js` | 音量、倍速、难度、指挥模式设置 | **冻结（禁改）** |
| `tsg_fc_cleared_v1` | `src/engine/save.js` | 周目通关解锁标记（武侯锦囊彩蛋） | **冻结（禁改）** |
| `tsg_audio_prefs` | `src/engine/audio.js` | 音频分轨偏好与音源模式 | **冻结（禁改）** |
| Export JSON `app: 'tsg_fc'` | `src/engine/save.js` | 全量 JSON 备份格式校验标识 | **冻结（禁改）** |

---

## 3. Steam AI 生成内容披露核对表（Steamworks Pre-Generated vs Live-Generated）

### 3.1 预生成 AI 视觉资产（Pre-Generated AI Visual Assets）

- **状态**：**是（需申报）**
- **已随包内置的 19 张角色立绘 JPG（`assets/portraits/*.jpg`）**：
  - 核心 6 将：`caocao.jpg`, `guanyu.jpg`, `liubei.jpg`, `zhangfei.jpg`, `zhaoyun.jpg`, `zhugeliang.jpg`
  - 其他 13 名武将：`dengai.jpg`, `guohuai.jpg`, `lumeng.jpg`, `luxun.jpg`, `pangtong.jpg`, `simayan.jpg`, `simayi.jpg`, `weiyan.jpg`, `xiahouba.jpg`, `zhangjiao.jpg`, `zhangliao.jpg`, `zhouyu.jpg`, `zhugejin.jpg`
  - 运行时管线：浏览器端通过离屏 Canvas 缩放量化为 `64×64` 复古像素风（`imageSmoothingEnabled = false`，无 `getImageData()`），作为对话/幕间/Cut-in 肖像显示。
- **已随包内置的 7 张复古背景 JPG（`assets/bg/*.jpg`）**：
  - `title_main.jpg`, `battle_siege.jpg`, `battle_cave.jpg`, `battle_plain.jpg`, `battle_forest.jpg`, `battle_mountain.jpg`, `battle_water.jpg`
- **暂缓未随包资产（5 张 P1 立绘）**：
  - `menghuo.jpg`, `tianyu.jpg`, `lukang.jpg`, `wudang.jpg`, `qiangdi.jpg`
  - 当前状态：**未打入发布包（MANIFEST 零 404 盲探，走内置像素头像回退）**；如后续版本补齐随包，须同步更新 Steam 申报清单并复核版权与风格一致性。

### 3.2 预生成 AI 叙事草稿与音频资产（Pre-Generated Narrative & Audio）

- **叙事与文本草稿**：**是（需申报 — AI 辅助起草 + 人工史料校订）**
  - 部分对白、地方志、密信、四幕本纪事件与挽歌草稿在创作期使用大语言模型辅助起草，并经人工依据公版古籍（《三国志》《华阳国志》《三国演义》）逐条校订、去水化与时间线审核（含 `DeathProtocolValidator` 强校验）。
- **程序化 Web Audio 合成音频（当前随包生效）**：**否（非生成式 AI）**
  - 随包运行的 13 首 64 步四声道背景配乐与 40+ 差异化音效均由 `src/engine/audio.js` 通过确定性代码实时调用 Web Audio API 合成。
- **暂缓未随包音频（6 首 Lyria BGM MP3）**：
  - `assets/audio/bgm_*.mp3` 当前状态：**未打入发布包（仅保留目录占位 `.keep`）**；若后续启用并随包发布，须在 Steamworks「Pre-Generated AI Audio」栏目追加申报。

### 3.3 纯手写 / 代码驱动资产（非 AI — Non-AI）

- **零依赖原生 JS 引擎与玩法逻辑**：`index.html`, `style.css`, `src/config.js`, `src/engine/*.js`, `src/scenes/*.js`, `src/data/*.js`（战斗公式、Buff 引擎、存档归一化、四幕状态机、触控/手柄适配器、`SteamBridge`）。
- **核心 6 将 2 帧透明像素战斗精灵表（`assets/battle/*_2f.png`，`96×48`）**：
  - `caocao_2f.png`, `guanyu_2f.png`, `liubei_2f.png`, `zhangfei_2f.png`, `zhaoyun_2f.png`, `zhugeliang_2f.png`
  - 由仓库脚本 `tools/build_core6_spritesheets.js` 确定性绘制导出（非 AI 图像生成）。
- **内置 32 张 `24×24` 字符色板像素头像**：`src/data/portraits.js`。
- **程序化地形、城池、行走小人与战斗特效矩阵**：`src/engine/sprites.js`, `src/engine/actor_anim.js`, `src/engine/battle_vfx.js`。

### 3.4 实时生成式 AI 内容（Live-Generated AI Content）

- **状态**：**否（None / No）**
- 本游戏为 100% 离线单机客户端，运行时**零外部 API 调用、零网络请求、零 `fetch()`、零实时模型推理**，不存在任何玩家交互期实时生成内容。

---

## 4. Steamworks 商店页披露文案草稿（可直接粘贴）

### 中文（简体）

> **AI 生成内容披露**：  
> 本作在开发阶段使用预生成 AI 工具辅助制作了以下静态美术资源，并经人工筛选、色调统一与像素化后处理：19 张武将半身立绘与 7 张场景/战斗背景图。部分剧情对白与史传草稿曾使用 AI 工具辅助起草，后经开发者对照公版史料（《三国志》《华阳国志》等）人工校订重写。游戏全部程序代码、数值平衡、战斗引擎、6 名核心武将 2 帧像素战斗精灵表（`*_2f.png`）、32 张内置 24×24 像素头像以及运行时 13 首 Web Audio 合成配乐均为代码驱动或手工制作。游戏不包含任何运行时实时生成的 AI 内容，全程可离线游玩。

### English

> **AI Generated Content Disclosure**:  
> During development, pre-generated AI tools were used to assist in creating the following static visual assets, which were manually curated, color-graded, and pixelized: 19 character portraits and 7 battle/title backgrounds. AI text tools were also used during early drafting for selected dialogue and historical notes, which were subsequently reviewed, edited, and rewritten by the developer against public-domain Three Kingdoms sources (*Records of the Three Kingdoms*, *Chronicles of Huayang*). All game code, balance systems, engine logic, the 6 core generals' 2-frame pixel battle spritesheets (`*_2f.png`), 32 built-in 24×24 pixel portraits, and the 13-track runtime Web Audio synthesizer soundtrack are code-driven / hand-crafted. This game contains **no live-generated AI content** and runs 100% offline.

---

## 5. 上架前最终核查清单（Checklist）

- [ ] 商业化定名拍板，更新 `index.html`、`TSG.BRAND` 覆盖与全部商店素材
- [ ] 清理第 1.2 节中非用户可见注释的第三方品牌词
- [ ] 确认 6 组冻结存档 Key 未被修改且旧存档可无损迁移
- [ ] 在 Steamworks 后台勾选 **Pre-Generated AI Content**，粘贴第 4 节披露说明
- [ ] 确认 **Live-Generated AI Content** 勾选为 **No**
- [ ] 若后续加入 5 张 P1 立绘或 6 首 Lyria BGM MP3，重新核对第 3 节清单并更新披露
