# SYNC_HUB TASK: 007_live_loop_portraits_sprites_and_steam_prep

- **Source Google Doc**: https://docs.google.com/document/d/1J7YgRg8TksKRXgSOrGR3NuCAU_Ibxb9ZIdI64J_6Ar8/edit
- **owner**: `agy`
- **mode**: `single_agent_tight_loop`
- **arch_constraint**: `zero_dep_native_js_iife`
- **depends_on**: `006_live_assets_diagnosis_and_steam_prep`

## 0. Hard Reality Check (Why User Still Sees Old Portraits & Battle Sprites)
1. Audit actual live canvas draw calls frame-by-frame across `renderer.js`, `main.js`, `world.js`, `town_walk.js`, `dungeon.js`, `story_flow.js`, `sprites.js`, `battle.js`.
2. Ensure dialogue boxes always prioritize `TSG.Assets.drawHDPortrait()` with resolved canonical/legacy IDs (`liu_bei` -> `liubei`), trigger on-demand load if not yet started, and force redraw on `onload`.
3. Ensure `TSG.Sprites.drawBattle()` actively executes `ctx.drawImage(sheet, sx, 0, 48, 48, ...)` on `assets/battle/<id>_2f.png` for all 6 core generals (`idle` and `attack` frames) without stale skip/early-return.
4. Bump `window.TSG_ASSET_VERSION = '1.0.7'` and push to `origin/master`.

## 1. Wire `TSG.StoryFlow` (`ACT_1`–`ACT_4`) Into the Live Game Loop
- Hook `TSG.StoryFlow` triggers into `src/scenes/main.js`, `world.js`, `town.js`, and `[H]` Chronicle without breaking existing town/battle flow.
- Persist `storyState` (`flags`, `if_metrics`, `epitaph_gallery`, `completedEvents`) via `TSG.Save.normalize()` with 100% backward compatibility.
- Ensure `ACT_1` -> `ACT_2` -> `ACT_3` -> `ACT_4` (including `evaluateAct4IfGate()` and dual endings) are reachable during live gameplay.

## 2. Balance Micro-Tuning: `[Ch2] xuzhou [epic/basic]`
- Apply minimal targeted buff on `xuzhou` epic garrison (`TSG.SIEGE_BALANCE_OVERRIDES.xuzhou.epic`) and re-run `node tests/sim_balance.js --runs=30 --seed=42`.
- Keep `normal 100%`, `0 timeout`, `0 BOSS_PHASE_SKIP`.

## 3. Phase 4 (Steam Prep) Foundation — `StorageAdapter` & `Gamepad` Skeleton
- Add `src/engine/storage_adapter.js` wrapping `localStorage` calls in `src/engine/save.js` (10) and `src/engine/audio.js` (6) behind `TSG.StorageAdapter`.
- Add `src/engine/gamepad.js` lightweight zero-dep polling hook (`navigator.getGamepads()`), silent no-op when no gamepad connected.
- No Electron/NW.js dependencies or `package.json`; keep 6 Lyria BGM MP3s and 5 P1 portraits deferred.

## Verification & Receipt
- Run `verify_001`..`verify_006` + `tests/verify_007_live_loop_and_steam_base.js`.
- Commit, push to `origin/master`, write `docs/SYNC_HUB/outbox/007_live_loop_portraits_sprites_and_steam_prep.receipt.json`, update `docs/CURRENT_STATE.md` & `SYNC_HUB`.
