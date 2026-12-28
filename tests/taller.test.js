"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Motor = require("../js/motor");
const context = { Motor, TAU: 2 * Math.PI };
const src = ["contenido/practica.js", "js/taller.js"].map(file =>
  fs.readFileSync(path.resolve(__dirname, "..", file), "utf8")).join("\n");
vm.runInNewContext(src + "\nthis.casos=CASOS", context);

test("Cada tema tiene un caso con pista, respuesta y explicación", () => {
  assert.equal(context.casos.length, 60);
  for (const [q, hint, answer, second, why] of context.casos.slice(1)) {
    assert.ok(q && hint && second && why);
    assert.ok(Number.isFinite(answer) || typeof answer === "string" && answer !== second);
  }
});

test("El 74HC14 conmuta en ambos umbrales, con continuidad en C", () => {
  const { periodo, alta, muestra } = context.cicloHC14(1e4, 1e-7);
  assert.ok(Math.abs(1 / periodo - 948) < 2);
  assert.ok(Math.abs(context.cicloHC14(2e4, 1e-7).periodo - 2 * periodo) < 1e-12);
  for (const [t, threshold] of [[alta, Motor.HC14.vtp], [periodo, Motor.HC14.vtm]]) {
    const before = muestra(t - 1e-12), after = muestra(t);
    assert.ok(Math.abs(after.entrada - 3.3 * threshold) < 1e-7);
    assert.ok(Math.abs(before.entrada - after.entrada) < 1e-7);
    assert.ok(before.i * after.i < 0);
    assert.notEqual(before.salida, after.salida);
  }
});

test("Los filtros RC coinciden en amplitud al corte, con fases opuestas", () => {
  const fc = 1 / (2 * Math.PI * 4700 * 1e-7);
  for (const high of [false, true]) {
    const r = context.respuestaRC(4700, 1e-7, fc, high);
    assert.ok(Math.abs(r.db + 3.0103) < 1e-4);
    assert.ok(Math.abs(r.fase - (high ? 1 : -1) * Math.PI / 4) < 1e-8);
  }
});
