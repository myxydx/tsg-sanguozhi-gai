const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;




T.Audio=null;
const team=['liubei','guanyu','zhangfei','jianyon'];
const state=T.Save.normalize({party:team.map(id=>T.createGeneral(id,6)),reserves:[],gold:300,chapterIdx:0});
const W=T.WorldScene;
const start=townId=>{
  const t=T.TOWNS[townId];
  B.start(state,T.createSiegeEnemies(t,state),{isSiege:true,townId},()=>{});
  T.EventStage.skip();B.cutin=null;B.fx=null;B.msgQueue=[];B.roundQueue=[];
};
assert.equal(T.createGeneral('bocai',5).name,'波才');
assert.equal(T.SKILLS.wanfu.unlockLv,20);
assert.equal(T.HERO_SHORT_STORIES.zhaoyun_spotlight.enemySpecs.length,1);
start('guangzong');
B.enemies.forEach(e=>e.soldiers=0);
B.handleVictory();
assert.deepEqual(B.pendingRecruits.map(e=>e.id),['chengyuanzhi','dengmao']);
B.tryRecruit(false);B.tryRecruit(false);
assert.equal(state.party.length,5);
assert.equal(state.reserves[0].id,'dengmao');
state.chapterIdx=1;
state.townOwners.guangzong='shu';
start('sishui');
assert.equal(B.enemyFormation,'balanced');
B.enemies[0].soldiers=100;B.phase='command';B.stepTurn();
assert.equal(B.enemyFormation,'balanced');
state.townOwners.sishui='shu';
W.state=state;
state.playerX=186;state.playerY=108;state.visitedTowns={};
assert.equal(W.convoy().name,'陈留驿站');
for(const id of ['wancheng_v','guandu','yecheng_v','luoyang']){
  const t=T.TOWNS[id];assert(!T.isWalkableTile(T.worldTile(t.x,t.y,state)),id);
  assert.equal(T.worldTile(t.x,t.y,{...state,debugUnlockAll:true}),T.getTile(t.x,t.y));
}
state.playerX=222;state.playerY=139;state.visitedTowns.chenliu_v=true;
assert.equal(W.convoy().name,'虎牢关外');
start('hulao');
assert(new Set(B.enemies.map(e=>e.maxSoldiers)).size>=4);
assert(B.enemies[0].maxSoldiers<2*T.createGeneral('liubei',9).maxSoldiers);
assert(T.BATTLE_PRELUDES.hulao.some(e=>e.text.includes('武安国')));
assert(T.STORY_CUTSCENES_FULL.scenes.find(e=>e.id==='EV_05').beats.some(b=>b.text.includes('潘凤')));
const s=T.Save.normalize({party:[T.createGeneral('liubei',5)],reserves:[],gold:300,chapterIdx:0});
let a=T.TOWNS.taoyuan;
for(const [idx,c] of T.CHAPTERS.entries()){
 s.chapterIdx=idx;
 for(const tid of c.targets){
  const b=T.TOWNS[tid],q=[a],seen=new Set(),key=(x,y)=>y*420+x;
  for(let i=0;i<q.length;i++){
   const {x,y}=q[i];s.playerX=x;s.playerY=y;
   if(x===b.x&&y===b.y)break;
   for(const [u,v] of [[x-1,y],[x+1,y],[x,y+1],[x,y-1]]){
    if(seen.has(key(u,v)))continue;
    const t=T.worldTile(u,v,s);
    if(!T.isWalkableTile(t)||T.Front.northGate(s,u,v))continue;
    seen.add(key(u,v));q.push({x:u,y:v})
   }
  }
  if(!seen.has(key(b.x,b.y)))assert.fail('blocked '+a.id+' -> '+b.id);
  s.townOwners[tid]='shu';a=b;
 }
}
console.log('PASS coalition staging, recruits, formations, supply carts and campaign routes');
