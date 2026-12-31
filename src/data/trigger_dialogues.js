// src/data/trigger_dialogues.js
(function (TSG) {
  'use strict';
  TSG.Data = TSG.Data || {};
  TSG.Data.TriggerDialogues = {
    // 一、对手触发（阵前交锋）：30 组
    enemyEncounter: [
      {
        id: 'duel_guanyu_yanliang',
        title: '白马解围 · 麾盖刺良',
        pair: ['guanyu', 'yanliang'],
        lines: [
          { speaker: 'yanliang', text: '来将何人，竟敢单骑直闯我河北中军？' },
          { speaker: 'guanyu', text: '已望见麾盖，其余不必多言！' }
        ]
      },
      {
        id: 'duel_guanyu_yujin',
        title: '襄樊水涨 · 七军困洼',
        pair: ['guanyu', 'yujin'],
        lines: [
          { speaker: 'yujin', text: '汉水暴涨，诸军速向高阜结阵，违令者斩！' },
          { speaker: 'guanyu', text: '霖雨连旬，汝屯兵低洼，此时移营已迟。' }
        ]
      },
      {
        id: 'duel_guanyu_lumeng',
        title: '白衣渡江 · 荆州易手',
        pair: ['guanyu', 'lumeng'],
        lines: [
          { speaker: 'lumeng', text: '君侯北伐襄樊，江陵后路已归东吴，何必再作徒劳之争。' },
          { speaker: 'guanyu', text: '背盟袭人后背，江东所谓名将，不过如此！' }
        ]
      },
      {
        id: 'duel_guanyu_xuhuang',
        title: '樊城解围 · 公私分明',
        pair: ['guanyu', 'xuhuang'],
        lines: [
          { speaker: 'guanyu', text: '公明兄久违，今日竟在樊城外兵刃相向。' },
          { speaker: 'xuhuang', text: '平生交谊归私，国事军令归公。诸军听令，得云长头者赏金千斤！' }
        ]
      },
      {
        id: 'duel_guanyu_huaxiong',
        title: '汜水前锋 · 温酒迎战',
        pair: ['guanyu', 'huaxiong'],
        lines: [
          { speaker: 'huaxiong', text: '关东诸侯无人，竟遣一马弓手出阵？' },
          { speaker: 'guanyu', text: '阵前论胜负，不论官爵高低。看刀！' }
        ]
      },
      {
        id: 'duel_liubei_lvbu',
        title: '徐州反复 · 下邳旧怨',
        pair: ['liubei', 'lvbu'],
        lines: [
          { speaker: 'lvbu', text: '玄德昔日受我小沛之容，今日反助曹操相逼？' },
          { speaker: 'liubei', text: '温侯屡反覆于丁原、董卓之间，徐州百姓苦兵久矣，备岂能再容！' }
        ]
      },
      {
        id: 'duel_liubei_zhangjiao',
        title: '广宗烽火 · 乱世初逢',
        pair: ['liubei', 'zhangjiao'],
        lines: [
          { speaker: 'zhangjiao', text: '朝廷腐朽至此，尔等乡勇何故仍替旧朝卖命？' },
          { speaker: 'liubei', text: '朝政虽失，纵众焚掠州郡，苦的终究是黎庶！' }
        ]
      },
      {
        id: 'duel_zhugeliang_haozhao',
        title: '陈仓孤城 · 二十日守',
        pair: ['zhugeliang', 'haozhao'],
        lines: [
          { speaker: 'zhugeliang', text: '伯道，陈仓孤城不过千余守卒，何必以卵击石？' },
          { speaker: 'haozhao', text: '魏国法度，昭所守也。纵使城毁，唯有一死而已，请即攻城。' }
        ]
      },
      {
        id: 'duel_zhugeliang_menghuo',
        title: '五月渡泸 · 攻心为上',
        pair: ['zhugeliang', 'menghuo'],
        lines: [
          { speaker: 'menghuo', text: '汉兵远涉瘴疠之地，山林险阻，岂能久留？' },
          { speaker: 'zhugeliang', text: '若但以兵力相压，南中终难长治。今日便让你亲眼看明阵势。' }
        ]
      },
      {
        id: 'duel_zhugeliang_wanglang',
        title: '祁山阵前 · 兴废之辩',
        pair: ['zhugeliang', 'wanglang'],
        lines: [
          { speaker: 'wanglang', text: '天数有变，神器更易，孔明何苦率巴蜀疲民逆势而行？' },
          { speaker: 'zhugeliang', text: '汉室倾颓，臣子受托孤之重，只知鞠躬尽瘁，不闻曲学阿世之言。' }
        ]
      },
      {
        id: 'duel_zhaoyun_wenpin',
        title: '当阳长坂 · 轻骑追截',
        pair: ['zhaoyun', 'wenpin'],
        lines: [
          { speaker: 'wenpin', text: '子龙，荆州已归曹公，汝单骑护幼主，岂能突围？' },
          { speaker: 'zhaoyun', text: '既受托付，死生不移。仲业若要阻路，请试枪锋！' }
        ]
      },
      {
        id: 'duel_machao_caocao',
        title: '潼关渭南 · 西凉死仇',
        pair: ['machao', 'caocao'],
        lines: [
          { speaker: 'machao', text: '曹贼！关西父兄宗族之仇，今日便在阵前清算！' },
          { speaker: 'caocao', text: '马儿不死，吾无葬地也！诸军合围，勿令其近中军！' }
        ]
      },
      {
        id: 'duel_machao_zhanglu',
        title: '汉中弃盟 · 羁旅离散',
        pair: ['machao', 'zhanglu'],
        lines: [
          { speaker: 'zhanglu', text: '孟起昔日客居汉中，我未尝薄待，今何以反戈相向？' },
          { speaker: 'machao', text: '汉中上下猜忌成风，超无立锥之地，今日各为其主罢了。' }
        ]
      },
      {
        id: 'duel_zhangfei_zhanghe',
        title: '宕渠瓦口 · 山道破骑',
        pair: ['zhangfei', 'zhanghe'],
        lines: [
          { speaker: 'zhanghe', text: '益德一介勇夫，山道相持五十余日，也敢妄言破我营垒？' },
          { speaker: 'zhangfei', text: '这窄道连马都转不开身！今日叫你弃马爬山而逃！' }
        ]
      },
      {
        id: 'duel_wangping_zhanghe',
        title: '街亭鸣鼓 · 千人断后',
        pair: ['wangping', 'zhanghe'],
        lines: [
          { speaker: 'zhanghe', text: '蜀军主力已溃，汝仅领千人鸣鼓不动，意欲何为？' },
          { speaker: 'wangping', text: '山道多伏，张将军若不信，大可驱兵前来一试！' }
        ]
      },
      {
        id: 'duel_pangtong_zhangren',
        title: '雒城险道 · 死节与奇谋',
        pair: ['pangtong', 'zhangren'],
        lines: [
          { speaker: 'zhangren', text: '蜀中虽非富强，然忠义之士犹存，岂容尔等轻取！' },
          { speaker: 'pangtong', text: '张将军忠则忠矣，惜刘季玉暗弱难成大业，今日唯有兵戈相见。' }
        ]
      },
      {
        id: 'duel_weiyan_guohuai',
        title: '阳溪破敌 · 羌中决阵',
        pair: ['weiyan', 'guohuai'],
        lines: [
          { speaker: 'guohuai', text: '魏文长深入羌中，后援断绝，今日便留在此处吧！' },
          { speaker: 'weiyan', text: '谁围谁尚未可知！传令前军，随我直破郭淮中阵！' }
        ]
      },
      {
        id: 'duel_zhugezhan_dengai',
        title: '绵竹绝战 · 斩使决死',
        pair: ['zhugezhan', 'dengai'],
        lines: [
          { speaker: 'dengai', text: '思远，阴平已渡，成都无险可守。若肯归降，必表封琅邪王。' },
          { speaker: 'zhugezhan', text: '吾父子受汉室厚恩，内不能除黄皓，外不能制敌军，唯有死战绵竹！' }
        ]
      },
      {
        id: 'duel_xiahouba_guohuai',
        title: '陇右故部 · 昔同今敌',
        pair: ['xiahouba', 'guohuai'],
        lines: [
          { speaker: 'guohuai', text: '仲权，汝乃征西将军之子，奈何南奔蜀汉，反攻故国？' },
          { speaker: 'xiahouba', text: '司马氏专权诛戮宗室，魏廷已非昔日魏廷！伯济不必多言，进招吧！' }
        ]
      },
      {
        id: 'duel_luoxian_lukang',
        title: '永安孤城 · 半年死守',
        pair: ['luoxian', 'lukang'],
        lines: [
          { speaker: 'lukang', text: '成都已降，永安外无援军，罗太守何苦替亡国苦撑半载？' },
          { speaker: 'luoxian', text: '东吴背盟乘危袭我巴东，宪宁死城头，岂肯向无信之师屈膝！' }
        ]
      },
      {
        id: 'duel_sunce_taishici',
        title: '神亭岭下 · 单骑争雄',
        pair: ['sunce', 'taishici'],
        lines: [
          { speaker: 'taishici', text: '东莱太史慈在此！孙伯符可敢下马步战？' },
          { speaker: 'sunce', text: '正合我意！且看今日是你夺我兜鍪，还是我折你手戟！' }
        ]
      },
      {
        id: 'duel_sunquan_zhangliao',
        title: '逍遥津渡 · 八百破阵',
        pair: ['sunquan', 'zhangliao'],
        lines: [
          { speaker: 'zhangliao', text: '紫髯碧眼者可是孙权？既来合肥，何不留下再走！' },
          { speaker: 'sunquan', text: '诸将护定中军！张文远不过孤军突入，休得自乱阵脚！' }
        ]
      },
      {
        id: 'duel_ganning_lingtong',
        title: '江夏旧怨 · 箭仇难忘',
        pair: ['ganning', 'lingtong'],
        lines: [
          { speaker: 'lingtong', text: '甘兴霸！昔日江夏一箭杀父之仇，统至今未敢忘怀！' },
          { speaker: 'ganning', text: '当年各为其主，箭矢无眼。今日既在阵前，便让你讨个痛快！' }
        ]
      },
      {
        id: 'duel_zhouyu_caoren',
        title: '南郡拉锯 · 江陵攻防',
        pair: ['zhouyu', 'caoren'],
        lines: [
          { speaker: 'caoren', text: '周郎虽胜赤壁，然江陵城坚，非火船所能轻破！' },
          { speaker: 'zhouyu', text: '曹子孝固守有方，瑜便与你耗尽城中粮草，看你能撑几时！' }
        ]
      },
      {
        id: 'duel_luxun_caoxiu',
        title: '石亭设伏 · 夹击淮南',
        pair: ['luxun', 'caoxiu'],
        lines: [
          { speaker: 'caoxiu', text: '周鲂既降，鄱阳唾手可得！陆逊小儿，还不速退？' },
          { speaker: 'luxun', text: '大司马深入险地而不知返，石亭左右皆我伏兵，请君入瓮！' }
        ]
      },
      {
        id: 'duel_dingfeng_zhugedan',
        title: '东兴雪夜 · 短兵突袭',
        pair: ['dingfeng', 'zhugedan'],
        lines: [
          { speaker: 'zhugedan', text: '大雪封江，吴军竟卸甲持短刀而来，莫非失心疯了？' },
          { speaker: 'dingfeng', text: '雪夜寒重，正好轻装疾进！儿郎们，斩破魏军前营！' }
        ]
      },
      {
        id: 'duel_duyu_zhangti',
        title: '版桥死节 · 破竹南下',
        pair: ['duyu', 'zhangti'],
        lines: [
          { speaker: 'duyu', text: '今晋军如破竹，数节之后皆迎刃而解，张丞相何必徒劳赴死？' },
          { speaker: 'zhangti', text: '吴国将亡，若上下无一人死节，岂不为后世所耻？渡江决战！' }
        ]
      },
      {
        id: 'duel_caocao_yuanshao',
        title: '官渡对垒 · 洛阳旧识',
        pair: ['caocao', 'yuanshao'],
        lines: [
          { speaker: 'yuanshao', text: '孟德，昔日洛阳共议天下，今汝拥众不过数万，安敢与我四州抗衡？' },
          { speaker: 'caocao', text: '本初外宽内忌，好谋无断。官渡一役，胜负不在兵马多寡！' }
        ]
      },
      {
        id: 'duel_caocao_zhangxiu',
        title: '宛城旧恨 · 覆水难收',
        pair: ['caocao', 'zhangxiu'],
        lines: [
          { speaker: 'caocao', text: '张绣！宛城夜袭折我长子与典韦，此恨岂能轻饶！' },
          { speaker: 'zhangxiu', text: '曹公先失信于宛城，绣不过自保而已。今日再战，各凭本事！' }
        ]
      },
      {
        id: 'duel_huangfusong_zhangjiao',
        title: '广宗平乱 · 汉将与道师',
        pair: ['huangfusong', 'zhangjiao'],
        lines: [
          { speaker: 'huangfusong', text: '张角妖言惑众，动摇州郡，今日官军合围，尚不束手？' },
          { speaker: 'zhangjiao', text: '皇甫将军素称良将，岂不见洛阳卖官、州郡饿殍？此乱非起于我！' }
        ]
      }
    ],
    // 二、同队触发（同阵共战 / 营地闲谈）：40 组
    partySynergy: [
      {
        id: 'syn_liubei_guanyu',
        title: '桃园旧誓 · 同进共退',
        pair: ['liubei', 'guanyu'],
        lines: [
          { speaker: 'liubei', text: '云长，自涿郡起兵至今，险阻不知凡几，唯独有你在侧，备心始安。' },
          { speaker: 'guanyu', text: '兄长宽心。但凡前阵有敌，关某自当先往破之。' }
        ]
      },
      {
        id: 'syn_liubei_zhangfei',
        title: '涿郡起家 · 粗中有度',
        pair: ['liubei', 'zhangfei'],
        lines: [
          { speaker: 'zhangfei', text: '大哥，今日这阵势俺来打头阵，管教敌军站不住脚！' },
          { speaker: 'liubei', text: '翼德勇猛无人可及，只是切记莫要孤军追得太远，须顾前后照应。' }
        ]
      },
      {
        id: 'syn_guanyu_guanping',
        title: '父子同袍 · 阵前相护',
        pair: ['guanyu', 'guanping'],
        lines: [
          { speaker: 'guanping', text: '父亲，敌军两翼似有埋伏，孩儿愿领偏师先去清扫侧翼。' },
          { speaker: 'guanyu', text: '嗯，看阵比从前沉稳了许多。去吧，旗号不可与中军脱节。' }
        ]
      },
      {
        id: 'syn_zhugeliang_huangyueying',
        title: '隆中机巧 · 军械相济',
        pair: ['zhugeliang', 'huangyueying'],
        lines: [
          { speaker: 'huangyueying', text: '连弩的箭匣我又改轻了三分，连发时不易卡弦，军中可堪一用。' },
          { speaker: 'zhugeliang', text: '蜀道险远，多亏夫人巧思。兵械省一分力，将士便多一分生机。' }
        ]
      },
      {
        id: 'syn_zhugeliang_jiangwei',
        title: '薪火授受 · 兵法相传',
        pair: ['zhugeliang', 'jiangwei'],
        lines: [
          { speaker: 'jiangwei', text: '先生，方才观敌军旗帜微动，似欲分兵抄我粮道，当如何应对？' },
          { speaker: 'zhugeliang', text: '伯约眼力愈发老到了。你且按自己所想布防，我在中军替你压阵。' }
        ]
      },
      {
        id: 'syn_zhugeliang_jiangwan',
        title: '前线留府 · 粮运托付',
        pair: ['zhugeliang', 'jiangwan'],
        lines: [
          { speaker: 'jiangwan', text: '孔明在前线督战，汉中至成都的转运簿册我都已核实，足支三月。' },
          { speaker: 'zhugeliang', text: '公琰处事沉静有度，有你在后方统筹，亮方敢专心图北。' }
        ]
      },
      {
        id: 'syn_zhugeliang_zhugejin',
        title: '兄弟同阵 · 公私分明',
        pair: ['zhugeliang', 'zhugejin'],
        lines: [
          { speaker: 'zhugejin', text: '昔日你我各事其主，相逢皆须避嫌，未想竟有并肩列阵之日。' },
          { speaker: 'zhugeliang', text: '兄长宽厚持重，今日既同在一处，正好共商破敌安民之策。' }
        ]
      },
      {
        id: 'syn_jiangwan_feiyi',
        title: '蜀汉四英 · 继任大政',
        pair: ['jiangwan', 'feiyi'],
        lines: [
          { speaker: 'feiyi', text: '公琰，朝野皆观我等举措，用兵与息民须得权衡。' },
          { speaker: 'jiangwan', text: '国小民疲，确宜先固根本。文伟善断机务，这一阵便由你我同调。' }
        ]
      },
      {
        id: 'syn_feiyi_dongyun',
        title: '宫府肃清 · 秉公持正',
        pair: ['feiyi', 'dongyun'],
        lines: [
          { speaker: 'dongyun', text: '军政之事不可徇私，哪怕贵近违令，也当按法论处。' },
          { speaker: 'feiyi', text: '休昭刚正，宫中与军中皆赖你守住规矩。' }
        ]
      },
      {
        id: 'syn_weiyan_yangyi',
        title: '军中宿隙 · 暂以战为先',
        pair: ['weiyan', 'yangyi'],
        lines: [
          { speaker: 'yangyi', text: '魏文长，你只管在前线冲杀，各营粮草调度自有我依章程办，少来指手画脚。' },
          { speaker: 'weiyan', text: '哼，你这刀笔吏莫误了我军期便好！待破了敌营再与你理论。' }
        ]
      },
      {
        id: 'syn_wangping_jufu',
        title: '汉中双柱 · 稳守险关',
        pair: ['wangping', 'jufu'],
        lines: [
          { speaker: 'jufu', text: '子均，我等虽非名门出身，然守土杀敌从不落于人后。' },
          { speaker: 'wangping', text: '说得好。孝兴守住左翼，只要我二人阵脚不乱，敌军便寸步难进。' }
        ]
      },
      {
        id: 'syn_wangping_masu',
        title: '街亭旧诤 · 论兵务实',
        pair: ['wangping', 'masu'],
        lines: [
          { speaker: 'masu', text: '子均，依兵法高处易成破竹之势，何必总执着于当道立营？' },
          { speaker: 'wangping', text: '幼常熟读兵书，可士卒一日无水便会自溃。此战切勿再舍水道上山！' }
        ]
      },
      {
        id: 'syn_guanxing_zhangbao_shu',
        title: '桃园次代 · 将门并肩',
        pair: ['guanxing', 'zhangbao_shu'],
        lines: [
          { speaker: 'zhangbao_shu', text: '安国，昔年先父与关伯父纵横沙场，今日轮到你我并肩杀敌了。' },
          { speaker: 'guanxing', text: '万不可堕了先辈威名。你领右队，我领左队，一同压上去！' }
        ]
      },
      {
        id: 'syn_liaohua_zhangyi_bo',
        title: '季汉老臣 · 披甲犹在',
        pair: ['liaohua', 'zhangyi_bo'],
        lines: [
          { speaker: 'zhangyi_bo', text: '元俭兄，我二人皆已是白发之年，想不到还得亲自披甲登阵。' },
          { speaker: 'liaohua', text: '蜀中可用之将日稀，你我这把老骨头，能替后辈多顶一阵是一阵。' }
        ]
      },
      {
        id: 'syn_mizhu_sunqian',
        title: '乱世资粮 · 文臣协力',
        pair: ['mizhu', 'sunqian'],
        lines: [
          { speaker: 'mizhu', text: '公祐常年奔走四方结交诸侯，最知军资紧缺之苦，这批粮帛我已备妥。' },
          { speaker: 'sunqian', text: '子仲毁家纾难，先主能度过徐州、荆州之危，全赖君慷慨相济。' }
        ]
      },
      {
        id: 'syn_lvkai_wangkang',
        title: '永昌闭境 · 共守汉节',
        pair: ['lvkai', 'wangkang'],
        lines: [
          { speaker: 'wangkang', text: '季平，南中叛乱之际，多亏你与我同心闭境，才保住永昌一郡不失。' },
          { speaker: 'lvkai', text: '天无二日，土无二王。如今王师已至，你我更当竭力效力。' }
        ]
      },
      {
        id: 'syn_huojun_huoyi',
        title: '父子镇边 · 守土有方',
        pair: ['huojun', 'huoyi'],
        lines: [
          { speaker: 'huojun', text: '绍先，当年我以数百人守葭萌经年，守城之道在于先安军心，再扼险要。' },
          { speaker: 'huoyi', text: '孩儿铭记。无论是葭萌还是南中，绝不令边民受兵火之苦。' }
        ]
      },
      {
        id: 'syn_furong_fuqian',
        title: '两世忠烈 · 誓不退步',
        pair: ['furong', 'fuqian'],
        lines: [
          { speaker: 'furong', text: '阵前殿后最是凶险，然军中总要有人替袍泽挡住追兵。' },
          { speaker: 'fuqian', text: '父亲之节，孩儿时刻不敢忘。今日阳安关前也好，沙场也罢，寸步不退！' }
        ]
      },
      {
        id: 'syn_dengzhi_zongyu',
        title: '通吴二使 · 折冲尊俎',
        pair: ['dengzhi', 'zongyu'],
        lines: [
          { speaker: 'dengzhi', text: '德艳当年出使江东，面对孙权诘问对答如流，实不负汉使威仪。' },
          { speaker: 'zongyu', text: '不及伯苗临危通吴、重修盟好之功。今日同阵，且看文臣亦能定局。' }
        ]
      },
      {
        id: 'syn_caocao_xiahoudun',
        title: '宗亲宿将 · 廿载相随',
        pair: ['caocao', 'xiahoudun'],
        lines: [
          { speaker: 'caocao', text: '元让，自陈留起兵至今，孤身边最信得过的便是你。' },
          { speaker: 'xiahoudun', text: '明公只管居中调度，前锋纵有矢石，某替你挡下便是。' }
        ]
      },
      {
        id: 'syn_caocao_dianwei',
        title: '帐前铁卫 · 古之恶来',
        pair: ['caocao', 'dianwei'],
        lines: [
          { speaker: 'dianwei', text: '主公放心，只要俺手里这双铁戟还在，十步之内绝无敌卒能近身！' },
          { speaker: 'caocao', text: '有古之恶来守在辕门，孤今夜可安枕矣。' }
        ]
      },
      {
        id: 'syn_dianwei_xuchu',
        title: '曹营双虎 · 宿卫比力',
        pair: ['dianwei', 'xuchu'],
        lines: [
          { speaker: 'xuchu', text: '典老哥，当年葛陂一战你我打到天黑未分胜负，今日比比谁斩将更多？' },
          { speaker: 'dianwei', text: '哈哈，仲康这话痛快！护好主公中军，剩下的全凭膂力说话！' }
        ]
      },
      {
        id: 'syn_xiahoudun_xiahouyuan',
        title: '兄弟同袍 · 一稳一疾',
        pair: ['xiahoudun', 'xiahouyuan'],
        lines: [
          { speaker: 'xiahouyuan', text: '兄长，你督后军稳步推进，我率轻骑绕道奔袭，三日内必破敌营！' },
          { speaker: 'xiahoudun', text: '妙才用兵贵神速，但切记主帅不可轻身犯险，莫教敌军钻了空子。' }
        ]
      },
      {
        id: 'syn_caoren_caohong',
        title: '曹氏双壁 · 守御与死战',
        pair: ['caoren', 'caohong'],
        lines: [
          { speaker: 'caohong', text: '子孝素善守城，今日阵势交你稳住，冲阵破敌的活计交给我！' },
          { speaker: 'caoren', text: '子廉昔日荥阳舍马护主，胆色过人。你我一攻一守，敌军难越雷池。' }
        ]
      },
      {
        id: 'syn_caopi_caozhi',
        title: '建安双璧 · 兄弟同途',
        pair: ['caopi', 'caozhi'],
        lines: [
          { speaker: 'caozhi', text: '兄长，行军途中见荒村白骨，心中颇多感怀，不禁欲赋诗一首。' },
          { speaker: 'caopi', text: '子建才情固然卓绝，然军旅之间终须以实务为重，切莫误了军机。' }
        ]
      },
      {
        id: 'syn_simayi_simashi',
        title: '父子密谋 · 沉毅定局',
        pair: ['simayi', 'simashi'],
        lines: [
          { speaker: 'simashi', text: '父亲，敌军阵脚已露疲态，此时是否该遣死士突袭其中军？' },
          { speaker: 'simayi', text: '子元临事果决，甚得我心。再等半刻，待其鼓声衰落，一举击之。' }
        ]
      },
      {
        id: 'syn_simashi_simazhao',
        title: '司马兄弟 · 权衡进退',
        pair: ['simashi', 'simazhao'],
        lines: [
          { speaker: 'simazhao', text: '兄长，内外诸将尚多观望，此战若能大胜，朝中异议自消。' },
          { speaker: 'simashi', text: '不错。子上稳住后队，今日便叫各方看看我司马氏的手段。' }
        ]
      },
      {
        id: 'syn_sunjian_chengpu',
        title: '破虏旧部 · 征战四方',
        pair: ['sunjian', 'chengpu'],
        lines: [
          { speaker: 'sunjian', text: '德谋自下邳起便随我转战，如今敌军势大，可敢再随我先登？' },
          { speaker: 'chengpu', text: '将军马首所向，普无不从命！旧部皆已整备，请即进兵！' }
        ]
      },
      {
        id: 'syn_sunquan_zhoutai',
        title: '宣城创痕 · 死战护主',
        pair: ['sunquan', 'zhoutai'],
        lines: [
          { speaker: 'sunquan', text: '幼平，昔日宣城若非你身被十二创护孤突围，哪有今日江东基业。' },
          { speaker: 'zhoutai', text: '主公厚遇，泰敢不效死！今日阵前，仍由幼平守在主公马侧。' }
        ]
      },
      {
        id: 'syn_zhangzhao_zhanghong',
        title: '江东二张 · 经略东南',
        pair: ['zhangzhao', 'zhanghong'],
        lines: [
          { speaker: 'zhanghong', text: '子布总领内政，法令清明；我观秣陵山川形势，实乃帝王之宅。' },
          { speaker: 'zhangzhao', text: '子纲远见，江东能立国东南，兵锋在外，根基却在郡县安稳。' }
        ]
      },
      {
        id: 'syn_chengpu_huanggai',
        title: '江东宿将 · 三世元勋',
        pair: ['chengpu', 'huanggai'],
        lines: [
          { speaker: 'huanggai', text: '德谋，自随文台公起兵，你我老伙计并肩打了多少仗了？' },
          { speaker: 'chengpu', text: '数不清喽。不过这把老骨头还能拉弓挥枪，便休让后辈专美于前！' }
        ]
      },
      {
        id: 'syn_sunquan_luxun',
        title: '书生拜帅 · 托付大局',
        pair: ['sunquan', 'luxun'],
        lines: [
          { speaker: 'luxun', text: '江东宿将多轻臣年少，主公独排众议授以节钺，逊必不负重托。' },
          { speaker: 'sunquan', text: '孤用人不看资历，只看能否克敌。伯言放手施为，军中违令者先斩后奏！' }
        ]
      },
      {
        id: 'syn_yanliang_wenchou',
        title: '河北双雄 · 袁军锐锋',
        pair: ['yanliang', 'wenchou'],
        lines: [
          { speaker: 'yanliang', text: '今日前锋既由你我共领，何必多费计策，直接冲垮敌阵便是！' },
          { speaker: 'wenchou', text: '正合我意！河北精骑齐出，看天下谁人能挡！' }
        ]
      },
      {
        id: 'syn_zhangjiao_zhangbao',
        title: '太平道起 · 八州同举',
        pair: ['zhangjiao', 'zhangbao'],
        lines: [
          { speaker: 'zhangbao', text: '兄长，八州渠帅皆已待命，今日之战切不可堕了太平道声势。' },
          { speaker: 'zhangjiao', text: '二弟护定两翼，务必约束部众，莫使队伍一战即散。' }
        ]
      },
      {
        id: 'syn_zhangbao_zhangliang',
        title: '地人二公 · 冀州死战',
        pair: ['zhangbao', 'zhangliang'],
        lines: [
          { speaker: 'zhangliang', text: '二哥，官军甲仗精良，硬拼吃亏，不如先由你施策扰其阵脚！' },
          { speaker: 'zhangbao', text: '三弟说得在理。待我符令起势，你便率枪兵直插其中军！' }
        ]
      },
      {
        id: 'syn_lijue_guosi',
        title: '西凉旧党 · 暂且合兵',
        pair: ['lijue', 'guosi'],
        lines: [
          { speaker: 'lijue', text: '阿多，平日长安城里咱俩虽常起龌龊，今日外敌当前，可别各自藏私！' },
          { speaker: 'guosi', text: '废话少说！先打破眼前这支兵马，城中地盘回头再分！' }
        ]
      },
      {
        id: 'syn_caiyong_caiyan',
        title: '父女文脉 · 乱世存典',
        pair: ['caiyong', 'caiyan'],
        lines: [
          { speaker: 'caiyong', text: '文姬，兵燹四起，汉家数百年典籍散佚甚多，为父最忧此事。' },
          { speaker: 'caiyan', text: '父亲宽心，昔年家中藏书女儿多能背诵，必竭力保全这份文脉。' }
        ]
      },
      {
        id: 'syn_chenshou_qiaozhou',
        title: '史家师徒 · 纪事求实',
        pair: ['chenshou', 'qiaozhou'],
        lines: [
          { speaker: 'qiaozhou', text: '承祚，乱世兴亡各有立场，他日若修三国之史，切忌妄加褒贬。' },
          { speaker: 'chenshou', text: '弟子谨记师训。亲见今日沙场人物，方知史笔之下皆是血肉性命。' }
        ]
      },
      {
        id: 'syn_wangjun_duyu',
        title: '平吴水陆 · 楼船东下',
        pair: ['wangjun', 'duyu'],
        lines: [
          { speaker: 'wangjun', text: '元凯，益州所造楼船皆已顺流而下，江面铁索拦不住我军！' },
          { speaker: 'duyu', text: '士治水师既成破竹之势，便请直指石头城，我率陆军在南岸接应。' }
        ]
      },
      {
        id: 'syn_simahui_pangdegong',
        title: '襄阳旧识 · 卧龙凤雏',
        pair: ['simahui', 'pangdegong'],
        lines: [
          { speaker: 'pangdegong', text: '德操，昔年我等在岘山南品题后辈，想不到如今皆成了搅动天下之人。' },
          { speaker: 'simahui', text: '时势造英雄，亦磨英雄。今日既出山相助，且看这盘棋局如何收官。' }
        ]
      }
    ]
  };

  function resolveSpeakerName(id) {
    if (!id) return '';
    var norm = (TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') ? TSG.Assets.resolveAssetId(id) : id;
    var g = (TSG.GENERALS && (TSG.GENERALS[norm] || TSG.GENERALS[id]))
      || (TSG.EXTRA_BATTLE_TEMPLATES && (TSG.EXTRA_BATTLE_TEMPLATES[norm] || TSG.EXTRA_BATTLE_TEMPLATES[id]))
      || (TSG.ROSTER_EXT && (TSG.ROSTER_EXT[norm] || TSG.ROSTER_EXT[id]))
      || (TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function' && (TSG.RosterCatalog.getById(norm) || TSG.RosterCatalog.getById(id)));
    return (g && g.name) || id;
  }

  function collectUnitIds(units) {
    var set = Object.create(null);
    if (!Array.isArray(units)) return set;
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (!u) continue;
      if (typeof u.soldiers === 'number' && u.soldiers <= 0) continue;
      var raw = u.baseId || u.tplId || u.id;
      if (typeof raw !== 'string' || !raw) continue;
      var norm = (TSG.Assets && typeof TSG.Assets.resolveAssetId === 'function') ? TSG.Assets.resolveAssetId(raw) : raw;
      set[raw] = true;
      set[norm] = true;
    }
    return set;
  }

  function validEntry(entry, seen) {
    return entry && typeof entry.id === 'string' && entry.id && !seen[entry.id] &&
      Array.isArray(entry.pair) && entry.pair.length === 2 && entry.pair[0] !== entry.pair[1] &&
      Array.isArray(entry.lines) && entry.lines.length > 0;
  }

  function validLines(entry, state) {
    return entry.lines.every(function (line) {
      return line && typeof line.speaker === 'string' && line.speaker.trim() && entry.pair.includes(line.speaker) &&
        !TSG.isSpeakerDeceased?.(resolveSpeakerName(line.speaker), state) &&
        typeof line.text === 'string' && line.text.trim();
    });
  }

  function toBeats(entry, stage) {
    if (!entry || !Array.isArray(entry.lines)) return [];
    return entry.lines.map(function (ln) {
      var sid = ln.speaker;
      return {
        speaker: resolveSpeakerName(sid),
        portraitId: sid,
        stage: stage || 'on_battle_open',
        text: ln.text,
      };
    });
  }

  // 声明式触发查询：优先级 1（对手交锋 enemyEncounter，双向对称匹配）> 优先级 2（同队共阵 partySynergy），单场最多返回 1 组并标记已读
  TSG.findTriggerDialogueForBattle = function (party, enemies, state) {
    var bank = TSG.Data && TSG.Data.TriggerDialogues;
    if (!bank || (state != null && typeof state !== 'object')) return null;
    if (state && (!state.seenTriggerDialogues || Array.isArray(state.seenTriggerDialogues) || typeof state.seenTriggerDialogues !== 'object')) {
      state.seenTriggerDialogues = {};
    }
    var seen = (state && state.seenTriggerDialogues) || {};
    var allySet = collectUnitIds(party);
    var enemySet = collectUnitIds(enemies);

    var encList = Array.isArray(bank.enemyEncounter) ? bank.enemyEncounter : [];
    for (var i = 0; i < encList.length; i++) {
      var e = encList[i];
      if (!validEntry(e, seen)) continue;
      var a = e.pair[0], b = e.pair[1];
      if ((allySet[a] && enemySet[b]) || (allySet[b] && enemySet[a])) {
        if (!validLines(e, state)) continue;
        seen[e.id] = true;
        return { id: e.id, kind: 'enemyEncounter', title: e.title, pair: e.pair, beats: toBeats(e, 'on_battle_open') };
      }
    }

    var synList = Array.isArray(bank.partySynergy) ? bank.partySynergy : [];
    for (var j = 0; j < synList.length; j++) {
      var s = synList[j];
      if (!validEntry(s, seen)) continue;
      if (allySet[s.pair[0]] && allySet[s.pair[1]] && validLines(s, state)) {
        seen[s.id] = true;
        return { id: s.id, kind: 'partySynergy', title: s.title, pair: s.pair, beats: toBeats(s, 'on_battle_open') };
      }
    }
    return null;
  };

  // 城村/营地闲谈复用：按当前队伍抽取未读 partySynergy（只看不消耗，由播放处调用 markTriggerDialogueSeen）
  TSG.peekTriggerSynergyForParty = function (state) {
    var bank = TSG.Data && TSG.Data.TriggerDialogues;
    if (!bank || !state) return null;
    var seen = (state.seenTriggerDialogues && typeof state.seenTriggerDialogues === 'object') ? state.seenTriggerDialogues : {};
    var allySet = collectUnitIds(state.party);
    var synList = Array.isArray(bank.partySynergy) ? bank.partySynergy : [];
    for (var i = 0; i < synList.length; i++) {
      var s = synList[i];
      if (!validEntry(s, seen)) continue;
      if (allySet[s.pair[0]] && allySet[s.pair[1]] && validLines(s, state)) {
        return { id: s.id, kind: 'partySynergy', title: s.title, pair: s.pair, beats: toBeats(s, 'camp_banter') };
      }
    }
    return null;
  };

  TSG.markTriggerDialogueSeen = function (state, id) {
    if (!state || typeof state !== 'object' || !id) return;
    if (!state.seenTriggerDialogues || Array.isArray(state.seenTriggerDialogues) || typeof state.seenTriggerDialogues !== 'object') {
      state.seenTriggerDialogues = {};
    }
    state.seenTriggerDialogues[id] = true;
  };
})(window.TSG = window.TSG || {});
