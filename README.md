# SolFa · Lectura, oído y ritmo musical

SolFa es una aplicación web gratuita y de código abierto para practicar lectura
musical en el pentagrama, entrenamiento auditivo y ritmo. Está pensada para
quienes empiezan desde cero y también para quienes ya leen música y quieren
mantener el oído y el pulso entrenados.

No requiere registro, no tiene anuncios y no envía datos a ningún servidor:
tus preferencias, tu progreso y tus estadísticas se guardan únicamente en el
navegador de tu dispositivo. El audio del entrenamiento auditivo, el metrónomo
del modo ritmo y los avisos breves de acierto o error se sintetizan en el
propio navegador, sin descargar archivos externos.

## Características del MVP

- **Tres familias de clave** con notación musical en pentagrama:
  - Clave de Sol (2.ª línea).
  - Clave de Do en posición alto (3.ª línea) y tenor (4.ª línea).
  - Clave de Fa (4.ª línea).
- **Notación musical con VexFlow**: pentagrama, claves, notas, plicas, líneas
  adicionales y alteraciones se dibujan en el navegador con VexFlow y las
  fuentes musicales libres Bravura y Academico, autohospedadas en el propio
  sitio.
- **Práctica libre configurable paso a paso**: un asistente guía por clave,
  método de respuesta, instrumento de referencia, rango de notas, líneas
  adicionales, alteraciones y dificultad (3, 4 o 6 opciones). Incluye un
  resumen editable antes de empezar. Las preguntas no tienen límite y la
  selección de notas evita repeticiones evidentes.
- **Dos métodos de respuesta**: opciones de nota con su nombre, o un teclado de
  piano fijo de una octava, de Do a Si (7 teclas blancas y 5 negras), sin
  nombres visibles. El teclado no cambia con la clave ni con el rango: siempre
  tiene la misma disposición. Acepta enarmónicos (Fa♯/Sol♭ comparten tecla) y
  notas de cualquier octava por su nombre, y desactiva las teclas negras cuando
  no se incluyen alteraciones.
- **Ocho niveles progresivos**: desde distinguir líneas y espacios hasta leer
  notas con líneas adicionales y alteraciones. Cada nivel tiene 10 preguntas y
  se aprueba con 8 aciertos. Todos los niveles están abiertos desde el
  principio: la app recomienda el siguiente paso, pero no bloquea a quien ya
  sabe leer.
- **Repaso adaptativo de errores**: cada fallo en práctica libre o en los
  niveles se guarda por clave, distinguiendo notas y posiciones del pentagrama.
  El repaso propone sesiones de 10 preguntas ponderadas por número de fallos,
  sin repetición inmediata. Una nota o posición sale del repaso tras dos
  aciertos consecutivos; si se vuelve a fallar, su contador se reinicia.
- **Entrenamiento auditivo con audio local**: un apartado propio en `/oido`
  para entrenar el oído con la misma experiencia paso a paso. Permite
  reconocer notas (una nota y su nombre) o intervalos (dos notas seguidas y su
  distancia). En el modo de notas se elige una tonalidad entre las 24 del
  círculo de quintas (12 mayores y 12 menores) y su tónica funciona como sonido
  de referencia. Las notas del ejercicio se limitan a la escala diatónica de
  esa tonalidad, con su grafía correcta. Incluye intervalos según dificultad,
  3/4/6 opciones, repetición ilimitada, botón grande de escucha, corrección con
  explicación breve y estadísticas propias separadas de las de lectura. El
  sonido se genera con Web Audio API en el navegador, por lo que funciona sin
  conexión y sin archivos de audio externos.
- **Modo ritmo con metrónomo local**: un apartado propio en `/ritmo` con escuela
  de figuras y silencios (redonda, blanca, negra, corchea, semicorchea,
  puntillos y silencios), compases de 2/4, 3/4, 4/4 y 6/8, seis niveles
  progresivos de diez preguntas (se aprueba con ocho aciertos) y repaso
  adaptativo ponderado por fallos. Incluye lectura a tempo con clic de entrada,
  metrónomo sintetizado con Web Audio API y una zona táctil grande con
  tolerancia ajustable (estricta, normal o amplia), feedback visual y sonoro,
  y dificultad configurable. Para evitar frustración, la lectura a tempo ofrece
  también un modo alternativo de opción múltiple sin pulsar. Las duraciones se
  dibujan con VexFlow y el progreso rítmico se guarda por separado.
- **Corrección educativa inmediata**: tras cada respuesta se indica si es
  correcta, cuál era la nota y qué posición ocupa en el pentagrama o qué
  intervalo sonaba. Un aviso sonoro muy breve de acierto o error, generado con
  Web Audio API, refuerza el resultado sin interrumpir la práctica.
- **Estadísticas de sesión y globales**: ejercicios hechos, aciertos, errores,
  porcentaje de acierto, racha actual y mejor racha.
- **Instalable y utilizable sin conexión**: incluye manifiesto web, iconos y un
  service worker propio que precachea las rutas, los recursos estáticos, las
  fuentes musicales y el bloque de VexFlow. Tras la primera carga se puede
  abrir desde la pantalla de inicio y practicar sin red. Los avisos de «Sin
  conexión» y de nueva versión aparecen sin recargar la página por sorpresa.
- **Guardado local robusto**: estado versionado en `localStorage`
  (`solfa:v1`) con saneado de datos corruptos. El progreso y el libro de fallos
  de lectura se guardan por clave; el progreso de niveles, las estadísticas y
  el repaso rítmico se guardan aparte. Puedes reiniciar el progreso sin perder
  tus preferencias.
- **Tema claro, oscuro o del sistema** con detección previa al primer pintado
  para evitar parpadeos.
- **Diseño adaptable** a móvil, tableta y escritorio, con foco visible,
  navegación por teclado, etiquetas accesibles y respeto por
  `prefers-reduced-motion`.
- **Instrumento como referencia opcional**: violín, viola y violonchelo ofrecen
  rangos sugeridos para las combinaciones de clave habituales. Nunca te obligan
  a una clave concreta ni restringen la práctica.

### Lo que aún no incluye

Quedan fuera, por ahora:

- Armaduras dibujadas en el pentagrama, acordes y armonía.
- Cuentas, sincronización en la nube o backend de cualquier tipo.

## Tecnología

- [Next.js 16](https://nextjs.org) con App Router y Turbopack.
- React 19 y TypeScript en modo estricto.
- Tailwind CSS 4 con variables de diseño para los temas claro y oscuro.
- [VexFlow 5](https://www.vexflow.com/) para la notación musical, cargado de
  forma diferida y con las fuentes Bravura y Academico autohospedadas. Consulta
  las licencias en [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- Service worker propio sin dependencias externas, manifiesto web generado con
  la convención de metadatos de Next.js e iconos PNG locales.
- Vitest para las pruebas unitarias de la lógica musical, de ejercicios, del
  repaso y de los artefactos PWA.

No hay servicios externos, base de datos ni variables de entorno.

## Requisitos

- Node.js 20.9 o superior.
- npm (incluido con Node.js).

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre la dirección que muestre el servidor (por defecto
`http://localhost:3000`).

### Scripts disponibles

| Comando             | Qué hace                                              |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Inicia el servidor de desarrollo.                     |
| `npm run build`     | Genera la compilación de producción.                  |
| `npm start`         | Sirve la compilación de producción.                   |
| `npm run test`      | Ejecuta las pruebas unitarias con Vitest.             |
| `npm run test:watch`| Ejecuta las pruebas en modo vigilancia.               |
| `npm run lint`      | Pasa ESLint al proyecto.                              |
| `npm run typecheck` | Comprueba los tipos de TypeScript sin emitir archivos.|

## Cómo funciona la lectura musical

Las claves se modelan con la nota que ocupa la primera línea inferior del
pentagrama:

| Clave | Primera línea | Nota de referencia |
| ----- | ------------- | ------------------ |
| Sol   | Mi4 (E4)      | Sol4 (G4) en la 2.ª línea |
| Do alto | Fa3 (F3)   | Do4 (C4) en la 3.ª línea |
| Do tenor | Re3 (D3)  | Do4 (C4) en la 4.ª línea |
| Fa    | Sol2 (G2)     | Fa3 (F3) en la 4.ª línea |

Cada paso diatónico (línea o espacio) equivale a una posición entera: `0` es
la primera línea y `8` la quinta. Las posiciones negativas son líneas o
espacios adicionales inferiores y las mayores que `8`, adicionales superiores.
La altura se calcula a partir de esa posición y de la clave activa.

Las alteraciones solo se generan cuando son idiomáticas: se excluyen Mi♯,
Si♯, Do♭ y Fa♭. Una alteración no cambia la posición de la nota en el
pentagrama.

## Cómo funciona el entrenamiento auditivo

El apartado `/oido` comparte el enfoque de asistente paso a paso de la práctica
libre: un ajuste por pantalla, barra de progreso, navegación Atrás/Siguiente,
resumen editable antes de empezar y sesión con corrección inmediata.

- **Modos**: reconocer notas (suena una nota y eliges su nombre) o reconocer
  intervalos (suenan dos notas ascendentes, primero la grave y después la
  aguda, y eliges la distancia).
- **Tonalidad**: en el modo de notas eliges una de las 24 tonalidades del
  círculo de quintas (12 mayores y sus 12 menores relativas, de 0 a 6
  alteraciones). La tónica de la tonalidad elegida es el sonido de referencia:
  por ejemplo, en Sol mayor se oye un Sol. Las notas del ejercicio se limitan a
  la escala diatónica de la tonalidad (mayor o menor natural) y usan su grafía
  correcta: en Re mayor solo pueden sonar y aparecer como opciones Re, Mi, Fa♯,
  Sol, La, Si y Do♯; en Si♭ mayor, Si♭, Do, Re, Mi♭, Fa, Sol y La. No hay un
  ajuste separado de alteraciones.
- **Dificultad**: fácil, normal o experto, con 3, 4 o 6 opciones entre las siete
  notas de la escala en el modo de notas. En intervalos también determina el
  conjunto disponible: intervalos frecuentes en fácil, habituales en normal y
  los doce intervalos (incluido el tritono) en experto.
- **Audio local**: cada nota se sintetiza con osciladores y una envolvente
  suave mediante Web Audio API. No hay MP3 ni peticiones de red; el contexto
  de audio se desbloquea al pulsar «Empezar a entrenar» y la pregunta se
  reproduce al aparecer, con un botón grande para repetirla. Si el navegador no
  ofrece audio, se muestra un aviso sin interrumpir la sesión.
- **Persistencia separada**: los ajustes de oído se guardan en
  `preferences.earTraining` y sus estadísticas en `earStats`, sin mezclarlas
  con las de lectura ni con el libro de fallos del repaso adaptativo.

## Cómo funciona el modo ritmo

El apartado `/ritmo` organiza la práctica en cuatro pestañas: escuela de
figuras, niveles, repaso adaptativo y lectura a tempo.

- **Duraciones exactas en ticks**: todas las figuras se miden en ticks con la
  negra = 4 (resolución de semicorchea). Así, redonda = 16, blanca con puntillo
  = 12, blanca = 8, negra con puntillo = 6, negra = 4, corchea = 2 y
  semicorchea = 1. Los silencios duran lo mismo que su figura equivalente. Los
  compases suman 8 ticks (2/4), 12 (3/4 y 6/8) o 16 (4/4), de modo que los
  patrones y las preguntas de completar compás nunca dependen de decimales.
- **Escuela y niveles**: la escuela muestra las once figuras y silencios y los
  cuatro compases con su dibujo, duración y explicación. Los seis niveles
  combinan reconocer figuras, calcular su duración, completar compás e
  identificar el compás de un patrón. Cada nivel tiene diez preguntas y se
  supera con ocho aciertos; todos están abiertos desde el principio.
- **Lectura a tempo**: se configura con un asistente paso a paso (respuesta,
  compás, tempo, tolerancia, duración del patrón y dificultad) con el mismo
  estilo y transiciones que la práctica libre. El metrónomo se programa con Web Audio API (un compás de
  clic de entrada y después el pulso del patrón, con acentos al inicio del
  compás y en el segundo grupo del 6/8) y la medición usa `performance.now()`
  frente al reloj de audio. En modo táctil se toca una zona grande (o la barra
  espaciadora) por cada figura con sonido; los silencios no se tocan. La
  tolerancia se ajusta entre estricta (±0,10 s), normal (±0,18 s) y amplia
  (±0,28 s), y el resultado muestra cada ataque como a tiempo, pronto, tarde o
  sin tocar. El modo de opción múltiple lee el mismo tipo de patrones sin
  pulsar.
- **Repaso rítmico**: los fallos de figuras, silencios, compases y patrones se
  guardan en un libro propio con claves como `fig:quarter`,
  `complete:4/4:half` o `meter:6/8`. El repaso propone diez preguntas
  ponderadas por número de fallos; cada entrada se retira tras dos aciertos
  seguidos y vuelve a empezar si se falla de nuevo.
- **Persistencia separada**: ajustes en `preferences.rhythm`, niveles en
  `progress.rhythmLevels`, estadísticas en `rhythmStats` y fallos en
  `rhythmReview`. Reiniciar el progreso limpia también estos datos rítmicos y
  conserva las preferencias.

## PWA y uso sin conexión

La aplicación se puede instalar como PWA desde navegadores compatibles. En
Chromium, Edge y navegadores basados en Chromium aparece el botón «Instalar
SolFa» en la cabecera cuando el navegador emite `beforeinstallprompt`; en iOS la
instalación se hace desde Safari con «Compartir → Añadir a pantalla de inicio».
Las instrucciones también están en `/acerca#instalar`.

El service worker (`public/sw.js`) se registra solo en producción y precachea
las rutas principales (incluidas `/oido` y `/ritmo`), los iconos, el
manifiesto, las fuentes musicales y los recursos estáticos que cada página
referencia en el HTML desplegado (también las rutas
`/_next/static/immutable/...` de Vercel). El manifiesto incluye accesos
directos a práctica libre, niveles, repaso, modo ritmo y entrenamiento
auditivo. El chunk diferido de VexFlow
se añade a la caché en segundo plano tras la primera visita. Las navegaciones
usan red primero con respaldo en caché; los recursos estáticos usan caché
primero.

La URL de registro incluye una versión por despliegue (`sw.js?v=...`, tomada de
`VERCEL_GIT_COMMIT_SHA` o `VERCEL_DEPLOYMENT_ID` en Vercel) que separa las
cachés. Al publicar una versión nueva, la app avisa con un botón «Actualizar» y
no recarga hasta que la persona usuaria lo pulsa. El service worker necesita
HTTPS (o `localhost`) para activarse.

## Estructura del proyecto

```text
app/                      Páginas (App Router), manifiesto PWA, estilos globales e icono
components/
  ear/                    Asistente, ilustraciones y sesión de entrenamiento auditivo
  layout/                 Cabecera, pie, marca y selector de tema
  music/                  Integración de VexFlow, pentagrama y componentes de nota
  practice/               Selectores, ejercicios, repaso, progreso y resúmenes
  providers/              Estado con persistencia local y contexto PWA
  pwa/                    Botón de instalación y avisos de conexión/actualización
  rhythm/                 Escuela, niveles, quiz, lectura a tempo y repaso rítmico
  ui/                     Botones, controles segmentados, interruptores e iconos
lib/
  audio/                  Sintetizador local con Web Audio API, tonos y metrónomo
  ear/                    Ajustes, catálogo, preguntas, feedback, audio y sesión de oído
  exercises/              Reglas, candidatos, generador, bolsa ponderada y sesión
  levels/                 Definición de los ocho niveles
  music/                  Alturas, claves y posiciones del pentagrama
  practice/               Preferencias y reglas de la práctica libre
  review/                 Libro de fallos, pesos, sesiones y textos del repaso
  rhythm/                 Figuras, compases, patrones, niveles, timing y repaso
  stats/                  Formato de estadísticas
  storage/                Esquema versionado y adaptador de localStorage
public/
  fonts/                  Fuentes Bravura y Academico con sus licencias OFL
  icons/                  Iconos PNG de la PWA y versión maskable
  sw.js                   Service worker con precache y respaldo sin conexión
tests/                    Pruebas unitarias con Vitest
```

## Privacidad y almacenamiento

SolFa guarda un único objeto JSON bajo la clave `solfa:v1` de
`localStorage` con preferencias (tema, última clave, práctica libre,
entrenamiento auditivo y modo ritmo), progreso de niveles de lectura por clave,
progreso de los niveles de ritmo, estadísticas de lectura, de oído y de ritmo,
el libro de fallos del repaso de lectura por clave y candidato, y el libro de
fallos rítmico. El service worker mantiene además una caché local de recursos
estáticos y rutas para funcionar sin conexión. No se usan cookies, analítica ni
peticiones a servidores propios, y todo el audio se genera en el dispositivo.

El estado guardado se sanea al cargar: si el JSON está corrupto, la versión no
coincide o algún campo es inválido, se aplican valores seguros por defecto sin
romper la aplicación. Si el navegador bloquea `localStorage`, la app sigue
funcionando durante la sesión actual.

## Pruebas y calidad

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

Las pruebas cubren la conversión entre posiciones y alturas, las líneas
adicionales, la orientación de plicas, las restricciones de alteraciones, el
generador de ejercicios con opciones únicas, la bolsa aleatoria equilibrada, el
motor de sesión, el umbral de aprobación, la normalización de preferencias, el
saneado de la persistencia, el libro de fallos y las sesiones del repaso
adaptativo, la lógica del entrenamiento auditivo (catálogo de notas, escalas
de las 24 tonalidades del círculo de quintas, intervalos, opciones únicas,
feedback, sesión y secuencias de audio), el modo ritmo (figuras, compases y
patrones exactos, generación de preguntas, repaso rítmico, programación de
clics y evaluación de pulsaciones con tolerancia), el manifiesto PWA, los
iconos y la configuración del service worker.

## Despliegue en Vercel

SolFa es una aplicación Next.js estática en cuanto a datos: no necesita
variables de entorno ni servicios externos.

1. Sube el proyecto a un repositorio de tu cuenta de GitHub (o GitLab/Bitbucket).
2. En el panel de Vercel, elige **Add New → Project** e importa el repositorio.
3. Vercel detecta Next.js automáticamente. Mantén los valores por defecto:
   - Build Command: `npm run build`
   - Output: gestionado por el adaptador de Next.js
   - Install Command: `npm install`
4. Pulsa **Deploy**. Cuando termine, tendrás una URL pública con HTTPS, requisito
   para que el service worker y la instalación como PWA funcionen.

También puedes desplegar desde la CLI de Vercel (`vercel`) si tienes la cuenta
configurada en tu equipo. La persistencia es local al navegador de cada
visitante, así que no hace falta configurar ninguna base de datos.

## Contribuir

Las propuestas y mejoras son bienvenidas:

1. Revisa que las pruebas, el lint, el typecheck y el build de producción pasen.
2. Mantén la lógica musical y de ejercicios separada de la interfaz, con
   pruebas para cualquier regla nueva.
3. Conserva el enfoque sin cuentas ni servicios externos para el MVP.
4. Respeta los idiomas: la interfaz y la documentación están en español; los
   identificadores del código, en inglés.

## Hoja de ruta

- Armaduras y lectura tonal en el pentagrama.
- Más modos de entrenamiento auditivo (acordes y melodías).
- Sincronización opcional entre dispositivos.

## Licencia

El código de SolFa se distribuye bajo la licencia MIT. Consulta
[LICENSE](./LICENSE). Las atribuciones de terceros están en
[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
