/*
 * 吞食天地：三国志改 — 全量剧情演出播放器与状态机门控（1226-full）
 * 零依赖原生 JS IIFE，兼容 file:// 与无头节点环境。
 * 规则：
 *  1. 读取 TSG.STORY_CUTSCENES_FULL.scenes[].beats，直接渲染 speaker + text 与 camera 镜头调度；
 *     严格禁止显示「剧情事件」、EV_xx、ACT_x 等出戏角标。
 *  2. 严格校验 gate_flags，写入 lock_flags 后禁止跨章复用（EV_02 需同时满足 recruited_guanyu && recruited_zhangfei；
 *     EV_03 完成后禁止直接跳 EV_08）。
 *  3. 当 battle_handoff 非空时，最后一条 beat 切入对应战斗，并作为战斗开场对白（openDialogue）。
 *  4. EV_10 完成后按 if_score_met 严格分流至 EV_12（IF 长安）或 EV_11（史实归降）。
 */
(function () {
  window.TSG = window.TSG || {};

  var CAMERA_PRESETS = {
    wide_city:    { label: '城邑全景', offsetX: 0,    scale: 1.00, tint: 'rgba(26, 20, 16, 0.78)', accent: '#8c6d32', portraitSide: 'none',  theme: 'city' },
    wide_orchard: { label: '桃林全景', offsetX: 0,    scale: 1.00, tint: 'rgba(46, 20, 26, 0.76)', accent: '#f4a8b4', portraitSide: 'none',  theme: 'orchard' },
    wide_camp:    { label: '军营全景', offsetX: 0,    scale: 1.00, tint: 'rgba(34, 22, 14, 0.78)', accent: '#d99346', portraitSide: 'none',  theme: 'camp' },
    wide_pass:    { label: '雄关全景', offsetX: 0,    scale: 1.02, tint: 'rgba(32, 22, 18, 0.80)', accent: '#b83b2a', portraitSide: 'none',  theme: 'pass' },
    wide_ruins:   { label: '焦土全景', offsetX: 0,    scale: 1.00, tint: 'rgba(22, 18, 18, 0.84)', accent: '#7a7268', portraitSide: 'none',  theme: 'ruins' },
    wide_road:    { label: '官道全景', offsetX: 0,    scale: 1.00, tint: 'rgba(28, 24, 18, 0.78)', accent: '#c8a252', portraitSide: 'none',  theme: 'road' },
    wide_map:     { label: '山河全景', offsetX: 0,    scale: 1.00, tint: 'rgba(20, 26, 22, 0.80)', accent: '#5a8f7b', portraitSide: 'none',  theme: 'map' },
    wide_valley:  { label: '关谷全景', offsetX: 0,    scale: 1.00, tint: 'rgba(20, 24, 28, 0.82)', accent: '#9aa4b2', portraitSide: 'none',  theme: 'valley' },
    mid_left:     { label: '左中景',   offsetX: -28,  scale: 1.04, tint: 'rgba(18, 16, 14, 0.74)', accent: '#c8a252', portraitSide: 'left',  theme: 'default' },
    mid_right:    { label: '右中景',   offsetX: 28,   scale: 1.04, tint: 'rgba(18, 16, 14, 0.74)', accent: '#c8a252', portraitSide: 'right', theme: 'default' },
    center:       { label: '中景聚焦', offsetX: 0,    scale: 1.06, tint: 'rgba(30, 18, 18, 0.76)', accent: '#ffd85a', portraitSide: 'center', theme: 'default' },
    close_cup:    { label: '酒碗特写', offsetX: 0,    scale: 1.12, tint: 'rgba(38, 18, 20, 0.82)', accent: '#f4a8b4', portraitSide: 'none',  theme: 'cup' },
    flash_cut:    { label: '刀光闪切', offsetX: 16,   scale: 1.10, tint: 'rgba(54, 14, 12, 0.78)', accent: '#ff7a5a', portraitSide: 'none',  theme: 'flash', flash: 0.75, shake: 8 },
    battle_intro: { label: '阵前切入', offsetX: -12,  scale: 1.08, tint: 'rgba(42, 14, 12, 0.80)', accent: '#c8a252', portraitSide: 'right', theme: 'pass',  flash: 0.35, shake: 5 },
    bridge_exit:  { label: '古桥远行', offsetX: 36,   scale: 1.02, tint: 'rgba(26, 22, 18, 0.80)', accent: '#c8a252', portraitSide: 'none',  theme: 'bridge' },
  };

  var BATTLE_HANDOFF_MAP = {
    BAT_ZHANGJIAO_FINAL: { townId: 'guangzong', bgType: 'siege', isSiege: true },
    BAT_HUAXIONG:        { townId: 'sishui',    bgType: 'siege', isSiege: true },
    BAT_GUAN_PASSES:     { townId: 'guandu',    bgType: 'siege', isSiege: true },
    BAT_WUZHANGYUAN:     { townId: 'wuzhang',   bgType: 'siege', isSiege: true },
  };

  var PRE_SIEGE_SCENE_MAP = {
    guangzong: { sceneId: 'EV_03' },
    sishui:    { sceneId: 'EV_05', preFlag: 'reached_sishui' },
    guandu:    { sceneId: 'EV_08' },
    wuzhang:   { sceneId: 'EV_10' },
  };

  var POST_SIEGE_SCENE_MAP = {
    guangzong: 'EV_04',
    hulao:     'EV_06',
    luoyang:   'EV_06',
    xuzhou:    'EV_07',
    jingzhou:  'EV_09',
  };

  function getStoryState(gameState) {
    if (TSG.StoryState && typeof TSG.StoryState.normalize === 'function') {
      return TSG.StoryState.normalize(gameState && gameState.storyState);
    }
    var raw = (gameState && gameState.storyState) || {};
    var flags = (raw.flags && typeof raw.flags === 'object') ? Object.assign({}, raw.flags) : {};
    return {
      flags: flags,
      hasFlag: function (k) { return !!this.flags[k]; },
      setFlag: function (k, v) { this.flags[k] = v === undefined ? true : v; },
      toPlain: function () { return Object.assign({}, raw, { flags: this.flags }); },
    };
  }

  function hasRecruited(gameState, id) {
    if (!gameState) return false;
    var rb = gameState.recruitedBrothers || {};
    if (rb[id] === true) return true;
    var pool = (gameState.party || []).concat(gameState.reserves || []);
    for (var i = 0; i < pool.length; i++) {
      if (pool[i] && pool[i].id === id) return true;
    }
    return false;
  }

  function ownsTown(gameState, townId) {
    if (!gameState || !gameState.townOwners) return false;
    var fac = gameState.factionId || 'shu';
    return gameState.townOwners[townId] === fac;
  }

  function getDataset() {
    return TSG.STORY_CUTSCENES_FULL || null;
  }

  var CP = {
    CAMERA_PRESETS: CAMERA_PRESETS,
    BATTLE_HANDOFF_MAP: BATTLE_HANDOFF_MAP,

    active: false,
    currentScene: null,
    beatIdx: 0,
    stateRef: null,
    onComplete: null,
    onBattleHandoff: null,
    forceMode: false,

    // 镜头调度插值状态
    camera: 'wide_city',
    camOffsetX: 0,
    camScale: 1,
    targetOffsetX: 0,
    targetScale: 1,
    flashAlpha: 0,
    shakeMag: 0,
    shakeTimer: 0,
    elapsed: 0,

    isActive: function () {
      return !!this.active && !!this.currentScene;
    },

    getScenes: function () {
      var ds = getDataset();
      return (ds && Array.isArray(ds.scenes)) ? ds.scenes : [];
    },

    getScene: function (sceneId) {
      var list = this.getScenes();
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === sceneId) return list[i];
      }
      return null;
    },

    getCurrentBeat: function () {
      if (!this.currentScene || !Array.isArray(this.currentScene.beats)) return null;
      return this.currentScene.beats[this.beatIdx] || null;
    },

    syncCutsceneFlags: function (gameState) {
      if (gameState && TSG.StoryFlow && typeof TSG.StoryFlow.syncFromGameState === 'function') {
        TSG.StoryFlow.syncFromGameState(gameState);
      }
      var ss = getStoryState(gameState);
      if (!gameState) return ss;
      ss.setFlag('act_1_start', true);
      if (hasRecruited(gameState, 'guanyu')) ss.setFlag('recruited_guanyu', true);
      if (hasRecruited(gameState, 'zhangfei')) ss.setFlag('recruited_zhangfei', true);
      if (gameState.recruitedBrothers && gameState.recruitedBrothers.oathDone) {
        ss.setFlag('oath_completed', true);
      }
      if (ownsTown(gameState, 'qingfeng')) ss.setFlag('defeated_dengmao', true);
      if (ownsTown(gameState, 'sishui')) ss.setFlag('defeated_huaxiong', true);
      if (typeof gameState.chapterIdx === 'number' && gameState.chapterIdx >= 3) {
        ss.setFlag('xuzhou_dispersed', true);
      }
      if (ownsTown(gameState, 'jingzhou')) ss.setFlag('jingzhou_stabilized', true);
      if (ownsTown(gameState, 'hanzhong') || ss.hasFlag('a2_e06_hanzhong_secured')) ss.setFlag('hanzhong_secured', true);
      if (ss.hasFlag('act3_cleared') || (typeof gameState.chapterIdx === 'number' && gameState.chapterIdx >= 7)) {
        ss.setFlag('act_4_start', true);
      }

      // EV_10 完成后，同步互斥结局判定标志；若尚未到 A4_E04(if_gate_check)，仅动态评估不锁死 if_score_met=false
      if (ss.hasFlag('ev_10_done')) {
        var met = false;
        if (ss.flags.if_score_met === true || ss.hasFlag('if_route_unlocked')) {
          met = true;
        } else if (ss.hasFlag('if_gate_check') && ss.flags.if_score_met === false) {
          met = false;
        } else if (TSG.StoryFlow && typeof TSG.StoryFlow.evaluateAct4IfGate === 'function') {
          try {
            var gRes = TSG.StoryFlow.evaluateAct4IfGate(ss);
            met = !!(gRes && (gRes.unlocked || gRes.passed || gRes.ok));
          } catch (e) {
            met = false;
          }
        }
        if (met || ss.hasFlag('if_gate_check')) {
          ss.setFlag('if_score_met', met);
        }
        ss.setFlag('if_score_below_threshold', !met);
      }

      gameState.storyState = ss.toPlain();
      return ss;
    },

    canTriggerScene: function (sceneId, gameState, opts) {
      opts = opts || {};
      var scene = this.getScene(sceneId);
      if (!scene) return { ok: false, reason: 'scene_not_found' };
      var ss = this.syncCutsceneFlags(gameState);

      if(TSG.Front&&!TSG.Front.eventAllowed(gameState,sceneId))return {ok:false,reason:'campaign_gate'};
      if (opts.force) return { ok: true, reason: '', scene: scene };

      // 严禁跨章复用：只要已记录 played_cutscene_<id> 或任一 lock_flag 已写入，立即拒绝
      if (ss.hasFlag('played_cutscene_' + scene.id)) {
        return { ok: false, reason: 'already_played' };
      }
      var locks = Array.isArray(scene.lock_flags) ? scene.lock_flags : [];
      for (var li = 0; li < locks.length; li++) {
        // 忽略公共结局锁外的其他共享锁？按需求全部 lock_flags 均不得重复触发
        if (ss.hasFlag(locks[li])) {
          return { ok: false, reason: 'locked:' + locks[li] };
        }
      }

      // 结局严格互斥保护
      if (scene.id === 'EV_11' && ss.hasFlag('if_score_met')) {
        return { ok: false, reason: 'if_score_met_excludes_hist_ending' };
      }
      if (scene.id === 'EV_12' && !ss.hasFlag('if_score_met')) {
        return { ok: false, reason: 'if_score_not_met' };
      }

      // 逐项校验 gate_flags
      var gates = Array.isArray(scene.gate_flags) ? scene.gate_flags : [];
      for (var gi = 0; gi < gates.length; gi++) {
        if (!ss.hasFlag(gates[gi])) {
          return { ok: false, reason: 'missing_gate:' + gates[gi] };
        }
      }

      // EV_02 额外双重确认（必须关羽、张飞均真正入队/结识）
      if (scene.id === 'EV_02') {
        if (!ss.hasFlag('recruited_guanyu') || !ss.hasFlag('recruited_zhangfei')) {
          return { ok: false, reason: 'missing_brothers' };
        }
      }

      return { ok: true, reason: '', scene: scene };
    },

    commitLockFlags: function (scene, gameState) {
      if (!scene || !gameState) return;
      var ss = getStoryState(gameState);
      var locks = Array.isArray(scene.lock_flags) ? scene.lock_flags : [];
      for (var i = 0; i < locks.length; i++) {
        ss.setFlag(locks[i], true);
      }
      ss.setFlag('played_cutscene_' + scene.id, true);
      if (scene.id === 'EV_02') {
        gameState.recruitedBrothers = gameState.recruitedBrothers || { zhangfei: true, guanyu: true, oathDone: false };
        gameState.recruitedBrothers.oathDone = true;
        ss.setFlag('a1_e01_prologue_done', true);
        ss.setFlag('a1_e02_guan_zhang_recruited', true);
        ss.markEventCompleted?.('A1_E02_REC_GUAN_ZHANG');
        ss.setFlag('played_event_A1_E02_REC_GUAN_ZHANG', true);
      }
      if (scene.id === 'EV_12') {
        ss.setFlag('if_route_unlocked', true);
        ss.setFlag('end_if_done', true);
      } else if (scene.id === 'EV_11') {
        ss.setFlag('end_hist_done', true);
      }
      gameState.storyState = ss.toPlain();
      if (TSG.Save && typeof TSG.Save.save === 'function') {
        try { TSG.Save.save('auto', gameState); } catch (e) {}
      }
    },

    applyCamera: function (camKey, instant) {
      var key = (camKey && CAMERA_PRESETS[camKey]) ? camKey : 'wide_city';
      var preset = CAMERA_PRESETS[key];
      this.camera = key;
      this.targetOffsetX = preset.offsetX || 0;
      this.targetScale = preset.scale || 1;
      if (instant) {
        this.camOffsetX = this.targetOffsetX;
        this.camScale = this.targetScale;
      }
      if (preset.flash) this.flashAlpha = preset.flash;
      if (preset.shake) {
        this.shakeMag = preset.shake;
        this.shakeTimer = 0.24;
      }
    },

    playScene: function (sceneId, gameState, opts) {
      opts = opts || {};
      var chk = this.canTriggerScene(sceneId, gameState, { force: !!opts.force });
      if (!chk.ok) return false;
      var scene = chk.scene;
      if (!Array.isArray(scene.beats) || scene.beats.length === 0) return false;

      this.active = true;
      this.currentScene = TSG.Front ? {...scene,beats:scene.beats.map(b=>{
        if(TSG.Front.canSpeak(gameState,b.speaker))return b;
        return {...b,speaker:'旁白',role:'narrator',text:'帐中传令，诸军各守本阵。'};
      })} : scene;
      if (TSG.Director && typeof TSG.Director.beginDialogue === 'function') {
        TSG.Director.beginDialogue('cutscene:' + sceneId);
      }
      // 标注仅作用于本次演出的副本，人物查找和剧情判定仍用原名。
      const courtesy={刘备:'玄德',关羽:'云长',张飞:'翼德',赵云:'子龙',诸葛亮:'孔明',简雍:'宪和',张辽:'文远',吕布:'奉先',曹操:'孟德',孙权:'仲谋',周瑜:'公瑾',袁绍:'本初',曹仁:'子孝',黄忠:'汉升',马超:'孟起',姜维:'伯约',魏延:'文长',庞统:'士元',徐庶:'元直',司马懿:'仲达',刘禅:'公嗣',鲁肃:'子敬',陆逊:'伯言',孙策:'伯符',孙坚:'文台',董卓:'仲颖',荀彧:'文若',郭嘉:'奉孝',张郃:'儁乂',法正:'孝直',邓艾:'士载',钟会:'士季'};
      for(const g of Object.values(TSG.ROSTER_EXT||{})){
        const zi=/^字([一-龥]{1,3})/.exec(g.courtesy||'');
        if(zi) courtesy[g.name]=zi[1];
      }
      const seen=new Set();
      this.currentScene={...this.currentScene,beats:this.currentScene.beats.map(b=>{
        const copy={...b};
        const introduce=name=>{
          if(!courtesy[name]||seen.has(name))return name;
          seen.add(name);
          copy.focusName ||= name;
          return name+'（'+courtesy[name]+'）';
        };
        copy.caption=introduce(b.speaker);
        copy.text=(b.text||'').replace(new RegExp(Object.keys(courtesy).join('|'),'g'),(name,i,t)=>t[i+name.length]==='（'?name:introduce(name));
        return copy;
      })};
      this.beatIdx = 0; this.letters=0;
      this.stateRef = gameState;
      this.onComplete = opts.onComplete || null;
      this.onBattleHandoff = opts.onBattleHandoff || null;
      this.forceMode = !!opts.force;
      this.elapsed = this.beatTime = 0;
      this.applyCamera(scene.beats[0].camera, true);
      if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('confirm');
      return true;
    },

    advance: function () {
      if (!this.isActive()) return false;
      if(TSG.Camp)TSG.Camp.read();
      var scene = this.currentScene;
      var beats = scene.beats || [];
      var hasHandoff = !!scene.battle_handoff;

      // 战斗衔接：倒数第二拍推进时，以最后一条 beat 作为开场对白直接切入战斗
      if (hasHandoff && this.beatIdx >= beats.length - 2 && beats.length >= 1) {
        var finalBeat = beats[beats.length - 1];
        var handoffId = scene.battle_handoff;
        var st = this.stateRef;
        var handoffCb = this.onBattleHandoff;
        var completeCb = this.onComplete;
        var isForced = this.forceMode;

        if (!isForced) this.commitLockFlags(scene, st);
        this.active = false;
        this.currentScene = null;
        this.beatIdx = 0; this.letters=0;
        if (TSG.Director && typeof TSG.Director.endDialogue === 'function') {
          TSG.Director.endDialogue('cutscene:'+scene.id);
        }
        this.onComplete = null;
        this.onBattleHandoff = null;
        this.forceMode = false;

        var openBeat = {
          speaker: finalBeat.speaker || '旁白',
          text: finalBeat.text || '',
          camera: finalBeat.camera || 'battle_intro',
          role: finalBeat.role || null,
          stage: 'on_battle_open',
        };
        var openMeta = {
          source: 'cutscene_handoff',
          sceneId: scene.id,
          battleHandoff: handoffId,
        };
        var battleOpts = {
          // P2-1: 保留 EV_05 既定直入开场对白行为；其余过场（如 EV_08 官渡）允许播放专属前序动画
          skipPrelude: scene.id === 'EV_05',
          openDialogue: [openBeat],
          openDialogueMeta: openMeta,
        };

        if (typeof handoffCb === 'function') {
          handoffCb(battleOpts, handoffId, openBeat, scene);
        } else {
          var mapInfo = BATTLE_HANDOFF_MAP[handoffId];
          if (mapInfo && TSG.TOWNS && TSG.TOWNS[mapInfo.townId] && TSG.Game && TSG.Game.startBattle) {
            var tw = TSG.TOWNS[mapInfo.townId];
            var foes = TSG.siegeRoster(tw, st || TSG.Game.state).map(function (entry) {
              return TSG.createGeneral(entry.id, entry.lv);
            });
            TSG.Game.startBattle(foes, Object.assign({
              isSiege: !!mapInfo.isSiege,
              townId: mapInfo.townId,
              bgType: mapInfo.bgType || 'siege',
              sceneSource: 'siege',
            }, battleOpts));
          } else if (typeof completeCb === 'function') {
            completeCb(scene);
          }
        }
        return false;
      }

      if (this.beatIdx < beats.length - 1) {
        this.beatIdx++; this.letters=this.beatTime=0;
        this.applyCamera(beats[this.beatIdx].camera, false);
        if (TSG.Audio && TSG.Audio.playSFX) TSG.Audio.playSFX('cursor');
        return true;
      }

      // 普通演出收尾：写入 lock_flags 并触发回调
      var doneScene = scene;
      var doneSt = this.stateRef;
      var doneCb = this.onComplete;
      var doneForced = this.forceMode;
      if (!doneForced) this.commitLockFlags(doneScene, doneSt);
      this.active = false;
      this.currentScene = null;
      this.beatIdx = 0; this.letters=0;
      this.onComplete = null;
      this.onBattleHandoff = null;
      this.forceMode = false;
      TSG.Director?.endDialogue?.('cutscene:'+doneScene.id);
      if (typeof doneCb === 'function') doneCb(doneScene);
      return false;
    },

    tryPlayBeforeSiege: function (town, gameState, launchFn) {
      if (!town || !town.id || !gameState) {
        if (typeof launchFn === 'function') launchFn({});
        return false;
      }
      var entry = PRE_SIEGE_SCENE_MAP[town.id];
      if (!entry) {
        if (typeof launchFn === 'function') launchFn({});
        return false;
      }
      if (entry.preFlag) {
        var ss = getStoryState(gameState);
        ss.setFlag(entry.preFlag, true);
        gameState.storyState = ss.toPlain();
      }
      if (this.canTriggerScene(entry.sceneId, gameState).ok) {
        return this.playScene(entry.sceneId, gameState, {
          onBattleHandoff: function (battleOpts) {
            if (typeof launchFn === 'function') launchFn(battleOpts);
          },
          onComplete: function () {
            if (typeof launchFn === 'function') launchFn({});
          },
        });
      }
      if (typeof launchFn === 'function') launchFn({});
      return false;
    },

    tryPlayAfterSiege: function (townId, gameState, afterFn) {
      if (!townId || !gameState) {
        if (typeof afterFn === 'function') afterFn();
        return false;
      }
      this.syncCutsceneFlags(gameState);
      var targetId = POST_SIEGE_SCENE_MAP[townId] || null;
      if (targetId && this.canTriggerScene(targetId, gameState).ok) {
        return this.playScene(targetId, gameState, { onComplete: afterFn });
      }
      // 五丈原只结束战役，剑阁抉择完成后才有最终路线。
      if (!TSG.Front && gameState.storyState.flags.if_gate_check && this.playEndingIfReady(gameState, afterFn)) return true;
      if (typeof afterFn === 'function') afterFn();
      return false;
    },

    resolveEndingScene: function (gameState) {
      var ss = this.syncCutsceneFlags(gameState);
      if (!ss.hasFlag('ev_10_done')) return null;
      if (ss.hasFlag('ending_reached')) return null;
      return ss.hasFlag('if_score_met') ? 'EV_12' : 'EV_11';
    },

    playEndingIfReady: function (gameState, onComplete) {
      var target = this.resolveEndingScene(gameState);
      if (!target) return false;
      return this.playScene(target, gameState, { onComplete: onComplete });
    },

    update: function (dt) {
      if (!this.isActive()) return;
      var sDt = Math.min(0.1, dt || 0.016);
      this.elapsed += sDt;
      this.beatTime=(this.beatTime||0)+sDt;
      var curBeatTxt = (this.getCurrentBeat() && this.getCurrentBeat().text) || '';
      this.letters = (typeof TSG.readLetters === 'function')
        ? TSG.readLetters(this.letters || 0, sDt, curBeatTxt)
        : Math.min(curBeatTxt.length, (this.letters || 0) + sDt * 13);
      var k = Math.min(1, sDt * 8);
      this.camOffsetX += (this.targetOffsetX - this.camOffsetX) * k;
      this.camScale += (this.targetScale - this.camScale) * k;
      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - sDt * 2.4);
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - sDt);
        if (this.shakeTimer <= 0) this.shakeMag = 0;
      }
    },

    skipScene: function () {
      if (!this.isActive() || !this.currentScene) return false;
      var beats = this.currentScene.beats || [];
      this.beatIdx = Math.max(0, beats.length - 1);
      this.letters = (beats[this.beatIdx] && beats[this.beatIdx].text) ? beats[this.beatIdx].text.length : 0;
      this.advance();
      return true;
    },

    readNext: function(){
      const size=this.getCurrentBeat()?.text?.length||0;
      if(this.letters<size)this.letters=size;
      else this.advance();
    },

    handleKey: function (action) {
      if (!this.isActive()) return false;
      if (action === 'confirm' || action === 'cancel') {
        if(action==='cancel')this.skipScene();else this.readNext();
        return true;
      }
      return true;
    },

    handleClick: function () {
      if (!this.isActive()) return false;
      this.readNext();
      return true;
    },

    render: function (ctx, W, H, ren) {
      if (!this.isActive() || !ren) return;
      var beat = this.getCurrentBeat();
      if (beat && typeof this.letters === 'number' && this.letters < (beat.text || '').length) {
        const era=beat.text.match(/^[^，。！？]{2,8}年/)?.[0]||'';
        beat = Object.assign({}, beat, { text: beat.text.slice(0, Math.max(era.length,Math.floor(this.letters))) });
      }
      if (!beat) return;
      var preset = CAMERA_PRESETS[this.camera] || CAMERA_PRESETS.wide_city;
      var t = TSG.Game?.state?.journey?.still?0:this.elapsed;

      ctx.save();
      if (!TSG.Game?.state?.journey?.still && this.shakeTimer > 0 && this.shakeMag > 0) {
        var reducedCsShake = !!(TSG.Game && TSG.Game.settings && TSG.Game.settings.reducedShake);
        if (TSG.BattleVFX && typeof TSG.BattleVFX.getShakeOffset === 'function') {
          var csShk = TSG.BattleVFX.getShakeOffset(this.shakeTimer * 1000, this.shakeMag >= 5, reducedCsShake);
          ctx.translate(Math.round(csShk.x), Math.round(csShk.y));
        } else if (!reducedCsShake) {
          ctx.translate(Math.round((Math.random() - 0.5) * this.shakeMag * 2), Math.round((Math.random() - 0.5) * this.shakeMag * 2));
        }
      }

      // 与战役舞台共用插画目录和资源缓存。
      ctx.save();
      var cgMeta = TSG.CutsceneIllust?.getForEvent(this.currentScene.id, this.beatIdx);
      var cgDrawn = cgMeta && TSG.Staging?.draw(ctx,ren,W,H,cgMeta.id,t,.24,true,this);
      if (!cgDrawn) {
        ctx.fillStyle = preset.tint || 'rgba(18, 16, 14, 0.78)';
        ctx.fillRect(-60, -40, W + 120, H + 80);
      }

      // 场景氛围粒子（纯程序化低饱和克制演出，无任何文字角标）
      const theme=cgDrawn?null:preset.theme;
      if (theme === 'orchard' || theme === 'cup') {
        for (var i = 0; i < 20; i++) {
          var px = ((i * 97 + Math.floor(t * 34)) % (W + 40)) - 20;
          var py = ((i * 67 + Math.floor(t * 42)) % (H - 160));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 168, 180, 0.62)' : 'rgba(232, 194, 200, 0.38)';
          ctx.fillRect(px, py, 5, 3);
        }
      } else if (theme === 'ruins' || theme === 'pass' || theme === 'camp') {
        for (var ei = 0; ei < 18; ei++) {
          var ex = ((ei * 83 + Math.floor(t * 18)) % (W + 20)) - 10;
          var ey = H - 180 - ((ei * 59 + Math.floor(t * 32)) % Math.max(120, H - 220));
          ctx.fillStyle = preset.theme === 'ruins' ? 'rgba(180, 172, 160, 0.35)' : 'rgba(232, 164, 78, 0.42)';
          ctx.fillRect(ex, ey, 3, 3);
        }
      } else if (theme === 'bridge') {
        ctx.fillStyle = 'rgba(140, 109, 50, 0.25)';
        ctx.fillRect(0, H / 2 + 12, W, 16);
      }
      ctx.restore();

      if (this.flashAlpha > 0.01) {
        ctx.fillStyle = 'rgba(255, 240, 210, ' + Math.min(0.85, this.flashAlpha) + ')';
        ctx.fillRect(0, 0, W, H);
      }

      // 说话人立绘（严禁显示「剧情事件」/ EV_xx / ACT_x 任何角标）
      var isNarrator = (!beat.speaker || beat.speaker === '旁白' || beat.role === 'narrator');
      var spGen = (!isNarrator && TSG.Assets && TSG.Assets.resolveSpeaker)
        ? TSG.Assets.resolveSpeaker(beat.speaker)
        : null;
      if (!isNarrator && !spGen && TSG.GENERALS) {
        var keys = Object.keys(TSG.GENERALS);
        for (var ki = 0; ki < keys.length; ki++) {
          if (TSG.GENERALS[keys[ki]] && TSG.GENERALS[keys[ki]].name === beat.speaker) {
            spGen = TSG.GENERALS[keys[ki]];
            break;
          }
        }
      }

      if(cgDrawn && this.currentScene.id==='EV_02'){
        for(let i=0;i<34;i++){
          const x=Math.round((i*173+t*28+18*Math.sin(t+i))%W);
          const y=Math.round((i*97+t*(19+i%9))%H);
          ctx.fillStyle=i%2?'#ffaab7':'#ffdfde';
          ctx.fillRect(x,y,4,3);
          ctx.fillRect(x+3,y-2,3,3);
        }
      }
      if(!cgDrawn && this.currentScene.id==='EV_02'){
        ctx.save();
        var sky=ctx.createLinearGradient(0,0,0,464);
        sky.addColorStop(0,'#71394a');sky.addColorStop(.58,'#f6bd8b');sky.addColorStop(1,'#614435');
        ctx.fillStyle=sky;ctx.fillRect(-100,-100,W+200,H+200);
        var block=function(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
        ctx.fillStyle='#ffe6a6';ctx.beginPath();ctx.arc(633,164,50,0,Math.PI*2);ctx.fill();
        for(var q=0;q<2;q++)for(var i=-20;i<185;i++){
          var y=230+q*42+14*Math.sin(i*.123+q)+24*Math.cos(i*.065-q);
          block(i*6,y,6,320,q?'#634b46':'#ae6557');
        }
        block(-100,334,W+200,280,'#50352f');
        for(var edge of [0,1]){
          ctx.save();if(edge){ctx.translate(W,0);ctx.scale(-1,1)}
          for(var i=0;i<48;i++){
            block(70+18*Math.sin(i*.13),50+i*7,58,10,'#35222a');
            block(86+i*7,186-i*3,11,22,'#412333');
          }
          for(var i=0;i<96;i++){
            var px=(i*133%442)-55,py=(i*73%125)-24+45*Math.cos(px/104);
            for(var row=-4;row<=4;row++){
              var span=5*Math.floor(Math.sqrt(24-row*row));
              block(px+28-span,py+row*5+15,2*span,5,row>2?'#853248':row>0?'#b64458':row>-3?'#d86572':'#ec9091');
            }
            for(var petal=0;petal<5;petal++){
              var fx=px+14+(petal*11+i*7)%33,fy=py+(petal*17+i*13)%24;
              block(fx,fy,6,6,'#f6a39b');block(fx+2,fy-2,3,10,'#ffb8ad');block(fx+2,fy+2,3,3,'#ffdf9b');
            }
          }
          ctx.restore();
        }
        var people=['guanyu','liubei','zhangfei'],focus=this.beatIdx;
        people.forEach(function(id,i){
          var u=TSG.GENERALS[id],active=u.name===beat.speaker,sz=active?164:138;
          var x=W/2+(i-1)*188-sz/2,y=323-sz;
          block(x-5,y-5,sz+10,sz+10,'#362126');block(x-2,y-2,sz+4,sz+4,active?'#ffda7e':'#ac7756');
          if(!TSG.Assets?.drawHDPortrait(ctx,id,x,y,sz,sz,{}))ren.drawPortrait(ctx,x,y,sz,u);
          if(!active&&focus>0&&beat.role!=='narrator')block(x,y,sz,sz,'#361b2945');
          ren.drawText(ctx,u.name,x+sz/2,330,'#ffe0a3',16,'center',true);
        });
        block(186,388,588,34,'#341f23');block(180,385,600,9,'#a36442');
        for(var i=-1;i<=1;i++){
          var bx=W/2+i*154,by=380-(this.camera==='close_cup'?Math.min(18,t*50):0);
          block(bx-13,by+3,26,5,'#cf8b58');
          for(var m=0;m<5;m++)block(bx-31+m*4,by-14+m*4,62-m*8,4,m<2?'#b8754e':'#6b3c2d');
          block(bx-34,by-17,68,6,'#e8b98b');block(bx-26,by-17,52,3,'#873e24');
        }
        for(var i=0;i<48;i++)block((i*97+t*36)%W,(i*61+t*42)%410,6,3,i%2?'#fcd1ba':'#e58190');
        ctx.restore();
      }else if(this.currentScene.id==='EV_05'&&(this.beatIdx===2||this.beatIdx===3)){
        const hero=this.beatIdx===2?'俞涉':'潘凤';
        const still=TSG.Game?.state?.journey?.still;
        const tick=still ? .8:Math.min(1,(this.beatTime||0)/1.55);
        const rush=Math.min(1,tick*2),fall=Math.max(0,tick*2-1);
        ren.drawClash?.(ctx,hero,'华雄',this.beatTime,still);
        ctx.save();
        ctx.globalAlpha=1-.8*fall;
        ren.drawBattleUnit?.(ctx,Math.round(248+174*rush-92*fall),290+Math.floor(fall*33),
          {...TSG.GENERALS.jingbing,name:hero},'ally',{advancing:tick<.5,hurt:tick>.5,hitFlash:tick>.5&&tick<.62});
        ctx.restore();
        ren.drawBattleUnit?.(ctx,Math.round(W-248-174*rush),290,TSG.GENERALS.huaxiong,'enemy',{attacking:tick>.35&&tick<.7});
        if(tick>.45&&tick<.7){
          ctx.fillStyle='#ffeba7';
          for(let p=0;p<14;p++)ctx.fillRect(W/2-42+p*6,328-p*6,10,4);
        }
      }else if(this.currentScene.id==='EV_04'&&this.beatIdx<=3){
        const [stage,year,place]=[['广宗之后','中平元年','冀州'],['京师之乱','中平六年','洛阳'],['董卓擅权','中平六年','北邙'],['关东举兵','初平元年','酸枣大营']][this.beatIdx];
        ren.drawBox(ctx,W/2-244,118,488,176);
        ren.drawGoldFrame(ctx,W/2-244,118,488,176);
        ren.drawText(ctx,stage,W/2,154,'#ffda85',40,'center',true);
        ctx.fillStyle='#9c3223';ctx.fillRect(W/2-112,220,98,34);
        ctx.strokeStyle='#e3b86c';ctx.strokeRect(W/2-109.5,222.5,93,29);
        ren.drawText(ctx,year,W/2-63,227,'#fff1d2',20,'center',true);
        ren.drawText(ctx,place,W/2+63,227,'#e6dec8',20,'center');
      }

      if(this.camera==='battle_intro' && spGen && beat.role==='enemy'){
        ren.drawClash?.(ctx,'先锋',spGen.name,t,TSG.Game?.state?.journey?.still);
      }

      // 舞台半身立绘调度（实装 preset.portraitSide：left / right / center）
      if (!isNarrator && spGen && this.currentScene.id !== 'EV_02' && preset.portraitSide && preset.portraitSide !== 'none') {
        var stSize = 152;
        var stX = preset.portraitSide === 'left' ? 76
          : (preset.portraitSide === 'right' ? (W - 76 - stSize) : Math.round((W - stSize) / 2));
        var stY = Math.round(H - 162 - stSize - 12);
        const previous=this.currentScene.beats[this.beatIdx-1];
        const listener=previous?.speaker&&TSG.Assets?.resolveSpeaker?.(previous.speaker);
        if(listener&&listener.id!==spGen.id&&preset.portraitSide!=='center'){
          TSG.Staging.portrait(ctx,ren,listener,W-stX-stSize,stY,stSize,'',1,false);
        }
        TSG.Staging.portrait(ctx,ren,spGen,stX,stY,stSize,this.getCurrentBeat().text,this.beatTime);
      }

      // 右上角轻量「跳过本段」胶囊按钮
      var skW = 112, skH = 42, skX = W - skW - 20, skY = 16;
      ctx.fillStyle = 'rgba(20, 16, 12, 0.76)';
      ctx.fillRect(skX, skY, skW, skH);
      ctx.strokeStyle = '#8C6D32';
      ctx.lineWidth = 1;
      ctx.strokeRect(skX + 0.5, skY + 0.5, skW - 1, skH - 1);
      ren.drawText(ctx, '跳过本段 ⏭', skX + skW / 2, skY + 12, '#E6DEC8', 15, 'center', false);
      if (TSG.UIHitbox) {
        var selfCp = this;
        TSG.UIHitbox.register('cutscene_skip_btn', skX, skY, skW, skH, function () {
          selfCp.skipScene();
        });
      }

      // 底部对白框（直接渲染 speaker + text，零角标）
      var boxX = 24;
      var boxY = H - 162;
      var boxW = W - 48;
      var boxH = 140;
      const subject=isNarrator&&beat.focusName?TSG.Assets?.resolveSpeaker?.(beat.focusName):null;
      const showPortrait=subject||(!isNarrator&&spGen&&(!preset.portraitSide||preset.portraitSide==='none'||this.currentScene.id==='EV_02'&&cgDrawn));
      ren.dialogueFrame(ctx,boxX,boxY,boxW,boxH,isNarrator?'':beat.caption||beat.speaker,showPortrait?96:0);

      var tx = boxX + 26;
      var maxW = boxW - 52;
      if (isNarrator) {
        if(subject){
          TSG.Staging.portrait(ctx,ren,subject,boxX+18,boxY+20,96,this.getCurrentBeat().text,this.beatTime);
          tx+=106;maxW-=106;
        }
        if (ren.drawWrappedText) {
          ren.drawWrappedText(ctx, beat.text || '', tx, boxY + 25, maxW-14, 26, '#e6dec8', 18, false);
        } else {
          ren.drawText(ctx, beat.text || '', tx, boxY + 42, '#e6dec8', 18, 'left', false);
        }
      } else {
        if (showPortrait) {
          TSG.Staging.portrait(ctx,ren,spGen,boxX+18,boxY+20,96,this.getCurrentBeat().text,this.beatTime);
          tx = boxX + 132;
          maxW = boxW - 158;
        }
        if (ren.drawWrappedText) {
          ren.drawWrappedText(ctx,beat.text||'',tx,boxY+27,maxW-15,25,'#e6dec8',17,false);
        } else {
          ren.drawText(ctx, beat.text || '', tx, boxY + 56, '#e6dec8', 17, 'left', false);
        }
      }

      ren.pageArrow(ctx,boxX+boxW-28,boxY+boxH-30);
      ctx.restore();
    },
  };

  TSG.CutscenePlayer = CP;
})();
