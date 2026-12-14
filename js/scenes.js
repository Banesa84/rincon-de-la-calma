/* =========================================================
   Ilustraciones SVG de las situaciones del juego
   viewBox 0 0 320 200. La mascota se ubica abajo a la derecha,
   por eso los objetos principales quedan a la izquierda y al centro.
   Animaciones suaves (sin destellos ni parpadeos rápidos).
   ========================================================= */
window.RC = window.RC || {};

RC.Scenes = (function () {
  'use strict';

  let uid = 0;

  const BG = {
    day: function (id) {
      return '<defs><linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcf7"/><stop offset="1" stop-color="#e3f6ff"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="url(#' + id + 's)"/>' +
        '<circle cx="272" cy="38" r="18" fill="#ffe27a"/>' +
        '<g fill="#fff" opacity=".9"><ellipse cx="70" cy="34" rx="26" ry="10"/><ellipse cx="88" cy="28" rx="16" ry="10"/><ellipse cx="196" cy="48" rx="20" ry="7"/></g>' +
        '<path d="M0 140 Q80 112 170 134 T320 126 V200 H0 Z" fill="#9fd88a"/>' +
        '<path d="M0 160 Q100 140 200 156 T320 150 V200 H0 Z" fill="#7cc46a"/>';
    },
    night: function (id) {
      return '<defs><linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3a6b"/><stop offset="1" stop-color="#5a6aa3"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="url(#' + id + 's)"/>' +
        '<g fill="#fff6c8"><circle cx="40" cy="30" r="1.8"/><circle cx="120" cy="18" r="1.5"/><circle cx="230" cy="26" r="1.8"/><circle cx="300" cy="60" r="1.4"/><circle cx="180" cy="50" r="1.2"/></g>' +
        '<path d="M0 150 Q90 128 180 146 T320 140 V200 H0 Z" fill="#3f6b5a"/>' +
        '<path d="M0 170 Q110 154 210 166 T320 162 V200 H0 Z" fill="#33594a"/>';
    },
    rain: function (id) {
      return '<defs><linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb2c4"/><stop offset="1" stop-color="#d4dfe8"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="url(#' + id + 's)"/>' +
        '<g fill="#7f93a6"><ellipse cx="80" cy="34" rx="44" ry="16"/><ellipse cx="116" cy="26" rx="30" ry="15"/><ellipse cx="220" cy="30" rx="48" ry="17"/><ellipse cx="258" cy="22" rx="28" ry="13"/></g>' +
        '<path d="M0 150 Q90 132 180 148 T320 142 V200 H0 Z" fill="#82ad78"/>' +
        '<path d="M0 168 Q110 154 210 164 T320 160 V200 H0 Z" fill="#6d9c63"/>' +
        '<g class="sc-rain" stroke="#5f86b3" stroke-width="2.4" stroke-linecap="round">' +
        [30, 62, 96, 128, 160, 194, 226, 258, 290, 46, 112, 176, 242, 306].map(function (x, i) {
          const y = 40 + (i % 4) * 22;
          return '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 4) + '" y2="' + (y + 12) + '"/>';
        }).join('') + '</g>';
    },
    indoor: function () {
      return '<rect width="320" height="200" fill="#fdf0dc"/>' +
        '<rect y="0" width="320" height="8" fill="#e9cfa8"/>' +
        '<rect x="196" y="24" width="88" height="66" rx="6" fill="#bfe6fa" stroke="#c99f6e" stroke-width="5"/>' +
        '<path d="M240 24 V90 M196 57 H284" stroke="#c99f6e" stroke-width="4"/>' +
        '<rect y="148" width="320" height="52" fill="#e2b98a"/>' +
        '<path d="M0 148 H320" stroke="#c99f6e" stroke-width="4"/>' +
        '<g stroke="#d4a676" stroke-width="2"><path d="M60 148 V200 M140 148 V200 M220 148 V200 M300 148 V200"/></g>';
    },
    dark: function () {
      return '<rect width="320" height="200" fill="#38365a"/>' +
        '<rect y="150" width="320" height="50" fill="#2b2947"/>' +
        '<path d="M0 150 H320" stroke="#4a4774" stroke-width="3"/>';
    }
  };

  const PROPS = {
    carrera: function () {
      return '<path d="M-10 186 Q150 150 330 176" stroke="#f2e6c9" stroke-width="22" fill="none"/>' +
        '<path d="M-10 186 Q150 150 330 176" stroke="#fff" stroke-width="2" stroke-dasharray="10 10" fill="none"/>' +
        '<g transform="translate(122 92)"><rect x="0" y="0" width="5" height="78" rx="2" fill="#7d5a3c"/>' +
        '<path d="M5 2 H45 V30 H5 Z" fill="#fff" stroke="#30475a" stroke-width="2"/>' +
        '<g fill="#30475a"><rect x="5" y="2" width="10" height="7"/><rect x="25" y="2" width="10" height="7"/><rect x="15" y="9" width="10" height="7"/><rect x="35" y="9" width="10" height="7"/><rect x="5" y="16" width="10" height="7"/><rect x="25" y="16" width="10" height="7"/><rect x="15" y="23" width="10" height="7"/><rect x="35" y="23" width="10" height="7"/></g></g>' +
        '<g transform="translate(40 108)"><g class="sc-bounce"><path d="M6 0 H38 V14 C38 30 30 38 22 38 C14 38 6 30 6 14 Z" fill="#ffd45c" stroke="#e3b43c" stroke-width="3"/>' +
        '<path d="M6 6 C-6 6 -4 24 10 22 M38 6 C50 6 48 24 34 22" fill="none" stroke="#e3b43c" stroke-width="3"/>' +
        '<rect x="18" y="38" width="8" height="8" fill="#e3b43c"/><rect x="10" y="46" width="24" height="7" rx="2" fill="#c98f2a"/></g></g>' +
        '<g class="sc-glow" fill="#fff"><path d="M30 96 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"/><path d="M92 100 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z"/></g>';
    },
    perro: function () {
      return '<g transform="translate(36 86)"><path d="M0 40 L40 6 L80 40 Z" fill="#e0604f"/><rect x="8" y="38" width="64" height="48" fill="#ffb36b"/>' +
        '<path d="M28 86 V62 A12 12 0 0 1 52 62 V86 Z" fill="#5a3b28"/><rect x="26" y="44" width="28" height="9" rx="3" fill="#fff"/>' +
        '<text x="40" y="51.5" text-anchor="middle" font-size="7" font-weight="800" fill="#7f4005" font-family="sans-serif">FIRULAIS</text></g>' +
        '<g transform="translate(126 156)"><ellipse cx="18" cy="12" rx="20" ry="7" fill="#7cc0ea"/><ellipse cx="18" cy="10" rx="14" ry="4" fill="#4f9ccc"/></g>' +
        '<path d="M150 150 C170 130 160 120 176 112" stroke="#e0604f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<g class="sc-bounce" fill="#fff" stroke="#30475a" stroke-width="2"><circle cx="196" cy="84" r="14"/><circle cx="168" cy="96" r="5"/></g>' +
        '<text x="196" y="90.5" text-anchor="middle" font-size="18" font-weight="900" fill="#30475a" font-family="sans-serif">?</text>';
    },
    dibujo: function () {
      return '<rect x="20" y="124" width="170" height="14" rx="4" fill="#b98352"/><rect x="34" y="138" width="10" height="44" fill="#9b6a3f"/><rect x="166" y="138" width="10" height="44" fill="#9b6a3f"/>' +
        '<g transform="rotate(-6 70 100)"><path d="M30 70 H76 L68 86 L78 98 L70 112 L76 126 H30 Z" fill="#fff" stroke="#c7d5e0" stroke-width="2"/>' +
        '<circle cx="48" cy="88" r="9" fill="#ffd45c"/><path d="M34 118 Q50 104 66 116" stroke="#7cc46a" stroke-width="4" fill="none"/></g>' +
        '<g transform="rotate(8 120 100)"><path d="M90 72 H132 V128 H86 L94 114 L84 102 L94 88 Z" fill="#fff" stroke="#c7d5e0" stroke-width="2"/>' +
        '<path d="M96 120 Q112 102 128 116" stroke="#7cc46a" stroke-width="4" fill="none"/><path d="M104 84 L112 96 L120 84" stroke="#e0604f" stroke-width="3" fill="none"/></g>' +
        '<g class="sc-bounce" fill="#e0604f"><path d="M76 66 l4 -10 M70 62 l-6 -8 M84 64 l9 -6" stroke="#e0604f" stroke-width="3" stroke-linecap="round"/></g>' +
        '<g transform="translate(150 106) rotate(30)"><rect width="30" height="6" rx="2" fill="#7cc0ea"/><path d="M30 0 L38 3 L30 6 Z" fill="#30475a"/></g>';
    },
    trueno: function () {
      return '<g fill="#8a94b8"><ellipse cx="100" cy="56" rx="60" ry="22"/><ellipse cx="72" cy="46" rx="30" ry="18"/><ellipse cx="128" cy="42" rx="32" ry="20"/></g>' +
        '<path class="sc-glow" d="M108 70 L90 108 H108 L96 146 L136 96 H116 L128 70 Z" fill="#ffd45c" stroke="#e3b43c" stroke-width="3" stroke-linejoin="round"/>' +
        '<g stroke="#fff6c8" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M40 96 l-10 -4 M44 110 l-12 2 M160 104 l12 -2 M156 118 l10 6"/></g>' +
        '<g transform="translate(22 140)"><rect width="44" height="34" fill="#5a4b6e"/><rect x="8" y="8" width="12" height="12" fill="#ffd45c" class="sc-glow"/><path d="M-4 2 L22 -16 L48 2 Z" fill="#46395a"/></g>';
    },
    regalo: function () {
      return '<g transform="translate(70 92)"><g class="sc-bounce"><rect x="0" y="22" width="80" height="58" rx="5" fill="#ff8a7a" stroke="#e0604f" stroke-width="3"/>' +
        '<rect x="-6" y="10" width="92" height="18" rx="4" fill="#ffa596" stroke="#e0604f" stroke-width="3"/>' +
        '<rect x="34" y="10" width="12" height="70" fill="#ffd45c"/>' +
        '<path d="M40 10 C24 -10 10 4 24 10 Z M40 10 C56 -10 70 4 56 10 Z" fill="#ffd45c" stroke="#e3b43c" stroke-width="3"/></g></g>' +
        '<g class="sc-glow" fill="#ffb36b"><path d="M50 80 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"/><path d="M170 90 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"/><path d="M110 60 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z"/></g>';
    },
    leche: function () {
      return '<rect x="40" y="130" width="140" height="12" rx="4" fill="#b98352"/>' +
        '<g transform="translate(86 72)"><path d="M0 0 H40 L36 58 H4 Z" fill="#eef6fa" stroke="#9fb7c8" stroke-width="3"/>' +
        '<path d="M3 18 H37 L35 56 H5 Z" fill="#f4f0d8"/><g fill="#c9c58a"><circle cx="14" cy="30" r="3"/><circle cx="26" cy="38" r="2.4"/><circle cx="18" cy="46" r="2"/></g></g>' +
        '<g class="sc-stink" fill="none" stroke="#86b86f" stroke-width="4" stroke-linecap="round">' +
        '<path d="M96 64 C88 54 104 46 96 34"/><path d="M108 62 C100 50 116 42 108 28"/><path d="M120 64 C112 54 128 46 120 34"/></g>';
    },
    lluvia: function () {
      return '<g transform="translate(60 150)"><circle cx="20" cy="18" r="18" fill="#fff" stroke="#30475a" stroke-width="2.5"/>' +
        '<path d="M20 4 L29 11 L26 22 H14 L11 11 Z" fill="#30475a"/></g>' +
        '<g fill="#bcd2e4" opacity=".8"><ellipse cx="140" cy="182" rx="34" ry="6"/><ellipse cx="40" cy="190" rx="22" ry="4"/></g>' +
        '<g transform="translate(130 104)"><rect x="0" y="26" width="6" height="48" fill="#7d5a3c"/><path d="M-18 30 Q3 -6 24 30 Z" fill="#ffb36b" stroke="#e88b3a" stroke-width="3"/></g>';
    },
    cosecha: function () {
      const bush = function (x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="0" cy="0" rx="26" ry="22" fill="#4d9a57"/><ellipse cx="-10" cy="-8" rx="14" ry="12" fill="#5fae66"/>' +
          '<g fill="#d8453b"><circle cx="-8" cy="4" r="3.4"/><circle cx="2" cy="8" r="3.4"/><circle cx="10" cy="-2" r="3.4"/><circle cx="-14" cy="-4" r="3"/></g></g>';
      };
      return bush(44, 130) + bush(100, 120) + bush(156, 134) +
        '<g transform="translate(64 150)"><g class="sc-bounce"><path d="M0 0 H52 L46 32 H6 Z" fill="#c99f6e" stroke="#9b6a3f" stroke-width="3"/>' +
        '<path d="M0 0 C6 -22 46 -22 52 0" stroke="#9b6a3f" stroke-width="4" fill="none"/>' +
        '<g fill="#d8453b"><circle cx="14" cy="-2" r="4"/><circle cx="24" cy="-4" r="4"/><circle cx="34" cy="-2" r="4"/><circle cx="20" cy="-8" r="3.6"/><circle cx="30" cy="-8" r="3.6"/></g>' +
        '<path d="M8 12 H44 M10 22 H42" stroke="#9b6a3f" stroke-width="2"/></g></g>' +
        '<g class="sc-glow" fill="#ff7d8d"><path d="M190 80 C190 74 198 72 200 78 C202 72 210 74 210 80 C210 86 200 92 200 92 C200 92 190 86 190 80 Z"/></g>';
    },
    golosa: function () {
      const box = function (x, y, n) {
        return '<g><rect x="' + x + '" y="' + y + '" width="30" height="20" fill="none" stroke="#fff" stroke-width="3"/>' +
          '<text x="' + (x + 15) + '" y="' + (y + 15) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">' + n + '</text></g>';
      };
      return '<path d="M0 132 H320 V200 H0 Z" fill="#c9b08f"/>' +
        '<g transform="skewX(-12) translate(60 -12)">' +
        box(40, 176, 1) + box(40, 156, 2) + box(25, 136, 3) + box(55, 136, 4) + box(40, 116, 5) + box(25, 96, 6) + box(55, 96, 7) + box(40, 76, 8) + '</g>' +
        '<g class="sc-bounce"><ellipse cx="150" cy="150" rx="8" ry="5" fill="#7d8a96"/></g>' +
        '<g transform="translate(176 120)"><rect x="0" y="0" width="54" height="24" rx="6" fill="#fff" stroke="#30475a" stroke-width="2"/>' +
        '<text x="27" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#30475a" font-family="sans-serif">¡Mi turno!</text></g>';
    },
    oscuro: function () {
      return '<g transform="translate(40 70)"><rect width="56" height="82" rx="4" fill="#4a4774" stroke="#5d5a8a" stroke-width="3"/><circle cx="46" cy="44" r="3.4" fill="#8b86c4"/></g>' +
        '<g transform="translate(124 92)"><rect width="18" height="26" rx="3" fill="#5d5a8a"/><rect x="6" y="6" width="6" height="12" rx="2" fill="#8b86c4"/></g>' +
        '<g class="sc-glow"><circle cx="178" cy="110" r="3.2" fill="#fff6c8"/><circle cx="194" cy="110" r="3.2" fill="#fff6c8"/></g>' +
        '<path d="M160 40 Q176 28 192 40" stroke="#5d5a8a" stroke-width="3" fill="none"/>' +
        '';
    }
  };

  const SCENES = {
    carrera: 'day', perro: 'day', dibujo: 'indoor', trueno: 'night', regalo: 'indoor',
    leche: 'indoor', lluvia: 'rain', cosecha: 'day', golosa: 'day', oscuro: 'dark'
  };

  // Ilustraciones en assets/escenas (se generan con tools/extraer-recursos.ps1).
  // Los dibujos SVG de arriba quedan como respaldo para situaciones sin ilustración.
  const PHOTOS = ['carrera', 'perro', 'dibujo', 'trueno', 'regalo', 'leche', 'lluvia', 'cosecha', 'golosa', 'oscuro'];

  function render(key, label) {
    if (PHOTOS.indexOf(key) !== -1) {
      return '<img class="scene__img" src="assets/escenas/' + key + '.jpg" alt="' + (label || 'Ilustración de la situación') + '" draggable="false">';
    }
    const id = 'sc' + (++uid);
    const bg = BG[SCENES[key] || 'day'](id);
    const props = PROPS[key] ? PROPS[key]() : '';
    return '<svg viewBox="0 0 320 200" role="img" aria-label="' + (label || 'Ilustración de la situación') + '" focusable="false">' + bg + props + '</svg>';
  }

  return { render: render, list: Object.keys(SCENES) };
})();
