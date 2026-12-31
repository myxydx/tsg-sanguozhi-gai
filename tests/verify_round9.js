'use strict';
const assert=require('node:assert/strict');
const {T}=require('./e2e_playthrough_bot').walkEnvironment(false,2026);
const unit=id=>T.createGeneral(id,20);
const towns=Object.values(T.TOWNS).filter(t=>t.garrison.length);
assert.equal(towns.length,18);
for(const t of towns){
  const raw=JSON.stringify(t.garrison);
  for(const group of ['party','reserves','none']){
    const s={[group]:['lvbu','zhangliao','weiyan','zhanghe','guohuai','dengai','zhonghui'].map(unit)};
    const list=T.siegeRoster(t,s), enemies=T.createSiegeEnemies(t,s);
    assert.deepEqual(list,T.siegeRoster(t,s));
    assert.equal(enemies.length,t.garrison.length);
    enemies.forEach((e,i)=>{
      assert.equal(e.id,list[i].id);
      assert.equal(e.troopType,list[i].troopType);
      assert(e.soldiers>0 && e.soldiers===e.maxSoldiers);
      if(group!=='none')assert(!s[group].some(u=>u.id===e.id));
    });
    if(t.id==='jianye')assert.equal(enemies.length,5);
    if(t.id==='hulao')assert(new Set(enemies.slice(1).map(e=>e.maxSoldiers)).size>=3);
    if(t.id==='chibi')assert(enemies.every(e=>e.troopType==='nav'));
    if(group==='none')continue;
    if(t.id==='xuzhou')assert.equal(enemies[0].id,'chengong');
    if(t.id==='qishan')assert(enemies.some(e=>e.id==='caozhen'));
    for(const phase of ['preDialog','postDialog']){
      const lines=JSON.stringify(T.siegeDialog(t,enemies,phase));
      for(const g of t.garrison)if(s[group].some(u=>u.id===g.id))
        assert(!lines.includes(T.GENERALS[g.id].name),t.id+' '+lines);
    }
  }
  assert.equal(JSON.stringify(t.garrison),raw);
}
function battle(townId,turnNum){
  const state={party:['liubei','guanyu','zhangfei','zhugeliang','huangzhong'].map(unit),stats:{},sp:0};
  return Object.assign(Object.create(T.Battle),{state,townId,turnNum,isSiege:true,difficulty:{id:'normal'},triggeredEvents:{},
    messages:[],floats:[],shieldTurns:0,enemies:T.createSiegeEnemies(T.TOWNS[townId],state),
    pushMsg(m){this.messages.push(m)},spawnFloat(x,y,m){this.floats.push(m)},
    showCutIn(){},triggerShake(){},addMorale(){},getStrategist(){return state.party[3]}});
}
for(const [id,turn] of Object.entries({sishui:1,hanzhong:1,qishan:2,chibi:2,jianye:3})){
  for(const n of [1,2,5000]){
    const b=battle(id,turn);
    b.enemies.forEach(e=>{e.maxSoldiers=5000;e.soldiers=n});
    b.checkBattleEvents();b.checkBattleEvents();
    assert.equal(b.messages.length,1);
    assert(b.enemies.every(e=>e.soldiers>=1));
    assert.equal(b.state.stats.killsSoldiers||0,b.enemies.reduce((s,e)=>s+n-e.soldiers,0));
    assert(!b.state.stats.killsGenerals);
  }
}
for(const [id,turn] of Object.entries({hulao:1,changan:2,jianye:3,qishan:2,wuzhang:2})){
  for(const gap of [0,1]){
    const b=battle(id,turn);
    b.state.party[0].soldiers-=3*gap;
    b.state.sp=T.getMaxSP(b.getStrategist(),b.state)-gap;
    b.checkBattleEvents();
    if(['hulao','changan','jianye'].includes(id))
      assert.deepEqual(b.floats.filter(x=>x.startsWith('+')),gap?['+3']:[]);
    if(['qishan','wuzhang','jianye'].includes(id))
      assert.equal(b.messages[0].includes('策略点 +1！'),!!gap);
  }
}
for(const reserve of [true,false]){
  const b=battle('chibi',2);
  if(reserve)b.state.reserves=b.state.party.splice(3,1);
  else b.state.party[3].soldiers=0;
  b.checkBattleEvents();assert(!b.triggeredEvents.chibi_fire);
}
for(const n of [4,5]){
  const b=battle('hulao',2);
  b.enemies.length=n;
  const boss=b.enemies[0];
  boss.soldiers=Math.floor(boss.maxSoldiers/2);
  b.roundQueue=[{side:'enemy',unit:boss}];
  b.execAttackAction=(actor,target)=>{b.target=target};
  b.stepTurn();
  if(n===5){
    assert.equal(b.bossTelegraphTargetId,'liubei');
    assert(b.messages[0].includes('刘备'));
    b.stepTurn();
    assert.equal(b.target,b.state.party[0]);
    assert.equal(b.messages.length,1);
  }else assert(!b.phaseShifted);
}
console.log('PASS Round 9 siege ownership, story events and formation targeting');
// Fake media promises and clocks exercise the two playback paths without a sound device.
const vm=require('node:vm'),fs=require('node:fs');
const media=[];
class Media {
  constructor(src){this.src=src;media.push(this)}
  pause(){this.paused=true}
  play(){
    this.paused=false;
    return {then:ok=>{this.ok=ok;return {catch:fail=>{this.fail=fail}}}};
  }
}
const env={TSG:{},Audio:Media,setInterval:fn=>({fn}),clearInterval(){},setTimeout:fn=>({fn}),clearTimeout(){}};
env.window=env;
vm.runInNewContext(fs.readFileSync('src/engine/audio.js','utf8'),env);
const a=env.TSG.Audio;
a.playBGM('boss',true);
a.playBGM('boss',true);
media[1].ok();media[0].fail(Error('interrupted'));media[0].onerror();
assert(media[0].paused);
assert.equal(a._hdCurrent,media[1]);
assert.equal(a._hdStatus[media[1].src],'ready');
assert(!a.bgmTimer);
for(const mode of ['hd','synth']){
  a.audioMode=mode;
  for(const key of ['northSiege','chibi','finalBoss','weiCourt','wuCourt','town','ending_if','epilogue']){
    a.stopBGM();a.playBGM(key,true);
    if(mode==='hd' && ['northSiege','epilogue','town'].includes(key)){
      assert(a._hdCurrent.src.endsWith(key==='northSiege'?'bgm_boss.mp3':(key==='town'?'bgm_town.wav':'bgm_ending_hist.mp3')));
    }else{
      assert(a.bgmTimer && !a._hdCurrent,key);
      assert.equal(a._synthPlaying,key);
      if(key==='ending_if')assert(a.step>0);
    }
  }
}
a.stopBGM();
a.playBGM('town');a.step=19;a.playBGM('world');a._synthFadeTimer.fn();
a.playBGM('town');a._synthFadeTimer.fn();
assert.equal(a.step,19);
console.log('PASS Round 9 audio replay, routes and resume');
