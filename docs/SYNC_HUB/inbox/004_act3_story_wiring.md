# SYNC_HUB TASK: 004_act3_story_wiring

> Source Google Doc: `1n2bvGczqrAddxvKRN5PHThImyf37XxFp_MJib0CNLXc` (`https://docs.google.com/document/d/1n2bvGczqrAddxvKRN5PHThImyf37XxFp_MJib0CNLXc/edit`)

- owner: agy
- mode: single_agent_tight_loop
- arch_constraint: zero_dep_native_js_iife
- depends_on: 003_act2_story_wiring

## 1. Patch Finalized Death Protocol Texts (ACT_2 & ACT_3)

- Replace `patch_pending_epitaph` for **Zhang Fei** (`A2_E09_DEATH_ZHANG_FEI`) in `data/story/act2_events.json` / `src/data/act2_events.js` with the finalized 3-part Death Protocol and remove the `patch_pending_epitaph` warning flag (`gallery_flag: epitaph_zhang_fei_unlocked`, `epitaph_status: finalized`).

## 2. ACT_3 Story Integration (`data/story/act3_events.json`)

- Update `data/story/acts.json` to mark `ACT_3` as `ready` (5 events covering 225-234 CE, Zhuge Liang era). Keep `ACT_4` as `placeholder`.
- Persist `data/story/act3_events.json` and mirror to `src/data/act3_events.js` (zero-dep `window.TSG` IIFE):
  - `A3_E01_NANZHONG_PACIFY` (225 CE, `nanzhong_stable`, 《华阳国志》安辑底色)
  - `A3_E02_QISHAN_JIETING` (228 CE, `jieting_lost`, battle_slice: Qishan & Jieting crack)
  - `A3_E03_DEATH_ZHAO_YUN` (229 CE, `dead_zhao_yun`, finalized 3-part Death Protocol, `epitaph_zhao_yun_unlocked`)
  - `A3_E04_SUPPLY_LIMIT_SWITCH` (230-233 CE, `jiang_wei_ready`, wooden ox / supply limit & Jiang Wei handoff)
  - `A3_E05_DEATH_ZHUGE_LIANG` (234 CE, `dead_zhuge_liang`, `act3_cleared`, full 3-part Death Protocol at Wuzhang Plains, `epitaph_zhuge_liang_unlocked`)

## 3. City Biome & Balance Hygiene

- Map newly referenced ACT_3 cities (`nanzhong`, `qishan`, `jieting`, `chencang`, `wuzhang`) to existing biomes (`nanzhong_mist`, `shu_mountain`, `north_plains`).
- Check and commit/clean the 1 uncommitted file noted in `SYNC_HUB`.
- Optional light check on `[Ch2] xuzhou [epic/basic]` (`TOO_EASY`, win=76.67%) — log recommendation only, do not break existing 0-timeout / 0-BOSS_PHASE_SKIP baseline.

## Verification & Receipt

- Run headless checks: `ACT_2 -> ACT_3` transition, Zhang Fei & Zhao Yun finalized epitaph rendering (`390x844` / `375x667` / `960x640` safe areas), zero `patch_pending_epitaph` warnings for ACT_2/3, and save/restore mid-ACT_3.
- Append receipt to `docs/SYNC_HUB/outbox/004_act3_story_wiring.receipt.json` and update `docs/CURRENT_STATE.md`.
