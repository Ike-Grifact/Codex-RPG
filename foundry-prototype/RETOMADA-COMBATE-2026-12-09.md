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
