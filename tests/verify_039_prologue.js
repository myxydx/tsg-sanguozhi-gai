const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;


T.Audio=null;
const s=T.Save.normalize({chapterIdx:0,party:[T.createGeneral('liubei',1)],strategistId:'liubei',reserves:[],gold:300});
s.party=T.PrologueCh0.buildTempParty();s.strategistId='zhangjiao';
const enemies=T.PrologueCh0.buildBattleEnemies();
assert.equal(T.getUnitWeaponType(enemies[2]),'bow');
for(const u of [...s.party,...enemies])assert(T.SpriteAnim6F.ENEMY_IDS.includes('war_'+u.id));
let result;
B.start(s,enemies,{isPrologueBattle:true},r=>result=r);
B.msgQueue=[];B.phase='command';B.roundQueue=[];
assert.equal(B.peopleAidActive,false);
for(let j=0;j<20;j++){
  const ally=s.party[j%3],foe=B.enemies[j%4];
  assert(B.calcPhysDamage(ally,foe,'ally',j%3,j%4).dmg<=foe.maxSoldiers*.58);
  assert(B.calcPhysDamage(foe,ally,'enemy',j%4,j%3).dmg<=ally.maxSoldiers*.40);
}
s.party[1].soldiers=1;B.stepTurn();
assert.equal(B.turnNum,2);
assert(!B.peopleAidActive && !B.aliveAllies().length);
for(let i=0;i<2;i++){
  assert(!B.peopleAidActive);
  B.advanceMessage(true);
  assert.equal(B.msgQueue[0].letters,B.msgQueue[0].text.length);
  B.advanceMessage(true);
}
assert(B.enemies.every(e=>e.soldiers<e.maxSoldiers));
assert(B.peopleAidActive&&B.shieldTurns>0);
assert(s.party[1].soldiers>=Math.floor(s.party[1].maxSoldiers*.85));
const n=B.msgQueue.length;
B.triggerProloguePeopleMorale();
assert.equal(B.msgQueue.length,n);
B.cutin=null;B.fx=null;B.msgQueue=[];
for(const e of B.enemies)e.soldiers=0;
B.stepTurn();
assert.equal(B.msgQueue[0].nextPhase,'finishWin');
B.update(.1);
assert(B.msgQueue[0].letters>0);
B.advanceMessage(true);assert.equal(result,undefined);
B.advanceMessage(true);assert(result.won && result.isPrologueBattle);
const history={campaignRoute:'fantasy',chapterIdx:0,campaignYear:218,storyState:{flags:{}},party:[T.createGeneral('huangzhong',5),T.createGeneral('liubei',5)],reserves:[],strategistId:'liubei',sp:10};
T.CampaignRoute.reconcile(history);
assert.equal(history.memorials.huangzhong.age,70);
assert.equal(history.pendingMemorials.length,1);
console.log('PASS prologue turn two, damage bounds, post-battle reading, IF lifespan');
