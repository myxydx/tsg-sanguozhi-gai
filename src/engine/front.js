(function(T){
  'use strict';
  const flags=s=>s.storyState?.flags||{};
  // 白马、延津之后换防。复用原有四个战位的兵力与等级。
  function guandu(s){
    return flags(s).won_yanjin?['袁绍','河北前锋','张郃','淳于琼']:null;
  }
  function enemies(n){
    return n.enemyIds.map((id,i)=>{
      const g=T.createGeneral(n.templateIds[i],n.recLv);
      g.id=id;
      g.name=n.enemyNames[i];
      g.recruitable=false;
      g.faction=['maicheng_breakout','wuxia_zigui','xiaoting_outpost','yiling','xiling','shitou'].includes(n.id)?'wu':
        ['baima','yanjin'].includes(n.id)?'yuan':
        ['lingling','guiyang','changsha','fushui','luocheng','nanzhong'].includes(n.id)?'qun':'wei';
      const rule=n.battleRule;
      if(['rush','flank','assault'].includes(rule))g.spd+=12;
      if(rule==='rush'||rule==='flank')g.troopType='cav';
      if(rule==='volley')g.troopType='bow';
      if(n.terrain==='water')g.troopType='nav';
      const strength={baima:1.25,yanjin:1.55,fankou:1.35,lingling:1.15}[n.id]||(rule==='guard'?1.25:1);
      g.soldiers=g.maxSoldiers=Math.round(g.maxSoldiers*strength);
      return g;
    });
  }
  function options(n,s){
    let cue=n.openingCue;
    if(n.id==='baima'&&s.party.some(g=>g.id==='guanyu'&&g.soldiers>0)&&!s.storyState?.flags?.dead_guan_yu)
      cue='关羽：颜良在彼，待我往解白马之围！';
    return {subBoss:n,skipRivalDialogue:true,isSiege:true,bgType:n.terrain,introText:n.name+(cue?' · '+cue:'')};
  }
  function withdraw(b){
    if(!b.subBoss?.holdTurns||b.withdrawing)return;
    b.withdrawing=true;
    T.EventStage?.withdrawal(b.state,b.subBoss);
  }
  function advance(b){
    const n=b.subBoss;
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
    const through={
      bianshui:'A1_E06',xiangfan_water:'A2_E07',maicheng_breakout:'A2_E08',
      yiling:'A2_E10',nanzhong:'A3_E01',jieting:'A3_E02',taoxi:'A4_E02'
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
  T.Front={guandu,withdraw,eventAllowed,canSpeak,enemies,options,advance,next,hint,allowed,northGate,launch,intercept,finish};
})(window.TSG);
