/* =========================================================
   Pantalla 4: ¿Qué tan grande es? Teclado 1–5 (Expresión)
   - Nada se guarda: la elección vive solo en esta pantalla.
   - Los textos describen el tamaño, nunca juzgan ni diagnostican.
   - Siempre se puede decir «Ahora no quiero contar».
   ========================================================= */
window.RC = window.RC || {};

RC.Intensity = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;

  // Los textos de cada tamaño viven en js/config/emociones.js (también los usa el guion de voz)
  const LEVELS = RC.LEVELS;

  let root, layout, panel, meter, monster;
  let emotion = null, level = 0, step = 'pick';

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'intensity__mascot' });
    meter = h('div', { class: 'meter', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5].map(function () { return h('span'); }));
    panel = h('div', { class: 'card step', 'aria-live': 'polite' });
    layout = h('div', { class: 'intensity__layout' },
      h('div', { class: 'intensity__stage' }, mascotHost, meter),
      panel
    );
    root.appendChild(h('div', { class: 'screen__inner intensity' },
      h('header', { class: 'screen__head' },
        h('h2', { id: 'intensity-title' }, '¿Qué tan grande es?'),
        h('p', { class: 'lead' }, 'Elige una emoción y cuenta su tamaño del 1 al 5. No hay respuestas buenas ni malas.')
      ),
      layout
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
    document.addEventListener('keydown', onKey);
  }

  function setColors(e) {
    const st = UI.emotionStyle(e || RC.CALM);
    Object.keys(st).forEach(function (k) { layout.style.setProperty(k, st[k]); });
  }

  function setMeter(n) {
    Array.prototype.forEach.call(meter.children, function (s, i) { s.classList.toggle('is-on', i < n); });
  }

  function swap(nodes) {
    panel.innerHTML = '';
    panel.classList.remove('fade-in'); void panel.offsetWidth; panel.classList.add('fade-in');
    nodes.forEach(function (n) { if (n) panel.appendChild(n); });
  }

  /* Paso 1: elegir emoción */
  function showPick() {
    step = 'pick'; emotion = null; level = 0;
    setColors(null); setMeter(0);
    monster.setState('idle');
    const grid = h('div', { class: 'emo-mini-grid', role: 'group', 'aria-label': 'Emociones' });
    RC.EMOTIONS.forEach(function (e) {
      grid.appendChild(h('button', {
        class: 'emo-card', type: 'button', style: UI.emotionStyle(e),
        onclick: function (ev) { UI.pop(ev.currentTarget); RC.Audio.play('select'); showKeypad(e); }
      },
        h('span', { class: 'emo-card__icon', html: UI.face(e.face) }),
        h('span', { class: 'emo-card__name' }, e.name)
      ));
    });
    swap([
      h('p', { class: 'step__title' }, '¿Qué emoción quieres contar?'),
      grid,
      h('p', { class: 'step__skip' },
        h('button', { class: 'link-btn', type: 'button', onclick: showSkip }, 'Ahora no quiero contar')
      )
    ]);
  }

  /* Paso 2: teclado 1–5 */
  function showKeypad(e) {
    step = 'keypad'; emotion = e; level = 0;
    setColors(e); setMeter(0);
    monster.setState(e.state, { intensity: 1 });

    const confirmBtn = h('button', {
      class: 'btn btn--primary', type: 'button', disabled: true,
      html: UI.icon('check') + '<span>Listo</span>', onclick: confirm
    });
    const keys = h('div', { class: 'keypad', role: 'group', 'aria-label': 'Tamaño de la emoción, del 1 al 5' });
    for (let n = 1; n <= 5; n++) {
      keys.appendChild(h('button', {
        class: 'key', type: 'button', 'aria-pressed': 'false', dataset: { n: n },
        'aria-label': n + ': ' + LEVELS[n - 1].name,
        onclick: function () { choose(n); }
      },
        h('img', { class: 'key__dot', src: 'assets/ui/size-' + n + '.png', alt: '', draggable: 'false', style: { '--s': (n / 5).toFixed(2) } }),
        h('span', { class: 'key__num' }, String(n))
      ));
    }
    const name = e.name.toLowerCase();
    swap([
      h('div', { class: 'quiz__situation-row' },
        h('p', { class: 'step__title', html: '¿Qué tan grande es tu <b>' + name + '</b> ahora?' }),
        UI.speakButton('¿Qué tan grande es tu ' + name + ' ahora? Elige un número del 1 al 5. Uno es pequeñita y cinco es muy grande.')
      ),
      keys,
      h('div', { class: 'keypad__scale', 'aria-hidden': 'true' }, h('span', null, 'Pequeñita'), h('span', null, 'Muy grande')),
      h('div', { class: 'step__actions' },
        h('button', { class: 'btn btn--ghost', type: 'button', html: UI.icon('back') + '<span>Otra emoción</span>', onclick: function () { RC.Audio.play('select'); showPick(); } }),
        confirmBtn
      )
    ]);
    panel._confirm = confirmBtn;
    panel._keys = keys;
  }

  function choose(n) {
    if (step !== 'keypad') return;
    level = n;
    Array.prototype.forEach.call(panel._keys.children, function (k) {
      k.setAttribute('aria-pressed', String(Number(k.dataset.n) === n));
    });
    UI.pop(panel._keys.children[n - 1]);
    panel._confirm.disabled = false;
    setMeter(n);
    RC.Audio.play('key', n);
    monster.setState(emotion.state, { intensity: n * 0.5 });
  }

  function confirm() {
    if (step !== 'keypad' || !level) return;
    RC.Audio.play('confirm');
    showResult();
  }

  /* Paso 3: resultado (sin juicio, sin guardar nada) */
  function showResult() {
    step = 'result';
    if (RC.Garden) RC.Garden.give(1);
    const e = emotion, L = LEVELS[level - 1];
    const name = e.name.toLowerCase();
    monster.setState('hello', { duration: 1500, then: 'happy' });

    let invite = null;
    if (level >= 4) {
      invite = h('div', { class: 'result__invite' },
        h('p', null, e.id === 'alegria' || e.id === 'sorpresa'
          ? '¡Qué emoción tan grande! ' + e.idea + ' Si sientes el cuerpo muy acelerado, respirar despacio también ayuda.'
          : 'Cuando una emoción se siente muy grande, respirar despacio puede ayudar. Si quieres, vamos juntos al Rincón de la calma.')
      );
    }

    const text = 'Gracias por contármelo. Tu ' + name + ' es ' + L.name + ', tamaño ' + level + '. ' + L.text;
    swap([
      h('div', { class: 'result__top' },
        h('span', { class: 'result__badge', 'aria-hidden': 'true' }, String(level)),
        h('div', null,
          h('h3', { class: 'result__title', html: 'Gracias por contármelo ' + UI.kit('fx-hearts', 'result__hearts') }),
          h('p', null, 'Tu ' + name + ' es ' + L.name + ' (' + level + ' de 5).')
        )
      ),
      h('p', { class: 'result__text' }, L.text),
      invite,
      h('p', { class: 'result__private', html: UI.icon('lock') + '<span>Esto no se guarda en ningún lado. Solo lo sabes tú y quien te acompaña.</span>' }),
      h('div', { class: 'step__actions' },
        UI.speakButton(text),
        level >= 4 ? h('button', { class: 'btn btn--calm', type: 'button', 'data-go': 'calm', html: UI.icon('wind') + '<span>Ir a respirar</span>' }) : null,
        h('button', { class: 'btn btn--ghost', type: 'button', html: UI.icon('restart') + '<span>Contar otra</span>', onclick: function () { RC.Audio.play('select'); showPick(); } }),
        h('button', { class: 'btn btn--primary', type: 'button', 'data-go': 'menu', html: UI.icon('home') + '<span>Menú</span>' })
      )
    ]);
    UI.announce('Gracias por contármelo. ' + L.text);
  }

  function showSkip() {
    step = 'skip';
    RC.Audio.play('select');
    monster.setState('happy');
    swap([
      h('h3', { class: 'result__title' }, 'Está bien'),
      h('p', { class: 'result__text' }, 'No tienes que contar nada si no quieres. Puedes volver cuando lo necesites.'),
      h('div', { class: 'step__actions' },
        h('button', { class: 'btn btn--calm', type: 'button', 'data-go': 'calm', html: UI.icon('wind') + '<span>Respirar con ' + RC.CONFIG.mascotName + '</span>' }),
        h('button', { class: 'btn btn--primary', type: 'button', 'data-go': 'menu', html: UI.icon('home') + '<span>Menú</span>' })
      )
    ]);
  }

  // Teclas físicas 1–5 y Enter mientras el teclado está en pantalla
  function onKey(ev) {
    if (!RC.Nav || RC.Nav.current() !== 'intensity' || step !== 'keypad') return;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const n = Number(ev.key);
    if (n >= 1 && n <= 5) { ev.preventDefault(); choose(n); panel._keys.children[n - 1].focus(); }
    else if (ev.key === 'Enter' && level && (ev.target === document.body || ev.target.classList.contains('key'))) { ev.preventDefault(); confirm(); }
  }

  function enter() { showPick(); }
  function leave() { emotion = null; level = 0; }

  return { init: init, enter: enter, leave: leave };
})();
