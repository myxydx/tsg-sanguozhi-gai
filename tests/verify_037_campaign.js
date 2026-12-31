const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;
T.Audio=null;
const unit=id=>T.createGeneral(id,5);
function state(route='history',chapterIdx=0){
  return {campaignRoute:route,chapterIdx,party:['liubei','guanyu','zhangfei'].map(unit),reserves:[],factionId:'shu',townOwners:{},gold:0,sp:10,formation:'san',strategistId:'liubei',storyState:{flags:{}},chronicle:{entries:[]},journey:{},stats:{}};
}
for(const d of Object.values(T.DUNGEONS)){
  const s=state();
  D.enter(s,d);
  for(let n=1;n<=3;n++){
    if(n>1) D.descendNextFloor();
    assert.equal(D.floor,n);
    const rows=D.runMap;
    function reachable(open){
      const q=[[D.px,D.py]],seen=new Set();
      for(const [x,y] of q){
        const key=x+','+y,ch=rows[y]?.[x];
        if(!ch || '# '.includes(ch) || (!open && ch==='L') || seen.has(key))continue;
        seen.add(key);
        q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
      }
      return seen;
    }
    const closed=reachable(false),open=reachable(true);
    for(const [y,row] of rows.entries())for(const [x,ch] of [...row].entries()){
      const key=x+','+y;
      if(ch==='S')assert(closed.has(key));
      if('DB'.includes(ch))assert(!closed.has(key),'gate bypass '+d.id+n);
      if('DBET'.includes(ch))assert(open.has(key),d.id+n+key);
      if(ch==='T'){
        assert(D.openChestAt(x,y));
        assert(!D.openChestAt(x,y));
      }
    }
    if(n>1)assert.equal(s.caveDepth[d.id],n);
  }
  assert.equal(s.gearBag.length,5,d.id);
  assert.equal(new Set(Object.keys(s.openedDungeonChests)).size,5);
  s.party=[unit('jianyon')];s.strategistId='jianyon';
  const id=T.TOWNS[d.linkedTown].garrison[0].id;
  const start=()=>B.start(s,[unit(id)],{townId:d.linkedTown,isSiege:true},()=>{});
  for(const [depth,rate] of [[1,100],[2,90],[3,80],[4,75]]){
    s.caveDepth[d.id]=Math.min(depth,3);
    if(depth===4)D.onBossCleared({won:true});
    start();
    const boss=B.enemies[0];
    assert.equal(boss.soldiers,Math.floor(boss.maxSoldiers*rate/100),d.id);
    assert.equal(boss[d.penalty],Math.floor(unit(id)[d.penalty]*(depth>=3?.9:1)));
  }
  D.changeFloor(2);D.changeFloor(1);
  assert.equal(D.getTile(D.px,D.py),'D');
}
const h=state('history',6);
h.campaignYear=223;h.campaignMonth=3;
T.CampaignRoute.reconcile(h);
assert.equal(h.party[0].id,'liubei');
h.campaignMonth=4;
T.CampaignRoute.reconcile(h);
assert.equal(h.memorials.liubei.month,4);
assert.equal(h.pendingMemorials.length,3);
T.CampaignRoute.reconcile(h);
assert.equal(h.pendingMemorials.length,3);
const f=state('fantasy',7);
f.storyState.flags.dead_guan_yu=true;
T.CampaignRoute.reconcile(f);
assert.equal(f.party.length,2);
f.campaignYear=231;
T.CampaignRoute.reconcile(f);
assert.equal(f.memorials.liubei.age,70);
assert.equal(f.party[0].id,'zhangfei');
assert(!T.isFastTravelUnlocked(state(),'jianye'));
assert(T.isFastTravelUnlocked({...state(),debugUnlockAll:true},'jianye'));
for(const id of T.SpriteAnim6F.HERO_IDS){
  const png=fs.readFileSync(T.SpriteAnim6F.getSheetPath(id));
  assert.equal(png.readUInt32BE(16),288,id);
  assert.equal(png.readUInt32BE(20),48,id);
}
for(const id of T.SpriteAnim6F.SUPPORT_IDS)assert(unit(id).maxSoldiers>0,id);
for(const rt of T.REGION_TRANSITIONS)assert(T.getRegionTransitionAt(rt.from.x,rt.from.y,{debugUnlockAll:true}).unlocked);
const s=state();
s.caveDepth={guangzong_crypt:3};
B.start(s,[unit('zhangjiao')],{townId:'guangzong',isSiege:true},()=>{});
assert(B.zhangjiaoAura);
assert.equal(B.enemies[0].soldiers,Math.floor(B.enemies[0].maxSoldiers*.8));
B.msgQueue=[];B.enemies[0].soldiers=0;B.stepTurn();
assert(!B.zhangjiaoAura && !B.peopleAidActive);
const restored=T.Save.normalize(JSON.parse(JSON.stringify(h)));
assert.deepEqual(restored.pendingMemorials,h.pendingMemorials);
T.Game.state=restored;T.Game.scene='world';
for(let i=0;i<32 && T.EventStage.current;i++)T.EventStage.skip();
assert(T.Game.currentMemorial());
T.Game.handleKey('confirm');
assert.equal(restored.pendingMemorials.length,2);
assert.equal(T.Save.normalize(restored).pendingMemorials.length,2);
console.log('PASS caves, routes, travel, sprites and Guangzong');



