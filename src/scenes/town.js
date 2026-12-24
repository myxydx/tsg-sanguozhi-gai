(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;

  TSG.TownScene = {
    state: null,
    town: null,
    mode: 'menu', // menu, shop, sellGear, equip, forge, skillTree, formation, affairs, message, saveSlot
    idx: 0,
    subIdx: 0,
    forgeSlot: 0,
    treeBranch: 0,
    treeTier: 0,
    equipUI: { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 },
    campCol: 0,
    swapIdx: null,
    message: '',
    nextMode: 'menu',

    enter: function (gameState, town, fromWalk) {
      this.state = gameState;
      this.town = town;
      this.fromWalk = !!fromWalk;
      this.mode = 'menu';
      this.idx = 0;
      this.subIdx = 0;
      this.message = '';
      if (!fromWalk && TSG.Audio) TSG.Audio.playBGM('town');
    },

    say: function (msg, nextMode) {
      this.message = msg;
      this.nextMode = nextMode || 'menu';
      this.mode = 'message';
    },

    getStrategist: function () {
      var sid = this.state.strategistId;
      return this.state.party.find(function (g) { return g.id === sid; }) || this.state.party[0];
    },

    getAffairsItems: function () {
      var self = this;
      var hid = this.town ? this.town.hiddenGeneral : null;
      var hidLabel = '寻访在野名将';
      if (hid) {
        var ownedH = this.getAllGenerals().some(function (g) { return g.id === hid; }) ||
          (this.state.recruitedHidden && this.state.recruitedHidden[hid]);
        hidLabel += ownedH ? ' (已招募)' : ' (' + (this.town.hiddenCost || 300) + 'G)';
      }
      var govCurId = this.state.governors && this.town && this.state.governors[this.town.id];
      var govCurName = '空缺';
      if (govCurId) {
        var govFound = this.getAllGenerals().find(function (g) { return g.id === govCurId; });
        govCurName = govFound ? govFound.name : govCurId;
      }
      var items = [
        { kind: 'tax', label: '征收各城军饷' + (this.state.taxStepsLeft > 0 ? ' (冷却:' + this.state.taxStepsLeft + '步)' : ' (可征收)') },
        { kind: 'train', label: '操练扩军 (-180G, 满兵+120EXP)' },
        { kind: 'recruit', label: hidLabel },
        { kind: 'promote', label: '官职晋升 (全员通用4阶)' },
        { kind: 'governor', label: '委任太守 (现任: ' + govCurName + ' · 无战斗加成)' },
      ];
      if (TSG.Branch && typeof TSG.Branch.getAvailableForTown === 'function' && this.town) {
        var brList = TSG.Branch.getAvailableForTown(this.state, this.town.id, false);
        brList.forEach(function (br) {
          items.push({ kind: 'branch', branch: br, label: '［支线］' + (br.entryLabel || br.title) });
        });
      }
      if (TSG.StoryFlow && typeof TSG.StoryFlow.findLiveEventForContext === 'function' && this.town) {
        var sfHit = TSG.StoryFlow.findLiveEventForContext(this.state, { trigger: 'enterTown', townId: this.town.id }) ||
          TSG.StoryFlow.findLiveEventForContext(this.state, { trigger: 'manual', townId: this.town.id });
        if (sfHit && sfHit.event) {
          items.push({ kind: 'storyFlow', hit: sfHit, label: '［史传］' + (sfHit.event.title || sfHit.event.id) });
        }
      }
      items.push({ kind: 'back', label: '返回' });
      return items;
    },

    getAllGenerals: function () {
      return this.state.party.concat(this.state.reserves || []);
    },

    getWeaponMeta: function (item) {
      if (!item || item.type !== 'weapon' || !item.weaponType) return null;
      var types = TSG.WEAPON_TYPES || {};
      return types[item.weaponType] || null;
    },

    getWeaponShortTag: function (item) {
      var m = this.getWeaponMeta(item);
      return m ? ('[' + m.short + '] ') : '';
    },

    drawWeaponBadgeLine: function (ctx, ren, item, x, y) {
      var m = this.getWeaponMeta(item);
      if (!m) return;
      var tag = '[' + m.short + ']';
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, y - 2, 32, 18);
      ctx.strokeStyle = m.color || C.gold;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y - 1.5, 31, 17);
      ren.drawText(ctx, tag, x + 16, y + 1, m.color || C.gold, 12, 'center', true);
      ren.drawText(ctx, m.name + ' · ' + m.desc, x + 40, y + 1, m.color || '#cbd6f5', 12, 'left', false);
    },

    handleKey: function (action) {
      var self = this;

      if (this.mode === 'message') {
        if (action === 'confirm' || action === 'cancel') {
          this.mode = this.nextMode;
          TSG.Audio.playSFX('confirm');
        }
        return;
      }

      if (this.mode === 'menu') {
        var menuLen = 12;
        if (action === 'up') { this.idx = (this.idx - 1 + menuLen) % menuLen; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.idx = (this.idx + 1) % menuLen; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') {
          TSG.Audio.playSFX('cancel');
          if (this.fromWalk && TSG.TownWalkScene) {
            TSG.TownWalkScene.mode = 'explore';
          } else {
            TSG.Game.exitTown();
          }
        }
        else if (action === 'confirm') {
          TSG.Audio.playSFX('confirm');
          if (this.idx === 0) {
            var cost = this.town.freeInn ? 0 : Math.max(40, this.town.tier * 35);
            if (cost > 0 && this.state.gold < cost) {
              this.say('黄金不足！宿屋休整需要 ' + cost + ' 金。');
            } else {
              this.state.gold -= cost;
              this.state.party.forEach(function (g) { g.soldiers = g.maxSoldiers; g.wounded = false; });
              (this.state.reserves || []).forEach(function (g) { if (g) g.wounded = false; });
              this.state.sp = TSG.getMaxSP(this.getStrategist(), this.state);
              var cleansed = TSG.cleanseCaveDebuffs ? TSG.cleanseCaveDebuffs(this.state) : 0;
              TSG.Audio.playSFX(cleansed > 0 ? 'purify' : 'heal');
              var cleanseNote = cleansed > 0 ? (' 并净化了 ' + cleansed + ' 道地宫诅咒（保留秘策祝福）！') : '';
              if (this.town.freeInn) this.say('村长热情招待，全军免费休整一晚！兵力与策略点全满！' + cleanseNote);
              else this.say('全军在宿屋安歇一夜（-' + cost + 'G），兵力与策略点全满！' + cleanseNote);
            }
          } else if (this.idx === 1) {
            this.mode = 'shop';
            this.subIdx = 0;
          } else if (this.idx === 2) {
            this.mode = 'equip';
            this.equipUI = { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 };
          } else if (this.idx === 3) {
            this.mode = 'forge';
            this.subIdx = 0;
            this.forgeSlot = 0;
          } else if (this.idx === 4) {
            this.mode = 'skillTree';
            this.treeBranch = 0;
            this.treeTier = 0;
          } else if (this.idx === 5) {
            var rumor = this.town.rumor || '最近四处风声鹤唳，听说野外隐藏着诸多六格神兵秘宝！';
            this.say('【酒馆掌柜】' + rumor);
          } else if (this.idx === 6) {
            this.mode = 'formation';
            this.subIdx = 0;
            this.swapIdx = null;
          } else if (this.idx === 7) {
            this.mode = 'affairs';
            this.subIdx = 0;
          } else if (this.idx === 8) {
            this.mode = 'campBuffs';
            this.campCol = 0;
            this.subIdx = 0;
          } else if (this.idx === 9) {
            this.mode = 'fastTravel';
            this.subIdx = 0;
          } else if (this.idx === 10) {
            this.mode = 'saveSlot';
            this.subIdx = 0;
          } else if (this.idx === 11) {
            TSG.Game.exitTown();
          }
        }
        return;
      }

      if (this.mode === 'equip') {
        var ui = this.equipUI;
        var slots = TSG.EQUIP_SLOTS;
        var party = this.state.party;
        var gen = party[ui.genIdx] || party[0];
        TSG.syncLegacyEquipFields(gen);
        var curSlot = slots[ui.slotIdx];
        var bag = this.state.gearBag = this.state.gearBag || [];
        var matching = bag.map(function (entry, idx) {
          return { entry: entry, idx: idx, item: TSG.ITEMS[entry.id] };
        }).filter(function (x) { return x.item && x.item.type === curSlot; });

        if (ui.focus === 'gen') {
          if (action === 'up') { ui.genIdx = (ui.genIdx - 1 + party.length) % party.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.genIdx = (ui.genIdx + 1) % party.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'slot'; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'slot') {
          if (action === 'up') { ui.slotIdx = (ui.slotIdx - 1 + slots.length) % slots.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.slotIdx = (ui.slotIdx + 1) % slots.length; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'bag'; ui.bagIdx = 0; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'gen'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'bag') {
          var bLen = matching.length + 1;
          if (action === 'up') { ui.bagIdx = (ui.bagIdx - 1 + bLen) % bLen; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.bagIdx = (ui.bagIdx + 1) % bLen; TSG.Audio.playSFX('cursor'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'slot'; TSG.Audio.playSFX('cancel'); }
          else if (action === 'confirm') {
            var oldId = gen.equip[curSlot];
            var oldPlus = gen.equipPlus[curSlot] || 0;
            if (ui.bagIdx < matching.length) {
              var picked = matching[ui.bagIdx];
              bag.splice(picked.idx, 1);
              if (oldId) bag.push({ id: oldId, plus: oldPlus });
              gen.equip[curSlot] = picked.entry.id;
              gen.equipPlus[curSlot] = picked.entry.plus || 0;
              TSG.Audio.playSFX('buy');
            } else if (oldId) {
              bag.push({ id: oldId, plus: oldPlus });
              gen.equip[curSlot] = null;
              gen.equipPlus[curSlot] = 0;
              TSG.Audio.playSFX('cancel');
            }
            TSG.syncLegacyEquipFields(gen);
            TSG.recalcGeneral(gen, this.state);
            ui.focus = 'slot';
            ui.bagIdx = 0;
          }
        }
        return;
      }

      if (this.mode === 'skillTree') {
        if (action === 'left') { this.treeBranch = (this.treeBranch + 2) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'right') { this.treeBranch = (this.treeBranch + 1) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'up') { this.treeTier = (this.treeTier + 2) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.treeTier = (this.treeTier + 1) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var br = TSG.SKILL_TREE[TSG.TREE_BRANCHES[this.treeBranch]];
          var nd = br && br.nodes[this.treeTier];
          if (nd && TSG.unlockTreeNode(this.state, nd.id)) {
            TSG.Audio.playSFX('levelUp');
          } else {
            TSG.Audio.playSFX('cancel');
          }
        }
        return;
      }

      if (this.mode === 'forge') {
        var fp = this.state.party;
        var fSlots = TSG.EQUIP_SLOTS;
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + fp.length) % fp.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % fp.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'left') { this.forgeSlot = (this.forgeSlot - 1 + fSlots.length) % fSlots.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'right') { this.forgeSlot = (this.forgeSlot + 1) % fSlots.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var fg = fp[this.subIdx];
          TSG.syncLegacyEquipFields(fg);
          var sl = fSlots[this.forgeSlot];
          var eqId = fg.equip[sl];
          if (!eqId) {
            this.say(fg.name + ' 尚未装备「' + TSG.SLOT_NAMES[sl] + '」！', 'forge');
            return;
          }
          var plus = fg.equipPlus[sl] || 0;
          if (plus >= 10) {
            this.say('该装备已强化至顶级 +10！', 'forge');
            return;
          }
          var fCost = 120 + plus * 90;
          if (this.state.gold < fCost) {
            this.say('黄金不足！强化至 +' + (plus + 1) + ' 需要 ' + fCost + ' 金。', 'forge');
            return;
          }
          this.state.gold -= fCost;
          fg.equipPlus[sl] = plus + 1;
          this.state.stats = this.state.stats || { killsSoldiers: 0, killsGenerals: 0, battlesWon: 0, treasuresFound: 0, eventsTriggered: 0, maxForge: 0 };
          this.state.stats.maxForge = Math.max(this.state.stats.maxForge || 0, plus + 1);
          if (TSG.checkAchievements) TSG.checkAchievements(this.state);
          TSG.syncLegacyEquipFields(fg);
          TSG.recalcGeneral(fg, this.state);
          TSG.Audio.playSFX('forge');
          var eqName = TSG.ITEMS[eqId].name;
          var newPlus = plus + 1;
          this.say('叮叮当当！' + fg.name + ' 的' + TSG.SLOT_NAMES[sl] + '「' + eqName + '」强化至 +' + newPlus + '！', 'forge');
        }
        return;
      }

      if (this.mode === 'shop') {
        var list = TSG.SHOPS[this.town.tier] || TSG.SHOPS[1];
        var totalOpt = list.length + 1;
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + totalOpt) % totalOpt; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % totalOpt; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          if (this.subIdx >= list.length) {
            this.mode = 'sellGear';
            this.subIdx = 0;
            TSG.Audio.playSFX('confirm');
            return;
          }
          var itemId = list[this.subIdx];
          var item = TSG.ITEMS[itemId];
          if (this.state.gold < item.price) {
            this.say('黄金不足！需要 ' + item.price + ' 金。', 'shop');
            return;
          }
          this.state.gold -= item.price;
          TSG.Audio.playSFX('buy');
          if (item.type === 'consumable') {
            this.state.items[itemId] = (this.state.items[itemId] || 0) + 1;
            this.say('购得「' + item.name + '」×1，现有 ' + this.state.items[itemId] + ' 个。', 'shop');
          } else {
            this.state.gearBag = this.state.gearBag || [];
            this.state.gearBag.push({ id: itemId, plus: 0 });
            this.say('购得「' + item.name + '」并存入军械库！可在「装备换装」中给任意武将穿戴。', 'shop');
          }
        }
        return;
      }

      if (this.mode === 'sellGear') {
        var bag2 = this.state.gearBag = this.state.gearBag || [];
        if (bag2.length === 0) { this.mode = 'shop'; this.subIdx = 0; return; }
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + bag2.length) % bag2.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % bag2.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'shop'; this.subIdx = 0; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var ent = bag2[this.subIdx];
          var sItem = TSG.ITEMS[ent.id];
          var sellVal = sItem && sItem.price ? Math.floor(sItem.price * 0.5) + (ent.plus || 0) * 50 : 120;
          bag2.splice(this.subIdx, 1);
          this.state.gold += sellVal;
          if (this.subIdx >= bag2.length) this.subIdx = Math.max(0, bag2.length - 1);
          TSG.Audio.playSFX('buy');
          this.say('售出「' + (sItem ? sItem.name : ent.id) + '」，获得 ' + sellVal + ' 金。', bag2.length > 0 ? 'sellGear' : 'shop');
        }
        return;
      }

      if (this.mode === 'formation') {
        var all = this.getAllGenerals();
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + all.length) % all.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % all.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'left' || action === 'right') {
          // 设为军师
          var picked = all[this.subIdx];
          if (this.state.party.some(function (p) { return p.id === picked.id; })) {
            this.state.strategistId = picked.id;
            var maxSp = TSG.getMaxSP(picked, this.state);
            this.state.sp = Math.min(this.state.sp, maxSp);
            TSG.Audio.playSFX('confirm');
            this.say('已任命 ' + picked.name + ' 为军师！（SP上限: ' + maxSp + '）', 'formation');
          }
        } else if (action === 'cancel') {
          if (this.swapIdx !== null) {
            this.swapIdx = null;
            TSG.Audio.playSFX('cancel');
          } else {
            this.mode = 'menu';
            TSG.Audio.playSFX('cancel');
          }
        } else if (action === 'confirm') {
          var target = all[this.subIdx];
          var pIdx = this.state.party.findIndex(function (p) { return p.id === target.id; });
          if (pIdx >= 0) {
            if (this.swapIdx === null) {
              this.swapIdx = pIdx;
              TSG.Audio.playSFX('cursor');
            } else if (this.swapIdx === pIdx) {
              this.swapIdx = null;
              if (this.state.party.length <= 1) {
                this.say('至少需保留 1 名武将出阵！', 'formation');
                return;
              }
              var moved = this.state.party.splice(pIdx, 1)[0];
              this.state.reserves.push(moved);
              if (this.state.strategistId === moved.id) {
                this.state.strategistId = this.state.party[0].id;
              }
              TSG.Audio.playSFX('confirm');
              this.say(moved.name + ' 已调入后方待命。', 'formation');
            } else {
              var a = this.state.party[this.swapIdx];
              var b = this.state.party[pIdx];
              this.state.party[this.swapIdx] = b;
              this.state.party[pIdx] = a;
              var rowA = TSG.ROW_SLOTS && TSG.getSlotRow ? TSG.ROW_SLOTS[TSG.getSlotRow(this.swapIdx)].name : '';
              var rowB = TSG.ROW_SLOTS && TSG.getSlotRow ? TSG.ROW_SLOTS[TSG.getSlotRow(pIdx)].name : '';
              this.swapIdx = null;
              TSG.Audio.playSFX('confirm');
              this.say('已交换阵位：' + a.name + '(' + rowB + ') ⇄ ' + b.name + '(' + rowA + ')！', 'formation');
            }
          } else {
            var rIdx = this.state.reserves.findIndex(function (r) { return r.id === target.id; });
            if (this.swapIdx !== null && rIdx >= 0) {
              var outG = this.state.party[this.swapIdx];
              var inG = this.state.reserves[rIdx];
              this.state.party[this.swapIdx] = inG;
              this.state.reserves[rIdx] = outG;
              if (this.state.strategistId === outG.id) this.state.strategistId = inG.id;
              if (this.state.governors && inG && inG.id) {
                Object.keys(this.state.governors).forEach(function (tid) {
                  if (self.state.governors[tid] === inG.id) delete self.state.governors[tid];
                });
              }
              this.swapIdx = null;
              TSG.Audio.playSFX('confirm');
              this.say(inG.name + ' 已替换 ' + outG.name + ' 出阵！', 'formation');
              return;
            }
            if (this.state.party.length >= TSG.CONFIG.MAX_PARTY) {
              this.say('出阵队伍已满 5 人，请先选中出阵武将换位或调离！', 'formation');
              return;
            }
            var joined = this.state.reserves.splice(rIdx, 1)[0];
            this.state.party.push(joined);
            if (this.state.governors && joined && joined.id) {
              Object.keys(this.state.governors).forEach(function (tid) {
                if (self.state.governors[tid] === joined.id) delete self.state.governors[tid];
              });
            }
            TSG.Audio.playSFX('confirm');
            this.say(joined.name + ' 已加入出阵队伍！', 'formation');
          }
        }
        return;
      }

      if (this.mode === 'affairs') {
        var afItems = this.getAffairsItems();
        var opts = afItems.length;
        if (this.subIdx >= opts) this.subIdx = opts - 1;
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + opts) % opts; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % opts; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var pickedAf = afItems[this.subIdx];
          if (!pickedAf) return;
          TSG.Audio.playSFX('confirm');
          if (pickedAf.kind === 'tax') {
            // 征收军饷
            if (this.state.taxStepsLeft > 0) {
              this.say('税收尚在筹备中，请外出征战或移动 ' + this.state.taxStepsLeft + ' 步后再来。', 'affairs');
              return;
            }
            var income = 0;
            Object.keys(TSG.TOWNS).forEach(function (tid) {
              if (self.state.townOwners[tid] === self.state.factionId) {
                income += TSG.TOWNS[tid].tax || 180;
              }
            });
            this.state.gold += income;
            this.state.taxStepsLeft = 24;
            TSG.Audio.playSFX('buy');
            this.say('征收各城赋税完毕！获得军饷 ' + income + ' 金！', 'affairs');
          } else if (pickedAf.kind === 'train') {
            // 操练扩军
            var trainCost = 180;
            if (this.state.gold < trainCost) {
              this.say('黄金不足！操练扩军需要 ' + trainCost + ' 金。', 'affairs');
              return;
            }
            this.state.gold -= trainCost;
            var leveled = [];
            this.state.party.forEach(function (g) {
              g.soldiers = g.maxSoldiers;
              g.exp += 120;
              while (g.lv < TSG.CONFIG.MAX_LEVEL && g.exp >= g.nextExp) {
                g.exp -= g.nextExp;
                g.lv++;
                TSG.recalcGeneral(g, self.state);
                leveled.push(g.name + 'Lv' + g.lv);
              }
            });
            TSG.Audio.playSFX(leveled.length ? 'levelUp' : 'heal');
            var msg = '操练完成！全军满编并各获 120 经验！';
            if (leveled.length) msg += ' 升级: ' + leveled.slice(0, 3).join('、');
            this.say(msg, 'affairs');
          } else if (pickedAf.kind === 'recruit') {
            // 寻访在野名将
            var hid = this.town.hiddenGeneral;
            if (!hid) {
              this.say('本城暂无隐居名将的消息。', 'affairs');
              return;
            }
            var already = this.getAllGenerals().some(function (g) { return g.id === hid; });
            if (already || (this.state.recruitedHidden && this.state.recruitedHidden[hid])) {
              this.say('本城名将已归入帐下，不必再访。', 'affairs');
              return;
            }
            var costH = this.town.hiddenCost || 300;
            if (this.state.gold < costH) {
              var tplN = TSG.GENERALS[hid].name;
              this.say('探得「' + tplN + '」隐居于此，需礼金 ' + costH + ' 金相聘。', 'affairs');
              return;
            }
            this.state.gold -= costH;
            this.state.recruitedHidden = this.state.recruitedHidden || {};
            this.state.recruitedHidden[hid] = true;
            var lv = Math.max(4, this.state.party[0].lv);
            var ng = TSG.createGeneral(hid, lv);
            if (this.state.party.length < TSG.CONFIG.MAX_PARTY) {
              this.state.party.push(ng);
              TSG.Audio.playSFX('recruit');
              this.say('三顾茅庐终见奇才！「' + ng.name + '」加入出阵队伍！', 'affairs');
            } else {
              this.state.reserves.push(ng);
              TSG.Audio.playSFX('recruit');
              this.say('「' + ng.name + '」欣然归附！已前往编成所待命。', 'affairs');
            }
          } else if (pickedAf.kind === 'promote') {
            this.mode = 'promote';
            this.subIdx = 0;
          } else if (pickedAf.kind === 'governor') {
            this.mode = 'governor';
            this.subIdx = 0;
          } else if (pickedAf.kind === 'branch' && pickedAf.branch && TSG.Branch) {
            TSG.Branch.start(this.state, pickedAf.branch.id, null, { returnScene: 'town', returnTown: this.town });
          } else if (pickedAf.kind === 'storyFlow' && TSG.Game && typeof TSG.Game.checkAndTriggerStoryFlow === 'function') {
            var townRef = this.town;
            TSG.Game.checkAndTriggerStoryFlow({ trigger: 'manual', townId: townRef ? townRef.id : null });
          } else if (pickedAf.kind === 'back') {
            this.mode = 'menu';
          }
        }
        return;
      }

      if (this.mode === 'governor') {
        var resList = this.state.reserves || [];
        var govLen = resList.length + 1;
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + govLen) % govLen; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % govLen; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'affairs'; this.subIdx = 4; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          this.state.governors = this.state.governors || {};
          if (this.subIdx >= resList.length) {
            delete this.state.governors[this.town.id];
            TSG.Audio.playSFX('cancel');
            this.say('已卸任本城太守。', 'governor');
          } else {
            var govG = resList[this.subIdx];
            Object.keys(this.state.governors).forEach(function (tid) {
              if (self.state.governors[tid] === govG.id) delete self.state.governors[tid];
            });
            this.state.governors[this.town.id] = govG.id;
            TSG.Audio.playSFX('confirm');
            this.say('已委任编外武将「' + govG.name + '」暂理本城政务（仅影响城内民情，无战斗加成）。', 'governor');
          }
        }
        return;
      }

      if (this.mode === 'promote') {
        var pp = this.state.party;
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + pp.length) % pp.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % pp.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'affairs'; this.subIdx = 3; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var pg = pp[this.subIdx];
          var res = TSG.promoteGeneral(pg, this.state);
          TSG.Audio.playSFX(res.ok ? 'levelUp' : 'cancel');
          this.say(res.msg, 'promote');
        }
        return;
      }

      if (this.mode === 'campBuffs') {
        var edictIds = TSG.CAMP_EDICT_IDS || [];
        var supplyIds = TSG.TOWN_SUPPLY_IDS || [];
        var curList = this.campCol === 0 ? edictIds : supplyIds;
        if (action === 'left' || action === 'right') {
          this.campCol = this.campCol === 0 ? 1 : 0;
          this.subIdx = Math.min(this.subIdx, (this.campCol === 0 ? edictIds.length : supplyIds.length) - 1);
          TSG.Audio.playSFX('cursor');
        } else if (action === 'up') {
          this.subIdx = (this.subIdx - 1 + curList.length) % curList.length;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'down') {
          this.subIdx = (this.subIdx + 1) % curList.length;
          TSG.Audio.playSFX('cursor');
        } else if (action === 'cancel') {
          this.mode = 'menu';
          TSG.Audio.playSFX('cancel');
        } else if (action === 'confirm' && TSG.Buffs && TSG.BUFF_DEFS) {
          var bid = curList[this.subIdx];
          var bdef = TSG.BUFF_DEFS[bid];
          if (!bdef) return;
          if (this.campCol === 0) {
            TSG.Buffs.add(this.state, {
              id: bid,
              source: 'camp',
              battlesLeft: -1,
              stackGroup: 'camp_edict',
              payload: {},
            });
            TSG.Audio.playSFX('ui_seal');
            this.say('已颁布军令【' + bdef.name + '】！（全军常驻生效）', 'campBuffs');
          } else {
            var price = bdef.price || 150;
            if ((this.state.gold || 0) < price) {
              TSG.Audio.playSFX('cancel');
              this.say('黄金不足！采买【' + bdef.name + '】需要 ' + price + 'G。', 'campBuffs');
            } else {
              this.state.gold -= price;
              TSG.Buffs.add(this.state, {
                id: bid,
                source: 'camp',
                battlesLeft: bdef.battles || 5,
                stackGroup: 'town_supply',
                payload: {},
              });
              TSG.Audio.playSFX('heal');
              this.say('已采买军需【' + bdef.name + '】（-' + price + 'G，持续 ' + (bdef.battles || 5) + ' 战）！', 'campBuffs');
            }
          }
        }
        return;
      }

      if (this.mode === 'fastTravel') {
        var ownedTowns = Object.keys(TSG.TOWNS || {}).filter(function (tid) {
          var tw = TSG.TOWNS[tid];
          return ((self.state.townOwners && self.state.townOwners[tid]) || tw.defaultOwner) === self.state.factionId;
        }).map(function (tid) { return TSG.TOWNS[tid]; });
        if (ownedTowns.length === 0) { this.mode = 'menu'; return; }
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + ownedTowns.length) % ownedTowns.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % ownedTowns.length; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var ftT = ownedTowns[this.subIdx];
          if (ftT && TSG.Game && TSG.Game.fastTravelToTown) {
            TSG.Game.fastTravelToTown(ftT.id);
          }
        }
        return;
      }

      if (this.mode === 'saveSlot') {
        if (action === 'up') { this.subIdx = (this.subIdx + 2) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % 3; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          var ok = TSG.Save.save(this.subIdx + 1, this.state);
          TSG.Audio.playSFX(ok ? 'confirm' : 'cancel');
          this.say(ok ? '已成功存档至栏位 ' + (this.subIdx + 1) + '！' : '存档失败，请检查浏览器存储权限。', 'menu');
        }
      }
    },

    render: function (ctx) {
      var W = TSG.CONFIG.WIDTH;
      var H = TSG.CONFIG.HEIGHT;
      var ren = R();
      var self = this;
      var leftW = 244;
      var rightX = leftW + 32;
      var rightW = W - rightX - 16;
      var rightH = 382;
      var botY = H - 126;
      var botH = 110;
      if (TSG.UIHitbox) {
        TSG.UIHitbox.setRightClick(function () { self.handleKey('cancel'); });
        TSG.UIHitbox.setWheel(function (dy) { if (self.mode !== 'message') self.handleKey(dy > 0 ? 'down' : 'up'); });
      }

      // 城内复古背景
      ctx.fillStyle = '#181e30';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#252e4a';
      ctx.fillRect(0, 0, W, 102);
      ctx.fillStyle = '#38466e';
      ctx.fillRect(0, 98, W, 6);

      // 城门剪影装饰
      ctx.fillStyle = '#2d2925';
      ctx.fillRect(68, 40, 148, 62);
      ctx.fillRect(W - 216, 40, 148, 62);
      ctx.fillStyle = '#131110';
      ctx.fillRect(118, 62, 48, 40);
      ctx.fillRect(W - 166, 62, 48, 40);

      // 顶部信息
      ren.drawBox(ctx, 14, 14, W - 28, 70);
      var meta = TSG.FACTION_META[this.state.factionId] || TSG.FACTION_META.shu;
      var ch = TSG.CHAPTERS[this.state.chapterIdx || 0] || TSG.CHAPTERS[0];
      ren.drawText(ctx, this.town.name, 34, 24, C.gold, 26, 'left', true);
      var nameW = (this.town.name || '').length * 26;
      if (ctx.measureText) {
        ctx.save();
        ctx.font = 'bold 26px ' + TSG.CONFIG.FONT;
        var nm = ctx.measureText(this.town.name || '');
        if (nm && typeof nm.width === 'number' && nm.width > 0) nameW = nm.width;
        ctx.restore();
      }
      var descX = Math.max(195, 34 + Math.ceil(nameW) + 16);
      ren.drawText(ctx, '[' + meta.name + '军据点]  ' + this.town.desc, descX, 32, '#dce6ff', 15);
      ren.drawText(ctx, '黄金: ' + this.state.gold + '    策略: ' + this.state.sp + '/' + TSG.getMaxSP(this.getStrategist(), this.state) + '    当前章节: 第' + ch.num + '章·' + ch.year + '「' + ch.title + '」', 34, 58, '#9ae6b4', 14);

      // 主菜单
      var innLabel = this.town.freeInn ? '宿屋休整 (免费)' : ('宿屋休整 (' + Math.max(40, this.town.tier * 35) + 'G)');
      var mainItems = [innLabel, '武器防具店', '装备换装', '铁匠铺强化', '军略技能树', '酒馆打听情报', '编成所 / 军师', '城池内政', '军令与补给', '驿站传送', '存档记录', '出城征战'];
      ren.drawMenu(ctx, 16, 114, leftW, 382, mainItems, this.idx, {
        lineH: 30, size: 14, staticCursor: this.mode !== 'menu',
        hitboxPrefix: 'town_main',
        onItemHover: function (i) { if (self.mode === 'menu') self.idx = i; },
        onItemClick: function (i) {
          if (self.mode === 'message') { self.handleKey('confirm'); return; }
          self.mode = 'menu';
          self.idx = i;
          self.handleKey('confirm');
        },
      });

      // 右侧面板
      if (this.mode === 'campBuffs') {
        var eIds = TSG.CAMP_EDICT_IDS || [];
        var sIds = TSG.TOWN_SUPPLY_IDS || [];
        var actEdict = (TSG.Buffs && TSG.Buffs.getActive(this.state, { stackGroup: 'camp_edict' })[0]) || null;
        var actSupply = (TSG.Buffs && TSG.Buffs.getActive(this.state, { stackGroup: 'town_supply' })[0]) || null;
        var halfW = Math.floor((rightW - 14) / 2);

        ren.drawBox(ctx, rightX, 114, halfW, rightH, this.campCol === 0 ? C.gold : C.boxInner);
        ren.drawText(ctx, '出征军令（免费·常驻）', rightX + 16, 128, C.gold, 15, 'left', true);
        eIds.forEach(function (eid, i) {
          var def = TSG.BUFF_DEFS[eid];
          var isSel = self.campCol === 0 && self.subIdx === i;
          var isOn = actEdict && actEdict.id === eid;
          var iy = 164 + i * 74;
          ren.drawBox(ctx, rightX + 12, iy, halfW - 24, 62, isSel ? C.gold : (isOn ? C.hpGreen : C.boxInner));
          ren.drawText(ctx, (isSel ? '▶ ' : '') + def.name, rightX + 22, iy + 12, isSel ? C.gold : C.text, 14, 'left', isSel || isOn);
          if (isOn) ren.drawText(ctx, '[生效中]', rightX + halfW - 20, iy + 12, C.hpGreen, 12, 'right', true);
          ren.drawText(ctx, def.short || def.name, rightX + 22, iy + 36, C.dim, 12);
          if (TSG.UIHitbox) {
            (function (idx) {
              TSG.UIHitbox.register(
                'camp_edict_' + idx, rightX + 12, iy, halfW - 24, 62,
                function () { self.campCol = 0; self.subIdx = idx; self.handleKey('confirm'); },
                function () { self.campCol = 0; self.subIdx = idx; }
              );
            })(i);
          }
        });

        var sx = rightX + halfW + 14;
        ren.drawBox(ctx, sx, 114, halfW, rightH, this.campCol === 1 ? C.gold : C.boxInner);
        ren.drawText(ctx, '名城风物补给（5战）', sx + 16, 128, C.gold, 15, 'left', true);
        sIds.forEach(function (sid, i) {
          var def = TSG.BUFF_DEFS[sid];
          var isSel = self.campCol === 1 && self.subIdx === i;
          var isOn = actSupply && actSupply.id === sid;
          var iy = 164 + i * 74;
          ren.drawBox(ctx, sx + 12, iy, halfW - 24, 62, isSel ? C.gold : (isOn ? C.hpGreen : C.boxInner));
          ren.drawText(ctx, (isSel ? '▶ ' : '') + def.name, sx + 22, iy + 12, isSel ? C.gold : C.text, 14, 'left', isSel || isOn);
          ren.drawText(ctx, (def.price || 150) + 'G', sx + halfW - 20, iy + 12, C.gold, 12, 'right', true);
          ren.drawText(ctx, isOn ? ('[生效中·剩' + actSupply.battlesLeft + '战]') : '采买后持续 5 战', sx + 22, iy + 36, isOn ? C.hpGreen : C.dim, 12);
          if (TSG.UIHitbox) {
            (function (idx) {
              TSG.UIHitbox.register(
                'camp_supply_' + idx, sx + 12, iy, halfW - 24, 62,
                function () { self.campCol = 1; self.subIdx = idx; self.handleKey('confirm'); },
                function () { self.campCol = 1; self.subIdx = idx; }
              );
            })(i);
          }
        });

        ren.drawBox(ctx, 16, botY, W - 32, botH);
        var selId = this.campCol === 0 ? eIds[this.subIdx] : sIds[this.subIdx];
        var selDef = selId && TSG.BUFF_DEFS[selId];
        if (selDef) {
          ren.drawText(ctx, '【' + selDef.name + '】' + (this.campCol === 0 ? '  (出征军令 · 切令覆盖旧令)' : ('  (风物补给 · ' + (selDef.price || 150) + 'G / 5战)')), 34, botY + 18, C.gold, 15, 'left', true);
          ren.drawWrappedText(ctx, selDef.desc, 34, botY + 46, W - 68, 22, C.text, 14);
        }
        ren.drawText(ctx, '←→ 切换栏位   ↑↓ 选择   Enter 颁布/采买   X / ESC 返回', 34, botY + 80, C.dim, 12);
        return;
      }

      if (this.mode === 'shop') {
        var list = TSG.SHOPS[this.town.tier] || TSG.SHOPS[1];
        var sItems = list.map(function (id) {
          var it = TSG.ITEMS[id];
          var wTag = self.getWeaponShortTag(it);
          return wTag + it.name + '  [' + (TSG.SLOT_NAMES[it.type] || '消耗') + ']  ' + it.price + 'G';
        });
        sItems.push('[出售军械库装备]');
        var pg = Math.max(0, Math.min(Math.max(0, sItems.length - 11), this.subIdx - 5));
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, sItems.slice(pg, pg + 11), this.subIdx - pg, {
          lineH: 31, size: 15, hitboxPrefix: 'town_shop',
          onItemHover: function (i) { self.subIdx = pg + i; },
          onItemClick: function (i) {
            var idx = pg + i;
            if (self.subIdx === idx) self.handleKey('confirm');
            else { self.subIdx = idx; if (TSG.Audio) TSG.Audio.playSFX('cursor'); }
          },
        });
        var cur = this.subIdx < list.length ? TSG.ITEMS[list[this.subIdx]] : null;
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        if (cur) {
          var curWm = this.getWeaponMeta(cur);
          ren.drawText(ctx, cur.name + '（' + cur.price + ' 金）', 36, botY + 18, C.gold, 17, 'left', true);
          if (curWm) {
            this.drawWeaponBadgeLine(ctx, ren, cur, 290, botY + 20);
          }
          ren.drawText(ctx, cur.desc, 36, botY + 50, C.text, 16);
          ren.drawText(ctx, '购买后装备自动存入军械库 | Enter/双击 购买 | 右键/X 返回', 36, botY + 80, C.dim, 13);
        } else {
          ren.drawText(ctx, '出售军械库中的多余装备（半价回收，含强化折价）', 36, botY + 38, C.gold, 16, 'left', true);
        }
        ren.drawBox(ctx, W - 156, botY + 20, 120, 34, C.gold);
        ren.drawText(ctx, cur ? '确认购买' : '进入出售', W - 96, botY + 29, C.gold, 13, 'center', true);
        ren.drawBox(ctx, W - 156, botY + 62, 120, 30, C.boxInner);
        ren.drawText(ctx, '返回', W - 96, botY + 70, C.text, 12, 'center', false);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('shop_buy', W - 156, botY + 20, 120, 34, function () { self.handleKey('confirm'); });
          TSG.UIHitbox.register('shop_back', W - 156, botY + 62, 120, 30, function () { self.handleKey('cancel'); });
        }
      } else if (this.mode === 'sellGear') {
        var bList = (this.state.gearBag || []).map(function (ent) {
          var it = TSG.ITEMS[ent.id];
          var val = it && it.price ? Math.floor(it.price * 0.5) + (ent.plus || 0) * 50 : 120;
          return self.getWeaponShortTag(it) + (it ? it.name : ent.id) + (ent.plus ? '+' + ent.plus : '') + '  回收 ' + val + 'G';
        });
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, bList.length ? bList.slice(0, 11) : ['军械库空空如也'], this.subIdx, {
          lineH: 31, size: 15, hitboxPrefix: 'town_sell',
          onItemHover: function (i) { if (bList.length) self.subIdx = i; },
          onItemClick: function (i) {
            if (!bList.length) return;
            if (self.subIdx === i) self.handleKey('confirm');
            else { self.subIdx = i; if (TSG.Audio) TSG.Audio.playSFX('cursor'); }
          },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, 'Enter/双击 出售选中装备 | 右键/X 返回商店', 36, botY + 40, C.gold, 16, 'left', true);
        if (bList.length) {
          ren.drawBox(ctx, W - 156, botY + 34, 120, 36, C.gold);
          ren.drawText(ctx, '出售选中', W - 96, botY + 44, C.gold, 13, 'center', true);
          if (TSG.UIHitbox) {
            TSG.UIHitbox.register('sell_confirm', W - 156, botY + 34, 120, 36, function () { self.handleKey('confirm'); });
          }
        }
      } else if (this.mode === 'forge') {
        var slots6 = TSG.EQUIP_SLOTS;
        var fList = this.state.party.map(function (g) {
          TSG.syncLegacyEquipFields(g);
          var sl = slots6[self.forgeSlot];
          var eid = g.equip[sl];
          var epl = g.equipPlus[sl] || 0;
          var eIt = eid ? TSG.ITEMS[eid] : null;
          var nm = eIt ? (self.getWeaponShortTag(eIt) + eIt.name + (epl ? '+' + epl : '')) : '（空）';
          return g.name + '   [' + TSG.SLOT_NAMES[sl] + ']  ' + nm;
        });
        ren.drawMenu(ctx, rightX, 114, rightW, 270, fList, this.subIdx, {
          lineH: 42, size: 15, hitboxPrefix: 'town_forge',
          onItemHover: function (i) { self.subIdx = i; },
          onItemClick: function (i) {
            if (self.subIdx === i) self.handleKey('confirm');
            else { self.subIdx = i; if (TSG.Audio) TSG.Audio.playSFX('cursor'); }
          },
        });
        // 6 格槽位点击标签栏（支持鼠标直切锻造部位）
        var pillGap = 8;
        var pillW = Math.floor((rightW - pillGap * (slots6.length - 1)) / slots6.length);
        slots6.forEach(function (sl, si) {
          var px = rightX + si * (pillW + pillGap);
          var py = 398;
          var activeSl = self.forgeSlot === si;
          ren.drawBox(ctx, px, py, pillW, 38, activeSl ? C.gold : C.boxInner);
          ren.drawText(ctx, TSG.SLOT_NAMES[sl], px + pillW / 2, py + 11, activeSl ? C.gold : C.text, 13, 'center', activeSl);
          if (TSG.UIHitbox) {
            (function (idx) {
              TSG.UIHitbox.register('forge_slot_' + idx, px, py, pillW, 38, function () {
                self.forgeSlot = idx;
                if (TSG.Audio) TSG.Audio.playSFX('cursor');
              });
            })(si);
          }
        });
        var selG = this.state.party[this.subIdx];
        var slName = slots6[this.forgeSlot];
        var eq = selG ? selG.equip[slName] : null;
        var eqItem = eq ? TSG.ITEMS[eq] : null;
        var pl = selG ? (selG.equipPlus[slName] || 0) : 0;
        var fCost = 120 + pl * 90;
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '铁匠铺（六格全支持）：←/→ 切换槽位（当前:' + TSG.SLOT_NAMES[slName] + '） | Enter 强化', 36, botY + 14, C.gold, 15, 'left', true);
        if (eqItem) {
          ren.drawText(ctx, '当前：' + eqItem.name + (pl ? '+' + pl : '') + (pl >= 10 ? '（已满级）' : ('  → 强化至+' + (pl + 1) + ' 费用 ' + fCost + 'G')), 36, botY + 42, '#9ae6b4', 15);
          var perLvHint = slName === 'weapon' ? '每级强化：攻击 +4' : (slName === 'mount' ? '每级强化：速度 +3' : (slName === 'book' ? '每级强化：智力 +2' : '每级强化：防御 +3'));
          ren.drawText(ctx, perLvHint + '（上限 +10）', 36, botY + 68, '#cbd6f5', 13);
          if (slName === 'weapon') {
            this.drawWeaponBadgeLine(ctx, ren, eqItem, 300, botY + 68);
          }
        } else {
          ren.drawText(ctx, '该部位尚未装备任何器材', 36, botY + 46, C.dim, 15);
        }
        ren.drawText(ctx, '现有黄金: ' + this.state.gold + '   按 X 返回', 36, botY + 88, C.dim, 12);
      } else if (this.mode === 'formation') {
        var all = this.getAllGenerals();
        var pageSize = 12;
        var pageStart = Math.max(0, Math.min(all.length - pageSize, this.subIdx - 5));
        if (all.length <= pageSize) pageStart = 0;
        var slice = all.slice(pageStart, pageStart + pageSize);
        var fItems = slice.map(function (g) {
          var pIdx = self.state.party.findIndex(function (p) { return p.id === g.id; });
          var isSt = self.state.strategistId === g.id;
          var roleObj = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          var rShort = roleObj ? roleObj.short : '';
          var rowTag = '[备]';
          if (pIdx >= 0) {
            var rKey = TSG.getSlotRow ? TSG.getSlotRow(pIdx) : (pIdx <= 1 ? 'front' : (pIdx === 2 ? 'mid' : 'back'));
            rowTag = '[' + ((TSG.ROW_SLOTS && TSG.ROW_SLOTS[rKey]) ? TSG.ROW_SLOTS[rKey].name : '阵') + ']';
          }
          var swapMark = (self.swapIdx !== null && pIdx === self.swapIdx) ? '★' : '';
          return swapMark + rowTag + (isSt ? '[师]' : '') + (g.wounded ? '[伤]' : '') + ' ' + g.name + (rShort ? '·' + rShort : '') + ' Lv' + g.lv + ' 武' + g.str + ' 智' + g.int + ' 速' + g.spd;
        });
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, fItems, this.subIdx - pageStart, {
          lineH: 29, size: 13, hitboxPrefix: 'town_form',
          onItemHover: function (i) { self.subIdx = pageStart + i; },
          onItemClick: function (i) { self.subIdx = pageStart + i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        var curF = all[this.subIdx];
        var curPIdx = curF ? this.state.party.findIndex(function (p) { return p.id === curF.id; }) : -1;
        ren.drawBox(ctx, W - 156, botY + 14, 120, 30, C.gold);
        ren.drawText(ctx, '任命军师', W - 96, botY + 22, C.gold, 12, 'center', true);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('form_strategist', W - 156, botY + 14, 120, 30, function () { self.handleKey('right'); });
        }
        var curRole = (curF && TSG.getGeneralRole) ? TSG.getGeneralRole(curF) : null;
        var curPass = (curF && TSG.getGeneralPassive) ? TSG.getGeneralPassive(curF.id) : null;
        var syns = TSG.getActiveSynergies ? TSG.getActiveSynergies(this.state.party) : [];
        if (this.swapIdx !== null && this.state.party[this.swapIdx]) {
          ren.drawText(ctx, '换位模式：已选【' + this.state.party[this.swapIdx].name + '】→ 选另一人Enter互换 / 再按Enter调出 / X取消', 34, botY + 14, C.gold, 14, 'left', true);
        } else {
          ren.drawText(ctx, '编成所：Enter 选定换位/入阵（双击出阵将调离）  |  ←/→ 任命军师', 34, botY + 14, C.gold, 14, 'left', true);
        }
        if (curF) {
          var rowTxt = '';
          if (curPIdx >= 0 && TSG.getSlotRow && TSG.ROW_SLOTS) {
            var rm = TSG.ROW_SLOTS[TSG.getSlotRow(curPIdx)];
            rowTxt = rm.name + '（' + rm.desc + '）  ';
          }
          var stTrait = (curF && TSG.getStrategistTrait) ? TSG.getStrategistTrait(curF) : null;
          var pTxt = curPass ? ('被动【' + curPass.name + '】' + curPass.desc) : (curRole ? curRole.desc : '');
          if (stTrait && curF.id === this.state.strategistId) pTxt = '军师特质【' + stTrait.name + '】' + stTrait.desc;
          ren.drawText(ctx, curF.name + (curRole ? (' [' + curRole.name + ']  ') : '  ') + rowTxt + pTxt, 34, botY + 46, '#C8A252', 12);
        }
        var synTxt = syns.length > 0
          ? ('激活羁绊：' + syns.map(function (s) { return '「' + s.name + '」' + s.desc; }).join('  ·  '))
          : '激活羁绊：暂无（尝试组合桃园/五虎/卧龙传承/双璧等阵容）';
        ren.drawText(ctx, synTxt.length > 74 ? (synTxt.slice(0, 74) + '…') : synTxt, 34, botY + 76, syns.length > 0 ? '#fbbf24' : '#9aa4c8', 12);
      } else if (this.mode === 'affairs') {
        var afList = this.getAffairsItems();
        if (this.subIdx >= afList.length) this.subIdx = afList.length - 1;
        var afLineH = afList.length > 6 ? 38 : 44;
        ren.drawMenu(ctx, rightX, 114, rightW, Math.max(316, afList.length * afLineH + 28), afList.map(function (it) { return it.label; }), this.subIdx, {
          lineH: afLineH, size: 15, hitboxPrefix: 'town_affairs',
          onItemHover: function (i) { self.subIdx = i; },
          onItemClick: function (i) { self.subIdx = i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '城池内政：征税扩军、寻访名将、晋升官职、委任编外太守（仅影响城内民情）与支线告示。', 36, botY + 40, '#dbe4ff', 15);
      } else if (this.mode === 'governor') {
        var rGovs = this.state.reserves || [];
        var curGovTown = this.state.governors && this.state.governors[this.town.id];
        var gItems = rGovs.map(function (g) {
          return g.name + '  Lv' + g.lv + (curGovTown === g.id ? '  [现任]' : '');
        });
        gItems.push('［卸任当前太守］');
        ren.drawMenu(ctx, rightX, 114, rightW, 286, gItems, this.subIdx, {
          lineH: 38, size: 15, hitboxPrefix: 'town_governor',
          onItemHover: function (i) { self.subIdx = i; },
          onItemClick: function (i) { self.subIdx = i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '委任太守：仅可从编外武将中选择；调回主力队时自动卸任。仅影响城内民情，无战斗加成。', 36, botY + 40, '#E6DEC8', 14);
      } else if (this.mode === 'promote') {
        var pList = this.state.party.map(function (g) {
          var rk = TSG.getRankMeta(g);
          var rIdx = typeof g.rank === 'number' ? g.rank : 0;
          var nxt = rIdx < TSG.RANKS.length - 1 ? TSG.RANKS[rIdx + 1] : null;
          return g.name + '  Lv' + g.lv + '  [' + rk.name + ']  → ' + (nxt ? (nxt.name + ' (Lv' + nxt.reqLv + '/' + nxt.cost + 'G)') : '已封顶');
        });
        ren.drawMenu(ctx, rightX, 114, rightW, 270, pList, this.subIdx, {
          lineH: 42, size: 14, hitboxPrefix: 'town_promote',
          onItemHover: function (i) { self.subIdx = i; },
          onItemClick: function (i) { self.subIdx = i; self.handleKey('confirm'); },
        });
        var selP = this.state.party[this.subIdx];
        var rkCur = selP ? TSG.getRankMeta(selP) : TSG.RANKS[0];
        var rTier = selP && typeof selP.rank === 'number' ? selP.rank : 0;
        var rkNxt = rTier < TSG.RANKS.length - 1 ? TSG.RANKS[rTier + 1] : null;
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '官职晋升（全员通用·无专属）：Enter 晋升选中武将 | X 返回内政', 36, botY + 16, C.gold, 15, 'left', true);
        if (rkNxt) {
          var extra = (rkNxt.critBonus ? ' 暴击+' + Math.round(rkNxt.critBonus * 100) + '%' : '') + (rkNxt.magicResist ? ' 策防+' + Math.round(rkNxt.magicResist * 100) + '%' : '');
          ren.drawText(ctx, '下阶「' + rkNxt.name + '」效果：四维+' + rkNxt.statBonus + '  兵力+' + Math.round(rkNxt.hpPct * 100) + '%' + extra + '   需求：Lv.' + rkNxt.reqLv + ' / ' + rkNxt.cost + 'G', 36, botY + 46, '#9ae6b4', 14);
        } else {
          ren.drawText(ctx, '当前已达最高官职「大将军」：四维+' + rkCur.statBonus + '  兵力+' + Math.round(rkCur.hpPct * 100) + '%  暴击+3%  策防+5%', 36, botY + 46, '#ffd85a', 14);
        }
        ren.drawText(ctx, '现有黄金: ' + this.state.gold, 36, botY + 78, C.dim, 13);
      } else if (this.mode === 'fastTravel') {
        var ftTowns = Object.keys(TSG.TOWNS || {}).filter(function (tid) {
          var tw = TSG.TOWNS[tid];
          return ((self.state.townOwners && self.state.townOwners[tid]) || tw.defaultOwner) === self.state.factionId;
        }).map(function (tid) { return TSG.TOWNS[tid]; });
        var ftPage = 10;
        var ftPgStart = Math.max(0, Math.min(Math.max(0, ftTowns.length - ftPage), this.subIdx - 4));
        if (ftTowns.length <= ftPage) ftPgStart = 0;
        var ftLabels = ftTowns.slice(ftPgStart, ftPgStart + ftPage).map(function (tw) {
          var rk = TSG.getMapRegion ? TSG.getMapRegion(tw.x, tw.y) : 'central';
          var rName = (TSG.MAP_REGIONS && TSG.MAP_REGIONS[rk]) ? TSG.MAP_REGIONS[rk].name : '九州';
          var curMark = (self.town && tw.id === self.town.id) ? ' [当前]' : '';
          return '[' + rName + '] ' + tw.name + '  Lv.' + (tw.recLv || 1) + curMark;
        });
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, ftLabels, this.subIdx - ftPgStart, {
          lineH: 34, size: 14, hitboxPrefix: 'town_ft',
          onItemHover: function (i) { self.subIdx = ftPgStart + i; },
          onItemClick: function (i) { self.subIdx = ftPgStart + i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '驿站传送：免费直达任意已占领据点城门外（共 ' + ftTowns.length + ' 座）。', 36, botY + 30, C.gold, 15, 'left', true);
        ren.drawText(ctx, '↑↓ / 滚轮 选择 · Enter / 点击 出发 · X / 右键 返回', 36, botY + 66, C.dim, 13);
      } else if (this.mode === 'saveSlot') {
        var slots = [1, 2, 3].map(function (s) {
          var sum = TSG.Save.getSummary(s);
          return sum
            ? ('栏位' + s + ': 第' + sum.chapterNum + '章 ' + sum.chapterTitle + '  ' + sum.owned + '/' + sum.totalTowns + '城  ' + sum.gold + 'G')
            : ('栏位' + s + ': 空');
        });
        ren.drawMenu(ctx, rightX, 114, rightW, 200, slots, this.subIdx, {
          lineH: 48, size: 15, hitboxPrefix: 'town_save',
          onItemHover: function (i) { self.subIdx = i; },
          onItemClick: function (i) { self.subIdx = i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, '请选择存档栏位（覆盖保存）', 36, botY + 40, C.gold, 17, 'left', true);
      } else {
        // 队伍概况面板
        ren.drawBox(ctx, rightX, 114, rightW, rightH);
        ren.drawText(ctx, '当前出阵队伍', rightX + 26, 134, C.gold, 18, 'left', true);
        var activeSynsTown = TSG.getActiveSynergies ? TSG.getActiveSynergies(this.state.party) : [];
        if (activeSynsTown.length > 0) {
          ren.drawText(ctx, '羁绊: ' + activeSynsTown.map(function (s) { return s.name; }).join(' · '), rightX + rightW - 26, 136, '#fbbf24', 12, 'right', true);
        }
        this.state.party.forEach(function (g, i) {
          var gy = 172 + i * 62;
          var isSt = g.id === self.state.strategistId;
          var wItem = g.weapon ? TSG.ITEMS[g.weapon] : null;
          var wName = wItem ? (self.getWeaponShortTag(wItem) + wItem.name + (g.weaponPlus ? '+' + g.weaponPlus : '')) : '无';
          var aName = g.armor ? (TSG.ITEMS[g.armor].name + (g.armorPlus ? '+' + g.armorPlus : '')) : '无';
          var rKey = TSG.getSlotRow ? TSG.getSlotRow(i) : (i <= 1 ? 'front' : (i === 2 ? 'mid' : 'back'));
          var rMeta = (TSG.ROW_SLOTS && TSG.ROW_SLOTS[rKey]) || { short: '前', color: '#f59e0b' };
          var roleMeta = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          if (ren.drawPortrait) ren.drawPortrait(ctx, rightX + 24, gy - 4, 48, g);
          var rkTag = (g.rank && TSG.getRankMeta) ? (' [' + TSG.getRankMeta(g).name + ']') : '';
          ren.drawText(ctx, '[' + rMeta.short + ']', rightX + 82, gy + 1, rMeta.color || '#f59e0b', 12, 'left', true);
          ren.drawText(ctx, g.name + (isSt ? '(师)' : '') + (g.wounded ? '[伤]' : '') + (roleMeta ? ('·' + roleMeta.short) : '') + rkTag, rightX + 108, gy, g.wounded ? '#B83B2A' : '#E6DEC8', 14, 'left', true);
          ren.drawText(ctx, 'Lv' + g.lv + ' 武' + g.str + ' 智' + g.int + ' 速' + g.spd, rightX + 318, gy + 1, '#cbd6f5', 12);
          ren.drawText(ctx, '武:' + wName + '  防:' + aName, rightX + 86, gy + 24, '#9ae6b4', 12);
          ren.drawText(ctx, g.soldiers + '/' + g.maxSoldiers, rightX + rightW - 28, gy, '#9ae6b4', 14, 'right');
          ren.drawBar(ctx, rightX + rightW - 188, gy + 24, 160, 8, g.soldiers / g.maxSoldiers, C.hpGreen);
        });

        ren.drawBox(ctx, 16, botY, W - 32, botH);
        if (this.mode === 'message') {
          ren.drawWrappedText(ctx, this.message, 36, botY + 20, W - 96, 26, C.text, 16, false);
          ren.drawText(ctx, '▼', W - 48, botY + 76, C.gold, 15);
          if (TSG.UIHitbox) {
            TSG.UIHitbox.register('town_msg_dismiss', 0, 0, W, H, function () { self.handleKey('confirm'); });
          }
        } else {
          ren.drawText(ctx, this.town.name + '太守：「欢迎主公回城休整，若有需要随时吩咐。」', 36, botY + 38, '#dbe4ff', 16);
        }
      }
      if (this.mode === 'skillTree') {
        ren.drawSkillTree(ctx, 44, 52, W - 88, H - 104, this.state, this.treeBranch, this.treeTier, {
          onSelect: function (b, t) { self.treeBranch = b; self.treeTier = t; },
          onActivate: function (b, t) { self.treeBranch = b; self.treeTier = t; self.handleKey('confirm'); },
        });
      }
      if (this.mode === 'equip') {
        ren.drawEquipScreen(ctx, 44, 52, W - 88, H - 104, this.state, this.equipUI, {
          onGenHover: function (i) { self.equipUI.genIdx = i; },
          onGenClick: function (i) { self.equipUI.genIdx = i; self.equipUI.focus = 'slot'; self.equipUI.bagIdx = 0; if (TSG.Audio) TSG.Audio.playSFX('cursor'); },
          onSlotHover: function (i) { self.equipUI.slotIdx = i; },
          onSlotClick: function (i) { self.equipUI.slotIdx = i; self.equipUI.focus = 'bag'; self.equipUI.bagIdx = 0; if (TSG.Audio) TSG.Audio.playSFX('cursor'); },
          onBagHover: function (i) { self.equipUI.bagIdx = i; self.equipUI.focus = 'bag'; },
          onBagClick: function (i) { self.equipUI.bagIdx = i; self.equipUI.focus = 'bag'; self.handleKey('confirm'); },
        });
        var eqUi = this.equipUI;
        var eqGen = this.state.party[eqUi.genIdx] || this.state.party[0];
        var eqSlot = (TSG.EQUIP_SLOTS || [])[eqUi.slotIdx] || 'weapon';
        var eqShowItem = null;
        if (eqSlot === 'weapon') {
          if (eqUi.focus === 'bag') {
            var eqMatch = (this.state.gearBag || []).map(function (entry) {
              return TSG.ITEMS[entry.id];
            }).filter(function (it) { return it && it.type === 'weapon'; });
            if (eqMatch[eqUi.bagIdx]) eqShowItem = eqMatch[eqUi.bagIdx];
          }
          if (!eqShowItem && eqGen && eqGen.equip && eqGen.equip.weapon) {
            eqShowItem = TSG.ITEMS[eqGen.equip.weapon];
          }
          if (eqShowItem && this.getWeaponMeta(eqShowItem)) {
            ctx.fillStyle = 'rgba(11, 14, 32, 0.85)';
            ctx.fillRect(66, 386, W - 132, 32);
            ctx.strokeStyle = this.getWeaponMeta(eqShowItem).color || C.gold;
            ctx.lineWidth = 1;
            ctx.strokeRect(66.5, 386.5, W - 133, 31);
            ren.drawText(ctx, eqShowItem.name, 82, 394, C.gold, 13, 'left', true);
            this.drawWeaponBadgeLine(ctx, ren, eqShowItem, 210, 394);
          }
        }
      }
    },
  };
})();
