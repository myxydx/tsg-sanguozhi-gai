// Browser fixtures isolate late-town access, saved recruits and actual combat rendering.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1024,height:850}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  await p.waitForFunction(()=>window.TSG?.Game?.ctx&&TSG.Camp);
  fs.mkdirSync('dist',{recursive:true});
  const shot=async(name,sel='#gameCanvas')=>{await p.waitForTimeout(250);await p.locator(sel).screenshot({path:'dist/'+name+'6.png'})};
  console.log(await p.evaluate(()=>{
    const T=TSG,G=T.Game;G.startNewGame();G.scene='town';
    const s=G.state,w=T.TownWalkScene;
    w.enter(s,T.TOWNS.taoyuan,false);
    const party=['guanyu','zhangfei','zhaoyun','machao','huangzhong'].map(id=>T.createGeneral(id,18));
    for(let i=1;i<=5;i++)if(T.getActiveSynergies(party.slice(0,i)).some(y=>y.id==='wuhu')!==(i===5))throw Error('bond '+i);
    const bros=['liubei','guanyu','zhangfei'].map(id=>T.createGeneral(id,4));
    if(T.getActiveSynergies(bros.slice(0,2)).some(x=>x.id==='taoyuan')||!T.getActiveSynergies(bros).some(x=>x.id==='taoyuan'))throw Error('oath');
    for(const z of Object.values(T.ENCOUNTER_ZONES))for(const group of z.pools){
      if(new Set(group.map(id=>T.GENERALS[id].faction)).size!==1)throw Error('mixed '+group);
    }
    for(const t of Object.values(T.TOWNS)){
      const generics=t.garrison?.map(x=>x.id).filter(id=>T.GENERALS[id].localTroop||['xiliang','jingbing','hubao','jinbing','shuijun'].includes(id))||[];
      if(new Set(generics.map(id=>T.GENERALS[id].faction)).size>1)throw Error('mixed '+t.id);
    }
    const x=T.TOWNS.longzhong_v,a=T.TOWNS.xiangyang_v,h=T.TOWNS.hulao;
    if(!(x.x<a.x&&x.y>a.y&&x.y>h.y+40))throw Error('map');
    for(let i=0;i<50;i++)if(T.rollWildEncounter(263,139,3).some(g=>g.faction==='jin'))throw Error('early Jin');
    w.openService('shop');
    return [T.SHOPS[2].map(k=>T.ITEMS[k].name),s.gold];
  }));
  await shot('shop');
  await p.keyboard.press('Enter');
  assert.match(await p.locator('.pickGear').first().innerText(),/与现装相同/);
  await p.locator('.pickGear').first().click();
  await shot('gear','#camp');
  await p.click('#campClose');
  assert.equal(await p.evaluate(()=>TSG.Game.state.gold),300);
  for(const [town,id,chapter] of [['xiangyang_v','yangyi',5],['chengdu','jiangwan',6],['hanzhong','wangping',7]]){
    console.log(await p.evaluate(({town,chapter})=>{
      const T=TSG,s=T.Game.state,w=T.TownWalkScene;
      s.chapterIdx=chapter-1;s.townOwners[town]=s.factionId;w.enter(s,T.TOWNS[town],false);
      const pos=Object.keys(w.layout.doors).find(k=>w.layout.doors[k].mode==='visit');
      const [x,y]=pos.split(',').map(Number);
      if(!w.isWalkable(x,y)||!w.isWalkable(x,y+1))throw Error(town+' door');
      w.openService('visit');if(w.mode!=='dialog')throw Error('gate');w.handleKey('confirm');
      s.chapterIdx=chapter;w.enter(s,T.TOWNS[town],false);
      w.px=w.fromX=w.toX=x;w.py=w.fromY=w.toY=y+1;w.dir='up';
      return [town,pos,w.lodging];
    },{town,chapter}));
    if(id==='jiangwan')await shot('entry');
    await p.keyboard.press('Enter');
    await p.locator('#camp[open]').waitFor();
    if(id==='jiangwan')await shot('visit','#camp');
    await p.getByText('邀入队伍',{exact:true}).click();
    assert(await p.evaluate(id=>{
      const T=TSG,w=T.TownWalkScene;
      w.openService('visit');
      return w.mode==='dialog'&&w.dialogQueue[0].text.includes('随军同行')&&T.Save.load('auto').party.filter(g=>g.id===id).length===1;
    },id));
  }
  await p.evaluate(()=>{
    const T=TSG,G=T.Game,s=G.state,B=T.Battle;
    s.party=['zhaoyun','zhangfei','zhugeliang','huangzhong','machao'].map(id=>T.createGeneral(id,24));
    s.teamLv=24;s.strategistId='zhugeliang';s.formation='bagua';G.scene='battle';
    B.start(s,['caimao','hubao','weibu','weinu','weishui'].map(id=>T.createGeneral(id,22)),{isSiege:true,townId:'jiangxia'},()=>{});
    B.phase='command';B.openDialogueQueue=[];
  });
  await p.waitForTimeout(3000);await shot('horse');
  await p.evaluate(()=>{
    const T=TSG,G=T.Game,s=G.state,w=T.TownWalkScene;
    T.Battle.active=false;G.scene='town';s.chapterIdx=7;
    w.enter(s,T.TOWNS.hanzhong,false);
    w.openService('visit');
  });
  await p.getByText('邀入候补',{exact:true}).click();
  assert(await p.evaluate(()=>{const s=TSG.Save.load('auto');return s.party.length===5&&s.reserves.some(u=>u.id==='wangping')}));
  await p.evaluate(()=>{
    const T=TSG,w=T.TownWalkScene;
    w.openService('visit');
    if(!w.dialogQueue[0].text.includes('营中候命'))throw Error('reserve');
    const old=T.isSpeakerDeceased;
    try{
      T.isSpeakerDeceased=()=>true;w.openService('visit');
      if(!w.dialogQueue[0].text.includes('已故'))throw Error('deceased');
    }finally{T.isSpeakerDeceased=old}
  });
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>{const T=TSG;T.Camp.purchase({state:T.Game.state},T.ITEMS.luorigong)});
  assert(await p.locator('#campBody canvas').isVisible());
  assert.equal(await p.locator('#campBody canvas').evaluate(n=>n.width),340);
  await shot('mobile','#campBody canvas');
  await p.click('#campClose');
  await p.evaluate(()=>{const T=TSG;T.Camp.purchase({state:T.Game.state},T.ITEMS.chitu)});
  assert.match(await p.locator('.pickGear').first().innerText(),/速度/);
  assert(await p.locator('#campBody').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await p.click('#campClose');
  assert.deepEqual(await p.evaluate(()=>{
    const G=TSG.Game,s=G.state;
    s.gold=10000;s.lastFailedSiege=null;
    return ['xuchang','xuchang','jianye'].map(townId=>{
      G.onBattleFinish({won:false,isSiege:true,townId});
      return s.gold;
    });
  }),[7500,6750,5062]);
  assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>TSG.Game._lastRuntimeError),null);
  console.log('PASS formations, troops, rooms, shops, campaign gates');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
