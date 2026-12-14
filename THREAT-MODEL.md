# Modelo de Ameaças — Cidade 3D

> Categoria do projeto (baseline §3): **site estático / dashboard sem dados
> de usuário**. Vale a seção 1 (A1–A39) + as adaptações da seção 3. A seção 2
> (back-end/dados de usuário) **não se aplica**: não há login, banco, dado
> pessoal, pagamento, upload ou API própria — ver a tabela de N/A no fim.

Data da análise: 2026-12-09. Autor: Pôti (builder), para Manoel Victor Duarte.

## 1. Ativos e superfície de ataque

| Ativo | Valor | Superfície |
|---|---|---|
| Site estático no GitHub Pages | É o produto | HTML/JS/CSS servidos pelo Pages |
| Código-fonte e workflows no GitHub | Reputação + cadeia de suprimentos | CI, Actions, lockfiles |
| Dados de exemplo (fictícios) | Baixo — não são reais | `src/lib/data.ts` (gerado por curvas-tipo) |
| Navegador do visitante | Integridade da sessão de navegação | CSP, frame-buster, dependências empacotadas |

**Não há:** conta, senha, token, dado pessoal, pagamento, upload, API,
banco, cookie, analytics ou telemetria. O pior caso de um defeito aqui é
um site que mente (dado errado) ou que quebra no navegador do visitante —
não um vazamento.

## 2. Ameaças e controles

| # | Ameaça (OWASP Top 10:2025) | Controle | Verificação |
|---|---|---|---|
| 1 | Segredo commitado (A03 — cadeia de suprimentos) | Gitleaks com `fetch-depth: 0` bloqueante no CI; secret scanning + push protection no repo; nenhum segredo existe no projeto | CI verde; `GET /repos/.../cidade-3d` → `security_and_analysis` |
| 2 | Dependência vulnerável (A03) | `npm audit --audit-level=high` + Trivy fs (CRITICAL/HIGH) bloqueantes; Dependabot alerts + security updates; lockfile versionado; `npm ci` no CI | CI verde; 0 alerts HIGH/CRITICAL abertos |
| 3 | Pacote malicioso (A36 — MAL-*) | Dependabot alerts cobrem ghsa-malware; lockfile conferido contra as versões comprometidas conhecidas (ChainDrop/Shai-Hulud: `flat-cache@6.1.24`, `file-entry-cache@11.1.6/11.1.7`, `keyv@6.0.0`, `cacheable-request@13.0.20`, `cacheable@2.5.1`, `cache-manager@7.2.10`); `npm ci` com lockfile, nunca `npm install` solto | `grep` no lockfile retorna vazio para as versões listadas |
| 4 | Defeito de código — XSS/injeção (A05) | Semgrep SAST (ERROR bloqueia) + SARIF no code scanning; o app nunca usa `innerHTML`, `eval` ou `dangerouslySetInnerHTML`; dados validados por Zod; React escapa texto por padrão | CI verde; 0 alerts error abertos |
| 5 | Clickjacking / framing (A02 — misconfiguration) | O Pages não permite header, então `frame-ancestors` **não** vai para a meta CSP (na meta ele é ignorado e gera aviso no console — A39). Compensação real: frame-buster em JS (`src/main.tsx`) com try/catch silencioso | Leitura real do console (0 mensagens); teste manual em iframe |
| 6 | CSP fraca / recurso externo comprometido (A02) | CSP via `<meta>` restritiva (`default-src 'self'` etc.); **nenhuma** dependência externa no HTML — fontes, scripts e estilos são empacotados localmente | Ler `index.html`; 0 URLs externas |
| 7 | Workflow comprometido (A34) | Actions fixadas por SHA + `actions.lock` verificado no CI; zizmor auditando workflows; nenhum workflow processa texto não confiável (sem `pull_request_target`, sem interpolar `github.event` em shell); permissões mínimas por job; `persist-credentials: false` nos checkouts | CI verde; `grep pull_request_target` vazio |
| 8 | Dado inconsistente quebra o app (A10 — condições excepcionais) | Schema Zod estrito na carga do dado (fail-closed); funções puras totais (entrada inválida vira clamp/fallback, nunca exceção); fallback gracioso sem WebGL e com contexto WebGL perdido (aviso acessível + retomada, 14/12/2026); testes adversários | `tests/adversario.test.ts` e `tests/contexto-webgl.test.ts` verdes |
| 9 | Dado de exemplo confundido com dado real | Rótulo "Dados de exemplo (fictícios)" no header, no footer e no README; metodologia documentada; nenhum número apresentado como medição | Revisão visual |
| 10 | Console com mensagem = integridade duvidosa (A39) | Verificação por leitura real do console com Playwright headless (job `console` no CI + `npm run console-check` local); 0 mensagens no carregamento e na interação | Job `console` verde; log com 0 mensagens |
| 11 | Runtime desatualizado (A32) | Node pinado em 24.24.0 (`engines` + CI `setup-node`); versão com o patch de segurança de 09/dez/2026 | `node --version` ≥ 24.24.0 no CI |
| 12 | SBOM/proveniência (A25, P2) | SBOM CycloneDX gerado no CI e publicado como artefato (retenção 90 dias) | Artefato `sbom-cyclonedx` no run |
| 13 | Monitoramento (A28, P2) | Workflow `uptime.yml` (check horário do Pages + issue de alerta) | Run horário verde |
| 14 | Intrusão/uso indevido sem detecção (A49, P2) | Canary token URL plantada em 11/12/2026 — URL: https://canarytokens.com/stuff/jmch5tiw1gkxl3p2l6t1n6k78/post.jsp, alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial) | URL neste THREAT-MODEL; alerta por e-mail se a URL for acessada |

## 3. Itens N/A da baseline (com motivo — seção 3)

| Item | Motivo |
|---|---|
| B1 (autenticação), B2 (autorização/RLS) | Não há login, conta ou banco. |
| B3 (TLS lado servidor), B4 (criptografia em repouso) | O site é servido por HTTPS pelo GitHub Pages; não há dado armazenado. |
| B5 (segredos em env) | Não há segredo. O único token (GitHub Actions) vive em GitHub Secret. |
| B6 (audit logging), B7 (LGPD) | Não há ação de usuário para auditar nem dado pessoal coletado. |
| B8 (rate limiting), B9 (validação server-side) | Não há API própria; o host mitiga abuso. A validação de entrada do lado do cliente (A9) vale para os inputs do app. |
| B10 (injeção server-side), B11 (upload), B12 (backup), B13 (pagamentos) | Sem back-end, sem upload, sem pagamento. O conteúdo é o próprio repositório Git (o backup é o histórico). |
| A7 (headers, parte) | N/A no Pages (sem header customizado) — compensado por CSP via meta + frame-buster + zero dependência externa. |
| A18 (Scorecard, P2) | Workflow `scorecard.yml` presente e verde; pontuação acompanhada. |
| A20 (timeout/limite de payload) | Sem servidor/API própria. |
| A24 (container) | Sem Docker. |
| A26 (plano de incidente) | Em `SECURITY.md` (quem, conter, prazo, comunicar, registrar). |
| A27 (domínio) | Sem domínio próprio neste projeto (GitHub Pages). |
| A29 (PWA/service worker) | Não é PWA — não há service worker. |
| A30 (mapa OWASP) | Esta tabela é o mapa: cada ameaça traz a categoria OWASP Top 10:2025. |
| A31 (Security Advisor), A37 (gate RLS), B14–B32 | Sem Supabase/banco — não se aplicam. |
| A33 (descompactação) | O projeto não extrai arquivos. |
| A35 (bots/GitHub Apps), A38 (acesso remoto) | Nenhum bot/App com escrita neste repo; nenhuma ferramenta de acesso remoto envolvida no projeto. |
| M1–M7 (MCP), D1–D5 (desktop) | Não é servidor MCP nem app desktop. |

## 4. Risco residual aceito (registrado, não é "exceção" que dispensa controle)

1. **Frame-buster em vez de header `frame-ancestors`:** o GitHub Pages não
   permite header customizado. O frame-buster impede o framing na prática,
   mas um navegador com JavaScript desligado não o executa. Risco aceito:
   a página não tem login nem ação que mude estado — o pior caso é
   exibição emoldurada. Gatilho de revisita: se o projeto ganhar domínio
   próprio com header, o `frame-ancestors 'none'` entra por header.
2. **Avisos de renderização por software no console-check local:** o
   Chromium headless sem GPU emite avisos de SwiftShader/GL Driver para
   qualquer página com WebGL. A exclusão no script é estreita (só texto de
   renderização por software) e listada no log — nunca escondida. Num
   navegador com GPU esses avisos nem existem.

## 5. Exceções

**Nenhuma.** Nenhum item obrigatório da baseline está em NÃO PASSA. Se um
item não puder ser aplicado, ele é corrigido — nunca registrado como
exceção sem autorização explícita do Manoel para aquele item específico.

## 6. Scorecard (A18, P2 — melhoria, não bloqueia deploy)

Varredura inicial (09/12/2026, logo após o primeiro push): 5 alertas de
code scanning com severidade **None** (nenhum é finding de segurança —
o SAST Semgrep subiu SARIF com 0 findings). Itens e motivo:

| Alerta Scorecard | Situação |
|---|---|
| Fuzzing | Sem fuzzing: site estático sem parser de entrada complexa; a única entrada de texto (busca) é coberta por testes adversários. |
| CII-Best-Practices | Sem selo CII Best Practices — projeto pequeno, sem processo de certificação; N/A. |
| SAST | SAST existe (Semgrep + SARIF no code scanning, 0 findings); o Scorecard não detectou a ferramenta na primeira varredura — re-verificar na próxima varredura (push/semanal). |
| Maintained | Repo criado em 09/12/2026, com commits recentes — re-verificar na próxima varredura. |
| Code-Review | Sem PRs revisados ainda — os PRs do Dependabot aguardam revisão; o próximo PR mergeado com revisão limpa o item. |

Meta: a pontuação só sobe; os itens acima são acompanhados na auditoria
semanal (A18), não são findings de segurança e não bloqueiam o deploy.

## Correções — auditoria 12/12, passadas 3/4 (frente 1, subconjunto B)

Sem gap importante; melhorias aplicadas:

- **Gap 5.1:** `consumptionAt`/`occupancyAt` tratam não-finito/negativo como
  0 (ocupação limitada a 100) — `computeKpis` não propaga NaN nem vaza
  sentinela, mesmo fora do schema.
- **Gap 5.2:** `CityDataSchema` rejeita ids de prédio duplicados.
- **Gap 5.3:** avisos ignorados do console-check sanitizados contra log
  injection, igual aos registrados.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026, revisada em 14/12/2026 (frente 1, bloco A)

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: web estática (React/three.js no GitHub Pages) com dados sintéticos validados por schema e busca local. Sem backend, sem conta, sem dado pessoal real, sem chamada externa.
Nível ASVS (A58): L1 aplicável (estático/sem login). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; fuzz em CI; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | Prevenção: dados sintéticos gerados e validados por Zod (src/lib/data.ts), busca com teto de 80 caracteres (src/lib/store.ts). Detecção: fuzz do modelo (fuzz/fuzz-model.ts) e CodeQL/Semgrep. Teste/evidência: tests/data.test.ts, model.test.ts e adversario.test.ts. |
| 3 | Supply chain/pacote malicioso | aplicável | Prevenção: package-lock.json com npm ci; three.js só no cliente. Detecção: Trivy, Socket, dependency-review e Dependabot npm+actions. Teste/evidência: jobs trivy/socket/dependency-review em ci.yml. |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | Prevenção: React sem dangerouslySetInnerHTML, CSP script-src 'self' e connect-src 'self', frame-buster em src/main.tsx. Detecção: console-check via CDP e ZAP. Teste/evidência: job console em ci.yml e tests/App.test.tsx. |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | Prevenção: visualização pública sem login, sem pedido de credencial ou pagamento. Detecção: canário A49 nominal e security.txt público. Teste/evidência: canary-trava.yml e SECURITY.md. |
| 9 | Segredo vazado | aplicável | Prevenção: nenhum segredo no cliente; dados são sintéticos e públicos. Detecção: Gitleaks + TruffleHog e pre-commit. Teste/evidência: job gitleaks em ci.yml com .gitleaks.toml useDefault. |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend/desktop/mcp) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | aplicável | Prevenção: dataset fixo e limitado, busca com teto, pixelRatio limitado a 2 e dispose completo da cena — sem servidor para sobrecarregar. Detecção: fuzz do modelo com entradas extremas. Teste/evidência: fuzz/fuzz-model.ts e model.test.ts; FPS em aparelho fraco é gap declarado na matriz. |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | Prevenção: actions por SHA + actions.lock, permissões mínimas, sem pull_request_target. Detecção: zizmor, Scorecard e lockfile em CI. Teste/evidência: jobs zizmor/lockfile em ci.yml. |
| 20 | Conta bot/GitHub roubada | aplicável | Prevenção: publicação só pelo pages.yml; CODEOWNERS define dono. Detecção: canário A49, uptime e ZAP. Teste/evidência: INCIDENT-RESPONSE.md. |
| 21 | KEV sem patch | aplicável | Prevenção: lockfile congelado e npm ci reproduzível. Detecção: Trivy + Dependabot npm/actions e KEV×inventário acima; alinhamento three/vite com o bloco aguarda validação registrada. Teste/evidência: job trivy em ci.yml. |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | Prevenção: mantenedor único em CODEOWNERS; nenhum dado de usuário entra no repo. Detecção: Gitleaks no histórico. Teste/evidência: dependency-review em PR. |
| 28 | Físico: tela/dispositivo | aplicável | Prevenção: sem conta nem dado pessoal — tela exposta mostra só a cidade sintética. Detecção: não há sessão para sequestrar. Teste/evidência: dados gerados em src/lib/data.ts, sem persistência de usuário. |
| 29 | Privacidade/LGPD/RIPD | N/A | superfície inexistente: dados sintéticos gerados no código; sem dado pessoal real nem coleta — nunca por improbabilidade |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | aplicável | Prevenção: loop de render lê o store por getState() com dispose determinístico (RAF cancelado, listeners removidos, geometries/materials/renderer descartados) e perda de contexto WebGL tratada com aviso e retomada. Detecção: teste do observador de contexto. Teste/evidência: tests/contexto-webgl.test.ts (14/12/2026) e CityScene.tsx cleanup. |
| 32 | DNS takeover/email spoof | aplicável | Prevenção: site no github.io padrão, sem domínio próprio nem DNS do projeto. Detecção: uptime.yml e canário A49. Teste/evidência: ausência de CNAME no repo. |
| 33 | Localhost/dev server exposto | aplicável | Prevenção: vite.config.ts só porta/strictPort, sem host — dev server em loopback. Detecção: revisão de config e zizmor. Teste/evidência: config conferida na auditoria 14/12/2026. |
| 34 | Extensão editor/navegador maliciosa | aplicável | Prevenção: CSP script-src 'self' e connect-src 'self' limitam injeção de extensão. Detecção: console-check via CDP. Teste/evidência: job console em ci.yml. |
| 35 | Malware que chama LLM/agente atacante | aplicável | Prevenção: sem LLM/agente; busca do usuário é texto filtrado com teto, nunca instrução. Detecção: fuzz do modelo/busca. Teste/evidência: tests/adversario.test.ts. |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente: sem servidor nem log central; nada do usuário é registrado — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | Prevenção: tabela acessível como equivalente completo do 3D, KPIs em texto, aria-label na cena e aviso role=status sem WebGL ou com contexto perdido. Detecção: console silencioso via CDP e ZAP. Teste/evidência: tests/App.test.tsx e docs/MATRIZ-TESTES.md (axe/visual como gaps declarados). |
