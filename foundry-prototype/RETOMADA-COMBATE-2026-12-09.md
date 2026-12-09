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

Referências oficiais: [SRD atual](https://github.com/Ike-Grifact/Codex-RPG/blob/10ffc911ad8772d07dc07515587ae281762b44eb/docs/SRD-ATUAL.md) · [Criador do site](https://github.com/Ike-Grifact/Codex-RPG/blob/10ffc911ad8772d07dc07515587ae281762b44eb/prototipo-ficha/app.js) · [PR #305](https://github.com/Ike-Grifact/Codex-RPG/pull/305)
