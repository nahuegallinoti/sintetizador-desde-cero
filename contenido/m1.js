"use strict";
/* Módulo 1: Fundamentos */
LEC[1]={steps:[
T("Todo lo que tocás ya tiene electricidad",`La materia está hecha de átomos. Cada átomo tiene un centro con carga positiva y, alrededor, **electrones** con carga negativa. La **[[carga]]** es una propiedad de la materia, como la masa: hay de dos signos, los opuestos se atraen y los iguales se repelen.

En un metal como el cobre, algunos electrones no pertenecen a ningún átomo en particular: van de uno a otro. Por eso el cobre es un **[[conductor]]**. En el plástico que recubre el cable los electrones están atados: es un **[[aislante]]**.

La pila separa cargas mediante reacciones químicas. Al cerrar el circuito, el campo eléctrico produce un pequeño movimiento neto de los electrones que ya estaban en el metal.

**Distinguí carga y energía.** En una rama en serie, al LED le llega tanta carga por segundo como la que sale. Lo que recibe es energía, que transforma en luz y calor.`),
I("electrones","Mirá el cable por dentro",`Este es un tramo de cobre. Los átomos no se mueven de su lugar; los electrones libres se agitan al azar, y la pila les suma un empuje hacia un lado.

Subí el voltaje y mirá la deriva. Después abrí el circuito: los electrones siguen ahí, pero dejan de avanzar.`),
E("simple","Hace falta un camino cerrado",`Este es tu primer **[[circuito]]**: un recorrido cerrado. Tiene una pila (la fuente que empuja), un **interruptor** (dos contactos que se unen o se separan), una **resistencia** (frena el paso) y un **LED** (una lámpara diminuta). Cada uno tiene su lección más adelante.

Los puntos amarillos muestran el sentido de la corriente. El color de cada cable indica su voltaje: rojo alto, azul cero.

**Tocá el interruptor** para abrirlo y cerrarlo.`),
Q("Cerrás el interruptor. ¿De dónde salen los electrones que atraviesan el LED?",["Ya estaban en los cables, el LED y la pila; la pila los pone en movimiento","La pila los fabrica y los va gastando","Aparecen en el interruptor al hacer contacto"],0,"La pila no es un tanque de electrones: es una bomba. Convierte energía química en empuje. Cuando se agota, lo que falta es energía, no electrones."),
P("Qué pasa si cortás el cable de vuelta","El cable de arriba, el que sale del polo positivo, sigue intacto. Cortás solo el de abajo, el que vuelve a la pila. ¿Se apaga el LED?","Sí, de inmediato. La corriente recorre el lazo entero o no existe. No “llega” al LED por un lado para gastarse ahí: necesita entrar y salir, y volver a la fuente.\n\nPor eso cada módulo de tu sintetizador va a necesitar al menos dos cables de alimentación: uno de ida y uno de vuelta."),
R("El LED enciende y se apaga al instante, los cables no tienen resistencia apreciable y la pila siempre entrega el mismo voltaje.","Los cables tienen una resistencia pequeña, la pila pierde voltaje al descargarse y el empuje viaja por el cable a una fracción de la velocidad de la luz, no de forma instantánea. Para circuitos de audio esas diferencias casi nunca importan."),
Y(1,`Todo el instrumento es esto en gran escala: una fuente de baja tensión y muchos caminos cerrados. La música va a ser una **variación** de esa electricidad: un voltaje que sube y baja cientos de veces por segundo.`)],
ev:[O("¿Qué hace una pila en un circuito?",["Mantiene un empuje entre sus dos terminales","Crea electrones nuevos","Guarda la corriente para después"],0,"Mantiene una diferencia de energía entre sus polos. La corriente aparece solo si le das un camino."),O("Tenés una pila y un LED unidos por un solo cable. ¿Enciende?",["No, falta el camino de vuelta","Sí, muy tenue","Sí, si el cable es corto"],0,"Con un solo cable no hay lazo cerrado.")]};

LEC[2]={steps:[
T("El empuje entre dos puntos",`El **[[voltaje]]** mide cuánta energía entrega o pierde cada unidad de carga al ir de un punto a otro. Se mide en **voltios (V)**.

Pensalo como un desnivel: una pelota no “tiene” caída, la caída existe **entre** dos alturas. Con el voltaje es igual. Decir “acá hay 3 V” no significa nada hasta aclarar respecto de dónde.

{{1 voltio = 1 julio por cada culombio de carga}}

El **culombio** es la unidad de carga: unos 6,24 × 10¹⁸ electrones. El **julio** es la unidad de energía.`,()=>FIG.aguja()),
E("niveles","El voltaje baja por escalones",`Cada etiqueta muestra el voltaje de ese punto comparado con el símbolo de abajo a la izquierda, que tomamos como cero.

Fijate: el cable de arriba está todo a 3,3 V. Al pasar por la resistencia baja a unos 1,8 V. Al pasar por el LED llega a 0 V.

**Un cable es un solo nivel. Los escalones ocurren dentro de los componentes.**`),
T("Nodo: la palabra que más vas a usar",`Un **[[nodo]]** es el conjunto de todos los puntos unidos directamente por conductores. Como un cable casi no opone resistencia, todo el nodo está al mismo voltaje, tenga la forma que tenga.

En programación lo pensarías como una variable compartida: muchos componentes leen y escriben el mismo valor.

El circuito anterior tiene tres nodos: el rojo (pila y resistencia), el intermedio (resistencia y LED) y el azul (LED y pila).`),
Q("En el circuito anterior, ¿cuánto voltaje hay entre los dos extremos del cable rojo de arriba?",["0 V","3,3 V","1,8 V"],0,"Los dos extremos son el mismo nodo. Todo el cable está a 3,3 V respecto de GND, pero entre sus puntas no hay diferencia."),
P("Qué pasa si subís la fuente a 5 V","Volvé un paso y llevá la fuente a 5 V. Antes de mirar: ¿los 1,7 V extra se los queda el LED, la resistencia, o se reparten por igual?","Casi todos los toma la resistencia. El LED apenas sube de 1,84 a unos 1,89 V, porque su voltaje depende muy poco de la corriente. Ese comportamiento desparejo es la razón por la que un LED necesita una resistencia al lado."),
Y(1,`Vas a trabajar con tres niveles: **5 V** para alimentar la Raspberry Pi, **3,3 V** para los chips y señales digitales, y **décimas de voltio** para el audio. Mezclarlos sin pensar es la forma más común de romper un pin.`)],
ev:[N("El LED cae 1,84 V y la fuente da 3,3 V. ¿Cuántos voltios quedan en la resistencia?",1.46,"V","3,3 − 1,84 = 1,46 V. Los escalones de un lazo siempre suman lo que entrega la fuente.",.02),O("¿Puede haber voltaje sin corriente?",["Sí: una pila sin conectar tiene voltaje entre sus polos","No, siempre van juntos","Solo en corriente alterna"],0,"El desnivel existe aunque nada caiga. La corriente aparece al darle un camino.")]};

LEC[3]={steps:[
T("Cuánta carga pasa por segundo",`La **[[corriente]]** cuenta cuánta carga atraviesa un punto del circuito en cada segundo. Se mide en **amperios (A)**.

{{1 amperio = 1 culombio por segundo}}

Un amperio es muchísimo para nosotros. Vas a trabajar con **miliamperios**: 1 mA = 0,001 A. Un LED indicador usa entre 1 y 10 mA. Una entrada de chip, casi nada: menos de una millonésima de amperio (1 µA = 0,000 001 A).`),
E("simple","La misma en todo el lazo",`Tocá la resistencia, después el LED, después el cable de vuelta. Leé la corriente de cada uno.

Es la misma en los tres. **La corriente no se gasta.** Lo que se entrega por el camino es energía: en la resistencia sale como calor, en el LED como luz y calor.`),
T("Un sentido por convención",`Los electrones son negativos y salen del polo negativo. Pero la convención se fijó antes de descubrirlos: la **[[corriente convencional]]** va del **positivo al negativo** por fuera de la pila.

Todos los esquemas, hojas de datos y flechas de símbolos usan la convencional. Los puntos amarillos de esta aplicación también. No es un error a corregir: las cuentas dan exactamente igual.`),
T("Continua y alterna",`Una pila empuja siempre hacia el mismo lado: su corriente es **[[corriente continua|continua]]** (DC, por *direct current*). Todo lo que alimenta chips es continua.

En la **[[corriente alterna|alterna]]** (AC) el sentido se invierte una y otra vez. La del enchufe lo hace 50 veces por segundo en Europa y en buena parte de Sudamérica, y 60 en Norteamérica.

El **sonido también es alterna**: un voltaje que va y viene cientos o miles de veces por segundo. En tu instrumento conviven las dos: continua para dar energía, alterna para llevar la música. Buena parte del diseño consiste en que no se mezclen donde no deben.`),
Q("Un lazo tiene pila, resistencia y LED. Medís 4 mA antes del LED. ¿Cuánto hay después del LED?",["4 mA","Menos, el LED consume una parte","0 mA, el LED la usó toda"],0,"Hay un solo camino. Si saliera menos de lo que entra, la carga se acumularía dentro del LED sin límite."),
P("Quién decide cuánta corriente circula","Una fuente dice “5 V, 3 A” en la etiqueta. Le conectás un LED con su resistencia. ¿Le mete 3 A?","No. La etiqueta dice que la fuente **mantiene** 5 V y que **puede llegar** a entregar 3 A. Cuánto circula lo decide el circuito conectado: acá, unos 10 mA.\n\nUsar una fuente con más amperios de los necesarios es seguro. Usar una con más **voltios** no."),
R("La fuente entrega lo que se le pida hasta 1 A; a partir de ahí se protege y se apaga.","Cada fuente tiene su propio límite y su forma de reaccionar: algunas bajan el voltaje, otras se cortan, y una batería de litio sin protección puede entregar decenas de amperios y prenderse fuego. Para aprender, usá un puerto USB o una fuente con limitación de corriente."),
Y(0,`Cada componente tiene un máximo. Un pin del ESP32-S3 conviene mantenerlo por debajo de los 20 mA. Un altavoz pide cientos. Por eso habrá etapas dedicadas a entregar corriente, separadas de las que deciden qué suena.`)],
ev:[N("Por un cable pasan 0,0044 A. ¿Cuántos miliamperios son?",4.4,"mA","Multiplicás por 1000: 4,4 mA.",.01),O("Una fuente de 5 V y 3 A alimenta algo que pide 0,5 A. ¿Qué ocurre?",["Entrega 0,5 A","Entrega 3 A y lo quema","Baja a 0,8 V"],0,"El consumo lo fija la carga; los 3 A son la capacidad máxima.")]};

LEC[4]={steps:[
T("Un freno medible",`La **[[resistencia]]** es la oposición que presenta un material al paso de corriente. Se mide en **ohmios (Ω)**: 1 kΩ son 1000 Ω, 1 MΩ es un millón.

Los electrones en movimiento chocan con los átomos y les ceden energía. El material se calienta. Un cable grueso y corto de cobre tiene milésimas de ohmio; una película de carbón puede tener miles.

La misma palabra nombra dos cosas: la **propiedad** y el **componente** que se fabrica con un valor conocido.`),
E("ohm","Movela y mirá la corriente",`El voltaje entre las patas está fijo. Subí la resistencia de 1 kΩ a 2 kΩ: la corriente baja a la mitad. Bajala a 100 Ω: se multiplica por diez.

La **potencia** indica cuánta energía se transforma cada segundo. En una resistencia termina como calor. Un vatio (W) equivale a un julio por segundo.

{{P = V × I = I² × R = V² ÷ R}}

Las dos últimas expresiones valen para una resistencia óhmica. Usá la tensión entre sus propias patas. Por ejemplo, 3,3 V sobre 1 kΩ producen 3,3 mA y unos 11 mW.`),
Q("Con la fuente fija, cambiás una resistencia de 1 kΩ por una de 10 kΩ. ¿Qué pasa con la corriente?",["Baja a la décima parte","Sube diez veces","No cambia, porque la fuente es la misma"],0,"A igual voltaje, corriente y resistencia son inversamente proporcionales."),
T("Resistencia y voltaje no son rivales",`Es frecuente oír que una resistencia “baja el voltaje”. Es una verdad a medias que confunde.

Entre sus patas aparece un voltaje **solo si pasa corriente**, y proporcional a ella. Si no circula nada, no hay caída: los dos extremos quedan al mismo nivel, por más ohmios que tenga.

Guardate esta idea. Explica por qué un botón con una resistencia a 3,3 V entrega 3,3 V completos cuando nadie consume.`),
P("Qué pasa si la resistencia vale cero","Llevás R hasta casi 0 Ω con 3,3 V aplicados. ¿Qué limita la corriente?","Solo la fuente y los cables. Es un **[[cortocircuito]]**: la corriente sube al máximo que la fuente pueda dar, y todo ese calor se libera en cables y en la propia fuente.\n\nLa resistencia es, ante todo, el componente que te protege de eso."),
R("Las resistencias mantienen su valor exacto a cualquier temperatura y corriente. El simulador avisa cuando una supera 0,25 W.","Vienen con tolerancia: una de 330 Ω al 5 % puede medir entre 314 y 347 Ω. Las comunes de agujero pasante aguantan 0,25 W; por encima se oscurecen, cambian de valor y se queman."),
Y(1,`Resistencias por todas partes: limitan los LED del panel, marcan el ritmo del oscilador, definen el corte del filtro y mezclan canales. Es el componente que más vas a usar.`)],
ev:[O("Una resistencia de 10 kΩ tiene un extremo a 3,3 V y el otro sin conectar a nada. ¿Cuánto mide el extremo suelto respecto de GND?",["3,3 V","0 V","1,65 V"],0,"Sin corriente no hay caída. Ambos extremos están a 3,3 V. (Un multímetro real, con 10 MΩ de entrada, leería apenas menos.)"),O("¿En qué se convierte la energía que se pierde en una resistencia?",["En calor","En voltaje","En electrones"],0,"Disipa potencia: P = V × I.")]};

LEC[5]={steps:[
T("Una cuenta que vas a hacer mil veces",`La **[[ley de Ohm]]** une las tres magnitudes:

{{V = I × R}}

De ahí salen las otras dos: **I = V ÷ R** y **R = V ÷ I**.

La V de la fórmula es la diferencia **entre las dos patas de esa resistencia**. No la de la fuente, salvo que esté conectada directamente a ella. Es el error número uno al empezar.`),
E("ohm","Predecí antes de mover",`Poné V en 3,3 y calculá mentalmente la corriente para 1 kΩ, 3,3 kΩ y 10 kΩ. Después comprobalo.

Un atajo: **voltios divididos por kiloohmios da miliamperios**. 3,3 V ÷ 1 kΩ = 3,3 mA.`),
T("Elegir la resistencia de un LED",`Un caso real, paso a paso. Fuente de 3,3 V, LED rojo que se queda con unos 1,8 V, y querés 4 mA.

1. Voltaje que sobra para la resistencia: 3,3 − 1,8 = **1,5 V**.
2. R = V ÷ I = 1,5 V ÷ 0,004 A = **375 Ω**.
3. Los valores se fabrican en una serie normalizada. Los cercanos son 330 y 390 Ω. Con 330 Ω pasan 4,5 mA: bien.
4. Potencia: 1,5 V × 0,0045 A = **6,8 mW**, muy lejos de los 250 mW que aguanta.`),
{k:"q",t:"Hacé la cuenta",...N("LED azul que cae 3 V, fuente de 5 V, querés 5 mA. ¿Qué resistencia?",400,"Ω","5 − 3 = 2 V para la resistencia. 2 V ÷ 0,005 A = 400 Ω. Comprarías una de 390 Ω.",.03)},
P("Dónde NO se aplica","Medís 1,84 V en un LED con 4,4 mA. Según Ohm, “R = 418 Ω”. Duplicás la corriente a 8,8 mA. ¿El voltaje se va a 3,7 V?","No, sube apenas a unos 1,88 V. Un LED no es una resistencia: su voltaje casi no cambia con la corriente. La ley de Ohm describe materiales **óhmicos**.\n\nAplicala a las resistencias del circuito, y a los demás componentes con sus propias reglas."),
Y(1,`Con esta fórmula vas a elegir las resistencias de los LED del panel, calcular cuánto carga un potenciómetro a la fuente y entender por qué una salida de chip no puede mover un altavoz de 8 Ω: 3,3 ÷ 8 serían más de 400 mA.`)],
ev:[N("Por una resistencia de 4,7 kΩ pasan 0,5 mA. ¿Qué voltaje hay entre sus patas?",2.35,"V","0,0005 × 4700 = 2,35 V.",.02),N("Un altavoz de 8 Ω directo a 3,3 V: ¿cuántos miliamperios pediría?",412.5,"mA","3,3 ÷ 8 = 0,41 A, unas veinte veces lo que tolera un pin.",.03),O("LED y resistencia en serie con 3,3 V. Para calcular la corriente usás en la fórmula…",["El voltaje entre las patas de la resistencia","Los 3,3 V completos","El voltaje del LED"],0,"Ohm se aplica a la resistencia con su propio voltaje.")]};

LEC[6]={steps:[
T("Elegir dónde está el cero",`El voltaje se mide entre dos puntos. Para no aclarar siempre cuáles, elegimos un nodo y lo llamamos **0 V**. Ese nodo es **masa** o **[[GND]]** (de *ground*).

Es una decisión, como fijar el nivel del mar para medir alturas. Por costumbre se elige el polo negativo de la fuente, que además es el camino por el que vuelve la corriente de todo el circuito.`),
I("masa","Cambiá la referencia",`La pila y las resistencias no se tocan. Solo muevo el símbolo de GND.

Los números cambian; incluso aparecen voltajes **negativos**. Pero mirá los puntos amarillos: la corriente es idéntica. El circuito no se entera de qué punto llamás cero.`),
T("Los tres malentendidos",`- **“GND absorbe la electricidad.”** No. La corriente que entra a GND sigue su camino hasta el polo negativo de la fuente.
- **“GND es la tierra de la casa.”** A veces están conectadas, pero son cosas distintas. Un circuito a pilas tiene GND y no toca la tierra.
- **“Todos los GND ya están unidos.”** Solo si vos los uniste. En la protoboard, el carril azul de arriba y el de abajo están separados.`),
Q("Dos placas con fuentes distintas se mandan una señal por un cable. ¿Qué más hay que conectar?",["Sus GND, para que ambas midan desde el mismo cero","Sus 3,3 V, para sumarlos","Nada, alcanza con la señal"],0,"Si no comparten referencia, “3,3 V” de una no significa nada para la otra. Y nunca se unen las salidas positivas de dos fuentes sin un diseño que lo permita."),
R("GND es perfecto: todo punto conectado a él está exactamente a 0 V.","Los cables de masa tienen resistencia. Si por el mismo cable vuelven los 900 mA de una Raspberry Pi y la señal de audio, los milivoltios que caen en él se suman al sonido como zumbido. En la lección 56 vas a diseñar los retornos para evitarlo."),
Y(4,`ESP32-S3, Raspberry Pi y etapa de audio van a compartir masa. Es lo primero que se conecta y lo último que se desconecta. En audio, cómo se une importa tanto como que esté unida.`)],
ev:[O("Un punto mide −1,65 V. ¿Qué significa?",["Está 1,65 V por debajo del nodo elegido como GND","Hay un error de medición","La corriente es negativa"],0,"Los voltajes negativos son normales: solo dicen de qué lado de la referencia está el punto."),O("Si cambiás qué nodo llamás GND sin tocar los cables…",["Cambian los números, no el circuito","Cambia la corriente","Se produce un cortocircuito"],0,"Es una elección de medida.")]};

LEC[7]={steps:[
T("Un solo camino",`Dos componentes están en **[[serie]]** cuando toda la corriente que sale de uno está obligada a entrar en el otro. Entre ambos no hay ninguna bifurcación.

De ahí salen dos reglas:

- **La corriente es la misma** en todos.
- **Los voltajes se suman** y dan el total de la fuente.

Y una consecuencia: si se abre en cualquier punto, se corta todo.`),
E("serie","Repartir el voltaje",`Dos resistencias en serie. La corriente es una sola; el voltaje se reparte.

Poné R1 y R2 iguales: mitad y mitad. Subí R2: se queda con más. **Se lleva más voltaje la que más resistencia tiene**, porque la corriente es la misma en ambas y V = I × R.`),
T("Sumar resistencias",`Vistas desde la fuente, dos resistencias en serie equivalen a una sola:

{{R total = R1 + R2}}

Con 1 kΩ y 2,2 kΩ son 3,2 kΩ. La corriente es 3,3 V ÷ 3,2 kΩ = 1,03 mA. En R1 caen 1,03 V y en R2, 2,27 V. Sumados: 3,3 V.

A esta ley, que las caídas de un lazo suman exactamente lo que da la fuente, se la llama **[[ley de voltajes de Kirchhoff]]**.`),
{k:"q",t:"Hacé la cuenta",...N("4,7 kΩ en serie con 4,7 kΩ, alimentadas con 3,3 V. ¿Cuántos miliamperios circulan?",.351,"mA","9,4 kΩ en total. 3,3 ÷ 9,4 = 0,351 mA.",.03)},
P("Cambiar el orden","Resistencia y LED en serie. Los intercambiás: ahora el LED está del lado de 3,3 V y la resistencia del lado de GND. ¿Se quema el LED por recibir los 3,3 V “sin protección”?","No. La corriente es la misma en todo el lazo, y la limita la resistencia esté donde esté. Lo que cambia es el voltaje del punto medio respecto de GND: antes 1,84 V, ahora 1,46 V.\n\nPensar que el componente “de adelante” recibe la corriente primero es una intuición falsa muy común."),
Y(2,`El pitch se regula con una resistencia fija **en serie** con un potenciómetro: la fija garantiza un mínimo y el potenciómetro suma el resto. Igual con el cutoff.`)],
ev:[O("Tres componentes en serie. ¿Qué tienen en común?",["La corriente","El voltaje","La resistencia"],0,"Un solo camino, una sola corriente."),O("Dos componentes están dibujados uno al lado del otro. ¿Están en serie?",["Hay que ver si la corriente de uno pasa obligada por el otro","Sí, siempre","Solo si están en la misma fila"],0,"La posición en el dibujo no decide nada: deciden los nodos.")]};

LEC[8]={steps:[
T("Caminos entre los mismos dos puntos",`Dos ramas están en **[[paralelo]]** cuando comparten los dos nodos de sus extremos: empiezan en el mismo punto y terminan en el mismo punto.

- **El voltaje es el mismo** en todas.
- **Las corrientes se suman.** Lo que entra a un nodo tiene que salir: es la [[ley de corrientes de Kirchhoff]].
- Cada rama es independiente: abrir una no afecta a las demás (si la fuente aguanta).`),
E("paralelo","Dos LED independientes",`Abrí el interruptor de la rama roja: la verde sigue igual. Cambiá una resistencia: solo cambia su rama.

Mirá los números: la fuente entrega la suma.`),
T("Más caminos, menos resistencia",`Agregar una rama en paralelo **baja** la resistencia total, aunque suene raro: estás sumando otra puerta de salida.

{{R total = (R1 × R2) ÷ (R1 + R2)}}

Dos iguales dan la mitad: 10 kΩ con 10 kΩ son 5 kΩ. Si una es mucho menor, manda ella: 1 kΩ con 100 kΩ son 990 Ω.

El resultado siempre es menor que la más chica de las dos. Sirve para detectar errores de cuenta.`),
{k:"q",t:"Hacé la cuenta",...N("¿Cuánto dan 10 kΩ y 2,5 kΩ en paralelo? Respondé en kiloohmios.",2,"kΩ","(10 × 2,5) ÷ 12,5 = 2 kΩ. Menor que 2,5, como debe ser.",.02)},
E("mixto","Serie y paralelo a la vez",`En los circuitos reales aparecen mezclados. Se resuelven **de adentro hacia afuera**:

1. R2 y R3 comparten sus dos nodos: están en paralelo. Reemplazalas por su equivalente.
2. Ese equivalente queda en serie con R1. Sumalos.
3. Con el total sacás la corriente de la fuente, y con ella el voltaje del nodo del medio.
4. Ese voltaje, dividido por R2 y por R3, da lo que pasa por cada una.

Bajá R3 y mirá: el nodo del medio **se hunde**, aunque no tocaste R1 ni R2. Es lo mismo que le pasa a una señal cuando le conectás algo que pide demasiada corriente.`),
Q("En ese circuito desconectás R3. ¿Qué le pasa a la corriente que pasa por R2?",["Aumenta un poco","No cambia, son ramas independientes","Se corta"],0,"Sin R3 baja la corriente total, cae menos voltaje en R1 y el nodo del medio sube. Las ramas son independientes solo cuando la fuente está conectada **directamente** a ellas, sin una R1 en el camino."),
P("Una sola resistencia para dos LED","Para ahorrar, ponés un LED rojo y uno verde en paralelo y una única resistencia para los dos. ¿Encienden los dos?","El rojo sí, el verde casi nada. Al estar en paralelo comparten voltaje, y el rojo se planta en unos 1,8 V; el verde necesita cerca de 2,1 V para conducir en serio. En la simulación, el verde recibe más de cien veces menos corriente.\n\nCada LED lleva su resistencia. Lo vas a montar en la protoboard en la lección 12."),
Y(4,`Todos los chips del instrumento se alimentan **en paralelo**: los mismos 3,3 V y GND para cada uno. Por eso la fuente debe poder con la suma de consumos.`)],
ev:[O("Tenés un LED encendido y agregás otro en paralelo con su propia resistencia. ¿El primero pierde brillo?",["No, si la fuente mantiene el voltaje","Sí, la mitad","Se apaga"],0,"Cada rama ve los mismos 3,3 V. Aumenta el total que entrega la fuente."),O("Conectás el multímetro para medir voltaje. ¿Cómo queda respecto del componente?",["En paralelo","En serie","Da lo mismo"],0,"Comparte sus dos nodos. Es la próxima gran idea.")]};
