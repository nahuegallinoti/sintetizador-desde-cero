"use strict";
/* ============================================================================
   MOTOR DE CIRCUITOS
   Análisis nodal modificado (solo conductancias, sin incógnitas extra) con
   integración Euler implícito y Newton-Raphson para los componentes no lineales.

   Qué modela bien: R, C, fuentes, diodos/LED (Shockley), BJT NPN (Ebers-Moll),
   umbrales e impedancia de salida del 74HC14, operacional con GBW y saturación.
   Qué NO modela: temperatura, ruido, inductancia y capacidad parásita de la
   protoboard, retardos de propagación en ns, tolerancias, envejecimiento.

   Un circuito es una lista de partes: {type, n:[nodos...], ...parámetros}.
   El nodo "gnd" es la referencia de 0 V.
   ========================================================================== */
(function(root){
const VT=0.02585, GMIN=1e-9;
// Is calculada para que la caída sea la típica a 5 mA con factor de idealidad 2
const LED={rojo:1.85,amarillo:2.0,verde:2.1,azul:2.95,blanco:2.95};
const ledIs=vf=>5e-3/Math.exp(vf/(2*VT));
// Umbrales típicos del 74HC14 interpolados a 3,3 V entre los valores de la hoja
// de datos para 2,0 V (1,18/0,52) y 4,5 V (2,38/1,40).
const HC14={vtp:0.547,vtm:0.296,ro:50};

class Sim{
  constructor(parts){
    this.parts=parts;this.t=0;this.names=[];this.idx=new Map([["gnd",-1]]);
    for(const p of parts){
      p.k=p.n.map(x=>this.node(x));
      if(p.type==="C")p.vc=p.v0||0;
      if(p.type==="D"||p.type==="LED"){p.vd=0;p.nvt=p.type==="LED"?2*VT:1.9*VT;p.is=p.type==="LED"?ledIs(LED[p.color]||1.85):4e-9;p.nl=1}
      if(p.type==="NPN"){p.vbe=0;p.vbc=0;p.nl=1}
      if(p.type==="INV"){p.st=p.st??1;p.vtp??=HC14.vtp;p.vtm??=HC14.vtm}
      if(p.type==="OPA"){p.vo=p.vo||0;p.sat=0}
      p.i=0;
    }
    const N=this.N=this.names.length;
    this.G=new Float64Array(N*N);this.b=new Float64Array(N);this.x=new Float64Array(N);
    this.piv=new Int32Array(N);this.LU=new Map();
    this.nonlinear=parts.some(p=>p.nl);
  }
  node(name){if(!this.idx.has(name)){this.idx.set(name,this.names.length);this.names.push(name)}return this.idx.get(name)}
  v(name){const i=this.idx.get(name);return i===undefined?NaN:i<0?0:this.x[i]}
  V(i){return i<0?0:this.x[i]}
  /* llamar tras cambiar un valor (R, C, interruptor...) */
  touch(){this.LU.clear();this.nonlinear=this.parts.some(p=>p.nl)}
  g(a,b,g){const{G,N}=this;if(a>=0)G[a*N+a]+=g;if(b>=0)G[b*N+b]+=g;if(a>=0&&b>=0){G[a*N+b]-=g;G[b*N+a]-=g}}
  gm(r,c,g){if(r>=0&&c>=0)this.G[r*this.N+c]+=g}
  cur(a,b,i){/* corriente i que sale de a y entra en b */if(a>=0)this.b[a]-=i;if(b>=0)this.b[b]+=i}

  stampG(dt){ // parte lineal de la matriz
    this.G.fill(0);for(let i=0;i<this.N;i++)this.G[i*this.N+i]=GMIN;
    for(const p of this.parts){const k=p.k;switch(p.type){
      case"R":this.g(k[0],k[1],1/Math.max(p.r,1e-3));break;
      case"W":this.g(k[0],k[1],1/(p.r||0.05));break;
      case"SW":this.g(k[0],k[1],p.on?p.gon||20:1e-10);break;
      case"POT":{const a=Math.min(1,Math.max(0,p.pos));
        p.g1=1/Math.max(p.r*a,1);p.g2=1/Math.max(p.r*(1-a),1);
        this.g(k[0],k[1],p.g1);this.g(k[1],k[2],p.g2);break}
      case"C":this.g(k[0],k[1],p.c/dt);break;
      case"V":this.g(k[0],k[1],p.off?1e-9:1/(p.rs||0.1));break;
      case"INV":if(p.pw)this.g(k[1],p.st?k[2]:k[3],1/HC14.ro);break;
      case"OPA":if(p.pw){const go=1/50,K=6.283e6*dt;
        if(p.sat===9)this.g(k[2],-1,go);
        else if(p.sat)this.g(k[2],p.sat>0?k[3]:k[4],go);
        else{this.gm(k[2],k[2],go);this.gm(k[2],k[0],-go*K);this.gm(k[2],k[1],go*K)}}break;
    }}
  }
  stampB(dt){
    this.b.fill(0);
    for(const p of this.parts){const k=p.k;
      if(p.type==="C")this.cur(k[0],k[1],-p.c/dt*p.vc);
      else if(p.type==="V"&&!p.off){const v=p.fn?p.fn(this.t+dt):p.v;p.now=v;this.cur(k[0],k[1],-v/(p.rs||0.1))}
      else if(p.type==="OPA"&&p.pw&&(!p.sat||p.sat===9)&&k[2]>=0)this.b[k[2]]+=p.vo/50;
    }
  }
  static lim(v,o,nvt,is){ // limita saltos de la unión para que Newton converja
    const vc=nvt*Math.log(nvt/(1.414*is));
    if(v>vc&&Math.abs(v-o)>2*nvt){if(o>0){const a=1+(v-o)/nvt;v=a>0?o+nvt*Math.log(a):vc}else v=nvt*Math.log(v/nvt)}
    return v}
  stampNL(){
    for(const p of this.parts)if(p.nl){const k=p.k;
      if(p.type==="NPN"){const is=1e-14,bf=p.beta||200,br=3,[b,c,e]=k;
        const eb=Math.exp(p.vbe/VT),ec=Math.exp(p.vbc/VT),gf=is/VT*eb+1e-12,gr=is/VT*ec+1e-12,F=is*(eb-1),R=is*(ec-1);
        const Ic=F-R-R/br,Ib=F/bf+R/br;p.ic=Ic;p.ib=Ib;
        const ge=gf,gc=-gr*(1+1/br),be=gf/bf,bc=gr/br;
        const jc=Ic-ge*p.vbe-gc*p.vbc,jb=Ib-be*p.vbe-bc*p.vbc;
        this.gm(c,b,ge+gc);this.gm(c,e,-ge);this.gm(c,c,-gc);
        this.gm(b,b,be+bc);this.gm(b,e,-be);this.gm(b,c,-bc);
        this.gm(e,b,-(ge+gc+be+bc));this.gm(e,e,ge+be);this.gm(e,c,gc+bc);
        if(c>=0)this.b[c]-=jc;if(b>=0)this.b[b]-=jb;if(e>=0)this.b[e]+=jc+jb;
      }else{const ex=Math.exp(p.vd/p.nvt),i=p.is*(ex-1),g=p.is/p.nvt*ex+1e-12;p.gd=g;
        this.g(k[0],k[1],g);this.cur(k[0],k[1],i-g*p.vd)}
    }}
  factor(A){const N=this.N,P=this.piv;
    for(let c=0;c<N;c++){let m=c,best=Math.abs(A[c*N+c]);
      for(let r=c+1;r<N;r++){const a=Math.abs(A[r*N+c]);if(a>best){best=a;m=r}}
      P[c]=m;if(m!==c)for(let j=0;j<N;j++){const t=A[c*N+j];A[c*N+j]=A[m*N+j];A[m*N+j]=t}
      const d=A[c*N+c]||1e-30;
      for(let r=c+1;r<N;r++){const f=A[r*N+c]/d;if(f!==0){A[r*N+c]=f;for(let j=c+1;j<N;j++)A[r*N+j]-=f*A[c*N+j]}}}}
  solve(A,P,b,x){const N=this.N;x.set(b);
    for(let i=0;i<N;i++){const m=P[i];if(m!==i){const t=x[i];x[i]=x[m];x[m]=t}}
    for(let i=1;i<N;i++){let s=x[i];for(let j=0;j<i;j++)s-=A[i*N+j]*x[j];x[i]=s}
    for(let i=N-1;i>=0;i--){let s=x[i];for(let j=i+1;j<N;j++)s-=A[i*N+j]*x[j];x[i]=s/(A[i*N+i]||1e-30)}}

  step(dt){
    const N=this.N;if(!N){this.t+=dt;return}
    for(const p of this.parts)if(p.type==="INV"||p.type==="OPA"){const h=p.type==="INV"?[2,3]:[3,4];p.pw=this.V(p.k[h[0]])-this.V(p.k[h[1]])>1.5}
    // Euler implícito "estabiliza" lazos de realimentación positiva que en la realidad se disparan.
    // Se resuelve antes con la salida congelada para saber hacia dónde empuja de verdad.
    const lin=this.parts.filter(p=>p.type==="OPA"&&p.pw&&!p.sat);
    if(lin.length){for(const p of lin)p.sat=9;this.iterate(dt);for(const p of lin){p.push=this.V(p.k[0])-this.V(p.k[1]);p.sat=0}}
    let ok=this.iterate(dt),again=false;
    for(const p of lin)if(!p.sat&&(p.tg-p.vo)*p.push<0&&Math.abs(p.tg-p.vo)>1e-6&&Math.abs(p.push)>1e-6){p.sat=Math.sign(p.push);p.force=again=true}
    if(again){ok=this.iterate(dt);for(const p of lin)p.force=false}
    this.converged=ok;this.t+=dt;this.settle(dt);
  }
  iterate(dt){
    let ok=false;
    for(let it=0;it<80&&!ok;it++){
      if(!this.nonlinear){
        let key=dt+"";for(const p of this.parts)if(p.type==="INV")key+=p.pw?p.st?"1":"0":"z";else if(p.type==="OPA")key+=p.pw?p.sat:"z";
        let f=this.LU.get(key);
        if(!f){this.stampG(dt);this.factor(this.G);f={A:this.G.slice(),P:this.piv.slice()};if(this.LU.size>200)this.LU.clear();this.LU.set(key,f)}
        this.stampB(dt);this.solve(f.A,f.P,this.b,this.x);ok=true;
      }else{
        this.stampG(dt);this.stampB(dt);this.stampNL();this.factor(this.G);this.solve(this.G,this.piv,this.b,this.x);
        ok=it>0;
        for(const p of this.parts)if(p.nl){
          if(p.type==="NPN"){const b=this.V(p.k[0]),e0=b-this.V(p.k[2]),c0=b-this.V(p.k[1]);
            const e=Sim.lim(e0,p.vbe,VT,1e-14),c=Sim.lim(c0,p.vbc,VT,1e-14);
            if(Math.abs(e-p.vbe)>1e-5||Math.abs(c-p.vbc)>1e-5)ok=false;p.vbe=e;p.vbc=c}
          else{const v=Sim.lim(this.V(p.k[0])-this.V(p.k[1]),p.vd,p.nvt,p.is);if(Math.abs(v-p.vd)>1e-5)ok=false;p.vd=v}}
      }
      // ¿algún operacional entra o sale de saturación?
      for(const p of this.parts)if(p.type==="OPA"&&p.pw&&p.sat!==9){
        const K=6.283e6*dt,tg=p.vo+K*(this.V(p.k[0])-this.V(p.k[1])),hi=this.V(p.k[3]),lo=this.V(p.k[4]);
        const s=tg>hi?1:tg<lo?-1:0;p.tg=Math.min(hi,Math.max(lo,tg));if(s!==p.sat&&it<20&&!p.force){p.sat=s;ok=false}}
    }
    return ok}
  settle(dt){
    for(const p of this.parts){const k=p.k,d=this.V(k[0])-this.V(k[1]);switch(p.type){
      case"R":p.i=d/Math.max(p.r,1e-3);break;case"W":p.i=d/(p.r||0.05);break;case"SW":p.i=p.on?d*(p.gon||20):0;break;
      case"POT":p.i=d*p.g1;p.i2=(this.V(k[1])-this.V(k[2]))*p.g2;break;
      case"C":p.i=p.c/dt*(d-p.vc);p.vc=d;break;
      case"V":p.i=p.off?0:((p.now??p.v)-d)/(p.rs||0.1);break;            // positiva = entrega corriente
      case"D":case"LED":p.i=p.is*(Math.exp(p.vd/p.nvt)-1);break;
      case"NPN":p.i=p.ic;break;
      case"OPA":if(p.pw){p.vo=p.tg;p.i=(p.tg-this.V(k[2]))/50}else p.i=0;break;
      case"INV":{if(!p.pw){p.i=0;break}
        const vs=this.V(k[3]),vc=this.V(k[2])-vs,vi=this.V(k[0])-vs;
        p.i=((p.st?this.V(k[2]):vs)-this.V(k[1]))/HC14.ro;               // positiva = sale del pin
        if(p.st&&vi>p.vtp*vc)p.st=0;else if(!p.st&&vi<p.vtm*vc)p.st=1;break}
    }}
  }
  run(T,dt,cb){const n=Math.round(T/dt);for(let i=0;i<n;i++){this.step(dt);cb&&cb(this)}return this}
}

/* Paso de integración razonable según las constantes de tiempo del circuito */
function pickDt(parts){
  const rs=parts.filter(p=>(p.type==="R"||p.type==="POT")&&p.r>=100).map(p=>p.r),cs=parts.filter(p=>p.type==="C"&&!p.decouple);
  let dt=1e-3;if(cs.length){dt=Math.min(...cs.map(p=>p.c))*(rs.length?Math.min(...rs):1000)/100}
  for(const p of parts)if(p.f)dt=Math.min(dt,1/p.f/200);
  const inv=parts.filter(p=>p.type==="INV");
  if(inv.length&&cs.length){
    // Un oscilador lento (LFO) no necesita pasos de microsegundos: alcanza con 200 por constante de tiempo.
    const loops=relaxTaus(parts,inv,cs);
    dt=loops.length?Math.max(Math.min(dt,1e-5),Math.min(1e-3,Math.min(...loops)/200)):Math.min(dt,1e-5);
  }
  return Math.min(1e-3,Math.max(2e-6,dt));
}
/* Constantes de tiempo R·C de cada inversor realimentado: resistencia mínima entre su salida y su entrada */
function relaxTaus(parts,inv,cs){
  const up=new Map(),find=x=>{while(up.has(x))x=up.get(x);return x};
  for(const p of parts)if(p.type==="W"||p.type==="SW"&&p.on){const a=find(p.n[0]),b=find(p.n[1]);if(a!==b)up.set(a,b)}
  const edges=[];
  for(const p of parts){
    if(p.type==="R")edges.push([find(p.n[0]),find(p.n[1]),p.r]);
    if(p.type==="POT")edges.push([find(p.n[0]),find(p.n[1]),Math.max(1,p.r*p.pos)],[find(p.n[1]),find(p.n[2]),Math.max(1,p.r*(1-p.pos))]);
  }
  const rails=new Set(["gnd",...parts.filter(p=>p.type==="V").flatMap(p=>p.n)].map(find)),out=[];
  for(const p of inv){
    const from=find(p.n[1]),to=find(p.n[0]),D=new Map([[from,0]]),done=new Set;
    for(;;){
      let u=null;for(const[k,v]of D)if(!done.has(k)&&(u===null||v<D.get(u)))u=k;
      if(u===null)break;done.add(u);if(rails.has(u))continue;
      for(const[a,b,r]of edges){const w=a===u?b:b===u?a:null;if(w!==null&&D.get(u)+r<(D.get(w)??Infinity))D.set(w,D.get(u)+r)}
    }
    const c=cs.filter(q=>q.n.map(find).includes(to)).reduce((s,q)=>s+q.c,0);
    if(c&&D.get(to)>0)out.push(c*D.get(to));
  }
  return out;
}
/* Óhmetro: aplica 0,5 V de prueba con 1 kΩ en serie sobre el circuito sin fuentes */
function ohms(parts,a,b){
  if(a===b)return 0;
  const P=parts.filter(p=>p.type!=="V"&&p.type!=="C").map(p=>({...p,n:p.n.slice()}));
  // renombrar: el nodo b pasa a ser la referencia
  const ren=x=>x===b?"gnd":x==="gnd"?"__g":x;P.forEach(p=>p.n=p.n.map(ren));a=ren(a);
  P.push({type:"V",n:["__p","gnd"],v:0.5,rs:0.001},{type:"R",n:["__p",a],r:1000});
  const s=new Sim(P);for(let i=0;i<5;i++)s.step(1e-3);
  const v=s.v(a),i=(0.5-v)/1000;return i<2.5e-8?Infinity:Math.max(0,v/i)}
/* Medidas sobre una señal muestreada */
function measure(ts,vs){
  const n=vs.length;if(n<3)return{};let mn=1/0,mx=-1/0,s=0;for(const v of vs){if(v<mn)mn=v;if(v>mx)mx=v;s+=v}
  const avg=s/n,pp=mx-mn;let f=0,duty=0;
  if(pp>0.02){const mid=(mn+mx)/2,h=pp*0.1,c=[];let up=vs[0]>mid;
    for(let i=1;i<n;i++){if(!up&&vs[i]>mid+h){up=true;c.push(ts[i])}else if(up&&vs[i]<mid-h)up=false}
    if(c.length>2)f=(c.length-1)/(c[c.length-1]-c[0]);
    duty=vs.reduce((a,v)=>a+(v>mid),0)/n}
  return{min:mn,max:mx,avg,pp,f,duty}}
root.Motor={Sim,pickDt,ohms,measure,LED,HC14,VT};
if(typeof module!=="undefined")module.exports=root.Motor;
})(typeof window!=="undefined"?window:globalThis);
