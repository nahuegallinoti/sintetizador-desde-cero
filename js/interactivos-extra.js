"use strict";
/* ============================================================================
   LABORATORIOS PEQUEÑOS, SEGUNDA PARTE
   Conceptos que en las lecciones necesitan manos: decibelios, disparo del
   osciloscopio, resonancia, LFO, polifonía, PolyBLEP, matriz de teclas,
   codificador rotativo, soldadura y búsqueda de fallas.
   ========================================================================== */
const pct=v=>Math.round(v*100)+" %", coma=(v,d=1)=>v.toFixed(d).replace(".",",").replace("-","−");
const btn=(label,fn,cls="btn")=>{const b=el(`<button type="button" class="${cls}">${label}</button>`);b.onclick=()=>fn(b);return b};
const FONT="12px 'Atkinson Hyperlegible',system-ui,sans-serif";
/* Prepara un canvas nítido y devuelve [contexto, ancho, alto] */
function lienzo(cv,h){const w=cv.clientWidth||600,d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);c.fillStyle="#10161c";c.fillRect(0,0,w,h);c.font=FONT;return[c,w,h]}
/* Eje de frecuencia logarítmico con nivel en dB. o:{h,lo,hi,step,curves:[{fn,color,name}],bars:[{f,db,db0}],marks:[{f,l}]} */
function espectro(cv,o){
  const[c,w,h]=lienzo(cv,o.h),L=52,R=12,T=26,B=26,f0=o.f0||30,f1=o.f1||16000,X=f=>L+(w-L-R)*Math.log(f/f0)/Math.log(f1/f0),Y=db=>T+(h-T-B)*(o.hi-clamp(db,o.lo,o.hi))/(o.hi-o.lo);
  c.lineWidth=1;c.strokeStyle="#26323c";c.fillStyle="#9fb0bd";
  for(const f of[100,1000,10000]){c.beginPath();c.moveTo(X(f),T);c.lineTo(X(f),h-B);c.stroke();c.textAlign="center";c.fillText(fmt(f,"Hz"),X(f),h-8)}
  for(let d=Math.ceil(o.lo/o.step)*o.step;d<=o.hi;d+=o.step){c.strokeStyle=d===0?"#3f505d":"#26323c";c.beginPath();c.moveTo(L,Y(d));c.lineTo(w-R,Y(d));c.stroke();c.textAlign="right";c.fillText(String(d).replace("-","−")+" dB",L-6,Y(d)+4)}
  for(const b of o.bars||[]){if(b.f>f1||b.f<f0)continue;const x=X(b.f);c.lineWidth=b.w||3;if(b.db0>o.lo){c.strokeStyle="#33424e";c.beginPath();c.moveTo(x,h-B);c.lineTo(x,Y(b.db0));c.stroke()}if(b.db>o.lo){c.strokeStyle=b.color||CH[0];c.beginPath();c.moveTo(x,h-B);c.lineTo(x,Y(b.db));c.stroke()}}
  for(const m of o.marks||[]){c.strokeStyle="#ffffff88";c.lineWidth=1;c.setLineDash([4,4]);c.beginPath();c.moveTo(X(m.f),T);c.lineTo(X(m.f),h-B);c.stroke();c.setLineDash([]);c.fillStyle="#d5dfe6";c.textAlign=X(m.f)>w-130?"right":"left";c.fillText(m.l,X(m.f)+(X(m.f)>w-130?-6:6),T-9)}
  c.save();c.beginPath();c.rect(L,T-1,w-L-R,h-T-B+2);c.clip();
  for(const q of o.curves||[]){c.strokeStyle=q.color;c.lineWidth=2.2;c.beginPath();const n=Math.floor((w-L-R)/2);const fs=Float32Array.from({length:n+1},(_,i)=>f0*Math.pow(f1/f0,i/n)),y=q.fn(fs);fs.forEach((f,i)=>i?c.lineTo(X(f),Y(y[i])):c.moveTo(X(f),Y(y[i])));c.stroke()}
  c.restore()}

/* Transformada rápida de Fourier (potencias de 2). Devuelve la magnitud de cada frecuencia hasta la mitad */
function fftMag(x){
  const n=x.length,re=Float64Array.from(x),im=new Float64Array(n);
  for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}
  for(let L=2;L<=n;L<<=1){const a=-TAU/L,cr=Math.cos(a),ci=Math.sin(a);for(let i=0;i<n;i+=L){let ur=1,ui=0;for(let k=0;k<L/2;k++){const p=i+k,q=p+L/2,tr=re[q]*ur-im[q]*ui,ti=re[q]*ui+im[q]*ur;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const v=ur*cr-ui*ci;ui=ur*ci+ui*cr;ur=v}}}
  return Array.from({length:n/2},(_,i)=>2*Math.hypot(re[i],im[i])/n)}

/* Diente de sierra digital: "ingenua" o corregida con PolyBLEP. k ciclos exactos en n muestras */
function sierraDigital(k,n,blep){
  const inc=k/n,o=new Float32Array(n);
  for(let i=0;i<n;i++){const f=(i*k%n)/n;let y=2*f-1;
    if(blep){if(f<inc){const t=f/inc;y-=t+t-t*t-1}else if(f>1-inc){const t=(f-1)/inc;y-=t*t+t+t+1}}
    o[i]=y}
  return o}

/* Qué teclas cree ver el firmware al barrer una matriz. on: conjunto de índices apretados (fila*4+columna) */
function leerMatriz(on,diodos){
  const ve=new Set;
  for(let r=0;r<4;r++){
    if(diodos){for(let c=0;c<4;c++)if(on.has(r*4+c))ve.add(r*4+c);continue}
    // sin diodos la corriente también vuelve por otras filas: se busca todo lo alcanzable desde esta
    const F=new Set([r]),C=new Set;let crece=true;
    while(crece){crece=false;for(const k of on){const f=k>>2,c=k&3;if(F.has(f)&&!C.has(c)){C.add(c);crece=true}if(C.has(c)&&!F.has(f)){F.add(f);crece=true}}}
    for(const c of C)ve.add(r*4+c)}
  return ve}

Object.assign(WID,{
decibel(){
  let db=-6;const bars=el("<div></div>"),o=outOf();let live=null;
  const amp=()=>Math.pow(10,db/20);
  const b=listenBtn("Comparar: referencia y nivel",(ctx,out)=>{const os=ctx.createOscillator(),g=ctx.createGain();os.setPeriodicWave(pwave(ctx,[[1],[.4],[.2]]));os.frequency.value=330;g.gain.value=0;os.connect(g);g.connect(out);os.start();let t=ctx.currentTime+.03,ref=true;const me=live={},tick=()=>{while(t<ctx.currentTime+.2){const a=(ref?1:amp())*.45;g.gain.setTargetAtTime(a,t,.008);g.gain.setTargetAtTime(0,t+.42,.008);me.ref=ref;ref=!ref;t+=.5}};tick();const tm=setInterval(tick,60);return{stop(){clearInterval(tm);os.stop();live=null}}});
  const d=()=>{const a=amp();bars.innerHTML=`<div class="dbar"><span>Referencia</span><i style="width:50%"></i><b>1</b><span>Tu nivel</span><i class="on" style="width:${Math.max(.3,a*50)}%"></i><b>${a>=.1?coma(a,2):coma(a,4)}</b></div>`;
    o.innerHTML=stats([["Amplitud (voltaje)","× "+(a>=.01?coma(a,3):a.toPrecision(2).replace(".",","))],["Potencia","× "+(a*a>=.01?coma(a*a,3):(a*a).toExponential(1).replace(".",",").replace(/e([+-])(\d+)/,(_,s,n)=>" × 10"+(s==="-"?"⁻":"")+[...n].map(x=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[x]).join("")))],["Al oído",db>2?"claramente más fuerte":db>-1.5?"casi igual":db>-5?"apenas más bajo":db>-8?"más bajo, no la mitad":db>-13?"cerca de la mitad de fuerte":db>-32?"mucho más bajo":"casi inaudible al lado de la referencia"]])};
  const sl=slider({l:"Nivel",min:-60,max:6,step:.5,v:db,f:v=>coma(v,1)+" dB"},v=>{db=v;d()});
  const n=box(bars,ctlOf(sl),rowOf(...[[-3,"−3 dB"],[-6,"−6 dB"],[-10,"−10 dB"],[-20,"−20 dB"],[-40,"−40 dB"]].map(([v,l])=>btn(l,()=>{db=v;sl.set(v);d()},"btn q"))),rowOf(b),o);d();return n},

disparo(){
  // Un generador escondido y un osciloscopio con los tres mandos que importan
  const TD=[5e-5,1e-4,2e-4,5e-4,1e-3,2e-3,5e-3,1e-2],VD=[.1,.2,.5,1,2,5];let sig,td=4,vd=3,lv=0,up=true,free=0,fc=0;
  const nueva=()=>{const f=Math.round(60*Math.pow(40,Math.random())/5)*5;sig={f,a:.3+Math.random()*2.2,s:["seno","triangular","cuadrada"][Math.floor(Math.random()*3)],ph:Math.random()}};nueva();
  const val=t=>{const u=(((t*sig.f+sig.ph)%1)+1)%1;return sig.a*(sig.s==="seno"?Math.sin(TAU*u):sig.s==="cuadrada"?(u<.5?1:-1):u<.25?4*u:u<.75?2-4*u:4*u-4)};
  const cv=canvas(260,"Pantalla de un osciloscopio con una señal desconocida"),chk=el('<ul class="misiones"></ul>'),ans=el("<div></div>");let ultimo="";
  const n=box(cv,chk,ctlOf(slider({l:"Voltios por división",min:0,max:VD.length-1,step:1,v:vd,f:v=>fmt(VD[v],"V")},v=>{vd=Math.round(v)}),slider({l:"Tiempo por división",min:0,max:TD.length-1,step:1,v:td,f:v=>fmt(TD[v],"s")},v=>{td=Math.round(v)}),slider({l:"Nivel de disparo",min:-4,max:4,step:.1,v:lv,f:v=>coma(v,1)+" div"},v=>{lv=v})),rowOf(seg([["1","Flanco de subida"],["0","Flanco de bajada"]],"1",v=>{up=v==="1"},"Flanco del disparo"),btn("Otra señal",()=>{nueva();pregunta()})),ans);
  const pregunta=()=>ans.replaceChildren(question({q:"Cuando la tengas quieta: ¿cuál es la frecuencia, en hercios?",n:sig.f,u:"Hz",tol:.08,why:`Contá las divisiones de un ciclo, multiplicá por el tiempo por división e invertí. Un ciclo de esta señal dura ${fmt(1/sig.f,"s")}: son ${fmt(sig.f,"Hz")}.`}));pregunta();
  Loop.add(n,dt=>{
    const V=VD[vd],span=TD[td]*10,level=lv*V,T=1/sig.f;let t0=null;
    if(Math.abs(level)<sig.a*.98){let p=val(0);for(let i=1;i<=1200;i++){const t=i/1200*T*1.01,v=val(t);if(up?p<level&&v>=level:p>level&&v<=level){t0=t;break}p=v}}
    const quieta=t0!==null;if(!quieta){if(!calm())free+=dt*1.7;t0=free*T*.61}
    const ciclos=span*sig.f,alto=2*sig.a/V;
    const L=[[ciclos>=1.5&&ciclos<=5,"Entre 2 y 5 ciclos en pantalla"],[alto>=3.2&&alto<=8,"La onda ocupa más de media pantalla sin salirse"],[quieta,"La imagen está quieta"]],h=L.map(([k,t])=>`<li class="${k?"ok":""}">${k?ICON.ok:"<i></i>"}${t}</li>`).join("");
    if(h!==ultimo)chk.innerHTML=ultimo=h;
    screen(cv,{t0,t1:t0+span,xl0:"0",xl1:fmt(span,"s"),lo:-4*V,hi:4*V,every:2,ticks:Array.from({length:9},(_,i)=>(i-4)*V),marks:[{v:level,l:quieta?"disparo":"la señal nunca llega a este nivel",color:"#e8772a"}],traces:[{fn:t=>val(t)+Math.sin(t*9.1e5)*sig.a*.012,name:"CH1"}]})});
  return n},

lfo(){
  let to="pitch",form="sine",rate=5,depth=.4,live=null,ph=0;const cv=canvas(190,"Forma del LFO y su efecto"),o=outOf();
  const D={pitch:["Tono","Vibrato",d=>d*200],cut:["Cutoff","Wah automático",d=>d*2400],vol:["Volumen","Trémolo",d=>d*.5]};
  const shape=u=>{u=((u%1)+1)%1;return form==="sine"?Math.sin(TAU*u):form==="square"?(u<.5?1:-1):u<.25?4*u:u<.75?2-4*u:4*u-4};
  const conectar=()=>{if(!live)return;live.g.disconnect();const t=Snd.ctx.currentTime,k=D[to][2](depth);live.g.gain.setTargetAtTime(k,t,.01);live.v.gain.setTargetAtTime(to==="vol"?1-k:.8,t,.01);live.g.connect(to==="pitch"?live.os.detune:to==="cut"?live.f.detune:live.v.gain)};
  const b=listenBtn("Escuchar",(ctx,out)=>{const os=ctx.createOscillator(),f=ctx.createBiquadFilter(),v=ctx.createGain(),l=ctx.createOscillator(),g=ctx.createGain();os.setPeriodicWave(pwave(ctx,Array.from({length:60},(_,i)=>[SHAPES.sierra.h(i+1)])));os.frequency.value=164.81;f.type="lowpass";f.frequency.value=900;f.Q.value=4;v.gain.value=.8;l.type=form;l.frequency.value=rate;g.gain.value=0;os.connect(f);f.connect(v);v.connect(out);l.connect(g);os.start();l.start();live={os,f,v,l,g};conectar();return{stop(){os.stop();l.stop();live=null}}});
  const n=box(rowOf(seg(Object.entries(D).map(([k,v])=>[k,v[0]]),to,v=>{to=v;conectar()},"Qué mueve el LFO"),seg([["sine","Senoidal"],["triangle","Triangular"],["square","Cuadrada"]],form,v=>{form=v;if(live)live.l.type=v},"Forma del LFO")),cv,ctlOf(slider({l:"Velocidad",min:.2,max:14,log:1,v:rate,u:"Hz"},v=>{rate=v;if(live)live.l.frequency.setTargetAtTime(v,Snd.ctx.currentTime,.01)}),slider({l:"Profundidad",min:0,max:1,step:.01,v:depth,f:pct},v=>{depth=v;conectar()})),rowOf(b),o);
  Loop.add(n,dt=>{if(!calm()||live)ph+=dt*rate;const k=D[to][2](depth),s=shape(ph),now=to==="pitch"?fmt(164.81*2**(s*k/1200),"Hz"):to==="cut"?fmt(900*2**(s*k/1200),"Hz"):pct(1-k+s*k);
    screen(cv,{t0:0,t1:1,lo:-1.25,hi:1.25,ticks:[-1,0,1],unit:"",xl0:"",xl1:"dos segundos",cursor:.5,traces:[{fn:u=>depth*shape(ph+(u-.5)*2*rate),name:"LFO × profundidad",color:CH[2]}]});
    if((n.k=(n.k||0)+1)%5===1)o.innerHTML=stats([["Efecto",D[to][1]],[D[to][0]+" ahora",now],["Recorrido",to==="pitch"?`±${Math.round(k)} centésimas de semitono`:to==="cut"?`±${coma(k/1200,1)} octavas`:`de ${pct(Math.max(0,1-2*k))} a 100 %`]])});
  return n},

resonancia(){
  let fc=700,res=.5,polos=2,f=82.4,live=null,tm=0;const cv=canvas(230,"Respuesta del filtro resonante y armónicos de la nota"),wv=canvas(140,"Forma de onda a la salida"),o=outOf();
  let off;try{off=new OfflineAudioContext(1,1,48000)}catch{}
  const qs=()=>polos===2?[-3+res*27]:[-5.33,2.32+res*24]; // Q en dB, como lo pide Web Audio
  const poner=(F,t)=>{const Q=qs();F.forEach((x,i)=>{if(t===undefined){x.frequency.value=fc;x.Q.value=Q[i]}else{x.frequency.setTargetAtTime(fc,t,.015);x.Q.setTargetAtTime(Q[i],t,.015)}})};
  const cadena=ctx=>{const F=qs().map(()=>{const x=ctx.createBiquadFilter();x.type="lowpass";return x});F.forEach((x,i)=>i&&F[i-1].connect(x));poner(F);return F};
  const resp=fs=>{const m=new Float32Array(fs.length),p=new Float32Array(fs.length),r=new Float32Array(fs.length).fill(0),q=new Float32Array(fs.length).fill(0);for(const x of cadena(off)){x.getFrequencyResponse(fs,m,p);for(let i=0;i<r.length;i++){r[i]+=20*Math.log10(Math.max(1e-6,m[i]));q[i]+=p[i]}}resp.fase=q;return r};
  const build=(ctx,out)=>{const os=ctx.createOscillator(),g=ctx.createGain(),F=cadena(ctx);os.setPeriodicWave(pwave(ctx,Array.from({length:120},(_,i)=>[SHAPES.sierra.h(i+1)])));os.frequency.value=f;g.gain.value=.5;os.connect(F[0]);F[F.length-1].connect(g);g.connect(out);os.start();const me=live={os,F};return{stop(){os.stop();if(live===me){live=null;clearInterval(tm)}}}};
  const b=listenBtn("Escuchar",build);
  const sl=slider({l:"Cutoff",min:80,max:8000,log:1,v:fc,u:"Hz"},v=>{fc=v;up()});
  const barrer=btn("Barrer el cutoff",()=>{if(!Snd.is(b.owner))b.click();if(!live)return;clearInterval(tm);const t0=performance.now();tm=setInterval(()=>{const u=(performance.now()-t0)/4000;if(u>=1||!live){clearInterval(tm);tm=0;return}fc=120*Math.pow(40,u<.5?u*2:2-2*u);sl.set(fc);up()},40)});
  const up=()=>{if(live)poner(live.F,Snd.ctx.currentTime);d()};
  const d=()=>{if(!off)return;const K=Array.from({length:90},(_,i)=>i+1).filter(k=>k*f<16000),fs=Float32Array.from(K,k=>k*f),g=resp(fs),fa=resp.fase.slice();
    espectro(cv,{h:230,lo:-48,hi:30,step:12,bars:K.map((k,i)=>{const a=20*Math.log10(Math.abs(SHAPES.sierra.h(k))/.637);return{f:k*f,db0:a,db:a+g[i]}}),curves:[{fn:resp,color:CH[1]}],marks:[{f:fc,l:"corte "+fmt(fc,"Hz")}]});
    const M=K.slice(0,60);screen(wv,{t0:0,t1:3/f,lo:-3,hi:3,ticks:[0],noAxis:1,traces:[{fn:t=>{let v=0;for(let i=0;i<M.length;i++){const s=Math.PI*M[i]/61;v+=SHAPES.sierra.h(M[i])*Math.sin(s)/s*Math.pow(10,g[i]/20)*Math.sin(TAU*M[i]*f*t+fa[i])}return v},color:CH[0]}]});
    const[pico]=resp(Float32Array.of(fc));
    o.innerHTML=stats([["Nivel en el corte",coma(pico)+" dB"],["Pendiente pasado el corte",polos*6+" dB por octava"],["Carácter",res>.85?"casi silba solo":res>.55?"nasal, ácido":res>.2?"con acento":"neutro"]])};
  const n=box(cv,wv,ctlOf(sl,slider({l:"Resonancia",min:0,max:.97,step:.01,v:res,f:pct},v=>{res=v;up()}),slider({l:"Nota",min:41.2,max:330,log:1,v:f,u:"Hz"},v=>{f=v;if(live)live.os.frequency.setTargetAtTime(v,Snd.ctx.currentTime,.01);d()})),rowOf(b,barrer,seg([["2","12 dB por octava"],["4","24 dB por octava"]],"2",v=>{polos=+v;if(live)Snd.play(b.owner,build);d()},"Pendiente")),o,el('<p class="note">Bajá el volumen antes de subir la resonancia: el pico puede sumar más de 20 dB a una sola frecuencia.</p>'));
  requestAnimationFrame(d);n.redraw=d;return n},

polyblep(){
  const N=4096,SRT=48000;let k=171,modo="ing";const cv=canvas(230,"Espectro de una sierra digital"),o=outOf();
  const buf=()=>{if(modo!=="lim")return sierraDigital(k,N,modo==="blep");const x=new Float32Array(N);for(let h=1;h*k<N/2;h++)for(let i=0;i<N;i++)x[i]-=2/Math.PI/h*Math.sin(TAU*(i*h*k%N)/N);return x};
  const build=(ctx,out)=>{const b=ctx.createBuffer(1,N,SRT);b.getChannelData(0).set(buf().map(v=>v*.45));const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(out);s.start();return s};
  const b=listenBtn("Escuchar",build);let tm;
  const d=()=>{const m=fftMag(buf()),bars=[];let real=0,sucio=0;
    for(let i=1;i<N/2;i++){if(m[i]<1e-5)continue;const ok=i%k===0;ok?real+=m[i]**2:sucio+=m[i]**2;const db=20*Math.log10(m[i]/.637);if(db>-72)bars.push({f:i*SRT/N,db,color:ok?CH[0]:"#ff6b5e",w:ok?3:2})}
    espectro(cv,{h:230,f0:100,f1:24000,lo:-72,hi:6,step:12,bars});
    o.innerHTML=stats([["Nota",fmt(k*SRT/N,"Hz")],["Energía ajena a la nota",sucio/real<1e-9?"nada":coma(10*Math.log10(sucio/real))+" dB"]]);
    if(Snd.is(b.owner)){clearTimeout(tm);tm=setTimeout(()=>Snd.is(b.owner)&&Snd.play(b.owner,build),120)}};
  const n=box(rowOf(seg([["ing","Ingenua"],["blep","PolyBLEP"],["lim","Ideal"]],modo,v=>{modo=v;d()},"Método")),cv,ctlOf(slider({l:"Nota",min:21,max:427,log:1,v:k,f:v=>fmt((Math.round(v)|1)*SRT/N,"Hz")},v=>{k=Math.round(v)|1;d()})),rowOf(b),o,el('<p class="note">En ámbar, los armónicos que corresponden a la nota. En rojo, los reflejados por encima de 24 kHz: no guardan relación musical con ella.</p>'));
  requestAnimationFrame(d);n.redraw=d;return n},

polifonia(){
  let max=4,robar=true,bus=null,orden=0;const V=[],held=new Map,o=el('<div class="voces" aria-live="off"></div>'),msg=el('<p class="readout" role="status">Tocá varias notas a la vez. Con más notas que voces, alguna tiene que ceder.</p>');
  const kb=el('<div class="kbd poly"></div>'),KEYS="awsedftgyhujkolpñ";
  const on=m=>{if(held.has(m))return;
    if(!Snd.is(n)){try{Snd.play(n,(ctx,out)=>{bus=ctx.createGain();bus.gain.value=.32;const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=2600;bus.connect(f);f.connect(out);return{stop(){V.forEach(v=>{try{v.os.stop()}catch{}});V.length=0;held.clear();bus=null;marcar()}}})}catch{return}}
    const ctx=Snd.ctx,t=ctx.currentTime;limpiar(t);let i=0;while(V[i])i++;
    if(i>=max){if(!robar){held.set(m,null);msg.innerHTML=`<b>${noteName(midiF(m))}</b> no suena: las ${max} voces están ocupadas.`;marcar();return}
      let v=V.filter(Boolean).sort((a,b)=>(a.off===undefined)-(b.off===undefined)||a.n-b.n)[0];i=V.indexOf(v);msg.innerHTML=`<b>${noteName(midiF(m))}</b> le robó la voz ${i+1} a ${noteName(midiF(v.m))}${v.off===undefined?", que era la más vieja":", que ya se estaba apagando"}.`;cortar(v,t)}
    else msg.innerHTML=`<b>${noteName(midiF(m))}</b> usa la voz ${i+1}.`;
    const os=ctx.createOscillator(),g=ctx.createGain();os.setPeriodicWave(pwave(ctx,Array.from({length:30},(_,j)=>[SHAPES.sierra.h(j+1)])));os.frequency.value=midiF(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.01);os.connect(g);g.connect(bus);os.start();
    const v=V[i]={m,os,g,n:++orden,t};held.set(m,v);marcar()};
  const cortar=(v,t)=>{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.004);v.os.stop(t+.05);if(held.get(v.m)===v)held.set(v.m,null)};
  const off=m=>{if(!held.has(m))return;const v=held.get(m);held.delete(m);if(v&&Snd.ctx){const t=Snd.ctx.currentTime;v.off=t;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.18);v.os.stop(t+1.1)}marcar()};
  const limpiar=t=>V.forEach((v,i)=>{if(v&&v.off!==undefined&&t-v.off>.9)delete V[i]});
  const marcar=()=>$$("button",kb).forEach(b=>b.classList.toggle("on",held.has(+b.dataset.m)));
  for(let m=48;m<=64;m++){const bl=[1,3,6,8,10].includes(m%12),b=el(`<button type="button" tabindex="-1" data-m="${m}" class="${bl?"bk":"wk"}" aria-label="${noteName(midiF(m))}"><span>${(KEYS[m-48]||"").toUpperCase()}</span></button>`);b.onpointerdown=e=>{e.preventDefault();n.focus({preventScroll:true});b.setPointerCapture?.(e.pointerId);on(m)};b.onpointerup=b.onpointercancel=()=>{if(!fijas.has(m))off(m)};kb.append(b)}
  const fijas=new Set,acordes=[["Do mayor",[48,52,55]],["Do maj7",[48,52,55,59]],["Seis notas",[48,50,52,55,57,62]]].map(([l,N])=>{const b=btn(l,()=>{const estaba=b.getAttribute("aria-pressed")==="true";soltar();if(!estaba){N.forEach(m=>{fijas.add(m);on(m)});b.setAttribute("aria-pressed","true")}});b.setAttribute("aria-pressed","false");return b});
  const soltar=()=>{[...fijas].forEach(m=>{fijas.delete(m);off(m)});acordes.forEach(b=>b.setAttribute("aria-pressed","false"))};
  const n=el('<div class="wid" tabindex="0" aria-label="Teclado polifónico. Usá las teclas de la A a la Ñ."></div>');n.append(kb,rowOf(el('<span class="lbl">Mantener</span>'),...acordes),ctlOf(slider({l:"Voces disponibles",min:1,max:8,step:1,v:max,f:v=>String(Math.round(v))},v=>{soltar();[...held.keys()].forEach(off);max=Math.round(v);V.length=0})),rowOf(seg([["1","Robar la más vieja"],["0","Ignorar la nota nueva"]],"1",v=>{robar=v==="1"},"Qué hacer sin voces libres")),o,msg);
  n.onkeydown=e=>{const i=KEYS.indexOf(e.key.toLowerCase());if(i<0||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopPropagation();on(48+i)};n.onkeyup=e=>{const i=KEYS.indexOf(e.key.toLowerCase());if(i>=0&&!fijas.has(48+i))off(48+i)};n.onblur=()=>[...held.keys()].forEach(m=>fijas.has(m)||off(m));
  Loop.add(n,()=>{const t=Snd.ctx?.currentTime||0;limpiar(t);const h=Array.from({length:max},(_,i)=>{const v=V[i],a=!v?0:v.off===undefined?1:Math.exp(-(t-v.off)/.18);return`<div class="${v?v.off===undefined?"on":"rel":""}"><span>Voz ${i+1}</span><b>${v?noteName(midiF(v.m)):"libre"}</b><i style="width:${Math.round(a*100)}%"></i></div>`}).join("");if(h!==n.h)o.innerHTML=n.h=h});
  return n},

matriz(){
  const on=new Set;let diodos=false;const g=el('<div class="mtx" role="group" aria-label="Matriz de cuatro por cuatro teclas"></div>'),o=outOf(),msg=el('<p class="readout" role="status"></p>');
  g.append(el("<span></span>"),...[0,1,2,3].map(c=>el(`<span>C${c+1}</span>`)));
  for(let r=0;r<4;r++){g.append(el(`<span>F${r+1}</span>`));for(let c=0;c<4;c++){const k=r*4+c,b=el(`<button type="button" data-k="${k}" aria-pressed="false">${k+1}</button>`);b.onclick=()=>{on.has(k)?on.delete(k):on.add(k);d()};g.append(b)}}
  const d=()=>{const ve=leerMatriz(on,diodos),fan=[...ve].filter(k=>!on.has(k));$$("button",g).forEach(b=>{const k=+b.dataset.k;b.setAttribute("aria-pressed",on.has(k));b.classList.toggle("ghost",ve.has(k)&&!on.has(k));b.setAttribute("aria-label",`Tecla ${k+1}${on.has(k)?", apretada":ve.has(k)?", fantasma":""}`)});
    msg.innerHTML=fan.length?`<b>Tecla fantasma.</b> El firmware lee la ${fan.map(k=>k+1).join(", la ")} y nadie la tocó: la corriente dio la vuelta por las otras.`:on.size>2&&diodos?"Con un diodo por tecla, la corriente no puede volver: lo que se lee es lo que está apretado.":"Tocá las teclas para apretarlas. Probá con tres esquinas de un rectángulo: 1, 3 y 9.";
    o.innerHTML=stats([["Teclas","16"],["Pines","8"],["Apretadas",on.size],["Leídas",ve.size]])};
  const n=box(g,rowOf(seg([["0","Sin diodos"],["1","Un diodo por tecla"]],"0",v=>{diodos=v==="1";d()},"Diodos"),btn("Probar 1, 3 y 9",()=>{on.clear();[0,2,8].forEach(k=>on.add(k));d()}),btn("Soltar todas",()=>{on.clear();d()},"btn q")),msg,o);d();return n},

encoder(){
  let p=0,meta=0;const cv=canvas(200,"Señales A y B de un codificador rotativo"),o=outOf(),cua=(q)=>((Math.floor(q)%4)+4)%4<2?1:0,A=q=>cua(q),B=q=>cua(q-1);let dir=0;
  const sl=slider({l:"Girar despacio (cuartos de paso)",min:-24,max:24,step:1,v:0,f:v=>String(Math.round(v)).replace("-","−")},v=>{dir=Math.sign(v-meta)||dir;meta=p=Math.round(v)});
  const paso=s=>{meta=clamp(meta+4*s,-24,24);dir=s;if(calm())p=meta;sl.set(meta)};
  const n=box(cv,rowOf(btn("Un paso a la izquierda",()=>paso(-1)),btn("Un paso a la derecha",()=>paso(1))),ctlOf(sl),o);
  Loop.add(n,dt=>{if(p!==meta){const s=Math.sign(meta-p);p+=s*dt*9;if((meta-p)*s<=0)p=meta}
    screen(cv,{t0:p-8,t1:p+8,lo:-.3,hi:3.2,ticks:[],unit:"",xl0:"antes",xl1:"si seguís girando",cursor:p,traces:[{fn:q=>A(q+.5)*1+1.8,name:"A"},{fn:q=>B(q+.5)*1+.1,name:"B"}]});
    const q=Math.floor(p+.5),h=stats([["A y B ahora",`${A(q)} ${B(q)}`],["Último sentido",dir>0?"derecha: A cambia antes que B":dir<0?"izquierda: B cambia antes que A":"—"],["Cuenta",String(Math.round(p/4)).replace("-","−")]]);if(h!==n.h)o.innerHTML=n.h=h});
  return n},

soldador(){
  // Modelo térmico simple: el pad se acerca a la temperatura de la punta y el estaño solo funde sobre metal caliente
  let punta=false,hilo=false,T=25,cant=0,frio=0,calor=0,fin=null,antes=false;const f=el("<div></div>"),o=outOf(),r=el('<p class="fb" role="status"></p>');
  const forma=()=>{const q=clamp(cant,0,1.4),w=12+q*30,h=8+q*42;return cant>.02?`<path d="${cant>1?`M${160-w-6} 118C${150-w} ${118-h} 128 52 160 52S${170+w} ${118-h} ${166+w} 118Z`:`M${160-w} 118Q${155-w*.25} ${118-h*.35} 153 ${118-h}H167Q${165+w*.25} ${118-h*.35} ${160+w} 118Z`}" fill="#c9ced6" stroke="#7f858e"/>`:""};
  const pinta=()=>{const k=clamp((T-25)/325,0,1),col=`rgb(${mix([217,164,65],[235,96,48],k)})`;f.innerHTML=`<svg viewBox="60 14 300 148" style="max-width:520px" class="fig" role="img" aria-label="Pata y pad durante la soldadura"><rect x="60" y="122" width="300" height="26" fill="#1f6b4a"/><rect x="116" y="117" width="88" height="6" fill="${col}"/><rect x="153" y="50" width="14" height="110" fill="${k>.4?`rgb(${mix([184,190,200],[224,140,110],(k-.4)/.6)})`:"#b8bec8"}"/>${forma()}${frio>.02?`<path d="M168 112a${6+frio*26} ${5+frio*20} 0 1 0 1 0Z" fill="#9b9fa6" stroke="#70757d"/>`:""}<g style="transform:translate(${punta?0:-34}px,${punta?0:-26}px);transition:transform .15s"><path d="M70 40L150 108L142 116L58 54Z" fill="#8d939d"/><path d="M150 108L156 117L142 116Z" fill="#d9a441"/></g><g style="transform:translate(${hilo?0:40}px,${hilo?0:-30}px);transition:transform .15s"><path d="M176 104Q240 70 330 28" fill="none" stroke="#d5d9df" stroke-width="5" stroke-linecap="round"/></g></svg>`};
  const bp=btn("Apoyar la punta",()=>{if(fin)reset();punta=!punta;if(!punta){if(hilo)antes=true;evaluar()}ui()}),bh=btn("Acercar el estaño",()=>{if(fin)reset();hilo=!hilo;ui()});
  const ui=()=>{bp.textContent=punta?"Retirar la punta":"Apoyar la punta";bh.textContent=hilo?"Retirar el estaño":"Acercar el estaño";bp.setAttribute("aria-pressed",punta);bh.setAttribute("aria-pressed",hilo);bp.classList.toggle("pri",punta);bh.classList.toggle("pri",hilo)};
  const reset=()=>{T=25;cant=frio=calor=0;fin=null;antes=false;punta=hilo=false;r.className="fb";r.textContent="";ui()};
  const evaluar=()=>{if(!cant&&!frio)return;fin=calor>2.5?["bad","<b>Te quedaste demasiado.</b> Más de unos segundos a esta temperatura despega el pad y puede dañar el componente. Si no fluye, retirá, dejá enfriar y agregá flux."]:antes?["bad","<b>El hilo quedó pegado.</b> Retiraste la punta con el estaño todavía apoyado. Primero se va el estaño, después el soldador."]:frio>.12?["bad","<b>Soldadura fría.</b> Acercaste el estaño antes de que el metal estuviera caliente: quedó una bola apoyada que no moja."]:cant<.3?["bad","<b>Faltó estaño.</b> No llega a cubrir el pad: se va a fisurar con la primera flexión."]:cant>1?["bad","<b>Sobró estaño.</b> La gota tapa la pata y no deja ver si mojó. Podría tocar al pad vecino."]:["good","<b>Buena unión.</b> Cono cóncavo, moja el pad y la pata, y se ve el contorno del terminal."];r.className="fb "+fin[0];r.innerHTML=fin[1]};
  const n=box(f,rowOf(bp,bh,btn("Empezar otra",reset,"btn q")),r,o,el('<p class="note">Modelo simplificado para practicar el orden y los tiempos: calentar, aportar, retirar el estaño, retirar la punta. El pulso se aprende con una placa de práctica.</p>'));
  Loop.add(n,dt=>{T+=((punta?345:25)-T)*(1-Math.exp(-dt/(punta?.75:1.1)));if(punta&&T>300)calor+=dt;if(!punta)calor=Math.max(0,calor-(fin?0:dt));
    if(hilo&&!fin){if(T>190)cant=Math.min(1.4,cant+dt*.55);else if(T>60||punta)frio=Math.min(.6,frio+dt*.35)}
    if((n.k=(n.k||0)+1)%2===0)pinta();if(n.k%6===1)o.innerHTML=stats([["Pad y pata",Math.round(T)+" °C"],["El estaño",T>190?"funde al tocar las piezas":"todavía no funde (hace falta más de 190 °C)"]])});
  pinta();ui();return n},

biseccion(){
  const E=["Fuente","Oscilador","Filtro","Buffer","VCA","Mezclador","Acople","Amplificador"];let mal,med,fin;const c=el('<div class="bis"></div>'),r=el('<p class="fb" role="status"></p>'),i=el('<p class="readout"></p>');
  const reset=()=>{mal=Math.floor(Math.random()*E.length);med=new Map;fin=false;r.textContent="";r.className="fb";d()};
  const d=()=>{c.innerHTML=E.map((e,k)=>`<div><button type="button" class="et" data-e="${k}" ${fin?"disabled":""}>${e}</button><button type="button" class="pt" data-p="${k}" ${fin||med.has(k)?"disabled":""} aria-label="Medir después de ${e}">${med.has(k)?med.get(k)?`<b class="si">${ICON.ok} hay señal</b>`:`<b class="no">${ICON.x} nada</b>`:"Medir"}</button></div>`).join("");
    const lo=Math.max(-1,...[...med].filter(x=>x[1]).map(x=>x[0])),hi=Math.min(E.length-1,...[...med].filter(x=>!x[1]).map(x=>x[0]));i.innerHTML=fin?"":med.size?`Mediciones: ${med.size}. La falla está entre ${E[lo+1]} y ${E[hi]}${hi===lo+1?". Tocala.":"."}`:"No sale sonido y una de las ocho etapas está rota. Medí a la salida de las que quieras y después tocá la culpable."};
  c.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.p!==undefined){const k=+b.dataset.p;med.set(k,k<mal);d()}
    else{const k=+b.dataset.e,ok=k===mal,seguro=(k===0||med.get(k-1)===true)&&(med.get(k)===false||k===E.length-1);fin=true;d();r.className="fb "+(ok?"good":"bad");r.innerHTML=ok?!seguro?`<b>Acertaste, pero por suerte.</b> Con esas mediciones todavía quedaban otras etapas posibles.`:med.size<=3?`<b>La encontraste con ${med.size} ${med.size===1?"medición":"mediciones"}.</b> Con ocho etapas, partir por la mitad garantiza la respuesta en tres.`:`<b>Era esa.</b> Usaste ${med.size} mediciones; midiendo siempre en el medio alcanzan tres.`:`<b>Era ${E[mal]}.</b> Una etapa es culpable cuando a su entrada hay señal y a su salida no.`}};
  const n=box(i,c,r,rowOf(btn("Otra avería",reset)));reset();return n}
});
