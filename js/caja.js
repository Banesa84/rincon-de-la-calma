/* =========================================================
   Mi caja de calma (cierre · plan personal)
   - Elegir 3 cosas que me ayudan a calmarme y guardarlas en la caja de {m}.
   - Se puede imprimir para llevarla al rincón del aula o a casa.
   - No se guarda nada en el equipo; el nombre se escribe a mano en la hoja.
   ========================================================= */
window.RC = window.RC || {};

RC.Caja = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const MAX = 3;
  const IDEAS = [
    { id: 'respirar', label: 'Respirar despacio', emoji: '🌬️', tip: 'Tomo aire por la nariz y lo suelto despacito.' },
    { id: 'abrazo', label: 'Un abrazo', emoji: '🤗', tip: 'Pido un abrazo a alguien que quiero.' },
    { id: 'agua', label: 'Tomar agua', emoji: '💧', tip: 'Tomo un vaso de agua sin afán.' },
    { id: 'dibujar', label: 'Dibujar', emoji: '🖍️', tip: 'Dibujo lo que siento.' },
    { id: 'musica', label: 'Escuchar música', emoji: '🎵', tip: 'Escucho o canto una canción tranquila.' },
    { id: 'contar', label: 'Contar hasta 10', emoji: '🔢', tip: 'Cuento despacio del 1 al 10.' },
    { id: 'peluche', label: 'Abrazar un peluche', emoji: '🧸', tip: 'Abrazo algo suave.' },
    { id: 'hablar', label: 'Hablar con un adulto', emoji: '🗣️', tip: 'Le cuento a un adulto de confianza cómo me siento.' },
    { id: 'caminar', label: 'Caminar un ratito', emoji: '🚶', tip: 'Camino despacio y miro alrededor.' },
    { id: 'naturaleza', label: 'Mirar las plantas', emoji: '🌱', tip: 'Miro las plantas, el cielo o las nubes.' }
  ];

  let root, grid, box, slots, msg, printBtn, monster, chosen = [];

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'caja__mascot' });
    grid = h('div', { class: 'caja__ideas', role: 'group', 'aria-label': 'Cosas que me calman' });
    slots = h('div', { class: 'caja__slots' });
    box = h('div', { class: 'caja__box' }, h('div', { class: 'caja__lid', 'aria-hidden': 'true' }), slots);
    msg = h('p', { class: 'caja__msg', 'aria-live': 'polite' });
    printBtn = h('button', { class: 'btn btn--primary', type: 'button', disabled: true, onclick: printBox }, '🖨️ Imprimir mi caja');
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'caja-title' }, 'Mi caja de calma'),
      h('p', { class: 'lead' }, UI.t('Elige 3 cosas que te ayudan a sentirte tranquilo o tranquila. {m} las guarda en tu caja.'))
    );
    const speak = UI.speakButton(function () { return UI.readable(head, msg); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner caja' }, head,
      h('div', { class: 'caja__layout' },
        h('div', { class: 'card caja__pick' }, grid),
        h('div', { class: 'card caja__side' }, mascotHost, box, msg,
          h('div', { class: 'caja__actions' },
            printBtn,
            h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { RC.Audio.play('select'); reset(); } }, 'Vaciar la caja')
          ))
      ),
      sheet()
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
    IDEAS.forEach(function (it) {
      grid.appendChild(h('button', {
        class: 'caja__idea', type: 'button', 'aria-pressed': 'false', dataset: { id: it.id },
        onclick: function () { toggle(it); }
      }, h('span', { class: 'caja__emoji', 'aria-hidden': 'true' }, it.emoji), h('span', null, it.label)));
    });
  }

  // Hoja que solo aparece al imprimir
  function sheet() {
    return h('div', { class: 'caja-print', 'aria-hidden': 'true' });
  }

  function toggle(it) {
    const i = chosen.indexOf(it);
    if (i !== -1) { chosen.splice(i, 1); RC.Audio.play('select'); }
    else if (chosen.length < MAX) {
      chosen.push(it); RC.Audio.play('key', chosen.length + 1);
      monster.setState('happy', { duration: 900, then: 'idle' });
    } else {
      msg.textContent = 'Tu caja ya tiene 3 cosas. Toca una para sacarla y cambiarla.';
      RC.Audio.play('gentle');
      return;
    }
    paint();
  }

  function paint() {
    grid.querySelectorAll('.caja__idea').forEach(function (b) {
      const on = chosen.some(function (c) { return c.id === b.dataset.id; });
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-off', !on && chosen.length >= MAX);
    });
    slots.innerHTML = '';
    for (let i = 0; i < MAX; i++) {
      const it = chosen[i];
      slots.appendChild(h('div', { class: 'caja__slot' + (it ? ' is-full fade-in' : '') },
        it ? h('span', { class: 'caja__emoji' }, it.emoji) : h('span', { class: 'caja__q' }, String(i + 1)),
        it ? h('span', null, it.label) : null));
    }
    box.classList.toggle('is-full', chosen.length === MAX);
    printBtn.disabled = chosen.length === 0;
    if (chosen.length === MAX) {
      msg.textContent = UI.t('¡Tu caja de calma está lista! Cuando sientas una emoción muy grande, puedes abrirla y usar una de estas ideas.');
      monster.setState('celebrate', { duration: 1800, then: 'happy' });
      RC.Audio.play('correct');
      if (!paint.rewarded && RC.Garden) { paint.rewarded = true; RC.Garden.give(1); }
    } else if (!chosen.length) {
      msg.textContent = 'Toca las ideas que te sirven. No hay respuestas correctas: cada quien se calma a su manera.';
    } else {
      msg.textContent = 'Llevas ' + chosen.length + ' de 3.';
    }
  }

  function printBox() {
    const p = root.querySelector('.caja-print');
    p.innerHTML = '';
    p.appendChild(h('h1', null, 'Mi caja de calma'));
    p.appendChild(h('p', { class: 'caja-print__name' }, 'Mi nombre: ______________________________'));
    p.appendChild(h('p', null, 'Cuando siento una emoción muy grande, puedo:'));
    const ol = h('ol', null);
    chosen.forEach(function (it) { ol.appendChild(h('li', null, h('span', { class: 'caja__emoji' }, it.emoji), h('b', null, it.label + '. '), it.tip)); });
    p.appendChild(ol);
    p.appendChild(h('div', { class: 'caja-print__draw' }, 'Dibuja aquí tu caja de calma'));
    p.appendChild(h('p', { class: 'caja-print__foot' }, 'El Rincón de la Calma · ' + RC.CONFIG.mascotName + ' te acompaña'));
    RC.Audio.play('confirm');
    document.body.classList.add('is-printing-caja');
    window.addEventListener("afterprint", function off() { document.body.classList.remove("is-printing-caja"); window.removeEventListener("afterprint", off); });
    window.print();
  }

  function reset() { chosen = []; paint(); }

  function enter() { paint(); monster.setState('hello', { duration: 1200, then: 'idle' }); }

  return { init: init, enter: enter };
})();
