"use strict";
/* Módulo 7: Construcción definitiva */
LEC[51]={steps:[
T("De a un módulo por vez",`Armar todo junto y encender es la receta para no saber qué falló. El método:

1. Montás **un** módulo.
2. Comprobás continuidad y ausencia de cortos, sin energía.
3. Encendés y medís la alimentación en las patas del chip.
4. Verificás su salida.
5. Recién entonces, el siguiente.

Si algo falla, el culpable es lo último que agregaste.`),
T("Lista de compras de la voz analógica",`Con esto armás el montaje que sigue:

- 74HC14 en cápsula DIP-14. Que diga **HC**, no HCT ni LS.
- Resistencias: 330 Ω, 1 kΩ, 4,7 kΩ, 10 kΩ, 47 kΩ, 100 kΩ.
- Condensadores: 100 nF (diez), 1 µF (dos), 10 µF y 100 µF electrolíticos.
- Potenciómetros lineales: 100 kΩ y 10 kΩ.
- Protoboard, cables, multímetro.
- Una fuente de 3,3 V: el pin 3V3 de tu placa ESP32 alcanza para esto.

No compres nada definitivo todavía: primero que funcione en protoboard.`),
T("Lista de compras de la parte digital",`Para cuando la voz analógica funcione:

- Placa de desarrollo **ESP32-S3 N16R8** con pines soldados.
- **Raspberry Pi 4** (2 GB alcanzan), microSD de 16 GB o más y fuente USB-C de 5 V y 3 A.
- Módulo **DAC I²S** con PCM5102A.
- Potenciómetros lineales de 10 kΩ, uno por parámetro, y condensadores de 100 nF, uno por potenciómetro.
- Pulsadores, y un diodo 1N4148 por cada uno si van en matriz.
- Amplificador: PAM8403 si sale del DAC, MAX98357A si querés ir directo de I²S a un altavoz.
- Cable USB **de datos**.

Pedí uno o dos repuestos de lo barato. Un chip quemado un domingo cuesta una semana de espera.`),
B("voz","La voz completa, desde la placa vacía","Oscilador con pitch, filtro y salida de línea. Todo lo que aprendiste, en un solo montaje."),
K("Los módulos y su prueba",[["Alimentación","Da 3,3 V a todos.","Primero siempre.","Medí 3,3 V **en las patas** 14 y 7 del chip, no en el carril."],["Oscilador","Genera la nota.","Segundo: todo lo demás depende de él.","Osciloscopio en la pata 2: cuadrada. En la pata 1: curva entre 1,0 y 1,8 V."],["Filtro","Da el brillo.","Tercero.","A la salida, esquinas redondeadas. Si se ve igual a la entrada, el condensador no llega a masa."],["Salida","Adapta nivel y quita continua.","Último.","Promedio de 0 V, menos de 1 V pico a pico. Recién ahí conectás un amplificador."]]),
Q("El oscilador funciona. Agregás el filtro y se queda mudo. ¿Dónde buscás?",["En lo que acabás de agregar y su conexión","En la alimentación general","Cambiás el chip"],0,"Probablemente el nodo del filtro toca otra columna y puso la salida en corto.","Se quedó mudo"),
P("El orden de las pruebas importa","¿Por qué medir la alimentación en las patas del chip y no en el carril?","Porque entre el carril y la pata hay dos contactos y un cable. Medir en el destino prueba la cadena entera. El 90 % de los “el chip está quemado” son un cable que no llega."),
Y(1,`Este montaje es la versión 0.1 de tu instrumento. Sacale una foto y anotá las medidas de cada punto: van a ser tu referencia cuando pases a la placa definitiva, la PCB (tema 54).`)],
ev:[O("¿Qué se mide antes de encender un módulo nuevo?",["Que no haya continuidad entre alimentación y GND","La frecuencia del oscilador","El volumen"],0,"Un corto se detecta sin energía."),O("Compraste un 74LS14 por error. ¿Sirve a 3,3 V?",["No, está hecho para 5 V","Sí, son iguales","Sí, pero suena más fuerte"],0,"La familia LS trabaja a 5 V y tiene otros umbrales y corrientes de entrada.")]};

LEC[52]={steps:[
T("La frontera",`Tenés un mundo analógico, donde importa cada milivoltio, y uno digital, lleno de flancos bruscos. Cada cable que cruza entre los dos tiene que responder cuatro preguntas:

- **Nivel**: ¿los voltajes caben en el rango del otro lado?
- **Sentido**: ¿quién manda y quién escucha?
- **Impedancia**: ¿el receptor carga al emisor?
- **Referencia**: ¿comparten GND?`),
T("El mapa del instrumento",`Todos los cruces de tu diseño:

- Perilla → ESP32: divisor a 3,3 V, directo al ADC.
- Tecla → ESP32: contacto con pull-up.
- ESP32 → Raspberry Pi: USB.
- Raspberry Pi → DAC: I²S.
- DAC → mezclador: audio de línea, por condensador.
- Voz analógica → mezclador: atenuada y sin continua.
- Mezclador → amplificador: nivel de línea.`,()=>FIG.bloques([["Panel","perillas y teclas"],["ESP32-S3","lee y envía"],["Raspberry Pi","genera audio"],["DAC","voltaje"],["Mezclador","une con la voz analógica"],["Salida",""]],4)),
Q("Querés que el ESP32 mida la afinación del oscilador analógico (cuadrada de 0 a 3,3 V). ¿Hace falta adaptar algo?",["No: es una señal digital de 3,3 V con masa común, va a un GPIO","Sí, un amplificador","Sí, un DAC"],0,"Contando el tiempo entre flancos obtenés la frecuencia. Con eso podés mostrar un afinador en pantalla.","¿Hace falta adaptarla?"),
P("Una señal que sí hay que adaptar","Querés que el ESP32 mida el nivel de audio de la salida, que oscila entre −0,3 y +0,3 V. ¿Qué hacés?","Los valores negativos no entran. Con un condensador en serie y un divisor de dos resistencias de 10 kΩ entre 3,3 V y GND, la señal pasa a oscilar alrededor de 1,65 V: de 1,35 a 1,95 V. Dentro del rango."),
T("Ruido digital en el audio",`Los pulsos del ESP32, el USB y el Wi-Fi se cuelan en la señal como zumbidos y chasquidos. Se combate con:

- Cables de audio **lejos** de los digitales, y si se cruzan, en ángulo recto.
- [[Desacoplo]] en cada chip.
- Alimentación analógica separada con un filtro o un regulador propio.
- Retornos de masa que no compartan camino con las corrientes grandes.`),
R("Los módulos se conectan sin interferirse.","Vas a oír al ESP32 trabajar la primera vez que lo conectes. Es normal, y tiene arreglo: la lección 56 trata de eso."),
Y(4,`Con esta lista de cruces ya tenés el **plano de interfaces** del instrumento: cada fila va a ser un conector o un grupo de caminos de cobre en la placa definitiva, la PCB (tema 54).`)],
ev:[O("¿Qué cuatro cosas se comprueban al unir dos módulos?",["Nivel, sentido, impedancia y masa","Color, largo, marca y precio","Volumen, nota, timbre y tempo"],0,""),O("El DAC tiene salida de 6 V pico a pico y el operacional se alimenta con 3,3 V. ¿Qué pasa si los conectás directo?",["Recorta y puede dañarse la entrada","Suena más fuerte y limpio","Nada"],0,"Hay que atenuar primero con un divisor.")]};
LEC[52].ev[0].why="Si las cuatro están resueltas, la conexión funciona.";

LEC[53]={steps:[
T("Un esquema es un grafo",`Un **[[esquema]]** eléctrico dice **qué está unido con qué**. No dice dónde está cada cosa.

Para un programador: los componentes son nodos con terminales, y las conexiones son **[[red|redes]]** (*nets*), conjuntos de terminales unidos. El dibujo es solo una forma de presentar ese grafo.

Las redes son los **nodos** de los que venimos hablando desde la lección 2.`),
I("redes","De la protoboard a las redes",`El oscilador completo tiene decenas de agujeros ocupados y solo cuatro redes principales. Tocá cada una y mirá qué tiras la forman.`,null,true),
T("KiCad",`**[[KiCad]]** es el programa libre y gratuito para diseñar el esquema y la **PCB**, la placa de cobre donde se suelda todo (tema 54). El recorrido:

1. **Esquema**: colocás símbolos y los unís.
2. **Valores y referencias**: R1 de 10 kΩ, C1 de 100 nF, U1 74HC14.
3. **[[Huella|Huellas]]**: a cada símbolo le asignás la forma física que lo soldará.
4. **[[ERC]]**: revisión automática de reglas eléctricas.
5. **PCB**: colocás las piezas y trazás el cobre.

La información pasa del esquema a la placa con un botón.`),
T("Qué dibujar para el oscilador",`- U1 completo: los **seis** inversores más su unidad de alimentación, que en KiCad es un símbolo aparte y es fácil olvidarla.
- R1 entre las patas 1 y 2.
- C1 de la pata 1 a GND.
- C2, el desacoplo, entre VCC y GND.
- Las cinco entradas libres a GND.
- Una marca de “no conectado” (la X) en las cinco salidas libres. Le dice al ERC que es a propósito.
- Etiquetas de red: \`OSC_OUT\`, \`FILTRO_OUT\`. Son nombres de variables: elegilos bien.`),
Q("El ERC avisa “input pin not driven” en la pata 3. ¿Qué te está diciendo?",["Dejaste una entrada flotante","El chip está al revés","Falta la huella"],0,"Exactamente el error que aprendiste a evitar en la lección 24.","Leé el aviso"),
P("El ERC pasa sin errores","Cero errores, cero advertencias. ¿El circuito funciona?","No necesariamente. Comprueba reglas, no intenciones: detecta una salida unida a otra, no que pusiste 100 kΩ donde iba 10. Es como un compilador: que compile no significa que haga lo que querías.\n\nTus pruebas unitarias son la protoboard y la simulación."),
Y(null,`Dibujá primero el circuito que **ya funciona** en la protoboard, sin mejoras. Es tentador agregar cosas en el esquema; cada una es algo que nadie probó.`)],
ev:[O("En un esquema, ¿qué representa una red?",["Un conjunto de terminales unidos eléctricamente","La posición de un componente","Una pista de cobre concreta"],0,"Es el nodo."),O("Dos cables con la misma etiqueta de red, sin línea entre ellos, ¿están unidos?",["Sí","No","Solo si están en la misma hoja y se tocan"],0,"La etiqueta conecta, igual que dos referencias a la misma variable.")]};

LEC[54]={steps:[
T("Cobre en lugar de cables",`Una **[[PCB]]** (placa de circuito impreso) es una lámina aislante de fibra de vidrio, FR4, con cobre en una o más caras.

- **[[Pista]]**: el camino de cobre, el cable.
- **[[Pad]]**: la zona donde se suelda una pata.
- **[[Vía]]**: un agujero metalizado que une las dos caras.
- **Máscara**: la capa de color que aísla y evita puentes de soldadura.
- **[[Serigrafía]]**: las letras.

Una protoboard es una PCB genérica. En la tuya, cada tira tiene la forma que necesitás.`,()=>FIG.pcb()),
I("pista","¿Qué ancho de pista?",`Una pista es una resistencia muy pequeña. Para señales, 0,25 mm sobra. Para alimentar una Raspberry Pi, no.

Probá 1 A en 0,25 mm y mirá el calentamiento.`),
T("Colocar antes que trazar",`El 80 % de una buena placa es la **ubicación**. Un orden que funciona:

1. Conectores y perillas: los fija el panel.
2. Chips, cerca de lo que manejan.
3. Condensadores de desacoplo, **pegados** a las patas de alimentación.
4. Lo analógico de un lado, lo digital y la potencia del otro.
5. Una cara entera de GND, sin cortes: el **[[plano de masa]]**. Es la mejora más barata que existe.`),
K("Decisiones y consecuencias",[["Plano de GND","Una cara de cobre como retorno.","Cada señal vuelve justo por debajo de sí misma: menos ruido.","Con pistas de GND finas y largas, aparece zumbido y los chips fallan de forma intermitente."],["Desacoplo pegado al chip","Entrega energía en nanosegundos.","A pocos milímetros de la pata de alimentación.","A 5 cm, la pista se comporta como una bobina a esas velocidades y el condensador no sirve."],["Separación entre pistas","Evita cortos de fabricación.","0,2 mm o más, según el fabricante.","Por debajo de su mínimo, la placa sale defectuosa. Lo revisa el **[[DRC]]**."],["Agujeros de montaje","Sujetan la placa.","Lejos del cobre, para tornillo M3.","Si el tornillo toca una pista de 3,3 V y la carcasa es metálica, es un corto."]]),
Q("El DRC no marca errores, pero el potenciómetro no entra en sus agujeros. ¿Qué falló?",["La huella no correspondía al componente real","El esquema","El plano de GND"],0,"Imprimí la placa en papel a escala 1:1 y apoyá los componentes encima **antes** de encargarla. Es el truco que más plata ahorra.","Pasó la revisión y no entra"),
P("¿Y si no querés fabricar todavía?","Entre la protoboard y la PCB hay un paso intermedio.","La **placa perforada**: una placa con agujeros a 2,54 mm y un aro de cobre en cada uno. Soldás los componentes y los unís con cable. Existe una versión con las mismas tiras que una protoboard: pasás el circuito agujero por agujero. Ideal para la primera versión permanente."),
R("El cálculo de pista usa una fórmula empírica de 1998, para pista exterior de 35 µm.","El resultado real depende del plano de cobre cercano, la ventilación y el espesor. Es una guía conservadora: si te da justo, hacela más ancha."),
T("Del diseño a la fábrica",`El fabricante no recibe tu proyecto de KiCad sino **[[gerber|archivos Gerber]]**: un dibujo por capa, más un archivo con la posición y el diámetro de cada agujero.

1. Corré el DRC por última vez y actualizá el relleno de las zonas de GND.
2. En el editor de PCB, *File → Fabrication Outputs → Gerbers*. Capas: cobre, máscara y serigrafía de las dos caras, más **Edge.Cuts**, que es el contorno. Sin ella no saben dónde cortar.
3. En la misma ventana, *Generate Drill Files*.
4. Abrí todo en el **visor de Gerber** y miralo como si fuera de otro: contorno cerrado, agujeros sobre sus pads, textos legibles.
5. Comprimilo en un zip y subilo.

Para una primera placa alcanzan los valores por defecto: 2 capas, 1,6 mm de espesor, cobre de 35 µm. El pedido mínimo suele ser de cinco unidades, así que contá con repuestos para equivocarte.`),
Y(null,`Una placa por función (voz analógica, panel, alimentación) unidas por conectores es más fácil de corregir que una sola con todo.`)],
ev:[O("¿Qué hace una vía?",["Une una pista de una cara con la otra","Sujeta la placa","Filtra ruido"],0,"Es un agujero metalizado."),O("¿Dónde va el condensador de desacoplo?",["Lo más cerca posible de la alimentación del chip","En el borde de la placa","Junto al conector de audio"],0,"La distancia lo inutiliza.")]};

LEC[55]={steps:[
T("Fundir, no pegar",`**Soldar** es unir la pata y el pad con una aleación que se funde a baja temperatura. Al enfriar, forma una unión metálica: conduce y sujeta.

La idea central: **el calor va a las piezas, no al estaño**. Si la pata y el pad están calientes, el estaño fluye solo y los moja. Si no, queda una bola apoyada.

El **[[flux]]** es un químico que limpia el óxido para que el metal moje. Viene dentro del hilo de estaño.`),
I("soldadura","Reconocer una buena unión","Aprendé a verlas: la inspección con lupa encuentra la mayoría de los fallos."),
T("El gesto, en cuatro segundos",`1. Punta limpia y estañada, entre 330 y 370 °C.
2. Apoyala tocando **a la vez** pad y pata. Un segundo.
3. Acercá el estaño al punto de unión, del lado opuesto a la punta. Uno o dos segundos.
4. Retirá primero el estaño, después el soldador. **No muevas nada** hasta que solidifique.

Para empezar: aleación 60/40 o 63/37 de 0,8 mm es la más fácil, pero contiene plomo. Sin plomo, SAC305, pide unos 30 °C más.`),
{k:"real",t:"Seguridad",a:"La práctica anterior enseña el orden y los tiempos. El pulso se aprende con la mano: comprá un kit de práctica barato y arruinalo con tranquilidad.",b:"- **Gafas**: al cortar patas, los trozos saltan.\n\n- **Ventilación**: el humo es del flux e irrita. No lo respires.\n\n- **Manos**: la punta está a más de 300 °C. El soldador va siempre a su soporte. Si se cae, **no lo atajes**.\n\n- **Lavate las manos** después de usar estaño con plomo, antes de comer."},
I("soldador","Practicá el orden",`Dos manos, dos botones. Mirá la temperatura antes de acercar el estaño y soltá en el orden correcto.

Equivocate a propósito: estaño antes de tiempo, demasiado, o quedarte diez segundos. Cada error tiene su nombre.`),
T("El orden",`Primero lo más bajo: resistencias y diodos. Después zócalos y condensadores cerámicos. Al final electrolíticos, conectores y potenciómetros. Así la placa apoya plana al darla vuelta.

**Soldá un zócalo, no el chip.** Si el 74HC14 se quema, lo cambiás en diez segundos. Y prestá atención a la polaridad de LED, diodos, electrolíticos y a la muesca del chip: desoldar es mucho más difícil que soldar.`),
Q("Una unión quedó como una bolita opaca que no abraza la pata. ¿Qué hacés?",["Recalentar con un poco de flux hasta que fluya","Dejarla si hay continuidad","Agregar más estaño encima"],0,"Una soldadura fría puede dar continuidad hoy y fallar con la primera vibración.","La bolita opaca"),
Y(null,`Tu instrumento va a transportarse y vibrar. Las uniones de potenciómetros y conectores son las que más sufren: que las sujete el panel, no el estaño.`)],
ev:[O("¿Qué se calienta para soldar?",["La pata y el pad a la vez","Solo el estaño","Solo la pata"],0,"El estaño se funde al tocar las piezas calientes."),O("Terminaste de soldar. ¿Qué hacés antes de conectar la energía?",["Inspeccionar y comprobar que no haya cortos","Encender y ver","Barnizar"],0,"Cinco minutos de multímetro salvan la placa.")]};

LEC[56]={steps:[
T("Contar amperios",`Cada módulo consume. La fuente tiene que poder con la suma, más un margen del 30 % para picos.

La Raspberry Pi 4 es la más exigente: 5 V y 3 A recomendados. El ESP32 y la parte analógica son pequeños al lado.

Usá una fuente **USB-C de 5 V y 3 A** de buena marca. **No abras ni construyas nada conectado a 230 V**: la conversión la hace un adaptador cerrado y certificado.`),
I("consumo","Hacé el presupuesto","Marcá lo que vas a conectar."),
T("De 5 V a 3,3 V",`Un **[[regulador]]** mantiene un voltaje fijo aunque cambie el consumo.

- **Lineal** (LDO, como el AMS1117-3.3): simple y silencioso. Lo que sobra se va en calor: (5 − 3,3) × corriente. Con 200 mA, 0,34 W.
- **Conmutado** (*buck*): eficiente, pero genera ruido a cientos de kilohercios.

Para la parte analógica conviene un lineal propio, alimentado desde los mismos 5 V. Así el ruido del ESP32 no entra por la alimentación.`),
{k:"q",t:"Hacé la cuenta",...N("Un regulador lineal baja de 5 a 3,3 V con 300 mA. ¿Cuántos vatios disipa?",.51,"W","1,7 V × 0,3 A = 0,51 W. Se pone caliente: necesita cobre alrededor.",.03)},
T("Si ponés tu propio conector USB-C",`El conector de tu placa tiene dos pines pensados para negociar: **CC1** y **CC2**. Cada uno necesita una resistencia de **5,1 kΩ a GND**. Con eso el cargador entiende que hay algo que alimentar y entrega 5 V.

Si las olvidás, funciona con un cable USB-A a USB-C y queda muerto con uno USB-C a USB-C. Es uno de los errores más repetidos en placas caseras.

Después del conector: un **fusible rearmable**, un electrolítico de 100 µF para los picos lentos y 100 nF para los rápidos. Recién ahí se reparte a cada rama.`),
T("Volver sin molestar",`La corriente que sale tiene que volver por GND, y ese camino tiene resistencia. Si el audio comparte retorno con la Raspberry Pi, cada consumo de la Pi genera milivoltios que se **suman a la señal**.

La solución: un punto común, y que cada bloque vuelva a él por su propio camino. Se llama **masa en estrella**.

En la PCB, un plano de GND entero cumple la misma función si ubicás los bloques con criterio.`,()=>FIG.estrella()),
P("20 milésimas de ohmio","Un cable de GND compartido de 20 mΩ lleva los 900 mA de la Pi. ¿Cuánto aparece sobre la referencia del audio?","0,02 × 0,9 = **18 mV**, y variando con cada tarea del procesador. Una señal de línea tiene unos 300 mV: ese ruido queda a apenas 24 dB por debajo. Se oye perfectamente."),
T("El bucle de masa",`Un zumbido grave constante (50 Hz en Europa, 60 en buena parte de América) que aparece al conectar el instrumento a otro equipo: hay **dos** caminos de masa formando un lazo que capta campo magnético.

Usar la misma regleta puede reducir el zumbido. Un **transformador aislador de audio** adecuado permite interrumpir el lazo en la señal. Nunca anules la conexión de tierra de un enchufe: es una protección para personas.`),
Y(null,`Conector de entrada, interruptor, fusible rearmable de 3 A, y tres ramas desde el mismo punto: Raspberry Pi, ESP32 con panel, y analógica con su regulador.`)],
ev:[O("¿Qué hace el condensador de desacoplo junto a un chip?",["Le entrega energía al instante en sus picos de consumo","Fija la nota","Baja el voltaje a 3,3 V"],0,"Y evita que esos picos viajen por la alimentación."),O("¿Podés unir las salidas de 5 V de dos fuentes para sumar corriente?",["No, salvo que estén diseñadas para eso","Sí, siempre","Sí, si son de la misma marca"],0,"La de mayor voltaje empuja corriente dentro de la otra.")]};

LEC[57]={steps:[
T("Primero las manos",`Una carcasa protege, pero sobre todo define cómo se toca. Antes de dibujar, cortá un cartón del tamaño del panel y apoyá las perillas. Cerrá los ojos y buscá el cutoff.

Lo que se usa a la vez va cerca. Lo que se toca siempre va a mano. Lo que se configura una vez, atrás.`),
I("panel","Distribuí tus perillas",`Separación cómoda entre bordes: 10 mm o más. Menos, y al girar una movés la de al lado.`,null,true),
T("Medir lo real",`Con un calibre (los digitales baratos sirven), medí de cada componente:

- Diámetro del eje y de la rosca. Un potenciómetro típico: eje de 6 mm, rosca de 7.
- Profundidad detrás del panel.
- Alto total de la placa con componentes.
- Posición de los conectores.

Los agujeros van **0,2 a 0,4 mm** más grandes que la rosca. Y dejá 10 mm libres para los cables: siempre ocupan más de lo que pensás.`),
T("Materiales",`- **Impresión 3D (PLA o PETG)**: barata, se corrige rápido. Se deforma con calor.
- **Madera contrachapada cortada con láser**: linda y firme.
- **Aluminio de 1,5 a 2 mm**: rígido y blinda el ruido si lo unís a GND.
- **Una PCB como panel**: aluminio o FR4, con serigrafía profesional por muy poco.

La Raspberry Pi 4 calienta. Pensá una entrada de aire abajo y una salida arriba, y un disipador.`),
Q("Tu panel es de aluminio. ¿Qué cuidado eléctrico extra tenés?",["Que ninguna pista o pata lo toque, y unirlo a GND en un punto","Ninguno, está pintado","Conectarlo a 3,3 V"],0,"Es un conductor. Unido a GND en un solo punto, además, sirve de blindaje. Separadores de nailon para la placa.","Un panel que conduce"),
P("Pensar en abrirlo","Terminaste. A los dos meses falla un cable. ¿Qué agradecerías haber previsto?","Tornillos en vez de pegamento, tuercas insertas en el plástico, cables con conector y largo suficiente para apoyar la tapa al costado, y acceso a la microSD y al USB del ESP32 **sin desarmar**. Vas a actualizar el firmware muchas más veces de las que imaginás."),
Y(null,`Anotá la versión en la serigrafía, y guardá los archivos junto al código. Un repositorio con \`firmware/\`, \`motor/\`, \`pcb/\` y \`carcasa/\` hace que dentro de un año puedas reproducirlo.`)],
ev:[O("¿Qué se define primero?",["Las medidas de los componentes reales","El color","La serigrafía"],0,"Sin medidas reales, el dibujo no va a coincidir."),O("¿Cuánto más grande se hace el agujero de un potenciómetro de rosca de 7 mm?",["Unas décimas de milímetro","5 mm","Exactamente 7,00"],0,"La impresión y el corte tienen tolerancia.")]};

LEC[58]={steps:[
T("Dos conexiones distintas",`Una perilla tiene una unión **mecánica** (la tuerca que la sujeta al panel) y una **eléctrica** (tres patas). La mano hace fuerza sobre la primera. La segunda no debería enterarse.

Si el potenciómetro está sostenido solo por la soldadura, cada giro la flexiona, y en unos meses se rompe.`),
T("Tres formas de montarlos",`- **Soldado a una PCB de panel**: prolijo y sin cables. Exige que los agujeros del panel y de la placa coincidan.
- **Al panel, con cables soldados**: flexible, ideal para la primera versión.
- **Al panel, con conector**: lo anterior más un conector JST o tira de pines. Se desmonta para reparar.

Para muchos controles, la primera. Para empezar, la tercera.`,()=>FIG.bloques([["Perilla","la mano"],["Tuerca y panel","aguantan la fuerza"],["Potenciómetro",""],["Cable y conector","con holgura"],["PCB","no recibe esfuerzo"]],1)),
T("Cablear ocho perillas",`Todas comparten 3,3 V y GND. En vez de 24 cables:

- Encadená los extremos: 3,3 V pasa de una a otra, y GND también.
- Sale **un** cable de señal por perilla.
- Total: 10 cables.

Trenzá cada señal con GND, o usá cable plano alternando señal y masa. Para el camino del audio, cable blindado con la malla a GND **de un solo lado**.`),
K("Decisiones y consecuencias",[["Alimentación encadenada","Reparte 3,3 V y GND entre todas.","Ahorra cables y la corriente es mínima: 0,33 mA cada una.","Si se corta al principio de la cadena, fallan todas las que siguen: es una pista para diagnosticar."],["Holgura del cable","Evita que tire de la soldadura.","Un par de centímetros de más y una brida.","Tirante, se corta justo donde termina el estaño: ahí el cable es rígido y se quiebra."],["Etiquetas","Dicen a qué pin va cada cable.","En los dos extremos.","Sin ellas, volver a armar lleva una tarde."]]),
Q("Al girar todas las perillas de la 5 a la 8 no pasa nada; de la 1 a la 4, sí. ¿Qué revisás?",["El tramo de alimentación entre la 4 y la 5","El ADC","El firmware"],0,"Un corte en la cadena deja sin 3,3 V o sin GND a todo lo que viene después.","La mitad no responde"),
P("Una perilla gira al revés","Subís el volumen y baja. ¿Hay que desoldar?","Los extremos quedaron invertidos. Podés intercambiar los dos cables, o cambiar una línea en el firmware: `x = 1 - x`. Las dos son correctas; anotá cuál elegiste."),
Y(0,`Una buena combinación para la segunda versión: potenciómetros para lo que se toca todo el tiempo (pitch, cutoff, volumen) y codificadores rotativos para los menús y los sonidos guardados.`)],
ev:[O("¿Quién debe soportar la fuerza de la mano?",["La tuerca y el panel","La soldadura","El cable"],0,"La unión eléctrica no es estructural."),N("Seis potenciómetros de 10 kΩ en paralelo a 3,3 V. ¿Cuántos miliamperios en total?",1.98,"mA","6 × 0,33 = 1,98 mA. Insignificante.",.03)]};

LEC[59]={steps:[
T("El primer encendido",`La lista, en orden y sin saltear:

1. **Mirar.** Polaridades, muescas, puentes de estaño, trozos de alambre sueltos.
2. **Sin alimentación, con los condensadores descargados y sin módulos enchufables**, comprobá que no haya cortos entre cada carril y GND. Un pitido breve puede deberse a la carga de un condensador.
3. Probá cada bloque con una fuente de baja tensión y **límite de corriente** ajustado al consumo previsto. Un medidor USB solo indica el consumo. Si la corriente supera lo previsto, desconectá.
4. Verificá la tensión y la polaridad que corresponden a **cada** zócalo según su esquema.
5. Apagar, poner los chips, encender y volver a medir.
6. Controlá el consumo y la temperatura sin tocar componentes energizados. Si aparece calentamiento inesperado, desconectá y revisá antes de repetir.`),
T("Buscar fallas como en software",`Es una **bisección**. La señal recorre una cadena: si a la salida no hay nada, medí **en el medio**.

- ¿Está bien ahí? El problema está después.
- ¿Está mal? Está antes.

Con cuatro mediciones ubicás la falla entre dieciséis etapas. Y como en cualquier depuración: **una sola cosa por vez**, y anotá lo que probás.`),
I("biseccion","Encontrala en tres mediciones",`Ocho etapas, una rota. Medir de a una desde el principio puede llevarte siete intentos. Partiendo por la mitad, tres alcanzan siempre.

Es una búsqueda binaria: la misma que harías para encontrar el commit que rompió algo.`),
BB([["falla_led","LED"],["falla_corto","Cortocircuito"],["falla_boton","Botón"],["falla_chip","Chip"],["falla_osc","Oscilador"],["falla_filtro","Filtro"]],"Reparaciones","Seis circuitos averiados. Tenés multímetro, osciloscopio y todo lo que aprendiste. Resistí la tentación de la pista."),
Q("No sale sonido. En la entrada del filtro hay señal; en su salida, 0 V constantes. ¿Qué sospechás?",["El nodo de salida del filtro está en corto a GND","El oscilador","El amplificador"],0,"Antes hay señal, después no: la falla está en el filtro o en lo que cuelga de él.","Entra y no sale"),
T("Calibrar",`Ningún instrumento sale exacto. Lo que se mide y se corrige:

- **Perillas**: guardar el mínimo y el máximo reales de cada una, no asumir 0 y 4095.
- **Pitch analógico**: medir la frecuencia en varias posiciones y construir una tabla.
- **Niveles**: que la voz analógica y la digital suenen parejas.
- **Latencia**: osciloscopio entre tecla y salida.

Los valores se guardan en la flash del ESP32, con la biblioteca \`Preferences\`.`),
R("Las averías del simulador son claras y siempre reproducibles.","Las reales pueden ser **intermitentes**: solo en caliente, solo al mover un cable. Registrá en qué condiciones ocurre el fallo. Con todo desconectado, revisá conectores, alivios de tensión y continuidad. Repetí la medición después de cada cambio."),
T("Lo que sabés hacer ahora",`Entendés cada etapa desde el electrón hasta el oído, y sabés por qué cada pieza está donde está. El camino que sigue, en el mundo físico:

1. Un LED y una resistencia. Sí, de nuevo: con las manos es otra cosa.
2. El oscilador, y escucharlo a través de la salida de línea y un amplificador.
3. Filtro y perillas.
4. El ESP32 leyendo una perilla.
5. La Raspberry Pi haciendo sonar esa perilla.
6. Todo en una placa perforada, y después en tu PCB.`),
Y(4,`Documentá cada versión con foto, esquema y medidas. Y cuando suene por primera vez, grabalo, aunque desafine.`)],
ev:[O("Estrategia más rápida para encontrar una falla en una cadena de etapas:",["Medir en el medio y descartar la mitad","Cambiar todos los componentes","Medir siempre desde el principio"],0,"Bisección."),O("En el primer encendido, el consumo es de 1 A y esperabas 100 mA. ¿Qué hacés?",["Apago en el acto y busco un corto","Espero a ver si baja","Subo el límite de corriente"],0,"Cada segundo cuenta: algo se está calentando.")]};
