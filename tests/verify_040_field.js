const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;

T.Audio={playSFX(){},playBGM(){}};
const s=T.Save.normalize({chapterIdx:0,party:[T.createGeneral('liubei',3)],reserves:[],townOwners:{taoyuan:'shu'},items:{chixindan:1},gold:300,sp:15});
T.Game.state=s;
const home=T.TOWNS.taoyuan, queue=[[home.x,home.y]], reached=new Set();
for(const [x,y] of queue){
  const k=x+','+y;
  if(reached.has(k)||!T.isWalkableTile(T.worldTile(x,y,s)))continue;
  reached.add(k);
  queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
}
for(const id of ['taoyuan','zhuojun','yuyang','qingfeng','guangzong','yecheng_v']){
  const {x,y}=T.TOWNS[id];
  assert.equal(reached.has(x+','+y),id!=='yecheng_v',id);
}
assert.equal(Object.values(T.DUNGEONS).filter(d=>reached.has(d.worldX+','+d.worldY)).length,2);
const {x,y}=T.TOWNS.yecheng_v;
assert(!T.isWalkableTile(T.worldTile(x,y,{chapterIdx:1})));
for(const state of [{chapterIdx:3},{chapterIdx:0,debugTravel:true}])assert.equal(T.worldTile(x,y,state),T.getTile(x,y));
D.enter(s,T.DUNGEONS.qingfeng_cave);
D.mode='explore';
const key=(...keys)=>keys.forEach(k=>D.handleKey(k));
key('cancel','down','down','confirm');
assert.equal(D.mode,'equip');
key('cancel');
assert.equal(D.mode,'menu');
const g=s.party[0];
g.soldiers-=20;
D.menuIdx=3;
key('confirm','confirm','confirm');
assert.equal(g.soldiers,g.maxSoldiers);
assert.equal(s.items.chixindan,0);
const sp=s.sp;
D.menuIdx=4;
key('confirm');
assert.equal(s.sp,sp);
g.soldiers-=20;
key('confirm');
assert.equal(s.sp,sp-4);
assert.equal(g.soldiers,g.maxSoldiers);
key('down','confirm');
assert.equal(D.mode,'exitConfirm');
for(const id of ['lvbu','machao','zhaoyun','caohong','wuyi'])assert.equal(T.isMountedTroop({id,troopType:'cav'}),false);
assert(T.isMountedTroop({id:'hubao'}));
for(const id of T.SpriteAnim6F.ENEMY_IDS){
  const png=fs.readFileSync(__dirname+'/../assets/battle/'+id+'_6f.png');
  assert.equal(png.readUInt32BE(16),288,id);
  assert.equal(png.readUInt32BE(20),48,id);
}
// A named cavalry general uses the same standing sheet and baseline on either side.
const get=T.Assets.get;
T.Assets.get=(_,id)=>({id,width:288,height:48});
for(const flip of [false,true]){
  let foot;
  const canvas={save(){},restore(){},scale(){},translate(x,y){this.y=y;},
    drawImage(img,sx,sy,w,h,x,y,sw,sh){
      assert.equal(img.id,'war_caohong_6f');
      foot=this.y+sh*45/48;
    }};
  const unit={id:'caohong',troopType:'cav'};
  T.Sprites.drawBattle(canvas,unit,0,0,0,2,flip,false,'idle');
  assert.equal(foot,48);
  assert.equal(unit.troopType,'cav');
}
T.Assets.get=get;
let count=0;
const ctx={save(){},restore(){},globalAlpha:1,fillRect(...args){assert(args.every(Number.isFinite));count++;}};
for(const type of ['buff','combo','armor','debuff','confuse','decoy']){
  count=0;T.BattleVFX.draw(ctx,{type,progress:.5,x:32,y:32});assert(count>0,type);
}
for(const kind of ['arrow','fire','spell','talisman']){
  count=0;T.BattleVFX.drawProjectile(ctx,{kind,sx:1,sy:10,tx:50,ty:20,progress:.5});assert(count>0,kind);
}
console.log('PASS opening region, cave menu, foot sprites and battle particles');
