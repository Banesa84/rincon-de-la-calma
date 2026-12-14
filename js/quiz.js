/* =========================================================
   Pantalla 3: Detective de emociones (Comprensión)
   - Tres pistas para tocar: lo que pasó, la cara y el cuerpo.
   - Al final, «¿Y tú qué harías?», sin respuesta correcta.
   - Sin penalización: una opción que no coincide solo invita a pensar.
   - Varias respuestas pueden ser válidas (cada quien siente distinto).
   - Las estrellas premian la participación, no los aciertos.
   ========================================================= */
window.RC = window.RC || {};

RC.Quiz = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  let root, body, progress, doBox, monster = null;
  let round = [], index = 0, tries = 0, solved = false, stars = 0;

  function init(el) {
    root = el;
    progress = h('ol', { class: 'progress', 'aria-label': 'Avance' });
    body = h('div', { class: 'quiz__body' });
    root.appendChild(h('div', { class: 'screen__inner quiz' },
      h('header', { class: 'quiz__head' },
        h('div', { class: 'screen__head' },
          h('h2', { id: 'quiz-title' }, 'Detective de emociones'),
          h('p', { class: 'lead' }, UI.t('Toca las pistas y descubre cómo se siente {m}.'))
        ),
        progress
      ),
      body
    ));
  }

  function start() {
    const n = Math.min(RC.CONFIG.quizLength || 6, RC.QUESTIONS.length);
    round = UI.shuffle(RC.QUESTIONS).slice(0, n);
    index = 0; stars = 0;
    progress.hidden = false;
    progress.innerHTML = '';
    round.forEach(function (q, i) { progress.appendChild(h('li', null, String(i + 1))); });
    show();
  }

  function setProgress() {
    Array.prototype.forEach.call(progress.children, function (li, i) {
      li.classList.toggle('is-current', i === index);
      if (i < index || (i === index && solved)) {
        li.classList.add('is-done');
        li.innerHTML = UI.kit('star-yellow-s');
        li.setAttribute('aria-label', 'Pregunta ' + (i + 1) + ': hecha');
      } else {
        li.setAttribute('aria-label', 'Pregunta ' + (i + 1) + (i === index ? ': ahora' : ''));
      }
    });
  }

  function destroyMonster() { if (monster) { monster.destroy(); monster = null; } }

  function show() {
    const q = round[index];
    tries = 0; solved = false;
    destroyMonster();
    setProgress();

    const situation = UI.t(q.text);
    const mascotHost = h('div', { class: 'quiz__mascot' });
    const feedback = h('div', { class: 'quiz__feedback', 'aria-live': 'polite' });
    const nextBtn = h('button', {
      class: 'btn btn--primary', type: 'button', hidden: true,
      html: '<span>' + (index === round.length - 1 ? 'Ver mis estrellas' : 'Siguiente') + '</span>' + UI.icon('next'),
      onclick: function () {
        RC.Audio.play('confirm');
        if (index < round.length - 1) { index++; show(); } else { end(); }
      }
    });
    const options = h('div', { class: 'quiz__options', role: 'group', 'aria-label': 'Opciones' });

    UI.shuffle(q.options).forEach(function (id) {
      const e = RC.emotionById(id);
      const btn = h('button', {
        class: 'opt', type: 'button', style: UI.emotionStyle(e), dataset: { id: id },
        onclick: function () { answer(q, id, btn, options, feedback, nextBtn); }
      },
        h('span', { class: 'opt__icon', html: UI.face(e.face) }),
        h('span', null, e.name)
      );
      options.appendChild(btn);
    });

    // Detective: tres pistas para tocar (lo que pasó, la cara y el cuerpo)
    const mainFace = RC.emotionById(q.accept[0]);
    const CLUES = [
      { id: 'pasó', label: 'Lo que pasó', kit: 'ic-help', text: situation },
      { id: 'cara', label: 'La cara', kit: 'star-face', text: UI.t('Mira la cara de {m}.') },
      { id: 'cuerpo', label: 'El cuerpo', kit: 'btn-heart', text: q.body ? UI.t(q.body) : UI.t('Mira cómo se mueve {m}.') }
    ];
    const seen = {};
    const clueCount = h('span', { class: 'clues__n' }, '0 de 3');
    const clues = h('div', { class: 'clues', role: 'group', 'aria-label': 'Pistas' });
    CLUES.forEach(function (c) {
      const card = h('button', { class: 'clue', type: 'button', 'aria-expanded': 'false' },
        h('span', { class: 'clue__top', html: UI.kit(c.kit, 'clue__ic') + '<span>' + c.label + '</span>' }),
        h('span', { class: 'clue__text' }, '🔍 Toca para ver la pista')
      );
      card.addEventListener('click', function () {
        if (seen[c.id]) { if (c.id === 'cara' && !solved) monster.setState(mainFace.state, { intensity: 2 }); return; }
        seen[c.id] = true;
        card.classList.add('is-open'); card.setAttribute('aria-expanded', 'true');
        card.querySelector('.clue__text').textContent = c.text;
        clueCount.textContent = Object.keys(seen).length + ' de 3';
        UI.pop(card);
        RC.Audio.play('select');
        if (c.id === 'cara' && !solved) monster.setState(mainFace.state, { intensity: 2 });
        UI.announce(c.label + ': ' + c.text);
      });
      clues.appendChild(card);
    });
    doBox = h('div', { class: 'quiz__do', hidden: true });

    body.innerHTML = '';
    body.appendChild(h('div', { class: 'quiz__play fade-in' },
      h('div', { class: 'card quiz__scene scene', html: RC.Scenes.render(q.scene, situation) }, mascotHost),
      h('div', { class: 'card' },
        h('div', { class: 'quiz__situation-row' },
          h('p', { class: 'quiz__situation' }, h('span', { html: UI.kit('ic-help', 'clues__lupa') }), ' Pistas encontradas: ', clueCount),
          UI.speakButton(function () {
            const said = CLUES.filter(function (c) { return seen[c.id]; }).map(function (c) { return c.text; }).join(' ');
            return (said || situation) + ' ¿Qué siente ' + RC.CONFIG.mascotName + '? Las opciones son: ' +
              Array.prototype.map.call(options.children, function (b) { return b.textContent; }).join(', ') + '.';
          })
        ),
        clues,
        h('p', { class: 'quiz__ask' }, UI.t('¿Cómo crees que se siente {m}?')),
        options,
        feedback,
        doBox,
        h('div', { class: 'quiz__actions' }, nextBtn)
      )
    ));
    // la ilustración quedó antes que el anfitrión de la mascota
    monster = RC.Monster.create(mascotHost, { state: 'thinking' });
  }

  /* «¿Y tú qué harías?»: no tiene respuesta correcta, toda idea vale */
  const IDEAS = {
    alegria: ['Contarle a alguien', 'Dar un abrazo', 'Celebrar bailando'],
    tristeza: ['Pedir un abrazo', 'Contarle a un adulto', 'Hacer un dibujo'],
    enojo: ['Respirar despacio', 'Decir «me enoja que…»', 'Alejarme un ratito'],
    miedo: ['Buscar a un adulto', 'Respirar despacio', 'Abrazar algo suave'],
    sorpresa: ['Mirar con calma qué pasó', 'Preguntar', 'Contarle a alguien'],
    asco: ['Alejarme con calma', 'Decir «eso no me gusta»', 'Lavarme las manos']
  };
  function showIdeas(id) {
    const list = IDEAS[id] || [];
    const said = h('p', { class: 'quiz__do-msg', 'aria-live': 'polite' });
    const row = h('div', { class: 'quiz__do-row' });
    list.forEach(function (txt) {
      row.appendChild(h('button', { class: 'chip-btn', type: 'button', onclick: function (ev) {
        Array.prototype.forEach.call(row.children, function (b) { b.classList.remove('is-on'); });
        ev.currentTarget.classList.add('is-on');
        UI.pop(ev.currentTarget);
        RC.Audio.play('confirm');
        said.textContent = '¡Es una idea! Cada quien encuentra su manera de cuidarse.';
        if (monster) monster.setState('happy', { duration: 1400, then: 'idle' });
      } }, txt));
    });
    doBox.innerHTML = '';
    doBox.appendChild(h('p', { class: 'quiz__do-ask' }, '¿Y tú qué harías? (no hay respuesta correcta)'));
    doBox.appendChild(row);
    doBox.appendChild(said);
    doBox.hidden = false;
  }

  function setFeedback(el, kind, iconName, html) {
    el.className = 'quiz__feedback fade-in is-' + kind;
    el.innerHTML = UI.kit(iconName, 'quiz__fb-ic') + '<span>' + html + '</span>';
  }

  function answer(q, id, btn, options, feedback, nextBtn) {
    if (solved || btn.classList.contains('is-tried')) return;
    const e = RC.emotionById(id);
    UI.pop(btn);

    if (q.accept.indexOf(id) !== -1) {
      solved = true; stars++;
      if (RC.Garden) RC.Garden.give(1);
      btn.classList.add('is-right');
      Array.prototype.forEach.call(options.children, function (b) { b.classList.add('is-locked'); b.classList.remove('is-hint'); });
      const others = q.accept.filter(function (a) { return a !== id; }).map(function (a) { return RC.emotionById(a).name.toLowerCase(); });
      let msg = UI.t('¡Muy bien pensado! Es posible que {m} sienta <b>' + e.name.toLowerCase() + '</b>.');
      if (others.length) msg += ' También podría sentir ' + others.join(' o ') + ': cada quien siente a su manera.';
      setFeedback(feedback, 'good', 'star-face', msg);
      showIdeas(id);
      RC.Audio.play('correct');
      monster.setState(e.state, { intensity: 2 });
      setProgress();
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
      UI.announce(feedback.textContent);
    } else {
      tries++;
      btn.classList.add('is-tried');
      btn.setAttribute('aria-disabled', 'true');
      setFeedback(feedback, 'think', 'ic-help', 'Pensemos juntos otra vez. ' + q.hint);
      RC.Audio.play('gentle');
      monster.setState('thinking');
      if (tries >= 2) {
        Array.prototype.forEach.call(options.children, function (b) {
          if (q.accept.indexOf(b.dataset.id) !== -1) b.classList.add('is-hint');
        });
      }
      UI.announce(feedback.textContent);
    }
  }

  function end() {
    destroyMonster();
    progress.hidden = true;
    const host = h('div', { class: 'end__mascot' });
    const row = h('div', { class: 'stars-row', role: 'img', 'aria-label': stars + ' estrellas' });
    for (let i = 0; i < stars; i++) {
      const s = UI.fromHTML(UI.kit(i % 3 === 2 ? 'star-orange-m' : 'star-yellow-m'));
      s.style.animationDelay = (i * 0.12) + 's';
      row.appendChild(s);
    }
    body.innerHTML = '';
    body.appendChild(h('div', { class: 'card end fade-in' },
      host,
      h('div', { class: 'end__title', html: UI.kit('fx-confetti', 'end__fx') + '<h3>¡Terminaste!</h3>' + UI.kit('fx-confetti', 'end__fx end__fx--r') }),
      row,
      h('p', { class: 'lead' }, UI.t('Ganaste una estrella por cada situación en la que pensaste cómo se siente {m}. Recuerda: no hay emociones buenas ni malas.')),
      h('div', { class: 'end__actions' },
        h('button', { class: 'btn btn--primary', type: 'button', html: UI.icon('restart') + '<span>Jugar otra vez</span>', onclick: function () { RC.Audio.play('confirm'); start(); } }),
        h('button', { class: 'btn btn--ghost', type: 'button', 'data-go': 'menu', html: UI.icon('home') + '<span>Volver al menú</span>' })
      )
    ));
    monster = RC.Monster.create(host, { state: 'celebrate' });
    RC.Audio.play('celebrate');
    UI.announce('¡Terminaste! Ganaste ' + stars + ' estrellas.');
  }

  function enter() { start(); }
  function leave() { destroyMonster(); }

  return { init: init, enter: enter, leave: leave };
})();
