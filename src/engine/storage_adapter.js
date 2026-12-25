(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Task 007 · Phase 4 Steam 准备底座：薄层 StorageAdapter
  // 零依赖原生 JS IIFE，默认透明代理 localStorage，异常/无头自动回退内存 Map
  // 后续接入 Steam Cloud / Electron FS 时只需调用 setBackend()
  // ══════════════════════════════════════════════════════════════

  var memoryStore = {};
  var customBackend = null;
  var customBackendName = '';

  function resolveDefaultLocalStorage() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage &&
          typeof localStorage.getItem === 'function' &&
          typeof localStorage.setItem === 'function') {
        return localStorage;
      }
    } catch (e) {}
    return null;
  }

  TSG.StorageAdapter = {
    // 导入事务期间固定当前后端，确保读写异常与配额错误直达回滚逻辑
    forImport: function () {
      return customBackend || resolveDefaultLocalStorage() || this;
    },

    canRemove: function () {
      if (customBackend) {
        return typeof customBackend.removeItem === 'function';
      }
      var ls = resolveDefaultLocalStorage();
      if (ls) {
        return typeof ls.removeItem === 'function';
      }
      return true;
    },

    getBackendName: function () {
      if (customBackend) return customBackendName || 'custom';
      return resolveDefaultLocalStorage() ? 'localStorage' : 'memory';
    },

    isPersistent: function () {
      if (customBackend) {
        return typeof customBackend.isPersistent === 'function' ? !!customBackend.isPersistent() : true;
      }
      return !!resolveDefaultLocalStorage();
    },

    setBackend: function (backend, name) {
      if (!backend || typeof backend.getItem !== 'function' || typeof backend.setItem !== 'function') {
        return false;
      }
      customBackend = backend;
      customBackendName = name ? String(name) : 'custom';
      return true;
    },

    resetBackend: function () {
      customBackend = null;
      customBackendName = '';
      return true;
    },

    getItem: function (key) {
      var k = String(key);
      if (customBackend) {
        try {
          var cv = customBackend.getItem(k);
          return cv === undefined ? null : cv;
        } catch (e) {
          return null;
        }
      }
      var ls = resolveDefaultLocalStorage();
      if (ls) {
        try {
          return ls.getItem(k);
        } catch (e) {
          return null;
        }
      }
      return Object.prototype.hasOwnProperty.call(memoryStore, k) ? memoryStore[k] : null;
    },

    setItem: function (key, value) {
      var k = String(key);
      var v = String(value);
      if (customBackend) {
        try {
          var res = customBackend.setItem(k, v);
          return res !== false;
        } catch (e) {
          return false;
        }
      }
      var ls = resolveDefaultLocalStorage();
      if (ls) {
        try {
          ls.setItem(k, v);
          return true;
        } catch (e) {
          // 严禁在 localStorage 配额溢出/报错时回退到 memoryStore 假装写入成功
          return false;
        }
      }
      memoryStore[k] = v;
      return true;
    },

    removeItem: function (key) {
      var k = String(key);
      if (customBackend) {
        if (typeof customBackend.removeItem !== 'function') return false;
        try {
          var res = customBackend.removeItem(k);
          return res !== false;
        } catch (e) {
          return false;
        }
      }
      var ls = resolveDefaultLocalStorage();
      if (ls) {
        if (typeof ls.removeItem !== 'function') return false;
        try {
          ls.removeItem(k);
          return true;
        } catch (e) {
          return false;
        }
      }
      if (Object.prototype.hasOwnProperty.call(memoryStore, k)) {
        delete memoryStore[k];
      }
      return true;
    },

    keys: function () {
      if (customBackend && typeof customBackend.keys === 'function') {
        try {
          var ck = customBackend.keys();
          return Array.isArray(ck) ? ck.slice() : [];
        } catch (e) {
          return [];
        }
      }
      var ls = resolveDefaultLocalStorage();
      if (ls && typeof ls.length === 'number' && typeof ls.key === 'function') {
        try {
          var out = [];
          for (var i = 0; i < ls.length; i++) {
            var k = ls.key(i);
            if (k !== null && k !== undefined) out.push(k);
          }
          return out;
        } catch (e) {}
      }
      return Object.keys(memoryStore);
    },
  };
})();
