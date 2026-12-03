# Intercâmbio de fichas — site e Foundry v14 (03/12/2026)

Autorização do autor: parear as fichas; site como criação, consulta e evolução, Foundry como plataforma principal de resolução. Não altera regras, cálculos ou automações de combate.

## Formato e fluxo
- Reutiliza `codex-html-playtest-v1` no envelope e em `character.schema`; metadado opcional `exchange: {version: 1, source, id, warnings}` e `character.exchangeId`.
- No site, Exportar ficha gera o JSON. No Foundry, Actors → Importar do site cria uma nova ficha. Na ficha do jogador, Exportar para o site gera JSON; no site, Importar JSON cria nova cópia, após aviso. Não existe sincronização em tempo real, substituição, deduplicação ou merge automático. IDs de intercâmbio identificam a origem da cópia, não são chaves únicas de Actor.
- O adaptador mapeia graus, Perícias compradas, nível, XP adicional e crédito legado, Vida, Coragem, identidade, companheiro, esferas, equipamento, Integridade, Durabilidade, recursos VT. IDs web de itens e campos próprios do site são conservados quando disponíveis nas flags de importação; itens nativos usam o ID do Item. O retorno usa valores atuais do Actor nos campos mapeados.
- Arquivos antigos continuam importáveis. Não importar rolagem pendente no Foundry; não exportar ficha em transformação ou com rolagem/conjuração pendente. Limite de 2,5 MB. Inventário acima dos limites web pode impedir exportação.
- O Foundry legado usa regras anteriores de linhagem, progressão e equipamento. Conferir saldo e dados derivados antes de jogar; a importação web compara parte dos valores normalizados e mostra divergências antes da confirmação. Preservar os JSONs originais; não há garantia de equivalência sem perda de todos os campos. Retratos locais Foundry, efeitos ativos, PP, histórico de combate, munição/lotes complexos, itens sem equivalência, condições e dados de criação de atores nativos exigem conferência. Metadados exclusivos do site preservados do arquivo anterior não representam alterações feitas no Foundry.
- Escopo inicial: PJ. Importação preexistente de conflitos segue disponível, mas exportação inversa de NPCs e conflitos não foi implementada.

## Estado
Branches separadas `integracao/fichas-site-foundry-web` (main como base) e `integracao/fichas-site-foundry-v14` (branch Foundry 0.2.1.34 como base). Não unir a antiga branch Foundry à main. Código implementado, 11 asserções isoladas do conversor verificadas em execução JS; testes Node registrados. Validação real de ida/volta no navegador e Foundry, pacote/release e instalação não concluídas. Não promover a integração a validada. A atualização de regras do Foundry é etapa separada. Nenhuma versão publicada.
