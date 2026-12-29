(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P3-1 · 史官竹简终极体（竹片卷轴皮肤 + [史注] + [密信] + 战史长卷导出）
  // 严守 file:// 零污染铁律：导出画布严禁调用 drawImage
  // ══════════════════════════════════════════════════════════════
  TSG.ChronicleUI = {
    tab: 'chronicle', // 'chronicle' | 'dispatches' | 'roster' | 'achievements'
    verdictIdx: 0,
    dispatchIdx: 0,
    rosterIdx: 0,
    rosterTierFilter: 'ALL',    // 'ALL' | 'L1' | 'L2' | 'L3' | 'L4'
    rosterFactionFilter: 'ALL', // 'ALL' | 'shu' | 'wei' | 'wu' | 'jin' | 'qun'
    rosterDetailMode: 'bio',    // 'bio' | 'hist'
    activeNote: null, // TSG.HIST_NOTES[id]
    activeHubrisDiagram: false,

    reset: function () {
      this.tab = 'chronicle';
      this.verdictIdx = 0;
      this.dispatchIdx = 0;
      this.rosterIdx = 0;
      this.rosterTierFilter = 'ALL';
      this.rosterFactionFilter = 'ALL';
      this.rosterDetailMode = 'bio';
      this.lifeEntry=null;
      this.achScroll = 0;
      this.activeNote = null;
      this.activeHubrisDiagram = false;
    },

    // 右侧卡片固定 482 × 336，切人回到传首。分行按中文全角字宽留余量。
    lifePages: function(entry){
      if(this.lifeEntry===entry)return this.pages;
      this.lifeEntry=entry;
      this.lifePage=0;
      const wrap=(text,n)=>{
        const lines=[];
        while(text){
          let end=n;
          while(end>1&&text.length>n&&('，。！？：、；）”》'.includes(text[end])||'“（《'.includes(text[end-1])))end--;
          lines.push(text.slice(0,end));text=text.slice(end);
        }
        return lines;
      };
      const pages = [], note = wrap(entry.historianNote, 29);
      const size = note.length ? Math.floor((336 - 150 - 46 - note.length * 19) / 21) : 7;
      function paginate(title, text, hist) {
        const lines = wrap(text, 29);
        while (lines.length) pages.push({ title, hist, lines: lines.splice(0, size), note: note.length ? note : null });
      }
      paginate(entry.isFieldNote ? '阵营风物志' : ['chengyuanzhi', 'dengmao'].includes(entry.id) ? '人物小传 · 故事演绎' : '生平小传', entry.bioLong, false);
      const q = TSG.ROSTER_HIST_QUOTES?.[entry.id];
      if (q?.histQuote) paginate('史料摘编 · ' + q.source, q.histQuote, true);
      else if (entry.histQuote) paginate('史料摘编 · ' + (entry.source || '三国志'), entry.histQuote, true);
      return this.pages=pages;
    },

    turnLife: function(entry,step){
      const pages=this.lifePages(entry);
      this.lifePage=(this.lifePage+step+pages.length)%pages.length;
      this.rosterDetailMode = pages[this.lifePage].hist ? 'hist' : 'bio';
    },

    drawLife: function(ctx,ren,entry,x,y,w,h){
      const pages=this.lifePages(entry),p=pages[this.lifePage];
      if (ren.drawFittedText) ren.drawFittedText(ctx, p.title, x + 18, y + 122, w - 184, '#e8c57b', 14, true);
      else ren.drawText(ctx, p.title, x + 18, y + 122, '#e8c57b', 14, 'left', true);
      p.lines.forEach((line,i)=>ren.drawText(ctx,line,x+18,y+150+i*21,'#f1e8d8',14));
      if(p.note){
        const top=y+h-16-p.note.length*19-26;
        ctx.fillStyle='#372c1b';ctx.fillRect(x+14,top,w-28,y+h-12-top);
        ctx.fillStyle='#c29a51';ctx.fillRect(x+14,top,3,y+h-12-top);
        ren.drawText(ctx,'史官简评',x+26,top+6,'#f4cc7a',13,'left',true);
        p.note.forEach((line,i)=>ren.drawText(ctx,line,x+26,top+26+i*19,'#ebd2a6',13));
      }
      if(pages.length===1)return;
      ren.drawText(ctx,(this.lifePage+1)+' / '+pages.length,x+w-114,y+124,'#e8c57b',12,'right');
      for(const step of [-1,1]){
        const left=x+w-(step===1?58:106);
        const hover = TSG.UIHitbox?.hoverId === 'life_' + step;
        if (this.drawPill) this.drawPill(ctx, left, y + 116, 44, 26, true, hover ? '#ffe7a2' : '#c8a252', hover ? '#905133' : step > 0 ? '#703022' : '#302719');
        else { ctx.strokeStyle = '#94723e'; ctx.strokeRect(left, y + 116, 44, 26); }
        ren.drawText(ctx,step===1?'下页':'上页',left+22,y+122,'#ffdc93',13,'center');
        TSG.UIHitbox?.register('life_'+step,left,y+114,44,30,()=>this.turnLife(entry,step));
      }
    },

    setRosterFilter: function (tier, faction) {
      if (tier !== undefined && tier !== null) this.rosterTierFilter = tier;
      if (faction !== undefined && faction !== null) this.rosterFactionFilter = faction;
      this.rosterIdx = 0;
    },

    getFilteredRosterEntries: function (state, opts) {
      opts = opts || {};
      var raw = (TSG.RosterCatalog && typeof TSG.RosterCatalog.filter === 'function')
        ? TSG.RosterCatalog.filter({
            roleTier: this.rosterTierFilter || 'ALL',
            faction: this.rosterFactionFilter || 'ALL',
          })
        : ((TSG.Roster && TSG.Roster.getAllEntries) ? TSG.Roster.getAllEntries() : []);
      if (state && !opts.includeUnseen && TSG.Roster && typeof TSG.Roster.isUnlocked === 'function') {
        return raw.filter(function (entry) {
          return entry && TSG.Roster.isUnlocked(state, entry.id);
        });
      }
      return raw;
    },

    getUnlockedHistNotes: function (state) {
      var list = [];
      var seen = {};
      var notes = TSG.HIST_NOTES || {};
      var ch = (TSG.Chronicle && state) ? TSG.Chronicle.ensure(state) : { entries: [] };
      (ch.entries || []).forEach(function (e) {
        if (e && e.townId && notes[e.townId] && !seen[e.townId]) {
          seen[e.townId] = true;
          list.push(notes[e.townId]);
        }
      });
      ((state && state.completedBranches) || []).forEach(function (bid) {
        if (notes[bid] && !seen[bid]) {
          seen[bid] = true;
          list.push(notes[bid]);
        }
      });
      return list;
    },

    getDispatchesList: function (state) {
      var ids = (state && Array.isArray(state.dispatches)) ? state.dispatches : [];
      var map = TSG.ENEMY_DISPATCHES || {};
      return ids.map(function (id) { return map[id]; }).filter(Boolean);
    },

    getTop5Epilogue: function (state) {
      if (!state) return [];
      var stats = state.unitStats || {};
      var pool = (state.party || []).concat(state.reserves || []);
      var seen = {};
      var unique = [];
      pool.forEach(function (g) {
        if (g && g.id && !seen[g.id]) {
          seen[g.id] = true;
          unique.push(g);
        }
      });
      unique.sort(function (a, b) {
        var sa = stats[a.id] || {};
        var sb = stats[b.id] || {};
        var scoreA = (sa.dmgDealt || 0) + (sa.kills || 0) * 300 + (sa.dmgTaken || 0) * 0.4 + (sa.battles || 0) * 500;
        var scoreB = (sb.dmgDealt || 0) + (sb.kills || 0) * 300 + (sb.dmgTaken || 0) * 0.4 + (sb.battles || 0) * 500;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (b.lv || 1) - (a.lv || 1);
      });
      var bios = TSG.EPILOGUE_BIOS || { generals: {}, roles: {} };
      return unique.slice(0, 5).map(function (g) {
        var st = stats[g.id] || { battles: 0, kills: 0, dmgDealt: 0, dmgTaken: 0 };
        var role = (TSG.getGeneralRole && TSG.getGeneralRole(g)) ? TSG.getGeneralRole(g).id : 'vanguard';
        var rawBio = (bios.generals && bios.generals[g.id]) ||
          ((bios.roles && (bios.roles[role] || bios.roles.vanguard)) || '{name}随军征战，功载青史。');
        return {
          id: g.id,
          name: g.name,
          lv: g.lv || 1,
          battles: st.battles || 0,
          kills: st.kills || 0,
          dmgDealt: st.dmgDealt || 0,
          bio: rawBio.replace(/\{name\}/g, g.name),
        };
      });
    },

    drawPill(ctx,x,y,w,h,active,accent,fill){
      ctx.save();
      ctx.fillStyle=active?fill:'#100f0c';
      ctx.lineWidth=1;
      ctx.strokeStyle=active?accent:'#746344';
      if(ctx.beginPath && (ctx.roundRect || ctx.rect)){
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x+.5,y+.5,w-1,h-1,h/2);
        else ctx.rect(x+.5,y+.5,w-1,h-1);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(x,y,w,h);
        ctx.strokeRect(x+.5,y+.5,w-1,h-1);
      }
      ctx.restore();
    },
    drawBambooSkin: function (ctx, bx, by, bw, bh) {
      // 深褐墨底 + 竖向竹片拼接 + 暗金编绳（无噪点暗纹）
      ctx.fillStyle = '#161411';
      ctx.fillRect(bx, by, bw, bh);
      var slatW = 36;
      for (var sx = bx; sx < bx + bw; sx += slatW) {
        if (Math.floor((sx - bx) / slatW) % 2 === 1) {
          ctx.fillStyle = 'rgba(200, 162, 82, 0.035)';
          ctx.fillRect(sx, by, Math.min(slatW, bx + bw - sx), bh);
        }
        ctx.strokeStyle = 'rgba(140, 109, 50, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx + 0.5, by + 6);
        ctx.lineTo(sx + 0.5, by + bh - 6);
        ctx.stroke();
        if(sx+12<bx+bw){
          ctx.fillStyle='#f2d1920d';ctx.fillRect(sx+3,by+6,2,bh-12);
          ctx.fillStyle='#100b0766';ctx.fillRect(sx+9,by+22,1,bh-44);
          for(const cy of [by+102,by+bh-88]){
            ctx.fillStyle='#946937';ctx.fillRect(sx+4,cy-3,6,6);
            ctx.fillStyle='#ebc680';ctx.fillRect(sx+6,cy-3,2,6);
          }
        }
      }
      // 上下两道编简丝绳
      ctx.strokeStyle = 'rgba(200, 162, 82, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 10, by + 102);
      ctx.lineTo(bx + bw - 10, by + 102);
      ctx.moveTo(bx + 10, by + bh - 88);
      ctx.lineTo(bx + bw - 10, by + bh - 88);
      ctx.stroke();
      // 外框单层暗金边（Task 13.3 去除嵌套内框）
      ctx.strokeStyle = '#C8A252';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
      // 右上朱砂红泥印鉴
      var sealX = bx + bw - 62, sealY = by + 18;
      ctx.fillStyle = '#B83B2A';
      ctx.fillRect(sealX, sealY, 38, 38);
      ctx.strokeStyle = '#E6DEC8';
      ctx.lineWidth = 1;
      ctx.strokeRect(sealX + 3.5, sealY + 3.5, 31, 31);
      TSG.Renderer.drawText(ctx, '史', sealX + 19, sealY + 3, '#E6DEC8', 13, 'center', true);
      TSG.Renderer.drawText(ctx, '官', sealX + 19, sealY + 19, '#E6DEC8', 13, 'center', true);
    },

    render: function (ctx, W, H, ren, state) {
      if (!TSG.Chronicle || !state) return;
      var ch = TSG.Chronicle.ensure(state);
      var ep = TSG.Chronicle.getEpithet(state);
      var bx = 84, by = 48, bw = W - 168, bh = 544;
      var self = this;

      ctx.save();
      ctx.fillStyle = 'rgba(8, 7, 6, 0.84)';
      ctx.fillRect(0, 0, W, H);
      if (TSG.UIHitbox) {
        TSG.UIHitbox.register('chronicle_bg', 0, 0, W, H, function () {
          if (self.activeNote) self.activeNote = null;
          else if (TSG.Game && TSG.Game.toggleChronicle) TSG.Game.toggleChronicle();
        });
        TSG.UIHitbox.register('chronicle_panel', bx, by, bw, bh, function () {});
        if (TSG.UIHitbox.setWheel) {
          TSG.UIHitbox.setWheel(function (dy) {
            if (self.tab === 'roster' || self.tab === 'dispatches' || self.tab === 'achievements' || self.tab === 'sideStories') {
              self.handleKey(dy > 0 ? 'down' : 'up', state);
            }
          });
        }
      }

      this.drawBambooSkin(ctx, bx, by, bw, bh);
      ren.drawText(ctx, '季 汉 本 纪 · 史 官 竹 简', W / 2, by + 16, '#C8A252', 23, 'center', true);
      var dispatches = this.getDispatchesList(state);
      var rosterEntries = this.getFilteredRosterEntries(state);
      var rosterCatalogTotal = (TSG.RosterCatalog && TSG.RosterCatalog.getStats)
        ? TSG.RosterCatalog.getStats().total
        : rosterEntries.length;
      var rosterCounts = (TSG.Roster && TSG.Roster.getCounts) ? TSG.Roster.getCounts(state) : { seen: rosterEntries.length, total: rosterCatalogTotal };
      ren.drawText(ctx, '密信 ' + dispatches.length + '  |  将录 ' + rosterCounts.seen + '/' + rosterCounts.total, W / 2, by + 48, '#E6DEC8', 13, 'center', false);
      // #16 · [兵法要略] 四卡片图文微百科入口（不改动顶部页签结构）
      var manBtnX = bx + bw - 108, manBtnY = by + 40, manBtnW = 86, manBtnH = 24;
      ctx.fillStyle = this.activeManual ? '#79291c' : '#16120e';
      ctx.fillRect(manBtnX, manBtnY, manBtnW, manBtnH);
      ctx.strokeStyle = this.activeManual ? '#FFD85A' : '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(manBtnX + 0.5, manBtnY + 0.5, manBtnW - 1, manBtnH - 1);
      ren.drawText(ctx, this.activeManual ? '关闭要略' : '兵法要略', manBtnX + manBtnW / 2, manBtnY + 5, this.activeManual ? '#FFD85A' : '#E6DEC8', 11, 'center', true);
      if (TSG.UIHitbox) {
        TSG.UIHitbox.register('chronicle_manual_btn', manBtnX, manBtnY, manBtnW, manBtnH, function () {
          self.activeManual = !self.activeManual;
        });
      }
      if (this.activeManual) {
        var mCards = [
          { t: '一、兵种克制三角', lines: ['步兵克弓兵 · 弓兵克骑兵 · 骑兵克步兵', '克制命中伤害 ×1.20，被克 ×0.85；水师江河作战有额外地利。'] },
          { t: '二、五人阵法与站位', lines: ['满 5 人方可结阵，按队伍等级依次开放鹤翼/鱼鳞/锋矢/八卦。', '1 号位为大将；八卦阵为诸葛亮任军师专属。'] },
          { t: '三、天时地利与破甲', lines: ['顺风增火计、暴雨增水计、山地增落石、大雾降双方物理命中。', '破甲矢与破甲技可削减目标防御，持续回合取较长值。'] },
          { t: '四、哀兵骄兵与残兵', lines: ['连胜积骄（满 90 触发骄兵易受暴击），战败转哀兵得反攻加成。', '兵力过低时攻势显著衰减，及时休整或使用替身/军粮稳阵。'] },
        ];
        ctx.fillStyle = 'rgba(11, 14, 20, 0.94)';
        ctx.fillRect(bx + 20, by + 72, bw - 40, bh - 112);
        ctx.strokeStyle = '#C8A252';
        ctx.strokeRect(bx + 20.5, by + 72.5, bw - 41, bh - 113);
        var cwM = Math.floor((bw - 84) / 2), chM = 160;
        for (var mci = 0; mci < mCards.length; mci++) {
          var colM = mci % 2, rowM = Math.floor(mci / 2);
          var mcx = bx + 34 + colM * (cwM + 16), mcy = by + 90 + rowM * (chM + 16);
          ctx.fillStyle = 'rgba(26, 22, 18, 0.92)';
          ctx.fillRect(mcx, mcy, cwM, chM);
          ctx.strokeStyle = '#8C6D32';
          ctx.strokeRect(mcx + 0.5, mcy + 0.5, cwM - 1, chM - 1);
          ren.drawText(ctx, mCards[mci].t, mcx + 14, mcy + 14, '#D8B36A', 14, 'left', true);
          ren.drawText(ctx, mCards[mci].lines[0], mcx + 14, mcy + 52, '#E6DEC8', 12, 'left', false, cwM - 28);
          ren.drawText(ctx, mCards[mci].lines[1], mcx + 14, mcy + 86, '#B8B09A', 12, 'left', false, cwM - 28);
        }
        ren.drawText(ctx, '点击右上角 [关闭要略] 返回史册', W / 2, by + bh - 30, '#B8B09A', 12, 'center');
        return;
      }

      // 顶部页签：[本纪] / [密信] / [将录] / [外传] / [战功]（1226-Debug Item 20：已移除「史传」）
      if (this.tab === 'story') this.tab = 'chronicle';
      var achsAll = TSG.ALL_HONOURS || [];
      var achUlkMap = (state && state.unlockedAchievements) || {};
      var achUnlockedCnt = achsAll.filter(function (a) { return a && achUlkMap[a.id]; }).length;
      var povUnlocked = (TSG.POVStories && TSG.POVStories.getUnlockedList) ? TSG.POVStories.getUnlockedList(state) : [];
      var starUnlocked = (TSG.AllstarDialogues && TSG.AllstarDialogues.getUnlockedList) ? TSG.AllstarDialogues.getUnlockedList(state) : [];
      var sideUnlockedCount = povUnlocked.length + starUnlocked.length;
      var sideTotalCount = ((TSG.POV_STORIES && TSG.POV_STORIES.length) || 0) + ((TSG.ALLSTAR_DIALOGUES && TSG.ALLSTAR_DIALOGUES.length) || 0);
      var tabs = [
        { id: 'chronicle', label: '［本纪］实录' },
        { id: 'dispatches', label: '［密信］(' + dispatches.length + ')' },
        { id: 'roster', label: '［将录］' + rosterCounts.seen + '/' + rosterCounts.total },
        { id: 'achievements', label: '［战功］' + achUnlockedCnt + '/' + achsAll.length },
        { id: 'sideStories', label: '［外传］' + sideUnlockedCount + '/' + sideTotalCount },
      ];
      var tw = 148, tGap = 8;
      var tStartX = Math.floor(W / 2 - (tw * tabs.length + tGap * (tabs.length - 1)) / 2);
      for (var ti = 0; ti < tabs.length; ti++) {
        var tx = tStartX + ti * (tw + tGap), ty = by + 72, th = 26;
        var tAct = this.tab === tabs[ti].id;
        ctx.fillStyle=tAct?'#79291c':'#16120e';
        ctx.fillRect(tx, ty, tw, th);
        ctx.strokeStyle = tAct ? '#C8A252' : '#8C6D32';
        ctx.lineWidth = tAct ? 1.5 : 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
        if(tAct){
          ctx.fillStyle='#e7af59';ctx.fillRect(tx+5,ty+th-3,tw-10,2);
          for(const edge of [tx+6,tx+tw-15]){
            ctx.strokeStyle='#f0bc7e';ctx.strokeRect(edge+.5,ty+8.5,8,8);
            ctx.fillRect(edge+3,ty+11,3,3);
          }
        }
        ren.drawText(ctx,tabs[ti].label,tx+tw/2,ty+6,tAct?'#fff0c3':'#c9bea6',13,'center',tAct);
        if (TSG.UIHitbox) {
          (function (tabId) {
            TSG.UIHitbox.register('chronicle_tab_' + tabId, tx, ty, tw, th, function () {
              self.tab = tabId;
              self.activeNote = null;
            });
          })(tabs[ti].id);
        }
      }

      if (this.tab === 'chronicle') {
        var list = ch.entries || [];
        var notes = TSG.HIST_NOTES || {};
        var epiCount = (state && state.storyState && Array.isArray(state.storyState.epitaph_gallery)) ? state.storyState.epitaph_gallery.length : 0;
        var routeLbl = (state && state.campaignRoute === 'fantasy') ? '［幻想线］' : '［正史线］';
        var ifM = (state && state.storyState && state.storyState.if_metrics) || {};
        var ifHintTxt = routeLbl + ' 挽歌 ' + epiCount + ' 卷';
        var courtV = typeof ifM.court_stability === 'number' ? ifM.court_stability : 0;
        var hhV = typeof ifM.huanghao_influence === 'number' ? ifM.huanghao_influence : 0;
        var supV = typeof ifM.supply_reserve_ratio === 'number' ? Math.round(ifM.supply_reserve_ratio * 100) : 0;
        var civV = typeof ifM.civilian_protection === 'number' ? ifM.civilian_protection : 0;
        ifHintTxt += '  |  朝局:' + courtV + ' 黄皓:' + hhV + ' 粮储:' + supV + '% 护民:' + civV;
        ren.drawText(ctx, ifHintTxt, bx + 28, by + 28, '#B8B09A', 11, 'left', false);
        var eraNow = (typeof TSG.getChapterEraSummary === 'function') ? TSG.getChapterEraSummary(state.chapterIdx || 0) : null;
        var eraOffsetY = 0;
        if (eraNow) {
          ctx.fillStyle = 'rgba(200, 162, 82, 0.10)';
          ctx.fillRect(bx + 26, by + 106, bw - 52, 34);
          ctx.strokeStyle = 'rgba(140, 109, 50, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 26.5, by + 106.5, bw - 53, 33);
          var eraCh = state.chapterIdx || 0;
          var eraRoles = '';
          if (typeof TSG.getEraTitle === 'function') {
            var lbT = TSG.getEraTitle('liubei', eraCh);
            var zgT = TSG.getEraTitle('zhugeliang', eraCh);
            var ccT = TSG.getEraTitle('caocao', eraCh);
            var roleParts = [];
            if (eraCh <= 6 && lbT) roleParts.push('刘备·' + lbT);
            else if (zgT) roleParts.push('诸葛亮·' + zgT);
            if (eraCh <= 6 && ccT) roleParts.push('曹操·' + ccT);
            else {
              var smT = TSG.getEraTitle('simayi', eraCh);
              if (smT) roleParts.push('司马懿·' + smT);
            }
            if (roleParts.length) eraRoles = '  [' + roleParts.join(' / ') + ']';
          }
          ren.drawText(ctx, '【当前史期】' + eraNow.eraSpan + ' · ' + eraNow.keyEvent + eraRoles, bx + 38, by + 116, '#C8A252', 12, 'left', false);
          eraOffsetY = 36;
        }
        if (list.length === 0) {
          ren.drawText(ctx, '竹简未落墨——攻克重镇后，史官将执笔呈简候裁。', W / 2, by + 240 + Math.floor(eraOffsetY * 0.5), '#B8B09A', 15, 'center');
        } else {
          var recent = list.slice(-4);
          var ey = by + 114 + eraOffsetY;
          for (var i = recent.length - 1; i >= 0; i--) {
            var e = recent[i];
            var realIdx = list.length - recent.length + i;
            var isPend = (ch.pendingIdx === realIdx);
            var cardH = eraOffsetY > 0 ? 64 : 74;
            ctx.fillStyle = isPend ? 'rgba(200, 162, 82, 0.14)' : 'rgba(230, 222, 200, 0.05)';
            ctx.fillRect(bx + 26, ey, bw - 52, cardH);
            var badge = isPend ? '［待批］' : (e.verdict === 'spin' ? '［润色］' : '［直书］');
            var badgeCol = isPend ? '#C8A252' : (e.verdict === 'spin' ? '#B83B2A' : '#5A8F7B');
            ren.drawText(ctx, badge + ' ' + e.title, bx + 38, ey + 6, badgeCol, 13, 'left', true);

            // [史注] 角标按钮
            var noteObj = (e.townId && notes[e.townId]) ? notes[e.townId] : null;
            if (noteObj) {
              var nbx = bx + bw - 102, nby = ey + 5, nbw = 64, nbh = 20;
              ctx.fillStyle = 'rgba(200, 162, 82, 0.2)';
              ctx.fillRect(nbx, nby, nbw, nbh);
              ctx.strokeStyle = '#C8A252';
              ctx.lineWidth = 1;
              ctx.strokeRect(nbx + 0.5, nby + 0.5, nbw - 1, nbh - 1);
              ren.drawText(ctx, '[史注]', nbx + nbw / 2, nby + 3, '#C8A252', 12, 'center', true);
              if (TSG.UIHitbox) {
                (function (nRef) {
                  TSG.UIHitbox.register('chronicle_note_' + nRef.id, nbx, nby, nbw, nbh, function () {
                    self.activeNote = nRef;
                  });
                })(noteObj);
              }
            }

            var bodyText = e.verdict === 'spin' ? e.spinText : e.honestText;
            ren.drawWrappedText(ctx, bodyText, bx + 38, ey + 26, bw - 82, 16, '#E6DEC8', 12, false);
            if (e.verdict === 'spin' && e.barbText && cardH >= 60) {
              ren.drawText(ctx, e.barbText, bx + 38, ey + 48, '#C8A252', 11, 'left', false);
            }
            ey += (eraOffsetY > 0 ? 70 : 81);
          }
        }

        // 支线解锁的额外 [史注] 入口条
        var branchNotes = ((state.completedBranches) || []).map(function (bid) { return notes[bid]; }).filter(Boolean);
        if (branchNotes.length > 0) {
          var bny = by + bh - 118;
          ren.drawText(ctx, '支线史注：', bx + 32, bny + 3, '#8C6D32', 12, 'left', true);
          var bnX = bx + 102;
          branchNotes.slice(0, 4).forEach(function (bn) {
            var lbl = '[' + bn.title.slice(0, 6) + ']';
            var wBtn = 104;
            ctx.fillStyle = 'rgba(90, 143, 123, 0.16)';
            ctx.fillRect(bnX, bny, wBtn, 22);
            ctx.strokeStyle = '#5A8F7B';
            ctx.strokeRect(bnX + 0.5, bny + 0.5, wBtn - 1, 21);
            ren.drawText(ctx, lbl, bnX + wBtn / 2, bny + 4, '#E6DEC8', 12, 'center', false);
            if (TSG.UIHitbox) {
              TSG.UIHitbox.register('chronicle_bnote_' + bn.id, bnX, bny, wBtn, 22, function () {
                self.activeNote = bn;
              });
            }
            bnX += wBtn + 8;
          });
        }

        if (ch.pendingIdx >= 0) {
          var vby = by + bh - 76;
          var vbw = Math.floor((bw - 96) / 2);
          var vOpts = [
            { label: '得失都记下，不必替我遮掩。', sub: '直书得失' },
            { label: '先把捷报传给将士们。', sub: '润色捷报' },
          ];
          for (var vi = 0; vi < 2; vi++) {
            var vbx = bx + 38 + vi * (vbw + 20);
            var sel = vi === this.verdictIdx;
            ctx.fillStyle = sel ? 'rgba(200, 162, 82, 0.24)' : 'rgba(14, 13, 12, 0.9)';
            ctx.fillRect(vbx, vby, vbw, 44);
            ctx.strokeStyle = sel ? '#C8A252' : '#8C6D32';
            ctx.lineWidth = sel ? 2 : 1;
            ctx.strokeRect(vbx + 0.5, vby + 0.5, vbw - 1, 43);
            ren.drawText(ctx, (sel ? '▶ ' : '') + vOpts[vi].label, vbx + vbw / 2, vby + 8, sel ? '#C8A252' : '#E6DEC8', 13, 'center', sel);
            ren.drawText(ctx, vOpts[vi].sub, vbx + vbw / 2, vby + 26, '#B8B09A', 12, 'center', false);
            if (TSG.UIHitbox) {
              (function (idxV) {
                TSG.UIHitbox.register('chronicle_verdict_' + idxV, vbx, vby, vbw, 44, function () {
                  var res = TSG.Chronicle.applyVerdict(state, idxV === 0 ? 'honest' : 'spin');
                  if (TSG.Game && TSG.Game.toast) TSG.Game.toast(res.msg);
                  if (TSG.Audio) TSG.Audio.playSFX('ui_seal');
                  if (TSG.Save) TSG.Save.save('auto', state);
                }, function () {
                  self.verdictIdx = idxV;
                });
              })(vi);
            }
          }
          ren.drawText(ctx, '←/→ 选择   Enter / 点击 落笔   H / Esc 收卷', W / 2, by + bh - 24, '#B8B09A', 12, 'center');
        } else {
          ren.drawText(ctx, '←/→ 切换页签   点击 [史注] 查正史   H / Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
        }
      } else if (this.tab === 'dispatches') {
        // [密信] 页签
        if (dispatches.length === 0) {
          ren.drawText(ctx, '尚未缴获敌军密信——攻克重镇或完成支线后收入竹简。', W / 2, by + 250, '#B8B09A', 15, 'center');
        } else {
          if (this.dispatchIdx >= dispatches.length) this.dispatchIdx = 0;
          var listW = 248;
          var dispWin = 9;
          var dispStart = Math.max(0, Math.min(Math.max(0, dispatches.length - dispWin), this.dispatchIdx - 4));
          for (var di = dispStart; di < Math.min(dispatches.length, dispStart + dispWin); di++) {
            var dp = dispatches[di];
            var dy = by + 118 + (di - dispStart) * 36;
            var dSel = di === this.dispatchIdx;
            ctx.fillStyle = dSel ? 'rgba(200, 162, 82, 0.22)' : 'rgba(230, 222, 200, 0.04)';
            ctx.fillRect(bx + 24, dy, listW, 30);
            ctx.strokeStyle = dSel ? '#C8A252' : 'rgba(140, 109, 50, 0.35)';
            ctx.strokeRect(bx + 24.5, dy + 0.5, listW - 1, 29);
            ren.drawText(ctx, (dSel ? '▶ ' : '') + dp.title.slice(0, 14), bx + 32, dy + 8, dSel ? '#C8A252' : '#E6DEC8', 12, 'left', dSel);
            if (TSG.UIHitbox) {
              (function (dIdx) {
                TSG.UIHitbox.register('chronicle_disp_' + dIdx, bx + 24, dy, listW, 30, function () {
                  self.dispatchIdx = dIdx;
                });
              })(di);
            }
          }
          var curD = dispatches[this.dispatchIdx];
          var rx = bx + 286, ry = by + 118, rw = bw - 310, rh = bh - 220;
          ctx.fillStyle = 'rgba(14, 13, 12, 0.85)';
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = '#8C6D32';
          ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
          ren.drawText(ctx, curD.title, rx + 18, ry + 16, '#C8A252', 15, 'left', true);
          ren.drawWrappedText(ctx, curD.text, rx + 18, ry + 52, rw - 36, 26, '#E6DEC8', 14, false);
        }
        ren.drawText(ctx, '↑/↓ 选信   ←/→ 切页签   H / Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'roster') {
        // TASK-26.2 · [将录] 仅按国别/势力筛选（移除 UI 上 L1-L4 层级标签，底层 roleTier 保留兼容旧测试）
        var facPills = [
          { id: 'ALL', label: '全部', w: 56 },
          { id: 'shu', label: '季汉', w: 56 },
          { id: 'wei', label: '曹魏', w: 56 },
          { id: 'wu', label: '东吴', w: 56 },
          { id: 'jin', label: '西晋', w: 56 },
          { id: 'qun', label: '群雄', w: 56 },
          { id: 'yuan', label: '袁氏', w: 56 },
          { id: 'dong', label: '董卓', w: 56 },
          { id: 'yellow', label: '太平道', w: 64 },
        ];
        var fpx = bx + 24, fpy = by + 106, fph = 22;
        for (var fpi = 0; fpi < facPills.length; fpi++) {
          var fp = facPills[fpi];
          var fpAct = (this.rosterFactionFilter || 'ALL') === fp.id;
          if (this.drawPill) {
            this.drawPill(ctx, fpx, fpy, fp.w, fph, fpAct, '#83c5a8', '#224738');
          } else {
            ctx.fillStyle = fpAct ? 'rgba(90, 143, 123, 0.30)' : 'rgba(14, 13, 12, 0.78)';
            ctx.fillRect(fpx, fpy, fp.w, fph);
            ctx.strokeStyle = fpAct ? '#5A8F7B' : '#6A5B3A';
            ctx.lineWidth = fpAct ? 1.5 : 1;
            ctx.strokeRect(fpx + 0.5, fpy + 0.5, fp.w - 1, fph - 1);
          }
          ren.drawText(ctx, fp.label, fpx + fp.w / 2, fpy + 4, fpAct ? '#bff3d7' : '#cec3ac', 11, 'center', fpAct);
          if (TSG.UIHitbox) {
            (function (fid) {
              TSG.UIHitbox.register('chronicle_fac_' + fid, fpx, fpy, fp.w, fph, function () {
                self.setRosterFilter('ALL', fid);
              });
            })(fp.id);
          }
          fpx += fp.w + 6;
        }
        var routeBadgeTxt = (TSG.OfficerAge && TSG.OfficerAge.getRouteLabel) ? TSG.OfficerAge.getRouteLabel(state) : '';
        if (routeBadgeTxt) {
          ren.drawText(ctx, routeBadgeTxt, bx + bw - 24, fpy + 4, '#C8A252', 11, 'right', false);
        }

        var tierLabelMap = { L1: 'L1核心', L2: 'L2敌将', L3: 'L3文吏', L4: 'L4群像' };
        var srcLabelMap = { SGZ: '《三国志》', PEIZHU: '裴注', HYGZ: '《华阳国志》' };
        var archLabelMap = {
          arch_general_heavy: '重甲武将',
          arch_general_light: '轻骑锐将',
          arch_general_old: '宿将老臣',
          arch_strategist: '军师谋士',
          arch_civil_official: '文官治吏',
          arch_scribe: '学士史官',
          arch_frontier: '边疆部帅',
          arch_commoner: '乡野士民',
        };

        if (rosterEntries.length === 0) {
          ren.drawText(ctx, '当前分类下尚未结识或交锋过武将，推进征程后自动收录。', W / 2, by + 260, '#B8B09A', 15, 'center');
        } else {
          if (this.rosterIdx >= rosterEntries.length) this.rosterIdx = 0;
          if (this.rosterIdx < 0) this.rosterIdx = rosterEntries.length - 1;
          var rListW = 248;
          var rPage = 9;
          var rStart = Math.max(0, Math.min(Math.max(0, rosterEntries.length - rPage), this.rosterIdx - 4));
          if (rosterEntries.length <= rPage) rStart = 0;
          var rSlice = rosterEntries.slice(rStart, rStart + rPage);
          for (var ri = 0; ri < rSlice.length; ri++) {
            var re = rSlice[ri];
            var absIdx = rStart + ri;
            var isL1Row = !re.roleTier || re.roleTier === 'L1';
            var rBadge = (TSG.Roster && TSG.Roster.getStatusBadge) ? TSG.Roster.getStatusBadge(state, re.id) : null;
            var ryRow = by + 136 + ri * 33;
            var rSel = absIdx === this.rosterIdx;
            var facMeta = (TSG.FACTION_META && TSG.FACTION_META[re.faction]) || { name: '群', color: '#8f9db5' };
            var facGlyph = ({ shu: '◆', wei: '■', wu: '▲', jin: '★' })[re.faction] || '●';
            var inPartyNow = !!(state && Array.isArray(state.party) && state.party.some(function (pg) { return pg && pg.id === re.id; }));
            ctx.fillStyle = rSel ? 'rgba(200, 162, 82, 0.22)' : 'rgba(230, 222, 200, 0.04)';
            ctx.fillRect(bx + 24, ryRow, rListW, 29);
            ctx.strokeStyle = rSel ? '#C8A252' : 'rgba(140, 109, 50, 0.35)';
            ctx.strokeRect(bx + 24.5, ryRow + 0.5, rListW - 1, 28);
            ren.drawText(ctx, facGlyph, bx + 30, ryRow + 7, facMeta.color || '#C8A252', 11, 'left', true);
            var rowLabel = (rSel ? '▶ ' : '') + '[' + facMeta.name + '] ' + re.name + (inPartyNow ? '·阵' : '');
            ren.drawText(ctx, rowLabel, bx + 44, ryRow + 7, rSel ? '#C8A252' : (inPartyNow ? '#9ae6b4' : '#E6DEC8'), 12, 'left', rSel);
            if (rBadge) {
              ren.drawText(ctx, rBadge.label, bx + 24 + rListW - 8, ryRow + 8, rBadge.color, 10, 'right', false);
            }
            if (TSG.UIHitbox) {
              (function (targetIdx) {
                TSG.UIHitbox.register('chronicle_roster_' + targetIdx, bx + 24, ryRow, rListW, 29, function () {
                  self.rosterIdx = targetIdx;
                });
              })(absIdx);
            }
          }
          var curR = rosterEntries[this.rosterIdx];
          var isCurL1 = !curR.roleTier || curR.roleTier === 'L1';
          var curBadge = (TSG.Roster && TSG.Roster.getStatusBadge) ? TSG.Roster.getStatusBadge(state, curR.id) : null;
          var rdx = bx + 286, rdy = by + 136, rdw = bw - 310, rdh = bh - 208;
          ctx.fillStyle = 'rgba(14, 13, 12, 0.85)';
          ctx.fillRect(rdx, rdy, rdw, rdh);
          ctx.strokeStyle = '#8C6D32';
          ctx.strokeRect(rdx + 0.5, rdy + 0.5, rdw - 1, rdh - 1);
          var curFac = (TSG.FACTION_META && TSG.FACTION_META[curR.faction]) || { name: '群雄', color: '#8f9db5' };
          var hasHdReady = !!(TSG.Assets && ((TSG.Assets.MANIFEST && TSG.Assets.MANIFEST.portraits && TSG.Assets.MANIFEST.portraits[curR.id]) || (TSG.Assets.getPortrait && TSG.Assets.getPortrait(curR.id))));
          var pTypeTag = hasHdReady ? '专属肖像' : (isCurL1 ? '像素头像' : ('原型·' + (archLabelMap[curR.archetype] || '群像')));
          if (ren.drawPortrait) ren.drawPortrait(ctx, rdx + 18, rdy + 18, 80, curR, { breathAmp: 0 });
          var curEraT = (typeof TSG.getEraTitle === 'function') ? TSG.getEraTitle(curR.id, state ? (state.chapterIdx || 0) : 0) : '';
          var nameDisplay = (curEraT && curEraT !== curR.name) ? (curR.name + ' · ' + curEraT) : curR.name;
          ren.drawText(ctx, nameDisplay, rdx + 114, rdy + 18, '#C8A252', 20, 'left', true);
          var statusTagStr = curBadge ? ('［' + curBadge.label + '］ · ') : '';
          var lifeInfo = (TSG.OfficerAge && TSG.OfficerAge.getLifeStatus) ? TSG.OfficerAge.getLifeStatus(curR.id, state) : null;
          var ageTagStr = lifeInfo ? (' · ' + lifeInfo.label) : '';
          ren.drawText(ctx, statusTagStr + curFac.name + ageTagStr + ' · ' + pTypeTag, rdx + rdw - 18, rdy + 22, (lifeInfo && lifeInfo.status === 'retired') ? '#A89F8D' : (curBadge ? curBadge.color : (isCurL1 ? '#5A8F7B' : '#A89F8D')), 11, 'right', false);
          if (curR.courtesy) ren.drawText(ctx, curR.courtesy, rdx + 114, rdy + 48, '#E6DEC8', 12, 'left', false);
          if (isCurL1) {
            var ttMeta = (TSG.TROOP_TYPES && TSG.TROOP_TYPES[curR.troopType]) || { name: '步兵' };
            var wtMeta = (TSG.WEAPON_TYPES && TSG.WEAPON_TYPES[curR.weaponType]) || { name: '兵器' };
            ren.drawText(ctx, '武 ' + curR.str + '   智 ' + curR.int + '   速 ' + curR.spd + '   |   ' + ttMeta.name + ' · ' + wtMeta.name, rdx + 114, rdy + 74, '#C8A252', 12, 'left', false);
          } else {
            ren.drawText(ctx, '典出 ' + (srcLabelMap[curR.histSource] || '《三国志》') + '   |   ' + (curR.chapterSpan || '') + '   |   ' + (curR.origin || ''), rdx + 114, rdy + 74, '#C8A252', 12, 'left', false);
          }
          ctx.strokeStyle = 'rgba(140, 109, 50, 0.45)';
          ctx.beginPath();
          ctx.moveTo(rdx + 18, rdy + 112);
          ctx.lineTo(rdx + rdw - 18, rdy + 112);
          ctx.stroke();
          if(curR.bioLong){
            this.drawLife(ctx,ren,curR,rdx,rdy,rdw,rdh);
          }else{
          this.lifeEntry=null;
          var srcStr = srcLabelMap[curR.histSource] || '《三国志》';
          var hQuote = (curR.sgzQuote || curR.hygzQuote || curR.peiNote)
            ? curR
            : ((TSG.RosterCatalog && TSG.RosterCatalog.getHistQuotes) ? TSG.RosterCatalog.getHistQuotes(curR.id) : null);
          var hasHistQuotes = !!(hQuote && (hQuote.sgzQuote || hQuote.hygzQuote || hQuote.peiNote));
          if (hasHistQuotes) {
            var qbx = rdx + rdw - 134, qby = rdy + 120, qbw = 116, qbh = 22;
            var qAct = this.rosterDetailMode === 'hist';
            ctx.fillStyle = qAct ? 'rgba(200, 162, 82, 0.28)' : 'rgba(14, 13, 12, 0.85)';
            ctx.fillRect(qbx, qby, qbw, qbh);
            ctx.strokeStyle = '#C8A252';
            ctx.lineWidth = 1;
            ctx.strokeRect(qbx + 0.5, qby + 0.5, qbw - 1, qbh - 1);
            ren.drawText(ctx, qAct ? '[返回简传]' : '[正史定论·裴注]', qbx + qbw / 2, qby + 4, '#C8A252', 11, 'center', true);
            if (TSG.UIHitbox) {
              TSG.UIHitbox.register('chronicle_roster_hist_toggle', qbx, qby, qbw, qbh, function () {
                self.rosterDetailMode = (self.rosterDetailMode === 'hist') ? 'bio' : 'hist';
              });
            }
          }
          if (hasHistQuotes && this.rosterDetailMode === 'hist') {
            var qy = rdy + 124;
            var qTag = hQuote.quoteSource || curR.histSource || 'SGZ';
            ren.drawText(ctx, '正史定论与裴注（' + qTag + '）：', rdx + 18, qy, '#C8A252', 13, 'left', true);
            qy += 24;
            if (hQuote.sgzQuote) {
              var n1 = ren.drawWrappedText(ctx, '《三国志》评：' + hQuote.sgzQuote, rdx + 18, qy, rdw - 36, 20, '#E6DEC8', 12, false);
              qy += Math.max(1, n1) * 20 + 6;
            }
            if (hQuote.hygzQuote) {
              var n2 = ren.drawWrappedText(ctx, '《华阳国志》：' + hQuote.hygzQuote, rdx + 18, qy, rdw - 36, 20, '#5A8F7B', 12, false);
              qy += Math.max(1, n2) * 20 + 6;
            }
            if (hQuote.peiNote) {
              ren.drawWrappedText(ctx, '裴松之注：' + hQuote.peiNote, rdx + 18, qy, rdw - 36, 20, '#C8A252', 12, false);
            }
          } else {
            ren.drawText(ctx, '正史简传（' + srcStr + (curR.origin ? (' · ' + curR.origin) : '') + '）：', rdx + 18, rdy + 124, '#C8A252', 13, 'left', true);
            ren.drawWrappedText(ctx, curR.bioShort || curR.bio || '史册略载其名。', rdx + 18, rdy + 150, rdw - 36, 24, '#E6DEC8', 14, false);
            var note=TSG.characterNotes?.[curR.id];
            if(note&&rdh>237)ren.drawText(ctx,'人物札记 · '+note.split('。')[0].slice(0,22)+'…  [J]',rdx+18,rdy+rdh-52,'#dfc28b',12);
            if (hasHistQuotes) {
              ren.drawText(ctx, '提示：按 Enter 或点击右上角查阅《三国志》定论与裴注', rdx + 18, rdy + rdh - 26, '#A89F8D', 11, 'left', false);
            }
          }
          }
        }
        ren.drawText(ctx, '↑↓ 浏览　确认翻页　点击层级/势力筛选   ←/→ 切页签   H / Esc 收卷   已收录 ' + rosterCounts.seen + '/' + rosterCatalogTotal, W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'sideStories') {
        var allSideItems = povUnlocked.map(function (p) {
          return { kind: 'POV', cat: 'pov', id: p.id, title: '[' + p.code + '] ' + p.title, subtitle: p.year || '', beats: p.beats || [] };
        }).concat(starUnlocked.map(function (d) {
          var gl = d.groupLabel || '群星';
          var catKey = gl.indexOf('季汉') >= 0 ? 'shu' : (gl.indexOf('曹魏') >= 0 ? 'wei' : (gl.indexOf('江东') >= 0 ? 'wu' : 'qun'));
          return { kind: '群星', cat: catKey, id: d.id, title: '[' + gl + '] ' + d.title, subtitle: '', beats: d.beats || [] };
        }));
        var sideCats = [
          { id: 'all', label: '全部' },
          { id: 'pov', label: 'POV外传' },
          { id: 'shu', label: '季汉' },
          { id: 'wei', label: '曹魏' },
          { id: 'wu', label: '江东' },
          { id: 'qun', label: '群雄' },
        ];
        var curSideCat = this.sideCatFilter || 'all';
        var scW = Math.floor((bw - 52 - (sideCats.length - 1) * 6) / sideCats.length);
        for (var sci = 0; sci < sideCats.length; sci++) {
          var scObj = sideCats[sci];
          var scX = bx + 26 + sci * (scW + 6);
          var scY = by + 100;
          var scOn = curSideCat === scObj.id;
          ctx.fillStyle = scOn ? 'rgba(200, 162, 82, 0.24)' : 'rgba(14, 13, 12, 0.82)';
          ctx.fillRect(scX, scY, scW, 22);
          ctx.strokeStyle = scOn ? '#C8A252' : '#4A4338';
          ctx.strokeRect(scX + 0.5, scY + 0.5, scW - 1, 21);
          ren.drawText(ctx, scObj.label, scX + scW / 2, scY + 4, scOn ? '#FFD85A' : '#E6DEC8', 11, 'center', scOn);
          if (TSG.UIHitbox) {
            (function (cid) {
              TSG.UIHitbox.register('chronicle_side_cat_' + cid, scX, scY, scW, 22, function () {
                self.sideCatFilter = cid;
                self.sideIdx = 0;
              });
            })(scObj.id);
          }
        }
        var sideItems = curSideCat === 'all' ? allSideItems : allSideItems.filter(function (it) { return it.cat === curSideCat; });
        if (sideItems.length === 0) {
          ren.drawText(ctx, '该分类暂未解锁篇目——随章节行军拜访各城军帐/客栈即可收录（未触发前隐藏不剧透）。', W / 2, by + 260, '#B8B09A', 14, 'center');
        } else {
          if (typeof this.sideIdx !== 'number' || this.sideIdx >= sideItems.length) this.sideIdx = 0;
          var sListW = 280, sVis = 9;
          var sStart = Math.max(0, Math.min(Math.max(0, sideItems.length - sVis), this.sideIdx - 4));
          for (var si = 0; si < Math.min(sVis, sideItems.length - sStart); si++) {
            var sReal = sStart + si;
            var sIt = sideItems[sReal];
            var syRow = by + 132 + si * 33;
            var sAct = sReal === this.sideIdx;
            ctx.fillStyle = sAct ? 'rgba(200, 162, 82, 0.22)' : 'rgba(230, 222, 200, 0.04)';
            ctx.fillRect(bx + 24, syRow, sListW, 29);
            ctx.strokeStyle = sAct ? '#C8A252' : '#4A4338';
            ctx.strokeRect(bx + 24.5, syRow + 0.5, sListW - 1, 28);
            var shortT = sIt.title.length > 18 ? (sIt.title.slice(0, 17) + '…') : sIt.title;
            ren.drawText(ctx, shortT, bx + 32, syRow + 7, sAct ? '#FFD85A' : '#E6DEC8', 12, 'left', sAct);
            if (TSG.UIHitbox) {
              (function (targetI) {
                TSG.UIHitbox.register('chronicle_side_' + targetI, bx + 24, syRow, sListW, 29, function () {
                  self.sideIdx = targetI;
                });
              })(sReal);
            }
          }
          var curSide = sideItems[this.sideIdx];
          var rx = bx + 318, ry = by + 132, rw = bw - 342, rh = 322;
          ctx.fillStyle = 'rgba(14, 13, 12, 0.72)';
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = '#8C6D32';
          ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
          ren.drawText(ctx, curSide.title, rx + 16, ry + 12, '#C8A252', 14, 'left', true);
          var lineY = ry + 40;
          for (var bi = 0; bi < curSide.beats.length && lineY < ry + rh - 24; bi++) {
            var bt = curSide.beats[bi];
            var spTxt = '【' + bt.speaker + '】' + bt.text;
            var chunks = spTxt.match(/.{1,30}/gu) || [spTxt];
            for (var cj = 0; cj < chunks.length && lineY < ry + rh - 18; cj++) {
              ren.drawText(ctx, chunks[cj], rx + 16, lineY, cj === 0 ? '#E6DEC8' : '#C8C0AE', 12, 'left', false);
              lineY += 18;
            }
            lineY += 4;
          }
        }
        ren.drawText(ctx, '↑/↓ 切换篇目   PgUp/PgDn·滚轮快翻   ←/→ 切页签   已收录 ' + sideUnlockedCount + '/' + sideTotalCount + '   H / Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'achievements') {
        var achStats = (state && state.stats) || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0 };
        var achUlk = (state && state.unlockedAchievements) || {};
        var achsAllList = (TSG.ACHIEVEMENTS && TSG.ACHIEVEMENTS.length >= 30) ? TSG.ACHIEVEMENTS : (TSG.ALL_HONOURS || TSG.ACHIEVEMENTS || []);
        var achTotalUnlocked = achsAllList.filter(function (a) { return !!achUlk[a.id]; }).length;
        var activeCat = this.achCatFilter || 'all';
        var achs = activeCat === 'all'
          ? achsAllList
          : achsAllList.filter(function (a) { return (a.category || 'campaign') === activeCat; });
        var achRows = Math.ceil(achs.length / 2);
        var achVisRows = 6;
        var achMaxScroll = Math.max(0, achRows - achVisRows);
        this.achScroll = Math.max(0, Math.min(achMaxScroll, this.achScroll || 0));
        ren.drawText(
          ctx,
          '战功成就录（只读荣誉 · 零数值加成）   已达成 ' + achTotalUnlocked + '/' + achsAllList.length + '   歼敌: ' + (achStats.killsSoldiers || 0) + '兵 / ' + (achStats.killsGenerals || 0) + '将',
          W / 2, by + 104, '#E6DEC8', 12, 'center', false
        );
        // TASK-26.3 · 可点击分类筛选条（全部 + 战役/战术/探索/抉择/挑战）
        var cats = [{ id: 'all', label: '全部' }].concat(TSG.ACHIEVEMENT_CATEGORIES || []);
        var catW = Math.floor((bw - 52 - Math.max(0, cats.length - 1) * 6) / Math.max(1, cats.length));
        for (var ci = 0; ci < cats.length; ci++) {
          var cat = cats[ci];
          var catAll = cat.id === 'all' ? achsAllList : achsAllList.filter(function (a) { return (a.category || 'campaign') === cat.id; });
          var catDone = catAll.filter(function (a) { return !!achUlk[a.id]; }).length;
          var cx = bx + 26 + ci * (catW + 6);
          var cy = by + 124;
          var isCatOn = activeCat === cat.id;
          ctx.fillStyle = isCatOn ? 'rgba(200, 162, 82, 0.24)' : 'rgba(14, 13, 12, 0.82)';
          ctx.fillRect(cx, cy, catW, 24);
          ctx.fillStyle = 'rgba(200, 162, 82, 0.28)';
          ctx.fillRect(cx + 1, cy + 1, Math.round((catW - 2) * (catDone / Math.max(1, catAll.length))), 22);
          ctx.strokeStyle = isCatOn ? '#C8A252' : '#6A5B3A';
          ctx.strokeRect(cx + 0.5, cy + 0.5, catW - 1, 23);
          ren.drawText(ctx, cat.label + ' ' + catDone + '/' + catAll.length, cx + catW / 2, cy + 5, isCatOn ? '#FFD85A' : '#E6DEC8', 11, 'center', isCatOn);
          if (TSG.UIHitbox) {
            (function (cid) {
              TSG.UIHitbox.register('chronicle_ach_cat_' + cid, cx, cy, catW, 24, function () {
                self.achCatFilter = cid;
                self.achScroll = 0;
                if (TSG.Audio) TSG.Audio.playSFX('cursor');
              });
            })(cat.id);
          }
        }
        var achColW = Math.floor((bw - 68) / 2);
        var startRow = this.achScroll;
        for (var ai = startRow * 2; ai < Math.min(achs.length, (startRow + achVisRows) * 2); ai++) {
          var aItem = achs[ai];
          var aCol = ai % 2;
          var aRow = Math.floor(ai / 2) - startRow;
          var ax = bx + 26 + aCol * (achColW + 16);
          var ay = by + 158 + aRow * 50;
          var aOk = !!achUlk[aItem.id];
          ctx.fillStyle = aOk ? 'rgba(200, 162, 82, 0.14)' : 'rgba(230, 222, 200, 0.04)';
          ctx.fillRect(ax, ay, achColW, 42);
          ctx.strokeStyle = aOk ? '#C8A252' : '#4A4338';
          ctx.lineWidth = 1;
          ctx.strokeRect(ax + 0.5, ay + 0.5, achColW - 1, 41);
          ren.drawText(ctx, (aOk ? '★ ' : '○ ') + aItem.name + (aOk ? ' [已达成]' : ' [未达成]'), ax + 10, ay + 6, aOk ? '#C8A252' : '#9E9688', 12, 'left', aOk);
          ren.drawText(ctx, aItem.desc || '', ax + 24, ay + 24, aOk ? '#E6DEC8' : '#736C60', 11, 'left', false);
        }
        ren.drawText(ctx, 'LB/RB 或 ←/→ 切页签   ↑/↓/滚轮 翻页 (' + (this.achScroll + 1) + '/' + (achMaxScroll + 1) + ')   B/H/Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      }

      // 1226-Debug Item 33 · [本纪] 哀兵/骄兵循环图入口按钮（移至右上角避免与底栏裁定按钮重叠）
      if (this.tab === 'chronicle' && !this.activeNote && !this.activeHubrisDiagram) {
        var hbx = bx + bw - 190, hby = by + 22, hbw = 160, hbh = 26;
        ctx.fillStyle = 'rgba(200, 162, 82, 0.16)';
        ctx.fillRect(hbx, hby, hbw, hbh);
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 1;
        ctx.strokeRect(hbx + 0.5, hby + 0.5, hbw - 1, hbh - 1);
        ren.drawText(ctx, '哀兵/骄兵循环图', hbx + hbw / 2, hby + 6, '#C8A252', 12, 'center', true);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('chronicle_hubris_btn', hbx, hby, hbw, hbh, function () {
            self.activeHubrisDiagram = true;
          });
        }
      }
      if (this.activeHubrisDiagram && ren.drawHubrisCycleDiagram) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(0, 0, W, H);
        ren.drawHubrisCycleDiagram(ctx, 88, 76, W - 176, H - 152, state);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('chronicle_hubris_close', 0, 0, W, H, function () {
            self.activeHubrisDiagram = false;
          });
        }
      }

      // [史注] 正史 / 演义对比弹窗
      if (this.activeNote) {
        var nx = 160, ny = 148, nw = W - 320, nh = 340;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#161411';
        ctx.fillRect(nx, ny, nw, nh);
        ctx.strokeStyle = '#C8A252';
        ctx.lineWidth = 2;
        ctx.strokeRect(nx + 0.5, ny + 0.5, nw - 1, nh - 1);
        ren.drawText(ctx, '［史注］ ' + this.activeNote.title, W / 2, ny + 22, '#C8A252', 20, 'center', true);
        ren.drawText(ctx, '演义传闻：', nx + 28, ny + 74, '#B83B2A', 14, 'left', true);
        ren.drawWrappedText(ctx, this.activeNote.romance, nx + 28, ny + 98, nw - 56, 24, '#E6DEC8', 14, false);
        ren.drawText(ctx, '正史考辨：', nx + 28, ny + 178, '#5A8F7B', 14, 'left', true);
        ren.drawWrappedText(ctx, this.activeNote.history, nx + 28, ny + 202, nw - 56, 24, '#E6DEC8', 14, false);
        ren.drawText(ctx, '按 Enter / Esc 或点击关闭批注', W / 2, ny + nh - 34, '#8C6D32', 12, 'center');
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('chronicle_note_close', 0, 0, W, H, function () {
            self.activeNote = null;
          });
        }
      }

      ctx.restore();
    },

    handleKey: function (action, state) {
      var tabOrder = TSG.POVStories ? ['chronicle', 'dispatches', 'roster', 'achievements', 'sideStories'] : ['chronicle', 'dispatches', 'roster', 'achievements'];
      if (this.tab === 'story') this.tab = 'chronicle';
      if (action === 'tabPrev' || action === 'tabNext') {
        this.activeNote = null;
        this.activeHubrisDiagram = false;
        var curTabIdx = tabOrder.indexOf(this.tab);
        if (curTabIdx < 0) curTabIdx = 0;
        var tabStep = action === 'tabPrev' ? -1 : 1;
        this.tab = tabOrder[(curTabIdx + tabStep + tabOrder.length) % tabOrder.length];
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        return true;
      }
      if (this.activeHubrisDiagram) {
        if (action === 'confirm' || action === 'cancel' || action === 'chronicle') {
          this.activeHubrisDiagram = false;
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        }
        return true;
      }
      if (this.activeNote) {
        if (action === 'confirm' || action === 'cancel' || action === 'chronicle') {
          this.activeNote = null;
          if (TSG.Audio) TSG.Audio.playSFX('cancel');
        }
        return true;
      }
      if (action === 'cancel' || action === 'chronicle') {
        if (TSG.Game && TSG.Game.toggleChronicle) TSG.Game.toggleChronicle();
        return true;
      }
      var ch = (TSG.Chronicle && state) ? TSG.Chronicle.ensure(state) : null;
      if (this.tab === 'chronicle' && ch && ch.pendingIdx >= 0) {
        if (action === 'left' || action === 'right') {
          this.verdictIdx = (this.verdictIdx + 1) % 2;
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          return true;
        }
        if (action === 'confirm') {
          var res = TSG.Chronicle.applyVerdict(state, this.verdictIdx === 0 ? 'honest' : 'spin');
          if (TSG.Game && TSG.Game.toast) TSG.Game.toast(res.msg);
          if (TSG.Audio) TSG.Audio.playSFX('ui_seal');
          if (TSG.Save) TSG.Save.save('auto', state);
          return true;
        }
      } else if (action === 'left' || action === 'right') {
        var tIdx = tabOrder.indexOf(this.tab);
        if (tIdx < 0) tIdx = 0;
        var step = action === 'left' ? -1 : 1;
        this.tab = tabOrder[(tIdx + step + tabOrder.length) % tabOrder.length];
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        return true;
      }
      if (this.tab === 'dispatches') {
        var list = this.getDispatchesList(state);
        if (list.length > 0) {
          if (action === 'up') { this.dispatchIdx = (this.dispatchIdx - 1 + list.length) % list.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'down') { this.dispatchIdx = (this.dispatchIdx + 1) % list.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
        }
      } else if (this.tab === 'roster') {
        var rEntries = this.getFilteredRosterEntries(state);
        if (rEntries.length > 0) {
          if (action === 'up') { this.rosterIdx = (this.rosterIdx - 1 + rEntries.length) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'down') { this.rosterIdx = (this.rosterIdx + 1) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'pageUp') { this.rosterIdx = (this.rosterIdx - 9 + rEntries.length) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'pageDown') { this.rosterIdx = (this.rosterIdx + 9) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'confirm') {
            const selected=rEntries[this.rosterIdx];
            if(selected?.bioLong)this.turnLife(selected,1);
            else this.rosterDetailMode = (this.rosterDetailMode === 'hist') ? 'bio' : 'hist';
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          }
        }
      } else if (this.tab === 'sideStories') {
        var sCount = ((TSG.POVStories && TSG.POVStories.getUnlockedList) ? TSG.POVStories.getUnlockedList(state).length : 0)
          + ((TSG.AllstarDialogues && TSG.AllstarDialogues.getUnlockedList) ? TSG.AllstarDialogues.getUnlockedList(state).length : 0);
        if (sCount > 0) {
          if (action === 'up') {
            this.sideIdx = ((this.sideIdx || 0) - 1 + sCount) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          } else if (action === 'down') {
            this.sideIdx = ((this.sideIdx || 0) + 1) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          }
        }
      } else if (this.tab === 'achievements') {
        var achTotalRows = Math.ceil(((TSG.ALL_HONOURS || []).length) / 2);
        var achMax = Math.max(0, achTotalRows - 7);
        if (action === 'up') {
          this.achScroll = Math.max(0, (this.achScroll || 0) - 1);
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'down') {
          this.achScroll = Math.min(achMax, (this.achScroll || 0) + 1);
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        }
      }
      return true;
    },

    // 纯程序化离屏 Canvas 战史长卷 PNG 导出（严禁 drawImage，100% file:// 安全）
    exportWarScrollPNG: function (state) {
      if (typeof document === 'undefined' || !state) return { ok: false, reason: 'no_document' };
      var ch = TSG.Chronicle ? TSG.Chronicle.ensure(state) : { entries: [], honest: 0, spin: 0 };
      var ep = TSG.Chronicle ? TSG.Chronicle.getEpithet(state) : { title: '季汉中兴', desc: '' };
      var top5 = this.getTop5Epilogue(state);
      var entries = (ch.entries || []).slice(-10);

      var W = 720;
      var H = 310 + top5.length * 86 + Math.max(1, entries.length) * 68 + 110;
      var cvs = document.createElement('canvas');
      cvs.width = W;
      cvs.height = H;
      var ctx = cvs.getContext('2d');

      // 纯程序化竹简底纹
      ctx.fillStyle = '#161411';
      ctx.fillRect(0, 0, W, H);
      for (var sx = 24; sx < W - 24; sx += 36) {
        if (Math.floor(sx / 36) % 2 === 1) {
          ctx.fillStyle = 'rgba(200, 162, 82, 0.04)';
          ctx.fillRect(sx, 20, 36, H - 40);
        }
        ctx.strokeStyle = 'rgba(140, 109, 50, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx + 0.5, 20);
        ctx.lineTo(sx + 0.5, H - 20);
        ctx.stroke();
      }
      ctx.strokeStyle = '#C8A252';
      ctx.lineWidth = 3;
      ctx.strokeRect(18.5, 18.5, W - 37, H - 37);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(26.5, 26.5, W - 53, H - 53);

      var wrapSimple = function (text, x, y, maxW, lineH, font, color) {
        ctx.font = font;
        ctx.fillStyle = color;
        var s = String(text || '');
        var line = '';
        var cy = y;
        for (var i = 0; i < s.length; i++) {
          var test = line + s[i];
          if (line && ctx.measureText(test).width > maxW) {
            ctx.fillText(line, x, cy);
            cy += lineH;
            line = s[i];
          } else {
            line = test;
          }
        }
        if (line) {
          ctx.fillText(line, x, cy);
          cy += lineH;
        }
        return cy;
      };

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillStyle = '#C8A252';
      ctx.fillText('《季汉本纪》战史长卷', W / 2, 54);
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = '#E6DEC8';
      ctx.fillText('季汉军报 · 编年纪事', W / 2, 108);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#B8B09A';
      ctx.fillText('军中录事整理', W / 2, 140);

      // 分隔线
      ctx.strokeStyle = '#8C6D32';
      ctx.beginPath();
      ctx.moveTo(60, 178);
      ctx.lineTo(W - 60, 178);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#C8A252';
      ctx.fillText('一、季汉列传（随军诸将）', 56, 198);

      var y = 236;
      top5.forEach(function (g, idx) {
        ctx.fillStyle = 'rgba(200, 162, 82, 0.08)';
        ctx.fillRect(54, y, W - 108, 74);
        ctx.font = 'bold 16px sans-serif';
        ctx.fillStyle = '#C8A252';
        ctx.fillText((idx + 1) + '. ' + g.name + '（Lv' + g.lv + '）  出阵' + g.battles + ' · 斩将' + g.kills + ' · 伤害' + g.dmgDealt, 68, y + 10);
        wrapSimple(g.bio, 68, y + 34, W - 136, 18, '13px sans-serif', '#E6DEC8');
        y += 86;
      });

      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#C8A252';
      ctx.fillText('二、史官本纪实录', 56, y + 12);
      y += 48;

      if (entries.length === 0) {
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#B8B09A';
        ctx.fillText('（本局尚无攻城实录）', 68, y + 12);
        y += 48;
      } else {
        entries.forEach(function (e) {
          ctx.fillStyle = 'rgba(230, 222, 200, 0.05)';
          ctx.fillRect(54, y, W - 108, 56);
          ctx.font = 'bold 14px sans-serif';
          ctx.fillStyle = e.verdict === 'spin' ? '#B83B2A' : '#5A8F7B';
          ctx.fillText('［' + (e.verdict === 'spin' ? '润色' : '直书') + '］' + e.title, 68, y + 8);
          wrapSimple(e.verdict === 'spin' ? e.spinText : e.honestText, 68, y + 29, W - 136, 16, '12px sans-serif', '#E6DEC8');
          y += 68;
        });
      }

      // 朱砂落款印
      ctx.fillStyle = '#B83B2A';
      ctx.fillRect(W - 122, H - 96, 56, 56);
      ctx.strokeStyle = '#E6DEC8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W - 117.5, H - 91.5, 47, 47);
      ctx.textAlign = 'center';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = '#E6DEC8';
      ctx.fillText('季汉', W - 94, H - 86);
      ctx.fillText('本纪', W - 94, H - 64);

      var dataUrl = cvs.toDataURL('image/png');
      try {
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'jihan_war_scroll.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (_) {}
      return { ok: true, width: W, height: H, dataUrlLength: dataUrl.length };
    },
  };
})();
