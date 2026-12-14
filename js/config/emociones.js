/* =========================================================
   Configuración general, emociones y actividades
   Para cambiar el nombre de la mascota, edite mascotName.
   ========================================================= */
window.RC = window.RC || {};

RC.CONFIG = {
  appName: 'El Rincón de la Calma',
  mascotName: 'Nubi',
  quizLength: 6,              // preguntas por partida (se eligen al azar del banco)
  breathing: {                // milisegundos de cada fase
    inhale: 4000,
    hold: 1000,
    exhale: 5000,
    rest: 1000,
    cycles: 5
  }
};

/*
  Cada emoción:
  - state: estado de la mascota que la representa
  - c / soft / d / ink: color principal, fondo suave, sombra y texto (contraste AA)
  - short, body, when, idea: textos sencillos, sin juicios
*/
RC.EMOTIONS = [
  {
    id: 'alegria', name: 'Alegría', state: 'happy', face: 'alegria',
    c: '#ffd45c', soft: '#fff6d6', d: '#e3b43c', ink: '#6e4d00',
    short: 'Siento ganas de sonreír, de jugar y de compartir.',
    body: 'Puedes sentir cosquillas en la barriga, ganas de reír, saltar o abrazar.',
    when: 'juegas con tus amigos, logras algo que te costó o compartes con tu familia.',
    idea: 'Compártela: cuéntale a alguien qué te hizo sentir así.'
  },
  {
    id: 'tristeza', name: 'Tristeza', state: 'sad', face: 'tristeza',
    c: '#7cc0ea', soft: '#e4f3fc', d: '#4f9ccc', ink: '#1d5579',
    short: 'Me siento bajito, con ganas de llorar o de estar quieto.',
    body: 'El cuerpo se puede sentir pesado y cansado. A veces salen lágrimas.',
    when: 'pierdes algo que quieres, extrañas a alguien o algo no sale como esperabas.',
    idea: 'Pide un abrazo o cuéntale a un adulto de confianza cómo te sientes. Llorar también ayuda.'
  },
  {
    id: 'enojo', name: 'Enojo', state: 'angry', face: 'enojo',
    c: '#ff8a7a', soft: '#ffe8e4', d: '#e0604f', ink: '#8f2a1d',
    short: 'Siento calor por dentro y ganas de gritar o de empujar.',
    body: 'La cara se calienta, el corazón late rápido y las manos se aprietan.',
    when: 'algo te parece injusto, te molestan o no puedes hacer lo que quieres.',
    idea: 'Detente, respira profundo y usa tus palabras: «Me enoja que…».'
  },
  {
    id: 'miedo', name: 'Miedo', state: 'scared', face: 'miedo',
    c: '#aaa6e2', soft: '#efeefc', d: '#7d78c4', ink: '#3f3890',
    short: 'Siento que algo me puede pasar y quiero protegerme.',
    body: 'El corazón late muy rápido, las piernas tiemblan y dan ganas de esconderse.',
    when: 'escuchas un ruido fuerte, estás en un lugar oscuro o algo es nuevo para ti.',
    idea: 'Busca a un adulto de confianza y respira despacio. Pedir ayuda es valiente.'
  },
  {
    id: 'sorpresa', name: 'Sorpresa', state: 'surprised', face: 'sorpresa',
    c: '#ffb36b', soft: '#fff0e0', d: '#e88b3a', ink: '#7f4005',
    short: '¡Algo pasó de repente y no me lo esperaba!',
    body: 'Los ojos se abren mucho, las cejas suben y la boca hace «¡oh!».',
    when: 'recibes un regalo, alguien llega sin avisar o descubres algo nuevo.',
    idea: 'Tómate un momento para mirar qué pasó. La sorpresa dura poquito.'
  },
  {
    id: 'asco', name: 'Asco', state: 'disgusted', face: 'asco',
    c: '#9fd38c', soft: '#eaf7e4', d: '#6fb058', ink: '#2c641d',
    short: 'Algo no me gusta nada y quiero alejarme.',
    body: 'Arrugas la nariz, sacas la lengua y das un pasito hacia atrás.',
    when: 'hueles o pruebas algo dañado, o ves algo muy sucio.',
    idea: 'Aléjate con calma y di con respeto: «Eso no me gusta».'
  }
];

RC.CALM = {
  id: 'calma', name: 'Calma', state: 'breathing', face: 'calma',
  c: '#c9b6f2', soft: '#f3eefd', d: '#a28bd8', ink: '#553a99'
};

RC.emotionById = function (id) {
  if (id === 'calma') return RC.CALM;
  for (let i = 0; i < RC.EMOTIONS.length; i++) if (RC.EMOTIONS[i].id === id) return RC.EMOTIONS[i];
  return null;
};

/* Actividades del menú (vinculadas a las categorías de análisis del proyecto) */
RC.ACTIVITIES = [
  {
    id: 'explorer', title: 'Conoce las emociones', text: 'Descubre seis emociones con {m}.',
    card: 'card-sun', kit: 'btn-heart', icon: 'heart', mascot: 'happy', category: 'Reconocimiento',
    c: '#ffd45c', soft: '#fff6d6', d: '#e3b43c', ink: '#6e4d00'
  },
  {
    id: 'quiz', title: '¿Qué siente {m}?', text: 'Piensa qué emoción aparece en cada situación.',
    card: 'card-rain', kit: 'ic-help', icon: 'question', mascot: 'thinking', category: 'Comprensión',
    c: '#7cc0ea', soft: '#e4f3fc', d: '#4f9ccc', ink: '#1d5579'
  },
  {
    id: 'intensity', title: '¿Qué tan grande es?', text: 'Cuenta el tamaño de una emoción del 1 al 5.',
    card: 'card-storm', kit: 'ic-keypad', icon: 'keypad', mascot: 'surprised', category: 'Expresión',
    c: '#ffb36b', soft: '#fff0e0', d: '#e88b3a', ink: '#7f4005'
  },
  {
    id: 'calm', title: 'Rincón de la calma', text: 'Respira despacio con {m}.',
    card: 'card-star', kit: 'ic-wind', icon: 'wind', mascot: 'breathing', category: 'Autorregulación',
    c: '#c9b6f2', soft: '#f3eefd', d: '#a28bd8', ink: '#553a99'
  }
];

/* Lugares del mapa de la vereda (menú). x, y = posición en % sobre assets/fase1/mapa-vereda.jpg */
RC.PLACES = [
  { go: 'explorer', title: 'Conoce las emociones', text: 'Descubre seis emociones con {m}.', where: 'La casita', kit: 'btn-heart', mascot: 'happy', x: 25, y: 60, c: '#ffd45c', d: '#e3b43c', ink: '#6e4d00' },
  { go: 'bubbles', title: 'Sopla burbujas', text: 'Toma aire y sopla burbujas gigantes.', where: 'El columpio', kit: 'fx-bubbles', mascot: 'breathing', x: 27, y: 24, c: '#9fe0f0', d: '#5fb8d0', ink: '#0f5566' },
  { go: 'nube', title: 'La nube que crece', text: 'Muestra qué tan grande es tu emoción y cámbiala de tamaño.', where: 'El cielo', kit: 'cloud-blue', mascot: 'surprised', x: 45, y: 14, c: '#7cc0ea', d: '#4f9ccc', ink: '#1d5579' },
  { go: 'quiz', title: 'Detective de emociones', text: 'Busca pistas y descubre qué siente {m}.', where: 'La escuela', kit: 'ic-help', mascot: 'thinking', x: 61, y: 25, c: '#8fdba6', d: '#4fa06d', ink: '#1f5a33' },
  { go: 'intensity', title: '¿Qué tan grande es?', text: 'Cuenta el tamaño de una emoción del 1 al 5.', where: 'El puente', kit: 'ic-keypad', mascot: 'surprised', x: 71, y: 54, c: '#ffb36b', d: '#e88b3a', ink: '#7f4005' },
  { go: 'calm', title: 'Rincón de la calma', text: 'Respira despacio con {m}.', where: 'Los cultivos', kit: 'ic-wind', mascot: 'breathing', x: 90, y: 45, c: '#c9b6f2', d: '#a28bd8', ink: '#553a99' },
  { go: 'cuerpo', title: 'El cuerpo habla', text: 'Descubre dónde se sienten las emociones.', where: 'El río', kit: 'btn-heart', mascot: 'happy', x: 88, y: 72, c: '#ff8a7a', d: '#e0604f', ink: '#8f2a1d' },
  { go: 'memoria', title: 'Memoria de caras', text: 'Voltea cartas y encuentra las parejas.', where: 'La banca', kit: 'star-face', mascot: 'thinking', x: 10, y: 40, c: '#aaa6e2', d: '#7d78c4', ink: '#3f3890' },
  { go: 'caja', title: 'Mi caja de calma', text: 'Guarda 3 ideas que te ayudan a calmarte.', where: 'Las flores', kit: 'ic-heart-check', mascot: 'happy', x: 12, y: 84, c: '#e7b46a', d: '#a8743a', ink: '#5a3a12' },
  { go: 'cancion', title: 'Canción de las emociones', text: 'Canta con {m} y da palmadas.', where: 'Las casitas', kit: 'pill-music', mascot: 'happy', x: 83, y: 17, c: '#ffd45c', d: '#e3b43c', ink: '#6e4d00' },
  { go: 'imita', title: '{m} imita', text: 'Mira la cara de {m} y adivina la emoción.', where: 'El patio', kit: 'face-sorpresa', mascot: 'surprised', x: 38, y: 86, c: '#ffb36b', d: '#e88b3a', ink: '#7f4005', isNew: true },
  { go: 'estrella', title: 'Traza la estrella', text: 'Recorre la estrella respirando despacio.', where: 'Las montañas', kit: 'sparkles', mascot: 'breathing', x: 10, y: 14, c: '#c9b6f2', d: '#a28bd8', ink: '#553a99', isNew: true },
  { go: 'sonidos', title: 'Sonidos de la vereda', text: 'Escucha y busca de dónde viene cada sonido.', where: 'El camino', kit: 'ic-sound', mascot: 'thinking', x: 40, y: 47, c: '#9fe0f0', d: '#5fb8d0', ink: '#0f5566', isNew: true },
  { go: 'garden', title: 'El jardín de {m}', text: 'Planta tus semillas de calma.', where: 'La huerta', kit: '../fase1/flor-3', mascot: 'happy', x: 64, y: 78, c: '#ffc7bd', d: '#e0604f', ink: '#7a2a1e' }
];

/* Tamaños de «¿Qué tan grande es?» (1–5): describen, nunca juzgan */
RC.LEVELS = [
  { n: 1, name: 'pequeñita', text: 'Es una emoción pequeñita. Casi no se nota, pero está ahí y está bien darse cuenta.' },
  { n: 2, name: 'pequeña', text: 'Se siente un poquito. Notarla es el primer paso para entenderla.' },
  { n: 3, name: 'mediana', text: 'Se siente bastante. Ponerle nombre te ayuda a entender lo que pasa por dentro.' },
  { n: 4, name: 'grande', text: 'Se siente grande en el cuerpo. Las emociones cambian y pasan, aunque ahora se sienta fuerte.' },
  { n: 5, name: 'muy grande', text: 'Es muy, muy grande. Está bien sentirla, y puedes pedir compañía: un adulto de confianza puede ayudarte.' }
];

/* Formas de respirar del Rincón de la calma y sus mensajes por fase */
RC.BREATH_MODES = {
  flor: {
    label: 'Flor y vela',
    in: { icon: 'flower', text: 'Huele la flor despacio' },
    hold: { icon: 'flower', text: 'Guarda el aire un momento' },
    out: { icon: 'candle', text: 'Sopla la vela suavecito' },
    rest: { icon: 'candle', text: 'Descansa' }
  },
  globo: {
    label: 'Globo',
    in: { icon: 'balloon', text: 'Infla el globo de tu barriga' },
    hold: { icon: 'balloon', text: 'Guarda el aire un momento' },
    out: { icon: 'balloon', text: 'Deja salir el aire despacio' },
    rest: { icon: 'balloon', text: 'Descansa' }
  }
};
RC.CALM_TEXTS = {
  idle: 'Busca una posición cómoda y toca «Empezar» cuando quieras.',
  paused: 'En pausa. Sigue cuando quieras.',
  fallback: 'Toca empezar cuando quieras.'
};
