(function () {
  window.TSG = window.TSG || {};

  var cache = {};
  var assetCache = {};

  TSG.Assets = TSG.Assets || {};
  if (!TSG.Assets.get) {
    TSG.Assets.get = function (category, key) {
      if (!category || !key) return null;
      if (typeof Image === 'undefined') return null;
      var path = 'assets/' + category + '/' + key + '.png';
      var entry = assetCache[path];
      if (!entry) {
        entry = { status: 'loading', img: new Image() };
        entry.img.onload = function () { entry.status = 'ready'; };
        entry.img.onerror = function () { entry.status = 'missing'; };
        entry.img.src = path;
        assetCache[path] = entry;
      }
      if (entry.status === 'ready' && entry.img.complete && entry.img.naturalWidth > 0) {
        return entry.img;
      }
      return null;
    };
  }

  function colorKey(pal) {
    var keys = Object.keys(pal).sort();
    var out = '';
    for (var i = 0; i < keys.length; i++) out += keys[i] + pal[keys[i]];
    return out;
  }

  function getBaked(name, rows, palette, flipX) {
    var key = name + '|' + (flipX ? '1' : '0') + '|' + (palette._walkKey || colorKey(palette));
    if (cache[key]) return cache[key];
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      var h = rows.length;
      var w = rows[0].length;
      var cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      var g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      for (var y = 0; y < h; y++) {
        var r = rows[y];
        for (var x = 0; x < w; x++) {
          var ch = r[x];
          var col = palette[ch];
          if (!col) continue;
          g.fillStyle = col;
          g.fillRect(flipX ? (w - 1 - x) : x, y, 1, 1);
        }
      }
      cache[key] = cv;
      return cv;
    } catch (e) {
      return null;
    }
  }

  function blit(ctx, name, rows, palette, dx, dy, scale, flipX) {
    var cv = getBaked(name, rows, palette, !!flipX);
    var h = rows.length;
    var w = rows[0].length;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (cv && ctx.drawImage) {
      ctx.drawImage(cv, Math.round(dx), Math.round(dy), Math.round(w * scale), Math.round(h * scale));
    } else {
      for (var y = 0; y < h; y++) {
        var r = rows[y];
        for (var x = 0; x < w; x++) {
          var col = palette[r[x]];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(Math.round(dx + (flipX ? (w - 1 - x) : x) * scale), Math.round(dy + y * scale), Math.ceil(scale), Math.ceil(scale));
        }
      }
    }
    ctx.restore();
  }

  // ===== 16×16 经典 FC 地形与建筑点阵 =====
  var TILE_PAL = {
    k: '#10121c',
    // 草地
    g: '#2a6b2e', G: '#38853c', l: '#56b050', d: '#1c4d20',
    // 花朵
    y: '#ffd85a', w: '#fff4f8',
    // 树干/木料
    b: '#4f3018', B: '#7c4c24', t: '#b88246', T: '#d9a462',
    // 道路
    r: '#9e7844', R: '#ba9258', s: '#d6b47a', D: '#75562c',
    // 山岩/雪顶
    m: '#3f3a34', M: '#645c50', n: '#8f8474', S: '#ece8dc',
    // 水域
    u: '#143c7a', U: '#2058a8', c: '#4c94e8', C: '#a8dcff',
    // 城墙/屋瓦
    e: '#4d4842', E: '#7a736a', h: '#b8b0a4', a: '#241a13',
    // 城楼/桃花
    p: '#ff88ab', P: '#ffc8da', v: '#263a62', V: '#3e5d96',
    z: '#8a2b24', Z: '#b84238',
    // 旗帜占位（由调用方覆盖）
    f: '#3fb950', F: '#ffd85a',
  };

  var TILES = {
    plain1: [
      'GGGGGGGGGGGGGGGG',
      'GGlGGGGGGgGGGGGG',
      'GGGGgGGGGGGGlGGG',
      'GGGGGGgGGGGGGGGG',
      'GGdGGGGGGgGGGGGG',
      'GGGGGGGlGGGGGGgG',
      'GGgGGGGGGGGGGGGG',
      'GGGGGGGGdGGGGGGG',
      'GGlGGGGGGGGGlGGG',
      'GGGGGGgGGGGGGGGG',
      'GGGGdGGGGGGgGGGG',
      'GGGGGGGGGlGGGGGG',
      'GGgGGGGGGGGGGdGG',
      'GGGGGlGGGGGGGGGG',
      'GGGGGGGGgGGGGGGG',
      'GGGGGGGGGGGGGGGG',
    ],
    plain2: [
      'GGGGGGGGGGGGGGGG',
      'GGgGGGGyGGGGGGGG',
      'GGGGGGGGGGlGGGGG',
      'GGlGGGGgGGGGGGgG',
      'GGGGGGGGGgGGGGGG',
      'GGdGGGlGGGGGGwGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGgGGGGGdGGGGG',
      'GGGGGGGGGGGGGGgG',
      'GGwGGGGGlGGGGGGG',
      'GGGGGGgGGGGGGGGG',
      'GGGGdGGGGGGyGGGG',
      'GGlGGGGGGGGGGGGG',
      'GGGGGGGGgGGGGdGG',
      'GGGGGlGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
    ],
    forest: [
      'GGgGGkkkkkkGGgGG',
      'GGGGkllllllkGGGG',
      'GGgklGGGGGGllkGG',
      'GGklGGlllGGGGlkG',
      'GklGGllGllGGGGkG',
      'GklGGGGGGGGGGdkG',
      'kllGggGGgGggGddk',
      'kGddggggggggdddk',
      'kddddggGGggddddk',
      'GkkddddddddddkkG',
      'GGdkkkBBBBkkkdGG',
      'GGdddBttttBdddGG',
      'GGGGGBbbbbBGGGGG',
      'GGdGGkbbbbkGGdGG',
      'GGGGdkkkkkkdGGGG',
      'GGgGGGGGGGGGGgGG',
    ],
    mountain: [
      'GGGGGGkkkGGGGGGG',
      'GGGGGkSSSkGGGGGG',
      'GGGGkSSSSnkGGGGG',
      'GGGkMnSSnnnkGGGG',
      'GGkMMnMnnnnnkGGG',
      'GkMMkMnMnnnMmkGG',
      'GkMMkMMnnnnMMkGG',
      'kMMMkkMMnnnMMMkG',
      'kMMnMMkMMnnMMnkk',
      'kMnnMMkMMnMMnnMk',
      'kMnnMMMkMMnnnMMk',
      'kMMMMMMkMMMMMMmk',
      'kmmmmMmkMmmmmmmk',
      'kmmMMmmkmmMMmmmk',
      'kmmmmmmkmmmmmmmk',
      'GmmmmmmmmmmmmmmG',
    ],
    water0: [
      'UUUUUUUUUUUUUUUU',
      'UccCUUUuUUUUccCU',
      'UUUUUUUuUUUUUUUU',
      'UUUUcUUUUUcUUUUU',
      'uuuUUUUUUUUUUuuu',
      'UUUUUUccCUUUUUUU',
      'UUUUUUUUUUUUUUUU',
      'UcuUUUUUUUUUUcuU',
      'UUUUUUUUUUUUUUUU',
      'UUUccCUUUUuUUUUU',
      'UUUUUUUUUUUUUcUU',
      'UUUUUUUuUUUUUUUU',
      'cUUUUUUUUUUUUccC',
      'UUUUUcuUUUUUUUUU',
      'uuuuUUUUUUUUuuuu',
      'UUUUUUUUUUUUUUUU',
    ],
    water1: [
      'UUUUUUUUUUUUUUUU',
      'UUUccCUUUUuUUUUU',
      'UUUUUUUUuUUUUUUU',
      'UUUUUUcUUUUUcUUU',
      'UUUUuuuUUUUUUUUU',
      'cCUUUUUUUccCUUUU',
      'UUUUUUUUUUUUUUUU',
      'UUUcuUUUUUUUUUUc',
      'UUUUUUUUUUUUUUUU',
      'UUUUUUccCUUUUuUU',
      'UcUUUUUUUUUUUUUU',
      'UUUUUUUUUuUUUUUU',
      'ccCUUUUUUUUUUUCc',
      'UUUUUUUcuUUUUUUU',
      'UUuuuuUUUUUUuuuu',
      'UUUUUUUUUUUUUUUU',
    ],
    water2: [
      'UUUUUUUUUUUUUUUU',
      'UUUuUUUUccCUUUUU',
      'UUUUUUUUUUUUuUUU',
      'UcUUUUcUUUUUUUUU',
      'UUUUUUUUuuuUUUUU',
      'UUUUccCUUUUUUUcc',
      'UUUUUUUUUUUUUUUU',
      'UUUUUUcuUUUUUUcu',
      'UUUUUUUUUUUUUUUU',
      'uUUUUUUUUccCUUUU',
      'UUUUcUUUUUUUUUUU',
      'UuUUUUUUUUUUUuUU',
      'UUccCUUUUUUUUUcU',
      'UUcuUUUUUUUUUUUU',
      'uuuuUUUUuuuUUUUU',
      'UUUUUUUUUUUUUUUU',
    ],
    road: [
      'RRRRRRRRRRRRRRRR',
      'RssssRssRRRRssRR',
      'RsRRRRRRRRRRsRRR',
      'RRRDDDDRRRRRRRDR',
      'RRRRRRRRsssRRRRR',
      'RssRRRRRssRRRssR',
      'RRRRDRRRRRRRRRRR',
      'RRRRRRRssssRRDRR',
      'RsssRRRRRRRRRRRR',
      'RRRRRDRRRRRsssRR',
      'RRssRRRRRRRRRRRR',
      'RRRRRRRssRRRRssR',
      'RRRDRRRRRRDRRRRR',
      'RsssRRRsssRRRRRR',
      'RRRRRRRRRRRRRssR',
      'RRRRRRRRRRRRRRRR',
    ],
    bridge: [
      'UckBBBBttBBBBkcU',
      'UukBTTBttBTTBkUU',
      'UUkBbbBbbBbbBkUU',
      'cUkBTTBTTBTTBkUc',
      'UUkBbbBbbBbbBkUU',
      'UukBTTBTTBTTBkuU',
      'UUkBbbBbbBbbBkUU',
      'UckBTTBTTBTTBkcU',
      'UUkBbbBbbBbbBkUU',
      'UUkBTTBTTBTTBkUU',
      'cUkBbbBbbBbbBkUc',
      'UukBTTBTTBTTBkUU',
      'UUkBbbBbbBbbBkUU',
      'UUkBTTBTTBTTBkUU',
      'UckBbbBbbBbbBkcU',
      'UUkBBBBttBBBBkUU',
    ],
    village: [
      'GGgGGGGGGGGGkffk',
      'GGkkkkGGGGGkffFk',
      'GkPPPPkGGGGkffff',
      'kPpPPppkGGgkBBBB',
      'kppppppkGGgkbbbb',
      'GkbkkbkGGkkkkkkG',
      'GGkbbkGGkTTTTTTk',
      'GGkkkkGkTbbbbbbk',
      'GkkkkkkktBBTTBtk',
      'kPppPPpkBbyyBbbk',
      'kppppppkBbyyBbbk',
      'GkbkkbkGBbyyBbbk',
      'GGkbbkGGBbBBbbbk',
      'GGkkkkGGkkkkkkkG',
      'GGGGdGGGGGGGGdGG',
      'GGgGGGGGGGGGGgGG',
    ],
    city0: [
      'RRRRRRRRRRRRkffk',
      'RRRRkkkkkRRRkffF',
      'RRRkvVVVvkRRkffk',
      'RRkvVVFVVvkRkRRR',
      'RkkkkkkkkkkkbRRR',
      'RkhkhkhkhkhkbRRR',
      'RkEhEhEhEhEhbRRR',
      'RkEEEEEEEEEEkRRR',
      'RkEeEeEeEeEekRRR',
      'RkEEEkkkkEEEkRRR',
      'RkEEkaaaaEEekRRR',
      'RkEEkaTTaEEekRRR',
      'RkEEkaTTaEEekRRR',
      'RkEEkaaaaEEekRRR',
      'RkeeeeeeeeeekRRR',
      'RRkkkkkkkkkkRRRR',
    ],
    city1: [
      'RRRRRRRRRRRRkfFk',
      'RRRRkkkkkRRRkffk',
      'RRRkvVVVvkRRkfff',
      'RRkvVVFVVvkRkRRR',
      'RkkkkkkkkkkkbRRR',
      'RkhkhkhkhkhkbRRR',
      'RkEhEhEhEhEhbRRR',
      'RkEEEEEEEEEEkRRR',
      'RkEeEeEeEeEekRRR',
      'RkEEEkkkkEEEkRRR',
      'RkEEkaaaaEEekRRR',
      'RkEEkaTTaEEekRRR',
      'RkEEkaTTaEEekRRR',
      'RkEEkaaaaEEekRRR',
      'RkeeeeeeeeeekRRR',
      'RRkkkkkkkkkkRRRR',
    ],
    gate0: [
      'RRRRRRRRRRRRkffk',
      'RRRkkkkkkkRRkffF',
      'RRkzZZZZZzkRkffk',
      'RkzZZZFZZZzkbRRR',
      'RkkkkkkkkkkkbRRR',
      'khkhkhkhkhkhkRRR',
      'kEhEhEhEhEhEkRRR',
      'kEEEEEEEEEEEkRRR',
      'kEeEkEEEkEeEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'keeeEEEEeeeekRRR',
      'keeeeeeeeeeekRRR',
      'kkkkkkkkkkkkkRRR',
    ],
    gate1: [
      'RRRRRRRRRRRRkfFk',
      'RRRkkkkkkkRRkffk',
      'RRkzZZZZZzkRkfff',
      'RkzZZZFZZZzkbRRR',
      'RkkkkkkkkkkkbRRR',
      'khkhkhkhkhkhkRRR',
      'kEhEhEhEhEhEkRRR',
      'kEEEEEEEEEEEkRRR',
      'kEeEkEEEkEeEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'kEEEkaaaEEEEkRRR',
      'keeeEEEEeeeekRRR',
      'keeeeeeeeeeekRRR',
      'kkkkkkkkkkkkkRRR',
    ],
    chestClosed: [
      '................',
      '................',
      '................',
      '...kkkkkkkkkk...',
      '..kTTTTTTTTTTk..',
      '.kTyyyyyyyyyyTk.',
      '.kTBBBBBBBBBBTk.',
      '.kkyyyyFFyyyykk.',
      '.kBBBBBFFBBBBBk.',
      '.kBbbbbbbbbbBBk.',
      '.kBbbbbbbbbbbBk.',
      '.kBBBBBBBBBBBBk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
    ],
    chestOpen: [
      '................',
      '................',
      '...kkkkkkkkkk...',
      '..kaaaaaaaaaak..',
      '.kaBBBBBBBBBBak.',
      '.kaBBBBBBBBBBak.',
      '.kkkkkkkkkkkkkk.',
      '.kBBBBBFFBBBBBk.',
      '.kBbbbbbbbbbBBk.',
      '.kBbbbbbbbbbbBk.',
      '.kBBBBBBBBBBBBk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
    ],
    sparkle0: [
      '................',
      '................',
      '.......yy.......',
      '.......yy.......',
      '......ywwy......',
      '......ywwy......',
      '..yyyywwwwyyyy..',
      '..ywwwwwwwwwwy..',
      '..yyyywwwwyyyy..',
      '......ywwy......',
      '......ywwy......',
      '.......yy.......',
      '.......yy.......',
      '................',
      '................',
      '................',
    ],
    sparkle1: [
      '................',
      '.......cc.......',
      '.......cc.......',
      '.......ww.......',
      '....c..ww..c....',
      '.....cwwwwc.....',
      '.cccwwwwwwwwccc.',
      '.cccwwwwwwwwccc.',
      '.....cwwwwc.....',
      '....c..ww..c....',
      '.......ww.......',
      '.......cc.......',
      '.......cc.......',
      '................',
      '................',
      '................',
    ],
    cave: [
      'GGgGGkkkkkkGGgGG',
      'GGGkkMMMMMMkkGGG',
      'GGkMMnnnnnnMMkGG',
      'GkMMnnMMMMnnMMkG',
      'GkMnMMkkkkMMnMkG',
      'kMMnMkAAAAkMnMMk'.replace(/A/g, 'a'),
      'kMMMkAAAAAAkMMMk'.replace(/A/g, 'a'),
      'kMMMkAAAAAAkMMMk'.replace(/A/g, 'a'),
      'kMMmkAAAAAAkmMMk'.replace(/A/g, 'a'),
      'kmmmkAAAAAAkmmmk'.replace(/A/g, 'a'),
      'kmmmkAAaaAAkmmmk'.replace(/A/g, 'a'),
      'kmmmkAAyyAAkmmmk'.replace(/A/g, 'a'),
      'kmmkkAAAAAAkkmmk'.replace(/A/g, 'a'),
      'kmkRRRRRRRRRRkmk',
      'kkkRRRRssRRRRkkk',
      'GGgRRRRRRRRRRgGG',
    ],
  };

  // 1226-Debug Item 14 · 统一大地图与城内角色像素规格（36×36 绘制，脚底严格居中对齐 32×32 瓦片）
  var OVERWORLD_SPEC = {
    tileSize: 32,
    spriteSize: 24,
    renderWidth: 36,
    renderHeight: 36,
    scale: 1.5,
    offsetX: -2,
    offsetY: -6,
    footAnchorX: 16,
    footAnchorY: 30,
  };

  // 高精度 24×24 四方向像素小人（替代旧 16×16 占位方块，用于城内居民/守卫/未配 2f 武将）
  // k 墨描边  f 主袍/甲  F 亮面  d 暗影/腰带  a 漆金饰  s 肤色  S 暗肤  e 眼瞳  b 发冠/靴  w 亮白/胡须
  var OVERWORLD_HD_24 = {
    down0: [
      '........kkkkkkkk........',
      '.......kffffffffk.......',
      '......kfFFaaaaFFfk......',
      '......kffffffffffk......',
      '......kbbffffffbbk......',
      '.....kksssssssssskk.....',
      '.....kssbbssssbbssk.....',
      '.....ksswessssewssk.....',
      '.....kssssssssssssk.....',
      '......kkssSSSSsskk......',
      '.......kddaaaaddk.......',
      '.....kddffffffffddk.....',
      '....ksskfFFFFFFfkssk....',
      '....ksskffaaaaFFkssk....',
      '....ksskffffffffkssk....',
      '.....kkkddaaaaddkkk.....',
      '......kddffffffddk......',
      '......kddkffffkddk......',
      '......kddk.kk.kddk......',
      '......kbbk.kk.kbbk......',
      '......kbbk....kbbk......',
      '......kkkk....kkkk......',
      '........................',
      '........................',
    ],
    down1: [
      '........kkkkkkkk........',
      '.......kffffffffk.......',
      '......kfFFaaaaFFfk......',
      '......kffffffffffk......',
      '......kbbffffffbbk......',
      '.....kksssssssssskk.....',
      '.....kssbbssssbbssk.....',
      '.....ksswessssewssk.....',
      '.....kssssssssssssk.....',
      '......kkssSSSSsskk......',
      '.......kddaaaaddk.......',
      '.....kddffffffffddk.....',
      '....ksskfFFFFFFfkssk....',
      '....ksskffaaaaFFkssk....',
      '....ksskffffffffkssk....',
      '.....kkkddaaaaddkkk.....',
      '......kddffffffddk......',
      '......kddkffffkddk......',
      '.....kbbk..kk..kddk.....',
      '.....kbbk..kk..kbbk.....',
      '.....kkkk......kbbk.....',
      '...............kkkk.....',
      '........................',
      '........................',
    ],
    up0: [
      '........kkkkkkkk........',
      '.......kffffffffk.......',
      '......kfFFaaaaFFfk......',
      '......kffffffffffk......',
      '......kbbbbbbbbbbk......',
      '.....kkbbbbbbbbbbkk.....',
      '.....kbbbbbbbbbbbbk.....',
      '.....kbbbbbbbbbbbbk.....',
      '......kkbbbbbbbbkk......',
      '.......kddaaaaddk.......',
      '.....kddffffffffddk.....',
      '....kddkfFFFFFFfkddk....',
      '....kddkffffffffkddk....',
      '....kddkddFFFFddkddk....',
      '....kddkddddddddkddk....',
      '.....kkkddaaaaddkkk.....',
      '......kddffffffddk......',
      '......kddkffffkddk......',
      '......kddk.kk.kddk......',
      '......kbbk.kk.kbbk......',
      '......kbbk....kbbk......',
      '......kkkk....kkkk......',
      '........................',
      '........................',
    ],
    up1: [
      '........kkkkkkkk........',
      '.......kffffffffk.......',
      '......kfFFaaaaFFfk......',
      '......kffffffffffk......',
      '......kbbbbbbbbbbk......',
      '.....kkbbbbbbbbbbkk.....',
      '.....kbbbbbbbbbbbbk.....',
      '.....kbbbbbbbbbbbbk.....',
      '......kkbbbbbbbbkk......',
      '.......kddaaaaddk.......',
      '.....kddffffffffddk.....',
      '....kddkfFFFFFFfkddk....',
      '....kddkffffffffkddk....',
      '....kddkddFFFFddkddk....',
      '....kddkddddddddkddk....',
      '.....kkkddaaaaddkkk.....',
      '......kddffffffddk......',
      '......kddkffffkddk......',
      '.....kbbk..kk..kddk.....',
      '.....kbbk..kk..kbbk.....',
      '.....kkkk......kbbk.....',
      '...............kkkk.....',
      '........................',
      '........................',
    ],
    side0: [
      '........kkkkkkkk........',
      '.......kffffffffk.k.....',
      '......kfFFaaaaFFfkak....',
      '......kffffffffffkfk....',
      '......kkbbbbsssskkw.....',
      '......kbbbbbsssssskw....',
      '......kbbbbsswessskw....',
      '......kbbbsssssssskw....',
      '.......kkbbsssSSskkw....',
      '........kddaaaaddk......',
      '......kddffffffddk......',
      '.....kddkfFFFFFFfk......',
      '.....ksskffaaaaFFk......',
      '.....ksskffffffffk......',
      '......kkkddaaaaddk......',
      '.......kddffffffdk......',
      '.......kddkffffkdk......',
      '.......kddk.kk.kdk......',
      '.......kbbk.kk.kbbk.....',
      '.......kbbk....kbbk.....',
      '.......kkkk....kkkk.....',
      '........................',
      '........................',
      '........................',
    ],
    side1: [
      '........kkkkkkkk........',
      '.......kffffffffk.k.....',
      '......kfFFaaaaFFfkak....',
      '......kffffffffffkfk....',
      '......kkbbbbsssskkw.....',
      '......kbbbbbsssssskw....',
      '......kbbbbsswessskw....',
      '......kbbbsssssssskw....',
      '.......kkbbsssSSskkw....',
      '........kddaaaaddk......',
      '......kddffffffddk......',
      '.....kddkfFFFFFFfk......',
      '.....ksskffaaaaFFk......',
      '.....ksskffffffffk......',
      '......kkkddaaaaddk......',
      '.......kddffffffdk......',
      '.......kddkffffkdk......',
      '......kbbk..kk..kdk.....',
      '......kbbk..kk..kbbk....',
      '......kkkk......kbbk....',
      '................kkkk....',
      '........................',
      '........................',
      '........................',
    ],
  };

  function getOverworldRolePalette(unit, roleKind) {
    var base = unitPalette(unit || {}, false);
    if (roleKind === 'elder' || roleKind === 'info') {
      return {
        k: '#10121c', f: '#6b655a', F: '#9c9486', d: '#3d3832', a: '#c8a252',
        s: '#ecc89e', S: '#c49668', e: '#16161e', b: '#c8c4bc', w: '#f0ece4',
      };
    }
    if (roleKind === 'guard' || roleKind === 'hint') {
      return {
        k: '#10121c', f: '#4a5568', F: '#8a98ab', d: '#28303c', a: '#c8a252',
        s: '#f2cba0', S: '#c8986c', e: '#14161e', b: '#1e1b22', w: '#e6eefc',
      };
    }
    if (roleKind === 'roster_local') {
      return {
        k: '#10121c', f: (unit && unit.color) || '#5A8F7B', F: '#c8c0a8', d: '#2e2b26', a: '#c8a252',
        s: '#f2cba0', S: '#c8986c', e: '#14161e', b: '#1e1b22', w: '#f0ece4',
      };
    }
    return {
      k: base.k || '#10121c',
      f: base.c || base.f || '#5A8F7B',
      F: base.C || base.F || '#9be0c3',
      d: base.d || '#22332a',
      a: base.a || '#c8a252',
      s: base.s || '#f2cba0',
      S: base.S || '#c8986c',
      e: '#14161e',
      b: base.b || '#1e1b22',
      w: base.w || '#f0ece4',
    };
  }

  // ===== 16×16 原版 Capcom 吞食天地风格 Q版二头身 4方向行走精灵 =====
  var OVERWORLD = {
    down0: [
      '.....kkkkkk.....',
      '....kffffffk....',
      '...kfFFaaFFfk...',
      '...kffffffffk...',
      '...kksssssskk...',
      '..kssessssessk..',
      '..kssssssssssk..',
      '...kkssSSsskk...',
      '..kddffffffddk..',
      '.ksskfFFFFfkssk.',
      '.ksskffffffkssk.',
      '..kkkdfFFfdkkk..',
      '...kddffffddk...',
      '...kbbk..kbbk...',
      '...kbbk..kkkk...',
      '...kkkk.........',
    ],
    down1: [
      '.....kkkkkk.....',
      '....kffffffk....',
      '...kfFFaaFFfk...',
      '...kffffffffk...',
      '...kksssssskk...',
      '..kssessssessk..',
      '..kssssssssssk..',
      '...kkssSSsskk...',
      '..kddffffffddk..',
      '.ksskfFFFFfkssk.',
      '.ksskffffffkssk.',
      '..kkkdfFFfdkkk..',
      '...kddffffddk...',
      '...kbbk..kbbk...',
      '...kkkk..kbbk...',
      '.........kkkk...',
    ],
    up0: [
      '.....kkkkkk.....',
      '....kffffffk....',
      '...kfFFaaFFfk...',
      '...kffffffffk...',
      '...kbbffffbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kkbbbbbbkk...',
      '..kddffffffddk..',
      '.kddkffffffkddk.',
      '.kddkddffddkddk.',
      '..kkkddddddkkk..',
      '...kddffffddk...',
      '...kbbk..kbbk...',
      '...kbbk..kkkk...',
      '...kkkk.........',
    ],
    up1: [
      '.....kkkkkk.....',
      '....kffffffk....',
      '...kfFFaaFFfk...',
      '...kffffffffk...',
      '...kbbffffbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kkbbbbbbkk...',
      '..kddffffffddk..',
      '.kddkffffffkddk.',
      '.kddkddffddkddk.',
      '..kkkddddddkkk..',
      '...kddffffddk...',
      '...kbbk..kbbk...',
      '...kkkk..kbbk...',
      '.........kkkk...',
    ],
    side0: [
      '.....kkkkkk.....',
      '....kffffffk.k..',
      '...kfFFaaFFfkFk.',
      '...kffffffffkfk.',
      '...kksssssskkw..',
      '...kssssessskw..',
      '...kssssssSSkw..',
      '....kksssskkkw..',
      '...kddffffffkw..',
      '..kddkfFFFFfkw..',
      '..ksskffffffk...',
      '...kkdfFFfdkk...',
      '....kddffddk....',
      '...kbbk..kbbk...',
      '...kkkk..kkkk...',
      '................',
    ],
    side1: [
      '.....kkkkkk.....',
      '....kffffffk.k..',
      '...kfFFaaFFfkFk.',
      '...kffffffffkfk.',
      '...kksssssskkw..',
      '...kssssessskw..',
      '...kssssssSSkw..',
      '....kksssskkkw..',
      '...kddffffffkw..',
      '..kddkfFFFFfkw..',
      '..ksskffffffk...',
      '...kkdfFFfdkk...',
      '....kddffddk....',
      '....kbbkkbbk....',
      '...kbbk..kbbk...',
      '...kkkk..kkkk...',
    ],
  };

  // 地图人物共用 24 格画布。冠帽、发色、须形及衣甲分别控制剪影与配色。
  // 主色、亮面、暗面、缨带、肤色、胡须
  var walkLooks = {
    liubei: ['crown','short','#27845c','#74c276','#164c41','#bf472d','#ffd4a0'],
    guanyu: ['wrap','long','#137360','#68b57e','#103e38','#b33129','#e99469'],
    zhangfei: ['band','full','#44526b','#8496a5','#262e42','#c94029','#edaf75'],
    zhaoyun: ['helm','none','#84aed2','#ecfafb','#39547c','#d34233','#ffdaad'],
    zhugeliang: ['cap','point','#dfd9ba','#fffbea','#416b79','#358a92','#f9c994'],
    jiangwei: ['wing','none','#358da0','#a4dad4','#214864','#e8a42c','#ffd1a0'],
    huangzhong: ['knot','white','#bc6731','#f4b857','#773e31','#913e34','#efb483'],
    machao: ['helm','none','#bbb1a1','#fff8dd','#625a71','#673a83','#ffdbaf'],
    zhangji_wei: ['wing','short','#657791','#a7cfdd','#363a51','#ad5337','#f2c69b'],
    xuzhi: ['helm','short','#465e89','#b9dbf6','#233458','#f4a843'],
    pangde: ['helm','full','#76879a','#f6ebd9','#373f52','#f0e3bc'],
    dianwei: ['band','full','#514960','#a68b82','#312d46','#b6422b'],
    shamoke: ['band','long','#a35234','#ebb869','#58332e','#37a090','#d58e62'],
    caocao: ['crown','point','#64447b','#a47ca9','#372a50','#be3933'],
    zhangjiao: ['wrap','long','#c78f2b','#ffe190','#855326','#be3933'],
    lvbu: ['wing','none','#a5353e','#e87349','#582442','#dc3a2b'],
  };
  var walkTypes = {
    arch_general_heavy: ['helm','full'], arch_general_light: ['wing','none'],
    arch_general_old: ['knot','white'], arch_strategist: ['cap','point'],
    arch_civil_official: ['cap','short'], arch_scribe: ['knot','none'],
    arch_frontier: ['band','short'], arch_commoner: ['wrap','none'],
  };
  function mapLook(id, role, unit) {
    if(role&&id==='soldier'&&unit.name){
      if(/妇|婆|婶|女|娘/.test(unit.name))return ['knot','none','#925766','#edbf9f','#573b4b'];
      if(/贩|商|掌柜|店主/.test(unit.name))return ['cap','short','#845837','#d8aa66','#462f2a'];
      if(/农|猎|樵|渔/.test(unit.name))return ['wrap','short','#546846','#beae70','#364b38'];
      if(/乡勇/.test(unit.name))return ['band','none','#596f4a','#b2b583','#374331'];
    }
    if (role === 'info' || role === 'elder') {
      if (unit.mapStyle === 'capital') return walkTypes.arch_civil_official;
      if (unit.mapStyle === 'pass') return ['helm','point'];
      if (unit.mapStyle === 'water') return ['wrap','white'];
      if (unit.mapStyle === 'mountain') return ['band','white'];
      return walkTypes.arch_general_old;
    }
    if (role === 'hint' || role === 'guard') return ['helm','none'];
    if (role === 'banter') return walkTypes.arch_strategist;
    if(id==='zhugeliang' && TSG.Game?.state?.chapterIdx>=7)return ['cap','white','#acc5be','#f4e9cc','#35485d','#579796','#e5ad88'];
    if (walkLooks[id]) return walkLooks[id];
    var entry = TSG.RosterCatalog && TSG.RosterCatalog.getById(id);
    var type = unit.archetype || (entry && entry.archetype);
    if(type==='arch_strategist'||type==='arch_civil_official'||type==='arch_scribe'){
      const seed=entry?.variantSeed>>>0;
      return [['cap','point'],['knot','short'],['wing','short'],['wrap','none'],['cap','long']][seed%5];
    }
    if(role && !type && !unit.str){
      const seed=Array.from(id||unit.name||role).reduce((n,c)=>n+c.charCodeAt(0),0);
      return [['wrap','none'],['knot','none'],['band','short'],['wrap','white']][seed%4];
    }
    return walkTypes[type] || (unit.int > unit.str ? walkTypes.arch_strategist : walkTypes.arch_frontier);
  }
  // 同一兵种内以名录种子区分衣缘、冠饰与肤色，换场景后仍可辨识。
  var walkTrim = ['#ffcf8a','#a8d8b8','#edb8a0','#bfd7ea','#f2dfbd','#e7b5c9','#c5bfef','#f0d566'];
  var walkSkin = ['#f2b580','#ffdbab','#eaa06c','#ffd4a0','#f3bf94','#efae78'];
  var walkMetal = ['#f2b64c','#c7d2da','#e99352','#dcb86d','#edd18a'];
  function mapPalette(unit, id, role, look) {
    var base = getOverworldRolePalette(unit, role);
    var local = !role || role === 'roster_local';
    var entry = local && !look[2] && TSG.RosterCatalog && TSG.RosterCatalog.getById(id);
    var seed = entry ? Math.abs(entry.variantSeed | 0) : 0;
    var white = look[1] === 'white';
    return {
      k:'#211e28', u:'#382c31', v:'#72504a', h:white?'#d0b893':'#675053',
      b:white?'#f6e7c9':'#382c31', d:look[4] || base.d, L:look[3] || (seed ? walkTrim[seed % 8] : base.F),
      f:look[2] || base.f, r:look[5] || unit.accent || '#ba4632',
      a:walkMetal[Math.floor(seed / 48) % 5], A:'#ffeaa0',
      s:look[6] || (seed ? walkSkin[Math.floor(seed / 8) % 6] : base.s), o:id==='guanyu'?'#ba5540':'#d28a5b', w:'#fff2cf',
    };
  }
  var walkHats={
   crown:['....kkkkk...','...kaAAak...','...kaarak...','..kbaaaabk..','.khhhbhhhbk.','kbbbaaaabbbk'],
   wrap:['...kkkkkk...','..kLLLffdk..','.kffffffddk.','kffdddfLLLfk','kLLLfffddddk','kdddddfffffk'],
   band:['..kk.kk.kk..','.khbkhhkbk.','.kbhhhhbbbk.','kbbbbbbbbbbk','krrrrAArrrrk','krrraaaarrkk'],
   cap:['..kkkkkkkk..','..kdbdbdbk..','..kdbdbdbk..','..kddddddk..','.kddddddddk.','kdddaaaadddk'],
   helm:['....krrrk...','...krrrkk...','..kkLaaLkk..','.kLLfaafffk.','kLLffAAffddk','kaaaAAAAaaak'],
   wing:['.....kk.....','kk..kaak..kk','kakffaaaffak','kkfLLffLLfkk','.kffffffddk.','kaaaAAAAaaak'],
   knot:['....kkkk....','...khhhbk...','..kkaaaakk..','.khhhhhhbbk.','khhhbbbbbbbk','kffaaaaaaffk']
  };

  // 站姿冠顶（不含兵器）、脚底下沿、站姿/攻击重心 X、可选攻击脚底（单帧源像素）。
  // 使用站姿尺寸统一两帧比例，不因刀光或攻击时弯腰改变大小。
  // Each frame lists source-space body strips [left,top,right,bottom].
  // Cut away baked weapons before drawing a single bow, including mirrored riders.
  const bowBodies = {
    guohuai: [[[17,0,48,28],[15,28,48,33],[18,33,48,48]],
              [[0,0,29,29],[6,29,30,35],[0,35,29,48]]],
    huangzhong: [[[0,0,25,36],[0,36,22,48]],[[0,0,25,29],[0,29,28,35],[0,35,24,48]]],
    zhanghe: [[[0,0,27,36],[0,36,23,48]],[[0,0,30,36],[0,36,25,48]]],
    taishici: [[[21,0,48,37],[21,37,39,48]],[[19,0,42,35],[21,35,48,48]]],
    xiahouyuan: [[[16,0,48,33],[17,33,48,48]],[[0,0,27,28],[0,28,30,34],[7,34,48,48]]]
  };
  var battleAnchors = {
    caocao: [9, 46, 24, 22],
    caoren: [4, 46, 28, 15],
    chengyuanzhi: [9, 38, 19, 12],
    dengai: [9, 46, 32, 28],
    dengmao: [11, 38, 20, 14],
    dongzhuo: [9, 46, 15, 14],
    enemy_general: [6, 46, 24, 24],
    ganning: [6, 46, 33, 32],
    guanbing: [9, 38, 24, 12],
    guanyu: [16, 46, 27, 21],
    guohuai: [4, 46, 29, 15],
    guojia: [3, 46, 17, 20],
    huangjin: [11, 38, 22, 12],
    huangjin_archer: [11, 38, 22, 17],
    huangzhong: [7, 46, 17, 12],
    huaxiong: [8, 46, 18, 23],
    jiangwei: [4, 46, 13, 18],
    jianyon: [2, 46, 24, 24],
    liubei: [12, 46, 28, 20],
    lumeng: [3, 46, 34, 35],
    luxun: [3, 46, 36, 36],
    lvbu: [3, 46, 24, 27],
    machao: [3, 46, 21, 18],
    pangtong: [3, 46, 19, 13],
    shanzei: [10, 38, 20, 19],
    simayan: [6, 46, 29, 36],
    simayi: [3, 46, 30, 32],
    simazhao: [3, 46, 29, 36],
    sunce: [8, 46, 32, 33],
    taishici: [15, 46, 31, 32],
    weiyan: [7, 46, 13, 13],
    xiahoudun: [4, 46, 31, 19],
    xiahouyuan: [3, 46, 24, 17],
    xuchu: [4, 46, 30, 14],
    yuanshao: [3, 46, 22, 12],
    zhangfei: [19, 46, 26, 17],
    zhanghe: [3, 46, 21, 22],
    zhangjiao: [3, 46, 20, 14],
    zhangliao: [3, 46, 30, 15],
    zhaoyun: [17, 46, 25, 16],
    zhonghui: [3, 46, 33, 37],
    zhouyu: [5, 46, 24, 17],
    zhugeliang: [3, 46, 16, 15, 45],
    // GPT 美术补完 · 33 组新 96×48 战斗精灵脚底与头冠锚点
    zhangbao: [7, 46, 24, 20], zhangliang: [6, 46, 24, 20], yanliang: [6, 46, 24, 20], wenchou: [6, 46, 24, 20],
    xiliang: [6, 46, 24, 20], jingbing: [9, 46, 24, 20], shuijun: [6, 46, 24, 20], hubao: [6, 46, 24, 20],
    jinbing: [6, 46, 24, 20], wangping: [6, 46, 24, 20], jiaxu: [6, 46, 24, 20], zhangren: [6, 46, 24, 20],
    sunjian: [6, 46, 24, 20], chengpu: [6, 46, 24, 20], huanggai: [6, 46, 24, 20], chengong: [6, 46, 24, 20],
    duyu: [6, 46, 24, 20], lukang: [6, 46, 24, 20], caimao: [6, 46, 24, 20], yangyi: [6, 46, 24, 20],
    jiangwan: [6, 46, 24, 20], gaoshun: [6, 46, 24, 20], guosi: [6, 46, 24, 20], lijue: [6, 46, 24, 20],
    zangba: [6, 46, 24, 20], lidian: [6, 46, 24, 20], wenpin: [6, 46, 24, 20], yujin: [6, 46, 24, 20],
    wuyi: [6, 46, 24, 20], huangquan: [6, 46, 24, 20], caohong: [6, 46, 24, 20], caozhen: [6, 46, 24, 20],
    wangshuang: [6, 46, 24, 20],
    // GPT 美术补完 · 15 组特色阵营兵种战斗精灵脚底与头冠锚点
    hebei: [4, 46, 24, 20], xuzubing: [6, 46, 24, 20], bingzhou: [4, 46, 24, 20], liangbu: [6, 46, 24, 20],
    weibu: [6, 46, 24, 20], weiqi: [4, 46, 24, 20], weinu: [6, 46, 24, 20], weishui: [6, 46, 24, 20],
    jingshui: [6, 46, 24, 20], jingnu: [6, 46, 24, 20], shubu: [6, 46, 24, 20], shunu: [6, 46, 24, 20],
    shuqi: [4, 46, 24, 20], jinqi: [4, 46, 24, 20], jinshui: [6, 46, 24, 20],
    // 8 套高精通用武将模型头冠与脚底锚点
    model_yellow_priest: [4, 46, 24, 22], model_shu_general: [4, 46, 24, 22],
    model_wei_general: [4, 46, 24, 22],   model_wu_general: [4, 46, 24, 22],
    model_cavalry_general: [4, 46, 24, 22], model_strategist: [5, 46, 24, 22],
    model_archer_general: [4, 46, 24, 22], model_jin_general: [4, 46, 24, 22],
  };

  // A 款 18×21 像素图置于旧 24×24 画布，保留脚底、镜像和外部步态接口。
  var walkPalettes = Object.create(null);
  var walkRows = Object.create(null);
  function makeWalkRows(look, view, frame, trim) {
    var hat = look[0], beard = look[1], key = hat + beard + view + frame + trim;
    if (walkRows[key]) return walkRows[key];
    var side = view === 'side', back = view === 'up';
    var rows = Array.from({length:24}, function () { return Array(24).fill('.'); });
    var phase = [0,0,1,0,-1][frame], liftSide = [0,1,1,-1,-1][frame];
    function stamp(x,y,lines) {
      lines.forEach(function (line,i) {
        for (var j=0; j<line.length; j++) {
          if (line[j] !== '.') rows[y+i+1][x+j+3] = line[j];
        }
      });
    }
    for (var s=-1; s<=1; s+=2) {
      var lift = liftSide === s ? 1 : 0;
      var x = side ? 7 + phase*s*3 + (phase ? 0 : s) : 7 + s*(phase ? 3 : 2);
      stamp(x,17-lift,['kddk','kuuk','kvvk','kkkk']);
      if (side) stamp(x+3,19-lift,['uk','kk']);
    }
    if(side){
     stamp(2,11,['...kdddddkk','..kdLfffffdk','.kddffLwwffk','kddfffdbaabk','kdfLffddfffk','kddffdddfddk','kkkddddkdkk']);
     stamp(5-phase*2,13,['.kkk.','kLLfk','kffdk','kask','kkk']);
     stamp(3,5,['kbbbbbbbbbk','kbhhhbbsssskk','kbbbbsbbbsssk','kbbbokssskksk','kbbbosssswksok','.kbbboosssssk','..kkkkossssk','....kkkaakk']);
     if(beard!=='none')stamp(11,10,['bbbk','kbbk','kkk']);
     if(['long','white','point','full'].includes(beard))stamp(11,11,['bhbk','kbbk','kbk','kk']);
     if(beard==='long'||beard==='white') stamp(11,14,['kbk','kbk','kk']);
    }else{
     for(s=-1; s<=1; s+=2)stamp(s<0?2:12,12+phase*s*(back?-1:1),['.kk.','kLfk','kffk','kakk','ksok','.kk.']);
     stamp(5,11,back?['kddddddk','kfLffddk','kLfffdfk','kfLfffdk','kffLffdk','kdfLffdk','kkddddkk']:['kaawwaak','kfLwwffk','kfLffdfk','kbbAabbk','kffddffk','kLfddfdk','kddkkddk']);
     stamp(2,5,back?['.kbbbbbbbbbbk.','.khbhbhbhbhbk.','kobbbbbbbbbbok','kobbbbbbbbbbok','.kbbbhbbhbbbk.','..kbbbbbbbbk..','...kkddddkk...','....kkkkkk....']:['.kbbbbbbbbbbk.','.kbssssssssbk.','kosbbbssbbbsok','kossksssskssok','.koskssssksok.','..kssssssssk..','...koossook...','....kkkkkk....']);
     if(!back&&beard!=='none')stamp(6,10,['sbbbbs','bboobb','kkbbkk']);
     if(!back&&beard==='full')stamp(4,10,['bbhbbbbhbb','kbbboobbbk','kbhbbbbhbk','.kkbbbbkk.','...kkkk...']);
     if(!back&&['long','point','white'].includes(beard))stamp(6,12,['kbbbbk','khbbbk','kbbbk.','.kkk..']);
     if(!back&&(beard==='long'||beard==='white'))stamp(7,14,['kbbk','kbbk','kbk.','.k..']);
    }
    stamp(3,0,walkHats[hat]);
    if(hat==='helm'&&side)stamp(1,0,['.krrrrrrk','krrrkk','kk']);
    if(side&&(hat==='wrap'||hat==='band'))stamp(1,5,hat==='wrap'?['kkffk','kdfk','kk']:['krrrk','krkk','kk']);
    if(back)stamp(7,5,['kffk','kddk','kkk']);
    if(trim==='benevolent'&&!side&&!back){
      stamp(1,7,['ko','ks','ks','ko','kk']);stamp(15,7,['ok','sk','sk','ok','kk']);
      stamp(6,7,['bb..bb']);
    }
    if(trim==='tiger'){
      stamp(1,12,['.kaa','kLff','kffd']);if(!side)stamp(13,12,['aak.','ffLk','dffk']);
      if(!side&&!back)stamp(5,7,['bb....bb','.bk..kb.']);
    }
    if(trim==='silver'){stamp(3,4,['.LLLLLLLLLL.']);stamp(2,12,['.LL.','LffL']);if(!side)stamp(12,12,['.LL.','LffL'])}
    if(trim==='archer'){
      stamp(1,9,['w.w','a.a','afa','kdk','kdk','kdk']);
      if(!side&&!back)stamp(5,7,['ww....ww']);
    }
    if(trim==='plumeGold'){stamp(4,4,['aAaaaaaaAa']);stamp(2,12,['.aa.','aLLa']);if(!side)stamp(12,12,['.aa.','aLLa'])}
    if(trim==='ribbon'&&!back&&!side){stamp(6,13,['khbbbk','khbbbk','.kbbk.','.kbbk.','..kk..'])}
    if (trim.startsWith('plume')) stamp(side?0:1,1,['..krk.','.krrrk','krrkk.','kk.k..']);
    if (trim.startsWith('ribbon')) stamp(side?0:13,5,['.krk','krrk','krk','kk']);
    if (trim.startsWith('mantle')) {
      stamp(1,12,['.kaak','kLLfk','kffk','kkk']);
      if (!side) stamp(12,12,['kaak.','kfLLk','.kffk','..kkk']);
    }
    if (trim.endsWith('idle')) {
      // 守关姿势只移动肩线，脚底和冠顶不动。
      rows[14] = rows[13].slice();
      rows[13] = rows[12].slice();
    }
    walkRows[key] = rows.map(function (line) { return line.join(''); });
    return walkRows[key];
  }

  // ===== 24×24 原版 FC 吞食天地风格 Q版厚实战斗武将（大头身比例、清晰五官、霸气武器） =====
  // c 主色  C 高光  a 辅色  s 肤色  S 暗肤  w 钢白  W 亮白  d 深甲  k 描边  b 发须/靴  r 红缨
  var BATTLE = {
    blade0: [
      '....................kk..',
      '...................kWWk.',
      '........kkkkkk....kWWwk.',
      '......kkccCCcckk.kWwwk..',
      '.....kcCCaaaaCCckWwk....',
      '.....kCCCCCCCCCCkaak....',
      '.....kksssssssskkwk.....',
      '....kSSsbbSSbbsskwk.....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskwk.....',
      '....kSSsbbbbbbSSkwk.....',
      '....kkSbbbbbbbbkkwk.....',
      '...kwwkbbbbbbbbwwwak....',
      '..kwwwkcccCCcckwwwk.....',
      '..kddkcCCaaaaCCkddk.....',
      '..kddkcCCCaaCCCkddk.....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '......kddk..kddk........',
      '......kbbk..kbbk........',
      '.....kbbbk..kbbbk.......',
      '.....kkkkk..kkkkk.......',
      '........................',
      '........................',
    ],
    blade1: [
      '.....................kk.',
      '....................kWWk',
      '........kkkkkk.....kWWwk',
      '......kkccCCcckk..kWwwk.',
      '.....kcCCaaaaCCckkWwk...',
      '.....kCCCCCCCCCCkaak....',
      '.....kksssssssskkwk.....',
      '....kSSsbbSSbbsskwk.....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskwk.....',
      '....kSSsbbbbbbSSkwk.....',
      '....kkSbbbbbbbbkkwk.....',
      '...kwwkbbbbbbbbwwwak....',
      '..kwwwkcccCCcckwwwk.....',
      '..kddkcCCaaaaCCkddk.....',
      '..kddkcCCCaaCCCkddk.....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '.....kddk....kddk.......',
      '.....kbbk....kbbk.......',
      '....kbbbk....kbbbk......',
      '....kkkkk....kkkkk......',
      '........................',
      '........................',
    ],
    spear0: [
      '.......................k',
      '......................kW',
      '........kkkkkk.......kWk',
      '......kkkrarkkk.....kWk.',
      '.....kcCCCaaCCCk...kak..',
      '.....kCCCCCCCCCCk.kwk...',
      '.....kksssssssskkkwk....',
      '....kSSsbbSSbbsskwk.....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskk......',
      '....kSSssSSSSssSk.......',
      '.....kkkccCCcckkk.......',
      '...kkwwkccCCcckwwkk.....',
      '..kwwwkccCaaCcckwwwk....',
      '..kddkcCCaaaaCCckddk....',
      '..kddkcCCCaaCCCckddk....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '......kddk..kddk........',
      '......kbbk..kbbk........',
      '.....kbbbk..kbbbk.......',
      '.....kkkkk..kkkkk.......',
      '........................',
      '........................',
    ],
    spear1: [
      '........................',
      '.......................k',
      '........kkkkkk........kW',
      '......kkkrarkkk......kWk',
      '.....kcCCCaaCCCk....kWk.',
      '.....kCCCCCCCCCCk..kak..',
      '.....kksssssssskk.kwk...',
      '....kSSsbbSSbbsskkwk....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskk......',
      '....kSSssSSSSssSk.......',
      '.....kkkccCCcckkk.......',
      '...kkwwkccCCcckwwkk.....',
      '..kwwwkccCaaCcckwwwk....',
      '..kddkcCCaaaaCCckddk....',
      '..kddkcCCCaaCCCckddk....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '.....kddk....kddk.......',
      '.....kbbk....kbbk.......',
      '....kbbbk....kbbbk......',
      '....kkkkk....kkkkk......',
      '........................',
      '........................',
    ],
    halberd0: [
      '....kk........kk......kW',
      '...krrk.kkkk.krrk....kWk',
      '...krrkkCCaCCkrrk...kWWk',
      '....krkCCCaaCCCk...kWwk.',
      '.....kCCCCCCCCCCk.kaak..',
      '.....kksssssssskkkwk....',
      '....kSSsbbSSbbsskwk.....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskwk.....',
      '....kSSssSSSSssSkwk.....',
      '.....kkkccaaCCkkksk.....',
      '...kkwwkcCCCCcckwwk.....',
      '..kwwwkcCCaaCCckwwwk....',
      '..kddkcCCaaaaCCckddk....',
      '..kddkcCCCaaCCCckddk....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '......kddk..kddk........',
      '......kbbk..kbbk........',
      '.....kbbbk..kbbbk.......',
      '.....kkkkk..kkkkk.......',
      '........................',
      '........................',
      '........................',
    ],
    halberd1: [
      '...kk..........kk.....kW',
      '..krrk..kkkk..krrk...kWk',
      '..krrkkCCaaCCkrrk...kWWk',
      '...krkCCCaaCCCkk...kWwk.',
      '.....kCCCCCCCCCCk.kaak..',
      '.....kksssssssskkkwk....',
      '....kSSsbbSSbbsskwk.....',
      '....kSsswkeskewskwk.....',
      '....kssssssssssskwk.....',
      '....kSSssSSSSssSkwk.....',
      '.....kkkccaaCCkkksk.....',
      '...kkwwkcCCCCcckwwk.....',
      '..kwwwkcCCaaCCckwwwk....',
      '..kddkcCCaaaaCCckddk....',
      '..kddkcCCCaaCCCckddk....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '.....kddk....kddk.......',
      '.....kbbk....kbbk.......',
      '....kbbbk....kbbbk......',
      '....kkkkk....kkkkk......',
      '........................',
      '........................',
      '........................',
    ],
    strategist0: [
      '........................',
      '........kkkkkkk.........',
      '.......kWWWWWWWk........',
      '......kWWcccccWWk.......',
      '......kWcWWaWWcWk.......',
      '.....kkssssssssskk......',
      '....kSSsbbSSbbssSSk.....',
      '....kSsswkeskewssSk.kkk.',
      '....kssssssssssssSkkWWWk',
      '....kSSssbSSbssSSkkWWwWk',
      '.....kSSsbbbbSSSk.kWwWWk',
      '.....kkkccWWcckkk.kWWwWk',
      '....kWWkcCWWCckWWk.kkk..',
      '...kWWwkccaaCckwWWk.k...',
      '...kWWwkcCaaCckwWWk.....',
      '...kcckcCCaaCCckcck.....',
      '....kk.kddcccddkkk......',
      '.......kddcccddk........',
      '.......kddk.kddk........',
      '.......kbbk.kbbk........',
      '.......kkkk.kkkk........',
      '........................',
      '........................',
      '........................',
    ],
    strategist1: [
      '........................',
      '........kkkkkkk.........',
      '.......kWWWWWWWk........',
      '......kWWcccccWWk...kk..',
      '......kWcWWaWWcWk..kWWk.',
      '.....kkssssssssskkkWWwWk',
      '....kSSsbbSSbbssSkkWwWWk',
      '....kSsswkeskewssSkWWwwk',
      '....kssssssssssssSkkWWk.',
      '....kSSssbSSbssSSk..kk..',
      '.....kSSsbbbbSSSk...k...',
      '.....kkkccWWcckkk.......',
      '....kWWkcCWWCckWWk......',
      '...kWWwkccaaCckwWWk.....',
      '...kWWwkcCaaCckwWWk.....',
      '...kcckcCCaaCCckcck.....',
      '....kk.kddcccddkkk......',
      '.......kddcccddk........',
      '......kddk...kddk.......',
      '......kbbk...kbbk.......',
      '......kkkk...kkkk.......',
      '........................',
      '........................',
      '........................',
    ],
    lord0: [
      '.........kkkkkk.........',
      '.......kkaaaaaakk.......',
      '......kaaCCaaCCaak......',
      '.....kCCCCCCCCCCCCk.....',
      '.....kksssssssssskk.....',
      '....kSSsbbSSbbssSSk.....',
      '....kSsswkeskewssSk..kWW',
      '....kssssssssssssSk.kWwk',
      '....kSSssSSSSssSSk.kWwk.',
      '.....kkkccaaCCkkkkkWwk..',
      '...kkrrkcCCCCcckrkaak...',
      '..krrrkcCCaaCCckrrk.....',
      '..krrkcCCaaaaCCckrk.....',
      '..krrkcCCCaaCCCckrk.....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '......kddk..kddk........',
      '......kbbk..kbbk........',
      '.....kbbbk..kbbbk.......',
      '.....kkkkk..kkkkk.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    lord1: [
      '.........kkkkkk.........',
      '.......kkaaaaaakk.......',
      '......kaaCCaaCCaak......',
      '.....kCCCCCCCCCCCCk...kk',
      '.....kksssssssssskk..kWW',
      '....kSSsbbSSbbssSSk.kWwk',
      '....kSsswkeskewssSkkWwk.',
      '....kssssssssssssSkaak..',
      '....kSSssSSSSssSSkkkk...',
      '.....kkkccaaCCkkkkk.....',
      '...kkrrkcCCCCcckrrk.....',
      '..krrrkcCCaaCCckrrk.....',
      '..krrkcCCaaaaCCckrk.....',
      '..krrkcCCCaaCCCckrk.....',
      '...kk.kddccccddkkk......',
      '......kddccccddk........',
      '.....kddk....kddk.......',
      '.....kbbk....kbbk.......',
      '....kbbbk....kbbbk......',
      '....kkkkk....kkkkk......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    soldier0: [
      '........................',
      '.........kkkkkk.........',
      '.......kkcccccckk....kWW',
      '......kcCCCaaCCCck..kWwk',
      '......kcccccccccck.kWwk.',
      '......kksssssssskkkwk...',
      '.....kSSsbbSSbbsskwk....',
      '.....kSsswkeskewskk.....',
      '.....ksssssssssssk......',
      '......kkkccCCcckk.......',
      '....kkwwkcCCCCccwwk.....',
      '...kwwwkcCCaaCCkwwdk....',
      '...kddkcCCaaaaCCkddk....',
      '....kk.kddccccddkkk.....',
      '.......kddccccddk.......',
      '.......kddk..kddk.......',
      '.......kbbk..kbbk.......',
      '......kbbbk..kbbbk......',
      '......kkkkk..kkkkk......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    soldier1: [
      '........................',
      '.........kkkkkk.........',
      '.......kkcccccckk.....kW',
      '......kcCCCaaCCCck...kWw',
      '......kcccccccccck..kWwk',
      '......kksssssssskk.kwk..',
      '.....kSSsbbSSbbsskkwk...',
      '.....kSsswkeskewskk.....',
      '.....ksssssssssssk......',
      '......kkkccCCcckk.......',
      '....kkwwkcCCCCccwwk.....',
      '...kwwwkcCCaaCCkwwdk....',
      '...kddkcCCaaaaCCkddk....',
      '....kk.kddccccddkkk.....',
      '.......kddccccddk.......',
      '......kddk....kddk......',
      '......kbbk....kbbk......',
      '.....kbbbk....kbbbk.....',
      '.....kkkkk....kkkkk.....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  };

  // ===== 11套专属高辨识度 24×24 战斗精灵（6主角团 + 5大BOSS） =====
  // 每套含 0/1（2帧待机呼吸/披风起伏）与 2（前冲挥击/施法姿态）
  // 严格只使用有效色板字符: . k c C d a f F s S w W e b B r
  var BESPOKE_BATTLE = {
    // 1. 刘备（双股剑 + 仁德金冠 + 翠绿蜀袍）
    liubei: {
      0: [
        '........kkkkkkkk........',
        '.......kFFaaaaFFk.......',
        '......kaCCaFFaCCak......',
        '.....kCCCCCCCCCCCCk.....',
        '.....kksssssssssskk.....',
        '....kSSsbbSSbbssSSk.....',
        '....kSsswkeskewssSk..kW.',
        '....kssssssssssssSk.kWWk',
        '..kWkSSssSSSSssSSk.kWwk.',
        '.kWWk.kkcaaaacckkkkWwk..',
        '.kWwkffkccaaCCckfkaak...',
        '..kaakffkcCCaaCCkffk....',
        '..kkffkffcCCCCcCckffk...',
        '..kffkddkCCaaCCkddkfk...',
        '...kkk.kddccccddk.kk....',
        '.......kddccccddk.......',
        '......kddccaaCCddk......',
        '......kddk....kddk......',
        '......kbbk....kbbk......',
        '.....kbbbk....kbbbk.....',
        '.....kkkkk....kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '........kkkkkkkk........',
        '.......kFFaaaaFFk.......',
        '......kaCCaFFaCCak......',
        '.....kCCCCCCCCCCCCk...kW',
        '.....kksssssssssskk..kWW',
        '....kSSsbbSSbbssSSk.kWwk',
        '....kSsswkeskewssSkkWwk.',
        '..kWkssssssssssssSkaak..',
        '.kWWkSSssSSSSssSSkkkk...',
        '.kWwk.kkcaaaacckffk.....',
        '..kaakffkccaaCCkffk.....',
        '..kkffkffcCCaaCCkfk.....',
        '..kffkddkcCCCCcCckk.....',
        '...kkk.kddccccddkk......',
        '.......kddccccddk.......',
        '......kddccaaCCddk......',
        '.....kddk......kddk.....',
        '.....kbbk......kbbk.....',
        '....kbbbk......kbbbk....',
        '....kkkkk......kkkkk....',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '.........kkkkkkkk.......',
        '........kFFaaaaFFk..kk..',
        '.......kaCCaFFaCCakkWWk.',
        '......kCCCCCCCCCCCkWWwk.',
        '......kkssssssssskWwwk..',
        '.....kSSsbbSSbbsskawk...',
        '.....kSsswkeskewskak.kk.',
        '.kW..kssssssssssskkkkWWk',
        'kWWk.kSSssSSSSssSkkWWwwk',
        'kWwk..kkcaaaacckkWwwkk..',
        '.kaakffkccaaCCkkaakk....',
        '.kkffkffcCCaaCCkffk.....',
        '.kffkddkcCCCCcCckk......',
        '..kkk.kddccccddk........',
        '......kddccccddk........',
        '.....kddccaaCCddk.......',
        '....kddk......kddk......',
        '....kbbk......kbbk......',
        '...kbbbk......kbbbk.....',
        '...kkkkk......kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 2. 关羽（青龙偃月刀 + 美髯 + 绿袍红脸）
    guanyu: {
      0: [
        '....................kkk.',
        '.......kkkkkkk.....kWWwk',
        '......kcCCCCCck...kWWwwk',
        '.....kcCCaaaCCck..kWwwk.',
        '.....kCCCCCCCCCCk.krak..',
        '.....kksssssssskk.kdk...',
        '....kSSsbbSSbbsskkdak...',
        '....kSsswkeskewskkdk....',
        '....kssssssssssskkdk....',
        '....kSSsbbbbbbSSkkdk....',
        '...kffkbbbbbbbbkdkdk....',
        '..kffkfkBBBBBBBkddk.....',
        '..kffkfccbaabbcckdk.....',
        '..kffkfcCCbbCCcfkdk.....',
        '..kfkddkcCbbCCkddkk.....',
        '...kk.kddcbbCddk.k......',
        '......kddcbBcddk........',
        '......kddkbbkddk........',
        '......kbbk..kbbk........',
        '.....kbbbk..kbbbk.......',
        '.....kkkkk..kkkkk.......',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '.....................kkk',
        '.......kkkkkkk......kWWw',
        '......kcCCCCCck....kWWww',
        '.....kcCCaaaCCck...kWwwk',
        '.....kCCCCCCCCCCk..krak.',
        '.....kksssssssskk..kdk..',
        '....kSSsbbSSbbsskkkdak..',
        '....kSsswkeskewskkkdk...',
        '....kssssssssssskkdk....',
        '....kSSsbbbbbbSSkkdk....',
        '..kfffkbbbbbbbbkkdk.....',
        '.kffkfkkBBBBBBBkddk.....',
        '.kffkffccbaabbcckdk.....',
        '.kffkffcCCbbCCcfkdk.....',
        '..kfkddkcCbbCCkddkk.....',
        '...kk.kddcbbCddk.k......',
        '......kddcbBcddk........',
        '.....kddk.bb.kddk.......',
        '.....kbbk....kbbk.......',
        '....kbbbk....kbbbk......',
        '....kkkkk....kkkkk......',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '........kkkkkkk.........',
        '.......kcCCCCCck........',
        '......kcCCaaaCCck.......',
        '......kCCCCCCCCCCk..kkkk',
        '......kksssssssskkkWWWWW',
        '.....kSSsbbSSbbsskrWWWww',
        '.....kSsswkeskewskkaWWwk',
        '.....kssssssssssskkdakk.',
        '.....kSSsbbbbbbSSkddk...',
        '..kfffkbbbbbbbbkddk.....',
        '.kffkfkkBBBBBBBddk......',
        '.kffkffccbaabbcck.......',
        '.kffkffcCCbbCCcfk.......',
        '..kfkddkcCbbCCkddk......',
        '...kk.kddcbbCddk........',
        '......kddcbBcddk........',
        '.....kddk.bb.kddk.......',
        '....kbbk......kbbk......',
        '...kbbbk......kbbbk.....',
        '...kkkkk......kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 3. 张飞（丈八蛇矛 + 豹头环眼怒吼 + 魁梧黑须）
    zhangfei: {
      0: [
        '.......................k',
        '.......k.kkkk.k.......kW',
        '......kbbBBBBbbk.....kWk',
        '.....kbbbCCCCbbbk...kWk.',
        '.....kbbssssssbbk..kWk..',
        '....kbbssbbSSbbbk..kWk..',
        '...kbbsswkeskewsk.krak..',
        '...kbbsSSsWkkWsSk.kdk...',
        '..kbbbsbbbWkkWbbk.kdk...',
        '..kbbbbbbbbbbbbbk.kdk...',
        '..kddkbbbbBBBBbkk.kdk...',
        '.kddkccCcaaaaCCck.kdk...',
        '.kddkcCCCaaaaCCCkddk....',
        '.kddkcCCdccccdCCkddk....',
        '..kkkddkcCCCCckddkkk....',
        '....kddkddccddkddk......',
        '....kddkcCaaCckddk......',
        '....kddk.kkkk.kddk......',
        '....kbbk......kbbk......',
        '...kbbbk......kbbbk.....',
        '...kkkkk......kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '.......k.kkkk.k........k',
        '......kbbBBBBbbk......kW',
        '.....kbbbCCCCbbbk....kWk',
        '.....kbbssssssbbk...kWk.',
        '....kbbssbbSSbbbk..kWk..',
        '...kbbsswkeskewsk..kWk..',
        '...kbbsSSsWkkWsSk.krak..',
        '..kbbbsbbbWkkWbbk.kdk...',
        '..kbbbbbbbbbbbbbk.kdk...',
        '..kddkbbbbBBBBbkk.kdk...',
        '.kddkccCcaaaaCCckddk....',
        '.kddkcCCCaaaaCCCkddk....',
        '.kddkcCCdccccdCCkddk....',
        '..kkkddkcCCCCckddkkk....',
        '....kddkddccddkddk......',
        '...kddkcCaaCckkddk......',
        '...kddk.kkkk..kddk......',
        '...kbbk.......kbbk......',
        '..kbbbk.......kbbbk.....',
        '..kkkkk.......kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '........k.kkkk.k........',
        '.......kbbBBBBbbk.......',
        '......kbbbCCCCbbbk......',
        '......kbbssssssbbk...kk.',
        '.....kbbssbbSSbbbk..kWWk',
        '....kbbsswkeskewsk.kWWk.',
        '....kbbsSSsWkkWsSkkrWWk.',
        '...kbbbsbbbWkkWbbkkWwk..',
        '...kbbbbbbbbbbbbkkdakk..',
        '...kddkbbbbBBBBbkkdk....',
        '..kddkccCcaaaaCCkddk....',
        '..kddkcCCCaaaaCCCddk....',
        '..kddkcCCdccccdCCkdk....',
        '...kkkddkcCCCCckddk.....',
        '.....kddkddccddkddk.....',
        '....kddkcCaaCckkddk.....',
        '...kddk..kkkk..kddk.....',
        '...kbbk........kbbk.....',
        '..kbbbk........kbbbk....',
        '..kkkkk........kkkkk....',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 4. 赵云（银甲白缨枪 + 飘扬长白翎）
    zhaoyun: {
      0: [
        '..kkkkk.kkkkkk........kW',
        '.kWWWWwkCCWWCCk......kWW',
        'kWWwwwkCwWaaWwCk....kWWk',
        'kWWk..kCCCCCCCCk...kWWk.',
        'kWk...kksssssskk..kWak..',
        '.k...kSSsbbSSsskkkwk....',
        '.....kSsswkeskwskwwk....',
        '.....ksssssssssskwwk....',
        '.....kSSssSSSSsskwwk....',
        '...kffkkccWWcckkkfk.....',
        '..kffkWWkcWWCCkWWfk.....',
        '..kfkWWwkcCCaCkwWfk.....',
        '..kfkddwkcCCaCkwddk.....',
        '...kk.kkddccCCddkk......',
        '......kddccWWccddk......',
        '......kddkcccckddk......',
        '......kddk....kddk......',
        '......kwwk....kwwk......',
        '.....kWWWk....kWWWk.....',
        '.....kkkkk....kkkkk.....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '.kkkkk..kkkkkk.........k',
        'kWWWWwk.kCCWWCCk......kW',
        'kWWwwkk.kCwWaaWwCk...kWW',
        'kWWk....kCCCCCCCCk..kWWk',
        'kWwk....kksssssskk.kWWk.',
        'kk...kSSsbbSSsskk.kWak..',
        '.....kSsswkeskwskkwk....',
        '.....ksssssssssskwwk....',
        '.....kSSssSSSSsskwwk....',
        '..kfffkkccWWcckkkfk.....',
        '.kffkWWWkcWWCCkWWfk.....',
        '.kffkWWwkcCCaCkwWfk.....',
        '..kfkddwkcCCaCkwddk.....',
        '...kk.kkddccCCddkk......',
        '......kddccWWccddk......',
        '.....kddk.cccc.kddk.....',
        '.....kddk......kddk.....',
        '.....kwwk......kwwk.....',
        '....kWWWk......kWWWk....',
        '....kkkkk......kkkkk....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '.kkkkkk.kkkkkk..........',
        'kWWWWWwkCCWWCCk.........',
        'kWWwwkkCwWaaWwCk........',
        '.kWk..kCCCCCCCCk........',
        '......kksssssskk.....kkk',
        '.....kSSsbbSSsskk.kkkWWW',
        '.....kSsswkeskwskkWWWwww',
        '.....ksssssssssskkkaWWwk',
        '..kfffSSssSSSSsskkkdk...',
        '.kffkWWkccWWcckkffk.....',
        '.kffkWWkcCCaCCkffk......',
        '..kfkddkcCCaCCkdk.......',
        '...kk.kddccWWddk........',
        '......kddccWWccdk.......',
        '.....kddk.cccc.ddk......',
        '....kddk.......kddk.....',
        '....kwwk.......kwwk.....',
        '...kWWWk.......kWWWk....',
        '...kkkkk.......kkkkk....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 5. 诸葛亮（羽扇纶巾 + 八卦鹤氅）
    zhugeliang: {
      0: [
        '........................',
        '.......kkkkkkkk.........',
        '......kbCCCCCCbk........',
        '......kbcCCCCcbk........',
        '.....kbbWaaaaWbbk.......',
        '.....kkssssssssskk......',
        '....kSSsbbSSbbssSSk.....',
        '....kSsswkeskewssSk.kkk.',
        '....kssssssssssssSkkWWWk',
        '....kSSssbSSbssSSkkWWwWk',
        '.....kSSsbbbbSSSk.kWwWWk',
        '....kWWkffaaFFkWWkkWWwWk',
        '...kWWwkfcCCCCcfkWWk.kk.',
        '..kWWwwkfcCaaCcfkwWWk...',
        '..kWWwkkfcCffCcfkwwWk...',
        '...kcckffcCCCCcffkcck...',
        '...kkk.kffcWWcffk.kk....',
        '.......kffcWWcffk.......',
        '.......kddk..kddk.......',
        '.......kbbk..kbbk.......',
        '.......kkkk..kkkk.......',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '.......kkkkkkkk.........',
        '......kbCCCCCCbk........',
        '......kbcCCCCcbk....kk..',
        '.....kbbWaaaaWbbk..kWWk.',
        '.....kkssssssssskkkWWwWk',
        '....kSSsbbSSbbssSkkWwWWk',
        '....kSsswkeskewssSkWWwwk',
        '....kssssssssssssSkkWWk.',
        '....kSSssbSSbssSSk..kk..',
        '.....kSSsbbbbSSSk...k...',
        '....kWWkffaaFFkWWk......',
        '...kWWwkfcCCCCcfkWWk....',
        '..kWWwwkfcCaaCcfkwWWk...',
        '..kWWwkkfcCffCcfkwwWk...',
        '...kcckffcCCCCcffkcck...',
        '...kkk.kffcWWcffk.kk....',
        '......kffcCWWCcffk......',
        '......kddk....kddk......',
        '......kbbk....kbbk......',
        '......kkkk....kkkk......',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '........kkkkkkkk........',
        '.......kbCCCCCCbk..kkkk.',
        '.......kbcCCCCcbk.kWWWWk',
        '......kbbWaaaaWbbkkWWwWk',
        '......kkssssssssskWWwWWk',
        '.....kSSsbbSSbbsskWWwwWk',
        '.....kSsswkeskewskkWWWWk',
        '.....ksssssssssssk.kWWk.',
        '.....kSSssbSSbssSk..kk..',
        '......kSSsbbbbSSk..kak..',
        '....kWWkffaaFFkWWk.kk...',
        '...kWWwkfcCCCCcfkWWk....',
        '..kWWwwkfcCaaCcfkwWWk...',
        '..kWWwkkfcCffCcfkwwWk...',
        '...kcckffcCCCCcffkcck...',
        '...kkk.kffcWWcffk.kk....',
        '......kffcCWWCcffk......',
        '.....kddk......kddk.....',
        '.....kbbk......kbbk.....',
        '.....kkkk......kkkk.....',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 6. 姜维（银玉枪 + 麒麟冠 + 英挺披风）
    jiangwei: {
      0: [
        '........k.kkkk.k......kW',
        '....kk.kaaWWWWaak....kWW',
        '...kFFkFFaCCCcaFFk..kWWk',
        '..kFFk.kCCCCCCCCCk.kWFk.',
        '..kFk..kkssssssssk.kaak.',
        '...k..kSSsbbSSbbsskwk...',
        '......kSsswkeskewskwk...',
        '......kssssssssssskwk...',
        '......kSSssSSSSssSkk....',
        '...kffkkccaaCCcckkffk...',
        '..kffkWWkCCFFCCkWWkfk...',
        '..kffkWWkcCCaaCCkWWkk...',
        '..kfkddwkcCCFFCCkwddk...',
        '...kk.kkddccCCddkk.k....',
        '......kddccWWccddk......',
        '......kddkccFFkddk......',
        '......kddk....kddk......',
        '......kbbk....kbbk......',
        '.....kbbbk....kbbbk.....',
        '.....kkkkk....kkkkk.....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '........k.kkkk.k.......k',
        '...kk..kaaWWWWaak.....kW',
        '..kFFkkFFaCCCcaFFk...kWW',
        '.kFFk..kCCCCCCCCCk..kWWk',
        '.kFk...kkssssssssk.kWFk.',
        '..k...kSSsbbSSbbsskaak..',
        '......kSsswkeskewskwk...',
        '......kssssssssssskwk...',
        '..kfffkSSssSSSSssSkk....',
        '.kffkWWkccaaCCcckkffk...',
        '.kffkWWkCCFFCCkWWkfk....',
        '..kfkddkcCCaaCCkWWkk....',
        '...kk.kkddccFFddkwdk....',
        '......kddccWWccddk......',
        '.....kddk.ccFF.kddk.....',
        '.....kddk......kddk.....',
        '.....kbbk......kbbk.....',
        '....kbbbk......kbbbk....',
        '....kkkkk......kkkkk....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '.........k.kkkk.k.......',
        '....kk..kaaWWWWaak......',
        '...kFFkkFFaCCCcaFFk.....',
        '..kFFk..kCCCCCCCCCk.....',
        '..kFk...kkssssssssk..kkk',
        '...k...kSSsbbSSbbsskWWWW',
        '.......kSsswkeskewskFFWW',
        '.......kssssssssssskaaWk',
        '..kfffkSSssSSSSssSkkdk..',
        '.kffkWWkccaaCCcckkffk...',
        '.kffkWWkCCFFCCkWWkfk....',
        '..kfkddkcCCaaCCkWWkk....',
        '...kk.kkddccFFddk.......',
        '......kddccWWccdk.......',
        '.....kddk.ccFF.ddk......',
        '....kddk.......kddk.....',
        '....kbbk.......kbbk.....',
        '...kbbbk.......kbbbk....',
        '...kkkkk.......kkkkk....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 7. 张角（黄巾角冠道袍 + 太平天雷杖）
    zhangjiao: {
      0: [
        '....................kWWk',
        '....kk..kkkkkk..kk.kWFFW',
        '...kaakcaCCCCackaa.kWFFW',
        '...kaakaCCCCCCakaak.kWWk',
        '....kkacCCCCCCcakk..kak.',
        '.....kksssssssskk...kdk.',
        '....kSSsBBSSBBsskk..kdk.',
        '....kSsswkeskewskk..kdk.',
        '....kssssssssssskk..kdk.',
        '....kSSsbbbbbbSSkk..kdk.',
        '....kddkBBBBBBbkk...kdk.',
        '...kccckccaaCCcck...kdk.',
        '..kCCCckcCCrrCCck...kdk.',
        '..kccackcCCaaCCck...kdk.',
        '..kddk.kddccccddk...kdk.',
        '...kk..kddccccddk...kdk.',
        '.......kddcaaCddk...kdk.',
        '.......kddk..kddk...kdk.',
        '.......kbbk..kbbk...kdk.',
        '.......kkkk..kkkk...kkk.',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '.....................kWk',
        '....kk..kkkkkk..kk..kWFW',
        '...kaakcaCCCCackaa.kWWFW',
        '...kaakaCCCCCCakaak.kWWk',
        '....kkacCCCCCCcakk..kak.',
        '.....kksssssssskk...kdk.',
        '....kSSsBBSSBBsskk..kdk.',
        '....kSsswkeskewskk..kdk.',
        '....kssssssssssskk..kdk.',
        '....kSSsbbbbbbSSkk..kdk.',
        '....kddkBBBBBBbkk...kdk.',
        '..kCCCCkccaaCCcck...kdk.',
        '..kCCCckcCCrrCCck...kdk.',
        '..kccackcCCaaCCck...kdk.',
        '..kddk.kddccccddk...kdk.',
        '...kk..kddccccddk...kdk.',
        '......kddcaaCddkk...kdk.',
        '......kddk...kddk...kdk.',
        '......kbbk...kbbk...kdk.',
        '......kkkk...kkkk...kkk.',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '.....................kWk',
        '.....kk..kkkkkk..kk.kWWW',
        '....kaakcaCCCCackaa.kWFW',
        '....kaakaCCCCCCakaakWWFW',
        '.....kkacCCCCCCcakk.kWWk',
        '......kksssssssskk.kWakk',
        '.....kSSsBBSSBBsskkWdk..',
        '.....kSsswkeskewsk.kdk..',
        '.....ksssssssssssk.kdk..',
        '.....kSSsbbbbbbSSkkdk...',
        '.....kddkBBBBBBbkkddk...',
        '..kCCCCkccaaCCcckddk....',
        '..kCCCckcCCrrCCckdk.....',
        '..kccackcCCaaCCckdk.....',
        '...kkk.kddccccddk.......',
        '.......kddccccddk.......',
        '......kddcaaCddkk.......',
        '.....kddk....kddk.......',
        '.....kbbk....kbbk.......',
        '.....kkkk....kkkk.......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 8. 吕布（紫金双翎雉尾冠 + 方天画戟 + 绯红魔披）
    lvbu: {
      0: [
        '..kkrk..........krkk..kW',
        '.krrWWk.kkkkkk.kWWrrk.kW',
        '.krrak.kaCCCCak.karrkWWk',
        '..krrkkaCCaaCCakkrrkWWwk',
        '...kkkCCCaCCaCCCkkkWWwk.',
        '.....kksssssssskk.kwak..',
        '....kSSsbbSSbbsskkwdk...',
        '....kSsswresrewskkwdk...',
        '....kssssssssssskkwdk...',
        '..krrSSssSSSSssSkkwdk...',
        '.krrrkddkcaacddkrrwdk...',
        '.krrrffkdCCCCddkrrkdk...',
        'krrffkfkdCCaaCCkrrkdk...',
        'krrkddfkdCCCCCCkrrkdk...',
        '.kk.kddkkddccddkrrkdk...',
        '.....kddkddccddk.k.k....',
        '.....kddkddccddk........',
        '.....kddk..kddk.........',
        '.....kbbk..kbbk.........',
        '....kbbbk..kbbbk........',
        '....kkkkk..kkkkk........',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '.kkrk............krkk..k',
        'krrWWk..kkkkkk..kWWrrkkW',
        'krrak..kaCCCCak..karrkWW',
        '.krrkkaCCaaCCakkrrkkWWwk',
        '..kkkCCCaCCaCCCkkk.WWwk.',
        '.....kksssssssskk..kwak.',
        '....kSSsbbSSbbsskkkwdk..',
        '....kSsswresrewskkwdk...',
        '.krrkssssssssssskkwdk...',
        'krrrrSSssSSSSssSkkwdk...',
        'krrffkddkcaacddkrrwdk...',
        'krrkfffkdCCCCddkrrkdk...',
        'krrkddfkdCCaaCCkrrkdk...',
        '.kk.kddkdCCCCCCkrrkdk...',
        '.....kddkddccddkrrkdk...',
        '.....kddkddccddk.k.k....',
        '....kddkddccddkk........',
        '....kddk...kddk.........',
        '....kbbk...kbbk.........',
        '...kbbbk...kbbbk........',
        '...kkkkk...kkkkk........',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '.kkrk............krkk...',
        'krrWWk..kkkkkk..kWWrrk..',
        'krrak..kaCCCCak..karrk..',
        '.krrkkaCCaaCCakkrrkk..kk',
        '..kkkCCCaCCaCCCkkk...kWW',
        '.....kksssssssskk...kWWW',
        '....kSSsbbSSbbsskk.kWWwk',
        '....kSsswresrewskkkWWwak',
        'krrrkssssssssssskkWWdk..',
        'krrrrSSssSSSSssSkWWdk...',
        'krrffkddkcaacddkrwdk....',
        'krrkfffkdCCCCddkrrk.....',
        'krrkddfkdCCaaCCkrrk.....',
        '.kk.kddkdCCCCCCkdk......',
        '.....kddkddccddk........',
        '.....kddkddccddk........',
        '....kddkddccddk.........',
        '...kddk....kddk.........',
        '...kbbk....kbbk.........',
        '..kbbbk....kbbbk........',
        '..kkkkk....kkkkk........',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 9. 周瑜（赤金水师披风 + 都督指挥剑/金扇）
    zhouyu: {
      0: [
        '........................',
        '........kkkkkkk.........',
        '.......kaCCCCCak........',
        '......kaCCaaaCCak.......',
        '.....kCCCCFFCCCCk.......',
        '.....kksssssssskk...kW..',
        '....kSSsbbSSbbsskk.kWWk.',
        '....kSsswkeskewskk.kWwk.',
        '....kssssssssssskk.kWk..',
        '..krrSSssSSSSssSkkkakk..',
        '.krrfkkccaaaaCCkkfkaak..',
        '.krrffkCCFFCCkffkffk....',
        '.krrffkcCCaaCCkfkaak....',
        '..kfkddkCCFFCCkddkk.....',
        '...kk.kddccccddk.k......',
        '......kddccaaCdk........',
        '......kddk..kddk........',
        '......kbbk..kbbk........',
        '.....kbbbk..kbbbk.......',
        '.....kkkkk..kkkkk.......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '........kkkkkkk.........',
        '.......kaCCCCCak........',
        '......kaCCaaaCCak....kW.',
        '.....kCCCCFFCCCCk...kWWk',
        '.....kksssssssskk..kWwk.',
        '....kSSsbbSSbbsskk.kWk..',
        '....kSsswkeskewskk.kak..',
        '.krrkssssssssssskkkak...',
        'krrrSSssSSSSssSkkfaak...',
        'krrffkkccaaaaCCkkffk....',
        'krrffkCCFFCCkffkffk.....',
        '.krrfkcCCaaCCkfkaak.....',
        '..kfkddkCCFFCCkddkk.....',
        '...kk.kddccccddk.k......',
        '......kddccaaCdk........',
        '.....kddk...kddk........',
        '.....kbbk...kbbk........',
        '....kbbbk...kbbbk.......',
        '....kkkkk...kkkkk.......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '.........kkkkkkk........',
        '........kaCCCCCak.......',
        '.......kaCCaaaCCak......',
        '......kCCCCFFCCCCk...kk.',
        '......kksssssssskk..kWWk',
        '.....kSSsbbSSbbssk.kWWwk',
        '.....kSsswkeskewskkWWwk.',
        '.krrrkssssssssssskWwak..',
        'krrrSSssSSSSssSkkkakk...',
        'krrffkkccaaaaCCkkffk....',
        'krrffkCCFFCCkffkffk.....',
        '.krrfkcCCaaCCkfkaak.....',
        '..kfkddkCCFFCCkddk......',
        '...kk.kddccccddk........',
        '......kddccaaCdk........',
        '.....kddk...kddk........',
        '....kbbk.....kbbk.......',
        '...kbbbk.....kbbbk......',
        '...kkkkk.....kkkkk......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 10. 司马懿（玄紫暗影斗篷 + 鹰视狼顾 + 乌骨羽扇）
    simayi: {
      0: [
        '........................',
        '.......kkkkkkkkk........',
        '......kddCCCCCddk.......',
        '.....kdddaCCCadddk......',
        '.....kddddCCCddddk......',
        '.....kkssssssssskk......',
        '....kSSsBBSSBBssSSk.....',
        '....kSsswresrewssSk.kkk.',
        '....kssssssssssssSkkwwwk',
        '....kSSssbSSbssSSkkwwWwk',
        '..kddkSSsbbbbSSSk.kwaWwk',
        '.kdddfkkCCaaCCkkd.kwwwk.',
        '.kdddffkCCddCCkddk.kkk..',
        '.kddfddkCCaaCCkddk..k...',
        '.kddkddkcCCCCckddk......',
        '..kk.kddkddddkddk.......',
        '.....kddkddddkddk.......',
        '.....kddk.kk.kddk.......',
        '.....kbbk....kbbk.......',
        '.....kkkk....kkkk.......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '.......kkkkkkkkk........',
        '......kddCCCCCddk...kk..',
        '.....kdddaCCCadddk.kwwwk',
        '.....kddddCCCddddkkwwWwk',
        '.....kkssssssssskkkwaWwk',
        '....kSSsBBSSBBssSkkwwwkk',
        '....kSsswresrewssSkkkk..',
        '....kssssssssssssSk.k...',
        '.kddkSSssbSSbssSSk......',
        'kdddfkSSsbbbbSSSk.......',
        'kdddffkkCCaaCCkkd.......',
        'kdddffkCCddCCkddk.......',
        '.kddfdkCCaaCCkddk.......',
        '..kdkddkcCCCCckddk......',
        '...k.kddkddddkddk.......',
        '.....kddkddddkddk.......',
        '....kddk..kk..kddk......',
        '....kbbk......kbbk......',
        '....kkkk......kkkk......',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '........kkkkkkkkk.......',
        '.......kddCCCCCddk.kkkk.',
        '......kdddaCCCadddkWWWWk',
        '......kddddCCCddddkwwWwk',
        '......kkssssssssskwaWWwk',
        '.....kSSsBBSSBBsskkwWWwk',
        '.....kSsswresrewskkwwwwk',
        '.kdddksssssssssssk.kkkk.',
        'kdddfkSSssbSSbssSk..k...',
        'kdddffkSSsbbbbSSk..kak..',
        'kdddffkkCCaaCCkkd..kk...',
        '.kddfdkCCddCCkddk.......',
        '..kdkdkCCaaCCkddk.......',
        '...k.kddkccccddk........',
        '.....kddkddddkddk.......',
        '....kddk.dddd.kddk......',
        '...kddk...kk...kddk.....',
        '...kbbk........kbbk.....',
        '...kkkk........kkkk.....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 11. 司马炎（十二冕旒龙金帝袍 + 暗玉传国玉玺光环）
    simayan: {
      0: [
        '......kkkkkkkkkkkk......',
        '.....kaWaaCCCCaaWak.....',
        '.....kakCCaaaaCCkak..kk.',
        '.....k.kCCCCCCCCk.k.kFFk',
        '.....kksssssssssskk.kWfk',
        '....kSSsbbSSbbssSSk.kFFk',
        '....kSsswresrewssSk..kk.',
        '....kssssssssssssSk.....',
        '....kSSssSSSSssSSk..kkk.',
        '..krrkkCCaarrCCkkrrkFFak',
        '.krrkCCkCCaaaaCCkCCkfFFk',
        '.krrkCCkcCCaaCCckCCkaak.',
        '.krrkddkcCCrrCCckddk.k..',
        '..kk.kkddccaaCCddkk.....',
        '......kddccCCccddk......',
        '......kddccaaCCddk......',
        '......kddk....kddk......',
        '......kbbk....kbbk......',
        '.....kbbbk....kbbbk.....',
        '.....kkkkk....kkkkk.....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '......kkkkkkkkkkkk...kk.',
        '.....kaWaaCCCCaaWak.kFFk',
        '.....kakCCaaaaCCkak.kWfk',
        '.....k.kCCCCCCCCk.k.kFFk',
        '.....kksssssssssskk..kk.',
        '....kSSsbbSSbbssSSk.....',
        '....kSsswresrewssSk.....',
        '....kssssssssssssSk.....',
        '.krrkSSssSSSSssSSk..kkk.',
        'krrkkkCCaarrCCkkrrkkFFak',
        'krrkCCkCCaaaaCCkCCkfFFk.',
        'krrkCCkcCCaaCCckCCkaak..',
        '.krrkddkcCCrrCCckddkk...',
        '..kk.kkddccaaCCddkk.....',
        '......kddccCCccddk......',
        '.....kddkccaaCCkddk.....',
        '.....kddk......kddk.....',
        '.....kbbk......kbbk.....',
        '....kbbbk......kbbbk....',
        '....kkkkk......kkkkk....',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '.......kkkkkkkkkkkk.....',
        '......kaWaaCCCCaaWak.kk.',
        '......kakCCaaaaCCkakFFWk',
        '......k.kCCCCCCCCk.kFWFk',
        '......kksssssssssskkWFFk',
        '.....kSSsbbSSbbssSSkFFk.',
        '.....kSsswresrewssSkkk..',
        '.....kssssssssssssSkkkk.',
        '.krrrkSSssSSSSssSSkFFWWk',
        'krrkkkCCaarrCCkkrrkfaFFk',
        'krrkCCkCCaaaaCCkCCkaakk.',
        'krrkCCkcCCaaCCckCCk.k...',
        '.krrkddkcCCrrCCckddk....',
        '..kk.kkddccaaCCddkk.....',
        '......kddccCCccddk......',
        '.....kddkccaaCCkddk.....',
        '....kddk........kddk....',
        '....kbbk........kbbk....',
        '...kbbbk........kbbbk...',
        '...kkkkk........kkkkk...',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    // 12. 曹操（倚天剑 + 魏王金漆冠 + 玄蓝战甲绯红披风）
    caocao: {
      0: [
        '........................',
        '........kkkkkkkk........',
        '.......kaaBBBBaak.......',
        '......kBaaCCCCaaBk......',
        '......kbbbbbbbbbbk......',
        '.....kSSssssssssSSk.....',
        '.....kSsbbSSbbssSSk..kk.',
        '.....ksswkeskewsssk.kWWk',
        '.....kssSssssssSssk.kWwk',
        '.....kSSsbbssbbSSskkWwk.',
        '....kffkkbbbbbbkkffkwk..',
        '...kFFfkaCCCCaaCkfkaak..',
        '..kFFfkfccCaaCCcfkfkk...',
        '..kfffkfcCCaaCCcfkffk...',
        '..kffkdkCCaaaaCCkdkfk...',
        '...kkk.kddccccddk.kk....',
        '.......kddccacddk.......',
        '.......kddk..kddk.......',
        '.......kbbk..kbbk.......',
        '......kbbbk..kbbbk......',
        '......kkkkk..kkkkk......',
        '........................',
        '........................',
        '........................',
      ],
      1: [
        '........................',
        '........................',
        '........kkkkkkkk........',
        '.......kaaBBBBaak.......',
        '......kBaaCCCCaaBk......',
        '......kbbbbbbbbbbk...kk.',
        '.....kSSssssssssSSk.kWWk',
        '.....kSsbbSSbbssSSk.kWwk',
        '.....ksswkeskewssskkWwk.',
        '.....kssSssssssSsskkwk..',
        '....kSSsbbssbbSSskkaak..',
        '...kFFfkkbbbbbbkkffkk...',
        '..kFFfkaCCCCaaCkfkk.....',
        '..kfffkfccCaaCCcfkfk....',
        '..kffkdkcCCaaCCkdkk.....',
        '...kkk.kCCaaaaCCk.......',
        '.......kddccccddk.......',
        '......kddk....kddk......',
        '......kbbk....kbbk......',
        '.....kbbbk....kbbbk.....',
        '.....kkkkk....kkkkk.....',
        '........................',
        '........................',
        '........................',
      ],
      2: [
        '........................',
        '.........kkkkkkkk.......',
        '........kaaBBBBaak......',
        '.......kBaaCCCCaaBk.....',
        '.......kbbbbbbbbbbk.....',
        '......kSSssssssssSSk....',
        '......kSsbbSSbbssSSk....',
        '......ksswkeskewsssk.kk.',
        '.kW...kssSssssssSsskkWWk',
        'kFFk..kSSsbbssbbSSkWWwwk',
        'kFFfk..kkbbbbbbkkWwwkk..',
        '.kffkfkaCCCCaaCkkaakk...',
        '.kfffkfccCaaCCcfkffk....',
        '..kffkdkcCCaaCCkdkk.....',
        '...kkk.kCCaaaaCCk.......',
        '.......kddccccddk.......',
        '......kddccacddk........',
        '.....kddk....kddk.......',
        '.....kbbk....kbbk.......',
        '....kbbbk....kbbbk......',
        '....kkkkk....kkkkk......',
        '........................',
        '........................',
        '........................',
      ],
    },
  };

  // 专属角色色板覆写（保持严格使用有效色板键 . k c C d a f F s S w W e b B r）
  var BESPOKE_PALETTES = {
    caocao: {
      c: '#2f4b78', C: '#5b7fb3', d: '#192a46', a: '#c8a252',
      f: '#8f2c24', F: '#c94c40', s: '#f0c699', S: '#cc986b',
      w: '#d4dce8', W: '#f4f7fc', e: '#141620', b: '#181822', B: '#393a4c', r: '#b83b2a',
    },
    liubei: {
      c: '#2f9e44', C: '#69db7c', d: '#1b5e2a', a: '#ffd43b',
      f: '#237032', F: '#51cf66', s: '#f6cfa0', S: '#d9a474',
      w: '#cfd8e8', W: '#ffffff', e: '#141824', b: '#1e1b22', B: '#3b3644', r: '#e03131',
    },
    guanyu: {
      c: '#1f8a3c', C: '#40c057', d: '#124d23', a: '#ffd43b',
      f: '#1a7a34', F: '#51cf66', s: '#e06d53', S: '#b04832',
      w: '#dce6f5', W: '#ffffff', e: '#14141c', b: '#16141a', B: '#353140', r: '#e03131',
    },
    zhangfei: {
      c: '#2b2f3c', C: '#525b73', d: '#151822', a: '#f0b429',
      f: '#2f9e44', F: '#69db7c', s: '#e4a678', S: '#b8764a',
      w: '#d5deeb', W: '#ffffff', e: '#111118', b: '#141218', B: '#322f3c', r: '#d9480f',
    },
    zhaoyun: {
      c: '#b8c4d8', C: '#eef3fc', d: '#6c7a94', a: '#ffd85a',
      f: '#2f9e44', F: '#69db7c', s: '#f6cfa0', S: '#d6a072',
      w: '#cfd8e8', W: '#ffffff', e: '#161824', b: '#1e202c', B: '#424658', r: '#e84838',
    },
    zhugeliang: {
      c: '#2c6b78', C: '#56a3b0', d: '#193e47', a: '#f5d061',
      f: '#dce6f0', F: '#ffffff', s: '#f4cc9c', S: '#d49d6e',
      w: '#e2eaf5', W: '#ffffff', e: '#161822', b: '#1b1d26', B: '#3f4354', r: '#e8590c',
    },
    jiangwei: {
      c: '#a8b8d0', C: '#e6eefc', d: '#586a85', a: '#ffd85a',
      f: '#20c997', F: '#63e6be', s: '#f6cfa0', S: '#d6a072',
      w: '#cfd8e8', W: '#ffffff', e: '#141824', b: '#1c1f2b', B: '#3c4358', r: '#f03e3e',
    },
    zhangjiao: {
      c: '#d9a426', C: '#ffe066', d: '#7a520c', a: '#ffd43b',
      f: '#80e5ff', F: '#fff3bf', s: '#e8be92', S: '#c29264',
      w: '#e0f4ff', W: '#ffffff', e: '#1b1414', b: '#cfd4df', B: '#eef2ff', r: '#c92a2a',
    },
    lvbu: {
      c: '#4a2038', C: '#8c3b5e', d: '#24101c', a: '#ffd43b',
      f: '#b81f24', F: '#ff5252', s: '#ebb88a', S: '#c0875c',
      w: '#d8e0ee', W: '#ffffff', e: '#1a0a10', b: '#18141a', B: '#3a303e', r: '#e03131',
    },
    zhouyu: {
      c: '#b02828', C: '#e85d56', d: '#691518', a: '#ffd43b',
      f: '#d9480f', F: '#ffa94d', s: '#f5cda0', S: '#d49d6e',
      w: '#e2eaf5', W: '#ffffff', e: '#181420', b: '#1c1a24', B: '#3e3a4a', r: '#c92a2a',
    },
    simayi: {
      c: '#493175', C: '#7c55bd', d: '#23163b', a: '#c4b0e8',
      f: '#342057', F: '#9b72e8', s: '#e8c49e', S: '#bd9268',
      w: '#d0d6e6', W: '#f4f0ff', e: '#160c24', b: '#d0d4e0', B: '#f0f2ff', r: '#e03131',
    },
    simayan: {
      c: '#c9971c', C: '#ffe066', d: '#755008', a: '#fff0a6',
      f: '#1f7a5c', F: '#51cf96', s: '#f2c898', S: '#cc9866',
      w: '#e8eef7', W: '#ffffff', e: '#1a1018', b: '#1a1620', B: '#3b3248', r: '#b81f24',
    },
    // 敌军小兵与副将专属色板（配合 3 帧模板映射，让每个敌方兵种都具备清晰造型与动作）
    shanzei:   { c: '#8b4a2b', C: '#c2744a', d: '#4f2816', a: '#e03131', f: '#a63628', F: '#e85d56', s: '#e8be92', S: '#ba8b60', w: '#cbd5e1', W: '#f1f5f9', e: '#181010', b: '#2b201a', B: '#4f3d32', r: '#e03131' },
    huangjin:  { c: '#b88b1e', C: '#f2c94c', d: '#6b4d0c', a: '#ffe066', f: '#d99e1a', F: '#ffe066', s: '#e6bc8e', S: '#b88a5e', w: '#cbd5e1', W: '#f8fafc', e: '#1b1408', b: '#261e12', B: '#4d3e24', r: '#ffd43b' },
    xiliang:   { c: '#475569', C: '#94a3b8', d: '#1e293b', a: '#d9480f', f: '#6b2a2a', F: '#b84238', s: '#e4b88a', S: '#b5845a', w: '#d8e0ee', W: '#ffffff', e: '#111827', b: '#1f2937', B: '#374151', r: '#ef4444' },
    hubao:     { c: '#1f2430', C: '#4b5563', d: '#0f1218', a: '#f0b429', f: '#2b54b8', F: '#60a5fa', s: '#e8be92', S: '#ba8b60', w: '#e2e8f0', W: '#ffffff', e: '#0f172a', b: '#111827', B: '#334155', r: '#f59e0b' },
    shuijun:   { c: '#1e4e79', C: '#3b82c4', d: '#0f2942', a: '#7dd3fc', f: '#b02a2a', F: '#ef4444', s: '#e8be92', S: '#ba8b60', w: '#cbd5e1', W: '#f8fafc', e: '#0c1c2c', b: '#1e293b', B: '#334155', r: '#38bdf8' },
    jingbing:  { c: '#3f6246', C: '#6ea378', d: '#213626', a: '#eab308', f: '#2d6a4f', F: '#52b788', s: '#e8be92', S: '#ba8b60', w: '#d8e0ee', W: '#ffffff', e: '#141c16', b: '#1e2620', B: '#3b4a3e', r: '#f59e0b' },
    jinbing:   { c: '#4c3a6e', C: '#8768b8', d: '#251b38', a: '#e2c268', f: '#6b42a8', F: '#a78bfa', s: '#e8be92', S: '#ba8b60', w: '#e2e8f0', W: '#ffffff', e: '#140f20', b: '#1e1928', B: '#3b334c', r: '#c084fc' },
    huaxiong:  { c: '#5c2020', C: '#9e3838', d: '#2e0f0f', a: '#f0b429', f: '#3f2838', F: '#8c3b5e', s: '#e0aa80', S: '#ad7852', w: '#e2e8f0', W: '#ffffff', e: '#180c0c', b: '#1c1414', B: '#3d2c2c', r: '#f87171' },
    dongzhuo:  { c: '#4f1e4f', C: '#8a3a8a', d: '#260d26', a: '#ffd43b', f: '#7a1c1c', F: '#c94040', s: '#e8bc90', S: '#b8885c', w: '#d8e0ee', W: '#ffffff', e: '#1a0a18', b: '#21141e', B: '#4a3142', r: '#f03e3e' },
    zhangbao:  { c: '#a67c1c', C: '#e8b930', d: '#5c410a', a: '#7dd3fc', f: '#b88b1e', F: '#ffe066', s: '#e8be92', S: '#ba8b60', w: '#e0f2fe', W: '#ffffff', e: '#1b140c', b: '#2e2418', B: '#574630', r: '#facc15' },
  };
  // 敌军 3 帧专属动作模板映射（让小兵与副将也具备呼吸与挥击姿态）
  var BESPOKE_TEMPLATE_ALIAS = {
    shanzei: 'zhangfei',
    huangjin: 'zhangjiao',
    xiliang: 'zhaoyun',
    hubao: 'lvbu',
    shuijun: 'jiangwei',
    jingbing: 'zhaoyun',
    jinbing: 'simayan',
    huaxiong: 'guanyu',
    dongzhuo: 'caocao',
    zhangbao: 'zhangjiao',
  };

  // ===== 24×24 光荣三国志风格精绘像素头像（26套） =====
  var PORTRAITS = TSG.PORTRAITS || {};

  function tintColor(hex, factor) {
    if (!hex || hex[0] !== '#' || hex.length !== 7) return hex || '#888888';
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    r = Math.max(0, Math.min(255, Math.round(r * factor)));
    g = Math.max(0, Math.min(255, Math.round(g * factor)));
    b = Math.max(0, Math.min(255, Math.round(b * factor)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function unitPalette(unit, flash) {
    if (flash) {
      return {
        k: '#ffffff', c: '#ffffff', C: '#ffffff', a: '#ffffff', d: '#ffffff',
        f: '#ffffff', F: '#ffffff',
        s: '#ffffff', S: '#ffffff', w: '#ffffff', W: '#ffffff', e: '#ffffff',
        b: '#ffffff', B: '#ffffff', r: '#ffffff',
      };
    }
    var base = unit.color || '#3fb950';
    var accent = unit.accent || '#ffd85a';
    var isWhiteHair = unit.id === 'huangzhong' || unit.id === 'simayi' || unit.id === 'zhangjiao';
    var isRedFace = unit.id === 'guanyu';
    return {
      k: '#10121c',
      c: base,
      C: tintColor(base, 1.32),
      d: tintColor(base, 0.62),
      a: accent,
      f: base,
      F: accent,
      s: isRedFace ? '#e27d60' : '#f4cc9c',
      S: isRedFace ? '#b8533b' : '#d6a072',
      w: '#cfd6e6',
      W: '#f7f9ff',
      e: '#161622',
      b: isWhiteHair ? '#cfd4df' : '#1b1a22',
      B: isWhiteHair ? '#eef2ff' : '#32303c',
      r: '#e84838',
    };
  }

  var WEAPON_OVERLAYS = {
    // 24×24 通用战斗精灵武器剪影（克制复古像素风格，面向右侧）
    // k=#10121c 描边  b=#6e4524 木柄  B=#9e6c3c 亮木  w=#cfd6e6 钢刃  W=#f7f9ff 刃光  a=武器系微点色
    spear: [
      // 长枪：斜柄 + 钢锋枪尖 + 细微红缨
      [15, 16, 'k'], [16, 15, 'b'], [17, 14, 'B'], [18, 12, 'b'],
      [19, 10, 'B'], [20, 8, 'b'], [20, 7, 'k'], [21, 6, 'a'],
      [21, 5, 'k'], [22, 4, 'w'], [22, 3, 'W'], [23, 2, 'W'],
      [23, 1, 'k'], [21, 4, 'k'], [22, 5, 'k'],
      [19, 6, 'r'], [20, 6, 'r'],
    ],
    blade: [
      // 大刀：厚背弯刃 + 握柄护手
      [16, 15, 'k'], [17, 14, 'b'], [17, 13, 'B'], [18, 12, 'k'],
      [18, 11, 'a'], [19, 10, 'w'], [19, 9, 'W'], [20, 9, 'w'],
      [20, 8, 'W'], [21, 8, 'w'], [20, 7, 'W'], [21, 7, 'W'],
      [21, 6, 'W'], [22, 6, 'w'], [21, 5, 'k'], [22, 5, 'W'],
      [23, 4, 'k'], [22, 4, 'W'], [21, 3, 'k'], [22, 3, 'k'],
      [17, 12, 'k'], [19, 11, 'k'], [19, 12, 'k'],
    ],
    sword: [
      // 佩剑：双道修长钢锋微光
      [16, 13, 'k'], [17, 12, 'b'], [18, 11, 'a'], [19, 10, 'w'],
      [20, 9, 'W'], [21, 8, 'W'], [22, 7, 'W'], [23, 6, 'w'],
      [15, 15, 'k'], [16, 15, 'b'], [17, 14, 'a'], [18, 14, 'w'],
      [19, 13, 'W'], [20, 13, 'W'], [21, 12, 'w'],
    ],
    bow: [
      // 强弓：弧形木弓 + 绷直弓弦 + 羽箭尖
      [19, 4, 'k'], [20, 5, 'b'], [21, 6, 'B'], [21, 7, 'b'],
      [22, 8, 'b'], [22, 9, 'B'], [22, 10, 'b'], [22, 11, 'B'],
      [22, 12, 'b'], [21, 13, 'b'], [21, 14, 'B'], [20, 15, 'b'],
      [19, 16, 'k'],
      // 弓弦
      [19, 5, 'w'], [19, 6, 'w'], [19, 7, 'w'], [19, 8, 'w'],
      [19, 9, 'w'], [19, 10, 'W'], [19, 11, 'w'], [19, 12, 'w'],
      [19, 13, 'w'], [19, 14, 'w'], [19, 15, 'w'],
      // 箭簇
      [18, 10, 'a'], [20, 10, 'b'], [21, 10, 'b'], [23, 10, 'W'],
    ],
    fan: [
      // 羽扇：白靛素雅小羽扇
      [16, 14, 'k'], [17, 13, 'b'], [18, 12, 'B'],
      [19, 11, 'k'], [20, 11, 'k'],
      [19, 10, 'W'], [20, 10, 'w'], [21, 10, 'k'],
      [18, 9, 'W'], [19, 9, 'W'], [20, 9, 'w'], [21, 9, 'a'],
      [19, 8, 'W'], [20, 8, 'W'], [21, 8, 'w'], [22, 8, 'k'],
      [19, 7, 'w'], [20, 7, 'W'], [21, 7, 'a'], [22, 7, 'k'],
      [20, 6, 'k'], [21, 6, 'k'],
    ],
  };

  var BESPOKE_LUNGE_GLINT = {
    spear: [23, 3],
    blade: [23, 5],
    sword: [22, 7],
    bow: [23, 10],
    fan: [22, 5],
  };

  function getWeaponColor(wType) {
    var wt = TSG.WEAPON_TYPES && wType && TSG.WEAPON_TYPES[wType];
    return (wt && wt.color) || '#fff3bf';
  }

  function drawWeaponOverlay(ctx, wType, dx, dy, sc, frame, flipX, flash, pose) {
    var pixels = wType && WEAPON_OVERLAYS[wType];
    if (!pixels) return;
    var isLunge = (frame === 2 || frame === 'lunge' || frame === 'attack' || pose === 'attack');
    var poseOff = (TSG.ActorAnim && typeof TSG.ActorAnim.getWeaponPoseOffset === 'function')
      ? TSG.ActorAnim.getWeaponPoseOffset(wType, pose || (isLunge ? 'attack' : 'idle'), frame)
      : { ox: isLunge ? 2 : 0, oy: (typeof frame === 'number' && !isNaN(frame) && (Math.abs(Math.floor(frame)) % 2 === 1)) ? -1 : 0 };
    var offX = poseOff.ox || 0;
    var offY = poseOff.oy || 0;
    var accent = getWeaponColor(wType);
    var pMap = {
      k: '#10121c',
      b: '#6e4524',
      B: '#9e6c3c',
      w: '#cfd6e6',
      W: '#f7f9ff',
      r: '#d9483b',
      a: wType === 'fan' ? '#5869a3' : accent,
    };
    var pw = Math.ceil(sc);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (var i = 0; i < pixels.length; i++) {
      var pt = pixels[i];
      var lx = pt[0] + offX;
      var ly = pt[1] + offY;
      if (lx < -2 || lx > 25 || ly < 0 || ly > 23) continue;
      ctx.fillStyle = flash ? '#E6DEC8' : (pMap[pt[2]] || accent);
      ctx.fillRect(
        Math.round(dx + (flipX ? (23 - lx) : lx) * sc),
        Math.round(dy + ly * sc),
        pw,
        pw
      );
    }
    ctx.restore();
  }

  function bespokeBattlePalette(unit, flash) {
    if (flash) return unitPalette(unit, true);
    var ov = unit && unit.id && BESPOKE_PALETTES[unit.id];
    if (!ov) return unitPalette(unit, false);
    return Object.assign({ k: '#10121c' }, ov);
  }

  // 简雍：从脚底向上装配宽袖、巾带与羽扇。左右由同一姿态镜像，避免换帧漂移。
  function drawJianyon(ctx,pose,dx,dy,sc,flip,flash,frame){
    // Hand-drawn on a 48-pixel grid, with a shared foot line at row 46.
    const attack=pose==='attack',cast=pose==='cast',hurt=pose==='hurt',down=pose==='ko',cheer=pose==='victory';
    const palette={k:'#180f14',h:'#40292a',g:'#37604d',d:'#1c352d',l:'#709875',m:'#a6bd84',a:'#d7a857',y:'#fff099',s:'#f7bd87',t:'#b8734b',w:'#fff2cd',b:'#ad9e8a'};
    ctx.save();
    ctx.translate(Math.round(dx+(flip?24:0)*sc),Math.round(dy));
    ctx.scale((flip?-1:1)*sc/2,sc/2);
    function p(x,y,w,h,c){
      ctx.fillStyle=flash&&c!=='k'?'#efd49a':palette[c];ctx.fillRect(x,y,w,h);
    }
    function rows(x,y,art){
      art.forEach((row,i)=>{for(let j=0;j<row.length;j++)if(palette[row[j]])p(x+j,y+i,1,1,row[j]);});
    }
    function stroke(x,y,u,v,width,c){
      const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
      for(let j=0;j<=n;j++)p(Math.round(x+(u-x)*j/n)-Math.floor(width/2),Math.round(y+(v-y)*j/n)-Math.floor(width/2),width,width,c);
    }
    const face=[
      '......kkkkkkkkk','....kkldgggggggkk','...klmmllgggggggdk','..kllggggggdddddkk','..kgddkkkkkkkkkkkkk',
      '.kkkkaayaaaaaaaaaak','.kgdkhhhhkkkkkkhhkk','kdgkkhhkkttssssswwk','kgkkhhkkhttssssswwk','kdkhhhkkhtskkkksskk',
      'kkhkhhkhhtssttkkssk','.kkkstkhhtsswskksk','..kktkkhhtsswskksk','...kkthhhtssssssswk','....kkkhhtsssttsssk',
      '.....kkhhtsskkkkkk','......khhtttskwwk','......kdhhhhtsssk','.......kkkhhhkkk','..........kkk'
    ];
    if(down){
      stroke(6,42,32,42,7,'k');stroke(9,42,28,42,5,'d');
      stroke(13,40,22,36,9,'k');stroke(13,40,22,36,7,'g');
      stroke(13,38,21,34,2,'l');p(5,41,4,1,'h');p(4,43,5,1,'b');
      stroke(23,36,28,36,8,'k');stroke(23,36,28,36,6,'g');
      stroke(14,37,19,37,2,'l');stroke(17,39,18,43,2,'a');
      rows(25,30,['....kkkkkkkkk','..kkgggllggggkk','.kggggddddddgggk','kddkkkkaaaaakkgk','kkkhhhtsswwstkkk','..khhtsssstsskk','..khhtskkkssk','..khhtsssstsk','...khhhhtttsk','....kkkkkkkk']);
      stroke(23,40,31,42,7,'k');stroke(23,40,31,42,5,'g');p(31,41,5,3,'s');p(30,40,1,5,'a');
      rows(33,40,['....kkk','..kkwbkk','.kbwwwbwk','abwbbbwwk','.kkwwwwk','...kkkk']);
      stroke(29,44,35,43,1,'a');
    }else{
      const cx=attack?23:hurt?16:21,top=attack?10:hurt?9:cheer?4:6;
      const wide=attack?5:0;
      for(const dir of [-1,1]){
        const toe=21+dir*(7+wide);
        stroke(toe-2,43,toe+3,43,5,'k');p(toe-2,42,5,2,'h');p(toe,42,3,1,'b');
        stroke(cx,30,toe,39,8,'k');stroke(cx,30,toe,39,6,'d');
        stroke(cx+dir*3,26,toe+dir*3,37,7,'k');
        stroke(cx+dir*3,26,toe+dir*3,37,5,'g');
        stroke(cx+dir*3,28,toe+dir*3,37,2,'l');p(toe+dir*3-2,38,5,1,'a');
      }
      p(cx-8,top+16,16,34-top-16,'k');p(cx-7,top+17,14,33-top-17,'d');
      stroke(cx-4,top+16,cx+2,30,3,'w');stroke(cx+5,top+16,cx-2,30,3,'l');
      p(cx-7,30,15,4,'k');p(cx-6,31,13,2,'a');p(cx,31,3,2,'y');
      const ax=attack?10:cx-10,ay=cheer?18:attack?32:34;
      stroke(cx-5,top+19,ax,ay,10,'k');stroke(cx-5,top+19,ax,ay,8,'g');stroke(cx-7,top+18,ax-2,ay,2,'l');
      p(ax-3,ay,7,2,'a');p(ax-2,ay+2,5,2,'s');
      rows(cx-10,top,face);
      const x=attack?37:cast?39:cheer?39:hurt?26:33,y=attack?30:cast?23:cheer?15:hurt?37:32;
      if(cheer){
        stroke(cx+5,top+19,x-5,y+10,8,'k');stroke(cx+5,top+19,x-5,y+10,6,'g');
        stroke(cx+4,top+17,x-6,y+8,1,'l');
      }
      const sx=cheer?x-5:cx+4,sy=cheer?y+10:top+20;
      stroke(sx,sy,x-3,y+1,8,'k');stroke(sx,sy,x-3,y+1,6,'g');
      stroke(sx,sy-2,x-3,y,2,'l');p(x-5,y-3,2,8,'a');p(x-4,y-2,1,5,'y');
      if(attack){
        stroke(x-2,y+1,45,y-3,4,'k');stroke(x-2,y+1,45,y-3,2,'w');
      }else{
        const fx=x+2,fy=y-(pose==='idle'&&frame===1?1:0);
        for(const edge of [true,false])for(let i=-2;i<=2;i++){
          const tx=fx+i*2,ty=fy-11+Math.abs(i)*2;
          stroke(fx,fy-2,tx,ty,edge?4:2,edge?'k':'w');
          if(!edge)stroke(fx,fy-2,fx+i,fy-6,1,'b');
        }
        for(let i=-1;i<=1;i++){
          stroke(fx+i*3,fy-8,fx+i,fy-3,1,'b');
          p(fx+i*3,fy-9,1,2,'w');
        }
        stroke(fx,fy-3,x-1,y+3,2,'a');
      }
      rows(x-3,y-2,['.kkkkk','kswwwk','kssssk','ktttk','.kkk']);
    }
    ctx.restore();
    return true;
  }


  TSG.Sprites = {
    TILES: TILES,
    OVERWORLD: OVERWORLD,
    OVERWORLD_HD_24: OVERWORLD_HD_24,
    OVERWORLD_SPEC: OVERWORLD_SPEC,

    getOverworldSpriteSpec: function (unit) {
      var rawId = unit && unit.id ? ((TSG.Assets && TSG.Assets.resolveAssetId) ? TSG.Assets.resolveAssetId(unit.id) : unit.id) : '';
      return Object.assign({
        id: rawId || 'generic',
        tier: 'walk_24',
        walkFrames: 4,
      }, OVERWORLD_SPEC);
    },
    BATTLE: BATTLE,
    BESPOKE_BATTLE: BESPOKE_BATTLE,
    PORTRAITS: PORTRAITS,
    TILE_PAL: TILE_PAL,

    getArchetype: function (unit) {
      if (!unit) return 'soldier';
      var id = unit.id || '';
      if (id === 'lvbu' || id === 'simayan') return 'halberd';
      if (id === 'zhugeliang' || id === 'simayi' || id === 'zhouyu' || id === 'guojia' ||
          id === 'jianyon' || id === 'chengong' || id === 'zhangjiao' || id === 'zhangbao') return 'strategist';
      if (id === 'guanyu' || id === 'xiahoudun' || id === 'zhangliao' || id === 'huangzhong' ||
          id === 'weiyan' || id === 'huaxiong' || id === 'zhanghe' || id === 'dengai' ||
          id === 'duyu' || id === 'ganning') return 'blade';
      if (id === 'zhangfei' || id === 'zhaoyun' || id === 'machao' || id === 'taishici' ||
          id === 'jiangwei' || id === 'zhangren' || id === 'xiahouyuan' || id === 'sunce' ||
          id === 'yanliang' || id === 'wenchou' || id === 'chengpu' || id === 'huanggai') return 'spear';
      if (id === 'liubei' || id === 'caocao' || id === 'sunjian' || id === 'yuanshao' ||
          id === 'dongzhuo' || id === 'simazhao' || id === 'zhonghui' || id === 'lukang') return 'lord';
      return 'soldier';
    },

    getPortraitKey: function (unit) {
      if (!unit) return 'warrior';
      var id = (typeof unit === 'string') ? unit : (unit.id || '');
      if (PORTRAITS[id]) return id;
      if (id === 'simazhao') return 'simayi';
      if (id === 'guojia' || id === 'chengong' || id === 'zhangbao') return 'strategist';
      return 'warrior';
    },

    drawTile: function (ctx, key, dx, dy, scale, flagColor) {
      var custom = TSG.Assets.get('tiles', key);
      if (custom && ctx.drawImage) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(custom, Math.round(dx), Math.round(dy), Math.round(16 * (scale || 2)), Math.round(16 * (scale || 2)));
        ctx.restore();
        return;
      }
      var rows = TILES[key];
      if (!rows) return;
      var pal = flagColor ? Object.assign({}, TILE_PAL, { f: flagColor }) : TILE_PAL;
      blit(ctx, 'tile_' + key, rows, pal, dx, dy, scale || 2, false);
    },

    drawOverworld: function (ctx, unit, dir, frame, dx, dy, scale, opts) {
      opts = opts || {};
      var side = dir === 'left' || dir === 'right';
      var view = side ? 'side' : (dir === 'up' ? 'up' : 'down');
      var role = opts.roleKind;
      var id = unit && unit.id || '';
      if (id && TSG.Assets && TSG.Assets.resolveAssetId) id = TSG.Assets.resolveAssetId(id);
      var pose = opts.moving ? Math.max(1, Math.min(4, frame | 0)) : 0;
      var look = mapLook(id, role, unit || {});
      var trim = id === 'machao' || id === 'lvbu' ? 'plume' :
        id === 'zhangfei' || id === 'guanyu' ? 'ribbon' :
        id === 'dianwei' || id === 'pangde' ? 'mantle' : '';
      trim=({liubei:'benevolent',zhangfei:'tiger',zhaoyun:'silver',machao:'plumeGold',huangzhong:'archer'})[id]||trim;
      if (role === 'sentry' && !opts.moving && (frame & 1)) trim += 'idle';
      var rows = makeWalkRows(look,view,pose,trim);
      var paletteId = [id,role,look[0],look[1],look[2],unit && unit.color,unit && unit.accent].join('|');
      var pal = walkPalettes[paletteId];
      if (!pal) {
        pal = mapPalette(unit || {}, id, role, look);
        Object.defineProperty(pal,'_walkKey',{value:colorKey(pal)});
        walkPalettes[paletteId] = pal;
      }
      var spec = OVERWORLD_SPEC;
      blit(ctx, 'ow24_' + (look[0] + look[1] + trim) + '_' + view + pose, rows, pal,
        Math.round(dx + spec.offsetX), Math.round(dy + spec.offsetY), spec.scale, dir === 'left');
    },

    getEnemySpriteSpec: function (unit) {
      var rawId = unit && (unit.id || unit.baseId || unit.tplId);
      var key = (rawId && TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function')
        ? TSG.Assets.resolveAssetId(rawId)
        : (rawId || '');
      var slot = (TSG.Assets && TSG.Assets.ENEMY_TROOP_SPRITE_SLOTS && TSG.Assets.ENEMY_TROOP_SPRITE_SLOTS[key]) || null;
      if (slot) {
        return Object.assign({ id: key }, slot);
      }
      var tt = (unit && (unit.troopType || (TSG.getTroopType ? TSG.getTroopType(unit) : 'inf'))) || 'inf';
      return {
        id: key || ('enemy_' + tt),
        frameWidth: 48,
        frameHeight: 48,
        frames: 2,
        sheetWidth: 96,
        sheetHeight: 48,
        renderSize: 60,
        scale: 2.5,
        anchorX: 0.5,
        anchorY: 0.58,
        footOffsetY: 25,
        flipForEnemy: true,
        pathTemplate: 'assets/battle/' + (key || ('enemy_' + tt)) + '_2f.png',
        wildcardPath: 'assets/battle/enemy_' + tt + '_2f.png',
      };
    },

    drawBow: function(ctx,isAtk,x,y) {
      ctx.save();ctx.translate(x,y);
      for(let i=-15;i<=15;i++){
        const reach=12+Math.round(7*(1-i*i/225));
        ctx.fillStyle='#492520';ctx.fillRect(reach,i,4,1);
        ctx.fillStyle='#ffcc7c';ctx.fillRect(reach+1,i,2,1);
        ctx.fillStyle='#fff2c8';ctx.fillRect(12-(isAtk?Math.round(9*(1-Math.abs(i)/15)):0),i,1,1);
      }
      ctx.fillStyle='#594637';ctx.fillRect(7,0,13,4);
      ctx.fillStyle='#bf9165';ctx.fillRect(16,0,5,3);
      ctx.fillStyle='#e8bf8e';ctx.fillRect(17,0,3,1);
      if(isAtk){ctx.fillStyle='#fff3ce';ctx.fillRect(3,-1,27,1);ctx.fillRect(28,-2,3,3)}
      ctx.restore();
    },

    drawBattle: function (ctx, unit, frame, dx, dy, scale, flipX, flash, pose) {
      var sc = scale || 2;
      var effPose = pose || (frame === 2 || frame === 'lunge' || frame === 'attack' ? 'attack' : 'idle');
      var wType = unit && (unit.weaponType || (TSG.getUnitWeaponType ? TSG.getUnitWeaponType(unit) : null));
      var rawUnitId = unit && (unit.id || unit.baseId || unit.tplId);
      var unitKey = (rawUnitId && TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function')
        ? TSG.Assets.resolveAssetId(rawUnitId)
        : rawUnitId;
      var troopTypeStr = (unit && (unit.troopType || (TSG.getTroopType ? TSG.getTroopType(unit) : 'inf'))) || 'inf';
      // Only change sprite selection. Battle stats still use the original troop type.
      if(troopTypeStr==='cav'&&!TSG.isMountedTroop(unit))troopTypeStr='inf';
      const sheets=TSG.SpriteAnim6F;
      const foeKey='war_'+rawUnitId;
      const fallback='war_'+(wType==='fan'?'mage':wType==='bow'?'arc':troopTypeStr);
      const direct=sheets?.has6F(rawUnitId);
      const redraw=sheets?.has6F(foeKey)?foeKey:
        !direct && flipX && (unit?.isGeneric || ENEMY_ALIAS(unitKey)) ? (sheets?.has6F(fallback)?fallback:'war_inf') : null;
      function ENEMY_ALIAS(id){return ['guanbing','jingbing','jinbing','shuijun','bubing','gongbing','enemy_general'].includes(id)}
      // 弓手的持弓与开弓动作使用带弓弦遮罩的双帧图，其余动作使用专属六帧图。
      const action=({ko:'down',hurt:'hit',advance:'idle',guard:'idle',lunge:'attack'})[effPose] || effPose;
      const bowPose=wType==='bow' && bowBodies[rawUnitId] && (action==='idle'||action==='attack');
      function drawSheet(key){
        if(!key || !sheets?.has6F(key))return false;
        const sheet=TSG.Assets?.get('battle',key+'_6f');
        if(!sheet || sheet.width!==288 || sheet.height!==48)return false;
        const rect=sheets.getFrameRect(key,action);
        const stats=TSG.Assets._drawStats;
        if(stats){
          stats.battle6fDraws=(stats.battle6fDraws||0)+1;
          stats.lastBattle6fId=key+':'+action;
        }
        const size=Math.round(24*sc);
        // 战役专用图与常规图的脚底留白不同，统一对齐阴影。
        const bottom=key.startsWith('war_') ? (action==='hit'||action==='down'?47:45) : 46;
        const footOffset=size*(48-bottom)/48;
        ctx.save();
        try {
          ctx.imageSmoothingEnabled=false;
          ctx.translate(Math.round(dx+(flipX?0:size)),Math.round(dy+footOffset));
          if(!flipX)ctx.scale(-1,1);
          if(flash && typeof document!=='undefined' && document.createElement){
            if(!TSG.Sprites._flash6fCanvas){
              const canvas=document.createElement('canvas');
              canvas.width=canvas.height=48;
              TSG.Sprites._flash6fCanvas=canvas;
            }
            const fc=TSG.Sprites._flash6fCanvas;
            const fctx=fc.getContext('2d');
            if(fctx){
              fctx.clearRect(0,0,48,48);
              fctx.globalCompositeOperation='source-over';
              fctx.drawImage(sheet,rect.sx,0,48,48,0,0,48,48);
              fctx.globalCompositeOperation='source-atop';
              fctx.fillStyle='rgba(244,236,216,0.58)';
              fctx.fillRect(0,0,48,48);
              fctx.globalCompositeOperation='source-over';
              ctx.drawImage(fc,0,0,48,48,0,0,size,size);
              return true;
            }
          }
          ctx.drawImage(sheet,rect.sx,0,48,48,0,0,size,size);
          return true;
        } finally { ctx.restore(); }
      }
      if(!bowPose && drawSheet(redraw||rawUnitId))return true;
      if(rawUnitId==='jianyon'&&!TSG.Assets?.get?.('battle','jianyon_2f'))return drawJianyon(ctx,effPose,dx,dy,sc,flipX,flash,frame);
      var troopFallbackKey = 'enemy_' + troopTypeStr;
      var ENEMY_2F_FALLBACK_ALIAS = {
        jingbing: 'guanbing_2f',
        jinbing: 'guanbing_2f',
        shuijun: 'guanbing_2f',
        bubing: 'guanbing_2f',
        huangjin_archer: 'huangjin_archer_2f',
        gongbing: 'huangjin_archer_2f',
        menghuo: 'enemy_general_2f',
        huangyueying: 'zhugeliang_2f',
        tianchou: 'jianyon_2f',
        // TASK-27 · EXTRA_BATTLE_TEMPLATES 具名将领精灵映射（已拥有专属 *_2f.png 的 33 将直出专属图）
        caozhang: 'enemy_general_2f',
        xuhuang: 'enemy_general_2f',
        feiyao: 'enemy_general_2f',
        dailing: 'enemy_general_2f',
        simashi: 'enemy_general_2f',
        sunli: 'enemy_general_2f',
        chentai: 'enemy_general_2f',
        wenqin: 'enemy_general_2f',
        wangjun: 'enemy_general_2f',
        yanghu: 'enemy_general_2f',
        zhangti: 'enemy_general_2f',
        sunhao: 'enemy_general_2f',
        wangping: 'enemy_general_2f',
        madai: 'enemy_general_2f',
      };
      function resolveGenericModelKey(u, tType, wT) {
        var fac = (u && (u.faction || u.camp)) || '';
        var role = (u && u.role) || '';
        var intV = (u && u.int) || 0, strV = (u && u.str) || 0;
        if (wT === 'fan' || role === 'strategist' || (intV >= 82 && intV > strV + 12)) return 'model_strategist_2f';
        if (tType === 'arc' || wT === 'bow') return 'model_archer_general_2f';
        if (tType === 'cav') return 'model_cavalry_general_2f';
        if (fac === 'yellow') return 'model_yellow_priest_2f';
        if (fac === 'shu') return 'model_shu_general_2f';
        if (fac === 'wei') return 'model_wei_general_2f';
        if (fac === 'wu') return 'model_wu_general_2f';
        if (fac === 'jin') return 'model_jin_general_2f';
        return 'model_shu_general_2f';
      }
      var spriteId = unitKey;
      var custom = null;
      if (TSG.Assets && typeof TSG.Assets.get === 'function') {
        if (unitKey && (!redraw || ENEMY_ALIAS(unitKey) || unit?.isGeneric)) {
          custom = TSG.Assets.get('battle', unitKey + '_2f') || TSG.Assets.get('battle', unitKey);
        }
        // 未拥有专属精灵的具名武将：按阵营×文武/兵种自动匹配 8 套高精通用武将 6 帧复用模型（未就绪时回退 2 帧）
        if (!custom && unit && !unit.isGeneric) {
          var genModelKey = resolveGenericModelKey(unit, troopTypeStr, wType);
          var genBase = genModelKey.slice(0, -3);
          if(drawSheet(genBase))return true;
          custom = TSG.Assets.get('battle', genModelKey);
          if (custom) spriteId = genBase;
        }
        if (!custom && (flipX || ENEMY_2F_FALLBACK_ALIAS[unitKey])) {
          var aliasKey = unitKey && ENEMY_2F_FALLBACK_ALIAS[unitKey];
          if (aliasKey) {
            custom = TSG.Assets.get('battle', aliasKey);
            spriteId = aliasKey.slice(0, -3);
          }
          if (!custom) {
            custom = TSG.Assets.get('battle', troopFallbackKey + '_2f');
            spriteId = troopFallbackKey;
          }
          if (!custom) {
            var troopSpriteKey = troopTypeStr === 'arc'
              ? 'huangjin_archer_2f'
              : ((troopTypeStr === 'inf' || troopTypeStr === 'nav') ? 'guanbing_2f' : 'enemy_general_2f');
            custom = TSG.Assets.get('battle', troopSpriteKey);
            spriteId = troopSpriteKey.slice(0, -3);
          }
        }
      }
      // 仅在六帧图尚未加载或缺少专属倒地图时，压低旧图作战败姿态。
      if(action==='down'){
        ctx.save();
        ctx.translate(0,(dy+Math.round(24*sc))*.5);
        ctx.scale(1,.5);
      }
      try {
        if (custom && ctx.drawImage) {
          var sz = Math.round(24 * sc);
          var cw = custom.naturalWidth || custom.width || sz;
          var ch = custom.naturalHeight || custom.height || sz;
          var frameCount = (ch > 0 && cw >= ch * 1.8) ? Math.max(2, Math.round(cw / ch)) : 1;
          var isTwoFrame = frameCount >= 2;
          var srcX = 0;
          var srcW = cw;
          var srcH = ch;
          var isAtk = false;
          if (isTwoFrame) {
            srcW = Math.floor(cw / frameCount);
            isAtk = (effPose === 'attack' || frame === 2 || frame === 'lunge' || frame === 'attack');
            var frameIdx = isAtk ? Math.min(frameCount - 1, 1) : 0;
            srcX = frameIdx * srcW;
            var anchor = battleAnchors[spriteId];
            if (anchor && srcW === srcH && srcH === (anchor[1] === 38 ? 40 : 48)) {
              var height = Math.round(sz * 0.8);
              var size = srcH * height / (anchor[1] - anchor[0]);
              var foot = isAtk && anchor[4] || anchor[1];
              var center = anchor[isAtk ? 3 : 2];
              var sideStr = flipX ? 'enemy' : 'ally';
              var effFlipA = (TSG.Assets && TSG.Assets.computeBattleFlipX) ? TSG.Assets.computeBattleFlipX(spriteId, sideStr) : !!flipX;
              dx += sz / 2 - (effFlipA ? srcW - center : center) * size / srcW;
              dy += sz - foot * size / srcH;
              sz = size;
            }
          }
          var renderSide = flipX ? 'enemy' : 'ally';
          var effectiveFlip = (TSG.Assets && TSG.Assets.computeBattleFlipX) ? TSG.Assets.computeBattleFlipX(spriteId, renderSide) : !!flipX;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          // Source-space masks follow the same mirror transform as the sprite.
          const bow=bowBodies[spriteId] && wType==='bow' && srcW===48 && srcH===48 && ctx.clip;
          const scholar=unitKey==='duyu' && spriteId==='luxun' && srcW===48 && ctx.clip;
          if (bow || scholar) {
            const crop = (left,top,right,bottom) => {
              const scale = sz / srcW;
              ctx.rect(Math.round(dx)+(effectiveFlip?srcW-right:left)*scale,dy+top*scale,
                (right-left)*scale,(bottom-top)*scale);
            };
            ctx.beginPath();
            if(scholar)crop(isAtk?21:22,0,48,48);
            else for(const strip of bowBodies[spriteId][isAtk?1:0])crop(...strip);
            ctx.clip();
          }
          if (effectiveFlip) {
            ctx.translate(Math.round(dx + sz), dy);
            ctx.scale(-1, 1);
            if (isTwoFrame) ctx.drawImage(custom, srcX, 0, srcW, srcH, 0, 0, sz, sz);
            else ctx.drawImage(custom, 0, 0, sz, sz);
          } else {
            if (isTwoFrame) ctx.drawImage(custom, srcX, 0, srcW, srcH, Math.round(dx), dy, sz, sz);
            else ctx.drawImage(custom, Math.round(dx), Math.round(dy), sz, sz);
          }
          ctx.restore();
          if (bow && !TSG.isMountedTroop(unit)) {
            const k=sz/srcW;
            const hand=battleAnchors[spriteId][isAtk?3:2];
            ctx.save();
            ctx.translate(Math.round(dx+(effectiveFlip?srcW-hand:hand)*k),Math.round(dy+31*k));
            ctx.scale(effectiveFlip?-1:1,1);
            this.drawBow(ctx,isAtk,0,0);
            ctx.restore();
          }
          if (TSG.Assets && TSG.Assets._drawStats) {
            TSG.Assets._drawStats.battle2fDraws++;
            TSG.Assets._drawStats.lastBattle2fId = unitKey + ':' + (isAtk ? 'attack' : 'idle');
          }
          return;
        }
        if (TSG.Assets && TSG.Assets._drawStats) {
          TSG.Assets._drawStats.battleFallbacks++;
        }
        var bespokeKey = unit && unit.id && (BESPOKE_BATTLE[unit.id] ? unit.id : BESPOKE_TEMPLATE_ALIAS[unit.id]);
        var bespoke = bespokeKey && BESPOKE_BATTLE[bespokeKey];
        if (bespoke) {
          var fIdx = 0;
          if (frame === 2 || frame === 'lunge' || frame === 'attack' || effPose === 'attack') fIdx = 2;
          else if (typeof frame === 'number' && !isNaN(frame)) fIdx = Math.abs(Math.floor(frame)) % 2;
          var bRows = bespoke[fIdx] || bespoke[0];
          var bPal = bespokeBattlePalette(unit, flash);
          blit(ctx, 'bt_sp_' + bespokeKey + '_' + (unit.id || bespokeKey) + '_' + fIdx + (flash ? '_f' : ''), bRows, bPal, dx, dy, sc, !!flipX);
          // 专属战斗精灵仅在突刺帧加一点克制的 1 像素刃尖微芒
          if (!flash && wType && (frame === 2 || frame === 'lunge' || effPose === 'attack')) {
            var glintPos = BESPOKE_LUNGE_GLINT[wType];
            if (glintPos) {
              var gx = flipX ? (23 - glintPos[0]) : glintPos[0];
              var gy = glintPos[1];
              var gSz = Math.max(1, Math.round(sc));
              ctx.save();
              ctx.imageSmoothingEnabled = false;
              ctx.fillStyle = getWeaponColor(wType);
              ctx.fillRect(Math.round(dx + gx * sc), Math.round(dy + gy * sc), gSz, gSz);
              ctx.restore();
            }
          }
          return;
        }
        var arch = this.getArchetype(unit);
        var isFallbackAtk = (frame === 2 || frame === 'lunge' || frame === 'attack' || effPose === 'attack');
        var fFallback = isFallbackAtk ? 1 : ((typeof frame === 'number' && !isNaN(frame)) ? (Math.abs(Math.floor(frame)) % 2) : 0);
        var key = arch + fFallback;
        var rows = BATTLE[key] || BATTLE.soldier0;
        var pal = unitPalette(unit || {}, flash);
        // 离线素材尚未加载时，双方也使用相同倍率与地面锚点。
        var atkShiftX = isFallbackAtk ? (flipX ? -1 : 1) * Math.round(sc * 2) : 0;
        var atkShiftY = 0;
        blit(ctx, 'bt_' + key + (flash ? '_f' : ''), rows, pal, dx + atkShiftX, dy + atkShiftY, sc, !!flipX);
        // Task 18.2 · 非 2f 预览兜底：叠加阵营肩甲/披风色带与主将冠缨，杜绝简陋素体 demo 感
        if (!flash && unit) {
          var fBandMap = {
            shu: '#3A6B4A', wei: '#354F73', wu: '#7D322E', jin: '#544075',
            yellow: '#8C6C26', dong: '#663455', yuan: '#7A6B38', qun: '#585249',
          };
          var uFac = unit.faction || (unit.id === 'huangjin' || unit.id === 'chengyuanzhi' || unit.id === 'dengmao' || unit.id === 'zhangjiao' ? 'yellow' : 'qun');
          var bandCol = fBandMap[uFac] || '#585249';
          var trimCol = '#C8A252';
          var bxF = Math.round(dx + atkShiftX);
          var byF = Math.round(dy + atkShiftY);
          var sF = Math.max(1, Math.round(sc));
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          // 披风/肩甲色带
          var capeX = flipX ? bxF + Math.round(16 * sc) : bxF + Math.round(4 * sc);
          ctx.fillStyle = bandCol;
          ctx.fillRect(capeX, byF + Math.round(10 * sc), Math.round(4 * sc), Math.round(9 * sc));
          ctx.fillStyle = trimCol;
          ctx.fillRect(bxF + Math.round(8 * sc), byF + Math.round(11 * sc), Math.round(8 * sc), sF);
          // 名将/Boss 冠缨标识
          if (unit.id && unit.id !== 'shanzei' && unit.id !== 'huangjin' && unit.id !== 'shuijun' && unit.id !== 'xiliang' && unit.id !== 'hubao' && unit.id !== 'jinbing' && unit.id !== 'jingbing') {
            ctx.fillStyle = trimCol;
            ctx.fillRect(bxF + Math.round(10 * sc), byF + Math.round(1 * sc), Math.round(4 * sc), Math.round(2 * sc));
            var plumeX = flipX ? bxF + Math.round(14 * sc) : bxF + Math.round(8 * sc);
            ctx.fillStyle = '#B83B2A';
            ctx.fillRect(plumeX, byF, Math.round(2 * sc), Math.round(3 * sc));
          }
          ctx.restore();
        }
        if (wType && WEAPON_OVERLAYS[wType]) {
          drawWeaponOverlay(ctx, wType, dx + atkShiftX, dy + atkShiftY, sc, frame, !!flipX, !!flash, effPose);
        }
      } finally {
        if(action==='down')ctx.restore();
      }
    },

    drawPortrait: function (ctx, unit, dx, dy, scale, opts) {
      var sc = scale || 1;
      var resolved = (TSG.Assets && typeof TSG.Assets.resolveSpeaker === 'function')
        ? TSG.Assets.resolveSpeaker(unit)
        : null;
      var isStr = (typeof unit === 'string');
      var unitObj = resolved || (isStr ? { id: unit } : (unit || {}));
      var id = unitObj.id || (isStr ? unit : '');
      if (id && TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') {
        id = TSG.Assets.resolveAssetId(id);
      }
      var o = opts || {};
      var sz = Math.round(24 * sc);

      if (!o.pixelOnly && id && TSG.Assets && typeof TSG.Assets.drawHDPortrait === 'function') {
        var hdOpts = {
          clip: o.clip !== undefined ? o.clip : true,
          radius: o.radius !== undefined ? o.radius : Math.max(2, Math.floor(sc * 1.5)),
          breath: o.breath,
          breathAmp: o.breathAmp,
          shakeX: o.shakeX,
          flipX: o.flipX,
          alpha: o.alpha,
          tintColor: o.tintColor,
          tintAlpha: o.tintAlpha,
        };
        var drewHD = TSG.Assets.drawHDPortrait(ctx, id, Math.round(dx), Math.round(dy), sz, sz, hdOpts);
        ctx.imageSmoothingEnabled = false;
        if (drewHD) {
          return true;
        }
      }

      var custom = id && TSG.Assets && typeof TSG.Assets.get === 'function'
        ? TSG.Assets.get('portraits', id)
        : null;
      if (custom && ctx.drawImage) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(custom, Math.round(dx), Math.round(dy), sz, sz);
        ctx.restore();
        ctx.imageSmoothingEnabled = false;
        return true;
      }
      var key = this.getPortraitKey(unitObj);
      var rows = PORTRAITS[key] || PORTRAITS.warrior;
      if (!rows || !rows.length) return false;
      var pal = unitPalette(unitObj, false);
      blit(ctx, 'pt_' + key, rows, pal, dx, dy, sc, false);
      ctx.imageSmoothingEnabled = false;
      return true;
    },
  };
})();
