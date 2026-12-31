'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const env = vm.createContext({console, URLSearchParams, location:{protocol:'file:',search:''}, navigator:{},
  addEventListener(){}, setTimeout(){}, clearTimeout(){}, setInterval(){}, clearInterval(){}});
env.window = env;
for (const [,file] of read('index.html').matchAll(/src="(src\/[^"]+\.js)(?:\?[^"]*)?"/g))
  vm.runInContext(read(file),env,{filename:file});
const T = env.TSG, G = T.Game;
const flow = T.StoryFlow, acts = flow.getAllActs(), ids = new Set();
const actor = id => T.GENERALS[id] || T.EXTRA_BATTLE_TEMPLATES[id] || T.ROSTER_EXT[id] || T.RosterCatalog.getById(id);
function unique(row) {
  assert(row.id && !ids.has(row.id), row.id);
  ids.add(row.id);
}
function range(lo,hi) {
  assert(Number.isInteger(lo) && lo >= 0 && Number.isInteger(hi) && hi >= lo && hi < T.CHAPTERS.length, [lo,hi].join('-'));
}
function checkLinks(rows,key) {
  const map=new Map(rows.map(row=>[row.id,row]));
  assert.equal(map.size,rows.length);
  for (const row of rows) {
    const seen=new Set();
    for (let current=row; current; current=map.get(current[key])) {
      assert(!seen.has(current.id),current.id);
      seen.add(current.id);
      if (current[key]!=null) assert(map.has(current[key]),current[key]);
    }
  }
}
checkLinks(T.MAIN_ROUTE,'prerequisiteId');
for (const n of T.MAIN_ROUTE) range(n.chapterIdx,n.chapterIdx);
const events = acts.flatMap(a=>a.data.events);
assert.equal(acts.length,4);
checkLinks(events,'next');
checkLinks(T.STORY_CUTSCENES_FULL.scenes,'next');
for (const {id,data} of acts) {
  const index = T.ACTS_INDEX.acts.find(a=>a.id===id);
  assert.deepEqual(JSON.parse(JSON.stringify(data)), JSON.parse(read(index.events_file)));
  assert.equal(data.events.length,index.event_count);
  assert(flow.validateAct(data).ok);
  for (const e of data.events) {
    unique(e);
    assert.equal(e.act,id);
    assert(data.stages.includes(e.stage) && e.dialogue.length && e.dialogue_beats.length,e.id);
    assert(flow.getEventTownCandidates(e).some(k=>T.TOWNS[k]),e.id);
    for (const r of e.recruits) assert(actor(r.replaceAll('_','')),r);
    for (const b of e.dialogue_beats) assert(flow.DIALOGUE_STAGES.includes(b.stage),e.id);
  }
}
for (const [id,rule] of Object.entries(flow.EVENT_GATE_RULES)) {
  assert(ids.has(id),id);
  range(rule.minChapter,rule.maxChapter);
  for (const town of rule.requiresTownOwned||[]) assert(T.TOWNS[town],town);
}
// Use the actual flag predicates. Exercise the two exclusive routes and cross-run unlock separately.
const reached = new Set();
for (const alternate of [false,true]) {
  const ss = T.StoryState.create();
  for (const {data} of acts) {
    for (const e of data.events) {
      if (/^A4_E06B/.test(e.id) || (alternate ? /^A4_E05A|^A4_E06A/ : /^A4_E05B/).test(e.id)) {
        assert(!flow.getNextEligibleEvents(ss,data).includes(e),e.id);
        continue;
      }
      assert(flow.getNextEligibleEvents(ss,data).includes(e),e.id);
      assert(flow.triggerEvent(e.id,ss,data).ok);
      if (e.if_gate_eval) ss.setFlag('if_route_unlocked',alternate);
      assert(!flow.getNextEligibleEvents(ss,data).includes(e),e.id);
      reached.add(e.id);
    }
  }
  ss.setFlag('end_hist_done',true);
  ss.setFlag('end_if_done',true);
  const meta = flow.getNextEligibleEvents(ss,T.ACT4_EVENTS).find(e=>e.basis==='meta');
  assert(meta);
  reached.add(meta.id);
}
assert.equal(reached.size,events.length);
assert(T.FivePassesSlice.validateSchema().ok);
for (const p of T.FivePassesSlice.PASS_DEFS) { unique(p); assert(p.wardenId && p.wardenName); }
for (const scene of T.STORY_CUTSCENES_FULL.scenes) { unique(scene); assert(scene.beats.length); }
for (const [key,n] of Object.entries(T.TownRosterNPCs.ENTRIES)) {
  assert.equal(key,n.id);
  assert(actor(key) && T.TOWNS[n.townId] && n.line.trim(),key);
  range(n.minChapter,n.maxChapter);
}
for (const api of [T.POVStories,T.AllstarDialogues]) for (const row of api.getAll()) {
  unique(row);
  range(row.minChapter,row.maxChapter);
  const flags = {};
  if (row.requireAnyFlags) flags[row.requireAnyFlags[0]]=true;
  const state = {chapterIdx:row.minChapter,party:(row.requireParty||[]).map(id=>({id,soldiers:10})),storyState:{flags}};
  for (const townId of row.townIds) {
    assert(T.TOWNS[townId] && api.canTrigger(state,row,{townId}).ok,row.id);
  }
  api.markSeen(state,row);
  assert(!api.canTrigger(state,row,{townId:row.townIds[0]}).ok,row.id);
}
for (const e of Object.values(T.HERO_SHORT_STORIES)) {
  unique(e);
  range(e.triggerChapterMin,e.triggerChapterMax);
  for (const t of e.triggerTowns) assert(T.TOWNS[t],t);
  for (const k of e.linkedSubBossKeys) assert(T.SUB_BOSSES.some(n=>n.key===k),k);
  for (const u of e.enemySpecs) assert(actor(u.id),u.id);
}
for (const e of Object.values(T.FORESHADOW_CHAINS)) {
  unique(e);
  range(e.minChapter,e.maxChapter);
  const state = {chapterIdx:e.minChapter,storyState:{flags:{}}};
  for (const k of e.requireFlags||[]) {
    assert(T.SUB_BOSSES.some(n=>n.oneTimeFlag===k),k);
    state.storyState.flags[k]=true;
  }
  assert.equal(T.triggerForeshadowForTown(state,e.townId),e);
  assert.notEqual(T.triggerForeshadowForTown(state,e.townId),e);
}
for (const [id,v] of Object.entries(T.HERO_VOICE_LINES))
  assert(actor(id) && [v.opening,v.crit,v.camp].every(s=>s.trim()),id);
const npcs = new Set(('寨中头目 提示 系统 旁白 军吏 车夫 渡卒 降卒 老渔翁 蜀中客 巨鹿灾民 贪官督邮 催租郡尉 桃园村老 桃园织户 涿郡铁匠 军需主簿 汉中参军 剑阁斥候 王甫 雷铜 蒯越 桃园老塾师 涿郡郡吏 洛阳故吏 徐州幕僚 新野军使 江夏船官 成都粮曹 汉中仓吏 汉中督粮官 祁山军需官 渔阳盐商 广宗仓曹 陈留驿丞 官渡辎重吏 柴桑老医 荆州军医 白帝船匠 成都工曹 五丈原屯田吏 长安户曹 黄巾农妇 幽州流民 守关将 荆州迁民 曹军校尉 巴蜀农户 峡口老卒 南中寨民 运粮民夫 陇右被迁民 诸葛尚 黄崇 成都老农 敌军主将 关中老农 邹靖 斥候 守将').split(' '));
const templates = new Set(['arch_general_light','arch_commoner','village_elder',...T.PROLOGUE_CH0.battleSpec.enemies.map(u=>u.id)]);
const names = new Set([...Object.values(T.GENERALS),...Object.values(T.EXTRA_BATTLE_TEMPLATES)].map(g=>g.name));
let lines = 0;
function audit(o,p) {
  if (!o || typeof o !== 'object') return;
  if (o.speaker) {
    assert(actor(o.speaker)||names.has(o.speaker)||T.RosterCatalog.getByName(o.speaker)||npcs.has(o.speaker),p+' '+o.speaker);
    if (o.text!=null) lines++;
  }
  if (o.portraitId && !templates.has(o.portraitId)) {
    const g = actor(o.portraitId);
    assert(g,p+' '+o.portraitId);
    if (o.speaker) assert.equal(g.name,o.speaker,p);
  }
  if (Array.isArray(o)) o.forEach((v,i)=>{
    if (i && v?.text && v.text===o[i-1]?.text) assert.notEqual(v.speaker,o[i-1].speaker,p);
  });
  for (const [k,v] of Object.entries(o)) {
    if (['pair','partyIds','checkAliveIds','requireParty','unlockIds','rosterUnlockIds'].includes(k) && Array.isArray(v))
      for (const id of v) assert(actor(id),p+' '+id);
    if (['heroId','actorId','templateId','speaker_id'].includes(k) && v) assert(actor(v),p+' '+v);
    if (typeof v==='string') {
      if (['speaker','text','line','crit','opening','camp'].includes(k)) assert(v.trim(),p);
      assert(!/undefined|\uFFFD|\$\{|%s|\{\{/.test(v),p);
      for (const [,tag] of v.matchAll(/\{(\w+)\}/g))
        assert(p.startsWith('CHRONICLE_TEMPLATES') ? ['year','town','formation','mvp','turns','losses'].includes(tag) :
          p.startsWith('EPILOGUE_BIOS') && tag==='name',p+' '+tag);
    } else audit(v,p+'.'+k);
  }
}
for (const k of Object.keys(T))
  if (/^[A-Z_0-9]+$/.test(k)||['Data','TownRosterNPCs','FivePassesSlice','StoryFlow','JinConquestWu'].includes(k)) audit(T[k],k);
const bank = T.Data.TriggerDialogues;
const unit = id=>({id,soldiers:100});
for (const e of T.BATTLE_RIVAL_DIALOGUES) {
  unique(e);
  const [a,b] = e.pair.map(unit);
  const hit = T.findBattleRivalDialogue([b],[a],{});
  assert.equal(hit?.id,e.id);
  assert.equal(T.findBattleRivalDialogue([a],[b],{triggeredRivalDialogues:{[e.id]:true}}),null);
}
for (const e of [...bank.enemyEncounter,...bank.partySynergy]) {
  unique(e);
  const [a,b] = e.pair.map(unit), duel = bank.enemyEncounter.includes(e);
  const party = duel ? [a] : [a,b], enemies = duel ? [b] : [], state={party};
  const hit = T.findTriggerDialogueForBattle(party,enemies,state);
  assert.equal(hit?.id,e.id);
  for (const line of hit.beats) assert.equal(line.speaker,actor(line.portraitId).name);
  assert.equal(T.findTriggerDialogueForBattle(party,enemies,state),null);
  if (!duel) {
    const fresh={party};
    assert.equal(T.peekTriggerSynergyForParty(fresh).id,e.id);
    T.markTriggerDialogueSeen(fresh,e.id);
    assert.equal(T.peekTriggerSynergyForParty(fresh),null);
  }
}
const priority=T.findTriggerDialogueForBattle(['liubei','guanyu'].map(unit),[unit('yanliang')],{});
assert.equal(priority.kind,'enemyEncounter');
const reverse=T.findTriggerDialogueForBattle([unit('yanliang')],[unit('guanyu')],{});
const reverseLines=T.sanitizeDialogLines(reverse.beats,{party:[unit('yanliang')]},[T.createGeneral('guanyu',5)]);
assert.equal(reverseLines[1].speaker,'关羽');
const fourth=T.StoryState.create();
for (const k of ['act1_cleared','act2_cleared','act3_cleared','battle_open_seen_A4_E02_LONGYOU_DANGU','battle_open_seen_A4_E04_JIange_YINPING_MIANZHU']) fourth.setFlag(k,true);
assert.equal(flow.getActiveActId(fourth),'ACT_4');
assert.equal(flow.findBattleOpenBeats({storyState:fourth.toPlain(),chapterIdx:8},{townId:'changan'}),null);
const dead={party:['liubei','guanyu'].map(unit),storyState:{flags:{dead_guan_yu:true}}};
assert.equal(T.peekTriggerSynergyForParty(dead),null);
const lock={chapterIdx:5,storyState:{flags:{dead_zhang_fei:true,dead_huang_zhong:true}}};
assert.equal(T.tryTriggerHeroStoryForTown({},lock,'chengdu'),null);
const storage = new Map();
T.StorageAdapter={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const state=T.Save.normalize({party:['liubei','guanyu'].map(id=>T.createGeneral(id,5)),chapterIdx:0});
const lead=[{speaker:'旁白',text:'列阵'}];
T.Battle.start(state,[T.createGeneral('zhangliao',5)],{openDialogue:lead},()=>{});
assert.equal(T.Battle.openDialogueMeta.rivalId,T.BATTLE_RIVAL_DIALOGUES[0].id);
assert.equal(T.Battle.openDialogueQueue.length,3);
assert.equal(Object.keys(state.seenTriggerDialogues).length,0);
T.markTriggerDialogueSeen(state,bank.partySynergy[0].id);
assert(T.Save.save(1,state));
const saved=T.Save.load(1);
assert(saved.triggeredRivalDialogues[T.BATTLE_RIVAL_DIALOGUES[0].id]);
assert.equal(T.peekTriggerSynergyForParty(saved),null);

const touch=T.Touch, canvas=G.canvas=touch.canvas={style:{}};
for (const [w,h] of [[1920,1080],[768,1024],[390,844],[844,390],[320,480],[1024,683]]) {
  for (const dpr of [1,1.25,2,3]) {
    env.devicePixelRatio=dpr;
    env.innerWidth=w; env.innerHeight=h;
    G.applyCanvasScaling();
    canvas.getBoundingClientRect=()=>({left:13.5,top:22,width:w,height:h});
    const s=Math.min(w/960,h/640);
    for (const [x,y] of [[1,1],[480,320],[876,546],[959,639]]) {
      const pt=touch._touchToLogical({clientX:13.5+w/2+(x-480)*s,clientY:22+h/2+(y-320)*s});
      assert(Math.abs(pt.x-x)<1e-6 && Math.abs(pt.y-y)<1e-6);
    }
    assert.equal(G.canvasEventToLogical({clientX:13.5,clientY:22}),null);
  }
}
const eventsByName={};
function listen(k,fn){ (eventsByName[k]??=[]).push(fn); }
const fire=(k,e)=>eventsByName[k].forEach(fn=>fn(e));
env.addEventListener=listen;
const buttons=['up','confirm'].map(action=>({dataset:{action},addEventListener(k,f){this[k]=f;}}));
const pad={querySelectorAll:()=>buttons,offsetHeight:0};
env.document={hidden:false,addEventListener:listen,getElementById:id=>id==='fieldKeys'?pad:{}};
env.PointerEvent=function(){};
canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:640});
// Targets receive the event before window's bubbling cleanup.
canvas.addEventListener=(k,f)=>(eventsByName[k]??=[]).unshift(f);
touch.init(canvas);
G.bindCompactControls();
G.bindInputs();
assert(!eventsByName.click && !eventsByName.touchstart);
const actions=[];
const handleClick=G.handleCanvasClick;
G.handleKey=k=>actions.push(k);
G.handleCanvasClick=()=>actions.push('click');
G.scene='world'; T.WorldScene.mode='explore';
const point=(pointerId,clientX,clientY,pointerType='touch')=>({pointerId,clientX,clientY,pointerType,preventDefault(){}});
const a=point(1,96,490), b=point(2,876,546);
fire('pointerdown',a); fire('pointerdown',b); fire('pointercancel',b);
assert(touch.getVirtualKeys().up);
fire('pointerup',a);
assert.deepEqual(actions,['confirm']);
buttons[0].pointerdown(a); buttons[1].pointerdown(b); fire('pointerup',b);
assert(G.padKeys.up);
fire('pointerup',a); assert(!G.padKeys.up);
G.scene='title';
const c=point(3,480,300),mouse=point(4,480,300,'mouse');
fire('pointerdown',c); fire('pointerup',c); fire('pointerup',mouse);
assert.deepEqual(actions,['confirm','up','confirm','click']);
fire('pointerdown',mouse); fire('pointermove',point(4,400,300,'mouse')); fire('pointerup',mouse);
assert.equal(actions.length,4);
touch.setEnabled(true);
const legacy={changedTouches:[{identifier:6,clientX:400,clientY:300}],preventDefault(){}};
touch.handleTouchEvent('touchstart',legacy);
touch.handleTouchEvent('touchend',{...legacy,touches:[]});
assert(touch.shouldIgnoreSyntheticClick());
assert.equal(actions.length,5);
const before=actions.length;
G.scene='loadMenu';
for(let i=0;i<4;i++){
  handleClick.call(G,480,210+48*i);
  assert.equal(G.loadIdx,i);
  assert.equal(actions.pop(),'confirm');
}
G.scene='town';
T.TownWalkScene.workshop={};
assert(!touch._shouldShowCapsule('town') && !touch._shouldShowDpad('town'));
T.TownWalkScene.workshop=null;
T.TownWalkScene.lake={};
assert.equal(T.Gamepad.getCurrentContext(),'town_menu');
T.TownWalkScene.lake=null;
G.scene='title';
assert.equal(actions.length,before);
const controller={buttons:[{pressed:true}],axes:[]};
env.navigator.getGamepads=()=>[controller];
T.Gamepad.poll(.1); T.Gamepad.poll(.1);
assert.equal(actions.length,6);
assert.equal(actions.at(-1),'confirm');
env.navigator.getGamepads=()=>[];
T.Gamepad.poll(.1);

const audio=T.Audio;
env.Audio=class {
  constructor(){this.plays=0;this.paused=true;}
  pause(){this.paused=true;}
  play(){this.paused=false;this.plays++;}
};
Object.assign(audio,{audioMode:'hd',bgmMuted:false,muted:false,bgmVolume:.6,
  ctx:{state:'running',suspend(){this.state='suspended';},resume(){this.state='running';}}});
audio.playBGM('world',true);
const old=audio._hdCurrent;
audio.playBGM('town');
const active=audio._hdCurrent;
env.document.hidden=true;
fire('visibilitychange'); fire('pagehide');
assert(old.paused && active.paused && audio.ctx.state==='suspended');
env.document.hidden=false;
fire('pageshow',{persisted:true}); fire('visibilitychange');
assert(old.paused && !active.paused && active.plays===2 && audio.ctx.state==='running');
audio.pauseForBackground();
audio.playBGM('world');
assert(active.paused && old.paused);
audio.resumeFromBackground();
assert(active.paused && !audio._hdCurrent.paused);
audio.pauseForBackground();
const blocked=audio._hdCurrent;
blocked.play=()=>{throw Object.assign(new Error('blocked'),{name:'NotAllowedError'});};
audio.resumeFromBackground();
assert(audio._pendingHdRetry);
touch.handleTouchEvent('touchend',{...legacy,touches:[]});
assert(!audio._pendingHdRetry && !audio._hdCurrent.paused && blocked.paused);
console.log('PASS',events.length,'events,',lines,'speaker/text records,',ids.size,'IDs, mobile input and audio');

