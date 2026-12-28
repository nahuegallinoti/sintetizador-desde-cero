"use strict";
/* Módulo 2: Componentes y laboratorio */
LEC[9]={steps:[
T("Armar sin soldar",`Una **[[protoboard]]** (o *breadboard*) es una placa de plástico con agujeros. Debajo hay **tiras metálicas con resorte** que aprietan las patas que insertás. Dos patas en la misma tira quedan unidas como si las hubieras soldado.

Los agujeros están a 2,54 mm (una décima de pulgada), la separación estándar de las patas de los componentes.`,()=>FIG.tiras()),
T("El mapa que hay que memorizar",`- **A–E de una misma columna** están unidos entre sí. Son cinco agujeros, un nodo.
- **F–J de esa columna** forman otro nodo, aparte.
- La **ranura central** separa las dos mitades.
- Los **carriles + y −** corren a lo largo. Ahí se conecta la fuente, para tener 3,3 V y GND a mano en toda la placa: eso es la **alimentación**. Hay cuatro, dos arriba y dos abajo, **independientes** entre sí.

Las columnas vecinas nunca están unidas: A5 y A6 no se tocan.`),
I("nodos","Entrená el ojo","Respondé rápido, hasta que no tengas que pensarlo. Diez seguidas bien y ya sabés leer una protoboard."),
B("proto","Tu primera conexión",`Pasá el puntero por la placa: se ilumina en amarillo todo lo que comparte nodo con ese agujero. **Contactos internos** muestra las tiras.

Para colocar un cable: tocá **Cable**, después un agujero y después el otro.`),
P("Dónde se rompe esta regla","Comprás una protoboard larga, de 60 columnas. El carril rojo está pintado de punta a punta. Alimentás el extremo izquierdo y el circuito del extremo derecho no funciona. ¿Por qué?","En muchas placas largas los carriles están **cortados en la mitad**, a veces con una pequeña interrupción en la línea pintada y a veces sin ninguna marca. Se soluciona con un cable corto que haga de puente. Para descubrirlo hace falta un instrumento que diga si dos puntos están unidos: es el multímetro, y lo vas a conocer en los temas 13 y 14.\n\nEsta placa virtual es de 30 columnas con carriles continuos."),
R("Los contactos son perfectos: todos los agujeros de una tira están exactamente al mismo voltaje.","Cada contacto agrega unas décimas de ohmio y se afloja con el uso. Para un sintetizador sirve de sobra. Para circuitos muy rápidos, como los de una radio, no."),
Y(null,`Acá vas a probar cada módulo antes de soldarlo. En la placa definitiva, las tiras se convierten en caminos de cobre: los mismos nodos, otra forma.`)],
ev:[O("¿Cuál de estos pares está unido internamente?",["F12 y J12","E12 y F12","C12 y C13"],0,"F–J de la misma columna comparten tira. E y F están separados por la ranura; 12 y 13 son columnas distintas."),O("Conectaste 3,3 V al carril + de arriba. ¿Hay 3,3 V en el + de abajo?",["No, hasta que pongas un puente","Sí, siempre","Solo si la fuente es potente"],0,"Los cuatro carriles son independientes.")]};

LEC[10]={steps:[
T("Un cable es un nodo portátil",`Un cable une dos puntos y los convierte en el mismo nodo. Los que se usan en protoboard son los **DuPont**, con puntas **macho** (una patita metálica, o **pin**) o **hembra** (un hueco donde entra un pin).

- Macho–macho: de agujero a agujero.
- Macho–hembra: de la protoboard a los pines de una placa.
- Hembra–hembra: entre dos placas.

Que dos cables se **crucen** no los une: el plástico los aísla.`),
T("El color es para vos",`A la electricidad le da igual, pero a vos te ahorra horas:

- **Rojo**: alimentación positiva.
- **Azul o negro**: GND.
- **Otros colores**: señales, que son los voltajes que llevan información en lugar de alimentar. Elegí un color por función y mantenelo.

Reservá rojo y negro solo para alimentación. Si un cable rojo termina en el mismo lugar que uno negro, hay un problema, y lo vas a ver de lejos.`),
B("puentes","Repartir y comprobar",`Con este ritual empiezan todos los montajes: llevar GND y 3,3 V a los dos lados, apagar y comprobar.

Para comprobar aparece un instrumento nuevo, el **multímetro**, que tiene dos puntas. Por ahora usalo para una sola cosa: en modo **Continuidad** pita si las dos puntas tocan el mismo nodo. En los temas 13 y 14 lo vas a conocer en serio.`),
Q("¿Podés mover un cable de A5 a D5 sin cambiar el circuito, si D5 está libre?",["Sí, son el mismo nodo","No, A es entrada y D es salida","Solo con la fuente apagada"],0,"Misma tira. Aprovechalo para despejar espacio.","¿Cambia algo al moverlo?"),
P("Un cable que miente","Todo parece bien conectado, pero el circuito funciona a ratos y revive cuando movés un cable. ¿Qué está pasando?","Un cable DuPont con el conductor cortado dentro del plástico, o un contacto flojo. Es la avería más frecuente en protoboard. Se busca con la prueba de continuidad del montaje anterior, moviendo el cable mientras medís.\n\nMarcá los sospechosos y tiralos. Un cable malo cuesta más tiempo que dinero."),
Y(null,`Los cables largos sirven para probar, no para el instrumento terminado. En audio, además, captan zumbido como si fueran antenas: cuanto más cortos, mejor.`)],
ev:[O("En un esquema, dos líneas se cruzan sin punto en el cruce. ¿Están unidas?",["No","Sí","Depende del color"],0,"El punto es lo que indica unión."),O("¿Cuál es la comprobación que siempre conviene hacer antes de encender?",["Que no haya continuidad entre + y −","Que los cables sean del mismo largo","Que ningún cable cruce por encima de otro"],0,"Si hay continuidad entre alimentación y masa, encender provoca un cortocircuito. Los cables cruzados no molestan: el plástico los aísla.")]};

LEC[11]={steps:[
T("El componente",`Una resistencia física es un cilindro con dos patas y una película de carbón o metal adentro. **No tiene polaridad**: funciona igual en los dos sentidos.

En los esquemas aparece como un rectángulo (norma IEC, habitual en Europa) o como un zigzag (ANSI, habitual en América). Significan lo mismo. Acá usamos el rectángulo.`,()=>FIG.simbolosR()),
I("bandas","Leer los colores",`Las bandas dicen el valor. En las de cuatro: dos cifras, un multiplicador y la tolerancia (dorado, 5 %).

Probá con **naranja, naranja, marrón**: 3, 3, y un cero más: 330 Ω.

Las de película metálica, de cuerpo celeste, traen **cinco**: tres cifras, multiplicador y tolerancia (marrón, 1 %).

Cuando la mecánica te resulte clara, pasá a **Practicar**. Y ante la duda, medí: algunos marrones y rojos son casi iguales.`),
B("resist","Colocarla y medirla",`Una resistencia solo hace algo si sus patas están en **nodos distintos**. Comprobalo, y después rompelo a propósito.

Vas a usar otro modo del multímetro: en **Resistencia** muestra cuántos ohmios hay entre sus dos puntas (temas 13 y 14).`),
{k:"q",t:"Leé estas bandas",...N("Amarillo, violeta, rojo, dorado. ¿Cuántos ohmios?",4700,"Ω","4, 7 y dos ceros: 4700 Ω, o 4,7 kΩ. Es uno de los valores que más se usan.",.01)},
T("Qué más dice la bolsita",`- **[[Tolerancia]].** 5 % o 1 %. Para limitar una corriente da igual. Para algo que tiene que sonar afinado, no.
- **Potencia.** 0,25 W en las comunes. Calculala con P = V × I.
- **[[Serie E12]].** Los valores comerciales siguen 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 y sus múltiplos. Por eso existe 330 Ω y no 350.`),
Y(null,`Para empezar alcanza un surtido con 100 Ω, 330 Ω, 1 kΩ, 4,7 kΩ, 10 kΩ, 47 kΩ y 100 kΩ. Fijate en el dibujo junto al número de cada tema: es una resistencia con ese número en bandas.`)],
ev:[N("¿Entre qué valor mínimo puede estar una de 10 kΩ al 5 %? En kiloohmios.",9.5,"kΩ","10 − 0,5 = 9,5 kΩ.",.01),O("Una resistencia con las dos patas en B7 y D7…",["Está puenteada por la tira: no hace nada","Vale la mitad","Está bien colocada"],0,"B7 y D7 son el mismo nodo.")]};

LEC[12]={steps:[
T("Un componente con sentido único",`Las resistencias dejan pasar corriente para los dos lados. Un **[[diodo]]** la deja pasar en uno solo. Un **[[LED]]** es un diodo que, además, da luz.

Como tiene sentido, sus patas tienen nombre:

- **Ánodo (A)**: por donde entra la corriente. Pata larga.
- **Cátodo (K)**: por donde sale. Pata corta, y lado plano en la cápsula.

La flecha de su símbolo apunta hacia donde puede ir la corriente convencional, la del tema 3.`,()=>FIG.led()),
T("No cumple la ley de Ohm",`En una resistencia, el doble de voltaje mueve el doble de corriente. En un LED no.

Hasta llegar a cierto voltaje no deja pasar casi nada. A partir de ahí la corriente se dispara: con unas décimas de voltio más, pasa muchísima más. Ese voltaje es su **[[tensión directa]]** y depende del color:

- Rojo: unos 1,8 V.
- Amarillo y verde común: unos 2 V.
- Azul y blanco: unos 3 V.

En la práctica, un LED encendido **se queda siempre con más o menos el mismo voltaje**, pase la corriente que pase. No tiene freno propio. Si lo conectás directo a una fuente, se quema en un instante.

Necesita que otro limite la corriente: una resistencia en serie.`),
E("led_niveles","Quién se queda con qué",`El LED y la resistencia están en serie, así que sus caídas suman los 3,3 V (tema 7).

El LED se queda con lo suyo, unos 1,8 V. La resistencia recibe **lo que sobra**, 1,5 V. Con ese voltaje y sus ohmios, la ley de Ohm fija la corriente de todo el recorrido.

Es un reparto de tareas: **el LED decide su voltaje y la resistencia decide la corriente**.`),
P("¿Qué pasa si subís la fuente a 5 V?","Son 1,7 V más. ¿Se los queda el LED, se los queda la resistencia, o se reparten por igual? Decidí antes de mover la fuente.",`Casi todos van a la resistencia. El LED apenas sube, de 1,84 a unos 1,89 V, porque se queda siempre con más o menos lo mismo.

Si la resistencia recibe el doble de voltaje, también pasa el doble de corriente: el LED brilla más. Por eso, al cambiar de fuente hay que recalcular la resistencia.`,"led_niveles"),
T("Elegir la resistencia",`Son los pasos del tema 5, con una resta al principio. Fuente de 3,3 V, LED rojo de 1,8 V, y querés 4 mA:

1. **Lo que sobra:** 3,3 − 1,8 = 1,5 V.
2. **Ohm:** R = 1,5 V ÷ 0,004 A = 375 Ω.
3. **La que existe:** 330 o 390 Ω. Con 330 pasan 4,5 mA: bien.
4. **El calor:** 1,5 V × 0,0045 A = 6,8 mW, muy lejos de los 250.

Un LED común se ve bien con 1 a 10 mA. Pasados los 20 mA empieza a arruinarse.`),
{k:"q",t:"Hacé la cuenta",...N("LED azul que se queda con 3 V, fuente de 5 V, querés 5 mA. ¿Qué resistencia?",400,"Ω","5 − 3 = 2 V para la resistencia. 2 V ÷ 0,005 A = 400 Ω. Usarías una de 390 Ω.",.03)},
B("led","Encendelo","Son cuatro pasos. Después usá “Ahora rompelo”: es la parte donde más se aprende, y acá quemar un LED es gratis."),
K("Pieza por pieza",[["Cable rojo","Lleva 3,3 V del carril a la columna de la resistencia.","Rojo por convención: es alimentación.","Sin él no hay fuente en el recorrido. Si lo llevás directo al ánodo, salteás la protección."],["Resistencia de 330 Ω","Se queda con lo que el LED no usa (1,46 V) y fija la corriente: 1,46 ÷ 330 = 4,4 mA.","En serie, para que toda la corriente del LED pase por ella.","Más ohmios, menos brillo. Menos de unos 75 Ω, más de 20 mA: riesgo. Sin ella, el LED se quema."],["LED","Convierte corriente en luz.","Ánodo del lado positivo, cátodo hacia GND.","Al revés bloquea y no enciende. A 3,3 V no se daña, pero la mayoría solo soporta unos 5 V al revés."],["Cable azul","Cierra el camino hacia GND.","Sin retorno no hay corriente.","Si lo sacás, el ánodo sube cerca de 3,3 V y el LED se apaga: hay voltaje, no hay corriente."]]),
B("paralelo","Dos LED de colores distintos","Dos ramas independientes, como las lamparitas del tema 8, pero cada una con su resistencia. En “Ahora rompelo” probá qué pasa si comparten una sola: la próxima pantalla lo explica."),
P("Una sola resistencia para dos LED","Para ahorrar, ponés un LED rojo y uno verde en paralelo y una única resistencia para los dos. ¿Encienden los dos?","El rojo sí, el verde casi nada.\n\nAl estar en paralelo tienen el mismo voltaje, y el rojo se planta en unos 1,8 V. El verde necesita unos 2 V para empezar a conducir en serio: no llega nunca. En la simulación recibe más de cien veces menos corriente.\n\nRegla: **cada LED lleva su propia resistencia**."),
B("reto_led","Ahora diseñalo vos","Sin receta: tenés un objetivo y la placa te dice si lo cumpliste."),
R("El LED sigue la curva típica de su color. Si pasa de 30 mA te avisa, pero sigue funcionando.","La tensión directa varía entre unidades y con la temperatura. Un LED “verde brillante” moderno puede pedir 3 V, no 2. El dato exacto está en la **hoja de datos**, el documento donde el fabricante anota los valores y límites de cada componente."),
Y(0,`Los LED del panel van a mostrar qué nota de la secuencia está sonando y qué función está activa. Dieciséis LED a 4 mA son 64 mA: se conectan en paralelo, y la fuente entrega la suma.`)],
ev:[N("LED rojo (1,8 V) desde 5 V, a 10 mA. ¿Qué resistencia en ohmios?",320,"Ω","(5 − 1,8) ÷ 0,01 = 320 Ω. Se usa 330.",.03),O("Un LED encendido tiene 1,84 V con 4,4 mA. Duplicás la corriente. ¿Cuánto voltaje tiene ahora?",["Casi lo mismo, unos 1,88 V","El doble, unos 3,7 V","La mitad, unos 0,9 V"],0,"No es una resistencia: su voltaje casi no cambia con la corriente. V = I × R no se le aplica."),O("Pusiste bien la resistencia pero el LED no enciende. ¿Qué probás primero?",["Darlo vuelta: puede estar al revés","Sacar la resistencia","Subir a 9 V"],0,"Al revés, a 3,3 V, no se daña. Las otras dos opciones pueden destruirlo.")]};

LEC[13]={steps:[
T("Comparar dos puntos",`El **[[multímetro]]** es el instrumento básico. En modo **voltaje (V)** mide la diferencia entre sus dos puntas:

- **Negra** en el borne **COM** (común). Es la referencia.
- **Roja** en el borne **V/Ω**.

La pantalla muestra el voltaje de la roja **menos** el de la negra. En modo voltaje el instrumento tiene una resistencia enorme, típicamente 10 MΩ, así que casi no toma corriente: mira sin tocar. Cuando mide voltaje también se lo llama **voltímetro**.`),
T("En paralelo, sin desarmar",`Para medir el voltaje de un componente ponés una punta en cada extremo. No hay que quitar nada.

En la protoboard no hace falta tocar la pata: **cualquier agujero libre de su misma tira** es el mismo nodo.

Elegí **DC** (corriente continua, símbolo V con una raya) para pilas y circuitos como estos. **AC** es para la alterna de la red eléctrica, que acá no se toca.`),
B("mV","Medí un circuito encendido","Arrastrá las puntas sobre la placa. El LED ya está montado."),
Q("Con el LED encendido medís 1,46 V en la resistencia y 1,84 V en el LED. ¿Qué te confirma que mediste bien?",["Que suman los 3,3 V de la fuente","Que son parecidos","Que ninguno es cero"],0,"Es la ley de voltajes de Kirchhoff. Usala como control de calidad de tus propias medidas.","¿Cómo sabés que mediste bien?"),
P("Una medida engañosa","Un nodo está conectado a 3,3 V solo a través de una resistencia de 10 MΩ. Le apoyás el multímetro, que también tiene 10 MΩ. ¿Qué leés?","1,65 V, la mitad. La resistencia y el multímetro quedaron en serie, y como son iguales se repartieron el voltaje (tema 7): **medir cambió el circuito**. Con resistencias de hasta 100 kΩ el error es menor al 1 %, así que casi nunca lo vas a notar, pero conviene saberlo antes de perseguir un fantasma."),
R("El voltímetro es ideal: no carga el circuito.","Uno real tiene unos 10 MΩ de entrada, un error de alrededor del 0,5 al 1 % y tarda en estabilizarse. Con señales de audio en modo DC muestra el promedio, no la onda."),
Y(null,`Vas a medir la alimentación de cada módulo antes de conectar el siguiente. Es la costumbre que más componentes salva.`)],
ev:[O("El multímetro marca −1,84 V sobre un LED encendido. ¿Qué pasó?",["Las puntas están invertidas","El LED está roto","La fuente está al revés"],0,"El signo solo indica cuál punta está en el punto más alto."),O("¿Dónde apoyás la negra para saber el voltaje de un nodo “respecto de masa”?",["En cualquier punto de GND","En el carril +","En el mismo nodo"],0,"La negra marca la referencia.")]};

LEC[14]={steps:[
T("El instrumento pone la energía",`En modo **resistencia (Ω)** el multímetro aplica su propia tensión, pequeña y conocida, mide la corriente que resulta y calcula R con la ley de Ohm.

De ahí sale la regla de oro: **siempre con la fuente apagada**. Si el circuito ya tiene voltaje, la cuenta sale mal y el instrumento puede dañarse. Desconectá también el USB y las pilas.

Aun así puede quedar energía adentro: hay componentes que la guardan, los **condensadores**, que vas a conocer en el tema 18. Por eso, antes de pasar a Ω, medí en modo voltaje y confirmá que el circuito esté a 0 V.`),
T("Continuidad: el modo que pita",`La **[[continuidad]]** sirve para seguir un cable o una tira de la placa. El instrumento pita si entre las puntas hay una resistencia muy baja, por lo general menos de unas decenas de ohmios.

Responde una sola pregunta: **¿están unidos?** Es tu herramienta para encontrar cables cortados, comprobar soldaduras y descubrir cortocircuitos.

**OL** en la pantalla significa fuera de rango: no hay camino.`),
B("mO","Comprobar conexiones","Primero la fuente, siempre. Después, el mapa de la protoboard con los oídos."),
Q("Medís una resistencia de 10 kΩ que está montada en un circuito y leés 5 kΩ. ¿Está rota?",["Probablemente no: hay otro camino en paralelo","Sí, perdió la mitad","El multímetro está sin pilas"],0,"El óhmetro mide todo lo que hay entre las dos puntas. Levantá una pata para aislarla. Una lectura en circuito puede salir más baja que el valor real, nunca más alta (salvo que haya condensadores cargándose).","Una lectura que no cierra"),
P("Entre + y −, con todo apagado","Medís entre los dos carriles antes de encender. El número empieza bajo y sube solo. ¿Es un corto?","No: son los condensadores de la placa cargándose con la corriente del propio multímetro. Un cortocircuito verdadero da un valor cercano a cero y **se queda ahí**."),
Y(null,`Antes de encender tu placa definitiva vas a hacer exactamente esto: continuidad donde debe haberla, y ninguna entre 3,3 V y GND.`)],
ev:[O("¿Por qué se mide resistencia con la fuente apagada?",["Porque el instrumento usa su propia tensión de prueba","Para ahorrar pilas","Porque la resistencia cambia de valor al apagar"],0,"Una tensión externa falsea la cuenta y puede dañarlo."),O("Entre 3,3 V y GND de una placa apagada, el multímetro pita de forma continua. ¿Qué hacés?",["No la enciendo y busco el corto","La enciendo para ver qué se calienta","Lo ignoro, es normal"],0,"Pitido sostenido es un camino de resistencia casi nula.")]};

LEC[15]={steps:[
T("Contar lo que pasa por adentro",`Para medir corriente, la corriente tiene que **atravesar** el instrumento. No alcanza con apoyar las puntas: hay que **abrir el camino** y poner el multímetro en el hueco, en serie.

En este modo su resistencia es casi nula, para no estorbar. Se comporta como un cable que cuenta. En este modo también se lo llama **amperímetro**.`),
T("El error que quema fusibles",`Si en modo corriente apoyás las puntas entre + y −, acabás de poner un cable entre los dos polos: **cortocircuito**. En el mejor caso se quema su **fusible**, un alambrecito que se corta a propósito para proteger al resto.

El procedimiento completo:

1. Apagá la fuente.
2. Pasá la punta roja al borne **mA** (o **A** si esperás más).
3. Abrí el camino y poné el instrumento en el hueco.
4. Encendé, leé y apagá.
5. **Devolvé la punta roja al borne V.** Este es el paso que se olvida.`),
B("mA","Insertar el multímetro","Quitá un cable de la rama y reemplazalo por el instrumento."),
Q("En una rama en serie, ¿importa si el amperímetro va antes o después del LED?",["No, la corriente es la misma","Sí, antes hay más","Sí, después marca cero"],0,"Un camino, una corriente.","¿Antes o después?"),
P("Medir sin abrir nada","Hay una forma de conocer la corriente de una rama sin tocar ningún cable, si hay una resistencia conocida en ella. ¿Cuál?","Medís el **voltaje** en la resistencia y aplicás Ohm. 1,46 V en 330 Ω son 4,4 mA.\n\nEs más seguro y rápido, y es lo que se hace casi siempre. Muchos equipos incluyen una resistencia pequeña solo para eso: se llama *shunt*."),
R("El amperímetro es una resistencia de 0,5 Ω con un fusible que salta a 0,5 A.","La resistencia interna cambia con el rango: en la escala de µA puede superar los 100 Ω y alterar circuitos de bajo voltaje. El borne de 10 A muchas veces **no tiene fusible**."),
Y(null,`Vas a medir cuánto consume cada módulo para elegir la fuente. Un consumo mucho mayor al esperado en el primer encendido es la señal para apagar en el acto.`)],
ev:[O("Terminaste de medir corriente y ahora querés medir voltaje. ¿Qué hacés antes?",["Volver la punta roja al borne V/Ω y cambiar el modo","Solo girar la perilla","Nada"],0,"Si la punta queda en el borne de corriente, el instrumento sigue siendo casi un cable."),N("En una resistencia de 1 kΩ en serie medís 0,8 V. ¿Cuántos miliamperios pasan por la rama?",.8,"mA","0,8 V ÷ 1 kΩ = 0,8 mA, sin abrir nada.",.02)]};

LEC[16]={steps:[
T("Una resistencia con un contacto móvil",`Un **[[potenciómetro]]** (o *pot*) es la perilla de toda la vida. Adentro hay una pista de carbón con resistencia fija, y un contacto que se desliza sobre ella al girar: el **[[cursor]]**.

- Patas **1 y 3**: los extremos de la pista. Entre ellas la resistencia no cambia nunca (10 kΩ, por ejemplo).
- Pata **2**: el cursor.

Al girar hacia un lado, crece la resistencia entre 1 y 2 y se achica en la misma medida entre 2 y 3.`,()=>FIG.pot()),
E("pot","Dos resistencias que se compensan",`Girá el eje. Los dos tramos siempre suman 10 kΩ.

El cursor queda en un voltaje intermedio. Esta conexión, con las tres patas, es un **divisor de tensión**, el próximo tema (17).`),
E("reostato","Con dos patas: reóstato",`Si usás un extremo y el cursor, tenés una **resistencia variable**. A esa conexión se la llama **[[reóstato]]**.

La tercera pata se une al cursor. No cambia el valor, pero si el contacto se levanta por suciedad, el circuito ve la pista completa en lugar de quedar abierto. En un oscilador eso es un cambio de tono, no un silencio.`),
B("reostato","Brillo regulable","El mismo principio con el que vas a cambiar la nota del oscilador."),
K("Pieza por pieza",[["Resistencia fija de 330 Ω","Garantiza un mínimo cuando el potenciómetro llega a 0 Ω.","En serie, antes del potenciómetro.","Sin ella, con el eje al tope el LED queda directo a 3,3 V: se quema, y puede quemar el extremo de la pista."],["Potenciómetro de 10 kΩ","Suma entre 0 y 10 kΩ.","Pata 1 a la resistencia, cursor al LED.","Con uno de 100 kΩ el LED estaría apagado en casi todo el giro. Si conectás 1 y 3, la perilla no hace nada: esa resistencia es fija."],["Puente entre 2 y 3","Red de seguridad si falla el cursor.","Son el mismo nodo; no pasa a GND.","Si lo sacás funciona igual, hasta el día en que el contacto falla."]]),
Q("Conectaste las patas 1 y 3 y la perilla no hace nada. ¿Por qué?",["Entre los extremos la resistencia es fija","El potenciómetro está roto","Falta alimentarlo con 5 V"],0,"La parte móvil es la pata 2.","La perilla que no hace nada"),
T("Lineal o logarítmico",`La letra impresa indica cómo cambia la resistencia con el giro:

- **B, lineal**: a mitad de giro, mitad de valor. Es el que conviene cuando un programa tiene que leer la posición de la perilla.
- **A, logarítmico**: sube lento al principio y rápido al final. Imita cómo percibe el volumen el oído.

En fabricantes antiguos o europeos la letra puede tener otro significado. Medilo.`),
Y(0,`Cada perilla del panel es un potenciómetro. Las que tenga que leer un programa van a estar conectadas como **divisor** (tema 17). Las que están dentro del oscilador (tema 25) y del filtro (temas 27 y 28), como **reóstato**.`)],
ev:[O("El cursor está al 25 % del recorrido en un potenciómetro de 100 kΩ. ¿Cuánto hay entre 2 y 3?",["75 kΩ","25 kΩ","100 kΩ"],0,"Los dos tramos suman siempre 100 kΩ."),O("¿Qué diferencia un reóstato de un divisor?",["El reóstato usa dos nodos y varía una resistencia; el divisor usa tres y entrega un voltaje","Nada, son sinónimos","El reóstato es digital"],0,"El componente es el mismo; cambia la conexión.")]};

LEC[17]={steps:[
T("Fabricar un voltaje intermedio",`Dos resistencias en serie entre 3,3 V y GND reparten el voltaje. El nodo del medio queda en un valor intermedio que vos elegís. Eso es un **[[divisor de tensión]]**.

{{V salida = V entrada × R2 ÷ (R1 + R2)}}

R2 es la de abajo, la que va a GND. Si son iguales, sale la mitad.

La fórmula sale de lo que ya sabés: la corriente es V ÷ (R1 + R2), y la caída en R2 es esa corriente por R2.`),
E("divisor","Con y sin carga",`Ajustá R1 y R2 y comprobá la fórmula. Después **cerrá el interruptor** para conectar una carga.

El voltaje se cae. La carga queda en paralelo con R2, y ese conjunto vale menos que R2 sola.

Regla práctica: la carga debe ser **al menos diez veces mayor** que R2 para que el error sea chico.`),
{k:"q",t:"Hacé la cuenta",...N("R1 = 10 kΩ, R2 = 20 kΩ, entrada 5 V. ¿Cuánto sale?",3.333,"V","5 × 20 ÷ 30 = 3,33 V. Es la receta clásica para conectar algo que entrega 5 V a una placa que solo admite 3,3 V.",.02)},
B("divisor","Un voltaje a pedido","El potenciómetro como divisor: tres patas, tres nodos."),
T("Qué tan firme es una salida",`Visto desde la carga, un divisor se comporta como una fuente ideal con **una resistencia en serie**. Esa resistencia escondida vale R1 y R2 en paralelo:

{{R de salida = (R1 × R2) ÷ (R1 + R2)}}

Con 10 kΩ y 10 kΩ son 5 kΩ. Si la carga pide 0,1 mA, la salida baja 0,1 mA × 5 kΩ = 0,5 V.

Es la **[[impedancia de salida]]**, y toda salida tiene una: 5 kΩ este divisor, menos de 1 Ω una buena fuente. Cuanto menor, más firme. Va a reaparecer cada vez que conectes dos etapas.`),
B("reto_divisor","Firme, pero sin derrochar","Un reto en dos partes. La segunda no se cumple con los valores que uno elegiría primero."),
P("Usarlo como fuente","Necesitás 3,3 V para una placa que consume 100 mA y solo tenés 5 V. ¿Un divisor de 10 kΩ y 20 kΩ?","No. Con 100 mA de carga, la salida se derrumba hasta casi cero. Un divisor entrega una **referencia**, no potencia. Para alimentar existe el **[[regulador]]**, un componente que ajusta su paso para mantener el voltaje aunque cambie el consumo."),
R("El divisor responde al instante.","El cursor de un potenciómetro mete ruido al girar, sobre todo con polvo. Y si alimentás el divisor con 3,3 V que varían, la salida varía igual. En el tema 41 vas a ver cómo limpiar esa lectura."),
Y(0,`Las perillas digitales del panel las va a leer una placa programable, el ESP32-S3 (tema 37). Cada una va a ser esto: pata 1 a 3,3 V, pata 3 a GND y el cursor a la entrada que mide. También vas a usar un divisor fijo para crear 1,65 V, el “cero” alrededor del cual oscila el audio.`)],
ev:[N("Un potenciómetro de 10 kΩ entre 3,3 V y GND, con el cursor a un tercio desde GND. ¿Cuántos voltios?",1.1,"V","3,3 ÷ 3 = 1,1 V. El valor total no importa, sí la proporción.",.02),O("Divisor de 10 kΩ + 10 kΩ. ¿Cuál de estas cargas lo altera más?",["1 kΩ","100 kΩ","1 MΩ"],0,"Cuanto menor la carga, más corriente roba.")]};

LEC[18]={steps:[
T("Dos placas que no se tocan",`Un **[[condensador]]** (o capacitor) son dos placas conductoras separadas por un aislante. Al aplicarle voltaje se acumulan cargas opuestas en cada placa. Al quitarlo, las cargas quedan ahí: **guarda energía**, incluso con la fuente apagada. Para descargarlo se unen sus patas con una resistencia, nunca con un cable: sería un cortocircuito.

La **capacitancia** dice cuánta carga guarda por voltio. Se mide en **faradios (F)**, una unidad enorme: usamos microfaradios (µF, millonésimas), nanofaradios (nF, mil veces menos) y picofaradios (pF).

{{Q = C × V}}`),
I("condensador","Cargalo y mirá la curva",`Conectalo a 3,3 V. Las cargas llegan a las placas; ninguna cruza el aislante.

La carga es **rápida al principio y lenta al final**. Cuanto más lleno está, menos diferencia queda con la fuente y menos corriente entra.

Desconectalo a mitad de camino: la curva cambia de dirección, pero el voltaje **nunca salta**.`),
T("El número que manda: τ",`La resistencia por la capacitancia da un tiempo: la **[[constante de tiempo]]**, τ (tau).

{{τ = R × C}}

- Después de **1 τ** llegó al 63 % del recorrido.
- Después de **5 τ** está al 99,3 %: se considera cargado.

Con 10 kΩ y 100 nF, τ = 1 ms. Con 10 kΩ y 100 µF, 1 segundo. Esa fórmula va a decidir qué nota da tu oscilador y cuánto tarda un sonido en apagarse.`),
E("rc","Con el circuito a la vista",`Cambiá R y C y repetí. Mirá los puntos amarillos: la corriente es máxima al inicio y se apaga cuando el voltaje se iguala.

La línea punteada marca el 63 %. Contá cuánto tarda en llegar y comparalo con τ.`),
{k:"q",t:"Hacé la cuenta",...N("R = 47 kΩ y C = 10 µF. ¿Cuántos segundos vale τ?",.47,"s","47 000 × 0,000 01 = 0,47 s.",.02)},
B("rc","Con las manos",`Una resistencia, un condensador grande y un **pulsador**, que es un interruptor que conecta solo mientras lo apretás.

La carga la vas a ver en el **osciloscopio**, una pantalla que dibuja cómo cambia el voltaje con el tiempo. El próximo tema (19) es sobre él; acá alcanza con mirar la curva.`),
K("Pieza por pieza",[["Pulsador","Conecta 3,3 V solo mientras lo apretás.","A caballo de la ranura, para que sus dos lados no compartan tira.","Si lo reemplazás por un cable, se carga una sola vez al encender."],["Resistencia de 10 kΩ","Limita la corriente y marca la velocidad.","En serie entre la fuente y el condensador.","Sin ella, el condensador descargado se comporta por un instante como un corto: un pico de corriente muy alto."],["Condensador de 100 µF","Acumula la carga.","Es **electrolítico**: tiene polaridad. El + hacia la resistencia, la banda (−) a GND.","Al revés se degrada y puede reventar. Con 100 nF, la carga sería mil veces más rápida: instantánea a la vista."]]),
T("Leer un condensador",`Los electrolíticos traen el valor escrito. Los cerámicos y de película, un **código de tres cifras en picofaradios**: dos cifras y la cantidad de ceros, como las bandas de una resistencia.

| Dice | Son | Valor |
| 104 | 10 y cuatro ceros: 100 000 pF | 100 nF |
| 103 | 10 y tres ceros | 10 nF |
| 473 | 47 y tres ceros | 47 nF |
| 105 | 10 y cinco ceros | 1 µF |

La letra que sigue es la tolerancia: J es ±5 %, K ±10 %, M ±20 %.

El otro dato es el **voltaje máximo**. Elegilo con holgura, al menos el doble del que va a ver. Para 3,3 y 5 V, los de 16 V o más van bien.`),
{k:"q",t:"Leé el código",...N("Un condensador de película dice 223. ¿Cuántos nanofaradios son?",22,"nF","22 y tres ceros: 22 000 pF, o sea 22 nF.",.01)},
T("Cuatro trabajos para el mismo componente",`- **Temporizar**: su carga lenta mide el tiempo. Es el corazón del oscilador.
- **Suavizar**: borra los cambios rápidos y deja pasar los lentos. Es la base del filtro (tema 27).
- **Bloquear la continua**: deja pasar variaciones, no niveles fijos.
- **[[Desacoplo|Desacoplar]]**: 100 nF junto a cada chip (las cápsulas negras con muchas patas del tema 22), como reserva inmediata de energía para cuando de golpe pide más.

Los pequeños y sin polaridad son **cerámicos**. Los cilindros grandes con banda son **electrolíticos**.`),
R("El condensador es ideal: no pierde carga y mantiene su valor.","Los electrolíticos tienen fugas y tolerancias de ±20 %. Los cerámicos de tipo X7R y, sobre todo, Y5V pierden capacidad con el voltaje y la temperatura. Para el condensador de un oscilador conviene uno de **película** o C0G, que no cambia la afinación."),
Y(1,`En tu primer módulo va a haber tres condensadores de 100 nF que parecen iguales y hacen cosas distintas: uno marca la nota, otro filtra y otro estabiliza la alimentación.`)],
ev:[O("¿Puede el voltaje de un condensador saltar de 0 a 3,3 V de forma instantánea a través de una resistencia?",["No, necesita tiempo para acumular carga","Sí, siempre","Solo si es electrolítico"],0,"Haría falta corriente infinita. Ese “no puede saltar” es lo que vas a aprovechar para crear sonido."),O("Querés que tarde el doble sin cambiar el condensador. ¿Qué hacés?",["Duplicar R","Reducir R a la mitad","Duplicar el voltaje"],0,"τ = R × C. El voltaje de la fuente no cambia el tiempo.")]};

LEC[19]={steps:[
T("Ver el voltaje en el tiempo",`Una señal de audio cambia cientos de veces por segundo. El multímetro solo te da un promedio. El **[[osciloscopio]]** dibuja la historia: voltaje en vertical, tiempo en horizontal.

Se conecta como un voltímetro, en paralelo: la punta al nodo y la **pinza de masa a GND**.

Dos ajustes mandan:

- **V/div**: cuántos voltios vale cada cuadro vertical.
- **Tiempo/div**: cuánto tiempo vale cada cuadro horizontal.`),
B("visor","Un oscilador ya montado","No te preocupes todavía por cómo funciona el circuito. Tu trabajo es verlo bien: apoyá las puntas y encontrá la escala de tiempo."),
T("El disparo",`¿Por qué la imagen se queda quieta si la señal no para? Por el **[[disparo]]** (*trigger*): el instrumento espera a que la señal cruce cierto nivel subiendo, y recién entonces empieza a dibujar. Cada barrido arranca en el mismo punto de la onda.

Si una señal “corre” por la pantalla, el problema casi siempre es el nivel de disparo: está más arriba o más abajo de donde llega la onda.

El de la placa virtual dispara solo, a la mitad de CH1. En **Disparo** podés fijar el nivel a mano, como en uno real.`),
I("disparo","Domá una señal desconocida",`Un generador escondido te manda una señal cualquiera. Ajustá los tres mandos hasta cumplir las tres condiciones.

Después leé la **frecuencia**: cuántas veces por segundo se repite la onda. Se mide en hercios (Hz) y es el centro del tema 20. A cada repetición se la llama **ciclo**.

El orden que funciona siempre:

1. **Voltios por división**, hasta que la onda entre y se vea grande.
2. **Nivel de disparo** a media altura, para que se quede quieta.
3. **Tiempo por división**, hasta contar entre dos y cinco ciclos.

Subí el nivel de disparo por encima de la onda para ver qué pasa cuando el instrumento no encuentra dónde empezar.`),
{k:"q",t:"Leé la pantalla",...N("Con 0,2 ms por división, un ciclo completo ocupa 5 divisiones. ¿Qué frecuencia tiene, en hercios?",1000,"Hz","5 × 0,2 ms = 1 ms por ciclo. 1 ÷ 0,001 = 1000 ciclos por segundo.",.02)},
P("La pinza que hace cortocircuito","En un osciloscopio de mesa, la pinza de masa está conectada a la tierra del enchufe. La ponés por error en un punto a 3,3 V de un circuito alimentado por la computadora. ¿Qué pasa?","Unís ese punto con GND a través de la tierra del edificio: cortocircuito. **La pinza va siempre a GND.** Para medir entre dos puntos que no son masa se usan dos canales y se restan.\n\nUn osciloscopio portátil a batería no tiene ese problema, pero la costumbre es la misma."),
R("Las puntas no afectan al circuito y la señal no tiene ruido.","Las puntas se comportan como un condensador chiquito: unos 100 pF en la posición ×1 y unos 10 pF en ×10. En circuitos muy rápidos eso altera la señal. Para audio no molesta, y tampoco hace falta un osciloscopio caro: el más simple sobra."),
Y(null,`Es la herramienta con la que vas a comprobar cada etapa. Si no tenés uno, la entrada de audio de una computadora puede hacer de osciloscopio lento, siempre que respetes su límite de voltaje.`)],
ev:[O("Pasás de 1 ms/div a 0,1 ms/div. ¿Qué cambia?",["Ves menos ciclos, más de cerca","La señal va diez veces más lenta","Baja la frecuencia del circuito"],0,"Es un zoom. El circuito no se entera."),O("Un multímetro en DC marca 1,4 V en un nodo que alterna entre 0 y 3,3 V. ¿Está mal?",["No, muestra el promedio","Sí, debería marcar 3,3","Sí, debería marcar 0"],0,"Por eso hace falta el osciloscopio.")]};
