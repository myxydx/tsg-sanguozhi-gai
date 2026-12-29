(function () {
  window.TSG = window.TSG || {};

  // ══════════════════════════════════════════════════════════════
  // Epic E3 · 全场景 LIFO 焦点栈（Focus Stack）
  // 统一管理模态弹窗与场景输入独占权，防止 Esc/Enter 穿透两层菜单
  // ══════════════════════════════════════════════════════════════
  var stack = [];

  TSG.FocusStack = {
    push: function (id, handler) {
      if (!id) return stack.length;
      this.remove(id);
      stack.push({ id: id, handler: typeof handler === 'function' ? handler : null, gen: Date.now() });
      return stack.length;
    },
    pop: function (expectedId) {
      if (stack.length === 0) return null;
      if (expectedId && stack[stack.length - 1].id !== expectedId) {
        this.remove(expectedId);
        return null;
      }
      return stack.pop();
    },
    remove: function (id) {
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].id === id) stack.splice(i, 1);
      }
    },
    top: function () {
      return stack.length > 0 ? stack[stack.length - 1] : null;
    },
    has: function (id) {
      return stack.some(function (e) { return e.id === id; });
    },
    dispatch: function (action, meta) {
      var t = this.top();
      if (t && t.handler) {
        return !!t.handler(action, meta);
      }
      return false;
    },
    clear: function () {
      stack.length = 0;
    },
    size: function () {
      return stack.length;
    },
  };
})();
