# Runbook de operação: Cidade 3D

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Gêmeo digital de energia e ocupação em que a cidade é a interface: altura e cor dos prédios mostram consumo e ocupação, com slider de 24h. Dados de exemplo fictício, rotulados na própria página.

## Subida local

- `npm ci` e `npm run dev` abrem o desenvolvimento em
  `http://localhost:5173`.
- `npm run build` gera `dist/` e `npm run preview` serve o build em
  `http://127.0.0.1:4173`; `npm test` roda o Vitest e
  `npm run console-check` confere o console silencioso.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy GitHub
  Pages), publicando https://manoelvictord.github.io/cidade-3d/ .
- Release sai por tag, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado.
- Antes de publicar: testes verdes, console silencioso e conferência
  visual da cena e dos KPIs, com o rótulo de dado fictício visível.

## Incidente

- Cena vazia ou site fora do ar: confira `pages.yml` na aba Actions e o build local com `npm run preview` antes de corrigir; nunca apresente dado de exemplo como medição real.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
