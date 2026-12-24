(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 001 · StoryState 与 death_protocol 校验器
  // 零依赖原生 JS IIFE，兼容 file://，旧存档 100% 向后兼容
  // ══════════════════════════════════════════════════════════════

  var DEFAULT_METRICS = {
    loyalty: 0,
    mercy: 0,
    renown: 0,
    hubris: 0,
  };

  function clonePlain(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return {};
    }
  }

  function normalizeMetrics(raw) {
    var out = {
      loyalty: 0,
      mercy: 0,
      renown: 0,
      hubris: 0,
    };
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        var v = Number(raw[k]);
        if (isFinite(v)) out[k] = v;
      });
    }
    return out;
  }

  function normalizeFlags(raw) {
    var out = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        if (!k) return;
        var v = raw[k];
        if (typeof v === 'boolean' || typeof v === 'string' || (typeof v === 'number' && isFinite(v))) {
          out[k] = v;
        }
      });
    }
    return out;
  }

  function normalizeEpitaphGallery(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = {};
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var e = raw[i];
      if (!e || typeof e !== 'object') continue;
      var id = typeof e.id === 'string' && e.id ? e.id : ('epitaph_' + i);
      if (seen[id]) continue;
      seen[id] = true;
      out.push({
        id: id,
        generalId: typeof e.generalId === 'string' ? e.generalId : '',
        name: typeof e.name === 'string' ? e.name : '',
        era: typeof e.era === 'string' ? e.era : '',
        premonition: typeof e.premonition === 'string' ? e.premonition : '',
        farewell: typeof e.farewell === 'string' ? e.farewell : '',
        epitaph: typeof e.epitaph === 'string' ? e.epitaph : '',
        basis: typeof e.basis === 'string' ? e.basis : 'romance',
        style: typeof e.style === 'string' ? e.style : 'black_screen_white_text',
        epitaph_status: typeof e.epitaph_status === 'string' ? e.epitaph_status : '',
        patch_pending_epitaph: !!e.patch_pending_epitaph,
        unlockedAt: typeof e.unlockedAt === 'number' && isFinite(e.unlockedAt) ? e.unlockedAt : 0,
      });
    }
    return out;
  }

  function normalizeCompletedEvents(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = {};
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var id = raw[i];
      if (typeof id !== 'string' || !id || seen[id]) continue;
      seen[id] = true;
      out.push(id);
    }
    return out;
  }

  function clampDebt(val) {
    var n = Number(val);
    if (!isFinite(n)) return 100;
    if (n < 0) return 0;
    if (n > 100) return 100;
    return Math.round(n);
  }

  function attachStoryStateMethods(stateObj) {
    var s = stateObj;

    s.setFlag = function (key, value) {
      if (!key || typeof key !== 'string') return false;
      this.flags[key] = value === undefined ? true : value;
      return true;
    };

    s.hasFlag = function (key) {
      if (!key || typeof key !== 'string') return false;
      return !!this.flags[key];
    };

    s.addMetric = function (key, delta) {
      if (!key || typeof key !== 'string') return 0;
      var d = Number(delta);
      if (!isFinite(d)) d = 0;
      var cur = Number(this.if_metrics[key]);
      if (!isFinite(cur)) cur = 0;
      this.if_metrics[key] = cur + d;
      return this.if_metrics[key];
    };

    s.adjustDebtToCao = function (delta) {
      var d = Number(delta);
      if (!isFinite(d)) d = 0;
      this.debt_to_cao = clampDebt(this.debt_to_cao + d);
      return this.debt_to_cao;
    };

    s.unlockEpitaph = function (entry) {
      if (!entry || typeof entry !== 'object') return false;
      var id = typeof entry.id === 'string' && entry.id ? entry.id : '';
      if (!id) return false;
      for (var i = 0; i < this.epitaph_gallery.length; i++) {
        if (this.epitaph_gallery[i].id === id) return false;
      }
      this.epitaph_gallery.push({
        id: id,
        generalId: typeof entry.generalId === 'string' ? entry.generalId : '',
        name: typeof entry.name === 'string' ? entry.name : '',
        era: typeof entry.era === 'string' ? entry.era : '',
        premonition: typeof entry.premonition === 'string' ? entry.premonition : '',
        farewell: typeof entry.farewell === 'string' ? entry.farewell : '',
        epitaph: typeof entry.epitaph === 'string' ? entry.epitaph : '',
        basis: typeof entry.basis === 'string' ? entry.basis : 'romance',
        style: typeof entry.style === 'string' ? entry.style : 'black_screen_white_text',
        epitaph_status: typeof entry.epitaph_status === 'string' ? entry.epitaph_status : '',
        patch_pending_epitaph: !!entry.patch_pending_epitaph,
        unlockedAt: typeof entry.unlockedAt === 'number' && isFinite(entry.unlockedAt) ? entry.unlockedAt : Date.now(),
      });
      return true;
    };

    s.markEventCompleted = function (eventId) {
      if (!eventId || typeof eventId !== 'string') return false;
      if (!Array.isArray(this.completedEvents)) this.completedEvents = [];
      if (this.completedEvents.indexOf(eventId) >= 0) return false;
      this.completedEvents.push(eventId);
      return true;
    };

    s.isEventCompleted = function (eventId) {
      if (!eventId || typeof eventId !== 'string') return false;
      return Array.isArray(this.completedEvents) && this.completedEvents.indexOf(eventId) >= 0;
    };

    s.toPlain = function () {
      return {
        version: 1,
        flags: normalizeFlags(this.flags),
        if_metrics: normalizeMetrics(this.if_metrics),
        epitaph_gallery: normalizeEpitaphGallery(this.epitaph_gallery),
        completedEvents: normalizeCompletedEvents(this.completedEvents),
        debt_to_cao: clampDebt(this.debt_to_cao),
      };
    };

    s.serialize = function () {
      return JSON.stringify(this.toPlain());
    };

    s.deserialize = function (input) {
      var parsed = null;
      if (typeof input === 'string') {
        try {
          parsed = JSON.parse(input);
        } catch (e) {
          parsed = null;
        }
      } else if (input && typeof input === 'object') {
        parsed = input;
      }
      var next = normalizeStoryState(parsed);
      this.flags = next.flags;
      this.if_metrics = next.if_metrics;
      this.epitaph_gallery = next.epitaph_gallery;
      this.completedEvents = next.completedEvents;
      this.debt_to_cao = next.debt_to_cao;
      return this;
    };

    return s;
  }

  function normalizeStoryState(raw) {
    var src = null;
    if (typeof raw === 'string') {
      try {
        src = JSON.parse(raw);
      } catch (e) {
        src = null;
      }
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      src = raw;
    }
    var plain = {
      version: 1,
      flags: src ? normalizeFlags(src.flags) : {},
      if_metrics: src ? normalizeMetrics(src.if_metrics) : clonePlain(DEFAULT_METRICS),
      epitaph_gallery: src ? normalizeEpitaphGallery(src.epitaph_gallery) : [],
      completedEvents: src ? normalizeCompletedEvents(src.completedEvents) : [],
      debt_to_cao: src && src.debt_to_cao !== undefined ? clampDebt(src.debt_to_cao) : 100,
    };
    return attachStoryStateMethods(plain);
  }

  TSG.StoryState = {
    VERSION: 1,
    DEFAULT_METRICS: clonePlain(DEFAULT_METRICS),

    create: function (initial) {
      return normalizeStoryState(initial || null);
    },

    normalize: function (raw) {
      return normalizeStoryState(raw);
    },

    serialize: function (stateObj) {
      return normalizeStoryState(stateObj).serialize();
    },

    deserialize: function (input) {
      return normalizeStoryState(input);
    },
  };

  TSG.DeathProtocolValidator = {
    REQUIRED_KEYS: ['premonition', 'farewell', 'epitaph'],

    validate: function (entries, declaredFlags) {
      var errors = [];
      var warnings = [];
      var pendingPatches = [];
      var checkedCount = 0;
      var checkedFlagLinks = 0;
      var flagSet = null;

      if (Array.isArray(declaredFlags)) {
        flagSet = {};
        for (var d = 0; d < declaredFlags.length; d++) {
          if (typeof declaredFlags[d] === 'string' && declaredFlags[d]) {
            flagSet[declaredFlags[d]] = true;
          }
        }
      } else if (declaredFlags && typeof declaredFlags === 'object') {
        flagSet = {};
        Object.keys(declaredFlags).forEach(function (k) {
          if (k && declaredFlags[k]) flagSet[k] = true;
        });
      }

      if (!Array.isArray(entries)) {
        return {
          ok: false,
          errors: ['death_protocol entries must be an array'],
          warnings: [],
          pendingPatches: [],
          checkedCount: 0,
          checkedFlagLinks: 0,
        };
      }

      var reqKeys = this.REQUIRED_KEYS;
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var label = (entry && typeof entry.id === 'string' && entry.id) ? entry.id : ('entry[' + i + ']');
        if (!entry || typeof entry !== 'object') {
          errors.push(label + ': invalid object');
          continue;
        }
        checkedCount++;
        var isPendingPatch = (
          entry.patch_pending_epitaph === true ||
          entry.epitaph_status === 'patch_pending_epitaph' ||
          (typeof entry.epitaph === 'string' && entry.epitaph.indexOf('patch_pending_epitaph') >= 0)
        );
        if (isPendingPatch) {
          pendingPatches.push(label);
          warnings.push(label + ': patch_pending_epitaph');
        }
        for (var r = 0; r < reqKeys.length; r++) {
          var rk = reqKeys[r];
          if (typeof entry[rk] !== 'string' || !entry[rk].trim()) {
            if (isPendingPatch && rk === 'epitaph') {
              continue;
            }
            errors.push(label + ': missing required key "' + rk + '"');
          }
        }
        var linkFields = ['requiresFlags', 'setsFlags', 'flagLinks'];
        for (var lf = 0; lf < linkFields.length; lf++) {
          var field = linkFields[lf];
          var arr = entry[field];
          if (arr === undefined) continue;
          if (!Array.isArray(arr)) {
            errors.push(label + ': "' + field + '" must be an array');
            continue;
          }
          for (var j = 0; j < arr.length; j++) {
            var flagName = arr[j];
            checkedFlagLinks++;
            if (typeof flagName !== 'string' || !flagName.trim()) {
              errors.push(label + ': empty flag link in "' + field + '[' + j + ']"');
            } else if (flagSet && !flagSet[flagName]) {
              errors.push(label + ': broken flag link "' + flagName + '" in "' + field + '"');
            }
          }
        }
      }

      return {
        ok: errors.length === 0,
        errors: errors,
        warnings: warnings,
        pendingPatches: pendingPatches,
        checkedCount: checkedCount,
        checkedFlagLinks: checkedFlagLinks,
      };
    },
  };
})();
