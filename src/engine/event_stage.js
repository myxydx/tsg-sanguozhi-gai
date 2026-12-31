// 舞台只消耗帧时间。战斗结算、剧情标志与随机数均由原系统维护。
(function(T){
  'use strict';
  const byTown = {};
  T.MajorEvents.forEach(e=>e.towns.forEach(t=>byTown[t]=e));
  const aliases={guanyu:'guan_yu',zhangfei:'zhang_fei',zhugeliang:'zhuge_liang',zhaoyun:'zhao_yun',
    jiangwei:'jiang_wei',pangtong:'pang_tong',liubei:'liu_bei',huangzhong:'huang_zhong',
    machao:'ma_chao',weiyan:'wei_yan',lukang:'lu_kang',yanghu:'yang_hu'};
  function present(state,id){
    if(!id)return true;
    if(T.Front&&!T.Front.canSpeak(state,T.GENERALS[id]?.name))return false;
    const flags=state.storyState?.flags||{};
    if(flags['dead_'+id]||flags['dead_'+aliases[id]]||state['dead_'+id])return false;
    if(id==='guanyu'||id==='zhangfei')return !!(state.recruitedBrothers?.[id]||flags['recruited_'+id]);
    return true;
  }
  function allowed(state,town){
    if(!state||!byTown[town])return false;
    if(town==='guandu'&&T.Front&&!T.Front.eventAllowed(state,'EV_08'))return false;
    const ch=state.chapterIdx||0;
    if(town==='taoyuan')return ch===0&&!state.recruitedBrothers?.oathDone&&
      !state.storyState?.flags?.stage_oath&&present(state,'guanyu')&&present(state,'zhangfei');
    if(town==='baidi')return ch>=6&&ch<=7;
    if(ch>=7&&state.storyState?.flags?.act3_cleared&&state.townOwners?.wuzhang==='shu'&&
       ['changan','xuchang','jianye'].includes(town))return state.townOwners[town]!=='shu';
    const targets=T.CHAPTERS[ch]?.targets;
    return !!targets?.includes(town)||(ch===2&&town==='guandu');
  }
  function sfx(key){
    const a=T.Audio;
    if(!a||a.muted||a.sfxMuted||a.sfxVolume<=0)return;
    if(key==='water'||key==='wind'||key==='fire')a.noiseSweep(key==='fire'?4000:1300,220,.45,.09,0,2);
    if(key==='drum')a.playTaiko(.12,0);
    if(key==='blade')a.noiseSweep(6400,900,.24,.12,0,2);
    if(key==='horse')a.sweepTone(990,430,.36,'triangle',.045,0);
    if(key==='cup'){
      a.tone(1680,.25,'sine',.06,0);
      a.tone(2090,.31,'sine',.04,.045);
    }
  }
  let queue=[],current=null,time=0,resume=null;
  function bgmShift(name){
    const a=T.Audio;
    if(!a)return;
    if(name==='pause'){
      resume=a.bgmName;
      a.stopBGM();
    }else if(name&&(resume||a.bgmName!==name))a.playBGM(name,!!resume);
  }
  let plates;
  const scenes={oath:0,taoyuan:0,chibi:2,yiling:2,baidi:3,wuzhang:3};
  function illustrate(ctx,id,w,h,ren){
    if(!id||typeof Image==='undefined')return false;
    const cgKey=T.CutsceneIllust?.getForEvent(id)?.id;
    ctx.save();
    let drawn=cgKey&&T.Staging.draw(ctx,ren,w,h,cgKey,shotTime,.12);
    if (!drawn) {
      if(!plates){plates=new Image();plates.src='assets/bg/chronicle_scenes.png';}
      if(plates.naturalWidth){
        const n=scenes[id]??1,a=plates.naturalWidth/2,b=plates.naturalHeight/2;
        ctx.drawImage(plates,n%2*a+5,Math.floor(n/2)*b+5,a-10,b-10,0,0,w,h);
        drawn = true;
      }
    }
    ctx.restore();
    if (!drawn) return false;
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#100b0877');shade.addColorStop(.32,'#100b0811');
    shade.addColorStop(.7,'#100b08cc');shade.addColorStop(1,'#100b08fa');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    return true;
  }
  T.readLetters=function(count,dt,text){
    const s = String(text || '');
    // 按每字耗时扣除帧预算，低帧率下也不会跨过标点停顿。
    let next=Math.min(s.length,count||0), budget=Math.max(0,dt||0);
    while(budget>0&&next<s.length){
      const i=Math.floor(next), prev=s[i-1];
      const rate=/[。！？…—]/.test(prev)?4.2:/[，、；：]/.test(prev)?7.5:13.5;
      const cost=(i+1-next)/rate;
      if(budget<cost){next+=budget*rate;break;}
      budget-=cost;
      next=i+1;
    }
    if(Math.floor(next/2)>Math.floor(count/2)&&!/[，。！？…—、；：]/.test(s[Math.floor(next)-1]))T.Audio?.playSFX?.('type');
    return next;
  };
  let shotTime=0;
  function advance(){
    const previous=current?.art||current?.cg;
    const nextMusic=queue[0]?.music;
    if(resume&&T.Audio?.bgmName===resume&&(!nextMusic||nextMusic===resume))bgmShift(resume);
    resume=null;
    current=queue.shift()||null;
    time=0;
    if(!previous||previous!==(current?.art||current?.cg))shotTime=0;
    if(!current)return;
    current.count=0;
    if(current.music)bgmShift(current.music==='silence'?'pause':current.music);
    if(current.sound)sfx(current.sound);
  }
  function enqueue(state,e,shots){
    const busy=current;
    for(const shot of shots){
      const {actor,line,fallback}=shot;
      const available=present(state,actor);
      queue.push({...shot,title:e.title,fx:shot.fx||e.fx,actor:available?actor:'',
        line:available?line:(fallback||'军士：守住阵脚！'),
        cast:(shot.cast||[actor]).filter(id=>id&&present(state,id))});
    }
    if(!busy)advance();
  }
  function opening(state,town){
    if(!allowed(state,town))return;
    const e=byTown[town], shots=[{...e.prelude,sound:'drum'}];
    if(town==='chibi')shots[0].cg='jiangdong';
    if(town==='guandu'&&!state.storyState?.flags?.stage_crossing)story(state,'EV_08');
    if(town==='xuchang'){
      shots[0]={actor:'dengai',line:'山道再险，也要抢在援兵前面。'};
      enqueue(state,e,[...shots,{actor:'jiangwei',line:'急传剑阁，守住归路！'}]);
      return;
    }
    if(town==='jianye'){
      enqueue(state,e,[{line:'江雾渐散，两岸旌旗相望。'},{actor:'lukang',line:'沿江诸营，各守本汛。'}]);
      return;
    }
    if(town==='guangzong'){
      shots[0].duration=1.6;
    }
    if(town==='sishui'&&state.storyState?.flags?.ev_05_done)return;
    if(town==='sishui'){
      for(const name of ['俞涉','潘凤'])shots.push({actor:'huaxiong',line:name+'出阵，刀下落马！',
        cast:['huaxiong','jingbing'],move:'rush',sound:'blade',duration:.86});
    }
    if(town==='hulao'){
      const charges=(T.BATTLE_PRELUDES?.hulao||[]).slice(0,-2);
      for(const beat of charges)shots.push({line:beat.text,cast:['lvbu',beat.actor],move:'rush',sound:'horse',duration:beat.duration});
    }
    if(town==='hanzhong')Object.assign(shots[0],{cast:['huangzhong','xiahouyuan'],move:'rush',sound:'blade'});
    if(town==='jiangxia'||town==='chibi')shots.push({...e.open,move:'rush',sound:town==='chibi'?'drum':'horse'});
    else shots.push(e.open);
    if(town==='sishui')shots.push({actor:'guanyu',line:'请斩华雄，酒留待归时。',fallback:'军士：请拨一队人马出关迎敌！'});
    if(town==='hulao'){
      shots.push({actor:'guanyu',cast:['zhangfei','guanyu'],line:'我从侧翼截他！'},
        {actor:'liubei',cast:['zhangfei','guanyu','liubei'],line:'合兵！莫让他冲散前军！'});
    }
    if(town==='qingfeng')shots.push({actor:'liubei',cast:['liubei','guanyu','zhangfei'],line:'并肩进击，先夺寨门！'});
    enqueue(state,e,shots.map((s,i)=>({...s,phase:'阵 前',cg:town==='hulao'&&i>=shots.length-2?'hulao_duel':s.cg})));
  }
  function midBattleCue(b){
    if(!b.isSiege||b.isBranch||b.stageHalf||!allowed(b.state,b.townId))return;
    b.stageHalf=true;
    const e=byTown[b.townId],shot={...e.half,move:'rush',sound:'drum'};
    if(b.townId==='hulao'){
      shot.sound='horse';
      const target=b.aliveAllies()[0];
      if(target&&present(b.state,target.id))shot.line+=' [锁定:'+target.name+']';
    }
    enqueue(b.state,e,[{...shot,phase:'战 局 生 变'}]);
  }
  function after(state,town){
    if(!allowed(state,town))return;
    const e=byTown[town],shots=[];
    if(town==='guangzong')shots.push({line:'',music:'pause',duration:.6,fx:'smoke'});
    if(town==='jingzhou')shots.push({actor:'pangtong',line:'子敬，江陵城下，又见面了。'});
    if(town==='changan'||town==='xuchang')return enqueue(state,e,[{art:town,line:town==='changan'?'长安城门大开，先遣人巡视仓廪。':'许昌已定，军报正往江东。'}]);
    shots.push({...e.after,fx:town==='guangzong'?'smoke':town==='wuzhang'?'lamp':'dust'});
    enqueue(state,e,shots.map(s=>s.line?{...s,art:town,phase:s.fx==='lamp'?'追 思':'捷 报'}:s));
  }
  function story(state,id){
    if(id==='oath'&&allowed(state,'taoyuan')){
      state.storyState??={};
      (state.storyState.flags??={}).stage_oath=true;
      const e=byTown.taoyuan,cast=['liubei','guanyu','zhangfei'];
      enqueue(state,e,[e.prelude,{...e.open,cast:cast.slice(0,2)},{...e.half,cast},
        {cast,line:'',sound:'cup',duration:.9},{...e.after,cast}].map(s=>({...s,art:'taoyuan',music:null})));
    }
    if(id==='EV_08'&&allowed(state,'guandu')&&!state.storyState?.flags?.stage_crossing){
      state.storyState??={};
      (state.storyState.flags??={}).stage_crossing=true;
      enqueue(state,byTown.guandu,[
      {actor:'jingbing',line:'守关有责，行人须验过文书。'},{actor:'guanyu',line:'过了汴水，便可去寻兄长。'}]);
    }
    if(id==='EV_11'||id==='EV_12'){
      const e=byTown.jianye;
      enqueue(state,e,[{line:e.endings[id],duration:2.6,fx:'lamp'}]);
    }
    const e=byTown.baidi;
    if(allowed(state,'baidi')){
      if(id.startsWith('A2_E08')&&!state.storyState?.flags?.won_maicheng_breakout)enqueue(state,e,[e.prelude]);
      if(id.startsWith('A2_E09'))enqueue(state,e,[e.open]);
      if(id.startsWith('A2_E10')&&!state.storyState?.flags?.yiling_settled)enqueue(state,e,[e.half,e.after]);
    }
    if(id.startsWith('A2_E05')&&allowed(state,'chengdu'))enqueue(state,byTown.chengdu,[{line:'雒城箭落。军中为庞士元举哀。',music:'pause',duration:.6,fx:'lamp'}]);
  }
  function bgDim(ctx,w,h){
    const g=ctx.createRadialGradient(w/2,h*.42,20,w/2,h*.42,w*.6);
    g.addColorStop(0,'rgba(28,21,16,.69)');
    g.addColorStop(1,'rgba(8,9,14,.98)');
    ctx.fillStyle=g;
    ctx.fillRect(0,0,w,h);
  }
  function shake(t){return t<.38||t>.62?0:Math.sin(t*110)*6;}
  function spriteMove(i,n,t,rush){
    const u=Math.min(1,t*2.7);
    if(rush)return !i?Math.sin(u*Math.PI*.73)*95:Math.max(0,t-.42)*520;
    return i===n-1?-180*(1-u)**3:0;
  }
  function particles(ctx,fx,w,h,t){
    if(fx==='water'){
      ctx.save();
      for(let layer=0;layer<3;layer++){
        const level=h*(1-t*.52+layer*.07);
        ctx.fillStyle=['#b1ecffd0','#39789fda','#163954ed'][layer];
        ctx.beginPath();
        ctx.moveTo(0,h);
        for(let x=0;x<=w+6;x+=6)ctx.lineTo(x,level+12*Math.sin(x*.026+layer+t*14));
        ctx.lineTo(w,h);
        ctx.fill();
      }
      ctx.restore();
    }
    for(let i=0;i<36;i++){
      const x=(i*139)%w,y=(i*71+t*180)%(h*.68);
      ctx.beginPath();
      if(fx==='slash'||fx==='arrows'){
        const a=(i*53+t*680)%w;
        ctx.strokeStyle=i%2?'#f7cb81':'#e06c38';
        ctx.lineWidth=fx==='slash'?2:1;
        ctx.moveTo(a,y);
        ctx.lineTo(a-42,y-21);
        ctx.stroke();
      }else{
        const smoke=fx==='smoke',petal=fx==='petals';
        ctx.fillStyle=fx==='water'?'#79ceef':petal?'#f2bec1':smoke?'rgba(80,76,72,.4)':fx==='fire'?'#ff8134':'#c3a36e';
        ctx.ellipse(x+Math.sin(t*4+i)*20,petal?y:h*.7-y,smoke?26:petal?5:2,smoke?19:2,t*4+i,0,Math.PI*2);
        ctx.fill();
      }
    }
    if(fx==='lamp'){
      ctx.fillStyle='#ffd183';
      ctx.beginPath();
      ctx.ellipse(w/2,h*.47,8*(1-t),22*(1-t),0,0,Math.PI*2);
      ctx.fill();
    }
  }
  function draw(ctx,ren,w,h){
    if(!current)return;
    T.UIHitbox?.beginFrame();
    const {cast,actor,line,move,title,fx}=current,t=T.Game?.state?.journey?.still ? .32 : Math.min(1,time/(current.duration||1.8));
    ctx.save();
    ctx.globalAlpha=current.dim?Math.min(1,current.dim*1.8):1;
    bgDim(ctx,w,h);
    ctx.globalAlpha=1;
    const illustrated=illustrate(ctx,current.art||current.cg,w,h,ren);
    if(move==='rush'&&!T.Game?.state?.journey?.still&&!T.Game?.settings?.reducedShake)ctx.translate(shake(t)*(current.force??1),0);
    if(!illustrated)particles(ctx,fx,w,h,t);
    if(!illustrated)cast.forEach((id,i)=>{
      const motion=current.motion||'';
      const offset=motion.includes('knockback')?t*140:motion.includes('right')?180*(1-Math.min(1,t*3)):spriteMove(i,cast.length,t,move==='rush');
      const x=w/2+(i-(cast.length-1)/2)*184+offset;
      ctx.save();
      if(i&&move==='rush')ctx.globalAlpha=Math.max(0,1-(t-.42)*2);
      T.Staging.portrait(ctx,ren,T.GENERALS[id]||T.RosterCatalog?.getById(id)||{id},x-72,h*.42-72,144,line,time,!actor||actor===id);
      ctx.restore();
    });
    if(illustrated&&cast.length===1)T.Staging.portrait(ctx,ren,T.GENERALS[cast[0]]||{id:cast[0]},44,h*.52,96,line,time);
    ctx.fillStyle='#17110ddd';ctx.fillRect(w-126,14,112,42);
    ren.drawText(ctx,'跳过本段  »',w-70,26,'#ffe0a0',15,'center',true);
    if(current.phase)ren.drawText(ctx,current.phase,w/2,54,'#efdbab',16,'center',true);
    if(!illustrated||current.cg!=='hulao_duel')ren.drawText(ctx,title,w/2,88,'#eac67f',24,'center',true);
    const name=current.label||actor&&(T.GENERALS[actor]||T.RosterCatalog?.getById(actor))?.name;
    if(name)ren.drawText(ctx,name,w/2,h*.67,'#ecc488',19,'center',true);
    // 先按全文排版，再逐字揭示，避免行首标点与居中抖动。
    const parts=ren.wrapPlainText?.(ctx,line,w-160,21,false)||[line];
    let remaining=Math.floor(current.count);
    const gap=Math.min(29,Math.floor((h*.26-54)/Math.max(1,parts.length)));
    parts.forEach((str,i)=>{
      const visible=str.slice(0,remaining);
      remaining=Math.max(0,remaining-str.length);
      if(!visible)return;
      if(parts.length>1)ren.drawText(ctx,visible,80,h*.74+gap*i,'#fff1d7',21,'left',false);
      else{
        ctx.save();
        ctx.font='21px HanText, '+T.CONFIG.FONT;
        const width=ctx.measureText?.(str)?.width||str.length*21;
        ctx.restore();
        ren.drawText(ctx,visible,Math.round((w-width)/2),h*.74,'#fff1d7',21,'left',false);
      }
    });
    if(line)ren.drawText(ctx,current.count<line.length?'确认 · 显示全文':'确认 · 继续',w/2,h-42,'#d3b47c',15,'center',false);
    ctx.restore();
  }
  // 史录与现场共用取景规则，不重放战斗脚本。
  function campaignArt(n,beat){
    if(!beat)return null;
    if(beat===n.prelude)return ({bianshui:'bianshui',changban:'changban',dingjun:'dingjun',
      nanzhong:'nanzhong',taoxi:'taoxi',mianzhu:'yinping',xiling:'xiling'})[n.key];
    if(beat===n.midBattleCue)return ({xiangfan_water:'xiangfan_water',yiling:'yiling'})[n.key];
    return beat===n.postBattleBeats&&n.key==='jiange'?'jiange':null;
  }
  const stage=T.EventStage={
    campaignArt,
    opening,after,story,midBattleCue,present,allowed,draw,illustrate,
    campaign(state,n,beat){
      if(!beat)return;
      const lines=T.Front.dialogue(state,beat,n);
      // 涨水旁白并入战场消息，随后保留两句武将转折。
      if(['xiangfan_water','yiling'].includes(n.key)&&beat===n.midBattleCue&&lines[0]?.speaker==='旁白')lines.shift();
      const shots=[];
      const mourning=n.holdTurns&&beat===n.postBattleBeats;
      const music=mourning?null:beat.bgmShift?.split('bgm_')[1];
      if(beat.bgmShift?.includes('600ms'))shots.push({line:'',music:mourning?'silence':'pause',duration:.6});
      const fx=n.key==='maicheng_breakout'&&beat===n.midBattleCue?'arrows':n.key==='xiangfan_water'||beat.sfx==='water_flow'?'water':beat.sfx==='fire_whoosh'?'fire':
        beat.sfx==='blade_clash'?'slash':n.key==='mianzhu'?'lamp':'smoke';
      const sound={horse_neigh:'horse',blade_clash:'blade',war_drum:'drum',
        water_flow:'water',rain_heavy:'water',flood_roar:'water',fire_whoosh:'fire',mountain_wind:'wind'}[beat.sfx];
      for(const [i,l] of lines.entries()){
        const speaker=l.speaker;
        const actor=Object.keys(T.GENERALS).find(id=>T.GENERALS[id].name===speaker)||
          n.enemyIds[n.enemyNames.indexOf(speaker)]||'';
        shots.push({art:beat===n.postBattleBeats?n.key:null,line:l.text,label:speaker==='旁白'?'':speaker,cast:actor?[actor]:[],
          duration:Math.min(3.8,1.5+l.text.length*.065),sound:i?null:sound,music:i?null:music,
          move:beat.spriteMove||beat.shake?'rush':'',motion:beat.spriteMove,dim:Number(beat.bgDim)||.4,
          force:{light:.5,medium:1,heavy:1.6}[beat.shake]||0});
      }
      const title=beat===n.midBattleCue?({xiangfan_water:'汉水暴涨',yiling:'暑夏连营烈焰'}[n.key]||n.name):n.name;
      // cg 只切换背景，保留战场提示原有的计时与跳过行为。
      const cg=campaignArt(n,beat);
      if(cg)for(const shot of shots)shot.cg=cg;
      const phase=beat===n.prelude?'阵 前':beat===n.midBattleCue?'战 局 生 变':mourning?'鸣 金 · 撤 军':'战 后 军 报';
      for(const shot of shots)shot.phase=phase;
      enqueue(state,{title,fx},shots);
    },
    withdrawal(state,n){
      const fire=n.id==='yiling';
      enqueue(state,{title:n.name,fx:fire?'fire':'arrows'},[
        {music:'pause',sound:'drum',move:'rush',cast:fire?['liubei']:['jingbing'],
          line:fire?'东风已起！沿江数营同时起火！':'追兵已截断临沮小道！'},
        {sound:'horse',move:'rush',line:fire?'断后诸军，护送陛下退往白帝城！':'护住伤兵，趁夜出城！'}
      ]);
    },
    get current(){return current;},
    update(dt){
      if(!current)return false;
      shotTime+=dt;
      if(current.art||current.line){
        time+=dt;
        current.count=T.readLetters(current.count,dt,current.line);
        if(current.count>=current.line.length){
          const hold=current.line.length ? (current.art==='taoyuan'?3:current.art?2.4:1.15) : 0;
          current.fullAt??=time;
          if(time>=Math.max(current.duration||0,current.fullAt+hold))advance();
        }
        return true;
      }
      time+=dt*(!current.music&&T.CONFIG.BATTLE_SPEED===2?2:1);
      if(time>=(current.duration||1.8))advance();
      return true;
    },
    tap(x,y){
      return this.skip(!(x>=T.CONFIG.WIDTH-126&&y<=60));
    },
    skip(read=false){
      if(!current)return false;
      if(read&&current.count<current.line.length){current.count=current.line.length;return true;}
      if(!read)queue=[];
      advance();
      return true;
    }
  };
  Object.assign(T.DirectorLab,{bgDim,shake,spriteMove,sfx,bgmShift,midBattleCue});
  T.CutscenePlayer.stage=stage;
})(window.TSG);
