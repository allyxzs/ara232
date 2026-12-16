// servidor.ts — HTTP local em 127.0.0.1, só biblioteca padrão do Node.

import { createServer } from "node:http";
import type { Server } from "node:http";
import { CASO_DEMO, demo, dividir } from "./cooperativa.ts";
import { PAGINA } from "./pagina.ts";

export const VERSAO = "1.0.0";
export const PORTA_PADRAO = 2320;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  const corpo = JSON.stringify(valor);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(corpo);
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const rota = (req.url ?? "/").split("?")[0];
    if (req.method === "GET" && rota === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else if (req.method === "GET" && rota === "/api/health") {
      json(res, 200, { ok: true, agente: "ara232", porta: PORTA_PADRAO });
    } else if (req.method === "GET" && rota === "/api/demo") {
      json(res, 200, { caso: CASO_DEMO, resultado: demo() });
    } else if (req.method === "POST" && rota === "/api/dividir") {
      const pedacos: Buffer[] = [];
      req.on("data", (p: Buffer) => pedacos.push(p));
      req.on("end", () => {
        try {
          const entrada = JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
          json(res, 200, dividir(entrada));
        } catch (erro) {
          json(res, 400, { erro: erro instanceof Error ? erro.message : String(erro) });
        }
      });
    } else {
      json(res, 404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): void {
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`ARA 232 Cooperativas Digitais em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
}
