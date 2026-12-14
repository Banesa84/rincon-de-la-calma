/* =========================================================
   Traza la estrella (Autorregulación · respiración guiada)
   - Se recorre con el dedo el borde de una estrella:
     subiendo a cada punta se toma aire y bajando se suelta.
   - 5 puntas = 5 respiraciones.
   - Quien no quiera trazar puede dejar que el punto lo guíe.
   - Nunca se corrige con «mal»: si va rápido, se invita a ir despacio.
   ========================================================= */
window.RC = window.RC || {};

RC.Estrella = (function () {
  'use strict';

  const UI = RC.UI;
  const h = UI.h;
  const NS = 'http://www.w3.org/2000/svg';
  const CX = 150, CY = 158, R = 132, r = 56;
  const AUTO_IN = 4000, AUTO_OUT = 5000;

  // Vértices: empieza en un valle (interior) y alterna con las puntas
  const PTS = [];
  for (let i = 0; i < 10; i++) {
    const outer = i % 2 === 1;
    const a = -Math.PI / 2 - Math.PI / 5 + i * Math.PI / 5;
    PTS.push({ x: CX + Math.cos(a) * (outer ? R : r), y: CY + Math.sin(a) * (outer ? R : r) });
  }

  let root, svg, done, cur, guide, target, label, msg, monster, autoBtn;
  let edge = 0, t = 0, dragging = false, edgeStart = 0, started = false, auto = null, finished = false;

  function svgEl(tag, attrs) {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  function init(el) {
    root = el;
    const mascotHost = h('div', { class: 'estrella__mascot' });
    svg = svgEl('svg', { viewBox: '0 0 300 300', class: 'estrella__svg', role: 'img', 'aria-label': 'Estrella para trazar' });
    const pathD = PTS.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ') + ' Z';
    svg.appendChild(svgEl('path', { d: pathD, class: 'estrella__fill' }));
    svg.appendChild(svgEl('path', { d: pathD, class: 'estrella__track' }));
    done = svgEl('path', { d: '', class: 'estrella__done' });
    cur = svgEl('line', { class: 'estrella__cur' });
    target = svgEl('circle', { r: 11, class: 'estrella__target' });
    guide = svgEl('circle', { r: 16, class: 'estrella__guide' });
    svg.appendChild(done); svg.appendChild(cur); svg.appendChild(target); svg.appendChild(guide);

    label = h('p', { class: 'estrella__label', 'aria-live': 'polite' });
    msg = h('p', { class: 'estrella__msg', 'aria-live': 'polite' });
    autoBtn = h('button', { class: 'chip-btn', type: 'button', 'aria-pressed': 'false', onclick: toggleAuto }, '✨ Que el punto me guíe');
    const head = h('div', { class: 'screen__head' },
      h('h2', { id: 'estrella-title' }, 'Traza la estrella'),
      h('p', { class: 'lead' }, 'Lleva el dedo por el borde. Al subir a la punta, toma aire. Al bajar, suéltalo despacito.')
    );
    const speak = UI.speakButton(function () { return UI.readable(head, label, msg); });
    if (speak) head.appendChild(speak);
    root.appendChild(h('div', { class: 'screen__inner estrella' }, head,
      h('div', { class: 'estrella__layout' },
        h('div', { class: 'card estrella__stage' }, svg),
        h('div', { class: 'card estrella__side' }, mascotHost, label, msg,
          h('div', { class: 'estrella__actions' }, autoBtn,
            h('button', { class: 'chip-btn', type: 'button', onclick: function () { RC.Audio.play('select'); reset(); } }, '↺ Empezar otra vez')))
      )
    ));
    monster = RC.Monster.create(mascotHost, { state: 'idle' });

    svg.addEventListener('pointerdown', function (e) {
      if (auto || finished) return;
      dragging = true;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* sin captura también funciona */ }
      follow(e);
    });
    svg.addEventListener('pointermove', function (e) { if (dragging) follow(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { dragging = false; }); });
  }

  function toSvg(e) {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(m.inverse());
  }

  function follow(e) {
    const p = toSvg(e);
    if (!p) return;
    const A = PTS[edge], B = PTS[(edge + 1) % PTS.length];
    const dx = B.x - A.x, dy = B.y - A.y, len2 = dx * dx + dy * dy;
    const k = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / len2));
    const qx = A.x + dx * k, qy = A.y + dy * k;
    const dist = Math.hypot(p.x - qx, p.y - qy);
    if (dist > 34) return;                 // lejos del borde: no avanza, pero tampoco pasa nada malo
    if (k < t - 0.1 || k > t + 0.35) return; // solo hacia adelante y sin saltos grandes
    if (k > t) setProgress(k);
  }

  function setProgress(k) {
    if (!started) startEdge();
    t = k;
    paint();
    if (t >= 0.97) finishEdge();
  }

  function inhaling() { return edge % 2 === 0; }   // del valle a la punta

  function startEdge() {
    started = true;
    edgeStart = performance.now();
    const breath = Math.floor(edge / 2) + 1;
    if (inhaling()) {
      label.textContent = 'Respiración ' + breath + ' de 5: sube a la punta y toma aire…';
      monster.setBreath('in', auto ? AUTO_IN : 3500);
      RC.Audio.play('inhale', auto ? AUTO_IN / 1000 : 3);
    } else {
      label.textContent = 'Respiración ' + breath + ' de 5: baja y suelta el aire despacito…';
      monster.setBreath('out', auto ? AUTO_OUT : 4500);
      RC.Audio.play('exhale', auto ? AUTO_OUT / 1000 : 4);
    }
  }

  function finishEdge() {
    const took = performance.now() - edgeStart;
    if (!auto) msg.textContent = took < 1500 ? 'Más despacito, como una tortuga 🐢. Así el aire alcanza a entrar y salir.' : '';
    RC.Audio.play('key', (edge % 5) + 1);
    edge++; t = 0; started = false;
    if (edge >= PTS.length) { complete(); return; }
    paint();
    label.textContent = inhaling() ? 'Sigue hacia la próxima punta y toma aire.' : 'Ahora baja y suelta el aire.';
  }

  function paint() {
    const pts = PTS.slice(0, edge + 1);
    const A = PTS[edge % PTS.length], B = PTS[(edge + 1) % PTS.length];
    const x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
    done.setAttribute('d', pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' '));
    cur.setAttribute('x1', A.x); cur.setAttribute('y1', A.y); cur.setAttribute('x2', x); cur.setAttribute('y2', y);
    cur.setAttribute('class', 'estrella__cur ' + (inhaling() ? 'is-in' : 'is-out'));
    guide.setAttribute('cx', x); guide.setAttribute('cy', y);
    guide.setAttribute('class', 'estrella__guide ' + (inhaling() ? 'is-in' : 'is-out'));
    target.setAttribute('cx', B.x); target.setAttribute('cy', B.y);
    target.style.display = finished ? 'none' : '';
  }

  function complete() {
    finished = true; stopAuto();
    done.setAttribute('d', done.getAttribute('d') + ' Z');
    svg.classList.add('is-done');
    cur.setAttribute('x2', cur.getAttribute('x1')); cur.setAttribute('y2', cur.getAttribute('y1'));
    guide.style.display = 'none'; target.style.display = 'none';
    label.textContent = '¡Trazaste toda la estrella! Hiciste 5 respiraciones lentas.';
    msg.textContent = UI.t('¿Cómo se siente tu cuerpo ahora? {m} se siente más tranquilo.');
    monster.setState('celebrate', { duration: 2200, then: 'happy' });
    RC.Audio.play('celebrate');
    if (RC.Garden) RC.Garden.give(1);
  }

  /* ---------- El punto guía solo ---------- */
  function toggleAuto() {
    if (auto) { stopAuto(); return; }
    if (finished) reset();
    autoBtn.setAttribute('aria-pressed', 'true');
    autoBtn.textContent = '⏸ Pausar la guía';
    msg.textContent = 'Solo mira el punto y respira con él.';
    let last = performance.now();
    started = false;
    auto = function frame(now) {
      if (!auto) return;
      const dur = inhaling() ? AUTO_IN : AUTO_OUT;
      const k = Math.min(1, t + (now - last) / dur);
      last = now;
      setProgress(k);
      if (auto && !finished) requestAnimationFrame(auto);
    };
    requestAnimationFrame(auto);
  }
  function stopAuto() {
    auto = null;
    if (autoBtn) { autoBtn.setAttribute('aria-pressed', 'false'); autoBtn.textContent = '✨ Que el punto me guíe'; }
  }

  function reset() {
    stopAuto();
    edge = 0; t = 0; started = false; finished = false;
    svg.classList.remove('is-done');
    guide.style.display = '';
    label.textContent = 'Pon el dedo en el punto que brilla y llévalo hacia la primera punta.';
    msg.textContent = '';
    monster.setState('idle');
    paint();
  }

  function enter() { reset(); monster.setState('hello', { duration: 1200, then: 'idle' }); }
  function leave() { stopAuto(); RC.Audio.hush(); }

  return { init: init, enter: enter, leave: leave };
})();
