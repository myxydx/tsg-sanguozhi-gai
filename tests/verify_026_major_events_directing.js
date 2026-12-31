'use strict';
const assert=require('assert'),vm=require('vm'),fs=require('fs');
const T={CutscenePlayer:{}},sandbox={TSG:T,window:{TSG:T,addEventListener(){}}};
for(const name of ['config','engine/director_lab','data/major_events_directing','engine/event_stage'])
  vm.runInNewContext(fs.readFileSync('src/'+name+'.js','utf8'),sandbox);
const S=T.EventStage;
assert.deepEqual(T.MajorEvents,JSON.parse(fs.readFileSync('docs/MAJOR_EVENTS_DIRECTING_SCRIPT.json')));
assert.equal(T.MajorEvents.length,18);
for(const k of ['bgDim','shake','spriteMove','sfx','bgmShift','midBattleCue'])assert.equal(typeof T.DirectorLab[k],'function');
const st={storyState:{flags:{}},chapterIdx:0,recruitedBrothers:{guanyu:true,zhangfei:true}};
const flags=st.storyState.flags;
for(const event of T.MajorEvents){
  for(const part of ['prelude','open','half','after']){
    assert(event[part].fallback&&event[part].line);
    assert(!/陈寿|史论|炼化|神怪/.test(event[part].line));
  }
  for(const town of event.towns){
    st.chapterIdx=town==='baidi'?6:Math.max(0,T.CHAPTERS.findIndex(c=>c.targets.includes(town)));
    assert(S.allowed(st,town),town);
    if(town==='baidi')S.story(st,'A2_E08_DEATH_GUAN_FAMILY');
    else if(town==='taoyuan')S.story(st,'oath');
    else S.opening(st,town);
    assert.equal(S.current.title,event.title);
    assert(S.skip());
    assert(!S.skip());
    st.chapterIdx=10;
    assert(!S.allowed(st,town));
  }
}
st.chapterIdx=0;
S.story(st,'oath');
S.story(st,'EV_08');
assert(!S.current);
for(const speed of [1,2]){
  T.CONFIG.BATTLE_SPEED=speed;
  const b={state:st,isSiege:false,townId:'guangzong'};
  S.midBattleCue(b);
  assert(!S.current);
  b.isSiege=true;
  S.midBattleCue(b);
  assert(S.current.line.includes('火矢'));
  S.midBattleCue(b);
  S.update(.02);
  assert(S.current);
  S.skip(true);
  assert.equal(S.current.count,S.current.line.length);
  for(let frame=0;frame<300&&S.current;frame++)S.update(1/60);
  assert(!S.current);
  S.after(st,b.townId);
  S.update(.59);
  assert.equal(S.current.music,'pause');
  S.update(.02);
  assert.equal(S.current.fx,'smoke');
  S.skip();
}
st.chapterIdx=1;
flags.dead_guan_yu=true;
S.opening(st,'sishui');
let seen=false;
while(S.current){
  assert(!S.current.cast.includes('guanyu'));
  if(S.current.line.includes('请拨'))seen=true;
  S.update(3);
}
assert(seen);
for(const [id,flag] of [['zhangfei','zhang_fei'],['zhugeliang','zhuge_liang'],['pangtong','pang_tong'],['zhaoyun','zhao_yun']]){
  flags['dead_'+flag]=true;
  assert(!S.present(st,id));
}
vm.runInNewContext(fs.readFileSync('src/scenes/main.js','utf8'),sandbox);
const G=T.Game;
let commands=0;
T.Battle={handleKey(){commands++}};
G.scene='battle';
S.opening(st,'hulao');
G.handleKey('confirm');
G.stageHeld='Enter';
G.handleKey('confirm');
assert(S.current&&commands===0);
G.stageHeld=null;
G.handleKey('cancel');
assert(!S.current&&commands===0);
console.log('PASS 18 events / 6 commands / gating / skip');
