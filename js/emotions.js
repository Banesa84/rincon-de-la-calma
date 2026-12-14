/* =========================================================
   Pantalla 2: Explorador de emociones (Reconocimiento)
   Lo «visto» vive solo en memoria mientras la página está abierta.
   ========================================================= */
window.RC = window.RC || {};

RC.Explorer = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  let root, monster, info, cards = {}, seen = {}, selected = null, doneShown = false;

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'explorer__mascot' });
    const grid = h('div', { class: 'explorer__grid', role: 'group', 'aria-label': 'Emociones' });

    RC.EMOTIONS.forEach(function (e) {
      const btn = h('button', {
        class: 'emo-card', type: 'button', 'aria-pressed': 'false', style: UI.emotionStyle(e),
        onclick: function () { select(e.id); }
      },
        h('span', { class: 'emo-card__seen', 'aria-hidden': 'true', html: UI.kit('star-yellow-s') }),
        h('span', { class: 'emo-card__icon', html: UI.face(e.face) }),
        h('span', { class: 'emo-card__name' }, e.name)
      );
      cards[e.id] = btn;
      grid.appendChild(btn);
    });

    info = h('div', { class: 'card info', 'aria-live': 'polite' });

    root.appendChild(h('div', { class: 'screen__inner explorer' },
      h('header', { class: 'screen__head' },
        h('h2', { id: 'explorer-title' }, 'Conoce las emociones'),
        h('p', { class: 'lead' }, UI.t('Toca una emoción para ver cómo se siente {m}.'))
      ),
      h('div', { class: 'explorer__layout' },
        h('div', { class: 'explorer__stage' }, mascotHost, grid),
        info
      )
    ));

    monster = RC.Monster.create(mascotHost, { state: 'idle' });
  }

  function emptyInfo() {
    info.removeAttribute('style');
    info.innerHTML = '';
    info.appendChild(h('p', { class: 'info__empty' }, 'Elige una de las seis emociones. Aquí aparecerá lo que se siente en el cuerpo y una idea para acompañarla.'));
    info.appendChild(noteLine());
  }

  function noteLine() {
    return h('p', { class: 'info__note', html: UI.icon('heart') + '<span>Todas las emociones son importantes. Ninguna es buena ni mala.</span>' });
  }

  function select(id) {
    const e = RC.emotionById(id);
    if (!e) return;
    selected = id;
    Object.keys(cards).forEach(function (k) { cards[k].setAttribute('aria-pressed', String(k === id)); });
    UI.pop(cards[id]);
    if (!seen[id] && RC.Garden) RC.Garden.give(1);   // una semilla por cada emoción nueva
    seen[id] = true;
    cards[id].classList.add('is-seen');

    RC.Audio.play('select');
    monster.setState(e.state, { intensity: 2 });

    const text = e.name + '. ' + e.short + ' En el cuerpo: ' + e.body + ' Puede aparecer cuando ' + e.when + ' Una idea: ' + e.idea;

    info.innerHTML = '';
    Object.entries(UI.emotionStyle(e)).forEach(function (kv) { info.style.setProperty(kv[0], kv[1]); });
    info.classList.remove('fade-in'); void info.offsetWidth; info.classList.add('fade-in');
    info.appendChild(h('div', { class: 'info__head' },
      h('span', { class: 'info__chip', html: UI.face(e.face) }),
      h('h3', null, e.name),
      UI.speakButton(text)
    ));
    info.appendChild(h('p', { class: 'info__short' }, e.short));
    info.appendChild(h('dl', { class: 'info__list' },
      h('div', null, h('dt', null, 'En el cuerpo'), h('dd', null, e.body)),
      h('div', null, h('dt', null, 'Puede aparecer cuando…'), h('dd', null, e.when)),
      h('div', null, h('dt', null, 'Una idea'), h('dd', null, e.idea))
    ));
    info.appendChild(noteLine());

    if (!doneShown && Object.keys(seen).length === RC.EMOTIONS.length) {
      doneShown = true;
      info.appendChild(h('p', { class: 'explorer__done fade-in', html: UI.kit('badge-ribbon-gold', 'explorer__medal') + '<span>' + UI.t('¡Conociste las seis emociones con {m}!') + '</span>' }));
      setTimeout(function () {
        RC.Audio.play('celebrate');
        monster.setState('celebrate', { duration: 2200, then: e.state });
      }, 450);
    }
  }

  function enter() {
    selected = null;
    Object.keys(cards).forEach(function (k) { cards[k].setAttribute('aria-pressed', 'false'); });
    emptyInfo();
    monster.setState('hello', { duration: 1600, then: 'idle' });
  }

  function leave() { monster.setState('idle'); }

  return { init: init, enter: enter, leave: leave };
})();
