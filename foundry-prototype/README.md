# Codex RPG — Protótipo de Sistema Foundry VTT v14

> **Playtest 0.2.1.36.** A ficha usa recursos compactos e abas para Jogar, Evolução, Codex Genético e Inventário. Dentro do Inventário, use Mochila e equipamentos, Bolsa · VT ou Mercado e compras. Use **Atacar** para mãos vazias ou armas equipadas. **Conjurar** abre as manifestações dos elementos ativos. **Domínio Mágico** mostra Mana e sustentação, permite definir elementos ativos e dá ao Narrador acesso ao ambiente da cena. Em combate, o contador acompanha os turnos. O Narrador confirma o efeito após a preparação. Selecione fontes na ficha para preparar um teste comum. Arraste a barra **Rolagem** no PC ou use as setas com a barra em foco. Em telas pequenas e com toque, a preparação permanece na ficha.

**Estado:** sistema experimental. Use o canal de playtest em uma User Data separada ou em um mundo de testes. A versão instalada aparece em **Game Systems**.

A **Maestria em Apresentação** reúne os 17 efeitos do Bardo no Codex Genético e no Compendium. Perícia em Instrumentos e Voz Encantadora continuam independentes, com XP de aquisição pendente. Registros antigos podem ser conferidos em **Evolução → Histórico do Bardo para revisão**.

## Revisão do site de 4 de dezembro

A revisão toma como referência a [versão oficial do site](https://github.com/Ike-Grifact/Codex-RPG/tree/d2d20f916b4505cca6d66ec43a7bf3bf1f92baa2). O Compendium inclui 118 Perícias e 100 definições de equipamento, com IDs estáveis.

- Aprendizes novos começam com Selo de Troca de 25 VT (0,5 Carga). O Mercado e o Criador confirmam a ocupação projetada antes de cobrar. A Bolsa permite ao Narrador acrescentar recursos físicos. Saldos e compras de fichas antigas permanecem registrados.
- A capacidade total humanoide é 8 + Força + piso(Vigor/2), com 3 Cargas de mochila já incluídas. A partir de 100% o deslocamento cai pela metade e os testes sofrem −2E. O peso tático segue a armadura equipada ou a proteção natural da origem.
- A DE natural humanoide é 2 + piso((Agilidade + Vigor)/2), com teto 8 e teto final 9. Armaduras G1 Leve, Média, Pesada e Muito Pesada têm 4, 8, 12 e 17 de Integridade. Apenas peças padrão reconhecidas são atualizadas ao abrir o mundo com o Narrador ativo. A migração conserva o dano existente.
- Domínio Mágico usa o ID anterior e custa 1 XP, com Disciplina 1 e Inteligência 1. A reserva primordial e os focos têm Mana. Em Conjurar, componha manifestações de nível 1 a 6 e confira o tempo, a elevação temporária de Inteligência e os recursos gastos na declaração. Elementalista permite dois elementos. Magus permite até quatro por 1 Coragem.
- A preparação usa turnos do rastreador. Fora dele, o Narrador registra a passagem de turnos e confirma o efeito. Pilhas que ultrapassam a tabela de Inteligência G6, Mana sustentada e os efeitos individuais de magia exigem resolução na mesa. A ruptura quebra o foco e indica que a manifestação retorna ao conjurador.
- Críticos usam d4 na face 4, d6 na 6, d10 na 7, d12 na 12 e d20 na 20. O d20 é limitado a um em rolagens comuns de jogadores. Monstros G6 podem manter seis dados, com custo normal de Pavor. Conversões monstruosas de d12 em d20 custam 60 XP por dado. Rolagens já pendentes conservam a tabela anterior.

## Criador de personagem

Na ficha, use **Criar personagem**, ao lado de **Editar ficha**. O diretório de Actors oferece o mesmo botão para quem ainda não tem uma ficha própria. O assistente passa por Identidade, Escolhas iniciais, Distribuir XP, VT e equipamentos e Revisão. O rascunho é salvo neste cliente para o usuário e mundo atuais. O Actor só é criado ao concluir a revisão. O Narrador encontra o fluxo de NPCs e ameaças em **Criação rápida / NPC**.

## Desenvolvimento local

Feche completamente o aplicativo ou servidor do Foundry. Com Node.js 24, no clone de [Ike-Grifact/Codex-RPG](https://github.com/Ike-Grifact/Codex-RPG) já atualizado na branch do PR #4, execute o mesmo comando no Windows, Linux ou macOS:

```sh
node foundry-prototype/scripts/install.mjs
```

O instalador busca a User Data nos locais padrão do sistema operacional e na configuração `dataPath`. Também reconhece `FOUNDRY_VTT_DATA_PATH` e uma edição portátil quando executado a partir da árvore dela. Para indicar uma pasta personalizada ou escolher entre instalações, use a raiz **User Data**, a pasta que contém `Config` e `Data`. Este exemplo usa a instalação portátil do Windows:

```powershell
node foundry-prototype/scripts/install.mjs --user-data "F:/FoundryVTT-WindowsPortable-14.364"
```

Acrescente `--dry-run` para confirmar o caminho, o ID e as versões sem gravar arquivos. O script valida os arquivos do pacote e verifica se há um processo do Foundry ou um servidor escutando na porta configurada. Mantenha o Foundry fechado até a conclusão.

A instalação anterior é movida inteira para `<User Data>/Backups/codex-rpg-system-installer/<data>/codex-rpg-foundry` antes da substituição. O instalador restaura essa cópia se a troca falhar e prepara a pasta persistente `storage` do pacote, preservando seu conteúdo. Arquivos adicionais na raiz e nas subpastas também são copiados para a nova instalação. Conflitos que troquem arquivo por pasta interrompem a preparação sem substituir a instalação anterior. Os arquivos distribuídos pelo sistema são atualizados e suas versões antigas permanecem no backup. Mundos, Actors, Items e configurações continuam na User Data original. Nenhuma operação de escrita do instalador usa `Data/worlds`. Para restaurar manualmente, feche o Foundry, mova a pasta instalada para fora de `Data/systems` e copie a pasta do backup para `Data/systems/codex-rpg-foundry`.

## Instalação e atualização pela interface do Foundry

1. Na tela **Setup**, abra **Game Systems → Install System**.
2. Cole a URL do canal em **Manifest URL** e clique em **Install**.
3. Para as versões seguintes, use **Update** no Codex RPG em **Game Systems**. O Foundry consulta o manifesto que veio com o sistema e instala versões compatíveis mais recentes.

| Canal | URL permanente |
| --- | --- |
| Playtest | `https://raw.githubusercontent.com/Ike-Grifact/Codex-RPG/foundry-playtest-manifest/system.json` |
| Estável | `https://raw.githubusercontent.com/Ike-Grifact/Codex-RPG/foundry-stable-manifest/system.json` |

O manifesto de cada canal anuncia a última versão publicada. As duas URLs usam o ID `codex-rpg-foundry`, para manter a associação com os mundos existentes. Para manter os dois canais lado a lado, use duas User Data ou contas de teste separadas. Faça backup do mundo antes de trocar de canal ou de abrir um mundo em uma nova versão.

No **The Forge**, abra **Bazaar → Install via Manifest URL** e cole a mesma URL. Se aparecer a opção de instalar pelo Bazaar, escolha a instalação personalizada para manter o canal do manifesto. Nas atualizações, use **Update** no pacote personalizado no Bazaar. O Forge gerencia os pacotes hospedados na conta. [Guia do Bazaar](https://forums.forge-vtt.com/t/what-is-the-bazaar/4877) · [Atualizações de pacotes personalizados](https://forums.forge-vtt.com/t/forge-server-changelog-archives/10721/7)

Se o atualizador no Windows mostrar `EBUSY` ao remover `Data/systems/codex-rpg-foundry`, feche completamente o Foundry. O comando de desenvolvimento local acima pode atualizar a instalação com backup enquanto o aplicativo estiver fechado.

## Homologação e publicação no GitHub

1. Revise o commit do PR #4. O workflow testa com Node 24 em Windows, Ubuntu e macOS. O job **Pacote e manifesto** disponibiliza um artefato com o ZIP, o `system.json` e os SHA-256. Confira a versão, os compêndios e as migrações em um mundo de teste.
2. Após aprovar o commit, o mantenedor de `Ike-Grifact/Codex-RPG` envia uma **tag de publicação** apontando exatamente para ele. Para o playtest 0.2.1.36, a tag de aprovação é `foundry-publish-playtest-v0.2.1.36`. O GitHub cria a release pública em `foundry-playtest-v0.2.1.36` depois dos testes. Tags comuns `foundry-playtest-v*` ou `foundry-v*` apenas geram artefatos.
3. O job de publicação confere os arquivos anexados ao rascunho, publica a release e baixa os assets pelos próprios endereços públicos. Só então atualiza o manifesto permanente do canal. Uma versão inferior à publicada falha antes da criação da release. Repetir a mesma versão só é permitido com arquivos idênticos.

```sh
# Execute apenas após aprovar a publicação e substitua <commit-homologado>.
git tag foundry-publish-playtest-v0.2.1.36 <commit-homologado>
git push origin refs/tags/foundry-publish-playtest-v0.2.1.36
```

O canal estável exige um commit com uma versão de três partes no `system.json`. `foundry-publish-v0.2.1`, por exemplo, exige que a versão do commit seja exatamente `0.2.1`. O canal estável ganha seu manifesto na primeira publicação estável aprovada. Nenhum dos canais depende de mesclar a branch na `main`.

## Fichas disponíveis

- **Personagem:** criação por Atributos, Conhecimentos, Práticas e Perícias; 15 XP iniciais compartilhados conforme SRD v1.0, após comprar um Atributo G1 e um Conhecimento OU Prática G1; Vida, Coragem, DE e Carga. Fichas históricas conservam os 20 XP de formação já concedidos e o registro de PP, sem conversão.
- **Criatura/Monstro Humanoide:** mesmos dados e progressão de Personagem, com Pavor local da oposição em combate.
- **Criatura/Monstro não humanoide:** Atributos monstruosos próprios (Grau 0 d4; Grau 1 d10; Grau 2 2d10; até 3d12), orçamento de XP a informar pelo Narrador e reserva de Pavor local limitada ao Grau. Graus 1–4 podem manter até três dados; Graus 5–6 até quatro, pagando **1P por dado além dos dois básicos**. Custos extraordinários e formas naturais específicas ainda requerem ficha do Narrador.

## Criação de fichas (protótipo)

### Criação pelo diretório do Foundry

Use **Criar personagem** na ficha para montar um Aprendiz em etapas. O Narrador pode usar **Criação rápida / NPC** para criar Aprendiz, Humanoide, Criatura comum ou Monstro extraordinário. **Importar do site** recebe o JSON do Criador de Fichas ou do Criar Conflito. No diretório de Items e em **+ Novo equipamento** na ficha, use o catálogo de playtest ou crie um item personalizado.

Para animar as faces rúnicas em 3D, ative o módulo **Dice So Nice** no mundo. O mesmo lançamento alimenta a animação sincronizada da mesa e as cartas dos dados mantidos. Nenhum cliente rerrola para animar; o resultado confirmado vai para o chat.

O [relatório de feedback](https://github.com/Ike-Grifact/Codex-RPG/blob/feat/criar-conflito-foundry-carga-20261113/docs/feedback-foundry-site-2026-11-14.md) compara a cobertura com o Criador, o Criar Conflito e o Roll & Keep do Assimilação.

A ficha de Personagem/Humanoide oferece **Compras mínimas orientadas**. A compra usa os custos vigentes para a origem e cobra apenas os graus ainda ausentes. Para um Humano novo, Atributo G1 e Conhecimento ou Prática G1 custam 3 dos 15 XP.

Em **Codex Genético → Identidade**, escolha Humano, Lucker de Sangue, Lucker Puro ou Runa Espinhos. As origens usam as faixas raciais de XP e concedem as Perícias descritas no criador. O custo dos graus segue as faixas raciais do criador e os benefícios gratuitos ficam separados das aquisições pagas. O jogador escolhe durante a criação e o Narrador pode ajustar fichas já concluídas. Origens narrativas antigas e graus comprados são preservados. A Perseverança Humana tem uma marca de uso manual, restaurada no descanso longo.

O comparador oferece botão **“Usar estes dados mantidos”** para aplicar uma seleção alternativa dentro da **mesma rolagem já realizada**. Isso não rerrola, não consome recursos e não publica mensagem: somente a finalização confirmada produz efeitos.

## Rolagem

1. Em Jogar, clique nos cartões de um Atributo e uma Prática ou Conhecimento, em qualquer ordem. Perícias Avançadas habilitam o complemento pertinente. Criaturas não humanoides usam Atributos distintos. Editar ficha permite evolução e equipamentos, com a seleção de fontes oculta.
2. Use **Atacar** para preparar Disciplina + Atributo, com mãos vazias ou uma arma equipada e habilitada. Use **Conjurar** para escolher um elemento adquirido ou um foco habilitado. As criaturas que só têm Atributos atacam com duas fontes naturais. Altere as aptidões na própria preparação. No Inventário, **Criar atalho de ataque** fixa uma arma na barra da ficha. A mesa declara a presença do elemento, a preparação e a pertinência do complemento durante o jogo.
3. Use a ferramenta **Selecionar alvos** do Foundry e clique em **um token** no mapa. Passe o cursor sobre o token e pressione **T** para usar o atalho. O Codex aplica a DE defensiva da ficha e mantém a DE reservada para jogadores sem permissão de consulta. Use **DE manual** para testes sem alvo.
   A carta de ataque oferece **Abrir ficha do alvo** para quem tem permissão de consulta. Em tokens desvinculados, Vida, Pavor e rolagens pendentes pertencem àquele token. Para continuar uma rolagem salva, clique em **Retomar rolagem** na ficha correspondente.
4. Role a pilha de até nove dados e **escolha quais manter**. O Atributo precisa entrar na pilha e pode ser descartado. As cartas mostram uma runa por símbolo. As runas das faces críticas aparecem em dourado, mesmo em dados descartados. O crítico só se confirma quando todos os mantidos estão na face crítica, com pelo menos dois dados e grau de crítico limitado a quatro.
5. Escolha quantos A usar para cancelar Pavor ou converter 2A→1E. Escolha as características da arma que deseja ativar, seguindo a regra **uma grátis no crítico e mais uma pagando**, ou uma paga no acerto comum.
6. Finalize a ação. O chat mostra acerto, falha, DE atingida, símbolos, dano básico, crítico e os custos. Crítico devolve Coragem segundo o teto de nível; monstro recebe recompensa em Pavor. PP histórico permanece sem uso nas ações atuais. A elevação comum paga 1 Coragem uma vez na rodada e sobe um dado na cadeia d4→d6→d10→d12.

**Comparativo das faces já roladas:** o bloco "Comparar escolhas" apresenta até quatro alternativas de dados mantidos, com DE, Êxito, Antecipar, Pavor e dano. A comparação não rerrola dados, não aplica a alternativa nem gasta recursos automaticamente.

**Alcance e movimento no mapa.** O Repertório mostra o alcance de armas. A conferência de alcance do ataque continua na mesa. O deslocamento padrão é 8 m + piso((Agilidade + Destreza)/2) para humanoides. Durante um combate iniciado no rastreador, a régua soma os movimentos do token no turno atual e reinicia a contagem quando o turno avança. A linha, as casas marcadas e o rótulo ficam verdes até o limite, azuis até o dobro e roxos acima do dobro. Cenas em pés são convertidas para metros e cenas com o campo de unidade em branco usam metros. Fora do combate, a régua informa a distância do trajeto atual. A mesa decide sobre deslocamentos especiais.

**Carga no Foundry.** A ficha mostra o peso de combate, as mãos ocupadas, a capacidade total e a projeção das compras. A seção Bolsa mostra o Selo e os cinco recursos de troca.

## Pavor do Narrador

A HUD no topo da mesa exibe a quantidade de jogadores e o saldo de Pavor público sobre o teto, com uma runa por espaço da reserva. Use os botões −/+ ao lado de cada valor para ajustá-lo. Clique na contagem manual de jogadores para voltar à contagem do cadastro. Durante o combate, a HUD mostra quanto Pavor foi adicionado à reserva pública na rodada em exibição, já respeitando o teto. O mundo novo começa com 2P e retoma o saldo salvo nas próximas sessões.

Ao finalizar um ataque ou conjuração com um único alvo, o Narrador ativo sincroniza o **Pavor mantido e não anulado**. O alvo da oposição recebe Pavor local até o teto de Grau. O personagem alvo recebe Coragem até o teto de nível. O excedente fica para adjudicação. O recibo no alvo impede reaplicar os efeitos caso seja necessário retomar a publicação no chat.

## Itens e Perícias

As Perícias pagas ficam em `Actor.system.skills`. Os benefícios de origem são calculados pela linhagem. O Codex Genético permite consultar requisitos, comprar e devolver Perícias. Arrastar uma definição do Compendium mantém a consulta separada da aquisição. Os equipamentos usam nomes, preços e categorias do catálogo oficial, inclusive conjuntos de projéteis do mercado.

A opção de mundo de perda de Vida aplica a escala convencional após a Integridade. A resolução de proteção especial e de efeitos complexos pode ser feita na mesa. Os pacotes profissionais do site, a coordenação completa de ataques de múltiplos participantes e a resolução de Descarga e propriedades especiais de munições permanecem com a mesa. Disparos comuns treinados usam a reserva da arma e consomem uma munição.

## Testes de regras

Com Node.js compatível com Foundry v14 (Node 24), na pasta `foundry-prototype/`:

```bash
node --test tests/*.test.mjs
```

Os testes cobrem faces, Vantagens, retenção, críticos, Pavor descartado, progressão monstruosa, aquisição básica, Perícias, itens e DE com armadura. **Testes unitários não substituem teste de integração dentro do Foundry.**

## Identidade e compatibilidade

Sistema e textos pertencem ao Codex RPG. As soluções de engenharia visual de dados de projetos anteriores serviram apenas como referência de arquitetura, não como fonte de regras importadas. Não existe dependência de instalar Assimilação RPG. O código do Foundry reside isoladamente em `foundry-prototype/`, sem substituir o site ou a ficha web.

## 11/12/2026 — Rolador fixo e paridade da prévia
Pedido autoral: fixar o rolador, minimizar sem perder a preparação, retirar os indicadores G das Aptidões em jogo e os atalhos Equipar/Desarmado da aba Ações. Equipamento continua no Inventário; Graus permanecem em edição e evolução. Referência: main, prototipo-ficha/app.js (compactElevationDice, compactCourageControls, retentionCourage, roll). Prévia agregada por tipo, clique eleva uma fonte elegível priorizando a melhor pilha, clique novamente cancela, mantendo seleção individual depois do sorteio. Retenção +1 declarada custa 1 Coragem ao jogador, mesmo mantendo menos dados; ataques/conjurações pagam antes do sorteio, testes comuns na resolução. Rolagens antigas sem a marca retentionDeclared mantêm comportamento anterior, NPCs/monstros preservados. Elevação e retenção do personagem jogador seguem o momento de pagamento do site: pré-pagas em ataques/conjuração e pagas na resolução de testes comuns. NPCs preservam o fluxo anterior. Posição escolhida: canto superior direito em desktop; layout móvel mantém âncora inferior existente. Não altera regras publicadas no site. Validação visual e integração Foundry pendentes.

### 11/12/2026 — Ajuste após playtest da 0.2.1.54
Autor aprovou as demais correções e relatou posição incorreta do rolador. Ajuste exclusivamente de âncora: canto inferior esquerdo da janela da ficha, acima do dock, seguindo `prototipo-ficha/styles.css` (`#rpg-roll-panel` e `.fp-session-float`). Mantém minimizar, posição independente do mouse, lógica de rolagem e disposição móvel. Teste unitário de geometria acrescentado; validação visual no Foundry pendente.

### 11/12/2026 — Ativação de Perícias de armas
Pedido autoral após 0.2.1.55: clicar na Perícia correspondente, escolher característica habilitada e ver o custo de Coragem. Fonte web `prototipo-ficha/app.js` (toggleWeaponSkill, weaponCharacteristicCost, roll). Declaração reserva o custo; autoridade do Narrador debita antes do sorteio, inclusive na falha, sem cobrança duplicada; Especialização mantém a primeira gratuidade. Cancelamento antes de rolar não consome recurso. A Perícia fica marcada só quando houver efeito declarado; novo clique remove. Para armas de longo alcance, escolher o projétil habilitado e seu efeito. Preserva ataque já preparado, Fulminante e demais escolhas ao ativar na mesma arma. Não altera resolução, catálogo ou regras do site. Escolha operacional: diálogo mesmo quando há uma única característica, para confirmar explicitamente. Testes de opções e marcação adicionados; visual Foundry pendente.

### 11/12/2026 — Limpeza da preparação após playtest da 0.2.1.56
Pedido autoral: remover números de ordem nos Atributos, Conhecimentos e Práticas e bloco redundante de especificidades. Mantidos contornos de seleção e ordem interna, escolha de arma/Perícia na ficha. Opções exclusivas de Ambidestria, projétil e técnicas ainda sem atalho permanecem somente quando pertinentes. DE manual retirada de testes e ataques de jogador sem alvo; resultado registra comparação posterior, DE alcançável e dano/efeito potencial, sem presumir acerto. Com alvo mantém DE automática; NPC, Mãos Leves e conjuração ofensiva sem alvo ainda preservam procedimentos existentes (paridade mágica de resolução a revisar). Site PR #307 integrado à main no commit 789d36f967db21f7b4b7608457e1a09efb008fd5; esta branch Foundry já contém Pulso repetível e retenção em duas etapas de PR #308. Não mesclar branch antiga de Foundry à main integralmente. Validação visual pendente.

### 11/12/2026 — Vida inicial e modificadores fixos
Autor solicita Vida máxima na criação e prévia dos modificadores como no site. Assistente nativo já preenchia Vida; fluxo legado agora preenche durante evolução inicial e ao confirmar criação, sem tocar em personagens existentes/importados. Prévia lista Saúde, condição, afinidade, carga e outros modificadores disponíveis antes de críticos e conversões. Sem alteração do cálculo de resolução. Testes acrescentados; revisão visual pendente.

### 11/12/2026 — Rolador e HUD sem redundâncias
Pedido autoral após 0.2.1.58: remover o bloco Alterar Aptidões (seleção continua diretamente na ficha, via chooseSource), e a legenda Reserva · até 5 por rolagem do HUD de Coragem. Limite continua vigente, visível no orçamento do rolador e nos detalhes do recurso. Nenhuma alteração de regra. Teste de template acrescentado.

### 11/12/2026 — Símbolo autoral do rolador
SVG recebido do autor, mantido no atlas canônico do site e copiado pelo empacotador. Silhueta com recortes transparentes, dourado --cx-gold para ambos os temas. Aplica no lançador e cabeçalho; dados, runas de resolução e interações intactos. Versão 0.2.1.60.

### 11/12/2026 — Seletor mobile de personagens
Pedido autoral: corrigir menu nativo que abre abaixo da barra inferior e fica cortado. Lista própria acima do dock, altura limitada à viewport, rolagem vertical, seleção por toque/teclado, indicação da ficha atual, fechamento por toque externo ou Escape. Botão Ficha continua separado; apenas atores autorizados. Mantém novo ícone do rolador da versão 0.2.1.60. Versão 0.2.1.61.

### 11/12/2026 — Organização da ficha mobile
Pedido autoral: Vida e demais recursos acima dos Atributos, navegação Ações/Conjurações/Perícias/Inventário/Lore/Notas entre recursos e Atributos; Práticas logo abaixo dos Atributos. Em largura útil menor que 900 px, reposiciona os mesmos elementos DOM sem duplicar abas; ResizeObserver restaura disposição desktop ao ampliar. Mantém controles, seleção, eventos, regras e o seletor mobile da 0.2.1.61. Teste de ordem e restauração adicionado. Versão 0.2.1.62.

### 11/12/2026 — Navegação mobile e retorno ao topo
Pedido autoral após 0.2.1.62: recursos → abas → conteúdo ativo → Atributos → Práticas/Conhecimentos. Reordena os nós existentes; painel principal e rolador mantêm a conexão DOM. Atalho Topo na barra inferior da ficha estreita, sem alterar seleção ou rolagem pendente. Oculta somente a notificação de resolução mínima do Foundry (texto identificado em inglês, com padrão português restrito), no modo mobile; demais avisos preservados. Não altera os requisitos oficiais nem o núcleo do VTT. Layout desktop preservado. Testes de ordem, restauração e reconhecimento da notificação. Versão 0.2.1.63.

### 11/12/2026 — Perícias ativas em telas estreitas
Pedido autoral: corrigir Transfusão Sanguinária com nome quebrado letra por letra. O seletor CSS de atalho de consulta de 30 px também atingia o botão único de Perícias manuais. Restrição ao botão secundário, rótulo Manual separado e lista de Perícias ativas em uma coluna de largura útil no mobile. Preservados os acionamentos, custos, requisitos e demais regras. Versão 0.2.1.64.

### 11/12/2026 — Decisão autoral: escolha pós-acerto no Foundry
Substitui a escolha antecipada da característica na interface Foundry: marcar Perícia de armas no ícone de Coragem, consultar descrição pelo nome; após acerto confirmado, escolher a característica na resolução, pagando o custo nessa etapa. Falha não cobra a característica. Fulminante e demais benefícios que alteram a pilha seguem declaração anterior. Munição escolhida e consumida antes, seu efeito escolhido após acerto; custos de munição e especialização preservados; a primeira característica marcada custa 1 salvo especialização, e a recuperação crítica continua separada (não duplicar gratuidade); projétil conserva custo próprio. Sem alvo/DE conhecida, comparação e efeito ficam na mesa, com lembrete no chat; não se presume acerto. Rolagens pendentes antigas preservam declaração e custo anteriores. Alteração experimental da automação Foundry; site e layout de retrato ainda não sincronizados. Testes de resolução acrescentados.

11/12/2026 — Revisão da 0.2.1.65: teste de autoridade para seleção após acerto, remoção de guia redundante e densidade do topo desktop; botões de recurso passam a ocupar trilhas próprias. Retrato ampliado e ajuste visual do site ainda pendentes; não publicados na main.

11/12/2026 — Retrato retangular de sessão desktop: coluna à esquerda dos Atributos, 3 + 3 na direita, altura aproveitada pelo portrait, retorna ao cabeçalho em modo mobile ou edição. Não duplica o elemento, preserva imagem e edição. Decisão de implementação: não reduzir os alvos de toque mobile nem alterar a disposição de navegação aprovada. Ajustes do site em branch independente.

11/12/2026 — Correção autoral: identificação ao lado do retrato vertical no desktop, com Atributos 3+3 abaixo da identificação. Cabeçalho movido como unidade, sem duplicação; mobile e edição preservam posição anterior. Alteração na branch de playtest, sem novo pacote publicado. Teste de reordenação atualizado; validação visual pendente.

### 11/12/2026 — Foundry 0.2.1.66, alinhamento da ficha desktop
Feedback autoral por captura da 0.2.1.65: identificação ao lado do retrato ocupava altura excessiva e a linha compartilhada entre recursos e Atributos deixava lacuna antes das ações. Cabeçalho de jogo compacto, sem rótulo redundante no desktop, controles preservados; pilhas independentes (retrato/identidade/Atributos/Aptidões à esquerda, recursos/abas/ações à direita). Mobile, edição e gestão conservam ordem anterior. Reorganiza os mesmos nós sem alterar regras, seleção ou persistência. Teste de reordenação e retorno da gestão acrescentado. Site não alterado.

### 11/12/2026 — Foundry 0.2.1.67: Sangue e Transfusão Sanguinária
Implementação da decisão autoral de 09/12 (docs/DECISOES.md): técnica racial existente, 0 XP, sem exigir Elemento Sangue ou Domínio Mágico. Uma reserva persistente de Marcas de Sangue (system.bloodMarks, inicial 0) acessível à técnica racial ou a quem adquiriu Sangue. Controles manuais +/−; uma marca por Vida inimiga perdida por dano convencional, sem geração por Hemomancia direta. Nome consulta o verbete; marcador de Coragem confirma registro com o Narrador. Autoridade GM e atualização única: −1 Coragem, −3 marcas, +1 Vida; protege contra cliques obsoletos, falta de recursos, Vida cheia/zero e ações pendentes, como no site. NPCs mantêm resolução manual da técnica (não presumir equivalência Pavor/Coragem). Outras aplicações e geração automática por ataques não implementadas nesta etapa; site sem alteração. Limite técnico igual ao web (1998), não teto normativo.

### 11/12/2026 — Foundry 0.2.1.68
Seleção de arma e preparação de Perícias sem abertura automática do rolador; sugestão de fontes existente preservada e editável antes do comando explícito. Gestão movida à faixa superior no desktop, retrato ocupa altura do bloco sem distorção, legenda e status compactos; rolador opaco e legível mesmo desabilitado. Controles, regras e salvamentos preservados. Validação de layout real no Foundry pendente.

### 11/12/2026 — Foundry 0.2.1.69
Chat compacto como histórico web: fontes, resultado, DE, símbolos, aliado antecipado e dados recolhíveis com faces numéricas, runas e retenção. Detalhes adicionais recolhíveis; dano potencial de comparação pendente omitido. Preservados flags, adjudicação, efeitos pós-acerto e regras. Validação real no Foundry pendente.

### 11/12/2026 — Foundry 0.2.1.70, auditoria mecânica
Livro do Jogador, seção de Coragem (Elevar uma fonte à escolha): custo de 1 antes de rolar. Em testes comuns de personagem, `stepPaid` ficava falso e descartes permitiam testar faces sem pagar. Corrigido para todas as novas rolagens; pendências legadas conservam a cobrança marcada. Teste reforçado para débito único, descarte sem reembolso, repetição na mesma rodada (teto geral por rolagem, decisão 06/12) e rolagem sem elevação. Teste de seleção corrigido para exigir rolador fechado; não altera seleção nem regras. Nenhuma mudança visual.


### 11/12/2026 — Auditoria de recursos no chat
Na finalização, o Mestre ativo registra Vida e Coragem em mensagem privada com destinatários exclusivamente GM, vinculada ao ID da rolagem; inimigos que operam por Pavor local não recebem valor fictício de Coragem. O chat público conserva dados, mantidos e resultados sem os saldos de auditoria. A retomada usa o mesmo identificador de auditoria para evitar duplicação; não preenche publicações históricas sem registro. Testes ajustados, execução e verificação em sessão real pendentes. O pacote instalado não é atualizado por este commit.

Correção de continuidade: elevação comum de Aptidão reserva 1 Coragem antes do sorteio; descartar devolve somente essa reserva, atomicamente. Snapshot da auditoria na atualização de resolução, cifrado por AES-GCM com a chave local de DE privada do Mestre, sem saldos em claro na pendência. Retomada de publicação exige a mesma chave; mensagens antigas não ganham saldos retroativos. ID de auditoria derivado de SHA-256; verificação de compatibilidade evita republicar mensagens existentes. Testes de falha/reconexão e descarte atualizados; validação em sessão real ainda pendente.
