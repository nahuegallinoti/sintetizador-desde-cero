// Arma cada solución de referencia paso a paso y exige que cada paso se cumpla recién al resolverlo
const{ProtoModel}=require("../js/proto-modelo.js"),M=require("../js/motor.js"),LABS=require("../js/montajes.js");
let bad=0,n=0;const err=m=>{bad++;console.log("MAL  "+m)};
for(const id in LABS){const L=LABS[id];let meter=L.meter?{...L.meter}:null,scope=L.scope?{...L.scope}:null,power=true;const m=new ProtoModel(),put=ps=>ps.forEach(p=>{const e=m.add(structuredClone(p));if(e)err(id+": "+JSON.stringify(p)+" "+e)});
  put(L.start||[]);
  const ctx=()=>{m.meter=meter;m.supply.on=power;const a=m.api();a.power=power;a.meter=meter;a.scope=scope;
    a.reading=()=>{const N=h=>m.simName(h);if(!meter?.red||!meter?.black)return NaN;if(["Ω","C"].includes(meter.mode))return M.ohms(m.netlist(),N(meter.red),N(meter.black));
      const nl=m.netlist(),s=new M.Sim(nl),dt=M.pickDt(nl);let v=0,c=0,mA=0;const T=Math.max(.1,dt*50);s.run(T,dt,q=>{if(q.t>T/2){v+=q.v(N(meter.red))-q.v(N(meter.black));mA+=nl.find(p=>p.src==="meter")?.i||0;c++}});return meter.mode==="A"?mA/c:v/c};return a};
  L.steps.forEach((s,i)=>{n++;let pre=false;try{pre=s.ok(ctx())}catch(e){}if(pre)err(`${id} paso ${i+1}: ya se cumple antes de resolverlo`);
    if(s.edit)s.edit(m);put(s.sol||[]);if(s.meter)meter={...(meter||{}),...s.meter};if(s.scope)scope={...(scope||{}),...s.scope};if(s.power!==undefined)power=s.power;
    for(let k=0;k<=i;k++){if(L.steps[k].power===false&&k<i)continue;if(k<i&&(L.steps[k].meter||L.steps[k].scope||L.steps[k].edit))continue;let ok=false;try{ok=L.steps[k].ok(ctx())}catch(e){err(id+" paso "+(k+1)+" excepción "+e.message)}if(!ok)err(`${id} paso ${k+1} no se cumple con la solución (tras el paso ${i+1})`)}});
  const s=new M.Sim(m.netlist());power=true;m.supply.on=true;const nl=m.netlist(),q=new M.Sim(nl);q.run(M.pickDt(nl)*100,M.pickDt(nl));for(const d of m.diagnose(q))if(d.sev!=="info")err(id+" diagnóstico en la solución: "+d.msg);
  for(const t of L.tries||[])if(t.do){n++;const c=new ProtoModel(structuredClone(m.parts));try{t.do(c,{});for(const p of c.parts){const e=c.canPlace(p,p);if(e)err(`${id} "${t.q}": ${e}`)}const nl=c.netlist(),z=new M.Sim(nl);z.run(M.pickDt(nl)*50,M.pickDt(nl));if([...z.x].some(v=>!isFinite(v)))err(id+" NaN en "+t.q);
    if(process.argv[2])console.log("  "+id+" · "+t.q+" → "+c.diagnose(z).map(x=>x.sev+":"+x.msg.slice(0,90)).join(" | "))}catch(e){err(id+' "'+t.q+'" '+e.message)}}
}
console.log(Object.keys(LABS).length+" montajes, "+n+" comprobaciones, "+bad+" fallos");process.exit(bad?1:0);
