# SPEC_07: Phase 3 音频基础打磨与双音源架构规格书（P3-3）

> 对应 Google Docs：`1vfwmV1E_xLQ_w8wyldOkRmkyFlf4h0qYA2w3-_Sf7Fw`  
> 关联路线图任务：`P3-3`（目标版本 `v1.0.0`）

## 第一部分：Lyria 3 高清原声曲目制作清单（6 首核心循环曲）

以下 6 首曲目用于通过 Google Lyria 3 生成 **30 秒可无缝循环**的克制古风大河剧配乐。生成后导出为 `.mp3`（推荐 128kbps 立体声）放入本地 `assets/audio/` 目录，由原生 `<audio>` 标签加载，100% 兼容 `file://` 协议。

| 编号 | 本地文件路径 | 触发场景 | 风格与配器基调 |
| --- | --- | --- | --- |
| **M01** | `assets/audio/bgm_title.mp3` | 标题画面《汉季山河》 | 编钟 + 低音大提琴 + 洞箫，苍凉克制的大河剧开篇 |
| **M02** | `assets/audio/bgm_chronicle.mp3` | `[H]` 史官竹简、朝堂戏、抉择《竹简春秋》 | 独奏古琴 + 极稀疏洞箫，大量留白，适配沉浸阅读 |
| **M03** | `assets/audio/bgm_world.mp3` | 大地图行军、城内漫步《关山度》 | 琵琶 + 竹笛 + 轻战鼓，沉稳行进感，久听不累耳 |
| **M04** | `assets/audio/bgm_dungeon.mp3` | 7 座地宫探索与地宫遇敌《幽窟探秘》 | 低音古筝拨弦 + 闷鼓 + 隐约石磬，压抑悬疑 |
| **M05** | `assets/audio/bgm_battle.mp3` | 常规攻城战与野外遇敌《列阵破敌》 | 中国大鼓 + 弦乐短弓 + 克制铜管，紧凑干脆 |
| **M06** | `assets/audio/bgm_boss.mp3` | 5 大 Boss 战《天下三分》 | 急促战鼓 + 二胡高亢主旋律 + 厚重铜管，强压迫感 |

## 第二部分：技术开发规格书

1. **硬约束**：零依赖原生 JS IIFE（`window.TSG.Audio`），100% 兼容 `file://`；严禁 `fetch()`；外部 `.mp3` 使用 `new Audio(path)` + `loop = true`；缺失或 `onerror` 自动静默回退 Web Audio 合成器。
2. **防疲劳总母线与分轨音量**：
   - `master` → `BiquadFilterNode(lowpass, 5200Hz, Q=0.7)` → `DynamicsCompressorNode(threshold:-14, knee:18, ratio:6, attack:0.005, release:0.15)` → `ctx.destination`
   - 拆分 `bgmGain` 与 `sfxGain` 独立通道；默认 BGM `70%`、SFX `80%`，持久化至 `localStorage['tsg_audio_prefs']`。
3. **场景切歌无缝淡入淡出（Crossfade）**：
   - 同曲目忽略不重头播；切换曲目 `0.45s` 平滑淡出/淡入消除咔哒爆音。
4. **双音源一键切换**：
   - 设置菜单新增 `音源模式`：`高清原声 (Lyria)` / `复古合成 (8-bit)`，默认 `hd`，持久化至 `tsg_audio_prefs`。
   - 补写 `chronicle` 稀疏五声调式慢板古琴留白循环（低音量三角波 + 长衰减）。
5. **古典器物 UI 音效**：
   - `ui_scroll`（带通白噪音 `1800Hz`, `0.045s`）
   - `ui_confirm`（双正弦 `880Hz + 1320Hz`, 起音 `0.004s`, 衰减 `0.09s`）
   - `ui_seal`（低频正弦 `160Hz → 55Hz`, `0.12s` + 短促低通噪点）
6. **5 系武器命中音效**：
   - `hit_spear`（`1400Hz → 420Hz`, `0.07s`）
   - `hit_blade`（`900Hz` 低通锯齿 + `220Hz → 70Hz`, `0.11s`）
   - `hit_sword`（`1200Hz + 1860Hz` 三角波微抖动, `0.09s`）
   - `hit_bow`（`320Hz` 弦音 `0.03s` + `0.04s` 后 `600Hz` 低通噪音 `0.06s`）
   - `hit_fan`（带通扫频白噪音 `400Hz → 1600Hz → 500Hz`, `0.14s`）
