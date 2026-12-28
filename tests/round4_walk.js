'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {walkEnvironment}=require('./e2e_playthrough_bot');
const order='qingfeng guangzong sishui hulao luoyang guandu xuzhou xinye jiangxia chibi jingzhou chengdu hanzhong qishan wuzhang changan xuchang jianye'.split(' ');
function run(alt,seed){
const {T,drain,fight,ctx}=walkEnvironment(alt,seed);
const G=T.Game,W=T.WorldScene,U=T.TownWalkScene,B=T.Battle,H=T.TownScene;
G.ctx=ctx;T.Assets.preloadAll();G.startNewGame();
const interludes=[];
const flush=()=>{drain(G,ctx);for(let i=0;G.scene==='interlude'&&i<90;i++){if(G.interludeIdx===0)interludes.push(G.interludeInfo.id);G.handleKey('confirm');drain(G,ctx)}};flush();
let s=G.state;
const openingGold=s.gold;
const log={seed,alt,difficulty:s.difficulty,initial:s.party.map(g=>g.id),steps:0,wild:0,crush:0,sieges:[],saves:[],choices:[],rests:0};
assert.deepEqual(log.initial,['liubei']);
const choice=G.applyStrategicChoice;
G.applyStrategicChoice=function(i){log.choices.push([this.choiceInfo.kind,this.choiceInfo.townId,i]);return choice.call(this,i)};
const lv=()=>T.getTeamLevel(s);
const dirs=[[0,1,'down'],[0,-1,'up'],[1,0,'right'],[-1,0,'left']];
function route(t){
 const width=T.MAP_WIDTH,key=(x,y)=>x+y*width,start=key(s.playerX,s.playerY),goal=key(t.x,t.y);
 const prev=new Map([[start,null]]),q=[start];
 for(let v of q){
 if(v===goal)break;
 for(let d of dirs){
 let x=v%width+d[0],y=Math.floor(v/width)+d[1],k=key(x,y);
 if(prev.has(k)||x<0||y<0||x>=width||y>=T.MAP_HEIGHT)continue;
 let ch=T.getTile(x,y);
 if(!T.isWalkableTile(ch)||ch==='D'||(k!==goal&&T.getTownAt(x,y)))continue;
 prev.set(k,[v,d]);q.push(k);
 }}
 if(!prev.has(goal))throw Error('no path '+t.id);
 let out=[];for(let k=goal;k!==start;k=prev.get(k)[0])out.push(prev.get(k)[1]);return out.reverse()
}
function step(d){
 assert.equal(G.scene,'world');assert(W.tryMove(...d),'step '+[G.scene,W.mode,d]);W.update(0.25,{});log.steps++;flush();
 if(W.mode==='crushPrompt'){W.handleKey('confirm');log.crush++;flush()}
 if(G.scene==='battle'){log.wild++;fight(T,G,ctx,{label:'wild',maxSteps:12000});flush()}
}
function go(t){
 for(let d of route(t)){step(d);if(G.scene!=='world'||W.mode!=='explore')break}
 assert.equal(s.playerX,t.x,t.id+' '+[G.scene,W.mode,s.playerX,s.playerY]);assert.equal(s.playerY,t.y)
}
function rest(id){
 const t=T.TOWNS[id];
 if(id==='hulao'){
   go(t);W.handleKey('confirm');flush();
 }else{
   if(t.x===s.playerX&&t.y===s.playerY)step(dirs.find(([a,b])=>T.isWalkableTile(T.getTile(t.x+a,t.y+b))&&!T.getTownAt(t.x+a,t.y+b)));
   go(t);
 }
 assert.equal(G.scene,'town');log.rests++;
 if(id==='taoyuan'||id==='zhuojun'){
 let n=U.npcs.find(n=>n.kind.startsWith('recruit_'));if(n){U.interactWithNpc(n);flush()}
 }
 U.openService('inn');flush();
 if(t.hiddenGeneral&&s.party.length<5){H.state=s;H.town=t;H.recruitHiddenGeneralNow()}
 H.enter(s,t,true);
 const list=T.SHOPS[t.tier]||T.SHOPS[1];
 const stat=it=>it?(it.atk||0)+(it.def||0)+(it.spd||0)+(it.int||0):0;
 for(const [i,g] of s.party.entries()){
 if(T.promoteGeneral)T.promoteGeneral(g,s);
 for(const [j,slot] of T.EQUIP_SLOTS.entries()){
 const match=()=>s.gearBag.filter(e=>T.ITEMS[e.id]?.type===slot);
 const good=it=>it?.type===slot&&T.canUnitEquipItem(g,it).ok;
 const best=[...match().map(e=>e.id),...list.filter(k=>T.ITEMS[k].price+350<=s.gold)].map(k=>T.ITEMS[k]).filter(good).sort((a,b)=>stat(b)-stat(a))[0];
 if(!best||stat(best)<=stat(T.ITEMS[g.equip[slot]]))continue;
 if(!match().some(e=>e.id===best.id)){H.mode='shop';H.subIdx=list.indexOf(best.id);H.handleKey('confirm')}
 H.mode='equip';H.equipUI={genIdx:i,slotIdx:j,focus:'bag',bagIdx:match().findIndex(e=>e.id===best.id)};
 assert(H.equipUI.bagIdx>=0);H.handleKey('confirm');assert.equal(g.equip[slot],best.id);
 }}
 G.exitTown();flush();
 if(id==='hulao'){
   assert.equal(s.playerX,t.x);assert.equal(s.playerY,t.y);
   for(const dx of [1,-1,-1,1,-1]){
     step([dx,0,dx===1?'right':'left']);assert.equal(G.scene,'world');assert.equal(W.mode,'explore');
   }
   assert.equal(s.playerX,t.x-1);
 }
}
try{
rest('taoyuan');rest('zhuojun');assert(s.recruitedBrothers.oathDone);
let extra=0;log.losses=[];let last='zhuojun';
for(let seq=0;seq<order.length;seq++){
 const id=order[seq];
 const t=T.TOWNS[id];
 rest(last);
 let guard=0;const grindStart=log.steps;
 while(lv()<Math.min(40,t.recLv+2+extra)&&guard++<18000){
 let x=s.playerX,y=s.playerY;
 let d=dirs.find(([a,b])=>T.isWalkableTile(T.getTile(x+a,y+b))&&!T.getTownAt(x+a,y+b)&&T.getTile(x+a,y+b)!=='D');
 step(d);step(dirs.find(([a,b])=>a===-d[0]&&b===-d[1]));
 if(s.party.some(g=>g.soldiers<g.maxSoldiers*.4))rest(last);
 }
 const grindSteps=log.steps-grindStart;
 rest(last);go(t);
 if(process.env.QA_COMPARE&&!alt&&!extra&&['guandu','chibi','qishan','changan','xuchang','jianye'].includes(id))
   fs.writeFileSync(path.join(out,id+'-before.json'),JSON.stringify(s));
 if(process.env.BUILD_STAGES==='1'&&!extra)stages[alt?'if':'history'][id]={state:structuredClone(s),prevX:W.prevX,prevY:W.prevY};
 assert.equal(W.mode,'siegeConfirm');W.handleKey('confirm');flush();
 const rec={id,grindSteps,lv:lv(),rec:t.recLv,steps:log.steps,wild:log.wild,crush:log.crush,gold:s.gold,party:s.party.map(g=>g.id)};
 fight(T,G,ctx,{label:id,maxSteps:24000});flush();
 Object.assign(rec,{chapter:s.chapterIdx,turns:B.turnNum,won:s.townOwners[id]==='shu',scene:G.scene,events:s.storyState.completedEvents.length});
 if(rec.won)log.sieges.push(rec);if(!rec.won)console.log('retry',id,rec.lv,rec.turns);
 if(!rec.won){log.losses.push(rec);extra+=2;assert(extra<=12,id);seq--;continue}
 extra=0;
 if(['luoyang','jingzhou','wuzhang','jianye'].includes(id)){
 assert(T.Save.save(1,s));let r=T.Save.load(1);assert(r&&r.townOwners[id]==='shu');
 if(id!=='jianye'){G.loadState(r);flush();s=G.state;assert.equal(G.scene,'world')}
 log.saves.push(id)
 }
 last=id;
}
log.events=s.storyState.completedEvents;log.flags=s.storyState.flags;log.ending=G.getHappyEndingSummary(s);
assert.equal(G.scene,'victory');assert.equal(log.ending.isIf,alt);assert(log.flags[alt?'ev_12_done':'ev_11_done']);
assert(!log.flags[alt?'ev_11_done':'ev_12_done']);
assert.equal(log.sieges.length,18);assert.equal(log.saves.length,4);
assert.equal(s.skillPoints,0);assert.equal(log.events.length,alt?26:27);
assert(!s.party.concat(s.reserves).some(u=>u.id==='huaxiong'));
assert(!log.ending.cast.some(u=>T.isSpeakerDeceased(u.name,s)));
log.finalGold=s.gold;
log.interludes=interludes;
assert.deepEqual(interludes,T.INTERLUDES.slice().sort((a,b)=>a.afterChapterIdx-b.afterChapterIdx).map(i=>i.id));
const ledger=s.journey.ledger;
assert.equal(Object.values(ledger).reduce((n,r)=>n+r.income-r.cost,openingGold),s.gold);
assert.equal(s.journey.reports.filter(r=>r.log).length,4);
assert(s.journey.reports.some(r=>r.town==='wuzhang'&&r.result==='won'));
assert(new Set(log.ending.cast.map(c=>c.closing)).size>=3,'Distinct personal endings');
log.endSave=T.Save.load('auto')?.storyState?.flags?.ending_reached;
log.clearBeforeExit=T.Save.isCleared();log.epilogue=[];
fs.writeFileSync(path.join(out,(alt?'if':'history')+'-save.json'),JSON.stringify(s));
for(let i=0;i<100&&G.scene!=='title';i++){
 log.epilogue.push([G.scene,G.epilogueIdx,G.eggPhase]);
 if(G.scene==='modernEgg'&&G.eggPhase==='card')G.handleKey('right');
 G.handleKey('confirm');flush()
}
assert.equal(G.scene,'title');assert(T.Save.isCleared());
log.clearAfterExit=T.Save.isCleared();
const auto=T.Save.load('auto');assert(auto);G.loadState(auto);flush();log.reload=[G.scene,s.chapterIdx,auto.storyState.flags.ending_reached];
assert.equal(G.scene,'victory');
assert.equal(G.getHappyEndingSummary(G.state).isIf,alt);
return log;
}catch(e){console.log('ERROR',e.message,G.scene,W.mode,s.playerX,s.playerY,lv(),s.party.map(g=>g.id+' '+g.soldiers),B.phase,B.battleLog.slice(-2));throw e}
}
const out=path.join(__dirname,'../dist/round4/'+(process.argv[2]||'2026'));fs.mkdirSync(out,{recursive:true});
const stages={history:{},if:{}};
const original=Math.random;
try{for(let alt of [false,true]){
 const log=run(alt,Number(process.argv[2]||2026));console.log(alt,log.steps,log.reload,log.epilogue.length,log.clearBeforeExit,log.endSave);fs.writeFileSync(path.join(out,(alt?'if':'history')+'.json'),JSON.stringify(log,null,2))
}}finally{Math.random=original}
if(process.env.BUILD_STAGES==='1'){
 for(const route of Object.values(stages))assert.equal(Object.keys(route).length,order.length);
 const packed=require('node:zlib').gzipSync(JSON.stringify(stages),{level:9}).toString('base64');
 fs.writeFileSync(path.join(__dirname,'../src/data/debug_stages.js'),'// Generated by tests/round4_walk.js with BUILD_STAGES=1\nTSG.debugStages="'+packed+'";\n');
}
