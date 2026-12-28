'use strict';
const assert=require('assert'),fs=require('fs'),vm=require('vm'),cp=require('child_process');
const {runCampaign}=require('./e2e_playthrough_bot');
const read=f=>fs.readFileSync(f,'utf8');
for(const checkpoint of ['wuzhang','changan','jianye']){
  let tested=false;
  runCampaign(checkpoint==='changan'?{}:null,({TSG:T,Game:G,state,tid,drain})=>{
    if(tid!==checkpoint)return;
    tested=true;
    assert(T.Save.save(2,state));
    const s=G.state=T.Save.load(2);
    const before=JSON.stringify(s.townOwners),chapter=s.chapterIdx;
    G.scene='world';
    T.WorldScene.enter(s);
    assert.equal(G.optionalFront().includes('changan'),tid==='wuzhang');
    if(tid==='jianye'){
      assert(!G.finishCampaign());
      assert.deepEqual([...G.optionalFront()],[]);
    }else{
      assert(G.finishCampaign());
      drain();
      assert.equal(G.scene,'victory');
      assert.equal(!!s.storyState.flags.ev_12_done,tid==='changan');
      assert.equal(!!s.storyState.flags.ev_11_done,tid!=='changan');
      G.scene='world';
      assert(!G.finishCampaign());
    }
    const gold=s.gold;
    if(tid!=='wuzhang')G.onBattleFinish({isSiege:true,townId:'changan',won:true});
    assert.equal(s.gold,gold);
    assert.equal(s.chapterIdx,chapter);
    assert.equal(JSON.stringify(s.townOwners),before);
    return true;
  });
  assert(tested);
}
const T={},cloud=new Map([['tsg_fc_save_1','new']]),legacy={tsg_fc_save_1:'old',tsg_fc_save_2:'second',unrelated:'other'};
const window={TSG:T,localStorage:{getItem:k=>legacy[k]??null},TSG_DESKTOP_STORE:{
  getItem:k=>cloud.get(k)??null,setItem:(k,v)=>cloud.set(k,v),removeItem:k=>cloud.delete(k)
}};
for(const f of ['src/config.js','src/engine/storage_adapter.js','desktop/electron/steam_cloud_adapter.js','src/engine/steam_bridge.js','src/engine/gamepad.js'])
  vm.runInNewContext(read(f),{TSG:T,window});
assert.equal(T.StorageAdapter.getItem('tsg_fc_save_1'),'new');
assert.equal(T.StorageAdapter.getItem('tsg_fc_save_2'),'second');
assert(!cloud.has('unrelated'));
T.StorageAdapter.setItem('tsg_fc_save_3','third');
assert.equal(cloud.get('tsg_fc_save_3'),'third');
T.StorageAdapter.removeItem('tsg_fc_save_3');
assert(!cloud.has('tsg_fc_save_3'));
assert.ok(T.ACHIEVEMENTS.length>=30);
assert.equal(new Set(T.ACHIEVEMENTS.slice(0,20).map(a=>T.SteamBridge.ACHIEVEMENT_MAP[a.id])).size,20);
assert(T.ACHIEVEMENTS.slice(0,20).every(a=>/^ACH_\d\d$/.test(T.SteamBridge.ACHIEVEMENT_MAP[a.id])));
assert.equal(T.Gamepad.getContextAction(0,'battle'),'confirm');
assert.equal(T.Gamepad.getContextAction(1,'battle'),'cancel');
cp.execFileSync(process.execPath,['tools/build_desktop.js','--target=all']);
for(const target of ['electron','nwjs']){
  const root='dist/desktop/'+target+'/app/';
  const html=read(root+'index.html');
  for(const [,path] of html.matchAll(/<script src="([^"]+)"/g))assert(fs.existsSync(root+path),path);
  assert.equal(html.includes('steam_cloud_adapter.js'),target==='electron');
}
for(const seed of [42,101,2026]){
  const path='dist/task20-'+seed+'.csv';
  cp.execFileSync(process.execPath,['tests/sim_balance.js','--chapter=6','--diff=epic','--runs=100','--seed='+seed,'--out='+path]);
  const row=read(path).split('\n').find(x=>x.includes(',hanzhong,')).split(',');
  assert.equal(row.at(-1).trim(),'PASS');
  console.log(seed,row[7]);
}
console.log('PASS saves, endings, Steam bridge, desktop and Hanzhong');
