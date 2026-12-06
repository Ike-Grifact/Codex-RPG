# Padrão editorial dos livros — Codex RPG

**Estado:** diretriz editorial aplicada inicialmente ao descanso (v0.180, 27/11/2026). Não é fonte normativa de mecânicas.

## Função de cada material

| Material | Função |
| --- | --- |
| Livro do Jogador | Ensinar a jogar em ordem progressiva, a partir da intenção narrativa. |
| Mecânicas | Consultar procedimentos completos, condições e exceções. |
| Perícias | Consultar opções, requisitos, custos e benefícios. Seguir [padrão editorial das Perícias](padrao-editorial-pericias.md). |
| Livro do Mestre | Ensinar a conduzir cenas, arbitrar casos e preparar aventuras. |
| SRD | Consolidar decisões, versões e pendências. |

Consultar o SRD de maior versão e decisões posteriores antes de editar. Não importar regras de outros RPGs. Modelo próprio: [Recuperando Vida e Armadura](../livro.html#descansos), especialmente [Privações](../mecanicas/vantagens-e-desvantagens.html#privacoes).

## Abertura do Livro do Jogador

Apresentar primeiro o universo, a fantasia de personagem e os caminhos profissionais que o leitor pode imaginar. Aprendiz é uma etapa de desenvolvimento, não uma classe nem uma identidade genérica. O personagem pode iniciar com uma vocação ou profissão narrativa; Aptidões e Perícias definem suas capacidades e especializações, sem classes fixas, benefícios automáticos ou restrições de progressão por profissão. Introduzir procedimentos, testes e exemplos numéricos nos capítulos de mecânica correspondentes, não antes da apresentação do mundo. Manter a ambientação e a voz autoral.

## Modelo de escrita

1. **Título claro:** nome reconhecível no índice e na ficha.
2. **Contexto:** uma ou duas frases explicando por que e quando se usa a regra.
3. **Procedimento:** passos em ordem de resolução, verbos de ação, uma ideia por parágrafo. Introduzir os termos antes de usá-los.
4. **Valores:** tabela curta para comparações, escalas ou fórmulas. Não repetir integralmente a tabela em prosa.
5. **Exemplo:** personagens recorrentes, como Eldric; intenção, resultado e consequência, com números compatíveis com o SRD.
6. **Referência:** link descritivo ao verbete exato em Mecânicas ou Perícias. O leitor deve conseguir resolver situações comuns sem sair do capítulo.

Descrever o que cada capacidade faz atualmente. Não repetir no verbete funções que ela deixou de exercer ou nunca exerceu (ex.: Destreza não aumenta DE). Restrições indispensáveis à resolução devem permanecer na regra pertinente; histórico de mudanças fica no SRD.

Nos verbetes de Aptidões, integrar efeitos mecânicos à prosa com ícones oficiais junto aos recursos mencionados. Evitar rótulos repetitivos como “Na ficha” e listas obrigatórias de efeitos quando duas frases naturais bastam. Reservar tabelas e listas para comparações ou procedimentos em que realmente facilitem a consulta.

Em verbetes de Atributos, priorizar uma definição breve, exemplos de ações e efeitos essenciais. Remeter procedimentos de subsistemas (por exemplo, seleção elemental) à seção em que são utilizados. Evitar repetir requisitos completos, histórico e pendências técnicas no verbete; indicar claramente regras em estudo na referência. A extensão deve acompanhar a necessidade de explicação, não uma quantidade fixa de blocos.

Modelo flexível: nem toda seção precisa de tabela, exemplo ou ícone. Preservar a narrativa e as ilustrações que apresentam o mundo. Preferir parágrafos curtos e títulos descritivos. Evitar histórico de alterações, nomes de funções, notas de implementação e justificativas de balanceamento no fluxo de leitura. Pendências não são regras: manter no SRD ou referência técnica, sem ocultar lacunas que impeçam jogar.

## Identidade visual

- Reutilizar o [atlas SVG oficial](../assets/icons/codex/README.md), sem substituir seus símbolos por emojis.
- Êxito: Sowilo (E), verde #267A45; Antecipar: Ansuz (A), azul #2369BB; Temor: Thurisaz (T), roxo #542176. Usar status-exito.svg, status-antecipar.svg e status-pavor.svg; o nome histórico do arquivo não altera a terminologia.
- Preservar sinais, números e abreviações em texto: −1A junto de Ansuz, por exemplo. Não depender apenas de cor ou imagem. Ícones redundantes com rótulo textual devem ter alt vazio e aria-hidden no HTML.
- Pictogramas de sono, alimentação e hidratação são indicadores editoriais, não Aptidões, Perícias, elementos ou novas condições. Não reutilizar a gota de Vida para água potável.
- Reutilizar status-vida, status-coragem, status-integridade e categoria-artesao nos respectivos contextos. Ícones pequenos, alinhados e funcionais. Em prosa, manter o rótulo na linha de base tipográfica e o ícone dimensionado em `em` (1,1 em, alinhamento vertical de −0,18 em). Evitar `inline-flex` com alinhamento central para rótulos embutidos em frases; preservar a altura de linha e manter ícone e rótulo juntos.
- Partes maiores com separadores; capítulos com divisórias e respiro; subseções com hierarquia coerente. Preservar rolagem contínua, índice, âncoras e navegação móvel.
- Tabelas com cabeçalhos semânticos, texto legível em temas claro/escuro e rolagem horizontal quando necessária.

## Exemplo — Sono, fome e sede

Verifique diariamente as necessidades do Aprendiz, mesmo sem um descanso longo válido.

| Necessidade | Mínimo diário | Privação |
| --- | --- | --- |
| Sono | 6 horas | Fadiga |
| Alimentação | 1 unidade de comida | Fome |
| Hidratação | 1 unidade de água | Sede |

Cada necessidade não atendida soma um nível de Desvantagem. Considere as demais circunstâncias desfavoráveis e aplique apenas o nível resultante.

| Privações | Condição | Efeito |
| --- | --- | --- |
| 0 | Normal | — |
| 1 | Desvantagem | −1A |
| 2 | Desvantagem Absoluta | −1E |
| 3 ou mais | Golpe de Sorte | −2E |

Se uma privação persistir por mais um dia, começa a prejudicar a Saúde. Penalidades de Saúde são independentes e somam-se à privação, sem o teto de −2E.

[Consultar privações e penalidades de Saúde](../mecanicas/vantagens-e-desvantagens.html#privacoes).

## Edição física e digital — diretriz permanente

**DEFINIDO (27/11/2026):** o livro impresso deve ser autossuficiente. O Livro do Jogador ensina as regras necessárias para jogar; as páginas de Mecânicas são consultas complementares, não pré-requisito de leitura. Manter a mesma redação-base em HTML e Markdown e preservar a identidade editorial.

- Introduzir conceitos em ordem de uso. Manter regra, tabela e exemplo juntos, preferencialmente na mesma página ou dupla de páginas; repetir uma informação essencial quando evitar uma consulta distante.
- Referências cruzadas devem nomear a seção específica. No digital, usar âncora ou link; na edição física, resolver a referência para o título e o número de página na diagramação final (marcador editorial `p. XX` apenas nos originais de produção, nunca na publicação). Não inventar números nem referenciar somente URLs.
- Prever índice remissivo e sumário paginados na edição física; preservar âncoras e índice navegável no site.
- Diagramas, exemplos, tabelas, runas e ícones devem permanecer compreensíveis em papel, inclusive sem cor. Usar rótulos, valores e contornos reconhecíveis. Recursos interativos são opcionais e não substituem exemplos estáticos; omitir controles digitais ao imprimir.
- Nos Atributos, separar o nome e a chamada narrativa, manter efeitos na prosa e destacar discretamente exemplos de combinação. A tabela de interpretação dos Graus é apenas sugestiva, não concede benefícios. Nos recursos da ficha, priorizar exemplos numéricos completos e próximos das fórmulas.
- Daggerheart (p. 17) e Assimilação RPG (pp. 44–46) são referências de apresentação, redação e didática; não são fontes de regras, textos ou identidade visual do Codex RPG.

## Checklist antes de publicar

- [ ] Regras, valores, requisitos, custos e exceções conferidos no SRD atual.
- [ ] Conceitos introduzidos antes de serem usados; básico antes do avançado.
- [ ] Texto conciso sem remover condições relevantes.
- [ ] Tabelas, exemplos e ícones ajudam uma tarefa concreta.
- [ ] HTML e Markdown sincronizados; links e âncoras preservados.
- [ ] Verificação em tema claro/escuro e telas pequenas; testes pertinentes registrados.
- [ ] Edição física autossuficiente: referências com destino identificado, numeração resolvida na diagramação, exemplos estáticos completos e controles digitais omitidos no impresso.
- [ ] Pendências e divergências identificadas, sem preencher lacunas por suposição.

Aplicar gradualmente; não presumir que capítulos antigos já estejam adequados. O padrão não autoriza alterações de mecânica.


## Aplicações visuais das Aptidões (v0.192)

Usar ícones do atlas, exemplos de combinações destacados e diagramas estáticos funcionais. Disciplina apresenta armas e elementos lado a lado; o procedimento completo permanece em combate e conjuração. Identificar Graus de magia por constelações de uma a cinco estrelas e rótulo G1–G5, com tempo total e adicional ao lado. Estrelas não representam turnos ou recursos. Furtividade mantém o procedimento completo junto à Prática; exemplificar correspondência pelo tipo de dado e runas, não pela numeração interna. Preservar equivalência entre edição física e digital, sem depender de interatividade.


## Navegação digital móvel

Em telas até 720 px, o índice original é exibido em painel lateral retrátil por barra compacta Sumário abaixo do cabeçalho, presa ao topo durante a rolagem, com seção atual, filtro de títulos, rolagem própria e fechamento ao escolher capítulo. Preservar âncoras e histórico nativo; sem JavaScript ou suporte a dialog, manter o índice original. Em desktop manter a coluna lateral e em impressão ocultar controles. Aplicar aos Livros do Jogador e do Mestre; sem alteração mecânica.

Nos cartões de armas, acompanhar cada quantidade de dados de sua geometria e cor oficial; manter o texto 1d4/1d6/1d10/1d12 legível sem cor. Em telas estreitas, separar categoria e comparação de dados em duas linhas para evitar aperto.

## Organização do catálogo e do livro — decisão autoral de 28/11/2026
DEFINIDO: manter as páginas independentes de Mecânicas e Perícias; incluir resumo de mecânicas no final do Livro do Jogador; apresentar sugestões de builds iniciais na criação, mapa do Codex Genético antes do catálogo, e todas as Perícias por Práticas, depois Conhecimentos, com Atributos na ordem Força, Agilidade, Destreza, Inteligência, Influência, Vigor e requisitos mais simples antes dos complexos dentro de cada combinação. As ligações do mapa são afinidades, não requisitos. A apresentação por arquétipos (armas corpo a corpo, a distância, conjuração) é direção editorial em desenvolvimento, sem classes ou benefícios próprios. Implementação editorial inicial: três exemplos de 15 XP com compras avulsas, mapas estáticos de afinidade e índice de 104 verbetes, com referências cruzadas; ordenação por complexidade aproximada baseada no cadastro e verbetes completos ainda a conferir individualmente. Preservar texto existente até revisão, não promover propostas a regras. Sem alteração de mecânicas, ferramentas ou publicação na main.


## Livro único — 29/11/2026
**DEFINIDO — decisão autoral:** o Codex RPG é um único livro digital. Jogador e Narrador são seções de `livro.html`; Narrador fica após combate e conjuração, antes de Crônicas. Os atalhos do cabeçalho são “Jogador” e “Narrador”, sem “Livro do”. Cabeçalho acompanha a rolagem na leitura web, com acesso rápido no celular e sumário preservado. `narrador.html` permanece apenas como rota de compatibilidade, encaminhando os fragmentos antigos às âncoras correspondentes. Lista de revisão e bloco Em revisão unificados no final, preservando os 435 + 120 trechos e tags. Não alterar mecânicas ou ferramentas. Fonte: solicitação autoral nesta conversa. Substitui a separação editorial anterior entre duas páginas de livro.


## Defesa, Integridade e dano antes de Equipamentos — 29/11/2026
**DEFINIDO — editorial, aprovação autoral nesta conversa:** inserir no site, após Vida e Saúde e antes de Coragem, a introdução Defesa, Integridade e dano, com ícones oficiais e exemplo de Eldric (6 Vida, 4 Integridade, 5 dano restante após proteções: 4 Integridade consumida, 1 Vida perdida, 5/6 Saudável). Sem armadura, os mesmos 5 de dano restante retiram 2 Vida. Equipamentos concentra tabela única de proteções G1, preços, Cargas, DE, Integridade/Durabilidade, acesso e propriedades resumidas. Resolução detalhada de dano e proteção Muito Pesada no combate; manter efeitos definidos e sinalização Em revisão. Sem alteração de regra, valor, custo ou automação. Preservar âncoras, incluindo #integridade-das-armaduras, agora junto à tabela. Fonte: aprovação autoral nesta conversa.


## Defesa, Integridade e dano — refinamento didático aprovado
**DEFINIDO — editorial:** retirar demonstrações opcionais Experimente: Defesa e Movimento e perda de Vida, preservando explicações e tabelas estáticas. Explicitar no capítulo introdutório a escala de dano restante à Vida (0=0; 1–4=1; 5–8=2; 9–17=3; a partir de 9, 3 por bloco completo de 9, sem teto geral), exemplo de 4E+2T+1A com faces reais d10 9, d10 10, d6 6, sem crítico da ação; 6 símbolos para DE e 5 dano quando 2T não anulados, 4 Integridade consumida e 1 Vida perdida. Explicar 1E=1 dano, cada par completo de T=1 dano, A sem dano direto; comparar anulação de 1T. Sem mudança normativa, de balanceamento ou de ferramentas. Fonte: solicitação autoral nesta conversa.


## Refinamento visual de Defesa, Integridade e dano
**DEFINIDO — editorial:** decisão autoral nesta conversa. Exibir resultados simbólicos dos dados nos exemplos didáticos, sem números de faces; a numeração pertence à tabela de consulta para dados convencionais. No exemplo contra Eldric, preservar d10 (1E+1A+1T), d10 (2E+1T), d6 (1E crítico em dourado), total 4E+2T+1A e todas as consequências. Substituir tabela introdutória de dano à Vida por três cartões de faixas com ícones oficiais e faixa compacta de dano elevado, preservando zero, todos os limites e regra de 3 Vida por grupo completo de 9. Incluir 36–44 = 12, já presente na tabela de combate. Layout estático, responsivo e restrito à seção. Não modificar regras, tabela de faces, ferramentas ou demais exemplos. Validação estrutural; renderização não verificada.


## Aprovação editorial — Defesa, Integridade e dano
Aprovado pelo autor em 29/11/2026 após refinamento visual (commit 0986b55): seção introdutória Defesa, Integridade e dano, escala visual de Vida e exemplo rúnico sem numeração de faces. Retirar somente a tag desta subseção; manter as demais marcações de Características, Equipamentos, Combate e material de revisão até aprovação específica. Não altera regras ou automações. Fonte: confirmação autoral nesta conversa.


## Aberturas narrativas e ordem de leitura — 30/11/2026
**DEFINIDO — orientação autoral:** priorizar storytelling nas aberturas de capítulos e na introdução de conceitos, recorrendo a situações, personagens, povos e lugares do cenário. Evitar slogans, frases motivacionais e máximas abstratas como substitutos da ambientação. Fazer a transição da situação narrativa para a explicação didática; procedimentos, referências e verbetes permanecem objetivos. Exemplos ilustrativos não estabelecem automaticamente fatos canônicos novos. Na criação, introduzir o propósito das Perícias, seus requisitos, XP e ativações, com exemplos iniciais opcionais. Após narrativa e combate/conjuração, apresentar Aprofundando seu personagem (Codex Genético, índice de Perícias, combinações avançadas, profissões, Perícias especializadas e evolução), antes de Narrador. A seção do Narrador deve reutilizar os fundamentos comuns e ensinar as diferenças de NPCs e criaturas, sem homogeneizar suas regras. Preservar as seções existentes, âncoras, mapas, verbetes e estados de revisão; catálogo de consulta não é leitura obrigatória prévia à criação. Fonte: aprovação autoral nesta conversa. Esta diretriz substitui a ordem editorial anterior que concentrava o aprofundamento de Perícias antes da criação.


## Fabricação modular — 30/11/2026
Inserir no Livro do Jogador dentro de Equipamentos, antes dos focos, com abertura narrativa de Eldric, esquemas de lança e maleta de ferraria, exemplos rúnicos de progresso e degradação, tabela de tempos e E, links a Perícias e registro de revisão. Preservar as âncoras de reparo, sinalizar divergência e não combinar procedimentos. Referências de didática consultadas: Assimilação, p. física 114 (oficinas); Daggerheart, p. física 304 (materiais e aprimoramentos). Não importar regras. CSS local e responsivo; validação estrutural, visual ainda pendente.
