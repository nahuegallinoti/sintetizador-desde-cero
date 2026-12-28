// Ningún concepto se usa antes del tema que lo explica, salvo que el primer uso en ese tema avise "(tema N)" ahí mismo.
// Uso: node tests/orden.test.js            falla si encuentra un uso adelantado sin aviso
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..");
const src=["js/esquemas-def.js","contenido/temas.js","contenido/glosario.js",...[1,2,3,4,5,6,7].map(i=>`contenido/m${i}.js`),"contenido/practica.js"].map(f=>fs.readFileSync(path.join(R,f),"utf8")).join("\n");
const c={fmt:()=>"",Motor:{}};vm.createContext(c);vm.runInContext(src+"\nthis.X={LEC,TEMAS,CASOS}",c);const{LEC,TEMAS,CASOS}=c.X;
// tema que explica cada palabra. \b no sirve con acentos ni símbolos: donde importa se usan límites propios
const D=[
  [2,"voltaje","volti|voltaje|tensión|\\d V(?![a-zé])"],[2,"nodo","\\bnodos?\\b"],
  [3,"corriente","corriente|amperi|\\bmA\\b|µA"],
  [4,"resistencia","resistencia|ohmi|Ω"],[4,"potencia","potencia\\b|vatio|\\d W\\b|\\bmW\\b"],[4,"cortocircuito","cortocircuito"],[4,"tolerancia","tolerancia"],
  [5,"ley de Ohm","\\bOhm\\b|[IV] = "],[6,"GND","GND|\\bmasa\\b"],[7,"serie","en \\**serie"],[7,"Kirchhoff","Kirchhoff"],[8,"paralelo","en \\**paralelo"],[8,"rama","\\bramas?\\b"],
  [9,"protoboard","protoboard|carril"],[10,"pin","\\bpin(es)?\\b"],
  [12,"LED","\\bLED\\b|diodo"],[13,"multímetro","multímetro|voltímetro"],[14,"continuidad","continuidad"],[16,"potenciómetro","potenciómetro|\\bcursor"],
  [17,"divisor","divisor"],[17,"impedancia","impedancia"],[17,"regulador","\\bregulador"],[18,"condensador","condensador|desacopl|faradi|\\d [µnp]F"],
  [19,"osciloscopio","osciloscopio"],[20,"frecuencia","frecuencia|\\d k?Hz\\b|hercio"],[20,"amplitud","amplitud"],
  [21,"timbre","\\btimbre"],[21,"ciclo de trabajo","ciclo de trabajo"],[22,"74HC14","74HC14|histéresis|Schmitt"],[22,"chip","\\bchips?\\b"],[23,"realimentación","realimenta"],
  [26,"armónicos","armónic"],[27,"filtro","\\bfiltr"],[27,"decibel","decibel|\\ddB\\b|\\d dB"],[28,"resonancia","resonancia"],[29,"polarizar","\\bpolariza"],
  [31,"transistor","transistor"],[32,"operacional","operacional"],[32,"buffer","\\bbuffer\\b"],[33,"VCA","\\bVCA\\b"],[33,"LFO","\\bLFO\\b"],[34,"envolvente","envolvente|\\bADSR\\b"],
  [37,"ESP32","ESP32"],[37,"firmware","firmware"],[38,"GPIO","\\bGPIO"],[40,"antirrebote","antirrebote"],[41,"ADC","\\bADC\\b"],[43,"PWM","\\bPWM\\b"],[43,"DAC","\\bDAC\\b"],[43,"I²S","I²S"],
  [44,"UART","\\bUART\\b"],[45,"Raspberry Pi","Raspberry"],[47,"muestreo","muestreo"],[47,"aliasing","aliasing"],[49,"MIDI","\\bMIDI\\b"],[50,"secuenciador","secuenciador"],[53,"KiCad","KiCad|\\bERC\\b"],[54,"PCB","\\bPCB\\b"]];
let malos=0;
for(const t of TEMAS){
  const partes=LEC[t.id].steps.map((s,i)=>["paso "+(i+1),{...s,k:0,id:0,ids:0,o:Array.isArray(s.o)?s.o:0,at:0}]).concat(LEC[t.id].ev.map((q,i)=>["evaluación "+(i+1),q]),[["pregunta base",{q:t.q,o:t.o,why:t.why}],["regla",{x:t.rule}],["caso",{x:CASOS[t.id].filter(x=>typeof x==="string").join(" | ")}]])
    .map(([n,s])=>[n,JSON.stringify(s,(k,v)=>typeof v==="function"?0:v).replace(/\\n/g," ")]);
  for(const[tema,nombre,re]of D){if(tema<=t.id)continue;
    for(const[n,tx]of partes){const m=new RegExp(re,"i").exec(tx);if(!m)continue;
      const cerca=tx.slice(Math.max(0,m.index-260),m.index+260);
      if(!new RegExp("(temas?|lección) \\(?([\\d, y]*\\b)?"+tema+"\\b").test(cerca)&&!t.title.toLowerCase().includes(nombre.toLowerCase())){malos++;console.log(`MAL  tema ${t.id}, ${n}: usa “${nombre}” (se explica en el ${tema}) sin avisar · …${tx.slice(Math.max(0,m.index-50),m.index+50)}…`)}
      break}}}
console.log(malos?malos+" conceptos usados antes de explicarse":"TODO OK: cada concepto aparece después de su explicación, o avisa dónde se explica");process.exitCode=malos?1:0;
