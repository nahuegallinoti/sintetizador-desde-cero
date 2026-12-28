"use strict";
/* ============================================================================
   MONTAJES GUIADOS
   Cada paso tiene: t (consigna), why, hint, ok(a) y sol (piezas de referencia).
   ok() mira nodos y resultados de simulación, nunca agujeros concretos, así
   que cualquier montaje eléctricamente equivalente se acepta.
   ========================================================================== */
(function(root){
const W=(a,b,col="amarillo")=>({k:"wire",h:[a,b],col}),R=(a,b,v)=>({k:"res",h:[a,b],v}),C=(a,b,v=1e-7)=>({k:"cap",h:[a,b],v}),E=(a,b,v)=>({k:"ecap",h:[a,b],v}),L=(a,b,col="rojo")=>({k:"led",h:[a,b],col});
const RED=(a,b)=>W(a,b,"rojo"),BLU=(a,b)=>W(a,b,"azul"),GRN=(a,b)=>W(a,b,"verde");
const COLN=Array.from({length:30},(_,i)=>i+1);
/* ayudas de comprobación */
const strips=(a,n)=>COLN.flatMap(c=>["A"+c,"F"+c]).filter(h=>a.net(h)===n);
const other=(a,p,n)=>{const x=a.pin(p,0),y=a.pin(p,1);return x===n?y:y===n?x:null};
const chip=(a,k="hc14")=>a.of(k)[0];
const cp=(a,n,k)=>chip(a,k)?a.pin(chip(a,k),n-1):null;
const powered=(a,k,v,g)=>chip(a,k)&&cp(a,v,k)===a.P&&cp(a,g,k)===a.G;
const inA=(v,x,y)=>v>=x&&v<=y;
const range=(a,h,T=.05)=>a.freq(h,T);
const holeOf=(a,n)=>strips(a,n)[0];
const oscOK=(a,lo=500,hi=1500)=>{const f=range(a,holeOf(a,cp(a,2)));return f.pp>2&&inA(f.f,lo,hi)};
const probe=(a,ch,n)=>a.scope&&a.scope[ch]&&a.net(a.scope[ch])===n;
const met=(a,m,r,b)=>a.meter&&a.meter.mode===m&&a.meter.red&&a.meter.black&&(r===undefined||a.net(a.meter.red)===r)&&(b===undefined||a.net(a.meter.black)===b);

/* bloques de montaje reutilizados */
const RAIL=[BLU("T-29","B-29")];
const CHIP=[{k:"hc14",h:["F5"]}];
const POW=[RED("T+5","A5"),BLU("B-11","J11")];
const UNUSED=[BLU("B-7","J7"),BLU("B-9","J9"),BLU("T-10","A10"),BLU("T-8","A8"),BLU("T-6","A6")];
const DEC=[BLU("T-4","A4"),C("B4","B5")];
const TIM=[BLU("B-3","J3"),C("I3","I5")];
const FB=[R("G5","G6",1e4)];
const BASE=[...RAIL,...CHIP,...POW,...UNUSED,...DEC],OSC=[...BASE,...TIM,...FB];
const LED1=[RED("T+3","A3"),R("B3","B8",330),L("D8","D10"),BLU("T-10","A10")];

/* ayudas para los retos: miden el comportamiento, no la forma del montaje */
const memo=new Map(),once=(a,tag,fn)=>{const k=tag+JSON.stringify(a.parts.map(p=>[p.k,p.h,p.v,p.pos,p.on,p.col]));if(!memo.has(k)){if(memo.size>60)memo.clear();memo.set(k,fn())}return memo.get(k)};
const strip=h=>root.Proto_strip(h),nodeOf=h=>strip(h)==="T-"?"gnd":strip(h);
/* Ganancia entre dos agujeros: reemplaza al oscilador por un seno de 1 V */
const gain=(a,from,to,f)=>once(a,["g",from,to,f].join(),()=>{const r=a.sim(.012+3/f,{rec:to,from:.012,dt:Math.min(1e-5,1/f/100),edit:nl=>{for(let i=nl.length;i--;)if(nl[i].type==="INV")nl.splice(i,1);nl.push({type:"V",n:[nodeOf(from),"gnd"],fn:t=>1.5+Math.sin(2*Math.PI*f*t),f,rs:1})}}).rec;return r.pp/2});
const pinHole=(a,n)=>{const p=chip(a);return p&&root.Proto.pinsOf(p)[n-1]};

const s_free={hint:"Los condensadores y entradas llevan a masa con cables azules. Tocá dos agujeros: uno del carril − y otro de la tira que corresponde."};
const LABS={
proto:{title:"Mapa de contactos",strips:true,parts:["wire"],steps:[
  {t:"Llevá 3,3 V a la tira A–E de la columna 5.",why:"Un cable desde cualquier agujero del carril + superior hasta A5, B5, C5, D5 o E5: los cinco son el mismo punto.",ok:a=>a.net("A5")===a.P,sol:[RED("T+5","A5")],hint:"Elegí Cable, tocá un agujero del carril rojo de arriba y después C5, por ejemplo."},
  {t:"Hacé que la tira F–J de la columna 5 también reciba 3,3 V.",why:"La ranura central separa las dos mitades. Hace falta un puente.",ok:a=>a.net("F5")===a.P,sol:[W("E5","F5","naranja")],hint:"Un cable corto de E5 a F5 salta la ranura."},
  {t:"Uní el carril − de abajo con el − de arriba.",why:"Los cuatro carriles son independientes de fábrica. La fuente solo está conectada a los de arriba.",ok:a=>a.net("B-1")===a.G,sol:RAIL}],
  end:"Ya sabés leer la placa: pasá el cursor sobre cualquier agujero y se ilumina todo lo que está unido a él.",
  tries:[{q:"¿Y si uno el carril + con el − por error?",a:"Es un cortocircuito: un camino sin resistencia entre los dos polos. La corriente sube hasta donde la fuente aguante. Acá la fuente se protege; una batería de litio podría incendiarse.",do:m=>m.add(W("T+15","T-15","gris"))},{q:"¿Cambia algo si muevo el cable de C5 a A5?",a:"Eléctricamente nada: es la misma tira metálica. Solo cambia cuánto espacio te queda libre."}]},
puentes:{title:"Repartir alimentación y comprobarla",strips:true,parts:["wire"],start:[],steps:[
  {t:"Uní los dos carriles −, el de arriba y el de abajo.",why:"Vas a necesitar GND en ambos lados del chip.",ok:a=>a.net("B-1")===a.G,sol:RAIL},
  {t:"Uní los dos carriles +.",why:"Usá otro cable, sin mezclar + con −.",ok:a=>a.net("B+1")===a.P&&a.P!==a.G,sol:[RED("T+30","B+30")]},
  {t:"Apagá la fuente.",why:"La continuidad se mide siempre sin alimentación.",ok:a=>!a.power,power:false},
  {t:"Comprobá con el multímetro en continuidad que los dos carriles − estén unidos.",why:"Una punta en cada carril. Tiene que pitar.",hint:"Abrí el multímetro, elegí Continuidad, y arrastrá las puntas: roja en el − de arriba, negra en el − de abajo.",ok:a=>met(a,"C",a.G,a.G)&&a.meter.red[0]!==a.meter.black[0]&&a.reading()<30,meter:{mode:"C",red:"T-12",black:"B-12"}}],
  end:"Alimentación repartida y verificada. Este es el primer paso de todos los montajes que siguen.",
  tries:[{q:"¿Qué pasa si mido entre + y − con todo apagado?",a:"Sin pitido, OL (fuera de rango): no hay camino entre ellos. Si pitara, tendrías un corto y no deberías encender la fuente. Es la comprobación más importante antes de alimentar cualquier placa.",do:(m,b)=>{b.meter={mode:"C",red:"T+12",black:"T-12",ema:null}}}]},
resist:{title:"Colocar y medir una resistencia",strips:true,parts:["res","wire"],steps:[
  {t:"Colocá una resistencia de 330 Ω entre dos columnas distintas.",why:"Cada pata tiene que quedar en una tira diferente.",ok:a=>a.of("res",330).some(p=>a.pin(p,0)!==a.pin(p,1)),sol:[R("C5","C9",330)]},
  {t:"Apagá la fuente.",why:"El óhmetro usa su propia tensión de prueba.",ok:a=>!a.power,power:false},
  {t:"Medí la resistencia.",why:"Multímetro en Resistencia, una punta en la tira de cada pata.",ok:a=>met(a,"Ω")&&inA(a.reading(),320,340),meter:{mode:"Ω",red:"A5",black:"A9"}}],
  end:"330 Ω. En la mesa real leerías entre 314 y 347 Ω si la tolerancia es del 5 %.",
  tries:[{q:"¿Y si pongo las dos patas en la misma columna, A5 y E5?",a:"La tira metálica une sus extremos: la resistencia sigue ahí, pero en paralelo con un conductor. El multímetro marca 0 Ω y el circuito se comporta como si no existiera.",do:(m,b)=>{m.parts.find(p=>p.k==="res").h=["A5","E5"];b.meter={mode:"Ω",red:"B5",black:"C5",ema:null}}},
    {q:"¿Y si pongo dos de 330 Ω una detrás de la otra?",a:"En serie se suman: 660 Ω.",do:(m,b)=>{m.add(R("D9","D13",330));b.meter={mode:"Ω",red:"A5",black:"A13",ema:null}}},
    {q:"¿Y dos en paralelo?",a:"Hay dos caminos, así que la corriente pasa más fácil: 165 Ω, la mitad.",do:(m,b)=>{m.add(R("D5","D9",330));b.meter={mode:"Ω",red:"A5",black:"A9",ema:null}}}]},
led:{title:"Encender un LED sin quemarlo",parts:["wire","res","led"],steps:[
  {t:"Llevá 3,3 V a una columna libre.",why:"Cable rojo desde el carril + superior.",ok:a=>strips(a,a.P).length>0,sol:[RED("T+3","A3")]},
  {t:"Conectá una resistencia de 330 Ω desde esa columna hasta otra vacía.",why:"Va a fijar cuánta corriente circula.",ok:a=>a.of("res",330).some(p=>{const o=other(a,p,a.P);return o&&o!==a.G&&o!==a.P}),sol:[R("B3","B8",330)]},
  {t:"Poné el LED: ánodo (A, la pata larga) en la columna de la resistencia, cátodo (K) en otra.",why:"El LED conduce en un solo sentido.",ok:a=>a.of("led").some(l=>a.of("res").some(r=>other(a,r,a.P)===a.pin(l,0))&&a.pin(l,1)!==a.pin(l,0)),sol:[L("D8","D10")]},
  {t:"Cerrá el circuito llevando el cátodo a GND.",why:"Sin camino de vuelta no hay corriente.",ok:a=>a.led().some(i=>inA(i,1e-3,.02)),sol:[BLU("T-10","A10")]}],
  end:"El LED enciende con unos 4,4 mA. La resistencia se queda con lo que el LED no usa: 3,3 − 1,84 ≈ 1,46 V.",
  tries:[{q:"¿Y si saco la resistencia y pongo un cable?",a:"El LED no limita su corriente: por encima de su tensión directa, unas décimas de voltio más multiplican la corriente. En la realidad se quema en un instante.",do:m=>{const r=m.parts.find(p=>p.k==="res");r.k="wire";r.col="naranja"}},
    {q:"¿Y si invierto el LED?",a:"Queda polarizado al revés y bloquea. No pasa corriente y los 3,3 V enteros aparecen entre sus patas. A esta tensión baja no se daña.",do:m=>m.parts.find(p=>p.k==="led").h.reverse()},
    {q:"¿Y si cambio 330 Ω por 10 kΩ?",a:"La corriente baja a unos 0,15 mA. Enciende muy tenue: sirve para ver que R fija el brillo.",do:m=>{m.parts.find(p=>p.k==="res").v=1e4}},
    {q:"¿Y si pongo la resistencia después del LED, del lado de GND?",a:"Exactamente lo mismo. En serie la corriente es única, el orden no la cambia.",do:m=>{m.parts=m.parts.filter(p=>!["res","led"].includes(p.k));m.add(L("B3","B8"));m.add(R("D8","D10",330))}},
    {q:"¿Y si pongo dos LED rojos en serie?",a:"Necesitan unos 1,8 V cada uno, 3,6 V en total, y la fuente da 3,3 V. Casi no pasa corriente.",do:m=>{m.parts.find(p=>p.k==="led").h=["D8","D9"];m.add(L("C9","C10"))}},
    {q:"¿Y un LED azul?",a:"Pide unos 3 V, así que a la resistencia le quedan apenas décimas. Enciende poco. Por eso el color importa al calcular R.",do:m=>{m.parts.find(p=>p.k==="led").col="azul"}}]},
paralelo:{title:"Dos LED, dos ramas",parts:["wire","res","led"],start:LED1,steps:[
  {t:"Sumá una segunda resistencia de 330 Ω que salga de los mismos 3,3 V hacia otra columna.",why:"Cada rama en paralelo lleva la suya.",ok:a=>a.of("res",330).filter(p=>{const o=other(a,p,a.P);return o&&o!==a.G}).length>=2,sol:[R("C3","C15",330)]},
  {t:"Agregá un LED verde desde esa columna hacia GND.",why:"La segunda rama une los mismos dos nodos: 3,3 V y GND.",ok:a=>{const i=a.led();return i.length>=2&&i.every(x=>x>1e-3)},sol:[L("D15","D17","verde"),BLU("T-17","A17")]}],
  end:"Dos caminos entre los mismos dos nodos. Cada rama toma su corriente; la fuente entrega la suma.",
  tries:[{q:"¿Qué pasa con el otro si saco un LED?",a:"Sigue igual: su camino no depende del que quitaste. En serie se habrían apagado los dos.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="led"&&p.col==="rojo"))}},
    {q:"¿Y si comparten una sola resistencia?",a:"El LED con menor tensión directa (rojo) fija el voltaje del nodo y se lleva casi toda la corriente. El verde queda casi apagado.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="res"&&p.h[0]==="C3"));m.add(W("C8","C15","naranja"))}}]},
mV:{title:"Medir voltajes sin tocar el circuito",parts:["wire","res","led"],start:LED1,meter:{mode:"V"},steps:[
  {t:"Medí la caída del LED: roja en el ánodo, negra en el cátodo.",why:"El voltímetro va en paralelo: compara dos nodos.",hint:"Roja en cualquier agujero libre de la columna 8, negra en la 10.",ok:a=>{const l=a.of("led")[0];return l&&met(a,"V",a.pin(l,0),a.pin(l,1))&&inA(a.reading(),1.5,2.2)},meter:{mode:"V",red:"E8",black:"E10"}},
  {t:"Medí ahora la caída de la resistencia.",why:"Una punta en cada una de sus columnas.",hint:"Roja en la columna 3, negra en la 8.",ok:a=>{const r=a.of("res")[0];return r&&met(a,"V",a.P,other(a,r,a.P))&&inA(a.reading(),1,1.8)},meter:{mode:"V",red:"E3",black:"E8"}},
  {t:"Medí la fuente entera, de + a −.",why:"Las dos caídas anteriores tienen que sumar esto.",ok:a=>met(a,"V",a.P,a.G)&&inA(a.reading(),3,3.5),meter:{mode:"V",red:"T+20",black:"T-20"}}],
  end:"1,84 + 1,46 = 3,30 V. Lo que entrega la fuente se reparte completo entre los componentes de la rama: es la ley de voltajes de Kirchhoff.",
  tries:[{q:"¿Y si invierto las puntas?",a:"Marca lo mismo con signo negativo. No se rompe nada: te dice que la negra está en el punto más alto.",do:(m,b)=>{b.meter={mode:"V",red:"E10",black:"E8",ema:null}}},{q:"¿Y si apoyo las dos puntas en la columna 8?",a:"0 V: es un único nodo, no hay diferencia que medir.",do:(m,b)=>{b.meter={mode:"V",red:"A8",black:"E8",ema:null}}}]},
mO:{title:"Continuidad y resistencia, con la fuente apagada",strips:true,parts:["wire","res"],start:[R("C5","C9",330)],meter:{mode:"C"},steps:[
  {t:"Apagá la fuente.",why:"Medir ohmios con tensión da un número falso y puede dañar el instrumento.",ok:a=>!a.power,power:false},
  {t:"Buscá dos agujeros que piten sin haber puesto ningún cable.",why:"Dos agujeros de la misma tira.",ok:a=>met(a,"C")&&a.reading()<30&&a.meter.red!==a.meter.black,meter:{mode:"C",red:"A5",black:"E5"}},
  {t:"Comprobá que E5 y F5 no están unidos.",why:"Están a un paso, pero la ranura los separa.",ok:a=>met(a,"C")&&["E5","F5"].includes(a.meter.red)&&["E5","F5"].includes(a.meter.black)&&a.meter.red!==a.meter.black,meter:{mode:"C",red:"E5",black:"F5"}},
  {t:"Cambiá a Resistencia y medí la de 330 Ω.",why:"",ok:a=>met(a,"Ω")&&inA(a.reading(),320,340),meter:{mode:"Ω",red:"A5",black:"A9"}}],
  end:"Con esto podés verificar cualquier montaje antes de darle energía.",
  tries:[{q:"¿Por qué a veces una resistencia montada mide menos de su valor?",a:"Porque hay otro camino en paralelo y el óhmetro mide el conjunto. Acá se suma otra de 330 Ω en paralelo: lee 165 Ω. La solución es levantar una pata.",do:m=>m.add(R("D5","D9",330))}]},
mA:{title:"Medir corriente: abrir el camino",parts:["wire","res","led"],start:LED1,meter:{mode:"A"},steps:[
  {t:"Apagá la fuente antes de tocar el circuito.",ok:a=>!a.power,power:false},
  {t:"Quitá el cable rojo que lleva 3,3 V a la columna 3.",why:"Tocalo y elegí Quitar. El hueco que queda es donde va el instrumento.",ok:a=>!strips(a,a.P).length&&a.has("res"),edit:m=>{m.parts=m.parts.filter(p=>!(p.k==="wire"&&p.h.includes("T+3")))}},
  {t:"Poné el multímetro en el hueco (modo Corriente): roja en el carril +, negra en la columna 3. Encendé la fuente.",why:"Toda la corriente de la rama pasa ahora por dentro del instrumento.",ok:a=>a.power&&met(a,"A",a.P)&&inA(a.reading(),2e-3,8e-3),meter:{mode:"A",red:"T+3",black:"A3"},power:true}],
  end:"4,4 mA. Da lo mismo cortar antes o después del LED: en serie la corriente es una sola.",
  tries:[{q:"¿Qué pasa si pongo las puntas entre + y −, como si midiera voltaje?",a:"El amperímetro es casi un cable: provocás un cortocircuito y se quema el fusible interno. Es el error más frecuente con un multímetro. Al terminar, devolvé siempre la punta roja al borne V.",do:(m,b)=>{b.meter={mode:"A",red:"T+20",black:"T-20",ema:null}}}]},
reostato:{title:"Brillo regulable",parts:["wire","res","led","pot"],steps:[
  {t:"Desde 3,3 V, colocá una resistencia de 330 Ω hacia una columna libre.",why:"Es la protección mínima: cuando el potenciómetro llegue a 0 Ω, ella sola limita.",ok:a=>a.of("res",330).some(p=>{const o=other(a,p,a.P);return o&&o!==a.G}),sol:[RED("T+3","A3"),R("B3","B8",330)]},
  {t:"Colocá el potenciómetro de 10 kΩ con la pata 1 en esa columna.",why:"Sus tres patas ocupan columnas separadas.",hint:"Elegí Potenciómetro y tocá E8: las patas caen en las columnas 8, 10 y 12.",ok:a=>a.of("pot").some(p=>a.of("res").some(r=>other(a,r,a.P)===a.pin(p,0))),sol:[{k:"pot",h:["J8"],v:1e4,pos:.3},W("E8","F8")]},
  {t:"Conectá el ánodo del LED al cursor (pata 2) y el cátodo a GND.",ok:a=>a.led().some(i=>i>1e-4),sol:[...RAIL,L("G10","G15"),BLU("B-15","J15")]},
  {t:"Uní la pata 3 con el cursor.",why:"Si el cursor se levanta por suciedad, queda la pista entera en vez de un circuito abierto.",ok:a=>a.of("pot").some(p=>a.pin(p,1)===a.pin(p,2)),sol:[GRN("H10","H12")]},
  {t:"Girá el eje hasta que el LED quede al máximo.",why:"Tocá el potenciómetro y usá el deslizador.",ok:a=>a.of("pot").some(p=>(p.pos??.5)<.04),edit:m=>{m.parts.find(p=>p.k==="pot").pos=0}}],
  end:"Resistencia variable de dos terminales: eso es un reóstato. El mismo montaje va a regular el pitch del oscilador.",
  tries:[{q:"¿Y si saco la resistencia fija de 330 Ω?",a:"Con el eje al mínimo quedan 0 Ω entre la fuente y el LED: corriente excesiva.",do:m=>{const r=m.parts.find(p=>p.k==="res");r.k="wire";r.col="naranja"}}]},
divisor:{title:"Fabricar un voltaje a pedido",parts:["wire","pot","res"],meter:{mode:"V"},steps:[
  {t:"Colocá un potenciómetro de 10 kΩ con la pata 1 a 3,3 V y la pata 3 a GND.",why:"Los extremos de la pista van a los dos polos.",hint:"Con el potenciómetro en E8: cable del + a A8 y del − a A12.",ok:a=>a.of("pot").some(p=>[a.pin(p,0),a.pin(p,2)].includes(a.P)&&[a.pin(p,0),a.pin(p,2)].includes(a.G)),sol:[...RAIL,{k:"pot",h:["J8"],v:1e4,pos:.7},RED("T+8","A8"),W("E8","F8","rojo"),BLU("T-12","A12"),W("E12","F12","azul")]},
  {t:"Medí el cursor respecto de GND.",why:"Roja en la columna de la pata 2, negra en −.",ok:a=>a.of("pot").some(p=>met(a,"V",a.pin(p,1),a.G)),meter:{mode:"V",red:"G10",black:"T-20"}},
  {t:"Girá el eje hasta leer entre 1,6 y 1,7 V.",why:"La mitad de la pista, la mitad del voltaje.",ok:a=>a.of("pot").some(p=>met(a,"V",a.pin(p,1),a.G))&&inA(a.reading(),1.6,1.7),edit:m=>{m.parts.find(p=>p.k==="pot").pos=.5}}],
  end:"Este voltaje es lo que va a leer el ESP32 en cada perilla del panel.",
  tries:[{q:"¿Y si cuelgo una carga de 1 kΩ del cursor a GND?",a:"Queda en paralelo con el tramo inferior (5 kΩ) y el voltaje cae de 1,65 a unos 0,47 V. Un divisor solo mantiene su valor si lo que conectás tiene mucha más resistencia que él.",do:m=>{m.add(R("I10","I14",1e3));m.add(BLU("B-14","J14"))}},
    {q:"¿Y si conecto el cursor a GND?",a:"Al girar hacia el extremo de 3,3 V, la pista se acorta hasta casi 0 Ω entre + y −. El potenciómetro se quema.",do:m=>{m.add(BLU("B-10","H10"));m.parts.find(p=>p.k==="pot").pos=.02}}]},
rc:{title:"Ver cargarse un condensador",parts:["wire","res","ecap","btn"],scope:{tdiv:.5},steps:[
  {t:"Colocá un pulsador a caballo de la ranura y llevá 3,3 V a uno de sus lados.",why:"Las patas enfrentadas a través de la ranura ya están unidas por dentro. Pulsar une la izquierda con la derecha.",ok:a=>a.of("btn").some(b=>[a.pin(b,0),a.pin(b,2)].includes(a.P)),sol:[{k:"btn",h:["F5"]},RED("T+5","A5")]},
  {t:"Del otro lado del pulsador, una resistencia de 10 kΩ hacia una columna libre.",ok:a=>a.of("btn").some(b=>{const o=a.pin(b,0)===a.P?a.pin(b,2):a.pin(b,0);return a.of("res",1e4).some(r=>{const x=other(a,r,o);return x&&x!==a.G})}),sol:[R("C7","C12",1e4)]},
  {t:"Un electrolítico de 100 µF desde ahí hasta GND, con el + hacia la resistencia.",why:"Los electrolíticos tienen polaridad: la banda marca el negativo.",ok:a=>a.of("ecap",1e-4).some(c=>a.pin(c,1)===a.G&&a.of("res",1e4).some(r=>a.pin(r,0)===a.pin(c,0)||a.pin(r,1)===a.pin(c,0))),sol:[E("D12","D15",1e-4),BLU("T-15","A15")]},
  {t:"Apoyá CH1 en el + del condensador.",ok:a=>a.of("ecap").some(c=>probe(a,"a",a.pin(c,0))),scope:{a:"E12",tdiv:.5}},
  {t:"Mantené pulsado hasta superar 3 V.",why:"Tardará unos 2,4 segundos. τ = 10 kΩ × 100 µF = 1 s.",hint:"Tocá el pulsador para seleccionarlo y activá “Mantener pulsado”.",ok:a=>a.of("ecap").some(c=>(a.board?a.board.vavg[Proto_strip(c.h[0])]:a.of("btn").some(b=>b.on)?3.2:0)>3),edit:m=>{m.parts.find(p=>p.k==="btn").on=true}}],
  end:"Rápido al principio, lento al final: la corriente depende de lo que falta por cargar.",
  tries:[{q:"¿Qué pasa cuando suelto?",a:"El voltaje se queda. No hay camino para descargarse, salvo fugas. Un condensador puede seguir cargado con el equipo apagado.",do:m=>{m.parts.find(p=>p.k==="btn").on=false}},
    {q:"¿Y si agrego 47 kΩ en paralelo con el condensador?",a:"Al soltar se descarga por ahí con τ = 4,7 s. Con el botón apretado forma un divisor y ya no llega a 3,3 V, se queda en 2,7 V.",do:m=>{m.add(R("B12","B15",4.7e4))}},
    {q:"¿Y si cambio a 1 kΩ?",a:"Diez veces menos resistencia, diez veces más rápido: τ = 0,1 s.",do:m=>{m.parts.find(p=>p.k==="res").v=1e3}}]},
visor:{title:"Medir un oscilador con dos canales",parts:["wire","res","cap"],start:OSC,scope:{tdiv:5e-3},steps:[
  {t:"Apoyá CH1 en la salida del oscilador, pata 2 del chip.",why:"La columna 6 de la mitad inferior.",ok:a=>probe(a,"a",cp(a,2)),scope:{a:"J6"}},
  {t:"Apoyá CH2 en la entrada, pata 1.",ok:a=>probe(a,"b",cp(a,1)),scope:{b:"J5"}},
  {t:"Cambiá Tiempo/div hasta ver entre 2 y 6 ciclos completos.",why:"La señal dura poco más de 1 ms por ciclo y la pantalla tiene 10 divisiones.",ok:a=>a.scope&&inA(a.scope.tdiv,2e-4,5e-4),scope:{tdiv:2e-4}}],
  end:"Al cambiar la escala la frecuencia medida no se movió: solo cambió la ventana.",
  tries:[{q:"¿Qué diría un multímetro en este nodo?",a:"Marca el promedio, cerca de 1,4 V. No te enterarías de que hay una onda: por eso existe el osciloscopio.",do:(m,b)=>{b.meter={mode:"V",red:"J6",black:"B-20",ema:null}}}]},
inversor:{title:"Probar un inversor del 74HC14",parts:["hc14","wire","cap","pot","res","led"],start:RAIL,scope:{tdiv:.1},steps:[
  {t:"Colocá el 74HC14 a caballo de la ranura.",why:"Así cada pata queda en su propia tira. La muesca marca el lado de la pata 1.",ok:a=>a.has("hc14"),sol:CHIP},
  {t:"Alimentalo: pata 14 a 3,3 V y pata 7 a GND.",ok:a=>powered(a,"hc14",14,7),sol:POW},
  {t:"Un condensador de 100 nF entre la alimentación y GND, cerca de la pata 14.",why:"Desacoplo: entrega al instante los picos de corriente del chip.",ok:a=>a.between("cap",a.P,a.G,1e-7),sol:DEC},
  {t:"Llevá a la entrada (pata 1) el cursor de un potenciómetro conectado como divisor.",ok:a=>a.of("pot").some(p=>[a.pin(p,0),a.pin(p,2)].includes(a.P)&&[a.pin(p,0),a.pin(p,2)].includes(a.G)&&a.pin(p,1)===cp(a,1)),sol:[RED("T+30","B+30"),{k:"pot",h:["J15"],v:1e4,pos:.9},RED("B+14","F15"),BLU("B-20","F19"),GRN("F17","J5")]},
  {t:"De la salida (pata 2), 330 Ω y un LED hacia GND.",ok:a=>{const f=pos=>a.led_at(pos);return f(1)>1e-3&&f(0)<1e-5},sol:[R("H6","H12",330),L("I12","I13"),BLU("B-13","J13")]}],
  end:"Entrada alta, LED apagado. Entrada baja, LED encendido. Girá despacio en ambos sentidos: los puntos de cambio no coinciden, esa es la histéresis.",
  tries:[{q:"¿Y si dejo la entrada desconectada?",a:"Una entrada CMOS al aire tiene una resistencia enorme y capta cualquier campo eléctrico: puede leer 0, 1 u oscilar sola, y el chip consume de más. El simulador la muestra fija en 0 V, pero avisa.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="wire"&&p.h.includes("F17")))}}]},
bucle:{title:"Cerrar el bucle",parts:["wire","res","cap"],start:BASE,scope:{a:"J5",b:"J6",tdiv:5e-4},steps:[
  {t:"Conectá un condensador de 100 nF entre la entrada (pata 1) y GND.",why:"Sin él la entrada cambiaría al instante. Él pone el tiempo.",ok:a=>a.between("cap",cp(a,1),a.G,1e-7),sol:TIM},
  {t:"Uní la salida (pata 2) con la entrada (pata 1) mediante 10 kΩ.",why:"Este es el cable de realimentación, con una resistencia que regula cuánta corriente pasa.",ok:a=>a.between("res",cp(a,1),cp(a,2),1e4)&&oscOK(a),sol:FB}],
  end:"Oscila solo. Poné la velocidad en “500 veces más lento” y seguí la corriente: entra al condensador, y cuando la salida se invierte, vuelve por la misma resistencia.",
  tries:[{q:"¿Y si llevo la resistencia a la pata 4, la salida del inversor de al lado?",a:"La pata 4 está fija en alto (su entrada está a GND). El condensador se carga una vez y todo se detiene: el inversor 1 ya no puede influir sobre su propia entrada.",do:m=>{m.parts.find(p=>p.k==="res").h=["G5","G8"]}},
    {q:"¿Y si saco el condensador?",a:"En el modelo la salida cambia en cada paso de cálculo. En la realidad oscila a varios MHz, limitado por el retardo del chip y la capacidad parásita: inservible como nota.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="cap"&&p.h.includes("I5")))}},
    {q:"¿Y si reemplazo la resistencia por un cable?",a:"La salida queda unida a la entrada. Sin resistencia, cada cambio exige al chip corrientes altas para mover el condensador.",do:m=>{const r=m.parts.find(p=>p.k==="res");r.k="wire";r.col="naranja"}}]},
osc:{title:"El oscilador completo, desde cero",parts:["hc14","wire","res","cap"],steps:[
  {t:"Uní los dos carriles −.",ok:a=>a.net("B-1")===a.G,sol:RAIL},
  {t:"Colocá el 74HC14 sobre la ranura.",ok:a=>a.has("hc14"),sol:CHIP},
  {t:"Pata 14 a 3,3 V y pata 7 a GND.",why:"La 14 está arriba a la izquierda, la 7 abajo a la derecha.",ok:a=>powered(a,"hc14",14,7),sol:POW},
  {t:"Fijá a GND las cinco entradas que no usás: patas 3, 5, 9, 11 y 13.",why:"Solo las entradas. Las salidas (4, 6, 8, 10, 12) quedan libres.",ok:a=>[3,5,9,11,13].every(n=>[a.P,a.G].includes(cp(a,n))),sol:UNUSED},
  {t:"Desacoplo: 100 nF entre 3,3 V y GND junto al chip.",ok:a=>a.between("cap",a.P,a.G,1e-7),sol:DEC},
  {t:"Temporizador: 100 nF entre la pata 1 y GND.",ok:a=>a.between("cap",cp(a,1),a.G,1e-7),sol:TIM},
  {t:"Realimentación: 10 kΩ entre la pata 1 y la pata 2.",ok:a=>a.between("res",cp(a,1),cp(a,2),1e4)&&oscOK(a),sol:FB},
  {t:"Abrí el osciloscopio con CH1 en la pata 2 y escuchalo.",ok:a=>probe(a,"a",cp(a,2)),scope:{a:"J6",tdiv:5e-4}}],
  end:"Tu primer oscilador. Unos 940 Hz con umbrales típicos; con otro 74HC14 podría ser bastante distinto.",
  tries:[{q:"¿Y si conecto una salida sin usar a GND?",a:"Con su entrada en bajo, esa salida está en alto (3,3 V). Unirla a GND es un cortocircuito a través del chip: unos 60 mA, más del doble de lo permitido.",do:m=>m.add(BLU("B-8","J8"))},
    {q:"¿Y si pongo 1 MΩ en lugar de 10 kΩ?",a:"Cien veces más lento, unos 9 Hz. Dejás de oír una nota y oís golpes sueltos: es un LFO, un oscilador de baja frecuencia.",do:m=>{m.parts.find(p=>p.k==="res").v=1e6}},
    {q:"¿Y si saco el condensador de desacoplo?",a:"En la simulación nada cambia, y es un buen ejemplo de su límite: acá los cables no tienen inductancia. En una protoboard real el chip puede conmutar mal o ensuciar la señal.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="cap"&&p.h.includes("B5")))}}]},
pitch:{title:"Perilla de pitch",parts:["wire","res","pot","cap"],start:[...BASE,...TIM],scope:{a:"J6",tdiv:1e-3},steps:[
  {t:"Desde la salida (pata 2), 10 kΩ hacia una columna libre.",why:"Fija el tono más agudo posible y protege la salida.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==cp(a,1)&&o!==a.G&&o!==a.P}),sol:[R("G6","G13",1e4)]},
  {t:"Potenciómetro de 100 kΩ con la pata 1 en esa columna.",hint:"Cambiá el valor a 100 kΩ antes de colocarlo.",ok:a=>a.of("pot",1e5).some(p=>a.of("res",1e4).some(r=>other(a,r,cp(a,2))===a.pin(p,0))),sol:[{k:"pot",h:["J13"],v:1e5,pos:.4}]},
  {t:"Llevá el cursor (pata 2) a la entrada del inversor, pata 1.",ok:a=>a.of("pot").some(p=>a.pin(p,1)===cp(a,1)),sol:[GRN("H15","H5")]},
  {t:"Uní la pata 3 del potenciómetro con el cursor.",ok:a=>a.of("pot").some(p=>a.pin(p,1)===a.pin(p,2)),sol:[GRN("G15","G17")]},
  {t:"Girá la perilla hasta obtener entre 200 y 240 Hz.",why:"Escuchá CH1 mientras girás.",hint:"R total cerca de 43 kΩ: el potenciómetro alrededor del 33 %.",ok:a=>oscOK(a,200,240),edit:m=>{m.parts.find(p=>p.k==="pot").pos=.33}}],
  end:"Un instrumento con una perilla. 220 Hz es un La (La3 en notación científica).",
  tries:[{q:"¿Y si elimino la resistencia fija de 10 kΩ?",a:"Con la perilla al mínimo la salida queda unida casi directamente a la entrada: frecuencia descontrolada y corriente alta en el chip.",do:m=>{const r=m.parts.find(p=>p.k==="res");r.k="wire";r.col="naranja";m.parts.find(p=>p.k==="pot").pos=0}},
    {q:"¿Y si conecto la pata 3 a GND, como en un divisor?",a:"Aparece un camino a masa que roba corriente de carga. La entrada ya no alcanza el umbral superior en buena parte del recorrido y la oscilación se detiene.",do:m=>{const w=m.parts.find(p=>p.k==="wire"&&p.h.includes("G17"));w.h=["G17","B-17"];w.col="azul"}}]},
paso_bajo:{title:"Suavizar la cuadrada",parts:["wire","res","cap"],start:OSC,scope:{a:"J6",tdiv:5e-4},steps:[
  {t:"De la salida del oscilador, 4,7 kΩ hacia una columna libre.",why:"La señal entra al filtro por acá.",ok:a=>a.of("res",4700).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==a.G&&o!==cp(a,1)}),sol:[R("H6","H20",4700)]},
  {t:"Desde esa columna, 100 nF a GND.",why:"Para los cambios rápidos el condensador es un camino fácil a masa.",ok:a=>a.of("res",4700).some(r=>{const o=other(a,r,cp(a,2));return o&&a.between("cap",o,a.G,1e-7)}),sol:[C("I20","I22"),BLU("B-22","J22")]},
  {t:"Poné CH2 en el nodo filtrado y compará.",ok:a=>a.of("res",4700).some(r=>probe(a,"b",other(a,r,cp(a,2)))),scope:{b:"F20"}}],
  end:"La salida es el voltaje del condensador. Elegí Oír CH2 para escuchar la versión filtrada.",
  tries:[{q:"¿Y si intercambio R y C?",a:"Se convierte en paso alto: pasan los cambios bruscos y se pierde lo lento.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="res"&&p.v===4700)&&!(p.k==="cap"&&p.h.includes("I20")));m.add(C("H6","H20"));m.add(R("I20","I22",4700))}},
    {q:"¿Y si saco la resistencia y dejo un cable?",a:"El condensador queda colgado directo de la salida del chip. No filtra y le exige picos de corriente en cada flanco.",do:m=>{const r=m.parts.find(p=>p.k==="res"&&p.v===4700);r.k="wire";r.col="naranja"}},
    {q:"¿Y si saco el condensador?",a:"Sin camino a masa no circula corriente por R, así que no hay caída: la señal sale igual que entró.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="cap"&&p.h.includes("I20")))}}]},
corte:{title:"Perilla de cutoff",parts:["wire","res","pot","cap"],start:OSC,scope:{a:"J6",tdiv:5e-4},steps:[
  {t:"De la salida del oscilador, 1 kΩ hacia una columna libre.",why:"Fija el corte más alto y evita cargar demasiado al chip.",ok:a=>a.of("res",1e3).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==a.G&&o!==cp(a,1)}),sol:[R("H6","H20",1e3)]},
  {t:"Potenciómetro de 10 kΩ como reóstato: pata 1 a esa columna, patas 2 y 3 unidas.",ok:a=>a.of("pot",1e4).some(p=>a.pin(p,1)===a.pin(p,2)&&a.of("res",1e3).some(r=>other(a,r,cp(a,2))===a.pin(p,0))),sol:[{k:"pot",h:["J20"],v:1e4,pos:.3},GRN("H22","H24")]},
  {t:"Del cursor, 100 nF a GND. Ese es el nodo de salida.",ok:a=>a.of("pot").some(p=>a.between("cap",a.pin(p,1),a.G,1e-7)&&a.pin(p,1)!==cp(a,1)),sol:[C("G22","G26"),BLU("B-26","J26")]},
  {t:"CH2 en la salida filtrada. Girá la perilla y escuchá.",ok:a=>a.of("pot").some(p=>probe(a,"b",a.pin(p,1))||probe(a,"a",a.pin(p,1))),scope:{b:"F22"}}],
  end:"La frecuencia no cambió: la perilla solo decide cuánto brillo deja pasar.",
  tries:[{q:"¿Qué pasa si conecto una carga de 1 kΩ a la salida?",a:"La carga forma un divisor con la resistencia del filtro: baja el volumen y además desplaza el corte. Por eso después del filtro conviene un buffer.",do:m=>{m.add(R("I22","I27",1e3));m.add(BLU("B-27","J27"))}}]},
paso_alto:{title:"Quedarse solo con los flancos",parts:["wire","res","cap"],start:OSC,scope:{a:"J6",tdiv:5e-4},steps:[
  {t:"De la salida del oscilador, un condensador de 100 nF hacia una columna libre.",why:"Ahora el condensador está en serie con la señal.",ok:a=>a.of("cap",1e-7).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==a.G}),sol:[C("H6","H20")]},
  {t:"Desde esa columna, 4,7 kΩ a GND.",ok:a=>a.of("cap",1e-7).some(r=>{const o=other(a,r,cp(a,2));return o&&a.between("res",o,a.G,4700)}),sol:[R("I20","I22",4700),BLU("B-22","J22")]},
  {t:"CH2 en el nodo entre los dos.",ok:a=>a.of("cap",1e-7).some(r=>probe(a,"b",other(a,r,cp(a,2)))),scope:{b:"F20"}}],
  end:"Fijate que la salida baja de 0 V: el condensador traslada los cambios, no el nivel. Un pin de ESP32 no toleraría esos valores negativos.",
  tries:[{q:"¿Y si saco la resistencia a GND?",a:"El nodo queda flotando, sin camino para fijar su nivel medio. No hay filtro y el voltaje queda indefinido.",do:m=>{m.parts=m.parts.filter(p=>!(p.k==="res"&&p.v===4700))}}]},
acople:{title:"Quitar la continua",parts:["wire","res","cap"],start:OSC,scope:{a:"J6",tdiv:5e-4},meter:{mode:"V"},steps:[
  {t:"Medí con el multímetro el promedio de la salida (pata 2) respecto de GND.",why:"Es la componente continua de la cuadrada.",ok:a=>met(a,"V",cp(a,2),a.G)&&inA(a.reading(),1,2.2),meter:{mode:"V",red:"I6",black:"B-20"}},
  {t:"Poné 1 µF en serie desde la salida y 10 kΩ de ahí a GND.",why:"La resistencia representa la entrada de la etapa siguiente.",ok:a=>a.of("cap",1e-6).some(r=>{const o=other(a,r,cp(a,2));return o&&a.between("res",o,a.G,1e4)}),sol:[C("H6","H20",1e-6),R("I20","I22",1e4),BLU("B-22","J22")]},
  {t:"Medí el promedio del otro lado del condensador.",ok:a=>a.of("cap",1e-6).some(r=>met(a,"V",other(a,r,cp(a,2)),a.G)&&Math.abs(a.reading())<.12),meter:{mode:"V",red:"G20",black:"B-20"},scope:{b:"F20"}}],
  end:"La forma es casi la misma, pero ahora oscila alrededor de 0 V. Tarda unas centésimas en centrarse: el condensador se está cargando con el valor medio.",
  tries:[{q:"¿Y si uso 10 nF en vez de 1 µF?",a:"El corte sube de 16 Hz a 1,6 kHz: además de la continua, te comés los graves.",do:m=>{m.parts.find(p=>p.k==="cap"&&p.v===1e-6).v=1e-8}}]},
npn:{title:"Un transistor como interruptor",parts:["wire","res","led","npn","btn"],steps:[
  {t:"Colocá el BC547 y llevá su emisor (E) a GND.",why:"Mirando la cara plana, de izquierda a derecha: colector, base, emisor.",ok:a=>a.of("npn").some(t=>a.pin(t,2)===a.G),sol:[{k:"npn",h:["C12"]},BLU("T-14","A14")]},
  {t:"De 3,3 V, 330 Ω y un LED hasta el colector.",why:"La carga va entre la alimentación y el transistor.",ok:a=>a.of("npn").some(t=>a.of("led").some(l=>a.pin(l,1)===a.pin(t,0)&&a.between("res",a.P,a.pin(l,0),330))),sol:[RED("T+4","A4"),R("B4","B9",330),L("D9","D12")]},
  {t:"Un pulsador a 3,3 V y desde él 10 kΩ hasta la base.",why:"La base es una unión de diodo a unos 0,7 V: la resistencia limita su corriente a unos 0,25 mA.",ok:a=>a.of("npn").some(t=>a.of("res",1e4).some(r=>{const o=other(a,r,a.pin(t,1));return o&&a.of("btn").some(b=>[a.pin(b,0),a.pin(b,2)].includes(a.P)&&[a.pin(b,0),a.pin(b,2)].includes(o))})),sol:[{k:"btn",h:["F20"]},RED("T+22","A22"),R("B13","B20",1e4)]},
  {t:"100 kΩ entre la base y GND.",why:"Con el botón suelto, define la base en 0 V.",ok:a=>a.of("npn").some(t=>a.between("res",a.pin(t,1),a.G,1e5))&&a.led(true)[0]>2e-3&&a.led(false)[0]<1e-5,sol:[R("E13","E14",1e5)]}],
  end:"Pulsá y compará: 0,25 mA en la base gobiernan unos 4 mA en el LED.",
  tries:[{q:"¿Y si quito la resistencia de base?",a:"La unión base-emisor intenta quedarse con 3,3 V y pasa una corriente destructiva.",do:m=>{const r=m.parts.find(p=>p.k==="res"&&p.v===1e4);r.k="wire";r.col="naranja";m.parts.find(p=>p.k==="btn").on=true}},
    {q:"¿Y si uso 1 MΩ en la base?",a:"Junto a los 100 kΩ, la base ni llega a 0,6 V: el transistor no conduce. Con una resistencia intermedia quedaría a medias, en zona activa, justo donde trabaja como amplificador.",do:m=>{m.parts.find(p=>p.k==="res"&&p.v===1e4).v=1e6;m.parts.find(p=>p.k==="btn").on=true}}]},
buffer:{title:"Un buffer para no cargar la señal",parts:["wire","res","opa"],start:[...RAIL,{k:"pot",h:["J3"],v:1e5,pos:.5},RED("T+3","A3"),W("E3","F3","rojo"),BLU("B-8","F7"),R("H5","H9",1e4),BLU("B-9","J9")],meter:{mode:"V",red:"G5",black:"B-20"},steps:[
  {t:"Mirá la lectura: el cursor debería dar 1,65 V, pero la carga de 10 kΩ lo hunde. Colocá el MCP6002 con la pata 1 en la columna 14.",ok:a=>a.has("opa"),sol:[{k:"opa",h:["F14"]}]},
  {t:"Alimentalo: pata 8 a 3,3 V, pata 4 a GND.",ok:a=>powered(a,"opa",8,4),sol:[RED("T+14","A14"),BLU("B-17","J17")]},
  {t:"Uní la salida (pata 1) con la entrada − (pata 2).",why:"Realimentación negativa total: la salida copia a la entrada +.",ok:a=>cp(a,1,"opa")===cp(a,2,"opa"),sol:[GRN("G14","G15")]},
  {t:"Llevá el cursor del potenciómetro a la entrada + (pata 3) y mudá la carga de 10 kΩ a la salida.",why:"Quitá la carga del cursor y conectala entre la pata 1 y GND.",ok:a=>{const p=a.of("pot")[0];if(!p||a.pin(p,1)!==cp(a,3,"opa")||!a.between("res",cp(a,1,"opa"),a.G,1e4)||a.between("res",a.pin(p,1),a.G))return false;return true},edit:m=>{m.parts=m.parts.filter(p=>!(p.k==="res"))},sol:[W("I5","I16"),R("H14","H10",1e4),W("H9","I10","azul")]},
  {t:"Medí la salida.",ok:a=>met(a,"V",cp(a,1,"opa"),a.G)&&inA(a.reading(),1.55,1.75),meter:{mode:"V",red:"I14",black:"B-20"}}],
  end:"1,65 V con la misma carga. El operacional pone la corriente; el divisor solo pone la referencia. La otra mitad del chip está sin usar: en un montaje definitivo se conecta también como seguidor con la entrada a GND.",
  tries:[{q:"¿Y si conecto la realimentación a la entrada + en vez de la −?",a:"La salida refuerza cualquier diferencia en lugar de corregirla y se va a un extremo, 0 o 3,3 V. Realimentación positiva: así funciona un comparador con histéresis, no un amplificador.",do:m=>{const g=m.parts.find(p=>p.k==="wire"&&p.h.includes("G15"));g.h=["G14","H16"];m.parts.find(p=>p.k==="wire"&&p.h.includes("I16")).h=["I5","I15"]}}]},
envolvente:{title:"Una envolvente con dos resistencias",parts:["wire","res","ecap","dio","btn"],scope:{tdiv:.1},start:[...RAIL,{k:"btn",h:["F5"]},RED("T+5","A5")],steps:[
  {t:"Del lado libre del pulsador, un diodo hacia una columna nueva (ánodo al pulsador).",why:"Deja entrar la carga e impide que vuelva por ahí.",ok:a=>a.of("dio").some(d=>a.of("btn").some(b=>[a.pin(b,0),a.pin(b,2)].includes(a.pin(d,0))&&a.pin(d,0)!==a.P)),sol:[{k:"dio",h:["C7","C10"]}]},
  {t:"Del cátodo, 4,7 kΩ hacia el + de un electrolítico de 10 µF, con el − a GND.",why:"R de ataque: 4,7 kΩ × 10 µF = 47 ms.",ok:a=>a.of("ecap",1e-5).some(c=>a.pin(c,1)===a.G&&a.of("dio").some(d=>a.between("res",a.pin(d,1),a.pin(c,0),4700))),sol:[R("B10","B15",4700),E("D15","D18",1e-5),BLU("T-18","A18")]},
  {t:"47 kΩ en paralelo con el condensador.",why:"R de liberación: 47 kΩ × 10 µF = 0,47 s.",ok:a=>a.of("ecap",1e-5).some(c=>a.between("res",a.pin(c,0),a.G,4.7e4)),sol:[R("C15","C18",4.7e4)]},
  {t:"CH1 en el + del condensador. Pulsá y soltá.",ok:a=>a.of("ecap").some(c=>probe(a,"a",a.pin(c,0))),scope:{a:"E15",tdiv:.1}}],
  end:"Sube rápido y cae despacio: ataque y liberación. Conectado al control de un VCA, le da forma a la nota.",
  tries:[{q:"¿Y si saco el diodo y pongo un cable?",a:"Con el botón suelto el pulsador ya corta el camino, así que casi no cambia. El diodo se vuelve imprescindible cuando la señal de tecla viene de una salida lógica, que al bajar a 0 V descargaría el condensador por la R de ataque.",do:m=>{const d=m.parts.find(p=>p.k==="dio");d.k="wire";d.col="naranja"}},{q:"¿Y si quiero un ataque lento, de medio segundo?",a:"Subí la resistencia de ataque a 47 kΩ. Ojo: como la de liberación también es de 47 kΩ, el máximo cae a la mitad (divisor).",do:m=>{m.parts.find(p=>p.k==="res"&&p.v===4700).v=4.7e4}}]},
mezcla:{title:"Mezclar dos osciladores",parts:["wire","res"],start:[...RAIL,...CHIP,...POW,...UNUSED.filter(w=>!w.h.includes("J7")),...DEC,...TIM,...FB,R("G7","G8",2.2e4),C("I7","I13",4.7e-8),BLU("B-13","J13")],scope:{a:"J6",b:"J8",tdiv:1e-3},steps:[
  {t:"De la salida del primer oscilador (pata 2), 10 kΩ hacia una columna libre.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==cp(a,1)&&o!==a.G}),sol:[R("H6","H20",1e4)]},
  {t:"De la salida del segundo (pata 4), otra de 10 kΩ hacia la misma columna.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==cp(a,1)&&a.between("res",o,cp(a,4),1e4)}),sol:[R("F20","J8",1e4)]},
  {t:"Desde esa columna, 10 kΩ a GND y CH1 en la mezcla.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,cp(a,2));return o&&o!==cp(a,1)&&a.between("res",o,a.G,1e4)&&probe(a,"a",o)}),sol:[R("I20","I22",1e4),BLU("B-22","J22")],scope:{a:"G20"}}],
  end:"Cuatro escalones: ninguno alto, uno, el otro, o ambos. Cada oscilador sigue a su ritmo porque las resistencias los aíslan.",
  tries:[{q:"¿Y si uno las dos salidas con un cable?",a:"Cuando una está en 3,3 V y la otra en 0 V, se enfrentan a través de unos 100 Ω internos: 33 mA, por encima del límite del chip. La señal queda a medio camino y no es una suma.",do:m=>m.add(W("J6","I8","naranja"))}]},
salida:{title:"Preparar una salida de línea",parts:["wire","res","cap"],start:[...OSC,R("H6","H18",4700),C("I18","I16"),BLU("B-16","J16")],scope:{a:"F18",tdiv:5e-4},steps:[
  {t:"Del nodo filtrado, 1 µF en serie hacia una columna libre.",why:"Bloquea la continua.",ok:a=>a.of("cap",1e-6).length>0&&a.of("res",4700).some(r=>{const o=other(a,r,cp(a,2));return a.of("cap",1e-6).some(c=>other(a,c,o))}),sol:[C("G18","G22",1e-6)]},
  {t:"Desde ahí, 47 kΩ hacia otra columna y de ella 10 kΩ a GND.",why:"Atenuador: baja la señal al orden de una entrada de línea.",ok:a=>a.of("cap",1e-6).some(c=>[0,1].some(i=>{const x=a.pin(c,i);return a.of("res",4.7e4).some(r=>{const y=other(a,r,x);return y&&a.between("res",y,a.G,1e4)})})),sol:[R("H22","H26",4.7e4),R("I26","I28",1e4),BLU("B-28","J28")]},
  {t:"CH1 en la salida: debe estar centrada en 0 V y por debajo de 1 V pico a pico.",ok:a=>a.of("res",4.7e4).some(r=>[0,1].some(i=>{const y=a.pin(r,i);return a.between("res",y,a.G,1e4)&&probe(a,"a",y)})),scope:{a:"F26"}}],
  end:"Centrada en cero y a un nivel de línea seguro. Sigue sin poder mover unos auriculares: su baja impedancia aplastaría esta señal. Para eso está el amplificador.",
  tries:[{q:"¿Qué pasa si conecto unos auriculares de 32 Ω acá?",a:"32 Ω contra 47 kΩ: queda menos de una milésima parte de la señal. No se rompe nada, pero no se oye. Hace falta un amplificador que entregue corriente.",do:m=>{m.parts.find(p=>p.k==="res"&&p.h.includes("I26")).v=32}}]},
pulsador:{title:"Botón con pull-up",parts:["wire","res","btn"],start:RAIL,meter:{mode:"V"},steps:[
  {t:"De 3,3 V, 10 kΩ hacia una columna libre: será el nodo que lee el pin.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,a.P);return o&&o!==a.G}),sol:[RED("T+4","A4"),R("B4","B10",1e4)]},
  {t:"Pulsador entre ese nodo y GND.",ok:a=>a.of("res",1e4).some(r=>{const o=other(a,r,a.P);return a.of("btn").some(b=>{const s=[a.pin(b,0),a.pin(b,2)];return s.includes(o)&&s.includes(a.G)})}),sol:[{k:"btn",h:["F10"]},BLU("T-12","A12")]},
  {t:"Multímetro en el nodo: 3,3 V con el botón suelto.",ok:a=>a.of("res",1e4).some(r=>met(a,"V",other(a,r,a.P),a.G))&&a.reading()>3.2,meter:{mode:"V",red:"D10",black:"T-20"}},
  {t:"Mantenelo pulsado y mirá la lectura.",ok:a=>a.of("btn").some(b=>b.on),edit:m=>{m.parts.find(p=>p.k==="btn").on=true}}],
  end:"Suelto lee 1, pulsado lee 0. Lógica invertida: es lo normal con pull-up.",
  tries:[{q:"¿Y si saco la resistencia y dejo solo el botón?",a:"Suelto, el pin queda al aire y lee ruido: notas fantasma. La resistencia le da un valor por defecto.",do:m=>{m.parts=m.parts.filter(p=>p.k!=="res");m.parts.find(p=>p.k==="btn").on=false}},
    {q:"¿Y si pongo un cable en lugar de la resistencia?",a:"Al pulsar unís 3,3 V con GND: cortocircuito.",do:m=>{const r=m.parts.find(p=>p.k==="res");r.k="wire";r.col="rojo";m.parts.find(p=>p.k==="btn").on=true}}]},
adc:{title:"Una perilla lista para el ESP32",parts:["wire","pot","cap","res"],start:RAIL,meter:{mode:"V"},steps:[
  {t:"Potenciómetro de 10 kΩ como divisor entre 3,3 V y GND.",ok:a=>a.of("pot",1e4).some(p=>[a.pin(p,0),a.pin(p,2)].includes(a.P)&&[a.pin(p,0),a.pin(p,2)].includes(a.G)),sol:[{k:"pot",h:["J8"],v:1e4,pos:.6},RED("T+8","A8"),W("E8","F8","rojo"),BLU("B-13","F12")]},
  {t:"100 nF entre el cursor y GND.",why:"Reserva local para el instante en que el ADC toma la muestra, y filtro de ruido.",ok:a=>a.of("pot").some(p=>a.between("cap",a.pin(p,1),a.G,1e-7)),sol:[C("G10","G15"),BLU("B-15","J15")]},
  {t:"Medí el cursor y llevalo a menos de 0,2 V.",why:"Verificá que el recorrido completo quede dentro de 0 a 3,3 V.",ok:a=>a.power&&a.of("pot").some(p=>met(a,"V",a.pin(p,1),a.G))&&a.reading()<.2,meter:{mode:"V",red:"I10",black:"B-20"},edit:m=>{const p=m.parts.find(p=>p.k==="pot");p.pos=.98}}],
  end:"El cursor va a un pin de ADC1 (GPIO1, 2 o 4 a 10). Todavía no lo conectes: primero verificá con el multímetro que nunca supere 3,3 V.",
  tries:[{q:"¿Y si uso un potenciómetro de 1 MΩ?",a:"El divisor quedaría con una resistencia equivalente de hasta 250 kΩ. El ADC necesita cargar su condensador interno en microsegundos y leería mal. Entre 1 y 10 kΩ es lo habitual."}]},
voz:{title:"La primera voz completa",parts:["hc14","wire","res","cap","pot"],start:RAIL,scope:{a:"J6",tdiv:1e-3},steps:[
  {t:"Alimentación: 74HC14 colocado, pata 14 a 3,3 V, 7 a GND, entradas libres a GND y desacoplo.",ok:a=>powered(a,"hc14",14,7)&&[3,5,9,11,13].every(n=>[a.P,a.G].includes(cp(a,n)))&&a.between("cap",a.P,a.G,1e-7),sol:[...CHIP,...POW,...UNUSED,...DEC]},
  {t:"Oscilador con perilla de pitch: 100 nF, 10 kΩ y potenciómetro de 100 kΩ.",ok:a=>a.of("pot",1e5).some(p=>a.pin(p,1)===cp(a,1))&&oscOK(a,60,1200),sol:[...TIM,R("G6","G13",1e4),{k:"pot",h:["J13"],v:1e5,pos:.35},GRN("H15","H5"),GRN("G15","G17")]},
  {t:"Filtro paso bajo: 4,7 kΩ y 100 nF.",ok:a=>a.of("res",4700).some(r=>{const o=other(a,r,cp(a,2));return o&&a.between("cap",o,a.G,1e-7)}),sol:[R("H6","H20",4700),C("I20","I22"),BLU("B-22","J22")]},
  {t:"Salida: 1 µF en serie, después 47 kΩ y 10 kΩ a GND.",ok:a=>a.of("res",4.7e4).some(r=>[0,1].some(i=>a.between("res",a.pin(r,i),a.G,1e4)&&a.of("cap",1e-6).some(c=>other(a,c,a.pin(r,1-i))))),sol:[C("G20","G24",1e-6),R("H24","H27",4.7e4),R("I27","I29",1e4),BLU("B-30","J29")]},
  {t:"CH1 en la salida final y escuchala.",ok:a=>a.of("res",4.7e4).some(r=>[0,1].some(i=>a.between("res",a.pin(r,i),a.G,1e4)&&probe(a,"a",a.pin(r,i)))),scope:{a:"F27"}}],
  end:"Fuente, oscilador, filtro y salida: la cadena entera del sintetizador en una placa."},
/* ---- retos: un objetivo medible y muchas soluciones posibles ---- */
reto_led:{title:"Reto: un LED que gaste poco",reto:1,parts:["wire","res","led"],steps:[
  {t:"Encendé un LED rojo con una corriente de entre 1 y 2 mA.",why:"No hay una única respuesta. Calculá R con lo que le queda después de los 1,8 V del LED y elegí un valor que caiga en el rango.",hint:"Quedan 1,5 V para la resistencia. Con 1 kΩ circulan 1,5 mA. También valen dos resistencias en serie.",
   ok:a=>a.of("led").length===1&&a.led().some(i=>inA(i,1e-3,2e-3)),sol:[RED("T+3","A3"),R("B3","B8",1e3),L("D8","D10"),BLU("T-10","A10")]}],
  end:"Con 1,5 mA un LED moderno se ve perfectamente. Dieciséis así gastan 24 mA en lugar de 70: en un panel lleno, se nota."},
reto_divisor:{title:"Reto: una referencia que no se hunda",reto:1,parts:["wire","res"],start:RAIL,meter:{mode:"V"},steps:[
  {t:"Armá un divisor que entregue 2,2 V (±0,1 V) y medilo con la punta roja.",why:"R2 ÷ (R1 + R2) tiene que valer dos tercios.",hint:"Buscá dos valores comerciales donde el de abajo sea el doble del de arriba: 470 Ω y 1 kΩ, o 1 kΩ y 2,2 kΩ.",
   ok:a=>a.meter?.red&&a.net(a.meter.red)!==a.P&&met(a,"V",undefined,a.G)&&inA(a.reading(),2.1,2.3),sol:[RED("T+4","A4"),R("B4","B10",1e4),R("C10","C16",2.2e4),BLU("T-16","A16")],meter:{mode:"V",red:"E10",black:"T-20"}},
  {t:"Ahora lográ que, al conectarle 10 kΩ, baje menos de 0,1 V, sin gastar más de 5 mA.",why:"La carga queda en paralelo con R2. Cuanto más chicas sean R1 y R2, menos se nota, y más corriente se desperdicia. La placa hace la prueba de carga por vos.",hint:"La salida se comporta como si tuviera en serie R1 en paralelo con R2. Ese número debe rondar los 300 Ω: probá 470 Ω arriba y 1 kΩ abajo.",
   ok:a=>{if(!a.meter?.red||!inA(a.reading(),2.1,2.3))return false;const n=nodeOf(a.meter.red),q=x=>once(a,"d"+n+x,()=>{const s=a.sim(.01,{edit:nl=>{x&&nl.push({type:"R",n:[n,"gnd"],r:1e4})}});return[s.v(n),s.parts[0].i]}),[v,i]=q(0),[w]=q(1);return v-w<.1&&i<5e-3},
   edit:m=>{const r=m.parts.filter(p=>p.k==="res");r[0].v=470;r[1].v=1e3}}],
  end:"Un divisor siempre negocia entre firmeza y consumo. Cuando no alcanza, se agrega un seguidor con un operacional: firme y sin desperdicio."},
reto_octava:{title:"Reto: el segundo oscilador, una octava abajo",reto:1,parts:["wire","res","cap"],start:[...RAIL,...CHIP,...POW,...UNUSED.filter(w=>!w.h.includes("J7")),...DEC,...TIM,...FB],scope:{a:"J6",b:"J8",tdiv:5e-4},steps:[
  {t:"El primer oscilador ya suena. Con el segundo inversor (patas 3 y 4), armá otro que suene una octava más grave.",why:"Una octava abajo es la mitad de la frecuencia: el doble de R × C.",hint:"El doble de R: dos de 10 kΩ en serie entre las patas 4 y 3. O el doble de C: dos de 100 nF en paralelo de la pata 3 a GND.",
   ok:a=>{const A=pinHole(a,2),B=pinHole(a,4);if(!A||cp(a,3)===a.G||cp(a,3)===a.P)return false;const[x,y]=once(a,"oct",()=>[range(a,A),range(a,B)]);return x.pp>2&&y.pp>2&&inA(y.f/x.f,.47,.53)},
   sol:[R("G8","G15",1e4),R("H15","H7",1e4),C("I7","I13"),BLU("B-13","J13")]}],
  end:"Dos osciladores a una octava: es el truco más viejo para engordar un bajo. Muchos sintetizadores traen un “sub-oscilador” solo para esto."},
reto_corte:{title:"Reto: un corte entre 1 y 2 kHz",reto:1,parts:["wire","res","cap","pot"],start:OSC,scope:{a:"J6",b:"F20",tdiv:5e-4},steps:[
  {t:"Después del oscilador, armá un filtro paso bajo con el corte entre 1 y 2 kHz. Dejá CH2 en su salida.",why:"La placa inyecta senos de 100 Hz, 1 kHz y 2 kHz y mide cuánto pasa: el corte está donde queda el 70,7 %.",hint:"fc = 1 ÷ (2π × R × C). Con 100 nF, R tiene que quedar entre 800 Ω y 1,6 kΩ. Con 10 nF, entre 8 y 16 kΩ.",
   ok:a=>{const i=pinHole(a,2),o=a.scope?.b;if(!i||!o||a.net(o)===cp(a,2)||!a.parts.some(p=>root.Proto.pinsOf(p).some(h=>strip(h)===strip(o))))return false;return gain(a,i,o,100)>.9&&gain(a,i,o,1000)>=.7&&gain(a,i,o,2000)<=.712},
   sol:[R("H6","H20",1e3),C("I20","I22"),BLU("B-22","J22")],scope:{b:"F20"}}],
  end:"Hay muchas parejas R y C con el mismo corte. La que elijas cambia otra cosa: con R chica, el filtro le exige más corriente al chip; con R grande, se hunde más al conectarle la etapa siguiente."},
reto_lfo:{title:"Reto: un LFO que se vea",reto:1,parts:["wire","res","cap","led"],start:BASE,steps:[
  {t:"Hacé que un LED parpadee entre 1 y 4 veces por segundo.",why:"Es el mismo oscilador, mil veces más lento. f ≈ 1 ÷ (R × C).",hint:"Necesitás R × C cerca de medio segundo: 1 MΩ con 470 nF. El LED va con su resistencia de 330 Ω desde la pata 2 a GND.",
   ok:a=>{const l=a.of("led")[0];if(!l||!a.of("res").some(r=>r.v>=2.2e5||r.v>=1e5))return false;return once(a,"lfo",()=>{const s=a.sim(.001);if(s.parts.every(p=>p.type!=="C"))return false;const r=a.freq(l.h[0],6);return r.pp>1&&inA(r.f,1,4)&&a.of("res").some(x=>[0,1].some(i=>a.pin(x,i)===a.pin(l,0)))})},
   sol:[R("G5","G6",1e6),C("I3","I5",4.7e-7),BLU("B-3","J3"),R("H6","H12",330),L("I12","I13"),BLU("B-13","J13")]}],
  end:"Un LFO no se oye: mueve otra cosa. Conectado al cutoff da un wah automático; al volumen, un trémolo; al pitch, un vibrato."},
/* ---- averías ---- */
falla_chip:{title:"Avería: el chip no da señales",fault:1,parts:["wire","res","cap"],start:[...RAIL,...CHIP,RED("T+13","A12"),BLU("B-11","J11"),...UNUSED,...DEC,...TIM,...FB],scope:{a:"J6",b:"J5",tdiv:5e-4},meter:{mode:"V"},steps:[
  {t:"Todo parece en su lugar, pero la salida está muerta. Encontrá la causa y reparala.",why:"Antes de sospechar del chip, medí su alimentación en las patas, no en el carril.",hint:"Contá las columnas: la pata 14 está en la columna 5. ¿A qué columna llega el cable rojo?",ok:a=>oscOK(a),edit:m=>{m.parts.find(p=>p.k==="wire"&&p.h.includes("A12")).h=["T+13","A5"]}}],end:"Los 3,3 V llegaban a la columna 12, donde no hay ninguna pata. Es la avería más común de todas y la que más chips sanos manda a la basura."},
falla_boton:{title:"Avería: el botón siempre lee 0",fault:1,parts:["wire","res","btn"],start:[...RAIL,BLU("T-4","A4"),R("B4","B10",1e4),{k:"btn",h:["F10"]},BLU("T-12","A12")],meter:{mode:"V",red:"D10",black:"T-20"},steps:[
  {t:"El pin (columna 10) lee 0 V con el botón suelto y también apretado. Reparalo.",why:"Una resistencia de pull-up tira del nodo hacia arriba. ¿Hacia dónde está tirando esta?",hint:"Seguí la resistencia de 10 kΩ desde la columna 10: tiene que terminar en 3,3 V.",
   ok:a=>a.of("btn").some(b=>{const n=[a.pin(b,0),a.pin(b,2)].find(x=>x!==a.G);if(!n||n===a.P)return false;const v=on=>{const s=a.sim(.005,{edit:nl=>nl.forEach(p=>{if(p.type==="SW")p.on=on})});return s.v(n)};return v(false)>3.1&&v(true)<.2}),
   edit:m=>{const w=m.parts.find(p=>p.k==="wire"&&p.h.includes("A4"));w.h=["T+4","A4"];w.col="rojo"}}],end:"La resistencia iba a GND: era un pull-down con el botón también a GND, así que el nodo nunca podía subir."},
falla_led:{title:"Avería: el LED no enciende",fault:1,parts:["wire","res","led"],start:[RED("T+3","A3"),R("B3","B8",330),L("D9","D12"),BLU("T-12","A12")],meter:{mode:"V"},steps:[
  {t:"La fuente está encendida y todo parece puesto. Encontrá la avería y reparala.",why:"Seguí el voltaje columna por columna desde el +.",hint:"Medí la columna 8 y después la 9. ¿Son el mismo nodo?",ok:a=>a.led().some(i=>inA(i,1e-3,.02)),edit:m=>{m.parts.find(p=>p.k==="led").h=["D8","D12"]}}],end:"El ánodo estaba en la columna 9 y la resistencia terminaba en la 8: a un agujero de distancia, pero en otra tira."},
falla_osc:{title:"Avería: el oscilador está mudo",fault:1,parts:["wire","res","cap"],start:[...BASE,...TIM,R("G5","G7",1e4)],scope:{a:"J6",b:"J5",tdiv:5e-4},steps:[
  {t:"El chip está alimentado, pero la salida no se mueve. Reparalo.",why:"Comprobá primero alimentación, después entrada y después el bucle.",hint:"La resistencia de realimentación tiene que unir las patas 1 y 2. ¿A qué pata llega?",ok:a=>oscOK(a),edit:m=>{m.parts.find(p=>p.k==="res").h=["G5","G6"]}}],end:"La resistencia iba a la pata 3, que está a GND: mantenía la entrada en 0 V y la salida fija en alto."},
falla_filtro:{title:"Avería: el filtro no filtra",fault:1,parts:["wire","res","cap"],start:[...OSC,R("H6","H20",4700),C("I20","I22"),BLU("T-22","A22")],scope:{a:"J6",b:"F20",tdiv:5e-4},steps:[
  {t:"CH2 debería verse redondeada, pero es idéntica a CH1. Reparalo.",hint:"¿El condensador llega de verdad a GND? Mirá en qué mitad de la columna 22 está el cable azul.",ok:a=>a.of("res",4700).some(r=>{const o=other(a,r,cp(a,2));return o&&a.between("cap",o,a.G)}),sol:[BLU("B-22","J22")]}],end:"El cable a masa estaba en la mitad superior y el condensador en la inferior. Sin camino a GND, el condensador no hace nada."},
falla_corto:{title:"Avería: la fuente se apaga sola",fault:1,parts:["wire","res","led"],start:[...LED1,BLU("T-3","D3")],steps:[
  {t:"Cada vez que encendés, la protección salta. Encontrá el cortocircuito y volvé a encender.",hint:"Buscá una columna que tenga a la vez un cable rojo y uno azul.",ok:a=>a.P!==a.G&&a.power&&a.led().some(i=>i>1e-3),edit:m=>{m.parts=m.parts.filter(p=>!(p.k==="wire"&&p.h.includes("D3")))},power:true}],end:"El cable azul en D3 unía GND con la columna de 3,3 V."}
};
root.LABS=LABS;
if(typeof module!=="undefined")module.exports=LABS;
})(typeof window!=="undefined"?window:globalThis);
