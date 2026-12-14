# Rolagem Livre — 14/12/2026

DEFINIDO — solicitação do autor: adicionar Rolagem Livre no rolador do site e do Foundry; contadores de dados e símbolos Êxito, Antecipar e Temor, usando os ícones existentes.

EXPERIMENTAL — interpretação operacional: pilha independente de até nove dados, retenção manual ajustável 1–9 (padrão 2), símbolos fixos de 0–99, anulação 1A/1T e conversão 2A/1E. Permite múltiplos d20 apenas na adjudicação manual, sem modificar restrições do modo normal. Nenhum gasto, crítico, aplicação de dano ou alteração de ficha automática. A rolagem livre não substitui uma ação regulamentada.

IMPLEMENTADO NA BRANCH: painel independente e acesso no cabeçalho/barra do rolador web, resultados copiáveis, faces copiadas da tabela vigente; teste de regressão de paridade incluído. Três verificações isoladas de cálculo executadas no conector; suíte Node do site, renderização completa e deploy ainda não executados. Site oficial não alterado na main.

IMPLEMENTADO NO ZIP LOCAL Foundry 0.2.1.96 sobre 0.2.1.95: mesmos contadores, retenção, anulação e conversão, chat nativo com marcação manual. 88/88 testes Node passaram; painel isolado testado com Chromium em 390 e 1100 px com simuladores de rolagem/chat. Integridade ZIP verificada. Não homologado no Foundry/Forge nem reconciliado com as branches de Foundry do GitHub.
