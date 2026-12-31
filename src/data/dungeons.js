(function () {
  window.TSG = window.TSG || {};

  // ' ' 岩外虚空（勾勒非矩形异形洞窟轮廓）  # 石墙  . 地面  E 出口  S 机关  L 铁闸门  F 火把  T 宝箱  B 祭坛精英
  function createCanvasGrid(w, h) {
    var g = [];
    for (var y = 0; y < h; y++) {
      var r = [];
      for (var x = 0; x < w; x++) r.push(' ');
      g.push(r);
    }
    return {
      w: w,
      h: h,
      g: g,
      carveRect: function (x, y, rw, rh) {
        for (var j = y; j < y + rh; j++) {
          if (j <= 0 || j >= h - 1) continue;
          for (var i = x; i < x + rw; i++) {
            if (i <= 0 || i >= w - 1) continue;
            g[j][i] = '.';
          }
        }
      },
      carveEllipse: function (cx, cy, rx, ry) {
        for (var j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
          if (j <= 0 || j >= h - 1) continue;
          for (var i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
            if (i <= 0 || i >= w - 1) continue;
            var dx = (i - cx) / rx, dy = (j - cy) / ry;
            if (dx * dx + dy * dy <= 1.0) g[j][i] = '.';
          }
        }
      },
      carveDiamond: function (cx, cy, rx, ry) {
        for (var j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
          if (j <= 0 || j >= h - 1) continue;
          for (var i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
            if (i <= 0 || i >= w - 1) continue;
            if (Math.abs(i - cx) / rx + Math.abs(j - cy) / ry <= 1.0) g[j][i] = '.';
          }
        }
      },
      carveCorridor: function (x1, y1, x2, y2, thickness) {
        var th = thickness || 2;
        var off = Math.floor((th - 1) / 2);
        var x = x1, y = y1;
        while (x !== x2) {
          this.carveRect(x - off, y - off, th, th);
          x += x2 > x ? 1 : -1;
        }
        while (y !== y2) {
          this.carveRect(x - off, y - off, th, th);
          y += y2 > y ? 1 : -1;
        }
        this.carveRect(x2 - off, y2 - off, th, th);
      },
      carveWall: function (x, y, rw, rh) {
        for (var j = y; j < y + rh; j++) {
          if (j < 0 || j >= h) continue;
          for (var i = x; i < x + rw; i++) {
            if (i < 0 || i >= w) continue;
            g[j][i] = '#';
          }
        }
      },
      carvePillar: function (x, y) {
        if (y > 0 && y < h - 1 && x > 0 && x < w - 1) g[y][x] = '#';
      },
      set: function (x, y, ch) {
        if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = ch;
      },
      wrapWalls: function () {
        var out = [];
        for (var y = 0; y < h; y++) out.push(g[y].slice());
        for (var j = 0; j < h; j++) {
          for (var i = 0; i < w; i++) {
            if (g[j][i] !== ' ') continue;
            var adj = false;
            for (var dy = -1; dy <= 1 && !adj; dy++) {
              for (var dx = -1; dx <= 1 && !adj; dx++) {
                var ny = j + dy, nx = i + dx;
                if (ny >= 0 && ny < h && nx >= 0 && nx < w && g[ny][nx] !== ' ' && g[ny][nx] !== '#') {
                  adj = true;
                }
              }
            }
            if (adj) out[j][i] = '#';
          }
        }
        g = out;
        this.g = out;
      },
      toRows: function () {
        return g.map(function (r) { return r.join(''); });
      },
    };
  }

  // 1. 清风山洞：Y 字形分叉山洞（40×30）
  function buildQingfengCave() {
    var b = createCanvasGrid(40, 30);
    // 南入口溶洞
    b.carveEllipse(20, 24, 6, 4);
    b.carveRect(18, 17, 4, 6);
    // 中央分叉大厅
    b.carveEllipse(20, 15, 5, 4);
    // 西翼贼营（通往宝箱1）
    b.carveCorridor(16, 15, 8, 13, 3);
    b.carveEllipse(7, 11, 5, 5);
    b.carveCorridor(8, 8, 15, 6, 2);
    // 东翼崖库（机关房与宝箱2）
    b.carveCorridor(24, 15, 32, 13, 3);
    b.carveEllipse(32, 11, 5, 5);
    b.carveCorridor(31, 8, 25, 6, 2);
    // 北端独立祭坛密室（仅由铁闸门 L 连通）
    b.carveRect(14, 2, 12, 6);
    b.wrapWalls();
    // 用石墙严密封闭祭坛入口，只在 (19..20,8) 留铁闸门
    b.carveWall(13, 8, 14, 1);
    b.set(19, 8, 'L'); b.set(20, 8, 'L');
    // 打通两侧外廊与闸门前厅
    b.carveRect(18, 9, 4, 3);
    b.set(20, 26, 'E');
    b.set(34, 10, 'S');
    b.set(20, 4, 'B');
    b.set(5, 9, 'T');
    b.set(33, 14, 'T');
    // 火把点缀
    [[16, 23], [24, 23], [16, 15], [24, 15], [9, 13], [29, 10], [16, 4], [24, 4]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    b.carvePillar(7, 11);
    return {
      map: b.toRows(),
      spawn: { x: 20, y: 25 },
      chests: {
        '5,9': { id: 'dc_qf_1', name: '山洞藏金箱', gold: 260, itemId: 'gejin' },
        '33,14': { id: 'dc_qf_2', name: '寨众私藏宝匣', gold: 150, itemId: 'mudun' },
      },
    };
  }

  // 2. 广宗黄巾地宫：斜切八角形地窖（40×30）
  function buildGuangzongCrypt() {
    var b = createCanvasGrid(40, 30);
    // 八角外廊轮廓
    b.carveRect(11, 4, 18, 22);
    b.carveRect(4, 10, 32, 10);
    b.carveDiamond(20, 15, 16, 12);
    b.wrapWalls();
    // 内部回廊石柱群，营造对称祭坛气氛
    b.carveWall(12, 11, 4, 8);
    b.carveWall(24, 11, 4, 8);
    b.carveWall(16, 18, 2, 3);
    b.carveWall(22, 18, 2, 3);
    // 北方祭坛内殿（被铁闸封闭）
    b.carveWall(13, 9, 14, 1);
    b.carveWall(13, 3, 1, 6);
    b.carveWall(26, 3, 1, 6);
    b.set(19, 9, 'L'); b.set(20, 9, 'L');
    // 机关与宝箱
    b.set(20, 25, 'E');
    b.set(34, 15, 'S');
    b.set(20, 5, 'B');
    b.set(6, 15, 'T');
    b.set(24, 5, 'T');
    [[14, 24], [26, 24], [10, 11], [30, 11], [16, 6], [23, 6], [19, 14], [21, 14]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 20, y: 24 },
      chests: {
        '6,15': { id: 'dc_gz_1', name: '地宫铜匣', gold: 340, itemId: 'tiedoumou' },
        '24,5': { id: 'dc_gz_2', name: '道士密箱', gold: 220, itemId: 'sanlue' },
      },
    };
  }

  // 3. 洛阳皇陵密道：宏伟十字形帝陵（42×32）
  function buildLuoyangTomb() {
    var b = createCanvasGrid(42, 32);
    // 南北神道主轴
    b.carveRect(17, 20, 8, 10);
    b.carveRect(18, 11, 6, 10);
    // 东西墓室双翼
    b.carveRect(3, 12, 16, 8);
    b.carveRect(23, 12, 16, 8);
    b.carveEllipse(6, 16, 4, 5);
    b.carveEllipse(35, 16, 4, 5);
    // 北端帝王主陵（十字顶室）
    b.carveRect(14, 2, 14, 8);
    b.wrapWalls();
    // 主陵铁闸封锁
    b.carveWall(14, 10, 14, 1);
    b.set(20, 10, 'L'); b.set(21, 10, 'L');
    // 墓室立柱
    b.carvePillar(11, 14); b.carvePillar(11, 17);
    b.carvePillar(30, 14); b.carvePillar(30, 17);
    b.carvePillar(19, 24); b.carvePillar(22, 24);
    b.set(20, 28, 'E');
    b.set(36, 16, 'S');
    b.set(21, 5, 'B');
    b.set(5, 16, 'T');
    b.set(25, 4, 'T');
    [[18, 27], [23, 27], [15, 15], [26, 15], [8, 13], [33, 13], [16, 5], [25, 8]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 20, y: 27 },
      chests: {
        '5,16': { id: 'dc_ly_1', name: '皇陵御宝', gold: 520, itemId: 'liangyinkui' },
        '25,4': { id: 'dc_ly_2', name: '西凉将军秘匣', gold: 380, itemId: 'xipidun' },
      },
    };
  }

  // 4. 赤壁水寨暗道：S 形蜿蜒地下暗渠（44×28）
  function buildChibiWaterway() {
    var b = createCanvasGrid(44, 28);
    // 起点西南船坞
    b.carveEllipse(6, 22, 4, 4);
    // S 型弯曲水渠
    b.carveCorridor(9, 22, 21, 22, 4);
    b.carveEllipse(22, 21, 4, 4);
    b.carveCorridor(22, 18, 22, 13, 3);
    b.carveCorridor(22, 13, 8, 13, 4);
    b.carveEllipse(8, 11, 5, 4);
    b.carveCorridor(11, 8, 30, 8, 3);
    b.carveEllipse(30, 14, 5, 4);
    b.carveCorridor(26, 14, 34, 14, 3);
    // 东北铁索锁闸与火油锚地 Boss 室
    b.carveRect(33, 3, 9, 8);
    b.carveCorridor(35, 11, 35, 14, 3);
    b.wrapWalls();
    // 铁闸封锁 Boss 室
    b.carveWall(32, 10, 11, 1);
    b.set(34, 10, 'L'); b.set(35, 10, 'L');
    // 标记点
    b.set(4, 22, 'E');
    b.set(7, 11, 'S');
    b.set(37, 5, 'B');
    b.set(22, 23, 'T');
    b.set(39, 4, 'T');
    [[8, 20], [16, 21], [23, 15], [14, 12], [20, 7], [29, 13], [34, 6], [40, 7]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 6, y: 22 },
      chests: {
        '22,23': { id: 'dc_cb_1', name: '水寨沉铁箱', gold: 600, itemId: 'liangyinkui' },
        '39,4': { id: 'dc_cb_2', name: '都督私藏宝匣', gold: 500, itemId: 'xipidun' },
      },
    };
  }

  // 5. 剑阁古栈道：之字形峭壁盘山栈道（38×34）
  function buildJiangePass() {
    var b = createCanvasGrid(38, 34);
    // 第1层：南麓入口台
    b.carveRect(3, 27, 12, 5);
    b.carveCorridor(14, 29, 31, 29, 3);
    b.carveEllipse(31, 28, 4, 3);
    // 第2层：东折回廊 → 西观景台
    b.carveCorridor(31, 25, 31, 20, 3);
    b.carveCorridor(31, 20, 7, 20, 3);
    b.carveEllipse(6, 19, 4, 4);
    // 第3层：西折回廊 → 东机关哨台
    b.carveCorridor(7, 16, 7, 11, 3);
    b.carveCorridor(7, 11, 30, 11, 3);
    b.carveEllipse(31, 11, 4, 3);
    // 顶层：绝壁栈道粮站 Boss 室
    b.carveRect(12, 2, 13, 6);
    b.carveCorridor(18, 8, 18, 11, 4);
    b.wrapWalls();
    // 铁闸封锁顶层
    b.carveWall(12, 8, 13, 1);
    b.set(17, 8, 'L'); b.set(18, 8, 'L');
    b.set(5, 29, 'E');
    b.set(32, 11, 'S');
    b.set(18, 4, 'B');
    b.set(5, 19, 'T');
    b.set(22, 3, 'T');
    [[10, 28], [24, 28], [30, 22], [18, 19], [9, 13], [22, 10], [14, 5], [22, 5]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 7, y: 29 },
      chests: {
        '5,19': { id: 'dc_jg_1', name: '栈道军械箱', gold: 750, itemId: 'tiekai' },
        '22,3': { id: 'dc_jg_2', name: '古道良驹匣', gold: 650, itemId: 'feidian' },
      },
    };
  }

  // 6. 五丈原星坛：菱形七星连环祭坛（42×32）
  function buildWuzhangAltar() {
    var b = createCanvasGrid(42, 32);
    // 大菱形轮廓
    b.carveDiamond(21, 16, 18, 13);
    b.wrapWalls();
    // 内部 carved 星位石障，形成七星环绕格局
    b.carveDiamond(21, 16, 4, 3);
    b.carveWall(12, 14, 3, 4);
    b.carveWall(27, 14, 3, 4);
    b.carveWall(15, 21, 2, 2);
    b.carveWall(25, 21, 2, 2);
    // 中央/北端内坛封锁
    b.carveWall(16, 9, 10, 1);
    b.carveWall(16, 3, 1, 6);
    b.carveWall(25, 3, 1, 6);
    b.set(20, 9, 'L'); b.set(21, 9, 'L');
    // 标记点
    b.set(21, 27, 'E');
    b.set(6, 16, 'S');
    b.set(21, 5, 'B');
    b.set(35, 16, 'T');
    b.set(23, 5, 'T');
    [[17, 25], [25, 25], [10, 18], [32, 18], [13, 11], [29, 11], [18, 6], [24, 7]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 21, y: 26 },
      chests: {
        '35,16': { id: 'dc_wz_1', name: '古营宝剑匣', gold: 900, itemId: 'qilinjian' },
        '23,5': { id: 'dc_wz_2', name: '北原鹤氅箱', gold: 800, itemId: 'baguapao' },
      },
    };
  }

  // 7. 建业龙玺密殿：品字形三殿皇宫（44×32）
  function buildJianyeSanctum() {
    var b = createCanvasGrid(44, 32);
    // 南庭大院
    b.carveRect(12, 21, 20, 8);
    // 中廊
    b.carveRect(19, 14, 6, 8);
    // 西偏殿（与北主殿 y<=11 保持一整排宫墙 y=12 相隔）
    b.carveRect(2, 13, 13, 9);
    b.carveCorridor(14, 16, 20, 16, 3);
    // 东偏殿
    b.carveRect(29, 13, 13, 9);
    b.carveCorridor(24, 16, 30, 16, 3);
    // 北主殿（归晋龙玺大殿）
    b.carveRect(13, 2, 18, 10);
    b.carveCorridor(21, 12, 21, 15, 4);
    b.wrapWalls();
    // 北主殿铁闸门
    b.carveWall(13, 12, 18, 1);
    b.set(21, 12, 'L'); b.set(22, 12, 'L');
    // 殿内石柱
    b.carvePillar(16, 23); b.carvePillar(27, 23);
    b.carvePillar(16, 6); b.carvePillar(27, 6);
    b.carvePillar(7, 17); b.carvePillar(36, 17);
    b.set(21, 27, 'E');
    b.set(38, 15, 'S');
    b.set(21, 5, 'B');
    b.set(5, 15, 'T');
    b.set(29, 4, 'T');
    [[14, 26], [29, 26], [11, 20], [32, 20], [4, 19], [39, 19], [15, 4], [27, 9]].forEach(function (p) { b.set(p[0], p[1], 'F'); });
    return {
      map: b.toRows(),
      spawn: { x: 21, y: 26 },
      chests: {
        '5,15': { id: 'dc_jy_1', name: '密殿神戟箱', gold: 1200, itemId: 'fangtianji' },
        '29,4': { id: 'dc_jy_2', name: '金甲圣宝匣', gold: 1000, itemId: 'huangjinkai' },
      },
    };
  }

  var qf = buildQingfengCave();
  var gz = buildGuangzongCrypt();
  var ly = buildLuoyangTomb();
  var cb = buildChibiWaterway();
  var jg = buildJiangePass();
  var wz = buildWuzhangAltar();
  var jy = buildJianyeSanctum();

  // 首层保留旧宝箱 ID，深层按洞窟序号改变回廊方向、偏移与物资。
  TSG.caveFloor = function (d, floor) {
    if (floor === 1) return {map:d.map.map(row=>row.replace('B','D')), chests:d.chests, spawn:d.spawn};
    const i = d.layout;
    const loot = [
      ['mudun','gejin','tiedoumou'], ['gejin','tiedoumou','sanlue'],
      ['sanlue','tiedoumou','tiekai'], ['sanlue','xipidun','liangyinkui'],
      ['liangyinkui','tiekai','jueying'], ['jueying','tiekai','huangjinkai'],
      ['huangjinkai','baguapao','qilinjian']
    ][i];
    const g = createCanvasGrid(31,21), c = 12 + i, mid = floor === 2 ? 11 : 8;
    const mirror = (i + floor) % 2;
    const x = n => mirror ? 30-n : n;
    for (const [a,b] of [[c,17],[5,mid],[25,mid],[c,3]]) {
      if (i===2 || i===6) g.carveRect(a-3,b-2,7,5);
      else if (i===1 || i===5) g.carveDiamond(a,b,4,3);
      else g.carveEllipse(a,b,4,3);
    }
    g.carveCorridor(c,17,c,3,1);
    g.carveCorridor(5,mid,25,mid,2);
    // 两翼回廊、栈道岔路和水寨双渠。
    const wing = floor===2 ? 5 : 25;
    if (i!==4) {
      g.carveCorridor(wing,mid,wing,16,1);
      g.carveCorridor(wing,16,c,16,1);
    }
    if (i===3 || i===6) {
      g.carveCorridor(5,15,25,15,2);
      g.carveCorridor(5,mid,5,15,1);
      g.carveCorridor(25,mid,25,15,1);
    }
    if (i===1 || i===5) {
      for (const offset of [-5,5]) g.carveDiamond(c+offset,mid,3,2);
    }
    if (floor===3) {
      g.carveCorridor(5,15,5,mid,2);
      g.carveEllipse(5,15,3,2);
    }
    const chests = {};
    function chest(a,b,k) {
      g.g[b][a]='T';
      chests[x(a)+','+b]={id:d.id+'_deep_'+k,name:['偏室木箱','石门铜匣','内殿宝匣'][k],itemId:loot[k]};
    }
    if(floor===2){chest(3,mid,0);chest(26,mid-1,1);}
    else chest(4,15,2);
    g.g[mid][floor===2?24:4]='S';
    g.g[6][c]='L';
    g.g[3][c]=floor===2?'D':'B';
    g.g[18][c]='E';
    for(const [a,b] of [[c-2,16],[c+2,16],[c-2,3],[c+2,3],[7,mid],[23,mid]])g.g[b][a]='F';
    const map=g.g.map((row,y)=>row.map((v,a)=>v===' ' && g.g.slice(Math.max(0,y-1),y+2).some(r=>r.slice(Math.max(0,a-1),a+2).some(t=>t!==' '))?'#':v));
    return {map:map.map(r=>(mirror?r.reverse():r).join('')),chests,spawn:{x:x(c),y:17}};
  };

  TSG.DUNGEONS = {
    qingfeng_cave: {
      id: 'qingfeng_cave',
      name: '清风山洞',
      biome: 'cave',
      biomeName: '青峰岩洞',
      worldX: 306,
      worldY: 48,
      linkedTown: 'qingfeng',
      layout: 0, sabotage: '焚毁寨兵器械', penalty: 'str',
      recLv: 2,
      desc: '清风寨后山的暗道，摧毁粮仓祭坛可削弱清风寨守军 25% 兵力！',
      spawn: qf.spawn,
      encounterPool: [['shanzei', 'shanzei'], ['shanzei', 'huangjin']],
      lvRange: [2, 3],
      introDialog: [
        { speaker: '简雍', text: '（……若未曾进洞先听乡亲提过：寨众竟把暗哨与粮草藏在这山洞里。）' },
        { speaker: '张飞', text: '嘿嘿，踩开里头的石板机关就能打开铁闸门！待俺进去捣了他的老窝！' },
      ],
      bossDialog: [
        { speaker: '寨中头目', text: '谁这么大胆，竟敢摸进清风山洞烧我粮草？弟兄们，上！' },
      ],
      clearDialog: [
        { speaker: '关羽', text: '粮仓已毁，清风寨守军士气大挫。' },
        { speaker: '提示', text: '[提示] 通关「清风山洞」：攻打清风寨时敌军兵力 -25%！' },
      ],
      boss: [
        { id: 'dengmao', lv: 3 }, { id: 'shanzei', lv: 2 }, { id: 'shanzei', lv: 2 },
      ],
      chests: qf.chests,
      map: qf.map,
    },

    guangzong_crypt: {
      id: 'guangzong_crypt',
      name: '广宗黄巾地宫',
      biome: 'crypt',
      biomeName: '黄巾地窖',
      worldX: 240,
      worldY: 78,
      linkedTown: 'guangzong',
      layout: 1, sabotage: '收缴太平符书', penalty: 'int',
      recLv: 4,
      desc: '张角暗中祭炼「黄天残卷」的地下祭坛，摧毁后可大幅削弱广宗敌军！',
      spawn: gz.spawn,
      encounterPool: [['huangjin', 'huangjin'], ['huangjin', 'huangjin']],
      lvRange: [4, 5],
      introDialog: [
        { speaker: '简雍', text: '这股阴冷的黑气……果然是从广宗城外的地宫里散出来的。' },
        { speaker: '刘备', text: '小心脚下的机关与火把影里的黄巾伏兵，切勿冒进。' },
      ],
      bossDialog: [
        { speaker: '波才', text: '上头几千张嘴，全指望这条粮道。想夺仓，先过我波才这一关！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '波才已退，留人守住粮仓，不许惊扰运粮的乡民。' },
        { speaker: '提示', text: '[提示] 通关「广宗黄巾地宫」：攻打广宗时敌军兵力 -25%！' },
      ],
      boss: [
        { id: 'bocai', lv: 5 }, { id: 'huangjin', lv: 4 }, { id: 'huangjin', lv: 4 },
      ],
      chests: gz.chests,
      map: gz.map,
    },

    luoyang_tomb: {
      id: 'luoyang_tomb',
      name: '洛阳皇陵密道',
      biome: 'tomb',
      biomeName: '帝王金陵',
      worldX: 108,
      worldY: 126,
      linkedTown: 'luoyang',
      layout: 2, sabotage: '截获西凉战马', penalty: 'spd',
      recLv: 9,
      desc: '董卓偷藏第一枚暗影龙玺的皇陵地宫，毁掉祭坛后攻克洛阳事半功倍！',
      spawn: ly.spawn,
      encounterPool: [['xiliang', 'xiliang'], ['xiliang', 'liangbu']],
      lvRange: [8, 10],
      introDialog: [
        { speaker: '简雍', text: '汉室先帝的皇陵竟被董卓改造成暗影祭坛……实在罪无可恕！' },
        { speaker: '关羽', text: '玄德兄，铁闸机关多半藏在右侧密室。先破祭坛，再取洛阳！' },
      ],
      bossDialog: [
        { speaker: '华雄', text: '又见面了！相国命我死守龙玺祭坛，休想再往前一步！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '皇陵暗影祭坛已毁，第一枚龙玺失去根基。' },
        { speaker: '提示', text: '[提示] 通关「洛阳皇陵密道」：攻打洛阳时敌军兵力 -25%！' },
      ],
      boss: [
        { id: 'huaxiong', lv: 10 }, { id: 'xiliang', lv: 9 }, { id: 'xiliang', lv: 9 },
        { id: 'liangbu', lv: 8 },
      ],
      chests: ly.chests,
      map: ly.map,
    },

    chibi_waterway: {
      id: 'chibi_waterway',
      name: '赤壁水寨暗道',
      biome: 'waterway',
      biomeName: '赤壁水寨',
      worldX: 294,
      worldY: 186,
      linkedTown: 'chibi',
      layout: 3, sabotage: '凿沉前哨快船', penalty: 'spd',
      recLv: 16,
      desc: '曹军藏于长江北岸的铁索暗渠，截断火油补给可削弱赤壁水寨守军 25% 兵力！',
      spawn: cb.spawn,
      encounterPool: [['weishui', 'weishui'], ['weishui', 'hubao']],
      lvRange: [15, 17],
      introDialog: [
        { speaker: '诸葛亮', text: '此暗道通向曹军铁索锚地。若能先行截断其火油与链索枢纽，赤壁一战胜算更增。' },
        { speaker: '赵云', text: '末将愿为前锋，只是潮湿甬道易伏精兵，请主公留意两侧火把。' },
      ],
      bossDialog: [
        { speaker: '蔡瑁', text: '竟有人摸进我水寨暗渠！休想碰这铁索机关半根毫毛！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '铁索枢纽已松，火油尽倾江心。' },
        { speaker: '提示', text: '[提示] 通关「赤壁水寨暗道」：攻打赤壁水寨时敌军兵力 -25%！' },
      ],
      boss: [
        { id: 'caimao', lv: 16 }, { id: 'weishui', lv: 15 }, { id: 'weishui', lv: 15 },
        { id: 'hubao', lv: 15 },
      ],
      chests: cb.chests,
      map: cb.map,
    },

    jiange_pass: {
      id: 'jiange_pass',
      name: '剑阁古栈道',
      biome: 'cliff',
      biomeName: '剑阁栈道',
      worldX: 42,
      worldY: 180,
      linkedTown: 'hanzhong',
      layout: 4, sabotage: '摧毁山口弩车', penalty: 'str',
      recLv: 21,
      desc: '入汉中必经的峭壁密栈，摧毁魏军前哨粮站可削弱汉中守军 25% 兵力！',
      spawn: jg.spawn,
      encounterPool: [['hubao', 'weiqi'], ['hubao', 'hubao']],
      lvRange: [20, 22],
      introDialog: [
        { speaker: '黄忠', text: '嘿，蜀道难，这暗藏在绝壁里的古栈道更险。偏偏魏军把转运粮仓藏在了此处！' },
        { speaker: '诸葛亮', text: '依山势东行再折西上盘道，至中段岔口：北面为铁闸粮站 [L]，东面哨台藏石板机关 [S]。' },
      ],
      bossDialog: [
        { speaker: '张郃', text: '料到蜀军会走奇道！今日便叫你们见识老夫的巧变阵势！' },
      ],
      clearDialog: [
        { speaker: '刘备', text: '粮道既断，汉中魏军必然人心惶惶。' },
        { speaker: '提示', text: '[提示] 通关「剑阁古栈道」：攻打汉中时敌军兵力 -25%！' },
      ],
      boss: [
        { id: 'zhanghe', lv: 21 }, { id: 'hubao', lv: 20 }, { id: 'hubao', lv: 20 },
        { id: 'weiqi', lv: 20 },
      ],
      chests: jg.chests,
      map: jg.map,
    },

    wuzhang_altar: {
      id: 'wuzhang_altar',
      name: '五丈原古营',
      biome: 'altar',
      biomeName: '五丈古营',
      worldX: 60,
      worldY: 93,
      linkedTown: 'wuzhang',
      layout: 5, sabotage: '夺取北原阵图', penalty: 'int',
      recLv: 24,
      desc: '司马懿暗设的渭南伏兵古营，破除后可削弱五丈原守军 25% 兵力，并稳固我军粮道！',
      spawn: wz.spawn,
      encounterPool: [['hubao', 'weinu'], ['hubao', 'hubao']],
      lvRange: [23, 25],
      introDialog: [
        { speaker: '姜维', text: '丞相，北原谷底竟另有一处魏军暗营！司马懿是想暗中截断我军渭南粮道！' },
        { speaker: '诸葛亮', text: '好深沉的冢虎……伯约，随我一同入营破阵！' },
      ],
      bossDialog: [
        { speaker: '郭淮', text: '仲达早料到孔明会来劫营！奉命死守古营，谁敢越雷池一步！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '魏军暗营既破，渭南粮道稳固，三军可安心对峙了。' },
        { speaker: '提示', text: '[提示] 通关「五丈原古营」：攻打五丈原时敌军兵力 -25%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'guohuai', lv: 25 }, { id: 'hubao', lv: 24 }, { id: 'hubao', lv: 24 },
        { id: 'weinu', lv: 23 },
      ],
      chests: wz.chests,
      map: wz.map,
    },

    jianye_sanctum: {
      id: 'jianye_sanctum',
      name: '建业水府旧库',
      biome: 'sanctum',
      biomeName: '建业水府',
      worldX: 318,
      worldY: 252,
      linkedTown: 'jianye',
      layout: 6, sabotage: '截断水师军械', penalty: 'str',
      recLv: 30,
      desc: '司马炎屯积江东楼船军械的水府旧库，毁掉军械枢纽可削弱建业终战守军 25% 兵力！',
      spawn: jy.spawn,
      encounterPool: [['jinbing', 'jinbing'], ['jinbing', 'jinqi']],
      lvRange: [29, 31],
      introDialog: [
        { speaker: '刘备', text: '这便是建业外围最后一座军械水府了。破此一关，百年的烽火与遗憾，都该有个了结。' },
        { speaker: '诸葛亮', text: '杜预素擅水陆奇谋，先断其外围军械库，石头城主阵便难再久守。' },
      ],
      bossDialog: [
        { speaker: '杜预', text: '我乃晋室名帅杜预！只要水府军械不失，归晋之势便如破竹！' },
      ],
      clearDialog: [
        { speaker: '诸葛亮', text: '水府军械枢纽已破，司马炎的最后依仗动摇了。' },
        { speaker: '提示', text: '[提示] 通关「建业水府旧库」：攻打建业·归晋行宫时敌军兵力 -25%，获赠军略点 +1！' },
      ],
      boss: [
        { id: 'duyu', lv: 30 }, { id: 'jinbing', lv: 29 }, { id: 'jinbing', lv: 29 },
        { id: 'jinbing', lv: 29 },
      ],
      chests: jy.chests,
      map: jy.map,
    },
  };

  TSG.getDungeonAtWorld = function (x, y) {
    var keys = Object.keys(TSG.DUNGEONS);
    for (var i = 0; i < keys.length; i++) {
      var d = TSG.DUNGEONS[keys[i]];
      if (d.worldX === x && d.worldY === y) return d;
    }
    return null;
  };

  // ===== 山洞/地宫风险收益型 Roguelike 系统（祝福与诅咒均可带出山洞，持续 N 场战斗含攻城 Boss 战） =====
  TSG.ROGUE_PERKS = [
    { id: 'beishui', name: '背水狂澜', kind: 'mixed', battles: 4, gain: '物理攻+22%',        cost: '受击伤害+12%',     desc: '物理攻+22%，受击伤害+12%',         color: '#ff9c7a' },
    { id: 'shihun',  name: '暗影噬魂', kind: 'mixed', battles: 4, gain: '策威+28%，策耗-20%', cost: '每回合自损3%兵',   desc: '策威+28%，策耗-20%，每回合自损3%兵', color: '#c8a0ff' },
    { id: 'tanlang', name: '贪狼行军', kind: 'mixed', battles: 4, gain: '经验+45%，黄金+50%', cost: '敌攻+10%',         desc: '经验+45%，黄金+50%，敌攻+10%',       color: '#ffd85a' },
    { id: 'pojun',   name: '破军锋刃', kind: 'mixed', battles: 4, gain: '破甲+20%，暴击+10%', cost: '我方防御-10%',     desc: '破甲+20%，暴击+10%，我方防御-10%',   color: '#ffe878' },
    { id: 'tiebi',   name: '铁壁死守', kind: 'mixed', battles: 4, gain: '减伤18%，首回合护盾', cost: '物理攻-10%',      desc: '减伤18%，首回合护盾，物理攻-10%',    color: '#8ce8ff' },
    { id: 'huichun', name: '战意回春', kind: 'mixed', battles: 4, gain: '胜战回兵22%，每回合+4SP', cost: '黄金-20%',    desc: '胜战回兵22%，每回合+4SP，黄金-20%',  color: '#7dffab' },
  ];

  TSG.ROGUE_DEBUFFS = [
    { id: 'curse_chill', name: '地宫寒毒', kind: 'debuff', battles: 3, desc: '速度-12%，暴击-5%', color: '#c084fc' },
    { id: 'curse_rust',  name: '蚀甲瘴气', kind: 'debuff', battles: 3, desc: '防御-12%',          color: '#c084fc' },
    { id: 'curse_drain', name: '摄魂迷雾', kind: 'debuff', battles: 3, desc: '计策消耗+25%',      color: '#c084fc' },
    { id: 'curse_bleed', name: '暗影灼伤', kind: 'debuff', battles: 3, desc: '每回合全军损兵4%',  color: '#d946ef' },
  ];

  TSG.ROGUE_EFFECTS = {};
  TSG.ROGUE_PERKS.forEach(function (p) { TSG.ROGUE_EFFECTS[p.id] = p; });
  TSG.ROGUE_DEBUFFS.forEach(function (d) { TSG.ROGUE_EFFECTS[d.id] = d; });
  TSG.ROGUE_PERK_MAP = TSG.ROGUE_EFFECTS;

  TSG.addCaveEffect = function (state, id) {
    if (!state || !id) return null;
    var def = TSG.ROGUE_EFFECTS[id];
    if (!def) return null;
    var battles = def.battles || (def.kind === 'debuff' ? 3 : 4);
    if (TSG.Buffs && TSG.Buffs.add) {
      return TSG.Buffs.add(state, {
        id: id,
        source: 'dungeon',
        battlesLeft: battles,
        stackGroup: 'dungeon',
        payload: {},
      });
    }
    if (!Array.isArray(state.caveEffects)) state.caveEffects = [];
    var existingIdx = -1;
    for (var i = 0; i < state.caveEffects.length; i++) {
      if (state.caveEffects[i] && state.caveEffects[i].id === id) {
        existingIdx = i;
        break;
      }
    }
    var entry = { id: id, battlesLeft: battles };
    if (existingIdx >= 0) {
      state.caveEffects.splice(existingIdx, 1);
      state.caveEffects.push(entry);
    } else {
      if (state.caveEffects.length >= 3) {
        state.caveEffects.shift();
      }
      state.caveEffects.push(entry);
    }
    return entry;
  };

  TSG.cleanseCaveDebuffs = function (state) {
    if (!state) return 0;
    var removed = 0;
    if (TSG.Buffs && TSG.Buffs.removeByFilter) {
      removed += TSG.Buffs.removeByFilter(state, function (b, def) {
        var rDef = TSG.ROGUE_EFFECTS && TSG.ROGUE_EFFECTS[b.id];
        return (def && def.kind === 'debuff') || (rDef && rDef.kind === 'debuff');
      });
    }
    if (Array.isArray(state.caveEffects) && state.caveEffects.length > 0) {
      var before = state.caveEffects.length;
      state.caveEffects = state.caveEffects.filter(function (e) {
        var def = e && TSG.ROGUE_EFFECTS[e.id];
        return def && def.kind !== 'debuff';
      });
      removed += (before - state.caveEffects.length);
    }
    return removed;
  };

  TSG.DUNGEON_MAX_FLOORS = 3;

  TSG.buildRogueRun = function (dungeon, isRepeat, floor) {
    var curFloor = Math.max(1, Math.min(TSG.DUNGEON_MAX_FLOORS, floor || 1));
    var grid = dungeon.map.map(function (row) { return row.split(''); });
    var h = grid.length;
    var w = grid[0].length;
    var sx = dungeon.spawn.x;
    var sy = dungeon.spawn.y;

    // BFS 找出铁闸门开启前可达的空地 '.'
    var seen = {};
    var queue = [[sx, sy]];
    seen[sx + ',' + sy] = true;
    var candidates = [];
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      var cur = queue.shift();
      var cx = cur[0], cy = cur[1];
      if (grid[cy][cx] === '.' && (Math.abs(cx - sx) + Math.abs(cy - sy) >= 5)) {
        candidates.push({ x: cx, y: cy });
      }
      for (var i = 0; i < dirs.length; i++) {
        var nx = cx + dirs[i][0], ny = cy + dirs[i][1];
        var key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[key]) continue;
        var ch = grid[ny][nx];
        if (ch === '#' || ch === ' ' || ch === 'L') continue;
        seen[key] = true;
        queue.push([nx, ny]);
      }
    }

    // 洗牌候选格并尽量分散放置秘策碑 (R) + 奇遇点 (M)
    for (var j = candidates.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var tmp = candidates[j]; candidates[j] = candidates[r]; candidates[r] = tmp;
    }
    var picked = [];
    var pickFar = function (minDist) {
      for (var k = 0; k < candidates.length; k++) {
        var c = candidates[k];
        if (picked.some(function (p) { return p.x === c.x && p.y === c.y; })) continue;
        var ok = picked.every(function (p) { return Math.abs(p.x - c.x) + Math.abs(p.y - c.y) >= minDist; });
        if (ok) { picked.push(c); return c; }
      }
      for (var m = 0; m < candidates.length; m++) {
        var c2 = candidates[m];
        if (!picked.some(function (p) { return p.x === c2.x && p.y === c2.y; })) { picked.push(c2); return c2; }
      }
      return null;
    };

    var steles = [];
    var mysteries = [];
    var steleCount = 3;
    var mysteryCount = curFloor >= 3 ? 4 : 3;
    for (var s = 0; s < steleCount; s++) {
      var pR = pickFar(6);
      if (pR) { grid[pR.y][pR.x] = 'R'; steles.push(pR.x + ',' + pR.y); }
    }
    for (var u = 0; u < mysteryCount; u++) {
      var pM = pickFar(6);
      if (pM) { grid[pM.y][pM.x] = 'M'; mysteries.push(pM.x + ',' + pM.y); }
    }

    return {
      map: grid.map(function (r) { return r.join(''); }),
      steles: steles,
      mysteries: mysteries,
      isRepeat: !!isRepeat,
      floor: curFloor,
    };
  };
})();
