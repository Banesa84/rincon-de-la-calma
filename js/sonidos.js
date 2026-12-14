/* =========================================================
   Sonidos de la vereda (Atención plena)
   - Suena un sonido del paisaje y el niño busca en el mapa de dónde viene.
   - Si toca otro lugar, se le invita a escuchar otra vez (sin castigo).
   - Al final, un minuto de escucha tranquila.
   - Los sonidos se crean en el momento (js/audio.js); no se graba nada.
   ========================================================= */
window.RC = window.RC || {};

RC.Sonidos = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  // x, y = posición en % sobre assets/fase1/mapa-vereda.jpg
  const SPOTS = [
    { id: 'pajaros', place: 'El árbol', what: 'pájaros cantando', emoji: '🐦', hint: '¿Escuchas píos y silbidos?', x: 27, y: 20 },
    { id: 'rio', place: 'El río', what: 'el agua del río', emoji: '🌊', hint: '¿Suena a agua que corre?', x: 78, y: 63 },
    { id: 'lluvia', place: 'Las nubes', what: 'la lluvia', emoji: '🌧️', hint: '¿Escuchas muchas gotitas que caen?', x: 44, y: 14 },
    { id: 'viento', place: 'Los cultivos', what: 'el viento entre las matas', emoji: '🍃', hint: '¿Suena como aire que sopla?', x: 88, y: 33 },
    { id: 'campana', place: 'La escuela', what: 'la campana de la escuela', emoji: '🔔', hint: '¿Escuchas «tilín, tilín»?', x: 62, y: 24 }
  ];
  const SECS = 4.5;

  let root, map, panel, monster, order = [], idx = 0, found = {}, busy = false;

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'sonidos__mascot' });
    map = h('div', { class: 'sonidos__map', role: 'group', 'aria-label': 'Mapa de la vereda' });
    SPOTS.forEach(function (s) {
      map.appendChild(h('button', {
        class: 'sonidos__spot', type: 'button', style: { left: s.x + '%', top: s.y + '%' }, dataset: { id: s.id },
        'aria-label': s.place, onclick: function () { guess(s); }
      }, h('span', { class: 'sonidos__icon', 'aria-hidden': 'true' }, '?'), h('span', { class: 'sonidos__name' }, s.place)));
    });
    panel = h('div', { class: 'card sonidos__panel', 'aria-live': 'polite' });
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'sonidos-title' }, 'Sonidos de la vereda'),
      h('p', { class: 'lead' }, 'Cierra los ojos, escucha con atención y busca en el mapa de dónde viene cada sonido.')
    );
    const speak = UI.speakButton(function () { return UI.readable(head, panel); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner sonidos' }, head,
      h('div', { class: 'sonidos__layout' }, h('div', { class: 'card sonidos__stage' }, map), h('div', { class: 'sonidos__side' }, h('div', { class: 'card sonidos__nubi' }, mascotHost), panel))
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  function start() {
    order = UI.shuffle(SPOTS); idx = 0; found = {}; busy = false;
    map.querySelectorAll('.sonidos__spot').forEach(function (b) {
      b.classList.remove('is-found', 'is-tried');
      b.querySelector('.sonidos__icon').textContent = '?';
    });
    panel.innerHTML = '';
    if (!RC.Audio.isEnabled()) {
      panel.appendChild(h('p', { class: 'sonidos__warn' }, '🔈 Este juego necesita sonido. Activa el botón del parlante arriba a la derecha.'));
    }
    panel.appendChild(h('h3', null, '¿Listos para escuchar?'));
    panel.appendChild(h('p', null, 'Van a sonar 5 sonidos. Cuando suene uno, toca en el mapa el lugar de donde crees que viene.'));
    panel.appendChild(h('button', { class: 'btn btn--primary btn--xl', type: 'button', onclick: function () { RC.Audio.play('confirm'); listen(); } }, '👂 Empezar a escuchar'));
    monster.setState('hello', { duration: 1200, then: 'idle' });
  }

  function listen() {
    const s = order[idx];
    busy = true;
    map.querySelectorAll('.sonidos__spot').forEach(function (b) { b.classList.remove('is-tried'); });
    panel.innerHTML = '';
    panel.appendChild(h('p', { class: 'sonidos__step no-read' }, 'Sonido ' + (idx + 1) + ' de ' + order.length));
    const status = h('h3', null, '🎧 Escucha…');
    panel.appendChild(status);
    panel._status = status;
    const fb = h('p', { class: 'sonidos__fb' });
    panel.appendChild(fb);
    panel.appendChild(h('button', { class: 'chip-btn', type: 'button', onclick: function () { replay(status); } }, '🔊 Escuchar otra vez'));
    panel._fb = fb;
    monster.setState('thinking');
    replay(status);
  }

  function replay(status) {
    const s = order[idx];
    status.textContent = '🎧 Escucha…';
    RC.Audio.spot(s.id, SECS, function () { if (order[idx] === s && !found[s.id]) status.textContent = '¿De dónde viene ese sonido?'; });
  }

  function guess(s) {
    if (!busy || found[s.id] && s !== order[idx]) { if (found[s.id]) RC.Audio.play('poke'); return; }
    const want = order[idx];
    const b = map.querySelector('[data-id="' + s.id + '"]');
    UI.pop(b);
    if (s.id === want.id) {
      busy = false; found[s.id] = true;
      RC.Audio.stopSpot();
      b.classList.add('is-found');
      if (panel._status) panel._status.textContent = '¡Lo encontraste!';
      b.querySelector('.sonidos__icon').textContent = s.emoji;
      RC.Audio.play('correct');
      monster.setState('happy', { duration: 1400, then: 'idle' });
      panel._fb.className = 'sonidos__fb is-good';
      panel._fb.textContent = '¡Sí! Era ' + s.what + '. Viene ' + de(s.place).toLowerCase() + '.';
      UI.announce(panel._fb.textContent);
      const last = idx === order.length - 1;
      panel.appendChild(h('button', { class: 'btn btn--primary', type: 'button', onclick: function () {
        RC.Audio.play('confirm');
        if (last) quiet(); else { idx++; listen(); }
      } }, last ? 'Escucha final' : 'Siguiente sonido'));
    } else {
      b.classList.add('is-tried');
      RC.Audio.play('gentle');
      panel._fb.className = 'sonidos__fb is-think';
      panel._fb.textContent = de(s.place) + ' sale otro sonido. ' + want.hint + ' Escucha otra vez.';
      UI.announce(panel._fb.textContent);
    }
  }

  // Cierre: escuchar en silencio con los ojos cerrados
  function quiet() {
    panel.innerHTML = '';
    panel.appendChild(h('h3', null, 'Escucha final'));
    const p = h('p', null, 'Cierra los ojos. Respira despacio y escucha los pájaros hasta que se apaguen. ¿Cuántos cantos escuchas?');
    panel.appendChild(p);
    monster.setState('breathing');
    RC.Audio.spot('pajaros', 12, function () {
      if (RC.Nav.current() !== 'sonidos') return;
      panel.innerHTML = '';
      panel.appendChild(h('h3', null, '¡Encontraste todos los sonidos!'));
      panel.appendChild(h('p', null, UI.t('Cuando escuchamos con calma, el cuerpo también se tranquiliza. Puedes hacerlo en cualquier lugar: en la casa, en la escuela o en la vereda.')));
      panel.appendChild(h('button', { class: 'btn btn--primary', type: 'button', onclick: function () { RC.Audio.play('confirm'); start(); } }, 'Jugar otra vez'));
      monster.setState('celebrate', { duration: 2000, then: 'happy' });
      RC.Audio.play('celebrate');
      if (RC.Garden) RC.Garden.give(1);
    });
  }

  // «Del árbol», «De la escuela», «De los cultivos»
  function de(place) { const p = place.toLowerCase(); return p.indexOf('el ') === 0 ? 'Del ' + p.slice(3) : 'De ' + p; }

  function enter() { start(); }
  function leave() { RC.Audio.stopSpot(); }

  return { init: init, enter: enter, leave: leave };
})();
