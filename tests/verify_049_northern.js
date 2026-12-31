const fs=require('fs'), assert=require('node:assert/strict');
global.window=global;global.location={search:''};
global.addEventListener=()=>{};
global.document={getElementById:()=>null,addEventListener,querySelector:()=>null};
global.localStorage={getItem:()=>null,setItem:()=>{}};
for(const [,p] of fs.readFileSync('index.html','utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+p);
const T=TSG, D=T.DungeonScene, B=T.Battle;



const skills=Object.values(T.SKILLS);
for(let level=1;level<=T.CONFIG.MAX_LEVEL;level++){
  assert(skills.some(x=>x.unlockLv===level),'missing skill at Lv.'+level);
}
const W=T.WorldScene, d=Object.values(T.DUNGEONS)[0];
W.state=T.Save.normalize({chapterIdx:0,party:[T.createGeneral('liubei',1)],reserves:[],gold:300});
W.state.playerX=d.worldX-1;
W.state.playerY=d.worldY;
assert.equal(W.caveTrail().length,1);
assert.equal(W.caveTrail()[0].x,d.worldX);
assert(T.BATTLE_SPECIAL_LINES.guangzong[0][2].includes('黄天'));
assert(T.BATTLE_SPECIAL_LINES.hulao[2][2].includes('右路'));
const html=fs.readFileSync('generals_gallery.html','utf8');
for(const tab of ['scripts','tiles','levels','plans'])assert(html.includes('data-tab="'+tab+'"'));
console.log('PASS northern campaign levels, cave guidance, battle lines and gallery tabs');
