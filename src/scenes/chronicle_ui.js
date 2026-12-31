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
      this.recordIdx = this.manualIdx = this.filmIdx = 0;
      this.replay=null;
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
      const pages = [], note = wrap(entry.historianNote, 32);
      const size = Math.max(2, note.length ? Math.floor((336 - 144 - 44 - note.length * 18) / 18) : 9);
      function paginate(title, text, hist) {
        const lines = wrap(text || '', 33);
        while (lines.length) pages.push({ title, hist, lines: lines.splice(0, size), note: note.length ? note : null });
      }
      paginate(entry.isFieldNote ? '阵营风物志' : ['chengyuanzhi', 'dengmao'].includes(entry.id) ? '人物小传 · 故事演绎' : '生平小传', entry.bioLong, false);
      const q = TSG.ROSTER_HIST_QUOTES?.[entry.id];
      if (q?.histQuote) paginate('史料摘编 · ' + q.source, q.histQuote, true);
      else if (entry.histQuote) paginate('史料摘编 · ' + (entry.source || '三国志'), entry.histQuote, true);
      if (!pages.length) pages.push({ title: '生平小传', hist: false, lines: ['史册略载其名。'], note: null });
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
      p.lines.forEach((line,i)=>ren.drawText(ctx,line,x+18,y+146+i*18,'#f1e8d8',13));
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

    // 只读原剧本。回放不走事件触发器、战斗交接或当前年代的角色生死过滤。
    films(state){
      const ss=state.storyState||{}, done=new Set(ss.completedEvents||[]), rows=[];
      if (TSG.Save?.endingVolumes?.()===3) {
        const volumes=TSG.StoryFlow.applyCrossRunEndingRecord(null,{end_hist_done:true,end_if_done:true});
        const meta=TSG.StoryFlow.getNextEligibleEvents(volumes,TSG.ACT4_EVENTS).find(e=>e.basis==='meta');
        if(meta)done.add(meta.id);
      }
      const seen=new Set();
      for(const {data} of TSG.StoryFlow.getAllActs()){
        for(const event of data.events){
          if(!done.has(event.id))continue;
          if(event.id==='A1_E02_REC_GUAN_ZHANG' && ss.flags?.played_cutscene_EV_02)continue;
          const lines=TSG.Game.storyIllustratedLines(event,event.dialogue);
          if(lines.length)rows.push({title:event.title,lines});
          for(const line of lines)if(line.storyBg)seen.add(line.storyBg);
        }
      }
      for(const scene of TSG.CutscenePlayer.getScenes()){
        if(!ss.flags?.['played_cutscene_'+scene.id])continue;
        const lines=TSG.Game.storyIllustratedLines(scene,scene.beats);
        if(lines.length)rows.push({title:scene.title||'往事',lines});
        for(const line of lines)if(line.storyBg)seen.add(line.storyBg);
      }
      for(const n of TSG.SUB_BOSSES||[]){
        if(!n.oneTimeFlag||!ss.flags?.[n.oneTimeFlag])continue;
        for(const beat of [n.prelude,n.midBattleCue,n.postBattleBeats]){
          const key=TSG.EventStage?.campaignArt?.(n,beat);
          const art=key&&TSG.CutsceneIllust.getForEvent(key);
          if(!art||!beat.lines?.length)continue;
          const lines=beat.lines.map(([speaker,text])=>({speaker,text,storyBg:art.id}));
          rows.push({title:n.name+' · '+art.title,lines});
          seen.add(art.id);
        }
      }
      for(const entry of state.chronicle?.entries||[]){
        const art=TSG.CutsceneIllust.getForEvent(entry.townId);
        if(!art||seen.has(art.id))continue;
        seen.add(art.id);
        rows.push({title:art.title,lines:[{speaker:'史官',text:entry.honestText||entry.text||entry.title||art.title,storyBg:art.id}]});
      }
      return rows;
    },
    startFilm(row){
      if(row)this.replay={lines:row.lines,index:0,count:0,time:0,shot:0,title:row.title};
    },
    updateFilm(dt){
      const r=this.replay;
      if(!r)return;
      r.time+=dt;r.shot+=dt;
      r.count=TSG.readLetters(r.count,dt,r.lines[r.index].text);
    },
    stepFilm(action){
      const r=this.replay;
      if(!r)return;
      if(action==='cancel'||action==='chronicle'){this.replay=null;return;}
      const line=r.lines[r.index];
      if(action==='confirm'&&r.count<line.text.length){r.count=line.text.length;return;}
      if(!['confirm','left','right'].includes(action))return;
      r.index=Math.max(0,r.index+(action==='left'?-1:1));
      if(r.index>=r.lines.length){this.replay=null;return;}
      if(line.storyBg!==r.lines[r.index].storyBg)r.shot=0;
      r.time=r.count=0;
    },
    drawFilm(ctx,W,H,ren){
      const r=this.replay,line=r.lines[r.index];
      ctx.save();
      ctx.fillStyle='#241c17';ctx.fillRect(0,0,W,H);
      if(line.storyBg)TSG.Staging.draw(ctx,ren,W,H,line.storyBg,r.shot);
      const gen=TSG.Assets?.resolveSpeaker?.(line.portraitId||line.speaker);
      ren.dialogueFrame(ctx,20,H-164,W-40,144,line.speaker,gen?108:0);
      if(gen)TSG.Staging.portrait(ctx,ren,gen,38,H-142,98,line.text,r.time);
      const x=gen?158:46;
      ren.drawWrappedText(ctx,line.text.slice(0,r.count),x,H-128,W-x-44,25,'#fff2d6',17);
      ctx.fillStyle='#16100de6';ctx.fillRect(20,H-210,W-40,42);
      ren.drawText(ctx,r.title+'   '+(r.index+1)+' / '+r.lines.length,40,H-199,'#efce8b',16,'left',true);
      TSG.UIHitbox?.register('film_read',0,0,W,H,()=>this.stepFilm('confirm'));
      ['上句','下句','收卷'].forEach((label,i)=>{
        const x=W-300+92*i;
        ren.drawText(ctx,label,x+44,H-199,'#ffe8b9',16,'center',true);
        TSG.UIHitbox?.register('film_'+i,x,H-212,88,46,()=>this.stepFilm(['left','right','cancel'][i]));
      });
      ctx.restore();
    },

    render: function (ctx, W, H, ren, state) {
      if(this.replay)return this.drawFilm(ctx,W,H,ren);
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
            if (self.tab === 'manual' || self.tab === 'roster' || self.tab === 'chronicle' || self.tab === 'achievements' || self.tab === 'sideStories') {
              self.handleKey(dy > 0 ? 'down' : 'up', state);
            }
          });
        }
      }

      this.drawBambooSkin(ctx, bx, by, bw, bh);
      ren.drawText(ctx, '季 漢 史 錄', W / 2, by + 16, '#C8A252', 23, 'center', true);
      var dispatches = this.getDispatchesList(state);
      var rosterEntries = this.getFilteredRosterEntries(state);
      var rosterCatalogTotal = (TSG.RosterCatalog && TSG.RosterCatalog.getStats)
        ? TSG.RosterCatalog.getStats().total
        : rosterEntries.length;
      var rosterCounts = (TSG.Roster && TSG.Roster.getCounts) ? TSG.Roster.getCounts(state) : { seen: rosterEntries.length, total: rosterCatalogTotal };
      ren.drawText(ctx,'汉  ·  '+(TSG.OfficerAge?.getYear(state)||184)+' 年     第 '+((state.chapterIdx||0)+1)+' 卷',W/2,by+47,'#ddc797',13,'center');
      if (this.tab === 'story' || this.tab === 'dispatches') this.tab = 'chronicle';
      var achsAll = TSG.ALL_HONOURS || [];
      var achUlkMap = (state && state.unlockedAchievements) || {};
      var achUnlockedCnt = achsAll.filter(function (a) { return a && achUlkMap[a.id]; }).length;
      var povUnlocked = (TSG.POVStories && TSG.POVStories.getUnlockedList) ? TSG.POVStories.getUnlockedList(state) : [];
      var starUnlocked = (TSG.AllstarDialogues && TSG.AllstarDialogues.getUnlockedList) ? TSG.AllstarDialogues.getUnlockedList(state) : [];
      var sideUnlockedCount = povUnlocked.length + starUnlocked.length;
      var sideTotalCount = ((TSG.POV_STORIES && TSG.POV_STORIES.length) || 0) + ((TSG.ALLSTAR_DIALOGUES && TSG.ALLSTAR_DIALOGUES.length) || 0);
      var tabs = [
        { id: 'chronicle', label: '本纪 · 密信' },
        { id: 'roster', label: '［将录］' + rosterCounts.seen + '/' + rosterCounts.total },
        { id: 'achievements', label: '［战功］' + achUnlockedCnt + '/' + achsAll.length },
        { id: 'manual', label: '兵法要略' },
        { id: 'sideStories', label: '［外传］' + sideUnlockedCount + '/' + sideTotalCount },
        ...(TSG.CutscenePlayer&&TSG.CutsceneIllust?[{ id: 'films', label: '往事回放' }]:[]),
      ];
      var tw = 122, tGap = 8;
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

      if(this.tab==='films'){
        const rows=this.films(state);
        const idx=this.filmIdx=Math.min(this.filmIdx||0,Math.max(0,rows.length-1));
        if(!rows.length)ren.drawText(ctx,'完成剧情后，可在此重温往事。',W/2,308,'#e6cf99',19,'center');
        const first=Math.max(0,Math.min(idx-3,rows.length-7));
        for(let i=first;i<Math.min(first+7,rows.length);i++){
          const y=by+122+(i-first)*49;
          ctx.fillStyle=i===idx?'#82321e':'#211c16';ctx.fillRect(bx+28,y,bw-56,44);
          ren.drawFittedText(ctx,rows[i].title,bx+46,y+12,bw-256,'#f3d9a1',17,true);
          ren.drawText(ctx,rows[i].lines.length+' 句   ·   重温  »',bx+bw-52,y+13,'#e9d7b4',15,'right');
          TSG.UIHitbox?.register('film_row_'+i,bx+28,y,bw-56,44,()=>{this.filmIdx=i;this.startFilm(rows[i]);});
        }
        ren.drawText(ctx,'↑ ↓ 选篇    确认重温    ← → 切卷',W/2,by+bh-48,'#ead8ab',15,'center');
        for(const [x,label,action] of [[bx+44,'上一则','up'],[bx+bw-150,'下一则','down']]){
          ren.drawText(ctx,label,x+54,by+bh-48,'#f3d9a1',16,'center',true);
          TSG.UIHitbox?.register('film_'+action,x,by+bh-64,108,48,()=>this.handleKey(action,state));
        }
      }else if(this.tab==='chronicle' || this.tab==='manual'){
        const manual=this.tab==='manual';
        const rows=manual ? [
          ['行军','兵种相克','步兵克弓兵，弓兵克骑兵，骑兵克步兵。先看敌阵的兵种标记，再选择目标。'],
          ['军令','整队与布阵','首位领军。满五人可在战斗中变阵，消耗策力。新阵型随队伍等级开放。'],
          ['阵书','阵型解锁',TSG.FORMATION_ORDER.map(id=>TSG.FORMATIONS[id]).filter(Boolean).map(f=>f.name+' · '+(f.lakeBook?'湖中兵书':f.unlockLv+'级')+(f.requireStrategist?'（指定军师）':'')).join('　')],
          ['谋略','天时地利','雨天宜水攻，山地宜落石。先破甲再集火，兵力不足时先稳住阵脚。'],
          ['军需','山洞探查','每洞五箱。二层截断粮道，三层削弱守将。击败洞内守军，与此洞相连的据点守军初始兵力减少四分之一。'],
          ['士气','连战与休整','连胜会积累骄气。败后重整旗鼓可以利用哀兵之势反攻。']
        ] : (ch.entries||[]).slice().reverse().map(e=>[e.year||'军记',e.title||e.townName||'行军记',e.honestText||e.text||e.desc||'',e.townId])
          .concat(dispatches.map(d=>['密信',d.title,d.text]));
        const key=manual?'manualIdx':'recordIdx';
        const idx=this[key]=Math.min(this[key]||0,Math.max(0,rows.length-1));
        const first=Math.max(0,Math.min(idx-4,rows.length-9)), x=bx+28,y=by+118;
        const left=252,px=x+left,pw=bw-left-56;
        ctx.fillStyle='#ece0bd';ctx.fillRect(px,y,pw,358);
        ctx.strokeStyle='#93653b';ctx.strokeRect(px+6.5,y+6.5,pw-13,345);
        for(let i=0;i<9&&first+i<rows.length;i++){
          const j=i+first,ry=y+i*40,r=rows[j];
          ctx.fillStyle=j===idx?'#862f20':'#201b15';ctx.fillRect(x,ry,left-10,37);
          ren.drawText(ctx,r[0],x+9,ry+11,'#dbb574',13,'left',true,62);
          ren.drawFittedText(ctx,r[1],x+76,ry+10,left-98,j===idx?'#fff0c8':'#e3d5af',14,true);
          TSG.UIHitbox?.register('annal_'+j,x,ry,left-10,37,()=>{self[key]=j;});
        }
        const r=rows[idx]||['卷首','笔墨初开','随军前行，攻城战报与所得密信将依次收入此卷。'];
        ren.drawText(ctx,r[0],px+29,y+29,'#963821',15,'left',true);
        ren.drawFittedText(ctx,r[1],px+28,y+62,pw-56,'#372717',22,true);
        ctx.fillStyle='#ad8750';ctx.fillRect(px+28,y+102,pw-56,1);
        const usedBodyLines = ren.drawWrappedText(ctx,r[2],px+28,y+124,pw-56,24,'#362719',15);
        const histComment = (!manual && r[3] && typeof TSG.getHistorianCommentForTown === 'function')
          ? TSG.getHistorianCommentForTown(r[3], state) : null;
        if (histComment) {
          const hcY = Math.min(y + 258, y + 124 + Math.max(1, usedBodyLines) * 24 + 14);
          ctx.fillStyle = 'rgba(140, 109, 50, 0.14)';
          ctx.fillRect(px + 24, hcY - 6, pw - 48, Math.max(44, y + 300 - hcY));
          ren.drawText(ctx, '史官评 · '+histComment.title, px + 30, hcY, '#8b2f1d', 13, 'left', true);
          ren.drawWrappedText(ctx, histComment.comment, px + 30, hcY + 19, pw - 60, 19, '#4a3520', 13);
        }
        const note=TSG.HIST_NOTES?.[r[3]];
        if(note){
          ren.drawText(ctx,'阅史注',px+pw-68,y+318,'#94391d',15,'center',true);
          TSG.UIHitbox?.register('annal_note',px+pw-118,y+300,106,44,()=>{self.activeNote=note;});
        }
        ren.drawText(ctx,'← → 换卷     ↑ ↓ 选篇     '+(rows.length?idx+1:0)+' / '+rows.length+'     H 收卷',W/2,by+bh-42,'#e1c999',14,'center');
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
            const zi=(re.courtesy||'').match(/^字([^ ·，]+)/)?.[1];
            var rowLabel=(rSel?'▶ ':'')+re.name+(zi?'·'+zi:'');
            ren.drawText(ctx, rowLabel, bx + 44, ryRow + 7, rSel ? '#C8A252' : (inPartyNow ? '#9ae6b4' : '#E6DEC8'), 12, 'left', rSel,rListW-68);
            if (rBadge && rBadge.key!=='recruited') {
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
          ren.drawGoldFrame?.(ctx,rdx,rdy,rdw,rdh);
          var curFac = (TSG.FACTION_META && TSG.FACTION_META[curR.faction]) || { name: '群雄', color: '#8f9db5' };
          var hasHdReady = !!(TSG.Assets && ((TSG.Assets.MANIFEST && TSG.Assets.MANIFEST.portraits && TSG.Assets.MANIFEST.portraits[curR.id]) || (TSG.Assets.getPortrait && TSG.Assets.getPortrait(curR.id))));
          var pTypeTag = hasHdReady ? '专属肖像' : (isCurL1 ? '像素头像' : ('原型·' + (archLabelMap[curR.archetype] || '群像')));
          if (ren.drawPortrait) ren.drawPortrait(ctx, rdx + 18, rdy + 18, 80, curR, { breathAmp: 0 });
          var curEraT = (typeof TSG.getEraTitle === 'function') ? TSG.getEraTitle(curR.id, state ? (state.chapterIdx || 0) : 0) : '';
          const ziName=(curR.courtesy||'').match(/^字([^ ·，]+)/)?.[1];
          var nameDisplay=curR.name+(ziName?'·'+ziName:'');
          if (ren.drawFittedText) {
            ren.drawFittedText(ctx, nameDisplay, rdx + 114, rdy + 18, Math.max(140, rdw - 296), '#C8A252', 19, true);
          } else {
            ren.drawText(ctx, nameDisplay, rdx + 114, rdy + 18, '#C8A252', 19, 'left', true);
          }
          var statusTagStr = curBadge && curBadge.key!=='recruited' ? ('［' + curBadge.label + '］ · ') : '';
          var lifeInfo = (TSG.OfficerAge && TSG.OfficerAge.getLifeStatus) ? TSG.OfficerAge.getLifeStatus(curR.id, state) : null;
          var ageTagStr = lifeInfo ? (' · ' + lifeInfo.label) : '';
          var rightTagTxt = statusTagStr + curFac.name + ageTagStr + ' · ' + pTypeTag;
          ren.drawText(ctx, rightTagTxt, rdx + rdw - 18, rdy + 22, (lifeInfo && lifeInfo.status === 'retired') ? '#A89F8D' : (curBadge ? curBadge.color : (isCurL1 ? '#5A8F7B' : '#A89F8D')), 11, 'right', false, 168);
          if (curR.courtesy) ren.drawText(ctx, curEraT&&curEraT!==curR.name?curEraT:curR.courtesy.replace(/^字[^ ·，]+[ ·]*/,''), rdx + 114, rdy + 48, '#E6DEC8', 12, 'left', false);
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
        ren.drawText(ctx, '↑↓ 浏览　确认翻页　点击势力筛选   ←/→ 切页签   H / Esc 收卷   已收录 ' + rosterCounts.seen + '/' + rosterCatalogTotal, W / 2, by + bh - 34, '#B8B09A', 12, 'center');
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
            var usedLines = ren.drawWrappedText ? ren.drawWrappedText(ctx, spTxt, rx + 16, lineY, rw - 32, 18, '#E6DEC8', 12, false) : 1;
            lineY += Math.max(1, usedLines) * 18 + 6;
          }
        }
        ren.drawText(ctx, '↑/↓ 切换篇目   PgUp/PgDn·滚轮快翻   ←/→ 切页签   已收录 ' + sideUnlockedCount + '/' + sideTotalCount + '   H / Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
      } else if (this.tab === 'achievements') {
        var achStats = (state && state.stats) || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0 };
        var achUlk = (state && state.unlockedAchievements) || {};
        var achsAllList = TSG.ALL_HONOURS || TSG.ACHIEVEMENTS || [];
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
          ren.drawText(ctx, (aOk ? '★ ' : '○ ') + aItem.name + (aOk ? ' [已达成]' : ' [未达成]'), ax + 10, ay + 6, aOk ? '#C8A252' : '#9E9688', 12, 'left', aOk, achColW - 20);
          ren.drawText(ctx, aItem.desc || '', ax + 24, ay + 24, aOk ? '#E6DEC8' : '#736C60', 11, 'left', false, achColW - 32);
        }
        ren.drawText(ctx, 'LB/RB 或 ←/→ 切页签   ↑/↓/滚轮 翻页 (' + (this.achScroll + 1) + '/' + (achMaxScroll + 1) + ')   B/H/Esc 收卷', W / 2, by + bh - 34, '#B8B09A', 12, 'center');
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
      if(this.replay){this.stepFilm(action);return true;}
      var tabOrder = TSG.POVStories ? ['chronicle', 'roster', 'achievements', 'manual', 'sideStories'] : ['chronicle', 'roster', 'achievements', 'manual'];
      if(TSG.CutscenePlayer&&TSG.CutsceneIllust)tabOrder.push('films');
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

      if (action === 'left' || action === 'right') {
        var tIdx = tabOrder.indexOf(this.tab);
        if (tIdx < 0) tIdx = 0;
        var step = action === 'left' ? -1 : 1;
        this.tab = tabOrder[(tIdx + step + tabOrder.length) % tabOrder.length];
        if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        return true;
      }
      if(this.tab==='films'){
        const rows=this.films(state);
        if(rows.length&&(action==='up'||action==='down'))this.filmIdx=((this.filmIdx||0)+(action==='up'?-1:1)+rows.length)%rows.length;
        if(action==='confirm')this.startFilm(rows[this.filmIdx||0]);
        return true;
      }
      var ch = (TSG.Chronicle && state) ? TSG.Chronicle.ensure(state) : null;
      if(this.tab==='chronicle'||this.tab==='manual'){
        const manual=this.tab==='manual',key=manual?'manualIdx':'recordIdx';
        const count=manual?6:(ch.entries.length+this.getDispatchesList(state).length);
        if(count && (action==='up'||action==='down'))this[key]=((this[key]||0)+(action==='up'?-1:1)+count)%count;
        if(!manual&&action==='confirm')this.activeNote=TSG.HIST_NOTES?.[ch.entries[ch.entries.length-1-(this[key]||0)]?.townId]||null;
        return true;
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
        var povU = (TSG.POVStories && TSG.POVStories.getUnlockedList) ? TSG.POVStories.getUnlockedList(state) : [];
        var starU = (TSG.AllstarDialogues && TSG.AllstarDialogues.getUnlockedList) ? TSG.AllstarDialogues.getUnlockedList(state) : [];
        var allS = povU.map(function (p) { return { cat: 'pov' }; }).concat(starU.map(function (d) {
          var gl = d.groupLabel || '群星';
          return { cat: gl.indexOf('季汉') >= 0 ? 'shu' : (gl.indexOf('曹魏') >= 0 ? 'wei' : (gl.indexOf('江东') >= 0 ? 'wu' : 'qun')) };
        }));
        var curSC = this.sideCatFilter || 'all';
        var sCount = curSC === 'all' ? allS.length : allS.filter(function (it) { return it.cat === curSC; }).length;
        if (sCount > 0) {
          if (action === 'up') {
            this.sideIdx = ((this.sideIdx || 0) - 1 + sCount) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          } else if (action === 'down') {
            this.sideIdx = ((this.sideIdx || 0) + 1) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          } else if (action === 'pageUp') {
            this.sideIdx = ((this.sideIdx || 0) - 9 + sCount) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          } else if (action === 'pageDown') {
            this.sideIdx = ((this.sideIdx || 0) + 9) % sCount;
            if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
          }
        }
      } else if (this.tab === 'achievements') {
        var achsAllH = TSG.ALL_HONOURS || TSG.ACHIEVEMENTS || [];
        var curAC = this.achCatFilter || 'all';
        var achsFilt = curAC === 'all' ? achsAllH : achsAllH.filter(function (a) { return (a.category || 'campaign') === curAC; });
        var achTotalRows = Math.ceil(achsFilt.length / 2);
        var achMax = Math.max(0, achTotalRows - 6);
        if (action === 'up') {
          this.achScroll = Math.max(0, (this.achScroll || 0) - 1);
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'down') {
          this.achScroll = Math.min(achMax, (this.achScroll || 0) + 1);
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'pageUp') {
          this.achScroll = Math.max(0, (this.achScroll || 0) - 6);
          if (TSG.Audio) TSG.Audio.playSFX('ui_scroll');
        } else if (action === 'pageDown') {
          this.achScroll = Math.min(achMax, (this.achScroll || 0) + 6);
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
