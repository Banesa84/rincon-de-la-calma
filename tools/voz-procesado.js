/* =========================================================
   Procesado de la voz de Nubi (lo usa tools/grabar-voz.html)
   Convierte la grabación de una persona adulta en la voz de Nubi:
     1. Pasa a mono y a 24 kHz (suficiente para voz y liviano).
     2. Recorta los silencios del principio y del final.
     3. Sube el tono sin acelerar (estirar con WSOLA y volver a muestrear).
     4. Calidez y claridad: filtros suaves, compresor y un poco de aire.
     5. Deja el volumen parejo entre frases y lo guarda como WAV.
   Todo ocurre en el navegador: nada sale del equipo.
   ========================================================= */
window.VozNubi = (function () {
  'use strict';

  const SR = 24000;

  // Tratamientos para elegir el carácter de la voz
  const PRESETS = {
    natural: { label: 'Natural', semis: 0, verb: 0.10, air: 0, warm: 2 },
    peluche: { label: 'Peluche', semis: 3, verb: 0.14, air: 1.5, warm: 3 },
    nube:    { label: 'Nube', semis: 5, verb: 0.2, air: 3, warm: 3.5 },
    // Imita la voz de Nube (Entre recreos), cuyo tono promedio es de unos 420 Hz.
    // Mide el tono de quien graba y calcula cuántos semitonos subir para llegar a la meta.
    comoNube: { label: 'Como Nube', target: 400, maxSemis: 14, semis: 0, verb: 0.16, air: 3.5, warm: 2 }
  };

  /* ---------- Tono promedio de la grabación (autocorrelación) ---------- */
  function medianF0(x) {
    // Se trabaja a 12 kHz para que sea rápido
    const sr = SR / 2, n = Math.floor(x.length / 2), d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = (x[2 * i] + x[2 * i + 1]) / 2;
    const W = Math.round(sr * 0.04), H = Math.round(sr * 0.02);
    const minL = Math.floor(sr / 600), maxL = Math.ceil(sr / 70);
    const found = [];
    for (let i = 0; i + W + maxL < n; i += H) {
      let e = 0;
      for (let k = 0; k < W; k++) e += d[i + k] * d[i + k];
      if (Math.sqrt(e / W) < 0.015) continue;   // silencio o ruido
      let best = 0, bl = 0;
      for (let L = minL; L <= maxL; L++) {
        let s = 0, a = 0, b = 0;
        for (let k = 0; k < W; k++) { const p = d[i + k], q = d[i + k + L]; s += p * q; a += p * p; b += q * q; }
        const c = s / Math.sqrt(a * b + 1e-9);
        if (c > best) { best = c; bl = L; }
      }
      if (best > 0.75) found.push(sr / bl);
    }
    if (found.length < 5) return 0;
    found.sort(function (a, b) { return a - b; });
    return found[Math.floor(found.length / 2)];
  }
  let lastInfo = null;

  /* ---------- 1. Mono, filtro anti-aliasing y 24 kHz ---------- */
  async function prepare(audioBuffer, semis) {
    const len = Math.ceil(audioBuffer.duration * SR);
    const off = new OfflineAudioContext(1, Math.max(1, len), SR);
    const src = off.createBufferSource(); src.buffer = audioBuffer;
    // Al subir el tono, lo que esté cerca del límite se doblaría: se recorta antes
    const limit = Math.min(10500, (SR / 2) * 0.9 / Math.pow(2, Math.max(0, semis) / 12));
    let last = src;
    for (let i = 0; i < 2; i++) {
      const lp = off.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = limit; lp.Q.value = 0.6;
      last.connect(lp); last = lp;
    }
    last.connect(off.destination);
    src.start();
    const r = await off.startRendering();
    return r.getChannelData(0).slice();
  }

  /* ---------- 2. Recortar silencios ---------- */
  function trim(x) {
    const win = Math.round(SR * 0.02), n = Math.floor(x.length / win);
    if (n < 2) return x;
    const rms = new Float32Array(n);
    let peak = 0;
    for (let k = 0; k < n; k++) {
      let s = 0;
      for (let j = 0; j < win; j++) { const v = x[k * win + j]; s += v * v; }
      rms[k] = Math.sqrt(s / win); if (rms[k] > peak) peak = rms[k];
    }
    const thr = Math.max(peak * 0.06, 0.002);
    let a = 0, b = n - 1;
    while (a < n && rms[a] < thr) a++;
    while (b > a && rms[b] < thr) b--;
    if (a >= b) return x;
    const start = Math.max(0, a * win - Math.round(SR * 0.08));
    const end = Math.min(x.length, (b + 1) * win + Math.round(SR * 0.2));
    const y = x.slice(start, end);
    fade(y, Math.round(SR * 0.012), Math.round(SR * 0.06));
    return y;
  }
  function fade(y, inN, outN) {
    for (let i = 0; i < inN && i < y.length; i++) y[i] *= i / inN;
    for (let i = 0; i < outN && i < y.length; i++) y[y.length - 1 - i] *= i / outN;
  }

  /* ---------- 3. Subir el tono sin acelerar ----------
     WSOLA: se estira el audio (más largo, mismo tono) eligiendo en cada
     paso el trozo que mejor empalma con el anterior; después se vuelve a
     muestrear más rápido, que recupera la duración y sube el tono. */
  function stretch(x, factor) {
    const N = Math.round(SR * 0.032) & ~1, H = N / 2, Hin = H / factor, tol = Math.round(SR * 0.01);
    const w = new Float32Array(N);
    for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    const outLen = Math.ceil(x.length * factor) + N;
    const y = new Float32Array(outLen), ws = new Float32Array(outLen);
    let prev = 0, k = 0, end = 0;
    for (; ; k++) {
      const outPos = k * H, nominal = Math.round(k * Hin);
      if (nominal + N + tol >= x.length || outPos + N >= outLen) break;
      let best = nominal;
      if (k > 0) {
        const target = prev + H;   // lo que seguiría naturalmente al trozo anterior
        let bestC = -Infinity;
        for (let d = -tol; d <= tol; d++) {
          const s = nominal + d;
          if (s < 0) continue;
          let c = 0;
          for (let j = 0; j < H; j += 2) c += x[s + j] * x[target + j];
          if (c > bestC) { bestC = c; best = s; }
        }
      }
      for (let j = 0; j < N; j++) { y[outPos + j] += x[best + j] * w[j]; ws[outPos + j] += w[j]; }
      prev = best; end = outPos + N;
    }
    for (let i = 0; i < end; i++) if (ws[i] > 1e-3) y[i] /= ws[i];
    return y.subarray(0, end);
  }
  function resampleBy(x, rate) {
    const n = Math.floor((x.length - 1) / rate), y = new Float32Array(Math.max(0, n));
    for (let i = 0; i < n; i++) {
      const p = i * rate, a = Math.floor(p), f = p - a;
      y[i] = x[a] + (x[a + 1] - x[a]) * f;
    }
    return y;
  }
  function pitch(x, semis) {
    if (!semis) return x;
    const p = Math.pow(2, semis / 12);
    return resampleBy(stretch(x, p), p);
  }

  /* ---------- 4. Calidez, claridad, compresor y aire ---------- */
  function impulse(ctx, seconds, decay) {
    const len = Math.floor(SR * seconds), b = ctx.createBuffer(1, len, SR), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    return b;
  }
  async function color(x, preset) {
    const tail = Math.round(SR * 0.35);
    const off = new OfflineAudioContext(1, x.length + tail, SR);
    const buf = off.createBuffer(1, x.length, SR); buf.copyToChannel(x, 0);
    const src = off.createBufferSource(); src.buffer = buf;
    const hp = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 95; hp.Q.value = 0.7;
    const warm = off.createBiquadFilter(); warm.type = 'lowshelf'; warm.frequency.value = 240; warm.gain.value = preset.warm;
    const box = off.createBiquadFilter(); box.type = 'peaking'; box.frequency.value = 450; box.Q.value = 1.1; box.gain.value = -2;   // menos «caja»
    const clear = off.createBiquadFilter(); clear.type = 'peaking'; clear.frequency.value = 2900; clear.Q.value = 0.9; clear.gain.value = 1.5;
    const air = off.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 6500; air.gain.value = preset.air;
    const ess = off.createBiquadFilter(); ess.type = 'peaking'; ess.frequency.value = 7200; ess.Q.value = 2; ess.gain.value = -3;   // eses suaves
    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -24; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.15;
    const verb = off.createConvolver(); verb.buffer = impulse(off, 0.7, 3.2);
    const vg = off.createGain(); vg.gain.value = preset.verb;
    src.connect(hp); hp.connect(warm); warm.connect(box); box.connect(clear); clear.connect(air); air.connect(ess); ess.connect(comp);
    comp.connect(off.destination); comp.connect(verb); verb.connect(vg); vg.connect(off.destination);
    src.start();
    const r = await off.startRendering();
    const y = r.getChannelData(0).slice();
    fade(y, 0, Math.round(SR * 0.08));
    return y;
  }

  /* ---------- 5. Volumen parejo ---------- */
  function normalize(y) {
    // Se iguala por energía de la voz (no solo por el pico), con un tope de pico
    let s = 0, n = 0, peak = 0;
    for (let i = 0; i < y.length; i++) { const a = Math.abs(y[i]); if (a > peak) peak = a; if (a > 0.01) { s += y[i] * y[i]; n++; } }
    if (!peak) return y;
    const rms = n ? Math.sqrt(s / n) : peak / 4;
    const g = Math.min(0.16 / rms, 0.89 / peak);
    for (let i = 0; i < y.length; i++) y[i] *= g;
    return y;
  }

  async function process(audioBuffer, preset, extraSemis) {
    const pr = typeof preset === 'string' ? PRESETS[preset] : preset;
    let semis = pr.semis + (extraSemis || 0);
    if (pr.target) {
      const f0 = medianF0(await prepare(audioBuffer, 0));
      const auto = f0 ? Math.round(12 * Math.log2(pr.target / f0)) : 9;   // sin dato: valor medio
      semis = Math.max(0, Math.min(pr.maxSemis, auto)) + (extraSemis || 0);
      lastInfo = { f0: Math.round(f0), semis: semis };
    } else lastInfo = { f0: 0, semis: semis };
    let x = await prepare(audioBuffer, semis);
    x = trim(x);
    x = pitch(x, semis);
    x = await color(x, pr);
    return normalize(x);
  }

  /* ---------- WAV de 16 bits ---------- */
  function wav(samples, sampleRate) {
    const sr = sampleRate || SR, n = samples.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function str(o, s) { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
    return new Blob([buf], { type: 'audio/wav' });
  }
  function bufferToMono(ab) {
    const out = new Float32Array(ab.length);
    for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < d.length; i++) out[i] += d[i] / ab.numberOfChannels; }
    return out;
  }

  return { SR: SR, PRESETS: PRESETS, process: process, wav: wav, bufferToMono: bufferToMono,
    medianF0: medianF0, lastInfo: function () { return lastInfo; } };
})();
