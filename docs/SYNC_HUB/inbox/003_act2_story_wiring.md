# SYNC_HUB TASK: 003_act2_story_wiring

> Source Google Doc: `1ctUIiAvDxoilbLme5C0zpx4BQTBn9TTkGLgHOMr90lI` (`https://docs.google.com/document/d/1ctUIiAvDxoilbLme5C0zpx4BQTBn9TTkGLgHOMr90lI/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- depends_on: 002_story_art_city_visuals

## 1. ACT_2 Story Integration (`data/story/act2_events.json`)

- Persist `data/story/act2_events.json` covering 208-223 CE (Jing/Yi acquisition through Baidi entrustment):
  - `A2_E01_NANJUN_FOUR_COMMANDERIES` (`jing_base_ready`)
  - `A2_E02_REC_HUANG_ZHONG` (main-line recruitment, Changsha)
  - `A2_E03_DEATH_ZHOU_YU` (`death_protocol`: full 3-part)
  - `A2_E04_REC_MA_CHAO` (main-line recruitment, Jiameng Pass, `ma_chao_distrust`)
  - `A2_E05_DEATH_PANG_TONG` (`death_protocol`: full 3-part, `yi_acquired`)
  - `A2_E06_HANZHONG_CAO_ZHANG_CUT` (Hanzhong campaign + Cao Zhang northern border cut)
  - `A2_E07_FLOOD_SEVEN_ARMIES` (Xiangfan peak battle: `rising_water` mechanic tag)
  - `A2_E08_DEATH_GUAN_FAMILY` (`death_protocol`: full 3-part for Guan Yu, Guan Ping, Zhou Cang)
  - `A2_E09_DEATH_ZHANG_FEI` (`death_protocol`: placeholder epitaph flagged `patch_pending_epitaph` until finalized)
  - `A2_E10_YILING_BAIDI_ENTRUST` (`death_protocol`: full 3-part for Liu Bei, `act2_cleared`)
- Wire `act2_events.json` into the Scene Flow after `act1_cleared` and ensure `StoryState` persists all `sets_flags` cleanly across save/restore.

## 2. Death Protocol & Epitaph Gallery Verification

- Verify `black_screen_white_text` renderer cleanly handles multi-line epitaphs for Zhou Yu, Pang Tong, Guan family, and Liu Bei without overlapping mobile safe areas (`390x844` and `375x667`).
- Ensure validator flags `A2_E09_DEATH_ZHANG_FEI` as `patch_pending_epitaph` without crashing the build.

## 3. City Biome & Sprite Continuity

- Map newly referenced ACT_2 cities (e.g., Changsha, Jiangling, Fancheng, Baidi, Chengdu, Hanzhong) to existing biomes (`jing_river`, `shu_mountain`, `north_plains`).
- Reuse core-6 2-frame sprites with graceful fallback for new ACT_2 NPCs/officers.

## Verification & Receipt

- Run headless check for `ACT_1 -> ACT_2` transition, Death Protocol rendering, and save/restore mid-ACT_2.
- Append receipt to `docs/SYNC_HUB/outbox/003_act2_story_wiring.receipt.json` and update `docs/CURRENT_STATE.md`.
