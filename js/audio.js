/* =========================================================
   Sonidos estilo ASMR, sintetizados en el navegador (Web Audio API)
   - Todo se genera con código: funciona sin internet y sin archivos.
   - Carácter: suave, cercano y cálido. Sin ataques bruscos, sin agudos
     chillones y sin sonidos de «error».
   - Texturas: toques de madera, gotas y burbujas, kalimba, roce de papel,
     respiración de aire y paisajes de fondo (brisa, aves lejanas, lluvia).
   - El AudioContext se crea en el primer gesto del usuario
     (respeta las reglas de reproducción automática).
   - Solo se guardan en localStorage las preferencias de sonido y de fondo.
   ========================================================= */
window.RC = window.RC || {};

RC.Audio = (function () {
  'use strict';

  const KEY = 'rincon-calma:prefs';

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* almacenamiento no disponible */ }
  }

  const prefs = Object.assign({ sound: true, ambient: true }, loadPrefs());
  let ctx = null;
  let dry = null;      // entrada directa (sonido cercano)
  let wet = null;      // entrada a la reverberación (aire, espacio)
  let noise = null;    // búferes de ruido reutilizables

  /* ---------- Cadena de salida ----------
     sonidos → (seco + reverberación) → filtro cálido → compresor suave → salida */
  function ensure() {
    if (!prefs.sound) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();

      const warm = ctx.createBiquadFilter();       // recorta agudos ásperos
      warm.type = 'lowpass'; warm.frequency.value = 6200; warm.Q.value = 0.5;

      const comp = ctx.createDynamicsCompressor(); // nivela sin aplastar
      comp.threshold.value = -22; comp.knee.value = 18; comp.ratio.value = 3;
      comp.attack.value = 0.01; comp.release.value = 0.25;

      const out = ctx.createGain(); out.gain.value = 0.55;

      dry = ctx.createGain(); dry.gain.value = 1;
      const verb = ctx.createConvolver(); verb.buffer = impulse(2.4, 2.8);
      const verbTone = ctx.createBiquadFilter(); verbTone.type = 'lowpass'; verbTone.frequency.value = 3800;
      const verbLevel = ctx.createGain(); verbLevel.gain.value = 0.32;
      wet = ctx.createGain(); wet.gain.value = 1;

      dry.connect(warm);
      wet.connect(verb); verb.connect(verbTone); verbTone.connect(verbLevel); verbLevel.connect(warm);
      warm.connect(comp); comp.connect(out); out.connect(ctx.destination);

      noise = makeNoise();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Reverberación generada: ruido estéreo que se apaga poco a poco (una sala suave)
  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  // Ruido blanco, rosa (más suave) y marrón (grave, como lluvia lejana o viento)
  function makeNoise() {
    const len = ctx.sampleRate * 3;
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const pink = ctx.createBuffer(1, len, ctx.sampleRate);
    const brown = ctx.createBuffer(1, len, ctx.sampleRate);
    const w = white.getChannelData(0), p = pink.getChannelData(0), br = brown.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const x = Math.random() * 2 - 1;
      w[i] = x;
      b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759;
      b2 = 0.96900 * b2 + x * 0.1538520; b3 = 0.86650 * b3 + x * 0.3104856;
      b4 = 0.55000 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.0168980;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11; b6 = x * 0.115926;
      last = (last + 0.02 * x) / 1.02; br[i] = last * 3.5;
    }
    return { white: white, pink: pink, brown: brown };
  }

  /* ---------- Utilidades ---------- */
  function at(o) { return ctx.currentTime + ((o && o.t) || 0); }

  // Envolvente sin clics: sube en «a» segundos y se apaga en «d»
  function env(g, now, vol, a, d) {
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + a);
    g.gain.exponentialRampToValueAtTime(0.0001, now + a + d);
  }

  // Envía un nodo a la salida, con algo de reverberación y paneo opcional
  function send(node, o) {
    let last = node;
    if (o && typeof o.pan === 'number' && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = o.pan; node.connect(p); last = p;
    }
    const to = route || { dry: dry, wet: wet };
    last.connect(to.dry);
    const r = ctx.createGain(); r.gain.value = (o && typeof o.verb === 'number') ? o.verb : 0.35;
    last.connect(r); r.connect(to.wet);
  }

  /* ---------- Instrumentos ---------- */

  // Kalimba: fundamental + parciales inarmónicos que se apagan rápido (sonido de lengüeta)
  function kalimba(freq, o) {
    o = o || {};
    const now = at(o), vol = o.vol || 0.14, dur = o.dur || 1.4;
    const bus = ctx.createGain(); bus.gain.value = 1;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = o.bright || 3200;
    [[1, 1, dur], [2.76, 0.22, dur * 0.35], [5.4, 0.08, dur * 0.18]].forEach(function (pt) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq * pt[0];
      env(g, now, vol * pt[1], 0.006, pt[2]);
      osc.connect(g); g.connect(tone);
      osc.start(now); osc.stop(now + pt[2] + 0.05);
    });
    tone.connect(bus); send(bus, { pan: o.pan, verb: o.verb == null ? 0.45 : o.verb });
  }

  // Toque de madera: un golpecito grave y un roce corto (como un dedo sobre una mesa)
  function tap(o) {
    o = o || {};
    const now = at(o), vol = o.vol || 0.12;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(o.freq || 240, now);
    osc.frequency.exponentialRampToValueAtTime((o.freq || 240) * 0.6, now + 0.06);
    env(g, now, vol, 0.003, 0.07);
    osc.connect(g); osc.start(now); osc.stop(now + 0.1);

    const src = ctx.createBufferSource(); src.buffer = noise.pink;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = o.click || 1800; bp.Q.value = 1.6;
    const ng = ctx.createGain(); env(ng, now, vol * 0.5, 0.002, 0.035);
    src.connect(bp); bp.connect(ng);
    src.start(now, Math.random() * 2, 0.06);

    const mix = ctx.createGain(); g.connect(mix); ng.connect(mix);
    send(mix, { pan: o.pan, verb: 0.15 });
  }

  // Gota o burbuja: un tono que sube rápido, como una gota sobre agua
  function drop(o) {
    o = o || {};
    const now = at(o), vol = o.vol || 0.09, f = o.freq || 700;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * (o.rise || 2.1), now + (o.len || 0.07));
    env(g, now, vol, 0.004, (o.len || 0.07) + 0.06);
    osc.connect(g); osc.start(now); osc.stop(now + 0.2);
    send(g, { pan: o.pan, verb: o.verb == null ? 0.4 : o.verb });
  }

  // Roce de papel o pincel: ruido rosa filtrado que barre de grave a agudo
  function brush(o) {
    o = o || {};
    const now = at(o), dur = o.dur || 0.4, vol = o.vol || 0.05;
    const src = ctx.createBufferSource(); src.buffer = noise.pink;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(o.from || 500, now);
    bp.frequency.exponentialRampToValueAtTime(o.to || 2400, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp); bp.connect(g);
    src.start(now, Math.random() * 2, dur + 0.05);
    send(g, { pan: o.pan, verb: 0.25 });
  }

  // Campanita lejana: seno muy suave con cola larga de reverberación
  function bell(freq, o) {
    o = o || {};
    const now = at(o), vol = o.vol || 0.04, dur = o.dur || 2.2;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    env(g, now, vol, 0.02, dur);
    osc.connect(g); osc.start(now); osc.stop(now + dur + 0.1);
    send(g, { pan: o.pan, verb: 0.9 });
  }

  // Escala pentatónica de Do: cualquier combinación suena bien y no tiene tensión
  const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

  /* ---------- Respiración: aire que entra y sale ---------- */
  let breathVoice = null;
  function hush() {
    if (!ctx || !breathVoice) return;
    const v = breathVoice; breathVoice = null;
    const now = ctx.currentTime;
    v.g.gain.cancelScheduledValues(now);
    v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), now);
    v.g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    try { v.src.stop(now + 0.45); v.hum.stop(now + 0.45); } catch (e) { /* ya detenido */ }
  }
  function breath(sec, inhale) {
    hush();
    const now = ctx.currentTime, dur = Math.max(1, sec);
    // Aire: ruido rosa con un filtro que se abre al inhalar y se cierra al exhalar
    const src = ctx.createBufferSource(); src.buffer = noise.pink; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(inhale ? 380 : 1300, now);
    bp.frequency.exponentialRampToValueAtTime(inhale ? 1300 : 320, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(inhale ? 0.2 : 0.22, now + dur * (inhale ? 0.7 : 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    // Zumbido cálido debajo, casi imperceptible, que acompaña la subida o la bajada
    const hum = ctx.createOscillator(), hg = ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(inhale ? 196 : 261.63, now);
    hum.frequency.exponentialRampToValueAtTime(inhale ? 261.63 : 196, now + dur);
    hg.gain.setValueAtTime(0.0001, now);
    hg.gain.exponentialRampToValueAtTime(0.05, now + dur * 0.5);
    hg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp); bp.connect(g); hum.connect(hg); hg.connect(g);
    src.start(now, Math.random() * 2); src.stop(now + dur + 0.1);
    hum.start(now); hum.stop(now + dur + 0.1);
    send(g, { verb: 0.5 });
    breathVoice = { src: src, hum: hum, g: g };
  }

  /* ---------- Paisajes sonoros de fondo ----------
     Cada zona de la app tiene su propio fondo, muy bajo y por debajo de los efectos:
       day   → brisa suave y algún pájaro lejano (bienvenida, menú y guía)
       focus → solo una brisa muy baja, para no distraer (actividades)
       calm  → lluvia suave con gotitas y kalimba lejana (Rincón de la calma)
     Al cambiar de zona, un paisaje se desvanece mientras entra el otro.
     Todo pasa por un bus propio que baja solo mientras suena «Escuchar». */
  const FADE = 2.5;          // segundos de entrada y salida
  const DUCK = 0.2;          // nivel del fondo mientras habla la voz
  let amb = null;            // bus del fondo: { dry, wet }
  let route = null;          // destino temporal de send() (para enviar al bus del fondo)
  let scene = null;          // paisaje que suena
  let sceneWanted = null;    // paisaje pedido por la pantalla actual
  let unlocked = false;      // el audio solo arranca tras un gesto del usuario
  let speaking = false;

  function ambBus() {
    if (!amb) {
      amb = { dry: ctx.createGain(), wet: ctx.createGain() };
      amb.dry.connect(dry); amb.wet.connect(wet);
      const v = speaking ? DUCK : 1;
      amb.dry.gain.value = v; amb.wet.gain.value = v;
    }
    return amb;
  }
  // Ejecuta instrumentos sueltos (gotas, kalimba, roces) enviándolos al bus del fondo
  function toAmb(fn) { route = ambBus(); try { fn(); } finally { route = null; } }

  // Bajar el fondo mientras se lee en voz alta, y volver a subirlo después
  function duck(on) {
    speaking = !!on;
    if (!ctx || !amb) return;
    const now = ctx.currentTime, v = on ? DUCK : 1;
    [amb.dry.gain, amb.wet.gain].forEach(function (p) {
      p.cancelScheduledValues(now);
      p.setValueAtTime(p.value, now);
      p.setTargetAtTime(v, now, on ? 0.15 : 0.6);   // baja rápido, sube despacio
    });
  }
  document.addEventListener('rc:speech', function (e) { duck(e.detail && e.detail.speaking); });

  // Temporizador que solo actúa con el audio en marcha y se reprograma solo
  function every(minMs, maxMs, fn, firstMs) {
    let id = null, alive = true;
    (function next(delay) {
      id = setTimeout(function () {
        if (!alive) return;
        if (ctx && ctx.state === 'running') { try { fn(); } catch (e) { /* nunca romper la app */ } }
        next(minMs + Math.random() * (maxMs - minMs));
      }, delay);
    })(firstMs != null ? firstMs : minMs + Math.random() * (maxMs - minMs));
    return function () { alive = false; clearTimeout(id); };
  }

  // Ganancia de un paisaje: entra despacio y sabe salir despacio
  function sceneGain(level) {
    const g = ctx.createGain(), now = ctx.currentTime;
    // Entra rápido al principio y se asienta; el que sale baja en línea recta:
    // así, en el cruce, la suma nunca deja un hueco de silencio
    g.gain.setValueAtTime(0, now);
    g.gain.setTargetAtTime(level, now, FADE / 3);
    return g;
  }
  function fadeOut(g, nodes, stops) {
    const now = ctx.currentTime;
    stops.forEach(function (s) { s(); });
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + FADE);
    nodes.forEach(function (n) { try { n.stop(now + FADE + 0.1); } catch (e) { /* ya detenido */ } });
  }

  /* Brisa: dos capas de ruido rosa, una a cada lado, filtradas como aire que pasa.
     Cada cierto tiempo llega una ráfaga suave: el filtro se abre y el volumen sube un poco. */
  function windLayer(out, strength) {
    const nodes = [], stops = [];
    [-0.55, 0.55].forEach(function (pan, i) {
      const src = ctx.createBufferSource(); src.buffer = noise.pink; src.loop = true;
      src.playbackRate.value = 0.9 + i * 0.13;              // las dos capas no coinciden
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.55; bp.frequency.value = 480;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
      const g = ctx.createGain(); g.gain.value = 0.7;
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      src.connect(bp); bp.connect(lp); lp.connect(g);
      if (p) { p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out);
      src.start(ctx.currentTime, Math.random() * 2.5);
      nodes.push(src);
      // Ráfagas: cada capa respira a su propio ritmo
      stops.push(every(3500, 8500, function () {
        const now = ctx.currentTime, tc = 1 + Math.random() * 1.4;
        const gust = Math.random();
        bp.frequency.setTargetAtTime(380 + gust * 520, now, tc);
        g.gain.setTargetAtTime(0.45 + gust * 0.6, now, tc);
      }, 400 + i * 1700));
    });
    // De vez en cuando, hojas que se rozan con la ráfaga
    if (strength > 0.6) {
      stops.push(every(9000, 17000, function () {
        toAmb(function () {
          brush({ dur: 1.4 + Math.random(), vol: 0.012 + Math.random() * 0.008, from: 1400, to: 3200, pan: Math.random() * 1.4 - 0.7 });
        });
      }));
    }
    return { nodes: nodes, stops: stops };
  }

  /* Aves lejanas: tres «especies» inventadas, siempre suaves y con mucho aire alrededor.
     Se oyen a los lados, nunca al frente, para que se sientan lejos. */
  function birdNote(t, f0, f1, len, vol, pan) {
    const now = ctx.currentTime + t;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + len);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.02, len * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, now + len + 0.03);
    osc.connect(g); osc.start(now); osc.stop(now + len + 0.08);
    send(g, { pan: pan, verb: 0.75 });
  }
  const BIRDS = [
    // Gorrioncito: 2 a 5 píos cortos que bajan
    function (pan) {
      const n = 2 + Math.floor(Math.random() * 4), f = 2900 + Math.random() * 900, vol = 0.02 + Math.random() * 0.007;
      for (let i = 0; i < n; i++) birdNote(i * (0.11 + Math.random() * 0.05), f * (1 + Math.random() * 0.08), f * 0.72, 0.06, vol, pan);
    },
    // Trino: notas muy rápidas, casi un temblor
    function (pan) {
      const n = 7 + Math.floor(Math.random() * 6), f = 3100 + Math.random() * 500, vol = 0.013;
      for (let i = 0; i < n; i++) birdNote(i * 0.048, f * (i % 2 ? 1.06 : 1), f * (i % 2 ? 0.98 : 1.04), 0.035, vol, pan);
    },
    // Silbido: dos notas lentas, una sube y la otra baja («fii-uu»)
    function (pan) {
      const f = 1700 + Math.random() * 500, vol = 0.017;
      birdNote(0, f, f * 1.3, 0.24, vol, pan);
      birdNote(0.34, f * 1.25, f * 0.92, 0.3, vol * 0.9, pan);
    }
  ];
  function birds() {
    return every(9000, 20000, function () {
      const side = Math.random() < 0.5 ? -1 : 1;
      const pan = side * (0.45 + Math.random() * 0.45);
      const sing = BIRDS[Math.floor(Math.random() * BIRDS.length)];
      toAmb(function () {
        sing(pan);
        // A veces otro pájaro contesta desde el otro lado
        if (Math.random() < 0.35) setTimeout(function () { if (scene) toAmb(function () { sing(-pan * 0.8); }); }, 900 + Math.random() * 900);
      });
    }, 3000 + Math.random() * 3000);
  }

  // Lluvia suave: ruido marrón muy filtrado con un vaivén lento como olas,
  // gotitas sueltas y, de vez en cuando, una nota lejana de kalimba
  function rainLayer(out) {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noise.brown; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3;
    const lfo = ctx.createOscillator(), lfoAmt = ctx.createGain();
    lfo.frequency.value = 0.06; lfoAmt.gain.value = 260;
    lfo.connect(lfoAmt); lfoAmt.connect(lp.frequency);
    src.connect(lp); lp.connect(out);
    src.start(now); lfo.start(now);
    const stops = [
      every(500, 2100, function () {
        toAmb(function () { drop({ freq: 900 + Math.random() * 900, vol: 0.018 + Math.random() * 0.015, pan: Math.random() * 1.6 - 0.8, verb: 0.6 }); });
      }),
      every(7000, 14000, function () {
        toAmb(function () { kalimba(PENTA[3 + Math.floor(Math.random() * 6)], { vol: 0.035, dur: 2.2, pan: Math.random() * 1.2 - 0.6, verb: 0.9, bright: 2200 }); });
      })
    ];
    return { nodes: [src, lfo], stops: stops };
  }

  const SCENES = {
    day: function () {
      const g = sceneGain(0.11);
      const w = windLayer(g, 1);
      toAmb(function () { send(g, { verb: 0.3 }); });
      return { g: g, nodes: w.nodes, stops: w.stops.concat([birds()]) };
    },
    focus: function () {
      const g = sceneGain(0.05);
      const w = windLayer(g, 0.4);
      toAmb(function () { send(g, { verb: 0.3 }); });
      return { g: g, nodes: w.nodes, stops: w.stops };
    },
    calm: function () {
      const g = sceneGain(0.05);
      const r = rainLayer(g);
      toAmb(function () { send(g, { verb: 0.3 }); });
      return { g: g, nodes: r.nodes, stops: r.stops };
    }
  };

  /* ---------- Sonidos sueltos de la vereda (juego «Sonidos de la vereda») ----------
     Cada uno suena unos segundos, al frente y más fuerte que el fondo. */
  let spotNow = null;
  function stopSpot() {
    if (!spotNow || !ctx) return;
    const s = spotNow; spotNow = null;
    clearTimeout(s.timer);
    s.stops.forEach(function (f) { f(); });
    const now = ctx.currentTime;
    [s.dry.gain, s.wet.gain].forEach(function (p) {
      p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(0, now + 0.6);
    });
    s.nodes.forEach(function (n) { try { n.stop(now + 0.7); } catch (e) { /* ya detenido */ } });
  }
  function loopNoise(buf, rate) {
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    if (rate) src.playbackRate.value = rate;
    src.start(ctx.currentTime, Math.random() * 2);
    return src;
  }
  function spot(kind, sec, onEnd) {
    if (!ensure()) { if (onEnd) setTimeout(onEnd, 300); return; }
    stopSpot();
    const now = ctx.currentTime;
    const d = ctx.createGain(), w = ctx.createGain();
    d.gain.setValueAtTime(0, now); d.gain.linearRampToValueAtTime(1, now + 0.4);
    w.gain.setValueAtTime(0, now); w.gain.linearRampToValueAtTime(1, now + 0.4);
    d.connect(dry); w.connect(wet);
    const bus = { dry: d, wet: w };
    const s = { dry: d, wet: w, nodes: [], stops: [] };
    const inBus = function (fn) { return function () { route = bus; try { fn(); } finally { route = null; } }; };
    const loud = function (level) { const g = ctx.createGain(); g.gain.value = level; g.connect(d); return g; };

    if (kind === 'pajaros') {
      const g = ctx.createGain(); g.gain.value = 4.5; g.connect(d);
      const wg = ctx.createGain(); wg.gain.value = 4.5; wg.connect(w);
      const birdBus = { dry: g, wet: wg };
      const sing = function () { route = birdBus; try { BIRDS[Math.floor(Math.random() * BIRDS.length)](Math.random() * 1.4 - 0.7); } finally { route = null; } };
      sing();
      s.stops.push(every(500, 1300, sing));
    } else if (kind === 'rio') {
      [700, 1250].forEach(function (f, i) {
        const src = loopNoise(noise.pink, 0.9 + i * 0.2);
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2;
        const lfo = ctx.createOscillator(), amt = ctx.createGain();
        lfo.frequency.value = 2.5 + i * 1.7; amt.gain.value = f * 0.35;
        lfo.connect(amt); amt.connect(bp.frequency); lfo.start(now);
        src.connect(bp); bp.connect(loud(0.55));
        s.nodes.push(src, lfo);
      });
      s.stops.push(every(90, 320, inBus(function () {
        drop({ freq: 450 + Math.random() * 700, rise: 1.6 + Math.random(), len: 0.05, vol: 0.05 + Math.random() * 0.04, pan: Math.random() * 1.2 - 0.6, verb: 0.3 });
      })));
    } else if (kind === 'lluvia') {
      const src = loopNoise(noise.brown);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
      src.connect(lp); lp.connect(loud(0.6));
      const hiss = loopNoise(noise.pink, 1.3);
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3500;
      hiss.connect(hp); hp.connect(loud(0.18));
      s.nodes.push(src, hiss);
      s.stops.push(every(60, 200, inBus(function () {
        drop({ freq: 1100 + Math.random() * 1400, vol: 0.03 + Math.random() * 0.03, pan: Math.random() * 1.8 - 0.9, verb: 0.5 });
      })));
    } else if (kind === 'viento') {
      const wl = windLayer(loud(1.6), 1);
      s.nodes = s.nodes.concat(wl.nodes); s.stops = s.stops.concat(wl.stops);
      s.stops.push(every(900, 1800, inBus(function () {
        brush({ dur: 1.2 + Math.random(), vol: 0.05, from: 300, to: 1400, pan: Math.random() * 1.4 - 0.7 });
      }), 200));
    } else if (kind === 'campana') {
      inBus(function () {
        for (let i = 0; i < 10; i++) bell(i % 2 ? PENTA[7] : PENTA[9], { t: i * 0.32, vol: 0.12, dur: 1.4 });
      })();
      s.stops.push(every(3200, 3200, inBus(function () {
        for (let i = 0; i < 10; i++) bell(i % 2 ? PENTA[7] : PENTA[9], { t: i * 0.32, vol: 0.12, dur: 1.4 });
      })));
    }
    spotNow = s;
    s.timer = setTimeout(function () { if (spotNow === s) stopSpot(); if (onEnd) onEnd(); }, (sec || 4.5) * 1000);
  }

  function ambientOn() { return prefs.sound && prefs.ambient; }

  // Pone el paisaje que corresponde (o ninguno) con un fundido cruzado
  function applyScene() {
    const want = (ambientOn() && unlocked) ? sceneWanted : null;
    if (scene && scene.name === want) return;
    if (scene) { const s = scene; scene = null; try { fadeOut(s.g, s.nodes, s.stops); } catch (e) { /* sin audio */ } }
    if (!want || !SCENES[want] || !ensure()) return;
    try { scene = SCENES[want](); scene.name = want; } catch (e) { scene = null; }
  }
  function setScene(name) { sceneWanted = SCENES[name] ? name : null; applyScene(); }

  /* ---------- Balbuceo de Nubi: su «idioma» sin palabras ----------
     Una voz aguda y suave (diente de sierra muy filtrado) pasa por dos
     filtros que forman las vocales, como hace la boca. Cada sílaba tiene
     su consonante (m, b, p: labios; j, h: aire) y su curva de tono. */
  const VOWELS = { a: [950, 1550], e: [580, 2250], i: [400, 2750], o: [620, 1050], u: [430, 920] };
  const BABBLE = {
    // «mu-bí»: saludo que sube al final
    hello: [['m', 'u', 0.14, 1.0, 1.04], ['b', 'i', 0.22, 1.12, 1.34]],
    // «ji-ji-ji-ji»: risita que baja
    giggle: [['j', 'i', 0.07, 1.32, 1.25], ['j', 'i', 0.07, 1.26, 1.18], ['j', 'i', 0.07, 1.2, 1.1], ['j', 'e', 0.1, 1.12, 1.0]],
    // «mmm-hm»: pensando, bajito y cerrado
    think: [['m', 'u', 0.4, 1.0, 0.92], ['h', 'u', 0.22, 0.94, 1.08]],
    // «u-pí-i»: celebración que sube
    cheer: [['', 'u', 0.11, 1.0, 1.1], ['p', 'i', 0.12, 1.2, 1.26], ['', 'i', 0.26, 1.34, 1.55]]
  };
  function babble(kind) {
    const pat = BABBLE[kind];
    if (!pat) return;
    const t0 = ctx.currentTime + 0.02;
    const base = 400 * (0.96 + Math.random() * 0.08);          // nunca suena dos veces igual
    const closed = kind === 'think';

    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    const vib = ctx.createOscillator(), vibAmt = ctx.createGain();
    vib.frequency.value = 5.5; vibAmt.gain.value = base * 0.012;
    vib.connect(vibAmt); vibAmt.connect(osc.frequency);
    const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = closed ? 1400 : 3000; soft.Q.value = 0.5;
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 5;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 7;
    const g1 = ctx.createGain(); g1.gain.value = 1;
    const g2 = ctx.createGain(); g2.gain.value = closed ? 0.25 : 0.6;
    const body = ctx.createGain(); body.gain.value = 0.12;      // un poco de la voz sin filtrar: cuerpo
    const amp = ctx.createGain(); amp.gain.value = 0.0001;
    osc.connect(soft); soft.connect(f1); soft.connect(f2); soft.connect(body);
    f1.connect(g1); f2.connect(g2); g1.connect(amp); g2.connect(amp); body.connect(amp);
    send(amp, { pan: 0, verb: 0.3 });

    const VOL = closed ? 0.26 : 0.36;   // por debajo de la celebración; pensar es más bajito
    let t = t0;
    pat.forEach(function (s) {
      const cons = s[0], v = VOWELS[s[1]], len = s[2];
      const p0 = base * s[3], p1 = base * s[4];
      osc.frequency.setValueAtTime(p0, t);
      osc.frequency.exponentialRampToValueAtTime(p1, t + len);
      // Consonante
      if (cons === 'm') {             // labios cerrados: sonido nasal y bajito
        f1.frequency.setValueAtTime(260, t); f2.frequency.setValueAtTime(1000, t);
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.exponentialRampToValueAtTime(VOL * 0.35, t + 0.03);
        f1.frequency.setTargetAtTime(v[0], t + 0.05, 0.02); f2.frequency.setTargetAtTime(v[1], t + 0.05, 0.02);
        amp.gain.setTargetAtTime(VOL, t + 0.05, 0.02);
      } else if (cons === 'b' || cons === 'p') {   // labios que se abren de golpe
        f1.frequency.setValueAtTime(v[0] * 0.6, t); f2.frequency.setValueAtTime(v[1] * 0.8, t);
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.exponentialRampToValueAtTime(VOL, t + 0.018);
        f1.frequency.setTargetAtTime(v[0], t, 0.015); f2.frequency.setTargetAtTime(v[1], t, 0.015);
      } else {                        // vocal directa, o aire (j, h) antes de la vocal
        f1.frequency.setValueAtTime(v[0], t); f2.frequency.setValueAtTime(v[1], t);
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.exponentialRampToValueAtTime(VOL, t + (cons ? 0.03 : 0.025));
        if (cons) {
          const n = ctx.createBufferSource(); n.buffer = noise.pink;
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = cons === 'j' ? 2600 : 1500; bp.Q.value = 1.2;
          const ng = ctx.createGain(); env(ng, t, 0.05, 0.006, 0.045);
          n.connect(bp); bp.connect(ng); send(ng, { verb: 0.2 });
          n.start(t, Math.random() * 2, 0.06);
        }
      }
      // Final de la sílaba y un respiro corto antes de la siguiente
      amp.gain.setTargetAtTime(0.0001, t + len - 0.03, 0.02);
      t += len + 0.035;
    });
    osc.start(t0); vib.start(t0);
    osc.stop(t + 0.15); vib.stop(t + 0.15);
  }

  let lastBabble = 0;
  function nubi(kind) {
    // No habla encima de la voz grabada ni repite una reacción seguida
    if (speaking || !unlocked) return;
    const now = Date.now();
    if (now - lastBabble < 1200) return;
    lastBabble = now;
    babble(kind);
  }

  /* ---------- Catálogo de sonidos de la app ---------- */
  const SOUNDS = {
    // Tocar una tarjeta o un botón: toque de madera con un brillo de kalimba
    select: function () {
      tap({ vol: 0.16, freq: 260 });
      kalimba(PENTA[7], { t: 0.01, vol: 0.05, dur: 0.6, verb: 0.3 });
    },
    // Confirmar: dos notas que suben una quinta, cálidas
    confirm: function () {
      tap({ vol: 0.08, freq: 220 });
      kalimba(PENTA[2], { vol: 0.12, dur: 1.1 });
      kalimba(PENTA[5], { t: 0.12, vol: 0.11, dur: 1.4 });
    },
    // Acierto: tres notas en arpegio y una burbujita
    correct: function () {
      [PENTA[2], PENTA[3], PENTA[5]].forEach(function (f, i) { kalimba(f, { t: i * 0.11, vol: 0.12, dur: 1.4, pan: -0.3 + i * 0.3 }); });
      drop({ t: 0.38, freq: 820, vol: 0.06 });
    },
    // Celebrar: arpegio largo de kalimba y una lluvia de gotitas brillantes
    celebrate: function () {
      [0, 2, 3, 5, 7, 8].forEach(function (k, i) { kalimba(PENTA[k], { t: i * 0.1, vol: 0.11, dur: 1.6, pan: -0.5 + i * 0.2 }); });
      for (let i = 0; i < 7; i++) drop({ t: 0.55 + i * 0.09 + Math.random() * 0.05, freq: 1000 + Math.random() * 800, vol: 0.035, pan: Math.random() * 1.6 - 0.8, verb: 0.6 });
      bell(PENTA[9] * 2, { t: 0.7, vol: 0.02 });
    },
    // Cambio de pantalla: roce suave, como pasar la página de un cuento
    transition: function () { brush({ dur: 0.42, vol: 0.22, from: 450, to: 2200 }); },
    // Respuesta que no coincide: neutra y amable, nunca un «error».
    // Una sola nota media con un toquecito, que invita a pensar otra vez.
    gentle: function () {
      tap({ vol: 0.07, freq: 200 });
      kalimba(PENTA[4], { t: 0.05, vol: 0.08, dur: 1.1, bright: 2200 });
    },
    // Teclado 1–5: cada número es una nota más alta; el volumen no sube
    // (una emoción grande no tiene por qué sonar más fuerte)
    key: function (n) {
      const i = Math.max(1, Math.min(5, n || 1));
      kalimba(PENTA[i + 1], { vol: 0.12, dur: 1.2, pan: (i - 3) * 0.2 });
      if (i >= 4) drop({ t: 0.08, freq: 700 + i * 80, vol: 0.035 });
    },
    // Canción: palmada y pulso suave del ritmo
    clap: function () {
      tap({ vol: 0.16, freq: 170, click: 2600 });
      tap({ t: 0.014, vol: 0.09, freq: 210, click: 3600 });
    },
    beat: function (strong) { tap({ vol: strong ? 0.08 : 0.05, freq: strong ? 150 : 120, click: 900 }); },
    // Tocar a Nubi: una burbuja que hace «blup»
    poke: function () {
      drop({ freq: 380, rise: 2.4, len: 0.09, vol: 0.12, verb: 0.3 });
      drop({ t: 0.1, freq: 620, rise: 1.8, len: 0.06, vol: 0.06, verb: 0.3 });
    },
    // Respiración guiada
    inhale: function (sec) { breath(sec, true); },
    exhale: function (sec) { breath(sec, false); },
    // Nubi reacciona con su balbuceo: hello, giggle, think, cheer
    nubi: function (kind) { nubi(kind); }
  };

  function play(name) {
    if (!prefs.sound || !SOUNDS[name]) return;
    if (!ensure()) return;
    const args = Array.prototype.slice.call(arguments, 1);
    try { SOUNDS[name].apply(null, args); } catch (e) { /* nunca interrumpir la app por el audio */ }
  }

  function setEnabled(on) {
    prefs.sound = !!on;
    savePrefs(prefs);
    if (!on) { hush(); applyScene(); }
    if (ctx) { if (on) ctx.resume(); else ctx.suspend(); }
    if (on) applyScene();
  }

  // Sonidos de fondo: control propio, independiente de los efectos
  function setAmbientEnabled(on) {
    prefs.ambient = !!on;
    savePrefs(prefs);
    applyScene();
  }

  // Desbloquea el audio en el primer toque, sin reproducir nada
  function unlock() {
    if (!prefs.sound) return;
    unlocked = true;
    ensure();
    applyScene();
  }
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true });

  return {
    play: play,
    setEnabled: setEnabled,
    isEnabled: function () { return prefs.sound; },
    setAmbientEnabled: setAmbientEnabled,
    isAmbientEnabled: function () { return prefs.ambient; },
    scene: setScene,
    spot: spot,
    stopSpot: stopSpot,
    unlock: unlock,
    hush: hush
  };
})();
