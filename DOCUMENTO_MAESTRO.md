# O Pulo do Gatto — Documento Maestro

## 2026-12-13 — Take Profit

- Novo menu principal **Take Profit**, imediatamente abaixo de Comparativo e antes de Drawdowns, com ícone próprio e permissão Resultados. Carregamento diferido pelo fluxo existente (`data-pause-src`), com atualização na mesma carga do painel (`PuloPauseData` / `pulo:pause-data`). Sem consulta adicional à API ou resultados fixos do mockup.
- Simulador aprovado: GATTO/GIO; takes 500, 750, 1.000, 1.250 e 1.500; Op1+Op2 ou Op1+Op2+Op3; histórico total, ano, período crítico desde 10/09/2026 e datas personalizadas. Exclui opcionalmente SL inicial **igual a 550**, em ambas as curvas; não é filtro do resultado final nem SL >=550. SL desconhecido é conservado e informado.
- Ativação por resultado GIO: se o fechamento GIO é T−250 ou >=T, atribui T à operação do setup escolhido. Demais resultados permanecem próprios; em GATTO isso pode transformar losses em gains. Não muda os stops anteriores ao take, não reconstrói o caminho intratrade e não gera novas entradas por antecipar a saída.
- Identidade entre setups: data + candle de entrada + lado; referência ausente ou ambígua conserva o resultado GATTO e aparece na cobertura. API tem prioridade. `take-profit/metadata.js` contém apenas identidade/candle/SL GIOLVAN A/B/D/E/P, sem resultados; suplemento validado por ID, data e lado, com cobertura até 11/12/2026 visível na tela. Não há alteração no normalizador dos demais módulos. Cobertura GIO anterior a 2026 continua parcial.
- Lucro, win rate, DD máximo por fechamento e duas curvas; zoom no episódio de maior DD da curva atual ou da simulada, do pico à recuperação/fim, com ambas reiniciadas no mesmo ponto. Posições e DD por série são recalculados em cada janela; lucro e DD nas tarjetas exibem pontos e R$ simultaneamente (1 contrato, 0,20 R$/ponto, sem custos). Exportação de operações modificadas. Tema escuro acompanha o site; claro conserva o layout aprovado.
- Validação: 26 testes automatizados de integração/regressão, incluindo atualização, permissão, temas, identidade, zeros/ausentes/duplicados e fronteiras do take; 240 cenários da carga real verificados independentemente em Python. Carga de 12/12/2026: 2.036 GATTO e 892 GIO válidas até 11/12/2026; 2026 coincide integralmente com o mockup até 10/12. Esses números são evidência de QA, não dados incorporados no módulo. Revisão visual em navegador não concluída neste ambiente.
- Branch e PR próprios. Reversão pelo commit da integração, sem mudar os motores dos módulos existentes.

## 2026-12-01 — Comparativo: combinações, período crítico e SL Limit

- Incorpora os controles aprovados do mockup ao Comparativo existente: Op1, Op2, Op3, as três combinações de duas operações e Op1+Op2+Op3, preservando a numeração histórica.
- SL Limit: corte de 450 a 550 pontos, exclusão de SL inicial **maior ou igual** ao corte nos dois métodos. Ativar, desativar e ajustar o corte ficam pendentes até clicar **Aplicar**; os demais filtros continuam automáticos e usam o último corte aplicado. Esse critério pertence ao Comparativo; o simulador SL Limit existente conserva sua regra própria.
- Resultados: mesma carga principal da API, sem nova consulta à planilha e sem publicar os resultados do mockup. SL próprio do registro GIO da API tem prioridade; se ausente, usa o SL da coluna E consolidada na mesma carga somente quando ID, data, lado e resultado original coincidem. Sem conciliação exata, consulta os metadados GIOLVAN!E já publicados em `corte-sl/gio-stops.js`, com data explícita. SL desconhecido é mantido e informado. Não publica novos conjuntos de registros. A carga de 01/12/2026 forneceu 1.311 stops conciliados e 107 complementados, todos iguais ao mockup aprovado; um registro ficou sem SL confirmado.
- Período crítico do Comparativo: maior episódio de drawdown entre Original e Protegido para a combinação, lado, unidade e custos selecionados, pesquisado antes do corte SL. Usa o mesmo intervalo de datas nos dois métodos e inclui pregões completos entre pico e recuperação ou fim disponível. Não altera a janela crítica fixa de outros módulos.
- Histórico por ordem de operação respeita a combinação, o lado e o corte aplicado. Comparativo linha a linha conserva os controles próprios existentes. Tema, navegação autenticada, permissão Resultados e carregamento diferido preservados.
- Validação: testes de integração e de limites/identidades/SL ausente; conferência com a carga real de 01/12/2026; teste visual do módulo integrado em iframe local com a mesma resposta da API. A navegação autenticada do painel é verificada pelos testes existentes; não se modifica a autenticação para testar.
- Entrega em branch e PR próprios; reversão pelo commit de integração. Nenhum arquivo de QA ou resposta da API entra no repositório.

## 2026-11-16 — Meta diária

- Menu principal: **Individuais → Meta diária → Pausas**, com acesso de Resultados.
- Seletor GATTO/GIO com dados carregados pela API do painel. GIO usa **Executado Protegendo**, limitado a 2026. A janela crítica começa em 10/09/2026 e acompanha a última data disponível.
- Compara meta em reais, primeira perda, primeira operação positiva e primeiro saldo diário positivo. Calcula resultado líquido, perdas, drawdown máximo por fechamento e por pregão e resultado líquido sobre drawdown por fechamento, usando as operações executadas em cada cenário.
- Usa a ordem de saída registrada para GATTO e a ordem da operação no ID para GIO.
- Se a carga do GIO vier vazia ou com cobertura inferior à referência, o módulo apresenta os resultados agregados verificados de 2026 e da janela crítica até 13/11/2026, com indicação da origem na tela.

## 2026-11-14 — Drawdowns por operação

- Menu principal: **Comparativo → Drawdowns → Individuais**. O item Drawdowns tem ícone próprio e acesso em nível principal.
- Reutiliza o explorador e a identidade visual do módulo Drawdowns existente, com filtros de Setup GATTO/GIO e operações: todas, Op1, Op2, Op3, Op1+Op2, Op1+Op3 ou Op2+Op3.
- Fonte única: operações financeiras reais já carregadas pela API do site (`state.gattoAll` / `state.gioAll`) e recorte temporal ativo. Sem dataset ilustrativo do mockup e sem nova consulta à planilha.
- Mantém o cálculo por fechamento, seleção de episódios, mapa, gráficos, modos de análise, escala e referência de quebra existentes. O filtro de operação usa a ordem persistida no registro ou o sufixo de operação do ID.
- Entrega: branch e PR próprios; publicação no GitHub Pages após revisão.


## 2026-11-08 — Drawdowns comparados e Sistema de Pausas

- Comparativo: Drawdowns comparados entre Comparativo linha a linha e Operações e dados.
- Sistema de Pausas: Radar de drawdowns e Regimes de risco, entre Comparativo e Escalada.
- As três páginas reutilizam a carga atual do painel; não publicam arquivos de operações. Comparativos emparelham por ID e data; sinais de pausa são simulados ao fechamento do pregão.

## 2026-11-06 — Comparativo linha a linha

- Posição: Comparativo → Desempenho por operação → **Comparativo linha a linha** → Operações e dados.
- Fonte única: a resposta já carregada pela API do painel. Nenhuma nova consulta à planilha e nenhum conjunto fixo de operações na nova página.
- Pareamento: ID GATTO (`operacoes[].id`, equivalente a PARA_SITE A) com ID GIO (`comparativoGio[].id`, Q). Compara `pontos` de GATTO (L) com `protected` de GIO (V), a R$ 0,20/ponto para um contrato.
- Diferenças entre L e T são informativas e não excluem pares. Zeros são válidos; resultados ausentes e IDs sem par ficam fora e aparecem na cobertura. Preserva o sufixo Op1/Op2/Op3.
- Controles próprios: linha ou três painéis, histórico/ano, operação/pregão, curvas sobrepostas/separadas, vantagem acumulada; métricas, drawdown e recortes anuais/mensais.
- Compatibilidade: mantém os cálculos e as bases dos submenus anteriores. Tema, autenticação e permissão `resultados` permanecem no fluxo existente.
- Validação: testes do módulo e da integração, fixtures com zero/pendências/IDs duplicados, reconciliação com o payload real e conferência independente de totais e drawdown por linha. A prova com a API em 06/11/2026 retornou 565 pares de 2026 (209/193/163); estes números são apenas evidência de teste e não estão fixados na aplicação.
- Entrega: branch e PR próprios, com publicação no GitHub Pages após validação.

## 2026-11-18 — SL Limit

- Menu principal **Meta diária → SL Limit → Pausas**, com ícone de filtro e permissão Resultados.
- Mesmo simulador aprovado: GATTO/GIO, histórico completo, 2024, 2025, 2026 e período crítico desde 10/09/2026; Op1, Op2, Op3 e todas as combinações. Exclusão estrita de tamanho stop maior que o corte; identidades preservadas.
- Resultados e SL GATTO vêm da carga atual do painel. Não incorpora resultados do mockup. GIO usa EXECUTADO PROTEGENDO do painel e seu próprio TAMANHO_STOP: campo da API quando existir, ou metadados verificados de GIOLVAN!E, com data e cobertura explícitas. Não usa stops GATTO para GIO.
- A API atual de GIO ainda não fornece SL: `corte-sl/gio-stops.js` contém somente metadados de stop, conferidos por ID, data, lado e resultados na preparação. Deve ser atualizado quando os stops de GIOLVAN forem corrigidos, até a API transmitir esse campo. Registros sem SL são mantidos e informados, sem imputação. Resultados novos do painel não são substituídos por snapshots.
- Ganhos sacrificados, perdas evitadas, médias/medianas, efeito líquido, resultado, DD por operação ou pregão, profit factor, comparações por janela, busca parametrizável de cortes, curvas e exportação CSV. DD recalculado desde zero para cada janela.
- Novo módulo em pasta própria `corte-sl/`; branch e PR dedicados. Sem alteração do motor de outros módulos.


## 2026-12-02 — Escalada com dados vivos do painel

- As telas Escalada GATTO e Escalada GIO passam a usar o payload carregado pelo painel. GATTO usa as operações atuais de `payload.operacoes`; GIO usa `comparativoGio`/`comparativoProtegido` normalizado por `EXECUTADO PROTEGENDO`.
- Ambas as telas usam o mesmo critério de carga: aguardar o payload do painel, entregar ao iframe e iniciar a simulação ao recebê-lo. A cópia incorporada no HTML deixa de ser fonte ativa.
- A seleção de setup permanece apenas na rota do iframe; não se altera o motor, as regras de escalado ou os cálculos.


## 2026-12-02 — Inicialización de Escalada con datos vivos

- La primera corrida automática al recibir los datos del panel no depende de la validación interactiva del formulario; las ejecuciones manuales mantienen la validación.
- Las señales de carga del iframe identifican también el setup, para que el panel cierre el estado de carga aunque el navegador no relacione el mensaje con la ventana de forma directa.
- La página muestra el error de inicialización si la simulación no puede iniciarse, en lugar de dejar la vista vacía.
