/* =========================================================
   Arranque: barra superior, bienvenida, menú y registro de pantallas
   ========================================================= */
(function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const Nav = RC.Nav;

  /* ---------- Nombre de la mascota en todos los textos fijos ---------- */
  document.querySelectorAll('[data-mascot-name]').forEach(function (el) { el.textContent = RC.CONFIG.mascotName; });

  /* ---------- Barra superior ---------- */
  const btnHome = document.getElementById('btn-home');
  const btnSound = document.getElementById('btn-sound');
  btnHome.classList.add('icon-btn--kit');
  btnSound.classList.add('icon-btn--kit');
  btnHome.innerHTML = UI.kit('ic-home');
  btnSound.innerHTML = UI.kit('ic-sound') + '<span class="icon-btn__off" aria-hidden="true"></span>';

  function paintSound() {
    const on = RC.Audio.isEnabled();
    btnSound.setAttribute('aria-pressed', String(on));
    btnSound.setAttribute('aria-label', on ? 'Sonido encendido. Tocar para apagar' : 'Sonido apagado. Tocar para encender');
    btnSound.title = on ? 'Apagar sonido' : 'Encender sonido';
  }
  btnSound.addEventListener('click', function () {
    RC.Audio.setEnabled(!RC.Audio.isEnabled());
    paintSound();
    UI.pop(btnSound);
    RC.Audio.play('select');
    UI.announce(RC.Audio.isEnabled() ? 'Sonido encendido' : 'Sonido apagado');
  });
  paintSound();

  // Sonidos de fondo (brisa, aves, lluvia): se encienden y apagan aparte de los efectos
  const btnAmbient = document.getElementById('btn-ambient');
  btnAmbient.classList.add('icon-btn--kit');
  btnAmbient.innerHTML = UI.kit('ic-wind') + '<span class="icon-btn__off" aria-hidden="true"></span>';
  function paintAmbient() {
    const on = RC.Audio.isAmbientEnabled() && RC.Audio.isEnabled();
    btnAmbient.setAttribute('aria-pressed', String(on));
    btnAmbient.setAttribute('aria-label', on ? 'Sonidos de fondo encendidos. Tocar para apagar' : 'Sonidos de fondo apagados. Tocar para encender');
    btnAmbient.title = on ? 'Apagar sonidos de fondo' : 'Encender sonidos de fondo';
  }
  btnAmbient.addEventListener('click', function () {
    const on = !(RC.Audio.isAmbientEnabled() && RC.Audio.isEnabled());
    // Encender el fondo con todo el sonido apagado enciende también el sonido
    if (on && !RC.Audio.isEnabled()) { RC.Audio.setEnabled(true); paintSound(); }
    RC.Audio.setAmbientEnabled(on);
    RC.Audio.unlock();
    paintAmbient();
    UI.pop(btnAmbient);
    RC.Audio.play('select');
    UI.announce(on ? 'Sonidos de fondo encendidos' : 'Sonidos de fondo apagados');
  });
  btnSound.addEventListener('click', paintAmbient);
  paintAmbient();

  // Salir de cualquier actividad en todo momento
  function goBack() {
    const cur = Nav.current();
    if (cur === 'welcome') return;
    Nav.go(cur === 'menu' || cur === 'guide' ? 'welcome' : 'menu');
  }
  btnHome.addEventListener('click', goBack);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') goBack();
  });

  // Cualquier botón con data-go navega (también los creados después)
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go]');
    if (!t) return;
    e.preventDefault();
    Nav.go(t.getAttribute('data-go'));
  });

  /* ---------- Bienvenida ---------- */
  const welcomeMonster = RC.Monster.create(document.querySelector('[data-monster="welcome"]'), { state: 'idle' });
  const btnStart = document.getElementById('btn-start');
  btnStart.innerHTML = UI.icon('play') + '<span>¡Empecemos!</span>';
  btnStart.addEventListener('click', function () {
    RC.Audio.unlock();
    RC.Audio.play('confirm');
    welcomeMonster.setState('celebrate', { duration: 900, then: 'idle' });
    setTimeout(function () { Nav.go('menu'); }, 420);
  });
  const welcomeMsg = document.getElementById('welcome-msg');
  const speak = UI.speakButton(function () { return welcomeMsg.textContent; });
  if (speak) document.getElementById('welcome-bubble').appendChild(speak);

  Nav.register('welcome', {
    enter: function () {
      welcomeMonster.setState('hello', { duration: 2200, then: 'idle' });
    }
  });

  /* ---------- Menú: mapa de la vereda ----------
     Cada lugar del mapa es una actividad (RC.PLACES en js/config/emociones.js).
     Nubi camina hasta el lugar antes de entrar. */
  const menuMonster = RC.Monster.create(document.querySelector('[data-monster="menu"]'), { state: 'idle' });
  const grid = document.getElementById('menu-grid');
  grid.className = 'vmap';
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Mapa de la vereda');
  const walker = h('div', { class: 'vmap__nubi', 'aria-hidden': 'true' },
    h('img', { src: 'assets/mascota/frames/hello.png', alt: '', draggable: 'false' }));
  const FRAME = { happy: 'happy', thinking: 'thinking', surprised: 'surprised-1', breathing: 'calm', hello: 'hello', idle: 'blink-1' };
  function walkerFrame(state) { walker.firstChild.src = 'assets/mascota/frames/' + (FRAME[state] || 'happy') + '.png'; }
  let walking = false;
  RC.PLACES.forEach(function (p) {
    const place = h('button', {
      class: 'vmap__place' + (p.isNew ? ' is-new' : ''), type: 'button',
      style: { '--x': p.x + '%', '--y': p.y + '%', '--c': p.c, '--c-d': p.d, '--c-ink': p.ink },
      'aria-label': UI.t(p.title) + '. ' + UI.t(p.text)
    },
      h('span', { class: 'vmap__pin', html: p.svg ? p.svg() : UI.kit(p.kit) }),
      h('span', { class: 'vmap__label' }, h('b', null, UI.t(p.title)), h('small', null, p.where)),
      p.isNew ? h('span', { class: 'vmap__new' }, '¡Nuevo!') : null
    );
    const react = function () {
      if (menuMonster.getState() !== p.mascot) menuMonster.setState(p.mascot);
      if (!walking) walkerFrame(p.mascot);
    };
    place.addEventListener('pointerenter', react);
    place.addEventListener('focus', react);
    place.addEventListener('click', function () {
      if (walking) return;
      walking = true;
      UI.pop(place);
      RC.Audio.play('select');
      walkerFrame('happy');
      walker.style.setProperty('--x', p.x + '%');
      walker.style.setProperty('--y', p.y + '%');
      walker.classList.add('is-walking');
      const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches || getComputedStyle(walker).display === 'none';
      setTimeout(function () { walking = false; walker.classList.remove('is-walking'); Nav.go(p.go); }, fast ? 0 : 650);
    });
    grid.appendChild(place);
  });
  grid.appendChild(walker);
  grid.addEventListener('pointerleave', function () { menuMonster.setState('idle'); if (!walking) walkerFrame('idle'); });

  Nav.register('menu', {
    enter: function () {
      menuMonster.setState('hello', { duration: 1500, then: 'idle' });
      walker.style.setProperty('--x', '45%');
      walker.style.setProperty('--y', '66%');
      walkerFrame('hello');
      setTimeout(function () { if (!walking) walkerFrame('idle'); }, 1400);
    }
  });

  /* ---------- Actividades ---------- */
  Nav.register('explorer', RC.Explorer);
  Nav.register('quiz', RC.Quiz);
  Nav.register('intensity', RC.Intensity);
  Nav.register('calm', RC.Calm);
  Nav.register('bubbles', RC.Bubbles);
  Nav.register('nube', RC.Nube);
  Nav.register('garden', RC.Garden);
  Nav.register('cuerpo', RC.Cuerpo);
  Nav.register('memoria', RC.Memoria);
  Nav.register('caja', RC.Caja);
  Nav.register('cancion', RC.Cancion);
  Nav.register('imita', RC.Imita);
  Nav.register('estrella', RC.Estrella);
  Nav.register('sonidos', RC.Sonidos);
  Nav.register('guide', {});

  // Botón de inicio visible fuera de la bienvenida
  Nav.onChange(function (id) { btnHome.hidden = id === 'welcome'; });

  // Paisaje de fondo según la zona: aire libre en la entrada,
  // brisa casi imperceptible en las actividades y lluvia en la calma
  const ZONES = { welcome: 'day', menu: 'day', guide: 'day', explorer: 'focus', quiz: 'focus', intensity: 'focus', calm: 'calm', bubbles: 'day', nube: 'focus', garden: 'day', cuerpo: 'focus', memoria: 'focus', caja: 'calm', cancion: null, imita: 'focus', estrella: 'calm', sonidos: null };
  Nav.onChange(function (id) { RC.Audio.scene(ZONES[id] || null); });

  Nav.go('welcome', null, { initial: true });
})();
