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
const html=read('generals_gallery.html');
const rows=JSON.parse(html.match(/^const DATA = (.*);/m)[1]);
const media=JSON.parse(html.match(/^const OTHER_ASSETS = (.*);/m)[1]);
const W=T.TownWalkScene;
T.Audio={playSFX:noop,playBGM:noop};
for(const guest of T.TownGuests.visitors){
  assert(!T.GENERALS[guest.id]&&!T.EXTRA_BATTLE_TEMPLATES[guest.id]);
  const entry=rows.find(x=>x.id===guest.id);
  assert.equal(entry.category,'npc');
  assert.equal(entry.battle,null);
  assert.equal(entry.portrait.path,T.Assets.MANIFEST.portraits[guest.id]);
  assert(read(entry.portrait.path).length);
  const s=T.Save.normalize({chapterIdx:guest.chapters[0],party:[T.createGeneral('liubei',6)],reserves:[],townOwners:{[guest.town]:'shu'}});
  T.Game.state=s;
  W.enter(s,T.TOWNS[guest.town],false);
  const people=W.npcs.filter(n=>n.rosterId===guest.id);
  assert.equal(people.length,1);
  W.mode='explore';
  W.interactWithNpc(people[0]);
  assert.equal(W.dialogQueue[0].portraitId,guest.id);
  assert.equal(W.dialogQueue.length,guest.lines.length);
  const poses=new Set();
  for(let frame=0;frame<6;frame++){
    const lines=[];
    T.TownGuests.draw({save:noop,restore:noop,scale:noop,translate:noop,fillRect(...a){lines.push(a)}},guest.id,frame);
    poses.add(JSON.stringify(lines));
  }
  assert.equal(poses.size,6,guest.id);
}
T.Audio=null;
for(const [key,bg] of [['dingjun','dingjunshan'],['jiange','jiange']]){
  const node=T.SUB_BOSSES.find(n=>n.key===key);
  const s=T.Game.state;
  T.Battle.start(s,[T.createGeneral('caocao',5)],T.Front.options(node,s),noop);
  assert.equal(T.Battle.landmarkBgKey,'battle_'+bg);
}
const town=T.TOWNS.baidi_v;
let landmark;
T.Game.startBattle=(_,opts)=>{landmark=opts.landmark};
T.WorldScene.state={playerX:town.x+1,playerY:town.y};
T.WorldScene.startNormalEncounter({foes:[]});
assert.equal(T.Assets.resolveBattleSceneRoute({landmark}).bgKey,'battle_baidi');
assert.equal(media.filter(x=>x.group==='cutscene').length,32);
for(const id of ['battle_baidi','battle_dingjunshan','battle_jiange','cutscene_uprising','cutscene_duel']){
  const m=media.find(x=>x.path==='assets/bg/'+id+'.jpg');
  const bytes=fs.readFileSync(path.join(__dirname,'..',m.path));
  const at=bytes.findIndex((b,i)=>b===255&&[192,194].includes(bytes[i+1]));
  assert.equal(bytes.readUInt16BE(at+5),id.startsWith('battle')?640:540);
  assert.equal(bytes.readUInt16BE(at+7),960);
  assert.equal(bytes.length,m.bytes);
}
const points=[];
const ctx={globalAlpha:1,save:noop,restore:noop,fillRect(...a){assert(a.every(Number.isFinite));points.push(a)}};
for(const fx of [...Object.values(T.SKILLS),...Object.values(T.WEAPON_TYPES)]){
  points.length=0;
  T.BattleVFX.draw(ctx,{type:fx.fx,x:120,y:80,progress:.5});
  assert(points.length,fx.name);
}
points.length=0;
T.BattleVFX.drawProjectile(ctx,{kind:'orb',sx:30,sy:60,tx:230,ty:60,progress:.5,arc:-10});
assert.equal(points[0][0],126);assert.equal(points[0][1],46);
console.log('PASS town guests, six gestures, landmarks, gallery and skill effects');
