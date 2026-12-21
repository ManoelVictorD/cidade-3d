# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/cidade-3d/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: família gêmea: mesmo esqueleto visual dos pares, só mudava a cor
Correção: camada de personalidade própria (mapa de bairro): tipografia, forma, textura e motivo do domínio
Regressão: tests/test_design_personalidade.py ou design-personalidade.test.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `2822376` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 02) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (mapa de bairro) na folha de contato 02; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 21 elementos interativos, foco de teclado em BUTTON:Residencial, overflow 0px, erros de console 0; tablet: HTTP 200, 21 elementos interativos, foco de teclado em BUTTON:Residencial, overflow 0px, erros de console 0; mobile: HTTP 200, 21 elementos interativos, foco de teclado em BUTTON:Residencial, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |


## Auditoria 2026-12-21: AUD-02/A149 + AUD-04 CLS (Frente A)
Overflow 320 (input até 336) e sobreposição em 1024 corrigidos:
busca/input encolhem, chips quebram. OverflowX 0 em
320/390/768/1024/1440, console zero, screenshot olhado. CLS tablet
0,227 (troca de fonte) corrigido com fallback métrico: CLS local
0,003/0,005/0,002 em 1440/768/390. Regressão em tests/.
AUD-01/03/06/07/08 PASSA (mantidos); AUD-02/04/05/09 PASSA.

## Varredura semanal 2026-12-21: re-veredito sobre o HEAD base `bfeef2c7986d`

Base relida ao vivo antes desta passada (o commit desta secao avanca o
HEAD; CI do HEAD final e snapshot sincronizado sao a prova de amarracao).
Metodo: build local do HEAD base servido e renderizado em Chromium
headless nas larguras 320/390/768/1024/1440, rolagem ate o fim,
screenshot de topo e fim olhados um a um, medicao de retangulos de
todos os 22 elementos interativos (sobreposicao par a par), overflow
horizontal, console e qa-visual do repo (axe, estados, baseline).

| Auditor | Veredito | Evidencia |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Personalidade mapa de bairro conferida na folha de contato e no detector de semelhanca semanal: maior score contra qualquer irmao 0,51 (teto de alerta 0,55, arquétipo 0,70), vizinhos nomeados em docs/DESIGN.md; a cena 3D e a interface, nao hero generico nem molde recolocado; screenshot 1440 olhado nesta passada |
| AUD-02 Layout visual | PASSA | Layout medido nas 5 larguras 320/390/768/1024/1440: sobreposicao entre interativos zero (input de busca x botao Residencial em w1024 sem contato: input ate 983px, Residencial em linha propria 647-691px), overflow horizontal 0px, texto cortado zero, screenshot topo/fim olhados; alvo de toque corrigido para 44px nesta passada (chips mediam 32px) com regressao em tests/regressao-overflow-320-2026-12-21.test.ts e baseline 1440 atualizada apos revisao visual |
| AUD-09 Cetico | PASSA | Refutacao cetica independente tentada em 4 frentes: (1) sobreposicao input x Residencial w1024 re-medida par a par nos 22 interativos, nao reproduziu; (2) alvo de toque abaixo de 44px reproduziu (chips 32px, play 40px, skip-link 42px) e foi corrigido na mesma passada, re-medido em 44px; (3) texto cortado por scrollWidth maior que clientWidth, zero ocorrencias; (4) personalidade generica refutada pelo score de semelhanca 0,51 e pelo motivo mapa de bairro; qa-visual completo verde (axe 0 graves, console zero, estados carregando/vazio/erro) |

## Refutacao AUD-09 e re-verificacao AUD-04 - 2026-12-21 (CLS 1024)

Base: HEAD remoto `c64fb83c0d812ccc15d924fa276985d948ededb8` relido ao
vivo antes da correcao (quota GitHub 3924/5000 restantes). O cetico
AUD-09 refutou o PASSA anterior: CLS em 1024px de 0,179 local
espelhado (3/3 runs) e 0,268 interceptado nas Pages, acima do teto
0,1, com shifts em .type-chips/.workspace; a frente tinha medido
depois so 390/768/1440. Reproduzido local servindo a interface real
(build do HEAD base): CLS 1024 de 0,158/0,179/0,179.

Causa raiz: os chips medem 660px na fonte fallback e 685px na Inter.
Em 1024px a largura interna dos filtros e 944px: com 660px os chips
cabiam ao lado da busca encolhida e, apos a troca de fonte, com
685px quebravam para a segunda linha, deslocando .workspace.

Correcao (identidade, overflow 320 e fallback metrico preservados):
ate 1044px a busca nasce em linha propria, que ja era o layout
final nessa faixa, e a largura de .type-chips fica reservada em
min(685px,100%), a medida final. Regressao nomeada CLS 1024 em
tests/regressao-overflow-320-2026-12-21.test.ts.

Re-verificacao local (interface real servida, 3 runs por largura,
screenshot 1024 olhado, console limpo em todas):
CLS 320: 0,002; 390: 0,0022; 768: 0,0066; 1024: 0,0078 (3/3);
1280: 0,0041; 1440: 0,0035; 1920: 0,002. Overflow horizontal 0 nas
sete larguras. AUD-04 PASSA na re-verificacao pos-refutacao.

Fechamento da refutacao na auditoria quintupla de 2026-12-21 (frente C):
re-medicao independente servindo o build do HEAD corrigido e nas Pages
ao vivo, 3 repeticoes por largura, console limpo e overflow zero.

| Auditor | Veredito | Evidencia |
|---|---|---|
| AUD-04 Acessibilidade/performance | PASSA | CLS medido 1024px de 0,1792 para 0,0078 (3/3 local e 3/3 ao vivo); 320=0,0021, 390=0,0022, 768=0,0066, 1280=0,0041, 1440=0,0035, teto CLS 0,1; regressao nomeada em tests/regressao-overflow-320-2026-12-21.test.ts |
| AUD-09 Cetico independente | PASSA | Refutacao reproduzida com shifts em .type-chips/.workspace, causa corrigida na raiz e segunda verificacao independente nas 6 larguras e nas Pages ao vivo em 2026-12-21 |

## Fechamento varredura semanal 2026-12-21: re-verificacao sobre bd81c0f

Base auditada: HEAD remoto `bd81c0f44d36502f9d203aa267e0bfb6e235f762`
relido ao vivo antes da medicao e antes do registro (snapshot local
limpo e sincronizado nesse HEAD; CI desse HEAD verde nos 10 workflows
e Pages respondendo 200). O veredito anterior tinha sido registrado
sobre `bfeef2c`/`c64fb83` e outra frente moveu o HEAD depois
(`054247f` CLS 1024, `bd81c0f` fechamento frente C), por isso a
re-verificacao abaixo foi exercida de novo, do zero, sobre a arvore
de `bd81c0f`: build local desse HEAD servido e medido no navegador
real (Playwright/Chromium), qa-visual completo do repo e medicao
propria de CLS/axe/contraste/toque/sobreposicao.

Medido nesta passada: qa-visual verde nos 3 viewports (axe 0
violacoes, console zero, overflow 0px, baseline visual diff 0,000%,
estados carregando/vazio/erro exercitados); axe proprio em
390/1024/1440 com 0 violacoes e 0 graves, contraste com 72 nos
aprovados e 3 nos incomplete sobre o canvas (relogio e dica da cena),
calculados a mao no pior caso de fundo: texto #f8fafc sobre
rgb(17 24 39 / 0.85) composto sobre branco = 10,79:1 e acento
#facc15 = 7,37:1, acima do AA; CLS 320=0,0019, 390=0,0023,
768=0,0066, 1024=0,0078 (3/3 runs), 1280=0,0041, 1440=0,0035,
1920=0,002, teto 0,1; performance budget medido 129298 bytes de
157658 bytes (scripts/performance-budget.mjs, folga 28360 bytes);
console zero em todas as larguras medidas.

| Auditor | Veredito | Evidencia |
|---|---|---|
| AUD-04 Acessibilidade/performance | PASSA | axe 0 violacoes e 0 graves em 390/1024/1440, contraste AA com 72 nos aprovados e 3 incomplete sobre canvas calculados em 10,79:1 e 7,37:1 no pior caso, CLS medido 1024=0,0078 (3/3) e maximo 0,0078 nas 7 larguras contra teto 0,1, budget medido 129298/157658 bytes, tudo sobre o HEAD bd81c0f44d36 em 2026-12-21 |
| AUD-09 Cetico independente | PASSA | tentativas de refutacao reais sobre bd81c0f44d36 em 2026-12-21: (1) CLS 1024 do defeito anterior re-medido 3/3 em 0,0078, sem reproduzir; (2) alvo de toque abaixo de 44px procurado nos 22 interativos das 7 larguras, unico elemento de 16px e o checkbox cujo alvo efetivo e o label de 144x44px, provado por clique na borda do label alternando o estado; (3) sobreposicao par a par entre interativos zero nas 7 larguras; (4) overflow horizontal 0px e texto cortado zero nas 7 larguras; (5) foco por teclado com outline solido de 3px nos 8 primeiros Tabs; (6) contraste incomplete do axe recalculado a mao acima do AA; segunda verificacao registrada sem defeito novo |
