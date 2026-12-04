# Codex RPG — análise de reserva de munição e propostas marciais

## 04/12/2026 — Bancada marcial, sem nova regra aprovada
No Livro do Jogador, seção de consulta em revisão, criado bloco recolhível de propostas separado da regra e da loja; link no criador. **PROPOSTO** (não comprar): Revólver 4 munições como cenário inicial (comparar 3/6); Bacamarte 13 VT; Mosquete d10, 12 VT; Funda G1 Leve, 1 mão, d6, 16 m, 3 VT, lote de 20 projéteis convencionais 2 VT/0,5 Carga e bolsa de 20 5 VT/1 Carga. Valores candidatos, sem autorização de preço, efeito ou capacidade no catálogo executável. G2–G5 preservam os números aprovados; não inventar parâmetros restantes sem distinguir identidade, Temor fixo, recarga, munições e Descarga. Nenhuma decisão do autor foi registrada como DEFINIDO nesta etapa.
Comparação exata da produção de Êxitos brutos, Disciplina G2 + Atributo G2, sem Fuzileiro, crítico, Temor fixo, conversão de A, vantagens ou Coragem adicional. Dois/três mantidos escolhidos para maximizar E. A pilha de Pistola substitui um d6 do Atributo por d10; não substitui Disciplina. Hipótese: elevação unitária de d12 não chega a d20. Não é probabilidade de acerto nem dano; três mantidos são sensibilidade, sem redefinir Marco. Resultados no HTML. Inspetor anterior 144789916725 passou; creator 144789916246 e conflito 144789917862 falharam; catálogo/Foundry divergem em carga, propriedades e preços, com Foundry preservado; validação visual e suíte geral não homologadas. Nenhum item comprado, preço vigente, motor ou Foundry modificado. Próxima decisão necessária: papel de Temor fixo, recarga e compatibilidade/estoque das munições; não tratar propostas como aprovadas pelo pedido genérico de continuar.

| Cenário | Pilha | 2 mantidos ≥3E | 2 mantidos ≥5E | 3 mantidos ≥3E | 3 mantidos ≥5E |
|---|---|---|---|---|---|
| Arco Curto | 2d10 + 3d6 | 24,43% | 0,00% | 30,56% | 1,69% |
| Arco Longo | 3d10 + 2d6 | 38,38% | 0,00% | 45,83% | 6,23% |
| Funda (hipótese d6) | 2d10 + 3d6 | 24,43% | 0,00% | 30,56% | 1,69% |
| Revólver (1 munição) | 3d10 + 2d6 | 38,38% | 0,00% | 45,83% | 6,23% |
| Revólver (3 munições) | 3d10 + 4d6 | 41,57% | 0,00% | 54,43% | 7,51% |
| Revólver (4 munições) | 3d10 + 5d6 | 42,77% | 0,00% | 58,41% | 7,99% |
| Revólver (6 munições) | 3d10 + 6d6 | 43,78% | 0,00% | 62,16% | 8,39% |
| Mosquete (hipótese d10 antes de Perícia) | 2d10 + 2d6 + d12 | 42,16% | 3,00% | 48,67% | 9,87% |
| Bacamarte | 2d10 + 2d6 + d12 | 42,16% | 3,00% | 48,67% | 9,87% |
| Pistola (cheia) | 7d10 + d6 + d12 | 83,25% | 6,59% | 93,61% | 51,56% |
| Fuzil (cheio) | 2d10 + 2d6 + 5d12 | 83,47% | 26,84% | 91,89% | 56,85% |

Método exato: para cada face de cada dado, atualizar um mapa de contagens cujo estado é a tupla ordenada dos k maiores Êxitos observados. Ao final, somar as contagens de estados cuja soma alcança o limiar e dividir pelo produto dos números de faces. As faces d6, d10 e d12 foram recuperadas de `prototipo-ficha/app.js` no commit `5a1aa1b`. Não se usa Monte Carlo. Resultado isolado não representa a função de dano atual.

## Candidatos e parâmetros recuperados

| Modelo | Recuperado | Próximo candidato |
|---|---|---|
| Revólver | G1; 11 VT; d6 por munição; 16 m; 1T; não trava | 4 munições como primeiro cenário; comparar 3 e 6. Não alterar preço atual. |
| Bacamarte | G1; Médio; 2 mãos; 8 m; 1d12; 2T | 13 VT como candidato, sem kit. Confirmar compatibilidade de munição e recarga. |
| Mosquete | G1; Médio; 2 mãos; 24 m; uma munição; 1T | d10 por munição e 12 VT como candidatos. Comparar d6 se o alcance tornar o modelo dominante. |
| Pistola | G2; 2 mãos; 6d10 | Testar a reserva já aprovada antes de fixar preço e Temor; desempenho depende de recarga e Descarga. |
| Metralhadora | G3; 2 mãos | Definir identidade em Descarga/consumo de munição antes de estabelecer pilha e preço. |
| Doze / escopeta | G3; 2 mãos | Definir identidade em Dispersão e alcance antes de escolher reserva e preço; não duplicar Bacamarte. |
| Fuzil / rifle | G4; Pesado; 2 mãos; 32 m; 5d12 | Testar reserva vigente; fixar Temor, custo de munição e recarga antes de preço. |
| Lança-granadas | G5; 2 mãos; trajetória indireta permitida | Definir área, granadas e reserva conjuntamente; não inferir dano extra, dado ou alcance. |
| Funda | Família reconhecida; compatível com Disparo Violento | Candidato G1 Leve, 1 mão, d6, 16 m, 3 VT; lote 20 projéteis 2 VT, Muito Leve (0,5 Carga), bolsa de 20 por 5 VT (1 Carga). Conjunto 10 VT. Projéteis convencionais, sem novo efeito especial por inferência. |
