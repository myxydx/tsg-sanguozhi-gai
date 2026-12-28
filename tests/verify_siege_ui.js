'use strict';
const assert = require('node:assert/strict');
const {T} = require('./e2e_playthrough_bot').walkEnvironment(false, 2026);
const unit = id => T.createGeneral(id, 20);
const owned = ['lvbu','guohuai','zhanghe','dengai','zhonghui'];
for (const town of Object.values(T.TOWNS)) {
  const original = JSON.stringify(town.garrison);
  for (const group of ['party','reserves']) {
    const roster = T.siegeRoster(town, {[group]:owned.map(unit)});
    assert.equal(roster.length, town.garrison.length);
    roster.forEach(g => {
      assert(!owned.includes(g.id));
      assert.equal(T.createGeneral(g.id,g.lv).id,g.id);
    });
  }
  assert.equal(JSON.stringify(town.garrison),original);
}
function event(townId, turnNum, allies) {
  const messages = [], floats = [];
  const state = {party:allies.map(unit), stats:{}, sp:0, formation:'san'};
  return Object.assign(Object.create(T.Battle), {
    state, messages, floats, townId, turnNum, isSiege:true, triggeredEvents:{},
    enemies:T.TOWNS[townId].garrison.map(g=>unit(g.id)),
    pushMsg(msg){messages.push(msg)}, spawnFloat(x,y,text){floats.push(text)},
    showCutIn(){}, triggerShake(){}, getStrategist(){return state.party[0]}
  });
}
for (const n of [1,2,5000]) {
  const b = event('chibi',2,['zhugeliang']);
  b.enemies.forEach(g=>{g.maxSoldiers=5000;g.soldiers=n});
  b.checkBattleEvents();
  b.checkBattleEvents();
  const loss = Math.min(n-1,1200)*5;
  assert.equal(b.state.stats.killsSoldiers||0,loss);
  assert.equal(b.messages.length,1);
  assert(b.messages[0].includes('损兵 '+loss+'！'));
  assert.equal(b.floats.length,n===1?0:5);
}
const h = event('hulao',1,['liubei','guanyu','zhangfei']);
h.state.party[0].soldiers-=3;
h.checkBattleEvents();
assert.deepEqual(h.floats,['+3']);
const q = event('qishan',2,['zhugeliang']);
q.enemies[0].soldiers=0;
q.state.sp=T.getMaxSP(q.getStrategist(),q.state)-1;
q.checkBattleEvents();
assert(!q.messages[0].includes('姜维'));
assert(q.messages[0].endsWith('+1！'));
assert.equal(q.getEnemyPos(0).y+q.getEnemyPos(q.enemies.length-1).y,536);
const jz = event('jingzhou',1,['liubei','guanyu','zhangfei']);
assert.equal(jz.getEnemyPos(0).y+jz.getEnemyPos(3).y,536);
console.log('PASS siege rosters, actual losses, healing, SP and four-slot alignment');
