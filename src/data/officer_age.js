(function () {
  'use strict';
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // TASK-26.2 · 武将正史生卒年、实时年龄与 70 岁归隐山林系统
  // 声明式配置；正史线 70 岁归隐，幻想/史诗线（fantasy）延缓至 78 岁并放宽部分横死
  // ══════════════════════════════════════════════════════════════
  TSG.CHAPTER_YEARS = [184, 190, 194, 200, 208, 214, 222, 234, 263, 280];

  // death: 正史卒年；null 表示史载卒年未定，年满阈值自动触发「归隐山林」
  TSG.OFFICER_LIFE_TABLE = {
    liubei:       { birth: 161, death: 223 },
    guanyu:       { birth: 160, death: 220 },
    zhangfei:     { birth: 166, death: 221 },
    zhaoyun:      { birth: 168, death: 229 },
    zhugeliang:   { birth: 181, death: 234 },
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

  // TASK-27.1 · 声明式年代/章节出阵锁（Ch6 223年以后，关羽/张飞即使在幻想线亦转入镇守/二线，禁编入北伐及五丈原队列）
  TSG.ACTIVE_CHAPTER_SPAN = {
    guanyu:   { min: 0, max: 5, offDutyReason: '镇守荆州，退居二线（不得编入北伐及五丈原队列）' },
    zhangfei: { min: 0, max: 5, offDutyReason: '镇守阆中，退居二线（不得编入北伐及五丈原队列）' },
  };

  TSG.OfficerAge = {
    canDeploy: function (id, state) {
      if (!id || !state) return { ok: true };
      if (this.isRetired(id, state)) {
        return { ok: false, reason: '该将已归隐山林，不再出阵。' };
      }
      var span = TSG.ACTIVE_CHAPTER_SPAN && TSG.ACTIVE_CHAPTER_SPAN[id];
      if (span) {
        var ch = typeof state.chapterIdx === 'number' ? state.chapterIdx : 0;
        if (ch > span.max) {
          return { ok: false, reason: span.offDutyReason || '该将已转入二线镇守，不得编入当前出阵队列。' };
        }
      }
      return { ok: true };
    },

    _pickBestReserveIdx: function (state) {
      var res = (state && state.reserves) || [];
      var bestIdx = -1;
      var bestScore = -1;
      for (var i = 0; i < res.length; i++) {
        var r = res[i];
        if (!r || !r.id || !this.canDeploy(r.id, state).ok) continue;
        var score = (r.str || 0) + (r.int || 0) + (r.spd || 0) + (r.lv || 1) * 4 + (r.faction === 'shu' ? 30 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      return bestIdx;
    },

    reconcileActiveSpan: function (state) {
      if (!state || !Array.isArray(state.party) || state.party.length === 0) return [];
      var moved = [];
      state.reserves = state.reserves || [];
      for (var i = state.party.length - 1; i >= 0; i--) {
        var g = state.party[i];
        if (!g || !g.id) continue;
        var chk = this.canDeploy(g.id, state);
        if (!chk.ok && !this.isRetired(g.id, state)) {
          state.party.splice(i, 1);
          g.offDuty = true;
          state.reserves.push(g);
          moved.push(g.id);
        }
      }
      if (moved.length > 0) {
        while (state.party.length < (TSG.CONFIG && TSG.CONFIG.MAX_PARTY || 5)) {
          var candIdx = this._pickBestReserveIdx(state);
          if (candIdx < 0) break;
          state.party.push(state.reserves.splice(candIdx, 1)[0]);
        }
        if (state.party.length === 0 && TSG.createGeneral) {
          state.party.push(TSG.createGeneral('jiangwei', Math.max(1, state.teamLv || 1)));
        }
        if (!state.party.some(function (g) { return g.id === state.strategistId; }) && state.party[0]) {
          state.strategistId = state.party[0].id;
        }
      }
      return moved;
    },

    getYear: function (state) {
      var idx = (state && typeof state.chapterIdx === 'number') ? state.chapterIdx : 0;
      idx = Math.max(0, Math.min(TSG.CHAPTER_YEARS.length - 1, idx));
      return TSG.CHAPTER_YEARS[idx] || 184;
    },

    getRetireThreshold: function (state) {
      return (state && state.campaignRoute === 'fantasy') ? 78 : 70;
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
      var g = (TSG.GENERALS && TSG.GENERALS[id]) || (TSG.RosterCatalog && TSG.RosterCatalog.getById && TSG.RosterCatalog.getById(id));
      var name = (g && g.name) || id;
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
      if (r === 'fantasy') return '幻想·史诗线（IF）';
      if (r === 'history') return '正史线';
      return '自由抉择线';
    },

    checkRetirements: function (state) {
      if (!state || !Array.isArray(state.party) || state.party.length === 0) return [];
      state.retiredGenerals = state.retiredGenerals || {};
      var threshold = this.getRetireThreshold(state);
      var year = this.getYear(state);
      var newlyRetired = [];
      var allUnits = state.party.concat(state.reserves || []);

      for (var i = 0; i < allUnits.length; i++) {
        var u = allUnits[i];
        if (!u || !u.id || state.retiredGenerals[u.id]) continue;
        var life = TSG.OFFICER_LIFE_TABLE[u.id];
        // 仅对正史卒年未定（death === null）者触发 70 岁（幻想线 78 岁）自动归隐山林；
        // 已故者由 dead_* 体系单独处理，避免混淆
        if (!life || life.death !== null) continue;
        if (TSG.isSpeakerDeceased && TSG.isSpeakerDeceased(u.name, state)) continue;
        var age = this.getAge(u.id, state);
        if (age >= threshold) {
          state.retiredGenerals[u.id] = { year: year, age: age, name: u.name, reason: '归隐山林' };
          newlyRetired.push({ id: u.id, name: u.name, age: age, year: year });
          // 回收装备至军械库
          state.gearBag = state.gearBag || [];
          if (u.equip) {
            Object.keys(u.equip).forEach(function (slot) {
              var eid = u.equip[slot];
              if (eid) state.gearBag.push({ id: eid, plus: (u.equipPlus && u.equipPlus[slot]) || 0 });
            });
          }
          // 写入【史册】［本纪］归隐纪事
          if (state.chronicle && Array.isArray(state.chronicle.entries)) {
            state.chronicle.entries.push({
              townId: 'retire_' + u.id,
              townName: '归隐山林',
              year: year + '年',
              verdict: 'honest',
              title: u.name + '年届' + age + '岁，归隐山林',
              text: year + '年，' + u.name + '年满' + age + '岁，卸甲辞官，体面归隐山林。',
            });
          }
        }
      }

      if (newlyRetired.length > 0) {
        var retiredSet = {};
        newlyRetired.forEach(function (x) { retiredSet[x.id] = true; });
        var oldCount = state.party.length;
        state.party = state.party.filter(function (g) { return !retiredSet[g.id]; });
        state.reserves = (state.reserves || []).filter(function (g) { return !retiredSet[g.id]; });
        while (state.party.length < oldCount && state.reserves.length > 0) {
          var bestR = this._pickBestReserveIdx(state);
          if (bestR < 0) break;
          state.party.push(state.reserves.splice(bestR, 1)[0]);
        }
        if (state.party.length === 0 && TSG.createGeneral) {
          state.party.push(TSG.createGeneral('jiangwei', Math.max(1, state.teamLv || 1)));
        }
        if (state.party.length > 0 && !state.party.some(function (g) { return g.id === state.strategistId; })) {
          state.strategistId = state.party[0].id;
        }
      }
      return newlyRetired;
    },
  };
})();
