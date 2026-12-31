// Run the production renderer with an in-memory 24x24 pixel surface.
const assert = require('node:assert/strict');
global.window = global;
require('../src/config.js');
require('../src/data/generals.js');
require('../src/data/roster_ext.js');
require('../src/data/roster_catalog_200.js');
require('../src/engine/assets.js');
require('../src/engine/sprites.js');
require('../src/engine/actor_anim.js');
require('../src/engine/renderer.js');

global.document = {
  createElement(tag) {
    assert.equal(tag, 'canvas');
    const pixels = Array.from({length:24}, () => Array(24).fill('.'));
    return {pixels, getContext: () => ({
      fillRect(x,y,w,h) {
        assert.equal(w,1);
        assert.equal(h,1);
        assert(x>=0 && x<24 && y>=0 && y<24);
        pixels[y][x] = this.fillStyle;
      }
    })};
  }
};
TSG.Assets.get = () => assert.fail('Map sprites must not fetch combat artwork');
function draw(unit,dir,phase,trail,roleKind) {
  let pixels;
  const ctx = {
    save(){}, restore(){}, fillRect(){},
    drawImage(canvas,x,y,w,h) {
      assert.equal(canvas.width,24);
      assert.equal(canvas.height,24);
      assert.equal(x,-2);
      assert(y === -6 || y === (phase < 0 || (trail && trail.x === trail.prevX && trail.y === trail.prevY) ? -5 : -7));
      assert.deepEqual([w,h],[36,36]);
      pixels = canvas.pixels;
    }
  };
  TSG.Renderer.drawPlayerSprite(ctx,0,0,dir,phase>>1,unit.color,unit,phase>=0,
    {progress:phase%2 ? 0.75 : 0.25, trail, roleKind});
  assert(pixels);
  return pixels;
}
const ids = Object.keys(TSG.GENERALS);
assert(ids.length >= 50);
for (const id of ids) {
  const u = TSG.GENERALS[id];
  assert(u,id);
  for (const dir of ['down','up','left','right']) {
    const frames = [-1,0,1,2,3].map(i=>draw(u,dir,i));
    assert.equal(new Set(frames.map(f=>JSON.stringify(f))).size,5,id+' '+dir);
    assert.notDeepEqual(frames[2].slice(17),frames[4].slice(17));
    assert.notDeepEqual(frames[2].slice(11,17),frames[4].slice(11,17));
    assert.deepEqual(draw(u,dir,4),frames[1]);
  }
  for (let i=-1;i<4;i++) {
    assert.deepEqual(draw(u,'left',i),draw(u,'right',i).map(row=>row.slice().reverse()));
    assert.notDeepEqual(draw(u,'up',i).slice(0,10),draw(u,'down',i).slice(0,10));
  }
  assert.deepEqual(draw(u,'up',2,{prevX:1,x:2,prevY:1,y:1}),draw(u,'right',2));
  assert.deepEqual(draw(u,'up',2,{prevX:1,x:1,prevY:1,y:1}),draw(u,'up',-1));
}
draw({id:'elder'},'down',-1,null,'info');
console.log('PASS: ' + ids.length + ' generals, four directions, idle + four walking poses, turns and stationary followers');

// A 方案也覆盖史册名士与城镇 NPC，避免只测核心战斗名单。
const locals = TSG.RosterCatalog.getAll();
assert(locals.length >= 220);
const faces = new Set();
for (const [unit,role] of [
  ...locals.map(u => [u,'roster_local']),
  ...['elder','info','guard','hint','banter'].map(role=>[{id:'soldier'},role])
]) {
  const render = (dir,phase) => draw(unit,dir,phase,null,role);
  for (const dir of ['down','up','left','right']) {
    const poses = [-1,0,1,2,3].map(phase => render(dir,phase));
    assert.equal(new Set(poses.map(rows=>JSON.stringify(rows))).size,5,unit.id+' '+dir);
    for (const rows of poses) {
      assert(rows[21].some(c=>c!=='.'),unit.id+' feet off baseline');
      assert(rows[22].every(c=>c==='.'),unit.id+' feet below baseline');
    }
  }
  if (role==='roster_local') faces.add(JSON.stringify(render('down',-1)));
}
assert.equal(faces.size,locals.length,'duplicate map portraits');
console.log('Map A:',locals.length,'catalog entries,',faces.size,'distinct front poses, plus five NPC roles');
