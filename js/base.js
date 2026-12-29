"use strict";
/* Utilidades compartidas: DOM, animación, color por voltaje, pantalla de osciloscopio y sonido */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const el=html=>{const t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstElementChild};
const fmt=Proto.fmt, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Un solo requestAnimationFrame para toda la app. Cada función vive mientras su elemento esté en el DOM. */
const Loop={list:[],on:false,last:0,add(node,fn){this.list.push({node,fn});if(!this.on){this.on=true;this.last=performance.now();requestAnimationFrame(t=>this.tick(t))}},
  tick(t){const dt=Math.min(.05,(t-this.last)/1000);this.last=t;this.list=this.list.filter(x=>x.node.isConnected);
    for(const x of this.list)try{x.fn(dt,t/1000)}catch(e){console.error(e);x.node=document.createElement("i")}
    if(this.list.length)requestAnimationFrame(t=>this.tick(t));else this.on=false}};

/* Color = voltaje en toda la app: violeta por debajo de GND, azul 0 V, ámbar a la mitad, rojo en la alimentación */
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const vcol=(v,lo=0,hi=3.3)=>{if(!isFinite(v))return"#8a919e";if(v<0)return"rgb("+mix([45,112,224],[128,58,190],clamp(-v/1.2,0,1))+")";const t=clamp((v-lo)/(hi-lo),0,1),A=[45,112,224],B=[214,150,28],C=[219,62,48];return"rgb("+(t<.5?mix(A,B,t*2):mix(B,C,t*2-1))+")"};
/* Velocidad visual de la corriente: logarítmica, para que se vean 10 µA y 10 mA en la misma pantalla */
const ivel=i=>{const a=Math.abs(i);return a<2e-7?0:Math.sign(i)*24*Math.log10(1+a/1.5e-5)};

/* ---- Pantalla de osciloscopio ----
   traces: [{ts,vs}|{fn}, color, name] ; eje x en segundos */
const CH=["#f3c04b","#5fd0e6","#c79bff","#7fdc9a"];
function screen(cv,o){
  const w=cv.clientWidth||600,h=cv.clientHeight||220,d=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);c.fillStyle="#10161c";c.fillRect(0,0,w,h);
  const legend=o.traces.filter(t=>t.name);
  const stack=legend.reduce((total,t)=>total+t.name.length*7+34,0)>w-50;
  const L=o.noAxis?8:46,R=10,T=legend.length?28+(stack?(legend.length-1)*17:0):10,B=o.noAxis?8:24,pw=w-L-R,ph=h-T-B,t0=o.t0??0,t1=o.t1,lo=o.lo??-.2,hi=o.hi??3.5;
  const X=t=>L+(t-t0)/(t1-t0)*pw,Y=v=>T+ph*(1-(v-lo)/(hi-lo));
  c.lineWidth=1;c.strokeStyle="#26323c";c.beginPath();for(let i=0;i<=10;i++){const x=Math.round(L+pw*i/10)+.5;c.moveTo(x,T);c.lineTo(x,T+ph)}
  const ticks=o.ticks||[0,1.65,3.3];for(const v of ticks){const y=Math.round(Y(v))+.5;c.moveTo(L,y);c.lineTo(L+pw,y)}c.stroke();
  c.font="12px 'Atkinson Hyperlegible',system-ui,sans-serif";c.fillStyle="#9fb0bd";
  if(!o.noAxis){c.textAlign="right";c.textBaseline="middle";ticks.forEach((v,i)=>{if(i%(o.every||1)===0)c.fillText((+v.toFixed(2)).toLocaleString("es")+(o.unit??" V"),L-5,Y(v))});
    c.textBaseline="alphabetic";c.textAlign="left";const f=o.tf||(t=>fmt(t,"s"));c.fillText(o.xl0??(o.live?"−"+f(t1-t0):f(t0)),L,h-7);c.textAlign="right";c.fillText(o.xl1??(o.live?"ahora":f(t1)),w-R,h-7)}
  for(const m of o.marks||[]){c.strokeStyle=m.color||"#6d7f8c";c.setLineDash([4,4]);c.beginPath();if(m.v!==undefined){c.moveTo(L,Y(m.v));c.lineTo(L+pw,Y(m.v))}else{c.moveTo(X(m.t),T);c.lineTo(X(m.t),T+ph)}c.stroke();c.setLineDash([]);
    if(m.l){c.fillStyle="#b9c7d1";c.textAlign="right";if(m.v!==undefined)c.fillText(m.l,L+pw-4,Y(m.v)-5);else{const near=X(m.t)<L+50;c.textAlign=near?"left":"right";c.fillText(m.l,X(m.t)+(near?5:-4),T+12)}}}
  c.save();c.beginPath();c.rect(L,T-2,pw,ph+4);c.clip();let lx=L;
  o.traces.forEach((t,i)=>{const col=t.color||CH[i];c.strokeStyle=col;c.lineWidth=t.w||2;c.lineJoin="round";c.beginPath();
    if(t.fn){for(let x=0;x<=pw;x+=.75){const v=t.fn(t0+(t1-t0)*x/pw);x?c.lineTo(L+x,Y(v)):c.moveTo(L+x,Y(v))}}
    else{const n=t.ts.length,st=Math.max(1,Math.floor(n/(pw*3)));let s=false;for(let k=0;k<n;k+=st){const T1=t.ts[k];if(T1<t0-(t1-t0)*.02||T1>t1)continue;const y=Y(t.vs[k]-(t.off||0));s?c.lineTo(X(T1),y):c.moveTo(X(T1),y);s=true}}
    if(t.fill){c.lineTo(L+pw,Y(0));c.lineTo(L,Y(0));c.fillStyle=col+"33";c.fill()}
    c.stroke();if(t.dots){c.fillStyle=col;for(const[a,b]of t.dots){c.beginPath();c.arc(X(a),Y(b),3,0,7);c.fill()}}});
  for(const q of o.labels||[]){c.fillStyle=q.color||"#b9c7d1";c.textAlign="center";c.fillText(q.l,X(q.t),Y(q.v))}
  if(o.cursor!==undefined){c.strokeStyle="#fff";c.lineWidth=1;c.beginPath();c.moveTo(X(o.cursor),T);c.lineTo(X(o.cursor),T+ph);c.stroke()}
  c.restore();
  c.textAlign="left";o.traces.forEach((t,i)=>{if(!t.name)return;c.fillStyle=t.color||CH[i];const line=stack?legend.indexOf(t)*17:0;c.fillRect(lx,11+line,12,4);c.fillStyle="#d5dfe6";c.fillText(t.name,lx+17,17+line,w-lx-22);if(!stack)lx+=c.measureText(t.name).width+34});
}
/* Barras de espectro. bars: [{f,a,l}] con a en 0..1 */
function spectrum(cv,bars,o={}){
  const w=cv.clientWidth||600,h=cv.clientHeight||170,d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;const c=cv.getContext("2d");c.scale(d,d);
  c.fillStyle="#10161c";c.fillRect(0,0,w,h);const n=bars.length,L=10,bw=(w-20)/n,ph=h-50;c.font="12px 'Atkinson Hyperlegible',system-ui,sans-serif";c.textAlign="center";
  c.fillStyle="#9fb0bd";c.textAlign="left";c.fillText(o.title||"Cuánto hay de cada armónico",L,16);c.textAlign="center";
  bars.forEach((b,i)=>{const x=L+i*bw;if(b.a0!==undefined){c.fillStyle="#33424e";c.fillRect(x+bw*.15,h-24-b.a0*ph,bw*.7,b.a0*ph)}c.fillStyle=b.c||CH[0];c.fillRect(x+bw*.15,h-24-b.a*ph,bw*.7,Math.max(1,b.a*ph));c.fillStyle="#9fb0bd";if(bw>24||i%2===0)c.fillText(b.l,x+bw/2,h-8)});
}

/* ---- Sonido ---- un único sonido a la vez, con volumen maestro y limitador */
const Snd={ctx:null,cur:null,vol:.5,subs:new Set,
  on(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("sin audio");this.ctx=new C;this.out=this.ctx.createGain();this.out.gain.value=this.vol*.5;
      const l=this.ctx.createDynamicsCompressor();l.threshold.value=-8;l.ratio.value=12;this.an=this.ctx.createAnalyser();this.an.fftSize=4096;this.out.connect(l);l.connect(this.an);this.an.connect(this.ctx.destination)}
    if(this.ctx.state==="suspended")this.ctx.resume();return this.ctx},
  setVol(v){this.vol=v;if(this.out)this.out.gain.setTargetAtTime(v*.5,this.ctx.currentTime,.02)},
  /* build(ctx,out) debe devolver {stop(t)} ; aplica fundido para evitar clics */
  play(owner,build){this.stop();const ctx=this.on(),g=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(1,ctx.currentTime+.015);g.connect(this.out);
    let h;try{h=build(ctx,g)}catch(error){g.disconnect();throw error}if(h===false){g.disconnect();this.emit();return}h??={};this.cur={owner,h,g};this.emit();return h},
  stop(){if(!this.cur)return;const{h,g}=this.cur,t=this.ctx.currentTime;this.cur=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.03);setTimeout(()=>{try{h.stop&&h.stop()}catch{}g.disconnect()},60);this.emit()},
  emit(){this.subs.forEach(f=>f())},is(o){return !!this.cur&&this.cur.owner===o}};
/* Botón Escuchar/Detener ligado a un dueño */
function listenBtn(label,build,owner={}){const b=el(`<button class="btn listen" type="button"></button>`);const up=()=>{if(!b.isConnected)return Snd.subs.delete(up);b.dataset.r=1;const on=Snd.is(owner);b.classList.toggle("on",on);b.innerHTML=on?`${ICON.stop} Detener`:`${ICON.play} ${label}`;b.setAttribute("aria-pressed",on)};
  b.innerHTML=`${ICON.play} ${label}`;Snd.subs.add(up);requestAnimationFrame(up);b.onclick=()=>{try{Snd.is(owner)?Snd.stop():(b.dataset.r=1,Snd.play(owner,build))}catch(e){toast("El navegador no pudo iniciar el audio. Revisá si la pestaña está silenciada.")}};b.owner=owner;return b}
/* Oscilador por armónicos: h = [[sen,cos]...] desde el armónico 1 */
const pwave=(ctx,h)=>{const re=new Float32Array(h.length+1),im=new Float32Array(h.length+1);h.forEach((x,i)=>{im[i+1]=x[0]||0;re[i+1]=x[1]||0});return ctx.createPeriodicWave(re,im,{disableNormalization:true})};
/* Simula un nodo del circuito a velocidad real y lo devuelve como bucle de audio sin saltos */
function nodeToLoop(parts,node){
  const sim=new Motor.Sim(parts.map(p=>({...p,part:undefined}))),dt=Math.min(1e-5,Motor.pickDt(parts)),T=sim.nonlinear?.14:.32,rate=44100,buf=[],ts=[];
  let next=.06;const t0=performance.now();for(;sim.t<T;){sim.step(dt);if(sim.t>=next){buf.push(sim.v(node));ts.push(sim.t);next+=1/rate}if(performance.now()-t0>1500)break}
  const m=Motor.measure(ts,buf);if(!(m.pp>.02))return null;
  let a=-1,z=-1;for(let i=1;i<buf.length;i++)if(buf[i-1]<m.avg&&buf[i]>=m.avg){if(a<0)a=i;z=i}
  if(z<=a){a=0;z=buf.length}const s=buf.slice(a,z);return{data:s.map(v=>(v-m.avg)/1.65*.6),rate,m}}
const playLoop=(ctx,out,L)=>{const b=ctx.createBuffer(1,L.data.length,L.rate);b.getChannelData(0).set(L.data);const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(out);s.start();return s};

/* ---- Pequeños constructores de interfaz ---- */
const svgi=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON={play:svgi('<path d="M8 5v14l11-7z" fill="currentColor"/>'),stop:svgi('<path d="M7 7h10v10H7z" fill="currentColor"/>'),
  ok:svgi('<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  star:svgi('<path d="M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5L12 16.4 7 19.1l1.1-5.5L4 9.8l5.6-.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
  staron:svgi('<path d="M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5L12 16.4 7 19.1l1.1-5.5L4 9.8l5.6-.7z" fill="currentColor"/>'),
  note:svgi('<path d="M6 4h9l4 4v12H6zM9 10h6M9 14h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'),
  full:svgi('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  exit:svgi('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  menu:svgi('<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  sun:svgi('<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  left:svgi('<path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  right:svgi('<path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  x:svgi('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  vol:svgi('<path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')};
let sid=0;
/* Deslizador. o:{l,min,max,step,v,u,log,f}  cb(valor) */
function slider(o,cb){const id="s"+(++sid),lg=o.log,to=v=>lg?Math.log(v/o.min)/Math.log(o.max/o.min)*1000:v,fr=x=>lg?o.min*Math.pow(o.max/o.min,x/1000):x,F=o.f||(v=>o.u?fmt(v,o.u):(+v.toPrecision(3)).toLocaleString("es"));
  const n=el(`<div class="sl"><label for="${id}">${o.l}</label><output for="${id}">${F(o.v)}</output><input id="${id}" type="range" min="${lg?0:o.min}" max="${lg?1000:o.max}" step="${lg?1:o.step||(o.max-o.min)/200}" value="${to(o.v)}"></div>`);
  const i=$("input",n);
  function show(v){$("output",n).textContent=F(v);i.setAttribute("aria-valuetext",F(v))}
  show(o.v);i.oninput=()=>{const v=fr(+i.value);show(v);cb(v)};n.set=v=>{i.value=to(v);show(v)};return n}
function seg(opts,v,cb,label=""){const n=el(`<div class="seg" role="group" aria-label="${esc(label)}">${opts.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k===v}">${t}</button>`).join("")}</div>`);
  n.onclick=e=>{const b=e.target.closest("button");if(!b)return;$$("button",n).forEach(x=>x.setAttribute("aria-pressed",x===b));cb(b.dataset.k)};return n}
const stats=list=>`<dl class="stats">${list.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
function toast(msg){let t=$("#toast");if(!t){t=el('<div id="toast" role="status" aria-live="polite"></div>');document.body.append(t)}t.textContent=msg;t.classList.add("on");clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove("on"),4200)}
/* Bandas de color de una resistencia */
const BANDS=["#1d1d1f","#7a4524","#d0352b","#e8772a","#ecc52d","#3c9a50","#2f68c8","#8a4fc0","#8b9099","#f4f4f1"],BNAME=["negro","marrón","rojo","naranja","amarillo","verde","azul","violeta","gris","blanco"];
const bandsOf=v=>{const e=Math.floor(Math.log10(v)+1e-9)-1,d=Math.round(v/Math.pow(10,e));return[Math.floor(d/10),d%10,e]};
/* Número de lección dibujado como resistencia: las bandas SON el código de colores */
const numRes=n=>`<svg class="numres" viewBox="0 0 44 16" aria-hidden="true"><path d="M0 8h44" stroke="currentColor" opacity=".45" stroke-width="1.5"/><rect x="7" y="1.5" width="30" height="13" rx="5" fill="#d9bd8b"/><rect x="14" y="1.5" width="5" height="13" fill="${BANDS[Math.floor(n/10)]}"/><rect x="24" y="1.5" width="5" height="13" fill="${BANDS[n%10]}"/></svg>`;
