/* =========================================================
   Voz de Nubi: guion de frases grabadas y lector de clips
   - El guion se arma a partir de la configuración (emociones,
     preguntas, tamaños y respiración): si cambia un texto, la
     grabadora (tools/grabar-voz.html) lo marca como pendiente.
   - Las grabaciones viven en assets/voz/<id>.wav y la lista de las
     que existen en assets/voz/voz.js (la escribe la grabadora).
   - Para leer un texto, se parte en frases conocidas, de la más
     larga a la más corta. Si falta alguna, se usa la voz del sistema
     para todo el texto (nunca se mezclan dos voces en una lectura).
   ========================================================= */
window.RC = window.RC || {};

RC.Voice = (function () {
  'use strict';

  const DIR = 'assets/voz/';

  function m(s) { return s.replace(/\{m\}/g, (RC.CONFIG && RC.CONFIG.mascotName) || 'Nubi'); }

  /* ---------- Guion: una entrada por clip ----------
     group: sección de la grabadora · note: indicación para quien graba */
  function script() {
    const lines = [];
    function add(id, group, text, note) { lines.push({ id: id, group: group, text: m(text), note: note || '' }); }

    add('bienvenida', 'Bienvenida', '¡Hola! Soy {m}. Juntos vamos a conocer nuestras emociones y a encontrar la calma.', 'Alegre, como quien saluda a un amigo nuevo.');

    (RC.EMOTIONS || []).forEach(function (e) {
      add('emo-' + e.id, 'Conoce las emociones',
        e.name + '. ' + e.short + ' En el cuerpo: ' + e.body + ' Puede aparecer cuando ' + e.when + ' Una idea: ' + e.idea,
        'Despacio y con pausas entre las partes. Sin dramatizar la emoción.');
    });

    (RC.QUESTIONS || []).forEach(function (q) {
      add('quiz-' + q.id, '¿Qué siente {m}?', q.text, 'Como quien cuenta un cuento.');
    });
    add('quiz-pregunta', '¿Qué siente {m}?', '¿Qué siente {m}? Las opciones son:', 'Pregunta con curiosidad, sin apuro.');
    (RC.EMOTIONS || []).forEach(function (e) {
      add('nombre-' + e.id, '¿Qué siente {m}?', e.name, 'Solo la palabra, con tono neutro (se encadena con las demás).');
    });

    (RC.EMOTIONS || []).forEach(function (e) {
      const name = e.name.toLowerCase();
      add('int-pregunta-' + e.id, '¿Qué tan grande es?',
        '¿Qué tan grande es tu ' + name + ' ahora? Elige un número del 1 al 5. Uno es pequeñita y cinco es muy grande.',
        'Lee los números en palabras: «del uno al cinco».');
    });
    add('int-gracias', '¿Qué tan grande es?', 'Gracias por contármelo.', 'Cálido y tranquilo.');
    (RC.EMOTIONS || []).forEach(function (e) {
      add('int-tu-' + e.id, '¿Qué tan grande es?', 'Tu ' + e.name.toLowerCase() + ' es', 'Se encadena con el tamaño: deja la voz «abierta», sin cerrar la frase.');
    });
    (RC.LEVELS || []).forEach(function (L) {
      add('int-nivel-' + L.n, '¿Qué tan grande es?', L.name + ', tamaño ' + L.n + '.', 'Continúa la frase anterior. El número en palabras.');
      add('int-texto-' + L.n, '¿Qué tan grande es?', L.text, 'Sin juzgar: describe, acompaña.');
    });

    const calm = [];
    function calmLine(text) { if (calm.indexOf(text) === -1) calm.push(text); }
    if (RC.CALM_TEXTS) { calmLine(RC.CALM_TEXTS.idle); calmLine(RC.CALM_TEXTS.paused); calmLine(RC.CALM_TEXTS.fallback); }
    Object.keys(RC.BREATH_MODES || {}).forEach(function (k) {
      ['in', 'hold', 'out', 'rest'].forEach(function (p) { calmLine(RC.BREATH_MODES[k][p].text); });
    });
    calm.forEach(function (t, i) { add('calma-' + (i + 1), 'Rincón de la calma', t, 'Muy despacio y suave, casi susurrado.'); });

    // Juegos nuevos: frases de js/config/voz-juegos.js
    (RC.GAME_VOICE || []).forEach(function (g) {
      Object.keys(g.lines).forEach(function (k) { add(g.game + '-' + k, g.group, g.lines[k], g.note); });
      if (g.game === 'detective') {
        (RC.QUESTIONS || []).forEach(function (q) {
          if (q.body) add('detective-pista-' + q.id, g.group, q.body, 'La pista del cuerpo: despacio, como quien observa.');
        });
      }
    });
    return lines;
  }

  /* ---------- Partir un texto en frases grabadas ---------- */
  function words(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9ñ]+/g, ' ').trim().split(' ').filter(Boolean);
  }

  let index = null;
  function buildIndex() {
    index = {};
    script().forEach(function (l) {
      const w = words(l.text);
      if (!w.length) return;
      (index[w[0]] = index[w[0]] || []).push({ id: l.id, w: w });
    });
    Object.keys(index).forEach(function (k) { index[k].sort(function (a, b) { return b.w.length - a.w.length; }); });
  }

  function files() { return RC.VOICE_FILES || {}; }
  function has(id) { return !!files()[id]; }
  function hasAny() { return Object.keys(files()).length > 0; }
  // Cada entrada de assets/voz/voz.js puede ser:
  //   un número  → <id>.wav grabado con tools/grabar-voz.html (el número evita la caché)
  //   "mp3"      → <id>.mp3 hecho con otra herramienta
  //   { file, start, end } → un trozo (en segundos) de un archivo con varias palabras
  function src(id) {
    const v = files()[id];
    if (v && typeof v === 'object') return { src: DIR + v.file, start: v.start || 0, end: v.end };
    if (typeof v === 'string') return DIR + id + '.' + v;
    return DIR + id + '.wav' + (typeof v === 'number' ? '?v=' + v : '');
  }

  // Devuelve la lista de archivos que dicen el texto completo, o null si falta algo
  function clipsFor(text) {
    if (!hasAny() || !text) return null;
    if (!index) buildIndex();
    const w = words(text), out = [];
    let i = 0;
    while (i < w.length) {
      const cands = index[w[i]] || [];
      let hit = null;
      for (let c = 0; c < cands.length && !hit; c++) {
        const cw = cands[c].w;
        if (i + cw.length > w.length) continue;
        let ok = true;
        for (let j = 0; j < cw.length; j++) if (w[i + j] !== cw[j]) { ok = false; break; }
        if (ok) hit = cands[c];
      }
      if (!hit || !has(hit.id)) return null;
      out.push(src(hit.id));
      i += hit.w.length;
    }
    return out.length ? out : null;
  }

  return { script: script, clipsFor: clipsFor, hasAny: hasAny, words: words, DIR: DIR };
})();
