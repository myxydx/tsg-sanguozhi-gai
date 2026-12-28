const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
require('../src/config.js');
require('../src/engine/sprites.js');
require('../src/engine/actor_anim.js');

const dir = path.join(__dirname, '../assets/battle');
const sheets = new Map();
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('_2f.png'))) {
  const png = fs.readFileSync(path.join(dir, file));
  sheets.set(file.slice(0,-4), {width:png.readUInt32BE(16),height:png.readUInt32BE(20)});
}
TSG.Assets.get = (_,key) => sheets.get(key);
function render(id, side, attacking) {
  let result;
  const ctx = {
    save(){}, restore(){}, fillRect(){}, scale(){},
    translate(x,y){this.ty=y;},
    drawImage(img,sx,sy,sw,sh,x,y,w,h) {
      assert.equal(sx, attacking ? sw : 0);
      assert.equal(sw,sh);
      assert.equal(w,h);
      result = {y:y+(this.ty||0), scale:h/sh, sh};
    }
  };
  TSG.ActorAnim.drawBattleActor(ctx,100,100,{id,soldiers:100},side,{attacking,timeMs:380});
  assert(result,id);
  return result;
}
const crowns = {liubei:12, guanyu:16, zhangfei:19, zhaoyun:17, huangjin:11, shanzei:10,
  zhangjiao:3, caocao:9, lvbu:3, zhangbao:7, jingbing:9};
for (const id of [...sheets.keys()].map(k=>k.slice(0,-3)).concat(['zhangbao','jingbing'])) {
  const idle = render(id,'ally',false);
  for (const attacking of [false,true]) {
    const a = render(id,'ally',attacking);
    const b = render(id,'enemy',attacking);
    assert.deepEqual(a,b,id);
    assert.equal(a.scale,idle.scale,id);
    const bottom = a.sh === 40 ? 38 : (id === 'zhugeliang' && attacking ? 45 : 46);
    assert(Math.abs(a.y + bottom*a.scale - 125) < 0.001, id+' foot');
    if (!attacking && crowns[id]) assert(Math.abs(a.y + crowns[id]*a.scale - 77) < 0.001,id+' crown');
  }
}
console.log('PASS: battle height and foot anchors, '+sheets.size+' sheets and two aliases');
