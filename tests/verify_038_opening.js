const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;

const town=T.TownWalkScene, shop=T.TownScene, world=T.WorldScene;
const s=T.Save.normalize({chapterIdx:0,party:[T.createGeneral('liubei',1)],reserves:[],townOwners:{taoyuan:'shu',zhuojun:'shu'},gold:300});
T.Audio={playSFX(){},playBGM(){}};
T.Game.state=s;
T.Save.save=()=>true;
s.recruitedBrothers={};
for(const [id,place] of [['zhangfei','taoyuan'],['guanyu','zhuojun']]){
  town.state=s;town.town=T.TOWNS[place];town.npcs=[];
  const name=T.GENERALS[id].name;
  town.interactWithNpc({kind:'recruit_'+id,name,generalId:id});
  assert(town.dialogQueue.some(l=>l.speaker===name&&l.text.length>5),name);
  s.party.push(T.createGeneral(id,1));s.recruitedBrothers[id]=true;
}
s.recruitedBrothers.oathDone=true;
s.party.forEach(u=>T.recalcGeneral(u,s));
s.party[0].soldiers-=50;
const before=s.party.map(u=>u.maxSoldiers);
for(let i=0;i<2;i++){
  town.interactWithNpc({kind:'info',name:'村中老者'});
  for(let j=0;j<12&&town.mode==='dialog';j++)town.handleKey('confirm');
  assert.equal(s.gold,450);assert.equal(s.party[0].soldiers,before[0]-40);
  assert.deepEqual(s.party.map(u=>u.maxSoldiers),before.map(h=>h+10));
}
const grain='taoyuan_elder_grain';
assert(T.PrologueCh0.completeVillageQuest(s,grain).ok);
assert.equal(s.party[0].villageGuard,30);
assert.equal(s.party[0].soldiers,before[0]-20);
assert(!T.PrologueCh0.completeVillageQuest(s,grain).ok);
assert(T.Save.normalize(JSON.parse(JSON.stringify(s))).journey.villageAid);
shop.state=s;shop.town=T.TOWNS.zhuojun;
const balance=s.gold;shop.recruitHiddenGeneralNow();
assert(!s.party.some(u=>u.id==='zhaoyun'));assert.equal(s.gold,balance);
shop.mode='shop';shop.shopConfirmIdx=-1;s.gold=5000;s.gearBag=[];
const goods=T.SHOPS[shop.town.tier]||T.SHOPS[1];
shop.subIdx=goods.findIndex(id=>T.ITEMS[id].type==='weapon');
const buying=goods[shop.subIdx];assert(buying);
const camp=T.Camp;T.Camp={...camp};
T.Camp.purchase=()=>assert.fail('快捷购买误开试穿');
shop.handleKey('confirm');assert.equal(s.gold,5000);
shop.handleKey('confirm');assert.equal(s.gold,5000-T.ITEMS[buying].price);
assert.equal(s.gearBag[0].id,buying);assert.equal(s.gearBag.length,1);
T.Camp=camp;
for(const scene of [world,shop]){
  scene.state=s;scene.mode='equip';scene.equipUI={focus:'gen',genIdx:0,slotIdx:0,bagIdx:0};
  const u=s.party[0],old=u.weapon,id=old==='duanjian'?'qingtongjian':'duanjian';
  s.gearBag=[{id,plus:2,locked:true}];
  for(let j=0;j<3;j++)scene.handleKey('confirm');
  assert.equal(u.weapon,id);assert.equal(u.weaponPlus,2);
  assert.equal(s.gearBag.length,1);assert.equal(s.gearBag[0].id,old);
  assert(u.gearLocks.weapon);
}
s.party.push(T.createGeneral('jianyon',2),T.createGeneral('sunqian',2));
for(const id of ['fangyuan','chongheng','jixing','yizi']){
  const f=T.FORMATIONS[id];s.teamLv=f.unlockLv-1;
  assert(!T.canUseFormation(s,id).ok);
  s.teamLv++;assert(T.canUseFormation(s,id).ok);assert(T.formationCost(f)>0);
}
B.state=s;B.active=true;B.phase='subForm';B.subIdx=0;B.handleKey('right');assert.equal(B.subIdx,1);
B.active=false;
world.playDialog([{speaker:'刘备',text:'广宗已定，先安抚百姓。'}],null,'guangzong');
world.update(.1,{});assert(world.letters>0&&world.letters<3);
world.handleKey('confirm');assert.equal(world.mode,'dialog');
world.handleKey('confirm');assert.equal(world.mode,'explore');
T.Chronicle.recordSiege(s,{townId:'guangzong',won:true,turns:6});
assert.equal(s.chronicle.pendingIdx,-1);
assert(s.chronicle.entries.at(-1).title.includes('广宗'));
assert(s.dispatches.includes('guangzong'));
for(const id of T.SpriteAnim6F.ENEMY_IDS){
  const sheet=fs.readFileSync('assets/battle/'+id+'_6f.png');
  assert.equal(sheet.readUInt32BE(16),288);assert.equal(sheet.readUInt32BE(20),48);
}
console.log('PASS introductions, aid, gear, formations, illustrated dialogue, chronicle and enemy sheets');
