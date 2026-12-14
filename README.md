# Cidade 3D — Gêmeo digital de energia e ocupação

> **Gestor não entende consumo de energia e ocupação olhando tabela por prédio.**
> O dado existe, mas não "fala". Aqui a cidade É a interface: altura e cor de
> cada prédio mostram consumo e ocupação, o slider de 24h mostra a cidade
> "respirando" e o ciclo dia/noite mostra quando cada prédio acende e apaga.

**Ao vivo:** https://manoelvictord.github.io/cidade-3d/

![Cidade 3D](https://img.shields.io/badge/dados-exemplo%20fictício-111827)
![Node](https://img.shields.io/badge/node-%3E%3D24.24.0-111827)
![Licença MIT](https://img.shields.io/badge/licença-MIT-FACC15)

## A dor (validada — 6 perguntas)

1. **Quem paga:** gestor de facilities, síndico de condomínio comercial, gestor
   de energia de uma prefeitura ou de uma rede de lojas.
2. **Qual dor:** "não consigo ver onde está o desperdício de energia nem quando
   cada prédio lota — a planilha por prédio não mostra o padrão".
3. **O que ele usa hoje:** tabela/planilha por prédio, relatório mensal em PDF,
   ou nada — o consumo só aparece na conta de luz, no fim do mês.
4. **Quanto vale resolver:** um prédio comercial com consumo anômalo não
   detectado custa centenas a milhares de reais por mês em energia; uma
   ocupação mal distribuída custa salas vazias e equipes no lugar errado.
5. **Como ele descobre o produto:** GitHub, portfólio e LinkedIn do autor.
6. **Menor entregável que prova o valor:** esta cidade 3D navegável — em 30
   segundos o gestor vê qual prédio é o problema, a que horas, e o quanto
   ele destoa da média.

## O que o projeto faz

- **Cidade 3D navegável (Three.js):** 24 prédios de um distrito fictício,
  com ruas, praça, árvores e postes. Arraste para girar, role para zoom,
  clique num prédio para ver o detalhe.
- **Altura = consumo, cor = ocupação** (ou o inverso, num toque): a altura
  de cada prédio é o consumo de energia na hora; a cor é a ocupação
  (ardósia → amarelo elétrico → laranja → vermelho). Um prédio alto e
  vermelho é um consumo anômalo — salta aos olhos.
- **Slider de 24h + reproduzir o dia:** arraste a hora ou aperte ▶ e veja a
  cidade acordar, trabalhar e apagar as luzes. O pico do dia e o prédio de
  maior consumo aparecem no HUD.
- **Ciclo dia/noite:** sol, céu e janelas acesas seguem a hora — de dia, a
  cidade é clara; de noite, só os prédios ocupados brilham. Modo automático
  (segue o slider) ou forçado (Dia/Noite).
- **HUD com KPIs:** consumo total da cidade na hora, ocupação média, prédio
  de maior consumo, pico do dia, energia total do dia, prédios acima da média.
- **Filtros por tipo de prédio, busca por nome e "só acima da média":**
  prédio fora do filtro fica esmaecido, nunca some do mapa.
- **Detalhe do prédio:** consumo e ocupação na hora, classificação contra a
  média da cidade, consumo do dia, pico do dia, kWh/m² e gráfico horário
  (SVG) das 24h com marcador na hora atual.
- **Câmeras:** Aérea, Rua e Topo, em um toque.
- **Tabela acessível:** os mesmos dados em texto (WCAG — todo gráfico 3D
  precisa de equivalente legível).

## Como usar

```bash
npm ci
npm run dev      # abre em http://localhost:5173
npm test         # testes (Vitest)
npm run build    # build de produção em dist/
npm run preview  # serve o build em http://127.0.0.1:4173
npm run console-check  # A39: console do navegador totalmente silencioso
```

Abra o site, arraste o slider de hora (ou aperte ▶), clique num prédio.
Para comparar: mude "Altura mostra" para **Ocupação** e veja a cidade
reordenar — agora a altura é quem está cheio e a cor é quem consome.

## Stack

| Camada | Tecnologia | Por quê |
|---|---|---|
| 3D | Three.js 0.182 | WebGL direto, sem camada declarativa — controle total do loop |
| App | React 19 + Vite 6 + TypeScript | Padrão do programa; build rápido, tipos estritos |
| Estado | Zustand | Store única (simulação → HUD + cena), mesmo padrão do WareTrack |
| Validação | Zod | O dado de exemplo é validado por schema na carga (fail-closed) |
| Testes | Vitest + Testing Library + jsdom | Unitários, adversários e de interface |
| Console | Playwright (playwright-core) | Leitura real do console no Chromium headless (A39) |
| CI/CD | GitHub Actions + GitHub Pages | Build, testes, Gitleaks, npm audit, Trivy, Semgrep, Scorecard |

## Fontes e limites honestos

**Os dados são de exemplo (fictícios).** Não são medições reais de nenhum
prédio, bairro ou cidade. O distrito ("Distrito do Carmo") e a cidade são
inventados. Cada prédio tem um pico (kW) e uma área (m²) compatíveis com o
seu tipo e porte, e cada hora é calculada assim:

```
consumo[h]  = pico × fator_da_curva_tipo[h] × jitter determinístico (0,92–1,08)
ocupação[h] = fator_da_curva_tipo[h] × jitter, limitado a 0–100%
```

As curvas-tipo (24 fatores por tipo de prédio) estão em
`src/lib/data.ts` e foram desenhadas a partir do comportamento conhecido
de cada uso: escritório concentra consumo em horário comercial, residencial
concentra à noite, hospital é alto e plano o dia todo, escola só funciona
de dia. **Não há fonte externa de medição porque não há medição** — o
objetivo do projeto é a visualização, não o dado. Para usar com dados
reais, troque `src/lib/data.ts` por um carregador dos seus dados (o schema
Zod já valida o formato — ver `docs/architecture.md`).

**Limites honestos:**

- O projeto não se conecta a medidor, BMS ou API de energia — é uma
  demonstração de visualização com dados sintéticos.
- A altura usa escala de raiz quadrada (um prédio que consome 4× mais não
  fica 4× mais alto, senão a cidade fica ilegível) — a cor completa a
  codificação.
- Não há persistência: filtros e hora vivem só na sessão.
- O app é 100% local: não coleta dado pessoal, não usa cookie, não chama
  API externa.
- WebGL é necessário para a cena 3D; sem ele, o app mostra um aviso e os
  KPIs, filtros e tabela continuam funcionando.

## Testes

```bash
npm test
```

- `tests/data.test.ts` — o conjunto de dados: schema, 24 valores por
  prédio, faixas, curvas-tipo por uso, rejeição de dado inválido.
- `tests/model.test.ts` — lógica pura: hora, altura/cor, KPIs, filtros,
  busca sem acento.
- `tests/adversario.test.ts` — teste adversário: dado hostil, string
  gigante, NaN/Infinity, tipo errado, hora inválida — nada quebra.
- `tests/App.test.tsx` — interface: montagem, slider, reprodução, troca
  de modo, tabela, busca, filtros, seleção de prédio.
- `scripts/console-check.mjs` — A39: abre o build no Chromium headless
  (Playwright) e exige console **totalmente silencioso** (0 mensagens)
  no carregamento e na interação básica.

## Segurança

- Nenhum segredo no código (Gitleaks com histórico completo no CI).
- `npm audit --audit-level=high`, Trivy (fs) e Semgrep (SAST com SARIF)
  bloqueantes no CI; Dependabot alerts + security updates, secret
  scanning + push protection habilitados no repositório.
- Actions fixadas por SHA + `actions.lock` verificado no CI; permissões
  mínimas do `GITHUB_TOKEN`; zizmor auditando os workflows.
- CSP via `<meta>` (o Pages não permite header) — **sem** `frame-ancestors`
  na meta (diretiva válida só por header; na meta ela gera aviso no
  console e falsa sensação de proteção). A proteção anti-framing é o
  frame-buster em JS (`src/main.tsx`), registrado no `THREAT-MODEL.md`.
- Console do navegador totalmente silencioso (regra 24 / A39), verificado
  por leitura real com Playwright headless.
- Nenhuma dependência externa sem SRI — na verdade, nenhuma dependência
  externa: tudo é empacotado localmente (fontes via `@fontsource`).
- Validação de entrada: o dado é validado por schema Zod; a hora é
  normalizada (0–23); a busca é limitada a 80 caracteres; o app nunca
  usa `innerHTML` nem `eval`.
- Veja `SECURITY.md` (como reportar vulnerabilidade) e `THREAT-MODEL.md`
  (ameaças, controles e o mapa OWASP Top 10:2025).

## Arquitetura

Ver `docs/architecture.md` — decisões, diagrama de módulos, fluxo de
dados e como plugar dados reais.

## Roadmap

- [ ] Carregar os próprios dados (CSV/JSON) no navegador, validados pelo
      mesmo schema Zod.
- [ ] Comparar dois dias (hoje × ontem) com delta por prédio.
- [ ] Exportar o relatório do dia (PDF) com os KPIs e os 5 maiores consumos.
- [ ] Modo "anomalia": destacar só os prédios acima de 2× a média.

## Licença

MIT — ver `LICENSE`.

## Canário de detecção (A49)

Este repositório tem um canário de detecção (tripwire) plantado: https://canarytokens.com/stuff/jmch5tiw1gkxl3p2l6t1n6k78/post.jsp,

Se essa URL for acessada, um alerta é disparado para o mantenedor — é o alarme de que alguém está sondando o repositório. Não acesse a URL do canário.


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).
