// 行旅见闻只随本局存档。已读文本另存，供二周目逐句比对。
(function(T){
  const J=T.Journey={};
  // 随行札记是本作的人物刻画，与原有史料分栏。
  T.characterNotes={
    liubei:'草鞋、粗酒、半碗米，都是玄德一路记挂的小事。他要的是一座让逃难的人肯放下行李的城。遇上败局，他往往先问城外还有多少人没能过河。',
    guanyu:'云长少言，记人却很准。一餐饭，一匹马，一次托付，他都记在心里。战场上敢直取敌将，到了还人情的时候，反而常肯绕远路。',
    zhangfei:'翼德在自家桃园摆了酒，也给迟归的乡人留了碗。他最恼别人把胆怯当作怯战，却不懂手下的小卒为何一听见他的脚步就发抖。',
    zhaoyun:'子龙点兵时习惯从队尾走到队首。队首的人知道往哪里去，队尾的人却常是第一个被落下的。护送百姓时，他总把坐骑让给走不动的人。',
    zhugeliang:'孔明案头的地图上，驿道旁密密写着井泉、粮仓与脚程。他最怕的不是敌军识破一计，而是一场秋雨，把十日的军粮困在山里。',
    jiangwei:'伯约在陇右长大，认得山口每一道风。归汉后他常在军帐里画故乡的路。图上那条最熟悉的归途，偏偏也是最难走的一条。',
    caocao:'孟德在诸侯席上听过太多豪言。轮到他开口，问的却是粮车何时到、谁肯领第一队先行。他信赏罚，也懂一纸檄文能抵多少兵马。',
    sunquan:'仲谋接过父兄的旧部，先要学会听两种声音。江岸的将领说北军可击，堂上的士人说江东须守。他把两边的人都留在案前。',
    zhouyu:'公瑾听得出一根琴弦走调，也分得清夜里几支船队的桨声。旁人只见他临阵从容，少有人看见他一遍遍校过的水路与风向。',
    zhangjiao:'起初，百姓来找大贤良师求一碗治病的水。后来，有人带着锄头和孩子来问，明年还有没有田种。黄巾越聚越多，问题也越来越难答。',
    dongzhuo:'仲颖习惯用边军的法子解决朝堂争执。身后的铁骑能让满殿公卿噤声，却不能令城门外的粮车多走一步。',
    lvbu:'奉先最擅长在两军尚未站稳时找准空隙。战场之外，他也总在寻找能容身的地方，只是昨日的盟誓常在下一次抉择时变得太轻。',
    huaxiong:'汜水关前的酒还没凉，阵上的鼓声已经变了。西凉军推他出阵，看中的正是他能在第一轮冲锋里打散对手的胆气。',
    simayi:'仲达读军报，常把捷报搁下，先看粮秣折耗。他肯让对手多赢几场小仗，只要山道上的车辙一天比一天浅。',
    pangtong:'士元献计，喜欢先说最坏的结果。帐中诸将听得皱眉，他才慢慢指出哪条路能省下一月粮草，又要拿什么去换。',
    machao:'孟起辨得出西凉战马踏过碎石的声音。每逢骑队从营前经过，他都会多看一眼鞍上人的装束，仿佛还能从中认出旧日乡邻。',
    huangzhong:'汉升不与年轻人争先，他让对方先放三箭。轮到自己时，他先看一眼风里的旗尾，等靶场静下来才张弓。',
    yuanshao:'本初的营门外总停满诸侯使者的车马。每封来书都说愿听盟主号令，可一问谁先渡河，席间便只剩翻动竹简的声音。'
  };

  const initialized=new WeakSet();
  J.book=function(s){
    let b=s.journey;
    const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
    if(!object(b))b=s.journey={};
    if(!initialized.has(b)){
      for(const key of ['people','visits','duels','bosses','steps','locals','ledger'])if(!object(b[key]))b[key]={};
      for(const key of ['lines','notes','squads','reports'])if(!Array.isArray(b[key]))b[key]=[];
      for(const key of Object.keys(b.ledger)){
        const row=b.ledger[key];
        if(!object(row)){delete b.ledger[key];continue;}
        if(!Number.isFinite(row.income))row.income=0;
        if(!Number.isFinite(row.cost))row.cost=0;
        if(!object(row.by))row.by={};
      }
      b.reports=b.reports.filter(object);
      initialized.add(b);
    }
    return b;
  };
  const completed=(s,id)=>(s.completedBranches||[]).includes(id);
  const brothers=s=>s.recruitedBrothers||{};
  const present=(s,id)=>s.party.some(g=>g.id===id)&&!T.isSpeakerDeceased?.(T.GENERALS[id]?.name,s);
  const line=(speaker,text)=>({speaker,text});
  J.meet=function(s,id,where){
    const people=J.book(s).people;
    const entries=people[id]||(people[id]=[]);
    if(!entries.some(e=>e.where===where)) entries.push({chapter:s.chapterIdx+1,where});
  };
  J.note=function(s,town,speaker,text,tag){
    const notes=J.book(s).notes;
    if(!notes.some(n=>n.text===text))notes.push({town:town.id,speaker,text,tag});
  };
  J.visit=function(t){
    const s=t.state,b=J.book(s),id=t.town.id;
    b.visits[id]=true;
    if(id==='taoyuan'&&brothers(s).oathDone&&!b.bowls&&present(s,'zhangfei')&&present(s,'guanyu')){
      b.bowls=true;
      t.playDialog([line('张飞',!b.villageAid?'先前只留了一碗，谁知一来就是两个兄长！走，去问问乡亲，谁愿随咱守村。':'桃花又开了。大哥、二哥，来，坐回咱们结义那张桌子。')]);
    }
    if(id==='guangzong'&&s.townOwners[id]==='shu'&&!b.harvest){
      b.harvest=true;b.locals.guangzong='农妇';
      t.playDialog([line('农妇',b.seed?'埋在墙根的种粮一粒也没少。将军，明春咱能下种了吧？':'仗打完了，我把锄头从井里捞起来了。明春能下种了吧？')]);
    }
  };
  J.greet=function(t,n){
    const s=t.state,id=t.town.id,b=J.book(s);
    if(n.rosterId)J.meet(s,n.rosterId,'初见于'+t.town.name);
    if ((s.chapterIdx||0)===0 && ['taoyuan','zhuojun'].includes(id) && ['info','hint','banter'].includes(n.kind)) {
      const trio=['liubei','guanyu','zhangfei'].every(k=>present(s,k));
      if(trio && brothers(s).oathDone && !b.villageAid){
        t.playDialog([
          line('刘备','我等三人愿守住村口，可两条山路相隔甚远。乡亲们可愿出力？'),
          line(n.name,'村里有三十户，每户出一人，再凑些米钱。家里的老小，就托付给三位了。'),
          line('关羽','我带十人守东路。夜里以三声梆响为号，听到就来接应。'),
          line('张飞','西路归俺！再拨十人跟玄德兄巡村。锅里的热粥，回来人人有份！'),
          line('刘备','备在此谢过。今日收下的每一粒米，日后都要还给乡亲。'),
          line('乡勇应募','三队各增兵力上限 10，乡亲资助黄金 150。')
        ],()=>{
          if(b.villageAid)return;
          b.villageAid=true;
          for(const u of s.party.filter(g=>['liubei','guanyu','zhangfei'].includes(g.id))){
            u.villageGuard=(u.villageGuard||0)+10;
            T.recalcGeneral(u,s);
          }
          T.changeGold(s,150,'乡里资助');T.Audio?.playSFX('recruit');T.Save?.save('auto',s);
        });return true;
      }
      if(!trio&&!brothers(s).oathDone){
        if(id==='taoyuan'&&!brothers(s).zhangfei&&n.kind==='info'&&!b.sent){
          b.sent=true;t.playDialog([line(n.name,'烦你给桃树下的张飞捎句话。酒先别开，给回村的人留一碗。')]);return true;
        }
        const next=!present(s,'zhangfei')?'张飞正在桃园村的桃树下分粥，找他谈谈吧。':'往西去涿郡，在市集找一位红面长髯的关壮士。';
        t.playDialog([line(n.name,n.kind==='hint'?'天黑前，山口还得添几个人守夜。'+next:next),
          line('刘备','待我邀得同伴，便回来同乡亲商量守村的事。')]);return true;
      }
      if(b.villageAid && n.kind==='info'){
        t.playDialog([line(n.name,'昨夜三更，东路的梆子一响，西路的人也赶到了。大伙儿终于睡了个好觉。')]);return true;
      }
    }
    if(n.kind!=='info')return false;
    b.locals[id]=n.name;

    if(id==='qingfeng'&&!b.seed&&s.townOwners.guangzong!=='shu'){
      b.seed=true;t.playDialog([line(n.name,'有位逃难的大嫂在等人，听说你们要去广宗。'),line('广宗来的农妇','我家种粮就埋在东墙根。打到广宗，能不能替我照看一眼？')]);return true;
    }
    return false;
  };
  J.join=function(t,id,lines){
    const s=t.state,b=J.book(s),z=id==='zhangfei';
    J.meet(s,id,'相约于'+t.town.name);
    const extra=[];
    if(z)extra.push(line('刘备',b.sent?'乡亲托我传话，酒先别开，给回村的人留一碗。':'壮士，村口还有几户人家没赶回来，锅里能给他们留些饭吗？'));
    if(present(s,z?'guanyu':'zhangfei'))extra.push(z?
      line('关羽','方才路上就听见壮士的声音。今日与玄德同行，可愿同往？'):
      line('张飞','玄德兄说要寻个能托付后背的人。我看你这双手，稳得很！'));
    return extra.concat(lines);
  };
  J.inn=function(t){
    const s=t.state,b=J.book(s);
    if(!completed(s,'nanzhong_gongxin')||b.south)return false;
    b.south=true;
    const who=s.party.find(g=>['wangping','zhaoyun','zhugeliang'].includes(g.id)&&present(s,g.id));
    t.playDialog([line(who?.name||'宿屋掌柜','南中那条路，去时要征向导，回来倒是当地人送了几十里。今晚这包茶，还是他们塞进鞍袋的。')]);
    return true;
  };
  J.tavern=function(s,town,text){
    const out=[line('酒馆掌柜',text)];
    J.note(s,town,'酒馆掌柜',text);
    const boxes={taoyuan:['t_ty_gold','t_zj_blade'],yuyang:['t_yy_mount'],xuzhou:['t_xz_chitu','t_gz_book']};
    const entry=J.book(s).notes.find(n=>n.text===text);
    if(entry&&boxes[town.id])entry.boxes=boxes[town.id];
    if(town.id==='zhuojun')J.book(s).locals.zhuojun='行商';
    if(town.id==='zhuojun')out.push(line('行商','白马那边有匹赤马，跑得比渡船的影子还快。'));
    if(town.id==='guandu')out.push(line('老卒','都说马快。那天我见他护着车上的老小，却一步也没催。'));
    if(completed(s,'baima_duxing')&&present(s,'guanyu'))out.push(line('关羽','马快，是为追上故人。车慢，是怕颠着家眷。'));
    out.slice(1).forEach(l=>J.note(s,town,l.speaker,l.text,'baima_duxing'));
    return out;
  };
  J.todo=function(s,t){
    const b=J.book(s),tags=[];
    if(!b.visits[t.id])return '';
    if(s.chapterIdx>=3&&t.hiddenGeneral&&!s.recruitedHidden?.[t.id]&&!s.recruitedHidden?.[t.hiddenGeneral]&&
      !s.party.concat(s.reserves||[]).some(u=>u.id===t.hiddenGeneral))tags.push('访将');
    if(b['room_'+t.id]&&!s.workshops?.[t.id])tags.push('机关');
    if(Object.values(T.BRANCHES).some(x=>x.triggerTowns.includes(t.id)&&s.chapterIdx>=(x.minChapter??x.triggerChapter)&&!completed(s,x.id)))tags.push('外传');
    return tags.join('·');
  };
  J.rematch=function(b){
    const s=b.state,id=b.townId;if(!b.isSiege||!id||b.isBranch)return;
    const old=J.book(s).duels[id];
    const boss=b.enemies[0];
    if(!boss)return;
    if(old?.id===boss.id&&old.result)return line(boss.name,({lost:'上回你军兵尽退去，今日补齐了？',won:'上次丢了城，这回我不会再退。',fled:'昨日你收兵避战，今日可敢接阵？'})[old.result]);
  };
  J.cash=function(s,amount,kind){
    if(!amount)return;
    const ledger=J.book(s).ledger;
    const ch=ledger[s.chapterIdx]||(ledger[s.chapterIdx]={income:0,cost:0,by:{}});
    if(amount>0)ch.income+=amount;else ch.cost-=amount;
    ch.by[kind]=(ch.by[kind]||0)+amount;
  };
  J.result=function(b,result){
    if(!b.isBranch)J.book(b.state).lastLog=b.battleLog.slice();
    if(!b.isSiege||!b.townId||b.isBranch||!b.enemies[0])return;
    const book=J.book(b.state), past=book.reports;
    const rec={town:b.townId,id:b.enemies[0].id,result,turn:b.turnNum,first:b.firstLoss,
      form:b.getEffectiveFormation().name,chapter:b.state.chapterIdx+1,
      actors:[...new Set(b.state.party.concat(b.enemies).map(g=>g.id))]};
    book.duels[b.townId]=rec;
    past.unshift({...rec,log:book.lastLog});
    if(past.length>4)delete past[4].log;
    past.length=Math.min(36,past.length);
  };
  J.switchHint=function(d){
    const map=d.runMap||d.dungeon.map;
    for(let y=0;y<map.length;y++){
      const x=map[y].indexOf('L');if(x<0)continue;
      const dir=(x===d.px?'':x<d.px?'西':'东')+(y===d.py?'':y<d.py?'北':'南');
      if(d.isDungeonTileExplored(x,y))d.gateFlash={x,y,end:Date.now()+2600};
      T.Game.toast((dir||'近处')+'传来铁链滑落声');return;
    }
  };
  J.boxes=function(d){
    let open=0,seen=0;
    for(const [key,box] of Object.entries(d.floorChests||d.dungeon.chests||{})){
      if(d.state.openedDungeonChests?.[box.id])open++;
      else if(d.isDungeonTileExplored(...key.split(',').map(Number)))seen++;
    }
    return '已开 '+open+' 箱 · 见过未开 '+seen+' 箱 · 机关'+(d.switchOn?'已开':'未开');
  };
  const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  J.townArt=function(t,c,ox,oy,time){
    const s=t.state,id=t.town.id,b=J.book(s);
    const beat=b.still?0:time/650;
    c.save();c.translate(ox,oy);
    const r=(...args)=>rect(c,...args),wood='#562f28',gold='#f8c760';
    for(const [key,d] of Object.entries(t.layout.doors)){
      const [x,y]=key.split(',').map(v=>32*v);
      if(d.mode==='inn'||d.mode==='tavern'){
        r(x-8,y-14,3,38,wood);r(x-21,y-13,15,4,gold);
        for(let k=0;k<5;k++)r(x-20+Math.sin(beat+k)*2,y-9+k*5,12,5,k===3?gold:'#b73629');
      }else if(d.mode==='shop'){
        for(let i=0;i<3;i++){r(x-18+i*6,y,3,18,'#dbdbbd');r(x-19+i*6,y+16,5,3,gold)}
        r(x-22,y+11,22,4,wood);r(x-22,y+23,22,4,wood);
      }else if(d.mode==='fastTravel'){
        r(x-13,y-8,6,34,wood);r(x-17,y-6,14,5,gold);r(x-15,y+4,10,3,'#d09161');
      }
    }
    if(id==='taoyuan'){
      for(let i=0;i<22;i++)r(294+i*3,364-i*3+(i%4)*3,4,3,i%2?'#ffd7bc':'#ef8682');
      c.save();c.translate(28,0);
      r(410,267,9,40,wood);
      for(let i=0;i<9;i++)r(410-i*4,271-i*3,10,7,wood);
      r(412,272,3,31,'#a05c38');
      for(let i=0;i<7;i++)r(414+i*4,278-i*4,7,6,wood);
      for(const [x,y] of [[367,238],[422,239],[382,224],[409,221],[391,240],[431,231],[400,231]]){
        r(x-3,y+5,30,14,'#883f51');r(x+2,y+17,21,6,'#893950');
        r(x,y,25,16,'#dc6b78');r(x+5,y-4,16,9,'#f89891');
        r(x+2,y+3,9,6,'#ffb6a3');r(x+16,y+7,6,4,'#ffc3a6');
        r(x+5,y,4,4,'#fff0cd');r(x+12,y+12,5,4,'#ff9988');
      }
      for(let i=0;i<6;i++)r(380+i*11+5*Math.sin(i+beat),254+(beat*9+i*8)%42,3,3,'#ffbbba');
      c.restore();
      r(384,306,34,8,wood);
      for(let i=0;i<(brothers(s).oathDone?3:1);i++){r(386+i*11,303,8,3,'#fff4da');r(388+i*11,306,4,2,'#b2dacf')}
    }
    if(t.styleKey==='water'||t.styleKey==='pass'){
      const ship=t.styleKey==='water',burnt=id==='chibi'&&s.townOwners.chibi==='shu';
      if(burnt&&b.redCliffs==null)b.redCliffs=s.chapterIdx;
      const wreck=burnt&&s.chapterIdx===b.redCliffs;
      let y=24+Math.round(Math.sin(beat)*2);
      if(ship){
        r(70,y,40,6,wood);r(75,y+6,30,4,'#915034');r(89,y-(wreck?9:20),3,wreck?9:20,wood);
        if(!wreck)for(let i=0;i<5;i++)r(93,y-19+i*3,4+i*2,3,burnt?'#e2bb7c':'#fff1ca');
        if(burnt&&!wreck)T.Renderer.drawPlayerSprite(c,112,0,'left',0,'#607763',{id:'soldier'},false,{roleKind:'hint'});
      }
      if(!ship||wreck)for(let i=0;i<5;i++)r(82+Math.sin(beat+i)*5,24-(i*5+beat*4)%24,7,5,'#ded0b176');
    }
    if(s.townOwners[id]==='shu'){r(34,18,3,42,wood);r(37,18,18,16,'#226047');r(42,21,5,9,gold)}
    c.restore();
  };
  J.pose=function(t,n,time){
    const x=t.px-n.x,y=t.py-n.y;
    if(Math.abs(x)+Math.abs(y)>2){n.greeted=false;return}
    if(!n.greeted){n.greeted=true;n.hello=time}
    n.dir=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
    if(time-n.hello>1100||J.book(t.state).still)return;
    return n.generalId==='zhangfei'?'wave':n.kind==='hint'?'point':n.kind==='info'?'shake':'bow';
  };
  J.hand=function(c,x,y,n,pose,time){
    if(!pose)return;
    const sign=n.dir==='left'?-1:1,h=Math.sin((time-n.hello)/90);
    if(pose==='bow'){
      rect(c,x+9,y+14,14,6,'#442d28');rect(c,x+12,y+15,8,4,'#f6bc83');
    }else if(pose!=='shake'){
      const dx=16+sign*(pose==='wave'?13:15);
      rect(c,x+dx-4,y+12,8,5,n.color);rect(c,x+dx-2,y+(pose==='wave'?8+3*h:12),5,5,'#ffd69b');
    }
  };
  J.spread=function(t,i){
    if(i>2||t.moving||t.mode!=='explore'||t.workshop||t.lake){t.restAt=0;return}
    if(!t.restAt)t.restAt=Date.now();
    if(Date.now()-t.restAt<1150||J.book(t.state).still)return;
    const x=t.px+(i===1?-1:1),y=t.py;
    if(!t.isWalkable(x,y)||t.layout.doors[x+','+y]||t.trail.slice(2).some(p=>p.x===x&&p.y===y)||(t.npcs||[]).some(n=>n&&n.x===x&&n.y===y))return;
    return {x,y,dir:'down'};
  };
  J.field=function(c,w,x,y,time){
    const s=w.state,b=J.book(s);
    rect(c,314*32-x+12,32*32-y+9,4,20,'#5d3424');
    rect(c,314*32-x+2,32*32-y+6,26,8,'#f5cf87');
    if(Math.abs(s.playerX-314)+Math.abs(s.playerY-33)<=3){
      T.Renderer.drawBox(c,285,74,390,36);
      T.Renderer.drawText(c,'← 沿大路往西去涿郡　·　向东回桃园 →',480,82,'#ffe1a2',15,'center');
    }
    if(!w.moving||b.still)return;
    const ch=T.getTile(w.toX,w.toY);
    const px=(w.fromX+(w.toX-w.fromX)*w.moveProgress)*32-x+16;
    const py=(w.fromY+(w.toY-w.fromY)*w.moveProgress)*32-y+28;
    if(ch==='B'||ch==='T'||ch==='.')for(let i of [-1,1])rect(c,px+10*i-4,py,8,2,ch==='B'?'#afe6ee':'#a2db75');
  };
  J.flag=function(c,x,y,owner,type){
    const friendly=owner==='shu';
    const facCol = friendly ? '#104c35' : ((T.FACTION_META && T.FACTION_META[owner] && T.FACTION_META[owner].color) || '#982927');
    rect(c,x+23,y-4,2,17,'#3a2022');
    for(let k=0;k<4;k++){
      const width=type==='water'?11-2*Math.min(k,3-k):type==='pass'?12-k*3:9;
      rect(c,x+25,y-4+k*2,width,2,facCol);
    }
    if(!friendly)rect(c,x+25,y-2,5,2,'#fff2ca');
    if(friendly)rect(c,x+28,y-2,2,4,'#ffd16e');
  };
  J.wall=function(d,c,ch,x,y,sx,sy){
    const id=d.dungeon.id;
    if(ch==='#'&&d.getTile(x,y+1)!=='#'&&(x+2*y)%4===0){
      if(id==='qingfeng_cave'){for(let i of [8,20])rect(c,sx+i,sy+20,3,12,'#a17846')}
      if(id==='luoyang_tomb'){rect(c,sx+8,sy+10,14,20,'#97908b');rect(c,sx+14,sy+13,2,12,'#443b42')}
      if(id==='chibi_waterway')for(let i=0;i<4;i++)rect(c,sx+9,sy+12+i*4,6+4*(i%2),2,'#87dcde');
    }
    const f=d.gateFlash;
    if(f&&f.x===x&&f.y===y&&Date.now()<f.end&&Math.floor(Date.now()/200)%2)rect(c,sx,sy,32,32,'#ffdb6d88');
  };
})(window.TSG);
