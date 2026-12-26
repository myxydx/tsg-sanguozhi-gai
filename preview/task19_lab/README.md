# 使用说明
解压后用浏览器打开 index.html。按空格或点出手。可导入一张已有 96×48 PNG，试验台默认人物朝右。右方为固定靶，−128 是演示数字。无音乐播放或实机存档读写。

director.js 暴露 TSG.DirectorLab。pose(kind,ms,side) 只返回渲染参数。crossed(kind,previousMs,currentMs) 检测单调时间轴跨过命中点，由调用方按动作 ID 去重。music(state) 返回建议曲名后缀，传入当前场景布尔值，特殊演出由上层映射。不要把试验台的循环、键盘监听或样例战斗逻辑放进游戏。

node test.js 验证计时和基本选曲。Node 22.2 以上可用 node export.js 重新生成 samples 目录下的 36 张图，会覆盖同名样稿。仅使用随包原始 index.html。游戏本身不依赖 Node。
