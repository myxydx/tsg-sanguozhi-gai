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

  var POSES = ['idle', 'advance', 'attack', 'cast', 'hurt', 'guard', 'ko'];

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

  function resolveTroopType(unit, opts) {
    if (opts && opts.troopType) return opts.troopType;
    if (unit && unit.troopType) return unit.troopType;
    if (unit && typeof TSG.getTroopType === 'function') return TSG.getTroopType(unit);
    return 'inf';
  }

  function drawOverworldTroopAccent(ctx, px, py, dir, troopType, factionColor, gaitBob) {
    var by = Math.round(py + gaitBob);
    var bx = Math.round(px);
    // 阵营肩带微点（区分所属势力而不喧宾夺主）
    if (factionColor) {
      ctx.fillStyle = factionColor;
      if (dir === 'left') ctx.fillRect(bx + 19, by + 13, 3, 2);
      else if (dir === 'right') ctx.fillRect(bx + 10, by + 13, 3, 2);
      else ctx.fillRect(bx + 10, by + 14, 3, 2);
    }
    // 声明式兵种轮廓微特征（骑/弓/策/盾/水）
    if (troopType === 'cav') {
      // 骑兵：下缘鞍马蹄影与马尾短撇
      ctx.fillStyle = '#4A392A';
      ctx.fillRect(bx + 8, by + 23, 16, 4);
      ctx.fillStyle = PAL.goldDim;
      ctx.fillRect(bx + 9, by + 22, 14, 2);
      if (dir === 'left') ctx.fillRect(bx + 23, by + 21, 3, 3);
      else if (dir === 'right') ctx.fillRect(bx + 6, by + 21, 3, 3);
    } else if (troopType === 'arc') {
      // 弓兵：背箭翎
      ctx.fillStyle = PAL.goldDim;
      var ax = (dir === 'left') ? bx + 20 : bx + 9;
      ctx.fillRect(ax, by + 7, 2, 7);
      ctx.fillStyle = PAL.paper;
      ctx.fillRect(ax, by + 6, 2, 2);
    } else if (troopType === 'strat') {
      // 策士：羽扇/玉冠点缀
      ctx.fillStyle = PAL.jade;
      ctx.fillRect(bx + 15, by + 3, 2, 3);
      ctx.fillStyle = PAL.paper;
      if (dir === 'left') ctx.fillRect(bx + 7, by + 14, 3, 4);
      else ctx.fillRect(bx + 22, by + 14, 3, 4);
    } else if (troopType === 'shield') {
      // 盾兵：侧挂漆金暗盾
      var sx = (dir === 'left') ? bx + 6 : bx + 21;
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(sx, by + 13, 5, 8);
      ctx.fillStyle = PAL.goldDim;
      ctx.fillRect(sx + 1, by + 14, 3, 6);
    }
  }

  TSG.ActorAnim = {
    POSES: POSES,
    PALETTE: PAL,
    WEAPON_POSE_OFFSETS: WEAPON_POSE_OFFSETS,

    // 4 向步行步态计算：静止归位，移动时 4 拍周期左右摆步 + 1px 微伏 + 扬尘
    getOverworldGait: function (dir, stepFrame, moving, timeMs) {
      var safeDir = (dir === 'up' || dir === 'down' || dir === 'left' || dir === 'right') ? dir : 'down';
      if (!moving) {
        return {
          dir: safeDir,
          phase: 0,
          frame: 0,
          bobY: 0,
          dust: false,
          dustDx: 0,
          dustDy: 0,
        };
      }
      var phase = Math.abs(Math.floor(stepFrame || 0)) % 4;
      var frame = (phase === 1 || phase === 3) ? 1 : 0;
      var bobY = (phase === 1 || phase === 3) ? -1 : 0;
      var dustDx = safeDir === 'right' ? -6 : (safeDir === 'left' ? 6 : (phase === 1 ? -3 : 3));
      var dustDy = safeDir === 'down' ? -3 : (safeDir === 'up' ? 3 : 0);
      return {
        dir: safeDir,
        phase: phase,
        frame: frame,
        bobY: bobY,
        dust: (phase === 1 || phase === 3) || ((timeMs || 0) % 400 < 120),
        dustDx: dustDx,
        dustDy: dustDy,
      };
    },

    drawOverworldActor: function (ctx, unit, dir, stepFrame, dx, dy, scale, opts) {
      if (!ctx) return false;
      opts = opts || {};
      var sc = scale || 2;
      var moving = !!opts.moving;
      var gait = this.getOverworldGait(dir, stepFrame, moving, opts.timeMs);
      var px = Math.round(dx);
      var py = Math.round(dy);
      var factionColor = opts.factionColor || (unit && unit.color) || null;
      var troopType = resolveTroopType(unit, opts);
      var roleKind = opts.roleKind || null;
      var isNpcRole = (roleKind === 'elder' || roleKind === 'info' || roleKind === 'guard' || roleKind === 'hint' || roleKind === 'roster_local');
      var spec = (TSG.Sprites && typeof TSG.Sprites.getOverworldSpriteSpec === 'function')
        ? TSG.Sprites.getOverworldSpriteSpec(unit)
        : null;
      var usingHd2f = !!(spec && spec.hasCustom2f && !isNpcRole);

      ctx.save();
      // 接地阴影（脚底严格居中于 32×32 格内锚点，迈步时微收）
      var shW = (moving && gait.frame === 1) ? 18 : 20;
      var shX = px + Math.round((32 - shW) / 2);
      ctx.fillStyle = PAL.shadow;
      ctx.fillRect(shX, py + 27, shW, 4);

      // 行走微尘（克制 2px 低饱和尘点）
      if (gait.dust) {
        ctx.fillStyle = PAL.dust;
        ctx.fillRect(px + 14 + gait.dustDx, py + 26 + gait.dustDy, 3, 2);
        ctx.fillStyle = PAL.dustSoft;
        ctx.fillRect(px + 16 + gait.dustDx + (gait.dir === 'right' ? -3 : 2), py + 24 + gait.dustDy, 2, 2);
      }

      if (TSG.Sprites && typeof TSG.Sprites.drawOverworld === 'function') {
        var drawUnit = unit || { id: 'liubei', color: factionColor || PAL.cinnabar, accent: PAL.gold };
        TSG.Sprites.drawOverworld(ctx, drawUnit, gait.dir, gait.frame, px, py + gait.bobY, sc, {
          moving: moving,
          roleKind: roleKind,
        });
      } else {
        ctx.fillStyle = factionColor || PAL.cinnabar;
        ctx.fillRect(px + 8, py + 8 + gait.bobY, 16, 20);
      }

      // 仅在非高精 2f 且非城内居民时绘制克制的兵种特征点缀，避免方块遮盖高精精灵
      if (!usingHd2f && !isNpcRole) {
        drawOverworldTroopAccent(ctx, px, py, gait.dir, troopType, factionColor, gait.bobY);
      }
      ctx.restore();
      return true;
    },

    // 统一战斗姿态解析（严格优先级）
    resolveBattlePose: function (unit, side, opts) {
      opts = opts || {};
      if (!unit || unit.soldiers <= 0 || opts.pose === 'ko') return 'ko';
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

    // 战斗角色绘制（含 7 态微动、武器跟随、敌方镜像、80ms 柔和米白受击叠加、盾牌与倒伏灰暗态）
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
      var breathStep = Math.floor((now * spd) / 360 + slot) % 2;
      var hitFlash = !!(opts.hitFlash || opts.flash || (unit.hitFlashTimer && unit.hitFlashTimer > 0));

      var ux = Math.round(x + (opts.lungeX || 0));
      var uy = Math.round(y + (opts.offsetY || 0));
      var spriteFrame = breathStep;
      var poseOx = 0;
      var poseOy = 0;

      if (pose === 'idle') {
        spriteFrame = breathStep;
        poseOy = breathStep === 1 ? -1 : 0;
      } else if (pose === 'advance') {
        spriteFrame = Math.floor((now * spd) / 140 + slot) % 2;
        poseOx = dir * 2;
        poseOy = spriteFrame === 1 ? -2 : 0;
      } else if (pose === 'attack') {
        spriteFrame = 2;
        poseOx = dir * 3;
      } else if (pose === 'cast') {
        spriteFrame = 1;
        poseOy = -2;
      } else if (pose === 'hurt') {
        spriteFrame = 0;
        poseOx = -dir * 3;
        poseOy = 1;
      } else if (pose === 'guard') {
        spriteFrame = 0;
        poseOy = 1;
      } else if (pose === 'ko') {
        spriteFrame = 0;
      }

      var isBossScale = !!(unit && (unit.id === 'zhangjiao' || unit.id === 'lvbu' || unit.id === 'dongzhuo' ||
        unit.id === 'zhouyu' || unit.id === 'simayi' || unit.id === 'simayan' || unit.id === 'caocao'));
      var sc = (typeof opts.scale === 'number') ? opts.scale : (isBossScale ? 2.75 : 2.5);
      var spSize = Math.round(24 * sc);
      var halfW = Math.round(spSize * 0.5);
      var anchorTop = Math.round(spSize * 0.58);
      var footY = Math.round(y) + 25;

      ctx.save();
      if (typeof opts.alpha === 'number') ctx.globalAlpha *= opts.alpha;

      if (pose === 'ko') {
        // 退场倒伏灰暗态：下沉压扁，不突兀消失、不绘制施法/盾牌/高光
        ctx.globalAlpha *= 0.34;
        ctx.fillStyle = PAL.shadow;
        ctx.fillRect(ux - halfW + 4, footY - 4, spSize - 8, 5);
        ctx.translate(ux, footY - 3);
        ctx.scale(1, 0.5);
        if (TSG.Sprites && typeof TSG.Sprites.drawBattle === 'function') {
          TSG.Sprites.drawBattle(ctx, unit, 0, -halfW, -Math.round(spSize * 0.85), sc, flip, false, 'ko');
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
        ctx.strokeRect(ux - halfW + 2, uy - anchorTop + Math.round(Math.sin(gp * Math.PI * 2) * 2), spSize - 4, spSize - 4);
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
        TSG.Sprites.drawBattle(ctx, unit, spriteFrame, drawX, drawY, sc, flip, hitFlash, pose);
      } else {
        ctx.fillStyle = hitFlash ? PAL.paper : (unit.color || PAL.cinnabar);
        ctx.fillRect(ux + poseOx - 18, uy + poseOy - 24, 36, 46);
      }

      // 80ms 柔和宣纸米白受击轮廓提示（取代刺眼纯白整块闪烁）
      if (hitFlash && !isGhost) {
        ctx.fillStyle = PAL.paperFlash;
        ctx.fillRect(drawX + 4, drawY, spSize - 8, 2);
        ctx.fillRect(drawX + 4, drawY + spSize - 2, spSize - 8, 2);
        ctx.fillRect(drawX + 2, drawY + 2, 2, spSize - 4);
        ctx.fillRect(drawX + spSize - 4, drawY + 2, 2, spSize - 4);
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
