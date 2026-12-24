# SYNC_HUB TASK: 008_steam_compliance_and_packaging_prep

- **Source Google Doc**: https://docs.google.com/document/d/1nyWsgZ_o9yZeKkt3YwjyB7QuJprTSGksCkz7v_qhIsc/edit
- **owner**: `agy`
- **mode**: `single_agent_tight_loop`
- **arch_constraint**: `zero_dep_native_js_iife`
- **depends_on**: `007_live_loop_portraits_sprites_and_steam_prep`

## 1. P4-1 Original Rename & Steam AI Compliance Checklist (`docs/STEAM_COMPLIANCE.md`)
- Audit all user-facing strings (HTML `<title>`, README, title screen, end-credits, store-facing copy) for legacy IP references ("吞食天地" / third-party trademarks) and produce a declarative rename mapping table (without breaking `localStorage` / `TSG.StorageAdapter` save key compatibility).
- Produce a clear **Steam AI Content Disclosure Checklist** separating:
  - AI-assisted visual assets (19 portrait JPGs, 7 background JPGs, plus 5 deferred P1 portraits)
  - AI-assisted narrative/text drafting & procedural Web Audio synthesis
  - Hand-edited/code-driven game logic and pixel spritesheets (`*_2f.png`)

## 2. P4-2 Achievement Bridge (`src/engine/steam_bridge.js`)
- Create a lightweight zero-dependency IIFE `window.TSG.SteamBridge` that maps all 20 existing in-game achievements to standardized Steamworks API names (e.g., `ACH_01`..`ACH_20` with a declarative lookup table).
- Expose `unlockAchievement(id)`, `syncAll(unlockedIds)`, and `isAvailable()`.
- When no Steamworks runtime/bridge is attached, silently no-op while preserving local achievement tracking (100% compatible with `file://` and browser play).

## 3. Full Gamepad Navigation Loop (`src/engine/gamepad.js`)
- Extend the Task 007 `TSG.Gamepad` polling skeleton to cover full keyboard-less navigation (Steam Deck ready):
  - World & town walk: D-Pad / left stick movement
  - Town menus & battle command grid: focus move, confirm (A), cancel/back (B)
  - `[H]` Chronicle / 4-Act Story tab: LB/RB tab switch, confirm/close
- Keep zero polling overhead / silent no-op when no gamepad is connected.

## 4. Desktop Packaging Guide (`docs/STEAM_PACKAGING_GUIDE.md`)
- Write a clean, ready-to-use packaging guide WITHOUT adding `package.json` or `node_modules` to the repo:
  - Minimal Electron `main.js` / `package.json` snippet for `.exe` / `.app` builds
  - 3-step `TSG.StorageAdapter` backend swap example for Steam Cloud (`steam_cloud_adapter.js`)
  - Asset checklist verifying all 7 BG + 19 portraits + 6 `*_2f.png` bundle cleanly offline
- Keep `6首 Lyria BGM` and remaining `5张 P1 立绘` deferred.

## Verification & Receipt
- Run `verify_001`..`verify_007` + new `tests/verify_008_steam_prep.js` confirming:
  1. `TSG.SteamBridge` maps all 20 achievements and safely no-ops without Steam runtime.
  2. `TSG.Gamepad` handles menu/battle/chronicle navigation hooks without errors when no gamepad is attached.
  3. `docs/STEAM_COMPLIANCE.md` and `docs/STEAM_PACKAGING_GUIDE.md` exist and contain complete checklists.
  4. Repo stays zero-dep (`no package.json`, `no node_modules`), 100% `file://` compatible, 0 console errors.
- Commit, push to `origin/master`, append receipt to `docs/SYNC_HUB/outbox/008_steam_compliance_and_packaging_prep.receipt.json`, and update `docs/CURRENT_STATE.md` + `SYNC_HUB`.
