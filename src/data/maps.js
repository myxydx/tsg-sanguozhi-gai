(function () {
  window.TSG = window.TSG || {};

  // 420 x 300 宏大九州大陆（9倍面积，含咽喉关隘封锁、盘山古道、8座补给村庄、28处据点、28处秘宝）
  var MAP_SCALE = 3;
  var MAP_W = 420;
  var MAP_H = 300;
  TSG.MAP_SCALE = MAP_SCALE;

  // Share the resolved roster without mutating town data or saved games.
  TSG.siegeRoster = function (town, state) {
    const owned = new Set([...(state.party || []), ...(state.reserves || [])].map(g => g.id));
    const relief = {lvbu:'guosi', guohuai:'caozhen', zhanghe:'weibu', dengai:'jinqi',
      zhonghui:'jinbing', zhangliao:'bingzhou', weiyan:'jingbing'};
    const rows=(town.garrison || []).map(entry=>{
      let id=entry.id;
      if (owned.has(id)) {
        id=relief[id] || ({wei:'weibu',jin:'jinbing',dong:'liangbu'})[town.defaultOwner] || 'jingbing';
        if (owned.has(id)) id=town.defaultOwner==='dong'?'liangbu':'weibu';
      }
      if (town.id==='jianye' && entry.id==='jinqi' && owned.has('dengai')) id='jinshui';
      let troopType=TSG.getTroopType(id);
      if(town.id==='chibi') troopType='nav';
      if(town.id==='guandu' && id==='zhanghe') troopType='cav';
      return {...entry,id,troopType};
    });
    if ((town.id==='xuzhou' && owned.has('zhangliao')) ||
        (town.id==='hanzhong' && owned.has('zhanghe'))) rows.push(rows.shift());
    return rows;
  };

  // 只分配本场原有兵额，招降仍按 createGeneral 的常规曲线生成。
  TSG.createSiegeEnemies = function(town,state) {
    const rows=TSG.siegeRoster(town,state);
    return rows.map(({id,lv,troopType},i)=>{
      const unit=TSG.createGeneral(id,lv);
      unit.troopType=troopType;
      if(town.id==='guandu' && id==='zhanghe'){
        // 袁军时期仍领原河北骑，沿用本关部曲属性，归队及后期使用本人模板。
        const horse=TSG.createGeneral('hebei',lv);
        for(const k of ['str','int','spd','equip','weapon','armor']) unit[k]=horse[k];
        unit.faction='yuan';
      }
      if(town.id==='hulao' && id==='zhangliao') unit.faction='dong';
      const seat=town.garrison[i];
      const source=seat.soldierModel || seat.id;
      const tpl = (TSG.GENERALS && TSG.GENERALS[source]) || (TSG.EXTRA_BATTLE_TEMPLATES && TSG.EXTRA_BATTLE_TEMPLATES[source]) || TSG.GENERALS.jingbing;
      let count=TSG.calcMaxSoldiers(tpl.baseSoldiers,tpl.soldierGrowth,seat.lv);
      if(town.id==='hulao' && i>0){
        // 陷阵营与并州、西凉各保留本部兵额。
        count=Math.round(unit.maxSoldiers*[1,.93,.88,1,.94][i]);
      }
      unit.soldiers=unit.maxSoldiers=count;
      return unit;
    });
  };

  TSG.TOWNS = {
    // ===== 区域1：幽州河北新手区（y < 63） =====
    taoyuan: {
      id: 'taoyuan', name: '桃园村', x: 324, y: 30, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 100, freeInn: true, recLv: 1,
      desc: '桃林掩映的宁静新手村，宿屋免费休整。',
      rumor: '村东林子里藏着干粮箱，往西去涿郡北侧也能捡到铁枪。记得先整备好六格军械，再研习阵法！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    zhuojun: {
      id: 'zhuojun', name: '涿郡', x: 288, y: 33, type: 'city', defaultOwner: 'shu',
      tier: 1, tax: 180, recLv: 1,
      desc: '北地义军集结之地，城中隐有白马名将踪迹。',
      rumor: '听说常山有位白袍少年叫赵云，若在「城池内政」备足礼金寻访或许能请得他出山。往东南渔阳村还有补给，南面清风寨是通往广宗的唯一关口！',
      hiddenGeneral: 'zhaoyun', hiddenCost: 260,
      preDialog: [], postDialog: [], garrison: [],
    },
    yuyang: {
      id: 'yuyang', name: '渔阳村', x: 348, y: 45, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 90, freeInn: true, recLv: 1,
      desc: '燕山脚下的猎户村落，可免费歇脚补给。',
      rumor: '村南山脚下似乎埋着一匹良驹的马具，仔细找找或许会有收获！未攻破清风寨前，燕山南坡无路可绕。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },

    // ===== 区域2：冀州广宗（y = 66..102，被清风寨封锁） =====
    qingfeng: {
      id: 'qingfeng', name: '清风寨', x: 276, y: 63, type: 'gate', defaultOwner: 'yellow',
      tier: 1, tax: 160, recLv: 3, bonusGold: 240,
      desc: '燕山南下唯一关口，黄巾先锋盘踞于此。',
      storyJoin: { id: 'jianyon', lv: 3 },
      preDialog: [
        { speaker: '邓茂', text: '哟？瞧这三人穿得跟赶集似的，竟也敢摸到爷爷的清风寨来！怎么，想用草鞋砸死我？' },
        { speaker: '程远志', text: '少废话！大贤良师说过，凡阻拦「黄天」者皆是腐汉走狗！今儿个拿你们三颗人头去广宗邀功！' },
        { speaker: '张飞', text: '嘿嘿，大哥二哥，他们居然先动嘴皮子。待俺一嗓子吼碎这破木栅！' },
        { speaker: '关羽', text: '《孙子》云：“避实而击虚。”贼众倚寨而守，左翼却薄。兄长，先从那里入手。' },
        { speaker: '刘备', text: '嗯……我们兵力不如对方，不能只靠「总攻」硬拼。先集中火力击破弱敌，若有人负伤就立刻用赤心计或丹药！' },
      ],
      postDialog: [
        { speaker: '简雍', text: '哎呀呀，差点被这群粗汉吓出冷汗！幸好玄德兄及时赶到，不然我这把老骨头都要交代在这寨子里了。' },
        { speaker: '张飞', text: '宪和先生？你怎么也在清风寨里？莫不是被他们抓来算账的？' },
        { speaker: '简雍', text: '话别说得那么难听嘛。我查访黄巾军粮饷，无意间从程远志身上摸出这封「黄天密信」——你们看这印记，不是普通符纸。' },
        { speaker: '刘备', text: '这……信封上沾着一股冰冷的焦烟气，里面夹着太平道密令的火漆残印……' },
        { speaker: '简雍', text: '不错。广宗城的张角近来戒备森严，连夜聚集冀州渠帅商议举事。玄德兄，我也随你们去走这一遭吧！' },
        { speaker: '系统', text: '燕山关口开启！谋士「简雍」加入队伍！' },
      ],
      garrison: [
        { id: 'chengyuanzhi', lv: 4 }, { id: 'dengmao', lv: 3 }, { id: 'shanzei', lv: 3 }, { id: 'shanzei', lv: 3 },
      ],
    },
    guangzong: {
      id: 'guangzong', name: '广宗', x: 228, y: 81, type: 'city', defaultOwner: 'yellow',
      tier: 1, tax: 220, recLv: 5, bonusGold: 340,
      desc: '张角起事据点，藏有「黄天残卷」。',
      rumor: '广宗往南只有黄河上的「汜水关」与「官渡」两座渡口，皆有重兵把守！',
      preDialog: [
        {speaker:'张角',text:'那年我背着药囊走了七个村。到第八个村，锅里煮的是榆树皮，仓门上贴着官府的封条。刘备，换你来，揭不揭？'},
        {speaker:'刘备',text:'揭。还得借秤来，当着全村的人分。'},
        {speaker:'张角',text:'好！明日县吏来拿你，乡亲们抄起锄头护你。你叫他们放下，还是跟你走？'},
        {speaker:'刘备',text:'我随县吏去。谁揭的封条，谁领罪。'},
        {speaker:'张角',text:'我也去过。等我出狱，作保的里正已经死了。他儿子就站在这面旗下。'},
        {speaker:'刘备',text:'……是备把这事想轻了。可昨夜东门有人背着老母想出城，你的人为何拦他？'},
        {speaker:'张角',text:'围城三月，走一个便少一个守垛口的。若开了门，城里几万口人，谁来保？'},
        {speaker:'刘备',text:'当年县吏也说，开仓便误了军粮。先生，你救下的人，几时成了你账上的兵额？'},
        {speaker:'张角',text:'……程远志，开东门，送老弱出去。余下愿守这座城的，随我上墙！'},
        {speaker:'刘备',text:'云长，给他们让出一条路。谁敢向出城的人放箭，军法从事。'},
      ],
      postDialog: [
        {speaker:'张角',text:'玄德，东门外……还有人等粥么？'},
        {speaker:'刘备',text:'有。你我两军的人，都在一口锅边。'},
        {speaker:'张角',text:'我起初想要的，也就这么一口锅。往后若是你守着仓门，别忘了今日的话。'},
        {speaker:'刘备',text:'宪和，取两本簿子来。一本记军粮，一本交给乡老。每日开仓，两边对数。'},
        {speaker:'关羽',text:'《孟子》有言，民为贵，社稷次之，君为轻。今日之约，羽亦为证。'},
      ],
      garrison: [
        { id: 'zhangjiao', lv: 4 }, { id: 'zhangbao', lv: 3 }, { id: 'zhangliang', lv: 3 },
        { id: 'chengyuanzhi', lv: 4 }, { id: 'dengmao', lv: 4 },
      ],
    },

    // ===== 黄河两处唯一桥头关隘（y = 108） =====
    sishui: {
      id: 'sishui', name: '汜水关', x: 186, y: 108, type: 'gate', defaultOwner: 'dong',
      tier: 1, tax: 220, recLv: 6, bonusGold: 360,
      desc: '黄河西渡咽喉，华雄携西凉铁骑把守。',
      preDialog: [
        { speaker: '华雄', text: '关外诸侯皆是酒囊饭袋！刚斩了两名号称骁将的草包，怎的又来几个不知死活的绿袍汉子？' },
        { speaker: '简雍', text: '主公瞧他麾下西凉铁骑甲胄森严，董卓确已将关西精锐悉数调至汜水关下！' },
        { speaker: '华雄', text: '哦？倒有几分眼力。相国重赏军功，今日便叫你们见识西凉猛将的威风！' },
        { speaker: '关羽', text: '恃勇轻仁之辈，岂能长久。玄德兄，酒且斟下，某去便来！' },
      ],
      postDialog: [
        { speaker: '华雄', text: '可恶……竟接连破我西凉铁骑阵势……终究敌不过你的青龙刀吗……' },
        { speaker: '张飞', text: '痛快！二哥那一刀真是绝了，连酒都没凉透呢！' },
        { speaker: '关羽', text: '且往东南陈留驿站补给。待粮车备好，随车西行，直抵虎牢关外。' },
        { speaker: '刘备', text: '全军先过桥去陈留驿站休整，整顿兵甲后再攻虎牢关。下一战，才是真正的硬仗。' },
      ],
      garrison: [
        { id: 'huaxiong', lv: 7 }, { id: 'guosi', lv: 6 }, { id: 'xiliang', lv: 6 }, { id: 'xiliang', lv: 6 },
      ],
    },
    guandu: {
      id: 'guandu', name: '官渡', x: 264, y: 108, type: 'gate', defaultOwner: 'yuan',
      tier: 2, tax: 280, recLv: 13, bonusGold: 520,
      desc: '黄河东渡要塞，袁绍拥河北重兵把守。',
      preDialog: [
        { speaker: '袁绍', text: '孤承四世三公之基，虎视冀青幽并四州，带甲十余万、连营数十里！刘玄德织席贩履之徒，也敢来问津黄河津渡？' },
        { speaker: '颜良', text: '主公何须多费口舌！河北上将颜良在此，白马之前谁能接我一刀，尽管出列！' },
        { speaker: '简雍', text: '主公，曹孟德曾评袁本初「志大而智小，色厉而胆薄，兵多而政令不一」。其鱼鳞阵锐在初锋，然主将若疑、粮心必涣。' },
        { speaker: '关羽', text: '（丹凤眼微阖）颜良、文丑皆河北壮士，惜乎所托非人。玄德兄，某先取其先锋锐气，再破官渡中军！' },
        { speaker: '刘备', text: '昔日在邺城，本初兄亦曾虚席相迎；奈何天下事「非惟天时，抑亦人谋」。三军稳守阵脚，莫令河北骄骑冲乱队列！' },
      ],
      postDialog: [
        { speaker: '袁绍', text: '（旗杆折断，面色灰败）……冀州十万雄师，竟折于区区义旅之手……莫非乌巢旧厄，真要重演在官渡不成……' },
        { speaker: '刘备', text: '本初兄，兵多而骄、贤者不用，虽据四州亦难固守。此番放你北归，望你莫再驱河北父老充作私争筹码。' },
        { speaker: '关羽', text: '白马之威犹在，今观官渡败阵，益知「济大事必以人为本」非虚言也。' },
        { speaker: '简雍', text: '主公，南阳急报刚至——曹仁虎豹骑已压境新野！隆中茅庐那位高吟《梁父》的先生，怕是正静候我军去叩竹扉了！' },
      ],
      garrison: [
        { id: 'yuanshao', lv: 14 }, { id: 'yanliang', lv: 13 }, { id: 'wenchou', lv: 13 }, { id: 'zhanghe', lv: 12, soldierModel: 'hebei' },
      ],
    },

    yecheng_v: {
      id: 'yecheng_v', name: '邺城驿', x: 252, y: 92, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 110, freeInn: true, recLv: 5,
      desc: '冀州南境官道驿站，可免费休整再渡黄河。',
      rumor: '往南过官渡便是中原腹地，往西则可循太行南麓直抵汜水关！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },

    // ===== 区域3：中原腹地（x = 138..372, y = 114..192） =====
    chenliu_v: {
      id: 'chenliu_v', name: '陈留驿站', x: 222, y: 138, type: 'village', defaultOwner: 'shu',
      tier: 1, tax: 140, freeInn: true, recLv: 7,
      desc: '中原官道上的义军驿站，提供免费休整与行军补给。',
      rumor: '西行的粮车正要出发，随车可到虎牢关外。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    xuzhou: {
      id: 'xuzhou', name: '徐州', x: 336, y: 138, type: 'city', defaultOwner: 'qun',
      tier: 2, tax: 290, recLv: 11, bonusGold: 480,
      desc: '东海重镇，徐州守军据城观望天下大势。',
      rumor: '东海礁石旁藏着「赤兔铁甲」，而河北邺城北岸似有一卷《太平要术》残卷的线索！',
      hiddenGeneral: 'taishici', hiddenCost: 340,
      preDialog: [
        { speaker: '陈宫', text: '玄德兄，我曾以为天下只有武力才能终结乱世，直到看见你一路不扰百姓、安置流民。' },
        { speaker: '张辽', text: '虽如此，我既受托守备徐州，便不会不战而降！玄德兄，请以真实本领说服我与公台！' },
        { speaker: '刘备', text: '好！刘备敬重文远将军与公台先生之义——全军列阵，堂堂正正一战！' },
        { speaker: '关羽', text: '张文远乃真丈夫，云长今日必全力以赴！' },
      ],
      postDialog: [
        { speaker: '张辽', text: '好一场酣畅淋漓的较量！玄德兄的仁义，非但存于口中，更见于三军法度！' },
        { speaker: '陈宫', text: '徐州东临沧海，粮仓丰足。愿交予玄德兄作为兴复汉室的东方根基。' },
        { speaker: '简雍', text: '（……东境既定，下一步便要留意中原许昌与南阳隆中的动向了。）' },
      ],
      garrison: [
        { id: 'zhangliao', lv: 12 }, { id: 'chengong', lv: 11 }, { id: 'zangba', lv: 10 }, { id: 'xuzubing', lv: 10 },
      ],
    },
    wancheng_v: {
      id: 'wancheng_v', name: '宛城村', x: 162, y: 152, type: 'village', defaultOwner: 'shu',
      tier: 2, tax: 120, freeInn: true, recLv: 10,
      desc: '南阳北门户村落，商旅云集，可免费休整。',
      rumor: '往东南经新野下襄阳，从渡口往西南便是隆中。虎牢关在西北。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    longzhong_v: {
      id: 'longzhong_v', name: '隆中茅庐', x: 181, y: 188, type: 'village', defaultOwner: 'shu',
      tier: 2, tax: 120, freeInn: true, recLv: 12,
      desc: '苍松翠竹环绕的草庐，传闻卧龙曾居于此。',
      rumor: '西北竹林里有一只秘匣。往东北走是襄阳渡，再向北就是新野。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    xinye: {
      id: 'xinye', name: '新野', x: 198, y: 171, type: 'city', defaultOwner: 'wei',
      tier: 2, tax: 280, recLv: 14, bonusGold: 520,
      desc: '卧龙隐居之邻，黑衣曹军突袭围城。',
      rumor: '隆中竹林的秘宝对军师大有裨益！往南逼近长江江夏渡口，东面赤壁北岸还藏着曹军「水寨暗道」迷宫。',
      storyJoin: { id: 'zhugeliang', lv: 14 },
      preDialog: [
        { speaker: '曹仁', text: '丞相有令，务必要在刘备接触卧龙之前封锁新野！此人谋略太深，绝不能放虎归山！' },
        { speaker: '刘备', text: '子孝将军，百姓何辜，要替你承受战火？让开城门吧！' },
        { speaker: '曹仁', text: '军令如山！休要多言，虎豹骑随我冲杀！' },
        { speaker: '张飞', text: '俺早就手痒了，今天定要把新野城门轰开！' },
      ],
      postDialog: [
        { speaker: '诸葛亮', text: '（轻摇羽扇，缓步出庐）久候了，刘使君。自桃园至新野，使君从未弃百姓于不顾——亮愿倾毕生所学，助使君逆天改命。' },
        { speaker: '刘备', text: '得先生相助，如鱼得水！只是天下争霸之局，究竟该如何破冰？' },
        { speaker: '诸葛亮', text: '亮观时势，三分之局已成雏形。今曹操势大、江东据险，唯有先取荆益根基，再图北定中原……' },
        { speaker: '系统', text: '绝世军师「诸葛亮」携天书残页正式加入队伍！' },
      ],
      garrison: [
        { id: 'caoren', lv: 15 }, { id: 'lidian', lv: 14 }, { id: 'hubao', lv: 14 }, { id: 'weibu', lv: 13 },
      ],
    },
    xuchang: {
      id: 'xuchang', name: '许昌', x: 270, y: 156, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 440, recLv: 28, bonusGold: 1000,
      desc: '中原王都，司马昭集结晋军精锐死守。',
      rumor: '许昌城防深厚，建议备足大赤心丹与凝神丹、稳住阵脚后再行决战！',
      hiddenGeneral: 'guojia', hiddenCost: 420,
      preDialog: [
        { speaker: '司马昭', text: '（指节轻叩魏晋禅代密诏，冷笑）蜀军将士，连年烽烟下来，天下人心早已倦了！史书说分久必合，合必归晋——你执着于汉祚虚名，徒苦百姓耳！' },
        { speaker: '姜维', text: '（长剑震鸣）司马昭！你口称止戈，却纵权臣专擅、挟兵权钳制百官！伯约宁可冒「玩众黩旅」之讥，亦不许公义蒙尘！' },
        { speaker: '诸葛亮', text: '伯约莫为闲言动怒。法统从不在哪一家姓氏，而在公道与苍生。邓艾、钟会分守左右，须先拆双翼，防司马昭折半转「锋矢」反扑。' },
        { speaker: '司马昭', text: '好个伶牙俐齿的麒麟儿！既然尔等不识大势，今日就在许昌王都，以魏晋精锐送旧汉彻底归土！' },
        { speaker: '刘备', text: '（远望巍峨宫阙，声音沉稳）备自涿郡一碗糙米走到今日，所求早已不是「刘氏天下」。谁肯开仓济民、不踏苍生，方配坐这王都！全军攻城！' },
      ],
      postDialog: [
        { speaker: '司马昭', text: '（单膝撑地，苦笑）……不为刘氏天下，不为野心权柄……原来我算尽魏晋人心，独漏了你们这群肯替苍生扛刀的蠢人……' },
        { speaker: '旁白', text: '许昌王都宫门洞开，挟天子令诸侯的百年阴云散去。然东天建业方向骤起一道漆黑光柱，如垂天墨幕撕裂江雾。' },
        { speaker: '诸葛亮', text: '司马炎已汇集晋室重兵据守建业行宫，结成严整大阵，欲一举吞并吴蜀、收归天下法统！' },
        { speaker: '关羽', text: '中原既平，许昌已复。大哥，再往前一步，便是桃园至今最后一程了。' },
        { speaker: '姜维', text: '旧史里的许昌与成都从无归路；这一回，请随维一鼓作气，直指建业！' },
      ],
      garrison: [
        { id: 'simashi', lv: 28 }, { id: 'simazhao', lv: 28 }, { id: 'dengai', lv: 27 },
        { id: 'zhonghui', lv: 27 }, { id: 'wenqin', lv: 26 },
      ],
    },

    // ===== 峡谷唯一关隘：虎牢关（x = 132，封锁司隶与关中） =====
    hulao: {
      id: 'hulao', name: '虎牢关', x: 132, y: 138, type: 'gate', defaultOwner: 'dong',
      tier: 2, tax: 250, recLv: 8, bonusGold: 420,
      desc: '司隶东门天险，不破此关无法西进洛阳！',
      preDialog: [
        { speaker: '吕布', text: '（方天画戟顿地，石裂数寸）酸枣关东十余万诸侯日日置酒高会，无一人敢出汜水半步。赤兔嘶了一整夜，倒只等来你们这三个不知天高地厚的。' },
        { speaker: '刘备', text: '温侯骁勇，举世无双。可你回头望一眼——董卓纵兵焚掠、驱民西迁，你当真甘心替这等残暴权臣做利刃？' },
        { speaker: '吕布', text: '（眼神微暗，继而冷哂）弱者才抱紧仁义取暖！这乱世里唯有膂力作主，谁拳头硬，谁说的便是王法！' },
        { speaker: '张飞', text: '拿百姓逞什么威风！有胆子，来接俺老张一矛！' },
        { speaker: '关羽', text: '大哥、三弟切勿单骑冒进。此人戟法凌厉，身后更有西凉铁骑，唯三人互为犄角、借虎牢山石之威，方能挫其无双连斩！吕布半血将转锋矢，受其锁定者务必防御。' },
      ],
      postDialog: [
        { speaker: '吕布', text: '（勒住喷吐白沫的赤兔，喘息冷哼）……以三敌一犹能咬住我的画戟，勉强算你们够格让温侯记住名字。' },
        { speaker: '吕布', text: '想追讨董卓？往西去洛阳吧。义父昨夜癫狂大笑，手握兵符嘶喊「天命在我」……刘备，别死在火海里，改日我还得赢回来！' },
        { speaker: '简雍', text: '奇怪，西凉诸将多失本性，这吕奉先虽傲戾，眼神深处竟还留着几分清醒……只是主公，洛阳方向已被焦烟染红了！' },
        { speaker: '刘备', text: '（紧握剑柄，凝望西天火光）拳头硬能压一时，压不住千秋人心。全军整备，趁黑烟未尽，直扑旧都洛阳！' },
      ],
      garrison: [
        { id: 'lvbu', lv: 9 }, { id: 'gaoshun', lv: 8 }, { id: 'zhangliao', lv: 8 }, { id: 'bingzhou', lv: 8 }, { id: 'xiliang', lv: 8 },
      ],
    },

    // ===== 区域4：司隶洛阳与关中（x = 102..129） =====
    luoyang: {
      id: 'luoyang', name: '洛阳', x: 114, y: 138, type: 'city', defaultOwner: 'dong',
      tier: 2, tax: 320, recLv: 10, bonusGold: 480,
      desc: '东汉旧都，董卓挟兵焚掠之地。',
      rumor: '洛阳西侧废墟闪烁微光，王允遗落的「七星宝刀」正藏在那里！',
      hiddenGeneral: 'machao', hiddenCost: 360,
      preDialog: [
        { speaker: '董卓', text: '（脚踏焦黑宫砖，双目赤红如炭）二百年太学碑林烧作灰又怎样？宗庙沦为狐兔窝又怎样！握住西凉重兵，四海九卿都要伏在咱脚下发抖！' },
        { speaker: '刘备', text: '董仲颖！昔日你镇守西凉亦曾捍卫边关，何以得志之后反将天下帝都化作炼狱，驱百万黎元赴西迁死路？' },
        { speaker: '吕布', text: '（横戟挡在焦烟之中，声冷如铁）别问了。义父早就听不见人话，唯有方天画戟认得是非。来吧，让我看看你们能突破此关否！' },
        { speaker: '关羽', text: '西凉守军严阵以待，西凉骑兵在吕布身侧护驾。若先断其密道粮仓，其势必衰；今城关燥烈，宜以烈火断其前锋！' },
        { speaker: '张飞', text: '大哥，巷子里还有人喊救命！俺去撞开坊门，你去追董卓！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '董卓仓皇西遁，洛阳城头重竖义旗，焦黑残垣与折断石灯间终于迎回一丝安宁。' },
        { speaker: '刘备', text: '（俯身扶起一尊倒塌石灯，掌心微颤）……宫阙焚毁可择木重营，可失散的衣冠与死去的百姓，再也唤不回来了。' },
        { speaker: '简雍', text: '史家说「济大事必以人为本」。主公既常怀愧意，便不会步董卓后尘。只是方才烟尘散尽时，一道黑影似乎逃向了东面徐州与南阳……' },
        { speaker: '关羽', text: '旧都既定，切莫沉溺悲愤。即刻救治流民、严申军纪——唯有如此，三军所向方得人心归附。' },
      ],
      garrison: [
        { id: 'dongzhuo', lv: 12 }, { id: 'lvbu', lv: 11 }, { id: 'lijue', lv: 11 }, { id: 'jiaxu', lv: 10 }, { id: 'xiliang', lv: 10 },
      ],
    },
    changan: {
      id: 'changan', name: '长安', x: 114, y: 81, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 390, recLv: 26, bonusGold: 900,
      desc: '西京古都，司马氏已改旗易帜囤积禁卫。',
      rumor: '关中北侧古道旁有秦汉古匣，传闻藏有「龙鳞圣铠」与「孙子兵法」！下城后可东出函谷直取许昌。',
      preDialog: [
        { speaker: '邓艾', text: '蜀军竟真能突破五丈原……可惜守军精锐尽出，长安高城绝非野战可比！' },
        { speaker: '钟会', text: '姜维，你本是凉州俊杰，何必陪着一个垂老的旧梦耗尽一生？归顺朝廷，关中兵权分你一半！' },
        { speaker: '姜维', text: '（长剑斜指西京城楼，目光澄明）伯约幼读圣贤书，只知「受人之托，忠人之事」。丞相与陛下信我如手足，我岂会为一己富贵背弃初心！' },
        { speaker: '诸葛亮', text: '（轻叹一声，羽扇指向城墙暗门）邓士载善出奇兵，诸位须防其侧翼偷袭——伯约，今日西京便交给你领前锋！' },
      ],
      postDialog: [
        { speaker: '邓艾', text: '竟被姜维识破了我的迂回之计……果然是卧龙亲传。也罢，长安城，归还你们了。' },
        { speaker: '旁白', text: '汉家旌旗时隔数十年重登长安城头，白发老卒跪伏于朱雀大街失声痛哭。' },
        { speaker: '刘备', text: '（轻扶老卒起身，眼眶微热）先生，伯约……我们真的走回长安了。' },
        { speaker: '诸葛亮', text: '陛下，许昌尚有司马昭重兵盘踞。稍作休整，便去完成这最后两步吧！' },
      ],
      garrison: [
        { id: 'simazhao', lv: 20 }, { id: 'guohuai', lv: 20 }, { id: 'chentai', lv: 20 },
        { id: 'dengai', lv: 20 }, { id: 'zhonghui', lv: 20 },
      ],
    },

    // ===== 长江两处唯一桥头关隘（y = 198） =====
    jiangxia: {
      id: 'jiangxia', name: '江夏', x: 216, y: 198, type: 'gate', defaultOwner: 'wei',
      tier: 2, tax: 300, recLv: 16, bonusGold: 560,
      desc: '长江中游唯一水关，蔡瑁扼守渡口。',
      rumor: '听说赤壁水寨北岸（东侧江湾）藏着一处「赤壁水寨暗道」迷宫，若先破暗道可削弱水寨守军！',
      preDialog: [
        { speaker: '蔡瑁', text: '长江天险岂容旱鸭子跨越！水军放箭，把他们拦在北岸！' },
        { speaker: '诸葛亮', text: '蔡都督久习水战，却不知兵贵神速。主公，先夺江夏渡口，赤壁的东风便要到了！' },
        { speaker: '张飞', text: '管什么风不风，俺先踩平这群水鬼！' },
      ],
      postDialog: [
        { speaker: '诸葛亮', text: '江夏渡口已开！主公请看江面——东南风起，云雾聚散，便是赤壁火烧连环船之夜！' },
        { speaker: '关羽', text: '赤壁一战关乎天下三分。众将士，今夜务必随军师号令行事！' },
      ],
      garrison: [
        { id: 'caimao', lv: 18 }, { id: 'wenpin', lv: 18 }, { id: 'weinu', lv: 17 }, { id: 'weishui', lv: 17 }, { id: 'weishui', lv: 17 },
      ],
    },
    chibi: {
      id: 'chibi', name: '赤壁水寨', x: 282, y: 198, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 320, recLv: 17, bonusGold: 620,
      desc: '长江东段铁索连舟决战之地，烈火与巨浪交织。',
      hiddenGeneral: 'zhouyu', hiddenCost: 380,
      preDialog: [
        { speaker: '夏侯渊', text: '（指尖拂过铁索寒环，冷笑）北军虽舍鞍马而仗舟楫，却已铁索连舟稳如平地！诸葛亮，你还有甚奇策敢犯江心水寨？' },
        { speaker: '夏侯惇', text: '少跟他嚼舌根！曹公携十余万众南下，今日便教孙刘联军明白，螳臂当车是何下场！' },
        { speaker: '诸葛亮', text: '（羽扇轻指江雾）北军疾疫暗生而连船成锁，正犯兵家大忌。此战兼得江水地利，若已破北岸暗道松其铁锚，水计一发便可令其严整阵脚尽松！' },
        { speaker: '关羽', text: '火烈风猛，往船如箭——诚然快意。然夏侯兄弟皆曹公股肱，阵稳心齐，切不可因一时顺风轻敌冒进。' },
        { speaker: '刘备', text: '（默望滔滔江面）……兵犹火也，不戢自焚。此战不为夸耀奇谋，唯愿早定乾坤、少伤北地士卒性命！全军登舟，进击！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '赤焰骤起，飞埃绝烂，铁索连环顷刻化作漫江星火。古今鼎峙之局，自此一夜而定。' },
        { speaker: '诸葛亮', text: '「折戟沉沙铁未消」——主公，曹军北退，然江东周公瑾亦非甘居人下之辈，荆益之局方才拉开帷幕。' },
        { speaker: '刘备', text: '（目送江水吞没余烬，声音低沉）周郎之才、北卒之骨，皆随这一炬化灰。我们既承此胜，更不能负了九州生灵。' },
        { speaker: '诸葛亮', text: '亮察看敌军溃散文书——西川益州门户松动，正是平定荆州、西图天府之良机！' },
      ],
      garrison: [
        { id: 'xiahouyuan', lv: 19 }, { id: 'xiahoudun', lv: 18 }, { id: 'yujin', lv: 17, soldierModel: 'hubao' }, { id: 'weishui', lv: 17 }, { id: 'weishui', lv: 17 },
      ],
    },

    // ===== 区域5：荆楚与江东（y > 201, x > 100） =====
    xiangyang_v: {
      id: 'xiangyang_v', name: '襄阳渡', x: 193, y: 185, type: 'village', defaultOwner: 'shu',
      tier: 2, tax: 130, freeInn: true, recLv: 18,
      desc: '汉水江畔的义军渡村，可免费休整补给。',
      rumor: '卧龙的草庐在渡口西南。若要过江，须往东南走江夏。',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    chaisang_v: {
      id: 'chaisang_v', name: '柴桑村', x: 308, y: 226, type: 'village', defaultOwner: 'shu',
      tier: 3, tax: 150, freeInn: true, recLv: 26,
      desc: '鄱阳湖北岸的渔村驿站，可免费歇脚整备。',
      rumor: '往东便是太湖与建业·归晋行宫，切记备足赤心丹与招魂丹！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    jingzhou: {
      id: 'jingzhou', name: '荆州', x: 168, y: 234, type: 'city', defaultOwner: 'qun',
      tier: 2, tax: 320, recLv: 19, bonusGold: 640,
      desc: '九省通衢之地，老将黄忠镇守城垣。',
      rumor: '城西南的荆州古道曾有名驹「的卢」出没！取下荆州后，便可沿白帝渡口西进巴蜀。',
      preDialog: [
        { speaker: '黄忠', text: '来将何人？老夫虽须发皆白，手中这柄大刀与宝弓，还没到挂上墙的时候！' },
        { speaker: '关羽', text: '久闻老将军忠勇冠绝荆楚。玄德兄素仰贤名，何苦替暗影潜伏之地死守？' },
        { speaker: '黄忠', text: '（抚须朗笑）呵呵，话虽如此，若未曾堂堂正正交手一场，汉升岂能随便降人？放马过来吧！' },
        { speaker: '刘备', text: '敬重老将军风骨！云长、翼德，今日须以礼相待，全力施为！' },
      ],
      postDialog: [
        { speaker: '黄忠', text: '痛快！老夫这把年纪，还能遇上如此仁义之师与痛快对手，真是三生有幸！' },
        { speaker: '诸葛亮', text: '荆州九郡既平，便是我军进取西川的根基。然而益州地势险峻、蜀道难行，入蜀前务必整肃粮械。' },
        { speaker: '刘备', text: '既如此，先赴西面「白帝渡口」补给兵甲，再踏蜀道！' },
      ],
      garrison: [
        { id: 'huangzhong', lv: 19 }, { id: 'weiyan', lv: 18, soldierModel: 'jingbing' }, { id: 'jingbing', lv: 18 }, { id: 'jingshui', lv: 18 },
      ],
    },
    baidi_v: {
      id: 'baidi_v', name: '白帝渡口', x: 114, y: 234, type: 'village', defaultOwner: 'shu',
      tier: 3, tax: 160, freeInn: true, recLv: 19,
      desc: '三峡入蜀前的最后补给渡口，宿屋免费休整。',
      rumor: '西进成都的山谷深埋着「丈八蛇矛」，北上汉中前则有一处「剑阁古栈道」迷宫，切记查探！',
      hiddenGeneral: null, hiddenCost: 0,
      preDialog: [], postDialog: [], garrison: [],
    },
    jianye: {
      id: 'jianye', name: '建业·归晋行宫', x: 336, y: 234, type: 'city', defaultOwner: 'jin',
      tier: 3, tax: 480, recLv: 31, bonusGold: 1500,
      desc: '终章圣地！攻破建业石头城、迎战司马炎晋军。',
      rumor: '建业城西南隐有「建业水府旧库」，若能先破外围守将杜预，最终决战必能省力不少！',
      hiddenGeneral: 'ganning', hiddenCost: 380,
      preDialog: [
        { speaker: '司马炎', text: '（玄冕垂旒，立于建业石头城前）太康元年，「千寻铁锁沉江底，一片降旛出石头」。朕已遣杜预、王濬、羊祜、陆抗诸将列阵江表，尔等犹欲逆势而行么？' },
        { speaker: '诸葛亮', text: '洛阳既复，成都既安。晋主，天下争战已近百载——以铁锁高墙困守一隅，岂能算作真正的太平？' },
        { speaker: '杜预', text: '势如破竹之局已成，王濬楼船封江、羊祜旧部稳守——今日便以堂堂王师分个高下！' },
        { speaker: '姜维', text: '若生民只剩顺从与沉默，那便不是诸葛丞相与先主追寻的黎明！今日便让正朔归于人心！' },
        { speaker: '刘备', text: '（回望身后诸将，朗声微笑）从一村桃花到万家灯火——这一战不争姓氏，只护人间永不再灭的微光！全军，进攻！' },
      ],
      postDialog: [
        { speaker: '司马炎', text: '（放下符印，长叹一声）……原来真正令九州归心的，从来不是权柄与杀伐……竟是众生走过长夜仍不熄灭的善意吗……' },
        { speaker: '旁白', text: '清风掠过长江浩渺江面，降幡高悬石城之下，金陵战火就此歇止。' },
        { speaker: '诸葛亮', text: '（羽扇轻垂，望向破晓东天）陛下……星象清朗如洗。乱世执念已歇，亮终于能安心重拟劝农疏与蒙学课本了。' },
        { speaker: '姜维', text: '丞相曾言五丈原星火不熄，便有人代汉家守望黎明。旧史太冷，而这一回——春天真的到了。' },
        { speaker: '刘备', text: '（缓步走下石阶，目光掠过每一张熟悉面孔）解甲归耕，开仓济民。这盛世从来不是我刘备一人之功，而是所有并肩走到天明之人的归宿。' },
        { speaker: '旁白', text: '太康元年春，涿郡桃树复开。自桃园一碗酒始，至建业万家灯终——一段本该悲壮落幕的三国长歌，于人间烟火里写就了新章。' },
      ],
      garrison: [
        { id: 'simayan', lv: 32 }, { id: 'duyu', lv: 30 }, { id: 'wangjun', lv: 29 },
        { id: 'yanghu', lv: 29 }, { id: 'lukang', lv: 29 },
      ],
    },

    // ===== 区域6：巴蜀西川与秦岭北伐（x < 96） =====
    chengdu: {
      id: 'chengdu', name: '成都', x: 54, y: 234, type: 'city', defaultOwner: 'qun',
      tier: 3, tax: 380, recLv: 20, bonusGold: 720,
      desc: '益州天府之国，西南沃野千里、咽喉要冲。',
      rumor: '巴蜀西南山坳埋着绝世神兵「丈八蛇矛」；北上汉中前记得查探「剑阁古栈道」迷宫！',
      hiddenGeneral: 'weiyan', hiddenCost: 380,
      preDialog: [
        { speaker: '张任', text: '（立于大城少城之前，神色如霜）老臣寒门出身，蒙益州厚遇，只知「终不复事二主」！刘使君虽有仁名，然军临城下，休怪张任以死相拒！' },
        { speaker: '刘备', text: '（默望两江七桥烟雨，语带愧色）备与刘季玉同为汉室宗亲，今日入川实非私图。然北有曹军压境、西蜀政令渐弛，若不早定巴蜀，天府危矣！' },
        { speaker: '诸葛亮', text: '巴蜀沃野千里，实为天府之土。然张任列「方圆」坚阵固守，宜以破甲兼城关火计徐图，切忌纵兵惊扰城内父老。' },
        { speaker: '张任', text: '若天命果在使君之仁，便先踏过益州烈士这一道关！全军死守，寸步不退！' },
        { speaker: '关羽', text: '此人忠节不贰，堪比古之烈士。三军记牢：胜负归于阵前，入城秋毫无犯！' },
      ],
      postDialog: [
        { speaker: '张任', text: '（拄枪单膝跪地，望见街巷安堵）……城破之日竟无一兵掠民，先开府库而还谷帛……也许，益州百姓真能得遇明主……' },
        { speaker: '旁白', text: '蜀军入城秋毫无犯，开府库赈济百姓，益州军民闻之纷纷归心。' },
        { speaker: '诸葛亮', text: '已依约尽取库中金银劳军而还谷帛于民，再明科法以节民力。入主蜀川非为偏安，乃为九州守住一处尚存礼义的灯火之地。' },
        { speaker: '刘备', text: '益州既定，接下来便是北上汉中定军山——莫教魏晋铁骑顺褒斜古道叩问巴蜀！' },
      ],
      garrison: [
        { id: 'zhangren', lv: 19 }, { id: 'wuyi', lv: 18 }, { id: 'huangquan', lv: 17 }, { id: 'shuqi', lv: 18 }, { id: 'shunu', lv: 17 },
      ],
    },
    hanzhong: {
      id: 'hanzhong', name: '汉中', x: 54, y: 168, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 340, recLv: 22, bonusGold: 760,
      desc: '巴蜀北大门，曹操亲率曹彰、徐晃、张郃、郭淮重兵把守。',
      rumor: '汉中南方的「剑阁古栈道」藏有魏军粮站；破关后北伐先锋将在祁山遭遇曹真与天水姜维。',
      preDialog: [
        { speaker: '曹操', text: '（策马立于阳平关高岗，遥望定军山云雾）刘备竟敢与孤争汉中！诸将听令——稳守山谷高地，绝不让蜀军越过褒斜半步！' },
        { speaker: '张郃', text: '诺！汉中北接秦陇、南控巴蜀，乃益州咽喉。末将与徐公明互为犄角，必令蜀军寸步难行！' },
        { speaker: '黄忠', text: '（横刀拉弓，豪气干云）鬓角添几根霜丝算个啥！今日定军山金鼓振天，老夫便要替主公踹开这扇北伐大门，叫曹孟德见识汉升手段！' },
        { speaker: '诸葛亮', text: '此地山地险峻，落石之计可增威两成；若先断「剑阁古栈道」魏军粮草，汉中之固不攻已裂三分。' },
        { speaker: '赵云', text: '汉升将军锐气冠绝三军，云愿领亲骑护住左右翼，防曹彰、郭淮迂回奇袭。' },
      ],
      postDialog: [
        { speaker: '张郃', text: '（收兵急退，惊叹回望）……老将推锋必进，竟令我军铁壁亦生隙缝……郭淮，暂敛兵锋，退保祁山大营！' },
        { speaker: '黄忠', text: '（纵声大笑，抹去鬓汗）痛快！欢声动谷，一战扬威！主公，往后出祁山、收陇右，可就看年轻俊杰的本事喽！' },
        { speaker: '诸葛亮', text: '定军山既定，汉室威仪再振。只是前方祁山大营驻有一名天水青年——史家他日必赞其「忠勤时事，思虑精密」，万不可轻视。' },
        { speaker: '刘备', text: '（凝望北地关山）旧识虽渐凋零，然贤才代兴，此志不绝。全军整备，进军祁山，会一会那位麒麟儿！' },
      ],
      garrison: [
        { id: 'caocao', lv: 13 }, { id: 'caozhang', lv: 13 }, { id: 'xuhuang', lv: 13 },
        { id: 'zhanghe', lv: 13 }, { id: 'guohuai', lv: 13 },
      ],
    },
    qishan: {
      id: 'qishan', name: '祁山大营', x: 54, y: 120, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 340, recLv: 23, bonusGold: 800,
      desc: '北伐前沿重镇，曹真统领郭淮、张郃、费曜、戴陵重兵把守，天水姜维亦于阵后观局。',
      rumor: '北渡黄河后，五丈原西南侧隐有一处古道营垒，破其伏兵可助大军稳守渭滨！',
      storyJoin: { id: 'jiangwei', lv: 23 },
      preDialog: [
        { speaker: '曹真', text: '（按剑立于祁山大营辕门）诸葛亮屡出陇右，真已调五路精兵齐至！今日必叫蜀军有来无回！' },
        { speaker: '郭淮', text: '大将军放心，天水姜维亦被疑忌暂留后营，我等稳守祁山营门，蜀军粮尽自退！' },
        { speaker: '诸葛亮', text: '（羽扇轻挥，遥望敌阵）曹子丹虽严密布防，然魏廷猜忌凉州旧部，天水姜伯约已有离心之象。先破其五将联营，再收麒麟之才！' },
        { speaker: '赵云', text: '末将愿为前锋，直破祁山主阵！' },
      ],
      postDialog: [
        { speaker: '姜维', text: '（自后营快马驰出，望着地上碎裂的魏军密札，脸色剧变）曹真与魏廷果真早有弃守天水之令，还疑我通蜀！' },
        { speaker: '诸葛亮', text: '伯约，亮自出茅庐以来，一直担心后继无人。今日见你忠贞敏悟，如得平生知己。你可愿随亮走这一遭，护住九州的春天？' },
        { speaker: '姜维', text: '（郑重收剑，单膝跪地）……天水姜维，愿追随丞相，此生绝不负这份托付！' },
        { speaker: '系统', text: '麒麟儿「姜维」归附加入队伍！' },
      ],
      garrison: [
        { id: 'caozhen', lv: 22 }, { id: 'guohuai', lv: 21 }, { id: 'zhanghe', lv: 21 },
        { id: 'feiyao', lv: 20 }, { id: 'dailing', lv: 20 },
      ],
    },
    wuzhang: {
      id: 'wuzhang', name: '五丈原', x: 72, y: 81, type: 'gate', defaultOwner: 'wei',
      tier: 3, tax: 360, recLv: 25, bonusGold: 860,
      desc: '渭滨对峙决战之地，司马懿列阵阻截。',
      rumor: '五丈原西南的「五丈原古营」藏有精良兵甲「麒麟宝剑」与「鹤氅战袍」！',
      preDialog: [
        { speaker: '司马懿', text: '（按剑望渭南秋风，眼神深如寒渊）孔明，你罚二十以上皆亲览，食不至数升。今吾携司马师、司马昭、郭淮、孙礼深沟高垒，蜀道粮运难继——何不退回剑阁？' },
        { speaker: '诸葛亮', text: '（咳血拭袖，仍静坐灯台前）仲达善料生死、精于隐忍，却终究不懂《后出师表》一句：「鞠躬尽力，死而后已。」成败利钝，岂能阻臣寸心？' },
        { speaker: '姜维', text: '（横剑护于帐门，声若金铁）渭滨耕者杂于民居，百姓安堵无私！有维与诸将护阵，纵使秋风再烈，也绝不退半步！' },
        { speaker: '王平', text: '（肃立帐前，沉声抱拳）无当飞军已整肃完毕，愿死守渭南营垒，绝不让司马氏越雷池一步！' },
      ],
      postDialog: [
        { speaker: '旁白', text: '秋风掠过渭南百里山原，黎明终至，整肃的蜀营旌旗在晨光中猎猎舒展。' },
        { speaker: '司马懿', text: '（勒马久立，望尽整肃蜀营，长叹）……「天下奇才也」！能料生却难料人心不死——孔明，这一局，终究是仲达输了。' },
        { speaker: '姜维', text: '（眼眶微热，单膝报捷）丞相！天亮了！司马氏全线退往长安，咱们……终于亲眼守到渭水黎明了！' },
        { speaker: '诸葛亮', text: '（深吸清晨寒气，唇角泛起释然淡笑）灯火未熄，志业未绝。陛下、伯约——整肃军容，随亮踏入久违的关中长安！' },
      ],
      garrison: [
        { id: 'simayi', lv: 26 }, { id: 'simashi', lv: 25 }, { id: 'simazhao', lv: 24 },
        { id: 'guohuai', lv: 24 }, { id: 'sunli', lv: 24 },
      ],
    },
  };

  // 后三城可以任意次序挑战，战报不预判结局或下一座目标城。
  TSG.LATE_SIEGE_REPORTS = {
    changan: [
      {speaker:'旁白',text:'渭桥上的火把一支接一支亮了起来。老卒捧起一把城头的土，久久没有开口。'},
      {speaker:'军吏',text:'城中粮仓已封存清点，先拨一批米给城外流民吧。'}
    ],
    xuchang: [
      {speaker:'旁白',text:'许昌城门大开，百姓从窄巷中探出头来。最后一辆粮车也过了吊桥。'},
      {speaker:'军吏',text:'各营已奉令撤出民宅，伤兵都安置在驿馆了。'}
    ],
    jianye: [
      {speaker:'旁白',text:'江上战鼓渐歇，石头城下，几只渔船试探着划出了芦苇荡。'},
      {speaker:'渡卒',text:'渡口的铁索拆了。明日一早，我去接对岸的乡亲回家。'}
    ]
  };

  // 野外宝箱与隐藏神兵（28处，覆盖全6格装备与六大区域）
  TSG.TREASURES = [
    // 区域1：幽州新手区（无需破关即可寻得）
    { id: 't_ty_gold', x: 336, y: 24, name: '桃园军资箱', gold: 220, itemId: 'chixindan', hidden: false },
    { id: 't_zj_blade', x: 297, y: 18, name: '北地兵器箱', gold: 0, itemId: 'tieqiang', hidden: false },
    { id: 't_yy_mount', x: 357, y: 48, name: '渔阳马具箱', gold: 120, itemId: 'zaohongma', hidden: false },
    { id: 't_yz_herb', x: 312, y: 44, name: '燕林补给箱', gold: 160, itemId: 'zhifudan', hidden: false },
    // 区域2：冀州广宗
    { id: 't_gz_scroll', x: 210, y: 78, name: '黄巾秘宝', gold: 300, itemId: 'zhaoxiangling', hidden: false },
    { id: 't_gz_book', x: 252, y: 93, name: '黄巾残卷秘匣', gold: 180, itemId: 'taiping', hidden: true },
    { id: 't_gz_west', x: 174, y: 84, name: '太行谷底密箱', gold: 240, itemId: 'chixindan', hidden: false },
    // 区域3：中原腹地
    { id: 't_cl_shield', x: 234, y: 147, name: '陈留军械箱', gold: 200, itemId: 'tiedun', hidden: false },
    { id: 't_gd_gold', x: 282, y: 123, name: '官渡粮草箱', gold: 450, itemId: 'zhifudan', hidden: false },
    { id: 't_xz_chitu', x: 360, y: 141, name: '东海礁石秘宝', gold: 250, itemId: 'chitu_armor', hidden: true },
    { id: 't_xz_helm', x: 342, y: 123, name: '徐州古墓神冠', gold: 200, itemId: 'fengchikui', hidden: true },
    { id: 't_xy_yuyu', x: 177, y: 184, name: '隆中竹林秘匣', gold: 200, itemId: 'yuyushan', hidden: true },
    { id: 't_xy_qn', x: 186, y: 156, name: '华佗遗留青囊', gold: 150, itemId: 'qingnang', hidden: true },
    { id: 't_xc_shield', x: 294, y: 165, name: '许昌禁卫宝盾', gold: 400, itemId: 'xuantiedun', hidden: true },
    { id: 't_zy_plain', x: 312, y: 126, name: '淮北商队遗箱', gold: 380, itemId: 'zhaohundan', hidden: false },
    { id: 't_wc_grove', x: 152, y: 132, name: '宛城林间暗匣', gold: 280, itemId: 'pojiashi', hidden: false },
    // 区域4：司隶洛阳与关中
    { id: 't_ly_qixing', x: 108, y: 156, name: '洛阳废墟微光', gold: 250, itemId: 'qixingbao', hidden: true },
    { id: 't_ca_longlin', x: 108, y: 72, name: '关中秦汉旧匣', gold: 400, itemId: 'longlindun', hidden: true },
    { id: 't_ca_sunzi', x: 120, y: 93, name: '函谷石壁圣书', gold: 300, itemId: 'sunzi', hidden: true },
    { id: 't_ca_west', x: 106, y: 118, name: '渭水古渡宝箱', gold: 320, itemId: 'zhifengfu', hidden: false },
    // 区域5：荆楚与江东
    { id: 't_cb_gold', x: 294, y: 222, name: '赤壁沉船宝藏', gold: 650, itemId: 'gangdao', hidden: false },
    { id: 't_jz_dilu', x: 156, y: 249, name: '荆州古道名驹', gold: 200, itemId: 'dilu', hidden: true },
    { id: 't_jy_chitu', x: 354, y: 246, name: '江东神驹秘厩', gold: 300, itemId: 'chitu', hidden: true },
    { id: 't_dt_pen', x: 228, y: 242, name: '洞庭水泽宝匣', gold: 420, itemId: 'yanmudan', hidden: false },
    { id: 't_py_isle', x: 278, y: 254, name: '鄱阳古岸秘箱', gold: 520, itemId: 'tishenmuren', hidden: true },
    // 区域6：巴蜀西川与北伐
    { id: 't_cd_shemao', x: 33, y: 246, name: '巴蜀古冢神兵', gold: 300, itemId: 'zhangbashemao', hidden: true },
    { id: 't_hz_bribe', x: 72, y: 174, name: '定军山密箱', gold: 500, itemId: 'zhaoxiangling', hidden: false },
    { id: 't_qs_valley', x: 36, y: 132, name: '陇右秘谷军资', gold: 480, itemId: 'zhifudan', hidden: false },
  ];

  TSG.getTreasureAt = function (x, y) {
    for (var i = 0; i < TSG.TREASURES.length; i++) {
      var tr = TSG.TREASURES[i];
      if (tr.x === x && tr.y === y) return tr;
    }
    return null;
  };

  // P3-2 · 五区域"古舆图"分区表
  TSG.MAP_REGIONS = {
    north: { id: 'north', name: '北疆', label: '幽/冀' },
    central: { id: 'central', name: '中原', label: '司/豫/徐' },
    jingchu: { id: 'jingchu', name: '荆楚', label: '荆' },
    bashu: { id: 'bashu', name: '巴蜀', label: '益/汉中' },
    jiangdong: { id: 'jiangdong', name: '江东', label: '扬' },
  };

  TSG.getMapRegion = function (mx, my) {
    var nx = mx / (TSG.MAP_WIDTH || MAP_W);
    var ny = my / (TSG.MAP_HEIGHT || MAP_H);
    if (nx <= 0.24) return 'bashu';
    if (ny <= 0.34 && nx >= 0.315) return 'north';
    if (ny >= 0.66 && nx >= 0.24 && nx <= 0.62) return 'jingchu';
    if (ny >= 0.66 && nx > 0.62) return 'jiangdong';
    return 'central';
  };

  TSG.getTownFortTier = function (town) {
    if (!town) return 'city';
    return town.fortTier || (town.type === 'gate' ? 'pass' : (town.type || 'city'));
  };

  // Task 002 · 4 套差异化城池生态（north_plains / jing_river / shu_mountain / nanzhong_mist）
  TSG.CITY_BIOMES = {
    north_plains: {
      id: 'north_plains',
      name: '北疆平原',
      bg: '#1A1612',
      wallBase: '#6E5B45',
      wallTop: '#9C8465',
      wallStyle: 'flat_battlement',
      roofBase: '#7D5C3B',
      roofTrim: '#2E2216',
      groundTint: 'rgba(186, 152, 98, 0.14)',
      fogTint: null,
      accent: '#C8A252',
      particleColor: 'rgba(206, 178, 126, 0.42)',
      particleKind: 'dust',
      defaultLandmark: 'oath_stele',
    },
    jing_river: {
      id: 'jing_river',
      name: '荆江水城',
      bg: '#0E1C22',
      wallBase: '#2A4B54',
      wallTop: '#4A7A85',
      wallStyle: 'river_dock',
      roofBase: '#2D5866',
      roofTrim: '#142930',
      groundTint: 'rgba(58, 128, 138, 0.15)',
      fogTint: 'rgba(64, 128, 136, 0.08)',
      accent: '#5A8F7B',
      particleColor: 'rgba(168, 218, 224, 0.36)',
      particleKind: 'mist',
      defaultLandmark: 'river_pier',
    },
    shu_mountain: {
      id: 'shu_mountain',
      name: '巴蜀山城',
      bg: '#141914',
      wallBase: '#4A5648',
      wallTop: '#73806B',
      wallStyle: 'mossy_cliff',
      roofBase: '#5C4B3B',
      roofTrim: '#241F19',
      groundTint: 'rgba(92, 118, 82, 0.14)',
      fogTint: 'rgba(140, 158, 134, 0.07)',
      accent: '#8C9E76',
      particleColor: 'rgba(182, 200, 170, 0.34)',
      particleKind: 'drift',
      defaultLandmark: 'timber_gate',
    },
    nanzhong_mist: {
      id: 'nanzhong_mist',
      name: '南中迷雾',
      bg: '#101B16',
      wallBase: '#2E4A3E',
      wallTop: '#5A7D6A',
      wallStyle: 'wood_stockade',
      roofBase: '#46593F',
      roofTrim: '#1C261A',
      groundTint: 'rgba(64, 118, 92, 0.18)',
      fogTint: 'rgba(82, 132, 108, 0.14)',
      accent: '#689C7F',
      particleColor: 'rgba(156, 208, 180, 0.38)',
      particleKind: 'fog',
      defaultLandmark: 'mist_stockade',
    },
  };

  TSG.CITY_BIOME_MAP = {
    // north_plains (幽/冀/中原沙赭平顶城垛)
    taoyuan: { biome: 'north_plains', landmark_id: 'peach_stele' },
    zhuojun: { biome: 'north_plains', landmark_id: 'oath_stele' },
    yuyang: { biome: 'north_plains', landmark_id: 'watch_beacon' },
    guangzong: { biome: 'north_plains', landmark_id: 'yellow_altar' },
    guandu: { biome: 'north_plains', landmark_id: 'depot_banner' },
    yecheng_v: { biome: 'north_plains', landmark_id: 'north_arch' },
    chenliu_v: { biome: 'north_plains', landmark_id: 'relay_post' },
    xuzhou: { biome: 'north_plains', landmark_id: 'tao_stele' },
    wancheng_v: { biome: 'north_plains', landmark_id: 'frontier_well' },
    xinye: { biome: 'north_plains', landmark_id: 'camp_drum' },
    xuchang: { biome: 'north_plains', landmark_id: 'han_plaza' },
    luoyang: { biome: 'north_plains', landmark_id: 'ruined_academy' },
    changan: { biome: 'north_plains', landmark_id: 'imperial_bell' },
    chencang: { biome: 'north_plains', landmark_id: 'chencang_wall' },
    xiangping: { biome: 'north_plains', landmark_id: 'liaodong_citadel' },
    dangu: { biome: 'north_plains', landmark_id: 'dangu_battle_stele' },
    // jing_river (荆江/江东深青水岸与码头)
    jiangxia: { biome: 'jing_river', landmark_id: 'han_pier' },
    chibi: { biome: 'jing_river', landmark_id: 'fire_cliff_dock' },
    xiangyang_v: { biome: 'jing_river', landmark_id: 'ferry_arch' },
    chaisang_v: { biome: 'jing_river', landmark_id: 'wu_wharf' },
    jingzhou: { biome: 'jing_river', landmark_id: 'river_pier' },
    jianye: { biome: 'jing_river', landmark_id: 'stone_wharf' },
    // Task 003 · ACT_2 剧情引用城池生态映射（不改变既有 28 城世界坐标）
    changsha: { biome: 'jing_river', landmark_id: 'xiang_river_dock' },
    jiangling: { biome: 'jing_river', landmark_id: 'nanjun_pier' },
    fancheng: { biome: 'jing_river', landmark_id: 'fancheng_dyke' },
    xiling: { biome: 'jing_river', landmark_id: 'xiling_river_fort' },
    // shu_mountain (巴蜀苔岩木关与阶梯石台)
    qingfeng: { biome: 'shu_mountain', landmark_id: 'bandit_timber_gate' },
    sishui: { biome: 'shu_mountain', landmark_id: 'pass_gate' },
    hulao: { biome: 'shu_mountain', landmark_id: 'tiger_gate' },
    jiameng: { biome: 'shu_mountain', landmark_id: 'jiameng_pass_gate' },
    baidi: { biome: 'shu_mountain', landmark_id: 'baidi_cliff_hall' },
    chengdu: { biome: 'shu_mountain', landmark_id: 'timber_gate' },
    hanzhong: { biome: 'shu_mountain', landmark_id: 'dingjun_altar' },
    jieting: { biome: 'shu_mountain', landmark_id: 'jieting_ridge' },
    qishan: { biome: 'shu_mountain', landmark_id: 'mountain_camp' },
    wuzhang: { biome: 'shu_mountain', landmark_id: 'star_lantern' },
    tazhong: { biome: 'shu_mountain', landmark_id: 'tazhong_farm_camp' },
    jianmen: { biome: 'shu_mountain', landmark_id: 'jianmen_cliff_gate' },
    yinping: { biome: 'shu_mountain', landmark_id: 'yinping_plank_road' },
    mianzhu: { biome: 'shu_mountain', landmark_id: 'mianzhu_memorial' },
    // nanzhong_mist (南中/峡谷/隐林翠雾木栅)
    longzhong_v: { biome: 'nanzhong_mist', landmark_id: 'bamboo_sanctuary' },
    baidi_v: { biome: 'nanzhong_mist', landmark_id: 'mist_stockade' },
    nanzhong: { biome: 'nanzhong_mist', landmark_id: 'nanzhong_totem_gate' },
  };

  TSG.getTownBiome = function (town) {
    var fallback = 'north_plains';
    if (!town) return fallback;
    if (town.biome && TSG.CITY_BIOMES[town.biome]) return town.biome;
    var id = town.id || '';
    var mapped = TSG.CITY_BIOME_MAP[id];
    if (mapped && TSG.CITY_BIOMES[mapped.biome]) return mapped.biome;
    return fallback;
  };

  // 为全部现有城池声明式注入 biome 与 landmark_id
  if (TSG.TOWNS) {
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var tw = TSG.TOWNS[tid];
      if (!tw) return;
      var entry = TSG.CITY_BIOME_MAP[tid];
      tw.biome = (entry && TSG.CITY_BIOMES[entry.biome]) ? entry.biome : (tw.biome || 'north_plains');
      tw.landmark_id = (entry && entry.landmark_id) || tw.landmark_id || (TSG.CITY_BIOMES[tw.biome].defaultLandmark);
    });
  }

  // 构建 420x300 自然地理 + 连片森林群落 + 蜿蜒大河 + 咽喉关隘阻断
  (function buildWorldMap() {
    var grid = [];
    for (var y = 0; y < MAP_H; y++) {
      var row = [];
      for (var x = 0; x < MAP_W; x++) {
        var ch = '.';
        // 外围群山边界
        if (x <= 6 || y <= 6 || x >= MAP_W - 7 || y >= MAP_H - 7) {
          ch = '^';
        }
        // 西部陇右/高原起伏（最西秘宝 x=33）
        if (x <= 14 + Math.round(6 + 5.5 * Math.sin(y * 0.042) + 3 * Math.cos(y * 0.095))) {
          ch = '^';
        }
        // 北部燕山/阴山边疆轮廓
        if (x < 270 && y <= 18 + Math.round(6 * Math.sin(x * 0.032) + 3 * Math.cos(x * 0.075))) {
          ch = '^';
        }
        // 西北荒角填充为连绵高原群山
        if (x <= 129 && y <= 56) {
          ch = '^';
        }
        // 幽州新手区北缘微起伏（避开 t_zj_blade(297,18) 与 t_ty_gold(336,24)）
        if (x >= 270 && y <= 10 + Math.round(Math.max(0, 3 * Math.sin(x * 0.055)))) {
          ch = '^';
        }
        // 南部岭南/南蛮群山（最南秘宝 y=254）
        if (y >= 268 + Math.round(7 * Math.sin(x * 0.035) + 3 * Math.cos(x * 0.08))) {
          ch = '^';
        }
        // 东海海域与渤海湾/杭州湾轮廓
        if (x >= 376 + Math.floor(Math.sin(y * 0.045) * 9 + Math.cos(y * 0.09) * 4)) {
          ch = '~';
        }
        if (y >= 56 && y <= 102 && x >= 352 + Math.floor(Math.sin(y * 0.07) * 6)) {
          ch = '~';
        }
        if (y >= 256 && x >= 356 + Math.floor(Math.sin(y * 0.07) * 6)) {
          ch = '~';
        }

        // 成片森林群落（连续自然噪声，避免孤立单格树）
        if (ch === '.') {
          var fn1 = Math.sin(x * 0.085 + Math.cos(y * 0.065) * 1.3) + Math.cos(y * 0.092 - Math.sin(x * 0.052) * 1.1);
          var fn2 = Math.sin((x * 0.17 + y * 0.13)) * 0.45;
          var nearStartForest = (y < 60 && x > 312 && x < 354 && y > 18 && y < 52);
          if (fn1 + fn2 > 0.92 || (nearStartForest && fn1 > 0.55)) {
            ch = 'T';
          }
        }

        // 零星丘陵小山簇（增添行军绕路景观，远离主防线与城镇）
        if (ch === '.' || ch === 'T') {
          var hn = Math.sin(x * 0.072 + 1.2) * Math.cos(y * 0.078 - 0.6) + Math.sin((x - y) * 0.048) * 0.4;
          if (hn > 1.24 && x > 140 && x < 340 && y > 118 && y < 186) {
            // 中原腹地零星山丘，避开主城
            var clearHill = Math.abs(x - 222) > 14 && Math.abs(x - 270) > 16 && Math.abs(x - 198) > 16 && Math.abs(x - 174) > 14 && Math.abs(x - 162) > 14 && Math.abs(x - 336) > 16;
            if (clearHill) ch = '^';
          }
        }

        // ===== 天然大屏障（唯有指定敌军关隘可通过！） =====
        // 1. 燕山防线 (y=62..66)：仅在清风寨 (276,63) 留口
        if (x >= 7 && x <= 376 && y >= 62 && y <= 66) ch = '^';
        if (x >= 100 && x <= 350 && Math.abs(x - 276) >= 14 && y >= 58 && y <= 61) {
          if (Math.sin(x * 0.085) > 0.25) ch = '^';
        }
        // 太行山脉（河北西侧屏障，远离广宗(228,81)）
        if (x >= 144 && x <= 156 && y >= 68 && y <= 101) {
          if (Math.sin(y * 0.14) > -0.35) ch = '^';
        }
        // 2. 黄河天险 (y=105..111)：仅在汜水关 (186,108) 与 官渡 (264,108) 设桥
        var yrCenter = 108 + Math.round(Math.sin(x * 0.042) * 3);
        if (x >= 7 && x <= 380) {
          if (Math.abs(x - 186) < 8 || Math.abs(x - 264) < 8) {
            if (y >= 105 && y <= 111) ch = '~';
          } else if (y >= yrCenter - 3 && y <= yrCenter + 2) {
            ch = '~';
          }
        }
        // 3. 长江天险 (y=195..202)：仅在江夏 (216,198) 与 赤壁水寨 (282,198) 设桥
        var cjCenter = 198 + Math.round(Math.sin(x * 0.036 + 1.1) * 4);
        if (x >= 7 && x <= 380) {
          if (Math.abs(x - 216) < 8 || Math.abs(x - 282) < 8) {
            if (y >= 195 && y <= 201) ch = '~';
          } else if (y >= cjCenter - 3 && y <= cjCenter + 3) {
            ch = '~';
          }
        }
        // 4. 函谷/虎牢峡谷 (x=130..135, y=7..194)：仅在虎牢关 (132,138) 留口
        if (x >= 130 && x <= 135 && y >= 7 && y <= 194) ch = '^';
        if (y >= 62 && y <= 190 && Math.abs(y - 138) >= 12) {
          if (x === 136 && Math.sin(y * 0.09) > 0.15) ch = '^';
          if (x === 129 && Math.cos(y * 0.085) > 0.25) ch = '^';
        }
        // 5. 巴蜀天险 (x=94..99, y=7..293)：南侧仅白帝-成都 (y=234) 留口，北侧仅五丈原-长安 (y=81) 留口
        if (x >= 94 && x <= 99 && y >= 7 && y <= 293) ch = '^';
        if (y >= 56 && y <= 264 && Math.abs(y - 234) >= 12 && Math.abs(y - 81) >= 12) {
          var bsOff = Math.round(Math.sin(y * 0.075) * 2);
          if (bsOff > 0 && x >= 91 && x <= 93) ch = '^';
          else if (bsOff < 0 && x >= 100 && x <= 102 && !(y >= 72 && y <= 94)) ch = '^';
        }
        // 巴蜀内部：大巴山横脊（留剑阁关道 x=50..58）与秦岭横脊（留汉中-祁山古道 x=50..58）
        if (x >= 10 && x <= 93 && (x < 50 || x > 58)) {
          if (y >= 194 && y <= 202) ch = '^';
          if (y >= 140 && y <= 148) ch = '^';
        }

        // 荆楚/江东大型湖泊（洞庭湖 / 鄱阳湖 / 太湖）
        var dDongting = Math.pow((x - 196) / 16, 2) + Math.pow((y - 252) / 10, 2);
        var dPoyang = Math.pow((x - 262) / 14, 2) + Math.pow((y - 248) / 11, 2);
        var dTaihu = Math.pow((x - 316) / 10, 2) + Math.pow((y - 216) / 7, 2);
        if (dDongting <= 1.05 || dPoyang <= 1.05 || dTaihu <= 1.05) {
          ch = '~';
        }

        // 汉水与渭水支流景观（道路穿过处会自动生成桥梁 'B'）
        if (x >= 158 && x <= 214 && y === 190 + Math.round(Math.sin(x * 0.08) * 3)) {
          ch = '~';
        }
        if (x >= 102 && x <= 128 && y === 108 + Math.round(Math.cos(x * 0.12) * 2)) {
          ch = '~';
        }

        row.push(ch);
      }
      grid.push(row);
    }

    function setRoadTile(x, y) {
      if (y < 0 || y >= MAP_H || x < 0 || x >= MAP_W) return;
      if (grid[y][x] === '~') grid[y][x] = 'B';
      else grid[y][x] = '=';
    }

    function carvePath(ax, ay, bx, by) {
      var x = ax, y = ay;
      while (x !== bx) {
        setRoadTile(x, y);
        x += (bx > x ? 1 : -1);
      }
      while (y !== by) {
        setRoadTile(x, y);
        y += (by > y ? 1 : -1);
      }
      setRoadTile(bx, by);
    }

    // 自然蜿蜒古道（在起止点之间加一点温和弯度，确保永不凿穿主防线）
    function carveScenicRoad(ax, ay, bx, by, bend) {
      var dx = bx - ax, dy = by - ay;
      var dist = Math.hypot(dx, dy);
      if (dist < 18) { carvePath(ax, ay, bx, by); return; }
      var steps = Math.ceil(dist * 1.4);
      var amp = (typeof bend === 'number' ? bend : Math.min(8, Math.max(3, dist * 0.08)));
      var nx = -dy / dist, ny = dx / dist;
      var px = ax, py = ay;
      for (var i = 1; i <= steps; i++) {
        var t = i / steps;
        var wave = Math.sin(t * Math.PI) * amp;
        var tx = Math.max(7, Math.min(MAP_W - 8, Math.round(ax + dx * t + nx * wave)));
        var ty = Math.max(7, Math.min(MAP_H - 8, Math.round(ay + dy * t + ny * wave)));
        // 避免弯道意外跨过主山河屏障
        var crossesBarrier = (ty >= 62 && ty <= 66 && Math.abs(tx - 276) > 2) ||
          (tx >= 130 && tx <= 135 && Math.abs(ty - 138) > 2) ||
          (tx >= 94 && tx <= 99 && Math.abs(ty - 234) > 2 && Math.abs(ty - 81) > 2);
        if (crossesBarrier) { tx = Math.round(ax + dx * t); ty = Math.round(ay + dy * t); }
        carvePath(px, py, tx, ty);
        px = tx; py = ty;
      }
      carvePath(px, py, bx, by);
    }

    function carveH(y, x1, x2, tile) {
      var a = Math.min(x1, x2), b = Math.max(x1, x2);
      for (var x = a; x <= b; x++) grid[y][x] = tile || (grid[y][x] === '~' ? 'B' : '=');
    }
    function carveV(x, y1, y2, tile) {
      var a = Math.min(y1, y2), b = Math.max(y1, y2);
      for (var y = a; y <= b; y++) grid[y][x] = tile || (grid[y][x] === '~' ? 'B' : '=');
    }

    // 区域1：幽州内部道路（绝不跨过 y=62..66）
    carveScenicRoad(324, 30, 288, 33, -4);
    carveScenicRoad(324, 30, 348, 45, 5);
    carveScenicRoad(288, 33, 276, 61, 4);
    // 唯一燕山关口：清风寨 (276, 63)
    carveV(276, 60, 68, '=');

    // 区域2：冀州广宗（y=67..101）
    carveScenicRoad(276, 68, 228, 81, -5);
    carveScenicRoad(228, 81, 252, 92, 4);
    carveScenicRoad(228, 81, 186, 102, 5);
    carveScenicRoad(252, 92, 264, 102, 3);
    // 唯一黄河双桥：汜水关 (186,108) & 官渡 (264,108)
    carveV(186, 102, 114, 'B');
    carveV(264, 102, 114, 'B');

    // 区域3：中原腹地（x=136..374, y=114..192）
    carveScenicRoad(186, 114, 222, 138, 6);
    carveScenicRoad(264, 114, 222, 138, -5);
    carveScenicRoad(222, 138, 336, 138, -8);
    carveScenicRoad(222, 138, 270, 156, 6);
    carveScenicRoad(222, 138, 198, 171, -6);
    carveScenicRoad(222, 138, 162, 152, 5);
    carveScenicRoad(162, 152, 138, 138, -4);
    carveScenicRoad(198, 171, 193, 185, 2);
    carveScenicRoad(193, 185, 181, 188, -1);
    carveScenicRoad(193, 185, 216, 192, -2);
    carveScenicRoad(198, 171, 270, 156, -7);
    carveScenicRoad(198, 171, 216, 192, 4);
    carveScenicRoad(270, 156, 282, 192, 5);
    carveScenicRoad(222, 138, 138, 138, 6);
    // 唯一虎牢峡谷：虎牢关 (132, 138)
    carveH(138, 128, 138, '=');
    // P2-5: 凿通函谷关东出长安→许昌官道 (x=114..138, y=81..82)
    carveH(81, 114, 140, '=');
    carveH(82, 128, 138, '=');
    carveScenicRoad(140, 81, 222, 138, -6);

    // 区域4：司隶洛阳 & 关中长安（x=100..129, y=68..190）
    carveScenicRoad(128, 138, 114, 138, 0);
    carveScenicRoad(114, 138, 114, 81, 4);
    // 蜀北五丈原→长安唯一出口（x=94..99, y=81）
    carveH(81, 72, 114, '=');

    // 唯一长江双桥：江夏 (216,198) & 赤壁 (282,198)
    carveV(216, 192, 205, 'B');
    carveV(282, 192, 205, 'B');

    // 区域5：荆楚与江东（y=205..266, x=100..374）
    carveScenicRoad(216, 205, 214, 214, 1);
    carveScenicRoad(214, 214, 168, 234, -2);
    carveScenicRoad(282, 205, 308, 226, 5);
    carveScenicRoad(308, 226, 336, 234, -4);
    carveScenicRoad(214, 214, 282, 205, 4);
    carveScenicRoad(168, 234, 114, 234, -5);
    // 唯一蜀道入川口：白帝渡口 (114,234) -> 成都 (54,234)
    carveH(234, 54, 114, '=');

    // 区域6：巴蜀西川与秦岭北伐（x=14..93）
    carveScenicRoad(54, 234, 54, 168, -3);
    carveScenicRoad(54, 168, 54, 120, 3);
    carveScenicRoad(54, 120, 72, 81, 5);

    // 写回所有城池/关隘/村庄标志
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });

    function isMainWallAt(x, y) {
      return (y >= 62 && y <= 66) ||
        (x >= 130 && x <= 135 && y <= 194) ||
        (x >= 94 && x <= 99);
    }

    // 确保所有宝箱在各自区域内可达，绝不凿穿任何屏障墙/大河！
    TSG.TREASURES.forEach(function (tr) {
      var regionCheck = function (tx, ty, tw) {
        if (ty <= 61) return tw.y <= 61;
        if (ty <= 104 && tx >= 136) return tw.y >= 67 && tw.y <= 104 && tw.x >= 136;
        if (tx <= 93) return tw.x <= 93;
        if (tx >= 100 && tx <= 129 && ty <= 194) return tw.x >= 100 && tw.x <= 129 && tw.y <= 194;
        if (ty >= 203) return tw.y >= 203 && tw.x >= 100;
        return tw.y >= 112 && tw.y <= 194 && tw.x >= 136;
      };
      var best = null, bestD = 99999;
      Object.keys(TSG.TOWNS).forEach(function (tid) {
        var tw = TSG.TOWNS[tid];
        if (!regionCheck(tr.x, tr.y, tw)) return;
        var d = Math.abs(tw.x - tr.x) + Math.abs(tw.y - tr.y);
        if (d < bestD) { bestD = d; best = tw; }
      });
      if (best) {
        var cx = tr.x, cy = tr.y;
        while (cx !== best.x) {
          if (grid[cy][cx] === '^' && !isMainWallAt(cx, cy)) grid[cy][cx] = '.';
          else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          cx += best.x > cx ? 1 : -1;
        }
        while (cy !== best.y) {
          if (grid[cy][cx] === '^' && !isMainWallAt(cx, cy)) grid[cy][cx] = '.';
          else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          cy += best.y > cy ? 1 : -1;
        }
      }
      if (grid[tr.y][tr.x] === '^' || grid[tr.y][tr.x] === '~' || grid[tr.y][tr.x] === 'T') grid[tr.y][tr.x] = '.';
    });

    // 为全部 28 座据点标注三级建筑轮廓字段 fortTier
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      if (!t.fortTier) {
        t.fortTier = t.type === 'village' ? 'village' : (t.type === 'gate' ? 'pass' : 'city');
      }
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });

    // 写入7座地下迷宫洞口标志并确保连通至对应城池（不凿穿主防线）
    if (TSG.DUNGEONS) {
      Object.keys(TSG.DUNGEONS).forEach(function (did) {
        var dg = TSG.DUNGEONS[did];
        grid[dg.worldY][dg.worldX] = 'D';
        var linked = dg.linkedTown && TSG.TOWNS[dg.linkedTown];
        if (linked) {
          var cx = dg.worldX, cy = dg.worldY;
          while (cx !== linked.x) {
            cx += linked.x > cx ? 1 : -1;
            if (grid[cy][cx] === '^' && !isMainWallAt(cx, cy)) grid[cy][cx] = '.';
            else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          }
          while (cy !== linked.y) {
            cy += linked.y > cy ? 1 : -1;
            if (grid[cy][cx] === '^' && !isMainWallAt(cx, cy)) grid[cy][cx] = '.';
            else if (grid[cy][cx] === '~') grid[cy][cx] = 'B';
          }
        }
      });
    }

    // 再次确保所有城池与地宫标志最优先
    Object.keys(TSG.TOWNS).forEach(function (tid) {
      var t = TSG.TOWNS[tid];
      grid[t.y][t.x] = t.type === 'village' ? 'V' : (t.type === 'gate' ? 'G' : 'C');
    });
    if (TSG.DUNGEONS) {
      Object.keys(TSG.DUNGEONS).forEach(function (did) {
        var dg = TSG.DUNGEONS[did];
        grid[dg.worldY][dg.worldX] = 'D';
      });
    }

    TSG.WORLD_MAP = grid.map(function (r) { return r.join(''); });
  })();

  TSG.MAP_WIDTH = TSG.WORLD_MAP[0].length;
  TSG.MAP_HEIGHT = TSG.WORLD_MAP.length;

  TSG.isWalkableTile = function (ch) {
    return ch === '.' || ch === 'T' || ch === '=' || ch === 'B' || ch === 'C' || ch === 'G' || ch === 'V' || ch === 'D';
  };

  // 首章以太行山和南岸河道为界。只改当前画面和通行判定，保留原始大地图数据。
  TSG.openingRegion = function (state) {
    return state?.chapterIdx===0 && !state.debugUnlockAll && !state.debugTravel && !state.branchSnapshot;
  };
  TSG.outsideOpening = function(x,y){
    return x < 208+Math.round(3*Math.cos(y/8)) || y>88+Math.round(2*Math.sin(x/8));
  };
  // 用于当前行军、地图渲染与官驿；保留旧档原始地形。
  TSG.campaignBorder=function(x,y,s){
    if(!s||s.debugUnlockAll||s.debugTravel||s.branchSnapshot)return '';
    const ch=s.chapterIdx, own=s.townOwners||{};
    if(ch===1||ch===2&&own.luoyang!=='shu'){
      if(y>146+Math.round(2*Math.sin(x/8)))return '~';
      if(y>88&&x>240+Math.round(2*Math.sin(y/7)))return '~';
      if(y<=110&&x<170)return '^';
      if(ch===1){
        if(x<132 || (x<145&&y!==138))return '^';
        if(own.sishui!=='shu'&&y>108)return '~';
      }else if(x<98)return '^';
    }
    if(ch===2&&own.luoyang==='shu'&&(y>158||x<98))return '^';
    if(ch>=1&&ch<4&&y>211)return '~';
    const tile=TSG.getTile(x,y);
    if('CGV'.includes(tile)){
      const t=TSG.getTownAt(x,y);
      if(t&&own[t.id]!=='shu'&&TSG.CHAPTERS?.findIndex(c=>c.targets.includes(t.id))>ch)return '^';
      if(t&&({yecheng_v:3,wancheng_v:3,longzhong_v:3,chaisang_v:4,xiangyang_v:4,baidi_v:5}[t.id]||0)>ch)return '^';
    }
    return '';
  };
  TSG.worldTile = function(x,y,state){
    if(TSG.openingRegion(state)&&TSG.outsideOpening(x,y))return x<212?'^':'~';
    return TSG.campaignBorder(x,y,state)||TSG.getTile(x,y);
  };

  TSG.getTile = function (x, y) {
    if (y < 0 || y >= TSG.MAP_HEIGHT || x < 0 || x >= TSG.MAP_WIDTH) return '^';
    return TSG.WORLD_MAP[y][x];
  };

  TSG.getTownAt = function (x, y) {
    var keys = Object.keys(TSG.TOWNS);
    for (var i = 0; i < keys.length; i++) {
      var t = TSG.TOWNS[keys[i]];
      if (t.x === x && t.y === y) return t;
    }
    return null;
  };

  TSG.ENCOUNTER_ZONES = {
    starter: {
      name: '桃园近郊',
      lvRange: [1, 2],
      pools: [
        ['huangjin','huangjin'],
        ['shanzei','shanzei'],
      ],
    },
    north: {
      name: '冀州原野',
      lvRange: [3, 6],
      pools: [
        ['huangjin','huangjin'],
        ['huangjin','huangjin','huangjin'],
        ['shanzei','shanzei'],
      ],
    },
    central: {
      name: '中原腹地',
      lvRange: [8, 14],
      pools: [
        ['xiliang','liangbu'],
        ['liangbu','xiliang','xiliang'],
        ['liangbu','liangbu'],
      ],
    },
    jingchu: {
      name: '荆楚水乡',
      lvRange: [15, 20],
      pools: [
        ['jingshui','jingshui','jingbing'],
        ['jingshui','jingnu'],
        ['jingbing','jingshui','jingnu'],
      ],
    },
    west: {
      name: '秦蜀险道',
      lvRange: [20, 26],
      pools: [
        ['shubu','shuqi','shunu'],
        ['shunu','shubu'],
        ['shubu','shuqi','shuqi'],
      ],
    },
    jin: {
      name: '江淮晋境',
      lvRange: [25, 31],
      pools: [
        ['jinbing','jinbing','jinshui'],
        ['jinbing','jinqi','jinbing'],
        ['jinbing','jinqi'],
      ],
    },
  };

  TSG.getZoneAt = function (x, y, chapter) {
    var nx = x / (TSG.MAP_WIDTH || MAP_W);
    var ny = y / (TSG.MAP_HEIGHT || MAP_H);
    // 中原东线横贯许昌外围，北上许昌前不在此生成晋军。
    if(chapter<8 && Math.hypot(x-270,y-156)<=26)return TSG.ENCOUNTER_ZONES.central;
    if(chapter<8 && ny>=0.67 && nx>=0.625)return TSG.ENCOUNTER_ZONES.jingchu;
    // P2-16: 长安与许昌周边匹配后期重镇等级，避免错刷 8~14 级低级野怪
    if (Math.hypot(x - 114, y - 81) <= 28) return TSG.ENCOUNTER_ZONES.west;
    if (Math.hypot(x - 270, y - 156) <= 26) return TSG.ENCOUNTER_ZONES.jin;
    if (ny <= 0.21) return TSG.ENCOUNTER_ZONES.starter;
    if (ny <= 0.35 && nx >= 0.32) return TSG.ENCOUNTER_ZONES.north;
    if (nx <= 0.23) return TSG.ENCOUNTER_ZONES.west;
    if (ny >= 0.67 && nx >= 0.625) return TSG.ENCOUNTER_ZONES.jin;
    if (ny >= 0.67) return TSG.ENCOUNTER_ZONES.jingchu;
    return TSG.ENCOUNTER_ZONES.central;
  };

  // TASK-26.3 · 大地图区域区隔（声明式渡口坐船 / 栈道山洞衔接配置，保留洛阳北侧封门）
  TSG.REGION_TRANSITIONS = [
    {
      id: 'jiangxia_ferry',
      name: '江夏渡口航线',
      kind: 'ferry',
      from: { x: 210, y: 204 },
      to: { x: 210, y: 214 },
      radius: 4,
      requireChapter: 4,
      desc: '乘楼船横渡汉江，直抵荆南水路。',
    },
    {
      id: 'chibi_ferry',
      name: '赤壁过江航线',
      kind: 'ferry',
      from: { x: 243, y: 222 },
      to: { x: 256, y: 222 },
      radius: 4,
      requireChapter: 4,
      desc: '乘战船自赤壁水寨东渡江东岸线。',
    },
    {
      id: 'jiange_cave_link',
      name: '秦蜀栈道山洞',
      kind: 'cave',
      dungeonId: 'jiange_pass',
      from: { x: 78, y: 171 },
      to: { x: 84, y: 159 },
      radius: 4,
      requireChapter: 5,
      desc: '穿行剑阁古栈道单层迷宫，连通巴蜀与汉中秦川。',
    },
  ];

  TSG.getRegionTransitionAt = function (x, y, state) {
    var ch = (state && typeof state.chapterIdx === 'number') ? state.chapterIdx : 0;
    for (var i = 0; i < TSG.REGION_TRANSITIONS.length; i++) {
      var rt = TSG.REGION_TRANSITIONS[i];
      if (Math.hypot(x - rt.from.x, y - rt.from.y) <= (rt.radius || 3)) {
        return { transition: rt, direction: 'forward', unlocked: !!state?.debugUnlockAll || ch >= (rt.requireChapter || 0) };
      }
      if (Math.hypot(x - rt.to.x, y - rt.to.y) <= (rt.radius || 3)) {
        return { transition: rt, direction: 'backward', unlocked: !!state?.debugUnlockAll || ch >= (rt.requireChapter || 0) };
      }
    }
    return null;
  };

  // TASK-26.3 · 步行速度曲线（前期略慢、随章节推进 / 良马 / 通驿逐步提速）
  TSG.getWalkStepDuration = function (state, scope) {
    var base = scope === 'town' ? 0.169 : 0.19;
    if (!state) return base;
    var ch = Math.max(0, Math.min(9, state.chapterIdx || 0));
    var dur = base - ch * 0.006;
    var hasFineMount = Array.isArray(state.party) && state.party.some(function (g) {
      var m = g && g.equip && g.equip.mount;
      return m === 'chitu' || m === 'dilu' || m === 'jueying' || m === 'feidian';
    });
    if (hasFineMount) dur -= state.party.some(g=>g.equip?.mount==='chitu')?.034:.026;
    if (TSG.isFastTravelUnlocked && TSG.isFastTravelUnlocked(state)) dur -= 0.012;
    return Math.max(0.095, Math.min(0.19, Number(dur.toFixed(4))));
  };

  // TASK-34.1 · 重要 Boss 战敌人与核心权臣/君主严禁进入野外遇敌池黑名单
  TSG.FORBIDDEN_WILD_BOSS_IDS = [
    'caocao', 'simayi', 'simashi', 'simazhao', 'simayan',
    'sunquan', 'sunce', 'sunjian', 'luxun', 'zhouyu', 'lumeng', 'lukang',
    'lvbu', 'dongzhuo', 'zhangjiao', 'zhangbao', 'zhangliang', 'yuanshao',
    'huaxiong', 'dengai', 'zhonghui', 'yanliang', 'wenchou', 'duyu',
    'menghuo', 'caoren', 'xiahoudun', 'xiahouyuan', 'xuchu', 'zhangliao',
    'zhanghe', 'guojia', 'jiaxu', 'caozhen', 'guohuai', 'chengong', 'gaoshun',
  ];

  // TASK-34.1 · 声明式「剧情完结后野外遇敌捕获」规则表（仅非核心敌将，须已过全部出场章节且在世/未归隐/非不可招募）
  TSG.WILD_CAPTURE_RULES = [
    { id: 'chengyuanzhi', zone: 'north',   afterChapter: 1, requiredTown: 'guangzong', note: '黄巾散兵游勇，广宗既平后流落冀州原野' },
    { id: 'dengmao',      zone: 'north',   afterChapter: 1, requiredTown: 'guangzong', note: '广宗败溃后隐匿冀州山野' },
    { id: 'lijue',        zone: 'central', afterChapter: 3, requiredTown: 'luoyang',   note: '长安旧乱既平，流落中原腹地' },
    { id: 'guosi',        zone: 'central', afterChapter: 3, requiredTown: 'luoyang',   note: '西凉散部，洛阳既定后游荡中原' },
    { id: 'zangba',       zone: 'central', afterChapter: 3, requiredTown: 'xuzhou',    note: '徐州战事终结后游走泰山中原' },
    { id: 'lidian',       zone: 'central', afterChapter: 4, requiredTown: 'xinye',     note: '博望新野之后卸防巡野' },
    { id: 'wenpin',       zone: 'jingchu', afterChapter: 5, requiredTown: 'jingzhou',  note: '荆州归定后流寓荆楚水乡' },
    { id: 'caimao',       zone: 'jingchu', afterChapter: 5, requiredTown: 'jiangxia',  note: '江夏赤壁既终，残部散于荆楚' },
    { id: 'zhangren',     zone: 'west',    afterChapter: 6, requiredTown: 'chengdu',   note: '益州既定后隐迹秦蜀险道' },
    { id: 'wangshuang',   zone: 'west',    afterChapter: 8, requiredTown: 'wuzhang',   note: '北伐后期散将，游走秦蜀古道' },
  ];

  TSG.WildCapture = {
    isForbiddenWildBoss: function (gid) {
      if (!gid) return true;
      if (TSG.FORBIDDEN_WILD_BOSS_IDS.indexOf(gid) >= 0) return true;
      var def = TSG.GENERALS && TSG.GENERALS[gid];
      if (def && (def.unrecruitable || def.isBoss)) return true;
      return false;
    },
    getRule: function (gid) {
      for (var i = 0; i < TSG.WILD_CAPTURE_RULES.length; i++) {
        if (TSG.WILD_CAPTURE_RULES[i].id === gid) return TSG.WILD_CAPTURE_RULES[i];
      }
      return null;
    },
    canCaptureInWild: function (gid, state) {
      if (!gid || !state) return false;
      if (this.isForbiddenWildBoss(gid)) return false;
      var rule = this.getRule(gid);
      if (!rule) return false;
      var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
      if (ch < Math.max(3,rule.afterChapter || 1)) return false;
      if (rule.requiredTown && state.townOwners && state.townOwners[rule.requiredTown] !== 'shu') return false;
      if (TSG.CampaignRoute?.retired(state,gid) || state.retired?.[gid]) return false;
      var flags = (state.storyState && state.storyState.flags) || state.storyFlags || {};
      if (flags['dead_' + gid] || flags['retired_' + gid]) return false;
      var def = TSG.GENERALS && TSG.GENERALS[gid];
      if (!def || def.unrecruitable) return false;
      if (TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(def.name, state)) return false;
      var owned = (state.party || []).concat(state.reserves || []).some(function (g) { return g && g.id === gid; });
      if (owned) return false;
      return true;
    },
    getEligiblePool: function (state, zoneKey) {
      var out = [];
      if (!state) return out;
      for (var i = 0; i < TSG.WILD_CAPTURE_RULES.length; i++) {
        var r = TSG.WILD_CAPTURE_RULES[i];
        if (zoneKey && r.zone !== zoneKey) continue;
        if (this.canCaptureInWild(r.id, state)) out.push(r.id);
      }
      return out;
    },
  };

  TSG.rollWildEncounter = function (x, y, gameStateOrChapter) {
    var gameState = (gameStateOrChapter && typeof gameStateOrChapter === 'object') ? gameStateOrChapter : null;
    var chapter = typeof gameStateOrChapter === 'number' ? gameStateOrChapter : (gameState && typeof gameState.chapterIdx === 'number' ? gameState.chapterIdx : ((TSG.Game && TSG.Game.state && TSG.Game.state.chapterIdx) || 0));
    var zone = TSG.getZoneAt(x, y, chapter);
    var zoneKey = 'central';
    Object.keys(TSG.ENCOUNTER_ZONES).forEach(function (zk) { if (TSG.ENCOUNTER_ZONES[zk] === zone) zoneKey = zk; });
    var pool = zone.pools[Math.floor(Math.random() * zone.pools.length)].slice();
    var minLv = zone.lvRange[0];
    var maxLv = zone.lvRange[1];
    var st = gameState || (TSG.Game && TSG.Game.state) || null;
    var cal = TSG.STARTER_WILD_CALIBRATION;
    var teamLv = st ? (TSG.getTeamLevel ? TSG.getTeamLevel(st) : ((st.party && st.party[0] && st.party[0].lv) || 1)) : 1;
    var useStarterCal = !!(cal && (!st || (st.chapterIdx || 0) <= cal.maxChapterIdx) && teamLv <= cal.maxTeamLv && (zone === TSG.ENCOUNTER_ZONES.starter || zone === TSG.ENCOUNTER_ZONES.north));
    var enemies = pool.map(function (gid) {
      var lv = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
      if (zone === TSG.ENCOUNTER_ZONES.central && chapter >= 3) {
        gid = gid === 'xiliang' ? 'weiqi' : 'weibu';
      }
      if (zone === TSG.ENCOUNTER_ZONES.west && y < 180) {
        gid = ({ shubu: 'weibu', shuqi: 'weiqi', shunu: 'weinu' })[gid] || gid;
      }
      if (TSG.WildCapture.isForbiddenWildBoss(gid)) gid = 'shanzei';
      var g = TSG.createGeneral(gid, lv);
      if (useStarterCal) {
        g.soldiers = g.maxSoldiers = Math.max(cal.minSoldiers || 45, Math.round(g.maxSoldiers * cal.soldierScale));
        g.atk = Math.max(10, Math.round(g.atk * cal.atkScale));
      }
      return g;
    });
    // TASK-34.1 · 剧情完结后的非核心敌将可于对应区域野外遇敌出现（18% 概率）
    if (st && !useStarterCal && TSG.WildCapture) {
      var eligible = TSG.WildCapture.getEligiblePool(st, zoneKey);
      if (eligible.length > 0 && Math.random() < 0.18) {
        var capId = eligible[Math.floor(Math.random() * eligible.length)];
        if (!TSG.WildCapture.isForbiddenWildBoss(capId)) {
          var capLv = Math.max(minLv, Math.min(maxLv, teamLv));
          var capUnit = TSG.createGeneral(capId, capLv);
          capUnit.wildCapturable = true;
          enemies[0] = capUnit;
        }
      }
    }
    return enemies;
  };
})();
