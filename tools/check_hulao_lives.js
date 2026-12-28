'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1024,height:850}});
  p.setDefaultTimeout(6000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url+'?stage=hulao');
  await p.waitForFunction(()=>TSG.WorldScene.mode==='siegeConfirm');
  const checks=await p.evaluate(()=>{
    const T=TSG,G=T.Game,s=G.state,W=T.WorldScene,t=T.TOWNS.hulao;
    const roster=T.RosterCatalog.getAll(),ui=T.ChronicleUI;
    const lives=roster.filter(u=>u.bioLong),reviewed=lives.filter(u=>u.historianNote);
    for(const u of lives){
      const pages=ui.lifePages(u);
      if(pages.filter(page=>!page.note).flatMap(page=>page.lines).join('')!==u.bioLong)throw Error('lost text '+u.id);
      for(const page of pages){
        if(page.lines.length>7||page.note&&page.lines.length*21+page.note.length*19>141)throw Error('overflow '+u.id);
      }
      if(u.histQuote&&T.RosterCatalog.getHistQuotes(u.id)?.histQuote!==u.histQuote)throw Error('reference '+u.id);
    }
    const mock={rosterSeen:{},rosterStatus:{},party:[],reserves:[]};
    if(ui.getFilteredRosterEntries(mock).length)throw Error('unseen');
    for(const u of lives)T.Roster.markSeen(mock,u.id);
    if(ui.getFilteredRosterEntries(mock).length!==lives.length)throw Error('unlock');
    if(T.RosterCatalog.getById('zhangyi_bo').name!=='张翼'||T.RosterCatalog.getById('zhangyi_ni').name!=='张嶷')throw Error('names');
    W.handleKey('cancel');
    W.stepsSinceBattle=0;
    const move=dx=>{if(!W.tryMove(dx,0,dx<0?'left':'right'))throw Error('blocked');W.update(.25,{})};
    s.playerX=t.x+1;s.playerY=t.y;W.enter(s);move(-1);
    if(W.mode!=='siegeConfirm')throw Error('enemy bypass');
    s.townOwners.hulao=s.factionId;
    s.playerX=131;W.enter(s);
    for(const x of [132,133,132,131,132]){
      move(x-s.playerX);
      if(G.transition||s.playerX!==x||G.scene!=='world'||W.mode!=='explore')throw Error('crossing '+x);
    }
    return [roster.length,lives.length,reviewed.length];
  });
  assert.deepEqual(checks,[261,189,118]);
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>TSG.Game.scene==='town'&&!TSG.Game.transition);
  await p.evaluate(()=>TSG.Game.exitTown());
  await p.waitForFunction(()=>TSG.Game.scene==='world'&&!TSG.Game.transition);
  assert.deepEqual(await p.evaluate(()=>{const T=TSG,s=T.Save.load('auto');return [s.playerX,s.playerY,T.WorldScene.fromX,T.WorldScene.toX]}),[132,138,132,132]);
  await p.evaluate(()=>{const T=TSG,W=T.WorldScene;W.tryMove(1,0,'right');W.update(.25,{})});
  assert.equal(await p.evaluate(()=>TSG.Game.state.playerX),133);
  await p.waitForFunction(()=>!document.querySelector('#statusToast').classList.contains('show'));
  await p.evaluate(()=>{
    const T=TSG,G=T.Game,U=T.ChronicleUI;
    U.reset();U.tab='roster';G.chronicleOpen=true;
    U.rosterIdx=U.getFilteredRosterEntries(G.state).findIndex(u=>u.id==='liubei');
  });
  for(let i=0;i<3;i++){
    await p.waitForTimeout(160);
    await p.locator('#gameCanvas').screenshot({path:'dist/chron'+i+'.png'});
    await p.keyboard.press('Enter');
  }
  await p.keyboard.press('Escape');
  await p.setViewportSize({width:390,height:844});
  await p.click('#btnCamp');await p.getByRole('button',{name:'将录',exact:true}).click();
  await p.locator('#campBody input').fill('刘备');
  await p.locator('#campBody summary').first().click();
  await p.locator('#campBody .historianNote').first().waitFor();
  assert.match(await p.locator('#campBody').innerText(),/三顾茅庐/);
  assert(await p.locator('#campBody').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.deepEqual(errors,[]);
  console.log('PASS enemy siege, both directions, re-enter, exit, autosave, unlocked biographies, pagination, mobile',checks);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
