'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(require('path').resolve('index.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1024,height:850}});
 const errors=[];
 const watch=page=>{
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('dialog',async d=>{if(d.type()==='alert')errors.push(d.message());await d.accept()});
 };
 watch(p);
 await p.goto(url);
 await p.keyboard.press('F9');
 assert.equal(await p.locator('#testStage option').count(),18);
 await p.selectOption('#testRoute','if');await p.selectOption('#testStage','jianye');
 await p.locator('#tsgDebugConsole').screenshot({path:'dist/console8.png'});
 const stored=()=>p.evaluate(()=>JSON.stringify({...localStorage}));
 const before=await stored();
 const [q]=await Promise.all([p.waitForEvent('popup'),p.click('#startStage')]);
 watch(q);
 const ready=()=>q.waitForFunction(()=>window.TSG?.WorldScene?.mode==='siegeConfirm');
 await ready();
 assert.deepEqual(await q.evaluate(()=>[TSG.WorldScene.pendingTown.id,TSG.StageTest.route]),['jianye','if']);
 await q.waitForTimeout(700);await q.locator('#gameCanvas').screenshot({path:'dist/siege8.png'});
 await q.keyboard.press('Enter');
 await q.waitForFunction(()=>TSG.Game.scene==='battle');
 await q.keyboard.press('F9');await q.getByText('一键秒杀敌方',{exact:true}).click();
 assert(await q.evaluate(()=>TSG.Battle.enemies.every(e=>!e.soldiers)));
 await q.keyboard.press('Escape');
 await q.reload();await ready();
 const ids=await p.evaluate(()=>TSG.StageTest.ids);
 let count=0;
 for(const route of ['history','if'])for(const id of ids){
   await q.goto(url+'?stage='+id+'&route='+route);
   await ready();
   const result=await q.evaluate(id=>{
     const T=TSG,G=T.Game,W=T.WorldScene,s=G.state,t=T.TOWNS[id];
     if(T.StorageAdapter.getBackendName()!=='stage-test'||W.pendingTown!==t||s.playerX!==t.x||s.playerY!==t.y||!s.party.length)return 'load';
     if(!T.Save.save(1,s)||!T.Save.save('auto',s)||!T.Save.load(1)||!T.Save.load('auto'))return 'storage';
     W.handleKey('cancel');
     if(W.mode!=='explore'||Math.abs(s.playerX-t.x)+Math.abs(s.playerY-t.y)!==1||!T.isWalkableTile(T.getTile(s.playerX,s.playerY)))return 'retreat';
     return G._lastRuntimeError||'ok';
   },id);
   assert.equal(result,'ok',route+' '+id+' '+result);count++;
 }
 await q.close();assert.equal(await stored(),before);
 await p.keyboard.press('Escape');
 console.log('PASS stage picker, battle, restart, isolation and retreat',count);
 await p.evaluate(()=>{
   const T=TSG,G=T.Game;G.startNewGame();G.scene='town';
   const s=G.state;T.TownWalkScene.enter(s,T.TOWNS.taoyuan,false);
   const u=s.party[0];s.gold=10000;u.equip.book='sunzi';u.gearLocks={book:true};
   T.syncLegacyEquipFields(u);s.sp=T.getMaxSP(u,s);
   T.Camp.purchase({state:s,say(){}},T.ITEMS.sanlue);
 });
 await p.locator('.pickGear').first().click();
 await p.getByText(/^购买并装备给/).click();
 assert(await p.evaluate(()=>{const T=TSG,s=T.Game.state;return s.sp===T.getMaxSP(s.party[0],s)&&s.gearBag.some(g=>g.id==='sunzi'&&g.locked)}));
 await p.evaluate(()=>{const T=TSG,s=T.Game.state;s.items.chixindan=12;T.Camp.purchase({state:s},T.ITEMS.chixindan)});
 assert(await p.getByText('补到 10 份').isDisabled());
 await p.click('#campClose');
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>TSG.Camp.purchase({state:TSG.Game.state},TSG.ITEMS.duanjian));
 const pick=p.locator('.pickGear').first();await pick.click();
 await p.setViewportSize({width:844,height:390});
 await p.waitForFunction(()=>campBody.querySelector('canvas').width>500);
 assert.equal(await pick.getAttribute('aria-pressed'),'true');
 await p.click('#campClose');
 await p.evaluate(()=>{const T=TSG,s=T.Game.state;s.party.push(T.createGeneral('guanyu',5));s.strategistId='guanyu';T.Camp.arrange()});
 await p.getByText('记下当前阵容').first().click();
 await p.evaluate(()=>{const s=TSG.Game.state;s.party[1].soldiers=0;s.strategistId='liubei';TSG.Camp.arrange()});
 assert.equal(await p.getByText('采用本队').count(),0);
 await p.evaluate(()=>{const G=TSG.Game,s=G.state;s.party[1].soldiers=50;s.reserves.push(s.party.pop());G.scene='world';TSG.WorldScene.mode='explore';TSG.Camp.arrange()});
 assert.equal(await p.getByText('采用本队').count(),0);
 await p.getByRole('button',{name:'军报',exact:true}).click();
 assert(await p.evaluate(()=>camp.contains(document.activeElement)));
 assert.deepEqual(errors,[]);
 console.log('PASS gear, cap, quantity, rotation, squads, focus');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
