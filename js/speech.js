/* =========================================================
   Lectura en voz alta
   Apoyo para quienes aún no leen con fluidez (1.º grado).
   1. Si el texto está grabado con la voz de Nubi (assets/voz/),
      se reproducen esas grabaciones, una tras otra.
   2. Si falta alguna, se usa la voz instalada en el equipo
      (Web Speech API) como respaldo, para todo el texto.
   Mientras habla, avisa con el evento «rc:speech» para que el
   fondo baje y Nubi ponga cara de hablar.
   ========================================================= */
window.RC = window.RC || {};

RC.Speech = (function () {
  'use strict';

  const synth = window.speechSynthesis;
  const tts = !!(synth && window.SpeechSynthesisUtterance);
  function hasClips() { return !!(RC.Voice && RC.Voice.hasAny() && window.Audio); }
  const supported = tts || hasClips();
  const PREFERRED = ['es-co', 'es-419', 'es-mx', 'es-us', 'es-es'];
  const VOLUME = 0.85;      // la voz va por encima de los efectos y del fondo
  const GAP = 140;          // pausa breve entre frases encadenadas (ms)
  let voice = null;
  let current = null;

  function pickVoice() {
    if (!tts) return;
    const voices = synth.getVoices();
    for (let i = 0; i < PREFERRED.length; i++) {
      const v = voices.find(function (x) { return x.lang.replace('_', '-').toLowerCase() === PREFERRED[i]; });
      if (v) { voice = v; return; }
    }
    voice = voices.find(function (x) { return /^es/i.test(x.lang); }) || null;
  }

  if (tts) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  if (!supported) document.documentElement.classList.add('no-speech');

  function signal(on) { document.dispatchEvent(new CustomEvent('rc:speech', { detail: { speaking: on } })); }

  // Termina la lectura actual (una sola vez) y avisa
  function finish(c) {
    if (!current || current !== c) return;
    current = null;
    if (c.onEnd) c.onEnd();
    signal(false);
  }

  function stop() {
    const c = current;
    if (!c) { if (tts) synth.cancel(); return; }
    if (c.audio) { c.audio.pause(); c.audio.src = ''; }
    clearTimeout(c.timer);
    clearTimeout(c.cut);
    if (tts) synth.cancel();
    finish(c);
  }

  // Reproduce las grabaciones de Nubi una tras otra
  function playClips(list, c) {
    let i = 0;
    // Todas las frases se precargan al empezar, para que no haya huecos entre ellas
    // Un clip puede ser un archivo entero o un trozo { src, start, end } de un archivo con varias palabras
    const audios = list.map(function (s) { const a = new Audio(); a.preload = 'auto'; a.src = typeof s === 'string' ? s : s.src; return a; });
    function playAt() {
      if (current !== c) return;
      const a = audios[i];
      c.audio = a;
      a.volume = VOLUME;
      const seg = typeof list[i] === 'string' ? null : list[i];
      let done = false;
      function next() {
        if (done || current !== c) return;
        done = true;
        clearTimeout(c.cut);
        i++;
        if (i < list.length) c.timer = setTimeout(function () { playAt(); }, GAP);
        else finish(c);
      }
      a.onended = next;
      if (seg) {
        try { a.currentTime = seg.start; } catch (e) { /* se ajusta al cargar */ }
        // Si el salto no se aplicó antes de sonar, se intenta una sola vez más
        let fixed = false;
        a.onplaying = function () {
          if (!fixed && a.currentTime < seg.start - 0.1) { fixed = true; try { a.currentTime = seg.start; } catch (e) { /* sin salto */ } }
          clearTimeout(c.cut);
          c.cut = setTimeout(function () { a.pause(); next(); }, Math.max(0, (seg.end - a.currentTime) * 1000));
        };
      }
      a.onerror = function () {
        // Si una grabación no carga, se lee el texto con la voz del equipo
        if (current !== c) return;
        if (tts) speakTTS(c.text, c); else finish(c);
      };
      const p = a.play();
      if (p && p.catch) p.catch(function () { if (current === c) { if (tts) speakTTS(c.text, c); else finish(c); } });
    }
    playAt();
  }

  function speakTTS(text, c) {
    c.audio = null;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice ? voice.lang : 'es-CO';
    if (voice) u.voice = voice;
    // Tono alto y ritmo vivo, cercano a la voz de Nube (Entre recreos usa 1.64 y 1.04)
    u.rate = 1.0;
    u.pitch = 1.55;
    u.onend = u.onerror = function () { finish(c); };
    synth.speak(u);
  }

  function say(text, onEnd) {
    if (!supported || !text) return false;
    stop();
    const c = { text: text, onEnd: onEnd, audio: null, timer: null };
    const list = hasClips() ? RC.Voice.clipsFor(text) : null;
    if (!list && !tts) return false;
    current = c;
    signal(true);
    if (list) playClips(list, c); else speakTTS(text, c);
    return true;
  }

  return { supported: supported, say: say, stop: stop, usesVoice: function (text) { return !!(hasClips() && RC.Voice.clipsFor(text)); } };
})();
