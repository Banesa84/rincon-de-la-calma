/* =========================================================
   Componentes reutilizables de interfaz e íconos SVG
   ========================================================= */
window.RC = window.RC || {};

RC.UI = (function () {
  'use strict';

  /* ---------- Creación de elementos ---------- */
  // h('button', { class: 'btn', onclick: fn, style: { '--c': '#fff' } }, 'Texto', otroNodo)
  function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        const v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { el.style.setProperty(s, v[s]); });
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    const kids = Array.prototype.slice.call(arguments, 2);
    (function add(list) {
      list.forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        if (Array.isArray(c)) return add(c);
        el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
      });
    })(kids);
    return el;
  }

  function fromHTML(str) {
    const t = document.createElement('template');
    t.innerHTML = str.trim();
    return t.content.firstElementChild;
  }

  /* ---------- Íconos (trazo = currentColor) ---------- */
  const ICONS = {
    home: '<path d="M7 23 L24 8 L41 23"/><path d="M12 20 V39 H36 V20"/><path d="M20.5 39 V29 H27.5 V39"/>',
    'sound-on': '<path d="M8 19 H15 L25 11 V37 L15 29 H8 Z" fill="currentColor"/><path d="M31 18 Q35 24 31 30"/><path d="M36 13 Q43 24 36 35"/>',
    'sound-off': '<path d="M8 19 H15 L25 11 V37 L15 29 H8 Z" fill="currentColor"/><path d="M32 19 L42 29 M42 19 L32 29"/>',
    play: '<path d="M16 10 L37 24 L16 38 Z" fill="currentColor"/>',
    pause: '<rect x="13" y="11" width="8" height="26" rx="3" fill="currentColor" stroke="none"/><rect x="27" y="11" width="8" height="26" rx="3" fill="currentColor" stroke="none"/>',
    next: '<path d="M10 24 H36 M26 14 L36 24 L26 34"/>',
    back: '<path d="M38 24 H12 M22 14 L12 24 L22 34"/>',
    check: '<path d="M11 25 L20 34 L37 15"/>',
    restart: '<path d="M37 24 A13 13 0 1 1 33 14.6"/><path d="M34 6 V15 H25"/>',
    star: '<path d="M24 5 L29.6 17.3 L43 18.8 L33 27.9 L35.8 41 L24 34.4 L12.2 41 L15 27.9 L5 18.8 L18.4 17.3 Z" fill="currentColor" stroke="none"/>',
    heart: '<path d="M24 40 C10 31 6 23 6 17 C6 11 11 7 16 7 C20 7 23 10 24 13 C25 10 28 7 32 7 C37 7 42 11 42 17 C42 23 38 31 24 40 Z" fill="currentColor" stroke="none"/>',
    question: '<path d="M16 17 C16 11.5 20 8 25 8 C30.5 8 34 11.5 34 16 C34 21.5 26 22.5 26 29"/><circle cx="26" cy="37.5" r="3" fill="currentColor" stroke="none"/>',
    keypad: '<rect x="5" y="31" width="6" height="9" rx="2" fill="currentColor" stroke="none"/><rect x="13.5" y="25" width="6" height="15" rx="2" fill="currentColor" stroke="none"/><rect x="22" y="19" width="6" height="21" rx="2" fill="currentColor" stroke="none"/><rect x="30.5" y="13" width="6" height="27" rx="2" fill="currentColor" stroke="none"/><rect x="39" y="7" width="6" height="33" rx="2" fill="currentColor" stroke="none"/>',
    wind: '<path d="M6 18 H28 C33 18 35 14 33 11 C31 8 27 9 26 12"/><path d="M6 26 H36 C41 26 43 30 41 33 C39 36 35 35 34 32"/><path d="M6 34 H22"/>',
    voice: '<path d="M6 12 H32 V30 H18 L10 37 V30 H6 Z"/><path d="M37 16 Q41 21 37 26"/><path d="M41.5 12 Q47 21 41.5 30"/>',
    lock: '<rect x="10" y="21" width="28" height="20" rx="5"/><path d="M16 21 V15 A8 8 0 0 1 32 15 V21"/>',
    sparkle: '<path d="M24 5 L28 20 L43 24 L28 28 L24 43 L20 28 L5 24 L20 20 Z" fill="currentColor" stroke="none"/>',
    flower: '<g fill="#ffb3c7" stroke="#e57a98" stroke-width="2"><circle cx="24" cy="13" r="7"/><circle cx="34" cy="20" r="7"/><circle cx="30.5" cy="32" r="7"/><circle cx="17.5" cy="32" r="7"/><circle cx="14" cy="20" r="7"/></g><circle cx="24" cy="23" r="6" fill="#ffd45c" stroke="#e3b43c" stroke-width="2"/>',
    candle: '<path d="M24 4 C28 10 30 13 30 16 C30 20 27 22 24 22 C21 22 18 20 18 16 C18 13 20 10 24 4 Z" fill="#ffc24a" stroke="#f08a24" stroke-width="2"/><rect x="17" y="24" width="14" height="20" rx="3" fill="#ffffff" stroke="#a28bd8" stroke-width="2.5"/>',
    balloon: '<ellipse cx="24" cy="18" rx="12" ry="14" fill="#ff8a7a" stroke="#e0604f" stroke-width="2.5"/><path d="M24 32 L21 35 H27 Z" fill="#e0604f" stroke="none"/><path d="M24 35 C20 39 28 41 24 45" stroke="#7d8a96" stroke-width="2" fill="none"/>'
  };

  // Íconos ilustrados del kit (assets/ui); los demás siguen siendo SVG de línea
  const KIT_ICONS = {
    play: "ic-play", pause: "ic-pause", restart: "ic-restart", lock: "ic-lock", keypad: "ic-keypad",
    wind: "ic-wind", home: "ic-house", check: "ic-heart-check", back: "ic-back", next: "ic-next"
  };

  function icon(name, cls) {
    if (KIT_ICONS[name]) return '<img class="ic ic--kit ' + (cls || '') + '" src="assets/ui/' + KIT_ICONS[name] + '.png" alt="" draggable="false">';
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- Caritas de emoción ---------- */
  const FACES = {
    alegria:  '<circle class="face__fill" cx="17" cy="20" r="2.8"/><circle class="face__fill" cx="31" cy="20" r="2.8"/><path class="face__line" d="M14.5 27 Q24 38 33.5 27"/><ellipse class="face__cheek" cx="11.5" cy="27" rx="3.5" ry="2.2"/><ellipse class="face__cheek" cx="36.5" cy="27" rx="3.5" ry="2.2"/>',
    tristeza: '<path class="face__line" d="M12 15 L20 12.5 M28 12.5 L36 15"/><circle class="face__fill" cx="17" cy="21" r="2.6"/><circle class="face__fill" cx="31" cy="21" r="2.6"/><path class="face__line" d="M16 34 Q24 27 32 34"/><path class="face__tear" d="M14 25 C12 29 12 31 14 31.5 C16 31 16 29 14 25 Z"/>',
    enojo:    '<path class="face__line" d="M12 13 L21 17 M27 17 L36 13"/><circle class="face__fill" cx="17" cy="22" r="2.6"/><circle class="face__fill" cx="31" cy="22" r="2.6"/><path class="face__line" d="M16 33 Q20 30 24 31.5 Q28 30 32 33"/>',
    miedo:    '<path class="face__line" d="M12 12 L20 10 M28 10 L36 12"/><circle class="face__white" cx="17" cy="20" r="4.8"/><circle class="face__white" cx="31" cy="20" r="4.8"/><circle class="face__fill" cx="17" cy="20.5" r="1.8"/><circle class="face__fill" cx="31" cy="20.5" r="1.8"/><path class="face__line" d="M14 33 Q17 29 20 33 Q24 37 28 33 Q31 29 34 33"/>',
    sorpresa: '<path class="face__line" d="M12 11 Q16.5 8 21 11 M27 11 Q31.5 8 36 11"/><circle class="face__fill" cx="17" cy="19" r="3"/><circle class="face__fill" cx="31" cy="19" r="3"/><ellipse class="face__fill" cx="24" cy="32" rx="4.5" ry="5.5"/>',
    asco:     '<path class="face__line" d="M12 16 L20 18 M28 15 L36 13"/><path class="face__line" d="M13.5 21.5 H20.5 M27.5 21.5 H34.5"/><path class="face__tongue" d="M25 31 Q26 39 31 37 Q33 33 29 30 Z"/><path class="face__line" d="M14.5 31 Q20 27.5 26 30.5 Q30 32.5 34 29"/>',
    calma:    '<path class="face__line" d="M12.5 21 Q17 25 21.5 21 M26.5 21 Q31 25 35.5 21"/><path class="face__line" d="M18 30 Q24 34 30 30"/><ellipse class="face__cheek" cx="11.5" cy="27" rx="3.5" ry="2.2"/><ellipse class="face__cheek" cx="36.5" cy="27" rx="3.5" ry="2.2"/>'
  };

  function face(id) {
    if (FACES[id]) return '<img class="face face--kit" src="assets/ui/face-' + id + '.png" alt="" draggable="false">';
    return '<svg class="face" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="face__bg" cx="24" cy="24" r="21"/>' + (FACES[id] || '') + '</svg>';
  }

  /* ---------- Utilidades ---------- */
  function t(str) {
    const name = (RC.CONFIG && RC.CONFIG.mascotName) || 'Nubi';
    return String(str).replace(/\{m\}/g, name);
  }

  function emotionStyle(e) {
    return { '--c': e.c, '--c-soft': e.soft, '--c-d': e.d, '--c-ink': e.ink };
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function announce(text) {
    const live = document.getElementById('live');
    if (!live) return;
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 60);
  }

  // Botón «Escuchar»: lee el texto en voz alta (si el navegador lo permite)
  // Texto para leer en voz alta: solo títulos y párrafos de los elementos dados.
  // Deja fuera botones, imágenes, contadores (.no-read) y lo oculto, para que
  // la lectura coincida con las frases grabadas (js/config/voz-juegos.js).
  const BLOCKS = 'h1,h2,h3,h4,p,li,dt,dd';
  function readable() {
    const parts = [];
    Array.prototype.forEach.call(arguments, function (el) {
      if (!el) return;
      const c = el.cloneNode(true);
      c.querySelectorAll('button,svg,img,[aria-hidden="true"],[hidden],.no-read').forEach(function (n) { n.remove(); });
      const blocks = Array.prototype.filter.call(c.querySelectorAll(BLOCKS), function (b) { return !b.querySelector(BLOCKS); });
      (blocks.length ? blocks : [c]).forEach(function (b) {
        const s = b.textContent.replace(/\s+/g, ' ').trim();
        if (s) parts.push(/[.!?…:»)]$/.test(s) ? s : s + '.');
      });
    });
    return parts.join(' ');
  }

  function speakButton(getText, label) {
    if (!RC.Speech || !RC.Speech.supported) return null;
    const btn = h('button', {
      class: 'speak-btn', type: 'button',
      'aria-label': (label || 'Escuchar') + ' en voz alta',
      html: icon('voice') + '<span>' + (label || 'Escuchar') + '</span>'
    });
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-speaking')) { RC.Speech.stop(); return; }
      const text = typeof getText === 'function' ? getText() : getText;
      document.querySelectorAll('.speak-btn.is-speaking').forEach(function (b) { b.classList.remove('is-speaking'); });
      btn.classList.add('is-speaking');
      RC.Speech.say(text, function () { btn.classList.remove('is-speaking'); });
    });
    return btn;
  }

  // Animación breve de respuesta visual al tocar
  // Pieza del kit de interfaz (assets/ui/*.png), siempre decorativa
  function kit(name, cls) {
    return '<img class="kit ' + (cls || '') + '" src="assets/ui/' + name + '.png" alt="" draggable="false">';
  }

  function pop(el) {
    if (!el) return;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  return {
    h: h, fromHTML: fromHTML, icon: icon, face: face, t: t,
    emotionStyle: emotionStyle, shuffle: shuffle, pick: pick,
    announce: announce, speakButton: speakButton, readable: readable, pop: pop, kit: kit
  };
})();
