"use strict";
/* Módulo 3: Generación del sonido */
LEC[20]={steps:[
T("Qué es un sonido",`Un sonido es aire que se comprime y se expande muchas veces por segundo. Un altavoz lo produce moviendo una membrana, y la membrana se mueve siguiendo un **voltaje que sube y baja**.

Entonces, fabricar sonido con electrónica es fabricar un voltaje que oscile de la forma correcta. Todo este módulo trata de eso.`),
I("ondas","Frecuencia: qué tan seguido",`La **[[frecuencia]]** es la cantidad de ciclos por segundo, en **hercios (Hz)**. La oís como altura: pocos ciclos, grave; muchos, agudo.

El **[[período]]** es cuánto dura un ciclo:

{{T = 1 ÷ f}}

La **[[amplitud]]** es el tamaño de la oscilación. La oís como volumen.

Movelas por separado mientras suena.`,{shapes:false,spec:false}),
Q("Pasás de 220 a 440 Hz sin tocar la amplitud. ¿Qué cambia?",["Suena la misma nota, pero más aguda, con el mismo nivel eléctrico","Suena el doble de fuerte","La onda viaja el doble de rápido"],0,"Duplicar la frecuencia es subir una **[[octava]]**. La velocidad del sonido en el aire, unos 343 m/s, no cambia.","El doble de frecuencia"),
T("Tres maneras de decir cuánto mide",`Una onda no tiene un solo voltaje, así que hay tres medidas y conviene no confundirlas:

- **Pico**: desde el centro hasta el máximo.
- **Pico a pico** (Vpp): desde el mínimo hasta el máximo. Es lo que se lee en el osciloscopio.
- **[[valor eficaz|Eficaz]]** (RMS): el voltaje continuo que entregaría la misma potencia. Es lo que marca un multímetro en alterna y lo que aparece en las hojas de datos de audio.

Para una onda **senoidal**, la curva suave que dibujamos como alterna en el tema 3:

{{V eficaz = V pico ÷ √2 ≈ 0,707 × V pico}}

Una senoidal de 1 V de pico mide 2 Vpp y 0,707 V eficaces. En una cuadrada simétrica, eficaz y pico son iguales: por eso suena más fuerte con la misma altura en pantalla.`,()=>FIG.medidas()),
T("De la frecuencia a la nota",`El oído percibe **proporciones**, no diferencias. De 110 a 220 Hz hay una octava; de 220 a 440, otra igual.

La octava se divide en 12 [[semitono|semitonos]], y cada uno multiplica la frecuencia por la misma cantidad: 1,0595 (la raíz doceava de 2). El La de referencia es 440 Hz.

Esto tiene una consecuencia práctica: una perilla lineal (tema 16) que controle la nota concentra casi todas las notas en un extremo. La vas a corregir por software en la lección 42.`),
{k:"q",t:"Hacé la cuenta",...N("Un ciclo dura 2,5 ms. ¿Cuál es la frecuencia en hercios?",400,"Hz","1 ÷ 0,0025 = 400 Hz.",.02)},
R("Los sonidos se generan digitalmente con frecuencias exactas.","Cómo percibís el volumen depende también de la frecuencia: a igual amplitud, 100 Hz suena mucho más débil que 1000 Hz, y los parlantes chicos casi no reproducen graves."),
Y(1,`La perilla de **pitch** controla la frecuencia y la de **volumen**, la amplitud. En las etapas analógicas, el rango útil va de unos 30 Hz a unos pocos kilohercios.`)],
ev:[O("Subir la amplitud de una onda hace que suene…",["Más fuerte","Más aguda","Más larga"],0,"La altura depende de la frecuencia."),N("¿Cuánto dura, en milisegundos, un ciclo de 440 Hz?",2.273,"ms","1 ÷ 440 = 0,00227 s = 2,27 ms.",.02)]};

LEC[21]={steps:[
T("La forma del recorrido",`Dos ondas pueden repetirse 220 veces por segundo y tener la misma altura, pero recorrer cada ciclo de forma distinta. Una sube suave, otra salta de golpe. Esa forma cambia el **[[timbre]]**: el carácter, lo que distingue una flauta de un clarinete tocando la misma nota.`),
I("ondas","Escuchá las cuatro clásicas",`- **Senoidal**: la más pura, casi un silbido.
- **Triangular**: suave, con un poco de cuerpo.
- **Cuadrada**: hueca, a madera o a consola de 8 bits.
- **Diente de sierra**: brillante y llena, la favorita de los sintetizadores.

Abajo, las barras muestran sus ingredientes. En unas lecciones vas a saber leerlas.`),
Q("Dos ondas de 220 Hz, una senoidal y otra cuadrada. ¿Qué comparten?",["La altura","El timbre","La forma"],0,"Misma frecuencia de repetición, misma nota.","Misma nota, distinta forma"),
T("Por qué empezamos por la cuadrada",`Una onda cuadrada solo necesita dos niveles: alto y bajo. Un **chip** digital (tema 22), que solo sabe entregar 0 o 3,3 V, la produce de forma natural. Una senoidal analógica limpia es mucho más difícil.

Se define por su **[[ciclo de trabajo]]**: la parte del tiempo que pasa en alto. 50 % es la cuadrada simétrica. Otros valores dan un sonido más nasal.`),
I("ondas","Afiná el pulso",`Movés el **ciclo de trabajo** y la nota no cambia, pero sí el timbre. Escuchá mientras lo llevás de 50 % a 10 %: de hueco a nasal, casi un oboe.

Las barras son los ingredientes del sonido. Fijate que al mover el pulso unas crecen y otras desaparecen: por eso cambia el timbre. Se llaman **armónicos**, y en el tema 26 los vas a ver uno por uno.

Si algo mueve este control despacio y sin parar, el sonido parece tener dos osciladores. Se llama **modulación de ancho de pulso** y está en casi todos los sintetizadores.`,{s:"cuadrada",f:165}),
P("Una cuadrada que no es simétrica","El oscilador que vas a construir pasa alrededor del 42 % del tiempo en alto y el resto en bajo. ¿Se nota?","Apenas. Suena un poco más llena que la simétrica, porque aparecen ingredientes que al 50 % exacto se cancelan. Es una característica del circuito, no un defecto tuyo."),
Y(1,`El oscilador que vas a armar con componentes da una cuadrada. Las demás formas las va a crear un programa, en la computadora chiquita que lleva el instrumento: la Raspberry Pi (tema 45).`)],
ev:[O("¿Qué onda alterna solo entre dos niveles?",["Cuadrada","Triangular","Senoidal"],0,"Por eso es fácil de generar con lógica digital."),O("Un ciclo de trabajo del 25 % significa que la señal…",["Está en alto un cuarto del ciclo","Tiene un cuarto de volumen","Va cuatro veces más lento"],0,"La frecuencia no cambia, solo la proporción alto/bajo.")]};

LEC[22]={steps:[
T("Un chip que dice lo contrario",`Un **[[circuito integrado]]** (chip) contiene muchos componentes en una cápsula. Un **[[inversor]]** es de los más simples: su salida es lo contrario de su entrada. Entrada baja, salida alta. Entrada alta, salida baja. Un NOT.

El **[[74HC14]]** trae seis inversores independientes. Su cápsula es **[[DIP]]-14**: 14 patas en dos filas. Se numeran desde la muesca, **en contra de las agujas del reloj**: 1 a 7 de un lado, 8 a 14 volviendo por el otro.

La pata 14 es **VCC** (alimentación) y la 7, **GND**. Sin ellas no funciona nada.`,()=>FIG.dip14()),
T("El problema del borde",`¿Dónde termina “bajo” y empieza “alto”? Si hubiera un solo límite, por ejemplo 1,4 V, y la entrada estuviera justo ahí con algo de ruido, la salida cambiaría docenas de veces.

Un inversor **[[Schmitt]]** usa **dos umbrales**: uno más alto para cuando la entrada sube y otro más bajo para cuando baja. Entre ambos, la salida **conserva** lo que tenía. Esa memoria se llama **[[histéresis]]**.

Es la misma idea que un termostato: enciende a 19° y apaga a 21°, para no prender y apagar sin parar.`),
I("histeresis","Un umbral contra dos","Subí el ruido y contá los cambios. Después abrí y cerrá la distancia entre umbrales."),
E("schmitt","Los umbrales del 74HC14",`La entrada sube y baja despacio. La salida salta en dos alturas distintas según el sentido.

A 3,3 V los valores típicos son **1,8 V** al subir y **1,0 V** al bajar. No están centrados.`),
B("inversor","Probalo en la protoboard","Es tu primer chip: va a caballo de la ranura para que las patas enfrentadas no se toquen."),
K("Pieza por pieza",[["74HC14","Lee la pata 1 y pone lo contrario en la pata 2.","Sobre la ranura: cada pata en su propia tira.","En un solo lado, las patas 1 y 14 compartirían columna y quedarían en corto."],["Condensador de 100 nF (desacoplo)","Reserva de energía pegada al chip.","Entre VCC y GND, lo más cerca posible.","El simulador no lo echa de menos. El chip real, con cables largos, puede conmutar mal."],["Potenciómetro","Fabrica un voltaje de entrada entre 0 y 3,3 V.","Como divisor, con el cursor a la pata 1.","Sin nada conectado, la entrada queda **flotante**: lee lo que capte del ambiente."],["Resistencia y LED","Muestran el estado de la salida.","En serie desde la pata 2 a GND.","Sin resistencia, el chip entrega demasiada corriente: su límite absoluto es 25 mA por pata."]]),
Q("La entrada está en 1,4 V y la salida está alta. ¿Qué pasó antes?",["La entrada venía subiendo desde abajo y aún no llegó a 1,8 V","La entrada venía bajando desde 3 V","No se puede saber si el chip funciona"],0,"Entre los umbrales conserva el estado. Salida alta significa que la entrada venía de la zona baja.","Adiviná el pasado"),
R("Usa los umbrales típicos (54,7 % y 29,6 % de la alimentación), interpolados de la hoja de datos.","El fabricante garantiza un rango amplio: a 4,5 V, el umbral de subida puede estar entre 1,7 y 3,15 V. Dos chips de la misma bolsa pueden diferir de forma audible. En la lección 24 vas a ver qué hace eso con la nota."),
Y(1,`Uno de estos seis inversores será tu primer oscilador. Los otros cinco quedan libres para un segundo oscilador, para uno muy lento que mueva a los demás (un LFO, tema 33) o para dar más corriente a la salida.`)],
ev:[O("¿Qué son las patas 14 y 7 del 74HC14?",["Alimentación y GND","Dos salidas","Entrada y salida del sexto inversor"],0,"El símbolo de los esquemas suele omitirlas, pero siempre hay que conectarlas."),O("¿Para qué sirven dos umbrales en lugar de uno?",["Para que el ruido no provoque cambios repetidos","Para gastar menos","Para tener dos salidas"],0,"Y también, como verás, para poder oscilar.")]};

LEC[23]={steps:[
T("Una salida que se muerde la cola",`**[[Realimentación|Realimentar]]** es llevar parte de la salida de vuelta a la entrada, para que el circuito reaccione a lo que él mismo hizo.

Si la salida cambia, la señal que vuelve modifica la entrada. Para saber si oscilará hay que conocer los umbrales y cuánto tarda la señal en volver. Un inversor común puede quedar en un punto intermedio.

Con un inversor Schmitt y una red RC podemos alternar entre dos niveles de forma predecible. Evitá unir la salida directamente a la entrada.`),
T("Darle tiempo con R y C",`Ponemos una resistencia en el camino de vuelta y un condensador en la entrada. Ahora la entrada no puede cambiar de golpe: tiene que cargarse a través de R.

1. Salida **alta** (3,3 V). La corriente pasa por R y carga C. La entrada sube.
2. La entrada llega a 1,8 V. El inversor cambia: salida **baja** (0 V).
3. Ahora la corriente va al revés, de C hacia la salida, por la **misma** R. La entrada baja.
4. Llega a 1,0 V. La salida vuelve a alta. Empieza de nuevo.`),
E("osc","Seguí la corriente",`Va unas 500 veces más lento que la realidad. Mirá los puntos en la resistencia: cambian de sentido cada vez que la salida se invierte.

El condensador nunca llega a 0 ni a 3,3 V. Rebota entre los dos umbrales.`),
Q("¿Qué descarga al condensador?",["La salida del mismo inversor, que está en 0 V, a través de R","La entrada del inversor, que absorbe corriente","El GND al que está conectado"],0,"La entrada solo mira: casi no toma corriente. La que carga y descarga es la **salida**. Y el otro extremo de C está siempre en GND, así que por ahí no se va nada solo.","¿Quién lo descarga?"),
B("bucle","Cerrá el bucle","El chip ya está alimentado y con sus entradas libres a masa. Faltan las dos piezas que lo hacen vivir."),
P("Realimentar desde otro inversor","Si en vez de volver desde la pata 2 volvés desde la pata 4, la salida del inversor vecino, ¿también oscila?","No. Esa salida está fija, porque nadie mueve su entrada. El condensador se carga hasta ese nivel y todo se detiene.\n\nPara que haya bucle, la salida que vuelve tiene que **depender** de la entrada a la que llega."),
Y(1,`Vas a encontrar realimentación en todas partes: en los filtros (temas 27 y 28), en los amplificadores (tema 32) y en el eco, que no es más que un sonido que vuelve a entrar más débil.`)],
ev:[O("¿Por qué no oscila un inversor con la salida fija en alto y el condensador cargado?",["Porque nada hace volver la entrada por debajo del umbral","Porque le falta corriente","Porque el condensador se rompió"],0,"Sin descarga no hay ciclo."),O("¿Entre qué voltajes se mueve el condensador del oscilador, a 3,3 V?",["Entre los dos umbrales, 1,0 y 1,8 V aproximadamente","Entre 0 y 3,3 V","Siempre en 1,65 V"],0,"Cada vez que toca un umbral, la salida lo manda para el otro lado.")]};

LEC[24]={steps:[
T("Todo lo que hace falta",`Ya entendés el bucle. Un oscilador **que funcione de verdad** necesita cuatro cosas más:

- Alimentación: pata 14 a 3,3 V, pata 7 a GND.
- [[Desacoplo]]: 100 nF entre ambas.
- **Entradas sin usar a un nivel fijo**: patas 3, 5, 9, 11 y 13 a GND.
- Un punto de donde tomar la señal: el mismo nodo de la pata 2.

Las salidas que no usás se dejan **sin conectar**.`,()=>FIG.dip14()),
T("La cuenta de la frecuencia",`El tiempo de cada ciclo depende de R, de C y de qué tan separados están los umbrales:

{{f = 1 ÷ (k × R × C)}}

El factor k sale de los umbrales. En el modelo interpolamos los valores típicos de la hoja de datos entre 2 y 4,5 V. Para 3,3 V usamos 1,81 V al subir y 0,98 V al bajar. Así, k ≈ 1,05. Con R = 10 kΩ y C = 100 nF: **unos 950 Hz**.

**¿De dónde sale k?** Durante la carga el voltaje se acerca a 3,3 V cada vez más despacio. Para calcular la duración usamos ln, el logaritmo natural. Llamemos Vs al umbral de subida y Vb al de bajada.

{{t de carga = R × C × ln((3,3 − Vb) ÷ (3,3 − Vs))}}

{{t de descarga = R × C × ln(Vs ÷ Vb)}}

Sumá los dos tiempos para obtener el período. Los dos logaritmos suman k. El cálculo de 808 Hz de los primeros apuntes usaba otros umbrales. En la práctica, medí los dos extremos en la pata 1 de tu chip.`),
E("umbrales","Un chip nunca es igual a otro",`R y C no cambian. Movés solo los umbrales, dentro de lo que el fabricante permite.

La nota se corre muchísimo. **Este oscilador no sale afinado de fábrica**: se ajusta con una perilla.`),
B("osc","Montalo entero","Ocho pasos. Es el montaje más importante del curso, tomate tu tiempo."),
K("Pieza por pieza",[["Resistencia de 10 kΩ, patas 1 y 2","Conduce la carga y la descarga de C.","Une salida y entrada del **mismo** inversor.","Más grande, más grave. Con 1 MΩ, unos 9 Hz: golpes sueltos. Si va a la pata 3, el circuito queda mudo."],["Condensador de 100 nF, pata 1 a GND","Pone el tiempo.","Necesita una referencia fija: GND.","Más grande, más grave. Si lo sacás, las capacitancias parásitas y los retardos dominan. Ya no podés predecir la frecuencia con esta cuenta."],["Condensador de 100 nF, VCC a GND","Reserva de energía. **No interviene en la nota**.","Junto al chip.","Mismo valor que el anterior, función distinta: lo que define el papel de un componente es dónde está conectado."],["Cables de 3, 5, 9, 11 y 13 a GND","Dejan quietos a los otros inversores.","Una entrada CMOS al aire puede captar ruido, conmutar y aumentar el consumo.","Si ponés a GND una **salida** por error, el chip entrega unos 60 mA contra un máximo de 25."]]),
P("¿Oscila si nadie lo escucha?","El circuito está alimentado pero no conectaste ninguna salida de audio. ¿Está funcionando?","Sí. El voltaje sube y baja igual. Un oscilador analógico corre siempre que tiene energía; para silenciarlo no se lo apaga, se **cierra el paso** a su señal. De eso se ocupa el VCA, en la lección 33."),
R("Frecuencia estable, umbrales típicos y sin ruido.","La nota deriva con la temperatura y el voltaje de alimentación. Para un sintetizador analógico afinado se usan circuitos con compensación de temperatura (los VCO de 1 V por octava). Acá la afinación fina va a venir del motor digital."),
Y(1,`Este es el **VCO** más simple posible: un oscilador. Le falta poder cambiar de nota, y eso es lo que sigue.`)],
ev:[N("Si con 100 nF suena a 950 Hz, ¿qué frecuencia da con 200 nF, en hercios?",475,"Hz","El doble de C, el doble de tiempo, la mitad de frecuencia.",.03),O("¿Qué se hace con las entradas que no usás en un chip CMOS?",["Se llevan a GND o a VCC","Se dejan al aire","Se unen a las salidas de otros inversores al azar"],0,"Una entrada flotante cambia sola y aumenta el consumo.")]};

LEC[25]={steps:[
T("Una perilla para la nota",`f = 1 ÷ (k × R × C). Si R es variable, la nota también.

Reemplazamos la resistencia fija por dos en **serie**: 10 kΩ fijos más un potenciómetro de 100 kΩ conectado como [[reóstato]]. El total va de 10 a 110 kΩ.

Con umbrales típicos, eso cubre aproximadamente de **950 a 86 Hz**: algo más de tres octavas.`),
E("pitch","Girá y escuchá",`Seguí el camino de vuelta: pata 2, resistencia fija, potenciómetro, pata 1.

Fijate cómo cambia la sensibilidad: en el extremo agudo, un poquito de giro mueve muchas notas; en el grave, casi nada. Es porque la frecuencia depende de **1 ÷ R**.`),
B("pitch","Montalo","Partís del oscilador sin su resistencia."),
K("Pieza por pieza",[["Resistencia fija de 10 kΩ","Fija la nota más aguda y evita unir salida y entrada directamente.","Entre la pata 2 y un nodo libre.","Sin ella, con la perilla a cero el oscilador se descontrola."],["Nodo intermedio","Une la resistencia con el potenciómetro. Nada más.","En una columna vacía.","Si cae en la columna de otra pata del chip, estás conectando dos circuitos distintos."],["Potenciómetro de 100 kΩ","Agrega de 0 a 100 kΩ.","Pata 1 al nodo intermedio, cursor a la entrada.","Con uno de 10 kΩ solo llegarías a una octava de recorrido. Con 1 MΩ bajarías a unos 9 Hz, pero ajustar notas sería casi imposible."],["Puente entre 2 y 3","Seguridad si el cursor pierde contacto.","No va a GND.","Si lo llevás a GND, como en un divisor, roba corriente de carga y el oscilador se para en buena parte del giro."]]),
{k:"q",t:"Hacé la cuenta",...N("Con k = 1,05 y C = 100 nF, ¿qué R total da 220 Hz? En kiloohmios.",43.3,"kΩ","R = 1 ÷ (1,05 × 220 × 0,000 000 1) = 43 290 Ω. O sea, 10 fijos y unos 33 del potenciómetro.",.04)},
P("¿Y si uso esta perilla como un teclado?","¿Podrías poner un botón por nota, cada uno con su resistencia?","Sí, así funcionan muchos sintetizadores de juguete: cada tecla conecta una R distinta. El problema es la afinación: necesitás resistencias muy precisas y se desafina con la temperatura.\n\nPor eso el teclado de tu instrumento lo va a leer una placa programable, el ESP32-S3 (tema 37), y la nota exacta la va a calcular un programa."),
B("reto_octava","Un segundo oscilador","El chip tiene seis inversores y estás usando uno. Sumá otro que suene exactamente una octava abajo."),
Y(1,`El módulo analógico tendrá esta perilla en el panel. Para que el ESP32 también pueda mover el pitch haría falta un oscilador controlado por **voltaje**: es una de las mejoras posibles cuando termines la primera versión.`)],
ev:[O("Girás hacia más resistencia. ¿Qué pasa con la nota?",["Baja","Sube","No cambia"],0,"Más R, carga más lenta, menos ciclos por segundo."),O("¿Para qué está la resistencia fija de 10 kΩ?",["Para que la R total nunca llegue a cero","Para bajar el volumen","Para alimentar el potenciómetro"],0,"Pone un piso y, con eso, un techo a la frecuencia.")]};

LEC[26]={steps:[
T("Toda onda es una receta",`Cualquier onda periódica se puede construir sumando senoidales. La primera, la **[[fundamental]]**, tiene la frecuencia de la nota. Las demás son sus múltiplos enteros: los **[[armónicos]]**.

Para 165 Hz: 330, 495, 660, 825… Qué cantidad hay de cada uno define el timbre. Es la receta.

A la lista de cantidades se la llama **[[espectro]]**.`),
I("armonicos","Cociná un timbre",`Cada control es un armónico. Empezá por “Solo fundamental” y agregá de a uno mientras suena.

Tocá “Hacia la cuadrada”: solo impares, cada vez más débiles (1, 1/3, 1/5…). Mirá cómo la suma se va poniendo cuadrada.`,null,true),
Q("Una cuadrada simétrica de 220 Hz. ¿Tiene algo en 440 Hz?",["No, idealmente solo tiene armónicos impares","Sí, siempre","Solo si suena fuerte"],0,"440 es el segundo armónico, par. En la cuadrada perfecta se cancela.","Buscá el armónico"),
T("Por qué importan las esquinas",`Un cambio brusco de voltaje necesita armónicos muy altos. Una onda suave, pocos. Por eso:

- Saltos rápidos de un nivel al otro (se llaman **flancos**): sonido brillante.
- Formas redondeadas: sonido opaco.

Y al revés: si le **quitás** armónicos altos a una cuadrada, sus esquinas se redondean. Eso es exactamente lo que hace un **filtro**, el próximo tema (27).`),
P("Cuadrada real contra cuadrada ideal","Tu oscilador pasa el 42 % del tiempo en alto. ¿Sigue teniendo solo armónicos impares?","No. Al perder la simetría aparecen armónicos pares, débiles. El segundo ronda la cuarta parte de la fundamental. Le da un poco más de cuerpo."),
Y(2,`Se llama **síntesis sustractiva**: partir de una onda rica en armónicos y quitar con un filtro lo que sobra. Es el método de la mayoría de los sintetizadores clásicos, y el del tuyo.`)],
ev:[N("¿Cuál es el quinto armónico de 110 Hz, en hercios?",550,"Hz","5 × 110 = 550 Hz.",.01),O("Dos instrumentos tocan el mismo La. ¿Qué los distingue al oído?",["La mezcla de armónicos y cómo evoluciona","La frecuencia fundamental","La velocidad del sonido"],0,"La fundamental es la misma.")]};

LEC[27]={steps:[
T("Una resistencia y un condensador",`Un **[[filtro]]** deja pasar unas frecuencias y atenúa otras. El **[[paso bajo]]** deja las bajas.

Se arma con R en serie con la señal y C a masa. La salida es el nodo entre ambos: **el voltaje del condensador**.

La intuición: el condensador necesita tiempo para cambiar. Si la señal varía despacio, la sigue. Si varía rápido, no llega, y la salida apenas se mueve.`),
E("bajo","Mirá las esquinas",`Entrada cuadrada, salida redondeada. Son las mismas curvas de carga y descarga de la lección 18.

Subí R o C: la salida se vuelve casi triangular y más chica. Escuchá los dos nodos y comparalos.`),
T("Decibelios: comparar por proporción",`El oído no suma, multiplica: pasar de 0,1 a 0,2 V suena como el mismo salto que pasar de 1 a 2 V. Para hablar de niveles se usa una escala que funciona igual, el **[[decibelio]]** (dB):

{{dB = 20 × log₁₀(V ÷ V de referencia)}}

No hace falta calcular logaritmos. Alcanza con cuatro anclas:

| Decibelios | Voltaje | Potencia |
| 0 dB | igual | igual |
| −3 dB | × 0,707 | la mitad |
| −6 dB | la mitad | un cuarto |
| −20 dB | la décima parte | la centésima |

Se suman en lugar de multiplicarse: −6 dB y otros −6 dB son −12 dB, un cuarto del voltaje.`),
I("decibel","Escuchá la escala",`Suena una referencia y después tu nivel, una y otra vez.

Fijate en −6 dB: el voltaje es la mitad, pero **no suena la mitad de fuerte**. Para eso hacen falta unos −10 dB. Por eso un volumen lineal se siente brusco al principio del giro, y por eso existen los potenciómetros logarítmicos.`),
T("La frecuencia de corte",`El filtro atenúa de forma gradual. Para comparar filtros usamos un punto de referencia, la **[[frecuencia de corte]]** (*cutoff*):

{{fc = 1 ÷ (2π × R × C)}}

Con 4,7 kΩ y 100 nF: 339 Hz.

No es una pared. En el corte la señal sale al **70,7 %** (−3 [[decibelio|dB]]). Por encima, este filtro pierde la mitad de amplitud por cada octava: **6 dB por octava**. Es una pendiente suave.`),
I("filtro","Escuchá el corte",`La línea celeste es lo que deja pasar el filtro. Las barras ámbar, lo que queda de cada armónico; las grises, lo que había.

Bajá el cutoff y vas a oír cómo se apaga el brillo mientras la nota sigue siendo la misma.`,{modes:false}),
B("paso_bajo","Agregalo al oscilador","Dos componentes nuevos, los mismos valores que en el esquema."),
K("Pieza por pieza",[["Resistencia de 4,7 kΩ","Limita la corriente que puede cargar a C.","En serie entre la salida del oscilador y el nodo filtrado.","Con un cable en su lugar no hay filtro, y el chip carga C directamente en cada flanco."],["Condensador de 100 nF a GND","Desvía a masa los cambios rápidos.","Del nodo filtrado a GND.","Sin él, la salida es igual a la entrada. Si lo ponés en serie en vez de a GND, obtenés un paso alto."],["Nodo de salida","De acá sale el sonido filtrado.","Entre R y C.","Si tomás la señal antes de R, oís la cuadrada original: las dos conviven."]]),
{k:"q",t:"Hacé la cuenta",...N("R = 10 kΩ y C = 10 nF. ¿Frecuencia de corte en hercios?",1592,"Hz","1 ÷ (6,283 × 10 000 × 0,000 000 01) = 1592 Hz.",.03)},
Y(2,`Este es el primer filtro de tu instrumento. Los sintetizadores clásicos usan cuatro etapas seguidas, que cortan mucho más fuerte: 24 dB por octava. Con una sola se entiende todo; la versión avanzada la vas a escribir como programa para la Raspberry Pi (tema 45).`)],
ev:[O("¿El filtro paso bajo cambia la nota?",["No, cambia cuánto hay de cada armónico","Sí, la baja","Sí, la sube"],0,"Un filtro lineal no crea frecuencias nuevas. Solo cambia niveles y fases."),O("En la frecuencia de corte, la señal sale…",["Al 70,7 % de su amplitud","A cero","Igual que entró"],0,"Es la definición del punto de −3 dB.")]};

LEC[28]={steps:[
T("Mover el corte con la mano",`fc = 1 ÷ (2π × R × C). Otra vez, si R es variable, el corte también.

Usamos 1 kΩ fijo más un potenciómetro de 10 kΩ como reóstato. Con C = 100 nF, el corte va de **1592 a 145 Hz**.

Es la misma idea que la perilla de pitch, aplicada en otra parte del circuito. **Pitch y cutoff son dos lazos independientes**: uno cambia la nota, el otro el brillo.`),
E("corte","Girá el cutoff",`La frecuencia de entrada está fija en 220 Hz. Solo cambia la forma.

Con el corte en 145 Hz, por debajo de la nota, también la fundamental pierde nivel: además de más oscuro, suena más bajo.`),
B("corte","Montalo","Partís del oscilador de nota fija para concentrarte en el filtro."),
K("Pieza por pieza",[["Resistencia fija de 1 kΩ","Pone el corte más alto y protege la salida del chip.","Entre la pata 2 y el potenciómetro.","Sin ella, con la perilla a cero el condensador queda pegado a la salida."],["Potenciómetro de 10 kΩ","Mueve el corte.","Reóstato: patas 2 y 3 unidas.","Uno de 100 kΩ bajaría el corte hasta 16 Hz: en la mayor parte del giro no se oiría casi nada."],["Condensador de 100 nF","Igual que en el filtro fijo.","Del cursor a GND.","Con 10 nF, todo el rango se corre diez veces hacia arriba: de 1,4 a 16 kHz."]]),
I("filtro","Barrido de filtro",`El efecto más reconocible de la música electrónica: abrir y cerrar el cutoff mientras suena. Probá con diente de sierra y una nota grave.`,{modes:false,f:55,fc:400}),
T("Dos cosas que le faltan a este filtro",`**Pendiente.** Un RC cae 6 dB por octava: suave. Cada etapa que agregás suma otros 6. Con dos son 12, con cuatro 24, y ahí el corte se oye como un corte. No alcanza con encadenar RC sueltos, porque cada uno carga al anterior, como la carga del divisor en el tema 17. Entre etapas hace falta un circuito que copie el voltaje sin cargarlo: un **buffer** (tema 32).

**[[Resonancia]].** Si devolvés parte de la salida del filtro a su entrada, las frecuencias cercanas al corte se refuerzan entre sí y aparece un **pico**. Con más realimentación el pico crece, y al final el filtro oscila solo: una senoidal en la frecuencia del corte.

Otra vez realimentación, la misma idea que hizo oscilar al 74HC14.

A un filtro con el corte controlado por voltaje se lo llama **[[VCF]]**.`),
I("resonancia","El sonido que todos reconocen",`Subí la resonancia al 80 % y tocá **Barrer el cutoff**. Ese “uaau” es el corte pasando por encima de los armónicos de a uno.

Probá la nota más grave con 24 dB por octava: es el sonido del acid.

La línea celeste es el filtro. Las barras ámbar, lo que queda de cada armónico.`,null,true),
B("reto_corte","Tu propio filtro","Elegí vos los valores. La placa le inyecta tres frecuencias y mide si el corte quedó donde tenía que quedar."),
P("La etapa siguiente también cuenta","Conectás la salida del filtro a algo que tiene 1 kΩ de entrada. ¿Qué pasa con el corte?","Se rompe la cuenta. La carga forma un divisor con la resistencia del filtro: baja el nivel, y además el corte se desplaza hacia arriba, porque C ahora ve las dos resistencias en paralelo.\n\nLa solución es un **buffer** entre etapas. Llega en la lección 32."),
Y(2,`En el panel vas a tener **Pitch** y **Cutoff** una al lado de la otra. Son las dos perillas que más se tocan.`)],
ev:[O("Subís la resistencia del filtro. El sonido se vuelve…",["Más oscuro","Más agudo","Más brillante"],0,"El corte baja y se atenúan más armónicos."),O("¿Qué perilla cambia la nota?",["La que está en la realimentación del oscilador","La del filtro","Las dos"],0,"El filtro actúa después de que la nota ya existe.")]};
