"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const Motor=require("../js/motor"),Proto=require("../js/proto-modelo");
const c={Motor,Proto,noteName:()=>"La3"};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../js/calculadoras.js"),"utf8")+"\nthis.X={leerValor,comercial,CALCULOS}",c);
const{leerValor,comercial,CALCULOS}=c.X,cerca=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.abs(b),a+" ≠ "+b);

test("Lee los valores como se escriben en los componentes",()=>{
  for(const[t,v]of[["4700",4700],["4,7k",4700],["4k7",4700],["4.7 kΩ",4700],["100n",1e-7],["10 µF",1e-5],["10u",1e-5],["1M",1e6],["2R2",2.2],["0,5",.5],["48k",48000]])cerca(leerValor(t),v);
  for(const t of["","abc","4k7k","-3","4.7k2","1e3"])assert.ok(Number.isNaN(leerValor(t)),t);
});
test("Elige valores de la serie E12",()=>{
  cerca(comercial(375),390);cerca(comercial(375,true),390);cerca(comercial(1592),1500);cerca(comercial(1000,true),1000);cerca(comercial(8300,true),10000);cerca(comercial(95),100);
});
test("Cada calculadora da resultados con sus valores iniciales",()=>{
  for(const d of CALCULOS){const o=Object.fromEntries(d.c.map(([k,,,v,f])=>[k,leerValor(v)*(f||1)])),r=d.calc(o);assert.ok(r.r.length>=2,d.t);for(const x of r.r)assert.ok(!/NaN|undefined|—/.test(x[1]),d.t+": "+x)}
  assert.ok(CALCULOS[0].calc({v:3.3,f:3.6,i:.004}).mal);
});
