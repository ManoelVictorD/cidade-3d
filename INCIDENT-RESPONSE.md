# Plano de resposta a incidente — cidade-3d

> Documento curto (baseline A26/A64): quem age, como conter, prazo, como
> comunicar e como registrar. Vale para vulnerabilidade no código, segredo
> vazado, dependência comprometida ou site fora do ar. Exercício tabletop
> simulado registrado em 13/12/2026 (fechamento da auditoria integral);
> próximo exercício trimestral até 2027-03-13.

## 1. Quem age

- **Responsável:** Manoel Victor Duarte (mantenedor do repositório).
- **Canal de reporte:** ver `SECURITY.md` (reporte privado; nunca issue
  pública para vulnerabilidade). Voz/vídeo/rosto não autenticam pedido
  sensível (deepfake — baseline A63): confirmar por canal conhecido.

## 2. Como conter (por tipo)

| Cenário | Contenção imediata |
|---|---|
| Segredo commitado | Revogar/rotacionar **antes** de apagar do histórico; verificar secret scanning + Gitleaks + TruffleHog |
| Dependência vulnerável/maliciosa | Fixar versão corrigida ou remover; match no CISA KEV = correção imediata (A60) |
| Action de CI comprometida | Voltar ao SHA anterior no `actions.lock`; revisar runs afetados; rotacionar segredos se houve exfiltração |
| Site/Pages comprometido ou fora do ar | Reverter o deploy (commit anterior), conferir CSP/security.txt e o console silencioso (A39) |
| Conta GitHub suspeita | Revogar tokens/sessões, revisar acessos e commits recentes, ativar passkey |

## 3. Prazos

- **Crítico (exploração ativa ou segredo vazado):** contenção em até 24 h.
- **Alto:** correção em até 7 dias. **Médio/baixo:** próximo ciclo, com
  registro no THREAT-MODEL.

## 4. Como comunicar

- Usuários: issue/Release notes no GitHub com o que houve, o que foi feito
  e o que cada um deve fazer. Se houver dado pessoal envolvido, avaliar
  comunicação à ANPD e aos titulares conforme a LGPD (ver THREAT-MODEL).

## 5. Como registrar

- Post-mortem curto (o que houve, causa raiz, correção, teste de regressão
  que impede a volta — A69, lição para a baseline) e THREAT-MODEL atualizado
  na mesma passada (baseline viva). MTTD/MTTR registrados quando houver
  incidente real ou simulado (A64).

## Comando de incidente (ESP-10, 2026-12-25)

A cidade é a interface: altura e cor de cada prédio mostram
consumo de energia e ocupação ao longo de 24 horas. Incidente é a
cena mentir, com prédio pintado na classe de consumo errada,
slider de horário mostrando a cidade de outra hora, ou dado de
exemplo apresentado como se fosse medição real de um prédio
identificável.

Quem avisa: workflow de uptime do Pages, relato pelo e-mail do
`SECURITY.md` e quebra visual apontada na regressão de capturas.
Declara-se incidente quando a classe exibida divergir da calculada
por `consumptionClass` para o mesmo prédio e horário, ou quando a
cena não carregar em aparelho comum e a página virar tela vazia.
Divergência reproduzível em um prédio basta, porque o gestor lê a
cor antes de ler qualquer tabela.

Quem responde, em turnos que não se sobrepõem, é o mantenedor
Manoel Victor Duarte, nomeado nos três papéis abaixo.

1. Comandante do incidente: decide manter a cena com aviso ou
   voltar à versão anterior enquanto corrige.
2. Operações: corrige a regra em `src/lib`, confere o caso na
   tabela de decisão, roda a suíte e republica no Pages.
3. Comunicação: registra no repositório o que a cena mostrava de
   errado e reforça que os prédios são exemplo gerado, sem sensor
   nem pessoa por trás.

Contenção e reversão são de publicação estática: voltar o commit
da cena e redespachar o Pages restaura a última versão conferida,
e nenhum dado de usuário existe para restaurar. Se a falha for de
desempenho 3D, a contenção é reduzir o que a cena desenha sem
mudar a regra de consumo.

A nota viva do incidente fica no repositório, datada, com fato
confirmado, decisão, próxima ação e hora da próxima atualização.
Fecha com a cena ao vivo conferida prédio a prédio no horário do
defeito e CI verde.
