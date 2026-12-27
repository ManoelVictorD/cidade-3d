# Especialistas por disciplina — cidade-3d

Vereditos ESP-01–21 (A110/F93, ordens Manoel 2026-12-17 09:09 e 09:15), re-verificados na
varredura semanal 2026-12-21 sobre a arvore desta passada, amarrados ao HEAD base `bfeef2c7986d3603e821a38257e6252f8e8d53be` (commit desta passada, HEAD final e
CI registrados no varredura semanal 2026-12-21). Domínio: gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite.

Especialista aqui é profissional completo da disciplina: cada veredito prova repertório
(referência de elite citada e usada), método nomeado, critério verificável
(rubrica/threshold/ferramenta), ferramenta real executada e evidência bruta amarrada ao
HEAD. Veredito sem repertório/método/critério seria NÃO PASSA do próprio especialista;
divergência se resolve por evidência/critério da disciplina, nunca por média.
Departamento aplicável reprovado é corrigido na mesma frente até aprovar; N/A só por
superfície inexistente nomeada.

| ID | Departamento | Veredito | Referência → método/critério → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | referência de elite: Jobs-to-be-Done (Christensen) + Working Backwards (Amazon) → método/critério verificável: critérios de aceite verificáveis por dor real; nada sem usuário nomeado → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: suíte do repo + README de uso real; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-02 | Arquitetura de software | PASSA | referência de elite: Clean Architecture (Martin) + ADRs (Nygard) + arc42 → método/critério verificável: fronteiras explícitas, dependência apontando para o domínio, decisão registrada → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: estrutura do repo + docs/DESIGN.md; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-03 | UX/UI/design system | PASSA | referência de elite: awesome-design-systems + shadcn/ui (tokens) + Butterick (tipografia) → método/critério verificável: identidade própria do domínio, tokens CSS reais, hierarquia legível a 1440/768/390 → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: screenshots olhados nos 3 viewports + folha de contato do grupo; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-04 | Front-end | PASSA | referência de elite: web.dev (Core Web Vitals) + Motion (reduced-motion) → método/critério verificável: console-zero, estados carregando/vazio/erro exercitados, overflow horizontal zero → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: scripts/qa-visual.mjs no CI (Playwright); HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-05 | Back-end/API | N/A — superfície inexistente: sem back-end/API (100% navegador) | referência: roster A110 → decisão: não aplicar sem superfície nomeada → evidência: inventário da árvore do HEAD base `bfeef2c7986d` |
| ESP-06 | Dados/BI | PASSA | referência de elite: dbt/analytics engineering + data contracts → método/critério verificável: fonte, frescor e linhagem nomeados; agregado recalculável do bruto → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: testes de proveniência/golden dos dados; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-07 | Mobile | PASSA | referencia de elite: WCAG 2.2 AA alvo de toque + A149 (44x44) -> metodo/criterio verificavel: larguras 320/390 renderizadas sem overflow nem sobreposicao, alvos de toque de 44px medidos -> decisao neste dominio: chips/botoes elevados de 32px para 44px na varredura semanal 2026-12-21 -> evidencia bruta: screenshot 320/390 olhados, medicao de retangulos, regressao tests/regressao-overflow-320-2026-12-21.test.ts; HEAD base `bfeef2c7986d` |
| ESP-08 | Desktop | N/A — superfície inexistente: sem desktop | referência: roster A110 → decisão: não aplicar sem superfície nomeada → evidência: inventário da árvore do HEAD base `bfeef2c7986d` |
| ESP-09 | IoT/embarcado | N/A — superfície inexistente: sem firmware | referência: roster A110 → decisão: não aplicar sem superfície nomeada → evidência: inventário da árvore do HEAD base `bfeef2c7986d` |
| ESP-10 | Cloud/DevOps/SRE | PASSA | referência de elite: Google SRE (SLI/SLO, error budget) + DORA → método/critério verificável: CI reprodutível, custo zero, deploy com rollback conhecido → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: workflows do HEAD verdes; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-11 | Segurança ofensiva | PASSA | referência de elite: OWASP WSTG + MITRE ATT&CK + abuso de domínio → método/critério verificável: abuse cases do domínio testados, não só checklist genérico → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: testes adversariais/fuzz da suíte; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-12 | Segurança defensiva/AppSec | PASSA | referência de elite: OWASP ASVS + CodeQL/Semgrep + pip-audit/npm audit → método/critério verificável: zero alerta aberto sem causa-raiz corrigida; segredo fora do repo → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: SAST/SCA no CI do HEAD; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | referência de elite: LGPD + NIST AI RMF + minimização por desenho → método/critério verificável: dado pessoal mínimo, finalidade nomeada, decisão automatizada explicável → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: revisão de superfície de dados do repo; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-14 | QA/testes | PASSA | referência de elite: matriz de camadas (unidade→E2E) + testes antecipatórios A109 → método/critério verificável: ≥2 técnicas reais (metamórfico/golden/combinatorial/proveniência), cobertura com ratchet → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: suíte completa + antecipatórios no CI; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21. resolução ESP-14 2026-12-21: 9 linhas GAP da MATRIZ-TESTES fechadas (4 teste novo no CI, 3 evidência existente citada, 2 N/A por superfície); matriz sem GAP. |
| ESP-15 | Performance | PASSA | referência de elite: web.dev budgets + medição antes/depois → método/critério verificável: budget numérico no CI, regressão reprova → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: perf-budget/elevação do repo; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-16 | Acessibilidade | PASSA | referência de elite: WCAG 2.2 AA + axe-core (Deque) → método/critério verificável: zero violação critical/serious nos 3 viewports, teclado e foco visível → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: axe no qa-visual (teto 0); HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-17 | Código limpo/higiene | PASSA | referência de elite: A107 + lint/type reais (ruff/mypy/tsc conforme stack) → método/critério verificável: sem monolito >800 sem justificativa, sem pendência órfã, dependência pinada → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: lint/typecheck no CI; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-18 | Documentação/DX | PASSA | referência de elite: Diátaxis + README executável → método/critério verificável: exemplo que roda como escrito, decisão e limite nomeados → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: README/docs conferidos contra o código; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-19 | Release/supply chain | PASSA | referência de elite: SLSA + SBOM (CycloneDX) + pinning com hash/lockfile → método/critério verificável: build reproduzível, rollback por revert, nenhuma dependência flutuante nova → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: lockfiles + workflows do HEAD; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-20 | Observabilidade/incidente | PASSA | referência de elite: Google SRE (postmortem sem culpa) + runbook → método/critério verificável: falha visível e acionável, nunca silenciosa; erro com recuperação na UI → decisão neste domínio (gêmeo digital 3D de energia/ocupação (React+Three.js), céu dia/noite): aplicar o critério sem diminuir padrão, corrigindo na mesma frente o que reprovar → evidência bruta: estados de erro exercitados no QA; HEAD base `bfeef2c7986d`, commit e CI desta passada no varredura semanal 2026-12-21 |
| ESP-21 | Dados/ML/IA | N/A — superfície inexistente: sem ML/IA | referência: roster A110 → decisão: não aplicar sem superfície nomeada → evidência: inventário da árvore do HEAD base `bfeef2c7986d` |

Reverificação: reauditoria mecânica `--only cidade-3d` e CI do novo HEAD após o push;
divergência reabre o departamento na mesma frente (ciclo reprovar→corrigir→publicar→CI→reauditar).

## Fechamento varredura semanal 2026-12-21 (re-amarracao de HEAD)

Os vereditos ESP-01-21 acima foram registrados sobre a base
`bfeef2c7986d`; outra frente moveu o HEAD depois (`c64fb83` toque
44px, `054247f` CLS 1024, `bd81c0f` fechamento frente C). Esta
secao re-amarra o fechamento ao HEAD auditado
`bd81c0f44d36502f9d203aa267e0bfb6e235f762`, relido ao vivo com
snapshot local limpo e sincronizado, CI desse HEAD verde e Pages
200, sem apagar o historico acima. Departamentos exercidos de novo
nesta passada sobre essa arvore: ESP-15 Performance (CLS medido
1024=0,0078 em 3/3 runs e maximo 0,0078 nas 7 larguras, teto 0,1;
budget medido 129298/157658 bytes), ESP-16 Acessibilidade (axe 0
violacoes em 390/1024/1440, contraste AA 72 nos aprovados e 3
incomplete sobre canvas calculados em 10,79:1 e 7,37:1 no pior
caso, foco de teclado com outline de 3px, alvo de toque efetivo
minimo de 44px incluindo o label do checkbox de 144x44px provado
por clique), ESP-07 Mobile e ESP-04 Front-end (overflow 0px,
sobreposicao zero e console zero nas 7 larguras 320-1920,
qa-visual verde com baseline diff 0,000%). Vereditos detalhados e
tentativas de refutacao cetica em docs/AUDITORIA-ESPECIALIZADA.md,
secao de fechamento da varredura semanal 2026-12-21 sobre bd81c0f.

## 2026-12-22 frente G (ESP-19 release/supply chain + ESP-17 higiene)

- SECURITY.md: tabela de versões suportadas coerente com a versão real
  (1.0.0, tag v1.0.0), canal de reporte e prazo de resposta conferidos, política
  de release imutável registrada (tag nunca reescrita, correção em
  versão nova, SBOM + SHA256SUMS + atestação de proveniência).
- release.yml: removido o fallback com sobrescrita de artefato
  publicado; release existente faz o workflow falhar.
- ESP-17: gate Knip 6.57.0 no CI (npm run knip apos npm ci), knip.json com entry de scripts, testes e fuzz; baseline 2026-12-22 achou 5 exports mortos (HOURS, MIN_HOUR, MAX_HOUR, EncodingMode, NightMode), corrigidos removendo o export e mantendo o uso interno, com typecheck e 89 testes verdes; excecoes nomeadas: axe-core e pngjs carregados de forma dinamica por scripts/qa-visual.mjs.

## Passada ESP-08 a ESP-14 de 2026-12-25 (baseline A175)

HEAD base conferido ao vivo antes da aplicação:
`38dfba1c35661a4476fdb2ce7928e82562b0855e`. Produto: gêmeo digital 3D de bairro com consumo de energia e ocupação de exemplo. N/A só por superfície
inexistente nomeada na própria linha; nenhum repositório pulado.

| Disciplina | Veredito | Decisão e evidência |
|---|---|---|
| ESP-08 | N/A | sem aplicativo desktop e sem shell.openExternal; é página web com cena 3D |
| ESP-09 | N/A | sem firmware, dispositivo ou produto IoT; os prédios são exemplo gerado, sem sensor real |
| ESP-10 | PASSA | seção de comando de incidente acrescentada em INCIDENT-RESPONSE.md |
| ESP-11 | N/A | sem servidor próprio, host virtual, link absoluto gerado, cache compartilhado ou redefinição de senha; publicação estática no GitHub Pages |
| ESP-12 | PASSA | linha de base por ajuste registrada nesta seção e conferida contra index.html e src/lib |
| ESP-13 | PASSA | PRIVACY.md ganhou direitos do art. 18, canal, gratuidade e registro; dado de exemplo sem pessoa declarado |
| ESP-14 | PASSA | tests/tabela-decisao-esp14.test.ts executa 8/8 colunas viáveis de consumptionClass |

Referências: ESP-08 Electron, abertura externa validada só para
protocolo e destino nomeados. ESP-09 ETSI EN 303 645, item 5.2,
política pública de divulgação de vulnerabilidade de IoT. ESP-10
Google SRE Workbook, comando de incidente com papéis nomeados.
ESP-11 OWASP WSTG-INPV-17, injeção no cabeçalho Host. ESP-12 NIST
SSDF PW.9, configuração segura por padrão. ESP-13 LGPD art. 18,
direitos do titular sem custo. ESP-14 ISTQB, item 4.2.3, tabela de
decisão com cobertura medida pelas colunas viáveis.

### Linha de base de configuração segura por padrão (ESP-12)

Conferida contra o código neste HEAD. Ajuste que sair desta linha
exige atualizar esta tabela na mesma passada.

| Ajuste | Valor padrão neste produto | Por que é o padrão seguro |
|---|---|---|
| Rede e embutimento | CSP em index.html com script-src 'self', connect-src 'self', object-src 'none' e base-uri 'self' | script só do próprio site e sem objeto embutido |
| Estilo | style-src 'self' com 'unsafe-inline' registrado como ajuste conhecido da interface | exceção só de estilo, sem liberar script; fica nomeada para não virar folga silenciosa |
| Dado de exemplo | schema valida cada prédio e a série de 24 horas antes de montar a cena | prédio fora do formato não entra na cena |
| Hora da cena | normalizeHour prende a hora de 0 a 23 e devolve 12 para entrada inválida | slider ou parâmetro adulterado não quebra a cena |

### Tabela de decisão (ESP-14)

consumptionClass em src/lib/model.ts: condições consumo válido, média válida e razão entre consumo e média nas faixas de até 0,5, entre 0,5 e 1,25, de 1,25 a 2 e de 2 para cima. Colunas viáveis exercidas: 8 de 8 (cada faixa, as fronteiras exatas de 0,5, 1,25 e 2, consumo não finito e média zero ou negativa). Cobertura medida: 8/8 colunas executadas em tests/tabela-decisao-esp14.test.ts.

## ESP-15 a ESP-21 (2026-12-27)

- ESP-15 N/A: a cidade é geometria 3D desenhada na hora no canvas,
  com prédio, energia e ocupação calculados. Não há imagem de
  conteúdo em raster na página, então `srcset` não tem o que declarar.
- ESP-16 PASSA: página única com título descritivo, gêmeo digital de
  energia e ocupação, conferido no `index.html`. A cena muda por
  dentro, sem virar página nova.
- ESP-17 PASSA: varredura completa incluindo `scripts/qa-visual.mjs`,
  onde cinco capturas vazias engoliam falha de estilo de congelamento,
  fontes, espera de texto, estado carregando e navegação. Todas agora
  registram aviso nomeado no stderr, sem mudar critério de reprovação.
- ESP-18 PASSA, criado nesta passada: `.env.example` lista
  `FUZZ_RUNS`, `QA_SHOTS_DIR`, navegador da QA e `ESP14_ROOT`,
  opcionais e sem valor real. A cena não lê variável nenhuma.
- ESP-19 PASSA, conferido no conteúdo do `ci.yml`: revisão de
  dependência em pull request, SHA completo da action e
  `fail-on-severity: high`.
- ESP-20 PASSA: critério de chamar pessoa no `docs/SLO.md` para cena
  que para de abrir de forma confirmada, com quadro lento isolado
  fora do chamado.
- ESP-21 N/A: energia e ocupação saem de modelo físico e regra
  determinística sobre os prédios, não de modelo treinado com dado.
  Sem treino e sem serviço, não há esquema para cruzar.
