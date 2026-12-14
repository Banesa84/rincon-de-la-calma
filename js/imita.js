/* =========================================================
   Nubi imita (Reconocimiento · leer expresiones)
   - Modo 1, «¿Qué cara pone {m}?»: {m} hace una cara y el niño
     elige la carta igual.
   - Modo 2, «Tú eliges»: el niño escoge una emoción y {m} la actúa.
     Luego se invita a imitarla frente a un compañero o un espejo.
   - Sin cámara ni micrófono; no se guarda nada.
   ========================================================= */
window.RC = window.RC || {};

RC.Imita = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const ROUNDS = 6;
  // Pistas de la cara para mirar con atención (descripciones, no juicios)
  const LOOK = {
    alegria: 'Mira su boca: sonríe, y los ojos se cierran un poquito.',
    tristeza: 'Mira sus ojos: miran hacia abajo, y la boca está caída.',
    enojo: 'Mira sus cejas: están juntas y bajitas.',
    miedo: 'Mira sus ojos: están muy abiertos, y el cuerpo se encoge.',
    sorpresa: 'Mira su boca: hace «¡oh!», y las cejas suben.',
    asco: 'Mira su nariz: está arrugada, y se echa para atrás.'
  };

  let root, stage, panel, monster, mode = 'adivina', round = [], idx = 0, tries = 0;

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'imita__mascot' });
    stage = h('div', { class: 'card imita__stage' }, mascotHost);
    panel = h('div', { class: 'card imita__panel', 'aria-live': 'polite' });
    const modes = h('div', { class: 'imita__modes', role: 'group', 'aria-label': 'Modo de juego' },
      modeBtn('adivina', UI.t('¿Qué cara pone {m}?')),
      modeBtn('actua', UI.t('Tú eliges, {m} actúa'))
    );
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'imita-title' }, UI.t('{m} imita')),
      h('p', { class: 'lead' }, 'Mira bien las caras: los ojos, las cejas y la boca cuentan cómo se siente alguien.')
    );
    const speak = UI.speakButton(function () { return UI.readable(head, panel); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner imita' }, head, modes, h('div', { class: 'imita__layout' }, stage, panel)));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  function modeBtn(id, label) {
    return h('button', {
      class: 'chip-btn imita__mode', type: 'button', dataset: { mode: id }, 'aria-pressed': String(id === mode),
      onclick: function () { mode = id; RC.Audio.play('select'); start(); }
    }, label);
  }

  function start() {
    root.querySelectorAll('.imita__mode').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
    if (mode === 'adivina') { round = UI.shuffle(RC.EMOTIONS).slice(0, ROUNDS); idx = 0; ask(); }
    else showActua();
  }

  /* ---------- Modo 1: ¿Qué cara pone {m}? ---------- */
  function ask() {
    const e = round[idx];
    tries = 0;
    monster.setState(e.state, { intensity: 3 });
    const others = UI.shuffle(RC.EMOTIONS.filter(function (x) { return x.id !== e.id; })).slice(0, 2);
    const cards = h('div', { class: 'imita__cards', role: 'group', 'aria-label': 'Caras' });
    const fb = h('p', { class: 'imita__fb' });
    UI.shuffle([e].concat(others)).forEach(function (o) {
      const b = h('button', { class: 'imita__card', type: 'button', style: UI.emotionStyle(o), 'aria-label': o.name },
        h('span', { class: 'imita__face', html: UI.face(o.face) }), h('span', null, o.name));
      b.addEventListener('click', function () { pickFace(e, o, b, cards, fb); });
      cards.appendChild(b);
    });
    panel.innerHTML = '';
    panel.appendChild(h('p', { class: 'imita__step no-read' }, 'Cara ' + (idx + 1) + ' de ' + round.length));
    panel.appendChild(h('h3', null, UI.t('¿Qué cara está poniendo {m}?')));
    panel.appendChild(cards);
    panel.appendChild(fb);
    panel.appendChild(h('button', { class: 'chip-btn', type: 'button', onclick: function () {
      monster.setState('idle'); setTimeout(function () { monster.setState(e.state, { intensity: 3 }); }, 250); RC.Audio.play('select');
    } }, UI.t('🔁 Que {m} la haga otra vez')));
  }

  function pickFace(e, o, b, cards, fb) {
    if (b.classList.contains('is-tried') || cards.dataset.done) return;
    UI.pop(b);
    if (o.id === e.id) {
      cards.dataset.done = '1';
      b.classList.add('is-right');
      fb.className = 'imita__fb is-good';
      fb.textContent = '¡Sí! Es la cara ' + art(e).replace(/^el /, 'del ').replace(/^la /, 'de la ') + '. ' + LOOK[e.id];
      RC.Audio.play('correct');
      if (RC.Garden && idx === round.length - 1) RC.Garden.give(1);
      const last = idx === round.length - 1;
      panel.appendChild(h('button', { class: 'btn btn--primary imita__next', type: 'button', onclick: function () {
        RC.Audio.play('confirm');
        if (last) end(); else { idx++; ask(); }
      } }, last ? 'Terminar' : 'Otra cara'));
      UI.announce(fb.textContent);
    } else {
      tries++;
      b.classList.add('is-tried');
      fb.className = 'imita__fb is-think';
      fb.textContent = 'Miremos otra vez. ' + LOOK[e.id];
      RC.Audio.play('gentle');
      monster.setState(e.state, { intensity: 3 });
      UI.announce(fb.textContent);
    }
  }

  function end() {
    monster.setState('celebrate', { duration: 2200, then: 'happy' });
    RC.Audio.play('celebrate');
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, '¡Leíste todas las caras!'));
    panel.appendChild(h('p', null, 'Mirar los ojos, las cejas y la boca nos ayuda a entender cómo se sienten los demás.'));
    panel.appendChild(h('div', { class: 'imita__end' },
      h('button', { class: 'btn btn--primary', type: 'button', onclick: function () { RC.Audio.play('confirm'); start(); } }, 'Jugar otra vez'),
      h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { mode = 'actua'; RC.Audio.play('select'); start(); } }, UI.t('Ahora tú eliges'))
    ));
  }

  /* ---------- Modo 2: tú eliges, {m} actúa ---------- */
  function showActua() {
    monster.setState('hello', { duration: 1200, then: 'idle' });
    const grid = h('div', { class: 'imita__cards imita__cards--6', role: 'group', 'aria-label': 'Emociones' });
    const said = h('div', { class: 'imita__said' });
    RC.EMOTIONS.forEach(function (e) {
      grid.appendChild(h('button', {
        class: 'imita__card', type: 'button', style: UI.emotionStyle(e),
        onclick: function (ev) {
          grid.querySelectorAll('.imita__card').forEach(function (x) { x.classList.toggle('is-right', x === ev.currentTarget); });
          monster.setState(e.state, { intensity: 3 });
          RC.Audio.play('select');
          said.innerHTML = '';
          said.appendChild(h('p', null, h('b', null, UI.t('{m} siente ' + art(e) + '. ')), LOOK[e.id]));
          said.appendChild(h('p', { class: 'imita__you' }, '¡Ahora tú! Pon esa cara frente a un compañero o a un espejo. ¿Tu compañero adivina qué emoción es?'));
          UI.announce(said.textContent);
          if (!showActua.given && RC.Garden) { showActua.given = true; RC.Garden.give(1); }
        }
      }, h('span', { class: 'imita__face', html: UI.face(e.face) }), h('span', null, e.name)));
    });
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, UI.t('¿Qué emoción quieres que haga {m}?')));
    panel.appendChild(grid);
    panel.appendChild(said);
  }

  function art(e) { return ({ enojo: 'el', miedo: 'el', asco: 'el' }[e.id] || 'la') + ' ' + e.name.toLowerCase(); }

  function enter() { start(); }

  return { init: init, enter: enter };
})();
