"use strict";
/* ============================================================================
   CALCULADORAS DE MESA: las cuentas del curso, con valores que se consiguen
   La primera parte no usa el DOM y se prueba en tests/calculadoras.test.js
   ========================================================================== */
const SUFIJO={p:1e-12,n:1e-9,u:1e-6,"µ":1e-6,"μ":1e-6,m:1e-3,k:1e3,K:1e3,M:1e6,R:1,"":1};
/* Entiende 4700, 4,7k, 4k7, 100n, 10 µF, 1M. Devuelve NaN si no es un valor */
function leerValor(texto){
  const s=String(texto).trim().replace(/\s+/g,"").replace(",",".").replace(/(ohmios|ohm|Ω|Hz|F|V|A|W)$/,"");
  const m=s.match(/^(\d+\.?\d*|\.\d+)([pnuµμmkKMR]?)(\d*)$/);
  if(!m||m[3]&&(!m[2]||m[1].includes(".")))return NaN;
  return Number(m[3]?m[1]+"."+m[3]:m[1])*SUFIJO[m[2]];
}
const SERIE_E12=[10,12,15,18,22,27,33,39,47,56,68,82];
/* Valor comercial más cercano; con minimo=true, el primero que no baja de v */
function comercial(v,minimo){
  if(!(v>0))return NaN;
  const e=Math.floor(Math.log10(v))-1,L=[e-1,e,e+1].flatMap(d=>SERIE_E12.map(x=>+(x*10**d).toPrecision(2)));
  if(minimo)return L.find(x=>x>=v*(1-1e-9));
  return L.reduce((a,b)=>Math.abs(Math.log(b/v))<Math.abs(Math.log(a/v))?b:a);
}
const K_HC14=Math.log((1-Motor.HC14.vtm)/(1-Motor.HC14.vtp)*Motor.HC14.vtp/Motor.HC14.vtm);
const paralelo=(a,b)=>a*b/(a+b),corteRC=(r,c)=>1/(2*Math.PI*r*c);
const Fx=(v,u)=>Proto.fmt(v,u);
/* campos: [clave, rótulo, unidad, valor inicial, factor]. calc devuelve {r:[[rótulo, valor]], n:nota, mal:aviso} */
const CALCULOS=[
{t:"Resistencia para un LED",l:12,c:[["v","Fuente","V","3,3"],["f","Voltaje del LED","V","1,8"],["i","Corriente","mA","4",1e-3]],calc({v,f,i}){
  if(v<=f)return{mal:"La fuente no alcanza a encender ese LED: necesita más voltaje que el que él se queda."};
  const r=(v-f)/i,e=comercial(r,true),j=(v-f)/e;
  return{r:[["Resistencia ideal",Fx(r,"Ω")],["Valor comercial",Fx(e,"Ω")],["Corriente real",Fx(j,"A")],["Potencia en R",Fx(j*j*e,"W")]],n:j>.02?"Más de 20 mA es demasiado para un LED común.":j*j*e>.25?"Pasa los 0,25 W: hace falta una resistencia más grande.":"Rojo 1,8 V; amarillo y verde común 2 V; azul y blanco 3 V."}}},
{t:"Divisor de tensión",l:17,c:[["v","Entrada","V","3,3"],["a","R1, arriba","Ω","10k"],["b","R2, abajo","Ω","10k"],["c","Carga conectada","Ω","100k"]],calc({v,a,b,c}){
  const s=v*b/(a+b),p=paralelo(b,c),q=v*p/(a+p);
  return{r:[["Salida sin carga",Fx(s,"V")],["Salida con la carga",Fx(q,"V")],["Impedancia de salida",Fx(paralelo(a,b),"Ω")],["Consumo",Fx(v/(a+b),"A")]],n:1-q/s>.05?`La carga hunde la salida un ${Math.round((1-q/s)*100)} %. Bajá R1 y R2 o agregá un buffer.`:"La carga casi no se nota: es bastante mayor que la impedancia de salida."}}},
{t:"Constante de tiempo RC",l:18,c:[["r","Resistencia","Ω","10k"],["c","Condensador","F","100n"]],calc({r,c}){
  return{r:[["τ, llega al 63 %",Fx(r*c,"s")],["5 τ, casi completo",Fx(5*r*c,"s")],["Corte como filtro",Fx(corteRC(r,c),"Hz")]],n:"Los mismos dos componentes temporizan, filtran o acoplan según dónde los pongas."}}},
{t:"Filtro a medida",l:28,c:[["f","Corte deseado","Hz","1k"],["c","Condensador que tenés","F","100n"]],calc({f,c}){
  const r=1/(2*Math.PI*f*c),e=comercial(r);
  return{r:[["Resistencia ideal",Fx(r,"Ω")],["Valor comercial",Fx(e,"Ω")],["Corte real",Fx(corteRC(e,c),"Hz")]],n:r<470?"R muy chica: le va a exigir mucha corriente a la salida anterior. Probá con un condensador menor.":r>1e5?"R muy grande: cualquier carga va a alterar el filtro. Probá con un condensador mayor.":"R entre 1 y 47 kΩ es una zona cómoda para audio."}}},
{t:"Oscilador con 74HC14",l:25,c:[["f","Frecuencia deseada","Hz","220"],["c","Condensador","F","100n"]],calc({f,c}){
  const r=1/(K_HC14*f*c);
  return{r:[["R total",Fx(r,"Ω")],["Con 10 kΩ fijos, del potenciómetro",r>1e4?Fx(r-1e4,"Ω"):"no llega"],["Comercial más cercana",Fx(comercial(r),"Ω")]],n:r<1e3?"Menos de 1 kΩ le pide demasiada corriente al chip. Usá un condensador menor.":"Con umbrales típicos a 3,3 V. Tu chip puede desviarse bastante: dejá margen en la perilla."}}},
{t:"Resistencias en serie y paralelo",l:8,c:[["a","Primera","Ω","10k"],["b","Segunda","Ω","4k7"]],calc({a,b}){
  return{r:[["En serie",Fx(a+b,"Ω")],["En paralelo",Fx(paralelo(a,b),"Ω")]],n:"En paralelo el resultado siempre es menor que la más chica."}}},
{t:"Potencia en una resistencia",l:4,c:[["v","Voltaje entre sus patas","V","3,3"],["r","Resistencia","Ω","330"]],calc({v,r}){
  const p=v*v/r;return{r:[["Corriente",Fx(v/r,"A")],["Potencia",Fx(p,"W")]],n:p>.25?"No la aguanta una resistencia común de 0,25 W.":p>.125?"Entra en 0,25 W, pero va a calentar.":"Muy por debajo de los 0,25 W de una resistencia común."}}},
{t:"Frecuencia y nota",l:20,c:[["f","Frecuencia","Hz","220"]],calc({f}){
  const m=69+12*Math.log2(f/440),n=Math.round(m),d=Math.round((m-n)*100);
  return{r:[["Nota más cercana",noteName(f)],["Número MIDI",String(n)],["Desafinación",d?(d>0?"+":"−")+Math.abs(d)+" centésimas":"exacta"],["Período",Fx(1/f,"s")]],n:Math.abs(d)<=5?"Una diferencia de hasta 5 centésimas de semitono casi nadie la oye.":""}}},
{t:"Tempo",l:50,c:[["b","Pulsos por minuto","BPM","120"],["s","Muestreo","Hz","48k"]],calc({b,s}){
  const q=60/b;return{r:[["Negra",Fx(q,"s")],["Corchea",Fx(q/2,"s")],["Semicorchea",Fx(q/4,"s")],["Muestras por semicorchea",Math.round(q/4*s).toLocaleString("es")],["Entre pulsos de reloj MIDI",Fx(q/24,"s")]]}}},
{t:"Latencia de los bloques",l:46,c:[["m","Muestras por bloque","","128"],["q","Bloques en cola","","2"],["s","Muestreo","Hz","48k"]],calc({m,q,s}){
  const t=m*q/s;return{r:[["Un bloque",Fx(m/s,"s")],["La cola completa",Fx(t,"s")]],n:t<.006?"Buena para tocar en vivo, si la CPU llega a tiempo.":t<.012?"Se puede tocar. Sumale lectura, transporte y DAC.":"Se va a notar al tocar. Achicá el bloque o la cola."}}}
];
/* ---- interfaz ---- */
function calculadora(def){
  const n=el(`<section class="calc"><header><h2>${def.t}</h2><a href="#leccion-${def.l}">Tema ${def.l}</a></header><div class="cf"></div><div class="outs" aria-live="polite"></div><p class="note"></p></section>`),V={};
  const run=()=>{const o={};let bad=false;
    for(const[k,,,,f]of def.c){const v=leerValor(V[k].value)*(f||1),ok=v>0&&Number.isFinite(v);V[k].setAttribute("aria-invalid",!ok);o[k]=v;bad||=!ok}
    const out=$(".outs",n),nt=$(".note",n);
    if(bad){out.innerHTML="";nt.textContent="Escribí un valor mayor que cero. Se puede abreviar: 4k7, 100n, 10u, 1M.";return}
    const r=def.calc(o);out.innerHTML=r.mal?"":stats(r.r);nt.textContent=r.mal||r.n||""};
  for(const[k,l,u,v]of def.c){const f=el(`<label class="fld">${l}<span class="un"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${v}"><i>${u}</i></span></label>`);V[k]=$("input",f);V[k].oninput=run;$(".cf",n).append(f)}
  run();return n}
function vCalc(P){
  const g=el('<div class="calcs"></div>');g.append(...CALCULOS.map(calculadora));
  P.append(el('<div><h1>Calculadoras</h1><p class="lead" style="margin:10px 0 24px">Las cuentas que vas a repetir en la mesa, con el valor comercial que te conviene comprar. Escribí como en el componente: 4k7, 100n, 10u, 1M.</p></div>'),g)}
