/* =========================================================
   Navegación entre pantallas, sin recargar la página
   Cada pantalla registra un módulo con enter(params) y leave().
   ========================================================= */
window.RC = window.RC || {};

RC.Nav = (function () {
  'use strict';

  const screens = {};
  const listeners = [];
  let current = null;

  function register(id, mod) {
    const el = document.getElementById('screen-' + id);
    if (!el) throw new Error('No existe la pantalla: ' + id);
    screens[id] = { el: el, mod: mod || {} };
    el.setAttribute('aria-hidden', 'true');
    el.inert = true;
    if (mod && typeof mod.init === 'function') mod.init(el);
  }

  function go(id, params, opts) {
    opts = opts || {};
    const next = screens[id];
    if (!next) return;
    if (current === id && !opts.force) return;

    const prev = current ? screens[current] : null;
    if (prev) {
      if (typeof prev.mod.leave === 'function') prev.mod.leave();
      prev.el.classList.remove('is-active');
      prev.el.setAttribute('aria-hidden', 'true');
      prev.el.inert = true;
    }
    if (RC.Speech) RC.Speech.stop();

    current = id;
    next.el.removeAttribute('aria-hidden');
    next.el.inert = false;
    next.el.scrollTop = 0;
    next.el.classList.add('is-active');
    document.body.dataset.mood = next.el.dataset.mood || 'day';

    if (!opts.initial && RC.Audio) RC.Audio.play('transition');
    if (typeof next.mod.enter === 'function') next.mod.enter(params || {});

    try {
      if (opts.initial) history.replaceState({ screen: id }, '');
      else if (opts.push !== false) history.pushState({ screen: id }, '', '#' + id);
    } catch (e) { /* algunos navegadores limitan el historial en archivos locales */ }

    if (!opts.initial) {
      const heading = next.el.querySelector('h1, h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
    listeners.forEach(function (fn) { fn(id); });
  }

  window.addEventListener('popstate', function (e) {
    const id = (e.state && e.state.screen) || 'welcome';
    go(id, null, { push: false });
  });

  return {
    register: register,
    go: go,
    current: function () { return current; },
    onChange: function (fn) { listeners.push(fn); }
  };
})();
