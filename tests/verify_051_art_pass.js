'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const noop=()=>{};
const env=vm.createContext({console,URLSearchParams,location:{protocol:'file:',search:''},navigator:{},
  addEventListener:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop});
env.window=env;
for(const [,file] of read('index.html').matchAll(/src="(src\/[^"]+\.js)(?:\?[^"]*)?"/g))
  vm.runInContext(read(file),env,{filename:file});
const T=env.TSG,R=T.Renderer;
for(const u of T.RosterCatalog.getAll()){
  const key=T.Assets.resolveAssetId(u.id),file=T.Assets.MANIFEST.portraits[key];
  assert(file&&fs.existsSync(path.join(__dirname,'..',file)),u.id+' missing portrait');
}
for(const id of T.SpriteAnim6F.ALL_IDS){
  assert(fs.existsSync(path.join(__dirname,'../assets/battle/'+id+'_6f.png')),id+' missing sheet');
}
const portrait=fs.readFileSync(path.join(__dirname,'../assets/portraits/jianyon.jpg'));
assert.equal(require('node:crypto').createHash('sha256').update(portrait).digest('hex'),
  'fabe616d2cde06381aa2461930fea16f4ed8f0e9a769e76fe289f94f8a5af2da','keep Jian Yong portrait');
for(const frames of [2,6]){
  const png=fs.readFileSync(path.join(__dirname,'../assets/battle/jianyon_'+frames+'f.png'));
  assert.equal(png.readUInt32BE(16),frames*48);
  assert.equal(png.readUInt32BE(20),48);
}
const trace=[];
let depth=0;
const c=new Proxy({save(){depth++},restore(){depth--},globalAlpha:1,
  fillRect(x,y,w,h){trace.push([x,y,w,h,this.fillStyle])},
  measureText(s){return {width:s.length*12}}},{get:(o,k)=>o[k]??noop});
// 大地图使用经典图块。城内草地、树木与水岸单独渲染。
const originalDraw=T.Sprites.drawTile;
const calls=[];
T.Sprites.drawTile=(_,key)=>calls.push(key);
for(const ch of ['.','T','^','B','='])R.drawTile(c,ch,0,0,0,null,321,23);
assert.deepEqual(calls,['plain1','forest','mountain','bridge','plain1']);
T.Sprites.drawTile=originalDraw;
for(const ch of ['.','T','^','~']){
  trace.length=0;
  R.drawTownGround(c,ch,0,0,0,1,1,['...','.'+ch+'.','...']);
  assert(trace.length>1);
  for(const [a,b,w,h] of trace)assert(a>=0&&b>=0&&a+w<=32&&b+h<=32);
}
const unit=T.createGeneral('liubei',10),before=JSON.stringify(unit.equip);
for(const small of [true,false]){
  const slots=[];
  R.drawFitting(c,unit,small?340:576,small?328:248,{small,slot:'mount',preview:true,item:T.ITEMS.chitu,onSlot:(i,x,y,w,h)=>slots.push([i,x,y,w,h])});
  assert.equal(slots.length,6);
  for(const [,x,y,w,h] of slots)assert(x>=0&&y>=0&&x+w<=(small?340:576)&&y+h<=(small?328:248));
  assert.equal(depth,0);assert.equal(JSON.stringify(unit.equip),before);
}
const icons=Object.values(T.ITEMS).filter(item=>item.type==='book').map(it=>T.gearSvg(it));
assert.equal(new Set(icons).size,icons.length);
for(const type of ['water','fire','rock']){
  trace.length=0;T.BattleVFX.draw(c,{type,x:80,y:90,progress:.5});assert(trace.length);
  if(type==='rock'){
    const prev=JSON.stringify(trace);trace.length=0;
    T.BattleVFX.draw(c,{type,x:80,y:90,progress:.5,timber:true});
    assert.notEqual(JSON.stringify(trace),prev);
  }
  assert.equal(depth,0);
}
console.log('PASS classic terrain, town ground, Jian Yong sheets, mounted fitting, treasure silhouettes and effects');
