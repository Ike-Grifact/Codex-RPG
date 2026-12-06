# Laboratório de Aprendizes — guia de playtest

> **Atualização prioritária — SRD v0.150 (25/11/2026), DEFINIDO:** DE natural humanoide = min(8; 2 + piso((Agilidade + Vigor)/2)); Destreza não entra. Leve 0, Média −1, Pesada −2, Muito Pesada −3; Muito Leve retirada do catálogo de armaduras. Maestria em Escudos: 1 XP, Vigor 2 + Destreza 2 + Força 1 + Proteção 1; +1 DE passiva e +1 Integridade material com escudo físico equipado; teto final 9. Runa Espinhos pode usar escudo físico normalmente, mantendo proibição de armadura física. Prevalece sobre descrições anteriores abaixo.

O [Criador de Ficha nível 1](../criador.html) ajuda a testar construções iniciais e a futura árvore de Perícias do Codex RPG. As regras de referência são mantidas em notas internas de continuidade; o portal não publica atalhos para esses documentos.

> **Atualização autoral prioritária — SRD v0.89 (22/11/2026), DEFINIDO:** **15 XP iniciais compartilhados**, sem reservas 6/8/5 ou 7/7/5. DE humana `min(8, 2 + piso((AGI + VIG)/2))`; Muito Leve **0 DE**, Leve −1, Média −2, Pesada −3, Muito Pesada −4 (SRD v0.149). Conjuração: **role ao declarar**, +1d6 G1 / +1d10 G2 / +1d12 G3 pelo Grau, **nenhum dado do foco**; foco compatível **gasta 1 carga** para acelerar G2 para um turno; G3 preserva a escala de cargas, e **G4 recebe +2d12 e exige dois elementos G3 distintos**, 6–3 turnos, com pares de cargas dos dois focos para acelerar. Pavor na preparação oferece oportunidade ao inimigo; interrupção é mediada pelo Narrador. [Continuidade v0.89](srd-continuidade-v0.89.md).

> **Atualização normativa em 18/11/2026:** a referência ativa agora é [SRD Playtest Nível 1 v1.0](srd-playtest-nivel-1-v1.0.md). **15 XP iniciais fixos (DEFINIDO)**, com 12 XP livres após o mínimo de 3 XP para um Humano sem descontos raciais. A Druídica requer Foco + Terra, sem Domar, e Transformação Elemental é nova Perícia (Foco + elemento); a compra é validada, mas os efeitos de transformação permanecem manuais quando procedimentos estão pendentes. Este guia conserva explicações antigas apenas para o fluxo da interface; a seção normativa do novo SRD prevalece.

## Criação nível 1: investimentos mínimos e XP livre

**DEFINIDO:** para concluir a criação, tenha **pelo menos um Atributo grau 1** (inclusive o Grau 1 racial automático, quando aplicável) e compre **pelo menos um Conhecimento ou Prática grau 1**. Depois, **todo XP restante fica livre** para Atributos, Conhecimentos, Práticas e Perícias. Não existem cotas obrigatórias por categoria nem 5 XP exclusivos para Perícias.

**DEFINIDO (orçamento fechado):** a ferramenta usa **15 XP iniciais compartilhados**, sem revisão do montante neste ciclo. Custos mínimos: Atributo grau 1 = 1 XP; Conhecimento/Prática grau 1 = 2 XP; no cenário de 15 XP restam 12 XP sem reserva por categoria. O sistema impede concluir a criação sem as duas compras mínimas.

As antigas repartições 6/8/5 e 7/7/5 permanecem somente como histórico do SRD v0.38. Consulte [SRD de Continuidade v0.44](srd-continuidade-v0.44.md), seção 0-AD (Conjuração Refinada, Integridade G1 7/12/17, pedras raras 3× comuns e cálculo probabilístico da DE), 0-AC (ativação e foco), 0-AB (Trevas), 0-AA (Pavor do alvo), 0-Z (dados e Coragem) e 0-Y (criação).

Cada Atributo em grau 0 fornece 1d4 gratuito; cada Conhecimento ou Prática pertinente em grau 0 fornece **1d6 gratuito individual**.

**Conhecimentos:** Proteção, Astronomia, Medicina, Alquimia, Engenharia, Erudição.

**Práticas (6):** **Disciplina**, Atletismo, Furtividade, Artesão, Apresentação e Coleta. Disciplina é a Prática compartilhada para aplicações marciais e mágicas, sob as habilitações pertinentes; não se compram Armas e Conjuração como duas fontes independentes. Punhos permanece uma especialização marcial. O grau 1 de Disciplina custa 2 XP, pagos uma vez, e oferece 1d10. A criação não impõe profissão obrigatória.

## Fluxo guiado da criação

1. **Identidade:** informar nome, conceito, **Origem / Raça** (seletor no alto, no lugar de “Origem narrativa”), virtude e personalidade. A origem é a raça; os benefícios raciais aparecem logo após os demais campos, sem outro seletor duplicado.
2. **Escolhas iniciais:** ao escolher a raça, os **dois Atributos favorecidos são colocados automaticamente no Grau 1 (0 XP)**: **Lucker de Sangue — Vigor e Agilidade; Lucker Puro — Inteligência e Destreza; Runa Espinhos — Vigor e Força**; Humano não recebe graus automáticos. Em seguida, escolher **um Atributo principal** entre os seis, apresentados individualmente com função, exemplos e dados. O botão **“Começar com” compra imediatamente o Grau 1** caso ainda não tenha sido adquirido, com custo dependente da raça. Voltar e escolher outro Atributo inicial **substitui a compra feita somente pelo botão anterior**, não acumula graus. **Trocar a raça reinicia a seleção do Atributo inicial e da formação**, removendo os G1 automáticos da origem anterior que não forem mais favorecidos. Compras manuais no mapa são preservadas. Graus gratuitos aparecem como **“GRAU 1 · ORIGEM”** no Codex Genético. Para fichas criadas antes da correção, a opção **“Revisar graus extras”** identifica G1 fora do par da raça, mas **somente os remove após confirmação**; ela também pode retirar um G1 comprado manualmente. Exporte JSON antes. Depois selecionar **um Conhecimento ou uma Prática**, entre os seis de cada categoria, também apresentados individualmente. Conhecimento e Prática são alternativas para o segundo investimento obrigatório, **não duas compras exigidas**. O grau 1 custa 2 XP. Uma confirmação efetua as duas compras, sem gasto ao apenas navegar ou comparar as opções. “Principal” não concede bônus.
3. **Distribuir XP:** **Codex Genético é o modo principal** ao entrar na distribuição livre; todos os graus reais, inclusive os automáticos de raça e a primeira compra, aparecem nos nós do mapa. **Contorno e seta ↓ XP reduzido** identificam Atributos ou Práticas favorecidos da raça; **contorno tracejado e seta ↑ XP aumentado** identificam custos elevados. A legenda aparece no mapa; o preço real do próximo Grau continua exibido separadamente. São indicadores, não compras adicionais. As **listas são uma alternativa** e usam a mesma ficha, o mesmo saldo e as mesmas compras.
4. **VT e itens iniciais:** o playtest utiliza **20 VT experimentais**, valor separado dos 15 XP, distribuídos entre cinco recursos comuns. O catálogo G1 oferece compras opcionais com preços ainda **PROPOSTOS**, exceto a mochila inicial, que concede 3 Cargas de capacidade. Equipamentos adquiridos entram no inventário da ficha. **Carga:** capacidade corporal = `5 + Força + piso(Vigor/2)`, mais 3 da mochila inicial; movimento = `8 + piso((Agilidade + Destreza)/2)`. A compra mostra a carga líquida projetada (acrescenta o item e desconta o peso dos recursos usados no pagamento), avisa ao chegar a **Pesado (75%)** ou **Muito Pesado (100%)**, sem bloqueio automático nem penalidade adicional.
5. **Revisão:** finalizar somente após ter Atributo grau 1 e Conhecimento ou Prática grau 1, conferindo também recursos e itens.

**DEFINIDO — correção racial SRD v0.94, 23/11/2026:** Lucker Puro escolhe **uma** Perícia elemental gratuita entre **Fogo, Água, Ar, Terra e Sagrado**; **Sangue, Trevas e Veneno ficam excluídos da concessão inicial**. Runa Espinhos recebe apenas um elemento gratuito dentre Ar/Água/Terra/Fogo e a Explosão Rúnica substitui o Escudo Rúnico racial (decisão de 01/12/2026). Fichas antigas com escolhas revogadas preservam as notas, sem criar compras ou apagar Perícias adquiridas com XP. Caso o Lucker Puro já tenha concluído a ficha sem uma escolha racial válida, a ficha apresenta uma seleção de regularização gratuita e única.

**DEFINIDO — SRD v0.95:** Lucker Puro não inicia com Criar Item de Foco e Magia. A Perícia custa **0 XP** para ele, mas a aquisição exige **Disciplina 1 + Inteligência 1 + Artesão 1** (graus pagos nas tabelas correspondentes). Após cumprir os requisitos, confirme a compra por 0 XP no catálogo ou no Codex Genético; a compra conjunta cobra apenas os graus que faltam. O elemento racial gratuito é independente. Runa Espinhos permanece inalterado nesta revisão.

**DEFINIDO:** liberdade de compra após o mínimo de 1+2 XP. **DEFINIDO:** total compartilhado de 15 XP; saldo livre de 12 XP se ambas as escolhas estavam no grau 0. Outros investimentos não são reembolsados automaticamente ao voltar ao guia.

No Codex Genético, as fontes ficam ao redor de uma dupla hélice; os dados usam a geometria, cores e rótulos dN do rolador **entre os botões − e +**, expandindo até três dados por fonte. As ramificações de Perícias formam um grafo de afinidades conectado no estilo visual Obsidian. Perícias **roxas** têm uma compra automática possível: o XP cobre o custo dos graus e Perícias necessários e da própria Perícia. A ferramenta mostra o pacote e exige confirmação explícita antes de gastar. Perícias **azuis** já atendem seus requisitos. Os detalhes abrem sobre o mapa; as conexões representam afinidades temáticas, não requisitos.

## O que funciona

- Distribuir XP em seis Atributos, Conhecimentos, Práticas e Perícias iniciais com seus preços.
- Ver Vida, **Dificuldade de Êxito (DE)** natural, balanço corporal, carga parcial, Coragem e resumo da ficha. **DE natural = min(8, 2 + piso((Agilidade + Vigor)/2))**; exemplo: Agilidade 4, Destreza 3, Vigor 1 → **DE 6**.
- Comprar Perícias documentadas, com uma verificação conservadora dos requisitos conhecidos.
- Criar **rascunhos de Perícias personalizadas**, de 1 a 5 XP, com nome, requisitos e efeito. Elas entram como opções na ficha, não no catálogo oficial.
- Selecionar Atributo e fontes de dados, rolar d4/d6/d10/d12, manter manualmente dois dados (ou três mediante Coragem) e converter Antecipar.
- Testar o bônus **condicional de +1E ou +2E** concedido por Perícias distintas mediante um seletor manual; não ultrapassar +2E por ação.
- Aplicar afinidades entre peso do ataque (leve, médio, pesado) e balanço defensivo do alvo (leve, médio, pesado): Vantagem +1A / Desvantagem −1A.
- Calcular DE atingida, classificação do resultado, dano básico por Êxitos e por pares completos de Pavor mantido não anulado, e gastos de Coragem.
- Salvar localmente no navegador **múltiplas fichas independentes de jogadores**, importar/exportar JSON e imprimir.
- Usar **Minhas fichas de jogadores** para alternar entre Humanos, Lucker de Sangue, Lucker Puro e Runa Espinhos. **Nova ficha** cria outro personagem sem apagar a anterior; **Duplicar** copia a build para testes separados; **Excluir ficha** pede confirmação e não remove as demais. O assistente retoma a etapa correspondente a cada ficha.
- Ao **Importar JSON**, adicionar a ficha à lista em vez de substituir a selecionada. A migração da ficha salva pelo criador antigo também preserva sua cópia original. Cada navegador/dispositivo tem seu próprio armazenamento: **exporte JSON para backup ou para trocar de aparelho**. Muitos retratos podem esgotar o espaço local.
- O modo NPC `?npc=1` continua separado das fichas de jogadores e não as altera.

## Como desenhar uma Perícia experimental

Quando estiver disponível o editor de Perícias experimentais, preencha os seguintes campos:

1. **Nome:** distinto e curto.
2. **Custo em XP:** hipótese de 1 a 5.
3. **Requisitos:** Atributo, Conhecimento, Prática, Perícia, tipo de arma ou situação.
4. **Efeito:** exatamente o que o personagem faz e em quais condições.

Clique **“Registrar como rascunho”**. Ela aparecerá em uma categoria separada e poderá ser comprada com o XP da ficha. As Perícias experimentais são salvas e exportadas junto ao personagem, mas **o criador não verifica automaticamente seus requisitos nem aplica seus bônus**. O autor ou Narrador deve validar caso a caso.

**Exemplo PROPOSTO, não oficial:** Passo Calculado — 1 XP, requer Agilidade 1 e espaço livre; concede +1E em uma manobra de reposicionamento quando a condição é cumprida.

Na ficha jogável, os **contornos/etiquetas de XP reduzido e aumentado** ficam ocultos durante as ações e aparecem apenas no **Modo edição**, quando é possível revisar os graus e seus custos. No Codex de criação, continuam visíveis para orientar escolhas.

## Como testar no laboratório

1. Crie um Aprendiz e utilize o catálogo de equipamentos G1 do protótipo. Itens sem preço aprovado e focos de fabricação não podem ser comprados por zero VT.
2. Escolha Atributo e fonte adicional. A terceira fonte depende de Perícia de combinação e pertinência **acordada verbalmente com o Narrador**; não há checkbox de confirmação. Clicar em arma equipada no Repertório monta a ação; para magia, use Conjurar Magia, selecione Grau e foco e pressione **Rolar dados na declaração**, antes de cumprir o tempo. O resultado permanece pendente até a confirmação do Narrador; **foco não adiciona dados**.
3. Escolha DE de teste e balanço do alvo. Nos níveis 1–5, DE 2 é uma referência de confronto comum para playtest, DE 3 treinado e DE 4 excepcional — todas EXPERIMENTAIS, não obrigações.
4. Se desejar, gaste **1 Coragem** para **elevar uma fonte participante (Atributo, Conhecimento ou Prática) em um Grau temporário**, substituindo os dados dessa fonte pela composição do Grau seguinte. Exemplos: **2d6 → 3d6**, **2d10 → 3d10**, **3d10 → 2d10 + 1d12**. Não eleva dado de equipamento isolado, não gasta XP nem altera o Grau comprado; o aumento pode acrescentar um dado à pilha, até o limite de 9 dados rolados.
5. **Some antes os custos de Coragem** do mesmo teste, respeitando o **máximo de 5 Coragens por rolagem**. Só então role e **selecione livremente os dados mantidos**. É obrigatório **rolar** pelo menos um dado de Atributo, mas **não mantê-lo**. O terceiro dado mantido nos níveis 1–5 custa 1 Coragem.
6. Declare, quando pertinente, +1E ou +2E de Perícias. O criador disponibiliza esse valor para testes e pressupõe que os requisitos foram cumpridos.
7. Gaste Antecipar para cancelar Pavor e converter pares em Êxito. Não reutilize símbolos.
8. Finalize a ação para atualizar a Coragem da ficha.

Compare os resultados nos diferentes perfis de DE e peso. O Pavor remanescente não causa automaticamente uma ativação inimiga a cada símbolo; o Narrador usa as reservas e oportunidades.

## Limitações explícitas

O requisito provisório de Artes Marciais usa Armas 1 (foco Punhos) e Prática Armas grau 1; a equivalência deve ser confirmada na revisão normativa.

Ainda não há cálculo automático de críticos, dano elemental específico, armas físicas, escudos, integridade da armadura, dano à Vida, combate de grupos, condições de Saúde, alcance ou ações conjuntas. O laboratório mostra **dano básico**, não a totalidade de um combate. A capacidade de carga está parcialmente implementada e não soma o grau completo de Armas, ainda não modelado no protótipo.

Bônus de múltiplas Vantagens/Desvantagens até estados absolutos permanecem PENDENTES e não são simulados automaticamente. O d20 reforçado G está **DEFINIDO**, porém não é um dado comum de Aprendiz de nível 1; exige fonte extraordinária e requisitos de acesso.

O laboratório é uma ferramenta para desenhar e comparar hipóteses, **não converte Perícias experimentais em regras DEFINIDAS**.

## Próxima etapa

Criar as primeiras árvores abertas de Perícias com caminhos especializados e cruzamentos entre profissões, requisitos verificáveis, custos apropriados e efeitos distintos de dano, defesa, controle, mobilidade e suporte. Depois implementar combate conjunto, inventário, magia e playtest de várias rodadas.


## Revisão v0.162 — criação

Ordem de criação: identidade, escolhas mínimas de Aptidões, compra de itens com VT, distribuição livre de XP (incluindo Perícias) e revisão. Volte às etapas anteriores se precisar ajustar carga ou requisitos; XP e VT continuam separados.

O criador retoma rascunhos anteriores na etapa de equipamentos, sem apagar compras. As duas visualizações do Codex Genético permanecem disponíveis.


## Organização visual do Codex Genético — 02/12/2026

Conhecimentos à esquerda (Proteção, Alquimia e Conhecimentos Avançados, incluindo Medicina); Práticas à direita (Atletismo, Corpo a Corpo, Longo Alcance, Armas de Fogo em ramo próprio, Psíquico, Conjuração, Furtividade, Artesão, Apresentação e Coleta). Raciais acima; Vigor/Recuperação e Influência abaixo. Influência em três linhas: Provocação, Montaria, Domar. Saque Rápido precede Golpe Fulminante; última linha de Corpo a Corpo preservada. Técnicas elementais e Druídica em Conjuração, oito Perícias de elemento em Artesão; Psíquico entre Corpo a Corpo e Conjuração. Especialização racial em Armas de Fogo conserva a cópia visual em Raciais. Ligações são afinidades, sem alterar XP, requisitos, IDs ou efeitos. Layout é independente das decisões de balanceamento.


## Codex Genético — largura e modo tela cheia (02/12/2026)

Decisão visual do autor: aproveitar as bordas do navegador e retirar controles duplicados. Criador e evolução expandem a largura somente na visualização genética; barra única no mapa com zoom, centralização, futuras ramificações e tela cheia. O seletor oferece visão geral de todo o mapa. Tela cheia nativa quando disponível e modo expandido no navegador como fallback; Esc ou botão para sair. Orçamento e confirmação/descarte de XP permanecem no mesmo contêiner, sem clonar compras. Na criação, confirmar pode reconstruir a etapa e encerrar a tela cheia. Consulta do Livro e mapa de conflito usam a mesma navegação. Regras, IDs, persistência e Foundry inalterados.


## Codex Genético — Corpo Fechado e Dilema (02/12/2026)

Decisão autoral visual: Corpo Fechado e Dilema pertencem ao ramo Vigor e Recuperação, abaixo das Aptidões. Retirados do ramo Corpo a Corpo e Armas, preservando a sequência dos demais nós, IDs, custos, requisitos e benefícios. Substitui os agrupamentos anteriores em Proteção/Corpo a Corpo; não altera regras. As duas Perícias ocupam uma linha própria no ramo Vigor.


## Artista Marcial e organização do ramo Corpo a Corpo — 02/12/2026

**DEFINIDO (autor):** Artista Marcial concede +1 A (Antecipar) ao agarrar um alvo ou objeto; preservam-se requisitos, custo, manobras, sinergia com Pugilismo e crítico. Aplicação operacional adotada: bônus no teste destinado a agarrar, não durante a manutenção de Agarrado. No comparador, aplica-se à manobra Agarrar declarada antes da rolagem; não se recalcula retroativamente um crítico com manobra escolhida depois. Agarrar objetos e demais contextos sem declaração automatizada continuam manuais. A organização do mapa passa a seis linhas: Pugilismo e Artista Marcial; Armas Leves, Médias, Pesadas e Saque Rápido; Golpe Fulminante e Golpe Colossal; duas linhas de especializações; Ambidestria, Especialização em Disciplina e Manejo Perfeito. IDs e custos preservados.


## Codex Genético — controles superiores e busca (02/12/2026)

Decisão visual: zoom −/centralizar/+, porcentagem, tela cheia e mostrar/ocultar futuras no topo esquerdo; seletor de ramo e pesquisa por nome no topo direito. Em celular, duas faixas responsivas. Busca incremental por Aptidão ou Perícia, insensível a acentos e maiúsculas, sem rearranjar o grafo; selecionar resultado centraliza e consulta o nó, inclusive futuro individual sem liberar as demais ramificações. Enter escolhe o primeiro resultado; Esc fecha sugestões. Removidos campos de busca externos duplicados. Compartilhado por criador, evolução, consulta e Criar Conflito; nenhuma alteração em regras ou XP.

## 03/12/2026 — Escolha do modo antes de criar ou reiniciar

Decisão autoral de interface, sem alteração normativa (CRI-01): em [Meus personagens](../prototipo-ficha/), Novo personagem e Reiniciar ficha abrem uma janela modal com Criação guiada e Criação avançada. A seleção ocorre antes da criação/substituição; cancelar ou pressionar Escape não altera as fichas. Reiniciar adverte sobre a substituição da ficha atual. O seletor também aparece no topo da etapa de identidade, inclusive para o rascunho inicial já aberto. A guiada conserva as cinco etapas; a avançada conserva identidade, XP, equipamentos e revisão. Os mínimos de conclusão, 15 XP, 25 VT, importação, duplicação, IDs e fluxo do NPC permanecem inalterados. Implementação de interface; validação visual e execução do teste de navegador devem ser registradas separadamente.

## 03/12/2026 — Ficha de jogo e consulta compacta

Pedido autoral de interface: substituir o título/bloco Ações por duas colunas de atalhos (equipamentos e elementos); escudos equipados preparam a defesa no rolador. Perícias adquiridas em painel vertical expansível, com ícones e rolagem independente ao lado do compositor em desktop largo; em telas estreitas, empilhamento. Técnicas com controles existentes reutilizam a preparação, e ativações que gastam recursos exigem ação explícita; não criar efeitos novos. Perícias passivas e manuais mantêm acesso ao verbete. Evolução: lista vertical de adquiridas, atalho ao Codex Genético, devoluções experimentais recolhidas e remoção de textos de regras duplicados. No Codex Genético, acesso superior a Minhas Perícias e catálogo em lista; mapa/zoom/afinidades preservados. O limite de 5 Coragens por rodada e o contador de Esferas não mudaram; Nova rodada foi movida para os controles de Coragem, sem reinício automático. Sem mudanças normativas, Foundry ou simulador. Validação funcional e visual pendente.

04/12/2026 — Ajuste autoral de disposição: equipamentos e elementos juntos na coluna esquerda do painel de atalhos; Perícias na coluna direita, antes das fontes de dados. O compositor mantém sua coluna própria no desktop e fica abaixo das fontes em telas estreitas. Mantidos ícones, rolagem independente, expansão e preparação. Esta disposição substitui a localização lateral anterior; não altera regras ou automações.

04/12/2026 — Refinamento autoral: preparação à direita de Perícias, com equipamentos/elementos à esquerda; companheiro abaixo da faixa para manter alinhamento. As técnicas acionáveis pelo grimório aparecem na preparação apenas quando selecionadas, em resumo removível; controles anteriores continuam internos para reaproveitar validações. Modo/equipamento já preparado fica resumido e ajuste alternativo recolhido. Mantidos grau/foco/cargas, DE, condição, recursos, afinidade, munição e modificadores contextuais. A seleção explícita de ação desarmada e levantar escudo não recebe arma automática. Sem revisão de regra. Validação visual/funcional pendente.

04/12/2026 — Técnicas preparadas passam a ser indicadas na própria Perícia: clique no verbete do grimório para selecionar/desmarcar; símbolo de Coragem oficial e valor quando há custo de 1 Coragem previsto, marca de seleção para técnicas sem esse custo. Tooltip por mouse/foco; ícone de informação abre o efeito e verbete também no toque. A preparação não repete a lista de técnicas; continua exibindo custo previsto e validações. Ativações imediatas conservam seu botão e pagamento explícito. Estado derivado do rascunho, limpo ao trocar/limpar ação e durante rolagem pendente. Sem alterações de custo ou regra. Validação de navegador pendente.

04/12/2026 — Equipamento e elemento seguem o padrão de seleção das Perícias. Destaque e marca na coluna esquerda, Coragem total prevista da magia no elemento principal, segundo elemento G4 indicado separadamente, tooltip e consulta por toque. Clique novamente para retirar a seleção. Preparação sem repetição do nome/ícone ou seletor de arma; grau, foco, cargas, segundo elemento e munição continuam campos contextuais. Modo genérico sem equipamento e interface NPC preservados. Sem alteração de regra. Validação visual pendente.

04/12/2026 — Ajustes após publicação do PR #265: Coragem e modificadores deixam de ser recolhíveis e aparecem diretamente na preparação, com ícone oficial de Coragem e custo de 1 nas opções de retenção e elevação; afinidade de peso continua contextual. O indicador Integridade abre controles −/+ da armadura equipada, limitados a 0 e ao máximo e persistidos no inventário/ficha. Transfusão Sanguinária é exibida sem o sufixo de exclusividade nas listas pessoais; catálogo normativo, IDs, elegibilidade e concessões permanecem intactos. Validação visual/funcional pendente.

04/12/2026 — Elevação de fonte por 1 Coragem acionada diretamente nos dados prévios do rolador. Clique em qualquer dado elegível para elevar a fonte inteira em 1 Grau, recalcular a composição e destacar todos os seus dados; novo clique cancela, outra fonte substitui a seleção. Um indicador de Coragem por fonte selecionada. Equipamento, magia e fonte G6 não são botões de elevação; limites, fórmulas, custo e pagamento permanecem os existentes. Removido seletor duplicado. Validação de navegador pendente.

04/12/2026 — Inspetor: requisitos e custos no topo; guias estruturados e sinergias no ramo Psíquico e Esferas, Arremesso e Ambidestria. Preservar compra, IDs, mapa, rolagem e link fixo ao verbete. Sem modificação de regras ou automação de combate.
