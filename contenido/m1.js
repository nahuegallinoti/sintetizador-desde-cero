"use strict";
/* Módulo 1: Fundamentos. Regla del módulo: ningún paso usa una palabra que no se haya explicado antes (lo controla tests/orden.test.js) */
LEC[1]={steps:[
T("Una pila, una lamparita y dos cables",`Empezamos por algo que se puede armar en una mesa. Unís un extremo de la pila con una punta de la lamparita, y la otra punta de la lamparita con el otro extremo de la pila. Se enciende. Soltás cualquiera de los dos cables y se apaga.

Los extremos de la pila se llaman **polos**: uno viene marcado con **+** y el otro con **−**.

Este tema contesta tres preguntas sobre esa escena:

1. ¿Qué es lo que se mueve por los cables?
2. ¿Qué hace la pila?
3. ¿Por qué hacen falta **dos** cables y no alcanza con uno?`,()=>FIG.linterna()),
T("Lo que se mueve: electrones",`Todo está hecho de **átomos**. Cada átomo tiene un centro pesado y, alrededor, partículas muchísimo más livianas: los **electrones**.

Los electrones tienen **[[carga]]**, una propiedad de la materia que viene en dos tipos. A uno se lo llama negativo (−) y al otro positivo (+). Los electrones son negativos; el centro del átomo es positivo. Dos cargas de signo opuesto se atraen, y dos del mismo signo se rechazan.

En el cobre, cada átomo deja suelto algún electrón, que anda libre entre los demás átomos. Un material así es un **[[conductor]]**: tiene electrones que se pueden mover. En el plástico que recubre el cable, los electrones están atados a su átomo. Eso es un **[[aislante]]**.

**Un cable no es un caño vacío que la pila llena. Ya está lleno de electrones, aunque no esté conectado a nada.**`),
T("Qué hace la pila: empujar",`Adentro de la pila hay sustancias que reaccionan entre sí. Esa reacción mantiene electrones de más en el polo − y electrones de menos en el polo +.

Con eso alcanza para mover los del cable: el polo − los rechaza y el polo + los atrae. La pila **empuja**.

Funciona como la bomba de una fuente de plaza. La bomba no fabrica agua: hace girar siempre la misma. La pila tampoco fabrica electrones.

Lo que sí gasta es **energía**, que es la capacidad de producir un cambio: mover algo, calentarlo, iluminarlo. Estaba guardada en esas sustancias. Cuando se agotan decimos que la pila “se gastó”: no le faltan electrones, le falta energía para empujarlos.`),
I("electrones","Mirá adentro del cable",`Este es un pedacito del cable, muy ampliado. Arranca con el circuito **abierto**: el camino está cortado en algún lado. Los electrones se agitan, pero no van a ninguna parte.

1. Pasá a **cerrado**, o sea, un camino que da toda la vuelta sin cortes. Además de agitarse, ahora avanzan todos hacia el polo +.
2. Aumentá la fuerza de la pila: avanzan más rápido.
3. Volvé a abrirlo. Los electrones siguen ahí, pero dejan de avanzar.`,{modo:1}),
E("lampara","El mismo circuito, dibujado",`Un recorrido cerrado por donde pueden circular los electrones se llama **[[circuito]]**. Cada pieza que lo forma es un **componente**, y para no dibujarlas como son, cada una tiene un símbolo:

- **Pila**: dos rayas. La larga es el polo + y la corta, el −.
- **Interruptor**: dos contactos que se juntan o se separan. Es la forma cómoda de cortar el camino.
- **Lamparita**: un círculo con una cruz.
- **Cable**: una línea.

Tocá el interruptor para cerrarlo. Los puntos celestes son los electrones: salen del polo −, atraviesan todo y vuelven por el polo +.`),
Q("Cerrás el interruptor y la lamparita se enciende. ¿De dónde salieron los electrones que la atraviesan?",["Ya estaban en los cables y en la lamparita; la pila los puso en movimiento","La pila los fabrica y se van gastando","Aparecen en el interruptor al juntarse los contactos"],0,"El cable ya estaba lleno de electrones. La pila es la bomba, no el tanque.","¿De dónde salen los electrones?"),
P("¿Y si cortás solo el cable de vuelta?",`Es el mismo circuito, pero ahora el corte está en el cable de abajo. El de arriba sigue entero y unido a la pila.

Decidí qué va a hacer la lamparita. Después tocá el corte y comprobalo.`,`Se apaga, igual que cuando cortabas arriba. Da lo mismo el lugar.

Los electrones avanzan en fila, uno detrás de otro, por un cable que ya está lleno. Si los de adelante no tienen adónde ir, se frena toda la fila.

Esa es la respuesta a la tercera pregunta: hacen falta dos cables porque el camino tiene que salir de la pila **y volver** a ella.`,"lampara_vuelta"),
R("La lamparita se enciende en el mismo instante en que cerrás el interruptor, y los cables no estorban el paso.","El empuje recorre el cable rapidísimo, pero no de forma instantánea: tarda unas milmillonésimas de segundo por metro. Los cables también estorban un poquito. En los circuitos que vas a armar no se nota ninguna de las dos cosas."),
Y(-1,`Este es el mapa del instrumento que vas a construir. **Todavía no tenés que entender las cajas**: cada una tiene su módulo más adelante, y este dibujo va a aparecer al final de cada tema para mostrarte dónde se usa lo que aprendiste.

Lo de hoy vale para todas: cada caja va a necesitar un cable de ida y uno de vuelta a la fuente.`)],
ev:[O("¿Qué hace una pila en un circuito?",["Empuja a los electrones que ya están en los cables","Crea electrones nuevos","Guarda electrones y los va soltando de a poco"],0,"Es una bomba: pone en movimiento lo que ya estaba. Lo que gasta es energía."),O("Unís una lamparita y una pila con un solo cable. ¿Enciende?",["No, falta el camino de vuelta","Sí, pero muy poco","Sí, si el cable es corto"],0,"Con un solo cable el recorrido no se cierra. No importa el largo.")]};

LEC[2]={steps:[
T("Cuánto empuja una fuente",`Con una pila más fuerte, los electrones avanzaban más rápido. El **[[voltaje]]** le pone número a esa fuerza: dice cuánto empuja. Se mide en **voltios (V)**.

| Fuente | Voltaje |
| Pila AA | 1,5 V |
| Cargador USB | 5 V |
| Batería de auto | 12 V |
| Enchufe de la pared | 230 V: puede matarte, no se toca |

Llamamos **fuente** a cualquier cosa que empuje: una pila, un cargador, una batería. En los ejemplos del curso la fuente casi siempre va a ser de **3,3 V**, porque con ese valor funciona casi todo tu instrumento.`),
T("Siempre entre dos puntos",`Una pila AA no tiene 1,5 V “en” un lugar. Tiene 1,5 V **entre** su polo + y su polo −. El voltaje siempre compara dos puntos.

Con la altura pasa igual. “Está a 3 metros” no dice nada hasta que aclarás desde dónde: ¿desde el piso, o desde el nivel del mar? Lo que importa es la diferencia.

El dibujo lo muestra como dos escalones. El polo + está 3,3 V más arriba que el polo −. Es una comparación de niveles: no indica para dónde se mueve nada.`,()=>FIG.desnivel()),
T("Más voltaje, más energía",`¿Qué quiere decir, en concreto, que una fuente empuje “más”? Que le da más energía a la carga que mueve.

{{1 voltio = 1 julio por cada culombio}}

El **julio (J)** mide energía: levantar una manzana un metro cuesta alrededor de un julio. El **culombio (C)** mide carga: hacen falta unos 6 trillones de electrones para juntar uno.

Entonces, con una fuente de 3,3 V, cada culombio que da la vuelta recibe 3,3 julios de la fuente y los entrega en el camino. En la lamparita salen como luz y calor.

No memorices los números. Quedate con esto: **la carga da la vuelta y no se gasta; lo que se entrega es energía.**`),
E("niveles","El voltaje de cada cable",`Es el circuito del tema 1, ahora con números y con dos novedades.

**El color de un cable indica su voltaje**: rojo es el más alto y azul es cero.

**El símbolo de las tres rayitas** marca el punto que elegimos como cero para comparar a los demás. Por ahora tomalo como “el piso”; el tema 6 es sobre eso.

Mirá los números con el interruptor cerrado:

- El cable de arriba está todo a 3,3 V, de punta a punta.
- El cable de abajo está todo a 0 V.
- El salto de 3,3 a 0 ocurre **dentro de la lamparita**, que es donde se entrega la energía. A ese salto se lo llama **caída** de voltaje.`),
T("Nodo: todo lo que está unido por cable",`Si un cable está al mismo voltaje de punta a punta, da igual dónde lo toques. Por eso conviene pensarlo como una sola cosa.

Un **[[nodo]]** es el conjunto de todos los puntos unidos directamente por conductores. Todo el nodo está al mismo voltaje, tenga la forma que tenga y por más vueltas que dé.

Si programás, pensalo como una variable compartida: varios componentes conectados al mismo valor.

El circuito anterior, con el interruptor cerrado, tiene dos nodos: el rojo y el azul.`),
Q("El cable rojo de arriba está a 3,3 V. ¿Cuánto voltaje hay entre una punta y la otra de ese mismo cable?",["0 V","3,3 V","1,65 V"],0,"Las dos puntas son el mismo nodo: están al mismo nivel, y entre dos puntos del mismo nivel no hay diferencia. Los 3,3 V son respecto del cable de abajo.","De una punta a la otra del cable"),
E("dos_lamparas","Dos lamparitas se reparten el voltaje",`Agregamos una segunda lamparita, igual a la primera, en el mismo camino. Aparece un tercer nodo: el cablecito que las une. Mirá a cuánto está.

Está a 1,65 V, justo la mitad. Cada lamparita se queda con 1,65 V, y las dos caídas suman los 3,3 V de la fuente.

Subí la fuente a 5 V: ahora son 2,5 y 2,5. **Las caídas de un recorrido siempre suman lo que da la fuente**, porque toda la energía que recibe la carga se entrega antes de volver.

Por eso cada una brilla menos que una sola.`),
P("¿Dónde quedan los 3,3 V si abrís el interruptor?",`La lamparita se apaga porque el camino está cortado. Pero la fuente no se enteró: sigue teniendo 3,3 V entre sus polos.

Entonces, ¿entre qué dos puntos del circuito están esos 3,3 V? Pensalo, abrí el interruptor y mirá los números de abajo.`,`En el corte, entre los dos contactos del interruptor. De un lado hay 3,3 V y del otro, 0 V.

Las dos puntas de la lamparita quedaron a 0 V. Entre ellas no hay diferencia, así que no recibe energía.

**Puede haber voltaje sin que circule nada**: es como el agua haciendo presión contra una canilla cerrada. Por eso un enchufe vacío es peligroso aunque no haya nada conectado.`,"niveles"),
Y(-1,`En tu instrumento vas a manejar tres niveles: **5 V**, lo que da un cargador USB; **3,3 V**, lo que usa casi toda su electrónica; y unas **décimas de voltio**, que es lo que mide el sonido cuando viaja por un cable.

El sonido va a ser justamente eso: un voltaje que sube y baja cientos de veces por segundo.`)],
ev:[N("Dos lamparitas distintas en el mismo camino, con una fuente de 5 V. Una se queda con 2 V. ¿Cuántos voltios tiene la otra?",3,"V","5 − 2 = 3 V. Las caídas de un recorrido suman lo que da la fuente, aunque no se repartan por igual.",.02),O("¿Puede haber voltaje sin que circule nada?",["Sí: una pila sin conectar tiene voltaje entre sus polos","No, siempre van juntos","Solo si la pila es nueva"],0,"La fuente empuja aunque el camino esté cortado."),O("“Este cable está a 3,3 V.” ¿Qué le falta a la frase?",["Respecto de qué otro punto","Cuántos electrones tiene","Nada, está completa"],0,"El voltaje compara dos puntos. Cuando se nombra uno solo, el otro es el que elegimos como cero.")]};

LEC[3]={steps:[
T("Cuánta carga pasa por segundo",`La **[[corriente]]** es la cantidad de carga que pasa por un punto del circuito en cada segundo. Se mide en **amperios (A)**.

{{1 amperio = 1 culombio por segundo}}

El culombio es la unidad de carga del tema 2. Imaginá que te parás al lado del cable y contás los electrones que pasan: eso es la corriente.

Un amperio es mucho para nosotros. Vas a trabajar con **miliamperios**: 1 mA = 0,001 A. Una lamparita de linterna usa unos 200 mA. Los circuitos que deciden qué nota suena, menos de 1 mA. Para lo todavía más chico está el **microamperio**: 1 µA = 0,001 mA.`),
I("electrones","Voltaje y corriente no son lo mismo",`Es el cable del tema 1, ahora con las dos medidas a la vista.

1. Con el circuito cerrado, subí el voltaje. La corriente sube con él: más empuje, más carga por segundo.
2. Llevalo a 0 V. Sin empuje, no hay corriente.
3. Volvé a 3,3 V y **abrí** el circuito. El voltaje sigue ahí y la corriente cae a cero.

El voltaje es la causa y la corriente es el efecto, siempre que haya un camino.`,{modo:2}),
E("lampara_i","Es la misma en todo el recorrido",`Tocá el cable de arriba, después la lamparita, después el cable de abajo. Leé la corriente de cada uno.

Es la misma en los tres. **La corriente no se gasta.** La lamparita no se “come” electrones: los que entran por una punta salen por la otra. Lo que se quedó en ella es la energía, como viste en el tema 2.`),
E("lampara_sentido","Hacia dónde se dibuja",`Los electrones salen del polo − y vuelven por el +. Lo viste en el tema 1.

Pero quienes estudiaron esto primero no sabían que existían los electrones. Tuvieron que elegir un sentido y eligieron al revés: **del + al −**. Cuando se descubrió, todos los libros ya estaban escritos.

Ese sentido acordado se llama **[[corriente convencional]]**, y es el que usan todos los esquemas del mundo. Las cuentas dan igual con cualquiera de los dos.

Probá los dos botones. **De acá en adelante los puntos van a ser amarillos y a mostrar la corriente convencional.**`),
T("Continua y alterna",`Una pila empuja siempre hacia el mismo lado. Su corriente es **[[corriente continua|continua]]**, abreviada DC por *direct current*. Con ella se alimenta todo circuito electrónico.

En la **[[corriente alterna|alterna]]**, abreviada AC, el sentido se invierte una y otra vez. La del enchufe hace 50 idas y vueltas por segundo en Europa y en buena parte de Sudamérica, y 60 en Norteamérica.

**El sonido también es alterna.** Un parlante mueve el aire yendo hacia adelante y hacia atrás, y para eso la corriente que recibe tiene que ir y venir, cientos o miles de veces por segundo.

En tu instrumento conviven las dos: continua para dar energía y alterna para llevar la música.`,()=>FIG.dcac()),
Q("Dos lamparitas en el mismo camino, una detrás de la otra. Por la primera pasan 50 mA. ¿Cuánto pasa por la segunda?",["50 mA","Menos, porque la primera gastó una parte","25 mA, se reparten la mitad"],0,"Hay un solo camino, así que todo lo que sale de la primera entra en la segunda. Lo que se reparten es el voltaje, no la corriente.","¿Cuánto llega a la segunda?"),
P("¿Un cargador de 3 A le mete 3 A a cualquier cosa?","En la etiqueta de un cargador dice “5 V, 3 A”. Le conectás una lamparita que, con 5 V, deja pasar 150 mA. ¿Recibe 3 A y se quema?",`No, recibe 150 mA. La etiqueta dice dos cosas distintas: que el cargador **mantiene** 5 V, y que **puede llegar** a entregar 3 A si algo se los pide.

Cuánta corriente circula lo decide lo que conectás.

Con los voltios es al revés. Un cargador de 12 V en lugar de uno de 5 V sí la puede quemar, porque más empuje mueve más corriente: lo viste recién al subir el voltaje.`),
R("La fuente entrega lo que se le pida hasta 1 A. Si le piden más, se protege y se apaga.","Cada fuente reacciona a su manera cuando le piden de más: algunas bajan el voltaje, otras se cortan. Una batería de litio suelta puede entregar decenas de amperios y prenderse fuego. Para aprender, usá un cargador USB: 5 V no te hacen daño y se corta solo."),
Y(4,`Cada parte del instrumento necesita una cantidad distinta de corriente. Las que deciden qué nota suena usan menos de 1 mA. Un parlante pide cientos. Por eso la última caja del mapa existe solo para eso: tomar un sonido débil y darle la corriente que hace falta para mover un parlante.`)],
ev:[N("Por un cable pasan 0,0044 A. ¿Cuántos miliamperios son?",4.4,"mA","Multiplicás por 1000: 4,4 mA.",.01),O("Una fuente de 5 V y 3 A alimenta algo que pide 0,5 A. ¿Qué ocurre?",["Entrega 0,5 A","Entrega 3 A y lo quema","Baja el voltaje hasta que coincidan"],0,"El consumo lo fija lo que conectás; los 3 A son el máximo que puede dar."),O("En un esquema, los puntos amarillos van del + al −. ¿Y los electrones?",["Van al revés, del − al +","Van igual, del + al −","No se mueven"],0,"El esquema usa la corriente convencional. Los electrones van en sentido contrario y las cuentas dan lo mismo.")]};

LEC[4]={steps:[
T("Cuánto frena cada cosa",`Con los mismos 5 V, una lamparita deja pasar 150 mA y otra cosa deja pasar más, o menos. La razón es que cada material **frena** a los electrones en distinta medida. Al avanzar chocan con los átomos, les ceden energía y el material se calienta. El alambre de la lamparita es tan fino que se pone al rojo: por eso alumbra. Un cable de cobre casi no frena.

Esa oposición es la **[[resistencia]]**. Se mide en **ohmios (Ω)**. Para valores grandes se usa el kiloohmio, 1 kΩ = 1000 Ω, y el megaohmio, 1 MΩ = 1 000 000 Ω.

La misma palabra nombra también a un componente: una pieza que se fabrica para frenar una cantidad conocida. A sus dos alambres se los llama **patas**. No tiene lado: da igual cómo la conectes.`,()=>FIG.resistor()),
E("freno","Una resistencia en el camino",`Ponemos una resistencia en el camino de la lamparita. El rectángulo es su símbolo.

Movela hacia el máximo: la corriente baja y la lamparita se apaga de a poco. Llevala a 1 Ω: es casi como si no estuviera.

Tocá la lamparita y después la resistencia. La corriente es la misma en las dos, como en el tema 3. La resistencia no le roba electrones a la lamparita: **frena a todo el recorrido a la vez**.`),
E("ohm_r","El doble de freno, la mitad de corriente",`Sacamos la lamparita para que la relación quede limpia. Los 3,3 V completos están entre las patas de la resistencia.

- Con 1 kΩ pasan 3,3 mA.
- Llevala a 2 kΩ: pasan 1,65 mA, la mitad.
- Llevala a 10 kΩ: pasan 0,33 mA, la décima parte.

Lo que multiplicás en ohmios lo dividís en corriente. En el próximo tema eso se convierte en una fórmula.`),
Q("Con la misma fuente, cambiás una resistencia de 10 kΩ por una de 1 kΩ. ¿Qué pasa con la corriente?",["Es diez veces mayor","Es diez veces menor","No cambia, porque la fuente es la misma"],0,"Diez veces menos freno, diez veces más corriente. El voltaje no cambió; lo que cambió es cuánto se opone el camino.","Diez veces menos freno"),
T("Potencia: cuánta energía por segundo",`Ya tenés las dos piezas para saber cuánto se calienta algo:

- El voltaje es la energía que entrega cada culombio (tema 2).
- La corriente es la cantidad de culombios por segundo (tema 3).

Si las multiplicás, te queda la energía que se entrega **por segundo**. Eso es la **potencia**, y se mide en **vatios (W)**.

{{P = V × I}}

Un vatio es un julio por segundo. En la pantalla anterior, 3,3 V × 0,0033 A = 0,011 W, o sea 11 mW (milivatios).

En una resistencia toda esa energía sale como calor. Las más comunes aguantan **0,25 W**. Si las pasás de ahí se oscurecen y se queman.`),
{k:"q",t:"¿Cuánto calienta?",...N("Una resistencia tiene 5 V entre sus patas y pasan 20 mA. ¿Cuántos milivatios convierte en calor?",100,"mW","5 V × 0,02 A = 0,1 W = 100 mW. Aguanta 250, así que trabaja tranquila.",.02)},
T("Sin corriente, no hay caída",`Vas a oír que una resistencia “baja el voltaje”. Es verdad a medias, y la otra mitad confunde.

La caída entre sus patas es la energía que cada carga le deja al pasar. **Si no pasa nada, no deja nada**: las dos patas están al mismo voltaje, por más ohmios que tenga.

Ya lo viste con la lamparita del tema 2. Al abrir el interruptor quedó con 0 V entre sus puntas, aunque la fuente siguiera empujando.

Así que una resistencia no resta una cantidad fija de voltios: la caída depende de cuánta corriente la atraviesa.`),
P("¿Qué pasa si no hay nada que frene?","Unís los dos polos de una pila con un cable, sin lamparita ni resistencia en el medio. El camino está cerrado. ¿Qué limita la corriente?",`Casi nada. El cable tiene milésimas de ohmio, así que pasa toda la corriente que la fuente pueda dar. Eso es un **[[cortocircuito]]**.

Toda esa energía sale como calor en el cable y en la propia fuente: el cable quema, y una batería de litio puede prenderse fuego.

Es la razón más importante para poner resistencias: que siempre haya algo en el camino que limite la corriente.`),
R("La resistencia vale exactamente lo que dice, siempre. El simulador te avisa si alguna supera los 0,25 W.","La fabricación no es exacta. Una de 330 Ω con **[[tolerancia]]** del 5 % puede medir cualquier valor entre 314 y 347 Ω. Para casi todo lo que vas a armar, da igual."),
Y(1,`La resistencia es el componente que más vas a repetir. En el oscilador va a decidir qué tan rápido sube y baja el voltaje, o sea, qué nota suena. En el filtro (tema 27), cuánto brillo tiene el sonido. En la mezcla (tema 35), cuánto se oye cada canal. Siempre con la misma idea: elegir cuánta corriente dejás pasar.`)],
ev:[O("Una resistencia de 10 kΩ tiene una pata a 3,3 V y la otra suelta, sin conectar a nada. ¿A cuánto está la pata suelta?",["A 3,3 V","A 0 V","A 1,65 V"],0,"No hay camino, no hay corriente y no hay caída: las dos patas están al mismo voltaje."),O("¿Qué pasa con la energía que la carga deja en una resistencia?",["Sale como calor","Se convierte en voltaje","Vuelve a la fuente"],0,"Por eso cada resistencia tiene un límite de potencia.")]};

LEC[5]={steps:[
T("Una fórmula para lo que ya viste",`Moviendo los controles comprobaste dos cosas:

- Más **voltaje**, más corriente (tema 3).
- El doble de **resistencia**, la mitad de corriente (tema 4).

La **[[ley de Ohm]]** junta las dos en una cuenta. V es el voltaje, R la resistencia e I la corriente:

{{I = V ÷ R}}

Si despejás, obtenés las otras dos formas: **V = I × R** y **R = V ÷ I**. Es la misma igualdad escrita según qué dato te falte.

Un cuidado: la V es el voltaje **entre las dos patas de esa resistencia**. Solo coincide con el de la fuente si la resistencia está sola, conectada directamente a ella.`),
E("ohm","Calculá antes de mover",`Poné la fuente en 3,3 V. Calculá la corriente para 1 kΩ, para 3,3 kΩ y para 10 kΩ, y recién después comprobá cada una.

Un atajo que vas a usar siempre: **voltios divididos por kiloohmios dan miliamperios**. 3,3 V ÷ 1 kΩ = 3,3 mA, sin pelear con los ceros.`),
{k:"q",t:"Tu turno",...N("Una resistencia de 2 kΩ tiene 5 V entre sus patas. ¿Cuántos miliamperios pasan?",2.5,"mA","5 V ÷ 2 kΩ = 2,5 mA.",.02)},
T("Elegir una resistencia, paso a paso",`El uso más común es al revés: sabés la corriente que querés y buscás la resistencia. Tenés 3,3 V y querés que pasen 5 mA.

1. **Despejás R.** 3,3 V ÷ 0,005 A = 660 Ω. O con el atajo: 3,3 ÷ 5 = 0,66 kΩ.
2. **Buscás la que existe.** Se fabrican en valores fijos. Cerca de 660 están 560 y 680 Ω.
3. **Rehacés la cuenta con la real.** 3,3 V ÷ 680 Ω = 4,9 mA. Bien.
4. **Revisás el calor.** 3,3 V × 0,0049 A = 16 mW, muy lejos de los 250 que aguanta.

Los cuatro pasos sirven para cualquier resistencia del curso.`),
T("La potencia, con un solo dato medido",`En el tema 4 viste que P = V × I. Con la ley de Ohm podés reemplazar el número que no tengas:

Si sabés el voltaje, cambiás la I por V ÷ R:

{{P = V² ÷ R}}

Si sabés la corriente, cambiás la V por I × R:

{{P = I² × R}}

El cuadrado importa. Una resistencia de 100 Ω con 5 V calienta 25 ÷ 100 = 0,25 W, justo su límite.`),
P("¿Y si le ponés el doble de voltaje?","Esa misma resistencia de 100 Ω trabaja en el límite, 0,25 W, con 5 V. Le ponés 10 V. ¿Calienta el doble?",`Calienta **cuatro** veces más: 10² ÷ 100 = 1 W. Se quema.

Al duplicar el voltaje también se duplica la corriente, y la potencia multiplica las dos cosas: 2 × 2 = 4.

Por eso, ante una fuente más alta, no alcanza con revisar la corriente: hay que rehacer la cuenta del calor.`),
R("Todas las resistencias, y también la lamparita, siguen la ley de Ohm sin desviarse.","Las resistencias la cumplen muy bien. Una lamparita real, no: su alambre frena unas diez veces más caliente que frío. Y hay componentes que directamente tienen otra regla. El primero que vas a conocer es el LED, en el tema 12."),
Y(1,`Con esta cuenta vas a elegir casi todas las resistencias del instrumento.

También explica por qué un parlante necesita su propia etapa. El más común tiene 8 Ω: con 3,3 V pediría 3,3 ÷ 8 = 0,41 A. Son más de 400 mA, y las partes que crean el sonido no pueden dar ni la décima parte.`)],
ev:[N("Por una resistencia de 4,7 kΩ pasan 0,5 mA. ¿Qué voltaje hay entre sus patas?",2.35,"V","V = I × R: 0,5 mA × 4,7 kΩ = 2,35 V.",.02),N("Querés 10 mA con 3,3 V entre las patas. ¿Cuántos ohmios?",330,"Ω","R = V ÷ I: 3,3 ÷ 0,01 = 330 Ω.",.02),O("Una resistencia y una lamparita están en el mismo camino, con una fuente de 3,3 V. Para calcular la corriente a partir de la resistencia, ¿qué voltaje ponés en la fórmula?",["El que hay entre las patas de la resistencia","Los 3,3 V de la fuente","El que hay en la lamparita"],0,"Los 3,3 V se reparten entre las dos. A la resistencia le toca solo su parte.")]};

LEC[6]={steps:[
T("Elegir dónde está el cero",`El voltaje siempre compara dos puntos, y aclarar los dos cada vez es incómodo. Entonces elegimos un nodo, le ponemos **0 V** y medimos todos los demás contra él. Ese nodo se llama **masa** o **[[GND]]**, del inglés *ground*. Es el símbolo de las tres rayitas, el que en el tema 2 llamamos “el piso”.

Es una decisión, como usar el nivel del mar para medir montañas. Por costumbre se elige el polo − de la fuente, que además es donde termina volviendo toda la corriente.`),
I("masa","Cambiá la referencia",`La fuente y las dos resistencias no se tocan. Lo único que se mueve es el símbolo.

Los números cambian, e incluso aparecen voltajes **negativos**: son puntos que quedaron por debajo del que elegiste como cero, igual que un sótano está a −3 metros.

Ahora mirá los puntos amarillos: se mueven igual en los tres casos. Al circuito no le cambia nada que le cambies el nombre a un nodo.`),
{k:"q",t:"Restar niveles",...N("Respecto de GND, el punto A está a 5 V y el punto B a 3,3 V. ¿Cuánto voltaje hay entre A y B?",1.7,"V","5 − 3,3 = 1,7 V. Con todos los puntos medidos desde el mismo cero, comparar dos cualesquiera es restar.",.02)},
T("Tres malentendidos comunes",`- **“GND absorbe la electricidad.”** No. La corriente que llega a GND sigue hasta el polo − de la fuente y vuelve a salir. El camino sigue siendo cerrado, como en el tema 1.
- **“GND es la tierra de la casa.”** Son cosas distintas, aunque a veces estén conectadas. Un circuito a pilas tiene GND y no toca la tierra.
- **“Todo lo que dice GND ya está unido.”** En un esquema, sí: el símbolo repetido en varios lugares es una forma corta de decir “estos puntos son el mismo nodo”, sin dibujar el cable. En la mesa, solo están unidos si vos ponés el cable.`),
Q("Dos circuitos, cada uno con su propia fuente. Uno le manda un voltaje al otro por un cable. ¿Qué más hay que conectar?",["Sus GND, para que los dos midan desde el mismo cero","Sus polos positivos, para sumar las fuentes","Nada, con ese cable alcanza"],0,"Sin un cero en común, los “3,3 V” de uno no significan nada para el otro. Además falta el camino de vuelta: un solo cable no cierra ningún circuito.","Dos circuitos que se hablan"),
R("GND es perfecto: todos los puntos conectados a él están exactamente a 0 V.","Los cables de masa también frenan un poquito. Si por uno de 0,05 Ω vuelve 1 A, entre sus puntas aparecen 0,05 V (V = I × R). Si por ese mismo cable vuelve el sonido, esos 50 mV se le suman y se oyen como un zumbido. En el tema 56 vas a organizar los cables de vuelta para evitarlo."),
Y(4,`Todas las cajas del instrumento van a compartir la misma masa. Es lo primero que se conecta y lo último que se desconecta.`)],
ev:[O("Un punto mide −1,65 V. ¿Qué significa?",["Está 1,65 V por debajo del nodo elegido como GND","Hay un error de medición","La corriente va al revés"],0,"El signo solo dice de qué lado del cero está el punto."),O("Si cambiás qué nodo llamás GND sin tocar los cables…",["Cambian los números, no el circuito","Cambia la corriente","Se produce un cortocircuito"],0,"Es una elección de medida.")]};

LEC[7]={steps:[
T("Un solo camino",`Ya lo usaste varias veces sin ponerle nombre: las dos lamparitas del tema 2, la resistencia y la lamparita del tema 4.

Dos componentes están en **[[serie]]** cuando toda la corriente que sale de uno está obligada a entrar en el otro. Entre los dos no hay ningún desvío.

Lo que sabés de esos circuitos vale para cualquier serie:

- **La corriente es la misma** en todos (tema 3).
- **Las caídas se suman** y dan el voltaje de la fuente (tema 2).
- Si se corta en cualquier punto, se corta todo (tema 1).`),
E("serie","¿Quién se lleva más voltaje?",`Las lamparitas del tema 2 eran iguales y se repartían mitad y mitad. ¿Qué pasa si los componentes son distintos?

Poné R1 y R2 en el mismo valor: mitad y mitad. Ahora subí solo R2: se queda con más.

La ley de Ohm lo explica. La caída de cada una es V = I × R, y la I es la misma para las dos. Entonces **se lleva más voltaje la que tiene más resistencia**.`),
T("Sumar resistencias",`Para la fuente, dos resistencias en serie son un solo freno más largo:

{{R total = R1 + R2}}

Con 1 kΩ y 2,2 kΩ:

1. Total: 1 + 2,2 = 3,2 kΩ.
2. Corriente: 3,3 V ÷ 3,2 kΩ = 1,03 mA.
3. Caída en R1: 1,03 mA × 1 kΩ = 1,03 V.
4. Caída en R2: 1,03 mA × 2,2 kΩ = 2,27 V.

Sumadas dan 3,3 V. Que las caídas de un recorrido sumen exactamente lo que da la fuente tiene nombre propio: **[[ley de voltajes de Kirchhoff]]**.`),
{k:"q",t:"Hacé la cuenta",...N("4,7 kΩ en serie con 4,7 kΩ, alimentadas con 3,3 V. ¿Cuántos miliamperios circulan?",.351,"mA","9,4 kΩ en total. 3,3 ÷ 9,4 = 0,351 mA.",.03)},
P("¿Importa cuál va primero?",`Una resistencia y una lamparita en serie. La resistencia está antes, “protegiendo” a la lamparita. Si las das vuelta y la lamparita queda pegada al polo +, ¿recibe más corriente?

Decidí y después comparalo con los dos botones.`,`No, brilla igual. La corriente es una sola para todo el recorrido, y la suma de los dos frenos no depende del orden.

Lo único que cambia es el voltaje del cable que las une, porque ahora el salto grande y el salto chico están en otro orden.

Pensar que el componente “de adelante” recibe primero la corriente es una intuición muy común, y es falsa.`,"orden"),
Y(1,`La nota de tu instrumento se va a ajustar con una perilla, que por dentro es una resistencia que cambia al girarla (la vas a conocer en el tema 16). En serie con ella va una resistencia fija, para que el total nunca baje de un mínimo aunque lleves la perilla a cero.`)],
ev:[O("Tres componentes en serie. ¿Qué tienen en común?",["La corriente","El voltaje entre sus patas","La resistencia"],0,"Un solo camino, una sola corriente."),O("Dos componentes están dibujados uno al lado del otro. ¿Están en serie?",["Depende: hay que ver si toda la corriente de uno pasa por el otro","Sí, siempre","Solo si están en la misma línea"],0,"La posición en el dibujo no decide nada. Deciden las conexiones.")]};

LEC[8]={steps:[
T("Dos caminos entre los mismos puntos",`En serie había un solo camino. ¿Y si la corriente puede elegir?

Dos componentes están en **[[paralelo]]** cuando sus extremos están en los mismos dos nodos: los dos empiezan en el mismo punto y terminan en el mismo punto. Cada camino es una **rama**.

- **El voltaje es el mismo** en todas las ramas, porque comparten los dos nodos.
- **Las corrientes se suman.** Todo lo que entra a un nodo tiene que salir: es la [[ley de corrientes de Kirchhoff]].
- Cortar una rama no afecta a las demás.`),
E("paralelo","Dos lamparitas independientes",`Cada lamparita tiene su interruptor. Cerrados los dos, encienden las dos con los 3,3 V completos. No tienen que repartirse nada, a diferencia de las del tema 2.

Abrí el interruptor de una rama: la otra sigue exactamente igual.

Mirá los números. La que frena la mitad (33 Ω contra 66 Ω) deja pasar el doble de corriente. Y la fuente entrega la suma de las dos.`),
T("Más caminos, menos resistencia",`Agregar una rama en paralelo **baja** la resistencia total. Suena raro, pero es como abrir otra caja en el supermercado: aunque la nueva sea lenta, pasa más gente en total.

{{R total = (R1 × R2) ÷ (R1 + R2)}}

- Dos iguales dan la mitad: 10 kΩ con 10 kΩ son 5 kΩ.
- Si una es mucho menor, manda ella: 1 kΩ con 100 kΩ son 990 Ω.

El resultado siempre es menor que la más chica de las dos. Sirve para detectar errores de cuenta.`),
{k:"q",t:"Hacé la cuenta",...N("¿Cuánto dan 10 kΩ y 2,5 kΩ en paralelo? Respondé en kiloohmios.",2,"kΩ","(10 × 2,5) ÷ 12,5 = 2 kΩ. Menor que 2,5, como debe ser.",.02)},
E("mixto","Serie y paralelo a la vez",`En los circuitos reales aparecen mezclados. Se resuelven **de adentro hacia afuera**:

1. R2 y R3 comparten sus dos nodos: están en paralelo. Reemplazalas por su equivalente.
2. Ese equivalente queda en serie con R1. Sumalos.
3. Con el total sacás la corriente de la fuente, y con ella la caída en R1. Lo que sobra es el voltaje del nodo del medio.
4. Ese voltaje, dividido por R2 y por R3, da lo que pasa por cada una.

Bajá R3 y mirá el nodo del medio: **se hunde**, aunque no tocaste R1 ni R2. Pasa más corriente en total, entonces R1 se queda con más voltaje y deja menos para el resto. Guardate esta imagen, porque vuelve en el tema 17.`),
Q("En ese circuito desconectás R3. ¿Qué le pasa a la corriente que pasa por R2?",["Aumenta un poco","No cambia, son ramas independientes","Se corta"],0,"Sin R3 pasa menos corriente en total, R1 se queda con menos voltaje y el nodo del medio sube. Las ramas son del todo independientes solo cuando están conectadas **directamente** a la fuente, sin una R1 en el camino.","¿Independientes de verdad?"),
P("¿Por qué no se debe sobrecargar una zapatilla?","Enchufás una estufa, una pava eléctrica y un horno en la misma zapatilla (regleta). Están en paralelo. ¿Cada aparato recibe menos voltaje? ¿Qué le pasa al cable de la zapatilla?",`Cada uno recibe prácticamente los 230 V completos y funciona normal. Por eso no se nota el problema.

El problema está en el cable que los alimenta a todos: lleva la **suma** de las corrientes. Y el calor crece con el cuadrado, P = I² × R. Con el triple de corriente, calienta nueve veces más.

Por eso las zapatillas tienen un máximo escrito, y pasarlo puede provocar un incendio.`),
Y(4,`Todas las cajas del instrumento se alimentan **en paralelo**: los mismos 3,3 V y la misma masa para cada una. La fuente tiene que poder con la suma de lo que piden todas.`)],
ev:[O("Tenés una lamparita encendida y agregás otra en paralelo, conectada directo a la fuente. ¿La primera pierde brillo?",["No, si la fuente mantiene el voltaje","Sí, brilla la mitad","Se apaga"],0,"Cada rama tiene los mismos 3,3 V. Lo que aumenta es la corriente total que entrega la fuente."),N("Dos resistencias de 1 kΩ en paralelo. ¿Cuántos ohmios dan en total?",500,"Ω","Dos iguales dan la mitad.",.01)]};
