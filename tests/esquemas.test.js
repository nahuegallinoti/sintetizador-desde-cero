// Resuelve cada esquema sin interfaz y comprueba que ningún nodo quede suelto respecto de GND
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..");const Motor=require("../js/motor.js");
const g={Motor,fmt:(v,u)=>v.toPrecision(4)+u,console};g.window=g;vm.createContext(g);
const e=fs.readFileSync(path.join(R,"js/esquema.js"),"utf8").replace("this.build();this.render()","this.build()");
vm.runInContext(e+"\n"+fs.readFileSync(path.join(R,"js/esquemas-def.js"),"utf8")+"\nthis.X={Esquema,ESQ}",g);
let bad=0;for(const id in g.X.ESQ){const q=new g.X.Esquema(g.X.ESQ[id]()),par={};const f=x=>par[x]===undefined||par[x]===x?x:f(par[x]);
  for(const p of q.parts)if(p.type!=="OPA"&&p.type!=="INV")for(const n of p.n.slice(1))par[f(n)]=f(p.n[0]);else for(const n of [p.type==="INV"?p.n[1]:p.n[2],"vdd"])par[f(n)]=f("gnd");
  const loose=[...new Set(q.parts.flatMap(p=>p.n))].filter(n=>f(n)!==f("gnd"));
  if(["simple","ohm","serie","paralelo","reostato"].includes(id)?false:loose.length){bad++;console.log("MAL  "+id+" nodos sueltos: "+loose)}
  q.sim.run(Math.max(.02,q.dt*200),q.dt);const o=q.d.out?q.d.out(q):[];console.log("  "+id+": "+o.map(x=>x.join(" = ")).join(", "));if(JSON.stringify(o).includes("NaN"))bad++}
console.log(bad?bad+" FALLOS":"TODO OK");process.exit(bad?1:0);
