## 11/12/2026 — Pulso Psíquico e etapas de retenção (Foundry)

Fonte: feedback autoral de playtest e commit web `6f3d5fec26fc334f4a83af2507c9227de8dc8c32` (PR #307). DEFINIDO: Pulso pode ser ampliado por repetição, 1 Mana Primordial por nível; Mentalismo e Ilusão não se repetem. Preservar limites de Mana, nível e fontes. Fluxo de interface: rolar → manter → confirmar mantidos → resolver símbolos → finalizar. Voltar conserva faces e pagamentos e reinicia escolhas pós-retenção. Publicação retomável permanece distinta. Mantida compatibilidade das chamadas legadas sem o marcador de etapas. 

IMPLEMENTADO NA BRANCH DE CORREÇÃO sobre Foundry 0.2.1.49 (PR #306); não é pacote 0.2.1.51/52. Testes de regressão adicionados, ainda não executados; homologação Foundry/Forge e integração das alterações locais 0.2.1.50/51 pendentes. Sem alteração da main.


11/12/2026 — Segunda etapa da revisão: preparação apresenta fontes, condição, custo, dados clicáveis para elevar uma fonte e retenção; seletores contextuais em detalhes; resolução usa SVGs e contadores compartilhados com validação na autoridade, mantendo escolha real do aliado. Não altera fórmula de E/A/T. DE manual e Asura ainda requerem migração do motor. Sem pacote ou homologação visual.

11/12/2026 — Complemento: Asura moderno usa Força temporária G1–G11, mínimo de uma esfera de rodada anterior e consumo total; mantém 1 Coragem de ativação em revisão e retenção extra gratuita. Preserva tratamento de rolagem antiga já registrada. DE diferida implementada somente em testes comuns de jogador sem alvo, sem conjuração/ataque e sem Mãos Leves; alvo, ataque, conjuração e procedimentos específicos preservam comparação atual até auditoria do motor de impacto/concentração. Disparo espiritual não convertido em automação completa nesta rodada. SVGs oficiais incluídos na árvore Foundry.

CI 48818376783: 32/32 direcionados aprovados, incluindo Força espiritual e DE diferida. Acrescentada regressão da autoridade com escolha de aliado e concorrência do orçamento; workflow separado executa toda a suíte Foundry, inclusive legados. Não equivale à homologação no aplicativo.

11/12/2026 — A pedido do autor, candidato experimental 0.2.1.52 empacotado a partir da branch 0.2.1.49 com correções posteriores, não reconciliado com ZIP local 0.2.1.51. Atlas oficial prevalece na montagem. Workflow de pacote habilitado nesta branch; sem tag de publicação, sem avanço do manifesto oficial. Instalar somente em ambiente de teste com backup. CI anterior 204/209 na suíte sem preparação de dependências; 33/33 direcionados.

11/12/2026 — Feedback real do Forge 0.2.1.52: removidos botões de interrogação redundantes e sugestões de retenção; fontes nos dados com altura própria; cartas compactadas; ataque iniciado por arma equipada, Perícia ou opção desarmada; clique na Perícia seleciona arma pelo plano marcial atual e abre rolador. Arraste desktop por cabeçalho fixo, captura de eventos na janela, popover manual e posição persistida durante rerender. Mobile conserva painel adaptado à tela. Versão candidata 0.2.1.53; sem publicação. Não altera custos ou fórmulas.
