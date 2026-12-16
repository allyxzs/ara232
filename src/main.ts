// main.ts — CLI do ARA 232 Cooperativas Digitais.
//
//   bin/ara232 demo                     cooperativa fictícia (offline)
//   bin/ara232 dividir <arquivo.json>   fundos, divisão e papéis rotativos
//   bin/ara232 grafico [saida.svg]      barras das sobras em SVG
//   bin/ara232 serve [porta]            interface em http://127.0.0.1:2320
//   bin/ara232 --version

import { readFileSync, writeFileSync } from "node:fs";
import { demo, dividir, graficoSvg, imprimir } from "./cooperativa.ts";
import { PORTA_PADRAO, VERSAO, servir } from "./servidor.ts";

const AJUDA = `ARA 232 · Cooperativas Digitais — organização coletiva e divisão justa.

Uso:
  ara232 demo                     cooperativa fictícia determinística (offline)
  ara232 dividir <arquivo.json>   fundos, divisão das sobras e papéis rotativos
  ara232 grafico [saida.svg]      barras das sobras em SVG (stdout sem arquivo)
  ara232 serve [porta]            interface em http://127.0.0.1:${PORTA_PADRAO}
  ara232 --version
`;

export function executar(args: string[]): number {
  const comando = args[0] ?? "--help";
  try {
    switch (comando) {
      case "-h":
      case "--help":
      case "ajuda":
        process.stdout.write(AJUDA);
        return 0;
      case "--version":
        console.log(`ara232 ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(imprimir(demo()));
        return 0;
      case "dividir": {
        if (!args[1]) throw new Error("uso: ara232 dividir <arquivo.json>");
        const entrada = JSON.parse(readFileSync(args[1], "utf-8"));
        process.stdout.write(imprimir(dividir(entrada)));
        return 0;
      }
      case "grafico": {
        const svg = graficoSvg(demo());
        if (args[1]) {
          writeFileSync(args[1], svg);
          console.log(`gráfico escrito em ${args[1]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const porta = args[1] ? Number(args[1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta <= 0) {
          throw new Error(`porta inválida: ${args[1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        throw new Error(`comando desconhecido: ${comando}\n${AJUDA}`);
    }
  } catch (erro) {
    console.error(`erro: ${erro instanceof Error ? erro.message : String(erro)}`);
    return 1;
  }
}


if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = executar(process.argv.slice(2));
}
