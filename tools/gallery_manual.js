// Read the same definitions as battle and recruitment, without creating a save.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const tabs = id => document.querySelector('[data-tab="'+id+'"]');
  const guide=document.getElementById('role-guide');
  if(guide){
    for(const role of Object.values(TSG.ROLES)){
      const row=document.createElement('p');
      row.textContent=role.short+' · '+role.name+'　'+role.desc;
      guide.appendChild(row);
    }
    const tip=document.createElement('p');
    tip.textContent='军师是可任命的职位，智力影响计策伤害和回复量。总攻时，智力高于武力且达到 70 的将领普攻恢复 1 点 SP，90 起恢复 2 点，105 起恢复 3 点。';
    guide.appendChild(tip);
  }
  const plans = Object.values(TSG.SKILLS).sort((a,b)=>a.unlockLv-b.unlockLv);
  const targets = {enemy_one:'敌方单体',enemy_all:'敌方全体',ally_one:'我方单体',ally_all:'我方全体',all:'全场'};
  const types = {attack:'攻策',heal:'回复',shield:'防护',weather:'天候',confuse:'控制',assassinate:'奇袭',phys_skill:'武技',phys_all:'武技',rally:'鼓舞'};
  const category = s => types[s.type] || s.type;
  const gate = s => s.lakeBook ? '桃园旧渡 · 取得雁行图' : s.workshop ? '完成隆中机关房' : '';
  const fmt = n => n.toLocaleString('zh-CN');
  const cap = TSG.CONFIG.MAX_LEVEL;
  const select = (id, name, value) => el(id).add(new Option(name,value));
  tabs('plans').textContent += ' ('+plans.length+')';
  for (const type of new Set(plans.map(category))) select('plan-type',type,type);
  for (const [key,label] of Object.entries(targets)) select('plan-target',label,key);

  function renderPlans(){
    const q = el('plan-q').value.trim().toLowerCase();
    const type = el('plan-type').value, target = el('plan-target').value;
    const rows = plans.filter(s=>(!type || type===category(s)) && (!target || target===s.target)
      && (plans.some(p=>p.name===q) ? s.name===q : [s.name,s.id,s.desc,gate(s),category(s),targets[s.target]].join(' ').toLowerCase().includes(q)));
    el('plan-count').textContent = rows.length+' / '+plans.length+' 项';
    el('plan-rows').innerHTML = rows.map(s=>{
      const power = category(s)==='武技' ? '×'+s.power : s.type==='attack' ? s.power : '—';
      return '<tr><td>'+esc(s.name)+'</td><td>Lv.'+s.unlockLv+'</td><td>'+esc(category(s))+'</td><td>'+
        targets[s.target]+'</td><td>'+s.sp+'</td><td>'+power+'</td><td>'+esc(s.desc)+'</td><td>'+
        (gate(s)||'—')+'</td><td><button data-play="'+s.id+'">演示</button></td></tr>';
    }).join('') || '<tr><td colspan="9">未找到符合条件的计策</td></tr>';
  }
  el('plan-q').oninput = el('plan-type').onchange = el('plan-target').onchange = renderPlans;
  el('plan-rows').onclick = e => {
    const id=e.target.dataset.play;
    if(!id)return;
    tabs('fx').click();
    document.querySelector('#fx-list [data-fx="'+id+'"]').click();
    el('fx-reset').click();
    window.scrollTo(0,0);
  };

  for(const g of Object.values(TSG.GENERALS)) select('level-general',g.name,g.id);
  el('level-general').value='liubei';
  for(let lv=1;lv<=cap;lv+=10) select('level-band',lv+' 至 '+Math.min(cap,lv+9)+' 级',lv);
  function formation(f){
    const req=[f.minInt?'智力 ≥ '+f.minInt:'',TSG.GENERALS[f.requireStrategist]?.name,gate(f)].filter(Boolean);
    return esc(f.name)+(req.length?'<small>'+esc(req.join(' · '))+'</small>':'');
  }
  function renderLevels(){
    const g=TSG.GENERALS[el('level-general').value];
    const band=Number(el('level-band').value);
    let total=0, html='';
    for(let lv=1;lv<=cap;lv++){
      const need=TSG.nextExpFor(lv);
      const skills=plans.filter(s=>s.unlockLv===lv);
      const forms=Object.values(TSG.FORMATIONS).filter(f=>f.unlockLv===lv);
      const ranks=TSG.RANKS.filter(r=>r.reqLv===lv);
      if((!band || lv>=band && lv<band+10) && (!el('level-only').checked || skills.length || forms.length || ranks.length)){
        const sp=TSG.getMaxSP({id:g.id,int:g.int,lv});
        const links=skills.map(s=>'<span class="plan-link"><button data-plan="'+s.id+'">'+esc(s.name)+'</button>'+
          (gate(s)?'<small>'+gate(s)+'</small>':'')+'</span>').join('');
        html+='<tr><td>Lv.'+lv+'</td><td>'+(lv===cap?'满级':fmt(need))+'</td><td>'+fmt(total)+
          '</td><td>'+fmt(TSG.calcUnitMaxSoldiers(g,lv))+'</td><td>'+sp+'</td><td>'+(links||'—')+'</td><td>'+
          (forms.map(formation).join('<br>')||'—')+'</td><td>'+
          (ranks.map(r=>esc(r.name)+(r.cost?'<small>'+fmt(r.cost)+' 金 · 属性 +'+r.statBonus+' · 兵力 +'+Math.round(r.hpPct*100)+'%'+(r.critBonus?' · 暴击 +'+Math.round(r.critBonus*100)+'%':'')+(r.magicResist?' · 计抗 +5%':'')+'</small>':'')).join('')||'—')+'</td></tr>';
      }
      total+=need;
    }
    el('level-rows').innerHTML=html||'<tr><td colspan="8">该等级段没有新解锁内容</td></tr>';
  }
  el('level-general').onchange=el('level-only').onchange=el('level-band').onchange=renderLevels;
  el('level-rows').onclick=e=>{
    const s=TSG.SKILLS[e.target.dataset.plan];
    if(!s)return;
    el('plan-q').value=s.name;
    el('plan-type').value=el('plan-target').value='';
    renderPlans();
    tabs('plans').click();
    window.scrollTo(0,0);
  };
  renderPlans();
  renderLevels();
})();
