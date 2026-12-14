/* =========================================================
   Mascota con frames ilustrados y máquina de estados
   Los frames están en assets/mascota/frames/ y se generan con
   tools/extraer-frames.ps1 a partir de las hojas de personaje.

   Uso:
     const m = RC.Monster.create(contenedor, { state: 'hello' });
     m.setState('happy', { intensity: 4, duration: 1500, then: 'idle' });
     m.setBreath('in', 4000);   // solo en estado 'breathing'
   ========================================================= */
window.RC = window.RC || {};

RC.Monster = (function () {
  'use strict';

  const PATH = 'assets/mascota/frames/';

  /*
    Cada estado es una secuencia de [frame, milisegundos] que se repite.
    - Un solo frame = pose fija; el movimiento lo da el CSS.
    - En 'idle' el primer frame dura un tiempo al azar (parpadeo natural).
    - En 'breathing' el frame lo decide la fase de respiración (BREATH).
  */
  const STATES = {
    idle:      { seq: [['blink-1', 3200], ['blink-2', 60], ['blink-3', 60], ['blink-4', 120], ['blink-5', 60], ['blink-6', 70]], randomHold: true },
    hello:     { seq: [['hello', 520], ['happy', 520]] },
    happy:     { seq: [['happy', 1500], ['happy-closed', 900]] },
    sad:       { seq: [['sad-1', 2200], ['sad-2', 2200]] },
    angry:     { seq: [['angry-1', 1300], ['angry-2', 1300]] },
    scared:    { seq: [['scared-1', 900], ['scared-2', 900]] },
    surprised: { seq: [['surprised-1', 1100], ['surprised-2', 1100]] },
    disgusted: { seq: [['disgusted', 1500], ['disgusted-2', 1500]] },
    thinking:  { seq: [['thinking-2', 2600], ['thinking', 1800]] },
    celebrate: { seq: [['jump', 380], ['hello', 380], ['happy-closed', 380]] },
    talking:   { seq: [['talking', 210], ['blink-1', 150], ['talking', 260], ['happy', 140]] },   // boca que se abre y se cierra
    breathing: { seq: [['calm', 0]] }
  };
  const BREATH = { in: 'breath-in', hold: 'breath-in', out: 'breath-out', rest: 'calm' };
  // Estados que Nubi acompaña con su balbuceo (js/audio.js → nubi)
  const BABBLE_ON = { hello: 'hello', celebrate: 'cheer', thinking: 'think' };

  const ALL = [];
  function add(f) { if (ALL.indexOf(f) === -1) ALL.push(f); }
  Object.keys(STATES).forEach(function (k) { STATES[k].seq.forEach(function (s) { add(s[0]); }); });
  Object.keys(BREATH).forEach(function (k) { add(BREATH[k]); });

  function url(f) { return PATH + f + '.png'; }

  // Precarga única de todos los frames, compartida por todas las mascotas
  const cache = ALL.map(function (f) {
    const im = new Image();
    im.decoding = 'async';
    im.src = url(f);
    return im;
  });

  // Efectos dibujados encima de la ilustración (viewBox del frame: 200 × 214)
  function fxTemplate() {
    const spark = function (x, y, d) {
      return '<path class="m-sparkle" style="animation-delay:' + d + 's" d="M' + x + ' ' + (y - 7) + ' L' + (x + 2) + ' ' + (y - 2) + ' L' + (x + 7) + ' ' + y + ' L' + (x + 2) + ' ' + (y + 2) + ' L' + x + ' ' + (y + 7) + ' L' + (x - 2) + ' ' + (y + 2) + ' L' + (x - 7) + ' ' + y + ' L' + (x - 2) + ' ' + (y - 2) + ' Z"/>';
    };
    const colors = ['#ffd45c', '#ff8a7a', '#7cc0ea', '#9fd38c', '#c9b6f2', '#ffb36b'];
    let confetti = '';
    for (let i = 0; i < 12; i++) {
      confetti += '<rect class="m-confetti-bit" x="' + (18 + i * 14.5) + '" y="' + (i % 3) * 6 + '" width="6" height="9" rx="1.5" fill="' + colors[i % colors.length] +
        '" style="animation-delay:' + (i * 0.13).toFixed(2) + 's"/>';
    }
    return '<svg class="m-fx" viewBox="0 0 200 214" aria-hidden="true" focusable="false">' +
      '<g class="m-sparkles">' + spark(22, 40, 0) + spark(182, 52, .5) + spark(30, 120, 1) + spark(176, 128, .25) + '</g>' +
      '<g class="m-confetti">' + confetti + '</g>' +
      '<g class="m-thought"><circle cx="160" cy="46" r="4"/><circle cx="170" cy="32" r="6"/><ellipse cx="182" cy="14" rx="16" ry="12"/>' +
        '<text x="182" y="19" text-anchor="middle">?</text></g>' +
      '<g class="m-steam"><path d="M54 30 q-6 -8 0 -14 q6 -6 0 -14"/><path d="M146 30 q6 -8 0 -14 q-6 -6 0 -14"/></g>' +
      '<g class="m-sweat"><path d="M162 58 C158 66 158 70 162 71 C166 70 166 66 162 58 Z"/></g>' +
      '<g class="m-breath-lines"><path d="M120 80 q10 -4 20 0"/><path d="M122 88 q12 -3 24 1"/><path d="M120 96 q10 3 20 0"/></g>' +
      '</svg>';
  }

  let uid = 0;
  const live = new Set();

  function create(host, opts) {
    opts = opts || {};
    uid++;
    const name = opts.name || (RC.CONFIG && RC.CONFIG.mascotName) || 'Mascota';

    const wrap = document.createElement('div');
    wrap.className = 'monster';
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', name);
    wrap.innerHTML = '<div class="m-shadow"></div><div class="m-look"><div class="m-anim"><div class="m-body">' +
      '<img class="m-frame" alt="" draggable="false">' +
      '</div></div></div>' + fxTemplate();
    host.appendChild(wrap);

    const look = wrap.querySelector('.m-look');
    const img = wrap.querySelector('.m-frame');

    let state = 'idle';
    let current = null;
    let frameIdx = 0;
    let frameTimer = null;
    let tempTimer = null;
    let pokeTimer = null;

    function isVisible() {
      return wrap.isConnected && !!wrap.closest('.screen.is-active');
    }

    // Un solo <img> por mascota: cambiar de frame es cambiar el src
    // (las imágenes ya están precargadas, así que el cambio es inmediato)
    function show(frame) {
      if (current === frame) return;
      current = frame;
      img.src = url(frame);
      img.dataset.frame = frame;
    }

    function startFrames(s, speed) {
      clearTimeout(frameTimer);
      frameIdx = 0;
      show(s.seq[0][0]);
      if (s.seq.length < 2) return;
      (function next() {
        let ms = s.seq[frameIdx][1];
        if (s.randomHold && frameIdx === 0) ms = 2200 + Math.random() * 2600;
        else if (ms > 200) ms = Math.max(200, ms / speed);
        frameTimer = setTimeout(function () {
          frameIdx = (frameIdx + 1) % s.seq.length;
          // Fuera de pantalla no se cambian frames (ahorra batería)
          if (isVisible()) show(s.seq[frameIdx][0]);
          next();
        }, ms);
      })();
    }

    function setState(next, o) {
      o = o || {};
      if (!STATES[next]) next = 'idle';
      clearTimeout(tempTimer);
      state = next;

      // Reiniciar animaciones de entrada aunque el estado se repita
      wrap.removeAttribute('data-state');
      void wrap.offsetWidth;
      wrap.dataset.state = next;
      if (next !== 'breathing') wrap.removeAttribute('data-breath');
      if (next !== 'idle') look.style.removeProperty('--look');

      // La intensidad (1–5) hace más amplio el movimiento y más rápido el cambio de frames
      const hasI = typeof o.intensity === 'number';
      const amp = hasI ? 0.5 + o.intensity * 0.25 : 1;
      wrap.style.setProperty('--amp', amp.toFixed(2));
      startFrames(STATES[next], hasI ? Math.max(0.7, amp) : 1);

      // Nubi acompaña algunos estados con su balbuceo (solo la mascota que se ve)
      if (BABBLE_ON[next] && isVisible() && RC.Audio) RC.Audio.play('nubi', BABBLE_ON[next]);

      if (o.duration) {
        const then = o.then || 'idle';
        tempTimer = setTimeout(function () { setState(then); }, o.duration);
      }
    }

    // En reposo, la mascota se inclina un poquito hacia el puntero
    function lookAt(clientX) {
      if (state !== 'idle' || !isVisible()) return;
      const r = wrap.getBoundingClientRect();
      if (!r.width) return;
      const dx = (clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      look.style.setProperty('--look', Math.max(-1, Math.min(1, dx)).toFixed(3));
    }

    function setBreath(phase, ms) {
      wrap.style.setProperty('--breath-ms', Math.max(200, ms) + 'ms');
      wrap.dataset.breath = phase; // in | hold | out | rest
      if (state === 'breathing' && BREATH[phase]) show(BREATH[phase]);
    }

    // Mientras se lee un texto en voz alta, la mascota visible «habla»
    let beforeTalk = null;
    function talk(on) {
      if (on) {
        if (!isVisible() || state === 'breathing' || state === 'talking') return;
        beforeTalk = state;
        setState('talking');
      } else if (beforeTalk) {
        const prev = beforeTalk;
        beforeTalk = null;
        if (state === 'talking') setState(prev);
      }
    }

    // Tocar a la mascota siempre produce una respuesta visual
    function poke() {
      wrap.classList.remove('is-poke');
      void wrap.offsetWidth;
      wrap.classList.add('is-poke');
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(function () { wrap.classList.remove('is-poke'); }, 600);
      if (state === 'idle') setState('happy', { duration: 1300, then: 'idle' });
      if (RC.Audio) { RC.Audio.play('poke'); RC.Audio.play('nubi', 'giggle'); }
    }
    if (opts.interactive !== false) wrap.addEventListener('click', poke);

    const api = {
      el: wrap,
      setState: setState,
      getState: function () { return state; },
      lookAt: lookAt,
      blink: function () {},
      setBreath: setBreath,
      poke: poke,
      talk: talk,
      destroy: function () {
        clearTimeout(tempTimer); clearTimeout(frameTimer); clearTimeout(pokeTimer);
        live.delete(api); wrap.remove();
      }
    };

    live.add(api);
    setState(opts.state || 'idle');
    return api;
  }

  // Un solo detector de puntero para todas las mascotas
  let pending = false;
  window.addEventListener('pointermove', function (e) {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      live.forEach(function (m) { m.lookAt(e.clientX, e.clientY); });
    });
  }, { passive: true });

  document.addEventListener('rc:speech', function (e) {
    live.forEach(function (m) { m.talk(e.detail.speaking); });
  });

  return { create: create, STATES: Object.keys(STATES) };
})();
