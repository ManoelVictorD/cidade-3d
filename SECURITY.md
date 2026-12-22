# Política de Segurança — Cidade 3D

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** para vulnerabilidade de segurança.

Reporte por e-mail para **victorduarterabelo@gmail.com** com o assunto
`[cidade-3d] vulnerabilidade`, descrevendo:

1. O que você encontrou e onde (arquivo/linha, versão);
2. Como reproduzir (passo a passo);
3. O impacto que você avalia.

**Prazo de resposta:** até 5 dias úteis para o primeiro retorno.
**Prazo de correção:** vulnerabilidade crítica (bloqueante) em até 24 h após a
confirmação; importante na próxima janela de trabalho. O reporte é
reconhecido no CHANGELOG (se você quiser) e nunca gera retaliação.

## O que este projeto faz com os seus dados

- **Nada sai do seu navegador.** O site é 100% estático: não tem conta, não
  tem servidor, não tem nuvem, não tem telemetria, não tem analytics e não
  envia erro para terceiros.
- **Não há dado pessoal.** Todos os valores exibidos são **dados de exemplo
  (fictícios)**, gerados por curvas-tipo documentadas em `src/lib/data.ts`.
  Não há dado real de nenhum prédio, empresa ou pessoa — nem nos arquivos,
  nem no código, nem nos testes.
- **Sem cookies, sem rastreador.** O site não define cookie e não carrega
  recurso de terceiros (fontes, scripts e estilos são empacotados via npm;
  nenhuma dependência externa no HTML).

## Controles de segurança aplicados

- Gitleaks (histórico completo) + secret scanning + push protection.
- `npm audit --audit-level=high`, Trivy (filesystem) e Semgrep (SAST com
  envio de SARIF) bloqueantes no CI.
- Dependabot alerts + security updates habilitados.
- Actions fixadas por SHA + `actions.lock` verificado no CI.
- CSP via `<meta>` sem diretiva válida só por header; frame-buster em JS
  como compensação anti-framing (ver `THREAT-MODEL.md`).
- Console do navegador totalmente silencioso (A39), verificado com
  Playwright headless.
- Validação de entrada por schema Zod (dados) e normalização de hora e
  busca; o app nunca usa `innerHTML` nem `eval`.

## Plano de resposta a incidente

1. **Quem age:** o mantenedor (Manoel Victor Duarte).
2. **Conter:** se um segredo vazar, ele é revogado e rotacionado
   imediatamente; se uma dependência virar vulnerável, o CI bloqueia o
   deploy e o fix entra na próxima janela (crítico em até 24 h).
3. **Prazo:** vulnerabilidade crítica em até 24 h; importante na próxima
   janela de trabalho.
4. **Comunicar:** quem reportou recebe o retorno por e-mail; correção
   pública registrada no CHANGELOG e no `THREAT-MODEL.md`.
5. **Registrar:** post-mortem curto no repositório (o que aconteceu, o
   que foi corrigido, o que mudou para não repetir).

## Versões suportadas

| Versão | Suporte de segurança |
|---|---|
| 1.0.x (atual: 1.0.0, tag v1.0.0) | Sim, correções de segurança |
| anteriores a 1.0 | Não |

## Release imutável

- Tag publicada nunca é movida, reescrita ou reutilizada. Correção sai
  sempre em versão nova, com incremento de patch no SemVer.
- Artefato de release nunca é substituído: o workflow de release falha
  se a release da tag já existir, sem sobrescrever arquivo publicado.
- Cada release publica SBOM SPDX, arquivo `SHA256SUMS` com o checksum
  SHA-256 dos artefatos e atestação de proveniência do build. Confira o
  checksum antes de usar qualquer artefato baixado.
