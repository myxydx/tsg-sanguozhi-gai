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
      for(const a of b.aliveAllies())b.applyAllyDamage(a,Math.ceil(a.maxSoldiers*.07),{noIntercept:true});
      b.triggerShake(5,.22);
    }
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
      if(e.id==='yujin')e.confused=2;
      if(e.id==='pangde'){e.confused=0;e.ironStance=2;}
    }
    b.triggerShake(7,.4);
    T.EventStage?.campaign(b.state,'汉水暴涨','大水漫堤，七军营垒尽没！','water');
    b.pushMsg('汉水暴涨！魏军受创，于禁军心动摇，庞德据堤死战！',next);
    return true;
  }
  function phase(b){
    const n=b.subBoss,p=b.frontPhase,lead=b.enemies[0];
    if(!b.aliveAllies().length)return false;
    if(lead.soldiers<=lead.maxSoldiers/2){
      if(n.battleRule==='flood'&&!p.flooded)return flood(b,'turnStep');
      if(n.battleRule==='pacify'&&!p.risen){
        p.risen=b.phaseShifted=true;
        lead.soldiers=Math.ceil(lead.maxSoldiers*.82);
        lead.confused=0;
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
    if((rule!=='hold'&&rule!=='emptyCamp')||!defender.soldiers||!attacker.soldiers)return '';
    const dmg=Math.min(attacker.soldiers,Math.ceil(attacker.maxSoldiers*(defender.defending ? 0.11 : 0.045)));
    attacker.soldiers-=dmg;
    b.recordDamage(attacker,dmg,defender);
    if(!attacker.soldiers)b.onEnemyKilled(attacker);
    return ' 伏兵反击，追兵损失'+dmg+'。';
  }
  function enemies(n){
    if(n.waves)return guards(n,0);
    return n.enemyIds.map((id,i)=>{
      const g=T.createGeneral(n.templateIds[i],n.recLv);
      g.id=id;
      g.name=n.enemyNames[i];
      g.recruitable=false;
      g.faction=['maicheng_breakout','wuxia_zigui','xiaoting_outpost','yiling','xiling','shitou'].includes(n.id)?'wu':
        ['baima','yanjin'].includes(n.id)?'yuan':
        ['shouchun','jiangzhou','jiameng','lingling','guiyang','changsha','fushui','luocheng','nanzhong'].includes(n.id)?'qun':'wei';
      const rule=n.battleRule;
      if(['rush','flank','assault'].includes(rule))g.spd+=12;
      if(rule==='rush'||rule==='flank')g.troopType='cav';
      if(rule==='volley')g.troopType='arc';
      if(n.terrain==='water')g.troopType='nav';
      if(id==="pangde"||rule==="persuade"||n.id==="hanshui"&&i===1)g.troopType="cav";
      if(rule==="persuade")g.spd+=26;
      const strength=id==='menghuo'?1.18:{shouchun:2.35,jiangzhou:1.35,xiangfan_water:1.42,hanshui:1.22,lucheng:.76,mianzhu:.90,baima:1.25,yanjin:1.55,fankou:1.35,lingling:1.15}[n.id]||(rule==='guard'?1.25:1);
      g.soldiers=g.maxSoldiers=Math.round(g.maxSoldiers*strength);
      return g;
    });
  }
  function options(n,s){
    let cue=n.openingCue;
    if(n.id==='baima'&&s.party.some(g=>g.id==='guanyu'&&g.soldiers>0)&&!s.storyState?.flags?.dead_guan_yu)
      cue='关羽：颜良在彼，待我往解白马之围！';
    const openDialogue=n.id==='mianzhu' ? [
      {speaker:'诸葛瞻',text:'吾等受国厚恩，惟有死守绵竹。'},
      {speaker:'诸葛尚',text:'父子既荷皇恩，岂可退避偷生。'}
    ].filter(l=>canSpeak(s,l.speaker)):undefined;
    return {subBoss:n,openDialogue,skipRivalDialogue:true,isSiege:true,bgType:n.terrain,introText:n.name+(cue?' · '+cue:'')};
  }
  function withdraw(b){
    if(!b.subBoss?.holdTurns||b.withdrawing)return;
    b.withdrawing=true;
    T.EventStage?.withdrawal(b.state,b.subBoss);
  }
  function advance(b){
    const n=b.subBoss;
    if(n.battleRule==='flood'&&b.turnNum>=3&&!b.frontPhase.flooded)flood(b,'command');
    if(n.battleRule==='pacify'&&b.turnNum%2===0){
      for(const a of b.aliveAllies())a.soldiers=Math.max(1,a.soldiers-Math.ceil(a.maxSoldiers*.025));
      b.pushMsg('瘴雾漫过山谷，各队兵力略损。','command');
    }
    if(b.turnNum===3&&['emptyCamp','hold'].includes(n.battleRule)){
      b.addMorale(30,'伏兵齐出');
      b.pushMsg(n.id==='hanshui'?'鼓声骤起，空营伏弩齐发，曹军争退！':'兴势山援军赶到，魏军粮道已断！','command');
    }
    if(n.holdTurns&&b.turnNum>n.holdTurns){
      b.handleVictory();
      return true;
    }
    if(n.battleRule==='mend')for(const e of b.aliveEnemies())e.soldiers=Math.min(e.maxSoldiers,e.soldiers+Math.ceil(e.maxSoldiers*.06));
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
    if(!n.oneTimeFlag)return false;
    const f=flags(s);
    return !!(f[n.oneTimeFlag]||(n.id==='maicheng_breakout'&&f.dead_guan_yu)||
      (n.id==='xiangfan_water'&&f.a2_e07_xiangfan_flood_done)||
      (['wuxia_zigui','xiaoting_outpost','yiling'].includes(n.id)&&f.a2_e10_baidi_entrust_done));
  }
  function next(s,target){
    return T.MAIN_ROUTE.find(n=>(!target||n.target===target)&&!complete(s,n));
  }
  function hint(s){
    const n=next(s);
    if(!n)return flags(s).ending_reached?'天下事毕，巡访故地':'行军菜单 · 收束战局';
    if(n.id==='changan'&&!flags(s).ending_reached)return '行军菜单·终章或挑战长安';
    if(n.id==='shouchun')return n.name+'（'+n.mapPos.x+','+n.mapPos.y+'）→东进徐州';
    if(n.id==='xuzhou')return '东进徐州（336,138）';
    const p=n.mapPos;
    return (late.includes(n.target)?'可选·':'进军·')+n.name+'（'+p.x+','+p.y+'）';
  }
  function allowed(s,n){
    if(!n||complete(s,n))return false;
    if(late.includes(n.target))return s.townOwners.wuzhang==='shu'&&next(s,n.target)===n;
    return next(s)===n;
  }
  function northGate(s,x,y){
    if(s.townOwners.chengdu==='shu'||s.chapterIdx>=6)return false;
    return (x>=96&&x<=130&&y===137&&s.playerY>y)||
      (s.chapterIdx<5&&T.getZoneAt(x,y)===T.ENCOUNTER_ZONES.west&&T.getZoneAt(s.playerX,s.playerY)!==T.ENCOUNTER_ZONES.west);
  }
  function launch(game,n){
    const s=game.state;
    if(!allowed(s,n))return false;
    const f=flags(s);
    if(['wuxia_zigui','xiaoting_outpost','yiling'].includes(n.id)&&!(f.dead_guan_yu&&f.dead_zhang_fei)){
      game.runStoryCheckpoint('A2_E09','hanzhong',false,()=>{
        if(flags(s).dead_guan_yu&&flags(s).dead_zhang_fei)launch(game,n);
        else T.WorldScene.say('先回汉中，听取军报。');
      });
      return true;
    }
    game.startBattle(enemies(n),options(n,s));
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
    T.WorldScene.enter(s);
    game.syncWorldBGM();
    const f=flags(s);
    f[n.oneTimeFlag]=true;
    if(n.holdTurns&&!s.party.some(g=>g.soldiers>0))s.party[0].soldiers=1;
    if(n.id==='changban'&&f.civilians_saved==null)f.civilians_saved=true;
    if(n.id==='maicheng_breakout')f.dead_guan_yu=true;
    if(n.id==='nanzhong')f.nanzhong_submitted=true;
    if(n.id==='mianzhu'){
      f.dead_zhuge_zhan=f.dead_zhuge_shang=true;
      T.EventStage?.campaign(s,n.name,'诸葛瞻、诸葛尚父子力战殉国，绵竹陷落。','lamp');
    }
    if(n.id==='jiangzhou'){
      const present=s.party.some(g=>g.id==='zhangfei')&&canSpeak(s,'张飞');
      T.EventStage?.campaign(s,n.name,'严颜：我州但有断头将军，无有降将军！','lamp');
      T.EventStage?.campaign(s,n.name,present?'老将军守土尽忠，快为他解缚！':'主将敬其忠烈，亲为严颜解缚。','lamp',present?'zhangfei':'');
    }
    if(n.id==='hanshui'){
      const zhao=s.party.some(g=>g.id==='zhaoyun')&&canSpeak(s,'赵云');
      T.EventStage?.campaign(s,n.name,zhao?'军中传颂：子龙一身都是胆也！':'空营偃旗，追兵惊退，汉水粮道得保。');
    }
    if(n.id==='shouchun')T.EventStage?.campaign(s,n.name,'袁术败亡，淮南诸军散去。东进徐州！','smoke');
    if(n.id==='lucheng')T.EventStage?.campaign(s,n.name,'蜀军迎击魏军主力，司马懿退保营垒。');
    const through={
      bianshui:'A1_E06',jiameng:'A2_E04',xiangfan_water:'A2_E07',maicheng_breakout:'A2_E08',
      yiling:'A2_E10',nanzhong:'A3_E01',jieting:'A3_E02',taoxi:'A4_E02',jiange:'A4_E03',mianzhu:'A4_E04'
    }[n.id];
    const resume=()=>{game.syncWorldBGM();T.Save?.save('auto',s);};
    if(through)game.runStoryCheckpoint(through,n.id,false,resume);
    else resume();
    return true;
  }
  function canSpeak(s,name){
    if(!name)return true;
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
  T.Front={begin,phase,counter,guandu,withdraw,eventAllowed,canSpeak,enemies,options,advance,next,hint,allowed,northGate,launch,intercept,finish};
})(window.TSG);
