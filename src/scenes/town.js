(function () {
  window.TSG = window.TSG || {};

  var R = function () { return TSG.Renderer; };
  var C = TSG.CONFIG.COLORS;
  const shopPageSize=11;

  function quoteGear(entry){
    const item=TSG.ITEMS[entry.id];
    if(entry.locked)return {reason:'此件已锁，请先在行囊的军械页解锁。',label:'已锁定'};
    if(!item||item.unique||item.hidden||!item.price)return {reason:'此物不可变卖。',label:'不可售'};
    const price=Math.floor(item.price*0.5)+(entry.plus||0)*50;
    return {price,label:'回收 '+price+' 金'};
  }
  TSG.TownScene = {
    state: null,
    town: null,
    mode: 'menu', // menu, shop, sellGear, equip, skillTree, formation, affairs, message, saveSlot
    idx: 0,
    subIdx: 0,
    treeBranch: 0,
    treeTier: 0,
    equipUI: { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 },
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

    getMainMenuEntries: function () {
      var innLabel = this.town.freeInn ? '宿屋休整 (免费)' : ('宿屋休整 (' + Math.max(40, this.town.tier * 35) + 'G)');
      var ftMenuOk = TSG.isFastTravelUnlocked ? TSG.isFastTravelUnlocked(this.state) : false;
      var entries = [
        { key: 'inn', label: innLabel },
        { key: 'shop', label: '武器防具店' },
        { key: 'equip', label: '装备换装' },
        { key: 'rumor', label: '酒馆打听情报' },
        { key: 'formation', label: '编成所 / 军师' },
        { key: 'fastTravel', label: ftMenuOk ? '驿站传送' : { label: '驿站传送（未通驿）', disabled: true } },
        { key: 'save', label: '存档记录' },
      ];
      if(this.fromWalk)entries=[
        {key:'formation',label:'编队 / 军师'},
        {key:'talk',label:'营中闲话'},
        {key:'equip',label:'装备换装'},
        {key:'save',label:'存档记录'},
        {key:'fastTravel',label:ftMenuOk?'驿站传送':{label:'驿站传送（未通驿）',disabled:true}}
      ];
      // P0-2: 不恢复「城池内政」前提下，开放己方城隐藏名将招募与外传支线入口
      if (this.town && this.state && this.state.townOwners && this.state.townOwners[this.town.id] === (this.state.factionId || 'shu')) {
        var hid = this.town.hiddenGeneral;
        if (hid && TSG.GENERALS && TSG.GENERALS[hid]) {
          var ownedH = this.getAllGenerals().some(function (g) { return g.id === hid; }) ||
            (this.state.recruitedHidden && this.state.recruitedHidden[hid]);
          if (!ownedH) {
            entries.push({ key: 'recruitHidden', label: '招贤纳士 (' + (this.town.hiddenCost || 300) + 'G)' });
          }
        }
        if (TSG.Branch && typeof TSG.Branch.getAvailableForTown === 'function') {
          var brList = TSG.Branch.getAvailableForTown(this.state, this.town.id, false);
          if (brList && brList.length > 0) {
            brList.forEach(function (br) {
              entries.push({ key: 'branch', branch: br, label: '外传：' + (br.entryLabel || br.title) });
            });
          }
        }
      }
      entries.push({ key: 'exit', label: '出城征战' });
      return entries;
    },

    recruitHiddenGeneralNow: function () {
      var hid = this.town && this.town.hiddenGeneral;
      if (!hid || !TSG.GENERALS || !TSG.GENERALS[hid]) {
        this.say('本城暂无隐居名将的消息。', 'menu');
        return;
      }
      if (TSG.isUnrecruitable && TSG.isUnrecruitable(hid)) {
        this.say(TSG.getRefusalLine ? TSG.getRefusalLine(hid) : '各为其主，恕难从命。', 'menu');
        return;
      }
      var already = this.getAllGenerals().some(function (g) { return g.id === hid; });
      if (TSG.CampaignRoute?.retired(this.state,hid) || already || (this.state.recruitedHidden && this.state.recruitedHidden[hid])) {
        this.say('本城名将已归入帐下，不必再访。', 'menu');
        return;
      }
      var costH = this.town.hiddenCost || 300;
      if (this.state.gold < costH) {
        var tplN = TSG.GENERALS[hid].name;
        this.say('探得「' + tplN + '」隐居于此，需礼金 ' + costH + ' 金相聘。', 'menu');
        return;
      }
      TSG.changeGold(this.state, -costH, '住宿');
      this.state.recruitedHidden = this.state.recruitedHidden || {};
      this.state.recruitedHidden[hid] = true;
      var lv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : Math.max(4, this.state.party[0].lv);
      var ng = TSG.createGeneral(hid, lv);
      if(TSG.Journey)TSG.Journey.meet(this.state,hid,'寻访入队');
      if (TSG.recalcGeneral) TSG.recalcGeneral(ng, this.state);
      if (this.state.party.length < TSG.CONFIG.MAX_PARTY) {
        this.state.party.push(ng);
        if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, ng.id, 'recruited');
        if (TSG.Audio) TSG.Audio.playSFX('recruit');
        this.say('礼贤下士终得良才！「' + ng.name + '」加入出阵队伍！', 'menu');
      } else {
        this.state.reserves.push(ng);
        if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, ng.id, 'recruited');
        if (TSG.Audio) TSG.Audio.playSFX('recruit');
        this.say('「' + ng.name + '」欣然归附！已前往编成所待命。', 'menu');
      }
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

      if (this.mode === 'forge' || this.mode === 'campBuffs') {
        this.mode = 'menu';
      }

      if(this.fromWalk&&action==='cancel'&&['shop','fastTravel'].includes(this.mode)){
        TSG.TownWalkScene.mode='explore';this.mode='menu';return;
      }
      if (this.mode === 'menu') {
        var entries = this.getMainMenuEntries();
        var menuLen = entries.length;
        if (this.idx >= menuLen) this.idx = menuLen - 1;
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
          var picked = entries[this.idx];
          if (!picked) return;
          if(picked.key==='talk'){
            TSG.TownWalkScene.mode='explore';
            TSG.TownWalkScene.interactWithNpc({kind:'banter',name:'随军幕僚'});
            return;
          }
          TSG.Audio.playSFX('confirm');
          if (picked.key === 'inn') {
            var restCheck = TSG.needsInnRest ? TSG.needsInnRest(this.state) : { needed: true };
            if (!restCheck.needed) {
              if (TSG.Audio) TSG.Audio.playSFX('cancel');
              this.say(restCheck.reason || '您已经不需要休息了。');
            } else {
              var cost = this.town.freeInn ? 0 : Math.max(40, this.town.tier * 35);
              if (cost > 0 && this.state.gold < cost) {
                this.say('黄金不足！宿屋休整需要 ' + cost + ' 金。');
              } else {
                TSG.changeGold(this.state, -cost, '招募');
                this.state.party.forEach(function (g) { g.soldiers = g.maxSoldiers; g.wounded = false; });
                (this.state.reserves || []).forEach(function (g) { if (g) g.wounded = false; });
                this.state.sp = TSG.getMaxSP(this.getStrategist(), this.state);
                var cleansed = TSG.cleanseCaveDebuffs ? TSG.cleanseCaveDebuffs(this.state) : 0;
                TSG.Audio.playSFX(cleansed > 0 ? 'purify' : 'heal');
                var cleanseNote = cleansed > 0 ? (' 并净化了 ' + cleansed + ' 道地宫诅咒（保留秘策祝福）！') : '';
                if (this.town.freeInn) this.say('村长热情招待，全军免费休整一晚！兵力与策略点全满！' + cleanseNote);
                else this.say('全军在宿屋安歇一夜（-' + cost + 'G），兵力与策略点全满！' + cleanseNote);
              }
            }
          } else if (picked.key === 'shop') {
            this.mode = 'shop';
            this.subIdx = 0;
          } else if (picked.key === 'equip') {
            this.mode = 'equip';
            this.equipUI = { focus: 'gen', genIdx: 0, slotIdx: 0, bagIdx: 0 };
          } else if (picked.key === 'rumor') {
            var rumor = this.town.rumor || '最近四处风声鹤唳，听说野外隐藏着诸多六格神兵秘宝！';
            if(TSG.Journey)TSG.Journey.tavern(this.state,this.town,rumor);
            this.say('【酒馆掌柜】' + rumor);
          } else if (picked.key === 'formation') {
            if(TSG.Camp){TSG.Camp.arrange();return;}
            this.mode = 'formation';
            this.subIdx = 0;
            this.swapIdx = null;
          } else if (picked.key === 'fastTravel') {
            var ftOk = TSG.getFastTravelUnlockStatus ? TSG.getFastTravelUnlockStatus(this.state) : { unlocked: false, reason: '驿道未通：当前战局尚未开通官驿传送（需推进主线章节解锁）。' };
            if (!ftOk.unlocked) {
              if (TSG.Audio) TSG.Audio.playSFX('cancel');
              this.say(ftOk.reason);
            } else {
              this.mode = 'fastTravel';
              this.subIdx = 0;
            }
          } else if (picked.key === 'save') {
            this.mode = 'saveSlot';
            this.subIdx = 0;
          } else if (picked.key === 'recruitHidden') {
            this.recruitHiddenGeneralNow();
          } else if (picked.key === 'branch' && picked.branch && TSG.Branch) {
            TSG.Branch.start(this.state, picked.branch.id, null, { returnScene: 'town', returnTown: this.town });
          } else if (picked.key === 'exit') {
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
          if (action === 'up') { ui.genIdx = (ui.genIdx - 1 + party.length) % party.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.genIdx = (ui.genIdx + 1) % party.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'slot'; ui.errorMsg = ''; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel') { this.mode = 'menu'; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'slot') {
          if (action === 'up') { ui.slotIdx = (ui.slotIdx - 1 + slots.length) % slots.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.slotIdx = (ui.slotIdx + 1) % slots.length; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'confirm' || action === 'right') { ui.focus = 'bag'; ui.bagIdx = 0; ui.errorMsg = ''; TSG.Audio.playSFX('confirm'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'gen'; ui.errorMsg = ''; TSG.Audio.playSFX('cancel'); }
        } else if (ui.focus === 'bag') {
          var bLen = matching.length + 1;
          if (action === 'up') { ui.bagIdx = (ui.bagIdx - 1 + bLen) % bLen; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'down') { ui.bagIdx = (ui.bagIdx + 1) % bLen; ui.errorMsg = ''; TSG.Audio.playSFX('cursor'); }
          else if (action === 'cancel' || action === 'left') { ui.focus = 'slot'; ui.errorMsg = ''; TSG.Audio.playSFX('cancel'); }
          else if (action === 'confirm') {
            var oldId = gen.equip[curSlot];
            if (ui.bagIdx < matching.length) {
              var picked = matching[ui.bagIdx];
              var eqCheck = TSG.canUnitEquipItem ? TSG.canUnitEquipItem(gen, picked.item) : { ok: true };
              if (!eqCheck.ok) {
                ui.errorMsg = eqCheck.reason;
                TSG.Audio.playSFX('cancel');
                this.say(eqCheck.reason, 'equip');
                return;
              }
              ui.errorMsg = '';
              bag.splice(picked.idx, 1);
              TSG.replaceGear(this.state,gen,curSlot,picked.entry);
              TSG.Audio.playSFX('buy');
            } else if (oldId) {
              ui.errorMsg = '';
              TSG.replaceGear(this.state,gen,curSlot,null);
              TSG.Audio.playSFX('cancel');
            }

            ui.focus = 'slot';
            ui.bagIdx = 0;
          }
        }
        return;
      }

      if(this.mode==='skillTree'){this.mode='menu';return}
      if (this.mode === 'shop') {
        var list = TSG.SHOPS[this.town.tier] || TSG.SHOPS[1];
        var totalOpt = list.length + 1;
        if (action === 'left' || action === 'right') {
          const pages = Math.ceil(totalOpt / shopPageSize);
          if (pages > 1) {
            const page = Math.floor(this.subIdx / shopPageSize);
            this.subIdx = ((page + (action === 'right' ? 1 : -1) + pages) % pages) * shopPageSize;
            this.shopConfirmIdx = -1;
            TSG.Audio.playSFX('cursor');
          }
          return;
        }
        if (action === 'up') { this.subIdx = (this.subIdx - 1 + totalOpt) % totalOpt; this.shopConfirmIdx = -1; TSG.Audio.playSFX('cursor'); }
        else if (action === 'down') { this.subIdx = (this.subIdx + 1) % totalOpt; this.shopConfirmIdx = -1; TSG.Audio.playSFX('cursor'); }
        else if (action === 'cancel') { this.mode = 'menu'; this.shopConfirmIdx = -1; TSG.Audio.playSFX('cancel'); }
        else if (action === 'confirm') {
          if (this.subIdx >= list.length) {
            this.mode = 'sellGear';
            this.subIdx = 0;
            this.shopConfirmIdx = -1;
            TSG.Audio.playSFX('confirm');
            return;
          }
          var itemId = list[this.subIdx];
          var item = TSG.ITEMS[itemId];
          if(TSG.Camp){TSG.Camp.purchase(this,item);return;}
          if (this.state.gold < item.price) {
            this.shopConfirmIdx = -1;
            this.say('黄金不足！需要 ' + item.price + ' 金。', 'shop');
            return;
          }
          // TASK-26.3 · 商店快捷购买：连续两次确认直购（第 1 次选中高亮预览，第 2 次直接成交）
          if (this.shopConfirmIdx !== this.subIdx) {
            this.shopConfirmIdx = this.subIdx;
            if (TSG.Audio) TSG.Audio.playSFX('cursor');
            return;
          }
          this.shopConfirmIdx = -1;
          if (TSG.changeGold) TSG.changeGold(this.state, -item.price, '购置');
          else this.state.gold -= item.price;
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
          const offer=quoteGear(ent);
          if(offer.reason){this.say(offer.reason,'sellGear');return}
          var sellVal=offer.price;
          bag2.splice(this.subIdx, 1);
          TSG.changeGold(this.state, sellVal, '售出');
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
        else if (action === 'quickForm') {
          var fGateTF = TSG.canUseFormation ? TSG.canUseFormation(this.state, 'heyi') : { ok: true };
          if (!fGateTF.ok) {
            this.state.formation = 'san';
            if (TSG.Audio) TSG.Audio.playSFX('cancel');
            this.say(fGateTF.reason, 'formation');
            return;
          }
          var fOrdTF = (TSG.FORMATION_ORDER || ['san']).map(function (id) { return TSG.FORMATIONS[id]; });
          var curIdxTF = fOrdTF.findIndex(function (f) { return f && f.id === self.state.formation; });
          var stTF = this.getStrategist();
          var tLvTF = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : (stTF ? stTF.lv : 1);
          var nextTF = fOrdTF[0];
          for (var fiTF = 1; fiTF <= fOrdTF.length; fiTF++) {
            var cdTF = fOrdTF[(curIdxTF + fiTF) % fOrdTF.length];
            if (!cdTF) continue;
            if (cdTF.lakeBook && !(this.state.reedLake && this.state.reedLake.book)) continue;
            if (cdTF.requireStrategist && (!stTF || stTF.id !== cdTF.requireStrategist)) continue;
            if ((cdTF.unlockLv || 1) <= tLvTF && (cdTF.minInt || 0) <= (stTF ? TSG.getGeneralInt(stTF) : 0)) {
              nextTF = cdTF; break;
            }
          }
          var cast=TSG.castFormation(this.state,nextTF);if(!cast.ok){this.say(cast.reason,'formation');return}
          TSG.Audio.playSFX('confirm');
          this.say('已切换阵型为「' + nextTF.name + '」：' + nextTF.desc, 'formation');
        } else if (action === 'left' || action === 'right') {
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
              var formResetMsg = '';
              if (this.state.party.length < (TSG.FORMATION_MIN_PARTY || 5) && this.state.formation && this.state.formation !== 'san') {
                this.state.formation = 'san';
                formResetMsg = '（出阵不足 5 人，阵型已自动恢复为散开阵）';
              }
              TSG.Audio.playSFX('confirm');
              this.say(moved.name + ' 已调入后方待命。' + formResetMsg, 'formation');
            } else {
              var a = this.state.party[this.swapIdx];
              var b = this.state.party[pIdx];
              this.state.party[this.swapIdx] = b;
              this.state.party[pIdx] = a;
              var rowA = '第' + (this.swapIdx + 1) + '位';
              var rowB = '第' + (pIdx + 1) + '位';
              this.swapIdx = null;
              TSG.Audio.playSFX('confirm');
              this.say('已交换阵位：' + a.name + '(' + rowB + ') ⇄ ' + b.name + '(' + rowA + ')！', 'formation');
            }
          } else {
            var rIdx = this.state.reserves.findIndex(function (r) { return r.id === target.id; });
            if (TSG.OfficerAge && TSG.OfficerAge.canDeploy) {
              var depChk = TSG.OfficerAge.canDeploy(target.id, this.state);
              if (!depChk.ok) {
                if (TSG.Audio) TSG.Audio.playSFX('cancel');
                this.say(depChk.reason || '该将当前不可编入出阵队列！', 'formation');
                return;
              }
            }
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
            TSG.changeGold(this.state, income, '税收');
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
            TSG.changeGold(this.state, -trainCost, '训练');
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
            if (TSG.isUnrecruitable && TSG.isUnrecruitable(hid)) {
        this.say(TSG.getRefusalLine ? TSG.getRefusalLine(hid) : '各为其主，恕难从命。', 'menu');
        return;
      }
      var already = this.getAllGenerals().some(function (g) { return g.id === hid; });
            if (TSG.CampaignRoute?.retired(this.state,hid) || already || (this.state.recruitedHidden && this.state.recruitedHidden[hid])) {
              this.say('本城名将已归入帐下，不必再访。', 'affairs');
              return;
            }
            var costH = this.town.hiddenCost || 300;
            if (this.state.gold < costH) {
              var tplN = TSG.GENERALS[hid].name;
              this.say('探得「' + tplN + '」隐居于此，需礼金 ' + costH + ' 金相聘。', 'affairs');
              return;
            }
            TSG.changeGold(this.state, -costH, '住宿');
            this.state.recruitedHidden = this.state.recruitedHidden || {};
            this.state.recruitedHidden[hid] = true;
            var lv = TSG.getTeamLevel ? TSG.getTeamLevel(this.state) : Math.max(4, this.state.party[0].lv);
            var ng = TSG.createGeneral(hid, lv);
            if(TSG.Journey)TSG.Journey.meet(this.state,hid,'寻访入队');
            if (this.state.party.length < TSG.CONFIG.MAX_PARTY) {
              this.state.party.push(ng);
              if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, ng.id, 'recruited');
              TSG.Audio.playSFX('recruit');
              this.say('三顾茅庐终见奇才！「' + ng.name + '」加入出阵队伍！', 'affairs');
            } else {
              this.state.reserves.push(ng);
              if (TSG.Roster && TSG.Roster.markStatus) TSG.Roster.markStatus(this.state, ng.id, 'recruited');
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

      if (this.mode === 'fastTravel') {
        var ftGate = TSG.getFastTravelUnlockStatus ? TSG.getFastTravelUnlockStatus(this.state) : { unlocked: false, reason: '驿道未通：当前战局尚未开通官驿传送（需推进主线章节解锁）。' };
        if (!ftGate.unlocked) {
          this.mode = 'menu';
          this.say(ftGate.reason);
          return;
        }
        var ownedTowns = Object.keys(TSG.TOWNS || {}).filter(function (tid) {
          var tw = TSG.TOWNS[tid];
          return ((self.state.townOwners && self.state.townOwners[tid]) || tw.defaultOwner) === self.state.factionId && TSG.isFastTravelUnlocked(self.state,tid);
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
          if (!TSG.Save.confirmSlot(this.subIdx+1,this.state,true)) return;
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

      // 城郭暗纹只进入城池头栏。
      ctx.fillStyle = '#161411';
      ctx.fillRect(0,0,W,H);
      ren.drawBox(ctx,14,14,W-28,70);
      ctx.fillStyle = 'rgba(200,162,82,.09)';
      ctx.fillRect(20,69,W-40,10);
      for (let x=20;x<W-32;x+=18) ctx.fillRect(x,63,10,6);
      for (const x of [98,W-98]) {
        ctx.fillRect(x-32,41,64,28);
        for (let i=0;i<3;i++) ctx.fillRect(x-20-i*11,25+i*5,40+i*22,5);
        ctx.fillRect(x-46,31,6,9);
        ctx.fillRect(x+40,31,6,9);
      }
      ctx.fillStyle = '#8C6D32';
      ctx.fillRect(16,96,W-32,1);
      ctx.fillStyle = '#C8A252';
      ctx.fillRect(W/2-3,94,6,5);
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
      ren.drawText(ctx, '[' + meta.name + '军据点]  ' + this.town.desc, descX, 32, '#E6DEC8', 15, 'left', false, W-descX-32);
      ren.drawText(ctx, '黄金: ' + this.state.gold + '    策略: ' + this.state.sp + '/' + TSG.getMaxSP(this.getStrategist(), this.state) + '    当前章节: 第' + ch.num + '章·' + ch.year + '「' + ch.title + '」', 34, 58, '#9ae6b4', 14);

      // 主菜单（1226-Debug Items 1/3：已移除军略技能树与城池内政，驿站传送未解锁置灰）
      if (this.mode === 'forge' || this.mode === 'campBuffs' || this.mode === 'skillTree' || this.mode === 'affairs') this.mode = 'menu';
      var mainEntries = this.getMainMenuEntries();
      var mainItems = mainEntries.map(function (e) { return e.label; });
      if (this.idx >= mainItems.length) this.idx = mainItems.length - 1;
      var mainLineH = mainItems.length > 9 ? 28 : 32;
      ren.drawMenu(ctx, 16, 114, leftW, Math.max(314, mainItems.length * mainLineH + 20), mainItems, this.mode==='menu'?this.idx:-1, {
        lineH: mainLineH, size: mainItems.length > 9 ? 14 : 15, staticCursor: this.mode !== 'menu',
        hitboxPrefix: 'town_main', lacquer: true,
        onItemHover: function (i) { if (self.mode === 'menu') self.idx = i; },
        onItemClick: function (i) {
          if (self.mode === 'message') { self.handleKey('confirm'); return; }
          self.mode = 'menu';
          self.idx = i;
          self.handleKey('confirm');
        },
      });

      // 右侧面板
      if (this.mode === 'shop') {
        var list = TSG.SHOPS[this.town.tier] || TSG.SHOPS[1];
        // 页内悬停不移动商品，确保点击和预览指向同一件。
        const count=shopPageSize,page=Math.floor(this.subIdx/count);
        var pg=page*count;
        const visible=list.slice(pg,pg+count).map(id=>TSG.ITEMS[id]);
        var sItems=visible.map(it=>({label:it.name+'  ['+(TSG.SLOT_NAMES[it.type]||'消耗')+']',price:it.price+' 金'}));
        if(sItems.length<count)sItems.push('[出售军械库装备]');
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, sItems, this.subIdx - pg, {
          gearItems:visible,lacquer:true,
          lineH:29,size:15,hitboxPrefix:'town_shop',
          onItemHover: function (i) { self.subIdx = pg + i; },
          onItemClick: function (i) {
            var idx = pg + i;
            if (self.subIdx === idx) self.handleKey('confirm');
            else {
              self.subIdx = idx;
              self.shopConfirmIdx = idx;
              if (TSG.Audio) TSG.Audio.playSFX('cursor');
            }
          },
        });
        const pages=Math.ceil((list.length+1)/count),foot=114+rightH-45;
        ctx.fillStyle='#72562d';ctx.fillRect(rightX+16,foot,rightW-32,1);
        ren.drawText(ctx,(page+1)+' / '+pages+' 页　滚轮 / ↑↓ 选购 · 末项出售军械',rightX+rightW/2,foot+13,'#e2c486',13,'center');
        if(pages>1)for(const dir of ['left','right']){
          const left=dir==='left',ax=left?rightX+16:rightX+rightW-110;
          ctx.fillStyle='#382818';ctx.fillRect(ax,foot+5,94,30);
          ren.drawText(ctx,left?'← 上页':'下页 →',ax+47,foot+12,C.gold,14,'center',true);
          TSG.UIHitbox?.register('shop_page_'+dir,ax,foot+4,94,32,()=>self.handleKey(dir));
        }
        var cur = this.subIdx < list.length ? TSG.ITEMS[list[this.subIdx]] : null;
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        if (cur) {
          var curWm = this.getWeaponMeta(cur);
          ren.drawText(ctx, cur.name + '（' + cur.price + ' 金）', 36, botY + 18, C.gold, 17, 'left', true);
          if (curWm) {
            this.drawWeaponBadgeLine(ctx, ren, cur, 290, botY + 20);
          }
          ren.drawText(ctx, cur.desc, 36, botY + 50, C.text, 16);
          var readyBuy = this.shopConfirmIdx === this.subIdx;
          ren.drawText(
            ctx,
            readyBuy ? ('▶ 再次按确认或点击即可直接购入「' + cur.name + '」（' + cur.price + ' 金）') : '连按两次确认快捷购买 · 行囊可批量购买/锁定 | 右键/X 返回',
            36, botY + 80, readyBuy ? C.gold : C.dim, 13, 'left', readyBuy
          );
        } else {
          ren.drawText(ctx, '出售军械库中的多余装备（半价回收，含强化折价）', 36, botY + 38, C.gold, 16, 'left', true);
        }
        ctx.fillStyle = '#181511';
        ctx.fillRect(W - 156, botY + 20, 120, 34);
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 1;
        ctx.strokeRect(W - 155.5, botY + 20.5, 119, 33);
        ren.drawText(ctx, cur ? '确认购买' : '进入出售', W - 96, botY + 29, C.gold, 13, 'center', true);
        ctx.fillStyle = '#0E0D0C';
        ctx.fillRect(W - 156, botY + 62, 120, 30);
        ctx.strokeStyle = C.boxInner;
        ctx.strokeRect(W - 155.5, botY + 62.5, 119, 29);
        ren.drawText(ctx, '返回', W - 96, botY + 70, C.text, 12, 'center', false);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('shop_buy', W - 156, botY + 20, 120, 34, function () { self.handleKey('confirm'); });
          TSG.UIHitbox.register('shop_back', W - 156, botY + 62, 120, 30, function () { self.handleKey('cancel'); });
        }
      } else if (this.mode === 'sellGear') {
        var bList=this.state.gearBag||[];
        var sellPg=Math.max(0,Math.min(bList.length-11,this.subIdx-5));
        var sellSlice=bList.length?bList.slice(sellPg,sellPg+11).map(ent=>{
          const it=TSG.ITEMS[ent.id],offer=quoteGear(ent);
          return {label:(it?.name||ent.id)+(ent.plus?'+'+ent.plus:''),price:offer.label,disabled:!!offer.reason};
        }):['军械库空空如也'];
        var sellCursor = bList.length ? Math.max(0, this.subIdx - sellPg) : 0;
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, sellSlice, sellCursor, {
          lineH: 31, size: 15, hitboxPrefix: 'town_sell',
          onItemHover: function (i) { if (bList.length) self.subIdx = sellPg + i; },
          onItemClick: function (i) {
            if (!bList.length) return;
            var actualIdx = sellPg + i;
            if (self.subIdx === actualIdx) self.handleKey('confirm');
            else { self.subIdx = actualIdx; if (TSG.Audio) TSG.Audio.playSFX('cursor'); }
          },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        ren.drawText(ctx, 'Enter/双击 出售选中装备 | 右键/X 返回商店', 36, botY + 40, C.gold, 16, 'left', true);
        if (bList.length) {
          ctx.fillStyle = '#181511';
          ctx.fillRect(W - 156, botY + 34, 120, 36);
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 1;
          ctx.strokeRect(W - 155.5, botY + 34.5, 119, 35);
          ren.drawText(ctx, '出售选中', W - 96, botY + 44, C.gold, 13, 'center', true);
          if (TSG.UIHitbox) {
            TSG.UIHitbox.register('sell_confirm', W - 156, botY + 34, 120, 36, function () { self.handleKey('confirm'); });
          }
        }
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
          var rowTag = pIdx === 0 ? '[1·大将]' : (pIdx > 0 ? '[' + (pIdx + 1) + '位]' : '[备]');
          var swapMark = (self.swapIdx !== null && pIdx === self.swapIdx) ? '★' : '';
          var ageF = (TSG.OfficerAge && TSG.OfficerAge.getAge) ? TSG.OfficerAge.getAge(g.id, self.state) : null;
          var ageFTag = typeof ageF === 'number' ? (' ' + ageF + '岁') : '';
          return swapMark + rowTag + (isSt ? '[师]' : '') + (g.wounded ? '[伤]' : '') + ' ' + g.name + (rShort ? '·' + rShort : '') + ageFTag + ' Lv' + g.lv + ' 武' + g.str + ' 智' + g.int + ' 速' + g.spd;
        });
        ren.drawMenu(ctx, rightX, 114, rightW, rightH, fItems, this.subIdx - pageStart, {
          lineH: 29, size: 13, hitboxPrefix: 'town_form',
          onItemHover: function (i) { self.subIdx = pageStart + i; },
          onItemClick: function (i) { self.subIdx = pageStart + i; self.handleKey('confirm'); },
        });
        ren.drawBox(ctx, 16, botY, W - 32, botH);
        var curF = all[this.subIdx];
        var curPIdx = curF ? this.state.party.findIndex(function (p) { return p.id === curF.id; }) : -1;
        ctx.fillStyle = '#181511';
        ctx.fillRect(W - 156, botY + 14, 120, 30);
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 1;
        ctx.strokeRect(W - 155.5, botY + 14.5, 119, 29);
        ren.drawText(ctx, '任命军师', W - 96, botY + 22, C.gold, 12, 'center', true);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('form_strategist', W - 156, botY + 14, 120, 30, function () { self.handleKey('right'); });
        }
        ctx.fillStyle = '#181511';
        ctx.fillRect(W - 288, botY + 14, 122, 30);
        ctx.strokeStyle = C.gold;
        ctx.strokeRect(W - 287.5, botY + 14.5, 121, 29);
        ren.drawText(ctx, '[Q] 切换阵型', W - 227, botY + 22, C.gold, 12, 'center', true);
        if (TSG.UIHitbox) {
          TSG.UIHitbox.register('form_quick_form', W - 288, botY + 14, 122, 30, function () { self.handleKey('quickForm'); });
        }
        var curFmT = TSG.getEffectiveFormation ? TSG.getEffectiveFormation(this.state) : (TSG.FORMATIONS[this.state.formation] || TSG.FORMATIONS.san);
        if (ren.drawFormationDiagram) {
          ren.drawFormationDiagram(ctx, W - 434, botY + 12, 134, botH - 22, curFmT.id);
        }
        var curStT = this.getStrategist();
        var stSkillsT = (curStT && TSG.SKILL_ORDER)
          ? TSG.SKILL_ORDER.map(function (id) { return TSG.SKILLS[id]; }).filter(function (sk) {
              return sk && (sk.unlockLv || 1) <= (TSG.getTeamLevel ? TSG.getTeamLevel(self.state) : curStT.lv);
            }).slice(0, 4).map(function (sk) { return sk.name; }).join('/')
          : '';
        var curRole = (curF && TSG.getGeneralRole) ? TSG.getGeneralRole(curF) : null;
        var curPass = (curF && TSG.getGeneralPassive) ? TSG.getGeneralPassive(curF.id) : null;
        var syns = TSG.getActiveSynergies ? TSG.getActiveSynergies(this.state.party) : [];
        if (this.swapIdx !== null && this.state.party[this.swapIdx]) {
          ren.drawText(ctx, '换位模式：已选【' + this.state.party[this.swapIdx].name + '】→ 选另一人Enter互换 / 再按Enter调出 / X取消', 34, botY + 14, C.gold, 13, 'left', true);
        } else {
          ren.drawText(ctx, '当前阵型：' + curFmT.name + '  |  军师：' + (curStT ? curStT.name : '无') + (stSkillsT ? ('（技：' + stSkillsT + '）') : ''), 34, botY + 14, C.gold, 13, 'left', true);
        }
        if (curF) {
          var rowTxt = '';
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
          return ((self.state.townOwners && self.state.townOwners[tid]) || tw.defaultOwner) === self.state.factionId && TSG.isFastTravelUnlocked(self.state,tid);
        }).map(function (tid) { return TSG.TOWNS[tid]; });
        var ftPage = 10;
        var ftPgStart = Math.max(0, Math.min(Math.max(0, ftTowns.length - ftPage), this.subIdx - 4));
        if (ftTowns.length <= ftPage) ftPgStart = 0;
        var ftLabels = ftTowns.slice(ftPgStart, ftPgStart + ftPage).map(function (tw) {
          var rk = TSG.getMapRegion ? TSG.getMapRegion(tw.x, tw.y) : 'central';
          var rName = (TSG.MAP_REGIONS && TSG.MAP_REGIONS[rk]) ? TSG.MAP_REGIONS[rk].name : '九州';
          var curMark = (self.town && tw.id === self.town.id) ? ' [当前]' : '';
          return '[' + rName + '] ' + tw.name + '  Lv.' + (tw.recLv || 1) + curMark + (TSG.Journey?' '+TSG.Journey.todo(self.state,tw):'');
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
          return TSG.Save.slotCard(s);
        });
        ren.drawMenu(ctx, rightX, 114, rightW, 200, slots, this.subIdx, {
          lacquer:true,lineH:54,size:15,hitboxPrefix:'town_save',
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
          var roleMeta = TSG.getGeneralRole ? TSG.getGeneralRole(g) : null;
          if (ren.drawPortrait) ren.drawPortrait(ctx, rightX + 24, gy - 4, 48, g);
          var rkTag = (g.rank && TSG.getRankMeta) ? (' [' + TSG.getRankMeta(g).name + ']') : '';
          ren.drawText(ctx, g.name + (isSt ? '(师)' : '') + (g.wounded ? '[伤]' : '') + (roleMeta ? ('·' + roleMeta.short) : '') + rkTag, rightX + 84, gy, g.wounded ? '#B83B2A' : '#E6DEC8', 14, 'left', true);
          ren.drawText(ctx, 'Lv' + g.lv + ' 武' + g.str + ' 智' + g.int + ' 速' + g.spd, rightX + 318, gy + 1, '#A89F8D', 12);
          ren.drawText(ctx, '武:' + wName + '  防:' + aName, rightX + 84, gy + 24, '#5A8F7B', 12);
          ren.drawText(ctx, g.soldiers + '/' + g.maxSoldiers, rightX + rightW - 28, gy, '#E6DEC8', 14, 'right');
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
