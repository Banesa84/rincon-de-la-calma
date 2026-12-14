/* =========================================================
   La nube que crece (Expresión y Autorregulación)
   1. Elegir la emoción de la nube.
   2. Mostrar qué tan grande es: la nube crece y se encoge (1 a 5).
   3. Elegir herramientas para cambiar su tamaño, o dejarla así.
   - Ninguna emoción tiene que desaparecer: «Me gusta así» siempre vale.
   - No se guarda nada; siempre se puede salir con la casita.
   ========================================================= */
window.RC = window.RC || {};

RC.Nube = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const LEVELS = RC.LEVELS;

  // Cómo se ve el «clima» de cada emoción
  const WEATHER = {
    alegria: 'sun', tristeza: 'rain', enojo: 'storm', miedo: 'shiver', sorpresa: 'stars', asco: 'swirl'
  };
  const TOOLS = [
    { id: 'breathe', label: 'Respirar', kit: 'ic-wind' },
    { id: 'hug', label: 'Un abrazo', kit: 'btn-heart' },
    { id: 'count', label: 'Contar hasta 5', kit: 'size-3', n: '5' },
    { id: 'music', label: 'Escuchar música', kit: 'pill-music' }
  ];

  let root, panel, cloudBox, cloud, fx, monster, emotion = null, level = 1, busy = false, step = 'pick';

  /* ---------- Nube ilustrada (assets/fase1/nube-grande.png) ----------
     El color de la emoción se pinta encima con una máscara de la misma imagen. */
  function cloudSVG() {
    return '<img class="nube__img" src="assets/fase1/nube-grande.png" alt="" draggable="false"><span class="nube__tint"></span>';
  }

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'nube__mascot' });
    fx = h('div', { class: 'nube__fx', 'aria-hidden': 'true' });
    cloud = h('div', { class: 'nube__cloud', html: cloudSVG() + '<span class="nube__face"></span>' });
    cloudBox = h('div', { class: 'nube__box' }, fx, cloud);
    panel = h('div', { class: 'card nube__panel', 'aria-live': 'polite' });
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'nube-title' }, 'La nube que crece'),
      h('p', { class: 'lead' }, 'Tu emoción es como una nube: puede ser pequeñita o muy grande, y puede cambiar.')
    );
    const speak = UI.speakButton(function () { return UI.readable(head, panel); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner nube' },
      head,
      h('div', { class: 'nube__layout' }, h('div', { class: 'nube__stage' }, cloudBox, mascotHost), panel)
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });

    // Arrastrar la nube hacia arriba o abajo también cambia su tamaño
    let y0 = null, l0 = 1;
    cloud.addEventListener('pointerdown', function (e) {
      if (step !== 'grow') return;
      y0 = e.clientY; l0 = level; cloud.setPointerCapture && cloud.setPointerCapture(e.pointerId);
    });
    cloud.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      const n = Math.max(1, Math.min(5, l0 + Math.round((y0 - e.clientY) / 45)));
      if (n !== level) setLevel(n);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { cloud.addEventListener(t, function () { y0 = null; }); });
  }

  /* ---------- Paso 1: elegir emoción ---------- */
  function showPick() {
    step = 'pick'; emotion = null; busy = false;
    cloudBox.style.setProperty('--soft', '#eef3f8');
    cloudBox.style.setProperty('--edge', '#b8c6d4');
    cloudBox.style.setProperty('--tint', '0');
    cloud.querySelector('.nube__face').innerHTML = '';
    cloudBox.dataset.weather = '';
    setLevel(2, true);
    monster.setState('thinking');
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, '¿Qué emoción tiene tu nube hoy?'));
    const grid = h('div', { class: 'nube__emotions' });
    RC.EMOTIONS.forEach(function (e) {
      grid.appendChild(h('button', {
        class: 'nube__emo', type: 'button', style: UI.emotionStyle(e),
        html: UI.face(e.face) + '<span>' + e.name + '</span>', onclick: function () { choose(e); }
      }));
    });
    panel.appendChild(grid);
    panel.appendChild(h('button', { class: 'link-btn', type: 'button', 'data-go': 'menu' }, 'Ahora no quiero contar'));
  }

  /* ---------- Paso 2: qué tan grande ---------- */
  function choose(e) {
    emotion = e; step = 'grow';
    RC.Audio.play('select');
    cloudBox.style.setProperty('--soft', e.soft);
    cloudBox.style.setProperty('--edge', e.d);
    cloudBox.style.setProperty('--tint-c', e.c);
    cloudBox.style.setProperty('--tint', '.5');
    cloudBox.dataset.weather = WEATHER[e.id] || '';
    cloud.querySelector('.nube__face').innerHTML = UI.face(e.face);
    setLevel(1, true);
    monster.setState(e.state, { intensity: 1 });
    panel.innerHTML = '';
    const sizeText = h('p', { class: 'nube__size' });
    panel.appendChild(h('h3', null, '¿Qué tan grande es tu ' + e.name.toLowerCase() + '?'));
    panel.appendChild(h('p', null, 'Usa los botones o arrastra la nube hacia arriba para que crezca.'));
    panel.appendChild(h('div', { class: 'nube__sizer' },
      h('button', { class: 'btn btn--ghost nube__step', type: 'button', 'aria-label': 'Más pequeña', onclick: function () { setLevel(level - 1); } }, '−'),
      sizeText,
      h('button', { class: 'btn btn--ghost nube__step', type: 'button', 'aria-label': 'Más grande', onclick: function () { setLevel(level + 1); } }, '+')
    ));
    panel.appendChild(h('button', { class: 'btn btn--primary', type: 'button', onclick: showTools }, 'Así de grande es'));
    paintSize();
  }

  function setLevel(n, silent) {
    level = Math.max(1, Math.min(5, n));
    cloudBox.style.setProperty('--lv', level);
    fillFx();
    if (!silent) {
      RC.Audio.play('key', level);
      UI.pop(cloud);
      if (emotion) monster.setState(emotion.state, { intensity: Math.min(3, Math.ceil(level / 2)) });
    }
    paintSize();
  }
  function paintSize() {
    const s = panel.querySelector('.nube__size');
    if (s) s.innerHTML = '<b>' + level + '</b> · ' + LEVELS[level - 1].name;
  }

  // Partículas del clima: más nube, más clima
  function fillFx() {
    const w = cloudBox.dataset.weather;
    const n = w ? level * 3 : 0;
    let html = '';
    for (let i = 0; i < n; i++) {
      html += '<i style="--x:' + (10 + Math.random() * 80).toFixed(0) + '%;--t:' + (Math.random() * 1.6).toFixed(2) + 's;--r:' + (Math.random() * 40 - 20).toFixed(0) + 'deg"></i>';
    }
    fx.innerHTML = html;
  }

  /* ---------- Paso 3: herramientas ---------- */
  function showTools() {
    step = 'tools';
    RC.Audio.play('confirm');
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, '¿Quieres cambiar el tamaño de tu nube?'));
    panel.appendChild(h('p', null, 'Todas las emociones están bien. Elige algo que te ayude, o déjala así.'));
    const grid = h('div', { class: 'nube__tools' });
    TOOLS.forEach(function (t) {
      grid.appendChild(h('button', {
        class: 'nube__tool', type: 'button', 'data-tool': t.id,
        html: '<span class="nube__tool-ic">' + UI.kit(t.kit) + (t.n ? '<b>' + t.n + '</b>' : '') + '</span><span>' + t.label + '</span>',
        onclick: function () { useTool(t.id); }
      }));
    });
    panel.appendChild(grid);
    panel.appendChild(h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { finish(true); } }, 'Me gusta así'));
    if (level === 1) finish(false);
  }

  function useTool(id) {
    if (busy) return;
    busy = true;
    panel.querySelectorAll('.nube__tool').forEach(function (b) { b.disabled = true; });
    const done = function () {
      busy = false;
      setLevel(level - 1);
      if (level <= 1) { finish(false); return; }
      panel.querySelectorAll('.nube__tool').forEach(function (b) { b.disabled = false; });
    };
    const say = function (t) { const p = panel.querySelector('.nube__now') || panel.insertBefore(h('p', { class: 'nube__now' }), panel.children[2]); p.textContent = t; };

    if (id === 'breathe') {
      say('Toma aire… y suéltalo despacio.');
      monster.setState('breathing');
      cloudBox.classList.add('is-breathing');
      monster.setBreath('in', 3000); RC.Audio.play('inhale', 3);
      setTimeout(function () { monster.setBreath('out', 3500); RC.Audio.play('exhale', 3.5); }, 3000);
      setTimeout(function () { cloudBox.classList.remove('is-breathing'); monster.setState('happy'); done(); }, 6600);
    } else if (id === 'hug') {
      say('Un abrazo fuerte… ¡qué calientito!');
      monster.setState('happy');
      burst('fx-hearts');
      RC.Audio.play('correct');
      setTimeout(done, 1600);
    } else if (id === 'count') {
      const nums = h('div', { class: 'nube__count' }, [1, 2, 3, 4, 5].map(function (n) { return h('span', null, String(n)); }));
      say('Contemos juntos despacio…');
      panel.insertBefore(nums, panel.querySelector('.nube__tools'));
      [0, 1, 2, 3, 4].forEach(function (k) {
        setTimeout(function () { nums.children[k].classList.add('is-on'); RC.Audio.play('key', k + 1); }, 300 + k * 800);
      });
      setTimeout(function () { nums.remove(); done(); }, 4600);
    } else if (id === 'music') {
      say('Escucha la música y mueve la cabeza despacio.');
      cloudBox.classList.add('is-swaying');
      monster.setState('happy');
      [1, 3, 2, 4, 3, 5].forEach(function (n, k) { setTimeout(function () { RC.Audio.play('key', n); }, k * 520); });
      setTimeout(function () { cloudBox.classList.remove('is-swaying'); done(); }, 3400);
    }
  }

  function burst(kit) {
    for (let i = 0; i < 6; i++) {
      const s = h('span', { class: 'nube__burst', html: UI.kit(kit) });
      s.style.setProperty('--x', (Math.random() * 160 - 80).toFixed(0) + 'px');
      s.style.setProperty('--d', (i * 0.08).toFixed(2) + 's');
      cloudBox.appendChild(s);
      setTimeout(function () { s.remove(); }, 1500);
    }
  }

  function finish(keep) {
    step = 'done';
    const e = emotion;
    panel.innerHTML = '';
    if (!keep) {
      cloudBox.dataset.weather = '';
      cloudBox.style.setProperty('--tint', '0');   // la nube vuelve a ser blanca y tranquila
      fillFx();
      monster.setState('celebrate', { duration: 1800, then: 'happy' });
      RC.Audio.play('celebrate');
    } else {
      monster.setState('happy');
      RC.Audio.play('correct');
    }
    panel.appendChild(h('h3', null, keep ? '¡Tu nube se queda así!' : 'Tu nube ahora es pequeñita'));
    panel.appendChild(h('p', null, keep
      ? 'Está bien sentir tu ' + e.name.toLowerCase() + ' de ese tamaño. Puedes volver cuando quieras cambiarla.'
      : 'Las emociones cambian de tamaño, y tú tienes herramientas para acompañarlas: respirar, abrazar, contar y escuchar música.'));
    panel.appendChild(h('div', { class: 'nube__end' },
      h('button', { class: 'btn btn--primary', type: 'button', onclick: showPick }, 'Otra nube'),
      h('button', { class: 'btn btn--ghost', type: 'button', 'data-go': 'menu' }, 'Volver a la vereda')
    ));
    if (RC.Garden) RC.Garden.give(1);
  }

  function enter() { showPick(); }
  function leave() { busy = false; cloudBox.classList.remove('is-breathing', 'is-swaying'); RC.Audio.hush(); }

  return { init: init, enter: enter, leave: leave };
})();
