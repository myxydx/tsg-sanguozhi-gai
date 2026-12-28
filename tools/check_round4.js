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
await p.evaluate(()=>{const T=TSG,G=T.Game;G.startNewGame();G.scene='town';T.TownWalkScene.enter(G.state,T.TOWNS.taoyuan,false);const s=G.state;s.party.push(T.createGeneral('zhangfei',1),T.createGeneral('guanyu',1));s.recruitedBrothers={zhangfei:true,guanyu:true};G.playPeachGardenOathCutscene();T.Assets.resolveSpeaker('桃园老妇');T.Assets.getPixelizedPortrait('zhangjiao')});
await p.waitForTimeout(420);console.log(await p.evaluate(()=>[TSG.CutscenePlayer.currentScene?.id,TSG.Game._lastRuntimeError,TSG.Assets.localFaces?.naturalWidth]));await p.locator('#gameCanvas').screenshot({path:'dist/oath4.png'});
await p.evaluate(()=>{let T=TSG,G=T.Game;for(let i=0;i<12&&T.CutscenePlayer.isActive();i++)T.CutscenePlayer.advance();T.TownWalkScene.playDialog([{speaker:'幽州流民',text:'将军，孩子们已经两天没吃上热饭了。'}])});await p.waitForTimeout(200);await p.locator('#gameCanvas').screenshot({path:'dist/woman4.png'});console.log(await p.evaluate(()=>[TSG.Game._lastRuntimeError,TSG.Game.state.recruitedBrothers]));
await p.evaluate(()=>{
 const T=TSG,G=T.Game,s=G.state,W=T.WorldScene,C=T.Camp,J=T.Journey,B=T.Battle;
 G.scene='world';W.enter(s);
 if(T.Assets.resolveSpeaker('幽州流民').id!=='elder_woman')throw Error('woman');
 if(T.Assets.resolveSpeaker('广宗来的农妇').id!=='farmer_woman')throw Error('woman2');
 if(T.sanitizeDialogLines([{speaker:'关羽',text:'三弟'}],{party:[s.party[0]]}).length)throw Error('early brother');
 s.fastTravelUnlocked=true;
 if(W.getOwnedTownList().some(t=>t.id==='yecheng_v')||G.fastTravelToTown('yecheng_v'))throw Error('future');
 s.visitedTowns={baidi_v:true};if(T.isFastTravelUnlocked(s,'baidi_v'))throw Error('later chapter');
 if(T.checkAchievements(s).some(a=>a.id.startsWith('town_')))throw Error('initial count');
 const ch=T.Chronicle.ensure(s),gold=s.gold,rep=s.reputation;
 for(const mode of ['honest','spin']){ch.entries.push({});ch.pendingIdx=ch.entries.length-1;T.Chronicle.applyVerdict(s,mode)}
 if(s.gold!==gold||s.reputation!==rep||ch.nextMoraleBonus)throw Error('verdict');
 s.travelSteps=60;W.update(.04,{});if(T.Save.load('auto')?.travelSteps!==60)throw Error('autosave');
 W.mode='menu';W.menuIdx=0;W.handleKey('confirm');
});
await click('领军');await click('任军师');
console.log(await p.evaluate(()=>[TSG.Game.state.party.map(u=>u.id),TSG.Game.state.strategistId,TSG.Game._lastRuntimeError]));
assert.equal(await p.evaluate(()=>TSG.Game.state.party[0].id),'zhangfei');
await close();
await p.evaluate(()=>{
 const T=TSG,s=T.Game.state;
 T.Camp.purchase({state:s,say(){}},T.ITEMS.duanjian);
});
await p.locator('.pickGear').first().click();
await p.getByText(/^购买并装备给/).click();
assert.equal(await p.evaluate(()=>TSG.Game.state.gold),180);
await p.evaluate(()=>{
 const T=TSG,s=T.Game.state;
 s.party.push(T.createGeneral('zhaoyun',12),T.createGeneral('zhugeliang',12));s.teamLv=12;
 s.strategistId='zhugeliang';T.Camp.arrange();
});
await p.screenshot({path:'dist/teams4.png'});await click('鹤翼阵 · 2 SP');await p.screenshot({path:'dist/teams4.png'});await close();
await p.evaluate(()=>{
 const T=TSG,G=T.Game,s=G.state,B=T.Battle;
 if(s.formation!=='heyi')throw Error('heyi');
 G.scene='battle';
 B.start(s,[T.createGeneral('zhangjiao',6),...Array.from({length:3},()=>T.createGeneral('huangjin',4))],{townId:'guangzong',isSiege:true},()=>{});
 if(B.enemyFormation!=='balanced')throw Error('4-enemy gate');
 B.phase='subSkill';B.subIdx=0;B.handleKey('right');if(B.subIdx!==1)throw Error('right');B.handleKey('down');if(B.subIdx!==3)throw Error('down');
 B.phase='targetEnemy';B.targetIdx=0;B.handleKey('right');if(B.targetIdx!==1)throw Error('target');
 B.phase='subForm';B.subIdx=B.getAvailableFormations().findIndex(f=>f.id==='yulin');let sp=s.sp;
 B.handleKey('confirm');if(s.formation!=='yulin'||sp-s.sp!==3)throw Error('yulin');
 B.phase='openDialogue';B.openDialogueQueue=[{speaker:'张角',text:'苍天已死，可世道何曾换过一张脸？'}];B.openDialogueIdx=0;
});
await p.waitForTimeout(280);await p.locator('#gameCanvas').screenshot({path:'dist/zhang4.png'});
assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>TSG.Game._lastRuntimeError),null);
console.log('PASS browser regressions');

}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
