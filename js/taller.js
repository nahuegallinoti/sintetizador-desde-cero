"use strict";
// Un ciclo en régimen estacionario. Fuente y entrada ideales, sin carga en la salida.
function cicloHC14(r,c) {
  const {vtm,vtp}=Motor.HC14;
  const tau=r*c, alta=tau*Math.log((1-vtm)/(1-vtp)), baja=tau*Math.log(vtp/vtm);
  const periodo=alta+baja;
  function muestra(t) {
    const fase=t%periodo, carga=fase<alta, salida=carga?3.3:0;
    const entrada=carga ? 3.3*(1-(1-vtm)*Math.exp(-fase/tau)) : 3.3*vtp*Math.exp(-(fase-alta)/tau);
    return {entrada,salida,i:(salida-entrada)/r,carga};
  }
  return {alta,baja,periodo,muestra};
}

function microscopio(){
  let r=10000,c=100e-9,fraccion=.24;
  const cv=canvas(252,"Dos ciclos. Entrada del inversor en ámbar y salida en celeste. Las líneas punteadas marcan los umbrales.");
  const lectura=outOf(),estado=el('<p class="explain"></p>');
  const rc=ctlOf(slider({l:"Resistencia",min:1e3,max:100e3,v:r,step:1000,u:"Ω"},v=>{r=v;draw()}),
    slider({l:"Condensador",min:10e-9,max:220e-9,v:c,step:10e-9,u:"F"},v=>{c=v;draw()}));
  const cursor=slider({l:"Cursor de tiempo",min:0,max:200,v:24,step:.1,f:v=>v.toLocaleString("es")+" %"},v=>{fraccion=v/100;draw()});
  const jump=el('<button class="btn" type="button">Próximo cambio</button>');
  jump.onclick=()=>{
    const m=cicloHC14(r,c),u=m.alta/m.periodo;
    fraccion=[u,1,1+u,2].find(x=>x>fraccion+.001)??0;
    fraccion=Math.ceil(fraccion*1000)/1000;
    cursor.set(fraccion*100);draw();
  };
  function draw(){
    const m=cicloHC14(r,c),T=m.periodo,t=T*fraccion,p=m.muestra(t);
    screen(cv,{t0:0,t1:2*T,lo:-.4,hi:3.7,cursor:t,ticks:[0,.98,1.81,3.3],
      marks:[{v:Motor.HC14.vtp*3.3},{v:Motor.HC14.vtm*3.3}],
      traces:[{name:"1 · Entrada",fn:t=>m.muestra(t).entrada},{name:"2 · Salida",fn:t=>m.muestra(t).salida}]});
    lectura.innerHTML=stats([["Frecuencia",fmt(1/T,"Hz")],["Período",fmt(T,"s")],["Tiempo",fmt(t,"s")],["Pata 1",fmt(p.entrada,"V")],["Pata 2",fmt(p.salida,"V")],["Corriente por R",fmt(p.i,"A")]]);
    estado.innerHTML=p.carga?"<b>Carga · 2 → R → 1</b> La salida alta empuja corriente hacia C. Cuando la entrada supera 1,81 V, la salida cae.":"<b>Descarga · 1 → R → 2</b> C devuelve corriente hacia la salida baja. Al pasar por debajo de 0,98 V, la salida sube.";
  }
  const n=box(el("<h3>Seguí la carga de un ciclo</h3>"),cv,cursor,rowOf(jump,el('<a class="btn q" href="#montaje-osc">Abrir en la placa →</a>')),estado,lectura,rc,
    el('<p class="note">Desplazá el cursor blanco o saltá de un cambio al siguiente. El signo positivo indica corriente desde la pata 2 hacia C. Los umbrales son estimaciones para 3,3 V. La placa también modela la resistencia de salida.</p>'));
  requestAnimationFrame(draw);n.redraw=draw;return n;
}

function respuestaRC(r,c,f,hp){
  const corte=1/(TAU*r*c),x=f/corte;
  const ganancia=(hp?x:1)/Math.hypot(1,x);
  return {corte,ganancia,db:20*Math.log10(ganancia),fase:(hp?Math.PI/2:0)-Math.atan(x)};
}
function bancoRC(alto){
  let r=4700,c=1e-7,f=220,hp=alto;
  const cv=canvas(220,"Seno de entrada y salida filtrada en voltios"),out=outOf();
  const tono=slider({l:"Frecuencia de prueba",min:1,max:20000,log:1,u:"Hz",v:f},v=>{f=v;draw()});
  const corte=el('<button type="button" class="btn">Probar en el corte</button>');
  corte.onclick=()=>{f=respuestaRC(r,c,f,hp).corte;tono.set(f);draw()};
  const n=box(el("<h3>Del componente a la señal</h3>"),rowOf(seg([["bp","Paso bajo"],["ap","Paso alto"]],alto?"ap":"bp",v=>{hp=v==="ap";draw()}),corte),
    cv,ctlOf(slider({l:"R",min:1000,max:22000,step:100,v:r,u:"Ω"},v=>{r=v;draw()}),
    slider({l:"C",min:10e-9,max:470e-9,step:10e-9,v:c,u:"F"},v=>{c=v;draw()}),tono),out,
    el('<p class="note">La entrada tiene 1 V de pico. Compará la altura y el desplazamiento de las crestas. A la frecuencia de corte queda un 70,7 % y la fase cambia 45°. Modelo RC ideal sin carga, con tres ciclos visibles.</p>'));
  function draw(){
    const p=respuestaRC(r,c,f,hp);
    screen(cv,{t0:0,t1:3/f,lo:-1.3,hi:1.3,ticks:[-1,0,1],traces:[
      {name:"Entrada",fn:t=>Math.sin(TAU*f*t),color:CH[1]},
      {name:"Salida",fn:t=>p.ganancia*Math.sin(TAU*f*t),color:CH[0]}]});
    const dec=x=>x.toFixed(1).replace(".",",");
    out.innerHTML=stats([["Corte",fmt(p.corte,"Hz")],["Amplitud",dec(p.ganancia*100)+" %"],["Ganancia",dec(p.db)+" dB"],["Fase",dec(p.fase*180/Math.PI)+"°"]]);
  }
  n.redraw=draw;requestAnimationFrame(draw);return n;
}

function casoPractico(id){
  const [q,pista,a,b,why]=CASOS[id];
  const datos=typeof a==="number"?{q,n:a,u:b,why,tol:.025}:{q,o:[a,b],a:0,why};
  const n=el(`<section class="case"><h3>Probá lo que aprendiste</h3><div></div>
    <details><summary>Necesito una pista</summary><p>${esc(pista)}</p></details>
    <div class="row"><button class="btn" type="button" hidden>Volver a intentar</button></div></section>`);
  const retry=$(".btn",n);
  function show(){
    retry.hidden=true;
    $("details",n).open=false;
    $("div",n).replaceChildren(question(datos,()=>{retry.hidden=false}));
  }
  retry.onclick=()=>{show();$(".opts input,.opts button",n).focus()};
  show();return n;
}

function juegoNodos(){
  const q=el('<p class="big"></p>'),r=el('<p class="fb" role="status"></p>');
  const yes=el('<button class="btn" type="button">Mismo nodo</button>'),no=el('<button class="btn" type="button">Separados</button>'),next=el('<button class="btn pri" type="button">Otro par →</button>');
  const placa=el('<div class="mini-board"></div>');
  const rows=["T+","T-",..."ABCDEFGHIJ","B+","B-"];
  let a,b,first,ok=0,total=0;
  function paint(reveal){
    let s="";
    for(const row of rows){
      const y=ROWY[row],name=row.length===2?row[1]:row;
      s+=`<text x="15" y="${y+5}">${name}</text>`;
      for(let j=0;j<12;j++){
        const h=row+(j+first),x=40+22*j;
        const chosen=h===a||h===b,hit=strip(a)===strip(h),other=strip(b)===strip(h);
        if(reveal&&(hit||other))s+=`<rect x="${x-10}" y="${y-10}" width="21" height="20" fill="${hit?"#bad3ff":"#ffd894"}"/>`;
        s+=`<circle cx="${x}" cy="${y}" r="${chosen?8:3.6}" fill="${chosen?"#14469f":"#50565e"}"/>`;
        if(chosen)s+=`<circle cx="${x}" cy="${y}" r="3" fill="white"/>`;
      }
    }
    for(let i=0;i<12;i++)s+=`<text x="${40+22*i}" y="193">${first+i}</text>`;
    placa.innerHTML=`<svg role="img" aria-label="Detalle de la placa, agujeros ${a} y ${b}" viewBox="0 0 306 376">${s}</svg>`;
  }
  function pick(){
    first=1+Math.floor(Math.random()*19);
    const j=first+Math.floor(Math.random()*9),i=Math.floor(Math.random()*5);
    [a,b]=[["ABCDE"[i]+j,"ABCDE"[(i+2)%5]+j],["E"+j,"F"+j],["B"+j,"B"+(j+1)],["T+"+j,"T+"+(j+3)],["B-"+j,"T-"+j],["F"+j,"J"+j]][Math.floor(Math.random()*6)];
    q.textContent=`¿${a} y ${b} comparten contacto interno?`;
    yes.disabled=no.disabled=false;next.hidden=true;r.textContent="";r.className="fb";paint(false);
  }
  function answer(v){
    const same=strip(a)===strip(b),right=v===same;
    if(right)ok++;total++;
    yes.disabled=no.disabled=true;next.hidden=false;
    paint(true);r.className="fb "+(right?"good":"bad");
    r.textContent=(right?"Correcto. ":"Revisá las tiras. ")+(same?"Comparten una tira continua.":a.includes("-")?"Cada carril es independiente.":Proto.col(a)!==Proto.col(b)?"Columnas distintas, tiras distintas.":"La ranura central separa A–E de F–J.")+` Aciertos: ${ok} de ${total}.`;
    next.focus({preventScroll:true});
  }
  yes.onclick=()=>answer(true);no.onclick=()=>answer(false);next.onclick=()=>{pick();yes.focus({preventScroll:true})};
  pick();return box(q,placa,rowOf(yes,no,next),r,el('<p class="note">Placa sin puentes. T indica carril superior y B con signo, inferior. B sin signo es la fila B.</p>'));
}
