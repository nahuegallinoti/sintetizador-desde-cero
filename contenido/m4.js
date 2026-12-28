"use strict";
/* Módulo 4: Audio analógico */
LEC[29]={steps:[
T("Las mismas piezas, al revés",`Si intercambiás R y C, el filtro se invierte. Ahora la señal entra **por el condensador** y la resistencia va a GND. Es un **[[paso alto]]**: deja lo agudo y atenúa lo grave.

La intuición: a través de un condensador solo pasan los **cambios**. Un salto brusco lo cruza entero; un nivel constante, nada.

El corte es la misma fórmula: fc = 1 ÷ (2π × R × C).`),
E("alto","Solo quedan los flancos",`Cada salto de la cuadrada aparece completo en la salida, y después decae hacia 0 V mientras el condensador se acomoda.

Fijate que la salida **baja de cero**. No es magia: el condensador traslada el salto de −3,3 V aunque el punto de partida ya fuera 0.`),
I("filtro","Compará los dos","Alterná entre paso bajo y paso alto con el mismo cutoff. Lo que uno quita es lo que el otro deja.",{hp:1,f:110,fc:600}),
B("paso_alto","Montalo","Solo cambian dos piezas respecto del paso bajo."),
K("Pieza por pieza",[["Condensador en serie","Transmite los cambios y bloquea lo constante.","Entre la salida del oscilador y el nodo de salida.","Reemplazado por un cable, pasa todo, incluida la continua."],["Resistencia a GND","Devuelve la salida hacia 0 V. Fija el corte junto con C.","Del nodo de salida a GND.","Sin ella, el nodo no tiene camino para asentarse: queda flotando a un voltaje indefinido."]]),
Q("¿Qué hace un paso alto con un voltaje constante de 2 V?",["En la salida queda 0 V, una vez pasado el arranque","Lo deja pasar igual","Lo duplica"],0,"Un voltaje constante es “frecuencia cero”, lo más grave que existe. Esa propiedad es el tema que sigue.","¿Y si el voltaje no cambia?"),
P("Cuidado con el ESP32","Tu instrumento va a tener una placa programable, el ESP32-S3 (tema 37), que puede medir voltajes por sus pines. ¿Podés conectarle esta salida?","No directamente. Baja de 0 V, y los pines solo admiten entre 0 y 3,3 V (con un margen de unas décimas). Centrarla no alcanza si la amplitud sigue siendo excesiva. Primero achicá la señal (eso es **atenuarla**), después quitale el promedio y volvé a centrarla dentro del rango con un divisor. Comprobá mínimo y máximo en el osciloscopio antes de conectar el pin.\n\nEjemplo ideal con una senoide de 2 V pico a pico centrada en 1,5 V. Oscila entre 0,5 y 2,5 V. Una de 4 V pico a pico con el mismo centro bajaría a −0,5 V y subiría a 3,5 V. Comprobá también los transitorios de encendido."),
E("polariza","Mover el centro",`Este es el circuito que hace falta. El condensador quita la continua que traiga la señal y dos resistencias iguales la cuelgan de **1,65 V**, justo la mitad del rango. A eso se le llama **[[polarización|polarizar]]**.

Subí la amplitud: mientras quede por debajo de 1,65 V de pico, entra. Por encima, los picos se salen del rango del pin y hay que atenuar **antes** de llegar acá.

Las mismas tres piezas van a aparecer a la entrada de los amplificadores del tema 32.`),
Y(2,`Paso alto y paso bajo juntos forman un **paso banda**, que deja solo una franja. Es la base de los efectos tipo wah y de la voz de teléfono.`)],
ev:[O("En un paso alto RC, ¿dónde va la resistencia?",["Del nodo de salida a GND","En serie con la señal","Entre 3,3 V y la salida"],0,"El que va en serie es el condensador."),O("Filtrás una línea de bajo con un paso alto de corte alto. ¿Cómo suena?",["Delgada, sin cuerpo","Más grave","Igual"],0,"Se pierde la fundamental y quedan los armónicos altos.")]};

LEC[30]={steps:[
T("Una señal con dos partes",`Tu cuadrada va de 0 a 3,3 V. Podés pensarla como la suma de dos cosas:

- Un nivel fijo: el promedio, unos 1,4 V. Es la **[[componente continua]]** (DC).
- Una oscilación alrededor de ese promedio. Es la **componente alterna** (AC): lo que se oye.

La continua no suena, pero hace daño: empuja la membrana de un altavoz hacia un lado, lo calienta, y descoloca a la etapa siguiente.`),
E("acople","El condensador se queda con el promedio",`Un condensador en serie, con una resistencia a masa del otro lado. Es un paso alto con un corte tan bajo que el audio pasa entero.

Tocá **Reiniciar** y mirá la transición: mientras el condensador se carga hasta el valor medio, la señal se va centrando en 0 V.

A esto se le llama **[[acoplamiento]]** en alterna.`),
T("Elegir el valor",`El corte tiene que quedar por debajo de lo más grave que quieras oír, con margen: unos 10 a 20 Hz.

{{C = 1 ÷ (2π × R × fc)}}

R es la resistencia de entrada de la etapa siguiente. Con 10 kΩ y 16 Hz: 1 µF.

Si la carga es de 32 Ω (auriculares), harían falta unos 300 µF. Por eso las salidas de auriculares antiguas llevan electrolíticos enormes.`),
{k:"q",t:"Hacé la cuenta",...N("Entrada de 100 kΩ y corte deseado de 16 Hz. ¿Cuántos nanofaradios?",99.5,"nF","1 ÷ (6,283 × 100 000 × 16) ≈ 0,0000001 F = 100 nF.",.06)},
B("acople","Medí la diferencia","Multímetro antes y después del condensador. La forma casi no cambia, el promedio sí."),
P("El golpe al encender","Encendés un equipo y el altavoz hace “pum”. ¿De dónde sale?","Es la carga del condensador de acoplamiento: durante un instante, la salida salta desde 0 hasta el nivel medio y vuelve. Se evita con un circuito de silencio que conecta el altavoz después de que todo se estabilizó."),
R("El condensador bloquea la continua por completo.","Los electrolíticos dejan pasar una fuga mínima y necesitan que la polaridad de la continua sea la correcta: el + hacia el lado con más voltaje medio. Para señales pequeñas se prefieren cerámicos o de película."),
Y(4,`Va a haber un condensador de acoplamiento entre casi todas las etapas de audio, y siempre uno antes de la salida.`)],
ev:[O("¿Qué queda después de un condensador de acoplamiento con su resistencia a GND?",["La oscilación, centrada en 0 V","Solo el promedio","Nada"],0,"El promedio queda retenido en el condensador."),O("Achicás mucho el condensador de acoplamiento. ¿Qué se pierde?",["Los graves","Los agudos","El volumen por igual"],0,"El corte del paso alto sube.")]};

LEC[31]={steps:[
T("Una señal chica que manda sobre una grande",`Un **[[transistor]]** es un componente de tres patas donde una controla el paso entre las otras dos. Es la pieza de la que están hechos todos los chips.

El **BC547** es un transistor bipolar **NPN**. Sus patas:

- **Colector (C)**: por donde entra la corriente grande.
- **Emisor (E)**: por donde sale.
- **Base (B)**: el control.`,()=>FIG.npn()),
T("Cómo decide",`Entre base y emisor hay un diodo. Cuando la base supera unos **0,6 a 0,7 V** respecto del emisor, entra una corriente pequeña, y el transistor permite que pase una mucho mayor del colector al emisor:

{{Ic = β × Ib}}

β es la **ganancia**, entre 100 y 400 según la unidad. Tiene tres estados:

- **Corte**: base por debajo de 0,6 V. No pasa nada.
- **Activa**: Ic proporcional a Ib. Amplifica.
- **Saturación**: conduce todo lo que el circuito permita. Interruptor cerrado.`),
E("npn","Recorré los tres estados",`Subí el control desde 0 V, despacio. Hasta 0,6 V no pasa nada. Después el LED aparece de golpe.

Subí la resistencia de base a 300 kΩ o más: Ib baja tanto que el LED queda a media luz. Estás en la zona **activa**.`),
Q("Para usar un transistor como interruptor, ¿qué conviene?",["Darle más corriente de base de la mínima, para saturarlo","Darle la mínima justa","No ponerle resistencia de base"],0,"La β varía mucho de una unidad a otra. Usar una ganancia forzada de 20 es una primera estimación. Verificá corriente de base, límites del pin y tensión de saturación en la hoja de datos.","Como interruptor"),
B("npn","Encendé un LED con 0,25 mA","El pulsador maneja solo la base. La corriente del LED no pasa por él."),
K("Pieza por pieza",[["BC547","Deja pasar la corriente del LED cuando la base recibe corriente.","Emisor a GND, carga en el colector.","Con el LED en el emisor funciona distinto: el emisor sigue a la base 0,7 V por debajo, y el LED recibe menos."],["10 kΩ en la base","Fija Ib: (3,3 − 0,7) ÷ 10 000 = 0,26 mA.","En serie con la base.","Sin ella, la base intenta quedarse con 3,3 V: el transistor se destruye."],["100 kΩ de base a GND","Define la base en 0 V con el botón suelto.","En paralelo con la unión base-emisor.","Sin ella, la base queda flotando y puede captar ruido suficiente para encender un poco."],["330 Ω y LED","La carga a controlar.","Entre 3,3 V y el colector.","El transistor no limita la corriente por vos: la resistencia sigue haciendo falta."]]),
T("El otro tipo: MOSFET",`Un **[[MOSFET]]** cumple el mismo papel, con una diferencia: su control, la **puerta**, responde a **voltaje** y casi no consume corriente.

Para manejarlo con 3,3 V hay que elegir uno de nivel lógico: que la hoja de datos garantice baja resistencia con Vgs de 2,5 o 3,3 V. Uno común de potencia puede necesitar 10 V.`),
T("Cargas que devuelven el golpe",`Un relé, un motor o un solenoide son **bobinas**: guardan energía en un campo magnético mientras circula corriente. Cuando el transistor corta de golpe, esa energía tiene que salir, y la bobina genera un pico de decenas o cientos de voltios que lo destruye.

La protección es un diodo en paralelo con la bobina, con el **cátodo hacia el positivo**. En funcionamiento normal está al revés y no hace nada; al cortar, le da a la corriente un camino para apagarse. Se llama **[[diodo de rueda libre]]**.

Regla sin excepciones: bobina manejada por un transistor, diodo al lado.`),
R("β fija en 200, temperatura constante.","β cambia entre unidades y sube con la temperatura. El orden de las patas también cambia entre modelos: un 2N3904 tiene E-B-C, al revés que el BC547. Buscá siempre la hoja de datos."),
Y(3,`Los vas a usar para encender grupos de LED, manejar relés y, en la zona activa, como pieza principal de los circuitos que controlan el volumen, los VCA (tema 33).`)],
ev:[N("Por la base entran 0,05 mA y β es 200, en zona activa. ¿Cuántos miliamperios pasan por el colector?",10,"mA","0,05 × 200 = 10 mA, siempre que el circuito pueda darlos.",.02),O("La base está a 0,3 V respecto del emisor. ¿Qué estado tiene?",["Corte","Activa","Saturación"],0,"No alcanza para que la unión conduzca.")]};

LEC[32]={steps:[
T("Un comparador con muchísima fuerza",`Un **[[amplificador operacional]]** (*op-amp*) tiene dos entradas, **+** y **−**, y una salida. Mira la diferencia entre ambas y la multiplica por un número enorme, cien mil o más.

Solo, es inútil: cualquier diferencia minúscula manda la salida al tope. La gracia aparece con la **realimentación negativa**: devolver parte de la salida a la entrada −.

Entonces el operacional hace lo que haga falta en la salida para que **las dos entradas queden iguales**.`),
T("Dos reglas para resolver casi todo",`Con realimentación negativa y sin llegar al tope:

1. **Las dos entradas están al mismo voltaje.**
2. **Las entradas no toman corriente.**

Con eso y la ley de Ohm se entiende cualquier circuito con operacionales de este curso.

El modelo que usamos es el **[[MCP6002]]**: dos operacionales en una cápsula de 8 patas, funciona desde 1,8 V y su salida llega muy cerca de 0 y de la alimentación (*rail-to-rail*).`,()=>FIG.dip8()),
E("seguidor","El buffer",`La salida va directa a la entrada −. Por la regla 1, la salida **copia** a la entrada +. Ganancia 1.

¿Para qué copiar? Mirá las corrientes: a la entrada no le pide nada, y a la carga le da lo que necesite. Aísla etapas. Se llama **[[buffer]]** o seguidor.`),
E("ganancia","Amplificar",`Si solo una fracción de la salida vuelve a la entrada −, la salida tiene que ser más grande para compensar:

{{Ganancia = 1 + Rf ÷ Rg}}

Subí Rf y mirá crecer la onda, hasta que choca con la alimentación: **[[saturación|recorte]]**. En audio, es distorsión.`),
E("inversora","La otra manera de amplificar",`Acá la señal entra por la entrada **−**, a través de Rg. La entrada + está fija en 1,65 V.

Por la regla 1, la entrada − también queda clavada en 1,65 V aunque ningún cable la una ahí: es una **[[masa virtual]]**. Toda la corriente que entra por Rg tiene que seguir por Rf, y de eso sale la ganancia:

{{Ganancia = −Rf ÷ Rg}}

El signo menos dice que la onda sale dada vuelta. Dos ventajas: puede ganar **menos de 1**, y como el nodo no se mueve, podés colgarle varias entradas sin que se molesten. Es la base del mezclador de la lección 35.`),
B("buffer","Rescatá un divisor cargado","Un potenciómetro de 100 kΩ con una carga de 10 kΩ: su voltaje está hundido. El operacional lo arregla."),
K("Pieza por pieza",[["MCP6002","Entrega corriente copiando el voltaje de su entrada +.","Sobre la ranura, con la muesca del lado de la pata 1.","Sin alimentación en 8 y 4 no hace nada, y sus entradas pueden dejar pasar corriente por protecciones internas."],["Cable de la pata 1 a la 2","Realimentación negativa completa.","De la salida a la entrada −.","A la entrada + sería realimentación positiva: la salida se dispara a un extremo."],["Señal en la pata 3","Lo que se quiere copiar.","A la entrada +, que no la carga.","Si la conectás a la −, estás peleando contra la realimentación."]]),
Q("Un seguidor tiene 1,2 V en la entrada +. ¿Cuánto hay en la entrada −?",["1,2 V","0 V","Depende de la carga"],0,"Regla 1: con realimentación negativa se igualan. Y la − está unida a la salida.","Aplicá la regla 1"),
P("El problema de la alimentación única","Tu audio oscila entre −0,5 y +0,5 V. El operacional está alimentado con 0 y 3,3 V. ¿Qué hace con la mitad negativa?","La recorta: no puede entregar menos que su propia alimentación. La solución es **polarizar**: sumar 1,65 V a la señal con un divisor, para que oscile entre 1,15 y 2,15 V, y quitar esa continua al final con un condensador."),
R("Entradas ideales, ancho de banda de 1 MHz y salida que llega a los extremos.","La salida de un MCP6002 entrega unos pocos miliamperios con buena precisión, no puede mover unos auriculares con calidad. Hay ruido, desplazamiento de unos milivoltios y un límite de velocidad de 0,6 V/µs."),
Y(3,`Los operacionales pegan las etapas entre sí: buffer después del filtro, mezclador, y adaptación de nivel antes de la salida.`)],
ev:[N("Rf = 90 kΩ y Rg = 10 kΩ en un amplificador no inversor. ¿Ganancia?",10,"×","1 + 90 ÷ 10 = 10.",.01),O("¿Para qué sirve un buffer si no amplifica voltaje?",["Para que la carga no altere la etapa anterior","Para filtrar agudos","Para ahorrar energía"],0,"Entrega corriente sin pedírsela a la señal.")]};

LEC[33]={steps:[
T("Una canilla para el sonido",`El oscilador suena siempre. Para tocar notas hay que abrir y cerrar el paso. Eso hace un **[[VCA]]**: *Voltage Controlled Amplifier*, amplificador controlado por voltaje.

Tiene dos entradas: el **audio** y el **control**. La salida es:

{{salida = audio × control}}

Con control 0, silencio. Con control 1, todo. En el medio, proporcional.`),
I("vca","Multiplicar es dar forma",`Arriba el audio, en el medio el control, abajo el producto. **El control es el contorno de la salida.**

- **Puerta**: abre y cierra. Se oyen clics en los bordes.
- **Trémolo**: un control que oscila despacio.
- **Percusivo**: ataque instantáneo y caída.`),
Q("El control del VCA está en 0. ¿Qué hace el oscilador?",["Sigue oscilando; solo que no se oye","Se detiene","Baja de frecuencia"],0,"El VCA está después. No sabe ni le importa quién está antes.","El control en cero"),
T("Cómo se construye uno",`Multiplicar dos voltajes con componentes analógicos no es trivial. Las opciones reales:

- Un **transistor en zona activa**, cuya ganancia depende de su corriente. Simple y con distorsión.
- Un **[[OTA]]** (LM13700): un operacional cuya ganancia se controla con una corriente. El clásico.
- Un **[[vactrol]]**: un LED apuntando a una resistencia sensible a la luz. Lento y con carácter.
- **Digital**: multiplicar números. En la Raspberry Pi (tema 45), la computadora que también va a crear sonido, es literalmente \`muestra * nivel\`.`),
P("Por qué hacen clic los cortes","Con la puerta, cada vez que se abre o cierra se oye un “tic”. ¿De dónde sale si el audio no cambió?","Cortar una onda en medio de su recorrido crea un salto vertical. Un salto necesita muchos armónicos altos por un instante: eso es un clic.\n\nCon un ataque y una caída de apenas 5 ms desaparece. Lo vas a hacer en la próxima lección."),
T("El control que se mueve solo: LFO",`¿Quién mueve el control del trémolo? Un oscilador como el que ya armaste, pero **demasiado lento para oírse**: entre 0,1 y 20 Hz. Se llama **[[LFO]]** (*Low Frequency Oscillator*).

No suena. Se conecta a otra cosa y la mueve:

| Destino | Efecto |
| Volumen ([[VCA]]) | [[Trémolo]] |
| Tono ([[VCO]]) | [[Vibrato]] |
| Cutoff ([[VCF]]) | Wah automático |
| Ancho de pulso | Sonido que “respira” |

Tiene dos ajustes: **velocidad**, su frecuencia, y **profundidad**, cuánto mueve el destino.`),
I("lfo","Un mismo LFO, tres destinos",`Empezá con el tono a 5 Hz y poca profundidad: vibrato de cantante. Subila y se vuelve sirena.

Cambiá a cutoff con forma cuadrada y velocidad baja: el clásico pulso rítmico.`),
B("reto_lfo","Un LFO que se ve","Reusá el oscilador del 74HC14, mil veces más lento, y mirá su salida en un LED."),
Y(3,`En la primera versión de tu instrumento, el VCA principal vive en el motor digital, donde multiplicar es gratis y perfecto. El VCA analógico es una buena ampliación.`)],
ev:[O("Audio de 1 V de pico y control al 30 %. ¿Pico de salida?",["0,3 V","1,3 V","3 V"],0,"Multiplicación."),O("¿Qué efecto produce un control que sube y baja 5 veces por segundo?",["Trémolo","Una nota de 5 Hz","Un acorde"],0,"El volumen ondula. La nota no cambia.")]};

LEC[34]={steps:[
T("La vida de una nota",`Una cuerda pulsada nace fuerte y se apaga. Un órgano se sostiene. Un violín entra de a poco. Esa evolución se describe con una **[[envolvente]]**, y la más usada tiene cuatro parámetros, **ADSR**:

- **Ataque**: cuánto tarda en llegar al máximo.
- **Decay**: cuánto tarda en bajar desde ahí.
- **Sustain**: el **nivel** en que se queda mientras mantenés la tecla.
- **Release**: cuánto tarda en apagarse al soltar.

Tres son tiempos. Sustain es un nivel. Es la confusión más común.`),
I("adsr","Tocala",`Mantené la tecla y soltá. La línea blanca recorre la envolvente mientras suena.

Los cuatro caracteres de arriba son puntos de partida. Cargá uno y cambiá **un solo** parámetro por vez para saber qué hace.

Después elegí **Volumen y cutoff**: la misma curva abre también el filtro, y cada nota empieza brillante y se oscurece. Es la mitad del sonido de un sintetizador clásico.`),
Q("Querés que la nota se corte en seco al soltar la tecla. ¿Qué bajás?",["Release","Sustain","Decay"],0,"Release gobierna lo que pasa después de soltar. Dejale unos 5 ms para evitar el clic.","Cortar en seco"),
E("envolvente","Con un condensador alcanza",`Una envolvente simple de ataque y release es una carga y una descarga. Una resistencia para cada una, y un **[[diodo]]** que las separa.

Mantené la tecla: carga rápida. Soltá: el diodo bloquea la vuelta y se descarga despacio por la otra resistencia.`),
B("envolvente","Armala","El condensador de 10 µF guarda el nivel de la nota."),
K("Pieza por pieza",[["Diodo 1N4148","Deja entrar la carga y no la deja volver.","Ánodo hacia la tecla.","Al revés, el condensador nunca se carga."],["4,7 kΩ, ataque","Marca la subida: 47 ms.","Entre el diodo y el condensador.","Más grande, entrada más lenta. Ojo: forma un divisor con la de release y baja el máximo."],["10 µF","Guarda el nivel.","El − a GND.","Más grande, todo más lento en la misma proporción."],["47 kΩ, release","Vacía el condensador: 0,47 s.","En paralelo con él.","Sin ella, la nota no se apaga nunca."]]),
R("El máximo llega a unos 2,6 V, no a 3,3: el diodo se queda con unas décimas y las dos resistencias forman un divisor.","Igual que acá. Los generadores de envolvente reales usan operacionales o chips dedicados para no perder nivel. En el motor digital, la envolvente es una cuenta y no tiene estos límites."),
Y(3,`Cada nota que toques va a disparar una envolvente. La misma envolvente puede mover también el cutoff: ese “uaau” que abre el filtro en cada nota.`)],
ev:[O("¿Cuál de los cuatro NO es un tiempo?",["Sustain","Attack","Release"],0,"Es el nivel mientras se mantiene la tecla."),N("Release con R = 100 kΩ y C = 4,7 µF. ¿τ en segundos?",.47,"s","100 000 × 0,000 004 7 = 0,47 s.",.03)]};

LEC[35]={steps:[
T("Sumar sin pelear",`Mezclar es **sumar voltajes** punto a punto. Lo que no se puede es unir dos salidas con un cable: cuando una está en 3,3 V y la otra en 0, cada chip intenta imponer su valor. Se enfrentan con corrientes peligrosas.

Una resistencia en serie con cada fuente las aísla. El nodo común queda en un promedio ponderado. Eso es un **mezclador pasivo**.`),
B("mezcla","Dos osciladores a la vez","El chip ya tiene dos osciladores a frecuencias distintas. Uní sus salidas como corresponde."),
E("suma","Mezclador activo",`En el pasivo, tocar un volumen afecta a los demás. Con un operacional se arregla: la entrada − se mantiene siempre a 1,65 V, así que cada fuente solo ve su propia resistencia.

El peso de cada canal es **Rf ÷ R de entrada**. La salida sale invertida, y al oído le da igual.`),
I("mezcla","Cuando la suma no entra",`Dos ondas de 0,5 suman hasta 1. Tres, hasta 1,5. Si pasa del límite, se **recorta**.

El espacio que dejás libre se llama **[[headroom]]**.

Probá también dos frecuencias casi iguales, 220 y 223 Hz: el volumen ondula 3 veces por segundo. Es un **[[batido]]**, y es lo que hace gordo el sonido de dos osciladores apenas desafinados.`),
Q("Mezclás 4 voces de amplitud 0,5 en un sistema con máximo 1. ¿Qué hacés para que no recorte nunca?",["Bajar cada una a 0,25 como mucho","Subir la ganancia total","Nada, las ondas se cancelan"],0,"En el peor caso, los picos coinciden: 4 × 0,25 = 1. En la práctica se es algo menos estricto y se agrega un limitador.","Cuatro voces a la vez"),
K("Pieza por pieza",[["Resistencias de 10 kΩ, una por fuente","Aíslan y ponderan.","En serie, de cada salida al nodo común.","Iguales, pesan lo mismo. La de menor valor suena más fuerte."],["Resistencia a GND","Fija el nivel del nodo.","Del nodo común a masa.","Sin ella funciona, pero el nivel depende más de lo que conectes después."]]),
Y(4,`Acá se juntan la voz analógica del 74HC14 y el audio digital que crea la Raspberry Pi (tema 45) y que un [[DAC]] convierte en voltaje (tema 43).`)],
ev:[O("¿Qué ocurre si unís con un cable dos salidas digitales en estados opuestos?",["Se enfrentan y circula una corriente excesiva","Se suman los voltajes","Gana siempre la alta"],0,"Puede dañar ambos chips."),N("Suenan juntas 440 y 444 Hz. ¿Cuántos batidos por segundo oís?",4,"","La diferencia: 4 por segundo.",.01)]};

LEC[36]={steps:[
T("Nivel no es fuerza",`Tenés una señal de 3,3 V. Un altavoz de 8 Ω pediría más de 400 mA. El pin del chip da 20 como mucho. El voltaje alcanza, **la corriente no**.

La oposición de una carga al audio se llama **[[impedancia]]**, y se mide en ohmios. Las cargas típicas:

- Entrada de línea de un amplificador: 10 kΩ o más. Fácil.
- Auriculares: 16 a 300 Ω. Necesita un amplificador chico.
- Altavoz: 4 a 8 Ω. Necesita uno de potencia.`),
T("La regla del diez",`Para transmitir una señal sin perder nivel, la entrada que recibe debe tener una impedancia **al menos diez veces mayor** que la salida que entrega.

Es el divisor de tensión cargado, otra vez: la salida es R1, la entrada es R2.

En audio importa conservar el **voltaje**, no transferir la máxima potencia.`),
T("Qué nivel es “de línea”",`“Señal de audio” puede querer decir cosas muy distintas. En la tabla, el **DAC** es el componente que convierte números en sonido (tema 43):

| Fuente | Voltaje eficaz | Pico a pico |
| Micrófono dinámico | unos 2 mV | unos 6 mV |
| Guitarra eléctrica | 0,1 a 0,3 V | 0,3 a 1 V |
| Línea doméstica (−10 dBV) | 0,316 V | 0,9 V |
| Línea profesional (+4 dBu) | 1,23 V | 3,5 V |
| DAC PCM5102A a tope | 2,1 V | 5,9 V |

El 74HC14 entrega 3,3 Vpp: casi cuatro veces lo que espera un equipo hogareño. Por eso el montaje que sigue **baja** la señal en vez de subirla.

Y al revés, la salida del PCM5102A a máximo volumen no entra en un operacional alimentado con 3,3 V: hay que atenuarla.`),
B("salida","Preparar una salida de línea","Tres trabajos: quitar la continua, bajar el nivel y no cargar la etapa anterior."),
K("Pieza por pieza",[["1 µF en serie","Quita la continua.","Entre el filtro y el atenuador.","Sin él, un nivel constante llega al equipo conectado: ruido al enchufar y riesgo para el altavoz."],["47 kΩ y 10 kΩ","Dividen la señal por casi seis.","Divisor hacia GND, con la salida en el medio.","El nivel de línea doméstico ronda los 0,9 V pico a pico. Los 3,3 V de un chip digital lo saturan."]]),
T("El amplificador de verdad",`Para altavoz o auriculares se usa un módulo diseñado para eso. Tres opciones habituales y baratas:

- **PAM8403**: entrada analógica, 5 V, dos altavoces de hasta 3 W.
- **MAX98357A**: recibe el audio como números, por una conexión llamada [[I²S]] (tema 43). 5 V, un altavoz. Se conecta directo a una placa programable, como el ESP32 (tema 37) o la Raspberry Pi (tema 45).
- **PCM5102A**: no amplifica, es un DAC de calidad con salida de línea.

Atención: el PAM8403 y el MAX98357A tienen salida **en puente**. Ninguno de los dos cables del altavoz es GND, y conectarlos a masa los daña.`),
Q("¿Podés conectar unos auriculares de 32 Ω entre la pata 2 del 74HC14 y GND?",["No: pediría unos 40 mA, más que el límite del chip","Sí, es bajo voltaje","Sí, si el cable es corto"],0,"Con sus 50 Ω internos: 3,3 ÷ 82 ≈ 40 mA. Además les llega continua.","¿Auriculares directo al chip?"),
{k:"real",t:"Cuidá tus oídos",a:"El navegador aplica un limitador, pero el nivel real depende también de tu equipo y del volumen del sistema.",b:"Una conexión floja o una realimentación pueden producir un pico repentino y fuerte. Probá siempre **primero con un altavoz chico y el volumen al mínimo**. Nunca estrenes un circuito con los auriculares puestos."},
Y(4,`La cadena está completa: oscilador, filtro, VCA, mezcla, acoplamiento y salida. Con esto termina el mundo analógico y empieza el digital.`)],
ev:[O("Una salida tiene 1 kΩ. ¿Qué entrada conviene?",["47 kΩ","1 kΩ","100 Ω"],0,"Al menos diez veces mayor."),O("¿Por qué no se conecta un altavoz directo a un pin?",["Pide mucha más corriente de la que el pin tolera","El pin no tiene voltaje","El altavoz solo acepta corriente alterna de la red"],0,"Impedancia muy baja: corriente muy alta.")]};
