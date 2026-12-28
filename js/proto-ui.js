"use strict";
/* ============================================================================
   PROTOBOARD INTERACTIVA: dibujo, colocación, instrumentos y guía de montaje
   ========================================================================== */
const{ProtoModel,KINDS,pinsOf,strip}=Proto;
const PX=c=>40+(c-1)*20, ROWY={"T+":20,"T-":40,A:78,B:98,C:118,D:138,E:158,F:218,G:238,H:258,I:278,J:298,"B+":336,"B-":356};
const pos=h=>[PX(Proto.col(h)),ROWY[Proto.row(h)]];
const near=(x,y)=>{let b=null,m=14*14;const c=Math.round((x-40)/20)+1;if(c<1||c>30)return null;for(const r in ROWY){const d=(x-PX(c))**2+(y-ROWY[r])**2;if(d<m){m=d;b=r+c}}return b};
const WCOL={rojo:"#d63b32",azul:"#2d6fdc",amarillo:"#d9a213",verde:"#2f9b56",naranja:"#e47a24",violeta:"#8a55c4",gris:"#7d8590"};

/* Dibujo realista de cada componente */
function drawPart(p,live={}){
  const P=pinsOf(p).map(pos),[a,b]=P;let s="";
  const two=()=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;return[L,x=>`<g transform="translate(${a}) rotate(${g})">${x}</g>`]};
  switch(p.k){
    case"wire":{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),k=Math.min(26,L*.16);const d=`M${a}Q${(a[0]+b[0])/2+(-dy/L)*k} ${(a[1]+b[1])/2+(dx/L)*k} ${b}`;s=`<path d="${d}" class="wsh"/><path d="${d}" class="wire" stroke="${WCOL[p.col]||WCOL.gris}"/><path d="${d}" class="flow" data-f="0"/><circle cx="${a[0]}" cy="${a[1]}" r="3.4" fill="#2a2d33"/><circle cx="${b[0]}" cy="${b[1]}" r="3.4" fill="#2a2d33"/>`;break}
    case"res":{const[L,g]=two(),w=Math.min(40,Math.max(16,L-10)),x=(L-w)/2,[d1,d2,e]=bandsOf(p.v);const bs=[d1,d2,e<0?null:e].map((q,i)=>`<rect x="${x+w*(.17+i*.18)}" y="-6.5" width="${w*.09}" height="13" fill="${q===null?"#c9a227":BANDS[q]}"/>`).join("")+`<rect x="${x+w*.8}" y="-6.5" width="${w*.08}" height="13" fill="#c9a227"/>`;s=g(`<path d="M0 0H${L}" class="lead"/><rect x="${x}" y="-6.5" width="${w}" height="13" rx="5" fill="#dcc08d" stroke="#9c7f4c"/>${bs}<path d="M0 0H${L}" class="flow" data-f="0"/>`);break}
    case"cap":{const[L,g]=two();s=g(`<path d="M0 0H${L}" class="lead"/><ellipse cx="${L/2}" rx="${Math.min(11,L*.42)}" ry="9" fill="#d98a35" stroke="#935715"/><path d="M0 0H${L}" class="flow" data-f="0"/>`);break}
    case"ecap":{const[L,g]=two(),m=L/2;s=g(`<path d="M0 0H${L}" class="lead"/><circle cx="${m}" r="13" fill="#24324d" stroke="#131b2b"/><path d="M${m+6} -11.5A13 13 0 0 1 ${m+6} 11.5Z" fill="#cdd5e2"/><path d="M${m+7} -3v6" stroke="#24324d" stroke-width="2"/><path d="M0 0H${L}" class="flow" data-f="0"/>`);break}
    case"led":{const[L,g]=two(),m=L/2,c=LEDC[p.col||"rojo"];s=g(`<path d="M0 0H${L}" class="lead"/><circle class="glow" cx="${m}" r="24" fill="${c}" opacity="0"/><path d="M${m+8} -8.5A11 11 0 1 0 ${m+8} 8.5Z" fill="${c}" fill-opacity=".62" stroke="${c}" stroke-width="1.5"/><path d="M0 0H${L}" class="flow" data-f="0"/>`)+`<text x="${a[0]}" y="${a[1]-9}" class="pin">A</text><text x="${b[0]}" y="${b[1]-9}" class="pin">K</text>`;break}
    case"dio":{const[L,g]=two(),m=L/2;s=g(`<path d="M0 0H${L}" class="lead"/><rect x="${m-9}" y="-4.5" width="18" height="9" rx="3" fill="#d6673f" stroke="#8b3c1f"/><path d="M${m+5} -4.5v9" stroke="#17181b" stroke-width="3"/><path d="M0 0H${L}" class="flow" data-f="0"/>`);break}
    case"btn":{const[x,y]=P[0];s=`<rect x="${x-6}" y="${y+4}" width="52" height="52" rx="5" fill="#33373f" stroke="#17191d"/><circle cx="${x+20}" cy="${y+30}" r="14" fill="${p.on?"#7d8590":"#b8bec8"}" stroke="#17191d"/>`+P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" class="leg"/>`).join("");break}
    case"pot":{const[x,y]=P[0],u=y<190?-1:1,cy=y+u*26,an=-135+270*(p.pos??.5),rad=an*Math.PI/180;s=`<rect x="${x-4}" y="${Math.min(y+u*7,y+u*49)}" width="88" height="42" rx="6" fill="#2b62b8" stroke="#173a73"/><circle cx="${x+40}" cy="${cy+u*2}" r="17" fill="#e8ebf0" stroke="#173a73"/><path d="M${x+40} ${cy+u*2}l${Math.sin(rad)*14} ${-Math.cos(rad)*14}" stroke="#d63b32" stroke-width="3" stroke-linecap="round"/>`+P.map((q,i)=>`<path d="M${q[0]} ${q[1]}v${u*9}" class="lead"/><text x="${q[0]}" y="${q[1]-u*(u<0?0:0)+(u<0?16:-8)}" class="pin">${i+1}</text>`).join("");break}
    case"npn":{const[x,y]=P[0],u=y<190?-1:1;s=P.map(q=>`<path d="M${q[0]} ${q[1]}v${u*12}" class="lead"/>`).join("")+`<path d="M${x-4} ${y+u*10}h48v${u*8}q-24 ${u*24} -48 0z" fill="#26292f" stroke="#0e0f12"/>`+P.map((q,i)=>`<text x="${q[0]}" y="${q[1]+(u<0?16:-8)}" class="pin">${"CBE"[i]}</text>`).join("");break}
    case"hc14":case"opa":{const n=p.k==="hc14"?7:4,[x,y]=P[0],w=(n-1)*20;s=P.map((q,i)=>`<rect x="${q[0]-3.5}" y="${i<n?q[1]-13:q[1]}" width="7" height="13" fill="#b6bcc6"/>`).join("")+`<rect x="${x-9}" y="${y-50}" width="${w+18}" height="40" rx="3" fill="#23262c" stroke="#0e0f12"/><path d="M${x-9} ${y-37}a7 7 0 0 1 0 14" fill="#3b4049"/><text x="${x+w/2}" y="${y-26}" text-anchor="middle" fill="#e9ecf1" font-size="13">${KINDS[p.k].name}</text>`+P.map((q,i)=>`<text x="${q[0]}" y="${i<n?q[1]+14:q[1]-8}" class="pin">${i+1}</text>`).join("");break}
  }
  if(live.vals&&["res","cap","ecap","pot"].includes(p.k)){
    const tx=fmt(p.v||1e4,KINDS[p.k].unit).replace(" ","\u2009");
    if(p.k==="pot"){const up=a[1]<190;s+=`<text x="${a[0]+40}" y="${a[1]+(up?-52:61)}" class="val">${tx}</text>`}
    else{let g=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(g>90||g<=-90)g+=180;s+=`<text transform="translate(${(a[0]+b[0])/2} ${(a[1]+b[1])/2}) rotate(${g})" y="${p.k==="ecap"?-16:-10}" class="val">${tx}</text>`}
  }
  return s}

/* Montaje terminado de una práctica, sin pasar por la interfaz */
function refParts(L){
  const m=new ProtoModel(structuredClone(L.start||[]));
  if(L.fault||L.reto)return m.parts;
  for(const st of L.steps){st.edit?.(m);for(const p of st.sol||[])m.add(structuredClone(p))}
  return m.parts}
/* Miniatura estática de la placa */
const boardThumb=parts=>`<svg class="thumb" viewBox="0 0 660 376" aria-hidden="true"><defs><pattern id="agujeros" width="20" height="20" patternUnits="userSpaceOnUse" x="30" y="68"><rect x="7" y="7" width="6" height="6" rx="1.5"/></pattern></defs><rect width="660" height="376" class="brd"/><rect x="8" y="182" width="644" height="12" class="rav"/><path d="M34 9H626M34 325H626" class="rl r"/><path d="M34 51H626M34 367H626" class="rl b"/>${[[10,40],[68,100],[208,100],[326,40]].map(([y,h])=>`<rect x="30" y="${y}" width="600" height="${h}" fill="url(#agujeros)" ${h===40?'transform="translate(0 0)"':""}/>`).join("")}${[...parts].sort((a,b)=>(a.k==="wire")-(b.k==="wire")).map(p=>drawPart(p)).join("")}</svg>`;
/* Lista de materiales: [cantidad, nombre] */
function bom(parts){
  const M=new Map();
  for(const p of parts){const k=p.k==="wire"?"Cable":Proto.label(p);M.set(k,(M.get(k)||0)+1)}
  return[...M].sort((a,b)=>(a[0]==="Cable")-(b[0]==="Cable")).map(([k,n])=>[n,k])}

const MODES={V:"Voltaje",A:"Corriente","Ω":"Resistencia",C:"Continuidad",Hz:"Frecuencia"};
class Board{
  /* o: {lab, parts(kinds permitidos), saved, onsave} */
  constructor(o={}){
    this.o=o;this.lab=o.lab||null;const L=this.lab;
    this.m=new ProtoModel(structuredClone(o.saved?.parts||L?.start||[]));this.m.supply.on=o.saved?.power??true;
    this.kinds=L?.parts||Object.keys(KINDS);this.view={volt:!L?.fault,flow:!L?.fault,vals:true,strips:L?.strips??false};this.speed=1;
    this.undoS=[];this.redoS=[];this.stepI=0;this.historySteps=new Set(o.saved?.history||[]);this.meter=null;this.scope=null;this.acc={t:0};this.vavg={};this.iavg=new Map;
    this.node=el(`<div class="lab"><div class="lab-main"><div class="lab-bar"></div><div class="pal" role="toolbar" aria-label="Componentes"></div><div class="bwrap"><svg class="bsvg" viewBox="0 0 660 376" tabindex="0" role="application" aria-label="Protoboard. Flechas para mover el cursor, Intro para elegir un agujero."></svg></div><p class="bstat" aria-live="polite"></p><div class="insp"></div><div class="diag"></div></div><div class="lab-side"></div></div>`);
    this.svg=$(".bsvg",this.node);
    this.brief=el('<div class="brief" role="status"></div>');
    if(L)$(".lab-main",this.node).prepend(this.brief);this.drawBase();this.bar();this.palette();this.bind();this.tools();this.stat();this.paintStatic();
    if(L?.meter)this.openMeter(L.meter);if(L?.scope)this.openScope(L.scope);
    this.side();this.changed(true);Loop.add(this.node,dt=>this.frame(dt));
  }
  tools(){
    const wrap=$(".bwrap",this.node),fit=matchMedia("(min-width:900px)").matches;
    this.svg.style.minWidth=fit?"0px":"660px";
    const tools=el(`<div class="board-tools">
      <label>Zoom <select aria-label="Zoom de la placa"><option value="0" ${fit?"selected":""}>Ajustar</option><option value="660" ${fit?"":"selected"}>100 %</option><option value="990">150 %</option><option value="1320">200 %</option></select></label>
      <form><label>Ir a <input maxlength="4" placeholder="F5" aria-label="Agujero, por ejemplo F5 o T+3"></label>
      <button class="btn" type="submit">Localizar</button></form>
      <button class="btn q" type="button" data-cancel>Cancelar</button>
    </div>`);
    $(".bstat",this.node).after(tools);
    $("select",tools).onchange=e=>{this.svg.style.minWidth=e.target.value+"px";this.center(this.kc||"E15")};
    $("form",tools).onsubmit=e=>{
      e.preventDefault();
      const h=$("input",tools).value.trim().toUpperCase();
      if(!Proto.valid(h)||!ROWY[Proto.row(h)]||h!==Proto.row(h)+Proto.col(h)){
        this.stat("Usá una fila de A a J y una columna de 1 a 30. Para los carriles, probá T+5 arriba o B-5 abajo.");
        return;
      }
      this.kc=this.hov=h;this.paintNet();this.center(h);
      this.svg.focus({preventScroll:true});
      this.stat(this.describe(h)+(this.tool||this.arm?" Presioná Intro para colocar.":""));
    };
    $("[data-cancel]",tools).onclick=()=>{this.pick(null);this.hov=null;this.paintNet()};
    this.svg.onfocus=()=>{this.kc??="C5";this.hov=this.kc;this.paintNet();this.stat(this.describe(this.kc))};
  }
  center(h){
    const wrap=this.svg.parentElement;
    wrap.scrollLeft=pos(h)[0]*this.svg.clientWidth/660-wrap.clientWidth/2;
  }
  markedHoles(step){
    if(!step)return [];
    const {sol=[],scope={},meter={}}=step;
    return [...new Set([...sol.flatMap(pinsOf),scope.a,scope.b,meter.red,meter.black].filter(Boolean))];
  }
  drawBase(){
    let s=`<rect x="1" y="1" width="658" height="374" rx="10" class="brd"/><rect x="8" y="182" width="644" height="12" rx="3" class="rav"/>`;
    s+=[["T+",9,"r"],["T-",51,"b"],["B+",325,"r"],["B-",367,"b"]].map(([r,y,c])=>`<path d="M34 ${y}H626" class="rl ${c}"/><text x="17" y="${ROWY[r]+5}" class="rt ${c}">${r[1]==="+"?"+":"−"}</text><text x="643" y="${ROWY[r]+5}" class="rt ${c}">${r[1]==="+"?"+":"−"}</text>`).join("");
    for(const r of"ABCDEFGHIJ")s+=`<text x="17" y="${ROWY[r]+4}" class="co">${r}</text><text x="643" y="${ROWY[r]+4}" class="co">${r}</text>`;
    for(let c=1;c<=30;c++)if(c===1||c%5===0)s+=`<text x="${PX(c)}" y="66" class="co">${c}</text><text x="${PX(c)}" y="316" class="co">${c}</text>`;
    s+='<g class="strips"></g><g class="holes">';for(const r in ROWY)for(let c=1;c<=30;c++)s+=`<rect x="${PX(c)-3.6}" y="${ROWY[r]-3.6}" width="7.2" height="7.2" rx="1.6"/>`;
    s+='</g><g class="netg"></g><g class="partsg"></g><g class="probeg"></g><g class="vg"></g><g class="targets"></g><g class="ug"></g>';this.svg.innerHTML=s;
    this.g=Object.fromEntries(["strips","netg","partsg","probeg","vg","ug"].map(k=>[k,$("."+k,this.svg)]))}
  bar(){const b=$(".lab-bar",this.node);const ck=(v,l)=>`<label><input type="checkbox" data-v="${v}" ${this.view[v]?"checked":""}> ${l}</label>`;
    b.innerHTML=`<button class="btn psw" type="button" data-a="pow"></button><span class="sp"></span>
    <button class="btn q" type="button" data-a="undo" title="Deshacer (Ctrl+Z)">Deshacer</button><button class="btn q" type="button" data-a="redo" title="Rehacer (Ctrl+Mayús+Z)">Rehacer</button><button class="btn q" type="button" data-a="clear">Vaciar</button>
    <div class="tg" role="group" aria-label="Qué mostrar en la placa">${ck("volt","Voltajes")}${ck("flow","Corriente")}${ck("vals","Valores")}${ck("strips","Contactos internos")}</div>`;
    b.onclick=e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(a==="pow"){this.m.supply.on=!this.m.supply.on;this.trip=false;this.changed()}if(a==="undo")this.undo();if(a==="redo")this.redo();if(a==="clear"){this.push();this.pick(null);this.historySteps.clear();this.m.parts=structuredClone(this.lab?.start||[]).map((p,i)=>({id:"s"+i,...p}));this.changed()}};
    b.onchange=e=>{const v=e.target.dataset.v;if(v){this.view[v]=e.target.checked;v==="vals"?this.paintParts():this.paintStatic()}}}
  palette(){const n=$(".pal",this.node);const icon=k=>{const P={wire:[["H3","H5"],"verde"],res:[["H1","H4"]],cap:[["H1","H3"]],ecap:[["H1","H3"]],led:[["H1","H3"]],dio:[["H1","H3"]]}[k];return P?`<svg viewBox="${P[1]?70:30} 243 ${k==="res"?80:60} 30">${drawPart({k,h:P[0],v:330,col:P[1]}).replace(/<text.*?<\/text>/g,"")}</svg>`:k==="btn"?'<svg viewBox="30 160 60 56">'+drawPart({k,h:["E1"]})+"</svg>":k==="pot"?'<svg viewBox="30 212 100 60">'+drawPart({k,h:["F1"]}).replace(/<text.*?<\/text>/g,"")+"</svg>":k==="npn"?'<svg viewBox="30 215 60 42">'+drawPart({k,h:["F1"]}).replace(/<text.*?<\/text>/g,"")+"</svg>":`<svg viewBox="28 ${152} ${k==="hc14"?144:84} 72">${drawPart({k,h:["F1"]}).replace(/<text class.*?<\/text>/g,"")}</svg>`};
    n.innerHTML=this.kinds.map(k=>`<button type="button" class="pk" data-k="${k}" aria-pressed="false" title="${KINDS[k].name}">${icon(k)}<span>${KINDS[k].name}</span></button>`).join("");
    n.onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;this.pick(this.tool?.k===b.dataset.k?null:b.dataset.k)}}
  pick(k){this.arm=null;this.tool=k?{k,v:this.last?.[k]??KINDS[k].def,col:k==="led"?"rojo":undefined}:null;this.pend=null;this.sel=null;$$(".pk",this.node).forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));this.g.ug.innerHTML="";this.inspect();
    this.stat(!k?"":KINDS[k].two?`${KINDS[k].name}: tocá el agujero ${KINDS[k].pn?"de su "+KINDS[k].pn[0]:"del primer extremo"}.`:KINDS[k].anchor?`${KINDS[k].name}: tocá el agujero de la fila F donde irá su extremo izquierdo${k==="btn"?"":" (pata 1)"}.`:`${KINDS[k].name}: tocá el agujero de su pata izquierda (${KINDS[k].pn[0]}).`)}
  stat(t){$(".bstat",this.node).textContent=t||"Elegí un componente y tocá los agujeros. Tocá un componente colocado para editarlo o arrastralo para moverlo."}
  pt(e){const r=this.svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*660,(e.clientY-r.top)/r.height*376]}
  bind(){const s=this.svg;
    s.onpointerdown=e=>{const[x,y]=this.pt(e),h=near(x,y);const pr=e.target.closest("[data-pr]");
      if(pr&&!this.arm&&!this.tool){this.drag={probe:pr.dataset.pr};s.setPointerCapture(e.pointerId);e.preventDefault();return}
      if(this.tool||this.arm){if(h){this.clickHole(h);this.drag={from:h,tool:1};}return}
      const pe=e.target.closest("[data-part]");
      if(pe){const p=this.m.parts.find(q=>q.id===pe.dataset.part);if(!p)return;const pins=pinsOf(p);
        this.sel=p;this.inspect();this.paintParts();if(p.k==="btn"&&!e.shiftKey){p.on=true;this.rebuild();this.paintParts();this.held=p;this.check()}
        const i=KINDS[p.k].two?(h&&pins.indexOf(h)>=0?pins.indexOf(h):-1):-1;this.drag={part:p,pin:i,x,y,h0:p.h.slice(),near:h||pins[0]};if(e.pointerType!=="touch"||i>=0)s.setPointerCapture(e.pointerId);return}
      if(this.sel){this.sel=null;this.inspect();this.paintParts()}
      if(h){this.hov=this.kc=h;this.paintNet();this.stat(this.describe(h))}};
    s.onpointermove=e=>{const[x,y]=this.pt(e),h=near(x,y);if(h!==this.hov){this.hov=h;this.paintNet();if(h&&!this.tool&&!this.drag)this.stat(this.describe(h))}
      const d=this.drag;
      if(this.pend&&this.tool){const a=pos(this.pend),b=h?pos(h):[x,y];this.g.ug.innerHTML=`<circle cx="${a[0]}" cy="${a[1]}" r="7" class="pend"/><path d="M${a}L${b}" class="rub"/>`}
      else if(this.tool&&h&&!KINDS[this.tool.k].two){const pn=KINDS[this.tool.k].pins(this.anchor(h)),bad=this.m.canPlace({k:this.tool.k,h:[this.anchor(h)]});this.g.ug.innerHTML=pn.filter(Proto.valid).map(q=>`<circle cx="${pos(q)[0]}" cy="${pos(q)[1]}" r="6" class="${bad?"badp":"pend"}"/>`).join("")}
      if(!d)return;if(d.probe&&h){const t=this.scope&&["a","b"].includes(d.probe)?this.scope:this.meter;if(t[d.probe]!==h){t[d.probe]=h;this.probesChanged()}}
      else if(d.part&&h&&(Math.hypot(x-d.x,y-d.y)>9||d.moved)){d.moved=true;const p=d.part,old=p.h;let nh;
        if(d.pin>=0){nh=p.h.slice();nh[d.pin]=h}
        else{const dc=Proto.col(h)-Proto.col(d.near),rows=Object.keys(ROWY),dr=rows.indexOf(Proto.row(h))-rows.indexOf(Proto.row(d.near));nh=d.h0.map(q=>{const r=KINDS[p.k].anchor?Proto.row(q):rows[rows.indexOf(Proto.row(q))+dr];return r+(Proto.col(q)+dc)});if(nh.some(q=>!Proto.valid(q)))return}
        if(nh.join()===old.join())return;p.h=nh;if(this.m.canPlace(p,p))p.h=old;else{this.rebuild();this.paintParts()}}};
    const up=e=>{const d=this.drag;this.drag=null;if(this.held){this.held.on=false;this.held=null;this.rebuild();this.paintParts()}
      if(!d)return;if(d.tool&&this.pend&&e.type==="pointerup"){const[x,y]=this.pt(e),h=near(x,y);if(h&&h!==d.from)this.clickHole(h)}
      if(d.moved){const p=d.part,n=p.h;p.h=d.h0;this.push();p.h=n;this.changed()}};
    s.onpointerup=up;s.onpointercancel=up;s.onpointerleave=e=>{if(e.pointerType!=="touch")this.hov=null;this.paintNet();if(!this.pend)this.g.ug.innerHTML=""};
    s.onkeydown=e=>{const R=Object.keys(ROWY);let h=this.kc||"C5",r=R.indexOf(Proto.row(h)),c=Proto.col(h);const k=e.key;
      if(k==="Escape"){this.pick(null);return}if((k==="Delete"||k==="Backspace")&&this.sel){this.del();return}
      if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==="z"){e.preventDefault();e.shiftKey?this.redo():this.undo();return}
      if(k==="ArrowRight")c++;else if(k==="ArrowLeft")c--;else if(k==="ArrowUp")r--;else if(k==="ArrowDown")r++;else if(k==="Enter"||k===" "){e.preventDefault();if(this.tool||this.arm)this.clickHole(h);else{this.sel=this.m.occupied().get(h)||null;this.inspect();this.paintParts()}return}else return;
      e.preventDefault();e.stopPropagation();h=R[clamp(r,0,R.length-1)]+clamp(c,1,30);this.kc=h;this.hov=h;this.paintNet(true);this.center(h);this.stat(this.describe(h))}}
  anchor(h){return KINDS[this.tool.k].anchor?"F"+Proto.col(h):h}
  describe(h){const s=strip(h),v=this.vavg[s==="T-"?"gnd":s],u=this.m.occupied().get(h);return`${h}: ${s[0]==="t"?"tira A–E de la columna "+s.slice(1):s[0]==="b"?"tira F–J de la columna "+s.slice(1):"carril "+(s[1]==="+"?"+ ":"− ")+(s[0]==="T"?"superior":"inferior")}${v!==undefined||s==="T-"?`, ${fmt(v||0,"V")}`:""}${u?`, ocupado por ${Proto.label(u)}`:", libre"}.`}
  clickHole(h){
    if(this.arm){const[t,k]=this.arm;(t==="m"?this.meter:this.scope)[k]=h;this.arm=null;this.probesChanged();this.stat(this.describe(h));return}
    const t=this.tool;if(!t)return;
    if(!KINDS[t.k].two){this.place({k:t.k,h:[this.anchor(h)],v:t.v});return}
    if(!this.pend){const u=this.m.occupied().get(h);if(u){this.stat(`${h} está ocupado por ${Proto.label(u)}. Usá otro agujero de la misma tira: eléctricamente es igual.`);return}
      this.pend=h;const a=pos(h);this.g.ug.innerHTML=`<circle cx="${a[0]}" cy="${a[1]}" r="7" class="pend"/>`;this.stat(`${h} elegido. Ahora tocá el agujero ${KINDS[t.k].pn?"de su "+KINDS[t.k].pn[1]:"del otro extremo"}.`);return}
    if(this.pend===h){this.pend=null;this.g.ug.innerHTML="";this.stat("Cancelado.");return}
    this.place({k:t.k,h:[this.pend,h],v:t.v,col:t.col})}
  place(p){const e=this.m.canPlace(p);if(e){this.stat(e);this.pend=null;this.g.ug.innerHTML="";return}
    this.push();if(p.k==="wire"){const n=this.m.nets(),z=p.h.map(h=>n(strip(h))),P=n("T+"),G=n("T-");p.col=z.includes(P)&&!z.includes(G)?"rojo":z.includes(G)&&!z.includes(P)?"azul":["amarillo","verde","naranja","violeta"][this.m.parts.length%4]}
    this.m.add(p);this.pend=null;this.g.ug.innerHTML="";if(p.k!=="wire"){this.pick(null);this.sel=p;this.inspect()}else this.stat("Cable colocado. Podés seguir poniendo cables o elegir otro componente.");this.changed()}
  del(){this.push();this.m.remove(this.sel);this.sel=null;this.inspect();this.changed()}
  snapshot(){
    const m=this.meter,s=this.scope;
    return JSON.stringify({parts:this.m.parts,power:this.m.supply.on,history:[...this.historySteps],
      meter:m&&{red:m.red,black:m.black,mode:m.mode},scope:s&&{a:s.a,b:s.b,tdiv:s.tdiv,vdiv:s.vdiv,ac:s.ac,trig:s.trig}});
  }
  restore(data){
    const state=JSON.parse(data);
    this.pick(null);
    this.m.parts=state.parts;this.m.supply.on=state.power;this.trip=this.fuse=false;
    this.historySteps=new Set(state.history);
    this.meter=state.meter&&{...state.meter,ema:null};
    this.scope=state.scope&&{...state.scope,ts:[],va:[],vb:[]};
    this.changed();this.probesChanged();
  }
  push(){this.undoS.push(this.snapshot());if(this.undoS.length>60)this.undoS.shift();this.redoS=[]}
  undo(){if(!this.undoS.length)return;this.redoS.push(this.snapshot());this.restore(this.undoS.pop())}
  redo(){if(!this.redoS.length)return;this.undoS.push(this.snapshot());this.restore(this.redoS.pop())}
  inspect(){const n=$(".insp",this.node),t=this.sel||this.tool;if(!t){n.innerHTML="";return}const K=KINDS[t.k],isT=t===this.tool;
    n.innerHTML=`<b>${K.name}</b>${isT?" (nuevo)":""}${K.vals?`<label>Valor <select data-i="v">${K.vals.map(v=>`<option value="${v}" ${v===t.v?"selected":""}>${fmt(v,K.unit)}</option>`).join("")}</select></label>`:""}${K.cols?`<label>Color <select data-i="col">${K.cols.map(v=>`<option ${v===t.col?"selected":""}>${v}</option>`).join("")}</select></label>`:""}${isT?"":`<span class="live"></span>${K.pol?'<button class="btn q" data-i="flip" type="button">Invertir</button>':""}<button class="btn q" data-i="del" type="button">Quitar</button>`}`;
    if(!isT){
      const pins=el('<div class="pin-list" aria-label="Patas y conexiones"></div>');
      pinsOf(t).forEach((h,i)=>{
        const b=el(`<button type="button">${K.pn?.[i]||i+1} · ${h}</button>`);
        b.onclick=()=>{this.hov=this.kc=h;this.paintNet();this.center(h);this.stat(this.describe(h))};
        pins.append(b);
      });
      n.append(pins);
    }
    if(!isT&&t.k==="pot")n.append(slider({l:"Giro del eje",min:0,max:1,step:.01,v:t.pos??.5,f:v=>Math.round(v*100)+" %"},v=>{t.pos=v;this.rebuild();this.paintParts();this.relisten();this.check();this.persist()}));
    if(!isT&&t.k==="btn")n.append(Object.assign(el(`<label class="chk"><input type="checkbox" ${t.on?"checked":""}> Mantener pulsado</label>`),{onchange:e=>{t.on=e.target.checked;this.changed()}}));
    n.onchange=e=>{const i=e.target.dataset.i;if(i==="v"||i==="col"){if(!isT)this.push();t[i]=i==="v"?+e.target.value:e.target.value;(this.last??={})[t.k]=t.v;if(!isT)this.changed()}};
    n.onclick=e=>{const i=e.target.closest("[data-i]")?.dataset.i;if(i==="del")this.del();if(i==="flip"){this.push();t.h.reverse();this.changed()}}}

  /* ---- simulación ---- */
  rebuild(){this.connected=new Set(this.m.parts.flatMap(p=>pinsOf(p).map(strip)));const nl=this.m.netlist(),old=this.sim;if(old){const id=p=>(p.part?.id||p.src)+":"+p.type+(p.unit||0),mp=new Map(old.parts.map(p=>[id(p),p]));for(const p of nl){const q=mp.get(id(p));if(!q)continue;if(p.type==="C")p.v0=q.vc;if(p.type==="INV")p.st=q.st;if(p.type==="OPA")p.vo=q.vo}}
    const t=old?.t||0;this.sim=new Motor.Sim(nl);this.sim.t=t;this.dt=Motor.pickDt(nl);this.nl=nl;this.over=0;this.slow=this.dt<=2e-5}
  persist(){this.o.onsave?.({parts:this.m.parts,done:!!this.done,power:this.m.supply.on,history:[...this.historySteps]})}
  changed(first){
    if(this.sel&&!this.m.parts.includes(this.sel))this.pick(null);
    if(this.meter){this.meter.ema=null;this.meter.value=NaN}
    this.m.meter=this.fuse?null:this.meter;
    this.rebuild();this.paintNet();for(let i=0;i<40;i++)this.sim.step(this.dt);this.powUI();this.diag();this.paintParts();if(this.sel)this.inspect();this.check();this.relisten();if(!first)this.persist()}
  powUI(){const b=$(".psw",this.node),on=this.m.supply.on;b.classList.toggle("on",on);b.innerHTML=`<i></i>Fuente ${on?"encendida":"apagada"}`;b.setAttribute("aria-pressed",on)}
  diag(){const on=this.m.supply.on;if(this.trip)this.m.supply.on=true; /* tras un disparo, explicar la causa como si siguiera encendida */
    const s=new Motor.Sim(this.m.netlist()),dt=Math.max(this.dt,1e-5);for(let i=0;i<60;i++)s.step(dt);const L=this.m.supply.on?this.m.diagnose(s):[];this.m.supply.on=on;if(this.trip)L.unshift({sev:"bad",msg:"La fuente se protegió sola: detectó más de 1 A. Corregí la causa y volvé a encenderla."});
    if(this.fuse)L.unshift({sev:"bad",msg:"Se quemó el fusible del multímetro. En modo corriente el instrumento es casi un cable: nunca va en paralelo con la fuente. Movelo a una posición en serie."});
    const mute=this.lab?.fault&&!this.done&&!this.hintN;
    if(mute){const n=L.length;for(let i=n;i--;)if(L[i].sev!=="bad")L.splice(i,1);if(L.length<n)L.push({sev:"info",msg:"En las averías el asistente no revela la causa y los voltajes empiezan ocultos: medí con el instrumento, como en la mesa. Si te trabás, pedí la pista."})}
    this.bad=new Set(L.filter(x=>x.sev==="bad"&&x.p).map(x=>x.p.id));
    $(".diag",this.node).innerHTML=L.slice(0,4).map(x=>`<p class="${x.sev}">${esc(x.msg)}</p>`).join("")}
  frame(rdt){
    if(document.hidden||!this.sim)return;const S=this.sim,scale=this.speed,want=rdt*scale/this.dt,n=clamp(Math.round(want),1,S.nonlinear?220:1700);
    const every=Math.max(1,Math.floor(n/16)),sum={},isum=new Map;let c=0;const sc=this.scope;
    const an=sc?.a&&this.m.simName(sc.a),bn=sc?.b&&this.m.simName(sc.b);
    const hz=this.meter?.mode==="Hz"&&this.meter.red&&this.meter.black?this.meter:null,hr=hz&&this.m.simName(hz.red),hb=hz&&this.m.simName(hz.black);
    if(hz){hz.ts??=[];hz.vs??=[]}
    if(sc&&!sc.hold){
      sc.hasA=S.idx.has(an);sc.hasB=S.idx.has(bn);
    }
    for(let k=0;k<n;k++){S.step(this.dt);const sup=S.parts[0];if(sup.i>1){if((this.over+=this.dt)>.004){this.m.supply.on=false;this.trip=true;this.changed();return}}else this.over=0;
      if(sc&&!sc.hold){sc.ts.push(S.t);sc.va.push(sc.hasA?S.v(an):0);sc.vb.push(sc.hasB?S.v(bn):0)}
      if(hz){hz.ts.push(S.t);hz.vs.push((S.idx.has(hr)?S.v(hr):0)-(S.idx.has(hb)?S.v(hb):0))}
      if(k%every===0){c++;for(let i=0;i<S.N;i++)sum[S.names[i]]=(sum[S.names[i]]||0)+S.x[i];for(const p of S.parts)if(p.part||p.src==="meter")isum.set(p,(isum.get(p)||0)+p.i)}}
    if(hz&&hz.ts.length>16000){hz.ts.splice(0,6000);hz.vs.splice(0,6000)}
    for(const k in sum)this.vavg[k]=sum[k]/c;for(const k in this.vavg)if(!(k in sum))delete this.vavg[k];this.isum=isum;this.ic=c;
    this.fr=(this.fr||0)+1;if(this.fr%5===0)this.paintV();this.flow(rdt);this.meterTick(rdt);if(sc&&this.fr%2===0)this.scopeTick()}
  /* ---- pintado ---- */
  paintStatic(){this.g.strips.innerHTML=!this.view.strips?"":["T+","T-","B+","B-"].map(r=>`<rect x="32" y="${ROWY[r]-7}" width="596" height="14" rx="6"/>`).join("")+Array.from({length:30},(_,i)=>`<rect x="${PX(i+1)-7}" y="70" width="14" height="96" rx="6"/><rect x="${PX(i+1)-7}" y="210" width="14" height="96" rx="6"/>`).join("");this.paintV()}
  paintParts(){const ord=p=>p.k==="wire"?2:["hc14","opa","btn"].includes(p.k)?0:1;
    this.g.partsg.innerHTML=[...this.m.parts].sort((a,b)=>ord(a)-ord(b)).map(p=>`<g data-part="${p.id}" class="pt ${p===this.sel?"sel":""} ${this.bad?.has(p.id)?"bad":""}">${drawPart(p,{vals:this.view.vals})}${pinsOf(p).map(h=>`<circle cx="${pos(h)[0]}" cy="${pos(h)[1]}" r="8" fill="transparent"/>`).join("")}</g>`).join("")+this.m.parts.filter(p=>this.bad?.has(p.id)).map(p=>{const P=pinsOf(p).map(pos),m=i=>P.reduce((s,q)=>s+q[i],0)/P.length;return`<g transform="translate(${m(0)} ${m(1)})"><circle class="alerta" r="${Math.max(20,Math.max(...P.map(q=>Math.abs(q[0]-m(0))))+12)}"/><g class="smoke"><circle r="6"/><circle r="8"/><circle r="5"/></g></g>`}).join("");this.paintStatic();this.paintProbes();
    this.flows=[...this.g.partsg.children].map(g=>({p:this.m.parts.find(q=>q.id===g.dataset.part),f:$(".flow",g),gl:$(".glow",g),o:0}))}
  paintNet(kb){const h=this.hov;if(!h){this.g.netg.innerHTML="";return}const n=this.m.nets(),z=n(strip(h));let s="";
    const all=["T+","T-","B+","B-"];for(let i=1;i<=30;i++)all.push("t"+i,"b"+i);
    for(const q of all)if(n(q)===z)s+=/^[TB]/.test(q)?`<rect x="32" y="${ROWY[q]-8}" width="596" height="16" rx="7"/>`:`<rect x="${PX(+q.slice(1))-8}" y="${q[0]==="t"?69:209}" width="16" height="98" rx="7"/>`;
    const[x,y]=pos(h);this.g.netg.innerHTML=s+`<circle cx="${x}" cy="${y}" r="7"/>`}
  paintV(){if(!this.view.volt){this.g.vg.innerHTML=this.lv="";return}const used=new Set(this.m.parts.flatMap(p=>pinsOf(p).map(strip)));let s="";
    for(const q of used){if(q[0]!=="t"&&q[0]!=="b")continue;const v=this.vavg[q];if(v===undefined)continue;const x=PX(+q.slice(1)),y=q[0]==="t"?67:310;s+=`<g transform="translate(${x} ${y})"><rect x="-10" y="-6.5" width="20" height="12" rx="3" fill="${vcol(v)}"/><text y="3">${Math.abs(v)<.05?"0":v.toFixed(1).replace(".",",")}</text></g>`}
    if(s!==this.lv)this.g.vg.innerHTML=this.lv=s}
  flow(dt){if(!this.flows)return;const still=calm();for(const w of this.flows){if(!w.p)continue;const s=this.sim.parts.find(q=>q.part===w.p);if(!s)continue;const i=(this.isum.get(s)||0)/this.ic;
      if(w.f){const v=this.view.flow?ivel(i):0;w.f.style.opacity=v?1:0;if(v&&!still){w.o=(w.o-v*dt)%12;w.f.style.strokeDashoffset=w.o}}
      if(w.gl)w.gl.style.opacity=clamp(Math.sqrt(Math.max(0,i)/.012),0,.9)}
    if(this.sel&&this.fr%8===0){const L=$(".insp .live",this.node),s=this.sim.parts.find(q=>q.part===this.sel);if(L&&s){const d=Math.abs((s.n[0]==="gnd"?0:this.vavg[s.n[0]]||0)-(s.n[1]==="gnd"?0:this.vavg[s.n[1]]||0)),i=Math.abs((this.isum.get(s)||0)/this.ic);const z=(v,u)=>v<2e-7?"0 "+u:fmt(v,u);L.textContent=["hc14","opa"].includes(this.sel.k)?"":this.sel.k==="npn"?`Ic ${z(s.ic,"A")}, Ib ${z(s.ib,"A")}`:`${z(d,"V")}, ${z(i,"A")}`}}}

  /* ---- multímetro ---- */
  /* las puntas aparecen apoyadas en agujeros vacíos, listas para arrastrar */
  freeHole(L){const o=this.m.occupied();return L.find(h=>!o.has(h))||L[0]}
  openMeter(m){this.meter={mode:"V",red:this.freeHole(["A25","C25","J25"]),black:this.freeHole(["A28","C28","J28"]),ema:null,...m};this.side();this.probesChanged()}
  openScope(m){this.scope={a:this.freeHole(["A22","C22"]),b:null,tdiv:1e-3,ts:[],va:[],vb:[],...m};this.side();this.paintProbes()}
  probesChanged(){if(!this.scope&&this.lsb&&Snd.is(this.lsb.owner))Snd.stop();this.m.meter=this.meter;this.fuse=false;if(this.meter){this.meter.ema=null;this.meter.value=NaN;this.meter.ts=[];this.meter.vs=[];this.meter.f=0}if(this.scope){this.scope.ts=[];this.scope.va=[];this.scope.vb=[];this.scope.m=this.scope.second=null;this.scope.hold=false}this.rebuild();this.paintProbes();this.diag();this.paintParts();this.check();this.relisten();this.side(true)}
  paintProbes(){const M=this.meter,S=this.scope,list=[];if(M){if(M.red)list.push(["red",M.red,"#d63b32","V"]);if(M.black)list.push(["black",M.black,"#17191d","COM"])}if(S){if(S.a)list.push(["a",S.a,CH[0],"CH1"]);if(S.b)list.push(["b",S.b,CH[1],"CH2"])}
    this.g.probeg.innerHTML=list.map(([k,h,c,t])=>{const[x,y]=pos(h);return`<g data-pr="${k}" class="probe"><path d="M${x} ${y}l10 -22" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y}l3 -7" stroke="#e9ecf1" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="${x+4}" y="${y-39}" width="30" height="15" rx="4" fill="${c}"/><text x="${x+19}" y="${y-28}" text-anchor="middle" fill="${k==="a"||k==="b"?"#10161c":"#fff"}" font-size="11">${t}</text><rect x="${x-6}" y="${y-40}" width="42" height="46" fill="transparent"/></g>`}).join("")}
  reading(){const M=this.meter;if(!M||!M.red||!M.black)return{txt:"---",v:NaN};const a=this.m.simName(M.red),b=this.m.simName(M.black),V=n=>n==="gnd"?0:this.vavg[n]??0;
    if(M.mode==="V"){
      const used=h=>strip(h)==="T+"||strip(h)==="T-"||this.connected.has(strip(h));
      if(!used(M.red)||!used(M.black))return{txt:"PUNTA AL AIRE",v:NaN};
      return{v:V(a)-V(b),u:"V"};
    }
    if(M.mode==="A"){if(this.fuse)return{txt:"FUSIBLE",v:NaN};const s=this.sim.parts.find(p=>p.src==="meter");return{v:s?(this.isum?.get(s)||0)/(this.ic||1):0,u:"A"}}
    if(M.mode==="Hz"){if(!M.f||this.fr%10===0){const q=Motor.measure(M.ts||[],M.vs||[]);M.f=q.pp>.1?q.f:0}return M.f?{v:M.f,u:"Hz"}:{txt:"SIN SEÑAL",v:NaN}}
    if(this.m.supply.on)return{txt:"APAGÁ LA FUENTE",v:NaN};
    const r=Motor.ohms(this.nl,a,b);if(M.mode==="C")return{txt:r<30?"PITA "+fmt(r,"Ω"):"SIN PITIDO",v:r,u:"Ω"};return{v:r,u:"Ω"}}
  meterTick(dt){const M=this.meter,d=$(".dmm-d",this.node);if(!M||!d)return;const r=this.reading();
    if(M.mode==="A"&&Math.abs(r.v)>.5&&!this.fuse){this.fuse=true;const f=true;this.m.meter=null;this.rebuild();this.fuse=f;this.diag()}
    if(M.mode==="Hz")M.ema=r.v;else if(isFinite(r.v)&&!r.txt){M.ema=M.ema===null||!isFinite(M.ema)?r.v:M.ema+(r.v-M.ema)*Math.min(1,dt*7)}else M.ema=r.v;M.value=M.ema;
    if(this.fr%6===0){d.textContent=r.txt||(r.v===Infinity?"OL":Math.abs(M.ema)<(r.u==="V"?5e-4:5e-7)?"0 "+r.u:fmt(M.ema,r.u));if(M.mode==="C"&&this.lastBeep!==(r.txt||"").startsWith("PITA")){this.lastBeep=(r.txt||"").startsWith("PITA")}}
    if(this.fr%15===0&&!this.done)this.check()}
  scopeTick(){const S=this.scope,cv=$(".sc",this.node);if(!cv)return;const span=S.tdiv*10,T=S.ts,keep=span*2.4;let c=0;while(T.length-c>4&&T[T.length-1]-T[c]>keep)c++;if(c>200){T.splice(0,c);S.va.splice(0,c);S.vb.splice(0,c)}
    if(T.length<3){screen(cv,{t0:0,t1:span,traces:[]});return}
    const end=T[T.length-1];let t0=end-span;const m=this.fr%10===0||!S.m?(S.m=Motor.measure(T,S.va)):S.m;
    const oa=S.ac&&m.avg||0,lvl=S.trig==null?(m.min+m.max)/2:S.trig+oa;S.locked=false;
    if(m.pp>.05)for(let i=T.length-1;i>1;i--)if(T[i]<=end-span&&S.va[i-1]<lvl&&S.va[i]>=lvl){t0=T[i];S.locked=true;break}
    if(S.hasB&&(this.fr%10===0||!S.second))S.second=Motor.measure(T,S.vb);
    const m2=S.hasB?S.second:null;
    const ob=S.ac&&m2?.avg||0,mn=Math.min(0,m.min-oa,m2?m2.min-ob:0),mx=Math.max(S.ac?0:3.3,m.max-oa,m2?m2.max-ob:0);
    let lo=mn-.3,hi=mx+.3,ticks=S.ac?[-1.65,0,1.65]:[0,1.65,3.3];
    if(S.vdiv){lo=(S.ac?-4:-2)*S.vdiv;hi=lo+8*S.vdiv;ticks=Array.from({length:9},(_,i)=>lo+i*S.vdiv)}
    screen(cv,{t0,t1:t0+span,xl0:"0",xl1:fmt(span,"s"),lo,hi,ticks,every:S.vdiv?2:1,marks:S.trig==null?[]:[{v:S.trig,l:S.locked?"disparo":"sin disparo: la señal no cruza este nivel"}],traces:[...(S.hasA?[{ts:T,vs:S.va,off:oa,name:"CH1 "+S.a,color:CH[0]}]:[]),...(S.hasB?[{ts:T,vs:S.vb,off:ob,name:"CH2 "+S.b,color:CH[1]}]:[])]});
    if(this.fr%10===0){const o=$(".sco",this.node);if(o)o.innerHTML=(!S.hasA?"<p class='note'>CH1 sin señal. Apoyá la punta en un nodo conectado.</p>":"")+(S.b&&!S.hasB?"<p class='note'>CH2 sin conectar.</p>":"")+stats([...(S.hasA?[["Frecuencia CH1",m.f?fmt(m.f,"Hz"):"—"],["Pico a pico",fmt(m.pp<.005?0:m.pp,"V")],["Promedio",fmt(Math.abs(m.avg)<.005?0:m.avg,"V")],...(m.f?[["Ciclo de trabajo",Math.round(m.duty*100)+" %"]]:[])]:[]),...(m2?[["CH2 · mínimo",fmt(m2.min,"V")],["CH2 · máximo",fmt(m2.max,"V")],["CH2 · pico a pico",fmt(m2.pp,"V")]]:[])]);this.check()}}
  relisten(){if(this.lsb&&Snd.is(this.lsb.owner)){clearTimeout(this.rl);this.rl=setTimeout(()=>{if(this.node.isConnected&&this.scope&&this.lsb&&Snd.is(this.lsb.owner))Snd.play(this.lsb.owner,(c,o)=>this.sound(c,o))},180)}}
  sound(ctx,out){const L=this.scope?.[this.channel]&&nodeToLoop(this.m.netlist(),this.m.simName(this.scope[this.channel]));if(!L){toast("El canal no ve ninguna oscilación audible. Conectá la punta a un nodo que varíe.");return false}return playLoop(ctx,out,L)}

  /* ---- panel lateral ---- */
  side(keep){
    const n=$(".lab-side",this.node);n.innerHTML="";const L=this.lab;
    if(L){this.gn=el('<section class="guide"></section>');n.append(this.gn);this.guide()}
    const ins=el(`<div class="row insb">${this.meter?"":'<button class="btn" data-o="m" type="button">Multímetro</button>'}${this.scope?"":'<button class="btn" data-o="s" type="button">Osciloscopio</button>'}</div>`);ins.onclick=e=>{const o=e.target.dataset.o;if(o==="m")this.openMeter({});if(o==="s")this.openScope({})};
    const hb=(t,k,l)=>{const T=t==="m"?this.meter:this.scope;return`<button type="button" class="hb ${k}" data-arm="${t}${k}">${l}<b>${T[k]||"tocar agujero"}</b></button>`};
    const arm=x=>{x.addEventListener("click",e=>{const b=e.target.closest("[data-arm]");if(!b)return;this.pick(null);this.arm=[b.dataset.arm[0],b.dataset.arm.slice(1)];this.stat("Tocá el agujero donde apoyar la punta. También podés arrastrarla directamente.");this.svg.scrollIntoView({block:"nearest",behavior:"smooth"})})};
    if(this.meter){const m=el(`<section class="dmm"><header><b>Multímetro</b><button class="cl" type="button" aria-label="Guardar multímetro">${ICON.x}</button></header><div class="dmm-d" role="status" aria-live="off">---</div></section>`);
      m.append(seg(Object.entries(MODES),this.meter.mode,k=>{this.meter.mode=k;this.probesChanged()},"Modo del multímetro"),el(`<div class="row">${hb("m","red","Roja")}${hb("m","black","Negra (COM)")}</div>`));
      if(this.meter.mode==="A")m.append(el('<p class="tip">En modo corriente el multímetro es casi un cable (0,5 Ω). Abrí el camino y poné una punta a cada lado del corte.</p>'));if(this.meter.mode==="Hz")m.append(el('<p class="tip">Cuenta los ciclos por segundo entre las dos puntas. Muchos multímetros lo traen, marcado Hz. Conectalo en paralelo, como para medir voltaje.</p>'));if(["Ω","C"].includes(this.meter.mode))m.append(el('<p class="tip">Aplica su propia tensión de prueba: medí con la fuente apagada.</p>'));
      $(".cl",m).onclick=()=>{this.arm=null;this.meter=null;this.probesChanged()};arm(m);n.append(m)}
    if(this.scope){const s=el(`<section class="osc"><header><b>Osciloscopio</b><button class="cl" type="button" aria-label="Guardar osciloscopio">${ICON.x}</button></header><canvas class="screen sc" style="height:200px" role="img" aria-label="Pantalla del osciloscopio"></canvas><div class="sco"></div><div class="row">${hb("s","a","CH1")}${hb("s","b","CH2")}</div><div class="row"><label>Tiempo/div <select>${[5e-5,1e-4,2e-4,5e-4,1e-3,2e-3,5e-3,1e-2,1e-1,5e-1].map(v=>`<option value="${v}" ${v===this.scope.tdiv?"selected":""}>${fmt(v,"s")}</option>`).join("")}</select></label><label>Voltios/div <select data-s="vdiv">${[0,.2,.5,1,2].map(v=>`<option value="${v}" ${v===(this.scope.vdiv||0)?"selected":""}>${v?fmt(v,"V"):"Automático"}</option>`).join("")}</select></label><label>Acoplamiento <select data-s="ac"><option value="">CC</option><option value="1" ${this.scope.ac?"selected":""}>CA (sin continua)</option></select></label><label>Disparo <select data-s="trig"><option value="">Automático</option>${[-1,-.5,0,.5,1,1.5,2,2.5,3,4].map(v=>`<option value="${v}" ${v===this.scope.trig?"selected":""}>${v.toLocaleString("es")} V</option>`).join("")}</select></label></div><div class="row"><button class="btn hold" type="button">${this.scope.hold?"Reanudar":"Congelar"}</button></div></section>`);
      s.addEventListener("change",e=>{const k=e.target.dataset.s;if(k)this.scope[k]=k==="ac"?!!e.target.value:e.target.value===""?null:+e.target.value});
      this.channel=this.scope.b&&this.channel==="b"?"b":"a";
      if(this.scope.b)s.append(seg([["a","Oír CH1"],["b","Oír CH2"]],this.channel,k=>{this.channel=k;this.relisten()},"Canal de audio"));
      this.lsb=listenBtn("Escuchar",(c,o)=>this.sound(c,o),this.lsb?.owner||{});$(".hold",s).before(this.lsb);
      $("select",s).onchange=e=>{this.scope.tdiv=+e.target.value;this.probesChanged()};$(".hold",s).onclick=e=>{this.scope.hold=!this.scope.hold;e.target.textContent=this.scope.hold?"Reanudar":"Congelar"};
      $(".cl",s).onclick=()=>{if(this.lsb&&Snd.is(this.lsb.owner))Snd.stop();this.arm=null;this.scope=null;this.paintProbes();this.side()};arm(s);n.append(s)}
    if(ins.textContent.trim())n.append(ins);
    n.append(el('<label class="spd">Velocidad '+`<select>${[[1,"Tiempo real"],[.05,"20 veces más lento"],[.002,"500 veces más lento"]].map(([v,l])=>`<option value="${v}" ${v===this.speed?"selected":""}>${l}</option>`).join("")}</select></label>`));$(".spd select",n).onchange=e=>{this.speed=+e.target.value;if(this.scope){this.scope.ts=[];this.scope.va=[];this.scope.vb=[];this.scope.m=this.scope.second=null;this.scope.hold=false}}}
  /* ---- guía ---- */
  ctx(){const a=this.m.api();a.board=this;a.power=this.m.supply.on;a.meter=this.meter;a.reading=()=>this.meter?.value??NaN;a.scope=this.scope;return a}
  check(){if(!this.lab)return;const a=this.ctx(),S=this.lab.steps;let i=0;
    // Los instrumentos se mueven. Solo se vuelven a exigir las conexiones permanentes.
    if(!this.done){
      while(i<S.length){
        const step=S[i];
        if(!this.historySteps.has(i)){
          if(step.meter&&["C","Ω"].includes(step.meter.mode)&&a.power)break;
          if(!step.ok(a))break;
          if(step.meter||step.scope||step.power===false)this.historySteps.add(i);
        }
        i++;
      }
      for(const k of this.historySteps)if(k>=i)this.historySteps.delete(k);
    }
    if(this.done)i=S.length; // ya resuelto: romperlo a propósito no borra lo logrado
    // los pasos de medición quedan cumplidos una vez logrados
    if(i!==this.stepI||this.g0===undefined){this.hintN=0;this.stepI=i;this.g0=1;this.showSol=0;if(i>=S.length&&!this.done){this.done=true;this.o.ondone?.()}if(this.gn)this.guide();if(this.node.isConnected)this.persist()}}
  guide(){const L=this.lab,S=L.steps,i=Math.min(this.stepI,S.length),s=S[i],fin=this.done||i>=S.length;
    this.brief.innerHTML=s?`<b>Paso ${i+1} de ${S.length}</b> · ${s.t}`:"Montaje resuelto.";
    const targets=this.hintN?this.markedHoles(s):[];
    $(".targets",this.svg).innerHTML=targets.map(h=>{
      const [x,y]=pos(h);
      return `<circle cx="${x}" cy="${y}" r="8"/>`;
    }).join("");
    this.gn.innerHTML=`<header><b>${esc(L.title)}</b><span>${Math.min(i+(s?1:0),S.length)} de ${S.length}</span></header><progress max="${S.length}" value="${i}" aria-label="Pasos resueltos"></progress><ol class="gs">${s?`<li class="now"><span>${s.t}</span>${s.why?`<small>${s.why}</small>`:""}</li>`:""}</ol>${!s?`<p class="good">${L.end||"Montaje terminado y funcionando."}</p>`:""}${s&&this.hintN?`<p class="hint">${s.hint||"Revisá a qué nodo pertenece cada pata con “Contactos internos”."}${targets.length?`<br><b>Ejemplo en la placa</b> · ${targets.join(" · ")}<br>Los aros indican una opción. Si usaste otras columnas, seguí los nodos de tu circuito.`:""}</p>`:""}<div class="row">${s?`<button class="btn" data-g="hint" type="button">${this.hintN?"Ocultar pista":"Ver pista"}</button><button class="btn q" data-g="sol" type="button">Resolver este paso</button>`:""}<button class="btn q" data-g="reset" type="button">Empezar de nuevo</button></div>${i?`<details class="hechos"><summary>${i} ${i===1?"paso hecho":"pasos hechos"}</summary><ol class="gs">${S.slice(0,i).map(x=>`<li class="ok">${ICON.ok}<span>${x.t}</span></li>`).join("")}</ol></details>`:""}${fin&&L.tries?`<div class="tries"><b>Ahora rompelo</b>${L.tries.map((t,k)=>`<details><summary>${t.q}</summary><p>${t.a}</p>${t.do?`<button class="btn q" data-t="${k}" type="button">Aplicar en la placa</button>`:""}</details>`).join("")}</div>`:""}`;
    this.gn.onclick=e=>{const g=e.target.closest("[data-g]")?.dataset.g,t=e.target.closest("[data-t]")?.dataset.t;
      if(g==="hint"){this.hintN=!this.hintN;this.guide();if(L.fault)this.diag();const h=this.markedHoles(s)[0];if(h&&this.hintN)this.center(h)}if(g==="sol")this.solve();if(g==="reset"){this.push();this.m.parts=structuredClone(L.start||[]).map((p,i)=>({id:"s"+i,...p}));this.m.supply.on=true;this.done=this.trip=this.fuse=false;this.historySteps.clear();this.g0=undefined;
        this.pick(null);
        this.meter=L.meter?{mode:"V",red:"A25",black:"A28",ema:null,...L.meter}:null;
        this.scope=L.scope?{a:"A22",b:null,ts:[],va:[],vb:[],tdiv:1e-3,...L.scope}:null;
        this.stepI=-1;this.changed();this.probesChanged()}
      if(t!==undefined){this.push();this.pick(null);const f=L.tries[t].do;this.refer(S.length-1);f(this.m,this);this.changed();this.probesChanged();toast("Cambio aplicado. Podés deshacerlo.")}}}
  refer(upto){
    // Una edición del paso afecta al montaje anterior, nunca a las piezas que se agregan en ese paso.
    const L=this.lab;
    this.m.parts=[];
    const put=parts=>{for(const part of parts||[])this.m.add(structuredClone(part))};
    put(L.start);
    for(const step of L.steps.slice(0,upto+1)){
      step.edit?.(this.m);
      put(step.sol);
      if(step.meter)this.meter={...this.meter,...step.meter,ema:null,value:NaN};
      if(step.scope)this.scope={tdiv:1e-3,...this.scope,...step.scope,ts:[],va:[],vb:[],hold:false};
      if(step.power!==undefined)this.m.supply.on=step.power;
    }
  }
  solve(){this.push();this.pick(null);this.trip=this.fuse=false;this.refer(this.stepI);this.changed();this.probesChanged();toast("Cargué el montaje de referencia hasta este paso. Con Deshacer volvés al tuyo.")}
}
