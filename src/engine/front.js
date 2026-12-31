(function(T){
  'use strict';
  const flags=s=>s.storyState?.flags||{};
  // 白马、延津之后换防。复用原有四个战位的兵力与等级。
  function guandu(s){
    return flags(s).won_yanjin?['袁绍','河北前锋','张郃','淳于琼']:null;
  }
  // 三波共用同一个 Battle，保留我方本轮未执行的指令、士气、策略点与状态。
  function guards(n,wave){
    const types=[['inf','arc'],['inf','inf'],['cav','cav']][wave];
    return n.waves[wave].map((name,i)=>{
      const g=T.createGeneral(wave===2?'zhangliao':'jingbing',n.recLv);
      g.id=wave===2&&i===1?'caiyang':'pass_'+wave+'_'+i;
      g.name=name;
      g.faction='wei';
      g.troopType=types[i];
      g.recruitable=false;
      g.soldiers=g.maxSoldiers=Math.round(g.maxSoldiers*(wave===2 ? 0.65 : 1));
      return g;
    });
  }
  function begin(b){
    const rule=b.subBoss.battleRule;
    b.frontPhase={wave:0};
    if(rule==='flood')b.weather='rain';
    if(rule==='pacify'||rule==='persuade')b.weather='fog';
    if(rule==='resolve')for(const e of b.enemies)e.ironStance=3;
    if(rule==='emptyCamp'||rule==='hold')b.addMorale(-10,'敌众我寡');
  }
  function nextWave(b){
    const n=b.subBoss,p=b.frontPhase;
    if(!n.waves||p.wave+1>=n.waves.length)return false;
    const wave=++p.wave;
    b.enemies=guards(n,wave);
    for(const [i,e] of b.enemies.entries()){
      const mult=(b.balanceTuning.enemyHp||1)*(i===0?b.balanceTuning.bossHpMult||1:1);
      e.soldiers=e.displaySoldiers=e.maxSoldiers=Math.max(10,Math.floor(e.maxSoldiers*mult));
      e.confused=e.armorBreak=e.mDefBreak=e.ironStance=e.hitFlashTimer=e.recoilTimer=e.recoilDir=0;
    }
    b.targetIdx=0;
    b.roundQueue=b.roundQueue.filter(a=>a.side==='ally');
    if(wave===1){
      for(const a of b.aliveAllies()){
        const dmg = Math.min(Math.max(0, a.soldiers - 1), Math.ceil(a.maxSoldiers * .07));
        if (dmg > 0) b.applyAllyDamage(a, dmg, { noIntercept: true });
      }
      b.triggerShake(5,.22);
    }
    T.EventStage?.campaign(b.state,n,n.waveCues?.[wave-1]);
    b.pushMsg(wave===1?'荥阳、滑州伏兵齐出，火箭落入阵中！':'黄河渡口，蔡阳率重骑封住去路！','turnStep');
    return true;
  }
  function flood(b,next){
    const p=b.frontPhase;
    if(p.flooded)return false;
    p.flooded=b.phaseShifted=true;
    b.weather='rain';
    for(const e of b.aliveEnemies()){
      e.soldiers=Math.max(1,e.soldiers-Math.ceil(e.maxSoldiers*.22));
      e.armorBreak=2;
      if(e.id==='yujin')e.confused=2;
      if(e.id==='pangde'){e.confused=0;e.ironStance=2;}
    }
    b.triggerShake(7,.4);
    turnCue(b);
    b.pushMsg('堤口崩决，汉水奔涌漫入七军营盘，魏军阵脚大乱！',next);
    return true;
  }
  function phase(b){
    const n=b.subBoss,p=b.frontPhase,lead=b.enemies[0];
    if(!b.aliveAllies().length)return false;
    turnCue(b);
    if(lead.soldiers<=lead.maxSoldiers*(n.threshold||.5)){
      if(n.battleRule==='flood'&&!p.flooded)return flood(b,'turnStep');
      if(n.battleRule==='pacify'&&!p.risen){
        p.risen=b.phaseShifted=true;
        lead.soldiers=Math.ceil(lead.maxSoldiers*.82);
        lead.confused=0;
        lead.ironStance=1;
        b.pushMsg('孟获再起！军中传令：放他整军再战，取其心服。','turnStep');
        return true;
      }
      if(n.battleRule==='pacify'&&p.risen&&!p.surrender&&lead.soldiers<=1){
        p.surrender=true;
        lead.soldiers=0;
        b.pushMsg('孟获放下兵刃，愿与南中各部归附。','turnStep');
        return true;
      }
      if(n.battleRule==='persuade'&&!p.surrender){
        p.surrender=true;
        b.enemies.forEach(e=>{e.soldiers=0;});
        b.pushMsg('马超收枪下马，愿率部曲归附。','turnStep');
        return true;
      }
    }
    return !b.aliveEnemies().length&&nextWave(b);
  }
  function counter(b,attacker,defender){
    const rule=b.subBoss.battleRule;
    if(rule==='emptyCamp')b.frontPhase.hit=true;
    if((rule!=='hold'&&rule!=='emptyCamp')||!defender.soldiers||!attacker.soldiers)return '';
    const dmg=Math.min(attacker.soldiers,Math.ceil(attacker.maxSoldiers*(defender.defending ? 0.11 : 0.045)));
    attacker.soldiers-=dmg;
    b.recordDamage(attacker,dmg,defender);
    if(!attacker.soldiers)b.onEnemyKilled(attacker);
    return ' 伏兵反击，追兵损失'+dmg+'。';
  }
  function enemies(n, diffId){
    if(n.waves)return guards(n,0);
    const lvOffset = diffId === 'epic' ? 2 : (diffId === 'strategist' ? 1 : 0);
    return n.enemyIds.map((id,i)=>{
      const g=T.createGeneral(n.templateIds[i],n.recLv + lvOffset);
      g.id=id;
      g.name=n.enemyNames[i];
      g.recruitable=false;
      g.faction=['maicheng_breakout','wuxia_zigui','xiaoting_outpost','yiling','xiling','shitou'].includes(n.key)?'wu':
        ['baima','yanjin'].includes(n.key)?'yuan':
        ['shouchun','jiangzhou','jiameng','lingling','guiyang','changsha','fushui','luocheng','nanzhong'].includes(n.key)?'qun':'wei';
      const rule=n.battleRule;
      if(['rush','flank','assault'].includes(rule))g.spd+=12;
      if(rule==='rush'||rule==='flank')g.troopType='cav';
      if(rule==='volley')g.troopType='arc';
      if(n.terrain==='water')g.troopType='nav';
      if(id==="pangde"||rule==="persuade"||n.key==="hanshui"&&i===1)g.troopType="cav";
      if(rule==="persuade")g.spd+=26;
      const strength=id==='menghuo' ? .96 : {yiling:.86,nanzhong:.86,shouchun:2.35,bowang:1.32,jiangzhou:1.35,xiangfan_water:1.42,hanshui:1.22,lucheng:.76,mianzhu:.90,baima:1.25,yanjin:1.55,fankou:1.35,lingling:1.15}[n.key]||(rule==='guard'?1.25:1);
      g.soldiers=g.maxSoldiers=Math.round(g.maxSoldiers*strength);
      return g;
    });
  }
  const allies={庞统:'pangtong',法正:'fazheng',傅肜:'furong',张翼:'zhangyi',关平:'guanping',关羽:'guanyu',张飞:'zhangfei',诸葛亮:'zhugeliang',赵云:'zhaoyun',刘备:'liubei',姜维:'jiangwei',王平:'wangping'};
  function dialogue(s,beat,n){
    const lines=[];
    for(let [speaker,text,fallback,alt] of beat.lines){
      const opponent=n?.enemyNames.includes(speaker);
      const id=opponent?null:(speaker==='黄忠'?'huangzhong':allies[speaker]);
      const dead=T.isSpeakerDeceased?.(speaker,s)||flags(s)['dead_'+id]||
        (speaker==='王平'&&flags(s).dead_wang_ping)||(speaker==='马超'&&flags(s).dead_ma_chao);
      const missing=id&&!s.party.some(g=>g.id===id);
      if(dead||missing){
        if(!dead&&!alt&&speaker==='王平')speaker='友军守将王平';
        else if(alt){speaker=fallback==='李恢'&&flags(s).dead_li_hui?'军士':fallback;text=alt;}
        else if(['傅肜','黄忠','张翼','关平','姜维','刘备','庞统','法正'].includes(speaker)){
          speaker='大将';
          text='稳住阵脚，听令行事！';
        }
        else if(speaker==='张飞'){speaker='大将';}
        else if(speaker==='赵云'){speaker='大将';}
        else if(speaker==='诸葛亮'){
          speaker='大将';
          text=text.includes('南疆')?'稳住阵线，待其心服。':'两翼合击，莫贪深追！';
        }else if(speaker==='关羽'){speaker='大将';text='渡口就在前方，破阵！';}
        else continue;
      }
      if(speaker==='旁白'){
        if(!s.party.some(g=>g.id==='zhangfei')||!canSpeak(s,'张飞'))text=text.replace('张飞怒极旋即释然','主将敬其忠烈');
        if(!s.party.some(g=>g.id==='zhaoyun')||!canSpeak(s,'赵云')||!canSpeak(s,'刘备'))text=text.replace(/次日刘备亲视营垒.*$/,'汉水粮道得保。');
      }
      if(speaker==='关平'&&(!s.party.some(g=>g.id==='guanping')||flags(s).dead_guan_ping))speaker='军士';
      if(!canSpeak(s,speaker))continue;
      lines.push({speaker,text});
    }
    if(!lines.length)lines.push({speaker:'军士',text:'军令已到，各部依令行事！'});
    const context=n?{...s,reserves:[...(s.reserves||[]),...n.enemyNames.map(name=>({name}))]}:s;
    return T.sanitizeDialogLines?T.sanitizeDialogLines(lines,context):lines;
  }
  function turnCue(b){
    const n=b.subBoss,p=b.frontPhase|| (b.frontPhase={});
    if(!n.midBattleCue||p.cued)return;
    const lead=b.enemies?.[0];
    const targets=n.cueTarget==='any'?b.enemies:[b.enemies?.[n.cueTarget||0]];
    const low=targets?.some(e=>e&&e.soldiers<=e.maxSoldiers*n.threshold);
    if(!(n.turn&&b.turnNum>=n.turn)&&!low&&!p.hit)return;
    p.cued=true;
    if(n.battleRule==='resolve')lead.ironStance=2;
    if(n.battleRule==='hold'||n.battleRule==='emptyCamp'){
      b.addMorale(30,'伏兵齐出');
      for(const e of b.aliveEnemies())e.armorBreak=2;
    }
    T.EventStage?.campaign(b.state,n,n.midBattleCue);
  }
  function options(n,s){
    let cue=n.openingCue;
    let openDialogue=n.openingCue?.lines?dialogue(s,n.openingCue,n):undefined;
    if(openDialogue)cue='';
    // TASK-27.4 闭环：允许子战触发 22 组名将宿敌羁绊对白（严格 <=2 句、双向存活门控）
    let hasRival=false;
    if(T.findBattleRivalDialogue&&s){
      const rival=T.findBattleRivalDialogue(s.party,enemies(n),s);
      if(rival&&Array.isArray(rival.beats)&&rival.beats.length){
        hasRival=true;
        s.triggeredRivalDialogues=s.triggeredRivalDialogues||{};
        s.triggeredRivalDialogues[rival.seenKey]=true;
        openDialogue=(openDialogue||[]).concat(rival.beats.slice(0,2));
      }
    }
    return {subBoss:n,openDialogue,skipRivalDialogue:hasRival,isSiege:true,bgType:n.terrain,introText:n.name+(cue?' · '+cue:'')};
  }
  function withdraw(b){
    if(!b.subBoss?.holdTurns||b.withdrawing)return;
    b.withdrawing=true;
    if(!b.subBoss.midBattleCue)T.EventStage?.withdrawal(b.state,b.subBoss);
    else if(!b.frontPhase?.cued){
      b.frontPhase??={};
      b.frontPhase.hit=true;
      turnCue(b);
    }
  }
  function advance(b){
    const n=b.subBoss;
    if(n.midBattleCue)turnCue(b);
    if(n.battleRule==='flood'&&b.turnNum>=3&&!b.frontPhase.flooded)flood(b,'command');
    if(n.battleRule==='pacify'&&b.turnNum%2===0){
      for(const a of b.aliveAllies())a.soldiers=Math.max(1,a.soldiers-Math.ceil(a.maxSoldiers*.025));
      b.pushMsg('瘴雾漫过山谷，各队兵力略损。','command');
    }
    if(b.turnNum===3){
      if(n.holdTurns)withdraw(b);
      if(n.battleRule==='burn'){
        for(const g of b.aliveAllies())g.soldiers=Math.max(1,Math.floor(g.soldiers*.8));
        b.pushMsg('火势蔓延！守住山口，再撑两回合！','command');
      }
      if(n.battleRule==='assault')for(const e of b.aliveEnemies())e.ironStance=2;
    }
    return false;
  }
  const late=['changan','xuchang','jianye'];
  function complete(s,n){
    if(s.townOwners[n.target]==='shu')return true;
    if(n.key==='xiangfan_water'&&flags(s).dead_guan_yu)return true;
    if(['chencang','lucheng','mumen'].includes(n.key)&&flags(s).dead_zhuge_liang)return true;
    if(!n.oneTimeFlag)return false;
    const f=flags(s);
    return !!(f[n.oneTimeFlag]||(n.key==='maicheng_breakout'&&f.dead_guan_yu)||
      (n.key==='xiangfan_water'&&f.a2_e07_xiangfan_flood_done)||
      (['wuxia_zigui','xiaoting_outpost','yiling'].includes(n.key)&&f.a2_e10_baidi_entrust_done));
  }
  function next(s,target){
    return T.MAIN_ROUTE.find(n=>(!target||n.target===target)&&!complete(s,n));
  }
  function hint(s){
    const rb=s.recruitedBrothers;
    if(!s.chapterIdx&&rb&&!rb.oathDone&&s.townOwners?.qingfeng!=='shu'){
      if(!rb.zhangfei)return (s.playerX===T.TOWNS.taoyuan.x&&s.playerY>T.TOWNS.taoyuan.y?'向上进':'前往')+'桃园村找张飞';
      if(!rb.guanyu)return '前往涿郡找关羽';
    }
    const menu=T.Game?.state===s&&T.Game.optionalFront?.();
    if(menu?.length){
      const city=menu.find(id=>id!=='finale');
      return 'X → '+(menu.includes('finale')?'可进终章 ':'')+(city?'可选·挑战'+T.TOWNS[city].name:'');
    }
    const n=next(s);
    if(!n)return flags(s).ending_reached?'天下事毕，巡访故地':'行军菜单 · 收束战局';
    if(n.key==='changan'&&!flags(s).ending_reached)return '行军菜单·终章或挑战长安';
    if(n.key==='shouchun')return n.name+'（'+n.mapPos.x+','+n.mapPos.y+'）→东进徐州';
    if(n.key==='xuzhou')return '东进徐州（336,138）';
    const p=n.mapPos;
    return (late.includes(n.target)?'可选·':'进军·')+n.name+'（'+p.x+','+p.y+'）';
  }
  function allowed(s,n){
    if(s&&s.debugUnlockAll)return true;
    if(!n||complete(s,n))return false;
    if(['taoxi','jiange','mianzhu'].includes(n.key)&&!flags(s).dead_zhuge_liang&&!flags(s).zhuge_survived)return false;
    if(n.key==='nanzhong'&&!flags(s).yiling_settled&&!flags(s).won_yiling&&!flags(s).a2_e10_baidi_entrust_done)return false;
    if(late.includes(n.target))return s.townOwners.wuzhang==='shu'&&next(s,n.target)===n;
    return next(s)===n;
  }
  function northGate(s,x,y){
    if(s&&s.debugUnlockAll)return false;
    if(s.townOwners.chengdu==='shu'||s.chapterIdx>=6)return false;
    return (x>=96&&x<=130&&y===137&&s.playerY>y)||
      (s.chapterIdx<5&&T.getZoneAt(x,y)===T.ENCOUNTER_ZONES.west&&T.getZoneAt(s.playerX,s.playerY)!==T.ENCOUNTER_ZONES.west);
  }
  function launch(game,n){
    const s=game.state;
    if(!allowed(s,n))return false;
    const f=flags(s);
    if(!s.debugUnlockAll && ['wuxia_zigui','xiaoting_outpost','yiling','jieting'].includes(n.key)&&!(f.dead_guan_yu&&f.dead_zhang_fei)){
      game.runStoryCheckpoint('A2_E09','hanzhong',false,()=>{
        if(flags(s).dead_guan_yu&&flags(s).dead_zhang_fei)launch(game,n);
        else T.WorldScene.say('先回汉中，听取军报。');
      });
      return true;
    }
    game.startBattle(enemies(n, s && s.difficulty),options(n,s));
    return true;
  }
  function intercept(game,target){
    const s=game.state,n=next(s,target);
    if(!n)return false;
    if(!allowed(s,n)){
      T.WorldScene.say('前路未通。'+hint(s));
      return true;
    }
    return !!n.oneTimeFlag&&launch(game,n);
  }
  function finish(game,result){
    const s=game.state,n=result.subBoss;
    if(!n||(!result.won&&!n.holdTurns))return false;
    if(flags(s)[n.oneTimeFlag])return true;
    game.scene='world';
    T.WorldScene.enter(s,!!n.holdTurns);
    if(n.holdTurns)T.Audio?.playEpitaph?.();
    else game.syncWorldBGM();
    const f=flags(s);
    f[n.oneTimeFlag]=true;
    if(n.key==='yiling')f.yiling_settled=true;
    if(n.holdTurns&&!s.party.some(g=>g.soldiers>0))s.party[0].soldiers=1;
    if(n.key==='changban'&&f.civilians_saved==null)f.civilians_saved=true;
    if(n.key==='maicheng_breakout')f.dead_guan_yu=true;
    if(n.key==='nanzhong')f.nanzhong_submitted=true;
    if(n.key==='mianzhu')f.dead_zhuge_zhan=f.dead_zhuge_shang=true;
    reconcile(s);
    T.EventStage?.campaign(s,n,n.postBattleBeats);
    // 接入 36 场子战专属史官短评（SUB_BOSS_COMMENTS），自动落入《史册》
    const sbRaw = T.SUB_BOSS_COMMENTS && (T.SUB_BOSS_COMMENTS[n.id] || T.SUB_BOSS_COMMENTS[n.key]);
    const sbComment = typeof sbRaw === 'string' ? sbRaw : (sbRaw && sbRaw.after);
    if (sbComment && s.chronicle && Array.isArray(s.chronicle.entries)) {
      const entryId = 'subboss_' + (n.id || n.key);
      if (!s.chronicle.entries.some(e => e && e.id === entryId)) {
        s.chronicle.entries.push({
          id: entryId,
          townId: n.target || n.townId || null,
          townName: n.name || n.title || '前线捷报',
          year: (T.OfficerAge && typeof T.OfficerAge.getYear === 'function' ? (T.OfficerAge.getYear(s) + '年') : ((T.CHAPTERS && T.CHAPTERS[s.chapterIdx || 0] && T.CHAPTERS[s.chapterIdx || 0].year) || '汉末')),
          title: (n.name || n.title || '前线捷报') + ' · 史评',
          honestText: sbComment,
          spinText: sbComment,
          verdict: 'honest',
          chapterIdx: s.chapterIdx || 0,
        });
      }
    }
    const through={
      bianshui:'A1_E06',jiameng:'A2_E04',xiangfan_water:'A2_E07',maicheng_breakout:'A2_E08',
      yiling:'A2_E10',nanzhong:'A3_E01',jieting:'A3_E02',taoxi:'A4_E02',jiange:'A4_E03',mianzhu:'A4_E04'
    }[n.key];
    const resume=()=>{game.syncWorldBGM();T.Save?.save('auto',s);};
    if(through)game.runStoryCheckpoint(through,n.key,false,resume);
    else resume();
    return true;
  }
  function canSpeak(s,name){
    if(!name)return true;
    if(T.OfficerAge&&T.OfficerAge.isRetiredByName&&T.OfficerAge.isRetiredByName(name,s))return false;
    if(T.isSpeakerDeceased?.(name,s))return false;
    const id={关羽:'guanyu',张飞:'zhangfei'}[name];
    return !id||s.party?.some(g=>g.id===id);
  }
  function eventAllowed(s,id){
    const r=T.EventGates?.[id.slice(0,6)]||T.EventGates?.[id];
    if(!r)return true;
    if(!s)return false;
    const f=flags(s),ch=s.chapterIdx||0;
    return ch>=r.minChapter&&ch<=r.maxChapter&&
      r.requiredTowns.every(t=>s.townOwners?.[t]==='shu')&&
      r.requiredFlags.every(k=>f[k]||(k.startsWith('won_')&&complete(s,T.SUB_BOSSES.find(n=>n.oneTimeFlag===k))))&&
      !r.forbiddenFlags.some(k=>f[k])&&r.inParty.every(k=>s.party?.some(g=>g.id===k));
  }
  // 旧存档不指定路线，继续由原来的四项判据决定结局。
  const departure={
    guanyu:'dead_guan_yu',zhangfei:'dead_zhang_fei',pangtong:'dead_pang_tong',
    liubei:'a2_e10_baidi_entrust_done',zhaoyun:'dead_zhao_yun',zhugeliang:'dead_zhuge_liang',
    zhouyu:'a2_e03_zhouyu_deceased',zhugezhan:'dead_zhuge_zhan',zhugeshang:'dead_zhuge_shang'
  };
  function deathRecord(s,id){
    if (T.GENERALS?.[id]?.localTroop) return null;
    const life=T.OFFICER_LIFE_TABLE?.[id];
    const f=flags(s);
    if (id === 'zhugeliang' && f.zhuge_survived && !s.campaignRoute) return null;
    const name=T.GENERALS?.[id]?.name || T.EXTRA_BATTLE_TEMPLATES?.[id]?.name;
    const plot=f[departure[id]] || f['dead_'+id] || T.DECEASED_SPEAKER_FLAGS?.[name]?.some(k=>f[k]) ||
      f[({liaohua:'dead_liao_hua',zhangyi:'dead_zhang_yi',machao:'dead_ma_chao',wangping:'dead_wang_ping'})[id]];
    const now=T.OfficerAge?.getYear(s) || 184;
    const alternate=s.campaignRoute==='fantasy';
    const birth=life?.birth ?? (alternate ? T.OfficerAge?.getBirthYear(id) : null);
    const due=alternate && birth ? birth+70 : life?.death;
    const month=alternate ? life?.birthMonth : life?.deathMonth;
    const currentMonth=s.campaignYear===now ? s.campaignMonth : null;
    const reached=due && (now>due || (now===due && (currentMonth || 12)>=(month||1)));
    if (!plot && !reached) return null;
    const storyFirst = plot && (!reached || (life?.death && life.death<=due));
    const year = storyFirst ? (life?.death || now) : due;
    return {id,year,month:storyFirst?life?.deathMonth:month,age:birth && year>birth?year-birth:null,
      estimated:!life && !!birth,reason:storyFirst?'辞世':(alternate?'寿满七十':'卒')};
  }
  function retired(s,id){
    return !!(s && (s.retired?.[id] || s.retiredGenerals?.[id] || s.memorials?.[id] || deathRecord(s,id)));
  }
  function reconcile(s){
    if(!s?.party?.length)return [];
    const all=s.party.concat(s.reserves||[]);
    const out=all.filter(g=>retired(s,g.id));
    if(!out.length)return [];
    const added=[];
    for(const g of out){
      if(s.memorials?.[g.id] || s.retiredGenerals?.[g.id])continue;
      const rec=deathRecord(s,g.id);
      if(!rec)continue;
      const bio=T.RosterLives?.[g.id];
      Object.assign(rec,{name:g.name,lv:g.lv,battles:s.officerMerits?.[g.id]?.battles || 0,review:bio?.historianNote || bio?.histQuote || T.RosterCatalog?.getById?.(g.id)?.bioShort || T.GENERALS?.[g.id]?.bio || T.EXTRA_BATTLE_TEMPLATES?.[g.id]?.bio || '史料未载专评，谨录其随军之功。'});
      (s.memorials??={})[g.id]=rec;
      added.push(rec);
    }
    for(const rec of added.sort((a,b)=>a.year-b.year||(a.month||0)-(b.month||0))){
      (s.pendingMemorials??=[]).push(rec.id);
      s.chronicle?.entries?.push({id:'memorial_'+rec.id,townId:'memorial_'+rec.id,townName:'追思',year:rec.year+'年',verdict:'honest',title:rec.name+'卒',text:rec.review});
    }
    const vacancies=s.party.filter(g=>out.includes(g)).length;
    s.retired??={};
    s.retiredGenerals??={};
    s.gearBag??=[];
    for(const g of out){
      if(!s.retired[g.id] && !s.retiredGenerals?.[g.id]){
        for(const [slot,id] of Object.entries(g.equip||{})){
          if(id)s.gearBag.push({id,plus:g.equipPlus?.[slot]||0});
        }
      }
      s.retired[g.id]=true;
      if (s.memorials?.[g.id]?.reason === '寿满七十' || s.campaignRoute === 'fantasy') {
        s.retiredGenerals[g.id] = { id: g.id, name: g.name, year: s.memorials?.[g.id]?.year || (T.OfficerAge?.getYear(s) || 234) };
      }
    }
    const count=s.party.length;
    s.party=s.party.filter(g=>!out.includes(g));
    s.reserves=(s.reserves||[]).filter(g=>!out.includes(g));
    if(vacancies){
      const priority=['jiangwei','zhugeliang','zhaoyun','machao','weiyan','huangzhong','jianyon'];
      while(s.party.length<count&&s.reserves.length){
        const candidate=priority.map(id=>s.reserves.find(g=>g.id===id&&g.soldiers>0)).find(Boolean)||
          s.reserves.find(g=>g.soldiers>0)||s.reserves[0];
        s.party.push(s.reserves.splice(s.reserves.indexOf(candidate),1)[0]);
      }
      if(!s.party.length){
        const next=['jiangwei','wangping','shubu'].find(id=>!retired(s,id) && (!T.OFFICER_LIFE_TABLE?.[id] || T.OFFICER_LIFE_TABLE[id].birth+16<=T.OfficerAge.getYear(s)));
        s.party.push(T.createGeneral(next||'shubu',s.teamLv||out[0].lv));
      }
      if(!s.party.some(g=>g.soldiers>0))s.party[0].soldiers=1;
      const strategist=s.party.find(g=>g.id===s.strategistId)||s.party.reduce((a,b)=>a.int>=b.int?a:b);
      s.strategistId=strategist.id;
      s.sp=Math.min(s.sp,T.getMaxSP(strategist,s));
      if(s.party.length<(T.FORMATION_MIN_PARTY||5))s.formation='san';
    }
    return added;
  }
  T.CampaignRoute={reconcile,retired};
  T.Front={dialogue,begin,phase,counter,guandu,withdraw,eventAllowed,canSpeak,enemies,options,advance,next,hint,allowed,northGate,launch,intercept,finish};
})(window.TSG);
