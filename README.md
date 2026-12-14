# El Rincón de la Calma — aplicación web

Aplicación educativa para niñas y niños de 1.º a 5.º de primaria (5 a 13 años). Sirve para **reconocer, comprender, expresar y regular** las emociones junto a la mascota **Nubi**.

Forma parte de la estrategia pedagógica del proyecto *«El Rincón de la Calma como estrategia pedagógica para fortalecer la regulación emocional en un aula multigrado rural»*.

## Cómo abrirla

1. Copie la carpeta `rincon-de-la-calma` completa al computador o a una memoria USB.
2. Haga doble clic en **`index.html`**. Se abre la portada del OVA «Emociones en el aula», con dos secciones: azul (El Rincón de la Calma, 5 a 9 años, `rincon.html`) y roja (Entre recreos, 10 a 13 años, `entre-recreos.html`).

- No necesita internet ni instalar nada.
- Funciona en computador, tableta y celular.
- Para usarla en una tableta, copie la carpeta al equipo y abra `index.html` desde el navegador. También puede publicarla en cualquier hosting estático.

> El botón **«Escuchar»** usa las voces que tenga instaladas el equipo. Si no hay una voz en español, el botón no aparece.

## Pantallas

El menú es un **mapa ilustrado de la vereda**: cada actividad es un lugar, y Nubi camina hasta el lugar que se toca. En celular el mapa se convierte en tarjetas.

| Lugar del mapa | Actividad | Categoría | Qué hace |
|---|---|---|---|
| La casita | Conoce las emociones | Reconocimiento | 6 emociones con su sensación en el cuerpo, cuándo aparecen y una idea para acompañarlas. |
| El río | El cuerpo habla | Reconocimiento | Se arrastra el color de una emoción a una parte del cuerpo de Nubi y se descubre qué se siente ahí. Todas las partes valen. |
| La banca | Memoria de caras | Reconocimiento | Parejas de cartas: cara y nombre, o cara y situación. Sin tiempo ni conteo de errores. |
| El patio | Nubi imita | Reconocimiento | Nubi hace una cara y se elige la carta igual; o se elige una emoción y Nubi la actúa. Sin cámara. |
| La escuela | Detective de emociones | Comprensión | Situaciones con 3 pistas para tocar (lo que pasó, la cara, el cuerpo). Acepta varias respuestas y termina con «¿Y tú qué harías?». |
| El puente | ¿Qué tan grande es? | Expresión | Se elige una emoción y su tamaño del 1 al 5. |
| El cielo | La nube que crece | Expresión y autorregulación | La nube de la emoción crece y se encoge; se eligen herramientas para cambiar su tamaño o dejarla así. |
| Los cultivos | Rincón de la calma | Autorregulación | Respiración guiada «Flor y vela» y «Globo». |
| El columpio | Sopla burbujas | Autorregulación | Mantener presionado para tomar aire y soltar para que la burbuja suba. |
| Las montañas | Traza la estrella | Autorregulación | Recorrer con el dedo una estrella: al subir se toma aire y al bajar se suelta. 5 puntas, 5 respiraciones. |
| El camino | Sonidos de la vereda | Atención plena | Suena un sonido del paisaje y se busca en el mapa de dónde viene. Termina con una escucha en silencio. |
| Las flores | Mi caja de calma | Autorregulación | Se eligen 3 cosas que calman y se puede imprimir la hoja. |
| Las casitas | Canción de las emociones | Vocabulario y grupo | Nubi canta una estrofa por emoción y se dan dos palmadas al compás. |
| La huerta | El jardín de Nubi | Motivación | Las semillas que se ganan jugando se vuelven flores. Se gana por participar, nunca por acertar. |

También hay una **Guía para docentes** con lo que conviene observar en cada actividad.

**Fuera de esta sección:**
- `votemos.html` · **Votemos en el aula**: modo proyector para todo el grupo. Los grupos votan con tarjetas de colores y luego se ve qué pasaría con cada opción. Se abre desde la portada.
- `propuesta-entre-recreos.html`: ocho mecánicas propuestas para Entre recreos (no forman parte de ese juego hasta que su autora lo decida). Ver `../PROPUESTA-ENTRE-RECREOS.md`.
- `anclaje.html`: **Técnicas de anclaje** de Entre recreos (se abre desde su menú). Seis ejercicios guiados por Nube con voz del navegador en español y sonido de fondo sintetizado (música suave, lluvia o río, con volumen): 5-4-3-2-1 con los sentidos, pies en la tierra, respiración cuadrada, abrazo de mariposa, objeto ancla y juego de categorías. Solo guarda la preferencia de sonido.
La casita de la barra superior y la tecla **Esc** permiten salir de cualquier actividad.

## Cómo personalizarla

Todo se edita con el Bloc de notas, sin programar:

- **Nombre de la mascota, preguntas por partida y tiempos de respiración:** `js/config/emociones.js` → `RC.CONFIG`.
- **Textos de cada emoción:** `js/config/emociones.js` → `RC.EMOTIONS`.
- **Situaciones del Detective:** `js/config/preguntas.js`. Al inicio del archivo se explica cómo agregar una, con su pista del cuerpo (`body`). Las ilustraciones disponibles están en `js/scenes.js`.
- **Lugares del mapa:** `js/config/emociones.js` → `RC.PLACES` (posición `x`, `y` en % sobre `assets/fase1/mapa-vereda.jpg`).
- **Textos de cada juego:** al inicio de cada archivo en `js/` (por ejemplo, las sensaciones de `cuerpo.js`, las ideas de `caja.js` o la letra de `cancion.js`).
- **Situaciones de Votemos:** lista `SCENES` dentro de `votemos.html`.

## Privacidad y cuidado emocional

- No pide nombres y no guarda respuestas ni emociones. Las semillas y el jardín viven solo en memoria y se vacían al cerrar la página. Solo recuerda en el equipo si el sonido está encendido o apagado (clave `rincon-calma:prefs`).
- No clasifica las emociones como buenas o malas, no diagnostica y no penaliza las respuestas.
- Respeta la opción «reducir movimiento» del sistema operativo.

## Estructura

```
rincon-de-la-calma/
├── index.html          portada del OVA (dos secciones, presentación, autoevaluación, créditos)
├── rincon.html         Sección 1: El Rincón de la Calma
├── entre-recreos.html  Sección 2: Entre recreos (web de la compañera, con tema rojo)
├── votemos.html        Votemos en el aula (modo proyector)
├── anclaje.html       Técnicas de anclaje (opción del menú de Entre recreos)
├── propuesta-entre-recreos.html  mecánicas propuestas para Entre recreos
├── css/        main.css · animations.css · fase1.css · fase2.css · fase3.css · responsive.css
├── js/
│   ├── config/ emociones.js · preguntas.js
│   ├── audio.js       sonidos sintetizados (Web Audio)
│   ├── speech.js      lectura en voz alta
│   ├── ui.js          componentes, íconos y caritas
│   ├── monster.js     mascota SVG y sus 11 estados
│   ├── scenes.js      ilustraciones de las situaciones
│   ├── navigation.js  cambio de pantallas sin recargar
│   ├── emotions.js · quiz.js · intensity.js · calm.js   (pantallas originales)
│   ├── garden.js · bubbles.js · nube.js                  (fase 1)
│   ├── cuerpo.js · memoria.js                            (fase 2; el Detective está en quiz.js)
│   ├── caja.js · cancion.js                              (fase 3)
│   ├── imita.js · estrella.js · sonidos.js               (juegos restantes del plan)
│   └── app.js         arranque
├── assets/       fondos, escenas, mascota, kit de interfaz, voz
│   ├── fase1/    mapa de la vereda, piezas del jardín, nube y Nubi regando
│   └── entre-recreos/  imágenes de la Sección 2
└── ARQUITECTURA.md    decisiones de diseño
```

## La mascota (frames ilustrados)

Nubi usa las ilustraciones de cuatro hojas que están fuera de la app, en `Assets/mascota/` de la carpeta del proyecto:

- `mascota.jpeg`: cuadrícula de 4 × 2.
- `emociones.jpeg`: cuadrícula de 3 × 2.
- `frames.jpeg`: cuadrícula de 4 × 2, con respiración, pensar, asco, salto y hablar.
- `animaciones extra.png`: 6 cuadros en una fila, con el parpadeo.

Cada cuadro se recortó, se le quitó el fondo, se alineó y se redujo a 448 × 480 px en `assets/mascota/frames/`. La app solo necesita esos frames.

| Estado | Frames que alterna |
|---|---|
| Reposo | `blink-1` y, cada pocos segundos, un parpadeo con `blink-2` a `blink-6` |
| Saludo | `hello`, `happy` |
| Alegría | `happy`, `happy-closed` |
| Tristeza | `sad-1`, `sad-2` |
| Enojo | `angry-1`, `angry-2` |
| Miedo | `scared-1`, `scared-2` |
| Sorpresa | `surprised-1`, `surprised-2` |
| Asco | `disgusted`, `disgusted-2` |
| Pensando | `thinking-2`, `thinking` |
| Celebración | `jump`, `hello`, `happy-closed` |
| Hablando (mientras suena «Escuchar») | `talking` |
| Respiración | `breath-in` al inhalar, `breath-out` al exhalar y `calm` al descansar |

Si cambian o se agregan hojas, vuelva a generar los frames desde la carpeta `rincon-de-la-calma` con PowerShell:

```
powershell -ExecutionPolicy Bypass -File tools\extraer-frames.ps1
```

La lista de hojas, su cuadrícula y el nombre de cada cuadro están al final de ese script. Las hojas PNG con fondo transparente se usan tal cual. Para cambiar qué frames usa cada estado, edite `STATES` al inicio de `js/monster.js`.

## Kit de interfaz

Los botones de la barra superior, las tarjetas del menú, las estrellas, las medallas, las nubes y los efectos vienen de la hoja `Assets/recursos_interfaz.jpeg` (en la carpeta del proyecto, junto a `rincon-de-la-calma`). Cada pieza está recortada y sin fondo en `rincon-de-la-calma/assets/ui/`, y en el código se usa con `RC.UI.kit('nombre')`.

| Dónde | Piezas |
|---|---|
| Barra superior | `ic-home`, `ic-sound` (en gris y tachado cuando el sonido está apagado) |
| Bienvenida | `ic-help` en «Guía para docentes» |
| Fondo | `cloud-white`, `cloud-blue` y `cloud-mint` de día; `cloud-purple` y `cloud-pink` en el Rincón de la calma |
| Menú | `card-sun`, `card-rain`, `card-storm` y `card-star`, con `btn-heart` e `ic-help` |
| Explorador | `star-yellow-s` en cada emoción vista y `badge-ribbon-gold` al conocer las seis |
| ¿Qué siente Nubi? | estrellas en el avance, `star-face` e `ic-help` en los mensajes, y estrellas y `fx-confetti` al terminar |
| ¿Qué tan grande es? | `fx-hearts` en «Gracias por contármelo» |
| Rincón de la calma | `badge-paw` y `fx-hearts` al terminar |

Quedan piezas listas sin usar todavía, para próximas mejoras: botones alargados (`pill-*`), otras medallas, monedas, burbujas, viento y los tres fondos pequeños (`bg-*`).

Para volver a recortar las piezas, por ejemplo si se cambia la hoja, ejecute desde la carpeta `rincon-de-la-calma`:

```
powershell -ExecutionPolicy Bypass -File tools\extraer-interfaz.ps1
```

## Fondos, escenas y piezas ilustradas

Las ilustraciones originales están fuera de la app, en `Assets/Escenarios/` y `Assets/Recursos/` de la carpeta del proyecto (junto a `recursos_interfaz.jpeg`). La app no las necesita para funcionar: usa copias reducidas y comprimidas que prepara el script `tools/extraer-recursos.ps1`.

| Carpeta | Contenido | Dónde se usa |
|---|---|---|
| `assets/fondos/` | `dia`, `tarde` y `noche`, en horizontal y en vertical (`-cel`) | De día en todas las pantallas; al atardecer en el Rincón de la calma. En celulares en vertical se usa la versión `-cel`. `noche` está lista pero todavía no se usa. |
| `assets/escenas/` | Las 10 situaciones del juego, más `bienvenida` | Una escena por pregunta en «¿Qué siente Nubi?»; `bienvenida` encabeza la guía para docentes. |
| `assets/ui/ic-*.png` | Reproducir, pausa, repetir, candado, teclado, viento, corazón con visto, casa | Dentro de los botones de las actividades y en las tarjetas del menú. |
| `assets/ui/face-*.png` | Siete caritas de emoción | Explorador, opciones del juego y teclado de intensidad. |
| `assets/ui/size-1…5.png` | Burbujas que crecen | Teclado del 1 al 5. |
| `assets/icons/app-*.png` | Ícono de la app (64, 180 y 512 px) | Pestaña del navegador y acceso directo en celulares. |

Si se cambia o se agrega una ilustración, conserve el mismo nombre de archivo y ejecute desde la carpeta `rincon-de-la-calma`:

```
powershell -ExecutionPolicy Bypass -File tools\extraer-recursos.ps1
```

Los dibujos SVG anteriores (paisaje, situaciones y caritas) siguen en el código como respaldo, por si falta alguna imagen.

## Color del texto y contraste

Todos los textos cumplen el contraste mínimo WCAG AA: 4.5:1 en texto normal y 3:1 en texto grande. En la práctica quedaron en 5:1 o más, medidos en computador y en celular sobre el fondo real de cada pantalla. Las reglas, basadas en el círculo cromático, están en la sección 10 de `css/main.css`:

- **Texto neutro:** azul pizarra (`--ink`, `--ink-soft`), complementario de los naranjas y ocres del paisaje.
- **Cada emoción escribe con su mismo tono oscurecido** (`ink` en `js/config/emociones.js`). Sobre su color fuerte (`c`) se usa el texto neutro.
- **Botones de color con texto blanco:** verde, azul y lila se oscurecieron lo justo para llegar a 5:1 sin cambiar de tono.
- **Texto sobre la ilustración:** nunca va directo; se pone sobre una placa de papel crema semitransparente (`--plate`), que funciona con cualquier fondo.

Si agrega un color nuevo, compruebe su contraste antes de usarlo, por ejemplo en webaim.org/resources/contrastchecker.

## Espaciado, tipografía y contenedores

La sección 11 de `css/main.css` define un sistema que deben usar los estilos nuevos:

- **Espacio:** escala de 4 px (`--sp-1` a `--sp-7`: 4, 8, 12, 16, 24, 32 y 48 px). Evite valores sueltos.
- **Tipografía:** escala modular 1.2 sobre el tamaño base (`--t-sm`, `--t-md`, `--t-lg`, `--t-xl`, `--t-2xl`). Ningún texto baja de 15 px, el interlineado del cuerpo es 1.5 y no se usan mayúsculas sostenidas, que cuestan más a quien empieza a leer.
- **Contenedores:** una sola superficie de papel cálido (`--surface`), de la misma familia que las placas. Bordes y sombras en azul pizarra translúcido (`--line`, `--line-strong`). Tres radios: `--r-s`, `--r-m` y `--r-l`.
- **Celular:** la tabla de la guía se muestra como fichas, sin desplazamiento lateral, y las tarjetas del menú se ajustan hasta 320 px de ancho.

## Sonidos

Todos los sonidos se sintetizan en el navegador con la Web Audio API (`js/audio.js`). No hay archivos de audio y funcionan sin internet. El estilo es ASMR: suave, cercano y cálido, sin ataques bruscos ni agudos chillones.

| Momento | Sonido |
|---|---|
| Tocar una tarjeta o un botón | Toque de madera con un brillo de kalimba |
| Confirmar | Dos notas de kalimba que suben |
| Acierto | Arpegio de kalimba y una burbuja |
| Respuesta distinta | Una nota neutra y amable; nunca suena a error |
| Terminar una actividad | Arpegio largo y lluvia de gotitas |
| Cambiar de pantalla | Roce suave, como pasar la página de un cuento |
| Tocar a Nubi | Burbuja «blup» |
| Teclado 1–5 | Una nota más alta por número, sin subir el volumen |
| Inhalar y exhalar | Aire que entra y sale, con un zumbido cálido debajo |

### Sonidos de fondo

Cada zona tiene un paisaje propio, muy bajo y siempre por debajo de los efectos:

| Zona | Paisaje |
|---|---|
| Bienvenida, menú y guía | Brisa suave con ráfagas lentas, hojas que se rozan y algún pájaro lejano cada 9 a 20 segundos |
| Actividades (emociones, «¿Qué siente Nubi?», intensidad) | Solo una brisa casi imperceptible, para no distraer mientras piensan |
| Rincón de la calma | Lluvia suave con gotitas y notas lejanas de kalimba |

- Al cambiar de zona, un paisaje se desvanece mientras entra el otro (unos 2,5 s), sin cortes ni silencios.
- Mientras suena «Escuchar», el fondo baja solo a una quinta parte y vuelve a subir al terminar.
- El botón del viento, en la barra superior, enciende o apaga solo el fondo; el del parlante apaga todo. La preferencia se guarda en el equipo junto con la del sonido; no es un dato personal.
- Los pájaros son inventados (píos cortos, trino rápido y silbido de dos notas) y siempre suenan a los lados, para que se sientan lejos.

Todas las notas usan la escala pentatónica de Do, que no tiene tensión. Para escucharlos uno por uno, y también cada paisaje de fondo y la bajada durante «Escuchar», abra `tools/escuchar-sonidos.html` en el navegador.

## Voz de Nubi

Nubi tiene dos voces, y ninguna es la voz automática del sistema:

- **Su voz al leer** («Escuchar»): una persona adulta graba las frases y la grabadora las transforma en la voz de Nubi (más aguda sin acelerar, cálida y suave). Se guardan en `assets/voz/`.
- **Su balbuceo** (sin palabras, sintetizado en `js/audio.js`): «mu-bí» al saludar, «ji-ji-ji» cuando lo tocan, «mmm-hm» cuando piensa y «u-pí-i» al celebrar. Nunca habla encima de la voz grabada.

Mientras habla, Nubi abre y cierra la boca y el fondo baja solo.

### Cómo grabar la voz

1. Abra `tools/grabar-voz.html` en Chrome o Edge (si el micrófono no responde al abrirlo con doble clic, use `tools/servidor-local.ps1`).
2. **Paso 0:** elija la carpeta `assets/voz` y active el micrófono.
3. **Paso 1, elegir la voz:** cada persona candidata lee las tres frases de muestra en una toma. Escuche cada toma con los tres tratamientos (Natural, Peluche +3 semitonos, Nube +5) y elija uno; el ajuste fino mueve el tono medio semitono.
4. **Paso 2, grabar el guion:** son 56 frases. <kbd>Espacio</kbd> graba y detiene; al detener, suena como Nubi; <kbd>Enter</kbd> guarda y pasa a la siguiente. Cada frase trae una indicación de cómo decirla.
5. **Paso 3:** si después cambia el tratamiento, «Volver a procesar todo» rehace la voz desde las grabaciones originales sin grabar de nuevo.

La grabadora escribe `assets/voz/voz.js` (la lista de frases grabadas). Si una frase falta, «Escuchar» usa la voz del equipo para ese texto completo, así que se puede grabar por partes.

### Grabaciones hechas con otra herramienta (MP3)

Las voces de diciembre de 2026 se hicieron fuera de la grabadora, en MP3. Están así:

- Cada frase es `assets/voz/<id>.mp3` (por ejemplo `emo-alegria.mp3`, `quiz-perro.mp3`, `calma-4.mp3`). En `assets/voz/voz.js` aparecen con el valor `"mp3"`.
- Las seis palabras de las emociones están juntas en `nombres.mp3`. `voz.js` dice en qué segundo empieza y termina cada una, y la app reproduce solo ese trozo.
- Los archivos tal como salieron de la herramienta están en `assets/voz/originales/`. La app no los usa: se pueden borrar o sacar antes de compartir la app.
- Si después se graba con `tools/grabar-voz.html`, la grabadora conserva estas entradas.

**Frases de los juegos nuevos:** están en `js/config/voz-juegos.js`, una por grabación, y la grabadora ya las muestra. Al tocar «Escuchar», cada juego lee solo sus títulos y mensajes (sin botones ni contadores; ver `RC.UI.readable`), así que con esas frases grabadas suena la voz de Nubi. Los textos que cambian según la emoción elegida (por ejemplo, «¿Dónde siente Nubi el miedo?») se leen con la voz del equipo.

**Frases que faltan:** la lista completa, con el nombre de archivo de cada una, está en `../FRASES-PARA-GRABAR.md`.
### Cuidados

- Graba solo un adulto que haya aceptado prestar su voz. **Nunca se graba a los niños** y la app no graba nada de quien la usa.
- Todo se procesa en el equipo; nada se envía a internet.
- La carpeta `assets/voz/crudo/` guarda las grabaciones originales para reprocesar. La app no la necesita: se puede mover fuera antes de compartir la app.
- El guion se arma solo a partir de los textos de `js/config/` y siempre muestra el texto actual. Si se cambia el texto de una frase ya grabada, vuelva a grabarla: la app seguiría usando la grabación anterior. Una frase nueva (por ejemplo, una pregunta agregada) aparece como pendiente.
