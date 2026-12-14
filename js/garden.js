/* =========================================================
   Semillas de calma y Jardín de {m}
   - Las semillas se ganan por participar, nunca por acertar.
   - Todo vive en memoria: al cerrar la página el jardín se vacía
     (no se guarda nada en el equipo).
   - Ilustraciones en assets/fase1/ (lámina recortada del jardín).
   ========================================================= */
window.RC = window.RC || {};

RC.Garden = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const PLOTS = 12;
  const COLORS = [
    ['#ffd45c', '#e3b43c'], ['#7cc0ea', '#4f9ccc'], ['#ff8a7a', '#e0604f'],
    ['#c9b6f2', '#a28bd8'], ['#ffb36b', '#e88b3a'], ['#9fe0b8', '#5fbf86']
  ];

  let seeds = 0;
  let plots = [];          // { stage: 0..4, color: n }
  let colorIdx = 0;
  let root, bed, pouch, plantBtn, msg, monster, water, waterTimer, chip, chipCount, bloomedShown = false;

  function resetPlots() { plots = []; for (let i = 0; i < PLOTS; i++) plots.push({ stage: 0, color: 0 }); bloomedShown = false; }
  resetPlots();

  /* ---------- Ilustraciones (assets/fase1/) ---------- */
  const ART = 'assets/fase1/';
  const STAGE_IMG = ['', 'semilla-tierra', 'brote', 'capullo'];
  function seedSVG(cls) {
    return '<img class="' + (cls || 'seed-ic') + '" src="' + ART + 'semilla.png" alt="" draggable="false">';
  }
  function plantSVG(stage, color) {
    const name = stage === 4 ? 'flor-' + (color % COLORS.length + 1) : STAGE_IMG[stage];
    return '<span class="plant">' +
      (name ? '<img class="plant__img plant__img--s' + stage + (stage === 4 ? ' plant__bloom' : '') + '" src="' + ART + name + '.png" alt="" draggable="false">' : '') +
      '</span>';
  }

  /* ---------- Contador en la barra superior ---------- */
  function mountChip() {
    const bar = document.querySelector('.topbar');
    if (!bar || chip) return;
    chipCount = h('span', { class: 'seed-chip__n' }, '0');
    chip = h('button', {
      class: 'seed-chip', type: 'button', 'data-go': 'garden', hidden: true,
      html: seedSVG('seed-chip__ic')
    }, chipCount);
    const ambient = document.getElementById('btn-ambient');
    bar.insertBefore(chip, ambient);
    paintChip();
  }
  function paintChip() {
    if (!chip) return;
    chipCount.textContent = String(seeds);
    chip.setAttribute('aria-label', 'Semillas de calma: ' + seeds + '. Ir al jardín');
    chip.title = 'Ir al jardín de ' + RC.CONFIG.mascotName;
  }

  /* ---------- Ganar semillas ---------- */
  function give(n) {
    n = n || 1;
    seeds += n;
    paintChip();
    if (chip) { UI.pop(chip); }
    RC.Audio.play('gentle');
    UI.announce('¡Ganaste ' + (n === 1 ? 'una semilla' : n + ' semillas') + ' de calma!');
    // Semilla que vuela hasta el contador
    const toast = h('div', { class: 'seed-toast', 'aria-hidden': 'true', html: seedSVG('seed-toast__ic') + '<span>+' + n + '</span>' });
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 1700);
    if (Nav() === 'garden') paint();
  }
  function Nav() { return RC.Nav && RC.Nav.current(); }

  /* ---------- Pantalla del jardín ---------- */
  function init(el) {
    root = el;
    mountChip();
    // El contador se muestra fuera de la bienvenida
    RC.Nav.onChange(function (id) { if (chip) chip.hidden = id === 'welcome'; });
    const mascotHost = h('div', { class: 'garden__mascot' });
    // Nubi regando: aparece mientras crece una semilla
    water = h('img', { class: 'garden__water', src: ART + 'nubi-regando.png', alt: '', hidden: true, draggable: 'false' });
    mascotHost.appendChild(water);
    bed = h('div', { class: 'garden__bed', role: 'group', 'aria-label': 'Jardín' });
    pouch = h('p', { class: 'garden__pouch' });
    plantBtn = h('button', { class: 'btn btn--primary btn--xl', type: 'button' });
    msg = h('p', { class: 'garden__msg', 'aria-live': 'polite' });
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'garden-title' }, UI.t('El jardín de {m}')),
      h('p', { class: 'lead' }, 'Cada semilla de calma que ganas jugando se convierte en una flor.')
    );
    root.appendChild(h('div', { class: 'screen__inner garden' },
      head,
      h('div', { class: 'garden__layout' },
        h('div', { class: 'garden__side card' }, mascotHost, pouch, plantBtn, msg),
        bed
      )
    ));
    const speak = UI.speakButton(function () { return UI.readable(head, msg); });
    if (speak) head.appendChild(speak);
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  function paint() {
    bed.innerHTML = '';
    plots.forEach(function (p, i) {
      const b = h('button', {
        class: 'garden__plot' + (p.stage === 4 ? ' is-bloom' : ''), type: 'button',
        'aria-label': p.stage === 4 ? 'Flor ' + (i + 1) : p.stage ? 'Planta creciendo' : 'Tierra vacía',
        html: plantSVG(p.stage, p.color)
      });
      b.addEventListener('click', function () {
        if (p.stage === 4) { UI.pop(b); RC.Audio.play('poke'); monster.setState('happy', { duration: 1200, then: 'idle' }); }
        else if (!p.stage && seeds) plant(i);
      });
      bed.appendChild(b);
    });
    pouch.innerHTML = '<img class="garden__bag" src="' + ART + 'bolsa.png" alt="" draggable="false">' + '<span>Tienes <b>' + seeds + '</b> ' + (seeds === 1 ? 'semilla' : 'semillas') + '</span>';
    const full = plots.every(function (p) { return p.stage === 4; });
    if (full) {
      plantBtn.textContent = 'Hacer un jardín nuevo';
      plantBtn.disabled = false;
      plantBtn.onclick = function () { resetPlots(); RC.Audio.play('select'); msg.textContent = ''; paint(); };
    } else {
      plantBtn.textContent = 'Plantar una semilla';
      plantBtn.disabled = !seeds;
      plantBtn.onclick = function () { plant(); };
      if (!seeds && !msg.dataset.busy) msg.textContent = UI.t('Juega en la vereda para ganar semillas. ¡{m} te espera!');
    }
  }

  function plant(at) {
    if (!seeds) return;
    const i = typeof at === 'number' ? at : plots.findIndex(function (p) { return p.stage === 0; });
    if (i < 0) return;
    const p = plots[i];
    if (p.stage) return;
    seeds--; paintChip();
    p.stage = 1;   // ocupada desde ya, para que dos toques seguidos no usen la misma tierra
    p.color = colorIdx++ % COLORS.length;
    msg.dataset.busy = '1';
    msg.textContent = '¡La semilla está creciendo!';
    // Nubi riega la semilla
    water.hidden = false; monster.el.hidden = true;
    clearTimeout(waterTimer);
    waterTimer = setTimeout(function () { water.hidden = true; monster.el.hidden = false; monster.setState('happy', { duration: 1400, then: 'idle' }); }, 2700);
    [1, 2, 3, 4].forEach(function (s, k) {
      setTimeout(function () {
        p.stage = s;
        RC.Audio.play('key', s + 1);
        paint();
        const el = bed.children[i];
        if (el) UI.pop(el);
        if (s === 4) {
          delete msg.dataset.busy;
          msg.textContent = UI.t('¡Floreció! {m} está feliz.');
          RC.Audio.play('correct');
          if (!bloomedShown && plots.every(function (q) { return q.stage === 4; })) {
            bloomedShown = true;
            msg.textContent = UI.t('¡El jardín de {m} está lleno de flores! Cada flor es un momento en que practicaste la calma.');
            RC.Audio.play('celebrate');
            monster.setState('celebrate', { duration: 2400, then: 'happy' });
          }
        }
      }, 120 + k * 650);
    });
    paint();
  }

  function enter() { paint(); monster.setState('hello', { duration: 1400, then: 'idle' }); }

  function leave() { clearTimeout(waterTimer); water.hidden = true; monster.el.hidden = false; }

  return { init: init, enter: enter, leave: leave, give: give, count: function () { return seeds; }, plantSVG: plantSVG, seedSVG: seedSVG };
})();
