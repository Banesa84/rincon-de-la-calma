/* =========================================================
   El cuerpo habla (Reconocimiento)
   1. Elegir una emoción.
   2. Arrastrar su color (o tocar) a una parte del cuerpo de {m}.
      Cada parte cuenta qué se puede sentir ahí.
   - No hay lugares equivocados: cada cuerpo siente distinto.
   - No se guarda nada; siempre se puede salir con la casita.
   ========================================================= */
window.RC = window.RC || {};

RC.Cuerpo = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;

  // Partes del cuerpo: posición en % sobre la imagen de {m}
  const ZONES = [
    { id: 'cara', label: 'La cara', x: 50, y: 40 },
    { id: 'pecho', label: 'El corazón', x: 50, y: 62 },
    { id: 'panza', label: 'La barriga', x: 50, y: 77 },
    { id: 'manos', label: 'Las manos', x: 22, y: 72 },
    { id: 'manos', label: 'Las manos', x: 78, y: 72, twin: true },
    { id: 'piernas', label: 'Las piernas', x: 50, y: 93 }
  ];

  // Qué se puede sentir en cada parte (descripciones, nunca juicios)
  const FEEL = {
    alegria: {
      cara: 'Sale una sonrisa grande y los ojos brillan.',
      pecho: 'El corazón se siente calientito y ligero.',
      panza: 'Hay cosquillas en la barriga.',
      manos: 'Dan ganas de aplaudir o de abrazar.',
      piernas: 'Dan ganas de saltar y bailar.'
    },
    tristeza: {
      cara: 'Los ojos se llenan de lágrimas y la boca baja.',
      pecho: 'El pecho se siente apretado y pesado.',
      panza: 'La barriga se siente vacía, sin ganas de comer.',
      manos: 'Las manos se quedan quietas, sin fuerza.',
      piernas: 'Las piernas se sienten cansadas y lentas.'
    },
    enojo: {
      cara: 'La cara se pone caliente y roja.',
      pecho: 'El corazón late muy rápido.',
      panza: 'Un calor sube desde la barriga.',
      manos: 'Las manos se aprietan como puños.',
      piernas: 'Dan ganas de patear el suelo.'
    },
    miedo: {
      cara: 'Los ojos se abren mucho y la cara se pone pálida.',
      pecho: 'El corazón late rapidísimo: pum, pum, pum.',
      panza: 'Se siente un nudo en la barriga.',
      manos: 'Las manos sudan o tiemblan.',
      piernas: 'Las piernas tiemblan o quieren correr.'
    },
    sorpresa: {
      cara: 'Las cejas suben y la boca hace «¡oh!».',
      pecho: 'Se toma aire de golpe.',
      panza: 'La barriga da un saltito.',
      manos: 'Las manos se abren o tapan la boca.',
      piernas: 'El cuerpo da un brinquito.'
    },
    asco: {
      cara: 'La nariz se arruga y la lengua sale.',
      pecho: 'Dan ganas de alejarse.',
      panza: 'La barriga se revuelve.',
      manos: 'Las manos empujan lejos lo que no gusta.',
      piernas: 'Las piernas dan un paso hacia atrás.'
    }
  };

  // el enojo, la alegría...
  const ARTS = { enojo: 'el', miedo: 'el', asco: 'el' };
  function art(e) { return (ARTS[e.id] || 'la') + ' ' + e.name.toLowerCase(); }

  let root, panel, stage, zoneEls = [], monster, emotion = null, placed = {}, rewarded = {};

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'cuerpo__mascot' });
    stage = h('div', { class: 'cuerpo__stage' }, mascotHost);
    ZONES.forEach(function (z) {
      const b = h('button', {
        class: 'cuerpo__zone', type: 'button', style: { left: z.x + '%', top: z.y + '%' },
        'aria-label': z.label, dataset: { zone: z.id }, hidden: true,
        onclick: function () { place(z.id); }
      }, h('span', { class: 'cuerpo__dot' }), z.twin ? null : h('span', { class: 'cuerpo__label' }, z.label));
      zoneEls.push(b);
      stage.appendChild(b);
    });
    panel = h('div', { class: 'card cuerpo__panel', 'aria-live': 'polite' });
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'cuerpo-title' }, 'El cuerpo habla'),
      h('p', { class: 'lead' }, UI.t('Las emociones también se sienten en el cuerpo. ¿Dónde las siente {m}?'))
    );
    const speak = UI.speakButton(function () { return UI.readable(head, panel); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner cuerpo' }, head, h('div', { class: 'cuerpo__layout' }, stage, panel)));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  /* ---------- Paso 1: elegir emoción ---------- */
  function showPick() {
    emotion = null; placed = {};
    stage.style.removeProperty('--c'); stage.style.removeProperty('--c-d');
    zoneEls.forEach(function (z) { z.hidden = true; z.classList.remove('is-on', 'is-over'); });
    monster.setState('hello', { duration: 1200, then: 'idle' });
    const grid = h('div', { class: 'cuerpo__emos', role: 'group', 'aria-label': 'Emociones' });
    RC.EMOTIONS.forEach(function (e) {
      grid.appendChild(h('button', {
        class: 'opt cuerpo__emo', type: 'button', style: UI.emotionStyle(e),
        onclick: function () { RC.Audio.play('select'); showPlace(e); }
      }, h('span', { class: 'opt__icon', html: UI.face(e.face) }), h('span', null, e.name)));
    });
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, '¿Qué emoción quieres buscar?'));
    panel.appendChild(grid);
  }

  /* ---------- Paso 2: llevar el color al cuerpo ---------- */
  function showPlace(e) {
    emotion = e; placed = {};
    stage.style.setProperty('--c', e.c); stage.style.setProperty('--c-d', e.d);
    zoneEls.forEach(function (z) { z.hidden = false; z.classList.remove('is-on'); });
    monster.setState(e.state, { intensity: 1 });

    const chip = h('div', {
      class: 'cuerpo__chip', style: UI.emotionStyle(e), role: 'img', 'aria-label': 'Color de ' + e.name,
      html: '<span class="cuerpo__chip-face">' + UI.face(e.face) + '</span><span>' + e.name + '</span>'
    });
    makeDraggable(chip, e);
    const list = h('ul', { class: 'cuerpo__list' });
    const ask = h('p', { class: 'cuerpo__you', hidden: true }, '¿Y tú? ¿En qué parte de tu cuerpo la sientes? Puedes tocar esa parte con tu mano.');
    const actions = h('div', { class: 'cuerpo__actions' },
      h('button', { class: 'btn btn--primary', type: 'button', onclick: function () { RC.Audio.play('confirm'); showPick(); } }, 'Elegir otra emoción')
    );
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, UI.t('¿Dónde siente {m} ' + art(e) + '?')));
    panel.appendChild(h('p', { class: 'cuerpo__hint' }, 'Arrastra el color hasta el cuerpo, o toca una parte. Todas las partes valen.'));
    panel.appendChild(chip);
    panel.appendChild(list);
    panel.appendChild(ask);
    panel.appendChild(actions);
    panel._list = list; panel._ask = ask;
  }

  function place(zoneId) {
    if (!emotion) return;
    const text = FEEL[emotion.id][zoneId];
    zoneEls.forEach(function (z) { if (z.dataset.zone === zoneId) { z.classList.add('is-on'); UI.pop(z); } });
    monster.setState(emotion.state, { intensity: 2 });
    monster.el.classList.add('is-poke'); setTimeout(function () { monster.el.classList.remove('is-poke'); }, 500);
    if (placed[zoneId]) { RC.Audio.play('poke'); return; }
    placed[zoneId] = true;
    const n = Object.keys(placed).length;
    RC.Audio.play('key', n + 1);
    const zone = ZONES.filter(function (z) { return z.id === zoneId; })[0];
    panel._list.appendChild(h('li', { class: 'fade-in' }, h('b', null, zone.label + ': '), text));
    panel._ask.hidden = false;
    UI.announce(zone.label + ': ' + text);
    if (!rewarded[emotion.id] && RC.Garden) { rewarded[emotion.id] = true; RC.Garden.give(1); }
    if (n === 5) { RC.Audio.play('correct'); monster.setState('celebrate', { duration: 1600, then: emotion.state }); }
  }

  /* Arrastrar el color con el dedo o el ratón */
  function makeDraggable(chip, e) {
    let ghost = null, over = null;
    function zoneAt(x, y) {
      const el = document.elementFromPoint(x, y);
      return el && el.closest ? el.closest('.cuerpo__zone') : null;
    }
    chip.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ghost = chip.cloneNode(true);
      ghost.classList.add('cuerpo__ghost');
      document.body.appendChild(ghost);
      move(ev);
      try { chip.setPointerCapture(ev.pointerId); } catch (err) { /* sin captura también funciona */ }
      RC.Audio.play('select');
    });
    function move(ev) {
      if (!ghost) return;
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      ghost.style.visibility = 'hidden';
      const z = zoneAt(ev.clientX, ev.clientY);
      ghost.style.visibility = '';
      if (z !== over) { if (over) over.classList.remove('is-over'); over = z; if (over) over.classList.add('is-over'); }
    }
    chip.addEventListener('pointermove', move);
    function end() {
      if (!ghost) return;
      ghost.remove(); ghost = null;
      if (over) { over.classList.remove('is-over'); place(over.dataset.zone); over = null; }
    }
    chip.addEventListener('pointerup', end);
    chip.addEventListener('pointercancel', end);
  }

  function enter() { showPick(); }
  function leave() { document.querySelectorAll('.cuerpo__ghost').forEach(function (g) { g.remove(); }); }

  return { init: init, enter: enter, leave: leave };
})();
