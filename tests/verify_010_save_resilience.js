'use strict';

/**
 * Task 10.3 · 存档健壮性、Schema 迁移与 StorageAdapter 容错独立单测
 * 覆盖：
 *  1. 旧版存档（无 version / mapVersion:1 / caveEffects / nextMoraleBonus / camp_edict）无损迁移
 *  2. 非法顶层/栏位版本号（999 / 0 / -1 / "2"）拦截，零写入
 *  3. 未知武将 ID / 仅含 id 空壳 / 重复武将（队内及跨替补）/ 超编（6人）/ 空队 / 负等级拦截
 *  4. 部分损坏备份原子拒绝，原存档零变动
 *  5. 第二栏写入失败 / 设置写入失败，逆序完整回滚（旧栏还原，新栏清除）
 *  6. 无 removeItem 后端在创建新栏前主动拦截，零半截残留
 *  7. 无持久存储（内存回退 / isPersistent=false）导入返回 explicit session-only warning
 *  8. 普通保存路径配额溢出（抛错与返回 false）均返回 false 且 load 为 null；原生 undefined 正常返回 true
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeEnv(opts) {
  opts = opts || {};
  const lsData = new Map();
  const sandbox = {
    window: null,
    TSG: {},
    Date: Date,
    Math: Math,
    console: { log() {}, warn() {}, error() {}, info() {} },
  };
  if (!opts.noLocalStorage) {
    sandbox.localStorage = {
      getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
      setItem: (k, v) => {
        if (opts.throwOnLsSet) {
          const err = new Error('QuotaExceededError');
          err.name = 'QuotaExceededError';
          throw err;
        }
        lsData.set(k, String(v));
        // 模拟浏览器原生 Storage.setItem 返回 undefined
        return undefined;
      },
      removeItem: (k) => { lsData.delete(k); },
      get length() { return lsData.size; },
      key: (i) => Array.from(lsData.keys())[i] || null,
    };
  }
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/engine/buffs.js',
    'src/engine/story_state.js',
    'src/engine/storage_adapter.js',
    'src/engine/branch.js',
    'src/engine/save.js',
  ].forEach((f) => loadInto(sandbox, f));
  return { env: sandbox, TSG: sandbox.TSG, lsData };
}

function makeUnit(TSG, id, lv) {
  const g = TSG.createGeneral(id, lv || 5);
  return JSON.parse(JSON.stringify(g));
}

function makeValidState(TSG, extra) {
  const s = {
    factionId: 'shu',
    chapterIdx: 1,
    gold: 600,
    sp: 30,
    playerX: 288,
    playerY: 34,
    mapVersion: 2,
    party: [makeUnit(TSG, 'liubei', 5), makeUnit(TSG, 'guanyu', 5)],
    reserves: [makeUnit(TSG, 'zhangfei', 5)],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
    items: { chixindan: 2 },
  };
  return Object.assign(s, extra || {});
}

function makeBackup(slots, settings, version) {
  return JSON.stringify({
    app: 'tsg_fc',
    version: version === undefined ? 2 : version,
    exportedAt: '2026-12-25T00:00:00.000Z',
    settings: settings === undefined ? { bgmVol: 0.6, sfxVol: 0.8, battleSpeed: 2, difficulty: 'strategist', commandMode: 'manual' } : settings,
    saves: slots,
  });
}

function main() {
  // 1. 旧版存档（无 version, mapVersion:1, caveEffects, nextMoraleBonus, camp_edict）迁移
  {
    const { TSG, lsData } = makeEnv();
    const legacyData = makeValidState(TSG, {
      mapVersion: 1,
      playerX: 96,
      playerY: 11,
      caveEffects: [{ id: 'beishui', battlesLeft: 3 }],
      activeBuffs: [{ id: 'legacy_edict', source: 'camp', stackGroup: 'camp_edict', battlesLeft: 2 }],
      chronicle: { entries: [], honest: 1, spin: 0, pendingIdx: -1, nextMoraleBonus: 12 },
    });
    const backup = makeBackup({ '1': { data: legacyData } }, { bgmVol: 0.5, battleSpeed: 2 }, undefined);
    const res = TSG.Save.importAllJSON(backup);
    assert.strictEqual(res.ok, true, 'Legacy v0 save import must succeed');
    assert.strictEqual(res.count, 1);
    assert.strictEqual(res.persistent, true);
    assert.strictEqual(res.warning, null);

    const loaded = TSG.Save.load(1);
    assert.ok(loaded, 'Legacy imported save must load cleanly');
    assert.strictEqual(loaded.mapVersion, 2);
    assert.strictEqual(loaded.playerX, 288);
    assert.strictEqual(loaded.playerY, 33);
    assert.strictEqual(loaded.caveEffects.length, 0);
    assert.ok(loaded.activeBuffs.some((b) => b.id === 'beishui'), 'caveEffects must migrate to activeBuffs');
    assert.ok(!loaded.activeBuffs.some((b) => b.stackGroup === 'camp_edict'), 'camp_edict must be stripped on migrate');
    assert.ok(loaded.activeBuffs.some((b) => b.id === 'chronicle_morale'), 'chronicle.nextMoraleBonus must migrate');
    assert.strictEqual(loaded.chronicle.nextMoraleBonus, 0);
    assert.ok(lsData.has('tsg_fc_save_1'));
  }

  // 2. 非法版本号（顶层/栏位）拦截，零写入
  {
    const { TSG, lsData } = makeEnv();
    const existing = makeValidState(TSG, { gold: 999 });
    assert.strictEqual(TSG.Save.save(1, existing), true);
    const snap = lsData.get('tsg_fc_save_1');

    for (const badVer of [999, 0, -1, 1.5, '2']) {
      const rTop = TSG.Save.importAllJSON(makeBackup({ '1': { version: 2, data: makeValidState(TSG) } }, null, badVer));
      assert.strictEqual(rTop.ok, false, `Top-level bad version ${badVer} must fail`);
      const rSlot = TSG.Save.importAllJSON(makeBackup({ '1': { version: badVer, data: makeValidState(TSG) } }, null, 2));
      assert.strictEqual(rSlot.ok, false, `Slot bad version ${badVer} must fail`);
    }
    assert.strictEqual(lsData.get('tsg_fc_save_1'), snap, 'Existing save must remain untouched');

    // 直接写入未知版本到存储后 load(2) 应返回 null
    lsData.set('tsg_fc_save_2', JSON.stringify({ version: 999, data: makeValidState(TSG) }));
    assert.strictEqual(TSG.Save.load(2), null, 'Save.load must reject version 999');
  }

  // 3. 未知武将 ID / 空壳 / 重复 / 超编 / 空队 / 负等级
  {
    const { TSG, lsData } = makeEnv();
    const badCases = [
      ['empty_party', makeValidState(TSG, { party: [] })],
      ['unknown_id', makeValidState(TSG, { party: [{ id: 'ghost_hero', lv: 5, soldiers: 200, maxSoldiers: 200 }] })],
      ['bare_id_only', makeValidState(TSG, { party: [{ id: 'liubei' }] })],
      ['dup_in_party', makeValidState(TSG, { party: [makeUnit(TSG, 'liubei', 5), makeUnit(TSG, 'liubei', 6)] })],
      ['dup_across_reserves', makeValidState(TSG, { party: [makeUnit(TSG, 'liubei', 5)], reserves: [makeUnit(TSG, 'liubei', 5)] })],
      ['over_limit_8', makeValidState(TSG, {
        party: [
          makeUnit(TSG, 'liubei', 5),
          makeUnit(TSG, 'guanyu', 5),
          makeUnit(TSG, 'zhangfei', 5),
          makeUnit(TSG, 'zhaoyun', 5),
          makeUnit(TSG, 'zhugeliang', 5),
          makeUnit(TSG, 'huangzhong', 5),
          makeUnit(TSG, 'machao', 5),
          makeUnit(TSG, 'jianyon', 5),
        ],
        reserves: [],
      })],
      ['negative_lv', makeValidState(TSG, { party: [Object.assign(makeUnit(TSG, 'liubei', 5), { lv: -3 })] })],
      ['zero_lv', makeValidState(TSG, { party: [Object.assign(makeUnit(TSG, 'liubei', 5), { lv: 0 })] })],
      ['neg_soldiers', makeValidState(TSG, { party: [Object.assign(makeUnit(TSG, 'liubei', 5), { soldiers: -10 })] })],
    ];
    for (const [label, data] of badCases) {
      const r = TSG.Save.importAllJSON(makeBackup({ '1': { version: 2, data } }, null, 2));
      assert.strictEqual(r.ok, false, `importAllJSON must reject ${label}`);
      lsData.set('tsg_fc_save_3', JSON.stringify({ version: 2, data }));
      assert.strictEqual(TSG.Save.load(3), null, `Save.load must reject ${label}`);
    }
    assert.strictEqual(lsData.has('tsg_fc_save_1'), false, 'Zero writes should happen on invalid imports');
  }

  // 4. 部分损坏（栏位 1 合法，栏位 2 损坏）必须原子拒绝
  {
    const { TSG, lsData } = makeEnv();
    const res = TSG.Save.importAllJSON(makeBackup({
      '1': { version: 2, data: makeValidState(TSG, { gold: 1234 }) },
      '2': { version: 2, data: makeValidState(TSG, { party: [{ id: 'unknown_bad', lv: 1, soldiers: 10, maxSoldiers: 10 }] }) },
    }, { bgmVol: 0.1 }, 2));
    assert.strictEqual(res.ok, false);
    assert.strictEqual(lsData.has('tsg_fc_save_1'), false, 'Valid slot 1 must not be written when slot 2 is corrupt');
    assert.strictEqual(lsData.has('tsg_fc_settings_v1'), false, 'Settings must not be written when slot 2 is corrupt');
  }

  // 5. 第二栏写入失败 / 设置写入失败，完整回滚旧值并删除新栏
  {
    const { TSG } = makeEnv();
    const store = new Map();
    const oldAuto = JSON.stringify({ version: 2, data: makeValidState(TSG, { gold: 111 }) });
    const oldSet = JSON.stringify({ bgmVol: 0.2, sfxVol: 0.3, sfxMuted: false, audioMode: 'hd', battleSpeed: 1, difficulty: 'normal', commandMode: 'manual' });
    store.set('tsg_fc_save_auto', oldAuto);
    store.set('tsg_fc_settings_v1', oldSet);

    let failKey = 'tsg_fc_save_1';
    TSG.StorageAdapter.setBackend({
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (k === failKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: (k) => { store.delete(k); },
    }, 'rollback_mock');

    const backup = makeBackup({
      auto: { version: 2, data: makeValidState(TSG, { gold: 555 }) },
      '1': { version: 2, data: makeValidState(TSG, { gold: 777 }) },
    }, { bgmVol: 0.9, sfxVol: 0.9, battleSpeed: 2, difficulty: 'epic', commandMode: 'squad' }, 2);

    // 5a: 第二栏失败
    const rSlot2 = TSG.Save.importAllJSON(backup);
    assert.strictEqual(rSlot2.ok, false);
    assert.strictEqual(rSlot2.restored, true);
    assert.strictEqual(store.get('tsg_fc_save_auto'), oldAuto, 'auto slot must roll back to old value');
    assert.strictEqual(store.has('tsg_fc_save_1'), false, 'new slot 1 must be removed');
    assert.strictEqual(store.get('tsg_fc_settings_v1'), oldSet, 'settings must remain unchanged');

    // 5b: 设置失败（此时 auto 和 slot 1 已写入，回滚时 auto 恢复旧值，slot 1 被删除）
    failKey = 'tsg_fc_settings_v1';
    const rSet = TSG.Save.importAllJSON(backup);
    assert.strictEqual(rSet.ok, false);
    assert.strictEqual(rSet.restored, true);
    assert.strictEqual(store.get('tsg_fc_save_auto'), oldAuto, 'auto slot must roll back when settings fails');
    assert.strictEqual(store.has('tsg_fc_save_1'), false, 'new slot 1 must be removed when settings fails');
    assert.strictEqual(store.get('tsg_fc_settings_v1'), oldSet, 'settings must stay old value');
  }

  // 6. 无 removeItem 后端：新建栏位必须在首写前拦截，零残留
  {
    const { TSG } = makeEnv();
    const store = new Map();
    const writes = [];
    TSG.StorageAdapter.setBackend({
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        writes.push(k);
        if (k === 'tsg_fc_save_1') throw new Error('disk full');
        store.set(k, String(v));
      },
      // 刻意不提供 removeItem
    }, 'no_remove_mock');

    assert.strictEqual(TSG.StorageAdapter.canRemove(), false);
    const res = TSG.Save.importAllJSON(makeBackup({
      auto: { version: 2, data: makeValidState(TSG, { gold: 100 }) },
      '1': { version: 2, data: makeValidState(TSG, { gold: 200 }) },
    }, null, 2));
    assert.strictEqual(res.ok, false);
    assert.strictEqual(writes.length, 0, 'Must abort BEFORE first write when backend lacks removeItem');
    assert.strictEqual(store.size, 0, 'Store must have zero residue');
  }

  // 7. 无持久存储（内存回退）：导入成功但明确提示仅本次会话有效
  {
    const { TSG } = makeEnv({ noLocalStorage: true });
    const pInfo = TSG.Save.getPersistenceInfo();
    assert.strictEqual(pInfo.persistent, false);
    assert.strictEqual(pInfo.backend, 'memory');
    const res = TSG.Save.importAllJSON(makeBackup({
      '1': { version: 2, data: makeValidState(TSG, { gold: 321 }) },
    }, null, 2));
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.persistent, false);
    assert.ok(typeof res.warning === 'string' && res.warning.includes('仅在本次会话有效'), 'Must warn session-only persistence');
  }

  // 8. 普通保存路径配额溢出（throw / false）绝不误报 true；原生 undefined 正常返回 true
  {
    // 8a: native localStorage throws QuotaExceededError
    const envThrow = makeEnv({ throwOnLsSet: true });
    assert.strictEqual(envThrow.TSG.Save.save(1, makeValidState(envThrow.TSG)), false, 'Save.save must return false on QuotaExceededError');
    assert.strictEqual(envThrow.TSG.Save.saveSettings({ bgmVol: 0.4 }), false, 'saveSettings must return false on QuotaExceededError');
    assert.strictEqual(envThrow.TSG.Save.markCleared(), false, 'markCleared must return false on QuotaExceededError');
    assert.strictEqual(envThrow.TSG.Save.load(1), null, 'load(1) must be null after failed save');

    // 8b: custom backend returns false silently
    const envFalse = makeEnv();
    envFalse.TSG.StorageAdapter.setBackend({
      getItem: () => null,
      setItem: () => false,
      removeItem: () => false,
    }, 'silent_false');
    assert.strictEqual(envFalse.TSG.Save.save(1, makeValidState(envFalse.TSG)), false);
    assert.strictEqual(envFalse.TSG.Save.saveSettings({ bgmVol: 0.4 }), false);
    assert.strictEqual(envFalse.TSG.Save.markCleared(), false);
    assert.strictEqual(envFalse.TSG.Save.remove(1), false);

    // 8c: custom backend silently drops writes (returns undefined without storing)
    const envDrop = makeEnv();
    envDrop.TSG.StorageAdapter.setBackend({
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
    }, 'silent_drop');
    assert.strictEqual(envDrop.TSG.Save.save(1, makeValidState(envDrop.TSG)), false, 'Read-back verification must catch silent drop');
    assert.strictEqual(envDrop.TSG.Save.saveSettings({ bgmVol: 0.4 }), false);
    assert.strictEqual(envDrop.TSG.Save.markCleared(), false);

    // 8d: native Storage.setItem returns undefined AND persists -> returns true
    const envOk = makeEnv();
    assert.strictEqual(envOk.TSG.Save.save(1, makeValidState(envOk.TSG)), true);
    assert.strictEqual(envOk.TSG.Save.saveSettings({ bgmVol: 0.4 }), true);
    assert.strictEqual(envOk.TSG.Save.markCleared(), true);
    assert.ok(envOk.TSG.Save.load(1), 'load(1) must succeed after valid save');
  }

  console.log('verify_010_save_resilience PASS', JSON.stringify({
    legacy_migration: 'pass',
    bad_version_blocked: 'pass',
    unit_schema_strict: 'pass',
    atomic_partial_corrupt: 'pass',
    rollback_slot2_and_settings: 'pass',
    no_remove_prewrite_abort: 'pass',
    memory_session_warning: 'pass',
    quota_overflow_no_false_positive: 'pass',
  }));
}

main();
