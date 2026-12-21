---
name: gemini-sync
description: 通过 Google Docs 共享中枢《吞食天地：三国志改 — SYNC_HUB》在 Antigravity 与 Gemini（网页端/Drive）之间自动同步进度、平衡报告、待拍板事项与新 SPEC 指令，免去人工来回复制粘贴。当用户说「同步到 SYNC_HUB」「推送进度」「拉取 SYNC_HUB」「读取 Gemini 指令」「跟 Gemini 对齐」或完成里程碑需要同步云端时使用。
---

# Gemini 跨端自动协作（SYNC_HUB）

本项目使用独立的 Google Doc **`吞食天地：三国志改 — SYNC_HUB`** 作为 Antigravity 与 Gemini 网页端之间的唯一双向中转站。所有已知云端文档 ID 均登记在 `docs/gdocs_manifest.json`。

## 固定文档索引

先读取 `docs/gdocs_manifest.json` 获取最新 ID（`sync_hub.id`、`gdd_roadmap.id`、`specs[]`），避免调用容易触发 `403 RATE_LIMIT_EXCEEDED` 的 `gdrive readonly search`。

## 工作流 A：推送进度到 SYNC_HUB（Push）

1. **先保护远端第 6 节收件箱**：如怀疑 Gemini/用户已在云端修改第 6 节，先执行：
   ```powershell
   gdocs readonly read <SYNC_HUB_ID>
   ```
   若远端第 6 节有尚未合并的新指令，先同步到本地 `docs/SYNC_HUB.md` 的 `<!-- SYNC_HUB_MANUAL_START -->` 之后（或直接先走工作流 B）。
2. **重新生成本地 `docs/SYNC_HUB.md`**：
   ```powershell
   node tools/build_sync_hub.js
   ```
   该脚本自动刷新第 1~4 节（`ROADMAP` 完成度、近期 Git 提交、最新 `CHANGELOG`、`tests/reports/balance_latest.csv` 全量 54 行及汇总、文档索引），并保留 `<!-- SYNC_HUB_MANUAL_START -->` 之后的第 5~6 节。
3. **更新第 5 节**：按需编辑 `docs/SYNC_HUB.md` 中「## 5. Antigravity → Gemini 汇报与待拍板事项」，写清本轮完成内容与需 Gemini 拍板的问题。
4. **推送至云端**：
   ```powershell
   gdocs mutate sync <SYNC_HUB_ID> docs/SYNC_HUB.md --prefer-local --save-base=false --render-diagrams=false --render-math=false
   ```
   - 如遇沙箱策略拦截提示 `gdocs.write(...)`，通过 `ask_custom_permission` 请求 `gdocs.write({"id":"*"})` 后重试。
   - **严禁**对 `gdocs` 使用 `BypassSandbox: true`。
5. **校验**：执行 `gdocs readonly read <SYNC_HUB_ID>` 抽检版本号与最新结论已写入云端。

## 工作流 B：拉取 Gemini 指令（Pull）

1. 读取 `docs/gdocs_manifest.json` 中的 `sync_hub.id`。
2. 执行 `gdocs readonly read <SYNC_HUB_ID>`，重点检查 **第 6 节「Gemini → Antigravity 指令区（收件箱）」**：
   - 查看 `Status` 是否为 `PENDING`。
   - 提取「新增/更新的云端 SPEC 文档」中列出的所有 Google Doc 链接/ID。
3. 若第 6 节引用了新的 Google Doc 规格书，直接按 Doc ID 读取：
   ```powershell
   gdocs readonly read <SPEC_DOC_ID>
   ```
   保存至 `docs/specs/<slug>.md` 并将新 Doc ID 登记回 `docs/gdocs_manifest.json` 的 `specs[]`。
4. 按指令执行任务并验收提交后，将本地 `docs/SYNC_HUB.md` 第 6 节的 `Status` 改为 `DONE`（附上处理日期与 commit hash），再走工作流 A 推回 `SYNC_HUB`。

## 自动同步习惯

每当完成一个 ROADMAP 里程碑 commit，若用户正在与 Gemini 协同推进，应主动提醒或按用户授权直接运行工作流 A 推送最新进度与 `balance_latest.csv`。
