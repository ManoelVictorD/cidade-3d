# Produto — Cidade 3D — Gêmeo digital de energia e ocupação

Gêmeo digital 3D de um bairro: altura e cor dos prédios codificam consumo de energia e ocupação, com ciclo dia/noite e slider de 24h. Dados de exemplo.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST, baseline A131)

North Star registrada nesta passada a partir da métrica de sucesso
existente, como definição registrada e sem telemetria afirmada:
sessões em que o gestor identifica o prédio problemático e a hora do
problema a partir da cena, sem abrir planilha.

Resultado buscado: gestor de facilities, síndico comercial ou gestor
de energia enxerga em segundos onde está o desperdício e quando cada
prédio lota, em vez de descobrir na conta de luz do fim do mês.

Oportunidades, da dor documentada:

- Tabela por prédio esconde o padrão: o prédio anômalo não salta aos
  olhos entre dezenas de linhas parecidas.
- Consumo sem hora do dia não mostra se o pico é ocupação legítima ou
  equipamento ligado em prédio vazio.
- Ocupação e consumo em relatórios separados impedem ver o prédio alto
  e vazio, que é o desperdício clássico.
- Dado de exemplo sem rótulo claro pode ser citado como medição real
  de um bairro que nem existe.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Cidade 3D navegável com altura e cor codificando consumo e ocupação, slider de 24 horas e ciclo dia e noite (adotada) | Adotada | O padrão espacial e temporal aparece antes de qualquer conta |
| Dashboard de tabelas e gráficos por prédio | Descartada como produto principal | É o formato que já não mostra o padrão para o gestor |
| Mapa 2D com cor por prédio, sem altura | Descartada | Perde a segunda variável na mesma olhada e volta a exigir legenda consultada o tempo todo |
| Ligação com medidor real de prédio de verdade | Adiada | Sem fonte real autorizada, conectar sensor inventado quebraria a honestidade do dado de exemplo rotulado |

Teste de suposição da próxima evolução: antes de buscar dado real,
testar se o gestor acha o prédio anômalo mais rápido na cena do que
numa tabela equivalente. Hipótese declarada antes de medir: pelo menos
7 de 10 gestores apontam o prédio de maior consumo fora de hora em até
30 segundos na cena. Abaixo disso, a evolução prioritária vira reforçar
o sinal visual da anomalia, não coletar dado novo.

## Classificação de Kano (baseline A158)

Origem declarada: hipótese fundamentada no uso documentado no README,
sem amostra de gestores e sem nenhum coeficiente de satisfação ou de
insatisfação inventado. Coeficiente só entra quando o par de perguntas
funcional e disfuncional for aplicado a amostra real.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Altura e cor codificando consumo e ocupação, com inversão em um toque | Obrigatória | É a leitura que substitui a planilha; sem ela é só maquete |
| Rótulo visível de dado de exemplo fictício | Obrigatória | Sem rótulo, a cena vira fato inventado sobre prédio real |
| Detalhe do prédio ao clique, com pico, total do dia e gráfico horário | Obrigatória | Ver o problema sem poder abrir o prédio não fecha a decisão |
| Slider de 24 horas com reprodução do dia | Desempenho | Quanto mais fluida a passagem do tempo, mais claro o prédio que não dorme |
| Filtros por tipo, busca por nome e só acima da média | Desempenho | Recorta a cidade até sobrar o conjunto que pede ação |
| Ciclo dia e noite com janelas acesas dos ocupados | Atrativa | A cidade respirando ensina o padrão sem ler número nenhum |
| Câmeras aérea, rua e topo em um toque | Atrativa | Muda o ponto de vista sem exigir habilidade de navegação 3D |
| Tabela acessível com os mesmos dados em texto | Obrigatória | Gráfico 3D sem equivalente legível exclui quem não enxerga a cena |
| Exportação da cena como imagem para relatório | Indiferente para a maioria | Bonito para apresentar, mas a decisão acontece na cena viva |
| Cadastro de prédio real com endereço e medidor dentro da demo | Reversa | Mistura dado real identificável numa demonstração feita para ser compartilhada |

Regra de lançamento: funcionalidade obrigatória incompleta reprova o
lançamento. Indiferente ou reversa não entra sem justificativa
registrada neste documento.
