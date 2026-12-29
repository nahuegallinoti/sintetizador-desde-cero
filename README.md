# Sintetizador desde cero

Curso interactivo de electrónica: 59 temas en 543 pasos, 59 casos de práctica, protoboard con simulación eléctrica, 39 montajes entre guías, retos y averías, esquemas animados, laboratorios de sonido y calculadoras de mesa.

En línea: https://sintetizador-desde-cero.vercel.app. Cada push a `main` publica la versión nueva.

## Abrir

Abrí `index.html` en el navegador. No hay dependencias ni compilación. También funciona con `python -m http.server 8000`.

La única conexión externa es la tipografía (Google Fonts). Sin internet usa la del sistema.

## Recorrido

- **Inicio**. Cambiá forma de onda, frecuencia, corte, decaimiento y nivel. En reposo los trazos ilustran el efecto de cada etapa con una envolvente comprimida en el tiempo. Al reproducir se muestran las muestras de Web Audio.
- **Temas**. El selector de pasos permite volver a una explicación o compartirla mediante una URL como `#leccion-24-2`. El caso del cierre tiene pista y reintento. No marca el tema como entendido ni modifica la puntuación.
- **Resaltados**. Seleccioná una frase o varios párrafos de las explicaciones y elegí uno de los cuatro colores. Tocá un resaltado para cambiar su color o quitarlo. En Apuntes podés buscarlos, filtrarlos por color, copiar las citas y volver al paso original. Se guardan con el progreso local y se incluyen al exportarlo desde Ajustes.
- **Placa**. Elegí un componente y tocá los agujeros. También podés localizar una coordenada, moverte con las flechas y confirmar con Intro. Esc cancela la herramienta. T+ y T− son los carriles de arriba, B+ y B− los de abajo. Escribí el signo menos normal del teclado.
- **Retos**. Tienen un objetivo medible y ninguna receta. La placa simula el resultado y acepta cualquier solución que cumpla.
- **Averías**. Los voltajes empiezan ocultos y el asistente no revela la causa hasta pedir la pista.
- **Calculadoras**. Entienden los valores como vienen escritos: `4k7`, `100n`, `10u`, `1M`. Proponen el valor comercial de la serie E12.
- **Menú y pantalla completa**. El botón de las tres rayas oculta la columna de temas y la página recuerda la elección. El de la esquina derecha pasa a pantalla completa; no aparece donde el navegador no lo permite, como en iPhone.
- **Flechas**. A los costados de cada lección, siempre a la vista, pasan al paso anterior o al siguiente. En pantallas angostas esa función la cumple la barra fija de abajo. En pantallas táctiles también sirve deslizar con dos dedos: a la izquierda avanza, a la derecha retrocede.
- **Teclado**. `?` muestra los atajos, `/` busca, `M` oculta el menú, `F` pone pantalla completa y las flechas cambian de paso.
- **Mediciones**. El multímetro mide voltaje, corriente, resistencia, continuidad y frecuencia. El osciloscopio tiene voltios por división, acoplamiento CA/CC y nivel de disparo. Cada punta se puede arrastrar o seleccionar con su botón y ubicar con un toque. La guía conserva las mediciones sucesivas y vuelve a comprobar el montaje al editar. Ver pista muestra una distribución posible sin modificar la placa.

## Traer tu progreso

Si el navegador ya tiene el progreso de la versión anterior en el mismo origen, se importa solo. Si la usabas desde otra dirección:

1. Abrí la versión anterior donde venías estudiando.
2. En la consola (F12): `copy(localStorage.getItem("sintetizador-estudio-v2"))`
3. En esta versión: Ajustes, Traer progreso, pegar, Importar.

Sin progreso previo arranca igual que la anterior: temas 1 a 27 confirmados. Los datos viejos no se modifican.

## Estructura

| Archivo | Qué contiene |
|---|---|
| `js/motor.js` | Motor de circuitos: análisis nodal, Euler implícito, Newton-Raphson. Sin DOM |
| `js/proto-modelo.js` | Protoboard: tiras, componentes, netlist, diagnóstico. Sin DOM |
| `js/montajes.js` | 39 montajes: guías, retos (`reto:1`) y averías (`fault:1`), con comprobaciones por nodos y por simulación |
| `js/proto-ui.js` | Placa interactiva, multímetro, osciloscopio, guía |
| `js/esquema.js`, `js/esquemas-def.js` | Esquemas vivos y sus definiciones |
| `js/interactivos.js`, `js/interactivos-extra.js` | Laboratorios de sonido y herramientas |
| `js/calculadoras.js` | Calculadoras de mesa. La parte de cálculo no usa DOM |
| `js/taller.js` | Ciclo del 74HC14, respuesta RC, contactos y casos |
| `contenido/practica.js` | Un caso por tema, con pista y explicación |
| `contenido/puentes.js` | Arranque de cada tema: en cuáles se apoya, de dónde venimos y qué vas a poder hacer |
| `js/figuras.js` | Dibujos técnicos estáticos |
| `js/base.js` | Animación, color por voltaje, pantallas, audio |
| `js/resaltados.js` | Resaltados por cita, restauración y colección de estudio |
| `js/app.js` | Rutas, lecciones por pasos, repaso, apuntes, guardado |
| `contenido/` | Temas, lecciones por módulo, glosario, dudas |

## Agregar contenido

Cada lección es `LEC[n] = {steps: [...], ev: [...]}`. Los constructores están al final de `contenido/temas.js`: `T` texto, `E` esquema, `I` interactivo, `B` montaje, `K` pieza por pieza, `P` qué pasa si, `Q` pregunta, `R` modelo y realidad, `C` código, `Y` aplicación al sintetizador. El texto acepta `**negrita**`, `[[término del glosario]]`, `[[término|texto visible]]`, `{{fórmula}}`, listas con `- ` o `1. ` y tablas con filas `| a | b |`.

**Regla del curso:** una palabra técnica no aparece antes del tema que la explica. Si hace falta nombrarla antes, el mismo párrafo dice qué es en pocas palabras y dónde se explica, con “(tema N)”. Al sumar un concepto nuevo, agregalo a la lista de `tests/orden.test.js`. `P` acepta un cuarto dato, el esquema o la actividad que se muestra junto a la pregunta: así nadie tiene que volver un paso atrás para contestar.

## Pruebas

Ejecutá `node --test tests/*.test.js` para todas las pruebas de Node. La prueba opcional `python tests/interfaz.py` requiere Playwright para Python y Google Chrome. Usa un perfil aislado, sin abrir el progreso personal. Comprueba los 39 montajes, todas las actividades y los pasos del curso en dos anchos de pantalla.

```
node tests/motor.test.js      # motor contra soluciones analíticas
node tests/montajes.test.js   # arma cada solución y comprueba cada paso
node tests/esquemas.test.js   # nodos sueltos en los esquemas
node tests/contenido.test.js  # enlaces, preguntas y referencias
node tests/orden.test.js      # ningún concepto se usa antes de explicarse
node tests/calculadoras.test.js  # lectura de valores, serie E12 y cuentas
```

## Límites del modelo

No se simulan ruido, temperatura, tolerancias, inductancia ni capacidad parásita de la protoboard, ni retardos de propagación. Los umbrales del 74HC14 son los típicos, interpolados a 3,3 V a partir de la hoja de datos (1,18/0,52 V a 2 V; 2,38/1,40 V a 4,5 V).
