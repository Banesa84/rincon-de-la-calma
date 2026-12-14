# El Rincón de la Calma: arquitectura de la aplicación

Aplicación web educativa basada en el anteproyecto *«El Rincón de la Calma como estrategia pedagógica para fortalecer la regulación emocional en un aula multigrado rural»* (Maestría en Docencia Universitaria, Universidad de Nariño).

## 1. Decisiones tomadas a partir del documento

| Tema | Encargo original | Decisión | Por qué |
|---|---|---|---|
| Nombre | «Monstruo de las Emociones» | **El Rincón de la Calma** | Es el nombre del proyecto de investigación. |
| Edad | 6 a 10 años | **5 a 13 años (1.º a 5.º)** | Es el aula multigrado descrita en el microcontexto. |
| Mascota | Monstruo genérico | **Nubi**, el monstruo turquesa de *Assets/mascota.jpeg* | Retoma las ilustraciones del proyecto. El nombre se cambia en `js/config/emociones.js`. |
| Emociones | 6 principales | Alegría, tristeza, enojo, miedo, sorpresa y asco, más **calma** | Son las seis de *emociones.jpeg*. La calma es la meta del Rincón. |
| Actividades | 5 pantallas | Cada una se vincula con una categoría de análisis del proyecto | Ver la tabla de la sección 2. |
| Lectura | (no pedida) | Botón «Escuchar» con voz sintetizada | Los niños de 1.º grado aún no leen con fluidez. |
| Conexión | Sin conexión tras cargar | **100 % local**, sin servidor ni internet | Sede rural. Basta abrir `index.html` con doble clic. |
| Datos | Sin datos personales | Solo se guarda la preferencia de sonido | Cumple 4.7.1 del anteproyecto y la Ley 1581 de 2012. |
| Carácter | — | Educativo, **no terapéutico ni diagnóstico** | Lo exige 4.5.2 y 4.7.2 del anteproyecto. |

## 2. Actividades y categorías de análisis

| Pantalla | Categoría del proyecto | Qué hace el niño o la niña |
|---|---|---|
| Conoce las emociones (explorador) | Reconocimiento | Toca seis tarjetas; Nubi cambia de expresión y se explica cada emoción. |
| ¿Qué siente Nubi? (opción múltiple) | Comprensión | Relaciona situaciones de la vida rural con la emoción que pueden provocar. |
| ¿Qué tan grande es? (teclado 1–5) | Expresión | Elige una emoción y cuenta su tamaño, sin calificación. |
| Rincón de la calma (respiración) | Autorregulación | Respira guiado por Nubi («flor y vela» o «globo»). |
| El cuerpo habla (`cuerpo.js`) | Reconocimiento | Arrastra el color de una emoción al cuerpo de Nubi y descubre qué se siente en cada parte. |
| Memoria de caras (`memoria.js`) | Reconocimiento | Empareja caras con nombres o con situaciones. |
| Nubi imita (`imita.js`) | Reconocimiento | Lee la expresión de Nubi o le pide que actúe una emoción. |
| Detective de emociones (`quiz.js`) | Comprensión | Toca pistas (lo que pasó, la cara, el cuerpo) y responde; luego «¿Y tú qué harías?». Reemplaza la opción múltiple simple. |
| La nube que crece (`nube.js`) | Expresión y autorregulación | Muestra el tamaño de su emoción y elige herramientas para cambiarlo. |
| Sopla burbujas (`bubbles.js`) · Traza la estrella (`estrella.js`) | Autorregulación | Respiración lenta con el dedo: inflar burbujas o recorrer una estrella. |
| Sonidos de la vereda (`sonidos.js`) | Atención plena | Escucha un sonido sintetizado del paisaje y lo ubica en el mapa. |
| Mi caja de calma (`caja.js`) | Autorregulación | Elige 3 estrategias propias e imprime su hoja. |
| Canción de las emociones (`cancion.js`) | Vocabulario y grupo | Canta con Nubi y da palmadas al compás. |
| El jardín de Nubi (`garden.js`) | Motivación | Las semillas ganadas por participar se vuelven flores (solo en memoria). |

## 3. Estructura de archivos

```
rincon-de-la-calma/
├── rincon.html             Estructura de pantallas y orden de carga (index.html es la portada del OVA)
├── ARQUITECTURA.md         Este documento
├── README.md               Cómo ejecutar y personalizar
├── css/
│   ├── main.css            Variables de diseño, componentes y pantallas
│   ├── animations.css      Mascota (estados) y animaciones de interfaz
│   ├── fase1.css · fase2.css · fase3.css   Estilos de los juegos nuevos
│   └── responsive.css      Teléfono, tableta, horizontal y movimiento reducido
├── js/
│   ├── config/
│   │   ├── emociones.js    Datos de emociones, actividades y parámetros
│   │   └── preguntas.js    Banco de preguntas configurable
│   ├── audio.js            Motor de sonidos sintetizados (Web Audio API)
│   ├── speech.js           Lectura en voz alta (Web Speech API, opcional)
│   ├── ui.js               Componentes reutilizables e íconos SVG
│   ├── monster.js          Mascota SVG y máquina de estados
│   ├── scenes.js           Ilustraciones SVG de las situaciones
│   ├── navigation.js       Navegador de pantallas sin recargas
│   ├── emotions.js         Pantalla: explorador de emociones
│   ├── quiz.js             Pantalla: opción múltiple
│   ├── intensity.js        Pantalla: teclado 1–5
│   ├── calm.js             Pantalla: zona de tranquilidad
│   ├── garden.js · bubbles.js · nube.js          Fase 1 (jardín, burbujas, nube)
│   ├── cuerpo.js · memoria.js                     Fase 2 (el Detective vive en quiz.js)
│   ├── caja.js · cancion.js                       Fase 3
│   ├── imita.js · estrella.js · sonidos.js        Juegos restantes del plan
│   └── app.js              Arranque, bienvenida, menú y controles globales
└── assets/               Fondos, escenas, mascota (frames PNG), kit de interfaz, voz y fase1/ (mapa y jardín)
```

La mascota, los fondos, las escenas, el kit de interfaz, el mapa de la vereda y las piezas del jardín son imágenes ilustradas dentro de `assets/`. Algunos detalles (caritas, estrella, efectos) se dibujan en SVG desde el código. Todo es local: no se descarga nada de internet.

**Por qué scripts clásicos y no módulos ES:** el navegador bloquea `import` cuando la página se abre desde un archivo local (`file://`). Cada archivo es una función autoejecutable que registra su módulo en el espacio de nombres global `RC`. El orden de carga está en `rincon.html`.

## 4. Mapa de navegación

```
           ┌──────────────┐
           │  Bienvenida  │──── Guía para docentes
           └──────┬───────┘
                  │ Comenzar
           ┌──────▼───────┐
           │     Menú     │◄──────── botón Casita (siempre visible) / tecla Esc
           └──┬───┬───┬───┘
   ┌──────────┘   │   │   └──────────────┐
   ▼              ▼   ▼                  ▼
Explorador   Opción  Teclado 1–5 ──► Rincón de la calma
             múltiple    (invitación      (al terminar puede ir
                          opcional)        al teclado 1–5)

Hoy el menú es el mapa de la vereda (RC.PLACES) y lleva a 14 actividades;
todas siguen el mismo patrón: Menú → actividad → Casita/Esc para volver.
```

* Hay una sola página. Las pantallas son `<section class="screen">` que se activan y desactivan.
* El botón **Casita** y la tecla **Esc** permiten salir de cualquier actividad en cualquier momento.
* El botón «Atrás» del navegador también funciona (`history.pushState`).

## 5. Sistema de estados

### 5.1 Aplicación
`RC.Nav` guarda la pantalla actual. Cada pantalla es un módulo con `enter(params)` y `leave()`:
* `enter` reinicia la actividad y coloca a la mascota en el estado adecuado.
* `leave` detiene temporizadores, la voz y la respiración.

Las animaciones de las pantallas ocultas quedan en pausa.

### 5.2 Mascota
| Estado | Boca | Ojos | Cuerpo y brazos | Efectos |
|---|---|---|---|---|
| `idle` | sonrisa | abiertos y parpadean | balanceo suave | antenas y cola se mecen |
| `hello` | abierta | abiertos | saluda con la mano | orejas arriba |
| `happy` | abierta | abiertos | salta y levanta los brazos | destellos |
| `sad` | triste | abiertos y miran abajo | se encoge, abraza su barriga | lágrima, orejas caídas |
| `angry` | apretada | cejas juntas | manos en la cintura, sacudida breve | vapor, mejillas rojas |
| `scared` | temblorosa | muy abiertos, pupilas pequeñas | tiembla, manos al pecho | gota de sudor |
| `surprised` | «¡oh!» | muy abiertos | brinca una vez, brazos abiertos | orejas arriba |
| `disgusted` | lengua afuera | entrecerrados | se echa hacia atrás | — |
| `thinking` | de lado | miran arriba | cabeza inclinada, mano al mentón | globo «?» |
| `celebrate` | abierta | felices (^ ^) | salta y celebra | confeti y destellos |
| `breathing` | tranquila o soplando | cerrados | se infla y desinfla al ritmo | líneas de aire al soplar |

La API es `monster.setState(estado, { intensity: 1–5, duration, then })`. La intensidad modifica la variable CSS `--amp`, que escala el tamaño del movimiento. En el teclado 1–5, un «5» se nota más que un «1».

## 6. Componentes reutilizables (`RC.UI`)
* `h(tag, props, ...hijos)`: crea elementos DOM sin usar `innerHTML` para el texto.
* `icon(nombre)` y `face(emoción)`: íconos SVG y caritas de emoción.
* `speakButton(texto)`: botón «Escuchar»; se oculta si el navegador no tiene voz.
* `emotionStyle(emoción)`: variables CSS de color (`--c`, `--c-soft`, `--c-d`, `--c-ink`).
* `announce(texto)`: avisos para lectores de pantalla.
* `shuffle(lista)`.
* Clases CSS: `.btn`, `.icon-btn`, `.card`, `.emo-card`, `.opt`, `.key` y `.chip-btn`.

## 7. Estrategia de animación
1. **Estructura SVG por partes:** cabeza, orejas, antenas, ojos, pupilas, cejas, boca, cuerpo, brazos, piernas y cola. Cada parte es un `<g>` con su punto de giro definido en CSS.
2. **CSS se encarga de las poses y las repeticiones.** Los atributos `data-state`, `data-mouth` y `data-eyes` activan transformaciones con `transition` (poses) y `@keyframes` (bucles).
3. **JavaScript se encarga del tiempo y la interacción:** parpadeo aleatorio, mirada que sigue al puntero o al dedo, reinicio de animaciones de entrada, sincronización con la respiración (`data-breath` y `--breath-ms`) y reacción al tocar a Nubi.
4. **Rendimiento:** solo se animan `transform` y `opacity`, y las pantallas ocultas quedan en pausa.
5. **Accesibilidad:** con `prefers-reduced-motion` se eliminan los bucles, pero se conservan las poses y la guía de respiración.
6. **Sin sobreestímulo:** los movimientos son cortos y suaves, no hay destellos rápidos (cuidado de la fotosensibilidad) y los sonidos son breves y a bajo volumen.

## 8. Sonido (`RC.Audio`)
Todos los sonidos se sintetizan con osciladores y ruido filtrado; no hay archivos de audio.

| Sonido | Uso |
|---|---|
| `select` | Tocar una tarjeta o una opción |
| `confirm` | Confirmar o avanzar |
| `correct` | Respuesta que coincide |
| `gentle` | Respuesta que no coincide (neutro, nunca «error») |
| `celebrate` | Fin de una actividad |
| `transition` | Cambio de pantalla |
| `key(n)` | Teclado 1–5: el tono sube con el número |
| `inhale` y `exhale` | Guía de respiración, muy suave |

El `AudioContext` se crea en el primer toque del usuario, respetando las reglas de reproducción automática. El interruptor global queda guardado en `localStorage` (`rincon-calma:prefs`), que es el único dato que se almacena.

## 9. Psicología y seguridad
* Ninguna emoción se presenta como buena o mala: «Todas las emociones son importantes».
* En la opción múltiple se pregunta qué siente **Nubi**, no el niño. Varias respuestas pueden ser válidas, porque «cada quien siente distinto».
* Si la respuesta no coincide, no hay tachas, sonidos de error ni puntos menos. Hay una pista y otro intento; al segundo intento se resaltan las opciones que coinciden.
* Las estrellas premian la **participación** (situaciones exploradas), no los aciertos.
* El teclado 1–5 no interpreta ni diagnostica. Responde «Gracias por contármelo» y, si la emoción es grande, invita a respirar o a hablar con un adulto de confianza.
* El niño puede elegir «Ahora no quiero contar».
* No se guarda ninguna respuesta emocional.
