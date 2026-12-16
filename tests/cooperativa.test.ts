import assert from "node:assert/strict";
import test from "node:test";
import {
  CASO_DEMO,
  demo,
  dividir,
  graficoSvg,
  imprimir,
  mascarar,
  repartir,
} from "../src/cooperativa.ts";

test("demo: fundos e distribuível", () => {
  const r = demo();
  assert.equal(r.sobras, 18400);
  assert.equal(r.reserva, 1840);
  assert.equal(r.fundo_educacao, 920);
  assert.equal(r.distribuivel, 15640);
});

test("divisão fecha exata ao centavo", () => {
  const r = demo();
  const soma = r.membros.reduce((a, m) => a + Math.round(m.total * 100), 0);
  assert.equal(soma, Math.round(r.distribuivel * 100));
  for (const m of r.membros) {
    assert.equal(
      Math.round(m.parte_igualitaria * 100) + Math.round(m.parte_horas * 100),
      Math.round(m.total * 100),
    );
  }
  assert.equal(r.membros[2].nome, "Cida"); // mais horas, maior parte
  assert.ok(r.membros[2].total > r.membros[3].total);
  assert.equal(r.razao_maior_menor, 1.32);
});

test("repartir usa maiores restos e fecha", () => {
  assert.deepEqual(repartir(100, [1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(repartir(101, [1, 1]), [51, 50]);
});

test("papéis giram sem repetir no ciclo seguinte", () => {
  const r = demo();
  assert.equal(r.escala_papeis.length, 4);
  const ciclo1 = r.escala_papeis[0].atribuicoes;
  const ciclo2 = r.escala_papeis[1].atribuicoes;
  for (let i = 0; i < ciclo1.length; i++) {
    assert.notEqual(ciclo1[i].membro, ciclo2[i].membro);
  }
});

test("validação e mascaramento", () => {
  assert.throws(() => dividir({ ...CASO_DEMO, sobras: 0 }), /sobras/);
  assert.throws(
    () => dividir({ ...CASO_DEMO, reserva_percentual: 95, fundo_educacao_percentual: 10 }),
    /reserva/,
  );
  assert.throws(
    () => dividir({ ...CASO_DEMO, membros: [{ nome: "Ana", horas: 1 }] }),
    /dois membros/,
  );
  assert.equal(mascarar("senha: abc123 fim"), "senha=*** fim");
  assert.ok(!imprimir(demo()).includes("exemplo-secreto"));
});

test("demo e gráfico determinísticos", () => {
  assert.deepEqual(demo(), demo());
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("Mãos Unidas"));
});
