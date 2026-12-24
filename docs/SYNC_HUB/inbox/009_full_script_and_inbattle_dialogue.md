# SYNC_HUB TASK: 009_full_script_and_inbattle_dialogue

- **Source Google Doc**: https://docs.google.com/document/d/1NyKcolVZz13trSGwNkXtbIclmjxR-t4JjCh3xRqxpOc/edit
- **owner**: `agy`
- **mode**: `single_agent_tight_loop`
- **arch_constraint**: `zero_dep_native_js_iife`
- **depends_on**: `008_steam_compliance_and_packaging_prep`

## 0. Core Objective
Upgrade `ACT_1`–`ACT_4` from skeletal event nodes to **rich, historically grounded, multi-beat full narrative scripts** (《姜维传》 / 《三国志》 restrained style) AND introduce **in-battle dialogue hooks (`stage: "on_battle_open"`)** so key pre-battle exchanges play **after the battle canvas/background/sprites have already rendered**.

## 1. In-Battle Dialogue Rendering Hook (`stage: "on_battle_open"`)
Modify `src/engine/battle.js`, `src/engine/story_flow.js`, and `src/engine/renderer.js`:
- Support `dialogue_beats` with explicit `stage`: `"pre_battle_map"`, `"on_battle_open"`, `"on_boss_phase"`, `"post_battle"`.
- During `"on_battle_open"`, battle background, both armies' sprites (including `*_2f.png`), and weather/terrain are rendered first; input is locked until the dialogue box closes.
- Render speaker HD/pixelized portrait via `TSG.Assets.drawHDPortrait()` inside the bottom dialogue box without obscuring central sprites; support tap/click, Enter/Space, and Gamepad `A` to advance.
- Preserve `file://` compatibility and mobile safe areas (`390x844`, `375x667`, `960x640`).

## 2. Full Narrative Expansion Across `ACT_1`–`ACT_4`
Expand `data/story/act1_events.json`–`act4_events.json` and mirror `src/data/act1_events.js`–`act4_events.js`, preserving all existing event IDs, `sets_flags`, `forbids_flags`, `death_protocol` 3-part epitaphs, and `evaluateAct4IfGate()` logic:
- Restrained historical tone; no modern slang or game-mechanic jargon; no dehumanizing labels.
- Single dialogue screen ≤ 45 Chinese chars (sentences ≤ 20 chars); `8–16` sequential beats per major event.
- Key `"on_battle_open"` confrontation migrations across ACT_1–ACT_4 (Wuchao stays `cutscene_only`).

## 3. Compatibility & Hygiene
- Do NOT alter battle math or `tests/reports/balance_latest.csv`.
- Keep repo zero-dep (`no package.json`, `no node_modules`); keep 6 Lyria BGM MP3s and 5 P1 portraits deferred.

## Verification & Receipt
- Run `verify_001`..`verify_008` + `tests/verify_009_full_script_and_inbattle_dialogue.js`.
- Commit, push to `origin/master`, write `docs/SYNC_HUB/outbox/009_full_script_and_inbattle_dialogue.receipt.json`, update `docs/CURRENT_STATE.md` + `SYNC_HUB`.
