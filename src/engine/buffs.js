(function () {
  window.TSG = window.TSG || {};

  // 声明式 Buff 定义表（跨战 / 单场通用）
  TSG.BUFF_DEFS = {
    chronicle_morale: {
      name: '史官润色',
      kind: 'buff',
      desc: '开战初始士气提升',
      hooks: {
        onBattleStart: function (ctx, buff) {
          var bonus = (buff.payload && typeof buff.payload.moraleBonus === 'number') ? buff.payload.moraleBonus : 10;
          var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
          ctx.battle.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (ctx.battle.morale || 50) + bonus));
        },
      },
    },
    strategic_choice: {
      name: '史策先机',
      kind: 'buff',
      desc: '战前战略抉择效应',
      hooks: {
        onBattleStart: function (ctx, buff) {
          var sEff = buff.payload || {};
          var b = ctx.battle;
          var st = ctx.state;
          if (typeof sEff.enemyHpMod === 'number' && sEff.enemyHpMod !== 1 && Array.isArray(b.enemies)) {
            b.enemies.forEach(function (e) {
              e.maxSoldiers = Math.max(10, Math.floor(e.maxSoldiers * sEff.enemyHpMod));
              e.soldiers = Math.max(10, Math.floor(e.soldiers * sEff.enemyHpMod));
            });
          }
          if (typeof sEff.playerHpMod === 'number' && sEff.playerHpMod !== 1 && st && Array.isArray(st.party)) {
            st.party.forEach(function (g) {
              if (g && g.soldiers > 0) {
                g.soldiers = Math.max(1, Math.min(g.maxSoldiers, Math.floor(g.soldiers * sEff.playerHpMod)));
              }
            });
          }
          if (sEff.startWeather && TSG.WEATHERS && TSG.WEATHERS[sEff.startWeather]) {
            b.weather = sEff.startWeather;
          }
          if (sEff.enemyArmorBreak > 0 && Array.isArray(b.enemies)) {
            b.enemies.forEach(function (e) {
              e.armorBreak = Math.max(e.armorBreak || 0, sEff.enemyArmorBreak);
            });
          }
          if (typeof sEff.moraleBonus === 'number' && sEff.moraleBonus !== 0) {
            var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
            b.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (b.morale || 50) + sEff.moraleBonus));
          }
        },
      },
    },

    // 地宫 6 项混合词条
    beishui: {
      name: '背水狂澜',
      kind: 'mixed',
      desc: '增攻+22%，受击+12%',
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') ctx.atkMult *= 1.22;
          else if (ctx.side === 'enemy') ctx.damageMult *= 1.12;
        },
      },
    },
    shihun: {
      name: '暗影噬魂',
      kind: 'mixed',
      desc: '计策威力+28%、消耗-20%，每回合自损3%兵',
      mods: { spDiscount: 0.20, magicMult: 1.28 },
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          if (!b || !b.aliveAllies) return;
          b.aliveAllies().forEach(function (al) {
            if (al.soldiers > 1) {
              var drain = Math.max(1, Math.min(al.soldiers - 1, Math.floor(al.maxSoldiers * 0.03)));
              al.soldiers -= drain;
              if (b.spawnFloat && b.getAllyPos) {
                var dp = b.getAllyPos(ctx.state.party.indexOf(al));
                b.spawnFloat(dp.x, dp.y - 34, '灼烧 -' + drain, '#B83B2A');
              }
            }
          });
        },
      },
    },
    tanlang: {
      name: '贪狼行军',
      kind: 'mixed',
      desc: '经验+45%、黄金+50%，敌增攻+10%',
      mods: { goldMult: 1.50, expMult: 1.45 },
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'enemy') ctx.atkMult *= 1.10;
        },
      },
    },
    pojun: {
      name: '破军锋刃',
      kind: 'mixed',
      desc: '减防+20%、暴击+10%，我方防-10%',
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') {
            ctx.defIgnore += 0.20;
            ctx.critBonus += 0.10;
          } else if (ctx.side === 'enemy') {
            ctx.defMult *= 0.90;
          }
        },
      },
    },
    tiebi: {
      name: '铁壁死守',
      kind: 'mixed',
      desc: '减伤18%、首回合护盾，物攻-10%',
      hooks: {
        onBattleStart: function (ctx) {
          ctx.battle.shieldTurns = Math.max(ctx.battle.shieldTurns || 0, 1);
        },
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') ctx.atkMult *= 0.90;
          else if (ctx.side === 'enemy') ctx.damageMult *= 0.82;
        },
      },
    },
    huichun: {
      name: '战意回春',
      kind: 'mixed',
      desc: '胜战回兵22%、每回合+4SP，黄金-20%',
      mods: { goldMult: 0.80 },
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          var st = ctx.state;
          if (!b || !st || !TSG.getMaxSP) return;
          var mspR = TSG.getMaxSP(b.getStrategist ? b.getStrategist() : null, st);
          st.sp = Math.min(mspR, (st.sp || 0) + 4);
        },
        onBattleWin: function (ctx) {
          var st = ctx.state;
          if (!st || !Array.isArray(st.party)) return;
          st.party.forEach(function (al) {
            if (al && al.soldiers > 0) {
              al.soldiers = Math.min(al.maxSoldiers, al.soldiers + Math.floor(al.maxSoldiers * 0.22));
            }
          });
        },
      },
    },

    // 地宫 4 项负面厄运
    curse_chill: {
      name: '地宫寒毒',
      kind: 'debuff',
      desc: '速度-12%，暴击-5%',
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') {
            ctx.spdMult *= 0.88;
            ctx.critBonus -= 0.05;
          }
        },
      },
    },
    curse_rust: {
      name: '蚀甲瘴气',
      kind: 'debuff',
      desc: '我方防御-12%',
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'enemy') ctx.defMult *= 0.88;
        },
      },
    },
    curse_drain: {
      name: '摄魂迷雾',
      kind: 'debuff',
      desc: '计策消耗+25%',
      mods: { spCostMult: 1.25 },
    },
    curse_bleed: {
      name: '暗影灼伤',
      kind: 'debuff',
      desc: '每回合全军损兵4%',
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          if (!b || !b.aliveAllies) return;
          b.aliveAllies().forEach(function (al) {
            if (al.soldiers > 1) {
              var bleed = Math.max(1, Math.min(al.soldiers - 1, Math.floor(al.maxSoldiers * 0.04)));
              al.soldiers -= bleed;
              if (b.spawnFloat && b.getAllyPos) {
                var bp = b.getAllyPos(ctx.state.party.indexOf(al));
                b.spawnFloat(bp.x, bp.y - 46, '灼烧 -' + bleed, '#B83B2A');
              }
            }
          });
        },
      },
    },

    // 单场奇遇/兼容临时词条
    exp35: { name: '奇遇历练', kind: 'buff', desc: '经验+35%', mods: { expMult: 1.35 } },
    gold40: { name: '奇遇横财', kind: 'buff', desc: '黄金+40%', mods: { goldMult: 1.40 } },
    atk15: {
      name: '增攻',
      kind: 'buff',
      desc: '增攻+15%',
      hooks: { onDamageCalc: function (ctx) { if (ctx.side === 'ally') ctx.atkMult *= 1.15; } },
    },
    def15: {
      name: '固守',
      kind: 'buff',
      desc: '受击-15%',
      hooks: { onDamageCalc: function (ctx) { if (ctx.side === 'enemy') ctx.damageMult *= 0.85; } },
    },
    crit12: {
      name: '锐锋',
      kind: 'buff',
      desc: '暴击+12%',
      hooks: { onDamageCalc: function (ctx) { if (ctx.side === 'ally') ctx.critBonus += 0.12; } },
    },
    pierce18: {
      name: '减防',
      kind: 'buff',
      desc: '减防+18%',
      hooks: { onDamageCalc: function (ctx) { if (ctx.side === 'ally') ctx.defIgnore += 0.18; } },
    },
    mag22: { name: '策威', kind: 'buff', desc: '计策威力+22%、消耗-20%', mods: { spDiscount: 0.20, magicMult: 1.22 } },
    startShield: {
      name: '护阵',
      kind: 'buff',
      desc: '首回合护盾',
      hooks: { onBattleStart: function (ctx) { ctx.battle.shieldTurns = Math.max(ctx.battle.shieldTurns || 0, 1); } },
    },
    spRegen: {
      name: '聚策',
      kind: 'buff',
      desc: '每回合+4SP',
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          var st = ctx.state;
          if (!b || !st || !TSG.getMaxSP) return;
          var mspR = TSG.getMaxSP(b.getStrategist ? b.getStrategist() : null, st);
          st.sp = Math.min(mspR, (st.sp || 0) + 4);
        },
      },
    },
    winHeal: {
      name: '休整',
      kind: 'buff',
      desc: '胜战回兵15%',
      hooks: {
        onBattleWin: function (ctx) {
          var st = ctx.state;
          if (!st || !Array.isArray(st.party)) return;
          st.party.forEach(function (al) {
            if (al && al.soldiers > 0) {
              al.soldiers = Math.min(al.maxSoldiers, al.soldiers + Math.floor(al.maxSoldiers * 0.15));
            }
          });
        },
      },
    },

    // P2-1 · 四大出征军令（stackGroup: 'camp_edict', 上限 1, 常驻 battlesLeft: -1）
    edict_supply: {
      name: '屯田休养令',
      short: '屯田休养',
      kind: 'buff',
      group: 'camp_edict',
      desc: '寓兵于农，战罢辄整。胜战后存活武将回12%兵力、全军回15%SP。',
      hooks: {
        onBattleWin: function (ctx) {
          var st = ctx.state;
          var b = ctx.battle;
          if (!st) return;
          if (Array.isArray(st.party)) {
            st.party.forEach(function (al) {
              if (al && al.soldiers > 0) {
                al.soldiers = Math.min(al.maxSoldiers, al.soldiers + Math.floor(al.maxSoldiers * 0.12));
              }
            });
          }
          if (TSG.getMaxSP) {
            var strategist = (b && b.getStrategist) ? b.getStrategist() : (st.party && st.party.find(function (g) { return g && g.id === st.strategistId; })) || (st.party && st.party[0]);
            var maxSp = TSG.getMaxSP(strategist, st);
            st.sp = Math.min(maxSp, (st.sp || 0) + Math.floor(maxSp * 0.15));
          }
        },
      },
    },
    edict_vanguard: {
      name: '先登陷阵令',
      short: '先登陷阵',
      kind: 'buff',
      group: 'camp_edict',
      desc: '悬赏先登，锐气逼人。开战士气+12，首回合前锋物伤×1.15。',
      hooks: {
        onBattleStart: function (ctx) {
          var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
          ctx.battle.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (ctx.battle.morale || 50) + 12));
        },
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally' && ctx.battle && ctx.battle.turnNum === 1 && typeof ctx.attackerSlot === 'number' && ctx.attackerSlot <= 1) {
            ctx.damageMult *= 1.15;
          }
        },
      },
    },
    edict_discipline: {
      name: '严明军纪令',
      short: '严明军纪',
      kind: 'buff',
      group: 'camp_edict',
      desc: '令行禁止，稳扎稳打。我方所受物理与计策伤害统一减8%，胜战泄压骄心-15。',
      mods: { allyMagicTakenMult: 0.92 },
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'enemy') ctx.damageMult *= 0.92;
        },
        onBattleWin: function (ctx) {
          if (ctx.state && TSG.Hubris) TSG.Hubris.adjust(ctx.state, -15);
        },
      },
    },
    aibing_bisheng: {
      name: '哀兵必胜',
      short: '哀兵必胜',
      kind: 'buff',
      group: 'aibing',
      desc: '败而复振，清零骄心。开战士气+15，全军攻防+8%，胜战后消散。',
      mods: { allyMagicTakenMult: 0.92 },
      hooks: {
        onBattleStart: function (ctx) {
          var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
          ctx.battle.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (ctx.battle.morale || 50) + 15));
        },
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') ctx.atkMult *= 1.08;
          else if (ctx.side === 'enemy') ctx.defMult *= 1.08;
        },
      },
    },
    edict_forage: {
      name: '因粮于敌令',
      short: '因粮于敌',
      kind: 'buff',
      group: 'camp_edict',
      desc: '掠敌辎重，以战养战。胜战黄金+25%、经验+15%。',
      mods: { goldMult: 1.25, expMult: 1.15 },
    },

    // P2-1 · 四大名城风物补给（stackGroup: 'town_supply', 上限 1, 持续 5 战）
    supply_wine: {
      name: '蜀锦椒酒',
      short: '蜀锦椒酒',
      kind: 'buff',
      group: 'town_supply',
      price: 120,
      battles: 5,
      desc: '巴蜀烈酒御寒壮胆。开战士气+15，每回合士气低于50时额外+5。',
      hooks: {
        onBattleStart: function (ctx) {
          var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
          ctx.battle.morale = Math.max(mCfg.MIN, Math.min(mCfg.MAX, (ctx.battle.morale || 50) + 15));
        },
        onTurnStart: function (ctx) {
          var mCfg = TSG.MORALE || { MIN: 0, MAX: 100 };
          if ((ctx.battle.morale || 0) < 50) {
            ctx.battle.morale = Math.min(mCfg.MAX, (ctx.battle.morale || 0) + 5);
          }
        },
      },
    },
    supply_herbs: {
      name: '荆襄药囊',
      short: '荆襄药囊',
      kind: 'buff',
      group: 'town_supply',
      price: 150,
      battles: 5,
      desc: '采江汉草药配伍随军。每回合初存活武将回复4%最大兵力。',
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          if (!b || !b.aliveAllies) return;
          b.aliveAllies().forEach(function (al) {
            var heal = Math.max(1, Math.floor(al.maxSoldiers * 0.04));
            al.soldiers = Math.min(al.maxSoldiers, al.soldiers + heal);
            if (b.spawnFloat && b.getAllyPos) {
              var hp = b.getAllyPos(ctx.state.party.indexOf(al));
              b.spawnFloat(hp.x, hp.y - 24, '+' + heal, '#5A8F7B');
            }
          });
        },
      },
    },
    supply_arrows: {
      name: '幽燕强弩矢',
      short: '幽燕强弩',
      kind: 'buff',
      group: 'town_supply',
      price: 180,
      battles: 5,
      desc: '精铁箭簇可穿重甲。后军与弓兵普攻额外减防15%。',
      hooks: {
        onDamageCalc: function (ctx) {
          if (ctx.side === 'ally') {
            var isBack = typeof ctx.attackerSlot === 'number' && ctx.attackerSlot >= 3;
            var isArc = ctx.battle && ctx.battle.getTroopOf && ctx.battle.getTroopOf(ctx.attacker) === 'arc';
            if (isBack || isArc) ctx.defIgnore += 0.15;
          }
        },
      },
    },
    supply_tea: {
      name: '建业清茗',
      short: '建业清茗',
      kind: 'buff',
      group: 'town_supply',
      price: 160,
      battles: 5,
      desc: '吴越名茶清心醒脑。每回合初自动回复3点SP。',
      hooks: {
        onTurnStart: function (ctx) {
          var b = ctx.battle;
          var st = ctx.state;
          if (!b || !st || !TSG.getMaxSP) return;
          var mspT = TSG.getMaxSP(b.getStrategist ? b.getStrategist() : null, st);
          st.sp = Math.min(mspT, (st.sp || 0) + 3);
        },
      },
    },
  };

  TSG.CAMP_EDICT_IDS = ['edict_supply', 'edict_vanguard', 'edict_discipline', 'edict_forage'];
  TSG.TOWN_SUPPLY_IDS = ['supply_wine', 'supply_herbs', 'supply_arrows', 'supply_tea'];

  // P2-3 · 显性骄心刻度（0..59 安全，60..89 轻敌，90..100 骄兵）
  TSG.Hubris = {
    getValue: function (state) {
      if (!state || typeof state.hubris !== 'number' || !isFinite(state.hubris)) return 0;
      return Math.max(0, Math.min(100, Math.round(state.hubris)));
    },
    getTier: function (val) {
      var v = typeof val === 'number' ? val : 0;
      if (v >= 90) return { id: 'arrogant', label: '骄兵', color: '#B83B2A', moralePenalty: -10, enemyCritBonus: 0.05 };
      if (v >= 60) return { id: 'careless', label: '轻敌', color: '#C8A252', moralePenalty: -5, enemyCritBonus: 0 };
      return { id: 'safe', label: '沉稳', color: '#5A8F7B', moralePenalty: 0, enemyCritBonus: 0 };
    },
    adjust: function (state, delta) {
      if (!state) return 0;
      var cur = this.getValue(state);
      var nxt = Math.max(0, Math.min(100, Math.round(cur + (delta || 0))));
      state.hubris = nxt;
      return nxt;
    },
  };

  TSG.Buffs = {
    DUNGEON_GROUP_CAP: 3,
    GROUP_CAPS: {
      dungeon: 3,
      camp_edict: 1,
      town_supply: 1,
      aibing: 1,
    },

    ensure: function (state) {
      if (!state) return [];
      if (!Array.isArray(state.activeBuffs)) state.activeBuffs = [];
      return state.activeBuffs;
    },

    add: function (state, buffObj) {
      if (!state || !buffObj || typeof buffObj.id !== 'string' || !buffObj.id) return null;
      var list = this.ensure(state);
      var source = buffObj.source || 'battle';
      var stackGroup = buffObj.stackGroup || source;
      var battlesLeft = typeof buffObj.battlesLeft === 'number'
        ? (buffObj.battlesLeft === -1 ? -1 : Math.floor(buffObj.battlesLeft))
        : 1;
      if (battlesLeft === 0) return null;
      var payload = (buffObj.payload && typeof buffObj.payload === 'object') ? Object.assign({}, buffObj.payload) : {};

      var entry = {
        id: buffObj.id,
        source: source,
        battlesLeft: battlesLeft,
        stackGroup: stackGroup,
        payload: payload,
      };

      var existingIdx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === entry.id) {
          existingIdx = i;
          break;
        }
      }
      if (existingIdx >= 0) {
        list.splice(existingIdx, 1);
        list.push(entry);
        return entry;
      }

      // 按分组上限执行 FIFO 顶替（dungeon 上限 3；camp_edict / town_supply 上限 1）
      var groupCap = this.GROUP_CAPS[stackGroup];
      if (typeof groupCap === 'number' && groupCap > 0) {
        var groupCount = 0;
        var oldestIdx = -1;
        for (var j = 0; j < list.length; j++) {
          if (list[j] && list[j].stackGroup === stackGroup) {
            if (oldestIdx < 0) oldestIdx = j;
            groupCount++;
          }
        }
        while (groupCount >= groupCap && oldestIdx >= 0) {
          list.splice(oldestIdx, 1);
          groupCount--;
          oldestIdx = -1;
          for (var k = 0; k < list.length; k++) {
            if (list[k] && list[k].stackGroup === stackGroup) {
              oldestIdx = k;
              break;
            }
          }
        }
      }

      list.push(entry);
      return entry;
    },

    remove: function (state, id) {
      if (!state || !Array.isArray(state.activeBuffs)) return false;
      var before = state.activeBuffs.length;
      state.activeBuffs = state.activeBuffs.filter(function (b) { return b && b.id !== id; });
      return state.activeBuffs.length < before;
    },

    removeByFilter: function (state, predicate) {
      if (!state || !Array.isArray(state.activeBuffs) || typeof predicate !== 'function') return 0;
      var before = state.activeBuffs.length;
      state.activeBuffs = state.activeBuffs.filter(function (b) {
        if (!b) return false;
        var def = TSG.BUFF_DEFS[b.id] || null;
        return !predicate(b, def);
      });
      return before - state.activeBuffs.length;
    },

    getActive: function (state, filter) {
      if (!state || !Array.isArray(state.activeBuffs)) return [];
      return state.activeBuffs.filter(function (b) {
        if (!b || !b.id) return false;
        if (b.battlesLeft !== -1 && !(b.battlesLeft > 0)) return false;
        if (filter) {
          if (filter.id && b.id !== filter.id) return false;
          if (filter.source && b.source !== filter.source) return false;
          if (filter.stackGroup && b.stackGroup !== filter.stackGroup) return false;
          if (filter.kind) {
            var def = TSG.BUFF_DEFS[b.id];
            if (!def || def.kind !== filter.kind) return false;
          }
        }
        return true;
      });
    },

    has: function (state, id) {
      return this.getActive(state, { id: id }).length > 0;
    },

    getModifiers: function (state) {
      var mods = {
        spDiscount: 0,
        spCostMult: 1,
        magicMult: 1,
        goldMult: 1,
        expMult: 1,
        allyMagicTakenMult: 1,
      };
      var active = this.getActive(state);
      for (var i = 0; i < active.length; i++) {
        var def = TSG.BUFF_DEFS[active[i].id];
        if (!def || !def.mods) continue;
        if (typeof def.mods.spDiscount === 'number') mods.spDiscount += def.mods.spDiscount;
        if (typeof def.mods.spCostMult === 'number') mods.spCostMult *= def.mods.spCostMult;
        if (typeof def.mods.magicMult === 'number') mods.magicMult *= def.mods.magicMult;
        if (typeof def.mods.goldMult === 'number') mods.goldMult *= def.mods.goldMult;
        if (typeof def.mods.expMult === 'number') mods.expMult *= def.mods.expMult;
        if (typeof def.mods.allyMagicTakenMult === 'number') mods.allyMagicTakenMult *= def.mods.allyMagicTakenMult;
      }
      return mods;
    },

    trigger: function (hookName, ctx) {
      if (!ctx || !ctx.state) return;
      var active = this.getActive(ctx.state);
      for (var i = 0; i < active.length; i++) {
        var buff = active[i];
        var def = TSG.BUFF_DEFS[buff.id];
        if (def && def.hooks && typeof def.hooks[hookName] === 'function') {
          def.hooks[hookName](ctx, buff);
        }
      }
      if (hookName === 'onBattleWin') {
        var list = this.ensure(ctx.state);
        var kept = [];
        for (var j = 0; j < list.length; j++) {
          var b = list[j];
          if (!b) continue;
          if (b.battlesLeft === -1) {
            kept.push(b);
          } else if (b.battlesLeft > 0) {
            b.battlesLeft -= 1;
            if (b.battlesLeft > 0) kept.push(b);
          }
        }
        ctx.state.activeBuffs = kept;
      }
    },

    clearTransientOnDefeat: function (state) {
      if (!state || !Array.isArray(state.activeBuffs)) return;
      state.activeBuffs = state.activeBuffs.filter(function (b) {
        if (!b) return false;
        return b.source !== 'dungeon' && b.source !== 'battle' && b.source !== 'strategic';
      });
    },
  };
})();
