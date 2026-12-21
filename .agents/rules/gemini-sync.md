# Gemini 跨端协作规则（SYNC_HUB）

- 本项目与 Gemini 网页端通过独立的 Google Doc **`吞食天地：三国志改 — SYNC_HUB`** 自动互通，所有 Doc ID 与 URL 统一登记在 `docs/gdocs_manifest.json`。
- 当用户提到「同步到 SYNC_HUB」「推送给 Gemini」「拉取 SYNC_HUB」「读取 Gemini 指令」「看下云端新 SPEC」时，**必须**先读取并遵循 `.agents/skills/gemini-sync/SKILL.md`。
- 读取云端 SPEC 时，优先从 `docs/gdocs_manifest.json` 或 `SYNC_HUB` 第 6 节取 Doc ID 并直接调用 `gdocs readonly read <DOC_ID>`，避免调用易触发限流的 `gdrive readonly search`。
- 推送 `SYNC_HUB` 前，务必先执行 `node tools/build_sync_hub.js` 刷新第 1~4 节快照，并使用 `--prefer-local --save-base=false --render-diagrams=false --render-math=false` 参数调用 `gdocs mutate sync`。
