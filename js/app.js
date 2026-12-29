"use strict";
/* ============================================================================
   APLICACIÓN: estado, rutas, lecciones por pasos, repaso espaciado y apuntes
   ========================================================================== */
const KEY="sintetizador-estudio-v3",OLD="sintetizador-estudio-v2",DAY=864e5,BOX=[0,1,3,7,16,35,90];
const today=()=>{const d=new Date;return Math.floor((d-d.getTimezoneOffset()*6e4)/DAY)};
/* ---- estado y migración ---- */
function migrate(o){ // acepta el formato v2 de la versión anterior y el v3
  const s={v:3,done:{},step:{},seen:{},score:{},notes:{},bm:[],last:28,theme:null,labs:{},cards:{},highlights:[],vol:.5};
  if(!o||typeof o!=="object")o={};
  if(o.v===3){
    for(const key of ["done","step","seen","score","notes","labs","cards"]){
      if(o[key]!==undefined&&(!o[key]||typeof o[key]!=="object"||Array.isArray(o[key])))throw Error("Datos inválidos");
    }
    const result={...s,...o};
    if(!Resaltados.valid(result.highlights))throw Error("Resaltados inválidos");
    if(!Number.isFinite(result.vol)||result.vol<0||result.vol>1)throw Error("Volumen inválido");
    if(!Array.isArray(result.bm)||!Number.isInteger(result.last)||!TEMAS[result.last-1])throw Error("Tema inválido");
    for(const [id,index] of Object.entries(result.step)){
      if(!Object.hasOwn(LEC,id)||!Number.isInteger(index)||index<0)throw Error("Paso inválido");
    }
    for(const seen of Object.values(result.seen))if(!Array.isArray(seen))throw Error("Historial inválido");
    for(const note of Object.values(result.notes))if(typeof note!=="string")throw Error("Apunte inválido");
    for(const lab of Object.values(result.labs)){
      if(!Array.isArray(lab.parts)||lab.history&&!Array.isArray(lab.history))throw Error("Montaje inválido");
      const model=new ProtoModel();
      for(const part of lab.parts){
        if(!Object.hasOwn(KINDS,part.k)||!Array.isArray(part.h)||part.h.length!==(KINDS[part.k].two?2:1)||
          !part.h.every(h=>typeof h==="string"&&Proto.valid(h)&&h===Proto.row(h)+Proto.col(h))||
          (part.id!==undefined&&!/^[a-zA-Z0-9_-]+$/.test(part.id))||
          (part.col!==undefined&&!/^[a-z]+$/.test(part.col))||
          (part.v!=null&&(!Number.isFinite(part.v)||part.v<=0))||
          (part.pos!=null&&(!Number.isFinite(part.pos)||part.pos<0||part.pos>1))||
          model.add(structuredClone(part)))throw Error("Componente inválido");
      }
    }
    return result;
  }
  const d=Array.isArray(o.done)?o.done:Array.from({length:27},(_,i)=>i+1); // mismo punto de partida que la versión anterior
  d.forEach(i=>{if(i>=1&&i<=59)s.done[i]=today()});
  if(o.notes)s.notes=Object.fromEntries(Object.entries(o.notes).filter(([id,text])=>TEMAS[id-1]&&typeof text==="string"));if(Array.isArray(o.bookmarks))s.bm=o.bookmarks;if(Number.isInteger(o.last)&&TEMAS[o.last-1])s.last=o.last;if(o.theme)s.theme=o.theme;return s}
let S,recovery;
try{
  const raw=localStorage.getItem(KEY)||localStorage.getItem(OLD);
  try{S=migrate(JSON.parse(raw||"null"))}
  catch{recovery=raw;S=migrate(null)}
}catch{S=migrate(null)}
let canStore=true;const save=()=>{try{
  if(recovery){
    localStorage.setItem(KEY+"-respaldo-"+Date.now(),recovery);
    recovery=null;
    toast("No se pudo leer el progreso anterior. Se guardó una copia de respaldo en este navegador.");
  }
  localStorage.setItem(KEY,JSON.stringify(S))}catch{if(canStore){canStore=false;toast("Este navegador no permite guardar. Exportá tu progreso desde Ajustes antes de cerrar.")}}};
const isDone=id=>S.done[id]!==undefined, nDone=()=>Object.keys(S.done).length;
const nextL=()=>TEMAS.find(l=>!isDone(l.id))||TEMAS[58];
const MB=["#7a4524","#d0352b","#e8772a","#ecc52d","#3c9a50","#2f68c8","#8a4fc0"]; // módulo n = color n del código de resistencias
const modOf=id=>MODULOS.findIndex(m=>id>=m.from&&id<=m.to);

/* ---- texto: **negrita**, [[término]], [[término|visible]], {{fórmula}}, `código`, listas con "- " ---- */
const gk=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const GL=new Map(GLOSARIO.map(([t,d,a])=>[[t,...(a||[])],[t,d]]).flatMap(([ks,v])=>ks.map(k=>[gk(k),v])));
/* primer tema que usa cada término */
const GT=new Map;for(const t of TEMAS)for(const m of JSON.stringify(LEC[t.id]).matchAll(/\[\[([^"\[\]|]+)/g)){const g=GL.get(gk(m[1]));if(g&&!GT.has(gk(g[0])))GT.set(gk(g[0]),t.id)}
/* Un número y su unidad no se separan al final del renglón */
const nb=s=>String(s??"").replace(/(\d) (?=(?:[kKmµnpMG]?(?:V|A|Ω|W|F|Hz|s|J|C)|dB|%)(?![\wáéíóúñ]))/g,"$1\u00a0");
function inline(s){return esc(nb(s)).replace(/\[\[(.+?)\]\]/g,(_,x)=>{const[a,b]=x.split("|"),g=GL.get(gk(a.replace(/&#39;/g,"'")));return g?`<button type="button" class="tm" data-g="${esc(gk(a))}">${b||a}</button>`:(b||a)}).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`(.+?)`/g,"<code>$1</code>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>")}
function md(t){if(!t)return"";return t.trim().split(/\n\s*\n/).map(p=>{p=p.trim();if(p.startsWith("{{"))return`<div class="fo">${esc(p.slice(2,-2).trim())}</div>`;if(p.startsWith("|")){const F=p.split("\n").map(f=>f.trim().replace(/^\||\|$/g,"").split("|").map(c=>inline(c.trim())));return`<div class="tb"><table><thead><tr>${F[0].map(c=>`<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${F.slice(1).map(f=>`<tr>${f.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`}if(p.startsWith("- "))return"<ul>"+p.split(/\n\s*- /).map(x=>`<li>${inline(x.replace(/^- /,"").replace(/\s+/g," "))}</li>`).join("")+"</ul>";if(/^1\. /.test(p))return"<ol>"+p.split(/\n\s*\d+\. /).map(x=>`<li>${inline(x.replace(/^1\. /,"").replace(/\s+/g," "))}</li>`).join("")+"</ol>";return`<p>${inline(p.replace(/\s+/g," "))}</p>`}).join("")}

/* ---- preguntas ---- */
function question(q,cb){
  const n=el(`<div class="wid"><p class="big">${inline(q.q)}</p><div class="opts"></div><p class="fb" aria-live="polite"></p></div>`),o=$(".opts",n),f=$(".fb",n);let first=true;
  const end=(ok)=>{f.className="fb "+(ok?"good":"bad");f.innerHTML=(ok?"<b>Correcto.</b> ":"<b>Revisemos el resultado.</b> ")+inline(q.why);if(first){first=false;cb&&cb(ok)}};
  if(q.n!==undefined){const f1=el(`<form class="row"><input id="num${++sid}" type="text" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta"> <b>${q.u||""}</b><button class="btn" type="submit">Comprobar</button></form>`);f1.onsubmit=e=>{e.preventDefault();const value=$("input",f1).value.trim().replace(",",".").replace("−","-");
    const v=Number(value);if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)||!Number.isFinite(v)){f.className="fb";f.textContent="Escribí un número.";return}if(cb){$("input",f1).readOnly=true;$("button",f1).disabled=true}end(Math.abs(v-q.n)<=Math.abs(q.n)*(q.tol||.05)+1e-12)};o.append(f1)}
  else{const ord=q.o.map((_,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}ord.forEach(i=>{const b=el(`<button type="button">${inline(q.o[i])}</button>`);b.dataset.i=i;b.onclick=()=>{$$("button",o).forEach(x=>{x.disabled=true;if(+x.dataset.i===q.a)x.classList.add("right")});if(i!==q.a)b.classList.add("wrong");end(i===q.a);if(i!==q.a)f.insertAdjacentHTML("afterbegin",`<b>Respuesta correcta · ${inline(q.o[q.a])}.</b> `)};o.append(b)})}
  return n}
const evalOf=id=>{const t=TEMAS[id-1],L=LEC[id];return[{q:t.q,o:t.o,a:t.a,why:t.why},...(L?.ev||[])]};

/* ---- navegación ---- */
let page="inicio",lesson=null,stepN=0,open=new Set,query="";
const ROUTES={inicio:["Inicio",vHome],laboratorio:["Laboratorio",vLabs],calculadoras:["Calculadoras",vCalc],repaso:["Repaso",vReview],glosario:["Glosario",vGloss],apuntes:["Apuntes y favoritos",vNotes],dudas:["Mis dudas",vFaq],ajustes:["Ajustes",vConf]};
function dueCards(){const t=today(),r=[];for(const id in S.done){if(!Object.hasOwn(LEC,id))continue;evalOf(id).forEach((_,k)=>{const c=S.cards[id+"-"+k];if(!c||c.d<=t)r.push([+id,k,c])})}return r}
function side(){
  flechas();
  $("#links").innerHTML=[["laboratorio","Laboratorio"],["calculadoras","Calculadoras"],["repaso","Repaso"],["apuntes","Apuntes"],["dudas","Mis dudas"],["glosario","Glosario"],["ajustes","Ajustes"]].map(([k,l])=>`<a href="#${k}" class="${page===k?"cur":""}" ${page===k?'aria-current="page"':""}>${l}${k==="repaso"&&dueCards().length?`<b aria-label="preguntas pendientes">${Math.min(99,dueCards().length)}</b>`:""}</a>`).join("");
  const q=gk(query.trim());
  if(q){const L=TEMAS.filter(t=>String(t.id)===q||gk(t.title).includes(q)||searchStep(t.id,q)>=0),G=GLOSARIO.filter(([t,,a])=>gk(t+" "+(a||[]).join(" ")).includes(q)).slice(0,6);
    $("#nav").innerHTML=`<div class="mod">${G.map(([t])=>`<a href="#termino-${GLOSARIO.findIndex(x=>x[0]===t)}"><span></span><span>${esc(t)}</span><span>término</span></a>`).join("")}${L.map(link).join("")||(G.length?"":'<p class="note" style="padding:12px">Nada con ese nombre. Probá con otra palabra.</p>')}</div>`;return}
  $("#nav").innerHTML=MODULOS.map((m,i)=>{const T=TEMAS.slice(m.from-1,m.to),d=T.filter(t=>isDone(t.id)).length;return`<div class="mod" style="--b:${MB[i]}"><button type="button" data-m="${i}" aria-expanded="${open.has(i)}"><i></i><span>${m.n}</span><span>${d}/${T.length}</span></button>${open.has(i)?T.map(link).join(""):""}</div>`}).join("")}
function searchStep(id,q){
  return stepsOf(id).findIndex(s=>gk([s.t,s.x,s.y,s.q,s.r,s.a,s.b,s.c,s.why,s.k==="synth"?CASOS[id][0]:""].join(" ")).includes(q));
}
const link=t=>`<a href="#leccion-${t.id}${query.trim()&&!gk(t.title).includes(gk(query.trim()))&&searchStep(t.id,gk(query.trim()))>=0?"-"+(searchStep(t.id,gk(query.trim()))+1):""}" class="${isDone(t.id)?"done":S.step[t.id]?"half":""} ${lesson===t.id&&page==="leccion"?"cur":""}"><span class="st">${isDone(t.id)?ICON.ok:""}</span><span>${esc(t.title)}</span><span>${t.id}</span></a>`;
function go(){
  Snd.stop();const h=location.hash.slice(1)||"inicio",m=h.match(/^(leccion|montaje)-(.+)$/);const P=$("#page"),jump=h.match(/^leccion-(\d+)-(\d+)$/),gl=h.match(/^termino-(\d+)$/);
  if(jump)m[2]=jump[1];
  closeSide();Resaltados.hide();$(".pop")?.remove();$(".draw")?.remove();
  if(m&&m[1]==="leccion"&&TEMAS[+m[2]-1]){page="leccion";lesson=+m[2];stepN=clamp(jump?+jump[2]-1:S.step[lesson]||0,0,stepsOf(lesson).length-1);S.last=lesson;save();open=new Set([modOf(lesson)]);vLesson()}
  else if(m&&m[1]==="montaje"&&(Object.hasOwn(LABS,m[2])||m[2]==="libre")){page="montaje";P.replaceChildren();vLab(m[2])}
  else{page=gl?"glosario":Object.hasOwn(ROUTES,h)?h:"inicio";lesson=null;if(!open.size)open.add(modOf(nextL().id));P.replaceChildren();ROUTES[page][1](P)}
  top_();side();$("#nav .cur")?.scrollIntoView({block:"nearest"});scrollTo(0,0);
  document.title=(page==="leccion"?TEMAS[lesson-1].title:page==="montaje"?LABS[m[2]]?.title||"Mesa libre":ROUTES[page][0])+" · Sintetizador desde cero";
  if(gl){
    const target=$("#term-"+gl[1]);
    if(target){target.classList.add("found");target.scrollIntoView({block:"center"});target.focus({preventScroll:true})}
  }
}
function top_(){const L=page==="leccion";$("#where").textContent=L?`${MODULOS[modOf(lesson)].n}, tema ${lesson} de 59`:page==="montaje"?"Laboratorio":ROUTES[page]?.[0]||"";$("#where").dataset.short=L?"Tema "+lesson:$("#where").textContent;$("#bm").hidden=$("#nt").hidden=!L;if(L){const on=S.bm.includes(lesson);$("#bm").innerHTML=on?ICON.staron:ICON.star;$("#bm").classList.toggle("on",on);$("#bm").setAttribute("aria-pressed",on);$("#nt").classList.toggle("on",!!S.notes[lesson])}}
/* Menú lateral. En pantallas anchas es una columna que se oculta y queda así (S.menu); en angostas, un panel que se abre encima */
const angosta=matchMedia("(max-width:860px)");
const menuVisto=()=>angosta.matches?$("#side").classList.contains("open"):S.menu!==false;
function pintarMenu(){
  const v=menuVisto(),b=$("#menu"),t=v?"Ocultar el menú":"Mostrar el menú";document.documentElement.classList.toggle("sin-menu",S.menu===false);
  b.setAttribute("aria-expanded",v);b.setAttribute("aria-label",t);b.title=t+" (M)"}
function verMenu(v){
  if(angosta.matches){const dentro=$("#side").contains(document.activeElement);$("#side").classList.toggle("open",v);$("#scrim").classList.toggle("open",v);if(v)$("#sidex").focus();else if(dentro)$("#menu").focus()}
  else{S.menu=v;save()}
  pintarMenu();if(!angosta.matches){if(v)$("#nav .cur")?.scrollIntoView({block:"nearest"});dispatchEvent(new Event("resize"))}}
const closeSide=()=>{if($("#side").classList.contains("open"))verMenu(false)};
/* Pantalla completa. Safari de iPad todavía necesita el prefijo; donde no existe (iPhone), el botón no aparece */
const Pant={
  en:()=>!!(document.fullscreenElement||document.webkitFullscreenElement),
  puede:()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),
  cambiar(){
    const d=document.documentElement,f=this.en()?document.exitFullscreen||document.webkitExitFullscreen:d.requestFullscreen||d.webkitRequestFullscreen;
    Promise.resolve(this.en()?f.call(document):f.call(d,{navigationUI:"hide"})).catch(()=>toast("El navegador no permitió la pantalla completa."))},
  pintar(){const v=this.en(),b=$("#fs"),t=v?"Salir de pantalla completa":"Pantalla completa";b.hidden=!this.puede();b.innerHTML=v?ICON.exit:ICON.full;b.setAttribute("aria-label",t);b.title=t+" (F)";document.documentElement.classList.toggle("fs",v)}
};

/* Minutos de estudio: lectura a 160 palabras por minuto más el tiempo de manos en cada actividad */
const MIN={esq:1.2,wid:1.8,lab:5,labs:10,q:.6,what:.5,code:1.5,synth:1.2};
const minutos=id=>{const L=LEC[id].steps;return Math.max(5,Math.round(L.reduce((s,x)=>s+(MIN[x.k]||0)+[x.x,x.y,x.r,x.a,x.b,...(x.c instanceof Array?x.c.flat():[])].filter(v=>typeof v==="string").join(" ").split(/\s+/).length/160,1.5)))};
const horas=m=>m<60?`${m} min`:`${Math.floor(m/60)} h${m%60>=30?" y media":""}`;
/* ---- lección por pasos ---- */
const stepsOf=id=>[...(LEC[id]?.steps||[]),{k:"eval",t:"Evaluación"}];
function vLesson(){
  const t=TEMAS[lesson-1],ST=stepsOf(lesson),s=ST[stepN],P=$("#page");Snd.stop();
  (S.seen[lesson]??=[]);if(!S.seen[lesson].includes(stepN))S.seen[lesson].push(stepN);S.step[lesson]=stepN;save();
  const head=el(`<div><div class="lh">${numRes(lesson)}<span>${`Paso ${stepN+1} de ${ST.length}`}</span>${isDone(lesson)?`<span class="ok">${ICON.ok}Tema entendido</span>`:`<span>Unos ${minutos(lesson)} min en total</span>`}</div><${stepN?"p":"h1"} class="${stepN?"lead":""}">${esc(t.title)}</${stepN?"p":"h1"}><div class="segs" role="navigation" aria-label="Pasos">${ST.map((x,i)=>`<button type="button" class="${i===stepN?"c":S.seen[lesson].includes(i)?"v":""}" data-s="${i}" title="${esc(x.t)}" aria-label="Paso ${i+1}: ${esc(x.t)}" ${i===stepN?'aria-current="step"':""}><i></i></button>`).join("")}</div></div>`);
  $(".segs",head).onclick=e=>{const b=e.target.closest("[data-s]");if(b)setStep(+b.dataset.s)};
  const selector=el(`<label class="step-picker">Ir al paso<select>${ST.map((x,i)=>`<option value="${i}" ${i===stepN?"selected":""}>${i+1} · ${esc(x.t)}</option>`).join("")}</select></label>`);
  $("select",selector).onchange=e=>setStep(+e.target.value);
  $(".lh",head).append(selector);
  const body=renderStep(s);
  if(s.k==="synth"){
    body.append(casoPractico(lesson));
    const links=LEC[lesson].steps.filter(x=>x.k==="lab");
    if(links.length)body.append(rowOf(...links.map(x=>el(`<a class="btn" href="#montaje-${x.id}">${LABS[x.id].reto?"":"Practicar: "}${esc(LABS[x.id].title)}</a>`))));
  }
  if(s.k==="code"){
    const copyCode=el('<button class="btn" type="button">Copiar código</button>');
    copyCode.onclick=()=>copy(s.c.trim());
    $("pre",body).after(rowOf(copyCode));
  }
  if(lesson===24&&stepN===1)body.append(microscopio());
  const source={
    14:["Medición de resistencia y continuidad · Fluke","https://assets.fluke.com/manuals/15b17b__umeng0300.pdf#page=11"],
    24:["Hoja de datos del SN74HC14 · Texas Instruments","https://www.ti.com/lit/ds/symlink/sn74hc14.pdf"],
    37:["Opciones del menú de herramientas para ESP32 · Espressif","https://docs.espressif.com/projects/arduino-esp32/en/latest/guides/tools_menu.html"],
    45:["El archivo config.txt · Raspberry Pi","https://www.raspberrypi.com/documentation/computers/config_txt.html"],
    54:["Manual del editor de PCB · KiCad","https://docs.kicad.org/9.0/en/pcbnew/pcbnew.html"],
    41:["Rango y calibración del ADC · Espressif","https://docs.espressif.com/projects/esp-faq/en/latest/software-framework/peripherals/adc.html"],
    43:["API de LEDC para Arduino · Espressif","https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html"]
  }[lesson];
  if(source&&s.k==="synth")body.append(el(`<a class="note" href="${source[1]}" target="_blank" rel="noopener noreferrer">${source[0]} ↗</a>`));
  if([27,28,29].includes(lesson)&&s.k==="synth")body.append(bancoRC(lesson===29));
  const nav=el(`<div class="nav"><button class="btn" type="button" data-n="-1" ${stepN===0&&lesson===1?"disabled":""}>${ICON.left} ${stepN===0?"Tema anterior":"Atrás"}</button>${stepN<ST.length-1?`<button class="btn pri" type="button" data-n="1">${esc(ST[stepN+1].t)} ${ICON.right}</button>`:`<button class="btn" type="button" data-n="1" ${lesson===59?"disabled":""}>Tema siguiente ${ICON.right}</button>`}</div>`);
  nav.onclick=e=>{const b=e.target.closest("[data-n]");if(b)move(+b.dataset.n)};
  P.replaceChildren(...[head,stepN===0&&puente(lesson),body,nav].filter(Boolean));Resaltados.mount(head);side()}
/* Arranque del tema: de dónde venimos, qué vas a poder hacer y en qué se apoya */
function puente(id){
  const[need,hilo,meta]=PUENTES[id],lk=need.map(n=>`<a href="#leccion-${n}" class="${isDone(n)?"ok":""}">${isDone(n)?ICON.ok:`<b>${n}</b>`}${esc(TEMAS[n-1].title)}</a>`).join("");
  return el(`<section class="puente" aria-label="Antes de empezar"><p>${esc(nb(hilo))}</p><dl><div><dt>Al terminar vas a poder</dt><dd>${esc(nb(meta))}</dd></div>${lk?`<div><dt>Se apoya en</dt><dd class="lk">${lk}</dd></div>`:""}</dl></section>`)}
function setStep(n){history.replaceState(null,"","#leccion-"+lesson+"-"+(n+1));stepN=n;vLesson();scrollTo({top:0});$("#page").focus({preventScroll:true})}
/* Flechas fijas a los costados: cambian de paso sin bajar hasta el final. En pantallas angostas ya queda fija la barra de abajo */
function flechas(){
  for(const[id,d]of[["#ant",-1],["#sig",1]]){
    const b=$(id);if(page!=="leccion"){b.hidden=true;continue}
    const s=stepsOf(lesson)[stepN+d],t=TEMAS[lesson-1+d];b.hidden=!s&&!t;
    if(!b.hidden){const l=(d<0?"Anterior: ":"Siguiente: ")+(s?s.t:"tema "+t.id+", "+t.title);b.setAttribute("aria-label",l);b.title=l}}}
function move(d){const n=stepN+d,L=stepsOf(lesson).length;if(n<0){if(lesson>1)location.hash="leccion-"+(lesson-1)}else if(n>=L){if(lesson<59)location.hash="leccion-"+(lesson+1)}else setStep(n)}
/* Deslizar con dos dedos: hacia la izquierda, paso siguiente; hacia la derecha, anterior.
   Dentro de una lección el zoom del navegador se apaga (clase "gesto"), porque dos dedos nunca se mueven del todo parejos y competía con el gesto.
   Si la página ya está ampliada, se deja el zoom para poder volver y el gesto espera */
(()=>{
  let g=null;const libre=".bsvg,input,select,textarea,.key,.wk,.bk,.draw,.side,dialog";
  const medir=t=>{const[a,b]=t;return{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}};
  const mover=x=>{const P=$("#page");P.style.transform=x&&!calm()?`translateX(${x}px)`:""};
  const ampliada=()=>(window.visualViewport?.scale||1)>1.02;
  const modo=()=>document.documentElement.classList.toggle("gesto",page==="leccion"&&!ampliada());
  addEventListener("hashchange",modo);window.visualViewport?.addEventListener("resize",modo);setTimeout(modo);
  document.addEventListener("gesturestart",e=>{if(page==="leccion"&&!ampliada())e.preventDefault()}); // Safari
  const fin=()=>{g=null;mover(0)};
  document.addEventListener("touchstart",e=>{
    fin();if(page!=="leccion"||ampliada()||e.touches.length!==2||$("dialog[open]")||[...e.touches].some(t=>t.target.closest?.(libre)))return;
    g={...medir(e.touches),si:false,dx:0,xs:[...e.touches].map(t=>t.clientX)}},{passive:true});
  document.addEventListener("touchmove",e=>{
    if(!g||e.touches.length!==2)return;
    const m=medir(e.touches),dx=m.x-g.x,dy=Math.abs(m.y-g.y),z=Math.abs(m.d-g.d);
    if(!g.si){
      if(Math.max(Math.abs(dx),dy,z)<12){if(e.cancelable)e.preventDefault();return}
      const[a,b]=[...e.touches].map((t,i)=>t.clientX-g.xs[i]);
      if(Math.abs(dx)<dy){g=null;return}      // vertical: desplaza el navegador
      if(a*b<=0){if(z>40)g=null;return}       // cada dedo para su lado
      g.si=true}
    if(e.cancelable)e.preventDefault();
    g.dx=dx;mover(clamp(dx*.35,-48,48))},{passive:false});
  document.addEventListener("touchend",()=>{const d=g?.si?g.dx:0;fin();if(Math.abs(d)>=50)move(d<0?1:-1)});
  document.addEventListener("touchcancel",fin)
})();
/* Resaltado mínimo: comentarios, textos, números y palabras clave de C++, Python y consola */
const CLAVE=/^(?:const|int|float|bool|void|uint8_t|uint32_t|int8_t|if|else|for|while|return|struct|true|false|static|def|class|import|from|as|with|try|except|finally|raise|not|in|and|or|None|True|False|pass|self|sudo)$/;
const pinta=c=>c.replace(/(\/\/.*|(?<![\w"'])#(?!include|define).*)|("(?:[^"\\\n]|\\.)*")|(\b\d+(?:\.\d+)?f?\b)|([A-Za-z_]\w*)|[\s\S]/g,(m,com,str,num,w)=>com?`<i>${esc(com)}</i>`:str?`<span class="cs">${esc(str)}</span>`:num?`<span class="cn">${num}</span>`:w&&CLAVE.test(w)?`<span class="ck">${w}</span>`:esc(m));
function renderStep(s){
  const h=`<h2>${esc(nb(s.t))}</h2>`,tx=s.x?`<div class="tx">${md(s.x)}</div>`:"";const one=(...c)=>{const n=el(`<section class="step">${h}${tx}</section>`);n.append(...c.filter(Boolean));return n},two=c=>{const n=el(`<section class="step two">${h}${tx}<div></div></section>`);n.lastElementChild.append(c);return n};
  switch(s.k){
    case"text":return s.fig?(s.wide?one(el(`<div>${s.fig()}</div>`)):two(el(`<div>${s.fig()}</div>`))):one();
    case"esq":return two(new Esquema(ESQ[s.id]()).node);
    case"wid":return(s.wide?one:two)(WID[s.id](s.o));
    case"q":return one(question(s));
    case"what":{const d=el(`<details class="fb"><summary><b>Ver qué pasa</b></summary><div class="tx" style="margin-top:10px">${md(s.r)}</div></details>`);if(!s.ver)return one(d);
      const n=two(ESQ[s.ver]?new Esquema(ESQ[s.ver]()).node:WID[s.ver]());n.classList.add("prueba");n.lastElementChild.className="ver";n.append(d);return n}
    case"comp":return one(el(`<div class="kt">${s.c.map((c,i)=>`<details ${i?"":"open"}><summary>${esc(c[0])}</summary><dl><dt>Qué hace</dt><dd>${inline(c[1])}</dd><dt>Por qué va así</dt><dd>${inline(c[2])}</dd><dt>Si lo cambiás o lo sacás</dt><dd>${inline(c[3])}</dd></dl></details>`).join("")}</div>`));
    case"real":return one(el(`<div class="vs"><div><h3>En la simulación</h3>${md(s.a)}</div><div><h3>En la mesa de trabajo</h3>${md(s.b)}</div></div>`));
    case"code":return one(el(`<pre tabindex="0"><code>${pinta(s.c.trim())}</code></pre>`),s.y&&el(`<div class="tx">${md(s.y)}</div>`));
    case"lab":return one(labNode(s.id));
    case"labs":{const n=el("<div class='wid'></div>"),slot=el("<div></div>"),f=id=>slot.replaceChildren(labNode(id));n.append(rowOf(seg(s.ids.map(([a,b])=>[a,b]),s.ids[0][0],f)),slot);f(s.ids[0][0]);return one(n)}
    case"synth":{const T=TEMAS[lesson-1];return one(s.at!==undefined&&el(`<div>${FIG.bloques([["Controles","perillas y teclas"],["Oscilador","crea la nota"],["Filtro","da el brillo"],["VCA","le da forma"],["Mezcla y salida","la hace audible"]],s.at,"Cadena del sintetizador")}</div>`),T.rule&&el(`<div class="tx"><h3>Para recordar</h3><p class="rule">${inline(T.rule)}</p></div>`))}
    case"eval":return vEval();
  }return one()}
function labNode(id){const L=LABS[id],sv=S.labs[id];const b=new Board({lab:L,saved:sv,onsave:x=>{S.labs[id]=x;save()},ondone:()=>toast("Montaje resuelto: "+L.title+".")});if(sv?.done){b.done=true;b.check();b.guide()}return b.node}
function vEval(){
  const Q=evalOf(lesson),n=el(`<section class="step"><h2>Evaluación</h2><div></div></section>`),slot=n.lastElementChild;let i=0,ok=0;
  const id=lesson,show=()=>{if(i>=Q.length)return fin();const nx=el(`<button class="btn pri" type="button" hidden>${i<Q.length-1?"Siguiente pregunta":"Ver resultado"}</button>`);nx.onclick=()=>{i++;show()};slot.replaceChildren(el(`<p class="lbl">Pregunta ${i+1} de ${Q.length}</p>`),question(Q[i],r=>{if(r)ok++;grade(id,i,r?1:-1);nx.hidden=false;nx.focus()}),rowOf(nx));slot.lastElementChild.style.marginTop="16px"};
  const fin=()=>{$(".skip-eval",n)?.remove();S.score[id]=[ok,Q.length];save();const pass=ok/Q.length>=.66;const r=el(`<div class="wid"><p class="rule">${ok} de ${Q.length} correctas. ${ok===Q.length?"Lo tenés.":pass?"Bien encaminado: las que fallaste vuelven en el repaso.":"Conviene volver sobre los pasos que más te costaron."}</p><div class="row"></div></div>`);
    const m=el(`<button class="btn ${isDone(id)?"":"pri"}" type="button">${isDone(id)?"Marcar como pendiente":"Confirmo que lo entendí"}</button>`);m.onclick=()=>{if(isDone(id))delete S.done[id];else S.done[id]=today();save();top_();side();fin()};
    const re=el('<button class="btn" type="button">Repetir la evaluación</button>');re.onclick=()=>{i=ok=0;show()};$(".row",r).append(m,re);if(isDone(id)&&id<59)$(".row",r).prepend(el(`<a class="btn pri" href="#leccion-${id+1}">Seguir con ${esc(TEMAS[id].title)}</a>`));slot.replaceChildren(r)};
  show();
  if(!isDone(id)){const m=el('<div class="row skip-eval"><button class="btn q" type="button">Ya lo entendí, marcar sin evaluar</button></div>');m.firstElementChild.onclick=()=>{S.done[id]=today();save();top_();side();toast("Tema marcado como entendido.");m.remove()};n.append(m)}
  return n}
/* ---- repaso espaciado: cajas de Leitner con 1, 3, 7, 16, 35 y 90 días ---- */
function grade(id,k,r){const c=S.cards[id+"-"+k]||{b:0,d:0};c.b=r<0?0:clamp(c.b+r,1,6);c.d=today()+(r<0?1:BOX[c.b]);S.cards[id+"-"+k]=c;save()}
function vReview(P){
  let D=dueCards();const tot=D.length;
  // mezcla: primero lo que más tiempo lleva vencido, luego lo nuevo; se intercalan módulos
  D=D.map(x=>[x,(x[2]?x[2].d-1e6:0)+Math.random()*3]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).slice(0,10);
  const n=el(`<div><h1>Repaso</h1><p class="lead" style="margin-top:10px">Preguntas de los temas que ya confirmaste, espaciadas para que las recuerdes a largo plazo: 1, 3, 7, 16, 35 y 90 días.</p><div class="sec"></div></div>`),b=$(".sec",n);P.append(n);
  let i=0,ok=0;const q=[...D];
  const show=()=>{if(!q.length||i>=q.length){const nx=Object.values(S.cards).map(c=>c.d).filter(d=>d>today()).sort((a,b)=>a-b)[0];b.replaceChildren(el(`<p class="rule">${D.length?`Sesión terminada: ${ok} de ${D.length} a la primera.`:nDone()?"No hay nada pendiente hoy.":"Todavía no confirmaste ningún tema. Cuando completes uno, sus preguntas aparecen acá."} ${nx?`Lo próximo vence ${nx-today()===1?"mañana":"en "+(nx-today())+" días"}.`:""}</p>`));if(tot>D.length){const m=el('<div class="row"><button class="btn pri" type="button">Otra tanda de 10</button></div>');m.onclick=()=>{P.replaceChildren();vReview(P)};b.append(m)}side();return}
    const[id,k,again]=q[i],Q=evalOf(id)[k],r=el('<div class="row"></div>');
    b.replaceChildren(el(`<p class="lbl">${i+1} de ${q.length}${tot>10?`, ${tot} pendientes en total`:""}. <a href="#leccion-${id}">${esc(TEMAS[id-1].title)}</a></p>`),question(Q,g=>{const nx=()=>{i++;show()};if(again==="r"){const x=el('<button class="btn pri" type="button">Siguiente</button>');x.onclick=nx;r.append(x);x.focus();return}
      if(g){ok++;const a=el('<button class="btn" type="button">Me costó</button>'),c=el('<button class="btn pri" type="button">La sabía</button>');a.onclick=()=>{const o=S.cards[id+"-"+k]?.b||0;grade(id,k,o?0:1);nx()};c.onclick=()=>{grade(id,k,1);nx()};r.append(a,c);c.focus()}
      else{grade(id,k,-1);q.push([id,k,"r"]);const x=el('<button class="btn pri" type="button">Siguiente (volverá al final)</button>');x.onclick=nx;r.append(x);x.focus()}}),r)};show()}

/* ---- páginas ---- */
function vHome(P){
  const n=S.step[S.last]!==undefined&&!isDone(S.last)?TEMAS[S.last-1]:nextL(),d=dueCards().length,st=S.step[n.id],Lt=stepsOf(n.id).length;
  const h=el(`<div class="home">
  <section class="hero"><div><div><h1>Del circuito al sonido</h1>
    <p class="lead">Seguí la señal desde el oscilador hasta la salida. Ajustá los controles y escuchá qué cambia.</p></div></div></section>
  <div class="cont"><a href="#leccion-${n.id}"><span>${nDone()===59?"Curso completo · Volver al cierre":st!==undefined?`Continuar · Paso ${st+1} de ${Lt}`:nDone()?`Próximo tema, unos ${minutos(n.id)} min`:"Empezá por acá"}</span><strong>${n.id}. ${esc(n.title)} ${ICON.right}</strong></a>
    <a href="#repaso"><span>Repaso de hoy</span><strong>${d?`${Math.min(d,10)} preguntas`:"Al día"} ${ICON.right}</strong></a>
    <a href="#laboratorio"><span>Laboratorio</span><strong>${Object.keys(LABS).length} montajes y retos ${ICON.right}</strong></a></div>
  <div class="progress-label"><h2>Tu recorrido</h2><span>${nDone()} de 59 temas${nDone()<59?`, quedan unas ${horas(TEMAS.reduce((s,t)=>s+(isDone(t.id)?0:minutos(t.id)),0))}`:""}</span></div>
  <progress max="59" value="${nDone()}" aria-label="Temas confirmados"></progress>
  <div class="mods">${MODULOS.map((m,i)=>`<div style="--b:${MB[i]}"><i></i><div><h3>${m.n}</h3><p>${m.d}</p></div><div class="tl">${TEMAS.slice(m.from-1,m.to).map(t=>`<a href="#leccion-${t.id}" title="${esc(t.title)}" aria-label="${t.id}: ${esc(t.title)}${isDone(t.id)?", entendido":""}" class="${isDone(t.id)?"done":t.id===n.id?"next":""}">${t.id}</a>`).join("")}</div></div>`).join("")}</div>
  <p class="note" style="margin-top:22px">El color de cada módulo es su número en el código de colores de las resistencias, y el dibujo que acompaña a cada tema es una resistencia con su número en bandas: vas a terminar leyéndolas sin tabla.</p></div>`);
  const instrument=WID.cadena();
  instrument.classList.add("instrument");
  $(".hero",h).append(instrument);P.append(h)}
const temaDe=k=>TEMAS.find(t=>(LEC[t.id]?.steps||[]).some(s=>s.id===k&&s.k==="lab"||s.ids?.some(q=>q[0]===k)));
function vLabs(P){
  const E=Object.entries(LABS),hechos=E.filter(([k])=>S.labs[k]?.done).length;
  const card=([k,l])=>{const t=temaDe(k),st=S.labs[k]?.done?"Resuelto":S.labs[k]?"Empezado":"";return`<a href="#montaje-${k}" class="${st==="Resuelto"?"done":""}">${boardThumb(refParts(l))}<b>${esc(l.title.replace(/^(Reto|Avería): /,"").replace(/^./,c=>c.toUpperCase()))}</b><small><span>${t?`Tema ${t.id}`:""}</span><span>${st}</span></small></a>`};
  const sec=(t,d,L)=>`<section class="sec"><h2>${t}</h2>${d?`<p>${d}</p>`:""}<div class="list cards">${L.map(card).join("")}</div></section>`;
  P.append(el(`<div><h1>Laboratorio</h1><p class="lead" style="margin-top:10px">Una protoboard con simulación eléctrica a 3,3 V, multímetro y osciloscopio. Podés romper lo que quieras: acá es gratis.</p><div class="row" style="margin-top:20px"><a class="btn pri" href="#montaje-libre">Abrir mesa libre</a><a href="#montaje-proto" class="btn">Aprender a usar la placa</a><span class="lbl">${hechos} de ${E.length} resueltos</span></div>
  ${sec("Retos de diseño","Un objetivo, ninguna receta. La placa mide el resultado: cualquier solución que cumpla vale.",E.filter(x=>x[1].reto))}
  ${sec("Averías","Circuitos con una falla escondida. Encontrala midiendo.",E.filter(x=>x[1].fault))}
  ${MODULOS.map((m,i)=>{const L=E.filter(([k,l])=>{const t=temaDe(k);return!l.fault&&!l.reto&&t&&modOf(t.id)===i});return L.length?sec("Paso a paso: "+m.n.toLowerCase().replace("esp32-s3","ESP32-S3"),"",L):""}).join("")}</div>`));
  filtroLista(P,"Buscar por montaje, avería o tema")}
function filtroLista(P,hint){
  const search=el(`<input class="filter" type="search" placeholder="${hint}" aria-label="${hint}">`);
  const status=el('<p class="note" role="status"></p>');
  $("h1",P).parentElement.querySelector(".lead").after(search,status);
  const items=$$(".list>a,.gl>div",P);
  search.oninput=()=>{
    const q=gk(search.value.trim());
    for(const item of items)item.hidden=!gk(item.textContent+" "+(item.dataset.alias||"")).includes(q);
    for(const sec of $$("section.sec",P))sec.hidden=!$(".list>a:not([hidden])",sec);
    const count=items.filter(x=>!x.hidden).length;
    status.textContent=q?(count?count+" coincidencias":"Sin resultados. Probá otra palabra."):"";
  };
}
function vLab(id){const P=$("#page");if(id==="libre"){const n=el(`<div class="step"><h1>Mesa libre</h1><div class="row"><label class="fld">Partir de un montaje<select id="preset"><option value="">Placa vacía</option>${Object.entries(LABS).filter(x=>!x[1].fault).map(([k,l])=>`<option value="${k}">${esc(l.title)}</option>`).join("")}</select></label></div></div>`);let b;const mk=parts=>{b?.node.remove();b=new Board({saved:{parts,power:S.labs.libre?.power},onsave:x=>{S.labs.libre=x;save()}});n.append(b.node)};mk(S.labs.libre?.parts||[]);
    $("#preset",n).onchange=e=>{const L=LABS[e.target.value];b.push();if(!L)b.m.parts=[];else{b.lab=L;b.refer(L.steps.length-1);b.lab=null;b.m.supply.on=true}b.changed();b.probesChanged()};P.append(n);return}
  const L=LABS[id],t=temaDe(id),ids=Object.keys(LABS),sig=ids[ids.indexOf(id)+1],M=bom(L.fault?L.start:L.reto?[]:refParts(L));
  const n=el(`<div class="step lab-page"><div class="lhead"><h1>${esc(L.title)}</h1><p>${t?`<a href="#leccion-${t.id}">Tema ${t.id}: ${esc(t.title)}</a>`:""}<a href="#laboratorio">Todos los montajes</a></p></div></div>`);
  n.append(labNode(id));
  if(M.length)n.append(el(`<details class="bom"><summary>Materiales para armarlo de verdad</summary><ul>${M.map(([q,k])=>`<li><b>${q}</b> ${esc(k==="Cable"&&q>1?"cables":k)}</li>`).join("")}</ul><p class="note">Además de la protoboard y una fuente de 3,3 V. Cortá la alimentación antes de mover cables.</p></details>`));
  if(sig)n.append(el(`<div class="nav"><span></span><a class="btn" href="#montaje-${sig}">${esc(LABS[sig].title)} ${ICON.right}</a></div>`));
  P.append(n)}
function vGloss(P){P.append(el(`<div><h1>Glosario</h1><p class="lead" style="margin:10px 0 22px">En las lecciones, tocá cualquier palabra subrayada con puntos para ver su definición.</p><dl class="gl">${[...GLOSARIO].sort((a,b)=>a[0].localeCompare(b[0],"es")).map(([t,d,a])=>`<div tabindex="-1" id="term-${GLOSARIO.findIndex(x=>x[0]===t)}" data-alias="${esc((a||[]).join(" "))}"><dt>${esc(t)}${GT.has(gk(t))?` <a href="#leccion-${GT.get(gk(t))}">tema ${GT.get(gk(t))}</a>`:""}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></div>`));filtroLista(P,"Filtrar términos y definiciones")}
function vNotes(P){const N=TEMAS.filter(t=>S.notes[t.id]?.trim()),B=TEMAS.filter(t=>S.bm.includes(t.id));
  const n=el(`<div><h1>Apuntes y favoritos</h1><section class="sec"><h2>Favoritos</h2>${B.length?`<div class="list">${B.map(t=>`<a href="#leccion-${t.id}"><span>${esc(t.title)}</span><small>${t.id}</small></a>`).join("")}</div>`:'<p class="lead">Marcá un tema con la estrella de arriba para tenerlo a mano acá.</p>'}</section><section class="sec"><h2>Apuntes</h2>${N.length?N.map(t=>`<div class="wid"><h3><a href="#leccion-${t.id}">${esc(t.title)}</a></h3><p style="white-space:pre-wrap;max-width:70ch">${esc(S.notes[t.id])}</p></div>`).join("")+'<div class="row"><button class="btn" type="button">Copiar todos los apuntes</button></div>':'<p class="lead">Desde cualquier tema, abrí el cuaderno de arriba y escribí con tus palabras. Se guarda solo.</p>'}</section></div>`);
  const b=$(".btn",n);if(b)b.onclick=()=>copy(N.map(t=>`## ${t.id}. ${t.title}\n\n${S.notes[t.id]}`).join("\n\n"));n.querySelector("h1").after(Resaltados.library());P.append(n)}
function vFaq(P){P.append(el(`<div><h1>Mis dudas</h1><p class="lead" style="margin:10px 0 22px">Las preguntas que fuiste resolviendo durante el curso.</p><div class="kt">${DUDAS.map(([id,q,a])=>`<details><summary>${esc(q)}</summary><div class="tx" style="padding:0 4px 18px">${md(a)}<p><a href="#leccion-${id}">Ir a ${esc(TEMAS[id-1].title)}</a></p></div></details>`).join("")}</div></div>`))}
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast("Copiado al portapapeles.")}catch{toast("No se pudo copiar. Seleccioná el texto y copialo a mano.")}};
function vConf(P){
  const n=el(`<div><h1>Ajustes</h1><section class="sec"><h2>Llevar tu progreso a otro navegador</h2><p>El progreso, los apuntes, los resaltados y los montajes se guardan solo en este navegador. Copiá este texto y pegalo en el otro.</p><textarea id="exp" readonly aria-label="Tu progreso en texto">${esc(JSON.stringify(S))}</textarea><div class="row"><button class="btn pri" type="button" data-a="copy">Copiar mi progreso</button></div></section>
  <section class="sec"><h2>Traer progreso</h2><p>Acepta un texto exportado desde esta página o el de la versión anterior del curso. Para sacarlo de la versión anterior, abrila donde venías estudiando, abrí la consola del navegador (F12) y ejecutá:</p><pre><code>copy(localStorage.getItem("sintetizador-estudio-v2"))</code></pre><textarea id="imp" placeholder="Pegá acá el texto" aria-label="Progreso a importar"></textarea><div class="row"><button class="btn" type="button" data-a="imp">Importar</button></div></section>
  <section class="sec"><h2>Teclado</h2><p>Casi todo se puede hacer sin mouse.</p><div class="row"><button class="btn" type="button" data-a="keys">Ver los atajos</button></div></section>
  <section class="sec"><h2>Empezar de cero</h2><p>Borra temas confirmados, evaluaciones, repasos, apuntes, resaltados y montajes de este navegador.</p><div class="row"><button class="btn" type="button" data-a="wipe">Borrar todo mi progreso</button></div></section></div>`);
  let arm=false;n.onclick=e=>{const b=e.target.closest("[data-a]"),a=b?.dataset.a;if(a==="keys")atajos();if(a==="copy")copy($("#exp",n).value);
    if(a==="imp"){try{const o=JSON.parse($("#imp",n).value);if(typeof o!=="object"||!o||!(Array.isArray(o.done)||o.v===3))throw 0;S=migrate(o);$("#vol").value=S.vol;Snd.setVol(S.vol);save();applyTheme();pintarMenu();toast(`Progreso importado: ${nDone()} temas confirmados.`);location.hash="inicio"}catch{toast("Ese texto no es un progreso válido. Copialo entero, desde la primera llave hasta la última.")}}
    if(a==="wipe"){if(!arm){arm=true;b.textContent="Confirmar: borrar todo";return}S=Object.assign(migrate({done:[],theme:S.theme}),S.menu===false&&{menu:false});S.last=1;$("#vol").value=S.vol;Snd.setVol(S.vol);save();toast("Progreso borrado.");location.hash="inicio"}};P.append(n)}

const ATAJOS=[["← →","Paso anterior y siguiente de la lección"],["Dos dedos","En pantalla táctil, deslizar a la izquierda avanza y a la derecha retrocede"],["/","Buscar tema o término"],["M","Mostrar u ocultar el menú"],["F","Entrar o salir de pantalla completa"],["?","Ver esta lista"],["Esc","Cerrar paneles o soltar la herramienta de la placa"],["Flechas e Intro","Moverse por la placa y elegir un agujero"],["Supr","Quitar la pieza seleccionada"],["Ctrl+Z","Deshacer en la placa. Con Mayús, rehacer"]];
function atajos(){$("dialog.keys")?.remove();const d=el(`<dialog class="keys"><header><h2>Atajos de teclado</h2><button class="cl" type="button" aria-label="Cerrar">${ICON.x}</button></header><dl>${ATAJOS.map(([k,t])=>`<div><dt>${k}</dt><dd>${t}</dd></div>`).join("")}</dl></dialog>`);$(".cl",d).onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
/* ---- eventos globales ---- */
function applyTheme(){const t=S.theme||document.documentElement.dataset.theme;document.documentElement.dataset.theme=t}
$("#menu").innerHTML=ICON.menu;$("#nt").innerHTML=ICON.note;$("#th").innerHTML=ICON.sun;$("#volic").innerHTML=ICON.vol;
$("#vol").value=S.vol;Snd.vol=S.vol;$("#vol").oninput=e=>{S.vol=+e.target.value;Snd.setVol(S.vol);save()};
$("#sidex").innerHTML=ICON.x;$("#menu").onclick=()=>verMenu(!menuVisto());$("#sidex").onclick=$("#scrim").onclick=closeSide;
angosta.addEventListener("change",()=>{$("#side").classList.remove("open");$("#scrim").classList.remove("open");pintarMenu()});
$("#fs").onclick=()=>Pant.cambiar();for(const e of["fullscreenchange","webkitfullscreenchange"])document.addEventListener(e,()=>Pant.pintar());
// iPad: Safari dibuja su propia X arriba a la izquierda y se identifica como Mac
document.documentElement.classList.toggle("ipad",/iPad/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);pintarMenu();Pant.pintar();
$("#ant").innerHTML=ICON.left;$("#sig").innerHTML=ICON.right;$("#ant").onclick=()=>move(-1);$("#sig").onclick=()=>move(1);
$("#th").onclick=()=>{S.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";applyTheme();save()};
$("#bm").onclick=()=>{S.bm=S.bm.includes(lesson)?S.bm.filter(x=>x!==lesson):[...S.bm,lesson];save();top_()};
$("#nt").onclick=()=>{const o=$(".draw");if(o){o.remove();return}const id=lesson,d=el(`<aside class="draw" aria-label="Apuntes"><header><h3>${esc(TEMAS[id-1].title)}</h3><button class="cl" type="button" aria-label="Cerrar apuntes">${ICON.x}</button></header><textarea id="note" placeholder="Explicalo con tus palabras, como si se lo contaras a otro programador.">${esc(S.notes[id]||"")}</textarea><p class="note">Se guarda mientras escribís.</p></aside>`);$("textarea",d).oninput=e=>{S.notes[id]=e.target.value;save();if(lesson)top_()};$(".cl",d).onclick=()=>d.remove();document.body.append(d);$("textarea",d).focus()};
$("#search").oninput=e=>{query=e.target.value;side()};
$(".skip").onclick=e=>{e.preventDefault();$("#page").focus()};
$("#side").addEventListener("click",e=>{
  const a=e.target.closest("a");
  if(a){closeSide();if(query){query="";$("#search").value=""}if(a.hash===location.hash){e.preventDefault();go()}}
});
$("#nav").onclick=e=>{const b=e.target.closest("[data-m]");if(b){const i=+b.dataset.m;open.has(i)?open.delete(i):open.add(i);side()}};
document.addEventListener("click",e=>{const t=e.target.closest(".tm"),p=$(".pop");if(p)p.remove();if(!t||p?.dataset.g===t.dataset.g)return;const g=GL.get(t.dataset.g),r=t.getBoundingClientRect(),n=el(`<div class="pop" role="tooltip" data-g="${t.dataset.g}"><b>${esc(g[0])}</b><br>${esc(g[1])}</div>`);document.body.append(n);n.style.left=clamp(r.left,8,innerWidth-n.offsetWidth-8)+"px";n.style.top=(r.bottom+n.offsetHeight+12>innerHeight?r.top-n.offsetHeight-8:r.bottom+8)+"px"});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){$(".pop")?.remove();$(".draw")?.remove();closeSide()}if(!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest("input,textarea,select,[contenteditable]")&&!$("dialog[open]")){if(e.key==="/"){e.preventDefault();if(!menuVisto())verMenu(true);$("#search").focus();return}if(!e.repeat&&e.key.toLowerCase()==="m"){verMenu(!menuVisto());return}if(!e.repeat&&e.key.toLowerCase()==="f"&&Pant.puede()){Pant.cambiar();return}if(e.key==="?"){e.preventDefault();atajos();return}}
  if(e.defaultPrevented||$("dialog[open]")||$("#side").classList.contains("open")||page!=="leccion"||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!getSelection()?.isCollapsed||e.target.closest("input,textarea,select,.bsvg,.seg,[contenteditable]"))return;if(e.key==="ArrowRight")move(1);if(e.key==="ArrowLeft")move(-1)});
addEventListener("scroll",()=>$(".pop")?.remove(),{passive:true});addEventListener("resize",()=>$$(".wid").forEach(n=>n.redraw&&n.redraw()));
document.addEventListener("visibilitychange",()=>{if(document.hidden)Snd.stop()});
Resaltados.init();addEventListener("hashchange",go);applyTheme();go();
