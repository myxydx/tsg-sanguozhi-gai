(function () {
  window.TSG = window.TSG || {};

  // 本地高清立绘与资产预加载器（兼容 file:// 双击，仅使用 Image + drawImage，严禁 fetch / getImageData）
  // Task 001：精确 MANIFEST 零 404 盲探 + 分批非阻塞预加载 + 全量配对审计
  var PORTRAIT_FILES = {
    bingzhou: 'assets/portraits/bingzhou.jpg',
    bocai: 'assets/portraits/bocai.jpg',
    budugen: 'assets/portraits/budugen.jpg',
    buzhi: 'assets/portraits/buzhi.jpg',
    caimao: 'assets/portraits/caimao.jpg',
    caiyan: 'assets/portraits/caiyan.jpg',
    caiyong: 'assets/portraits/caiyong.jpg',
    cangci: 'assets/portraits/cangci.jpg',
    caocao: 'assets/portraits/caocao.jpg',
    caochun: 'assets/portraits/caochun.jpg',
    caohong: 'assets/portraits/caohong.jpg',
    caopi: 'assets/portraits/caopi.jpg',
    caoren: 'assets/portraits/caoren.jpg',
    caoxiu: 'assets/portraits/caoxiu.jpg',
    caozhang: 'assets/portraits/caozhang.jpg',
    caozhen: 'assets/portraits/caozhen.jpg',
    caozhi: 'assets/portraits/caozhi.jpg',
    changqu: 'assets/portraits/changqu.jpg',
    chen_dao: 'assets/portraits/chen_dao.jpg',
    chendeng: 'assets/portraits/chendeng.jpg',
    chengong: 'assets/portraits/chengong.jpg',
    chengpu: 'assets/portraits/chengpu.jpg',
    chengyu: 'assets/portraits/chengyu.jpg',
    chengyuanzhi: 'assets/portraits/chengyuanzhi.jpg',
    chenlin: 'assets/portraits/chenlin.jpg',
    chenqun: 'assets/portraits/chenqun.jpg',
    chenshou: 'assets/portraits/chenshou.jpg',
    chentai: 'assets/portraits/chentai.jpg',
    chenwu: 'assets/portraits/chenwu.jpg',
    chenzhen: 'assets/portraits/chenzhen.jpg',
    chunyuqiong: 'assets/portraits/chunyuqiong.jpg',
    cuiyan: 'assets/portraits/cuiyan.jpg',
    dengai: 'assets/portraits/dengai.jpg',
    dengmao: 'assets/portraits/dengmao.jpg',
    dengzhi: 'assets/portraits/dengzhi.jpg',
    dianwei: 'assets/portraits/dianwei.jpg',
    dingfeng: 'assets/portraits/dingfeng.jpg',
    donghe: 'assets/portraits/donghe.jpg',
    dongxi: 'assets/portraits/dongxi.jpg',
    dongyun: 'assets/portraits/dongyun.jpg',
    dongzhao: 'assets/portraits/dongzhao.jpg',
    dongzhuo: 'assets/portraits/dongzhuo.jpg',
    duji: 'assets/portraits/duji.jpg',
    duyu: 'assets/portraits/duyu.jpg',
    fazheng: 'assets/portraits/fazheng.jpg',
    feiyao: 'assets/portraits/feiyao.jpg',
    feiyi: 'assets/portraits/feiyi.jpg',
    fuqian: 'assets/portraits/fuqian.jpg',
    furong: 'assets/portraits/furong.jpg',
    ganning: 'assets/portraits/ganning.jpg',
    gaoding: 'assets/portraits/gaoding.jpg',
    gaolan: 'assets/portraits/gaolan.jpg',
    gaoshun: 'assets/portraits/gaoshun.jpg',
    gaoxiang: 'assets/portraits/gaoxiang.jpg',
    gongsundu: 'assets/portraits/gongsundu.jpg',
    gongsunyuan: 'assets/portraits/gongsunyuan.jpg',
    gongsunzan: 'assets/portraits/gongsunzan.jpg',
    guanhai: 'assets/portraits/guanhai.jpg',
    guanning: 'assets/portraits/guanning.jpg',
    guanping: 'assets/portraits/guanping.jpg',
    guanqiujian: 'assets/portraits/guanqiujian.jpg',
    guanxing: 'assets/portraits/guanxing.jpg',
    guanyu: 'assets/portraits/guanyu.jpg',
    guohuai: 'assets/portraits/guohuai.jpg',
    guojia: 'assets/portraits/guojia.jpg',
    guosi: 'assets/portraits/guosi.jpg',
    guotu: 'assets/portraits/guotu.jpg',
    guyong: 'assets/portraits/guyong.jpg',
    handang: 'assets/portraits/handang.jpg',
    hansui: 'assets/portraits/hansui.jpg',
    haozhao: 'assets/portraits/haozhao.jpg',
    hebei: 'assets/portraits/hebei.jpg',
    heqi: 'assets/portraits/heqi.jpg',
    huahe: 'assets/portraits/huahe.jpg',
    huangchengyan: 'assets/portraits/huangchengyan.jpg',
    huangfusong: 'assets/portraits/huangfusong.jpg',
    huanggai: 'assets/portraits/huanggai.jpg',
    huangjin: 'assets/portraits/huangjin.jpg',
    huangquan: 'assets/portraits/huangquan.jpg',
    huangyueying: 'assets/portraits/huangyueying.jpg',
    huangzhong: 'assets/portraits/huangzhong.jpg',
    huangzu: 'assets/portraits/huangzu.jpg',
    huatuo: 'assets/portraits/huatuo_clinic.jpg',
    diaochan: 'assets/portraits/diaochan.jpg',
    huaxin: 'assets/portraits/huaxin.jpg',
    huaxiong: 'assets/portraits/huaxiong.jpg',
    hubao: 'assets/portraits/hubao.jpg',
    huchuquan: 'assets/portraits/huchuquan.jpg',
    huojun: 'assets/portraits/huojun.jpg',
    huoyi: 'assets/portraits/huoyi.jpg',
    jiangji: 'assets/portraits/jiangji.jpg',
    jiangqin: 'assets/portraits/jiangqin.jpg',
    jiangwan: 'assets/portraits/jiangwan.jpg',
    jiangwei: 'assets/portraits/jiangwei.jpg',
    jianyon: 'assets/portraits/jianyon.jpg',
    jiaxu: 'assets/portraits/jiaxu.jpg',
    jiling: 'assets/portraits/jiling.jpg',
    jinbing: 'assets/portraits/jinbing.jpg',
    jingbing: 'assets/portraits/jingbing.jpg',
    jingnu: 'assets/portraits/jingnu.jpg',
    jingshui: 'assets/portraits/jingshui.jpg',
    jinqi: 'assets/portraits/jinqi.jpg',
    jinshui: 'assets/portraits/jinshui.jpg',
    jufu: 'assets/portraits/jufu.jpg',
    jushou: 'assets/portraits/jushou.jpg',
    kanze: 'assets/portraits/kanze.jpg',
    kebineng: 'assets/portraits/kebineng.jpg',
    kongrong: 'assets/portraits/kongrong.jpg',
    lejin: 'assets/portraits/lejin.jpg',
    liangbu: 'assets/portraits/liangbu.jpg',
    liangxi: 'assets/portraits/liangxi.jpg',
    liaohua: 'assets/portraits/liaohua.jpg',
    liaoli: 'assets/portraits/liaoli.jpg',
    lidian: 'assets/portraits/lidian.jpg',
    lihui: 'assets/portraits/lihui.jpg',
    lijue: 'assets/portraits/lijue.jpg',
    lingtong: 'assets/portraits/lingtong.jpg',
    liuba: 'assets/portraits/liuba.jpg',
    liubei: 'assets/portraits/liubei.jpg',
    liubiao: 'assets/portraits/liubiao.jpg',
    liufeng: 'assets/portraits/liufeng.jpg',
    liushan: 'assets/portraits/liushan.jpg',
    liuyan: 'assets/portraits/liuyan.jpg',
    liuye: 'assets/portraits/liuye.jpg',
    liuyin: 'assets/portraits/liuyin.jpg',
    liuyu: 'assets/portraits/liuyu.jpg',
    liuzhang: 'assets/portraits/liuzhang.jpg',
    liyan: 'assets/portraits/liyan.jpg',
    luji_wu: 'assets/portraits/luji_wu.jpg',
    lukang: 'assets/portraits/lukang.jpg',
    lumeng: 'assets/portraits/lumeng.jpg',
    luoxian: 'assets/portraits/luoxian.jpg',
    lusu: 'assets/portraits/lusu.jpg',
    luxun: 'assets/portraits/luxun.jpg',
    luzhi: 'assets/portraits/luzhi.jpg',
    lvbu: 'assets/portraits/lvbu.jpg',
    lvdai: 'assets/portraits/lvdai.jpg',
    lvkai: 'assets/portraits/lvkai.jpg',
    lvyi: 'assets/portraits/lvyi.jpg',
    machao: 'assets/portraits/machao.jpg',
    madai: 'assets/portraits/madai.jpg',
    maliang: 'assets/portraits/maliang.jpg',
    manchong: 'assets/portraits/manchong.jpg',
    masu: 'assets/portraits/masu.jpg',
    mateng: 'assets/portraits/mateng.jpg',
    mazhong: 'assets/portraits/mazhong.jpg',
    mengda: 'assets/portraits/mengda.jpg',
    menghuo: 'assets/portraits/menghuo.jpg',
    midang: 'assets/portraits/midang.jpg',
    mizhu: 'assets/portraits/mizhu.jpg',
    pangde: 'assets/portraits/pangde.jpg',
    pangdegong: 'assets/portraits/pangdegong.jpg',
    pangtong: 'assets/portraits/pangtong.jpg',
    panzhang: 'assets/portraits/panzhang.jpg',
    peixiu: 'assets/portraits/peixiu.jpg',
    qiangdi: 'assets/portraits/qiangdi.jpg',
    qiaozhou: 'assets/portraits/qiaozhou.jpg',
    qinmi: 'assets/portraits/qinmi.jpg',
    qiuliju: 'assets/portraits/qiuliju.jpg',
    quancong: 'assets/portraits/quancong.jpg',
    quyi: 'assets/portraits/quyi.jpg',
    shamoke: 'assets/portraits/shamoke.jpg',
    shanyue: 'assets/portraits/shanyue.jpg',
    shanzei: 'assets/portraits/shanzei.jpg',
    shenpei: 'assets/portraits/shenpei.jpg',
    shixie: 'assets/portraits/shixie.jpg',
    shubu: 'assets/portraits/shubu.jpg',
    shuijun: 'assets/portraits/shuijun.jpg',
    shunu: 'assets/portraits/shunu.jpg',
    shuqi: 'assets/portraits/shuqi.jpg',
    simafu: 'assets/portraits/simafu.jpg',
    simahui: 'assets/portraits/simahui.jpg',
    simalang: 'assets/portraits/simalang.jpg',
    simashi: 'assets/portraits/simashi.jpg',
    simayan: 'assets/portraits/simayan.jpg',
    simayi: 'assets/portraits/simayi.jpg',
    simazhao: 'assets/portraits/simazhao.jpg',
    sunce: 'assets/portraits/sunce.jpg',
    sunhuan: 'assets/portraits/sunhuan.jpg',
    sunjian: 'assets/portraits/sunjian.jpg',
    sunqian: 'assets/portraits/sunqian.jpg',
    sunquan: 'assets/portraits/sunquan.jpg',
    tadun: 'assets/portraits/tadun.jpg',
    taishici: 'assets/portraits/taishici.jpg',
    tangbin: 'assets/portraits/tangbin.jpg',
    taohuang: 'assets/portraits/taohuang.jpg',
    taoqian: 'assets/portraits/taoqian.jpg',
    tianchou: 'assets/portraits/tianchou.jpg',
    tianfeng: 'assets/portraits/tianfeng.jpg',
    tianyu: 'assets/portraits/tianyu.jpg',
    wangcan: 'assets/portraits/wangcan.jpg',
    wangji: 'assets/portraits/wangji.jpg',
    wangjun: 'assets/portraits/wangjun.jpg',
    wangkang: 'assets/portraits/wangkang.jpg',
    wanglang: 'assets/portraits/wanglang.jpg',
    wangling: 'assets/portraits/wangling.jpg',
    wangping: 'assets/portraits/wangping.jpg',
    wangshuang: 'assets/portraits/wangshuang.jpg',
    wangyun: 'assets/portraits/wangyun.jpg',
    weibu: 'assets/portraits/weibu.jpg',
    weiguan: 'assets/portraits/weiguan.jpg',
    weinu: 'assets/portraits/weinu.jpg',
    weiqi: 'assets/portraits/weiqi.jpg',
    weishui: 'assets/portraits/weishui.jpg',
    weiyan: 'assets/portraits/weiyan.jpg',
    weizhao: 'assets/portraits/weizhao.jpg',
    wenchou: 'assets/portraits/wenchou.jpg',
    wenpin: 'assets/portraits/wenpin.jpg',
    wenqin: 'assets/portraits/wenqin.jpg',
    wenyang: 'assets/portraits/wenyang.jpg',
    wuban: 'assets/portraits/wuban.jpg',
    wudang: 'assets/portraits/wudang.jpg',
    wuyan: 'assets/portraits/wuyan.jpg',
    wuyi: 'assets/portraits/wuyi.jpg',
    xiahouba: 'assets/portraits/xiahouba.jpg',
    xiahoudun: 'assets/portraits/xiahoudun.jpg',
    xiahouyuan: 'assets/portraits/xiahouyuan.jpg',
    xiangchong: 'assets/portraits/xiangchong.jpg',
    xianglang: 'assets/portraits/xianglang.jpg',
    xiliang: 'assets/portraits/xiliang.jpg',
    xinpi: 'assets/portraits/xinpi.jpg',
    xizheng: 'assets/portraits/xizheng.jpg',
    xuchu: 'assets/portraits/xuchu.jpg',
    xuezong: 'assets/portraits/xuezong.jpg',
    xuhuang: 'assets/portraits/xuhuang.jpg',
    xujing: 'assets/portraits/xujing.jpg',
    xunyou: 'assets/portraits/xunyou.jpg',
    xunyu: 'assets/portraits/xunyu.jpg',
    xushao: 'assets/portraits/xushao.jpg',
    xusheng: 'assets/portraits/xusheng.jpg',
    xushu: 'assets/portraits/xushu.jpg',
    xuyou: 'assets/portraits/xuyou.jpg',
    xuzhi: 'assets/portraits/xuzhi.jpg',
    xuzubing: 'assets/portraits/xuzubing.jpg',
    yanbaihu: 'assets/portraits/yanbaihu.jpg',
    yangfu: 'assets/portraits/yangfu.jpg',
    yanghu: 'assets/portraits/yanghu.jpg',
    yangyi: 'assets/portraits/yangyi.jpg',
    yanliang: 'assets/portraits/yanliang.jpg',
    yanpu: 'assets/portraits/yanpu.jpg',
    yanyan: 'assets/portraits/yanyan.jpg',
    yiji: 'assets/portraits/yiji.jpg',
    yongkai: 'assets/portraits/yongkai.jpg',
    yuanshao: 'assets/portraits/yuanshao.jpg',
    yuanshu: 'assets/portraits/yuanshu.jpg',
    yufan: 'assets/portraits/yufan.jpg',
    yujin: 'assets/portraits/yujin.jpg',
    zangba: 'assets/portraits/zangba.jpg',
    zhangbao: 'assets/portraits/zhangbao.jpg',
    zhangbao_shu: 'assets/portraits/zhangbao_shu.jpg',
    zhangfei: 'assets/portraits/zhangfei.jpg',
    zhanghe: 'assets/portraits/zhanghe.jpg',
    zhanghong: 'assets/portraits/zhanghong.jpg',
    zhanghua: 'assets/portraits/zhanghua.jpg',
    zhangji_wei: 'assets/portraits/zhangji_wei.jpg',
    zhangjiao: 'assets/portraits/zhangjiao.jpg',
    zhangliang: 'assets/portraits/zhangliang.jpg',
    zhangliao: 'assets/portraits/zhangliao.jpg',
    zhanglu: 'assets/portraits/zhanglu.jpg',
    zhangren: 'assets/portraits/zhangren.jpg',
    zhangshao: 'assets/portraits/zhangshao.jpg',
    zhangxiu: 'assets/portraits/zhangxiu.jpg',
    zhangyan: 'assets/portraits/zhangyan.jpg',
    zhangyi_bo: 'assets/portraits/zhangyi_bo.jpg',
    zhangyi_ni: 'assets/portraits/zhangyi_ni.jpg',
    zhangzhao: 'assets/portraits/zhangzhao.jpg',
    zhaotong: 'assets/portraits/zhaotong.jpg',
    zhaoyun: 'assets/portraits/zhaoyun.jpg',
    zhenghun: 'assets/portraits/zhenghun.jpg',
    zhonghui: 'assets/portraits/zhonghui.jpg',
    zhongyao: 'assets/portraits/zhongyao.jpg',
    zhoutai: 'assets/portraits/zhoutai.jpg',
    zhouyu: 'assets/portraits/zhouyu.jpg',
    zhubao: 'assets/portraits/zhubao.jpg',
    zhugedan: 'assets/portraits/zhugedan.jpg',
    zhugejin: 'assets/portraits/zhugejin.jpg',
    zhugeke: 'assets/portraits/zhugeke.jpg',
    zhugeliang: 'assets/portraits/zhugeliang.jpg',
    zhugezhan: 'assets/portraits/zhugezhan.jpg',
    zhuhuan: 'assets/portraits/zhuhuan.jpg',
    zhujun: 'assets/portraits/zhujun.jpg',
    zhuran: 'assets/portraits/zhuran.jpg',
    zongyu: 'assets/portraits/zongyu.jpg',
    zulang: 'assets/portraits/zulang.jpg',
  };

  var PENDING_PORTRAIT_IDS = [];

  var BG_FILES = {
    battle_cave: 'assets/bg/battle_cave.jpg',
    battle_chibi: 'assets/bg/battle_chibi.jpg',
    battle_forest: 'assets/bg/battle_forest.jpg',
    battle_hulao: 'assets/bg/battle_hulao.jpg',
    battle_jianye: 'assets/bg/battle_jianye.jpg',
    battle_mountain: 'assets/bg/battle_mountain.jpg',
    battle_plain: 'assets/bg/battle_plain.jpg',
    battle_siege: 'assets/bg/battle_siege.jpg',
    battle_water: 'assets/bg/battle_water.jpg',
    battle_wuzhang: 'assets/bg/battle_wuzhang.jpg',
    ending_shuhan: 'assets/bg/ending_shuhan.jpg',
    title_main: 'assets/bg/title_main.jpg',
  };

  // 扩展标志性战役背景（独立于既有 12 背景契约，自动预加载并由 LANDMARK_BG_ROUTES 路由）
  var EXTRA_BG_FILES = {
    battle_guandu: 'assets/bg/battle_guandu.jpg',
    battle_changban: 'assets/bg/battle_changban.jpg',
    battle_yiling: 'assets/bg/battle_yiling.jpg',
    battle_dingjunshan: 'assets/bg/battle_dingjunshan.jpg',
    battle_jiange: 'assets/bg/battle_jiange.jpg',
    battle_baidi: 'assets/bg/battle_baidi.jpg',
    cutscene_peach_oath: 'assets/bg/cutscene_peach_oath.jpg',
    cutscene_chushibiao: 'assets/bg/cutscene_chushibiao.jpg',
    cutscene_wuzhang_star: 'assets/bg/cutscene_wuzhang_star.jpg',
    cutscene_chibi_fire: 'assets/bg/cutscene_chibi_fire.jpg',
    cutscene_baidi_entrust: 'assets/bg/cutscene_baidi_entrust.jpg',
    cutscene_taikang_wu: 'assets/bg/cutscene_taikang_wu.jpg',
    cutscene_uprising: 'assets/bg/cutscene_uprising.jpg',
    cutscene_duel: 'assets/bg/cutscene_duel.jpg',
    cutscene_yellow_turban: 'assets/bg/cutscene_yellow_turban.jpg',
    cutscene_hulao_three: 'assets/bg/cutscene_hulao_three.jpg',
    cutscene_xuzhou_entrust: 'assets/bg/cutscene_xuzhou_entrust.jpg',
    cutscene_five_passes: 'assets/bg/cutscene_five_passes.jpg',
    cutscene_guandu_wuchao: 'assets/bg/cutscene_guandu_wuchao.jpg',
    cutscene_longzhong_plan: 'assets/bg/cutscene_longzhong_plan.jpg',
    cutscene_changban_bridge: 'assets/bg/cutscene_changban_bridge.jpg',
    cutscene_jiangdong_oath: 'assets/bg/cutscene_jiangdong_oath.jpg',
    cutscene_hanzhong_entry: 'assets/bg/cutscene_hanzhong_entry.jpg',
    cutscene_dingjun_hill: 'assets/bg/cutscene_dingjun_hill.jpg',
    cutscene_fan_flood: 'assets/bg/cutscene_fan_flood.jpg',
    cutscene_yiling_fire: 'assets/bg/cutscene_yiling_fire.jpg',
    cutscene_nanman_pacify: 'assets/bg/cutscene_nanman_pacify.jpg',
    cutscene_tianshui_jiangwei: 'assets/bg/cutscene_tianshui_jiangwei.jpg',
    cutscene_jieting_fall: 'assets/bg/cutscene_jieting_fall.jpg',
    cutscene_kongcheng_lute: 'assets/bg/cutscene_kongcheng_lute.jpg',
    cutscene_gaopingling: 'assets/bg/cutscene_gaopingling.jpg',
    cutscene_taoxi_victory: 'assets/bg/cutscene_taoxi_victory.jpg',
    cutscene_jiange_last_stand: 'assets/bg/cutscene_jiange_last_stand.jpg',
    cutscene_yinping_march: 'assets/bg/cutscene_yinping_march.jpg',
    cutscene_xiling_lukang: 'assets/bg/cutscene_xiling_lukang.jpg',
    cutscene_if_changan_fall: 'assets/bg/cutscene_if_changan_fall.jpg',
    cutscene_if_luoyang_han: 'assets/bg/cutscene_if_luoyang_han.jpg',
    cutscene_ending_peace: 'assets/bg/cutscene_ending_peace.jpg',
  };

  var CORE_BATTLE_FILES = {
    caocao_2f: 'assets/battle/caocao_2f.png',
    caoren_2f: 'assets/battle/caoren_2f.png',
    dengai_2f: 'assets/battle/dengai_2f.png',
    dongzhuo_2f: 'assets/battle/dongzhuo_2f.png',
    ganning_2f: 'assets/battle/ganning_2f.png',
    guanyu_2f: 'assets/battle/guanyu_2f.png',
    guohuai_2f: 'assets/battle/guohuai_2f.png',
    guojia_2f: 'assets/battle/guojia_2f.png',
    huangzhong_2f: 'assets/battle/huangzhong_2f.png',
    huaxiong_2f: 'assets/battle/huaxiong_2f.png',
    jiangwei_2f: 'assets/battle/jiangwei_2f.png',
    jianyon_2f: 'assets/battle/jianyon_2f.png',
    liubei_2f: 'assets/battle/liubei_2f.png',
    lumeng_2f: 'assets/battle/lumeng_2f.png',
    luxun_2f: 'assets/battle/luxun_2f.png',
    lvbu_2f: 'assets/battle/lvbu_2f.png',
    machao_2f: 'assets/battle/machao_2f.png',
    pangtong_2f: 'assets/battle/pangtong_2f.png',
    simayan_2f: 'assets/battle/simayan_2f.png',
    simayi_2f: 'assets/battle/simayi_2f.png',
    simazhao_2f: 'assets/battle/simazhao_2f.png',
    sunce_2f: 'assets/battle/sunce_2f.png',
    taishici_2f: 'assets/battle/taishici_2f.png',
    weiyan_2f: 'assets/battle/weiyan_2f.png',
    xiahoudun_2f: 'assets/battle/xiahoudun_2f.png',
    xiahouyuan_2f: 'assets/battle/xiahouyuan_2f.png',
    xuchu_2f: 'assets/battle/xuchu_2f.png',
    yuanshao_2f: 'assets/battle/yuanshao_2f.png',
    zhangfei_2f: 'assets/battle/zhangfei_2f.png',
    zhanghe_2f: 'assets/battle/zhanghe_2f.png',
    zhangjiao_2f: 'assets/battle/zhangjiao_2f.png',
    zhangliao_2f: 'assets/battle/zhangliao_2f.png',
    zhaoyun_2f: 'assets/battle/zhaoyun_2f.png',
    zhonghui_2f: 'assets/battle/zhonghui_2f.png',
    zhouyu_2f: 'assets/battle/zhouyu_2f.png',
    zhugeliang_2f: 'assets/battle/zhugeliang_2f.png',
  };

  // TASK-19 / 1226 · 7 张敌方通用与早期敌将 2 帧精灵（80×40 RGBA，单格 40×40，面向右；不改动 MANIFEST.battle 36 名将计数）
  var ENEMY_BATTLE_FILES = {
    chengyuanzhi_2f: 'assets/battle/chengyuanzhi_2f.png',
    dengmao_2f: 'assets/battle/dengmao_2f.png',
    enemy_general_2f: 'assets/battle/enemy_general_2f.png',
    guanbing_2f: 'assets/battle/guanbing_2f.png',
    huangjin_2f: 'assets/battle/huangjin_2f.png',
    huangjin_archer_2f: 'assets/battle/huangjin_archer_2f.png',
    shanzei_2f: 'assets/battle/shanzei_2f.png',
  };

  // GPT 美术补完 · 33 组扩展战斗双帧精灵（96×48 RGBA，统一面朝左，实现全库 76/76 100% 覆盖）
  var EXTRA_BATTLE_FILES = {
    zhangbao_2f: 'assets/battle/zhangbao_2f.png',
    zhangliang_2f: 'assets/battle/zhangliang_2f.png',
    yanliang_2f: 'assets/battle/yanliang_2f.png',
    wenchou_2f: 'assets/battle/wenchou_2f.png',
    xiliang_2f: 'assets/battle/xiliang_2f.png',
    jingbing_2f: 'assets/battle/jingbing_2f.png',
    shuijun_2f: 'assets/battle/shuijun_2f.png',
    hubao_2f: 'assets/battle/hubao_2f.png',
    jinbing_2f: 'assets/battle/jinbing_2f.png',
    wangping_2f: 'assets/battle/wangping_2f.png',
    jiaxu_2f: 'assets/battle/jiaxu_2f.png',
    zhangren_2f: 'assets/battle/zhangren_2f.png',
    sunjian_2f: 'assets/battle/sunjian_2f.png',
    chengpu_2f: 'assets/battle/chengpu_2f.png',
    huanggai_2f: 'assets/battle/huanggai_2f.png',
    chengong_2f: 'assets/battle/chengong_2f.png',
    duyu_2f: 'assets/battle/duyu_2f.png',
    lukang_2f: 'assets/battle/lukang_2f.png',
    caimao_2f: 'assets/battle/caimao_2f.png',
    yangyi_2f: 'assets/battle/yangyi_2f.png',
    jiangwan_2f: 'assets/battle/jiangwan_2f.png',
    gaoshun_2f: 'assets/battle/gaoshun_2f.png',
    guosi_2f: 'assets/battle/guosi_2f.png',
    lijue_2f: 'assets/battle/lijue_2f.png',
    zangba_2f: 'assets/battle/zangba_2f.png',
    lidian_2f: 'assets/battle/lidian_2f.png',
    wenpin_2f: 'assets/battle/wenpin_2f.png',
    yujin_2f: 'assets/battle/yujin_2f.png',
    wuyi_2f: 'assets/battle/wuyi_2f.png',
    huangquan_2f: 'assets/battle/huangquan_2f.png',
    caohong_2f: 'assets/battle/caohong_2f.png',
    caozhen_2f: 'assets/battle/caozhen_2f.png',
    wangshuang_2f: 'assets/battle/wangshuang_2f.png',
    // GPT 美术补完 · 15 组特色阵营兵种双帧精灵（96×48 RGBA，统一面朝左，全库 91/91 100% 覆盖）
    hebei_2f: 'assets/battle/hebei_2f.png',
    xuzubing_2f: 'assets/battle/xuzubing_2f.png',
    bingzhou_2f: 'assets/battle/bingzhou_2f.png',
    liangbu_2f: 'assets/battle/liangbu_2f.png',
    weibu_2f: 'assets/battle/weibu_2f.png',
    weiqi_2f: 'assets/battle/weiqi_2f.png',
    weinu_2f: 'assets/battle/weinu_2f.png',
    weishui_2f: 'assets/battle/weishui_2f.png',
    jingshui_2f: 'assets/battle/jingshui_2f.png',
    jingnu_2f: 'assets/battle/jingnu_2f.png',
    shubu_2f: 'assets/battle/shubu_2f.png',
    shunu_2f: 'assets/battle/shunu_2f.png',
    shuqi_2f: 'assets/battle/shuqi_2f.png',
    jinqi_2f: 'assets/battle/jinqi_2f.png',
    jinshui_2f: 'assets/battle/jinshui_2f.png',
    // 8 套高精可复用通用武将模型（按阵营×文武/兵种适配全库众多武将）
    model_yellow_priest_2f: 'assets/battle/model_yellow_priest_2f.png',
    model_shu_general_2f: 'assets/battle/model_shu_general_2f.png',
    model_wei_general_2f: 'assets/battle/model_wei_general_2f.png',
    model_wu_general_2f: 'assets/battle/model_wu_general_2f.png',
    model_cavalry_general_2f: 'assets/battle/model_cavalry_general_2f.png',
    model_strategist_2f: 'assets/battle/model_strategist_2f.png',
    model_archer_general_2f: 'assets/battle/model_archer_general_2f.png',
    model_jin_general_2f: 'assets/battle/model_jin_general_2f.png',
  };

  // 仍使用 PNG 的扩展肖像
  var EXTRA_PORTRAIT_IDS = [];
  var EXTRA_PORTRAIT_FILES = {};
  EXTRA_PORTRAIT_IDS.forEach(function (pid) {
    EXTRA_PORTRAIT_FILES[pid] = 'assets/portraits/' + pid + '.png';
  });

  // 28 位重要武将分龄立绘表（12 三阶段青/中/老 + 16 双阶段 = 40 张 _young/_old.jpg，按纪年年龄自动切换）
  var AGE_PORTRAIT_RULES = {
    liubei:     { young: 34, old: 55 },
    guanyu:     { young: 35, old: 55 },
    zhangfei:   { young: 30, old: 52 },
    zhaoyun:    { young: 33, old: 58 },
    zhugeliang: { young: 34, old: 47 },
    caocao:     { young: 40, old: 58 },
    simayi:     { young: 40, old: 65 },
    sunquan:    { young: 28, old: 55 },
    jiangwei:   { young: 30, old: 58 },
    weiyan:     { young: 40, old: 53 },
    zhangliao:  { young: 30, old: 50 },
    luxun:      { young: 36, old: 55 },
    liaohua:    { old: 60 },
    zhangyi_bo: { old: 60 },
    wangping:   { old: 55 },
    dengzhi:    { old: 60 },
    xiahoudun:  { old: 58 },
    caoren:     { old: 50 },
    zhanghe:    { old: 58 },
    guohuai:    { old: 58 },
    dengai:     { old: 60 },
    duyu:       { old: 55 },
    simazhao:   { old: 50 },
    huangzhong: { young: 50 },
    chengpu:    { young: 45 },
    huanggai:   { young: 45 },
    lumeng:     { young: 32 },
    zhouyu:     { young: 28 },
  };
  var AGE_PORTRAIT_FILES = {};
  var CAMPAIGN_FACES = ['zhangjiao','zhangbao','zhangliang','corrupt_duyou','tax_captain','tax_archer','tax_bailiff','chengyuanzhi','dengmao'];
  var VILLAGE_FACES = ['__reserved_0','elder_woman','village_elder','farmer_woman'];
  Object.keys(AGE_PORTRAIT_RULES).forEach(function (hid) {
    var rule = AGE_PORTRAIT_RULES[hid];
    if (typeof rule.young === 'number') AGE_PORTRAIT_FILES[hid + '_young'] = 'assets/portraits/' + hid + '_young.jpg';
    if (typeof rule.old === 'number') AGE_PORTRAIT_FILES[hid + '_old'] = 'assets/portraits/' + hid + '_old.jpg';
  });

  var CORE_PORTRAIT_ORDER = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang'];

  // Task 006 · canonical(snake_case) <-> legacy ID 别名映射，杜绝 liu_bei vs liubei 静默回退
  var ID_ALIASES = {
    liu_bei: 'liubei',
    guan_yu: 'guanyu',
    zhang_fei: 'zhangfei',
    zhao_yun: 'zhaoyun',
    cao_cao: 'caocao',
    zhuge_liang: 'zhugeliang',
    chen_gong: 'chengong',
  };

  // Task 14.2 · 20 名新增高权重正史名人立绘预登记清单（tianyu 已在 pending_p1，chen_gong 别名指向 chengong）
  var TASK14_PORTRAIT_IDS = [
    'xunyou', 'zhongyao', 'cuiyan', 'manchong', 'duji',
    'chengyu', 'tianyu', 'mazhong', 'zhangyi_ni', 'luoxian',
    'qiaozhou', 'lvkai', 'zhangzhao', 'guyong', 'buzhi',
    'heqi', 'zhuhuan', 'chen_gong', 'zhanglu', 'kebineng',
  ];

      // Task 14.2 · 8 张通用原型底图键位（未落盘前零 404，由 PortraitVariants 兜底渲染）
  var ARCHETYPE_FILES = {
    arch_general_heavy: 'assets/portraits/archetypes/arch_general_heavy.jpg',
    arch_general_light: 'assets/portraits/archetypes/arch_general_light.jpg',
    arch_general_old: 'assets/portraits/archetypes/arch_general_old.jpg',
    arch_strategist: 'assets/portraits/archetypes/arch_strategist.jpg',
    arch_civil_official: 'assets/portraits/archetypes/arch_civil_official.jpg',
    arch_scribe: 'assets/portraits/archetypes/arch_scribe.jpg',
    arch_frontier: 'assets/portraits/archetypes/arch_frontier.jpg',
    arch_commoner: 'assets/portraits/archetypes/arch_commoner.jpg',
  };

  var LIVE_ARCHETYPE_FILES = {
    arch_civil_official: 'assets/portraits/archetypes/arch_civil_official.jpg',
    arch_commoner: 'assets/portraits/archetypes/arch_commoner.jpg',
    arch_frontier: 'assets/portraits/archetypes/arch_frontier.jpg',
    arch_general_heavy: 'assets/portraits/archetypes/arch_general_heavy.jpg',
    arch_general_light: 'assets/portraits/archetypes/arch_general_light.jpg',
    arch_general_old: 'assets/portraits/archetypes/arch_general_old.jpg',
    arch_scribe: 'assets/portraits/archetypes/arch_scribe.jpg',
    arch_strategist: 'assets/portraits/archetypes/arch_strategist.jpg',
  };

  // Task 16.5 · 5 大标志性战役/结局背景与 6 大地形兜底路由（缺图零 404 静默回退）
  var LANDMARK_BG_ROUTES = {
    qishan:        { bgKey: 'battle_mountain', fallbackMode: 'siege', weatherHint: 'clear', particlePreset: 'autumn_wind', label: '祁山秋色' },
    hulao:         { bgKey: 'battle_hulao',  fallbackMode: 'siege',  weatherHint: 'clear', particlePreset: 'embers',      label: '虎牢关烽烟' },
    guandu:        { bgKey: 'battle_guandu', fallbackMode: 'siege',  weatherHint: 'clear', particlePreset: 'embers',      label: '官渡乌巢夜火' },
    changban:      { bgKey: 'battle_changban',fallbackMode: 'plain', weatherHint: 'clear', particlePreset: 'autumn_wind', label: '长坂当阳桥' },
    changban_rearguard: { bgKey: 'battle_changban', fallbackMode: 'plain', weatherHint: 'clear', particlePreset: 'autumn_wind', label: '长坂当阳桥' },
    chibi:         { bgKey: 'battle_chibi',  fallbackMode: 'water',  weatherHint: 'wind',  particlePreset: 'fire_wind',   label: '赤壁东南风' },
    yiling:        { bgKey: 'battle_yiling', fallbackMode: 'forest', weatherHint: 'wind',  particlePreset: 'fire_wind',   label: '夷陵连营焦土' },
    dingjunshan:   { bgKey: 'battle_dingjunshan', fallbackMode: 'mountain', weatherHint: 'clear', particlePreset: 'autumn_wind', label: '定军山峻岭' },
    jiange:        { bgKey: 'battle_jiange', fallbackMode: 'mountain', weatherHint: 'wind',  particlePreset: 'rain_mist',   label: '剑阁雄关栈道' },
    jiange_defense:{ bgKey: 'battle_jiange', fallbackMode: 'mountain', weatherHint: 'wind',  particlePreset: 'rain_mist',   label: '剑阁雄关栈道' },
    baidi:         { bgKey: 'battle_baidi',  fallbackMode: 'water',  weatherHint: 'wind',  particlePreset: 'rain_mist',   label: '白帝城瞿塘暮江' },
    baidi_v:       { bgKey: 'battle_baidi',  fallbackMode: 'water',  weatherHint: 'wind',  particlePreset: 'rain_mist',   label: '白帝城瞿塘暮江' },
    wuzhang:       { bgKey: 'battle_wuzhang',fallbackMode: 'siege',  weatherHint: 'wind',  particlePreset: 'autumn_wind', label: '五丈原秋风' },
    jianye:        { bgKey: 'battle_jianye', fallbackMode: 'siege',  weatherHint: 'rain',  particlePreset: 'rain_mist',   label: '建业江雨' },
    ending_shuhan: { bgKey: 'ending_shuhan', fallbackMode: 'ending', weatherHint: 'clear', particlePreset: 'dawn_petals', label: '季汉长明' },
  };

  var TERRAIN_BG_ROUTES = {
    siege:    'battle_siege',
    cave:     'battle_cave',
    dungeon:  'battle_cave',
    plain:    'battle_plain',
    field:    'battle_plain',
    forest:   'battle_forest',
    mountain: 'battle_mountain',
    water:    'battle_water',
  };

  var optionalCache = {};
  var loadingPortraits = Object.create(null);

  function resolveAssetId(id) {
    if (!id) return '';
    var k = String(id);
    return typeof ID_ALIASES[k] === 'string' ? ID_ALIASES[k] : k;
  }

  function getAssetVersion() {
    if (typeof window !== 'undefined' && window.TSG_ASSET_VERSION) {
      return String(window.TSG_ASSET_VERSION);
    }
    return '1.2.2';
  }

  function setAssetVersion(ver) {
    if (!ver) return getAssetVersion();
    var v = String(ver);
    if (typeof window !== 'undefined') {
      window.TSG_ASSET_VERSION = v;
    }
    return v;
  }

  // Task 11.4 · 全量资产生产目录 CATALOG（仅声明式映射，未落盘项不发 404 请求）
  var PLANNED_BG_FILES = {
    battle_hulao: 'assets/bg/battle_hulao.jpg',
    battle_chibi: 'assets/bg/battle_chibi.jpg',
    battle_wuzhang: 'assets/bg/battle_wuzhang.jpg',
    battle_jianye: 'assets/bg/battle_jianye.jpg',
    ending_shuhan: 'assets/bg/ending_shuhan.jpg',
  };

  var AUDIO_CATALOG_FILES = {
    bgm_title: { path: 'assets/audio/bgm_title.mp3', tier: 'T1', group: 'spec07' },
    bgm_chronicle: { path: 'assets/audio/bgm_chronicle.mp3', tier: 'T1', group: 'spec07' },
    bgm_world: { path: 'assets/audio/bgm_world.mp3', tier: 'T1', group: 'spec07' },
    bgm_dungeon: { path: 'assets/audio/bgm_dungeon.mp3', tier: 'T1', group: 'spec07' },
    bgm_battle: { path: 'assets/audio/bgm_battle.mp3', tier: 'T1', group: 'spec07' },
    bgm_boss: { path: 'assets/audio/bgm_boss.mp3', tier: 'T1', group: 'spec07' },
    bgm_ending_hist: { path: 'assets/audio/bgm_ending_hist.mp3', tier: 'T2', group: 'ending' },
    bgm_epitaph: { path: 'assets/audio/bgm_epitaph.mp3', tier: 'T2', group: 'ending' },
  };

  var T1_IDS = [
    'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'caocao',
    'huangzhong', 'machao', 'weiyan', 'jiangwei', 'pangtong',
    'zhangjiao', 'lvbu', 'dongzhuo', 'yuanshao', 'zhouyu',
    'simayi', 'simazhao', 'simayan', 'dengai', 'zhonghui',
  ];

  var T2_IDS = [
    'zhangliao', 'zhugejin', 'luxun', 'lumeng', 'xiahouba', 'guohuai',
    'menghuo', 'tianyu', 'lukang', 'wudang', 'qiangdi',
    'jianyon', 'huaxiong', 'caoren', 'zhanghe', 'guojia',
    'xiahoudun', 'xiahouyuan', 'xuchu', 'sunce', 'ganning', 'taishici',
    'duyu', 'chengpu', 'huanggai', 'sunjian', 'chengong', 'caimao',
    'yanliang', 'wenchou', 'zhangbao', 'zhangliang', 'huangyueying', 'tianchou',
  ];

  // TASK-27.2 · 声明式战斗双帧精灵原始朝向表（按 43 张实图逐张核验：'right' 原图朝右 / 'left' 原图朝左）
  // 战斗渲染层统一按「我方朝右、敌方朝左」计算水平翻转，根治敌我背对 Bug
  var SPRITE_NATIVE_FACING = {
    zhangbao: 'left', zhangliang: 'left', yanliang: 'left', wenchou: 'left',
    xiliang: 'left', jingbing: 'left', shuijun: 'left', hubao: 'left',
    jinbing: 'left', wangping: 'left', jiaxu: 'left', zhangren: 'left',
    sunjian: 'left', chengpu: 'left', huanggai: 'left', chengong: 'left',
    duyu: 'left', lukang: 'left', caimao: 'left', yangyi: 'left',
    jiangwan: 'left', gaoshun: 'left', guosi: 'left', lijue: 'left',
    zangba: 'left', lidian: 'left', wenpin: 'left', yujin: 'left',
    wuyi: 'left', huangquan: 'left', caohong: 'left', caozhen: 'left', wangshuang: 'left',
    // 15 组特色阵营兵种（96×48 均朝左）
    hebei: 'left', xuzubing: 'left', bingzhou: 'left', liangbu: 'left', weibu: 'left',
    weiqi: 'left', weinu: 'left', weishui: 'left', jingshui: 'left', jingnu: 'left',
    shubu: 'left', shunu: 'left', shuqi: 'left', jinqi: 'left', jinshui: 'left',
    model_yellow_priest: 'left', model_shu_general: 'left', model_wei_general: 'left',
    model_wu_general: 'left', model_cavalry_general: 'left', model_strategist: 'left',
    model_archer_general: 'left', model_jin_general: 'left',
    // 通用敌军与小兵双帧精灵（实图均朝右，作为敌军时自动水平翻转朝左）
    shanzei: 'right', shanzei_2f: 'right',
    huangjin: 'right', huangjin_2f: 'right',
    huangjin_archer: 'right', huangjin_archer_2f: 'right',
    guanbing: 'right', guanbing_2f: 'right',
    enemy_general: 'right', enemy_general_2f: 'right',
    enemy_boss: 'right', enemy_boss_2f: 'right',
    // 原图朝左的 10 名将领（晋/吴系：敌方不翻转，我方翻转朝右）
    dengai: 'left', dengai_2f: 'left',
    ganning: 'left', ganning_2f: 'left',
    lumeng: 'left', lumeng_2f: 'left',
    luxun: 'left', luxun_2f: 'left',
    simayan: 'left', simayan_2f: 'left',
    simayi: 'left', simayi_2f: 'left',
    simazhao: 'left', simazhao_2f: 'left',
    sunce: 'left', sunce_2f: 'left',
    taishici: 'left', taishici_2f: 'left',
    zhonghui: 'left', zhonghui_2f: 'left',
    // 原图朝右的我方与群雄/魏/蜀/吴名将
    liubei: 'right', guanyu: 'right', zhangfei: 'right', zhaoyun: 'right',
    caocao: 'right', zhugeliang: 'right', huangzhong: 'right', machao: 'right',
    weiyan: 'right', jiangwei: 'right', pangtong: 'right', zhangjiao: 'right',
    lvbu: 'right', dongzhuo: 'right', yuanshao: 'right', zhouyu: 'right',
    zhangliao: 'right', huaxiong: 'right', caoren: 'right', chengyuanzhi: 'right',
    dengmao: 'right', zhanghe: 'right', jianyon: 'right', guojia: 'right',
    xiahoudun: 'right', xiahouyuan: 'right', xuchu: 'right', guohuai: 'right',
  };

  var BATTLE_2F_PLANNED_IDS = [
    // 6 ready + 30 planned = 36 total
    'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang',
    'huangzhong', 'machao', 'weiyan', 'jiangwei', 'pangtong',
    'zhangjiao', 'lvbu', 'dongzhuo', 'yuanshao', 'zhouyu',
    'simayi', 'simazhao', 'simayan', 'dengai', 'zhonghui',
    'zhangliao', 'huaxiong', 'caoren', 'zhanghe', 'jianyon',
    'guojia', 'xiahoudun', 'xiahouyuan', 'xuchu', 'sunce',
    'ganning', 'taishici', 'luxun', 'lumeng', 'guohuai',
  ];

  var EXTRA_SIDE_PORTRAITS = ['huangyueying', 'tianchou'];

  function getTierForId(id) {
    if (T1_IDS.indexOf(id) >= 0) return 'T1';
    if (T2_IDS.indexOf(id) >= 0) return 'T2';
    return 'T3';
  }

  function buildFullCatalog() {
    var portraits = {};
    var allIds = [];
    var seen = {};
    function addId(id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      allIds.push(id);
    }
    if (TSG.GENERALS) Object.keys(TSG.GENERALS).forEach(id=>{
      if(!TSG.GENERALS[id].archetype)addId(id);
    });
    if (TSG.ROSTER_EXT) Object.keys(TSG.ROSTER_EXT).forEach(addId);
    Object.keys(PORTRAIT_FILES).forEach(addId);
    PENDING_PORTRAIT_IDS.forEach(addId);
    EXTRA_SIDE_PORTRAITS.forEach(addId);
    TASK14_PORTRAIT_IDS.forEach(function (tid) { addId(resolveAssetId(tid)); });

    for (var i = 0; i < allIds.length; i++) {
      var pid = allIds[i];
      var isReady = Object.prototype.hasOwnProperty.call(PORTRAIT_FILES, pid);
      var isP1 = PENDING_PORTRAIT_IDS.indexOf(pid) >= 0;
      var isTask14 = TASK14_PORTRAIT_IDS.some(function (t) { return resolveAssetId(t) === pid; });
      portraits[pid] = {
        path: PORTRAIT_FILES[pid] || ('assets/portraits/' + pid + '.jpg'),
        tier: isTask14 && getTierForId(pid) === 'T3' ? 'T2' : getTierForId(pid),
        status: isReady ? 'ready' : (isP1 ? 'pending_p1' : 'planned'),
      };
    }

    var archetypes = {};
    Object.keys(ARCHETYPE_FILES).forEach(function (akKey) {
      archetypes[akKey] = {
        path: ARCHETYPE_FILES[akKey],
        tier: 'T2',
        status: Object.prototype.hasOwnProperty.call(LIVE_ARCHETYPE_FILES, akKey) ? 'ready' : 'planned',
      };
    });

    var battle = {};
    for (var bi = 0; bi < BATTLE_2F_PLANNED_IDS.length; bi++) {
      var bid = BATTLE_2F_PLANNED_IDS[bi];
      var bKey = bid + '_2f';
      var bReady = Object.prototype.hasOwnProperty.call(CORE_BATTLE_FILES, bKey);
      battle[bKey] = {
        path: CORE_BATTLE_FILES[bKey] || ('assets/battle/' + bKey + '.png'),
        tier: getTierForId(bid),
        status: bReady ? 'ready' : 'planned',
        nativeFacing: (SPRITE_NATIVE_FACING[bid] || SPRITE_NATIVE_FACING[bKey] || 'right'),
      };
    }

    var bg = {};
    Object.keys(BG_FILES).forEach(function (bk) {
      bg[bk] = { path: BG_FILES[bk], tier: 'T1', status: 'ready' };
    });
    Object.keys(PLANNED_BG_FILES).forEach(function (bk2) {
      bg[bk2] = {
        path: PLANNED_BG_FILES[bk2],
        tier: 'T2',
        status: Object.prototype.hasOwnProperty.call(BG_FILES, bk2) ? 'ready' : 'planned',
      };
    });

    var audio = {};
    Object.keys(AUDIO_CATALOG_FILES).forEach(function (ak) {
      audio[ak] = {
        path: AUDIO_CATALOG_FILES[ak].path,
        tier: AUDIO_CATALOG_FILES[ak].tier,
        group: AUDIO_CATALOG_FILES[ak].group,
        status: 'planned',
      };
    });

    return {
      portraits: portraits,
      archetypes: archetypes,
      battle: battle,
      bg: bg,
      audio: audio,
    };
  }

  var CATALOG = buildFullCatalog();

  function buildPortraitIds() {
    var base = [
      'liubei', 'guanyu', 'zhangfei', 'zhaoyun',
      'zhugeliang', 'pangtong', 'weiyan', 'zhangjiao',
      'caocao', 'zhouyu', 'simayi', 'simayan',
      'zhangliao', 'zhugejin', 'luxun', 'lumeng',
      'xiahouba', 'guohuai', 'menghuo', 'tianyu',
      'dengai', 'lukang', 'wudang', 'qiangdi',
    ];
    var out = [];
    var seen = {};
    base.forEach(function (id) {
      if (id && !seen[id]) { seen[id] = true; out.push(id); }
    });
    Object.keys(PORTRAIT_FILES).sort().forEach(function (id) {
      if (id && !seen[id]) { seen[id] = true; out.push(id); }
    });
    return out;
  }

  // 仅在 http:/https: 协议下附加缓存穿透版本号，file:// 与无 protocol 无头环境严格跳过
  function withVersion(relPath) {
    if (!relPath || typeof relPath !== 'string') return relPath;
    if (relPath.indexOf('?') >= 0) return relPath;
    if (typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:')) {
      return relPath + '?v=' + encodeURIComponent(getAssetVersion());
    }
    return relPath;
  }

  TSG.Assets = {
    PORTRAIT_IDS: buildPortraitIds(),
    PENDING_PORTRAIT_IDS: PENDING_PORTRAIT_IDS,
    TASK14_PORTRAIT_IDS: TASK14_PORTRAIT_IDS,
    ARCHETYPE_FILES: ARCHETYPE_FILES,
    ID_ALIASES: ID_ALIASES,
    BG_FILES: BG_FILES,
    PLANNED_BG_FILES: PLANNED_BG_FILES,
    AUDIO_CATALOG_FILES: AUDIO_CATALOG_FILES,
    BATTLE_2F_PLANNED_IDS: BATTLE_2F_PLANNED_IDS,
    SPRITE_NATIVE_FACING: SPRITE_NATIVE_FACING,
    getSpriteNativeFacing: function (id) {
      if (!id) return 'right';
      var norm = String(id).replace(/_2f$/i, '');
      return SPRITE_NATIVE_FACING[id] || SPRITE_NATIVE_FACING[norm] || 'right';
    },
    computeBattleFlipX: function (id, side) {
      var nativeDir = this.getSpriteNativeFacing(id);
      var targetDir = side === 'enemy' ? 'left' : 'right';
      return nativeDir !== targetDir;
    },
    EXTRA_SIDE_PORTRAITS: EXTRA_SIDE_PORTRAITS,
    LANDMARK_BG_ROUTES: LANDMARK_BG_ROUTES,
    TERRAIN_BG_ROUTES: TERRAIN_BG_ROUTES,
    CATALOG: CATALOG,
    MANIFEST: {
      bg: BG_FILES,
      portraits: PORTRAIT_FILES,
      pendingPortraits: PENDING_PORTRAIT_IDS,
      archetypes: LIVE_ARCHETYPE_FILES,
      battle: CORE_BATTLE_FILES,
      enemyBattle: ENEMY_BATTLE_FILES,
      tiles: {},
    },
    portraits: {},
    backgrounds: {},
    pixelCache: {},
    PIXEL_PORTRAIT_SIZE: 64,
    loadedCount: 0,
    failedCount: 0,
    _assetRevision: 0,
    _started: false,
    _drawStats: {
      hdPortraitDraws: 0,
      portraitFallbacks: 0,
      battle2fDraws: 0,
      battle6fDraws: 0,
      lastBattle6fId: null,
      battleFallbacks: 0,
      onloadRedraws: 0,
      lastPortraitId: null,
      lastBattle2fId: null,
    },

    resetDrawStats: function () {
      this._drawStats = {
        hdPortraitDraws: 0,
        portraitFallbacks: 0,
        battle2fDraws: 0,
        battle6fDraws: 0,
        lastBattle6fId: null,
        battleFallbacks: 0,
        onloadRedraws: 0,
        lastPortraitId: null,
        lastBattle2fId: null,
      };
    },

    getDrawStats: function () {
      return Object.assign({}, this._drawStats);
    },

    _notifyAssetReady: function () {
      this._assetRevision++;
      if (TSG.Game && typeof TSG.Game.requestRedraw === 'function') {
        try {
          if (TSG.Game.requestRedraw()) {
            this._drawStats.onloadRedraws++;
          }
        } catch (e) {}
      }
    },

    resolveAssetId: resolveAssetId,
    withVersion: withVersion,
    getAssetVersion: getAssetVersion,
    setAssetVersion: setAssetVersion,

    getCatalogEntry: function (category, key) {
      if (!category || !key || !this.CATALOG || !this.CATALOG[category]) return null;
      var bucket = this.CATALOG[category];
      var normKey = resolveAssetId(key);
      var hitKey = Object.prototype.hasOwnProperty.call(bucket, key)
        ? key
        : (Object.prototype.hasOwnProperty.call(bucket, normKey)
          ? normKey
          : (category === 'battle' && Object.prototype.hasOwnProperty.call(bucket, normKey + '_2f') ? (normKey + '_2f') : null));
      if (!hitKey) return null;
      var entry = bucket[hitKey];
      var manBucket = this.MANIFEST && this.MANIFEST[category];
      var inManifest = !!(manBucket && Object.prototype.hasOwnProperty.call(manBucket, hitKey));
      return {
        key: hitKey,
        path: entry.path,
        tier: entry.tier,
        status: entry.status,
        isReady: entry.status === 'ready' || inManifest,
      };
    },

    // 1226-Debug Item 9 · 敌方通用/流众小人标准 spritesheet 接入槽位（与刘/关/张 24×2.5=60px 同规格对齐）
    ENEMY_TROOP_SPRITE_SLOTS: {
      shanzei:         { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/shanzei_2f.png' },
      huangjin:        { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/huangjin_2f.png' },
      huangjin_archer: { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/huangjin_archer_2f.png' },
      chengyuanzhi:    { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/chengyuanzhi_2f.png' },
      dengmao:         { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/dengmao_2f.png' },
      guanbing:        { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/guanbing_2f.png' },
      enemy_general:   { frameWidth: 48, frameHeight: 48, actualFrameWidth: 40, actualFrameHeight: 40, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, live: true, pathTemplate: 'assets/battle/enemy_general_2f.png' },
      zhangbao:        { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/zhangbao_2f.png' },
      zhangliang:      { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/zhangliang_2f.png' },
      shuijun:         { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/shuijun_2f.png' },
      xiliang:         { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/xiliang_2f.png' },
      hubao:           { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/hubao_2f.png' },
      jingbing:        { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/jingbing_2f.png' },
      jinbing:         { frameWidth: 48, frameHeight: 48, frames: 2, sheetWidth: 96, sheetHeight: 48, renderSize: 60, scale: 2.5, anchorX: 0.5, anchorY: 0.58, footOffsetY: 25, flipForEnemy: true, pathTemplate: 'assets/battle/jinbing_2f.png' },
    },

    getPortraitAndBattleMappingAudit: function () {
      var cat = this.CATALOG || {};
      var portraits = cat.portraits || {};
      var battle = cat.battle || {};
      var earlyEnemyIds = ['chengyuanzhi', 'dengmao', 'huangjin', 'shanzei', 'zhangjiao', 'zhangbao', 'zhangliang', 'huaxiong', 'lvbu', 'dongzhuo'];
      var earlyStatus = earlyEnemyIds.map(function (id) {
        var pe = portraits[id] || null;
        var be = battle[id + '_2f'] || null;
        return {
          id: id,
          portraitCataloged: !!pe,
          portraitReady: !!(pe && pe.status === 'ready'),
          previewFallback: 'PortraitVariants',
          battle2fCataloged: !!be,
          battle2fReady: !!(be && be.status === 'ready'),
        };
      });
      var enemy2fIds = (this.BATTLE_2F_PLANNED_IDS || []).filter(function (id) {
        return ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang'].indexOf(id) < 0;
      });
      var enemy2fReady = enemy2fIds.filter(function (id) {
        return !!(battle[id + '_2f'] && battle[id + '_2f'].status === 'ready');
      });
      return {
        portraitCatalogTotal: Object.keys(portraits).length,
        portraitLiveTotal: Object.keys(this.MANIFEST.portraits || {}).length,
        archetypeCatalogTotal: Object.keys(cat.archetypes || {}).length,
        battle2fCatalogTotal: Object.keys(battle).length,
        battle2fLiveTotal: Object.keys(this.MANIFEST.battle || {}).length,
        enemy2fPlannedCount: enemy2fIds.length,
        enemy2fLiveCount: enemy2fReady.length,
        earlyEnemies: earlyStatus,
      };
    },

    getCatalogSummary: function () {
      var cat = this.CATALOG || {};
      function countBucket(bucket) {
        var ready = 0, pendingP1 = 0, planned = 0;
        var keys = Object.keys(bucket || {});
        for (var i = 0; i < keys.length; i++) {
          var st = bucket[keys[i]].status;
          if (st === 'ready') ready++;
          else if (st === 'pending_p1') pendingP1++;
          else planned++;
        }
        return { ready: ready, pendingP1: pendingP1, planned: planned, total: keys.length };
      }
      return {
        portraits: countBucket(cat.portraits),
        archetypes: countBucket(cat.archetypes),
        battle: countBucket(cat.battle),
        bg: countBucket(cat.bg),
        audio: countBucket(cat.audio),
      };
    },

    getArchetypeImage: function (archKey) {
      if (!archKey) return null;
      return this.get('archetypes', archKey);
    },

    // 将已通过人工预览验收的新素材热登记进运行时 MANIFEST（未登记前严禁盲探 404）
    registerReadyAsset: function (category, key, relPath) {
      if (!category || !key) return false;
      var normKey = resolveAssetId(key);
      var targetKey = (category === 'battle' && normKey.slice(-3) !== '_2f') ? (normKey + '_2f') : normKey;
      if (!this.CATALOG[category]) this.CATALOG[category] = {};
      var pathVal = relPath || (this.CATALOG[category][targetKey] && this.CATALOG[category][targetKey].path);
      if (!pathVal) return false;
      this.CATALOG[category][targetKey] = Object.assign({}, this.CATALOG[category][targetKey], {
        path: pathVal,
        tier: (this.CATALOG[category][targetKey] && this.CATALOG[category][targetKey].tier) || getTierForId(normKey),
        status: 'ready',
      });
      if (this.MANIFEST[category]) {
        this.MANIFEST[category][targetKey] = pathVal;
      }
      if (category === 'bg') {
        delete optionalCache[pathVal];
        this._runtimeBgKeys = this._runtimeBgKeys || {};
        this._runtimeBgKeys[normKey] = true;
      }
      if (category === 'portraits') {
        delete this.portraits[normKey];
        delete this.pixelCache[normKey];
        if (Array.isArray(this.MANIFEST.pendingPortraits)) {
          this.MANIFEST.pendingPortraits = this.MANIFEST.pendingPortraits.filter(function (x) { return x !== normKey; });
        }
        if (this.PORTRAIT_IDS.indexOf(normKey) < 0) this.PORTRAIT_IDS.push(normKey);
      }
      this._assetRevision++;
      return true;
    },

    resolveBattleSceneRoute: function (opts) {
      opts = opts || {};
      if (opts.isEnding && LANDMARK_BG_ROUTES.ending_shuhan) {
        var endR = LANDMARK_BG_ROUTES.ending_shuhan;
        return {
          bgKey: endR.bgKey,
          fallbackBgKey: null,
          fallbackMode: endR.fallbackMode,
          particlePreset: endR.particlePreset,
          weatherHint: endR.weatherHint,
          label: endR.label,
          isLandmark: true,
          bgReady: !!this.getBackground(endR.bgKey),
        };
      }
      var tid = opts.townId ? String(opts.townId) : '';
      var lm = LANDMARK_BG_ROUTES[opts.landmark] || LANDMARK_BG_ROUTES[tid] || null;
      var rawMode = opts.bgType || (opts.dungeonId ? 'cave' : (opts.isSiege ? 'siege' : 'plain'));
      var fallbackBgKey = TERRAIN_BG_ROUTES[rawMode] || 'battle_plain';
      if (lm) {
        return {
          bgKey: lm.bgKey,
          fallbackBgKey: fallbackBgKey,
          fallbackMode: lm.fallbackMode,
          particlePreset: lm.particlePreset,
          weatherHint: lm.weatherHint,
          label: lm.label,
          isLandmark: true,
          bgReady: !!this.getBackground(lm.bgKey),
        };
      }
      return {
        bgKey: fallbackBgKey,
        fallbackBgKey: fallbackBgKey,
        fallbackMode: rawMode,
        particlePreset: null,
        weatherHint: null,
        label: '',
        isLandmark: false,
        bgReady: !!this.getBackground(fallbackBgKey),
      };
    },

    // 统一按 MANIFEST 查询可选资产（未登记不发 404 请求，支持 canonical/legacy 别名与 *_2f 自动匹配）
    get: function (category, key) {
      if (!category || typeof key !== 'string' || !key) return null;
      var normKey = resolveAssetId(key);
      if (category === 'portraits') {
        var readyP = this.getPortrait(normKey);
        if (readyP) return readyP;
      }
      if (category === 'bg') {
        return this.getBackground(key);
      }
      var bucket = this.MANIFEST && this.MANIFEST[category];
      if (!bucket) return null;
      var path = bucket[key] || bucket[normKey] || (category === 'battle' ? bucket[normKey + '_2f'] : null);
      if (!path && category === 'battle' && this.MANIFEST.enemyBattle) {
        var eb = this.MANIFEST.enemyBattle;
        path = eb[key] || eb[normKey] || eb[normKey + '_2f'] || null;
      }
      if (!path && category === 'battle' && key.endsWith('_6f')) {
        path = TSG.SpriteAnim6F?.getSheetPath(key.slice(0,-3));
      }
      if (!path && category === 'battle' && EXTRA_BATTLE_FILES) {
        path = EXTRA_BATTLE_FILES[key] || EXTRA_BATTLE_FILES[normKey] || EXTRA_BATTLE_FILES[normKey + '_2f'] || null;
      }
      if (!path && category === 'portraits' && EXTRA_PORTRAIT_FILES) {
        path = EXTRA_PORTRAIT_FILES[key] || EXTRA_PORTRAIT_FILES[normKey] || null;
      }
      if (!path && category === 'portraits' && AGE_PORTRAIT_FILES) {
        path = AGE_PORTRAIT_FILES[key] || AGE_PORTRAIT_FILES[normKey] || null;
      }
      if (typeof path !== 'string' || !path || typeof Image === 'undefined') return null;
      if (category === 'portraits') {
        if (!(normKey in this.portraits)) this.loadPortraitOnDemand(normKey);
        return this.getPortrait(normKey);
      }
      var self = this;
      var entry = optionalCache[path];
      if (!entry) {
        entry = { status: 'loading', img: new Image() };
        entry.img.onload = function () {
          entry.status = 'ready';
          self._notifyAssetReady();
        };
        entry.img.onerror = function () {
          entry.status = 'missing';
          self._assetRevision++;
        };
        entry.img.src = withVersion(path);
        optionalCache[path] = entry;
      }
      if (entry.status === 'ready' && entry.img.complete && entry.img.naturalWidth > 0) {
        return entry.img;
      }
      return null;
    },

    // 按需加载单张立绘（用于后续补齐 pendingPortraits 后直接触发，零启动 404）
    loadPortraitOnDemand: function (id, onDone) {
      var normId = resolveAssetId(id);
      if (!normId || typeof Image === 'undefined') {
        if (onDone) onDone(false);
        return false;
      }
      var existing = this.getPortrait(normId);
      if (existing) {
        if (onDone) onDone(true);
        return true;
      }
      if (loadingPortraits[normId]) {
        if (onDone) loadingPortraits[normId].push(onDone);
        return true;
      }
      var self = this;
      var src = (this.MANIFEST && this.MANIFEST.portraits && this.MANIFEST.portraits[normId])
        || (EXTRA_PORTRAIT_FILES && EXTRA_PORTRAIT_FILES[normId])
        || (AGE_PORTRAIT_FILES && AGE_PORTRAIT_FILES[normId])
        || ('assets/portraits/' + normId + '.jpg');
      loadingPortraits[normId] = onDone ? [onDone] : [];
      var img = new Image();
      img.onload = function () {
        self.portraits[normId] = img;
        self.pixelCache[normId] = null;
        self.getPixelizedPortrait(normId);
        self.loadedCount++;
        var cbs = loadingPortraits[normId] || [];
        delete loadingPortraits[normId];
        self._notifyAssetReady();
        for (var i = 0; i < cbs.length; i++) cbs[i](true);
      };
      img.onerror = function () {
        self.portraits[normId] = null;
        self.failedCount++;
        self._assetRevision++;
        var cbs = loadingPortraits[normId] || [];
        delete loadingPortraits[normId];
        for (var i = 0; i < cbs.length; i++) cbs[i](false);
      };
      img.src = withVersion(src);
      return true;
    },

    // TASK-32.1 · 分阶段预加载与按章后台静默预热（首屏仅加载标题/Ch0/Ch1，其余提前 1 章后台预热）
    _preloadStats: { initialCount: 0, warmedChapters: {}, totalQueued: 0, mode: 'staged' },
    _queuedSrcSet: {},

    _enqueueAssets: function (items, onDone) {
      var self = this;
      var queue = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || !it.src || self._queuedSrcSet[it.src]) continue;
        self._queuedSrcSet[it.src] = true;
        queue.push(it);
      }
      self._preloadStats.totalQueued += queue.length;
      if (queue.length === 0) {
        if (onDone) onDone(self.loadedCount);
        return 0;
      }
      var remaining = queue.length;
      function finishOne() {
        remaining--;
        if (remaining <= 0) {
          if (typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:') &&
              typeof console !== 'undefined' && typeof console.info === 'function') {
            console.info('[TSG Assets]', self.getLiveAssetSummary());
          }
          if (onDone) onDone(self.loadedCount);
        }
      }
      function loadItem(item) {
        if (typeof Image === 'undefined') {
          if (item.kind === 'portrait') {
            self.portraits[item.key] = null;
            self.failedCount++;
          } else if (item.kind === 'battle' || item.kind === 'archetype') {
            optionalCache[item.src] = { status: 'missing', img: null };
          } else {
            self.backgrounds[item.key] = null;
          }
          finishOne();
          return;
        }
        // 分批预热可能晚于同一头像的按需请求，共享图像和完成通知。
        if (item.kind === 'portrait') {
          self.loadPortraitOnDemand(item.key, finishOne);
          return;
        }
        var img = new Image();
        if (item.kind === 'battle' || item.kind === 'archetype') {
          optionalCache[item.src] = { status: 'loading', img: img };
        }
        img.onload = function () {
          if (item.kind === 'battle' || item.kind === 'archetype') {
            optionalCache[item.src] = { status: 'ready', img: img };
          } else {
            self.backgrounds[item.key] = img;
          }
          self.loadedCount++;
          self._notifyAssetReady();
          finishOne();
        };
        img.onerror = function () {
          if (item.kind === 'battle' || item.kind === 'archetype') {
            optionalCache[item.src] = { status: 'missing', img: null };
          } else {
            self.backgrounds[item.key] = null;
          }
          self.failedCount++;
          self._assetRevision++;
          finishOne();
        };
        img.src = withVersion(item.src);
      }
      // 第 1 项优先立即启动（首屏 title_main 优先），其余每批 4 项异步分批调度
      var idx = 0;
      loadItem(queue[idx++]);
      function scheduleNextBatch() {
        if (idx >= queue.length) return;
        var batchEnd = Math.min(queue.length, idx + 4);
        while (idx < batchEnd) loadItem(queue[idx++]);
        if (idx < queue.length && typeof setTimeout === 'function') {
          setTimeout(scheduleNextBatch, 16);
        }
      }
      if (idx < queue.length) {
        if (typeof setTimeout === 'function') setTimeout(scheduleNextBatch, 16);
        else scheduleNextBatch();
      }
      return queue.length;
    },

    // 按章节收集待预热资产（每章只包含该章新登场背景、核心战将双帧与肖像）
    _getChapterWarmupItems: function (chIdx) {
      var items = [];
      var ch = Math.max(0, Math.min(9, parseInt(chIdx, 10) || 0));
      var CHAPTER_BG_MAP = {
        0: ['title_main', 'battle_plain', 'battle_forest', 'battle_cave', 'battle_siege', 'cutscene_peach_oath', 'cutscene_yellow_turban','cutscene_uprising'],
        1: ['battle_hulao', 'battle_mountain', 'cutscene_hulao_three','cutscene_duel'],
        2: ['battle_siege', 'battle_plain', 'cutscene_xuzhou_entrust'],
        3: ['battle_guandu', 'battle_forest', 'cutscene_five_passes', 'cutscene_guandu_wuchao', 'cutscene_longzhong_plan'],
        4: ['battle_chibi', 'battle_changban', 'battle_water', 'cutscene_chibi_fire', 'cutscene_changban_bridge', 'cutscene_jiangdong_oath'],
        5: ['battle_mountain', 'battle_siege', 'cutscene_hanzhong_entry'],
        6: ['battle_yiling', 'battle_dingjunshan', 'battle_baidi', 'battle_mountain', 'cutscene_baidi_entrust', 'cutscene_dingjun_hill', 'cutscene_fan_flood', 'cutscene_yiling_fire'],
        7: ['battle_wuzhang', 'battle_mountain', 'cutscene_chushibiao', 'cutscene_wuzhang_star', 'cutscene_nanman_pacify', 'cutscene_tianshui_jiangwei', 'cutscene_jieting_fall', 'cutscene_kongcheng_lute'],
        8: ['battle_jiange', 'battle_siege', 'battle_jianye', 'ending_shuhan', 'cutscene_gaopingling', 'cutscene_taoxi_victory', 'cutscene_jiange_last_stand', 'cutscene_yinping_march', 'cutscene_if_changan_fall'],
        9: ['battle_water', 'battle_jianye', 'ending_shuhan', 'cutscene_taikang_wu', 'cutscene_xiling_lukang', 'cutscene_if_luoyang_han', 'cutscene_ending_peace'],
      };
      var CHAPTER_HERO_MAP = {
        0: ['liubei', 'guanyu', 'zhangfei', 'jianyon', 'zhangjiao', 'zhangbao', 'zhangliang', 'chengyuanzhi', 'dengmao', 'shanzei', 'huangjin', 'huangjin_archer', 'guanbing', 'model_yellow_priest', 'model_shu_general', 'model_wei_general', 'model_wu_general', 'model_cavalry_general', 'model_strategist', 'model_archer_general', 'model_jin_general'],
        1: ['huaxiong', 'lvbu', 'dongzhuo', 'xiliang', 'lijue', 'guosi', 'liangbu', 'sunjian', 'caocao', 'xunyu', 'dianwei'],
        2: ['caoren', 'zhangliao', 'chengong', 'gaoshun', 'xuzubing', 'bingzhou', 'zangba', 'mifang', 'sunqian'],
        3: ['yuanshao', 'yanliang', 'wenchou', 'zhanghe', 'hebei', 'zhaoyun', 'guojia', 'xiahoudun', 'lidian', 'xushu'],
        4: ['zhugeliang', 'zhouyu', 'sunce', 'sunquan', 'lusu', 'ganning', 'taishici', 'caimao', 'weishui', 'jingshui', 'jingnu', 'shuijun', 'hubao', 'guanping', 'liaohua'],
        5: ['pangtong', 'fazheng', 'huangzhong', 'machao', 'weiyan', 'zhangren', 'wuyi', 'huangquan', 'shubu', 'shunu', 'shuqi', 'madai'],
        6: ['xiahouyuan', 'xuchu', 'caohong', 'yujin', 'wenpin', 'wangping', 'luxun', 'lumeng', 'chengpu', 'huanggai', 'pangde'],
        7: ['simayi', 'caopi', 'caozhen', 'guohuai', 'jiangwei', 'wangshuang', 'yangyi', 'jiangwan', 'feiyi', 'dengzhi', 'weibu', 'weiqi', 'weinu'],
        8: ['dengai', 'zhonghui', 'simazhao', 'jiaxu', 'zhugezhan', 'jinbing', 'jinqi'],
        9: ['simayan', 'duyu', 'lukang', 'jinshui'],
      };
      var bgs = CHAPTER_BG_MAP[ch] || [];
      for (var bi = 0; bi < bgs.length; bi++) {
        var bk = bgs[bi];
        var bsrc = BG_FILES[bk] || EXTRA_BG_FILES[bk] || (bk.indexOf('cutscene_') === 0 ? ('assets/bg/' + bk + '.jpg') : null);
        if (bsrc) items.push({ kind: 'bg', key: bk, src: bsrc });
      }
      var heroes = CHAPTER_HERO_MAP[ch] || [];
      var sheets6f = TSG.SpriteAnim6F;
      for (var hi = 0; hi < heroes.length; hi++) {
        var hid = heroes[hi];
        var psrc = PORTRAIT_FILES[hid] || EXTRA_PORTRAIT_FILES[hid];
        if (psrc) items.push({ kind: 'portrait', key: hid, src: psrc });
        if (sheets6f && typeof sheets6f.has6F === 'function' && sheets6f.has6F(hid)) {
          items.push({ kind: 'battle', key: hid + '_6f', src: 'assets/battle/' + hid + '_6f.png' });
        } else {
          var b2k = hid + '_2f';
          var b2src = CORE_BATTLE_FILES[hid] || CORE_BATTLE_FILES[b2k] || ENEMY_BATTLE_FILES[hid] || ENEMY_BATTLE_FILES[b2k] || EXTRA_BATTLE_FILES[b2k];
          if (b2src) items.push({ kind: 'battle', key: b2k, src: b2src });
        }
      }
      return items;
    },

    // 提前 1 章后台静默预热（当前章 + 下一章）
    warmupForChapter: function (chapterIdx, onDone) {
      var ch = Math.max(0, Math.min(9, parseInt(chapterIdx, 10) || 0));
      var targets = [ch];
      if (ch + 1 <= 9) targets.push(ch + 1);
      var batch = [];
      for (var ti = 0; ti < targets.length; ti++) {
        var tc = targets[ti];
        if (this._preloadStats.warmedChapters[tc]) continue;
        this._preloadStats.warmedChapters[tc] = true;
        var list = this._getChapterWarmupItems(tc);
        for (var li = 0; li < list.length; li++) batch.push(list[li]);
      }
      return this._enqueueAssets(batch, onDone);
    },

    // 非阻塞分阶段预加载：默认首屏仅加载标题 + Ch0/Ch1（约 60 项，避免 390 资产一次性阻塞首屏），
    // 其余按 chapterIdx 提前 1 章后台静默预热；传 { full: true } 可强制全量预加载
    preloadAll: function (onDone, opts) {
      var isFull = !!(opts && opts.full);
      if (this._started && !isFull) {
        if (onDone) onDone(this.loadedCount);
        return;
      }
      this._started = true;
      var self = this;

      for (var pi = 0; pi < PENDING_PORTRAIT_IDS.length; pi++) {
        var ppid = PENDING_PORTRAIT_IDS[pi];
        if (!(ppid in self.portraits)) self.portraits[ppid] = null;
      }

      if (!isFull) {
        var stage0 = [];
        if (BG_FILES.title_main) stage0.push({ kind: 'bg', key: 'title_main', src: BG_FILES.title_main });
        Object.keys(CORE_BATTLE_FILES).forEach(function (bk) {
          stage0.push({ kind: 'battle', key: bk, src: CORE_BATTLE_FILES[bk] });
        });
        CORE_PORTRAIT_ORDER.forEach(function (pid) {
          if (PORTRAIT_FILES[pid]) stage0.push({ kind: 'portrait', key: pid, src: PORTRAIT_FILES[pid] });
        });
        var ch0Items = this._getChapterWarmupItems(0);
        var ch1Items = this._getChapterWarmupItems(1);
        this._preloadStats.warmedChapters[0] = true;
        this._preloadStats.warmedChapters[1] = true;
        var initialBatch = stage0.concat(ch0Items, ch1Items);
        this._preloadStats.mode = 'staged';
        this._preloadStats.initialCount = this._enqueueAssets(initialBatch, onDone);
        return;
      }

      var fullQueue = [];
      var seenPortrait = {};
      if (BG_FILES.title_main) fullQueue.push({ kind: 'bg', key: 'title_main', src: BG_FILES.title_main });
      Object.keys(CORE_BATTLE_FILES).forEach(function (bk) { fullQueue.push({ kind: 'battle', key: bk, src: CORE_BATTLE_FILES[bk] }); });
      CORE_PORTRAIT_ORDER.forEach(function (pid) {
        if (PORTRAIT_FILES[pid]) { seenPortrait[pid] = true; fullQueue.push({ kind: 'portrait', key: pid, src: PORTRAIT_FILES[pid] }); }
      });
      Object.keys(ENEMY_BATTLE_FILES).forEach(function (ebk) { fullQueue.push({ kind: 'battle', key: ebk, src: ENEMY_BATTLE_FILES[ebk] }); });
      Object.keys(EXTRA_BATTLE_FILES).forEach(function (xbk) { fullQueue.push({ kind: 'battle', key: xbk, src: EXTRA_BATTLE_FILES[xbk] }); });
      Object.keys(BG_FILES).forEach(function (bk) { if (bk !== 'title_main') fullQueue.push({ kind: 'bg', key: bk, src: BG_FILES[bk] }); });
      Object.keys(EXTRA_BG_FILES).forEach(function (ebk) { fullQueue.push({ kind: 'bg', key: ebk, src: EXTRA_BG_FILES[ebk] }); });
      Object.keys(PORTRAIT_FILES).forEach(function (pid) { if (!seenPortrait[pid]) fullQueue.push({ kind: 'portrait', key: pid, src: PORTRAIT_FILES[pid] }); });
      Object.keys(EXTRA_PORTRAIT_FILES).forEach(function (epid) { if (!seenPortrait[epid]) fullQueue.push({ kind: 'portrait', key: epid, src: EXTRA_PORTRAIT_FILES[epid] }); });
      if (this.MANIFEST && this.MANIFEST.archetypes) {
        Object.keys(this.MANIFEST.archetypes).forEach(function (ak) {
          var ap = self.MANIFEST.archetypes[ak];
          if (ap) fullQueue.push({ kind: 'archetype', key: ak, src: ap });
        });
      }
      this._preloadStats.mode = 'full';
      this._enqueueAssets(fullQueue, onDone);
    },

    getBackground: function (key) {
      if (!key) return null;
      var img = this.backgrounds && this.backgrounds[key];
      if (img && img.complete && img.naturalWidth > 0) return img;
      // 仅对运行时经 registerReadyAsset('bg', ...) 动态登记的键位按需加载，不破坏启动零盲探
      var isRuntimeBg = !!(this._runtimeBgKeys && this._runtimeBgKeys[key]);
      var manPath = (isRuntimeBg && this.MANIFEST && this.MANIFEST.bg && this.MANIFEST.bg[key])
        || (this._started && ((BG_FILES && BG_FILES[key]) || (EXTRA_BG_FILES && EXTRA_BG_FILES[key])));
      if (!manPath || typeof Image === 'undefined') return null;
      var self = this;
      var entry = optionalCache[manPath];
      if (!entry) {
        entry = { status: 'loading', img: new Image() };
        entry.img.onload = function () {
          entry.status = 'ready';
          self.backgrounds[key] = entry.img;
          self._notifyAssetReady();
        };
        entry.img.onerror = function () {
          entry.status = 'missing';
          self._assetRevision++;
        };
        entry.img.src = withVersion(manPath);
        optionalCache[manPath] = entry;
      }
      if (entry.status === 'ready' && entry.img && entry.img.complete && entry.img.naturalWidth > 0) {
        return entry.img;
      }
      return null;
    },

    // P3-2 · 可选复古背景位图绘制（强制最近邻，无 getImageData，100% 兼容 file:// 与缺图静默降级）
    drawRetroBackground: function (ctx, key, x, y, w, h, opts) {
      var img = this.getBackground(key);
      if (!img || !ctx || !ctx.drawImage) return false;
      opts = opts || {};
      var iw = img.naturalWidth || img.width || w;
      var ih = img.naturalHeight || img.height || h;
      if (iw <= 0 || ih <= 0) return false;

      // cover 等比裁切
      var targetRatio = w / Math.max(1, h);
      var srcRatio = iw / ih;
      var sx = 0, sy = 0, sw = iw, sh = ih;
      if (srcRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) * 0.5;
      } else if (srcRatio < targetRatio) {
        sh = iw / targetRatio;
        sy = (ih - sh) * 0.5;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, sx, sy, sw, sh, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      // 柔和顶/底暗角平涂条（零渐变，提升像素化背景上的汉字可读性）
      var rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
      ctx.fillStyle = 'rgba(14, 13, 12, 0.24)';
      ctx.fillRect(rx, ry, rw, Math.max(12, Math.round(rh * 0.12)));
      ctx.fillStyle = 'rgba(14, 13, 12, 0.30)';
      ctx.fillRect(rx, ry + rh - Math.max(16, Math.round(rh * 0.16)), rw, Math.max(16, Math.round(rh * 0.16)));
      if (opts.scrimAlpha && opts.scrimAlpha > 0) {
        ctx.fillStyle = 'rgba(14, 13, 12, ' + opts.scrimAlpha + ')';
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.restore();
      return true;
    },

    // 统一按 id(含 canonical 别名) 或中文名检索 TSG.GENERALS / TSG.ROSTER_EXT / CharArtLoader
    resolveSpeaker: function (speakerOrUnit) {
      if (!speakerOrUnit) return null;
      if (typeof speakerOrUnit === 'object') {
        if (speakerOrUnit.id) {
          var normObjId = resolveAssetId(speakerOrUnit.id);
          if (normObjId !== speakerOrUnit.id) {
            return Object.assign({}, speakerOrUnit, { id: normObjId });
          }
          return speakerOrUnit;
        }
        if (speakerOrUnit.name) return this.resolveSpeaker(speakerOrUnit.name);
        return null;
      }
      var rawKey = String(speakerOrUnit);
      const guest=TSG.TownGuests?.find(rawKey);
      if(guest)return guest;
      var localFace = /老妇|老妪|婆婆|幽州流民|桃园村民/.test(rawKey)?'elder_woman':
        /农妇|村妇|渔娘|大嫂/.test(rawKey)?'farmer_woman':
        /老者|长老|渔翁|老农|老汉/.test(rawKey)?'village_elder':
        /掌柜|行商|商贩|樵夫|船夫|乡亲/.test(rawKey)?'arch_commoner':
        /校尉|巡城甲士|乡勇|哨卒|哨兵|守卒/.test(rawKey)?'arch_general_light':null;
      if(localFace)return {id:localFace,name:rawKey,archetype:localFace};
      var key = resolveAssetId(rawKey);
      var pools = [TSG.GENERALS, TSG.EXTRA_BATTLE_TEMPLATES, TSG.ROSTER_EXT];
      for (var p = 0; p < pools.length; p++) {
        var pool = pools[p];
        if (!pool) continue;
        if (pool[key]) return pool[key];
        if (pool[rawKey]) return pool[rawKey];
      }
      for (var p2 = 0; p2 < pools.length; p2++) {
        var pool2 = pools[p2];
        if (!pool2) continue;
        var ids = Object.keys(pool2);
        for (var i = 0; i < ids.length; i++) {
          var item = pool2[ids[i]];
          if (item && (item.name === rawKey || item.name === key)) return item;
        }
      }
      if (TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function') {
        var rcEntry = TSG.RosterCatalog.getById(key) || TSG.RosterCatalog.getById(rawKey) ||
          (TSG.RosterCatalog.getByName ? TSG.RosterCatalog.getByName(rawKey) : null);
        if (rcEntry) return rcEntry;
      }
      if (TSG.CharArtLoader && typeof TSG.CharArtLoader.getEntry === 'function') {
        var cMeta = TSG.CharArtLoader.getEntry(rawKey) || TSG.CharArtLoader.getEntry(key);
        if (cMeta) {
          return { id: cMeta.legacyId, name: cMeta.name, color: cMeta.color, accent: '#E6DEC8', faction: 'shu' };
        }
      }
      const face=TSG.STORY_FACES?.[rawKey];
      if(typeof face==='string')return {id:face,name:rawKey,archetype:face};
      return null;
    },

    getPortrait: function (id) {
      var normId = resolveAssetId(id);
      if (!normId) return null;
      var img = /^arch_/.test(normId) ? this.getArchetypeImage(normId) : this.portraits[normId];
      if (img && img.complete && img.naturalWidth > 0) return img;
      return null;
    },

    // 将高清立绘统一量化缓存至 40×40 离屏画布，与复古像素风场景和谐统一（严禁 getImageData，兼容 file://）
    getPixelizedPortrait: function (id) {
      var normId = resolveAssetId(id);
      const panel=CAMPAIGN_FACES.indexOf(normId);
      if(panel>=0 && typeof Image!=='undefined' && typeof document!=='undefined'){
        if(!this.firstCampaign){this.firstCampaign=new Image();this.firstCampaign.src='assets/portraits/first_campaign.png';}
        const atlas=this.firstCampaign;
        if(atlas.complete&&atlas.naturalWidth>0){
          const tiles=this.campaignTiles??={};
          if(!tiles[panel]){
            const tile=document.createElement('canvas'),w=atlas.naturalWidth/3,h=atlas.naturalHeight/3;
            tile.width=tile.height=144;
            tile.getContext('2d').drawImage(atlas,w*(panel%3)+4,h*Math.floor(panel/3)+4,w-8,h-8,0,0,144,144);
            tiles[panel]=tile;
          }
          return tiles[panel];
        }
      }
      var face=VILLAGE_FACES.indexOf(normId);
      if(face>=0 && typeof Image!=='undefined'&&typeof document!=='undefined'){
        if(!this.localFaces){this.localFaces=new Image();this.localFaces.src='assets/portraits/people4.png'}
        var sheet=this.localFaces;
        if(sheet.complete&&sheet.naturalWidth>0){
          this.faceTiles=this.faceTiles||{};
          if(!this.faceTiles[face]){
            var tile=document.createElement('canvas');tile.width=tile.height=144;
            var g=tile.getContext('2d'),unit=sheet.naturalWidth/2;
            g.drawImage(sheet,unit*(face%2)+2,unit*Math.floor(face/2)+2,unit-4,unit-4,0,0,144,144);
            this.faceTiles[face]=tile;
          }
          return this.faceTiles[face];
        }
        return null;
      }
      if (!normId || Object.prototype.hasOwnProperty.call(Object.prototype, normId)) return null;
      var cached = this.pixelCache[normId];
      if (cached) return cached;
      var img = this.getPortrait(normId);
      if (!img || typeof document === 'undefined' || !document.createElement) return img;

      var iw = img.naturalWidth;
      var ih = img.naturalHeight;
      // 新版原生像素风立绘 (<=256px) 直接保留锐利原图，避免二次模糊降采样
      if (iw > 0 && ih > 0 && iw <= 256 && ih <= 256) {
        this.pixelCache[normId] = img;
        return img;
      }
      var sz = this.PIXEL_PORTRAIT_SIZE || 40;
      var off = document.createElement('canvas');
      off.width = sz;
      off.height = sz;
      var octx = off.getContext('2d');
      if (!octx) return img;
      octx.imageSmoothingEnabled = true;
      var side = Math.min(iw, ih);
      var sx = (iw - side) * 0.5;
      var sy = Math.min((ih - side) * 0.16, ih - side);
      var hasFilter = ('filter' in octx);
      if (hasFilter) octx.filter = 'contrast(1.22) saturate(0.86)';
      octx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
      if (hasFilter) octx.filter = 'none';
      this.pixelCache[normId] = off;
      return off;
    },

    hasHDPortrait: function (id) {
      return !!this.getPortrait(resolveAssetId(id));
    },

    // SPEC_11 · 需求 1 + Task 006：立绘与 core-6 *_2f.png 只读巡检钩子（严禁 fetch / getImageData）
    getPortraitAudit: function () {
      var ids = this.PORTRAIT_IDS || [];
      var loaded = [];
      var missing = [];
      var pending = [];
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        var slot = this.portraits[id];
        if (slot && slot.complete && slot.naturalWidth > 0) {
          loaded.push(id);
        } else if (slot === null) {
          missing.push(id);
        } else if (this._started && typeof Image === 'undefined') {
          missing.push(id);
        } else {
          pending.push(id);
        }
      }
      var fallbackIds = [];
      if (TSG.Roster && typeof TSG.Roster.getAllEntries === 'function') {
        var allRoster = TSG.Roster.getAllEntries();
        for (var j = 0; j < allRoster.length; j++) {
          var rid = allRoster[j] && allRoster[j].id;
          if (!rid) continue;
          if (loaded.indexOf(rid) < 0 && fallbackIds.indexOf(rid) < 0) {
            fallbackIds.push(rid);
          }
        }
      }
      var battleKeys = Object.keys(this.MANIFEST.battle || {});
      var bLoaded = [];
      var bMissing = [];
      var bPending = [];
      for (var bi = 0; bi < battleKeys.length; bi++) {
        var bk = battleKeys[bi];
        var bp = this.MANIFEST.battle[bk];
        var be = optionalCache[bp];
        if (be && be.status === 'ready' && be.img && be.img.complete && be.img.naturalWidth > 0) {
          bLoaded.push(bk);
        } else if (be && be.status === 'missing') {
          bMissing.push(bk);
        } else {
          bPending.push(bk);
        }
      }
      var total = ids.length;
      return {
        total: total,
        readyCount: loaded.length,
        missingCount: missing.length,
        pendingCount: pending.length,
        coveragePct: total > 0 ? Math.round((loaded.length / total) * 1000) / 10 : 0,
        loaded: loaded,
        missing: missing,
        pending: pending,
        fallbackIds: fallbackIds,
        battle2f: {
          total: battleKeys.length,
          readyCount: bLoaded.length,
          missingCount: bMissing.length,
          pendingCount: bPending.length,
          loaded: bLoaded,
          missing: bMissing,
          pending: bPending,
          fallbackIds: bMissing.concat(bPending),
        },
      };
    },

    getLiveAssetSummary: function () {
      var pa = this.getPortraitAudit();
      var bgKeys = Object.keys(this.MANIFEST.bg || {});
      var bgReady = 0;
      for (var i = 0; i < bgKeys.length; i++) {
        if (this.getBackground(bgKeys[i])) bgReady++;
      }
      var ds = this._drawStats || { hdPortraitDraws: 0, battle2fDraws: 0 };
      return 'v' + getAssetVersion() +
        ' | BG ' + bgReady + '/' + bgKeys.length +
        ' | PT ' + pa.readyCount + '/' + pa.total + ' (miss:' + pa.missingCount + ')' +
        ' | B2F ' + pa.battle2f.readyCount + '/' + pa.battle2f.total +
        ' | rev:' + this._assetRevision +
        ' | HD:' + ds.hdPortraitDraws + ' 2F:' + ds.battle2fDraws + ' 6F:' + (ds.battle6fDraws||0);
    },

    // Task 001 · 全量贴图素材配对审计（bg / portrait / orphan 检查 / 零 404 盲探）
    getAssetPairingAudit: function () {
      var bgKeys = Object.keys(this.MANIFEST.bg || {});
      var manifestPortraitKeys = Object.keys(this.MANIFEST.portraits || {});
      var orphanedPortraits = [];
      var pairedPortraits = [];
      var core = TSG.GENERALS || {};
      var ext = TSG.ROSTER_EXT || {};
      for (var i = 0; i < manifestPortraitKeys.length; i++) {
        var pid = manifestPortraitKeys[i];
        var inCatalog = !!(TSG.RosterCatalog && typeof TSG.RosterCatalog.getById === 'function' && TSG.RosterCatalog.getById(pid));
        var inTask14 = TASK14_PORTRAIT_IDS.some(function (t) { return resolveAssetId(t) === pid; });
        if (core[pid] || ext[pid] || inCatalog || inTask14 || TSG.TownGuests?.find(pid)) {
          pairedPortraits.push(pid);
        } else {
          orphanedPortraits.push(pid);
        }
      }
      var bgReady = [];
      for (var b = 0; b < bgKeys.length; b++) {
        if (this.getBackground(bgKeys[b])) bgReady.push(bgKeys[b]);
      }
      return {
        bgTotal: bgKeys.length,
        bgReadyCount: bgReady.length,
        portraitManifestCount: manifestPortraitKeys.length,
        portraitPendingCount: (this.MANIFEST.pendingPortraits || []).length,
        pairedPortraits: pairedPortraits,
        orphanedPortraits: orphanedPortraits,
        battleManifestCount: Object.keys(this.MANIFEST.battle || {}).length,
        tilesManifestCount: Object.keys(this.MANIFEST.tiles || {}).length,
        zero404ManifestDriven: true,
      };
    },

    hasAgePortraitVariant: function (id, stage) {
      var normId = resolveAssetId(id);
      var rule = Object.prototype.hasOwnProperty.call(AGE_PORTRAIT_RULES, normId) && AGE_PORTRAIT_RULES[normId];
      if (!rule) return false;
      if (stage === 'young') return typeof rule.young === 'number';
      if (stage === 'old' || stage === 'elder') return typeof rule.old === 'number';
      return true;
    },

    resolveAgePortraitId: function (id, opts) {
      var normId = resolveAssetId(id);
      if (!normId || (opts && opts.noAgeVariant)) return normId;
      var rule = AGE_PORTRAIT_RULES[normId];
      if (!rule || typeof rule !== 'object') return normId;
      var stage = opts && opts.ageStage;
      if (stage === 'young' && typeof rule.young === 'number') return normId + '_young';
      if ((stage === 'old' || stage === 'elder') && typeof rule.old === 'number') return normId + '_old';
      if (stage === 'young' || stage === 'old' || stage === 'elder' || stage === 'mid' || stage === 'default') return normId;
      if (TSG.OfficerAge && typeof TSG.OfficerAge.getAge === 'function' && TSG.Game && TSG.Game.state) {
        var age = TSG.OfficerAge.getAge(normId, TSG.Game.state);
        if (Number.isFinite(age) && age >= 0) {
          if (typeof rule.young === 'number' && age <= rule.young) return normId + '_young';
          if (typeof rule.old === 'number' && age >= rule.old) return normId + '_old';
        }
      }
      return normId;
    },

    // 若本地立绘就绪则以像素量化统一风格锐利绘制并返回 true；未开始加载的清单立绘自动触发按需加载；否则返回 false 交由 24×24 像素头像回退
    drawHDPortrait: function (ctx, id, x, y, w, h, opts) {
      var normId = resolveAssetId(id);
      var ageId = this.resolveAgePortraitId(normId, opts);
      var src = null;
      if (ageId && ageId !== normId) {
        src = this.getPixelizedPortrait(ageId);
        if (!src && AGE_PORTRAIT_FILES[ageId] && !(ageId in this.portraits) && !loadingPortraits[ageId]) {
          this.loadPortraitOnDemand(ageId);
        }
      }
      // 分龄立绘尚未就绪或无分龄版本时，无缝使用角色专属默认立绘，未命中再回退 archetype 原型立绘
      if (!src) src = this.getPixelizedPortrait(normId);
      if (!src) {
        var hasOwnManifest = !!(normId && ((this.MANIFEST && this.MANIFEST.portraits && this.MANIFEST.portraits[normId]) || (EXTRA_PORTRAIT_FILES && EXTRA_PORTRAIT_FILES[normId])));
        if (hasOwnManifest && !(normId in this.portraits) && !loadingPortraits[normId]) {
          this.loadPortraitOnDemand(normId);
        }
        var archId = TSG.GENERALS && TSG.GENERALS[normId] && TSG.GENERALS[normId].archetype;
        if (archId && archId !== normId) {
          src = this.getPixelizedPortrait(archId);
        }
      }
      if (!src) {
        this._drawStats.portraitFallbacks++;
        return false;
      }
      opts = opts || {};
      var breath = opts.breath ? Math.sin(opts.breath) * (opts.breathAmp || 1.0) : 0;
      var shakeX = opts.shakeX || 0;
      var alpha = typeof opts.alpha === 'number' ? opts.alpha : 1;
      var r = opts.radius || 0;

      ctx.save();
      if (opts.clip !== false) {
        ctx.beginPath();
        if (r > 0 && ctx.roundRect) {
          ctx.roundRect(x, y, w, h, r);
        } else if (r > 0) {
          ctx.moveTo(x + r, y);
          ctx.lineTo(x + w - r, y);
          ctx.quadraticCurveTo(x + w, y, x + w, y + r);
          ctx.lineTo(x + w, y + h - r);
          ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          ctx.lineTo(x + r, y + h);
          ctx.quadraticCurveTo(x, y + h, x, y + h - r);
          ctx.lineTo(x, y + r);
          ctx.quadraticCurveTo(x, y, x + r, y);
        } else {
          ctx.rect(x, y, w, h);
        }
        ctx.clip();
      }
      ctx.globalAlpha *= alpha;
      // P2-20: 169x169 立绘在非整数缩略尺寸下启用双线性平滑，消除面部锯齿闪烁
      var sw = src.width || src.naturalWidth || 80;
      var sh = src.height || src.naturalHeight || 80;
      ctx.imageSmoothingEnabled = sw>150 && !(w === sw && h === sh);

      var drawX = Math.round(x + shakeX);
      var drawY = Math.round(y + breath);
      var drawW = Math.round(w);
      var drawH = Math.round(h);
      if (opts.flipX) {
        ctx.translate(drawX + drawW, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(src, 0, 0, sw, sh, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(src, 0, 0, sw, sh, drawX, drawY, drawW, drawH);
      }

      if (opts.tintColor && opts.tintAlpha) {
        ctx.fillStyle = opts.tintColor;
        ctx.globalAlpha = opts.tintAlpha;
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
      this._drawStats.hdPortraitDraws++;
      this._drawStats.lastPortraitId = normId;
      return true;
    },
  };
})();
