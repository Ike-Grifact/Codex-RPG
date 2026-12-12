# Estado das automações
Consolidado em 28/11/2026, main ca0cc29501dc67ff72a64ea2263535ebb77471d9 e revisão 1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f. Separado do estado das regras. Os resultados anteriores são relatos de implementação, não testes reexecutados. A tabela inicial é o retrato histórico de 27/11 da [sincronização v0.194](https://github.com/Ike-Grifact/Codex-RPG/blob/07b47b7845e00d4db7811709dc00b7f9485444aa/docs/sincronizacao-conjuracao-v0.194.md); os estados abaixo das versões são registros da revisão e não implicam publicação na main.

### Verificação desta consolidação
| Recurso | Main | Revisão / evidência |
|---|---|---|
| Furtividade v0.198–v0.203 | Documentação publicada; automação de ocultação e comparação não validada | Relato de não implementação nos adendos |
| Detecção Elemental | Verbete individual ausente na árvore; ID/nome não encontrados nos catálogos e arquivos de aplicação consultados | Verbete existente no commit de revisão; aquisição e débito manual relatados na v0.201 em branch de ferramentas, não confirmados por execução nesta auditoria |
| Rerrolagem seletiva, persistência da localização, requisito duplo de Furtividade Elemental | NÃO IMPLEMENTADO conforme registros; sem teste funcional novo | Manual conforme v0.201 e v0.203 |
| Conjuração, Ruptura, Escudo Arcano | Não revalidados funcionalmente nesta integração | Estados registrados nas seções abaixo; não promover teste isolado a validação integral |
| Foundry | Sem alterações | Instalação externa não verificada |

Não se alteram código, regras, catálogo, UI ou dados de fichas nesta consolidação.
| Recurso | Estado registrado |
|---|---|
| Catálogo da ficha e 12 Perícias mágicas | Atualizado na branch de sincronização, ainda não na main no momento auditado. 112 IDs/custos preservados segundo relatório. |
| Conjuração G1–G4 | Progressão básica e custo atualizados na branch. |
| Focos | Capacidade, retirada da gratuidade e recarga manual na branch; preço informado pelo Narrador. Números recuperados em DECISOES FOC-03. |
| Comparador | Básico G1–G4, alvo único; elementos e tempo confirmados pelo Narrador. |
| G5, Sagrado, Sangue, Psique mental, Bênção/Aflição, dano múltiplo, invocação | Total ou parcialmente manuais na branch. Não equivale a regra indefinida. |
| Testes | Relatório: 112 pares ID/custo, 12 descrições, 56 casos de elevação e quatro builds; faltam testes integrados de navegador, persistência, comércio, combate completo. |
| Foundry | Não alterado por esta sincronização. Instalações externas não verificadas. |
Esta branch documental não altera código ou validação funcional. Antes de mesclar a branch de sincronização, corrigir a expressão genérica “preços oficiais pendentes” e confrontar DIV-01 a DIV-09 com as decisões recuperadas. Não alterar custos/efeitos por inferência.

## Impacto das decisões de 28/11/2026 — não implementado nesta revisão
- Recarga: retirar exigência de esgotamento e restaurar 1 carga a cada 2 turnos próprios até o máximo, mantendo exceção Pedra da Alma.
- Hemomancia: preservar neutralização da propriedade pelo Escudo Arcano de Sangue, sem restaurar custos antigos por inferência.
- Invocação Pequena: distinguir apoio +1A de ataque independente como ação conjunta com ficha básica e somente 1 dado mantido. Preservar limites de atuação.
Fonte: [Decisão autoral de 28/11/2026 — v0.195](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.195.md). Código, interface, persistência e testes funcionais não foram alterados.

## Impacto da v0.196
Dano convencional G1 para todos os elementos; revisar habilitação de efeitos especiais de Água/Terra e seus gatilhos em ficha, criador de conflitos e simulador. Não aplicar efeitos automaticamente, não alterar requisitos/XP/IDs. Preços fixos dos focos não implementados: criador ainda usa preço de mesa e proporção histórica das pedras, aguardando recuperação da classificação de focos prontos. [v0.196 — decisão autoral de 28/11/2026](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.196.md). A revisão de textos não equivale à automação ou teste de navegador.

## v0.197 — Ruptura
Renomear rótulos públicos da propriedade e descrições; preservar chaves legadas Perfurante, perfurante, perfurar, campos de munição, IDs e lógica. Não implica automatizar efeitos elementais ou alterar o dano. Validação de navegador e publicação separadas. [v0.197 — decisão autoral de 28/11/2026](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.197.md).

## v0.198 — Furtividade
NÃO IMPLEMENTADO nesta revisão: guardar faces originais mantidas, comparar multiconjuntos de mantidos por tipo e E/A/T, aplicar −2E mesmo localizando; distinguir ocultação elemental e percepção pertinente. Sem automatizar detecção, duração, quebra ou custos não definidos. [v0.198](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.198.md).

## v0.199 — Ataque surpresa
NÃO IMPLEMENTADO nesta revisão: estado oculto, bônus de surpresa +1E, exposição ao atacar, retirada do −2E e da comparação de faces após revelação; revide imediato quando válido e nova ocultação em ação própria conforme habilitações. Não modificar regras gerais de Temor, Antecipar, alcance, turnos ou transformação. [v0.199](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.199.md).

## v0.200 — Busca ativa e Detecção Elemental
NÃO IMPLEMENTADO: busca dedicada com correspondência dos mantidos, localização individual e ataque posterior sem penalidade da ocultação quando válido. Detecção Elemental foi habilitada na v0.201; rerrolagem ainda manual. Preservar Sentido Elemental e Sentido Sísmico vigentes, sem mudar custo, IDs ou alcance. [v0.200](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.200.md).

## v0.201 — Detecção Elemental
PARCIALMENTE IMPLEMENTADO na branch de sincronização: aquisição, cinco requisitos, catálogo humanoide, plano genético e declaração manual com débito de 1 Coragem. NÃO IMPLEMENTADO: rerrolagem seletiva, comparação e persistência de localização. Teste de requisitos adicionado; execução de suíte e navegador não confirmada. [v0.201](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.201.md).

## v0.202 — sincronização editorial
VALIDADO no escopo de comparação isolada relatada na revisão: 124 entradas do catálogo da ficha e compartilhado coincidem integralmente (ID, nome, descrição, XP); IDs e XP anteriores preservados. Sem alteração do trecho de cálculo de Manejo Perfeito/Golpe Certo. Escudo Arcano não recebeu automação de proteção; navegador e suíte integral não testados. [v0.202](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.202.md).

## v0.203 — Furtividade Elemental
NÃO IMPLEMENTADO: verificar ambas as Perícias na resolução da ocultação elemental. Nenhuma compra independente nem custo adicional. [v0.203](srd-continuidade-v0.203.md).

## Critério de fechamento
VALIDADO somente no escopo explicitamente testado, com versão/branch e evidência. A igualdade histórica das 124 entradas refere-se à revisão/branch de ferramentas, não valida o catálogo da main. Para integração futura, verificar diffs e testes de compatibilidade, salvamento, importação/exportação, mobile e comparador; não considerar este documento uma execução de testes.


## Publicação documental seletiva — 28/11/2026
Main: alteração exclusivamente documental nesta publicação; automações novas permanecem IMPLEMENTADAS NA BRANCH, NÃO INTEGRADAS à main ([PR #226](https://github.com/Ike-Grifact/Codex-RPG/pull/226)). Cinco testes de Furtividade passaram também no GitHub Actions. Suítes gerais do Criar Conflito e criador falharam antes de iniciar navegador; validação integral pendente. Catálogos da revisão: 124 entradas idênticas, 123 IDs e custos antigos preservados. Duração, contexto e efeitos especiais elementais continuam manuais.


## v0.206 — DE inimiga oculta
Documentação HTML/Markdown aprovada para publicação seletiva. Visibilidade no simulador, rolador e Foundry NÃO VERIFICADA nesta etapa; nenhum código alterado. Fonte [v0.206](srd-continuidade-v0.206.md). Revisão de ferramentas separada no PR #226.


## v0.207 — Furtividade conjunta e livro
Revisão exclusivamente documental em branch separada. NÃO IMPLEMENTADO nesta etapa: transferência de dados entre pilhas, busca conjunta e nova correspondência superior→inferior. Preservar custos, IDs, imunidades e lógica de Furtividade existente. Validação estrutural HTML: âncoras anteriores preservadas, sem novas duplicatas e divs/figuras equilibradas por seção; renderização no navegador ainda não verificada. Catálogos, verbetes, simulador, rolador e Foundry não alterados; sincronização futura após esclarecimentos. Fonte [v0.207](srd-continuidade-v0.207.md).

Esclarecimento autoral: a correspondência superior→inferior considera os símbolos originais, inclusive a particularidade do d4 (1A isolado exclusivo); não usar índice numérico de face como identificador de correspondência. Sem alterações de código nesta revisão.


## v0.208 — Durabilidade
NÃO IMPLEMENTADO: desgaste material das armas, regras de reparo e mudança de rótulos públicos. Registro documental apenas. Não renomear campos internos de Integridade ou migrar fichas sem necessidade. [v0.208](srd-continuidade-v0.208.md).

Escala aprovada 2/3/4 e Resistente +2: NÃO IMPLEMENTADO no catálogo e automações. Redação do Livro do Jogador em revisão, sem mudança de IDs ou dados persistidos.

Pacotes de Aprendiz: NÃO IMPLEMENTADO no criador, apenas proposta editorial de composições. Não adicionar itens automaticamente, alterar preços avulsos, capacidade de carga ou concessões de Perícias.

Orçamento inicial 25 VT: DEFINIDO, NÃO IMPLEMENTADO nas ferramentas. Atualização do livro em revisão; não alterar saldo de fichas existentes nem preços de catálogo.

Fontes mágicas v0.208: classificação e 20 VT de itens amaldiçoados registrados na revisão documental; NÃO IMPLEMENTADO no catálogo, criador ou rolador. Não alterar campos de foco, requisitos e cargas por inferência.

MAG-14: natureza elemental e Psique sem aceleração registradas no Livro em revisão. NÃO VERIFICADO/NÃO IMPLEMENTADO nesta etapa nas ferramentas; manter tempos-base e compatibilidade da Pedra da Alma com Psique conforme MAG-15.

MAG-15: Pedra da Alma compatível com Psique/Sangue e foco ambiental −1 turno DEFINIDOS, NÃO IMPLEMENTADOS/VALIDADOS nesta revisão documental. Substitui orientação de vedar foco de Psique; preservar campos e cargas existentes.

MAG-15 — acúmulo da redução ambiental com cargas, aplicação simétrica e recarga inalterada: DEFINIDO, NÃO IMPLEMENTADO/VALIDADO nas ferramentas nesta etapa. Não criar cargas ambientais no inventário. Preservar regra específica de G5.

MAG-16: tempo variável de G5 registrado no Livro do Jogador (tabelas e visualização) e adendo. NÃO IMPLEMENTADO/VALIDADO nas ferramentas. Preservar tempo G1–G4, regras de dados, Maestria e aceleração; não automatizar mistura de intensidade diferente ou piso não aprovados.

## Organização editorial do livro (28/11/2026)
Mapas estáticos e índice por Aptidão gerados a partir do catálogo público e das afinidades do criador. Nenhuma automação alterada; não constitui validação dos requisitos, benefícios, compra ou mapa interativo.


## Provocar — revisão editorial (28/11/2026)
Livro e verbete público atualizados conforme SRD v0.44. Nenhuma mudança de identificadores, compra, lógica de combate, ficha ou Foundry; estado funcional não revalidado. Publicação documental não implica automação validada.


## ECO-01 — NÃO IMPLEMENTADO (28/11/2026)
Economia e Selos de Troca definidos/documentados; nenhum campo de banco, depósito, taxa, selo, propriedade ou contratação automatizado nesta revisão. Não converter saldo inicial, retirar Carga de recursos físicos ou alterar fichas existentes. Peso do selo definido posteriormente por ECO-03; procedimentos operacionais ainda não definidos.


## ECO-02 — NÃO IMPLEMENTADO (29/11/2026)
Preços de serviços, patrimônio, montarias, transporte por km e consequência da morte de cavalo alugado apenas documentados. Captura DE 30 e domesticação individual DE 18 de exóticas são experimentais, não automatizadas nem validadas. Não alterar catálogo inicial, fichas, Perícias, rolador, simulador ou Foundry nesta revisão.


## ECO-03 — NÃO IMPLEMENTADO (29/11/2026)
Selo único inicial de 25 VT, peso fixo 0,5 Carga, documentado no livro e mecânica. Criador, inventário, compras, importação, fichas existentes e simulador não modificados. Não aplicar migração nem taxa inicial por inferência. Validar a separação entre saldo bancário e mercadorias antes de automatizar.


## ECO-04 — NÃO IMPLEMENTADO (29/11/2026)
Autenticação genética, desconto do saldo e substituição do selo único definidos documentalmente. Não há implementação de banco ou fluxo de pagamento nesta revisão; não coletar dados genéticos reais nas ferramentas. Preservar fichas existentes e não inventar procedimentos de segurança ou resgate.


## ECO-05 — NÃO IMPLEMENTADO (29/11/2026)
Distinção entre centros com tecnologia de Selos de Troca e povoados com escambo documentada. Não há automatização de disponibilidade regional, conversão de saldo, coleta ou remuneração de serviços. Preservar fichas e catálogo; sem introduzir taxas ou tabelas regionais por inferência.

## Medicina e afecções — v0.214 (29/11/2026)
PARCIALMENTE IMPLEMENTADO: descrição do Kit de Medicina no catálogo inclui ervas medicinais, sem alteração de nome, preço, carga, propriedades ou identificadores. NÃO IMPLEMENTADO: Debilitante (redução de 1 a 6 Graus por doença/clima; 1 Grau de Conhecimento por aplicação de veneno debilitante, acumulável e combinável), tratamento, duração, recuperação e efeitos derivados. Não migrar fichas nem alterar rolagens, combate ou Foundry.

NÃO IMPLEMENTADO: persistência de veneno debilitante até antídoto, doenças geralmente até tratamento, clima até resolver a causa ambiental, contagem de 2 turnos próprios por acúmulo de veneno-base e 1 turno para Bênção/Aflição, neutralização/atenuação por Sagrado + Veneno e restrição da Aflição a Atributos e de Veneno a Conhecimentos, inclusive na mistura. Nenhuma alteração de código, fichas, rolagens, descanso, requisitos ou simulador nesta revisão.

NÃO IMPLEMENTADO: produção de medicamentos por Alquimia e aplicação mediante Medicina. A fabricação e as receitas são livres, a critério do Narrador; sem catálogo obrigatório. Combinação Alquimia + Medicina com Alquimia Avançada ou Medicina Avançada, conforme regras de fontes; a habilitação específica não foi validada em código nesta revisão. Apenas documentação; nenhuma receita, item comprável, Perícia ou lógica de rolagem introduzida.

NÃO IMPLEMENTADO: restrições de categorias da debilitação e trauma de Práticas condicionado a dano à Vida e Perícia futura; nenhum código, catálogo de Perícias, simulador ou Foundry alterado.

Golpe Traumático: verbete documental PROPOSTO, não disponível no criador; NÃO IMPLEMENTADO para rolagens, aplicação de trauma ou tratamento. Nenhuma alteração de código.

NÃO IMPLEMENTADO/VALIDADO nesta revisão: nova resolução de Hemomancia G2 como ataque que converte dano redirecionado à Vida pela tabela comum e habilita trauma de Práticas. Alterações exclusivamente documentais; nenhuma mudança de rolador, simulador, fichas ou Foundry.

Golpe Traumático: conversão convencional de dano à Vida registrada; efeito de trauma ainda NÃO IMPLEMENTADO. Não alterar a escala geral de dano.

NÃO IMPLEMENTADO: debilitação de Práticas proporcional à Vida efetivamente perdida (1 Grau por Vida), em Golpe Traumático e Hemomancia G2. Nenhuma alteração de código.

NÃO IMPLEMENTADO/VALIDADO: cauterização terapêutica de Fogo sem dano com Medicina + Disciplina + Destreza; tratamento dos traumas e redução proporcional à Vida. Alteração documental, sem alteração de rolador, catálogo comprável, simulador ou Foundry.

## Armadura Muito Pesada — v0.215
PARCIALMENTE IMPLEMENTADO: catálogo web G1 com 17 de Integridade e preço nulo (sem compra automática); liberação do equipamento desde nível 1 no criador e em conflitos; imunidade a Sangramento e resistência a Ruptura documentadas, sem implementação/validação funcional de combate. Foundry não alterado. Testes de regressão atualizados, execução ainda não verificada.

## Armadura Muito Pesada — v0.216
IMPLEMENTADO (não validado em navegador): preço 40 VT no catálogo web e compra pelo fluxo convencional; categoria Muito Pesada nos filtros. Simulador aplica metade dos Êxitos físicos após crítico, zero dano de Temor inclusive Ruptura/Fulminante e bloqueia Sangramento por Cortante; Temor preservado na rolagem e transferência. Natureza física/mágica declarada no modo Normal; Armas é físico e Conjuração é mágico. Golpe Colossal adicional também passa pela proteção. Condições manuais e efeitos mágicos específicos permanecem sob arbitragem. Testes de regressão escritos; Foundry não alterado. Regras gerais de dano excedente à Vida não modificadas.

## Armaduras — v0.217
IMPLEMENTADO: preços avulsos web G1 Leve 5 / Média 10 / Pesada 15 / Muito Pesada 40 VT; preço de referência em fichas G1 identificadas pelo catálogo atualizado sem cobrar novamente; redução física no comparador limitada à Integridade disponível; manobras preservadas. Excedente/dano à Vida permanece manual conforme estado anterior do comparador. Foundry preservado, diferença de preços web registrada nos testes de paridade. Testes de regressão escritos; validar execução antes de integrar.

## Consulta do Codex Genético — revisão didática 29/11/2026
IMPLEMENTADO: mapa-consulta.html reutiliza gene-graph.js e catálogo da ficha, sem executar inicialização, compra ou salvamento da ficha em modo consulta. Validação estática realizada; testar navegação, zoom, pesquisa e celular no navegador antes de classificar como VALIDADO. Modo narrativo por faixas documentado, sem conversão automática de alcance/área/deslocamento.


## Blocos Em revisão — 29/11/2026
IMPLEMENTADO (estático): listas, tags e material de comparação HTML expansível nos dois livros. NÃO VALIDADO em navegador; sem alteração de rolagens, fichas, simulador ou Foundry.


## Navegação do livro único — 29/11/2026
IMPLEMENTADO: capítulos do Narrador integrados ao livro.html; rota narrador.html compatível com âncoras antigas; cabeçalho sticky, atalhos e sumário compensados pela altura do cabeçalho; lista e conteúdo Em revisão unificados. Validação estática; validação visual em navegador pendente. Sem alteração de mecânicas, fichas, simulador ou Foundry.


## Equipar armaduras e Carga corporal — 29/11/2026
IMPLEMENTADO (inspeção estática): o criador de personagens já verifica bodyLoad(next) contra bodyCapacity() no ato de equipar. O criador de conflitos possui controle de carga total e restrições de origem/Grau, mas não foi encontrada verificação equivalente de compartimento corporal no ato de equipar. DIVERGÊNCIA DE IMPLEMENTAÇÃO: conferir a paridade em etapa de automações; nenhuma alteração funcional nesta revisão editorial, nem validação em navegador.


## Demonstrações editoriais de Atributos
Retiradas do livro as duas demonstrações opcionais de Defesa/Movimento e perda de Vida e a carga do script isolado de demonstração; preservadas as tabelas, exemplos estáticos e ferramentas de ficha. Nenhuma mudança na automação de regras.


## Afecções e ficha de criação — 30/11/2026
NÃO IMPLEMENTADO: doenças individualizadas somente nos dados, recuperação por dias/Grau, recuperação de trauma 1:1 com Vida, proteção Sagrado/Sangue contra trauma e estimulantes temporários. Registro manual adicionado às fichas imprimíveis, sem alterar o criador, rolador, simulador ou Foundry. Revisão editorial e validação estrutural das fichas não equivalem a validação funcional.


## Ficha de três páginas — 30/11/2026
IMPLEMENTADO editorialmente: layout imprimível e referência de mesa. NÃO VALIDADO visualmente/na impressão A4. Sem alteração no criador digital, rolador, simulador ou Foundry; posicionamento do ponto opcional da criatura pequena e efeitos temporários continuam sem migração de automação.


## Controle tático — 30/11/2026 (histórico; substituído pelo registro abaixo)
NÃO IMPLEMENTADO na regra nova: libertação conjunta pela própria DE e recuperação de Caído/Atordoado/buracos por movimento (8 m de referência) ou auxílio. Comparador antigo usa DE do agressor e levantamento por 4 movimentos com −1A enquanto caído. Atualização normativa/editorial concluída, automação e validação funcional pendentes. Não modificar efeitos próprios de afecções ou outras condições.


## Buffs, Debuffs e Controles por Integridade — 30/11/2026
NÃO IMPLEMENTADO no comparador/rolador/criador de conflitos: duração de Buff/Debuff, Integridade por controle, reaplicação por máximo, penalidades por condições distintas e libertação conjunta por redução. IMPLEMENTADO editorialmente em branch de revisão: exemplo didático isolado com resultado informado manualmente, sem alterar fichas ou rolagens. Validação funcional e publicação ainda não verificadas. Foundry não alterado.


## Intensidade de controles elementais — 30/11/2026
NÃO IMPLEMENTADO: intensidade própria por Grau e forma, conjuração focada/área, composição de penalidades de intensidades distintas. Exemplo interativo do livro representa controles básicos. HTML e referências em branch de revisão; simulador, ficha e Foundry não alterados.


## Escala de intensidade e alvos das magias — 30/11/2026
NÃO IMPLEMENTADO no simulador/rolador: seleção de intensidade e limite de alvos por Grau, validação individual dos alvos e controles com intensidade variável. Tabela editorial no Livro e Mecânicas; exemplo de libertação permanece restrito a controles básicos.


## Fabricação modular — 30/11/2026
NÃO IMPLEMENTADO: projetos persistentes, progresso de fabricação, tempo mínimo, perdas e consumo de materiais, melhoria de itens, composição mista, integração dos dados de arma à fonte Disciplina e elevação por Grau. Aguardam detalhamento operacional. Não alterar simulador, inventário, IDs ou Foundry nesta etapa de design.


## Oficina, conserto e qualidade de materiais — 30/11/2026
NÃO IMPLEMENTADO: proteção de oficina (anula ceil(T/2)), conserto em metade do tempo com mesma exigência de E, degradação 1 unidade por T, recuperação/refinamento e qualidade resultante. Sem alteração de reparo publicado, inventário, simulador ou Foundry.


## Refinamento e Alquimia — 30/11/2026
NÃO IMPLEMENTADO: transições de qualidade por 1h, fabricação alquímica por tempo correspondente de armas/armaduras e requisitos de ferramentas/estações. Kits existentes apenas inspecionados; nenhum item ou código alterado.


## Fabricação — edição do livro
IMPLEMENTADO editorialmente na branch: seção #fabricacao e subseções, tabela de E/tempo, esquemas e medidores estáticos, sumário, lista de revisão e bloco Em revisão. NÃO IMPLEMENTADO em ferramentas: cálculo de progressão por Grau, inventário, consumo, projetos ou rolagens. Sem mudança no Foundry.

## Fabricação de projetos complexos — 30/11/2026
[Registro autoral](srd-fabricacao-projetos-complexos-2026-11-30.md). IMPLEMENTADO editorialmente em branch: livro HTML, tabela de fabricação, referência de Bioética e registros. NÃO IMPLEMENTADO em ferramenta de fabricação, fichas, inventário, rolagens ou Foundry. Sem validação de navegador ou playtest.

## Projetos, Aptidões e materiais relativos — 30/11/2026
[Registro autoral](srd-projetos-aptidoes-materiais-2026-11-30.md). IMPLEMENTADO editorialmente: tabela geral, classificação e combinação de fontes no livro HTML, verbetes e SRD. NÃO IMPLEMENTADO nas ferramentas: projetos, validação de fontes por etapa, quantidades, cooperação, progresso persistente. Sem alteração de compras, inventário, Foundry ou fichas. Validação visual e playtest pendentes.

## Organização dos apêndices — 30/11/2026
IMPLEMENTADO editorialmente: apêndices separados no HTML unificado, sumário e referência na criação; âncoras antigas preservadas. Sem automação de fabricação, validação visual ou mudança em fichas e Foundry.

## Esclarecimento editorial — catálogo de Equipamentos Gerais
Correção editorial: restaurada a sequência anterior dos equipamentos, armaduras, reparos e focos no HTML do livro. Apêndice Equipamentos Gerais contém 100 registros (95 não legados e cinco legados) derivados de prototipo-ficha/catalog.js; exibição estática, sem modificar o catálogo, os preços, a loja, fichas ou automações. Verificação de ordem, preservação de âncoras e contagem de registros realizada; publicação do Pages e renderização ainda não verificadas.

## Revisão editorial — materiais e crafts básicos
IMPLEMENTADO editorialmente no HTML e no espelho interno: materiais, qualidade, propriedades, refinamento, oficinas, procedimento comum, armas, armaduras, consertos, preparados, focos e tabela geral. Verificação estática de 217 IDs anteriores, cinco figuras e preservação integral dos blocos de inventário e catálogo. Sem mudanças nas automações, fichas, preços, catálogo cadastrado ou Foundry. Publicação e renderização não confirmadas.


## Runa Espinhos — revisão racial e acerto em área (01/12/2026)
[Decisão autoral](srd-runa-espinhos-explosao-2026-12-01.md). **DEFINIDO:** Explosão Rúnica gratuita substitui Escudo Rúnico, fisiologia elemental e +1 Vida em cada uma das faixas Incapacitado e Inconsciente, recuperação convencional, imunidade a Sangramento, doenças e venenos; demais condições preservadas. Ativação 2 Coragens, investimento de toda reserva restante de uma vez, raio mínimo 5 m, acerto progressivo por E+T com alvo principal prioritário; dano integral de E e metade de T em todos atingidos e no próprio usuário, sem comparar a própria DE. Revoga regra anterior de morte automática e o modelo de acerto integral/exclusivo do principal de Golpe Colossal v0.121; preserva dano reduzido e limite de Coragem próprios do Colossal. **IMPLEMENTADO:** livro HTML/Markdown e verbetes (commit 2062b59), concessões e faixas de Vida em ficha e Criar Conflito, catálogo compartilhado e comparador (e23db25). Comparador bloqueia Sangramento/Envenenamento de Runa Espinhos e limpa essas condições na normalização; Explosão Rúnica tem resolução manual, sem botão que cobre custos incorretos. Seis verificações isoladas aprovadas: sintaxe da ficha, concessões/compra convencional, Vida e faixas, acerto progressivo/falha/DE coordenada integral, imunidades no comparador, catálogo. Suíte completa, CI e navegação ainda não verificadas. **PENDENTE:** prioridade formal dos adicionais, custo-base da conjuração junto às 2 Coragens, escudo próprio/autodano e falha, consequência mínima de Inconsciência, expansão exata por magia, cargas corporais e perda permanente de Grau não recuperada. DE total manual de formação não informa custos marginais; resolução parcial nesse caso permanece manual. Fichas legadas com Escudo Arcano registrado como adquirido sem origem discriminada exigem conferência manual, não apagar compra legítima nem conceder novamente benefício racial. Doenças e demais efeitos não têm automação completa. Foundry não alterado.


## Modalidades de ataque e CC — 01/12/2026
IMPLEMENTADO EDITORIALMENTE no livro; NÃO IMPLEMENTADO nas automações: seleção da modalidade antes da rolagem, DE integral, dano e Integridade híbridos reduzidos separadamente, reaplicação pelo maior valor após modalidade, manutenção das penalidades na libertação. Foundry não alterado. Validação visual e integração com simulador pendentes.


## Fulminantes e mapa — 01/12/2026
IMPLEMENTADO: ficha web e comparador elevam Disciplina, preservam contribuição da arma e permitem Golpe Fulminante desarmado com Pugilismo. Dano de Temor preservado. Catálogo compartilhado atualizado; Criar Conflito não tinha fluxo de ativação Fulminante específico, não foi acrescentado um fluxo novo. Teste isolado de composição armado/desarmado e layout do mapa aprovado; suíte completa, interação real e renderização pendentes. Foundry não alterado.


## Constelação Raciais — 01/12/2026
IMPLEMENTADO visualmente: ramo Raciais, Perseverança Humana consultável como benefício sem compra, referências de especializações e ícone. Não alteradas concessões, custos, uso de Perseverança ou salvamentos. DIVERGÊNCIA recuperada: concessões v0.132 de Armas de Fogo e Transfusão Sanguinária ainda não migradas aos criadores. Migração de compras legadas permanece pendente; Foundry preservado.


## Distribuição de XP racial — 01/12/2026
IMPLEMENTADO: concessões automáticas de Humanos e Sangue conforme v0.132; Puros recebem Sagrado e um básico, Foco condicionado; Runa 16 XP iniciais, teto acumulado 260; Trevas 3 XP; exclusivas raciais 0 XP. Saldo recalculado sem remover compras de Trevas. Testes isolados de concessões, custo e teto; suíte completa, visual e migração de fichas reais não validadas. Foundry preservado.

## Linhagens — 02/12/2026
IMPLEMENTADO na revisão web: 15 XP universais; somente concessões exclusivas; custos normais das Perícias comuns; G1 favorecido opcional; essência corporal separada da Perícia; registro manual de Transfusão disponível para Lucker de Sangue sem Sangue, mas amplificação comum continua restrita à Perícia Sangue. Explosão Rúnica mantém resolução manual. Fichas registradas preservadas e recalculadas com aviso de revisão. Testes isolados das funções reais de criação confirmaram orçamento, concessões, G1 opcional, preço de Foco e Armas de Fogo e exclusividade. Suíte completa, navegador, migração E2E e publicação efetiva devem ser verificadas separadamente. Foundry preservado.

## Artista Marcial — 02/12/2026
IMPLEMENTADO no comparador: escolha gratuita após acerto crítico desarmado se nenhuma manobra foi declarada; resolução pela mesma rotina de manobras, sem novo crédito de Coragem. Catálogo/ficha atualizados; ficha individual não possuía fluxo específico de manobra e continua manual, usando recuperação normal de crítico. Criar Conflito conserva resolução manual de manobras. Cravar e Colossal: revisão editorial sem mudar automações. Testes isolados e navegação visual registrados no PR; Foundry não alterado.

## Ambidestria e especializações — 02/12/2026
IMPLEMENTADO: requisitos de peso na aquisição e no uso das especializações corpo a corpo, requisitos de Ambidestria e Manejo Perfeito, catálogo compartilhado, compra conjunta, nomes e layout do mapa. Comparador mantém exigência da categoria exata e valida especialização para Manejo Perfeito. Chicotes cadastrado em revisão, compra bloqueada. PARCIALMENTE IMPLEMENTADO: Ambidestria (aquisição, descrição e pré-requisitos); a composição de dois usos de Disciplina e a resolução mista permanecem manuais, não automatizadas pelos modos de ação existentes. Testes isolados de aquisição, exigência de peso, alternativa Foco e validações do comparador: 21 verificações aprovadas; validação visual/E2E e CI completas pendentes. Sem mudança de Foundry.


## Codex Genético — órbitas por Aptidão (02/12/2026)
IMPLEMENTADO na branch `ui/codex-genetico-aptidoes-20261202` ([PR #248](https://github.com/Ike-Grifact/Codex-RPG/pull/248)): layout compartilhado por criador, mapa de consulta e Criar Conflito; sem mudança nas regras, IDs ou persistência. VALIDADO no escopo isolado: sintaxe JavaScript, inventário dos IDs configurados e 128 configurações geométricas sem colisões entre grupos/cartas. E2E atualizado, não executado: os workflows [criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46808110304) e [conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46808110305) falharam antes do Chromium em testes de requisitos legados (MELEE_MASTERY_IDS ausente no contexto isolado), expectativas anteriores de especialização e outros testes de regras/importação, fora do escopo visual. Não declarar validação de navegador, merge ou publicação. Foundry não alterado.


## Especialização em Chicotes e painel do Codex Genético — 02/12/2026

IMPLEMENTADO na revisão: aquisição de Chicotes por 1 XP com Destreza 3, Agilidade 1 e uma Perícia de peso, inclusive compra conjunta no criador e humanoides; comparador valida graus e conserva habilitação do peso exato. Verbete, catálogo, livro e apresentação sincronizados. Painel de detalhes confinado ao mapa, com corpo rolável único, cabeçalho e link do verbete separados da rolagem; correção específica para evolução. Nenhum ID, ficha salva ou regra de outros efeitos foi alterado. Validação real de navegador e publicação devem ser confirmadas separadamente.


## Codex Genético — largura e modo tela cheia (02/12/2026)

Decisão visual do autor: aproveitar as bordas do navegador e retirar controles duplicados. Criador e evolução expandem a largura somente na visualização genética; barra única no mapa com zoom, centralização, futuras ramificações e tela cheia. O seletor oferece visão geral de todo o mapa. Tela cheia nativa quando disponível e modo expandido no navegador como fallback; Esc ou botão para sair. Orçamento e confirmação/descarte de XP permanecem no mesmo contêiner, sem clonar compras. Na criação, confirmar pode reconstruir a etapa e encerrar a tela cheia. Consulta do Livro e mapa de conflito usam a mesma navegação. Regras, IDs, persistência e Foundry inalterados.

IMPLEMENTADO; teste independente de navegador ampliado para verificar largura, tela cheia nativa/alternativa, saldo, descarte, detalhes e link. A execução anterior do teste de inspector falhou na navegação da etapa de VT (não chegou a verificar o painel); fluxo corrigido. Validação no navegador deve ser confirmada pelo resultado do workflow.


## Codex Genético — Corpo Fechado e Dilema (02/12/2026)

Decisão autoral visual: Corpo Fechado e Dilema pertencem ao ramo Vigor e Recuperação, abaixo das Aptidões. Retirados do ramo Corpo a Corpo e Armas, preservando a sequência dos demais nós, IDs, custos, requisitos e benefícios. Substitui os agrupamentos anteriores em Proteção/Corpo a Corpo; não altera regras. As duas Perícias ocupam uma linha própria no ramo Vigor.


## Artista Marcial e organização do ramo Corpo a Corpo — 02/12/2026

**DEFINIDO (autor):** Artista Marcial concede +1 A (Antecipar) ao agarrar um alvo ou objeto; preservam-se requisitos, custo, manobras, sinergia com Pugilismo e crítico. Aplicação operacional adotada: bônus no teste destinado a agarrar, não durante a manutenção de Agarrado. No comparador, aplica-se à manobra Agarrar declarada antes da rolagem; não se recalcula retroativamente um crítico com manobra escolhida depois. Agarrar objetos e demais contextos sem declaração automatizada continuam manuais. A organização do mapa passa a seis linhas: Pugilismo e Artista Marcial; Armas Leves, Médias, Pesadas e Saque Rápido; Golpe Fulminante e Golpe Colossal; duas linhas de especializações; Ambidestria, Especialização em Disciplina e Manejo Perfeito. IDs e custos preservados.

IMPLEMENTADO: bônus na declaração marcial do comparador, texto no site e catálogo compartilhado. Validação isolada de sete cenários de declaração; E2E e publicação ainda não confirmados.


## Codex Genético — controles superiores e busca (02/12/2026)

Decisão visual: zoom −/centralizar/+, porcentagem, tela cheia e mostrar/ocultar futuras no topo esquerdo; seletor de ramo e pesquisa por nome no topo direito. Em celular, duas faixas responsivas. Busca incremental por Aptidão ou Perícia, insensível a acentos e maiúsculas, sem rearranjar o grafo; selecionar resultado centraliza e consulta o nó, inclusive futuro individual sem liberar as demais ramificações. Enter escolhe o primeiro resultado; Esc fecha sugestões. Removidos campos de busca externos duplicados. Compartilhado por criador, evolução, consulta e Criar Conflito; nenhuma alteração em regras ou XP.

IMPLEMENTADO: sintaxe e quatro verificações de pesquisa isolada aprovadas; teste de navegador ampliado, resultado ainda não confirmado.


## Golpe Colossal e Domínio Psíquico — 02/12/2026

**DEFINIDO (autor):** Golpe Colossal combinado com Golpe Fulminante causa também metade do dano de Pavor nos alvos adicionais atingidos. O principal conserva dano integral; os adicionais recebem metade do dano de Êxitos e, somente com Golpe Fulminante ativo, metade do dano de Pavor. Convenção: multiplicador crítico antes do arredondamento para baixo, por componente, preservando proteção Muito Pesada. DE acumulada progressiva por ordem declarada, principal prioritário; cada formação coordenada conta uma vez. Sem atingir o principal, nenhum adicional é atingido. Custos, raio, quantidade de alvos e transferência de Pavor preservados.

**DEFINIDO (autor):** Domínio Psíquico é Perícia racial exclusiva dos Luckers Puros, concedida gratuitamente conforme regra geral racial; reduz em 1 turno a conjuração de magias psíquicas. Convenção operacional: mínimo de 1 turno (imediata), após reduções de foco, sem alterar cargas ou Coragem. G4 misto não recebe redução automática até definição de escopo. Não concede Foco nem outras habilitações.

IMPLEMENTADO: comparador calcula dano adicional e progressão individual; DE coordenada total sem decomposição ainda depende de arbitragem parcial. Domínio Psíquico integrado ao catálogo, criador, mapa e concessão humanoide; tempo efetivo aplicado no compositor de magia da ficha, comparador mantém confirmação manual de preparo. Foundry não alterado. Validação de navegador pendente.


## Esferas Espirituais — 02/12/2026
IMPLEMENTADO editorialmente em branch: verbetes, catálogo público e livro HTML/Markdown. Automação deve ser atualizada separadamente; não considerar a revisão editorial validação de rolagens. Foundry preservado.


IMPLEMENTADO em branch: requisito Especialização em Disciplina, elevação temporária de Força na pilha do criador, retirada da conversão arbitrária em d20, consumo total e retenção gratuita nos dois golpes. Entrada de Bênção manual. PARCIAL: manobras de Disparo e Impacto, alcance, comparador independente e visualização; sem validação de navegador/CI. Tabela temporária G7–G11 em revisão.

Revisão de consistência: botão de gasto unitário do Disparo removido; a ação utiliza a preparação de Disciplina + Força. Retenção gratuita exibida na composição. Validação sintática do app: passed.

Retenção espiritual automática: função comum para limite, custo de retenção (zero no golpe espiritual) e consumo total. Compositor substitui checkbox pago por aviso automático; finalização e descarte de rolagem já revelada consomem as esferas (proteção operacional contra re-rolagem gratuita). Sintaxe JS verificada e 72 asserções isoladas de retenção/custo/consumo aprovadas. Sem teste de navegador ou regressão integral.

Organização autoral: mapa genético, catálogo público, catálogo da ficha, resumo do Livro e ações da ficha reorganizados; scripts do criador e mapa de consulta com versão de cache atualizada. Foundry preservado.

Longo alcance: requisitos, catálogo, verbetes, mapa e resolução de DE/dano em área no comparador atualizados em branch. Validação sintática isolada; consumo de munição por alvo adicional, integração visual e regressão integral pendentes.

IMPLEMENTADO: consumo em lote para projéteis de recipiente rápido no rolador e comparador, bloqueio de estoque insuficiente, débito antes das faces. Comparador mantém confirmação manual de consumo para arremessos/famílias sem estoque automatizado. Rolador individual calcula bônus e custo; resolução de alvos adicionais no comparador. Golpe Traumático e Disparo Tático exibidos sem compra/automação. Verificações isoladas de munição; validação visual e regressão integral pendentes.
Teste isolado de munição: 72 asserções aprovadas nos dois planejadores (C0–C5, estoque suficiente/insuficiente, não mutação).


02/12/2026 — Golpe Traumático e Disparo Tático: IMPLEMENTADO na apresentação dos verbetes e requisitos no catálogo/criador; compra bloqueada por XP pendente. NÃO IMPLEMENTADO: seleção e consumo da ativação de 1 Coragem nos roladores, aplicação de trauma proporcional à Vida efetivamente perdida, redução temporária de dados e recuperação de trauma no comparador. Validação de navegador e regressão integral pendentes. Foundry fora do escopo.


02/12/2026 — IMPLEMENTADO: custos de 1 XP em Golpe Traumático e Disparo Tático nos dois catálogos, removido bloqueio incondicional e mantidos os requisitos. Verificação estrutural dos custos e 88 combinações de requisitos por modelo em teste isolado equivalente. NÃO IMPLEMENTADO: ativação nos roladores, aplicação do trauma, piso 1d6 nas rolagens afetadas e restauração automática por cura. Navegador e regressão integral pendentes. Foundry não alterado.


02/12/2026 — Trauma generalizado: verbetes, Livro do Jogador e textos de catálogo/criador atualizados; aquisição de 1 XP e requisitos preservados. NÃO IMPLEMENTADO: ativação, debilitação simultânea de todas as Práticas, piso G0, estado de tratamento médico e recuperação simultânea por Vida recuperada. Não reduzir Graus comprados nem XP. Validar rolagens e simulador após implementar; Foundry inalterado.


02/12/2026 — Tratamento médico: IMPLEMENTADO na redação do Livro do Jogador, seção de Narrador incorporada ao livro, Medicina Avançada (como referência à Medicina comum) e documentação. NÃO IMPLEMENTADO: modo de teste E − T ≥ 5 com cooperação, aplicação de 1 Vida, limite diário por paciente, vínculo com tratamento e restauração simultânea de trauma. Preservar recuperação natural de descanso e demais tratamentos. Validação visual pendente.


02/12/2026 — Atualizados textos de Medicina e Recuperação Vigorosa no site, catálogo e criador. NÃO IMPLEMENTADO: resolução automática dos dois limiares médicos, habilitação de descanso por tratamento, limite diário, trava por faixa de Saúde e restauração de trauma. XP de Recuperação Vigorosa continua indefinido, compra bloqueada. Validação visual pendente.


02/12/2026 — Organização editorial: tratamento médico em seção própria do Livro do Jogador, âncora tratamento-medico preservada, referências e tabela. Sem alteração nos roladores ou automações. Validação estrutural e visual são independentes.


02/12/2026 — Nomes de exibição das quatro especializações de longo alcance/arremesso atualizados nos catálogos e no mapa genético; IDs, slugs, compra e mecânicas preservados. Validação estrutural, sem teste visual de navegador.


## Trajetória e cobertura — 02/12/2026
NÃO IMPLEMENTADO nesta revisão: seleção de criatura intermediária, disparo indireto exclusivo de arcos com alcance efetivo/ausência de Furtividade/cobertura livre, bloqueio de trajetória e precedência obrigatória de Golpe de Sorte sobre Vantagens. O comparador não contém mapa, distância nem cobertura estruturados; o seletor situacional não expõe o estado `luck` embora o motor comum o possua. A validação de vantagens automáticas, afinidade e bônus não classificados como Vantagem exige revisão transversal. Sem alterar o motor, catálogos de itens ou Foundry. Regra definida no Livro HTML e na página de Mecânicas; publicação e testes de navegador pendentes.


## d20 — 02/12/2026
IMPLEMENTADO na branch: tabelas de faces d20 do criador de ficha e motor compartilhado atualizadas, mantendo faces 1–12 e índice crítico 20. Livro HTML/Markdown sincronizados. Ataque indireto de lança-granadas permanece NÃO IMPLEMENTADO; geometria e condição de Golpe de Sorte também. Sem alteração de Foundry, acesso a dados ou parâmetros de equipamento. Validação isolada e navegador separadas.


## Endgame — 02/12/2026
DEFINIDO em SRD-ATUAL: d20 final, limite de um d20 rolado por jogador, coordenação ×2 da DE individual do alvo, acerto conjunto com dano individual e Integridade compartilhada processada na ordem, G6 até 9 mantidos com custo normal. IMPLEMENTADO nesta branch: tabela de faces nos dois motores web e Livro (commits 948e2c1, 09a576b, 9b678b8); cache renovado para 20261202-endgame. Validação isolada: 20 faces, primeiras 12 iguais ao d12, totais E/A/T 28/10/21, crítico 20=4E+2A, quatro exemplos de dano individual conferidos por cálculo de referência (não são testes do comparador). NÃO IMPLEMENTADO: limite transversal de d20 por pilha, seleção/pagamento até 9 mantidos G6, coordenação e resolução de dano conjunto (inclusive transição Integridade/Vida), XP e compra monstruosa de d20, áreas/chefes compostos. Não confundir regra definida com comportamento atual do comparador. Não alterar Foundry. Testes E2E e validação visual pendentes.


## Endgame — revisão autoral de 02/12/2026
NÃO IMPLEMENTADO nesta revisão documental: substituir limite G6 de 9 por 6 mantidos, custo de conversão por 60 XP, Atributo efetivo = 3 × Grau + conversões para Vida/DE de monstros extraordinários. Preservar os 2 mantidos naturais, custo por adicional e reserva de 8T. Não aplicar teto defensivo monstruoso de 30 automaticamente enquanto em estudo. Implementação anterior do d20 final preservada; continuam pendentes as demais automações de endgame, validação de fichas, combate e navegador. Sem alteração de site, motores, Foundry ou publicação na main.


02/12/2026 — IMPLEMENTADO editorialmente na branch de balanceamento: `livro.html` (5c65cc3), MD Jogador (1cded51), MD Mestre (897ffe9), `mecanicas/index.html` (f1cf680). Conferência de âncoras e redirecionamento, limites, fórmulas (34/28 e 35/31) e presença das regras de dano individual nos dois capítulos, MD e Mecânicas aprovada. NÃO IMPLEMENTADO nesta etapa: compra de conversões, retenção G6, valores derivados monstruosos, coordenação/DE e dano conjunto nos motores. Sem navegador, regressão integral, Foundry ou publicação na main.


## Automação de endgame G6 — 02/12/2026
IMPLEMENTADO na branch: Criar Conflito compra/devolve d20 por 60 XP para cada d12 disponível, registra conversões por Atributo no JSON e no saldo, bloqueia redução de Grau incompatível, usa ×3 + conversões nos derivados de Vida/DE de monstro extraordinário, seis mantidos G6 com custo de 1T por extra e reserva de 8T; botão explícito de preencher reserva ao iniciar novo conflito, sem recuperação automática por rodada. Comparador importa as conversões, recalcula defesa/saúde e permite seis mantidos na sugestão. Limite de 1d20 no rolador da ficha do jogador e comparador (bloqueia pilha inválida, não apaga compras). Formação no comparador: selecionar aliado como atacante, formar com outro do mesmo lado, DE de cada alvo ×2 (teto coordenado 30), dissolução ao restar menos de dois vivos, saída manual para movimento/alvos diferentes; geometria conferida na mesa. DE natural monstruosa bruta 31 permitida até decisão do teto, não altera teto narrativo 30. Dano convencional individual: Integridade primeiro, excedente à Vida pela escala vigente, aplicação única. Registros de dano antigos ficam para conferência manual. PARCIALMENTE IMPLEMENTADO: ação conjunta assistida, entradas manuais E/T finais e dano individual pós-modificadores, 2–3 participantes distintos, alvo comum, soma apenas para acerto, dano sequencial e transferência de T, registro de turnos. Não é fluxo de rolagem conjunta completo: custos, convocação progressiva, efeitos e críticos são conferidos externamente; trava legada de ação individual por rodada permanece. NÃO IMPLEMENTADO: integração de rolagens/Antecipar/protagonismo, áreas em formação (bloqueadas no comparador para técnicas cumulativas), chefes compostos, barreiras e dano especializado não definido; crítico monstruoso de 5–6 faces críticas é bloqueado com aviso, sem extrapolação. Escopo humanoide monstruoso preservado. Validação: sintaxe de sete JS/MJS sem imports/exports em runtime isolado; 20 asserções com funções extraídas dos módulos e dependências reais do catálogo; mais 3 de formação (mesmo lado, morte, saída), todas aprovadas; sem navegador, suíte E2E, CI ou teste de interface móvel. Fichas antigas sem conversões recebem zero; Vida atual absoluta preservada dentro do novo máximo, sem cura automática. Foundry e main não alterados.


02/12/2026 — IMPLEMENTADO: crítico máximo 4 em resolveRoll e criticalFaces; retirado bloqueio de cinco/seis mantidos críticos, dano dobrado uma vez, recuperação 2, sem descartar símbolos. Rótulos indicam grau, não quantidade de faces. Livro HTML e espelhos internos sincronizados. Cache web renovado. Validação isolada dos graus 2–6 e seleção mista: seis testes aprovados; sem publicação na main, navegador ou Foundry.


02/12/2026 — IMPLEMENTADO: Disparo Elemental no verbete, catálogo público, Livro, catálogo da ficha, catálogo compartilhado do Criador de Conflitos, metadados, requisitos cumulativos e mapa genético (cinco linhas 3/2/4/4/2, Saque Rápido e Olhos de Águia na segunda linha). Oito combinações de requisitos no catálogo compartilhado aprovadas; sintaxe JS isolada conferida. NÃO IMPLEMENTADO: aplicação automática de alcance, supressão de área, validação de arma na declaração e combinação de efeitos; usar resolução manual até sincronização. Sem testes visuais de navegador/Foundry/main.


02/12/2026 — PUBLICADO NA MAIN: PR #260 redirecionado da branch intermediária para main e integrado mediante autorização expressa do autor. Merge 48f6518e7ada608da6d315226d21a8ff01987041, preservando histórico. Conferidos Disparo Elemental, ordem 3/2/4/4/2 no mapa e teto de crítico no motor na main. Publicação do site hospedado e validação visual ainda exigem conferência independente; pendências de automação anteriores continuam abertas.


02/12/2026 — Sinergias: alteração exclusivamente editorial no site (CSS compartilhado e nove verbetes), sem alterações nos motores ou compras. Verificação estrutural dos blocos; renderização em navegador e migração dos demais verbetes pendentes. Publicado no código da main; implantação hospedada não confirmada.


02/12/2026 — revisão editorial dos 38 verbetes distintos nos ramos Corpo a Corpo, Psíquico e Longo Alcance. Alterações em 11 verbetes HTML na main (Disparo de Esferas, Impacto, Artista Marcial, Invocar, Absorver, Passo Etéreo, Arremesso, Golpe Fulminante e três Perícias de peso). CSS compartilhado existente; links e presença de blocos conferidos estruturalmente. Não altera motores, requisitos ou aquisição. Sem validação visual ou implantação hospedada confirmada.


02/12/2026 — IMPLEMENTADO na main: retirada dos pré-requisitos Fulminantes de Colossal e Múltiplo em verbetes, Livro HTML/MD, catálogo público, validação da ficha, catálogo compartilhado/Criar Conflito, sugestões de requisitos do mapa e seleção do comparador. Comparador também verifica os demais requisitos existentes de Múltiplo; versões dos scripts atualizadas. 13 testes isolados de compra e seleção no comparador aprovados; sintaxe isolada conferida. Sem alteração dos efeitos ou custos, Foundry, navegador ou implantação hospedada validada.


## 03/12/2026 — Armas de fogo e Furtividade
IMPLEMENTAÇÃO EDITORIAL na branch revisao/armas-fogo-furtividade-20261203: Livro HTML, verbetes, nome Fuzileiro e requisitos no protótipo; regra de preenchimento e substituição de dados inferiores de Atributo por munição excedente descrita nos verbetes e textos do criador. NÃO IMPLEMENTADO/VALIDADO: motor de reserva de munição, substituição efetiva na rolagem, redução sem habilitação, consumo, falhas, Durabilidade, recarga, Descarga, impactos, modificações e degradação da ocultação no comparador. Não confundir texto/validação de compra com automação de combate. Foundry preservado. Validação de navegador e regressão pendentes.


## 03/12/2026 — Peso das armaduras em testes físicos
IMPLEMENTADO editorialmente no Livro do Jogador HTML e na referência de Vantagens e Desvantagens: condições por peso em Furtividade e Atletismo, com +1T apenas em Furtividade nas armaduras Média, Pesada e Muito Pesada. Automação nos roladores e comparador NÃO IMPLEMENTADA/VALIDADA nesta etapa. Não confundir merge com publicação ou validação de navegador.


## 03/12/2026 — Nome e bloco de Especialização em Armas de Fogo
Correção editorial e de apresentação: ID e permalink preservados; especialização de 1 XP no bloco Longo Alcance do mapa e catálogo público, Fuzileiro racial separado. Sem alteração de requisitos ou automação de combate. Validação de navegador pendente.


03/12/2026 — Mapa genético: reposicionada Especialização em Armas de Fogo junto às demais especializações na base do bloco Longo Alcance; disposição em seis fileiras, sem alterar os nós disponíveis. Versão do script atualizada no HTML para evitar cache antigo. Verificação estrutural; renderização no navegador pendente.


03/12/2026 — Perícia em Arremesso: IMPLEMENTADO no Livro HTML, verbete, índice e catálogo do criador: requisito Atletismo 1, afinidades, validação de compra e rotas de aquisição automática. NOVA REGRA de objetos e corpos descrita, NÃO IMPLEMENTADA no motor de combate, simulador, cálculo de resistência ou colisões. Validação de navegador pendente; Foundry não alterado.

03/12/2026 — Correção de verbetes, classificação ativa e custo de Disparo Tático no painel, redação de Disparo Violento, renovação de Provocar e remoção de Agarrado como requisito do arremesso corporal. Trauma generalizado, provocação com expiração automática, resistência e colisão do arremesso de corpos ainda exigem implementação e validação. Não confundir redação com automação. Foundry inalterado.

03/12/2026 — Comparador (IMPLEMENTADO SOMENTE NA BRANCH PR #262, NÃO INTEGRADO À MAIN): custo fixo de 1 Coragem para Disparo Tático, Golpe Traumático e Disparo Violento (Pavor local para inimigos segundo o fluxo preexistente). Disparo Violento valida compatibilidade de arma e aplica Caído e aviso de deslocamento de 4 m no acerto principal; deslocamento e quedas de altura permanecem manuais. Corrigida divergência de Caído: levantar consome 8 m, sem penalidade automática de símbolos; auxílio continua manual. Trauma apenas orientado no resultado, não automatizado, pois a aplicação de dano efetivo é posterior; não alterar Graus investidos. Provocação, resistência e colisão corporal continuam manuais. Validação estática e de navegador são distintas.

03/12/2026 — Bênção e Aflição: duração de 1 rodada sincronizada no Livro HTML, Mecânicas, verbetes e Markdown. NÃO IMPLEMENTADA a aplicação/expiração automática desses efeitos no comparador; entrada de modificadores externos permanece manual. Não alterar Graus adquiridos nem valores derivados. Foundry inalterado.

03/12/2026 — Arremesso sem armadura: regra de categoria Leve (6 m) registrada no Livro HTML, verbete e SRD. Arremesso corporal continua NÃO IMPLEMENTADO no comparador; nenhuma mudança em outras categorias de peso ou defesas.

03/12/2026 — Deslocamento Forçado: princípio de resistência apenas diante de perigo e arremesso ofensivo convencional registrados no Livro HTML e Mecânicas. NÃO IMPLEMENTADA resolução de colisão, arremesso corporal ou deslocamentos perigosos; regras específicas de queda permanecem manuais. Nenhuma mudança de motor, Foundry ou custos.

03/12/2026 — Fechamento de manobras e perigos: regras HTML e registros atualizados. NÃO IMPLEMENTADAS no comparador as mudanças de libertação/Integridade e intensidade, Caído com movimento menor, Cravar corporal e destruição de escudo, Contundente/Enganchar/Longa, amortecimento, sufocamento, colisões e atualização de rodada. O comparador ainda contém regra antiga de Agarrar pela DE do agressor; migração exige validação de estado e economia de ações. Sem alteração Foundry. Catálogo de Arremesso sincronizado editorialmente; não confundir com implementação de combate.


03/12/2026 — Publicação seletiva autorizada: Livro HTML, Mecânicas, verbetes, textos/metadados/requisitos do catálogo e criador e registros do PR #262. Os três arquivos do simulador permanecem na branch original; não considerar as respectivas automações publicadas. O estado de validação é textual; CI integral e renderização ainda pendentes. Pareamento web/Foundry (PRs #263/#264) separado até homologação.


## Publicação seletiva — Companheiros, invocações e Ataque Feral (03/12/2026)
[Decisão autoral de 30/11/2026](srd-domesticacao-invocacao-ataque-feral-2026-11-30.md) recuperada do PR #243 e publicada seletivamente. IMPLEMENTADO editorialmente: novas seções do Livro HTML e espelhos, verbetes, índice público e referência de características naturais. NÃO IMPLEMENTADO: cálculos de companheiros, compra de Ataque Feral, automação de invocações, migração de fichas ou Foundry. O catálogo do criador ainda requer sincronização específica. Validação visual pendente.


## Catálogo de equipamentos, pacotes e patrimônio — 03/12/2026
Sincronização autorizada: [PR #264](https://github.com/Ike-Grifact/Codex-RPG/pull/264), branch integracao/fichas-site-foundry-v14, commit 94719f2f31b536aea00c5822cf5daef4685ca0d1. IMPLEMENTADO na branch: espelho integral dos 100 registros de prototipo-ficha/catalog.js da main (90 anteriores + 10 ausentes), metadados de carga/empunhadura/munição/estado preservados no modelo e no compendium, bloqueio de registros legados e pendentes na loja, compra avulsa ou kit com três componentes e débito único de VT para os seis conjuntos de longo alcance; munição entra em lote separado, composição e transferência manuais. Workflow regenera os LevelDB a partir das definições antes dos testes e do ZIP, sem publicar release por push de branch. Conferência de identidade JSON e seis somas de preços/famílias aprovada; testes Node registrados, [CI](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/47216704311) ainda não confirmado. Instalação local, migração integral de itens possuídos, motor de Carga, condições por peso, proteção especial de armaduras e automação de munição NÃO VALIDADOS/NÃO MIGRADOS nesta etapa. O preço novo no catálogo não cobra nem altera retroativamente a compra original.
DIVERGÊNCIA IMPLEMENTACIONAL recuperada: Livro/SRD definem 25 VT iniciais num Selo de Troca de 0,5 Carga (ECO-03/v0.211), mas site e Foundry ainda iniciam com 20 VT em recursos de troca. Pacotes de Aprendiz de 5 VT de básico + composição opcional por profissão (propostas de playtest) existem em tabela do Livro, NÃO IMPLEMENTADOS como compra conjunta no criador ou Foundry. Corrigir economia inicial para fichas novas sem crédito retroativo silencioso e sem substituir saldos/itens existentes; definir representação do conjunto básico compacto e manter Conjurador condicionado ao foco pronto. Não confundir os seis kits de armas com pacotes de profissão. Nenhuma alteração de valores ou de regra aprovada.


03/12/2026 — Patrimônio e pacotes do Aprendiz: implementação web autorizada de 25 VT em Selo de Troca único (campo trade.seal, 0,5 Carga fixa inclusive saldo zero) para fichas novas de PJ, sem crédito retroativo em fichas legadas/NPC. Mercadorias físicas separadas, 10 VT/Carga; compras usam selo primeiro e mercadorias restantes quando necessário (convenção de interface). Pacotes opcionais da tabela do Livro disponíveis na etapa de patrimônio; Conjurador bloqueado pelo foco pendente. Conjunto básico representado por item compacto único de 3 Cargas e 5 VT (PROPOSTO), com conteúdo descrito e material para tochas sem quantidade inventada; não adiciona mochila. Permite comprar básico separadamente e depois uma composição profissional por subtotal, sem duplicar básico; compra não concede XP, Perícias ou equipa automaticamente. Carga total estimada e avisos; distribuição corporal e mochila manual. Sem implementação bancária, depósito, resgate ou taxa de compra; Foundry exige adaptação do Selo de Troca e intercâmbio antes de homologação. 


03/12/2026 — Solicitação autoral de interface: criação guiada ou avançada; esta pula as compras iniciais, abre Codex Genético diretamente e permite alternar XP/equipamentos antes da revisão. Formação mínima, linhagem, requisitos e teto de XP continuam obrigatórios na conclusão; ajustes pendentes no mapa exigem confirmar/descartar. Escolha persistida no rascunho; compras existentes não são estornadas ao escolher avançada. Rolador: retirar confirmações de autorização de Grau de magia/Fogo e DE de retirada, concentrar técnicas opcionais em detalhes expansíveis, reduzir confirmações de armadilha e nova rodada. Preparação de magia em vários turnos continua com registro explícito de conclusão, sem eliminar custo ou tempo. DE de retirada de Cravar corrigida para Grau G1–G6 conforme Livro. Consulta rápida na aba Jogar com resumos, verbetes e atalhos para ações já implementadas; não automatiza efeitos novos. Escopo web, sem alteração Foundry. Validação sintática e fluxo isolado; renderização e CI pendentes.

03/12/2026 — Interface web de combate: atalhos de equipamento/elemento e painel vertical de Perícias junto ao compositor. Preparação usa os campos existentes (quando presentes); não implica automatizar Perícias ainda manuais. Levantar escudo reutiliza a combinação e validação do rolador. Nova rodada acessível na Coragem, preservando teto e contadores. Evolução e Codex Genético apresentam lista adquirida e acesso aos verbetes. IMPLEMENTADO em branch; validação em navegador pendente. Sem alteração normativa.

04/12/2026 — Ajuste de layout do painel Jogar: equipamentos e elementos agrupados na mesma coluna, Perícias ocupam a antiga coluna de elementos. Mesmos IDs, eventos e automações. Validação visual pendente.

04/12/2026 — Preparação compacta: atalhos do grimório reutilizam os mesmos controles internos; seleção de técnicas exibida como resumo removível. Ajuste alternativo de equipamento recolhido após seleção; controles de resolução preservados. Não altera os cálculos nem amplia o conjunto de automações. Validação em navegador pendente.

04/12/2026 — Seleção visual de técnicas no grimório, sem duplicar resumo na preparação. Marcador de Coragem é previsão, não débito; seleção/desmarcação reutiliza campos atuais. Tooltip e consulta por toque; ativações imediatas inalteradas. Implementado em branch; validação funcional pendente.

04/12/2026 — Atalhos de equipamento e elemento passam a refletir o rascunho de rolagem; remoção da duplicação no compositor, sem débito por seleção. Mantida configuração contextual de magia e munição. Implementado em branch; validação de navegador pendente.

04/12/2026 — HUD: ajuste manual da Integridade da armadura pelo indicador superior, compartilhando a mesma atualização do inventário e salvamento. Coragem e modificadores sempre visíveis na preparação, sem alteração de custo. Nome abreviado de Transfusão Sanguinária apenas em listas pessoais. Implementado em branch; validação de navegador pendente.

04/12/2026 — Elevação temporária na prévia da pilha: botões por dado de fonte elegível, rascunho step/stepSourceId e cálculo existente preservados; fonte removida cancela seleção. Sem débito ao preparar. Implementado em branch; validação de navegador pendente.

03/12/2026 — DEFINIDO no design: Arremesse uma arma com Cravar, como uma lança, e alcance a DE. Com a Perícia em Arremesso e as habilitações exigidas, ative a característica no acerto. Um alvo só pode sofrer um Cravar por vez. No escudo, Levantar Escudo fica em Desvantagem Extrema (−2E); na armadura, aplica Desvantagem (−1A), que combina com outras condições pertinentes pela escala geral. Não some Carga nem penalidades por novas armas. Ruptura apenas Terra G4; Fogo e Fulminantes preservados. Atualização editorial do site e catálogo de armas novas em branch. NÃO IMPLEMENTADO no motor: migração de propriedades legadas em fichas, estados de armas alojadas, penalidade única, queda, Cravar em arremesso, remoção de Ruptura física/munição e Terra G4. Foundry não alterado. Aplicar manualmente o novo procedimento até validação; não promover testes sintáticos a validação funcional.

04/12/2026 — Avisos Em revisão visíveis no rolador, comparador e Criar Conflito para orientar resolução manual de Cravar e Ruptura até migração. Conferida sintaxe do catálogo, 100 registros preservados e IDs HTML das páginas revisadas. Não validado visualmente em navegador.

04/12/2026 — Inspetor genético: metadados de todas as Perícias antes do corpo; guias estruturados de Arremesso, Ambidestria, cinco Perícias do ramo Psíquico e Esferas, Criar Foco e Escudo Arcano. Corrigidos metadados e textos de consulta de custos (não motor). Testes de DOM acrescentados à suíte do inspetor; validação visual e execução E2E pendentes.


## 03/12/2026 — fechamento editorial marcial, etapa de continuidade
Sem novas regras autorais. Registro de consulta dos sete modelos de armas de fogo restantes (o Revólver permanece comprável), sete tipos de munição/granadas, Funda, projéteis de Funda e recipientes ainda não parametrizados, separado do catálogo G1. Livro HTML e criação guiada exibem a consulta; compra bloqueada por ausência de parâmetros homologados. Não preencher valores por analogia. Flechas de arco longo já têm lote e aljava; efeitos e eventual Cravar continuam em revisão. Cravar físico permanece restrito às armas compatíveis já aprovadas, sem estender a projéteis. Acrescentados guias estruturados de Disparo Fulminante/Múltiplo, proteção, furtividade, Golpe Baixo, Provocação Sofisticada, Corpo Fechado e Dilema; custos incertos não foram inventados. Normalização de espaços no teste do inspetor para as runas. Preservados IDs, catálogo G1 e economia de compra. Sem alteração do motor, Foundry ou revisão das conjurações; validação de navegador e integração à main pendentes.

03/12/2026 — Consulta do mapa embutido no Livro passa a ler os mesmos guias estruturados e metadados de ativação da ficha, sem iniciar salvamento ou compras. Corrigida normalização de quebras de linha de runas também nas asserções de Arremesso e benefícios. Teste de integridade do catálogo de consulta acrescentado. CI anterior falhou em testes legados do criador e Criar Conflito; primeiro teste de Esferas passou após normalização, Arremesso expôs a mesma quebra de linha. Nova execução necessária.


## Continuidade marcial — conferência normativa e validação
Sem nova decisão de regra. Confirmada a precedência do SRD v0.150 de 25/11: DE natural humanoide 2 + piso((AGI+VIG)/2), teto natural 8 e final 9; supera o teto 12 do SRD v0.89. Maestria em Escudos preservada. Removida autorização obsoleta de Ruptura nos projéteis em Perícia em Armas de Longo Alcance e avisos históricos conflitantes do catálogo de Perícias. Tipo Perfurante legado preservado, sem Ruptura; efeitos específicos Cortantes e Cravar de flechas longas continuam em revisão. O teste de inspetor (run 47251921974, job 144769573474) passou em Chromium 1280 e 390 px para criação e evolução. Testes gerais de Criar Conflito e Criador falharam; automações não homologadas. Motor, Foundry e catálogo de compras não alterados. Nenhuma nova definição de equipamentos por analogia.

03/12/2026 — Removidas divergências restantes nos cartões públicos de Água, Terra e Escudo Arcano quanto a Cravar/Ruptura e na referência a Descarga em Disparo Múltiplo; apenas propagação de decisões existentes, sem iniciar revisão de conjuração. Parâmetros de equipamentos ainda não recuperados: capacidade e recarga de Revólver, preços e recargas dos modelos restantes, dado-base Mosquete, peso/alcance/reserva/Temor fixo conforme modelo, compatibilidade e lotes de munição, recipientes, Funda e projéteis, efeitos de flecha Cortante e inclusão/gatilho de Cravar no Arco Longo. Não promover a consulta a compra. PR #257 confirma explicitamente ausência de Funda parametrizada; não usar estimativas como regras.


## Continuidade — Cravar em flechas de Arco Longo (playtest)
A solicitação “Continue”, imediatamente após a proposta, foi interpretada como autorização de implementação experimental em branch, não como aprovação inequívoca de cada detalhe. Flechas e Aljava Longa admitem o tipo Cravar além dos dois tipos legados; lote de 20 e preço atual de 5 VT preservados. Compra, estoque, reposição e seleção no rolador implementados; aplicação da condição manual após acerto em proteção física. Proibida ativação automatizada combinada com Disparo Múltiplo até procedimento específico. Sem conversão de estoque Perfurante, sem Ruptura física. 25 verificações isoladas do JS real passaram (compatibilidade de famílias, estoque legado, capacidade 20, consumo, reposição, custo, habilitação e bloqueios); teste de regressão acrescentado. Motor legado de Cravar ainda pode mostrar −1E no escudo, acumular efeitos ou usar lógica antiga; não aplicar essas rotinas ao novo efeito. A retirada por DE do Grau e o preço compartilhado do lote são interpretações operacionais de playtest; confirmar interação de Especialização em Arcos e Disparo Múltiplo. Funda e parâmetros restantes de armas de fogo não recuperados como aprovados. Nenhuma alteração em Foundry ou publicação na main. Inspetor anterior (job 144775768315) passou; testes gerais do criador e conflito falharam. Nova regressão e visualização da compra de flechas pendentes.


## 04/12/2026 — Bancada marcial, sem nova regra aprovada
No Livro do Jogador, seção de consulta em revisão, criado bloco recolhível de propostas separado da regra e da loja; link no criador. **PROPOSTO** (não comprar): Revólver 4 munições como cenário inicial (comparar 3/6); Bacamarte 13 VT; Mosquete d10, 12 VT; Funda G1 Leve, 1 mão, d6, 16 m, 3 VT, lote de 20 projéteis convencionais 2 VT/0,5 Carga e bolsa de 20 5 VT/1 Carga. Valores candidatos, sem autorização de preço, efeito ou capacidade no catálogo executável. G2–G5 preservam os números aprovados; não inventar parâmetros restantes sem distinguir identidade, Temor fixo, recarga, munições e Descarga. Nenhuma decisão do autor foi registrada como DEFINIDO nesta etapa.
Comparação exata da produção de Êxitos brutos, Disciplina G2 + Atributo G2, sem Fuzileiro, crítico, Temor fixo, conversão de A, vantagens ou Coragem adicional. Dois/três mantidos escolhidos para maximizar E. A pilha de Pistola substitui um d6 do Atributo por d10; não substitui Disciplina. Hipótese: elevação unitária de d12 não chega a d20. Não é probabilidade de acerto nem dano; três mantidos são sensibilidade, sem redefinir Marco. Resultados no HTML. Inspetor anterior 144789916725 passou; creator 144789916246 e conflito 144789917862 falharam; catálogo/Foundry divergem em carga, propriedades e preços, com Foundry preservado; validação visual e suíte geral não homologadas. Nenhum item comprado, preço vigente, motor ou Foundry modificado. Próxima decisão necessária: papel de Temor fixo, recarga e compatibilidade/estoque das munições; não tratar propostas como aprovadas pelo pedido genérico de continuar.


## 04/12/2026 — Fechamento da variante marcial manual (EXPERIMENTAL)
Fonte: autorização do autor “Pode fazer então” para fechar design e descrições antes da revisão de Conjurações. Os valores candidatos foram elaborados pelo colaborador, não constituem decisões numéricas expressas do autor. Perfis completos e executáveis manualmente no HTML `livro.html#perfis-marciais-playtest`; marcação * distingue parâmetros novos dos recuperados. Nova estrutura de consulta `CODEX_MARTIAL_PLAYTEST` separada da loja G1, sem alterar compras ou fichas existentes. Temor fixo tratado como risco e não contribuição à DE/dano; recarga consome ação; falha arriscada desgasta e trava exceto Revólver; piso d4; Descarga com DE acumulada e impacto no principal; compatibilidade, preços, cargas, recipientes e modificações da variante definidos para teste; Funda G1 e kit 10 VT; Cravar com Especialização em Arcos gratuito como primeira característica, Disparo Múltiplo só principal. Todas estas escolhas novas são experimentais, manuais e não homologadas; granadas mágicas e acesso G5 seguem pendência da revisão de Conjurações/progressão. Nenhum novo preço ou perfil entrou na loja, a economia legada do Revólver é preservada. Não alterar Foundry. Último inspetor 144958145445 passou; criador 144958145919 e conflito 144958145725 falharam. A branch permanece revisável, não declarar validação visual ou publicação.


## Fechamento editorial da variante marcial manual — 04/12/2026
Consolidação de consulta no HTML: uma tabela de perfis completos com parâmetros recuperados/experimentais distinguidos, link direto da regra de combate e dos verbetes, comparação de reserva em leitura opcional (histórico de candidatos permanece nos registros internos). Criador exibe uma única relação de perfis experimentais em vez de duplicar registros parciais, com link para munições e procedimentos. Espelhos de Disparo Múltiplo, Disparo Violento, Especialização em Armas de Fogo e Barulhenta harmonizados; não há mudança de valores, compras, regras homologadas, motores, Foundry ou IDs. Última validação recuperada do commit 3ac8c39: inspector-e2e 144964894902 passou, creator-e2e 144964894445 e conflito-e2e 144964894661 falharam. Não integrar a revisão ampla à main sem triagem e validação de regressão. Granadas mágicas, homologação de variantes, automação e visualização seguem separadas. A revisão de conjurações pode começar em branch própria sem reabrir este bloco de redação.


## 04/12/2026 — Domínio Mágico
IMPLEMENTAÇÃO PARCIAL: nome, requisitos de compra sem Artesão, guia, apresentação e plano genético na ficha e catálogo compartilhado; ID e URL preservados. Livro HTML/Markdown e catálogo público atualizados. NÃO IMPLEMENTADO: reservas de Mana, cards de foco, sustentação, recarga, nível composto, interrupção geral e nova rolagem. Resolver manualmente; automação anterior sinalizada. Sem Foundry. Validação estática, sem navegador ou CI completo nesta etapa.


## 04/12/2026 — Níveis, Mana e focos
Implementação editorial: Livro HTML/Markdown, verbetes Domínio Mágico e Recuperação Elemental, catálogo público, capacidade por peso, nível 1–12, ruptura e proposta de resistências. Descrição de Domínio Mágico ajustada nos catálogos JS. NÃO IMPLEMENTADOS: compras de Recuperação Elemental, novos cards, capacidade real, migração de focos, recargas, ruptura, motor de conjuração, resistências; não alterar Foundry. Validação estrutural parcial, sem navegador/CI.


## 04/12/2026 — Cortante, Perfurante e propriedades protegidas
Implementação editorial no Livro do Jogador, página de Características e verbete Fogo. NÃO IMPLEMENTADO: distribuição Perfurante no catálogo, resolução automática de Sangramento por peso, degradação de propriedades e nova escala numérica. Não alterar IDs, Foundry ou revisão marcial anterior. Psique em discussão; níveis não publicados como definidos.


## 04/12/2026 — Psique e Elementalista
Implementação editorial no Livro HTML/Markdown e nos verbetes Domínio Mágico, Ambidestria e Elementalista. Renomeação nos catálogos JS sem mudar IDs; demais referências legadas ainda precisam revisão. Segredo de Fixar Alma registrado no documento interno do Mestre, sem divulgação no texto do jogador. NÃO IMPLEMENTADO: combinação Disciplina + Inteligência + Força/Destreza, Mana de Psique, retorno de arma, controle dedicado, mentalismo flexível, dano dividido, Fixar Alma e Maestria Magus. Sem Foundry; validação estática parcial.


## 04/12/2026 — Psique homologada, Ambidestria e lore
Editorial: Livro HTML, Domínio Mágico/Psique, Ambidestria, Escudo Arcano, Elementalista/Magus, catálogo e registros. Blocos details de curiosidade/lore para nove elementos e seção histórica. Não implementar receita secreta de Fixar Alma publicamente. NÃO IMPLEMENTADO: composição flexível, tempo compartilhado, Mana, dano dividido, escudo conjunto, conversão de marcas, Magus e magias secretas. Validar renderização e referências antigas; Foundry não alterado.


## 04/12/2026 — Psique: fechamento de deslocamento
Editorial: escala de levitação e empurrão no Livro HTML/Markdown e Domínio Mágico, contusão e proibição da recarga da Pedra da Alma. NÃO IMPLEMENTADO: resolução automática por peso, deslocamento, dano de contusão e Fixar Alma. Sem alteração de regras de Ar, armas, Foundry ou main.


## 04/12/2026 — Sincronização de Perícias de magia
Livro, verbetes, catálogo local/compartilhado, afinidades, layout e painel do Codex Genético atualizados. Recuperação Elemental: compra/requisitos implementados, recarga manual. Magus: verbete e nó futuros, compra bloqueada. Não implementado: motor de Mana, Fixar Alma, Ambidestria ampliada, novas rolagens e rework Sangue. Sem CI ou navegador; validar antes de integrar.


## 04/12/2026 — Consulta de conjuração e constelações
Revisão editorial do HTML do livro e nove verbetes elementais (incluindo Domínio Mágico); tabelas antigas identificadas como transição. Ícones oficiais 1–5 reaproveitados, novo SVG de seis estrelas no mesmo padrão. Sem mudanças no motor, compras, IDs ou Foundry. Validação estrutural; navegador e testes gerais ainda pendentes.


04/12/2026 — Ressurreição corrigida para Psique Nv. 3, nível total 16. Sincronização editorial e de descrições do catálogo e inspetor; símbolo de Mana em SVG aplicado a referências editoriais. Sem implementação do motor de Mana ou das magias extraordinárias, sem Foundry.

04/12/2026 — Ajuste autoral final de Ressurreição: Psique Nv. 4 e total Nv. 17. Catálogos e textos sincronizados; motor de Mana e magias extraordinárias ainda não implementado. PR #269 autorizado para integração.


04/12/2026 — Procedimento geral de conjuração aprovado editorialmente e implementado no HTML. Aviso genérico retirado do verbete e seção correspondente do Livro do Jogador. NÃO IMPLEMENTADO / não validado funcionalmente: motor de Mana, resolução de conjuração por níveis, efeitos e combinações extraordinárias conforme registros anteriores. Nenhuma alteração de JS ou Foundry nesta correção.


04/12/2026 — Inspetor de Domínio Mágico sincronizado com o verbete aprovado: quatro benefícios curtos, Mana com ícone oficial, magias reveladas em seção separada, sem repetição de XP/requisitos nem nota genérica de resolução manual. Catálogo compartilhado sincronizado e cache do app versionado. Teste de regressão do inspetor ampliado; execução pendente. Sem alteração de compras, regras, motor de Mana ou Foundry.


04/12/2026 — Domínio Mágico: painel do Codex Genético com tabela compacta de seis níveis de Psique e constelações, Mana, controle, alvos e dano. Magias proibidas retiradas do painel e do verbete; fórmulas visuais e lore concentrados no Livro do Jogador. Links e teste de regressão ajustados. Sem mudança normativa, de aquisição ou motor; teste de navegador pendente.


04/12/2026 — Magus: compra de 1 XP liberada no catálogo local e compartilhado, requisitos e planejamento de compra conjunta sincronizados, ativação 1 Coragem em metadados e verbetes. IMPLEMENTADO: aquisição e descrição. NÃO VALIDADO: compra no navegador e regressão geral. NÃO IMPLEMENTADO: motor de composição/Mana e ativação automática da técnica. Foundry intacto. Próxima etapa Sangue.


06/12/2026 — Psique modular: atualização editorial no verbete Domínio Mágico, Livro do Jogador HTML/Markdown e painel de Perícias do Codex Genético, preservando ID e requisitos. NÃO IMPLEMENTADO: motor de composição por pulsos, deslocamento, múltiplos alvos, Mana e sustentação; sem alterações no Foundry. Validação estática por leitura dos conteúdos, renderização e testes funcionais pendentes.


06/12/2026 — Conjuração modular: atualização editorial no Livro HTML/Markdown, verbetes e catálogos de Perícias; IDs, requisitos e preços preservados. NÃO IMPLEMENTADO: motor de composição, Mana, preparação, repetição e resolução de efeitos. Sem Foundry. Renderização e testes funcionais pendentes.


06/12/2026 — Compra de focos: IMPLEMENTADO fluxo de compra na criação e mercado para os cinco modelos G1, por preço total de playtest explicitamente confirmado pela mesa, sem homologar classificação 10/30 VT ou preço de materiais. Escolha de Fogo, Água, Ar, Terra ou Sagrado; registra preço, elemento, modelo e débito de VT, usa prévia de Carga e confirmação existentes. Psique, Veneno e Trevas não são oferecidos como pedras independentes; compras legadas preservadas. Testes isolados com dependências simuladas: compra válida, saldo insuficiente, cancelamento, preço zero/fracionário, elemento inválido; sintaxe JS conferida. NÃO VALIDADO: navegador, persistência integrada e publicação. Pacote Conjurador continua bloqueado até confirmação de sua composição/preço. Sem mudança de Mana, fabricação, Foundry ou regras de aquisição de Perícias.

07/12/2026 — IMPLEMENTADO em branch: 11 Pacotes de Aprendiz planejáveis conforme saldo e composição, foco comum/Sagrado por referência experimental, compra de um pacote de profissão, básico não duplicado. Compositor de manifestações no rolador da ficha: repetição, soma, preparação nível−1, elevação da Inteligência até G6, limite de elementos por Perícia, Mana Primordial e Elemental consumidas na declaração, confirmação manual dos turnos e registro no histórico. Capacidade de foco Leve/Médio/Pesado 1/2/3; bônus simples de Trevas Nv. 2/3 antes da DE, acúmulos e outros efeitos específicos manuais. Teto 5 Coragens por rolagem, inclusive comparador; sem limite acumulado na rodada. Testes isolados de planejamento e sintaxe, não validação completa do navegador. NÃO IMPLEMENTADO: sustentação, resolução de efeitos múltiplos e interrupção automática; conjuração modular no comparador de conflitos permanece legada. Sem Foundry; publicação e testes desktop/celular pendentes.

07/12/2026 — Mercador unificado para criação e inventário: categorias/famílias, busca por nome, filtro de peso/saldo, preço total dos kits, escolha de composição de lote, compra direta, prévia de saldo e Carga, pedras avulsas na ficha e associação narrativa a suporte. Pacote Conjurador usa pedra avulsa. Preservados os focos existentes e registros de pedra antigos. Sem alteração Foundry/comparador. PREÇOS/CARGA/MANA de pedra Leve são referências experimentais. Testes isolados de catálogo e sintaxe; validação visual desktop/celular e fluxo completo do navegador pendentes.

07/12/2026 — Correção editorial da ficha solicitada pelo autor: composição modular, manifestações, Mana e preparação deslocadas para a zona Equipamentos e Elementos, abaixo dos atalhos elementais existentes. Removida barra duplicada e compositor do formulário de DE; contagem por elemento, seleção ativa, controles compactos e adaptação móvel. Mesma pilha, custos, turnos, validações e persistência; não altera regras ou Foundry/comparador. Sintaxe e estrutura estática verificadas; validação visual no navegador pendente.

07/12/2026 — IMPLEMENTADO: lista Jogar exclui as oito Perícias de elemento, que ficam na zona própria com estado de memorização e consulta. Persistência de seleção por ficha e confirmação manual após descanso longo; conjuração valida apenas os elementos memorizados e habilitados, Psique base. Fichas anteriores mantêm seleção implícita até primeira confirmação. XP, aquisição, evolução e usos não mágicos preservados. Capacidade por Inteligência ainda não automatizada, devido a escala não consolidada. Não recupera outros recursos automaticamente; comparador e Foundry inalterados. Sintaxe e testes isolados; validação visual e E2E pendentes.

## 07/12/2026 — Predominância Elemental e contador
IMPLEMENTADO na ficha: contador por manifestação com remoção individual, seleção ambiental por elemento da composição, cobertura de foco, Mana ambiental declarada separadamente, Vantagem (+1A) por rolagem e remoção de seleção ambiental quando não há mais manifestação daquele elemento. Redutor fixo removido. Sem reserva ambiental persistente; quantidade e consumo na cena sob controle do Narrador. Comparador de conflitos, demais efeitos, Foundry e validação integral no navegador permanecem fora deste ajuste.

## 07/12/2026 — Mercador: Item Amaldiçoado e armas de fogo
IMPLEMENTADO na ficha: fonte de Trevas por 20 VT e sete modelos adicionais de arma de fogo derivados dos perfis experimentais; compra condicionada ao Grau da progressão já usada no rolador, G5 em consulta. Foco de Trevas é compatível com conjuração. Novos modelos conservam preço, dado, alcance, peso, mãos, Grau e Durabilidade dos perfis. Resolução automática bloqueada na ficha para os sete modelos; Revólver legado preservado. NÃO IMPLEMENTADO: reserva de munições, recarga, Temor fixo, travamento, Descarga e sincronização do comparador; navegador não validado.

## 07/12/2026 — Auditoria do Mercador
**DEFINIDO — solicitação autoral:** incluir Pedra da Alma, serviços e demais itens/munições recuperáveis. Preços de Pedra da Alma conforme v0.188 (Leve 10.000, Média 20.000, Pesada 30.000 VT), restrição de nível 1 preservada, compatibilidade compartilhada Psique/Sangue, sem recarga natural. Serviços, transporte por km e patrimônio conforme ECO-02/v0.210. **EXPERIMENTAL:** capacidade de pedra 1/2/3 segue implementação existente; estoque dos sete lotes de arma de fogo e recipientes recuperado de CODEX_MARTIAL_PLAYTEST, com consumo manual proporcional e compatibilidade em descrição; preserva munições legadas de Revólver. Funda, bolsa e lote convencional recuperados do mesmo catálogo, kit 10 VT; integração à rotina de projéteis de 20, sem novos efeitos. Serviços e patrimônio são registros financeiros, sem peso fictício, criação de ficha, descanso ou viagem automáticos; disponibilidade regional sob Narrador. Componentes orgânicos de Veneno, cosméticos, materiais sem preço, modificações de armas e parâmetros pendentes não são homologados por inferência. Foundry e comparador não alterados. Oito verificações isoladas de catálogo e sintaxe; navegador e compra ponta a ponta não validados.

07/12/2026 — Complemento da auditoria: componentes orgânicos de Veneno e três acessórios marciais com parâmetros incompletos aparecem para consulta; compra bloqueada, sem inventar Carga ou preço. Funda não permite ativação de característica de projétil convencional. Verificados isoladamente compatibilidade dupla da Pedra da Alma e consumo exclusivo de projétil da Funda (20→19; flechas inalteradas). Navegador ainda não validado.

## 07/12/2026 — Ordem comercial e Item Obscuro
**DEFINIDO — decisão autoral:** a fonte elemental de Trevas passa a chamar-se Item Obscuro, substituindo Item Amaldiçoado/Pedra Elemental de Trevas como nome de exibição. Preservar preço de 20 VT, elemento, habilitações, Carga/Mana experimental e registros históricos; nomes antigos aceitos na busca e no carregamento de fichas sem mudança de IDs. Mercador ordenado do maior ao menor preço total em VT em cada categoria e família selecionada, inclusive pacotes, viagens (distância informada), pedras e patrimônio; empate alfabético e ausência de preço ao final. Famílias mantidas como filtros e identificadas nos cartões da vista Todas. Nenhuma alteração de regras, preços, Foundry ou comparador. Validação isolada de ordenação e nomenclatura; navegador não validado.

## 07/12/2026 — Correção da ordenação comercial
**DEFINIDO — correção explícita do autor:** a ordem do Mercador é crescente, do menor ao maior preço em VT, substituindo a ordem decrescente registrada anteriormente. Aplica-se a todas as categorias, famílias, pacotes pelo preço total e transporte pelo valor calculado. Empates alfabéticos e itens sem preço ao final. Item Obscuro mantém nome e preço. Sem alteração de regras ou valores.

## 07/12/2026 — Mercador: Veneno, conteúdo dos pacotes e Sobrevivência
**DEFINIDO — decisão autoral:** componentes orgânicos de Veneno custam 3 VT. **EXPERIMENTAL — implementação:** registro de fonte avulsa compatível com Veneno usa referência de 1 Carga/1 Mana Elemental das fontes leves; quantidade física e capacidade definitivas continuam em revisão, sem definir consumo ou recarga nova. Pacotes exibem ao expandir o conjunto básico (pederneira, material para tochas sem quantidade definida, corda de 10 m e saco de dormir), componentes reais da compra, munições e recipientes de kits, preços individuais, descrições catalogadas e total de VT/Carga; básico não é cobrado duas vezes. Sobrevivência possui filtros Descanso (tendas, cobertores, sacos e acampamento), Alimentação (cantil, ração, cozinha) e Exploração (armazenamento, iluminação, travessia e escrita); organização editorial, não alteração de preços/regras. Mantida ordem crescente. Foundry e comparador preservados. Testes isolados de catálogo, renderização de conteúdo e sintaxe; navegador não validado.

## 07/12/2026 — Correção de apresentação dos Pacotes de Aprendiz
**DEFINIDO — autorização do autor para corrigir a auditoria:** manter o conjunto básico por 5 VT e 3 Cargas de referência, detalhar preços e descrições avulsos sem cobrá-los cumulativamente; quantidade do material para tochas continua indefinida. Cotação única para título, conteúdo e ordenação, inclusive quando a compra não estiver disponível; estado adquirido separado do preço de referência e histórico quando recuperável. **EXPERIMENTAL — composição de pacote:** Conjurador aceita fontes avulsas de Veneno (3 VT, pacote 13 VT) e Trevas (20 VT, pacote 30 VT) com armadura de 5 VT e básico de 5 VT; mantém restrição de Pedra da Alma no nível 1, orçamento, preço de pedras, habilitações e Carga/Mana experimentais. Não cria novas regras ou concede Perícias. Fonte: autorização de 07/12/2026 após auditoria do commit 6ecc64e. Validação isolada de cotação, estados e HTML gerado; navegador não validado.

## 07/12/2026 — Pederneira com material para tochas
**DEFINIDO — decisão explícita do autor:** a Pederneira inclui material para produzir tochas; o item completo custa 1 VT, sem cobrança separada. Substitui a apresentação anterior de material para tochas como componente avulso sem preço. Conjunto básico: pederneira com material (1 VT), corda de 10 m (2 VT), saco de dormir (3 VT); total avulso 6 VT, pacote 5 VT e Carga compacta de 3 de referência (preservada). Quantidade de tochas produzidas não especificada; não estabelecer consumo ou duração. Mantidos nome/ID Pederneira, Carga avulsa existente e preço do Kit de Explorador; a descrição explicita o material incluído. IMPLEMENTADO no Mercador e Livro do Jogador; verificação isolada de catálogo, HTML de pacote e sintaxe, sem validação visual.

## 07/12/2026 — Detalhamento dos kits profissionais e de sobrevivência
**IMPLEMENTADO — solicitação autoral:** listas de conteúdo nos 16 kits do catálogo, exibidas no Mercador, dentro dos Pacotes de Aprendiz e no Livro do Jogador. Componentes recuperados das descrições existentes; exemplos de ferramentas concretas para descrições genéricas ficam explicitamente **PROPOSTOS**, sem homologar composição exata, quantidades, efeitos ou novos itens avulsos. Preservados nomes/IDs, preço, Carga, compra única, restrições de armas e oficinas e os componentes já definidos (ervas medicinais e pederneira com material para tochas). Não modificar Foundry ou motor de regras. Verificação isolada de dados e HTML, sem teste visual.

## 07/12/2026 — Iconografia vetorial do Mercador e do Livro
**IMPLEMENTADO — solicitação autoral:** 43 SVGs vetoriais individuais (64×64, ouro #C6AB77, transparência), inspirados nas referências visuais aprovadas. O Mercador e a ficha distinguem os oito modelos de armas de fogo, fontes elementais físicas, transportes/patrimônio/serviços e kits de ferramentas. O Livro usa os mesmos recursos nos cartões e tabelas correspondentes. Nenhuma alteração de preços, regras, IDs de itens, permissões, Foundry ou simulador. Veículo genérico recebe silhueta ilustrativa, não definição de tecnologia ou novo equipamento. Validação isolada de sintaxe e associação; navegador ainda não validado.

## 07/12/2026 — Refinamento de Veneno e Pedra da Alma
**IMPLEMENTADO — revisão visual solicitada pelo autor:** fonte-veneno.svg redesenhado como gota orgânica envolvida por folha e ramo espinhoso; fonte-alma.svg como cristal facetado com símbolo de Psique e gota de Sangue. Preservados nomes, referências, escala e paleta. Sem mudanças de regras. Renderização isolada conferida em 24, 34 e 144 px; validação no navegador do site pendente.

## 07/12/2026 — Psique: duas manifestações Nv. 2, Mana e seleção
**DEFINIDO — decisão autoral:** Pulso Psíquico Nv. 1, Mentalismo Nv. 2, Ilusão Nv. 2 (substitui Nv. 3). A própria mente é a fonte, sem foco ambiental livre; Psique requer Mana Primordial. Cada manifestação de Psique só pode ser escolhida uma vez no seletor. Mentalismo e Ilusão mantêm Especialização em Disciplina e Aptidão pertinente. **Interpretação operacional:** 1 Mana Primordial base por composição que inclua Psique, inclusive com Pedra da Alma; a pedra mantém função de aceleração e compatibilidade Sangue/Psique. Não somar custos-base por componente; manter custo-base misto em revisão. Psique não recebe Predominância ambiental nem sua Vantagem. **EM REVISÃO:** a antiga ampliação por repetição de Pulso (peso/deslocamento), alvos adicionais e fórmulas proibidas; não redefinir seus níveis totais nem inferir novo custo ou escala. **IMPLEMENTADO:** catálogo de manifestações, guardas de adição, validação de composição, campos e cálculo de Mana, Livro do Jogador e verbetes. Sem alterações de Foundry. Testes isolados; navegador não validado.

## 07/12/2026 — Entrega de prévias navegáveis (instrução permanente do autor)
Quando o autor pedir link web, branch de revisão ou versão para testar, entregar primeiro a URL pública do site renderizado, diretamente na página funcional pertinente (por exemplo, `/prototipo-ficha/` para playtest como jogador). Não substituir a prévia por links de branch, commit, código ou pull request; estes são referências técnicas secundárias e só devem ser enviados quando solicitados. Usar hospedagem de revisão separada da main, conferir repositório, branch, commit e estado do deploy e informar se ainda não estiver disponível; nunca apresentar uma revisão antiga como atual. Preservar fichas e alertar que origens web diferentes possuem armazenamento local separado. Prévia de Psique de 07/12: https://codex-rpg-psique-preview-ike.onrender.com/prototipo-ficha/ (branch `fix/psique-influencia-mana-20261207`).

## 07/12/2026 — Correção do compositor de Psique
IMPLEMENTADO em branch: desbloqueio de Mentalismo/Ilusão, exceção de Influência no seletor e validador, redução racial modular, capacidade G6 e exibição saldo/capacidade/consumo, migração conservadora de Mana. Validação isolada de sintaxe e funções; navegador, CI e publicação não confirmados. Foundry/comparador não modificados.

## 07/12/2026 — Custo de Psique e novo teste jogável
IMPLEMENTADO na mesma branch de prévia: custo por nível, mensagem de saldo insuficiente, custo em cada manifestação, botão explícito de Influência, recuperação de Mana fora da composição após finalização, limpeza de complemento e aceleração inválidos ao remover manifestações. Validação isolada de sintaxe e regressões; não implica validação visual ou aplicação automática dos efeitos mentais. Deploy de revisão: https://codex-rpg-psique-preview-ike.onrender.com/prototipo-ficha/ .

## 07/12/2026 — Ficha de jogo compacta e separação de evolução
**DEFINIDO — solicitação autoral (capturas e montagem):** composição horizontal de elementos em desktop, responsiva em celular; reduzir textos repetidos, usar a runa existente de Mana, mostrar custo e saldo, aproximar fontes e rolador, mover controles de retenção/elevação temporárias para as fontes, não vender Graus no modo Jogar. Inventário ao lado de Jogar; Evolução acessível dentro de Codex Genético. Preservar modo de edição explícito, mapa, IDs, fichas e procedimentos. **Interpretação operacional:** impedir adição de Psique acima da Mana disponível, não proibir combinações válidas com reserva suficiente; não alterar regras de outros elementos nem efeitos mentais pendentes.

IMPLEMENTADO em branch: grid horizontal, resumo compacto, ícone status-mana, navegação e controles de jogo, bloqueio antecipado de Mana, versão de cache nova. Testes isolados de lógica e sintaxe; validação visual e E2E de navegador não realizadas. Prévia de revisão: https://codex-rpg-psique-preview-ike.onrender.com/prototipo-ficha/ .

## 08/12/2026 — Prévia integrada nas Aptidões (interface de jogo)
**Solicitação autoral:** elevação temporária diretamente na Aptidão selecionada, dados agregados em NdX, abreviações de Atributos com nome completo acessível e dica, eliminar a prévia duplicada e compactar fontes, equipamento, elementos e Mana. **Interpretação:** conservar elevação de uma única fonte por 1 Coragem; exibir dados efetivos por fonte a partir de buildPool, sem modificar resolução, e mostrar separadamente apenas dados adicionais de equipamento/técnica não pertencentes a uma Aptidão. Preservar legenda, Graus permanentes, edição e dados individuais após rolar.

Implementação na branch de revisão. Sintaxe e testes isolados; validação visual e E2E de navegador pendentes.

## 08/12/2026 — Ícones de dados agrupados na ficha
**Correção editorial solicitada pelo autor:** exibir a quantidade seguida de um único ícone original do dado para cada tipo; não exibir o texto d4/d6/d10/d12/d20 nas Aptidões, pois a legenda inferior já identifica os símbolos. Manter nome do dado no tooltip e rótulo acessível, preservar os dados individuais após a rolagem. Estreitar a bancada de jogo no desktop (máx. 1020 px), com coluna de Atributos proporcionalmente menor; manter adaptação móvel. Sem alteração de regras, salvamento ou evolução.

Implementado na branch de revisão; sintaxe e testes isolados do agrupamento e ícones. Conferência visual de desktop/celular pendente.

## 08/12/2026 — Siglas nas 18 Aptidões e largura real
**Correção solicitada:** não abreviar somente Atributos; usar siglas de três letras também nas seis Práticas e nos seis Conhecimentos durante Jogar. Nomes completos permanecem nos tooltips/rótulos acessíveis e na edição/evolução. Reduzir a área das fontes de aproximadamente 675 px para no máximo 432 px em desktop (três colunas ~141 px); bancada com rolador de até 760 px. Preservar os ícones agrupados, Graus, elevação e adaptação móvel. Siglas escolhidas editorialmente: DIS, ATL, FUR, ART, APR, COL, PRO, AST, MED, ALQ, ENG, ERU. Sem mudanças de regras.

Implementado na branch; sintaxe e cobertura/unicidade das 18 siglas verificadas. Validação visual ainda pendente.

## 08/12/2026 — Bancada de jogo em três áreas
**Aprovado pelo autor nesta conversa:** testar atalhos de equipamento/elementos/Mana/Perícias à esquerda, fontes compactas no centro e preparação/resolução à direita; composição contextual abaixo das duas primeiras áreas, sem deslocar o rolador; duas colunas em tablet e empilhamento móvel. Mana fica junto aos elementos, recuperação única; regras em revisão em consulta compacta; modificadores adicionais recolhíveis, abertos se ativos. Mantém a modalidade quando a ação ainda é ambígua. Afinidade de peso continua disponível em modificadores para não retirar ações válidas (inclusive usos narrativos); nenhum requisito, custo, dado ou resolução alterado. Larguras e breakpoints são decisões de diagramação experimental: 1050 px para três áreas, 701 px para duas, até 700 px empilhado.

Implementado em branch. Sintaxe, integridade dos IDs e verificações isoladas do painel contextual; validação visual e E2E pendentes. Prévia: https://codex-rpg-psique-preview-ike.onrender.com/prototipo-ficha/ .

## 08/12/2026 — Segunda geração visual da ficha do jogador
**Aprovado pelo autor:** referência de arquitetura do D&D Beyond (sem copiar código ou identidade), seis cartões de Atributos no topo com nomes, quantidade, símbolo e Grau; Conhecimentos e passivas à esquerda, Práticas ao centro, recursos e condições à direita, abas Ações/Conjurações/Inventário/Codex Genético/Lore/Notas. Manter seleção clicável e elevação nas fontes reais, retenção e rolador na área de ação. Usar o motor existente, IDs e salvamento. **Interpretação de implementação:** condições são registro manual, não modificador automático; Lore é campo textual adicional; agrupamento das Perícias mágicas por identificadores conhecidos, classificação editorial revisável. Mover os elementos DOM originais e restaurá-los na edição; preservar NPC e navegação anterior fora do jogo. Sem alteração de regras.

Implementado em branch: nova arquitetura, navegação e campos locais; testes de sintaxe e integridade dos IDs. Validação visual e interação completa pendentes. Prévia existente: https://codex-rpg-psique-preview-ike.onrender.com/prototipo-ficha/ .

## 08/12/2026 — Ficha de sessão: HUD e navegação (revisão visual)

- Fonte: solicitação autoral de 08/12/2026 e aprovação do ajuste de interface. Escopo: site, sem alteração de regras, preços, requisitos, Foundry ou fórmulas do comparador.
- IMPLEMENTADO na branch `ux/ficha-sessao-20261208`, derivada da prévia de Psique (`fix/psique-influencia-mana-20261207`, PR #280): HUD em grade, controles de Vida/Coragem/Integridade, registro explícito de ajustes temporários manuais de DE e Movimento, navegação de sessão persistente, Codex Genético com atalho de constelação rúnica, Mercado integrado ao Inventário, composição junto aos elementos e estados de armas/perícias.
- O ajuste manual de DE/Movimento é específico da ficha, persistido localmente e separado do cálculo oficial; não é aplicado automaticamente pelo comparador. Integridade respeita a armadura equipada; os dados, XP, itens e identificadores não foram duplicados.
- Validação: sintaxe JS e 26 verificações isoladas de montagem/restauração, navegação, mercado, estado legado e ajustes manuais passaram durante a implementação. Acrescentado roteiro Playwright `.github/tests/ficha-sessao-e2e.cjs`; execução real e inspeção visual desktop/celular não realizadas nesta sessão. Testes de conjuração anteriores ainda contêm expectativas de interface legada; não equivalem à validação desta revisão.
- Revisão visual e E2E permanecem pendentes. Não promover para a main sem autorização. Prévia existente é o alvo de publicação de teste, preservando a origem de armazenamento local.

## 08/12/2026 — Ficha de sessão: colunas persistentes, gestão e regressão do compositor

- Fonte: solicitação autoral e capturas da prévia do PR #281. IMPLEMENTADO em `ux/ficha-colunas-genetico-20261208`, sem alterar fórmulas, custos, requisitos, catálogos ou Foundry.
- Inventário (inclusive Mercado), Lore e Notas usam a coluna direita; Atributos, Conhecimentos, Práticas, Perícias passivas e status permanecem visíveis. Selecionar Aptidão retorna à bancada de ação, conservando a seleção existente. Campos detalhados de identidade foram realocados para Lore. Codex Genético mantém largura total e incorpora XP/nível e revisão de Graus de playtest (não se permite abandonar a revisão com ajustes não confirmados). Atalhos Codex/Mercado ficam abaixo do nível. Comandos externos redundantes ocultos para PJ, preservados no fluxo NPC.
- Regressão confirmada no código: `magic-composition-zone` permaneceu filho da coluna primária legada oculta após PR #281. Restaurado o deslocamento do nó original para um slot dentro da área de elementos, antes das Perícias. Não alteradas as rotinas `magicComposerFields`, `magicAdditionIssue`, `addMagicComponent` ou cálculo de Mana/Inteligência/preparação.
- Validação: sintaxe JS e 21 verificações isoladas aprovadas, incluindo hierarquia realocada do compositor, navegação, Mercado, evolução aninhada e restauração de NPC/criador. Roteiro Playwright atualizado para verificar a visibilidade e a interação de Mentalismo Nv. 2 com Lucker Puro, consumo 2, Inteligência +2G, restrição de repetição, remoção e troca de abas; workflow específico criado. Não equivale a execução em Chromium nem validação visual. Rede do ambiente local não acessa o repositório; publicação na prévia e CI devem ser conferidos separadamente.

## 08/12/2026 — Abas restritas à coluna direita
- Fonte: captura e correção autoral após PR #282. IMPLEMENTADO: navegação Ações/Conjurações/Inventário/Lore/Notas entre Mana/Condições e painel de conteúdo da direita, sem linha global no grid. Em Codex Genético, as mesmas abas aparecem compactas e alinhadas à direita para retornar à sessão; mapa permanece em largura total. NPC/criação mantêm o fluxo original. Sem mudança de regras, composição, dados ou armazenamento.
- Sintaxe JS, IDs, ordem estrutural, grid responsivo e destinos de navegação conferidos. Roteiro Playwright atualizado para verificar dimensões/ordem reais; execução em navegador e inspeção visual não realizadas nesta etapa.

## 08/12/2026 — HUD compacto, valores derivados e Mercado independente
- Fonte: correção autoral após PR #283. DEFINIDO (interface): DE e Movimento exibem apenas as fórmulas existentes; retirados modificadores manuais de sessão (importações antigas continuam aceitas, sem aplicar os modificadores obsoletos). Integridade atual e máxima da armadura de PJ são somente leitura no HUD, detalhe e editor de item; comandos de alteração manual são protegidos. NPC e escudos preservam seus controles anteriores. Não alterar cálculo base, regras de dano, catálogo, aquisição, equipamento ou Foundry. A sincronização de danos pelo comparador não foi alterada nem validada nesta etapa.
- IMPLEMENTADO: Mercado em tela de gestão de largura total, com o mesmo nó de compras/serviços e dados originais; Inventário de PJ contém somente Mochila/equipamentos e Bolsa/VT. Cabeçalho, seletor de personagens, identidade e HUD mais baixos; controles de Vida e Coragem preservados. Aptidões selecionadas mostram contorno, fundo e papel (Base/Atributo/Complemento); botão ↑ +1G, indicação G permanente → G temporário, custo 1 Coragem e cancelamento na preparação. Mantidos limites, custo efetivo e aplicação de dados da elevação já existente.
- Validação: 18 verificações de sintaxe, estrutura e preservação textual das funções de regras passaram. Roteiros Playwright revisados para HUD, Mercado, Integridade e elevação. Navegador real desktop/celular e integração de danos permanecem sem validação nesta etapa.

## 08/12/2026 — Compactação adicional do cabeçalho de sessão
- Fonte: solicitação autoral posterior ao PR #284. IMPLEMENTADO exclusivamente em HTML/CSS: seletor e comandos de personagens em uma faixa no desktop, sem linhas de contagem e ajuda visuais; instruções preservadas como descrição acessível e dica do seletor. Identidade em duas linhas compactas, rótulos de Nome/Nível junto aos campos e dica de retrato no próprio botão; Codex/Mercado abaixo do nível. Em telas estreitas, quebra responsiva preserva os botões. Escopo limitado a `fp-rpg-layout`, sem alterar criação, NPC, regras, rolagem, estado ou JS.
- Roteiro Playwright inclui limites de altura (55/85 px), alinhamento, acesso aos comandos e teste móvel existente. Limites são metas de teste, não medidas verificadas. Ambiente local não resolve o domínio da prévia; inspeção visual e E2E pendentes.

## 08/12/2026 — Aproveitamento da área útil da ficha
- Fonte: capturas autorais após PR #285, mostrando margens laterais amplas e rolagem excessiva. IMPLEMENTADO em HTML/CSS: shell até 2160px, remoção dos limites internos da ficha e bancada, alinhamento da identidade, colunas de Aptidões com largura controlada, indicadores em uma faixa quando houver espaço e painel de rolagem ao lado de Ações/Conjurações quando a coluna direita tiver pelo menos 780px. Abaixo do limiar, mantém-se o fluxo vertical; Mercado e Codex continuam em tela própria. Sem alterar regras, JS, dados ou Foundry.
- Roteiro E2E ampliado para medir largura útil, alinhamento, disposição lateral, visibilidade do compositor e retorno ao fluxo vertical no celular. Inspeção visual e execução real pendentes; domínio da prévia não resolve no ambiente local.

## 08/12/2026 — Composição elemental em bancada independente
- Fonte: captura autoral após PR #286. IMPLEMENTADO: a partir de 1100px, compositor original fica em painel de largura conjunta abaixo dos Conhecimentos/Práticas, acima de Perícias passivas e legenda; o painel aparece só em Conjurações com elemento selecionado. O rolador permanece na bancada direita e não recebe a altura da composição. A faixa de Atributos recebe cerca de 47% da área útil (limites 500–780px). Em telas estreitas, o compositor retorna ao slot original abaixo dos elementos, sem perder a composição. Codex/Mercado, NPC e criação preservados. Sem alteração de regras/custos.
- Roteiro Playwright atualizado para medir a posição do rolador antes/depois de abrir elemento e adicionar manifestação, validar visibilidade e retorno ao fluxo móvel. Validação estrutural/sintática não equivale à inspeção visual ou E2E real.

## 08/12/2026 — Rolador flutuante e histórico de ações
- Fonte: referência visual autoral após PR #287. IMPLEMENTADO: acionador rúnico fixo no canto inferior esquerdo, com indicação de combinação pronta ou dados pendentes; preparação, retenção e resolução usam os nós e rotinas existentes, sem ocupar altura da bancada. Histórico fixo à direita com os últimos 20 registros locais do personagem, nome, data, desfecho, DE e faces mantidas quando registradas. Novas rolagens finalizadas salvam também todas as faces roladas com indicação de retenção/descarte em campo adicional compatível; não reconstrói dados descartados ausentes nos registros antigos. Após finalizar uma rolagem, minimiza o rolador e abre o histórico. Uma rolagem pendente recuperada reabre o painel; minimizar não descarta. Em celular, painéis alternam para não sobrepor. Aviso superior indicado pelo autor retirado da interface, sem revogar pendências normativas. Compositor elemental e fluxo de NPC preservados; sem alteração de regras de cálculo, custos ou armazenamento.
- Roteiros E2E ajustados para verificar abertura sem crescimento/scroll da página e alternância móvel. Sintaxe e testes isolados não equivalem à inspeção visual. Rede local não resolve a prévia publicada; navegador real do site ainda não validado.


## 08/12/2026 — Feedback rúnico e organização da ficha jogável
IMPLEMENTADO NA BRANCH, validação de navegador pendente: prévia individual por tipo de dado com cores existentes, Vantagem Extrema +2E (sem duplicar Manejo Perfeito), aba Minhas Perícias, composição abaixo dos elementos, memorização e Mana Primordial junto das passivas/Domínio Mágico, cargas de focos existentes, campos textuais persistentes de condições, desvantagens, Bênção, Aflição, Trauma e demais efeitos. Estes campos são registro manual e não aplicam modificadores automaticamente. DE deslocada da preparação à resolução de testes comuns; Retirar Cravar e Mãos Leves conservam procedimento específico. Opções de peso/munição/contexto na zona de ações. NPC preserva compositor. Sem alterar Foundry ou regras de carga.


## 08/12/2026 — Pilha compacta no rolador do jogador
IMPLEMENTADO: reutiliza compactDiceCounts/compactSourceDice sobre a pilha efetiva calculada por buildPool. Um ícone e quantidade por tipo, com cores originais e nome do tipo acessível; sem nomes de Aptidões ou equipamentos na prévia. Elevação continua nas Aptidões. Dados sorteados, retenção individual, origem, faces rúnicas, histórico e fluxo NPC permanecem intactos. Validação isolada da contagem e sintaxe; E2E e inspeção visual pendentes.


## 08/12/2026 — Retenção ampliada e estado pessoal
IMPLEMENTADO NA BRANCH: painel ganha largura até 880 px durante rolagem pendente, volta à largura original após finalização/descarte e preserva minimização. Grade de dados responsiva e resumo de símbolos em quatro colunas quando houver espaço; histórico não sobrepõe a retenção. Reutiliza contador original de Mana sob o título de Conjurações; memorização nas passivas. Seletor pessoal persistente por personagem com escala existente; condição ação/alvo independente; Bênção/Aflição/Trauma/debuffs em detalhes, preservando os registros anteriores. Estado pessoal é registro manual, não novo modificador automático. Verificação sintática/estática; inspeção visual e testes E2E pendentes.


## 08/12/2026 — Efeitos temporários e seleção automática de elevação
IMPLEMENTADO NA BRANCH: seletores simultâneos com Grau/acúmulos, persistência separada de Graus comprados, dados efetivos na ficha e buildPool (incluindo conjuração, Fulminante e Força espiritual), Saúde efetiva por Veneno sem alterar Vida, bloqueio durante retenção, imunidade Runa Espinhos. Mantém registros textuais legados. Elevação única automática na prévia do rolador, compara a pilha resultante inteira e não exibe opção sem melhoria válida. Retenção adicional ao lado da prévia. Duração, tratamento, remoção e aplicação por terceiros permanecem manuais; automação do comparador, NPC e Foundry fora do escopo. Testes isolados e sintaxe; E2E/visual pendentes.


## 08/12/2026 — Seletor compacto de Buffs/Debuffs
IMPLEMENTADO NA BRANCH: seletor de adição lista efeitos disponíveis ainda não aplicados; seleção inicia em 1, cada linha ativa tem ajuste unitário, redução a zero libera a opção. Mantém tempEffects existente, imunidades, efeitos simultâneos, bloqueio durante rolagem e cálculo de dados/Saúde sem alterações. Sem mudança na lógica de magia. Sintaxe e testes isolados; navegador pendente.


## 08/12/2026 — Ícones clicáveis na pilha do jogador
IMPLEMENTADO NA BRANCH: grupos com fonte elegível e melhoria real recebem indicação discreta; clique seleciona a melhor fonte daquele tipo, preserva a escolha enquanto válida, permite cancelamento após mudança de tipo e impede elevação cumulativa. Agrupamento, cores, custo, retenção e histórico preservados; não há botão separado. Testes isolados e sintaxe; inspeção visual pendente. Não altera NPC, Foundry ou lógica de magia.


## 08/12/2026 — Ícone de retenção
IMPLEMENTADO NA BRANCH: botão compacto Manter +1 usa ícone rúnico neutro de dado junto do benefício e ícone de Coragem junto do custo 1; rótulo acessível explicita dado adicional. Sem mudanças no motor, NPC ou Foundry. Sintaxe/checagem de escopo; validação visual pendente.


## 08/12/2026 — Correção de pilha e recursos da conjuração
IMPLEMENTADO NA BRANCH: maior dado no botão de retenção, indicador de gasto de Coragem/5 e saldo de Mana, remoção do teto G6 na Inteligência mágica do jogador, exceção de até três d20 exclusivamente dessa fonte, progressão extraordinária provisória documentada. Predominância visível ao selecionar elemento e ordem ambiental→foco→Primordial entre cargas declaradas; custo obrigatório separado. Saldo explícito persistido inclusive zero; causa do relato de recarga não reproduzida no navegador. Coragem de preparação modular debitada na declaração sem novo débito na finalização. Validação isolada/sintaxe; E2E pendente. Comparador, Foundry, sustentação e efeitos específicos não revisados.

## 08/12/2026 — Ficha de conjuração
IMPLEMENTADO NA BRANCH DE PRÉVIA: controles ambientais independentes, redutor fixo limitado a um turno, prioridade ambiental/foco/Mana, prévia de modificadores fixos compartilhando a resolução, condições da ação e reorganização dos recursos. Recuperação +1 em finalização marcada de turno próprio. Validação de navegador e persistência E2E ainda pendentes; não equivale a publicação na main.

## 08/12/2026 — Correção de publicação e regressão da prévia
Render permanecia no commit e275302 (PR #296), embora a branch tivesse f61ed5e. O run 48193361823 falhou procurando botão antigo de elevação removido pelo redesign. Atualizados os testes para o rolador por grupos de dados, compositor inline, resumo atual, condições e controles ambientais independentes. Cache de CSS e JS versionado como 20261208-conjuracao-ambiente-3. Incluídos testes isolados de conjuração no workflow. Sem alterações na main; validação completa depende do novo run e da implantação.

## 08/12/2026 — Compositor compacto
IMPLEMENTADO na branch de prévia: seletor ambiental, foco filtrado, Perícias ativas reais movidas para o compositor, resumo e preparação abaixo, contador de Mana, Condições simplificado (notas preservadas), hipótese de +1A de aceleração. Testes isolados e E2E atualizados, aguardando execução completa e publicação.

## 08/12/2026 — Consulta e arranjo de sessão
IMPLEMENTADO na branch: ícone de foco com classe base e limite físico de 19 px; consulta clicável por manifestação usando as tabelas de livro.html; ambiente abaixo da legenda; passivas em Minhas Perícias; condições e efeitos à esquerda; caixa de recuperação removida, automação existente preservada. E2E atualizado; validação visual e implantação a conferir.

## 08/12/2026 — Seleção direta e rastreabilidade
IMPLEMENTADO na branch: Elementos ativos ao lado da Mana, botões imediatos, persistência no campo memorizedElements, conjuração filtrada e registro de elementos ativos nas novas rolagens modulares. Removido diálogo de confirmação, não a exigência de descanso na regra. Navegação de abas sem animação para evitar deslocamento residual observado pelo E2E 48201314713. Testes isolados e de interface atualizados; validação completa a conferir.

## 08/12/2026 — Regras da conjuração
IMPLEMENTADO na prévia: capacidade, teto de nível na adição e resolução, atributo mental automático e prévia da pilha, d20 no atributo de conjuração, fichas legadas acima do teto sem perda de seleção. Testes isolados e Chromium atualizados; implantação e validação visual a conferir.

## 08/12/2026 — Estados ambientais
IMPLEMENTADO em prévia: cobertura de fonte ambiental por elemento; seis opções, duas desfavoráveis experimentais, penalidade de preparação e de Antecipar compartilhadas pelo rolador, histórico de estado, troca sem confirmação preservada. Testes isolados e E2E atualizados; validar publicação e navegador.

## 08/12/2026 — Fluxo de investimento e concentração
**DEFINIDO — esclarecimento do autor e autorização de aplicar:** manipular elemento disponível na cena dispensa foco físico e Mana de conversão. O foco é especialmente útil para invocações, escudos, efeitos negativos que exigem concentração, outras sustentações e ausência do elemento. Jogador escolhe quantas cargas do foco investir e a Mana Primordial convertida por elemento, separadamente da aceleração; Narrador determina presença, modificador de rolagem e modificador de preparação independentemente. O autor não aprovou exigência de unidades elementais igual ao nível; preservar custo-base vigente e custo específico de Psique. Tempo total inclui a declaração (nível final menos 1 é a espera natural), sem alterar o avanço dos turnos. Exemplos: Ar Nv. 3 com fonte ambiental, 2 Mana para acelerar e Predominância resolve sem espera adicional (+1A); Trevas Nv. 3 com 2 cargas de foco, 1 Mana convertida, 1 Mana para acelerar e Rarefação tem 2 turnos de espera (3 totais). Não inferir escala de amplificação, novas capacidades ou custo específico de concentração.
**IMPLEMENTADO na prévia (fcbcf35):** seleção de foco começa em Não usar; nome exibe cargas atuais/máximas; investimento explícito, parcela de aceleração separada, conversão por elemento e três seletores ambientais. Presença é neutra por padrão, confirmar com Narrador; preserva possibilidade anterior de foco como fonte sem gasto, custo-base de ausência, regra de composições mistas em revisão, teto de penalidades ambientais e bônus experimental de Mana adicional sem acumular com Predominância. A parcela não destinada à aceleração é registrada e consumida, sem atribuir benefício automático. Sustentação segue controle manual, sem recuperar Mana comprometida; não lançar sustentação como gasto comum. Custos e benefícios específicos de amplificação e concentração, reserva de Mana sustentada persistente e comparador permanecem em revisão. Sintaxe e 9 testes isolados de cálculo passaram, não validação de navegador; sem Foundry ou integração à main.

## 09/12/2026 — Concentração Mágica, Escudo Arcano e interrupção
**DEFINIDO — decisão autoral:** dano recebido maior que o cast, ou dano à Vida, cancela magia (substitui limiar anterior de igualdade e omissão do dano à Vida). Escudo Arcano pode ser ativado junto da composição: 2 Manas Primordiais reservadas para resistência física, ou escudo de elemento habilitado (Ar, Trevas etc.) aplicando os efeitos declarados ao ser atacado. A Mana fica em concentração; Item de Foco pode concentrar em lugar da reserva pessoal. Psique incorporada permite Integridade temporária. Foco não é obrigatório quando o elemento está presente em manipulação instantânea. Fichas novas não ativam automaticamente elementos adquiridos; jogador seleciona respeitando a capacidade, Psique base preservada. 
**IMPLEMENTADO NA PRÉVIA:** painel flutuante de Concentração Mágica e ícones de Psique junto à Perícia, Mana, foco e Integridade; ativação de Escudo Arcano e Invocação Elemental simples, registro de manifestação genérica concentrada; recursos debitados na declaração, comprometidos ao concluir com êxito, recuperação limitada ao saldo não sustentado, encerramento deixa energia consumida, ruptura por dano informado e perda de Vida pela ficha. Escudo com Psique exibe Integridade temporária separada da armadura. Foco movido para coluna de manifestações; nova ficha começa sem elementos adicionais ativos, fichas legadas sem seleção explícita limitadas à capacidade. Sem migração de Perícias ou XP. 
**EXPERIMENTAL / interpretação operacional:** força do cast E + piso(T/2), precedente anterior; 1 Coragem de ativação de Escudo e de Invocação preservada, escudo psíquico simples imediato sem elevação; E+T como referência provisória de Integridade temporária, desgaste manual. Na concentração, reserva a Mana-base/convertida/adicional e a parcela de foco não destinada à aceleração; não presume efeito numérico de amplificação. A ruptura se aplica a preparações e concentrações, inclusive focos, sem imunidade presumida. Um efeito sustentado por elemento e uma invocação ativa por conjurador. **PENDENTE:** custo/duração específicos de efeitos reativos, resistência numérica, fórmula final do escudo, desgaste simbólico integral, alcance, geometria e combinação avançada, invocações compostas/porte/ficha e custos adicionais, vínculo de demais Perícias, automação de dano no comparador. A invocação simples registra o efeito e cobra ativação-base; Narrador valida outros custos/porte; não cria ficha de criatura. Não alterar Foundry. **Validação:** sintaxe JavaScript e 12 verificações isoladas de cálculo aprovadas (inclui foco, reservas, recarga, cancelamento estrito, mistura psíquica, conjuração ambiental, invocação). Não valida navegador, importação/exportação ponta a ponta nem publicação. 


09/12/2026 — Correção da prévia após teste do autor: a versão publicada no Render em 08/12 23h30 BRT (145a7bf) precedia a implementação de concentração. A branch de prévia já contém o registro de efeitos; acrescentados seletor explícito do elemento de Escudo Arcano, validação do limite de elementos distintos ao trocar, indicação de sustentação e atalho ao rolador existente. Cabeçalho e foco dentro da coluna de manifestações, Perícias alinhadas ao topo, empilhamento móvel e revisão dos parâmetros de cache dos arquivos JS/CSS. Sem alterar custos, fórmula de Integridade ou resolução reativa; teste de sintaxe e verificações estáticas dos controles/estrutura, navegador e execução integral pendentes. Main e Foundry preservados.


## 09/12/2026 — Declaração de Perícias mágicas em janela própria
**DEFINIDO — decisão autoral:** Escudo Arcano abre painel flutuante para escolher elemento, efeitos incorporados e sustentação. Escudo Nv. 1 + Pulso de Psique Nv. 1 totaliza Nv. 2, reserva 2 Manas Primordiais (sem cobrar 2 adicionais), resolve em 1 turno. Efeitos previamente selecionados na composição passam ao escudo. Ambidestria permite combinar escudo e ataque, respeitando a regra já aprovada, sem ação extra. Aplicar princípio de interface às invocações e encantamentos. **Interpretação de playtest:** Nv. 1 do escudo soma-se às manifestações; escudo psíquico simples mantém referência anterior de 2 Mana e tempo imediato; só a combinação explícita Nv. 1 + Pulso Nv. 1 recebe a exceção de espera zero. Demais custos e fórmulas de Integridade permanecem em revisão. Encantar com Elemento conserva duração E−T e custo de armadura/escudo; custo de arma, unidade, DE e automação pendentes. Invocação de armas como técnica independente não recuperada; não criar regra.
IMPLEMENTADO NA BRANCH: painel flutuante compartilhado por Escudo Arcano e Invocação Elemental (seleção, efeitos, recursos e confirmar/abrir rolador; cancelar restaura preparação anterior), consulta de Encantar com Elemento, resumo compacto na ficha, Mana adicional limitada ao saldo e prevenção de excesso no nível. Ambidestria apresentada como habilitação/aviso, não executa ataque simultâneo automático; divisão de efeitos, porte e ficha de invocação e encantamento de inventário permanecem manuais. Validação de sintaxe; navegador pendente. Sem Foundry ou main.


## 09/12/2026 — Painel compacto de Perícias e ambiente multielemental
**DEFINIDO — pedido de interface:** janela de configuração das Perícias mágicas com padrão do rolador rúnico, sem bloquear a ficha e sem repetir os controles de ambiente. Configurar simultaneamente vários elementos da cena, independentemente da composição escolhida. **Interpretação operacional:** contexto ambiental por personagem, salvo no navegador/JSON e mantido entre magias até comando explícito Redefinir cena (padrão presente/neutro/normal já existente). Exibir os elementos ativos não psíquicos, preservar os demais registros ao trocar a memorização; a cena não amplia limite de elementos de uma magia. Nenhuma alteração em Predominância, Elemento Primordial, Rarefação/Oposição, custos, concentração ou Ambidestria.
IMPLEMENTADO NA PRÉVIA: Escudo Arcano e Invocação Elemental com janela não modal compacta, cabeçalho e rodapé fixos, controles de efeito/sustentação e resumo de custo; contexto ambiental em cartões por elemento fora do painel, editável sem rolagem preparada. As condições não são descartadas ao trocar elemento ou limpar o rascunho; Psique excluída. Reset e troca de ficha isolados. Sintaxe e teste isolado de persistência de três elementos aprovados; navegador/E2E pendentes. Encantamento continua consulta manual, demais pendências anteriores preservadas. Main e Foundry não alterados.


## 09/12/2026 — Ícones e composição de elementos nas Perícias mágicas
**DEFINIDO — decisão autoral:** Item de Foco vem antes dos efeitos. Substituir seleção de elemento principal e de efeitos por ícones dos elementos ativos; clicar abre manifestações do elemento. Em conjurações gerais, principal é o de maior nível, ou o primeiro incorporado em empate. Escudo Arcano não tem elemento principal: é considerado de todos os elementos incorporados, dentro dos limites vigentes de composição. **Interpretação operacional:** comparar a soma dos níveis das manifestações por elemento, com desempate por ordem de inclusão; no escudo, o primeiro elemento fornece a base e os demais entram por manifestações. Antes de adicionar manifestações, clicar outro ícone troca a base; após adicionar, navegar não muda automaticamente a composição. Nenhum bônus, imunidade ou efeito reativo automático novo; custo psíquico do escudo independe de qual ícone foi aberto primeiro, mantendo o mínimo e a combinação imediata já definidos.
IMPLEMENTADO NA PRÉVIA: navegação por ícones, indicação dos elementos incorporados, foco antes das manifestações, resumo e identificação do rolador com todos os elementos do escudo, campo principal nulo para escudo e determinação automática por níveis para demais conjurações. Preservadas as limitações de invocação multielemental, Ambidestria e resolução reativa. Testes isolados de sintaxe, principal/empate e cálculo multielemental; navegador pendente. Main e Foundry preservados.


09/12/2026 — Correção de feedback de finalização: rolador não atribui mais qualquer impedimento à retenção dos dados. Exibe falta de dados mantidos somente quando não há seleção, falta de DE explicitamente e preparação pendente pelo erro existente. Nenhuma alteração nos critérios de resolução, custos, tempo ou rolagens salvas. Sintaxe validada; navegador pendente.


## 09/12/2026 — Tempo de conjuração sob controle do Narrador
**DEFINIDO — autor:** o jogador não precisa avançar turnos no rolador. Registrar o tempo total da conjuração e a espera calculada, sem bloquear a finalização por preparação. Narrador controla a passagem de turnos, conclusão e interrupção na cena. **Interpretação operacional do exemplo:** Escudo elemental Nv. 1 + manifestação Nv. 1 do mesmo elemento (Nv. 2), sustentado por uma carga compatível do Item de Foco, tem preparação natural zero (um turno total); carga permanece reservada, não é cobrada novamente. Rarefação e demais modificadores ambientais ainda se aplicam. Exceção restrita ao escudo Nv. 2 sustentado por foco; demais níveis e magias preservam distinção entre aceleração e sustentação. Escudo psíquico mantém regra anterior. Não alterar DE externa, resolução de Pavor, custos ou calendário de recuperação.
IMPLEMENTADO: remover botão Avançar turno e bloqueio por confirmação temporal (inclusive rolagens já salvas); histórico e painel de concentração informam tempo total e espera, com aplicação de efeitos posterior a cargo do Narrador. Migração de cálculo de tempo do escudo Nv. 2 pendente sem rerrolar nem debitar Mana. Não automatiza relógio do Narrador nem ativação de efeitos futuros. Integridade diferida exibida separadamente. Sintaxe e cinco casos isolados de tempo aprovados, sem validação de navegador. Main/Foundry preservados.


## 09/12/2026 — Integridade e nível do Escudo Arcano
**DEFINIDO — decisão autoral de 09/12/2026:** a Integridade temporária do Escudo Arcano corresponde a E + piso(T/2) após conversões/anulações: cada Êxito vale 1, cada Temor vale ½ e a fração final é descartada. O Temor residual não perde seus demais riscos. Registrar a Integridade separadamente da armadura, junto ao ícone de concentração; desgaste/encerramento pelos controles existentes. A Perícia modifica a aplicação da magia, não soma um nível às manifestações. Nível do escudo = máximo de 1 e soma dos níveis das manifestações; espera natural = nível − 1, sujeita aos modificadores vigentes. Escudo com Ocultação Nv. 1 resolve em 1 turno natural, com Amplificação Sinistra Nv. 2 em 2. O foco sustenta, sem exceção artificial de aceleração. Escudo com Pulso Nv. 1 mantém as 2 Manas Primordiais reservadas já aprovadas e resolve em 1 turno natural. Substitui fórmula provisória E+T, soma anterior de +1 nível e exceção de escudo Nv. 2 com foco. **Interpretação operacional:** Integridade se aplica a qualquer Escudo Arcano; a resistência física continua exigindo Psique, sem criar imunidades elementais ou precedências. Não alterar escudo físico, DE, ruptura ou custos. Não recalcular escudos já registrados/desgastados nem rolagens antigas.
IMPLEMENTADO: cálculo único para prévia do rolador, registro de concentração, histórico e exibição junto à Integridade; preservadas reservas e controle temporal do Narrador. Testes isolados: 3E com 0–5T, registro da barreira de Trevas, níveis 1/2 e Pulso com 2 Mana. Sintaxe aprovada, E2E pendente. Main e Foundry preservados.


## 09/12/2026 — Finalização rúnica independente de DE externa
**DEFINIDO — autor:** o rolador do jogador não exige informar DE para finalizar. Registra E, A, T, dados e DE alcançável (E + T residual) no histórico; o Narrador compara depois quando a ação exigir dificuldade. Perícias que resolvem por símbolos, como Escudo Arcano, não exigem DE externa: a Integridade é E + piso(T/2). **Interpretação operacional:** Levantar Escudo também é simbólico, preservando sua fórmula própria; manter procedimentos com DE calculada/fixada anteriormente (Retirar Cravar, Mãos Leves, modo de teste/NPC), sem nova digitação na resolução. Rolagens sem DE externa ficam registradas como comparação posterior, sem presumir acerto/falha ou dano aplicado. Dano potencial básico e efeitos declarados ficam identificados; efeitos condicionais e custos legados dependentes do acerto são resolvidos manualmente pelo Narrador. Concentrações condicionais mantêm reserva identificada até decisão do Narrador, que pode encerrar a reserva se não se concretizar. Não alterar DE defensiva, retenção, Coragem, tempo ou fórmulas de dano.
IMPLEMENTADO NA PRÉVIA: modos simbólico, comparação posterior e DE conhecida; ausência de DE não bloqueia finalização, inclusive rolagem pendente anterior; símbolos e DE alcançável exibidos no histórico, escudo registrado diretamente; evitar automatizar acerto/falha, queda de Escudo Bumerangue ou dano confirmado sem comparação. Sintaxe e testes isolados da classificação e Integridade aprovados, navegador e integração de efeitos condicionais no simulador ainda pendentes. Main/Foundry preservados.


## 09/12/2026 — Painel de concentração e Ocultação
**DEFINIDO — decisão autoral:** Ocultação (Trevas Nv. 1) converte 1 Êxito do atacante em 1 Temor (−1E, +1T) ao ser atacado; concede Vantagem Absoluta (+1E) em rolagens de Furtividade. Escudo de Trevas conserva Integridade própria, sem absorção de dano físico na ausência de Psique. Exibir Integridade atual/máxima separada da armadura; DE alcançável (E+T residual), distinta da Integridade do Escudo (E+piso(T/2)). Painel genérico de concentração/conjuração: Quebrar concentração e −1 Integridade quando aplicável; retirar o formulário manual de ruptura, sem revogar os gatilhos de interrupção vigentes. Controles usam suas fórmulas aprovadas, não a do Escudo Arcano.
**IMPLEMENTADO — escopo:** indicador de Escudo separado e visível, DE persistida com recuperação histórica inequívoca, painel de controle manual. Registro opcional de Integridade potencial para Congelar/Prender sustentados (puro/híbrido), condicionado à confirmação do Narrador; aplicação/dano no alvo e modificadores reativos de Ocultação ainda manuais. Navegador pendente.


## 09/12/2026 — Integração da revisão de Psique e ficha na main
Autorizada explicitamente pelo autor após revisão da Integridade, DE e Ocultação. Preservar os registros das duas branches. Testes isolados da correção e sintaxe aprovados; validação de navegador e automação dos efeitos no simulador ainda pendentes. Foundry fora do escopo.


## 09/12/2026 — Rolador de armas e Transfusão Sanguinária
**DEFINIDO — decisão autoral:** Transfusão Sanguinária custa 1 Coragem e consome 3 marcas elegíveis de sangue inimigo para recuperar 1 Vida; aquisição racial 0 XP preservada. Registro em painel único de Sangue acessível pela Perícia racial e pelo elemento, sem duplicar reservas. Demais procedimentos ainda em revisão. No rolador compacto, declarar Vantagem/Desvantagem e característica habilitada da arma antes dos dados; remover seletor manual de afinidade de peso da ficha do jogador (não revogar regra de afinidade). Custos e requisitos existentes preservados.
**IMPLEMENTADO:** seleção de característica primária antes da rolagem, desconto antecipado de Coragem, validação da Perícia por tipo/peso e correção de variável fora de escopo no cálculo de efeitos. Munições mantêm fluxo próprio. A afinidade deverá ser resolvida com o alvo no comparador; validação de navegador e automação dos efeitos no alvo pendentes.


### 09/12/2026 — Condição explícita no rolador
Correção de interface na prévia: seletor de sete condições diretamente no rolador compacto antes dos dados, sincronizado com a condição da ação na ficha; discriminação das origens dos modificadores e total líquido. Afinidade automática de peso continua desativada no rolador do jogador; não foi revogada no comparador. Saúde e demais modificadores válidos preservados. O −1A exibido em Normal pode decorrer de Ferido, não da arma; causa concreta depende da ficha. Nenhuma alteração de regra. Sintaxe conferida; validação visual em navegador pendente.


### 09/12/2026 — Características de arma e afinidade declarada
Correção na branch de prévia: condição única da rolagem representa a condição final em relação ao alvo, após considerar afinidade e Perícias com o Narrador; sem seletor adicional de peso no rolador do jogador e sem duplicar bônus. Características ativas de arma física não projetil são botões selecionáveis, com custo e motivo de bloqueio quando a habilitação de peso ou seus requisitos não forem satisfeitos; tocar novamente cancela. Preservados os requisitos e custos vigentes, os procedimentos de projéteis e a afinidade no comparador. A origem dos modificadores permanece visível. Publicação depende da atualização do serviço Render; sem validação visual confirmada.


### 09/12/2026 — Ativação de característica pela Perícia
Preferência autoral de interface: clicar na Perícia de Armas correspondente à arma selecionada, como Golpe Fulminante. Com uma característica ativa elegível, clique alterna declaração; com várias, abre seleção na própria Perícia; clique na Perícia selecionada cancela. Rolador conserva condição declarada e exibe resumo do efeito/custo. Não altera requisitos, efeitos, pagamentos ou afinidade. Atalhos de projéteis mantidos no fluxo próprio. Sem alterações em Foundry ou comparador.


## 09/12/2026 — DE progressiva e linhagens mistas
**DEFINIDO — decisão autoral:** adotar DE progressiva de monstros, sem teto fixo; substitui a fórmula anterior de Agilidade/Destreza efetivas ×3. DE natural = 2 + piso(S/2) + máximo(0, S−6), em que S é a soma dos Graus de Agilidade e Vigor mais as conversões permanentes em d20 desses dois Atributos. Sem teto defensivo artificial. Vida experimental = 4 + 2×Vigor + conversões de Vigor + piso((2×Força + conversões de Força)/2). Não duplicar o XP nem as conversões. Mantêm-se dados, custos e Temor locais. A contribuição dobrada da Vida permanece EXPERIMENTAL, não homologada. Criaturas comuns legadas usam DE base padrão, sem Destreza ou Atletismo. Humanoides preservam sua DE natural e modificadores.

**DEFINIDO — linhagens:** Os Arcanos, também conhecidos como meios-humanos Luckers, descendem das uniões entre casas humanas e Luckers Puros ao longo das eras. Seu nome vem de Arcanum, cidade onde essa linhagem surgiu. Sua herança reúne duas tradições, sem determinar a profissão ou a lealdade de cada indivíduo. Os Híbridos, ou meios-humanos de sangue, surgiram artificialmente por magia e modificação genética. Como os Luckers de Sangue não conseguem se reproduzir, seus experimentos foram a aproximação mais próxima da geração de descendentes. Facções extremistas humanas também desenvolveram Híbridos como armas de guerra: submetem dissidentes da ditadura a essa transformação punitiva para criar soldados de elite privados de vontade própria. Os Híbridos possuem uma Pedra da Alma implantada no coração. A finalidade militar de sua criação não determina o destino de todo personagem dessa linhagem. Ao criar um Arcano ou Híbrido, escolha os benefícios raciais de uma das duas origens e a tabela de custos de XP da outra, incluindo descontos e custos elevados. Não acumule dois pacotes raciais nem duas tabelas de XP. A escolha não concede Graus ou Perícias comuns automaticamente. Longevidade, reprodução e os efeitos mecânicos do implante da Pedra da Alma nas linhagens mistas estão em revisão; o implante não concede Mana, um item de foco utilizável, imunidades ou imortalidade automaticamente.

**Interpretação operacional:** Humanoides e Humanoides Monstros podem escolher qualquer linhagem, inclusive Arcano e Híbrido. O Humanoide Monstro conserva provisoriamente sua tabela extraordinária de XP, sem descontos/encarecimentos raciais automáticos; os benefícios raciais escolhidos são habilitados, mas ações específicas ainda exigem os recursos e requisitos próprios. Sua DE continua no modelo humanoide. Quatro IDs de herança são preservados na ficha e na exportação; não são quatro povos distintos. A aplicação automática do pacote completo em combate de NPC e a validação de navegador continuam pendentes. Branch de revisão `feat/linhagens-mistas-de-progressiva-20261209`; Foundry preservado. Não promover o playtest de Vida a regra consolidada.

**Validação pontual em 09/12:** 8 arquivos JS/MJS analisados sintaticamente após remover declarações de import/export para execução isolada; 34 verificações das funções reais de DE, Vida, XP, concessões raciais e importação no comparador, mais 16 verificações extraídas das funções reais da ficha do jogador, todas aprovadas. Não substituem testes E2E ou a suíte completa. Publicação não confirmada; sem alteração do Foundry.


## 09/12/2026 — Vida monstruosa sem multiplicador
**IMPLEMENTADO:** Vida = 4 + Vigor efetivo + piso(Força efetiva/2); efetivo = Grau adquirido + conversões permanentes em d20. Sem duplicação; a mesma contribuição alimenta as faixas de Saúde. DE progressiva preservada. Substitui o playtest de Vida ×2. Atualizar cache do criador e comparador; validação pontual e revisão de navegador separadas. Foundry preservado.

**Validação isolada:** 2.197 combinações legais de Graus de Força, Vigor e Agilidade e conversões em d20 verificadas nas funções reais: Vida, soma das faixas de Saúde e DE progressiva sem falhas. Exemplos humanoide e Runa Espinhos preservados. Suíte integral e navegador não executados.


## 09/12/2026 — Seletor de raça e herança em Identidade
**IMPLEMENTADO:** menu do criador com seis raças, Humano Arcano/Humano Híbrido separados da escolha de herança. A escolha pendente é persistida no rascunho, sem alterar a raça efetiva até a confirmação. Bloqueio de avanço guiado/avançado e conclusão enquanto pendente. IDs antigos e compras preservados. Nomes de variantes atualizados no editor direto de conflitos. **Validação isolada:** 32 verificações das funções de seleção, troca, benefícios, custos, nomes, cancelamento e reabertura da herança; sintaxe e guardas de avanço conferidas. Teste visual e E2E de persistência no navegador não executados.


## 09/12/2026 — Cards explicativos da herança
**IMPLEMENTADO:** seletor por origem racial e dois cards independentes para benefícios e evolução. Antes da escolha, comparam as opções; após escolha, exibem somente a herança selecionada e a evolução oposta, com resultado explícito. IDs, custos e guardas preservados. CSS usa as variáveis do tema e empilha os cards em telas estreitas. **Validação isolada:** 30 verificações de HTML gerado pelas funções reais, seleção, benefícios, custos, resumo, guardas, sintaxe, cache e declaração responsiva. Sem teste visual/E2E em navegador; sem alterar Foundry.


## 09/12/2026 — Escolha direta por cards de herança
**IMPLEMENTADO:** dois cards com opções completas, selecionáveis por toda a superfície (radio nativo), sem seletor suspenso. Mantém ambas as opções visíveis, destaque da escolhida, navegação por teclado e bloqueio de avanço pendente. Preserva IDs, custos e efeitos. **Validação isolada:** 31 verificações de HTML gerado, seleção exclusiva, conteúdo das quatro combinações, guardas, CSS responsivo, foco, cache e sintaxe. Interação visual/E2E em navegador e publicação não verificadas. Foundry não alterado.

## 09/12/2026 — Nomes das heranças mistas
**IMPLEMENTAÇÃO EDITORIAL:** nomes próprios dos quatro cards, resumo da escolha, identificação visual da ficha e Livro do Jogador; origens explícitas nos cards. Mantém IDs, custos, requisitos e efeitos. Validação visual em navegador e publicação ainda não verificadas. Foundry inalterado.

## 09/12/2026 — Legenda mobile e revisão de heranças no Criar Conflito
**IMPLEMENTAÇÃO EDITORIAL:** legenda ao final da faixa de Aptidões na ficha de uma coluna (até 520 px), sem alteração de dados, regras, desktop ou rolador flutuante. Sincronização dos nomes das quatro heranças na seleção e resumo de origem do Criar Conflito, mantendo IDs. Auditoria: ambos os tipos humanoides aceitam as oito opções de raça/herança; Humanoide comum aplica a tabela racial, Humanoide Monstro mantém provisoriamente a tabela extraordinária de treinamento em todas as Aptidões, com concessões raciais gratuitas. O pacote completo de efeitos em combate continua sem validação integral; não estender a tabela de jogador ao monstro sem decisão autoral. Validação visual em navegador e publicação pendentes. Foundry inalterado.


## 11/12/2026 — Recuperação dos testes de regressão (#307)
Correções de infraestrutura: testes isolados de Psique usam funções vigentes de Mana e ambiente independente; regressões de Pulso repetido, limite racial, reserva sustentada e repetição mental. Inspetor E2E usa Mercador atual. Comparador: expectativas revisadas conforme decisões de 02/12 (peso e especializações), 06/12 (Coragem por rolagem), DE acumulada e dano excedente por contribuição. Sem alteração de regras de produção. Restam divergências e extrações legadas no criador/comparador; não desativar testes. Execução local de Node/Chromium impedida por rede; testes de Psique exercitados no ambiente JS com assert adaptado. CI integral pendente.

11/12/2026 — Segunda rodada da CI: comparador 45 → 29 falhas, criador 33 → 30. Inspetor avançou pelo Mercador e encontrou tabela legada de seis níveis de Psique; atualizado para as três manifestações atuais. Extrações de requisitos e elevação corrigidas com dependências reais; sete casos de elevação exercitados isoladamente em JS. Persistem testes legados a investigar. Sem modificar regras ou desativar verificações.


## 11/12/2026 — Auditoria do criador (#307)
Fonte: decisões de 02/12 sobre especializações e esferas, SRD v0.150 (teto DE9), verbetes HTML vigentes, e relatório de CI 48793876143. Testes legados atualizados para interface de sessão, peso de especializações, origem/Fuzileiro, requisitos atuais de escudos, termos de Antimagia e preparação de Asura. Retenção e consumo total testados com as funções atuais; manter custo de Asura em revisão, sem homologar d20 automático nem exigir cinco esferas. Aguardam CI completa; inspeção do link do mapa agora registra o elemento interceptador e exige clique real, sem force. Não reclassificar automaticamente falhas remanescentes como erros de design.

11/12/2026 — CI intermediária: 36/43 no primeiro conjunto do criador (run 48795557152). Corrigida retenção no produto: voltar/alterar mantidos limpa Antecipar e segunda característica, sem alterar faces, Mana, Coragem paga ou característica principal declarada; eventos de resolução só após confirmar. Mudança Elemental: E−T é atualização terminológica de E−P, sem definir unidade temporal. Acrescentado teste real de rolagem, reload, exportação e importação com Pulso Nv.2. Nova CI pendente.

11/12/2026 — Primeiro conjunto do criador integralmente aprovado: 44/44 (CI 48796077536). O workflow anterior interrompia as demais verificações após a primeira falha. Divididos os 10 conjuntos de regras e 7 testes de navegador em matrizes independentes, sem continue-on-error; inspetor mantido. Atualizada a expectativa racial da Runa conforme decisão de igualdade de 15 XP e somente Perícias exclusivas gratuitas; testes históricos de Ácido/Ar preservados para auditoria normativa. Não considerar a suíte integral aprovada enquanto houver falha de qualquer job.


11/12/2026 — Rolador, ajuste de interface solicitado pelo autor: etapa de resolução usa SVGs oficiais de DE/Êxito/Antecipar/Temor, controles −/+ com saldo de Antecipar comum obtido de score(), limite de Temor e passagem única; rodapé compacto, foco preservado e adaptação móvel. Nenhuma fórmula de resolução ou custo alterado. Regressões de orçamento e fluxo real acrescentadas; CI deve confirmar o resultado.

## 11/12/2026 — Ficha compacta e Vida inicial
Pedido autoral: retirar elevação externa manual de Força, esconder Graus e marcadores de ordem em sessão, limitar identidade à coluna de Aptidões e subir recursos/ações, substituir exportar/importar por ícones, retirar exemplo, importação antiga e duplicação da interface. Mantidos handlers internos e formatos de dados; criação web preenche Vida máxima antes da conclusão (FOR2/VIG2: 7/7); fichas já concluídas mantêm Vida atual. Regras e fórmulas intactas. Versão de cache do CSS/JS alterada. Validação em navegador pendente.

11/12/2026 — Ajuste visual da ficha web após feedback autoral: colunas independentes em desktop, identidade/atributos/aptidões à esquerda e recursos/ações à direita. Espaçamento de 8 px entre blocos, sem linha compartilhada que deixe lacuna sob o nome. Preservadas as áreas responsivas e de gestão. Teste de geometria de ambas as colunas em desktop e desktop amplo acrescentado. Sem alteração de regras ou Foundry.

11/12/2026 — Ícone autoral do Rolador rúnico recebido em SVG. Geometria original preservada; margem do viewBox reduzida, facetas/runa recortadas em máscara transparente, cor definida por --fp-gold/--cx-gold. Atlas único status-rolador.svg compartilhado no empacotamento Foundry. Aplicação no lançador e título; ícones de dados e mecânicas intactos. Testes de integração acrescentados.

11/12/2026 — Revisão visual autoral: retrato 3:4 ao lado dos Atributos em 3+3 na ficha de sessão desktop. Preservados o mesmo elemento, upload e salvamento do retrato; em mobile ou gestão, retorna ao cabeçalho. Controles de recursos mantêm trilhas próprias. Site não muda a resolução de características nesta revisão. Teste geométrico acrescentado.

11/12/2026 — Correção autoral posterior: retrato permanece vertical 3:4 à esquerda, com nome/identificação e Atributos 3+3 na mesma coluna à direita. Conhecimentos e Práticas continuam abaixo em largura integral; mobile e gestão retornam ao cabeçalho original. Sem alteração de regras ou dados. Teste geométrico atualizado; validação renderizada a executar.

11/12/2026 — Pedido autoral: Perícias ativas da ficha web em duas colunas de largura igual quando a área útil tem pelo menos 420 px e a tela não é mobile; uma coluna em telas/áreas estreitas. Preservados os botões, consulta, marcadores, custos e resolução. Escopo somente apresentação do site; teste de geometria desktop/mobile e consulta acrescentado.

11/12/2026 — Paridade web com Foundry 0.2.1.67: reserva de Marcas de Sangue diretamente em Conjurações, com +/−, consulta pelo nome e marcador de Coragem para Transfusão Sanguinária racial (0 XP, 1 Coragem + 3 marcas → 1 Vida). Usa exclusivamente state.hemomancy.spilled e ação hemo-transfusion existentes; painel avançado continua acessível e sincronizado. Sem requisito elemental adicional, sem geração automática nem redefinição de Hemomancia. Teste E2E acrescentado (consulta, recursos, reload e mobile).
11/12/2026 — Pedido autoral de prioridade da ficha compacta: abaixo de 1100 px, identificação → recursos vitais → navegação e painel ativo → Atributos → Conhecimentos/Práticas e demais blocos. Aptidões lado a lado de 521 a 1099 px, empilhadas até 520 px. Desktop largo e gestão preservados. Alteração somente de apresentação CSS, sem mudar dados, regras ou Foundry; teste geométrico em sete larguras compactas e retorno ao desktop acrescentado.

11/12/2026 — Fluxo autoral de preparação: selecionar arma equipada sugere a combinação existente, sem abrir automaticamente o rolador; Aptidões e Perícias podem ser ajustadas na ficha. Atalhos comuns de Perícias e escudo não abrem o rolador em sessão. Rolador abre por comando explícito (pendências continuam recuperáveis); custos, validações e seleção de características existentes preservados. Teste de preparação pela ficha acrescentado.

11/12/2026 — Histórico de ações: registra passedAlly quando 1A foi efetivamente reservado para passar ação; não inventa destinatário na ficha local. Retirada da frase de comparação/dano potencial/características declaradas somente da apresentação do histórico; dados originais preservados para comparadores e exportação. Entradas legadas sem registro não inferem passagem. Regressão de finalização e persistência acrescentada.

11/12/2026 — Auditoria de elevação: Livro do Jogador (Coragem) define 1 Coragem antes de rolar e uma fonte por rolagem. Testes comuns não pré-pagavam o custo, possibilitando descarte sem débito. Correção limitada ao pré-pagamento em modos que ainda não o incluíam, com reaproveitamento do campo prepaidCourage e abatimento existente na finalização. Preserva pendências antigas, limites e restante dos custos. Regressão com sorteio, recarga e descarte acrescentada.

### Auditoria de regressões — 11/12/2026
- Foundry 0.2.1.70: 240 aprovados, 0 falhas, 1 ignorado. Suíte completa e empacotamento aprovados; correção de elevação e expectativa de abertura deliberada. Site PR #319: E2E de sessão aprovado com pagamento anterior às faces e descarte. Sem alterações visuais.
- Conflitos/comparador: baseline 198 testes, 169 aprovados, 29 falhas (alguns arquivos executados mais de uma vez). 3 testes de migração ajustados à Integridade G1 Leve 4 (v0.151, DECISOES.md); mantêm dano acumulado, categoria e idempotência. Testes de catálogo atualizados para avaliar a paridade real, sem depender do número 123, e carregar dependências reais das especializações; Soqueiras e aquisição com Perícia de peso conferidas em DECISOES.md de 02/12. Não alterar valores ou migrações para passar testes.
- PENDENTE: verificar resultados após ajustes, demais casos de concessões raciais e Domínio Mágico (02/12 e 04/12), limites de retenção e faces, comparação dos catálogos e requisitos, erros de extração em testes de exportação (BASIC_PACK_ID) e demais testes do criador. Falhas de navegação/edição visual não reclassificadas automaticamente como obsoletas. Não homologar a suíte web completa.

### 11/12/2026 — Correção autoral da auditoria de elevação
A interpretação de descarte irreversível registrada imediatamente acima foi substituída pela decisão do autor: a Coragem da elevação comum é uma reserva até finalizar os dados mantidos. Ficha web devolve essa parcela no descarte confirmado; comparador devolve a reserva do jogador ao encerrar ou invalidar a rolagem pendente, sem devolver outras ativações. Preserva pré-pagamentos próprios e o abatimento na finalização. Ajuste de testes de descarte e persistência; execução da suíte e navegador ainda pendente. Foundry 0.2.1.70 externo não atualizado nem validado nesta correção; a árvore contém somente o protótipo histórico Foundry. Não homologar os resultados anteriores para a nova regra.

### 11/12/2026 — Histórico de Vida e Coragem
Ficha web: captura lifeAtRoll e courageAtRoll na finalização, exibe valores históricos apenas quando presentes e mantém entradas legadas e exportação JSON. Teste de captura e apresentação acrescentado; execução pendente. Foundry 0.2.1.70 está na branch fix/foundry-rolador-fixo-paridade-20261211; a implementação privada deve ser mantida naquela linha, sem alterar o protótipo histórico da main.

### 11/12/2026 — Mapa de bloqueios antes da publicação das duas alterações
Evidência GitHub Actions (site 67e1dbad3cc6ec9b8dd71ec1744218c3caea01ba; Foundry 2ece51dd60185d5805f94c6559af7668e8be64d1): ficha de sessão [48878621994](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48878621994), criador [48878621910](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48878621910), conflitos [48878621958](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48878621958), Foundry [48878926231](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48878926231) e [48878926589](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48878926589).
- P0 — defeito confirmado por inspeção: Foundry 0.2.1.70 ainda pré-paga stepPaid e discard apenas elimina pendência; não devolve a Coragem da elevação comum conforme decisão de 11/12. Teste refunds-search-reinforcement exige a expectativa substituída. A suíte completa contabilizou 243 testes (241 aprovados, 1 falha, 1 ignorado), falha imediata desse teste por mock sem game.users na auditoria privada. Ajustar fixture e expectativa juntamente com implementação, sem devolver Pavor local ou outros custos por analogia. Testar descarte/duplo descarte, saldo insuficiente, finalização, reconexão e repetição na mesma rodada.
- P0 — risco de consistência na auditoria Foundry: publishResourceAudit lê saldo do Actor na publicação; se a mensagem privada falhar e os recursos mudarem antes da retomada, pode registrar saldo posterior. Persistir snapshot no momento da conclusão de forma privada/autoridade; testar perda de conexão, deduplicação, autoria GM, visibilidade e ausência de informação em mensagens/flags públicas em sessão real. Não presumir confidencialidade absoluta apenas por whisper. O empacotamento passou, publicação foi bloqueada, macOS/Windows cancelados.
- P0 — regressão web: 19 testes isolados aprovados; E2E ficha de sessão parou no snapshot novo, linha 280, timeout de download com histórico aberto. A captura de recursos ainda não foi validada ponta a ponta; confirmar se o teste interage com controle obsoleto/oculto ou se existe defeito real de exportação. A etapa posterior do teste de reembolso não foi atingida.
- P1 — conflitos/comparador: 200 execuções, 180 aprovadas, 20 falhas (17 títulos distintos). Divergência documental/automação confirmada por comparação de catálogos e requisitos automáticos (Fuzileiro, Domínio Psíquico, Escudo Arcano, Armas de Fogo Pesadas, Disparo Elemental, Maestria em Arcos, requisitos de Engenharia/Artesão). Identificar precedência por decisão aprovada antes de sincronizar. Falha BASIC_PACK_ID é dependência ausente na extração do teste de envio de NPC; não prova falha real de exportação. Faces, DE de monstros e classificação de criatura exigem confronto com decisões vigentes. Retenção G6 até 6 mantidos é aprovada; testes que exigem teto 4 para esse caso são antigos. Expectativas de concessões raciais e aquisição sem Perícia de peso revogadas não devem forçar alteração da regra.
- P1 — criador: erros de extração de catalog.js em carga-compra/equipment-shop-ui; E2E de múltiplas fichas clica botão Duplicar obsoleto/oculto, fluxo de criação e navegação genética esperam catálogo/etapa antiga, teste móvel espera layout antigo; confirmar fluxos atuais sem remover funcionalidades. Outros testes de regras raciais e elementais continuam em auditoria. Inspetor, criatura pequena, elevação por Grau e requisitos de invocação passaram.
Nenhuma alteração adicional de mecânica feita nesta auditoria. Não integrar PR #319 nem lançar pacote Foundry enquanto bloqueios das duas mudanças não forem resolvidos. Pendências de implementação e validação, não de design.

### 11/12/2026 — Correções da auditoria (branch de revisão)
Foundry: commit 297895f29e770527f4c4b00c8c1048ff210cb65d devolve atomicamente reserva de elevação comum, atualiza diálogo, preserva snapshot cifrado no registro da resolução e usa ID determinístico de auditoria. Testes específicos atualizados; não homologado em sessão real. Site: catálogo espelho sincronizado com a ficha de jogador (131 IDs, novos textos e requisitos existentes; sem mudar a ficha fonte); alternativas de compra sincronizadas. Corrigidos teste de exportação com histórico aberto, dependência BASIC_PACK_ID e extração de catálogo nos testes; expectativas de compra alinhadas a Domínio Mágico e Perícia de peso aprovadas. Restam conferência dos testes, outras divergências e validação visual. Não declarar publicado.

Correção adicional confirmada pelo SRD de 04/12: Domínio Mágico substitui Foco (ID preservado), custa 1 XP, requer Disciplina 1 + Inteligência 1, não Artesão nem isenção racial. Criar Conflito e comparador aplicam os requisitos corretos, inclusive humanoides monstros, e apresentam texto atualizado. Regressões alinhadas às decisões de 02/12 (concessões exclusivamente raciais, d20 final, G6 com 6 mantidos) e 09/12 (DE progressiva, criaturas comuns legadas); sem mudar a mecânica normativa. A execução anterior teve 184/200 aprovações; reexecutar após esta correção. Encontradas novas dependências ausentes nos testes de loja e ainda há validações de navegador pendentes.


### 11/12/2026 — Evidência de execução das correções
Foundry commit 297895f: [suíte completa](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48881150643) 242 aprovados, 0 falhas, 1 ignorado; reembolso, privacidade simulada e reconexão aprovados. [Pacote](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48881150596) e testes Linux/macOS/Windows aprovados; publicação aprovada foi ignorada, pacote não instalado. Limitação: a captura cifrada usa a chave local do navegador do Mestre, assim como DE reservada; trocar navegador sem a chave durante uma publicação pendente impede recuperar o snapshot. Sessão simultânea real de Mestre/jogador ainda pendente.
Site f983862: [ficha de sessão](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48881521306) passou 19 testes isolados e E2E Chromium com recursos históricos, exportação/importação JSON e retenção. Site 3fe9920: [conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48881905001) 200/200 testes matemáticos aprovados; etapa seguinte com 8/11 verificações de verbetes antigas. Ajustadas verificações sem mudar regras: Armas de Fogo passiva + impacto, Ambidestria cobra as técnicas e Olhos de Águia passiva. Teste do livro separa o corpo do inventário histórico Em revisão e verifica a redação atual de conjuração. Nova execução ainda necessária. Criador geral ainda falha em 14 de 18 jobs, incluindo fixtures com dependências omitidas e testes de interface de versões anteriores; não declarar essas falhas resolvidas. Preservar main até confirmar o escopo e validação de publicação.


### 11/12/2026 — Segunda etapa de auditoria do criador
Reexecução 48882224307: 200/200 testes matemáticos e 11/11 verificações de verbetes. Ficha de sessão aprovada; Foundry preservado no commit validado. Atualizados testes de linhagens para ausência de G1 automático, Perícias raciais exclusivas, Domínio Mágico por 1 XP e oito opções de origem/herança. Corrigidos fluxos E2E para patrimônio de 25 VT antes do mapa, mercador compartilhado, conferência dinâmica de catálogo de inimigos; teste de Vida verifica personagem ferido, preservando o comportamento preexistente de acompanhar o máximo quando já estava cheio (não é nova regra aprovada). Dependências da prévia de Carga e atalho de equipamento reinjetadas; teste específico de Selo de Troca. Outras suites editoriais, de preços, navegação e layout ainda exigem revisão. Sem alterar regras ou publicar main.

### 11/12/2026 — Verificação incremental
Commit 626e163: E2E de Graus raciais, marcadores de XP, inspetor e criatura pequena aprovados; regras de linhagens passaram após atualização, mas job de catálogo ainda falha por seis expectativas de preços/itens não reconciliadas. Loja: 15/18 testes passaram (antes 6/17), restantes em revisão. Conflito E2E não executou nesta rodada por falha externa de instalação Chromium (código 100), não prova regressão. Mapa real revelou sobreposição de rótulos armas médias/pesadas e Fogo/Água. Ajuste gráfico: quebra de rótulos conforme largura, limite medido da linha e espaçamento vertical de 124, sem alterar famílias, IDs, links ou zoom; validar novamente em navegador. Testes de Manejo Perfeito atualizados para extrair fixedRollModifiers real, verificar compra com habilitações e impedir aplicação em ataques à distância. Fixtures Domar/elementos e apresentação Druídica atualizados, sem modificar regras normativas. Sem merge nem publicação. Ainda faltam validação visual completa, loja, catálogos/preços, suites elementais antigas e demais fluxos.


### 11/12/2026 — Terceira etapa: mercador, composição modular e catálogos
PR #319, branch `fix/site-auditoria-elevacao-20261211`. Commits `cc506bed` e `ac8a306`: regressões de loja substituem controles antigos pelos do Mercador, exigem teto de 5 Coragens por rolagem (não por rodada) e exercitam `modularMagic` com soma de níveis, foco, Mana, aceleração ambiental e limites de INT + DES/elementos. Comparação dos 99 registros compartilhados do catálogo G1 com o Foundry preserva campos comuns e explicita exceções web: retirada da antiga propriedade física, preços v0.217, focos prontos sem preço numérico homologado, conteúdo dos kits e Cravar experimental do Arco Longo. Não reintroduzir Perfurante legado como Ruptura nem aprovar distribuição nova de propriedades. Katana e Naginata seguem PENDENTE e compra bloqueada, mesmo com campo de mão legado. Nenhum dado de produção ou regra alterado.

CI do commit `ac8a306`: [criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48910835454) 11/18 jobs aprovados; loja 18/18 e linhagens/catálogos 38/38; Manejo Perfeito, Druídica, Domar, ficha pequena, graus raciais e inspetor aprovados. [Ficha de sessão](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48910835542) aprovada. [Conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48910629455): 200/200 e 11/11; criação desktop e layout móvel passaram. E2E humanoide exigia aviso com nome antigo de Domínio Mágico.

Commits `b929b049` e `8e5ec8bb`: corrigem serialização do SVGRect no teste de navegação (getBBox não oferece toJSON neste Chromium), usa botão flutuante de ramificações, exige ausência de dados quando conjuração sem habilitação é recusada e substitui clique na duplicação oculta por exportação/reimportação do JSON real. Sintaxe dos quatro testes verificada; [CI criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911060975), [CI conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911060974) e [ficha de sessão](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911061016) ainda sem conclusão na consulta. Geometria de não sobreposição no mapa desktop passou até a falha de serialização; não equivale a validação visual completa nem ao teste móvel. Restam verificar fluxo móvel de armadura/ações, demais expectativas antigas de SVG/editorial, regras elementais/Ácido/Ar, sequência restante de múltiplas fichas (exemplo oculto e layout antigo), fluxo de criação e navegação após as correções. Descrição de Katana no catálogo alinhada à tabela publicada: Cortante no cadastro atual; distribuição de Perfurante segue em revisão. Não altera propriedades executáveis, preço, Grau, alcance ou bloqueio de compra. Foundry não alterado, sessão privada real não validada. Main não integrada.


### 11/12/2026 — Continuidade: testes de navegação e inventário
CI do commit 17ccf4bf: [criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911223648) 12/18 jobs aprovados; navegação genética desktop/mobile, mapa e inspetor passaram. [Ficha de sessão](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911223596) aprovada. [Conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911223696) 200/200 e 11/11, humanoides avançaram até teste histórico de armadura. Corrigida expectativa superada de Integridade Leve G1 5 para 4 (v0.151), com dano e persistência 3/4. Nos testes do criador e múltiplas fichas, substituído clique em exemplo oculto por importação de fixture JSON concluída; não restaurar botão retirado por decisão autoral. CI novo necessário; sequência de layout, rolador e testes elementais/editoriais ainda em revisão. Sem alteração de código de produção, regras ou main.


### 11/12/2026 — Continuidade do site e Codex Genético Foundry
Site `ba4745cb`: [CI criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911936031) confirma fluxo de criação desktop/mobile e inventário por gestos; múltiplas fichas confirma exportação/reimportação, migração e exclusão, mas falha em expectativa de layout posterior. [CI conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911936076) 200/200 e 11/11; Integridade Leve 4/4 e persistência 3/4 aprovadas, histórico aprovado; falha posterior no fluxo DNA NPC por ausência da etapa Mercador no teste. Ajustados seletores do layout e etapa Mercador no teste NPC, sem mudar regras. CI novo pendente. [Ficha de sessão](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/48911936056) aprovada.
Foundry [PR #320](https://github.com/Ike-Grifact/Codex-RPG/pull/320), base 297895f: o seletor mapa/listas existia apenas em draftBuilder; implementada a alternância também no Codex em evolução, famílias recolhíveis, filtros de aquisição e família, busca sem acentos e inspetor da lista. Planos de aquisição existentes e IDs preservados; mapa e dados não alterados. Sintaxe e agrupamento executados isoladamente; testes Node acrescentados e CI de regressão habilitado na branch (314054ed, f8616cb). Sem publicação/instalação, sem validação de navegador Foundry ou sessão real. Preferência de modo inicial preservada (mapa). Testes manuais prioritários: alternar visualizações no celular, compra/restituição refletida em ambas, pinça, scroll e inspetor; Mestre/jogador em sessão real verificam auditoria privada de Vida/Coragem e reembolso de elevação. Main preservada.


11/12/2026 — Site: retirado painel permanente de Marcas de Sangue da área de Perícias; contador abre diálogo existente, compartilhando estado com elemento Sangue e Transfusão. Mantida ativação separada e proteção de recursos. Rótulo Rolador removido do botão e substituído por Rolagem na janela. E2E de sessão atualizado para conferir contador, diálogo, pagamento, persistência e mobile; execução pendente. Main preservada.

11/12/2026 — Site: Mercador recebe variantes Média/Pesada das pedras comuns, Sagrado e Item Obscuro, mantendo compras anteriores e pacote inicial Leve. Invocação simples registra Integridade E−T no painel existente; zero não cria reserva. Testes de proporção e registro acrescentados; CI pendente. Main preservada.


## 12/12/2026 — Revisão autoral elemental e Druídica
Fonte: conversa de revisão do autor. DEFINIDO (efeitos); procedimentos ainda em revisão abaixo. Substitui tabelas anteriores dos elementos afetados e transformação Druídica anterior.
### trevas
- Nv. 1 Penumbra: −1A na próxima ação ou ataque do alvo; não é Desvantagem.
- Nv. 2 Assombrar: Converte 1E do atacante em 1T.
- Nv. 3 Amplificação Sinistra: +1T antes da DE.
- Nv. 4 Divisão das Sombras: +2T e dois alvos; substitui Amplificação Sinistra.
- Nv. 5 Aflição: Eleva Influência em vez de Inteligência na conjuração; reduz um Atributo do alvo em E−T Graus positivos por uma rodada.
Todas as manifestações ofensivas de Trevas causam também dano normal no acerto. Divisão das Sombras: uma rolagem contra a DE individual de até dois alvos; dano integral antes das proteções de cada um; não somar DEs nem duplicar Temor transferido. Ocultação pertence à Furtividade mágica: Escudo Arcano em área com Penumbra obscurece a visão, permitindo ocultar-se mediante teste de Furtividade, sem sucesso automático. Aflição afeta Atributos, não Práticas nem Conhecimentos. Sagrado e Trevas não se misturam. Em revisão: duração e aplicação de Assombrar, área do escudo e procedimento de Furtividade mágica.

### terra
- Nv. 1 Manipulação Sísmica: Move rochas, modifica terreno, desloca 1 m em qualquer direção ou arremessa uma rocha Média.
- Nv. 2 Prender: Restringe movimento pelo terreno.
- Nv. 2 Derrubar: Aplica Caído.
- Nv. 2 Cravar: Aplica Cravar.
- Nv. 2 Deslocar: Desloca pelo terreno.
- Nv. 2 Ruptura: E+T como dano à Integridade, sem ignorar armadura.
- Nv. 2 Moldar: Sustenta estrutura de 1 m de altura e 40 cm de largura e comprimento; divide em partes, cria pilares, cobertura, escalada, projeção ou enterra.
- Nv. 3 Sentido Sísmico: Detecta vibrações em 18 × 18 m.
Estruturas podem ser divididas para escalada, projeção, cobertura, pilares ou enterro; permitem agachar-se atrás delas. Prender e Enraizar seguem Integridade de controles e libertação simultânea. Sair de buracos segue recuperação de movimento de Caído. Sentido Sísmico busca furtivos convencionais por vibrações sem rerrolagem; não garante detectar ocultação de outro elemento. Em revisão: unidade de 40 (interpretada como cm), Integridade, divisão e quantidade de estruturas, distância do Deslocar Nv. 2 e detecção.

### sagrado
- Nv. 1 Apaziguar Temor: +1A na próxima rolagem do beneficiado.
- Nv. 2 Conversão Sagrada: Converte 1T em 1E de um aliado próximo ao atacar um inimigo próximo dele, ou de um aliado próximo do conjurador.
- Nv. 3 Bênção: Eleva Influência em vez de Inteligência na conjuração; custa 1 Coragem, recupera Coragem e eleva um Atributo nas rolagens, sem alterar DE ou Vida.
Bênção: supere a DE do aliado; eleve um Atributo em E−T Graus positivos por uma rodada, exclusivamente nas rolagens. Não recalcula Vida, DE ou outros valores derivados. Pague 1 Coragem do conjurador; quantidade de Coragem recuperada permanece em revisão. Conversão Sagrada: alcance de proximidade, janela de aplicação e repetição em revisão. Sagrado + Veneno e proteção contra Sangue conservam as regras próprias.

### sangue
- Nv. 1 Seta de Sangue: Causa dano à Integridade da armadura; se o alvo estiver Sangrando, impede recuperação de Mana Primordial por uma rodada.
- Nv. 2 Explosão de Coágulos: Em um alvo Sangrando, causa dano à Integridade e à Vida pelo sangue escorrido.
- Nv. 3 Hemorragia Traumática: Causa Trauma e dano direto à Vida de alvo Sangrando.
- Nv. 4 Fio de Sangue: Eleva Influência em vez de Inteligência na conjuração; controla fisicamente criatura Sangrando, forçando uma rolagem escolhida, por uma rodada.
Hemomancia é benefício passivo do domínio de Sangue: converte marcas de Sangue em Mana Primordial ou elemental. A referência vigente de conversão é 3 marcas para 1 Mana; parâmetros para Mana elemental em revisão. Preserve geração e limites de marcas da regra vigente. Pedra da Alma é foco de Sangue e Psique sem recarga natural. Trauma segue perda efetiva de Vida e tratamento de Medicina. Em revisão: distribuição exata de dano de Explosão de Coágulos, escala de dano direto de Hemorragia Traumática, proteção de Sangue, custos e resolução de Fio de Sangue.
Ar: Levanta um corpo Médio; cada E excedente sobre T aumenta a altura em metros. Acima de 4 m, o alvo pode testar para reduzir dano de queda. Base e procedimento exatos em revisão. Água: Cortar aplica Sangrando; Derrubar aplica a propriedade correspondente. Psique Nv. 2 usa Influência. Fogo e Veneno conservados.
Druídica (1 XP, Domínio Mágico + Terra): Pequena: 1 Mana Primordial sustentada, sem elevar Atributos, +1A em Furtividade, até 2 Atributos; cancela ao receber dano. Média: 1 Mana + 1 Coragem, +2 Graus em um Atributo, +1A em Atletismo, até 2 Atributos; cancela se T>E. Grande: 1 Mana + 1 Coragem + 3 cargas de foco Grande de Terra, +3 Graus em dois Atributos distintos, até 3 Atributos; cancela com Temor residual. Elevações afetam dados, Vida e DE; sem armadura ou conjuração.
Maestria Druídica (1 XP, Druídica + INT 6 + Astronomia 2): Gigante: 2 Manas Primordiais sustentadas + 1 Coragem + 3 cargas de foco Grande de Terra. Eleva dois Atributos distintos em 4 Graus cada, modifica dados, Vida e DE; combina até 3 Atributos em ações físicas. Corpo é fonte elemental natural para conjuração até Nv. 2 de elementos dominados, sem foco nem custo-base de ausência de fonte; preserve custos próprios, inclusive Psique. Sem armadura física; qualquer Temor residual encerra a forma após a ação.
Em revisão: elevação extraordinária/d20, Vida temporária sucessiva, peso natural, procedimentos e automação completa de efeitos, interpretação de 40 como cm, nomes editoriais Manipulação Sísmica/Moldar, escala de conversão elemental e altura da elevação de Ar. Não alterar custos e regras de Veneno. Implementação desta etapa: catálogo e seletor, Influência, custo de Bênção e níveis de Trevas; efeitos específicos e transformação em sessão ainda manuais. Sem validação renderizada ou merge.


## 12/12/2026 — Escudo e mapa tático
DEFINIDO pelo autor: Quando Escudo Arcano é combinado com manifestações elementais, o escudo conserva os mesmos efeitos das manifestações incorporadas, independentemente da área escolhida. A geometria não concede efeitos adicionais, não multiplica o dano nem dispensa testes, recursos ou condições da manifestação. A resolução específica e o momento de aplicação permanecem conforme a manifestação e a adjudicação do Narrador.
Foundry v14: primeira implementação revisável na PR #320, regiões nativas de efeito, prévia de alcance efetivo e marcadores de escudo/invocação ligados à concentração do conjurador. Sem Vida ou DE próprias; a ficha de invocação baseada em Integridade ainda precisa de Aptidões herdadas e ações. Sem validação no cliente ou merge. Automatização dos efeitos elementais, seleção de alvos em área e geometria normativa permanecem pendentes.


## 12/12/2026 — Correção do compositor e Transformação Elemental
DEFINIDO: nível total de conjuração limitado pelo Grau permanente de Inteligência, sem somar Destreza ou elevação. Substitui INT+DES. Preparação sob controle do Narrador; não exigir contagem pela ficha. Transformação Elemental segue a lógica de composição e concentração do Escudo Arcano, com 1 Coragem, sem atribuir Integridade à forma por analogia. Conserva as regras próprias de efeitos, duração e imunidade; resolução ainda manual. Foundry 0.2.1.78, PR #320. Site: limite e verbetes ajustados; compositor da Transformação Elemental ainda manual.


## 12/12/2026 — Druídica v2, implementação revisável
Perícia Druídica e Maestria Druídica: estado temporário separado dos Graus comprados. Pequena sem aumento; Média +2G em 1; Grande +3G em 2; Gigante +4G em 2; sustenta Mana, consome Coragem e foco conforme porte. Vida e DE recalculadas; teste de Vida provisório conservador: diferença de máximo adicionada ao entrar e retirada integralmente ao sair (preserva dano e impede cura por alternância). G7–10 pela tabela de elevação de magia sem d20 físico. Site: seletor, persistência, dados, custo, reversão e combinação; vantagem de Furtividade/Atletismo por situação Vantagem declarada pelo jogador, sem automação contextual. Foundry 0.2.1.79: checkbox de atividade pertinente no rolador. Gigante conjura Nv. 2 sem foco, respeita Psique. Peso natural, resolução de dano especial e tratamento de Vida temporária ainda em revisão. Sem validação visual ou merge.


## 12/12/2026 — Peso natural druídico
EXPERIMENTAL — implementação autorizada pelo autor nesta conversa, classificação proposta operacional: Peso natural das formas druídicas (playtest): Pequena — Leve; Média — Médio; Grande e Gigante — Pesado na matriz de três categorias. Use esse peso tanto ao receber ataques quanto nos ataques naturais. A forma Gigante continua sendo um porte próprio e não pode ser arremessada. O peso natural não concede Integridade, dado de arma, redução de DE ou penalidades de armadura em Furtividade e Atletismo. Ao reverter, volte à classificação original. Sem definir peso natural dos demais monstros ou alterar Carga de inventário. Site: ficha exibe peso, controle de afinidade do ataque natural com peso do alvo declarado; comparador reconhece peso de forma importada para afinidade e desativa armadura. O restante da integração de transformações no comparador (dados, Vida, DE e reversão) não foi homologado. Foundry 0.2.1.80: alvo, ataque natural e indicador de peso. Sem merge; validação visual pendente.


## 12/12/2026 — Desconto manual de VT no inventário web
Solicitação do autor: opção de reduzir VT na Bolsa. IMPLEMENTADO na branch do PR #319: quantidade inteira positiva, confirmação, saldo suficiente, débito do selo primeiro e depois dos recursos físicos na ordem já existente, sem compra ou criação de item. Selo de saldo zero mantém 0,5 Carga; recursos físicos liberam Carga. Gastos manuais separados de compras, persistidos na ficha; distribuição inicial legada bloqueada após desconto para impedir reposição indevida. Não altera preços, taxas ou regras econômicas. Regressões acrescentadas; navegador, CI e publicação ainda não confirmados.
