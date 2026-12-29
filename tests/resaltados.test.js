const test=require("node:test"),assert=require("node:assert/strict");
const {locate,makePart,valid}=require("../js/resaltados");
test("Recupera una cita en el mismo párrafo o después de moverlo",()=>{
  const text="La resistencia limita la corriente en un circuito.";
  const p=makePart(text,0,3,33);
  assert.equal(locate([text],p).start,3);
  assert.equal(locate(["Otro párrafo",text],p).block,1);
  assert.equal(locate(["Introducción. "+text],p).start,17);
});
test("No confunde una cita repetida si su contexto no coincide",()=>{
  const p=makePart("antes voltaje después",1,6,13);
  assert.equal(locate(["sin voltaje allí","otro voltaje ahora"],p),null);
  assert.equal(locate(["sin voltaje allí","antes voltaje después"],p).block,1);
  assert.equal(locate(["texto distinto"],p),null);
});
test("Valida resaltados en copias de seguridad",()=>{
  const h={id:"test-1",lesson:1,step:0,title:"Tema",color:"yellow",parts:[makePart("hola mundo",0,0,4)]};
  assert.equal(valid([]),true);assert.equal(valid([h]),true);
  assert.equal(valid([h,h]),false);assert.equal(valid([{...h,color:"unknown"}]),false);
  assert.equal(valid([{...h,parts:[{...h.parts[0],start:-1}]}]),false);
});
