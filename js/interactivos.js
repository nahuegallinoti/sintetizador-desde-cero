"use strict";
/* ============================================================================
   LABORATORIOS PEQUEÑOS: cada función devuelve un elemento listo para insertar
   ========================================================================== */
const TAU=2*Math.PI;
const SHAPES={seno:{n:"Senoidal",h:k=>k===1?1:0},triangular:{n:"Triangular",h:k=>k%2?8/Math.PI**2/(k*k)*(((k-1)/2)%2?-1:1):0},cuadrada:{n:"Cuadrada",h:k=>k%2?4/Math.PI/k:0},sierra:{n:"Diente de sierra",h:k=>2/Math.PI/k*(k%2?1:-1)}};
const maxH=(f,n=60)=>Math.max(1,Math.min(n,Math.floor(20000/f)));
const canvas=(h,l)=>el(`<canvas class="screen" style="height:${h}px" role="img" aria-label="${l}"></canvas>`);
const box=(...c)=>{const n=el('<div class="wid"></div>');n.append(...c.filter(Boolean));return n};
const rowOf=(...c)=>{const n=el('<div class="row"></div>');n.append(...c);return n};
const ctlOf=(...c)=>{const n=el('<div class="ctl"></div>');n.append(...c);return n};
const outOf=()=>el('<div class="outs"></div>');
/* Fase sincronizada con el sonido: los gráficos avanzan con el reloj del audio */
const WID={
electrones(o={}){
  // modo 1: solo empuje y movimiento. modo 2: voltaje y corriente, ya con unidades
  const m2=o.modo===2,cv=canvas(210,"Electrones en un cable"),out=outOf();let V=m2?3.3:1.5,open=!m2;const N=70,Q=Array.from({length:N},()=>({x:Math.random(),y:Math.random(),a:Math.random()*7}));
  const fuerza=v=>v<.1?"ninguna":v<1.2?"floja":v<2.6?"media":v<4?"fuerte":"muy fuerte";
  const n=box(rowOf(seg([["1","Circuito abierto"],["0","Circuito cerrado"]],open?"1":"0",v=>open=v==="1","Estado del circuito")),cv,ctlOf(m2?slider({l:"Voltaje de la fuente",min:0,max:5,step:.1,v:V,u:"V"},v=>V=v):slider({l:"Fuerza de la pila",min:0,max:5,step:.1,v:V,f:fuerza},v=>V=v)),out,el('<p class="note">Escala exagerada: en un cable real cada electrón avanza menos de un milímetro por segundo. La lamparita enciende al instante porque empiezan a moverse todos a la vez, no porque uno llegue corriendo desde la pila.</p>'));
  Loop.add(n,dt=>{const[c,w]=lienzo(cv,210),I=open?0:V/33,y0=35,H=125;
    c.fillStyle="#3b2a1a";c.fillRect(0,y0,w,H);
    for(let i=0;i<w/38;i++)for(let j=0;j<3;j++){const x=20+i*38+(j%2)*19,y=y0+22+j*40;c.fillStyle="#8a5a2b";c.beginPath();c.arc(x,y,8,0,7);c.fill();c.fillStyle="#ffd9a0";c.textAlign="center";c.fillText("+",x,y+4)}
    const sp=I*1.1,quiet=calm();for(const e of Q){e.a+=(Math.random()-.5)*2;if(!quiet){e.x-=(sp+Math.cos(e.a)*.05)*dt;e.y+=Math.sin(e.a)*.36*dt}e.x=(e.x+1)%1;if(e.y<.05||e.y>.95)e.a=-e.a;e.y=clamp(e.y,.04,.96);c.fillStyle="#6fd0ff";c.beginPath();c.arc(e.x*w,y0+e.y*H,4.5,0,7);c.fill()}
    c.fillStyle="#9fb0bd";c.font="13px 'Atkinson Hyperlegible',system-ui";c.textAlign="left";c.fillText("Fijos, los átomos de cobre. En celeste, los electrones",10,20,w-20);
    c.fillStyle="#d5dfe6";c.fillText("← hacia el polo +",10,196);c.textAlign="right";c.fillText("viene del polo −",w-10,196);
    if((n.k=(n.k||0)+1)%8===1){const t=I<.002?"0":(I/1.602e-19).toExponential(1).replace(".",",").replace(/e\+(\d+)/,(_,d)=>" × 10"+[...d].map(x=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[x]).join("")),h=stats(m2?[["Voltaje de la fuente",Vf(V)],["Corriente",I?fmt(I,"A"):"0 A"],["Electrones por segundo",t]]:[["Los electrones",I<.002?"se agitan, pero no van a ningún lado":"avanzan todos hacia el polo +"]]);if(h!==n.h)out.innerHTML=n.h=h}});return n},
orden(){const h=el("<div></div>"),f=k=>h.replaceChildren(new Esquema(ESQ[k]()).node);f("orden_a");return box(rowOf(seg([["orden_a","Resistencia primero"],["orden_b","Lamparita primero"]],"orden_a",f,"Orden de las piezas")),h)},
masa(){const h=el("<div></div>"),f=k=>{h.innerHTML="";h.append(new Esquema(ESQ[k]()).node)};f("masa1");return box(rowOf(seg([["masa1","GND abajo"],["masa2","GND en el medio"],["masa3","GND arriba"]],"masa1",f)),h)},
bandas(){
  // d: cifras y multiplicador. Con cinco bandas hay una cifra más
  let d=[3,3,1],cinco=false,quiz=false;const marco=el("<div class=\"marco\"></div>"),TOL={4:["#c9a227","dorado, 5 %",.05],5:["#7a4524","marrón, 1 %",.01]};
  const dibujo=()=>{const b=[...d.map(x=>BANDS[x]),TOL[cinco?5:4][0]],X=cinco?[86,114,142,170,222]:[92,126,160,218];return`<svg viewBox="0 0 320 70" style="max-width:420px" role="img" aria-label="Resistencia con bandas ${d.map(x=>BNAME[x]).join(", ")} y ${TOL[cinco?5:4][0]==="#c9a227"?"dorado":"marrón"}"><path d="M0 35H320" stroke="#9aa2ad" stroke-width="5"/><rect x="60" y="10" width="200" height="50" rx="18" fill="${cinco?"#a9c6dc":"#dcc08d"}" stroke="${cinco?"#6d8ea6":"#9c7f4c"}"/>${b.map((c,i)=>`<rect x="${X[i]}" y="10" width="14" height="50" fill="${c}"/>`).join("")}</svg>`};
  const valor=()=>d.slice(0,-1).reduce((s,x)=>s*10+x,0)*10**d[d.length-1];
  const E12=[10,12,15,18,22,27,33,39,47,56,68,82],alea=()=>{const v=E12[Math.floor(Math.random()*12)],m=1+Math.floor(Math.random()*4);d=cinco?[Math.floor(v/10),v%10,0,m-1]:[Math.floor(v/10),v%10,m]};
  const ver=()=>{marco.replaceChildren(el(`<div class="bandpic">${dibujo()}</div>`));
    if(quiz){const v=valor();marco.append(question({q:"¿Cuántos ohmios son?",n:v,u:"Ω",tol:.004,why:`${d.slice(0,-1).join(", ")} y ${d[d.length-1]===0?"ningún cero más":d[d.length-1]===1?"un cero":d[d.length-1]+" ceros"}: ${fmt(v,"Ω")}.`}),rowOf(btn("Otra resistencia",()=>{alea();ver()})));return}
    const n=d.length-1,o=outOf(),mk=(i,l,L)=>{const s=el(`<label class="fld">${l}<select>${L.map(k=>`<option value="${k}" ${k===d[i]?"selected":""}>${BNAME[k]} (${i<n?k:"× "+fmt(10**k,"")})</option>`).join("")}</select></label>`);$("select",s).onchange=e=>{d[i]=+e.target.value;$(".bandpic",marco).innerHTML=dibujo();up()};return s},all=[0,1,2,3,4,5,6,7,8,9];
    const up=()=>{const v=valor(),[,t,p]=TOL[cinco?5:4],q=x=>(+x.toPrecision(4)).toLocaleString("es");o.innerHTML=stats([["Valor",fmt(v,"Ω")],[`Con tolerancia (${t})`,v>=1e6?q(v*(1-p)/1e6)+" a "+q(v*(1+p)/1e6)+" MΩ":v>=1e3?q(v*(1-p)/1e3)+" a "+q(v*(1+p)/1e3)+" kΩ":q(v*(1-p))+" a "+q(v*(1+p))+" Ω"]])};
    marco.append(rowOf(...d.map((_,i)=>i===n?mk(i,"Multiplicador",[0,1,2,3,4,5]):mk(i,i+1+".ª cifra",i?all:all.slice(1)))),o);up()};
  const w=box(rowOf(seg([["4","4 bandas"],["5","5 bandas"]],"4",v=>{const x=valor();cinco=v==="5";if(quiz)alea();else{const e=Math.floor(Math.log10(x)+1e-9);d=cinco?[Math.floor(x/10**e),Math.floor(x/10**(e-1)+1e-6)%10,0,Math.max(0,e-2)]:[Math.floor(x/10**e),Math.floor(x/10**(e-1)+1e-6)%10,Math.max(0,e-1)]}ver()},"Cantidad de bandas"),seg([["0","Explorar"],["1","Practicar"]],"0",v=>{quiz=v==="1";if(quiz)alea();ver()},"Modo")),marco);ver();return w},
nodos(){return juegoNodos()},
condensador(){
  const cv=canvas(230,"Placas de un condensador cargándose"),o=outOf();let v=0,on=false,R=1e4,C=1e-4,h=[];
  const b=el('<button class="btn" type="button">Conectar a 3,3 V</button>');b.onclick=()=>{on=!on;b.textContent=on?"Conectar a 0 V (descargar)":"Conectar a 3,3 V"};
  const n=box(cv,ctlOf(slider({l:"R",min:2e3,max:4e4,log:1,v:R,u:"Ω"},x=>R=x),slider({l:"C",min:2e-5,max:2e-4,log:1,v:C,u:"F"},x=>{v=v*C/x>3.3?3.3:v*C/x;C=x})),rowOf(b),o);let T=0;
  Loop.add(n,dt=>{const i=((on?3.3:0)-v)/R;v+=((on?3.3:0)-v)*(1-Math.exp(-dt/(R*C)));T+=dt;h.push([T,v]);while(h[0][0]<T-6)h.shift();
    const w=cv.clientWidth,H=230,d=Math.min(2,devicePixelRatio);cv.width=w*d;cv.height=H*d;const c=cv.getContext("2d");c.scale(d,d);c.fillStyle="#10161c";c.fillRect(0,0,w,H);
    const pw=Math.min(190,w*.36),pl=70+C/2e-4*90,cy=112;c.fillStyle=vcol(v);c.fillRect(pw/2-34,cy-pl/2,9,pl);c.fillStyle=vcol(0);c.fillRect(pw/2+25,cy-pl/2,9,pl);c.fillStyle="#24303a";c.fillRect(pw/2-25,cy-pl/2,50,pl);
    const q=Math.round(v*C/(3.3*2e-4)*40);c.font="bold 13px system-ui";c.textAlign="center";for(let k=0;k<q;k++){const y=cy-pl/2+pl*((k+.5)/Math.max(q,1));c.fillStyle="#ffb3a8";c.fillText("+",pw/2-42-(k%2)*10,y+4);c.fillStyle="#a9ccff";c.fillText("−",pw/2+42+(k%2)*10,y+4)}
    c.fillStyle="#9fb0bd";c.font="13px 'Atkinson Hyperlegible',system-ui";c.fillText("aislante",pw/2,cy+pl/2+16>H-8?H-8:cy+pl/2+16);
    const x0=pw+44,W=w-x0-12,y0=20,hh=170;c.strokeStyle="#26323c";c.strokeRect(x0,y0,W,hh);c.textAlign="right";for(const[t,l]of[[0,"0"],[2.086,"63 %"],[3.3,"3,3 V"]]){const y=y0+hh*(1-t/3.5);c.beginPath();c.moveTo(x0,y);c.lineTo(x0+W,y);c.stroke();c.fillText(l,x0-5,y+4)}
    c.strokeStyle=CH[0];c.lineWidth=2.5;c.beginPath();h.forEach(([t,u],k)=>{const x=x0+W*(1-(T-t)/6),y=y0+hh*(1-u/3.5);k?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.fillText("últimos 6 segundos, en tiempo real",x0+W,H-12);
    if(((n.k=(n.k||0)+1)%6)===1)o.innerHTML=stats([["τ = R × C",fmt(R*C,"s")],["Voltaje",Vf(v)],["Corriente",A(i)],["Carga Q = C × V",fmt(v*C,"C")]])});return n},
histeresis(){
  const cv=canvas(270,"Entrada con ruido y dos detectores"),o=outOf();let noise=.35,hys=.83,seed=1;const mid=1.39;
  const N=()=>{let s=seed;return()=>((s=(s*16807)%2147483647)/2147483647-.5)*2};
  const n=box(cv,ctlOf(slider({l:"Ruido en la entrada",min:0,max:.9,step:.01,v:noise,u:"V"},v=>{noise=v;d()}),slider({l:"Histéresis (separación entre umbrales)",min:0,max:1.4,step:.01,v:hys,u:"V"},v=>{hys=v;d()})),o);
  function d(){const r=N(),M=600,x=[],ts=[];for(let i=0;i<M;i++){ts.push(i/M);x.push(1.4+1.35*Math.sin(TAU*1.5*i/M)+noise*r())}let a=1,b=1,ca=0,cb=0;const A1=[],B1=[];for(const v of x){const na=v>mid?0:1;if(na!==a)ca++;a=na;let nb=b;if(b&&v>mid+hys/2)nb=0;if(!b&&v<mid-hys/2)nb=1;if(nb!==b)cb++;b=nb;A1.push(3.5+a*.9);B1.push(4.8+b*.9)}
    screen(cv,{t0:0,t1:1,lo:-.6,hi:6,ticks:[0,3.3],xl0:"",xl1:"tiempo",traces:[{ts,vs:x,name:"Entrada con ruido"},{ts,vs:A1,name:"Un solo umbral",color:CH[2]},{ts,vs:B1,name:"Schmitt",color:CH[3]}],marks:[{v:mid+hys/2},{v:mid-hys/2}]});o.innerHTML=stats([["Cambios con un umbral",ca],["Cambios con Schmitt",cb],["Cambios reales de la señal","3"]])}
  requestAnimationFrame(d);n.dataset.redraw=1;n.redraw=d;return n},
ondas(p={}){
  let f=p.f||220,a=.6,s=p.s||"seno",pw=.5;const cv=canvas(200,"Onda en el tiempo"),sp=canvas(150,"Espectro"),o=outOf();let live=null;
  // armónico k como [seno, coseno]; el pulso depende de su ciclo de trabajo
  const har=k=>s==="cuadrada"?[2*(1-Math.cos(TAU*k*pw))/(Math.PI*k),2*Math.sin(TAU*k*pw)/(Math.PI*k)]:[SHAPES[s].h(k),0];
  const co=()=>Array.from({length:maxH(f)},(_,i)=>har(i+1));
  const b=listenBtn("Escuchar",(ctx,out)=>{const g=ctx.createGain(),os=ctx.createOscillator();g.gain.value=a;os.setPeriodicWave(pwave(ctx,co()));os.frequency.value=f;os.connect(g);g.connect(out);os.start();live={os,g};return{stop:()=>{os.stop();live=null}}});
  const up=(sh)=>{if(live){const t=Snd.ctx.currentTime;live.os.frequency.setTargetAtTime(f,t,.01);live.g.gain.setTargetAtTime(a,t,.01);if(sh)live.os.setPeriodicWave(pwave(Snd.ctx,co()))}d()};
  const W=x=>{const u=((x%1)+1)%1;return s==="seno"?Math.sin(TAU*u):s==="cuadrada"?(u<pw?1:-1):s==="triangular"?(u<.25?4*u:u<.75?2-4*u:4*u-4):2*u-(u<.5?0:2)};let ph=0;
  const d=()=>{o.innerHTML=stats([["Frecuencia",fmt(f,"Hz")],["Período",fmt(1/f,"s")],["Nota más cercana",noteName(f)]]);if(p.spec!==false)spectrum(sp,Array.from({length:12},(_,i)=>({l:String(i+1),a:Math.hypot(...har(i+1))*a/1.3})))};
  const spw=slider({l:"Ciclo de trabajo",min:.05,max:.95,step:.01,v:pw,f:v=>Math.round(v*100)+" %"},v=>{pw=v;up(1)});spw.hidden=s!=="cuadrada";
  const n=box(cv,p.spec===false?null:sp,p.shapes===false?null:rowOf(seg(Object.entries(SHAPES).map(([k,v])=>[k,v.n]),s,v=>{s=v;spw.hidden=v!=="cuadrada";up(1)})),ctlOf(slider({l:"Frecuencia",min:55,max:1760,log:1,v:f,u:"Hz"},v=>{f=v;up()}),slider({l:"Amplitud",min:0,max:1,step:.01,v:a,f:v=>Math.round(v*100)+" %"},v=>{a=v;up()}),spw),rowOf(b),o);
  requestAnimationFrame(d);n.redraw=d;Loop.add(n,dt=>{if(live&&!calm())ph+=dt*.6;screen(cv,{t0:0,t1:.02,lo:-1.15,hi:1.15,ticks:[-1,0,1],unit:"",traces:[{fn:t=>a*W(f*t+ph),name:SHAPES[s].n}]})});return n},
armonicos(){
  let f=165,A1=Array(12).fill(0);A1[0]=1;const cv=canvas(170,"Suma de armónicos"),bars=el('<div class="hb12" role="group" aria-label="Nivel de cada armónico"></div>');let live=null;
  for(let i=0;i<12;i++){const x=el(`<label><input type="range" min="0" max="100" value="${A1[i]*100}" aria-label="Armónico ${i+1}, ${Math.round(f*(i+1))} hercios" orient="vertical"><span>${i+1}</span></label>`);$("input",x).oninput=e=>{A1[i]=e.target.value/100;up()};bars.append(x)}
  const sig=t=>A1.reduce((s,a,i)=>s+a*Math.sin(TAU*f*(i+1)*t),0),nrm=()=>Math.max(1,A1.reduce((s,a)=>s+a,0)*.62);
  const co=()=>A1.map(a=>[a/nrm()]);const b=listenBtn("Escuchar la suma",(ctx,out)=>{const os=ctx.createOscillator();os.setPeriodicWave(pwave(ctx,co()));os.frequency.value=f;os.connect(out);os.start();live=os;return{stop:()=>{os.stop();live=null}}});
  const up=()=>{if(live)live.setPeriodicWave(pwave(Snd.ctx,co()));const k=nrm();screen(cv,{t0:0,t1:2.5/f,lo:-1.4,hi:1.4,ticks:[-1,0,1],unit:"",traces:[{fn:t=>sig(t)/k,name:"Suma"},{fn:t=>A1[0]*Math.sin(TAU*f*t)/k,name:"Solo la fundamental",color:"#4c5c69",w:1.5}]})};
  const set=fn=>{A1=A1.map((_,i)=>fn(i+1));$$("input",bars).forEach((x,i)=>x.value=A1[i]*100);up()};
  const pr=rowOf(...[["Solo fundamental",k=>k===1?1:0],["Hacia la cuadrada",k=>k%2?1/k:0],["Hacia la triangular",k=>k%2?1/k/k:0],["Todos (sierra)",k=>1/k],["Órgano",k=>[1,2,4,8].includes(k)?.8:0]].map(([l,fn])=>{const x=el(`<button class="btn q" type="button">${l}</button>`);x.onclick=()=>set(fn);return x}));
  const n=box(cv,bars,pr,rowOf(b),el('<p class="note">La fundamental es 165 Hz (Mi3). La altura que percibís casi no cambia: cambia el carácter. En los ejemplos se usan todas las fases en cero; en una nota sostenida la fase apenas se percibe.</p>'));requestAnimationFrame(up);n.redraw=up;return n},
filtro(p={}){
  let hp=!!p.hp,f=p.f||110,fc=p.fc||800,s="cuadrada",by=false;const cv=canvas(180,"Señal antes y después"),bo=canvas(200,"Respuesta del filtro y armónicos"),o=outOf();let live=null;
  const H=k=>{const z=k*f/fc,m=1/Math.sqrt(1+z*z);return hp?[z*m,Math.PI/2-Math.atan(z)]:[m,-Math.atan(z)]};
  const co=()=>Array.from({length:maxH(f,80)},(_,i)=>{const k=i+1,a=SHAPES[s].h(k);if(by)return[a];const[m,q]=H(k);return[a*m*Math.cos(q),a*m*Math.sin(q)]});
  const b=listenBtn("Escuchar",(ctx,out)=>{const os=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.7;os.setPeriodicWave(pwave(ctx,co()));os.frequency.value=f;os.connect(g);g.connect(out);os.start();live=os;return{stop:()=>{os.stop();live=null}}});
  const up=()=>{if(live){live.frequency.value=f;live.setPeriodicWave(pwave(Snd.ctx,co()))}d()};
  const d=()=>{const K=co();screen(cv,{t0:0,t1:3/f,lo:-2.2,hi:2.2,ticks:[-1,0,1],unit:"",traces:[{fn:t=>{const u=(t*f)%1;return s==="cuadrada"?(u<.5?1:-1):2*u-(u<.5?0:2)},name:"Entrada",color:"#5b6b78",w:1.6},{fn:t=>{if(by){const u=(t*f)%1;return s==="cuadrada"?(u<.5?1:-1):2*u-(u<.5?0:2)}let v=0;const m=Math.min(60,K.length),sg=k=>{const q=Math.PI*k/(m+1);return Math.sin(q)/q};for(let k=1;k<=m;k++)v+=sg(k)*K[k-1][0]*Math.sin(TAU*k*f*t)+sg(k)*(K[k-1][1]||0)*Math.cos(TAU*k*f*t);return v},name:by?"Sin filtro":"Salida"}]});
    const w=bo.clientWidth,h=200,D=Math.min(2,devicePixelRatio);bo.width=w*D;bo.height=h*D;const c=bo.getContext("2d");c.scale(D,D);c.fillStyle="#10161c";c.fillRect(0,0,w,h);const X=q=>46+(w-58)*Math.log(q/30)/Math.log(12000/30),Y=db=>24+(h-52)*(-db/42);c.font="12px 'Atkinson Hyperlegible',system-ui";c.strokeStyle="#26323c";c.fillStyle="#9fb0bd";c.lineWidth=1;
    for(const q of[100,1000,10000]){c.beginPath();c.moveTo(X(q),24);c.lineTo(X(q),h-28);c.stroke();c.textAlign="center";c.fillText(fmt(q,"Hz"),X(q),h-10)}for(const db of[0,-12,-24,-36]){c.beginPath();c.moveTo(46,Y(db));c.lineTo(w-12,Y(db));c.stroke();c.textAlign="right";c.fillText(db+" dB",42,Y(db)+4)}
    for(let k=1;k<60;k++){const a=Math.abs(SHAPES[s].h(k));if(!a||k*f>12000)continue;const[m]=H(k),x=X(k*f),g=20*Math.log10(a/1.27),g2=20*Math.log10(a/1.27*(by?1:m));c.strokeStyle="#33424e";c.lineWidth=4;c.beginPath();c.moveTo(x,h-28);c.lineTo(x,Math.min(h-28,Y(g)));c.stroke();c.strokeStyle=CH[0];c.beginPath();c.moveTo(x,h-28);c.lineTo(x,Math.min(h-28,Y(g2)));c.stroke()}
    c.strokeStyle=CH[1];c.lineWidth=2;c.beginPath();for(let q=30;q<=12000;q*=1.05){const z=q/fc,m=(hp?z:1)/Math.sqrt(1+z*z),y=Math.min(h-28,Y(20*Math.log10(m)));q===30?c.moveTo(X(q),y):c.lineTo(X(q),y)}c.stroke();c.setLineDash([4,4]);c.strokeStyle="#fff8";c.beginPath();c.moveTo(X(fc),24);c.lineTo(X(fc),h-28);c.stroke();c.setLineDash([]);c.fillStyle="#d5dfe6";c.textAlign=X(fc)>w-110?"right":"left";c.fillText(" corte "+fmt(fc,"Hz")+" ",X(fc),17);
    const g1=H(1)[0],r=1/(TAU*fc*1e-7);o.innerHTML=stats([["Fundamental",Math.round(g1*100)+" % de su nivel"],["Quinto armónico",Math.round(H(5)[0]*100)+" %"],["Con C = 100 nF, R",fmt(r,"Ω")]])};
  const n=box(p.modes===false?null:rowOf(seg([["0","Paso bajo"],["1","Paso alto"]],hp?"1":"0",v=>{hp=v==="1";up()})),cv,bo,ctlOf(slider({l:"Cutoff",min:60,max:8000,log:1,v:fc,u:"Hz"},v=>{fc=v;up()}),slider({l:"Pitch del oscilador",min:55,max:880,log:1,v:f,u:"Hz"},v=>{f=v;up()})),rowOf(b,seg([["0","Con filtro"],["1","Sin filtro"]],"0",v=>{by=v==="1";up()}),seg([["cuadrada","Cuadrada"],["sierra","Sierra"]],s,v=>{s=v;up()})),o);requestAnimationFrame(d);n.redraw=d;return n},
vca(){
  let mode="man",g=.6,ph=0;const cv=canvas(220,"Entrada, control y salida");let live=null;const F=165;
  const ctl=t=>mode==="man"?g:mode==="puerta"?((t*1.5)%1<.5?1:0):mode==="tremolo"?.5+.5*Math.sin(TAU*5*t):Math.exp(-((t*1.5)%1)*5)*(((t*1.5)%1)<.01?((t*1.5)%1)*100:1);
  const mkc=(ctx)=>{const L=mode==="tremolo"?1:2/1.5*3/2,len=Math.round(ctx.sampleRate*(mode==="tremolo"?1:2)),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);let y=ctl(0);for(let i=0;i<len;i++){y+=(ctl(i/ctx.sampleRate)-y)*.02;d[i]=y}return b};
  const build=(ctx,out)=>{const os=ctx.createOscillator(),v=ctx.createGain();os.setPeriodicWave(pwave(ctx,Array.from({length:40},(_,i)=>[SHAPES.sierra.h(i+1)])));os.frequency.value=F;v.gain.value=0;os.connect(v);v.connect(out);os.start();const src=ctx.createBufferSource();live={v,t0:ctx.currentTime};if(mode==="man")v.gain.value=g;else{src.buffer=mkc(ctx);src.loop=true;src.connect(v.gain);src.start()}return{stop:()=>{os.stop();try{src.stop()}catch{}live=null}}};
  const b=listenBtn("Escuchar",build);const sl=slider({l:"Voltaje de control",min:0,max:1,step:.01,v:g,f:v=>Math.round(v*100)+" %"},v=>{g=v;if(live&&mode==="man")live.v.gain.setTargetAtTime(v,Snd.ctx.currentTime,.01)});
  const n=box(cv,rowOf(seg([["man","A mano"],["puerta","Puerta"],["tremolo","Trémolo"],["env","Percusivo"]],mode,m=>{mode=m;sl.hidden=m!=="man";if(Snd.is(b.owner))Snd.play(b.owner,build)})),ctlOf(sl),rowOf(b));
  Loop.add(n,dt=>{ph=live?(Snd.ctx.currentTime-live.t0):ph+(calm()?0:dt*.5);const T=mode==="man"?.04:2/1.5,saw=t=>2*((t*(mode==="man"?F:26))%1)-1;screen(cv,{t0:0,t1:T,lo:-1.3,hi:4.1,ticks:[],noAxis:1,traces:[{fn:t=>2.95+.8*saw(t),name:"Audio de entrada",color:"#5b6b78"},{fn:t=>1.5*ctl(t+(mode==="man"?0:ph))*.6+1.05,name:"Control",color:CH[1]},{fn:t=>saw(t)*ctl(t+(mode==="man"?0:ph))*.95-.2,name:"Salida = audio × control"}]})});return n},
adsr(){
  const P={a:.08,d:.25,s:.5,r:.5};const cv=canvas(200,"Envolvente ADSR"),o=outOf();let live=null,tOff=null,corte=false;
  const lv=(t,off)=>{const on=t<P.a?t/P.a:P.s+(1-P.s)*Math.exp(-(t-P.a)/(P.d/3));return on};
  const press=()=>{if(live&&tOff===null)return;try{const own={};Snd.play(n,(ctx,out)=>{const os=ctx.createOscillator(),g=ctx.createGain();os.setPeriodicWave(pwave(ctx,Array.from({length:30},(_,i)=>[SHAPES.sierra.h(i+1)/(1+i*.12)])));os.frequency.value=corte?110:220;const bq=ctx.createBiquadFilter();bq.type="lowpass";bq.Q.value=corte?9:0;bq.frequency.value=corte?180:18000;os.connect(bq);bq.connect(g);g.connect(out);os.start();const t=ctx.currentTime;if(corte){bq.detune.setValueAtTime(0,t);bq.detune.linearRampToValueAtTime(5200,t+P.a);bq.detune.setTargetAtTime(5200*P.s,t+P.a,P.d/3)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+P.a);g.gain.setTargetAtTime(P.s,t+P.a,P.d/3);live={g,t,bq};tOff=null;return{stop:()=>{os.stop();live=null}}})}catch{}};
  const rel=()=>{if(!live||tOff!==null)return;const t=Snd.ctx.currentTime,v=lv(t-live.t);tOff=t-live.t;live.v0=v;live.g.gain.cancelScheduledValues(t);live.g.gain.setValueAtTime(v,t);live.g.gain.setTargetAtTime(0,t,P.r/3);if(corte){live.bq.detune.cancelScheduledValues(t);live.bq.detune.setValueAtTime(5200*v,t);live.bq.detune.setTargetAtTime(0,t,P.r/3)}const me=live;setTimeout(()=>{if(live===me)Snd.stop()},P.r*1400+80)};
  const b=el('<button class="btn key" type="button">Mantener la tecla</button>');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press()};b.onpointerup=b.onpointercancel=rel;b.onkeydown=e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();press()}};b.onkeyup=e=>{if(e.key===" "||e.key==="Enter")rel()};
  const S=(k,l,m,M)=>slider({l,min:m,max:M,step:.01,v:P[k],f:k==="s"?v=>Math.round(v*100)+" %":v=>fmt(v,"s")},v=>P[k]=v);
  const M={a:S("a","Ataque",.005,1),d:S("d","Decay",.02,1),s:S("s","Sustain (nivel)",0,1),r:S("r","Release",.02,1.5)};
  const pre=rowOf(...[["Percusión",.005,.18,0,.12],["Órgano",.01,.05,1,.03],["Bajo",.005,.35,.35,.1],["Colchón",.8,.6,.75,1.4]].map(([l,...v])=>{const x=el(`<button class="btn q" type="button">${l}</button>`);x.onclick=()=>["a","d","s","r"].forEach((k,i)=>{P[k]=v[i];M[k].set(v[i])});return x}));
  const n=box(cv,pre,ctlOf(M.a,M.d,M.s,M.r),rowOf(b,seg([["0","Mueve el volumen"],["1","Volumen y cutoff"]],"0",v=>{corte=v==="1"},"Destino de la envolvente")));
  Loop.add(n,()=>{const hold=live&&tOff!==null?tOff:live?Math.max(P.a+P.d+.4,Snd.ctx.currentTime-live.t):P.a+P.d+.5,T=hold+P.r*1.4+.1,f=t=>t<hold?lv(t):(tOff!==null&&live?live.v0:lv(hold))*Math.exp(-(t-hold)/(P.r/3));const now=live?Snd.ctx.currentTime-live.t:undefined;screen(cv,{t0:0,t1:T,lo:-.05,hi:1.12,ticks:[0,.5,1],unit:"",marks:[{t:P.a,l:"pico"},{t:hold,l:"suelta"}],cursor:now,traces:[{fn:f,name:"Nivel del VCA",fill:1}]})});return n},
mezcla(){
  let f1=220,f2=223,a=.5,b1=.5,mg=1;const cv=canvas(210,"Mezcla de dos ondas"),o=outOf();let live=null,ph=0;
  const clip=x=>clamp(x,-1,1);
  const b=listenBtn("Escuchar la mezcla",(ctx,out)=>{const mk=(f,g)=>{const s=ctx.createOscillator(),v=ctx.createGain();s.frequency.value=f;v.gain.value=g;s.connect(v);s.start();return[s,v]};const A2=mk(f1,a),B2=mk(f2,b1),m=ctx.createGain(),sh=ctx.createWaveShaper();m.gain.value=mg;sh.curve=new Float32Array([-1,1]);A2[1].connect(m);B2[1].connect(m);m.connect(sh);const z=ctx.createGain();z.gain.value=.8;sh.connect(z);z.connect(out);live={A2,B2,m};return{stop:()=>{A2[0].stop();B2[0].stop();live=null}}});
  const up=()=>{if(live){live.A2[0].frequency.value=f1;live.A2[1].gain.value=a;live.B2[0].frequency.value=f2;live.B2[1].gain.value=b1;live.m.gain.value=mg}};
  const n=box(cv,ctlOf(slider({l:"Frecuencia A",min:110,max:880,step:1,v:f1,u:"Hz"},v=>{f1=v;up()}),slider({l:"Frecuencia B",min:110,max:880,step:1,v:f2,u:"Hz"},v=>{f2=v;up()}),slider({l:"Nivel A",min:0,max:1,step:.01,v:a,f:v=>Math.round(v*100)+" %"},v=>{a=v;up()}),slider({l:"Nivel B",min:0,max:1,step:.01,v:b1,f:v=>Math.round(v*100)+" %"},v=>{b1=v;up()}),slider({l:"Ganancia total",min:.2,max:3,step:.05,v:mg},v=>{mg=v;up()})),rowOf(b),o);
  Loop.add(n,dt=>{ph+=calm()?0:dt*.02;const T=Math.abs(f1-f2)<20&&f1!==f2?1.2/Math.max(1,Math.abs(f1-f2)):.02;screen(cv,{t0:0,t1:T,lo:-1.35,hi:1.35,ticks:[-1,0,1],unit:"",marks:[{v:1,l:"límite de la alimentación"},{v:-1}],traces:[{fn:t=>clip(mg*(a*Math.sin(TAU*f1*(t+ph))+b1*Math.sin(TAU*f2*(t+ph)))),name:"Suma",w:1.5}]});if(((n.k=(n.k||0)+1)%10)===1)o.innerHTML=stats([["Pico posible",((a+b1)*mg).toFixed(2).replace(".",",")],["Estado",(a+b1)*mg>1.001?"recorta: se oye áspero":"limpio"],["Batido",Math.abs(f1-f2)<20&&f1!==f2?fmt(Math.abs(f1-f2),"Hz"):"no audible como tal"]])});return n},
muestreo(){
  let fs=8000,bits=4,f=440;const cv=canvas(230,"Muestras de una onda"),o=outOf();const q=v=>{const L=2**(bits-1);return clamp(Math.round(v*L)/L,-1,1-1/L)};let rl;
  const build=(ctx,out)=>{const L=Math.round(ctx.sampleRate),b=ctx.createBuffer(1,L,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++){const k=Math.floor(i/ctx.sampleRate*fs)/fs;d[i]=q(.8*Math.sin(TAU*Math.round(f)*k))*.6}const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(out);s.start();return s};
  const b=listenBtn("Escuchar",build);const up=()=>{d();if(Snd.is(b.owner)){clearTimeout(rl);rl=setTimeout(()=>Snd.is(b.owner)&&Snd.play(b.owner,build),150)}};
  const d=()=>{const T=.006,dots=[];for(let k=0;k<=T*fs&&k<400;k++)dots.push([k/fs,q(.8*Math.sin(TAU*f*k/fs))]);const r=f%fs,al=r>fs/2?fs-r:r,bad=f>fs/2;screen(cv,{t0:0,t1:T,lo:-1.1,hi:1.1,ticks:[-1,0,1],unit:"",traces:[{fn:t=>.8*Math.sin(TAU*f*t),name:"Señal original",color:"#5b6b78"},{fn:t=>q(.8*Math.sin(TAU*f*Math.floor(t*fs+1e-9)/fs)),name:"Lo que se guarda",dots}]});o.innerHTML=stats([["Muestras por ciclo",(fs/f).toFixed(1).replace(".",",")],["Niveles",2**bits],["Límite de Nyquist",fmt(fs/2,"Hz")],["Se oye como",bad?fmt(al,"Hz")+" (aliasing)":fmt(f,"Hz")]])};
  const n=box(cv,ctlOf(slider({l:"Frecuencia de la señal",min:100,max:6000,log:1,v:f,u:"Hz"},v=>{f=v;up()}),slider({l:"Frecuencia de muestreo",min:1000,max:48000,log:1,v:fs,u:"Hz"},v=>{fs=v;up()}),slider({l:"Bits por muestra",min:2,max:16,step:1,v:bits},v=>{bits=Math.round(v);up()})),rowOf(b),o,el('<p class="note">La reproducción mantiene cada muestra hasta la siguiente, sin filtro de reconstrucción: así se oyen los escalones y las imágenes que un DAC de audio normalmente elimina.</p>'));requestAnimationFrame(d);n.redraw=d;return n},
adc(){
  let v=1.65,sm=1,ns=12;const cv=canvas(190,"Lecturas del ADC"),o=outOf();let h=[],y=null,T=0;
  const n=box(cv,ctlOf(slider({l:"Voltaje en el pin",min:0,max:3.3,step:.01,v,u:"V"},x=>v=x),slider({l:"Ruido",min:0,max:60,step:1,v:ns,f:x=>"±"+Math.round(x)+" cuentas"},x=>ns=x),slider({l:"Suavizado",min:1,max:32,step:1,v:sm,f:x=>x<=1?"sin suavizar":"1/"+Math.round(x)},x=>sm=Math.round(x))),o);
  Loop.add(n,dt=>{T+=dt;const raw=clamp(Math.round(v/3.1*4095+(Math.random()+Math.random()-1)*ns),0,4095);y=y===null?raw:y+(raw-y)/sm;h.push([T,raw,y]);while(h[0][0]<T-4)h.shift();screen(cv,{t0:T-4,t1:T,live:1,lo:-100,hi:4300,ticks:[0,2048,4095],unit:"",traces:[{ts:h.map(x=>x[0]),vs:h.map(x=>x[1]),name:"Lectura cruda",color:"#5b6b78",w:1.2},{ts:h.map(x=>x[0]),vs:h.map(x=>x[2]),name:"Suavizada"}]});if(((n.k=(n.k||0)+1)%8)===1)o.innerHTML=stats([["Código de 12 bits",Math.round(y)],["Convertido a voltaje",Vf(Math.min(3.1,y/4095*3.1))],["Como MIDI (0 a 127)",Math.round(y/4095*127)],["Estado",v>3.1?"saturado: por encima de unos 3,1 V no distingue":"dentro de rango"]])});return n},
rebote(){
  let ms=0;const cv=canvas(190,"Rebotes de un pulsador"),o=outOf();let E=[],seed=[];
  const gen=()=>{E=[[0,1]];let t=6;for(let i=0;i<5+Math.random()*4;i++){E.push([t,i%2]);t+=.25+Math.random()*1.4}E.push([t,0]);t=34;for(let i=0;i<4+Math.random()*4;i++){E.push([t,(i+1)%2]);t+=.25+Math.random()*1.2}E.push([t,1])};
  const at=t=>{let v=1;for(const[x,y]of E){if(x>t)break;v=y}return v};
  const d=()=>{let st=1,cand=1,since=0,n1=0,nr=0,pr=1;const ts=[],a=[],b=[];for(let t=0;t<60;t+=.05){const v=at(t);if(v!==pr){if(pr===1)nr++;pr=v}if(v!==cand){cand=v;since=t}if(cand!==st&&t-since>=ms){st=cand;if(st===0)n1++}ts.push(t/1000);a.push(v+1.4);b.push(st)}screen(cv,{t0:0,t1:.06,lo:-.25,hi:2.7,ticks:[],unit:"",xl0:"0",xl1:"60 ms",traces:[{ts,vs:a,name:"Lo que ve el pin",color:"#8fa1ae"},{ts,vs:b,name:"Lo que entiende el firmware"}]});o.innerHTML=stats([["Pulsaste","1 vez"],["Notas sin antirrebote",nr],["Notas con este ajuste",n1],["Retraso agregado",ms+" ms"]])};
  const b=el('<button class="btn" type="button">Volver a pulsar</button>');b.onclick=()=>{gen();d()};gen();const n=box(cv,ctlOf(slider({l:"Exigir estabilidad durante",min:0,max:20,step:.5,v:ms,f:v=>v.toLocaleString("es")+" ms"},v=>{ms=v;d()})),rowOf(b),o);requestAnimationFrame(d);n.redraw=d;return n},
uart(){
  let ch="A",tx=115200,rx=115200;const cv=canvas(170,"Trama UART"),o=outOf();const inp=el('<label class="fld">Carácter a enviar<input id="uartch" type="text" maxlength="1" value="A" style="width:4em"></label>');
  const d=()=>{const c=(ch.charCodeAt(0)||65)&255,b=[0,...Array.from({length:8},(_,i)=>c>>i&1),1],T=1/tx,ts=[0,T*.999],vs=[3.3,3.3];b.forEach((x,i)=>{ts.push(T*(i+1),T*(i+2)-T*.001);vs.push(x*3.3,x*3.3)});ts.push(T*12.5);vs.push(3.3);const at=t=>{const k=Math.floor(t/T)-1;return k<0||k>9?1:b[k]};let r=0;const dots=[];for(let i=0;i<8;i++){const t=T+(i+1.5)/rx;const v=at(t);r|=v<<i;dots.push([t,v*3.3])}const st=at(T+9.5/rx),bad=r!==c||!st;
    screen(cv,{t0:0,t1:T*12.5,lo:-1.2,hi:4,ticks:[0,3.3],labels:[["inicio","#e8a07a"],...Array.from({length:8},(_,i)=>["b"+i]),["fin","#e8a07a"]].map(([l,color],i)=>({t:T*(i+1.5),v:-.95,l,color})),traces:[{ts,vs,name:"TX del ESP32"},{ts:[],vs:[],name:"Momentos en que RX muestrea",color:"#fff",dots}]});o.innerHTML=stats([["Enviado",`${c} (0x${c.toString(16).toUpperCase().padStart(2,"0")}, ${b.slice(1,9).reverse().join("")})`],["Recibido",bad?`${r} — trama corrupta`:`${r}, correcto`],["Duración de un bit",fmt(T,"s")]])};
  $("input",inp).oninput=e=>{ch=e.target.value||"A";d()};const n=box(cv,rowOf(inp,el('<span class="lbl">Velocidad de RX</span>'),seg([["115200","115200"],["110000","−4,5 %"],["105000","−9 %"],["57600","57600"]],"115200",v=>{rx=+v;d()})),o,el('<p class="note">Reposo en alto, un bit de inicio en 0, ocho de datos empezando por el menos significativo y uno de parada en 1.</p>'));requestAnimationFrame(d);n.redraw=d;return n},
teclado(p={}){
  const o=el('<div class="midi" aria-live="polite"><p>Tocá una tecla.</p></div>'),k=el('<div class="kbd"></div>');let live=null,vel=100;
  const on=m=>{if(live)off();Snd.play(k,(ctx,out)=>{const os=ctx.createOscillator(),g=ctx.createGain();os.setPeriodicWave(pwave(ctx,Array.from({length:20},(_,i)=>[SHAPES.sierra.h(i+1)/(1+i*.25)])));os.frequency.value=midiF(m);g.gain.value=vel/127;os.connect(g);g.connect(out);os.start();return os});live=m;const h=x=>x.toString(16).toUpperCase().padStart(2,"0");o.innerHTML=`<div class="by"><b>90</b><span>Note On, canal 1</span></div><div class="by"><b>${h(m)}</b><span>nota ${m}: ${noteName(midiF(m))}</span></div><div class="by"><b>${h(vel)}</b><span>velocidad ${vel}</span></div><p>${fmt(midiF(m),"Hz")} = 440 × 2^((${m} − 69) ÷ 12). Son 3 bytes: el sonido lo genera el motor.</p>`},
    off=()=>{if(live===null)return;const h=live.toString(16).toUpperCase().padStart(2,"0"),m=live;live=null;if(Snd.is(k))Snd.stop();o.innerHTML=`<div class="by"><b>80</b><span>Note Off, canal 1</span></div><div class="by"><b>${h}</b><span>nota ${m}</span></div><div class="by"><b>00</b><span>velocidad de suelta</span></div><p>Sin este mensaje la nota quedaría colgada, sonando para siempre.</p>`};
  for(let m=60;m<=72;m++){const bl=[1,3,6,8,10].includes(m%12),b=el(`<button type="button" class="${bl?"bk":"wk"}" aria-label="${noteName(midiF(m))}"></button>`);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);on(m)};b.onpointerup=b.onpointercancel=off;b.onkeydown=e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();on(m)}};b.onkeyup=e=>{if(e.key===" "||e.key==="Enter")off()};k.append(b)}
  return box(k,ctlOf(slider({l:"Velocidad (fuerza)",min:1,max:127,step:1,v:vel,f:v=>String(Math.round(v))},v=>vel=Math.round(v))),o)},
secuenciador(){
  const N=[72,69,67,64,60,48],NP=16,ini=[[0,4],[2,2],[3,5],[4,4],[6,1],[7,5],[8,3],[10,2],[11,5],[12,1],[14,2],[15,5]],G=N.map((_,r)=>Array.from({length:NP},(_,c)=>ini.some(([a,b])=>a===c&&b===r)));
  let bpm=112,jit=false,cut=1500,sw=0,step=0,live=null;const g=el('<div class="seq" role="group" aria-label="Cuadrícula de 16 pasos"></div>'),wrap=el('<div class="seqw"></div>');wrap.append(g);
  g.append(el("<span></span>"));for(let c=0;c<NP;c++)g.append(el(`<span class="n ${c%4?"":"p"}">${c+1}</span>`));
  N.forEach((m,r)=>{g.append(el(`<span>${noteName(midiF(m))}</span>`));for(let c=0;c<NP;c++){const b=el(`<button type="button" class="${c%4?"":"p"}" aria-pressed="${G[r][c]}" aria-label="${noteName(midiF(m))}, paso ${c+1}" data-c="${c}"></button>`);b.onclick=()=>{G[r][c]=!G[r][c];b.setAttribute("aria-pressed",G[r][c])};g.append(b)}});
  const paint=()=>$$("button",g).forEach((b,i)=>b.setAttribute("aria-pressed",G[Math.floor(i/NP)][i%NP]));
  const b=listenBtn("Reproducir",(ctx,out)=>{const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=cut;f.Q.value=6;f.connect(out);let next=ctx.currentTime+.08;step=0;
    const tm=setInterval(()=>{const ahead=jit?0:.12;while(next<ctx.currentTime+ahead+.001){const D=15/bpm,at=Math.max(next,ctx.currentTime)+(step%2?sw*D:0)+(jit?Math.random()*.09:0);
      N.forEach((m,r)=>{if(!G[r][step])return;const o=ctx.createOscillator(),v=ctx.createGain();o.type="sawtooth";o.frequency.value=midiF(m);v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.32,at+.004);v.gain.setTargetAtTime(0,at+D*.45,.05);o.connect(v);v.connect(f);o.start(at);o.stop(at+.6)});
      const s=step;setTimeout(()=>live===f&&$$("button",g).forEach(x=>x.classList.toggle("now",+x.dataset.c===s)),Math.max(0,(at-ctx.currentTime)*1000));step=(step+1)%NP;next=jit?ctx.currentTime+D:next+D}},20);
    live=f;return{stop:()=>{clearInterval(tm);if(live!==f)return;live=null;$$("button",g).forEach(x=>x.classList.remove("now"))}}});
  const vaciar=el('<button type="button" class="btn q">Vaciar</button>'),azar=el('<button type="button" class="btn q">Sorprendeme</button>');
  vaciar.onclick=()=>{G.forEach(r=>r.fill(false));paint()};azar.onclick=()=>{G.forEach(r=>r.fill(false));for(let c=0;c<NP;c++)if(Math.random()<.62)G[Math.floor(Math.random()*N.length)][c]=true;paint()};
  return box(wrap,ctlOf(slider({l:"Tempo",min:60,max:180,step:1,v:bpm,f:v=>Math.round(v)+" BPM"},v=>bpm=v),slider({l:"Swing",min:0,max:.5,step:.01,v:sw,f:v=>v<.01?"recto":Math.round(v*100)+" %"},v=>sw=v),slider({l:"Cutoff",min:200,max:6000,log:1,v:cut,u:"Hz"},v=>{cut=v;if(live)live.frequency.setTargetAtTime(v,Snd.ctx.currentTime,.02)})),rowOf(b,vaciar,azar),rowOf(seg([["0","Reloj de audio"],["1","Reloj de la interfaz, bloqueada"]],"0",v=>jit=v==="1","Quién marca el tiempo")),el('<p class="note">La segunda opción simula una interfaz lenta que dispara las notas ella misma: suma un retraso aleatorio de hasta 90 ms, que además se acumula.</p>'))},
pines(){
  const T={ok:"Libre y recomendable",adc:"ADC1: ideal para perillas",adc2:"ADC2: en conflicto con el Wi-Fi",strap:"Define el arranque: evitar",mem:"Ocupado por flash o PSRAM",usb:"USB nativo: reservar",uart:"UART0, consola: evitar",led:"LED RGB en muchas placas"};
  const P=[];for(let i=0;i<=48;i++){if(i>21&&i<26)continue;let k="ok",d="";if([0,3,45,46].includes(i)){k="strap";d=i===0?"En bajo durante el arranque entra en modo de carga. Es el botón BOOT.":i===3?"Elige la fuente de JTAG. También es ADC1.":i===45?"Fija el voltaje de la flash al arrancar. Un nivel equivocado puede impedir que la placa inicie.":"Junto con GPIO0 decide el modo de arranque."}else if(i<=10){k="adc";d=`ADC1, canal ${i-1}. Funciona con el Wi-Fi activo.`}else if([19,20].includes(i)){k="usb";d=i===19?"D− del USB.":"D+ del USB."}else if(i<=20){k="adc2";d="Como entrada o salida digital funciona bien. Como ADC, el Wi-Fi le compite el conversor."}else if(i>=26&&i<=32){k="mem";d="Conectado a la flash dentro del módulo."}else if(i>=33&&i<=37){k="mem";d=i<35?"No sale al exterior en el módulo WROOM-1.":"En las variantes R8 lo usa la PSRAM octal. Aunque la placa tenga el agujero, no lo conectes."}else if(i===43||i===44){k="uart";d=i===43?"TX de la consola.":"RX de la consola."}else if(i===48||i===38){k="led";d="El LED RGB está en GPIO48 en la DevKitC-1 v1.0 y en GPIO38 en la v1.1."}else if(i>=39&&i<=42){d="También JTAG externo; libre si no lo usás."}P.push([i,k,d])}
  const info=el('<p class="readout">Tocá un pin.</p>'),g=el(`<div class="pins">${P.map(([i,k])=>`<button type="button" class="p-${k}" data-i="${i}">${i}</button>`).join("")}</div>`);let flt=null;
  g.onclick=e=>{const b=e.target.closest("button");if(!b)return;const x=P.find(p=>p[0]===+b.dataset.i);info.innerHTML=`<b>GPIO${x[0]}</b>: ${T[x[1]]}. ${x[2]}`;$$("button",g).forEach(q=>q.classList.toggle("sel",q===b))};
  const L=el(`<div class="pleg">${Object.entries(T).map(([k,t])=>`<button type="button" class="p-${k}" data-k="${k}" aria-pressed="false">${t}</button>`).join("")}</div>`);L.onclick=e=>{const b=e.target.closest("button");if(!b)return;flt=flt===b.dataset.k?null:b.dataset.k;$$("button",L).forEach(q=>q.setAttribute("aria-pressed",q.dataset.k===flt));$$("button",g).forEach(q=>q.classList.toggle("dim",!!flt&&!q.classList.contains("p-"+flt)))};
  return box(L,g,info,el('<p class="note">Para un módulo ESP32-S3-WROOM-1 N16R8. Verificá el rótulo de tu placa: hay clones con distinta distribución.</p>'))},
latencia(){
  let bl=128,fs=48000,nb=2,tr=2;const o=outOf(),bar=el('<div class="lat"></div>');const d=()=>{const a=bl/fs*1000,parts=[["Lectura y antirrebote",5],["Transporte",tr],["Cola de "+nb+" bloques",a*nb],["DAC y etapa",1]],t=parts.reduce((s,x)=>s+x[1],0);bar.innerHTML=parts.map(([l,v],i)=>`<div><span>${l}</span><i style="width:${v/Math.max(40,t)*100}%;background:${CH[i]}"></i><b>${v.toFixed(1).replace(".",",")} ms</b></div>`).join("");o.innerHTML=stats([["Un bloque dura",a.toFixed(2).replace(".",",")+" ms"],["Total estimado",t.toFixed(1).replace(".",",")+" ms"],["Se percibe",t<10?"inmediato":t<20?"apenas":"como retraso"]])};
  const n=box(bar,rowOf(el('<span class="lbl">Bloque</span>'),seg([[32,"32"],[64,"64"],[128,"128"],[256,"256"],[1024,"1024"]].map(([a,b])=>[String(a),b]),"128",v=>{bl=+v;d()})),ctlOf(slider({l:"Bloques en cola",min:1,max:4,step:1,v:nb},v=>{nb=Math.round(v);d()}),slider({l:"Transporte del control",min:.5,max:15,step:.5,v:tr,f:v=>v.toLocaleString("es")+" ms"},v=>{tr=v;d()})),o,el('<p class="note">Valores de ejemplo, no mediciones de tu equipo. Menos bloque significa menos espera, pero también menos margen para que la CPU llegue a tiempo: si no llega, se oyen cortes.</p>'));d();return n},
pista(){
  let I=.5,w=.5,L=50;const o=outOf(),pic=el("<div></div>");const d=()=>{const A0=w/25.4*1000*1.378,dT=Math.pow(I/(.048*Math.pow(A0,.725)),1/.44),R=1.72e-8*(L/1000)/(w/1000*35e-6);pic.innerHTML=`<svg viewBox="0 0 400 60" style="max-width:520px"><rect width="400" height="60" rx="4" fill="#1f6b4a"/><rect x="24" y="${30-w*9}" width="352" height="${w*18}" fill="#d9a441"/><circle cx="24" cy="30" r="15" fill="#d9a441"/><circle cx="376" cy="30" r="15" fill="#d9a441"/><circle cx="24" cy="30" r="6" fill="#0f2a1e"/><circle cx="376" cy="30" r="6" fill="#0f2a1e"/></svg>`;o.innerHTML=stats([["Resistencia de la pista",fmt(R,"Ω")],["Voltaje perdido",fmt(R*I,"V")],["Calentamiento estimado",dT<.1?"menos de 0,1 °C":dT>200?"se destruye":"+"+dT.toFixed(1).replace(".",",")+" °C"]])};
  const n=box(pic,ctlOf(slider({l:"Corriente",min:.01,max:3,log:1,v:I,u:"A"},v=>{I=v;d()}),slider({l:"Ancho de pista",min:.15,max:2.5,step:.05,v:w,f:v=>v.toFixed(2).replace(".",",")+" mm"},v=>{w=v;d()}),slider({l:"Largo",min:5,max:150,step:5,v:L,f:v=>v+" mm"},v=>{L=v;d()})),o,el('<p class="note">Fórmula empírica IPC-2221 para pista exterior de 35 µm. Es una estimación conservadora, no una simulación térmica.</p>'));d();return n},
consumo(){
  const It=[["Raspberry Pi 4 en uso",900,5,1],["Pantalla táctil USB",400,5,0],["ESP32-S3 sin Wi-Fi",80,5,1],["ESP32-S3 con Wi-Fi, picos",355,5,0],["DAC I²S y etapa analógica",40,5,1],["16 LED de panel a 4 mA",64,5,1],["Amplificador de 3 W a volumen alto",700,5,0]];const o=outOf(),l=el(`<div class="chk-list">${It.map((x,i)=>`<label class="chk"><input id="cons${i}" type="checkbox" ${x[3]?"checked":""}> <span>${x[0]}</span><b>${x[1]} mA</b></label>`).join("")}</div>`);
  const bar=el("<div></div>");
  const d=()=>{const sel=$$("input",l).map((x,i)=>x.checked?It[i][1]:0),t=sel.reduce((s,x)=>s+x,0),m=t*1.3,F=4000,TI=["#2f68c8","#8a4fc0","#3c9a50","#1f7a5a","#e8772a","#c98a00","#d0352b"];bar.innerHTML=`<div class="amps" role="img" aria-label="${t} miliamperios de 3000 disponibles"><div>${sel.map((x,i)=>x?`<i style="width:${x/F*100}%;background:${TI[i]}" title="${It[i][0]}: ${x} mA"></i>`:"").join("")}<i class="mg" style="width:${(m-t)/F*100}%" title="Margen del 30 %"></i></div><b style="left:75%">límite de la fuente, 3 A</b></div>`;$$("b",l).forEach((b,i)=>b.style.color=sel[i]?TI[i]:"");o.innerHTML=stats([["Consumo a 5 V",fmt(t/1000,"A")],["Con 30 % de margen",fmt(m/1000,"A")],["Fuente",m>3000?"más de 3 A: separá ramas":"5 V, 3 A alcanza"]])};l.onchange=d;const n=box(l,bar,o,el('<p class="note">Órdenes de magnitud para planificar. El dato final sale de medir tu equipo y de la hoja de datos de cada módulo.</p>'));d();return n},
soldadura(){
  const J={buena:["Buena","Cono cóncavo y liso que moja la pata y el pad. Se ve el contorno del terminal.","M120 118Q148 108 153 62H167Q172 108 200 118Z","#c9ced6"],fria:["Fría","El metal no se calentó: la soldadura quedó en bola, apoyada sobre el pad sin mojarlo. Contacto intermitente.","M138 116C112 96 122 60 160 60S208 96 182 116Z","#a9adb3"],poca:["Poca","No cubre el pad. Mecánicamente débil: se fisura al mover el componente.","M146 118Q153 112 154 100H166Q167 112 174 118Z","#c9ced6"],exceso:["Exceso","Una gota que tapa la pata. Puede ocultar una mala unión y acercarse demasiado al pad vecino.","M112 118C100 70 130 52 160 52S220 70 208 118Z","#c9ced6"],puente:["Puente","La soldadura une dos pads vecinos: un cortocircuito. Se retira con malla desoldante.","M120 118Q150 96 160 74Q210 92 260 74Q270 96 300 118Z","#c9ced6"]};
  const f=el("<div></div>"),t=el('<p class="readout"></p>'),d=k=>{const[,x,p,c]=J[k];f.innerHTML=`<svg viewBox="60 30 300 140" style="max-width:520px" class="fig"><rect x="60" y="122" width="300" height="26" fill="#1f6b4a"/><rect x="116" y="117" width="88" height="6" fill="#d9a441"/><rect x="216" y="117" width="88" height="6" fill="#d9a441"/><rect x="153" y="50" width="14" height="110" fill="#b8bec8"/><rect x="253" y="50" width="14" height="110" fill="#b8bec8"/><path d="${p}" fill="${c}" stroke="#7f858e"/>${k!=="puente"?'<path d="M220 118Q248 108 253 62H267Q272 108 300 118Z" fill="#c9ced6" stroke="#7f858e"/>':""}</svg>`;t.innerHTML=`<b>${J[k][0]}</b>: ${x}`};d("buena");return box(rowOf(seg(Object.entries(J).map(([k,v])=>[k,v[0]]),"buena",d)),f,t)},
panel(){
  let dk=20,gp=8,nk=5,W=200;const f=el("<div></div>"),o=outOf(),nm=["Pitch","Cutoff","Attack","Decay","Sustain","Release","Volumen","LFO"];
  const d=()=>{const st=dk+gp,per=Math.max(1,Math.floor((W-12+gp)/st)),rows=Math.ceil(nk/per),H=rows*(dk+22)+34;f.innerHTML=`<svg viewBox="-4 -4 ${W+8} ${H+8}" style="max-width:640px" class="fig"><rect width="${W}" height="${H}" rx="3" class="bgp"/>${Array.from({length:nk},(_,i)=>{const r=Math.floor(i/per),c=i%per,inr=Math.min(per,nk-r*per),x=W/2+(c-(inr-1)/2)*st,y=12+dk/2+r*(dk+22);return`<circle cx="${x}" cy="${y}" r="${dk/2}" fill="#2a2d33"/><path d="M${x} ${y}v${-dk/2+1}" stroke="#fff" stroke-width="1.2"/><text x="${x}" y="${y+dk/2+8}" font-size="6" text-anchor="middle" class="lb">${nm[i]}</text>`}).join("")}<g transform="translate(12 ${H-12})"><rect width="50" height="2" class="fl"/><text y="-3" font-size="5" class="lb">50 mm</text></g></svg>`;o.innerHTML=stats([["Distancia entre ejes",st+" mm"],["Filas",rows],["Comodidad",gp<10?"justo: los dedos chocan":gp<16?"cómodo":"muy amplio"]])};
  const mm=v=>Math.round(v)+" mm";const n=box(f,ctlOf(slider({l:"Diámetro de la perilla",min:12,max:32,step:1,v:dk,f:mm},v=>{dk=v;d()}),slider({l:"Espacio entre perillas",min:3,max:25,step:1,v:gp,f:mm},v=>{gp=v;d()}),slider({l:"Cantidad",min:1,max:8,step:1,v:nk,f:v=>String(Math.round(v))},v=>{nk=Math.round(v);d()}),slider({l:"Ancho del panel",min:120,max:300,step:10,v:W,f:mm},v=>{W=v;d()})),o);d();return n},
redes(){
  const NET=[["VCC","T+1","U1 pata 14, C2"],["GND","T-1","U1 patas 7, 3, 5, 9, 11 y 13, C1, C2"],["TEMPO","J5","U1 pata 1, R1, C1"],["SALIDA","J6","U1 pata 2, R1, hacia el filtro"]];const osc=[...LABS.visor.start];const b=new Board({saved:{parts:osc},lab:{title:"",parts:[],steps:[]}});b.view.volt=false;b.view.flow=false;b.svg.onpointerdown=b.svg.onpointermove=b.svg.onpointerleave=b.svg.onkeydown=null;
  const w=$(".bwrap",b.node);const t=el(`<div class="nets">${NET.map((x,i)=>`<button type="button" class="btn" data-i="${i}" aria-pressed="false"><b>${x[0]}</b> ${x[2]}</button>`).join("")}</div>`);t.onclick=e=>{const q=e.target.closest("button");if(!q)return;$$("button",t).forEach(z=>z.setAttribute("aria-pressed",z===q));b.hov=NET[q.dataset.i][1];b.paintNet()};
  const keep=el("<div></div>");keep.append(w);b.node.style.display="none";const n=box(t,keep,b.node);return n},
cadena(){
  let f=110,fc=900,decay=.1,level=.7,shape="cuadrada",live;
  const stages=[["Oscilador","Nota",21],["Filtro","Brillo",27],["VCA","Envolvente",33],["Salida","Nivel",36]];
  const graph=el(`<div class="chain">${stages.map(([title,desc,id],i)=>`<figure>
    <figcaption><a href="#leccion-${id}"><span style="color:${CH[i]}">0${i+1}</span> ${title}</a><small>${desc}</small></figcaption>
    <canvas class="screen" style="height:112px" role="img" aria-label="Señal en ${title}"></canvas></figure>`).join("")}</div>`);
  const screens=$$("canvas",graph);
  const wave=ctx=>pwave(ctx,Array.from({length:maxH(f)},(_,i)=>[SHAPES[shape].h(i+1)]));
  const listen=listenBtn("Escuchar",(ctx,out)=>{
    const source=ctx.createOscillator(),filter=ctx.createBiquadFilter(),amp=ctx.createGain(),gain=ctx.createGain();
    source.setPeriodicWave(wave(ctx));source.frequency.value=f;
    filter.type="lowpass";filter.frequency.value=fc;filter.Q.value=-3;
    gain.gain.value=level;amp.gain.value=0;
    source.connect(filter);filter.connect(amp);amp.connect(gain);gain.connect(out);
    const taps=[source,filter,amp,gain].map(node=>{
      const tap=ctx.createAnalyser();tap.fftSize=8192;node.connect(tap);
      return {tap,data:new Float32Array(tap.fftSize)};
    });
    source.start();
    let next=ctx.currentTime+.03;
    const pulse=()=>{
      while(next<ctx.currentTime+.15){
        amp.gain.setTargetAtTime(1,next,.003);
        amp.gain.setTargetAtTime(0,next+.03,decay);
        next+=.48;
      }
    };
    pulse();
    const timer=setInterval(pulse,50);
    const run=live={source,filter,gain,taps};
    return {stop(){clearInterval(timer);source.stop();if(live===run){live=null;preview()}}};
  });
  const changeWave=()=>{if(live){live.source.setPeriodicWave(wave(Snd.ctx));live.source.frequency.setTargetAtTime(f,Snd.ctx.currentTime,.01)}preview()};
  const controls=ctlOf(
    slider({l:"Nota",min:55,max:440,v:f,log:1,u:"Hz"},v=>{f=v;changeWave()}),
    slider({l:"Corte",min:120,max:6000,v:fc,log:1,u:"Hz"},v=>{fc=v;if(live)live.filter.frequency.setTargetAtTime(fc,Snd.ctx.currentTime,.02);preview()}),
    slider({l:"Decaimiento",min:.02,max:.32,v:decay,step:.01,u:"s"},v=>{decay=v;preview()}),
    slider({l:"Nivel",min:0,max:1,v:level,step:.01,f:v=>Math.round(v*100)+" %"},v=>{level=v;if(live)live.gain.gain.setTargetAtTime(v,Snd.ctx.currentTime,.01);preview()}));
  const forms=seg(Object.entries(SHAPES).map(([k,s])=>[k,s.n]),shape,k=>{shape=k;changeWave()},"Forma de onda");
  const n=box(graph,controls,rowOf(forms,listen));
  function trace(i,fn){
    screen(screens[i],{t0:0,t1:1,lo:-1.45,hi:1.45,noAxis:1,ticks:[0],traces:[{fn,color:CH[i]}]});
  }
  // Vista previa de tres ciclos. Se comprime el tiempo de la envolvente para mostrar su efecto.
  function preview(){
    if(live)return;
    const values=[[],[],[],[]],a=1-Math.exp(-TAU*fc/(f*200));
    let y=0;
    for(let i=-200;i<=600;i++){
      const phase=(i+200)%200/200;
      const x=shape==="seno"?Math.sin(TAU*phase):shape==="triangular"?2/Math.PI*Math.asin(Math.sin(TAU*phase)):shape==="cuadrada"?(phase<.5?1:-1):2*((phase+.5)%1)-1;
      y+=a*(x-y);
      if(i<0)continue;
      const z=y*Math.min(1,i/24)*Math.exp(-Math.max(0,i-24)*.00065/decay);
      [x,y,z,z*level].forEach((v,j)=>values[j].push(v));
    }
    values.forEach((v,i)=>trace(i,x=>v[Math.round(x*600)]));
  }
  requestAnimationFrame(preview);n.redraw=preview;
  let time=0;
  Loop.add(n,dt=>{
    time+=dt;if(!live||time<(calm()?.25:.033))return;time=0;
    live.taps.forEach(({tap,data},i)=>{
      tap.getFloatTimeDomainData(data);
      const length=Math.min(data.length-1,Math.floor(Snd.ctx.sampleRate*(i<2?3/f:.09)));
      let start=data.length-length-1;
      if(i<2)while(start>0&&!(data[start-1]<0&&data[start]>=0))start--;
      trace(i,x=>data[start+Math.floor(x*length)]);
    });
  });
  return n;
}
};
