# P0 文案去污名化改写补丁（`src/data/story.js`）

> 对应 Google Docs：`1y2tSbX7QBo8soxLDXJ20M6fOlnf0bCjiXFWxbTCXG2w`  
> URL：https://docs.google.com/document/d/1y2tSbX7QBo8soxLDXJ20M6fOlnf0bCjiXFWxbTCXG2w/edit  
> 关联任务：`[TASK-12]` 子任务 `12.1`

## 核心规范
- 范围：`src/data/story.js` 全部 16 条 P0（12 条 `player_dialogue`、3 条 `code_comment`、1 条 `historical_quote`）。
- 不改动：`data/story/act1..4_events.json`（维持 `P0=0`）、`assets/audio/bgm_*.mp3`（暂缓）。
- 术语解耦：
  - 太平道众/巨鹿流民军与幽州局部山寨武装（程远志、邓茂）严格区分；
  - 剔除「黄巾贼 / 黄巾流寇 / 贼人 / 毛贼 / 狗贼 / 妖法 / 太平妖术 / 妖阵 / 乱世病根 / 注释 Boss」；
  - 单屏 ≤ 45 字，单分句 ≤ 20 字，汉末正史白描体裁。

## 16 条 P0 定点清单（对应 `tests/reports/text_audit_latest.json`）
- `L14` `黄巾贼` → 去污名化（符水聚徒/流民起事）
- `L33` `山贼` → 程远志山寨武装
- `L40` `毛贼` → 清风寨流寇/寇众
- `L41` `贼人` → 寨兵/守卒
- `L54` `狗贼` → 骄横权贵
- `L131` `// ... Boss ...` → `首领`
- `L136` `妖法` → `方术`
- `L171` `// ... Boss ...` → `首领`
- `L214` `// ... Boss` → `首领`
- `L377` `乱世病根` → `灾荒大疫与饥馑`
- `L403` `山贼` → `程远志、邓茂部众`
- `L405` `山贼` → `寨兵`
- `L409` `太平妖术` → `符水之说`
- `L412` `妖阵` → `奇阵`
- `L432` `黄巾流寇` → `散兵游勇`
- `L524` `山贼` → `山寨武装`
