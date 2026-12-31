// 桃园旧渡：村内支路。航行位置仅在场景中保存，解谜和所得随主存档保存。
(function () {
  'use strict';
  var T = window.TSG;
  var directions = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
  var verse = '日出东，雁归北，月落西。依次踏过三方石印。';
  T.GENERALS.tianchou = {
    id: 'tianchou', name: '田畴', faction: 'shu', str: 62, int: 83, spd: 78,
    baseSoldiers: 268, soldierGrowth: 94, color: '#4ab8ad', accent: '#fbd581',
    weapon: 'duanjian', armor: 'bujia', recruitable: false, recruitRate: 0,
    bio: '字子泰。熟知幽州山川，任军师时水策省两点策略。'
  };
  T.STRATEGIST_TRAITS.tianchou = { id: 'ford', name: '识津', desc: '水计类消耗减少2SP' };
  T.ITEMS.tingchao = { id: 'tingchao', name: '听潮剑', type: 'weapon', weaponType: 'sword',
    atk: 24, lifesteal: 0.06, unique: true, price: 0, desc: '攻击+24，普攻汲取6%兵力' };
  T.FORMATIONS.yanxing = { id: 'yanxing', name: '雁行阵', unlockLv: 1, minInt: 0,
    atkMod: 1, defMod: 1, spMod: 0.9, lakeBook: true,
    slotAtk: [0.90,0.95,1,1.30,1.30], slotDef: [1.28,1.25,1,0.92,0.92],
    desc: '前二守，后二攻，计策消耗减一成' };
  if (T.FORMATION_ORDER.indexOf('yanxing') < 0) T.FORMATION_ORDER.push('yanxing');
  T.SKILLS.huichao = { id: 'huichao', name: '回潮计', type: 'attack', fx: 'water',
    sp: 7, power: 225, target: 'enemy_all', unlockLv: 3, lakeBook: true,
    desc: '引潮攻敌全军。田畴任军师时省2SP' };
  if (T.SKILL_ORDER.indexOf('huichao') < 0) T.SKILL_ORDER.push('huichao');

  var shore = Array.from({ length: 13 }, function () { return Array(25).fill('~'); });
  function island(x,y,w,h) {
    for (var j=0;j<h;j++) for (var i=0;i<w;i++) {
      if ((i===0 || i===w-1) && (j===0 || j===h-1)) continue;
      shore[y+j][x+i] = '.';
    }
  }
  island(1,6,7,6); island(15,1,8,5); island(4,1,5,3); island(15,8,6,4);
  ['2,8,E','4,7,N','7,9,D','15,4,D','19,3,C','8,2,D','6,2,F','15,10,D','18,9,P',
   '3,7,T','3,10,T','5,10,T','17,2,T','21,3,T','20,4,T','17,9,T','19,10,T',
   '6,1,T','10,5,#','11,5,#','12,6,#','13,7,#','12,8,#','9,10,#','14,2,#',
   '22,7,#','21,7,#','11,1,#','3,4,#'].forEach(function (s) {
    var a=s.split(','); shore[+a[1]][+a[0]]=a[2];
  });
  var shrine = [
    '#########################',
    '##########..B..##########',
    '##########..G..##########',
    '############.############',
    '####.....##.2.##.....####',
    '####.###.###.###.###.####',
    '##..3..#.........#..1..##',
    '##.###.#####.#####.###.##',
    '##...#.....#.#.....#...##',
    '####.#####.#.#.#####.####',
    '####.......S.........####',
    '###########.E.###########',
    '#########################'
  ];
  function progress(state) {
    if (!state.reedLake || typeof state.reedLake !== 'object' || Array.isArray(state.reedLake))
      state.reedLake = {};
    return state.reedLake;
  }
  function tell(p, speaker, text) { p.message = { speaker: speaker, text: text }; }
  function place(p, cave, x, y) {
    if(!cave){p.seals=0;p.sequence='';}
    p.cave=cave; p.x=x; p.y=y; p.dir='up'; p.boat=false; p.walkLeft=0; p.delay=0.2;
  }
  function inspect(t, x, y) {
    var deco = (t.layout.decos || []).find(function (d) { return d.x===x && d.y===y; }) ||
      (t.layout.decos || []).find(function (d) { return d.x===t.px && d.y===t.py; });
    if (!deco) return;
    var s=t.state, q=progress(s);
    if (t.town.id !== 'taoyuan') {
      var well=deco.kind==='well', key=t.town.id+'_'+deco.kind;
      if (!q[key]) {
        q[key]=true;
        if (well) {
          s.items=s.items || {};
          s.items.chixindan=(s.items.chixindan || 0)+1;
        } else TSG.changeGold(s, 18, '垂钓');
        t.playDialog([{speaker:well?'石井':'石灯',text:well?'提起竹篮，里面有一颗蜡封的赤心丹。':'灯座松动了。拾得十八金，底下还刻着「桃园井通旧渡」。'}]);
      } else t.playDialog([{speaker:'调查', text:well?'水里映出一轮天光。':'灯影下刻着一只小船，船头指向桃园村。'}]);
      return;
    }
    if (deco.kind==='lantern') {
      t.playDialog([{speaker:'石灯铭文',text:verse+'灯座背面还刻着一句：井下有渡，东北有祠。'}]);
      return;
    }
    if (!(s.recruitedBrothers && s.recruitedBrothers.oathDone) && !(s.chapterIdx>0)) {
      t.playDialog([{speaker:'古井',text:'井壁的石板太重了。等与张飞、关羽结义，再回来合力推开吧。'}]);
      return;
    }
    var p=t.lake={ steps:0, seals:0 };
    place(p,false,3,8);
    tell(p,'桃园旧渡','穿过井壁后的石径，眼前竟是一片湖。北边的青衣人正在招手。');
  }
  function recruit(s,p,q) {
    if (!q.book) return tell(p,'田畴','我在此等候识得雁行图的人。自木栈桥入水，往东北岛的石祠去吧。');
    var pool=s.party.concat(s.reserves || []);
    if (q.friend || pool.some(function (g) {return g.id==='tianchou';}))
      return tell(p,'旧渡','船已系好。西边的石阶通回桃园。');
    var g=T.createGeneral('tianchou',s.party[0].lv);
    T.recalcGeneral(g,s);
    s.reserves=s.reserves || [];
    var active=s.party.length<5;
    (active?s.party:s.reserves).push(g);
    q.friend=true;
    if (T.Roster && T.Roster.syncFromState) T.Roster.syncFromState(s);
    tell(p,'田畴','愿为诸君引路！田畴加入'+(active?'前队':'后备')+'。任军师时，水策少耗两点策略。');
  }
  function activate(t,ch) {
    var p=t.lake, s=t.state, q=progress(s);
    switch(ch) {
      case 'E':
        if (p.cave) place(p,false,19,4);
        else t.lake=null;
        break;
      case 'C': place(p,true,12,11); tell(p,'雁归祠','石扉上有三个凹槽。入口左前方的碑文尚可辨认。'); break;
      case 'N': recruit(s,p,q); break;
      case 'S': tell(p,'残碑',verse); break;
      case 'P':
        if (!q.sword) {
          q.sword=true; s.gearBag=s.gearBag || []; s.gearBag.push({id:'tingchao',plus:0});
          if (T.Save && T.Save.save) T.Save.save('auto', s);
          tell(p,'剑匣','获得听潮剑！攻击加24，普攻吸取6%兵力。已收入军械库。');
        } else tell(p,'剑匣','匣底只剩一道剑痕。');
        break;
      case 'F':
        if (!q.fruit) {
          p.fruitPick = { idx: 0, stat: 'spd', amount: 2, name: '疾风果' };
          tell(p,'山果','采得疾风果（速度+2）。请选择服用的武将。');
        } else tell(p,'果树','枝头已空。');
        break;
      case 'B':
        if (!q.book) {
          q.book=true;
          if (T.Save && T.Save.save) T.Save.save('auto', s);
          tell(p,'雁行图','习得雁行阵。军师三级可用回潮计。回西南渡口找田畴。');
        } else tell(p,'石案','图上题着「两翼如雁，前拒后扬」。');
        break;
      case '1': case '2': case '3':
        if (q.open) break;
        p.sequence=(p.seals?p.sequence:'')+['','东','北','西'][+ch];
        if (+ch===p.seals+1) {
          p.seals++;
          if (p.seals===3) { q.open=true; tell(p,'雁归祠','三印齐鸣，北面石门缓缓升起。'); }
          else tell(p,'石印','第'+p.seals+'枚石印亮了。');
        } else {
          var wrongStep = p.seals + 1;
          p.seals=0; tell(p,'石印','石印尽灭（第'+wrongStep+'步有误）。循碑上歌谣原地从头再试。');
        }
        break;
    }
  }
  function move(t,dir) {
    var p=t.lake, v=directions[dir], q=progress(t.state);
    var map=p.cave?shrine:shore, x=p.x+v[0], y=p.y+v[1], ch=map[y] && map[y][x];
    p.dir=dir; p.delay=0.155;
    if (!ch || ch==='#' || ch==='T') return;
    if (ch==='G' && !q.open) return tell(p,'石门','门上有三枚石印。先读入口处的碑文。');
    if (ch==='N' && !q.friend) return recruit(t.state,p,q);
    if (p.boat && ch!=='~' && ch!=='D') return;
    if (ch==='~' && !p.boat && map[p.y][p.x]!=='D') return;
    p.boat=ch==='~'; p.x=x; p.y=y; p.steps++; p.walkLeft=0.155;
    if (ch==='D' && !p.boarded) {
      p.boarded=true; tell(p,'栈桥','朝湖面走即可驾船。靠近别处的木栈桥便能上岸。');
    }
    if ('123ECPFB'.indexOf(ch)>=0) activate(t,ch);
  }
  function input(t,a) {
    var p=t.lake;
    if (p.fruitPick) {
      var fp = p.fruitPick;
      var party = (t.state && t.state.party) || [];
      if (a==='up') { fp.idx = (fp.idx - 1 + party.length) % Math.max(1, party.length); return; }
      if (a==='down') { fp.idx = (fp.idx + 1) % Math.max(1, party.length); return; }
      if (a==='cancel') { p.fruitPick = null; p.message = null; p.delay = 0.15; return; }
      if (a==='confirm' && party[fp.idx]) {
        var target = party[fp.idx];
        var oldSpd = target.spd || 0;
        target.spd = oldSpd + fp.amount;
        if (T.recalcGeneral) T.recalcGeneral(target, t.state);
        progress(t.state).fruit = true;
        if (T.Save && T.Save.save) T.Save.save('auto', t.state);
        p.fruitPick = null;
        p.delay = 0.15;
        tell(p, '山果', target.name + '服下' + fp.name + '，速度 ' + oldSpd + ' → ' + target.spd + '。');
        return;
      }
      return;
    }
    if (p.message) {
      if (a==='confirm' || a==='cancel') { p.message=null; p.delay=0.15; }
      return;
    }
    if (a==='cancel') {
      if (p.cave) place(p,false,19,4);
      else t.lake=null;
      return;
    }
    if (directions[a]) { move(t,a); return; }
    if (a!=='confirm') return;
    var v=directions[p.dir], m=p.cave?shrine:shore;
    var ch=m[p.y+v[1]] && m[p.y+v[1]][p.x+v[0]];
    if (!p.boat && (ch==='S' || (ch==='N' && !t.state.reedLake.friend))) activate(t,ch);
    else if (m[p.y][p.x]==='S') activate(t,'S');
    else tell(p,p.cave?'石祠':'渡口',p.cave?verse:'东北石祠，西北果树，东南剑匣。西南石阶回村。');
  }
  function update(t,dt,keys) {
    var p=t.lake;
    p.delay-=dt; p.walkLeft=Math.max(0,(p.walkLeft||0)-dt);
    if (p.fruitPick || p.message || p.delay>0) return;
    var dir=Object.keys(directions).find(function (k) { return keys[k]; });
    if (dir) move(t,dir);
  }

  // 16×16 图样，以两倍整数像素绘制。仅用现有队长行走精灵。
  var palette={k:'#142233',w:'#ffeabd',g:'#eeac48',r:'#bc493a',b:'#70412f',
    t:'#33817b',l:'#90c967',s:'#8b9aaa',a:'#52647a',v:'#473659',c:'#77fff0'};
  var icons={
    boat:['       k       ','      kwk      ','     kwwk      ','    kwwwk      ','   kwwwwk      ','  kwwwwwk      ','       bk      ','kkgggggggggggkk',' kbbbbbbbbbbbk ','  kkkkkkkkkkk  '],
    tree:['      l      ','     llt     ','   llltttt   ','  llllttttt  ',' ttllttttttk ','  kttttttkk  ',' llttllllttt ','llttttttttttk',' kttttttttkk ','   kkkbbkk   ','     kbb     ','     kbb     '],
    gate:['      g      ','     rrr     ','   krrrrrk   ',' krgggggggrk ','kkkkkkkkkkkkk','  gbwwwwwbg  ','  rbkkkkkbr  ','  rbkkkkkbr  ','  rbkkkkkbr  ','  rbkkkkkbr  ','  sbkkkkkbs  ','sssssssssssss'],
    box:[' kkkkkkkkk ','kggwwwwwggk','krrrgggrrrk','kkkkkgkkkkk','kgbbgwgbbgk','kgbbbbbbbgk','kgggggggggk',' kkkkkkkkk '],
    stone:['  sssss  ',' ssaaaaa ',' swgggga ',' sawggga ',' sagwwga ',' sagggga ',' saaaaaa ',' saaaaaa ','sssssssss','aaaaaaaaa'],
    fruit:['    lll    ','  llltttl  ',' llrlttrtt ',' ttrtttrtt ','  ttttttk  ','   kbbk    ','    bb     ','   bbbb    '],
    stairs:['ssssssssssss','akkkkkkkkkka','akkkkkkkkkka','akkksssssssa','akkkkkkkkkka','aksssssssssa','akkkkkkkkkka','assssssssssa']
  };
  function render(t,ctx) {
    var p=t.lake,q=progress(t.state),m=p.cave?shrine:shore,r=T.Renderer;
    var tick=Math.floor(Date.now()/260);
    function box(x,y,w,h,c) {ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
    function icon(key,x,y) {
      var rows=icons[key];
      for(var j=0;j<rows.length;j++) for(var i=0;i<rows[j].length;i++) {
        var color=palette[rows[j][i]];
        if(color) box(x+16-rows[j].length+2*i,y+29-rows.length*2+j*2,2,2,color);
      }
    }
    function text(str,x,y,color,size,align) {r.drawText(ctx,str,x,y,color,size,align||'left',true);}
    var gold='#ffd887',white='#fff2d6',jade='#8df5dc';
    var CW = (TSG.CONFIG && TSG.CONFIG.WIDTH) || 960;
    var CH = (TSG.CONFIG && TSG.CONFIG.HEIGHT) || 640;
    box(0,0,CW,CH,'#091522');
    box(74,64,812,428,'#a18b65');box(76,66,808,424,'#182834');
    text(p.cave?'雁归祠':'桃园旧渡',80,19,gold,25);
    text(p.cave?'石印  '+(q.open?'':(p.sequence||'')+'  ')+(q.open?3:p.seals)+' / 3':p.boat?'行舟 · 靠栈桥登岸':'步行 · 从栈桥入水',880,24,jade,16,'right');
    for(var y=0;y<13;y++) for(var x=0;x<25;x++) {
      var ch=m[y][x],a=80+x*32,b=70+y*32,f=(x*37+y*13+x*y)%17;
      if(ch==='~' || ch==='D' || (!p.cave && ch==='#')) {
        var nearLand = Object.keys(directions).some(function (dir) {
          var v=directions[dir], row=m[y+v[1]];
          return row && row[x+v[0]] && '~#'.indexOf(row[x+v[0]])<0;
        });
        box(a,b,32,32,nearLand?'#207782':['#154769','#164b6c','#184d70'][f%3]);
        var wave=(tick+f)%8;
        box(a+wave*2,b+6+f,12,2,'#308598');
        box(a+wave*2+6,b+4+f,6,2,wave<3?'#8fd6ca':'#3a90a3');
        if (nearLand && f%2===0) {
          box(a+6,b+22,12,4,'#245e58');box(a+8,b+20,8,4,'#74a95e');
          if (f%4===0) { box(a+8,b+16,6,4,'#ea968b');box(a+10,b+14,2,4,'#ffe8c3'); }
        }
        if(ch==='D') {
          box(a,b,32,32,'#483331');
          for(var l=0;l<4;l++) {
            box(a,b+l*8,32,6,'#ba7950');box(a+2,b+l*8,28,2,'#e4ac73');
            box(a+4,b+l*8+2,2,2,'#56362b');box(a+26,b+l*8+2,2,2,'#56362b');
          }
        }
      } else if(p.cave) {
        box(a,b,32,32,'#343445');box(a+1,b+1,30,30,f%3?'#484759':'#515064');
        box(a+f,b+8,6,2,'#646170');
      } else {
        box(a,b,32,32,f%2?'#508754':'#548d56');
        for(var h=0;h<4;h++) {
          var neighbor=m[y+[-1,1,0,0][h]][x+[0,0,-1,1][h]];
          if(neighbor==='~') box(a+(h===3?26:0),b+(h===1?26:0),h<2?32:6,h<2?6:32,'#d4b977');
        }
        box(a+f+4,b+12,2,6,'#87b765');box(a+f+6,b+14,4,2,f%4?'#345f49':'#f6ca94');
      }
      if(ch==='#') {
        if(p.cave) {
          box(a,b,32,32,'#141828');
          var edge = m[y+1] && m[y+1][x]!=='#';
          box(a+1,b+1,30,13,edge?'#46516c':'#252e45');box(a+2,b+1,28,3,edge?'#7b829a':'#333b52');
          box(a+1,b+16,14,12,'#20283a');box(a+17,b+16,14,12,'#20283a');
          if (edge && (x===10 || x===14 || x===3 || x===21 || x===8 || x===16)) {
            box(a+10,b+14,12,12,'#472832');box(a+8,b+20,16,4,'#bb7942');
            box(a+12,b+8,8,12,'#ed6c3f');box(a+14+tick%2*2,b+4,4,14,'#ffd473');
            box(a+14,b+14,4,6,'#fff8c9');
          }
        } else {
          box(a+3,b+13,26,14,'#1b3247');box(a+7,b+7,18,14,'#55677c');box(a+9,b+7,12,4,'#92a9ae');
        }
      }
      if(ch==='T') {
        icon('tree',a,b);
        if (f%2) {
          box(a+10,b+11,6,4,'#e99390');box(a+18,b+16,6,4,'#f29995');
          box(a+12,b+9,2,4,'#ffe2c6');box(a+20,b+18,2,4,'#ffd2c5');
        }
      }
      if(ch==='E') icon('stairs',a,b);
      if(ch==='C') icon('gate',a,b);
      if(ch==='S') icon('stone',a,b);
      if(ch==='N' && !q.friend) r.drawPlayerSprite(ctx,a,b,'down',0,'#4ab8ad',T.GENERALS.tianchou,false);
      if(ch==='F') icon(q.fruit?'tree':'fruit',a,b);
      if((ch==='P'&&!q.sword)||(ch==='B'&&!q.book)) icon('box',a,b);
      if(ch==='G'&&!q.open) for(var k=0;k<4;k++) box(a+3+k*8,b,4,32,gold);
      if('123'.indexOf(ch)>=0) {
        var lit=q.open || p.seals>=+ch;
        box(a+1,b+1,30,30,lit?jade:'#c1976e');box(a+3,b+3,26,26,lit?'#126b68':'#4a3140');
        text(['','东','北','西'][+ch],a+16,b+6,lit?white:gold,17,'center');
      }
    }
    if (p.cave) {
      for (var i=0;i<3;i++) {
        box(454+20*i,160,12,6,(q.open||p.seals>i)?jade:'#835347');
      }
    } else {
      var drift=Math.floor(Date.now()/100);
      for (var n=0;n<12;n++) {
        var dx=80+(n*173+drift)%788, dy=74+(n*97+Math.floor(drift/2))%408;
        box(dx,dy,4,2,'#ffb7ad');box(dx+2,dy-2,2,2,'#ffe2cc');
      }
    }
    var px=80+p.x*32,py=70+p.y*32;
    if(p.boat) {
      // 行舟 V 形白色水花尾迹
      var wakeShift = tick % 4;
      box(px + 6 - wakeShift, py + 26, 6, 2, '#9ee6ef');
      box(px + 20 + wakeShift, py + 26, 6, 2, '#9ee6ef');
      box(px + 10, py + 29, 12, 2, '#d8f9ff');
      icon('boat',px,py+tick%2*2);
    }
    else r.drawPlayerSprite(ctx,px,py,p.dir,p.steps%2,t.state.party[0].color,t.state.party[0],p.walkLeft>0,{progress:1-p.walkLeft/0.155});
    box(px+11,py-6,10,2,gold);box(px+13,py-4,6,2,gold);box(px+15,py-2,2,2,gold);
    var dlY = Math.min(504, CH - 132);
    r.drawBox(ctx,174,dlY,612,122);
    var msg=p.message;
    text(msg?msg.speaker:'行路',198,dlY+15,gold,16);
    var body=msg?msg.text:p.cave?'踏印开门。调查入口石碑可重读歌谣。':'东北有祠，西北有果，东南有剑。西南石阶回村。';
    text(body.slice(0,31),198,dlY+43,white,17);
    if(body.length>31) text(body.slice(31),198,dlY+67,white,17);
    text(msg?'确认  ▼':'方向移动   确认调查   返回'+(p.cave?'出祠':'回村'),762,dlY+92,jade,14,'right');
    if (p.fruitPick) {
      var fpR = p.fruitPick;
      var pList = (t.state && t.state.party) || [];
      var fH = 64 + Math.max(1, pList.length) * 32;
      var fY = Math.round(250 - fH / 2);
      r.drawBox(ctx, 290, fY, 380, fH, gold);
      text('选择服用「' + fpR.name + '」的武将（速+' + fpR.amount + '）', 480, fY + 14, gold, 15, 'center');
      for (var fi = 0; fi < pList.length; fi++) {
        var u = pList[fi];
        var sel = fi === fpR.idx;
        var rowY = fY + 46 + fi * 30;
        text((sel ? '▶ ' : '  ') + u.name + '   速: ' + (u.spd || 0) + ' → ' + ((u.spd || 0) + fpR.amount), 322, rowY, sel ? gold : white, 15);
        if (T.UIHitbox) {
          (function (idxPick) {
            T.UIHitbox.register('reed_fruit_' + idxPick, 300, rowY - 4, 360, 28, function () {
              fpR.idx = idxPick;
              input(t, 'confirm');
            });
          })(fi);
        }
      }
    } else if (T.UIHitbox) {
      if (msg) {
        T.UIHitbox.register('reed_msg_ok', 174, dlY, 612, 122, function () { input(t, 'confirm'); });
      } else {
        [['up',0,-32],['down',0,32],['left',-32,0],['right',32,0]].forEach(function (dItem) {
          T.UIHitbox.register('reed_mv_' + dItem[0], px + dItem[1], py + dItem[2], 32, 32, function () { input(t, dItem[0]); });
        });
        box(194, dlY + 86, 86, 26, '#2d2016');
        text('调查', 237, dlY + 91, gold, 13, 'center');
        T.UIHitbox.register('reed_inspect', 194, dlY + 86, 86, 26, function () { input(t, 'confirm'); });
        box(292, dlY + 86, 94, 26, '#3a1f1a');
        text(p.cave ? '出祠' : '回村', 339, dlY + 91, '#ffd8b0', 13, 'center');
        T.UIHitbox.register('reed_exit', 292, dlY + 86, 94, 26, function () { input(t, 'cancel'); });
      }
    }
  }
  T.ReedLake={ inspect:inspect, input:input, update:update, render:render };
})();
