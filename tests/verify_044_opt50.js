'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const events = {}, store = new Map();
global.window = global;
global.location = {protocol:'file:', search:''};
global.addEventListener = (name, fn) => (events[name] ||= []).push(fn);
global.document = {getElementById:()=>null, addEventListener(){}, querySelector:()=>null};
global.localStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k,v) => store.set(k,String(v)),
  removeItem: k => store.delete(k)
};
for (const [,file] of fs.readFileSync(require.resolve('../index.html'),'utf8').matchAll(/src="(src\/[^"]+\.js)"/g)) require('../'+file);
const {Game:G, Gamepad:P, Touch:T, Save:S} = TSG;
const unit = TSG.createGeneral('liubei',5);
const state = {party:[unit],reserves:[],chapterIdx:0,gold:7,exploredDungeon:{
  old:'rle:1:0-2,4,8-9999999999999999999;bad:1;2:4-7x',
  bits:'bmp:2:1.2;3:zzz!.zzzzzz',
  array:Array(16).fill('999999999999,2').concat('32,3')
}};
assert(S.save(1,state));
const saved = S.load(1);
assert.deepEqual(saved.exploredDungeon.old,['0,1','1,1','2,1','4,1']);
assert.deepEqual(saved.exploredDungeon.bits,['0,2','31,2']);
assert.deepEqual(saved.exploredDungeon.array,['32,3']);
store.set(S.getKey(2),'{"version":987}');
const raw = S.exportAllJSON(), backup = JSON.parse(raw);
assert.equal(backup.unreadable[2],store.get(S.getKey(2)));
assert(S.importAllJSON('\ufeff'+raw).ok);
assert(!S.importAllJSON(JSON.stringify({...backup,checksum:'0'})).ok);
assert(S.saveSettings({bgmVol:0.2,difficulty:'constructor'}));
assert(S.importAllJSON(JSON.stringify({...backup,settings:{battleSpeed:2}})).ok);
assert.equal(S.loadSettings().bgmVol,0.2);
assert.equal(S.loadSettings().difficulty,'normal');
assert(S.remove(1));
assert(!S.load(1));

TSG.Audio = {unlock(){}, playSFX(){}, bgmName:'title'};
G.toast = ()=>{};
G.bindInputs();
function fire(name,code,repeat=false) {
  for(const fn of events[name]) fn({code,repeat,preventDefault(){}});
}
assert.equal(G.mapKeyAction('NumpadEnter'),'confirm');
G.scene = 'title';
const actions = [], originalKey = G.handleKey;
G.handleKey = a=>actions.push(a);
fire('keydown','KeyW');
fire('keydown','ArrowUp');
fire('keyup','KeyW');
assert(G.heldKeys.up);
fire('blur');
assert(!G.heldKeys.up);
fire('keydown','KeyR',true);
assert.deepEqual(actions,['up','up']);
actions.length = 0;
const idle = {id:'idle',buttons:[],axes:[]};
const pad = {id:'pad',buttons:new Float32Array(16),axes:new Float32Array([.6,.8])};
P._readPads = ()=>[idle,pad];
P.poll(.01);
assert.equal(P.getStatus().id,'pad');
assert.deepEqual(actions,['down']);
pad.axes.set([0,.33]);
P.poll(.01);
assert(P.getVirtualKeys().down);
pad.buttons[12] = 1;
P.poll(.01);
assert(P.getVirtualKeys().up);
pad.buttons[13] = 1;
pad.buttons[0] = .1;
P.poll(.01);
assert(!P.getVirtualKeys().up && !P.getVirtualKeys().down);
pad.buttons[0] = pad.buttons[1] = 1;
P.poll(.01);
P.poll(.01);
assert.deepEqual(actions,['down','up','confirm']);
document.hidden = true;
assert(!P.poll(.01));
assert.equal(P.getStatus().id,null);
document.hidden = false;
G.handleKey = originalKey;

let taps = 0;
const click = G.handleCanvasClick.bind(G);
G.handleCanvasClick = ()=>taps++;
T._touchToLogical = e=>({x:e.clientX,y:e.clientY});
function point(type,x,kind='mouse') {
  T.handlePointerEvent('pointer'+type,{pointerType:kind,pointerId:5,clientX:x,clientY:300});
}
for(const kind of ['mouse','touch']) {
  point('down',300,kind);
  point('up',400,kind);
  point('down',300,kind);
  G.scene = 'loadMenu';
  point('up',300,kind);
  G.scene = 'title';
  assert.equal(taps,0);
  point('down',300,kind);
  point('up',300,kind);
  assert.equal(taps,1);
  taps = 0;
}
T._updateDpadFromPoint(126,570);
T._updateDpadFromPoint(125,574);
assert(T.dpadState.right);
T._updateDpadFromPoint(400,540);
assert(!T.dpadState.right);
G.settingsIdx = 7;
const exportSaves = G.exportSavesJSON.bind(G);
G.exportSavesJSON = ()=>assert.fail('unexpected export');
G.handleSettingsKey('right');
G.settingsOpen = true;
G.saveSettingsNow = ()=>{};
click(164+216+4*17,116+3*42+12);
assert.equal(TSG.SETTINGS.bgmVol,0.5);
click(164+216+6*17,116+3*42+40);
assert.equal(TSG.SETTINGS.bgmVol,0.5);
fire('keydown','ArrowUp');
assert(!G.heldKeys.up);
G.settingsOpen = false;
G.transitionTo(()=>G.transitionTo(()=>{}));
G.update(1);
assert.equal(G.transition.progress,0);
async function clipboard() {
  Object.defineProperty(global,'navigator',{value:{clipboard:{
    writeText:()=>Promise.reject(new Error('blocked'))
  }}, configurable:true});
  const result = exportSaves();
  assert.equal(result.method,'clipboard');
  assert.equal(result.bytes,Buffer.byteLength(result.data));
  assert.equal(await result.completion,false);
  assert.equal(result.ok,false);
  console.log('PASS opt50 storage, migration, keyboard, controller, pointer and transition checks');
}
clipboard().catch(e=>{ console.error(e); process.exitCode = 1; });
