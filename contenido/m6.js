"use strict";
/* Módulo 6: Raspberry Pi y software */
LEC[45]={steps:[
T("Una computadora completa",`La **Raspberry Pi 4** tiene cuatro núcleos a 1,5 GHz o más, entre 1 y 8 GB de RAM, USB, red y salida de video. Corre Linux desde una tarjeta microSD.

Para vos es terreno conocido: SSH, paquetes, procesos. Lo nuevo es su lado eléctrico y el **tiempo**.

Linux reparte el procesador entre muchos procesos. Es excelente en promedio, pero no promete **cuándo** va a correr el tuyo. A eso se le dice que no es de *tiempo real estricto*.`),
T("Lo eléctrico",`- Se alimenta por USB-C con **5 V y 3 A** (la fuente oficial da 5,1 V).
- Si el voltaje cae por debajo de unos 4,63 V, baja su velocidad y puede corromper la tarjeta.
- Sus pines trabajan a **3,3 V** y no toleran 5. Hay pines de 5 V en el mismo conector: cuidado al enchufar.
- Los cuatro puertos USB comparten un total de **1,2 A**.
- **No tiene entradas analógicas.**`,()=>FIG.bloques([["ESP32-S3","panel"],["Raspberry Pi 4","motor de audio"],["DAC","números a voltaje"],["Amplificador","corriente"]],1)),
C("Preparar el sistema","Raspberry Pi OS Lite de 64 bits, sin escritorio, con SSH activado desde Raspberry Pi Imager. Todo es software libre.",`
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y python3-venv libportaudio2 alsa-utils git

# entorno aislado: el Python del sistema no se toca
python3 -m venv ~/sinte && source ~/sinte/bin/activate
pip install numpy sounddevice pyserial

vcgencmd get_throttled     # 0x0 = alimentación correcta
aplay -l                   # lista las salidas de audio`,"Si `get_throttled` devuelve algo distinto de `0x0`, hubo baja tensión o exceso de temperatura. Cambiá la fuente o el cable antes de buscar errores en el código."),
T("Por dónde sale el sonido",`De peor a mejor:

- **Conector de 3,5 mm**: usa PWM. Para probar.
- **Placa USB**: barata, lista en un minuto.
- **DAC I²S** en los pines: GPIO 18 (BCLK), 19 (LRCK) y 21 (datos). Menos latencia y mejor sonido.

Empezá con lo que tengas. Cambiar la salida no afecta al motor.`),
C("Conectar un DAC I²S","Un módulo con PCM5102A necesita cinco cables. Conectalo con la Pi apagada.",`
# DAC          Raspberry Pi 4
# VIN    ->    3,3 V o 5 V, según el módulo (pin 1 o pin 2)
# GND    ->    GND            (pin 6)
# BCK    ->    GPIO18         (pin 12)
# LCK    ->    GPIO19         (pin 35)
# DIN    ->    GPIO21         (pin 40)
# SCK    ->    GND: el chip genera su propio reloj

sudo nano /boot/firmware/config.txt
#   dejar esta línea así:       dtparam=audio=off
#   agregar al final:           dtoverlay=hifiberry-dac
sudo reboot

aplay -l                              # debe aparecer snd_rpi_hifiberry_dac
speaker-test -c 2 -t sine -f 440      # un La en cada canal; Ctrl+C para salir`,"El nombre `hifiberry-dac` despista: es el controlador genérico para DAC sin configuración, y sirve para casi cualquier PCM5102A. Si `aplay -l` lo muestra pero no se oye nada, revisá que SCK esté a GND y que BCK y LCK no estén cruzados."),
Q("La Pi se reinicia cuando conectás la pantalla y el ESP32. ¿Primera sospecha?",["Alimentación insuficiente","Un error en el código Python","La tarjeta es muy grande"],0,"Los consumos se suman. Verificá la fuente, el cable y el límite de 1,2 A de los USB.","Se reinicia sola"),
P("Apagar bien","Tu instrumento va a tener un interruptor. ¿Podés cortar la energía sin más?","La tarjeta puede estar escribiendo y corromperse. Dos caminos: un botón que ejecute el apagado y espere, o el **sistema de archivos superpuesto** de solo lectura (en `raspi-config`), que permite cortar cuando quieras. Para un instrumento, lo segundo es mejor."),
Y(1,`La Pi va a generar varias voces, filtros, envolventes y efectos, y va a mostrar la interfaz. El ESP32 le cuenta qué hacen tus manos.`)],
ev:[O("¿Cómo leés un potenciómetro con la Raspberry Pi 4?",["A través del ESP32 o de un ADC externo","Directo en cualquier GPIO","Por el conector de audio"],0,"No tiene entradas analógicas."),O("¿Qué significa que Linux no sea de tiempo real estricto?",["No garantiza el instante en que corre tu proceso","Que es lento","Que el reloj atrasa"],0,"Por eso el audio trabaja con colas de bloques.")]};

LEC[46]={steps:[
T("Un primer mensaje",`Conectá el ESP32-S3 a la Raspberry Pi por USB. Linux crea un archivo de dispositivo:

- \`/dev/ttyACM0\` si usás el **USB nativo** del S3.
- \`/dev/ttyUSB0\` si usás el puerto que pasa por un chip puente.

Muchas placas tienen los dos conectores. Comprobá cuál usa tu firmware y si el USB nativo tiene CDC habilitado. El número puede cambiar al reconectar. Buscá el puerto real con \`python -m serial.tools.list_ports\` y usalo en el receptor.

Regla de oro: **un mensaje simple y repetible antes que nada más**.`),
C("El emisor, en el ESP32-S3","Un botón y un latido.",`
const int TECLA = 4;
bool estable = true, ultima = true;
uint32_t desde = 0, hb = 0;

void setup() {
  Serial.begin(115200);
  pinMode(TECLA, INPUT_PULLUP);
}

void loop() {
  uint32_t t = millis();
  bool a = digitalRead(TECLA);
  if (a != ultima) { ultima = a; desde = t; }
  if (a != estable && t - desde >= 5) {
    estable = a;
    Serial.println(estable ? "OFF 60" : "ON 60 100");
  }
  if (t - hb >= 1000) { hb = t; Serial.printf("HB %lu\\n", t); }
}`),
C("El receptor, en la Raspberry Pi","Aguanta líneas rotas, desconexiones y silencios. Eso es la mitad del trabajo.",`
import serial, time

activas = set()

def apagar():
    for nota in activas:
        print("calla", nota)
    activas.clear()

def procesar(linea):
    p = linea.split()
    if not p: return False
    if p[0] == "HB" and len(p) == 2:
        return p[1].isdigit()
    if p[0] not in ("ON", "OFF"): return False
    if len(p) != (3 if p[0] == "ON" else 2): return False
    nota = int(p[1])
    vel = int(p[2]) if p[0] == "ON" else 0
    if not (0 <= nota <= 127 and 0 <= vel <= 127): return False
    if vel:
        activas.add(nota)
        print("suena", nota, vel)
    else:
        activas.discard(nota)
        print("calla", nota)
    return True

while True:
    try:
        with serial.Serial("/dev/ttyACM0", 115200, timeout=0.5) as s:
            visto = time.monotonic()
            while True:
                b = s.read_until(size=64)
                try:
                    if b.endswith(b"\\n") and procesar(b.decode("ascii")):
                        visto = time.monotonic()
                except ValueError:
                    pass
                if time.monotonic() - visto > 3:
                    apagar()
                    visto = time.monotonic()
    except serial.SerialException:
        apagar()
        time.sleep(1)
    finally:
        apagar()`,"`UnicodeDecodeError` es un tipo de `ValueError`: el mismo `except` cubre bytes inválidos y números mal formados. Este monitor imprime los eventos. Probá ON, OFF y la desconexión durante una nota antes de conectar el motor del tema 48. En Raspberry Pi OS, verificá el grupo `dialout` si el puerto rechaza el acceso."),
I("latencia","De la tecla al oído",`La **[[latencia]]** es el tiempo total entre tu dedo y el sonido. Se suma etapa por etapa.

Por debajo de unos 10 ms se siente inmediato. Buscá una combinación que lo logre sin bloques diminutos.`),
Q("Los mensajes llegan bien pero a veces en ráfagas. ¿Qué lo causa?",["El programa lee tarde y se acumulan en la cola","El cable USB es digital","La velocidad es demasiado alta"],0,"El sistema guarda lo que llega. Si el lector está ocupado, después procesa todo junto. Un hilo dedicado solo a leer lo resuelve.","Mensajes en ráfagas"),
P("Medir la latencia de verdad","¿Cómo medirías el tiempo desde que la tecla hace contacto hasta que sale sonido?","Con el osciloscopio: CH1 en el pin de la tecla, CH2 en la salida de audio. Un solo disparo en el flanco de la tecla y leés la distancia entre los dos. Medís la cadena completa, sin confiar en ningún reloj de software."),
Y(0,`Con esto, apretar un botón físico ya produce una línea en la terminal de la Pi. En la próxima lección esa línea va a sonar.`)],
ev:[O("¿Por qué enviar un latido periódico?",["Para detectar que se cortó la conexión","Para afinar el reloj","Para aumentar la velocidad"],0,"El silencio también es información."),O("¿Qué hace un receptor robusto con una línea que no entiende?",["La ignora y sigue","Se detiene","Reinicia el ESP32"],0,"Una línea corrupta no debe tirar el instrumento.")]};

LEC[47]={steps:[
T("Una foto cada tanto",`El sonido digital es una lista de números. **[[Muestreo|Muestrear]]** es medir (o calcular) la señal a intervalos regulares.

- **Frecuencia de muestreo**: cuántas por segundo. 48 000 es estándar.
- **Profundidad de bits**: cuántos niveles distintos. Con 16 bits, 65 536. Cada bit agrega unos 6 dB entre el sonido más fuerte y el ruido de fondo: 16 bits dan unos 96 dB.

El DAC recorre la lista y reconstruye el voltaje.`),
I("muestreo","Rompelo con el oído",`Bajá los bits: aparece un siseo áspero, el error de redondeo o **[[cuantización]]**.

Bajá la frecuencia de muestreo a 6 kHz y subí la señal por encima de 3 kHz: el tono que oís **empieza a bajar**. Es [[aliasing]].`),
T("El límite de Nyquist",`Una frecuencia de muestreo fs solo puede representar señales **por debajo de fs ÷ 2**, el límite de **[[Nyquist]]**. A 48 kHz, hasta 24 kHz.

Lo que pasa de ahí no desaparece: se **refleja** hacia abajo y suena como una nota que nadie tocó. Es el efecto de las ruedas que parecen girar al revés en una película.

Para un sintetizador es un tema serio: una cuadrada digital ingenua tiene armónicos infinitos, y todos los que pasan del límite se reflejan.`),
{k:"q",t:"Hacé la cuenta",...N("Muestreás a 48 kHz una onda de 30 kHz. ¿A qué frecuencia, en kilohercios, aparece?",18,"kHz","48 − 30 = 18 kHz.",.01)},
T("De a bloques",`Pedirle a Linux que calcule una muestra cada 21 microsegundos es imposible. Se calculan **bloques**: 128 muestras por vez, por ejemplo.

{{duración = muestras ÷ frecuencia de muestreo}}

128 ÷ 48 000 = 2,67 ms. Ese es tu plazo: si el cálculo tarda más, el DAC se queda sin datos y se oye un corte. Se llama **[[xrun]]**.`),
Q("Se oyen cortes al tocar muchas notas. ¿Qué probás primero?",["Agrandar el bloque o simplificar el cálculo","Subir la frecuencia de muestreo","Bajar el volumen"],0,"Más margen por bloque, a cambio de un poco más de latencia. Subir la tasa empeora el problema.","Cortes con muchas notas"),
C("Que Linux no te interrumpa","Tres ajustes que cambian más que cualquier optimización del código.",`
# 1. Permiso para pedir prioridad de tiempo real
sudo usermod -aG audio $USER
sudo tee /etc/security/limits.d/audio.conf <<'FIN'
@audio  -  rtprio   95
@audio  -  memlock  unlimited
FIN

# 2. El procesador siempre a máxima velocidad (vuelve a la normalidad al reiniciar)
echo performance | sudo tee /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor

# 3. Cerrar sesión, volver a entrar y comprobar
ulimit -r        # tiene que decir 95`,"Con eso, el hilo de audio puede pasar delante del resto. Aun así, dentro del callback no se lee la red, no se escribe en disco y no se imprime en pantalla."),
R("La demostración reproduce los escalones sin filtro de reconstrucción, para que se oigan.","Un DAC de audio incluye ese filtro y entrega una curva suave que pasa por las muestras. La idea de que el audio digital “suena a escalones” no es cierta con una conversión correcta."),
Y(1,`Tu motor va a trabajar a 48 kHz, en bloques de 64 a 256 muestras y con números de coma flotante por dentro. Recién se convierte a 16 o 24 bits al salir.`)],
ev:[N("Un bloque de 256 muestras a 48 kHz, ¿cuántos milisegundos dura?",5.33,"ms","256 ÷ 48 000 = 5,33 ms.",.02),O("¿Qué es el aliasing?",["Frecuencias por encima de la mitad de la tasa que reaparecen más graves","Ruido por tener pocos bits","Un corte por falta de CPU"],0,"El segundo es cuantización y el tercero, un xrun.")]};

LEC[48]={steps:[
T("Un oscilador en una variable",`El 74HC14 mide el tiempo con un condensador. En software lo mide un número: la **[[fase]]**, que va de 0 a 1 y vuelve a empezar.

En cada muestra avanza un poquito:

{{fase += frecuencia ÷ frecuencia de muestreo}}

Con la fase se calcula cualquier forma. Sierra: \`2 * fase - 1\`. Cuadrada: \`1 si fase < 0.5\`. Senoidal: \`sin(2π * fase)\`.

La ventaja sobre \`sin(2π f t)\`: al cambiar f, la fase no salta y no hay clic.`),
C("Una voz completa en Python","Oscilador, envolvente y salida. Reacciona a ON y OFF. Volumen bajo por seguridad.",`
import numpy as np, sounddevice as sd
SR = 48000

class Voz:
    def __init__(self):
        self.f, self.fase, self.env, self.on = 220.0, 0.0, 0.0, False

    def bloque(self, n):
        inc = self.f / SR
        fase = (self.fase + inc * np.arange(n)) % 1.0
        self.fase = (self.fase + inc * n) % 1.0
        onda = 2 * fase - 1                       # diente de sierra ingenua
        meta = 1.0 if self.on else 0.0
        tau  = 0.005 if self.on else 0.25         # ataque y release, en s
        k = np.exp(-np.arange(1, n + 1) / (tau * SR))
        env = meta + (self.env - meta) * k        # la misma curva que un RC
        self.env = env[-1]
        return onda * env

voz = Voz()

def callback(salida, n, tiempo, estado):
    if estado: voz.ultimo_estado = estado         # consultar fuera del callback
    salida[:, 0] = 0.15 * voz.bloque(n)

def on(nota, vel): voz.f = 440 * 2 ** ((nota - 69) / 12); voz.on = True
def off(nota): voz.on = False

with sd.OutputStream(samplerate=SR, blocksize=128, channels=1,
                     latency="low", callback=callback):
    on(57, 90)
    sd.sleep(500)
    off(57)
    sd.sleep(1200)`,"La línea de `env` es literalmente la ecuación del condensador de la lección 18. Al ejecutarlo se escucha una nota breve de 220 Hz. Para controlarla con la tecla, reemplazá las cuatro líneas de prueba dentro de `with` por el bucle del receptor del tema 46, con sus funciones definidas antes. Cambiá los `print` de suena y calla por `on(nota, vel)` y `off(nota)`, incluido el de `apagar`. Esta voz es monofónica y usa una amplitud fija. Para producción, evitá asignar arreglos en el callback."),
T("El filtro, en digital",`Un RC paso bajo es una línea por muestra:

{{y += a × (x − y)}}

con a = 1 − e^(−2π fc ÷ SR). Es la misma que usaste para suavizar la perilla.

Le faltan pendiente y resonancia. El que se usa en un sintetizador es el **filtro de estado variable**: dos integradores realimentados, unas diez líneas de código. Lo vas a ver completo más adelante en esta lección, en C++, porque un bucle por muestra en Python es demasiado lento.`),
I("ondas","Compará las formas","Estas ondas están construidas con armónicos limitados, sin aliasing. Es lo que tu motor debería lograr.",{s:"sierra",f:220}),
Q("Tu sierra ingenua suena sucia en las notas agudas. ¿Qué es?",["Aliasing: los armónicos por encima de 24 kHz se reflejan","Falta de bits","El DAC está roto"],0,"Se corrige redondeando el salto con **[[PolyBLEP]]**, unas pocas líneas, o con tablas de onda por octava.","Suciedad en los agudos"),
I("polyblep","Mirá la suciedad",`Una sierra digital salta de +1 a −1 de una muestra a la siguiente. Ese salto contiene armónicos infinitos, y los que pasan de 24 kHz se reflejan.

En notas graves casi no se nota. Subí por encima de 1 kHz y compará **Ingenua** con **PolyBLEP**: las líneas rojas bajan unos 15 dB. No desaparecen, pero dejan de molestar.

La versión **Ideal** suma los armónicos de a uno. Perfecta, y mucho más cara de calcular.`),
C("PolyBLEP y un filtro resonante, en C++","Las dos piezas que faltaban para pasar el motor a un lenguaje compilado. Los números son `float`; `sr` es la frecuencia de muestreo.",`
// Redondea el salto en la muestra anterior y en la posterior
float blep(float fase, float inc) {
  if (fase < inc)     { float t = fase / inc;       return t + t - t*t - 1; }
  if (fase > 1 - inc) { float t = (fase - 1) / inc; return t*t + t + t + 1; }
  return 0;
}

float sierra(float& fase, float f, float sr) {
  float inc = f / sr;
  float y = 2 * fase - 1 - blep(fase, inc);
  fase += inc;
  if (fase >= 1) fase -= 1;
  return y;
}

// Filtro de estado variable: 12 dB por octava, con resonancia
struct Filtro {
  float k, a1, a2, a3, s1 = 0, s2 = 0;
  void ajustar(float fc, float res, float sr) {   // res: de 0 a 0,98
    float g = tanf(float(M_PI) * fc / sr);
    k  = 2 - 2 * res;
    a1 = 1 / (1 + g * (g + k));
    a2 = g * a1;
    a3 = g * a2;
  }
  float procesar(float x) {
    float v3 = x - s2;
    float v1 = a1 * s1 + a2 * v3;                 // paso banda
    float v2 = s2 + a2 * s1 + a3 * v3;            // paso bajo
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return v2;                                    // paso alto: x - k * v1 - v2
  }
};`,"El filtro guarda dos números, `s1` y `s2`: son el equivalente a la carga de dos condensadores. Es estable con cualquier corte por debajo de fs ÷ 2, incluso si lo movés en cada muestra."),
T("Más de una nota a la vez",`Un acorde necesita varias **voces**: copias completas de oscilador, filtro y envolvente, una por nota. La cantidad de voces es la **[[polifonía]]**.

El motor las reparte. Al llegar una nota:

1. Busca una voz **libre** y se la asigna.
2. Si no hay, **roba** una. Lo habitual es elegir primero una que ya esté en release, y si no, la más vieja.
3. Antes de reusarla la apaga en unos milisegundos, para que no haga clic.

Ocho voces alcanzan para dos manos. Más voces es más cálculo por bloque, y el plazo sigue siendo el mismo.`),
I("polifonia","Repartir las voces",`Tocá con el mouse, con los dedos o con el teclado: la fila de la **A** a la Ñ son las blancas.

Mantené **Seis notas** con cuatro voces y mirá cuál pierde su lugar. Después elegí **Ignorar la nota nueva** y compará qué molesta menos al tocar.`,null,true),
T("Cuándo dejar Python",`Python con NumPy alcanza para aprender y para unas pocas voces. Cuando quieras filtros por muestra, ocho voces y bloques de 64, pasá el motor a:

- **C++** con RtAudio o JACK: control total.
- **Rust** con cpal: similar, más seguro.
- **SuperCollider**, **Faust** o **Csound**: lenguajes hechos para audio.

Todos son libres y gratuitos. La interfaz puede seguir en el lenguaje que prefieras.`),
Y(1,`El oscilador analógico te da carácter; el digital, afinación perfecta y muchas voces. Tu instrumento puede tener los dos.`)],
ev:[N("f = 480 Hz y SR = 48 000. ¿Cuánto avanza la fase en cada muestra?",.01,"","480 ÷ 48 000 = 0,01. Un ciclo cada 100 muestras.",.01),O("¿Por qué acumular fase en vez de calcular sin(2πft)?",["Para que un cambio de frecuencia no produzca un salto","Porque es más preciso para notas fijas","Porque evita el aliasing"],0,"La continuidad de la fase evita clics al modular.")]};

LEC[49]={steps:[
T("Instrucciones, no sonido",`**[[MIDI]]** es un lenguaje de 1983 que todavía usa toda la industria. No transmite audio: transmite **gestos**. “Se apretó la nota 60 con fuerza 100”.

Es como una partitura frente a una grabación. El mismo mensaje puede sonar como piano o como láser: lo decide quien lo recibe.`),
I("teclado","Tres bytes por nota",`Tocá y mirá los bytes en hexadecimal.

El primero, de estado, tiene el tipo de mensaje y el canal. Los otros dos llevan datos de 0 a 127.`),
T("Los mensajes que vas a usar",`- \`9n nota vel\`: **Note On**. n es el canal, de 0 a F.
- \`8n nota vel\`: **Note Off**. Un Note On con velocidad 0 significa lo mismo.
- \`Bn control valor\`: **Control Change**. Perillas. 74 suele ser cutoff, 71 resonancia, 1 modulación.
- \`En lsb msb\`: **Pitch Bend**, con 14 bits de resolución.

Un byte de estado siempre es 128 o más. Un dato, siempre menos. Así el receptor sabe dónde empieza cada mensaje.`),
{k:"q",t:"Hacé la cuenta",...N("¿Qué frecuencia tiene la nota MIDI 57, en hercios?",220,"Hz","57 es 12 semitonos por debajo de 69 (440 Hz): una octava, 220 Hz.",.01)},
C("MIDI por USB desde el ESP32-S3","El S3 puede presentarse como un dispositivo MIDI estándar, sin instalar nada en la computadora.",`
#include "USB.h"
#include "USBMIDI.h"
USBMIDI MIDI;

void setup() {
  MIDI.begin();
  USB.begin();
}

void tecla(bool apretada, uint8_t nota) {
  if (apretada) MIDI.noteOn(nota, 100, 1);   // nota, velocidad, canal
  else          MIDI.noteOff(nota, 0, 1);
}

void perilla(uint8_t valor) {
  MIDI.controlChange(74, valor, 1);          // cutoff
}
void loop() { /* leer teclas y perillas como antes */ }`,"Requiere la versión 3 del entorno Arduino para ESP32 y elegir “USB-OTG (TinyUSB)” como modo USB. Con esto, tu panel también controla cualquier programa de música."),
T("MIDI con cable propio",`Los equipos sin USB usan el conector MIDI original, de cinco patas, o su versión de 3,5 mm (TRS). Eléctricamente es una **UART a 31 250 [[baudios]]**: lo mismo de la lección 44, con otra velocidad.

Hay una diferencia importante: la entrada MIDI está **aislada con luz**. El mensaje enciende un LED dentro de un [[optoacoplador]] (6N138 o H11L1) y del otro lado un fototransistor lo lee. Los dos equipos no comparten masa, así que no se forma un bucle ni se contagia ruido.

No conectes un cable MIDI directo a un pin RX: falta el optoacoplador y los niveles no corresponden.`),
P("127 pasos no siempre alcanzan","Girás el cutoff despacio y se oyen escalones, como una cremallera. ¿Por qué?","Un control MIDI tiene 128 valores. En un barrido de seis octavas, cada paso es más de medio semitono. Se resuelve en el motor: en vez de saltar al valor nuevo, se desliza hacia él en unos 10 ms. El mismo filtro de un polo, otra vez."),
Y(0,`Reemplazar tu protocolo de texto por MIDI te da compatibilidad con todo el mundo musical. Conservá el texto como modo de depuración.`)],
ev:[O("Una nota queda sonando sin parar. ¿Qué mensaje se perdió?",["Note Off","Note On","Control Change"],0,"Es una nota colgada."),N("¿Cuántos semitonos hay entre las notas MIDI 60 y 72?",12,"","Una octava.",.01)]};

LEC[50]={steps:[
T("Una máquina que toca sola",`Un **[[secuenciador]]** recorre una lista de pasos a velocidad constante y dispara los que están marcados. El estándar es una cuadrícula de 16.

El tempo se mide en **BPM**, pulsos por minuto. Cada pulso es una negra y se divide en cuatro semicorcheas:

{{paso = 60 ÷ BPM ÷ 4}}

A 120 BPM, 125 ms por paso. Los 16 pasos son un compás de cuatro negras.`),
I("secuenciador","Armá un patrón",`Marcá pasos, cambiá el tempo y el filtro mientras suena. **Swing** atrasa los pasos pares: es lo que hace que una máquina deje de sonar a máquina.

Después elegí el **reloj de la interfaz, bloqueada**: mismo patrón, pero cada nota la dispara un código que a veces llega tarde. El oído detecta desvíos de unos 10 ms.`,null,true),
T("Quién manda en el tiempo",`La única fuente de tiempo confiable es el **flujo de audio**. A 48 kHz el DAC consume unas 48 000 muestras por segundo según su reloj físico.

La arquitectura que funciona:

- **Motor de audio**: cuenta muestras, dispara notas, genera sonido. Nunca espera a nadie, no reserva memoria, no escribe en pantalla.
- **Interfaz**: dibuja y recibe toques. Puede atrasarse.
- **Entre los dos**: una cola de mensajes sin bloqueos.`,()=>FIG.bloques([["Panel e interfaz","pueden demorar"],["Cola de eventos","sin bloqueos"],["Motor de audio","cumple siempre el plazo"],["DAC","marca el reloj"]],2)),
Q("¿Por qué no usar un temporizador del sistema para cada paso?",["No garantiza el instante y los errores se notan como ritmo irregular","Consume demasiada memoria","No admite 120 BPM"],0,"`setTimeout` y `sleep` prometen “al menos” ese tiempo. Contar muestras permite ubicar cada evento con una resolución de una muestra sin acumular redondeos.","¿Y un temporizador común?"),
C("Contar muestras","El mismo patrón de 16 semicorcheas, a 48 kHz. A 120 BPM esperá un paso cada 6000 muestras.",`
from math import ceil

class Reloj:
    def __init__(self, bpm):
        if bpm <= 0: raise ValueError("El tempo debe ser positivo")
        self.hasta = 0            # muestras que faltan para el próximo paso
        self.paso, self.bpm = 0, bpm

    def avanzar(self, n, disparar):
        i = 0
        while i < n:
            if self.hasta <= 0:
                disparar(self.paso, i)             # i: posición exacta en el bloque
                self.paso = (self.paso + 1) % 16
                self.hasta += 48000 * 60 / self.bpm / 4   # semicorcheas
            avance = min(n - i, ceil(self.hasta))
            i += avance
            self.hasta -= avance`,"`hasta` conserva los decimales. Si redondearas en cada paso, el tempo se iría corriendo a lo largo del tema."),
{k:"q",t:"Hacé la cuenta",...N("A 125 BPM, ¿cuántos milisegundos dura una semicorchea (cuatro por pulso)?",120,"ms","60 000 ÷ 125 ÷ 4 = 120 ms.",.01)},
T("Tocar junto con otros equipos",`Para que dos máquinas vayan juntas, una manda el pulso y las demás lo siguen. En MIDI ese pulso, el [[reloj MIDI]], es un mensaje de un solo byte, \`F8\`, que se envía **24 veces por negra**:

{{entre pulsos = 60 ÷ BPM ÷ 24}}

A 120 BPM, uno cada 20,8 ms. Una semicorchea son seis pulsos.

Se acompaña de \`FA\` (empezar), \`FC\` (parar) y \`FB\` (seguir desde donde estaba).

Si tu instrumento **manda**, cuenta muestras y emite los pulsos. Si **obedece**, no salta a cada pulso que llega: promedia varios, porque por USB llegan con algún milisegundo de desorden.`),
C("Que arranque solo","Un instrumento no se maneja por SSH. Con un servicio de systemd, el motor empieza al encender y se recupera si se cae.",`
# /etc/systemd/system/sinte.service   (cambiá "pi" por tu usuario)
[Unit]
Description=Motor del sintetizador
After=sound.target

[Service]
User=pi
WorkingDirectory=/home/pi/sinte
ExecStart=/home/pi/sinte/bin/python motor.py
Restart=always
RestartSec=2
LimitRTPRIO=95
LimitMEMLOCK=infinity

[Install]
WantedBy=multi-user.target

# Activarlo y ver qué dice:
#   sudo systemctl enable --now sinte
#   journalctl -u sinte -f`),
Y(0,`Ocho o dieciséis botones con LED, pistas independientes y las perillas del panel grabando movimiento por paso. Con tu experiencia en software, este es el terreno donde el instrumento puede volverse realmente propio.`)],
ev:[O("¿Qué NO debe hacer el código que genera audio?",["Esperar a la interfaz o a la red","Sumar voces","Multiplicar por la envolvente"],0,"Cualquier espera puede hacerle perder el plazo."),O("¿Cuál es el mejor reloj para un secuenciador?",["El conteo de muestras de audio","El refresco de la pantalla","Un `sleep` en un hilo"],0,"Es el único atado al sonido real.")]};
