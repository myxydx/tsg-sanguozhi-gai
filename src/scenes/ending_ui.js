(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Luxury #5 · 从 main.js 物理拆解的结局摘要与功臣列传模块（ending_ui.js）
  // 零依赖原生 JS IIFE · 100% file:// 兼容 · 只读不改动结局互斥标志
  // ══════════════════════════════════════════════════════════════
  TSG.EndingUI = {
    getHappyEndingSummary: function (state) {
      var st = state || (TSG.Game && TSG.Game.state) || {};
      var route = null;
      if (TSG.StoryFlow && typeof TSG.StoryFlow.resolveAct4EndingRoute === 'function' && st.storyState) {
        try { route = TSG.StoryFlow.resolveAct4EndingRoute(st.storyState); } catch (e) { route = null; }
      }
      var ssEnd = (st.storyState && st.storyState.flags) ? st.storyState.flags : {};
      var isIf = !!(route && (route.route === 'if_changan' || route.activeEnding === 'A4_E05B_ENDING_IF_CHANGAN'));
      if (!isIf && !(route && route.route === 'historical') && (ssEnd.ev_12_done || ssEnd.if_score_met)) {
        isIf = true;
      }
      var title = isIf ? '归田安澜 · 季汉长明' : '山河复安 · 故人长念';
      var subtitle = isIf ? '关中归复 · 刀兵入库 · 百姓安居' : '百年战火终息 · 旧部归田安居';
      var pool = (st.party || []).filter(Boolean);
      if (pool.length === 0 && Array.isArray(st.reserves)) pool = st.reserves.filter(Boolean);
      var alive = pool.filter(function (g) { return (g.soldiers || 0) > 0 && !(TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(g.name, st)); });
      var cast = alive.concat((st.reserves || []).filter(function (g) {
        return g && g.soldiers > 0 && !(TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(g.name, st)) && alive.indexOf(g) < 0;
      })).slice(0, 5);
      var closingMap = {
        shubu: '解甲归蜀', shunu: '护送乡亲', shuqi: '巡守栈道', jingnu: '还乡渡江',
        zangba: '整饬乡兵', guosi: '牧马河西', lijue: '解甲还乡', lidian: '开馆授经',
        jianyon: '归涿说书', lvbu: '并州牧马', yuanshao: '归葬旧部', zhangliao: '守渡合肥', chengong: '乡里授徒',
        liubei: '解甲归乡', guanyu: '镇守太平', zhangfei: '酣饮庆丰', zhaoyun: '巡安四境', zhugeliang: '著书卧龙',
        huangzhong: '含饴弄孙', machao: '牧马关陇', weiyan: '戍边安民', jiangwei: '薪火相传', pangtong: '山野隐居',
      };
      if (isIf) {
        Object.assign(closingMap, {
          shubu: '屯田渭北', shunu: '守卫粮仓', shuqi: '巡边陇右', jingnu: '护航汉水',
          zangba: '护送商旅', guosi: '转运军马', lijue: '屯垦渭北', lidian: '校书长安',
          jianyon: '持节通商', lvbu: '关中练骑', yuanshao: '修复官渡', zhangliao: '护运潼关', chengong: '编修户籍',
          liubei: '长安开仓', guanyu: '护漕渭水', zhangfei: '修桥灞上', zhaoyun: '护送流民',
          zhugeliang: '兴渠关中', huangzhong: '教射上林', machao: '通市西域', weiyan: '重开子午',
          jiangwei: '屯田陇右', pangtong: '重修汉学',
        });
      }
      var ownedCount = 0;
      if (TSG.TOWNS && st.townOwners) {
        ownedCount = Object.keys(TSG.TOWNS).filter(function (tid) { return st.townOwners[tid] === 'shu'; }).length;
      }
      var ifGate = (TSG.StoryFlow && typeof TSG.StoryFlow.evaluateAct4IfGate === 'function' && st.storyState)
        ? TSG.StoryFlow.evaluateAct4IfGate(st.storyState) : null;
      return {
        isIf: isIf,
        title: title,
        subtitle: subtitle,
        ifGate: ifGate,
        cast: cast.map(function (g) {
          return {
            general: g,
            name: g.name,
            closing: closingMap[g.id] || (isIf ? '移屯关中' : '归田安居'),
          };
        }),
        ownedCount: ownedCount,
        totalTowns: TSG.TOWNS ? Object.keys(TSG.TOWNS).length : 28,
        rosterCount: ((st.party ? st.party.length : 0) + (st.reserves ? st.reserves.length : 0)),
        battlesWon: (st.stats && st.stats.battlesWon) || 0,
      };
    },
  };
})();
