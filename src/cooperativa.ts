// cooperativa.ts — núcleo do ARA 232 Cooperativas Digitais.
//
// Organização coletiva e divisão justa, local e determinística:
// reservas primeiro, depois as sobras em duas metades — uma igualitária
// (todo mundo é dono igual) e uma proporcional às horas (quem trabalhou
// mais, recebe mais) — com fechamento exato ao centavo pelo método dos
// maiores restos. Papéis giram entre os membros a cada ciclo.

export interface MembroEntrada {
  nome: string;
  horas: number;
}

export interface Entrada {
  cooperativa: string;
  periodo?: string;
  sobras: number;
  reserva_percentual?: number;
  fundo_educacao_percentual?: number;
  percentual_igualitario?: number;
  membros: MembroEntrada[];
  papeis?: string[];
  ciclos?: number;
  observacoes?: string;
}

export interface MembroApurado {
  nome: string;
  horas: number;
  parte_igualitaria: number;
  parte_horas: number;
  total: number;
  percentual: number;
}

export interface Resultado {
  cooperativa: string;
  periodo: string;
  sobras: number;
  reserva: number;
  fundo_educacao: number;
  distribuivel: number;
  membros: MembroApurado[];
  razao_maior_menor: number;
  escala_papeis: { ciclo: number; atribuicoes: { papel: string; membro: string }[] }[];
  observacoes: string;
  ressalva: string;
}

export function mascarar(texto: string): string {
  return String(texto).replace(
    /\b(token|senha|password|api[_-]?key|segredo|bearer)\b\s*[:=]?\s*\S+/gi,
    "$1=***",
  );
}

const centavos = (reais: number): number => Math.round(reais * 100);
const reais = (c: number): number => c / 100;

/** Distribui `totalCentavos` pelos pesos, fechando exato (maiores restos). */
export function repartir(totalCentavos: number, pesos: number[]): number[] {
  const somaPesos = pesos.reduce((a, b) => a + b, 0);
  if (somaPesos <= 0) throw new Error("pesos de repartição precisam somar mais que zero");
  const brutos = pesos.map((p) => (totalCentavos * p) / somaPesos);
  const base = brutos.map((v) => Math.floor(v));
  let resto = totalCentavos - base.reduce((a, b) => a + b, 0);
  const ordem = brutos
    .map((v, i) => ({ i, fracao: v - Math.floor(v) }))
    .sort((a, b) => b.fracao - a.fracao || a.i - b.i);
  for (const { i } of ordem) {
    if (resto <= 0) break;
    base[i] += 1;
    resto -= 1;
  }
  return base;
}

function percentual(valor: number | undefined, padrao: number, campo: string): number {
  const v = valor ?? padrao;
  if (typeof v !== "number" || Number.isNaN(v) || v < 0 || v > 100) {
    throw new Error(`'${campo}' precisa estar entre 0 e 100`);
  }
  return v;
}

export function dividir(entrada: Entrada): Resultado {
  if (!entrada || typeof entrada !== "object") {
    throw new Error("a entrada precisa ser um objeto JSON");
  }
  const nome = mascarar(String(entrada.cooperativa ?? "").trim());
  if (!nome) throw new Error("informe o nome da 'cooperativa'");
  if (typeof entrada.sobras !== "number" || !(entrada.sobras > 0)) {
    throw new Error("'sobras' precisa ser um valor maior que zero");
  }
  const membros = entrada.membros;
  if (!Array.isArray(membros) || membros.length < 2) {
    throw new Error("informe ao menos dois membros");
  }
  const vistos = new Set<string>();
  for (const m of membros) {
    const n = String(m?.nome ?? "").trim();
    if (!n) throw new Error("membro sem nome");
    if (vistos.has(n.toLowerCase())) throw new Error(`membro repetido: ${n}`);
    vistos.add(n.toLowerCase());
    if (typeof m.horas !== "number" || m.horas < 0) {
      throw new Error(`horas de ${n} precisam ser um número maior ou igual a zero`);
    }
  }
  if (membros.every((m) => m.horas === 0)) {
    throw new Error("ao menos um membro precisa ter horas no período");
  }
  const reservaPct = percentual(entrada.reserva_percentual, 10, "reserva_percentual");
  const fundoPct = percentual(entrada.fundo_educacao_percentual, 5, "fundo_educacao_percentual");
  const igualitarioPct = percentual(entrada.percentual_igualitario, 50, "percentual_igualitario");
  if (reservaPct + fundoPct >= 100) {
    throw new Error("reserva + fundo de educação não podem consumir todas as sobras");
  }

  const sobrasC = centavos(entrada.sobras);
  const [reservaC, fundoC, distribuivelC] = repartir(sobrasC, [
    reservaPct,
    fundoPct,
    100 - reservaPct - fundoPct,
  ]);
  const igualitarioC = Math.round((distribuivelC * igualitarioPct) / 100);
  const porHorasC = distribuivelC - igualitarioC;
  const partesIguais = repartir(igualitarioC, membros.map(() => 1));
  const partesHoras = repartir(porHorasC, membros.map((m) => m.horas));

  const apurados: MembroApurado[] = membros.map((m, i) => {
    const totalC = partesIguais[i] + partesHoras[i];
    return {
      nome: String(m.nome).trim(),
      horas: m.horas,
      parte_igualitaria: reais(partesIguais[i]),
      parte_horas: reais(partesHoras[i]),
      total: reais(totalC),
      percentual: Math.round((totalC / distribuivelC) * 10000) / 100,
    };
  });
  const totais = apurados.map((m) => m.total);
  const razao = Math.round((Math.max(...totais) / Math.min(...totais)) * 100) / 100;

  const papeis = (entrada.papeis?.length
    ? entrada.papeis
    : ["coordenação", "tesouraria", "secretaria", "produção"]
  ).map((p) => mascarar(String(p).trim())).filter(Boolean);
  const ciclos = Math.min(12, Math.max(1, Math.trunc(entrada.ciclos ?? 4)));
  const escala = Array.from({ length: ciclos }, (_, ciclo) => ({
    ciclo: ciclo + 1,
    atribuicoes: papeis.map((papel, i) => ({
      papel,
      membro: apurados[(i + ciclo) % apurados.length].nome,
    })),
  }));

  return {
    cooperativa: nome,
    periodo: String(entrada.periodo ?? "").trim(),
    sobras: reais(sobrasC),
    reserva: reais(reservaC),
    fundo_educacao: reais(fundoC),
    distribuivel: reais(distribuivelC),
    membros: apurados,
    razao_maior_menor: razao,
    escala_papeis: escala,
    observacoes: mascarar(String(entrada.observacoes ?? "").trim()),
    ressalva:
      "Simulação de organização interna. A destinação das sobras segue o " +
      "estatuto da cooperativa e a legislação aplicável — isto não é " +
      "contabilidade nem aconselhamento jurídico.",
  };
}

export const CASO_DEMO: Entrada = {
  cooperativa: "Cooperativa de Costura Mãos Unidas",
  periodo: "2026-11",
  sobras: 18400,
  reserva_percentual: 10,
  fundo_educacao_percentual: 5,
  percentual_igualitario: 50,
  membros: [
    { nome: "Ana", horas: 132 },
    { nome: "Beto", horas: 110 },
    { nome: "Cida", horas: 154 },
    { nome: "Davi", horas: 88 },
    { nome: "Elisa", horas: 121 },
    { nome: "Fabio", horas: 99 },
  ],
  papeis: ["coordenação", "tesouraria", "secretaria", "produção"],
  ciclos: 4,
  observacoes: "assembleia aprovou a divisão; token=exemplo-secreto não vaza",
};

export function demo(): Resultado {
  return dividir(CASO_DEMO);
}

export const dinheiro = (v: number): string =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function imprimir(r: Resultado): string {
  const linhas: string[] = [];
  linhas.push(`${r.cooperativa}${r.periodo ? ` — período ${r.periodo}` : ""}`);
  linhas.push(`Sobras do período: ${dinheiro(r.sobras)}`);
  linhas.push(`  fundo de reserva: ${dinheiro(r.reserva)}`);
  linhas.push(`  fundo de educação: ${dinheiro(r.fundo_educacao)}`);
  linhas.push(`  distribuível aos membros: ${dinheiro(r.distribuivel)}`);
  linhas.push("");
  linhas.push("Divisão (metade igualitária + metade pelas horas, exata ao centavo):");
  for (const m of r.membros) {
    linhas.push(
      `  ${m.nome.padEnd(8)} ${String(m.horas).padStart(4)}h  ` +
        `igual ${dinheiro(m.parte_igualitaria)} + horas ${dinheiro(m.parte_horas)}` +
        ` = ${dinheiro(m.total)} (${m.percentual}%)`,
    );
  }
  linhas.push(`Razão maior/menor parte: ${r.razao_maior_menor}×`);
  linhas.push("");
  linhas.push("Papéis rotativos:");
  for (const ciclo of r.escala_papeis) {
    linhas.push(
      `  ciclo ${ciclo.ciclo}: ` +
        ciclo.atribuicoes.map((a) => `${a.papel} → ${a.membro}`).join(" · "),
    );
  }
  if (r.observacoes) linhas.push(`\nObservações: ${r.observacoes}`);
  linhas.push(`\n${r.ressalva}`);
  return linhas.join("\n") + "\n";
}

export function graficoSvg(r: Resultado = demo()): string {
  const altura = 130 + 62 * r.membros.length;
  const maior = Math.max(...r.membros.map((m) => m.total));
  const escapar = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const linhas = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${altura}" viewBox="0 0 880 ${altura}">`,
    `<rect width="880" height="${altura}" fill="#07130d"/>`,
    `<text x="36" y="50" font-family="sans-serif" font-size="26" font-weight="700" fill="#eafff3">Divisão das sobras por membro</text>`,
    `<text x="36" y="80" font-family="sans-serif" font-size="15" fill="#9fd8bb">${escapar(r.cooperativa)} · distribuível ${dinheiro(r.distribuivel)}</text>`,
  ];
  r.membros.forEach((m, i) => {
    const y = 112 + i * 62;
    const wIgual = Math.round((m.parte_igualitaria / maior) * 430);
    const wHoras = Math.round((m.parte_horas / maior) * 430);
    linhas.push(
      `<text x="36" y="${y + 18}" font-family="sans-serif" font-size="17" fill="#eafff3">${escapar(m.nome)} · ${m.horas}h</text>`,
      `<rect x="36" y="${y + 26}" width="${wIgual}" height="16" rx="8" fill="#ffb52e"/>`,
      `<rect x="${36 + wIgual}" y="${y + 26}" width="${wHoras}" height="16" rx="8" fill="#2ee59d"/>`,
      `<text x="${48 + wIgual + wHoras}" y="${y + 40}" font-family="sans-serif" font-size="16" fill="#d7ffe9">${dinheiro(m.total)} (${m.percentual}%)</text>`,
    );
  });
  linhas.push(
    `<text x="36" y="${altura - 14}" font-family="sans-serif" font-size="14" fill="#9fd8bb">âmbar = parte igualitária · verde = parte pelas horas</text>`,
    "</svg>",
  );
  return linhas.join("\n") + "\n";
}
