# SYNC_HUB TASK: 005_act4_story_wiring

> Source Google Doc: `1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10` (`https://docs.google.com/document/d/1rzsysk_BjEu5vPjQ8zQG87EY8AQnEXqxUDcCFTDZT10/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- depends_on: 004_act3_story_wiring

## 1. ACT_4 Story Integration (`data/story/act4_events.json` & `src/data/act4_events.js`)

- Update `data/story/acts.json` to mark `ACT_4` as `ready` (8 events covering 235-280 CE, Jiang Wei era & dual-ending branches).
- Persist `data/story/act4_events.json` and mirror to `src/data/act4_events.js` (zero-dep `window.TSG` IIFE):
  - `A4_E01_GONGSUN_YUAN_SIDE` (237-238 CE, `liaodong_contrast_done`, sidebar death protocol)
  - `A4_E02_LONGYOU_DANGU` (238-255 CE, `dangu_scar`, `battle_slice`)
  - `A4_E03_TAZHONG_GARRISON` (256-262 CE, `tazhong_ready`, court stability & Huang Hao pressure)
  - `A4_E04_JIange_YINPING_MIANZHU` (263 CE, `dead_zhuge_zhan`, `if_gate_check`, full 3-part Death Protocol for Zhuge Zhan & Shang)
  - `A4_E05A_ENDING_HISTORICAL` (264 CE, `end_hist_done`, `aftermath_a_unlocked`, Jiang Wei historical epitaph)
  - `A4_E05B_ENDING_IF_CHANGAN` (264-265 CE, `end_if_done`, hard-gated IF branch)
  - `A4_E06A_AFTERMATH_LU_KANG` (272-274 CE, `dead_lu_kang`, `aftermath_b_unlocked`, full 3-part Death Protocol)
  - `A4_E06B_AFTERMATH_META_CHEAT` (meta, `meta_complete`, unlocked after both historical and IF endings)

## 2. Hard Logic Gates for IF Branch (Restore Chang'an)

Evaluate `if_route_unlocked` at `A4_E04_JIange_YINPING_MIANZHU` requiring ALL 3 hard conditions:

- `IF_C1_COURT`: `court_stability >= 70` AND `huang_hao_influence <= 30`
- `IF_C2_LOGISTICS`: `supply_reserve_ratio >= 0.35` AND `civilians_saved == true`
- `IF_C3_VETERANS`: `jiang_wei_alive_check` AND (`liao_hua_alive == true` OR `zhang_yi_alive == true`)

## 3. City Biome & Balance Hygiene

- Map ACT_4 referenced cities (`xiangping`, `dangu`, `tazhong`, `jianmen`, `yinping`, `mianzhu`, `xiling`) to existing biomes (`north_plains`, `shu_mountain`, `jing_river`).
- Keep `6首 Lyria BGM` and remaining `5张 P1 立绘` deferred; keep existing 0-timeout / 0-BOSS_PHASE_SKIP baseline intact.
- Record light tuning note for `[Ch2] xuzhou [epic/basic]` (`TOO_EASY`, win=76.67%) without modifying battle math in this task.

## Verification & Receipt

- Run headless checks: `ACT_3 -> ACT_4` transition, IF gate pass/fail determinism, historical vs IF branch routing, save/restore mid-ACT_4, and `black_screen_white_text` safe-area rendering (`390x844` / `375x667` / `960x640`).
- Append receipt to `docs/SYNC_HUB/outbox/005_act4_story_wiring.receipt.json` and update `docs/CURRENT_STATE.md`.
