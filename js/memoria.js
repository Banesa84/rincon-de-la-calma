/* =========================================================
   Memoria de caras (Reconocimiento)
   - Modo 1: cara + nombre de la emoción (el color ayuda a quien aún no lee).
   - Modo 2: cara + situación (foto de la vereda).
   - Sin tiempo ni conteo de errores: si no es pareja, las cartas
     solo se vuelven a tapar.
   - En las situaciones vale cualquier emoción coherente, siempre que
     el tablero se pueda terminar.
   ========================================================= */
window.RC = window.RC || {};

RC.Memoria = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const PAIRS = 4;

  let root, board, coach, monster, cards = [], open = [], lock = false, mode = 'nombres', matches = 0;

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'memo__mascot' });
    board = h('div', { class: 'memo__board', role: 'group', 'aria-label': 'Cartas' });
    coach = h('p', { class: 'memo__coach', 'aria-live': 'polite' });
    const modes = h('div', { class: 'memo__modes', role: 'group', 'aria-label': 'Tipo de juego' },
      modeBtn('nombres', 'Caras y nombres'),
      modeBtn('situaciones', 'Caras y situaciones')
    );
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'memo-title' }, 'Memoria de caras'),
      h('p', { class: 'lead' }, 'Voltea dos cartas y busca las parejas.')
    );
    const speak = UI.speakButton(function () { return UI.readable(head, coach); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner memo' }, head,
      h('div', { class: 'memo__layout' },
        h('div', { class: 'card memo__side' }, mascotHost, modes, coach),
        board)
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  function modeBtn(id, label) {
    return h('button', {
      class: 'chip-btn memo__mode', type: 'button', dataset: { mode: id }, 'aria-pressed': String(id === mode),
      onclick: function () { if (mode === id) return; mode = id; RC.Audio.play('select'); deal(); }
    }, label);
  }

  /* ---------- Repartir ---------- */
  function deal() {
    root.querySelectorAll('.memo__mode').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
    open = []; lock = false; matches = 0;
    let list = [];
    if (mode === 'nombres') {
      UI.shuffle(RC.EMOTIONS).slice(0, PAIRS).forEach(function (e) {
        list.push({ kind: 'cara', emo: e.id }, { kind: 'nombre', emo: e.id });
      });
    } else {
      // Situaciones: se eligen escenas con emociones principales distintas
      const used = {}, picked = [];
      UI.shuffle(RC.QUESTIONS).forEach(function (q) {
        if (picked.length < PAIRS && !used[q.accept[0]]) { used[q.accept[0]] = true; picked.push(q); }
      });
      picked.forEach(function (q) {
        list.push({ kind: 'cara', emo: q.accept[0] }, { kind: 'escena', q: q });
      });
    }
    cards = UI.shuffle(list).map(function (c, i) { c.i = i; c.done = false; return c; });
    board.innerHTML = '';
    board.classList.toggle('is-scenes', mode !== 'nombres');
    cards.forEach(function (c) { board.appendChild(cardEl(c)); });
    coach.textContent = mode === 'nombres'
      ? 'Busca la cara que va con cada nombre. Los colores te ayudan.'
      : UI.t('Busca la cara que podría tener {m} en cada situación.');
    monster.setState('hello', { duration: 1200, then: 'idle' });
  }

  function cardEl(c) {
    let front, label;
    if (c.kind === 'cara') {
      const e = RC.emotionById(c.emo);
      front = h('span', { class: 'memo__face', style: UI.emotionStyle(e), html: UI.face(e.face) });
      label = 'Cara de ' + e.name.toLowerCase();
    } else if (c.kind === 'nombre') {
      const e = RC.emotionById(c.emo);
      front = h('span', { class: 'memo__name', style: UI.emotionStyle(e) }, e.name);
      label = e.name;
    } else {
      const text = UI.t(c.q.text);
      front = h('span', { class: 'memo__scene', html: RC.Scenes.render(c.q.scene, text) });
      label = text;
    }
    const b = h('button', { class: 'memo__card', type: 'button', 'aria-label': 'Carta tapada' },
      h('span', { class: 'memo__inner' },
        h('span', { class: 'memo__back', html: UI.kit('cloud-blue', 'memo__back-ic') }),
        h('span', { class: 'memo__front' }, front)
      )
    );
    b._label = label;
    b.addEventListener('click', function () { flip(c, b); });
    c.el = b;
    return b;
  }

  /* ---------- Voltear ---------- */
  function flip(c, b) {
    if (lock || c.done || open.indexOf(c) !== -1) return;
    b.classList.add('is-open');
    b.setAttribute('aria-label', b._label);
    RC.Audio.play('select');
    if (c.kind === 'cara') monster.setState(RC.emotionById(c.emo).state, { intensity: 1 });
    open.push(c);
    if (open.length < 2) return;

    const a = open[0], z = open[1];
    const ok = fits(a, z);
    if (ok === true) {
      a.done = z.done = true; matches++;
      a.el.classList.add('is-done'); z.el.classList.add('is-done');
      const e = RC.emotionById(a.kind === 'cara' ? a.emo : z.emo);
      [a, z].forEach(function (x) { x.el.style.setProperty('--c', e.c); x.el.style.setProperty('--c-d', e.d); UI.pop(x.el); });
      open = [];
      RC.Audio.play('correct');
      monster.setState(e.state, { intensity: 2, duration: 1500, then: 'idle' });
      const scene = a.kind === 'escena' ? a : z.kind === 'escena' ? z : null;
      coach.textContent = scene
        ? '¡Pareja! ' + scene.el._label + ' Puede sentir ' + e.name.toLowerCase() + '.'
        : '¡Pareja! Esta es la cara ' + ({ enojo: 'del', miedo: 'del', asco: 'del' }[e.id] || 'de la') + ' ' + e.name.toLowerCase() + '.';
      UI.announce(coach.textContent);
      if (matches === PAIRS) finish();
      return;
    }
    // No es pareja: se tapan otra vez, sin castigo
    lock = true;
    coach.textContent = ok === 'also'
      ? '¡También podría sentirse así! Pero esa cara tiene otra pareja. Sigue buscando.'
      : 'Esas no son pareja. Recuerda dónde estaban y sigue buscando.';
    RC.Audio.play('gentle');
    setTimeout(function () {
      open.forEach(function (x) { x.el.classList.remove('is-open'); x.el.setAttribute('aria-label', 'Carta tapada'); });
      open = []; lock = false;
      monster.setState('thinking', { duration: 900, then: 'idle' });
    }, 1300);
  }

  // ¿Estas dos cartas forman pareja?
  function fits(a, z) {
    if (a.kind === z.kind) return false;
    const face = a.kind === 'cara' ? a : z, other = a.kind === 'cara' ? z : a;
    if (other.kind === 'nombre') return other.emo === face.emo;
    if (other.q.accept[0] === face.emo) return true;
    if (other.q.accept.indexOf(face.emo) === -1) return false;
    // Otra emoción coherente: vale si el resto del tablero se puede terminar
    return solvable(face, other) ? true : 'also';
  }
  function solvable(face, scene) {
    const faces = cards.filter(function (c) { return c.kind === 'cara' && !c.done && c !== face; });
    const scenes = cards.filter(function (c) { return c.kind === 'escena' && !c.done && c !== scene; });
    function go(i, usedF) {
      if (i === scenes.length) return true;
      return faces.some(function (f, k) {
        return !usedF[k] && scenes[i].q.accept.indexOf(f.emo) !== -1 && go(i + 1, Object.assign({}, usedF, { [k]: true }));
      });
    }
    return go(0, {});
  }

  function finish() {
    if (RC.Garden) RC.Garden.give(1);
    setTimeout(function () {
      RC.Audio.play('celebrate');
      monster.setState('celebrate', { duration: 2400, then: 'happy' });
      coach.innerHTML = '';
      coach.appendChild(document.createTextNode('¡Encontraste todas las parejas! '));
      coach.appendChild(h('button', { class: 'btn btn--primary memo__again', type: 'button', onclick: function () { RC.Audio.play('confirm'); deal(); } }, 'Jugar otra vez'));
      UI.announce('¡Encontraste todas las parejas!');
    }, 700);
  }

  function enter() { deal(); }

  return { init: init, enter: enter };
})();
