# Arquitetura — Cidade 3D

## Visão geral

Site estático (React + Vite + Three.js) publicado no GitHub Pages. Não há
back-end, banco, conta ou API: todo o dado é gerado localmente por
curvas-tipo documentadas e todo o estado vive num store Zustand no
navegador.

```
┌─────────────────────────────────────────────────────────────┐
│  index.html (CSP via meta, favicon próprio)                 │
│  src/main.tsx (frame-buster + React root)                   │
├─────────────────────────────────────────────────────────────┤
│  src/App.tsx        — layout, KPIs, filtros, slider, tabela │
│  src/components/                                             │
│    CityScene.tsx    — Three.js: cidade, sol, câmeras, clique │
│    BuildingPanel.tsx— detalhe do prédio selecionado          │
│    HourlyChart.tsx  — gráfico SVG das 24h                   │
│    BuildingTable.tsx— tabela acessível (mesmos dados)        │
├─────────────────────────────────────────────────────────────┤
│  src/lib/                                                    │
│    data.ts   — dados de exemplo + schema Zod (fail-closed)   │
│    model.ts  — lógica pura (hora, altura/cor, KPIs, filtros) │
│    store.ts  — Zustand: hora, modo, filtros, seleção         │
└─────────────────────────────────────────────────────────────┘
```

## Decisões (ADRs)

### ADR-1 — Three.js puro, sem react-three-fiber

**Contexto:** a cena é um loop de animação com poucas dezenas de meshes e
estado externo (hora, filtros) lido por `getState()`.

**Decisão:** Three.js imperativo dentro de um `useEffect`, com dispose
completo no desmonte. Sem R3F.

**Consequências:** menos uma dependência (e um grafo de dependências) para
auditar; controle total do loop e do ciclo de vida; o componente React fica
fino (só monta o container e o relógio). Custo: o código da cena é
imperativo e precisa de disciplina de dispose — coberto por revisão.

### ADR-2 — Zustand como store única (padrão WareTrack)

**Contexto:** HUD, cena 3D, painel e tabela precisam ler o mesmo estado
(hora, modo de codificação, filtros, seleção).

**Decisão:** um store Zustand; a cena lê por `useCityStore.getState()` no
loop de animação (sem re-render do React a 60 fps); os componentes leem
por seletores.

**Consequências:** uma única fonte de verdade; a cena nunca fica
dessincronizada do HUD. O loop de animação não dispara renders.

### ADR-3 — Dados sintéticos gerados por curvas-tipo, validados por Zod

**Contexto:** o projeto demonstra visualização, não medição. O dado precisa
ser realista, determinístico e impossível de confundir com medição real.

**Decisão:** curvas-tipo por uso (24 fatores/hora) + jitter determinístico
(PRNG com semente por prédio). O conjunto é validado por schema Zod
estrito na carga — dado inválido rejeita a carga, nunca renderiza.

**Consequências:** o dado é reproduzível e testável (as curvas-tipo têm
testes próprios); plugar dados reais é trocar `src/lib/data.ts` por um
carregador que devolva o mesmo formato validado.

### ADR-4 — Altura em escala de raiz quadrada

**Contexto:** consumo varia de ~10 kW a ~1.450 kW (fator 145×). Altura
linear tornaria a cidade ilegível.

**Decisão:** altura = 4 m + 84 m × √(consumo / pico máximo). A cor
completa a codificação (a cor é linear na ocupação/consumo).

**Consequências:** diferenças pequenas continuam visíveis; o extremo não
domina a cena. O README declara a escala com honestidade.

### ADR-5 — CSP via meta + frame-buster (sem header no Pages)

**Contexto:** o GitHub Pages não permite header HTTP customizado.

**Decisão:** CSP restritiva via `<meta>` (sem `frame-ancestors` — diretiva
válida só por header, que na meta gera aviso no console e falsa sensação
de proteção) + frame-buster em JS + zero dependência externa no HTML.

**Consequências:** o console fica silencioso (A39) e a proteção anti-
framing é real (não declarada). Risco residual registrado no THREAT-MODEL.

### ADR-6 — Console silencioso verificado com Playwright (não com CDP manual)

**Contexto:** a regra 24/A39 exige leitura real do console.

**Decisão:** `scripts/console-check.mjs` usa `playwright-core` com o
Chromium headless do ambiente (cache do Playwright localmente, Chrome do
runner no CI), com WebGL por software (SwiftShader) e interação básica
(slider, modos, tabela, seleção de prédio).

**Consequências:** o check prova montagem (canvas + contexto WebGL vivo)
e silêncio (0 mensagens) no carregamento e na interação. Os avisos de
renderização por software do Chromium são ruído do ambiente: a exclusão é
estreita (só texto de SwiftShader/GL Driver) e listada no log.

## Fluxo de dados

1. `CITY_DATA` é construído e validado por Zod na importação de `data.ts`.
2. O usuário move o slider → `store.hour` muda → HUD recalcula KPIs
   (`computeKpis`), a cena interpola alturas/cores no próximo frame e o
   painel/tabela releem a hora.
3. O usuário clica num prédio (raycast) ou numa linha da tabela →
   `store.selectedId` muda → painel mostra o detalhe; a cena desenha a
   caixa amarela de seleção.
4. Filtros (tipo/busca/acima-da-média) → `filterBuildings` → prédios fora
   do filtro ficam esmaecido (`opacity 0.22`) na cena e somem da tabela.

## Como plugar dados reais

1. Substitua a geração em `src/lib/data.ts` por um carregador (fetch de
   JSON/CSV ou import de arquivo) que devolva o formato do
   `CityDataSchema` — o schema já valida tudo (24 horas, faixas,
   coordenadas, teto de 200 prédios).
2. Mantenha o rótulo de origem dos dados: se forem medições reais, o
   header passa a dizer a fonte e a data da medição em vez de "dados de
   exemplo".
3. Nada mais muda: cena, KPIs, filtros e testes leem o mesmo formato.

## Testes

- `tests/data.test.ts` — dados e schema.
- `tests/model.test.ts` — lógica pura.
- `tests/adversario.test.ts` — entradas hostis.
- `tests/App.test.tsx` — interface (jsdom; a cena 3D cai no fallback
  gracioso sem WebGL — o teste prova que o resto não quebra).
- `scripts/console-check.mjs` — console silencioso com Playwright.

## Segurança (resumo)

Ver `THREAT-MODEL.md` (tabela completa) e `SECURITY.md`. Resumo: nenhum
segredo; CI com Gitleaks + npm audit + Trivy + Semgrep bloqueantes;
Actions por SHA + lockfile; CSP via meta; frame-buster; console
silencioso; validação Zod; sem `innerHTML`/`eval`; sem dado pessoal.
