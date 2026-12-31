'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noop=()=>{};
const env=vm.createContext({console,URLSearchParams,location:{protocol:'file:',search:''},navigator:{},
  addEventListener:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop});
env.window=env;
for(const [,file] of read('index.html').matchAll(/src="(src\/[^"]+\.js)(?:\?[^"]*)?"/g))
  vm.runInContext(read(file),env,{filename:file});
const T=env.TSG;
let painted,depth=0;
const ctx=new Proxy({save(){depth++},restore(){depth--},globalAlpha:1,
  drawImage(sheet,sx){painted=[sheet.key,sx]}
},{get:(obj,k)=>obj[k]??noop});
T.Assets.get=(_,key)=>key.endsWith('_6f')?{key,width:288,height:48}:null;
const poses=['idle','attack','hurt','cast','ko','victory'];
let frames=0;
for(const id of T.SpriteAnim6F.ALL_IDS){
  for(const [idx,pose] of poses.entries())for(const side of ['ally','enemy']){
    painted=null;
    const unit={id,soldiers:1,weaponType:'sword'};
    T.ActorAnim.drawBattleActor(ctx,100,100,unit,side,{pose,timeMs:0});
    const key=T.SpriteAnim6F.has6F('war_'+id)?'war_'+id:id;
    assert.deepEqual(painted,[key+'_6f',48*idx],id+' '+pose+' '+side);
    assert.equal(depth,0);
    frames++;
  }
}
for(const id of ['lvbu','machao','caohong','wuyi','zhaoyun']){
  const unit={id,troopType:'cav',soldiers:25};
  T.ActorAnim.drawBattleActor(ctx,100,100,unit,'enemy',{pose:'attack'});
  assert(!/cavalry|war_cav|xiliang/.test(painted[0]));
  assert.equal(unit.troopType,'cav');
}
assert.equal(T.Assets.getDrawStats().battle6fDraws,frames+5);
T.Assets.resetDrawStats();
assert.equal(T.Assets.getDrawStats().battle6fDraws,0);
T.Assets.get=(_,key)=>key==='liubei_2f'?{key,width:96,height:48}:null;
T.ActorAnim.drawBattleActor(ctx,100,100,{id:'liubei',soldiers:0},'ally',{});
assert.equal(painted[0],'liubei_2f');
assert.equal(depth,0);
console.log('PASS',frames,'pose and facing combinations');
