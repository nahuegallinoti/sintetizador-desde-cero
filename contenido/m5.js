"use strict";
/* Módulo 5: ESP32-S3 */
LEC[37]={steps:[
T("Una computadora en un chip",`Un **[[microcontrolador]]** reúne en un solo chip procesador, memoria y pines para tocar el mundo físico. No corre un sistema operativo de escritorio: arranca en milisegundos y ejecuta un único programa, el **[[firmware]]**.

Como desarrollador: pensalo como un proceso sin sistema debajo, con un \`while(true)\` y acceso directo al hardware.

El tuyo es un **ESP32-S3**: dos núcleos a 240 MHz, Wi-Fi, Bluetooth LE y USB nativo.`),
T("Qué significa N16R8",`- **N16**: 16 MB de **flash**, la memoria que conserva el programa sin energía.
- **R8**: 8 MB de **[[PSRAM]]**, memoria de trabajo extra y volátil, útil para guardar audio.

Distinguí tres cosas que la gente llama igual:

- El **chip** ESP32-S3.
- El **módulo** ESP32-S3-WROOM-1: chip, flash, PSRAM y antena bajo una tapa metálica.
- La **placa de desarrollo**: módulo, conector USB, regulador, botones y pines a 2,54 mm. Es la que comprás.`,()=>FIG.bloques([["USB","5 V y datos"],["Regulador","baja a 3,3 V"],["Módulo ESP32-S3","ejecuta tu firmware"],["Pines","perillas, teclas, LED"]],2)),
T("Alimentarlo",`El chip trabaja a **3,3 V**. La placa recibe 5 V por USB y un [[regulador]] los baja.

- Pin **5V** (o VIN): los 5 V del USB.
- Pin **3V3**: la salida del regulador. De acá se alimentan tus perillas.
- **GND**: varios, todos unidos.

Con el Wi-Fi activo hay picos de más de 300 mA. Un puerto USB de computadora suele alcanzar; un cable malo no.`),
Q("¿Qué tarea NO le vas a dar al ESP32 en la primera versión?",["Ser la fuente de alimentación del altavoz","Leer perillas","Detectar teclas"],0,"El regulador de la placa está dimensionado para el módulo y poco más. El audio de potencia lleva su propia rama desde la fuente.","Repartir el trabajo"),
C("El esqueleto de un firmware","Con el entorno de Arduino hay dos funciones. `setup` corre una vez; `loop`, para siempre.",`
#include <Arduino.h>

void setup() {
  Serial.begin(115200);          // abre el puerto serie hacia la PC
}

void loop() {
  Serial.println("vivo");
  delay(1000);                   // bloquea 1 s: aceptable solo en una prueba
}`,"`delay` detiene todo. En el instrumento vas a usar `millis()` para saber cuánto pasó sin frenar la lectura de las teclas."),
T("Del código a la placa",`El camino más corto es el **IDE de Arduino 2**:

1. En el gestor de placas, instalá **esp32** de Espressif Systems.
2. Placa: **ESP32S3 Dev Module**.
3. Para un N16R8: *Flash Size* **16MB** y *PSRAM* **OPI PSRAM**. Con “QSPI” la memoria extra no aparece.
4. *USB CDC On Boot*: **Enabled** si conectás el cable al USB nativo, **Disabled** si usás el otro conector, marcado UART (es una forma de comunicación, tema 44) o COM. Si está mal, el programa corre pero no ves nada en el monitor serie.
5. Elegí el puerto y tocá Subir.

**Si no carga**: mantené apretado **BOOT**, tocá **RESET** y soltá BOOT. La placa queda esperando un programa. Después de subirlo, un toque a RESET.

Si no aparece ningún puerto, probá otro cable antes que nada: muchos USB-C solo cargan y no llevan datos.

PlatformIO, dentro de VS Code, hace lo mismo y te va a resultar más familiar: dependencias en un archivo y proyecto versionable.`),
P("¿Por qué no hacer todo en la Raspberry Pi?","El instrumento también va a tener una Raspberry Pi 4 (tema 45), que es una computadora completa y mucho más potente. ¿Para qué sumar un ESP32?","Por dos razones. La Pi 4 **no tiene entradas analógicas**: no puede leer un potenciómetro sin un chip adicional. Y Linux reparte el tiempo entre muchos procesos, así que no garantiza cuándo va a mirar un pin. En el ESP32 podés programar cada lectura con un temporizador y medir su regularidad. También hay interrupciones y tareas que compiten por tiempo de CPU."),
Y(0,`El ESP32-S3 será el **sistema nervioso**: lee el panel, limpia las señales y manda eventos. La Raspberry Pi será el cerebro musical.`)],
ev:[O("¿Qué son los 8 MB de la denominación R8?",["PSRAM, memoria de trabajo externa al procesador","Espacio para el programa","Velocidad en megahercios"],0,"El programa va en los 16 MB de flash."),O("¿A qué voltaje trabajan los pines del ESP32-S3?",["3,3 V","5 V","12 V"],0,"No toleran 5 V.")]};

LEC[38]={steps:[
T("Pines de propósito general",`**[[GPIO]]** significa *General Purpose Input/Output*: un pin que tu programa configura como entrada o como salida.

El número impreso (GPIO4) es el que usás en el código. No es la posición física en la placa.

Muchos pines comparten funciones: un mismo GPIO puede ser entrada analógica, sensor táctil o línea de comunicación con otro chip. Elegís una por vez.`),
I("pines","No todos están libres",`Elegí una categoría para ver qué pines la cumplen. Tocá cualquiera para saber por qué.

En tu variante, los GPIO 35, 36 y 37 los usa la PSRAM: aunque la placa tenga el agujero, no los conectes.`,null,true),
T("Pines de arranque",`Los GPIO **0, 3, 45 y 46** se leen en el instante de encender para decidir cómo arrancar. Se llaman *strapping pins*.

Si un botón o una resistencia tuya les cambia el nivel en ese momento, la placa puede no iniciar, y lo vas a vivir como un fallo aleatorio.

Regla: **no los uses** mientras tengas otros.`),
Q("Querés conectar ocho potenciómetros y usar Wi-Fi. ¿Qué pines?",["GPIO 1, 2 y 4 a 9","GPIO 11 a 18","GPIO 35 a 42"],0,"ADC1 está en 1 a 10 y no compite con el Wi-Fi. Salteás el 3 porque es de arranque. Los de ADC2 pueden fallar con Wi-Fi activo.","Elegí los pines"),
T("Límites eléctricos",`- Entrada: entre **0 y 3,3 V**. Con 5 V se daña, quizá no al instante.
- Salida: el valor por defecto ronda los 20 mA y el máximo absoluto es 40. Diseñá para **menos de 10**.
- Nunca unas dos salidas.
- Antes de conectar algo que venga de otro circuito, medilo.`),
P("Quedarte sin pines","Dieciséis botones, dieciséis LED y ocho perillas son 40 pines. No alcanzan. ¿Cómo se hace?","Multiplicando. Una **matriz** de 4 × 4 lee 16 botones con 8 pines. Un **74HC165** lee 8 botones con 3 pines y se encadena. Un **CD74HC4067** conecta 16 perillas a una sola entrada que mide voltaje (tema 41). Para LED, los **WS2812** se manejan todos con un cable de datos (atención: esperan 5 V)."),
I("matriz","Dieciséis teclas, ocho pines",`En una [[matriz de teclas|matriz]] las teclas se cruzan: cada una une una **fila** con una **columna**. El firmware pone una fila en bajo, lee las cuatro columnas y pasa a la siguiente, cientos de veces por segundo.

El problema aparece con tres teclas en las esquinas de un rectángulo: la corriente encuentra un camino de vuelta y se lee una cuarta que nadie tocó. Es una **tecla fantasma**, y en un instrumento es una nota falsa en cada acorde.

La solución cuesta centavos: un diodo 1N4148 en serie con cada tecla.`),
Y(0,`Conviene hacer hoy una planilla de asignación de pines: función, GPIO, dirección y nivel al arrancar. Es la lista que vas a usar cuando dibujes el esquema completo (tema 53).`)],
ev:[O("¿Por qué evitar GPIO0 para un botón del panel?",["Si está en bajo al encender, la placa entra en modo de carga","No funciona como entrada","Es una salida de 5 V"],0,"Es un pin de arranque, conectado al botón BOOT."),O("Un sensor entrega 5 V en su salida digital. ¿Cómo lo conectás?",["Con un divisor o un adaptador de nivel","Directo","Con un condensador en serie"],0,"Hay que llevarlo a 3,3 V.")]};

LEC[39]={steps:[
T("Dos estados y una zona gris",`Una señal **digital** solo significa algo en dos rangos. En el ESP32-S3, a 3,3 V:

- Por debajo de unos **0,8 V** (el 25 %): **0** o BAJO.
- Por encima de unos **2,5 V** (el 75 %): **1** o ALTO.
- En el medio: **indefinido**. Puede leer cualquiera de los dos.

Ese margen es la gran virtud de lo digital: un ruido de 0,3 V no cambia el valor.`),
E("gpioled","Una salida enciende un LED",`El pin se comporta como una fuente que vale 0 o 3,3 V. Es exactamente tu circuito de la lección 12, con el interruptor manejado por código.`),
C("El código","`pinMode` define la dirección; `digitalWrite` pone el nivel.",`
const int LED = 21;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);   // 3,3 V: el LED enciende
  delay(500);
  digitalWrite(LED, LOW);    // 0 V: se apaga
  delay(500);
}`,"Para 330 Ω y un LED verde son unos 3,7 mA, cómodo para el pin."),
Q("Configurás dos pines como salida, los unís con un cable, y uno pone HIGH y el otro LOW. ¿Qué pasa?",["Un cortocircuito a través de los dos pines","Se promedian en 1,65 V sin problema","Gana el que se escribió último"],0,"Uno empuja a 3,3 V y el otro a 0. Lo único que limita la corriente son sus transistores internos.","Dos salidas que se contradicen"),
T("Entradas que no deciden nada",`Una entrada configurada pero sin conectar está **[[flotante]]**: su resistencia es tan alta que un dedo cerca la cambia. \`digitalRead\` devuelve basura.

Toda entrada necesita algo que defina su nivel **en todo momento**. Ese algo es la resistencia de la próxima lección.`),
R("El pin entrega 3,3 V con una resistencia interna de 30 Ω.","La caída aumenta con la corriente y con la configuración de fuerza del pin. Y al encender, antes de que corra `setup`, muchos pines están flotando o con pulsos breves: si uno maneja algo sensible, agregale una resistencia que fije su estado."),
Y(0,`Los LED del panel van a indicar estados, y las teclas van a llegar como unos y ceros. Ningún cable digital lleva sonido: lleva **decisiones**.`)],
ev:[O("Una entrada recibe 1,6 V. ¿Qué lee?",["No está definido","Siempre 1","Siempre 0"],0,"Cae en la zona gris."),O("¿Qué ventaja tiene lo digital frente al ruido?",["Un error chico de voltaje no cambia el valor","No tiene ruido","Usa menos cables siempre"],0,"Mientras el nivel quede dentro de su rango, el dato es exacto.")]};

LEC[40]={steps:[
T("Un botón solo no alcanza",`Un pulsador une dos contactos. Si lo ponés entre el pin y GND, apretado lee 0. ¿Y suelto? El pin queda [[flotante]].

La solución es una resistencia a 3,3 V: la **[[pull-up]]**. Suelto, no circula corriente, no hay caída, y el pin ve 3,3 V. Apretado, el botón lo lleva a GND, y por la resistencia pasan apenas 0,33 mA.`),
E("pullup","Apretalo",`La lógica queda **invertida**: suelto es 1, apretado es 0. Es lo habitual.

La alternativa simétrica, *pull-down*, pone la resistencia a GND y el botón a 3,3 V.`),
B("pulsador","Montalo y medí","Un multímetro en lugar del ESP32: leé lo que leería el pin."),
K("Pieza por pieza",[["Resistencia de 10 kΩ a 3,3 V","Define el estado de reposo.","Entre 3,3 V y el nodo del pin.","Sin ella: notas fantasma. Con un cable en su lugar: cortocircuito al apretar. Con 1 MΩ funciona, pero capta más ruido."],["Pulsador a GND","Impone el 0 al apretar.","Entre el mismo nodo y GND.","Si lo rotás 90° en la protoboard, podés unir patas que ya están conectadas por dentro y quedar siempre en 0."]]),
I("rebote","Un dedo, varios pulsos",`Los contactos metálicos **rebotan** durante unos milisegundos. Para el ESP32, que mira miles de veces por segundo, una pulsación son varias.

Subí el tiempo de estabilidad hasta que cuente una. Demasiado, y la tecla se siente lenta.`),
C("Antirrebote en el firmware","El ESP32 trae pull-ups internas de unos 45 kΩ: `INPUT_PULLUP` te ahorra la resistencia. El [[antirrebote]] se resuelve con tiempo, sin bloquear.",`
const int TECLA = 4;
const uint32_t REBOTE_MS = 5;

bool estable = true;        // true = suelta (pull-up)
bool ultima  = true;
uint32_t desde = 0;

void setup() {
  Serial.begin(115200);
  pinMode(TECLA, INPUT_PULLUP);
}

void loop() {
  bool ahora = digitalRead(TECLA);
  if (ahora != ultima) {            // cambió: reinicio el reloj
    ultima = ahora;
    desde = millis();
  }
  if (ahora != estable && millis() - desde >= REBOTE_MS) {
    estable = ahora;                // se mantuvo quieta: es real
    Serial.println(estable ? "NOTE_OFF" : "NOTE_ON");
  }
}`),
P("Sin esperar nada","5 ms de espera en cada nota se suman a la latencia. ¿Se puede evitar?","Sí: aceptá el **primer** flanco de inmediato y después ignorá los cambios durante 5 ms. La nota sale al instante. El costo es que un pulso de ruido puede disparar una nota falsa, así que conviene con cables cortos y pull-up externa."),
Y(0,`Las teclas de tu instrumento van a seguir este esquema. Más adelante, un teclado con dos contactos por tecla te permitiría medir la velocidad: el tiempo entre uno y otro.`)],
ev:[O("Con pull-up, ¿qué lee el pin con el botón apretado?",["0","1","Un valor flotante"],0,"El botón lo une a GND."),O("Una tecla dispara tres notas por pulsación. ¿Causa probable?",["Rebote de los contactos","Poca alimentación","Una resistencia de más"],0,"Falta antirrebote.")]};

LEC[41]={steps:[
T("Del voltaje al número",`Un **[[ADC]]** (*conversor analógico-digital*) mide un voltaje y lo convierte en un entero. El del ESP32-S3 entrega **12 bits**: de 0 a 4095.

Es una regla con 4096 marcas. La **[[resolución]]** es la distancia entre marcas: con un rango de 3,1 V, unos 0,76 mV.

Resolución no es exactitud. Una regla con muchas marcas puede estar mal calibrada.`),
I("adc","Girá y mirá el número",`Agregá ruido: las cuentas bailan aunque no muevas nada. Subí el suavizado: se calma, pero responde más lento.

Pasá de 3,1 V: el código se clava en 4095.`),
T("Lo que hay que saber del ADC del ESP32-S3",`- Mide hasta unos **3,1 V** con la atenuación máxima (12 dB). El tramo final de una perilla alimentada a 3,3 V no se distingue.
- Los **3,1 V** son nominales. Dejá margen, por ejemplo hasta **2,8 V**, y calibrá el recorrido en tu placa.
- **ADC1** (GPIO 1 a 10) es independiente. **ADC2** (11 a 20) comparte recursos con el Wi-Fi.
- Es ruidoso: hay que promediar.
- Trae calibración de fábrica: \`analogReadMilliVolts\` la usa y devuelve milivoltios.`),
Q("Una perilla deja de responder en el último 6 % del giro. ¿Por qué?",["El ADC se satura cerca de 3,1 V y la perilla llega a 3,3","La pista está gastada","Falta suavizado"],0,"Reescalar por software no recupera posiciones que ya se saturaron. Para una pista de 10 kΩ, agregá 1,8 kΩ entre 3,3 V y su extremo superior. El máximo ideal baja a 3,3 × 10/11,8 ≈ 2,80 V. Medí los extremos reales y después reescalá.","El final del recorrido"),
C("Leer y suavizar","Un filtro paso bajo RC… en una línea de código. `a` cumple el papel de dt ÷ τ.",`
const int PERILLA = 1;            // GPIO1, ADC1
float suave = 0;

void setup() {
  Serial.begin(115200);
  analogSetPinAttenuation(PERILLA, ADC_11db);  // rango máximo
}

void loop() {
  float mv = analogReadMilliVolts(PERILLA);
  suave += 0.1f * (mv - suave);              // paso bajo de un polo
  Serial.println(suave);
  delay(5);
}`,"La constante se llama `ADC_11db` por razones históricas. La documentación actual habla de 12 dB."),
{k:"q",t:"Hacé la cuenta",...N("Un ADC de 12 bits con rango de 0 a 3,1 V lee 2048. ¿Cuántos voltios son?",1.55,"V","2048 ÷ 4095 × 3,1 = 1,55 V.",.03)},
Y(0,`Pitch, cutoff, volumen, ADSR: cada perilla es un canal de ADC1. Tenés nueve disponibles sin tocar los pines de arranque.`)],
ev:[N("¿Cuántos valores distintos da un ADC de 10 bits?",1024,"","2 elevado a 10.",.001),O("Tu lectura salta ±10 cuentas con la perilla quieta. ¿Qué hacés?",["Promediar o filtrar, y agregar 100 nF en el cursor","Cambiar de microcontrolador","Usar cables más largos"],0,"Es normal. Se combina filtro por hardware y por software.")]};

LEC[42]={steps:[
T("El circuito ya lo conocés",`Un potenciómetro como [[divisor de tensión|divisor]]: extremos a 3,3 V y GND, cursor al pin. Siempre las **tres** patas.

Como reóstato no sirve: el ADC mide voltaje, y una resistencia variable sola no produce ninguno.

El valor de la pista: **10 kΩ**. Más bajo gasta corriente; mucho más alto, y el ADC no llega a cargar su condensador interno.`),
B("adc","Preparala y verificala","Antes de tocar un pin del ESP32, comprobá con el multímetro que el cursor se mantenga entre 0 y 3,3 V."),
K("Pieza por pieza",[["Potenciómetro de 10 kΩ lineal","Entrega un voltaje proporcional al giro.","Extremos a 3,3 V y GND, cursor al pin.","Si invertís los extremos, gira al revés: no se rompe nada. Si alimentás con 5 V, el pin se daña."],["100 nF en el cursor","Entrega carga al ADC en el instante de medir y filtra ruido.","Entre el cursor y GND, cerca del pin.","Sin él, más ruido. Con 100 µF, la perilla respondería con un retraso visible."]]),
T("Zona muerta",`Aun suavizada, la lectura oscila una cuenta o dos. Si mandás un mensaje cada vez que cambia, inundás el canal.

Solución: mandar solo si se alejó más de un umbral del **último valor enviado**. Es histéresis, la misma idea del 74HC14, ahora en software.`),
C("De la lectura al parámetro","Para pitch y cutoff, el mapeo tiene que ser **exponencial**: igual giro, igual intervalo musical.",`
// x va de 0 a 1
float x = constrain(suave / 3000.0f, 0.0f, 1.0f);

// Lineal: la mitad del giro se va en la última octava
float mal  = 100 + x * (6400 - 100);

// Exponencial: seis octavas repartidas parejo en el giro
float bien = 100 * powf(2.0f, x * 6);

// Zona muerta: enviar solo cambios reales
static float enviado = -1;
if (fabsf(x - enviado) > 0.004f) {
  enviado = x;
  Serial.printf("CC 74 %d\\n", (int)roundf(x * 127));
}`),
Q("Con mapeo lineal de 100 a 6400 Hz, ¿dónde queda 800 Hz, que musicalmente es el centro?",["Cerca del 11 % del giro","En el 50 %","En el 80 %"],0,"(800 − 100) ÷ 6300 = 0,11. Las tres octavas graves quedan apretadas en un rincón.","¿Dónde queda el centro?"),
I("encoder","La perilla que gira sin fin",`Un **[[codificador rotativo]]** no tiene tope ni entrega un voltaje. Adentro hay dos contactos, A y B, que se abren y cierran un poco **desfasados** al girar.

El orden dice el sentido: hacia la derecha A cambia antes que B; hacia la izquierda, al revés. Contando los cambios sabés cuánto giró.

La ventaja: el valor lo guarda el software. Cambiás de sonido y la perilla nunca queda “en otra posición”. La desventaja: usa dos pines digitales y hay que leerla seguido para no perder pasos.`),
C("Leerlo sin perder pasos","Cada lectura combina el estado anterior y el nuevo en un número de 4 bits. Una tabla dice si ese cambio suma, resta o es un rebote.",`
const int A = 5, B = 6;
//  de A B anterior  ->  a A B nuevo
const int8_t PASO[16] = { 0,-1, 1, 0,   1, 0, 0,-1,
                         -1, 0, 0, 1,   0, 1,-1, 0 };
uint8_t estado = 3;          // los dos contactos abiertos (pull-up)
int cuartos = 0, valor = 64;

void setup() {
  pinMode(A, INPUT_PULLUP);
  pinMode(B, INPUT_PULLUP);
}

void loop() {                // llamar al menos una vez por milisegundo
  estado = ((estado << 2) | (digitalRead(A) << 1) | digitalRead(B)) & 15;
  cuartos += PASO[estado];
  if (cuartos >=  4) { valor = min(127, valor + 1); cuartos = 0; }
  if (cuartos <= -4) { valor = max(0,   valor - 1); cuartos = 0; }
}`,"Los cambios imposibles, como saltar de 00 a 11, valen 0: la tabla ya hace de antirrebote. Casi todos los codificadores avanzan cuatro cuartos por cada “clic”; si el tuyo cuenta de a dos, cambiá el 4 por un 2."),
Y(0,`Una función de mapeo por perilla: exponencial para frecuencias y tiempos, lineal para niveles y mezcla.`)],
ev:[O("¿Qué pata del potenciómetro va al pin del ESP32?",["El cursor","La 1","La 3"],0,"Es la que tiene el voltaje variable."),O("¿Para qué sirve la zona muerta?",["Para no enviar mensajes por ruido","Para proteger el pin","Para aumentar la resolución"],0,"Filtra cambios insignificantes.")]};

LEC[43]={steps:[
T("Fingir un voltaje intermedio",`Un pin digital da 0 o 3,3 V. Si lo prendés y apagás muy rápido, el **promedio** queda en el medio. Eso es **[[PWM]]**, modulación por ancho de pulso.

El [[ciclo de trabajo]] fija el promedio: 25 % da 0,825 V.

Con un LED, el ojo hace el promedio. Con audio, hace falta un filtro.`),
E("pwm","Un RC promedia",`La onda gris es el pin; la ámbar, el condensador. Achicá C y aparece el **rizado**: el filtro ya no alcanza a alisar.

Agrandalo y queda plana, pero tarda más en seguir los cambios. Siempre el mismo compromiso.`),
T("Por qué no alcanza para buen audio",`Para reproducir hasta 20 kHz por PWM, la frecuencia tiene que ser mucho más alta, y con ella baja la resolución.

A 80 MHz de reloj y 78 kHz de PWM quedan **10 bits**: 1024 niveles. Un CD usa 16 bits, 65 536.

Sirve para efectos y prototipos. El ESP32-S3, además, **no tiene [[DAC]]**: el ESP32 original sí, este no.`),
T("I²S: mandar los números",`**[[I²S]]** es un bus digital para audio. En vez de fabricar el voltaje en el chip, le mandás los números a un DAC dedicado. Tres cables:

- **BCLK**: marca cada bit.
- **LRCK** (o WS): dice si es el canal izquierdo o el derecho.
- **DATA**: los bits.

El [[DAC]] externo, como el PCM5102A, los convierte en un voltaje limpio.`,()=>FIG.i2s()),
{k:"q",t:"Hacé la cuenta",...N("48 000 muestras por segundo, 2 canales, 32 bits por canal. ¿Cuántos megahercios tiene BCLK?",3.072,"MHz","48 000 × 2 × 32 = 3 072 000 bits por segundo.",.02)},
C("PWM en el ESP32-S3","Con la versión 3 del entorno Arduino para ESP32, el periférico LEDC se usa así.",`
const int PIN = 21;

void setup() {
  ledcAttach(PIN, 5000, 10);    // 5 kHz, 10 bits
}

void loop() {
  for (int d = 0; d < 1024; d += 4) {
    ledcWrite(PIN, d);          // 0 a 1023
    delay(4);
  }
}`,"En la versión 2 eran `ledcSetup` y `ledcAttachPin`. Si copiás un ejemplo viejo y no compila, es por esto."),
P("¿Filtro mejor en vez de DAC?","¿Se podría lograr audio de calidad con PWM y un filtro de muchas etapas?","El filtro quita el rizado, pero no devuelve la resolución que falta. Hay técnicas para mejorarla (sigma-delta con *noise shaping*), y es lo que hacen por dentro muchos DAC. Comprado cuesta unos pocos euros y ya está resuelto."),
Y(4,`PWM para el brillo de los LED. I²S para el sonido, desde la Raspberry Pi (tema 45). Si algún día querés un sinte que quepa en un bolsillo, el ESP32-S3 solo con un DAC I²S también puede generar audio.`)],
ev:[N("PWM de 3,3 V al 40 %. ¿Promedio en voltios?",1.32,"V","3,3 × 0,4.",.02),O("¿Tiene DAC el ESP32-S3?",["No, hace falta uno externo","Sí, dos de 8 bits","Sí, uno de 24 bits"],0,"Los dos DAC de 8 bits eran del ESP32 original.")]};

LEC[44]={steps:[
T("Ponerse de acuerdo",`Para que dos dispositivos se entiendan hay que acordar: qué cables, qué voltajes, a qué velocidad y qué significa cada secuencia de bits. Eso es un **protocolo**.

El más simple es **[[UART]]**, comunicación serie asíncrona. Un cable por sentido:

- **TX**: transmite.
- **RX**: recibe.
- **GND**: referencia común.

TX de uno va a RX del otro. Cruzados.`,()=>FIG.uart()),
I("uart","Un carácter, bit por bit",`No hay cable de reloj. Los dos lados acuerdan una **velocidad** (115 200 bits por segundo) y cuentan el tiempo por su cuenta. El bit de inicio sincroniza.

Desajustá la velocidad del receptor: los puntos blancos, los momentos en que lee, se van corriendo hasta caer en el bit equivocado.`),
Q("Un receptor desviado un 9 % falla y uno con un 4 % quizá no. ¿Por qué hay margen?",["Lee en la mitad de cada bit y se resincroniza en cada carácter","Corrige los errores solo","El voltaje compensa"],0,"El error se acumula durante diez bits y tiene que ser menor a medio bit: el límite teórico ronda el 5 %.","El margen de error"),
T("Los otros buses",`| Bus | Cables | Velocidad típica | Para qué |
| [[UART]] | 2 más GND | 0,1 a 1 Mb/s | Dos dispositivos que conversan |
| [[I²C]] | 2 compartidos, con pull-ups | 0,1 a 0,4 Mb/s | Pantallas chicas, sensores, expansores de pines |
| [[SPI]] | 3 y uno más por dispositivo | 10 a 80 Mb/s | Pantallas color, memorias |
| [[I²S]] | 3 | 1,5 a 6 Mb/s | Audio digital, y nada más |
| USB | 1 solo cable | 12 Mb/s o más | Datos y alimentación juntos |

En I²C cada dispositivo tiene una **dirección**, y dos con la misma no pueden convivir. En SPI no hay direcciones: se elige con un cable propio, el de selección.

Para unir el ESP32-S3 con la Raspberry Pi (tema 45) vas a usar **USB**: un cable, niveles resueltos y alimentación incluida.`),
C("Diseñar los mensajes","Texto de una línea: se puede leer con cualquier terminal, y eso vale oro al depurar.",`
ON 60 100        # tecla: nota 60, velocidad 100
OFF 60           # tecla suelta
CC 74 93         # perilla: controlador 74 (cutoff), valor 93
HB 18234         # latido cada segundo, con los milisegundos

# Reglas:
#  - una línea por mensaje, terminada en \\n
#  - el receptor ignora líneas que no entiende
#  - si pasan 3 s sin HB, apaga todas las notas`),
P("¿Qué pasa si se desenchufa en medio de una nota?","El ESP32 mandó ON 60 y se cortó el cable antes del OFF 60.","La nota queda sonando para siempre. Para eso existe el latido: si deja de llegar, el motor apaga todo. En MIDI, el idioma de los instrumentos (tema 49), el mensaje equivalente se llama *All Notes Off*.\n\nDiseñá siempre pensando en el mensaje que **no** llega."),
Y(0,`Este protocolo de cuatro mensajes es la columna vertebral entre el panel y el motor. Vas a pasarlo a MIDI estándar en la lección 49.`)],
ev:[O("En UART, TX del ESP32 va a…",["RX del otro dispositivo","TX del otro dispositivo","3,3 V"],0,"Uno habla, el otro escucha."),O("Conectaste TX y RX bien y recibís basura. ¿Qué revisás primero?",["Que la velocidad coincida y que compartan GND","El color de los cables","La versión del sistema operativo"],0,"Son las dos causas más comunes.")]};
