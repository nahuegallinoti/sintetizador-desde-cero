// node tests/motor.test.js  — contrasta el motor con soluciones analíticas
const {Sim,ohms,measure,pickDt}=require("../js/motor.js"),{ProtoModel}=require("../js/proto-modelo.js");
let bad=0;const near=(n,a,b,tol)=>{const ok=Math.abs(a-b)<=tol*Math.max(1e-12,Math.abs(b));console.log((ok?"  ok ":"MAL  ")+n+": "+a.toPrecision(5)+" (esperado "+b.toPrecision(5)+")");if(!ok)bad++};
const V=(v=3.3,x={})=>({type:"V",n:["p","gnd"],v,...x});
let s=new Sim([V(),{type:"R",n:["p","m"],r:1000},{type:"R",n:["m","gnd"],r:2000}]);s.step(1e-3);near("divisor",s.v("m"),2.2,.001);near("ley de Ohm",s.parts[1].i,1.1e-3,.001);
s=new Sim([V(),{type:"R",n:["p","m"],r:10000},{type:"C",n:["m","gnd"],c:1e-7}]);s.run(1e-3,1e-6);near("RC tras 1 tau",s.v("m"),3.3*(1-Math.exp(-1)),.003);s.run(4e-3,1e-6);near("RC tras 5 tau",s.v("m"),3.3*(1-Math.exp(-5)),.003);
s=new Sim([V(),{type:"R",n:["p","a"],r:330},{type:"LED",n:["a","gnd"],color:"rojo"}]);s.run(1e-2,1e-3);near("LED rojo Vf",s.v("a"),1.84,.03);near("LED rojo I",s.parts[2].i,(3.3-s.v("a"))/330,.01);
const osc=(r,c,dt)=>{const s=new Sim([V(),{type:"INV",n:["i","o","p","gnd"]},{type:"R",n:["i","o"],r},{type:"C",n:["i","gnd"],c}]),t=[],v=[];s.run(.06,dt,q=>{if(q.t>.01){t.push(q.t);v.push(q.v("o"))}});return measure(t,v).f};
const k=Math.log((1-.296)/(1-.547)*.547/.296);
near("oscilador 10k/100n",osc(1e4,1e-7,5e-6),1/(k*1.005e-3),.015);near("oscilador 110k/100n",osc(1.1e5,1e-7,1e-5),1/(k*1.1e-2),.015);
s=new Sim([V(5),{type:"R",n:["p","b"],r:10000},{type:"R",n:["p","c"],r:1000},{type:"NPN",n:["b","c","gnd"]}]);s.run(.01,1e-3);near("BJT saturado Vce<0,2",s.v("c")<.2?1:0,1,0);near("BJT Vbe",s.v("b"),.69,.06);
s=new Sim([V(5),{type:"R",n:["p","b"],r:1e6},{type:"R",n:["p","c"],r:1000},{type:"NPN",n:["b","c","gnd"]}]);s.run(.01,1e-3);near("BJT activo Ic=beta·Ib",s.parts[3].ic/s.parts[3].ib,200,.02);
s=new Sim([V(),{type:"V",n:["in","gnd"],v:1.2},{type:"OPA",n:["in","o","o","p","gnd"]},{type:"R",n:["o","gnd"],r:1000}]);s.run(.001,1e-5);near("seguidor",s.v("o"),1.2,.06);
s=new Sim([V(),{type:"V",n:["in","gnd"],v:.2},{type:"OPA",n:["in","f","o","p","gnd"]},{type:"R",n:["o","f"],r:10000},{type:"R",n:["f","gnd"],r:1000}]);s.run(.001,1e-5);near("no inversor ×11",s.v("o"),2.2,.02);
s.parts[1].v=.9;s.run(.001,1e-5);near("operacional satura en 3,3",s.v("o"),3.3,.02);
s=new Sim([V(),{type:"V",n:["in","gnd"],v:1.2},{type:"OPA",n:["o","in","o","p","gnd"]},{type:"R",n:["o","gnd"],r:1000}]);s.run(.001,1e-5);near("realimentación positiva se dispara",s.v("o")<.05||s.v("o")>3?1:0,1,0);
const w=2*Math.PI*339,sig=f=>{const s=new Sim([{type:"V",n:["in","gnd"],fn:t=>Math.sin(2*Math.PI*f*t)},{type:"R",n:["in","o"],r:4700},{type:"C",n:["o","gnd"],c:1e-7}]);let m=0;s.run(.05,2e-6,q=>{if(q.t>.03)m=Math.max(m,q.v("o"))});return m};near("paso bajo en fc = -3 dB",sig(338.6),.7071,.01);
const pp=[{type:"R",n:["a","b"],r:330},{type:"R",n:["b","gnd"],r:1000}];near("óhmetro",ohms(pp,"a","b"),330,.01);near("óhmetro abierto",ohms(pp,"a","z")===Infinity?1:0,1,0);
// rendimiento
const pm=new ProtoModel([{k:"hc14",h:["F2"]},{k:"wire",h:["T+2","A2"]},{k:"wire",h:["T-8","B-8"]},{k:"wire",h:["B-7","J8"]},{k:"res",h:["G2","G3"],v:1e4},{k:"cap",h:["H1","H2"],v:1e-7},{k:"wire",h:["B-1","J1"]}]);
const nl=pm.netlist(),ps=new Sim(nl);let t0=process.hrtime.bigint();ps.run(.2,5e-6);console.log("rendimiento: "+(Number(process.hrtime.bigint()-t0)/40000/1000).toFixed(2)+" µs/paso, N="+ps.N);
near("oscilador en proto",pm.api().freq("H3").f,1/(k*1.005e-3),.03);console.log(pm.diagnose(ps).map(x=>x.msg));
console.log(bad?bad+" FALLOS":"TODO OK");process.exit(bad?1:0);
