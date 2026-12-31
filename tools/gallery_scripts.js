// Local, read-only script index. Keep alternate lines and trigger conditions visible.
(() => {
  const T=window.TSG, by=id=>document.getElementById('script-'+id);
  const list=[], kind=by('kind'), pick=by('pick'), q=by('q');
  function entry(group,title){
    const lines=[];
    const add=(phase,rows,who='旁白')=>{
      if(!rows)return;
      for(const r of rows.lines||[].concat(rows)){
        const text=typeof r==='string'?r:r.text||r[1];
        if(text)lines.push({phase,who:r.speaker||(Array.isArray(r)&&r[0])||who,text});
      }
    };
    list.push({group,title,lines});
    return add;
  }
  const opening=entry('剧情战','序章 · 巨鹿抗官');
  for(const ph of T.PROLOGUE_CH0.phases){
    opening(ph.label,ph.beats||ph.openDialogue);
    if(ph.type==='battle'){
      opening('前阵溃退',T.PROLOGUE_CH0.uprisingLines.slice(0,2));
      opening('民众响应',T.PROLOGUE_CH0.uprisingLines.slice(2));
    }
  }
  for(const node of T.MAIN_ROUTE){
    const n=T.SUB_BOSSES.find(x=>x.id===node.id), town=T.TOWNS[node.id];
    const add=entry(n?'关隘首领':'剧情战','第'+(node.chapterIdx+1)+'章 · '+node.name);
    if(n){
      const notes=T.SUB_BOSS_COMMENTS[n.id];
      add('军情',notes?.brief);
      add('开战',n.openingCue);
      if(JSON.stringify(n.openingCue?.lines)!==JSON.stringify(n.prelude?.lines))add('前奏',n.prelude);
      add(n.turn?'第'+n.turn+'回合':n.threshold?'兵力降至 '+Math.round(n.threshold*100)+'%':'战中',n.midBattleCue);
      add('战后',n.postBattleBeats);add('史评',notes?.after);
    }else if(town){
      add('战前',town.preDialog);add('阵前',T.BATTLE_PRELUDES?.[node.id]);
      const duel=T.BATTLE_DUEL_LINES?.[node.id];
      const names=duel?.requireParty.map(id=>T.GENERALS[id]?.name||id).join('、');
      if(names)add('交锋条件',names+'在队','演出');
      add('交锋',duel?.intro,'对阵');add('转折',duel?.phaseShift,'对阵');
      add('单挑',duel?.scriptedKill?.line,'对阵');
      for(const [phase,actor,line] of T.BATTLE_SPECIAL_LINES[node.id]||[])add(phase,line,actor);
      for(const e of town.garrison||[]){
        const b=T.BOSS_QUOTES[e.id];if(!b)continue;
        add(b.skill,b.quote,b.speaker);add('备选',b.alt,b.speaker);
      }
      add('战后',town.postDialog);
    }
  }
  for(const d of Object.values(T.DUNGEONS)){
    const add=entry('地宫首领',d.name);
    add('入洞',d.introDialog);
    add('守军',d.boss.map(e=>(T.GENERALS[e.id]?.name||T.EXTRA_BATTLE_TEMPLATES?.[e.id]?.name||e.id)+'　Lv.'+e.lv).join('、'),'基础阵容');
    add('战前',d.bossDialog);
    add('战后',d.clearDialog);
  }
  for(const b of Object.values(T.HERO_SHORT_STORIES)){
    const add=entry('武将列传',b.title);
    add('战前',b.introLines);
    add('交锋',b.enemySpecs.map(e=>(T.GENERALS[e.id]?.name||e.id)+'　Lv.'+e.lv).join('、'),'敌阵');
    add('战后',b.outroLines);
  }
  for(const b of Object.values(T.BRANCHES)){
    const add=entry('支线战',b.title);
    add('战前',b.introLines);add('战中',b.midLines);add('战后',b.outroLines);
  }
  for(const choice of Object.values(T.STRATEGIC_CHOICES)){
    const add=entry('战前抉择',choice.title);
    add('军议',choice.prompt,choice.speaker);
    for(const opt of choice.options){
      add(opt.label,opt.desc,'效果');
      add(opt.label,opt.aftermathLines);
    }
  }
  for(const shot of T.INTERLUDES)entry('章间剧情',shot.title)(shot.subtitle,shot.lines);
  for(const d of Object.values(T.ENEMY_DISPATCHES))entry('敌军密信',d.title)('战后',d.text,'密信');
  for(const h of Object.values(T.HIST_NOTES)){
    const add=entry('战后史评',h.title);
    add('演义',h.romance,'史官');add('史实',h.history,'史官');
  }
  for(const e of T.MajorEvents){
    const add=entry('战役演出',e.title);
    for(const [key,phase] of Object.entries({prelude:'战前',open:'开战',half:'半血',after:'战后'})){
      const shot=e[key];
      if(!shot)continue;
      add(phase,shot.line,T.GENERALS[shot.actor]?.name||'旁白');
      if(shot.actor&&shot.fallback)add(phase+' · 缺席替词',shot.fallback,'军士');
    }
  }
  for(const b of Object.values(T.BOSS_QUOTES)){
    const add=entry('首领特写',b.speaker+' · '+b.skill);
    add('触发',b.trigger,'演出');add('主台词',b.quote,b.speaker);add('备选',b.alt,b.speaker);
  }
  for(const [id,shot] of Object.entries(T.CUTIN_QUOTES)){
    const who=T.GENERALS[id]?.name||T.BOSS_QUOTES[id]?.speaker||T.RosterCatalog?.getById(id)?.name||({pangtong:'庞统'})[id]||id;
    entry('武将特写',who+' · '+shot.title)('发动',shot.quote,who);
  }
  for(const r of T.BATTLE_RIVAL_DIALOGUES)entry('阵前旧识',r.title)('开战',r.beats);
  for(const s of T.STORY_CUTSCENES_FULL.scenes)entry('剧情过场',s.id+' · '+s.title)('过场',s.beats);
  for(const act of [T.ACT1_EVENTS,T.ACT2_EVENTS,T.ACT3_EVENTS,T.ACT4_EVENTS]){
    for(const e of act.events){
      const add=entry('四幕剧情',e.title);
      for(const beat of e.dialogue||[])add(({on_battle_open:'阵前',pre_battle:'战前',post_battle:'战后',on_battle_win:'战胜',on_battle_mid:'战中'})[beat.stage]||'剧情',[beat]);
    }
  }
  const all=list.filter(x=>x.lines.length);
  for(const k of ['全部文案',...new Set(all.map(x=>x.group))])kind.add(new Option(k,k));
  function draw(){
    const page=all[pick.value];
    by('lines').innerHTML=pick.value && page?'<h2>'+esc(page.title)+'</h2><div class="table-wrap"><table><thead><tr><th>阶段</th><th>人物</th><th>文案</th></tr></thead><tbody>'+
      page.lines.map(l=>'<tr><td>'+esc(l.phase)+'</td><td style="white-space:nowrap;color:#b5cfaf">'+esc(l.who)+'</td><td style="font-size:16px;line-height:1.85">'+esc(l.text)+'</td></tr>').join('')+'</tbody></table></div>':'未找到匹配文案';
  }
  function filter(){
    pick.replaceChildren();
    const needle=q.value.trim().toLowerCase();
    all.forEach((p,i)=>{
      if(kind.selectedIndex && kind.value!==p.group)return;
      if(JSON.stringify(p).toLowerCase().includes(needle))pick.add(new Option(p.title+' · '+p.lines.length+' 句',i));
    });
    const best=[...pick.options].find(o=>o.text.toLowerCase().includes(needle));
    if(best)pick.value=best.value;
    by('count').textContent=pick.length+' / '+all.length+' 篇';
    draw();
  }
  for(const [id,step] of [['prev',-1],['next',1]])by(id).onclick=()=>{
    if(!pick.length)return;
    pick.selectedIndex=(pick.selectedIndex+step+pick.length)%pick.length;
    draw();
  };
  kind.onchange=q.oninput=filter;pick.onchange=draw;filter();
  if(location.hash==='#scripts')document.querySelector('[data-tab="scripts"]').click();
})();
