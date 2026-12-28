// Run with Playwright and a local Chrome installation. All saves use an isolated context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.join(__dirname,'..'));
fs.mkdirSync('dist',{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width:960,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.accept());
 const click=name=>p.getByRole('button',{name,exact:true}).first().click();
 const close=()=>p.click('#campClose');
 await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.waitForFunction(()=>window.TSG?.Camp&&TSG.Game.ctx);
 p.setDefaultTimeout(2200);
await p.evaluate(()=>{let G=TSG.Game;G.startNewGame();G.scene='town';TSG.TownWalkScene.enter(G.state,TSG.TOWNS.taoyuan,false)});await p.waitForTimeout(400);
await p.locator('#gameCanvas').screenshot({path:'dist/peach.png'});console.log(await p.evaluate(()=>[TSG.Game._lastRuntimeError,TSG.TownWalkScene.mode]));
await p.click('#btnCamp');for(let k of ['回看','将录','军械','编队','军报','见闻']){await p.getByRole('button',{name:k,exact:true}).click();console.log(k,await p.locator('#campBody').innerText().then(t=>t.slice(0,60)))}
await p.click('#campClose');
 await p.keyboard.press('j');
 await click('将录');
 await p.getByLabel('查找已见人物').fill('玄德');
 assert.match(await p.locator('#campBody').innerText(),/刘备/);
 await click('编队');await click('记下当前阵容');await click('采用本队');
 await p.click('#btnCamp');await click('军械');
 await p.locator('#campBody summary').first().click();
 await p.locator('#campBody details button').first().click();
 await close();
 await p.evaluate(()=>{
   const T=TSG,s=T.Game.state,J=T.Journey;
   if(!s.gearBag[0].locked)throw Error('lock');
   J.tavern(s,T.TOWNS.taoyuan,'酒馆测试');
   if(!T.Save.save(1,s))throw Error('save');
   const restored=T.Save.load(1);
   if(!restored.gearBag[0].locked||!restored.journey.squads[0]||restored.journey.notes.length!==1)throw Error('load');
   delete restored.journey;
   if(!J.book(restored).lines)throw Error('legacy save');
   s.gold=300;s.items.chixindan=0;
   T.Camp.purchase({state:s,say(){}},T.ITEMS.chixindan);
 });
 await click('× 10');
 assert(await p.getByText('确认购买').isDisabled());
 await click('× 5');await click('确认购买');
 assert.deepEqual(await p.evaluate(()=>[TSG.Game.state.gold,TSG.Game.state.items.chixindan]),[0,5]);
 await p.evaluate(()=>TSG.Camp.purchase({state:TSG.Game.state,say(){}},TSG.ITEMS.duanjian));
 assert.match(await p.locator('.pickGear').first().innerText(),/刘备.*与现装相同/);await close();
 await p.evaluate(()=>TSG.Camp.purchase({state:TSG.Game.state,say(){}},TSG.ITEMS.qingtongjian));
 const delta=await p.locator('.pickGear').first().innerText();
 assert.match(delta,/速度.*→.*攻击.*→/);assert.match(delta,/防御 62 → 63/);assert.doesNotMatch(delta,/智力/);await close();
 await p.evaluate(()=>{TSG.Game.scene='world';TSG.Camp.tick()});
 await p.click('#btnCamp');await click('插旗');await click('标记脚下');
 assert(await p.evaluate(()=>!!TSG.Game.state.journey.pin));
 await click('撤旗');await close();
 await p.evaluate(()=>TSG.Camp.ending());await close();

 await p.evaluate(()=>{
   const T=TSG,W=T.TownWalkScene;
   T.Game.scene='town';W.enter(T.Game.state,T.TOWNS.taoyuan,false);
   W.playDialog([{speaker:'村民',text:'第一句'}]);T.Camp.tick();W.handleKey('confirm');T.Camp.tick();
   T.Save.markCleared();
   W.playDialog([{speaker:'村民',text:'第一句'},{speaker:'村民',text:'没读过的句子'}]);T.Camp.tick();
 });
 await p.click('#btnCamp');await click('回看');await click('开启已读快进');await close();
 await p.waitForFunction(()=>TSG.TownWalkScene.dialogQueue[0]?.text==='没读过的句子',null,{timeout:2000});
 await p.waitForTimeout(380);
 assert.equal(await p.evaluate(()=>TSG.TownWalkScene.dialogQueue.length),1);
 await p.evaluate(()=>{
   const T=TSG,W=T.TownWalkScene,s=T.Game.state;
   W.handleKey('confirm');
   W.interactWithNpc(W.npcs.find(n=>n.kind==='recruit_zhangfei'));
   for(let j=0;j<30&&W.mode==='dialog';j++){T.Camp.tick();W.handleKey('confirm')}
   if(!s.recruitedBrothers.zhangfei)throw Error('recruit');
   W.enter(s,T.TOWNS.zhuojun,false);
   W.interactWithNpc(W.npcs.find(n=>n.kind==='recruit_guanyu'));
   if(W.dialogQueue[0].speaker!=='张飞')throw Error('order');
   s.party.push(T.createGeneral('guanyu',2));s.recruitedBrothers.oathDone=true;
   W.enter(s,T.TOWNS.taoyuan,false);
   if(!s.journey.bowls||W.dialogQueue[0]?.speaker!=='张飞')throw Error('revisit');
   W.enter(s,T.TOWNS.taoyuan,false);
   if(W.mode==='dialog')throw Error('repeat visit');
 });
 const towns=await p.evaluate(()=>{
const T=TSG,G=T.Game,W=T.TownWalkScene;G.startNewGame();G.scene='town';const st=G.state;
const result={},err=new Set(),seen=new Set();let n=0;
for(let c=0;c<10;c++){st.chapterIdx=c;for(const town of Object.values(T.TOWNS)){
 W.enter(st,town,false);W.render(G.ctx);let q=[[W.px,W.py]],r=new Set([q[0].join()]),adj=(x,y)=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
 for(let [x,y] of q)for(let a of adj(x,y))if(!r.has(a.join())&&W.isWalkable(...a)){r.add(a.join());q.push(a)}
 for(let npc of W.npcs){n++;if(npc.rosterId)seen.add(npc.rosterId);if(!adj(npc.x,npc.y).some(a=>r.has(a.join())))err.add(town.name+npc.name);if(W.npcs.filter(m=>m.x===npc.x&&m.y===npc.y).length>1)err.add('dup'+town.id+npc.kind)}
 for(let door of Object.keys(W.layout.doors))if(!r.has(door))err.add(town.name+door);
 result[W.styleKey]=[W.npcs.length,q.length]
}}
st.chapterIdx=0;W.enter(st,T.TOWNS.taoyuan,false);
return [n,seen.size,result,[...err].slice(0,30),W.npcs.map(a=>[a.name,a.x,a.y]),Object.keys(T.TOWNS).length];
});
 assert.deepEqual(towns[3],[]);
 const caves=await p.evaluate(()=>{const G=TSG.Game,D=TSG.DungeonScene;G.startNewGame();G.scene='dungeon';return Object.values(TSG.DUNGEONS).map(m=>{D.enter(G.state,m);D.render(G.ctx);let q=[[D.px,D.py]],seen=new Set([q[0].join()]),miss=[];function walk(){for(let [x,y] of q)for(let a of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(!seen.has(a.join())&&D.isWalkable(D.getTile(...a))){seen.add(a.join());q.push(a)}}walk();let pre=q.length;D.switchOn=true;walk();(D.runMap||m.map).forEach((r,y)=>[...r].forEach((c,x)=>{if(D.isWalkable(c)&&!seen.has([x,y].join()))miss.push([x,y,c])}));return [m.id,pre,q.length,miss.length,miss.slice(0,2)]})});
 assert(caves.every(r=>r[3]===0));
 console.log('PASS dialogue, recruitment, towns and dungeons',towns[5],towns[0],caves.length);
  await p.reload();await p.waitForFunction(()=>window.TSG?.Camp&&TSG.Game.ctx);
p.setDefaultTimeout(2000);
await p.evaluate(()=>{
 const T=TSG,G=T.Game;G.startNewGame();G.scene='battle';let s=G.state;
 s.party.push(T.createGeneral('guanyu',3),T.createGeneral('zhangfei',3));
 T.Battle.start(s,[T.createGeneral('huangjin',1)],{},()=>{});
 const a=T.Battle;a.phase='command';a.autoRound=false;a.msgQueue=[];
 for(let i=0;i<2;i++)a.pushManualOrder({side:'ally',unit:s.party[i],kind:i===1?'defend':'attack',targetIdx:i===1?-1:0});a.handleKey('review');
});await p.waitForTimeout(260);console.log(await p.evaluate(()=>[camp.open,campBody.innerText,TSG.Game._lastRuntimeError]));
await p.screenshot({path:'dist/plan.png'});await p.locator('.order').nth(1).click();await p.waitForTimeout(140);console.log(await p.evaluate(()=>{let a=TSG.Battle;let r=[a.phase,a.currentOrderUnit().id,a.manualOrders.map(o=>o?.kind)];a.pushManualOrder({side:'ally',unit:a.currentOrderUnit(),kind:'attack',targetIdx:0});return [r,campBody.innerText]}));

 assert.equal(await p.evaluate(()=>TSG.Battle.currentOrderUnit().id),'zhangfei');
 await p.evaluate(()=>{const a=TSG.Battle;a.pushManualOrder({side:'ally',unit:a.currentOrderUnit(),kind:'attack',targetIdx:0})});
 assert.equal(await p.evaluate(()=>camp.open),false);
 assert.deepEqual(await p.evaluate(()=>TSG.Battle.lastRoundOrders.map(o=>o.kind)),['attack','attack','attack']);
 await p.evaluate(()=>{
   const B=TSG.Battle;
   B.phase='command';B.autoRound=false;B.orderIdx=0;
   B.lastRoundOrders[1]={...B.lastRoundOrders[1],kind:'item',itemId:'chixindan',targetIdx:0};
   B.state.items.chixindan=0;
   if(!TSG.Camp.repeat())throw Error('repeat');
 });
 assert.equal(await p.locator('.invalid').count(),1);
 assert(await p.getByText('确认出击').isDisabled());
 await p.locator('.invalid').click();
 assert.deepEqual(await p.evaluate(()=>{const B=TSG.Battle;B.undoManualOrder();return B.manualOrders.map(o=>o?.unit.id||null)}),[null,null,'zhangfei']);
 await p.setViewportSize({width:390,height:844});
 await p.click('#btnCamp');await click('回看');
 assert(await p.evaluate(()=>camp.getBoundingClientRect().right<=innerWidth&&camp.scrollWidth<=camp.clientWidth+1));
 await close();
 assert.equal(await p.evaluate(()=>TSG.Game._lastRuntimeError||null),null);
 assert.deepEqual(errors,[]);
 console.log('PASS journal, saves, party preset, market, pin, orders, repeat, mobile');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
