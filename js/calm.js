/* =========================================================
   Pantalla 5: Rincón de la calma (Autorregulación)
   Respiración guiada: inhalar → sostener → exhalar → descansar.
   Tiempos configurables en RC.CONFIG.breathing.
   ========================================================= */
window.RC = window.RC || {};

RC.Calm = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;

  // Formas de respirar y mensajes: js/config/emociones.js (también los usa el guion de voz)
  const MODES = RC.BREATH_MODES;
  const TXT = RC.CALM_TEXTS;
  const ORDER = ['in', 'hold', 'out', 'rest'];

  let root, wrap, monster, breath, instruction, count, cycles, cyclesText, playBtn, stopBtn, modeBtns = {};
  let mode = 'flor', running = false, phaseIdx = 0, cycle = 0, phaseTimer = null, tick = null;

  function cfg() { return RC.CONFIG.breathing; }
  function durationOf(phase) {
    const c = cfg();
    return { in: c.inhale, hold: c.hold, out: c.exhale, rest: c.rest }[phase];
  }

  function init(el) {
    root = el;
    wrap = h('div', { class: 'screen__inner calm' });
    root.appendChild(wrap);
  }

  function build() {
    wrap.innerHTML = '';
    // Elegir cómo respirar: dos opciones grandes con dibujo y nombre
    const modes = h('div', { class: 'calm__modes', role: 'group', 'aria-labelledby': 'calm-modes-label' });
    Object.keys(MODES).forEach(function (k) {
      const b = h('button', {
        class: 'calm__mode', type: 'button', 'aria-pressed': String(k === mode),
        html: '<span class="calm__mode-icon">' + UI.icon(MODES[k].in.icon) + '</span><span>' + MODES[k].label + '</span>',
        onclick: function () { setMode(k); }
      });
      modeBtns[k] = b;
      modes.appendChild(b);
    });

    const mascotHost = h('div', { class: 'calm__mascot' });
    breath = h('div', { class: 'breath', 'aria-hidden': 'true' },
      h('div', { class: 'breath__ring breath__ring--2' }),
      h('div', { class: 'breath__ring' }),
      h('div', { class: 'breath__core' })
    );
    instruction = h('p', { class: 'calm__instruction', 'aria-live': 'polite' });
    count = h('p', { class: 'calm__count', 'aria-hidden': 'true' });
    cycles = h('ol', { class: 'calm__cycles', 'aria-hidden': 'true' });
    for (let i = 0; i < cfg().cycles; i++) cycles.appendChild(h('li'));
    cyclesText = h('p', { class: 'calm__cycles-text' });

    playBtn = h('button', { class: 'btn btn--calm btn--xl', type: 'button', onclick: toggle });
    stopBtn = h('button', { class: 'btn btn--ghost', type: 'button', hidden: true, html: UI.icon('back') + '<span>Terminar</span>', onclick: stop });

    wrap.appendChild(h('header', { class: 'screen__head' },
      h('h2', { id: 'calm-title' }, 'Rincón de la calma'),
      h('p', { class: 'lead' }, UI.t('Respira despacio con {m}. Puedes parar cuando quieras.'))
    ));
    // A un lado, el círculo que crece y se encoge con Nubi; al otro, todo lo que se toca
    const panel = h('section', { class: 'calm__panel', 'aria-label': 'Respiración guiada' },
      h('p', { class: 'calm__label', id: 'calm-modes-label' }, '¿Cómo quieres respirar?'),
      modes,
      instruction,
      h('div', { class: 'calm__progress' }, cycles, cyclesText),
      h('div', { class: 'calm__actions' }, playBtn, stopBtn,
        UI.speakButton(function () { return instruction.textContent || TXT.fallback; })
      )
    );
    wrap.appendChild(h('div', { class: 'calm__layout' },
      h('div', { class: 'calm__stage' }, breath, mascotHost, count),
      panel
    ));

    if (monster) monster.destroy();
    monster = RC.Monster.create(mascotHost, { state: 'breathing' });
    idle();
  }

  function paintCycles() {
    const n = cfg().cycles;
    cyclesText.textContent = cycle + ' de ' + n + (n === 1 ? ' respiración' : ' respiraciones');
  }

  function setPlayLabel() {
    playBtn.innerHTML = running ? UI.icon('pause') + '<span>Pausa</span>'
      : UI.icon('play') + '<span>' + (cycle || phaseIdx ? 'Seguir' : 'Empezar') + '</span>';
  }

  function setInstruction(phase) {
    const m = MODES[mode][phase];
    instruction.innerHTML = UI.icon(m.icon) + '<span>' + m.text + '</span>';
  }

  function idle() {
    running = false; phaseIdx = 0; cycle = 0;
    clearTimers();
    breath.dataset.phase = 'rest';
    monster.setState('breathing');
    monster.setBreath('rest', 600);
    instruction.innerHTML = '<span>' + UI.t(TXT.idle) + '</span>';
    count.textContent = '';
    Array.prototype.forEach.call(cycles.children, function (li) { li.classList.remove('is-done'); });
    paintCycles();
    stopBtn.hidden = true;
    setPlayLabel();
  }

  function setMode(k) {
    if (mode === k) return;
    mode = k;
    Object.keys(modeBtns).forEach(function (x) { modeBtns[x].setAttribute('aria-pressed', String(x === k)); });
    RC.Audio.play('select');
    if (running || cycle || phaseIdx) setInstruction(ORDER[phaseIdx]);
  }

  // Al pausar, terminar o salir, el sonido de respiración se apaga despacio
  function clearTimers() { clearTimeout(phaseTimer); clearInterval(tick); RC.Audio.hush(); }

  function runPhase() {
    const phase = ORDER[phaseIdx];
    const ms = durationOf(phase);
    breath.style.setProperty('--ms', ms + 'ms');
    breath.dataset.phase = phase;
    monster.setBreath(phase, ms);
    setInstruction(phase);
    if (phase === 'in') RC.Audio.play('inhale', ms / 1000);
    if (phase === 'out') RC.Audio.play('exhale', ms / 1000);

    let sec = 1;
    count.textContent = phase === 'in' || phase === 'out' ? String(sec) : '';
    clearInterval(tick);
    tick = setInterval(function () {
      sec++;
      if ((phase === 'in' || phase === 'out') && sec * 1000 <= ms) count.textContent = String(sec);
    }, 1000);

    phaseTimer = setTimeout(function () {
      clearInterval(tick);
      phaseIdx++;
      if (phaseIdx >= ORDER.length) {
        phaseIdx = 0;
        cycles.children[cycle].classList.add('is-done');
        cycle++;
        if (RC.Garden) RC.Garden.give(1);
        paintCycles();
        if (cycle >= cfg().cycles) { finish(); return; }
      }
      runPhase();
    }, ms);
  }

  function toggle() {
    if (running) {
      running = false;
      clearTimers();
      breath.dataset.phase = 'rest';
      monster.setBreath('rest', 800);
      instruction.innerHTML = '<span>' + TXT.paused + '</span>';
      count.textContent = '';
      RC.Audio.play('select');
    } else {
      running = true;
      stopBtn.hidden = false;
      RC.Audio.play('confirm');
      monster.setState('breathing');
      runPhase();
    }
    setPlayLabel();
  }

  function stop() { RC.Audio.play('select'); idle(); }

  function finish() {
    running = false;
    clearTimers();
    monster.setState('celebrate', { duration: 2000, then: 'happy' });
    RC.Audio.play('celebrate');
    const n = cfg().cycles;
    wrap.innerHTML = '';
    const host = h('div', { class: 'end__mascot' });
    wrap.appendChild(h('div', { class: 'card calm__done end fade-in' },
      host,
      h('div', { class: 'end__title', html: UI.kit('badge-paw', 'end__medal') + '<h3 id="calm-title" tabindex="-1">' + UI.t('Respiraste ' + n + ' veces con {m}') + '</h3>' + UI.kit('fx-hearts', 'end__fx end__fx--r') }),
      h('p', null, '¿Cómo se siente tu cuerpo ahora? Puedes volver a este rincón siempre que lo necesites.'),
      h('div', { class: 'end__actions' },
        h('button', { class: 'btn btn--calm', type: 'button', html: UI.icon('restart') + '<span>Respirar otra vez</span>', onclick: function () { RC.Audio.play('confirm'); build(); } }),
        h('button', { class: 'btn btn--ghost', type: 'button', 'data-go': 'intensity', html: UI.icon('keypad') + '<span>Contar cómo me siento</span>' }),
        h('button', { class: 'btn btn--primary', type: 'button', 'data-go': 'menu', html: UI.icon('home') + '<span>Menú</span>' })
      )
    ));
    monster.destroy();
    monster = RC.Monster.create(host, { state: 'celebrate' });
    UI.announce('Terminaste. Respiraste ' + n + ' veces.');
  }

  function enter() { build(); }
  function leave() { clearTimers(); running = false; }

  return { init: init, enter: enter, leave: leave };
})();
