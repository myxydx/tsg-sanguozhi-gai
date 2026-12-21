# 自定义贴图自动替换目录

把你本地收藏的光荣《三国志》头像、Capcom 原版《吞食天地》战斗贴图或地形瓦片放进对应子目录，刷新 [index.html](../index.html) 即可**自动替换显示**；没放图片的角色和瓦片会自动使用内置像素图兜底。

## 目录与命名规则

1. **武将头像**：`assets/portraits/<武将id>.png`
   - 推荐尺寸：`96×96` 或 `64×64` PNG（正方形最佳，支持任意大小等比缩放）。
   - 常用 ID：
     - 蜀：`liubei`（刘备）、`guanyu`（关羽）、`zhangfei`（张飞）、`zhaoyun`（赵云）、`zhugeliang`（诸葛亮）、`huangzhong`（黄忠）、`machao`（马超）、`weiyan`（魏延）、`jiangwei`（姜维）、`jianyon`（简雍）
     - 魏/晋：`caocao`（曹操）、`xiahoudun`（夏侯惇）、`xiahouyuan`（夏侯渊）、`caoren`（曹仁）、`zhangliao`（张辽）、`xuchu`（许褚）、`guojia`（郭嘉）、`zhanghe`（张郃）、`simayi`（司马懿）、`dengai`（邓艾）、`zhonghui`（钟会）、`simazhao`（司马昭）、`simayan`（司马炎）、`duyu`（杜预）
     - 吴：`sunjian`（孙坚）、`sunce`（孙策）、`zhouyu`（周瑜）、`ganning`（甘宁）、`taishici`（太史慈）、`chengpu`（程普）、`huanggai`（黄盖）、`lukang`（陆抗）
     - 群雄/黄巾/董卓：`lvbu`（吕布）、`dongzhuo`（董卓）、`huaxiong`（华雄）、`yuanshao`（袁绍）、`yanliang`（颜良）、`wenchou`（文丑）、`zhangjiao`（张角）、`zhangbao`（张宝）、`zhangliang`（张梁）、`zhangren`（张任）、`chengong`（陈宫）

2. **战斗武将精灵**：`assets/battle/<武将id>.png`
   - 推荐尺寸：`48×48` 或 `64×64` 透明底 PNG，**面朝右侧**（敌方会自动水平镜像朝左）。

3. **大地图瓦片**：`assets/tiles/<瓦片名>.png`
   - 推荐尺寸：`32×32` 或 `16×16` PNG。
   - 支持的名称：`plain1`、`plain2`、`forest`、`mountain`、`water0`、`water1`、`water2`、`road`、`bridge`、`village`、`city0`、`city1`、`gate0`、`gate1`、`chestClosed`、`chestOpen`。

4. **可选复古背景位图（P3-2）**：`assets/bg/<背景键>.jpg`
   - 最近邻（`imageSmoothingEnabled = false`）等比裁切渲染，兼容 `file://`；缺失时自动静默回退至程序化场景背景。
   - 支持的键名：`title_main`（标题主视觉，上方居中留白）、`battle_siege`、`battle_cave`、`battle_plain`、`battle_forest`、`battle_mountain`、`battle_water`。

5. **P3-2 新增 12 组立绘命名约定**：`assets/portraits/<id>.jpg`
   - `zhangliao`（张辽）、`zhugejin`（诸葛瑾）、`luxun`（陆逊）、`lumeng`（吕蒙）、`xiahouba`（夏侯霸）、`guohuai`（郭淮）、`menghuo`（孟获）、`tianyu`（田豫）、`dengai`（邓艾）、`lukang`（陆抗）、`wudang`（无当飞军）、`qiangdi`（羌氐义军）。缺失时自动降级为 `24×24` 像素头像。

6. **可选高清原声音乐（P3-3 · Lyria 3）**：`assets/audio/bgm_<曲目>.mp3`
   - 原生 `<audio>` 循环加载，兼容 `file://`；文件缺失或加载失败时自动静默回退至 Web Audio 复古合成器。
   - 支持的文件名：`bgm_title.mp3`（标题）、`bgm_chronicle.mp3`（史官竹简/朝堂/抉择）、`bgm_world.mp3`（大地图/城内）、`bgm_dungeon.mp3`（地宫）、`bgm_battle.mp3`（常规战）、`bgm_boss.mp3`（Boss 战）。
