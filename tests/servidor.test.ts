import assert from "node:assert/strict";
import test from "node:test";
import { CASO_DEMO } from "../src/cooperativa.ts";
import { criarServidor } from "../src/servidor.ts";

test("servidor: health, demo, POST e página", async () => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  const base = `http://127.0.0.1:${endereco.port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual(health, { ok: true, agente: "ara232", porta: 2320 });

    const demo = await (await fetch(`${base}/api/demo`)).json();
    assert.equal(demo.resultado.distribuivel, 15640);

    const pagina = await (await fetch(`${base}/`)).text();
    assert.ok(pagina.includes("Papéis rotativos"));
    assert.ok(pagina.includes("232"));

    const resp = await fetch(`${base}/api/dividir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(CASO_DEMO),
    });
    const r = await resp.json();
    assert.equal(resp.status, 200);
    assert.equal(r.membros.length, 6);
    assert.equal(r.escala_papeis.length, 4);
  } finally {
    servidor.close();
  }
});
