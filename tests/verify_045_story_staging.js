'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noop=()=>{};
const env=vm.createContext({console,URLSearchParams,location:{protocol:'file:',search:''},navigator:{},
  addEventListener:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop});
env.window=env;
for(const [,file] of read('index.html').matchAll(/src="(src\/[^"]+\.js)(?:\?[^"]*)?"/g))
  vm.runInContext(read(file),env,{filename:file});
const T=env.TSG,G=T.Game,P=T.CutscenePlayer,S=T.Staging,U=T.ChronicleUI,B=T.Battle;
const state=G.state={chapterIdx:0,party:[],reserves:[],townOwners:{qingfeng:'shu'},storyState:{flags:{},completedEvents:[]},journey:{}};
const sounds=[];
T.Audio={bgmName:'battle',playSFX:noop,playBGM(key){sounds.push(key);this.bgmName=key;},
  stopBGM(){sounds.push('stop');},setDucking(v){this.duck=v;},sfxMuted:true};
env.Image=class {set src(v){this.complete=true;this.naturalWidth=960;this.naturalHeight=540;this.onload?.();}};
T.Assets._started=true;
let depth=0,offset,shade,frames=0;
const ctx=new Proxy({
  save(){depth++;},restore(){assert(depth>0);depth--;},
  translate(x,y){offset=[x,y];},fillRect(){shade=this.fillStyle;},
  createLinearGradient(){return {addColorStop:noop};},createRadialGradient(){return {addColorStop:noop};},
  drawImage(image,x,y,w,h){assert(x<=0&&y<=0&&x+w>=960&&y+h>=640);frames++;},
  measureText(){return {width:50};}
},{get:(o,k)=>o[k]??noop});
const ren=new Proxy({},{get:()=>noop});
const fx=new Set();
for(const {id} of Object.values(T.CutsceneIllust.CATALOG)){
  const a=S.camera(id,0),b=S.camera(id,9);
  assert(a.place&&a.fx&&(a.zoom!==b.zoom||a.x!==b.x),id);
  fx.add(a.fx);
  for(const t of [0,.15,4,12])assert(S.draw(ctx,ren,960,640,id,t));
  state.journey.still=true;
  assert.deepEqual(S.camera(id,2),S.camera(id,6));
  state.journey.still=false;
}
assert.equal(frames,128);assert.equal(fx.size,6);
for(const [line,mood] of [['休走！','angry'],['泪落','sad'],['报！','shock'],['大捷！','joy']]){
  assert.equal(S.emotion(line),mood);
  S.portrait(ctx,ren,{},48,112,96,line,.2);
  if(mood==='shock')assert(offset[1]<0);
  if(mood==='sad')assert.equal(shade,'#17294255');
}
S.portrait(ctx,ren,{},48,112,96,'',0,false);
assert.equal(shade,'#0c101977');
assert(T.readLetters(1,.08,'。甲')<T.readLetters(1,.08,'，甲'));
assert(T.readLetters(1,.08,'，甲')<T.readLetters(1,.08,'乙甲'));
const line='听令！渡江，进军。';
let count=0;
for(let i=0;i<50;i++)count=T.readLetters(count,.01,line);
assert(Math.abs(count-T.readLetters(0,.5,line))<1e-6);
let completed=0;
for(const id of ['EV_01','EV_03']){
  const done=()=>completed++;
  assert(P.playScene(id,state,{force:true,onBattleHandoff:done,onComplete:done}));
  P.handleKey('confirm');P.handleKey('cancel');assert(!P.skipScene());
  assert.equal(T.FocusStack.size(),0);assert.equal(T.Audio.duck,1);
}
assert.equal(completed,2);
G.playBanterOverlay('军报',[{speaker:'旁白',text:line},{speaker:'旁白',text:'渡江'}],()=>completed++);
G.handleKey('confirm');assert.equal(G.banterLetters,line.length);
G.handleKey('cancel');G.advanceBanterOverlay(true);
assert.equal(completed,3);assert.equal(G.banterQueue,null);
const node=T.SUB_BOSSES.find(n=>n.key==='yiling');
T.EventStage.campaign(state,node,node.postBattleBeats);
assert.equal(T.EventStage.current.music,'silence');
T.EventStage.draw(ctx,ren,960,640);
assert(T.EventStage.tap(920,28));assert(!T.EventStage.current);
assert.deepEqual(sounds,['stop','battle']);
B.active=true;B.state=state;B.msgQueue=[];
B.startOpenDialogue([{speaker:'旁白',text:line},{speaker:'旁白',text:line}],{rivalId:'fixture'});
B.handleKey('cancel');assert.equal(B.phase,'command');assert.equal(T.Audio.duck,1);
assert(state.triggeredRivalDialogues.fixture);B.active=false;
assert.equal(U.films(state).length,0);
state.storyState.completedEvents=['A2_E10_YILING_BAIDI_ENTRUST'];
assert(node.oneTimeFlag);state.storyState.flags[node.oneTimeFlag]=true;
assert(U.films(state).some(row=>row.lines[0].storyBg==='cutscene_yiling_fire'&&row.title.includes(node.name)));
const before=JSON.stringify(state);
U.tab='films';U.handleKey('confirm',state);
assert(U.replay);assert.equal(new Set(U.replay.lines.map(l=>l.storyBg)).size,2);
U.updateFilm(.1);U.drawFilm(ctx,960,640,ren);
U.handleKey('right',state);assert.equal(U.replay.index,1);
U.handleKey('left',state);assert.equal(U.replay.index,0);
U.handleKey('cancel',state);assert.equal(U.replay,null);
assert.equal(JSON.stringify(state),before);assert.equal(depth,0);
console.log('PASS 32 cameras, 6 environments, emotion, punctuation, handoff, BGM, skip and isolated replay');
