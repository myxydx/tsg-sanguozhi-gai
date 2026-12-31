/*
 * 吞食天地：三国志改 — 调试控制台（1226-Debug Item 32）
 * 零依赖原生 JS IIFE，支持 ` / F9 开关，便于剧情测试与跳关验证。
 */
(function () {
  var TSG = (window.TSG = window.TSG || {});
  var open = false;
  var panel = null;
  var inputEl = null;
  var logEl = null;

  function getState() {
    return (TSG.Game && TSG.Game.state) || (TSG.WorldScene && TSG.WorldScene.state) || (TSG.Battle && TSG.Battle.state) || null;
  }

  function addLog(msg, color) {
    if (!logEl) return;
    var row = document.createElement('div');
    row.textContent = msg;
    row.style.color = color || '#e6dec8';
    row.style.fontSize = '12px';
    row.style.lineHeight = '1.45';
    logEl.appendChild(row);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function ensureDOM() {
    if (panel || typeof document === 'undefined' || !document.body) return;
    panel = document.createElement('dialog');
    panel.addEventListener('cancel',e=>{e.preventDefault();DC.toggle(false)});
    panel.id = 'tsgDebugConsole';
    panel.style.cssText = [
      'position:fixed',
      'left:16px',
      'bottom:16px',
      'width:460px',
      'max-width:calc(100vw - 32px)',
      'background:rgba(14,13,12,0.95)',
      'border:1px solid #c8a252',
      'max-height:88dvh;overflow:auto;box-sizing:border-box',
      'padding:14px',
      'z-index:99999',
      'color:#e6dec8',
      'font-family:monospace,sans-serif',
      'box-shadow:inset 0 0 0 3px #0e0d0c,inset 0 0 0 4px #8c6d32,0 8px 28px #000b',
      'display:none',
    ].join(';');

    var header = document.createElement('div');
    header.className='debugHeader';
    header.innerHTML = '<span>调试控制台 (` / F9)</span>';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '关闭';
    closeBtn.style.cssText = 'background:#241f18;color:#e6dec8;border:1px solid #8c6d32;padding:2px 8px;cursor:pointer;font-size:11px;';
    closeBtn.onclick = function () { DC.toggle(false); };
    header.appendChild(closeBtn);
    panel.appendChild(header);

    const test=TSG.StageTest;
    if(test){
      const row=document.createElement('div');
      row.className='stagePicker';
      const route=document.createElement('select'),stage=document.createElement('select');
      route.id='testRoute';stage.id='testStage';
      route.setAttribute('aria-label','路线');stage.setAttribute('aria-label','战前关卡');
      route.add(new Option('正史','history'));route.add(new Option('IF','if'));
      route.value=test.route;
      test.ids.forEach((id,i)=>{
        const t=TSG.TOWNS[id];
        stage.add(new Option(String(i+1).padStart(2,'0')+' · '+t.name+'  Lv.'+t.recLv,id));
      });
      if(test.active)stage.value=test.id;
      const go=document.createElement('a');
      go.id='startStage';go.textContent='进入战前';go.target='_blank';go.rel='noopener';
      function link(){
        const url=new URL(location.href);url.hash='';url.search='';
        url.searchParams.set('stage',stage.value);url.searchParams.set('route',route.value);
        go.href=url.href;
      }
      stage.onchange=route.onchange=link;link();
      row.append(route,stage,go);panel.appendChild(row);
      const note=document.createElement('p');
      note.textContent=test.active?'临时测试页 · 刷新重试本关，关闭此页返回原游戏。':'选关将打开独立测试页，不写正式存档。下方指令会修改当前游戏。';
      panel.appendChild(note);
    }
    panel.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(['F9','Backquote'].includes(e.code)&&!e.repeat){e.preventDefault();DC.toggle(false)}
    });
    var quick = document.createElement('div');
    quick.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;';
    var buttons = [
      ['🔓 测试全解锁', 'unlockall'],
      ['⚔ 测张角战', 'boss zhangjiao'],
      ['一键秒杀敌方', 'kill'],
      ['+5级', '+5lv'],
      ['满血满SP', 'heal'],
      ['下一章', 'jump +1'],
      ['解锁驿站', 'flag debugTravel true'],
      ['帮助', 'help'],
    ];
    buttons.forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = pair[0];
      b.className='debugAction';
      b.onclick = function () {
        if (pair[1] === '+5lv') {
          var st = getState();
          var cur = TSG.getTeamLevel ? TSG.getTeamLevel(st) : 1;
          DC.exec('lv ' + Math.min(99, cur + 5));
        } else {
          DC.exec(pair[1]);
        }
      };
      quick.appendChild(b);
    });
    panel.appendChild(quick);

    logEl = document.createElement('div');
    logEl.style.cssText = 'height:120px;overflow-y:auto;background:#0a0908;border:1px solid #3c3428;padding:6px;margin-bottom:6px;';
    panel.appendChild(logEl);

    var form = document.createElement('div');
    form.style.cssText = 'display:flex;gap:6px;';
    inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.placeholder = '输入指令: kill / lv 15 / goto sishui / jump 2 / heal / gold 9999';
    inputEl.style.cssText = 'flex:1;background:#12100d;color:#fff;border:1px solid #8c6d32;padding:5px 7px;font-size:12px;';
    inputEl.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.isComposing||e.repeat)return;
      if (e.key === 'Enter') {
        e.preventDefault();
        var val = inputEl.value.trim();
        inputEl.value = '';
        if (val) DC.exec(val);
      } else if (e.key === 'Escape' || e.code === 'Backquote' || e.code === 'F9') {
        e.preventDefault();
        DC.toggle(false);
      }
    });
    var runBtn = document.createElement('button');
    runBtn.type = 'button';
    runBtn.textContent = '执行';
    runBtn.style.cssText = 'background:#3a2f18;color:#ffd85a;border:1px solid #c8a252;padding:4px 10px;cursor:pointer;font-size:12px;';
    runBtn.onclick = function () {
      var val = inputEl.value.trim();
      inputEl.value = '';
      if (val) DC.exec(val);
    };
    form.appendChild(inputEl);
    form.appendChild(runBtn);
    panel.appendChild(form);

    document.body.appendChild(panel);
    addLog('调试控制台已就绪，输入 help 查看全部指令。', '#c8a252');
  }

  var DC = {
    isOpen: function () {
      return !!open;
    },

    toggle: function (forceState) {
      if (typeof document === 'undefined' || !document.body) return false;
      ensureDOM();
      open = typeof forceState === 'boolean' ? forceState : !open;
      if(open){
        const G=TSG.Game;
        const host=document.fullscreenElement;
        if(host&&host.tagName!=='CANVAS')host.appendChild(panel);
        else if(panel.parentNode!==document.body)document.body.appendChild(panel);
        Object.keys(G.heldKeys||{}).forEach(k=>G.heldKeys[k]=false);G.padKeys={};
        panel.style.display='block';
        if(!panel.open)panel.showModal();
      }else{
        panel.close();panel.style.display='none';TSG.Game.canvas?.focus();
      }
      if (open && inputEl) {
        try { inputEl.focus(); } catch (_) {}
      }
      return open;
    },

    exec: function (raw) {
      var line = String(raw || '').trim();
      if (!line) return { ok: false, msg: '空指令' };
      var parts = line.split(/\s+/);
      var cmd = parts[0].toLowerCase();
      var arg1 = parts[1];
      var arg2 = parts[2];
      var st = getState();
      var res = { ok: false, msg: '未知指令：' + cmd };

      if (cmd === 'help' || cmd === '?') {
        res = {
          ok: true,
          msg: '指令: unlockall(测试全解锁) | boss zhangjiao | kill/秒杀 | lv <N> | goto <townId> | jump <chIdx|+1> | heal | gold <N> | recruit <id> | flag <k> [true/false] | cutscene <EV_01..EV_12>',
        };
      } else if (cmd === 'unlockall' || cmd === '测试全解锁') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else {
          st.debugUnlockAll = true;
          st.fastTravelUnlocked = true;
          st.gold = Math.max(st.gold || 0, 50000);
          st.visitedTowns = st.visitedTowns || {};
          st.townOwners = st.townOwners || {};
          var fac = st.factionId || 'shu';
          Object.keys(TSG.TOWNS || {}).forEach(function (tid) {
            st.visitedTowns[tid] = true;
            if (!st.townOwners[tid]) st.townOwners[tid] = TSG.TOWNS[tid].defaultOwner || fac;
          });
          // 确保满编 5 人且达到阵型全解锁等级
          var targetTestLv = Math.max(TSG.getTeamLevel ? TSG.getTeamLevel(st) : 1, 20);
          st.teamLv = targetTestLv;
          ['guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'].forEach(function (gid) {
            var hasG = (st.party || []).concat(st.reserves || []).some(function (g) { return g && g.id === gid; });
            if (!hasG && TSG.GENERALS && TSG.GENERALS[gid] && TSG.createGeneral) {
              var ng = TSG.createGeneral(gid, targetTestLv);
              if ((st.party || []).length < ((TSG.CONFIG && TSG.CONFIG.MAX_PARTY) || 5)) st.party.push(ng);
              else { st.reserves = st.reserves || []; st.reserves.push(ng); }
            }
          });
          if (typeof TSG.syncPartyToTeamLevel === 'function') TSG.syncPartyToTeamLevel(st);
          (st.party || []).forEach(function (g) { if (g) { g.soldiers = g.maxSoldiers; g.wounded = false; } });
          if (TSG.Roster && TSG.Roster.markStatus) {
            var allR = (TSG.RosterCatalog && typeof TSG.RosterCatalog.getAll === 'function')
              ? TSG.RosterCatalog.getAll()
              : (typeof TSG.Roster.getAllEntries === 'function' ? TSG.Roster.getAllEntries() : []);
            allR.forEach(function (e) { if (e && e.id) TSG.Roster.markStatus(st, e.id, 'met'); });
          }
          if (TSG.StoryState && TSG.StoryState.normalize) {
            var ssU = TSG.StoryState.normalize(st.storyState);
            ssU.setFlag('fastTravelUnlocked', true);
            ssU.setFlag('recruited_guanyu', true);
            ssU.setFlag('recruited_zhangfei', true);
            st.storyState = ssU.toPlain();
          }
          res = { ok: true, msg: '已开启测试全解锁：驿站全通、全阵型开放、满编5将(Lv.' + targetTestLv + ')、全将录可见、黄金50000！' };
        }
      } else if (cmd === 'boss' && arg1 === 'zhangjiao') {
        if (!st || !TSG.Battle || !TSG.createGeneral) res = { ok: false, msg: '请先开始游戏' };
        else {
          var gz = TSG.TOWNS && TSG.TOWNS.guangzong;
          var foes = (gz && gz.garrison ? gz.garrison : [{ id: 'zhangjiao', lv: 4 }, { id: 'zhangbao', lv: 3 }, { id: 'zhangliang', lv: 3 }]).map(function (e) {
            return TSG.createGeneral(e.id, e.lv);
          });
          DC.toggle(false);
          TSG.Game.scene = 'battle';
          TSG.Battle.start(st, foes, { isSiege: true, townId: 'guangzong', bgType: 'siege' }, function (won) {
            if (TSG.WorldScene && TSG.WorldScene.enter) { TSG.Game.scene = 'world'; TSG.WorldScene.enter(st); }
          });
          res = { ok: true, msg: '已直达广宗·张角决战！' };
        }
      } else if (cmd === 'kill' || cmd === 'killall' || cmd === '秒杀') {
        var B = TSG.Battle;
        if (!B || !B.active || !Array.isArray(B.enemies)) {
          res = { ok: false, msg: '当前不在战斗中' };
        } else {
          var killed = 0;
          B.enemies.forEach(function (e) {
            if (e && e.soldiers > 0) {
              if (typeof B.recordDamage === 'function') B.recordDamage(e, e.soldiers);
              e.soldiers = 0;
              if (typeof B.onEnemyKilled === 'function') B.onEnemyKilled(e);
              killed++;
            }
          });
          if (B.phase === 'prelude' || B.phase === 'openDialogue') {
            B.preludeQueue = [];
            B.openDialogueQueue = [];
          }
          if (typeof B.handleVictory === 'function') B.handleVictory();
          res = { ok: true, msg: '已秒杀敌军 ' + killed + ' 人并触发胜利结算！' };
        }
      } else if (cmd === 'lv') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else {
          var targetLv = Math.max(1, Math.min((TSG.CONFIG && TSG.CONFIG.MAX_LEVEL) || 99, parseInt(arg1, 10) || 1));
          st.teamLv = targetLv;
          st.teamExp = 0;
          st.teamNextExp = TSG.getExpForLevel ? TSG.getExpForLevel(targetLv) : Math.floor(80 * Math.pow(targetLv, 1.45));
          if (typeof TSG.syncPartyToTeamLevel === 'function') TSG.syncPartyToTeamLevel(st);
          (st.party || []).forEach(function (g) {
            if (g) { g.soldiers = g.maxSoldiers; g.wounded = false; }
          });
          var stratLv = (st.party || []).find(function (g) { return g && g.id === st.strategistId; }) || (st.party || [])[0];
          if (TSG.getMaxSP) st.sp = TSG.getMaxSP(stratLv, st);
          res = { ok: true, msg: '全军队伍等级已调至 Lv.' + targetLv + ' 并回满兵力！' };
        }
      } else if (cmd === 'heal') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else {
          (st.party || []).forEach(function (g) {
            if (g) { g.soldiers = g.maxSoldiers; g.wounded = false; g.confused = 0; }
          });
          var strat = (st.party || []).find(function (g) { return g && g.id === st.strategistId; }) || (st.party || [])[0];
          if (TSG.getMaxSP) st.sp = TSG.getMaxSP(strat, st);
          res = { ok: true, msg: '全军兵力与策略点已回满！' };
        }
      } else if (cmd === 'gold') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else {
          var amt = parseInt(arg1, 10);
          if (isNaN(amt)) amt = 5000;
          st.gold = Math.max(0, amt);
          res = { ok: true, msg: '黄金已设为 ' + st.gold };
        }
      } else if (cmd === 'goto') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else if (!arg1 || !TSG.TOWNS || !TSG.TOWNS[arg1]) {
          res = { ok: false, msg: '未找到据点：' + (arg1 || '') };
        } else {
          var tw = TSG.TOWNS[arg1];
          var safeGoto = (TSG.Game && typeof TSG.Game.findSafeTownTile === 'function')
            ? TSG.Game.findSafeTownTile(tw)
            : { x: tw.x, y: tw.y };
          st.playerX = safeGoto.x;
          st.playerY = safeGoto.y;
          if (TSG.Battle) TSG.Battle.active = false;
          if (TSG.CutscenePlayer) { TSG.CutscenePlayer.active = false; TSG.CutscenePlayer.currentScene = null; }
          if (TSG.WorldScene && typeof TSG.WorldScene.enter === 'function' && TSG.Game) {
            TSG.Game.scene = 'world';
            TSG.WorldScene.enter(st);
          }
          res = { ok: true, msg: '已传送至 ' + tw.name + ' (' + tw.id + ')' };
        }
      } else if (cmd === 'jump') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else {
          var maxCh = (TSG.CHAPTERS ? TSG.CHAPTERS.length - 1 : 9);
          var chIdx = arg1 === '+1' ? Math.min(maxCh, (st.chapterIdx || 0) + 1) : Math.max(0, Math.min(maxCh, parseInt(arg1, 10) || 0));
          st.chapterIdx = chIdx;
          if (chIdx >= 1) st.fastTravelUnlocked = true;
          var ch = TSG.CHAPTERS && TSG.CHAPTERS[chIdx];
          if (ch && ch.targets && ch.targets[0] && TSG.TOWNS && TSG.TOWNS[ch.targets[0]]) {
            var tgt = TSG.TOWNS[ch.targets[0]];
            var safeJump = (TSG.Game && typeof TSG.Game.findSafeTownTile === 'function')
              ? TSG.Game.findSafeTownTile(tgt)
              : { x: tgt.x, y: tgt.y };
            st.playerX = safeJump.x;
            st.playerY = safeJump.y;
            if (TSG.Battle) TSG.Battle.active = false;
            if (TSG.WorldScene && typeof TSG.WorldScene.enter === 'function' && TSG.Game) {
              TSG.Game.scene = 'world';
              TSG.WorldScene.enter(st);
            }
          }
          res = { ok: true, msg: '已跳转至第 ' + (chIdx + 1) + ' 章：' + (ch ? ch.title : '') };
        }
      } else if (cmd === 'recruit') {
        if (!st) res = { ok: false, msg: '请先开始或读取存档' };
        else if (!arg1 || !TSG.GENERALS || !TSG.GENERALS[arg1] && !TSG.EXTRA_BATTLE_TEMPLATES?.[arg1]) {
          res = { ok: false, msg: '未找到武将ID：' + (arg1 || '') };
        } else {
          var exists = (st.party || []).concat(st.reserves || []).some(function (g) { return g && g.id === arg1; });
          if (exists) res = { ok: true, msg: arg1 + ' 已在队伍中' };
          else {
            var rLv = TSG.getTeamLevel ? TSG.getTeamLevel(st) : 1;
            var ng = TSG.createGeneral(arg1, rLv);
            if ((st.party || []).length < ((TSG.CONFIG && TSG.CONFIG.MAX_PARTY) || 5)) st.party.push(ng);
            else { st.reserves = st.reserves || []; st.reserves.push(ng); }
            if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(st, arg1, 'recruited');
            res = { ok: true, msg: '已招募 ' + ng.name + ' (Lv.' + rLv + ')' };
          }
        }
      } else if (cmd === 'cutscene') {
        if (!st || !arg1 || !TSG.CutscenePlayer) res = { ok: false, msg: '用法: cutscene <EV_01..EV_12>' };
        else {
          var okCs = TSG.CutscenePlayer.playScene(arg1.toUpperCase(), st, { force: true });
          res = okCs
            ? { ok: true, msg: '已强制播放演出 ' + arg1.toUpperCase() }
            : { ok: false, msg: '未找到演出场景：' + arg1 };
        }
      } else if (cmd === 'flag') {
        if (!st || !arg1) res = { ok: false, msg: '用法: flag <key> [true|false]' };
        else {
          var boolVal = arg2 === undefined ? true : (arg2 !== 'false' && arg2 !== '0');
          st[arg1] = boolVal;
          if (TSG.StoryState && TSG.StoryState.normalize) {
            var ss = TSG.StoryState.normalize(st.storyState);
            ss.setFlag(arg1, boolVal);
            st.storyState = ss.toPlain();
          }
          res = { ok: true, msg: '已设置标记 ' + arg1 + ' = ' + boolVal };
        }
      }

      addLog((res.ok ? '✓ ' : '✗ ') + res.msg, res.ok ? '#7dffab' : '#ff8c7a');
      return res;
    },
  };

  TSG.DebugConsole = DC;
  if(typeof document!=='undefined')document.getElementById?.('btnDebug')?.addEventListener?.('click',()=>DC.toggle());
})();
