# ARA 232 · Cooperativas Digitais

![Demo do ARA 232](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 232">

**Organização coletiva e divisão justa: fundos primeiro, sobras metade
igualitária e metade pelas horas, papéis que giram — tudo local e privado.**

O ARA 232 ajuda cooperativas e coletivos a fechar o período sem planilha
confusa: separa fundo de reserva e fundo de educação, divide o restante
entre os membros combinando igualdade (todo mundo é dono igual) com
proporcionalidade às horas trabalhadas, fechando **exato ao centavo**, e
monta a escala de papéis rotativos dos próximos ciclos.

> 🧾 **Ressalva honesta:** é uma simulação de organização interna. A
> destinação das sobras segue o estatuto da cooperativa e a legislação
> aplicável — isto não é contabilidade nem aconselhamento jurídico.

## O que faz

- **Fundos primeiro**: reserva e educação saem das sobras antes da divisão
  (percentuais configuráveis; padrão 10% e 5%).
- **Divisão justa em duas metades**: parte igualitária + parte proporcional
  às horas (proporção configurável), com fechamento ao centavo pelo método
  dos maiores restos — a soma bate sempre.
- **Razão maior/menor parte**, para o grupo enxergar o tamanho da diferença.
- **Papéis rotativos**: coordenação, tesouraria, secretaria e produção (ou
  os papéis do seu grupo) girando entre os membros a cada ciclo, sem repetir
  a mesma pessoa no mesmo papel no ciclo seguinte.
- **Mascara segredos** (`token=`, `senha:` etc.) em qualquer texto de entrada.
- Interface verde-escuro e âmbar com barras empilhadas por membro, servida
  só em `127.0.0.1:2320`. Zero dependências (Node 22+ com type stripping).

## Demo (saída real, determinística e offline)

```console
$ ./bin/ara232 demo
Cooperativa de Costura Mãos Unidas — período 2026-11
Sobras do período: R$ 18.400,00
  fundo de reserva: R$ 1.840,00
  fundo de educação: R$ 920,00
  distribuível aos membros: R$ 15.640,00

Divisão (metade igualitária + metade pelas horas, exata ao centavo):
  Ana       132h  igual R$ 1.303,34 + horas R$ 1.466,25 = R$ 2.769,59 (17.71%)
  Beto      110h  igual R$ 1.303,34 + horas R$ 1.221,88 = R$ 2.525,22 (16.15%)
  Cida      154h  igual R$ 1.303,33 + horas R$ 1.710,62 = R$ 3.013,95 (19.27%)
  Davi       88h  igual R$ 1.303,33 + horas R$ 977,50 = R$ 2.280,83 (14.58%)
  Elisa     121h  igual R$ 1.303,33 + horas R$ 1.344,06 = R$ 2.647,39 (16.93%)
  Fabio      99h  igual R$ 1.303,33 + horas R$ 1.099,69 = R$ 2.403,02 (15.36%)
Razão maior/menor parte: 1.32×

Papéis rotativos:
  ciclo 1: coordenação → Ana · tesouraria → Beto · secretaria → Cida · produção → Davi
  ciclo 2: coordenação → Beto · tesouraria → Cida · secretaria → Davi · produção → Elisa
  ...
```

![Print da interface](assets/print.png)

![Gráfico da divisão das sobras](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (type stripping nativo, zero dependências).

```bash
./bin/ara232 demo                                       # cooperativa fictícia
./bin/ara232 dividir exemplo/cooperativa-exemplo.json   # sua cooperativa
./bin/ara232 grafico assets/grafico.svg                 # barras em SVG
./bin/ara232 serve                                      # http://127.0.0.1:2320
make check                                              # testes + gráfico byte a byte
```

### Formato da cooperativa

```json
{
  "cooperativa": "Cooperativa de Costura Mãos Unidas",
  "periodo": "2026-11",
  "sobras": 18400,
  "reserva_percentual": 10,
  "fundo_educacao_percentual": 5,
  "percentual_igualitario": 50,
  "membros": [{"nome": "Ana", "horas": 132}, {"nome": "Beto", "horas": 110}],
  "papeis": ["coordenação", "tesouraria", "secretaria", "produção"],
  "ciclos": 4
}
```

## API local

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara232","porta":2320}` |
| `GET /api/demo` | cooperativa fictícia + resultado da divisão |
| `POST /api/dividir` | recebe a cooperativa em JSON, devolve fundos, partes e escala |

## Testes

```bash
make test    # node --test: fechamento ao centavo, papéis, servidor
make check   # testes + grafico.svg byte a byte + demo + exemplo
```

## Privacidade

Local e privado por desenho: servidor só em `127.0.0.1`, sem rede externa,
sem CDN, sem telemetria. Horas e valores de cada membro não saem da sua
máquina; segredos colados por engano são mascarados na saída.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
