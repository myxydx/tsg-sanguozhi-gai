# SYNC_HUB TASK: 006_live_assets_diagnosis_and_steam_prep

> Source Google Doc: `1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA` (`https://docs.google.com/document/d/1JxTc92jrB4fNfpf8xiTDaT8mdrvDpYd23q_4C_dkMqA/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- depends_on: 005_act4_story_wiring

## 1. Root-Cause Audit: Portraits & Battle Sprites Not Showing on GitHub Pages

- Check `TSG.Assets.MANIFEST` & `characters_manifest.json` paths/casing (relative paths without leading `/`, subpath-safe).
- Audit `drawBattle()` & `drawPortrait()` execution path (canonical vs legacy key matching like `liu_bei` vs `liubei` vs `liubei_2f`, shared cache, redraw on `onload`).
- Add lightweight version stamp (`?v=1.0.5`) only on HTTP/HTTPS (`file://` skipped).
- Expose read-only audit (`TSG.Assets.getPortraitAudit()` + `battle2f` loaded count + `getLiveAssetSummary()` + opt-in `?debug=assets` overlay).

## 2. Optional Polish Check

- Record `[Ch2] xuzhou [epic/basic]` (`TOO_EASY`, win=76.67%) recommendation without altering combat math.
- Keep 6 Lyria BGM MP3s and remaining 5 P1 portraits deferred.

## 3. Phase 4 (Steam Prep) Readiness Audit

- Read-only check for `ROADMAP` Phase 4 items (P4-1 packaging/rename/AI-disclosure, P4-2 save abstraction outside `localStorage`, 20 achievements mapping, Gamepad API readiness). Do not add Electron/NW.js deps yet.

## Verification & Receipt

- Headless + HTTP subpath (`/tsg-sanguozhi-gai/`) check confirming all 6 `*_2f.png`, 19 portrait JPGs, and 7 bg JPGs return HTTP 200 with zero silent fallback for core 6.
- Write receipt to `docs/SYNC_HUB/outbox/006_live_assets_diagnosis_and_steam_prep.receipt.json` and update `docs/CURRENT_STATE.md`.
