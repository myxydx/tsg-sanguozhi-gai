// 行囊、对话与军令共用一个原生模态层。输入不透传到画布。
(function(T){
  if(typeof document==='undefined'||!document.getElementById?.('camp')?.showModal)return;
  const J=T.Journey,C=T.Camp={},G=T.Game,B=T.Battle;
  const dialog=document.getElementById('camp'), heading=document.getElementById('campTitle');
  const root=document.getElementById('campBody'),tabs=document.getElementById('campTabs');
  const el=(tag,text,parent=root,cls='')=>{
    const node=document.createElement(tag);
    node.className=cls;node.textContent=text;parent.appendChild(node);return node;
  };
  const button=(title,fn,parent=root)=>{
    const b=el('button',title,parent);b.type='button';b.onclick=fn;return b;
  };
  const hint=text=>el('p',text,root,'subtle');
  const current=()=>G.state,book=()=>J.book(current());
  const close=()=>{dialog.close();G.canvas?.focus()};
  C.active=()=>dialog.open;
  C.pad=action=>{
    if(action==='cancel'){close();return}
    const code=({confirm:'KeyZ',up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'})[action];
    if(!code)return;
    const focused=document.activeElement;
    if(focused?.tagName==='INPUT'){
      if(focused.type==='number'&&['up','down'].includes(action)){
        if(action==='up')focused.stepUp();else focused.stepDown();
        focused.dispatchEvent(new Event('input'));return;
      }
      const next=root.querySelector('button:enabled,summary');
      (next||tabs.querySelector('[aria-pressed=true]')||document.getElementById('campClose')).focus();
      return;
    }
    focused?.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));
  };
  function show(title,body,solo=false){
    if(!dialog.open){
      Object.keys(G.heldKeys).forEach(k=>G.heldKeys[k]=false);G.padKeys={};
      const host=document.fullscreenElement;
      if(host&&host.tagName!=='CANVAS')host.appendChild(dialog);
      else document.body.appendChild(dialog);
      dialog.showModal();
    }
    heading.textContent=title;root.replaceChildren();tabs.replaceChildren();
    if(!solo)Object.keys(pages).forEach(k=>{
      const b=button(k,()=>page(k),tabs);b.setAttribute('aria-pressed',String(k===title));
    });
    body();root.scrollTop=0;
    const focus=root.querySelector('input:enabled,button:enabled,summary')||tabs.querySelector('[aria-pressed=true]')||document.getElementById('campClose');
    focus.focus({preventScroll:true});
  }
  const page=k=>show(k,pages[k]);
  document.getElementById('campClose').onclick=close;
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.target.tagName!=='INPUT'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyZ'].includes(e.code)){
      e.preventDefault();
      if(e.code==='KeyZ'){if(!e.repeat)e.target.click();return}
      const buttons=[...dialog.querySelectorAll('button:enabled,summary,input:enabled')].filter(b=>b.getClientRects().length);
      const delta=['ArrowUp','ArrowLeft'].includes(e.code)?-1:1;
      buttons[(buttons.indexOf(e.target)+delta+buttons.length)%buttons.length]?.focus();
    }
    if(e.target.tagName!=='INPUT'&&['KeyL','KeyJ','KeyX'].includes(e.code))close();
  });
  dialog.addEventListener('close',()=>{ if(!dialog.open&&C.back){let fn=C.back;C.back=null;fn()} });
  const toggle=()=>{if(!current()||G.transition){G.toast('进入征程后可查看行囊');return}
    if(G.scene==='title'||G.scene==='loadMenu'){G.toast('进入征程后可查看行囊');return}
    if(G.scene==='victory')C.ending();else page(G.chronicleOpen?'将录':G.scene==='battle'?'军报':'见闻')};
  document.getElementById('btnCamp').onclick=toggle;
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyJ'&&!dialog.open&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&
       !T.DebugConsole?.isOpen?.()){e.preventDefault();toggle()}
  });
  function field(){
    const s=current(),b=book();
    el('h3','沿途听闻');
    if(!b.notes.length)hint('在酒馆打听过的消息会记在这里。');
    b.notes.forEach(n=>{
      const done=n.tag?(s.completedBranches||[]).includes(n.tag):n.boxes?.length&&n.boxes.every(id=>s.openedTreasures?.[id]);
      el(done?'s':'p',T.TOWNS[n.town]?.name+' · '+n.speaker+'　'+n.text);
    });
    const blocked=Object.keys(T.TOWNS).filter(id=>b.visits[id]||s.visitedTowns?.[id]).map(id=>{
      const road=T.getFastTravelUnlockStatus(s,id);
      return !road.unlocked?T.TOWNS[id].name+' · '+road.reason:
        s.townOwners[id]!==s.factionId?T.TOWNS[id].name+' · 城池不在我军治下':null;
    }).filter(Boolean);
    if(blocked.length){
      const roads=el('details','');el('summary','未通驿路 · '+blocked.length,roads);
      blocked.forEach(t=>el('p',t,roads));
    }
    el('h3','再访');
    Object.keys(b.visits).forEach(id=>{
      const town=T.TOWNS[id];if(!town)return;
      const todo=J.todo(s,town);if(todo)el('p',town.name+'　'+todo);
    });
    button(b.still?'恢复场景动态':'减少场景动态',()=>{b.still=!b.still;page('见闻')});
  }
  function atlas(){
    const s=current(),b=book(),w=T.WorldScene;
    if(G.scene!=='world'){hint('回到世界地图后可在走过的区域插旗。');return}
    hint('点击已探索区域插旗。金色为当前位置，粉色为稍后来。');
    const cv=el('canvas','已探索地图');cv.width=T.MAP_WIDTH;cv.height=T.MAP_HEIGHT;
    const steps=Object.keys(b.steps||{}).map(key=>key.split(',').map(Number));
    const known=new Set();
    for(const [x,y] of steps)for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++)if(y+j>=0&&y+j<cv.height&&x+i>=0&&x+i<cv.width)known.add((y+j)*cv.width+x+i);
    const c=cv.getContext('2d');
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){
      if(!known.has(y*cv.width+x))continue;
      const ch=T.getTile(x,y);
      c.fillStyle=({'=':'#dbb97a','~':'#5d97a2','^':'#594838','T':'#38634b'})[ch]||'#839562';
      c.fillRect(x,y,1,1);
    }
    cv.className='atlas';
    const terrain=document.createElement('canvas');
    terrain.width=cv.width;terrain.height=cv.height;
    terrain.getContext('2d').drawImage(cv,0,0);
    function repaint(){
      c.clearRect(0,0,cv.width,cv.height);c.drawImage(terrain,0,0);
      status.textContent=b.pin?'标记位置　'+b.pin.x+'，'+b.pin.y:'暂无标记';
    c.fillStyle='#ffd051';c.fillRect(s.playerX-2,s.playerY-2,5,5);
    if(b.pin){c.fillStyle='#ff90d8';c.fillRect(b.pin.x-2,b.pin.y-2,5,5)}
    }
    cv.onclick=e=>{
      const x=Math.floor(e.offsetX*cv.width/cv.clientWidth),y=Math.floor(e.offsetY*cv.height/cv.clientHeight);
      if(!known.has(y*cv.width+x)){status.textContent='此处尚未探索';return}
      b.pin={x,y};repaint();
    };
    const status=hint('');repaint();
    button('标记脚下',()=>{b.pin={x:s.playerX,y:s.playerY};repaint()});
    button('撤旗',()=>{delete b.pin;repaint()});
  }
  function records(){
    const s=current(),b=book();
    const find=el('input','');find.placeholder='查姓名或表字，例如玄德、孔明';find.setAttribute('aria-label','查找已见人物');
    const list=el('div','');
    const members=new Set(s.party.concat(s.reserves).map(u=>u.id)),historyById=new Map();
    for(const r of b.reports||[]){
      if(!Array.isArray(r?.actors))continue;
      for(const id of new Set(r.actors)){
        if(!historyById.has(id))historyById.set(id,[]);
        historyById.get(id).push(r);
      }
    }
    function draw(){
      list.replaceChildren();
      const q=find.value.trim();
      T.RosterCatalog.getAll().filter(u=>
        (T.Roster.isUnlocked(s,u.id)||members.has(u.id)||b.people[u.id])&&
        (u.name.includes(q)||(u.courtesy||'').includes(q))
      ).forEach(u=>{
        const det=el('details','',list);
        el('summary',u.name+'　'+(u.courtesy||''),det);
        det.addEventListener('toggle',()=>{
        if(!det.open||det.dataset.ready)return;
        det.dataset.ready='1';
        el('p',u.bioLong||u.bio||u.bioShort||'尚无传记',det,'lifeBody');
        if(u.histQuote){
          el('h4','史料摘编 · '+u.source,det);
          el('p',u.histQuote,det,'lifeBody');
        }
        if(u.historianNote)el('p','史官简评　'+u.historianNote,det,'historianNote');
        if(T.characterNotes[u.id])el('p','人物札记 · '+T.characterNotes[u.id],det);
        const battles=historyById.get(u.id)||[];
        if(battles.length){
          const history=el('details','',det);
          el('summary','战役经历 · '+battles.length,history);
          battles.forEach(r=>{
            const label=[T.TOWNS[r.town]?.name||'旧战场',
              ({won:'胜',lost:'败',fled:'撤军'})[r.result],r.turn!=null?r.turn+' 回合':'',r.form
            ].filter(Boolean).join(' · ');
            if(Array.isArray(r.log))button(label,()=>{
              const scroll=root.scrollTop,children=[...root.childNodes],trigger=document.activeElement;
              show(label,()=>{
                button('返回将录',()=>{
                  show('将录',()=>root.replaceChildren(...children));
                  root.scrollTop=scroll;trigger?.focus({preventScroll:true});
                });reports(r.log);
              });
            },history);
            else el('p',label+'（摘要）',history);
          });
        }
        const stats=s.unitStats?.[u.id];
        if(stats)el('p','随军战绩 · 出战 '+(stats.battles||0)+' 次　击退 '+(stats.kills||0)+' 将　伤敌 '+(stats.dmgDealt||0),det);
        if(T.isSpeakerDeceased?.(u.name,s))el('p','已故 · 事迹留存于此',det);
        el('p','本局 · '+(b.people[u.id]?.map(x=>'第'+x.chapter+'章 '+x.where).join('，')||'未记'),det,'subtle');
        });
      });
      if(!list.children.length)el('p','已见人物中没有匹配项。',list);
    }
    find.oninput=draw;draw();
  }
  function stores(){
    const bag=current().gearBag||[], groups=new Map();
    bag.forEach((item,i)=>{
      const key=Object.keys(item).some(k=>!['id','plus','locked'].includes(k))?'single'+i:item.id+'+'+(item.plus||0);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(item);
    });
    hint('展开同类装备可锁定单件。锁定跟随装备，普通出售也会受保护。');
    for(const items of groups.values()){
      const d=el('details',''),item=items[0];
      el('summary',(T.ITEMS[item.id]?.name||item.id)+' +'+(item.plus||0)+'　× '+items.length,d);
      items.forEach((g,i)=>{
        const btn=button('',()=>{g.locked=!g.locked;label()},d);
        function label(){btn.textContent='第 '+(i+1)+' 件 · '+(g.locked?'已锁定，点击解锁':'锁定')}
        label();
      });
    }
  }
  C.arrange=()=>page('编队');
  function arrange(s){
    const party=s.party,st=party.find(u=>u.id===s.strategistId)||party[0];
    const form=T.getEffectiveFormation(s);
    function refresh(){
      const scroll=root.scrollTop,expanded=bench?.open;
      const row=document.activeElement?.closest('.troopRow'),label=document.activeElement?.textContent;
      const advisor=party.find(u=>u.id===s.strategistId&&u.soldiers>0)||party.find(u=>u.soldiers>0)||party[0];
      s.strategistId=advisor.id;s.sp=Math.min(s.sp,T.getMaxSP(advisor,s));
      s.formation=T.getEffectiveFormation(s).id;C.arrange();
      const nextBench=root.querySelector('details');
      if(expanded&&nextBench)nextBench.open=true;
      const nextRow=[...root.querySelectorAll('.troopRow')].find(n=>n.dataset.unit&&n.dataset.unit===row?.dataset.unit);
      const choices=[...(nextRow?.querySelectorAll('button:enabled')||[])];
      (choices.find(n=>n.textContent===label)||choices[0]||nextBench?.querySelector('summary'))?.focus({preventScroll:true});
      root.scrollTop=scroll;
    }
    const nav=el('div','',root,'teamNav');
    function jump(label,node){
      button(label,()=>{
        if(node.tagName==='DETAILS')node.open=true;
        root.scrollTop+=node.getBoundingClientRect().top-nav.getBoundingClientRect().bottom-6;
      },nav);
    }
    const front=el('h3','出阵　'+party.length+' / 5　·　'+form.name+'　·　策力 '+s.sp+'/'+T.getMaxSP(st,s));
    jump('队伍',front);
    let bench;
    hint('首位领军。调整位置后立即生效。攻防百分比按当前位置计算。');
    party.forEach((u,i)=>{
      const row=el('div','',root,'troopRow');
      row.dataset.unit=u.id;
      el('b',i+1,row,'seat');
      el('strong',T.TROOP_TYPES[u.troopType]?.name||'步兵',row,'troopKind');
      const bio=el('div','',row,'unitInfo');
      el('b',u.name+(i?'':' · 大将')+(u===st?' · 军师':''),bio);
      el('small',(T.RANKS?.[u.rank||0]?.name||'')+'　'+u.soldiers+'/'+u.maxSoldiers+' 兵',bio);
      const hp=el('progress','',bio);
      hp.max=u.maxSoldiers;hp.value=u.soldiers;hp.setAttribute('aria-label',u.name+'兵力');
      el('small',T.positionText(form.slotAtk[i],form.slotDef[i]),row,'modifier');
      const actions=el('div','',row,'unitActions');
      const place=j=>{[party[j],party[i]]=[party[i],party[j]];refresh()};
      if(i)button('领军',()=>place(0),actions);
      if(i>1)button('上移',()=>place(i-1),actions);
      if(i<party.length-1)button('下移',()=>place(i+1),actions);
      if(st!==u)button('任军师',()=>{s.strategistId=u.id;refresh()},actions).disabled=u.soldiers<=0;
      const next=T.RANKS?.[(u.rank||0)+1];
      if(G.scene==='town'&&next&&u.lv>=next.reqLv)button('晋升'+next.name+' · '+next.cost+'金',()=>{
        T.promoteGeneral(u,s);refresh()
      },actions).disabled=s.gold<next.cost;
      if(G.scene==='town'&&party.length>1)button('待命',()=>{
        s.reserves.push(...party.splice(i,1));refresh()
      },actions).disabled=!party.some(v=>v!==u&&v.soldiers>0);
    });
    if(G.scene==='town'&&s.reserves.length){
      const det=el('details','');bench=det;el('summary','候补 · '+s.reserves.length+' 人',det);
      s.reserves.forEach((u,i)=>{
        const governor=Object.values(s.governors||{}).includes(u.id);
        button(u.name+(governor?' · 任职中':' · 出阵'),()=>{
          party.push(...s.reserves.splice(i,1));refresh()
        },det).disabled=governor||party.length>=5;
      });
    }
    if(G.scene==='world')button('查看队伍详情',()=>{close();T.WorldScene.mode='status';T.WorldScene.statusIdx=0;T.WorldScene.statusSwapIdx=null});
    jump('阵法',el('h3','阵法'));
    if(bench)jump('候补',bench);
    const short=party.length<(T.FORMATION_MIN_PARTY||5);
    if(short)hint('出阵不足 '+(T.FORMATION_MIN_PARTY||5)+' 人，暂用散开阵。');
    // 右侧为前军。鹤翼一、五位前出，鱼鳞三位居前，锋矢按攻势递减。
    const plans={
      heyi:[[86,12],[50,31],[14,50],[50,69],[86,88]],
      yulin:[[14,12],[50,31],[86,50],[50,69],[14,88]],
      fengshi:[[88,50],[64,30],[50,70],[30,12],[12,88]],
      bagua:[[84,16],[16,16],[50,50],[16,84],[84,84]],
      yanxing:[[86,10],[68,30],[50,50],[32,70],[14,90]]
    };
    for(const id of T.FORMATION_ORDER){
      const f=T.FORMATIONS[id];if(!f||f.lakeBook&&!s.reedLake?.book)continue;
      const gate=T.canUseFormation(s,id),cost=T.formationCost(f);
      const row=el('div','',root,'troopRow');
      const plan=el('div','',row,'formationPlan');
      plan.setAttribute('aria-label',f.name+'站位示意，右方为前');
      plan.setAttribute('role','img');
      for(let j=0;j<5;j++){
        const mark=el('b',j+1,plan);
        const [x,y]=plans[id]?.[j]||[50,10+j*20];
        mark.style.left=x+'%';mark.style.top=y+'%';
        mark.title=T.positionText(f.slotAtk[j],f.slotDef[j]);
      }
      const info=el('div','',row,'formationInfo');
      button(f.name+(form.id===id?' · 当前':' · '+cost+' SP'),()=>{
        const r=T.castFormation(s,f);if(r.ok)refresh();else hint(r.reason)
      },info).disabled=!gate.ok||cost>s.sp||form.id===id;
      el('small','前军向右 →　'+f.desc,info);
      if(!gate.ok){if(!short||!gate.reason.includes('出阵不足'))el('span',gate.reason,info);continue}
      const grid=el('div','',row,'slotGrid');
      f.slotAtk.forEach((atk,i)=>el('div',(i+1)+'位\n'+T.positionText(atk,f.slotDef[i]).replace(' ','\n'),grid));
    }
    el('h3','常用阵容');
  }
  function teams(){
    const s=current(),b=book();
    if(!['world','town'].includes(G.scene)||G.settingsOpen||G.chronicleOpen||G.storyEpitaphQueue?.length||G.transition||G.banterQueue?.length||T.CutscenePlayer.isActive()||
        (G.scene==='world'?!['menu','explore','status'].includes(T.WorldScene.mode)||T.WorldScene.moving:
        !(T.TownWalkScene.mode==='explore'||T.TownWalkScene.mode==='service'&&T.TownScene.mode==='menu')||T.TownWalkScene.moving||T.TownWalkScene.workshop||T.TownWalkScene.lake)){
      hint('请回到城内街道或世界地图，停步后整队。');return;
    }
    arrange(s);
    hint('保存出阵顺序、军师与阵型，不自动更换装备。');
    for(let i=0;i<2;i++){
      const preset=b.squads[i];
      el('h3','第'+(i+1)+'队');
      button('记下当前阵容',()=>{
        if(preset&&!confirm('覆盖这套阵容？'))return;
        b.squads[i]={ids:s.party.map(g=>g.id),sid:s.strategistId,form:T.getEffectiveFormation(s).id};page('编队');
      });
      if(!preset)continue;
      if(!Array.isArray(preset.ids)||!preset.ids.length||preset.ids.length>T.CONFIG.MAX_PARTY||
         new Set(preset.ids).size!==preset.ids.length||!T.FORMATIONS[preset.form]){
        hint('阵容记录不完整，请重新保存');continue;
      }
      const all=s.party.concat(s.reserves),party=preset.ids.map(id=>all.find(u=>u.id===id));
      const missing=preset.ids.filter((id,j)=>!party[j]||Object.values(s.governors||{}).includes(id)||T.isSpeakerDeceased?.(T.GENERALS[id]?.name,s));
      el('p',preset.ids.map(id=>(id===preset.sid?'★':'')+(T.GENERALS[id]?.name||id)).join('　')+' · '+(T.FORMATIONS[preset.form]?.name||'未知'));
      if(missing.length){hint('离队或任职中：'+missing.map(id=>T.GENERALS[id]?.name||id).join('、'));continue}
      if(G.scene==='world'&&(s.party.length!==party.length||party.some(u=>!s.party.includes(u)))){
        hint('涉及候补调动，请回城后采用。');continue;
      }
      const trial={...s,party,strategistId:preset.sid,formation:preset.form};
      const st=party.find(g=>g.id===preset.sid);
      if(!st||st.soldiers<=0||T.getEffectiveFormation(trial).id!==preset.form){
        hint('请检查军师、兵力和阵型条件');continue;
      }
      button('采用本队',()=>{
        const cost=preset.form===T.getEffectiveFormation(s).id?0:T.formationCost(T.FORMATIONS[preset.form]);
        if(Math.min(s.sp,T.getMaxSP(st,trial))<cost){hint('变阵需要 '+cost+' SP');return}
        if(!confirm('采用这套阵容？变阵消耗 '+cost+' 点策力，余量受新军师上限限制。'))return;
        s.sp=Math.min(s.sp,T.getMaxSP(st,trial))-cost;
        s.reserves=all.filter(u=>!party.includes(u));s.party=party;s.strategistId=preset.sid;s.formation=preset.form;
        close();
      });
    }
  }
  function afterword(){
    const s=current(),b=book(),other=G.getHappyEndingSummary(s).isIf;
    el('h3',other?'长安来信':'故乡旧事');
    const epilogues={
      jianyon:['简雍回涿郡说起当年，最爱讲桃园那坛酒。听客问他喝了几碗，他只笑，不肯答。','他带着两车绢帛出长安。回来时车上只剩一卷契书，约定来年春天重开边市。'],
      lvbu:['并州牧场里，孩子们跟他学骑马。头一课是下马，挨个查看马蹄里有没有碎石。','关中新骑第一次列队，他没叫人取戟，只让他们在马上接过一碗水，跑到对岸。'],
      yuanshao:['他在官渡河边立了几块无名碑。旧部家人来认领时，他亲手在碑上添了一笔又一笔。','官渡重修，他拆了旧营寨，把木料都给了渡工。第一艘新船下水，载的是两岸赶集的人。'],
      zhangliao:['合肥渡头不再设卡。每逢涨水，他仍带着一队老卒，沿河寻找没能靠岸的船。','他领兵护粮过潼关。最后一辆车进了仓，他才解下腰刀，坐在石阶上吃了碗热面。'],
      chengong:['陈宫回乡收徒，让学生先去田边听两家人争水，回来再讲一个理字。','长安重编户籍，他在册尾留了许多空页。战乱里失散的人，往后总有回来的一天。'],
      liubei:['涿郡的集上，有人认出卖草鞋的老人。老人只问，今年各家可还有人没回？','长安开仓那日，他让领粮的人照户画押。没带户籍的流民，由他自己作保。'],
      guanyu:['解县故人送来新盐。他包成小份，托驿卒分送沿路收留过军士的人家。','渭水上第一船新粟到岸，他把护粮的快马换成了拉纤的壮牛。'],
      zhangfei:['桃园第一坛酒开封时，他没催人落座。村口还有一辆归乡的牛车。','灞桥修好那天，他立在桥头，吆喝着让挑担的乡亲先过，骑马的都下马。'],
      zhaoyun:['巡边归来，他总在最后一座亭舍多歇一夜，等落在后头的行人。','送完最后一户流民，他才牵马进长安。马背上睡着两个走累的孩子。'],
      zhugeliang:['草庐里摊着当年的行军图。他把沿路的水井一口口抄下来，留给过客。','郑白二渠重开。他把军中算粮的旧册翻过来，背面记满各村轮灌的日子。']
    };
    for(const row of G.getHappyEndingSummary(s).cast){
      const tale=epilogues[row.general.id];
      if(tale)el('p',row.name+' · '+tale[Number(other)]);
    }
    const tales={
      taoyuan:other?'村里又开了一坛酒，给远来的长安客。':b.bowls?'老者每年都给桃树修枝。树下的三只碗一直留着。':'老者把桃核埋在路边。如今村口多了一排桃树。',
      guangzong:'东墙根的种粮发了芽，第二年，农妇还给邻家分了一袋。',
      chibi:'老渔翁修好了渡船，把当年系缆的石桩留给了徒弟。',
      zhuojun:b.locals.zhuojun!=='行商'?'长老重修了西行的路碑，叫迷路的孩子认准上头的桃花。':other?'行商从长安捎回绢帛，铺里挂起了新幌子。':'行商卸下了鞍袋，回乡开了间车马铺。',
      hanzhong:'雪又封了栈道，山寨老卒学会拿草绳缠紧车轮。'
    };
    const met=Object.keys(tales).filter(id=>b.locals[id]).slice(0,3);
    for(const id of met)el('p',T.TOWNS[id].name+' · '+b.locals[id]+'　'+tales[id]);
    if(!met.length)hint('本局未收到沿途乡亲的来信。');
    const left=Object.values(T.BRANCHES).filter(x=>!s.completedBranches?.includes(x.id)).map(x=>T.TOWNS[x.triggerTown].name+' · 问问史官');
    for(const id of ['luoyang','longzhong_v','hanzhong'])if(!s.workshops?.[id])left.push(T.TOWNS[id].name+' · 寻石灯');
    if(!s.reedLake?.sword||!s.reedLake?.friend||!s.reedLake?.fruit)left.push('桃园村 · 再访旧渡');
    el('h3',left.length?'未尽之事':'行旅纪念 · 四方足迹已齐');left.forEach(x=>el('p',x));
  }
  let read=new Set(),fast=false;
  try{read=new Set(JSON.parse(localStorage.getItem('tsg_read_v1')||'[]'))}catch{}
  let previous=null,previousText,previousSpeaker,previousScene,previousChapter,previousBeat,activeKey='',since=0,known=false;
  function remember(s,l){
    if(!l?.text||!s)return;
    const lines=J.book(s).lines;
    lines.push({speaker:l.speaker||'旁白',text:l.text});
    if(lines.length>80)lines.shift();
  }
  C.record=l=>remember(current(),l);
  C.choice=label=>remember(current(),{speaker:'抉择',text:label});
  function historyPage(){
    if(T.Save.isCleared())button(fast?'关闭已读快进':'开启已读快进',()=>{fast=!fast;page('回看')});
    else hint('通关一次后，可开启已读快进。');
    book().lines.slice().reverse().forEach(l=>el('p',l.speaker+'　'+l.text));
  }
  C.tick=function(){
    if(dialog.open||G.transition||G.settingsOpen||G.chronicleOpen||G.storyEpitaphQueue?.length||!G.state)return;
    if(C.state!==G.state){C.state=G.state;previous=null;fast=false;C.salute=null}
    const s=G.state,cp=T.CutscenePlayer,tw=T.TownWalkScene,w=T.WorldScene;
    const scene=G.scene;
    if(scene==='world'){
      const b=book(),pos=s.playerX+','+s.playerY;
      if(b.last!==pos){
        b.last=pos;b.steps=b.steps||{};
        b.steps[pos]=1;
      }
    }
    if(scene==='victory'&&!C.epilogueShown){
      document.getElementById('btnCamp').textContent='故人 · 余卷';C.epilogueShown=true;
    }else if(scene!=='victory'&&C.epilogueShown){
      document.getElementById('btnCamp').textContent='行囊';C.epilogueShown=false;
    }
    const talk=scene==='town'?tw:scene==='world'?w:scene==='dungeon'?T.DungeonScene:null;
    const beat=cp.isActive()?cp.getCurrentBeat():null;
    const l=beat||G.banterQueue?.[0]||(scene==='battle'&&B.phase==='openDialogue'?B.openDialogueQueue[B.openDialogueIdx]:
      talk?.mode==='dialog'?talk.dialogQueue?.[0]:null);
    if(G.choiceInfo||scene==='strategicChoice')fast=false;
    if(!l||!l.text||G.choiceInfo||scene==='strategicChoice'){previous=null;return}
    const beatId=beat?cp.currentScene.id:'';
    if(l!==previous||l.text!==previousText||l.speaker!==previousSpeaker||scene!==previousScene||s.chapterIdx!==previousChapter||beatId!==previousBeat){
      previousText=l.text;previousSpeaker=l.speaker;previousScene=scene;previousChapter=s.chapterIdx;previousBeat=beatId;
      const k=JSON.stringify([scene,s.chapterIdx,beatId,l.speaker,l.text]);
      previous=l;activeKey=k;since=performance.now();known=read.has(k);
      if(!known)fast=false;
      remember(s,l);
      if(beat&&l.speaker==='姜维'&&l.text.includes('此旗不倒')&&s.party.some(g=>g.id==='jiangwei')&&!book().still)C.salute=since;
    }
    if(fast&&known&&performance.now()-since>200&&!l.options&&!l.choice){
      since=performance.now();
      if(beat)cp.advance();
      else if(G.banterQueue?.length)G.advanceBanterOverlay();
      else if(talk?.mode==='dialog')talk.handleKey('confirm');
      else if(B.phase==='openDialogue')B.advanceOpenDialogue();
    }
  };
  C.read=function(){
    if(previous&&!read.has(activeKey)){
      read.add(activeKey);
      try{if(!T.StageTest?.active)localStorage.setItem('tsg_read_v1',JSON.stringify([...read].slice(-2200)))}catch{}
    }
    C.salute=null;
  };
  C.draw=function(c){
    const a=(performance.now()-C.salute)/1500;
    if(!C.salute||a>1||!T.CutscenePlayer.isActive())return;
    c.save();c.fillStyle='#1d1722';c.fillRect(388,285,184,74);
    const h=Math.round(22*Math.min(a*2,1));
    T.Renderer.drawPlayerSprite(c,462,290,'down',0,'#165a66',T.GENERALS.jiangwei,false);
    c.fillStyle='#efd9a0';c.fillRect(458,306+h,Math.max(4,40-h*2),6);
    T.Renderer.drawText(c,a<.5?'收起军令':'整冠，肃立',480,334,'#f8dfa3',14,'center');
    c.restore();
  };
  function reports(archive){
    const s=current();
    if(!archive){
      const cash=book().ledger?.[s.chapterIdx];
      const detail=el('details','');
      el('summary','本章入 '+(cash?.income||0)+' 金 · 支 '+(cash?.cost||0)+' 金 · 现有 '+s.gold+' 金',detail);
      el('p','军资充足时，野战和碾压所得金钱递减。',detail);
      for(const [name,value] of Object.entries(cash?.by||{}))el('p',name+'　'+(value>0?'+':'')+value,detail);
    }
    const logs=archive||(G.scene==='battle'?B.battleLog:book().lastLog);
    if(!logs?.length)hint('尚无战报');
    const turns=new Map();
    for(const text of logs||[]){
      if(typeof text!=='string')continue;
      const n=text.match(/^\[T(\d+)\]/)?.[1]||'序';
      if(!turns.has(n))turns.set(n,[]);
      turns.get(n).push(text.replace(/^\[T\d+\] /,''));
    }
    // 仅合并本回合有对应伤害的起手，保留闪避、反击及原始存档。
    const windup=new RegExp('^(.+?) (?:'+Object.values(T.attackCues).join('|')+') (.+?)！$');
    for(const [turn,lines] of turns){
      const pending=new Map(),skip=new Set();
      lines.forEach((line,i)=>{
        const start=line.match(windup);
        if(start)pending.set(start[1]+' 攻击 '+start[2],i);
        const hit=line.replace(/^会心一击！/,'').split('，造成 ')[0];
        if(line.includes('，造成 ')&&pending.has(hit)){skip.add(pending.get(hit));pending.delete(hit)}
      });
      turns.set(turn,lines.filter((_,i)=>!skip.has(i)));
    }
    const links=el('div',''),marks=new Map();
    for(const [title,re] of [['首领变阵',/敌[军将]变阵/],['首次减员',/败退|溃散逃离/],['复苏',/重返战场/]]){
      const found=[...turns].find(([,lines])=>lines.some(t=>re.test(t)));
      if(found)button(title+' · '+found[0],()=>{
        const d=marks.get(found[0]);d.open=true;
        [...d.querySelectorAll('p')].find(p=>re.test(p.textContent)).scrollIntoView({block:'center'});
      },links);
    }
    const latest=[...turns.keys()].pop();
    for(const [n,lines] of [...turns].reverse()){
      const det=el('details','');det.open=n===latest;
      marks.set(n,det);
      el('summary','第 '+n+' 回合　·　'+lines.length+' 条',det);
      lines.forEach(l=>el('p',l,det));
    }
    el('h3','见过的变阵');
    Object.entries(book().bosses).forEach(([id,text])=>el('p',(T.GENERALS[id]?.name||id)+' · '+text));
  }
  const pages={'见闻':field,'回看':historyPage,'插旗':atlas,'将录':records,'军械':stores,'编队':teams,'军报':reports};
  C.log=()=>page('军报');
  C.ending=()=>show('故人 · 余卷',afterword);
  function target(o){
    const item=T.ITEMS[o.itemId];
    if(o.kind==='attack'&&o.targetIdx>=0||o.skill?.target==='enemy_one'||item?.effect==='armorBreak')return B.enemies[o.targetIdx]||null;
    if(o.skill?.target==='ally_one'||['heal','decoy','revive'].includes(item?.effect))return B.state.party[o.targetIdx]||null;
  }
  function issues(orders){
    let sp=B.state.sp;const bag={...B.state.items};
    return orders.map(o=>{
      if(!o)return '待下令';
      const t=target(o);
      if(t===null||t&&(T.ITEMS[o.itemId]?.effect==='revive'?t.soldiers>0:t.soldiers<=0))return '目标失效';
      if(o.skill){
        const cost=B.getSkillCost(o.skill);
        if(cost>sp)return '策力不足';
        sp-=cost;
      }
      if(o.itemId){
        if(!(bag[o.itemId]>0))return '道具不足';
        bag[o.itemId]--;
      }
      return '';
    });
  }
  C.repeat=function(){
    if(!B.isManualMode()||!B.lastRoundOrders.length)return false;
    const proposed=B.aliveAllies().map(u=>B.lastRoundOrders.find(o=>o.unit===u)||null);
    const invalid=issues(proposed);
    if(proposed.length&&!invalid.some(Boolean)){
      B.manualOrders=proposed.map(o=>({...o}));B.orderIdx=proposed.length;B.launchManualRound();
    }else C.plan(proposed.map((o,i)=>invalid[i]?null:o),invalid);
    return true;
  };
  C.plan=function(orders,errors){
    const alive=B.aliveAllies();
    orders=alive.map((u,i)=>(orders||B.manualOrders)[i]||null);
    const invalid=errors||issues(orders);
    const sorted=B.sortOrders(orders.filter(Boolean));
    const original=B.manualOrders.slice(),cursor=B.orderIdx;
    B.phase='command';
    C.back=()=>{
      B.manualOrders=original;B.orderIdx=Math.min(cursor,alive.length-1);
      if(cursor>=alive.length)B.manualOrders[B.orderIdx]=null;
    };
    show('本回合军令',()=>{
      hint('数字为我方预计出手顺序。点武将改令，其他有效指令保留。');
      const launch=button('确认出击',()=>{
        C.back=null;close();B.manualOrders=orders;B.orderIdx=alive.length;B.launchManualRound();
      });
      launch.disabled=invalid.some(Boolean);
      alive.forEach((unit,i)=>{
        const o=orders[i],to=o&&target(o);
        const label=invalid[i]||o.skill?.name||T.ITEMS[o.itemId]?.name||({attack:'攻击',defend:'防御'})[o.kind]||o.kind;
        const btn=button((o?sorted.indexOf(o)+1:'—')+'　'+unit.name+'　'+label+(to?' → '+to.name:''),()=>{
          C.back=null;close();B.manualOrders=orders.slice();B.manualOrders[i]=null;
          B.orderIdx=i;B.cmdIdx=0;B.phase='command';
        });
        btn.className=invalid[i]?'order invalid':'order';
      });
    },true);
    if(launchable())root.querySelector('button').focus();
    else root.querySelector('.invalid')?.focus();
    function launchable(){return !invalid.some(Boolean)}
  };
  C.placed=function(){
    const idx=B.aliveAllies().findIndex((u,i)=>!B.manualOrders[i]);
    B.phase='command';B.cmdIdx=0;
    if(idx<0){B.orderIdx=B.aliveAllies().length;if(issues(B.manualOrders).some(Boolean))C.plan();else B.launchManualRound()}
    else B.orderIdx=idx;
  };
  C.invite=function(t,room){
    const s=t.state,g=T.GENERALS[room.id];
    show(room.name,()=>{
      const cv=el('canvas',room.name);cv.width=384;cv.height=112;
      const c=cv.getContext('2d'),box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
      c.imageSmoothingEnabled=false;
      const hue=g.id==='wangping'?'#943934':g.id==='yangyi'?'#36596a':'#31584e';
      box(0,0,384,112,'#24171b');
      for(let i=0;i<18;i++)box(i*22,4,20,63,'#563225');
      for(let j=0;j<6;j++)box(0,68+j*8,384,7,j%2?'#694737':'#704c39');
      box(75,74,234,32,'#d0a666');box(78,76,228,28,hue);
      for(const x of [42,342]){
        box(x-32,14,64,47,'#2d1b19');
        if(g.id==='wangping'){
          for(let j=-2;j<=2;j++){
            const p=x+j*11;
            box(p-1,23,3,37,'#ac6836');box(p-3,20,7,8,'#84959f');
            box(p-1,16,3,10,'#e6dfc2');box(p-4,29,9,3,'#ac3826');
          }
          box(x-32,43,64,5,'#895332');
        }else if(g.id==='yangyi'){
          for(const [a,b] of [[-24,41],[0,41],[-12,23]]){
            box(x+a+7,b-4,8,4,'#c59759');box(x+a+4,b,14,4,'#ebc987');
            box(x+a,b+4,22,14,'#b38143');box(x+a+2,b+4,18,11,'#dcaf65');
            box(x+a+9,b,3,18,'#805433');
          }
        }else{
          for(let i=0;i<9;i++)box(x-28+i*6,19,4,37,i%3?'#d2ae73':'#a54738');
        box(x-32,34,64,4,'#764932');
        }
      }
      for(const x of [86,298]){
        box(x-2,0,4,43,'#201015');box(x-8,17,16,19,'#b94d31');box(x-4,18,8,17,'#ffd578');
      }
      // 背屏、案面与两侧陈设呼应，人物站位沿用原坐标。
      for(let i=0;i<3;i++){
        const x=138+37*i;
        box(x,6,34,56,'#d3ba8b');box(x+2,8,30,52,hue);
        if(room.decor==='arms'){
          box(x+2,8,30,52,'#3b2220');
          box(x+4,10,26,38,'#b83b2a');
          for(let j=0;j<6;j++)box(x+4+j*2,48+j*2,26-j*4,2,'#b83b2a');
          box(x+2,8,30,2,'#dbb463');
          T.Renderer.drawText(c,['漢','軍','漢'][i],x+17,20,'#ffdda1',17,'center',true);
        }else{
          for(let j=0;j<4;j++)box(x+5+j*7,10,1,48,'#23171566');
          for(let j=0;j<5;j++)box(x+3,12+j*11,28,1,'#23171566');
        }
      }
      box(151,69,82,20,'#392021');box(154,70,76,14,'#986037');
      box(151,84,82,2,'#ce9751');
      if(room.decor==='grain'){
        box(158,71,66,12,'#dfc08a');
        for(let i=0;i<5;i++)box(162+i*4,73,2,8,'#a72d20');
        for(let i=0;i<3;i++)box(186,73+i*3,10,2,'#362623');
        for(let i=0;i<4;i++)box(203+i*4,73,2,8,'#a72d20');
      }else if(room.decor==='records'){
        for(let i=0;i<11;i++)box(161+i*4,68,3,15,i%2?'#dbb675':'#f5d29a');
        for(const y of [70,79])box(161,y,43,1,'#66432a');
        box(211,72,13,9,'#342923');box(214,74,7,4,'#151311');
        box(206,65,2,16,'#edc679');
      }else{
        box(165,71,53,12,'#e8c185');
        for(let i=0;i<6;i++)box(171+i*7,73+i%3*2,6,2,'#6f5940');
        box(193,72,3,4,'#b83b2a');
      }
      c.save();c.scale(2,2);
      T.Sprites.drawOverworld(c,s.party[0],'right',0,42,16,1,{});
      T.Sprites.drawOverworld(c,g,'left',0,118,16,1,{});c.restore();
      el('h3',g.name+'　武 '+g.str+'　智 '+g.int+'　速 '+g.spd);
      el('p',room.line,root,'roomLine');
      const pool=s.party.length<5?s.party:s.reserves;
      button(pool===s.party?'邀入队伍':'邀入候补',()=>{
        if(s.party.concat(s.reserves).some(u=>u.id===g.id)||T.isSpeakerDeceased?.(g.name,s))return;
        pool.push(T.createGeneral(g.id,T.getTeamLevel(s)));
        J.meet(s,g.id,'访于'+room.name);T.Roster?.markStatus(s,g.id,'recruited');
        close();T.Save.save('auto',s);G.toast(g.name+(pool===s.party?'加入队伍':'已入候补'));
      });
      button('下次再议',close);
    },true);
  };
  let resizePreview=null;
  window.addEventListener('resize',()=>{if(dialog.open)resizePreview?.()});
  dialog.addEventListener('close',()=>{if(!dialog.open)resizePreview=null});
  function fitting(item,allies){
    const cv=el('canvas','装备试穿'),r=T.Renderer,c=cv.getContext('2d');
    cv.className='fitting';
    let selected;
    resizePreview=()=>{if(cv.isConnected)paint(selected)};
    return function paintUnit(unit){selected=unit;paint(unit)};
    function paint(unit){
      const small=(root.clientWidth||window.innerWidth)<512;
      const width=small?340:512,height=small?328:180,scale=2;
      if(cv.width!==width*scale||cv.height!==height*scale){
        cv.width=width*scale;cv.height=height*scale;
        c.scale(scale,scale);c.imageSmoothingEnabled=false;
      }
      const u=unit||allies[0],eq={...u?.equip,[item.type]:item.id};
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
      rect(0,0,width,height,'#16130f');
      if(!u){r.gearIcon(c,item,width/2-48,30,96);return}
      r.drawText(c,u.name+' · 试装',width/2,7,'#ffda89',16,'center',true);
      c.save();c.translate(width/2-256,16);
      c.save();c.translate(256,122);c.scale(1,.29);
      const halo=c.createRadialGradient(0,0,6,0,0,88);
      halo.addColorStop(0,'#fff1b0');halo.addColorStop(.55,'#d89337aa');
      halo.addColorStop(1,'rgba(200,162,82,0)');
      rect(-88,-88,176,176,halo);c.restore();
      rect(206,122,100,2,'#f1ce84');
      rect(231,111,50,5,'#44280bad');
      rect(238,109,36,3,'#44280bad');
      rect(210,124,92,6,'#785539');rect(216,130,80,3,'#473829');
      c.save();c.translate(208,32);c.scale(3,3);
      T.Sprites.drawOverworld(c,u,'down',0,0,0,1,{});c.restore();
      r.gearIcon(c,T.ITEMS[eq.weapon],271,61,52);
      if(eq.shield)r.gearIcon(c,T.ITEMS[eq.shield],197,82,34);
      if(eq.armor)r.gearIcon(c,T.ITEMS[eq.armor],241,84,30);
      if(eq.helmet)r.gearIcon(c,T.ITEMS[eq.helmet],229,24,54);
      const oldPlus=u.equipPlus?.[item.type];
      const original=(T.ITEMS[u.equip?.[item.type]]?.name||'空')+(oldPlus?' +'+oldPlus:'');
      r.drawText(c,'原配 · '+original,256,140,'#ffda89',small?17:14,'center',true);
      c.restore();
      T.EQUIP_SLOTS.forEach((slot,i)=>{
        const x=small?(i<3?4:172):(i<3?6:330),y=(small?160:0)+(i%3)*51+14,gear=T.ITEMS[eq[slot]],hot=slot===item.type;
        rect(x,y,small?164:176,46,hot?'#644a29':'#26242a');rect(x,y,3,46,hot?'#f9c863':'#4d4942');
        r.gearIcon(c,gear,x+9,y+6,32);
        r.drawText(c,T.SLOT_NAMES[slot]+(hot?' · 试穿':''),x+44,y+4,hot?'#f4cd7d':'#c4b491',small?16:13,'left',true);
        const plus=hot?0:u.equipPlus?.[slot];
        const name=gear?gear.name+(plus?' +'+plus:''):'空';
        r.drawText(c,name,x+44,y+23,'#f7eddb',Math.min(small?18:15,Math.floor((small?116:128)/name.length)),'left',true);
      });

    };
  }
  C.purchase=function(shop,item){
    const s=shop.state;let equipTo=null;
    show('军需 · '+item.name,()=>{
      hint(item.desc);
      let qty=1;
      const isDrug=item.type==='consumable';
      if(isDrug){
        const stock=s.items[item.id]||0;
        el('p','已有 '+stock+' 份　每份 '+item.price+' 金');
        const amount=el('input','');amount.type='number';amount.min=1;amount.value=1;
        amount.setAttribute('aria-label','购买数量');
        amount.oninput=()=>{qty=Number(amount.value);update()};
        for(const n of [1,5,10])button('× '+n,()=>{qty=n;amount.value=n;update()});
        button('补到 10 份',()=>{qty=10-stock;amount.value=qty;update()}).disabled=stock>=10;
      }else{
        const allies=s.party.concat(s.reserves).filter(u=>T.canUnitEquipItem(u,item).ok);
        const preview=fitting(item,allies);preview();
        if(!allies.length)hint('目前无人可用，可以先存入军械库。');
        if(allies.length)hint('默认购入军械库。选人可直接装备，再点取消。');
        allies.forEach(u=>{

          const next={...u,equip:{...u.equip,[item.type]:item.id},equipPlus:{...u.equipPlus,[item.type]:0}};
          T.syncLegacyEquipFields(next);
          const a=T.getGeneralEquipBonuses(u),b=T.getGeneralEquipBonuses(next),diffs=[];
          function change(label,a,b,pct=false){
            const fmt=x=>pct?Math.round(x*100)+'%':x;
            if(fmt(a)===fmt(b))return;
            const delta=pct?Math.round(b*100)-Math.round(a*100):b-a;
            diffs.push({label,delta,text:label+' '+fmt(a)+' → '+fmt(b)+' ('+(delta>0?'+':'')+delta+(pct?'%':'')+')'});
          }
          change('速度',T.getGeneralSpd(u,a),T.getGeneralSpd(next,b));
          if(u.id===s.strategistId)change('策力上限',T.getMaxSP(u,s,a),T.getMaxSP(next,s,b));
          change('攻击',T.getGeneralAtk(u,a),T.getGeneralAtk(next,b));
          change('防御',T.getGeneralDef(u,a),T.getGeneralDef(next,b));
          change('智力',T.getGeneralInt(u,a),T.getGeneralInt(next,b));

          if(u.id!==s.strategistId)change('策力加成',a.spBonus,b.spBonus);
          change('兵力加成',a.hpBonus,b.hpBonus);
          for(const [k,label] of Object.entries({critBonus:'暴击',dmgReduce:'减伤',regenPct:'恢复',armorPierce:'破甲',lifesteal:'吸血',magicResist:'计防',spSave:'节策',antiConfuse:'抗乱',allPct:'全属性'}))change(label,a[k],b[k],true);
          const same=u.equip[item.type]===item.id&&!u.equipPlus[item.type];
          const pick=button(u.name+'　',()=>{
            equipTo=equipTo===u?null:u;preview(equipTo);
            root.querySelectorAll('.pickGear').forEach(b=>b.setAttribute('aria-pressed',String(b===pick&&equipTo===u)));
            buy.textContent=equipTo?'购买并装备给'+u.name:'确认购买';
          });
          const priority=d=>d.label.startsWith('策力')?(item.spBonus?3:1):d.label==='速度'?2:0;
          if(same||!diffs.length)el('span',same?'与现装相同':'属性相同',pick);
          else for(const d of diffs.sort((a,b)=>priority(b)-priority(a)))el('span',d.text,pick,d.delta>0?'gain':'loss');
          pick.className='pickGear';pick.setAttribute('aria-pressed','false');
          pick.onfocus=pick.onmouseenter=()=>{if(!equipTo)preview(u)};
        });
      }
      const checkout=el('div','',root,'checkout'),total=el('h3','',checkout);
      const buy=button('确认购买',()=>{
        const price=qty*item.price;
        if(!dialog.open||buy.disabled||s.gold<price)return;
        buy.disabled=true;TSG.changeGold(s, -price, '购置');
        if(isDrug)s.items[item.id]=(s.items[item.id]||0)+qty;
        else if(equipTo){
          T.replaceGear(s,equipTo,item.type,{id:item.id});
        }else s.gearBag.push({id:item.id,plus:0});
        close();T.Audio.playSFX('buy');shop.say('购得「'+item.name+'」×'+qty+'，余 '+s.gold+' 金。','shop');
      },checkout);
      function update(){
        const ok=Number.isSafeInteger(qty)&&qty>0&&Number.isSafeInteger(qty*item.price);
        const balance=s.gold-qty*item.price;
        total.textContent=ok?'合计 '+qty*item.price+' 金 · '+(balance<0?'还差 ':'余 ')+Math.abs(balance)+' 金':'请输入正整数';
        buy.disabled=!ok||s.gold<qty*item.price;
      }
      update();
    },true);
  };
})(window.TSG);
