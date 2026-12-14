/* =========================================================
   Frases de los juegos nuevos para el guion de voz
   - Cada frase se graba por separado. Al tocar «Escuchar», la app
     parte el texto de la pantalla en frases conocidas; si todas
     están grabadas, suena la voz de Nubi. Si falta alguna, lee la
     voz del equipo (nunca se mezclan dos voces).
   - El texto de cada frase debe ser IGUAL al que muestra el juego
     (los signos y los emojis no importan). Si se cambia un texto
     en el juego, hay que cambiarlo aquí y volver a grabarlo.
   - id de cada grabación: <juego>-<clave>  (ej.: burbujas-titulo)
   - {m} es el nombre de la mascota.
   ========================================================= */
window.RC = window.RC || {};

RC.GAME_VOICE = [
  {
    game: 'detective', group: 'Detective de emociones', note: 'Como quien cuenta un misterio, con curiosidad.',
    lines: {
      titulo: 'Detective de emociones',
      lead: 'Toca las pistas y descubre cómo se siente {m}.',
      cara: 'Mira la cara de {m}.',
      ideas: '¿Y tú qué harías? (no hay respuesta correcta)',
      idea: '¡Es una idea! Cada quien encuentra su manera de cuidarse.'
    }
    // Las pistas del cuerpo de cada situación se agregan solas desde js/config/preguntas.js
  },
  {
    game: 'cuerpo', group: 'El cuerpo habla', note: 'Tranquilo, como quien explora.',
    lines: {
      titulo: 'El cuerpo habla',
      lead: 'Las emociones también se sienten en el cuerpo. ¿Dónde las siente {m}?',
      elige: '¿Qué emoción quieres buscar?',
      pista: 'Arrastra el color hasta el cuerpo, o toca una parte. Todas las partes valen.',
      tu: '¿Y tú? ¿En qué parte de tu cuerpo la sientes? Puedes tocar esa parte con tu mano.'
    }
  },
  {
    game: 'memoria', group: 'Memoria de caras', note: 'Animado, como un juego de mesa.',
    lines: {
      titulo: 'Memoria de caras',
      lead: 'Voltea dos cartas y busca las parejas.',
      nombres: 'Busca la cara que va con cada nombre. Los colores te ayudan.',
      situaciones: 'Busca la cara que podría tener {m} en cada situación.',
      tambien: '¡También podría sentirse así! Pero esa cara tiene otra pareja. Sigue buscando.',
      otra: 'Esas no son pareja. Recuerda dónde estaban y sigue buscando.'
    }
  },
  {
    game: 'imita', group: '{m} imita', note: 'Juguetón. Las pistas, despacio, señalando cada parte de la cara.',
    lines: {
      titulo: '{m} imita',
      lead: 'Mira bien las caras: los ojos, las cejas y la boca cuentan cómo se siente alguien.',
      pregunta: '¿Qué cara está poniendo {m}?',
      otra: 'Miremos otra vez.',
      'mira-alegria': 'Mira su boca: sonríe, y los ojos se cierran un poquito.',
      'mira-tristeza': 'Mira sus ojos: miran hacia abajo, y la boca está caída.',
      'mira-enojo': 'Mira sus cejas: están juntas y bajitas.',
      'mira-miedo': 'Mira sus ojos: están muy abiertos, y el cuerpo se encoge.',
      'mira-sorpresa': 'Mira su boca: hace «¡oh!», y las cejas suben.',
      'mira-asco': 'Mira su nariz: está arrugada, y se echa para atrás.',
      fin: '¡Leíste todas las caras!',
      fin2: 'Mirar los ojos, las cejas y la boca nos ayuda a entender cómo se sienten los demás.',
      elige: '¿Qué emoción quieres que haga {m}?',
      tu: '¡Ahora tú! Pon esa cara frente a un compañero o a un espejo. ¿Tu compañero adivina qué emoción es?'
    }
  },
  {
    game: 'nube', group: 'La nube que crece', note: 'Suave, sin apuro.',
    lines: {
      titulo: 'La nube que crece',
      lead: 'Tu emoción es como una nube: puede ser pequeñita o muy grande, y puede cambiar.',
      elige: '¿Qué emoción tiene tu nube hoy?',
      crece: 'Usa los botones o arrastra la nube hacia arriba para que crezca.',
      cambiar: '¿Quieres cambiar el tamaño de tu nube?',
      todas: 'Todas las emociones están bien. Elige algo que te ayude, o déjala así.',
      aire: 'Toma aire… y suéltalo despacio.',
      abrazo: 'Un abrazo fuerte… ¡qué calientito!',
      contar: 'Contemos juntos despacio…',
      musica: 'Escucha la música y mueve la cabeza despacio.',
      queda: '¡Tu nube se queda así!',
      pequena: 'Tu nube ahora es pequeñita'
    }
  },
  {
    game: 'burbujas', group: 'Sopla burbujas', note: 'Muy suave, como respirando.',
    lines: {
      titulo: 'Sopla burbujas',
      lead: 'Toma aire despacio mientras presionas. Suelta y sopla con {m}. Toca las burbujas para reventarlas.',
      empieza: 'Mantén presionado el botón para tomar aire.',
      chica: '¡Una burbujita! Si tomas aire más despacio, crece más.',
      bonita: '¡Qué bonita burbuja! Sopla suavecito, como una vela.',
      gigante: '¡Una burbuja gigante! Respiraste muy despacio.'
    }
  },
  {
    game: 'estrella', group: 'Traza la estrella', note: 'Muy despacio y suave, casi susurrado.',
    lines: {
      titulo: 'Traza la estrella',
      lead: 'Lleva el dedo por el borde. Al subir a la punta, toma aire. Al bajar, suéltalo despacito.',
      empieza: 'Pon el dedo en el punto que brilla y llévalo hacia la primera punta.',
      sube: 'Sigue hacia la próxima punta y toma aire.',
      baja: 'Ahora baja y suelta el aire.',
      tortuga: 'Más despacito, como una tortuga. Así el aire alcanza a entrar y salir.',
      guia: 'Solo mira el punto y respira con él.',
      fin: '¡Trazaste toda la estrella! Hiciste 5 respiraciones lentas.',
      fin2: '¿Cómo se siente tu cuerpo ahora? {m} se siente más tranquilo.'
    }
  },
  {
    game: 'sonidos', group: 'Sonidos de la vereda', note: 'En voz bajita, como quien no quiere tapar los sonidos.',
    lines: {
      titulo: 'Sonidos de la vereda',
      lead: 'Cierra los ojos, escucha con atención y busca en el mapa de dónde viene cada sonido.',
      listos: '¿Listos para escuchar?',
      reglas: 'Van a sonar 5 sonidos. Cuando suene uno, toca en el mapa el lugar de donde crees que viene.',
      escucha: 'Escucha…',
      donde: '¿De dónde viene ese sonido?',
      encontraste: '¡Lo encontraste!',
      final: 'Escucha final',
      final2: 'Cierra los ojos. Respira despacio y escucha los pájaros hasta que se apaguen. ¿Cuántos cantos escuchas?',
      fin: '¡Encontraste todos los sonidos!',
      fin2: 'Cuando escuchamos con calma, el cuerpo también se tranquiliza. Puedes hacerlo en cualquier lugar: en la casa, en la escuela o en la vereda.',
      sonido: 'Este juego necesita sonido. Activa el botón del parlante arriba a la derecha.'
    }
  },
  {
    game: 'caja', group: 'Mi caja de calma', note: 'Cálido, como quien guarda algo valioso.',
    lines: {
      titulo: 'Mi caja de calma',
      lead: 'Elige 3 cosas que te ayudan a sentirte tranquilo o tranquila. {m} las guarda en tu caja.',
      empieza: 'Toca las ideas que te sirven. No hay respuestas correctas: cada quien se calma a su manera.',
      llena: 'Tu caja ya tiene 3 cosas. Toca una para sacarla y cambiarla.',
      lista: '¡Tu caja de calma está lista! Cuando sientas una emoción muy grande, puedes abrirla y usar una de estas ideas.'
    }
  },
  {
    game: 'cancion', group: 'Canción de las emociones', note: 'Cantado o con ritmo, como una ronda infantil. Cada verso en una toma.',
    lines: {
      titulo: 'Canción de las emociones',
      lead: '{m} canta y tú das dos palmadas al final de cada parte. ¡Pueden cantar todos juntos!',
      alegria: 'Cuando estoy alegre, sonrío y salto.',
      tristeza: 'Cuando estoy triste, pido un abrazo.',
      enojo: 'Cuando siento enojo, respiro despacio.',
      miedo: 'Cuando tengo miedo, busco a quien quiero.',
      sorpresa: 'Si algo me sorprende, abro bien los ojos.',
      asco: 'Si algo no me gusta, digo: «no, gracias».',
      coro: 'Las emociones vienen y se van. Las nombro, las siento y vuelvo a la calma.'
    }
  },
  {
    game: 'jardin', group: 'El jardín de {m}', note: 'Alegre y tierno.',
    lines: {
      titulo: 'El jardín de {m}',
      lead: 'Cada semilla de calma que ganas jugando se convierte en una flor.',
      vacio: 'Juega en la vereda para ganar semillas. ¡{m} te espera!',
      crece: '¡La semilla está creciendo!',
      flor: '¡Floreció! {m} está feliz.',
      lleno: '¡El jardín de {m} está lleno de flores! Cada flor es un momento en que practicaste la calma.'
    }
  }
];
