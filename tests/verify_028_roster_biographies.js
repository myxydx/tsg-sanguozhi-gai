'use strict';
const fs=require('fs'),assert=require('assert'),read=f=>fs.readFileSync(f,'utf8');
const vm=require('vm'),window={TSG:{}},T=window.TSG,ctx=vm.createContext({window,console,TSG:T});for(const f of ['config','data/generals','data/roster_ext','data/roster_lives','data/roster_catalog_200','scenes/chronicle_ui'])vm.runInContext(read('src/'+f+'.js'),ctx);const entries=T.RosterCatalog.getAll();
const ui=T.ChronicleUI;
ui.reset();
assert.equal(read('docs/ROSTER_FULL_BIOGRAPHIES.md').match(/^### \d+\./gm).length,150);
assert.equal(entries.length,261);
assert.equal(new Set(entries.map(e=>e.id)).size,261);
assert.equal(entries.filter(e=>e.isFieldNote).length,72);
assert.equal(entries.filter(e=>e.histQuote).length,118);
for(const [id,name] of Object.entries({zhangyi_bo:'张翼',jianyon:'简雍',chen_dao:'陈到',lejin:'乐进',caiyan:'蔡琰'}))
  assert.equal(T.RosterCatalog.getById(id).name,name);
for(const e of entries){
  assert(e.bioShort && e.bioLong && !e.bioLong.includes('undefined'),e.id);
  const pages=ui.lifePages(e);
  assert.equal(pages.filter(p=>!p.hist).flatMap(p=>p.lines).join(''),e.bioLong);
  assert.equal(pages.filter(p=>p.hist).flatMap(p=>p.lines).join(''),e.histQuote||'');
  if(e.histQuote){
    assert.equal(T.ROSTER_HIST_QUOTES[e.id].histQuote,e.histQuote);
    assert(e.historianNote && e.source);
  }
  for(const p of pages){
    assert.equal((p.note||[]).join(''),e.historianNote||'');
    assert(p.lines.every(l=>l.length<=29));
    assert(150+p.lines.length*21 <= (p.note?336-42-p.note.length*19:336));
    ui.turnLife(e,1);
  }
  assert.equal(ui.lifePage,0);
}
const st={rosterSeen:{},rosterStatus:{}};
assert.equal(ui.getFilteredRosterEntries(st).length,0);
st.rosterSeen.liubei=true;
st.rosterStatus.guanyu={appeared:true};
assert.deepEqual(ui.getFilteredRosterEntries(st).map(e=>e.name).sort(),['关羽','刘备']);
console.log('PASS 150 groups / 189 lives / 118 reviews / 72 field notes');
