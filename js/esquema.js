"use strict";
/* ============================================================================
   ESQUEMAS VIVOS
   Cada esquema se describe por coordenadas de rejilla; dos terminales en la
   misma coordenada quedan unidos. El motor lo resuelve en cada fotograma:
   color = voltaje del nodo, puntos en movimiento = corriente convencional.
   Elementos:
     ["W",x1,y1,x2,y2]            cable
     ["V",x1,y1,x2,y2,{v|fn,f}]   fuente (x1,y1 es el +)
     ["R"|"C"|"SW"|"LED"|"D",...] dos terminales
     ["POT",x1,y1,x2,y2,{r,pos}]  vertical, cursor 2 unidades a la derecha del centro
     ["NPN",x,y] base (x-2,y) colector (x,y-2) emisor (x,y+2)
     ["OPA",x,y,{inv:"top"}] entradas (x-3,y∓1) salida (x+3,y)
     ["INV",x,y] entrada (x-2,y) salida (x+2,y)   ["G",x,y] masa   ["P",x,y] 3,3 V
     ["T",x,y,"texto",{a}]
   ========================================================================== */
const U=24;
const ENAME={R:"Resistencia",C:"Condensador",LED:"LED",LAMP:"Lamparita",D:"Diodo",V:"Fuente",W:"Cable",SW:"Interruptor",POT:"Potenciómetro",INV:"Inversor Schmitt",NPN:"Transistor NPN",OPA:"Operacional"};
class Esquema{
  /* Un terminal que cae en medio de un cable lo parte en dos: así queda unido eléctricamente */
  static split(d){const pts=[];for(const e of d.els){const t=e[0];if(t==="T")continue;if(typeof e[3]==="number"&&typeof e[4]==="number"){pts.push([e[1],e[2]],[e[3],e[4]]);if(t==="POT"){const x=(e[1]+e[3])/2,y=(e[2]+e[4])/2;pts.push(e[1]===e[3]?[x+2,y]:[x,y+2])}}
      else if(t==="NPN")pts.push([e[1]-2,e[2]],[e[1],e[2]-2],[e[1],e[2]+2]);else if(t==="INV")pts.push([e[1]-2,e[2]],[e[1]+2,e[2]]);else if(t==="OPA")pts.push([e[1]-3,e[2]-1],[e[1]-3,e[2]+1],[e[1]+3,e[2]]);else pts.push([e[1],e[2]])}
    (d.tags||[]).forEach(t=>pts.push([t[0],t[1]]));(d.scope||[]).forEach(t=>pts.push([t[0],t[1]]));
    d.els=d.els.flatMap(e=>{if(e[0]!=="W")return[e];const[,a,b,x,y]=e,L=Math.hypot(x-a,y-b),on=pts.map(([p,q])=>[((p-a)*(x-a)+(q-b)*(y-b))/L/L,Math.abs((p-a)*(y-b)-(q-b)*(x-a))/L,p,q]).filter(([s,h])=>h<1e-6&&s>1e-6&&s<1-1e-6).sort((m,n)=>m[0]-n[0]);
      const P=[[a,b]];for(const o of on){const l=P[P.length-1];if(l[0]!==o[2]||l[1]!==o[3])P.push([o[2],o[3]])}P.push([x,y]);return P.slice(1).map((q,i)=>["W",...P[i],...q])});return d}
  constructor(def){this.d=Esquema.split(def);this.speed=def.speed??1;this.build();this.render()}
  key(x,y){return this.gnds.has(x+","+y)?"gnd":this.pows.has(x+","+y)?"vdd":x+","+y}
  build(){
    const E=this.d.els;this.gnds=new Set;this.pows=new Set;E.forEach(e=>{if(e[0]==="G")this.gnds.add(e[1]+","+e[2]);if(e[0]==="P")this.pows.add(e[1]+","+e[2])});
    this.items=[];const parts=[];let vdd=this.pows.size>0;
    for(const e of E){const t=e[0],K=(x,y)=>this.key(x,y);let p=null,o={};
      if("W V R C SW LED LAMP D POT".split(" ").includes(t)){o=e[5]||{};const n=[K(e[1],e[2]),K(e[3],e[4])];
        if(t==="POT"){const mx=(e[1]+e[3])/2,my=(e[2]+e[4])/2;p={type:"POT",n:[n[0],e[1]===e[3]?K(mx+2,my):K(mx,my+2),n[1]],r:o.r,pos:o.pos??.5}}
        else p={type:t==="LAMP"?"R":t,n,...o};if(t==="LAMP")p.r??=33;if(t==="W")p.r=1e-3;if(t==="V")p.rs=o.rs||(this.d.mag?1e-3:.01);if(t==="SW"){p.on=o.on??true;if(this.d.mag)p.gon=2e3}}
      else if(t==="NPN"){o=e[3]||{};p={type:"NPN",n:[K(e[1]-2,e[2]),K(e[1],e[2]-2),K(e[1],e[2]+2)]}}
      else if(t==="INV"){o=e[3]||{};vdd=true;p={type:"INV",n:[K(e[1]-2,e[2]),K(e[1]+2,e[2]),"vdd","gnd"],...o}}
      else if(t==="OPA"){o=e[3]||{};vdd=true;const a=K(e[1]-3,e[2]-1),b=K(e[1]-3,e[2]+1),top=o.inv==="top";p={type:"OPA",n:[top?b:a,top?a:b,K(e[1]+3,e[2]),"vdd","gnd"]}}
      if(p)parts.push(p);this.items.push({e,t,o,p,id:o.id,off:0})}
    if(vdd)parts.push({type:"V",n:["vdd","gnd"],v:this.d.vdd||3.3,rs:.01});
    // sin símbolo de masa, el polo negativo de la primera fuente sirve de referencia para colorear
    if(!parts.some(p=>p.n.includes("gnd"))){const v=parts.find(p=>p.type==="V");if(v)parts.push({type:"R",n:[v.n[1],"gnd"],r:1})}
    this.parts=parts;this.sim=new Motor.Sim(parts);this.dt=this.d.dt||Math.min(Motor.pickDt(parts),this.speed/60/4);
    this.hist=(this.d.scope||[]).map(()=>[]);this.ht=[]}
  p(id){return this.items.find(i=>i.id===id)?.p}
  i(id){return this.p(id)?.i??0} dv(id){const p=this.p(id);return this.sim.v(p.n[0])-this.sim.v(p.n[1])} vat(x,y){return this.sim.v(this.key(x,y))}
  set(id,k,v){const p=this.p(id);p[k]=v;if(id===undefined)return;this.sim.touch();this.d.onset&&this.d.onset(this,id,k,v)}

  shape({t,e,o}){ // dibujo en coordenadas locales: origen en el terminal 1, eje x hacia el terminal 2
    const S=(d,x="")=>`<path d="${d}" class="sy" ${x}/>`;
    if(t==="NPN"||t==="INV"||t==="OPA"){const x=e[1]*U,y=e[2]*U;
      if(t==="NPN")return`<g transform="translate(${x} ${y})"><circle r="21" cx="-6" class="sy bg"/>${S("M-48 0H-16M-16 -13V13M-16 -6L0 -18V-48M-16 6L0 18V48")}<path d="M-4 17L-12 14L-7 7Z" class="fl"/><text x="-40" y="-7" class="pn">B</text><text x="6" y="-32" class="pn">C</text><text x="6" y="40" class="pn">E</text></g>`;
      if(t==="INV")return`<g transform="translate(${x} ${y})"><path d="M-26 -24V24L20 0Z" class="sy bg"/><circle cx="25" r="5" class="sy bg"/>${S("M-48 0H-26M30 0H48")}${S("M-19 5h7v-10h7M-15 5h-0M-12 5h7v-10","stroke-width=1.4")}</g>`;
      const top=o.inv==="top";return`<g transform="translate(${x} ${y})"><path d="M-40 -42V42L42 0Z" class="sy bg"/>${S("M-72 -24H-40M-72 24H-40M42 0H72")}<text x="-34" y="${top?30:-18}" class="sg">+</text><text x="-34" y="${top?-18:30}" class="sg">−</text></g>`}
    const x=e[1]*U,y=e[2]*U,X=e[3]*U,Y=e[4]*U,L=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x)*180/Math.PI,m=L/2,G=s=>`<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`;
    switch(t){
      case"R":return G(`<rect x="${m-22}" y="-8" width="44" height="16" rx="2" class="sy bg"/>`);
      case"C":return G(`<path d="M${m-5} -15V15M${m+5} -15V15" class="sy pl"/>`);
      case"V":return o.fn||o.f?G(`<circle cx="${m}" r="17" class="sy bg"/>`+S(`M${m} -9q-7 0 0 9q7 9 0 9`)):G(`<path d="M${m-4} -16V16" class="sy"/><path d="M${m+4} -8V8" class="sy" stroke-width="5"/><text transform="translate(${m-14} -12) rotate(${-a})" class="sg" text-anchor="middle">+</text>`);
      case"SW":return G(`<circle cx="${m-18}" r="3" class="fl"/><circle cx="${m+18}" r="3" class="fl"/><path class="sy arm" data-m="${m}" d=""/><rect x="${m-26}" y="-24" width="52" height="36" fill="transparent"/>`);
      case"LAMP":return G(`<circle cx="${m}" r="30" class="glow" opacity="0" fill="#ffd34d"/><circle cx="${m}" r="16" class="sy bg"/>`+S(`M${m-11} -11L${m+11} 11M${m-11} 11L${m+11} -11`));
      case"LED":case"D":return G((t==="LED"?`<circle cx="${m}" r="26" class="glow" opacity="0" fill="${LEDC[o.color||"rojo"]}"/>`:"")+`<path d="M${m-9} -11V11L${m+9} 0Z" class="sy bg"/>`+S(`M${m+9} -11V11`)+(t==="LED"?S(`M${m} -16l7 -8M${m+8} -15l7 -8`,"stroke-width=1.4"):""));
      case"POT":return G(`<rect x="${m-26}" y="-8" width="52" height="16" rx="2" class="sy bg"/><g class="cur" data-m="${m}"></g>`);
    }return""}
  render(){
    const[w,h]=this.d.g,D=this.d;
    this.node=el(`<div class="esq"><svg viewBox="${-U*.6} ${-U*.9} ${w*U+U*1.2} ${h*U+U*1.9}" style="max-width:${Math.max(420,w*U*1.7)}px" role="img" aria-label="${esc(D.alt||"Esquema eléctrico animado")}"></svg><p class="readout" aria-live="off">${D.desc?"Tocá una pieza para ver qué hace.":D.mag==="V"?"Tocá una pieza o un cable para ver su voltaje.":"Tocá un componente o un cable para ver su voltaje y su corriente."}</p><div class="outs"></div></div>`);
    const s=$("svg",this.node);let base="",wires="",dots="",lab="",hit="";
    this.items.forEach((it,k)=>{const{t,e,o}=it;
      if(t==="W"){const d=`M${e[1]*U} ${e[2]*U}L${e[3]*U} ${e[4]*U}`;wires+=`<path data-w="${k}" class="wi" d="${d}"/>`;dots+=`<path data-d="${k}" class="dt" d="${d}"/>`;hit+=`<path data-h="${k}" class="hi" d="${d}"/>`;return}
      if(t==="T"){lab+=`<text x="${e[1]*U}" y="${e[2]*U}" text-anchor="${(e[4]||{}).a||"middle"}" class="lb">${esc(e[3])}</text>`;return}
      if(t==="G"){const x=e[1]*U,y=e[2]*U;base+=`<path class="sy" style="stroke:${vcol(0)}" d="M${x} ${y}v10M${x-13} ${y+10}h26M${x-8} ${y+15}h16M${x-3} ${y+20}h6"/>`;return}
      if(t==="P"){const x=e[1]*U,y=e[2]*U;base+=`<path class="sy" style="stroke:${vcol(3.3)}" d="M${x} ${y}v-10M${x-10} ${y-10}h20"/>`;lab+=`<text x="${x}" y="${y-15}" text-anchor="middle" class="lb">${fmt(D.vdd||3.3,"V")}</text>`;return}
      // Las patas de cada pieza son parte del nodo: se pintan con su voltaje, igual que los cables
      const cu={R:22,C:5,V:o.fn||o.f?17:4,SW:18,LAMP:16,LED:9,D:9,POT:26}[t];
      if(cu){const x=e[1]*U,y=e[2]*U,X=e[3]*U,Y=e[4]*U,L=Math.hypot(X-x,Y-y),q=.5-cu/L,A=(x,y,X,Y,a,b)=>`<path class="wi" data-n="${a},${b}" d="M${x} ${y}L${x+(X-x)*q} ${y+(Y-y)*q}"/>`;wires+=A(x,y,X,Y,e[1],e[2])+A(X,Y,x,y,e[3],e[4])}
      base+=`<g data-p="${k}">${this.shape(it)}</g>`;
      const two=e.length>4&&typeof e[3]==="number"&&typeof e[4]==="number";
      if(two){const mx=(e[1]+e[3])/2*U,my=(e[2]+e[4])/2*U,vert=e[1]===e[3],d=`M${e[1]*U} ${e[2]*U}L${e[3]*U} ${e[4]*U}`;
        dots+=`<path data-d="${k}" class="dt" d="${d}"/>`;hit+=`<path data-h="${k}" class="hi" tabindex="0" role="button" aria-label="${ENAME[t]}${o.l?" "+esc(o.l):""}" d="${d}"/>`;
        if(o.l!=="")lab+=`<text data-l="${k}" x="${vert?mx+(o.ls==="l"?-24:t==="POT"?-16:t==="LED"?34:t==="LAMP"?28:22):mx}" y="${vert?my+(t==="POT"?-14:5):my-22}" text-anchor="${vert?(o.ls==="l"||t==="POT"?"end":"start"):"middle"}" class="lb"></text>`;
        if(t==="POT")dots+=`<path data-d2="${k}" class="dt" d="${vert?`M${mx+2*U} ${my}H${mx+8}`:`M${mx} ${my+2*U}V${my+8}`}"/>`}
      else{hit+=`<circle data-h="${k}" class="hi" tabindex="0" role="button" aria-label="${ENAME[t]}" cx="${e[1]*U}" cy="${e[2]*U}" r="26"/>`;if(o.l)lab+=`<text x="${e[1]*U+(t==="NPN"?26:0)}" y="${e[2]*U+(t==="NPN"?5:-32)}" text-anchor="${t==="NPN"?"start":"middle"}" class="lb">${o.l}</text>`;
        if(t==="NPN"){const x=e[1]*U,y=e[2]*U;dots+=`<path data-d="${k}" class="dt" d="M${x} ${y-48}V${y-18}L${x-16} ${y-6}"/><path data-de="${k}" class="dt" d="M${x-16} ${y+6}L${x} ${y+18}V${y+48}"/><path data-db="${k}" class="dt" d="M${x-48} ${y}H${x-16}"/>`}
        if(t==="INV"){const x=e[1]*U,y=e[2]*U;dots+=`<path data-d="${k}" class="dt" d="M${x+30} ${y}H${x+48}"/>`}if(t==="OPA"){const x=e[1]*U,y=e[2]*U;dots+=`<path data-d="${k}" class="dt" d="M${x+42} ${y}H${x+72}"/>`}}
    });
    // puntos de unión donde confluyen 3 o más extremos
    const cnt={};this.items.forEach(({t,e})=>{if(e.length>4||t==="W")if(typeof e[3]==="number")[[e[1],e[2]],[e[3],e[4]]].forEach(q=>cnt[q]=(cnt[q]||0)+1);
      if(t==="INV")[[e[1]-2,e[2]],[e[1]+2,e[2]]].forEach(q=>cnt[q]=(cnt[q]||0)+1);if(t==="NPN")[[e[1]-2,e[2]],[e[1],e[2]-2],[e[1],e[2]+2]].forEach(q=>cnt[q]=(cnt[q]||0)+1);if(t==="OPA")[[e[1]-3,e[2]-1],[e[1]-3,e[2]+1],[e[1]+3,e[2]]].forEach(q=>cnt[q]=(cnt[q]||0)+1);if(t==="G"||t==="P")cnt[[e[1],e[2]]]=(cnt[[e[1],e[2]]]||0)+1;
      if(t==="POT"){const m=[(e[1]+e[3])/2+2,(e[2]+e[4])/2];cnt[m]=(cnt[m]||0)+1}});
    let jn="";for(const k in cnt)if(cnt[k]>2){const[x,y]=k.split(",");jn+=`<circle data-j="${k}" cx="${x*U}" cy="${y*U}" r="4"/>`}
    const tags=(D.tags||[]).map(([x,y,dx=0,dy=-16],i)=>`<g class="tag" data-t="${i}" transform="translate(${x*U+dx} ${y*U+dy})"><rect x="-31" y="-12" width="62" height="22" rx="11"/><text y="4" text-anchor="middle"></text></g>`).join("");
    s.innerHTML=wires+base+dots+jn+lab+tags+hit;
    this.elec=!!D.elec;s.classList.toggle("elec",this.elec);
    this.W=$$("[data-w]",s);this.Pa=$$("[data-n]",s);this.Dt=$$(".dt",s);this.J=$$("[data-j]",s);this.Tg=$$(".tag",s);this.svg=s;
    s.addEventListener("click",ev=>{const h=ev.target.closest("[data-h]");if(!h)return;const it=this.items[h.dataset.h];
      if(it.t==="SW"){it.p.on=!it.p.on;this.sim.touch();this.paint(0)}this.sel=it;$$(".sel",s).forEach(x=>x.classList.remove("sel"));($(`[data-p="${h.dataset.h}"]`,s)||$(`[data-w="${h.dataset.h}"]`,s))?.classList.add("sel");this.read()});
    s.addEventListener("keydown",ev=>{if((ev.key==="Enter"||ev.key===" ")&&ev.target.closest("[data-h]")){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
    if(D.scope){this.cv=el(`<canvas class="screen" style="height:${D.sh||190}px" role="img" aria-label="Osciloscopio del esquema"></canvas>`);this.node.insertBefore(this.cv,$(".outs",this.node))}
    const ctl=el('<div class="ctl"></div>');(D.sl||[]).forEach(o=>{const p=this.p(o.id);ctl.append(slider({...o,v:o.v??p[o.p]},v=>{o.id2&&(this.p(o.id2)[o.p]=v);this.set(o.id,o.p,v);this.relisten()}))});
    const row=el('<div class="row"></div>');
    (D.btns||[]).forEach(b=>{const x=el(`<button class="btn" type="button">${b.l}</button>`);if(b.hold){const f=v=>()=>{b.hold(this,v);this.sim.touch()};x.onpointerdown=f(true);x.onpointerup=x.onpointerleave=x.onpointercancel=f(false);x.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();f(true)()}};x.onkeyup=f(false)}else x.onclick=()=>{b.f(this);this.sim.touch();this.relisten()};row.append(x)});
    if(D.listen)D.listen.forEach(([x,y,l])=>{const b=listenBtn(l||"Escuchar este nodo",(ctx,out)=>{this.lst=[x,y,b.owner];const L=nodeToLoop(this.parts,this.key(x,y));if(!L){toast("Ese nodo no varía: no hay sonido.");return{}}return playLoop(ctx,out,L)});row.append(b)});
    if(D.sentido)row.append(seg([["0","Corriente convencional"],["1","Electrones"]],this.elec?"1":"0",v=>{this.elec=v==="1";s.classList.toggle("elec",this.elec)},"Qué muestran los puntos"));
    if(D.speeds)row.append(seg(D.speeds.map(([v,l])=>[String(v),l]),String(this.speed),v=>{this.speed=+v;this.hist.forEach(h=>h.length=0);this.ht.length=0;this.dt=D.dt||Math.min(Motor.pickDt(this.parts),this.speed/60/4);this.sim.touch()},"Velocidad de la simulación"));
    if(ctl.children.length)this.node.append(ctl);if(row.children.length)this.node.append(row);
    if(D.warm)this.sim.run(D.warm,this.dt);
    // La pantalla arranca llena: no hay que esperar a que la señal la recorra
    if(D.scope&&this.parts.some(p=>p.fn||p.type==="INV")){const n=Math.min(12000,Math.round((D.span||.01)*1.05/this.dt)),k=Math.max(1,Math.floor(n/500));for(let i=0;i<n;i++){this.sim.step(this.dt);if(i%k===0)this.record()}}
    Loop.add(this.node,dt=>this.frame(dt));requestAnimationFrame(()=>this.paint(0))}
  relisten(){if(this.lst&&Snd.is(this.lst[2])){clearTimeout(this.rl);this.rl=setTimeout(()=>{if(!Snd.is(this.lst[2]))return;const[x,y,o]=this.lst;Snd.play(o,(c,out)=>{const L=nodeToLoop(this.parts,this.key(x,y));return L?playLoop(c,out,L):{}})},120)}}
  record(){this.ht.push(this.sim.t);this.d.scope.forEach((q,j)=>this.hist[j].push(this.sim.v(this.key(q[0],q[1]))))}
  frame(rdt){
    if(document.hidden)return;let n=clamp(Math.round(rdt*this.speed/this.dt),1,this.sim.nonlinear?260:900);const S=this.d.scope;
    for(let k=0;k<n;k++){this.sim.step(this.dt);if(S&&(k%Math.max(1,Math.floor(n/30))===0))this.record()}
    if(S){const span=this.d.span||.01,cut=this.sim.t-span*1.05;let c=0;while(this.ht[c]<cut)c++;if(c){this.ht.splice(0,c);this.hist.forEach(h=>h.splice(0,c))}
      screen(this.cv,{t0:this.sim.t-span,t1:this.sim.t,live:1,lo:this.d.lo??-.2,hi:this.d.hi??3.5,ticks:this.d.ticks,marks:this.d.marks,traces:S.map((q,j)=>({ts:this.ht,vs:this.hist[j],name:q[2],color:q[3]}))})}
    this.paint(rdt)}
  paint(rdt){
    const lo=this.d.vlo??0,hi=this.d.vhi??this.d.vdd??3.3,V=(x,y)=>this.vat(x,y),still=calm();
    for(const w of this.W){const e=this.items[w.dataset.w].e;w.style.stroke=this.d.mono?"var(--ink)":vcol(V(e[1],e[2]),lo,hi)}
    for(const w of this.Pa){const[x,y]=w.dataset.n.split(",");w.style.stroke=this.d.mono?"var(--ink)":vcol(V(x,y),lo,hi)}
    for(const j of this.J){const[x,y]=j.dataset.j.split(",");j.style.fill=this.d.mono?"var(--ink)":vcol(V(x,y),lo,hi)}
    for(const d of this.Dt){const k=d.dataset.d??d.dataset.d2??d.dataset.de??d.dataset.db,it=this.items[k],p=it.p;let i=p.i;
      if(d.dataset.d2!==undefined)i=-(p.i-p.i2)*1;else if(d.dataset.de!==undefined)i=p.ic+p.ib;else if(d.dataset.db!==undefined)i=p.ib;else if(p.type==="V")i=-p.i;
      const v=ivel(this.elec?-i:i);d.style.opacity=v?1:0;if(v&&!still){const ky="o"+[...Object.keys(d.dataset)][0];it[ky]=((it[ky]||0)-v*rdt)%16;d.style.strokeDashoffset=it[ky]}}
    this.items.forEach((it,k)=>{
      if(it.t==="SW"){const a=$(`[data-p="${k}"] .arm`,this.svg),m=+a.dataset.m;a.setAttribute("d",it.p.on?`M${m-18} 0L${m+18} 0`:`M${m-18} 0L${m+13} -18`)}
      if(it.t==="LED"){const g=$(`[data-p="${k}"] .glow`,this.svg);g.style.opacity=clamp(Math.sqrt(Math.max(0,it.p.i)/.012),0,.85)}
      if(it.t==="LAMP"){const p=it.p;$(`[data-p="${k}"] .glow`,this.svg).style.opacity=clamp(Math.sqrt(p.i*p.i*p.r/.4),0,.9)}
      if(it.t==="POT"){const g=$(`[data-p="${k}"] .cur`,this.svg),m=+g.dataset.m,x=m-24+48*it.p.pos;const vert=it.e[1]===it.e[3]||it.e[1]>it.e[3];g.innerHTML=`<path class="sy" d="M${x} ${vert?-9:9}L${x-5} ${vert?-17:17}M${x} ${vert?-9:9}L${x+5} ${vert?-17:17}M${x} ${vert?-9:9}V${vert?-22:22}H${m}V${vert?-48:48}"/>`}
      const l=$(`[data-l="${k}"]`,this.svg);if(l){const o=it.o,p=it.p,val=it.t==="R"||it.t==="POT"?fmt(p.r,"Ω"):it.t==="C"?fmt(p.c,"F"):it.t==="V"&&!p.fn?fmt(p.v,"V"):"";const tx=o.l?(o.l+(o.nv?"":val?" "+val:"")):val;if(l.textContent!==tx)l.textContent=tx}});
    this.Tg.forEach((g,i)=>{const[x,y]=this.d.tags[i],v=V(x,y),t=$("text",g);t.textContent=(Math.abs(v)<.005?0:v).toLocaleString("es",{minimumFractionDigits:2,maximumFractionDigits:2}).replace("-","−")+" V";$("rect",g).style.fill=vcol(v,lo,hi)});
    if(this.sel)this.read();
    this.tk=(this.tk||0)+1;if(this.d.out&&this.tk%6===1){const h=stats(this.d.out(this));if(h!==this.lo)$(".outs",this.node).innerHTML=this.lo=h}}
  read(){const it=this.sel,p=it.p,r=$(".readout",this.node);if(!p)return;const N=ENAME;
    const f=(v,u)=>Math.abs(v)<1e-7?"0 "+u:fmt(v,u),D=this.d;
    // En los primeros temas se muestra solo lo que ya se explicó
    if(D.desc){r.innerHTML=`<b>${N[it.t]}</b>: ${D.desc[it.t]}`;return}
    if(D.mag==="V"){r.innerHTML=it.t==="W"?`<b>Cable</b>: todo él está a ${f(this.sim.v(p.n[0]),"V")}. Entre sus dos puntas hay 0 V.`:`<b>${N[it.t]}</b>: ${f(Math.abs(this.sim.v(p.n[0])-this.sim.v(p.n[1])),"V")} entre sus dos extremos.`;return}
    if(D.mag==="VA"){const d=Math.abs(this.sim.v(p.n[0])-this.sim.v(p.n[1]));r.innerHTML=it.t==="W"?`<b>Cable</b>: está a ${f(this.sim.v(p.n[0]),"V")} y por él pasan ${f(Math.abs(p.i),"A")}.`:`<b>${N[it.t]}</b>: ${f(d,"V")} entre sus extremos y pasan ${f(Math.abs(p.i),"A")}.`;return}
    if(it.t==="W")r.innerHTML=`<b>Cable</b>: todo él está a ${f(this.sim.v(p.n[0]),"V")} respecto de GND y lo atraviesan ${f(Math.abs(p.i),"A")}.`;
    else if(it.t==="INV")r.innerHTML=`<b>Inversor</b>: entrada ${f(this.sim.v(p.n[0]),"V")}, salida ${f(this.sim.v(p.n[1]),"V")} (${p.st?"alta":"baja"}), entrega ${f(p.i,"A")}.`;
    else if(it.t==="NPN")r.innerHTML=`<b>Transistor</b>: base ${f(p.ib,"A")}, colector ${f(p.ic,"A")}, Vbe ${f(p.vbe,"V")}.`;
    else if(it.t==="OPA")r.innerHTML=`<b>Operacional</b>: + ${f(this.sim.v(p.n[0]),"V")}, − ${f(this.sim.v(p.n[1]),"V")}, salida ${f(this.sim.v(p.n[2]),"V")}${p.sat?" (saturado)":""}.`;
    else{const d=this.sim.v(p.n[0])-this.sim.v(p.n[1]);r.innerHTML=`<b>${N[it.t]}</b>: ${f(Math.abs(d),"V")} entre sus extremos, ${f(Math.abs(p.i),"A")} de corriente, ${f(Math.abs(d*p.i),"W")}.`}}
}
const LEDC={rojo:"#ff4b3a",amarillo:"#ffc21f",verde:"#38d66b",azul:"#3f8cff",blanco:"#fff"};
