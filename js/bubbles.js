/* =========================================================
   Sopla burbujas (Autorregulación)
   - Mantener presionado = tomar aire: la burbuja crece.
   - Soltar = soplar: la burbuja sube. Una inhalación larga hace
     una burbuja grande, y la burbuja sube más despacio (exhalación larga).
   - Las burbujas que suben se pueden reventar tocándolas.
   - No hay forma de «hacerlo mal»: cualquier burbuja vale.
   ========================================================= */
window.RC = window.RC || {};

RC.Bubbles = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const MAX_HOLD = 6000;

  let root, stage, sky, holdBtn, coach, monster, growing = null, made = 0, tickTimer = null;

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'bubbles__mascot' });
    sky = h('div', { class: 'bubbles__sky', 'aria-hidden': 'true' });
    stage = h('div', { class: 'bubbles__stage' }, sky, mascotHost);
    coach = h('p', { class: 'bubbles__coach', 'aria-live': 'polite' }, 'Mantén presionado el botón para tomar aire.');
    holdBtn = h('button', {
      class: 'btn btn--calm btn--xl bubbles__hold', type: 'button',
      'aria-label': 'Mantén presionado para tomar aire y suelta para soplar la burbuja'
    }, h('span', { class: 'bubbles__hold-ic', html: UI.kit('ic-wind') }), h('span', { class: 'bubbles__hold-t' }, 'Mantén para tomar aire'));

    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'bubbles-title' }, 'Sopla burbujas'),
      h('p', { class: 'lead' }, UI.t('Toma aire despacio mientras presionas. Suelta y sopla con {m}. Toca las burbujas para reventarlas.'))
    );
    const speak = UI.speakButton(function () { return UI.readable(head, coach); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner bubbles' }, head, stage,
      h('div', { class: 'bubbles__controls' }, holdBtn, coach)));

    monster = RC.Monster.create(mascotHost, { state: 'breathing', interactive: false });

    // Ratón, dedo y teclado
    holdBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); holdBtn.setPointerCapture && holdBtn.setPointerCapture(e.pointerId); start(); });
    holdBtn.addEventListener('pointerup', release);
    holdBtn.addEventListener('pointercancel', release);
    holdBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    holdBtn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    holdBtn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); } });
    sky.addEventListener('pointerdown', function (e) {
      const b = e.target.closest('.bubble-b');
      if (b && b.classList.contains('is-free')) popBubble(b);
    });
  }

  function start() {
    if (growing) return;
    const b = h('span', { class: 'bubble-b is-growing' });
    sky.appendChild(b);
    growing = { el: b, t0: performance.now() };
    holdBtn.classList.add('is-holding');
    holdBtn.querySelector('.bubbles__hold-t').textContent = 'Toma aire…';
    monster.setBreath('in', MAX_HOLD);
    RC.Audio.play('inhale', 4);
    let s = 0;
    coach.textContent = 'Toma aire despacio…';
    clearInterval(tickTimer);
    tickTimer = setInterval(function () {
      s++;
      coach.textContent = 'Toma aire despacio… ' + s;
      if (s * 1000 >= MAX_HOLD) release();
    }, 1000);
    grow();
  }

  function size(ms) { return Math.round(36 + Math.min(ms, MAX_HOLD) / MAX_HOLD * 230); }
  function grow() {
    if (!growing) return;
    const ms = performance.now() - growing.t0;
    growing.el.style.setProperty('--d', size(ms) + 'px');
    requestAnimationFrame(grow);
  }

  function release() {
    if (!growing) return;
    clearInterval(tickTimer);
    const ms = Math.min(performance.now() - growing.t0, MAX_HOLD);
    const b = growing.el;
    growing = null;
    holdBtn.classList.remove('is-holding');
    holdBtn.querySelector('.bubbles__hold-t').textContent = 'Mantén para tomar aire';

    const exhale = Math.max(2.5, ms / 1000 * 1.4);   // soplar más largo que inhalar
    b.style.setProperty('--d', size(ms) + 'px');
    b.style.setProperty('--fly', exhale.toFixed(1) + 's');
    b.style.setProperty('--sway', (Math.random() * 120 - 60).toFixed(0) + 'px');
    b.classList.remove('is-growing');
    b.classList.add('is-free');
    b.setAttribute('role', 'button');
    b.setAttribute('aria-label', 'Burbuja');
    monster.setBreath('out', exhale * 1000);
    RC.Audio.play('exhale', exhale);
    setTimeout(function () { monster.setBreath('rest', 1200); }, exhale * 1000);
    setTimeout(function () { if (b.isConnected) b.remove(); }, exhale * 1000 + 200);

    if (ms < 1200) coach.textContent = '¡Una burbujita! Si tomas aire más despacio, crece más.';
    else if (ms < 3500) coach.textContent = '¡Qué bonita burbuja! Sopla suavecito, como una vela.';
    else coach.textContent = '¡Una burbuja gigante! Respiraste muy despacio.';

    made++;
    if (made % 3 === 0 && RC.Garden) RC.Garden.give(1);
  }

  function popBubble(b) {
    const r = b.getBoundingClientRect(), s = sky.getBoundingClientRect();
    const burst = h('span', { class: 'bubble-pop', html: UI.kit('sparkles') });
    burst.style.left = (r.left - s.left + r.width / 2) + 'px';
    burst.style.top = (r.top - s.top + r.height / 2) + 'px';
    sky.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 600);
    b.remove();
    RC.Audio.play('poke');
  }

  function enter() {
    made = 0;
    sky.querySelectorAll('.bubble-b').forEach(function (b) { b.remove(); });
    coach.textContent = 'Mantén presionado el botón para tomar aire.';
    monster.setState('breathing');
    monster.setBreath('rest', 1000);
  }

  function leave() {
    if (growing) { growing.el.remove(); growing = null; }
    clearInterval(tickTimer);
    holdBtn.classList.remove('is-holding');
    RC.Audio.hush();
  }

  return { init: init, enter: enter, leave: leave };
})();
