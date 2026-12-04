# Padrão editorial das Perícias — Codex RPG

**Situação:** PROPOSTO como padrão de redação e interface, sem alterar mecânicas.  
**Primeira aplicação:** Perícias em Armas Leves, Médias e Pesadas, nos verbetes e no Codex Genético.  
**Fontes de regras:** SRD de Continuidade mais recente e decisões explícitas do autor.

## Para quem estamos escrevendo

O jogador precisa reconhecer rapidamente o que a Perícia permite, quando pode utilizar seu benefício e qual recurso ela exige. Ele não precisa ler o histórico de aprovação da regra, detalhes de implementação ou notas de teste para tomar essa decisão.

## Ordem recomendada para cada Perícia

1. **Nome da Perícia:** nome oficial, sem sufixos de versão.
2. **Descrição breve:** uma frase sobre o treinamento ou capacidade, sem repetir números que aparecem abaixo.
3. **Pré-requisitos e XP:** dados de compra, uma única vez, próximos ao título.
4. **Benefícios:** itens curtos, cada qual explicando uma consequência concreta para o personagem. Indicar gatilho e custo junto do respectivo efeito.
5. **Condição importante:** limite ou exceção realmente necessário para não interpretar o benefício incorretamente.

Quando a ativação exige Coragem, o texto voltado ao jogador deve explicitar que **o recurso é gasto antes do teste e não é devolvido na falha** (SRD v0.100). O benefício condicionado ao acerto só ocorre quando o teste tem sucesso. Não repetir a mesma regra em vários blocos.

Para Perícias mais complexas, usar subseções por benefício, grau ou técnica, sem copiar o mesmo texto em vários quadros.

## Evitar no texto voltado ao jogador

- “DEFINIDO”, “EXPERIMENTAL”, versão de SRD, data de revisão ou histórico de substituição.
- “Implementado no simulador”, “automação”, nomes de funções, chaves internas e instruções para o código.
- Duplicar requisitos e XP no parágrafo, no quadro de atributos e no corpo do verbete.
- Repetir integralmente o resumo no começo da descrição completa.
- Declarar uma mecânica ainda pendente como efeito disponível. Se um aspecto permanecer indefinido, não completar por suposição.

Essas informações continuam apropriadas **no SRD e na documentação de desenvolvimento**, não na página principal de leitura da Perícia.

## Codex Genético

O painel mostra **descrição breve + benefícios + requisitos e XP + botão de compra**. Se o custo de ativação já está expresso no benefício, não repeti-lo em uma linha genérica de “Ativação”. A ficha, as verificações de requisitos e as compras usam as regras vigentes independentemente da apresentação do texto.

## Critério de revisão

A cada novo verbete, comparar com o SRD atual para conferir requisitos, gatilhos, custos, bônus, limitações e exceções. Primeiro revisar o texto do jogador; depois propagar ao site e ao Codex Genético. Esta diretriz é apenas editorial: **não autoriza criar ou modificar regras**.

**PENDENTE:** revisão autoral e migração gradual das demais Perícias. Somente Armas Leves, Médias e Pesadas receberam este modelo editorial; não implica revisão das demais especializações ou de outros verbetes.


## Identidade visual e referências (23/11/2026)

Separar tipo e custo de ativação do XP. Perícia passiva não exige custo próprio; ativa pode ter custo, inclusive zero. Benefícios passivos podem coexistir com ativações pagas. Classificações e custos não confirmados permanecem PENDENTES. Reutilizar os SVGs de Êxito, Antecipar, Pavor e pictogramas existentes no Codex Genético, com ícone da constelação quando não houver específico. Manter valores e nomes em texto. Perícias relacionadas apontam para entradas ativas; mecânicas têm grupo próprio. Arquivos antigos são preservados por compatibilidade, sem exposição como Perícias atuais.

## Símbolos em linha (23/11/2026)

**DEFINIDO — apresentação visual:** quantidades de Coragem usam o SVG oficial `assets/icons/codex/status-coragem.svg` (escudo com chama). Antecipar usa `assets/icons/codex/status-antecipar.svg`: apenas a runa Ansuz, sem contorno ou fundo, no azul `#2369BB`. Preservar a quantidade e o nome textual, inclusive sinais negativos. Aplicar nos benefícios e custos de ativação dos verbetes, catálogo e Codex Genético. Não alterar os ícones de dados, nem custos ou efeitos de regras.


## Sinergias e combinações (02/12/2026)
**DEFINIDO — padrão editorial solicitado pelo autor:** quando o verbete autorizar expressamente combinação com outra Perícia, destacar uma seção Sinergias após Benefícios e condições de uso, antes das referências. Cada item traz link para a Perícia, custo adicional ou custo próprio (se houver) e efeito concreto da combinação; explicitar restrições de equipamento, alvo, declaração e limites relevantes. Sinergia não é requisito de compra nem simples afinidade temática. Perícias relacionadas permanecem referências. Não criar combinações, custos, cumulatividade ou dispensas por inferência; não repetir o mesmo efeito em dois blocos. Usar CSS compartilhado, tema claro/escuro e layout móvel. Aplicação inicial: Disparo Elemental, Fulminante, Violento e Múltiplo, Golpe Fulminante e Colossal, Pugilismo, Artista Marcial e Ambidestria. Sem alteração de mecânicas ou automações. Migração dos demais verbetes conforme revisão de regras.


02/12/2026 — revisão dos ramos Corpo a Corpo, Psíquico e Longo Alcance: destacar combinações comprovadas, distinguindo habilitações de técnicas (seção Técnicas compatíveis, quando útil) e recursos compartilhados consumidos em momentos distintos (Perícias relacionadas). Não apresentar requisito, uso alternativo de recurso ou afinidade como autorização de ativação simultânea. Quando custos ou resolução forem parcialmente definidos, conservar indicação de revisão; não deduzir interação entre técnicas não autorizadas.

04/12/2026 — Inspetor genético: título e estado, requisitos, XP, tipo e ativação no topo, seguidos da descrição breve, benefícios, condições, tabelas quando úteis, sinergias comprovadas e referências. Ações de aquisição e link ao verbete preservados. Não repetir requisitos no benefício; não mostrar histórico técnico como regra. Arremesso, Ambidestria, Psíquico e Esferas revisados com base nos verbetes completos; custo de Disparo de Esferas corrigido para todas as esferas armazenadas, Invocação por esfera e Asura distinto da retenção gratuita. Sem mudança normativa.


## 03/12/2026 — fechamento editorial marcial, etapa de continuidade
Sem novas regras autorais. Registro de consulta dos sete modelos de armas de fogo restantes (o Revólver permanece comprável), sete tipos de munição/granadas, Funda, projéteis de Funda e recipientes ainda não parametrizados, separado do catálogo G1. Livro HTML e criação guiada exibem a consulta; compra bloqueada por ausência de parâmetros homologados. Não preencher valores por analogia. Flechas de arco longo já têm lote e aljava; efeitos e eventual Cravar continuam em revisão. Cravar físico permanece restrito às armas compatíveis já aprovadas, sem estender a projéteis. Acrescentados guias estruturados de Disparo Fulminante/Múltiplo, proteção, furtividade, Golpe Baixo, Provocação Sofisticada, Corpo Fechado e Dilema; custos incertos não foram inventados. Normalização de espaços no teste do inspetor para as runas. Preservados IDs, catálogo G1 e economia de compra. Sem alteração do motor, Foundry ou revisão das conjurações; validação de navegador e integração à main pendentes.


## Continuidade da padronização marcial
Treze verbetes públicos de proteção, combate, furtividade e Provocação Sofisticada revisados no HTML: requisitos/XP preservados e ordenados, ativação e tipo separados, benefícios estruturados, ressalvas reais conservadas, sem histórico técnico no corpo principal. Disparo Múltiplo e Armas de Longo Alcance sincronizados. O teto de DE 9 foi recuperado do SRD v0.150, não é pendência de design. Mãos Leves, Dilema e Sacrifício Heroico mantêm indicação de revisão para custos/procedimentos não definidos; classificação passiva das Perícias de bônus automático é editorial. Não estender revisão a conjurações nem alterar motor. Divergência textual recuperada: Zarabatana consta com 2 turnos próprios do alvo no verbete/SRD consolidado e 2 rodadas no criador; não alterar duração sem localizar a decisão posterior específica. Validação estrutural parcial; nova execução E2E necessária.


## Fechamento editorial da variante marcial manual — 04/12/2026
Consolidação de consulta no HTML: uma tabela de perfis completos com parâmetros recuperados/experimentais distinguidos, link direto da regra de combate e dos verbetes, comparação de reserva em leitura opcional (histórico de candidatos permanece nos registros internos). Criador exibe uma única relação de perfis experimentais em vez de duplicar registros parciais, com link para munições e procedimentos. Espelhos de Disparo Múltiplo, Disparo Violento, Especialização em Armas de Fogo e Barulhenta harmonizados; não há mudança de valores, compras, regras homologadas, motores, Foundry ou IDs. Última validação recuperada do commit 3ac8c39: inspector-e2e 144964894902 passou, creator-e2e 144964894445 e conflito-e2e 144964894661 falharam. Não integrar a revisão ampla à main sem triagem e validação de regressão. Granadas mágicas, homologação de variantes, automação e visualização seguem separadas. A revisão de conjurações pode começar em branch própria sem reabrir este bloco de redação.


## 04/12/2026 — Consulta de conjuração
Domínio Mágico apresenta benefício, reserva/recuperação de Mana, passos de conjuração, manifestações por nível, controle/deslocamento, sinergias e magias reveladas. Reutilizar constelações magia-grau-1–5 e acrescentar a sexta com o mesmo padrão; manter rótulo textual Nv. e G para distinguir o novo sistema da referência anterior. Não converter Graus antigos em níveis sem decisão. As oito Perícias elementais conservam tabelas de transição explicitamente identificadas; linkam a composição atual. Livro HTML separa as regras antigas em consulta recolhível. Revisão editorial, sem novos custos/efeitos/automação.


04/12/2026 — Mana: ícone próprio `assets/icons/codex/status-mana.svg` (centelha dentro de órbita arcana, verde-azulado); conservar o texto e a quantidade, sem usar o ícone como substituto de informação. Aplicação inicial no Livro do Jogador e verbetes Domínio Mágico, Sangue e Recuperação Elemental. A cor identifica recurso, não elemento, grau ou tipo de Mana.


04/12/2026 — Inspetor de Domínio Mágico: benefícios de compra em lista breve, ícone de Mana, seção Magias reveladas separada de benefícios, referências e botão de verbete preservados. Não repetir XP/requisitos do cabeçalho, não tratar magias de Magus como benefício de Domínio Mágico e não exibir notas técnicas genéricas no resumo.


04/12/2026 — Por decisão editorial do autor, não apresentar magias proibidas no resumo ou no verbete de Domínio Mágico. Concentrar fórmulas e lore no Livro do Jogador, manter referências pertinentes da Pedra da Alma. Inspetor prioriza Mana, seis níveis de Psique com constelações e regras resumidas de controle, deslocamento, alvos e dano. Substitui a orientação anterior de seção Magias reveladas no inspetor.
