(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // 章节起年与主线一致，有明确纪年的剧情可以继续推进时间。
  TSG.CHAPTER_YEARS = [184,190,194,200,208,214,219,228,263,280];

  // death: 正史卒年；null 表示史载卒年未定，史诗线等待剧情确认
  TSG.OFFICER_LIFE_TABLE = {
    liubei:       { birth: 161, death: 223, deathMonth: 4 },
    guanyu:       { birth: 160, death: 220 },
    zhangfei:     { birth: 166, death: 221 },
    zhaoyun:      { birth: 168, death: 229 },
    zhugeliang:   { birth: 181, death: 234, deathMonth: 8 },
    huangzhong:   { birth: 148, death: 220 },
    machao:       { birth: 176, death: 222 },
    weiyan:       { birth: 175, death: 234 },
    jianyon:      { birth: 162, death: null },
    mifang:       { birth: 165, death: null },
    sunqian:      { birth: 164, death: 215 },
    pangtong:     { birth: 179, death: 214 },
    fazheng:      { birth: 176, death: 220 },
    guanping:     { birth: 182, death: 220 },
    jiangwei:     { birth: 202, death: 264 },
    wangping:     { birth: 185, death: 248 },
    liaohua:      { birth: 188, death: 264 },
    zhangyi:      { birth: 192, death: 264 },
    zhangyi_bo:   { birth: 192, death: 264 },
    dengzhi:      { birth: 178, death: 251 },
    feiyi:        { birth: 190, death: 253 },
    jiangwan:     { birth: 186, death: 246 },
    yangyi:       { birth: 185, death: 235 },
    huangyueying: { birth: 182, death: null },
    tianchou:     { birth: 169, death: 214 },
    caocao:       { birth: 155, death: 220 },
    xiahoudun:    { birth: 156, death: 220 },
    xiahouyuan:   { birth: 162, death: 219 },
    caoren:       { birth: 168, death: 223 },
    zhangliao:    { birth: 169, death: 222 },
    xuchu:        { birth: 170, death: null },
    guojia:       { birth: 170, death: 207 },
    simayi:       { birth: 179, death: 251 },
    simazhao:     { birth: 211, death: 265 },
    simayan:      { birth: 236, death: 290 },
    dengai:       { birth: 197, death: 264 },
    zhonghui:     { birth: 225, death: 264 },
    duyu:         { birth: 222, death: 285 },
    zhanghe:      { birth: 167, death: 231 },
    guohuai:      { birth: 187, death: 255 },
    sunjian:      { birth: 155, death: 191 },
    sunce:        { birth: 175, death: 200 },
    sunquan:      { birth: 182, death: 252 },
    zhouyu:       { birth: 175, death: 210 },
    lusu:         { birth: 172, death: 217 },
    lumeng:       { birth: 178, death: 220 },
    luxun:        { birth: 183, death: 245 },
    lukang:       { birth: 226, death: 274 },
    ganning:      { birth: 175, death: 220 },
    taishici:     { birth: 166, death: 206 },
    chengpu:      { birth: 152, death: null },
    huanggai:     { birth: 154, death: null },
    lvbu:         { birth: 161, death: 199 },
    dongzhuo:     { birth: 138, death: 192 },
    yuanshao:     { birth: 154, death: 202 },
    zhangjiao:    { birth: 140, death: 184 },
    zhangbao:     { birth: 144, death: 184 },
    zhangliang:   { birth: 146, death: 184 },
    dengmao:      { birth: 158, death: null },
    chengyuanzhi: { birth: 156, death: null },
    huaxiong:     { birth: 155, death: 191 },
    zhangren:     { birth: 170, death: 213 },
    yanyan:       { birth: 152, death: null },
    menghuo:      { birth: 182, death: null },
  };

  TSG.OfficerAge = {
    canDeploy: function (id, state) {
      if (!id || !state) return { ok: true };
      if (this.isRetired(id, state)) {
        return { ok: false, reason: '该将已归隐山林，不再出阵。' };
      }
      if (TSG.CampaignRoute?.retired(state,id)) return {ok:false,reason:'该将已故，不能出阵。'};
      return { ok: true };
    },

    getYear: function (state) {
      var idx = (state && typeof state.chapterIdx === 'number') ? state.chapterIdx : 0;
      idx = Math.max(0, Math.min(TSG.CHAPTER_YEARS.length - 1, idx));
      const wuzhang = state?.townOwners?.wuzhang === 'shu' ? 234 : 0;
      return Math.max(TSG.CHAPTER_YEARS[idx] || 184, state?.campaignYear || 0, wuzhang);
    },

    getBirthYear: function (id) {
      var rec = TSG.OFFICER_LIFE_TABLE[id];
      if (rec && typeof rec.birth === 'number') return rec.birth;
      // 稳定回退估算：避免未录入小将出现异常年龄
      var cat = TSG.RosterCatalog && TSG.RosterCatalog.getById ? TSG.RosterCatalog.getById(id) : null;
      var span = (cat && cat.chapterSpan) || '';
      if (/第[789]|10/.test(span)) return 200;
      if (/第[456]/.test(span)) return 174;
      return 160;
    },

    getAge: function (id, state) {
      var year = this.getYear(state);
      var birth = this.getBirthYear(id);
      return Math.max(16, year - birth);
    },

    isRetired: function (id, state) {
      if (!id || !state) return false;
      return !!(state.retiredGenerals && state.retiredGenerals[id]);
    },

    isRetiredByName: function (name, state) {
      if (!name || !state || !state.retiredGenerals) return false;
      var keys = Object.keys(state.retiredGenerals);
      for (var i = 0; i < keys.length; i++) {
        var gid = keys[i];
        if (!state.retiredGenerals[gid]) continue;
        var g = (TSG.GENERALS && TSG.GENERALS[gid]) || (TSG.RosterCatalog && TSG.RosterCatalog.getById && TSG.RosterCatalog.getById(gid));
        if (g && g.name === name) return true;
      }
      return false;
    },

    getLifeStatus: function (id, state) {
      var age = this.getAge(id, state);
      var year = this.getYear(state);
      var g = (TSG.GENERALS && TSG.GENERALS[id]) || TSG.EXTRA_BATTLE_TEMPLATES?.[id] || (TSG.RosterCatalog && TSG.RosterCatalog.getById && TSG.RosterCatalog.getById(id));
      var name = (g && g.name) || id;
      const death = state?.memorials?.[id];
      if (death) return {status:'deceased', age:death.age, year:death.year, label:'已故 · '+death.year+'年'};
      if (this.isRetired(id, state)) {
        var r = state.retiredGenerals[id];
        return { status: 'retired', age: (r && r.age) || age, year: (r && r.year) || year, label: '归隐山林（' + ((r && r.age) || age) + '岁）' };
      }
      if (TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(name, state)) {
        return { status: 'deceased', age: age, year: year, label: '已故' };
      }
      return { status: 'alive', age: age, year: year, label: age + '岁' };
    },

    getRouteLabel: function (state) {
      var r = state && state.campaignRoute;
      if (r === 'fantasy') return 'IF线';
      if (r === 'history') return '史诗线';
      return '自由抉择线';
    },
  };
})();
