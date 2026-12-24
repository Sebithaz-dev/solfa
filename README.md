# SolFa · Lectura musical libre

SolFa es una aplicación web gratuita y de código abierto para practicar la
lectura musical en el pentagrama. Está pensada para quienes empiezan desde cero
y también para quienes ya leen música y quieren mantener el oído visual
entrenado.

No requiere registro, no tiene anuncios y no envía datos a ningún servidor:
tus preferencias, tu progreso y tus estadísticas se guardan únicamente en el
navegador de tu dispositivo.

## Características del MVP

- **Tres familias de clave** con notación SVG nativa:
  - Clave de Sol (2.ª línea).
  - Clave de Do en posición alto (3.ª línea) y tenor (4.ª línea).
  - Clave de Fa (4.ª línea).
- **Práctica libre configurable**: clave, rango de notas (de grave a agudo),
  líneas adicionales, sostenidos y bemoles ocasionales y dificultad (3, 4 o 6
  opciones). Las preguntas no tienen límite y la selección de notas evita
  repeticiones evidentes.
- **Ocho niveles progresivos**: desde distinguir líneas y espacios hasta leer
  notas con líneas adicionales y alteraciones. Cada nivel tiene 10 preguntas y
  se aprueba con 8 aciertos. Todos los niveles están abiertos desde el
  principio: la app recomienda el siguiente paso, pero no bloquea a quien ya
  sabe leer.
- **Corrección educativa inmediata**: tras cada respuesta se indica si es
  correcta, cuál era la nota y qué posición ocupa en el pentagrama.
- **Estadísticas de sesión y globales**: ejercicios hechos, aciertos, errores,
  porcentaje de acierto, racha actual y mejor racha.
- **Guardado local robusto**: estado versionado en `localStorage`
  (`solfa:v1`) con saneado de datos corruptos. El progreso de niveles se guarda
  por clave. Puedes reiniciar el progreso sin perder tus preferencias.
- **Tema claro, oscuro o del sistema** con detección previa al primer pintado
  para evitar parpadeos.
- **Diseño adaptable** a móvil, tableta y escritorio, con foco visible,
  navegación por teclado, etiquetas accesibles y respeto por
  `prefers-reduced-motion`.
- **Instrumento como referencia opcional**: violín, viola y violonchelo ofrecen
  rangos sugeridos para las combinaciones de clave habituales. Nunca te obligan
  a una clave concreta ni restringen la práctica.

### Lo que aún no incluye

Este MVP se centra en la lectura visual de alturas. Quedan fuera, por ahora:

- Entrenamiento auditivo con audio (aparece como «Próximamente» en la interfaz).
- Armaduras, tonalidades, intervalos, acordes y ritmo.
- Cuentas, sincronización en la nube o backend de cualquier tipo.

## Tecnología

- [Next.js 16](https://nextjs.org) con App Router y Turbopack.
- React 19 y TypeScript en modo estricto.
- Tailwind CSS 4 con variables de diseño para los temas claro y oscuro.
- Notación musical en SVG nativo, sin VexFlow ni fuentes musicales externas.
  Las rutas de los glifos de las claves proceden de Material Design Icons
  (consulta [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)).
- Vitest para las pruebas unitarias de la lógica musical y de ejercicios.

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

## Estructura del proyecto

```text
app/                      Páginas (App Router), estilos globales e icono
components/
  layout/                 Cabecera, pie, marca y selector de tema
  music/                  Pentagrama, claves, notas y alteraciones en SVG
  practice/               Selectores, ejercicios, progreso y resúmenes
  providers/              Proveedor de estado con persistencia local
  ui/                     Botones, controles segmentados, interruptores e iconos
lib/
  exercises/              Reglas, candidatos, generador, sesión y corrección
  levels/                 Definición de los ocho niveles
  music/                  Alturas, claves y posiciones del pentagrama
  practice/               Preferencias y reglas de la práctica libre
  stats/                  Formato de estadísticas
  storage/                Esquema versionado y adaptador de localStorage
tests/                    Pruebas unitarias con Vitest
```

## Privacidad y almacenamiento

SolFa guarda un único objeto JSON bajo la clave `solfa:v1` de
`localStorage` con tres partes: preferencias (tema, última clave y
configuración de práctica libre), progreso de niveles por clave y
estadísticas acumuladas. No se usan cookies, analítica ni peticiones a
servidores propios.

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
motor de sesión, el umbral de aprobación, la normalización de preferencias y el
saneado de la persistencia.

## Despliegue en Vercel

SolFa es una aplicación Next.js estática en cuanto a datos: no necesita
variables de entorno ni servicios externos.

1. Sube el proyecto a un repositorio de tu cuenta de GitHub (o GitLab/Bitbucket).
2. En el panel de Vercel, elige **Add New → Project** e importa el repositorio.
3. Vercel detecta Next.js automáticamente. Mantén los valores por defecto:
   - Build Command: `npm run build`
   - Output: gestionado por el adaptador de Next.js
   - Install Command: `npm install`
4. Pulsa **Deploy**. Cuando termine, tendrás una URL pública con HTTPS.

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

- Entrenamiento auditivo con audio.
- Armaduras y tonalidades.
- Intervalos y acordes.
- Ritmo y figuras musicales.
- Sincronización opcional entre dispositivos.

## Licencia

El código de SolFa se distribuye bajo la licencia MIT. Consulta
[LICENSE](./LICENSE). Las atribuciones de terceros están en
[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
