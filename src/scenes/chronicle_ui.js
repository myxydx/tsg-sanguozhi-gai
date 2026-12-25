(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // P3-1 · 史官竹简终极体（竹片卷轴皮肤 + [史注] + [密信] + 战史长卷导出）
  // 严守 file:// 零污染铁律：导出画布严禁调用 drawImage
  // ══════════════════════════════════════════════════════════════
  TSG.ChronicleUI = {
    tab: 'chronicle', // 'chronicle' | 'dispatches' | 'roster'
    verdictIdx: 0,
    dispatchIdx: 0,
    rosterIdx: 0,
    rosterTierFilter: 'ALL',    // 'ALL' | 'L1' | 'L2' | 'L3' | 'L4'
    rosterFactionFilter: 'ALL', // 'ALL' | 'shu' | 'wei' | 'wu' | 'jin' | 'qun'
    rosterDetailMode: 'bio',    // 'bio' | 'hist'
    storyCursor: 0,
    activeNote: null, // TSG.HIST_NOTES[id]

    reset: function () {
      this.tab = 'chronicle';
      this.verdictIdx = 0;
      this.dispatchIdx = 0;
      this.rosterIdx = 0;
      this.rosterTierFilter = 'ALL';
      this.rosterFactionFilter = 'ALL';
      this.rosterDetailMode = 'bio';
      this.storyCursor = 0;
      this.achScroll = 0;
      this.activeNote = null;
    },

    setRosterFilter: function (tier, faction) {
      if (tier !== undefined && tier !== null) this.rosterTierFilter = tier;
      if (faction !== undefined && faction !== null) this.rosterFactionFilter = faction;
      this.rosterIdx = 0;
    },

    getFilteredRosterEntries: function () {
      if (TSG.RosterCatalog && typeof TSG.RosterCatalog.filter === 'function') {
        return TSG.RosterCatalog.filter({
          roleTier: this.rosterTierFilter || 'ALL',
          faction: this.rosterFactionFilter || 'ALL',
        });
      }
      return (TSG.Roster && TSG.Roster.getAllEntries) ? TSG.Roster.getAllEntries() : [];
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
            if (self.tab === 'roster' || self.tab === 'dispatches' || self.tab === 'achievements') {
              self.handleKey(dy > 0 ? 'down' : 'up', state);
            }
          });
        }
      }

      this.drawBambooSkin(ctx, bx, by, bw, bh);
      ren.drawText(ctx, '季 汉 本 纪 · 史 官 竹 简', W / 2, by + 16, '#C8A252', 23, 'center', true);
      var dispatches = this.getDispatchesList(state);
      var rosterEntries = this.getFilteredRosterEntries();
      var rosterCatalogTotal = (TSG.RosterCatalog && TSG.RosterCatalog.getStats)
        ? TSG.RosterCatalog.getStats().total
        : rosterEntries.length;
      var rosterCounts = (TSG.Roster && TSG.Roster.getCounts) ? TSG.Roster.getCounts(state) : { seen: 0, total: rosterEntries.length };
      var seenMap = (state && state.rosterSeen) || {};
      ren.drawText(ctx, '谥评：【' + ep.title + '】  |  直书 ' + ch.honest + ' · 润色 ' + ch.spin + '  |  密信 ' + dispatches.length + '  |  将录 ' + rosterCounts.seen + '/' + rosterCounts.total + ' · 史册 ' + rosterCatalogTotal, W / 2, by + 48, '#E6DEC8', 13, 'center', false);

      // 顶部页签：[本纪] / [密信] / [将录] / [史传]
      var storySt = (state.storyState && TSG.StoryState && TSG.StoryState.normalize)
        ? TSG.StoryState.normalize(state.storyState)
        : (state.storyState || { completedEvents: [], epitaph_gallery: [] });
      var activeActId = (TSG.StoryFlow && TSG.StoryFlow.getActiveActId) ? TSG.StoryFlow.getActiveActId(storySt) : 'ACT_1';
      var completedCnt = Array.isArray(storySt.completedEvents) ? storySt.completedEvents.length : 0;
      var epiCount = Array.isArray(storySt.epitaph_gallery) ? storySt.epitaph_gallery.length : 0;
      var achsAll = TSG.ACHIEVEMENTS || [];
      var achUlkMap = (state && state.unlockedAchievements) || {};
      var achUnlockedCnt = achsAll.filter(function (a) { return a && achUlkMap[a.id]; }).length;
      var tabs = [
        { id: 'chronicle', label: '［本纪］实录' },
        { id: 'dispatches', label: '［密信］(' + dispatches.length + ')' },
        { id: 'roster', label: '［将录］' + rosterCounts.seen + '/' + rosterCounts.total },
        { id: 'story', label: '［史传］' + activeActId + '(' + completedCnt + ')' },
        { id: 'achievements', label: '［战功］' + achUnlockedCnt + '/' + achsAll.length },
      ];
      var tw = 142, tGap = 8;
      var tStartX = Math.floor(W / 2 - (tw * tabs.length + tGap * (tabs.length - 1)) / 2);
      for (var ti = 0; ti < tabs.length; ti++) {
        var tx = tStartX + ti * (tw + tGap), ty = by + 72, th = 26;
        var tAct = this.tab === tabs[ti].id;
        ctx.fillStyle = tAct ? 'rgba(200, 162, 82, 0.25)' : 'rgba(14, 13, 12, 0.72)';
        ctx.fillRect(tx, ty, tw, th);
        ctx.strokeStyle = tAct ? '#C8A252' : '#8C6D32';
        ctx.lineWidth = tAct ? 1.5 : 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
        ren.drawText(ctx, tabs[ti].label, tx + tw / 2, ty + 6, tAct ? '#C8A252' : '#B8B09A', 12, 'center', tAct);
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
        var eraNow = (typeof TSG.getChapterEraSummary === 'function') ? TSG.getChapterEraSummary(state.chapterIdx || 0) : null;
        var eraOffsetY = 0;
        if (eraNow) {
          ctx.fillStyle = 'rgba(200, 162, 82, 0.10)';
          ctx.fillRect(bx + 26, by + 106, bw - 52, 34);
          ctx.strokeStyle = 'rgba(140, 109, 50, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 26.5, by + 106.5, bw - 53, 33);
          ren.drawText(ctx, '【当前史期】' + eraNow.eraSpan + ' · ' + eraNow.keyEvent + '  —  ' + eraNow.factionSituation, bx + 38, by + 116, '#C8A252', 12, 'left', false);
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
            if (e.verdict === 'spin' && e.barbText && cardH >= 70) {
              ren.drawText(ctx, e.barbText, bx + 38, ey + 51, '#C8A252', 12, 'left', false);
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
            { label: '直书不讳（声望 +10 · 骄心 -20）', sub: '不隐得失 · 青史留名' },
            { label: '润色粉饰（+260G / 下战士气 +10）', sub: '鼓舞人心 · 史留微言' },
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
          for (var di = 0; di < dispatches.length; di++) {
            var dp = dispatches[di];
            var dy = by + 118 + di * 36;
            if (dy + 30 > by + bh - 96) break;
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
        // [将录] 220+ 正史名册分级筛选（L1 核心名将 / L2 敌将 / L3 文吏 / L4 群像 + 势力）
        var tierPills = [
          { id: 'ALL', label: '全部', w: 54 },
          { id: 'L1', label: 'L1核心', w: 68 },
          { id: 'L2', label: 'L2敌将', w: 68 },
          { id: 'L3', label: 'L3文吏', w: 68 },
          { id: 'L4', label: 'L4群像', w: 68 },
        ];
        var fpx = bx + 24, fpy = by + 106, fph = 22;
        for (var tpi = 0; tpi < tierPills.length; tpi++) {
          var tp = tierPills[tpi];
          var tpAct = (this.rosterTierFilter || 'ALL') === tp.id;
          ctx.fillStyle = tpAct ? 'rgba(200, 162, 82, 0.28)' : 'rgba(14, 13, 12, 0.78)';
          ctx.fillRect(fpx, fpy, tp.w, fph);
          ctx.strokeStyle = tpAct ? '#C8A252' : '#6A5B3A';
          ctx.lineWidth = tpAct ? 1.5 : 1;
          ctx.strokeRect(fpx + 0.5, fpy + 0.5, tp.w - 1, fph - 1);
          ren.drawText(ctx, tp.label, fpx + tp.w / 2, fpy + 4, tpAct ? '#C8A252' : '#B8B09A', 11, 'center', tpAct);
          if (TSG.UIHitbox) {
            (function (tid) {
              TSG.UIHitbox.register('chronicle_tier_' + tid, fpx, fpy, tp.w, fph, function () {
                self.setRosterFilter(tid, undefined);
              });
            })(tp.id);
          }
          fpx += tp.w + 6;
        }
        var facPills = [
          { id: 'ALL', label: '全' },
          { id: 'shu', label: '蜀' },
          { id: 'wei', label: '魏' },
          { id: 'wu', label: '吴' },
          { id: 'jin', label: '晋' },
          { id: 'qun', label: '群' },
        ];
        var facStartX = bx + bw - 24 - (facPills.length * 42 + (facPills.length - 1) * 6);
        for (var fpi = 0; fpi < facPills.length; fpi++) {
          var fp = facPills[fpi];
          var fbx = facStartX + fpi * 48;
          var fpAct = (this.rosterFactionFilter || 'ALL') === fp.id;
          ctx.fillStyle = fpAct ? 'rgba(90, 143, 123, 0.30)' : 'rgba(14, 13, 12, 0.78)';
          ctx.fillRect(fbx, fpy, 42, fph);
          ctx.strokeStyle = fpAct ? '#5A8F7B' : '#6A5B3A';
          ctx.lineWidth = fpAct ? 1.5 : 1;
          ctx.strokeRect(fbx + 0.5, fpy + 0.5, 41, fph - 1);
          ren.drawText(ctx, fp.label, fbx + 21, fpy + 4, fpAct ? '#E6DEC8' : '#B8B09A', 11, 'center', fpAct);
          if (TSG.UIHitbox) {
            (function (fid) {
              TSG.UIHitbox.register('chronicle_fac_' + fid, fbx, fpy, 42, fph, function () {
                self.setRosterFilter(undefined, fid);
              });
            })(fp.id);
          }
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
          ren.drawText(ctx, '当前筛选条件下无匹配名册人物。', W / 2, by + 260, '#B8B09A', 15, 'center');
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
            var rSeen = isL1Row ? !!seenMap[re.id] : true;
            var ryRow = by + 136 + ri * 33;
            var rSel = absIdx === this.rosterIdx;
            var facMeta = (TSG.FACTION_META && TSG.FACTION_META[re.faction]) || { name: '群', color: '#8f9db5' };
            ctx.fillStyle = rSel ? 'rgba(200, 162, 82, 0.22)' : 'rgba(230, 222, 200, 0.04)';
            ctx.fillRect(bx + 24, ryRow, rListW, 29);
            ctx.strokeStyle = rSel ? '#C8A252' : 'rgba(140, 109, 50, 0.35)';
            ctx.strokeRect(bx + 24.5, ryRow + 0.5, rListW - 1, 28);
            var rowTag = isL1Row ? (re.isExt ? '·L1外延' : '') : ('·' + re.roleTier);
            var rowLabel = rSeen
              ? ((rSel ? '▶ ' : '') + '[' + facMeta.name + '] ' + re.name + rowTag)
              : ((rSel ? '▶ ' : '') + '？？？ · 未逢');
            ren.drawText(ctx, rowLabel, bx + 32, ryRow + 7, rSeen ? (rSel ? '#C8A252' : '#E6DEC8') : '#7D7666', 12, 'left', rSel);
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
          var rSeenCur = isCurL1 ? !!seenMap[curR.id] : true;
          var rdx = bx + 286, rdy = by + 136, rdw = bw - 310, rdh = bh - 208;
          ctx.fillStyle = 'rgba(14, 13, 12, 0.85)';
          ctx.fillRect(rdx, rdy, rdw, rdh);
          ctx.strokeStyle = '#8C6D32';
          ctx.strokeRect(rdx + 0.5, rdy + 0.5, rdw - 1, rdh - 1);
          if (rSeenCur) {
            var curFac = (TSG.FACTION_META && TSG.FACTION_META[curR.faction]) || { name: '群雄', color: '#8f9db5' };
            var hasHdReady = !!(TSG.Assets && TSG.Assets.MANIFEST && TSG.Assets.MANIFEST.portraits && TSG.Assets.MANIFEST.portraits[curR.id]);
            var pTypeTag = hasHdReady ? '高清立绘' : (isCurL1 ? '像素头像' : ('原型·' + (archLabelMap[curR.archetype] || '群像')));
            if (ren.drawPortrait) ren.drawPortrait(ctx, rdx + 18, rdy + 18, 80, curR, { breathAmp: 0 });
            ren.drawText(ctx, curR.name, rdx + 114, rdy + 18, '#C8A252', 20, 'left', true);
            ren.drawText(ctx, '［' + (tierLabelMap[curR.roleTier] || 'L1核心') + '］· ' + curFac.name + ' · ' + pTypeTag, rdx + rdw - 18, rdy + 22, isCurL1 ? '#5A8F7B' : '#A89F8D', 11, 'right', false);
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
              if (hasHistQuotes) {
                ren.drawText(ctx, '提示：按 Enter 或点击右上角查阅《三国志》定论与裴注', rdx + 18, rdy + rdh - 26, '#A89F8D', 11, 'left', false);
              }
            }
          } else {
            // Task 13.1 · 未收集武将简洁 FC 剪影占位框
            var silX = Math.round(rdx + rdw / 2 - 40);
            var silY = rdy + 44;
            ctx.fillStyle = '#0E0D0C';
            ctx.fillRect(silX, silY, 80, 80);
            ctx.strokeStyle = '#8C6D32';
            ctx.lineWidth = 2;
            ctx.strokeRect(silX + 1, silY + 1, 78, 78);
            ctx.fillStyle = '#2A2622';
            ctx.fillRect(silX + 26, silY + 18, 28, 26);
            ctx.fillRect(silX + 14, silY + 46, 52, 30);
            ren.drawText(ctx, '?', silX + 40, silY + 26, '#7D7666', 24, 'center', true);
            ren.drawText(ctx, '［未 逢］', rdx + rdw / 2, silY + 96, '#7D7666', 20, 'center', true);
            ren.drawText(ctx, '尚未在征途或支线中得见此将。', rdx + rdw / 2, silY + 134, '#A89F8D', 14, 'center', false);
            ren.drawText(ctx, '交锋、招募、委任或完成对应短支线后自动录入。', rdx + rdw / 2, silY + 162, '#7D7666', 12, 'center', false);
          }
        }
        ren.drawText(ctx, '↑/↓ / 滚轮 浏览   点击层级/势力筛选   ←/→ 切页签   H / Esc 收卷   当前 ' + rosterEntries.length + '/' + rosterCatalogTotal, W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'story') {
        var gateEval = (TSG.StoryFlow && TSG.StoryFlow.evaluateAct4IfGate)
          ? TSG.StoryFlow.evaluateAct4IfGate(storySt)
          : { unlocked: false, IF_C1_COURT: false, IF_C2_LOGISTICS: false, IF_C3_VETERANS: false };
        var nextHit = (TSG.StoryFlow && TSG.StoryFlow.findLiveEventForContext)
          ? TSG.StoryFlow.findLiveEventForContext(state, { trigger: 'manual' })
          : null;
        var sx = bx + 28, sy = by + 114, sw = bw - 56;
        ctx.fillStyle = 'rgba(200, 162, 82, 0.08)';
        ctx.fillRect(sx, sy, sw, 68);
        ctx.strokeStyle = 'rgba(140, 109, 50, 0.45)';
        ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, 67);
        ren.drawText(ctx, '当前幕：' + activeActId + '  ·  已完成事件 ' + completedCnt + ' / 30  ·  铭文 ' + epiCount, sx + 16, sy + 10, '#C8A252', 14, 'left', true);
        ren.drawText(
          ctx,
          'IF 门控：朝局[' + (gateEval.IF_C1_COURT ? '达成' : '未满') + ']  粮秣[' + (gateEval.IF_C2_LOGISTICS ? '达成' : '未满') + ']  老臣[' + (gateEval.IF_C3_VETERANS ? '达成' : '未满') + ']  → ' + (gateEval.unlocked ? '可入克复长安IF线' : '正史线'),
          sx + 16, sy + 38, gateEval.unlocked ? '#5A8F7B' : '#B8B09A', 12, 'left', false
        );

        var nextBtnY = sy + 82;
        var epiList = Array.isArray(storySt.epitaph_gallery) ? storySt.epitaph_gallery : [];
        var maxStoryItems = 1 + Math.min(6, epiList.length);
        if (this.storyCursor >= maxStoryItems) this.storyCursor = 0;
        if (this.storyCursor < 0) this.storyCursor = 0;
        var btnFocused = this.storyCursor === 0;
        ctx.fillStyle = nextHit
          ? (btnFocused ? 'rgba(184, 59, 42, 0.88)' : 'rgba(184, 59, 42, 0.62)')
          : (btnFocused ? 'rgba(84, 78, 68, 0.72)' : 'rgba(60, 56, 50, 0.5)');
        ctx.fillRect(sx, nextBtnY, sw, 38);
        ctx.strokeStyle = btnFocused ? '#C8A252' : (nextHit ? '#8C6D32' : '#5C5852');
        ctx.lineWidth = btnFocused ? 2 : 1;
        ctx.strokeRect(sx + 0.5, nextBtnY + 0.5, sw - 1, 37);
        ren.drawText(
          ctx,
          (btnFocused ? '▶ ' : '') + (nextHit ? ('[推演当前幕间事件]  ' + nextHit.actId + ' · ' + (nextHit.event.title || nextHit.event.id)) : '四幕史传已全部推演完毕'),
          W / 2, nextBtnY + 11, nextHit ? '#E6DEC8' : '#A89F8D', 13, 'center', !!nextHit || btnFocused
        );
        if (TSG.UIHitbox && nextHit) {
          TSG.UIHitbox.register('chronicle_story_trigger', sx, nextBtnY, sw, 38, function () {
            self.storyCursor = 0;
            if (TSG.Game && TSG.Game.checkAndTriggerStoryFlow) {
              TSG.Game.chronicleOpen = false;
              TSG.Game.checkAndTriggerStoryFlow({ trigger: 'manual' });
            }
          });
        }

        var gy = nextBtnY + 54;
        ren.drawText(ctx, '已解锁挽歌铭文（点击或 A/Enter 重阅黑底白字挽歌卡）：', sx, gy, '#C8A252', 13, 'left', true);
        gy += 24;
        if (epiList.length === 0) {
          ren.drawText(ctx, '尚未解锁挽歌铭文——推进四幕剧情即可收入铭册。', W / 2, gy + 48, '#7D7666', 14, 'center');
        } else {
          for (var ei = 0; ei < Math.min(6, epiList.length); ei++) {
            var ec = epiList[ei];
            var col = ei % 2;
            var row = Math.floor(ei / 2);
            var cwCard = Math.floor((sw - 14) / 2);
            var cxCard = sx + col * (cwCard + 14);
            var cyCard = gy + row * 48;
            var epiFocused = this.storyCursor === (ei + 1);
            ctx.fillStyle = epiFocused ? 'rgba(200, 162, 82, 0.22)' : 'rgba(230, 222, 200, 0.06)';
            ctx.fillRect(cxCard, cyCard, cwCard, 40);
            ctx.strokeStyle = epiFocused ? '#C8A252' : '#8C6D32';
            ctx.lineWidth = epiFocused ? 2 : 1;
            ctx.strokeRect(cxCard + 0.5, cyCard + 0.5, cwCard - 1, 39);
            ren.drawText(ctx, (epiFocused ? '▶ ' : '') + (ec.name || ec.id) + (ec.era ? (' · ' + ec.era) : ''), cxCard + 12, cyCard + 6, epiFocused ? '#C8A252' : '#E6DEC8', 12, 'left', true);
            ren.drawText(ctx, (ec.epitaph || '').slice(0, 20), cxCard + 12, cyCard + 23, '#C8A252', 11, 'left', false);
            if (TSG.UIHitbox) {
              (function (cardRef, focusIdx) {
                TSG.UIHitbox.register('chronicle_epi_' + cardRef.id, cxCard, cyCard, cwCard, 40, function () {
                  self.storyCursor = focusIdx;
                  if (TSG.Game && TSG.Game.showStoryEpitaphCards) {
                    TSG.Game.chronicleOpen = false;
                    TSG.Game.showStoryEpitaphCards([cardRef]);
                  }
                });
              })(ec, ei + 1);
            }
          }
        }
        ren.drawText(ctx, 'LB/RB 或 ←/→ 切页签   ↑/↓ 选择   A/Enter 确认   B/H/Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'achievements') {
        var achStats = (state && state.stats) || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0 };
        var achUlk = (state && state.unlockedAchievements) || {};
        var achs = TSG.ACHIEVEMENTS || [];
        var achRows = Math.ceil(achs.length / 2);
        var achVisRows = 7;
        var achMaxScroll = Math.max(0, achRows - achVisRows);
        this.achScroll = Math.max(0, Math.min(achMaxScroll, this.achScroll || 0));
        ren.drawText(
          ctx,
          '战功成就录（只读荣誉 · 无属性加成）   歼敌: ' + (achStats.killsSoldiers || 0) + '兵 / ' + (achStats.killsGenerals || 0) + '将   胜场: ' + (achStats.battlesWon || 0) + '   迷宫: ' + Object.keys((state && state.clearedDungeons) || {}).length + '/7',
          W / 2, by + 114, '#E6DEC8', 12, 'center', false
        );
        var achColW = Math.floor((bw - 68) / 2);
        var startRow = this.achScroll;
        for (var ai = startRow * 2; ai < Math.min(achs.length, (startRow + achVisRows) * 2); ai++) {
          var aItem = achs[ai];
          var aCol = ai % 2;
          var aRow = Math.floor(ai / 2) - startRow;
          var ax = bx + 26 + aCol * (achColW + 16);
          var ay = by + 142 + aRow * 50;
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
      var tabOrder = ['chronicle', 'dispatches', 'roster', 'story', 'achievements'];
      if (action === 'tabPrev' || action === 'tabNext') {
        this.activeNote = null;
        var curTabIdx = tabOrder.indexOf(this.tab);
        if (curTabIdx < 0) curTabIdx = 0;
        var tabStep = action === 'tabPrev' ? -1 : 1;
        this.tab = tabOrder[(curTabIdx + tabStep + tabOrder.length) % tabOrder.length];
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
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
        var rEntries = this.getFilteredRosterEntries();
        if (rEntries.length > 0) {
          if (action === 'up') { this.rosterIdx = (this.rosterIdx - 1 + rEntries.length) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'down') { this.rosterIdx = (this.rosterIdx + 1) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'pageUp') { this.rosterIdx = (this.rosterIdx - 9 + rEntries.length) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'pageDown') { this.rosterIdx = (this.rosterIdx + 9) % rEntries.length; if (TSG.Audio) TSG.Audio.playSFX('ui_scroll'); }
          else if (action === 'confirm') {
            this.rosterDetailMode = (this.rosterDetailMode === 'hist') ? 'bio' : 'hist';
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          }
        }
      } else if (this.tab === 'story') {
        var stNorm = (state && state.storyState && TSG.StoryState && TSG.StoryState.normalize)
          ? TSG.StoryState.normalize(state.storyState)
          : ((state && state.storyState) || { epitaph_gallery: [] });
        var stEpi = Array.isArray(stNorm.epitaph_gallery) ? stNorm.epitaph_gallery : [];
        var maxItems = 1 + Math.min(6, stEpi.length);
        if (this.storyCursor >= maxItems) this.storyCursor = 0;
        if (action === 'up') {
          this.storyCursor = (this.storyCursor - 1 + maxItems) % maxItems;
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'down') {
          this.storyCursor = (this.storyCursor + 1) % maxItems;
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'confirm') {
          if (this.storyCursor === 0) {
            var liveHit = (TSG.StoryFlow && TSG.StoryFlow.findLiveEventForContext)
              ? TSG.StoryFlow.findLiveEventForContext(state, { trigger: 'manual' })
              : null;
            if (liveHit && TSG.Game && TSG.Game.checkAndTriggerStoryFlow) {
              TSG.Game.chronicleOpen = false;
              TSG.Game.checkAndTriggerStoryFlow({ trigger: 'manual' });
            } else if (TSG.Audio) {
              TSG.Audio.playSFX('cancel');
            }
          } else {
            var pickedCard = stEpi[this.storyCursor - 1];
            if (pickedCard && TSG.Game && TSG.Game.showStoryEpitaphCards) {
              TSG.Game.chronicleOpen = false;
              TSG.Game.showStoryEpitaphCards([pickedCard]);
            }
          }
        }
      } else if (this.tab === 'achievements') {
        var achTotalRows = Math.ceil(((TSG.ACHIEVEMENTS || []).length) / 2);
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
      ctx.fillText('谥评：【' + ep.title + '】   直书 ' + ch.honest + ' · 润色 ' + ch.spin, W / 2, 108);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#B8B09A';
      ctx.fillText(ep.desc || '', W / 2, 140);

      // 分隔线
      ctx.strokeStyle = '#8C6D32';
      ctx.beginPath();
      ctx.moveTo(60, 178);
      ctx.lineTo(W - 60, 178);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#C8A252';
      ctx.fillText('一、季汉列传（主力五虎）', 56, 198);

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
