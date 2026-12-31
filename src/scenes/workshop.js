// 城中机关房：每次开启都可重试，只有领取奖励才写入存档。
(function (T) {
  'use strict';
  T.ITEMS.mojing = {
    id:'mojing', name:'墨经残卷', type:'book', hidden:true, unique:true, price:0,
    intBonus:8, spSave:0.06, desc:'智力+8，计策消耗降低6%'
  };
  T.ITEMS.shenbinu = {
    id:'shenbinu', name:'神臂弩', type:'weapon', weaponType:'bow', hidden:true, unique:true, price:0,
    atk:68, armorPierce:0.08, brokenBonus:0.15, desc:'攻击+68，破甲8%，对破甲敌军增伤15%'
  };
  T.GENERALS.huangyueying = {
    id:'huangyueying', name:'黄月英', faction:'shu', str:54, int:92, spd:80,
    baseSoldiers:265, soldierGrowth:93, color:'#dd9550', accent:'#ffdb89',
    recruitable:false, recruitRate:0, weapon:'baiyushan', armor:'bujia',
    bio:'通晓机关术，任军师时机弩计的破甲延长一回合。'
  };
  T.STRATEGIST_TRAITS.huangyueying = {id:'artisan', name:'巧思', desc:'机弩计破甲延长一回合'};
  T.SKILLS.jinu = {
    id:'jinu', name:'机弩计', type:'attack', target:'enemy_all', fx:'rock', power:155,
    sp:10, unlockLv:1, workshop:'longzhong_v', breakTurns:2, desc:'攻敌全军并破甲两回合，月英主计多一回合'
  };
  if (T.SKILL_ORDER.indexOf('jinu') < 0) T.SKILL_ORDER.push('jinu');

  // @ 起点，$ 载物，o 铜座，V 藏匣。数字机关只升起同号桥。
  var rooms = {
    luoyang: {
      name:'洛阳藏书台', title:'移石开藏', theme:'brick',
      hint:'太学烧尽了，石灯却还亮着。灯座底下藏着旧书库的石阶。',
      tip:'把两尊石兽推上铜座，再到北面取书。',
      intro:'焦土下露出两尊石兽。书吏的手迹还留在墙上：「兽归其位，典籍重光。」',
      after:'匣底留着半幅水车图，角上题了四个小字：「隆中水榭」。',
      reward:'书匣里是火中幸存的《墨经残卷》。装备后智力加八，计策消耗降低百分之六。',
      item:'mojing', tiles:[
        '#############',
        '#.....V.....#',
        '#.#..o.o..#.#',
        '#...$...$...#',
        '#..#..#..#..#',
        '#...........#',
        '#.##.....##.#',
        '#.....@.....#',
        '#############'
      ]
    },
    longzhong_v: {
      name:'隆中水榭', title:'三闸引流', theme:'water',
      hint:'石灯下有条竹径。黄姑娘常在溪边试机括，前些日子连桥都会自己翻身了。',
      tip:'踏机关升起同号桥，过三道水闸取图。桥只开一道。',
      after:'绞索还在缓缓转动。竹简上写着：「破甲之后，宜以强弩追击。汉中雪栈有良弩。」',
      intro:'三道翻板桥只用一根绞索。若过得来，我便带上这架机弩，随你们去看看山外的天地。',
      reward:'你倒看得仔细。收好机弩图，先用机弩计破甲，再让猛将上前。',
      tiles:[
        '#############',
        '#.....V.....#',
        '#~~~~~~~~~c~#',
        '#.3.........#',
        '#~~~b~~~~~~~#',
        '#........2..#',
        '#~a~~~~~~~~~#',
        '#.....@...1.#',
        '#############'
      ]
    },
    hanzhong: {
      name:'汉中雪栈', title:'冰上运粮', theme:'snow',
      hint:'城南石灯通着旧粮栈。地上全是冰，推车时得借墙角把车拦下。',
      after:'栈里炊烟又起。一个小卒捧着两碗热粥，跑去换下风口的岗哨。',
      tip:'粮车遇墙或另一辆车才停。把两车送上铜座。',
      intro:'雪封栈道，粮车在冰上刹不住。守卒说，待两车归仓，便将库中宝弩相赠。',
      reward:'两车粮食安然入仓。获得神臂弩！对已破甲的敌人，普攻额外增伤百分之十五。',
      item:'shenbinu', tiles:[
        '#############',
        '#.....V.....#',
        '#....#.#....#',
        '#.#o.....o#.#',
        '#...........#',
        '#..#.$.$.#..#',
        '#..#.....#..#',
        '#.....@.....#',
        '#############'
      ]
    }
  };
  var delta = {up:-13,down:13,left:-1,right:1};
  function begin(t,room) {
    var grid=room.tiles.join(''), boxes=[];
    for (var i=0;i<grid.length;i++) if (grid[i]==='$') boxes.push(i);
    t.workshop={
      room:room, grid:grid, pos:grid.indexOf('@'), dir:'up', boxes:boxes, bridge:0,
      delay:0.18, history:[], slide:null, note:'', age:0
    };
  }
  function inspect(t,x,y) {
    var id=t.town.id, room=rooms[id];
    if (!room || !t.layout.decos.some(function (d) {
      return d.kind==='lantern' && ((d.x===x && d.y===y) || (d.x===t.px && d.y===t.py));
    })) return false;
    if (T.Journey) T.Journey.book(t.state)['room_'+id]=true;
    if (t.state.workshops && t.state.workshops[id]) {
      t.playDialog([{speaker:room.name,text:room.after}]);
    } else {
      t.playDialog([{speaker:id==='longzhong_v'?'黄月英':room.name,text:room.intro}],function () { begin(t,room); });
    }
    return true;
  }
  function finish(t) {
    var s=t.state, id=t.town.id, room=rooms[id];
    t.workshop=null;
    if (!s.workshops || typeof s.workshops!=='object' || Array.isArray(s.workshops)) s.workshops={};
    if (s.workshops[id]) return;
    var lines=[{speaker:room.item?room.name:'黄月英', text:room.reward}];
    if (room.item) {
      s.gearBag=s.gearBag||[];
      if(room.item==='mojing' && !(s.chapterIdx>=5)){
        s.sealedMo=true;
        lines[0].text='寻得墨家封匣，封泥未破。第六章起可启封，收入军械库。';
      }else s.gearBag.push({id:room.item,plus:0});
    } else {
      s.reserves=s.reserves||[];
      if (!s.party.concat(s.reserves).some(function (g) {return g.id==='huangyueying';})) {
        var teamLvW = T.getTeamLevel ? T.getTeamLevel(s) : (s.party[0]?.lv || 4);
        var unit=T.createGeneral('huangyueying',teamLvW);
        T.recalcGeneral(unit,s);
        var front=s.party.length<T.CONFIG.MAX_PARTY;
        (front?s.party:s.reserves).push(unit);
        if (T.syncPartyToTeamLevel) T.syncPartyToTeamLevel(s);
        if (T.Roster && T.Roster.syncFromState) T.Roster.syncFromState(s);
        lines.push({speaker:'习得机弩计', text:'黄月英加入'+(front?'前队':'后备')+'。由她担任军师时，机弩计的破甲效果多持续一回合。'});
      }
    }
    s.workshops[id]=true;
    if (T.Save && T.Save.save) T.Save.save('auto', s);
    if (Object.keys(rooms).every(function (key) {return s.workshops[key];})) {
      lines.push({speaker:'黄月英',text:'洛阳人拿机关护书，汉中人拿机关运粮。让我选，我倒盼着有朝一日，能把弩车都改成水车。'});
    } else {
      lines.push({speaker:room.name,text:room.after});
    }
    t.playDialog(lines);
  }
  function count(p) {return p.boxes.filter(function (b) {return p.grid[b]==='o';}).length;}
  function free(p,n) {
    var tile=p.grid[n];
    if (!tile || tile==='#' || tile==='~') return false;
    if ('abc'.indexOf(tile)>=0) return p.bridge==='abc'.indexOf(tile)+1;
    return true;
  }
  function landing(p,n,d) {
    var dest=n;
    do {
      var next=dest+d;
      if (!free(p,next)||p.grid[next]==='V'||p.boxes.indexOf(next)>=0) break;
      dest=next;
    } while (p.room.theme==='snow');
    return dest;
  }
  function move(t,dir) {
    var p=t.workshop, d=delta[dir], n=p.pos+d;
    p.dir=dir; p.delay=0.16; p.note='';p.corner=null;
    if (!free(p,n)) return;
    if (p.grid[n]==='V') {
      if (count(p)===p.boxes.length) finish(t);
      else p.note='铜座还没压齐，匣盖纹丝不动。';
      return;
    }
    var i=p.boxes.indexOf(n), dest=n;
    if (i>=0) {
      dest=landing(p,n,d);
      if (dest===n) { p.note='推不动了。按确认可逐步撤回。'; return; }
    }
    p.history.push({pos:p.pos,boxes:p.boxes.slice(),bridge:p.bridge});
    if (p.history.length>256) p.history.shift();
    if (i>=0) {
      p.boxes[i]=dest;
      if (p.room.theme==='brick' && p.grid[dest]!=='o' &&
          (!free(p,dest+1)||!free(p,dest-1)) && (!free(p,dest+13)||!free(p,dest-13)))
        {p.corner={pos:dest,at:p.age};p.note='石兽卡在墙角了。按确认撤回一步。';}
      p.delay=Math.min(0.42,0.1+Math.abs((dest-n)/d)*0.055);
      p.slide={index:i,from:n,duration:p.delay};
      if (count(p)===p.boxes.length) p.note='铜座齐鸣！往北面的宝匣去。';
    }
    p.pos=n; p.walkLeft=0.16; p.walkStep=(p.walkStep||0)+1;
    if ('123'.indexOf(p.grid[n])>=0) {p.oldBridge=p.bridge;p.bridge=+p.grid[n];p.ripple=p.age;}
  }
  function input(t,key) {
    var p=t.workshop;
    if (key==='cancel') { t.workshop=null; return; }
    if (key==='confirm') {
      var prev=p.history.pop();
      if (prev) {p.pos=prev.pos; p.boxes=prev.boxes; p.bridge=prev.bridge;}
      p.note=prev?'已撤回一步。':'已在起点。返回后可重新进入。';
      p.slide=null;p.corner=null;p.ripple=undefined; p.delay=0.18;
    } else if (delta[key] && !p.slide) move(t,key);
  }
  function update(t,dt,keys) {
    var p=t.workshop;
    p.age+=dt; p.delay-=dt; p.walkLeft=Math.max(0,(p.walkLeft||0)-dt);
    if (p.delay>0) return;
    p.slide=null;
    var dir=Object.keys(delta).find(function (k) {return keys[k];});
    if (dir) move(t,dir);
  }

  var themes={
    brick:['#1d141c','#573433','#854a37','#d4834c','#763d33','#a05c3e','#ca8853','#ffbc69'],
    water:['#0c1c23','#23534d','#347068','#739777','#684633','#976d42','#c28e56','#9dffcf'],
    snow:['#101a30','#293854','#435875','#a6ccdd','#537899','#7298b2','#a9d9e3','#c5f3ff']
  };
  var ink='#111324', gold='#ffcf71', pale='#ffefd1';
  var sprites={
    chest:['..kkkkkkkkkk..','.kgwwwwwwwwgk.','kgrrrgwwgrrrgk','kgrrrgwwgrrrgk','kggggggggggggk','kbbbbkggkbbbbk','kgrrrkwgkrrrgk','kgrrrrkkrrrrgk','kgrrrrrrrrrrgk','kggggggggggggk','.kkk......kkk.'],
    lion:['..kk......kk..','.kwwkkkkkkwwk.','.kwsssssssswk.','ksswwsssswwssk','kskkwsssswkksk','kakggkaakggkak','kaassswwsssaak','.kaawkkkkwaak.','..kaawwwwaak..','.kskkkkkkkksk.','.kswwsssswwsk.','kwwssaaaasswwk','kaaaaaaaaaaaak','.kkkkkkkkkkkk.'],
    cart:['.....kk.......','....kwwk......','...kggggkkk...','..kwgggkwwgk..','.kwggggkggggk.','.kgggggkggggk.','kbbbbbbbbbbbbk','krgggrgggrggrk','kbbbbbbbbbbbbk','.kkkkkkkkkkkk.','..ksssk.ksssk.','..kswsk.kswsk.','..ksssk.ksssk.','...kkk...kkk..'],
    lamp:['....gg....','...krrk...','.kkkkkkkk.','kggggggggk','.krrrrrrk.','krgwwwwgrk','krgwwwwgrk','krgwwwwgrk','.krrrrrrk.','.kkkkkkkk.','....gg....','...rrrr...','...rrrr...']
  };
  var dyes={k:ink,g:'#efad4b',w:'#ffedbc',r:'#cb4930',b:'#7c3a2a',s:'#a2acbb',a:'#51546e'};
  function render(t,c) {
    var p=t.workshop, room=p.room, theme=room.theme, pal=themes[theme], ren=T.Renderer;
    var tick=Math.floor(p.age*6), water=theme==='water', ice=theme==='snow', done=count(p);
    function rect(x,y,w,h,col) { c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),w,h); }
    function txt(str,x,y,col,size,align) {ren.drawText(c,str,x,y,col,size,align||'left',true);}
    function pixel(key,x,y,z) {
      var rows=sprites[key];
      for(var j=0;j<rows.length;j++) for(var i=0;i<rows[j].length;i++) {
        var col=dyes[rows[j][i]];
        if(col) rect(x+i*z,y+j*z,z,z,col);
      }
    }
    function diamond(x,y,col) {
      for(var i=-4;i<=4;i++) {
        var d=4-Math.abs(i);
        rect(x-d*4-2,y+i*4-2,4+d*8,4,col);
      }
    }
    rect(0,0,960,640,pal[0]);
    for(var side=0;side<2;side++) {
      var sx=side?886:74;
      rect(sx-3,0,6,148,pal[1]);
      pixel('lamp',sx-20,134+(tick%4===0?2:0),4);
      rect(sx-1,212,2,186,pal[2]);
      diamond(sx,300,pal[2]);
      txt(side?'关':'机',sx,289,pale,21,'center');
    }
    txt(room.name,166,22,pale,24);
    txt(room.title,480,25,pal[7],18,'center');
    txt(water?'升桥  '+(['无','壹','贰','叁'][p.bridge]):'归位  '+done+' / '+p.boxes.length,794,25,gold,18,'right');
    rect(160,64,640,448,ink);rect(162,66,636,444,pal[3]);rect(164,68,632,440,ink);
    for(var i=0;i<p.grid.length;i++) {
      var tile=p.grid[i], x=168+i%13*48,y=72+Math.floor(i/13)*48, seed=(i*7+i%13*5)%17;
      var bridge='abc'.indexOf(tile)+1;
      if(tile==='#') {
        rect(x,y,48,48,pal[1]);
        rect(x+1,y+1,46,21,pal[2]);rect(x+2,y+2,44,4,pal[3]);
        for(var k=0;k<2;k++) rect(x+1+24*k,y+24,22,19,pal[2]);
        if(ice) {rect(x,y,48,6,pale);rect(x+seed,y+6,16,4,pal[7]);}
        if(water) {
          for(var j=0;j<3;j++) {
            var stalk=x+5+j*15;
            rect(stalk,y,7,48,'#366849'); rect(stalk+1,y,2,48,'#83b764');
            rect(stalk-1,y+seed+j*6,9,4,'#214f41');rect(stalk-1,y+seed+j*6,9,1,'#a2c768');
            rect(stalk+6,y+seed+j*6+4,7,3,'#82a955');
          }
        }
        if(!water && !ice && (i%13===0||i%13===12) && i>13 && i<104) {
          rect(x+4,y,40,48,'#3c2229');
          for(var z=0;z<2;z++) for(var h=0;h<5;h++) {
            rect(x+7+h*7,y+4+z*22,5,16,(h+i)%3?'#b88254':'#dcb979');
            rect(x+7+h*7,y+8+z*22,5,3,'#8c4638');
          }
        }
        continue;
      }
      if(tile==='~'||bridge) {
        rect(x,y,48,48,'#155569');
        for(var a=0;a<3;a++) rect(x+(seed+tick+a*6)%28,y+6+a*14,15,3,a===0?'#62cabb':'#2889a0');
        if(bridge) {
          if(bridge===p.bridge) {
            rect(x,y,48,48,'#533322');
            for(var v=0;v<4;v++) { rect(x+2,y+1+v*12,44,10,'#bf8953');rect(x+3,y+1+v*12,42,2,gold); }
          }
          txt('一二三'[bridge-1],x+24,y+13,bridge===p.bridge?pale:'#97bcce',20,'center');
        }
        continue;
      }
      rect(x,y,48,48,pal[4]);rect(x+1,y+1,46,45,pal[5]);
      rect(x+1,y+1,46,3,pal[6]);rect(x+seed+6,y+15,10,2,pal[6]);
      if (ice) for(var m=0;m<5;m++) rect(x+31-3*m,y+18+3*m,6,3,pal[6]);
      if (water) for(var b=1;b<4;b++) rect(x+12*b,y+2,2,45,pal[4]);
      if(tile==='o'||'123'.indexOf(tile)>=0) {
        var active=tile==='o'?p.boxes.indexOf(i)>=0:+tile===p.bridge;
        rect(x+1,y+1,46,46,active?'#7efbd4':gold);rect(x+4,y+4,40,40,ink);
        diamond(x+24,y+24,active?'#317767':'#804d36');
        txt(tile==='o'?'◇':'一二三'[+tile-1],x+24,y+13,active?'#8ffadc':gold,19,'center');
      }
      if(tile==='V') {
        pixel('chest',x+3,y+10,3);
        if(done===p.boxes.length && (!water||p.bridge===3)) {
          rect(x+18,y+2+tick%3,12,3,gold);rect(x+21,y+5+tick%3,6,3,gold);
        }
      }
    }
    p.boxes.forEach(function (pos,i) {
      var offset=p.slide && p.slide.index===i?p.delay/p.slide.duration:0;
      var from=offset?p.slide.from:pos;
      var x=168+48*((1-offset)*(pos%13)+offset*(from%13));
      var y=72+48*((1-offset)*Math.floor(pos/13)+offset*Math.floor(from/13));
      pixel(ice?'cart':'lion',x+3,y+3,3);
      if(p.corner&&p.corner.pos===pos&&p.age-p.corner.at<1.6&&tick%2){
        rect(x,y,48,3,'#faaa5d');rect(x,y+45,48,3,'#faaa5d');
        rect(x,y,3,48,'#faaa5d');rect(x+45,y,3,48,'#faaa5d');
      }
    });
    if (ice) Object.keys(delta).forEach(function(dir) {
      var d=delta[dir],n=p.pos+d;
      if(p.boxes.indexOf(n)<0)return;
      var end=landing(p,n,d);
      for(var a=n;a!==end;){
        a+=d;
        var x=168+a%13*48,y=72+Math.floor(a/13)*48;
        if(a===end)txt('◎',x+24,y+8,'#66381b',25,'center');
        else rect(x+21,y+21,6,6,'#447c9a');
      }
    });
    if(water)for(var m=0;m<p.grid.length;m++){
      var k='123abc'.indexOf(p.grid[m]);if(k<0)continue;
      var gx=168+m%13*48,gy=72+Math.floor(m/13)*48;
      for(var j=0;j<=k%3;j++)rect(gx+7+j*7,gy+5,4,5,'#ffe49e');
      if(k>=3&&k%3===p.oldBridge-1&&p.bridge!==p.oldBridge&&p.age-p.ripple<1)txt('×',gx+24,gy+8,'#ffe49e',24,'center');
      if(k%3===p.bridge-1&&p.age-p.ripple<1){
        var rad=Math.floor(22*(p.age-p.ripple));
        rect(gx+24-rad,gy+28+rad/2,rad*2,3,'#aaffff');
      }
    }
    var px=168+p.pos%13*48, py=72+Math.floor(p.pos/13)*48;
    var hero=t.state.party[0];
    rect(px+10,py+37,28,5,'#242437');
    ren.drawPlayerSprite(c,px+8,py+6,p.dir,p.walkStep,hero.color,hero,p.walkLeft>0,{progress:1-p.walkLeft/0.16});
    rect(px+17,py+1,14,3,gold);rect(px+21,py+4,6,3,gold);
    ren.drawBox(c,164,524,632,98);
    txt(p.note||room.tip,480,544,p.note?gold:pale,18,'center');
    txt('方向移动    确认撤回一步    返回离开并重置',480,584,pal[7],15,'center');
    // 触控与鼠标点击热区（防移动端软锁：支持点邻格移动、点按钮撤回/离开）
    if (T.UIHitbox) {
      var dirsClick = [
        { k: 'up', dx: 0, dy: -48 },
        { k: 'down', dx: 0, dy: 48 },
        { k: 'left', dx: -48, dy: 0 },
        { k: 'right', dx: 48, dy: 0 },
      ];
      dirsClick.forEach(function (dc) {
        T.UIHitbox.register('workshop_move_' + dc.k, px + dc.dx, py + dc.dy, 48, 48, function () {
          input(t, dc.k);
        });
      });
      rect(180, 574, 108, 32, '#2d2016');
      txt('撤回一步', 234, 582, gold, 13, 'center');
      T.UIHitbox.register('workshop_undo', 180, 574, 108, 32, function () { input(t, 'confirm'); });
      rect(672, 574, 108, 32, '#3a1f1a');
      txt('离开重置', 726, 582, '#ffd8b0', 13, 'center');
      T.UIHitbox.register('workshop_exit', 672, 574, 108, 32, function () { input(t, 'cancel'); });
    }
  }
  T.Workshop={rooms:rooms, inspect:inspect, update:update, input:input, render:render};
})(window.TSG);
