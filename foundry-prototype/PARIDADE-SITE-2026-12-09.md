# Paridade da ficha Foundry com o site — 09/12/2026

Base Foundry 0.2.1.36: 6fe90fa9b99e891326fe992b33a3c63294f77be7 (PR #4). Site normativo: main 10ffc911ad8772d07dc07515587ae281762b44eb. CI anterior 48428831514 aprovada em Windows/macOS/Ubuntu, pacote aprovado, publicação pulada. Não mesclar PR #4 indiscriminadamente na main: contém divergência histórica de site. Canal público continua 0.2.1.5. 

## Correções nesta revisão
- Legenda de cinco dados e símbolos após Aptidões; estilos compactos por largura real da janela. Mantidos os ícones e componentes existentes.
- Domínio Mágico apresenta os elementos ativos incluindo Psique, separados da seleção de memorização; compositor explicita tempo total e espera. O Narrador pode confirmar a conjuração pelo tempo da cena, inclusive em combate, usando o mecanismo GM existente; retirada do botão redundante de contagem manual. Não altera cálculo, autorização, recibos, nem custos.
- Importação do Criar Conflito reconhece d20Conversions (nome do campo exportado pelo site) sem substituir o campo nativo monsterD20 quando presente. Conserva o limite por Grau. Teste de regressão de chefe 768 XP, 16 Vida e seis d20.
- 16 verificações isoladas (contrato visual/ações, importação e fórmulas); sintaxe dos três módulos alterados verificada. Novo teste Node adicionado, não executado em ambiente completo neste chat.

## Auditoria
- 100/100 itens de G1, campos idênticos entre catálogo fonte Foundry e main. Dois compêndios nativos (equipamentos e perícias); não há compêndio Actor de monstros. Não inventar bestiário sem fichas aprovadas.
- Site 130 linhas de Perícias, Foundry 118 entradas (113 IDs em comum, 17 efeitos musicais agrupados em Maestria em Apresentação, cinco IDs legados). 19 verbetes de IDs em comum diferem em nome, descrição ou custo; não substituir texto automaticamente sem verificar precedência e separar explicação de efeito automatizado. Compêndio não implica automação. Hemomancia/Transfusão/Encantar têm protocolos manuais na ficha; invocações avançadas e vários corpos dependem de decisão autoral.
- Motor da 0.2.1.36 já contempla DE progressiva, Vida sem multiplicador, conversões 60 XP, oito linhagens, compositor, ações conjuntas e compêndios. A importação perdia conversões; corrigida acima.
- Referências do site: prototipo-ficha/styles.css (legenda mobile), prototipo-ficha/catalog.js, prototipo-ficha/skills-catalog.mjs, criar-conflito/rules.mjs, docs/SRD-ATUAL.md (09/12). 
- Pendente: revisão visual desktop/mobile no Foundry, validação ponta a ponta de compra/equipar/usar itens, requisitos de perícia, criação/importação de monstros e combate, paridade do mapa, revisão dos 19 verbetes, comportamento de concentração e conjuração do chefe de Sangue. Preservar IDs e dados. Não publicar nem avançar manifesto antes de homologação e autorização.

## Candidata 0.2.1.37 — segunda etapa
- Escala extraordinária correta 0/2/8/20/38/66/102 para Atributos monstruosos e todas as Aptidões de Humanoides Monstros; tabelas dos jogadores preservadas. Não retira compras: fichas antigas podem ficar acima do orçamento, cabendo revisão ao Narrador.
- Correções de seis verbetes (Disciplina Avançada, Manejo Perfeito, Saque Rápido, Transfusão Sanguinária, Sangue e Invocação Elemental), conforme precedência do SRD atual. Demais diferenças de redação não foram tratadas como divergências de custo. Hemomancia e necromancia em revisão; não inventar automação. Foco antes das manifestações.
- HUD do Narrador: comparação assistida privada de ação conjunta, 2–3 contribuições, soma DE para acerto e dano individual em ordem; sem alterar Actors, cobrar recursos ou duplicar impacto. Não é integração automática de rolagens. Usar resultados sem dano previamente aplicado.
- CI da branch de revisão habilitada, recompila os dois compêndios de fontes antes dos testes e pacote. Sem tag de publicação. O pacote 0.2.1.37 é candidato, não release.

CI inicial 48453817042: pacote aprovado; dois testes falharam por referência textual antiga (Saque Rápido). Atualizado o snapshot editorial de 09/12 para os seis verbetes revisados, mantendo requisitos, custos e assertivas de igualdade. Reexecutar CI antes de instalar. Não usar artefatos de uma execução reprovada.

## 0.2.1.38 — revisão estrutural após captura do Forge
Com base em main 10ffc911ad8772d07dc07515587ae281762b44eb (index.html e styles.css do Criador): cartões de Atributos acima, recursos rotulados ao lado, Aptidões/legenda/passivas à esquerda e bancada de equipamentos/ações, magia e consulta de Perícias à direita. Janelas menores usam três cartões por linha e uma coluna; seis cartões em janela larga. Atributos e recursos ficam disponíveis na gestão. Perícias com ativação explicitamente passiva ficam em consulta separada; demais técnicas conservam consulta e atalhos existentes. Nenhuma alteração de regras, custos, IDs, seleção, histórico ou compêndios. Pendentes: renderização real desktop/mobile, iconografia e fluxo mágico. Sem publicação automática; 0.2.1.37 segue publicada. Forge ofereceu regressão para 0.2.1.5, causa não confirmada.

## 0.2.1.39 — refinamento visual a partir da captura 0.2.1.38
Comparação direta com Criador main 10ffc911: agrupamento de dados (quantidade + ícone), cabeçalho mais compacto, utilidades de gestão, Conhecimentos antes de Práticas, indicadores de Saúde com quatro estados, legendas, condições já presentes nos dados do Actor, navegação de sessão Ações/Conjurações/Minhas Perícias, cards de Perícias sem altura fixa, nomes abreviados apenas na apresentação e ativação registrada. Elementos ativos selecionáveis encaminham ao compositor existente; não inventa novas regras. Mercado usa aba existente. Ações de conjuração pendentes permanecem visíveis. Sem alteração de XP, dados, IDs, efeitos, regras ou main. Validação visual real pendente; não publicar antes de CI.
