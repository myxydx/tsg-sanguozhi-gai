'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const env = vm.createContext({console, URLSearchParams, location:{protocol:'file:',search:''}, navigator:{},
  addEventListener(){}, setTimeout(){}, clearTimeout(){}, setInterval(){}, clearInterval(){}});
env.window = env;
for (const [,file] of read('index.html').matchAll(/src="(src\/[^"]+\.js)(?:\?[^"]*)?"/g))
  vm.runInContext(read(file),env,{filename:file});
const T = env.TSG, G = T.Game, stage = T.EventStage, player = T.CutscenePlayer;
const catalog = Object.values(T.CutsceneIllust.CATALOG);
assert.equal(new Set(catalog.map(c=>c.id)).size,32);
env.Image = class {
  set src(url) {
    this.url=url;
    this.complete=true;
    this.naturalWidth=960;
    this.naturalHeight=540;
    this.onload?.();
  }
};
T.Assets._started=true;
for(const {id,src} of catalog){
  assert.equal(T.Assets.getBackground(id)?.url,src,id);
  const jpg=fs.readFileSync(path.join(__dirname,'..',src));
  const start=jpg.findIndex((b,i)=>b===255 && [192,194].includes(jpg[i+1]));
  assert(start>0 && jpg.readUInt16BE(start+5)===540 && jpg.readUInt16BE(start+7)===960,src);
}
const seen=new Set();
const noop=()=>{};
const ctx=new Proxy({
  drawImage(img){if(img.url?.startsWith('assets/bg/cutscene_'))seen.add(img.url);},
  createLinearGradient(){return {addColorStop:noop};},
  createRadialGradient(){return {addColorStop:noop};},
  measureText(){return {width:40};}
},{get:(o,k)=>o[k]??noop});
const ren=new Proxy({},{get:()=>noop});
G.state={party:[],reserves:[],townOwners:{},storyState:{flags:{}},chapterIdx:4};
T.Audio=null;
for(const {data} of T.StoryFlow.getAllActs())for(const e of data.events){
  const lines=G.storyIllustratedLines(e,e.dialogue);
  assert(!e.dialogue.some(l=>l.storyBg));
  if(e.id.includes('HISTORICAL'))assert(!lines.some(l=>l.storyBg?.includes('_if_')));
  for(const line of lines)if(line.storyBg){
    G.banterQueue=[line];
    G.renderBanterOverlay(ctx,960,540,ren);
  }
}
for(const id of ['EV_02','EV_07','EV_11','EV_12']){
  seen.delete(T.CutsceneIllust.getForEvent(id).src);
  Object.assign(player,{active:true,currentScene:player.getScene(id),beatIdx:0});
  player.render(ctx,960,540,ren);
  assert(seen.has(T.CutsceneIllust.getForEvent(id).src),id);
}
player.active=false;
seen.delete(T.CutsceneIllust.getForEvent('peace').src);
G.renderHappyEnding(ctx,960,540,ren);
assert(T.Staging.draw(ctx,ren,960,640,T.CutsceneIllust.getForEvent('uprising_oath').id,1));
stage.opening({...G.state,chapterIdx:1},'hulao');
while(stage.current){stage.draw(ctx,ren,960,640);stage.update(10);}
stage.opening(G.state,'chibi');
stage.draw(ctx,ren,960,540);
stage.skip();
stage.after(G.state,'chibi');
stage.draw(ctx,ren,960,540);
stage.skip();
for(const key of ['changban','dingjun','xiangfan_water','yiling','taoxi','jiange','mianzhu','xiling']){
  const node=T.SUB_BOSSES.find(n=>n.key===key);
  const src=T.CutsceneIllust.getForEvent(key==='mianzhu'?'yinping':key).src;
  seen.delete(src);
  const beat=key==='jiange'?node.postBattleBeats:['xiangfan_water','yiling'].includes(key)?node.midBattleCue:node.prelude;
  assert(beat,key);
  stage.campaign(G.state,node,beat);
  while(stage.current){stage.draw(ctx,ren,960,540);stage.update(10);}
  assert(seen.has(src),key);
}
assert.deepEqual(catalog.filter(c=>!seen.has(c.src)).map(c=>c.id),[]);
console.log('PASS 32 cutscene backgrounds, file:// paths, story, battle and ending scenes');
