/* =========================================================
   Canción de las emociones (vocabulario y ánimo del grupo)
   - {m} canta una estrofa por emoción y el niño (o todo el grupo)
     da dos palmadas al compás después de cada una.
   - No hay puntaje: las palmas que caen a tiempo se iluminan,
     y las demás también suenan.
   - Letra original del proyecto.
   ========================================================= */
window.RC = window.RC || {};

RC.Cancion = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const BEAT = 600;                       // 100 pulsos por minuto
  const LINE_BEATS = 8, CLAP_BEATS = 4;   // 8 pulsos de canto, luego «plas, plas» y descanso
  const MELODY = [1, 3, 5, 3, 2, 4, 3, 1];
  const VERSES = [
    { emo: 'alegria', text: 'Cuando estoy alegre, sonrío y salto.' },
    { emo: 'tristeza', text: 'Cuando estoy triste, pido un abrazo.' },
    { emo: 'enojo', text: 'Cuando siento enojo, respiro despacio.' },
    { emo: 'miedo', text: 'Cuando tengo miedo, busco a quien quiero.' },
    { emo: 'sorpresa', text: 'Si algo me sorprende, abro bien los ojos.' },
    { emo: 'asco', text: 'Si algo no me gusta, digo: «no, gracias».' },
    { emo: 'calma', text: 'Las emociones vienen y se van. Las nombro, las siento y vuelvo a la calma.', coro: true }
  ];

  let root, lyric, lyricBox, claps, dots, playBtn, clapBtn, voiceBtn, monster, mascotHost;
  let timeline = [], pos = 0, timer = null, playing = false, voiceOn = true;
  let clapWindow = null, lastTap = -1e9, hits = 0;

  function init(el) {
    root = el;
    mascotHost = h('div', { class: 'canto__mascot' });
    lyric = h('p', { class: 'canto__lyric', 'aria-live': 'polite' });
    claps = h('div', { class: 'canto__claps', 'aria-hidden': 'true' },
      h('span', { class: 'canto__clap' }, '👏'), h('span', { class: 'canto__clap' }, '👏'));
    lyricBox = h('div', { class: 'canto__box' }, lyric, claps);
    dots = h('ol', { class: 'canto__dots', 'aria-label': 'Estrofas' });
    VERSES.forEach(function (v, i) {
      const e = RC.emotionById(v.emo);
      dots.appendChild(h('li', { style: { '--c': e.c }, 'aria-label': v.coro ? 'Coro' : e.name }, v.coro ? '★' : String(i + 1)));
    });
    playBtn = h('button', { class: 'btn btn--primary btn--xl', type: 'button', onclick: function () { playing ? stop(true) : start(); } }, '▶ Cantar con ' + RC.CONFIG.mascotName);
    clapBtn = h('button', { class: 'canto__tap', type: 'button', 'aria-label': 'Dar una palmada', onpointerdown: function (e) { e.preventDefault(); tap(); }, onkeydown: function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } } },
      h('span', { 'aria-hidden': 'true' }, '👏'), h('span', null, '¡Palmas!'));
    const controls = h('div', { class: 'canto__controls' }, playBtn);
    if (RC.Speech && RC.Speech.supported) {
      voiceBtn = h('button', { class: 'chip-btn', type: 'button', 'aria-pressed': 'true', onclick: function () {
        voiceOn = !voiceOn; voiceBtn.setAttribute('aria-pressed', String(voiceOn));
        voiceBtn.textContent = voiceOn ? '🔊 ' + RC.CONFIG.mascotName + ' canta en voz alta' : '🔈 Solo música';
        if (!voiceOn) RC.Speech.stop();
      } }, '🔊 ' + RC.CONFIG.mascotName + ' canta en voz alta');
      controls.appendChild(voiceBtn);
    }
    root.appendChild(h('div', { class: 'screen__inner canto' },
      h('div', { class: 'screen__head' },
        h('h2', { id: 'canto-title' }, 'Canción de las emociones'),
        h('p', { class: 'lead' }, UI.t('{m} canta y tú das dos palmadas al final de cada parte. ¡Pueden cantar todos juntos!'))
      ),
      h('div', { class: 'canto__layout' },
        h('div', { class: 'card canto__stage' }, mascotHost, dots),
        h('div', { class: 'card canto__panel' }, lyricBox, clapBtn, controls)
      )
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });
    // También se puede aplaudir con la barra espaciadora en el computador
    document.addEventListener('keydown', function (e) {
      if (RC.Nav.current() !== 'cancion' || e.target.closest('button, input, textarea')) return;
      if (e.key === ' ') { e.preventDefault(); tap(); }
    });
  }

  function build() {
    timeline = [];
    for (let i = 4; i >= 1; i--) timeline.push({ type: 'count', n: i });
    VERSES.forEach(function (v, vi) {
      for (let b = 0; b < LINE_BEATS; b++) timeline.push({ type: 'line', v: vi, b: b });
      for (let b = 0; b < CLAP_BEATS; b++) timeline.push({ type: b < 2 ? 'clap' : 'rest', v: vi, i: b });
    });
    timeline.push({ type: 'end' });
  }

  function start() {
    stop(false);
    build(); pos = 0; hits = 0; playing = true;
    playBtn.textContent = '■ Parar';
    Array.prototype.forEach.call(dots.children, function (d) { d.classList.remove('is-on', 'is-done'); });
    RC.Audio.play('confirm');
    tick();
    timer = setInterval(tick, BEAT);
  }

  function stop(byUser) {
    if (timer) { clearInterval(timer); timer = null; }
    playing = false; clapWindow = null;
    if (RC.Speech) RC.Speech.stop();
    if (playBtn) playBtn.textContent = '▶ Cantar con ' + RC.CONFIG.mascotName;
    if (byUser) { lyric.textContent = 'Paramos la canción. Puedes volver a empezar cuando quieras.'; monster.setState('idle'); }
  }

  function tick() {
    const ev = timeline[pos++];
    if (!ev) return;
    const now = performance.now();
    claps.classList.toggle('is-ready', ev.type === 'clap' || ev.type === 'rest');
    if (ev.type === 'count') {
      lyric.textContent = String(ev.n);
      lyricBox.style.removeProperty('--c');
      RC.Audio.play('beat', ev.n === 4);
      monster.setState('talking', { duration: 300, then: 'idle' });
      return;
    }
    if (ev.type === 'end') { finish(); return; }
    const v = VERSES[ev.v], e = RC.emotionById(v.emo);
    if (ev.type === 'line') {
      if (ev.b === 0) {
        lyric.textContent = v.text;
        lyricBox.style.setProperty('--c', e.c);
        lyricBox.style.setProperty('--c-soft', e.soft);
        Array.prototype.forEach.call(claps.children, function (c) { c.classList.remove('is-hit'); });
        Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('is-on', i === ev.v); d.classList.toggle('is-done', i < ev.v); });
        monster.setState(e.state, { intensity: 2 });
        if (voiceOn && RC.Speech && RC.Speech.supported) RC.Speech.say(v.text);
        UI.pop(lyricBox);
      }
      RC.Audio.play('key', MELODY[ev.b]);
      return;
    }
    if (ev.type === 'clap') {
      // Ventana de la palmada: vale un poquito antes y un poquito después
      clapWindow = { t: now, i: ev.i, hit: false };
      if (now - lastTap < 220) hit();
      RC.Audio.play('beat', ev.i === 0);
      claps.children[ev.i].classList.add('is-beat');
      setTimeout(function () { claps.children[ev.i] && claps.children[ev.i].classList.remove('is-beat'); }, 260);
      return;
    }
    // descanso
    clapWindow = null;
  }

  function tap() {
    const now = performance.now();
    lastTap = now;
    RC.Audio.play('clap');
    UI.pop(clapBtn);
    if (clapWindow && !clapWindow.hit && now - clapWindow.t < 380) hit();
    if (!playing) monster.setState('happy', { duration: 500, then: 'idle' });
  }

  function hit() {
    if (!clapWindow || clapWindow.hit) return;
    clapWindow.hit = true; hits++;
    const c = claps.children[clapWindow.i];
    if (c) { c.classList.add('is-hit'); UI.pop(c); }
  }

  function finish() {
    stop(false);
    Array.prototype.forEach.call(dots.children, function (d) { d.classList.remove('is-on'); d.classList.add('is-done'); });
    lyric.textContent = hits
      ? '¡Qué bien sonaron tus palmas! Cantaste todas las emociones con ' + RC.CONFIG.mascotName + '.'
      : '¡Terminamos la canción! La próxima vez prueba a dar palmadas cuando se iluminen las manos.';
    monster.setState('celebrate', { duration: 2400, then: 'happy' });
    RC.Audio.play('celebrate');
    if (RC.Garden) RC.Garden.give(1);
  }

  function enter() {
    lyric.textContent = 'Toca «Cantar» para empezar. Cuando aparezcan las manos, ¡da dos palmadas!';
    lyricBox.style.removeProperty('--c');
    monster.setState('hello', { duration: 1200, then: 'idle' });
  }
  function leave() { stop(false); }

  return { init: init, enter: enter, leave: leave };
})();
