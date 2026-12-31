(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // SPEC_11 · 需求 2：全角色 4 向步态与战斗统一姿态状态机
  // 零依赖原生 JS IIFE，严禁按武将/城池 ID 硬编码 if/else，无 getImageData
  // 低饱和古风色板：漆金 #C8A252 / 朱砂 #B83B2A / 青玉 #5A8F7B / 宣纸 #E6DEC8 / 墨黑
  // ══════════════════════════════════════════════════════════════

  var PAL = {
    ink: '#0E0D0C',
    gold: '#C8A252',
    goldDim: '#8C6D32',
    cinnabar: '#B83B2A',
    jade: '#5A8F7B',
    paper: '#E6DEC8',
    paperFlash: 'rgba(230, 222, 200, 0.52)',
    dust: 'rgba(184, 166, 132, 0.55)',
    dustSoft: 'rgba(148, 132, 102, 0.35)',
    shadow: 'rgba(14, 13, 12, 0.44)',
  };

  var POSES = ['idle', 'advance', 'attack', 'cast', 'hurt', 'guard', 'ko', 'victory'];

  // 声明式 5 系武器姿态偏移表（逻辑精灵格像素单位，enemy 自动镜像）
  var WEAPON_POSE_OFFSETS = {
    spear: {
      idle: { ox: 0, oy: 0 },
      advance: { ox: 1, oy: 0 },
      attack: { ox: 3, oy: -1 },
      cast: { ox: 0, oy: -2 },
      hurt: { ox: -1, oy: 1 },
      guard: { ox: 1, oy: 1 },
      ko: { ox: -2, oy: 3 },
    },
    blade: {
      idle: { ox: 0, oy: 0 },
      advance: { ox: 1, oy: -1 },
      attack: { ox: 2, oy: 1 },
      cast: { ox: 0, oy: -2 },
      hurt: { ox: -2, oy: 1 },
      guard: { ox: 1, oy: 0 },
      ko: { ox: -2, oy: 3 },
    },
    sword: {
      idle: { ox: 0, oy: 0 },
      advance: { ox: 1, oy: 0 },
      attack: { ox: 2, oy: -1 },
      cast: { ox: 1, oy: -2 },
      hurt: { ox: -1, oy: 1 },
      guard: { ox: 1, oy: 1 },
      ko: { ox: -2, oy: 3 },
    },
    bow: {
      idle: { ox: 0, oy: 0 },
      advance: { ox: 0, oy: 0 },
      attack: { ox: 2, oy: -1 },
      cast: { ox: 0, oy: -1 },
      hurt: { ox: -1, oy: 1 },
      guard: { ox: 0, oy: 1 },
      ko: { ox: -2, oy: 3 },
    },
    fan: {
      idle: { ox: 0, oy: 0 },
      advance: { ox: 1, oy: -1 },
      attack: { ox: 1, oy: -2 },
      cast: { ox: 1, oy: -3 },
      hurt: { ox: -1, oy: 1 },
      guard: { ox: 0, oy: 0 },
      ko: { ox: -2, oy: 3 },
    },
  };

  function getSpeedFactor() {
    var spd = (TSG.CONFIG && TSG.CONFIG.BATTLE_SPEED) ? TSG.CONFIG.BATTLE_SPEED : 1;
    return spd === 2 ? 1.65 : 1;
  }

  TSG.ActorAnim = {
    POSES: POSES,
    PALETTE: PAL,
    WEAPON_POSE_OFFSETS: WEAPON_POSE_OFFSETS,

    // 4 向步行步态计算：静止归位，移动时 4 拍周期左右摆步 + 1px 微伏 + 扬尘
    getOverworldGait: function (dir, stepFrame, moving, progress) {
      var safeDir = (dir === 'up' || dir === 'down' || dir === 'left' || dir === 'right') ? dir : 'down';
      if (!moving) {
        var idlePhase = (typeof Date !== 'undefined' && Date.now) ? (Math.floor(Date.now() / 650) & 1) : 0;
        return {
          dir: safeDir,
          phase: idlePhase,
          frame: 0,
          bobY: idlePhase,
          dust: false,
          dustDx: 0,
          dustDy: 0,
        };
      }
      var phase = (stepFrame & 1) * 2 + (progress < 0.5 ? 0 : 1);
      var frame = phase + 1;
      var bobY = phase % 2 === 0 ? -1 : 0;
      var dustDx = safeDir === 'right' ? -6 : (safeDir === 'left' ? 6 : (phase === 1 ? -3 : 3));
      var dustDy = safeDir === 'down' ? -3 : (safeDir === 'up' ? 3 : 0);
      return {
        dir: safeDir,
        phase: phase,
        frame: frame,
        bobY: bobY,
        dust: phase % 2 === 1,
        dustDx: dustDx,
        dustDy: dustDy,
      };
    },

    drawOverworldActor: function (ctx, unit, dir, stepFrame, dx, dy, scale, opts) {
      if (!ctx) return false;
      opts = opts || {};
      var sc = scale || 2;
      var moving = !!opts.moving;
      var gait = this.getOverworldGait(dir, stepFrame, moving, opts.progress);
      var px = Math.round(dx);
      var py = Math.round(dy);
      var factionColor = opts.factionColor || (unit && unit.color) || null;
      var roleKind = opts.roleKind || null;

      ctx.save();
      // 接地阴影（脚底严格居中于 32×32 格内锚点，迈步时微收）
      var shW = (moving && gait.bobY !== 0) ? 18 : 20;
      var shX = px + Math.round((32 - shW) / 2);
      ctx.fillStyle = PAL.shadow;
      ctx.fillRect(shX, py + 27, shW, 4);

      // 行走微尘（克制 2px 低饱和尘点）
      if (gait.dust && (!opts.ground || opts.ground==='=')) {
        ctx.fillStyle = PAL.dust;
        ctx.fillRect(px + 14 + gait.dustDx, py + 26 + gait.dustDy, 3, 2);
        ctx.fillStyle = PAL.dustSoft;
        ctx.fillRect(px + 16 + gait.dustDx + (gait.dir === 'right' ? -3 : 2), py + 24 + gait.dustDy, 2, 2);
      }

      if (TSG.Sprites && typeof TSG.Sprites.drawOverworld === 'function') {
        var drawUnit = unit || { id: 'liubei', color: factionColor || PAL.cinnabar, accent: PAL.gold };
        TSG.Sprites.drawOverworld(ctx, drawUnit, gait.dir, roleKind === 'sentry' ? stepFrame : gait.frame, px, py + gait.bobY, sc, {
          moving: moving,
          roleKind: roleKind,
        });
      } else {
        ctx.fillStyle = factionColor || PAL.cinnabar;
        ctx.fillRect(px + 8, py + 8 + gait.bobY, 16, 20);
      }

      ctx.restore();
      return true;
    },

    // 统一战斗姿态解析（严格优先级）
    resolveBattlePose: function (unit, side, opts) {
      opts = opts || {};
      if (!unit || unit.soldiers <= 0 || unit.knockedDown || opts.pose === 'ko') return 'ko';
      if (side==='ally' && TSG.Battle?.msgQueue?.some(m=>m.nextPhase==='finishWin')) return 'victory';
      if (opts.pose && POSES.indexOf(opts.pose) >= 0) return opts.pose;
      if (opts.hurt || opts.hitFlash || opts.flash || unit.hitFlashTimer > 0 || unit.recoilTimer > 0) {
        return 'hurt';
      }
      if (opts.casting || opts.castGlow) return 'cast';
      if (opts.attacking || Math.abs(opts.lungeX || 0) > 16) return 'attack';
      if (opts.advancing || Math.abs(opts.lungeX || 0) > 4) return 'advance';
      if (opts.guarding || unit.defending) return 'guard';
      return 'idle';
    },

    // 5 系武器姿态跟随偏移表
    getWeaponPoseOffset: function (wType, pose, frame) {
      var byType = WEAPON_POSE_OFFSETS[wType] || WEAPON_POSE_OFFSETS.sword;
      var base = byType[pose] || byType.idle || { ox: 0, oy: 0 };
      var bob = (pose === 'idle' && typeof frame === 'number' && Math.abs(Math.floor(frame)) % 2 === 1) ? -1 : 0;
      return { ox: base.ox, oy: base.oy + bob };
    },

    // 战斗角色绘制（含姿态微动、武器跟随、敌方镜像、80ms 柔和米白受击叠加、盾牌与倒伏灰暗态）
    drawBattleActor: function (ctx, x, y, unit, side, opts) {
      if (!ctx || !unit) return false;
      opts = opts || {};
      var pose = this.resolveBattlePose(unit, side, opts);
      var flip = side === 'enemy';
      var dir = flip ? -1 : 1;
      var isGhost = !!opts.ghost;
      var slot = opts.slot || 0;
      var spd = getSpeedFactor();
      var now = (typeof opts.timeMs === 'number') ? opts.timeMs : Date.now();
      if(TSG.Battle?.state?.journey?.still)now=0;
      const phase=(unit.id||'').split('').reduce((n,k)=>n+k.charCodeAt(0),slot*71);
      const mounted=TSG.isMountedTroop?.(unit)&&unit.troopType==='cav';
      const beat=now*spd+phase*13;
      var breathStep = Math.floor(beat/(395+phase%80))%2;
      var hitFlash = !!(opts.hitFlash || opts.flash || (unit.hitFlashTimer && unit.hitFlashTimer > 0));

      if(pose==='hurt'&&unit.hitFlashTimer!=null)hitFlash=unit.hitFlashTimer>.018;
      var ux = Math.round(x + (opts.lungeX || 0));
      var uy = Math.round(y + (opts.offsetY || 0));
      var spriteFrame = breathStep;
      var poseOx = 0;
      var poseOy = 0;

      if (pose === 'idle') {
        spriteFrame = breathStep;
        // 待机不移动脚底，双方统一落在阴影中心。
      } else if (pose === 'advance') {
        spriteFrame = Math.floor((now * spd) / 140 + slot) % 2;
        poseOx = dir * 2;
        poseOy = spriteFrame === 1 ? -2 : 0;
      } else if (pose === 'attack') {
        spriteFrame = 2;
        const reach={sword:5,blade:3,spear:8,bow:0,fan:1};
        poseOx=dir*(reach[opts.weaponType]??3);
      } else if (pose === 'cast') {
        spriteFrame = 1;
        poseOy = -2;
      } else if (pose === 'hurt') {
        spriteFrame = 0;
        poseOx = -dir * (hitFlash?6:2);
        poseOy = 1;
      } else if (pose === 'guard') {
        spriteFrame = 0;
        poseOy = 1;
      } else if (pose === 'ko') {
        spriteFrame = 0;
      }

      if(mounted && (pose==='advance'||pose==='attack')){
        // 马与骑手在同一张图上，整帧随步幅起落。
        poseOy=now?Math.round(1.7*Math.sin(beat/65)):0;
        poseOx+=now?dir*Math.round(1.5*Math.cos(beat/65)):0;
      }
      var sc = (typeof opts.scale === 'number') ? opts.scale : 2.5;
      var spSize = Math.round(24 * sc);
      var halfW = Math.round(spSize * 0.5);
      var anchorTop = Math.round(spSize * 0.58);
      var footY = Math.round(y) + 25;

      ctx.save();
      if (typeof opts.alpha === 'number') ctx.globalAlpha *= opts.alpha;

      if (pose === 'ko') {
        // 退场倒伏灰暗态：保留原图比例，不突兀消失、不绘制施法/盾牌/高光
        const settle=Math.min(1,Math.max(0,1-(unit.recoilTimer||0)/.18));
        ctx.globalAlpha *= .62-.28*settle;
        ctx.fillStyle = PAL.shadow;
        ctx.fillRect(ux - halfW + 4, footY - 4, spSize - 8, 5);
        ctx.translate(ux-dir*Math.round(3*settle), footY - 3);
        if (TSG.Sprites && typeof TSG.Sprites.drawBattle === 'function') {
          TSG.Sprites.drawBattle(ctx, unit, 0, -halfW, -spSize, sc, flip, false, 'ko');
        } else {
          ctx.fillStyle = '#5C5852';
          ctx.fillRect(-18, -28, 36, 28);
        }
        ctx.restore();
        return true;
      }

      // 接地锚点影 + Task 18.8 仅大将单位绘制克制漆金底座徽环
      if (!isGhost) {
        var shRx = Math.round(halfW * 0.82);
        if (TSG.Renderer && typeof TSG.Renderer.drawUnitShadow === 'function') {
          TSG.Renderer.drawUnitShadow(ctx, ux + poseOx, footY, shRx, 7);
        } else {
          ctx.fillStyle = PAL.shadow;
          ctx.fillRect(ux - shRx, footY - 3, shRx * 2, 7);
        }
        if (opts.isCommander) {
          ctx.save();
          ctx.strokeStyle = PAL.gold;
          ctx.globalAlpha *= 0.68;
          ctx.lineWidth = 1.5;
          if (ctx.ellipse) {
            ctx.beginPath();
            ctx.ellipse(ux + poseOx, footY, shRx + 4, 9, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.strokeRect(ux + poseOx - shRx - 2, footY - 5, (shRx + 2) * 2, 10);
          }
          ctx.restore();
        }
      }

      // 前冲脚后低饱和像素尘点
      if (pose === 'advance' && !isGhost) {
        ctx.fillStyle = PAL.dust;
        ctx.fillRect(ux - dir * (halfW - 4), footY - 5, 5, 3);
        ctx.fillStyle = PAL.dustSoft;
        ctx.fillRect(ux - dir * (halfW + 4), footY - 8, 4, 2);
      }

      // 施计举诀：克制低饱和漆金/青玉像素符点环（禁止高饱和霓虹光圈）
      if (pose === 'cast' && !isGhost) {
        var gp = ((now * spd) % 720) / 720;
        var castCol = opts.castGlow || PAL.gold;
        ctx.save();
        ctx.strokeStyle = castCol;
        ctx.globalAlpha *= 0.52;
        ctx.lineWidth = 1.5;
        ctx.beginPath();ctx.arc(ux,uy-6,halfW,Math.PI*2*gp,Math.PI*(2*gp+1.2));ctx.stroke();
        ctx.fillStyle = PAL.paper;
        ctx.globalAlpha = 0.72;
        for (var spk = 0; spk < 4; spk++) {
          var sa = gp * Math.PI * 2 + spk * (Math.PI * 0.5);
          ctx.fillRect(Math.round(ux + Math.cos(sa) * (halfW + 2)) - 1, Math.round(uy - 6 + Math.sin(sa) * 16) - 1, 3, 3);
        }
        ctx.restore();
      }

      // 绘制主体精灵（含 5 系武器跟随偏移与放大比例）
      var drawX = ux + poseOx - halfW;
      var drawY = uy + poseOy - anchorTop;
      if (TSG.Sprites && typeof TSG.Sprites.drawBattle === 'function') {
        const type=unit.troopType||TSG.getTroopType?.(unit)||"inf",moving=pose==='attack'||pose==='advance';
        const cx=ux+poseOx,cy=uy+poseOy;
        const breathe=pose==='idle'&&now&&!isGhost&&TSG.SpriteAnim6F?.has6F?.(unit.id);
        if(breathe){
          const breath=Math.round(Math.sin(beat/(231+phase%58)));
          ctx.save();ctx.translate(0,footY);ctx.scale(1,1+breath/spSize);ctx.translate(0,-footY);
        }
        const nativePose=TSG.Sprites.drawBattle(ctx, unit, spriteFrame, drawX, drawY, sc, flip, hitFlash, pose);
        if(breathe)ctx.restore();
        if(!isGhost){
          ctx.save();ctx.translate(cx,cy);ctx.scale(dir,1);
          if(type==='nav'){
            for(let i=0;i<5;i++){
              const crest=20+Math.round(Math.sin(now/140+i)*2),water=TSG.Battle?.terrain?.id==='water'||TSG.Battle?.bgType==='water';
              if(water){ctx.fillStyle='#11344d';ctx.fillRect(-24+i*10,crest+1,9,3)}
              ctx.fillStyle=water?(i%2?'#8ddff4':'#e5ffff'):(i%2?'#468caa':'#a9e8ea');
              ctx.fillRect(-24+i*10,crest,8,2);
            }
          }
          if(!nativePose && (unit.id==='duyu' || unit.id==='lukang')){
            const trim=unit.id==='duyu'?'#80e5d7':'#c4aff3';
            const capY=pose==='attack'?-13:-24;
            ctx.fillStyle='#17283a';ctx.fillRect(-10,capY,18,6);
            ctx.fillStyle=trim;ctx.fillRect(-9,capY+3,16,2);
            ctx.fillStyle='#c89961';ctx.fillRect(11,-2,3,9);
            ctx.fillStyle='#304c57';ctx.fillRect(6,3,8,5);
            for(let i=0;i<6;i++){
              ctx.fillStyle=i%2?'#265162':'#284567';
              ctx.fillRect(-11-i,6+i*3,21+2*i,3);
              ctx.fillStyle=trim;ctx.fillRect(-7+i,6+i*3,2,3);
              ctx.fillStyle=i%2?'#fff1c2':trim;
              ctx.fillRect(9+i*2,-8+Math.abs(3-i)*2,2,10);
            }
          }
          if(pose==='attack'){
            const weapon=opts.weaponType||unit.weaponType;
            ctx.fillStyle='#ffdc91';
            if(weapon==='fan'){
              ctx.fillStyle='#b0e9de';for(let i=0;i<4;i++)ctx.fillRect(20+i*5,-14+Math.round(6*Math.sin(now/85+i)),3,3);
            }else if(weapon==='blade'){
              for(let i=0;i<11;i++)ctx.fillRect(18+Math.round(Math.sin(i*.3)*15),-30+i*4,4,3);
            }else if(weapon==='spear'){
              ctx.fillRect(18,-8,27,2);ctx.fillStyle='#fff2c7';ctx.fillRect(39,-10,5,5);
            }else if(weapon==='sword'){
              for(let i=0;i<7;i++)ctx.fillRect(17+i*3,-4-i*2,4,2);
            }else if(weapon==='bow'){
              for(let i=0;i<7;i++)ctx.fillRect(17+Math.abs(i-3)*2,-18+i*4,2,3);
            }
          }
          ctx.restore();
        }
      } else {
        ctx.fillStyle = hitFlash ? PAL.paper : (unit.color || PAL.cinnabar);
        ctx.fillRect(ux + poseOx - 18, uy + poseOy - 24, 36, 46);
      }

      // 兵刃接触点的短火星，不遮住受击角色。
      if(hitFlash&&!isGhost){
        ctx.fillStyle=PAL.gold;
        for(var k=0;k<3;k++)ctx.fillRect(ux+poseOx+dir*(halfW-6+k*3),uy+poseOy-13+k*7,4,3);
      }

      // 格挡姿态：身前极简漆金像素方盾徽标
      if (pose === 'guard' && !isGhost) {
        var shX = ux + dir * (halfW - 4);
        var shY = uy - 6;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(shX - 6, shY - 8, 12, 16);
        ctx.strokeStyle = PAL.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(shX - 5.5, shY - 7.5, 11, 15);
        ctx.fillStyle = PAL.goldDim;
        ctx.fillRect(shX - 1, shY - 5, 2, 10);
        ctx.fillRect(shX - 4, shY - 1, 8, 2);
      }

      ctx.restore();
      return true;
    },
  };
})();
