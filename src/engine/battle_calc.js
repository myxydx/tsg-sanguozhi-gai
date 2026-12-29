(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Epic E1 · 从 battle.js 抽离的纯战斗数值/地形辅助模块（battle_calc.js）
  // 零依赖原生 JS IIFE · 100% file:// 兼容 · 零副作用纯计算
  // ══════════════════════════════════════════════════════════════
  TSG.BattleCalc = {
    getSoldierStrengthFactor: function (attacker) {
      var s = Math.max(0, (attacker && attacker.soldiers) || 0);
      var maxS = Math.max(1, (attacker && attacker.maxSoldiers) || s || 1);
      var ratio = s / maxS;
      var base = 0.55 + Math.sqrt(Math.max(1, s)) / 36;
      var ratioMult = ratio < 0.25 ? Math.max(0.10, ratio / 0.25) : 1.0;
      var absMult = s < 60 ? Math.max(0.08, s / 60) : 1.0;
      var remnantMult = Math.min(ratioMult, absMult);
      return {
        factor: base * remnantMult,
        remnantMult: remnantMult,
        ratio: ratio,
        isRemnant: remnantMult < 0.999,
        isCriticalRemnant: (s <= 15 || ratio <= 0.05),
      };
    },

    checkResidualRout: function (battle, attacker, side) {
      if (side !== 'enemy' || !attacker || attacker.soldiers <= 0) return false;
      if (battle && battle.subBoss && (attacker.id === 'pangde' || battle.subBoss.battleRule === 'resolve')) return false;
      var maxS = Math.max(1, attacker.maxSoldiers || attacker.soldiers);
      var ratio = attacker.soldiers / maxS;
      if (attacker.soldiers > 10 && ratio > 0.035) return false;
      var genericTroops = { shanzei: 1, huangjin: 1, xiliang: 1, jingbing: 1, shuijun: 1, hubao: 1, jinbing: 1 };
      var isGeneric = !!genericTroops[attacker.id] || !!(TSG.GENERALS && TSG.GENERALS[attacker.id] && TSG.GENERALS[attacker.id].localTroop);
      if (!isGeneric && battle && battle.isSiege) return false;
      return Math.random() < 0.70;
    },

    getTerrainSkillHint: function (trn, wObj) {
      if (!trn) return '';
      var parts = [];
      if (trn.fireMod > 1) parts.push('火计+' + Math.round((trn.fireMod - 1) * 100) + '%');
      if (trn.waterMod > 1) parts.push('水计+' + Math.round((trn.waterMod - 1) * 100) + '%');
      if (trn.rockMod > 1) parts.push('落石+' + Math.round((trn.rockMod - 1) * 100) + '%');
      if (trn.confuseBonus > 0) parts.push('混乱+' + Math.round(trn.confuseBonus * 100) + '%');
      var base = parts.length === 0 ? (trn.name + ':平') : (trn.name + ':' + parts.join(' '));
      return '[' + base + ' | ' + (wObj ? wObj.name : '晴') + ']';
    },
  };
})();
