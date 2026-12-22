# SYNC_HUB TASK: 002_story_art_city_visuals

> Source Google Doc: `1CufbOx7UCuZF9FF89lF12NMm-svKPDXBf5oui6b12dA` (`https://docs.google.com/document/d/1CufbOx7UCuZF9FF89lF12NMm-svKPDXBf5oui6b12dA/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- depends_on: 001_p0_mobile_and_five_passes

## 1. Story Integration (ACT_1 First)

- Persist `data/story/act1_events.json` with complete ACT_1 dialogues, recruit events (`A1_E02_REC_GUAN_ZHANG`, `A1_E08_THREE_VISITS_LONGZHONG`, `A1_E09_CHANGBAN_REC_ZHAO`), and black-screen epitaph card hooks (`black_screen_white_text`).
- Keep `acts.json` index placeholders ready for ACT_2, ACT_3, and ACT_4 without hardcoding unfinished text.
- Wire `act1_events.json` into the existing Scene Flow (`Cutscene` -> `PreBattleDialogue` -> `BattleSlice` -> `Settlement` -> `EpitaphCard`).
- Ensure `StoryState` persists all `sets_flags` cleanly across save/restore.

## 2. Character Portraits & Battle Mini-Sprites

- Implement a lightweight sprite/portrait loader compatible with zero-dep native JS IIFE and graceful fallback (never block boot if an asset is missing).
- Target the 6 core characters first: `liu_bei`, `guan_yu`, `zhang_fei`, `zhao_yun`, `cao_cao`, `zhuge_liang`.
- Support static perler-bead style portrait display in dialogue boxes plus minimal 2-frame animations (`idle`, `attack`) for overworld/battle mini-sprites.
- Keep asset mapping in `data/assets/characters_manifest.json` so preview swaps do not require code changes.

## 3. City Biome & Visual Differentiation

- Extend city configuration schema with `biome` and `landmark_id` fields so cities no longer share a single identical template.
- Add at least 4 distinct visual palettes / tile accents / wall decorations:
  - `north_plains` (dusty ochre/stone, flat battlements)
  - `jing_river` (deep teal water edge, docks/mist accents)
  - `shu_mountain` (mossy cliff/timber gates, terraced rock)
  - `nanzhong_mist` (muted emerald/fog overlay, wooden stockade accents)
- Map existing cities to their respective `biome` values and add a fallback to `north_plains` for unmapped entries.

## Verification & Receipt

- Verify zero console errors on boot and graceful fallback when a sprite file is absent.
- Verify ACT_1 story scenes trigger in sequence and save/restore preserves flags.
- Verify at least 4 cities render visibly distinct biomes and landmarks.
- Append receipt to `docs/SYNC_HUB/outbox/002_story_art_city_visuals.receipt.json` and update `docs/CURRENT_STATE.md`.
