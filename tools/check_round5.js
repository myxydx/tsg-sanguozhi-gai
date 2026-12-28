// Chrome smoke checks in an isolated context. No user save files are touched.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs');
process.chdir(path.join(__dirname,'..'));
fs.mkdirSync('dist',{recursive:true});
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await b.newPage({viewport:{width:960,height:850}});
await p.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
await p.waitForFunction(()=>window.TSG?.Camp&&TSG.Game.ctx);
const assert=require('assert/strict');p.setDefaultTimeout(3400);const errors=[];p.on('pageerror',e=>errors.push(e.message));
const click=name=>p.getByRole('button',{name,exact:true}).first().click();
const close=()=>p.click('#campClose');
p.setDefaultTimeout(3000);
// Fixture stops at village gate. Only player inputs until the reload assertion.
await p.evaluate(()=>{const T=TSG,G=T.Game;G.startNewGame();G.scene='town';T.TownWalkScene.enter(G.state,T.TOWNS.taoyuan,false)});
const key=k=>p.keyboard.press(k),step=async k=>{
 await p.keyboard.down(k);
 try{await p.waitForFunction(()=>TSG.TownWalkScene.moving)}finally{await p.keyboard.up(k)}
 await p.waitForFunction(()=>!TSG.TownWalkScene.moving);
};
await step('ArrowLeft');
for(let i=0;i<8;i++)await step('ArrowUp');
assert.equal(await p.evaluate(()=>TSG.TownScene.mode),'shop');
await key('Enter');
await p.locator('.pickGear').first().click();
await p.getByText(/^购买并装备给/).click();
for(let i=0;i<3&&await p.evaluate(()=>TSG.TownWalkScene.mode==='service');i++)await key('Escape');
for(let i=0;i<10;i++)await step('ArrowDown');
await p.waitForFunction(()=>TSG.Game.scene==='world'&&!TSG.Game.transition);
await p.reload();await p.waitForFunction(()=>window.TSG?.Game?.ctx&&TSG.Game.scene==='title');
await key('ArrowDown');await key('Enter');await p.waitForFunction(()=>TSG.Game.scene==='loadMenu');
await key('Enter');await p.waitForFunction(()=>TSG.Game.scene==='world'&&!TSG.Game.transition);
assert.deepEqual(await p.evaluate(()=>{const s=TSG.Game.state;return [s.gold,s.party[0].equip.weapon,s.journey.ledger[0].cost]}),[180,'duanjian',120]);
console.log('PASS village to shop to gate to autosave reload');
// Independent staged UI cases. Use an actual campaign report for the archive.
const campaign=JSON.parse(fs.readFileSync('dist/round4/2026/history-save.json','utf8'));
const journal=campaign.journey;
await p.evaluate(j=>{
 const T=TSG,s=T.Game.state;
 s.journey.reports=j.reports;
 s.journey.lastLog=j.reports[0].log.concat('[T20] 使用「招魂丹」，赵云 重返战场！');
 T.Camp.log();
},journal);
const compact=await p.locator('#campBody details p').allTextContents();
assert(compact.length<journal.reports[0].log.length);
assert.equal(compact.filter(t=>t.includes('，造成 ')).length,journal.reports[0].log.filter(t=>t.includes('，造成 ')).length);
console.log('Archive',journal.reports[0].log.length+1,compact.length);
for(const text of ['首领变阵','首次减员','复苏'])await p.locator('#campBody button').filter({hasText:text}).first().click();
await click('将录');
const entry=p.locator('#campBody details').filter({hasText:'刘备'}).first();
await entry.locator('summary').first().click();
await entry.locator('details summary').first().click();
await entry.getByRole('button',{name:/建业/}).first().click();
await click('返回将录');await close();
await p.setViewportSize({width:390,height:844});
await p.evaluate(()=>{
 const T=TSG,s=T.Game.state;
 T.Game.scene='town';T.TownWalkScene.enter(s,T.TOWNS.taoyuan,false);
 s.party.push(...['guanyu','zhangfei','zhaoyun','zhugeliang'].map(id=>T.createGeneral(id,12)));
 s.reserves.push(T.createGeneral('jiangwei',12));T.Camp.arrange();
});
for(const name of ['候补','阵法','队伍']){
 const btn=p.locator('.teamNav').getByRole('button',{name,exact:true});
 await btn.click();assert((await btn.boundingBox()).height>=44);
}
assert(await p.locator('#campBody details').first().evaluate(d=>d.open));
await close();
await p.setViewportSize({width:960,height:850});
await p.evaluate(state=>{
 const T=TSG,G=T.Game,W=T.WorldScene;
 G.state=state;
 G.scene='world';W.enter(G.state);W.pendingTown=T.TOWNS.jianye;
 G.state.journey.duels.jianye=G.state.journey.reports.find(x=>x.result==='lost');
 W.mode='siegeConfirm';
},campaign);
await p.waitForTimeout(220);await p.locator('#gameCanvas').screenshot({path:'dist/rematch5.png'});
await p.evaluate(()=>{const G=TSG.Game;G.checkAndPlayInterlude(0,()=>{});});
await p.waitForFunction(()=>TSG.Game.scene==='interlude'&&!TSG.Game.transition);
await p.locator('#gameCanvas').screenshot({path:'dist/dispatch5.png'});
await p.evaluate(()=>{const G=TSG.Game;G.scene='chapterCard';G.chapterCardInfo={chapter:TSG.CHAPTERS[1],vCard:TSG.CHAPTER_CARDS[1],elapsed:2.1}});
await p.locator('#gameCanvas').screenshot({path:'dist/bridge5.png'});
await p.evaluate(()=>{TSG.Game.scene='victory';TSG.Camp.ending()});
assert.match(await p.locator('#campBody').innerText(),/简雍回涿郡/);
await p.locator('#camp').screenshot({path:'dist/history5.png'});await close();
await p.evaluate(s=>{TSG.Game.state=s;TSG.Camp.ending()},JSON.parse(fs.readFileSync('dist/round4/2026/if-save.json','utf8')));
assert.match(await p.locator('#campBody').innerText(),/两车绢帛/);
await p.locator('#camp').screenshot({path:'dist/if5.png'});
assert.equal(await p.evaluate(()=>TSG.Game._lastRuntimeError),null);
assert.deepEqual(errors,[]);
console.log('PASS journal, archive, compact squad, rematch and bridge');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
