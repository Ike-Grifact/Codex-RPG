# Retomada Foundry — ataques e conjurações — 09/12/2026

Base Foundry 0.2.1.34, commit 8db001a59fd8fdc28369f200100bff8a0a91c767, branch integracao/fichas-site-foundry-v14. Referência normativa: main em 10ffc911ad8772d07dc07515587ae281762b44eb, docs/SRD-ATUAL.md e decisões de 04–09/12/2026; app.js do criador, funções modularMagic, magicCastingAttribute, magicIntelligenceDice, weaponEffectButtons. Não mesclar a branch inteira antiga do Foundry com o site.

## Implementado nesta etapa
- Condição final declarada antes dos dados; removidos seletores de peso do ataque e do alvo, evitando somar afinidade novamente. O Narrador considera a afinidade vigente, inclusive Perícias. Novas rolagens armazenam weightEnabled=false; pendências antigas preservam o valor salvo e a resolução anterior.
- Narrador pode confirmar efeito ou cancelar uma conjuração pendente conforme o tempo da cena, sem bloqueio rígido pelo número da rodada. Mantidas autorização GM, publicação anterior e verificação do ID; impacto continua com recibo idempotente. Não modifica fórmula de preparação antiga ainda existente.
- 13 verificações isoladas de sintaxe, contrato do template e fluxo GM (confirmação, cancelamento, ID diferente, usuário sem permissão, rolagem não publicada). Não equivale à suíte Node ou ao teste em mundo Foundry.

## Próxima etapa: substituir o compositor de magia
O seletor G1–G4, dados adicionais MAGIC_GRADE_DICE, magia G4 de dois elementos G3, e foco/cargas antigos estão desatualizados. Portar composição por manifestações, nível total e limite INT+DES; elevação da fonte de Inteligência (Influência para Mentalismo/Ilusão) em lugar de dados mágicos independentes. Domínio Mágico, Mana Primordial, elementos ativos, fontes ambientais, foco opcional, conversão, aceleração e concentração. Separar preparo, rolagem e conclusão pelo Narrador; não inventar custos e não promover procedimentos experimentais a regras definitivas. Escudo Arcano, Invocação, Ocultação e composição de Ambidestria dependem de revisão e testes próprios.

## Próxima etapa: ataques
Característica principal ainda selecionada após rolagem. Portar declaração prévia vinculada à arma, habilitações e custos, preservando escolhas adicionais permitidas pelo crítico e regras de projéteis. Conferir dados de arma, especializações, duas mãos e Ambidestria, DE e proteção, dano/Integridade, Temor. Não substituir aplicação de impacto existente antes de validar a idempotência, token sintético e autoridade do Narrador.

## Bloqueios
Motor, catálogo e raça ainda divergem do SRD atual; nenhuma release gerada, nenhum manifesto alterado. A instalação portátil não foi acessada. Não publicar antes de testes em Foundry v14, migração com backup, compatibilidade de fichas, chat, impacto e testes multijogador.

## Continuação na base 0.2.1.35

A versão 0.2.1.36 partiu de `e15a7319`, a revisão mais recente da branch local que acompanha o PR #4. A revisão `0bdeba68` do PR #305 foi consultada e este registro foi recuperado dessa branch. As regras do site utilizadas como referência estão em `10ffc911`. O relógio de combate, a publicação recuperável e os recibos de impacto da 0.2.1.35 foram mantidos.

- **Motor.** Vida monstruosa usa `4 + Vigor efetivo + piso(Força efetiva/2)`. A DE usa `2 + piso(S/2) + máximo(0,S−6)`, com `S = Agilidade efetiva + Vigor efetivo`. Conversões permanentes de d20 contam uma vez. As faces, índices críticos, retenção e escala de dano convencional foram verificadas contra o site.
- **Ataques.** Seleção por arma equipada ou por Perícia em Evolução, prévia de afinidade com equipamento e alvo, declaração de característica antes dos dados e opções adicionais com crítico. Projéteis são identificados pelo tipo e consumidos do recipiente de acesso rápido. A reserva de uma arma de fogo continua separada.
- **Conjuração.** Catálogo com 37 manifestações, memória elemental, Mana Primordial e Elemental, aceleração e sustentação separadas, condição de cena definida pelo Narrador, Influência para Mentalismo e Ilusão e elevação da fonte pertinente. A preparação acompanha o combate existente. Concentrar reserva os recursos e registrar um efeito só os compromete uma vez.
- **Impacto.** Escudo Arcano de Psique tem Integridade própria. A versão 9 da rolagem mantém as condições e os custos declarados com as faces. As rolagens antigas preservam os dados salvos. Impactos em Tokens conservam os recibos e o estado sintético separado da ficha da pasta.
- **Linhagens.** Aço Arcano, Essência Primordial, Aço Carmesim e Essência Sanguinária no criador e no Codex Genético. Fichas novas usam 15 XP e compras explícitas de Grau. Humanoides Monstros podem escolher os benefícios raciais e mantêm a tabela extraordinária.
- **Resolução do Narrador.** A distribuição dos efeitos de Ambidestria continua manual. Encantar com Elemento, Hemomancia e Transfusão Sanguinária têm consulta no painel mágico, com os parâmetros em revisão indicados. Resistências elementais e manifestações especiais que dependem de geometria, condições narrativas, concentração concorrente ou regras de custo em revisão continuam sob adjudicação. O sistema não cria automaticamente uma ficha de invocação.

### Referências oficiais

[SRD atual](https://github.com/Ike-Grifact/Codex-RPG/blob/10ffc911ad8772d07dc07515587ae281762b44eb/docs/SRD-ATUAL.md) · [Criador do site](https://github.com/Ike-Grifact/Codex-RPG/blob/10ffc911ad8772d07dc07515587ae281762b44eb/prototipo-ficha/app.js) · [PR #305](https://github.com/Ike-Grifact/Codex-RPG/pull/305)

## Verificação no Foundry v14

Ambiente isolado `codex-qa`, Core 14.367, sistema 0.2.1.36, sem migração de mundos reais durante os testes.

| Cenários do pedido | Resultado observado |
| --- | --- |
| 1, 3, 22–23 e 30 · criação, heranças e fichas | Criador concluiu um Arcano em 15 XP, com Inteligência G1 adquirida por 0 XP. As quatro heranças e os benefícios nos dois tipos humanoides foram verificados. O criador usou cartões empilhados e seleção por toque em 420 px. O aviso nativo de resolução do Foundry continua visível. |
| 5–9 e 19–21 · machado, arco, arma de fogo, crítico e dano | O Machado Barbado consumiu o custo na declaração. Cortante, Integridade, Vida e Temor foram conferidos no token desvinculado. Arco Longo consumiu um único projétil do tipo escolhido, Revólver usou sua reserva e o crítico recuperou Coragem uma vez. A DE do alvo permaneceu reservada. |
| 10–17 · conjuração | Pulso, Mentalismo e Ilusão passaram por rolagem e chat. O elemento ausente bloqueou a ação sem acesso; o foco permitiu executar. Predominância e Primordial produziram efeitos distintos. Foram conferidos Mana comprometida, Escudo Arcano, interrupção e confirmação depois de dois turnos reais do rastreador. |
| 29 · documento sintético | Impacto e recibo persistiram no token desvinculado. A ficha-base conservou a Vida, Integridade, estado e Temor iniciais. |
| Catálogo e pacote | 100 equipamentos e 118 Perícias nos compêndios. O mundo isolado abriu o pacote e carregou os ícones oficiais de Kit de Alquimia e Revólver. Seis templates do pacote final compilados pelo Handlebars instalado com o Foundry. |

### Capturas do mundo de QA

[Heranças](../../foundry-v14-qa/runner/v02136-herancas-humano-arcano.png) · [Tela de 420 px](../../foundry-v14-qa/runner/v02136-herancas-celular-420.png) · [Ataque](../../foundry-v14-qa/runner/v02136-martial-preparo-cortante.png) · [Crítico](../../foundry-v14-qa/runner/v02136-martial-cartas-critico.png) · [Compositor elemental](../../foundry-v14-qa/output/0.2.1.36-magic-qa/04-fogo-elemento-primordial.png) · [Turnos](../../foundry-v14-qa/runner/v02136-turnos.png)

### Retomada, permissões e Ambidestria

- Cenários 2, 4, 8, 18 e 22–30. Dois clientes reais de teste autenticados como Narrador e jogador. O jogador rolou desarmado, reteve um dado e recarregou seu cliente. As faces e a seleção persistiram. Enviar duas confirmações produziu uma mensagem. O cliente do jogador usou o modo nativo sem mapa para evitar uma espera do navegador de testes durante a preparação da cena.
- O Narrador abriu uma ficha histórica após a migração da cópia. Humanoide e Humanoide Monstro rolaram com Disciplina e Atributo. O monstro extraordinário rolou só Atributos. O exemplo AGI3, VIG3 e FOR1 mostrou DE 5 e Vida 7.
- Na simulação de falha de publicação dentro do Foundry, a ação ficou recuperável e a tentativa seguinte publicou uma vez. O teste também verificou o vínculo dos dois tipos de token e a recusa ao jogar por ficha de outro proprietário.
- Uma Perícia de armas de peso diferente bloqueou a característica. A combinação de ataque e conjuração registrou uma única pilha e debitou a Mana uma vez. A distribuição dos efeitos ficou sob decisão do Narrador conforme a regra vigente.
- A preparação de ataque renderizou em 490 px. O criador já havia sido verificado em 420 px. O Core do Foundry avisa que a janela está abaixo da sua resolução mínima.

### Logs locais

[multicliente](../../foundry-v14-qa/runner/v02136-multicliente-resultado.json) · [combate](../../foundry-v14-qa/runner/v02136-martial-resultado.json) · [conjuração](../../foundry-v14-qa/runner/v02136-magic-retest.log) · [criação](../../foundry-v14-qa/runner/v02136-herancas-resultado.json)

## Instalação portátil

O Foundry portátil foi encerrado e a User Data confirmada em `F:/FoundryVTT-WindowsPortable-14.364`. O instalador validou o ID `codex-rpg-foundry`, substituiu 0.2.1.35 por 0.2.1.36 e conferiu o pacote e as entradas pessoais. A auditoria de antes e depois comparou 1.918 entradas em `Data/worlds`, 4 em `Config` e o diretório `storage` usando SHA-256. Os dados de mundos só foram copiados para backup. O Foundry 14.367 reabriu no Setup e registrou 0.2.1.36.

- [Backup do sistema 0.2.1.35](F:/FoundryVTT-WindowsPortable-14.364/Backups/codex-rpg-system-installer/2026-12-09T22-45-53-654Z-VQuvcb/codex-rpg-foundry)
- [Backup dos mundos e da configuração](F:/FoundryVTT-WindowsPortable-14.364/Backups/codex-worlds-pre-v02136-20261209-194432)

### Suíte final

Node.js 24.16.0 executou todos os arquivos em `foundry-prototype/tests/*.test.mjs`. Foram 168 testes aprovados, sem falhas ou casos ignorados. A suíte cobre a composição, as tabelas de dados, os compêndios, a idempotência e a atualização do sistema com backup. [Saída da suíte](../../foundry-v14-qa/runner/v02136-unit-confirmed.txt)

A revisão de interface reuniu o saldo de Mana no painel Domínio Mágico, distinguiu preparação de sustentação e encaminhou a consulta de Hemomancia ao verbete de Elemento Sangue. As capturas foram feitas no mundo isolado. Todas as verificações da revisão do site usam a main do repositório oficial fixada em `10ffc911`.
