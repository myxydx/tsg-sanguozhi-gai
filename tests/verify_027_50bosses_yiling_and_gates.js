'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {createBotEnv,runCampaign}=require('./e2e_playthrough_bot');
const {TSG:T}=createBotEnv(),G=T.Game,W=T.WorldScene,F=T.Front;
G.startNewGame();
const s=G.state,f=s.storyState.flags;
assert.equal(T.SUB_BOSSES.length,36);
assert.equal(new Set(T.MAIN_ROUTE.map(n=>n.id)).size,54);
assert.equal(new Set(T.MAIN_ROUTE.map(n=>JSON.stringify(n.mapPos))).size,54);
assert.deepEqual(Array.from({length:10},(_,i)=>T.MAIN_ROUTE.filter(n=>n.chapterIdx===i).length),[2,2,3,7,5,11,11,8,2,3]);
for(const n of T.SUB_BOSSES){
  assert(!T.TOWNS[n.id]&&T.isWalkableTile(T.getTile(n.mapPos.x,n.mapPos.y)));
  assert(n.expMult>=.40&&n.expMult<=.50&&n.templateIds.every(id=>T.GENERALS[id]));
  assert(F.enemies(n).every((g,i)=>g.id===n.enemyIds[i]&&g.name===n.enemyNames[i]&&!g.recruitable));
}
const gate=(id)=>F.eventAllowed(s,id);
assert(!gate('A1_E06_FIVE_PASSES_SLICE')&&!gate('EV_08'));
// 旧档中已完成的合战只迁移一次。新版剑阁胜利不跳过绵竹。
const prior=JSON.parse(JSON.stringify(s));
Object.assign(prior.storyState.flags,{sub_hanjin_escort_done:true,won_wulin_camp:true,wancheng_line:true,won_hanjin:true,won_wulin:true,won_wancheng:true,won_jiange:true,custom_flag:true});
delete prior.storyState.flags.route54;
const old=T.Save.normalize(prior);
assert(!old.storyState.flags.sub_hanjin_escort_done&&!old.storyState.flags.won_wulin_camp&&!old.storyState.flags.wancheng_line);
assert(old.storyState.flags.won_mianzhu&&old.storyState.flags.custom_flag);
for(const key of ['hanjin','wulin','wancheng']){
  assert(!('won_'+key in old.storyState.flags));
  assert(!T.MAIN_ROUTE.some(n=>n.id===key||n.prerequisiteId===key));
}
delete old.storyState.flags.won_mianzhu;
assert(!T.Save.normalize(old).storyState.flags.won_mianzhu);
const order=T.MAIN_ROUTE.map(n=>n.key).join(' ');
for(const chain of ['luoyang shouchun xuzhou','luocheng jiameng chengdu','dingjun hanshui hanzhong','qishan xingshi chencang lucheng mumen','jiange mianzhu changan','tongguan xuchang'])assert(order.includes(chain),chain);
const scripted=T.SUB_BOSSES.filter(n=>T.CampaignDirecting[n.id]);
assert.equal(scripted.length,36);
for(const n of scripted){
  assert(n.openingCue.lines.length<=2&&n.postBattleBeats.lines.length);
  const absent={...s,party:[],reserves:[],storyState:{flags:{dead_guan_yu:true,dead_zhang_fei:true,dead_zhuge_liang:true,dead_liu_bei:true,dead_zhao_yun:true,dead_jiang_wei:true}}};
  for(const beat of [n.prelude,n.openingCue,n.midBattleCue,n.postBattleBeats,...(n.waveCues||[])].filter(Boolean)){
    for(const line of F.dialogue(absent,beat)){
      assert(!['关羽','张飞','诸葛亮','刘备','赵云','姜维'].includes(line.speaker),n.id);
      assert(line.text.length<=45,n.id);
    }
  }
}
assert.equal(T.SUB_BOSSES.find(n=>n.id==='shouchun_yuanshu').expMult,.42);
const hints=new Set();
s.recruitedBrothers={};
assert(F.hint(s).includes('桃园村'));
s.recruitedBrothers.zhangfei=true;
assert(F.hint(s).includes('涿郡'));
s.recruitedBrothers.guanyu=s.recruitedBrothers.oathDone=true;
for(const n of T.MAIN_ROUTE){
  s.chapterIdx=n.chapterIdx;
  const hint=F.hint(s);
  assert.equal(F.next(s),n);
  assert(F.allowed(s,n)&&hint.includes(n.name)&&!hint.includes('\n'),n.id);
  hints.add(hint);
  if(n.key==='shouchun'){
    assert(hint.includes('东进徐州'));
    s.playerX=114;s.playerY=138;s.party[0].lv=10;
    W.enter(s);
    assert.equal(W.tryMove(0,-1,'up'),false);
    assert.equal(s.playerY,138);
    assert.match(W.message,/北道/);
    for(let x=104;x<=124;x++)for(let y=128;y<=148;y++)assert(T.getZoneAt(x,y).lvRange[0]<20);
    assert(!gate('EV_08'));
  }
  if(n.key==='baima'){
    assert(!gate('A1_E06')&&!gate('EV_08'));
    assert(!F.options(n,s).openDialogue.some(l=>l.speaker==='关羽'));
    s.party.push(T.createGeneral('guanyu',13));
    assert(F.options(n,s).openDialogue.some(l=>l.speaker==='关羽'));
    W.enter(s); W.toX=n.mapPos.x;W.toY=n.mapPos.y;
    const start=G.startBattle;
    let called=0;
    G.startBattle=(foes,opts)=>{assert.equal(opts.subBoss,n);called++;};
    W.finishStep();
    assert.equal(called,1);
    G.startBattle=start;
  }
  if(n.id==='wuzhang')f.dead_zhuge_liang=true;
  if(n.key==='mianzhu')assert(!gate('A4_E04')&&!gate('EV_11')&&!gate('EV_12'));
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
assert.equal(hints.size,54);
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
      assert.equal(n.key,id);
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
console.log('PASS 10 chapters / 54 hints / 36 encounters / Luoyang / Maicheng / Yiling / FORBIDDEN_API=0');
function testPhases(T){
  const B=T.Battle,G=T.Game,F=T.Front;
  const check=(condition,label)=>{if(!condition)throw Error(label);};
  G.startNewGame();
  const state=G.state;
  function start(id){
    const n=T.SUB_BOSSES.find(x=>x.key===id);
    state.party=[T.createGeneral('liubei',n.recLv),T.createGeneral('guanyu',n.recLv)];
    state.chapterIdx=n.chapterIdx;
    B.start(state,F.enemies(n),F.options(n,state),()=>{throw Error('提前结算 '+id);});
    T.EventStage.skip();
    B.roundQueue=[];
    B.msgQueue.length=0;
    return B.enemies[0];
  }
  start('bianshui');
  check(B.enemies[1].troopType==='arc','首波弓兵');
  const order={side:'ally',unit:state.party[0],kind:'defend'};
  B.roundQueue.push(order,{side:'enemy',unit:B.enemies[1]});
  const sp=state.sp,turn=B.turnNum,morale=B.morale,hp=state.party[0].soldiers;
  for(let wave=1;wave<=2;wave++){
    B.enemies.forEach(e=>{e.soldiers=0;});
    B.stepTurn();
    check(B.active&&B.frontPhase.wave===wave&&B.turnNum===turn&&state.sp===sp&&B.morale===morale,'连战状态');
    check(B.msgQueue.length===1&&B.roundQueue.length===1&&B.roundQueue[0]===order,'保留我方指令');
    T.EventStage.skip();
    B.msgQueue.length=0;
    if(wave===1)check(state.party[0].soldiers<hp&&B.enemies[0].name==='荥阳守将','伏兵火计');
  }
  check(B.enemies[1].id==='caiyang'&&B.enemies.every(e=>e.troopType==='cav'),'黄河重骑');
  for(const half of [true,false]){
    const yu=start('xiangfan_water'),pang=B.enemies[1];
    check(B.terrain.id==='water'&&B.weather==='rain'&&pang.troopType==='cav','襄樊水战');
    if(half)yu.soldiers=Math.floor(yu.maxSoldiers*.55);
    const hp=yu.soldiers;
    if(half)B.stepTurn();
    else {B.turnNum=2;B.stepTurn();}
    check(B.frontPhase.flooded&&T.EventStage.current.title==='汉水暴涨','涨水演出');
    check(yu.soldiers<hp&&yu.confused&&pang.soldiers<pang.maxSoldiers&&pang.ironStance,'动摇与死战');
    const after=pang.soldiers;
    F.advance(B);
    check(pang.soldiers===after,'涨水仅触发一次');
    pang.soldiers=1;
    check(!B.checkResidualRout(pang,'enemy'),'庞德不溃');
    T.EventStage.skip();
  }
  for(const lethal of [false,true]){
    const m=start('nanzhong'),kills=state.stats.killsGenerals;
    m.soldiers=lethal?0:Math.floor(m.maxSoldiers*.45);
    B.recordDamage(m,m.maxSoldiers-m.soldiers);
    B.stepTurn();
    check(B.frontPhase.risen&&m.soldiers>m.maxSoldiers*.5,'孟获再起');
    m.soldiers=0;
    B.recordDamage(m,50);
    B.stepTurn();
    check(B.frontPhase.surrender&&m.soldiers===0&&state.stats.killsGenerals===kills,'孟获归附不计击杀');
  }
  const ma=start('jiameng');
  ma.soldiers=Math.floor(ma.maxSoldiers*.45);
  B.stepTurn();
  check(B.frontPhase.surrender&&!B.aliveEnemies().length,'葭萌劝降');
  return 'PASS 五关三波 / 汉水双触发 / 孟获再起与归附 / 葭萌劝降';
}
console.log(testPhases(createBotEnv().TSG));
