/* =========================================================
   Banco de preguntas de «¿Qué siente {m}?»

   Cómo agregar una pregunta:
   {
     id:      identificador único,
     scene:   ilustración (ver js/scenes.js): carrera, perro, dibujo, trueno,
              regalo, leche, lluvia, cosecha, golosa, oscuro
     text:    la situación, contada en tercera persona ({m} = nombre de la mascota)
     options: exactamente 4 ids de emoción (se mezclan al mostrarlas)
     accept:  las emociones que se consideran coherentes (puede haber varias,
              porque cada quien siente distinto)
     hint:    pista amable si la respuesta no coincide
     body:    pista del cuerpo para el Detective (qué hace el cuerpo de {m})
   }
   Ids de emoción: alegria, tristeza, enojo, miedo, sorpresa, asco
   ========================================================= */
window.RC = window.RC || {};

RC.QUESTIONS = [
  {
    id: 'carrera', scene: 'carrera',
    body: 'Tiene los brazos arriba y da saltos.',
    text: '{m} ganó una carrera en la cancha de la escuela.',
    options: ['alegria', 'tristeza', 'asco', 'miedo'],
    accept: ['alegria'],
    hint: 'Piensa en cómo se siente el cuerpo cuando logras algo que te esforzaste por hacer.'
  },
  {
    id: 'perro', scene: 'perro',
    body: 'Tiene los hombros caídos y busca por todos lados.',
    text: 'El perrito de {m} se perdió y no lo encuentra por ningún lado.',
    options: ['tristeza', 'alegria', 'asco', 'miedo'],
    accept: ['tristeza', 'miedo'],
    hint: 'Cuando extrañamos a alguien que queremos, el corazón se pone bajito.'
  },
  {
    id: 'dibujo', scene: 'dibujo',
    body: 'Aprieta las manos y le tiembla la boca.',
    text: 'Un compañero rompió el dibujo de {m} sin pedir permiso.',
    options: ['enojo', 'tristeza', 'alegria', 'sorpresa'],
    accept: ['enojo', 'tristeza'],
    hint: '¿Qué sentimos cuando alguien daña algo nuestro sin preguntar?'
  },
  {
    id: 'trueno', scene: 'trueno',
    body: 'Su cuerpo dio un brinco y se tapa los oídos.',
    text: 'Es de noche y suena un trueno muy, muy fuerte.',
    options: ['miedo', 'sorpresa', 'alegria', 'asco'],
    accept: ['miedo', 'sorpresa'],
    hint: 'Un ruido fuerte y de repente puede hacer que el corazón lata muy rápido.'
  },
  {
    id: 'regalo', scene: 'regalo',
    body: 'Abre mucho los ojos y se tapa la boca con las manos.',
    text: 'La abuela llegó de visita sin avisar y le trajo un regalo a {m}.',
    options: ['sorpresa', 'alegria', 'enojo', 'asco'],
    accept: ['sorpresa', 'alegria'],
    hint: 'Algo que no esperábamos y que nos gusta… ¿qué cara pondríamos?'
  },
  {
    id: 'leche', scene: 'leche',
    body: 'Arruga la nariz y aleja el vaso.',
    text: '{m} prueba un vaso de leche que se dañó y huele feo.',
    options: ['asco', 'alegria', 'tristeza', 'sorpresa'],
    accept: ['asco'],
    hint: 'Cuando algo huele o sabe feo, arrugamos la nariz y queremos alejarnos.'
  },
  {
    id: 'lluvia', scene: 'lluvia',
    body: 'Está quieto en la ventana, con la cara apoyada en las manos.',
    text: 'Llueve mucho y {m} no puede salir a jugar con la pelota.',
    options: ['tristeza', 'enojo', 'alegria', 'asco'],
    accept: ['tristeza', 'enojo'],
    hint: 'Cuando no podemos hacer algo que teníamos muchas ganas de hacer…'
  },
  {
    id: 'cosecha', scene: 'cosecha',
    body: 'Tiene el pecho inflado y una sonrisa grande.',
    text: '{m} ayudó a recoger café y su familia le dio las gracias.',
    options: ['alegria', 'miedo', 'asco', 'enojo'],
    accept: ['alegria'],
    hint: 'Ayudar y recibir un «gracias» suele hacernos sentir muy bien.'
  },
  {
    id: 'golosa', scene: 'golosa',
    body: 'Cruza los brazos y junta las cejas.',
    text: 'Jugando golosa en el recreo, alguien se salta el turno de {m}.',
    options: ['enojo', 'tristeza', 'alegria', 'asco'],
    accept: ['enojo', 'tristeza'],
    hint: '¿Qué sentimos cuando algo nos parece injusto?'
  },
  {
    id: 'oscuro', scene: 'oscuro',
    body: 'Camina despacito y le tiemblan las piernas.',
    text: '{m} entra solo a un cuarto muy oscuro y no encuentra la luz.',
    options: ['miedo', 'alegria', 'enojo', 'asco'],
    accept: ['miedo'],
    hint: 'En la oscuridad no vemos bien, y eso puede ponernos un poco nerviosos.'
  }
];
