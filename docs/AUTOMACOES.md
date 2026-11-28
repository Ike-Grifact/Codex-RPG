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


## Sincronização seletiva solicitada — 28/11/2026
Escopo: [v0.196](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.196.md), [v0.197](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.197.md), [v0.198–v0.201](https://github.com/Ike-Grifact/Codex-RPG/blob/1b3fffcd3d5e12c90dc1164ff0dd308ea6ee201f/docs/srd-continuidade-v0.201.md) e [v0.203](srd-continuidade-v0.203.md). Sem nova decisão ou alteração de XP, faces, chaves de munição, IDs, Foundry ou versão normativa. A revisão `feat/furtividade-elementos-v0203` integra os verbetes de Água/Terra/Detecção Elemental, livros e catálogo, e implementa o fluxo de Furtividade no comparador. Estado efetivo da publicação depende da integração à main; consultar histórico do PR. As linhas anteriores são o retrato histórico anterior à sincronização.

| Recurso | Estado na revisão |
|---|---|
| Detecção Elemental | IMPLEMENTADO: 1 XP, cinco requisitos, ficha e catálogo humanoide compartilhado, plano genético, verbete e ação de busca no comparador. |
| Furtividade no comparador | IMPLEMENTADO: armazenamento de faces originais, sucesso e deslocamento confirmados, comparação exclusiva de mantidos, −2E, falha sem localizar, busca individual, consumo na próxima ação, surpresa +1E, exposição no ataque e rerrolagem seletiva única. |
| Furtividade Elemental | IMPLEMENTADO: exige Furtividade Avançada + Transformação Elemental e elemento habilitado; forma ativa, ambiente e percepção confirmados pelo Narrador. Sentido Sísmico não busca outro elemento. |
| Conjuração G1–G4 do comparador | IMPLEMENTADO: dano convencional G1, pilha de Inteligência integral, custo-base G3/G4 e preparo confirmado manualmente. Não automatiza duração, cargas, efeitos especiais ou G5. Criador de ficha e Criar Conflito têm rotinas legadas não migradas integralmente. |
| Ruptura | Rótulos públicos atualizados no escopo consultado; propriedades/munição legadas preservadas internamente. Efeito físico anterior mantido. |
| Revide, movimentação, reocultação, geometria, duração, efeitos elementais especiais | PARCIALMENTE IMPLEMENTADO: avisos/registro e resolução manual na mesa. |
| Testes | Cinco testes isolados do motor de Furtividade passaram usando faces da fonte atual; comparação dos 124 registros da ficha e catálogo compartilhado, IDs e custos. Não equivale a navegador ou suíte completa; PR executa testes de CI. |

Nota de integração: os textos públicos já estão na main; código e testes permanecem em revisão no PR #226 até validação suficiente.


## Diagnóstico de regressões — 28/11/2026 (PR #226)
VALIDADO no escopo: cinco testes unitários de Furtividade, 131 testes matemáticos/Criar Conflito, onze testes de ativação/Foundry (sem modificar Foundry), 43 testes grade-step-courage, oito testes Runa/Ácido/Ar, cinco testes de regras elementais vigentes e oito de Manejo Perfeito. Evidências: [conflitos](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46182733749), [criador](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46182958465). [E2E Furtividade](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46182958450), etapa específica concluída com sucesso em desktop e mobile: ocultação elemental, correspondência de faces, custo prévio, rerrolagem seletiva única, reload e busca individual sem dano. A suíte integral não equivale a esse recorte e permanece sem aprovação final. Maestria em Escudos: corrigida a cadeia de compra compartilhada para Força 1 + Proteção 1 além de Destreza 2 + Vigor 2. Armadura Leve G1: migração 4, conservando dano absoluto, sem alteração da função. Testes corrigidos para precedência v0.151, v0.129, v0.185/v0.194 e v0.202. Fogo: esclarecimento do gatilho Ácido já definido. Nova contagem 105 visíveis/124 brutas; 19 internas. Criador: teste textual do orçamento 15 XP atualizado para redação vigente, ainda sujeito à nova execução.


## Concessões de origem v0.132 — sincronização de 28/11/2026
IMPLEMENTADO na revisão PR #226: Humanos recebem `armas-fogo` e `maestria-armas-fogo`; Luckers de Sangue recebem `sangue` e `transfusao-sanguinaria`. Ficha, catálogo compartilhado, Criar Conflito, comparador, importação e exportação preservam IDs; sem concessão de Transfusão separada. Custo nominal Armas de Fogo 3 XP para demais linhagens; Transfusão Sanguinária 0 XP e exclusiva. Registro de uso da Transfusão continua manual após confirmação do Narrador. Fichas legadas com aquisição explícita conservam XP (3/1, respectivamente), sem reembolso automático; `legacyRacialPurchases` identifica essas compras no Criar Conflito e no envio pelo DNA. Testes adicionados; CI completa ainda não validada.


## Regressão de iconografia, Livro e Integridade — 28/11/2026
VALIDADO na revisão PR #226: 27/27 testes de SVGs, pictogramas e redação ([execução 46185062761](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46185062761)); etapa de histórico, CSV, Integridade e persistência em Chromium aprovada ([execução 46185062753](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46185062753)): armadura Leve G1 4/4, dano manual 3/4 persistido (v0.151). SVG de DE vetorizado mantém azul #2369BB, sem fonte; testes verificam geometria e nome acessível, não alteram arte. Restauradas âncoras históricas `perfurante` e `perfurar` com aliases Ruptura e atualizada página de características: Água Congelar G2/Ruptura G4, Terra Ruptura G2/Cravar G3 (v0.196–v0.197). Não automatiza efeitos adicionais. Catálogo web e Foundry: 99 registros cada, todos os campos comuns iguais, único campo extra `load` na web; regressão agora verifica igualdade dos campos compartilhados e Carga web de forma separada. Katana/Naginata continuam PENDENTE, sem compra habilitada; metadado hands legado não é definição de empunhadura. Teste de NPC DNA passa pela etapa de equipamentos, antes omitida. Últimas alterações nesses testes ainda aguardam execução integral; Foundry não modificado.


## Regressão do fluxo de criação e defesa natural — 28/11/2026 (PR #226)
Os jobs [criador 46185378215](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46185378215) e [conflito 46185378092](https://github.com/Ike-Grifact/Codex-RPG/actions/runs/46185378092) falharam após as etapas anteriores aprovadas. Corrigidos roteiros de teste: avanço explícito pela etapa 03 (equipamentos) antes do Codex Genético, tanto para Humano quanto para Lucker de Sangue, com verificação da etapa ativa; DE 3 para Agilidade 1/Vigor 1 com Roupas Simples legadas, sem bônus +2, conforme v0.150 e Livro do Jogador (Defesa natural). Preservados os demais asserts e código de produção. Nova execução integral ainda não validada. Observação de rastreabilidade: a migração histórica de Roupas Simples 3→2 em rules.mjs e app.js merece confronto com v0.150 (preservação da Integridade registrada) e v0.151 (legado mantido). Não se altera migração nem se declara nova pendência autoral sem reconstruir a precedência dessa normalização.


## v0.204 — armaduras Muito Leves legadas (28/11/2026)
IMPLEMENTADO na revisão do PR #226: categoria Leve, máximo G1 4, dano absoluto preservado; Roupas Simples antigas 3→2 substituídas pela migração para 4, inclusive fichas já normalizadas para 2. Criador de ficha/NPC, Criar Conflito e comparador (rotina compartilhada). Testes de migração, importação, persistência e simulador atualizados; nova CI ainda não confirmada. Sem alteração do Foundry. Fonte [v0.204](srd-continuidade-v0.204.md).


## v0.205 — criação avançada (28/11/2026)
IMPLEMENTADO na branch do PR #226: botão Pular criação iniciante, escolha do XP inicial, salto da etapa de mínimos, equipamentos antes de Aptidões/Perícias, saldo e snapshot persistentes. Modo iniciante preservado. Sintaxe JS e 12 verificações isoladas das funções reais de XP aprovadas; E2E de criação avançada, recarga e conclusão acrescentado à suíte de marcadores raciais. Corrigido roteiro dos marcadores que ignorava equipamentos; suíte anterior de Criar Conflito/combate (46187000349) aprovada integralmente. CI do novo conjunto ainda não confirmada. Fonte [v0.205](srd-continuidade-v0.205.md).


## v0.206 — DE inimiga oculta
Documentação HTML/Markdown revisada no PR #226. Visibilidade no simulador, rolador e Foundry NÃO VERIFICADA nesta etapa; nenhum código alterado. Não presumir que a DE oculta em mesa já esteja automatizada. Fonte [v0.206](srd-continuidade-v0.206.md).
