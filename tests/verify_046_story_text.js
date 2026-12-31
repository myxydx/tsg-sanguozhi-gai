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

T.Audio=null;
const stage=T.EventStage;
const state={party:[],reserves:[],townOwners:{},storyState:{flags:{}},chapterIdx:4};
G.state=state;
const ctx={save:noop,restore:noop,measureText:s=>({width:s.length*21})};
const testLine='大江东去。'.repeat(9);
const parts=T.Renderer.wrapPlainText(ctx,testLine,800,21,false);
assert.equal(parts.join(''),testLine);
assert.equal(parts.length,2);
assert(!parts[1].startsWith('。'));
stage.after(state,'chibi');
const shot=stage.current;
assert(shot?.art);
shot.line=testLine;
for(let i=0;i<160&&shot.count<testLine.length;i++)stage.update(.05);
assert.equal(shot.count,testLine.length);
stage.update(2.3);
assert.equal(stage.current,shot,'Hold the full line after the last punctuation pause');
stage.update(.2);
assert.notEqual(stage.current,shot);
stage.skip();
stage.after(state,'chibi');
const next=stage.current;
stage.skip(true);
assert.equal(next.count,next.line.length);
assert.equal(stage.current,next);
stage.skip(true);
assert.notEqual(stage.current,next);
stage.skip();
let lines=0;
for(const {data} of T.StoryFlow.getAllActs())for(const event of data.events){
  for(const line of G.storyIllustratedLines(event,event.dialogue)){
    assert(line.text.trim() && line.speaker.trim(),event.id);
    assert(!/undefined|\[object Object\]|NaN|�/.test(line.text),event.id);
    if(line.storyBg)assert(S.shots[line.storyBg.replace(/^cutscene_/,'')],line.storyBg);
    lines++;
  }
}
assert(lines>100);
console.log('PASS',lines,'story lines, stage hold, punctuation and manual advance');
