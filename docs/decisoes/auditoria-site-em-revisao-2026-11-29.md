# Auditoria editorial do site — 29/11/2026

Base comparada: 45abf2899e457e0ae9450797a4d02ab5074938ce, PR #239. Main também consultada; revisão não publicada. A interface HTML é o produto principal. Fonte dos trechos: docs/livro-do-jogador.md e docs/livro-do-mestre.md na base indicada. Comparação estática: blocos delimitados por parágrafos, listas e tabelas; normalização de HTML/Markdown, acentos e espaços; correspondência textual direta; classificação aproximada por trigramas. Todos os blocos não correspondentes foram preservados em HTML expansível, inclusive redações alternativas e históricos; não são ausências semânticas confirmadas. Não usar como regra publicada. Sem alterações de mecânicas ou ferramentas.

| Livro | Blocos comparados | Correspondência direta | Candidatos à revisão |
|---|---:|---:|---:|
| Jogador | 893 | 458 | 435 |
| Mestre | 191 | 71 | 120 |

## Jogador
- j-01 — Dados, rolagens e crítico (Comparação editorial): Conferir tabelas de faces, elevação de fonte, escolha de mantidos, custos de ativação e recompensas de crítico; parte das explicações é visual ou reescrita. Não duplicar informação que já estiver clara.
- j-02 — Características e Disciplina (Comparação editorial): Verificar aplicações marciais/mágicas, restrições de combinação, Aptidões Avançadas, os nove elementos, recursos e nomenclatura. Preservar o que já foi reorganizado.
- j-03 — Equipamentos, kits e alcance individual (Lacuna e divergência): Tabela G1 de alcance das armas e detalhes de kits/munição, recipientes, reposição, disparos e recursos físicos não estão integralmente apresentados no capítulo HTML. Conferir preços e distinguir Carga da capacidade da mochila (3 versus nota de 0,5).
- j-04 — Armaduras, reparos e focos (Comparação editorial): Conferir tabelas v0.217, regras de Muito Pesada, reparo, focos e exceções elementais; manter valores já definidos. Verificar referências históricas de preços e focos.
- j-05 — Perícias e Codex Genético (Divergência e lacunas): Confrontar o índice e verbetes com o catálogo. O HTML ainda marca centro de Golpe Colossal como pendente, apesar de v0.121 definir raio de 3 m centrado no atacante. Conferir Golpe Colossal, Disparo Múltiplo, Manejo Duplo, especializações, escudos, recuperação, Ferreiro, Encantar, medicina e técnicas de Furtividade; evitar copiar verbetes inteiros já disponíveis.
- j-06 — Arremesso e características de projéteis (Divergência e lacunas): Conferir nomenclatura Ruptura em vez de Perfuração, condições de ativação, custos, munição, Zarabatana e arremesso. Distinguir efeitos próprios da arma dos procedimentos gerais.
- j-07 — Criação de personagem e evolução (Comparação editorial): Conferir exemplos e valores de XP/VT, pacotes, builds e ficha de Eldric; elaborar tutorial progressivo, ficha comentada e checklist usando a identidade visual do site. Não reintroduzir o exemplo parcial removido por decisão autoral.
- j-08 — Modo narrativo e recuperação (Comparação editorial): Manter Perto 0 m, Médio 8 m, Longe 16 m, Muito Longe acima de 16 até 32 m, Fora de alcance acima de 32 m; revisar procedimentos de faixa e alcance específico sem inventar regras. Conferir descanso e tratamento.
- j-09 — Afecções e debilitação (Comparação editorial): Conferir veneno debilitante, Bênção/Aflição, trauma de Práticas, Hemomancia G2, Medicina e cauterização; distinguir regra aprovada e procedimentos ainda não definidos.
- j-10 — Combate, turnos e dano (Comparação editorial): Verificar ordem dos procedimentos, exemplos, ações conjuntas, crítico, transferência de Temor, defesa, Integridade e Vida; preservar 5–8 Êxitos = 2 de Vida conforme escala vigente.
- j-11 — Características, armas e alcance (Lacuna e comparação): Revisar Desarmar, Cravar e retirada, Saque Rápido, tabela de alcance excedente, arremesso, exceções de armas longas, características passivas/ativas e armas de fogo. Corrigir duplicidades sem retirar detalhes exclusivos; Ruptura e Sangramento já receberam correções parciais.
- j-12 — Furtividade (Comparação editorial): Conferir ocultação, busca, correspondência de faces, ataque surpresa e aplicações elementais; não reconstruir procedimento já aprovado.
- j-13 — Conjuração e elementos (Comparação editorial): Conferir Graus, preparação, focos, combinações, resistência/imunidade, efeitos dos nove elementos, Escudo Rúnico, Extração/Maestria e regras históricas superadas. Separar explicação de regras de aquisição.
- j-14 — Crônicas, interpretação e resumo (Comparação editorial): Crônicas apresenta forte correspondência textual; guia de interpretação dos Luckers possui trechos e exercícios reescritos/ausentes. Conferir exemplos, nomes, exercícios e resumo final sem mudar lore.

## Mestre
- m-01 — Papel do Mestre e testes (Comparação editorial): Conferir divulgação da DE, quando testar, consequências e orientação para criar o mundo; não importar textos históricos de defesa ou XP superados.
- m-02 — Dificuldade e conflitos narrativos (Comparação editorial): DE narrativa tem máximo 30, conforme autor. Não criar uma nova tabela. Rever teste simples, DEs sucessivas e acúmulo de Êxitos; referência experimental de Aprendizes não é tabela universal. Faixas narrativas conforme limite de 32 m.
- m-03 — Intervenções, Provocação, Liderança e Combate Coordenado (Comparação editorial): Conferir regras de foco, substituição de alvo, áreas, turnos antecipados e ações conjuntas, queda de líderes e recursos da oposição. Distinguir textos históricos dos atuais.
- m-04 — Quedas e perigos ambientais (Comparação editorial): Comparar exemplos e procedimentos, Amortecimento de Ar, dano, redução, intensidade e crítico ambiental. Não confundir DE narrativa com intensidade ambiental.
- m-05 — Inimigos, críticos, armaduras e recuperação (Lacuna e comparação): Retomar revisão após Combate Coordenado: conferir crítico inimigo, reservas, recuperação, tratamento, tipos e Graus de armadura, Psique e interações de dano. Verificar o conteúdo que aparece apenas no MD.
- m-06 — Criação de inimigos e criaturas (Lacuna e comparação): Conferir XP, origem, fichas individuais/coletivas, chefes compostos e limites de fichas. Recuperar regras vigentes de Domar e Invocação antes de adaptar registros datados.
- m-07 — Exemplos de condução de cenas (Lacuna): Quatro exemplos no MD (guerreiro protege mago, cinco saqueadores, dupla de inimigos, queda do comandante) precisam de integração e conferência no site.
- m-08 — Checklist de balanceamento e ritmo (Lacuna): O MD inclui checklist específico de Provocação, recursos, turnos conjuntos e queda do líder; incorporar à orientação de playtest sem duplicar o texto que já existe.
- m-09 — Conjuração para o Mestre (Lacuna e comparação): Conferir orientações atuais de conjuração livre, disponibilidade de foco, amortecimento de Ar, progressão elemental, Água/Terra/Detecção, invocações e interação com encontros. Não reinserir regras antigas revogadas.
- m-10 — Pendências e histórico (Divergência): A seção final HTML lista XP e integridades como pendentes genericamente e remete a versão antiga do SRD. Conferir decisões atuais; separar pendências de design, divergências documentais e automação.

## Validação
IDs anteriores preservados, ausência de novos IDs duplicados, lista anterior ao bloco de materiais, trechos candidatos agrupados e tag Em revisão. O site publicado não foi acessível para renderização neste ambiente; validação visual, responsividade, navegação móvel e verificação semântica item a item ainda necessárias. Não publicar na main antes de revisão. A marcação não altera o estado normativo das regras. Remover tags e trechos de trabalho conforme a aprovação editorial.
