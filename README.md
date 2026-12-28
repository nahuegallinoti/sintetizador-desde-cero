# Sintetizador desde cero

Curso interactivo de electrónica: 59 temas en 485 pasos, protoboard con simulación eléctrica real, esquemas animados y laboratorios de sonido.

## Abrir

Abrí `index.html` en el navegador. No hay dependencias ni compilación. También funciona con `python -m http.server 8000`.

La única conexión externa es la tipografía (Google Fonts). Sin internet usa la del sistema.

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
| `js/montajes.js` | 32 montajes guiados y averías, con comprobaciones por nodos |
| `js/proto-ui.js` | Placa interactiva, multímetro, osciloscopio, guía |
| `js/esquema.js`, `js/esquemas-def.js` | Esquemas vivos y sus definiciones |
| `js/interactivos.js` | Laboratorios de sonido y herramientas |
| `js/figuras.js` | Dibujos técnicos estáticos |
| `js/base.js` | Animación, color por voltaje, pantallas, audio |
| `js/app.js` | Rutas, lecciones por pasos, repaso, apuntes, guardado |
| `contenido/` | Temas, lecciones por módulo, glosario, dudas |

## Agregar contenido

Cada lección es `LEC[n] = {steps: [...], ev: [...]}`. Los constructores están al final de `contenido/temas.js`: `T` texto, `E` esquema, `I` interactivo, `B` montaje, `K` pieza por pieza, `P` qué pasa si, `Q` pregunta, `R` modelo y realidad, `C` código, `Y` aplicación al sintetizador. El texto acepta `**negrita**`, `[[término del glosario]]` y `{{fórmula}}`.

## Pruebas

```
node tests/motor.test.js      # motor contra soluciones analíticas
node tests/montajes.test.js   # arma cada solución y comprueba cada paso
node tests/esquemas.test.js   # nodos sueltos en los esquemas
node tests/contenido.test.js  # enlaces, preguntas y referencias
```

## Límites del modelo

No se simulan ruido, temperatura, tolerancias, inductancia ni capacidad parásita de la protoboard, ni retardos de propagación. Los umbrales del 74HC14 son los típicos, interpolados a 3,3 V a partir de la hoja de datos (1,18/0,52 V a 2 V; 2,38/1,40 V a 4,5 V).
