"use strict";
/* ============================================================================
   MODELO DE LA PROTOBOARD (sin interfaz, se puede probar en Node)
   - Agujeros: A1..J30, y carriles T+1, T-1 (arriba) y B+1, B-1 (abajo).
   - Tiras metálicas: A-E de cada columna, F-J de cada columna, y cada carril.
   ========================================================================== */
(function(root){
const M=root.Motor||require("./motor.js");
const COLS=30;
const strip=h=>/^[TB][+-]\d+$/.test(h)?h.slice(0,2):(h[0]<="E"?"t":"b")+h.slice(1);
const mk=(r,c)=>r+c, col=h=>+h.replace(/^\D+/,""), row=h=>h.replace(/\d+$/,"");
const valid=h=>/^([A-J]|[TB][+-])\d+$/.test(h)&&col(h)>=1&&col(h)<=COLS;

/* Catálogo. pins(h) devuelve los agujeros que ocupa cada pata. */
const KINDS={
  wire:{name:"Cable",two:1},
  res:{name:"Resistencia",two:1,unit:"Ω",vals:[100,220,330,470,1e3,2.2e3,4.7e3,1e4,2.2e4,4.7e4,1e5,1e6],def:330},
  cap:{name:"Condensador",two:1,unit:"F",vals:[1e-9,1e-8,2.2e-8,4.7e-8,1e-7,2.2e-7,4.7e-7,1e-6],def:1e-7},
  ecap:{name:"Electrolítico",two:1,pol:1,unit:"F",vals:[1e-6,4.7e-6,1e-5,4.7e-5,1e-4,4.7e-4],def:1e-5,pn:["+","−"]},
  led:{name:"LED",two:1,pol:1,cols:["rojo","amarillo","verde","azul"],pn:["ánodo","cátodo"]},
  dio:{name:"Diodo 1N4148",two:1,pol:1,pn:["ánodo","cátodo"]},
  btn:{name:"Pulsador",anchor:/^[EF]$/,pn:["1","1′","2","2′"],pins:h=>{const c=col(h);return["E"+c,"F"+c,"E"+(c+2),"F"+(c+2)]}},
  pot:{name:"Potenciómetro",unit:"Ω",vals:[1e4,1e5],def:1e4,pn:["1","2 (cursor)","3"],pins:h=>[0,2,4].map(d=>row(h)+(col(h)+d))},
  npn:{name:"Transistor BC547",pn:["C","B","E"],pins:h=>[0,1,2].map(d=>row(h)+(col(h)+d))},
  hc14:{name:"74HC14",anchor:/^[EF]$/,pn:Array.from({length:14},(_,i)=>i+1+""),pins:h=>{const c=col(h);return[0,1,2,3,4,5,6].map(d=>"F"+(c+d)).concat([6,5,4,3,2,1,0].map(d=>"E"+(c+d)))}},
  opa:{name:"MCP6002",anchor:/^[EF]$/,pn:Array.from({length:8},(_,i)=>i+1+""),pins:h=>{const c=col(h);return[0,1,2,3].map(d=>"F"+(c+d)).concat([3,2,1,0].map(d=>"E"+(c+d)))}},
};
const pinsOf=p=>KINDS[p.k].two?p.h:KINDS[p.k].pins(p.h[0]);
const fmt=(v,u="")=>{if(v===Infinity)return"OL";if(!isFinite(v))return"—";const a=Math.abs(v);if(a<1e-15)return"0 "+u;
  const P=[[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"],[1e-12,"p"]];const[m,s]=P.find(([m])=>a>=m*0.9995)||P[6];
  return (+(v/m).toPrecision(3)).toLocaleString("es",{useGrouping:false})+" "+s+u};
const label=p=>p.k==="wire"?"Cable":KINDS[p.k].name+(p.v?" "+fmt(p.v,KINDS[p.k].unit):p.k==="led"?" "+(p.col||"rojo"):"");

class ProtoModel{
  constructor(parts=[]){this.parts=parts.map((p,i)=>({id:p.id||"p"+i,...p}));this.seq=this.parts.length;this.supply={v:3.3,on:true};this.meter=null}
  occupied(except){const m=new Map();for(const p of this.parts)if(p!==except)for(const h of pinsOf(p))m.set(h,p);return m}
  canPlace(p,except){const occ=this.occupied(except),pins=pinsOf(p);
    for(const h of pins){if(!valid(h))return"No entra en la placa: se sale del borde.";if(occ.has(h))return"El agujero "+h+" ya está ocupado. Cada agujero admite una sola pata; usá otro de la misma tira."}
    if(new Set(pins).size!==pins.length)return"Las dos patas no pueden ir en el mismo agujero.";
    if(KINDS[p.k].anchor&&!KINDS[p.k].anchor.test(row(p.h[0])))return"Este componente va a caballo de la ranura central: tocá la fila E o F.";
    return""}
  add(p){const e=this.canPlace(p);if(e)return e;p.id="p"+(++this.seq)+"_"+Math.random().toString(36).slice(2,6);this.parts.push(p);return""}
  remove(p){this.parts=this.parts.filter(x=>x!==p)}
  /* Netlist para el motor: cada tira metálica es un nodo; cada cable, 0,05 Ω */
  netlist(){
    const N=h=>{const s=strip(h);return s==="T-"?"gnd":s},out=[];
    out.push({type:"V",n:["T+","gnd"],v:this.supply.v,off:!this.supply.on,rs:0.1,src:"supply"});
    for(const p of this.parts){const n=pinsOf(p).map(N),s=(type,nn,x={})=>out.push({type,n:nn,part:p,...x});
      switch(p.k){
        case"wire":s("W",n);break;case"res":s("R",n,{r:p.v});break;
        case"cap":case"ecap":s("C",n,{c:p.v,decouple:this.isDecouple(p)});break;
        case"led":s("LED",n,{color:p.col||"rojo"});break;case"dio":s("D",n);break;
        case"btn":s("W",[n[0],n[1]]);s("W",[n[2],n[3]]);s("SW",[n[0],n[2]],{on:!!p.on});break;
        case"pot":s("POT",n,{r:p.v||1e4,pos:p.pos??0.5});break;
        case"npn":s("NPN",[n[1],n[0],n[2]]);break;
        case"hc14":[[0,1],[2,3],[4,5],[8,7],[10,9],[12,11]].forEach(([i,o],g)=>s("INV",[n[i],n[o],n[13],n[6]],{unit:g}));break;
        case"opa":s("OPA",[n[2],n[1],n[0],n[7],n[3]],{unit:0});s("OPA",[n[4],n[5],n[6],n[7],n[3]],{unit:1});break;
      }}
    const m=this.meter;if(m&&m.mode==="A"&&m.red&&m.black)out.push({type:"R",n:[N(m.red),N(m.black)],r:0.5,src:"meter"});
    return out}
  /* Redes: tiras unidas por cables (y pulsadores entre sus patas fijas) */
  nets(withParts){const par=new Map(),f=x=>{while(par.has(x)&&par.get(x)!==x)x=par.get(x);return x},u=(a,b)=>{a=f(a);b=f(b);par.set(a,a);par.set(b,b);if(a!==b)par.set(a,b)};
    for(const p of this.parts){const s=pinsOf(p).map(strip);
      if(p.k==="wire")u(s[0],s[1]);if(p.k==="btn"){u(s[0],s[1]);u(s[2],s[3])}
      if(withParts&&["res","led","dio","pot"].includes(p.k))s.slice(1).forEach(x=>u(s[0],x));
      if(withParts&&p.k==="btn"&&p.on)u(s[0],s[2]);
      if(withParts&&p.k==="npn")s.slice(1).forEach(x=>u(s[0],x))}
    return f}
  isDecouple(p){const f=this.nets(),[a,b]=p.h.map(h=>f(strip(h)));const P=f("T+"),G=f("T-");return a===P&&b===G||a===G&&b===P}

  /* API de comprobación para los ejercicios: funciona por nodos, no por agujeros,
     así que cualquier montaje equivalente vale. */
  api(){const self=this,f=this.nets(),net=h=>f(strip(h)),P=f("T+"),G=f("T-");
    const of=(k,v)=>this.parts.filter(p=>p.k===k&&(v===undefined||p.v===v));
    const pin=(p,i)=>net(pinsOf(p)[i]);
    const a={P,G,net,of,pin,parts:this.parts,
      has:(k,v)=>of(k,v).length>0,
      /* hay un componente de ese tipo entre dos redes (en cualquier sentido salvo polarizados) */
      between:(k,x,y,v)=>of(k,v).find(p=>{const s=pinsOf(p).map(net);return s[0]===x&&s[1]===y||!KINDS[k].pol&&s[0]===y&&s[1]===x}),
      sim(T,opts={}){const nl=self.netlist();opts.edit&&opts.edit(nl);const s=new M.Sim(nl),dt=opts.dt||M.pickDt(nl);const rec=opts.rec?[]:null,ts=[];
        const from=opts.from||0;s.run(T,dt,q=>{if(rec&&q.t>=from){rec.push(q.v(self.simName(opts.rec)));ts.push(q.t)}});s.rec=rec&&M.measure(ts,rec);s.ts=ts;s.vs=rec;return s},
      led(on=true,T=0.02){const s=a.sim(T,{edit:nl=>nl.forEach(p=>{if(p.type==="SW")p.on=on})});return s.parts.filter(p=>p.type==="LED").map(p=>p.i)},
      led_at(pos){const s=a.sim(.02,{edit:nl=>nl.forEach(p=>{if(p.type==="POT")p.pos=pos?1:0})});const l=s.parts.find(p=>p.type==="LED");const v=s.parts.find(p=>p.type==="INV");return l?l.i:0},
      freq(h,T=0.05,edit){return a.sim(T,{rec:h,from:T*0.3,edit}).rec}
    };return a}
  simName(h){const s=strip(h);return s==="T-"?"gnd":s}

  /* Diagnóstico en lenguaje humano a partir de la topología y de la simulación */
  diagnose(sim){
    const out=[],f=this.nets(),fc=this.nets(true),add=(sev,msg,p)=>out.push({sev,msg,p}),net=h=>f(strip(h)),P=f("T+"),G=f("T-");
    if(P===G)add("bad","Cortocircuito: un camino de cables une 3,3 V con GND sin nada que limite la corriente. En la realidad la fuente se protege, se apaga o se quema.");
    const use=new Map();for(const p of this.parts)for(const h of pinsOf(p))use.set(net(h),(use.get(net(h))||0)+1);
    for(const p of this.parts){const pins=pinsOf(p),n=pins.map(net);
      if(KINDS[p.k].two&&p.k!=="wire"&&n[0]===n[1])add("warn",label(p)+": sus dos patas están en el mismo nodo. Queda puenteado, la corriente lo esquiva.",p);
      if(["hc14","opa"].includes(p.k)){const v=p.k==="hc14"?13:7,g=p.k==="hc14"?6:3;
        if(n[v]===G&&n[g]===P)add("bad","El "+KINDS[p.k].name+" tiene la alimentación invertida. En la realidad se destruye.",p);
        else{if(n[v]!==P)add("warn","El "+KINDS[p.k].name+" no recibe 3,3 V en la pata "+(v+1)+".",p);if(n[g]!==G)add("warn","El "+KINDS[p.k].name+" no tiene GND en la pata "+(g+1)+".",p)}}
      if(p.k==="hc14"){const fl=[0,2,4,8,10,12].filter(i=>use.get(n[i])===1);
        if(fl.length)add("info","Entradas del 74HC14 al aire: pata"+(fl.length>1?"s ":" ")+fl.map(i=>i+1).join(", ")+". El simulador las lee en 0 V; un chip real captaría ruido y consumiría de más.",p)}
    }
    if(sim){let burned=new Set;
      for(const s of sim.parts){const p=s.part;if(!p)continue;
        if(s.type==="LED"){if(s.i>0.03)add("bad","Por el "+label(p)+" pasan "+fmt(s.i,"A")+". El máximo típico es 20 mA: en la realidad se quema. Le falta una resistencia en serie.",p);
          else if(s.vd<-1)add("warn",label(p)+" al revés: el cátodo está a más tensión que el ánodo, no conduce.",p)}
        if(s.type==="R"&&s.i*s.i*s.r>0.25)add("bad",label(p)+" disipa "+fmt(s.i*s.i*s.r,"W")+", más de los 0,25 W que tolera una común.",p);
        if(s.type==="INV"&&Math.abs(s.i)>0.02&&!burned.has(p)){burned.add(p);add("bad","Una salida del 74HC14 entrega "+fmt(Math.abs(s.i),"A")+". Su límite absoluto es 25 mA: hay algo de muy baja resistencia conectado.",p)}
        if(s.type==="NPN"&&s.ib>0.01)add("bad","La base del transistor recibe "+fmt(s.ib,"A")+". Falta la resistencia de base.",p);
        if(p.k==="ecap"&&s.type==="C"&&s.vc<-0.5)add("bad","Electrolítico con la polaridad invertida: en la realidad se hincha y puede reventar.",p);
      }}
    // evitar repetidos
    const seen=new Set;return out.filter(o=>!seen.has(o.msg)&&seen.add(o.msg))}
}
root.Proto_strip=strip;root.Proto={ProtoModel,KINDS,pinsOf,strip,fmt,label,valid,COLS,col,row};
if(typeof module!=="undefined")module.exports=root.Proto;
})(typeof window!=="undefined"?window:globalThis);
