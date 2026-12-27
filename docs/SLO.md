# SLO e recuperação: Cidade 3D: Gêmeo digital de energia e ocupação

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (ESP-20, 2026-12-27)

Chama uma pessoa quando a cena 3D parar de abrir de forma
confirmada, sonda apontando a página fora do ar duas vezes ou
conferência automática mostrando a cidade sem renderizar. É urgente
porque a demonstração é a própria página e quem chega encontra tela
morta; é acionável porque a resposta é voltar para a release
anterior e abrir a cena conferindo energia e ocupação; e o impacto
é o que qualquer visitante vê. Quadro lento isolado em aparelho
fraco, sem erro, fica registrado e não chama ninguém.
