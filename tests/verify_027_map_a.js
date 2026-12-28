'use strict';
// Run in a disposable in-memory store, including imports and interrupted writes.
const assert = require('node:assert/strict');
global.window = global;
const slots = new Map();
global.localStorage = {
  getItem:k=>slots.get(k) ?? null,
  setItem:(k,v)=>slots.set(k,v),
  removeItem:k=>slots.delete(k)
};
for (const name of ['config','data/skills','data/items','data/generals','data/maps','data/story_assets','engine/save']) require('../src/'+name+'.js');
const T = TSG, S = T.Save;
const hero = T.createGeneral('liubei',1);
const state = {party:[hero],chapterIdx:0,sp:30,gold:300,townOwners:{},reserves:[]};
assert(S.save(1,state));
const original = slots.get(S.getKey(1));
for (const chapterIdx of [1.5,-1,T.CHAPTERS.length,'2']) {
  const bad = {...state,chapterIdx};
  assert.equal(S.save(1,bad),false);
  slots.set(S.getKey(2),JSON.stringify({version:2,data:bad}));
  assert.equal(S.load(2),null);
  assert.equal(S.getSummary(2),null);
}
for (const soldiers of [null,undefined,0,-1,3.7,'20']) {
  assert.equal(S.save(1,{...state,party:[{...hero,soldiers}]}),false);
  assert.equal(slots.get(S.getKey(1)),original);
}
const bad = {...state, strategistId:'?',sp:1e8,gold:-42,skillPoints:-3,
  governors:{taoyuan:'ghost'},dispatches:['taoyuan','taoyuan','bad','branch_baima'],
  gearBag:[null,{id:'bad'}],items:{invalid:5,chixindan:-2},townOwners:{taoyuan:'wrong'},
  party:[{...hero,rank:999,str:999,equip:{weapon:'bad'}}]};
assert(S.save(3,bad));
const repaired = S.load(3);
assert.equal(repaired.strategistId,hero.id);
assert.equal(repaired.sp,T.getMaxSP(repaired.party[0],repaired));
assert.equal(repaired.party[0].str,hero.str);
assert.equal(repaired.party[0].rank,T.RANKS.length-1);
assert.equal(repaired.party[0].equip.weapon,null);
assert.equal(repaired.townOwners.taoyuan,T.TOWNS.taoyuan.defaultOwner);
assert.equal(repaired.gold,0);
assert.equal(repaired.skillPoints,0);
assert.deepEqual(repaired.items,{chixindan:0});
assert.deepEqual(repaired.gearBag,[]);
assert.deepEqual(repaired.governors,{});
assert.deepEqual(repaired.dispatches,['taoyuan','branch_baima']);
let calls=0;
const get = S.getSummary.bind(S);
S.getSummary = slot=>{ calls++;return get(slot); };
for(let i=0;i<60;i++) for(const key of ['auto',1,2,3]) S.slotLabel(key);
assert.equal(calls,4);
slots.set(S.getKey('auto'),'{');
assert.equal(S.save('auto',state),false);
assert.equal(JSON.parse(S.exportAllJSON()).unreadable.auto,'{');
assert(S.autoFailed);
slots.delete(S.getKey('auto'));
assert(S.save('auto',state));
assert(!S.autoFailed);
assert(S.slotLabel('auto').includes('第1章'));
assert.equal(calls,8);
console.log('PASS map A save safety, migration, recovery and summary cache');
