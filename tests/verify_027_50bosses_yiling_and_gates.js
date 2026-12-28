'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {createBotEnv,runCampaign}=require('./e2e_playthrough_bot');
const {TSG:T}=createBotEnv(),G=T.Game,W=T.WorldScene,F=T.Front;
G.startNewGame();
const s=G.state,f=s.storyState.flags;
assert.equal(T.SUB_BOSSES.length,32);
assert.equal(new Set(T.MAIN_ROUTE.map(n=>n.id)).size,50);
assert.equal(new Set(T.MAIN_ROUTE.map(n=>JSON.stringify(n.mapPos))).size,50);
assert.deepEqual(Array.from({length:10},(_,i)=>T.MAIN_ROUTE.filter(n=>n.chapterIdx===i).length),[2,2,2,7,7,9,9,6,3,3]);
for(const n of T.SUB_BOSSES){
  assert(!T.TOWNS[n.id]&&T.isWalkableTile(T.getTile(n.mapPos.x,n.mapPos.y)));
  assert(n.expMult>=.40&&n.expMult<=.50&&n.templateIds.every(id=>T.GENERALS[id]));
  assert(F.enemies(n).every((g,i)=>g.id===n.enemyIds[i]&&g.name===n.enemyNames[i]&&!g.recruitable));
}
const gate=(id)=>F.eventAllowed(s,id);
assert(!gate('A1_E06_FIVE_PASSES_SLICE')&&!gate('EV_08'));
const hints=new Set();
for(const n of T.MAIN_ROUTE){
  s.chapterIdx=n.chapterIdx;
  const hint=F.hint(s);
  assert.equal(F.next(s),n);
  assert(F.allowed(s,n)&&hint.includes(n.name)&&!hint.includes('\n'),n.id);
  hints.add(hint);
  if(n.id==='xuzhou'){
    assert(hint.includes('东进徐州'));
    s.playerX=114;s.playerY=138;s.party[0].lv=10;
    W.enter(s);
    assert.equal(W.tryMove(0,-1,'up'),false);
    assert.equal(s.playerY,138);
    assert.match(W.message,/北道/);
    for(let x=104;x<=124;x++)for(let y=128;y<=148;y++)assert(T.getZoneAt(x,y).lvRange[0]<20);
    assert(!gate('EV_08'));
  }
  if(n.id==='baima'){
    assert(!gate('A1_E06')&&!gate('EV_08'));
    assert(!F.options(n,s).introText.includes('关羽'));
    s.party.push(T.createGeneral('guanyu',13));
    assert(F.options(n,s).introText.includes('关羽'));
    W.enter(s); W.toX=n.mapPos.x;W.toY=n.mapPos.y;
    const start=G.startBattle;
    let called=0;
    G.startBattle=(foes,opts)=>{assert.equal(opts.subBoss,n);called++;};
    W.finishStep();
    assert.equal(called,1);
    G.startBattle=start;
  }
  if(n.id==='guandu')assert(gate('EV_08'));
  if(n.id==='maicheng_breakout')assert(!gate('A2_E08'));
  if(n.id==='wuxia_zigui'){
    assert(!gate('A2_E10'));
    f.dead_guan_yu=f.dead_zhang_fei=true;
    assert(!T.EventStage.present(s,'guanyu')&&!T.EventStage.present(s,'zhangfei'));
    assert(!F.canSpeak(s,'关羽')&&!F.canSpeak(s,'张飞'));
  }
  if(n.id==='yiling')assert(!gate('A2_E10'));
  if(n.oneTimeFlag)f[n.oneTimeFlag]=true;
  else s.townOwners[n.id]='shu';
  if(n.id==='yiling')assert(gate('A2_E10'));
  assert(!F.allowed(s,n));
}
assert.equal(hints.size,50);
assert(!F.next(s));
assert(F.hint(s).length>0);
// 在真实全流程的中间存档分叉，验证战败撤离、重复回调与挽歌队列。
for(const [town,ids,endFlag] of [
  ['chengdu',['xiangfan_water','maicheng_breakout'],'a2_e08_guan_family_deceased'],
  ['hanzhong',['wuxia_zigui','xiaoting_outpost','yiling'],'a2_e10_baidi_entrust_done']
]){
  let checked=false;
  runCampaign(null,({tid,TSG,Game,state,drain})=>{
    if(tid!==town)return;
    const cards=[],show=Game.showStoryEpitaphCards;
    Game.showStoryEpitaphCards=function(list,cb){
      cards.push(...[].concat(list));return show.call(this,list,cb);
    };
    if(town==='hanzhong')assert(state.storyState.flags.dead_guan_yu&&state.storyState.flags.dead_zhang_fei);
    for(const id of ids){
      assert(!state.storyState.flags[endFlag]);
      const n=TSG.Front.next(state);
      assert.equal(n.id,id);
      if(n.holdTurns){
        const b={subBoss:n,state,turnNum:3,aliveAllies:()=>state.party,pushMsg(){}};
        assert.equal(TSG.Front.advance(b),false);
        assert.equal(TSG.EventStage.current.fx,id==='yiling'?'fire':'arrows');
        TSG.EventStage.skip();
        state.party.forEach(g=>g.soldiers=0);
      }
      const result={subBoss:n,won:!n.holdTurns};
      Game.onBattleFinish(result);drain();
      const count=cards.length;
      Game.onBattleFinish(result);drain();
      assert.equal(cards.length,count);
      assert(state.storyState.flags[n.oneTimeFlag]);
      assert(TSG.Save.load('auto').storyState.flags[n.oneTimeFlag]);
      assert(state.party.some(g=>g.soldiers>0));
    }
    assert(state.storyState.flags[endFlag]&&state.storyState.flags.dead_guan_yu);
    if(town==='chengdu')assert(cards.some(c=>c.generalId==='guanyu'&&c.premonition&&c.farewell&&c.epitaph));
    checked=true;
    return true;
  });
  assert(checked);
}
let forbidden=0;
for(const file of fs.readdirSync(path.join(__dirname,'../src'),{recursive:true})){
  if(!file.endsWith('.js'))continue;
  const source=fs.readFileSync(path.join(__dirname,'../src',file),'utf8');
  if(/\b(?:fetch|getImageData)\s*\(/.test(source)){console.warn(file);forbidden++;}
}
assert.equal(forbidden,0);
console.log('PASS 10 chapters / 50 hints / 32 encounters / Luoyang / Maicheng / Yiling / FORBIDDEN_API=0');
