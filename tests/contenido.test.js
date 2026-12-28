// Integridad del contenido: enlaces al glosario, esquemas, montajes, preguntas
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..");
let src=["js/esquemas-def.js","contenido/temas.js","contenido/glosario.js",...[1,2,3,4,5,6,7].map(i=>`contenido/m${i}.js`),"contenido/dudas.js","contenido/puentes.js"].map(f=>fs.readFileSync(path.join(R,f),"utf8")).join("\n");
const wid=["js/interactivos.js","js/interactivos-extra.js"].map(f=>fs.readFileSync(path.join(R,f),"utf8")).join("\n"),figs=fs.readFileSync(path.join(R,"js/figuras.js"),"utf8"),LABS=require("../js/montajes.js");
const c={fmt:()=>"",Motor:{}};vm.createContext(c);vm.runInContext(src+"\nthis.X={LEC,TEMAS,GLOSARIO,ESQ,DUDAS,MODULOS,PUENTES}",c);const{LEC,TEMAS,GLOSARIO,ESQ,MODULOS,PUENTES}=c.X;
let bad=0;const err=m=>{bad++;console.log("MAL  "+m)},k=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const G=new Set(GLOSARIO.flatMap(([t,,a])=>[t,...(a||[])]).map(k));let words=0,nq=0;const used=new Set;
if(TEMAS.length!==59)err("no hay 59 temas");
for(const t of TEMAS){const L=LEC[t.id];if(!L){err("falta lección "+t.id);continue}
  const txt=JSON.stringify(L);for(const m of txt.matchAll(/\[\[([^"\[\]]+)\]\]/g))if(!G.has(k(m[1].split("|")[0])))err(`${t.id}: término sin glosario [[${m[1]}]]`);
  words+=txt.split(/\s+/).length;if(L.steps.length<6)err(t.id+" tiene pocos pasos: "+L.steps.length);
  for(const s of L.steps){if(!s.t)err(t.id+" paso sin título");if(s.k==="esq"&&!ESQ[s.id])err(t.id+" esquema "+s.id);if(s.k==="wid"&&!new RegExp("^"+s.id+"\\(","m").test(wid))err(t.id+" interactivo "+s.id);if(s.k==="lab"){if(!LABS[s.id])err(t.id+" montaje "+s.id);used.add(s.id)}if(s.k==="labs")s.ids.forEach(x=>{if(!LABS[x[0]])err(x[0]);used.add(x[0])});if(s.fig){const m=String(s.fig).match(/FIG\.(\w+)/);if(!new RegExp("^"+m[1]+"\\(","m").test(figs))err("figura "+m[1])}}
  for(const q of [...L.steps.filter(s=>s.k==="q"),...(L.ev||[]),t]){nq++;if(!q.why)err(t.id+" sin explicación: "+q.q);if(q.n===undefined&&!(q.o&&q.o[q.a]))err(t.id+" respuesta inválida: "+q.q)}
  for(const s of L.steps)if(s.ver&&!ESQ[s.ver]&&!new RegExp("^"+s.ver+"\\(","m").test(wid))err(t.id+" qué pasa sin circuito: "+s.ver);
  const p=PUENTES[t.id];if(!p||!p[1]||!p[2])err(t.id+" sin puente de arranque");else if(p[0].some(n=>n>=t.id)||(t.id>1&&!p[0].length))err(t.id+" se apoya en un tema posterior o en ninguno");
  if((L.ev||[]).length<2)err(t.id+" evaluación corta")}
for(const i in LABS)if(!used.has(i))err("montaje sin lección: "+i);
if(MODULOS[6].to!==59)err("módulos");
console.log(`${TEMAS.length} temas, ${TEMAS.reduce((s,t)=>s+LEC[t.id].steps.length+1,0)} pasos, ${nq} preguntas, ~${words} palabras, ${GLOSARIO.length} términos, ${bad} errores`);process.exit(bad?1:0);
