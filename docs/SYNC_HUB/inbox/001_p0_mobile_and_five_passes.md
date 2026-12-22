# SYNC_HUB TASK: 001_p0_mobile_and_five_passes

> Source Google Doc: `1gGGPlR2hFqoLB_6MPvuPGvKIq10zzcxGKEE-4MjvLi8` (`https://docs.google.com/document/d/1gGGPlR2hFqoLB_6MPvuPGvKIq10zzcxGKEE-4MjvLi8/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- target_slice: A1_E06_FIVE_PASSES_SLICE (guan_yu escort; wuchao stays cutscene_only)

## P0 Mobile Fixes (Must Pass First)

1. Start screen unfreeze: decouple asset load from RAF loop; add try/catch + unhandledrejection fallback entry button; guarantee first paint <= 2s on 390x844 and 375x667.
2. Input & hit alignment: unify PointerEvent (pointerdown/pointerup); map client coords via getBoundingClientRect() to logical canvas/DPR space; set touch-action (none on canvas, manipulation on buttons) and >= 44px hit targets.
3. Viewport & overlays: use 100dvh + overflow:hidden + env(safe-area-inset-*); keep fullscreen cutscene/epitaph layers non-blocking when idle.

## Slice & Schema Wiring

- Wire `StoryState` (`flags`, `if_metrics`, `epitaph_gallery`, `debt_to_cao`, `serialize()`/`deserialize()`).
- Add validator check for `death_protocol` required keys (`premonition`, `farewell`, `epitaph`) and broken flag links.
- Add minimal `five_passes_slice` loop (`escort_move`, `cleave`, `extract_zone`, romance basis tag).

## Verification & Receipt

- Run headless check (win/loss/save-restore at turn 3) + mobile viewport hit check.
- Append receipt to `docs/SYNC_HUB/outbox/001_p0_mobile_and_five_passes.receipt.json` and update `docs/CURRENT_STATE.md`.
