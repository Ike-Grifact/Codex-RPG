/* Codex RPG — criador e ficha unificados. SRD Playtest Nível 1 v1.0 (15 XP, Druídica Foco + Terra e Transformação Elemental; efeitos manuais); d4 de v0.46 (1E, 1A, 1P, vazio); base v0.44: Conjuração Refinada, armaduras G1 −3 e pedras especiais 3× comuns; 15 XP iniciais DEFINIDOS (SRD Playtest Nível 1 v1.0). */
(function(){
"use strict";
const NPC_MODE=new URLSearchParams(location.search).get("npc")==="1";
const EMBED_NPC=NPC_MODE&&new URLSearchParams(location.search).get("embedded")==="1";
const SAVE_KEY=NPC_MODE?"codex-html-ficha-npc-dna-v1":"codex-html-ficha-prototipo-v1",OLD_SAVE_KEY="codex-rpg-ficha-nivel1-v1",THEME_KEY="codex-rpg-color-theme",WIZARD_KEY=NPC_MODE?"codex-html-ficha-npc-wizard-v1":"codex-html-ficha-wizard-v1";
const CONFLICT_NPC_INBOX="codex-rpg-conflito-humanoide-inbox-v1";
const PLAYER_SHEETS_INDEX="codex-rpg-jogadores-index-v1",PLAYER_SHEET_PREFIX="codex-rpg-jogador-ficha-v1:";
const A=[["forca","Força"],["agilidade","Agilidade"],["destreza","Destreza"],["inteligencia","Inteligência"],["influencia","Influência"],["vigor","Vigor"]];
const K=[["protecao","Proteção"],["astronomia","Astronomia"],["medicina","Medicina"],["alquimia","Alquimia"],["engenharia","Engenharia"],["erudicao","Erudição"]];
const P=[["armas_conjuracao","Disciplina"],["atletismo","Atletismo"],["furtividade","Furtividade"],["artesao","Artesão"],["apresentacao","Apresentação"],["coleta","Coleta"]];
const GROUPS={attr:A,know:K,practice:P},SOURCE_PROPS={attr:"attributes",know:"knowledges",practice:"practices"};
const DICE_ATTR=[[4],[6],[6,6],[6,6,6],[6,6,10],[6,10,10],[10,10,10]];
const DICE_FORM=[[6],[10],[10,10],[10,10,10],[10,10,12],[10,12,12],[12,12,12]];
const FACES={
 4:[[0,0,0],[0,1,0],[0,0,1],[1,0,0]],
 6:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0]],
 10:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1]],
 12:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0]],
 20:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0],[2,1,1],[0,1,4],[1,1,3],[0,0,4],[3,1,1],[4,1,0],[4,0,0],[4,2,0]]
};
// SRD v0.56: XP acumulado por Grau G0–G6 (avanço = diferença).
const AT_COST=[0,1,3,6,9,18,32];
const AT_DISCOUNT=[0,0,2,4,7,12,24];
const AT_ELEVATED=[0,2,4,8,16,32,64];
const TRAIN_COST=[0,2,4,8,16,32,64];
const TRAIN_DISCOUNT=[0,1,3,6,9,18,32];
const TRAIN_ELEVATED=[0,3,6,12,24,48,96];
const MIXED_ORIGINS={arcano_humano:["humano","lucker_puro"],arcano_lucker:["lucker_puro","humano"],hibrido_humano:["humano","lucker_sangue"],hibrido_sangue:["lucker_sangue","humano"]};
const MIXED_HERITAGE_NAMES={"arcano_humano":"Aço Arcano","arcano_lucker":"Essência Primordial","hibrido_humano":"Aço Carmesim","hibrido_sangue":"Essência Sanguinária"};
const racialOrigin=s=>MIXED_ORIGINS[s?.race]?.[0]||s?.race;
const costOrigin=s=>MIXED_ORIGINS[s?.race]?.[1]||s?.race;
const MIXED_RACE_GROUPS={
 humano_arcano:{label:"Humano Arcano",variants:["arcano_humano","arcano_lucker"]},
 humano_hibrido:{label:"Humano Híbrido",variants:["hibrido_humano","hibrido_sangue"]}
};
const raceGroup=id=>Object.keys(MIXED_RACE_GROUPS).find(key=>MIXED_RACE_GROUPS[key].variants.includes(id))||id;
const raceGroupChoices=()=>[["humano","Humano"],["humano_arcano","Humano Arcano"],["humano_hibrido","Humano Híbrido"],["lucker_puro","Lucker Puro"],["lucker_sangue","Lucker de Sangue"],["runa_espinhos","Runa Espinhos"]];
const heritageLabel=id=>MIXED_ORIGINS[id]?MIXED_HERITAGE_NAMES[id]+" · Racial "+({humano:"humana",lucker_puro:"Lucker Puro",lucker_sangue:"Lucker de Sangue"})[MIXED_ORIGINS[id][0]]+" / evolução "+({humano:"humana",lucker_puro:"Lucker Puro",lucker_sangue:"Lucker de Sangue"})[MIXED_ORIGINS[id][1]]:"";
const RACES={
 arcano_humano:["Humano Arcano","Descendente da união de casas humanas e Luckers Puros em Arcanum. Herda Perseverança Humana e Fuzileiro.","Inteligência/Destreza: desconto; Força/Atletismo: faixa elevada."],
 arcano_lucker:["Humano Arcano","Descendente da união de casas humanas e Luckers Puros em Arcanum. Herda o pacote racial do Lucker Puro.","Custos humanos, sem modificadores raciais."],
 hibrido_humano:["Humano Híbrido","Meio humano de sangue criado artificialmente por magia e modificação genética, com Pedra da Alma implantada no coração. Herda Perseverança Humana e Fuzileiro.","Vigor/Agilidade: desconto; Influência/Apresentação: faixa elevada."],
 hibrido_sangue:["Humano Híbrido","Meio humano de sangue criado artificialmente, com Pedra da Alma implantada no coração. Herda Transfusão Sanguinária.","Custos humanos, sem modificadores raciais."],
 humano:["Humano","Perseverança Humana e Fuzileiro gratuitos. Adquira Armas de Fogo normalmente para usar Fuzileiro.","Sem custos raciais adicionais."],
 lucker_sangue:["Lucker de Sangue","Transfusão Sanguinária exclusiva e gratuita; não exige outras Perícias. Elemento Sangue é adquirido normalmente.","Vigor/Agilidade: desconto; Influência/Apresentação: faixa elevada."],
 lucker_puro:["Lucker Puro","Longevidade racial e Domínio Psíquico; Perícias comuns são adquiridas normalmente.","Inteligência/Destreza: desconto; Força/Atletismo: faixa elevada."],
 runa_espinhos:["Runa Espinhos","Explosão Rúnica inata e gratuita; não exige outras Perícias. Você não possui sangue convencional: escolha Ar, Água, Terra ou Fogo como essência corporal (Sangue Elemental), sem adquirir a Perícia correspondente. É imune a Sangramento, doenças e envenenamento, mas sofre traumas, maldições, bênçãos e efeitos climáticos normalmente. Recupera Vida pelos procedimentos e tempos convencionais. Acrescente 1 ponto de Vida em Incapacitado e 1 em Inconsciente. Não pode usar armadura física; pode equipar escudos físicos normalmente.","Vigor/Força: desconto; Agilidade/Destreza: faixa elevada."]
};
// Lucker Puro: Sagrado automático + escolha de um elemento básico.
// Vento é o identificador interno da Perícia em Ar.
const PURE_ELEMENTS=[["fogo","Fogo"],["agua","Água"],["vento","Ar"],["terra","Terra"]];
const RUNE_ELEMENTS=[["vento","Ar"],["agua","Água"],["terra","Terra"],["fogo","Fogo"]];
// Regra racial: conversão dos símbolos que compõem a barreira; não modifica a
// rolagem original, Pressão nem outros gastos de Pavor.
function runeShieldBarrier(successes,pavores){
 const E=Math.max(0,Math.floor(Number(successes)||0));
 const P=Math.max(0,Math.floor(Number(pavores)||0));
 const pairs=Math.floor(P/2);
 return {E:E+pairs,P:P%2,de:E+pairs+P%2,integrity:E+pairs+P%2,convertedPairs:pairs};
}
function racialGrants(s=state){
 if(racialOrigin(s)==="humano")return ["maestria-armas-fogo"];
 if(racialOrigin(s)==="lucker_sangue")return ["transfusao-sanguinaria"];
 if(racialOrigin(s)==="lucker_puro")return ["dominio-psiquico"];
 if(s.race==="runa_espinhos")return ["explosao-runica"];
 return [];
}
function skillXpCost(id,baseCost,s=state){return racialGrants(s).includes(id)?0:baseCost;}
function ownsSkill(id,s=state){
 if(id==="dominio-psiquico")return racialOrigin(s)==="lucker_puro";
 if(id==="explosao-runica")return s.race==="runa_espinhos";
 if(id==="transfusao-sanguinaria"&&racialOrigin(s)!=="lucker_sangue")return false;
 if(id==="maestria-armas-fogo"&&racialOrigin(s)!=="humano")return false;
 return !!s.skills?.includes(id)||racialGrants(s).includes(id);
}
function allOwnedSkills(s=state){return [...new Set([...(s.skills||[]).filter(id=>ownsSkill(id,s)),...racialGrants(s)])];}
function racialCostTable(group,key,s=state){
 const normal=group==="attr"?AT_COST:TRAIN_COST;
 const discount=group==="attr"?AT_DISCOUNT:TRAIN_DISCOUNT;
 const elevated=group==="attr"?AT_ELEVATED:TRAIN_ELEVATED;
 if(costOrigin(s)==="lucker_sangue"){
  if(group==="attr"&&["vigor","agilidade"].includes(key))return discount;
  if((group==="attr"&&key==="influencia")||(group==="practice"&&key==="apresentacao"))return elevated;
 }else if(costOrigin(s)==="lucker_puro"){
  if(group==="attr"&&["inteligencia","destreza"].includes(key))return discount;
  if((group==="attr"&&key==="forca")||(group==="practice"&&key==="atletismo"))return elevated;
 }else if(s.race==="runa_espinhos"&&group==="attr"){
  if(["vigor","forca"].includes(key))return discount;
  if(["agilidade","destreza"].includes(key))return elevated;
 }
 return normal;
}
// Sinalização exclusivamente derivada da tabela de custos, sem efeitos mecânicos.
function racialXpBand(group,key,s=state){
 const table=racialCostTable(group,key,s);
 if(table===(group==="attr"?AT_DISCOUNT:TRAIN_DISCOUNT))return "discount";
 if(table===(group==="attr"?AT_ELEVATED:TRAIN_ELEVATED))return "elevated";
 return "normal";
}
function racialXpLabel(band){
 return band==="discount"?"XP reduzido":band==="elevated"?"XP aumentado":"XP normal";
}
function racialXpMarker(group,key,s=state){
 const band=racialXpBand(group,key,s);
 return band==="normal"?"":'<span class="fp-racial-xp-marker is-'+band+'" title="'+racialXpLabel(band)+' pela origem">'+
  (band==="discount"?"↓ XP reduzido":"↑ XP aumentado")+'</span>';
}
function racialXpLegend(){
 return '<div class="fp-racial-xp-legend" aria-label="Custos de XP da origem">'+
  '<span class="fp-racial-xp-marker is-discount">↓ XP reduzido</span>'+
  '<span class="fp-racial-xp-marker is-elevated">↑ XP aumentado</span>'+
  '<small>Os contornos indicam custos raciais, não Graus extras.</small></div>';
}
// SRD v0.61: atributo favorecido da origem começa no Grau 1 (custo zero).
// Atribuições raciais automáticas são distinguidas dos graus comprados manualmente.
function racialStartingAttributes(race){
 race=costOrigin({race});
 if(race==="lucker_sangue")return ["vigor","agilidade"];
 if(race==="lucker_puro")return ["inteligencia","destreza"];
 if(race==="runa_espinhos")return ["vigor","forca"];
 return [];
}
function applyRacialStartingAttributes(s){
 // Graus comprados ou registrados permanecem; a origem só altera o custo.
 s.racialInitialAttributes=[];
 return s;
}
function isRacialGradeOne(group,key,s=state){return false;}
function raceChoicesComplete(s=state){
 return !s.pendingMixedRace&&(s.race!=="runa_espinhos"||RUNE_ELEMENTS.some(([id])=>id===s.runeElements?.[0]));
}
function raceCaution(s=state){return "";} // Nenhum multiplicador racial pendente na v0.56.

const CREATE_BUDGET={attr:15,training:15,skills:15,total:15}; // DEFINIDO PARA PLAYTEST (21/11/2026): 15 XP globais; após compras mínimas 1+2 XP, saldo livre.
const XP_LEVEL_REFERENCE=[0,15,28,37,46,56,66,77,88,100,112,125,138,152,166,181,196,212,228,245,260]; // DEFINIDO PARA O PLAYTEST (21/11/2026): 15 XP no nível 1 e teto acumulado 260 XP no nível 20; demais níveis preservados.
function initialXP(s=state){return CREATE_BUDGET.total;}
function maxEarnedXP(s=state){return XP_LEVEL_REFERENCE[20]-initialXP(s);} // Preserva teto 260.
// Todas as especializações Avançadas de Conhecimentos e Práticas exigem Grau 3
// na respectiva fonte e custam 1 XP; outras exigências históricas permanecem.
const ADVANCED_SOURCE_DEFS=[{"id":"disciplina-avancada","group":"practice","key":"armas_conjuracao","label":"Disciplina"},{"id":"furtividade-avancada","group":"practice","key":"furtividade","label":"Furtividade"},{"id":"medicina-avancada","group":"know","key":"medicina","label":"Medicina"},{"id":"protecao-avancada","name":"Proteção Avançada","group":"know","key":"protecao","label":"Proteção","ref":"k:protecao:3"},{"id":"astronomia-avancada","name":"Astronomia Avançada","group":"know","key":"astronomia","label":"Astronomia","ref":"k:astronomia:3"},{"id":"alquimia-avancada","name":"Alquimia Avançada","group":"know","key":"alquimia","label":"Alquimia","ref":"k:alquimia:3"},{"id":"engenharia-avancada","name":"Engenharia Avançada","group":"know","key":"engenharia","label":"Engenharia","ref":"k:engenharia:3"},{"id":"erudicao-avancada","name":"Erudição Avançada","group":"know","key":"erudicao","label":"Erudição","ref":"k:erudicao:3"},{"id":"atletismo-avancado","name":"Atletismo Avançado","group":"practice","key":"atletismo","label":"Atletismo","ref":"p:atletismo:3"},{"id":"artesao-avancado","name":"Artesão Avançado","group":"practice","key":"artesao","label":"Artesão","ref":"p:artesao:3"},{"id":"apresentacao-avancada","name":"Apresentação Avançada","group":"practice","key":"apresentacao","label":"Apresentação","ref":"p:apresentacao:3"},{"id":"coleta-avancada","name":"Coleta Avançada","group":"practice","key":"coleta","label":"Coleta","ref":"p:coleta:3"}];
const MELEE_MASTERY_IDS=["maestria-punhos","maestria-adagas","maestria-espadas","maestria-martelos","maestria-machados","maestria-hastes","maestria-cajados","maestria-chicotes"];
const WEIGHT_SKILL_IDS=["armas-leves","armas-medias","armas-pesadas"];
const WEAPON_MASTERY_TYPES=Object.freeze([
 {id:"maestria-adagas",name:"Especialização em Adagas e Facas",family:"adagas",activationReq:"Armas Leves/Médias/Pesadas conforme peso"},
 {id:"maestria-espadas",name:"Especialização em Espadas",family:"espadas",activationReq:"Armas Leves/Médias/Pesadas conforme peso"},
 {id:"maestria-machados",name:"Especialização em Machados",family:"machados",activationReq:"Armas Leves/Médias/Pesadas conforme peso"},
 {id:"maestria-hastes",name:"Especialização em Lanças e Hastes",family:"hastes",activationReq:"Armas Leves/Médias/Pesadas conforme peso"},
 {id:"maestria-cajados",name:"Especialização em Bastões",family:"cajados",activationReq:"Armas Leves/Médias/Pesadas conforme peso"},
 {id:"maestria-chicotes",name:"Especialização em Chicotes",family:"chicotes",activationReq:"Perícia em Armas do peso do chicote"},
 {id:"maestria-arcos",name:"Especialização em Arcos",family:"arcos",activationReq:"Perícia em Armas de Longo Alcance"},
 {id:"maestria-bestas",name:"Especialização em Bestas",family:"bestas",activationReq:"Perícia em Armas de Longo Alcance"},
 {id:"maestria-arremessos",name:"Especialização em Arremesso de Armas",family:"arremessos",activationReq:"Perícia em Arremesso e Perícia de Armas do peso"},
 {id:"maestria-punhos",name:"Especialização em Soqueiras",family:"punhos",activationReq:"Pugilismo e Perícia em Armas do peso da soqueira"},
 {id:"maestria-longo-alcance",name:"Especialização em Fundas e Zarabatanas",family:"longo-alcance",activationReq:"Perícia em Armas de Longo Alcance"},
 {id:"maestria-armas-fogo",name:"Fuzileiro",family:"fogo",activationReq:"Perícia em Armas de Fogo"},
]);
const APPROVED_WEAPON_MASTERY_PURCHASE=Object.freeze({
 "maestria-hastes":"Força 2 + Agilidade 1 + Destreza 1",
 "maestria-espadas":"Força 2 + Destreza 2",
 "maestria-adagas":"Agilidade 2 + Destreza 2",
 "maestria-machados":"Força 2 + Destreza 1",
 "maestria-cajados":"Destreza 2",
 "maestria-chicotes":"Destreza 3 + Agilidade 1",
 "maestria-punhos":"Força 1 + Agilidade 1 + Destreza 1 + Vigor 1",
 "maestria-arcos":"Destreza 4 + Força 2 + Perícia em Armas de Longo Alcance",
 "maestria-bestas":"Força 1 + Destreza 2 + Perícia em Armas de Longo Alcance",
 "maestria-longo-alcance":"Inteligência 1 + Destreza 2 + Agilidade 1 + Perícia em Armas de Longo Alcance"
});
const SKILLS=[
 ["dominio-psiquico","Domínio Psíquico","Passiva racial exclusiva dos Luckers Puros, concedida por 0 XP. Reduz em 1 turno a preparação de conjurações exclusivamente de Psique, até o mínimo de zero (imediata). Não dispensa os requisitos da magia nem altera custos de Coragem ou cargas.",0],
 ["explosao-runica","Explosão Rúnica","Ativa racial gratuita. Pague 2 Coragens ao declarar; invista toda a Coragem restante de uma vez para amplificar a conjuração, mesmo além do teto de 5 por turno, respeitando os limites de dados. Focos aceleram conforme as regras normais. Ignore Desvantagens externas, exceto as do estado de Vida. Raio mínimo 5 m centrado no conjurador, ampliável pela magia. DE acumulada progressiva, principal prioritário, cada formação contada uma vez. Dano integral dos Êxitos e metade do Temor válido em todos os atingidos e no conjurador (sem comparar a própria DE). Proteções e Vida resolvidas individualmente; se não instantânea, alvos podem Antecipar com escudos. Resolução manual.",0],
 ["saque-rapido","Saque Rápido","Passiva: sacar do acesso rápido custa 1 Antecipar para evitar −1E; sem Antecipar, −1E. Sacar do inventário impõe −1E com a Perícia, em vez de Desvantagem Extrema (−2E). A carga física permanece.",1],
 ["dueto-improvisado","Dueto Improvisado","PROPOSTO: transferir 1A musical ao parceiro de dueto sem duplicar símbolo. XP de compra PENDENTE.",null],
 ["contratempo","Contratempo","PROPOSTO: interferir na seleção de dados mantidos pelo inimigo; custos e procedimento pendentes. XP de compra PENDENTE.",null],
 ["solo-provocador","Solo Provocador","PROPOSTO: usar Apresentação e Influência para chamar atenção, sem controle mental automático. XP de compra PENDENTE.",null],
 ["cancoes-sustentadas","Canções Sustentadas","PROPOSTO: uma composição musical ativa por Bardo; duração, interrupção e ação pendentes. XP de compra PENDENTE.",null],
 ["pericia-em-instrumentos","Perícia em Instrumentos","Meio instrumental para habilidades do Bardo. Efeitos próprios e XP pendentes.",null],
 ["maestria-em-apresentacao","Maestria em Apresentação","EXPERIMENTAL — Perícia ÚNICA do Bardo. Requer Apresentação 4, Influência 4, Destreza 4, Apresentação Avançada e Perícia em Instrumentos. Gera até 3A musicais totais de apoio, distribuídos conforme a DE de cada aliado. Repertório interno: Inspiração 3A→1 Coragem, Ressonância Arcana 3A→1 carga de foco, Acorde de Proteção 1A→anula 1P, Acorde Triunfal 2A→1E, passagem de protagonismo, Ritmo Acelerado e Harmonia Musical. Desarmonia após falha com Pavor. Melodia Psíquica é opção condicional com Disciplina 4 + Domínio Mágico e instrumento para até dois alvos; procedimentos de alvos pendentes. Custo de aquisição XP PENDENTE.",null],
 ["voz-encantadora","Voz Encantadora","EXPERIMENTAL: Influência 4 + Apresentação 4 + Vigor 3. Voz substitui instrumento para apresentações comuns, sem substituir instrumentos específicos da Melodia Psíquica. XP pendente.",null],
 ["ritmo-de-batalha","Ritmo de Batalha","EXPERIMENTAL: apoiar na mesma rodada de ataque ou conjuração. Não habilita duas Práticas na mesma pilha nem ação extra. Procedimento e XP pendentes.",null],
 ["inspiracao","Inspiração","EXPERIMENTAL: 3A musicais para recuperar 1 Coragem de um aliado, sem ultrapassar seu teto. XP pendente.",null],
 ["ressonancia-arcana","Ressonância Arcana","EXPERIMENTAL: 3A musicais para recuperar 1 carga de foco de aliado, sem ultrapassar sua capacidade. XP pendente.",null],
 ["acorde-de-protecao","Acorde de Proteção","EXPERIMENTAL: 1A musical para anular 1 Pavor mantido de aliado antes de encerrar sua rolagem. XP pendente.",null],
 ["acorde-triunfal","Acorde Triunfal","EXPERIMENTAL: 2A musicais para conceder 1E a aliado elegível, sem duplicação. XP pendente.",null],
 ["compasso-adiantado","Compasso Adiantado","EXPERIMENTAL: 1A musical para favorecer protagonismo de aliado, sem turno extra; procedimento pendente.",null],
 ["ritmo-acelerado","Ritmo Acelerado","EXPERIMENTAL: distribuir 3A totais entre até três aliados, máximo de 1A cada. XP pendente.",null],
 ["harmonia-musical","Harmonia Musical","EXPERIMENTAL: neutraliza Vantagem/Desvantagem comuns em área 16x16 m, inclui inimigos. Duração e XP pendentes.",null],
 ["piada-infame","Piada Infame","PROPOSTO: rerrolar um dado de inimigo; novo resultado vale mesmo se melhor. Custos e procedimento pendentes.",null],
 ["elevacao-harmonica","Elevação Harmônica","PROPOSTO: elevar um passo de um dado por aliado, sem d20. Custos e procedimento pendentes.",null],
 ["acao-em-conjunto-musical","Ação em Conjunto","EXPERIMENTAL: proposta Apresentação + Disciplina + Influência com +1E e +1A, mas combinar duas Práticas ainda não autorizado.",null],
 ["presenca-de-palco","Presença de Palco","EXPERIMENTAL: proposta +1E em apresentações; condições e compra XP pendentes.",null],
 ["melodia-psiquica","Melodia Psíquica","EXPERIMENTAL: Disciplina 4 + Domínio Mágico. Instrumento canaliza efeitos de armas OU psíquicos em até 2 alvos; não duplica dados/dano nem concede perícias. XP e procedimentos pendentes.",null],
 [
  "maos-leves","Mãos Leves","1 XP. Requisitos: Furtividade 3 + Disciplina 3 + Proteção 2. Em combate, remove itens de inventário inimigo (armas, escudos ou armaduras), rolando Disciplina + Furtividade. DE = DE inimiga + Grau do item + peso, somente se equipado. Ex.: DE 3 + item G1 equipado Leve = DE 5; Médio = DE 6. A combinação de duas Práticas é exceção específica desta Perícia e não é habilitada genericamente.",1
 ],
 [
  "pericia-armadilha","Perícia em Armadilha","1 XP. Requisitos: Artesão 1 + Disciplina 1 + Engenharia 1 + Destreza 1 + Inteligência 1 + Proteção 2 + Furtividade 1. Concede Vantagem ao armar ou desarmar armadilhas; os testes utilizam Proteção. Vantagem segue a regra geral de +1A e não concede dado extra.",1
 ],
 [
  "golpe-furtivo","Golpe Furtivo","1 XP. Requisitos: Disciplina 2 + Furtividade 2. Ao atacar furtivamente, adiciona mais um dado da arma à pilha, respeitando o limite geral de dados e a habilitação da arma. Não adiciona dado ao ataque que não seja furtivo nem converte dado em dano automático.",1
 ],
 [
  "bioetica","Bioética","1 XP. Requisitos: Alquimia 3 + Inteligência 3 + Destreza 3 + Perícia em Sangue + Domínio Mágico + outra Perícia Elemental + Domar Criatura Média. Permite criar homúnculos: criaturas elementais de carne formadas pela mistura do DNA de duas outras criaturas. Destreza 3 confirmada. O homúnculo usa ficha própria, separada da ficha do criador, com XP próprio igual ao XP total atual do criador, seguindo as regras e tabelas de Atributos das criaturas domadas conforme porte. A criação exige sangue e tecidos vivos. Porte e quantidades de materiais permanecem pendentes.",1
 ],
 [
  "pesquisa-avancada-pocoes","Pesquisa Avançada em Poções","1 XP. Requisitos: Alquimia 3 + Extração Elemental + Artesão 3 + Destreza 2. Concede +1 Êxito (E) aos testes de criação de poções e habilita a criação de poções elementais. Receitas, custo de materiais, graus e efeitos específicos não foram definidos.",1
 ],
 [
  "corpo-fechado","Corpo Fechado","1 XP. Requisitos: Vigor 4 + Artista Marcial. Gasta 1 Coragem para não sofrer efeitos nem dano de golpes de armas físicas em sua Vitalidade por 1 rodada. Não protege automaticamente Integridade da armadura nem concede imunidade a magia; resolução do tempo de rodada pelo Narrador.",1
 ],
 [
  "invocar-esfera-espiritual","Invocar Esfera Espiritual","1 XP. Requisitos: Especialização em Disciplina + Destreza 4 + Inteligência 3 + Vigor 3 + Domínio Mágico. Cada esfera disponível eleva temporariamente os dados de Força em 1 Grau; 1 Coragem por esfera, até 5 criações por rodada e 5 armazenadas. Asura: golpe corpo a corpo com Disciplina e Força elevada, consome todas as esferas e eleva automaticamente a retenção em 1 dado, sem custo de Coragem (máximo 4). Dano neutro, sem d20 automático.",1
 ],
 [
  "absorver-esferas","Absorver Esferas","1 XP. Consome todas as esferas, recupera 1 Coragem por esfera até o teto; perde toda elevação espiritual.",1
 ],
 [
  "impacto-psiquico","Impacto Psíquico","1 XP. 1 Coragem; golpe psíquico com efeitos de armas, combinável com Disparo de Esferas Espirituais.",1
 ],
 [
  "disparo-esferas-espirituais","Disparo de Esferas Espirituais","1 XP. Golpe físico de longo alcance, como Asura: utiliza Força elevada, consome todas as esferas e eleva automaticamente a retenção em 1 dado, sem custo de Coragem (máximo 4). Pode aplicar Artista Marcial e combinar Impacto Psíquico, respeitando habilitações e custos próprios. Alcance numérico em revisão.",1
 ],
 [
  "dilema","Dilema","1 XP. Requisitos: Vigor 4 + Artista Marcial. Desafia um inimigo para pacto de combate que impede ambos de se moverem até que um dos dois fique inconsciente. Procedimentos de resistência, interrupção, distância e condição em caso de fuga não foram especificados.",1
 ],
 [
  "passo-etereo","Passo Etéreo","1 XP. 1 esfera; até 8 m em linha reta em qualquer direção, ignorando esquiva de DE.",1
 ],
 ...WEAPON_MASTERY_TYPES.map(({id,name,family,activationReq})=>[
  id,name,
  family==="fogo"?"Fuzileiro: eleva o primeiro dado em mais um Grau com habilitação correspondente; gratuidade de características próprias da arma, nunca de efeitos de impacto da munição.": (family==="fogo"?"0 XP; exclusiva de Humanos e concedida pela origem. ":APPROVED_WEAPON_MASTERY_PURCHASE[id]?"1 XP. Requisitos de compra: "+APPROVED_WEAPON_MASTERY_PURCHASE[id]+(MELEE_MASTERY_IDS.includes(id)?" + uma Perícia em Armas Leves, Médias ou Pesadas":"")+". ":"1 XP. Requisitos de compra ainda PENDENTES. ")+"Especialização passiva por família de arma, sem custo próprio de ativação: no acerto comum, uma característica da arma é gratuita. Para tentar uma segunda, declare e pague 1 Coragem antes de rolar; no crítico com acerto, a recuperação normal do crítico compensa esse custo, deixando duas características diferentes gratuitas no saldo. Uma terceira diferente exige mais 1 Coragem declarada antecipadamente, quando a arma permitir; falha não devolve gastos e a recuperação do crítico ocorre somente uma vez. Exige "+activationReq+" para usar, arma com características habilitadas e acerto na DE. Não concede a Perícia em Armas automaticamente.",
  family==="fogo"?0:1
 ]),
 [
  "combate",
  "Combate",
  "+1A em combate pertinente.",
  1
 ],
 [
  "armas",
  "Armas 1",
  "Habilita uma categoria de arma, inclusive Punhos.",
  2
 ],
 [
  "montar",
  "Montar Animal",
  "2 XP. Requer Influência 2. Nos testes com montaria concede Vantagem, não +1A. Vantagem e Antecipar são benefícios distintos.",
  2
 ],
 [
  "pericia-montaria",
  "Perícia em Montaria",
  "Requisitos: Influência 1 + Destreza 2. Concede +1A (um símbolo Antecipar) nos testes com montaria, não Vantagem nem dado extra. Custo de XP PENDENTE; compra bloqueada até decisão autoral.",
  null
 ],
 [
  "montaria-epica",
  "Montaria Épica",
  "PROPOSTO / PENDENTE: Cavalaria para montarias gigantes, aladas ou exóticas. Requisitos, custo de XP e efeitos ainda não definidos; não concede montaria, voo ou bônus automaticamente.",
  null
 ],
 [
  "provocacao-sofisticada",
  "Provocação Planejada",
  "Influência 2; 1 XP. Durante a provocação, elimina a Vantagem do inimigo ao atacar você e concede +1A ao atacar o alvo provocado. Renove com sucesso a cada rodada para manter o efeito; o bônus não acumula.",
  1
 ],
 [
  "criar-item-foco-magia",
  "Domínio Mágico",
  "1 XP. Disciplina 1 + Inteligência 1. Habilita conjuração e domínio de Psique. Concede 1 Mana Primordial (2 Mana Primordial para Lucker Puro); Inteligência base G6 acrescenta 1 à capacidade. Recupere 1 Mana consumida por turno próprio. Consulte os níveis de Psique e as regras de composição no verbete.",
  1
 ],
 ["recuperacao-elemental","Recuperação Elemental","1 XP; Domínio Mágico + Disciplina 2 + Inteligência 2. Durante uma conjuração, gaste 1 Coragem para recuperar uma Mana consumida de cada foco compatível. Não recupera Mana ocupada, consumida naquela ação ou de foco quebrado; Pedra da Alma não recebe recarga por este método. Resolução manual.",1],
 ["magus","Magus","1 XP; Elementalista + Disciplina 6 + Inteligência 6 + Destreza 6 + Vigor 6 + Artesão 6. Ativação: 1 Coragem. Combine até quatro elementos distintos que domine na mesma conjuração; some seus níveis e siga a preparação, a Mana e os limites gerais de conjuração.",1],
 [
  "escudo-arcano",
  "Escudo Arcano",
  "Requisitos Inteligência 2, Vigor 1, Domínio Mágico. Ativação 1 Coragem. Escudo pessoal, parede de 3 m ou círculo 3×3 m, por 1 rodada. Teste Disciplina com Atributo (terceira fonte com Especialização em Disciplina); E+P definem DE e Integridade simbólica. E cancela E ou 2P; P cancela P, 2P cancelam E. Mais 1 Coragem amplia 3 m ou a área. Imunidade ao elemento inserido, exceto Sagrado imune a Trevas e Trevas a Sagrado; juntá-los anula vantagens elementais. Com Improviso e Perícia do elemento troca o tipo; com Maestria ativada na conjuração, ataques e atravessamentos disparam efeitos especiais durante a duração. Corpo a corpo de dentro ignora defesa. Escudo pessoal ou circular protege de todas as direções; parede linear apenas segundo sua geometria. Levantar Escudo físico é ação com rolagem de Disciplina, E+P válidos mantidos para Integridade extra; só defende o primeiro ataque frontal e abaixa após resolvê-lo, mesmo que erre; excedente vai para armadura e depois Vida. A aplicação automática do bloqueio físico ainda não foi implementada.",
  1
 ],
 [
  "conjuracao-equilibrada",
  "Conjuração Refinada",
  "1 XP · Disciplina 2 + Domínio Mágico + Inteligência 2 + Destreza 2. Destinada a aumentar a distância de disparos e efeitos mágicos. PENDENTE: alcance adicional, custo e procedimento até a reescrita pelo autor. NÃO altera peso/dados automaticamente. ID de compra preservado.",
  1
 ],
 [
  "improviso",
  "Extração Elemental",
  "Requisitos Disciplina 1, Inteligência 1 e Destreza 1, sem Domínio Mágico. Passiva: +1A em Disciplina e Conjuração, adicionando um elemento realmente presente na cena para vantagens elementais e dano de impacto, sem ativar sua propriedade especial. Acumula com Elementalista.",
  1
 ],
 [
  "cancelar-magia",
  "Cancelar Magia",
  "1 XP. Requer Domínio Mágico, Extração Elemental, Inteligência 4, Agilidade 4 e Destreza 4. Ao perceber magia em conjuração até 8 m cuja rolagem manteve Pavor, pode gastar 1 Coragem para tentar cancelá-la; o resultado de cancelamento deve IGUALAR OU SUPERAR (≥) a DE da magia lançada, considerando todos os valores mantidos conforme a declaração do Narrador. Empate cancela a magia. Exige possuir a Perícia do elemento que pretende cancelar. Sem resolução automática do lançamento inimigo.",
  1
 ],
 [
  "desencantar",
  "Desencantar",
  "1 XP. Requer Cancelar Magia. Remove elementos ou imunidades até 8 m. Pode remover elementos ou imunidades a até 8 m (inclusive em alvos encantados), exceto o elemento natural constituinte de criatura realmente feita daquele elemento. Custo, teste e duração pendentes; não destruir automaticamente objeto ou criatura.",
  1
 ],
 [
  "espelho-magico",
  "Espelho Mágico",
  "1 XP. Requer Cancelar Magia. Passivo: permite refletir contra o conjurador a parcela do dano mágico causada pelos Pavor(es) mantidos por ele na rolagem. Reflete a parcela mágica de dano de Pavor calculada ANTES de a armadura do alvo absorver ou anular o dano; mesmo quando a armadura bloqueia tudo. Não reflete ataques físicos nem Pavor que não causaria dano antes da proteção. Proteção do conjurador e cumulação com Escudo Refletor pendentes.",
  1
 ],
 [
  "encantar-com-elemento",
  "Encantar com Elemento",
  "1 XP. Requisitos: uma Perícia Elemental adquirida + Domínio Mágico. Armaduras ou escudos: 1 Coragem para resistência ao elemento habilitado; dano do elemento resistido é 0,5 por Êxito de ataque, Pavor causa 0 dano (não elimina riscos). Armas: tornam-se temporariamente do elemento escolhido. Duração igual para arma, armadura e escudo: E-P, somente com E-P>0. Unidade temporal, DE/fontes e custo específico de arma pendentes; sem efeitos extras ou automação.",
  1
 ],
 [
  "mestre",
  "Elementalista",
  "1 XP; Disciplina 3 + Inteligência 3 + Destreza 3 + Domínio Mágico + Extração Elemental + uma Perícia elemental. Concede um espaço adicional de elemento ativo e combina dois elementos distintos; repetição de propriedades de um elemento não exige Elementalista por si. Nível final = soma dos componentes; preparação = nível final − 1, elevação = nível final. Resolução específica em revisão; consulte o verbete.",
  1
 ],
 [
  "fogo",
  "Perícia em Elemento Fogo",
  "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Queimar: alvo único; Nv. 2 Incendiar: 3 × 3 m; Nv. 3 Incinerar: dano ampliado à Integridade, 3 × 3 m; Nv. 4 Derreter: propriedade destrutiva superior, 3 × 3 m. Resolução específica em revisão; consulte o verbete.",
  1
 ],
 [
  "agua",
  "Perícia em Elemento Água",
  "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 dano convencional; Nv. 2 Congelar ou Descongelar; Nv. 3 Cortar ou Derrubar; Nv. 4 Perfurar. Resolução específica em revisão; consulte o verbete.",
  1
 ],
 [
  "vento",
  "Perícia em Elemento Ar",
  "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Disparo de Vácuo: empurrar ou puxar 4 m; Nv. 2 Elevação: corpo Médio até 4 m; Nv. 3 duas rajadas ou controle direcional; Nv. 4 Tornado: movimento circular e vácuo, empurrar ou puxar 8 m. Resolução específica em revisão; consulte o verbete.",
  1
 ],
 [
  "terra",
  "Perícia em Elemento Terra",
  "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Manipulação Sísmica; 2 Prender, Derrubar, Cravar, Deslocar, Ruptura ou Moldar; 3 Sentido Sísmico.",
  1
 ],
 [
  "sagrado",
  "Perícia em Elemento Sagrado",
  "2 XP; Disciplina 2 + Inteligência 2. Nv. 1 Apaziguar Temor; 2 Conversão Sagrada; 3 Bênção (Influência; 1 Coragem; elevação só nas rolagens e recuperação de Coragem).",
  2
 ],
 [
  "veneno",
  "Perícia em Elemento Veneno",
  "2 XP; Disciplina 2 + Inteligência 2 + Alquimia 2 + Medicina 2. Nv. 1 Manipular Veneno; Nv. 2 Modificar Veneno. Conserve Envenenamento-base quando aplicável. Resolução específica em revisão; consulte o verbete.",
  2
 ],
 [
  "sangue",
  "Perícia em Elemento Sangue",
  "2 XP; Disciplina 2 + Inteligência 2. Hemomancia passiva: marcas em Mana Primordial ou elemental. Nv. 1 Seta de Sangue; 2 Explosão de Coágulos; 3 Hemorragia Traumática; 4 Fio de Sangue (Influência).",
  2
 ],
 [
  "trevas",
  "Perícia em Elemento Trevas",
  "3 XP; Disciplina 2 + Inteligência 2. Nv. 1 Penumbra; 2 Assombrar; 3 Amplificação Sinistra; 4 Divisão das Sombras; 5 Aflição (Influência). Ocultação exige Furtividade mágica. Dano normal nos acertos ofensivos.",
  3
 ],
 [
  "armas-leves",
  "Perícia em Armas Leves",
  "Disciplina 1; 2 XP. Antes de rolar um ataque com arma Leve, gaste 1 Coragem para tentar ativar UMA característica própria; o gasto é mantido mesmo na falha e o efeito só ocorre no acerto. Em crítico com acerto, o personagem recupera 1 Coragem já paga, usando a recuperação normal do crítico (sem bônus duplicado); assim, essa característica fica gratuita no saldo final. Outra característica distinta, quando permitida, exige Coragem declarada antes da rolagem. Ignora somente −1A da Desvantagem natural de peso contra armadura Pesada/Muito Pesada; demais penalidades permanecem.",
  2
 ],
 [
  "armas-medias",
  "Perícia em Armas Médias",
  "Disciplina 1 + Força 1; 2 XP. Antes de rolar um ataque com arma Média, gaste 1 Coragem para tentar ativar UMA característica própria; o gasto é mantido mesmo na falha e o efeito só ocorre no acerto. Em crítico com acerto, o personagem recupera 1 Coragem já paga, usando a recuperação normal do crítico (sem bônus duplicado); assim, essa característica fica gratuita no saldo final. Outra característica distinta, quando permitida, exige Coragem declarada antes da rolagem. Ignora somente −1A da Desvantagem natural de peso contra armadura Média; demais penalidades permanecem.",
  2
 ],
 [
  "armas-pesadas",
  "Perícia em Armas Pesadas",
  "Disciplina 2 + Força 2; 2 XP. Antes de rolar um ataque com arma Pesada, gaste 1 Coragem para tentar ativar UMA característica própria; o gasto é mantido mesmo na falha e o efeito só ocorre no acerto. Em crítico com acerto, o personagem recupera 1 Coragem já paga, usando a recuperação normal do crítico (sem bônus duplicado); assim, essa característica fica gratuita no saldo final. Outra característica distinta, quando permitida, exige Coragem declarada antes da rolagem. Ignora somente −1A da Desvantagem natural de peso contra armadura Leve/Muito Leve; demais penalidades permanecem.",
  2
 ],
 [
  "disciplina-avancada",
  "Especialização em Disciplina",
  "Perícia passiva — sem custo de ativação. Disciplina 3; ao realizar uma ação com Disciplina como fonte principal, pode acrescentar mais 1 Atributo, Conhecimento ou Prática pertinente. Na rolagem, selecione a fonte e confirme a pertinência; respeite o limite de dados.",
  1
 ],
 [
  "concentracao-refinada",
  "Concentração Refinada",
  "1 XP. Requisito: Disciplina 2. Ao usar a mecânica Antecipação para guardar 1A de uma rolagem com Disciplina para a próxima rolagem, o A reservado converte-se em 1E e você recebe a condição Vantagem. Não pode usar Concentração Refinada com inimigo a 8 m ou menos. O 1A é convertido em 1E guardado ao se concentrar; o 1E e a Vantagem duram até uso, próxima ação ou descanso longo. A compra é automatizada; a reserva ainda é anotada manualmente.",
  1
 ],
 [
  "manejo-perfeito",
  "Manejo Perfeito",
  "1 XP. Requer Disciplina Avançada + Destreza 2 + uma Perícia em Armas Leves, Médias ou Pesadas + uma Especialização em arma corpo a corpo. Passiva, apenas para armas corpo a corpo. Ao utilizar a arma correta contra um oponente com Desvantagem natural contra ela, recebe Vantagem Absoluta (+1E); se já estiver em Vantagem Absoluta, aplica Vantagem Extrema (+2E no total).",
  1
 ],
 [
  "golpe-fulminante",
  "Golpe Fulminante",
  "Ativa: 1 Coragem antes de rolar. Eleva temporariamente Disciplina em 1 Grau (até G6), somando a contribuição normal da arma habilitada, se houver; com Pugilismo funciona desarmado. Máximo 9 dados. No acerto, cada Temor mantido não anulado causa 1 dano e mantém a transferência. Arremesso usa Disparo Fulminante. Combina com outras ativações declaradas até 5 Coragens por rolagem.",
  1
 ],
 [
  "espalhar-golpe",
  "Golpe Colossal",
  "Ativa: por cada Coragem declarada antes de rolar, +1E e até 2 alvos adicionais a 3 m do atacante. Para atingir todos, E+P válidos devem alcançar a soma das DE do principal e dos adicionais (cada formação coordenada conta uma vez); se não alcançar a soma completa, acerte progressivamente os adicionais cuja DE acumulada seja alcançada, priorizando o principal. Adicionais atingidos recebem metade do dano de Êxitos arredondada para baixo. Com Golpe Fulminante ativo, recebem também metade do dano de Pavor, arredondada para baixo; sem ele, Pavor só contribui para a DE dos adicionais. Raio fixo; teto de 5 Coragens por rolagem.",
  1
 ],
 [
  "pugilismo",
  "Pugilismo",
  "Combate desarmado: socos de peso Médio por padrão. Por 1 Coragem, altere o peso para Leve ou Pesado antes da rolagem.",
  1
 ],
 [
  "artista-marcial",
  "Artista Marcial",
  "Combate desarmado: 1 Coragem por tentativa de manobra, ou sem custo adicional ao ativar Pugilismo. No acerto, aplica uma manobra: Empurrar, Agarrar, Derrubar ou Desarmar. No acerto crítico, escolha uma manobra gratuitamente mesmo sem declaração prévia; se ativou Pugilismo, a recuperação normal do crítico compensa a Coragem investida, sem devolução duplicada. Limite de uma manobra por ataque. Ao realizar um teste para agarrar um alvo ou objeto, recebe +1 A (Antecipar).",
  1
 ],
 [
  "maestria-escudos",
  "Maestria em Escudos",
  "1 XP. Requisitos: Destreza 2 + Vigor 2 + Força 1 + Proteção 1. Ao usar escudo físico equipado, ganha +1 à DE defensiva (teto 9, sem acumular por vários escudos) e +1 de Integridade material nesse escudo. O ponto adicional não altera Integridade-base nem E+P de Levantar Escudo.",
  1
 ],
 [
  "sacrificio-heroico",
  "Sacrifício Heroico",
  "1 XP. Requer Vigor 4. Permite se colocar à frente de alguém a até 8 m e receber o dano no lugar da pessoa, mesmo sem antecipação do próprio turno. Dano vai à armadura ou Vida do protetor conforme as defesas aplicáveis. Sem custo de Coragem informado; posição e dano exigem confirmação do Narrador.",
  1
 ],
 [
  "escudo-refletor",
  "Escudo Refletor",
  "1 XP. Requer Maestria em Escudos. Com escudo físico equipado, ao receber dano reflete ao inimigo atacante os pontos de dano efetivamente causados por Pavor. Não reflete dano de Êxitos ou Pavor que não causou dano; dano original permanece. Aplicação manual conforme Narrador.",
  1
 ],
 [
  "escudo-bumerangue",
  "Escudo Bumerangue",
  "1 XP. Requisitos: Destreza 2 + Força 3 + Perícia em Arremesso + Maestria em Escudos. Permite ataque com escudo a até 8 m, rolando Disciplina (Armas) + Atributo(s) escolhido(s). Se alcançar a DE, escudo retorna no MESMO TURNO, com ou sem Pavor; se falhar, cai no chão conforme Arremesso de Armas: falha limpa no caminho (1A pode permitir correr e recuperar); com Pavor próximo ao alvo, podendo atingir aliado próximo se alcançar sua DE. Queda em metros: E mantidos + P não anulado + E convertido de 2A. Lançar custa 1 Coragem; no acerto, causa dano físico normal da rolagem (E válidos + piso(P/2), com crítico) e permite características da peça conforme gatilhos e custos normais. Obstáculos e economia de ação permanecem PENDENTES.",
  1
 ],
 [
  "maestria-arremesso-armas",
  "Perícia em Arremesso",
  "Arremessar armas é ação básica e o arremesso ofensivo segue o dano normal à distância. A Perícia habilita objetos e corpos manejáveis, exceto Gigantes, e características de armas com a Perícia do peso exato: 1 Coragem no acerto por efeito, uma característica gratuita no acerto crítico. Alcance de armas/objetos 12/8/4 m; corpos 6/4/2 m conforme armadura; sem armadura Leve, Muito Pesada equivale a Pesada. Não exige Agarrado. Alcance excedente segue a regra comum; resistência adicional apenas diante de perigo. Arma presa exige Cravar; retirada contra DE igual ao Grau. Consulte Deslocamento Forçado e Quedas.",
  1
 ],
 [
  "disparo-elemental",
  "Disparo Elemental",
  "Por 1 Coragem antes de rolar, focalize uma magia em um projétil ou ponto reduzido. A magia afeta um único alvo, mesmo em Graus superiores: perde os efeitos em área e preserva os demais efeitos. Seu alcance mágico aumenta em 8 m. Com uma arma de longo alcance habilitada, exceto arma de fogo, pode combinar Disparo Fulminante e Disparo Violento, pagando suas ativações separadamente e respeitando as condições de cada técnica. Não funciona com projéteis de armas de fogo. A falha não devolve a Coragem.",
  1
 ],
 [
  "disparo-fulminante",
  "Disparo Fulminante",
  "Técnica de arco, besta ou arremesso habilitado, exceto armas de fogo. Por 1 Coragem antes de rolar, eleva temporariamente Disciplina em 1 Grau (até G6), somando a contribuição normal da arma. No acerto, cada Temor não anulado causa 1 dano e mantém a transferência. Respeite 9 dados e 5 Coragens por rolagem.",
  1
 ],
 [
  "disparo-multiplo",
  "Disparo Múltiplo",
  "Por 1 Coragem antes de rolar, receba +1 Êxito e declare até dois alvos adicionais num raio de 3 m do alvo principal. Some as DEs, contando cada formação coordenada uma única vez; acerte progressivamente na ordem declarada, com prioridade ao principal. O principal recebe dano integral; adicionais recebem metade do dano dos Êxitos, arredondada para baixo, e, somente com Disparo Fulminante ativo, metade do dano de Pavor, arredondada para baixo. Cada Coragem adicional concede +1 Êxito e até dois alvos adicionais na mesma área. Consome 3 munições com a primeira Coragem e +2 por Coragem adicional, mesmo na falha. Descarregar Tambor pertence às armas de fogo e está em revisão.",
  1
 ],
 [
  "recuperacao-vigorosa",
  "Recuperação Vigorosa",
  "Vigor 3; passiva: recupera 2 Vida por descanso longo válido somente em Saudável ou Ferido. Não concede bônus em Incapacitado ou Inconsciente, nem substitui tratamento médico. Custo XP PENDENTE.",
  null
 ],
 [
  "recuperacao-movimento",
  "Maestria em Recuperação Vigorosa em Movimento",
  "Recuperação Vigorosa e Vigor 6; cura natural em viagem após 8h sem dano. Custo XP PENDENTE.",
  null
 ],
 [
  "recobrar-coragem",
  "Recobrar Coragem",
  "1 XP. Após descanso curto ou longo e cena narrativa, recupera 2 Coragens. Recuperação anotada manualmente.",
  1
 ],
 [
  "maestria-manejo-duplo",
  "Ambidestria",
  "Duas técnicas compatíveis em uma ação e rolagem, sem ocupar ambas as mãos em uma só técnica. Disciplina + Disciplina + Atributo ou até três fontes pertinentes com Especialização em Disciplina. Ataque, retorno psíquico e escudo podem ser combinados; pague os custos próprios, respeite 9 dados e 5 Coragens. A técnica mais demorada determina a espera; use a elevação pertinente compartilhada, sem duplicar dano. Resolução manual.",
  1
 ],
 [
  "instinto-sobrevivencia",
  "Instinto de Sobrevivência",
  "Vigor 3; antigo efeito de remover −1A em Incapacitado está incompatível com −1E/+1P. Novo efeito PENDENTE, sem aplicar bônus automático.",
  null
 ],
 [
  "criar-veneno",
  "Criar Veneno",
  "Não concede conjuração elemental. Usa materiais venenosos coletados para produzir doses não diluídas. 1 dose ingerida = 1 acúmulo. Só UMA dose em cada arma; para aplicar por golpe, o alvo deve estar em Sangramento (estado que ignora armadura, sem causar dano à Vida). Aplicação por magia de Sangue foi autorizada conceitualmente, mas entrega, custos e habilitações permanecem pendentes. Duas adagas envenenadas usadas com Manejo Duplo podem aplicar 2 acúmulos se os efeitos de ambas forem ativados, um de cada arma. Veneno usa VIDA ATUAL: a partir de 2/3 da Vida atual o alvo fica Ferido; ao atingir total de Vida atual em acúmulos, fica Incapacitado. Fica INCONSCIENTE caso esteja Envenenado com exatamente 2 de Vida atual OU ao atingir 12 acúmulos ativos, independentemente da Vida. Cada acúmulo dura 2 rodadas individualmente. Amplificar Veneno será futura Perícia PENDENTE. Graus 2/3 exigem combinação elemental (sem tornar a alquimia magia).",
  1
 ],
 [
  "criar-antidoto",
  "Criar Antídoto",
  "Criado de materiais venenosos coletados. Cada Antídoto criado vale uma dose; remove um acúmulo ao ser ingerido ou aplicado em alvo em Sangramento. Remover dois acúmulos exige duas doses não diluídas; diluição não multiplica eficácia. Pode ser enviado por Transfusão quando seus requisitos forem atendidos; aquisição de Transfusão ainda pendente.",
  1
 ],
 [
  "transfusao",
  "Transfusão",
  "Perícia separada de Elemento Sangue, compra e requisitos próprios ainda pendentes. Pode agir em combate se conjurador e alvo estiverem em Sangramento: transfere 1 Vida própria, recuperando 1 Vida do beneficiário. Pode levar Antídoto à distância ao custo de 1 Vida e das doses usadas, sem duplicação. Não gera Vida adicional.",
  null
 ],
 [
  "transfusao-sanguinaria",
  "Transfusão Sanguinária (exclusiva Lucker de Sangue)",
  "Exclusiva de Lucker de Sangue; concedida automaticamente por 0 XP. Habilidade inata; não exige Transfusão, Elemento Sangue ou Domínio Mágico. Conjuração ATIVA: a cada 3 marcas disponíveis de sangue derramado de inimigos registra recuperação de 1 Vida (até o máximo), após resolver a técnica com o Narrador. Cada 1 Vida efetivamente perdida pelo inimigo gera 1 marca; Sangramento sem dano e dano à Integridade não geram marcas. Não existe reserva extraída separada. As mesmas marcas não podem ser gastas em outra magia e depois na Transfusão. Procedimento, duração, alcance e ativação ainda pendentes.",
  0
 ],
 [
  "armas-longo-alcance",
  "Perícia em Armas de Longo Alcance",
  "Benefício passivo. Ao atacar com uma arma de longo alcance, ignore sua Desvantagem natural de peso, mantendo as Vantagens. Não há custo de ativação para este benefício. Benefício ativo. Antes de rolar, declare o projétil compatível que será disparado (flecha ou virote) e gaste 1 Coragem para tentar ativar a característica que ele possui. O efeito só acontece se acertar; a falha não devolve a Coragem. Zarabatana. Com dardo envenenado, declare Envenenar por 1 Coragem antes de rolar. No acerto, aplica 1 acúmulo de Envenenamento por 2 rodadas, sem Sangramento prévio e sem dano à Vida ou à armadura, inclusive no crítico.",
  2
 ],
 [
  "disparo-violento",
  "Disparo Violento",
  "Perícia ativa. Antes de rolar, gaste 1 Coragem; ao acertar, derrube o adversário e empurre-o 4 m. Use com arcos longos, bestas de duas mãos (incluindo bestas pesadas), fundas ou armas médias e pesadas arremessadas com a Perícia em Arremesso. Não se aplica a zarabatanas. A falha não devolve a Coragem; o crítico não dispensa a ativação.",
  1
 ],
 [
  "disparo-tatico",
  "Disparo Tático",
  "Perícia ativa de ataque à distância, incluindo armas de fogo e arremessos habilitados. Requisitos: Disparo Fulminante + Olhos de Águia + Especialização em Disciplina + (Perícia em Armas de Fogo OU Perícia em Armas de Longo Alcance OU Perícia em Arremesso de Armas). Ativação: 1 Coragem antes de rolar. Ao causar dano efetivo à Vida, reduza em 1 Grau todas as Práticas do adversário para cada ponto de Vida perdido. Nenhuma Prática pode ser reduzida abaixo do Grau 0 (1d6). Após tratamento com Medicina, cada ponto de Vida efetivamente recuperado restaura simultaneamente 1 Grau perdido de todas as Práticas, até os respectivos Graus adquiridos. Sem tratamento médico, a recuperação de Vida não restaura os Graus debilitados. Não concede dano adicional nem ignora proteções.",
  1
 ],
 ["golpe-traumatico","Golpe Traumático","Perícia ativa de corpo a corpo. Requisitos: Golpe Fulminante + Manejo Perfeito + Especialização em Disciplina + Força 4. Ativação: 1 Coragem antes de rolar. Ao causar dano efetivo à Vida, reduza em 1 Grau todas as Práticas do adversário para cada ponto de Vida perdido. Nenhuma Prática pode ser reduzida abaixo do Grau 0 (1d6). Após tratamento com Medicina, cada ponto de Vida efetivamente recuperado restaura simultaneamente 1 Grau perdido de todas as Práticas, até os respectivos Graus adquiridos. Sem tratamento médico, a recuperação de Vida não restaura os Graus debilitados. Não concede dano adicional nem ignora proteções.",1
 ],
 [
  "armas-fogo",
  "Perícia em Armas de Fogo",
  "Complete Disciplina + Atributo com a reserva de munição até 9 dados; dados de munição excedentes podem substituir dados inferiores do Atributo, nunca Disciplina. Sem Manejo Duplo, sem exceder um d20 ou alterar retenção. Eleve o primeiro dado em 1 Grau. Gaste 1 Coragem antes de rolar por efeito de impacto da munição. Sem habilitação, apenas um dado de munição reduzido em dois Graus. Armas pesadas exigem habilitação específica.",
   3
  ],
  ["armas-fogo-pesadas","Especialização em Armas de Fogo","Habilita armas de fogo pesadas, incluindo o Fuzil. Para o manejo pleno, exige também Perícia em Armas de Fogo; a reserva preenche a pilha até 9 dados e substitui dados inferiores de Atributo, nunca Disciplina. Os impactos da munição custam 1 Coragem.",1],
 [
  "olhos-de-aguia",
  "Olhos de Águia",
  "1 XP. Destreza 3 + Disciplina 3 + (Perícia em Armas de Longo Alcance OU Perícia em Armas de Fogo). Aumenta em 8 m o alcance efetivo de armas à distância e armas de fogo habilitadas, sem alterar alcance de arremessos comuns ou magia. Benefício passivo, sem custo adicional de ativação.",
  1
 ],
 [
  "golpe-baixo",
  "Golpe Baixo",
  "Técnica somática: chutar ponto vulnerável, jogar terra nos olhos e outros golpes desleais. Ao acertar aplica Desvantagem (−1A) por 1 rodada. Contra inimigos com Inteligência grau ZERO, o inimigo ignora Provocar e fixa quem aplicou Golpe Baixo como alvo até que um dos dois seja eliminado, mesmo após terminar a rodada de Desvantagem. Não concede movimentação ou turno gratuito.",
  1
 ],
 [
  "furtividade",
  "Perícia em Furtividade",
  "Ao usar Furtividade como fonte do teste, recebe +1A automaticamente e sem custo. Cumulativa com outras Vantagens legítimas como Concentrado, mas cada símbolo A só pode ser gasto uma vez. Alguns inimigos são IMUNES a Furtividade; vantagens não anulam essa imunidade nem garantem ocultação.",
  1
 ],
 [
  "protecao-avancada",
  "Proteção Avançada",
  "1 XP. Requisito: Proteção 3. Com Proteção como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "astronomia-avancada",
  "Astronomia Avançada",
  "1 XP. Requisito: Astronomia 3. Com Astronomia como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "alquimia-avancada",
  "Alquimia Avançada",
  "1 XP. Requisito: Alquimia 3. Com Alquimia como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "engenharia-avancada",
  "Engenharia Avançada",
  "1 XP. Requisito: Engenharia 3. Com Engenharia como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "erudicao-avancada",
  "Erudição Avançada",
  "1 XP. Requisito: Erudição 3. Com Erudição como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "atletismo-avancado",
  "Atletismo Avançado",
  "1 XP. Requisito: Atletismo 3. Com Atletismo como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "artesao-avancado",
  "Artesão Avançado",
  "1 XP. Requisito: Artesão 3. Com Artesão como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "maestria-martelos",
  "Especialização em Maças",
  "1 XP. Compra: Força 3 + Destreza 1 + Vigor 1 + uma Perícia em Armas Leves, Médias ou Pesadas. Especialização passiva, sem custo próprio de ativação. Ataque com martelo, maça ou clava e Perícia em Armas do peso: acerto comum ativa 1 característica gratuitamente; crítico ativa 2 características diferentes gratuitamente e pode gastar 1 Coragem para uma terceira, se a arma possuir três. A Perícia do peso é requisito da ativação, não da compra. Sem acerto, sem gratuidade; não cria características ou dano extra.",
  1
 ],
 [
  "ferreiro",
  "Ferreiro",
  "1 XP. Requisitos: Artesão 1 + Força 1 + Destreza 1 + Inteligência 1 + Artesão Avançado (que exige Artesão 3). Habilita criar armas, armaduras Médias e Pesadas de Grau 1, consertar e modificar armas e preparar minérios e metais. +1 Êxito (E) apenas em testes de Forja; demais procedimentos de fabricação pendentes.",
  1
 ],
 [
  "ferreiro-elemental",
  "Ferreiro Elemental",
  "1 XP. Requisitos: Ferreiro + Inteligência 2 + Destreza 2 + Extração Elemental + Domínio Mágico + Encantar com Elemento. Permite criar armas elementais e pedras elementais. Encantar com Elemento ainda não possui aquisição definida: compra bloqueada até existir a Perícia. Receitas e efeitos dos itens pendentes.",
  1
 ],
 [
  "resistencia-a-fogo",
  "Resistência a Fogo",
  "1 XP. Requisitos: Ferreiro Elemental + Perícia em Elemento Fogo + Vigor 2. Somente o próprio personagem reduz pela metade o dano de Fogo que atingiria a Vida. O +1 direto à Vida de Derreter G3 é anulado (0), sem reduzir E+P de dano à Integridade de armadura. Não é imunidade. Frações e interação com outras resistências pendentes.",
  1
 ],
 [
  "apresentacao-avancada",
  "Apresentação Avançada",
  "1 XP. Requisito: Apresentação 3. Com Apresentação como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "coleta-avancada",
  "Coleta Avançada",
  "1 XP. Requisito: Coleta 3. Com Coleta como fonte predominante, permite até duas fontes adicionais pertinentes (três no total), incluindo ao menos um Atributo na pilha. Não concede efeitos automáticos, bônus ou nova técnica exclusiva.",
  1
 ],
 [
  "medicina-avancada",
  "Medicina Avançada",
  "1 XP. Requisito Medicina 3. Em teste com Medicina como Base, acrescenta até duas fontes pertinentes (total de três), incluindo Atributo na pilha. Para tratar Sangrando, testa contra a DE defensiva do alvo com Desvantagem (−1A); sucesso remove o estado, falha mantém. Não dispensa rolagem nem concede cura automática.",
  1
 ],
 [
  "furtividade-avancada",
  "Furtividade Avançada",
  "1 XP. Requisitos: Furtividade 3 + Perícia em Furtividade. Em teste com Furtividade habilita terceira fonte pertinente com seus dados comprados, respeitando teto de dados rolados e mantidos e confirmação do Narrador. Não concede +1E automático nem modifica fonte sem pertinência. Funciona em combinação Furtividade + Atributo + complemento e permite segundo Atributo pertinente no simulador, sem custo de ativação.",
  1
 ],
 [
  "domar-criatura-pequena",
  "Domar Criatura Pequena",
  "1 XP · Influência 2, Inteligência 1 (Apresentação não é requisito de compra). Domar por 1 Coragem e teste de Influência + Apresentação contra a DE defensiva atual do domador. A Perícia não domestica automaticamente. Uma Pequena começa com 1 Vida própria quando exposta a risco direto; com ficha independente opcional de mesmo XP total atual do jogador, pode ganhar Vida própria por Vigor e Força (base 1 + Vigor + piso(Força/2)), pagando 2x XP para esses Atributos desde G1. Uma Pequena aliada por personagem, concedendo +1A em combate e +1 ponto de Vida (integração às quatro caixas PENDENTE). Atacar a criatura cancela a domesticação; pacificação durante combate tem procedimento PENDENTE. Pode sacrificar-se contra dano letal, ou o personagem pode protegê-la, receber o golpe fatal e fazê-la fugir. Domínio Mágico permite domar criaturas pequenas mágicas. XP da pequena sem ficha PENDENTE; companheiros contam no XP do grupo em Criar Conflito.",
  1
 ],
 [
  "domar-criatura-media","Domar Criatura Média",
  "1 XP. Influência 3, Apresentação 1, Inteligência 1 e Domar Criatura Pequena. Tentativa 1 Coragem; teste Influência + Apresentação contra DE defensiva do domador. Ficha independente; +1 Vida ao domador.",
  1
 ],
 [
  "domar-criatura-grande","Domar Criatura Grande",
  "1 XP. Influência 4, Apresentação 2, Inteligência 1, Domar Criatura Pequena e Domar Criatura Média. Tentativa 1 Coragem; teste Influência + Apresentação contra DE defensiva do domador. Ficha independente; +1 Vida ao domador.",
  1
 ],
 [
  "invocacao-elemental",
  "Invocação Elemental",
  "1 XP; exige Domínio Mágico, Domar Criatura Pequena e elemento habilitado. Domínio Mágico já habilita Psique; outros elementos exigem Perícia própria. Invoca por 1 Coragem; tamanho Pequeno/Médio/Grande limitado às Perícias Domar adquiridas; elemento precisa estar habilitado. Uma ficha de invocação pode conter várias criaturas reais; três zumbis Médios podem compartilhar uma ficha Grande sem multiplicar Vida mecânica, ações ou XP. Dados da invocação: Pequena rola um dado de Atributo e mantém até 1; Média rola dois dados, um por parte, mantém até 2; Grande rola três dados, um por parte, mantém até 3. Registrar resultados das partes separadamente, sem conceder turnos extras. O jogador escolhe os dados de Atributo e quais manter. A invocação age sozinha ou ajuda um ÚNICO personagem (o conjurador ou um aliado) em ação conjunta normal, passando TODOS os dados mantidos para esse mesmo personagem (até 3 dados na Grande). Não distribuir entre dois personagens nem multiplicar ações, dados, Pavor ou símbolos. Uma única ficha e um único turno antecipável; limites individuais e regras normais da ação conjunta aplicam-se. Em Psique, a mente é projetada e o corpo do conjurador permanece parado. Ficha da invocação com XP total do conjurador, imunidade ao elemento e dano elemental; dissipa quando conjurador fica Incapacitado ou Inconsciente. Imbuir criatura domada concede resistência elemental. Dois elementos custam +1 Coragem e exigem Extração Elemental + Elementalista adquiridos, além das habilitações de ambos os elementos; Elementalista na invocação custa +1 Coragem para habilitar efeitos especiais. Necromancia Sangue/Trevas: Vida não regenera, imune a Trevas, corpo reinvocável até destruição por Fogo/Sagrado à Vida zero. Psique: fantasmas imunes a neutro e sem dano neutro, Maestria permite assombrar/possuir com Desvantagem Absoluta; Psique+Trevas assombrações, Psique+Sagrado seres angelicais/fantásticos. Psique é habilitada por Domínio Mágico; pode projetar a mente com corpo parado. Separar tokens divide XP/Vida e mantém a DE da invocação. Dano de área é normal. Apenas um turno antecipável para uma ficha, mesmo com vários tokens: agir sozinho ou ajudar conjurador/aliado em ação conjunta. Não automatizar possessão e divisões inexatas.",
  1
 ],
 [
  "pericia-druidica",
  "Perícia Druídica",
  "Pequena: 1 Mana Primordial sustentada, sem elevar Atributos, +1A em Furtividade, até 2 Atributos; cancela ao receber dano. Média: 1 Mana + 1 Coragem, +2 Graus em um Atributo, +1A em Atletismo, até 2 Atributos; cancela se T>E. Grande: 1 Mana + 1 Coragem + 3 cargas de foco Grande de Terra, +3 Graus em dois Atributos distintos, até 3 Atributos; cancela com Temor residual. Elevações afetam dados, Vida e DE; sem armadura ou conjuração.",
  1
 ],
 ["maestria-druidica","Maestria Druídica","Gigante: 2 Manas Primordiais sustentadas + 1 Coragem + 3 cargas de foco Grande de Terra. Eleva dois Atributos distintos em 4 Graus cada, modifica dados, Vida e DE; combina até 3 Atributos em ações físicas. Corpo é fonte elemental natural para conjuração até Nv. 2 de elementos dominados, sem foco nem custo-base de ausência de fonte; preserve custos próprios, inclusive Psique. Sem armadura física; qualquer Temor residual encerra a forma após a ação.",1],
 [
  "sentido-elemental",
  "Sentido Elemental",
  "1 XP. Requer Inteligência 3 e Extração Elemental. Gasta 1 Coragem para analisar um alvo e descobrir sua afinidade elemental, informada pelo Narrador. Não cria bônus de combate, dados ou DE novos.",
  1
 ],
 [
  "mudanca-elemental",
  "Mudança Elemental",
  "1 XP. Requer Transformação Elemental, Destreza 4 e Inteligência 4. Permite mudar o elemento de criatura, armadura ou ambiente a até 8 m para um elemento cuja Perícia o personagem possua. Duração E − P, válida apenas quando E − P > 0. Unidade temporal, resistência e custo de ativação pendentes; aplicar manualmente, sem conceder outras imunidades automaticamente.",
  1
 ],
 [
  "transformacao-elemental",
  "Transformação Elemental",
  "1 XP; requer Domínio Mágico e uma Perícia Elemental. Ativação 1 Coragem. Imune ao elemento escolhido e intangível, exceto Terra (tangível, imune a Terra e efeitos aplicáveis das armas). Sem armadura; dano não protegido por imunidade ou Escudo Arcano chega diretamente à Vida. Duração elemental = E - P, exigindo E - P > 0, sem duração-base. Fonte e DE pendentes. Aura Sagrada: quando a Transformação Elemental em Sagrado se concretiza, pessoas num raio de 3 m recebem 1 Coragem até o teto de cada ficha. Sem recuperação periódica definida. Imunidade: zero dano do elemento; resistência: E/2 dano e P=0 dano só no elemento resistido. Foco pode amplificar (procedimento pendente); ambiente favorável exige 3 turnos de preparação. Resistência citada além de imunidade aguarda interpretação; Escudo Arcano é compatível.",
  1
 ]
];

// IDs de Perícias legadas continuam nas fichas salvas e no cálculo de XP,
// mas não aparecem nas opções novas de compra.
// Efeitos internos do Bardo não são Perícias individuais; preservar IDs legados sem ofertar compras.
const BARD_INTERNAL_EFFECTS=Object.freeze(["dueto-improvisado","contratempo","solo-provocador","cancoes-sustentadas","ritmo-de-batalha","inspiracao","ressonancia-arcana","acorde-de-protecao","acorde-triunfal","compasso-adiantado","ritmo-acelerado","harmonia-musical","piada-infame","elevacao-harmonica","acao-em-conjunto-musical","presenca-de-palco","melodia-psiquica"]);
const HIDDEN_CATALOG_SKILLS=new Set(["combate","armas",...BARD_INTERNAL_EFFECTS]);
const RETIRED_PROTOTYPES=new Set(["marciais","combinacao","peritoconj"]);
const visibleSkillCount=()=>SKILLS.length-HIDDEN_CATALOG_SKILLS.size;

// Facetas servem à navegação: uma associação temática nunca se torna pré-requisito.
const SKILL_AFFINITY={
 "recuperacao-elemental":["practice:armas_conjuracao","attr:inteligencia"],
 "magus":["practice:armas_conjuracao","attr:inteligencia","attr:destreza","attr:vigor","practice:artesao"],
 "explosao-runica":["attr:vigor","attr:inteligencia","practice:armas_conjuracao"],
 "saque-rapido":["attr:agilidade","attr:destreza","practice:armas_conjuracao"],
 "dueto-improvisado":["practice:apresentacao","attr:influencia"],
 "contratempo":["practice:apresentacao","attr:influencia"],
 "solo-provocador":["practice:apresentacao","attr:influencia"],
 "cancoes-sustentadas":["practice:apresentacao","attr:influencia"],
 "pericia-em-instrumentos":["practice:apresentacao","attr:influencia","attr:destreza"],
 "maestria-em-apresentacao":["practice:apresentacao","attr:influencia","attr:destreza"],
 "voz-encantadora":["practice:apresentacao","attr:influencia","attr:vigor"],
 "ritmo-de-batalha":["practice:apresentacao","attr:influencia","attr:destreza"],
 "inspiracao":["practice:apresentacao","attr:influencia","attr:destreza"],
 "ressonancia-arcana":["practice:apresentacao","attr:influencia","attr:destreza"],
 "acorde-de-protecao":["practice:apresentacao","attr:influencia","attr:destreza"],
 "acorde-triunfal":["practice:apresentacao","attr:influencia","attr:destreza"],
 "compasso-adiantado":["practice:apresentacao","attr:influencia","attr:destreza"],
 "ritmo-acelerado":["practice:apresentacao","attr:influencia","attr:destreza"],
 "harmonia-musical":["practice:apresentacao","attr:influencia","attr:destreza"],
 "piada-infame":["practice:apresentacao","attr:influencia","attr:destreza"],
 "elevacao-harmonica":["practice:apresentacao","attr:influencia","attr:destreza"],
 "acao-em-conjunto-musical":["practice:apresentacao","attr:influencia","attr:destreza"],
 "presenca-de-palco":["practice:apresentacao","attr:influencia","attr:destreza"],
 "melodia-psiquica":["practice:armas_conjuracao","attr:inteligencia","practice:apresentacao"],
 "maos-leves":["practice:furtividade","practice:armas_conjuracao","know:protecao"],
 "pericia-armadilha":["practice:furtividade","practice:armas_conjuracao","know:protecao"],
 "golpe-furtivo":["practice:furtividade","practice:armas_conjuracao","know:protecao"],
 "bioetica":["know:alquimia","attr:inteligencia","attr:destreza"],
 "pesquisa-avancada-pocoes":["know:alquimia","practice:artesao","attr:destreza"],
 "corpo-fechado":["attr:vigor","practice:armas_conjuracao"],
 "invocar-esfera-espiritual":["attr:destreza","attr:inteligencia","practice:armas_conjuracao"],
 "passo-etereo":["attr:destreza","attr:inteligencia","practice:armas_conjuracao"],
 "absorver-esferas":["attr:destreza","attr:inteligencia","practice:armas_conjuracao"],
 "disparo-esferas-espirituais":["attr:destreza","attr:inteligencia","practice:armas_conjuracao"],
 "dilema":["attr:vigor","practice:armas_conjuracao"],
 "impacto-psiquico":["attr:inteligencia","practice:armas_conjuracao"],
 "invocacao-elemental":["attr:influencia","attr:inteligencia","practice:apresentacao","practice:armas_conjuracao"],
 "domar-criatura-media":["attr:influencia","attr:inteligencia","practice:apresentacao"],
 "domar-criatura-grande":["attr:influencia","attr:inteligencia","practice:apresentacao"],
 "domar-criatura-pequena": ["attr:influencia","attr:inteligencia"],
 "pericia-druidica": ["practice:armas_conjuracao","attr:inteligencia","practice:artesao"],
 "maestria-druidica":["attr:inteligencia","know:astronomia"],
 "transformacao-elemental": ["practice:armas_conjuracao","attr:inteligencia","practice:artesao"],
 "combate": [
  "practice:armas_conjuracao"
 ],
 "armas": [
  "practice:armas_conjuracao"
 ],
 "montar": [
  "attr:influencia"
 ],
 "pericia-montaria": [
  "attr:influencia",
  "attr:destreza"
 ],
 "montaria-epica":["attr:influencia","attr:destreza"],
 "provocacao-sofisticada": [
  "attr:influencia",
  "practice:apresentacao"
 ],
 "criar-item-foco-magia": ["practice:armas_conjuracao","attr:inteligencia"],
 "escudo-arcano": [
  "practice:armas_conjuracao",
  "attr:inteligencia",
  "attr:vigor"
 ],
 "conjuracao-equilibrada": [
  "practice:armas_conjuracao",
  "attr:inteligencia",
  "attr:destreza"
 ],
 "cancelar-magia":["practice:armas_conjuracao","attr:inteligencia","attr:agilidade","attr:destreza"],
 "mudanca-elemental":["attr:inteligencia","attr:destreza","practice:armas_conjuracao"],
 "desencantar":["attr:inteligencia","practice:artesao","practice:armas_conjuracao"],
 "espelho-magico":["attr:inteligencia","know:protecao","practice:armas_conjuracao"],
 "improviso": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:inteligencia"
 ],
 "mestre": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:inteligencia"
 ],
 "fogo": [
  "practice:armas_conjuracao",
  "attr:inteligencia",
  "know:alquimia"
 ],
 "agua": [
  "practice:armas_conjuracao",
  "attr:inteligencia"
 ],
 "vento": [
  "practice:armas_conjuracao",
  "attr:inteligencia"
 ],
 "terra": [
  "practice:armas_conjuracao",
  "attr:inteligencia",
  "know:engenharia"
 ],
 "sagrado": [
  "practice:armas_conjuracao",
  "attr:inteligencia",
  "know:medicina"
 ],
 "veneno": [
  "practice:armas_conjuracao",
  "know:alquimia"
 ],
 "sangue": [
  "practice:armas_conjuracao",
  "know:medicina"
 ],
 "trevas": [
  "practice:armas_conjuracao"
 ],
 "criar-veneno": [
  "know:alquimia",
  "know:medicina"
 ],
 "criar-antidoto": [
  "practice:artesao",
  "know:alquimia",
  "know:medicina",
  "attr:inteligencia"
 ],
 "transfusao": [
  "practice:armas_conjuracao",
  "know:medicina"
 ],
 "transfusao-sanguinaria": [
  "practice:armas_conjuracao",
  "know:medicina"
 ],
 "armas-leves": [
  "practice:armas_conjuracao"
 ],
 "armas-medias": [
  "practice:armas_conjuracao",
  "attr:forca"
 ],
 "armas-pesadas": [
  "practice:armas_conjuracao",
  "attr:forca"
 ],
 "disciplina-avancada": [
  "practice:armas_conjuracao"
 ],
 "manejo-perfeito": [
  "practice:armas_conjuracao",
  "attr:destreza"
 ],
 "golpe-fulminante": [
  "practice:armas_conjuracao",
  "attr:forca"
 ],
 "espalhar-golpe": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:agilidade"
 ],
 "pugilismo": [
  "practice:armas_conjuracao",
  "attr:forca",
  "attr:destreza"
 ],
 "artista-marcial": [
  "practice:armas_conjuracao",
  "attr:destreza"
 ],
 "sacrificio-heroico":["attr:vigor","practice:atletismo","know:protecao"],
 "escudo-refletor":["know:protecao","attr:vigor","attr:destreza"],
 "sentido-elemental":["attr:inteligencia","practice:armas_conjuracao","know:erudicao"],
 "maestria-escudos": ["attr:destreza","attr:vigor","attr:forca","know:protecao"],
 "escudo-bumerangue": ["attr:destreza","attr:forca","practice:armas_conjuracao","know:protecao"],
 "maestria-arremesso-armas": [
  "practice:armas_conjuracao",
  "attr:forca",
  "attr:destreza",
  "practice:atletismo"
 ],
 "disparo-elemental": ["practice:armas_conjuracao","attr:destreza","attr:inteligencia"],
 "disparo-fulminante": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "disparo-multiplo": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "recuperacao-vigorosa": [
  "attr:vigor",
  "know:medicina"
 ],
 "recuperacao-movimento": [
  "attr:vigor",
  "practice:atletismo",
  "know:medicina"
 ],
 "recobrar-coragem": [
  "attr:influencia",
  "practice:apresentacao"
 ],
 "maestria-manejo-duplo": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "instinto-sobrevivencia": [
  "attr:vigor",
  "know:protecao"
 ],
 "armas-longo-alcance": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "disparo-violento": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "disparo-tatico": [
  "practice:armas_conjuracao",
  "attr:destreza",
  "attr:forca"
 ],
 "armas-fogo": ["practice:armas_conjuracao","attr:destreza","know:engenharia"],
 "armas-fogo-pesadas":["practice:armas_conjuracao","attr:destreza","attr:forca","know:engenharia"],
 "golpe-baixo": [
  "attr:destreza",
  "attr:forca",
  "attr:agilidade"
 ],
 "furtividade": [
  "practice:furtividade",
  "attr:destreza",
  "attr:agilidade"
 ],
 "protecao-avancada": [
  "know:protecao"
 ],
 "astronomia-avancada": [
  "know:astronomia"
 ],
 "alquimia-avancada": [
  "know:alquimia"
 ],
 "engenharia-avancada": [
  "know:engenharia"
 ],
 "erudicao-avancada": [
  "know:erudicao"
 ],
 "atletismo-avancado": [
  "practice:atletismo"
 ],
 "artesao-avancado": [
  "practice:artesao"
 ],
 "maestria-martelos": [
  "practice:armas_conjuracao",
  "attr:forca",
  "attr:destreza",
  "attr:vigor"
 ],
 "maestria-adagas":["practice:armas_conjuracao", "attr:forca"],
 "maestria-espadas":["practice:armas_conjuracao","attr:forca","attr:destreza"],
 "maestria-machados":["practice:armas_conjuracao", "attr:forca"],
 "maestria-hastes":["practice:armas_conjuracao","attr:forca","attr:agilidade","attr:destreza"],
 "maestria-cajados":["practice:armas_conjuracao", "attr:forca"],
 "maestria-chicotes":["practice:armas_conjuracao","attr:destreza","attr:agilidade"],
 "maestria-arcos":["practice:armas_conjuracao", "attr:destreza"],
 "maestria-bestas":["practice:armas_conjuracao", "attr:destreza"],
 "maestria-arremessos":["practice:armas_conjuracao", "attr:forca"],
 "maestria-punhos":["practice:armas_conjuracao", "attr:forca"],
 "maestria-longo-alcance":["practice:armas_conjuracao", "attr:destreza"],
 "maestria-armas-fogo":["practice:armas_conjuracao", "attr:destreza"],
 "ferreiro": [
  "practice:artesao",
  "attr:forca",
  "attr:destreza",
  "attr:inteligencia"
 ],
 "ferreiro-elemental": [
  "practice:artesao",
  "attr:inteligencia",
  "attr:destreza",
  "practice:armas_conjuracao"
 ],
 "resistencia-a-fogo": [
  "practice:artesao",
  "attr:vigor",
  "practice:armas_conjuracao"
 ],
 "encantar-com-elemento": [
  "practice:armas_conjuracao",
  "attr:inteligencia"
 ],
 "apresentacao-avancada": [
  "practice:apresentacao"
 ],
 "coleta-avancada": [
  "practice:coleta"
 ],
 "medicina-avancada": [
  "know:medicina"
 ],
 "furtividade-avancada": [
  "practice:furtividade",
  "attr:destreza",
  "attr:agilidade"
 ]
};
const SKILL_BRANCHES=[
 ["criar-item-foco-magia","recuperacao-elemental","mestre","magus"],
 ["criar-item-foco-magia","maestria-manejo-duplo","maestria-arremesso-armas"],
 ["criar-item-foco-magia","explosao-runica"],
 // Compra única de Maestria, com Voz e Instrumentos separados.
 ["apresentacao-avancada","pericia-em-instrumentos","maestria-em-apresentacao","voz-encantadora"],
 ["montar","pericia-montaria","montaria-epica"],
 ["coleta-avancada"],
 ["artesao-avancado","ferreiro","ferreiro-elemental","resistencia-a-fogo"],
 ["alquimia-avancada","pesquisa-avancada-pocoes","bioetica"],
 ["improviso","mestre","invocacao-elemental","transformacao-elemental","mudanca-elemental","sentido-elemental"],
 ["furtividade","maos-leves","golpe-furtivo"],
 ["protecao","pericia-armadilha"],
 ["alquimia","pesquisa-avancada-pocoes","bioetica"],
 ["artista-marcial","corpo-fechado","dilema","impacto-psiquico"],
 ["criar-item-foco-magia","invocar-esfera-espiritual","passo-etereo","absorver-esferas","disparo-esferas-espirituais"],
 ["maestria-escudos","escudo-refletor","escudo-bumerangue","maestria-arremesso-armas"],
  ["sacrificio-heroico","maestria-escudos"],
  ["improviso","sentido-elemental","transformacao-elemental","mudanca-elemental"],
  ["criar-item-foco-magia","improviso","cancelar-magia","desencantar","espelho-magico"],
 ["criar-item-foco-magia","domar-criatura-pequena","invocacao-elemental"],
 ["criar-item-foco-magia","terra","pericia-druidica","maestria-druidica"],
 ["criar-item-foco-magia","terra","transformacao-elemental"],
 [
  "armas",
  "armas-leves",
  "maestria-arremesso-armas",
  "disparo-fulminante",
  "disparo-multiplo"
 ],
 [
  "armas",
  "armas-leves",
  "armas-medias",
  "armas-pesadas",
  "golpe-fulminante",
  "espalhar-golpe",
  "manejo-perfeito",
  "maestria-manejo-duplo"
 ],
 [
  "pugilismo",
  "artista-marcial",
  "golpe-fulminante",
  "espalhar-golpe"
 ],
 [
  "disciplina-avancada",
  "manejo-perfeito",
  "maestria-manejo-duplo"
 ],
 [
  "recuperacao-vigorosa",
  "recuperacao-movimento",
  "instinto-sobrevivencia"
 ],
 [
  "criar-item-foco-magia",
  "escudo-arcano",
  "conjuracao-equilibrada",
  "improviso",
  "mestre",
  "fogo",
  "agua",
  "vento",
  "terra",
  "sagrado",
  "veneno",
  "sangue",
  "trevas",
  "criar-veneno",
  "criar-antidoto",
  "transfusao",
  "transfusao-sanguinaria"
 ],
 [
  "provocacao-sofisticada",
  "combate",
  "montar",
  "pericia-montaria",
  "recobrar-coragem"
 ],
 [
  "armas-longo-alcance",
  "maestria-arremesso-armas",
  "disparo-fulminante",
  "disparo-multiplo",
  "disparo-violento",
  "disparo-tatico",
  "disparo-elemental",
  "armas-fogo",
  "armas-fogo-pesadas"
 ],
 [
  "furtividade",
  "furtividade-avancada"
 ],
 ["medicina-avancada"],
 ["protecao-avancada"],
 ["astronomia-avancada"],
 ["alquimia-avancada"],
 ["engenharia-avancada"],
 ["erudicao-avancada"],
 ["atletismo-avancado"],
 ["artesao-avancado","ferreiro","ferreiro-elemental","resistencia-a-fogo"],
 ["armas-leves","armas-medias","armas-pesadas","maestria-martelos","maestria-adagas","maestria-espadas","maestria-machados","maestria-hastes","maestria-cajados"],
 ["armas-longo-alcance","maestria-arremesso-armas","maestria-arcos","maestria-bestas","maestria-arremessos","maestria-punhos","maestria-longo-alcance","maestria-armas-fogo"],
 ["criar-item-foco-magia","encantar-com-elemento"],
 ["apresentacao-avancada"],
 ["coleta-avancada"]
];

const SKILL_PERMALINKS={
 "recuperacao-elemental":"recuperacao-elemental",
 "magus":"magus",
 "golpe-traumatico":"golpe-traumatico",
 "saque-rapido":"saque-rapido",
 "concentracao-refinada":"concentracao-refinada",
 "dueto-improvisado":"dueto-improvisado",
 "contratempo":"contratempo",
 "solo-provocador":"solo-provocador",
 "cancoes-sustentadas":"cancoes-sustentadas",
 "pericia-em-instrumentos":"pericia-em-instrumentos",
 "maestria-em-apresentacao":"maestria-em-apresentacao",
 "voz-encantadora":"voz-encantadora",
 "ritmo-de-batalha":"ritmo-de-batalha",
 "inspiracao":"inspiracao",
 "ressonancia-arcana":"ressonancia-arcana",
 "acorde-de-protecao":"acorde-de-protecao",
 "acorde-triunfal":"acorde-triunfal",
 "compasso-adiantado":"compasso-adiantado",
 "ritmo-acelerado":"ritmo-acelerado",
 "harmonia-musical":"harmonia-musical",
 "piada-infame":"piada-infame",
 "elevacao-harmonica":"elevacao-harmonica",
 "acao-em-conjunto-musical":"acao-em-conjunto-musical",
 "presenca-de-palco":"presenca-de-palco",
 "melodia-psiquica":"melodia-psiquica",
 "maos-leves":"maos-leves",
 "pericia-armadilha":"pericia-armadilha",
 "golpe-furtivo":"golpe-furtivo",
 "bioetica":"bioetica",
 "pesquisa-avancada-pocoes":"pesquisa-avancada-pocoes",
 "corpo-fechado":"corpo-fechado",
 "invocar-esfera-espiritual":"invocar-esfera-espiritual",
 "passo-etereo":"passo-etereo",
 "absorver-esferas":"absorver-esferas",
 "disparo-esferas-espirituais":"disparo-esferas-espirituais",
 "dilema":"dilema",
 "impacto-psiquico":"impacto-psiquico",
 "invocacao-elemental":"invocacao-elemental",
 "domar-criatura-media":"domar-criatura-media",
 "domar-criatura-grande":"domar-criatura-grande",
 "domar-criatura-pequena": "domar-criatura-pequena",
 "pericia-druidica": "pericia-druidica",
 "maestria-druidica":"maestria-druidica",
 "transformacao-elemental": "transformacao-elemental",
 "combate": "combate",
 "armas": "armas-1",
 "montar": "montar-animal",
 "pericia-montaria": "pericia-em-montaria",
 "montaria-epica":"montaria-epica",
 "provocacao-sofisticada": "provocacao-sofisticada",
 "criar-item-foco-magia": "criar-item-de-foco-e-magia",
 "escudo-arcano": "escudo-arcano",
 "conjuracao-equilibrada": "conjuracao-refinada",
 "cancelar-magia":"cancelar-magia",
 "mudanca-elemental":"mudanca-elemental",
 "desencantar":"desencantar",
 "espelho-magico":"espelho-magico",
 "improviso": "improviso-elemental",
 "mestre": "maestria-elemental",
 "fogo": "pericia-em-elemento-fogo",
 "agua": "pericia-em-elemento-agua",
 "vento": "pericia-em-elemento-ar",
 "terra": "pericia-em-elemento-terra",
 "sagrado": "pericia-em-elemento-sagrado",
 "veneno": "pericia-em-elemento-veneno",
 "sangue": "pericia-em-elemento-sangue",
 "trevas": "pericia-em-elemento-trevas",
 "armas-leves": "pericia-em-armas-leves",
 "armas-medias": "pericia-em-armas-medias",
 "armas-pesadas": "pericia-em-armas-pesadas",
 "disciplina-avancada": "disciplina-avancada",
 "manejo-perfeito": "manejo-perfeito-armas-corpo-a-corpo",
 "golpe-fulminante": "golpe-fulminante",
 "espalhar-golpe": "golpe-colossal",
 "pugilismo": "pugilismo",
 "artista-marcial": "artista-marcial",
 "sacrificio-heroico":"sacrificio-heroico",
 "escudo-refletor":"escudo-refletor",
 "sentido-elemental":"sentido-elemental",
 "maestria-escudos": "maestria-em-escudos",
 "escudo-bumerangue": "escudo-bumerangue",
 "maestria-arremesso-armas": "pericia-em-arremesso-de-armas",
 "disparo-elemental": "disparo-elemental",
 "disparo-fulminante": "disparo-fulminante",
 "disparo-multiplo": "disparo-multiplo",
 "recuperacao-vigorosa": "recuperacao-vigorosa",
 "recuperacao-movimento": "maestria-em-recuperacao-vigorosa-em-movimento",
 "recobrar-coragem": "recobrar-coragem",
 "maestria-manejo-duplo": "pericia-em-manejo-duplo",
 "instinto-sobrevivencia": "instinto-de-sobrevivencia",
 "criar-veneno": "criar-veneno",
 "criar-antidoto": "criar-antidoto",
 "transfusao": "transfusao",
 "dominio-psiquico":"dominio-psiquico",
 "transfusao-sanguinaria": "transfusao-sanguinaria",
 "armas-longo-alcance": "pericia-em-armas-de-longo-alcance",
 "disparo-violento": "disparo-violento",
 "disparo-tatico": "disparo-tatico",
 "armas-fogo": "pericia-em-armas-de-fogo",
 "armas-fogo-pesadas":"pericia-em-armas-de-fogo-pesadas",
 "olhos-de-aguia": "olhos-de-aguia",
 "golpe-baixo": "golpe-baixo",
 "furtividade": "pericia-em-furtividade",
 "furtividade-avancada": "furtividade-avancada",
 "medicina-avancada": "medicina-avancada",
 "protecao-avancada": "protecao-avancada",
 "astronomia-avancada": "astronomia-avancada",
 "alquimia-avancada": "alquimia-avancada",
 "engenharia-avancada": "engenharia-avancada",
 "erudicao-avancada": "erudicao-avancada",
 "atletismo-avancado": "atletismo-avancado",
 "artesao-avancado": "artesao-avancado",
 "maestria-martelos": "maestria-em-martelos",
 "maestria-adagas":"maestria-em-adagas",
 "maestria-espadas":"maestria-em-espadas",
 "maestria-machados":"maestria-em-machados",
 "maestria-hastes":"maestria-em-hastes",
 "maestria-cajados":"maestria-em-cajados",
 "maestria-arcos":"maestria-em-arcos",
 "maestria-bestas":"maestria-em-bestas",
 "maestria-arremessos":"maestria-em-arremessos",
 "maestria-punhos":"maestria-em-punhos",
 "maestria-chicotes":"maestria-em-chicotes",
 "maestria-longo-alcance":"maestria-em-longo-alcance",
 "maestria-armas-fogo":"maestria-em-armas-fogo",
 "ferreiro": "ferreiro",
 "ferreiro-elemental": "ferreiro-elemental",
 "resistencia-a-fogo": "resistencia-a-fogo",
 "encantar-com-elemento": "encantar-com-elemento",
 "apresentacao-avancada": "apresentacao-avancada",
 "coleta-avancada": "coleta-avancada"
};
const CARD_REQUIREMENTS={
 "golpe-traumatico":"Golpe Fulminante + Manejo Perfeito + Especialização em Disciplina + Força 4",
 "saque-rapido":"Agilidade 2, Destreza 1 e Disciplina 2",
 "artista-marcial":"Disciplina 2, Destreza 2, Atletismo 1 e Pugilismo",
 "pugilismo":"Disciplina 1, Força 2 e Destreza 1",
 "dueto-improvisado":"Requisitos e custos pendentes; PROPOSTO",
 "contratempo":"Requisitos e custos pendentes; PROPOSTO",
 "solo-provocador":"Requisitos e custos pendentes; PROPOSTO",
 "cancoes-sustentadas":"Requisitos e custos pendentes; PROPOSTO",
 "pericia-em-instrumentos":"Requisitos próprios ainda não definidos",
 "maestria-em-apresentacao":"Apresentação 4 + Influência 4 + Destreza 4 + Apresentação Avançada + Perícia em Instrumentos",
 "voz-encantadora":"Influência 4 + Apresentação 4 + Vigor 3",
 "ritmo-de-batalha":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "inspiracao":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "ressonancia-arcana":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "acorde-de-protecao":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "acorde-triunfal":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "compasso-adiantado":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "ritmo-acelerado":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "harmonia-musical":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "piada-infame":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "elevacao-harmonica":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "acao-em-conjunto-musical":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "presenca-de-palco":"Requisitos individuais pendentes; consultar playtest do Bardo",
 "melodia-psiquica":"Disciplina 4 + Domínio Mágico",
 "maos-leves":"Furtividade 3 + Disciplina 3 + Proteção 2",
 "pericia-armadilha":"Artesão 1 + Disciplina 1 + Engenharia 1 + Destreza 1 + Inteligência 1 + Proteção 2 + Furtividade 1",
 "golpe-furtivo":"Disciplina 2 + Furtividade 2",
 "bioetica":"Alquimia 3 + Inteligência 3 + Destreza 3 + Perícia em Sangue + Domínio Mágico + outra Perícia Elemental + Domar Criatura Média",
 "pesquisa-avancada-pocoes":"Alquimia 3 + Extração Elemental + Artesão 3 + Destreza 2",
 "corpo-fechado":"Vigor 4 + Artista Marcial",
 "invocar-esfera-espiritual":"Especialização em Disciplina + Destreza 4 + Inteligência 3 + Vigor 3 + Domínio Mágico",
 "passo-etereo":"Invocar Esfera Espiritual",
 "absorver-esferas":"Invocar Esfera Espiritual",
 "disparo-esferas-espirituais":"Invocar Esfera Espiritual",
 "dilema":"Vigor 4 + Artista Marcial",
 "impacto-psiquico":"Domínio Mágico + Artista Marcial",
 "sacrificio-heroico":"Vigor 4",
 "escudo-refletor":"Maestria em Escudos",
 "sentido-elemental":"Inteligência 3 + Extração Elemental",
 "cancelar-magia":"Domínio Mágico + Extração Elemental + Inteligência 4 + Agilidade 4 + Destreza 4",
 "mudanca-elemental":"Transformação Elemental + Destreza 4 + Inteligência 4",
 "desencantar":"Cancelar Magia",
 "espelho-magico":"Cancelar Magia",
 "manejo-perfeito": "Disciplina Avançada + Destreza 2 + uma Perícia em Armas Leves, Médias ou Pesadas + uma Especialização em arma corpo a corpo",
 "maestria-escudos": "Destreza 2 + Vigor 2 + Força 1 + Proteção 1",
 "escudo-bumerangue": "Destreza 2 + Força 3 + Perícia em Arremesso + Maestria em Escudos",
 "montar": "Influência 2",
 "pericia-montaria": "Influência 1 + Destreza 2; custo em XP PENDENTE",
 "montaria-epica":"PROPOSTO — montarias gigantes, aladas ou exóticas; requisitos e XP pendentes",
 "invocacao-elemental":"Domínio Mágico (habilita Psique) + Domar Criatura Pequena; outros elementos exigem Perícia própria",
 "domar-criatura-media":"Influência 3 + Apresentação 1 + Inteligência 1 + Domar Criatura Pequena",
 "domar-criatura-grande":"Influência 4 + Apresentação 2 + Inteligência 1 + Domar Criatura Pequena + Domar Criatura Média",
 "domar-criatura-pequena": "Influência 2 + Inteligência 1",
 "pericia-druidica": "Domínio Mágico + Perícia em Elemento Terra",
 "maestria-druidica":"Perícia Druídica + Inteligência 6 + Astronomia 2",
 "transformacao-elemental": "Domínio Mágico + ao menos uma Perícia Elemental",
 "criar-item-foco-magia": "Disciplina 1 + Inteligência 1",
 "recuperacao-elemental":"Domínio Mágico + Disciplina 2 + Inteligência 2",
 "magus":"Elementalista + Disciplina 6 + Inteligência 6 + Destreza 6 + Vigor 6 + Artesão 6",
 "escudo-arcano": "Inteligência 2, Vigor 1, Criar Foco",
 "conjuracao-equilibrada": "Disciplina 2, Inteligência 2, Destreza 2, Criar Foco",
 "improviso": "Disciplina 1, Inteligência 1 e Destreza 1",
 "mestre": "Disciplina 3, Inteligência 3, Destreza 3, Improviso, Criar Foco, Elemento",
 "fogo": "Disciplina 1, Inteligência 1",
 "agua": "Disciplina 1, Inteligência 1",
 "vento": "Disciplina 1, Inteligência 1",
 "terra": "Disciplina 1, Inteligência 1",
 "sagrado": "Disciplina 2, Inteligência 2",
 "veneno": "Disciplina 2 + Inteligência 2 + Alquimia 2 + Medicina 2",
 "sangue": "Disciplina 2, Inteligência 2",
 "trevas": "Disciplina 2, Inteligência 2",
 "criar-antidoto": "Artesão 1 + Inteligência 2 + Alquimia 2 + Medicina 2 + Criar Veneno",
 "dominio-psiquico":"Origem Lucker Puro (exclusiva); concessão automática",
 "transfusao-sanguinaria": "Origem Lucker de Sangue (exclusiva); aquisição automática",
 "armas-longo-alcance": "Disciplina 1 + Destreza 2",
 "olhos-de-aguia": "Destreza 3 + Disciplina 3 + Armas de Longo Alcance OU Armas de Fogo",
 "golpe-fulminante": "Disciplina 2, Força 2 e uma das Perícias: Armas Leves, Armas Médias, Armas Pesadas ou Pugilismo",
 "espalhar-golpe": "Disciplina 2 + Agilidade 1 + Destreza 1",
 "maestria-arremesso-armas": "Força 2 + Destreza 2 + Atletismo 1 + Armas Leves OU Médias OU Pesadas",
 "disparo-elemental": "Encantar com Elemento + Domínio Mágico + Olhos de Águia",
 "disparo-fulminante": "Destreza 2 + Força 1 + Disciplina 2 + (Armas de Longo Alcance OU Perícia em Arremesso)",
 "disparo-multiplo": "Destreza 2 + Agilidade 2 + Disciplina 2 + (Armas de Longo Alcance OU Arremesso)",
 "disparo-violento": "Destreza 2 + Disciplina 2 + (Força 2 OU Força 1 + Atletismo 1) + (Armas de Longo Alcance OU Arremesso)",
 "disparo-tatico": "Disparo Fulminante + Olhos de Águia + Especialização em Disciplina + (Perícia em Armas de Fogo OU Perícia em Armas de Longo Alcance OU Perícia em Arremesso de Armas)",
 "armas-fogo": "Disciplina 2 + Destreza 2 + Engenharia 1",
 "armas-fogo-pesadas":"Disciplina 3 + Engenharia 3 + Disciplina Avançada + Destreza 4 + Força 2",
 "golpe-baixo": "Destreza 2 + Força 1 + Agilidade 1",
 "maestria-manejo-duplo": "Disciplina Avançada + Destreza 4 + Agilidade 1 + (uma Perícia em Armas Leves, Médias, Pesadas, Arremesso, Fogo ou Longo Alcance OU Domínio Mágico)",
 "criar-veneno": "Artesão 1 + Inteligência 2 + Alquimia 2 + Medicina 2",
 "furtividade": "Furtividade 2 + Destreza 2 + Agilidade 1",
 "furtividade-avancada": "Furtividade 3 + Perícia em Furtividade",
 "medicina-avancada": "Medicina 3",
 "protecao-avancada": "Proteção 3",
 "astronomia-avancada": "Astronomia 3",
 "alquimia-avancada": "Alquimia 3",
 "engenharia-avancada": "Engenharia 3",
 "erudicao-avancada": "Erudição 3",
 "atletismo-avancado": "Atletismo 3",
 "artesao-avancado": "Artesão 3",
 "maestria-martelos": "1 XP; Força 3 + Destreza 1 + Vigor 1 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-adagas":"1 XP; Agilidade 2 + Destreza 2 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-espadas":"1 XP; Força 2 + Destreza 2 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-machados":"1 XP; Força 2 + Destreza 1 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-hastes":"1 XP; Força 2 + Agilidade 1 + Destreza 1 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-cajados":"1 XP; Destreza 2 para aquisição. Exige uma Perícia de peso na compra.",
 "maestria-arcos":"Destreza 4 + Força 2 + Perícia em Armas de Longo Alcance",
 "maestria-bestas":"Força 1 + Destreza 2 + Perícia em Armas de Longo Alcance",
 "maestria-arremessos":"1 XP; requisitos de compra PENDENTES. Ativação exige habilitação correspondente.",
 "maestria-chicotes":"Destreza 3 + Agilidade 1 + uma Perícia em Armas Leves, Médias ou Pesadas.",
 "maestria-punhos":"1 XP; compra: Força 1 + Agilidade 1 + Destreza 1 + Vigor 1. Compra exige uma Perícia de peso; Pugilismo é exigido no uso.",
 "maestria-longo-alcance":"Inteligência 1 + Destreza 2 + Agilidade 1 + Perícia em Armas de Longo Alcance",
 "maestria-armas-fogo":"Origem Humano: 0 XP por concessão racial; Perícia em Armas de Fogo para ativar.",
 "ferreiro": "Artesão 1 + Força 1 + Destreza 1 + Inteligência 1 + Artesão Avançado (exige Artesão 3)",
 "ferreiro-elemental": "Ferreiro + Inteligência 2 + Destreza 2 + Extração Elemental + Domínio Mágico + Encantar com Elemento",
 "resistencia-a-fogo": "Ferreiro Elemental + Perícia em Elemento Fogo + Vigor 2",
 "encantar-com-elemento": "Uma Perícia Elemental + Domínio Mágico",
 "apresentacao-avancada": "Apresentação 3",
 "coleta-avancada": "Coleta 3",
 "armas-leves": "Disciplina 1",
 };

const CARD_EFFECTS={
 "maos-leves":"Em combate, remove itens de inventário inimigo (armas, escudos ou armaduras), rolando Disciplina + Furtividade. DE = DE inimiga + Grau do item + peso, somente se equipado. Ex.: DE 3 + item G1 equipado Leve = DE 5; Médio = DE 6. A combinação de duas Práticas é exceção específica desta Perícia e não é habilitada genericamente.",
 "pericia-armadilha":"Concede Vantagem ao armar ou desarmar armadilhas; os testes utilizam Proteção. Vantagem segue a regra geral de +1A e não concede dado extra.",
 "golpe-furtivo":"Ao atacar furtivamente, adiciona mais um dado da arma à pilha, respeitando o limite geral de dados e a habilitação da arma. Não adiciona dado ao ataque que não seja furtivo nem converte dado em dano automático.",
 "bioetica":"Permite criar homúnculos: criaturas elementais de carne formadas pela mistura do DNA de duas outras criaturas. Destreza 3 confirmada. O homúnculo usa ficha própria, separada da ficha do criador, com XP próprio igual ao XP total atual do criador, seguindo as regras e tabelas de Atributos das criaturas domadas conforme porte. A criação exige sangue e tecidos vivos. Porte e quantidades de materiais permanecem pendentes.",
 "pesquisa-avancada-pocoes":"Concede +1 Êxito (E) aos testes de criação de poções e habilita a criação de poções elementais. Receitas, custo de materiais, graus e efeitos específicos não foram definidos.",
 "corpo-fechado":"Gasta 1 Coragem para não sofrer efeitos nem dano de golpes de armas físicas em sua Vitalidade por 1 rodada. Não protege automaticamente Integridade da armadura nem concede imunidade a magia; resolução do tempo de rodada pelo Narrador.",
 "invocar-esfera-espiritual":"1 Coragem por esfera; cada esfera eleva Força em 1 Grau temporário, até cinco. Asura consome todas, custa 1 Coragem e concede +1 dado mantido sem custo de retenção.",
 "passo-etereo":"Consuma 1 esfera para deslocar-se até 8 m em linha reta, ignorando esquiva de DE.",
 "absorver-esferas":"Consuma todas as esferas para recuperar 1 Coragem por esfera, até o máximo; perde a elevação espiritual.",
 "disparo-esferas-espirituais":"Golpe físico à distância com Força elevada; consome todas as esferas, inclusive na falha, e concede +1 dado mantido sem custo de retenção.",
 "dilema":"Desafia um inimigo para pacto de combate que impede ambos de se moverem até que um dos dois fique inconsciente. Procedimentos de resistência, interrupção, distância e condição em caso de fuga não foram especificados.",
 "impacto-psiquico":"Golpe psíquico com efeitos de armas habilitados; sem dado ou dano adicional automático; combina com Disparo de Esferas.",
 "sacrificio-heroico":"Intervém para proteger alguém até 8 m, mesmo fora da sua vez. Recebe o dano na própria armadura ou Vida, conforme Narrador.",
 "escudo-refletor":"Escudo físico equipado reflete ao inimigo a parcela de dano efetiva causada por Pavor; proteções normais se aplicam.",
 "sentido-elemental":"Analisa alvo por 1 Coragem e conhece sua afinidade elemental; informação do Narrador.",
 "cancelar-magia":"Ao perceber magia a até 8 m com Pavor mantido, gasta 1 Coragem e tenta alcançar DE igual ou maior (≥) que a magia adversária; empate cancela. Requer a Perícia do elemento cancelado.",
 "mudanca-elemental":"Altera o elemento de criatura, armadura ou ambiente até 8 m para um elemento em que possui Perícia; duração E − T (>0); unidade temporal e resistência pendentes.",
 "desencantar":"Remove elementos ou imunidades a até 8 m; não remove o elemento natural constitutivo de criatura feita desse elemento. Teste, custo e duração pendentes.",
 "espelho-magico":"Passivo: reflete ao conjurador a parcela do dano mágico provocada por Pavor mantido, mesmo se a armadura da vítima absorveu ou anulou totalmente o dano. Não funciona contra dano físico.",
 "maestria-escudos": "+1 DE defensiva com escudo físico equipado (teto total 9) e +1 Integridade material apenas nesse escudo; não aumenta a armadura nem os E+P simbólicos de Levantar Escudo.",
 "escudo-bumerangue": "Ataque com Disciplina + Atributo(s) a 8 m. Acerto (mesmo com Pavor): escudo volta no mesmo turno. Falha: cai no caminho ou perto do alvo, conforme Pavor e regras de Arremesso de Armas. Custa 1 Coragem para lançar; dano físico normal no acerto e características existentes do escudo conforme seus custos, sem dado adicional.",
 "montar": "Vantagem em testes com montaria; NÃO concede +1A automaticamente.",
 "pericia-montaria": "+1 Antecipar (A) aos testes com montaria, sem Vantagem e sem dado extra. Custo XP pendente; aplicação contextual manual.",
 "invocacao-elemental":"Uma ficha ativa por conjurador; pode dividir criaturas em tokens com XP/Vida repartidos e DE preservada. Dano de área é normal. Apenas um turno antecipável, para agir sozinho ou ajudar conjurador/aliado em ação conjunta. Dois elementos exigem Improviso + Maestria; Psique projeta a mente e deixa o corpo parado. Divisão inexata pendente.",
 "domar-criatura-media":"Uma companheira Média por personagem; ficha própria e +1 Vida ao domador.",
 "domar-criatura-grande":"Uma companheira Grande por personagem; ficha própria e +1 Vida ao domador.",
 "domar-criatura-pequena": "Companheiro Pequeno domesticado presente: +1 Vida máxima ao domador. Por 1 Coragem, atua como auxílio no turno (+1A em combate); serpente pode aplicar Envenenado a alvo em Sangramento, sem dano periódico definido. Possui Vida própria inicial 1.",
 "pericia-druidica": "Pequena: 1 Mana Primordial sustentada, sem elevar Atributos, +1A em Furtividade, até 2 Atributos; cancela ao receber dano. Média: 1 Mana + 1 Coragem, +2 Graus em um Atributo, +1A em Atletismo, até 2 Atributos; cancela se T>E. Grande: 1 Mana + 1 Coragem + 3 cargas de foco Grande de Terra, +3 Graus em dois Atributos distintos, até 3 Atributos; cancela com Temor residual. Elevações afetam dados, Vida e DE; sem armadura ou conjuração.",
 "transformacao-elemental": "1 XP; requer Domínio Mágico e uma Perícia Elemental. Ativação 1 Coragem. Imune ao elemento escolhido e intangível, exceto Terra (tangível, imune a Terra e efeitos aplicáveis das armas). Sem armadura; dano não protegido por imunidade ou Escudo Arcano chega diretamente à Vida. Duração elemental = E - P, exigindo E - P > 0, sem duração-base. Fonte e DE pendentes. Aura Sagrada: quando a Transformação Elemental em Sagrado se concretiza, pessoas num raio de 3 m recebem 1 Coragem até o teto de cada ficha. Sem recuperação periódica definida. Imunidade: zero dano do elemento; resistência: E/2 dano e P=0 dano só no elemento resistido. Foco pode amplificar (procedimento pendente); ambiente favorável exige 3 turnos de preparação. Resistência citada além de imunidade aguarda interpretação; Escudo Arcano é compatível.",
 "criar-item-foco-magia": "1 XP. Disciplina 1 + Inteligência 1. Habilita conjuração e domínio de Psique. Concede 1 Mana Primordial (2 Mana Primordial para Lucker Puro); Inteligência base G6 acrescenta 1 à capacidade. Recupere 1 Mana consumida por turno próprio. Consulte os níveis de Psique e as regras de composição no verbete.",
 "recuperacao-elemental":"1 XP; Domínio Mágico + Disciplina 2 + Inteligência 2. Durante uma conjuração, gaste 1 Coragem para recuperar uma Mana consumida de cada foco compatível. Não recupera Mana ocupada, consumida naquela ação ou de foco quebrado; Pedra da Alma não recebe recarga por este método. Resolução manual.",
 "magus":"1 XP; Elementalista + Disciplina 6 + Inteligência 6 + Destreza 6 + Vigor 6 + Artesão 6. Ativação: 1 Coragem. Combine até quatro elementos distintos que domine na mesma conjuração; some seus níveis e siga a preparação, a Mana e os limites gerais de conjuração.",
 "escudo-arcano": "Barreira sustentada por concentração. Psique: 2 Mana Primordial para resistência física; elementos incorporados aplicam efeitos ao ser atacado.",
 "conjuracao-equilibrada": "Especialização de alcance de efeitos mágicos; distância e procedimento pendentes.",
 "improviso": "+1A e elemento disponível na cena sem efeito especial.",
 "mestre": "1 XP; Disciplina 3 + Inteligência 3 + Destreza 3 + Domínio Mágico + Extração Elemental + uma Perícia elemental. Concede um espaço adicional de elemento ativo e combina dois elementos distintos; repetição de propriedades de um elemento não exige Elementalista por si. Nível final = soma dos componentes; preparação = nível final − 1, elevação = nível final. Resolução específica em revisão; consulte o verbete.",
 "fogo": "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Queimar: alvo único; Nv. 2 Incendiar: 3 × 3 m; Nv. 3 Incinerar: dano ampliado à Integridade, 3 × 3 m; Nv. 4 Derreter: propriedade destrutiva superior, 3 × 3 m. Resolução específica em revisão; consulte o verbete.",
 "agua": "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 dano convencional; Nv. 2 Congelar ou Descongelar; Nv. 3 Cortar ou Derrubar; Nv. 4 Perfurar. Resolução específica em revisão; consulte o verbete.",
 "vento": "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Disparo de Vácuo: empurrar ou puxar 4 m; Nv. 2 Elevação: corpo Médio até 4 m; Nv. 3 duas rajadas ou controle direcional; Nv. 4 Tornado: movimento circular e vácuo, empurrar ou puxar 8 m. Resolução específica em revisão; consulte o verbete.",
 "terra": "1 XP; Disciplina 1 + Inteligência 1. Nv. 1 Manipulação Sísmica; 2 Prender, Derrubar, Cravar, Deslocar, Ruptura ou Moldar; 3 Sentido Sísmico.",
 "sagrado": "2 XP; Disciplina 2 + Inteligência 2. Nv. 1 Apaziguar Temor; 2 Conversão Sagrada; 3 Bênção (Influência; 1 Coragem; elevação só nas rolagens e recuperação de Coragem).",
 "veneno": "2 XP; Disciplina 2 + Inteligência 2 + Alquimia 2 + Medicina 2. Nv. 1 Manipular Veneno; Nv. 2 Modificar Veneno. Conserve Envenenamento-base quando aplicável. Resolução específica em revisão; consulte o verbete.",
 "sangue": "2 XP; Disciplina 2 + Inteligência 2. Hemomancia passiva: marcas em Mana Primordial ou elemental. Nv. 1 Seta de Sangue; 2 Explosão de Coágulos; 3 Hemorragia Traumática; 4 Fio de Sangue (Influência).",
 "trevas": "3 XP; Disciplina 2 + Inteligência 2. Nv. 1 Penumbra; 2 Assombrar; 3 Amplificação Sinistra; 4 Divisão das Sombras; 5 Aflição (Influência). Ocultação exige Furtividade mágica. Dano normal nos acertos ofensivos.",
 "criar-veneno": "Produz venenos; 1 dose por arma e 1 acúmulo por efeito ativado",
 "criar-antidoto": "Fabrica Antídoto; cada dose não diluída remove 1 acúmulo de Envenenamento",
 "transfusao": "Transfere 1 Vida ou aplica Antídoto à distância.",
 "transfusao-sanguinaria": "Exclusiva de Lucker de Sangue; conjuração ativa. 1 Coragem + 3 marcas disponíveis de sangue inimigo recuperam +1 Vida, concedida por 0 XP; condições de uso permanecem.",
 "armas-longo-alcance": "Ignora Desvantagens naturais de peso passivamente; ativa a característica do projétil declarado por 1 Coragem.",
 "golpe-fulminante": "Por 1 Coragem: Disciplina +1 Grau temporário; no acerto, cada Temor válido causa 1 dano",
 "espalhar-golpe": "Ativa: por cada Coragem declarada antes de rolar, +1E e até 2 alvos adicionais a 3 m do atacante. Para atingir todos, E+P válidos devem alcançar a soma das DE do principal e dos adicionais (cada formação coordenada conta uma vez); se não alcançar a soma completa, acerte progressivamente os adicionais cuja DE acumulada seja alcançada, priorizando o principal. Adicionais atingidos recebem metade do dano de Êxitos arredondada para baixo. Com Golpe Fulminante ativo, recebem também metade do dano de Pavor, arredondada para baixo; sem ele, Pavor só contribui para a DE dos adicionais. Raio fixo; teto de 5 Coragens por rolagem.",
 "maestria-arremesso-armas": "Ative características da arma arremessada no acerto; Cravar não cumulativo em proteção física; permite arremessar objetos e corpos manejáveis.",
 "disparo-elemental": "Concentra a magia em alvo único, preserva os demais efeitos e aumenta seu alcance em 8 m. Combina com Disparo Fulminante e Violento em armas de longo alcance habilitadas, exceto armas de fogo.",
 "disparo-fulminante": "Por 1 Coragem: Disciplina +1 Grau temporário; no acerto, cada Temor válido causa 1 dano",
 "disparo-multiplo": "+1E por Coragem; DE acumulada; adicionais no raio de 3 m do principal recebem dano reduzido",
 "disparo-violento": "Derruba inimigo atingido e empurra 4 m",
 "disparo-tatico": "Debilita todas as Práticas proporcionalmente à Vida perdida",
 "armas-fogo": "Complete Disciplina + Atributo com a reserva de munição até 9 dados; dados de munição excedentes podem substituir dados inferiores do Atributo, nunca Disciplina. Sem Manejo Duplo, sem exceder um d20 ou alterar retenção. Eleve o primeiro dado em 1 Grau. Gaste 1 Coragem antes de rolar por efeito de impacto da munição. Sem habilitação, apenas um dado de munição reduzido em dois Graus. Armas pesadas exigem habilitação específica.",
 "golpe-baixo": "Acerto aplica Desvantagem (−1A) durante 1 rodada",
 "maestria-manejo-duplo": "Combine Disciplina + Disciplina + Atributo com os equipamentos nas duas mãos; pague cada técnica, sem duplicar dano básico ou recuperação de crítico.",
 "furtividade": "Recebe Vantagem (+1A) em testes com Furtividade, cumulativa com Concentrado",
 "furtividade-avancada": "Acrescenta mais um Atributo, Conhecimento ou Prática pertinente a teste de Furtividade",
 "medicina-avancada": "Medicina predominante + duas fontes pertinentes; tratar Sangrando exige rolagem contra DE defensiva do alvo com −1A",
 "protecao-avancada": "Proteção predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "astronomia-avancada": "Astronomia predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "alquimia-avancada": "Alquimia predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "engenharia-avancada": "Engenharia predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "erudicao-avancada": "Erudição predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "atletismo-avancado": "Atletismo predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "artesao-avancado": "Artesão predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "maestria-martelos": "Martelo, maça ou clava habilitados pelo peso: acerto comum ativa 1 característica gratuita; crítico ativa até 2 características diferentes gratuitas e pode pagar 1 Coragem para mais uma terceira, se existente. Exige uma Perícia de peso na compra e a do peso exato no uso",
 "maestria-adagas":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-espadas":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-machados":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-hastes":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-cajados":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-arcos":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-bestas":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-arremessos":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-punhos":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-longo-alcance":"Em acerto comum: 1 característica própria gratuita. No crítico: 2 diferentes gratuitas e uma terceira diferente por 1 Coragem, desde que a arma tenha tais características. Requer habilitação de manejo; respeitar DE, recursos e gatilhos.",
 "maestria-armas-fogo":"Fuzileiro: eleva o primeiro dado em mais um Grau com habilitação correspondente; gratuidade de características próprias da arma, nunca de efeitos de impacto da munição.",
 "ferreiro": "Cria armas e armaduras Médias/Pesadas G1; conserta/modifica armas; prepara minérios e metais. +1E apenas em testes de Forja, sem alterar outras rolagens de Artesão",
 "ferreiro-elemental": "Habilita criar armas elementais e pedras elementais. Receita, custo, DE e propriedades de fabricação pendentes; Encantar com Elemento é requisito comprável e nunca é concedido automaticamente",
 "resistencia-a-fogo": "Resistência pessoal à Vida: dano de Fogo que alcança a Vida do portador é reduzido à metade. Derreter G3 causa 0 de Vida direta (seu +1 fixo é anulado), mas E+P à Integridade da armadura continua normal. Não concede imunidade ou proteção à armadura",
 "encantar-com-elemento": "Armadura/escudo: 1 Coragem para aplicar resistência ao elemento adquirido. Arma: adquire temporariamente o elemento. Duração igual para os três: E-P>0; unidade temporal, DE/fontes, custo da arma e automação pendentes",
 "apresentacao-avancada": "Apresentação predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha",
 "coleta-avancada": "Coleta predominante + até duas fontes adicionais pertinentes, respeitando limites da pilha"
};

const CARD_BRIEFS={
 "maos-leves":"1 XP; retira arma, escudo ou armadura de inimigo em combate. DE inimiga + Grau + peso se equipado (Leve +1, Médio +2 nos exemplos).",
 "pericia-armadilha":"1 XP; Vantagem (+1A) para armar ou desarmar armadilhas usando Proteção.",
 "golpe-furtivo":"1 XP; ataque furtivo recebe mais 1 dado da arma, respeitando limite de 9 dados rolados.",
 "bioetica":"1 XP; Destreza 3 confirmada. Cria homúnculo com sangue e tecidos vivos, ficha própria e XP igual ao total atual do criador, seguindo Domar Criaturas.",
 "pesquisa-avancada-pocoes":"1 XP; +1E em testes para criar poções; pode produzir poções elementais.",
 "corpo-fechado":"1 XP; 1 Coragem: sem efeitos ou dano na Vitalidade de golpes de armas físicas por 1 rodada.",
 "invocar-esfera-espiritual":"1 Coragem por esfera; cada esfera eleva Força em 1 Grau temporário, até cinco. Asura consome todas, custa 1 Coragem e concede +1 dado mantido sem custo de retenção.",
 "passo-etereo":"Consuma 1 esfera para deslocar-se até 8 m em linha reta, ignorando esquiva de DE.",
 "absorver-esferas":"Consuma todas as esferas para recuperar 1 Coragem por esfera, até o máximo; perde a elevação espiritual.",
 "disparo-esferas-espirituais":"Golpe físico à distância com Força elevada; consome todas as esferas, inclusive na falha, e concede +1 dado mantido sem custo de retenção.",
 "dilema":"1 XP; prende desafiante e alvo sem deslocamento até que um fique inconsciente.",
 "impacto-psiquico":"Golpe psíquico com efeitos de armas habilitados; sem dado ou dano adicional automático; combina com Disparo de Esferas.",
 "sacrificio-heroico":"1 XP; Vigor 4. Intervém por outro a até 8 m mesmo sem turno antecipado e recebe dano na própria armadura ou Vida.",
 "escudo-refletor":"1 XP; Maestria em Escudos. Escudo equipado reflete parcela de dano de Pavor realmente sofrida, sem anular o golpe.",
 "sentido-elemental":"1 XP; Inteligência 3 e Extração Elemental. 1 Coragem para descobrir a afinidade elemental do alvo com Narrador.",
 "cancelar-magia":"1 XP; Domínio Mágico, Extração Elemental, Inteligência/Agilidade/Destreza 4. Reage a magia até 8 m com Pavor mantido; 1 Coragem; resultado ≥ DE adversária, empate cancela; Perícia do mesmo elemento.",
 "mudanca-elemental":"1 XP; Transformação Elemental, Destreza 4, Inteligência 4. Muda elemento de criatura, armadura ou ambiente até 8 m para elemento habilitado; duração E − T, exigindo resultado positivo.",
 "desencantar":"1 XP; Cancelar Magia. Remove elementos ou imunidades em 8 m, exceto elemento natural constituinte de criatura elemental; teste e ativação pendentes.",
 "espelho-magico":"1 XP; Cancelar Magia. Passivo; reflete dano mágico por Pavor mantido antes da armadura absorver ou anular, mesmo se a Vida não for atingida; somente magia.",
 "maestria-escudos": "1 XP; Destreza 2, Vigor 2, Força 1 e Proteção 1. Com escudo equipado, +1 DE defensiva (teto 9, único) e +1 Integridade material da peça. Bônus separado da Integridade-base.",
 "escudo-bumerangue": "1 XP, Destreza 2, Força 3, Arremesso de Armas e Maestria em Escudos. Disciplina + Atributos; até 8 m; retorna no mesmo turno APENAS se acertar a DE. Falha segue queda de Arremesso de Armas; lançar custa 1 Coragem e o dano é físico normal, com características próprias do escudo quando habilitadas.",
 "montar": "2 XP, Influência 2. Vantagem nos testes com montaria; não confundir com +1A da Perícia em Montaria.",
 "pericia-montaria": "Requisitos Influência 1 + Destreza 2; +1A nos testes com montaria, NÃO Vantagem. Custo de XP PENDENTE; compra bloqueada.",
 "invocacao-elemental":"Compra 1 XP; Domínio Mágico habilita Psique e Domar Pequena dá o porte inicial. Outros elementos exigem Perícia própria. Invocar: 1 Coragem.",
 "domar-criatura-media":"1 XP. Influência 3, Apresentação 1, Inteligência 1 e Domar Criatura Pequena.",
 "domar-criatura-grande":"1 XP. Influência 4, Apresentação 2, Inteligência 1, Domar Criatura Pequena e Domar Criatura Média.",
 "domar-criatura-pequena": "1 XP e requisitos Influência 2 e Inteligência 1, sem Apresentação como requisito de compra. Domar consome 1 Coragem; o teste publicado de Influência + Apresentação não foi alterado. Compra não é domesticação.",
 "pericia-druidica": "Pequena: 1 Mana Primordial sustentada, sem elevar Atributos, +1A em Furtividade, até 2 Atributos; cancela ao receber dano. Média: 1 Mana + 1 Coragem, +2 Graus em um Atributo, +1A em Atletismo, até 2 Atributos; cancela se T>E. Grande: 1 Mana + 1 Coragem + 3 cargas de foco Grande de Terra, +3 Graus em dois Atributos distintos, até 3 Atributos; cancela com Temor residual. Elevações afetam dados, Vida e DE; sem armadura ou conjuração.",
 "transformacao-elemental": "1 XP; requer Domínio Mágico e uma Perícia Elemental. Ativação 1 Coragem. Imune ao elemento escolhido e intangível, exceto Terra (tangível, imune a Terra e efeitos aplicáveis das armas). Sem armadura; dano não protegido por imunidade ou Escudo Arcano chega diretamente à Vida. Duração elemental = E - P, exigindo E - P > 0, sem duração-base. Fonte e DE pendentes. Aura Sagrada: quando a Transformação Elemental em Sagrado se concretiza, pessoas num raio de 3 m recebem 1 Coragem até o teto de cada ficha. Sem recuperação periódica definida. Imunidade: zero dano do elemento; resistência: E/2 dano e P=0 dano só no elemento resistido. Foco pode amplificar (procedimento pendente); ambiente favorável exige 3 turnos de preparação. Resistência citada além de imunidade aguarda interpretação; Escudo Arcano é compatível.",
 "criar-item-foco-magia": "Habilita conjuração, domínio de Psique e Mana Primordial.",
 "escudo-arcano": "Barreira sustentada por concentração. Psique: 2 Mana Primordial para resistência física; elementos incorporados aplicam efeitos ao ser atacado.",
 "conjuracao-equilibrada": "Conjuração Refinada substituirá a mudança de peso por alcance ampliado de magias; números e custos ainda não reescritos pelo autor.",
 "improviso": "Adiciona +1 Antecipar e um elemento presente na cena. O elemento ajuda no impacto e afinidades, mas não ativa sua propriedade especial.",
 "mestre": "1 XP; Disciplina 3 + Inteligência 3 + Destreza 3 + Domínio Mágico + Extração Elemental + uma Perícia elemental. Concede um espaço adicional de elemento ativo e combina dois elementos distintos; repetição de propriedades de um elemento não exige Elementalista por si. Nível final = soma dos componentes; preparação = nível final − 1, elevação = nível final. Resolução específica em revisão; consulte o verbete.",
 "sagrado": "2 XP; Disciplina 2 + Inteligência 2. Nv. 1 Apaziguar Temor; 2 Conversão Sagrada; 3 Bênção (Influência; 1 Coragem; elevação só nas rolagens e recuperação de Coragem).",
 "trevas": "3 XP; Disciplina 2 + Inteligência 2. Nv. 1 Penumbra; 2 Assombrar; 3 Amplificação Sinistra; 4 Divisão das Sombras; 5 Aflição (Influência). Ocultação exige Furtividade mágica. Dano normal nos acertos ofensivos.",
 "sangue": "2 XP; Disciplina 2 + Inteligência 2. Hemomancia passiva: marcas em Mana Primordial ou elemental. Nv. 1 Seta de Sangue; 2 Explosão de Coágulos; 3 Hemorragia Traumática; 4 Fio de Sangue (Influência).",
 "veneno": "2 XP; Disciplina 2 + Inteligência 2 + Alquimia 2 + Medicina 2. Nv. 1 Manipular Veneno; Nv. 2 Modificar Veneno. Conserve Envenenamento-base quando aplicável. Resolução específica em revisão; consulte o verbete.",
 "criar-antidoto": "Criado de materiais venenosos coletados. Cada Antídoto criado vale uma dose; remove um acúmulo ao ser ingerido ou aplicado em alvo em Sangramento. Remover dois acúmulos exige duas doses não diluídas; diluição não multiplica eficácia. Pode ser enviado por Transfusão quando seus requisitos f…",
 "criar-veneno": "Não concede conjuração elemental. Usa materiais venenosos coletados para produzir doses não diluídas. 1 dose ingerida = 1 acúmulo. Só UMA dose em cada arma; para aplicar por golpe, o alvo deve estar em Sangramento (estado que ignora armadura, sem causar dano à Vida). Aplicação por magia de Sangue foi autorizada conceitualmente, mas entrega, custos e habilitações permanecem pendentes. Duas adagas envenenadas usadas com Manejo Duplo podem aplicar 2 acúmulos se…",
 "transfusao": "Perícia separada, utilizável em combate: transfere exatamente 1 Vida do Hemomante ao aliado ou leva Antídoto à distância consumindo doses.",
 "transfusao-sanguinaria": "Exclusiva de Lucker de Sangue. 0 XP; concedida na criação. Conjuração ativa; 1 Coragem + 3 marcas inimigas por 1 Vida; não exige Perícias comuns; procedimento complementar em revisão.",
 "fogo": "SRD v0.76: G1 disparo convencional; G2 Queimar causa E+P à Integridade; G3 Derreter mantém esse dano e acrescenta só 1 Vida direta, não dobrada no crítico. Áreas e custos mantidos; validação dos Graus pelo Narrador.",
 "agua": "Manipula água, produz congelamento leve e abre efeitos de perfuração nos Graus superiores, com os custos pertinentes.",
 "vento": "Manipula deslocamento e correntes de ar, incluindo autoempurrão, formas em L e X e outras curvas por caminhos abertos para tirar alvos de cobertura; alcance, DE e procedimentos pendentes.",
 "terra": "Manipula terreno, dificulta movimentação e ajuda a detectar ameaças pelo sentido sísmico.",
 "armas-longo-alcance": "Benefício passivo. Ao atacar com uma arma de longo alcance, ignore sua Desvantagem natural de peso, mantendo as Vantagens. Não há custo de ativação para este benefício. Benefício ativo. Antes de rolar, declare o projétil compatível que será disparado (flecha ou virote) e gaste 1 Coragem para tentar ativar a característica que ele possui. O efeito só acontece se acertar; a falha não devolve a Coragem. Zarabatana. Com dardo envenenado, declare Envenenar por 1 Coragem antes de rolar. No acerto, aplica 1 acúmulo de Envenenamento por 2 rodadas, sem Sangramento prévio e sem dano à Vida ou à armadura, inclusive no crítico.",
 "golpe-fulminante": "1 Coragem antes de rolar; Disciplina +1 Grau temporário, com ou sem arma (Pugilismo); cada Temor válido causa 1 dano no acerto.",
 "espalhar-golpe": "Ativa: por cada Coragem declarada antes de rolar, +1E e até 2 alvos adicionais a 3 m do atacante. Para atingir todos, E+P válidos devem alcançar a soma das DE do principal e dos adicionais (cada formação coordenada conta uma vez); se não alcançar a soma completa, acerte progressivamente os adicionais cuja DE acumulada seja alcançada, priorizando o principal. Adicionais atingidos recebem metade do dano de Êxitos arredondada para baixo. Com Golpe Fulminante ativo, recebem também metade do dano de Pavor, arredondada para baixo; sem ele, Pavor só contribui para a DE dos adicionais. Raio fixo; teto de 5 Coragens por rolagem.",
 "maestria-arremesso-armas": "Ative características da arma arremessada no acerto; Cravar não cumulativo em proteção física; permite arremessar objetos e corpos manejáveis.",
 "disparo-elemental": "Por 1 Coragem antes de rolar, focalize uma magia em um projétil ou ponto reduzido. A magia afeta um único alvo, mesmo em Graus superiores: perde os efeitos em área e preserva os demais efeitos. Seu alcance mágico aumenta em 8 m. Com uma arma de longo alcance habilitada, exceto arma de fogo, pode combinar Disparo Fulminante e Disparo Violento, pagando suas ativações separadamente e respeitando as condições de cada técnica. Não funciona com projéteis de armas de fogo. A falha não devolve a Coragem.",
 "disparo-fulminante": "Técnica de arco, besta ou arremesso habilitado, exceto armas de fogo. Por 1 Coragem antes de rolar, eleva temporariamente Disciplina em 1 Grau (até G6), somando a contribuição normal da arma. No acerto, cada Temor não anulado causa 1 dano e mantém a transferência. Respeite 9 dados e 5 Coragens por rolagem.…",
 "disparo-multiplo": "Por 1 Coragem antes de rolar, receba +1 Êxito e declare até dois alvos adicionais num raio de 3 m do alvo principal. Some as DEs, contando cada formação coordenada uma única vez; acerte progressivamente na ordem declarada, com prioridade ao principal. O principal recebe dano integral; adicionais recebem metade do dano dos Êxitos, arredondada para baixo, e, somente com Disparo Fulminante ativo, metade do dano de Pavor, arredondada para baixo. Cada Coragem adicional concede +1 Êxito e até dois alvos adicionais na mesma área. Consome 3 munições com a primeira Coragem e +2 por Coragem adicional, mesmo na falha. Descarregar Tambor pertence às armas de fogo e está em revisão.",
 "disparo-violento": "Perícia ativa. Antes de rolar, gaste 1 Coragem; ao acertar, derrube o adversário e empurre-o 4 m. Use com arcos longos, bestas de duas mãos (incluindo bestas pesadas), fundas ou armas médias e pesadas arremessadas com a Perícia em Arremesso. Não se aplica a zarabatanas. A falha não devolve a Coragem; o crítico não dispensa a ativação.",
 "disparo-tatico": "Perícia ativa de ataque à distância, incluindo armas de fogo e arremessos habilitados. Requisitos: Disparo Fulminante + Olhos de Águia + Especialização em Disciplina + (Perícia em Armas de Fogo OU Perícia em Armas de Longo Alcance OU Perícia em Arremesso de Armas). Ativação: 1 Coragem antes de rolar. Ao causar dano efetivo à Vida, reduza em 1 Grau todas as Práticas do adversário para cada ponto de Vida perdido. Nenhuma Prática pode ser reduzida abaixo do Grau 0 (1d6). Após tratamento com Medicina, cada ponto de Vida efetivamente recuperado restaura simultaneamente 1 Grau perdido de todas as Práticas, até os respectivos Graus adquiridos. Sem tratamento médico, a recuperação de Vida não restaura os Graus debilitados. Não concede dano adicional nem ignora proteções.",
 "armas-fogo": "Complete Disciplina + Atributo com a reserva de munição até 9 dados; dados de munição excedentes podem substituir dados inferiores do Atributo, nunca Disciplina. Sem Manejo Duplo, sem exceder um d20 ou alterar retenção. Eleve o primeiro dado em 1 Grau. Gaste 1 Coragem antes de rolar por efeito de impacto da munição. Sem habilitação, apenas um dado de munição reduzido em dois Graus. Armas pesadas exigem habilitação específica.",
 "golpe-baixo": "Técnica somática: chutar ponto vulnerável, jogar terra nos olhos e outros golpes desleais. Ao acertar aplica Desvantagem (−1A) por 1 rodada. Contra inimigos com Inteligência grau ZERO, o inimigo ignora Provocar e fixa quem aplicou Golpe Baixo como alvo até que um dos dois seja eliminado, m…",
 "maestria-manejo-duplo": "Combine Disciplina + Disciplina + Atributo com os equipamentos nas duas mãos; pague cada técnica, sem duplicar dano básico ou recuperação de crítico.",
 "furtividade": "Ao usar Furtividade como fonte do teste, recebe +1A automaticamente e sem custo. Cumulativa com outras Vantagens legítimas como Concentrado, mas cada símbolo A só pode ser gasto uma vez. Alguns inimigos são IMUNES a Furtividade; vantagens não anulam essa imunidade nem garantem ocultação.…",
 "furtividade-avancada": "Em teste com Furtividade habilita terceira fonte pertinente com seus dados comprados, respeitando teto de dados rolados e mantidos e confirmação do Narrador. Não concede +1E automático nem modifica fonte sem pertinência. Funciona em combinação Furtividade + Atributo + complemento e permite…",
 "medicina-avancada": "Medicina 3, 1 XP. Com Medicina predominante, combina Medicina + Atributo + complemento pertinente. Ao tratar Sangrando, teste contra a DE defensiva do alvo com Desvantagem (−1A); sucesso remove Sangrando.",
 "protecao-avancada": "1 XP; requisito Proteção 3. Com Proteção como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "astronomia-avancada": "1 XP; requisito Astronomia 3. Com Astronomia como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "alquimia-avancada": "1 XP; requisito Alquimia 3. Com Alquimia como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "engenharia-avancada": "1 XP; requisito Engenharia 3. Com Engenharia como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "erudicao-avancada": "1 XP; requisito Erudição 3. Com Erudição como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "atletismo-avancado": "1 XP; requisito Atletismo 3. Com Atletismo como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "artesao-avancado": "1 XP; requisito Artesão 3. Com Artesão como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "maestria-martelos": "1 XP; compra: Força 3 + Destreza 1 + Vigor 1 + uma Perícia de peso. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-adagas":"1 XP; compra: Agilidade 2 + Destreza 2. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-espadas":"1 XP; compra: Força 2 + Destreza 2. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-machados":"1 XP; compra: Força 2 + Destreza 1. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-hastes":"1 XP; compra: Força 2 + Agilidade 1 + Destreza 1. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-cajados":"1 XP; compra: Destreza 2. Acerto com arma habilitada: 1 efeito grátis; crítico: 2 diferentes grátis e terceiro por 1 Coragem.",
 "maestria-arcos":"Destreza 4 + Força 2 + Perícia em Armas de Longo Alcance. Efeito: acerto 1 grátis; crítico 2 grátis e terceira por 1 Coragem.",
 "maestria-bestas":"Força 1 + Destreza 2 + Perícia em Armas de Longo Alcance. Efeito: acerto 1 grátis; crítico 2 grátis e terceira por 1 Coragem.",
 "maestria-arremessos":"1 XP; compra bloqueada enquanto requisitos pendentes. Efeito: acerto 1 grátis; crítico 2 grátis e terceira por 1 Coragem.",
 "maestria-punhos":"1 XP; exige Força 1, Agilidade 1, Destreza 1 e Vigor 1 para comprar; Perícia de peso na compra; Pugilismo e peso exato no uso. Acerto 1 efeito grátis; crítico 2 grátis e terceira por 1 Coragem.",
 "maestria-longo-alcance":"Inteligência 1 + Destreza 2 + Agilidade 1 + Perícia em Armas de Longo Alcance. Efeito: acerto 1 grátis; crítico 2 grátis e terceira por 1 Coragem.",
 "maestria-armas-fogo":"Fuzileiro: eleva o primeiro dado em mais um Grau com habilitação correspondente; gratuidade de características próprias da arma, nunca de efeitos de impacto da munição.",
 "ferreiro": "1 XP; requer Artesão 1, Força 1, Destreza 1, Inteligência 1 e Artesão Avançado (que exige Artesão 3). +1E somente em teste de Forja; armas e armaduras Médias/Pesadas G1, conserto/modificação de armas e preparação de minérios/metais. Fabricação automática pendente.",
 "ferreiro-elemental": "1 XP; requer Ferreiro, Inteligência 2, Destreza 2, Extração Elemental, Domínio Mágico e Encantar com Elemento. Cria armas elementais e pedras elementais; receitas e automação pendentes.",
 "resistencia-a-fogo": "1 XP. Exige Ferreiro Elemental, Perícia em Elemento Fogo e Vigor 2. O portador reduz à metade o dano de Fogo à Vida, sem proteger a armadura. O +1 de Vida direta de Derreter é 0, enquanto E+P à Integridade permanece normal. Frações e interações pendentes.",
 "encantar-com-elemento": "1 XP. Exige uma Perícia Elemental + Domínio Mágico. Armaduras e escudos: 1 Coragem por resistência elemental; armas tornam-se do elemento habilitado. Mesma duração E-P>0 para todos. Custo da arma e unidade temporal pendentes.",
 "apresentacao-avancada": "1 XP; requisito Apresentação 3. Com Apresentação como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos.",
 "coleta-avancada": "1 XP; requisito Coleta 3. Com Coleta como fonte principal, permite uma terceira fonte pertinente, até três no total. Efeitos específicos diferentes desse benefício não definidos."
};

const CARD_ACTIVATIONS={
 "magus":"1 Coragem",
 "golpe-traumatico":"1 Coragem antes de rolar",
 "manejo-perfeito":"Passiva — sem custo de ativação",
 "disciplina-avancada":"Passiva — sem custo de ativação",
 "maos-leves":"Teste de Disciplina + Furtividade; confirmação do Narrador para inventário/DE.",
 "pericia-armadilha":"Vantagem contextual (+1A) em teste com Proteção para armar ou desarmar armadilhas.",
 "golpe-furtivo":"Dado da arma adicional no ataque furtivo; sem custo de Coragem informado.",
 "bioetica":"Cria homúnculo com ficha própria e XP como Domar Criaturas, conforme porte; materiais e procedimento pendentes.",
 "pesquisa-avancada-pocoes":"+1E na criação de poções; habilita poções elementais.",
 "corpo-fechado":"1 Coragem; protege Vitalidade de efeitos e danos de armas físicas por 1 rodada.",
 "invocar-esfera-espiritual":"1 Coragem por esfera; Asura: 1 Coragem e todas as esferas",
 "passo-etereo":"1 Esfera Espiritual",
 "absorver-esferas":"Todas as esferas armazenadas",
 "disparo-esferas-espirituais":"Todas as esferas armazenadas",
 "dilema":"Pacto impede movimento de ambos até um ficar inconsciente; custo de ativação não informado.",
 "impacto-psiquico":"1 Coragem",
 "sacrificio-heroico":"Intervenção protetora até 8 m mesmo fora do turno; ativação sem custo adicional informado",
 "escudo-refletor":"Passiva com escudo físico equipado ao sofrer dano de Pavor",
 "sentido-elemental":"1 Coragem por análise",
 "cancelar-magia":"1 Coragem por tentativa, em até 8 m; exige Pavor mantido na magia",
 "mudanca-elemental":"Mudança de elemento a 8 m; custo de ativação não informado",
 "desencantar":"Remoção elemental a 8 m; custo de ativação não informado",
 "espelho-magico":"Passiva; devolve dano mágico originado de Pavor mantido",
 "maestria-escudos": "Passiva com escudo físico equipado · +1 DE e +1 Integridade da peça",
 "escudo-bumerangue": "Arremesso de escudo: Disciplina + Atributo(s), 8 m; acerto retorna no mesmo turno, falha cai conforme Arremesso de Armas. Custa 1 Coragem para lançar; dano físico normal e características registradas na peça conforme habilitação",
 "montar": "Vantagem nos testes com montaria; não é +1A",
 "pericia-montaria": "+1A em testes com montaria; não é Vantagem; aquisição PENDENTE",
 "invocacao-elemental":"1 Coragem; segundo elemento +1 Coragem (Improviso + Maestria); efeitos especiais +1 Coragem",
 "domar-criatura-media":"1 Coragem + teste de Influência + Apresentação",
 "domar-criatura-grande":"1 Coragem + teste de Influência + Apresentação",
 "domar-criatura-pequena": "1 Coragem + teste de Influência + Apresentação",
 "pericia-druidica": "1 Mana sustentada; Coragem e cargas por porte",
 "maestria-druidica":"2 Mana sustentadas + 1 Coragem + 3 cargas Terra",
 "transformacao-elemental": "1 Coragem. Ambiente favorável: 3 turnos. Duração = E-P (>0); unidade, fontes, DE e amplificação pendentes.",
 "criar-item-foco-magia": "Habilitação passiva; Mana conforme a manifestação",
 "escudo-arcano": "1 Coragem (+ custo por expansão)",
 "conjuracao-equilibrada": "PENDENTE",
 "improviso": "Passiva",
 "mestre": "Mistura: 1A; custo próprio da Maestria PENDENTE",
 "fogo": "G1/G2: gratuito com Perícia e Grau habilitados, com ou sem foco se houver fonte elemental; G3: 1 Coragem; G4: 1 Coragem pela elevação de Fogo (2 no total se os dois elementos chegam a G3)",
 "agua": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "vento": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "terra": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "sagrado": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "veneno": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "sangue": "1 Vida própria OU 3 Sangues de inimigos · 1 uso/turno",
 "trevas": "G1/G2: ativação-base gratuita; G3: +1 Coragem quando habilitado",
 "criar-veneno": "Preparação alquímica; ativação conforme arma",
 "criar-antidoto": "1 dose remove 1 acúmulo",
 "transfusao": "Custo de Vida; custo de ativação PENDENTE",
 "transfusao-sanguinaria": "Conjuração ativa · 1 Coragem + 3 marcas inimigas",
 "armas-longo-alcance": "1 Coragem antes de rolar",
 "golpe-fulminante": "1 Coragem antes de rolar",
 "espalhar-golpe": "1 Coragem antes de rolar; +1 por até 2 outros alvos",
 "maestria-arremesso-armas": "1 Coragem no acerto para ativar o efeito",
 "disparo-elemental": "1 Coragem antes de rolar",
 "disparo-fulminante": "1 Coragem; crítico não dispensa",
 "disparo-multiplo": "1 Coragem a cada até 2 alvos adicionais",
 "disparo-violento": "1 Coragem antes de rolar",
 "disparo-tatico": "1 Coragem antes de rolar",
 "armas-fogo": "1 Coragem por efeito especial de impacto da munição",
 "golpe-baixo": "1 Coragem",
 "maestria-manejo-duplo": "Sem custo próprio; custos das técnicas declaradas",
 "furtividade": "Passiva",
 "furtividade-avancada": "Passiva",
 "medicina-avancada": "Passiva para compor fontes; tratamento exige teste",
 "protecao-avancada": "Passiva",
 "astronomia-avancada": "Passiva",
 "alquimia-avancada": "Passiva",
 "engenharia-avancada": "Passiva",
 "erudicao-avancada": "Passiva",
 "atletismo-avancado": "Passiva",
 "artesao-avancado": "Passiva",
 "maestria-martelos":"Passiva — sem custo de ativação",
 "maestria-adagas":"Passiva — sem custo de ativação",
 "maestria-espadas":"Passiva — sem custo de ativação",
 "maestria-machados":"Passiva — sem custo de ativação",
 "maestria-hastes":"Passiva — sem custo de ativação",
 "maestria-cajados":"Passiva — sem custo de ativação",
 "maestria-arcos":"Passiva — sem custo de ativação",
 "maestria-bestas":"Passiva — sem custo de ativação",
 "maestria-arremessos":"Passiva — sem custo de ativação",
 "maestria-punhos":"Passiva — sem custo de ativação",
 "maestria-chicotes":"Passiva — sem custo de ativação",
 "maestria-longo-alcance":"Passiva — sem custo de ativação",
 "maestria-armas-fogo":"Passiva — sem custo de ativação",
 "ferreiro": "Passiva no teste de Forja; produção/alterações aguardam procedimento",
 "ferreiro-elemental": "Habilitação de criação; procedimentos de fabricação pendentes",
 "resistencia-a-fogo": "Passiva pessoal: metade do dano de Fogo à Vida e 0 Vida direta por Derreter. Não protege Integridade; cálculos automáticos pendentes",
 "encantar-com-elemento": "Armadura/escudo: 1 Coragem. Arma: custo PENDENTE. Duração E-P>0 para ambos",
 "apresentacao-avancada": "Passiva",
 "coleta-avancada": "Passiva"
};

// Texto de leitura do jogador. Regras de compra/combate continuam no catálogo e SRD.
// Ampliar após revisão autoral de cada Perícia, sem gerar benefícios automaticamente.
const PLAYER_SKILL_COPY={
"disparo-fulminante":{"intro":"Concentre sua técnica em um disparo devastador.","benefits":["Elevação. Por 1 Coragem antes de rolar, eleve Disciplina em 1 Grau temporário, até G6; some os dados da arma habilitada e respeite 9 dados rolados.","Dano. No acerto, cada Temor mantido e não anulado causa 1 dano, mantendo suas consequências e transferência."],"note":"Use com arco, besta ou arma arremessada habilitada; não se aplica a armas de fogo.","synergies":[["disparo-multiplo","Disparo Múltiplo","Pague o custo próprio de cada técnica. Nos alvos adicionais atingidos, também aplique metade do dano de Temor, arredondada para baixo."]]},
"disparo-multiplo":{"intro":"Distribua disparos entre adversários próximos ao alvo principal.","benefits":["Por cada Coragem investida antes de rolar, receba +1E e declare até dois alvos adicionais a até 3 m do principal.","Acerto. Some as DEs dos alvos declarados, contando cada formação coordenada uma vez. Se o resultado válido não alcançar toda a soma, acerte progressivamente os alvos cuja DE acumulada for atingida; sem acerto no principal, nenhum adicional é atingido.","Dano. Principal recebe dano integral; adicionais recebem metade do dano de Êxitos, arredondada para baixo.","Munição. Consuma 3 na primeira Coragem e mais 2 por Coragem adicional antes de rolar, mesmo na falha ou com menos alvos declarados."],"note":"Raio fixo de 3 m; respeite o teto de 5 Coragens por rolagem. Armas de fogo não usam esta técnica.","synergies":[["disparo-fulminante","Disparo Fulminante","Com seu custo próprio, permite também metade do dano de Temor nos alvos adicionais, arredondada para baixo."]]},
"maestria-escudos":{"intro":"Você utiliza escudos físicos com maior eficiência.","benefits":["Defesa. Com escudo físico equipado, receba +1 DE defensiva, respeitando o teto final de 9. O benefício não se multiplica com vários escudos.","Integridade. O escudo físico equipado recebe +1 Integridade material; o ponto perdido não volta por guardar e reequipar."],"note":"Não aumenta a Integridade da armadura ou a proteção simbólica de Levantar Escudo, nem concede ação extra.","mechanics":[["escudos-e-armaduras","Escudos e armaduras"]]},
"escudo-refletor":{"intro":"Reverta parte do dano recebido contra o atacante.","benefits":["Com escudo físico equipado, reflita a parcela de dano efetivamente causada pelo Temor do golpe recebido. Você ainda sofre o dano original.","Temor sem dano e dano de Êxitos não são refletidos. O atacante resolve suas próprias proteções normalmente."],"note":"Quando proteções interceptarem parte do dano, o Narrador confirma a parcela efetivamente causada pelo Temor."},
"escudo-bumerangue":{"intro":"Arremesse seu escudo e faça-o retornar no acerto.","benefits":["Por 1 Coragem, ataque a até 8 m com Disciplina + Atributo(s) pertinente(s), conforme habilitações e limites. Resolva o dano físico normal.","Acerto. O escudo retorna no mesmo turno, sem um segundo ataque.","Falha. O escudo cai segundo o procedimento de Arremesso e deixa de estar equipado até ser recuperado."],"note":"Cravar não se aplica. Características reais da peça exigem as habilitações e os custos próprios.","mechanics":[["caracteristicas-de-combate","Características de combate"]]},
"sacrificio-heroico":{"intro":"Interponha-se para proteger outro personagem.","benefits":["Quando alguém a até 8 m estiver prestes a sofrer dano, coloque-se à frente mesmo sem antecipar seu turno. Você recebe o dano em lugar do alvo, com suas próprias proteções."],"note":"Trajetória, obstáculos e intervenções simultâneas exigem adjudicação do Narrador; custo não definido."},
"corpo-fechado":{"intro":"Resista aos golpes físicos com seu próprio corpo.","benefits":["Por 1 Coragem, durante 1 rodada, impeça efeitos e dano à Vida por golpes com armas físicas."],"note":"Não protege automaticamente Integridade da armadura, magia ou perigos ambientais."},
"golpe-baixo":{"intro":"Ataque pontos vulneráveis com golpes desleais.","benefits":["No acerto, aplique Desvantagem (−1A) por 1 rodada.","Contra inimigo com Inteligência G0, ele ignora Provocar e fixa você como alvo até um dos dois ser eliminado, mesmo após acabar a Desvantagem."],"note":"Não concede movimentação ou turno gratuito."},
"provocacao-sofisticada":{"intro":"Provoque sem conceder a abertura da provocação simples.","benefits":["O inimigo provocado não recebe a Vantagem da provocação simples ao atacar você.","Enquanto durar a provocação, receba +1A ao atacar esse inimigo, inclusive se declarar ataque e provocação juntos e cumprir suas condições.","Renove a provocação com sucesso a cada rodada; repetir não acumula o bônus."]},
"furtividade":{"intro":"Você sabe agir sem ser percebido.","benefits":["Receba Vantagem (+1A) ao utilizar Furtividade como fonte da rolagem, sem custo. Outras vantagens legítimas continuam aplicáveis."],"note":"Não anula imunidade à Furtividade nem garante ocultação; cada Antecipar é gasto uma única vez."},
"furtividade-avancada":{"intro":"Combine técnicas complementares aos seus testes de Furtividade.","benefits":["Acrescente uma terceira Aptidão pertinente ao teste com Furtividade, usando seus dados comprados. Respeite os limites de rolagem e retenção."],"note":"Não concede Êxito automático; a pertinência da fonte continua necessária."},
"maos-leves":{"intro":"Retire equipamentos de um adversário durante o combate.","benefits":["Combine Disciplina + Furtividade. DE = DE do inimigo + Grau do item + peso se equipado.","Pode retirar armas, escudos e armaduras. A combinação de duas Práticas é exceção própria desta Perícia."],"note":"A retirada é resolvida pelo Narrador; demais categorias de peso e reações ainda em revisão."},
"pericia-armadilha":{"intro":"Você sabe armar e desarmar armadilhas.","benefits":["Receba Vantagem (+1A) nos testes pertinentes com Proteção; não é um dado adicional."],"note":"DE, materiais, tempo e consequências dependem da armadilha e da situação."},
"golpe-furtivo":{"intro":"Aproveite a abertura de um ataque furtivo.","benefits":["Com ataque furtivo confirmado e arma equipada e habilitada, acrescente mais um dado da arma à rolagem."],"note":"Não é Êxito automático ou dano fixo. Respeite os limites de dados."},
"dilema":{"intro":"Desafie um oponente para um pacto de combate.","benefits":["Enquanto o pacto vigorar, nenhum dos dois pode se mover até que um fique inconsciente."],"note":"Teste, resistência, alcance, custo e interrupções ainda em revisão."},
 "maestria-arremesso-armas":{"type":"Ativa","intro":"Você domina o arremesso de armas, objetos e corpos.","benefits":["Características da arma. Ao acertar, gaste 1 Coragem para ativar uma característica que a arma arremessada possui. Exige a Perícia do peso correspondente. No acerto crítico, uma característica é gratuita; outra exige seu próprio custo.","Cravar. Com arma compatível, aloje-a na proteção atingida. Escudo: Desvantagem Extrema (−2E) ao Levantar Escudo. Armadura: Desvantagem (−1A). Apenas um Cravar ativo por alvo, sem Carga adicional.","Arremesso de corpos. Pode lançar objetos e corpos manejáveis, exceto Gigantes. Não exige Agarrado. Resolva o deslocamento e os perigos pelas regras pertinentes."],"table":{"headers":["Peso","Arma/objeto","Corpo"],"rows":[["Leve","12 m","6 m"],["Médio","8 m","4 m"],["Pesado","4 m","2 m"]]},"note":"Arremessar armas é ação básica. No acerto, a arma cai à frente do alvo, salvo Cravar. A retirada de arma cravada exige ação e teste contra DE igual ao Grau da arma. Para o alcance de corpos, use a armadura: sem armadura = Leve; Muito Pesada = Pesada.","mechanics":[["caracteristicas-de-combate","Características de combate"],["vantagens-e-desvantagens","Vantagens e Desvantagens"]],"related":[["disparo-fulminante","Disparo Fulminante"],["disparo-multiplo","Disparo Múltiplo"],["disparo-tatico","Disparo Tático"],["disparo-violento","Disparo Violento"]]},
 "maestria-manejo-duplo":{"type":"Passiva","intro":"Execute duas técnicas simultaneamente.","benefits":["Duas técnicas compatíveis em uma ação e rolagem, sem ocupar ambas as mãos em uma só técnica. Disciplina + Disciplina + Atributo ou até três fontes pertinentes com Especialização em Disciplina. Ataque, retorno psíquico e escudo podem ser combinados; pague os custos próprios, respeite 9 dados e 5 Coragens. A técnica mais demorada determina a espera; use a elevação pertinente compartilhada, sem duplicar dano. Resolução manual."],"note":"Resolução manual.","related":[["criar-item-de-foco-e-magia","Domínio Mágico"]]},
 "invocar-esfera-espiritual":{"type":"Ativa","intro":"Canalize energia espiritual para fortalecer o corpo e executar técnicas marciais.","benefits":["Invocação. Crie até 5 esferas por rodada, por 1 Coragem cada, com até 5 armazenadas.","Fortalecimento. Cada esfera disponível eleva temporariamente Força em 1 Grau. O consumo da esfera remove essa elevação; não altera o Grau adquirido, Vida ou Carga.","Punho Supremo de Asura. Golpe corpo a corpo com Disciplina + Força elevada, consumindo todas as esferas ao resolver, mesmo na falha. Mantém automaticamente +1 dado, até 4, sem custo de retenção. A ativação de Asura conserva 1 Coragem, separada da retenção. Dano neutro."],"note":"Asura exige preparação em rodada anterior. A progressão extraordinária de Força acima de G6 e a interação com outras elevações permanecem em revisão; consulte a tabela no verbete.","synergies":[["pericia-em-elemento-sagrado","Bênção (Sagrado)","Outras elevações válidas podem colaborar com a elevação espiritual; custos próprios e limites preservados."]],"related":[["absorver-esferas","Absorver Esferas"],["passo-etereo","Passo Etéreo"],["disparo-esferas-espirituais","Disparo de Esferas Espirituais"]]},
 "absorver-esferas":{"type":"Ativa","intro":"Reabsorva a energia espiritual acumulada para recuperar Coragem.","benefits":["Absorção. Consuma todas as esferas armazenadas e recupere 1 Coragem por esfera, até o máximo da ficha. Excedente é perdido.","Fim do fortalecimento. Ao consumir as esferas, perde toda a elevação espiritual de Força."],"note":"Momento de ativação e economia de ação em revisão.","related":[["invocar-esfera-espiritual","Invocar Esfera Espiritual"]]},
 "passo-etereo":{"type":"Ativa","intro":"Projete-se rapidamente em uma direção por meio de sua energia espiritual.","benefits":["Projeção etérea. Consuma 1 esfera para deslocar-se até 8 m em linha reta, em qualquer direção, ignorando a esquiva de DE.","Ao consumir a esfera, perde 1 Grau temporário de elevação espiritual de Força."],"note":"Obstáculos sólidos, reações e economia de ação em revisão.","related":[["invocar-esfera-espiritual","Invocar Esfera Espiritual"]]},
 "disparo-esferas-espirituais":{"type":"Ativa","intro":"Projete sua energia espiritual contra um alvo distante.","benefits":["Disparo. Realize um golpe físico de longo alcance utilizando a Força elevada, como no Punho Supremo de Asura.","Consumo. Consuma todas as esferas ao resolver a rolagem, mesmo na falha; a elevação espiritual termina.","Retenção. Mantenha automaticamente +1 dado, até 4, sem pagar Coragem para essa retenção. O benefício é único por disparo, não por esfera."],"synergies":[["artista-marcial","Artista Marcial","Manobras habilitadas, com seus próprios custos, condições e limites."],["impacto-psiquico","Impacto Psíquico","+1 Coragem para combinar efeitos de arma habilitados; sem dado ou dano adicional automático."]],"note":"Alcance numérico e resolução das manobras à distância e efeitos psíquicos em revisão.","related":[["invocar-esfera-espiritual","Invocar Esfera Espiritual"]]},
 "impacto-psiquico":{"type":"Ativa","intro":"Canalize energia psíquica em golpes marciais.","benefits":["Impacto. Realize golpes psíquicos capazes de aplicar efeitos de armas habilitados. Não concede dado nem dano adicional automaticamente."],"synergies":[["disparo-esferas-espirituais","Disparo de Esferas Espirituais","Combine os efeitos de Impacto com o disparo físico. Pague 1 Coragem de Impacto e consuma todas as esferas conforme o disparo."]],"note":"Efeitos de armas elegíveis, composição da rolagem e interação com proteções em revisão.","related":[["artista-marcial","Artista Marcial"]]},
 "criar-item-foco-magia":{"type":"Passiva","intro":"Desperte sua capacidade de manipular a magia.","benefits":["Habilita conjuração e domínio de Psique: Pulso Psíquico Nv. 1, Mentalismo e Ilusão Nv. 2. Psique exige Mana Primordial igual ao nível de cada manifestação (Pulso 1; Mentalismo e Ilusão 2), sem Predominância ambiental. Pulso pode ser repetido, pagando 1 Mana por nível; Mentalismo e Ilusão não se repetem.","Mana Primordial: 1 Mana de base; 2 Manas para Lucker Puro. Inteligência base G6 acrescenta 1 à capacidade (máximos 2/3).","Recupere 1 Mana consumida por turno próprio. Mana sustentada não recarrega enquanto ocupada.","Psique causa contusão psíquica; objetos materiais arremessados causam dano físico. Mentalismo e Ilusão não exigem Especialização em Disciplina; Influência pode complementar Disciplina + Inteligência sem essa Perícia."],"related":[["escudo-arcano","Escudo Arcano"],["recuperacao-elemental","Recuperação Elemental"],["maestria-elemental","Elementalista"],["pericia-em-manejo-duplo","Ambidestria"],["pericia-em-elemento-sangue","Sangue"]],"table":{"headers":["Nível","Manifestação de Psique"],"rows":[["Nv. 1","Pulso Psíquico — peso Leve; +1 m por pulso. Intensidade acumulável: 2 Médio, 3 Pesado, 4 Muito Pesado."],["Nv. 2","Mentalismo — investigar informações, Perícias e conhecimentos."],["Nv. 2","Ilusão — alterar percepções."]]},"note":"Pulsos concentrados somam intensidade; 3 pulsos manipulam um objeto Pesado e deslocam até 3 m. Controle dura um turno; sustentação ocupa ação e Mana. Múltiplos alvos, custo e sustentação simultânea em revisão; preservar DEs acumuladas e distribuição anterior de dano até fechar o procedimento."},
 "recuperacao-elemental":{"type":"Ativa","intro":"Restaure Mana consumida dos focos.","benefits":["1 XP; Domínio Mágico + Disciplina 2 + Inteligência 2. Durante uma conjuração, gaste 1 Coragem para recuperar uma Mana consumida de cada foco compatível. Não recupera Mana ocupada, consumida naquela ação ou de foco quebrado; Pedra da Alma não recebe recarga por este método. Resolução manual."],"related":[["criar-item-de-foco-e-magia","Domínio Mágico"]]},
 "magus":{"type":"Ativa","intro":"Combine até quatro elementos distintos que domine.","benefits":["Gaste 1 Coragem na declaração para compor até quatro elementos na mesma conjuração.","Some os níveis até Inteligência permanente: preparação natural igual ao total menos 1 turno (mínimo zero); elevação temporária do Atributo de conjuração igual ao total. Manifestações do mesmo elemento podem ser repetidas conforme suas regras.","Aplique aceleração por Mana, predominância elemental, limites de dados e oportunidade de resposta conforme a regra geral. Custos específicos das manifestações permanecem distintos."],"related":[["maestria-elemental","Elementalista"],["criar-item-de-foco-e-magia","Domínio Mágico"],["recuperacao-elemental","Recuperação Elemental"]]},
 "escudo-arcano":{"type":"Ativa","intro":"Conjure uma barreira mágica pessoal ou proteja uma área.","benefits":["Proteção. Por 1 Coragem, ative o Escudo Arcano junto à conjuração. Reserve 2 Mana Primordial para resistência física ou energia de foco/Mana para a proteção elemental; detalhes de ampliação em revisão.","Resistência. Role Disciplina + Atributo pertinente; Êxitos e Pavor válidos mantidos definem DE e Integridade simbólica. Resolva o desgaste pelas equivalências da barreira.","Cobertura. Escudo pessoal e circular protegem em todas as direções; parede protege conforme a geometria. O excedente segue para armadura e Vida.","Afinidade. Incorpore manifestações habilitadas para aplicar seus efeitos ao ser atacado; resolução e resistências específicas ainda manuais."],"mechanics":[["escudos-e-armaduras","Escudos e armaduras"]],"note":"Ruptura pertence a Terra G4; a antiga anulação de Ruptura física não é mais uma regra vigente."},
 "armas-fogo":{intro:"Você domina armas de fogo leves e médias.",type:"Passiva + impacto ativo",benefits:["Complete Disciplina + Atributo com a reserva de munição até 9 dados; dados de munição excedentes podem substituir dados inferiores do Atributo, nunca Disciplina. Sem Manejo Duplo, sem exceder um d20 ou alterar retenção. Eleve o primeiro dado em 1 Grau. Gaste 1 Coragem antes de rolar por efeito de impacto da munição. Sem habilitação, apenas um dado de munição reduzido em dois Graus. Armas pesadas exigem habilitação específica."],note:"Armas pesadas exigem a especialização correspondente. Na variante manual, consulte os perfis de equipamentos, a recarga e o Temor fixo no Livro do Jogador."},
 "armas-fogo-pesadas":{intro:"Você domina armas de fogo pesadas.",type:"Passiva",benefits:["Habilita armas de fogo pesadas, incluindo o Fuzil. Para o manejo pleno, exige também Perícia em Armas de Fogo; a reserva preenche a pilha até 9 dados e substitui dados inferiores de Atributo, nunca Disciplina. Os impactos da munição custam 1 Coragem."]},
 "maestria-armas-fogo":{intro:"Tradição tecnológica dos Humanos.",type:"Passiva",benefits:["Fuzileiro: eleva o primeiro dado em mais um Grau com habilitação correspondente; gratuidade de características próprias da arma, nunca de efeitos de impacto da munição.","No acerto comum, uma característica própria gratuita; no crítico, segunda diferente com pagamento prévio e recuperação normal, terceira diferente por mais 1 Coragem."]},
 "disparo-elemental":{intro:"Você concentra a energia de uma magia em um projétil ou ponto reduzido, refinando sua precisão.",type:"Ativa",benefits:["Por 1 Coragem antes de rolar, focalize uma magia em um projétil ou ponto reduzido. A magia afeta um único alvo, mesmo em Graus superiores: perde os efeitos em área e preserva os demais efeitos. Seu alcance mágico aumenta em 8 m. Com uma arma de longo alcance habilitada, exceto arma de fogo, pode combinar Disparo Fulminante e Disparo Violento, pagando suas ativações separadamente e respeitando as condições de cada técnica. Não funciona com projéteis de armas de fogo. A falha não devolve a Coragem."]},
 "golpe-traumatico":{intro:"Você causa lesões que comprometem as capacidades treinadas do adversário.",type:"Ativa",benefits:["Perícia ativa de corpo a corpo. Requisitos: Golpe Fulminante + Manejo Perfeito + Especialização em Disciplina + Força 4. Ativação: 1 Coragem antes de rolar. Ao causar dano efetivo à Vida, reduza em 1 Grau todas as Práticas do adversário para cada ponto de Vida perdido. Nenhuma Prática pode ser reduzida abaixo do Grau 0 (1d6). Após tratamento com Medicina, cada ponto de Vida efetivamente recuperado restaura simultaneamente 1 Grau perdido de todas as Práticas, até os respectivos Graus adquiridos. Sem tratamento médico, a recuperação de Vida não restaura os Graus debilitados. Não concede dano adicional nem ignora proteções."]},
 "disparo-violento":{intro:"Você derruba e repele adversários com seus disparos.",type:"Ativa",benefits:["Perícia ativa. Antes de rolar, gaste 1 Coragem; ao acertar, derrube o adversário e empurre-o 4 m. Use com arcos longos, bestas de duas mãos (incluindo bestas pesadas), fundas ou armas médias e pesadas arremessadas com a Perícia em Arremesso. Não se aplica a zarabatanas. A falha não devolve a Coragem; o crítico não dispensa a ativação."]},
 "disparo-tatico":{intro:"Você realiza um disparo preciso para comprometer as capacidades treinadas do adversário.",type:"Ativa",benefits:["Perícia ativa de ataque à distância, incluindo armas de fogo e arremessos habilitados. Requisitos: Disparo Fulminante + Olhos de Águia + Especialização em Disciplina + (Perícia em Armas de Fogo OU Perícia em Armas de Longo Alcance OU Perícia em Arremesso de Armas). Ativação: 1 Coragem antes de rolar. Ao causar dano efetivo à Vida, reduza em 1 Grau todas as Práticas do adversário para cada ponto de Vida perdido. Nenhuma Prática pode ser reduzida abaixo do Grau 0 (1d6). Após tratamento com Medicina, cada ponto de Vida efetivamente recuperado restaura simultaneamente 1 Grau perdido de todas as Práticas, até os respectivos Graus adquiridos. Sem tratamento médico, a recuperação de Vida não restaura os Graus debilitados. Não concede dano adicional nem ignora proteções."]},
 "olhos-de-aguia":{type:"Passiva — sem custo de ativação",intro:"Sua percepção e precisão permitem atingir alvos mais distantes.",benefits:["Aumente em 8 metros o alcance efetivo das armas à distância e armas de fogo habilitadas. Aplique as penalidades por distância somente além do novo alcance."],note:"Não se aplica a magias nem a arremessos fora dessas categorias."},
 "armas-longo-alcance":{type:"Ativa + benefício passivo","intro":"Você domina o disparo de projéteis e sabe explorar suas características contra as defesas do oponente.","benefits":["Benefício passivo. Ao atacar com uma arma de longo alcance, ignore sua Desvantagem natural de peso, mantendo as Vantagens. Não há custo de ativação para este benefício.","Benefício ativo. Antes de rolar, declare o projétil compatível que será disparado (flecha ou virote) e gaste 1 Coragem para tentar ativar a característica que ele possui. O efeito só acontece se acertar; a falha não devolve a Coragem."],"note":"Projétil Perfurante: dano convencional, sem Ruptura. Cortante em revisão. Flecha de Cravar é exclusiva do Arco Longo: declare 1 Coragem antes de rolar; no acerto, aloje na proteção física atingida (escudo −2E em Levantar Escudo; armadura −1A). Um Cravar por alvo, compartilhado com lanças; sem dano ou Carga adicional. Resolução manual em playtest: Especialização em Arcos pode tornar Cravar gratuito como primeira característica; com Disparo Múltiplo, apenas o principal recebe Cravar. Funda usa projéteis convencionais próprios. Zarabatana. Com dardo envenenado, declare Envenenar por 1 Coragem antes de rolar. No acerto, aplica 1 acúmulo de Envenenamento por 2 rodadas, sem Sangramento prévio e sem dano à Vida ou à armadura, inclusive no crítico.","mechanics":[["vantagens-e-desvantagens","Vantagens e Desvantagens"],["caracteristicas-de-combate","Características de Armas, Golpes e Magias"],["declaracao-de-ataque","Declaração de ataque e Coragem"],["inventario-e-acesso-rapido","Inventário e acesso rápido"]]},
 "dominio-psiquico":{type:"Passiva",intro:"Seu domínio natural da Psique acelera a conjuração.",benefits:["Reduza em 1 turno a preparação de conjurações exclusivamente de Psique, até o mínimo de zero (imediata)."],note:"Não concede Foco ou outras Perícias, nem reduz Coragem ou cargas."},
 "espalhar-golpe":{type:"Ativa",intro:"Você executa um golpe de grande amplitude, capaz de atingir diversos adversários ao seu redor.",benefits:["Potência colossal. Cada Coragem investida nesta Perícia concede +1E na rolagem de ataque.","Espalhar golpe. Além do alvo principal, escolha até dois alvos adicionais em um raio de 3 metros centrado em você. Compare E+P válidos com a soma da DE do principal e de todos os adicionais, contando cada formação coordenada uma única vez. Se não alcançar a soma completa, atinja progressivamente os adicionais cuja DE acumulada com a do principal seja alcançada por E+P válidos; se a DE do principal não for alcançada, nenhum alvo adicional é atingido.","Dano em área. O alvo principal recebe o dano integral. Os alvos adicionais atingidos recebem metade do dano dos Êxitos, arredondada para baixo. O Pavor válido contribui para superar a DE total. Com Golpe Fulminante ativo, os adicionais recebem também metade do dano de Pavor, arredondada para baixo; sem ele, Pavor não causa dano nos adicionais.","Ampliação. Antes de rolar, você pode gastar mais 1 Coragem para incluir até dois outros alvos dentro da mesma área, respeitando o teto de 5 Coragens por rolagem. Cada Coragem adicional também concede +1E. O raio permanece fixo."],mechanics:[["declaracao-de-ataque","Declaração de ataque e Coragem"]]},
 "golpe-fulminante":{type:"Ativa",intro:"Você concentra sua força em um golpe corpo a corpo, transformando o Temor em poder ofensivo.",benefits:["Elevação de Disciplina. Antes de rolar, eleve Disciplina em 1 Grau temporário, até G6. Some os dados normais da arma habilitada, se houver. Com Pugilismo, use também desarmado. Respeite 9 dados rolados.","Dano de Pavor. No acerto, cada Pavor mantido e não anulado causa 1 dano em vez da contribuição normal de metade. Esse Pavor continua sendo transferido aos inimigos conforme a regra de transferência.","Combinação de técnicas. Declare e pague esta Perícia junto às demais ativações e recursos antes de rolar. O custo da tentativa permanece na falha; o crítico não dispensa a ativação, mas mantém a recuperação normal de Coragem. Respeite o teto de 5 Coragens por rolagem."],note:"Para usar: ataque corpo a corpo com arma habilitada ou desarmado com Pugilismo. Arremesso utiliza Disparo Fulminante.",mechanics:[["declaracao-de-ataque","Declaração de ataque e Coragem"]]},
 "saque-rapido":{type:"Passiva",intro:"Você desenvolveu a habilidade de sacar e trocar suas armas durante o combate sem perder o ritmo de seus golpes.",benefits:["Troca de arma. Ao sacar ou trocar para uma arma de acesso rápido durante um ataque, gaste 1 Antecipar obtido na própria rolagem para atacar sem a penalidade do saque. Sem esse símbolo, aplica-se a Desvantagem Absoluta normal do saque (−1 Êxito).","Arma guardada. Sacar uma arma de dentro do inventário para atacar causa Desvantagem Absoluta (−1 Êxito), mesmo com esta Perícia. Sem Saque Rápido, esse ataque é um Desvantagem Extrema (−2 Êxitos).","Acesso rápido. Distribua armas pelo corpo sem ocupar as mãos, respeitando a capacidade de carga. Os itens continuam contando no peso do personagem."],mechanics:[["inventario-e-acesso-rapido","Inventário e armas de acesso rápido"]]},
 "artista-marcial":{
  type:"Ativa + benefício passivo",
  intro:"Você domina técnicas de combate desarmado capazes de desequilibrar, controlar ou desarmar seus oponentes.",benefits:["Manobra marcial. Antes de rolar um ataque desarmado, você pode gastar 1 Coragem para tentar Empurrar, Agarrar, Derrubar ou Desarmar. Escolha uma manobra; ela só é aplicada se o golpe acertar.","Sinergia com Pugilismo. Ao ativar Pugilismo, você pode escolher uma dessas manobras sem gastar Coragem adicional. O efeito é aplicado no acerto, sem exigir crítico.","Acerto crítico. Ao acertar um ataque desarmado com crítico, você pode escolher uma manobra gratuitamente, mesmo sem ter declarado antes de rolar. Se ativou Pugilismo, a recuperação normal de Coragem do crítico compensa o ponto investido, sem recuperação adicional.","Agarrar. Ao realizar um teste para agarrar um alvo ou objeto, recebe +1 A (Antecipar)."],note:"Para usar: declare e pague antes de rolar se quiser tentar uma manobra no acerto comum. No acerto crítico, pode escolher uma manobra sem custo mesmo sem declaração prévia. Apenas uma manobra por ataque; a falha não ativa a manobra nem devolve o custo da tentativa.",
  mechanics:[["caracteristicas-de-combate","Características de Armas, Golpes e Magias"]]
 },
 "pugilismo":{
  type:"Ativa",
  intro:"Você domina o combate desarmado e sabe adaptar o peso de seus socos.",
  benefits:["Peso padrão. Seus socos são considerados de peso Médio.","Mudança de peso. Antes de rolar um ataque desarmado, você pode gastar 1 Coragem para alterar o peso do soco para Leve ou Pesado."],
  note:"Para usar: tenha a Perícia adquirida, realize um ataque desarmado e declare o peso escolhido antes de rolar. Sem ativar Pugilismo, o peso padrão é Médio. Se você possui Artista Marcial, pode escolher uma manobra sem custo adicional. No acerto crítico, a recuperação normal compensa a Coragem de Pugilismo, sem duplicação.",
  mechanics:[["vantagens-e-desvantagens","Vantagens e Desvantagens"]]
 },
 "manejo-perfeito":{
  type:"Passiva — sem custo de ativação",
  intro:"Você domina o uso da arma adequada contra as defesas do oponente.",
  benefits:["Ao utilizar uma arma corpo a corpo adequada contra um oponente que possui Desvantagem natural contra ela, você recebe Vantagem Absoluta (+1E).","Se a ação já estiver em Vantagem Absoluta, aplica Vantagem Extrema (+2E no total)."],
  note:"",
  mechanics:[["vantagens-e-desvantagens","Vantagens e Desvantagens"],["golpe-certo","Vantagem Extrema"]]
 },
 "disciplina-avancada":{
  type:"Passiva — sem custo de ativação",
  intro:"Você aprendeu a combinar suas aptidões em ações marciais e mágicas.",
  benefits:["Combinação de aptidões. Ao realizar uma ação com Disciplina como fonte principal, você pode combinar uma terceira aptidão pertinente: um Atributo, Conhecimento ou Prática. Essa aptidão fornece seus próprios dados à rolagem."],
  note:"Respeite as regras de combinação de fontes e os limites de dados rolados e mantidos. A Perícia não permite repetir Disciplina nem concede Êxitos extras automaticamente."
 },
 "armas-leves":{
  intro:"Você aprendeu a manejar armas leves e a aproveitar suas características em combate.",
  benefits:[
   "Características da arma. Antes de rolar um ataque com uma arma leve, você pode gastar 1 Coragem para tentar ativar uma característica que ela possui. O efeito só acontece se acertar, mas a Coragem é gasta mesmo na falha.",
   "Acerto crítico. Se o ataque acertar e for crítico, você recupera 1 Coragem que já pagou para ativar a característica. Assim, ela fica gratuita no saldo final, usando a recuperação normal do crítico. Uma segunda característica diferente, quando permitida, exige Coragem declarada antes da rolagem.",
   "Combate contra armaduras pesadas. Ao atacar um alvo com armadura Pesada ou Muito Pesada, você ignora a Desvantagem natural de peso da arma leve (−1 Antecipar). Outras Desvantagens continuam valendo."
  ],
  note:"Para usar: tenha a Perícia adquirida e uma arma leve equipada. Você só pode ativar características que a arma possui. Declare a característica e gaste a Coragem antes de rolar; se errar, o gasto não é devolvido."
 },
 "armas-medias":{
  intro:"Você domina o manejo de armas médias e sabe explorar suas características durante o combate.",
  benefits:[
   "Características da arma. Antes de rolar um ataque com uma arma média, você pode gastar 1 Coragem para tentar ativar uma característica que ela possui. O efeito só acontece se acertar, mas a Coragem é gasta mesmo na falha.",
   "Acerto crítico. Se o ataque acertar e for crítico, você recupera 1 Coragem que já pagou para ativar a característica. Assim, ela fica gratuita no saldo final, usando a recuperação normal do crítico. Uma segunda característica diferente, quando permitida, exige Coragem declarada antes da rolagem.",
   "Combate e peso da armadura. Ao atacar um alvo com armadura Média, você ignora a Desvantagem natural de peso da arma média (−1 Antecipar). Outras Desvantagens continuam valendo."
  ],
  note:"Para usar: tenha a Perícia adquirida e uma arma média equipada. Você só pode ativar características que a arma possui. Declare a característica e gaste a Coragem antes de rolar; se errar, o gasto não é devolvido."
 },
 "armas-pesadas":{
  intro:"Você domina o manejo de armas pesadas e sabe explorar suas características durante o combate.",
  benefits:[
   "Características da arma. Antes de rolar um ataque com uma arma pesada, você pode gastar 1 Coragem para tentar ativar uma característica que ela possui. O efeito só acontece se acertar, mas a Coragem é gasta mesmo na falha.",
   "Acerto crítico. Se o ataque acertar e for crítico, você recupera 1 Coragem que já pagou para ativar a característica. Assim, ela fica gratuita no saldo final, usando a recuperação normal do crítico. Uma segunda característica diferente, quando permitida, exige Coragem declarada antes da rolagem.",
   "Combate e peso da armadura. Ao atacar um alvo com armadura Leve ou Muito Leve, você ignora a Desvantagem natural de peso da arma pesada (−1 Antecipar). Outras Desvantagens continuam valendo."
  ],
  note:"Para usar: tenha a Perícia adquirida e uma arma pesada equipada. Você só pode ativar características que a arma possui. Declare a característica e gaste a Coragem antes de rolar; se errar, o gasto não é devolvido."
 }
};

// As Especializações por família usam o mesmo painel legível das Perícias de peso.
// Os requisitos específicos continuam vindo do catálogo; não inventar compras pendentes.
function playerSkillGuide(id){
 if(PLAYER_SKILL_COPY[id])return PLAYER_SKILL_COPY[id];
 const mastery=id==="maestria-martelos"?{activationReq:"Perícia em Armas correspondente ao peso do martelo, maça ou clava"}:WEAPON_MASTERY_TYPES.find(row=>row.id===id);
 if(!mastery)return null;
 return {
  type:"Passiva — sem custo de ativação",
  intro:"Você se especializou nesta família de armas e sabe aproveitar as características que seu equipamento possui.",
  benefits:[
   "Acerto comum. Quando você acerta com uma arma da família e possui sua habilitação de uso, pode ativar uma característica existente sem gastar Coragem.",
   "Acerto crítico. Para tentar uma segunda característica diferente, declare e pague 1 Coragem antes de rolar. No crítico com acerto, a recuperação normal do crítico devolve a Coragem paga, deixando até duas características diferentes gratuitas no saldo final. Não há segunda devolução.",
   "Terceira característica. Se a arma possuir uma terceira característica diferente, você pode declarar mais 1 Coragem antes da rolagem para tentar ativá-la em um crítico com acerto. Sem o crítico, essa característica extra não produz efeito; o gasto não é devolvido por falha."
  ],
  note:"Para usar: equipe uma arma da família, tenha a Especialização e cumpra a habilitação: "+mastery.activationReq+". A Especialização não tem custo próprio de ativação. Somente as características adicionais pagas exigem Coragem antes da rolagem. Características distintas e realmente existentes na arma são obrigatórias."
 };
}

// Consulta editorial: usa o mesmo catálogo, afinidades e renderizador, sem iniciar ficha nem acessar salvamento.
const bookGeneRoot=document.getElementById("book-gene-map");
if(bookGeneRoot){
 const sourceNodes=Object.entries(GROUPS).flatMap(([type,rows])=>rows.map(([key,name])=>({type,key,id:type+":"+key,name,grade:"—",dice:[],label:"Aptidão; consulte os Graus no Livro do Jogador"})));
 const rows=SKILLS.filter(([id])=>!HIDDEN_CATALOG_SKILLS.has(id));
 const nodes=[...sourceNodes,...rows.map(([id,name,description,cost])=>({type:"skill",id,name,state:cost==null?"locked":"available",label:CARD_REQUIREMENTS[id]||"Consulte o verbete"}))];
 const detail=document.getElementById("book-gene-detail");
 let selected="",showFuture=true;
 function describe(id){
  detail.replaceChildren();
  const node=nodes.find(n=>n.id===id);
  if(!node){detail.textContent="Selecione uma Aptidão ou Perícia para consultar.";return;}
  const title=document.createElement("h2");title.textContent=node.name;detail.append(title);
  const p=document.createElement("p");
  const row=rows.find(r=>r[0]===id);
  if(!row){p.textContent="Aptidão. As conexões mostram afinidades temáticas, não requisitos. Consulte Graus e aplicações no Livro do Jogador.";detail.append(p);return;}
  const guide=playerSkillGuide(id),presentation=window.CODEX_SKILL_PRESENTATION?.byId[id];
  const make=(tag,content,klass)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(content!=null)e.textContent=content;return e;};
  const meta=make("dl",null,"fp-gene-skill-meta");
  for(const [label,value] of [["Requisitos",CARD_REQUIREMENTS[id]||"Consulte o verbete"],["Custo da Perícia",row[3]==null?"Em revisão":row[3]+" XP"],["Tipo",presentation?.type||guide?.type||"Consulte o verbete"],["Custo de ativação",presentation?.cost||CARD_ACTIVATIONS[id]||"Consulte o verbete"]]){const cell=make("div");cell.append(make("dt",label),make("dd",value));meta.append(cell);}
  detail.append(meta);
  if(guide){
   detail.append(make("p",guide.intro,"fp-gene-player-intro"),make("h3","Benefícios"));
   const ul=make("ul",null,"fp-gene-player-benefits");for(const b of guide.benefits)ul.append(make("li",b));detail.append(ul);
   if(guide.table){const wrap=make("div",null,"fp-gene-table-wrap"),table=make("table",null,"fp-gene-guide-table"),head=make("thead"),hr=make("tr");for(const h of guide.table.headers){const th=make("th",h);th.scope="col";hr.append(th);}head.append(hr);table.append(head);const body=make("tbody");for(const values of guide.table.rows){const tr=make("tr");for(const v of values)tr.append(make("td",v));body.append(tr);}table.append(body);wrap.append(table);detail.append(wrap);}
   if(guide.note)detail.append(make("p",guide.note,"fp-gene-player-note"));
   for(const [label,links,base] of [["Sinergias",guide.synergies,"pericias"],["Perícias relacionadas",guide.related,"pericias"],["Mecânicas relacionadas",guide.mechanics,"mecanicas"]]){
    if(!links?.length)continue;detail.append(make("h3",label));const list=make("ul");
    for(const [slug,name,effect] of links){const li=make("li"),a=make("a",name);a.href="../"+base+"/"+encodeURIComponent(slug)+".html";a.target="_blank";a.rel="noopener";li.append(a);if(effect)li.append(document.createTextNode(" — "+effect));list.append(li);}detail.append(list);
   }
  }else detail.append(make("p",row[2]));
  const permalink=SKILL_PERMALINKS[id];if(permalink){const a=document.createElement("a");a.href="../pericias/"+permalink+".html";a.target="_blank";a.rel="noopener";a.textContent="Consultar verbete completo";detail.append(a);}
 }
 function render(){window.CodexGeneGraph.render(bookGeneRoot,{skills:nodes,branches:SKILL_BRANCHES,affinity:SKILL_AFFINITY,selected,filter:"all",showFuture,edit:false,onSelect:id=>{selected=id;describe(id);render();}});}
 bookGeneRoot.addEventListener("click",event=>{if(event.target.closest('[data-action="gene-future"]')){showFuture=!showFuture;render();}});
 render();describe("");return;
}

function skillCompactCard([id,baseName,detail,cost],wizard){
 const name=baseName;
 const racial=racialGrants(state).includes(id),owned=ownsSkill(id),req=skillReq(id),price=skillXpCost(id,cost),affordable=Number.isInteger(price)&&canAfford("skills",price);
 const disabled=racial||!!state.pending||(!owned&&(!!req||!affordable));
 const act=CARD_ACTIVATIONS[id]||(id==="olhos-de-aguia"?"Passiva · sem custo":(/1 Coragem/i.test(detail)?"1 Coragem (quando exigida)":"Passiva / consultar"));
 const guide=playerSkillGuide(id);
 const presentation=window.CODEX_SKILL_PRESENTATION?.byId[id];
 const practical=guide?guide.benefits[0]:(CARD_EFFECTS[id]||detail.replace(/^\\d+ XP [·•] /,"").split(". ")[0].slice(0,105));
 const warning=req||(!owned&&!affordable?"XP insuficiente.":"");
 const button=racial?"Origem · Gratuita":owned?("Devolver "+(Number.isInteger(price)?price:"?")+" XP · playtest"):price===null?"Pendente":"Comprar · "+price+" XP";
 return '<article tabindex="0" class="fp-skill fp-skill-compact'+(wizard?' fp-wiz-skill':'')+(owned?' owned selected':'')+'" data-skill-open="'+esc(id)+'" aria-label="Abrir detalhes de '+esc(name)+'">'+
 '<a class="fp-skill-content fp-skill-main-link" href="../pericias/'+SKILL_PERMALINKS[id]+'.html" aria-label="Ler verbete completo de '+esc(name)+'"><span class="fp-skill-heading">'+codexSkillIcon(id)+'<strong>'+esc(name)+'</strong></span><dl class="fp-skill-quick">'+
 '<div><dt>Requisitos</dt><dd>'+esc(CARD_REQUIREMENTS[id]||"Consultar verbete")+'</dd></div>'+
 '<div><dt>XP</dt><dd>'+esc(racial?"0 XP · origem":price===null?"Pendente":price+" XP")+'</dd></div>'+
  (presentation?'<div><dt>Tipo</dt><dd>'+esc(presentation.type)+'</dd></div><div><dt>Custo de ativação</dt><dd>'+skillRuneHTML(presentation.cost)+'</dd></div>':guide?.type?'<div><dt>Tipo</dt><dd>'+esc(guide.type)+'</dd></div>':"")+
  (guide?'<div class="fp-skill-quick-benefit"><dt>Benefício</dt><dd>'+skillRuneHTML(practical)+'</dd></div>':
 ((!presentation||presentation.type==="Pendente")?'<div><dt>Ativação</dt><dd>'+skillRuneHTML(act)+'</dd></div>':"")+
 '<div><dt>Efeito prático</dt><dd>'+skillRuneHTML(practical)+'</dd></div>')+'</dl><span class="fp-skill-link-note">Ler verbete completo ↗</span></a>'+
 '<div class="fp-skill-preview" role="tooltip"><strong>Resumo</strong><p>'+esc(guide?guide.intro:(CARD_BRIEFS[id]||detail.slice(0,240)))+'</p><small>Clique para abrir explicação completa.</small></div>'+
 '<div class="fp-skill-controls"><button type="button" data-action="skill" data-id="'+esc(id)+'" aria-pressed="'+owned+'" title="'+esc(warning)+'"'+(disabled?' disabled':'')+'>'+esc(button)+'</button>'+
 (warning?'<small class="fp-skill-req">'+esc(warning)+'</small>':'')+'</div></article>';
}
function openSkillDetails(id){
 const slug=SKILL_PERMALINKS[id];
 if(slug)window.location.href="../pericias/"+slug+".html";
}

const skillFilter={scope:"all",ready:false,query:""};
function skillRequirementsMet(id){const s=SKILLS.find(x=>x[0]===id);return !!s&&Number.isInteger(skillXpCost(id,s[3]))&&!skillReq(id);}

function filteredSkills(){
 const query=skillFilter.query.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 return SKILLS.filter(([id,name,description])=>{
   if(HIDDEN_CATALOG_SKILLS.has(id))return false;
  if(skillFilter.ready&&!skillRequirementsMet(id))return false;
  if(skillFilter.scope==="related"){
   if(!SKILL_BRANCHES.some(branch=>branch.includes(id)&&branch.some(k=>ownsSkill(k))))return false;
  }else if(skillFilter.scope!=="all"&&!(SKILL_AFFINITY[id]||[]).includes(skillFilter.scope))return false;
  const str=(name+" "+description).toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  return !query||str.includes(query);
 });
}
function skillFilterControls(){
 const opt=(value,label)=>'<option value="'+value+'"'+(skillFilter.scope===value?" selected":"")+'>'+esc(label)+'</option>';
 const category=(label,group,items)=>'<optgroup label="'+label+'">'+items.map(([id,name])=>opt(group+":"+id,name)).join("")+'</optgroup>';
 return '<div class="fp-skill-filters">'+
  '<label>Pesquisar Perícia<input type="search" data-skill-search placeholder="Nome ou efeito..." value="'+esc(skillFilter.query)+'"></label>'+
  '<label>Organizar por<select data-skill-scope>'+opt("all","Todas as Perícias")+opt("related","Relacionadas às adquiridas")+
   category("Por Atributo","attr",A)+category("Por Conhecimento","know",K)+category("Por Prática","practice",P)+'</select></label>'+
  '<label class="fp-skill-ready"><input data-skill-ready type="checkbox"'+(skillFilter.ready?" checked":"")+'> Requisitos atingidos</label>'+
  '<p class="fp-skill-filter-hint">Atributos, Conhecimentos e Práticas organizam por requisito ou afinidade temática, não criam requisitos novos. <strong>'+filteredSkills().length+' de '+visibleSkillCount()+'</strong> Perícias exibidas.</p></div>';
}
function syncSkillFilterControls(){
 document.querySelectorAll("[data-skill-scope]").forEach(el=>el.value=skillFilter.scope);
 document.querySelectorAll("[data-skill-ready]").forEach(el=>el.checked=skillFilter.ready);
 document.querySelectorAll("[data-skill-search]").forEach(el=>{if(el!==document.activeElement)el.value=skillFilter.query;});
 document.querySelectorAll(".fp-skill-filter-hint strong").forEach(el=>el.textContent=filteredSkills().length+" de "+visibleSkillCount());
}
function renderWizardSkillCards(){
 const container=$("wizard-skill-cards");
 if(container)container.innerHTML=wizardSkillCardsMarkup();
}

const WEIGHTS={muito_leve:["Muito leve",.5],leve:["Leve",1],medio:["Médio",2],alto:["Pesado",3],extremo:["Muito Pesado",4]};
// A chave de peso continua categórica e compatível com fichas antigas; a carga é calculada separadamente.
const LEGACY_WEIGHT={muito_leve:.0125,leve:.125,medio:.5,alto:1,extremo:2};
const ammoLotLoad=it=>Number(it.ammoLotWeight)===.0125?.5:Number(it.ammoLotWeight)===.125?1:0;
const CATALOG=(window.CODEX_G1_CATALOG||[]).filter(x=>x.grade===1);
// Pictogramas apenas visuais: não fornecem dados, habilidades nem novos requisitos.
const CODEX_SKILL_ICONS=Object.freeze({
 "armas-leves":"arma-adaga","armas-medias":"arma-espada","armas-pesadas":"arma-montante",
 "disparo-elemental":"magia-foco","armas-longo-alcance":"arma-arco","maestria-arremesso-armas":"arma-arremesso",
 "armas-fogo":"arma-pistola","armas-fogo-pesadas":"arma-pistola","pugilismo":"arma-punhos","manejo-perfeito":"arma-espada",
 "maestria-manejo-duplo":"arma-espada","disciplina-avancada":"arma-espada",
 "recuperacao-elemental":"magia-foco","magus":"categoria-elementos","criar-item-foco-magia":"magia-foco","escudo-arcano":"armadura-escudo-arcano",
 "improviso":"magia-circulo","invocacao-elemental":"magia-circulo",
 "pericia-druidica":"categoria-natureza","maestria-druidica":"categoria-natureza","transformacao-elemental":"magia-transformacao",
 "psiquico":"elemento-psiquico","fogo":"elemento-fogo","agua":"elemento-agua","vento":"elemento-ar",
 "terra":"elemento-terra","sagrado":"elemento-sagrado","sangue":"elemento-sangue",
 "trevas":"elemento-trevas","veneno":"elemento-veneno"
});
function codexItemIconId(item){
 const name=String(item?.name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const type=item?.kind||item?.type||"";
 if(type==="shield"||type==="escudo")return "armadura-escudo";
 if(type==="armor"||type==="armadura"){
  if(/muito leve|roupas simples/.test(name)||item.weight==="muito_leve")return "armadura-muito-leve";
  if(/pesada|pesado/.test(name)||item.weight==="alto")return "armadura-pesada";
  if(/media|medio/.test(name)||item.weight==="medio")return "armadura-media";
  return "armadura-leve";
 }
 if(type==="focus"||type==="foco"){
  if(item.soulStone||/pedra da alma/.test(name))return "fonte-alma";
  const el=magicElementId(item.element)||(/item obscuro|amaldicoado|trevas/.test(name)?"trevas":/veneno/.test(name)?"veneno":"");
  return ({vento:"fonte-ar",agua:"fonte-agua",fogo:"fonte-fogo",terra:"fonte-terra",sagrado:"fonte-sagrado",veneno:"fonte-veneno",trevas:"fonte-trevas"})[el]||"magia-foco";
 }
 const exact={"carruagem comum":"viagem-carruagem-comum","carruagem confortavel":"viagem-carruagem-confortavel","carruagem voadora":"viagem-carruagem-voadora","veiculo voador":"viagem-veiculo-voador","veiculo":"patrimonio-veiculo","cavalo":"patrimonio-cavalo","aluguel de cavalo":"patrimonio-cavalo","montaria voadora":"patrimonio-montaria-voadora","animal exotico raro":"patrimonio-animal-raro","moradia simples":"patrimonio-moradia","pernoite em estalagem":"servico-estalagem","diaria de servico especializado":"servico-contratacao","contratacao por um ano":"servico-contratacao"};
 if(exact[name]&&(item.externalPurchase||type==="asset"||type==="service"))return exact[name];
 const kits=["kit-ferraria","kit-alquimia","kit-medicina","kit-arrombamento","kit-cartografia","kit-couraria","kit-carpintaria","kit-engenharia","kit-costura","kit-herbalismo","kit-escrita","kit-escalada","kit-caca","kit-acampamento","kit-cozinha","kit-explorador"];
 const kitId=name.replace(/^kit de /,"kit-");
 if(kits.includes(kitId))return kitId;
 if(type==="weapon"||type==="firearm"||type==="arma"){
  if(/punho|luva|soqueira|manopla/.test(name))return "arma-punhos";
  if(/arco/.test(name))return "arma-arco";
  if(/besta|balestra/.test(name))return "arma-besta";
  const firearmIcon=[[/lanca.granadas/,"equip-lanca-granadas"],[/bacamarte/,"equip-bacamarte"],[/revolver/,"equip-revolver"],[/pistola/,"equip-pistola"],[/mosquete/,"equip-mosquete"],[/fuzil|rifle/,"equip-fuzil"],[/metralhadora/,"equip-metralhadora"],[/escopeta|doze/,"equip-escopeta"]].find(([pattern])=>pattern.test(name));
  if(firearmIcon)return firearmIcon[1];
  if(/lanca|azagaia|naginata|cajado|bastao/.test(name))return "arma-lanca";
  if(/machado|machadinha/.test(name))return "arma-machado";
  if(/montante/.test(name))return "arma-montante";
  if(/adaga|faca|punhal|kunai|shuriken/.test(name))return "arma-adaga";
  if(/espada|katana/.test(name))return "arma-espada";
  if(/arremesso|dardo|chicote/.test(name))return "arma-arremesso";
  return item.die>=12?"arma-montante":item.die>=10?"arma-espada":"arma-adaga";
 }
 return null;
}
function codexIcon(icon,cls="fp-codex-icon"){
 if(!icon||!/^[a-z0-9-]+$/.test(icon))return "";
 return '<img class="'+cls+'" src="../assets/icons/codex/'+icon+'.svg" alt="" aria-hidden="true">';
}
const codexSkillIcon=(id,cls)=>codexIcon(CODEX_SKILL_ICONS[id]||window.CODEX_SKILL_PRESENTATION?.byId[id]?.icon,cls);
const skillRuneHTML=text=>(window.CODEX_SKILL_PRESENTATION?.decorateEscaped(esc(text))||esc(text)).replace(/\b(\d+\s+Manas?)(?=\b)/g,(_,value)=>'<span class="codex-inline-rune">'+codexIcon("status-mana","codex-inline-mana")+value+'</span>');
const codexItemIcon=(item,cls)=>codexIcon(codexItemIconId(item),cls);


/** Organização VISUAL do catálogo: não muda categoria física, dado ou compra. */
const EQUIPMENT_FAMILIES=[
 ["all","Todos os tipos"],["espadas","Espadas"],["adagas","Adagas e facas"],
 ["martelos","Martelos e maças"],["machados","Machados"],["hastes","Lanças e hastes"],
 ["cajados","Cajados e bastões"],["distancia","Longo alcance"],
 ["fogo","Armas de fogo"],["arremesso","Arremesso"],["punhos","Luvas e punhos"],
 ["armas-outros","Outras armas"],["armadura","Armaduras"],["escudo","Escudos"],
 ["foco","Focos"],["ammunition","Munições"],["container","Aljavas e estojos"],
 ["instrument","Instrumentos"],["kit","Kits"],["adventurer","Aventureiro"],["outro","Outros"]
];
const EQUIPMENT_WEIGHT_OPTIONS=[
 ["all","Todos os pesos"],["muito_leve","Muito leve"],["leve","Leve"],
 ["medio","Médio"],["pesado","Pesado"],["extremo","Muito pesado"]
];
function equipmentFamily(item){
 if(item.ammoRole==="container")return "container";
 if(item.ammoRole==="supply")return "ammunition";
 const catalogRow=item.catalogId?CATALOG.find(x=>x.name===item.catalogId):null;
 const kind=item.kind||catalogRow?.kind||item.type||"";
 const n=String(item.name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(kind==="firearm"||item.firearm)return "fogo";
 if(kind==="armor"||kind==="armadura")return "armadura";
 if(kind==="shield"||kind==="escudo")return "escudo";
 if(kind==="focus"||kind==="foco")return "foco";
 if(["ammunition","container","instrument","kit","adventurer"].includes(kind))return kind;
 if(kind!=="weapon"&&kind!=="arma")return "outro";
 if(/arco|besta|zarabatana/.test(n)||(item.properties||[]).includes("À Distância"))return "distancia";
 if(/espada|katana|montante/.test(n))return "espadas";
 if(/martelo|marreta|maca|clava/.test(n))return "martelos";
 if(/machado|machadinha/.test(n))return "machados";
 if(/lanca|azagaia|naginata|alabarda/.test(n))return "hastes";
 if(/cajado|bastao/.test(n))return "cajados";
 if(/faca|adaga|punhal|kunai|shuriken/.test(n))return "adagas";
 if(/luva|manopla|soqueira|punho/.test(n))return "punhos";
 if(/arremesso|dardo/.test(n))return "arremesso";
 return "armas-outros";
}
function equipmentWeight(item){
 const c=String(item.category||"").replace(/-/g,"_");
 if(c==="muito_pesado")return "extremo";
 if(["muito_leve","leve","medio","pesado","extremo"].includes(c))return c;
 if(item.weight==="muito_leve")return "muito_leve";
 if(item.weight==="leve")return "leve";
 if(item.weight==="medio")return "medio";
 if(item.weight==="alto")return "pesado";
 if(item.weight==="extremo")return "extremo";
 return "leve";
}
// Especialização em Maças: Perícia de Armas conforme o PESO é exigida na ativação,
// e não como requisito para comprar Especialização em Maças.
function hammerMasteryRequiredSkill(item){
 if(!item||!["weapon","arma"].includes(item.type))return null;
 const name=String(item.name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(!/martelo|marreta|maca|clava/.test(name))return null;
 return {leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[equipmentWeight(item)]||null;
}
function hammerMasteryCanActivate(item,s=state){
 const required=hammerMasteryRequiredSkill(item);
 return !!required&&ownsSkill("maestria-martelos",s)&&ownsSkill(required,s)&&!skillReq("maestria-martelos",s)&&!skillReq(required,s);
}
// Orçamento de características para um ATAQUE QUE ACERTOU, não executa efeitos ou gasta recursos.
function hammerMasteryOnHit(item,critical=false,payExtra=false,s=state){
 if(!hammerMasteryCanActivate(item,s))return {free:0,paid:0,courageCost:0,maxEffects:0};
 const free=critical?2:1;
 const paid=critical&&payExtra?1:0;
 return {free,paid,courageCost:paid,maxEffects:free+paid};
}
// Identificação conservadora de famílias: o catálogo visual não concede Especialização por proximidade.
function weaponMasteryId(item){
 if(!item||!["weapon","arma"].includes(item.type))return null;
 const name=String(item.name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(item.firearm||/revolver|pistola|mosquete|rifle|metralhadora|escopeta|shotgun|sniper|lanca.granadas/.test(name))return "maestria-armas-fogo";
 if(/martelo|marreta|maca|clava/.test(name))return "maestria-martelos";
 if(/besta/.test(name))return "maestria-bestas";
 if(/arco/.test(name))return "maestria-arcos";
 if(/adaga|faca|punhal|kunai/.test(name))return "maestria-adagas";
 if(/espada|katana|montante/.test(name))return "maestria-espadas";
 if(/machado|machadinha/.test(name))return "maestria-machados";
 if(/lanca|azagaia|naginata|alabarda/.test(name))return "maestria-hastes";
 if(/chicote/.test(name))return "maestria-chicotes";
 if(/cajado|bastao/.test(name))return "maestria-cajados";
 if(/luva|manopla|soqueira|punho/.test(name))return "maestria-punhos";
 if(/funda|zarabatana/.test(name))return "maestria-longo-alcance";
 if(/dardo|shuriken|arremesso/.test(name))return "maestria-arremessos";
 
 return null; // Famílias não classificadas continuam pendentes em vez de ganhar Maestria arbitrária.
}
function weaponMasteryRequiredSkill(item){
 const id=weaponMasteryId(item);
 if(!id)return null;
 if(id==="maestria-martelos")return hammerMasteryRequiredSkill(item);
 if(id==="maestria-armas-fogo")return "armas-fogo";
 if(id==="maestria-punhos")return {leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[equipmentWeight(item)]||null;
 if(["maestria-arcos","maestria-bestas","maestria-longo-alcance"].includes(id))return "armas-longo-alcance";
 if(id==="maestria-arremessos")return "maestria-arremesso-armas";
 return {leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[equipmentWeight(item)]||null;
}
function weaponMasteryCanActivate(item,s=state){
 const id=weaponMasteryId(item),required=weaponMasteryRequiredSkill(item);
 if(!id||!required||!ownsSkill(id,s)||!ownsSkill(required,s)||
   skillReq(id,s)||skillReq(required,s))return false;
 if(id==="maestria-punhos"&&(!ownsSkill("pugilismo",s)||skillReq("pugilismo",s)))return false;
 if(id==="maestria-arremessos"){
  const weightSkill={leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[equipmentWeight(item)];
  if(!weightSkill||!ownsSkill(weightSkill,s)||skillReq(weightSkill,s))return false;
 }
 return id!=="maestria-armas-fogo"||racialOrigin(s)==="humano";
}
function weaponMasteryOnHit(item,critical=false,payExtra=false,s=state){
 if(!weaponMasteryCanActivate(item,s))return {free:0,paid:0,courageCost:0,maxEffects:0};
 const free=critical?2:1,paid=critical&&payExtra?1:0;
 return {free,paid,courageCost:paid,maxEffects:free+paid};
}
function equipmentGroupName(id){return EQUIPMENT_FAMILIES.find(x=>x[0]===id)?.[1]||"Outros";}
function equipmentWeightName(id){return EQUIPMENT_WEIGHT_OPTIONS.find(x=>x[0]===id)?.[1]||"Leve";}
function equipmentMatches(item,family,weight){
 return (family==="all"||equipmentFamily(item)===family)&&
  (weight==="all"||equipmentWeight(item)===weight);
}
function equipmentDetails(item){
 const kind=item.kind||item.type;
 if(item.externalPurchase)return item.rate?item.rate+" VT/km":"Sem Carga corporal";
 if(item.category==="pendente")return "Parâmetros em revisão";
 const weight=equipmentWeightName(equipmentWeight(item));
 const p=item.properties||[];
 const info=[weight];
 if(item.kind)info.push("Carga "+String(item.load??(({"muito-leve":.5,leve:1,medio:2,pesado:3,"muito-pesado":4})[item.category]||1)*(p.includes("Muito Leve")?.5:1)).replace(".",","));
 if(item.die>0)info.push("d"+item.die+" com Perícia");
 if(kind==="armor"||kind==="armadura"){
  info.push("Integridade "+(item.integrity?.max??item.max??0));
  info.push(({muito_leve:"0 DE (legado)",leve:"0 DE",medio:"−1 DE",pesado:"−2 DE",extremo:"−3 DE"})[equipmentWeight(item)]||"DE a conferir");
 }else if(kind==="shield"||kind==="escudo")info.push("Integridade "+(kind==="escudo"?shieldIntegrityDisplay(item).max:(item.integrity?.max??item.max??0))+(kind==="escudo"&&shieldMasteryActive(item)?" (+1 Maestria)":""));
 if(item.range>0)info.push("Alcance "+item.range+" m");
 if(item.kitContainer)info.push("Kit: "+item.kitContainer+" + 20 projéteis");
 if(item.manualAmmoLoad)info.push(item.packSize+" unidades · controle manual");
 if(kind==="container"&&!item.ammoRole&&item.storageCapacity)info.push("Capacidade "+item.storageCapacity+" · controle manual");
 if(item.ammoRole==="container")info.push((item.ammoMix?ammoCount(item.ammoMix)+"/":"")+"20 projéteis");
 if(item.ammoRole==="supply"&&item.ammoMix)info.push(ammoCount(item.ammoMix)+" projéteis");
 if(p.length)info.push(p.join(" · "));
 return info.join(" · ");
}
function preferredQuickAttribute(item){
 if(item.type==="foco"&&(state.attributes.inteligencia||0)>0)return "inteligencia";
 const previous=draft.attribute;
 if(previous?.group==="attr"&&(state.attributes[previous.key]||0)>0)return previous.key;
 const priority=["destreza","forca","agilidade","vigor","inteligencia","influencia"];
 return priority.filter(k=>(state.attributes[k]||0)>0)
  .sort((a,b)=>state.attributes[b]-state.attributes[a])[0]||null;
}
function quickRollItem(id){
 const item=state.items.find(it=>it.id===id&&it.equipped&&["arma","foco"].includes(it.type));
 if(!item){toast("Somente arma ou foco equipado pode iniciar uma rolagem de equipamento.");return;}
 if(manualFirearmProfile(item)){toast("Arma de fogo experimental: resolva disparo e recarga manualmente pelo Livro do Jogador.");return;}
 if(state.pending){toast("Finalize primeiro a rolagem pendente.");return;}
 if(editMode){toast("Conclua a edição antes de rolar.");return;}
 const mode=item.type==="foco"?"conjuracao":"armas";
 if(!combatItem(item,mode).length&&!(mode==="armas"&&projectileFamily(item))){
  toast("O dado de "+item.name+" exige a Perícia de manejo ou foco pertinente; revise a ficha.");return;
 }
 const attr=preferredQuickAttribute(item);
 if(!attr){toast("Selecione um Atributo treinado para rolar com Disciplina.");sheetPage="play";render();return;}
 const de=Number.isInteger(draft.de)?draft.de:1,situation=draft.situation;
 draft=freshDraft();draft.situation=situation;
 draft.base={group:"practice",key:"armas_conjuracao"};
 draft.attribute={group:"attr",key:attr};
 draft.mode=mode;draft.equipmentId=id;draft.de=de;
 sheetPage="play";
 // Arma sugere fontes, mas o rolador só abre por solicitação do jogador.
 if(rpgSessionAvailable())rpgRollOpen=false;
 render();
 if(!rpgSessionAvailable())revealRollComposer("composer-content",{behavior:"smooth",block:"start"});
 toast("Ação preparada com "+item.name+". Ajuste Aptidões e Perícias, depois abra a rolagem.");
}

const RESOURCES=[["ervas","Ervas"],["espolios","Espólios"],["couro","Couro"],["comida","Comida"],["minerios","Minérios"]];
const STARTING_VT=25,LEGACY_STARTING_VT=20; // ECO-03: Selo de Troca único, 0,5 Carga.
// SRD v0.43: dois patamares sem preços oficiais. Sangue está vinculado à Pedra da Alma.
const STONE_CATALOG=[["Fogo","common"],["Água","common"],["Ar","common"],["Terra","common"],["Psíquico","common"],
 ["Veneno","rare"],["Sagrado","rare"],["Trevas","rare"]];
// FOC-07: Psique e Veneno não têm pedras próprias; Trevas é o Item Obscuro (20 VT), cadastrado separadamente no Mercador.
// Preserve STONE_CATALOG para a leitura de compras antigas, mas não ofereça novos registros incompatíveis.
const STONE_FOR_SALE=STONE_CATALOG.filter(([el])=>["Fogo","Água","Ar","Terra","Sagrado"].includes(el));
const ACTIVE_PROPERTIES=new Set(["Envenenar","Contundente","Cortante","Perfurante","Cravar","Enganchar","Elemental","Explosivo","Muito Leve"]);
function weaponCharacteristicSkill(item){
 if(!item||item.type!=="arma")return "";
 if(item.firearm)return "armas-fogo";
 if(projectileFamily(item)||(item.properties||[]).includes("À Distância"))return "armas-longo-alcance";
 return {leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[equipmentWeight(item)]||"";
}
function weaponEffectCandidates(item){
 if(!item||item.type!=="arma"||projectileFamily(item))return [];
 return [...new Set(item.properties||[])].filter(x=>ACTIVE_PROPERTIES.has(x)&&x!=="Envenenar"&&!(item.firearm&&x==="Perfurante")&&(x!=="Cravar"||!item.firearm&&["medio","pesado"].includes(equipmentWeight(item))));
}
function weaponCharacteristicOptions(plan=draft,s=state){
 if(plan.mode!=="armas"||plan.shieldRaise||plan.shieldThrowId||plan.maosLeves||plan.asura||plan.sphereShot)return [];
 const item=s.items.find(x=>x.id===plan.equipmentId&&x.equipped&&x.type==="arma");
 if(!item||projectileFamily(item))return [];
 const skill=weaponCharacteristicSkill(item);
 if(!skill||!ownsSkill(skill,s)||skillReq(skill,s))return [];
 return weaponEffectCandidates(item);
}
function weaponCharacteristicCost(plan=draft,s=state){
 if(!plan.characteristic||!weaponCharacteristicOptions(plan,s).includes(plan.characteristic))return 0;
 const item=s.items.find(x=>x.id===plan.equipmentId);
 return weaponMasteryCanActivate(item,s)?0:1;
}
function canRegisterBloodTransfusion(s=state){
 return ownsSkill("transfusao-sanguinaria",s)&&racialOrigin(s)==="lucker_sangue"&&s.hemomancy.spilled>=3&&s.courage>=1&&s.life>0&&s.life<maxLife(s)&&!s.pending;
}
const SOUND_KEY="codex-roll-sound-v1";
let soundEnabled=true,audioContext=null,tradeDraft=null,tradeOwner=null;
try{soundEnabled=localStorage.getItem(SOUND_KEY)!=="off";}catch(e){}
function soundUI(){const b=document.getElementById("sound-toggle");if(!b)return;b.textContent=soundEnabled?"Som: ligado":"Som: desligado";b.setAttribute("aria-pressed",String(soundEnabled));b.setAttribute("aria-label",soundEnabled?"Silenciar rolagens":"Ativar som de rolagem");}
function playRollSound(){
 if(!soundEnabled)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioContext=audioContext||new AC();
  if(audioContext.state==="suspended")void audioContext.resume();
  const time=audioContext.currentTime;
  for(let i=0;i<3;i++){
   const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=time+i*.055;
   osc.type="triangle";osc.frequency.setValueAtTime([610,460,345][i],t);
   osc.frequency.exponentialRampToValueAtTime([310,240,170][i],t+.065);
   gain.gain.setValueAtTime(.0001,t);
   gain.gain.exponentialRampToValueAtTime(.055,t+.009);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.09);
   osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.1);
  }
 }catch(err){console.warn("Codex: áudio indisponível",err);}
}
function tradeDefault(legacy=NPC_MODE){return {initial:legacy?LEGACY_STARTING_VT:STARTING_VT,seal:legacy?null:STARTING_VT,resources:Object.fromEntries(RESOURCES.map(([k])=>[k,legacy?4:0])),purchases:[],collected:false,manualSpent:0,starterBasic:false,starterPackage:"",
 stonePrices:{common:null,rare:null},stones:[]};}
function hasTradeSeal(s=state){return Number.isSafeInteger(s.trade?.seal)&&s.trade.seal>=0;}
function physicalWallet(s=state){return RESOURCES.reduce((n,[k])=>n+Number(s.trade?.resources?.[k]||0),0);}
function walletValue(s=state){return physicalWallet(s)+(hasTradeSeal(s)?s.trade.seal:0);}
function resourceWeight(s=state){return physicalWallet(s)/10+(hasTradeSeal(s)?.5:0);}
function debitTrade(price,preferred,s=state){
 if(!Number.isSafeInteger(price)||price<0||price>walletValue(s))throw Error("Saldo insuficiente ou preço inválido.");
 const resources={...s.trade.resources},seal=hasTradeSeal(s)?s.trade.seal:null;
 const usedSeal=Math.min(seal??0,price);let due=price-usedSeal;
 const order=[preferred,...RESOURCES.map(([k])=>k)].filter((k,i,a)=>a.indexOf(k)===i);
 for(const k of order){if(!Object.hasOwn(resources,k))continue;const used=Math.min(resources[k],due);resources[k]-=used;due-=used;}
 if(due)throw Error("Saldo inconsistente; compra cancelada.");
 return {resources,seal:seal===null?null:seal-usedSeal};
}
function releasedTradeLoad(price,s=state){return Math.max(0,Math.min(physicalWallet(s),Number(price)-(hasTradeSeal(s)?s.trade.seal:0)))/10;}
const BASIC_PACK_ID="conjunto-basico-aprendiz";
const BASIC_PACK_CONTENTS=[{name:"Pederneira e material para tochas",catalog:"Pederneira"},{name:"Corda de 10 m",catalog:"Corda"},{name:"Saco de Dormir",catalog:"Saco de Dormir"}];
const BASIC_PACK={name:"Conjunto básico de viagem",kind:"adventurer",category:"pesado",grade:1,priceVT:5,properties:[],description:"PROPOSTO: conjunto compacto de 3 Cargas, com pederneira com material para tochas, corda de 10 m e saco de dormir. Não inclui outra mochila."};
const STARTER_PACKS=[
 {id:"guerreiro",name:"Guerreiro",items:["Espada Longa","Armadura Média","Punhal"],price:22,icon:"arma-espada"},
 {id:"guerreiro-pesado",name:"Guerreiro pesado",items:["Marreta","Armadura Média"],price:22,icon:"arma-montante"},
 {id:"guardiao",name:"Guardião",items:["Espada Longa","Armadura Leve","Escudo Médio"],price:20,icon:"armadura-escudo"},
 {id:"arqueiro",name:"Arqueiro",items:["Arco Curto","Armadura Leve"],price:24,icon:"arma-arco"},
 {id:"conjurador",name:"Conjurador",items:["Pedra Elemental Leve","Armadura Leve"],price:20,icon:"magia-foco"},
 {id:"ferreiro",name:"Ferreiro",items:["Kit de Ferraria","Armadura Média","Bastão Leve"],price:22,icon:"categoria-artesao"},
 {id:"alquimista",name:"Alquimista",items:["Kit de Alquimia","Armadura Leve","Punhal","Frasco Vazio"],price:20,icon:"categoria-alquimia"},
 {id:"ladrao",name:"Ladrão",items:["Kit de Arrombamento","Armadura Leve","Kunai","Bolsa de Cintura"],price:20,icon:"categoria-furtividade"},
 {id:"medico",name:"Médico",items:["Kit de Medicina","Armadura Leve","Bastão Leve","Frasco Vazio"],price:20,icon:"categoria-recuperacao"},
 {id:"bardo",name:"Bardo",items:["Instrumento Musical Médio (à escolha)","Armadura Leve"],price:20,icon:"categoria-apresentacao"},
 {id:"explorador",name:"Explorador",items:["Kit de Cartografia","Lança","Armadura Leve"],price:20,icon:"categoria-coleta"}
];
const STARTER_SOURCE_ELEMENTS=[...STONE_FOR_SALE.map(([el])=>el),"Veneno","Trevas"];
function starterSourceRow(element,s=state){
 return element==="Veneno"?merchantConsultationRows().find(x=>x.element==="veneno"):merchantStoneRow(element,s);
}
function starterPackQuote(id,s=state,element="Fogo"){
 const pack=id==="basic"?{id,name:BASIC_PACK.name,items:[],price:5}:STARTER_PACKS.find(p=>p.id===id);
 if(!pack)return null;
 const basic=id==="basic"||!s.trade.starterBasic;
 const entries=pack.items.map(name=>name==="Pedra Elemental Leve"?starterSourceRow(element,s):CATALOG.find(x=>x.name===name));
 if(entries.some(row=>!row||row.legacy||row.status==="PENDENTE"||row.category==="pendente"||!(row.priceVT>0)))return null;
 const rows=entries.flatMap(catalogPurchaseRows);
 if(entries.some(row=>!catalogPurchaseRows(row).length))return null;
 const price=rows.reduce((n,row)=>n+row.priceVT,0)+(basic?BASIC_PACK.priceVT:0);
 return {pack,basic,entries,rows,price,added:rows.reduce((n,row)=>n+Number(row.load||0),0)+(basic?3:0)};
}
function starterPackPlan(id,s=state,element="Fogo"){
 if(s.trade.starterPackage||(id==="basic"&&s.trade.starterBasic))return null;
 return starterPackQuote(id,s,element);
}
function professionKitContentsMarkup(row){
 if(row.kind!=="kit"||!row.kitContents?.length)return "";
 const list=items=>'<ul class="fp-kit-components">'+items.map(item=>'<li>'+esc(item)+'</li>').join("")+'</ul>';
 return '<div class="fp-kit-components-block"><strong>Conteúdo do kit</strong>'+list(row.kitContents)+(row.kitExamples?.length?'<small>Exemplos de ferramentas (proposta de playtest):</small>'+list(row.kitExamples):"")+'<small>Preço e Carga do kit completo; não são compras separadas. Quantidades não especificadas.</small></div>';
}
function starterPackContentsMarkup(plan){
 if(!plan)return '<p class="fp-muted">Composição indisponível no catálogo.</p>';
 const line=row=>'<li><div><strong>'+codexItemIcon(row)+esc(row.name)+'</strong>'+(row.description?'<small>'+esc(row.description)+'</small>':'')+professionKitContentsMarkup(row)+'</div><span>'+(row.priceVT==null?'Sem preço avulso definido':row.priceVT+' VT avulso')+'</span></li>';
 const basicRows=BASIC_PACK_CONTENTS.map(x=>{const row=CATALOG.find(c=>c.name===x.catalog&&!c.legacy);return {...row,...x};});
 const known=basicRows.reduce((n,row)=>n+Number(row.priceVT||0),0);
 return '<div class="fp-pack-contents"><h5>Conteúdo do pacote</h5>'+
 (plan.basic?'<div class="fp-pack-basic"><div class="fp-pack-basic-title"><strong>Conjunto básico de viagem</strong><span>5 VT · 3 Cargas</span></div><ul class="fp-pack-items">'+basicRows.map(line).join("")+'</ul><small>Total avulso: '+known+' VT (material para tochas incluído na pederneira). O conjunto possui preço próprio de 5 VT e Carga compacta de 3 (playtest); os valores avulsos não são somados à compra. Não inclui outra mochila.</small></div>':'<p class="fp-muted">Conjunto básico já adquirido; não será cobrado novamente.</p>')+
 (plan.rows.length?'<ul class="fp-pack-items">'+plan.rows.map(line).join("")+'</ul>':'')+
 '<div class="fp-pack-total"><strong>Total da composição exibida</strong><strong>'+plan.price+' VT · '+pad(plan.added)+' Cargas</strong></div></div>';
}
function starterPackMarkup(){
 if(NPC_MODE||state.creationLocked)return "";
 const plans=[{id:"basic",name:BASIC_PACK.name,price:5,items:[],icon:"status-inventario"},...STARTER_PACKS].map(p=>({p,quote:starterPackQuote(p.id,state,merchantView.packElement)})).sort((a,b)=>(a.quote?.price??Infinity)-(b.quote?.price??Infinity)||a.p.name.localeCompare(b.p.name,"pt-BR"));
 return '<section class="fp-wiz-vt-section"><h4>Pacotes de Aprendiz</h4><p>Opcionais · propostas de playtest. Não concedem XP, Perícias ou classes. O conjunto básico compacto de 3 Cargas inclui pederneira com material para tochas, corda de 10 m e saco de dormir, sem outra mochila.</p>'+
 plans.map(({p,quote})=>{
  const plan=starterPackPlan(p.id,state,merchantView.packElement),available=!!plan&&walletValue()>=plan.price&&!merchantResourceDraftChanged()&&!state.pending;
  const acquired=p.id==="basic"?state.trade.starterBasic:state.trade.starterPackage===p.id;
  const receipt=acquired?state.trade.purchases.find(x=>x.name==="Pacote: "+p.name||x.name.startsWith("Pacote: "+p.name+" · ")):null;
  const status=acquired?(p.id==="basic"&&!receipt?"Já incluído":"Adquirido"):state.trade.starterPackage?"Outro pacote escolhido":!quote?"Indisponível":"";
  const names=p.id==="basic"?"Pederneira com material para tochas, corda, saco de dormir":quote?.entries.map(x=>x.kitContainer?x.name+" + "+x.kitContainer+" + 20 projéteis":x.name).join(", ")||p.items.join(", ");
  const after=plan?loadUsed()+plan.added-releasedTradeLoad(plan.price):0;
  const sourceNote=p.id==="conjurador"?"Fonte avulsa, sem suporte; preços comuns e Carga/Mana experimentais. ":"";
  return '<details class="fp-wiz-shop-item fp-shop-compact"'+(p.id==="conjurador"&&merchantView.openPack?' open':'')+'><summary class="fp-shop-summary"><img width="24" height="24" src="../assets/icons/codex/'+esc(p.icon)+'.svg" alt=""><strong>'+esc(p.name)+(status?' <span class="fp-pack-status">'+esc(status)+'</span>':'')+'</strong><small>'+esc(names||"Conjunto básico de viagem")+'</small><b>'+(quote?quote.price+' VT':'—')+'</b></summary><div class="fp-shop-expand">'+
   (!plan&&quote?'<p class="fp-muted">Composição de referência pelos valores atuais; não representa uma nova cobrança nem o histórico da compra.</p>':'')+
   (receipt?'<p class="fp-muted">Compra registrada: '+esc(receipt.name)+' · '+receipt.price+' VT.</p>':'')+
   starterPackContentsMarkup(quote)+
   (plan?'<p>Inclui '+(plan.basic?"o conjunto básico":"somente os itens de profissão (básico já adquirido)")+'. '+(walletValue()>=plan.price?'Saldo após compra: '+(walletValue()-plan.price)+' VT. ':'Saldo insuficiente: faltam '+(plan.price-walletValue())+' VT. ')+sourceNote+'Carga estimada: '+pad(after)+' / '+capacity()+' Cargas'+(after>=capacity()?' · Sobrecarga':'')+'. Distribuição entre corpo e mochila deve ser conferida.</p>':'<p>'+esc(status||"Pacote indisponível")+'.</p>')+
   (p.id==="conjurador"?'<label>Fonte elemental <select data-merchant-field="packElement">'+STARTER_SOURCE_ELEMENTS.map(el=>'<option value="'+esc(el)+'"'+(merchantView.packElement===el?' selected':'')+'>'+esc(el)+' · '+starterSourceRow(el).priceVT+' VT</option>').join("")+'</select></label>':"")+
   '<button type="button" data-action="wizard-buy-starter-pack" data-pack="'+esc(p.id)+'"'+(available?'':' disabled')+'>'+esc(acquired?"Já adquirido":"Adquirir pacote")+'</button></div></details>';
 }).join("")+'</section>';
}
function buyStarterPack(id){
 if(NPC_MODE||state.creationLocked||viewMode!=="builder"||wizardStep!==2)return;
 let plan=starterPackPlan(id,state,merchantView.packElement);if(!plan||walletValue()<plan.price||merchantResourceDraftChanged()||state.pending){toast("Pacote indisponível, saldo insuficiente ou distribuição não confirmada.");return;}
 if(state.trade.purchases.length>=150){toast("Limite de compras atingido.");return;}
 const items=[];
 if(plan.basic){const item=normalizedCatalogItem(BASIC_PACK);item.catalogId=BASIC_PACK_ID;items.push(item);}
 for(const row of plan.entries){
  if(row.kitContainer){
   const [weapon,container,ammo]=catalogPurchaseRows(row),mix=chooseAmmoMix(ammo.ammoFamily);if(!mix)return;
   items.push(normalizedCatalogItem(weapon),normalizedCatalogItem({...container,ammoMix:mix}));
  }else {const item=normalizedCatalogItem(row);if(row.focusPurchaseLabel)item.name=row.focusPurchaseLabel;items.push(item);}
 }
 if(state.items.length+items.length>150){toast("Inventário cheio.");return;}
 const after=loadUsed()+items.reduce((n,it)=>n+itemLoad(it),0)-releasedTradeLoad(plan.price);
 if(!confirm("Comprar "+plan.pack.name+" por "+plan.price+" VT?\nSaldo: "+(walletValue()-plan.price)+" VT. Carga: "+pad(after)+"/"+capacity()+"."+(after>=capacity()?"\nATENÇÃO: sobrecarga.":"")+"\n"+(id==="conjurador"?plan.entries.find(x=>x.elementalStone)?.name+"\n":"")+"Itens entram no inventário; confira a distribuição e equipe manualmente. A composição é proposta de playtest."))return;
 Object.assign(state.trade,debitTrade(plan.price,wizardTradePreferred));
 if(plan.basic)state.trade.starterBasic=true;
 if(id!=="basic")state.trade.starterPackage=id;
 state.trade.purchases.push({name:"Pacote: "+plan.pack.name+(id==="conjurador"?" · "+plan.entries.find(x=>x.elementalStone)?.name:""),price:plan.price});
 state.items.push(...items);render();save();toast("Pacote adquirido; confira equipamentos e Carga.");
}
function weaponTrained(item){
 if(!item||item.type!=="arma")return false;
 const skills=allOwnedSkills(),cat=item.category||({leve:"leve",medio:"medio",alto:"pesado"}[item.weight]||"leve");
 if(item.firearm)return skills.includes("armas-fogo");
 if((item.properties||[]).includes("À Distância"))return skills.includes("armas-longo-alcance");
 return skills.includes({leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[cat]);
}
function combatItem(item,mode){
 // Foco pode estar somente no inventário para conjurar; armas ainda exigem estar equipadas.
 if(!item||!(item.equipped||(mode==="conjuracao"&&item.type==="foco"))||!["arma","foco"].includes(item.type))return [];
 if(!((item.grade||1)<= (state.level>=20?4:state.level>=10?3:state.level>=5?2:1)))return [];
 const skills=allOwnedSkills(),properties=item.properties||[],range=properties.includes("À Distância");
 const cat=item.category||({leve:"leve",medio:"medio",alto:"pesado"}[item.weight]||"leve");
 const die=item.firearm&&[6,10,12].includes(item.die)?item.die:({leve:6,medio:10,pesado:12}[cat]||0);
 const reduced={6:4,10:6,12:10}[die]||0;
 if(!die)return [];
 if(mode==="conjuracao"){
  // SRD v0.89: apenas o Grau da magia adiciona seu dado, nunca o foco.
  return [];
 }
 if(mode!=="armas"||item.type!=="arma")return [];
 if(item.firearm)return manualFirearmProfile(item)?[]:skills.includes("armas-fogo")?[die]:[];
 if(range){
  if(!skills.includes("armas-longo-alcance"))return reduced?[reduced]:[];
  const double=item.name.toLowerCase()==="besta de uma mão"&&skills.includes("armas-leves");
  return double?[die,die]:[die];
 }
 const id={leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[cat];
 return id?(skills.includes(id)?[die]:reduced?[reduced]:[]):[];
}
function effectiveWeaponRange(item,skills=allOwnedSkills()){
  const base=Math.max(0,Number(item?.range)||0);
  if(!base||item?.type!=="arma"||!skills.includes("olhos-de-aguia"))return base;
  const eligible=item.firearm?skills.includes("armas-fogo"):
   (item.properties||[]).includes("À Distância")&&skills.includes("armas-longo-alcance");
  return base+(eligible?8:0);
 }
 function normalizedCatalogItem(entry){
 const type=entry.kind==="armor"?"armadura":entry.kind==="shield"?"escudo":entry.kind==="focus"?"foco":entry.kind==="kit"||entry.kind==="instrument"?"ferramenta":entry.kind==="weapon"||entry.kind==="firearm"?"arma":"outro";
 const weight=entry.category==="muito-leve"?"muito_leve":entry.category==="muito-pesado"?"extremo":entry.category==="pesado"?"alto":entry.category==="medio"?"medio":"leve";
 return normalizeItem({name:entry.name,type,weight,category:entry.category,grade:entry.grade,qty:1,
  max:entry.integrity?.max||0,hp:entry.integrity?.value||0,equipped:false,
  manualAmmoLoad:entry.manualAmmoLoad,ammoRole:entry.ammoRole,ammoFamily:entry.ammoFamily,ammoTypes:entry.ammoTypes,ammoLotWeight:entry.ammoLotWeight,ammoMix:entry.ammoMix,position:entry.position,hands:entry.hands,
  die:entry.die||0,range:entry.range||0,priceVT:entry.priceVT||0,properties:entry.properties||[],
  element:entry.element||"",elementalStone:!!entry.elementalStone,firearm:entry.kind==="firearm",catalogId:entry.name,
  durability:entry.durability?.value||0,durabilityMax:entry.durability?.max||0,
  packSize:entry.packSize||0,ammoRemaining:entry.packSize||0,storageCapacity:entry.storageCapacity||0,description:entry.description||""});
}

const SITUATIONS={normal:["Normal",0,0],vantagem:["Vantagem (+1A)",0,1],desvantagem:["Desvantagem (−1A)",0,-1],absoluta:["Vantagem absoluta (+1E)",1,0],extrema:["Vantagem Extrema (+2E)",2,0],desv_absoluta:["Desvantagem absoluta (−1E)",-1,0],sorte:["Desvantagem Extrema (−2E)",-2,0]};
const $=id=>document.getElementById(id),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));
const key=x=>x?x.group+"."+x.key:"";
const same=(a,b)=>!!a&&!!b&&key(a)===key(b);
const pad=n=>Number(n).toLocaleString("pt-BR",{maximumFractionDigits:4});
const getId=()=>typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():"item-"+Date.now()+"-"+Math.floor(Math.random()*1e6);
const TEMP_EFFECTS=[["blessing","Bênção","Atributos +G"],["affliction","Aflição","Atributos −G"],["trauma","Trauma","Práticas −G"],["poison","Veneno","Penalidade de Saúde"],["numb","Entorpecido","Conhecimentos −G"]];
function effectGrade(value){const n=Number(value);return Number.isSafeInteger(n)&&n>0?n:0;}
function normalizeTempEffects(value){return Object.fromEntries(TEMP_EFFECTS.map(([k])=>[k,effectGrade(value?.[k])]));}
function activeEffect(k,s=state){if(NPC_MODE)return 0;if(s.race==="runa_espinhos"&&(k==="poison"||k==="numb"))return 0;return effectGrade(s.tempEffects?.[k]);}
const DRUID_FORMS={pequena:{count:0,bonus:0,mana:1,courage:0,charges:0},media:{count:1,bonus:2,mana:1,courage:1,charges:0},grande:{count:2,bonus:3,mana:1,courage:1,charges:3},gigante:{count:2,bonus:4,mana:2,courage:1,charges:3}};
function druidBonus(id,s=state){const f=s.transformation;return f?.kind==="animal"&&f.version===2&&f.attributes?.includes(id)?DRUID_FORMS[f.size]?.bonus||0:0;}
function druidActive(s=state){return s.transformation?.kind==="animal"&&s.transformation.version===2;}
const DRUID_WEIGHTS=Object.freeze({pequena:"leve",media:"medio",grande:"pesado",gigante:"pesado"});
function druidWeight(s=state){return druidActive(s)?DRUID_WEIGHTS[s.transformation.size]??null:null;}
function druidGiant(s=state){return druidActive(s)&&s.transformation.size==="gigante";}
function druidForms(s=state){if(NPC_MODE||!["pericia-druidica","criar-item-foco-magia","terra"].every(id=>ownsSkill(id,s)))return [];return ["pequena","media","grande",...(ownsSkill("maestria-druidica",s)&&s.attributes.inteligencia>=6&&s.knowledges.astronomia>=2?["gigante"]:[])];}
function druidRevert(s=state){if(!druidActive(s))return;const bonus=s.transformation.lifeBonus||0;s.transformation=null;s.life=clamp(s.life-bonus,0,maxLife(s));s.concentrations=concentrationRows(s).filter(r=>r.id!=="druidic-form");if(s===state)draft=freshDraft();}
function druidTransform(size,attributes,focusId){if(!state.creationLocked||state.pending||editMode||druidActive()||!druidForms().includes(size)||state.life<=0)return toast("Forma indisponível.");const f=DRUID_FORMS[size];if(attributes.length!==f.count||new Set(attributes).size!==f.count||attributes.some(id=>!A.some(([k])=>k===id)))return toast("Escolha "+f.count+" Atributos distintos.");if(manaAvailable()<f.mana||state.courage<f.courage)return toast("Mana ou Coragem insuficiente.");const focus=state.items.find(it=>it.id===focusId&&focusMatches(it,"terra")&&focusCapacity(it)===3&&Math.min(it.focusCharges,freeFocusCeiling(it))>=3);if(f.charges&&!focus)return toast("Exige foco Grande de Terra com três cargas livres.");const life=maxLife(),mana=manaAvailable();state.transformation={kind:"animal",version:2,size,attributes};const bonus=maxLife()-life;state.transformation.lifeBonus=bonus;state.life+=bonus;state.courage-=f.courage;if(f.charges)focus.focusCharges-=f.charges;setPrimordialMana(mana-f.mana);state.concentrations=[...concentrationRows(),{id:"druidic-form",skill:"pericia-druidica",name:"Forma Druídica — "+size,elements:[],effects:"+"+f.bonus+"G em "+attributes.map(id=>label("attr",id)).join(", "),primordial:f.mana,foci:[],force:0,integrity:null,integrityMax:null}];draft=freshDraft();save();render();$("fp-druidic-dialog")?.close();}
function openDruidic(){if(state.pending||editMode)return;if(druidActive()){druidRevert();save();render();return;}const forms=druidForms();if(!forms.length)return;let d=$("fp-druidic-dialog");if(!d){d=document.createElement("dialog");d.id="fp-druidic-dialog";d.className="fp-concentration-dialog";document.body.append(d);}const labels={pequena:"Pequena · 1 Mana",media:"Média · 1 Mana + 1 Coragem · 1 Atributo +2G",grande:"Grande · 1 Mana + 1 Coragem + 3 Terra · 2 Atributos +3G",gigante:"Gigante · 2 Mana + 1 Coragem + 3 Terra · 2 Atributos +4G"};d.innerHTML='<div class="fp-concentration-heading"><h3>Transformação Druídica</h3><button type="button" data-action="druid-close">Fechar</button></div><label>Forma <select id="fp-druid-size">'+forms.map(id=>'<option value="'+id+'">'+labels[id]+'</option>').join("")+'</select></label><p>Escolha a quantidade de Atributos indicada na forma.</p>'+A.map(([id,name])=>'<label><input type="checkbox" name="druid-attribute" value="'+id+'"> '+esc(name)+'</label>').join(" ")+'<label>Foco Grande de Terra <select id="fp-druid-focus"><option value="">Nenhum</option>'+state.items.filter(it=>focusMatches(it,"terra")&&focusCapacity(it)===3).map(it=>'<option value="'+esc(it.id)+'">'+esc(it.name)+' · '+it.focusCharges+' cargas</option>').join("")+'</select></label><button type="button" data-action="druid-confirm">Transformar</button>';d.showModal();}

function effectiveGrade(group,id,s=state){
 const base=Number(s[SOURCE_PROPS[group]]?.[id]||0);
 const delta=group==="attr"?activeEffect("blessing",s)-activeEffect("affliction",s):group==="practice"?-activeEffect("trauma",s):group==="know"?-activeEffect("numb",s):0;
 return Math.min(6,Math.max(0,base+(druidActive(s)?0:delta)))+(group==="attr"?druidBonus(id,s):0);
}
// Envenenamento não retira Vida; limiares da Vida atual, não da máxima.
function poisonHealthStage(life,count){
 if(life<=0||count<=0)return 0;
 if(life===2||count>=12)return 3;
 if(count>=life)return 2;
 if(count>=Math.ceil(2*life/3))return 1;
 return 0;
}
function availableTempEffects(s=state){
 return TEMP_EFFECTS.filter(([k])=>!activeEffect(k,s)&&!(s.race==="runa_espinhos"&&(k==="poison"||k==="numb")));
}
function canEditTempEffects(){return !state.pending&&!editMode&&!NPC_MODE;}
function changeTempEffect(k,delta){
 if(!canEditTempEffects()||!TEMP_EFFECTS.some(([id])=>id===k)||state.race==="runa_espinhos"&&["poison","numb"].includes(k))return false;
 const next=Math.max(0,activeEffect(k)+delta);if(!Number.isSafeInteger(next))return false;
 state.tempEffects??=normalizeTempEffects();state.tempEffects[k]=next;
 renderVitals();renderComposer();save();return true;
}
function renderTempEffects(){
 const root=$("rpg-temp-effects");if(!root)return;
 const locked=!canEditTempEffects(),available=availableTempEffects();
 const active=TEMP_EFFECTS.filter(([k])=>activeEffect(k)>0);
 const options=available.map(([k,name])=>'<option value="'+k+'">'+esc(name)+'</option>').join("");
 const selector='<select id="rpg-effect-select" class="fp-effect-select" aria-label="Adicionar Buff ou Debuff"'+(locked||!available.length?' disabled':'')+'><option value="">'+(available.length?'Adicionar efeito…':'Todos os efeitos disponíveis aplicados')+'</option>'+options+'</select>';
 const rows=active.map(([k,name,hint])=>{
  const n=activeEffect(k),unit=k==="poison"?"Acúm.":"Grau",disabled=locked?' disabled':'';
  return '<div class="fp-temp-effect is-active" data-effect-kind="'+k+'"><div class="fp-effect-info"><strong>'+esc(name)+'</strong><small>'+esc(hint)+'</small></div><div class="fp-effect-stepper" role="group" aria-label="'+esc("Intensidade de "+name)+'"><button type="button" class="fp-secondary" data-action="temp-effect-step" data-id="'+k+'" data-delta="-1" aria-label="'+esc("Reduzir "+name+" em 1")+'" title="'+(n===1?"Remover efeito":"Reduzir em 1")+'"'+disabled+'>−</button><span class="fp-effect-count" aria-label="'+esc(unit+" "+n)+'"><small>'+unit+'</small><b>'+n+'</b></span><button type="button" class="fp-secondary" data-action="temp-effect-step" data-id="'+k+'" data-delta="1" aria-label="'+esc("Aumentar "+name+" em 1")+'" title="Aumentar em 1"'+disabled+'>+</button></div></div>';
 }).join("");
 root.innerHTML=selector+(rows?'<div class="fp-active-effects">'+rows+'</div>':'<p class="fp-effects-empty">Nenhum efeito ativo.</p>');
}
function defaultState(){return{
 schema:"codex-html-playtest-v1",racialRulesRevision:"2026-12-02",name:"",concept:"",origin:"",race:"humano",pendingMixedRace:"",pureElement:"",runeElements:["",""],racialInitialAttributes:[],perseverancaUsed:false,runeShieldFreeUsed:false,virtue:"",personality:"",portrait:"",
 level:1,attributes:{},knowledges:{},practices:{},skills:[],weaponFocus:"leve",creationLocked:false,creationBudgetSnapshot:null,
 xpEarned:0,legacyXPRefund:0,xpHistory:[],life:4,courage:10,courageRoundSpent:0,primordialMana:null,primordialManaCapacity:null,xp:0,
 smallCompanion:{present:false,name:"",species:"outro"},
 items:[],trade:tradeDefault(),memorizedElements:[],sceneMagicConditions:{},transformation:null,concentrations:[],elementalCrystal:{element:"",quantity:0},spiritualSpheres:{count:0,createdThisRound:0},notes:"",lore:"",conditionsText:"",statusNotes:{},personalSituation:"normal",tempEffects:normalizeTempEffects(),pending:null,history:[],
 hemomancy:{spilled:0,extracted:0,selfBleeding:false,usedThisTurn:false,boostKind:"",boostPayment:"",directLifeResolved:false}
};}
let state=defaultState(),draft=null,toastTimer=null,wizardStep=0,wizardReached=0,viewMode="builder",editMode=false;
let playerSheets=[],activePlayerSheetId="";
let wizardCategory="",wizardTab="attr",wizardMode="genetic",wizardAdvanced=false;
let wizardStarterPhase="attr",wizardStarterAttribute="",wizardStarterTraining="",wizardStarterPurchased="";
let wizardShopCategory="all",wizardShopWeight="all",wizardTradePreferred="ervas";
let tradeShopType="all",tradeShopWeight="all",inventoryType="all",inventoryWeight="all";
let sheetPage="play",geneFilter="related",geneSelected="",geneSearch="",geneListOpen=false,geneListOwned=false;
let geneShowFuture=false,geneDraft=new Map(),genePendingSkills=new Set(),geneInspectorOpen=false;
const WIZARD_STEPS=[
 ["Identidade","Quem é seu Aprendiz?","Nome, raça e conceito"],
 ["Escolhas iniciais","Atributo e formação","1 Atributo + 1 Conhecimento ou Prática"],
 ["VT e Equipamentos","Seu patrimônio inicial","Distribua recursos e escolha itens"],
 ["Distribuir XP","Compre graus e Perícias","Codex Genético por padrão; listas opcionais"],
 ["Revisão","Sua história começa aqui","Confira e confirme a ficha"]
];
// Metadados usados na etapa 3 para explicar as abas do visualizador padrão.
// Restaurados após a separação do guia de escolhas individuais (etapa 2).
const WIZARD_CATEGORIES=[
 {id:"attr",title:"Atributos",description:"Capacidades fundamentais do Aprendiz. Permitem ações físicas, mentais e sociais pertinentes.",dice:"Grau 0: 1d4 · Grau 1: 1d6",cost:"Grau 1: 1 XP"},
 {id:"know",title:"Conhecimentos",description:"Estudo, investigação e compreensão de assuntos especializados.",dice:"Grau 0: 1d6 · Grau 1: 1d10",cost:"Grau 1: 2 XP"},
 {id:"practice",title:"Práticas",description:"Treinamento e execução de técnicas. Disciplina é uma Prática única.",dice:"Grau 0: 1d6 · Grau 1: 1d10",cost:"Grau 1: 2 XP"}
];
// Exemplos didáticos de uso, sem criar efeitos ou bônus de regras.
const WIZARD_ATTRIBUTE_GUIDE={
 forca:["Potência física","Empurrar, erguer, carregar e aplicar força em ações pertinentes.","Para quem deseja enfrentar desafios de esforço e potência corporal."],
 agilidade:["Movimento e reação","Mover-se, reagir, reposicionar-se e evitar ameaças.","Contribui à DE defensiva em conjunto com Vigor, além do deslocamento."],
 destreza:["Precisão e coordenação","Manipular objetos, executar movimentos finos e agir com precisão.","Contribui para ações que dependem de coordenação e deslocamento, não para DE natural."],
 inteligencia:["Raciocínio e compreensão","Analisar situações, interpretar pistas e resolver problemas lógicos.","Pode combinar com estudos pertinentes, sem habilitar efeitos automaticamente."],
 influencia:["Presença e interação","Comunicar, convencer, negociar e liderar em situações sociais.","Para caminhos sociais, expressivos e de liderança."],
 vigor:["Resistência física","Suportar cansaço, esforço prolongado e condições adversas.","Na DE base, soma com Agilidade e então divide por 2. Contribui para a Vida."]
};
const WIZARD_TRAINING_GUIDE={
 "know:protecao":["Estudo das defesas","Compreender proteção, armaduras e formas de reduzir riscos.","Não concede defesa automática."],
 "know:astronomia":["Estudo do céu","Observar astros, ciclos e fenômenos celestes.","Interpretação de informações astronômicas pertinentes."],
 "know:medicina":["Estudo do corpo","Reconhecer ferimentos, sinais e formas de tratamento.","Diagnóstico e cuidados conforme a ação."],
 "know:alquimia":["Estudo de substâncias","Analisar materiais, misturas e transformações.","Compreensão de composições e processos alquímicos."],
 "know:engenharia":["Estudo de estruturas","Investigar mecanismos, construções e projetos.","Examinar ou planejar soluções técnicas."],
 "know:erudicao":["Estudo e cultura","Pesquisar histórias, textos, tradições e saberes diversos.","Interpretação de informações e pesquisa."],
 "practice:armas_conjuracao":["Treinamento disciplinado","Praticar ações marciais e mágicas segundo suas habilitações.","Disciplina é uma única Prática; efeitos específicos exigem Perícias."],
 "practice:atletismo":["Treinamento corporal","Correr, saltar, escalar e superar obstáculos físicos.","Movimentos e esforços treinados."],
 "practice:furtividade":["Treinamento discreto","Ocultar-se e mover-se sem chamar atenção.","Ações furtivas pertinentes."],
 "practice:artesao":["Treinamento de ofício","Criar, ajustar e reparar objetos com técnicas aprendidas.","Fabricação e trabalho manual."],
 "practice:apresentacao":["Treinamento expressivo","Atuar, discursar, cantar e realizar apresentações.","Performances e expressão treinada."],
 "practice:coleta":["Treinamento de obtenção","Localizar, recolher e extrair recursos de um ambiente.","Obtenção técnica de materiais e recursos."]
};
const freshDraft=()=>({base:null,attribute:null,third:null,mode:"normal",de:1,situation:"normal",quickPrepared:"",
  extraKeep:false,step:false,stepSourceId:"",fulminante:"",attackThrown:false,domarActivate:false,combatBonus:false,weightEnabled:false,attackWeight:"leve",targetWeight:"medio",
  shieldRaise:false,contextOK:false,equipmentId:"",equipmentManual:false,characteristic:"",shotChoice:"",shotActivate:false,multipleShotCost:0,trevas:false,cravarRemovalShieldId:"",cravarRemovalDEConfirmed:false,
  shieldThrowId:"",shieldThrowMeters:8,maosLeves:false,stealthAttack:false,potionResearch:false,asura:false,asuraDieId:"",sphereShot:false,strengthBlessing:0,
  magicComponents:[],magicShield:false,magicShieldElement:"",magicInvocation:false,magicInvocationElement:"",magicConcentrate:false,magicControlIntegrity:"",magicConcentrationMana:0,magicFocusUse:{},magicFocusAcceleration:{},magicConversion:{},magicConditions:{},magicPrimordial:0,magicPredominance:{},magicEnvironmental:{},magicAmbientStates:{},recoverManaOnFinalize:true,magicElement:"",magicSecondElement:"",magicGrade:1,magicFocusId:"",magicSecondFocusId:"",magicCharges:0,magicAmplify:false,magicGradeConfirmed:false,magicTimeConfirmed:false});
// Múltiplas fichas de jogadores compartilham a lógica da ficha, nunca suas compras ou saldos.
// O SAVE_KEY antigo não é apagado: é cópia de segurança da ficha anterior à migração.
function playerSheetKey(id){return PLAYER_SHEET_PREFIX+id;}
function playerSheetId(){return getId().replace(/[^a-zA-Z0-9_-]/g,"").slice(0,90);}
function playerSheetMeta(s,id,createdAt=new Date().toISOString()){
 return {id,name:String(s.name||"").trim().slice(0,70),race:Object.hasOwn(RACES,s.race)?s.race:"humano",
  level:clamp(Math.floor(s.level||1),1,20),createdAt,updatedAt:new Date().toISOString()};
}
function wizardSnapshot(){
 return {version:6,advanced:wizardAdvanced,step:wizardStep,reached:wizardReached,category:wizardCategory,tab:wizardTab,mode:wizardMode,
  starterPhase:wizardStarterPhase,starterAttribute:wizardStarterAttribute,starterTraining:wizardStarterTraining,starterPurchased:wizardStarterPurchased,
  shopCategory:wizardShopCategory,shopWeight:wizardShopWeight,tradePreferred:wizardTradePreferred};
}
function restoreWizard(w={}){
 const oldStep=Math.floor(w.step||0),oldReached=Math.floor(w.reached||oldStep);
 wizardStep=w.version>=4?clamp(oldStep,0,4):w.version>=2?(oldStep>=3?4:clamp(oldStep,0,2)):clamp(oldStep>0?1:0,0,4);
 wizardReached=w.version>=4?clamp(oldReached,wizardStep,4):w.version>=2?(oldReached>=3?4:Math.max(wizardStep,clamp(oldReached,0,2))):wizardStep;
 // v5 reordena etapas sem alterar compras; rascunhos antigos retomam equipamentos.
 if(w.version<5&&wizardStep>=2&&wizardStep<4){wizardStep=2;wizardReached=Math.max(2,wizardReached);}
 wizardCategory=["attr","know","practice"].includes(w.category)?w.category:"";
 wizardTab=["attr","know","practice","skills"].includes(w.tab)?w.tab:(wizardCategory||"attr");
 wizardMode=w.mode==="list"?"list":"genetic";
 wizardAdvanced=w.advanced===true;if(wizardAdvanced&&wizardStep===1)wizardStep=3;
 wizardShopCategory=EQUIPMENT_FAMILIES.some(([id])=>id===w.shopCategory)?w.shopCategory:"all";
 wizardShopWeight=EQUIPMENT_WEIGHT_OPTIONS.some(([id])=>id===w.shopWeight)?w.shopWeight:"all";
 wizardTradePreferred=RESOURCES.some(([k])=>k===w.tradePreferred)?w.tradePreferred:"ervas";
 wizardStarterAttribute=A.some(([k])=>k===w.starterAttribute)?w.starterAttribute:"";
 wizardStarterPurchased=A.some(([k])=>k===w.starterPurchased)?w.starterPurchased:"";
 wizardStarterTraining=[...K.map(([k])=>"know:"+k),...P.map(([k])=>"practice:"+k)].includes(w.starterTraining)?w.starterTraining:"";
 wizardStarterPhase=["attr","training","confirm"].includes(w.starterPhase)?w.starterPhase:"attr";
 if(wizardStarterPhase!=="attr"&&!wizardStarterAttribute)wizardStarterPhase="attr";
 if(wizardStarterPhase==="confirm"&&!wizardStarterTraining)wizardStarterPhase="training";
}
function readPlayerSheet(id){
 if(!/^[a-zA-Z0-9_-]{1,90}$/.test(String(id||"")))return null;
 try{
  const payload=JSON.parse(localStorage.getItem(playerSheetKey(id))||"null");
  return payload?.schema==="codex-jogador-ficha-v1"&&payload.character&&typeof payload.character==="object"?
   payload:null;
 }catch(e){console.warn("Codex: ficha de jogador não pôde ser recuperada",e);return null;}
}
function loadPlayerSheets(){
 if(NPC_MODE)return null;
 try{
  const index=JSON.parse(localStorage.getItem(PLAYER_SHEETS_INDEX)||"null");
  if(!index||!Array.isArray(index.sheets))return null;
  const entries=index.sheets.filter(x=>x&&/^[a-zA-Z0-9_-]{1,90}$/.test(x.id))
   .slice(0,40).map(x=>({id:x.id,name:String(x.name||"").slice(0,70),race:Object.hasOwn(RACES,x.race)?x.race:"humano",
    level:clamp(x.level||1,1,20),createdAt:String(x.createdAt||""),updatedAt:String(x.updatedAt||"")}));
  const ordered=[...entries.filter(x=>x.id===index.activeId),...entries.filter(x=>x.id!==index.activeId)];
  for(const entry of ordered){
   const payload=readPlayerSheet(entry.id);
   if(payload){playerSheets=entries;activePlayerSheetId=entry.id;return payload;}
  }
 }catch(e){console.warn("Codex: índice de personagens inválido; tentativa de recuperação da ficha antiga",e);}
 return null;
}
function renderPlayerSheets(){
 const area=$("player-sheets"),select=$("player-sheet-select"),deleteButton=$("player-sheet-delete");
 if(!area||!select)return;
 area.hidden=NPC_MODE;
 if(NPC_MODE)return;
 select.innerHTML=playerSheets.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name||"Aprendiz sem nome")+
  ' · '+esc(RACES[x.race]?.[0]||"Humano")+' · N'+x.level+'</option>').join("");
 select.value=activePlayerSheetId;
 if(deleteButton)deleteButton.disabled=playerSheets.length<2;
 const note=$("player-sheets-count");
 if(note)note.textContent=playerSheets.length+" "+(playerSheets.length===1?"ficha salva":"fichas salvas")+" neste navegador";
}
function resetPlayerView(wizard={}){
 const technique=$("fp-magic-technique-dialog");if(technique?.open)technique.close();magicTechniqueBefore=null;magicTechniqueKind="";
 rpgRollOpen=false;rpgHistoryOpen=false;rpgPendingSeen=null;rpgHistorySignature="";
 draft=freshDraft();editMode=false;viewMode=state.creationLocked?"sheet":"builder";sheetPage="play";
 tradeDraft=null;tradeOwner=null;merchantView=merchantDefaults();
 geneDraft.clear();genePendingSkills.clear();geneSelected="";geneInspectorOpen=false;geneShowFuture=false;
 geneFilter="related";geneSearch="";geneListOpen=false;geneListOwned=false;
 const spellbook=$("play-skills");if(spellbook){spellbook.innerHTML="";delete spellbook.dataset.initialized;}
 restoreWizard(wizard);
}
function activatePlayerSheet(id){
 if(NPC_MODE||id===activePlayerSheetId)return;
 const payload=readPlayerSheet(id);
 if(!payload){toast("Não foi possível abrir essa ficha. Exporte as outras fichas e verifique o armazenamento.");renderPlayerSheets();return;}
 if(!save()){toast("A ficha atual não pôde ser salva. A troca foi cancelada.");renderPlayerSheets();return;}
 activePlayerSheetId=id;
 state=normalize(payload.character);
 resetPlayerView(payload.wizard||{});
 try{localStorage.setItem(PLAYER_SHEETS_INDEX,JSON.stringify({version:1,activeId:id,sheets:playerSheets}));}
 catch(e){console.warn(e);toast("Não foi possível registrar a seleção da ficha.");}
 syncFields();render();wizardPersist();save();
 window.scrollTo?.({top:0,behavior:"smooth"});
 toast("Ficha selecionada: "+(state.name||RACES[state.race]?.[0]||"Aprendiz")+".");
}
function createPlayerSheet(character=defaultState(),wizard={},label="Nova ficha"){
 if(NPC_MODE)return false;
 if(playerSheets.length>=40){toast("Limite de 40 fichas neste navegador. Exporte e exclua as que não usar.");return false;}
 if(activePlayerSheetId&&!save()){toast("Não foi possível salvar a ficha atual. Criação cancelada.");return false;}
 const next=normalize(character),id=playerSheetId();
 const previous=[...playerSheets],previousActive=activePlayerSheetId;
 const entry=playerSheetMeta(next,id);
 try{
  localStorage.setItem(playerSheetKey(id),JSON.stringify({schema:"codex-jogador-ficha-v1",character:next,wizard}));
  playerSheets.push(entry);activePlayerSheetId=id;
  localStorage.setItem(PLAYER_SHEETS_INDEX,JSON.stringify({version:1,activeId:id,sheets:playerSheets}));
 }catch(e){
  console.warn("Codex: armazenamento sem espaço para outra ficha",e);
  playerSheets=previous;activePlayerSheetId=previousActive;
  try{localStorage.removeItem(playerSheetKey(id));}catch(e){}
  toast("Não foi possível salvar outra ficha. Exporte suas fichas e libere espaço neste navegador.");renderPlayerSheets();
  return false;
 }
 state=next;resetPlayerView(wizard);syncFields();render();wizardPersist();save();
 window.scrollTo?.({top:0,behavior:"smooth"});
 toast(label+" criada. As outras fichas continuam salvas.");
 return true;
}
function deletePlayerSheet(){
 if(NPC_MODE||playerSheets.length<2)return;
 const name=state.name||RACES[state.race]?.[0]||"Aprendiz sem nome";
 if(!confirm('Excluir permanentemente a ficha "'+name+'"? Esta operação não pode ser desfeita. Exporte o JSON antes, se desejar preservá-la.'))return;
 const id=activePlayerSheetId;
 const next=playerSheets.find(x=>x.id!==id),payload=readPlayerSheet(next.id);
 if(!payload){toast("Não foi possível recuperar a outra ficha; exclusão cancelada.");return;}
 const previous=playerSheets;
 playerSheets=playerSheets.filter(x=>x.id!==id);activePlayerSheetId=next.id;
 try{localStorage.setItem(PLAYER_SHEETS_INDEX,JSON.stringify({version:1,activeId:next.id,sheets:playerSheets}));}
 catch(e){playerSheets=previous;activePlayerSheetId=id;toast("Erro ao salvar a lista. Exclusão cancelada.");return;}
 localStorage.removeItem(playerSheetKey(id));
 state=normalize(payload.character);resetPlayerView(payload.wizard||{});syncFields();render();wizardPersist();save();
 toast("Ficha excluída. As demais continuam disponíveis.");
}
function load(){
 let migrated=false,legacyAvailable=false,retiredSkillMigrated=false,racialGrantMigrated=false,racialElementMigrated=false;
 const playerPayload=loadPlayerSheets();
 try{
  const saved=localStorage.getItem(SAVE_KEY);
  const oldRaw=localStorage.getItem(OLD_SAVE_KEY);
  legacyAvailable=!!oldRaw;
  if(playerPayload){
   const raw=playerPayload.character;
   racialGrantMigrated=raw.race==="lucker_puro"&&Array.isArray(raw.racialInitialAttributes)&&raw.racialInitialAttributes.includes("influencia");
   racialElementMigrated=raw.race==="lucker_puro"&&["sangue","trevas","veneno"].includes(raw.pureElement);
   retiredSkillMigrated=Array.isArray(raw.skills)&&raw.skills.some(id=>RETIRED_PROTOTYPES.has(id));
   state=normalize(raw);
  }else if(saved){
   const raw=JSON.parse(saved);
   racialGrantMigrated=raw.race==="lucker_puro"&&Array.isArray(raw.racialInitialAttributes)&&raw.racialInitialAttributes.includes("influencia");
   racialElementMigrated=raw.race==="lucker_puro"&&["sangue","trevas","veneno"].includes(raw.pureElement);
   retiredSkillMigrated=Array.isArray(raw.skills)&&raw.skills.some(id=>RETIRED_PROTOTYPES.has(id));
   state=normalize(raw);
  }
  else if(oldRaw){
   const old=JSON.parse(oldRaw);
   const character=old?.character||old;
   const hasData=character&&typeof character==="object"&&(
    !!String(character.name||"").trim()||
    Object.values(character.attributes||{}).some(v=>Number(v)>0)||
    Object.values(character.sources||{}).some(v=>Number(v)>0)||
    (Array.isArray(character.skills)&&character.skills.length>0));
   if(hasData){
    const converted=fromCreator(old);
    converted.creationLocked=!!String(character.name||"").trim();
    state=normalize(converted);
    migrated=true;
   }
  }
 }catch(e){console.warn("Codex: falha ao recuperar ficha anterior",e);}
 draft=freshDraft();
 try{restoreWizard(playerPayload?.wizard||JSON.parse(localStorage.getItem(WIZARD_KEY)||"{}"));}
 catch(e){restoreWizard({});}
 viewMode=state.creationLocked?"sheet":"builder";
 try{
  const savedTheme=localStorage.getItem(THEME_KEY)||localStorage.getItem("codex-html-ficha-tema-v1");
  if(savedTheme==="light"||savedTheme==="dark")document.documentElement.dataset.theme=savedTheme;
 }catch(e){}
 const themeButton=$("theme-toggle");
 if(themeButton){themeButton.textContent=document.documentElement.dataset.theme==="light"?"☀ Claro":"☾ Escuro";themeButton.setAttribute("aria-pressed",String(document.documentElement.dataset.theme==="light"));}
 syncFields();render();
 if(!NPC_MODE&&!playerPayload){
  const id=playerSheetId();playerSheets=[playerSheetMeta(state,id)];activePlayerSheetId=id;
  if(!save())toast("Exporte sua ficha: armazenamento local indisponível.");
 }
 notifyNpcPreview();
 renderPlayerSheets();
 if($("import-old-creator"))$("import-old-creator").hidden=!legacyAvailable;
 if(migrated||retiredSkillMigrated||racialGrantMigrated||racialElementMigrated){
  // Persistir mudanças somente quando a ficha realmente precisou ser corrigida,
  // evitando repetir remoção/aviso sem necessidade. XP é recontado nas compras.
  save();
  toast(racialElementMigrated?"Lucker Puro: Perícias comuns não são mais concessões iniciais; compras registradas foram preservadas.":racialGrantMigrated?"Lucker Puro: revise os graus registrados; Atributos favorecidos G1 custam 0 XP.":migrated?"Ficha do antigo criador migrada. Dados originais preservados; confira as anotações.":
   "Perícia descontinuada removida da ficha. XP investido liberado para redistribuição.");
 }
}
function normalize(v){
 const s=defaultState();
 if(!v||typeof v!=="object")return s;
 s.lore=typeof v.lore==="string"?v.lore.slice(0,5000):"";
 s.conditionsText=typeof v.conditionsText==="string"?v.conditionsText.slice(0,240):"";
 s.statusNotes=Object.fromEntries(["disadvantages","blessing","affliction","trauma","debuffs"].map(k=>[k,typeof v.statusNotes?.[k]==="string"?v.statusNotes[k].slice(0,240):""]));
 s.personalSituation=Object.hasOwn(SITUATIONS,v.personalSituation)?v.personalSituation:"normal";
 s.tempEffects=normalizeTempEffects(v.tempEffects);
 s.sceneMagicConditions=normalizeSceneMagicConditions(v.sceneMagicConditions);
 s.race=Object.hasOwn(RACES,v.race)?v.race:"humano";
 s.pendingMixedRace=!v.creationLocked&&Object.hasOwn(MIXED_RACE_GROUPS,v.pendingMixedRace)?v.pendingMixedRace:"";
 s.pureElement=PURE_ELEMENTS.some(([id])=>id===v.pureElement)?v.pureElement:"";
 s.runeElements=Array.isArray(v.runeElements)&&v.runeElements.length===2?
  v.runeElements.map(id=>RUNE_ELEMENTS.some(([k])=>k===id)?id:""):["",""];
 // Guardar o segundo elemento histórico como dado legado, sem continuá-lo como Perícia gratuita.
 if(s.runeElements[0]===s.runeElements[1]&&s.runeElements[0])s.runeElements[1]="";
 s.perseverancaUsed=!!v.perseverancaUsed;
 s.runeShieldFreeUsed=!!v.runeShieldFreeUsed;
 for(const id of ["name","concept","origin","virtue","personality","notes"]){
  if(typeof v[id]==="string")s[id]=v[id].slice(0,id==="notes"?5000:100);
 }
 // Preservar escolha antiga da origem sem converter em Perícia paga ou retirar skills compradas.
 if(racialOrigin(s)==="lucker_puro"&&["sangue","trevas","veneno"].includes(v.pureElement)&&
    !s.notes.includes("Elemento de origem Lucker Puro (legado):")){
  const legacyName=({sangue:"Sangue",trevas:"Trevas",veneno:"Veneno"})[v.pureElement];
  s.notes=(s.notes+"\nElemento de origem Lucker Puro (legado): "+legacyName+
   " deixou de ser gratuito. Escolha de origem desativada, sem aquisição de Perícia nem cobrança de XP. Perícias compradas com XP permanecem na ficha.").trim().slice(0,5000);
 }
 if(typeof v.portrait==="string"&&v.portrait.startsWith("data:image/")&&v.portrait.length<1600000)s.portrait=v.portrait;
 s.level=clamp(Math.floor(v.level||1),1,20);
 for(const group of Object.keys(GROUPS)){
  for(const [id] of GROUPS[group])s[SOURCE_PROPS[group]][id]=clamp(Math.floor(v[SOURCE_PROPS[group]]?.[id]||0),0,6);
 }
 s.racialInitialAttributes=[]; // Graus registrados preservados; nenhum grau novo automático.
 if(v.racialRulesRevision!=="2026-12-02"&&!s.notes.includes("Revisão de linhagens (02/12/2026):")&&(v.creationLocked||v.name||Object.values(v.attributes||{}).some(Boolean)||v.skills?.length)){
  s.notes=(s.notes+"\nRevisão de linhagens (02/12/2026): orçamento inicial de 15 XP para todas. Graus e compras registradas preservados; antigas concessões comuns não são mais gratuitas. Confira saldo e requisitos; Perícias apenas concedidas, sem compra registrada, precisam ser adquiridas se desejadas.").trim().slice(0,5000);
 }
 // v0.87: "arma-certa" era uma duplicata de Manejo Perfeito. Migrar o ID legado
 // antes de filtrar SKILLS, deduplicando compras sem cobrar XP duas vezes.
 const rawSkills=Array.isArray(v.skills)?[...new Set(v.skills.filter(x=>typeof x==="string").map(x=>x==="arma-certa"?"manejo-perfeito":x==="maestria-macas"?"maestria-martelos":x))]:[];
 const legacyCost=(rawSkills.includes("aprendiz")?2:0)+(rawSkills.includes("magia")?1:0);
 const qualifiesForFocus=(s.practices.armas_conjuracao||0)>=1&&(s.attributes.inteligencia||0)>=1;
 const shouldMigrateFocus=legacyCost>0&&qualifiesForFocus&&!rawSkills.includes("criar-item-foco-magia");
 const legacyDifference=legacyCost-(shouldMigrateFocus?1:0);
 const removed=[...RETIRED_PROTOTYPES].filter(id=>rawSkills.includes(id));
 // v0.102: o ID anterior de Maças e Clavas é convertido em Martelos; o XP redundante é liberado pelo total de compras.
 s.skills=[...new Set(rawSkills.filter(x=>!RETIRED_PROTOTYPES.has(x)&&SKILLS.some(y=>y[0]===x&&Number.isInteger(y[3]))&&!(x==="transfusao-sanguinaria"&&racialOrigin(s)!=="lucker_sangue")&&!(x==="dominio-psiquico"&&racialOrigin(s)!=="lucker_puro")))];
 // null = ficha legada ou seleção inicial ainda não confirmada; [] = nenhum elemento adicional memorizado.
 s.memorizedElements=Array.isArray(v.memorizedElements)?[...new Set(v.memorizedElements.filter(id=>ELEMENT_SKILLS.some(([key])=>key===id)&&ownsSkill(id,s)))]:null;
 if(racialOrigin(s)!=="lucker_sangue"&&rawSkills.includes("transfusao-sanguinaria")&&!s.notes.includes("Restrição racial de Transfusão Sanguinária:")){
  s.notes=(s.notes+"\nRestrição racial de Transfusão Sanguinária: compra histórica inválida nesta origem; Perícia retirada da ficha, XP investido liberado para redistribuição.").trim().slice(0,5000);
 }
 if(removed.length&&!s.notes.includes("Protótipos aposentados:")){
  s.notes=(s.notes+"\nProtótipos aposentados: "+removed.map(id=>id==="marciais"?"Artes Marciais":id==="combinacao"?"Combinação de Fontes":"Perito Conjurador").join(" e ")+
   ". XP liberado automaticamente pela retirada; habilidades antigas não são concedidas sem requisitos.").trim().slice(0,5000);
 }
 if(shouldMigrateFocus)s.skills.push("criar-item-foco-magia");
 if(legacyCost>0&&!s.notes.includes("Migração conjuração 2026:")){
  const outcome=qualifiesForFocus?"Perícias antigas substituídas por Domínio Mágico (1 XP).":
   "Perícias antigas encerradas, mas a nova exige Disciplina 1 e Inteligência 1; o XP correspondente foi liberado, adquira a nova Perícia após cumprir requisitos.";
  s.notes=(s.notes+String.fromCharCode(10)+"Migração conjuração 2026: "+outcome+" Crédito calculado sem duplicar reembolso.").trim().slice(0,5000);
 }
 if(Array.isArray(v.skills)&&v.skills.includes("raio")&&!s.notes.includes("Legado Raio:")){
  s.notes=(s.notes+"\nLegado Raio: habilitação antiga removida; Raio agora é condição, não elemento. O XP da compra antiga foi liberado para redistribuição.").trim().slice(0,5000);
 }
 s.smallCompanion={
  present:!!v.smallCompanion?.present&&s.skills.includes("domar-criatura-pequena"),
  name:String(v.smallCompanion?.name||"").slice(0,70),
  species:v.smallCompanion?.species==="serpente"?"serpente":"outro"
 };
 s.weaponFocus=["leve","medio","pesado","distancia","Punhos"].includes(v.weaponFocus)?v.weaponFocus:"leve";
 s.xpEarned=clamp(Math.floor(v.xpEarned??v.xp??0),0,1000000);
 s.legacyXPRefund=clamp(Math.floor(v.legacyXPRefund||0),0,1000000);
 s.creationLocked=!!v.creationLocked||s.level>1;
 if(!s.creationLocked&&!Array.isArray(s.memorizedElements))s.memorizedElements=[];
 // Snapshot da criação: preservar a distribuição anterior ao substituir as Perícias antigas.
 if(s.creationLocked){
  const used=rawCreationCosts(s),saved=v.creationBudgetSnapshot;
  const formerSkillsCost=used.skills+legacyDifference;
  // Legado: preservar snapshots de fichas que usavam até 18/20 XP; o orçamento NOVO continua em 15.
  s.creationBudgetSnapshot=saved&&["attr","training","skills"].every(k=>Number.isSafeInteger(saved[k])&&saved[k]>=0&&saved[k]<=20)&&
   (saved.attr+saved.training+saved.skills)<=20?
   {attr:saved.attr,training:saved.training,skills:saved.skills}:
   {attr:used.attr,training:used.training,skills:used.skills};
  if(legacyCost>0&&legacyDifference>0){
   const oldGeneral=Math.max(0,formerSkillsCost-s.creationBudgetSnapshot.skills);
   const newGeneral=Math.max(0,used.skills-s.creationBudgetSnapshot.skills);
   const alreadyRefunded=oldGeneral-newGeneral;
   s.legacyXPRefund+=Math.max(0,legacyDifference-alreadyRefunded);
  }
 }
 s.xpHistory=Array.isArray(v.xpHistory)?v.xpHistory.slice(0,60).map(x=>({
  at:String(x.at||"").slice(0,40),amount:clamp(Math.floor(x.amount),0,1000000),note:String(x.note||"").slice(0,100)
 })):[];
 const form=v.transformation,f=DRUID_FORMS[form?.size];if(form?.kind==="animal"&&form.version===2&&f&&Array.isArray(form.attributes)&&form.attributes.length===f.count&&new Set(form.attributes).size===f.count&&form.attributes.every(id=>A.some(([k])=>k===id))&&v.concentrations?.some(r=>r.id==="druidic-form"&&r.primordial===f.mana)){s.transformation={kind:"animal",version:2,size:form.size,attributes:[...form.attributes]};s.transformation.lifeBonus=maxLife(s)-maxLife({...s,transformation:null});}
 s.life=clamp(Math.floor(v.life),0,maxLife(s));
  s.courage=clamp(Math.floor(v.courage??10),0,maxCourage(s));
  s.courageRoundSpent=0;
  s.concentrations=Array.isArray(v.concentrations)?v.concentrations.slice(0,30).filter(x=>x&&typeof x.id==="string").map(x=>({id:String(x.id).slice(0,80),skill:["escudo-arcano","invocacao-elemental","pericia-druidica"].includes(x.skill)?x.skill:"",name:String(x.name||"Concentração").slice(0,160),elements:Array.isArray(x.elements)?x.elements.filter(el=>typeof el==="string").slice(0,8):[],effects:String(x.effects||"").slice(0,500),comparisonPending:!!x.comparisonPending,preparationTurns:clamp(Math.floor(Number(x.preparationTurns)||0),0,30),primordial:clamp(Math.floor(Number(x.primordial)||0),0,4),foci:Array.isArray(x.foci)?x.foci.filter(y=>y&&typeof y.id==="string").slice(0,8).map(y=>({id:String(y.id).slice(0,80),name:String(y.name||"Foco").slice(0,90),amount:clamp(Math.floor(Number(y.amount)||0),0,3)})):[],force:clamp(Math.floor(Number(x.force)||0),0,999),reached:x.reached==null?null:clamp(Math.floor(Number(x.reached)||0),0,999),physicalShield:typeof x.physicalShield==="boolean"?x.physicalShield:null,integrity:x.integrity==null?null:clamp(Math.floor(Number(x.integrity)||0),0,999),integrityMax:x.integrityMax==null?null:clamp(Math.floor(Number(x.integrityMax)||0),0,999)})):[];
 s.primordialMana=v.primordialMana==null?null:Math.max(0,Math.floor(Number(v.primordialMana)||0));
  // Fichas legadas com saldo explícito podem ter gasto Mana: não recarregar por migração.
  s.primordialManaCapacity=Number.isInteger(v.primordialManaCapacity)?clamp(v.primordialManaCapacity,0,4):manaMaximum(s);
  syncPrimordialMana(s);
 s.spiritualSpheres={
  count:clamp(Math.floor(v.spiritualSpheres?.count||0),0,5),
  // Migra fichas antigas: true equivalia a uma criação na rodada.
  createdThisRound:clamp(Math.floor(typeof v.spiritualSpheres?.createdThisRound==="boolean"?(v.spiritualSpheres.createdThisRound?1:0):Number(v.spiritualSpheres?.createdThisRound)||0),0,5)
 };
 s.xp=clamp(Math.floor(v.xp),0,1e9);
 // Migração idempotente (SRD v0.151): armaduras G1 Leve 4, Média 8, Pesada 12.
 // Conserva o dano já sofrido, inclusive após alterações históricas 10/15/20.
 s.items=Array.isArray(v.items)?v.items.slice(0,150).map(raw=>{
  const item=normalizeItem(raw);
  if(item.type!=="armadura"||item.grade!==1)return item;
  const updates={
   "Roupas Simples":{0:2,3:2},
   "Armadura Leve":{3:4,5:4,7:4,10:4},
   "Armadura Média":{7:8,12:8,15:8},
   "Armadura Pesada":{17:12,20:12},
   "Armadura Muito Pesada":{0:17}
  };
  // v0.217: atualizar somente a referência de preço das peças G1 do catálogo; não cobrar novamente.
  const prices={"Armadura Média":10,"Armadura Pesada":15};
  if(Object.hasOwn(prices,item.catalogId))item.priceVT=prices[item.catalogId];
  const map=updates[item.catalogId||item.name],nextMax=map?.[item.max];
  if(nextMax!==undefined){
   const loss=Math.max(0,item.max-item.hp),newMax=nextMax;
   item.max=newMax;item.hp=Math.max(0,newMax-loss);
  }
  return item;
 }):[];
 const rawTrade=v.trade&&typeof v.trade==="object"?v.trade:null;
 s.trade=tradeDefault(!rawTrade||!Number.isSafeInteger(rawTrade.seal)||rawTrade.seal<0);
 if(rawTrade){
  s.trade.initial=clamp(Math.floor(rawTrade.initial??(hasTradeSeal(s)?STARTING_VT:LEGACY_STARTING_VT)),0,100000);
  if(Number.isSafeInteger(rawTrade.seal)&&rawTrade.seal>=0)s.trade.seal=clamp(rawTrade.seal,0,100000);
  s.trade.starterBasic=!!rawTrade.starterBasic;
  s.trade.starterPackage=STARTER_PACKS.some(p=>p.id===rawTrade.starterPackage)?rawTrade.starterPackage:"";
  s.trade.resources=Object.fromEntries(RESOURCES.map(([k])=>[k,clamp(Math.floor(rawTrade.resources?.[k]||0),0,100000)]));
   s.trade.collected=!!rawTrade.collected;
   s.trade.manualSpent=Number.isSafeInteger(rawTrade.manualSpent)&&rawTrade.manualSpent>=0?rawTrade.manualSpent:0;
  // Valores introduzidos pela mesa: experimentais; sem preço oficial presumido.
  const raw=rawTrade.stonePrices?.common;
  const B=raw===null||raw===undefined||raw===""?null:clamp(Math.floor(raw),1,3333);
  s.trade.stonePrices.common=B;s.trade.stonePrices.rare=B===null?null:3*B; // Proporção homologada; preservar preços de compras históricas.
  s.trade.stones=Array.isArray(rawTrade.stones)?rawTrade.stones.slice(0,150)
   .filter(x=>x&&STONE_CATALOG.some(row=>row[0]===x.element))
   .map(x=>({element:x.element,price:clamp(Math.floor(x.price||0),0,10000)})):[];
  s.trade.purchases=Array.isArray(rawTrade.purchases)?rawTrade.purchases.slice(0,150).filter(x=>x&&typeof x.name==="string")
   .map(x=>({name:x.name.slice(0,90),price:clamp(Math.floor(x.price||0),0,600000)})):[];
 }
 s.elementalCrystal={element:String(v.elementalCrystal?.element||"").slice(0,30),
  quantity:clamp(Math.floor(v.elementalCrystal?.quantity??(ownsSkill("criar-item-foco-magia",s)?1:0)),0,1)};
 for(const item of s.items)if(item.equipped&&item.type==="armadura"&&!canEquipArmor(s,item))item.equipped=false;
 s.history=Array.isArray(v.history)?v.history.slice(0,20):[];
 // SRD v0.73: unificar sangue inimigo. Importações antigas mantêm as duas parcelas existentes
 // SOMENTE no primeiro carregamento; fichas gravadas na versão atual têm extracted=0.
 const priorSpilled=clamp(Math.floor(v.hemomancy?.spilled??0),0,1998);
 const priorExtracted=clamp(Math.floor(v.hemomancy?.extracted??0),0,999);
 s.hemomancy={
  spilled:clamp(priorSpilled+priorExtracted,0,1998),
  extracted:0, // campo legado zerado para não haver segunda reserva ativa
  selfBleeding:!!v.hemomancy?.selfBleeding,
  usedThisTurn:!!v.hemomancy?.usedThisTurn,
  boostKind:["magic","direct-life","keep","step"].includes(v.hemomancy?.boostKind)?v.hemomancy.boostKind:"",
  boostPayment:["life","blood"].includes(v.hemomancy?.boostPayment)?v.hemomancy.boostPayment:"",
  directLifeResolved:!!v.hemomancy?.directLifeResolved
 };
 if(v.pending&&Array.isArray(v.pending.dice)&&Array.isArray(v.pending.selected)&&v.pending.dice.length<=9){
  s.pending={...v.pending,selected:v.pending.selected.filter(x=>typeof x==="string")};
  delete s.pending.payment; delete s.pending.firePayment; delete s.pending.ppCost; delete s.pending.fireSummon;
 }
 return s;
}
// Kit de projéteis: um lote comercial de 20, sem alterar o preço de referência.
function projectileFamily(weapon){
 if(!weapon)return "";
 const n=String(weapon.name||"").toLowerCase();
 return /^arco curto/.test(n)?"arco-curto":/^arco longo/.test(n)?"arco-longo":/^besta de uma mão/.test(n)?"besta-1m":/^besta de duas mãos|^besta pesada/.test(n)?"besta-2m":/^zarabatana/.test(n)?"zarabatana":/^funda$/.test(n)?"funda":"";
}
function shotChoices(items,weapon){
 const family=projectileFamily(weapon);
 if(!family)return [];
 return items.filter(x=>x.ammoRole==="container"&&x.ammoFamily===family&&x.position==="quick").flatMap(x=>Object.entries(x.ammoMix||{}).filter(([type,n])=>ammoTypesFor(family).includes(type)&&Number(n)>0).map(([type,n])=>({id:x.id,type,n:Number(n),label:x.name+" · "+type+" ("+n+")"})));
}
function planShot(items,weapon,id,type,count=1){
 if(!Number.isInteger(count)||count<1)return {ok:false,error:"Quantidade de munição inválida."};
 if(!projectileFamily(weapon))return {ok:true,items,shot:null};
 const choice=shotChoices(items,weapon).find(x=>x.id===id&&x.type===type);
 if(!choice)return {ok:false,error:"Sem projétil compatível selecionado em recipiente de acesso rápido."};
 if(choice.n<count)return {ok:false,error:"Munição insuficiente: são necessários "+count+" projéteis do tipo selecionado."};
 const next=items.map(x=>x.id===id?{...x,ammoMix:{...x.ammoMix,[type]:Number(x.ammoMix[type])-count}}:x);
 return {ok:true,items:next,shot:{id,type,count,remaining:choice.n-count}};
}
function ammoTypesFor(family){return family==="funda"?["Convencional"]:family==="zarabatana"?["Dardo"]:family==="arco-longo"?["Cortante","Perfurante","Cravar"]:["Cortante","Perfurante"];}
function ammoCount(mix={}){return Object.values(mix||{}).reduce((n,x)=>n+Math.max(0,Math.floor(Number(x)||0)),0);}
function normalizeAmmoMix(mix,family){
 const result={};let room=20;
 for(const type of ammoTypesFor(family)){const n=Math.min(room,Math.max(0,Math.floor(Number(mix?.[type])||0)));result[type]=n;room-=n;}
 return result;
}
function moveAmmoMix(source,dest,types){
 const from={...source},to={...dest};let room=Math.max(0,20-ammoCount(to));
 for(const type of types){const n=Math.min(room,Math.max(0,Number(from[type])||0));from[type]=(Number(from[type])||0)-n;to[type]=(Number(to[type])||0)+n;room-=n;}
 return {from,to,moved:ammoCount(source)-ammoCount(from)};
}
function chooseAmmoMix(family){
 if(family==="funda")return {Convencional:20};
 if(family==="zarabatana")return {Dardo:20};
 const answer=prompt(family==="arco-longo"?"Lote de 20 flechas. Quantas Cortantes? Depois escolha Cravar e Perfurante (0 a 20).":"Lote de 20 projéteis. Quantos Cortantes? O restante será Perfurante (0 a 20).","10");
 if(answer===null)return null;
 const n=Number(answer);
 if(!answer.trim()||!Number.isInteger(n)||n<0||n>20){toast("Informe um número inteiro de 0 a 20.");return null;}
 if(family==="arco-longo"){const answerCravar=prompt("Quantas flechas de Cravar? Restam "+(20-n)+" do lote para dividir com Perfurante.","0");if(answerCravar===null)return null;const c=Number(answerCravar);if(!answerCravar.trim()||!Number.isInteger(c)||c<0||c>20-n){toast("Informe um número inteiro entre 0 e "+(20-n)+".");return null;}return {Cortante:n,Perfurante:20-n-c,Cravar:c};}
 return {Cortante:n,Perfurante:20-n};
}
function catalogPurchaseRows(entry){
 if(!entry.kitContainer)return [entry];
 const container=CATALOG.find(x=>x.name===entry.kitContainer)||merchantFundaRows().find(x=>x.name===entry.kitContainer),ammo=CATALOG.find(x=>x.name===entry.kitAmmo)||merchantFundaRows().find(x=>x.name===entry.kitAmmo);
 return container&&ammo?[entry,container,ammo]:[];
}
function catalogPurchasePrice(entry){return catalogPurchaseRows(entry).reduce((n,x)=>n+Number(x.priceVT||0),0);}
function refillAmmo(id){
 const source=state.items.find(x=>x.id===id&&x.ammoRole==="supply");
 if(!source||!ammoCount(source.ammoMix))return;
 const targets=state.items.filter(x=>x.ammoRole==="container"&&x.ammoFamily===source.ammoFamily&&ammoCount(x.ammoMix)<20).sort((a,b)=>Number(itemPosition(b)==="quick")-Number(itemPosition(a)==="quick"));
 if(!targets.length){toast("Não há porta-munições compatível com espaço livre.");return;}
 let target=targets[0];
 if(targets.length>1){const v=prompt("Escolha o recipiente:\n"+targets.map((x,i)=>(i+1)+". "+x.name+" ("+ammoCount(x.ammoMix)+"/20)").join("\n"),"1");if(v===null)return;target=targets[Number(v)-1];if(!target){toast("Recipiente inválido.");return;}}
 const moved=moveAmmoMix(source.ammoMix,target.ammoMix,ammoTypesFor(source.ammoFamily));
 if(itemPosition(target)==="quick"&&bodyLoad()+ammoLotLoad(target)*moved.moved/20>bodyCapacity()+1e-9){toast("Reposição excede a capacidade corporal; guarde o recipiente ou libere carga.");return;}
 source.ammoMix=moved.from;target.ammoMix=moved.to;
 if(!ammoCount(source.ammoMix))state.items=state.items.filter(x=>x!==source);
 render();save();toast(moved.moved+" projéteis transferidos para "+target.name+".");
}
function itemHands(it){
 if(it.type==="escudo")return 1;
 if(it.type!=="arma")return 0;
 if([1,2].includes(Number(it.hands)))return Number(it.hands);
 if(/(?:duas|2) mãos|^arco (?:curto|longo)|^besta pesada/i.test(it.name||""))return 2;
 if(/(?:uma|1) mão/i.test(it.name||""))return 1;
 return ["pesado","alto","extremo","muito-pesado","muito_pesado"].includes(it.category||it.weight)?2:1;
}
function handItem(it){return ["arma","escudo"].includes(it.type);}
function itemPosition(it){return it.equipped&&handItem(it)?"hands":it.position==="quick"&&(it.type==="arma"||it.ammoRole==="container")?"quick":"bag";}
function canHoldItem(it,hands=itemHands(it)){
 if(!hands||it.qty!==1)return false;
 const others=state.items.filter(x=>x!==it&&handItem(x)&&x.equipped);
 return others.every(x=>itemHands(x)>0&&x.qty===1)&&others.reduce((n,x)=>n+itemHands(x),0)+hands<=2;
}
function setItemPosition(it,pos){
 if(pos!=="bag"&&!validBodyChange(it,pos))return false;
 if(it.ammoRole==="container"){if(!["bag","quick"].includes(pos))return false;it.position=pos;it.equipped=false;return true;}
 if(!handItem(it)||!["bag","quick","hands"].includes(pos)||pos==="quick"&&it.type!=="arma")return false;
 if(pos==="hands"&&it.shieldGrounded){toast("Confirme a recuperação do escudo antes de equipar.");return false;}
 if(pos==="hands"&&!canHoldItem(it)){toast(it.qty!==1?"Separe uma unidade do item para empunhar.":"Mãos insuficientes: "+it.name+" precisa de "+itemHands(it)+" mão(s). Guarde ou coloque outra arma no acesso rápido.");return false;}
 it.position=pos;it.equipped=pos==="hands";return true;
}
function normalizeItem(it={}){
 const type=["arma","armadura","escudo","foco","ferramenta","outro"].includes(it.type)?it.type:"outro";
 const grade=clamp(Math.floor(it.grade??1),1,4),qty=it.ammoRole||it.elementalStone?1:clamp(Math.floor(it.qty??1),1,99);
 const weight=type==="armadura"&&it.weight==="muito_leve"?"leve":Object.hasOwn(WEIGHTS,it.weight)?it.weight:"leve";
 const max=clamp(Math.floor(it.max??0),0,999);
 // v0.77: armadura pesada não é escudo pesado; Cravar fica preso ao escudo físico.
 const embed=type==="escudo"&&["medio","pesado"].includes(it.embeddedWeapon)&&
  (!["alto","extremo"].includes(weight)||it.embeddedWeapon==="pesado")?it.embeddedWeapon:"";
 return {id:String(it.id||getId()).slice(0,80),name:String(it.elementalStone&&it.element==="trevas"&&["Pedra Elemental de Trevas (Item Amaldiçoado)","Pedra Elemental de Trevas","Item Amaldiçoado"].includes(it.name)?"Item Obscuro":it.name||"Item sem nome").slice(0,90),
  type,weight,grade,qty,hands:itemHands({...it,type}),position:it.equipped&&["arma","escudo"].includes(type)?"hands":it.position==="quick"&&(type==="arma"||it.ammoRole==="container")?"quick":"bag",max,hp:clamp(Math.floor(it.hp??max),0,max),equipped:!!it.equipped&&!it.shieldGrounded,
  shieldGrounded:type==="escudo"&&!!it.shieldGrounded,
  shieldFallCase:type==="escudo"&&["caminho","perto-alvo"].includes(it.shieldFallCase)?it.shieldFallCase:"",
  shieldFallMeters:type==="escudo"?clamp(Math.floor(Number(it.shieldFallMeters)||0),0,1000):0,
  embeddedWeapon:embed,
  shieldMasteryBonusSpent:type==="escudo"&&!!it.shieldMasteryBonusSpent,
  elementalResistance:String(it.elementalResistance||"").slice(0,70),
  secondResistance:String(it.secondResistance||"").slice(0,70),specificImmunity:String(it.specificImmunity||"").slice(0,70),
  g4ElementalMode:it.g4ElementalMode==="immunity"?"immunity":"resistances",
  catalogId:String(it.catalogId||"").slice(0,90),category:type==="armadura"&&["muito-leve","muito_leve"].includes(it.category)?"leve":String(it.category||"").slice(0,20),
  die:[6,10,12].includes(Number(it.die))?Number(it.die):0,range:clamp(Math.floor(it.range||0),0,1000),
  priceVT:clamp(Math.floor(it.priceVT||0),0,100000),
  properties:Array.isArray(it.properties)?it.properties.filter(x=>typeof x==="string").slice(0,6):[],
  firearm:!!it.firearm,element:String(it.element||"").slice(0,40),
  elementalStone:type==="foco"&&!!it.elementalStone,focusSupportId:type==="foco"&&it.elementalStone?String(it.focusSupportId||"").slice(0,80):"",
  focusCharges:type==="foco"?clamp(Math.floor(it.focusCharges??focusCapacity(it)),0,focusCapacity(it)):0,
  durability:clamp(Math.floor(it.durability||0),0,999),durabilityMax:clamp(Math.floor(it.durabilityMax||0),0,999),
  manualAmmoLoad:it.manualAmmoLoad===.5?.5:0,packSize:clamp(Math.floor(it.packSize||0),0,99),ammoRemaining:clamp(Math.floor(it.ammoRemaining??it.packSize??0),0,clamp(Math.floor(it.packSize||0),0,99)),
  ammoRole:["container","supply"].includes(it.ammoRole)?it.ammoRole:"",ammoFamily:String(it.ammoFamily||"").slice(0,40),ammoTypes:it.ammoRole?ammoTypesFor(it.ammoFamily):[],ammoLotWeight:[.0125,.125].includes(Number(it.ammoLotWeight))?Number(it.ammoLotWeight):0,ammoMix:it.ammoRole?normalizeAmmoMix(it.ammoMix,it.ammoFamily):null,
  storageCapacity:it.ammoRole==="container"?20:clamp(Math.floor(it.storageCapacity||0),0,99),description:String(it.description||"").slice(0,330)}; // Lotes/consumo manuais.
}
function save(){
 syncPrimordialMana(state);
 try{
  if(NPC_MODE||!activePlayerSheetId){
   localStorage.setItem(SAVE_KEY,JSON.stringify(state));
  }else{
   const entry=playerSheets.find(x=>x.id===activePlayerSheetId);
   if(!entry)throw Error("Personagem sem entrada no índice");
   const updated=playerSheetMeta(state,entry.id,entry.createdAt);
   localStorage.setItem(playerSheetKey(entry.id),JSON.stringify({
    schema:"codex-jogador-ficha-v1",character:state,wizard:wizardSnapshot()}));
   Object.assign(entry,updated);
   localStorage.setItem(PLAYER_SHEETS_INDEX,JSON.stringify({version:1,activeId:activePlayerSheetId,sheets:playerSheets}));
   renderPlayerSheets();
  }
  $("save-indicator").textContent="Salvo neste navegador";
  notifyNpcPreview();
  return true;
 }catch(e){
  $("save-indicator").textContent="Não foi possível salvar; exporte a ficha.";
  console.warn("Codex: falha ao persistir ficha",e);
  return false;
 }
}
function notifyNpcPreview(){
 if(!EMBED_NPC||window.parent===window)return;
 try{
  const invested=xpCosts(),available=Number(invested.free)||0;
  const ready=!!state.name.trim()&&hasStarterSources(state)&&available>=0&&!state.pending&&
   !dependentsValid(state)&&raceChoicesComplete(state);
  window.parent.postMessage({
   type:"codex-rpg:npc-resumo-v1",name:state.name.trim().slice(0,70)||"Sem nome",
   race:RACES[state.race]?.[0]||"Humano",xpRemaining:available,
   hasStarter:hasStarterSources(state),skills:allOwnedSkills(state).length,
   items:state.items.length,ready
  },window.location.origin);
 }catch(e){console.warn("Codex: prévia NPC não pôde ser enviada",e);}
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2800);}
// SRD v0.47: quatro estados; Vigor e a contribuição histórica de Força
// repartem pontos extras alternadamente entre Saudável e Ferido.
const LIFE_STATES={
 saudavel:{id:"saudavel",label:"Saudável",e:0,a:0,p:0,coragem:0},
 ferido:{id:"ferido",label:"Ferido",e:0,a:-1,p:0,coragem:0},
 incapacitado:{id:"incapacitado",label:"Incapacitado",e:-1,a:0,p:1,coragem:1},
 inconsciente:{id:"inconsciente",label:"Inconsciente",e:-2,a:0,p:2,coragem:2},
 morto:{id:"morto",label:"Morto",e:0,a:0,p:0,coragem:Infinity}
};
function companionLifeBonus(s=state){return Number(!!(s.smallCompanion?.present&&s.skills?.includes("domar-criatura-pequena")));}
function lifeBands(s=state){
 const vigor=Math.max(0,Math.floor((s.attributes.vigor||0)+druidBonus("vigor",s)));
 const forca=Math.max(0,Math.floor((s.attributes.forca||0)+druidBonus("forca",s)));
 const extras=vigor+Math.floor(forca/2);
 // Exibir o bônus no segmento superior apenas como convenção técnica de interface.
 // Alocação normativa do +1 nas quatro faixas continua PENDENTE.
 const racial=Number(s.race==="runa_espinhos");
 return [1+Math.ceil(extras/2)+companionLifeBonus(s),1+Math.floor(extras/2),1+racial,1+racial];
}
function maxLife(s=state){return lifeBands(s).reduce((n,k)=>n+k,0);}
function lifeStage(s=state){
 const bands=lifeBands(s),life=clamp(s.life,0,maxLife(s));
 const id=life===0?"morto":life<=bands[3]?"inconsciente":life<=bands[3]+bands[2]?"incapacitado":life<=bands[3]+bands[2]+bands[1]?"ferido":"saudavel";
 const stages=["saudavel","ferido","incapacitado","inconsciente","morto"],poison=activeEffect("poison",s);
 const effective=stages[Math.max(stages.indexOf(id),poisonHealthStage(life,poison))];
 return {...LIFE_STATES[effective],bands,life,actualId:id,poison};
}
function maxCourage(s=state){
 const level=Number(s.level)||1;
 // Bônus especializados de Maestria não foram implementados; teto absoluto 15.
 return Math.min(15,10+Number(level>=5)+Number(level>=10)+Number(level>=20));
}
function rawCreationCosts(s=state){
 return {attr:A.reduce((n,[k])=>n+racialCostTable("attr",k,s)[s.attributes[k]||0],0),
  training:K.reduce((n,[k])=>n+racialCostTable("know",k,s)[s.knowledges[k]||0],0)+P.reduce((n,[k])=>n+racialCostTable("practice",k,s)[s.practices[k]||0],0),
  skills:s.skills.reduce((n,id)=>n+skillXpCost(id,SKILLS.find(x=>x[0]===id)?.[3]||0,s),0)};
}
function unusedInitialXP(spent,s=state){return Math.max(0,initialXP(s)-(spent.attr+spent.training+spent.skills));}
function xpCosts(s=state){
 const spent=rawCreationCosts(s),attributes=spent.attr,training=spent.training,skills=spent.skills,total=attributes+training+skills;
 const initialCarryover=s.creationLocked&&s.creationBudgetSnapshot?unusedInitialXP(s.creationBudgetSnapshot,s):
  Math.max(0,initialXP(s)-total);
 const free=s.creationLocked?initialXP(s)+(s.xpEarned||0)+(s.legacyXPRefund||0)-total:initialXP(s)-total;
 const generalSpent=Math.max(0,total-initialXP(s));
 return {attributes,training,skills,total,generalSpent,free,initialCarryover,
  initialRemaining:Math.max(0,initialCarryover-generalSpent),
  evolutionRemaining:Math.max(0,(s.xpEarned||0)+(s.legacyXPRefund||0)-generalSpent)};
}
function hasStarterSources(s=state){
 return A.some(([k])=>Number(s.attributes[k]||0)>=1)&&
  (K.some(([k])=>Number(s.knowledges[k]||0)>=1)||P.some(([k])=>Number(s.practices[k]||0)>=1));
}
function lockCreation(){
 if(state.creationLocked)return 0;
 if(!hasStarterSources()||xpCosts().free<0||!raceChoicesComplete()||dependentsValid(state))return null;
 const spent=rawCreationCosts(state);
 state.creationBudgetSnapshot={attr:spent.attr,training:spent.training,skills:spent.skills};
 state.life=maxLife(state); // A criação começa saudável, com Vida máxima.
 state.creationLocked=true;
 if(!Array.isArray(state.memorizedElements))state.memorizedElements=[];
 return unusedInitialXP(state.creationBudgetSnapshot);
}
function xpStepCost(group,k,delta){
 const table=racialCostTable(group,k,state),field=SOURCE_PROPS[group];
 const g=state[field][k]||0,next=clamp(g+delta,0,6);
 return Math.max(0,table[next]-table[g]);
}
function canAfford(group,cost){return Number.isFinite(cost)&&cost>=0&&xpCosts().free>=cost;}
function skillReq(id,s=state){
 if(id==="dominio-psiquico")return racialOrigin(s)==="lucker_puro"?null:"Perícia exclusiva dos Luckers Puros.";
 if(id==="explosao-runica")return s.race==="runa_espinhos"?null:"Perícia exclusiva de Runa Espinhos.";
 if(id==="saque-rapido"){if((s.attributes.agilidade||0)<2||(s.attributes.destreza||0)<1||(s.practices.armas_conjuracao||0)<2)return "Requer Agilidade 2, Destreza 1 e Disciplina 2.";return null;}
 if(id==="transfusao-sanguinaria"&&racialOrigin(s)!=="lucker_sangue")return"Transfusão Sanguinária é exclusiva de Lucker de Sangue; outras linhagens não podem comprar nem usar.";
 if(id==="maestria-armas-fogo"&&racialOrigin(s)!=="humano")return"Fuzileiro é exclusivo dos Humanos, concedida gratuitamente pela origem.";
 if(id!=="maestria-armas-fogo"&&WEAPON_MASTERY_TYPES.some(x=>x.id===id)&&!APPROVED_WEAPON_MASTERY_PURCHASE[id])return"Preço definido em 1 XP; requisitos de aquisição ainda PENDENTES. Compra bloqueada até definição dos graus pelo autor.";
 if(racialGrants(s).includes(id))return null;
 const has=x=>ownsSkill(x,s);
 if(id==="maestria-druidica"&&(!has("pericia-druidica")||Number(s.attributes.inteligencia||0)<6||Number(s.knowledges.astronomia||0)<2))return "Requer Perícia Druídica, Inteligência 6 e Astronomia 2.";
 if(MELEE_MASTERY_IDS.includes(id)&&!WEIGHT_SKILL_IDS.some(has))return "Requer uma Perícia em Armas Leves, Médias ou Pesadas para compra.";
 if(id==="maestria-arremessos"&&!WEIGHT_SKILL_IDS.some(has))return "Requer uma Perícia em Armas do peso.";

 if(id==="invocacao-elemental"&&(!has("criar-item-foco-magia")||!has("domar-criatura-pequena")))
  return"Requer Domínio Mágico e Domar Criatura Pequena. O próprio foco habilita Psique; os demais elementos exigem suas Perícias.";
 if(id==="domar-criatura-media"&&!has("domar-criatura-pequena"))return"Requer a Perícia Domar Criatura Pequena antes de comprar Domar Criatura Média.";
 if(id==="domar-criatura-grande"&&(!has("domar-criatura-pequena")||!has("domar-criatura-media")))
  return"Requer Domar Criatura Pequena e Domar Criatura Média antes de comprar Domar Criatura Grande.";
 if((id==="domar-criatura-media"||id==="domar-criatura-grande")&&((s.attributes.influencia||0)<(id==="domar-criatura-media"?3:4)||(s.attributes.inteligencia||0)<1||(s.practices.apresentacao||0)<(id==="domar-criatura-media"?1:2)))return"Requer Influência "+(id==="domar-criatura-media"?3:4)+", Inteligência 1 e Apresentação "+(id==="domar-criatura-media"?1:2)+".";
 if(id==="domar-criatura-pequena"&&((s.attributes.influencia||0)<2||(s.attributes.inteligencia||0)<1))return"Requer Influência 2 e Inteligência 1.";
 if(id==="pericia-druidica" && !["criar-item-foco-magia","terra"].every(has))return"Compra única de 1 XP: exige Domínio Mágico e Perícia Terra; não exige Domar nem Influência.";
 if(id==="transformacao-elemental" && (!has("criar-item-foco-magia")||!["vento","agua","terra","fogo","sagrado","sangue","trevas","veneno"].some(has)))return"Requer Domínio Mágico e pelo menos uma Perícia em Elemento.";

 const disc=s.practices.armas_conjuracao||0;
 const strength=s.attributes.forca||0,dex=s.attributes.destreza||0,agi=s.attributes.agilidade||0,vig=s.attributes.vigor||0;
 const meleeSpecialty=["armas-leves","armas-medias","armas-pesadas","maestria-manejo-duplo","pugilismo"].some(has);
 const rangedSpecialty=has("armas-longo-alcance")||has("maestria-arremesso-armas");
 const intelligence=s.attributes.inteligencia||0,art=s.practices.artesao||0,alch=s.knowledges.alquimia||0,med=s.knowledges.medicina||0,stealth=s.practices.furtividade||0;
 // Requisitos explícitos das Perícias experimentais de Bardo; XP null continua bloqueando compras.
 if(id==="maestria-em-apresentacao"&&((s.practices.apresentacao||0)<4||(s.attributes.influencia||0)<4||dex<4||!has("apresentacao-avancada")||!has("pericia-em-instrumentos")))
  return"Requer Apresentação 4, Influência 4, Destreza 4, Apresentação Avançada e Perícia em Instrumentos.";
 if(id==="voz-encantadora"&&((s.attributes.influencia||0)<4||(s.practices.apresentacao||0)<4||vig<3))
  return"Requer Influência 4, Apresentação 4 e Vigor 3.";
 // Melodia Psíquica é um modo da Maestria, não outra compra.
 if(id==="melodia-psiquica")return"Integrada à Maestria em Apresentação; para usar, requer Disciplina 4, Domínio Mágico e instrumento.";
 if(id==="montaria-epica")return"Requisitos, custo e efeito de Montaria Épica ainda PENDENTES de decisão autoral.";
  // Perícias definidas em 21/11/2026: compras por 1 XP; sem graus ou elementos gratuitos.
  const protection=s.knowledges.protecao||0,engineering=s.knowledges.engenharia||0;
  if(id==="maos-leves"&&(stealth<3||disc<3||protection<2))return"Requer Furtividade 3, Disciplina 3 e Proteção 2.";
  if(id==="pericia-armadilha"&&(art<1||disc<1||engineering<1||dex<1||intelligence<1||protection<2||stealth<1))
    return"Requer Artesão 1, Disciplina 1, Engenharia 1, Destreza 1, Inteligência 1, Proteção 2 e Furtividade 1.";
  if(id==="golpe-furtivo"&&(disc<2||stealth<2))return"Requer Disciplina 2 e Furtividade 2.";
  if(id==="bioetica"&&(alch<3||intelligence<3||dex<3||!has("sangue")||!has("criar-item-foco-magia")||
    !["vento","agua","terra","fogo","sagrado","trevas","veneno"].some(has)||!has("domar-criatura-media")))
    return"Requer Alquimia 3, Inteligência 3, Destreza 3, Perícia em Sangue, Domínio Mágico, outra Perícia elemental (diferente de Sangue) e Domar Criatura Média.";
  if(id==="pesquisa-avancada-pocoes"&&(alch<3||!has("improviso")||art<3||dex<2))
    return"Requer Alquimia 3, Extração Elemental, Artesão 3 e Destreza 2.";
  if(id==="corpo-fechado"&&(vig<4||!has("artista-marcial")))return"Requer Vigor 4 e Artista Marcial (Artes Marciais).";
  if(id==="invocar-esfera-espiritual"&&(!has("criar-item-foco-magia")||!has("disciplina-avancada")||disc<3||dex<4||intelligence<3||vig<3))
    return"Requer Especialização em Disciplina, Domínio Mágico, Destreza 4, Inteligência 3 e Vigor 3.";
  if(["passo-etereo","absorver-esferas","disparo-esferas-espirituais"].includes(id)&&!has("invocar-esfera-espiritual"))
    return"Requer Invocar Esfera Espiritual.";
  if(id==="dilema"&&(vig<4||!has("artista-marcial")))return"Requer Vigor 4 e Artista Marcial (Artes Marciais).";
  if(id==="impacto-psiquico"&&(!has("criar-item-foco-magia")||!has("artista-marcial")))
    return"Requer Domínio Mágico e Artista Marcial (Artes Marciais).";

 if(id==="armas-longo-alcance"&&(disc<1||dex<2))return"Requer Disciplina 1 e Destreza 2.";
 if(id==="olhos-de-aguia"&&(dex<3||disc<3||!(has("armas-longo-alcance")||has("armas-fogo"))))return"Requer Destreza 3, Disciplina 3 e Armas de Longo Alcance OU Armas de Fogo.";
 if(id==="armas-fogo"&&(disc<2||dex<2||engineering<1))return"Requer Disciplina 2, Destreza 2 e Engenharia 1.";
 if(id==="armas-fogo-pesadas"&&(disc<3||engineering<3||dex<4||strength<2||!has("disciplina-avancada")))return"Requer Disciplina 3 + Engenharia 3 + Disciplina Avançada + Destreza 4 + Força 2.";
 if(id==="disparo-elemental"&&!["encantar-com-elemento","criar-item-foco-magia","olhos-de-aguia"].every(has))return "Requer Encantar com Elemento + Domínio Mágico + Olhos de Águia.";
 if(id==="disparo-fulminante"&&(disc<2||dex<2||strength<1||!rangedSpecialty))return"Requer Disciplina 2, Destreza 2, Força 1 e Armas Longo Alcance OU Arremesso.";
 if(id==="disparo-multiplo"&&(disc<2||dex<2||agi<2||!rangedSpecialty))return"Requer Disciplina 2, Destreza 2, Agilidade 2 e Longo Alcance OU Arremesso.";
 if(id==="disparo-violento"&&(disc<2||dex<2||!(strength>=2||(strength>=1&&(s.practices.atletismo||0)>=1))||!rangedSpecialty))return"Requer Disciplina 2, Destreza 2, Força 2 OU Força 1 + Atletismo 1, Longo Alcance OU Arremesso.";
 if(id==="golpe-traumatico"&&(strength<4||!["golpe-fulminante","manejo-perfeito","disciplina-avancada"].every(has)))return"Requer Golpe Fulminante + Manejo Perfeito + Especialização em Disciplina + Força 4.";
 if(id==="disparo-tatico"&&(!["disparo-fulminante","olhos-de-aguia","disciplina-avancada"].every(has)||!["armas-fogo","armas-longo-alcance","maestria-arremesso-armas"].some(has)))return"Requer Disparo Fulminante + Olhos de Águia + Especialização em Disciplina + (Perícia em Armas de Fogo OU Perícia em Armas de Longo Alcance OU Perícia em Arremesso de Armas).";
 
 if(id==="golpe-baixo"&&(dex<2||strength<1||agi<1))return"Requer Destreza 2, Força 1 e Agilidade 1.";
 if(id==="furtividade"&&(stealth<2||dex<2||agi<1))return"Requer Furtividade 2, Destreza 2 e Agilidade 1.";
 if(id==="furtividade-avancada"&&(stealth<3||!has("furtividade")))return"Requer Furtividade 3 e Perícia em Furtividade.";
  const advancedSource=ADVANCED_SOURCE_DEFS.find(row=>row.id===id);
  if(advancedSource&&(s[SOURCE_PROPS[advancedSource.group]][advancedSource.key]||0)<3)
   return"Requer "+advancedSource.label+" 3.";
 if(id==="maestria-arcos"&&(dex<4||strength<2||!has("armas-longo-alcance")))return "Requer Destreza 4 + Força 2 + Perícia em Armas de Longo Alcance.";
 if(id==="maestria-bestas"&&(strength<1||dex<2||!has("armas-longo-alcance")))return "Requer Força 1 + Destreza 2 + Perícia em Armas de Longo Alcance.";
 if(id==="maestria-longo-alcance"&&(intelligence<1||dex<2||agi<1||!has("armas-longo-alcance")))return "Requer Inteligência 1 + Destreza 2 + Agilidade 1 + Perícia em Armas de Longo Alcance.";
 if(id==="maestria-punhos"&&(strength<1||agi<1||dex<1||vig<1))return"Requer Força 1, Agilidade 1, Destreza 1 e Vigor 1 + uma Perícia de peso; Pugilismo é exigido para uso.";
  if(id==="maestria-martelos"&&(strength<3||dex<1||vig<1))return"Requer Força 3, Destreza 1 e Vigor 1 + uma Perícia de peso.";
  if(id==="maestria-adagas"&&(agi<2||dex<2))return"Requer Agilidade 2 e Destreza 2 + uma Perícia de peso.";
  if(id==="maestria-machados"&&(strength<2||dex<1))return"Requer Força 2 e Destreza 1 + uma Perícia de peso.";
  if(id==="maestria-cajados"&&dex<2)return"Requer Destreza 2 + uma Perícia de peso.";
  if(id==="maestria-chicotes"&&(dex<3||agi<1))return"Requer Destreza 3, Agilidade 1 + uma Perícia de peso.";
  if(id==="maestria-hastes"&&(strength<2||agi<1||dex<1))return"Requer Força 2, Agilidade 1 e Destreza 1. Exige também uma Perícia de peso.";
  if(id==="maestria-espadas"&&(strength<2||dex<2))return"Requer Força 2 e Destreza 2. Exige também uma Perícia de peso.";
 if(id==="ferreiro"&&(art<3||strength<1||dex<1||intelligence<1||!has("artesao-avancado")))return"Requer Artesão 1, Força 1, Destreza 1, Inteligência 1 e Artesão Avançado (que exige Artesão 3).";
 if(id==="ferreiro-elemental"&&(!has("ferreiro")||intelligence<2||dex<2||!has("improviso")||!has("criar-item-foco-magia")))return"Requer Ferreiro, Inteligência 2, Destreza 2, Extração Elemental e Domínio Mágico.";
 if(id==="ferreiro-elemental"&&!has("encantar-com-elemento"))return"Requer comprar Encantar com Elemento antes de Ferreiro Elemental.";
 if(id==="resistencia-a-fogo"&&(!has("ferreiro-elemental")||!has("fogo")||vig<2))return"Requer Ferreiro Elemental, Perícia em Elemento Fogo e Vigor 2."; 
 if(id==="encantar-com-elemento"&&(!has("criar-item-foco-magia")||!["vento","agua","terra","fogo","sagrado","sangue","trevas","veneno"].some(has)))return"Requer Domínio Mágico e pelo menos uma Perícia Elemental adquirida (Ar, Água, Terra, Fogo, Sagrado, Sangue, Trevas ou Veneno).";
 if(id==="criar-veneno"&&(art<1||intelligence<2||alch<2||med<2))return"Requer Artesão 1, Inteligência 2, Alquimia 2 e Medicina 2.";
 // IDs antigos das Perícias renomeadas preservados para compatibilidade de fichas salvas.
 if(id==="armas-leves"&&disc<1)return"Requer Disciplina 1.";
 if(id==="armas-medias"&&(disc<1||strength<1))return"Requer Disciplina 1 e Força 1.";
 if(id==="armas-pesadas"&&(disc<2||strength<2))return"Requer Disciplina 2 e Força 2.";
 if(id==="disciplina-avancada"&&disc<3)return"Requer Disciplina 3.";
 if(id==="concentracao-refinada"&&disc<2)return"Requer Disciplina 2.";
 if(id==="criar-item-foco-magia"&&(disc<1||(s.attributes.inteligencia||0)<1))return"Requer Disciplina 1 e Inteligência 1.";
 if(id==="recuperacao-elemental"&&(!has("criar-item-foco-magia")||disc<2||intelligence<2))return "Requer Domínio Mágico + Disciplina 2 + Inteligência 2.";
 if(id==="magus"&&(!has("mestre")||disc<6||intelligence<6||dex<6||vig<6||art<6))return "Requer Elementalista + Disciplina 6 + Inteligência 6 + Destreza 6 + Vigor 6 + Artesão 6.";
 if(["vento","agua","terra","fogo"].includes(id)&&(disc<1||(s.attributes.inteligencia||0)<1))return"Requer Disciplina 1 e Inteligência 1. A compra da Perícia elemental é independente; conjurar exige Domínio Mágico.";
 if(id==="sagrado"&&(disc<2||(s.attributes.inteligencia||0)<2))return"Requer Disciplina 2 e Inteligência 2. A compra da Perícia elemental é independente; conjurar exige Domínio Mágico.";
 if(id==="escudo-arcano"&&((s.attributes.inteligencia||0)<2||vig<1||!has("criar-item-foco-magia")))return"Requer Inteligência 2, Vigor 1 e Domínio Mágico.";
 if(id==="conjuracao-equilibrada"&&(disc<2||(s.attributes.inteligencia||0)<2||dex<2||!has("criar-item-foco-magia")))return"Requer Disciplina 2, Domínio Mágico, Inteligência 2 e Destreza 2.";
 if(id==="golpe-fulminante"&&(disc<2||strength<2||!["armas-leves","armas-medias","armas-pesadas","pugilismo"].some(has)))return"Requer Disciplina 2, Força 2 e uma Perícia em Armas Leves, Médias, Pesadas ou Pugilismo. Perícia em Arremesso não habilita este golpe.";
 if(id==="espalhar-golpe"&&(disc<2||dex<1||agi<1))return"Requer Disciplina 2, Agilidade 1 e Destreza 1.";
 if(id==="pugilismo"&&(disc<1||strength<2||dex<1))return"Requer Disciplina 1, Força 2 e Destreza 1.";
 if(id==="artista-marcial"&&(disc<2||dex<2||(s.practices.atletismo||0)<1||!has("pugilismo")))return"Requer Disciplina 2, Destreza 2, Atletismo 1 e Pugilismo.";
 if(id==="cancelar-magia"&&(!has("criar-item-foco-magia")||!has("improviso")||intelligence<4||agi<4||dex<4))return"Requer Domínio Mágico, Extração Elemental, Inteligência 4, Agilidade 4 e Destreza 4.";
  if(id==="mudanca-elemental"&&(!has("transformacao-elemental")||intelligence<4||dex<4))return"Requer Transformação Elemental, Inteligência 4 e Destreza 4.";
  if(id==="desencantar"&&!has("cancelar-magia"))return"Requer Cancelar Magia.";
  if(id==="espelho-magico"&&!has("cancelar-magia"))return"Requer Cancelar Magia.";
  if(id==="sacrificio-heroico"&&vig<4)return"Requer Vigor 4.";
  if(id==="escudo-refletor"&&!has("maestria-escudos"))return"Requer Maestria em Escudos.";
  if(id==="sentido-elemental"&&(intelligence<3||!has("improviso")))return"Requer Inteligência 3 e Extração Elemental.";
  if(id==="maestria-escudos"&&(dex<2||vig<2||strength<1||(s.knowledges?.protecao||0)<1))return"Requer Destreza 2, Vigor 2, Força 1 e Proteção 1.";
 if(id==="escudo-bumerangue"&&(dex<2||strength<3||!has("maestria-arremesso-armas")||!has("maestria-escudos")))return"Requer Destreza 2, Força 3, Perícia em Arremesso e Maestria em Escudos.";
 if(id==="maestria-arremesso-armas"&&(!["armas-leves","armas-medias","armas-pesadas"].some(has)||strength<2||dex<2||(s.practices.atletismo||0)<1))return"Requer Armas Leves OU Médias OU Pesadas, Força 2, Destreza 2 e Atletismo 1.";
 if(["recuperacao-vigorosa","instinto-sobrevivencia"].includes(id)&&vig<3)return"Requer Vigor 3; custo XP pendente.";
 if(id==="recuperacao-movimento"&&(vig<6||!has("recuperacao-vigorosa")))return"Requer Recuperação Vigorosa e Vigor 6; custo XP pendente.";
 if(id==="manejo-perfeito"&&(!has("disciplina-avancada")||disc<3||dex<2||!WEIGHT_SKILL_IDS.some(has)||!MELEE_MASTERY_IDS.some(m=>has(m)&&!skillReq(m,s))))return "Requer Disciplina Avançada + Destreza 2 + uma Perícia em Armas Leves, Médias ou Pesadas + uma Especialização em arma corpo a corpo.";
 if(id==="maestria-manejo-duplo"&&(dex<4||agi<1||disc<3||!has("disciplina-avancada")||!["armas-leves","armas-medias","armas-pesadas","maestria-arremesso-armas","armas-fogo","armas-longo-alcance","criar-item-foco-magia"].some(has)))return "Requer Disciplina Avançada + Destreza 4 + Agilidade 1 + (uma Perícia em Armas Leves, Médias, Pesadas, Arremesso, Fogo ou Longo Alcance OU Domínio Mágico).";
 
 if(id==="montar"&&(s.attributes.influencia||0)<2)return"Requer Influência grau 2.";
 if(id==="pericia-montaria"&&((s.attributes.influencia||0)<1||dex<2))return"Requer Influência 1 e Destreza 2.";
 if(id==="pericia-montaria")return"Custo XP de Perícia em Montaria PENDENTE: compra indisponível até a definição autoral.";
 if(id==="provocacao-sofisticada"&&(s.attributes.influencia||0)<2)return"Requer Influência grau 2.";
 if(id==="improviso"&&(disc<1||(s.attributes.inteligencia||0)<1||dex<1))return"Requer Disciplina 1, Inteligência 1 e Destreza 1. Criar Foco não é requisito.";
 if(id==="mestre"&&(disc<3||(s.attributes.inteligencia||0)<3||dex<3||!has("criar-item-foco-magia")||!has("improviso")||!["vento","sangue","agua","fogo","terra","veneno","sagrado","trevas"].some(has)))return"Requer Disciplina 3, Inteligência 3, Destreza 3, Domínio Mágico, Extração Elemental e uma Perícia elemental.";
 if(["sangue","trevas"].includes(id)&&(disc<2||(s.attributes.inteligencia||0)<2))return"Requer Disciplina 2 e Inteligência 2. A compra da Perícia elemental é independente; conjurar exige Domínio Mágico.";
 if(id==="veneno"&&(disc<2||(s.attributes.inteligencia||0)<2||(s.knowledges.alquimia||0)<2||(s.knowledges.medicina||0)<2))return"Requer Disciplina 2, Inteligência 2, Alquimia 2 e Medicina 2.";
 if(id==="criar-antidoto"&&((s.practices.artesao||0)<1||(s.attributes.inteligencia||0)<2||(s.knowledges.alquimia||0)<2||(s.knowledges.medicina||0)<2||!has("criar-veneno")))return"Requer Artesão 1, Inteligência 2, Alquimia 2, Medicina 2 e Criar Veneno.";
 if(id==="transfusao")return"Compra ainda pendente de custo ou regras de aquisição.";
 return null;
}
function dependentsValid(testState){
 const invalid=testState.skills.find(id=>skillReq(id,testState));
 return invalid?skillReq(invalid,testState):null;
}
function baseMovement(s=state){return 8+Math.floor(((s.attributes.agilidade||0)+(s.attributes.destreza||0))/2);}
function movement(s=state){return baseMovement(s)*(s===state&&!NPC_MODE&&loadPercent()>=100?.5:1);}
function renderXP(){
 const x=xpCosts();
 $("xp-total-spent").textContent=x.total+" XP";
 $("xp-earned-text").textContent=(state.xpEarned||0)+" XP";
 $("xp-free-text").textContent=(x.free<0?"−":"")+Math.abs(x.free)+" XP";
 $("xp-free-text").classList.toggle("fp-negative",x.free<0);
 $("build-status").textContent=editMode?"Modo edição · corrigindo a ficha":state.creationLocked?"Progressão · compras permanentes":"Aprendiz · orçamento experimental";
 $("lock-creation").disabled=state.creationLocked||!!state.pending||x.free<0||!hasStarterSources()||!raceChoicesComplete();
 $("lock-creation").textContent=state.creationLocked?"Criação concluída ✓":"Concluir criação";
 $("lock-creation").hidden=state.creationLocked;
 $("level-up").disabled=state.level>=20||!!state.pending||x.free<0;
 $("xp-award").disabled=!!state.pending||(state.xpEarned||0)>=maxEarnedXP();
 $("xp-next-level").textContent=state.level>=20?"Nível máximo":XP_LEVEL_REFERENCE[state.level+1]+" XP*";
 for(const [type,used,id] of [["attr",x.attributes,"xp-attr"],["training",x.training,"xp-training"],["skills",x.skills,"xp-skill"]]){
  const cap=initialXP();
  $(id+"-caption").textContent=used+" XP";
  const bar=$(id+"-bar");bar.style.width=Math.min(100,used/cap*100)+"%";bar.classList.toggle("over",used>cap);
 }
 $("xp-feedback").textContent=x.free<0?"Saldo excedido no orçamento do playtest de "+initialXP()+" XP. Investimentos anteriores foram preservados: revise as compras antes de continuar.":
 initialXP()+" XP iniciais compartilhados · "+x.total+" investidos · "+x.free+" disponíveis. "+
  ((state.xpEarned||0)>maxEarnedXP()?"Ficha legada acima do teto: XP preservado, novas concessões bloqueadas. ":"")+
  (editMode?"Edição: correções dependem do Narrador.":"Os requisitos individuais permanecem válidos.");
 $("char-level").value=state.level;
}
function deNatural(s=state){
 const a=s.attributes||{};
 return Math.min(8,2+Math.floor(((a.agilidade||0)+(a.vigor||0)+druidBonus("agilidade",s)+druidBonus("vigor",s))/2));
}
function canEquipArmor(s=state,it=null){
 if(!it||it.type!=="armadura")return true;
 if(s.race==="runa_espinhos")return false; // Runa Espinhos: armadura física proibida.
 const minLevel=it.grade===4?20:it.grade===3?10:it.grade===2?5:1;
 if(s.level<minLevel)return false;
 return true;
}
// Bônus de Maestria em Escudos: apenas uma peça física equipada recebe os bônus.
function masteredShield(s=state){
 if(druidActive(s))return null;
 return ownsSkill("maestria-escudos",s)&&(s.attributes?.destreza||0)>=2&&(s.attributes?.vigor||0)>=2&&(s.attributes?.forca||0)>=1&&(s.knowledges?.protecao||0)>=1?(s.items||[]).find(it=>it.type==="escudo"&&it.equipped)||null:null;
}
function shieldMasteryActive(item,s=state){
 const shield=masteredShield(s);
 return !!(shield&&item?.type==="escudo"&&shield.id===item.id);
}
function shieldIntegrityDisplay(item,s=state){
 const active=shieldMasteryActive(item,s),bonus=active?1:0;
 return {hp:(item?.hp||0)+(active&&!item.shieldMasteryBonusSpent?1:0),max:(item?.max||0)+bonus,bonus,active};
}
// O ponto extra não modifica a Integridade-base e não renasce ao reequipar.
function changeShieldIntegrity(item,delta,s=state){
 if(!item||item.type!=="escudo"||![-1,1].includes(Number(delta)))return;
 const active=shieldMasteryActive(item,s);
 if(delta<0){
  if(active&&!item.shieldMasteryBonusSpent){item.shieldMasteryBonusSpent=true;return;}
  item.hp=Math.max(0,item.hp-1);
 }else if(item.hp<item.max)item.hp=Math.min(item.max,item.hp+1);
 else if(active&&item.shieldMasteryBonusSpent)item.shieldMasteryBonusSpent=false;
}
function loseShieldIntegrity(item,amount,s=state){
 const loss=Math.min(shieldIntegrityDisplay(item,s).hp,Math.max(0,Math.floor(amount)||0));
 if(!loss)return 0;
 let rest=loss;
 if(shieldMasteryActive(item,s)&&!item.shieldMasteryBonusSpent){
  item.shieldMasteryBonusSpent=true;rest--;
 }
 item.hp=Math.max(0,item.hp-rest);
 return loss;
}
function shieldBoomerangReady(item,s=state){
 return !!(item?.type==="escudo"&&item.equipped&&!item.shieldGrounded&&
  ownsSkill("escudo-bumerangue",s)&&ownsSkill("maestria-escudos",s)&&
  ownsSkill("maestria-arremesso-armas",s)&&
  (s.attributes?.destreza||0)>=2&&(s.attributes?.forca||0)>=3);
}
// Resultado da rolagem de Escudo Bumerangue: mesma queda de Arremesso de Armas.
// E/P são contados dos dados mantidos; 2A convertido vale 1E na distância.
function shieldBoomerangResult(success,pavor,keptE,keptP,convertedE){
 if(success)return {returned:true,grounded:false,where:"portador",distance:null};
 return {returned:false,grounded:true,where:pavor>0?"perto-alvo":"caminho",
  distance:Math.max(0,Math.floor(keptE)+Math.floor(keptP)+Math.floor(convertedE))};
}
function prepareShieldBoomerang(id){
 if(state.pending){toast("Finalize a rolagem pendente antes de arremessar um escudo.");return;}
 if(editMode){toast("Conclua a edição da ficha antes de lançar o escudo.");return;}
 const shield=state.items.find(it=>it.id===id);
 if(!shieldBoomerangReady(shield)){toast("Escudo Bumerangue exige escudo físico equipado, Destreza 2, Força 3, Maestria em Escudos e Arremesso de Armas.");return;}
 if((state.practices.armas_conjuracao||0)<1){toast("O ataque exige Disciplina treinada para rolar os dados.");return;}
 const attribute=preferredQuickAttribute({type:"escudo"});
 if(!attribute){toast("O ataque requer ao menos um Atributo treinado.");return;}
 draft=freshDraft();
 draft.base={group:"practice",key:"armas_conjuracao"};
 draft.attribute={group:"attr",key:attribute};
 draft.mode="armas";draft.shieldThrowId=id;draft.shieldThrowMeters=8;
 draft.equipmentId="";draft.shieldRaise=false;
 sheetPage="play";render();save();
 revealRollComposer("composer-content",{behavior:"smooth",block:"start"});
 toast("Escudo Bumerangue: 1 Coragem para arremessar; no acerto, dano físico normal e características da peça. Até 8 m, retorno no acerto e queda na falha.");
}
function equippedArmor(s=state){if(druidActive(s))return null;return s.items.find(it=>it.type==="armadura"&&it.equipped&&canEquipArmor(s,it))||null;}
function armorDePenalty(s=state){
 const it=equippedArmor(s);
 return ({leve:0,medio:1,alto:2,extremo:3})[it?.weight]||0;
}
function armorDodgeBonus(s=state){
 return 0; // Armaduras não concedem bônus de DE.
}
// Todo modificador da armadura equipada vale para a DE de QUALQUER defesa.
// Teto da DE base: 8. Teto absoluto após modificadores: 9.
function deDefense(s=state){
 return Math.min(9,Math.max(0,deNatural(s)+armorDodgeBonus(s)-armorDePenalty(s)+(masteredShield(s)?1:0)));
}
function deDodge(s=state){return deDefense(s);} // Esquiva não recebe um segundo bônus.
function defensePresentation(s=state){
 const natural=deNatural(s),total=deDefense(s),bonus=armorDodgeBonus(s),penalty=armorDePenalty(s);
 const armor=equippedArmor(s);
 const type=armor?({muito_leve:"Leve (legado)",leve:"Leve",medio:"Média",alto:"Pesada",extremo:"Muito Pesada"}[armor.weight]||armor.name):null;
 const modifier=bonus-penalty,shieldBonus=masteredShield(s)?1:0;
 const baseCaption=armor?
  "DE base "+natural+" "+(modifier>=0?"+ ":"− ")+Math.abs(modifier)+" (armadura "+type+")":
  "DE base "+natural;
 return {label:"DE DEFENSIVA",value:total,caption:baseCaption+(shieldBonus?" + 1 (Maestria em Escudos)":"")+" = "+total+" · Todas as defesas · Teto base 8 / final 9"};
}
function capacity(){return 8+(state.attributes.forca||0)+Math.floor((state.attributes.vigor||0)/2);}
function bodyCapacity(){return capacity()-3;}
function bodyLoad(items=state.items){return items.filter(it=>itemPosition(it)!=="bag"||it.equipped).reduce((n,it)=>n+itemLoad(it),0);}
function quickSlots(items=state.items){return items.filter(it=>itemPosition(it)==="quick").reduce((n,it)=>n+it.qty,0);}
function backpackLoad(){return loadUsed()-bodyLoad();}
function validBodyChange(it,pos){const items=state.items.map(x=>x===it?{...x,position:pos,equipped:pos==="hands"||pos==="worn"}:x);if(quickSlots(items)>3){toast("Acesso rápido: máximo de 3 espaços.");return false;}if(bodyLoad(items)>bodyCapacity()+1e-9){toast("Capacidade corporal insuficiente; guarde equipamento ou aumente Força ou Vigor.");return false;}return true;}
function itemLoad(it){
 if(it.type==="escudo"&&it.shieldGrounded)return 0;
 if(it.catalogId===BASIC_PACK_ID)return 3*it.qty; // Escudo caído não ocupa a carga do personagem.
 const regular=it.manualAmmoLoad&&it.packSize?it.manualAmmoLoad*clamp(it.ammoRemaining,0,it.packSize)/it.packSize*it.qty:it.ammoRole==="supply"?ammoLotLoad(it)*ammoCount(it.ammoMix)/20:WEIGHTS[it.weight][1]*it.qty*((it.properties||[]).includes("Muito Leve")?0.5:1)+(it.ammoRole==="container"?ammoLotLoad(it)*ammoCount(it.ammoMix)/20:0);
 // A arma presa soma peso real categórico enquanto o escudo permanecer carregado
 // (mesmo se abaixado). O item é retirado do inventário ao abandonar o escudo.
 const embedded=it.type==="escudo"&&it.embeddedWeapon?
  WEIGHTS[it.embeddedWeapon==="pesado"?"alto":"medio"][1]:0;
 return regular+embedded;
}
function loadUsed(){return state.items.reduce((n,it)=>n+itemLoad(it),0)+resourceWeight(); /* Recursos de troca também ocupam Carga. */}
function loadPercent(){return 100*loadUsed()/Math.max(1,capacity());}
function loadStatus(p){return p>=100?"Sobrecarga":"Dentro da capacidade";}
function balance(){if(druidWeight())return ({leve:"Leve",medio:"Médio",pesado:"Pesado"})[druidWeight()];if(NPC_MODE)return "Pendente";if(state.race==="runa_espinhos")return "Pesado";const armor=equippedArmor();return armor?({muito_leve:"Leve (legado)",leve:"Leve",medio:"Médio",alto:"Pesado",extremo:"Muito Pesado"}[armor.weight]||"Pendente"):"Sem armadura";}
// A prévia subtrai o peso dos recursos de troca realmente gastos na compra.
function purchaseLoadPreview(entry,price){
 const current=loadUsed(),added=entry.externalPurchase?0:catalogPurchaseRows(entry).reduce((n,row)=>n+itemLoad(normalizedCatalogItem(row.ammoRole==="supply"?{...row,ammoMix:{[ammoTypesFor(row.ammoFamily)[0]]:20}}:row)),0);
 const paid=Math.min(Math.max(0,Number(price)||0),walletValue());
 const released=releasedTradeLoad(paid);
 const after=Math.max(0,current+added-released),max=capacity(),percent=100*after/max;
 return {current,added,released,after,max,percent,balance:loadStatus(percent),
  status:percent>=100?"over":"normal"};
}
function purchaseLoadMarkup(preview){
 const warning=preview.status==="over"?"Atenção: ficará em sobrecarga: −2E nos testes afetados e metade do deslocamento. A compra não é bloqueada.":
  
  "A compra permanece dentro da capacidade total.";
 return '<div class="fp-purchase-load fp-purchase-load-'+preview.status+'"><strong>Carga após compra: '+
  pad(preview.after)+' / '+preview.max+' Cargas ('+pad(preview.percent)+'%) · '+preview.balance+'</strong>'+
  '<small>Agora: '+pad(preview.current)+' · Item: +'+pad(preview.added)+' · Recursos gastos: −'+pad(preview.released)+' Cargas</small>'+
  '<span>'+warning+'</span></div>';
}
function loadBlocksMarkup(){
 const p=loadPercent(),over=p>=100;
 return Array.from({length:20},(_,i)=>{
  const fill=Math.max(0,Math.min(100,(p-i*5)*20));
  return '<span class="fp-load-block'+(over?' over':'')+'" style="--fp-fill:'+fill.toFixed(2)+'%" aria-hidden="true"></span>';
 }).join("");
}
// Mapa visual: cada célula equivale a 0,5 Carga (ilustrativo, sem novos limites por slots).
// Capacidade e carga continuam sendo calculadas pelas funções oficiais acima.
const CARGO_CELL_LOAD=0.5;
const CARGO_TYPES=new Set(["arma","armadura","escudo","foco"]);
function cargoCapacitySources(){
 const sources=[
  ["Corpo base",null,5],["Mochila",null,3],["Força",state.attributes.forca||0,state.attributes.forca||0],
  ["Vigor",state.attributes.vigor||0,Math.floor((state.attributes.vigor||0)/2)]
 ];
 return sources.map(([name,grade,base])=>({name,grade,gain:base}));
}
function cargoCapacitySourcesMarkup(){
 return cargoCapacitySources().map(src=>
  '<div class="fp-capacity-source"><small>'+esc(src.name)+(src.grade===null?'':' G'+src.grade)+'</small><strong>'+('+'+src.gain+' Carga')+'</strong></div>'
 ).join("");
}
function cargoGridMarkup(){
 const cellCount=capacity()*2;
 const items=state.items.map(it=>({
  name:it.name||"Item sem nome",amount:itemLoad(it),
  kind:CARGO_TYPES.has(it.type)?it.type:"outro"
 })).filter(it=>it.amount>0);
 const resource=resourceWeight();
 if(hasTradeSeal())items.push({name:"Selo de Troca",amount:.5,kind:"recurso"});
 if(physicalWallet()>0)items.push({name:"Recursos físicos de troca",amount:physicalWallet()/10,kind:"recurso"});
 let cursor=0;
 const intervals=items.map(it=>{
  const entry={...it,start:cursor,end:cursor+it.amount};
  cursor=entry.end;
  return entry;
 });
 return Array.from({length:cellCount},(_,i)=>{
  const start=i*CARGO_CELL_LOAD,end=start+CARGO_CELL_LOAD;
  const filled=intervals.map(it=>{
   const covered=Math.max(0,Math.min(it.end,end)-Math.max(it.start,start));
   if(covered<1e-9)return "";
   const width=Math.min(100,covered/CARGO_CELL_LOAD*100).toFixed(4);
   return '<span class="fp-cargo-part fp-cargo-part-'+it.kind+'" style="width:'+width+'%" title="'+
     esc(it.name)+' · '+pad(it.amount)+' Cargas"></span>';
  }).join("");
  return '<div class="fp-cargo-cell" aria-hidden="true">'+filled+'</div>';
 }).join("");
}
function keepLimit(extra=false){return Math.min(4,(state.level>=10?3:2)+(extra?1:0));}
function isSpiritualStrike(opts){return !!(opts?.asura||opts?.sphereShot);}
function strikeKeepLimit(opts){return keepLimit(isSpiritualStrike(opts)||!!opts?.extraKeep);}
function retentionCourage(opts){return Number(!!opts?.extraKeep&&!isSpiritualStrike(opts));}
function consumeStrikeSpheres(s,opts){if(isSpiritualStrike(opts)&&opts.spiritualVersion===1){s.spiritualSpheres.count=0;}}
const CRITICAL_FACES=Object.freeze({4:4,6:6,10:7,12:12,20:20});
function isCriticalFace(sides,face){return CRITICAL_FACES[sides]===face&&Number.isInteger(face);}
function face(sides,number){return FACES[sides]?.[number-1]||[0,0,0];}
function dataDice(g,grade){if(g==="attr"&&grade>6)return magicIntelligenceDice(Math.min(10,grade),0);return [...(g==="attr"?DICE_ATTR:DICE_FORM)[grade||0]];}
// Extensão extraordinária experimental: precedentes G7–G11, dois Graus por d20 adicional.
function magicIntelligenceDice(grade,level,raised=false){
 const g=Math.max(0,Math.floor(Number(grade)||0)+Math.floor(Number(level)||0)+Number(!!raised));
 if(g<=6||NPC_MODE)return dataDice("attr",Math.min(6,g));
 if(g<=9){const n=g-6;return [...Array(3-n).fill(10),...Array(n).fill(12)];}
 const n=Math.min(3,Math.floor((g-9)/2));
 return [...Array(3-n).fill(12),...Array(n).fill(20)];
}
function validD20Pool(pool,plan=draft){
 const high=pool.filter(d=>d.sides===20);
 return high.length<=1||(!NPC_MODE&&plan.mode==="conjuracao"&&!!plan.magicElement&&plan.magicComponents?.length>0&&high.length<=3&&high.every(d=>d.group==="attr"&&d.key===magicCastingAttribute(plan)));
}
function temporaryGradeDice(group,grade,raise=false){
 return dataDice(group,Math.min(druidActive()&&group==="attr"?10:6,Math.max(0,(Number(grade)||0)+(raise?1:0))));
}
function spiritualStrengthDice(base,spheres=0,extra=0){const table=[[4],[6],[6,6],[6,6,6],[6,6,10],[6,10,10],[10,10,10],[10,10,12],[10,12,12],[12,12,12],[12,12,12],[12,12,20]];const n=x=>Math.max(0,Math.floor(Number(x)||0));return [...table[Math.min(11,Math.min(6,n(base))+Math.min(5,n(spheres))+n(extra))]];}
function spiritualPool(s,grade,raised=false,extra=0){const count=ownsSkill("invocar-esfera-espiritual")&&!skillReq("invocar-esfera-espiritual")?sphereCount():0;return s.group==="attr"&&s.key==="forca"&&(count||extra)?spiritualStrengthDice(grade,count,Number(raised)+extra):temporaryGradeDice(s.group,grade,raised);}
function describeDicePool(dice){
 const packs=[];
 for(const sides of dice){
  const prev=packs.at(-1);
  if(prev&&prev.sides===sides)prev.count++;
  else packs.push({sides,count:1});
 }
 return packs.map(x=>x.count+"d"+x.sides).join(" + ");
}
function label(g,k){
 if(g==="equipment")return k;
 const source=(GROUPS[g]||[]).find(x=>x[0]===k);return source?.[1]||k;
}
function dieIcon(n){
 const shapes={
 4:'<polygon points="21,4 39,36 3,36"/><path d="M21 4 L21 27 L3 36 M21 27 L39 36"/>',
 6:'<polygon points="21,3 37,12 37,30 21,39 5,30 5,12"/><path d="M5 12 L21 21 L37 12 M21 21 L21 39"/>',
 10:'<polygon points="21,2 35,14 32,32 21,40 10,32 7,14"/><path d="M7 14 L21 9 L35 14 M21 9 L21 40 M7 14 L21 25 L35 14 M21 25 L10 32 M21 25 L32 32"/>',
 12:'<polygon points="21,2 35,8 40,21 34,34 21,40 8,34 2,21 7,8"/><path d="M21 9 L31 16 L28 29 L14 29 L11 16 Z M21 2 L21 9 M35 8 L31 16 M40 21 L31 16 M34 34 L28 29 M21 40 L28 29 M8 34 L14 29 M2 21 L11 16 M7 8 L11 16"/>',
 20:'<polygon points="21,2 34,8 40,21 34,35 21,40 8,35 2,21 8,8"/><path d="M21 2 L21 40 M8 8 L34 35 M34 8 L8 35 M2 21 L40 21 M8 8 L21 21 L34 8 M8 35 L21 21 L34 35"/>'
 };
 return '<svg viewBox="0 0 42 42" aria-hidden="true">'+(shapes[n]||shapes[4])+'</svg>';
}
function faceRunesMarkup(symbols,criticalFace=false){
 const glyphs=["ᛋ","ᚨ","ᚦ"];
 if(!symbols.some(Boolean))return'<span class="fp-blank-rune" aria-label="Face sem símbolos">—</span>';
 return symbols.map((n,i)=>Array.from({length:n},()=>'<span class="fp-face-rune '+["e","a","p"][i]+
  (criticalFace?' fp-critical-glyph':'')+'">'+glyphs[i]+'</span>').join("")).join("");
}
function symbolMarkup(symbols,criticalFace=false){
 if(!symbols.some(Boolean))return'<span>—</span>';
 return ['e','a','p'].map((type,i)=>symbols[i]?'<span class="'+type+'">'+symbols[i]+
  '<span'+(criticalFace?' class="fp-critical-glyph"':'')+'>'+['ᛋ','ᚨ','ᚦ'][i]+'</span></span>':"").join("");
}
function syncFields(){
 const race=$("char-race");if(race)race.value=raceGroup(state.race);
 for(const [id,key] of [["char-name","name"],["char-concept","concept"],["char-virtue","virtue"],["char-personality","personality"],["char-notes","notes"]]){
  $(id).value=state[key];
 }
 $("char-level").value=state.level;
 $("portrait-image").src=state.portrait||"../assets/codex-logo.svg";
 $("portrait-trigger").classList.toggle("fp-has-portrait",!!state.portrait);
}

function raceOptions(list,value){return '<option value="">Escolha o elemento</option>'+list.map(([id,n])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+n+'</option>').join("");}
function raceForm(){
 const group=state.pendingMixedRace||raceGroup(state.race);
 return '<label class="fp-wiz-field">Origem / Raça<select data-race-select aria-label="Origem / Raça">'+
  raceGroupChoices().map(([id,label])=>'<option value="'+id+'"'+(id===group?' selected':'')+'>'+label+'</option>').join("")+
  '</select></label>';
}
function mixedHeritageForm(){
 const group=state.pendingMixedRace||raceGroup(state.race),mixed=MIXED_RACE_GROUPS[group];
 if(!mixed)return "";
 const chosen=!state.pendingMixedRace&&mixed.variants.includes(state.race)?state.race:"";
 const names={humano:"Humano",lucker_puro:"Lucker Puro",lucker_sangue:"Lucker de Sangue"};
 const racial={
  humano:[["Perseverança Humana · 0 XP","Rerrole um teste uma vez por descanso longo."],["Fuzileiro · 0 XP","Com a Perícia em Armas de Fogo habilitada, eleve o primeiro dado em mais um Grau. Uma característica própria da arma é gratuita no acerto comum; efeitos de impacto da munição não são gratuitos."]],
  lucker_puro:[["Domínio Psíquico · 0 XP","Reduz em 1 turno a preparação de conjurações exclusivamente de Psique, até o mínimo de zero. Custos e requisitos da magia permanecem."],["Mana Primordial","Com Domínio Mágico adquirido, a capacidade base é 2 Manas em vez de 1. Inteligência base G6 acrescenta mais 1, como na regra geral."]],
  lucker_sangue:[["Transfusão Sanguinária · 0 XP","Gaste 1 Coragem e consuma 3 marcas elegíveis de sangue inimigo para recuperar 1 Vida. Não exige comprar Elemento Sangue nem Domínio Mágico."]]
 };
 const evolution={
  humano:[["normal","XP normal","Todos os custos seguem a tabela humana, sem descontos ou custos elevados."]],
  lucker_puro:[["discount","XP reduzido","Inteligência e Destreza. G1 de cada Atributo disponível por 0 XP."],["elevated","XP elevado","Força e Atletismo."]],
  lucker_sangue:[["discount","XP reduzido","Vigor e Agilidade. G1 de cada Atributo disponível por 0 XP."],["elevated","XP elevado","Influência e Apresentação."]]
 };
 const cards=mixed.variants.map(id=>{
  const [origin,cost]=MIXED_ORIGINS[id],selected=chosen===id;
  return '<label class="fp-heritage-card fp-heritage-option'+(selected?' is-selected':'')+'">'+
   '<span class="fp-heritage-option-head"><input type="radio" name="mixed-heritage" data-mixed-heritage value="'+id+'"'+(selected?' checked':'')+' aria-label="'+MIXED_HERITAGE_NAMES[id]+' · Racial '+names[origin]+' e evolução '+names[cost]+'"><span class="fp-heritage-option-state">'+(selected?'Selecionado':'Selecionar')+'</span></span>'+
   '<span class="fp-heritage-origin">'+MIXED_HERITAGE_NAMES[id]+'</span>'+
   '<span class="fp-heritage-package"><span class="fp-kicker">01 · BÔNUS RACIAL</span><strong class="fp-heritage-cost-origin">'+names[origin]+'</strong>'+
   racial[origin].map(([title,detail])=>'<span class="fp-heritage-benefit"><strong>'+title+'</strong><span class="fp-heritage-detail">'+detail+'</span></span>').join("")+'</span>'+
   '<span class="fp-heritage-package"><span class="fp-kicker">02 · EVOLUÇÃO DE XP</span><strong class="fp-heritage-cost-origin">'+names[cost]+'</strong>'+
   evolution[cost].map(([tone,title,detail])=>'<span class="fp-heritage-benefit"><strong class="fp-heritage-'+tone+'">'+title+'</strong><span class="fp-heritage-detail">'+detail+'</span></span>').join("")+'</span></label>';
 }).join("");
 const lore=group==="humano_arcano"?"Descendente da união de casas humanas e Luckers Puros em Arcanum.":"Criado artificialmente por magia e modificação genética, com Pedra da Alma implantada no coração.";
 return '<section class="fp-heritage-section" aria-label="Herança de '+mixed.label+'">'+
  '<div class="fp-wiz-reminder fp-heritage-intro"><b>Herança de '+mixed.label+'</b><p>'+lore+'</p><p>Selecione uma herança. Cada card reúne o bônus racial de uma origem e a evolução de XP da outra.</p></div>'+
  '<div class="fp-heritage-cards" role="radiogroup" aria-label="Escolha de herança">'+cards+'</div>'+
  '<div class="fp-heritage-result" role="status">'+(chosen?'<strong>Herança selecionada</strong><p>'+mixed.label+' — '+MIXED_HERITAGE_NAMES[chosen]+' · Racial: '+names[MIXED_ORIGINS[chosen][0]]+' · Evolução: '+names[MIXED_ORIGINS[chosen][1]]+'</p>':'<strong>Herança pendente</strong><p>Selecione um card antes de avançar aos Atributos.</p>')+'</div>'+
  '<p class="fp-heritage-note">Perícias comuns mantêm seus custos e requisitos. Descontos não concedem Graus automaticamente. Longevidade e efeitos mecânicos do implante nas linhagens mistas permanecem em revisão.</p></section>';
}
function chooseRaceGroup(id){
 if(state.creationLocked||state.pending||!raceGroupChoices().some(([key])=>key===id))return;
 if(Object.hasOwn(MIXED_RACE_GROUPS,id)&&raceGroup(state.race)!==id){
  state.pendingMixedRace=id;wizardStep=0;wizardReached=0;render();wizardPersist();save();return;
 }
 if(Object.hasOwn(MIXED_RACE_GROUPS,id)){
  state.pendingMixedRace="";render();wizardPersist();save();return;
 }
 changeRace(id);
}
function chooseMixedHeritage(id){
 const group=state.pendingMixedRace||raceGroup(state.race);
 if(!MIXED_RACE_GROUPS[group]?.variants.includes(id))return;
 changeRace(id);
}
function raceBenefitsForm(){
 const heritage=mixedHeritageForm();
 if(heritage)return heritage;
 const c=RACES[state.race]||RACES.humano;
 const free=racialStartingAttributes(state.race).map(id=>A.find(([k])=>k===id)?.[1]||id);
 const sources=free.length?'<p><strong>Grau 1 disponível por 0 XP: '+esc(free.join(" + "))+'</strong>. Escolha os graus que deseja adquirir; nenhum é automático.</p>':'<p>Nenhum Atributo concedido automaticamente nesta raça.</p>';
 const extras=racialExtraG1(),repair=extras.length?
  '<div><p>Há '+extras.length+' Atributo(s) extra(s) em G1. Eles não são benefícios automáticos desta raça; podem ser compras ou resíduos de fichas anteriores.</p><button type="button" class="fp-secondary" data-action="wizard-racial-repair">Revisar graus extras</button></div>':"";
 const pure="";
 const rune=state.race==="runa_espinhos"?'<label class="fp-wiz-field">Essência corporal (não concede Perícia)<select data-race-element="rune-0">'+raceOptions(RUNE_ELEMENTS,state.runeElements[0])+'</select></label>':'';
 return heritage+pure+rune+'<div class="fp-wiz-reminder fp-wiz-race-info"><b>'+c[0]+'</b><p>'+c[1]+'</p><p>'+c[2]+'</p>'+sources+'<p>Benefícios raciais em Perícias não concedem outros Graus; graus superiores seguem a tabela.</p>'+repair+'</div>';
}
function changeRace(id){
 if(!Object.hasOwn(RACES,id)||state.creationLocked||state.pending)return;
 if(id===state.race){state.pendingMixedRace="";render();wizardPersist();save();return;}
 const old=state.race,candidate=structuredClone(state);
 // A seleção "Começar com" é específica da origem em que foi escolhida.
 // Desfazer somente esse investimento G1 registrado pelo assistente.
 if(wizardStarterPurchased&&(candidate.attributes[wizardStarterPurchased]||0)===1&&
    (candidate.attributes[wizardStarterPurchased]||0)===1)
  candidate.attributes[wizardStarterPurchased]=0;
 candidate.race=id;candidate.pendingMixedRace="";candidate.perseverancaUsed=false;candidate.pureElement="";candidate.runeElements=["",""];candidate.runeShieldFreeUsed=false;
 // Nunca preservar a escolha do assistente entre origens: esse era o vazamento
 // Runa→Sangue (Força) e Sangue→Puro (Agilidade).
 applyRacialStartingAttributes(candidate);
 const duplicate=candidate.skills.some(key=>racialGrants(candidate).includes(key));
 const blocked=dependentsValid(candidate);
 if(duplicate||blocked||xpCosts(candidate).free<0){
  toast(duplicate?"Perícia já comprada: devolva-a antes de recebê-la gratuitamente pela origem.":blocked||"XP insuficiente para a nova linhagem.");
  render();return;
 }
 state=candidate;
 for(const item of state.items)if(item.type==="armadura"&&item.equipped&&!canEquipArmor(state,item))item.equipped=false;
 wizardStarterAttribute="";wizardStarterPurchased="";wizardStarterTraining="";
 wizardStarterPhase="attr";wizardStep=0;wizardReached=0;
 if(ownsSkill("criar-item-foco-magia")){
  if(!state.elementalCrystal.quantity){state.elementalCrystal.quantity=1;state.elementalCrystal.element="";}
 }else if(racialOrigin({race:old})==="lucker_puro"||old==="runa_espinhos"){
  state.elementalCrystal.quantity=0;state.elementalCrystal.element="";
 }
 geneDraft.clear();genePendingSkills.clear();geneSelected="attr:"+(racialStartingAttributes(id)[0]||"forca");
 render();wizardPersist();save();
}
function racialExtraG1(s=state){return [];}
function repairRacialG1(){
 if(state.creationLocked||state.pending)return;
 const extras=racialExtraG1();
 if(!extras.length){toast("Nenhum Grau 1 adicional encontrado.");return;}
 const names=extras.map(([,name])=>name).join(", ");
 if(!confirm("Revisar os Graus 1 adicionais desta ficha?\\n\\nSerão removidos: "+names+
  ".\\n\\nAtenção: o sistema não consegue distinguir em fichas antigas uma compra manual de um Grau residual de outra raça. Se algum desses Graus foi comprado intencionalmente, CANCELE e não use esta correção. Graus 2+ serão mantidos."))
  return;
 const candidate=structuredClone(state);
 for(const [id] of extras)candidate.attributes[id]=0;
 const blocked=dependentsValid(candidate);
 if(blocked){toast("Limpeza cancelada: "+blocked);return;}
 state=candidate;
 wizardStarterAttribute="";wizardStarterPurchased="";wizardStarterTraining="";
 wizardStarterPhase="attr";wizardStep=0;wizardReached=0;
 geneDraft.clear();genePendingSkills.clear();
 render();wizardPersist();save();
 toast("Graus 1 adicionais removidos. Apenas os da origem continuam automáticos.");
}
function changeRaceElement(key,value){
 if(state.pending)return;
 // Ficha concluída cuja escolha antiga foi revogada pode escolher uma vez,
 // sem refazer a criação nem permitir trocar benefícios já válidos livremente.
 const initialRepair=state.creationLocked&&key==="rune-0"&&state.race==="runa_espinhos"&&!state.runeElements[0]&&RUNE_ELEMENTS.some(([id])=>id===value);
 if(state.creationLocked&&!initialRepair)return;
 const oldPure=state.pureElement,oldRune=[...state.runeElements];
 if(key==="rune-0"&&state.race==="runa_espinhos"&&(value===""||RUNE_ELEMENTS.some(([id])=>id===value)))state.runeElements[0]=value;
 else return;
 if(dependentsValid(state)){
  state.pureElement=oldPure;state.runeElements=oldRune;toast("A alteração deve preservar os requisitos das compras existentes.");render();return;
 }
 render();save();
}
function renderRacePanel(){
 const select=$("char-race"),info=$("race-description"),panel=$("race-benefit-panel"),c=RACES[state.race]||RACES.humano;
 if(select)select.value=raceGroup(state.race);
 if(info)info.textContent=c[1]+" "+c[2]+" "+raceCaution();
 if(!panel)return;
 const names=racialGrants(state).map(id=>SKILLS.find(row=>row[0]===id)?.[1]||id);
 panel.innerHTML='<strong>'+c[0]+'</strong><p>'+c[1]+'</p><p>'+esc(heritageLabel(state.race)||c[2])+'</p>'+(names.length?'<p>Perícias raciais gratuitas: '+esc(names.join(", "))+'.</p>':'')+
 (state.race==="runa_espinhos"&&state.creationLocked&&!state.runeElements[0]?'<label class="fp-wiz-field">Escolher essência corporal<select data-race-element="rune-0">'+raceOptions(RUNE_ELEMENTS,state.runeElements[0])+'</select></label>':'')+
 (state.race==="runa_espinhos"?'<p><strong>Explosão Rúnica:</strong> 2 Coragens; raio mínimo 5 m; amplificação com a Coragem restante e dano integral no conjurador e nos alvos atingidos. <a href="../pericias/explosao-runica.html">Consultar regra</a>. Resolução manual.</p>'+
 (state.runeElements?.[1]?'<p><small>Ficha legada: o segundo elemento '+esc(RUNE_ELEMENTS.find(([id])=>id===state.runeElements[1])?.[1]||state.runeElements[1])+' foi preservado apenas como dado histórico; não é mais gratuito e pode ser comprado separadamente.</small></p>':''):'')+
 (racialOrigin(state)==="humano"?'<p>Perseverança Humana: <strong>'+(state.perseverancaUsed?'Usada':'Disponível')+'</strong> (1 rerrolagem/teste por descanso longo).</p>'+
 '<button type="button" data-action="human-reroll-use"'+(state.perseverancaUsed?' disabled':'')+'>Marcar uso</button> '+
 '<button type="button" data-action="human-long-rest"'+(!state.perseverancaUsed?' disabled':'')+'>Descanso longo</button>'+
 '<p><small>Controle manual; esta interface ainda não refaz a rolagem automaticamente.</small></p>':'');
}

function renderDiceLegend(){
 $("dice-legend").innerHTML=[4,6,10,12,20].map(n=>'<span class="fp-die-badge fp-die-d'+n+'">'+dieIcon(n)+'<b>d'+n+'</b></span>').join("");
}

/* Pós-criação: páginas separadas para jogar, evoluir, Codex Genético e inventário. */
const ELEMENT_SKILLS=[["fogo","Fogo"],["agua","Água"],["vento","Ar"],["terra","Terra"],["sagrado","Sagrado"],["veneno","Veneno"],["sangue","Sangue"],["trevas","Trevas"]];

/* Conjuração livre: efeitos/tempo definidos no Livro; efeitos de amplificação não recebem números inventados. */
function magicElementId(value){
 const raw=String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
 return ({ar:"vento",vento:"vento",psique:"psiquico",psiquico:"psiquico",agua:"agua",fogo:"fogo",terra:"terra",sagrado:"sagrado",sangue:"sangue",trevas:"trevas",veneno:"veneno"})[raw]||"";
}
function learnedElementSkills(s=state){
 return ELEMENT_SKILLS.filter(([id])=>ownsSkill(id,s));
}
function eligibleElementSkills(s=state){
 return learnedElementSkills(s).filter(([id])=>!skillReq(id,s));
}
function memorizedElementSkills(s=state){
 const learned=eligibleElementSkills(s);
 return s.memorizedElements===null||s.memorizedElements===undefined?learned.slice(0,elementalMemoryCapacity(s)):learned.filter(([id])=>s.memorizedElements.includes(id));
}
function magicKnownElements(s=state){
 if(!ownsSkill("criar-item-foco-magia",s)||skillReq("criar-item-foco-magia",s))return [];
 return [["psiquico","Psique"],...memorizedElementSkills(s)];
}
function elementalMemoryCapacity(s=state){
 return Math.floor(Math.max(0,Number(s.attributes?.inteligencia)||0)/2)+Number(ownsSkill("mestre",s)&&!skillReq("mestre",s));
}
function magicLevelLimit(s=state){
 return druidGiant(s)?Math.min(2,Number(s.attributes?.inteligencia)||0):Math.max(0,Number(s.attributes?.inteligencia)||0);
}
function elementalMemoryMarkup(){
 const learned=learnedElementSkills(),eligible=eligibleElementSkills(),memorized=memorizedElementSkills(),ready=magicKnownElements();
 if(!learned.length&&!ready.length)return "";
 const selected=new Set(memorized.map(([id])=>id)),grade=Number(state.attributes?.inteligencia)||0,capacity=elementalMemoryCapacity(),over=memorized.length>capacity;
 const rows=learned.map(([id,name])=>{
  const qualified=eligible.some(([key])=>key===id),active=selected.has(id);
  return '<button type="button" class="fp-active-element-choice'+(active?' is-active':'')+'" data-action="toggle-active-element" data-id="'+esc(id)+'" aria-pressed="'+active+'" aria-label="'+esc(name+(active?' · desativar':' · ativar'))+'" title="'+esc(qualified?(active?'Desativar '+name:'Ativar '+name):'Requisitos não atendidos')+'"'+(!qualified||state.pending||editMode||(!active&&selected.size>=capacity)?' disabled':'')+'><span class="fp-active-element-icon">'+codexSkillIcon(id)+'</span><span>'+esc(name)+'</span></button>';
 }).join("");
 const base=ready.some(([id])=>id==="psiquico")?'<span class="fp-active-element-choice is-base" title="Psique é o elemento base e não ocupa a capacidade adicional"><span class="fp-active-element-icon">'+codexSkillIcon("psiquico")+'</span><span>Psique</span><small>Base</small></span>':"";
 return '<summary aria-label="Elementos ativos · '+memorized.length+' de '+capacity+' espaços adicionais"><span>Elementos ativos</span><small>'+memorized.length+'/'+capacity+' adicionais</small></summary><div class="fp-element-memory-body"><div class="fp-active-element-meta"><span>Inteligência G'+grade+'</span><span>'+eligible.length+' habilitados · '+capacity+' espaços</span></div>'+(over?'<small class="fp-alert invalid">Reduza os elementos ativos ao limite para conjurar.</small>':"")+'<div class="fp-element-memory-list">'+base+rows+'</div></div>';
}
function applyElementalMemory(ids){
 if(state.pending||editMode)return false;
 const eligible=eligibleElementSkills(),chosen=[...new Set(ids)];
 if(chosen.some(id=>!eligible.some(([key])=>key===id)))return false;
 // Fichas antigas acima do novo limite podem reduzir a seleção gradualmente, nunca ampliá-la.
 if(chosen.length>elementalMemoryCapacity()&&chosen.length>=memorizedElementSkills().length)return false;
 state.memorizedElements=chosen;
 // Preservar a composição em preparo quando a alteração não remove um elemento utilizado.
 if(draft.mode==="conjuracao"){
  const allowed=new Set(magicKnownElements().map(([id])=>id));
  if((draft.magicElement&&!allowed.has(draft.magicElement))||(draft.magicShield&&!allowed.has(draft.magicShieldElement))||(draft.magicInvocation&&!allowed.has(draft.magicInvocationElement))||(draft.magicComponents||[]).some(c=>!allowed.has(c.element))){const de=draft.de,situation=draft.situation;draft=freshDraft();draft.de=de;draft.situation=situation;}
 }
 return true;
}
function isSoulStone(item){return item?.type==="foco"&&/pedra da alma/i.test(item.catalogId||item.name||"");}
function focusMatches(item,element){return item?.type==="foco"&&(isSoulStone(item)?["sangue","psiquico"].includes(element):magicElementId(item.element||"psiquico")===element);}
function magicCompatibleFoci(element){return state.items.filter(item=>focusMatches(item,element));}
function magicSelectedFocus(plan=draft){
 return magicCompatibleFoci(plan.magicElement).find(item=>item.id===plan.magicFocusId)||null;
}
function magicSelectedSecondFocus(plan=draft){
 return magicCompatibleFoci(plan.magicSecondElement).find(item=>item.id===plan.magicSecondFocusId)||null;
}
function baseMagicPreparationTurns(grade,charges,hasFocus=false,hasSecondFocus=false){
 if(grade===1)return 1;
 if(grade===2)return hasFocus&&charges>=1?1:2;
 if(grade===3)return Math.max(1,3-(hasFocus?Math.min(2,charges):0));
 if(grade===4)return Math.max(3,6-(hasFocus&&hasSecondFocus?Math.min(3,charges):0));
 return 1;
}
function magicPreparationTurns(grade,charges,hasFocus=false,hasSecondFocus=false,element="",s=state){
 const base=baseMagicPreparationTurns(grade,charges,hasFocus,hasSecondFocus);
 return Math.max(1,base-Number(racialOrigin(s)==="lucker_puro"&&element==="psiquico"&&grade!==4));
}
function magicCourageCost(plan=draft){
 return Array.isArray(plan.magicComponents)?modularMagic(plan).courage:(plan.magicGrade===4?2:plan.magicGrade===3?1:0)+(plan.magicAmplify?1:0);
}
const MAGIC_MANIFESTATIONS={
 psiquico:[[1,"Pulso Psíquico"],[2,"Mentalismo"],[2,"Ilusão"]],
 vento:[[1,"Disparo de Vácuo"],[2,"Elevação"],[3,"Rajada Direcionada"],[4,"Tornado"]],
 fogo:[[1,"Queimar"],[2,"Incendiar"],[3,"Incinerar"],[4,"Derreter"]],
 agua:[[1,"Dano convencional"],[2,"Congelar"],[2,"Descongelar"],[3,"Cortar"],[3,"Derrubar"],[4,"Perfurar"]],
 terra:[[1,"Manipulação Sísmica"],[2,"Prender"],[2,"Derrubar"],[2,"Cravar"],[2,"Deslocar"],[2,"Ruptura"],[2,"Moldar"],[3,"Sentido Sísmico"]],
 veneno:[[1,"Manipular"],[2,"Modificar"]],
 sagrado:[[1,"Apaziguar Temor"],[2,"Conversão Sagrada"],[3,"Bênção"]],
 trevas:[[1,"Penumbra"],[2,"Assombrar"],[3,"Amplificação Sinistra"],[4,"Divisão das Sombras"],[5,"Aflição"]],
 sangue:[[1,"Seta de Sangue"],[2,"Explosão de Coágulos"],[3,"Hemorragia Traumática"],[4,"Fio de Sangue"]]
};
// Aplicações transcritas das tabelas de manifestações de livro.html (08/12/2026).
const MAGIC_MANIFESTATION_EFFECTS={
 "psiquico": [
  "Atrair, repelir, levitar, arremessar e manipular matéria. Peso Leve; ampliação da intensidade em revisão.",
  "Investigar informações, Perícias e conhecimentos de outra criatura.",
  "Alterar a percepção de outra criatura."
 ],
 "vento": [
  "Empurrar ou puxar até 4 m.",
  "Levanta um corpo Médio; cada E excedente sobre T aumenta a altura em metros. Acima de 4 m, o alvo pode testar para reduzir dano de queda. Base e procedimento exatos em revisão.",
  "Duas rajadas ou uma com controle preciso de direção, como em L.",
  "Manifestação circular e vácuo; empurrar ou puxar até 8 m, sem levantar automaticamente."
 ],
 "fogo": [
  "Alvo único; manifestação ofensiva convencional.",
  "Área de 3 × 3 m.",
  "Área de 3 × 3 m; dano ampliado à Integridade.",
  "Área de 3 × 3 m; propriedade destrutiva superior."
 ],
 "agua": [
  "Dano convencional.",
  "Congelar para conter ou remover congelamento.",
  "Congelar para conter ou remover congelamento.",
  "Cortar aplica Sangrando.",
  "Derrubar aplica Caído.",
  "Aplicar perfuração."
 ],
 "terra": ["Move rochas, modifica terreno, desloca 1 m em qualquer direção ou arremessa uma rocha Média.","Restringe movimento pelo terreno.","Aplica Caído.","Aplica Cravar.","Desloca pelo terreno.","E+T como dano à Integridade, sem ignorar armadura.","Sustenta estrutura de 1 m de altura e 40 cm de largura e comprimento; divide em partes, cria pilares, cobertura, escalada, projeção ou enterra.","Detecta vibrações em 18 × 18 m."],
 "veneno": [
  "Manipular substância venenosa disponível.",
  "Alterar propriedades do veneno; parâmetros em revisão."
 ],
 "sagrado": ["+1A na próxima rolagem do beneficiado.","Converte 1T em 1E de um aliado próximo ao atacar um inimigo próximo dele, ou de um aliado próximo do conjurador.","Eleva Influência em vez de Inteligência na conjuração; custa 1 Coragem, recupera Coragem e eleva um Atributo nas rolagens, sem alterar DE ou Vida."],
 "trevas": ["−1A na próxima ação ou ataque do alvo; não é Desvantagem.","Converte 1E do atacante em 1T.","+1T antes da DE.","+2T e dois alvos; substitui Amplificação Sinistra.","Eleva Influência em vez de Inteligência na conjuração; reduz um Atributo do alvo em E−T Graus positivos por uma rodada."],
 "sangue": ["Causa dano à Integridade da armadura; se o alvo estiver Sangrando, impede recuperação de Mana Primordial por uma rodada.","Em um alvo Sangrando, causa dano à Integridade e à Vida pelo sangue escorrido.","Causa Trauma e dano direto à Vida de alvo Sangrando.","Eleva Influência em vez de Inteligência na conjuração; controla fisicamente criatura Sangrando, forçando uma rolagem escolhida, por uma rodada."]
};
function focusCapacity(item){return item.category==="pesado"||item.weight==="alto"?3:item.category==="medio"||item.weight==="medio"?2:1;}
function concentrationRows(s=state){return Array.isArray(s.concentrations)?s.concentrations:[];}
function heldMana(s=state){return concentrationRows(s).reduce((n,x)=>n+Number(x.primordial||0),0);}
function heldFocus(id,s=state){return concentrationRows(s).reduce((n,x)=>n+(x.foci||[]).filter(y=>y.id===id).reduce((k,y)=>k+Number(y.amount||0),0),0);}
function freeManaCeiling(s=state){return Math.max(0,manaMaximum(s)-heldMana(s));}
function freeFocusCeiling(it,s=state){return Math.max(0,focusCapacity(it)-heldFocus(it.id,s));}
function arcaneShieldIntegrity(result){return Math.max(0,Number(result.E)||0)+Math.floor(Math.max(0,Number(result.P)||0)/2);}
function registerMagicConcentration(p,result){
 const m=p.opts.magicModular;if(!m?.concentrate||!result.success&&!result.comparisonPending)return;
 const effects=m.components.map(x=>{const i=MAGIC_MANIFESTATIONS[x.element]?.findIndex(([lv,name])=>lv===x.level&&name===x.name);return x.name+(i>=0&&MAGIC_MANIFESTATION_EFFECTS[x.element]?.[i]?": "+MAGIC_MANIFESTATION_EFFECTS[x.element][i]:"");}).join(" · ").slice(0,500);
 const integrity=m.shield?arcaneShieldIntegrity(result):m.invocation?Math.max(0,Number(result.E||0)-Number(result.P||0)):m.controlIntegrity==="pure"?Math.max(0,result.reached):m.controlIntegrity==="hybrid"?Math.max(0,Math.floor(result.reached/2)):null;
 if(m.invocation&&integrity===0)return;
 state.concentrations=[...concentrationRows(),{id:getId(),skill:m.shield?"escudo-arcano":m.invocation?"invocacao-elemental":"",name:m.shield?"Escudo Arcano":m.invocation?"Invocação Elemental":m.components.map(x=>x.name).join(" + ").slice(0,160)||"Manifestação",elements:m.elements,effects,comparisonPending:!!result.comparisonPending,preparationTurns:recordedMagicWait(m),primordial:m.heldPrimordial,foci:m.heldFoci,force:result.E+Math.floor(result.P/2),reached:result.reached,physicalShield:!!m.physicalShield,integrity,integrityMax:integrity}];
}
function cancelMagicForDamage(damage,life){
 const old=concentrationRows();state.concentrations=old.filter(x=>x.id==="druidic-form"||!life&&damage<=x.force);if(druidActive()&&state.transformation.size==="pequena"&&(life||damage>0))druidRevert();
 const p=state.pending;
 if(p?.opts?.magicModular){const sc=life?null:score();if(life||(p.selected.length&&damage>sc.E+Math.floor(sc.P/2))){state.pending=null;toast("Conjuração interrompida; recursos já pagos não retornam.");}}
 if(state.concentrations.length<old.length)toast("Concentração interrompida; Mana liberada fica consumida.");
}
function concentrationIcon(label="Concentração Mágica"){return '<button type="button" class="fp-concentration-icon" data-action="concentration-open" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+codexSkillIcon("psiquico")+'</button>';}
function concentrationReached(x,s=state){
 if(x.reached!=null)return x.reached;
 // Fichas anteriores: recuperar somente correspondência inequívoca no histórico, sem rerrolar.
 const matches=(s.history||[]).filter(h=>h.magicModular?.concentrate&&!!h.magicModular.shield===(x.skill==="escudo-arcano")&&!!h.magicModular.invocation===(x.skill==="invocacao-elemental")&&[...(h.magicModular.elements||[])].sort().join("|")===[...x.elements].sort().join("|")&&Number(h.E)+Math.floor(Number(h.P)/2)===x.force&&(!x.skill?h.magicModular.components?.map(c=>c.name).join(" + ").slice(0,160)===x.name:true)&&(x.integrityMax==null||!h.magicModular.shield||h.arcaneShieldIntegrity===x.integrityMax)&&Number.isFinite(h.reached));
 return matches.length===1?matches[0].reached:null;
}
function concentrationHasPhysicalShield(x){return x.physicalShield==null?x.elements.includes("psiquico"):x.physicalShield;}
function concentrationEffectText(x){
 const text=x.effects||"";
 return text.replace("Ocultar ou aplicar sombra.","Ao ser atacado, converta 1 Êxito do atacante em 1 Temor (−1E, +1T). Vantagem Absoluta (+1E) nas rolagens de Furtividade.");
}
function renderConcentrationControls(){
 let d=$("fp-concentration-dialog");
 if(!d){d=document.createElement("dialog");d.id="fp-concentration-dialog";d.className="fp-concentration-dialog";document.body.append(d);}
 const rows=concentrationRows();
 const shields=rows.filter(x=>x.skill==="escudo-arcano"),it=$("armor-integrity-text");
 if(it){let host=$("fp-concentration-integrity");if(!host){host=document.createElement("span");host.id="fp-concentration-integrity";it.after(host);}host.innerHTML=shields.length?concentrationIcon("Escudo Arcano · Integridade e concentração")+shields.map(x=>'<span class="fp-arcane-integrity" title="'+esc(x.elements.join(" + "))+' · Integridade do Escudo Arcano'+(x.preparationTurns?' após preparação':'')+'">Escudo '+(x.integrity==null?'—':x.integrity+'/'+(x.integrityMax??x.integrity))+(x.preparationTurns?'*':'')+'</span>').join(""):"";}
 const name=el=>el==="psiquico"?"Psique":ELEMENT_SKILLS.find(([id])=>id===el)?.[1]||el;
 const pending=state.pending?.opts?.magicModular?state.pending:null;
 const pendingScore=pending?.selected?.length?score():null;
 d.innerHTML='<div class="fp-concentration-heading"><h3>Concentração Mágica</h3><button type="button" class="fp-secondary" data-action="concentration-close">Fechar</button></div>'+
 (pending?'<article><strong>Conjuração em curso</strong><p>DE alcançável: '+(pendingScore?pendingScore.reached:'—')+'</p><button type="button" class="fp-secondary" data-action="concentration-cancel-cast">Quebrar concentração</button></article>':'')+
 (rows.length?rows.map(x=>{const reached=concentrationReached(x),shield=x.skill==="escudo-arcano",effect=concentrationEffectText(x);return '<article><strong>'+esc(x.name)+'</strong><p>'+esc(x.elements.map(name).join(" + "))+' · DE '+(reached==null?'não registrada':reached)+'</p>'+(shield?'<p>'+ (concentrationHasPhysicalShield(x)?'Resistência física':'Não absorve dano físico')+'</p>':'')+(x.comparisonPending?'<p>Resultado sujeito à confirmação do Narrador.</p>':'')+(x.preparationTurns?'<p>Aplicável após '+(x.preparationTurns+1)+' turnos totais (Narrador).</p>':'')+(effect?'<p>'+esc(effect)+'</p>':'')+'<p>'+x.primordial+' Mana Primordial reservada'+x.foci.map(y=>' · '+esc(y.name)+' '+y.amount+' carga(s)').join("")+'</p>'+(x.integrity!==null?'<div class="fp-concentration-integrity-row"><strong>Integridade '+x.integrity+'/'+(x.integrityMax??x.integrity)+'</strong><button type="button" class="fp-secondary" data-action="concentration-integrity" data-id="'+esc(x.id)+'" aria-label="Reduzir Integridade de '+esc(x.name)+'"'+(x.integrity<=0?' disabled':'')+'>−1 Integridade</button></div>':'')+'<button type="button" class="fp-secondary" data-action="concentration-end" data-id="'+esc(x.id)+'">Quebrar concentração</button></article>';}).join(""):pending?'':'<p>Nenhuma concentração ativa.</p>');
}
function manaMaximum(s=state){return ownsSkill("criar-item-foco-magia",s)?(racialOrigin(s)==="lucker_puro"?2:1)+Number(Number(s.attributes?.inteligencia)>=6):0;}
function manaAvailable(s=state){
 const max=manaMaximum(s),previous=Number.isInteger(s.primordialManaCapacity)?s.primordialManaCapacity:max;
 return s.primordialMana==null?freeManaCeiling(s):clamp(Math.floor(Number(s.primordialMana)||0)+max-previous,0,freeManaCeiling(s));
}
function syncPrimordialMana(s=state){
 const balance=manaAvailable(s),capacity=manaMaximum(s);
 s.primordialMana=balance;
 s.primordialManaCapacity=capacity;
}
function setPrimordialMana(amount,s=state){
 s.primordialManaCapacity=manaMaximum(s);
 s.primordialMana=clamp(Math.floor(Number(amount)||0),0,freeManaCeiling(s));
}
function recoverTurnMana(confirmed,s=state){
 if(!confirmed||!manaMaximum(s))return 0;
 const before=manaAvailable(s);
 setPrimordialMana(before+1,s);
 return manaAvailable(s)-before;
}
function mentalPsychicComposition(plan=draft){
 return plan.mode==="conjuracao"&&plan.magicComponents?.some(c=>c.element==="psiquico"&&["Mentalismo","Ilusão"].includes(c.name)&&c.level===2);
}
function magicCastingAttribute(plan=draft){return (mentalPsychicComposition(plan)||plan.magicComponents?.some(c=>["Aflição","Bênção","Fio de Sangue"].includes(c.name)))?"influencia":"inteligencia";}
function psychicInfluencePair(first,second,plan=draft){
 return plan.base?.group==="practice"&&plan.base.key==="armas_conjuracao"&&mentalPsychicComposition(plan)&&
 first?.group==="attr"&&second?.group==="attr"&&
 ((first.key==="inteligencia"&&second.key==="influencia")||(first.key==="influencia"&&second.key==="inteligencia"));
}
function magicElementLimit(){return ownsSkill("magus")&&!skillReq("magus")?4:ownsSkill("mestre")&&!skillReq("mestre")?2:1;}
// Elemento de maior soma de níveis; em empate, o primeiro incorporado.
function magicPrimaryElement(components,fallback=""){
 const levels=new Map();
 for(const c of components||[])if(c.element)levels.set(c.element,(levels.get(c.element)||0)+Number(c.level||0));
 let primary=fallback,best=-1;
 for(const [id,level] of levels)if(level>best){primary=id;best=level;}
 return primary;
}
function magicTechniqueElementClick(id){
 if(state.pending||editMode||!magicKnownElements().some(([key])=>key===id))return;
 if(draft.mode!=="conjuracao"||(!draft.magicShield&&!draft.magicInvocation))return;
 // Sem efeitos, trocar o ícone troca a base; com efeitos, apenas navega.
 if(!draft.magicComponents.length){
  if(draft.magicShield)draft.magicShieldElement=id;
  if(draft.magicInvocation)draft.magicInvocationElement=id;
 }
 draft.magicElement=id;alignMagicDraft();renderSources();renderComposer();
}
// Escudo elemental Nv. 2: foco comprometido sustenta a barreira imediata.
function immediateFocusedShield(m){
 return !!(m.shield&&!m.physicalShield&&m.level===2&&m.elements?.length===1&&m.components?.length===1&&m.components[0].level===1&&m.heldFoci?.some(f=>f.amount>0));
}
function recordedMagicWait(m){
 if(!m)return 0;
 const wait=Math.max(0,Math.floor(Number(m.turns)||0));
 return m.focusShieldImmediate===undefined&&immediateFocusedShield(m)&&m.natural>0?Math.max(0,wait-1):wait;
}
function modularMagic(plan=draft){
 const components=plan.magicComponents||[],shield=!!plan.magicShield,shieldElement=plan.magicShieldElement||plan.magicElement,invocation=!!plan.magicInvocation,invocationElement=plan.magicInvocationElement||plan.magicElement,concentrate=shield||invocation||!!plan.magicConcentrate;
 const elements=[...new Set([...components.map(c=>c.element),...(shield?[shieldElement]:[]),...(invocation?[invocationElement]:[])].filter(Boolean))],known=magicKnownElements(),errors=[];
 const manifestationLevel=components.reduce((n,c)=>n+Number(c.level||0),0);
 const physicalShield=shield&&elements.includes("psiquico");
 const controlEligible=!shield&&!invocation&&concentrate&&components.some(c=>(c.element==="agua"&&c.name==="Congelar")||(c.element==="terra"&&["Prender","Moldar"].includes(c.name)));
 const controlIntegrity=controlEligible&&["pure","hybrid"].includes(plan.magicControlIntegrity)?plan.magicControlIntegrity:"";
 const level=shield?Math.max(1,manifestationLevel):manifestationLevel,elevation=manifestationLevel;
 if(!components.length&&!shield)errors.push("Adicione pelo menos uma manifestação.");
 if(shield&&(!ownsSkill("escudo-arcano")||skillReq("escudo-arcano")||!known.some(([id])=>id===shieldElement)))errors.push("Escudo Arcano exige Perícia e elemento ativo.");
 if(invocation&&(!ownsSkill("invocacao-elemental")||skillReq("invocacao-elemental")||!known.some(([id])=>id===invocationElement)||!components.length))errors.push("Invocação exige Perícia, elemento ativo e manifestação declarada.");
 if(invocation&&(shield||elements.length>1))errors.push("Invocação combinada com escudo ou múltiplos elementos: resolução manual nesta prévia.");
 if(invocation&&concentrationRows().some(x=>x.skill==="invocacao-elemental"))errors.push("Apenas uma invocação ativa por conjurador.");
 if(concentrate&&concentrationRows().some(x=>x.elements.some(el=>elements.includes(el))))errors.push("Já existe concentração neste elemento. Encerre a anterior antes de conjurar outra.");
 const maxLevel=magicLevelLimit();
 if(level>maxLevel)errors.push("Nível de conjuração "+level+" excede Inteligência permanente ("+maxLevel+").");
 if(known.filter(([id])=>id!=="psiquico").length>elementalMemoryCapacity())errors.push("Reduza os elementos ativos ao limite de Inteligência e Elementalista.");
 if(elements.length>magicElementLimit())errors.push("Elementalista habilita dois elementos; Magus até quatro.");
 for(const c of components){if(!known.some(([id])=>id===c.element)||!MAGIC_MANIFESTATIONS[c.element]?.some(([lv,name])=>lv===c.level&&name===c.name))errors.push("Manifestação não habilitada.");}
 const psychicNames=components.filter(c=>c.element==="psiquico").map(c=>c.name);
 if(["Mentalismo","Ilusão"].some(name=>psychicNames.filter(x=>x===name).length>1))errors.push("Mentalismo e Ilusão só podem ser escolhidos uma vez.");
 const focusRows=[];
 for(const [id,n] of Object.entries(plan.magicFocusUse||{})){
  if(n===-1)continue;
  const item=state.items.find(it=>it.id===id&&it.type==="foco");
  if(!item||!elements.some(el=>focusMatches(item,el)))continue;
  if(!Number.isSafeInteger(n)||n<0||n>Math.min(Number(item.focusCharges??0),freeFocusCeiling(item))){errors.push("Foco ou Mana Elemental inválidos.");continue;}
  const accelerate=Math.max(0,Math.min(n,Math.floor(Number(plan.magicFocusAcceleration?.[id])||0)));
  focusRows.push({id,name:item.name,element:magicElementId(item.element),compatible:elements.filter(el=>focusMatches(item,el)),available:n,amount:n,accelerate,investment:n-accelerate});
 }
 const ambientStates=elements.filter(el=>el!=="psiquico").map(element=>({element,...magicConditionsFor(plan,element)}));
 const predominanceRows=ambientStates.filter(x=>x.roll==="predominance");
 const environmentalRows=ambientStates.filter(x=>x.time==="primordial");
 const environmentalDelay=Number(ambientStates.some(x=>x.time==="rarefied"));
 const environmentalPenalty=Number(ambientStates.some(x=>x.roll==="adverse"));
 const conversionRows=elements.filter(el=>el!=="psiquico").map(element=>({element,amount:Math.max(0,Math.floor(Number(plan.magicConversion?.[element])||0))})).filter(x=>x.amount>0);
 const conversion=conversionRows.reduce((n,x)=>n+x.amount,0);
 const uncovered=elements.filter(el=>el==="psiquico"||!druidGiant()&&!focusRows.some(f=>f.compatible.includes(el))&&!ambientStates.some(x=>x.element===el&&x.present)&&!conversionRows.some(x=>x.element===el));
 const psychicBase=components.filter(c=>c.element==="psiquico").reduce((n,c)=>n+Number(c.level||0),0);
 const base=Math.max(psychicBase+Number(physicalShield),physicalShield?2:0,uncovered.length?1:0);
 const concentrationExtra=concentrate?Math.max(0,Math.floor(Number(plan.magicConcentrationMana)||0)):0;
 const heldPrimordial=concentrate?base+conversion+concentrationExtra:0;
 const heldFoci=concentrate?focusRows.filter(x=>x.investment>0).map(x=>({id:x.id,name:x.name,amount:x.investment})):[];
 if(concentrate&&!heldPrimordial&&!heldFoci.length)errors.push("Concentração exige Mana Primordial ou carga de foco comprometida.");
 const natural=Math.max(0,level-1);
 const racialReduction=Number(ownsSkill("dominio-psiquico")&&elements.length===1&&elements[0]==="psiquico"&&natural>0);
 const accelerationLimit=Math.max(0,natural-racialReduction+environmentalDelay);
 let remaining=accelerationLimit;
 const environment=Number(environmentalRows.length>0&&remaining>0);
 remaining-=environment;
 const focusAcceleration=focusRows.reduce((n,x)=>n+x.accelerate,0);
 if(focusAcceleration>remaining)errors.push("Cargas para acelerar excedem a preparação restante. Ajuste o investimento do foco.");
 remaining=Math.max(0,remaining-focusAcceleration);
 const focusSpent=focusRows.reduce((n,x)=>n+x.amount,0);
 const requestedPrimordial=Math.max(0,Math.floor(Number(plan.magicPrimordial)||0));
 const primordial=Math.min(requestedPrimordial,remaining,Math.max(0,manaAvailable()-base-conversion-concentrationExtra)),spent=base+conversion+concentrationExtra+primordial;
 const turns=remaining-primordial;
 const predominanceBonus=Number(predominanceRows.length>0);
 const primordialBonus=Number(primordial>0);
 const magicAnticipateBonus=Number(!!(predominanceBonus||primordialBonus));
 if(spent>manaAvailable())errors.push("Mana Primordial insuficiente: precisa de "+spent+", disponível "+manaAvailable()+". Reduza o investimento ou recupere Mana.");
 const shadow=components.filter(c=>c.element==="trevas"&&[3,4].includes(c.level));
 return {components:components.map(c=>({...c})),primaryElement:shield?null:magicPrimaryElement(components,invocation?invocationElement:plan.magicElement),shield,physicalShield,invocation,concentrate,controlEligible,controlIntegrity,heldPrimordial,heldFoci,concentrationExtra,elevation,elements,activeElements:known.map(([id])=>id),castingAttribute:magicCastingAttribute(plan),maxLevel,level,natural,turns,shieldLevelRule:2,racialReduction,accelerationLimit,environment,environmentalRows,predominanceRows,ambientStates,environmentalDelay,environmentalPenalty,predominanceBonus,primordialBonus,magicAnticipateBonus,base,psychicBase,conversion,conversionRows,primordial,spent,focusRows,focusSpent,focusAcceleration,uncovered,courage:Number(elements.length>2)+Number(shield)+Number(invocation)+components.filter(c=>c.element==="sagrado"&&c.name==="Bênção").length,shadowBonus:shadow.length===1?shadow[0].level-2:0,errors};
}
function magicPrimordialAccelerationLimit(m=modularMagic()){
 return Math.max(0,Math.min(manaAvailable()-m.base-m.conversion-m.concentrationExtra,m.accelerationLimit-m.focusAcceleration-m.environment));
}
function normalizeSceneMagicConditions(value){
 if(!value||typeof value!=="object")return {};
 return Object.fromEntries(ELEMENT_SKILLS.flatMap(([id])=>{
  const v=value[id];if(!v||typeof v!=="object")return [];
  return [[id,{present:v.present!==false,roll:["neutral","predominance","adverse"].includes(v.roll)?v.roll:"neutral",time:["normal","primordial","rarefied"].includes(v.time)?v.time:"normal"}]];
 }));
}
function magicConditionsFor(plan,element){
 if(element==="psiquico")return {present:false,roll:"neutral",time:"normal",state:"none"};
 const old=state.sceneMagicConditions?.[element]||plan.magicConditions?.[element];
 if(old)return {present:old.present!==false,roll:old.roll||"neutral",time:old.time||"normal",state:old.present===false?"none":"neutral"};
 const value=plan.magicAmbientStates?.[element];
 const roll=Object.hasOwn(plan.magicPredominance||{},element)?"predominance":value==="adverse"?"adverse":"neutral";
 const time=plan.magicEnvironmental?.[element]===true?"primordial":value==="rarefied"?"rarefied":"normal";
 return {present:true,roll,time,state:"neutral"};
}
function setMagicCondition(plan,element,field,value){
 if(element==="psiquico")return;
 const current=magicConditionsFor(plan,element);
 if(field==="present"&&["present","absent"].includes(value))current.present=value==="present";
 else if(field==="roll"&&["neutral","predominance","adverse"].includes(value))current.roll=value;
 else if(field==="time"&&["normal","primordial","rarefied"].includes(value))current.time=value;
 else return;
 state.sceneMagicConditions??={};state.sceneMagicConditions[element]={present:current.present,roll:current.roll,time:current.time};
}
function alignMagicDraft(){
 if(draft.mode!=="conjuracao")return;
 const known=magicKnownElements();
 if(!known.some(([id])=>id===draft.magicElement))draft.magicElement=known[0]?.[0]||"";
 draft.magicGrade=(draft.magicComponents||[]).reduce((n,c)=>n+c.level,0);
 const elements=new Set([draft.magicElement,draft.magicShield?draft.magicShieldElement:"",draft.magicInvocation?draft.magicInvocationElement:"",...(draft.magicComponents||[]).map(c=>c.element)].filter(Boolean));
 draft.magicFocusUse=Object.fromEntries(Object.entries(draft.magicFocusUse||{}).filter(([id])=>state.items.some(it=>it.id===id&&it.type==="foco"&&[...elements].some(el=>focusMatches(it,el)))));
 draft.magicPredominance=Object.fromEntries(Object.entries(draft.magicPredominance||{}).filter(([el])=>el!=="psiquico"&&elements.has(el)));
 draft.magicEnvironmental=Object.fromEntries(Object.entries(draft.magicEnvironmental||{}).filter(([el])=>el!=="psiquico"&&elements.has(el)));
 draft.magicAmbientStates=Object.fromEntries(Object.entries(draft.magicAmbientStates||{}).filter(([el])=>el!=="psiquico"&&elements.has(el)));
 draft.magicFocusAcceleration=Object.fromEntries(Object.entries(draft.magicFocusAcceleration||{}).filter(([id])=>Object.hasOwn(draft.magicFocusUse,id)));
 draft.magicConversion=Object.fromEntries(Object.entries(draft.magicConversion||{}).filter(([el])=>elements.has(el)));
 draft.magicConditions=Object.fromEntries(Object.entries(draft.magicConditions||{}).filter(([el])=>elements.has(el)));
 draft.magicSecondElement="";draft.magicSecondFocusId="";draft.magicFocusId="";draft.magicCharges=0;draft.magicAmplify=false;draft.trevas=false;draft.equipmentId="";
 const casting=magicCastingAttribute(draft);
 if(draft.attribute?.group!=="attr"||draft.attribute.key!==casting){
  const previous=draft.attribute;
  draft.attribute={group:"attr",key:casting};
  if(draft.third?.group==="attr"&&draft.third.key===casting)draft.third=null;
  // O atributo antigo não vira uma terceira fonte automaticamente.
  if(draft.step&&draft.stepSourceId===key(previous)){draft.step=false;draft.stepSourceId="";}
 }
 if(draft.third&&!mayThird())draft.third=null;
 // Ao retirar uma manifestação, não deixar aceleração primordial residual impedir a nova magia.
 let m=modularMagic();
 draft.magicConcentrationMana=Math.max(0,Math.min(Number(draft.magicConcentrationMana)||0,manaAvailable()-m.base-m.conversion));
 m=modularMagic();
 draft.magicPrimordial=Math.max(0,Math.min(Number(draft.magicPrimordial)||0,manaAvailable()-m.base-m.conversion-m.concentrationExtra,m.accelerationLimit-m.focusAcceleration-m.environment));
}
function prepareMagic(element=""){
 if(state.pending||editMode){toast("Finalize a rolagem ou edição antes de conjurar.");return;}
 const known=magicKnownElements(),chosen=element||draft.magicElement||known[0]?.[0];
 if(!known.some(([id])=>id===chosen)){toast("Conjuração exige Domínio Mágico e elemento habilitado.");return;}
 if(draft.mode!=="conjuracao"||!usingDiscipline()){
  const de=draft.de;draft=freshDraft();draft.mode="conjuracao";draft.de=de;draft.base={group:"practice",key:"armas_conjuracao"};
  if((state.attributes.inteligencia||0)>0)draft.attribute={group:"attr",key:"inteligencia"};
 }
 draft.magicElement=chosen;alignMagicDraft();sheetPage=NPC_MODE?"play":"spells";render();
 // Permanece na zona de Equipamentos e Elementos.
}
function magicAdditionIssue(element,index,plan=draft){
 const row=MAGIC_MANIFESTATIONS[element]?.[index];if(!row)return "Manifestação inválida.";
 const components=plan.magicComponents||[];
 if(components.reduce((n,c)=>n+Number(c.level||0),0)+row[0]>magicLevelLimit())return "Limite de nível atingido: Inteligência permanente = "+magicLevelLimit()+".";
 if(magicKnownElements().filter(([id])=>id!=="psiquico").length>elementalMemoryCapacity())return "Reduza os elementos ativos ao limite.";
 if(new Set([...components.map(c=>c.element),...(plan.magicShield?[plan.magicShieldElement]:[]),...(plan.magicInvocation?[plan.magicInvocationElement]:[]),element].filter(Boolean)).size>magicElementLimit())return "Limite de elementos distintos atingido.";
 if(element==="psiquico"){
  if(row[1]!=="Pulso Psíquico"&&components.some(c=>c.element===element&&c.name===row[1]))return "Manifestação já escolhida.";
  const next=modularMagic({...plan,magicComponents:[...components,{element,level:row[0],name:row[1]}]});
  if(next.base>manaAvailable())return "Mana Primordial insuficiente: "+next.base+" necessárias, "+manaAvailable()+" disponíveis.";
 }
 return "";
}
function addMagicComponent(element,index){
 if(state.pending||editMode||draft.mode!=="conjuracao")return;
 const row=MAGIC_MANIFESTATIONS[element]?.[index];if(!row||!magicKnownElements().some(([id])=>id===element))return;
 const issue=magicAdditionIssue(element,index);if(issue){toast(issue);return;}
 draft.magicComponents.push({element,level:row[0],name:row[1]});
 alignMagicDraft();renderSources();renderComposer();
}
function gearSelected(kind,id){
 if(state.pending||editMode||!usingDiscipline())return false;
 if(kind==="element")return draft.mode==="conjuracao"&&(draft.magicElement===id||draft.magicComponents?.some(c=>c.element===id));
 if(kind==="shield")return draft.mode==="armas"&&(draft.shieldThrowId===id||draft.shieldRaise&&state.items.find(it=>it.type==="escudo"&&it.equipped)?.id===id);
 return draft.mode==="armas"&&!draft.shieldRaise&&!draft.shieldThrowId&&draft.equipmentId===id;
}
function gearSecondarySelected(kind,id){
 return !state.pending&&!editMode&&kind==="element"&&usingDiscipline()&&draft.mode==="conjuracao"&&draft.magicGrade===4&&draft.magicSecondElement===id;
}
function gearMarker(kind,id){
 const selected=gearSelected(kind,id),secondary=gearSecondarySelected(kind,id);
 const count=kind==="element"&&selected?(draft.magicComponents||[]).filter(c=>c.element===id).length:0;
 return '<span class="fp-gear-mark" aria-hidden="true"'+(selected||secondary?"":" hidden")+'>'+
  (kind==="element"?(count?'<b>'+count+'×</b>':'<span>▾</span>'):secondary?'<span>2º</span>':'<span>✓</span>')+'</span>';
}
function syncGearSelections(){
 const root=$("play-talents");if(!root)return;
 for(const button of root.querySelectorAll("[data-gear-kind]")){
  const kind=button.dataset.gearKind,id=button.dataset.id;
  const selected=gearSelected(kind,id)||gearSecondarySelected(kind,id);
  button.classList.toggle("is-prepared",selected);
  button.classList.toggle("selected",selected);
  if(kind==="element"){const active=!state.pending&&!editMode&&draft.mode==="conjuracao"&&usingDiscipline()&&draft.magicElement===id;button.classList.toggle("is-element-active",active);button.setAttribute("aria-expanded",String(active));button.setAttribute("aria-controls","magic-composition-zone");}
  button.setAttribute("aria-pressed",String(selected));
  const marker=button.querySelector(".fp-gear-mark");if(marker)marker.outerHTML=gearMarker(kind,id);
  button.disabled=!!state.pending||editMode||(kind==="element"&&!magicKnownElements().some(([key])=>key===id));
 }
}
function toggleGear(kind,id){
 if(state.pending||editMode)return;
 if(kind==="element"){prepareMagic(id);return;}
 if(gearSecondarySelected(kind,id)){
  draft.magicSecondElement="";draft.magicSecondFocusId="";draft.magicCharges=0;draft.magicTimeConfirmed=false;
  alignMagicDraft();renderComposer();return;
 }
 if(!gearSelected(kind,id)){
  if(kind==="element")prepareMagic(id);
  else if(kind==="shield")prepareEquippedShield(id);
  else quickRollItem(id);
  return;
 }
 if(kind==="weapon"){
  draft.equipmentId="";draft.equipmentManual=true;draft.characteristic="";draft.shotChoice="";draft.shotActivate=false;draft.multipleShotCost=0;
  draft.stealthAttack=false;draft.fulminante="";draft.attackThrown=false;
 }else{
  const {base,attribute,third,de,situation}=draft;
  draft=freshDraft();Object.assign(draft,{base,attribute,third,de,situation,mode:"armas",equipmentManual:true});
 }
 renderSources();renderComposer();
}
function gearInfoAttrs(name,effect,cost=""){
 return ' data-quick-name="'+esc(name)+'" data-quick-effect="'+esc(effect)+'" data-quick-cost="'+esc(cost)+'"';
}
function gearInfoButton(name,effect,cost=""){
 return '<button type="button" class="fp-gear-info" data-action="gear-info" aria-label="Consultar '+esc(name)+'"'+gearInfoAttrs(name,effect,cost)+'>ⓘ</button>';
}
function renderMagicActions(){
 const root=$("magic-actions"),elementsRoot=$("owned-elements"),memory=$("element-memory-zone");
 if(!root||!elementsRoot)return;
 const available=magicKnownElements(),learned=learnedElementSkills(),elements=viewMode==="sheet"&&!NPC_MODE?available:[...(available.some(([id])=>id==="psiquico")?[["psiquico","Psique"]]:[]),...learned];
 const enabled=new Set(available.map(([id])=>id)),memorized=new Set(memorizedElementSkills().map(([id])=>id));
 root.innerHTML=elements.length||(!NPC_MODE&&viewMode==="sheet"&&ownsSkill("transfusao-sanguinaria"))?"":'<span class="fp-owned-empty">Nenhum elemento aprendido ou habilitado</span>';
 elementsRoot.innerHTML=elements.map(([id,name])=>{
  const effect=CARD_EFFECTS[id]||CARD_BRIEFS[id]||SKILLS.find(row=>row[0]===id)?.[2]||(id==="psiquico"?"Conjuração psíquica habilitada por Domínio Mágico. Selecione manifestações e Mana na área Equipamentos e Elementos.":"Conjuração elemental: consulte o verbete.");
  const ready=enabled.has(id),status=ready?"":!memorized.has(id)&&id!=="psiquico"&&!skillReq(id)?"Não memorizado":skillReq(id)?"Requisitos não atendidos":"Exige Domínio Mágico";
  const cost="Mana e preparação conforme manifestações; Magus: 1 Coragem."+(status?" "+status+".":"");
  return '<div class="fp-gear-row"><button type="button" class="fp-magic-element'+(ready?"":" is-element-unavailable")+'" data-action="magic-element" data-gear-kind="element" data-id="'+esc(id)+'" aria-pressed="false"'+gearInfoAttrs(name,effect,cost)+(ready?"":" disabled")+'><span class="fp-element-icon">'+codexSkillIcon(id)+'</span><span class="fp-element-label">'+esc(name)+(status?'<small class="fp-element-status">'+esc(status)+'</small>':'')+'</span>'+gearMarker("element",id)+'</button>'+gearInfoButton(name,effect,cost)+(id==="sangue"?'<button type="button" class="fp-secondary fp-blood-open fp-blood-mark-shortcut" data-action="hemo-open" aria-label="Gerenciar Marcas de Sangue" title="Gerenciar Marcas de Sangue">'+codexSkillIcon("sangue")+'<span data-blood-count>'+Number(state.hemomancy?.spilled??0)+'</span></button>':"")+'</div>';
 }).join("");
 if(memory){
  const opened=memory.open,markup=elementalMemoryMarkup();memory.hidden=!markup;memory.innerHTML=markup;memory.open=!!markup&&opened;
 }
 syncGearSelections();renderMagicZone();
}
function manaRecoveryMarkup(){
 if(!manaMaximum())return "";
 const current=manaAvailable(),max=manaMaximum();
 return '<div class="fp-mana-bar"><span class="fp-mana-inline" title="Mana Primordial disponível">'+codexIcon("status-mana")+' <strong>'+current+'/'+max+'</strong> <span>Mana</span></span>'+(concentrationRows().length||state.pending?.opts?.magicModular?concentrationIcon("Concentração Mágica · "+heldMana()+" Mana Primordial reservada"):"")+'<button type="button" class="fp-secondary" data-action="magic-recover-mana" aria-label="Recuperar 1 Mana Primordial no turno próprio"'+(state.pending||editMode||current>=freeManaCeiling()?' disabled':'')+' title="Recuperar 1 Mana por turno próprio">+1</button></div>';
}
function renderMagicZone(){
 const root=$("magic-composition-zone");if(!root)return;
 const active=!state.pending&&!editMode&&usingDiscipline()&&draft.mode==="conjuracao"&&!!draft.magicElement;
 const recovery=manaRecoveryMarkup(),resource=$("mana-resource-zone");
 if(resource){resource.hidden=!recovery;resource.innerHTML=recovery;}
 const empty=$("rpg-no-mana");if(empty)empty.hidden=!!recovery;
 const domain=$("rpg-mana-domain");if(domain)domain.hidden=!recovery;
 // O painel real de Perícias é movido, nunca duplicado nem destruído na recomposição.
 const skillPanel=$("play-skill-panel"),home=$("rpg-active-skills-home");
 if(skillPanel&&home&&skillPanel.parentElement!==home)home.append(skillPanel);
 root.hidden=!active;
 root.innerHTML=active?((draft.magicShield||draft.magicInvocation)?magicTechniqueSummary():magicComposerFields()):"";
 const environment=$("rpg-environment-slot");
 if(environment){
  const known=magicKnownElements().filter(([id])=>id!=="psiquico"),display=viewMode==="sheet"&&!NPC_MODE&&sheetPage==="spells"&&known.length>0;
  environment.hidden=!display;
  const wasRendered=!!environment.querySelector("[data-scene-element]"),opened=new Set([...environment.querySelectorAll("[data-scene-element][open]")].map(el=>el.dataset.sceneElement));
  const prior=environment.dataset.currentElement||"",current=draft.magicElement||"";
  if(current!==prior&&known.some(([id])=>id===current))opened.add(current);
  environment.dataset.currentElement=current;
  environment.innerHTML=display?'<div class="fp-scene-heading"><h3>Elementos na cena</h3><button type="button" class="fp-secondary" data-action="magic-scene-reset"'+(state.pending||editMode?' disabled':'')+'>Redefinir cena</button></div>'+known.map(([id,name],i)=>{
   const v=magicConditionsFor(draft,id),summary=[v.present?"Presente":"Ausente",v.roll==="predominance"?"+1A":v.roll==="adverse"?"−1A":"",v.time==="primordial"?"−1 turno":v.time==="rarefied"?"+1 turno":""].filter(Boolean).join(" · ");
   return '<details class="fp-scene-element" data-scene-element="'+esc(id)+'"'+((opened.has(id)||!wasRendered&&(id===current||!known.some(([key])=>key===current)&&i===0))?' open':'')+'><summary>'+codexSkillIcon(id)+' <strong>'+esc(name)+'</strong><small>'+esc(summary)+'</small></summary>'+magicEnvironmentMarkup(id)+'</details>';
  }).join("")+'<small>Configuração independente por elemento, confirmada pelo Narrador. Mantida entre conjurações até redefinir a cena. Psique não depende do ambiente.</small>':"";
 }
 const slot=$("magic-active-skills-slot");
 if(slot&&skillPanel&&sheetPage==="spells"&&viewMode==="sheet"&&!NPC_MODE)slot.append(skillPanel);
 if($("fp-magic-technique-dialog")?.open&&magicTechniqueKind!=="encantar-com-elemento")refreshMagicTechniqueDialog();
}
function magicEnvironmentMarkup(element){
 if(element==="psiquico")return "";
 const v=magicConditionsFor(draft,element);
 const select=(field,label,options,current)=>'<label style="display:block;margin:4px 0"><small>'+label+'</small><select class="fp-magic-environment-select" data-magic-field="'+field+'" data-id="'+esc(element)+'" aria-label="'+esc(label+' · '+element)+'"'+(state.pending||editMode?' disabled':'')+'>'+options.map(([id,name])=>'<option value="'+id+'"'+(id===current?' selected':'')+'>'+name+'</option>').join("")+'</select></label>';
 return select("modularPresence","Fonte na cena",[["present","Elemento presente"],["absent","Elemento ausente"]],v.present?"present":"absent")+
 select("modularRoll","Manipulação · Narrador",[["neutral","Neutra"],["predominance","Predominância · +1A"],["adverse","Oposição · −1A (teste)"]],v.roll)+
 select("modularTime","Preparação · Narrador",[["normal","Normal"],["primordial","Elemento Primordial · −1 turno"],["rarefied","Rarefação · +1 turno (teste)"]],v.time);
}
function magicFocusMarkup(element){
 return magicCompatibleFoci(element).map(it=>{
  const cap=Math.min(Number(it.focusCharges??0),freeFocusCeiling(it)),max=focusCapacity(it),n=Math.max(-1,Math.min(cap,draft.magicFocusUse[it.id]??-1));
  const accel=Math.max(0,Math.min(n,Number(draft.magicFocusAcceleration?.[it.id])||0));
  const icon=codexSkillIcon(element);
  return '<div class="fp-magic-focus-line" style="flex-wrap:wrap"><span class="fp-magic-focus-name"><span class="fp-focus-element-icon">'+icon+'</span><strong>'+esc(it.name)+' · '+cap+'/'+max+' cargas</strong></span>'+(heldFocus(it.id)?concentrationIcon(heldFocus(it.id)+" cargas em concentração"):"")+'<select data-magic-field="modularFocus" data-id="'+esc(it.id)+'" aria-label="Cargas investidas de '+esc(it.name)+'">'+[-1,...Array.from({length:cap+1},(_,i)=>i)].map(x=>'<option value="'+x+'"'+(x===n?' selected':'')+'>'+(x===-1?'Não usar':x===0?'Só fonte (0 carga)':x+' carga(s) investida(s)')+'</option>').join("")+'</select><button type="button" class="fp-secondary" data-action="focus-round" data-id="'+esc(it.id)+'" aria-label="Recuperar uma carga de '+esc(it.name)+'" title="Registre apenas após cumprir o intervalo de recuperação"'+(isSoulStone(it)||cap>=freeFocusCeiling(it)?' disabled':'')+'>+1</button>'+
  (n>0?'<label><small>Das cargas investidas, acelerar com </small><select data-magic-field="modularFocusAcceleration" data-id="'+esc(it.id)+'" aria-label="Cargas para acelerar">'+Array.from({length:n+1},(_,i)=>'<option value="'+i+'"'+(i===accel?' selected':'')+'>'+i+'</option>').join("")+'</select></label><small>Amplificação / aplicação elemental: '+(n-accel)+' (efeitos específicos sob arbitragem)</small>':"")+'</div>';
 }).join("");
}
function magicConversionMarkup(element){
 if(element==="psiquico")return "";
 const n=Math.max(0,Number(draft.magicConversion?.[element])||0);
 return '<div class="fp-magic-focus-line"><label class="fp-magic-focus-name"><strong>Converter Mana Primordial neste elemento</strong></label><select data-magic-field="modularConversion" data-id="'+esc(element)+'" aria-label="Mana Primordial convertida">'+Array.from({length:Math.max(n,manaAvailable())+1},(_,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+i+'</option>').join("")+'</select></div>';
}
function magicComposerFields(popup=false){
 if(state.pending||editMode||!usingDiscipline()||draft.mode!=="conjuracao"||!draft.magicElement)return "";
 const m=modularMagic(),chosen=draft.magicElement,known=magicKnownElements(),name=el=>known.find(([id])=>id===el)?.[1]||el;
 const limit=magicElementLimit(),canAddElement=m.elements.includes(chosen)||m.elements.length<limit;
 const manifestations=(MAGIC_MANIFESTATIONS[chosen]||[]).map(([lv,title],i)=>{
  const count=m.components.filter(c=>c.element===chosen&&c.level===lv&&c.name===title).length;
  const issue=magicAdditionIssue(chosen,i),locked=!!issue;
  const removeIndex=m.components.findIndex(c=>c.element===chosen&&c.level===lv&&c.name===title);
  return '<div class="fp-magic-manifestation'+(count?' fp-magic-chosen':'')+'"><span class="fp-magic-level">Nv. '+lv+'</span><button type="button" class="fp-magic-manifestation-name fp-manifestation-info" data-action="magic-manifestation-info" data-id="'+esc(chosen)+'" data-index="'+i+'" aria-label="Consultar efeito de '+esc(title)+'">'+esc(title)+(chosen==="psiquico"?'<small class="fp-mana-inline">'+codexIcon("status-mana")+' '+lv+'</small>':"")+'<span class="fp-manifestation-info-mark" aria-hidden="true">ⓘ</span></button><div class="fp-magic-counter"><button type="button" class="fp-secondary" data-action="magic-remove" data-index="'+removeIndex+'" aria-label="Remover '+esc(title)+'"'+(count?'':' disabled')+'>−</button><output aria-label="Quantidade de '+esc(title)+'">'+count+'×</output><button type="button" class="fp-secondary" data-action="magic-add" data-id="'+esc(chosen)+'" data-index="'+i+'" aria-label="Adicionar '+esc(title)+'"'+(locked?' disabled title="'+esc(issue)+'"':'')+'>＋</button></div></div>';
 }).join("");
 const docked=!popup&&viewMode==="sheet"&&!NPC_MODE&&sheetPage==="spells";
 const predominance=magicEnvironmentMarkup(chosen);
 const foci=magicFocusMarkup(chosen);
 const maxAccel=magicPrimordialAccelerationLimit(m);
 const casting=magicCastingAttribute(draft),attributeName=casting==="influencia"?"Influência":"Inteligência",grade=effectiveGrade("attr",casting),raised=Number(draft.step&&draft.stepSourceId==="attr."+casting);
 const actualGrade=Math.min(NPC_MODE?6:15,grade+m.elevation+raised),intPool=magicIntelligenceDice(grade,m.elevation,!!raised);
 const selected=m.components.map(c=>esc(c.name)).join(" + ");
 const issues=m.errors.filter(e=>m.shield||m.invocation||m.components.length||e!=="Adicione pelo menos uma manifestação.");
 const shieldSelector=m.shield?'<small>'+(m.physicalShield?'Pulso Nv. 1 aplicado ao escudo: 2 Manas Primordiais reservadas, 1 turno natural.':'Comprometa uma carga de foco ou Mana Primordial para sustentar.')+'</small>':"";
 const influence=mentalPsychicComposition()?'<button type="button" class="fp-secondary" data-action="magic-influence" aria-pressed="'+(draft.third?.key==="inteligencia")+'">'+(draft.third?.key==="inteligencia"?'Retirar Inteligência':'+ Inteligência complementar')+'</button>':"";
 const heading='<div class="fp-magic-zone-heading"><strong>'+codexSkillIcon(chosen)+' '+esc(name(chosen))+'</strong><small>'+m.elements.length+'/'+limit+' elementos</small></div>';
 return '<div class="fp-magic-composer fp-magic-zoned fp-magic-compact">'+
 '<div class="fp-magic-horizontal'+(docked?' fp-magic-with-skills':'')+'"><section class="fp-magic-manifestations" aria-label="Manifestações">'+heading+
 (!docked&&predominance?'<div class="fp-magic-environment-line">'+predominance+'</div>':"")+
 (foci?'<div class="fp-magic-focus-list" aria-label="Focos compatíveis">'+foci+'</div>':'')+manifestations+magicConversionMarkup(chosen)+'</section>'+
 (docked?'<div id="magic-active-skills-slot" class="fp-magic-active-skills"></div>':"")+'</div>'+
 '<div class="fp-magic-concentration-setup">'+(m.shield?'<strong>Escudo Arcano · '+esc(name(draft.magicShieldElement))+' · 1 Coragem</strong>'+shieldSelector:m.invocation?'<strong>Invocação Elemental · '+esc(name(draft.magicInvocationElement))+' · 1 Coragem de ativação</strong><small>Integridade = E − T residuais. Porte, fontes e ações da criatura são resolvidos com o Narrador; ficha independente ainda manual.</small>':'<label><input type="checkbox" data-magic-field="modularConcentrate"'+(draft.magicConcentrate?' checked':'')+'> Concentrar manifestação</label>')+
 (m.controlEligible?'<label>Registro de Integridade do controle <select data-magic-field="modularControlIntegrity"><option value="">Sem registro</option><option value="pure"'+(m.controlIntegrity==="pure"?' selected':'')+'>Controle puro</option><option value="hybrid"'+(m.controlIntegrity==="hybrid"?' selected':'')+'>Híbrido</option></select></label><small>Integridade potencial após confirmar o acerto; resolução do dano e aplicação no alvo pelo Narrador.</small>':"")+
 (m.concentrate?'<label>Mana Primordial adicional (opcional) <select data-magic-field="modularConcentrationMana">'+Array.from({length:Math.max(0,manaAvailable()-m.base-m.conversion)+1},(_,i)=>'<option value="'+i+'"'+(i===draft.magicConcentrationMana?' selected':'')+'>'+i+'</option>').join("")+'</select></label><small>Reservadas ao concluir: '+m.heldPrimordial+' Mana Primordial · '+m.heldFoci.reduce((n,x)=>n+x.amount,0)+' cargas de foco. As cargas de aceleração são consumidas, não reservadas.</small>':"")+'</div>'+
 '<section class="fp-magic-summary" aria-label="Resumo da composição"><div class="fp-magic-zone-stats"><div><small>Nível</small><strong>'+m.level+'/'+m.maxLevel+'</strong></div><div><small>'+attributeName+'</small><strong>G'+grade+' → G'+actualGrade+' (+'+m.elevation+'G magia)</strong></div><div><small>Mana Primordial</small><strong class="fp-mana-inline">'+codexIcon("status-mana")+' '+m.spent+'/'+manaAvailable()+'</strong></div><div class="fp-magic-int-preview"><small>Dados de '+attributeName+'</small><div class="fp-compact-dice">'+compactSourceDice(intPool)+'</div></div></div>'+
 ((m.base||m.conversion||m.primordial)?'<small>Mana obrigatória: '+m.base+' · Convertida: '+m.conversion+' · Aceleração: '+m.primordial+'</small>':"")+
 (m.environment?'<small>Elemento Primordial: −1 turno</small>':"")+
 (m.environmentalDelay?'<small>Rarefação Elemental: +1 turno (experimental)</small>':"")+
 (m.environmentalPenalty?'<small>Oposição Elemental: −1A (experimental)</small>':"")+
 (m.elements.length>1&&selected?'<p class="fp-magic-selected">'+selected+'</p>':"")+
 (m.racialReduction?'<small>Domínio Psíquico: −1 turno</small>':"")+
 (influence?'<div class="fp-magic-quick-actions">'+influence+'</div>':"")+
 ((m.focusSpent||m.courage||m.magicAnticipateBonus)?'<small>'+[m.focusSpent?'Foco: '+(m.focusSpent-m.focusAcceleration)+' investimento / '+m.focusAcceleration+' aceleração':"",m.courage?'Coragem '+m.courage:"",m.magicAnticipateBonus?'+1A'+(m.primordialBonus?' · aceleração com Mana (experimental)':' · Predominância'):""].filter(Boolean).join(" · ")+'</small>':"")+
 '</section>'+
 '<div class="fp-magic-preparation-line"><div><small>Tempo total · espera (Narrador)</small><strong>'+(m.level?m.turns+1:0)+' turno(s) · '+m.turns+' espera</strong></div><div><small>Acelerar com Mana</small><div class="fp-magic-counter fp-magic-mana-counter"><button type="button" class="fp-secondary" data-action="magic-primordial-step" data-delta="-1" aria-label="Reduzir Mana de aceleração"'+(!m.primordial?' disabled':'')+'>−</button><output class="fp-mana-inline" aria-label="Mana de aceleração">'+codexIcon("status-mana")+' '+m.primordial+'</output><button type="button" class="fp-secondary" data-action="magic-primordial-step" data-delta="1" aria-label="Aumentar Mana de aceleração"'+(m.primordial>=maxAccel?' disabled':'')+'>＋</button></div></div></div>'+
 (issues.length?'<p class="fp-alert invalid">'+issues.map(esc).join(" · ")+'</p>':"")+
 (docked&&m.shield?'<button type="button" class="fp-secondary fp-shield-roll-shortcut" data-action="magic-shield-open-roll">Abrir rolagem · Escudo Arcano</button>':"")+
 '<details class="fp-context-help"><summary>Regras da composição</summary><p>Psique custa a soma dos níveis em Mana Primordial e não possui ambiente elemental. Pedra da Alma pode acelerar, mas não substitui esse custo. A redução racial afeta apenas a preparação. Em teste: Mana Primordial adicional usada para acelerar concede +1A por conjuração, sem acumular com Predominância ou Vantagem comum. Confirme presença, manipulação e preparação com o Narrador. Foco e Mana convertida são investimentos explícitos; somente a parcela destinada à aceleração reduz turnos. Ative Escudo Arcano ou Invocação Elemental junto à composição ou marque Concentrar manifestação; efeitos específicos e custos ainda em revisão. <a href="../pericias/criar-item-de-foco-e-magia.html">Consultar Domínio Mágico</a>.</p></details></div>';
}


let magicTechniqueKind="",magicTechniqueBefore=null;
function magicTechniqueSummary(){
 const m=modularMagic(),title=m.shield?"Escudo Arcano":"Invocação Elemental",kind=m.shield?"escudo-arcano":"invocacao-elemental";
 return '<div class="fp-magic-horizontal fp-magic-with-skills"><section class="fp-magic-technique-preview"><strong>'+title+' · Nv. '+m.level+'</strong><p>'+esc(m.elements.map(id=>magicKnownElements().find(([key])=>key===id)?.[1]||id).join(" + ")+(m.components.length?" · "+m.components.map(c=>c.name+' Nv. '+c.level).join(" + "):""))+'</p><small>'+m.spent+' Mana Primordial · '+m.focusSpent+' cargas · '+m.courage+' Coragem · '+(m.turns+1)+' turno(s)</small><button type="button" class="fp-secondary" data-action="quick-skill-toggle" data-id="'+kind+'">Configurar '+title+'</button><button type="button" class="fp-secondary" data-action="magic-technique-clear">Retirar Perícia da composição</button></section><div id="magic-active-skills-slot" class="fp-magic-active-skills"></div></div>';
}
function magicTechniqueControls(m,known){
 const chosen=draft.magicElement,chosenName=known.find(([id])=>id===chosen)?.[1]||chosen;
 const manifestations=(MAGIC_MANIFESTATIONS[chosen]||[]).map(([lv,title],i)=>{
  const count=m.components.filter(c=>c.element===chosen&&c.level===lv&&c.name===title).length,issue=magicAdditionIssue(chosen,i),removeIndex=m.components.findIndex(c=>c.element===chosen&&c.level===lv&&c.name===title);
  return '<div class="fp-magic-manifestation'+(count?' fp-magic-chosen':'')+'"><span class="fp-magic-level">Nv. '+lv+'</span><button type="button" class="fp-magic-manifestation-name fp-manifestation-info" data-action="magic-manifestation-info" data-id="'+esc(chosen)+'" data-index="'+i+'">'+esc(title)+' <span aria-hidden="true">ⓘ</span></button><div class="fp-magic-counter"><button type="button" class="fp-secondary" data-action="magic-remove" data-index="'+removeIndex+'" aria-label="Remover '+esc(title)+'"'+(count?'':' disabled')+'>−</button><output>'+count+'×</output><button type="button" class="fp-secondary" data-action="magic-add" data-id="'+esc(chosen)+'" data-index="'+i+'" aria-label="Adicionar '+esc(title)+'"'+(issue?' disabled title="'+esc(issue)+'"':'')+'>＋</button></div></div>';
 }).join("");
 const foci=magicFocusMarkup(chosen),extra=Math.max(0,manaAvailable()-m.base-m.conversion),maxAccel=magicPrimordialAccelerationLimit(m);
 return (foci?'<section class="fp-technique-section fp-technique-focus"><strong>Item de foco · '+esc(chosenName)+'</strong><div class="fp-magic-focus-list">'+foci+'</div></section>':'')+
 '<section class="fp-technique-section"><strong>Efeitos · '+esc(chosenName)+'</strong><div class="fp-technique-manifestations">'+manifestations+'</div></section>'+
 '<section class="fp-technique-section"><strong>Sustentação</strong>'+magicConversionMarkup(chosen)+
 (extra>0?'<label>Mana Primordial adicional <select data-magic-field="modularConcentrationMana">'+Array.from({length:extra+1},(_,i)=>'<option value="'+i+'"'+(i===draft.magicConcentrationMana?' selected':'')+'>'+i+'</option>').join("")+'</select></label>':'')+
 '<small>'+m.heldPrimordial+' Mana Primordial e '+m.heldFoci.reduce((n,x)=>n+x.amount,0)+' carga(s) de foco reservadas.</small>'+
 (m.shield?'<small>Integridade do escudo: E + piso(T/2).'+(m.physicalShield?' Psique: resistência física.':' Proteção elemental conforme os efeitos declarados.')+'</small>':'')+'</section>'+
 (m.natural||m.turns||m.primordial||m.focusAcceleration?'<section class="fp-technique-section"><div class="fp-technique-inline"><strong>Acelerar com Mana</strong><div class="fp-magic-counter"><button type="button" class="fp-secondary" data-action="magic-primordial-step" data-delta="-1"'+(!m.primordial?' disabled':'')+'>−</button><output>'+m.primordial+'</output><button type="button" class="fp-secondary" data-action="magic-primordial-step" data-delta="1"'+(m.primordial>=maxAccel?' disabled':'')+'>＋</button></div></div></section>':'')+
 (m.errors.length?'<p class="fp-alert invalid">'+m.errors.map(esc).join(" · ")+'</p>':'');
}
function refreshMagicTechniqueDialog(){
 const d=$("fp-magic-technique-dialog");if(!d||magicTechniqueKind==="encantar-com-elemento")return;
 if(state.pending||editMode||!draft.magicElement||(!draft.magicShield&&!draft.magicInvocation)){if(d.open)d.close();magicTechniqueBefore=null;magicTechniqueKind="";return;}
 const m=modularMagic(),title=m.shield?"Escudo Arcano":"Invocação Elemental",known=magicKnownElements();
 const iconTabs=known.map(([id,name])=>{
  const browsing=draft.magicElement===id,included=m.elements.includes(id);
  return '<button type="button" class="fp-technique-element'+(browsing?' is-browsing':'')+(included?' is-included':'')+'" data-action="magic-technique-element" data-id="'+esc(id)+'" aria-label="'+esc(name+(included?' · incorporado':'')+(browsing?' · efeitos abertos':''))+'" aria-pressed="'+browsing+'" title="'+esc(name+(included?' · incorporado':''))+'">'+codexSkillIcon(id)+(included?'<span class="fp-technique-element-mark" aria-hidden="true">✓</span>':'')+'</button>';
 }).join("");
 const elementNames=m.elements.map(id=>known.find(([key])=>key===id)?.[1]||id).join(" + ");
 const elementLine=m.shield?"Escudo: "+elementNames:m.primaryElement?"Principal: "+(known.find(([id])=>id===m.primaryElement)?.[1]||m.primaryElement):"Selecione um elemento";
 const effects=m.components.map((c,i)=>'<li><span>'+esc(c.name)+' · Nv. '+c.level+' ('+esc(known.find(([id])=>id===c.element)?.[1]||c.element)+')</span><button type="button" class="fp-secondary" data-action="magic-remove" data-index="'+i+'" aria-label="Remover '+esc(c.name)+'">−</button></li>').join("");
 const ambi=ownsSkill("maestria-manejo-duplo")&&!skillReq("maestria-manejo-duplo");
 const scroll=d.querySelector(".fp-technique-body")?.scrollTop||0;
 d.innerHTML='<header class="fp-session-float-heading"><div><h2 id="fp-magic-technique-title">'+title+'</h2><small>Disciplina · '+(m.castingAttribute==="influencia"?"Influência":"Inteligência")+'</small></div><button type="button" class="fp-secondary fp-session-close" data-action="magic-technique-cancel" aria-label="Cancelar configuração">×</button></header><div class="fp-session-float-body fp-technique-body"><div class="fp-technique-elements"><div class="fp-technique-element-tabs" role="group" aria-label="Elementos da conjuração">'+iconTabs+'</div><small>'+esc(elementLine)+'</small></div>'+
 magicTechniqueControls(m,known)+
 (effects?'<section class="fp-technique-effects"><strong>Efeitos incorporados</strong><ul>'+effects+'</ul></section>':'')+
 (m.shield&&ambi?'<small>Ambidestria habilitada · resolução de ataque simultâneo manual.</small>':m.invocation?'<small>Porte e ficha da criatura: resolução manual.</small>':'')+
 '<div class="fp-technique-totals"><span>Nv. <b>'+m.level+'/'+m.maxLevel+'</b></span><span>'+codexIcon("status-mana")+' <b>'+m.spent+'/'+manaAvailable()+'</b></span><span>'+codexIcon("status-coragem")+' <b>'+m.courage+'</b></span><span><b>'+(m.turns+1)+'</b> turno(s)</span></div></div>'+
 '<footer class="fp-technique-footer"><button type="button" class="fp-primary-btn" data-action="magic-technique-confirm"'+(m.errors.length?' disabled':'')+'>Confirmar e abrir rolagem</button></footer>';
 const body=d.querySelector(".fp-technique-body");if(body)body.scrollTop=scroll;
}
function openMagicTechnique(id){
 const issue=skillReq(id);if(state.pending||editMode||!ownsSkill(id)||issue){if(issue)toast(issue);return;}
 let d=$("fp-magic-technique-dialog");if(!d){d=document.createElement("dialog");d.id="fp-magic-technique-dialog";d.className="fp-session-float fp-magic-technique-dialog";d.setAttribute("aria-label","Configuração da Perícia mágica");d.addEventListener("cancel",event=>{event.preventDefault();cancelMagicTechnique();});document.body.append(d);}
 if(d.open)return;
 magicTechniqueKind=id;magicTechniqueBefore=JSON.parse(JSON.stringify(draft));
 if(id==="encantar-com-elemento"){
  const known=magicKnownElements().filter(([el])=>el!=="psiquico");
  d.innerHTML='<div class="fp-concentration-heading"><h3>Encantar com Elemento</h3><button type="button" class="fp-secondary" data-action="magic-technique-cancel">Fechar</button></div><label>Elemento habilitado <select>'+known.map(([el,n])=>'<option value="'+esc(el)+'">'+esc(n)+'</option>').join("")+'</select></label><label>Equipamento <select><option>Arma</option><option>Armadura</option><option>Escudo</option></select></label><p>Armadura/escudo: 1 Coragem para resistência elemental. Arma: mudança temporária de elemento, custo em revisão. Duração E − T positiva; unidade e DE em revisão. Consulta manual, sem débito de recursos.</p><a href="../pericias/encantar-com-elemento.html" target="_blank" rel="noopener">Consultar regra completa</a>';d.show();return;
 }
 if(draft.mode!=="conjuracao"||!usingDiscipline()||!draft.magicElement)prepareMagic(draft.magicElement||"psiquico");
 if(draft.mode!=="conjuracao"||!draft.magicElement){magicTechniqueBefore=null;magicTechniqueKind="";return;}
 if(id==="escudo-arcano"){if(!draft.magicShield){draft.magicShield=true;draft.magicShieldElement=draft.magicComponents[0]?.element||draft.magicElement;}draft.magicInvocation=false;draft.magicInvocationElement="";}
 else{if(!draft.magicInvocation){draft.magicInvocation=true;draft.magicInvocationElement=magicPrimaryElement(draft.magicComponents,draft.magicElement);}draft.magicShield=false;draft.magicShieldElement="";}
 alignMagicDraft();render();refreshMagicTechniqueDialog();if(window.innerWidth<760)setRpgPanel("roll",false);d.show();
}
function cancelMagicTechnique(){const d=$("fp-magic-technique-dialog");if(d?.open)d.close();if(magicTechniqueBefore&&magicTechniqueKind!=="encantar-com-elemento")draft=magicTechniqueBefore;magicTechniqueBefore=null;magicTechniqueKind="";render();}
function confirmMagicTechnique(){if(state.pending||editMode||modularMagic().errors.length)return;$("fp-magic-technique-dialog")?.close();magicTechniqueBefore=null;magicTechniqueKind="";renderComposer();setRpgPanel("roll",true);}

let inventoryPane="bag";
function syncInventoryPane(){
 const container=$("equipamentos");if(!container)return;
 for(const node of container.querySelectorAll("[data-inventory-pane]"))
  node.hidden=node.dataset.inventoryPane!==inventoryPane;
 for(const button of container.querySelectorAll("button[data-inventory-view]")){
  const active=button.dataset.inventoryView===inventoryPane;
  button.setAttribute("aria-current",active?"page":"false");
  button.classList.toggle("active",active);
 }
 const shop=document.querySelector('[data-inventory-pane="shop"]');
 if(shop)shop.hidden=NPC_MODE?inventoryPane!=="shop":sheetPage!=="market";
 if((NPC_MODE&&inventoryPane==="shop")||sheetPage==="market"){const market=$("inventory-shop-details");if(market)market.open=true;}
}
function chooseInventoryPane(next){
 if(!["bag","wallet","shop"].includes(next))return;
 if(!NPC_MODE&&next==="shop"){openSheetPage("market");return;}
 inventoryPane=next;syncInventoryPane();
 const market=document.querySelector(".fp-rpg-utilities [data-open-market]");
 if(market){const active=sheetPage==="inventory"&&next==="shop";market.classList.toggle("active",active);market.setAttribute("aria-current",active?"page":"false");}
}
// Move os componentes reais; comentários preservam suas posições no modo edição.
const rpgLayoutHomes=new Map();
let rpgRollOpen=false,rpgHistoryOpen=false,rpgPendingSeen=null,rpgHistorySignature="";
function rpgSessionAvailable(){
 return !NPC_MODE&&viewMode==="sheet"&&!!state.creationLocked&&!editMode;
}
function rpgHistoryMarkup(rows){
 return rows.length?rows.map(row=>{
  const x=row&&typeof row==="object"?row:{};
  const date=new Date(x.date||"");
  const stamp=Number.isFinite(date.getTime())?date.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"";
  const complete=Array.isArray(x.rolledFaces)&&x.rolledFaces.length>0;
  const source=complete?x.rolledFaces:x.faces;
  const faces=Array.isArray(source)?source.filter(d=>d&&[4,6,10,12,20].includes(d.sides)&&Number.isInteger(d.face)&&d.face>=1&&d.face<=d.sides):[];
  const n=v=>Number.isFinite(Number(v))?Number(v):0;
  return '<article class="fp-history-entry"><div class="fp-history-entry-top"><strong>'+esc(String(x.name||"Ação"))+'</strong><small>'+esc(stamp)+'</small></div><p>'+esc(String(x.outcome||"Registrada"))+'</p>'+
   (x.resolutionMode||n(x.de)>0?'<div class="fp-history-totals"><span>DE '+n(x.reached)+(x.resolutionMode&&x.resolutionMode!=="known"?" alcançável":" / "+n(x.de))+'</span><span class="fp-rune-e">'+n(x.E)+'ᛋ</span><span class="fp-rune-a">'+n(x.A)+'ᚨ</span><span class="fp-rune-p">'+n(x.P)+'ᚦ</span></div>':"")+
   (Number.isInteger(x.lifeAtRoll)&&x.lifeAtRoll>=0&&Number.isInteger(x.courageAtRoll)&&x.courageAtRoll>=0?'<p class="fp-history-active-elements">Vida: '+x.lifeAtRoll+' · Coragem: '+x.courageAtRoll+'</p>':"")+
   (x.passedAlly===true?'<p class="fp-history-ally"><span class="fp-rune-a">ᚨ</span> Turno de um aliado antecipado · 1 Antecipar gasto.</p>':"")+
   (x.arcaneShieldIntegrity!=null?'<p class="fp-history-active-elements">Integridade temporária do Escudo Arcano: '+n(x.arcaneShieldIntegrity)+'</p>':"")+
   (x.magicModular?'<p class="fp-history-active-elements">Conjuração: '+n(x.magicTotalTurns??(n(x.magicModular.turns)+1))+' turno(s) no total · '+n(x.magicPreparationTurns??x.magicModular.turns)+' de espera · Narrador controla a conclusão.</p>':"")+
   (Array.isArray(x.magicModular?.activeElements)?'<p class="fp-history-active-elements">Elementos ativos: '+esc(x.magicModular.activeElements.map(id=>id==="psiquico"?"Psique":ELEMENT_SKILLS.find(([key])=>key===id)?.[1]||id).join(" · "))+'</p>':"")+
   (Array.isArray(x.magicModular?.ambientStates)&&x.magicModular.ambientStates.length?'<p class="fp-history-active-elements">Ambiente: '+esc(x.magicModular.ambientStates.map(v=>(ELEMENT_SKILLS.find(([id])=>id===v.element)?.[1]||v.element)+' · '+(v.present===undefined?({none:"Ausente",neutral:"Neutro",predominance:"Predominância",primordial:"Primordial",rarefied:"Rarefação (+1 turno)",adverse:"Oposição (−1A)"}[v.state]||v.state):[v.present?"Presente":"Ausente",v.roll==="predominance"?"Predominância (+1A)":v.roll==="adverse"?"Oposição (−1A)":"Manipulação neutra",v.time==="primordial"?"Primordial (−1 turno)":v.time==="rarefied"?"Rarefação (+1 turno)":"Tempo normal"].join(" · "))).join(" / "))+'</p>':"")+
   (faces.length?'<details class="fp-history-faces"><summary>'+(complete?'Dados rolados · '+faces.filter(d=>d.kept===true).length+' mantidos de '+faces.length:'Dados mantidos · '+faces.length)+'</summary><div class="fp-history-dice">'+faces.map(d=>'<span class="fp-history-die'+(complete&&d.kept!==true?' is-discarded':'')+'" aria-label="d'+d.sides+', face '+d.face+(complete?(d.kept===true?', mantido':', descartado'):'')+'">'+dieIcon(d.sides)+'<b>'+d.face+'</b><span>'+faceRunesMarkup(face(d.sides,d.face),isCriticalFace(d.sides,d.face))+'</span>'+(complete?'<small>'+(d.kept===true?'Mantido':'Descartado')+'</small>':'')+'</span>').join("")+'</div></details>':"")+
   '</article>';
 }).join(""):'<p class="fp-muted">Nenhuma ação concluída neste personagem.</p>';
}
function syncRpgSessionTools(){
 const tools=$("rpg-session-tools");if(!tools)return;
 const available=rpgSessionAvailable();
 tools.hidden=!available;
 if(!available){rpgRollOpen=false;rpgHistoryOpen=false;rpgPendingSeen=null;return;}
 // Reabre uma rolagem pendente recém-criada ou recuperada, sem impedir minimizar.
 if(state.pending&&rpgPendingSeen!==state.pending){rpgPendingSeen=state.pending;rpgRollOpen=true;rpgHistoryOpen=false;$("rpg-roll-body").scrollTop=0;}
 if(!state.pending)rpgPendingSeen=null;
 $("rpg-roll-panel").hidden=!rpgRollOpen;
 $("rpg-roll-panel").classList.toggle("is-retaining",!!state.pending);
 $("rpg-roll-panel").classList.toggle("is-resolving",!!state.pending?.keepConfirmed);
 $("rpg-history-panel").hidden=!rpgHistoryOpen;
 $("rpg-roll-toggle").setAttribute("aria-expanded",String(rpgRollOpen));
 $("rpg-history-toggle").setAttribute("aria-expanded",String(rpgHistoryOpen));
 $("rpg-roll-toggle").classList.toggle("is-ready",!!state.pending||!!(draft?.base&&draft?.attribute));
 $("rpg-roll-launch-status").textContent=state.pending?"Dados pendentes":draft?.base&&draft?.attribute?"Combinação pronta":"Selecione Aptidões";
 $("rpg-roll-context").textContent=state.pending?(state.pending.keepConfirmed?"Distribua os símbolos da rolagem":"Selecione e confirme os dados mantidos"):draft?.base?[label(draft.base.group,draft.base.key),draft.attribute&&label(draft.attribute.group,draft.attribute.key)].filter(Boolean).join(" · "):"Preparação de ação";
 const rows=Array.isArray(state.history)?state.history.slice(0,20):[];
 $("rpg-history-count").textContent=rows.length+" "+(rows.length===1?"registro":"registros");
 const signature=JSON.stringify(rows);
 if(signature!==rpgHistorySignature){$("rpg-history-list").innerHTML=rpgHistoryMarkup(rows);rpgHistorySignature=signature;}
}
function setRpgPanel(kind,open,focus=false){
 if(!rpgSessionAvailable())return;
 if(kind==="roll"){rpgRollOpen=open;if(open&&(state.pending||window.innerWidth<760))rpgHistoryOpen=false;}
 else{rpgHistoryOpen=open;if(open&&(state.pending||window.innerWidth<760))rpgRollOpen=false;}
 syncRpgSessionTools();
 if(focus){const target=$(kind==="roll"?"rpg-roll-toggle":"rpg-history-toggle");target?.focus({preventScroll:true});}
}
function revealRollComposer(id="composer-panel",options={block:"nearest"}){
 if(rpgSessionAvailable()){setRpgPanel("roll",true);return;}
 $(id)?.scrollIntoView?.(options);
}
function moveRpgComponent(node,target){
 if(!node||!target)return;
 if(!rpgLayoutHomes.has(node)){const home=document.createComment("codex-layout-home");node.before(home);rpgLayoutHomes.set(node,home);}
 if(node.parentNode!==target)target.append(node);
}
function restoreRpgComponents(){
 for(const [node,home] of rpgLayoutHomes){if(home.parentNode){home.after(node);home.remove();}}
 rpgLayoutHomes.clear();
}
function rpgMagicDockTarget(){
 return "rpg-element-composition-slot";
}
function syncRpgPortrait(){
 const portrait=document.querySelector(".fp-portrait-wrap"),layout=$("rpg-sheet-layout");
 if(!portrait||!layout||!document.body.classList.contains("fp-rpg-layout"))return;
 const wide=window.matchMedia("(min-width: 1100px)").matches&&!layout.classList.contains("fp-rpg-management");
 if(wide)moveRpgComponent(portrait,layout.querySelector(".fp-rpg-left-stack"));
 else if(rpgLayoutHomes.has(portrait)){
  const home=rpgLayoutHomes.get(portrait);if(home.parentNode){home.after(portrait);home.remove();}rpgLayoutHomes.delete(portrait);
 }
}
function syncRpgMagicDock(){
 if(!document.body.classList.contains("fp-rpg-layout"))return;
 moveRpgComponent($("magic-composition-zone"),$(rpgMagicDockTarget()));
}
function updateRpgLayout(active,spell,isPlay,management){
 const layout=$("rpg-sheet-layout");if(!layout)return;
 if(!active){restoreRpgComponents();layout.hidden=true;document.body.classList.remove("fp-rpg-layout","fp-rpg-spells","fp-rpg-skills");$("rpg-identity-utilities").hidden=true;$("rpg-gene-evolution").hidden=true;return;}
 const moves=[
  [document.querySelector(".fp-identity"),"rpg-identity-slot"],
  [$("attribute-list").closest(".fp-source-panel"),"rpg-attribute-slot"],
  [$("practice-list").closest(".fp-source-panel"),"rpg-practice-slot"],
  [$("knowledge-list").closest(".fp-source-panel"),"rpg-knowledge-slot"],
  [document.querySelector(".fp-vitals"),"rpg-vitals-slot"],
  [$("sheet-navigation"),management?"rpg-management-tabs-slot":"rpg-tabs-slot"],[$("play-talents"),"rpg-talents-slot"],
  [$("magic-composition-zone"),rpgMagicDockTarget()],[$("mana-resource-zone"),"rpg-mana-slot"],[$("rpg-passive-card"),"rpg-pericias-slot"],
  [$("source-roll-controls"),"rpg-roll-tools-slot"],[$("composer-panel"),"rpg-composer-slot"],
  [document.querySelector(".fp-bottom-note"),"rpg-legend-slot"],[$("small-companion-panel"),"rpg-companion-slot"],
  [$("equipamentos"),"rpg-page-slot"],[$("rpg-lore-panel"),"rpg-page-slot"],[document.querySelector(".fp-notes-panel"),"rpg-page-slot"],
  [document.querySelector(".fp-fields-identity"),"rpg-lore-identity-slot"],[$("race-benefit-panel"),"rpg-lore-identity-slot"],
  [document.querySelector('[data-inventory-pane="shop"]'),"rpg-market-slot"],[$("genetic-view"),"rpg-management-slot"],[$("progressao"),"rpg-gene-evolution-slot"],[$("edit-sheet"),"rpg-gene-review-slot"]
 ];
 for(const [node,slot] of moves)moveRpgComponent(node,$(slot));
 layout.hidden=false;layout.classList.toggle("fp-rpg-secondary",!isPlay&&!management);layout.classList.toggle("fp-rpg-management",management);
 $("rpg-page-slot").hidden=isPlay||management;$("rpg-action-area").hidden=!isPlay;$("rpg-management-slot").hidden=!management;$("rpg-identity-utilities").hidden=false;$("rpg-gene-evolution").hidden=false;
 document.body.classList.add("fp-rpg-layout");document.body.classList.toggle("fp-rpg-spells",spell);
 syncRpgPortrait();
 $("rpg-conditions").value=state.conditionsText||"";
 renderTempEffects();
 const personal=$("rpg-personal-status");if(personal){personal.innerHTML=["normal","extrema","absoluta","vantagem","desvantagem","desv_absoluta","sorte"].map(k=>'<option value="'+k+'">'+esc(SITUATIONS[k][0])+'</option>').join("");personal.value=state.personalSituation||"normal";personal.dataset.situation=personal.value;}
 for(const input of document.querySelectorAll("[data-rpg-status]"))input.value=state.statusNotes?.[input.dataset.rpgStatus]||"";
 $("rpg-passive-card").hidden=sheetPage!=="skills";
 document.body.classList.toggle("fp-rpg-skills",sheetPage==="skills");
 $("rpg-identity-caption").textContent=[RACES[state.race]?.[0],MIXED_HERITAGE_NAMES[state.race],state.concept].filter(Boolean).join(" · ");
 $("rpg-no-mana").hidden=!!manaMaximum();
}
function applySheetPage(){
 if((viewMode!=="sheet"||!NPC_MODE&&sheetPage!=="spells")&&$("fp-magic-technique-dialog")?.open){$("fp-magic-technique-dialog").close();magicTechniqueBefore=null;magicTechniqueKind="";}
 const show=viewMode==="sheet"&&!!state.creationLocked;
 const nav=$("sheet-navigation");if(!nav)return;
 nav.hidden=!show;
 const chosen=sheetPage;
 const isEvolve=chosen==="evolution",isInv=chosen==="inventory",isGene=chosen==="genetic",isPlay=chosen==="play"||chosen==="spells"||chosen==="skills";
 const isLore=chosen==="lore",isNotes=chosen==="notes";
 const sessionShell=show&&!NPC_MODE;
 const isMarket=chosen==="market",management=isGene||isEvolve||isMarket;
 updateRpgLayout(sessionShell,chosen==="spells",isPlay,management);
 $("rpg-lore-panel").hidden=!show||!isLore;
 $("rpg-lore-text").value=state.lore||"";
 document.querySelector(".fp-notes-panel").hidden=show&&!isNotes&&!NPC_MODE;
 document.body.classList.toggle("fp-rpg-lore",show&&isLore);
 document.body.classList.toggle("fp-rpg-character",show&&!NPC_MODE);
 for(const b of nav.querySelectorAll('[data-sheet-page="spells"],[data-sheet-page="skills"],[data-sheet-page="lore"],[data-sheet-page="notes"]'))b.hidden=NPC_MODE;
 $("play-talents").hidden=!show||!isPlay;
 $("play-skill-panel").hidden=!show||!isPlay;
 document.body.classList.toggle("fp-playing",show&&isPlay);
 $("rpg-market-panel").hidden=!show||!isMarket;
 $("genetic-view").hidden=!show||!(isGene||sessionShell&&isEvolve);
 $("progressao").hidden=!show||!(isEvolve||sessionShell&&isGene);
 $("pericias").hidden=true; // O catálogo fica na página Codex Genético, não na tela de XP.
 $("equipamentos").hidden=!show||!isInv;
 document.querySelector(".fp-workspace").hidden=!show||!(sessionShell||isPlay||isEvolve&&editMode);
 document.querySelector(".fp-lower").hidden=!show||!isInv||sessionShell;
 document.body.classList.toggle("fp-evolution-mode",show&&isEvolve);
 document.body.classList.toggle("fp-editing-sources",show&&isEvolve&&editMode);
 for(const b of nav.querySelectorAll("button[data-sheet-page]")){
  const active=b.dataset.sheetPage===chosen||isEvolve&&b.dataset.sheetPage==="genetic";
  b.setAttribute("aria-current",active?"page":"false");b.classList.toggle("active",active);
 }
 syncInventoryPane();syncRpgSessionTools();
 for(const b of document.querySelectorAll(".fp-rpg-utilities button[data-sheet-page]")){
  const active=b.hasAttribute("data-open-market")?isMarket:b.dataset.sheetPage===chosen||(isGene||isEvolve)&&b.dataset.sheetPage==="genetic";
  b.setAttribute("aria-current",active?"page":"false");b.classList.toggle("active",active);
 }
 $("page-subtitle").textContent=isMarket?"Mercado e compras do personagem.":isGene?"Explore os caminhos presentes e futuros do seu Codex Genético.":isInv?
 "Seus equipamentos, materiais e Valor de Troca num espaço próprio.":isEvolve?
 "XP, fontes e Perícias para construir sua próxima especialização.":"Uma ficha de jogo limpa: recursos, rolagens e somente as habilidades que você adquiriu.";
}
// As ações existentes continuam sendo a única fonte de custo e validação.
const QUICK_SKILL_ACTIONS={
 "maos-leves":["maos-leves-prepare","Preparar teste"],"pericia-armadilha":["armadilha-prepare","Preparar Proteção"],
 "corpo-fechado":["corpo-fechado-use","Ativar · 1 Coragem"],"impacto-psiquico":["impacto-psiquico-use","Ativar · 1 Coragem"],
 "invocar-esfera-espiritual":["sphere-create","Criar esfera · 1 Coragem"],"absorver-esferas":["sphere-absorb","Absorver esferas"],
 "passo-etereo":["sphere-spend","Passo Etéreo · 1 esfera"],"cancelar-magia":["cancelar-magia-use","Tentar cancelar · 1 Coragem"],
 "sentido-elemental":["sentido-elemental-use","Analisar · 1 Coragem"]
};
const QUICK_SKILL_FIELDS={"golpe-fulminante":"fulminante","disparo-fulminante":"fulminante","golpe-furtivo":"stealthAttack","pesquisa-avancada-pocoes":"potionResearch","domar-criatura-pequena":"domarActivate","disparo-esferas-espirituais":"sphereShot","punho-supremo-de-asura":"asura"};
// Indicador de intenção, não de gasto efetuado. Usa os campos atuais da preparação.
const QUICK_COURAGE_SKILLS=new Set(["golpe-fulminante","disparo-fulminante","domar-criatura-pequena","escudo-bumerangue","punho-supremo-de-asura"]);
const WEAPON_EFFECT_SKILLS=new Set(["armas-leves","armas-medias","armas-pesadas","armas-fogo"]);
let weaponSkillPicker=null;
function weaponSkillItem(id,plan=draft,s=state){
 const it=s.items.find(x=>x.id===plan.equipmentId&&x.equipped&&x.type==="arma");
 return it&&plan.mode==="armas"&&weaponCharacteristicSkill(it)===id&&!projectileFamily(it)?it:null;
}
function toggleWeaponSkill(id){
 if(state.pending||editMode||!ownsSkill(id)||skillReq(id))return;
 const item=weaponSkillItem(id),options=weaponCharacteristicOptions();
 if(!item||!options.length){toast("Selecione uma arma equipada compatível com esta Perícia e com característica ativa.");return;}
 if(draft.characteristic&&options.includes(draft.characteristic)){
  draft.characteristic="";weaponSkillPicker=null;
 }else if(options.length===1){
  draft.characteristic=options[0];weaponSkillPicker=null;
 }else{
  weaponSkillPicker=weaponSkillPicker?.id===id&&weaponSkillPicker?.itemId===item.id?null:{id,itemId:item.id};
 }
 renderComposer();
}
function quickSkillSelected(id){
 if(state.pending||editMode)return false;
 if(WEAPON_EFFECT_SKILLS.has(id))return !!weaponSkillItem(id)&&weaponCharacteristicOptions().includes(draft.characteristic);
 if(id==="escudo-arcano")return !!draft.magicShield;
 if(id==="invocacao-elemental")return !!draft.magicInvocation;
 if(id==="maos-leves")return !!draft.maosLeves;
 if(id==="pericia-armadilha")return draft.quickPrepared===id&&draft.base?.group==="know"&&draft.base.key==="protecao"&&draft.situation==="vantagem";
 if(id==="escudo-bumerangue")return !!draft.shieldThrowId;
 const field=QUICK_SKILL_FIELDS[id];
 return field==="fulminante"?draft.fulminante===id:!!(field&&draft[field]);
}
function syncQuickSkillSelections(){
 const root=$("full-sheet");if(!root)return;
 for(const button of root.querySelectorAll("#play-skills [data-quick-toggle],#rpg-passive-skills [data-quick-toggle]")){
  const selected=quickSkillSelected(button.dataset.id);
  button.setAttribute("aria-pressed",String(selected));
  button.classList.toggle("is-prepared",selected);
  const marker=button.querySelector(".fp-quick-selected-mark");
  if(marker){if(WEAPON_EFFECT_SKILLS.has(button.dataset.id))marker.outerHTML=quickSkillMarker(button.dataset.id);else marker.hidden=!selected;}
 }
 if(weaponSkillPicker&&(!weaponSkillItem(weaponSkillPicker.id)||weaponSkillItem(weaponSkillPicker.id).id!==weaponSkillPicker.itemId||state.pending||editMode||!weaponCharacteristicOptions().length))weaponSkillPicker=null;
 for(const host of root.querySelectorAll("[data-weapon-skill-picker]")){
  const id=host.dataset.weaponSkillPicker,item=weaponSkillItem(id),open=!!item&&weaponSkillPicker?.id===id&&weaponSkillPicker?.itemId===item.id;
  host.hidden=!open;host.innerHTML=open?weaponEffectButtons(item):"";
 }
}
function quickSkillToggle(id){
 if(state.pending||editMode)return;
 if(WEAPON_EFFECT_SKILLS.has(id)){toggleWeaponSkill(id);return;}
 if(["escudo-arcano","invocacao-elemental","encantar-com-elemento"].includes(id)){openMagicTechnique(id);return;}
 if(quickSkillSelected(id)){
  const field=QUICK_SKILL_FIELDS[id];
  if(field){
   draft[field]=field==="fulminante"?"":false;
   if(field==="fulminante")draft.attackThrown=false;
   if(field==="asura"||field==="sphereShot")draft.asuraDieId="";
  }else if(id==="pericia-armadilha"){
   draft.quickPrepared="";draft.situation="normal";
  }else{
   const de=draft.de;draft=freshDraft();draft.de=de;
  }
  renderSources();renderComposer();return;
 }
 if(id==="maos-leves"){prepareMaosLeves();return;}
 if(id==="pericia-armadilha"){prepareArmadilha();return;}
 prepareQuickSkill(id);
}
function quickSkillMarker(id){
 const weapon=WEAPON_EFFECT_SKILLS.has(id),cost=QUICK_COURAGE_SKILLS.has(id)||weapon;
 const amount=weapon?weaponCharacteristicCost():1;
 return '<span class="fp-quick-selected-mark" aria-hidden="true"'+(quickSkillSelected(id)?"":" hidden")+'>'+
  (cost?'<img src="../assets/icons/codex/status-coragem.svg" alt="" width="20" height="20"><b>'+amount+'</b>':'<span class="fp-quick-check">✓</span>')+'</span>';
}
function hideQuickSkillTooltip(){
 const tip=$("fp-quick-skill-tooltip");if(tip){tip.hidden=true;delete tip.dataset.gearInfo;}
}
function showQuickSkillTooltip(anchor){
 const tip=$("fp-quick-skill-tooltip");if(!tip||!anchor?.dataset.quickEffect)return;
 tip.replaceChildren();
 const heading=document.createElement("strong");heading.textContent=anchor.dataset.quickName||"Perícia";
 const body=document.createElement("p");body.textContent=anchor.dataset.quickEffect;
 tip.append(heading,body);
 if(anchor.dataset.quickCost){const cost=document.createElement("small");cost.textContent=anchor.dataset.quickCost;tip.append(cost);}
 tip.hidden=false;
 const rect=anchor.getBoundingClientRect(),width=tip.offsetWidth,height=tip.offsetHeight;
 const right=rect.right+8,left=right+width<=innerWidth-8?right:Math.max(8,rect.left-width-8);
 tip.style.left=Math.max(8,Math.min(left,innerWidth-width-8))+"px";
 tip.style.top=Math.max(8,Math.min(rect.top,innerHeight-height-8))+"px";
}
function quickSkillMetadataType(id){
 return window.CODEX_SKILL_PRESENTATION?.byId[id]?.type||playerSkillGuide(id)?.type||"";
}
function quickSkillType(id){
 const type=quickSkillMetadataType(id);
 return WEAPON_EFFECT_SKILLS.has(id)||id==="transfusao-sanguinaria"||QUICK_SKILL_ACTIONS[id]||QUICK_SKILL_FIELDS[id]||["escudo-bumerangue","escudo-arcano","invocacao-elemental","encantar-com-elemento"].includes(id)||/^Ativa/i.test(type)?"ativa":/^Passiva/i.test(type)?"passiva":"consulta";
}
function ownedSkillTypeLabel(id){
 const type=quickSkillMetadataType(id);
 return racialGrants(state).includes(id)?"Origem":/^Passiva/i.test(type)?"Passiva":/^Ativa/i.test(type)?"Ativa":quickSkillType(id)==="ativa"?"Atalho":"Consultar";
}
// Nomes de consulta pessoal não precisam repetir a exclusividade já validada na aquisição.
function ownedSkillDisplayName(id,name){
 return id==="transfusao-sanguinaria"?"Transfusão Sanguinária":name;
}
function ownedSkillRows(rows){
 if(!rows.length)return '<span class="fp-owned-empty">Nenhuma Perícia adquirida.</span>';
 return rows.map(([id,name])=>'<button type="button" class="fp-owned-skill-row" data-sheet-page="genetic" data-gene-select="'+esc(id)+'">'+codexSkillIcon(id)+'<strong>'+esc(ownedSkillDisplayName(id,name))+'</strong><small>'+ esc(ownedSkillTypeLabel(id))+'</small><span aria-hidden="true">›</span></button>').join("");
}
function prepareQuickSkill(id){
 const prerequisite=id==="punho-supremo-de-asura"?"invocar-esfera-espiritual":id;
 if(!ownsSkill(prerequisite)||skillReq(prerequisite)||state.pending||editMode){toast("Perícia indisponível: confira requisitos e finalize a ação.");return;}
 if(id==="escudo-bumerangue"){const shield=state.items.find(it=>it.type==="escudo"&&it.equipped);if(shield)prepareShieldBoomerang(shield.id);else toast("Equipe um escudo físico.");return;}
 const field=QUICK_SKILL_FIELDS[id];if(!field)return;
 // Reutiliza os controles do compositor: não cria combinações ou custos alternativos.
 let input=$("composer-content").querySelector('[data-option="'+field+'"]');
 // Golpes espirituais têm combinação explícita; não escolhemos arma nem alvo pelo jogador.
 if((field==="sphereShot"||field==="asura")&&(!input||!usingDiscipline()||draft.attribute?.key!=="forca")&&sphereCount()>0){
  const de=draft.de;draft=freshDraft();draft.base={group:"practice",key:"armas_conjuracao"};draft.attribute={group:"attr",key:"forca"};draft.mode="armas";draft.de=de;
  renderSources();renderComposer();input=$("composer-content").querySelector('[data-option="'+field+'"]');
 }
 // Um único armamento habilitado pode iniciar o teste; com várias opções, o jogador escolhe.
 if((field==="fulminante"||field==="stealthAttack")&&!input){
  const candidates=state.items.filter(it=>{
   if(!it.equipped||it.type!=="arma"||!combatItem(it,"armas").length)return false;
   const ranged=(it.properties||[]).includes("À Distância")||/^(arco|besta|zarabatana)/i.test(it.name);
   return id==="golpe-fulminante"?!ranged&&!it.firearm:id==="disparo-fulminante"?ranged&&!it.firearm:true;
  });
  if(candidates.length===1){quickRollItem(candidates[0].id);input=$("composer-content").querySelector('[data-option="'+field+'"]');}
 }
 if(!input||input.disabled||(field==="fulminante"&&![...input.options].some(o=>o.value===id))){
  toast("Selecione as fontes e o equipamento adequados para preparar esta Perícia.");if(!rpgSessionAvailable())revealRollComposer();return;
 }
 if(input.type==="checkbox")input.checked=true;else input.value=id;
 input.dispatchEvent(new Event("change",{bubbles:true}));
 if(!rpgSessionAvailable())revealRollComposer();
}
function prepareEquippedShield(id){
 const shield=state.items.find(it=>it.id===id&&it.type==="escudo"&&it.equipped);
 if(!shield||state.pending||editMode){toast("Equipe um escudo e finalize a ação anterior.");return;}
 const attribute=preferredQuickAttribute({type:"escudo"});
 if(!attribute){toast("Selecione um Atributo treinado.");return;}
 const de=draft.de;
 draft=freshDraft();draft.base={group:"practice",key:"armas_conjuracao"};draft.attribute={group:"attr",key:attribute};draft.mode="armas";draft.shieldRaise=true;draft.de=de;
 sheetPage="play";if(rpgSessionAvailable())rpgRollOpen=false;render();if(!rpgSessionAvailable())revealRollComposer();
}
const RPG_MAGIC_ACTIVE=new Set(["encantar-com-elemento","escudo-arcano","cancelar-magia","desencantar","espelho-magico","invocacao-elemental","transformacao-elemental","mudanca-elemental","sentido-elemental","explosao-runica","transfusao-sanguinaria","recuperacao-elemental","pericia-druidica","maestria-druidica","invocar-esfera-espiritual","absorver-esferas","passo-etereo","disparo-esferas-espirituais"]);
function renderOwnedPanel(){
 const learned=SKILLS.filter(([id])=>ownsSkill(id)&&!HIDDEN_CATALOG_SKILLS.has(id));
 const skillCount=$("owned-skills-count");if(skillCount)skillCount.textContent=String(learned.length);
 const playable=learned.filter(([id])=>!ELEMENT_SKILLS.some(([key])=>key===id));
 const playCount=$("play-skills-count");if(playCount)playCount.textContent=String(playable.length);
 const owned=$("owned-skills");if(owned)owned.innerHTML=ownedSkillRows(learned);
 const root=$("play-skills"),passive=$("rpg-passive-skills");
 if(root){
  const opened=new Set([...root.querySelectorAll("details[open]"),...(passive?[...passive.querySelectorAll("details[open]")]:[])].map(el=>el.dataset.quickSkill||el.dataset.skillGroup));
  const scroll=root.scrollTop;
  hideQuickSkillTooltip();
  const markup=([id,name,detail])=>{
   name=ownedSkillDisplayName(id,name);
   const action=id==="transfusao-sanguinaria"?["hemo-open","Abrir Transfusão Sanguinária"]:QUICK_SKILL_ACTIONS[id],prep=WEAPON_EFFECT_SKILLS.has(id)||QUICK_SKILL_FIELDS[id]||id==="escudo-bumerangue"||id==="escudo-arcano"||id==="invocacao-elemental"||id==="encantar-com-elemento",slug=SKILL_PERMALINKS[id];
   const disabled=state.pending||editMode||!!skillReq(id),description=CARD_EFFECTS[id]||CARD_BRIEFS[id]||detail||"";
   if(id==="transfusao-sanguinaria"&&viewMode==="sheet"&&!NPC_MODE){
    return '<div class="fp-spellbook-row fp-blood-transfusion-row" data-skill-context="magic"><details class="fp-quick-skill fp-blood-consult" data-quick-skill="'+esc(id)+'"><summary>'+codexSkillIcon(id)+'<span><strong>'+esc(name)+'</strong><small>Racial · 1 Coragem</small></span></summary><div><p>'+esc(description)+'</p>'+(slug?'<a href="../pericias/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener">Ler verbete</a>':'')+'<button type="button" class="fp-secondary" data-sheet-page="genetic" data-gene-select="'+esc(id)+'">Codex Genético</button></div></details><button type="button" class="fp-blood-activate" data-action="hemo-transfusion" aria-label="Ativar Transfusão Sanguinária" title="1 Coragem + 3 marcas de sangue inimigo → +1 Vida"'+(editMode||!canRegisterBloodTransfusion()?' disabled':'')+'><img src="../assets/icons/codex/status-coragem.svg" alt=""></button>'+'<button type="button" class="fp-secondary fp-blood-open fp-blood-mark-shortcut" data-action="hemo-open" aria-label="Gerenciar Marcas de Sangue" title="Gerenciar Marcas de Sangue">'+codexSkillIcon("sangue")+'<span data-blood-count>'+Number(state.hemomancy?.spilled??0)+'</span></button>'+'</div>';
   }
   const direct=prep?"quick-skill-prepare":action&&action[0].endsWith("-prepare")?action[0]:"";
   const tooltipCost=QUICK_COURAGE_SKILLS.has(id)?(id==="domar-criatura-pequena"?"Auxílio do companheiro: 1 Coragem":"1 Coragem prevista"):(!direct?(window.CODEX_SKILL_PRESENTATION?.byId[id]?.cost||""):"");
   const tipAttrs=' data-quick-name="'+esc(name)+'" data-quick-effect="'+esc(description)+'" data-quick-cost="'+esc(tooltipCost)+'"';
   const button=direct?'<button type="button" class="fp-spellbook-pick'+(quickSkillSelected(id)?" is-prepared":"")+'" data-action="quick-skill-toggle" data-quick-toggle data-id="'+esc(id)+'" aria-pressed="'+quickSkillSelected(id)+'"'+tipAttrs+(disabled?' disabled':'')+'>'+codexSkillIcon(id)+'<strong>'+esc(name)+'</strong>'+quickSkillMarker(id)+'</button>':"";
   const asura=id==="invocar-esfera-espiritual"?'<button type="button" class="fp-spellbook-pick fp-asura-pick'+(quickSkillSelected("punho-supremo-de-asura")?" is-prepared":"")+'" data-action="quick-skill-toggle" data-quick-toggle data-id="punho-supremo-de-asura" aria-pressed="'+quickSkillSelected("punho-supremo-de-asura")+'" data-quick-name="Punho Supremo de Asura" data-quick-effect="Golpe com Disciplina e Força; consome todas as esferas e mantém um dado adicional sem custo de retenção." data-quick-cost="1 Coragem de ativação + esferas"'+(disabled?' disabled':'')+'><strong>Preparar Asura</strong>'+quickSkillMarker("punho-supremo-de-asura")+'</button>':"";
   const details='<details class="fp-quick-skill'+(direct?' fp-quick-info':'')+'" data-quick-skill="'+esc(id)+'"><summary'+tipAttrs+(direct?' aria-label="Consultar '+esc(name)+'"':'')+'>'+ (direct?'<span aria-hidden="true">ⓘ</span>':codexSkillIcon(id)+'<strong>'+esc(name)+'</strong>')+'</summary><div'+(direct?' class="fp-quick-info-content"':'')+'><p>'+esc(description)+'</p>'+
    (action&&!action[0].endsWith("-prepare")?'<button type="button" class="fp-secondary" data-action="'+action[0]+'" data-id="'+esc(id)+'"'+(disabled?' disabled':'')+'>'+esc(action[1])+'</button>':!action&&!prep?'<small>Consulte o efeito e aplique conforme a regra; sem atalho automático.</small>':"")+
    asura+(slug?'<a href="../pericias/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener">Ler verbete</a>':"")+'<button type="button" class="fp-secondary" data-sheet-page="genetic" data-gene-select="'+esc(id)+'">Codex Genético</button></div></details>';
   return '<div class="fp-spellbook-row'+(direct?' fp-spellbook-toggle-row':'')+'" data-skill-context="'+(RPG_MAGIC_ACTIVE.has(id)?"magic":"general")+'">'+button+details+(WEAPON_EFFECT_SKILLS.has(id)?'<div class="fp-weapon-skill-picker" data-weapon-skill-picker="'+esc(id)+'" hidden></div>':'')+(concentrationRows().some(x=>x.skill===id)?concentrationIcon(name+' · concentração ativa'):'')+'</div>';
  };
  const rpg=viewMode==="sheet"&&!NPC_MODE;
  const groups=rpg?[["ativa","Técnicas disponíveis"]]:[["ativa","Ativas e técnicas"],["passiva","Passivas"],["consulta","Outras · consulta"]];
  if(passive)passive.innerHTML=rpg?(playable.filter(([id])=>quickSkillType(id)!=="ativa").map(markup).join("")||'<p class="fp-muted">Nenhuma Perícia passiva adquirida.</p>'):"";
  if(passive)for(const el of passive.querySelectorAll("details"))if(opened.has(el.dataset.quickSkill))el.open=true;
  root.innerHTML=playable.length?groups.map(([kind,title])=>{
   const rows=playable.filter(([id])=>quickSkillType(id)===kind&&(!rpg||sheetPage==="skills"||((sheetPage==="spells")===RPG_MAGIC_ACTIVE.has(id))));
   return rows.length?'<details class="fp-spellbook-group" data-skill-group="'+kind+'"'+(kind==="ativa"&&!root.dataset.initialized?' open':'')+'><summary>'+title+' <small>'+rows.length+'</small></summary>'+(rpg?'<div class="fp-active-skill-grid">':'')+rows.map(markup).join("")+(rpg?'</div>':'')+'</details>':"";
  }).join(""):'<span class="fp-owned-empty">Nenhuma outra Perícia adquirida. Elementos são consultados na zona própria.</span>';
  for(const el of root.querySelectorAll("details"))if(opened.has(el.dataset.quickSkill||el.dataset.skillGroup))el.open=true;
  const first=root.querySelector(".fp-spellbook-group");
  const empty=$("rpg-no-active-skills");if(empty)empty.hidden=!rpg||!!first;
  if(rpg&&playCount)playCount.textContent=String(root.querySelectorAll(".fp-spellbook-row").length);
  if(rpg&&!first)root.innerHTML="";
  if(first&&!root.dataset.initialized){first.open=true;root.dataset.initialized="1";}
  if(!first)delete root.dataset.initialized;
  root.scrollTop=scroll;
 }
 renderMagicActions();
 // Armamento e composição elemental compartilham a zona; focos são selecionados na composição.
 const weapons=druidActive()?[]:state.items.filter(it=>it.equipped&&["arma","escudo"].includes(it.type));
 $("equipped-shortcuts").innerHTML=weapons.length?(!NPC_MODE?'<div class="fp-rpg-weapon-head"><span>Arma / proteção</span><span>Alcance</span><span>Dado</span><span>Peso</span><span>Características</span></div>':"")+weapons.map(it=>{
  const shield=it.type==="escudo",kind=shield?"shield":"weapon",dice=shield?[]:combatItem(it,"armas");
  const chosen=preferredQuickAttribute(it),ready=shield||!!chosen&&(dice.length>0||projectileFamily(it));
  const hint=shield?"Levantar":dice.length?dice.map(n=>"d"+n).join(" + "):ready?"Preparar projétil":"Requer Perícia";
  const effect=equipmentDetails(it)+(shield?"; Levantar escudo físico.":dice.length?"; Dados da arma: "+dice.map(n=>"d"+n).join(" + "):"");
  const markup='<span class="fp-owned-heading">'+codexItemIcon(it)+'<strong>'+esc(it.name)+'</strong></span>'+
   (NPC_MODE?'<small>'+esc(hint)+'</small>':'<span class="fp-rpg-weapon-meta"><span title="Alcance">'+(it.range>0?effectiveWeaponRange(it)+" m":"—")+'</span><span title="Dados habilitados">'+(dice.length?compactSourceDice(dice):shield?"—":it.die?'<small title="Requer habilitação">'+dieIcon(it.die)+'</small>':"—")+'</span><span title="Peso">'+esc(equipmentWeightName(equipmentWeight(it)))+'</span><span class="fp-rpg-weapon-properties">'+esc((it.properties||[]).join(" · ")||"—")+'</span></span>');
  return '<div class="fp-gear-row">'+(ready?
   '<button type="button" class="fp-action-weapon" data-action="'+(shield?"quick-shield-prepare":"repertoire-roll")+'" data-gear-kind="'+kind+'" data-id="'+esc(it.id)+'" aria-pressed="false"'+gearInfoAttrs(it.name,effect)+'>'+markup+gearMarker(kind,it.id)+'</button>':
   '<div class="fp-action-weapon is-unavailable"'+gearInfoAttrs(it.name,effect)+'>'+markup+'</div>')+gearInfoButton(it.name,effect)+'</div>';
 }).join(""):'<p class="fp-muted">Nenhuma arma ou proteção equipada.</p>';
 syncGearSelections();
}
// SRD v0.71 — protótipo manual. Não converte dano automaticamente em sangue ou cura.
function renderHemomancy(){
 const panel=$("hemomancy-panel");
 if(!panel)return;
 const available=ownsSkill("sangue")||ownsSkill("transfusao-sanguinaria");
 const marks=state.hemomancy?.spilled??0;
 for(const count of document.querySelectorAll("[data-blood-count]"))count.textContent=String(marks);
 for(const b of panel.querySelectorAll('[data-action="hemo-adjust"]'))b.disabled=!!state.pending||editMode||(Number(b.dataset.delta)<0?marks<=0:marks>=1998);
 for(const b of document.querySelectorAll(".fp-blood-activate")){
  b.disabled=editMode||!canRegisterBloodTransfusion();
  b.title=editMode||state.pending?"Finalize a edição ou rolagem.":marks<3?"Exige 3 marcas de sangue inimigo.":state.courage<1?"Exige 1 Coragem.":state.life<=0?"Exige Vida acima de zero.":state.life>=maxLife()?"Vida já está no máximo.":"Registrar Transfusão: −1 Coragem, −3 marcas, +1 Vida.";
 }
 const details=$("hemo-details");if(details){details.hidden=!available;if(!available&&details.open)details.close();}
 panel.hidden=!available;
 if(panel.hidden)return;
 const h=state.hemomancy||{spilled:0,selfBleeding:false,usedThisTurn:false};
 $("hemo-spilled").textContent=String(h.spilled);
 const spend=$("hemo-spend-spilled");
 if(spend)spend.disabled=h.spilled<1||!!state.pending;
 const record=$("hemo-record-damage");
 if(record)record.disabled=!!state.pending;
 $("hemo-self-status").textContent=h.selfBleeding?"Sangrando":"Sem Sangramento";
 $("hemo-self-status").setAttribute("aria-pressed",String(h.selfBleeding));
 const kinds={magic:"Amplificação de magia", "direct-life":"Magia contra Vida sem armadura", keep:"Manter dado",step:"Elevar dado"};
 $("hemo-boost-status").textContent=h.usedThisTurn?
  "Usado neste turno: "+(kinds[h.boostKind]||"amplificação")+" · "+(h.boostPayment==="life"?"−1 Vida":"−3 Sangue inimigo"):
  "Disponível · 1 ativação por turno";
 const lifePay=$("hemo-amplify-life"),bloodPay=$("hemo-amplify-blood");
 if(lifePay)lifePay.disabled=!ownsSkill("sangue")||h.usedThisTurn||state.life<1||!!state.pending;
 if(bloodPay)bloodPay.disabled=!ownsSkill("sangue")||h.usedThisTurn||h.spilled<3||!!state.pending;
 $("hemo-transfusion-potential").textContent=String(Math.min(Math.floor(h.spilled/3),state.courage,Math.max(0,maxLife()-state.life)));
 const transfusion=$("hemo-transfusion-record");
 transfusion.disabled=editMode||!canRegisterBloodTransfusion();
 const transfusionSection=transfusion.closest(".fp-hemo-transfusion");if(transfusionSection)transfusionSection.hidden=!ownsSkill("transfusao-sanguinaria");
 const amplification=panel.querySelector(".fp-hemo-actions");if(amplification)amplification.hidden=!ownsSkill("sangue");
 transfusion.title=racialOrigin(state)!=="lucker_sangue"?"Exclusiva de Lucker de Sangue; outras origens não podem utilizar Transfusão Sanguinária.":!ownsSkill("transfusao-sanguinaria")?
  "Exige Transfusão Sanguinária.":
  h.spilled<3?"Exige 3 marcas de sangue inimigo disponíveis.":state.courage<1?"Exige 1 Coragem.":"Registrar conjuração já resolvida com o Narrador.";
 $("hemo-transfusion-state").textContent=racialOrigin(state)!=="lucker_sangue"?"Transfusão Sanguinária é exclusiva dos Luckers de Sangue, não disponível para esta origem.":ownsSkill("transfusao-sanguinaria")?
  "1 Coragem + 3 marcas por 1 Vida. Registro após resolver a conjuração com o Narrador.":
  "Concessão racial gratuita; procedimento complementar permanece em revisão.";
}
function geneLayout(mapId,detailId){
 return '<div class="fp-gene-layout fp-gene-creator-layout">'+
  '<div class="fp-gene-canvas-shell">'+
  '<div class="fp-gene-canvas" id="'+mapId+'" role="region" aria-label="Codex Genético reorganizado: fontes com dados, graus e botões de ajuste"></div>'+
  '<aside class="fp-gene-detail fp-gene-float-detail" id="'+detailId+'" aria-label="Detalhes da fonte ou Perícia" aria-live="polite" hidden></aside>'+
  '</div></div>';
}
function genePreviewState(){
 if(!geneDraft.size&&!genePendingSkills.size)return state;
 const s={...state,attributes:{...state.attributes},knowledges:{...state.knowledges},practices:{...state.practices},
  skills:[...state.skills,...genePendingSkills]};
 for(const [id,grade] of geneDraft){
  const [group,key]=id.split(":");
  if(SOURCE_PROPS[group]&&GROUPS[group].some(([k])=>k===key))s[SOURCE_PROPS[group]][key]=grade;
 }
 return s;
}
function geneCanAdjust(){
 return !state.pending&&(viewMode==="builder"&&!state.creationLocked||viewMode==="sheet"&&sheetPage==="genetic");
}
function genePendingCount(){return geneDraft.size+genePendingSkills.size;}
function geneBudgetPanel(){
 const xp=xpCosts(genePreviewState()),actual=xpCosts();
 return '<div class="fp-gene-dashboard" id="gene-build-budget" aria-label="XP do Codex Genético">'+
  '<div><small>XP ATUAL</small><strong>'+Math.max(0,xp.total+xp.free)+' XP</strong><span>Orçamento compartilhado</span></div>'+
  '<div class="is-primary"><small>XP DISPONÍVEL</small><strong>'+xp.free+' XP</strong><span>Após os ajustes previstos</span></div>'+
  '<div><small>XP GASTO</small><strong>'+xp.total+' XP</strong><span>'+(xp.total-actual.total>=0?'+':'')+(xp.total-actual.total)+' XP nesta evolução</span></div>'+
  '</div>';
}
function geneActionsPanel(){
 const count=genePendingCount(),preview=genePreviewState();
 const costs=xpCosts(preview);
 const valid=costs.free>=0&&!dependentsValid(preview)&&(state.creationLocked||wizardAdvanced||hasStarterSources(preview));
 return '<div class="fp-gene-bottom-actions"><button type="button" data-action="gene-reset"'+(count?'':' disabled')+'>Descartar ajustes</button>'+
  '<button type="button" class="fp-primary-btn" data-action="gene-confirm"'+(count&&valid?'':' disabled')+'>'+
  (count?'Confirmar evolução · '+count+' alteração'+(count===1?'':'ões'):'Confirmar evolução')+'</button>'+
  '<small>'+(count?'Prévia pendente: '+count+' alteração'+(count===1?'':'ões')+'. Nada foi debitado ainda.':
   'Ajuste graus usando os botões + e − dos nós; confirme para efetivar.')+'</small></div>';
}
function geneStageGrade(id,delta){
 if(!geneCanAdjust()){toast("Ajustes indisponíveis enquanto houver rolagem pendente.");return;}
 const [group,key]=id.split(":");
 if(!SOURCE_PROPS[group]||!GROUPS[group].some(([k])=>k===key)||![-1,1].includes(delta))return;
 const source=SOURCE_PROPS[group],preview=genePreviewState(),old=preview[source][key]||0,next=clamp(old+delta,0,6);
 if(next===old)return;
 if(next<1&&isRacialGradeOne(group,key,preview)){toast("Grau 1 é concedido pela origem e não pode ser removido.");return;}
 const baseGrade=state[source][key]||0;
 if(state.creationLocked&&next<baseGrade&&!editMode){toast("Graus adquiridos após a criação não podem ser reembolsados livremente.");return;}
 const candidate={...preview,[source]:{...preview[source],[key]:next}};
 if(xpCosts(candidate).free<0){toast("XP insuficiente para este grau.");return;}
 if(next<old){
  const problem=dependentsValid(candidate);
  if(problem){toast("Não é possível reduzir: "+problem);return;}
 }
 if(next===baseGrade)geneDraft.delete(id);else geneDraft.set(id,next);
 geneRefresh();
}
// Requisitos explícitos transcritos das verificações de skillReq(), SEM dedução
// a partir das linhas temáticas do grafo. Cada sublista é uma alternativa válida.
// a=Atributo, k=Conhecimento, p=Prática, s=Perícia.
const GENE_AUTO_REQUIREMENTS={
 "magus":[["s:mestre","p:armas_conjuracao:6","a:inteligencia:6","a:destreza:6","a:vigor:6","p:artesao:6"]],
 "saque-rapido":[["a:agilidade:2","a:destreza:1","p:armas_conjuracao:2"]],
 "manejo-perfeito":WEIGHT_SKILL_IDS.flatMap(w=>MELEE_MASTERY_IDS.map(m=>["p:armas_conjuracao:3","a:destreza:2","s:disciplina-avancada","s:"+w,"s:"+m])),
 "maos-leves":[["p:furtividade:3","p:armas_conjuracao:3","k:protecao:2"]],
 "pericia-armadilha":[["p:artesao:1","p:armas_conjuracao:1","k:engenharia:1","a:destreza:1","a:inteligencia:1","k:protecao:2","p:furtividade:1"]],
 "golpe-furtivo":[["p:armas_conjuracao:2","p:furtividade:2"]],
 "bioetica":[["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:vento","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:agua","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:terra","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:fogo","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:sagrado","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:trevas","s:domar-criatura-media"],["k:alquimia:3","a:inteligencia:3","a:destreza:3","s:sangue","s:criar-item-foco-magia","s:veneno","s:domar-criatura-media"]],
 "pesquisa-avancada-pocoes":[["k:alquimia:3","s:improviso","p:artesao:3","a:destreza:2"]],
 "corpo-fechado":[["a:vigor:4","s:artista-marcial"]],
 "invocar-esfera-espiritual":[["s:criar-item-foco-magia","s:disciplina-avancada","a:destreza:4","a:inteligencia:3","a:vigor:3"]],
 "passo-etereo":[["s:invocar-esfera-espiritual"]],
 "absorver-esferas":[["s:invocar-esfera-espiritual"]],
 "disparo-esferas-espirituais":[["s:invocar-esfera-espiritual"]],
 "dilema":[["a:vigor:4","s:artista-marcial"]],
 "impacto-psiquico":[["s:criar-item-foco-magia","s:artista-marcial"]],
 "invocacao-elemental":[["s:criar-item-foco-magia","s:domar-criatura-pequena"]],
 "domar-criatura-pequena":[["a:influencia:2","a:inteligencia:1"]],
 "domar-criatura-media":[["a:influencia:3","a:inteligencia:1","p:apresentacao:1","s:domar-criatura-pequena"]],
 "domar-criatura-grande":[["a:influencia:4","a:inteligencia:1","p:apresentacao:2","s:domar-criatura-pequena","s:domar-criatura-media"]],
 "pericia-druidica":[["s:criar-item-foco-magia","s:terra"]],
 "maestria-druidica":[["s:pericia-druidica","a:inteligencia:6","k:astronomia:2"]],
 "transformacao-elemental":[["s:criar-item-foco-magia","s:vento"],["s:criar-item-foco-magia","s:agua"],["s:criar-item-foco-magia","s:terra"],["s:criar-item-foco-magia","s:fogo"],["s:criar-item-foco-magia","s:sagrado"],["s:criar-item-foco-magia","s:sangue"],["s:criar-item-foco-magia","s:trevas"],["s:criar-item-foco-magia","s:veneno"]],
 "montar":[["a:influencia:2"]],
 "pericia-montaria":[["a:influencia:1","a:destreza:2"]],
 "provocacao-sofisticada":[["a:influencia:2"]],
 "armas-leves":[["p:armas_conjuracao:1"]],
 "armas-medias":[["p:armas_conjuracao:1","a:forca:1"]],
 "armas-pesadas":[["p:armas_conjuracao:2","a:forca:2"]],
 "disciplina-avancada":[["p:armas_conjuracao:3"]],
 "pugilismo":[["p:armas_conjuracao:1","a:forca:2","a:destreza:1"]],
 "artista-marcial":[["p:armas_conjuracao:2","a:destreza:2","p:atletismo:1","s:pugilismo"]],
 "golpe-baixo":[["a:destreza:2","a:forca:1","a:agilidade:1"]],
 "furtividade":[["p:furtividade:2","a:destreza:2","a:agilidade:1"]],
 "furtividade-avancada":[["p:furtividade:3","s:furtividade"]],
 "medicina-avancada":[["k:medicina:3"]],
 "protecao-avancada":[["k:protecao:3"]],
 "astronomia-avancada":[["k:astronomia:3"]],
 "alquimia-avancada":[["k:alquimia:3"]],
 "engenharia-avancada":[["k:engenharia:3"]],
 "erudicao-avancada":[["k:erudicao:3"]],
 "atletismo-avancado":[["p:atletismo:3"]],
 "artesao-avancado":[["p:artesao:3"]],
 "maestria-martelos":[["a:forca:3","a:destreza:1","a:vigor:1"]],
  "maestria-punhos":[["a:forca:1","a:agilidade:1","a:destreza:1","a:vigor:1"]],
  "maestria-adagas":[["a:agilidade:2","a:destreza:2"]],
  "maestria-machados":[["a:forca:2","a:destreza:1"]],
  "maestria-cajados":[["a:destreza:2"]],
  "maestria-chicotes":[["a:destreza:3","a:agilidade:1"]],
 "maestria-arcos":[["a:destreza:4","a:forca:2","s:armas-longo-alcance"]],
 "maestria-bestas":[["a:forca:1","a:destreza:2","s:armas-longo-alcance"]],
 "maestria-longo-alcance":[["a:inteligencia:1","a:destreza:2","a:agilidade:1","s:armas-longo-alcance"]],
 "maestria-hastes":[["a:forca:2","a:agilidade:1","a:destreza:1"]],
 "maestria-espadas":[["a:forca:2","a:destreza:2"]],
 "ferreiro":[["p:artesao:1","a:forca:1","a:destreza:1","a:inteligencia:1","s:artesao-avancado"]],
 "ferreiro-elemental":[["a:inteligencia:2","a:destreza:2","s:ferreiro","s:improviso","s:criar-item-foco-magia","s:encantar-com-elemento"]],
 "resistencia-a-fogo":[["a:vigor:2","s:ferreiro-elemental","s:fogo"]],
 "encantar-com-elemento":[["s:criar-item-foco-magia","s:vento"],["s:criar-item-foco-magia","s:agua"],["s:criar-item-foco-magia","s:terra"],["s:criar-item-foco-magia","s:fogo"],["s:criar-item-foco-magia","s:sagrado"],["s:criar-item-foco-magia","s:sangue"],["s:criar-item-foco-magia","s:trevas"],["s:criar-item-foco-magia","s:veneno"]],
 "apresentacao-avancada":[["p:apresentacao:3"]],
 "coleta-avancada":[["p:coleta:3"]],
 "criar-item-foco-magia":[["p:armas_conjuracao:1","a:inteligencia:1"]],
 "escudo-arcano":[["a:inteligencia:2","a:vigor:1","s:criar-item-foco-magia"]],
 "conjuracao-equilibrada":[["p:armas_conjuracao:2","a:inteligencia:2","a:destreza:2","s:criar-item-foco-magia"]],
 "improviso":[["p:armas_conjuracao:1","a:inteligencia:1","a:destreza:1"]],
 "fogo":[["p:armas_conjuracao:1","a:inteligencia:1"]],
 "agua":[["p:armas_conjuracao:1","a:inteligencia:1"]],
 "vento":[["p:armas_conjuracao:1","a:inteligencia:1"]],
 "terra":[["p:armas_conjuracao:1","a:inteligencia:1"]],
 "sagrado":[["p:armas_conjuracao:2","a:inteligencia:2"]],
 "sangue":[["p:armas_conjuracao:2","a:inteligencia:2"]],
 "trevas":[["p:armas_conjuracao:2","a:inteligencia:2"]],
 "veneno":[["p:armas_conjuracao:2","a:inteligencia:2","k:alquimia:2","k:medicina:2"]],
 "criar-veneno":[["p:artesao:1","a:inteligencia:2","k:alquimia:2","k:medicina:2"]],
 "criar-antidoto":[["p:artesao:1","a:inteligencia:2","k:alquimia:2","k:medicina:2","s:criar-veneno"]],
 "armas-longo-alcance":[["p:armas_conjuracao:1","a:destreza:2"]],
 "armas-fogo":[["p:armas_conjuracao:2","a:destreza:2","k:engenharia:1"]],
 "armas-fogo-pesadas":[["p:armas_conjuracao:3","k:engenharia:3","s:disciplina-avancada","a:destreza:4","a:forca:2"]],
  "olhos-de-aguia":[["a:destreza:3","p:armas_conjuracao:3","s:armas-longo-alcance"],["a:destreza:3","p:armas_conjuracao:3","s:armas-fogo"]],
 "sacrificio-heroico":[["a:vigor:4"]],
 "escudo-refletor":[["s:maestria-escudos"]],
 "sentido-elemental":[["a:inteligencia:3","s:improviso"]],
 "cancelar-magia":[["s:criar-item-foco-magia","s:improviso","a:inteligencia:4","a:agilidade:4","a:destreza:4"]],
 "mudanca-elemental":[["s:transformacao-elemental","a:destreza:4","a:inteligencia:4"]],
 "desencantar":[["s:cancelar-magia"]],
 "espelho-magico":[["s:cancelar-magia"]],
 "maestria-escudos":[["a:destreza:2","a:vigor:2","a:forca:1","k:protecao:1"]],
 "escudo-bumerangue":[["a:destreza:2","a:forca:3","s:maestria-arremesso-armas","s:maestria-escudos"]],
 "maestria-arremesso-armas":[
  ["a:forca:2","a:destreza:2","p:atletismo:1","s:armas-leves"],
  ["a:forca:2","a:destreza:2","p:atletismo:1","s:armas-medias"],
  ["a:forca:2","a:destreza:2","p:atletismo:1","s:armas-pesadas"]],
 "golpe-fulminante":[
  ...["armas-leves","armas-medias","armas-pesadas","pugilismo"].map(id=>
   ["p:armas_conjuracao:2","a:forca:2","s:"+id])],
 "espalhar-golpe":[["p:armas_conjuracao:2","a:destreza:1","a:agilidade:1"]],
 "disparo-elemental":[["s:encantar-com-elemento","s:criar-item-foco-magia","s:olhos-de-aguia"]],
 "disparo-fulminante":[
  ...["armas-longo-alcance","maestria-arremesso-armas"].map(id=>
   ["p:armas_conjuracao:2","a:destreza:2","a:forca:1","s:"+id])],
 "disparo-multiplo":[
  ...["armas-longo-alcance","maestria-arremesso-armas"].map(id=>
   ["p:armas_conjuracao:2","a:destreza:2","a:agilidade:2","s:"+id])],
 "disparo-violento":[
  ...["armas-longo-alcance","maestria-arremesso-armas"].flatMap(id=>[
   ["p:armas_conjuracao:2","a:destreza:2","a:forca:2","s:"+id],
   ["p:armas_conjuracao:2","a:destreza:2","a:forca:1","p:atletismo:1","s:"+id]])],
 "maestria-manejo-duplo":[
  ...["armas-leves","armas-medias","armas-pesadas","maestria-arremesso-armas","armas-fogo","armas-longo-alcance","criar-item-foco-magia"].map(id=>
   ["a:destreza:4","a:agilidade:1","s:disciplina-avancada","s:"+id])],
 "mestre":[
  ...["vento","sangue","agua","fogo","terra","veneno","sagrado","trevas"].map(id=>
   ["p:armas_conjuracao:3","a:inteligencia:3","a:destreza:3","s:criar-item-foco-magia","s:improviso","s:"+id])]
};
// Alternativas de compra por peso; preservar os requisitos de atributo existentes.
for(const id of MELEE_MASTERY_IDS){if(GENE_AUTO_REQUIREMENTS[id])GENE_AUTO_REQUIREMENTS[id]=GENE_AUTO_REQUIREMENTS[id].flatMap(row=>WEIGHT_SKILL_IDS.map(w=>[...row,"s:"+w]));}
function geneCandidateCopy(s){
 return {...s,attributes:{...s.attributes},knowledges:{...s.knowledges},
  practices:{...s.practices},skills:[...s.skills]};
}
// Retorna a evolução inteira só se os requisitos REAIS forem satisfeitos
// e todos os custos (inclusive Perícias intermediárias) couberem no orçamento.
function geneAutoPlan(id,base=genePreviewState()){
 const catalog=new Map(SKILLS.map(row=>[row[0],row]));
 const addSkill=(skillId,current,stack)=>{
  const row=catalog.get(skillId);
  if(ownsSkill(skillId,current))return current;
  if(!row||HIDDEN_CATALOG_SKILLS.has(skillId)||!Number.isInteger(skillXpCost(skillId,row[3],current))||
    skillXpCost(skillId,row[3],current)<0||stack.includes(skillId))return null;
  const alternatives=GENE_AUTO_REQUIREMENTS[skillId]||
   (skillReq(skillId,current)?[]:[[]]);
  let best=null;
  for(const required of alternatives){
   let draft=geneCandidateCopy(current);
   let valid=true;
   // Primeiro todos os graus de fontes: permite calcular cada Perícia intermediária corretamente.
   for(const token of required){
    const [type,key,level]=token.split(":");
    if(type==="s")continue;
    const group={a:"attr",k:"know",p:"practice"}[type],field=SOURCE_PROPS[group];
    const grade=Number(level);
    if(!field||!GROUPS[group].some(([name])=>name===key)||
      !Number.isInteger(grade)||grade<0||grade>6){valid=false;break;}
    draft[field][key]=Math.max(draft[field][key]||0,grade);
   }
   if(!valid||xpCosts(draft).free<0)continue;
   for(const token of required){
    if(!token.startsWith("s:"))continue;
    const linked=addSkill(token.slice(2),draft,[...stack,skillId]);
    if(!linked){valid=false;break;}
    draft=linked;
   }
   if(!valid||skillReq(skillId,draft))continue;
   draft.skills.push(skillId);
   if(xpCosts(draft).free<0||dependentsValid(draft))continue;
   if(!best||xpCosts(draft).total<xpCosts(best).total)best=draft;
  }
  return best;
 };
 const completed=addSkill(id,base,[]);
 if(!completed||xpCosts(completed).free<0||dependentsValid(completed))return null;
 return {state:completed,cost:xpCosts(completed).total-xpCosts(base).total};
}
function geneAutoBuy(id){
 if(!geneCanAdjust())return;
 const base=genePreviewState(),plan=geneAutoPlan(id,base);
 if(!plan||plan.cost<0){toast("Não há XP suficiente para todos os requisitos desta Perícia.");return;}
 const row=SKILLS.find(([sid])=>sid===id);
 const levels=[];
 for(const group of ["attr","know","practice"]){
  const field=SOURCE_PROPS[group];
  for(const [key,name] of GROUPS[group]){
   const from=Number(base[field][key]||0),to=Number(plan.state[field][key]||0);
   if(to>from)levels.push(name+" "+from+" → "+to);
  }
 }
 const newSkills=plan.state.skills.filter(sid=>!ownsSkill(sid,base))
  .map(sid=>SKILLS.find(([key])=>key===sid)?.[1]||sid);
 const before=xpCosts(base).free,after=xpCosts(plan.state).free;
 const summary="Comprar "+row[1]+" e todos os requisitos por "+plan.cost+" XP?\n\n"+
  (levels.length?"Graus:\n• "+levels.join("\n• ")+"\n\n":"")+
  (newSkills.length?"Perícias:\n• "+newSkills.join("\n• ")+"\n\n":"")+
  "Saldo: "+before+" XP → "+after+" XP.\n"+(genePendingCount()?"Os ajustes anteriores também serão confirmados.":"");
 if(!confirm(summary))return;
 // A compra completa é atômica: não grava nem debita um requisito isolado.
 for(const group of ["attr","know","practice"]){
  const field=SOURCE_PROPS[group];
  for(const [key] of GROUPS[group]){
   const grade=Number(plan.state[field][key]||0);
   if(grade===Number(state[field][key]||0))geneDraft.delete(group+":"+key);
   else geneDraft.set(group+":"+key,grade);
  }
 }
 for(const sid of plan.state.skills)if(!ownsSkill(sid))genePendingSkills.add(sid);
 geneCommit();
}
function geneStageSkill(id){
 if(!geneCanAdjust())return;
 const row=SKILLS.find(([sid])=>sid===id&&!HIDDEN_CATALOG_SKILLS.has(sid));
 if(!row||ownsSkill(id))return;
 if(genePendingSkills.has(id)){
  genePendingSkills.delete(id);geneRefresh();return;
 }
 const preview=genePreviewState(),cost=skillXpCost(id,row[3],preview);
 if(!Number.isInteger(cost)||skillReq(id,preview)||xpCosts(preview).free<cost){
  toast("Esta Perícia ainda não reúne os requisitos ou o XP necessário.");return;
 }
 genePendingSkills.add(id);geneRefresh();
}
function geneDiscard(){
 geneDraft.clear();genePendingSkills.clear();geneRefresh();
}
function geneCommit(){
 if(!geneCanAdjust()||!genePendingCount())return;
 const preview=genePreviewState(),xp=xpCosts(preview),problem=dependentsValid(preview);
 if(xp.free<0||problem||(!state.creationLocked&&!wizardAdvanced&&!hasStarterSources(preview))){
  toast(problem||"A criação exige Atributo 1 e Conhecimento ou Prática 1, sem exceder o XP.");return;
 }
 state.attributes={...preview.attributes};
 state.knowledges={...preview.knowledges};
 state.practices={...preview.practices};
 state.skills=[...preview.skills];
 geneDraft.clear();genePendingSkills.clear();
 for(const item of state.items)if(item.equipped&&item.type==="armadura"&&!canEquipArmor(state,item))item.equipped=false;
 renderAfterGenePurchase();save();toast("Evolução confirmada. Saldo de XP: "+xp.free+".");
}
function geneRefresh(){
 renderGenetic();
 const budget=$("gene-build-budget"),buttons=$("gene-build-actions");
 if(budget)budget.outerHTML=geneBudgetPanel();
 if(buttons)buttons.outerHTML='<div id="gene-build-actions">'+geneActionsPanel()+'</div>';
 const sheetBudget=$("gene-sheet-budget"),sheetActions=$("gene-sheet-actions");
 if(sheetBudget)sheetBudget.innerHTML=geneBudgetPanel().replace('id="gene-build-budget"','id="gene-sheet-budget-content"');
 if(sheetActions)sheetActions.innerHTML=geneActionsPanel();
}
function sourceGeneInfo(id,s=state){
 const [group,key]=String(id).split(":");
 if(!GROUPS[group])return null;
 const row=GROUPS[group].find(([k])=>k===key);
 if(!row)return null;
 const grade=Number(state[SOURCE_PROPS[group]][key]||0);
 const previewGrade=Number(s[SOURCE_PROPS[group]][key]||0);
 const costTable=racialCostTable(group,key,s);
 const next=previewGrade<6?costTable[previewGrade+1]-costTable[previewGrade]:null;
 const cumulative=costTable[previewGrade],nextTotal=next===null?null:costTable[previewGrade+1];
 const canRaise=next!==null&&xpCosts(s).free>=next&&!state.pending;
 const racialG1=isRacialGradeOne(group,key,s),xpBand=racialXpBand(group,key,s);
 return {id,group,key,type:group,name:row[1],grade,previewGrade,next,cumulative,nextTotal,canRaise,minGrade:racialG1?1:0,xpBand,xpLabel:racialXpLabel(xpBand),
  dice:dataDice(group,previewGrade).map(n=>"d"+n),
  state:previewGrade>0?"owned":canRaise?"available":"locked",
  label:(racialG1?"Origem: Grau 1 gratuito · ":"")+(next===null?"Grau máximo":"Próximo avanço: "+next+" XP")};
}
function geneSkillStatus([id,,,baseCost],s=state){
 const cost=skillXpCost(id,baseCost,s);
 if(ownsSkill(id,s))return"owned";
 if(!Number.isInteger(cost)||xpCosts(s).free<cost||state.pending)return"locked";
 if(!skillReq(id,s))return"available";
 // Roxo somente se o pacote completo de fontes + Perícias estiver disponível no XP.
 return geneAutoPlan(id,s)?"potential":"locked";
}
function geneVerbeteHTML(sid){
 const row=SKILLS.find(([key])=>key===sid&&!HIDDEN_CATALOG_SKILLS.has(key));
 if(!row)return "";
 const name=row[1];
 const slug=SKILL_PERMALINKS[sid];
 const verbete=slug?'<a class="fp-gene-verbete" href="../pericias/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener noreferrer" aria-label="Abrir verbete completo de '+esc(name)+' em nova aba">Ler verbete completo ↗</a>':"";
 return verbete;
}
function geneDetailHTML(id,s=state){
 if(id==="perseveranca-humana"){
  const human=racialOrigin(s)==="humano";
  return '<span class="fp-gene-detail-status is-'+(human?"owned":"locked")+'">'+(human?"Concedida pela origem":"Exclusiva de Humanos")+'</span><h4 class="fp-gene-detail-heading">'+codexIcon("status-coragem")+'<span>Perseverança Humana</span></h4><p>Você pode rolar novamente um teste uma vez por descanso longo.</p><dl><dt>Origem</dt><dd>Humano</dd><dt>Custo de aquisição</dt><dd>0 XP · benefício de origem</dd></dl>'+(human?'<p>'+(state.perseverancaUsed?"Já utilizada neste descanso.":"Disponível neste descanso.")+' Controle o uso no painel da linhagem.</p>':"");
 }
 const src=sourceGeneInfo(id,s);
 if(src){
  const dice=src.dice.join(" + "),editable=geneCanAdjust(),canReduce=src.previewGrade>(src.minGrade||0)&&
   (!state.creationLocked||editMode||src.previewGrade>src.grade)&&!state.pending;
  return '<span class="fp-gene-detail-status is-'+src.state+'">'+(src.previewGrade?"Desenvolvido":"Potencial")+'</span>'+
   '<h4>'+esc(src.name)+'</h4><p>'+({attr:"Atributo central.",know:"Conhecimento estudado.",practice:"Prática treinada."}[src.group])+'</p>'+
   racialXpMarker(src.group,src.key,s)+
   '<dl><dt>Grau / Dados</dt><dd>G'+src.previewGrade+' · '+esc(dice)+(src.minGrade?' · Grau 1 da origem (0 XP)':'')+'</dd>'+
   '<dt>XP acumulado neste grau</dt><dd>'+src.cumulative+' XP</dd>'+
    '<dt>Próximo grau</dt><dd>'+esc(src.next===null?"Máximo":"+"+src.next+" XP (total acumulado "+src.nextTotal+" XP)")+'</dd>'+
   '<dt>XP disponível</dt><dd>'+xpCosts(s).free+' XP</dd></dl>'+
   '<div class="fp-gene-grade-actions">'+
   '<button type="button" data-action="'+(editable?"gene-grade":"grade")+'" data-group="'+src.group+'" data-key="'+src.key+'" data-delta="-1"'+(canReduce?'':' disabled')+'>− Grau</button>'+
   '<button type="button" class="fp-primary-btn" data-action="'+(editable?"gene-grade":"grade")+'" data-group="'+src.group+'" data-key="'+src.key+'" data-delta="1"'+(src.canRaise?'':' disabled')+'>'+
   '+ Grau · '+(src.next===null?"máximo":"+"+src.next+" XP")+'</button></div>';
 }
 const skill=SKILLS.find(([sid])=>sid===id&&!HIDDEN_CATALOG_SKILLS.has(sid));
 if(!skill)return '<p>Selecione um nó para consultar seus graus e requisitos.</p>';
 const [sid,baseName,baseDetail,baseCost]=skill,cost=skillXpCost(sid,baseCost,s),owned=ownsSkill(sid),racial=racialGrants(state).includes(sid),staged=genePendingSkills.has(sid);
 const name=baseName;
 const detail=baseDetail;
 const status=geneSkillStatus(skill,s),reason=skillReq(sid,s);
 const packagePlan=status==="potential"?geneAutoPlan(sid,s):null;
 const playerGuide=playerSkillGuide(sid);
 const presentation=window.CODEX_SKILL_PRESENTATION?.byId[sid];
 const playerGuideHTML=playerGuide?
  '<p class="fp-gene-player-intro">'+esc(playerGuide.intro)+'</p>'+
  '<h5 class="fp-gene-player-subtitle">Benefícios</h5>'+
  '<ul class="fp-gene-player-benefits">'+playerGuide.benefits.map(benefit=>'<li>'+skillRuneHTML(benefit)+'</li>').join("")+'</ul>'+
  (playerGuide.table?'<div class="fp-gene-table-wrap"><table class="fp-gene-guide-table"><thead><tr>'+playerGuide.table.headers.map(v=>'<th scope="col">'+esc(v)+'</th>').join("")+'</tr></thead><tbody>'+playerGuide.table.rows.map(row=>'<tr>'+row.map(v=>'<td>'+(/^Nv\. [1-6]$/.test(v)?'<span class="codex-inline-rune">'+codexIcon("magia-grau-"+v.slice(-1),"codex-inline-level")+esc(v)+'</span>':esc(v))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':"")+
  (playerGuide.note?'<p class="fp-gene-player-note">'+skillRuneHTML(playerGuide.note)+'</p>':"")+
  (playerGuide.synergies?.length?'<h5 class="fp-gene-player-subtitle">Sinergias</h5><ul class="fp-gene-player-benefits">'+playerGuide.synergies.map(([slug,title,effect])=>'<li><a href="../pericias/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener noreferrer"><strong>'+esc(title)+'</strong></a> — '+skillRuneHTML(effect)+'</li>').join("")+'</ul>':"")+
  (playerGuide.related?.length?'<p class="fp-gene-player-note"><strong>Perícias relacionadas:</strong> '+playerGuide.related.map(([slug,title])=>'<a href="../pericias/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>').join(" · ")+'</p>':"")+
  (playerGuide.mechanics?.length?'<p class="fp-gene-player-note"><strong>Mecânicas relacionadas:</strong> '+playerGuide.mechanics.map(([slug,label])=>'<a href="../mecanicas/'+encodeURIComponent(slug)+'.html" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>').join(" · ")+'</p>':""):
  '<p>'+esc(sid==="pericia-druidica"?CARD_BRIEFS[sid]:detail)+'</p>';
 const skillButton=owned&&racial?'<button type="button" disabled>Concedida pela origem · 0 XP</button>':owned?
  '<button type="button" data-action="respec-skill" data-id="'+esc(sid)+'"'+(state.pending?' disabled':'')+'>Devolver '+(Number.isInteger(cost)?cost:"?")+' XP · testar build</button>':
  status==="potential"&&packagePlan&&geneCanAdjust()?
  '<button type="button" class="fp-primary-btn fp-gene-auto-buy" data-action="gene-auto-buy" data-id="'+esc(sid)+'">'+
   'Comprar Perícia + requisitos · '+packagePlan.cost+' XP</button>'+
   '<p class="fp-gene-auto-note">Compra conjunta: os graus e Perícias exigidos serão adquiridos automaticamente após confirmar o custo.</p>':
  geneCanAdjust()?'<button type="button" class="fp-primary-btn" data-action="gene-skill" data-id="'+esc(sid)+'"'+(owned||status!=="available"&&!staged?' disabled':'')+'>'+
   (owned?"Adquirida ✓":staged?"Remover da evolução":"Adicionar à evolução · "+cost+" XP")+'</button>':
   '<button type="button" class="fp-primary-btn" data-action="skill" data-id="'+esc(sid)+'"'+(owned||status!=="available"?' disabled':'')+'>'+
   (owned?"Adquirida ✓":status==="available"?"Comprar · "+cost+" XP":"Indisponível")+'</button>';
 return '<span class="fp-gene-detail-status is-'+status+'">'+(owned?"Adquirida":staged?"A confirmar":status==="available"?"Disponível":status==="potential"?"Pacote completo de XP disponível · requisitos pendentes":"Bloqueada")+'</span>'+
  '<h4 class="fp-gene-detail-heading">'+codexSkillIcon(sid)+'<span>'+esc(name)+'</span></h4><div class="fp-gene-purchase-top">'+skillButton+'</div>'+
  '<dl class="fp-gene-skill-meta"><div class="fp-gene-meta-wide"><dt>Requisitos</dt><dd>'+esc(CARD_REQUIREMENTS[sid]||reason||"Consulte o verbete")+'</dd></div>'+
  '<div><dt>Custo da Perícia</dt><dd>'+esc(racial?"0 XP · Origem":Number.isInteger(cost)?cost+" XP":"Pendente")+'</dd></div>'+
  (presentation||playerGuide?.type?'<div><dt>Tipo</dt><dd>'+esc(presentation?.type||playerGuide.type)+'</dd></div>':"")+
  '<div class="fp-gene-meta-wide"><dt>Custo de ativação</dt><dd>'+skillRuneHTML(presentation?.cost||CARD_ACTIVATIONS[sid]||"Conforme verbete")+'</dd></div>'+
  (packagePlan?'<div class="fp-gene-meta-wide"><dt>Custo de tudo que falta</dt><dd>'+packagePlan.cost+' XP</dd></div>':"")+'</dl>'+playerGuideHTML;
}
const geneInspectorPositions=new Map();
function positionGeneInspector(el){
 const parent=el.parentElement;if(!parent||el.hidden||!el.offsetWidth)return;
 const pos=geneInspectorPositions.get(el.id)??{left:parent.clientWidth-el.offsetWidth-10,top:10};
 el.style.left=Math.max(4,Math.min(pos.left,parent.clientWidth-el.offsetWidth-4))+"px";
 el.style.top=Math.max(4,Math.min(pos.top,parent.clientHeight-el.offsetHeight-4))+"px";
}
function bindGeneInspector(el){
 const handle=el.querySelector(".fp-gene-float-top");if(!handle)return;
 handle.addEventListener("pointerdown",event=>{
  if(event.button!==0||event.target.closest("button"))return;
  const rect=el.getBoundingClientRect(),bounds=el.parentElement.getBoundingClientRect();
  const left=rect.left-bounds.left,top=rect.top-bounds.top,x=event.clientX,y=event.clientY;
  handle.setPointerCapture(event.pointerId);event.preventDefault();
  handle.onpointermove=e=>{if(e.pointerId!==event.pointerId)return;geneInspectorPositions.set(el.id,{left:left+e.clientX-x,top:top+e.clientY-y});positionGeneInspector(el);};
  const finish=()=>{handle.onpointermove=null;handle.onpointerup=null;handle.onpointercancel=null;handle.onlostpointercapture=null;};
  handle.onpointerup=finish;handle.onpointercancel=finish;handle.onlostpointercapture=finish;
 });
}
function renderAfterGenePurchase(){
 const activeMap=(viewMode==="builder"&&wizardStep===3&&wizardMode==="genetic")?"gene-builder-map":viewMode==="sheet"&&sheetPage==="genetic"?"gene-map":null;
 if(!activeMap){render();return;}
 const detailId=activeMap==="gene-map"?"gene-detail":"gene-builder-detail",map=$(activeMap),detail=$(detailId);
 const camera=window.CodexGeneGraph?.captureCamera(map),scroll={x:window.scrollX,y:window.scrollY},bodyScroll=detail?.querySelector(".fp-gene-inspector-body")?.scrollTop??0;
 render();
 window.CodexGeneGraph?.restoreCamera($(activeMap),camera);
 const body=$(detailId)?.querySelector(".fp-gene-inspector-body");if(body)body.scrollTop=bodyScroll;
 window.scrollTo({left:scroll.x,top:scroll.y,behavior:"instant"});
}
function renderGenetic(){
 const preview=genePreviewState();
 if(!geneSelected)geneSelected="attr:forca";
 const nodes=[
  ...A.map(([k])=>({type:"attr",...sourceGeneInfo("attr:"+k,preview)})),
  ...K.map(([k])=>({type:"know",...sourceGeneInfo("know:"+k,preview)})),
  ...P.map(([k])=>({type:"practice",...sourceGeneInfo("practice:"+k,preview)})),
  {type:"skill",id:"perseveranca-humana",name:"Perseverança Humana",state:racialOrigin(preview)==="humano"?"owned":"locked",label:"Benefício exclusivo de Humanos · 0 XP"},
  ...SKILLS.filter(([id])=>!HIDDEN_CATALOG_SKILLS.has(id)).map(row=>({
   type:"skill",id:row[0],name:row[1],state:geneSkillStatus(row,preview),
   label:ownsSkill(row[0],preview)?"Adquirida":skillReq(row[0],preview)||"Requisitos e XP"
  }))
 ];
 const choose=id=>{geneSelected=id;geneInspectorOpen=true;renderGenetic();};
 for(const mapId of ["gene-map","gene-builder-map"]){
  const map=$(mapId);
  if(!map||map.isConnected===false)continue;
  if(mapId==="gene-builder-map"&&!(viewMode==="builder"&&wizardStep===3&&wizardMode==="genetic"))continue;
  window.CodexGeneGraph?.render(map,{skills:nodes,branches:SKILL_BRANCHES,affinity:SKILL_AFFINITY,
   selected:geneSelected,filter:mapId==="gene-builder-map"?"all":geneFilter,query:geneSearch,
   showFuture:geneShowFuture,edit:geneCanAdjust(),onSelect:choose,
   onAdjust:geneStageGrade});
 }
 for(const id of ["gene-detail","gene-builder-detail"]){
  const el=$(id);
  if(el&&el.isConnected!==false){
   el.hidden=!geneInspectorOpen;
   const oldBody=el.querySelector(".fp-gene-inspector-body");
   const scroll=el.dataset.geneSelected===geneSelected?(oldBody?.scrollTop||0):0;
   const verbete=geneVerbeteHTML(geneSelected);
   el.style.removeProperty("top");
   el.innerHTML=geneInspectorOpen?'<div class="fp-gene-float-top"><strong>DETALHES DO CODEX</strong>'+
    '<button type="button" data-action="gene-close-detail" aria-label="Fechar detalhes">×</button></div>'+
    '<div class="fp-gene-inspector-body" tabindex="0" aria-label="Conteúdo dos detalhes">'+geneDetailHTML(geneSelected,preview)+'</div>'+
    (verbete?'<div class="fp-gene-inspector-footer">'+verbete+'</div>':""):"";
   el.dataset.geneSelected=geneSelected;
   const body=el.querySelector(".fp-gene-inspector-body");
   if(body)body.scrollTop=scroll;
   if(geneInspectorOpen){positionGeneInspector(el);bindGeneInspector(el);}
  }
 }
 const sheetBudget=$("gene-sheet-budget"),sheetActions=$("gene-sheet-actions");
 if(sheetBudget)sheetBudget.innerHTML=geneBudgetPanel().replace('id="gene-build-budget"','id="gene-sheet-budget-content"');
 if(sheetActions)sheetActions.innerHTML=geneActionsPanel();
 const list=$("gene-list");
 if(list){list.hidden=!geneListOpen;
  if(geneListOpen)list.innerHTML=geneListOwned?ownedSkillRows(SKILLS.filter(([id])=>ownsSkill(id)&&!HIDDEN_CATALOG_SKILLS.has(id))):SKILLS.filter(row=>!HIDDEN_CATALOG_SKILLS.has(row[0])).map(row=>skillCompactCard(row,false)).join("");
   $("gene-owned-toggle")?.setAttribute("aria-pressed",String(geneListOpen&&geneListOwned));
   $("gene-list-toggle")?.setAttribute("aria-pressed",String(geneListOpen&&!geneListOwned));
 }
}
function openSheetPage(page,focusSkill="",openMarket=false){
 if(openMarket)page=NPC_MODE?"inventory":"market";
 if(!["play","spells","skills","evolution","genetic","inventory","lore","notes","market"].includes(page)||viewMode!=="sheet"||NPC_MODE&&page==="market")return;
 const openEvolution=!NPC_MODE&&page==="evolution";
 if(openEvolution)page="genetic";
 if(!NPC_MODE&&editMode&&page!=="genetic"&&genePendingCount()){toast("Confirme ou descarte os ajustes de evolução antes de sair da revisão de graus.");return;}
 sheetPage=page;
 if(page==="inventory")inventoryPane=NPC_MODE&&openMarket?"shop":"bag";
 if(focusSkill){geneSelected=focusSkill;geneInspectorOpen=true;geneListOpen=false;}
 if(editMode&&(NPC_MODE?page!=="evolution":page!=="genetic"))editMode=false;
 render();
 if(page==="genetic")renderGenetic();
 if(openEvolution){const panel=$("rpg-gene-evolution");panel.open=true;panel.scrollIntoView?.({behavior:"smooth",block:"nearest"});}
 else $("sheet-navigation")?.scrollIntoView?.({behavior:"instant",block:"nearest"});
}
function prepareElementSkill(id){
 // Domínio Mágico habilita a conjuração; Perícia elemental habilita o elemento.
 if(!magicKnownElements().some(([key])=>key===id))return;
 prepareMagic(id);
}

function render(){renderPlayerSheets();renderRacePanel();renderVitals();renderSmallCompanion();renderXP();renderRespecSkills();renderDiceLegend();renderSources();renderComposer();renderSkills();renderInventory();renderTrade();renderOwnedPanel();renderHemomancy();renderGenetic();renderWizard();applySheetPage();soundUI();}

/* Etapas guiadas: Codex Genético padrão e listas opcionais compartilham o mesmo XP e ficha. */
function wizardPersist(){
 try{localStorage.setItem(WIZARD_KEY,JSON.stringify(wizardSnapshot()));}
 catch(e){console.warn("Codex: etapa não persistida",e);}
 if(!NPC_MODE&&activePlayerSheetId)save();
}
function wizardSequence(){return wizardAdvanced?[0,3,2,4]:[0,1,2,3,4];}
function wizardAdjacent(delta){const steps=wizardSequence();return steps[steps.indexOf(wizardStep)+delta]??wizardStep;}
function wizardSelectStep(next){
 if(viewMode!=="builder"||state.creationLocked||!wizardSequence().includes(next)||(!wizardAdvanced&&next>wizardReached+1))return;
 if(wizardStep===3&&next!==3&&genePendingCount()){toast("Confirme ou descarte os ajustes de XP antes de sair do mapa.");return;}
 if(next>0&&state.pendingMixedRace){toast("Escolha a herança racial e a evolução antes de continuar.");return;}
 if(next>0&&!state.name.trim()){
  toast("Escolha um nome para o Aprendiz antes de continuar.");$("wizard-content").querySelector?.('[data-wizard-field="name"]')?.focus?.();return;
 }
 if(wizardStep===1&&next===2){
  // A etapa 03 também pode ser aberta pelo indicador superior quando as escolhas estão prontas.
  if(wizardStarterPhase==="confirm"&&wizardStarterAttribute&&wizardStarterTraining){
   wizardConfirmStarterPicks();return;
  }
  // Ao voltar a uma criação já confirmada, não exigir que o jogador refaça as duas compras.
  const [chosenGroup,chosenId]=wizardStarterTraining.split(":");
  const alreadyConfirmed=!!wizardStarterAttribute&&
   Number(state.attributes[wizardStarterAttribute]||0)>=1&&
   !!SOURCE_PROPS[chosenGroup]&&Number(state[SOURCE_PROPS[chosenGroup]][chosenId]||0)>=1;
  if(wizardReached>=2&&alreadyConfirmed){
   wizardStep=2;wizardPersist();renderWizard();
   $("builder-root").scrollIntoView?.({behavior:"smooth",block:"start"});return;
  }
  toast("Escolha um Atributo principal e um Conhecimento ou Prática. Confirme as duas opções para abrir a compra de equipamentos.");
  return;
 }
 if(!wizardAdvanced&&next>=3&&!hasStarterSources()){
  toast("Compre pelo menos um Atributo e um Conhecimento ou Prática no grau 1 antes da revisão.");return;
 }
 wizardStep=next;wizardReached=Math.max(wizardReached,wizardStep);wizardPersist();renderWizard();
 $("builder-root").scrollIntoView?.({behavior:"smooth",block:"start"});
}
// Escolher o modo antes de criar/reiniciar evita alterar o rascunho ao cancelar.
function openCreationMode(intent){
 const dialog=$("creation-mode-dialog");
 if(dialog.open)return;
 dialog.dataset.intent=intent;
 const reset=intent==="reset";
 $("creation-mode-title").textContent=reset?"Reiniciar ficha":"Criar personagem";
 $("creation-mode-warning").hidden=!reset;
 dialog.showModal();
}
function resetCurrentSheet(wizard={}){
 state=defaultState();resetPlayerView(wizard);wizardPersist();syncFields();render();save();
 toast("Ficha atual reiniciada. As demais fichas foram preservadas.");
}
function confirmCreationMode(advanced){
 const dialog=$("creation-mode-dialog");
 if(!dialog.open)return;
 const intent=dialog.dataset.intent;
 if(!["new","reset"].includes(intent))return;
 const wizard={version:6,advanced:!!advanced,step:0,reached:0};
 dialog.close();
 if(intent==="new"){
  if(!createPlayerSheet(defaultState(),wizard))return;
 }else resetCurrentSheet(wizard);
 $("wizard-content").querySelector('[data-wizard-field="name"]')?.focus({preventScroll:true});
 $("builder-root").scrollIntoView?.({block:"start"});
}
function chooseCreationMode(advanced){
 if(viewMode!=="builder"||state.creationLocked||state.pending||wizardStep!==0)return;
 wizardAdvanced=!!advanced;if(wizardAdvanced){wizardStarterPurchased="";wizardStarterAttribute="";wizardStarterTraining="";wizardStarterPhase="attr";}wizardPersist();renderWizard();
}
function wizardStarterSelect(group,id){
 if(wizardStep!==1||viewMode!=="builder"||state.creationLocked||state.pending)return;
 if(group==="attr"){
  if(!A.some(([k])=>k===id))return;
  const previous=wizardStarterPurchased,oldChoice=wizardStarterAttribute;
  // O primeiro clique compra G1, mas trocar a opção de "Começar com"
  // não pode acumular compras feitas exclusivamente por esse botão.
  const candidate=structuredClone(state);
  if(oldChoice!==id&&previous===oldChoice&&(candidate.attributes[previous]||0)===1&&
     !isRacialGradeOne("attr",previous,candidate)){
   candidate.attributes[previous]=0;
   const invalid=dependentsValid(candidate);
   if(invalid){toast("Esta compra já é requisito de outra Perícia: "+invalid);return;}
  }
  const first=(candidate.attributes[id]||0)<1;
  if(first)candidate.attributes[id]=1;
  const cost=xpCosts(candidate).free;
  if(cost<0){toast("XP insuficiente para iniciar com esse Atributo.");return;}
  state.attributes=candidate.attributes;
  wizardStarterPurchased=first&&!isRacialGradeOne("attr",id)?id:oldChoice===id?previous:"";
  wizardStarterAttribute=id;wizardStarterPhase="training";geneSelected="attr:"+id;
 }else if(group==="know"||group==="practice"){
  if(!GROUPS[group].some(([k])=>k===id)||!wizardStarterAttribute)return;
  wizardStarterTraining=group+":"+id;wizardStarterPhase="confirm";
 }else return;
 wizardPersist();render();save();
 $("builder-root").scrollIntoView?.({behavior:"smooth",block:"start"});
}
function wizardStarterBack(){
 if(wizardStarterPhase==="confirm")wizardStarterPhase="training";
 else if(wizardStarterPhase==="training")wizardStarterPhase="attr";
 else {wizardSelectStep(0);return;}
 wizardPersist();renderWizard();
 $("builder-root").scrollIntoView?.({behavior:"smooth",block:"start"});
}
function wizardConfirmStarterPicks(){
 const attr=wizardStarterAttribute,[group,id]=wizardStarterTraining.split(":");
 if(!A.some(([k])=>k===attr)||!["know","practice"].includes(group)||!GROUPS[group].some(([k])=>k===id)){
  toast("Confirme um Atributo e um Conhecimento ou Prática.");return;
 }
 if(state.pending||state.creationLocked)return;
 const attrCost=(state.attributes[attr]||0)>=1?0:xpStepCost("attr",attr,1);
 const trainingCost=(state[SOURCE_PROPS[group]][id]||0)>=1?0:xpStepCost(group,id,1);
 if(xpCosts().free<attrCost+trainingCost){
  toast("XP insuficiente para as duas compras. Ajuste outras compras antes de continuar.");return;
 }
 // Compras dos graus mínimos em uma operação, sem bônus de 'atributo principal'.
 if((state.attributes[attr]||0)<1)state.attributes[attr]=1;
 if((state[SOURCE_PROPS[group]][id]||0)<1)state[SOURCE_PROPS[group]][id]=1;
 wizardCategory="attr";wizardTab="attr";wizardMode="genetic";
 wizardStep=2;wizardReached=Math.max(wizardReached,2);
 wizardPersist();save();render();
 toast("Compras iniciais confirmadas: "+(attrCost+trainingCost)+" XP. O restante é livre.");
 $("builder-root").scrollIntoView?.({behavior:"smooth",block:"start"});
}
function wizardFinalize(){
 if(viewMode!=="builder"||state.pending||state.creationLocked)return;
 if(genePendingCount()){toast("Confirme ou descarte os ajustes do Codex Genético antes de concluir.");wizardStep=3;renderWizard();return;}
 if(!state.name.trim()){toast("O personagem precisa de um nome.");wizardStep=0;renderWizard();return;}
 if(!hasStarterSources()){toast("Desenvolva um Atributo e um Conhecimento ou Prática.");wizardStep=3;renderWizard();return;}
  if(!raceChoicesComplete()){toast("Escolha a herança racial ou a essência corporal antes de concluir.");wizardStep=0;renderWizard();return;}
 const invalidBuild=dependentsValid(state);if(invalidBuild){toast("Revise os requisitos das Perícias registradas: "+invalidBuild);return;}
 const xp=xpCosts();
 if(xp.free<0){toast("O investimento ultrapassa "+initialXP()+" XP.");return;}
 if(!confirm("Concluir a criação usando "+xp.total+" dos "+initialXP()+" XP? "+xp.free+" XP restante ficará disponível para progressão."))return;
 const residual=lockCreation();if(residual===null)return;
 viewMode="sheet";sheetPage="play";wizardStep=4;wizardReached=4;wizardPersist();
 syncFields();render();save();toast("Aprendiz criado! XP livre: "+residual+".");
 window.scrollTo?.({top:0,behavior:"smooth"});
}
function wizardDice(group,id,grade){
 return dataDice(group,grade).map(n=>'<span class="fp-die-badge fp-die-d'+n+'">'+dieIcon(n)+'<b>d'+n+'</b></span>').join("");
}
function wizardSource(group,item){
 const [id,name]=item,g=state[SOURCE_PROPS[group]][id]||0;
 const next=xpStepCost(group,id,1),raised=g<6&&canAfford(group,next);
 const lower=g>0&&!state.creationLocked&&!state.pending&&!(g===1&&isRacialGradeOne(group,id));
 const band=racialXpBand(group,id);
 return '<article class="fp-wiz-source'+(band==="normal"?"":" is-xp-"+band)+'" data-source-group="'+group+'">'+
  '<div class="fp-wiz-source-title"><strong>'+esc(name)+'</strong><span>GRAU '+g+'</span></div>'+
  racialXpMarker(group,id)+
  '<div class="fp-wiz-source-dice">'+wizardDice(group,id,g)+'</div>'+
  '<div class="fp-wiz-source-actions">'+
  '<span class="fp-wiz-cost">'+(g>=6?'Grau máximo':'Próximo avanço: '+next+' XP')+'</span>'+
  '<div class="fp-wiz-stepper"><button data-action="grade" data-group="'+group+'" data-key="'+id+'" data-delta="-1" type="button" aria-label="Reduzir grau de '+esc(name)+'"'+(lower?'':' disabled')+'>−</button><b>'+g+'</b><button data-action="grade" data-group="'+group+'" data-key="'+id+'" data-delta="1" type="button" aria-label="Comprar grau de '+esc(name)+'"'+(raised?'':' disabled')+'>+</button></div>'+
  '</div></article>';
}
function wizardSkillCardsMarkup(){
 const items=filteredSkills();
 return items.length?items.map(item=>skillCompactCard(item,true)).join(""):'<div class="fp-skill-empty">Nenhuma Perícia corresponde aos filtros.</div>';
}
function wizardSkills(){
 return skillFilterControls()+
  '<div id="wizard-skill-cards" class="fp-wiz-skills">'+wizardSkillCardsMarkup()+'</div>';
}

function wizardStarterOption(group,[id,name]){
 const isAttr=group==="attr",key=isAttr?id:group+":"+id;
 const info=isAttr?WIZARD_ATTRIBUTE_GUIDE[id]:WIZARD_TRAINING_GUIDE[key];
 const grade=Number(state[SOURCE_PROPS[group]][id]||0);
 const selected=isAttr?wizardStarterAttribute===id:wizardStarterTraining===key;
 const cost=grade>=1?0:racialCostTable(group,id,state)[1];
 const dice=isAttr?"G0: 1d4 · G1: 1d6":"G0: 1d6 · G1: 1d10";
 const band=racialXpBand(group,id);
 return '<button type="button" class="fp-wiz-focus-card'+(selected?' is-active':'')+(band==="normal"?"":" is-xp-"+band)+'" data-action="'+(isAttr?'wizard-starter-attr':'wizard-starter-training')+'" data-group="'+group+'" data-key="'+id+'" aria-pressed="'+selected+'">'+
  '<span class="fp-wiz-focus-top"><strong>'+esc(name)+'</strong><small>'+(selected?'Escolhido':'Escolher')+'</small></span>'+
  racialXpMarker(group,id)+
  '<span class="fp-wiz-focus-role">'+esc(info[0])+'</span>'+
  '<span class="fp-wiz-focus-description">'+esc(info[1])+'</span>'+
  '<span class="fp-wiz-focus-example">'+esc(info[2])+'</span>'+
  '<span class="fp-wiz-focus-bottom"><span>'+dice+'</span><b>'+(grade>=1?'Grau '+grade+' já comprado':cost?cost+' XP · grau 1':'0 XP · grau 1')+'</b></span></button>';
}
function wizardStarterCards(){
 const [group,id]=wizardStarterTraining.split(":");
 const attr=A.find(([k])=>k===wizardStarterAttribute);
 const training=GROUPS[group]?.find(([k])=>k===id);
 const attrCost=wizardStarterAttribute&&(state.attributes[wizardStarterAttribute]||0)<1?racialCostTable("attr",wizardStarterAttribute,state)[1]:0;
 const trainingCost=training&&(state[SOURCE_PROPS[group]][id]||0)<1?racialCostTable(group,id,state)[1]:0;
 const phases='<div class="fp-wiz-mini-progress" aria-label="Progresso da escolha inicial">'+
  '<span class="'+(wizardStarterPhase==="attr"?'is-current':'is-complete')+'">1 · Atributo</span>'+
  '<span class="'+(wizardStarterPhase==="training"?'is-current':wizardStarterPhase==="confirm"?'is-complete':'')+'">2 · Conhecimento ou Prática</span>'+
  '<span class="'+(wizardStarterPhase==="confirm"?'is-current':'')+'">3 · Confirmar</span></div>';
 if(wizardStarterPhase==="attr")return '<div class="fp-wiz-copy"><span class="fp-kicker">ETAPA 02 · PRIMEIRA ESCOLHA</span>'+
  '<h3>Escolha um Atributo principal.</h3><p>Veja os seis Atributos, suas funções e exemplos. Selecione aquele com que deseja iniciar. <strong>“Principal” não cria bônus, classe ou restrição:</strong> será só sua primeira compra.</p></div>'+
  phases+'<div class="fp-wiz-focus-grid">'+A.map(x=>wizardStarterOption("attr",x)).join("")+'</div>'+
  '<div class="fp-wiz-reminder"><strong>Atributos</strong><p>Grau 0: 1d4; grau 1: 1d6. “Começar com” compra o Grau 1 imediatamente pelo custo racial. Atributos favorecidos podem ser adquiridos no Grau 1 por 0 XP, sem concessão automática. Outras compras são feitas no Codex Genético.</p></div>'+ (racialExtraG1().length?'<div class="fp-wiz-reminder"><b>Graus 1 adicionais na ficha</b><p>Há Atributos em G1 fora do par gratuito da raça. Podem ser compras manuais ou resíduos de outra origem.</p><button type="button" class="fp-secondary" data-action="wizard-racial-repair">Revisar graus extras</button></div>':'');
 if(wizardStarterPhase==="training")return '<div class="fp-wiz-copy"><span class="fp-kicker">ETAPA 02 · SEGUNDA ESCOLHA</span>'+
  '<h3>Escolha um Conhecimento ou uma Prática.</h3><p>Seu Atributo inicial é <strong>'+esc(attr?.[1]||"não selecionado")+'</strong>. Agora selecione <strong>um</strong> Conhecimento ou <strong>uma</strong> Prática. Conhecimento representa estudo; Prática representa treinamento. Não é preciso escolher os dois.</p></div>'+
  phases+
  '<section class="fp-wiz-focus-section" data-source-group="know"><div class="fp-wiz-focus-heading"><h4>Conhecimentos</h4><p>Estudar, investigar e compreender.</p></div><div class="fp-wiz-focus-grid">'+K.map(x=>wizardStarterOption("know",x)).join("")+'</div></section>'+
  '<section class="fp-wiz-focus-section" data-source-group="practice"><div class="fp-wiz-focus-heading"><h4>Práticas</h4><p>Treinar, executar e aperfeiçoar.</p></div><div class="fp-wiz-focus-grid">'+P.map(x=>wizardStarterOption("practice",x)).join("")+'</div></section>'+
  '<div class="fp-wiz-reminder"><strong>Conhecimentos e Práticas</strong><p>Grau 0: 1d6; grau 1: 1d10 por 2 XP. As outras fontes continuarão disponíveis depois, sem reserva por categoria.</p></div>';
 return '<div class="fp-wiz-copy"><span class="fp-kicker">ETAPA 02 · CONFIRMAR COMPRAS</span>'+
  '<h3>Confirme as escolhas iniciais.</h3><p>Ao confirmar, as duas fontes terão pelo menos grau 1. Depois você poderá investir livremente em qualquer categoria, inclusive Perícias.</p></div>'+
  phases+'<div class="fp-wiz-focus-confirm">'+
  '<section data-source-group="attr"><small>ATRIBUTO PRINCIPAL</small><strong>'+esc(attr?.[1]||"Não selecionado")+'</strong><span>Grau 1 · '+attrCost+' XP</span><button type="button" data-action="wizard-starter-edit" data-phase="attr">Alterar Atributo</button></section>'+
  '<section data-source-group="'+group+'"><small>CONHECIMENTO OU PRÁTICA</small><strong>'+esc(training?.[1]||"Não selecionado")+'</strong><span>Grau 1 · '+trainingCost+' XP</span><button type="button" data-action="wizard-starter-edit" data-phase="training">Alterar escolha</button></section></div>'+
  '<div class="fp-wiz-starter-total"><span>XP para confirmar: <strong>'+(attrCost+trainingCost)+'</strong></span><span>Saldo livre após confirmar: <strong>'+(xpCosts().free-attrCost-trainingCost)+' XP</strong></span></div>'+
  '<div class="fp-wiz-reminder"><strong>A escolha “principal” é orientativa</strong><p>Não há bônus oculto. Ao clicar em “Começar com”, o Atributo escolhido é comprado imediatamente. Se voltar, as compras feitas permanecem na ficha e o custo de uma nova fonte será informado.</p></div>';
}
function wizardBuild(){
 const attrOK=A.some(([k])=>(state.attributes[k]||0)>=1);
 const trainingOK=K.some(([k])=>(state.knowledges[k]||0)>=1)||P.some(([k])=>(state.practices[k]||0)>=1);
 const switcher='<div class="fp-wiz-view-switch" role="group" aria-label="Visualização da criação">'+
  '<button type="button" data-action="wizard-mode" data-mode="genetic" class="'+(wizardMode==="genetic"?'is-active':'')+'" aria-pressed="'+(wizardMode==="genetic")+'">Codex Genético · principal</button>'+
  '<button type="button" data-action="wizard-mode" data-mode="list" class="'+(wizardMode==="list"?'is-active':'')+'" aria-pressed="'+(wizardMode==="list")+'">Listas · alternativa</button></div>';
 const status='<div class="fp-wiz-starter-status" aria-label="Compras mínimas">'+
  '<span class="'+(attrOK?'is-ready':'')+'">'+(attrOK?'✓':'○')+' Atributo grau 1</span>'+
  '<span class="'+(trainingOK?'is-ready':'')+'">'+(trainingOK?'✓':'○')+' Conhecimento ou Prática grau 1</span>'+
  '<span class="fp-wiz-starter-xp">Saldo <strong>'+xpCosts().free+'</strong> / '+initialXP()+' XP (total experimental)</span></div>';
 const confirmedHint='<div class="fp-wiz-creation-confirmed" role="status"><strong>Distribuição livre de XP</strong><span>'+(wizardAdvanced?"Distribua os XP livremente. A formação mínima será conferida na conclusão.":"As escolhas iniciais já estão registradas. Desenvolva outros graus e Perícias pelo mapa ou use as listas opcionais.")+'</span></div>';
 if(wizardMode==="genetic")return confirmedHint+switcher+status+
  '<div class="fp-gene-legend"><span class="owned">● Adquirido</span><span class="available">● Requisitos completos</span><span class="potential">● Requisitos compráveis com XP</span><span class="locked">● Futuro (opcional)</span></div>'+
  racialXpLegend()+
  '<div class="fp-gene-stage" data-gene-fullscreen-host>'+geneBudgetPanel()+
  geneLayout("gene-builder-map","gene-builder-detail")+
  '<div id="gene-build-actions">'+geneActionsPanel()+'</div></div>'+
  '<p class="fp-wiz-reminder">As ligações são afinidades, não bônus ou pré-requisitos automáticos. Alterações só entram na ficha após confirmar a evolução.</p>';
 const tabs=[["attr","Atributos"],["know","Conhecimentos"],["practice","Práticas"],["skills","Perícias"]];
 const current=tabs.some(([id])=>id===wizardTab)?wizardTab:"attr";
 const bar='<div class="fp-wiz-category-tabs" role="group" aria-label="Categoria de investimento">'+
  tabs.map(([id,name])=>'<button type="button" data-action="wizard-tab" data-group="'+id+'" class="'+(current===id?'is-active':'')+'" aria-pressed="'+(current===id)+'">'+name+'</button>').join("")+'</div>';
 let body;
 if(current==="skills")body='<p class="fp-wiz-tab-help">Perícias especializam o personagem e exigem seus requisitos. Todas as compras usam o mesmo XP.</p>'+wizardSkills();
 else{
  const c=WIZARD_CATEGORIES.find(x=>x.id===current);
  body='<div class="fp-wiz-tab-help" data-source-group="'+current+'"><strong>'+c.title+'</strong> · '+c.description+'<span>'+c.dice+' · '+c.cost+'</span></div>'+
   '<div class="fp-wiz-source-grid">'+GROUPS[current].map(item=>wizardSource(current,item)).join("")+'</div>';
 }
 return confirmedHint+switcher+status+bar+body+
  '<p class="fp-wiz-reminder">Compre graus usando + e −. Você pode alternar entre categorias ou abrir o Codex Genético a qualquer momento, sem reiniciar a ficha.</p>';
}
function martialReviewMarkup(){
 const review=window.CODEX_MARTIAL_REVIEW,play=window.CODEX_MARTIAL_PLAYTEST;if(!review)return "";
 const title='<details class="fp-wiz-vt-section" id="martial-review-catalog"><summary><strong>Equipamentos marciais · consulta de playtest</strong></summary>';
 if(play)return title+'<p>Perfis experimentais para resolução manual; os novos modelos aparecem no Mercador conforme o Grau; os disparos e lotes experimentais continuam manuais. Valores recuperados e experimentais são distinguidos no <a href="../livro.html#perfis-marciais-playtest" target="_blank" rel="noopener">Livro do Jogador</a>.</p>'+play.models.map(m=>'<p><strong>'+esc(m.n)+'</strong> · G'+m.g+' · '+esc(m.w)+' · '+m.r+' m · '+m.c+'d'+m.d+' · '+m.t+'T · '+m.vt+' VT</p>').join("")+'<p><strong>Funda:</strong> G1 · Leve · 1 mão · d6 · 16 m · 3 VT; conjunto inicial experimental 10 VT.</p><p><a href="../livro.html#perfis-marciais-playtest" target="_blank" rel="noopener">Munições, compatibilidade, recipientes, recarga e procedimentos</a> · <a href="../livro.html#bancada-marcial" target="_blank" rel="noopener">Comparação da reserva de dados</a></p></details>';
 return title+'<p>Registros incompletos não estão disponíveis para compra automática. <a href="../livro.html#catalogo-marcial-revisao" target="_blank" rel="noopener">Consulte o Livro do Jogador</a>.</p>'+review.models.map(it=>'<p><strong>'+esc(it.name)+'</strong> · G'+it.grade+' · '+esc(it.missing)+'</p>').join("")+'</details>';
}
// Interface comercial compartilhada pela criação e pela ficha. Classificação apenas visual.
const merchantDefaults=()=>({section:"pacotes",family:"all",weight:"all",selected:"",query:"",affordable:false,packElement:"Fogo",openPack:false,ammo:{},distance:1});
let merchantView=merchantDefaults();
const MERCHANT_SECTIONS=[
 ["pacotes","Pacotes de Aprendiz","status-inventario"],["armas","Arsenal","arma-espada"],["armaduras","Armaduras","armadura-leve"],["escudos","Escudos","armadura-escudo"],["municao","Munições e acessórios","arma-arco"],["arcana","Pedras Elementais","magia-foco"],["sobrevivencia","Sobrevivência","status-inventario"],["oficios","Ofícios e ferramentas","categoria-artesao"],["instrumentos","Instrumentos","categoria-apresentacao"],["servicos","Serviços e viagens","categoria-influencia"],["patrimonio","Patrimônio e montarias","categoria-cavalaria"]
];
const MERCHANT_GROUPS={
 armas:[["espadas","Espadas"],["adagas","Adagas e facas"],["martelos","Martelos e maças"],["machados","Machados"],["hastes","Lanças e hastes"],["cajados","Cajados e bastões"],["arcos","Arcos"],["bestas","Bestas"],["fogo","Armas de fogo"],["arremesso","Arremesso"],["punhos","Luvas e punhos"],["chicotes","Chicotes"],["distancia","Outras de longo alcance"],["outros","Outras armas"]],
 municao:[["arco-curto","Arco Curto"],["arco-longo","Arco Longo"],["besta-1m","Bestas de uma mão"],["besta-2m","Bestas de duas mãos e Pesada"],["zarabatana","Zarabatana"],["fogo","Armas de fogo"],["funda","Fundas"]],
 servicos:[["contratacao","Contratação e hospedagem"],["viagem","Transporte"],["aluguel","Aluguel"]],
 sobrevivencia:[["descanso","Descanso"],["alimentacao","Alimentação"],["exploracao","Exploração"]]
};
const merchantText=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function merchantLocation(it){
 const n=merchantText(it.name),k=it.kind;
 if(it.externalPurchase)return [it.externalPurchase==="patrimonio"?"patrimonio":"servicos",it.serviceGroup||"all"];
 if(it.elementalStone)return ["arcana","all"];
 if(k==="focus")return null;
 if(k==="armor")return ["armaduras","all"];
 if(k==="shield")return ["escudos","all"];
 if(k==="ammunition"||k==="container"||k==="accessory")return ["municao",it.ammoFamily||"fogo"];
 if(k==="instrument")return ["instrumentos","all"];
 if(k==="weapon"||k==="firearm"){
  const f=k==="firearm"?"fogo":/chicote/.test(n)?"chicotes":/arco/.test(n)?"arcos":/besta/.test(n)?"bestas":/zarabatana|funda/.test(n)?"distancia":/shuriken/.test(n)?"arremesso":equipmentFamily(it);
  return ["armas",f==="armas-outros"?"outros":f];
 }
 if(k==="kit"||k==="adventurer"){
  const g=/saco de dormir|tenda|cobertor|acampamento/.test(n)?"descanso":/cantil|racao|cozinha/.test(n)?"alimentacao":/mochila|bolsa|frasco|tocha|lampiao|pederneira|corda|gancho|escalada|explorador|caca|cartografia|papel|pergaminho|tinta|escrita/.test(n)?"exploracao":"";
  return g?["sobrevivencia",g]:["oficios","all"];
 }
 return ["oficios","all"];
}
function merchantStoneRow(element,s=state,size=1){
 if(![1,2,3].includes(size))return null;
 const category=["leve","medio","pesado"][size-1],suffix=[""," Média"," Pesada"][size-1];
 if(element==="Trevas")return {name:"Item Obscuro"+[""," Médio"," Pesado"][size-1],kind:"focus",elementalStone:true,element:"trevas",category,grade:1,load:size,priceVT:20*size,properties:[],status:"EXPERIMENTAL",description:"Fonte de Trevas. 20 VT na versão Leve; valores proporcionais por peso em playtest. "+size+" Carga(s), "+size+" Mana Elemental. Não concede Perícia."};
 const row=STONE_FOR_SALE.find(x=>x[0]===element);if(!row)return null;
 const base=s.trade.stonePrices.common??10,price=(row[1]==="rare"?3*base:base)*size;
 return {name:"Pedra Elemental de "+element+suffix,kind:"focus",elementalStone:true,element:magicElementId(element),category,grade:1,load:size,priceVT:price,properties:[],status:"EXPERIMENTAL",description:"Fonte elemental avulsa. Pode ser associada a um equipamento próprio. "+size+" Carga(s), "+size+" Mana Elemental; preço proporcional de playtest. Não concede Perícia."};
}
function manualFirearmModels(){return (window.CODEX_MARTIAL_PLAYTEST?.models||[]).filter(m=>m.n!=="Revólver");}
function manualFirearmProfile(item){return item?.firearm?manualFirearmModels().find(m=>m.n===item.catalogId||m.n===item.name)||null:null;}
function merchantFirearmRows(){
 return manualFirearmModels().map(m=>{
  const category=({"Leve":"leve","Médio":"medio","Pesado":"pesado"})[m.w];
  return {name:m.n,kind:"firearm",category,grade:m.g,hands:m.h,die:m.d,range:m.r,load:({leve:1,medio:2,pesado:3})[category],priceVT:m.vt,properties:["À Distância"],durability:{value:m.dr,max:m.dr},status:"EXPERIMENTAL",manualFirearm:true,description:"Perfil experimental do Livro do Jogador. Resolução manual de disparos, reserva, recarga, Temor fixo e travamento. "+m.note};
 });
}
function merchantGradeLimit(s=state){return s.level>=20?4:s.level>=10?3:s.level>=5?2:1;}
function merchantSoulRows(){
 return [["Leve","leve",1,10000],["Média","medio",2,20000],["Pesada","pesado",3,30000]].map(([label,category,load,priceVT])=>({name:"Pedra da Alma "+label,kind:"focus",elementalStone:true,element:"sangue",soulStone:true,category,grade:1,load,priceVT,properties:[],status:"EXPERIMENTAL",description:"Fonte compartilhada de Sangue e Psique; não recarrega naturalmente. Preço conforme SRD v0.188; capacidade 1/2/3 de referência de playtest. Indisponível no nível 1."}));
}
function merchantManualAmmoRows(){
 const play=window.CODEX_MARTIAL_PLAYTEST;if(!play)return [];
 const ammo=play.ammo.map(m=>({name:(m.n==="Granada convencional"?"Granada convencional":"Munição "+m.n)+" ("+m.lot+" un.)",kind:"ammunition",category:"muito-leve",grade:1,priceVT:m.vt,load:m.load,packSize:m.lot,manualAmmoLoad:m.load,status:"EXPERIMENTAL",description:"Playtest manual. Compatível com: "+play.models.filter(w=>w.ammo.includes(m.n)).map(w=>w.n).join(", ")+". "+m.effect}));
 const containers=play.containers.filter(m=>m.n!=="Bolsa de projéteis de Funda").map(m=>({name:m.n,kind:"container",category:"leve",grade:1,priceVT:m.vt,load:m.load,storageCapacity:m.capacity,status:"EXPERIMENTAL",description:"Controle manual. "+m.note}));
 return [...ammo,...containers];
}
function merchantFundaRows(){
 const m=window.CODEX_MARTIAL_PLAYTEST?.sling;if(!m)return [];
 return [{name:m.n,kind:"weapon",category:"leve",grade:m.g,die:m.d,hands:m.h,range:m.r,priceVT:m.vt,load:m.load,properties:["À Distância"],kitContainer:"Bolsa de projéteis de Funda",kitAmmo:"Projéteis de Funda (20 unidades)",status:"EXPERIMENTAL",description:"Funda de playtest; projéteis convencionais próprios. Kit inicial inclui bolsa e lote."},
 {name:"Bolsa de projéteis de Funda",kind:"container",category:"leve",grade:1,priceVT:window.CODEX_MARTIAL_PLAYTEST.containers.find(x=>x.n==="Bolsa de projéteis de Funda").vt,load:1,ammoRole:"container",ammoFamily:"funda",ammoLotWeight:.0125,storageCapacity:20,status:"EXPERIMENTAL",description:"Somente projéteis de Funda."},
 {name:"Projéteis de Funda (20 unidades)",kind:"ammunition",category:"muito-leve",grade:1,priceVT:m.ammoVT,load:m.ammoLoad,ammoRole:"supply",ammoFamily:"funda",ammoLotWeight:.0125,packSize:m.ammoLot,status:"EXPERIMENTAL",description:"Lote de projéteis convencionais exclusivos da Funda."}];
}
function merchantExternalRows(){
 const distance=Math.max(1,Math.min(10000,Math.floor(Number(merchantView.distance)||1)));
 const row=(name,priceVT,externalPurchase,serviceGroup,description,rate)=>({name,kind:externalPurchase==="patrimonio"?"asset":"service",externalPurchase,serviceGroup,priceVT,rate,load:0,category:"leve",grade:1,status:"DEFINIDO",description});
 return [
 row("Pernoite em estalagem",5,"servico","contratacao","Um lugar para dormir; não inclui alimentação nem recuperação automática."),
 row("Diária de serviço especializado",300,"servico","contratacao","Contratação por diária; disponibilidade conforme a mesa."),
 row("Contratação por um ano",10000,"servico","contratacao","Registro da contratação; não cria ficha de empregado."),
 row("Aluguel de cavalo",50,"servico","aluguel","Se o cavalo morrer, pagar mais 50 VT. Inadimplência: recompensa de 50 VT pela captura; resolução manual."),
 ...[["Carruagem comum",1],["Carruagem confortável",2],["Carruagem voadora",100],["Veículo voador",1000]].map(([name,rate])=>row(name,rate*distance,"servico","viagem",rate+" VT/km. Viagem resolvida pelo Narrador.",rate)),
 ...[["Cavalo",100],["Moradia simples",30000],["Animal exótico raro",30000],["Montaria voadora",30000],["Veículo",60000]].map(([name,price])=>row(name,price,"patrimonio","all","Registro patrimonial; sem Carga corporal ou concessão automática de ficha."))
 ];
}
function merchantConsultationRows(){return [{name:"Componentes orgânicos de Veneno",kind:"focus",elementalStone:true,element:"veneno",category:"leve",grade:1,load:1,priceVT:3,properties:[],status:"EXPERIMENTAL",description:"Fonte orgânica de Veneno: ervas, bolsas de peçonha ou insetos. Preço definido: 3 VT. Referência de playtest: 1 Carga e 1 Mana Elemental; quantidade física e capacidade definitiva em revisão. Não concede Perícia."},...["Baioneta","Mira","Silenciador"].map((name,i)=>({name,kind:"accessory",ammoFamily:"fogo",category:"pendente",grade:1,priceVT:[3,5,5][i],status:"PENDENTE",description:"Acessório de playtest manual. Preço candidato recuperado; Carga e automação ainda não definidas. Consulte o Livro do Jogador."}))];}
function merchantRows(s=state){return [...CATALOG.filter(it=>!it.legacy&&it.kind!=="focus"&&it.name!=="Bandoleira"),...STONE_FOR_SALE.flatMap(([el])=>[1,2,3].map(size=>merchantStoneRow(el,s,size))),...[1,2,3].map(size=>merchantStoneRow("Trevas",s,size)),...merchantSoulRows(),...merchantFirearmRows(),...merchantManualAmmoRows(),...merchantFundaRows(),...merchantExternalRows(),...merchantConsultationRows()];}
function merchantEntry(name){const canonical=["Pedra Elemental de Trevas (Item Amaldiçoado)","Pedra Elemental de Trevas","Item Amaldiçoado"].includes(name)?"Item Obscuro":name;return merchantRows().find(x=>x.name===canonical)||null;}
function merchantAvailable(it,s=state){return !!it&&it.status!=="PENDENTE"&&it.category!=="pendente"&&it.priceVT>0&&(!it.manualFirearm||it.grade<=merchantGradeLimit(s))&&(!it.soulStone||s.level>1)&&catalogPurchaseRows(it).length>0;}
function merchantResourceDraftChanged(){return !hasTradeSeal()&&!state.trade.purchases.length&&!state.trade.collected&&!state.trade.manualSpent&&tradeDraft&&RESOURCES.some(([k])=>Number(tradeDraft[k]||0)!==Number(state.trade.resources[k]||0));}
function merchantAmmoRow(it){return it?catalogPurchaseRows(it).find(x=>x.ammoRole==="supply"):null;}
function merchantAmmoMix(it){
 const row=merchantAmmoRow(it);if(!row)return null;
 const types=ammoTypesFor(row.ammoFamily),m=merchantView.ammo;
 return normalizeAmmoMix(Object.keys(m).length?m:{[types[0]]:types.length>1?10:20,...(types.length>1?{[types[1]]:10}:{})},row.ammoFamily);
}
function merchantSortPrice(a,b){
 const missing=it=>it.priceVT==null;
 return Number(missing(a))-Number(missing(b))||(missing(a)&&missing(b)?0:catalogPurchasePrice(a)-catalogPurchasePrice(b))||a.name.localeCompare(b.name,"pt-BR");
}
function merchantSearchMatches(it,query){
 const aliases=it.name==="Item Obscuro"?" Trevas Pedra Elemental Item Amaldiçoado":"";
 return !query||merchantText(it.name+aliases).includes(merchantText(query));
}
function merchantMarkup(isWizard=false){
 const v=merchantView,balance=walletValue(),purchased=state.trade.purchases.reduce((n,x)=>n+Number(x.price||0),0);
 const sections=MERCHANT_SECTIONS.filter(([id])=>id!=="pacotes"||isWizard&&!NPC_MODE&&!state.creationLocked);
 if(!sections.some(([id])=>id===v.section)){v.section="armas";v.family="all";v.selected="";v.ammo={};}
 const header='<div class="fp-merchant-header"><div><span class="fp-kicker">MERCADOR</span><h3>Equipamentos e patrimônio</h3><small>Até G'+merchantGradeLimit()+' · aquisição direta</small></div><div class="fp-merchant-balance"><span>Disponível</span><strong>'+balance+' VT</strong><small>'+purchased+' VT gastos · '+pad(loadUsed())+'/'+capacity()+' Cargas</small></div></div>';
 const tabs='<nav class="fp-merchant-categories" aria-label="Categorias do mercador">'+sections.map(([id,label,icon])=>'<button type="button" data-action="merchant-section" data-id="'+id+'" aria-pressed="'+(v.section===id)+'">'+codexIcon(icon)+'<span>'+esc(label)+'</span></button>').join("")+'</nav>';
 if(v.section==="pacotes")return '<section class="fp-merchant">'+header+tabs+starterPackMarkup()+'</section>';
 const groups=MERCHANT_GROUPS[v.section]||[],loc=it=>merchantLocation(it);
 const families=groups.length?'<nav class="fp-merchant-families" aria-label="Famílias">'+[["all","Todas"],...groups].map(([id,label])=>'<button type="button" class="fp-secondary" data-action="merchant-family" data-id="'+id+'" aria-pressed="'+(v.family===id)+'">'+esc(label)+'</button>').join("")+'</nav>':"";
 const rows=merchantRows().filter(it=>loc(it)?.[0]===v.section&&(v.family==="all"||loc(it)?.[1]===v.family||(v.section==="armas"&&v.family==="arremesso"&&/kunai|shuriken|lanca de arremesso/.test(merchantText(it.name))))&&(it.externalPurchase||v.weight==="all"||equipmentWeight(it)===v.weight)&&merchantSearchMatches(it,v.query)&&(!v.affordable||merchantAvailable(it)&&catalogPurchasePrice(it)<=balance))
 .sort(merchantSortPrice);
 const filters='<p class="fp-muted">Ordem: menor para maior preço em VT · itens sem preço ao final.</p><div class="fp-merchant-filters"><label>Buscar <input type="search" data-merchant-field="query" value="'+esc(v.query)+'" placeholder="Nome do equipamento"></label><label>Peso <select data-merchant-field="weight">'+EQUIPMENT_WEIGHT_OPTIONS.map(([id,n])=>'<option value="'+id+'"'+(v.weight===id?' selected':'')+'>'+esc(n)+'</option>').join("")+'</select></label><label class="fp-merchant-check"><input type="checkbox" data-merchant-field="affordable"'+(v.affordable?' checked':'')+'> Só acessíveis</label></div>';
 const arcane=v.section==="arcana"?'<div class="fp-merchant-note"><strong>Pedras avulsas</strong><p>Escolha a pedra; não é necessário comprar suporte. Leve/Média/Pesada: 1/2/3 Cargas e Mana Elemental; preço proporcional de playtest.</p><label>VT comum (mesa) <input type="number" min="1" max="3333" data-merchant-field="stonePrice" value="'+(state.trade.stonePrices.common??10)+'"></label><small>Sagrado: 3× o comum. Psique e Sangue: Pedra da Alma; Veneno: componentes orgânicos; Trevas: Item Obscuro (20/40/60 VT). Pedras da Alma: Leve, Média e Pesada; indisponíveis no nível 1. Componentes orgânicos de Veneno: 3 VT fixos.</small></div>':"";
 const firearmsNote=v.section==="armas"&&(v.family==="all"||v.family==="fogo")?'<div class="fp-merchant-note"><strong>Armas de fogo · playtest</strong><p>Os novos modelos usam os perfis experimentais do Livro. Compra respeita o Grau disponível; G5 permanece em consulta. Disparo, munições, recarga e efeitos destes modelos exigem resolução manual.</p><a href="../livro.html#perfis-marciais-playtest">Consultar regras de playtest</a></div>':"";
 const externalNote=v.section==="servicos"?'<div class="fp-merchant-note"><strong>Serviços e viagens</strong><p>Registre pagamentos sem acrescentar Carga. Para transporte, informe a distância.</p><label>Distância (km) <input type="number" min="1" max="10000" data-merchant-field="distance" value="'+v.distance+'"></label></div>':v.section==="patrimonio"?'<div class="fp-merchant-note">Aquisições patrimoniais são registradas no histórico de compras, sem Carga corporal ou criação automática de ficha.</div>':"";
 const selected=rows.find(x=>x.name===v.selected)||rows[0]||null;
 if(selected?.name!==v.selected){v.selected=selected?.name||"";v.ammo={};}
 const list=rows.map(it=>{
  const family=groups.find(([id])=>id===loc(it)?.[1])?.[1]||"";
  const can=merchantAvailable(it),price=catalogPurchasePrice(it);
  return '<button type="button" class="fp-merchant-item'+(!can||price>balance?' is-unavailable':'')+'" data-action="merchant-item" data-id="'+esc(it.name)+'" aria-pressed="'+(it===selected)+'">'+(codexItemIcon(it)||codexIcon(it.kind==="kit"?"categoria-artesao":it.kind==="instrument"?"categoria-apresentacao":"status-inventario"))+'<span><strong>'+esc(it.name)+'</strong><small>'+esc((v.family==="all"&&family?family+" · ":"")+(it.kitContainer?"Kit completo · "+equipmentWeightName(equipmentWeight(it)):it.kind==="container"?"Recipiente · "+equipmentDetails(it):it.kind==="ammunition"?"Reposição · "+equipmentDetails(it):it.manualFirearm?"G"+it.grade+" · Playtest manual · "+equipmentDetails(it):equipmentDetails(it)))+'</small></span><b>'+(can?price+" VT":it.soulStone?price+" VT · nível 1 bloqueado":it.manualFirearm?"G"+it.grade+" · "+price+" VT":"Em revisão")+'</b></button>';
 }).join("");
 let detail='<p class="fp-muted">Selecione um equipamento.</p>';
 if(selected){
  const can=merchantAvailable(selected),price=catalogPurchasePrice(selected),preview=can?purchaseLoadPreview(selected,price):null,ammo=merchantAmmoRow(selected),mix=merchantAmmoMix(selected);
  const kit=selected.kitContainer?'<ul class="fp-merchant-kit">'+catalogPurchaseRows(selected).map(row=>'<li><span>'+esc(row.name)+'</span><b>'+row.priceVT+' VT</b></li>').join("")+'</ul>':"";
  const ammoFields=ammo?'<fieldset class="fp-merchant-ammo"><legend>Composição do lote (20 projéteis)</legend>'+ammoTypesFor(ammo.ammoFamily).map(t=>'<label>'+esc(t)+' <input type="number" min="0" max="20" data-merchant-ammo="'+esc(t)+'" value="'+(mix[t]||0)+'"></label>').join("")+'<small>'+ammoCount(mix)+'/20 escolhidos</small></fieldset>':"";
  const disabled=!can||price>balance||merchantResourceDraftChanged()||!!(ammo&&ammoCount(mix)!==20)||!!state.pending;
  detail='<div class="fp-merchant-title">'+(codexItemIcon(selected)||codexIcon("status-inventario"))+'<div><h4>'+esc(selected.name)+'</h4><small>'+esc(equipmentDetails(selected))+'</small></div></div><p>'+esc(selected.description||"Consulte os requisitos de uso no verbete pertinente; aquisição não concede Perícia.")+'</p>'+kit+professionKitContentsMarkup(selected)+ammoFields+(preview?purchaseLoadMarkup(preview):"")+
  '<div class="fp-merchant-price"><span>Preço total</span><strong>'+(can||selected.manualFirearm||selected.soulStone?price+" VT":"Em revisão")+'</strong></div>'+(can?'<p>Saldo após compra: <b>'+(balance-price)+' VT</b></p>':selected.soulStone?'<p>Indisponível na criação de nível 1.</p>':selected.manualFirearm?'<p>'+(selected.grade===5?'G5: somente consulta; acesso não definido.':'Compra disponível a partir do Marco de Grau '+selected.grade+'.')+'</p>':'<p>Campos pendentes; compra indisponível.</p>')+
  '<button type="button" class="fp-primary-btn" data-action="merchant-buy" data-id="'+esc(selected.name)+'"'+(disabled?' disabled':'')+'>'+(!can&&(selected.manualFirearm||selected.soulStone)?'Indisponível neste nível/Grau':!can?'Em revisão':price>balance?'VT insuficiente':merchantResourceDraftChanged()?'Confirme recursos':'Adquirir')+'</button>'+
  (["weapon","firearm","shield"].includes(selected.kind)?'<button type="button" class="fp-secondary" data-action="merchant-equip" data-id="'+esc(selected.name)+'"'+(disabled?' disabled':'')+'>Adquirir e empunhar</button>':"");
 }
 const externalHistory=state.trade.purchases.filter(p=>/^(Serviço|Patrimônio): /.test(p.name)).map(p=>'<li>'+esc(p.name)+' · '+p.price+' VT</li>').join("");
 const owned=state.items.length?state.items.map(it=>'<li>'+esc(it.name)+' · '+pad(itemLoad(it))+' Carga'+(it.equipped?' · Equipado':'')+'</li>').join(""):'<li>Nenhum item adquirido.</li>';
 return '<section class="fp-merchant">'+header+tabs+families+filters+arcane+firearmsNote+externalNote+'<div class="fp-merchant-layout"><div class="fp-merchant-list" aria-label="Itens disponíveis">'+(list||'<p class="fp-muted">Nenhum item com estes filtros.</p>')+'</div><div class="fp-merchant-detail">'+detail+'</div></div><details class="fp-merchant-owned"><summary>Seus equipamentos · '+state.items.length+' registros</summary><ul>'+owned+'</ul></details>'+(externalHistory?'<details class="fp-merchant-owned"><summary>Serviços e patrimônio registrados</summary><ul>'+externalHistory+'</ul></details>':'')+'<small>Os preços propostos permanecem sujeitos à mesa. Comprar não concede requisitos de uso.</small></section>';
}
function refreshMerchant(){
 if(viewMode==="builder"&&wizardStep===2){renderWizard();return;}
 const root=$("merchant-market");if(root)root.innerHTML=merchantMarkup(false);
}

function wizardEquipment(){
 if(tradeOwner!==state){tradeOwner=state;tradeDraft={...state.trade.resources};merchantView=merchantDefaults();}
 const spent=state.trade.purchases.reduce((n,p)=>n+Number(p.price||0),0),remaining=walletValue();
  const currentPercent=loadPercent(),currentLoadStatus=currentPercent>=100?"over":"normal";
 const editable=!hasTradeSeal()&&!state.trade.purchases.length&&!state.trade.collected&&!state.trade.manualSpent;
 // Depois da primeira compra, mostrar recursos restantes, não a distribuição original.
 if(!editable)tradeDraft={...state.trade.resources};
 const sum=RESOURCES.reduce((n,[k])=>n+Number(tradeDraft[k]||0),0);
 const changed=!hasTradeSeal()&&RESOURCES.some(([k])=>Number(tradeDraft[k]||0)!==Number(state.trade.resources[k]||0));
 const resources=RESOURCES.map(([k,name])=>'<label class="fp-wiz-vt-resource"><span>'+esc(name)+'</span><input type="number" min="0" max="'+STARTING_VT+'" data-wizard-vt-draft="'+k+'" value="'+tradeDraft[k]+'"'+(editable?'':' disabled')+'><small>Grau 1 · 1 VT por unidade (playtest)</small></label>').join("");

 const owned=state.items.length?state.items.map(it=>'<div class="fp-wiz-owned-item"><span><strong>'+esc(it.name)+'</strong><small>G'+it.grade+' · '+esc(it.type)+' · '+(it.equipped?'Equipado':'No inventário')+'</small></span><button type="button" data-action="equip" data-id="'+esc(it.id)+'">'+(it.equipped?'Guardar':'Equipar')+'</button></div>').join(""):'<p>Nenhum equipamento comprado. Você pode continuar sem comprar itens.</p>';
 return '<div class="fp-wiz-copy"><span class="fp-kicker">PATRIMÔNIO INICIAL</span><h3>VT e equipamentos iniciais.</h3><p><strong>VT (Valor de Troca)</strong> é uma referência de escambo, não moeda. Patrimônio inicial: <strong>'+state.trade.initial+' VT</strong>'+(hasTradeSeal()?" no Selo de Troca único.":" em recursos legados.")+' Separado dos '+initialXP()+' XP.</p></div>'+
 '<div class="fp-wiz-vt-stats"><div><small>VT INICIAIS</small><strong>'+state.trade.initial+'</strong></div><div><small>VT DISPONÍVEIS</small><strong>'+remaining+'</strong></div><div><small>VT GASTOS</small><strong>'+spent+'</strong></div></div>'+
 (hasTradeSeal()?'<section class="fp-wiz-vt-section"><h4>Selo de Troca</h4><p>Saldo: <strong>'+state.trade.seal+' VT</strong> · 0,5 Carga fixa. Compras debitam o selo primeiro; mercadorias coletadas ficam separadas. Sem taxa na concessão inicial ou compra.</p></section>':'<section class="fp-wiz-vt-section"><h4>Distribuição inicial dos recursos</h4><p>São cinco recursos de Grau 1; a distribuição inicial sugerida é de 4 unidades para cada. Você pode alterá-la antes da primeira compra.</p><div class="fp-wiz-vt-grid">'+resources+'</div>'+
 '<div class="fp-wiz-vt-actions"><strong>'+sum+(editable?' / '+LEGACY_STARTING_VT+' VT distribuídos':' VT restantes')+'</strong>'+(editable?'<button type="button" data-action="wizard-vt-allocate"'+(sum!==LEGACY_STARTING_VT?' disabled':'')+'>Confirmar distribuição</button>':'<span>Distribuição já consolidada.</span>')+'</div></section>')+
 '<label class="fp-wiz-shop-preferred">Mercadoria preferencial após o selo <select data-wizard-trade-preferred>'+RESOURCES.map(([k,name])=>'<option value="'+k+'"'+(wizardTradePreferred===k?' selected':'')+'>'+esc(name)+'</option>').join("")+'</select></label>'+merchantMarkup(true)+
 martialReviewMarkup()+
 '<section class="fp-wiz-vt-section"><h4>Seus itens iniciais</h4>'+handPanelMarkup()+'<div class="fp-wiz-owned-list">'+owned+'</div></section>'+
 '<div class="fp-wiz-reminder"><strong>VT não é XP</strong><p>Você não precisa gastar todo o patrimônio. Itens comprados aparecem na ficha e podem ser equipados conforme as regras.</p></div>';
}
function wizardReview(){
 const x=xpCosts(),life=maxLife(),move=movement(),defense=defensePresentation();
 const sourceSummary=(group,items)=>items.filter(([k])=>(state[SOURCE_PROPS[group]][k]||0)>0)
  .map(([k,name])=>'<li>'+esc(name)+' <b>G'+state[SOURCE_PROPS[group]][k]+'</b></li>').join("")||'<li class="fp-wiz-muted">Nenhum avanço comprado</li>';
 const skillList=SKILLS.filter(([id])=>ownsSkill(id)).map(([id,name])=>'<li>'+esc(name)+(racialGrants(state).includes(id)?' <small>(origem · 0 XP)</small>':'')+'</li>').join("")||'<li class="fp-wiz-muted">Nenhuma Perícia comprada</li>';
 return '<div class="fp-wiz-copy"><span class="fp-kicker">ETAPA 05 · REVISÃO FINAL</span><h3>Este é seu Aprendiz.</h3>'+
  '<p>Confira os investimentos antes de abrir a ficha completa. Depois da confirmação, as compras realizadas deixam de ter reembolso livre.</p></div>'+
  '<div class="fp-wiz-review-hero"><div class="fp-wiz-avatar"><img src="'+esc(state.portrait||"../assets/codex-logo.svg")+'" alt=""'+(state.portrait?' class="custom"':'')+'></div>'+
  '<div><small>APRENDIZ · NÍVEL '+state.level+'</small><h4>'+esc(state.name||"Sem nome")+'</h4><p>'+esc(RACES[state.race]?.[0]||"Humano")+' · '+esc(state.concept||"Profissão por descobrir")+'</p></div></div>'+
  '<div class="fp-wiz-review-stats"><div><small>VIDA</small><b>'+life+'</b></div><div><small>'+esc(defense.label)+'</small><b>'+defense.value+'</b></div><div><small>DESLOCAMENTO</small><b>'+move+' m</b></div><div><small>XP INVESTIDO</small><b>'+x.total+'</b></div></div>'+
  '<div class="fp-wiz-review-list"><section data-source-group="attr"><h4>Atributos</h4><ul>'+sourceSummary("attr",A)+'</ul></section>'+
  '<section data-source-group="know"><h4>Conhecimentos</h4><ul>'+sourceSummary("know",K)+'</ul></section>'+
  '<section data-source-group="practice"><h4>Práticas</h4><ul>'+sourceSummary("practice",P)+'</ul></section>'+
  '<section><h4>Perícias</h4><ul>'+skillList+'</ul></section></div>'+
  '<div class="fp-wiz-reminder"><strong>'+initialXP()+' XP iniciais · orçamento compartilhado</strong>'+
  '<p>Atributos: '+x.attributes+' XP · Formação: '+x.training+' XP · Perícias: '+x.skills+' XP · saldo: '+x.free+' XP. Ao menos um Atributo e um Conhecimento ou Prática precisam alcançar Grau 1.</p></div>'+
  '<div class="fp-wiz-reminder"><strong>Patrimônio inicial · '+walletValue()+' VT restantes</strong>'+
  '<p>'+state.trade.initial+' VT iniciais. Itens adquiridos: '+(state.items.length?state.items.map(it=>esc(it.name)).join(", "):"nenhum")+'. É possível começar sem equipamentos comprados.</p></div>'+
  '<div class="fp-purchase-load fp-purchase-load-'+(loadPercent()>=100?"over":"normal")+'"><strong>Revisão de carga: '+pad(loadUsed())+' / '+capacity()+' Cargas ('+pad(loadPercent())+'%) · '+loadStatus(loadPercent())+'</strong><small>Confira o peso antes de concluir o personagem. Itens transportados e recursos de troca contam na carga.</small></div>';
}
function wizardOverview(){
 const x=xpCosts();
 const origin=state.pendingMixedRace?MIXED_RACE_GROUPS[state.pendingMixedRace].label+" · herança pendente":RACES[state.race]?.[0]||"Humano";
 return '<div class="fp-wiz-summary-top"><small>SEU PERSONAGEM</small><strong>'+esc(state.name||"Novo Aprendiz")+'</strong>'+
  '<p>'+esc(state.concept||"Seu caminho ainda está por ser escrito")+' · '+esc(origin)+'</p></div>'+
  '<div class="fp-wiz-sidebar-title">XP · CODIFICAÇÃO</div>'+
  '<div class="fp-wiz-summary-total"><span>INVESTIDOS</span><strong>'+x.total+' / '+initialXP()+' XP</strong></div>'+
  '<div class="fp-wiz-budget-row"><span>Atributos</span><b>'+x.attributes+' XP</b></div>'+
  '<div class="fp-wiz-budget-row"><span>Conhecimentos e Práticas</span><b>'+x.training+' XP</b></div>'+
  '<div class="fp-wiz-budget-row"><span>Perícias</span><b>'+x.skills+' XP</b></div>'+
  '<div class="fp-wiz-summary-total"><span>DISPONÍVEIS</span><strong>'+x.free+' XP</strong></div>'+
  '<div class="fp-wiz-sidebar-title">VT · PATRIMÔNIO</div>'+
  '<div class="fp-wiz-budget-row"><span>VT disponíveis</span><b>'+walletValue()+' VT</b></div>'+
  '<div class="fp-wiz-budget-row"><span>Itens</span><b>'+state.items.length+'</b></div>'+
  '<div class="fp-wiz-sidebar-title">ESTATÍSTICAS</div>'+
  '<div class="fp-wiz-pairs"><span>Vida</span><b>'+maxLife()+'</b><span>Deslocamento</span><b>'+movement()+' m</b>'+
  '<span>DE</span><b>'+deDefense()+'</b><span>Coragem</span><b>'+state.courage+'</b></div>'+
  '<p class="fp-wiz-sidebar-note">Para concluir, compre um Atributo e um Conhecimento ou Prática no grau 1. Depois, todo o XP restante é livre, inclusive para Perícias. Listas e Codex Genético compartilham o mesmo saldo.</p>';
}
function renderWizard(){
 const builder=$("builder-root"),sheet=$("full-sheet");
 const show=viewMode==="builder"&&!state.creationLocked;
 builder.hidden=!show;sheet.hidden=show;
 const editButton=$("edit-sheet");
 editButton.hidden=show;
 editButton.disabled=!!state.pending;
 editButton.setAttribute("aria-pressed",String(editMode));
 editButton.textContent=NPC_MODE?(editMode?"Concluir edição":"Editar ficha"):(editMode?"Encerrar revisão de graus":"Revisar graus · playtest");
 $("edit-sheet-help").hidden=show||!editMode;
 $("source-grid").classList.toggle("fp-edit-mode",editMode);
 $("xp-shortcut").hidden=show||!NPC_MODE;$("start-wizard").hidden=NPC_MODE;
 $("page-title").innerHTML=show?'Construa seu <span>Aprendiz.</span>':'Ficha de personagem <span>jogável.</span>';
 $("page-subtitle").textContent=show?
  (wizardAdvanced?"Criação avançada: XP e equipamentos em ordem livre.":"Criação guiada: o Codex Genético é o modo principal para Atributos, Conhecimentos, Práticas e Perícias."):
  "Criação, evolução, edição e rolagens em uma única ficha do Codex RPG.";
 $("wizard-intro-guided").hidden=wizardAdvanced;
 $("wizard-intro-advanced").hidden=!wizardAdvanced;
 if(!show)return;
 if(state.pendingMixedRace){wizardStep=0;wizardReached=0;}
 const sequence=wizardSequence(),stepIndex=sequence.indexOf(wizardStep);
 $("wizard-steps").innerHTML=sequence.map((i,index)=>{
  const [title,,desc]=WIZARD_STEPS[i];
  const canConfirmStarter=wizardStep===1&&wizardStarterPhase==="confirm"&&!!wizardStarterAttribute&&!!wizardStarterTraining;
  const clickable=(wizardAdvanced||i<=wizardReached||(i===2&&canConfirmStarter))&&(i===0||!!state.name.trim()&&!state.pendingMixedRace);
  const active=i===wizardStep;
  return '<button type="button" data-action="wizard-go" data-step="'+i+'" class="fp-wiz-nav-item'+(active?' active':'')+(index<stepIndex?' complete':'')+'"'+
   (clickable?'':' disabled')+(active?' aria-current="step"':'')+'>'+
   '<span class="fp-wiz-nav-index">'+String(index+1).padStart(2,"0")+'</span><span><b>'+title+'</b><small>'+desc+'</small></span></button>';
 }).join("");
 const stage=wizardStep;
 let content="";
 if(stage===0){
  content='<section class="fp-wiz-mode-top" aria-label="Modo de criação"><div><b>Modo de criação</b><p>Guiada: passo a passo. Avançada: distribua XP e compre equipamentos em ordem livre.</p></div><div class="fp-wiz-view-switch" role="group" aria-label="Modo de criação"><button type="button" data-action="wizard-creation-mode" data-mode="guided" aria-pressed="'+(!wizardAdvanced)+'" class="'+(!wizardAdvanced?'is-active':'')+'">Guiada · tutorial</button><button type="button" data-action="wizard-creation-mode" data-mode="advanced" aria-pressed="'+wizardAdvanced+'" class="'+(wizardAdvanced?'is-active':'')+'">Avançada · XP livre</button></div></section><div class="fp-wiz-copy"><span class="fp-kicker">ETAPA 01 · IDENTIDADE</span><h3>Quem você quer ser?</h3><p>Todo personagem começa como Aprendiz. O conceito não limita a combinação de fontes nem impõe uma classe.</p></div>'+
   '<div class="fp-wiz-identity"><button class="fp-wiz-portrait'+(state.portrait?' custom':'')+'" type="button" data-action="wizard-portrait" aria-label="Escolher retrato">'+
   '<img src="'+esc(state.portrait||"../assets/codex-logo.svg")+'" alt="Emblema de personagem"><span>Escolher retrato</span></button>'+
   '<div class="fp-wiz-input-grid">'+[
    ["name","Nome do personagem","Como seu Aprendiz se chama?",70],
    ["concept","Conceito / profissão emergente","Um caminho que deseja seguir",100],
    ["race","Origem / Raça","",0],
    ["virtue","Virtude","O que o move?",60],
    ["personality","Personalidade","Como reage ao mundo?",100]
   ].map(([field,label,placeholder,max])=>field==="race"?raceForm():'<label class="fp-wiz-field'+(field==="name"?' wide':'')+'">'+label+
    '<input data-wizard-field="'+field+'" type="text" maxlength="'+max+'" placeholder="'+placeholder+'" value="'+esc(state[field])+'"></label>').join("")+
   raceBenefitsForm()+'</div></div><div class="fp-wiz-reminder"><b>Liberdade de construção</b><p>O conceito é narrativo. A profissão emerge dos Atributos, Conhecimentos, Práticas, Perícias e escolhas feitas durante o jogo.</p></div>';
 }else if(stage===1){
  content=wizardStarterCards();
 }else if(stage===3){
   content='<div class="fp-wiz-copy"><span class="fp-kicker">COMPRAR GRAUS E PERÍCIAS</span>'+
   '<h3>Construa seu Aprendiz.</h3><p>O <strong>Codex Genético</strong> é o modo principal. Se preferir, use as listas opcionais. Ambas as visualizações usam o mesmo personagem, as mesmas compras e o mesmo XP.</p></div>'+
   wizardBuild();
  }else if(stage===2){
   content=wizardEquipment();
  }else content=wizardReview();
 $("wizard-content").innerHTML=content;
 $("wizard-summary").innerHTML=wizardOverview();
 if(stage===3&&wizardMode==="genetic")renderGenetic();
 $("wizard-controls").innerHTML='<div class="fp-wiz-footer-left"><span>ETAPA '+(stepIndex+1)+' DE '+sequence.length+'</span><small>'+esc(WIZARD_STEPS[stage][1])+'</small></div>'+
  '<div class="fp-wiz-footer-buttons"><button type="button" class="fp-secondary" data-action="wizard-back"'+(stage===0?' disabled':'')+'>← Voltar</button>'+
  '<button type="button" class="fp-primary-btn" data-action="'+(stage===4?'wizard-finish':'wizard-next')+'"'+(stage===0&&state.pendingMixedRace||stage===1&&wizardStarterPhase!=="confirm"?' disabled':'')+'>'+
  (stage===4?'Concluir e abrir a ficha →':stage===1?(wizardStarterPhase==='confirm'?'Confirmar escolhas e abrir etapa 3 →':wizardStarterPhase==='training'?'Selecione um Conhecimento ou Prática':'Selecione um Atributo'):'Continuar →')+'</button></div>';
}

function renderSmallCompanion(){
 const panel=$("small-companion-panel");if(!panel)return;
 const owned=state.skills.includes("domar-criatura-pequena");
 panel.hidden=!owned;
 const present=owned&&!!state.smallCompanion?.present;
 $("small-companion-present").checked=present;
 $("small-companion-name").value=state.smallCompanion?.name||"";
 $("small-companion-name").disabled=!present;
 $("small-companion-species").value=state.smallCompanion?.species==="serpente"?"serpente":"outro";
 $("small-companion-species").disabled=!present;
 $("small-companion-info").textContent=present?
  "+1 Vida máxima registrado. Auxílio ativo: 1 Coragem por turno; a serpente aplica Envenenado se o alvo estiver em Sangramento, sem dano automático não definido.":
  "Comprar Domar Criatura Pequena não cria automaticamente um companheiro nem concede +1 Vida. Registre-o após a domesticação.";
}
function renderVitals(){
 const roundLabel=$("round-spent-label");if(roundLabel)roundLabel.textContent="Limite: 5 Coragens por rolagem";
 const lifeMaxValue=maxLife();state.life=!state.creationLocked&&!NPC_MODE&&!druidActive()?lifeMaxValue:clamp(state.life,0,lifeMaxValue);state.courage=clamp(state.courage,0,maxCourage());
 $("life-text").textContent=state.life+" / "+lifeMaxValue;
 $("courage-text").textContent=state.courage+" / "+maxCourage();
 const defense=defensePresentation();
 $("de-label").textContent=defense.label;
  $("de-text").textContent=defense.value;$("balance-text").textContent=balance();
 const protection=equippedArmor();
 const integrity=$("armor-integrity-text"),integrityCaption=$("armor-integrity-caption");
 if(integrity)integrity.textContent=protection?(protection.max>0?protection.hp+" / "+protection.max:"0 / 0"):"—";
 if(integrityCaption)integrityCaption.textContent=protection?protection.name:"Sem armadura";
 renderConcentrationControls();
 const anchor=$("life-text");if(anchor){let shortcut=$("fp-druid-shortcut");if(!shortcut){shortcut=document.createElement("button");shortcut.id="fp-druid-shortcut";shortcut.type="button";shortcut.dataset.action="druid-open";shortcut.className="fp-secondary";anchor.after(shortcut);}shortcut.hidden=!druidForms().length;shortcut.disabled=!!state.pending||editMode;shortcut.textContent=druidActive()?"Reverter forma":"Druídica";shortcut.title="Transformação Druídica";}
 for(const b of document.querySelectorAll(".fp-vitals button[data-resource=life],.fp-vitals button[data-resource=courage]")){const resource=b.dataset.resource,max=resource==="life"?lifeMaxValue:maxCourage();b.disabled=Number(b.dataset.delta)<0?state[resource]<=0:state[resource]>=max;}
 $("de-caption").textContent="Base "+deNatural()+(protection?" · armadura "+(armorDodgeBonus()-armorDePenalty()>=0?"+":"")+(armorDodgeBonus()-armorDePenalty()):"")+(masteredShield()?" · Maestria em Escudos +1 DE":"");
 $("load-text").textContent=pad(loadUsed())+" / "+capacity();
 const loadCaption=$("balance-caption"),blocks=$("load-blocks");
 if(loadCaption)loadCaption.textContent=druidWeight()?"Peso natural · "+state.transformation.size:NPC_MODE?"Cálculo pendente":(state.race==="runa_espinhos"?"Peso natural":equippedArmor()?"Armadura equipada":"Peso sem armadura pendente");
 if(blocks){blocks.hidden=NPC_MODE;blocks.innerHTML=NPC_MODE?"":loadBlocksMarkup();blocks.setAttribute("aria-label","Carga física: "+pad(loadPercent())+"% ocupados, "+loadStatus(loadPercent()));}
  $("move-text").textContent=movement()+" m";
 $("move-caption").textContent=!NPC_MODE&&loadPercent()>=100?"Sobrecarga · metade do deslocamento":"Por deslocamento";
 const health=lifeStage(),names=["Saudável","Ferido","Incapacitado","Inconsciente"];
 const bands=health.bands;
 $("life-boxes").setAttribute("aria-label","Quatro estados de Saúde: "+bands.join(" / ")+". Atual: "+health.label);
 $("life-boxes").innerHTML=bands.map((amount,i)=>{
  const lower=bands.slice(i+1).reduce((total,n)=>total+n,0);
  const current=clamp(state.life-lower,0,amount);
  return '<span title="'+names[i]+': '+current+'/'+amount+'" class="'+(current>0?"filled":"")+
   ((i===2&&health.id==="incapacitado")||(i===3&&health.id==="inconsciente")?" critical":"")+'"></span>';
 }).join("");
 const effects=(health.e?health.e+"E ":"")+(health.a?health.a+"A ":"")+(health.p?"+"+health.p+"P ":"");
 $("life-recovery").textContent=health.label+(health.id!==health.actualId?" · Veneno":"")+(effects.trim()?" · "+effects.trim():"");
}

/* Ajuda contextual: leitura das fórmulas existentes, sem mudar regras. */
function vitalHelpDetails(kind){
 const a=state.attributes,p=state.practices,armor=equippedArmor(),health=lifeStage();
 const natural=deNatural(),mod=armorDodgeBonus()-armorDePenalty();
 const used=Number(loadUsed().toFixed(2)),percent=Number(loadPercent().toFixed(1));
 const levelBonus=Number(state.level>=5)+Number(state.level>=10)+Number(state.level>=20);
 const entries={
 life:["Vida e estados","Estado efetivo: "+health.label+(health.id!==health.actualId?" · penalidade de Veneno, sem perda de Vida":"")+". Em zero, o personagem morre.",
 "Máxima: 4 + Vigor ("+(a.vigor||0)+") + ⌊Força ("+(a.forca||0)+") / 2⌋"+(state.race==="runa_espinhos"?" + 2 racial":"")+" = "+maxLife()+". Faixas: "+health.bands.join(" / ")+".",
 "SRD Playtest Nível 1 v1.0 · Vida e estados."],
 courage:["Coragem","Reserva usada para preparar dados e ativar efeitos. Até 5 Coragens podem ser gastas numa única rolagem, exceto a amplificação da Explosão Rúnica, resolvida manualmente.",
 "Teto: 10 + "+levelBonus+" pelos níveis 5, 10 e 20 já alcançados = "+maxCourage()+". Críticos recuperam 1 ou 2; descanso longo recupera Vigor + 1, até o teto.",
 "SRD Playtest Nível 1 v1.0 · Seção 2."],
 defense:["DE Defensiva","Dificuldade que o atacante precisa alcançar em todas as defesas. Teto da DE base 8 e total com modificadores limitado a 9.",
 "DE base: min(8, 2 + ⌊(AGI "+(a.agilidade||0)+" + VIG "+(a.vigor||0)+")/2⌋) = "+natural+". "+(armor?"Armadura "+armor.name+": "+(mod>=0?"+":"")+mod+" (Leve 0; Média −1; Pesada −2; Muito Pesada −3). ":"Sem armadura. ")+"Total = "+deDefense()+". Esquiva não duplica bônus.",
 "Cálculo atual da ficha · Livro do Jogador, defesa e armaduras."],
 integrity:["Integridade",armor?"Resistência restante da armadura "+armor.name+". Valor proveniente da peça equipada; a ficha do jogador não oferece ajuste manual.":"Não há armadura equipada; equipe uma peça no Inventário.",
 armor?"Atual / máxima: "+(armor.hp??0)+" / "+(armor.max??0)+". O valor vem da própria peça equipada. Escudos possuem Integridade separada.":"Sem armadura, não se calcula Integridade adicional.",
 "SRD Playtest Nível 1 v1.0 · Proteções; Inventário da ficha."],
 balance:["Peso do personagem",NPC_MODE?"Peso natural de criatura: regra pendente.":state.race==="runa_espinhos"?"Runa Espinhos são sempre Pesados.":"Peso determinado pela armadura equipada: "+balance()+".","Carga transportada é independente do peso; sobrecarga não muda sua categoria.","SRD v0.138."],
 load:["Carga","Peso total dos itens, recursos carregados e armas presas em escudos, quando presentes.",
 "Capacidade = 8 + Força "+(a.forca||0)+" + piso(Vigor "+(a.vigor||0)+"/2) = "+capacity()+". Ocupação: "+used+" Cargas.",
 "Fórmula atual da ficha · Inventário (playtest)."],
 movement:["Movimento","Deslocamento padrão, reduzido à metade em sobrecarga; outros efeitos seguem suas regras.",
 "8 m + ⌊(Agilidade ("+(a.agilidade||0)+") + Destreza ("+(a.destreza||0)+")) / 2⌋ = "+baseMovement()+" m."+(loadPercent()>=100&&!NPC_MODE?" Sobrecarga: metade = "+movement()+" m.":""),
 "Movimento · Agilidade e Destreza."]
 };
 return entries[kind]||null;
}
let vitalTooltipPinned=false;
let vitalTooltipTrigger=null;
let vitalTooltipTimer=null;
function stopVitalTooltipTimer(){
 if(vitalTooltipTimer!==null)clearTimeout(vitalTooltipTimer);
 vitalTooltipTimer=null;
}
function closeVitalTooltip(){
 stopVitalTooltipTimer();
 vitalTooltipPinned=false;vitalTooltipTrigger=null;
 const tip=$("fp-vital-tooltip");if(tip)tip.hidden=true;
 document.querySelectorAll(".fp-vital-open[aria-expanded='true']").forEach(b=>{
  b.setAttribute("aria-expanded","false");b.removeAttribute("aria-describedby");
 });
}
function showVitalTooltip(button,pinned=false){
 const tip=$("fp-vital-tooltip");if(!tip||!button)return;
 if(vitalTooltipPinned&&!pinned)return;
 const kind=button.dataset.vitalOpen,info=vitalHelpDetails(kind);
 if(!info)return;
 stopVitalTooltipTimer();
 document.querySelectorAll(".fp-vital-open[aria-expanded='true']").forEach(b=>b.setAttribute("aria-expanded","false"));
 let controls="";
 const armor=kind==="integrity"?equippedArmor():null;
 if(kind==="life"||kind==="courage"||NPC_MODE&&armor){
  const value=armor?armor.hp+" / "+armor.max:kind==="life"?state.life+" / "+maxLife():state.courage+" / "+maxCourage();
  const minusLabel=armor?"Reduzir Integridade da armadura":kind==="life"?"Perder Vida":"Gastar Coragem",plusLabel=armor?"Aumentar Integridade da armadura":kind==="life"?"Recuperar Vida":"Recuperar Coragem";
  controls='<div class="fp-vital-tooltip-actions"><strong>'+esc(value)+'</strong>'+
   '<button type="button" class="fp-counter" data-resource="'+kind+'" data-delta="-1" aria-label="'+minusLabel+'"'+(armor&&armor.hp<=0?' disabled':'')+'>−</button>'+
   '<button type="button" class="fp-counter" data-resource="'+kind+'" data-delta="1" aria-label="'+plusLabel+'"'+(armor&&armor.hp>=armor.max?' disabled':'')+'>+</button></div>';
  if(kind==="courage")controls+='<div class="fp-round-controls"><small>Limite: 5 Coragens por rolagem</small><button type="button" class="fp-secondary" data-action="advance-round"'+(state.pending||editMode?' disabled':'')+'>Nova rodada</button></div>';
 }
 tip.innerHTML='<div class="fp-vital-tooltip-heading"><strong id="fp-vital-tooltip-title">'+esc(info[0])+'</strong>'+
  '<button type="button" class="fp-vital-tooltip-close" data-vital-close aria-label="Fechar explicação">×</button></div>'+
  '<p>'+esc(info[1])+'</p>'+controls+
  '<p class="fp-vital-tooltip-formula">'+esc(info[2])+'</p>'+
  '<small>Origem: '+esc(info[3])+'</small>'+
  '<a class="fp-vital-tooltip-source" href="https://github.com/Ike-Grifact/Codex-RPG/blob/main/docs/srd-playtest-nivel-1-v1.0.md" target="_blank" rel="noopener noreferrer">Consultar SRD vigente</a>';
 tip.hidden=false;
 tip.setAttribute("aria-labelledby","fp-vital-tooltip-title");
 const rect=button.getBoundingClientRect(),gap=9,padding=12;
 const width=tip.offsetWidth,height=tip.offsetHeight;
 const left=Math.max(padding,Math.min(rect.left,window.innerWidth-width-padding));
 const bottom=rect.bottom+gap;
 const top=bottom+height<=window.innerHeight-padding?bottom:Math.max(padding,Math.min(rect.top-height-gap,window.innerHeight-height-padding));
 tip.style.left=left+"px";tip.style.top=top+"px";
 button.setAttribute("aria-expanded","true");
 vitalTooltipTrigger=button;vitalTooltipPinned=!!pinned;
}
function toggleVitalTooltip(button){
 if(vitalTooltipPinned&&vitalTooltipTrigger===button){closeVitalTooltip();return;}
 showVitalTooltip(button,true);
}
function scheduleVitalTooltipClose(){
 if(vitalTooltipPinned)return;
 stopVitalTooltipTimer();
 vitalTooltipTimer=setTimeout(()=>{
  const tip=$("fp-vital-tooltip");
  if(!tip?.matches(":hover")&&!vitalTooltipTrigger?.matches(":hover"))closeVitalTooltip();
 },180);
}
function compactDiceCounts(dice){
 const counts=new Map();for(const n of dice)counts.set(n,(counts.get(n)||0)+1);
 return [...counts].sort((a,b)=>a[0]-b[0]).map(([sides,count])=>({sides,count}));
}
function compactSourceDice(dice){
 return compactDiceCounts(dice).map(({sides,count})=>'<span class="fp-compact-die fp-die-d'+sides+'" role="img" aria-label="'+count+' dado(s) d'+sides+'" title="'+count+'d'+sides+'"><b>'+count+'</b>'+dieIcon(sides)+'</span>').join('');
}
const SOURCE_SHORT={forca:"FOR",agilidade:"AGI",destreza:"DES",inteligencia:"INT",influencia:"INF",vigor:"VIG",armas_conjuracao:"DIS",atletismo:"ATL",furtividade:"FUR",artesao:"ART",apresentacao:"APR",coleta:"COL",protecao:"PRO",astronomia:"AST",medicina:"MED",alquimia:"ALQ",engenharia:"ENG",erudicao:"ERU"};
function syncSourcePool(pool){
 const root=$("full-sheet");if(!root||viewMode!=="sheet"||editMode||state.pending)return;
 for(const source of [draft.base,draft.attribute,draft.third].filter(Boolean)){
  const row=[...root.querySelectorAll("[data-source-dice]")].find(el=>el.dataset.sourceDice===key(source));
  if(!row)continue;
  const dice=pool.filter(d=>d.group===source.group&&d.key===source.key).map(d=>d.sides);
  if(dice.length)row.innerHTML=compactSourceDice(dice);
  row.classList.toggle("is-effective",dice.length>0);
 }
}
function renderSources(){
 for(const group of ["attr","practice","know"]){
  const html=GROUPS[group].map(([id,name])=>{
   const g=state[SOURCE_PROPS[group]][id]||0,source={group,key:id};
    const effective=viewMode==="sheet"&&!editMode?effectiveGrade(group,id):g;
   const nextCost=xpStepCost(group,id,1),canEdit=(viewMode==="builder"&&!state.creationLocked)||editMode;
   const canRaise=canEdit&&!state.pending&&g<6&&canAfford(group,nextCost);
   const canReduce=canEdit&&g>0&&!state.pending&&!(g===1&&isRacialGradeOne(group,id));
   const isBase=same(source,draft.base),isAttr=same(source,draft.attribute),isThird=same(source,draft.third);
   const flag=isBase?"BASE":isAttr?(draft.maosLeves?"FURTIVIDADE":"ATRIBUTO"):isThird?"COMPLEMENTO":"";
   const title=label(group,id),dice=dataDice(group,effective);
   const compact=viewMode==="sheet"&&!editMode,selected=!!flag,elevated=selected&&draft.step&&draft.stepSourceId===key(source);
   const canElevate=NPC_MODE&&compact&&selected&&!!draft.base&&!!draft.attribute&&!state.pending&&!!previewElevationSource(key(source));
   const short=title;
   const elevateTitle=(elevated?"Cancelar elevação de ":"Elevar ")+title+" em 1 Grau nesta rolagem · 1 Coragem";
   const shown=Math.min(druidActive()&&group==="attr"?10:6,effective+Number(!!elevated));
    const gradeMarkup='<span class="fp-source-grade'+(shown!==g?' is-temporary':'')+(effective>g?' is-buffed':effective<g?' is-debuffed':'')+'" title="Grau adquirido '+g+' · Grau efetivo '+shown+'" aria-label="Grau adquirido '+g+' · Grau efetivo '+shown+'">G'+g+(shown!==g?' <span class="fp-temp-grade">→ G'+shown+'</span>':'')+'</span>';
   const directElevation=canElevate?'<button class="fp-source-elevate'+(elevated?' is-elevated':'')+'" type="button" data-action="preview-elevate" data-id="'+esc(key(source))+'" aria-pressed="'+!!elevated+'" aria-label="'+esc(elevateTitle)+'" title="'+esc(elevateTitle)+'"'+(!elevated&&state.courage<1?' disabled':'')+'>'+ (elevated?'<span aria-hidden="true">✓</span> +1G':'<span aria-hidden="true">↑</span> +1G')+'</button>':"";
   const band=editMode?racialXpBand(group,id):"normal";
   return '<div class="fp-source-item '+(isBase?"fp-is-base":isAttr?"fp-is-attr":isThird?"fp-is-third":"")+(compact?' fp-session-source':'')+(elevated?' fp-source-elevated':'')+(band==="normal"?"":" is-xp-"+band)+'">'+
    '<button type="button" class="fp-source-pick" data-action="source" data-group="'+group+'" data-key="'+id+'" aria-pressed="'+!!flag+'" aria-label="'+esc(title+(flag?" · "+flag:""))+'" title="'+esc(editMode?title+" · modo edição":title+(flag?" · "+flag:" · selecionar"))+'" '+(state.pending||editMode?"disabled":"")+'>'+
    '<span class="fp-src-title"><span>'+esc(short)+'</span>'+(!compact&&flag?'<span class="fp-flag">'+flag+'</span>':"")+'</span>'+
    (editMode?racialXpMarker(group,id):"")+
    '<span class="fp-dice-list'+(compact?' fp-compact-dice':'')+'" data-source-dice="'+esc(key(source))+'">'+(compact?compactSourceDice(dice):dice.map(n=>'<span class="fp-die-badge fp-die-d'+n+'">'+dieIcon(n)+'<span>d'+n+'</span></span>').join(""))+'</span></button>'+
    (canEdit?'<div class="fp-grade-controls"><button type="button" data-action="grade" data-group="'+group+'" data-key="'+id+'" data-delta="1" aria-label="Aumentar grau de '+esc(title)+'" '+(!canRaise||state.pending?"disabled":"")+'>+</button>'+
    '<b>'+g+'</b><button type="button" data-action="grade" data-group="'+group+'" data-key="'+id+'" data-delta="-1" aria-label="Reduzir grau de '+esc(title)+'" '+(!canReduce?"disabled":"")+'>−</button><small class="fp-xp-step-cost">'+(g<6?'+'+nextCost+' XP':'MAX')+'</small></div>':((compact?(shown!==g?'<span class="fp-session-effect" title="Aptidão temporariamente modificada" aria-label="Aptidão temporariamente modificada">↕</span>':''):gradeMarkup)+directElevation))+'</div>';
  }).join("");
  $({know:"knowledge-list",attr:"attribute-list",practice:"practice-list"}[group]).innerHTML=html;
 }
}
function usingDiscipline(){return draft.base?.group==="practice"&&draft.base.key==="armas_conjuracao";}
// Uma Perícia Avançada habilita sua fonte principal + duas fontes pertinentes (3 no total).
// O requisito de rolar um Atributo e os limites de dados continuam vigentes.
const ADVANCED_SOURCE_SKILLS=Object.fromEntries(ADVANCED_SOURCE_DEFS.map(({id,group,key})=>[group+":"+key,id]));
function advancedSourceActive(){
 const base=draft.base;if(!base)return false;
 const id=ADVANCED_SOURCE_SKILLS[base.group+":"+base.key];
 return !!id&&ownsSkill(id)&&!skillReq(id,state);
}
function canSecondAttribute(source=draft.third){if(druidActive()&&draft.mode!=="conjuracao")return ["grande","gigante"].includes(state.transformation.size);return advancedSourceActive()||psychicInfluencePair(draft.attribute,source);}
function mayThird(source=draft.third){if(druidActive()&&draft.mode!=="conjuracao")return ["grande","gigante"].includes(state.transformation.size);return advancedSourceActive()||psychicInfluencePair(draft.attribute,source);}
const ELEMENTAL_SKILL_IDS=["fogo","agua","vento","terra","sagrado","veneno","sangue","trevas"];
function canUseShared(){
 if(!usingDiscipline())return true;
 // Disciplina permite rolagem marcial sem Perícia habilitadora; a conjuração requer sua habilitação.
 return draft.mode==="armas"||(draft.mode==="conjuracao"&&magicKnownElements().length>0);
}
function selectSource(group,k){
 if(editMode){toast("Edição ativa: use + ou − para ajustar graus.");return;}
 if(state.pending){toast("Finalize ou descarte a rolagem pendente primeiro.");return;}
 const source={group,key:k};
 if(druidActive()&&draft.mode!=="conjuracao"){if(group!=="attr")return toast("Forma animal combina apenas Atributos.");if(same(source,draft.base)){draft.base=draft.attribute;draft.attribute=draft.third;draft.third=null;}else if(same(source,draft.attribute)){draft.attribute=draft.third;draft.third=null;}else if(same(source,draft.third))draft.third=null;else if(!draft.base)draft.base=source;else if(!draft.attribute)draft.attribute=source;else if(mayThird(source))draft.third=source;else draft.attribute=source;renderSources();renderComposer();return;}
 if(group==="attr"){
  if(draft.mode==="conjuracao"&&draft.magicElement&&draft.magicComponents?.length&&k===magicCastingAttribute(draft)){return;}
  if(draft.mode==="conjuracao"&&draft.magicElement&&draft.magicComponents?.length&&!canSecondAttribute(source)){toast("A conjuração usa "+(magicCastingAttribute(draft)==="influencia"?"Influência":"Inteligência")+". Complementos exigem habilitação.");return;}
  if(same(source,draft.third)){draft.third=null;draft.contextOK=false;}
  else if(canSecondAttribute(source)&&draft.attribute&&!same(source,draft.attribute)){
   draft.third=same(source,draft.third)?null:source;
   draft.contextOK=false;
  }else{
   draft.attribute=same(source,draft.attribute)?null:source;
   if(!draft.attribute){draft.third=null;draft.contextOK=false;}
  }
 }else if(!draft.base){
  const selectedAttribute=draft.attribute,removalId=draft.cravarRemovalShieldId,removalDE=draft.de,removalConfirmed=draft.cravarRemovalDEConfirmed;
  draft=freshDraft();draft.base=source;draft.attribute=selectedAttribute;
  if(removalId){draft.cravarRemovalShieldId=removalId;draft.de=removalDE;draft.cravarRemovalDEConfirmed=removalConfirmed;}
  draft.mode=k==="armas_conjuracao"?modeDefault():"normal";
 }else if(same(source,draft.base)){
  const selectedAttribute=draft.attribute,removalId=draft.cravarRemovalShieldId,removalDE=draft.de,removalConfirmed=draft.cravarRemovalDEConfirmed;
  draft=freshDraft();draft.attribute=selectedAttribute;
  if(removalId){draft.cravarRemovalShieldId=removalId;draft.de=removalDE;draft.cravarRemovalDEConfirmed=removalConfirmed;}
 }else if(!draft.attribute){
  draft.base=source;draft.mode=k==="armas_conjuracao"?modeDefault():"normal";
 }else{
  if(!mayThird(source)){toast("Terceira fonte exige uma Perícia pertinente de combinação.");return;}
  draft.third=same(source,draft.third)?null:source;draft.contextOK=false;
 }
 if(!NPC_MODE&&viewMode==="sheet"&&["inventory","lore","notes"].includes(sheetPage)){sheetPage=draft.mode==="conjuracao"?"spells":"play";applySheetPage();renderOwnedPanel();}
 renderSources();renderComposer();
 if(draft.base&&draft.attribute&&!draft.third)toast("Combinação básica pronta. Revise a preparação antes de rolar.");
}
function modeDefault(){return "armas";}
function buildPool(){
 const errors=[],pool=[];
 if(!draft.base||!draft.attribute)return{errors:["Selecione Base e Atributo."],pool};
 if(druidActive()&&draft.mode!=="conjuracao"){const rows=[draft.base,draft.attribute,draft.third].filter(Boolean);if(rows.some(x=>x.group!=="attr")||new Set(rows.map(x=>x.key)).size!==rows.length||rows.length>(["grande","gigante"].includes(state.transformation.size)?3:2))errors.push("Combine apenas Atributos distintos conforme a forma.");if(draft.equipmentId||draft.shieldRaise)errors.push("Forma animal não utiliza armas ou armadura física.");}else if(draft.maosLeves){
  if(!ownsSkill("maos-leves")||skillReq("maos-leves")||draft.base.group!=="practice"||draft.base.key!=="armas_conjuracao"||
   draft.attribute.group!=="practice"||draft.attribute.key!=="furtividade"||draft.third||draft.mode!=="armas"||
   draft.equipmentId||draft.shieldThrowId||draft.shieldRaise||draft.weightEnabled||draft.magicElement||draft.stealthAttack)
   errors.push("Mãos Leves exige exclusivamente Disciplina + Furtividade, sem arma, terceiro dado de fonte ou outro efeito.");
 }else if(!((draft.base.group==="practice"||draft.base.group==="know")&&draft.attribute.group==="attr")&&
  !(typeof NPC_MODE!=="undefined"&&NPC_MODE&&draft.base.group==="attr"&&draft.attribute.group==="attr")){
  errors.push("Teste comum exige Base de Conhecimento/Prática e Atributo; a exceção Disciplina + Furtividade é exclusiva de Mãos Leves.");
 }
 if(draft.shieldThrowId){
  const shield=state.items.find(it=>it.id===draft.shieldThrowId);
  if(!shieldBoomerangReady(shield))errors.push("Escudo Bumerangue exige escudo equipado e Perícias/requisitos válidos.");
  if(draft.base.group!=="practice"||draft.base.key!=="armas_conjuracao"||draft.mode!=="armas"||draft.attribute.group!=="attr"||
    (draft.third&&draft.third.group!=="attr"))errors.push("Escudo Bumerangue requer Disciplina (Armas) + Atributo(s), não outra Prática ou Conhecimento.");
  if(draft.shieldRaise||draft.cravarRemovalShieldId||draft.equipmentId||draft.magicElement||draft.weightEnabled)
   errors.push("Arremessar Escudo Bumerangue é uma ação própria; não combinar com Levantar Escudo, Cravar ou dados de arma.");
  if(!Number.isInteger(draft.shieldThrowMeters)||draft.shieldThrowMeters<1||draft.shieldThrowMeters>8)
   errors.push("Escudo Bumerangue possui alcance máximo de 8 metros.");
 }
 if(draft.third){
  if(same(draft.third,draft.base)||same(draft.third,draft.attribute))errors.push("Não duplique a mesma fonte.");
  if(draft.third.group==="attr"&&!canSecondAttribute())errors.push("Segundo Atributo complementar exige Perícia Avançada, exceto Inteligência + Influência em Mentalismo ou Ilusão.");
  if(!mayThird())errors.push("Falta Perícia pertinente para a terceira fonte.");
  // A pertinência do complemento é combinada verbalmente com o Narrador; sem checkbox obrigatório.
 }
 if(druidActive()&&draft.mode==="conjuracao"&&!druidGiant())errors.push("Somente a forma Gigante conjura.");
 if(!canUseShared())errors.push("Conjuração exige Domínio Mágico e elemento habilitado.");
 if(draft.mode==="conjuracao"&&!draft.magicElement)errors.push("Selecione um elemento e adicione manifestações.");
 if(draft.mode==="conjuracao"&&draft.magicElement){
  const m=modularMagic();errors.push(...m.errors);
  const casting=magicCastingAttribute(draft);
  if(draft.attribute?.group!=="attr"||draft.attribute.key!==casting)errors.push("Conjuração exige "+(casting==="influencia"?"Influência":"Inteligência")+" como Atributo principal.");
 }
 const sources=[draft.base,draft.attribute,...(draft.third?[draft.third]:[])];
 const selectedStep=draft.step?draft.stepSourceId:"";
 const elevatedSource=sources.find(source=>selectedStep&&key(source)===selectedStep);
 if(draft.step&&(!elevatedSource||!Object.hasOwn(SOURCE_PROPS,elevatedSource.group)||
  effectiveGrade(elevatedSource.group,elevatedSource.key)>=6))
  errors.push("Selecione uma fonte usada na rolagem, abaixo do Grau 6, para elevar temporariamente 1 Grau.");
 for(const s of sources){
  const grade=effectiveGrade(s.group,s.key);
  const raised=!!draft.step&&key(s)===selectedStep&&grade<6;
  ((draft.mode==="conjuracao"&&draft.magicElement&&s.group==="attr"&&s.key===magicCastingAttribute(draft))?magicIntelligenceDice(grade,modularMagic().elevation,raised):druidActive()&&s.group==="attr"?dataDice("attr",grade):spiritualPool(s,grade,raised,s.key==="forca"?Number(draft.strengthBlessing||0):0)).forEach((sides,index)=>pool.push({
   id:key(s)+":"+index,group:s.group,key:s.key,sides,baseSides:sides,temporaryStep:raised
  }));
 }

 if(usingDiscipline()&&draft.equipmentId){
  const item=state.items.find(x=>x.id===draft.equipmentId);
  const dice=combatItem(item,draft.mode);
  if(manualFirearmProfile(item))errors.push("Arma de fogo experimental: resolução manual; não utilizar o rolador legado.");
  else if(!dice.length&&!(draft.mode==="armas"&&item?.equipped&&projectileFamily(item)))errors.push("Equipe uma arma válida; armas comuns sem Perícia usam dado reduzido. Armas de fogo e focos seguem regras próprias.");
  else dice.forEach((sides,index)=>pool.push({id:"equipment:"+item.id+":"+index,group:"equipment",key:item.name,sides,baseSides:sides}));
 }
 if(draft.potionResearch&&(!ownsSkill("pesquisa-avancada-pocoes")||skillReq("pesquisa-avancada-pocoes")||draft.maosLeves||draft.mode==="conjuracao"||draft.shieldThrowId))
  errors.push("Pesquisa Avançada em Poções concede +1E somente para criar poções; exige Perícia válida e teste não mágico.");
 if(draft.stealthAttack){
  const weapon=state.items.find(x=>x.id===draft.equipmentId);
  const weaponDice=weapon&&combatItem(weapon,"armas");
  if(!ownsSkill("golpe-furtivo")||skillReq("golpe-furtivo")||draft.mode!=="armas"||!usingDiscipline()||
   !weapon||weapon.type!=="arma"||!weaponTrained(weapon)||!weaponDice?.length||draft.shieldThrowId||draft.cravarRemovalShieldId||
   draft.maosLeves||draft.shieldRaise)
   errors.push("Golpe Furtivo exige ataque furtivo com Disciplina e arma equipada/habilitada; não vale para foco, escudo ou magia.");
  else pool.push({id:"golpe-furtivo:"+weapon.id,group:"equipment",key:weapon.name+" · Golpe Furtivo",sides:weaponDice[0],baseSides:weaponDice[0],stealthBonus:true});
 }
 if(draft.fulminante){
  const weapon=state.items.find(it=>it.id===draft.equipmentId);
  const ranged=!!weapon&&(weapon.properties||[]).includes("À Distância")||
   /^(arco|besta|zarabatana)/i.test(weapon?.name||"");
  const armed=weapon?.type==="arma"&&weapon.equipped&&!weapon.firearm&&weaponTrained(weapon)&&!!combatItem(weapon,"armas").length;
  const unarmed=!draft.equipmentId&&ownsSkill("pugilismo")&&!draft.attackThrown;
  const valid=draft.mode==="armas"&&usingDiscipline()&&!draft.shieldThrowId&&!draft.shieldRaise&&!draft.maosLeves&&!draft.cravarRemovalShieldId&&
   (draft.fulminante==="golpe-fulminante"?(unarmed||(armed&&!ranged&&!draft.attackThrown)):
    draft.fulminante==="disparo-fulminante"&&armed&&(ranged||(draft.attackThrown&&ownsSkill("maestria-arremesso-armas"))));
  if(!ownsSkill(draft.fulminante)||!valid||skillReq(draft.fulminante))
   errors.push("Fulminante exige Disciplina e Perícia adquirida, arma compatível ou Pugilismo desarmado.");
  else{
   const source=draft.base,grade=effectiveGrade(source.group,source.key);
   const step=!!draft.step&&key(source)===selectedStep&&grade<6;
   const effective=Math.min(6,grade+Number(step)+1);
   const first=pool.findIndex(d=>d.group===source.group&&d.key===source.key);
   const count=pool.filter(d=>d.group===source.group&&d.key===source.key).length;
   const raised=dataDice(source.group,effective).map((sides,index)=>({id:key(source)+":"+index,group:source.group,key:source.key,sides,baseSides:sides,temporaryStep:step,fulminante:true}));
   pool.splice(first,count,...raised);
  }
 }
 if(draft.domarActivate&&(!state.smallCompanion?.present||!ownsSkill("domar-criatura-pequena")))
  errors.push("Auxílio do companheiro requer criatura Pequena domesticada presente.");
 if(draft.asura||draft.sphereShot){
  const force=pool.filter(d=>d.group==="attr"&&d.key==="forca");
  const weapon=state.items.find(item=>item.id===draft.equipmentId);
  const melee=!draft.equipmentId||(weapon?.type==="arma"&&weapon.equipped&&!weapon.firearm&&!(weapon.properties||[]).includes("À Distância")&&Number(weapon.range||1)<=2);
  if(!ownsSkill("invocar-esfera-espiritual")||skillReq("invocar-esfera-espiritual")||sphereCount()<1||!usingDiscipline()||draft.mode!=="armas"||draft.shieldThrowId||draft.cravarRemovalShieldId||draft.maosLeves||draft.magicElement||draft.shieldRaise||draft.potionResearch||!force.length||draft.extraKeep||draft.asura&&draft.sphereShot)
   errors.push("Golpe espiritual exige esferas, Disciplina + Força e retenção gratuita sem duplicação.");
  if(draft.asura&&(!melee||state.courage<1||state.spiritualSpheres.createdThisRound>0))errors.push("Asura exige golpe corpo a corpo, esferas preparadas antes e 1 Coragem de ativação.");
  if(draft.sphereShot&&(!ownsSkill("disparo-esferas-espirituais")||skillReq("disparo-esferas-espirituais")||draft.equipmentId||draft.fulminante))errors.push("Disparo espiritual exige Perícia adquirida, sem arma ou Fulminante de arma.");
  if(force.length)force[force.length-1].asuraSpecial=true;
 }
 if(pool.length>9)errors.push("A pilha ultrapassa o limite de 9 dados rolados.");
  if(!validD20Pool(pool))errors.push("Máximo de um d20 comum; conjurações extraordinárias admitem até três d20, exclusivamente do Atributo de conjuração.");
 const shot=prepareShot();if(!shot.ok)errors.push(shot.error);
 const spellCost=draft.mode==="conjuracao"&&draft.magicElement?magicCourageCost():0;
 if(draft.characteristic&&!weaponCharacteristicOptions().includes(draft.characteristic))errors.push("Característica não habilitada para a arma atual.");
 const totalPreparationCost=weaponCharacteristicCost()+Number(shot.cost||0)+retentionCourage(draft)+Number(draft.step)+Number(!!draft.fulminante)+Number(!!draft.domarActivate)+spellCost+Number(!!draft.shieldThrowId)+Number(!!draft.asura)+
  lifeStage().coragem;
 if(totalPreparationCost>5)errors.push("Máximo de 5 Coragens por rolagem, incluindo Grau, amplificação e condição.");
 
 if(totalPreparationCost>state.courage)errors.push("Coragem insuficiente para a magia e os custos de preparação.");
 if(draft.de<0||draft.de>30)errors.push("DE deve ficar entre 0 e 30.");
 if(draft.cravarRemovalShieldId){
  const shield=state.items.find(it=>it.id===draft.cravarRemovalShieldId&&it.type==="escudo"&&it.embeddedWeapon);
  if(!shield)errors.push("Escudo sem arma cravada para retirar.");
  if(!Number.isInteger(draft.de)||draft.de<1||draft.de>6)errors.push("Retirar Cravar exige DE de 1 a 6, correspondente ao Grau da arma.");

  if(![draft.base,draft.attribute,draft.third].some(src=>src&&((src.group==="attr"&&["forca","vigor","destreza"].includes(src.key))||(src.group==="practice"&&src.key==="atletismo"))))
   errors.push("Combine aptidões incluindo Força, Destreza, Atletismo ou Vigor; não são permitidas fontes isoladas.");
  if(draft.weightEnabled||draft.shieldRaise||draft.equipmentId||draft.trevas)
   errors.push("Retirar Cravar é teste de remoção, sem afinidade de ataque, equipamento de ataque nem defesa simultânea.");
 }
 return{errors,pool};
}
function prepareShot(){
 const weapon=draft.mode==="armas"&&draft.base?.key==="armas_conjuracao"&&!draft.shieldRaise&&!draft.shieldThrowId?state.items.find(x=>x.id===draft.equipmentId&&x.equipped):null;
 const multiple=Number(draft.multipleShotCost||0);
 if(multiple&&(!Number.isInteger(multiple)||multiple<1||multiple>5||!ownsSkill("disparo-multiplo")||skillReq("disparo-multiplo")||!projectileFamily(weapon)||draft.attackThrown||draft.asura||draft.sphereShot))return {ok:false,error:"Disparo Múltiplo exige Perícia e arma com munição controlada; outros casos, use resolução manual."};
 if(!projectileFamily(weapon))return {ok:true,items:state.items,shot:null,cost:0};
 const [id,type]=String(draft.shotChoice||"").split("|");
 const plan=planShot(state.items,weapon,id,type,multiple?1+2*multiple:1);
 if(!plan.ok)return plan;
 if(draft.shotActivate&&(!ownsSkill("armas-longo-alcance")||skillReq("armas-longo-alcance")))return {ok:false,error:"Ativar característica do projétil exige Armas de Longo Alcance."};
 if(draft.shotActivate&&type==="Convencional")return {ok:false,error:"Projétil convencional da Funda não possui característica ativa."};
 if(draft.shotActivate&&type==="Perfurante")return {ok:false,error:"Perfurante causa dano convencional, sem característica ativa de Ruptura."};
 if(draft.shotActivate&&type==="Cravar"&&multiple)return {ok:false,error:"Cravar com Disparo Múltiplo: no playtest, somente o alvo principal pode receber Cravar. Resolva a combinação manualmente."};
 return {...plan,multiple,cost:Number(!!draft.shotActivate)+multiple,effect:draft.shotActivate?(projectileFamily(weapon)==="zarabatana"?"Envenenar":type):""};
}
// A prévia usa as fontes da própria ação; não eleva um dado isolado ou equipamento.
function previewElevationSource(id){
 return [draft.base,draft.attribute,draft.third].find(source=>source&&key(source)===id&&Object.hasOwn(SOURCE_PROPS,source.group)&&effectiveGrade(source.group,source.key)<6)||null;
}
function togglePreviewElevation(id){
 if(state.pending||editMode||!previewElevationSource(id))return;
 const selected=draft.step&&draft.stepSourceId===id;
 if(!selected&&state.courage<1){toast("Elevar uma Aptidão exige 1 Coragem.");return;}
 draft.step=!selected;draft.stepSourceId=selected?"":id;
 renderSources();renderComposer();
}
function previewDiceMarkup(pool){
 // Na ficha jogável, os grupos clicáveis elevam uma fonte; a retenção continua individual.
 if(viewMode==="sheet"&&!NPC_MODE)return compactElevationDice(pool);
 const selectedId=draft.step?draft.stepSourceId:"";
 const seen=new Set();
 return pool.map(d=>{
  const id=key(d),source=previewElevationSource(id),selected=!!source&&selectedId===id;
  const first=!seen.has(id);seen.add(id);
  const title=label(d.group,d.key),die=dieIcon(d.sides)+' d'+d.sides+' <span>'+esc(title)+'</span>';
  if(!source||editMode||viewMode==="sheet")return '<span class="fp-pool-die fp-preview-static fp-die-d'+d.sides+(selected?' is-elevated':'')+'" title="'+esc(title+(selected?" · fonte elevada nesta rolagem":viewMode==="sheet"?" · dado da pilha":d.group==="equipment"||d.group==="magic"?" · dado de equipamento ou magia, sem elevação de fonte por este atalho":" · fonte no limite ou indisponível"))+'">'+die+'</span>';
  const grade=state[SOURCE_PROPS[source.group]]?.[source.key]||0;
  const effect=selected?"Clique novamente para cancelar a elevação.": "Elevar "+title+" em 1 Grau por 1 Coragem. Todos os dados desta fonte são recalculados.";
  const marker=first?(selected?'<span class="fp-preview-cost">'+codexIcon("status-coragem")+'<b>1</b></span>':'<span class="fp-preview-up" aria-hidden="true">↑</span>'):"";
  return '<button type="button" class="fp-pool-die fp-preview-elevate fp-die-d'+d.sides+(selected?' is-elevated':'')+'" data-action="preview-elevate" data-id="'+esc(id)+'" aria-pressed="'+selected+'" aria-label="'+esc((selected?"Cancelar elevação de ":"Elevar ")+title+" · d"+d.sides+" · 1 Coragem")+'" title="'+esc(effect)+'">'+die+marker+'</button>';
 }).join("");
}
// Compara a pilha inteira, priorizando dados superiores (d20, d12, d10, d6, d4).
function poolQuality(pool){return [20,12,10,6,4].map(n=>pool.filter(d=>d.sides===n).length);}
function comparePoolQuality(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;}
function elevationCandidates(){
 if(!draft.base||!draft.attribute||state.pending||editMode||state.courage<1)return [];
 const previous={step:draft.step,stepSourceId:draft.stepSourceId};
 try{
  draft.step=false;draft.stepSourceId="";
  const baseline=buildPool(),quality=poolQuality(baseline.pool);
  if(baseline.errors.some(e=>e.includes("Coragem insuficiente")||e.includes("Máximo de 5 Coragens")))return [];
  const candidates=[];
  for(const source of [draft.base,draft.attribute,draft.third].filter(Boolean)){
   const id=key(source);if(!previewElevationSource(id))continue;
   const types=[...new Set(baseline.pool.filter(d=>d.group===source.group&&d.key===source.key).map(d=>d.sides))];
   if(!types.length)continue;
   draft.step=true;draft.stepSourceId=id;
   const candidate=buildPool();
   if(candidate.pool.length>9||!validD20Pool(candidate.pool)||candidate.errors.some(e=>!baseline.errors.includes(e)))continue;
   const q=poolQuality(candidate.pool);
   if(comparePoolQuality(q,quality)<=0)continue;
   candidates.push({id,source,quality:q,types});
  }
  return candidates.sort((a,b)=>comparePoolQuality(b.quality,a.quality));
 }finally{Object.assign(draft,previous);}
}
function compactElevationChoice(sides,pool,candidates){
 const selected=draft.step?candidates.find(c=>c.id===draft.stepSourceId):null;
 if(selected&&pool.some(d=>d.sides===sides&&d.group===selected.source.group&&d.key===selected.source.key))return {candidate:selected,cancel:true};
 const candidate=candidates.find(c=>c.types.includes(sides)&&pool.some(d=>d.sides===sides&&d.group===c.source.group&&d.key===c.source.key));
 return candidate?{candidate,cancel:false}:null;
}
function compactElevationDice(pool){
 const candidates=elevationCandidates(),selected=draft.step?candidates.find(c=>c.id===draft.stepSourceId):null;
 return compactDiceCounts(pool.map(d=>d.sides)).map(({sides,count})=>{
  const choice=compactElevationChoice(sides,pool,candidates),cls="fp-compact-die fp-die-d"+sides,contents='<b>'+count+'</b>'+dieIcon(sides);
  if(!choice)return '<span class="'+cls+'" role="img" aria-label="'+count+' dado(s) d'+sides+'" title="'+count+'d'+sides+'">'+contents+'</span>';
  const name=label(choice.candidate.source.group,choice.candidate.source.key);
  const hint=choice.cancel?"Cancelar elevação de "+name:"Elevar "+name+" em 1 Grau por 1 Coragem";
  return '<button type="button" class="'+cls+' fp-dice-elevation'+(choice.cancel?' is-elevated':'')+'" data-action="elevate-dice-group" data-id="'+sides+'" aria-pressed="'+choice.cancel+'" aria-label="'+esc(count+'d'+sides+' · '+hint)+'" title="'+esc(hint)+'">'+contents+'<small class="fp-dice-elevation-mark" aria-hidden="true">'+(choice.cancel?"✓":"↑")+'</small></button>';
 }).join("")+(selected?'<small class="fp-dice-elevation-hint is-selected">'+esc(label(selected.source.group,selected.source.key))+' +1G · 1 Coragem</small>':candidates.length?'<small class="fp-dice-elevation-hint">Toque no dado para elevar +1G · 1 Coragem</small>':"");
}
function compactCourageControls(pool){
 const highest=Math.max(4,...pool.map(d=>d.sides));
 const extra=!!draft.extraKeep,spiritual=isSpiritualStrike(draft);
 const keepBlocked=spiritual||keepLimit(false)===keepLimit(true)||(!extra&&state.courage<1);
 const keep='<button type="button" class="fp-secondary fp-roll-tool" data-action="source-extra-keep" aria-pressed="'+extra+'"'+(keepBlocked?' disabled':'')+' aria-label="Manter mais um dado por 1 Coragem" title="Manter um dado adicional por 1 Coragem">'+
  '<span class="fp-keep-benefit">Manter +1 <span class="fp-keep-die">'+dieIcon(highest)+'</span></span><span class="fp-keep-cost">'+codexIcon("status-coragem")+'<small>1</small></span></button>';
 return '<div class="fp-source-roll-controls fp-compact-courage-controls">'+keep+'</div>';
}
function renderSourceRollControls(){
 const root=$("source-roll-controls");if(!root)return;
 if(editMode||(!NPC_MODE&&viewMode==="sheet")){root.innerHTML="";return;}
 const locked=!!state.pending||!draft.base||!draft.attribute;
 const extra=!!draft.extraKeep,spiritual=isSpiritualStrike(draft);
 root.innerHTML='<button type="button" class="fp-secondary fp-roll-tool" data-action="source-extra-keep" aria-pressed="'+extra+'"'+(locked||spiritual||keepLimit(false)===keepLimit(true)||(!extra&&state.courage<1)?' disabled':'')+' title="Manter um dado adicional por 1 Coragem">'+codexIcon("status-coragem")+' <span>Manter +1</span><small>1</small></button>';
}
function weaponEffectButtons(item,plan=draft,s=state){
 const options=weaponCharacteristicOptions(plan,s),candidates=weaponEffectCandidates(item),skill=weaponCharacteristicSkill(item),skillName=SKILLS.find(x=>x[0]===skill)?.[1]||"Perícia de Armas correspondente";
 const cost=weaponMasteryCanActivate(item,s)?0:1;
 const reason=!skill?"Sem habilitação de arma correspondente.":!ownsSkill(skill,s)?"Adquira "+skillName+" para ativar.":skillReq(skill,s)||"Indisponível nesta ação.";
 return '<section class="fp-weapon-effect-preparation" aria-label="Ativar característica da arma"><strong>Ativar efeito da arma</strong>'+
 (candidates.length?'<div class="fp-weapon-effect-buttons">'+candidates.map(x=>{
  const active=plan.characteristic===x,enabled=options.includes(x);
  return '<button type="button" class="fp-secondary fp-weapon-effect-button'+(active?' is-selected':'')+'" data-action="weapon-effect-toggle" data-id="'+esc(x)+'" aria-pressed="'+active+'"'+(!enabled?' disabled title="'+esc(reason)+'"':"")+'><span>'+esc(x)+'</span><small>'+ (active?'✓ · ':"")+cost+' '+(cost===1?'Coragem':'Coragem · Especialização')+'</small></button>';
 }).join("")+'</div>'+(options.length?'<small>'+ (plan.characteristic?'Efeito declarado; toque novamente para desativar.':'Toque no efeito para declarar antes de rolar.')+' O efeito aplica-se no acerto.</small>':'<small>'+esc(reason)+'</small>'):'<small>Esta arma não possui característica ativa disponível neste rolador.</small>')+'</section>';
}
function renderComposer(){
 const box=$("composer-content"),stat=$("composer-status"),contextual=$("rpg-contextual-roll");
 if(contextual){contextual.hidden=true;contextual.innerHTML="";}
 const condition=$("rpg-action-situation");if(condition){condition.innerHTML=Object.entries(SITUATIONS).map(([k,v])=>'<option value="'+k+'">'+esc(v[0])+'</option>').join("");condition.value=draft.situation;condition.dataset.situation=draft.situation;condition.disabled=!!state.pending||editMode;}
 const modifiersOpen=!!box.querySelector("details.fp-roll-extras[open]");
 if(!state.pending&&draft.step){const valid=!NPC_MODE&&viewMode==="sheet"?elevationCandidates().some(c=>c.id===draft.stepSourceId):!!previewElevationSource(draft.stepSourceId);if(!valid){draft.step=false;draft.stepSourceId="";}}
 syncQuickSkillSelections();syncGearSelections();renderMagicZone();renderSourceRollControls();syncRpgSessionTools();renderTempEffects();
 if(!state.pending&&viewMode==="sheet"&&!editMode)renderSources();
 if(state.pending){stat.textContent="Rolagem pendente";box.innerHTML=renderPending();return;}
 if(!draft.base){
  stat.textContent=draft.attribute?"Escolha a Base":"Selecione suas fontes";
  const chosen=draft.attribute?'<p><strong>'+esc(label(draft.attribute.group,draft.attribute.key))+'</strong> já está selecionado. Agora escolha uma Prática ou Conhecimento para definir a Base.</p>':
   '<p>Clique nos dados de um Atributo e de uma Prática ou Conhecimento. A ordem é livre.</p>';
  box.innerHTML='<div class="fp-empty fp-roll-idle"><h4>Selecione as Aptidões</h4>'+chosen+'</div>'+
   (state.history.length?'<p class="fp-caption">Última ação: '+esc(state.history[0].name)+' · '+esc(state.history[0].outcome)+'</p>':"");
  return;
 }
 stat.textContent=draft.attribute?"Revisar antes de rolar":"Escolha um Atributo";
 const step='<div class="fp-selection-steps"><div class="fp-step-box base"><small>01 · BASE</small><strong>'+esc(label(draft.base.group,draft.base.key))+'</strong></div>'+
 '<div class="fp-step-box attr"><small>02 · '+(draft.maosLeves?"FURTIVIDADE":"ATRIBUTO")+'</small><strong>'+(draft.attribute?esc(label(draft.attribute.group,draft.attribute.key)):"Selecione...")+'</strong></div>'+
 '<div class="fp-step-box third"><small>03 · COMPLEMENTO</small><strong>'+(draft.third?esc(label(draft.third.group,draft.third.key)):"Opcional")+'</strong></div></div>';
 if(!draft.attribute){
  box.innerHTML=step+'<p class="fp-prepare-description">Escolha um Atributo na coluna à esquerda para completar a ação.</p>'+
   '<div class="fp-composer-actions"><button type="button" class="fp-secondary" data-action="clear">Limpar seleção</button></div>';return;
 }
 if((NPC_MODE||viewMode!=="sheet")&&usingDiscipline()&&!draft.maosLeves&&!draft.shieldThrowId&&!draft.shieldRaise&&!draft.equipmentManual&&!draft.equipmentId&&!(draft.mode==="conjuracao"&&draft.magicElement)){
  const eligible=state.items.filter(x=>combatItem(x,draft.mode).length>0);
  if(eligible.length===1)draft.equipmentId=eligible[0].id;
 }
 syncGearSelections();
 if(!NPC_MODE&&viewMode==="sheet"){if(!druidActive())draft.weightEnabled=false;if(draft.characteristic&&!weaponCharacteristicOptions().includes(draft.characteristic))draft.characteristic="";}
 const {errors,pool}=buildPool(),cost=weaponCharacteristicCost()+Number(prepareShot().cost||0)+retentionCourage(draft)+Number(draft.step)+Number(!!draft.fulminante)+Number(!!draft.domarActivate)+(draft.mode==="conjuracao"&&draft.magicElement?magicCourageCost():0)+Number(!!draft.shieldThrowId)+Number(!!draft.asura)+lifeStage().coragem;
 syncSourcePool(pool);
 const removalShield=draft.cravarRemovalShieldId?
  state.items.find(it=>it.id===draft.cravarRemovalShieldId&&it.type==="escudo"&&it.embeddedWeapon):null;
 const removalHint=draft.cravarRemovalShieldId?
  '<div class="fp-alert"><strong>RETIRAR CRAVAR — '+esc(removalShield?.name||"Escudo")+'</strong><p>Combine Disciplina ou Atletismo com Força, Vigor ou Destreza. A DE corresponde ao Grau da arma cravada (G1–G6). Informe o Grau da arma no campo DE.</p>'+

  '<p>Uma rolagem de retirada não é ataque, não causa dano e só remove a condição ao vencer a DE.</p></div>':"";
 const isShared=draft.base.group==="practice"&&draft.base.key==="armas_conjuracao";
 const usage=isShared?(draft.mode==="conjuracao"?((()=>{const m=modularMagic(),known=magicKnownElements(),name=id=>known.find(([key])=>key===id)?.[1]||id;return m.shield?"Escudo Arcano · "+m.elements.map(name).join(" + "):name(m.primaryElement)||"Selecione um elemento";})()):(state.items.find(x=>x.id===(draft.shieldThrowId||draft.equipmentId))?.name||(draft.shieldRaise?"Levantar Escudo":"Disciplina"))):label(draft.base.group,draft.base.key);
 const canTrevas=false; // Manifestações de Trevas agora são componentes declarados.
 const select=(field,values,selected)=>'<select data-option="'+field+'">'+values.map(([id,name])=>'<option value="'+id+'"'+(selected===id?" selected":"")+'>'+esc(name)+'</option>').join("")+'</select>';
 const modes=[["armas","Disciplina — Armas"],["conjuracao","Disciplina — Conjuração"]];
 const weight=[["leve","Leve"],["medio","Média"],["pesado","Pesada / Muito Pesada"]];
 const selectedItem=state.items.find(x=>x.id===draft.equipmentId);
 const throwingShield=!!draft.shieldThrowId;
 const spellSelection=draft.mode==="conjuracao"&&!!draft.magicElement;
 const gearOptions=throwingShield||spellSelection?"":
  usingDiscipline()?'<label class="fp-form-field full">Arma (dado reduzido sem a Perícia correspondente)'+
   select("equipmentId",[["","Sem dado adicional"],...state.items.filter(x=>x.equipped&&x.type==="arma")
     .map(x=>[x.id,x.name+(x.range?" · "+effectiveWeaponRange(x)+" m":"")+(combatItem(x,draft.mode).length?" · "+combatItem(x,draft.mode).map(n=>"d"+n).join("+"):" · Perícia não habilitada")])],draft.equipmentId)+
   '</label>':"";
 const shots=projectileFamily(selectedItem)&&draft.mode==="armas"&&!draft.shieldRaise&&!throwingShield?shotChoices(state.items,selectedItem):[];
 const shotFields=projectileFamily(selectedItem)&&draft.mode==="armas"&&!draft.shieldRaise&&!throwingShield?'<label class="fp-form-field full">Projétil (consome '+(draft.multipleShotCost?1+2*Number(draft.multipleShotCost):1)+' ao rolar) '+select("shotChoice",[["","Selecione a munição"],...shots.map(x=>[x.id+"|"+x.type,x.label])],draft.shotChoice)+'</label>'+
 (ownsSkill("disparo-multiplo")&&!skillReq("disparo-multiplo")?'<label class="fp-form-field full">Disparo Múltiplo · Coragem (0 = não ativar) <input type="number" min="0" max="5" data-option="multipleShotCost" value="'+Number(draft.multipleShotCost||0)+'"></label><p class="fp-caption">+1E por Coragem, consumo de 3 + 2 por Coragem adicional; DE acumulada e alvos adicionais no comparador.</p>':"")+
 (projectileFamily(selectedItem)!=="funda"&&ownsSkill("armas-longo-alcance")&&!skillReq("armas-longo-alcance")?'<label class="fp-checkline full"><input type="checkbox" data-option="shotActivate"'+(draft.shotActivate?' checked':'')+'> Ativar característica do projétil por 1 Coragem (Zarabatana: somente com dardo preparado)</label>':""):'';
 const carriedShield=state.items.find(it=>it.type==="escudo"&&it.equipped);
 const shieldRaiseChoice=isShared&&draft.mode==="armas"&&carriedShield&&!throwingShield&&!draft.maosLeves?
  '<label class="fp-checkline full"><input type="checkbox" data-option="shieldRaise"'+
  (draft.shieldRaise?" checked":"")+'> Levantar Escudo físico'+
  (carriedShield.embeddedWeapon?' (arma cravada: −1E nesta ação)':'')+'</label>':"";
 const stealthCheckbox=ownsSkill("golpe-furtivo")&&isShared&&draft.mode==="armas"&&!draft.maosLeves&&!throwingShield?
  '<label class="fp-checkline full"><input type="checkbox" data-option="stealthAttack"'+(draft.stealthAttack?' checked':'')+'> Golpe Furtivo: ataque furtivo (+1 dado da arma equipada)</label>':"";
 const potionCheckbox=ownsSkill("pesquisa-avancada-pocoes")&&!draft.maosLeves&&draft.mode!=="conjuracao"?
  '<label class="fp-checkline full"><input type="checkbox" data-option="potionResearch"'+(draft.potionResearch?' checked':'')+'> Pesquisa Avançada em Poções: criação de poção (+1E; não vale em outras ações)</label>':"";
 const asuraControls=ownsSkill("invocar-esfera-espiritual")&&isShared&&draft.mode==="armas"&&!draft.maosLeves&&!throwingShield?
  '<label class="fp-checkline full"><input type="checkbox" data-option="asura"'+(draft.asura?' checked':'')+((sphereCount()<1||state.courage<1||state.spiritualSpheres.createdThisRound>0||draft.sphereShot)&&!draft.asura?' disabled':'')+'> Punho Supremo de Asura: todas as esferas + 1 Coragem de ativação; +1 dado mantido automaticamente, sem custo de retenção.</label>'+
  (ownsSkill("disparo-esferas-espirituais")?'<label class="fp-checkline full"><input type="checkbox" data-option="sphereShot"'+(draft.sphereShot?' checked':'')+((sphereCount()<1||draft.asura)&&!draft.sphereShot?' disabled':'')+'> Disparo de Esferas Espirituais: todas as esferas, longo alcance e +1 dado mantido automaticamente, sem custo de retenção.</label>':""):"";
 // Elevação externa continua disponível via efeitos normais, sem campo manual de preparação.
 const fulminanteSkills=[
  ["golpe-fulminante","Golpe Fulminante"],["disparo-fulminante","Disparo Fulminante"]
 ].filter(([id])=>ownsSkill(id));
 const fulminanteControls=fulminanteSkills.length&&isShared&&draft.mode==="armas"?
  '<label class="fp-form-field full">Técnica Fulminante (1 Coragem, Disciplina +1 Grau) '+
  select("fulminante",[["","Não ativar"],...fulminanteSkills],draft.fulminante)+'</label>':"";
 const thrownControl=draft.fulminante==="disparo-fulminante"&&ownsSkill("maestria-arremesso-armas")?
  '<label class="fp-checkline full"><input type="checkbox" data-option="attackThrown"'+(draft.attackThrown?' checked':'')+'> Ataque de arremesso</label>':"";
 const companionControl=ownsSkill("domar-criatura-pequena")&&state.smallCompanion?.present?
  '<label class="fp-checkline full"><input type="checkbox" data-option="domarActivate"'+
  (draft.domarActivate?' checked':'')+'> Auxílio de '+esc(state.smallCompanion.name||"criatura Pequena")+
  ': 1 Coragem neste turno, +1A; serpente envenena alvo em Sangramento (estado manual)</label>':"";
 // Os atalhos selecionam pelos mesmos campos e eventos do compositor; não repetimos a interface de ativação.
 const quickInputs='<div hidden aria-hidden="true">'+fulminanteControls+companionControl+asuraControls+potionCheckbox+stealthCheckbox+shieldRaiseChoice+'</div>';
 const checks=thrownControl+(isSpiritualStrike(draft)?'<p class="fp-alert"><strong>Retenção espiritual automática:</strong> +1 dado mantido sem gastar Coragem (até '+strikeKeepLimit(draft)+' dados).</p>':viewMode==="sheet"?"":'<label class="fp-checkline full fp-courage-choice"><input type="checkbox" data-option="extraKeep"'+(draft.extraKeep?" checked":"")+'><span><strong>Manter +1 dado</strong><small>Aumenta a retenção desta rolagem.</small></span><span class="fp-roll-cost">'+codexIcon("status-coragem")+'<b>1</b></span></label>')+

 (throwingShield?"":'<label class="fp-checkline full" title="Compare o ataque com a armadura ou porte do alvo, quando pertinente."><input type="checkbox" data-option="weightEnabled"'+(draft.weightEnabled?" checked":"")+'><span><strong>Afinidade de peso</strong></span></label>')+
 (canTrevas?'<label class="fp-checkline full"><input type="checkbox" data-option="trevas"'+(draft.trevas?" checked":"")+'> Usar técnica de Trevas (+2P antes da DE; 1 Coragem no acerto)</label>':"")+
 "";
 const throwDetails=throwingShield?'<div class="fp-alert"><strong>ESCUDO BUMERANGUE — '+esc(state.items.find(it=>it.id===draft.shieldThrowId)?.name||"Escudo")+'</strong><p>Lançamento: 1 Coragem; Disciplina + Atributo(s), até 8 m, sem dado adicional de escudo. No acerto, dano físico normal, características da peça conforme custos/gatilhos e retorno no mesmo turno. Na falha, queda conforme Arremesso de Armas.</p><label class="fp-form-field">Distância do alvo (m) <input type="number" data-option="shieldThrowMeters" min="1" max="8" value="'+draft.shieldThrowMeters+'"></label></div>':"";
 const gearMode=isShared&&!draft.maosLeves?'<label class="fp-form-field full">Modalidade '+select("mode",modes,draft.mode)+'</label>':"";
 const gearPrepared=isShared&&!draft.maosLeves&&(draft.equipmentId||draft.shieldRaise||throwingShield||spellSelection);
 const compactPlayer=viewMode==="sheet"&&!NPC_MODE;
 const contextualGear=compactPlayer?"":NPC_MODE?gearMode+gearOptions:(gearPrepared?"":gearMode)+(spellSelection?gearOptions:"");
 const naturalWeightControl=druidActive()&&draft.mode!=="conjuracao"?'<div class="fp-form-grid"><label class="fp-checkline full"><input type="checkbox" data-option="weightEnabled"'+(draft.weightEnabled?" checked":"")+'> Ataque natural · '+esc(balance())+'</label>'+(draft.weightEnabled?'<label class="fp-form-field">Peso do alvo '+select("targetWeight",[["leve","Leve"],["medio","Médio"],["pesado","Pesado"]],draft.targetWeight)+'</label>':"")+'</div>':"";
 const options=naturalWeightControl+quickInputs+throwDetails+(draft.maosLeves?'<div class="fp-alert"><strong>MÃOS LEVES:</strong> exceção exclusiva de Disciplina + Furtividade. DE inimiga + Grau do item + peso somente se equipado. Não é ataque nem causa dano; o Narrador confirma retirada do item.</div>':"")+
 '<div class="fp-form-grid">'+(draft.maosLeves?"":contextualGear+(compactPlayer?"":shotFields))+
 (!compactPlayer||draft.cravarRemovalShieldId?'<label class="fp-form-field">Dificuldade de Êxito <input data-option="de" type="number" min="0" max="30" value="'+draft.de+'"></label>':"")+
 (!compactPlayer?'<label class="fp-form-field full fp-action-situation-label">Vantagens e desvantagens '+select("situation",Object.entries(SITUATIONS).map(([k,v])=>[k,v[0]]),draft.situation)+'</label>':"")+
 (compactPlayer&&state.personalSituation&&state.personalSituation!=="normal"?'<p class="fp-caption full">Estado pessoal: '+esc(SITUATIONS[state.personalSituation]?.[0]||"Normal")+' · registro separado; considere na resolução com o Narrador.</p>':"")+
 (!compactPlayer&&draft.weightEnabled?'<label class="fp-form-field">Peso tático do ataque '+select("attackWeight",[["leve","Leve"],["medio","Médio"],["pesado","Pesado"]],draft.attackWeight)+'</label><label class="fp-form-field">Armadura do alvo humanoide (ou porte de criatura) '+select("targetWeight",weight,draft.targetWeight)+'</label>':"")+
 removalHint+'</div>'+(!compactPlayer&&checks?'<details class="fp-roll-extras fp-roll-extras-visible" data-roll-extras aria-label="Modificadores adicionais"'+(modifiersOpen||draft.weightEnabled||draft.strengthBlessing||draft.attackThrown||isSpiritualStrike(draft)?' open':'')+'><summary>Modificadores adicionais</summary><div class="fp-form-grid">'+checks+'</div></details>':"");
 if(compactPlayer&&contextual){const content=shotFields+thrownControl;contextual.hidden=!content;contextual.innerHTML=content?'<div class="fp-form-grid">'+content+'</div>':"";}
 const weaponEffectMarkup=compactPlayer&&draft.mode==="armas"&&selectedItem?.type==="arma"&&!projectileFamily(selectedItem)&&!draft.shieldRaise&&!draft.shieldThrowId&&draft.characteristic?'<div class="fp-weapon-effect-summary"><strong>Efeito declarado: '+esc(draft.characteristic)+'</strong><small>'+weaponCharacteristicCost()+' Coragem · ativado em Perícias ativas</small></div>':"";

 const elevated=previewElevationSource(draft.step?draft.stepSourceId:"");
 const extraDice=pool.filter(d=>![draft.base,draft.attribute,draft.third].some(src=>src&&src.group===d.group&&src.key===d.key));
 const elevationGuide=viewMode==="sheet"&&!NPC_MODE?'<div class="fp-elevation-guide">'+(elevated?'<span><strong>'+esc(label(elevated.group,elevated.key))+' +1 Grau</strong> · 1 Coragem nesta rolagem</span><button type="button" class="fp-secondary" data-action="preview-elevate" data-id="'+esc(key(elevated))+'">Cancelar</button>':'<span><strong>Elevar +1G</strong> · selecione uma Aptidão da combinação e use ↑ +1G por 1 Coragem.</span>')+'</div>':"";
 const poolHTML='<div class="fp-preview-heading"><strong>'+(compactPlayer?"Dados":"Prévia dos dados")+'</strong>'+(compactPlayer?compactCourageControls(pool):"")+'</div>'+(viewMode==="sheet"?"":'<p class="fp-preview-hint">Toque em um dado para elevar sua fonte em 1 Grau.</p>')+'<div class="fp-pill-row fp-preview-dice">'+previewDiceMarkup(pool)+'</div>'+(viewMode==="sheet"?"":elevationGuide)+rollModifierMarkup();
 const tabHint=!NPC_MODE&&viewMode==="sheet"&&sheetPage==="play"&&draft.mode==="conjuracao"&&draft.magicElement?'<p class="fp-caption">Conjuração preparada. <button type="button" class="fp-secondary" data-sheet-page="spells">Abrir composição</button></p>':!NPC_MODE&&viewMode==="sheet"&&sheetPage==="spells"&&draft.mode==="armas"&&draft.equipmentId?'<p class="fp-caption">Ataque preparado. <button type="button" class="fp-secondary" data-sheet-page="play">Abrir ações</button></p>':"";
 const actionSituation=compactPlayer?'<div class="fp-roll-situation"><label for="fp-roll-action-situation"><strong>Condição da rolagem</strong></label><select id="fp-roll-action-situation" data-option="situation" data-situation="'+esc(draft.situation)+'" aria-label="Condição da rolagem">'+Object.entries(SITUATIONS).map(([k,v])=>'<option value="'+k+'"'+(draft.situation===k?' selected':'')+'>'+esc(v[0])+'</option>').join("")+'</select><small>Declare a condição final com o Narrador, considerando a afinidade da arma com o alvo e as Perícias. Não é necessário informar o peso do alvo.</small></div>':"";
 box.innerHTML=(viewMode==="sheet"?"":step)+'<div class="fp-prepare-title">'+esc(usage)+'</div>'+tabHint+
 actionSituation+options+weaponEffectMarkup+(!compactPlayer&&ownsSkill("manejo-perfeito")?'<p class="fp-caption"><strong>Manejo Perfeito:</strong> com arma equipada, declare a afinidade de peso contra o alvo para aplicar Vantagem Absoluta (substitui +1A natural). Se a condição já for Vantagem Absoluta, aplica Vantagem Extrema: +2 Êxitos no total (não +3E).</p>':"")+'<p class="fp-caption" style="margin-top:10px">Pilha: '+pool.length+'/9 dados · Retenção: '+(viewMode==="sheet"?strikeKeepLimit(draft):draft.asura||draft.sphereShot?keepLimit(true)+' (retenção espiritual gratuita)':keepLimit(false)+' ou '+keepLimit(true)+' com Coragem')+'</p>'+(compactPlayer?'<div class="fp-roll-resource-summary"><span>'+codexIcon("status-coragem")+' <strong>'+cost+'/5 Coragem</strong><small>Reserva: '+state.courage+'</small></span>'+(spellSelection?'<span>'+codexIcon("status-mana")+' <strong>'+modularMagic().spent+' Mana Primordial</strong><small>Disponível: '+manaAvailable()+'</small></span>':"")+'</div>':'<p class="fp-caption">Custo: '+cost+' Coragem.</p>')+poolHTML+

 errors.map(x=>'<div class="fp-alert invalid">'+esc(x)+'</div>').join("")+
 '<div class="fp-composer-actions"><button class="fp-secondary" type="button" data-action="clear">Limpar</button>'+
 '<button class="fp-primary-btn" type="button" data-action="roll"'+(errors.length?" disabled":"")+'>Rolar dados →</button></div>';
}
function randomFace(n){
 if(typeof crypto!=="undefined"&&crypto.getRandomValues){
  const limit=0x100000000-(0x100000000%n),buf=new Uint32Array(1);
  do{crypto.getRandomValues(buf);}while(buf[0]>=limit);
  return(buf[0]%n)+1;
 }
 return Math.floor(Math.random()*n)+1;
}
function roll(){
 const health=lifeStage();
 if(health.id==="morto"){toast("Vida zero: personagem morto não pode agir.");return;}
 const shot=prepareShot();if(!shot.ok){toast(shot.error);return;}
 const precoPrevisto=weaponCharacteristicCost()+Number(shot.cost||0)+health.coragem+retentionCourage(draft)+Number(draft.step||0)+Number(!!draft.fulminante)+Number(!!draft.domarActivate)+Number(!!draft.shieldThrowId)+Number(!!draft.asura)+
  (draft.mode==="conjuracao"&&draft.magicElement?magicCourageCost():0);
 if(precoPrevisto>5){toast("Limite de 5 Coragens por rolagem excedido.");return;}
 if(precoPrevisto>state.courage){toast("Coragem insuficiente: "+health.label+" e a preparação exigem "+precoPrevisto+" Coragem.");return;}
 if(editMode){toast("Conclua a edição antes de rolar.");return;}
 if(state.pending){toast("Uma rolagem anterior aguarda finalização.");return;}
 const data=buildPool();
 if(data.errors.length){toast(data.errors[0]);renderComposer();return;}
 // A elevação comum reserva 1 Coragem até a finalização; o descarte voluntário devolve essa parcela. Outros pré-pagamentos mantêm suas regras.
 const modular=draft.mode==="conjuracao"&&draft.magicElement?modularMagic():null;
 const prepaidCourage=draft.mode==="armas"?weaponCharacteristicCost()+Number(!!draft.fulminante)+retentionCourage(draft)+Number(!!draft.step)+Number(shot.cost||0):modular?precoPrevisto:Number(!!draft.step);
 state.items=shot.items;
 state.courage-=prepaidCourage;
 if(modular){setPrimordialMana(manaAvailable()-modular.spent);for(const f of modular.focusRows){const it=state.items.find(x=>x.id===f.id);it.focusCharges-=f.amount;}}
 state.pending={prepaidCourage,shot:shot.shot,shotEffect:shot.effect||"",shotCost:shot.cost||0,multipleShotCost:shot.multiple||0,created:new Date().toISOString(),cravarRemovalShieldId:draft.cravarRemovalShieldId||"",
  shieldThrowId:draft.shieldThrowId||"",
  base:{...draft.base},attribute:{...draft.attribute},
  third:draft.third?{...draft.third}:null,mode:draft.mode,
  opts:{recoverManaOnFinalize:!NPC_MODE&&viewMode==="sheet"&&!!draft.recoverManaOnFinalize,attackThrown:!!draft.attackThrown,de:draft.de,deInResolution:!NPC_MODE&&viewMode==="sheet"&&!draft.maosLeves&&!draft.cravarRemovalShieldId,deDeferred:!NPC_MODE&&viewMode==="sheet"&&!draft.maosLeves&&!draft.cravarRemovalShieldId,fulminante:draft.fulminante,domarActivate:!!draft.domarActivate,maosLeves:!!draft.maosLeves,stealthAttack:!!draft.stealthAttack,potionResearch:!!draft.potionResearch,asura:!!draft.asura,sphereShot:!!draft.sphereShot,spiritualVersion:1,spiritualSpheres:sphereCount(),situation:draft.situation,extraKeep:draft.extraKeep,step:draft.step,stepSourceId:draft.step?draft.stepSourceId:"",healthId:health.id,combatBonus:false,equipmentId:draft.equipmentId,
    weightEnabled:draft.weightEnabled,attackWeight:druidWeight()||draft.attackWeight,targetWeight:draft.targetWeight,
    shieldRaise:!!draft.shieldRaise,trevas:!!draft.trevas,
    shieldThrowMeters:draft.shieldThrowId?draft.shieldThrowMeters:0,
    magicModular:modular,magicRemainingTurns:modular?.turns||0,
    magicElement:modular?.elements[0]||(draft.mode==="conjuracao"?draft.magicElement:""),
    magicGrade:draft.mode==="conjuracao"&&draft.magicElement?draft.magicGrade:0,
    magicFocusId:draft.mode==="conjuracao"?draft.magicFocusId:"",
    magicSecondElement:draft.mode==="conjuracao"&&draft.magicGrade===4?draft.magicSecondElement:"",
    magicSecondFocusId:draft.mode==="conjuracao"&&draft.magicGrade===4?draft.magicSecondFocusId:"",
    magicCharges:draft.mode==="conjuracao"?draft.magicCharges:0,
    magicAmplify:draft.mode==="conjuracao"&&!!draft.magicAmplify,
    magicGradeConfirmed:!!draft.magicGradeConfirmed,
    magicTimeConfirmed:modular?modular.turns===0:draft.mode!=="conjuracao"||!draft.magicElement||magicPreparationTurns(draft.magicGrade,draft.magicCharges,!!magicSelectedFocus(),!!magicSelectedSecondFocus(),draft.magicElement)===1},
  dice:data.pool.map(d=>({...d,face:randomFace(d.sides)})),selected:[],cancelP:0,pairs:0,pass:0,characteristic:draft.characteristic||"",characteristicDeclared:!NPC_MODE&&viewMode==="sheet"&&draft.mode==="armas"&&!draft.shieldThrowId,secondCharacteristic:"",payment:"courage",
  cravarTargetShield:"",
  fireMode:"",fireGradeConfirmed:false};
 playRollSound();draft=freshDraft();save();render();
 toast("Dados rolados. Mantenha quaisquer dados da pilha, respeitando o limite.");
}
// v0.68: target é a armadura do alvo humanoide (Muito Leve/Leve => leve; Pesada/Muito Pesada => pesado),
// ou porte natural validado pelo Narrador em criatura. Nunca inferir pelo inventário do alvo.
function affinity(attack,target){
 const matrix={leve:{leve:0,medio:1,pesado:-1},medio:{leve:1,medio:-1,pesado:0},pesado:{leve:-1,medio:0,pesado:1}};
 return matrix[attack]?.[target]||0;
}
function fixedRollModifiers(p,health,item,properties){
 const situation=SITUATIONS[p.opts.situation]||SITUATIONS.normal;
 const rangedFamily=projectileFamily(item);
 const rangedWeights={"arco-curto":{leve:-1,medio:1,pesado:0},"arco-longo":{leve:-1,medio:0,pesado:1},"besta-1m":{leve:0,medio:0,pesado:0},"besta-2m":{leve:-1,medio:0,pesado:1}};
 const naturalWeight=p.opts.weightEnabled?(rangedFamily?(/^besta pesada|^zarabatana/i.test(item.name)?0:rangedWeights[rangedFamily]?.[p.opts.targetWeight]||0):affinity(druidWeight()||p.opts.attackWeight,p.opts.targetWeight)):0;
  // Perícias de armas anulam SOMENTE a Desvantagem natural (−1A) contra a armadura especificada.
  const weaponWeight=item?.type==="arma"&&item.equipped&&!item.firearm?equipmentWeight(item):null;
  const weightSpecialty={
   leve:{id:"armas-leves",versus:"pesado"},
   medio:{id:"armas-medias",versus:"medio"},
   pesado:{id:"armas-pesadas",versus:"leve"}
  }[p.opts.attackWeight];
  const weightSpecialtyIgnored=naturalWeight===-1&&p.mode==="armas"&&(rangedFamily?ownsSkill("armas-longo-alcance")&&!skillReq("armas-longo-alcance"):
   weaponWeight===p.opts.attackWeight&&p.opts.targetWeight===weightSpecialty?.versus&&
   ownsSkill(weightSpecialty.id)&&!skillReq(weightSpecialty.id));
  const lightWeightIgnored=weightSpecialtyIgnored&&p.opts.attackWeight==="leve";
  const mediumWeightIgnored=weightSpecialtyIgnored&&p.opts.attackWeight==="medio";
  const heavyWeightIgnored=weightSpecialtyIgnored&&p.opts.attackWeight==="pesado";
  const w=weightSpecialtyIgnored?0:naturalWeight;
 // v0.87: Manejo Perfeito (ex-"Arma Certa") exige arma física equipada e alvo com Desvantagem.
 // Substitui somente o +1A natural deste confronto por Vantagem Absoluta (+1E).
 // Situação em Vantagem Absoluta: Manejo eleva o bônus total a Vantagem Extrema (+2E).
 const manejoPerfeitoActive=ownsSkill("manejo-perfeito")&&!skillReq("manejo-perfeito")&&p.mode==="armas"&&
  item?.type==="arma"&&item.equipped&&!item.firearm&&
   !(item.properties||[]).includes("À Distância")&&!/^(arco|besta|zarabatana)/i.test(String(item.name||""))&&
   !p.opts.maosLeves&&!p.shieldThrowId&&!p.opts.attackThrown&&w>0;
 const manejoPerfeitoGolpeCerto=manejoPerfeitoActive&&p.opts.situation==="absoluta";

 const stealthUsed=[p.base,p.third].some(x=>x?.group==="practice"&&x.key==="furtividade");
 const stealthBonus=stealthUsed&&ownsSkill("furtividade")?1:0;
 const fixedE=situation[1]+Number(manejoPerfeitoActive&&p.opts.situation!=="extrema")+Number(!!p.opts.potionResearch);
 const fixedA=situation[2]+Number(!!(p.opts.magicModular?.magicAnticipateBonus??p.opts.magicModular?.predominanceBonus)&&p.opts.situation!=="vantagem")-Number(!!p.opts.magicModular?.environmentalPenalty&&p.opts.situation!=="desvantagem")+(manejoPerfeitoActive?0:w)+stealthBonus+Number(!!p.opts.domarActivate)+health.a;
 const fixedP=Number(properties.includes("Barulhenta"))+(p.opts.magicModular?.shadowBonus??(p.opts.trevas?2:0))+health.p;
 return {situation,w,weightSpecialtyIgnored,lightWeightIgnored,mediumWeightIgnored,heavyWeightIgnored,manejoPerfeitoActive,manejoPerfeitoGolpeCerto,stealthBonus,fixedE,fixedA,fixedP};
}
function rollModifierMarkup(){
 const p={base:draft.base,third:draft.third,mode:draft.mode,shieldThrowId:draft.shieldThrowId,opts:{...draft,magicModular:draft.mode==="conjuracao"&&draft.magicElement?modularMagic():null}};
 const health=lifeStage(),item=state.items.find(x=>x.id===(p.shieldThrowId||draft.equipmentId));
 const poisonOnly=draft.mode==="armas"&&item?.type==="arma"&&/^zarabatana(?:\\b|$)/i.test(item.name||"");
 const properties=item?.equipped?(poisonOnly?["À Distância","Envenenar"]:(item.properties||[])):[];
 const m=fixedRollModifiers(p,health,item,properties),shield=state.items.find(it=>it.type==="escudo"&&it.equipped);
 const magic=p.opts.magicModular,shot=prepareShot();
 const details=[
  [m.situation[1],"E","Condição declarada"],[m.situation[2],"A","Condição declarada"],
  [health.e,"E","Saúde: "+health.label],[health.a,"A","Saúde: "+health.label],[health.p,"T","Saúde: "+health.label],
  [m.manejoPerfeitoActive?0:m.w,"A","Afinidade de peso"],
  [Number(m.manejoPerfeitoActive&&p.opts.situation!=="extrema"),"E","Manejo Perfeito"],
  [Number(!!p.opts.potionResearch),"E","Pesquisa Avançada em Poções"],
  [Number(!!(magic?.magicAnticipateBonus??magic?.predominanceBonus)&&p.opts.situation!=="vantagem"),"A","Conjuração: bônus elemental/Mana"],
  [-Number(!!magic?.environmentalPenalty&&p.opts.situation!=="desvantagem"),"A","Conjuração: oposição ambiental"],
  [m.stealthBonus,"A","Furtividade"],[Number(!!p.opts.domarActivate),"A","Auxílio do companheiro"],
  [Number(properties.includes("Barulhenta")),"T","Arma barulhenta"],
  [magic?.shadowBonus??(p.opts.trevas?2:0),"T","Trevas"],
  [-Number(!!(draft.shieldRaise&&shield?.embeddedWeapon)),"E","Cravar no escudo"],
  [Number(shot.multiple||0),"E","Disparo Múltiplo"]
 ].filter(([v])=>v);
 const totals=[[m.fixedE+health.e-Number(!!(draft.shieldRaise&&shield?.embeddedWeapon))+Number(shot.multiple||0),"E"],[m.fixedA,"A"],[m.fixedP,"T"]].filter(([v])=>v);
 const signed=v=>(v>0?"+":"−")+Math.abs(v);
 return '<div class="fp-roll-modifier-preview"><strong>Modificadores fixos</strong>'+(totals.length?totals.map(([v,symbol])=>'<span class="fp-modifier '+(v>0?'positive':'negative')+'">'+signed(v)+' '+symbol+'</span>').join(""):'<small>Nenhum líquido</small>')+'<small>Antes de críticos e conversões.</small>'+(details.length?'<div class="fp-roll-modifier-sources">'+details.map(([v,symbol,origin])=>'<span><b class="'+(v>0?'positive':'negative')+'">'+signed(v)+' '+symbol+'</b> · '+esc(origin)+'</span>').join("")+'</div>':"")+'</div>';
}
// Choices made after retaining dice must not survive a changed selection.
function resetKeptResolution(p){
 p.cancelP=0;p.pairs=0;p.pass=0;p.secondCharacteristic="";
 if(!p.characteristicDeclared){p.characteristic="";p.cravarTargetShield="";}
}
function rollResolutionMode(p){
 if(p.opts.magicModular?.shield||p.opts.shieldRaise)return "symbolic";
 if(p.opts.deDeferred)return "comparison";
 return "known";
}
function score(){
 const p=state.pending;if(!p)return null;
 const health=LIFE_STATES[p.opts.healthId]||lifeStage();
 const dice=p.dice.filter(x=>p.selected.includes(x.id)),errs=[];
 if(p.opts.asura||p.opts.sphereShot){
  if(p.opts.spiritualVersion!==1||!ownsSkill("invocar-esfera-espiritual")||skillReq("invocar-esfera-espiritual")||sphereCount()<1||sphereCount()!==p.opts.spiritualSpheres||p.opts.extraKeep||p.base?.key!=="armas_conjuracao"||p.mode!=="armas"||!p.dice.some(d=>d.group==="attr"&&d.key==="forca"&&d.asuraSpecial))errs.push("Golpe espiritual inválido ou antigo; refaça a preparação.");
  if(p.opts.asura&&(state.spiritualSpheres.createdThisRound>0||state.courage<1))errs.push("Asura exige esferas preparadas e 1 Coragem.");
  if(p.opts.sphereShot&&(!ownsSkill("disparo-esferas-espirituais")||skillReq("disparo-esferas-espirituais")||p.opts.equipmentId))errs.push("Disparo espiritual exige Perícia e não usa arma.");
 }
 if(p.shieldThrowId){
  const shield=state.items.find(it=>it.id===p.shieldThrowId);
  if(!shieldBoomerangReady(shield))errs.push("Escudo Bumerangue inválido: escudo não equipado ou requisitos não atendidos.");
  if(p.base?.group!=="practice"||p.base?.key!=="armas_conjuracao"||p.mode!=="armas"||
    p.attribute?.group!=="attr"||(p.third&&p.third.group!=="attr"))
   errs.push("Escudo Bumerangue exige Disciplina (Armas) e Atributo(s) escolhido(s).");
  if(p.opts.shieldRaise||p.cravarRemovalShieldId||p.opts.equipmentId||p.opts.magicElement||p.opts.weightEnabled)
   errs.push("Arremesso de escudo não admite Levantar Escudo, dados de arma ou afinidade de peso; efeitos existentes do escudo seguem suas regras.");
  if(!Number.isInteger(p.opts.shieldThrowMeters)||p.opts.shieldThrowMeters<1||p.opts.shieldThrowMeters>8)
   errs.push("Escudo Bumerangue atinge no máximo 8 metros.");
 }
 if(p.cravarRemovalShieldId){
  const shield=state.items.find(it=>it.id===p.cravarRemovalShieldId&&it.type==="escudo"&&it.embeddedWeapon);
  if(!shield)errs.push("O escudo já não possui a arma cravada declarada.");
  if(!Number.isInteger(p.opts.de)||p.opts.de<1||p.opts.de>6)
   errs.push("A DE corresponde ao Grau da arma cravada (1 a 6).");
  if(![p.base,p.attribute,p.third].some(src=>src&&((src.group==="attr"&&["forca","vigor","destreza"].includes(src.key))||(src.group==="practice"&&src.key==="atletismo"))))
   errs.push("A retirada deve combinar aptidões incluindo Força, Atletismo ou Vigor.");
  if(p.characteristic||p.secondCharacteristic||p.opts.shieldRaise||p.opts.weightEnabled||p.opts.equipmentId||p.opts.trevas)
   errs.push("A retirada não é um ataque e não pode aplicar característica de arma, escudo ou magia ao mesmo tempo.");
 }
 if(p.opts.trevas&&!(p.mode==="conjuracao"&&p.base.group==="practice"&&p.base.key==="armas_conjuracao"&&ownsSkill("trevas")))
  errs.push("A técnica de Trevas exige Disciplina em Conjuração e Perícia em Elemento Trevas.");
 if(dice.length===0)errs.push("Selecione os dados que deseja manter.");
 if(dice.length>strikeKeepLimit(p.opts))errs.push("Limite de retenção excedido.");
 if(p.opts.potionResearch&&(!ownsSkill("pesquisa-avancada-pocoes")||skillReq("pesquisa-avancada-pocoes")||p.opts.maosLeves||p.mode==="conjuracao"))errs.push("Pesquisa de Poções inválida: +1E apenas no contexto de criar poções.");
 if(p.opts.maosLeves){
  if(!ownsSkill("maos-leves")||skillReq("maos-leves")||p.base?.group!=="practice"||p.base?.key!=="armas_conjuracao"||
   p.attribute?.group!=="practice"||p.attribute?.key!=="furtividade"||p.third||p.opts.equipmentId)
   errs.push("Mãos Leves não permite outras fontes nem equipamento; teste inválido.");
 }else if(!p.dice.some(x=>x.group==="attr"))errs.push("É obrigatório rolar pelo menos um dado de Atributo.");
 const raw=[0,0,0];
 for(const d of dice){const f=face(d.sides,d.face);for(let i=0;i<3;i++)raw[i]+=f[i];}
 if(p.opts.asura&&(p.characteristic==="Elemental"||p.secondCharacteristic==="Elemental"))errs.push("Asura causa sempre dano neutro: característica Elemental não aplicável.");
 const critTier=dice.length>=2&&dice.every(d=>isCriticalFace(d.sides,d.face))?dice.length:0;
 const criticalConverted=critTier&&raw[2]>0?1:0;
 const item=state.items.find(x=>x.id===(p.shieldThrowId||p.opts.equipmentId));
 const poisonOnly=p.mode==="armas"&&item?.type==="arma"&&/^zarabatana(?:\b|$)/i.test(item.name||"");
 const properties=item?.equipped?(poisonOnly?["À Distância","Envenenar"]:(item.properties||[])):[];
 const el=(item?.element||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const elementSkill={ar:"vento",vento:"vento",agua:"agua",fogo:"fogo",terra:"terra",
  veneno:"veneno",sagrado:"sagrado",trevas:"trevas",sangue:"sangue"}[el];
 // SRD v0.43: foco válido + Perícia do elemento + Domínio Mágico.
 const freeElementEffect=p.mode==="conjuracao"&&item?.type==="foco"
  &&ownsSkill("criar-item-foco-magia")&&!!elementSkill&&ownsSkill(elementSkill);
 // v0.69: Barulhenta sempre concede +1P passivo, inclusive no crítico.

 // Perfurante de arma de fogo é passivo se a arma possui a propriedade.
 const passivePiercing=!!(item?.equipped&&item.firearm&&properties.includes("Perfurante"));

 const {situation,w,weightSpecialtyIgnored,lightWeightIgnored,mediumWeightIgnored,heavyWeightIgnored,manejoPerfeitoActive,manejoPerfeitoGolpeCerto,stealthBonus,fixedE,fixedA,fixedP}=fixedRollModifiers(p,health,item,properties);
 const pAvailable=Math.max(0,raw[2]+fixedP-criticalConverted);
 const eBase=Math.max(0,raw[0]+fixedE+criticalConverted+(critTier>=3?1:0)+
  (critTier&&properties.includes("Precisa")?1:0));
 const aPool=Math.max(0,raw[1]+fixedA+(critTier>=3?1:0)+
  (critTier&&properties.includes("Longa")?1:0)+(critTier&&properties.includes("Silenciosa")?1:0));
 const cancel=clamp(Math.floor(p.cancelP),0,999),pairs=clamp(Math.floor(p.pairs),0,999),pass=clamp(Math.floor(p.pass),0,1);
 if(cancel>pAvailable)errs.push("Não há tantos Pavor restantes para anular.");
 const magicMixA=!p.opts.magicModular&&p.opts.magicElement&&Number(p.opts.magicGrade)===4?1:0;
 if(cancel+2*pairs+pass+magicMixA>aPool)errs.push("Antecipar insuficiente: G4 plena exige 1A de mistura além dos demais gastos.");
 // A penalidade de Saúde incide no total de Êxitos, inclusive após converter Antecipar.
 // v0.79: −1E por arma cravada somente em Levantar Escudo. A ficha isolada registra uma arma por escudo.
 const raisedShield=state.items.find(it=>it.type==="escudo"&&it.equipped);
 if(p.opts.shieldRaise&&(!raisedShield||p.base?.group!=="practice"||p.base.key!=="armas_conjuracao"||p.mode!=="armas"))
  errs.push("Levantar Escudo exige Disciplina (Armas) e escudo físico equipado.");
 if(p.opts.shieldRaise&&(p.characteristic||p.secondCharacteristic||p.fireMode||p.hemomancyDirectLife))
  errs.push("Levantar Escudo consome uma ação: não é possível ativar simultaneamente Cravar, arma ou magia.");
 const shieldCravarPenalty=p.opts.shieldRaise&&raisedShield?.embeddedWeapon?1:0;
 const E=Math.max(0,eBase+pairs+health.e-shieldCravarPenalty+Number(p.multipleShotCost||0)),P=Math.max(0,pAvailable-cancel),remainingA=Math.max(0,aPool-cancel-2*pairs-pass-magicMixA);
 const reached=E+P,resolutionMode=rollResolutionMode(p),comparisonPending=resolutionMode==="comparison",symbolic=resolutionMode==="symbolic",success=symbolic||!comparisonPending&&reached>=p.opts.de;
 const outcome=symbolic?"Resultado rúnico registrado":comparisonPending?"Resultado registrado · comparação pelo Narrador":success?(P===0?"Acerto Limpo":P>E?"Acerto Pavoroso":"Acerto Misto"):(P===0?"Falha Limpa":P>E?"Falha Pavorosa":"Falha Mista");
 const shieldThrowOutcome=p.shieldThrowId&&!comparisonPending?shieldBoomerangResult(success,P,raw[0],
  Math.max(0,raw[2]-criticalConverted-cancel),pairs):null;
 let courageCost=retentionCourage(p.opts)+Number(p.opts.step)+Number(!!p.opts.fulminante)+Number(!!p.opts.domarActivate)+health.coragem+Number(!!p.shieldThrowId)+Number(!!p.opts.asura);
 if(p.opts.magicModular){courageCost+=p.opts.magicModular.courage;}
 else if(p.mode==="conjuracao"&&p.opts.magicElement){
  const element=p.opts.magicElement,grade=Number(p.opts.magicGrade)||1;
  if(!magicKnownElements().some(([id])=>id===element))errs.push("Elemento da conjuração já não está habilitado.");

  // O Narrador controla o tempo; não bloquear o registro.
  const focus=state.items.find(it=>it.id===p.opts.magicFocusId&&it.type==="foco"&&
   magicElementId(it.element||"psiquico")===element);
  if(p.opts.magicFocusId&&!focus)errs.push("Foco não corresponde ao elemento da magia.");
  const second=p.opts.magicSecondElement,focus2=state.items.find(it=>it.id===p.opts.magicSecondFocusId&&it.type==="foco"&&
   magicElementId(it.element||"psiquico")===second);
  if(grade===4){
   if(!second||second===element||!magicKnownElements().some(([id])=>id===second))
    errs.push("G4 exige dois elementos G3 diferentes e habilitados.");
   if(p.opts.magicSecondFocusId&&!focus2)errs.push("Segundo foco não corresponde ao segundo elemento.");
  }
  const maxCharges=grade===4?3:grade===3?2:grade===2?1:0;
  if(p.opts.magicCharges&&(p.opts.magicCharges>maxCharges||!focus||
     p.opts.magicCharges>(focus.focusCharges??focus.grade)||
     (grade===4&&(!focus2||p.opts.magicCharges>(focus2.focusCharges??focus2.grade)))))
   errs.push("Cargas insuficientes: G2 = 1 carga; G3 = até 2; G4 = pares de cargas dos dois focos.");
  if(p.opts.magicAmplify&&!focus)errs.push("Amplificação exige foco correspondente.");
  courageCost+=(grade===4?2:grade===3?1:0)+(p.opts.magicAmplify?1:0);
 }
 // A Coragem da tentativa é declarada ANTES da rolagem (SRD v0.101).
 // O valor bruto não desaparece no crítico: a recuperação geral do crítico
 // já ocorre uma única vez ao confirmar. Especialização fornece somente a
 // PRIMEIRA característica gratuita na declaração.
 const declaredProperties=[p.characteristic,p.secondCharacteristic].filter(Boolean);
 courageCost+=Number(p.shotCost||0);
 const paidProperties=declaredProperties.filter(prop=>
  !(freeElementEffect&&prop==="Elemental")&&!(passivePiercing&&prop==="Perfurante"));
 if(declaredProperties.includes("Envenenar")&&(!poisonOnly||!item?.equipped||!ownsSkill("armas-longo-alcance")||skillReq("armas-longo-alcance")||declaredProperties.length!==1))errs.push("Envenenar exige Zarabatana, dardo preparado e Armas de Longo Alcance habilitada.");
 const masteryFree=!poisonOnly&&p.mode==="armas"&&item?.type==="arma"&&item.equipped&&
  weaponMasteryCanActivate(item,state)?1:0;
 courageCost+=Math.max(0,paidProperties.length-masteryFree);
 const active=success&&passivePiercing?["Perfurante"]:[];
 if(success&&p.shotEffect==="Envenenar")active.push("Envenenar");
 if((success||comparisonPending)&&p.characteristic){
  // Crítico e gasto de Coragem não habilitam características sem Perícia do peso da arma.
  const weaponSkillId=weaponCharacteristicSkill(item);
  if(!poisonOnly&&item?.type==="arma"&&
    (p.mode!=="armas"||!weaponSkillId||!ownsSkill(weaponSkillId)||skillReq(weaponSkillId)))
   errs.push("Ativar características desta arma exige a Perícia de Armas do peso correspondente e seus requisitos atuais.");
  if(!properties.includes(p.characteristic)||!ACTIVE_PROPERTIES.has(p.characteristic))
   errs.push("A característica escolhida não é ativável neste equipamento.");
  else if(!active.includes(p.characteristic))active.push(p.characteristic);
  if(p.secondCharacteristic){
   if(!critTier||!properties.includes(p.secondCharacteristic)||!ACTIVE_PROPERTIES.has(p.secondCharacteristic)||
      p.secondCharacteristic===p.characteristic)errs.push("Segunda característica requer crítico e efeito diferente.");
   else active.push(p.secondCharacteristic);
  }
 }else if(p.secondCharacteristic){errs.push("Escolha primeiro a característica principal.");}
 // v0.115: Cravar é característica ativa, exige Perícia pertinente mesmo no crítico.
 const cravarChosen=[p.characteristic,p.secondCharacteristic].includes("Cravar");
 const weaponCategory=["medio","pesado"].includes(item?.category)?item.category:
  item?.weight==="medio"?"medio":["alto","extremo"].includes(item?.weight)?"pesado":"leve";
 const validCravarWeapon=item?.equipped&&item.type==="arma"&&!item.firearm&&
  p.mode==="armas"&&["medio","pesado"].includes(weaponCategory)&&properties.includes("Cravar");
 const cravarSpecialty=weaponCategory==="medio"?"armas-medias":"armas-pesadas";
 if(cravarChosen){
  if(!validCravarWeapon)errs.push("Cravar requer arma física Média ou Pesada equipada, com a característica Cravar.");
  if(!ownsSkill(cravarSpecialty)||skillReq(cravarSpecialty))errs.push("Cravar exige Perícia em Armas Médias ou Pesadas correspondente, mesmo no crítico.");
  if(success&&!["leve","medio","pesado"].includes(p.cravarTargetShield))
   errs.push("Para Cravar, confirme a categoria do escudo físico levantado pelo alvo.");
  if(p.cravarTargetShield==="pesado"&&weaponCategory!=="pesado")
   errs.push("Escudo Pesado ou Muito Pesado só pode ser cravado por arma Pesada.");
 }
 const cravarApplied=!!(cravarChosen&&success&&active.includes("Cravar")&&validCravarWeapon&&
  ownsSkill(cravarSpecialty)&&!skillReq(cravarSpecialty)&&["leve","medio","pesado"].includes(p.cravarTargetShield)&&
  (p.cravarTargetShield!=="pesado"||weaponCategory==="pesado"));
 // Gasto de Trevas preservado no acerto; em falha o custo/ordem permanece pendente no SRD.
 if(p.opts.trevas&&success&&!freeElementEffect){courageCost+=1;}
 // v0.76: os Graus de Fogo ainda dependem de validação manual pelo Narrador.
 const fireMode=["queimar","derreter"].includes(p.fireMode)?p.fireMode:"";
 const isFireCast=ownsSkill("fogo")&&p.mode==="conjuracao"&&p.base?.group==="practice"&&
  p.base.key==="armas_conjuracao"&&
  // Foco explicitamente de outro elemento não pode ser usado como foco de Fogo.
  !(item?.type==="foco"&&elementSkill&&elementSkill!=="fogo");
 if(p.fireMode&&!fireMode)errs.push("Manifestação de Fogo não reconhecida nesta rolagem.");
 if(fireMode&&!isFireCast)errs.push("Queimar/Derreter exigem conjuração de Fogo habilitada, não ataque de outra natureza.");
 if(fireMode&&p.opts.magicElement&&p.opts.magicElement!=="fogo")errs.push("Efeito de Fogo exige elemento Fogo declarado.");
 if(fireMode&&p.opts.magicGrade&&Number(p.opts.magicGrade)!==(fireMode==="derreter"?3:2))
  errs.push("Grau da magia deve coincidir com Queimar G2 ou Derreter G3.");

 if(fireMode&&p.hemomancyDirectLife)errs.push("A mesma magia não pode ser registrada simultaneamente como Fogo e como Hemomancia direta.");
 const fireValid=!!(fireMode&&isFireCast&&!p.hemomancyDirectLife);
 // A Perícia Fogo habilita G1/G2 sem cobrança. G3 Derreter consome
 // 1 Coragem ao ativar com sucesso, independentemente de foco.
 // G4 é conjuração conjunta (dois G3) e não está automatizada neste compositor.
 if(fireValid&&success&&fireMode==="derreter"&&p.opts.magicGrade!==3)courageCost+=1;
 if(courageCost>5)errs.push("Máximo de 5 Coragens por rolagem, incluindo efeitos ativados.");
 const prepaidCourage=Math.min(courageCost,Math.max(0,Number(p.prepaidCourage)||0)),remainingCourageCost=courageCost-prepaidCourage;
 
 if(remainingCourageCost>state.courage)errs.push("Coragem insuficiente para a rolagem e ativações.");
 const critRecovery=critTier>=3?2:critTier>=2?1:0;
 // O d20 de Asura mantido compõe E/P tanto na DE quanto no dano básico; nunca rolar dano extra.
 const damageBasic=success?E+Math.floor(P/2):0;
 const fulminanteDamageBasic=poisonOnly?0:success&&p.opts.fulminante?E+P:damageBasic;
 // Perfurante NÃO atravessa armadura: P vale 1 dano apenas no cálculo de Integridade.
 // Se o alvo não tiver armadura, ou Perfurante for bloqueado por escudo, vale o dano básico.
 const damage=p.opts.maosLeves||p.cravarRemovalShieldId||symbolic?0:fulminanteDamageBasic*(critTier===4?2:1); // Escudo Bumerangue: dano físico básico normal, incluindo crítico.
 // v0.76: Queimar usa E+P na Integridade, inclusive o crítico de 4 mantidos;
 // Derreter acrescenta só +1 Vida FIXA, não multiplicada no crítico.
 const fireArmorDamage=fireValid?(success?(E+P)*(critTier===4?2:1):0):null;
 const fireDirectLifeDamage=fireValid&&fireMode==="derreter"?(success?1:0):null;
 // v0.74: somente UMA rolagem de magia de Sangue, vinculada a um pagamento já realizado.
 const hemomancy=state.hemomancy||{};
 const mayHemomancyDirectLife=ownsSkill("sangue")&&p.mode==="conjuracao"&&p.base?.group==="practice"&&
  p.base.key==="armas_conjuracao"&&hemomancy.usedThisTurn&&
  hemomancy.boostKind==="direct-life"&&!hemomancy.directLifeResolved&&
  // Foco explicitamente de outro elemento impede vincular dano direto de Sangue.
  !(item?.equipped&&item.type==="foco"&&elementSkill&&elementSkill!=="sangue");
 if(p.hemomancyDirectLife&&!mayHemomancyDirectLife)errs.push("Dano direto de Hemomancia exige a conjuração de Sangue paga neste turno e um vínculo ainda não utilizado.");
 const hemomancyLinked=mayHemomancyDirectLife&&p.hemomancyDirectLife===true;
 // v0.75: apenas Escudo Arcano de Sangue ativo e aplicável anula o bypass.
 // Escudo físico ou arcano de qualquer outro elemento não neutraliza Hemomancia direta.
 const bloodArcaneShieldNeutralized=hemomancyLinked&&!!p.targetBloodArcaneShield;
 const directLifeDamage=hemomancyLinked&&!bloodArcaneShieldNeutralized?damage:null;
 // Quando o Escudo de Sangue neutraliza a propriedade, resolver dano convencional
 // contra a barreira e proteções pelo Narrador (sem dano integral direto automático).
 const armorDamage=poisonOnly||hemomancyLinked||fireValid?null:success&&active.includes("Perfurante")?(E+P)*(critTier===4?2:1):null;
 return{dice,raw,E,P,remainingA,reached,success,outcome,resolutionMode,comparisonPending,symbolic,damagePotential:p.opts.maosLeves||p.cravarRemovalShieldId||poisonOnly||p.opts.magicModular?.shield||p.opts.shieldRaise?0:(p.opts.fulminante?E+P:E+Math.floor(P/2))*(critTier===4?2:1),shieldThrowOutcome,health,shieldCravarPenalty,cravarApplied:cravarApplied&&errs.length===0,cravarTargetShield:cravarApplied&&errs.length===0?p.cravarTargetShield:null,damage,damageBasic:poisonOnly?0:damageBasic,poisonOnly,damageNature:p.opts.asura?"neutro":(elementSkill||""),armorDamage,fireMode:fireValid?fireMode:"",fireArmorDamage,fireDirectLifeDamage,directLifeDamage,mayHemomancyDirectLife,hemomancyLinked,bloodArcaneShieldNeutralized,passivePiercing,errors:errs,
  aPool,courageCost,remainingCourageCost,prepaidCourage,active,range:p.shieldThrowId?8:item?.range?effectiveWeaponRange(item)+(success&&active.includes("Muito Leve")?4:0):0,pAvailable,critTier,critRecovery,criticalConverted,freeElementEffect,elementSkill,
   manejoPerfeitoActive:!!manejoPerfeitoActive,manejoPerfeitoGolpeCerto:!!manejoPerfeitoGolpeCerto,lightWeightIgnored,mediumWeightIgnored,heavyWeightIgnored,weightSpecialtyIgnored};
}
// All three counters spend the same post-retention Antecipar budget from score().
function pendingSymbolStep(p,s,field,delta){
 if(!p?.keepConfirmed||!s||!["cancelP","pairs","pass"].includes(field)||![-1,1].includes(delta))return null;
 const value=Math.max(0,Math.floor(Number(p[field])||0));
 if(delta===-1)return value>0?value-1:null;
 const cost=field==="pairs"?2:1;
 if(s.remainingA<cost)return null;
 if(field==="cancelP"&&s.P<1)return null;
 if(field==="pass"&&value>=1)return null;
 return value+1;
}
function resolutionRune(id){
 return '<span aria-hidden="true" class="fp-resolution-rune fp-resolution-rune-'+id+'"></span>';
}
function resolutionStat(id,labelText,value){
 return '<div class="fp-outcome-stat fp-resolution-stat" data-symbol-stat="'+id+'"><span class="fp-resolution-stat-label">'+resolutionRune(id)+esc(labelText)+'</span><b>'+value+'</b></div>';
}
function resolutionStepper(p,s,field,labelText,formula){
 const value=Math.max(0,Math.floor(Number(p[field])||0));
 const button=(delta,sign)=>'<button type="button" class="fp-resolution-step" data-action="pending-symbol-step" data-id="'+field+'" data-delta="'+delta+'" aria-label="'+(delta<0?"Reduzir: ":"Aumentar: ")+esc(labelText)+'"'+(pendingSymbolStep(p,s,field,delta)===null?' disabled':'')+'>'+sign+'</button>';
 return '<div class="fp-resolution-action" role="group" aria-label="'+esc(labelText)+'"><div class="fp-resolution-action-label"><strong>'+esc(labelText)+'</strong><small>'+formula+'</small></div><div class="fp-resolution-counter">'+button(-1,"−")+'<output data-symbol-value="'+field+'" aria-label="'+esc(labelText)+'">'+value+'</output>'+button(1,"+")+'</div></div>';
}
function renderPending(){
 const p=state.pending,s=score(),de=p.opts.de,cost=s.courageCost;
 const manejoPerfeitoSummary=s.manejoPerfeitoActive?'<div class="fp-alert"><strong>MANEJO PERFEITO:</strong> '+
  (p.opts.situation==="extrema"?"Vantagem Extrema já declarada: +2E no total; a afinidade de peso não se acumula.":s.manejoPerfeitoGolpeCerto?'A ação já estava em Vantagem Absoluta: <strong>Vantagem Extrema aplicado (+2E no total)</strong>, substituindo o +1E anterior; a vantagem de peso (+1A) não é acumulada.':
   'Confronto favorável com arma equipada: <strong>Vantagem Absoluta (+1E)</strong> aplicada no lugar do +1A natural de afinidade.')+'</div>':"";
 const weightSpecialtySummary=s.weightSpecialtyIgnored?'<div class="fp-alert"><strong>PERÍCIA EM ARMAS '+(s.lightWeightIgnored?'LEVES':s.mediumWeightIgnored?'MÉDIAS':'PESADAS')+':</strong> Desvantagem natural de peso (−1A) anulada pela especialização; demais penalidades permanecem.</div>':"";
  const asuraSummary=(p.opts.asura||p.opts.sphereShot)?
 '<div class="fp-alert"><strong>Golpe espiritual:</strong> Força elevada, todas as esferas consumidas na finalização, +1 dado mantido automaticamente sem custo de Coragem; sem d20 automático.</div>':"";
 const magicWait=p.opts.magicElement?'<div class="fp-alert"><strong>Tempo sob controle do Narrador.</strong> Finalizar registra o resultado e o tempo calculado; não avança turnos nem antecipa efeitos na cena. Pavor e interrupções seguem as regras.</div>':"";
 const magicSummary=p.opts.magicModular?'<div class="fp-alert"><strong>Conjuração modular · Nv. '+p.opts.magicModular.level+(p.opts.magicModular.shield?' · Escudo Arcano':p.opts.magicModular.invocation?' · Invocação Elemental':'')+'</strong>'+concentrationIcon('Consultar concentração ou interrupção')+'<p>'+p.opts.magicModular.components.map(c=>esc(c.element+' · '+c.name+' Nv. '+c.level)).join(' + ')+'</p><p>Tempo total: '+(recordedMagicWait(p.opts.magicModular)+1)+' turno(s) · '+recordedMagicWait(p.opts.magicModular)+' de espera. Mana Primordial consumida: '+p.opts.magicModular.spent+' · Mana Elemental consumida: '+p.opts.magicModular.focusSpent+(p.opts.magicModular.predominanceBonus?' · Predominância (+1A)':'')+(p.opts.magicModular.primordialBonus?' · Aceleração com Mana (+1A experimental, sem acumular com Predominância)':'')+(p.opts.magicModular.environment?' · Aceleração ambiental: −'+p.opts.magicModular.environment+' turno(s)':'')+(p.opts.magicModular.environmentalDelay?' · Rarefação (+1 turno experimental)':'')+(p.opts.magicModular.environmentalPenalty?' · Oposição (−1A experimental)':'')+'. Efeitos específicos em revisão: resolução manual.</p></div>':p.opts.magicElement?
  '<div class="fp-alert"><strong>Conjuração: '+esc(magicKnownElements().find(([id])=>id===p.opts.magicElement)?.[1]||p.opts.magicElement)+' G'+p.opts.magicGrade+
  '</strong> '+(p.opts.magicSecondElement?" + "+esc(magicKnownElements().find(([id])=>id===p.opts.magicSecondElement)?.[1]||p.opts.magicSecondElement):"")+
  ' · '+magicPreparationTurns(p.opts.magicGrade,p.opts.magicCharges||0,!!p.opts.magicFocusId,!!p.opts.magicSecondFocusId,p.opts.magicElement)+' turno(s) · '+(p.opts.magicCharges||0)+
  (Number(p.opts.magicGrade)===4?' par(es) de cargas (2 focos)':' carga(s) do foco')+
  ' reservadas; custos efetivos ao finalizar. '+(Number(p.opts.magicGrade)===4?'Mistura G4: 1A + 2 Coragens. ':'')+
  'Amplificação: '+(p.opts.magicAmplify?"declarada":"não")+" (sem bônus numérico automático).</div>":"";

 const desc=esc(label(p.base.group,p.base.key))+" + "+esc(label(p.attribute.group,p.attribute.key))+
  (p.third?" + "+esc(label(p.third.group,p.third.key)):"");
 const dice='<div class="fp-rolled-dice">'+p.dice.map(d=>'<button type="button" class="fp-roll-die fp-die-d'+d.sides+' '+(p.selected.includes(d.id)?"kept":"")+'" data-action="keep" data-id="'+esc(d.id)+'" title="Face '+d.face+' do d'+d.sides+'" aria-label="'+esc(label(d.group,d.key))+' · d'+d.sides+' · face '+d.face+'" aria-pressed="'+p.selected.includes(d.id)+'">'+dieIcon(d.sides)+
  '<strong class="fp-face-runes" aria-hidden="true">'+faceRunesMarkup(face(d.sides,d.face),isCriticalFace(d.sides,d.face))+'</strong><span class="fp-die-source">'+esc(label(d.group,d.key))+' · d'+d.sides+'</span><span class="fp-symbol-line">'+symbolMarkup(face(d.sides,d.face),isCriticalFace(d.sides,d.face))+'</span></button>').join("")+'</div>';
 if(!p.keepConfirmed)return '<p class="fp-caption"><strong>1. Manter dados</strong> · '+desc+' · '+p.selected.length+'/'+strikeKeepLimit(p.opts)+' mantidos</p>'+dice+'<div class="fp-composer-actions fp-resolution-footer"><button type="button" class="fp-secondary" data-action="discard">Descartar teste...</button><button type="button" class="fp-primary-btn" data-action="confirm-kept"'+(p.selected.length?"":" disabled")+'>Confirmar mantidos</button></div>';

 const item=state.items.find(x=>x.id===(p.shieldThrowId||p.opts.equipmentId));
 const specials=p.shot?[]:(s.poisonOnly?(ownsSkill("armas-longo-alcance")&&!skillReq("armas-longo-alcance")?["Envenenar"]:[]):(item?.properties||[]).filter(x=>x!=="Envenenar")).filter(x=>ACTIVE_PROPERTIES.has(x)&&!(item?.firearm&&x==="Perfurante")&&!(p.shieldThrowId&&x==="Cravar")&&
  (x!=="Cravar"||((item?.category==="medio"||item?.weight==="medio")&&ownsSkill("armas-medias")&&!skillReq("armas-medias"))||
   ((item?.category==="pesado"||["alto","extremo"].includes(item?.weight))&&ownsSkill("armas-pesadas")&&!skillReq("armas-pesadas"))));
 const chooseEffect=(field,description,selected)=>'<label class="fp-form-field">'+description+'<select data-pending="'+field+'">'+
  [['','Nenhuma'],...specials.map(x=>[x,x])].map(([id,label])=>'<option value="'+esc(id)+'"'+(id===selected?" selected":"")+'>'+esc(label)+'</option>').join("")+'</select></label>';
 const cravarChosen=[p.characteristic,p.secondCharacteristic].includes("Cravar");
 const cravarSelector=cravarChosen?
  '<label class="fp-form-field full">Escudo físico do alvo a ser cravado<select data-pending="cravarTargetShield">'+
  [['','Selecione a categoria do escudo (exigido no acerto)'],['leve','Leve / Muito Leve'],['medio','Médio'],['pesado','Pesado / Muito Pesado']].map(([v,l])=>'<option value="'+v+'"'+(p.cravarTargetShield===v?' selected':'')+'>'+l+'</option>').join("")+'</select></label>'+
  '<p class="fp-caption">Cravar requer arma Média/Pesada, Perícia pertinente e DE atingida, inclusive no crítico. Declare a tentativa e pague a Coragem conforme a Perícia ou Especialização. Não altera automaticamente a ficha do defensor; registre a arma presa no escudo dele.</p>':"";
 const masteryReady=!s.poisonOnly&&p.mode==="armas"&&item?.type==="arma"&&weaponMasteryCanActivate(item,state);
 const effectRule=s.poisonOnly?"Envenenar: selecione somente com dardo preparado. 1 Coragem; acerto aplica 1 acúmulo por 2 rodadas sem Sangramento. Nesta ficha, declaração antecipada ainda pendente.":masteryReady?
  "Especialização: primeira característica gratuita no acerto. Para tentar uma segunda, declare 1 Coragem antes de rolar; a recuperação normal do crítico devolve esse gasto em um crítico válido. A terceira característica da Especialização segue registro manual.":
  "Perícia de Armas: declare e pague 1 Coragem antes de rolar para tentar ativar a característica; a falha não devolve o gasto. Um crítico válido recupera Coragem pelo benefício normal, uma única vez.";
 const effects=specials.length?'<div class="fp-form-grid">'+
  (p.characteristicDeclared?'<p class="fp-caption full"><strong>Característica declarada:</strong> '+esc(p.characteristic||"Nenhuma")+'</p>':chooseEffect("characteristic","Característica escolhida",p.characteristic||""))+
  (s.critTier&&p.characteristic?chooseEffect("secondCharacteristic","Segunda característica (só no crítico)",p.secondCharacteristic||""):"")+
  '<p class="fp-caption">'+esc(effectRule)+'</p></div>'+
  '<p class="fp-caption">Somente características habilitadas e existentes na arma. O Narrador aplica danos e condições após confirmar o acerto.</p>'+cravarSelector:"";
 const trevasPayment=p.opts.trevas&&!specials.length?(s.freeElementEffect?
  '<p class="fp-caption">Trevas: efeito habilitado gratuito.</p>':
  '<p class="fp-caption">Trevas: ativação paga no acerto custa 1 Coragem.</p>'):'';
 const hemoControl=!p.opts.magicModular&&s.mayHemomancyDirectLife?
  '<div class="fp-alert"><strong>Amplificação de Sangue já paga</strong> · disponível para uma rolagem de magia de Sangue neste turno. '+
  '<button type="button" class="fp-secondary" data-action="hemo-link-roll" aria-pressed="'+(!!p.hemomancyDirectLife)+'">'+
  (p.hemomancyDirectLife?'✓ Vinculada: magia de Sangue amplificada':'Vincular esta rolagem à magia de Sangue amplificada')+'</button>'+
  (p.hemomancyDirectLife?'<button type="button" class="fp-secondary" data-action="hemo-target-shield" aria-pressed="'+(!!p.targetBloodArcaneShield)+'">'+
   (p.targetBloodArcaneShield?'✓ Escudo Arcano de Sangue ativo no alvo':'Alvo tem Escudo Arcano de Sangue ativo?')+'</button>':"")+
  '<p class="fp-caption">Escudos físicos e arcanos de outros elementos não anulam o dano direto à Vida. Somente Escudo Arcano de Sangue ativo e aplicável neutraliza essa propriedade. Sem foco, confirme que a magia é de Sangue com o Narrador. Após finalizar, não pode vincular outra rolagem neste turno.</p></div>':"";
 const fireChoices=!p.opts.magicModular&&p.mode==="conjuracao"&&p.base?.group==="practice"&&p.base.key==="armas_conjuracao"&&ownsSkill("fogo");
 const fireControl=fireChoices?
  '<div class="fp-alert"><strong>Fogo G2/G3 — Queimar ou Derreter (v0.76)</strong>'+
  '<label class="fp-form-field">Efeito declarado<select data-pending="fireMode">'+
   '<option value=""'+(!p.fireMode?' selected':'')+'>Nenhum / Fogo G1 convencional</option>'+
   '<option value="queimar"'+(p.fireMode==="queimar"?' selected':'')+'>G2 Queimar — E+P à Integridade</option>'+
   '<option value="derreter"'+(p.fireMode==="derreter"?' selected':'')+'>G3 Derreter — E+P à Integridade e +1 Vida direta</option></select></label>'+
  (p.fireMode?

   '<p class="fp-caption">Fogo G2 Queimar: 0 Coragem com Perícia e Grau habilitados, inclusive sem foco quando houver fonte elemental disponível. Fogo G3 Derreter: 1 Coragem. G4 plena (dois G3): 1 Coragem por elemento elevado + 1 Antecipar de mistura; a composição G4 ainda é manual.</p>'+
   '<p class="fp-caption">O dano de Derreter é à armadura + 1 Vida fixa, não o dano completo à Vida. Imunidades, área e excedente ficam sujeitos ao Narrador.</p>'
  :'')+'</div>':"";
 const controls=""+(p.shot?'<p class="fp-caption">Projéteis consumidos: '+Number(p.shot.count||1)+' × '+esc(p.shot.type)+' · restante: '+p.shot.remaining+(p.shotEffect?' · característica declarada: '+esc(p.shotEffect)+(s.comparisonPending?" (comparação posterior)":s.success?' (acerto; '+(p.shotEffect==="Envenenar"?"aplique Envenenamento":p.shotEffect==="Cravar"?"Narrador: confirme proteção física e ausência de Cravar ativo; escudo −2E em Levantar Escudo ou armadura −1A; sem dano ou Carga adicional":"efeito específico pendente de resolução pelo Narrador")+')':' (sem efeito na falha)'):"")+'</p>':"")+'<div class="fp-resolution-grid" aria-label="Usos de Antecipar">'+
 resolutionStepper(p,s,"cancelP","Anular Temor",'1'+resolutionRune("a")+' <span>→</span> −1'+resolutionRune("t"))+
 resolutionStepper(p,s,"pairs","Converter em Êxito",'2'+resolutionRune("a")+' <span>→</span> +1'+resolutionRune("e"))+
 resolutionStepper(p,s,"pass","Passar ação ao aliado",'1'+resolutionRune("a")+' <span>→ aliado</span>')+'</div>'+(s.symbolic?"":effects+trevasPayment+hemoControl+fireControl);
 const criticalNote=s.critTier?'<div class="fp-alert"><strong>Crítico de '+s.critTier+' dados mantidos!</strong> '+
  (s.criticalConverted?'1P convertido em 1E. ':'Sem Pavor próprio para converter. ')+
  (s.critTier>=3?'+1E e +1A. ':'')+
  'Recuperação de até '+s.critRecovery+' Coragem (respeitando o teto). '+
  (s.critTier===4?'Dano básico dobrado; interação com proteções ainda pendente. ':'')+'</div>':'';
 const resultStats='<div class="fp-outcome-stats fp-resolution-stats" aria-live="polite" aria-atomic="true">'+
 resolutionStat("de",s.resolutionMode==="known"?"DE alcançada":"DE alcançável",s.resolutionMode==="known"?s.reached+" / "+de:s.reached)+
 resolutionStat("e","Êxito",s.E)+resolutionStat("a","Antecipar",s.remainingA)+resolutionStat("t","Temor",s.P)+'</div>';
 const stats=s.resolutionMode!=="known"?'<div class="fp-outcome fp-resolution-outcome"><h4>Resultado rúnico</h4>'+criticalNote+resultStats+'</div>':'<div class="fp-outcome fp-resolution-outcome"><h4>'+esc(s.outcome)+'</h4>'+criticalNote+resultStats+
 (p.cravarRemovalShieldId?'<p class="fp-caption"><strong>RETIRAR CRAVAR — '+(s.success?'SUCESSO':'FALHA')+':</strong> '+s.reached+' contra DE '+p.opts.de+
  '. '+(s.success?'Ao finalizar, a arma será retirada do escudo e sua carga/penalidade serão removidas.':'A arma permanecerá cravada no escudo.')+
  ' Não é ataque e não causa dano; Pavor continua produzindo risco.</p>':
  (p.shieldThrowId?'<p class="fp-caption"><strong>ESCUDO BUMERANGUE:</strong> Ataque de Disciplina + Atributo(s), até 8 m. <strong>'+(s.shieldThrowOutcome?.returned?'ACERTO — escudo retorna no mesmo turno, mesmo com Pavor.':'FALHA — escudo cai no chão; '+(s.shieldThrowOutcome?.where==='caminho'?'queda no caminho, 1A pode permitir correr e recuperar.':'queda próxima ao alvo; pode atingir aliado próximo se alcançar a DE dele.')+' Distância de queda: '+s.shieldThrowOutcome?.distance+' m (E mantidos + P não anulado + E convertido por 2A).')+'</strong> Dano físico básico no acerto: <strong>'+s.damage+'</strong> (Êxitos válidos + piso(Pavor/2), crítico normal). Características da peça só se existirem e forem habilitadas; Pavor conserva seus riscos. A situação será registrada ao finalizar.</p>':'<p class="fp-caption" style="margin-top:9px">Dano básico se acertar: '+s.damage+'. Pavor não anulado conserva o risco e a transferência pertinente.</p>'))+
 (s.poisonOnly?'<p class="fp-caption"><strong>ZARABATANA:</strong> sem dano à Integridade ou à Vida. '+(s.active.includes("Envenenar")?"Envenenamento: 1 acúmulo por 2 rodadas; registre no alvo.":"Sem Envenenar ativado, nenhum acúmulo.")+'</p>':"")+
 (s.directLifeDamage!==null?'<p class="fp-caption"><strong>HEMOMANCIA — TODO O DANO À VIDA:</strong> '+s.directLifeDamage+' ponto(s) (dano calculado, sem passar pela Integridade da armadura nem escudo físico/arcano de outro elemento). Falha na DE = 0. Marcas de Sangue apenas pela Vida efetivamente perdida.</p>':"")+
 (s.bloodArcaneShieldNeutralized?'<p class="fp-caption"><strong>ESCUDO ARCANO DE SANGUE:</strong> propriedade de atingir diretamente a Vida neutralizada. '+s.damage+' de dano convencional potencial para resolver contra o Escudo Arcano de Sangue e demais proteções, incluindo imunidades e desgaste conforme o Narrador. Não aplicar '+s.damage+' automaticamente à Vida; o pagamento da amplificação não é reembolsado.</p>':"")+
 (s.fireArmorDamage!==null?'<p class="fp-caption"><strong>FOGO '+(s.fireMode==="derreter"?'G3 — DERRETER':'G2 — QUEIMAR')+':</strong> '+
  s.fireArmorDamage+' dano potencial à Integridade (E + 1 por P não anulado'+(s.critTier===4?'; crítico dobrando o dano à Integridade':'')+'). '+
  (s.fireMode==="derreter"?'Acrescenta exatamente <strong>'+s.fireDirectLifeDamage+' Vida direta</strong>, mesmo contra armadura, não multiplicada no crítico.':'<strong>0 Vida direta adicional</strong> por Queimar.')+
  ' O Narrador resolve imunidades, outras barreiras e eventual excedente convencional; sem alteração automática de ficha adversária.</p>':"")+
 (s.cravarApplied?'<p class="fp-caption"><strong>CRAVAR — ESCUDO FÍSICO:</strong> arma '+(p.opts.equipmentId?esc(item?.name||"Média/Pesada"):'Média/Pesada')+
  ' fica presa ao escudo '+(s.cravarTargetShield==="pesado"?'Pesado':s.cravarTargetShield==="medio"?'Médio':'Leve')+
  ' do alvo. Na ficha do defensor, marque Cravar no escudo: <strong>−1E por arma cravada ao Levantar Escudo</strong> e peso da arma enquanto carregar o conjunto. Não atinge Vida por si só.</p>':"")+
 (p.opts.shieldRaise?'<p class="fp-caption"><strong>LEVANTAR ESCUDO:</strong> Integridade simbólica E + P válidos = '+(s.E+s.P)+
  ' ('+s.E+'E + '+s.P+'P). '+(s.shieldCravarPenalty?'Arma cravada: <strong>−1E aplicado</strong> apenas nesta ação.':'Sem penalidade de Cravar no escudo equipado.')+'</p>':"")+
 (s.armorDamage!==null?'<p class="fp-caption"><strong>Perfurante à Integridade:</strong> '+s.armorDamage+' dano potencial (E + 1 por P não anulado; crítico quando aplicável). Não ignora a armadura nem concede dano extra direto à Vida. Se bloqueado por escudo pertinente, usar dano básico. '+(s.passivePiercing?'Característica passiva da arma de fogo, sem ativação.':'Característica ativada conforme custo normal.')+'</p>':'')+
 (p.opts.trevas?'<p class="fp-caption"><strong>Trevas:</strong> +2P já incluídos na DE; se houver dois alvos, a mesma rolagem deve ser confrontada com cada DE. Divida o Pavor residual o mais igualmente possível (ponto ímpar a alvo escolhido) ou concentre tudo em um alvo; registre manualmente, sem duplicar pontos.</p>':'')+
 (s.active.length?'<p class="fp-caption"><strong>Característica(s) ativada(s):</strong> '+s.active.map(esc).join(", ")+'. Resolver efeitos com Narrador.</p>':'')+'</div>';
 return '<p class="fp-caption"><strong>2. Resolver símbolos</strong> · '+desc+' · '+p.selected.length+' mantidos</p>'+stats+controls+

 (p.opts.shieldRaise&&s.dice.length?'<div class="fp-alert"><strong>Integridade simbólica do escudo físico: '+(s.E+s.P)+'</strong> · regra própria de Levantar Escudo.</div>':"")+
 (p.opts.magicModular?.shield&&s.dice.length?'<div class="fp-alert"><strong>Integridade temporária do Escudo Arcano: '+arcaneShieldIntegrity(s)+'</strong> · '+s.E+' Êxito(s) + '+Math.floor(s.P/2)+' por pares de Temor. '+(s.P%2?'A fração de ½ é descartada. ':"")+'O Temor residual mantém seus riscos. '+"Será registrada ao finalizar."+'</div>':"")+
 s.errors.filter(x=>x!=="Selecione os dados que deseja manter.").map(x=>'<div class="fp-alert invalid">'+esc(x)+'</div>').join("")+
 (!s.dice.length?'<div class="fp-alert">Selecione os dados que deseja manter.</div>':"")+
 (s.comparisonPending?'<p class="fp-caption">O resultado será registrado sem acerto ou falha. O Narrador compara a DE alcançável com a dificuldade quando necessário; efeitos condicionais ficam para resolução manual.</p>':"")+
 '<div class="fp-composer-actions fp-resolution-footer"><button class="fp-secondary" data-action="edit-kept" type="button">Voltar aos dados</button>'+
 '<button class="fp-primary-btn" data-action="finalize" type="button"'+(s.errors.length?" disabled":"")+'>Finalizar ação</button></div>';
}
function finalize(){
 const p=state.pending,s=score();
 if(!p||s.errors.length){toast(s?.errors?.[0]||"Rolagem inválida.");return;}
 consumeStrikeSpheres(state,p.opts);
 state.courage=clamp(state.courage-s.remainingCourageCost,0,maxCourage());
 
 const oldCourage=state.courage;
 if(s.critRecovery)state.courage=clamp(state.courage+s.critRecovery,0,maxCourage());
 const gainedCourage=state.courage-oldCourage;
 // As cargas de foco são consumidas pela conjuração concluída, mesmo se a DE falhar.
 const usedFocus=p.opts.magicFocusId?state.items.find(it=>it.id===p.opts.magicFocusId&&it.type==="foco"):null;
 if(usedFocus&&p.opts.magicCharges)usedFocus.focusCharges=Math.max(0,(usedFocus.focusCharges??usedFocus.grade)-p.opts.magicCharges);
 const secondUsedFocus=p.opts.magicSecondFocusId?state.items.find(it=>it.id===p.opts.magicSecondFocusId&&it.type==="foco"):null;
 if(Number(p.opts.magicGrade)===4&&secondUsedFocus&&p.opts.magicCharges)
  secondUsedFocus.focusCharges=Math.max(0,(secondUsedFocus.focusCharges??secondUsedFocus.grade)-p.opts.magicCharges);
 const baseName=p.base.group==="practice"&&p.base.key==="armas_conjuracao"?"Disciplina ("+(p.mode==="conjuracao"?"Conjuração":"Armas")+")":label(p.base.group,p.base.key);
 const name=(p.opts.magicModular?"Nv. "+p.opts.magicModular.level+" · "+p.opts.magicModular.components.map(c=>c.name).join(" + ")+" · ":p.opts.asura?"Punho Supremo de Asura · ":p.opts.sphereShot?"Disparo de Esferas Espirituais · ":p.opts.maosLeves?"Mãos Leves · ":p.shieldThrowId?"Escudo Bumerangue · ":p.cravarRemovalShieldId?"Retirar Cravar · ":"")+baseName+" + "+label(p.attribute.group,p.attribute.key)+(p.third?" + "+label(p.third.group,p.third.key):"");
 const removalShield=p.cravarRemovalShieldId?state.items.find(it=>it.id===p.cravarRemovalShieldId&&it.type==="escudo"&&it.embeddedWeapon):null;
 const removalSuccess=!!(removalShield&&s.success);
 const thrownShield=p.shieldThrowId?state.items.find(it=>it.id===p.shieldThrowId&&it.type==="escudo"):null;
 if(thrownShield&&s.shieldThrowOutcome?.grounded){
  thrownShield.equipped=false;thrownShield.shieldGrounded=true;
  thrownShield.shieldFallCase=s.shieldThrowOutcome.where;
  thrownShield.shieldFallMeters=s.shieldThrowOutcome.distance;
 }
 state.history.unshift({date:new Date().toISOString(),name,outcome:s.outcome,de:s.resolutionMode==="known"?p.opts.de:null,resolutionMode:s.resolutionMode,comparisonPending:s.comparisonPending,passedAlly:Number(p.pass)===1,damagePotential:s.damagePotential,declaredCharacteristics:[p.characteristic,p.secondCharacteristic,p.shotEffect].filter(Boolean),declaredFireMode:p.fireMode||"",declaredHemomancy:!!p.hemomancyDirectLife,reached:s.reached,
  cravarRemovalAttempt:!!p.cravarRemovalShieldId,cravarRemovalSuccess:removalSuccess,cravarRemovalShieldName:removalShield?.name||"",
  shieldThrowId:p.shieldThrowId||"",shieldThrowMeters:p.opts.shieldThrowMeters||0,
  shieldThrowReturned:s.comparisonPending&&p.shieldThrowId?null:!!s.shieldThrowOutcome?.returned,shieldThrowFallCase:s.shieldThrowOutcome?.grounded?s.shieldThrowOutcome.where:"",shieldThrowFallMeters:s.shieldThrowOutcome?.distance??null,
  asura:!!p.opts.asura,asuraSpheresSpent:(p.opts.asura||p.opts.sphereShot)?p.opts.spiritualSpheres:0,sphereShot:!!p.opts.sphereShot,asuraCourageSpent:p.opts.asura?1:0,asuraD20Face:p.opts.asura?(p.dice.find(d=>d.asuraSpecial&&d.sides===20)?.face??null):null,asuraNeutral:!!p.opts.asura,E:s.E,A:s.remainingA,P:s.P,critTier:s.critTier,critConverted:s.criticalConverted,item:state.items.find(x=>x.id===p.opts.equipmentId)?.name||"",active:s.comparisonPending?[]:s.active,
  courageRecovered:gainedCourage,magicElement:p.opts.magicElement||"",magicGrade:p.opts.magicGrade||0,
  magicFocusName:p.opts.magicModular?.focusRows.map(x=>x.name).join(" + ")||usedFocus?.name||"",magicChargesSpent:p.opts.magicModular?.focusSpent??(p.opts.magicCharges||0),magicAmplify:!!p.opts.magicAmplify,
  magicSecondElement:p.opts.magicSecondElement||"",magicSecondFocusName:secondUsedFocus?.name||"",
  magicSecondChargesSpent:Number(p.opts.magicGrade)===4?(p.opts.magicCharges||0):0,magicG4MixASpent:!p.opts.magicModular&&Number(p.opts.magicGrade)===4?1:0,
  magicModular:p.opts.magicModular||null,arcaneShieldIntegrity:p.opts.magicModular?.shield?(s.success?arcaneShieldIntegrity(s):0):null,magicTotalTurns:p.opts.magicModular?recordedMagicWait(p.opts.magicModular)+1:p.opts.magicGrade?magicPreparationTurns(p.opts.magicGrade,p.opts.magicCharges||0,!!p.opts.magicFocusId,!!p.opts.magicSecondFocusId,p.opts.magicElement):0,magicPreparationTurns:p.opts.magicModular?recordedMagicWait(p.opts.magicModular):p.opts.magicGrade?magicPreparationTurns(p.opts.magicGrade,p.opts.magicCharges||0,!!p.opts.magicFocusId,!!p.opts.magicSecondFocusId,p.opts.magicElement):0,
  cravarApplied:s.cravarApplied,cravarTargetShield:s.cravarTargetShield,shieldCravarPenalty:s.shieldCravarPenalty,damage:s.damage,armorDamage:s.armorDamage,fireMode:s.fireMode,fireArmorDamage:s.fireArmorDamage,fireDirectLifeDamage:s.fireDirectLifeDamage,directLifeDamage:s.directLifeDamage,bloodArcaneShieldNeutralized:s.bloodArcaneShieldNeutralized,health:s.health.id,trevas:!!p.opts.trevas,
   manejoPerfeitoActive:!!s.manejoPerfeitoActive,golpeCertoTriggered:!!s.manejoPerfeitoGolpeCerto,
  faces:s.dice.map(d=>({id:d.id,sides:d.sides,face:d.face})),rolledFaces:p.dice.map(d=>({id:d.id,sides:d.sides,face:d.face,kept:p.selected.includes(d.id)}))});
 // Uma conjuração vinculada consome a oportunidade também quando neutralizada pelo Escudo de Sangue.
 if(s.hemomancyLinked)state.hemomancy.directLifeResolved=true;
 if(removalSuccess)removalShield.embeddedWeapon=""; // Remover −2E e massa extra somente após sucesso
 registerMagicConcentration(p,s);
 if(druidActive()&&(state.transformation.size==="media"&&s.P>s.E||["grande","gigante"].includes(state.transformation.size)&&s.P>0))druidRevert();
 state.history[0].manaRecovered=recoverTurnMana(p.opts.recoverManaOnFinalize);
 // Fotografia dos recursos após a finalização; nunca reconstruir a partir da ficha atual.
 state.history[0].lifeAtRoll=state.life;
 state.history[0].courageAtRoll=state.courage;
 state.history=state.history.slice(0,20);state.pending=null;save();render();
 if(rpgSessionAvailable()){setRpgPanel("roll",false);setRpgPanel("history",true);}
 toast(p.shieldThrowId&&!s.comparisonPending?(s.shieldThrowOutcome?.returned?
  "Escudo Bumerangue acertou e retornou no mesmo turno. Pavor mantém seus riscos.":
  "Escudo Bumerangue falhou e caiu "+(s.shieldThrowOutcome?.where==="caminho"?"no caminho":"próximo ao alvo")+". Recupere conforme Arremesso de Armas; ficou desequipado."):
  p.cravarRemovalShieldId?(removalSuccess?"Sucesso: arma retirada do escudo; carga e penalidade atualizadas.":"Falha: arma permanece cravada no escudo."):
  (s.critTier?"Crítico de "+s.critTier+" dados! · ":"")+s.outcome+" · DE "+s.reached+(s.resolutionMode==="known"?"/"+p.opts.de:" alcançável"));
}
function updateGrade(group,id,delta){
 if(viewMode==="sheet"&&!editMode){toast("Evolua as Aptidões no Codex Genético.");return;}
 if(state.pending){toast("Finalize a rolagem antes de modificar fontes.");return;}
 if(state.creationLocked&&!editMode&&delta<0){toast("Ative Editar ficha para reduzir graus. Avanços positivos podem usar XP livre.");return;}
 const p=SOURCE_PROPS[group];if(!p||!GROUPS[group].some(x=>x[0]===id)||![-1,1].includes(delta))return;
 const old=state[p][id]||0,next=clamp(old+delta,0,6);
 if(next===old)return;
 if(next<1&&isRacialGradeOne(group,id)){toast("Grau 1 é concedido pela origem e não pode ser removido.");return;}
 const purchaseCost=delta>0?xpStepCost(group,id,1):0;
 if(delta>0){
   if(!canAfford(group,purchaseCost)){toast("XP insuficiente: este avanço custa "+purchaseCost+" XP.");return;}
 }else{
  const tmp=structuredClone(state);tmp[p][id]=next;
  const problem=dependentsValid(tmp);
  if(problem){toast("Não é possível reduzir: "+problem);return;}
 }
 state[p][id]=next;
 for(const item of state.items)if(item.equipped&&item.type==="armadura"&&!canEquipArmor(state,item))item.equipped=false;
 render();save();
 if(delta>0)toast("Grau "+next+" comprado por "+purchaseCost+" XP.");
 else toast("Grau reduzido para "+next+". XP da ficha recalculado.");
}
function adjustItemIntegrity(item,delta){
 if(!NPC_MODE&&item?.type==="armadura"){toast("Integridade da armadura é registrada pela resolução do conflito.");return;}
 if(!item||!["armadura","escudo"].includes(item.type)||![-1,1].includes(Number(delta)))return;
 if(item.type==="escudo")changeShieldIntegrity(item,Number(delta));
 else item.hp=clamp(item.hp+Number(delta),0,item.max);
 renderInventory();renderVitals();save();
}
function adjustResource(resource,delta){
 if(![-1,1].includes(Number(delta)))return;
 if(resource==="integrity"){if(NPC_MODE)adjustItemIntegrity(equippedArmor(),delta);return;}
 if(!["life","courage"].includes(resource))return;
 if(resource==="courage"&&delta<0&&state.courage>0){

  
 }
 const max=resource==="life"?maxLife():maxCourage();
 const before=state[resource];state[resource]=clamp(before+delta,0,max);if(resource==="life"&&state.life<before){cancelMagicForDamage(0,true);render();}else {renderVitals();renderHemomancy();}save();
}
// Mãos Leves: exceção deliberada e EXCLUSIVA à combinação usual de fontes.
function prepareMaosLeves(){
 if(!ownsSkill("maos-leves")||skillReq("maos-leves")||state.pending||editMode){
  toast("Mãos Leves requer a Perícia, seus requisitos e nenhuma rolagem/edição pendente.");return;
 }
 const ask=(question,min,max)=>{
  const value=prompt(question);
  if(value===null)return null;
  const n=Number(value.trim());
  if(!value.trim()||!Number.isInteger(n)||n<min||n>max){toast("Informe um número inteiro válido.");return null;}
  return n;
 };
 const de=ask("Mãos Leves: DE defensiva do inimigo (0 a 30).",0,30);if(de===null)return;
 const grade=ask("Grau da arma, escudo ou armadura que pretende retirar (1 a 4).",1,4);if(grade===null)return;
 const equipped=confirm("O item está EQUIPADO? Em caso negativo, o peso NÃO aumenta a DE.");
 let weight=0;
 if(equipped){
  const answer=ask("Peso do item EQUIPADO a somar à DE: Leve = 1, Médio = 2. Outros pesos: use o valor confirmado pelo Narrador (0 a 30).",0,30);
  if(answer===null)return;weight=answer;
 }
 const finalDe=de+grade+weight;
 if(finalDe>30){toast("DE calculada acima do teto configurável do rolador (30). Confirme a resolução manual com o Narrador.");return;}
 draft=freshDraft();draft.maosLeves=true;draft.mode="armas";
 draft.base={group:"practice",key:"armas_conjuracao"};
 draft.attribute={group:"practice",key:"furtividade"};draft.de=finalDe;
 sheetPage="play";render();save();
 revealRollComposer("composer-content",{behavior:"smooth",block:"start"});
 toast("Mãos Leves: DE "+de+" + Grau "+grade+(equipped?" + peso "+weight:" + peso 0 (não equipado)")+" = "+finalDe+". Teste sem dano; Narrador confirma retirada.");
}
function prepareArmadilha(){
 if(!ownsSkill("pericia-armadilha")||skillReq("pericia-armadilha")||state.pending||editMode){toast("Perícia em Armadilha indisponível: confira a compra e finalize qualquer rolagem.");return;}

 draft=freshDraft();draft.mode="normal";draft.situation="vantagem";draft.quickPrepared="pericia-armadilha";
 draft.base={group:"know",key:"protecao"};
 draft.attribute={group:"attr",key:(state.attributes.destreza||0)>0?"destreza":"inteligencia"};
 sheetPage="play";render();save();revealRollComposer("composer-content",{behavior:"smooth",block:"start"});
 toast("Teste de armadilha: Proteção + Atributo, Vantagem (+1A). Ajuste a DE informada pelo Narrador.");
}
function sphereCount(){return clamp(Math.floor(state.spiritualSpheres?.count||0),0,5);}
function logSkillAction(name,outcome){
 state.history.unshift({date:new Date().toISOString(),name,outcome,de:0,reached:0,E:0,A:0,P:0,faces:[],damage:0});
 state.history=state.history.slice(0,20);
}
function renderSkills(){
 const bar=$("skills-filterbar");if(bar&&!bar.firstChild)bar.innerHTML=skillFilterControls();
 const defensiveNotes=(ownsSkill("sacrificio-heroico")?'<p class="fp-alert"><strong>Sacrifício Heroico:</strong> proteja alguém a até 8 m, mesmo sem antecipação de seu turno. O dano segue para sua armadura ou Vida, conforme o Narrador; não é um ataque adicional.</p>':"")+
  (ownsSkill("escudo-refletor")?'<p class="fp-alert"><strong>Escudo Refletor:</strong> com escudo físico equipado, reflita ao inimigo apenas o dano efetivo da parcela de Pavor do ataque recebido. Não diminui o golpe original; proteções e resultado devem ser resolvidos pelo Narrador.</p>':"")+
  (ownsSkill("transformacao-elemental")&&ownsSkill("sagrado")?'<p class="fp-alert"><strong>Aura Sagrada:</strong> ao assumir efetivamente a forma Sagrada, pessoas a até 3 m recebem +1 Coragem, até o próprio teto. É um efeito da Transformação Elemental; não se repete automaticamente a cada turno. Registre o efeito nas fichas.</p>':"")+
  (ownsSkill("sentido-elemental")?'<p class="fp-alert"><strong>Sentido Elemental:</strong> gaste 1 Coragem para analisar um alvo e conhecer sua afinidade elemental (informada pelo Narrador). <button type="button" class="fp-secondary" data-action="sentido-elemental-use"'+(state.pending||state.courage<1?' disabled':'')+'>Analisar alvo (−1 Coragem)</button></p>':"");
 const antimagicNotes=(ownsSkill("cancelar-magia")?'<p class="fp-alert"><strong>Cancelar Magia:</strong> magia percebida a até 8 m, com pelo menos 1 Pavor mantido. Requer sua Perícia no elemento e 1 Coragem para alcançar resultado <strong>igual ou maior (≥)</strong> que a DE declarada da conjuração (todos os valores mantidos); empate cancela. <button type="button" class="fp-secondary" data-action="cancelar-magia-use"'+(state.pending||state.courage<1||editMode?' disabled':'')+'>Declarar tentativa (−1 Coragem)</button> A ficha registra a tentativa; o teste e a anulação devem ser resolvidos com o Narrador.</p>':"")+
  (ownsSkill("mudanca-elemental")?'<p class="fp-alert"><strong>Mudança Elemental:</strong> altere o elemento de criatura, armadura ou ambiente até 8 m para um elemento cuja Perícia já possui. Duração <strong>E − T, com E − T > 0</strong>. Unidade de duração, resistência e custo de ativação pendentes; efeito manual.</p>':"")+
  (ownsSkill("desencantar")?'<p class="fp-alert"><strong>Desencantar:</strong> remova elementos ou imunidades até 8 m, inclusive em itens encantados. Não remove o elemento natural de criatura constituída desse elemento; não exclua objetos nem criaturas automaticamente.</p>':"")+
  (ownsSkill("espelho-magico")?'<p class="fp-alert"><strong>Espelho Mágico:</strong> passivo. Reflita ao conjurador a parcela de <strong>dano mágico de Pavor mantido, antes da armadura absorver ou anular</strong>; funciona mesmo quando a armadura bloqueia tudo. Não funciona contra ataque físico. Aplicação manual; não confundir com Escudo Refletor.</p>':"");
 const newSkillNotes=[
  ownsSkill("maos-leves")?'<p class="fp-alert"><strong>Mãos Leves:</strong> teste excepcional de Disciplina + Furtividade para tirar arma, escudo ou armadura de inimigo em combate. DE inimiga + Grau + peso somente se equipado. <button type="button" class="fp-secondary" data-action="maos-leves-prepare"'+(state.pending||editMode?' disabled':'')+'>Calcular DE e preparar teste</button> A retirada do inventário inimigo é confirmada pelo Narrador.</p>':"",
  ownsSkill("pericia-armadilha")?'<p class="fp-alert"><strong>Perícia em Armadilha:</strong> Vantagem (+1A) para armar/desarmar armadilhas com Proteção. <button type="button" class="fp-secondary" data-action="armadilha-prepare"'+(state.pending||editMode?' disabled':'')+'>Preparar Proteção + Vantagem</button></p>':"",
  ownsSkill("golpe-furtivo")?'<p class="fp-alert"><strong>Golpe Furtivo:</strong> marque «Golpe Furtivo» no rolador de Disciplina + Atributo durante ataque furtivo com arma habilitada: +1 dado da arma, máximo de 9 dados rolados.</p>':"",
  ownsSkill("bioetica")?'<p class="fp-alert"><strong>Bioética:</strong> requer Destreza 3, confirmada. Homúnculo elemental de carne feito com DNA de duas criaturas, sangue e tecidos vivos, usa <strong>ficha própria</strong> com XP e custos por porte conforme Domar Criaturas, acompanhando o XP total do criador. <a href="../criar-conflito/" target="_blank" rel="noopener noreferrer">Abrir Criar Conflito para montar ficha própria</a>. Porte, quantidades dos materiais e procedimento de criação ainda não definidos.</p>':"",
  ownsSkill("pesquisa-avancada-pocoes")?'<p class="fp-alert"><strong>Pesquisa Avançada em Poções:</strong> +1E em testes para criar poções e habilita poções elementais. Receitas e valores pendentes; marque a criação de poções no rolador para somar +1E, sem alterar outras ações.</p>':"",
  ownsSkill("corpo-fechado")?'<p class="fp-alert"><strong>Corpo Fechado:</strong> por 1 Coragem, Vitalidade protegida de danos e efeitos de golpes com armas físicas por 1 rodada. <button type="button" class="fp-secondary" data-action="corpo-fechado-use"'+(state.pending||state.courage<1||editMode?' disabled':'')+'>Ativar (−1 Coragem)</button> A rodada e os ataques são resolvidos manualmente.</p>':"",
  ownsSkill("invocar-esfera-espiritual")?'<p class="fp-alert"><strong>Esferas Espirituais:</strong> <strong>'+sphereCount()+'/5</strong> armazenadas; <strong>'+state.spiritualSpheres.createdThisRound+'/5</strong> criadas nesta rodada. <strong>1 Coragem = 1 esfera; +1 Grau temporário de Força por esfera</strong>. <button type="button" class="fp-secondary" data-action="sphere-create"'+(state.pending||state.spiritualSpheres.createdThisRound>=5||sphereCount()>=5||state.courage<1||editMode?' disabled':'')+'>Criar esfera (−1 Coragem)</button> <button type="button" class="fp-secondary" data-action="sphere-next-round"'+(!state.spiritualSpheres.createdThisRound||state.pending||editMode?' disabled':'')+'>Confirmar próxima rodada</button> <strong>Punho Supremo de Asura:</strong> selecione a técnica no rolador de Disciplina + Força; consome todas as esferas e 1 Coragem de ativação, com retenção adicional gratuita. Dano neutro.</p>':"",
  ownsSkill("absorver-esferas")?'<p class="fp-alert"><strong>Absorver Esferas:</strong> consome <strong>TODAS</strong> as esferas e recupera a mesma quantidade de Coragem, até o teto. <button type="button" class="fp-secondary" data-action="sphere-absorb"'+(sphereCount()<1||state.pending||editMode?' disabled':'')+'>Absorver '+sphereCount()+' esferas</button></p>':"",
  ownsSkill("impacto-psiquico")?'<p class="fp-alert"><strong>Impacto Psíquico:</strong> golpe psíquico que pode usar efeitos de arma por 1 Coragem. <button type="button" class="fp-secondary" data-action="impacto-psiquico-use"'+(state.pending||state.courage<1||editMode?' disabled':'')+'>Declarar golpe (−1 Coragem)</button> Dados e efeitos concretos dependem do Narrador.</p>':"",
  ownsSkill("disparo-esferas-espirituais")?'<p class="fp-alert"><strong>Disparo de Esferas Espirituais:</strong> golpe de longo alcance; consome todas as esferas e permite manter 1 dado adicional sem Coragem. Prepare no rolador de Disciplina + Força. Artista Marcial e Impacto Psíquico: resolução manual.</p>':"",
  ownsSkill("dilema")?'<p class="fp-alert"><strong>Dilema:</strong> pacto imobiliza a si e ao adversário até um dos dois ficar inconsciente. Ativação e resistência pendentes; não altera a ficha inimiga automaticamente.</p>':"",
  ownsSkill("passo-etereo")?'<p class="fp-alert"><strong>Passo Etéreo:</strong> 1 esfera para deslocamento em linha reta de até 8 m em qualquer direção, ignorando esquiva de DE. <button type="button" class="fp-secondary" data-action="sphere-spend" data-id="passo-etereo"'+(sphereCount()<1||state.pending||editMode?' disabled':'')+'>Usar Passo Etéreo (−1 esfera)</button></p>':""
 ].join("");
 const fireResistanceNote=ownsSkill("resistencia-a-fogo")?'<p class="fp-alert"><strong>Resistência pessoal a Fogo ativa:</strong> metade do dano de Fogo que atingir a <strong>Vida</strong> do portador; <strong>0 dano direto à Vida por Derreter G3</strong>. <strong>Não reduz dano à Integridade da armadura.</strong> Aplicação numérica manual; frações pendentes.</p>':"";
 $("skills-list").innerHTML=defensiveNotes+antimagicNotes+newSkillNotes+fireResistanceNote+(filteredSkills().map(item=>skillCompactCard(item,false)).join("")||'<div class="fp-skill-empty">Nenhuma Perícia corresponde aos filtros.</div>');
 $("weapon-focus-wrap").hidden=true;
 $("weapon-focus").value=state.weaponFocus;
 $("weapon-focus").disabled=(state.creationLocked&&!editMode)||!!state.pending;
}
function inventorySelect(field,value,values,id){
 return'<select data-item-field="'+field+'" data-id="'+esc(id)+'">'+values.map(([k,v])=>'<option value="'+k+'"'+(k===value?" selected":"")+'>'+esc(v)+'</option>').join("")+'</select>';
}
function handLayout(items){
 const held=items.filter(it=>handItem(it)&&it.equipped&&!it.shieldGrounded);
 const slots=held.flatMap(it=>Array.from({length:itemHands(it)},(_,index)=>({item:it,continuation:index>0})));
 const quick=items.filter(it=>itemPosition(it)==="quick").flatMap(it=>Array.from({length:it.qty},()=>it));
 return {slots,quick,free:Math.max(0,2-slots.length)};
}
function inventoryPositionOptions(it){
 const current=itemPosition(it);
 if(it.shieldGrounded)return [];
 const options=it.ammoRole==="container"?["quick","bag"]:it.type==="arma"?["hands","quick","bag"]:it.type==="escudo"?["hands","bag"]:[];
 return options.filter(pos=>pos!==current);
}
function handPanelMarkup(items=state.items){
 const {slots,quick,free}=handLayout(items);
 const chip=(it,label,continuation=false)=>it?'<button type="button" class="fp-hand-slot is-occupied'+(continuation?' is-linked':'')+'" data-hand-item="'+esc(it.id)+'" data-inventory-drag="'+esc(it.id)+'" draggable="true" aria-label="'+esc(label+" · "+it.name+(continuation?" · segunda mão":""))+'" aria-haspopup="dialog" aria-expanded="false" aria-controls="fp-hand-tooltip">'+codexItemIcon(it)+'</button>':'<div class="fp-hand-slot is-free" aria-label="'+esc(label+" livre")+'"></div>';
 const held=(entry,i)=>chip(entry?.item,"Mão "+(i+1),!!entry?.continuation);
 const ready=(it,i)=>chip(it,"Espaço "+(i+1));
 return '<section class="fp-hand-panel" aria-label="Mãos e acesso rápido"><div class="fp-hand-row" data-inventory-drop="hands"><div class="fp-hand-label"><strong>Mãos</strong><small>'+free+'/2 livres</small></div><div class="fp-hand-grid">'+[0,1].map(i=>held(slots[i],i)).join("")+'</div></div><div class="fp-hand-row" data-inventory-drop="quick"><div class="fp-hand-label"><strong>Acesso rápido</strong><small>'+quick.length+'/3 ocupados</small></div><div class="fp-quick-grid">'+[0,1,2].map(i=>ready(quick[i],i)).join("")+'</div></div>'+(slots.length>2||quick.length>3?'<p class="fp-caption">Espaços excedidos; reorganize pelo inventário completo.</p>':"")+'<p class="fp-hand-note" data-inventory-drop="bag"><span class="fp-hand-instruction">Consulte os ícones; arraste ou toque para mover.</span><span class="fp-hand-drop-label">Solte aqui para guardar na mochila</span></p></section>';
}
let handTooltipTrigger=null,handTooltipPinned=false,inventoryDragId=null;
function closeHandTooltip(restoreFocus=false){
 const trigger=handTooltipTrigger;
 if(trigger)trigger.setAttribute("aria-expanded","false");
 handTooltipTrigger=null;handTooltipPinned=false;
 const tip=$("fp-hand-tooltip");if(tip)tip.hidden=true;
 if(restoreFocus&&trigger?.isConnected)trigger.focus();
}
function handTooltipMarkup(it,pinned){
 const pos=itemPosition(it),labels={hands:"Puxar para as mãos",quick:"Guardar no corpo",bag:"Guardar na mochila"};
 const integrity=it.type==="escudo"?shieldIntegrityDisplay(it):{hp:it.hp,max:it.max};
 const info=[equipmentDetails(it),"Grau "+it.grade+" · "+pad(itemLoad(it))+" Cargas · Qtd. "+it.qty,({hands:"Equipado",quick:"Acesso rápido",bag:"Mochila"})[pos]];
 if(handItem(it))info.push("Empunhadura: "+itemHands(it)+" mão(s)");
 if(integrity.max>0)info.push("Integridade: "+integrity.hp+" / "+integrity.max);
 if(it.type==="arma"&&it.range>0&&effectiveWeaponRange(it)!==it.range)info.push("Alcance efetivo: "+effectiveWeaponRange(it)+" m");
 if(it.ammoRole==="container"&&it.ammoMix)info.push(Object.entries(it.ammoMix).map(([k,n])=>k+": "+n).join(" · "));
 if(it.packSize>0)info.push("Munição: "+it.ammoRemaining+" / "+it.packSize);
 if(it.storageCapacity>0)info.push("Capacidade: "+it.storageCapacity+" munições");
 if(it.embeddedWeapon)info.push("Arma cravada: "+it.embeddedWeapon);
 if(it.catalogId)info.push("Preço de referência: "+it.priceVT+" VT");
 return '<div class="fp-hand-tooltip-heading"><strong>'+esc(it.name)+'</strong>'+(pinned?'<button type="button" data-hand-close aria-label="Fechar detalhes">×</button>':"")+'</div>'+info.filter(Boolean).map(line=>'<p>'+esc(line)+'</p>').join("")+(it.description?'<p>'+esc(it.description)+'</p>':"")+(pinned?'<div class="fp-hand-actions">'+inventoryPositionOptions(it).map(pos=>'<button type="button" class="fp-secondary" data-action="inventory-position" data-id="'+esc(it.id)+'" data-position="'+pos+'">'+labels[pos]+'</button>').join("")+'</div><small>Em combate, respeite as penalidades de saque.</small>':"");
}
function showHandTooltip(trigger,pinned=false){
 if(inventoryDragId||handTooltipPinned&&!pinned)return;
 const it=state.items.find(x=>x.id===trigger.dataset.handItem);if(!it)return;
 closeHandTooltip();
 let tip=$("fp-hand-tooltip");
 if(!tip){tip=document.createElement("div");tip.id="fp-hand-tooltip";tip.className="fp-hand-tooltip";document.body.append(tip);}
 tip.setAttribute("role",pinned?"dialog":"tooltip");tip.setAttribute("aria-label",it.name);
 tip.innerHTML=handTooltipMarkup(it,pinned);tip.hidden=false;tip.classList.toggle("is-pinned",pinned);
 handTooltipTrigger=trigger;handTooltipPinned=pinned;trigger.setAttribute("aria-expanded","true");
 const r=trigger.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(8,Math.min(r.left,window.innerWidth-w-8))+"px";
 tip.style.top=Math.max(8,Math.min(r.bottom+6+h<=window.innerHeight-8?r.bottom+6:r.top-h-6,window.innerHeight-h-8))+"px";
 if(pinned)tip.querySelector("[data-hand-close]")?.focus({preventScroll:true});
}
function clearInventoryDrag(){
 inventoryDragId=null;
 document.body.classList.remove("fp-inventory-dragging");
 document.querySelectorAll(".fp-inventory-drop-ready,.fp-inventory-drop-over").forEach(el=>el.classList.remove("fp-inventory-drop-ready","fp-inventory-drop-over"));
}
function bindInventorySlots(){
 document.addEventListener("pointerover",event=>{
  if(event.pointerType!=="mouse")return;
  const trigger=event.target.closest?.("[data-hand-item]");
  if(trigger&&!trigger.contains(event.relatedTarget))showHandTooltip(trigger);
 });
 document.addEventListener("pointerout",event=>{
  if(event.pointerType!=="mouse"||handTooltipPinned)return;
  const trigger=event.target.closest?.("[data-hand-item]");
  if(trigger&&trigger===handTooltipTrigger&&!trigger.contains(event.relatedTarget))closeHandTooltip();
 });
 document.addEventListener("click",event=>{
  const trigger=event.target.closest?.("[data-hand-item]");
  if(trigger){if(handTooltipPinned&&handTooltipTrigger===trigger)closeHandTooltip(true);else showHandTooltip(trigger,true);return;}
  if(event.target.closest?.("[data-hand-close]")){closeHandTooltip(true);return;}
  if(!event.target.closest?.("#fp-hand-tooltip"))closeHandTooltip();
 });
 document.addEventListener("keydown",event=>{if(event.key==="Escape"&&handTooltipTrigger)closeHandTooltip(handTooltipPinned);});
 window.addEventListener("resize",()=>closeHandTooltip());
 window.addEventListener("scroll",event=>{if(!event.target.closest?.("#fp-hand-tooltip"))closeHandTooltip();},true);
 document.addEventListener("dragstart",event=>{
  const source=event.target.closest?.("[data-inventory-drag]");
  if(!source||!event.dataTransfer)return;
  const it=state.items.find(x=>x.id===source.dataset.inventoryDrag);
  if(!it||!inventoryPositionOptions(it).length){event.preventDefault();return;}
  closeHandTooltip();clearInventoryDrag();inventoryDragId=it.id;
  event.dataTransfer.effectAllowed="move";event.dataTransfer.setData("text/plain",it.name);
  document.body.classList.add("fp-inventory-dragging");
  const positions=inventoryPositionOptions(it);
  document.querySelectorAll("[data-inventory-drop]").forEach(el=>el.classList.toggle("fp-inventory-drop-ready",positions.includes(el.dataset.inventoryDrop)));
 });
 document.addEventListener("dragover",event=>{
  if(!inventoryDragId)return;
  const target=event.target.closest?.(".fp-inventory-drop-ready");
  document.querySelectorAll(".fp-inventory-drop-over").forEach(el=>{if(el!==target)el.classList.remove("fp-inventory-drop-over");});
  if(!target)return;
  event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect="move";target.classList.add("fp-inventory-drop-over");
 });
 document.addEventListener("dragleave",event=>{
  const target=event.target.closest?.(".fp-inventory-drop-over");
  if(target&&!target.contains(event.relatedTarget))target.classList.remove("fp-inventory-drop-over");
 });
 document.addEventListener("drop",event=>{
  if(!inventoryDragId)return;
  const target=event.target.closest?.(".fp-inventory-drop-ready"),id=inventoryDragId;
  event.preventDefault();clearInventoryDrag();
  if(target)moveInventoryItem(id,target.dataset.inventoryDrop);
 });
 document.addEventListener("dragend",clearInventoryDrag);
}
function moveInventoryItem(id,pos){
 const it=state.items.find(x=>x.id===id);if(!it||!setItemPosition(it,pos))return false;
 if(it.equipped&&usingDiscipline()&&combatItem(it,draft.mode).length)draft.equipmentId=it.id;
 if(!it.equipped&&draft.equipmentId===it.id)draft.equipmentId="";
 renderInventory();renderVitals();renderComposer();if(viewMode==="builder")renderWizard();save();return true;
}
function renderInventory(){
 closeHandTooltip();clearInventoryDrag();
 const focusSelector=$("focus-test-model");
 if(focusSelector){
  const previous=focusSelector.value,models=CATALOG.filter(x=>x.kind==="focus"&&x.grade===1);
  focusSelector.innerHTML=models.map(x=>'<option value="'+esc(x.name)+'">'+esc(x.name)+'</option>').join("");
  if(models.some(x=>x.name===previous))focusSelector.value=previous;
 }
 const load=loadUsed(),max=capacity(),fill=$("load-bar-fill");
 const count=$("inventory-quick-items"),equipped=$("inventory-quick-equipped"),quickLoad=$("inventory-quick-load");
 if(count)count.textContent=String(state.items.length);
 if(equipped)equipped.textContent=String(state.items.filter(it=>it.equipped).length);
 if(quickLoad)quickLoad.textContent=pad(load)+" / "+max+" Cargas";
 fill.style.width=Math.min(100,max?load/max*100:0)+"%";fill.classList.toggle("over",load>max);
 $("load-caption").textContent="Carga física: "+pad(load)+" / "+max+" Cargas ("+pad(loadPercent())+"%) · "+loadStatus(loadPercent())+(load>max?" · capacidade excedida":"")+". Focos usam carga convencional."+(loadPercent()>=100&&!NPC_MODE?" Sobrecarga: −2E nos testes afetados e metade do deslocamento.":"");
 const cargoPanel=$("inventory-cargo-panel");
 if(cargoPanel)cargoPanel.hidden=NPC_MODE;
 if(!NPC_MODE&&cargoPanel){
  $("inventory-cargo-total").textContent=pad(load)+" / "+max+" Cargas transportado";
  $("inventory-cargo-balance").textContent=loadStatus(loadPercent())+" · "+pad(loadPercent())+"%";
  const grid=$("inventory-load-grid");
  grid.innerHTML=cargoGridMarkup();
  grid.setAttribute("aria-label",pad(load)+" de "+max+" Cargas ocupados ("+pad(loadPercent())+"%). "+loadStatus(loadPercent())+". Cada célula representa 0,5 Carga; cores diferenciam os tipos de item.");
  const parts=cargoCapacitySources();
  $("inventory-capacity-sources").innerHTML=cargoCapacitySourcesMarkup();
  $("inventory-capacity-equation").textContent="8 + Força "+(state.attributes.forca||0)+" + ⌊Vigor "+(state.attributes.vigor||0)+" / 2⌋ = "+max+" Cargas · inclui mochila inicial de 3";
  const overflow=$("inventory-cargo-overflow");
  overflow.hidden=!(load>max||bodyLoad()>bodyCapacity()+1e-9||backpackLoad()>3+1e-9||quickSlots()>3);
  overflow.textContent=overflow.hidden?"":"Capacidade por compartimento excedida. Reorganize os itens; fichas antigas não perdem equipamentos automaticamente.";
 }
 const filterSelect=(opts,current,attribute)=>'<select '+attribute+'>'+opts.map(([id,label])=>
  '<option value="'+id+'"'+(current===id?' selected':'')+'>'+esc(label)+'</option>').join("")+'</select>';
 $("inventory-filterbar").innerHTML='<div class="fp-equip-filters"><label>Tipo '+
  filterSelect(EQUIPMENT_FAMILIES,inventoryType,'data-inventory-type aria-label="Filtrar inventário por tipo"')+'</label>'+
  '<label>Peso '+filterSelect(EQUIPMENT_WEIGHT_OPTIONS,inventoryWeight,'data-inventory-weight aria-label="Filtrar inventário por peso"')+'</label>'+
  '<span class="fp-filter-count">'+state.items.filter(it=>equipmentMatches(it,inventoryType,inventoryWeight)).length+' de '+state.items.length+' itens</span></div>';
 $("inventory-filterbar").insertAdjacentHTML("beforeend",'<p class="fp-caption">Acesso rápido: '+quickSlots()+'/3 espaços · '+state.items.filter(it=>it.ammoRole==="container"&&itemPosition(it)==="quick").length+' porta-munições · '+pad(state.items.filter(it=>itemPosition(it)==="quick").reduce((n,it)=>n+itemLoad(it),0))+' Cargas · Corpo '+pad(bodyLoad())+'/'+bodyCapacity()+' Cargas · Mochila '+pad(backpackLoad())+'/3 Cargas · Mãos '+state.items.filter(it=>handItem(it)&&it.equipped).reduce((n,it)=>n+itemHands(it),0)+'/2.</p>');
 const handPanel=$("inventory-hands");if(handPanel)handPanel.innerHTML=handPanelMarkup();
 const openedItems=new Set([...document.querySelectorAll('#inventory-list details.fp-item[open]')].map(x=>x.dataset.itemId));
 const displayPosition=it=>it.equipped?"equipped":itemPosition(it)==="bag"&&itemLoad(it)/Math.max(1,it.qty)<=.5?"small":itemPosition(it);
 const positionOrder={equipped:0,quick:1,bag:2,small:3};
 const listedItems=state.items.filter(it=>equipmentMatches(it,inventoryType,inventoryWeight))
  .sort((a,b)=>positionOrder[displayPosition(a)]-positionOrder[displayPosition(b)]||EQUIPMENT_FAMILIES.findIndex(x=>x[0]===equipmentFamily(a))-
    EQUIPMENT_FAMILIES.findIndex(x=>x[0]===equipmentFamily(b))||
    EQUIPMENT_WEIGHT_OPTIONS.findIndex(x=>x[0]===equipmentWeight(a))-
    EQUIPMENT_WEIGHT_OPTIONS.findIndex(x=>x[0]===equipmentWeight(b))||a.name.localeCompare(b.name,"pt-BR"));
 let previousGroup="";
 $("inventory-list").innerHTML=listedItems.length?listedItems.map(it=>{
  const types=[["arma","Arma"],["armadura","Armadura"],["escudo","Escudo"],["foco","Foco"],["ferramenta","Ferramenta"],["outro","Outro"]];
  const canResist1=it.weight==="extremo"?it.grade>=2:(it.weight==="alto"||it.weight==="medio")?it.grade>=2:it.grade>=3;
  const canResist2=it.weight==="alto"&&it.grade>=3;
  const canImmunize=it.weight==="extremo"&&it.grade>=4;
  const shieldEmbedFields=it.type!=="escudo"?"":(
   '<div class="fp-item-hint"><label><strong>Arma cravada no escudo:</strong> '+
   inventorySelect("embeddedWeapon",it.embeddedWeapon||"",
    [["","Nenhuma"],...(["alto","extremo"].includes(it.weight)?[]:[["medio","Arma Média"]]),["pesado","Arma Pesada"]],it.id)+
   '</label></div>'+
   (it.embeddedWeapon?'<div class="fp-item-hint"><strong>Cravar ativo:</strong> −1E por arma cravada em Levantar Escudo (registro de múltiplas armas pendente); '+
    'carga adicional de '+pad(WEIGHTS[it.embeddedWeapon==="pesado"?"alto":"medio"][1])+
    ' Cargas enquanto o escudo permanecer carregado. <button type="button" class="fp-secondary" data-action="cravar-remove-prepare" data-id="'+esc(it.id)+'">Tentar retirar a arma (teste)</button>'+
    ' <small>O campo acima permite corrigir erros de cadastro; para retirar em jogo use o teste. Soltar escudo: retire o item da carga.</small></div>':"")
  );
  const cravarImpact=it.type!=="escudo"?"":(
   '<div class="fp-item-hint"><label><strong>Cravar ativo contra este escudo:</strong> Êxitos mantidos <input type="number" data-cravar-exitos min="1" max="32" value="1" style="width:55px"></label> '+
   '<button type="button" class="fp-secondary" data-action="cravar-impact" data-id="'+esc(it.id)+'">Aplicar perda de Integridade</button> '+
   '<small>Apenas quando o ataque acertou e Cravar foi ativada conforme a Perícia. -1 Integridade por Êxito. Não implica remoção automática das armas cravadas.</small></div>'
  );
  const armorFields=it.type!=="armadura"?"":(
   (it.weight==="muito_leve"?'<div class="fp-item-hint"><strong>Muito Leve G1:</strong> 2 de Integridade; não altera a DE natural.</div>':"")+
   (it.weight==="leve"?'<div class="fp-item-hint"><strong>Leve:</strong> 0 DE em todas as defesas; resistência disponível desde Grau 3.</div>':"")+
   (it.weight==="medio"?'<div class="fp-item-hint"><strong>Média:</strong> −1 DE; resistência específica desde Grau 2.</div>':"")+
   (it.weight==="alto"?'<div class="fp-item-hint"><strong>Pesada:</strong> −2 DE; resistência no Grau 2, segunda resistência no Grau 3.</div>':"")+
   (it.weight==="extremo"?'<div class="fp-item-hint"><strong>Muito Pesada:</strong> −3 DE; G1: 17 de Integridade, na Integridade, metade do dano físico dos Êxitos; Temor não causa dano físico, inclusive Ruptura; imune a Sangramento. Sem resistência geral à Vida ou imunidade a manobras. Disponível desde nível 1, 40 VT. G4 pode acumular imunidade elemental sobre a resistência de G2.</div>':"")+
   (canResist1?`<div class="fp-item-hint"><label>Resistência elemental da peça: <input type="text" data-item-field="elementalResistance" data-id="${esc(it.id)}" value="${esc(it.elementalResistance)}" maxlength="70" placeholder="Elemento autorizado"></label></div>`:"")+
   (canResist2?`<div class="fp-item-hint"><label>Segunda resistência (Pesada Grau 3+): <input type="text" data-item-field="secondResistance" data-id="${esc(it.id)}" value="${esc(it.secondResistance)}" maxlength="70" placeholder="Outro elemento da peça"></label></div>`:"")+
   (canImmunize?`<div class="fp-item-hint"><label>Imunidade elemental adicional (Muito Pesada G4): <input type="text" data-item-field="specificImmunity" data-id="${esc(it.id)}" value="${esc(it.specificImmunity)}" maxlength="70" placeholder="Elemento específico; soma à resistência"></label></div>`:"")+
   '<div class="fp-item-hint">Acesso por Grau: G1 desde nível 1 · G2 desde 5 · G3 desde 10 · G4 desde 20. Integridade G1 do catálogo: Leve 4, Média 8, Pesada 12, Muito Pesada 17. Nos graus superiores sem valor documentado, Integridade PENDENTE.</div>'
  );
  const shieldIntegrity=it.type==="escudo"?shieldIntegrityDisplay(it):null;
  const shieldMasteryHint=it.type!=="escudo"?"":(
   (shieldMasteryActive(it)?'<div class="fp-item-hint"><strong>Maestria em Escudos ativa:</strong> +1 DE defensiva (teto 9) e +1 Integridade neste escudo: '+shieldIntegrity.hp+' / '+shieldIntegrity.max+' efetivos. Valor-base: '+it.hp+' / '+it.max+'. Ponto adicional '+(it.shieldMasteryBonusSpent?'já consumido (reparo manual necessário).':'disponível.')+' Não altera a Integridade simbólica de Levantar Escudo.</div>':"")+
   (it.shieldGrounded?'<div class="fp-item-hint"><strong>Escudo no chão:</strong> '+(it.shieldFallCase==="caminho"?"Caiu no caminho. 1 Antecipar pode permitir correr e recuperar, conforme Narrador.":"Caiu próximo ao alvo; pode haver risco de atingir aliado próximo se alcançou a DE dele.")+' Distância calculada da queda: '+it.shieldFallMeters+' m. <button class="fp-secondary" type="button" data-action="shield-ground-recover" data-id="'+esc(it.id)+'">Confirmar recuperação (Narrador)</button></div>':"")+
   (ownsSkill("escudo-bumerangue")?'<div class="fp-item-hint"><strong>Escudo Bumerangue:</strong> '+(shieldBoomerangReady(it)?'Escudo equipado e habilitado: Disciplina + Atributo(s), até 8 m. Acerto retorna no mesmo turno; falha deixa no chão. <button class="fp-secondary" type="button" data-action="shield-throw-prepare" data-id="'+esc(it.id)+'">Preparar lançamento</button>':it.shieldGrounded?'Recupere o escudo caído antes de lançar novamente.':'Equipe este escudo para preparar a rolagem de lançamento.')+' 1 Coragem para lançar; dano físico normal no acerto e características existentes conforme habilitação. Recuperação condicionada ao resultado.</div>':"")
  );
  const group=({equipped:"Equipados",quick:"Acesso rápido",bag:"Mochila",small:"Itens pequenos · mochila"}[displayPosition(it)])+" · "+equipmentGroupName(equipmentFamily(it))+" · "+equipmentWeightName(equipmentWeight(it));
  const groupTitle=previousGroup===group?"":'<h5 class="fp-shop-group-title">'+esc(group)+'</h5>';
  previousGroup=group;
  const stats=equipmentDetails(it);
  return groupTitle+'<details class="fp-item fp-item-compact" data-item-id="'+esc(it.id)+'"'+(openedItems.has(it.id)?' open':'')+'>'+
  '<summary class="fp-item-summary"'+(inventoryPositionOptions(it).length?' draggable="true" data-inventory-drag="'+esc(it.id)+'"':'')+'>'+codexItemIcon(it)+'<strong>'+esc(it.name)+'</strong>'+
  '<small>'+esc(stats)+'</small><span class="fp-inventory-status">'+(it.shieldGrounded?'No chão':(handItem(it)||it.ammoRole==="container")?({hands:"Equipado",quick:"Acesso rápido",bag:"Guardado"}[itemPosition(it)]):it.equipped?'Equipado':'Guardado')+'</span></summary>'+
  '<div class="fp-item-editor"><div class="fp-inventory-name">'+codexItemIcon(it)+
  '<input type="text" value="'+esc(it.name)+'" data-id="'+esc(it.id)+'" data-item-field="name" maxlength="90" aria-label="Nome do item"></div>'+
  inventorySelect("type",it.type,types,it.id)+
  inventorySelect("weight",it.weight,Object.entries(WEIGHTS).map(([id,values])=>[id,values[0]]),it.id)+
  (it.ammoRole==="container"?'<div class="fp-item-hint"><label>Posição '+inventorySelect("position",itemPosition(it),[["bag","Mochila"],["quick","Acesso rápido"]],it.id)+'</label></div>':"")+
  (handItem(it)?'<div class="fp-item-hint"><label>Posição '+inventorySelect("position",itemPosition(it),[["bag","Mochila"],...(it.type==="arma"?[["quick","Acesso rápido"]]:[]),["hands","Mãos"]],it.id)+'</label> '+(it.type==="arma"?'<label>Empunhadura '+inventorySelect("hands",String(it.hands||0),[["0","Automática pelo peso/modelo"],["1","1 mão"],["2","2 mãos"]],it.id)+'</label>':"1 mão")+'</div>':"")+
  '<div class="fp-item-controls">'+(NPC_MODE||it.type!=="armadura"?'<button type="button" data-action="integrity" data-id="'+esc(it.id)+'" data-delta="-1" aria-label="Reduzir integridade">−</button>':"")+'<b title="Integridade atual / máxima">Integridade '+(shieldIntegrity?shieldIntegrity.hp:it.hp)+' / '+(shieldIntegrity?shieldIntegrity.max:it.max)+'</b>'+
  (NPC_MODE||it.type!=="armadura"?'<button type="button" data-action="integrity" data-id="'+esc(it.id)+'" data-delta="1" aria-label="Aumentar integridade">+</button>':"")+
  '<button type="button" class="'+((it.equipped||it.ammoRole==="container"&&itemPosition(it)==="quick")?"fp-item-equipped":"")+'" data-action="equip" data-id="'+esc(it.id)+'" title="Equipar/guardar">'+(it.equipped||it.ammoRole==="container"&&itemPosition(it)==="quick"?"✓":"○")+'</button>'+
  '<button type="button" data-action="delete-item" data-id="'+esc(it.id)+'" title="Excluir item">×</button></div>'+
  '<div class="fp-item-hint"><label>Grau <input type="number" data-item-field="grade" data-id="'+esc(it.id)+'" min="1" max="4" value="'+it.grade+'" style="width:40px"></label> · '+
  '<label>Qtd. <input type="number" data-item-field="qty" data-id="'+esc(it.id)+'" min="1" max="99" value="'+it.qty+'" style="width:44px"></label> · '+
  '<label>Integridade máxima '+(it.type==="escudo"?'(base) ':'')+'<input type="number" data-item-field="max" data-id="'+esc(it.id)+'" min="0" max="999" value="'+it.max+'" style="width:50px" '+(!NPC_MODE&&it.type==="armadura"?'readonly aria-readonly="true"':"")+'> </label>'+
  ' · '+(it.equipped?"Equipado":"No inventário")+'</div>'+
   '<div class="fp-item-hint">Ocupa '+pad(itemLoad(it))+' Cargas · '+pad(itemLoad(it)/Math.max(1,capacity())*100)+'% da capacidade de carga</div>'+
  (it.die?'<div class="fp-item-hint"><b>Dado:</b> d'+it.die+' (somente com Perícia pertinente)'+
   ' · <b>Alcance efetivo:</b> '+effectiveWeaponRange(it)+' m'+(effectiveWeaponRange(it)>it.range?' (base '+it.range+' m + Olhos de Águia)':'')+'</div>':'')+
  (weaponMasteryId(it)&&ownsSkill(weaponMasteryId(it))?'<div class="fp-item-hint"><strong>Especialização por família de arma:</strong> '+(weaponMasteryCanActivate(it)?'Arma habilitada: acerto comum = 1 característica grátis; crítico = até 2 diferentes grátis, podendo gastar 1 Coragem para uma terceira. Apenas características existentes na arma.':'Ativação gratuita indisponível: falta Perícia de Armas/manejo apropriada para este equipamento ou peso não definido.')+' Não concede Perícias de Armas, nem ativa efeitos automaticamente.</div>':"")+ 
  (it.properties?.length?'<div class="fp-item-hint"><b>Características:</b> '+it.properties.map(esc).join(", ")+'</div>':'')+
  (it.catalogId&&(it.type!=="foco"||it.priceVT>0)?'<div class="fp-item-hint"><b>'+(it.type==="foco"?"Preço registrado:":"Preço de referência:")+'</b> '+it.priceVT+' VT (playtest)</div>':'')+
  (it.type==="foco"?'<div class="fp-item-hint fp-focus-charge-editor"><strong>'+(isSoulStone(it)?"Pedra da Alma · Sangue/Psique":it.elementalStone?"Pedra Elemental":"Foco elemental")+'</strong> · <label>Elemento <select data-item-field="element" data-id="'+esc(it.id)+'"'+(it.elementalStone?' disabled':'')+'>'+
   [["psiquico","Psíquico"],["fogo","Fogo"],["agua","Água"],["vento","Ar"],["terra","Terra"],["sagrado","Sagrado"],["sangue","Sangue"],["trevas","Trevas"],["veneno","Veneno"]]
   .map(([id,name])=>'<option value="'+id+'"'+(magicElementId(it.element||"psiquico")===id?" selected":"")+'>'+name+'</option>').join("")+
   '</select></label> · <label>Cargas atuais <input type="number" data-item-field="focusCharges" data-id="'+esc(it.id)+'" min="0" max="'+freeFocusCeiling(it)+'" value="'+Math.min(it.focusCharges??focusCapacity(it),freeFocusCeiling(it))+'"></label>'+
   ' / '+focusCapacity(it)+' <button type="button" class="fp-secondary" data-action="focus-round" data-id="'+esc(it.id)+'"'+(isSoulStone(it)||(it.focusCharges??focusCapacity(it))>=freeFocusCeiling(it)?" disabled":"")+'>Encerrar rodada: +1 carga</button>'+(heldFocus(it.id)?concentrationIcon(heldFocus(it.id)+" cargas em concentração"):"")+
   '<small>Recarga gradual manual no fim de cada rodada; Pedra da Alma não recarrega naturalmente.</small>'+
   (it.elementalStone?'<label>Suporte (registro opcional) <select data-item-field="focusSupportId" data-id="'+esc(it.id)+'"><option value="">Pedra avulsa</option>'+state.items.filter(x=>x.id!==it.id&&!x.elementalStone&&x.type!=="foco"&&!x.ammoRole).map(x=>'<option value="'+esc(x.id)+'"'+(x.id===it.focusSupportId?' selected':'')+'>'+esc(x.name)+'</option>').join("")+'</select></label><small>Associação narrativa: a pedra mantém sua Carga e Mana próprias; não concede bônus nem fabrica um item.</small>':"")+'</div>':"")+
  (it.ammoRole?'<div class="fp-item-hint"><b>Projéteis: '+ammoCount(it.ammoMix)+' / 20</b> · consumo por disparo (ajuste manual disponível) '+ammoTypesFor(it.ammoFamily).map(k=>'<label>'+esc(k)+' <input type="number" data-item-field="ammoMix" data-ammo-type="'+esc(k)+'" data-id="'+esc(it.id)+'" min="0" max="'+(it.ammoMix?.[k]||0)+'" value="'+(it.ammoMix?.[k]||0)+'" style="width:60px"></label>').join(" ")+(it.ammoRole==="supply"?' <button type="button" class="fp-secondary" data-action="ammo-refill" data-id="'+esc(it.id)+'">Transferir para recipiente</button>':"")+'</div>':"")+
  (!it.ammoRole&&it.packSize>0?'<div class="fp-item-hint"><label><b>Munição restante no lote:</b> <input type="number" data-item-field="ammoRemaining" data-id="'+esc(it.id)+'" min="0" max="'+it.packSize+'" value="'+it.ammoRemaining+'" style="width:62px"> / '+it.packSize+' · controle manual</label></div>':'')+
  (!it.ammoRole&&it.storageCapacity>0?'<div class="fp-item-hint"><b>Capacidade:</b> até '+it.storageCapacity+' munições (armazenamento manual)</div>':'')+
  (it.description?'<div class="fp-item-hint">'+esc(it.description)+'</div>':'')+
  armorFields+shieldMasteryHint+shieldEmbedFields+cravarImpact+'</div></details>';
 }).join(""):'<div class="fp-empty-list">'+(state.items.length?'Nenhum item corresponde aos filtros.':'Nenhum item cadastrado. Use <strong>+ Item</strong> para simular equipamento e carga.')+'</div>';
}
function renderTrade(){
 const panel=$("trade-panel");if(!panel)return;
 if(tradeOwner!==state){tradeOwner=state;tradeDraft={...state.trade.resources};merchantView=merchantDefaults();}
 const total=walletValue(),spent=state.trade.purchases.reduce((n,x)=>n+x.price,0);
 $("trade-total").textContent=total+" VT";
 $("trade-spent").textContent=spent+" VT";
 if($("trade-manual-spent"))$("trade-manual-spent").textContent=(state.trade.manualSpent||0)+" VT";
 if($("trade-reduce-amount"))$("trade-reduce-amount").max=String(total);
 const reduceButton=panel.querySelector('[data-action="trade-reduce"]');if(reduceButton)reduceButton.disabled=total===0||!!state.pending;
 if($("crystal-summary")){
  // Não permitir nova seleção de Sangue no nível 1, mas preservar fichas legadas em leitura.
  const elements=["","Fogo","Água","Ar","Terra","Psíquico","Veneno","Sagrado","Trevas",
   ...(state.elementalCrystal.element==="Sangue"?["Sangue"]:[])];
  $("crystal-summary").innerHTML=state.elementalCrystal.quantity?
   '<label>Cristal Elemental inicial (Criar Magia): <select id="crystal-element">'+
   elements.map(x=>'<option value="'+esc(x)+'"'+(x===state.elementalCrystal.element?" selected":"")+'>'+esc(x||"Escolha o elemento")+'</option>').join("")+
   '</select></label>':'<span>Sem Cristal Elemental inicial. Adquira Domínio Mágico para receber um.</span>';
 }
 const canAllocate=!hasTradeSeal()&&!state.trade.purchases.length&&!state.trade.collected&&!state.trade.manualSpent;
 const draftSum=RESOURCES.reduce((n,[k])=>n+Number(tradeDraft[k]||0),0);
 $("trade-allocate").innerHTML=hasTradeSeal()?'<p>Patrimônio inicial no Selo de Troca. Recursos coletados são separados.</p>':RESOURCES.map(([key,name])=>
  '<label class="fp-trade-resource">'+name+'<input type="number" min="0" max="'+STARTING_VT+'" step="1" data-trade-draft="'+key+'" value="'+tradeDraft[key]+'"'+(canAllocate?"":" disabled")+'></label>').join("")+
  '<div class="fp-trade-actions"><small>'+draftSum+' / '+LEGACY_STARTING_VT+' VT distribuídos'+(canAllocate?". Altere como preferir antes da primeira compra.":". Distribuição inicial bloqueada após a primeira compra.")+'</small>'+
  (canAllocate?'<button type="button" class="fp-secondary" data-action="trade-allocate"'+(draftSum!==LEGACY_STARTING_VT?" disabled":"")+'>Confirmar distribuição</button>':"")+'</div>';
 $("trade-wallet").innerHTML=(hasTradeSeal()?'<span class="fp-trade-token">Selo de Troca <b>'+state.trade.seal+' VT</b> · 0,5 Carga</span>':"")+RESOURCES.map(([key,name])=>
  '<span class="fp-trade-token">'+esc(name)+' <b>'+state.trade.resources[key]+'</b></span>').join("");
 const listOptions=(options,value)=>options.map(([id,label])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+esc(label)+'</option>').join("");
 $("trade-shop-type").innerHTML=listOptions(EQUIPMENT_FAMILIES,tradeShopType);
 $("trade-shop-weight").innerHTML=listOptions(EQUIPMENT_WEIGHT_OPTIONS,tradeShopWeight);
 const catalog=CATALOG.filter(x=>!x.legacy&&x.category!=="pendente"&&x.status!=="PENDENTE"&&(x.kind==="focus"||Number(x.priceVT)>0))
  .filter(x=>x.kind!=="focus"&&equipmentMatches(x,tradeShopType,tradeShopWeight))
  .sort((a,b)=>EQUIPMENT_FAMILIES.findIndex(x=>x[0]===equipmentFamily(a))-
    EQUIPMENT_FAMILIES.findIndex(x=>x[0]===equipmentFamily(b))||a.name.localeCompare(b.name,"pt-BR"));
 const currentShop=$("shop-items").value,currentPreferred=$("shop-preferred").value;
 $("trade-shop-count").textContent=catalog.length+" opções";
 let prevFamily="";
 $("shop-items").innerHTML='<option value="">Escolha um equipamento</option>'+catalog.map(x=>{
  const family=equipmentFamily(x);
  const group=family!==prevFamily?'</optgroup><optgroup label="'+esc(equipmentGroupName(family))+'">':'';
  prevFamily=family;
  return group+'<option value="'+esc(x.name)+'">'+esc(x.name)+' · '+(x.kind==="focus"?"VT a confirmar":catalogPurchasePrice(x)+" VT")+(x.kitContainer?' (kit)':'')+' · '+esc(equipmentDetails(x))+'</option>';
 }).join("").replace(/^<\/optgroup>/,"")+(catalog.length?'</optgroup>':'');
 $("shop-preferred").innerHTML=RESOURCES.map(([key,name])=>'<option value="'+key+'">'+esc(name)+'</option>').join("");
 if(catalog.some(x=>x.name===currentShop))$("shop-items").value=currentShop;
 if(RESOURCES.some(x=>x[0]===currentPreferred))$("shop-preferred").value=currentPreferred;
 renderStoneShop();renderPurchaseLoadPreview();
 const preferred=$("merchant-preferred");if(preferred)preferred.innerHTML=RESOURCES.map(([k,name])=>'<option value="'+k+'"'+(wizardTradePreferred===k?' selected':'')+'>'+esc(name)+'</option>').join("");
 const merchantRoot=$("merchant-market");if(merchantRoot&&!(viewMode==="builder"&&wizardStep===2))merchantRoot.innerHTML=merchantMarkup(false);
 // Seleção do navegador é preservada quando possível para evitar reset do formulário.
}
function renderStoneShop(){
 const select=$("stone-element");if(!select)return;
 const previous=select.value,common=state.trade.stonePrices.common,rare=common===null?null:3*common;
 state.trade.stonePrices.rare=rare;
 select.innerHTML='<option value="">Escolha uma pedra</option>'+STONE_FOR_SALE.map(([element,kind])=>
  '<option value="'+esc(element)+'">'+esc(element)+' · '+(state.trade.stonePrices[kind]??"VT pendente")+(state.trade.stonePrices[kind]==null?"":" VT")+(kind==="rare"?" · rara":"")+'</option>').join("");
 if(STONE_FOR_SALE.some(row=>row[0]===previous))select.value=previous;
 const cp=$("stone-price-common"),rp=$("stone-price-rare");
 if(cp&&document.activeElement!==cp)cp.value=common??"";
 if(rp&&document.activeElement!==rp)rp.value=rare??"";
 const row=STONE_FOR_SALE.find(x=>x[0]===select.value),valid=Number.isInteger(common)&&common>0&&
  Number.isInteger(rare)&&rare===3*common,price=row?state.trade.stonePrices[row[1]]:null;
 $("stone-buy").disabled=!row||!valid||!Number.isInteger(price)||price>walletValue();
 $("stone-buy").title=valid?"Compra com VT restante.":"Defina o preço comum em VT; A faixa especial de Sagrado usa 3× este valor para playtest.";
 $("stone-owned").textContent=(state.trade.stones.length?
  "Registros antigos de pedras (não convertidos automaticamente em itens): "+state.trade.stones.map(x=>x.element+" ("+x.price+" VT)").join(", ")+". ":"")+
  (valid?"Valores definidos pela mesa, não oficiais.":"Preços oficiais pendentes. Novas pedras aparecem diretamente no inventário; Pedra da Alma não está à venda no nível 1.");
}
function buyElementalStone(element=$("stone-element")?.value,preferred=wizardTradePreferred){
 const row=merchantStoneRow(element);if(!row){toast("Escolha uma pedra disponível.");return;}
 buyCatalogItem(row.name,preferred);
}
function renderPurchaseLoadPreview(){
 const preview=$("trade-purchase-load");if(!preview)return;
 const item=CATALOG.find(x=>x.name===$("shop-items")?.value);
 const equipButton=document.querySelector('[data-action="trade-buy-equip"]');if(equipButton)equipButton.disabled=!item||!["weapon","firearm","shield"].includes(item.kind);
 if(item?.kind==="focus"){preview.innerHTML='<small>Foco pronto: escolha o elemento e confirme o preço de playtest ao comprar. A carga e o saldo serão conferidos antes da confirmação final.</small>';return;}
 if(!item||item.category==="pendente"||item.status==="PENDENTE"||!(Number(item.priceVT)>0)){
  preview.innerHTML='<small>Escolha um equipamento para visualizar a carga após a compra.</small>';return;
 }
 preview.innerHTML=purchaseLoadMarkup(purchaseLoadPreview(item,catalogPurchasePrice(item)));
}
function buyCatalogItem(catalogName=$("shop-items")?.value,preferred=$("shop-preferred")?.value,equipAfter=false,declaredMix=null){
 if(state.pending||merchantResourceDraftChanged()){toast("Finalize a rolagem ou confirme os recursos antes da compra.");return;}
 let item=merchantEntry(catalogName);
 if(!item||item.legacy)return;
 if(equipAfter&&!["weapon","firearm","shield"].includes(item.kind)){toast("Comprar e empunhar é exclusivo de armas e escudos.");return;}
 if(!merchantAvailable(item)){toast(item.soulStone?"Pedra da Alma indisponível no nível 1.":item.manualFirearm?"Grau indisponível para aquisição; G5 permanece em consulta.":"Equipamento com campos pendentes; compra indisponível.");return;}
 if(item.kind==="focus"&&!item.elementalStone){toast("Compre a Pedra Elemental separadamente.");return;}
 if(item.priceVT==null||!Number.isFinite(Number(item.priceVT))||Number(item.priceVT)<=0){toast("Preço pendente: este item não está disponível para compra.");return;}
 const rows=catalogPurchaseRows(item);if(!rows.length){toast("Kit incompleto no catálogo.");return;}
 const price=catalogPurchasePrice(item);
 if(price> walletValue()){toast("Recursos insuficientes: este item custa "+price+" VT.");return;}
 if(item.externalPurchase){
  if(state.trade.purchases.length>=150){toast("Limite de registros atingido.");return;}
  const label=(item.externalPurchase==="patrimonio"?"Patrimônio: ":"Serviço: ")+item.name+(item.rate?" · "+Math.floor(price/item.rate)+" km":"");
  if(!confirm(label+" por "+price+" VT? Registro financeiro sem criar item no inventário."))return;
  Object.assign(state.trade,debitTrade(price,preferred));state.trade.purchases.push({name:label,price});render();save();toast("Registrado: "+label);return;
 }
 const ammo=rows.find(x=>x.ammoRole==="supply"),mix=ammo?(declaredMix?normalizeAmmoMix(declaredMix,ammo.ammoFamily):chooseAmmoMix(ammo.ammoFamily)):null;
 if(ammo&&(!mix||ammoCount(mix)!==20)){toast("Escolha exatamente 20 projéteis.");return;}
 const purchaseItems=item.kitContainer?[normalizedCatalogItem(item),normalizedCatalogItem({...rows[1],position:"quick",ammoMix:mix})]:[normalizedCatalogItem(ammo?{...item,ammoMix:mix}:item)];
 if(item.focusPurchaseLabel)purchaseItems[0].name=item.focusPurchaseLabel;
 if(item.kitContainer&&(quickSlots([...state.items,...purchaseItems])>3||bodyLoad([...state.items,...purchaseItems])>bodyCapacity()+1e-9)){purchaseItems[1].position="bag";toast("Sem espaço corporal: recipiente guardado na mochila.");}
 const preview=purchaseLoadPreview(item,price);
  const risk=preview.status==="over"?"\nATENÇÃO: após esta compra ficará em SOBRECARGA: −2E e metade do deslocamento.":
   "";
  if(!confirm("Comprar "+(item.focusPurchaseLabel||item.name)+(item.elementalStone?" (Carga e Mana de referência de playtest; confirme com a mesa)":item.manualFirearm?" (perfil experimental, combate manual)":"")+(item.kitContainer?" + "+item.kitContainer+" + 20 projéteis":"")+(mix?" ("+Object.entries(mix).map(([k,v])=>v+" "+k).join(", ")+")":"")+" por "+price+" VT ?"+
   "\nCarga após compra: "+pad(preview.after)+" / "+preview.max+" Cargas ("+pad(preview.percent)+"%) · "+preview.balance+
   "\nInclui a Carga do item; o Selo de Troca mantém sua Carga fixa."+risk+"\nDeseja confirmar?"))return;
 if(state.items.length+purchaseItems.length>150||state.trade.purchases.length>=150){toast("Limite de inventário ou compras atingido.");return;}
 Object.assign(state.trade,debitTrade(price,preferred));
 state.trade.purchases.push({name:(item.focusPurchaseLabel||item.name)+(item.kitContainer?" (kit)":""),price});
 state.items.push(...purchaseItems);
 const bought=purchaseItems[0],didEquip=equipAfter&&handItem(bought)&&setItemPosition(bought,"hands");
 render();save();toast((item.focusPurchaseLabel||item.name)+" adquirido por "+price+" VT."+(didEquip?" Equipado nas mãos.":equipAfter?" Guardado; não foi possível empunhar agora.":ammo&&!item.kitContainer?" Transfira a reposição para um recipiente compatível no inventário.":" Equipe no inventário."));
}
function addTestFocus(){
 if(!ownsSkill("criar-item-foco-magia")||
    (state.practices.artesao||0)<1||(state.attributes.inteligencia||0)<1||
    (state.practices.armas_conjuracao||0)<1){
  toast("Para testar um foco, adquira Domínio Mágico (Disciplina 1, Inteligência 1, Artesão 1).");return;
 }
 if(state.items.length>=150){toast("Inventário cheio.");return;}
 if(!confirm("Adicionar Foco G1 somente para simulação? A fabricação real exige teste com Artesão e recursos ainda não automatizados."))return;
 const model=$("focus-test-model")?.value;
 const row=CATALOG.find(x=>x.kind==="focus"&&x.grade===1&&x.name===model)||CATALOG.find(x=>x.kind==="focus"&&x.grade===1);
 if(!row){toast("Foco de teste não cadastrado.");return;}
 const isElementalModel=row.name!=="Foco de Magia Leve G1";
 if(isElementalModel&&!state.elementalCrystal.element){toast("Escolha o elemento do Cristal Elemental antes de simular varinha ou cetro.");return;}
 const item=normalizedCatalogItem(row);
 item.element=String(state.elementalCrystal.element||"psiquico").toLowerCase();
 item.name=row.name+" de "+(state.elementalCrystal.element||"Psíquico")+" (teste)";
 state.items.push(item);render();save();
 toast("Foco de teste adicionado; fabricação com Artesão continua pendente.");
}
function manualTradeDebit(amount,s=state){
 if(!Number.isSafeInteger(amount)||amount<1)throw Error("Informe uma quantidade inteira positiva de VT.");
 const manualSpent=(s.trade.manualSpent||0)+amount;
 if(!Number.isSafeInteger(manualSpent))throw Error("Limite de registro de VT atingido.");
 return {...debitTrade(amount,undefined,s),manualSpent};
}
function spendManualVT(){
 if(state.pending){toast("Finalize a rolagem antes de reduzir VT.");return;}
 const amount=$("trade-reduce-amount")?.valueAsNumber;
 let change;
 try{change=manualTradeDebit(amount);}catch(err){toast(err.message);return;}
 if(!confirm("Reduzir "+amount+" VT? Saldo após o desconto: "+(walletValue()-amount)+" VT. Nenhum equipamento será comprado."))return;
 Object.assign(state.trade,change);tradeDraft={...state.trade.resources};
 render();save();toast("Desconto registrado: −"+amount+" VT.");
}
function collectResources(){
 const k=$("collect-type")?.value,n=Math.floor(Number($("collect-amount")?.value||0));
 if(!RESOURCES.some(x=>x[0]===k)||!Number.isSafeInteger(n)||n<1||n>999){toast("Informe quantidade válida de 1 a 999.");return;}
 state.trade.resources[k]=Math.min(100000,state.trade.resources[k]+n);
 state.trade.collected=true;
 render();save();toast("Coleta anotada: +"+n+" "+k+" de Grau 1.");
}

function demo(){
 const s=defaultState();
 s.name="Aprendiz de exemplo";s.concept="Artista de combate";s.origin="Humano";s.virtue="Determinação";s.personality="Criativo";
 s.level=6;s.attributes={forca:2,agilidade:3,destreza:2,inteligencia:1,influencia:1,vigor:3};
 s.knowledges={alquimia:1,medicina:0,protecao:1};
 s.practices={armas_conjuracao:2,atletismo:1,furtividade:1,apresentacao:2};
 s.skills=["armas-medias","disciplina-avancada","criar-item-foco-magia"];
 s.creationLocked=true;s.xpEarned=80;s.weaponFocus="medio";
 s.xpHistory=[{at:new Date().toISOString(),amount:80,note:"XP de exemplo para testar evolução"}];
 s.courage=Math.min(8,maxCourage(s));s.life=maxLife(s)-1;
 s.items=[normalizeItem({name:"Espada de treinamento",type:"arma",weight:"medio",grade:1,qty:1,equipped:true,max:0,hp:0}),
  normalizeItem({name:"Armadura de demonstração",type:"armadura",weight:"alto",grade:2,qty:1,equipped:true,max:5,hp:4}),
  normalizeItem({name:"Bolsa de suprimentos",type:"outro",weight:"leve",grade:1,qty:1})];
 s.notes="Exemplo ilustrativo para navegar e testar a interface. Os equipamentos não representam fichas oficiais.";
 return s;
}
function download(){
 const blob=new Blob([JSON.stringify({schema:"codex-html-playtest-v1",exportedAt:new Date().toISOString(),character:state},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="codex-ficha-prototipo.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
}
function fromCreator(v){
 const s=defaultState(),old=v?.character||v||{};
 for(const x of ["name","concept","origin","virtue","personality","notes"])if(typeof old[x]==="string")s[x]=old[x];
 const attrNames={Força:"forca",Agilidade:"agilidade",Destreza:"destreza",Inteligência:"inteligencia",Influência:"influencia",Vigor:"vigor"};
 const sources={Proteção:"protecao",Astronomia:"astronomia",Medicina:"medicina",Alquimia:"alquimia",Engenharia:"engenharia",Erudição:"erudicao",Armas:"armas_conjuracao",Conjuração:"armas_conjuracao",Disciplina:"armas_conjuracao",Atletismo:"atletismo",Furtividade:"furtividade",Artesão:"artesao",Apresentação:"apresentacao",Coleta:"coleta"};
 for(const [name,id] of Object.entries(attrNames))s.attributes[id]=clamp(Math.floor(old.attributes?.[name]||0),0,6);
 for(const [name,id] of Object.entries(sources)){
  const degree=Math.max(Number(old.sources?.[name]||0),Number(old.legacySources?.[name]||0));
  if(degree>0){
   const dest=K.some(x=>x[0]===id)?"knowledges":"practices";
   s[dest][id]=Math.max(s[dest][id]||0,clamp(Math.floor(degree),0,6));
  }
 }
 const supported=new Set(SKILLS.filter(x=>Number.isInteger(x[3])).map(x=>x[0]));
 const oldSkills=Array.isArray(old.skills)?old.skills.filter(x=>typeof x==="string"):[];
 s.skills=[...new Set(oldSkills.filter(id=>supported.has(id)))];
 const unrecognized=oldSkills.filter(id=>!supported.has(id)&&id!=="raio");
 const notes=[];
 if(oldSkills.includes("raio"))notes.push("Raio era uma habilitação antiga. Agora é condição, não elemento; seu XP não permanece investido.");
 if(Array.isArray(old.customSkills)&&old.customSkills.length){
  notes.push("Perícias personalizadas do criador anterior (preservadas em texto; não automatizadas): "+
   old.customSkills.slice(0,50).map(x=>String(x.name||x.id||"Sem nome")+" ("+String(x.cost||"?")+" XP)").join(", "));
 }
 if(unrecognized.length)notes.push("Perícias antigas sem equivalente automático: "+unrecognized.join(", "));
 if(notes.length)s.notes=(s.notes+"\n"+notes.join("\n")).trim().slice(0,5000);
 s.weaponFocus=["leve","medio","pesado","distancia","Punhos"].includes(old.weaponFocus)?old.weaponFocus:"leve";
 s.courage=old.courage??10;
 s.xpEarned=Math.max(0,Math.floor(Number(old.xpEarned)||0));
 s.life=maxLife(s);
 return s;
}
async function importFile(file){
 try{const txt=await file.text();if(txt.length>2500000)throw Error("Arquivo muito grande.");
  const input=JSON.parse(txt),raw=input.character||input;
  const isNew=raw.schema==="codex-html-playtest-v1";
  const v=isNew?raw:fromCreator(input);
  if(!NPC_MODE){
   if(createPlayerSheet(v,{},isNew?"Ficha importada":"Ficha antiga importada"))
    toast("Importada como nova ficha; a anterior continua salva. Confira os dados.");
   return;
  }
  if(!confirm("Substituir a ficha NPC atual pelos dados importados?"))return;
  state=normalize(v);resetPlayerView({});wizardPersist();syncFields();render();save();
  toast(isNew?"Ficha NPC importada.":"Ficha NPC do criador importada parcialmente.");
 }catch(e){toast("Falha ao importar: "+e.message);}
}
function setWeaponFocus(selected){
 if((state.creationLocked&&!editMode)||state.pending)return;
 if(!["leve","medio","pesado","distancia","Punhos"].includes(selected))return;
 const previous=state.weaponFocus;
 state.weaponFocus=selected;
 const reason=dependentsValid(state);
 if(reason){state.weaponFocus=previous;toast("Especialização bloqueada: "+reason);render();return;}
 render();save();
}
/** Playtest: restituição somente da Perícia comprada, sem reembolsar requisitos mantidos. */
/** Lista completa das Perícias adquiridas, inclusive IDs legados ocultos no grafo. */
function renderRespecSkills(){
 const box=$("respec-skills-list");if(!box)return;
 const owned=SKILLS.filter(([id])=>state.skills.includes(id)).map(([id,name,detail,cost])=>[id,name,detail,skillXpCost(id,cost)]); // Custo efetivamente investido.
 box.innerHTML=owned.length?owned.map(([id,name,,cost])=>
  '<div class="fp-respec-row"><span><strong>'+esc(name)+'</strong><small>'+
  (Number.isInteger(cost)?cost+" XP investidos":"Custo pendente — conferir ficha")+'</small></span>'+
  '<button type="button" data-action="respec-skill" data-id="'+esc(id)+'"'+
  (!Number.isInteger(cost)||state.pending?' disabled':'')+'>'+
  (Number.isInteger(cost)?"Devolver "+cost+" XP":"Reembolso pendente")+'</button></div>').join(""):
  '<p class="fp-muted">Nenhuma Perícia comprada nesta Ficha.</p>';
}
function refundSkillForPlaytest(id){
  if(racialGrants(state).includes(id)){toast("Perícia racial não gera reembolso de XP.");return;}
 if(state.pending){toast("Finalize ou descarte a rolagem antes de redistribuir XP.");return;}
 const index=state.skills.indexOf(id),row=SKILLS.find(x=>x[0]===id);
 if(index<0||!row||!Number.isInteger(row[3]))return;
  const price=skillXpCost(id,row[3]);
 const candidate=structuredClone(state);
 candidate.skills=candidate.skills.filter(skill=>skill!==id);
 const blocking=dependentsValid(candidate);
 if(blocking){toast("Não é possível devolver: outra Perícia depende desta. "+blocking);return;}
 const before=xpCosts().free,after=xpCosts(candidate).free;
 if(after-before!==price){toast("Verificação de XP inconsistente. Compra preservada.");return;}
 if(!confirm("Teste de build: remover "+row[1]+" e devolver "+price+" XP ao saldo da Ficha?\n"+
  "Perícias dependentes precisam ser removidas primeiro. Esta ação não altera o XP total concedido."))return;
 state.skills=candidate.skills;
 if(id==="criar-item-foco-magia"){state.elementalCrystal.quantity=0;state.elementalCrystal.element="";}
 if(draft?.third&&!mayThird())draft.third=null;
 if(draft?.base?.key==="armas_conjuracao")draft.mode=modeDefault();
 renderAfterGenePurchase();save();toast("Playtest: "+price+" XP devolvidos. Saldo atual: "+xpCosts().free+" XP.");
}
/** Leva equipamentos à ficha de conflito preservando Integridade atual e estado equipado. */
function npcConflictItems(items=state.items){
 const categories={muito_leve:"muito-leve",leve:"leve",medio:"medio",alto:"pesado",extremo:"muito-pesado"};
 const kinds={armadura:"armor",escudo:"shield",arma:"weapon"};
 return (Array.isArray(items)?items:[]).slice(0,70).map(it=>({
  id:it.id,name:it.name,kind:it.ammoRole==="container"?"container":it.ammoRole==="supply"?"ammunition":kinds[it.type]||"other",
  category:categories[it.weight]||"",
  weight:it.ammoRole?(it.ammoRole==="supply"?it.ammoLotWeight*ammoCount(it.ammoMix)/20:(LEGACY_WEIGHT[it.weight]||0)+it.ammoLotWeight*ammoCount(it.ammoMix)/20):typeof it.weight==="number"?it.weight:(LEGACY_WEIGHT[it.weight]??0),
  load:itemLoad(it)/Math.max(1,it.qty),
  qty:it.qty,grade:it.grade,
  integrityMax:it.max,integrity:it.hp,equipped:!!it.equipped,position:itemPosition(it),hands:itemHands(it),die:it.die,range:it.range,properties:it.properties,ammoRole:it.ammoRole,ammoFamily:it.ammoFamily,ammoMix:it.ammoMix,ammoLotWeight:it.ammoLotWeight,storageCapacity:it.storageCapacity
 }));
}
/** Transferir uma ficha NPC independente, feita pelo próprio Codex Genético, para o encontro. */
function sendNpcToConflict(){
 if(!NPC_MODE)return;
 if(state.pending){toast("Finalize ou descarte a rolagem pendente.");return;}
 if(!state.name.trim()){toast("Informe o nome do NPC.");return;}
 if(!raceChoicesComplete()){toast("Escolha a herança racial ou essência corporal antes de enviar.");return;}
 if(!hasStarterSources(state)){toast("O NPC precisa de Atributo G1 e Conhecimento ou Prática G1.");return;}
 if(xpCosts().free<0){toast("A ficha excede o XP disponível.");return;}
 const blocking=dependentsValid(state);if(blocking){toast("Requisito pendente: "+blocking);return;}
 const extra=Math.max(0,Math.floor(Number(state.xpEarned||0)+Number(state.legacyXPRefund||0)));
 const character={
  id:"npc-dna-"+Date.now()+"-"+Math.random().toString(36).slice(2,9),
  kind:"humanoide",name:state.name.trim(),concept:state.concept||state.origin||"Humano comum",
  notes:[state.notes,state.origin?"Origem: "+state.origin:"",state.virtue?"Virtude: "+state.virtue:"",
   state.personality?"Personalidade: "+state.personality:""].filter(Boolean).join("\n").slice(0,4000),
  leader:false,threatGrade:1,level:state.level||1,xp:extra,race:state.race||"",
  pureElement:state.pureElement||"",runeElements:[...(state.runeElements||["",""])],racialRulesRevision:"2026-12-02",
  attributes:{...state.attributes},knowledges:{...state.knowledges},
  practices:{...state.practices},skills:allOwnedSkills(state),
  life:Math.max(0,Number(state.life)||0),pavorLocal:4,keep:2,courage:state.courage??10,
  abilities:"Construído no Codex Genético. Equipamentos copiados; efeitos especiais devem ser conferidos pelo Narrador.",
  items:npcConflictItems()
 };
 if(!confirm("Enviar o NPC "+character.name+" para Criar Conflito?\nA construção usa o mesmo DNA da Ficha e não substitui seu personagem de jogador.\nOs equipamentos e a Integridade atual serão levados ao encontro. Confira-os antes do combate."))return;
 try{
  localStorage.setItem(CONFLICT_NPC_INBOX,JSON.stringify({schema:"codex-humanoide-rapido-v1",
   exportedAt:new Date().toISOString(),source:"codex-genetico-npc-v1",character}));
  save();
  if(EMBED_NPC&&window.parent!==window){
   window.parent.postMessage({type:"codex-rpg:npc-enviado-v1"},window.location.origin);
   toast("Humanoide enviado ao encontro. Continue pelo painel Meus inimigos.");
  }else location.href="../criar-conflito/";
 }catch(e){toast("Não foi possível enviar o NPC: "+e.message);}
}

function onClick(event){
 const button=event.target.closest("button");if(!button)return;
 const action=button.dataset.action;
 if(!action)return;
 const {group,key:source,delta,id}=button.dataset;
 switch(action){
 case "wizard-next":wizardSelectStep(wizardAdjacent(1));break;
 case "wizard-creation-mode":chooseCreationMode(button.dataset.mode==="advanced");break;
 case "wizard-starter-attr":wizardStarterSelect("attr",button.dataset.key);break;
 case "wizard-racial-repair":repairRacialG1();break;
 case "wizard-starter-training":wizardStarterSelect(button.dataset.group,button.dataset.key);break;
 case "wizard-starter-edit":if(wizardStep===1){wizardStarterPhase=button.dataset.phase==="attr"?"attr":"training";wizardPersist();renderWizard();}break;
 case "wizard-category":{
  // Retido apenas para compatibilidade com rascunhos da interface antiga.
  break;
 }
 case "wizard-tab":{
  if(wizardStep!==3||!["attr","know","practice","skills"].includes(button.dataset.group))break;
  wizardTab=button.dataset.group;wizardPersist();renderWizard();break;
 }
 case "wizard-mode":{
  if(wizardStep!==3||!["list","genetic"].includes(button.dataset.mode))break;
  wizardMode=button.dataset.mode;wizardPersist();renderWizard();break;
 }
 case "rpg-toggle-roll":setRpgPanel("roll",!rpgRollOpen);break;
 case "rpg-toggle-history":setRpgPanel("history",!rpgHistoryOpen);break;
 case "rpg-close-roll":setRpgPanel("roll",false,true);break;
 case "rpg-close-history":setRpgPanel("history",false,true);break;
 case "prepare-element":prepareElementSkill(id);break;
 case "magic-prepare":prepareMagic();break;
 case "toggle-active-element":{
  if(state.pending||editMode||!eligibleElementSkills().some(([key])=>key===id))break;
  const ids=memorizedElementSkills().map(([key])=>key),next=ids.includes(id)?ids.filter(key=>key!==id):[...ids,id];
  if(!applyElementalMemory(next))break;
  save();renderMagicActions();renderSources();renderComposer();
  if(event.detail===0)document.querySelector('#element-memory-zone [data-action="toggle-active-element"][data-id="'+id+'"]')?.focus({preventScroll:true});
  break;
 }
 case "concentration-open":{renderConcentrationControls();const d=$("fp-concentration-dialog");if(d&&!d.open)d.showModal();break;}
 case "concentration-close":$("fp-concentration-dialog")?.close();break;
 case "druid-open":openDruidic();break;
 case "druid-close":$("fp-druidic-dialog")?.close();break;
 case "druid-confirm":druidTransform($("fp-druid-size").value,[...$("fp-druidic-dialog").querySelectorAll("[name=druid-attribute]:checked")].map(x=>x.value),$("fp-druid-focus").value);break;
 case "concentration-end":{if(state.pending)break;if(id==="druidic-form")druidRevert();else state.concentrations=concentrationRows().filter(x=>x.id!==id);save();render();break;}
 case "concentration-cancel-cast":{if(state.pending?.opts?.magicModular){state.pending=null;save();render();}break;}
 case "concentration-integrity":{const x=concentrationRows().find(x=>x.id===id);if(x&&x.integrity!==null){x.integrity=Math.max(0,x.integrity-1);if(!x.integrity)state.concentrations=concentrationRows().filter(y=>y.id!==id);save();render();}break;}
 case "magic-element":toggleGear("element",id);break;
 case "magic-shield-open-roll":if(!state.pending&&!editMode&&draft.magicShield)openMagicTechnique("escudo-arcano");break;
 case "magic-technique-cancel":cancelMagicTechnique();break;
 case "magic-technique-element":magicTechniqueElementClick(id);break;
 case "magic-scene-reset":if(!state.pending&&!editMode&&confirm("Redefinir os elementos na cena para presente e neutro?")){state.sceneMagicConditions={};draft.magicConditions={};draft.magicAmbientStates={};draft.magicPredominance={};draft.magicEnvironmental={};alignMagicDraft();save();renderComposer();}break;
 case "magic-technique-confirm":confirmMagicTechnique();break;
 case "magic-technique-clear":if(!state.pending&&!editMode){draft.magicShield=false;draft.magicShieldElement="";draft.magicInvocation=false;draft.magicInvocationElement="";draft.magicConcentrationMana=0;alignMagicDraft();render();}break;
 case "magic-manifestation-info":{
  const index=Number(button.dataset.index),row=MAGIC_MANIFESTATIONS[id]?.[index],effect=MAGIC_MANIFESTATION_EFFECTS[id]?.[index];
  if(!row||!effect)break;
  const detail=$("magic-manifestation-dialog");if(!detail)break;
  $("magic-manifestation-title").textContent="Nv. "+row[0]+" · "+row[1];
  $("magic-manifestation-effect").textContent=effect;
  if(!detail.open)detail.showModal();
  break;
 }
 case "magic-primordial-step":{
  if(state.pending||editMode||draft.mode!=="conjuracao"||!draft.magicElement)break;
  const delta=Number(button.dataset.delta);if(![-1,1].includes(delta))break;
  const m=modularMagic();draft.magicPrimordial=clamp(m.primordial+delta,0,magicPrimordialAccelerationLimit(m));alignMagicDraft();renderSources();renderComposer();break;
 }
 case "magic-add":addMagicComponent(id,Number(button.dataset.index));break;
 case "magic-influence":{
  if(state.pending||editMode||!usingDiscipline()||!mentalPsychicComposition())break;
  const included=draft.third?.group==="attr"&&draft.third.key==="inteligencia";
  draft.attribute={group:"attr",key:"influencia"};
  draft.third=included?null:{group:"attr",key:"inteligencia"};
  draft.contextOK=false;renderSources();renderComposer();break;
 }
 case "magic-remove":if(!state.pending&&!editMode){const i=Number(button.dataset.index);if(Number.isSafeInteger(i)&&i>=0&&i<draft.magicComponents.length){draft.magicComponents.splice(i,1);alignMagicDraft();renderSources();renderComposer();}}break;
 case "magic-recover-mana":if(!state.pending&&!editMode&&manaAvailable()<freeManaCeiling()&&confirm("Confirmar um turno próprio ainda não contabilizado e recuperar 1 Mana Primordial consumida? Não recupera Mana sustentada.")){setPrimordialMana(manaAvailable()+1);save();renderComposer();toast("1 Mana Primordial recuperada. Reserva: "+manaAvailable()+"/"+manaMaximum()+".");}break;
 case "focus-round":{
  // Registro manual de encerramento de rodada: sem supor que "Novo turno" encerrou a rodada.
  if(state.pending){toast("Finalize a ação antes de atualizar cargas do foco.");break;}
  const item=state.items.find(it=>it.id===id&&it.type==="foco");if(!item)return;
  if(isSoulStone(item)){
   toast("Pedra da Alma não recarrega naturalmente: exige o ritual Fixar Alma.");break;
  }
  item.focusCharges=Math.min(freeFocusCeiling(item),(item.focusCharges??focusCapacity(item))+1);
  renderInventory();renderOwnedPanel();save();
  toast(item.name+": "+item.focusCharges+"/"+focusCapacity(item)+" cargas disponíveis.");
  break;
 }
 case "repertoire-roll":if(button.dataset.gearKind)toggleGear("weapon",id);else quickRollItem(id);break;
 case "quick-shield-prepare":if(button.dataset.gearKind)toggleGear("shield",id);else prepareEquippedShield(id);break;
 case "gear-info":{const tip=$("fp-quick-skill-tooltip");if(!tip.hidden&&tip.dataset.gearInfo===button.dataset.quickName){hideQuickSkillTooltip();}else{showQuickSkillTooltip(button);tip.dataset.gearInfo=button.dataset.quickName;}break;}
 case "quick-skill-prepare":prepareQuickSkill(id);break;
 case "quick-skill-toggle":hideQuickSkillTooltip();quickSkillToggle(id);break;
 case "shield-throw-prepare":prepareShieldBoomerang(id);break;
 case "maos-leves-prepare":prepareMaosLeves();break;
 case "armadilha-prepare":prepareArmadilha();break;
 case "corpo-fechado-use":{

  if(!ownsSkill("corpo-fechado")||skillReq("corpo-fechado")||state.pending||editMode||state.courage<1){toast("Corpo Fechado indisponível: confira a compra, Coragem e rolagem.");break;}
  if(!confirm("Gastar 1 Coragem para proteger a Vitalidade contra dano e efeitos de golpes com armas FÍSICAS por 1 rodada? O Narrador encerra o efeito ao término da rodada."))break;
  state.courage-=1;
  logSkillAction("Corpo Fechado","Ativado por 1 rodada; efeitos físicos na Vitalidade resolvidos manualmente.");render();save();toast("Corpo Fechado: −1 Coragem; proteção por 1 rodada.");break;
 }
 case "impacto-psiquico-use":{

  if(!ownsSkill("impacto-psiquico")||skillReq("impacto-psiquico")||state.pending||editMode||state.courage<1){toast("Impacto Psíquico indisponível.");break;}
  if(!confirm("Gastar 1 Coragem para declarar Impacto Psíquico? O golpe e os efeitos de arma são resolvidos pelo Narrador."))break;
  state.courage-=1;
  logSkillAction("Impacto Psíquico","Golpe psíquico declarado; efeitos de armas pendentes de resolução.");render();save();toast("Impacto Psíquico: −1 Coragem; registre e resolva o golpe.");break;
 }
 case "sphere-create":{

  if(!ownsSkill("invocar-esfera-espiritual")||skillReq("invocar-esfera-espiritual")||state.pending||editMode){toast("Invocar Esfera Espiritual indisponível.");break;}
  if(state.spiritualSpheres.createdThisRound>=5){toast("Limite de 5 esferas criadas nesta rodada; use Nova rodada nos controles de Coragem antes de repetir.");break;}
  if(sphereCount()>=5){toast("Teto de 5 Esferas Espirituais armazenadas atingido.");break;}
  if(state.courage<1){toast("Invocar Esfera Espiritual exige 1 Coragem.");break;}
  if(!confirm("Converter 1 Coragem em 1 Esfera Espiritual? Limite de 5 criações por rodada e de 5 esferas armazenadas."))break;
  state.courage-=1;state.spiritualSpheres.count=sphereCount()+1;state.spiritualSpheres.createdThisRound=Number(state.spiritualSpheres.createdThisRound||0)+1;
  
  logSkillAction("Invocar Esfera Espiritual","−1 Coragem; +1 esfera; "+state.spiritualSpheres.createdThisRound+"/5 criadas na rodada.");
  render();save();toast("1 esfera criada; "+state.spiritualSpheres.createdThisRound+"/5 nesta rodada.");break;
 }
 case "sphere-absorb":{
  if(!ownsSkill("absorver-esferas")||skillReq("absorver-esferas")||state.pending||editMode||sphereCount()<1){
    toast("Absorver Esferas exige a Perícia e pelo menos uma Esfera Espiritual disponível.");break;
  }
  const amount=sphereCount(),received=Math.min(amount,Math.max(0,maxCourage()-state.courage));
  if(!confirm("Absorver TODAS as "+amount+" esferas? Recupera "+received+" Coragem"+(received<amount?" (limitada pelo teto)":"")+" e consome todas as esferas, deixando 0. Prosseguir?"))break;
  state.spiritualSpheres.count=0;
  state.courage=clamp(state.courage+received,0,maxCourage());
  logSkillAction("Absorver Esferas","−"+amount+" esferas; +"+received+" Coragem (teto respeitado).");
  render();save();toast("Absorver Esferas: −"+amount+" esferas, +"+received+" Coragem.");break;
 }
 case "advance-round":{
  if(state.pending||editMode){toast("Finalize a ação ou edição antes de avançar a rodada.");break;}

  state.courageRoundSpent=0;state.spiritualSpheres.createdThisRound=0;
  closeVitalTooltip();render();save();toast("Nova rodada registrada.");break;
 }
 case "sphere-next-round":{
  if(!ownsSkill("invocar-esfera-espiritual")||!state.spiritualSpheres.createdThisRound||state.pending||editMode)break;

  state.spiritualSpheres.createdThisRound=0;state.courageRoundSpent=0;render();save();toast("Nova rodada confirmada para criação de Esferas Espirituais.");break;
 }
 case "sphere-spend":{
  const skillId=id;
  if(!["passo-etereo"].includes(skillId)||!ownsSkill(skillId)||skillReq(skillId)||state.pending||editMode||sphereCount()<1){toast("A ação exige a Perícia e pelo menos 1 esfera disponível.");break;}
  const label=skillId==="passo-etereo"?"Passo Etéreo (8 m)":"Disparo de Esferas (golpe físico à distância)";
  if(!confirm("Gastar 1 Esfera Espiritual para "+label+"? A resolução de alvo, deslocamento, alcance e dano é manual."))break;
  state.spiritualSpheres.count=sphereCount()-1;logSkillAction(label,"−1 esfera; aplicação de efeito confirmada pelo Narrador.");
  render();save();toast(label+": −1 esfera.");break;
 }
 case "cancelar-magia-use":{

  if(!ownsSkill("cancelar-magia")||skillReq("cancelar-magia")){toast("Cancelar Magia exige Foco, Extração Elemental e Inteligência, Agilidade, Destreza 4.");break;}
  if(state.pending||editMode){toast("Finalize a rolagem ou edição antes de declarar Cancelar Magia.");break;}
  if(state.courage<1){toast("Coragem insuficiente para tentar Cancelar Magia.");break;}
  const available=[["vento","Ar"],["agua","Água"],["terra","Terra"],["fogo","Fogo"],
   ["sagrado","Sagrado"],["sangue","Sangue"],["trevas","Trevas"],["veneno","Veneno"]]
   .filter(([id])=>ownsSkill(id));
  if(!available.length){toast("Cancelar Magia exige adquirir a Perícia do elemento da magia adversária.");break;}
  const selection=prompt("Cancelar Magia: indique o número do elemento da magia percebida:\\n"+
    available.map(([,name],i)=>(i+1)+". "+name).join("\\n"));
  if(selection===null)break;
  const idx=Number(selection)-1;
  if(!Number.isInteger(idx)||idx<0||idx>=available.length){toast("Escolha um número de elemento que você possui.");break;}
  const [elementId,elementName]=available[idx];
  const deInput=prompt("Qual é a DE da magia adversária, considerando TODOS os valores mantidos? O Narrador informa o valor.");
  if(deInput===null)break;
  const enemyDe=Number(deInput);
  if(deInput.trim()===""||!Number.isSafeInteger(enemyDe)||enemyDe<0){toast("Informe a DE inteira e não negativa declarada pelo Narrador.");break;}
  if(!confirm("Confirmar: você percebe a conjuração de "+elementName+" a até 8 m, e o conjurador adversário MANTEVE ao menos um símbolo de Pavor? Sem isso, não é possível cancelar."))break;
  if(!confirm("Gastar 1 Coragem para TENTAR cancelar "+elementName+"? É preciso igualar ou superar a DE "+enemyDe+" (resultado ≥ "+enemyDe+"); empate cancela, sem sucesso automático."))break;
  state.courage-=1;
  
  state.history.unshift({date:new Date().toISOString(),name:"Cancelar Magia · "+elementName,
   outcome:"Tentativa declarada · DE adversária "+enemyDe+" · exige resultado ≥ "+enemyDe+"; empate cancela; Narrador resolve",
   de:enemyDe,reached:0,E:0,A:0,P:0,faces:[],damage:0});
  state.history=state.history.slice(0,20);
  render();save();
  toast("Cancelar Magia: −1 Coragem. Faça o teste pertinente e alcance DE ≥ "+enemyDe+" (empate cancela); o Narrador confirma o resultado.");break;
 }
 case "sentido-elemental-use":{

  if(!ownsSkill("sentido-elemental")||skillReq("sentido-elemental")){toast("Sentido Elemental exige Inteligência 3 e Extração Elemental.");break;}
  if(state.pending){toast("Finalize a rolagem pendente antes de analisar um alvo.");break;}
  if(state.courage<1){toast("Coragem insuficiente para usar Sentido Elemental.");break;}
  const input=prompt("Sentido Elemental: qual alvo deseja analisar? A afinidade será informada pelo Narrador.");
  if(input===null)break;
  const target=input.trim().slice(0,90);
  if(!target){toast("Informe o alvo da análise.");break;}
  if(!confirm("Gastar 1 Coragem para analisar "+target+"? O Narrador informa a afinidade elemental."))break;
  state.courage-=1;
  
  state.history.unshift({date:new Date().toISOString(),name:"Sentido Elemental · "+target,outcome:"Alvo analisado — afinidade informada pelo Narrador",de:0,reached:0,E:0,A:0,P:0,faces:[],damage:0});
  state.history=state.history.slice(0,20);
  render();save();toast("Sentido Elemental: −1 Coragem. Solicite ao Narrador a afinidade elemental de "+target+".");break;
 }
 case "shield-ground-recover":{
  const it=state.items.find(x=>x.id===id&&x.type==="escudo"&&x.shieldGrounded);
  if(!it||state.pending){toast("Finalize a rolagem e confirme a recuperação do escudo no chão.");break;}
  if(!confirm("O Narrador confirmou que o escudo foi recuperado? Em falha limpa, 1 Antecipar pode permitir correr para recuperá-lo; não há recuperação automática, e riscos com Pavor precisam ser resolvidos."))break;
  it.shieldGrounded=false;it.shieldFallCase="";it.shieldFallMeters=0;
  it.equipped=true; // Escudo devolvido ao portador apenas após confirmação do Narrador.
  render();save();toast("Escudo recuperado e equipado, conforme confirmação do Narrador.");break;
 }
 case "wizard-back":if(wizardStep===1)wizardStarterBack();else wizardSelectStep(wizardAdjacent(-1));break;
 case "wizard-go":wizardSelectStep(Number(button.dataset.step));break;
 case "wizard-finish":wizardFinalize();break;
 case "wizard-portrait":$("portrait-input").click();break;
 case "human-reroll-use":{
  if(racialOrigin(state)!=="humano"||state.perseverancaUsed||state.pending)return;
  state.perseverancaUsed=true;renderRacePanel();save();toast("Perseverança usada. Rerrole o teste manualmente.");break;
 }
 case "human-long-rest":{
  if(racialOrigin(state)!=="humano"||!state.perseverancaUsed||state.pending)return;
  if(!confirm("Confirmar que o personagem concluiu um descanso longo?"))return;
  state.perseverancaUsed=false;renderRacePanel();save();toast("Perseverança Humana restaurada.");break;
 }
 case "hemo-link-roll":{
  if(!state.pending)return;
  const result=score();
  if(!result?.mayHemomancyDirectLife)return;
  state.pending.hemomancyDirectLife=!state.pending.hemomancyDirectLife;
  save();renderComposer();break;
 }
 case "hemo-target-shield":{
  if(!state.pending||!score()?.mayHemomancyDirectLife||!state.pending.hemomancyDirectLife)return;
  state.pending.targetBloodArcaneShield=!state.pending.targetBloodArcaneShield;
  save();renderComposer();break;
 }
 case "hemo-open":{if(!ownsSkill("sangue")&&!ownsSkill("transfusao-sanguinaria"))break;const d=$("hemo-details");if(d){document.body.append(d);renderHemomancy();if(!d.open)d.showModal();}break;}
 case "hemo-close":$("hemo-details")?.close();break;
 case "hemo-record-damage":{
  if(!(ownsSkill("sangue")||ownsSkill("transfusao-sanguinaria"))||state.pending)return;
  const amount=Number($("hemo-damage-points")?.value);
  if(!Number.isInteger(amount)||amount<1||amount>999){
   toast("Informe 1 a 999 pontos inteiros de dano real à Vida de inimigos.");return;
  }
  if(state.hemomancy.spilled+amount>1998){
   toast("Limite técnico de registro alcançado; gaste ou corrija marcas.");return;
  }
  state.hemomancy.spilled+=amount;
  renderHemomancy();save();
  toast(amount+" marcas de sangue de inimigos registradas (uma por ponto de Vida perdido).");break;
 }
 case "hemo-spend":{
  if(!(ownsSkill("sangue")||ownsSkill("transfusao-sanguinaria"))||state.pending||state.hemomancy.spilled<1)return;
  state.hemomancy.spilled-=1;
  renderHemomancy();save();
  toast("1 marca de Sangue inimigo consumida. Resolva o efeito com o Narrador.");break;
 }
 case "hemo-adjust":{
  if(!(ownsSkill("sangue")||ownsSkill("transfusao-sanguinaria"))||state.pending||editMode||![-1,1].includes(Number(delta)))return;
  state.hemomancy.spilled=clamp(state.hemomancy.spilled+Number(delta),0,1998);
  renderHemomancy();save();break;
 }
 case "hemo-self":{
  if(!ownsSkill("sangue")||state.pending)return;
  state.hemomancy.selfBleeding=!state.hemomancy.selfBleeding;
  renderHemomancy();save();break;
 }
 case "hemo-amplify":{
  const h=state.hemomancy,kind=$("hemo-amplify-effect")?.value;
  const payment=button.dataset.payment;
  if(!ownsSkill("sangue")||state.pending||h.usedThisTurn||
   !["magic","direct-life","keep","step"].includes(kind)||!["life","blood"].includes(payment))return;
  if(payment==="life"){
   if(state.life<1)return;
   if(state.life===1&&!confirm("Sacrificar sua última Vida para amplificar? A ficha ficará com Vida 0; condições de morte são resolvidas pelo Narrador."))return;
   state.life-=1;
  }else{
   if(h.spilled<3)return;
   h.spilled-=3;
  }
  h.usedThisTurn=true;h.boostKind=kind;h.boostPayment=payment;h.directLifeResolved=false;
  renderVitals();renderHemomancy();save();
  toast("Amplificação paga: "+(payment==="life"?"−1 Vida própria":"−3 marcas inimigas")+". Resolva o efeito sem bônus de dano automático.");break;
 }
 case "hemo-transfusion":{
  const h=state.hemomancy;
  if(editMode||!canRegisterBloodTransfusion())return;
  if(!confirm("Registrar Transfusão Sanguinária já resolvida pelo Narrador? Consome 1 Coragem e 3 marcas de sangue inimigo para recuperar 1 Vida."))return;
  state.courage-=1;h.spilled-=3;state.life=clamp(state.life+1,0,maxLife());
  save();render();toast("Transfusão registrada: −1 Coragem, −3 marcas inimigas, +1 Vida.");break;
 }
 case "source":selectSource(group,source);break;
 case "grade":updateGrade(group,source,Number(delta));break;
  case "gene-grade":geneStageGrade(group+":"+source,Number(delta));break;
  case "gene-skill":geneStageSkill(id);break;
  case "gene-auto-buy":geneAutoBuy(id);break;
  case "gene-confirm":geneCommit();break;
  case "gene-reset":geneDiscard();break;
  case "gene-future":{
   geneShowFuture=!geneShowFuture;
   // Alterna a visibilidade sem recriar a etapa inteira do assistente.
   // Assim, a câmera do Codex não volta ao início ao tocar no botão interno.
   renderGenetic();
   for(const control of document.querySelectorAll('[data-action="gene-future"]')){
    control.textContent=geneShowFuture?(control.classList.contains("fp-gene-future-float")?"Ocultar futuras":"Ocultar futuras ramificações"):(control.classList.contains("fp-gene-future-float")?"Mostrar futuras":"Mostrar futuras ramificações");
    control.setAttribute("aria-pressed",String(geneShowFuture));
   }
   break;
  }
  case "gene-close-detail":geneInspectorOpen=false;renderGenetic();break;
 case "clear-quick-technique":{
  const field=button.dataset.field;
  if(state.pending||editMode||!["fulminante","domarActivate","asura","sphereShot","potionResearch","stealthAttack","shieldRaise"].includes(field))break;
  draft[field]=field==="fulminante"?"":false;
  if(field==="fulminante")draft.attackThrown=false;
  if(field==="asura"||field==="sphereShot")draft.asuraDieId="";
  if(field==="shieldRaise")draft.equipmentManual=true;
  renderSources();renderComposer();break;
 }
 case "temp-effect-step":{
  const amount=Number(delta);if(![-1,1].includes(amount)||!activeEffect(id))break;
  if(changeTempEffect(id,amount)){const nextButton=document.querySelector('#rpg-temp-effects [data-action="temp-effect-step"][data-id="'+id+'"][data-delta="'+amount+'"]');(nextButton||$("rpg-effect-select"))?.focus({preventScroll:true});}break;
 }
 case "elevate-dice-group":{
  if(state.pending||editMode||NPC_MODE||viewMode!=="sheet")break;
  const sides=Number(id),pool=buildPool().pool,choice=compactElevationChoice(sides,pool,elevationCandidates());
  if(!choice)break;
  draft.step=!choice.cancel;draft.stepSourceId=choice.cancel?"":choice.candidate.id;
  renderComposer();
  if(event.detail===0)(document.querySelector('#composer-content [data-action="elevate-dice-group"][data-id="'+sides+'"]')||document.querySelector('#composer-content [data-action="elevate-dice-group"]'))?.focus({preventScroll:true});
  break;
 }
 case "source-extra-keep":{
  if(state.pending||editMode||!draft.base||!draft.attribute||isSpiritualStrike(draft)||keepLimit(false)===keepLimit(true)||(!draft.extraKeep&&state.courage<1))break;
  draft.extraKeep=!draft.extraKeep;renderComposer();break;
 }
 case "preview-elevate":{
  togglePreviewElevation(id);
  if(event.detail===0)document.querySelectorAll('[data-action="preview-elevate"]').forEach((el,i,all)=>{if(el.dataset.id===id&&all.find(x=>x.dataset.id===id)===el)el.focus();});
  break;
 }
 case "clear":draft=freshDraft();renderSources();renderComposer();break;
 case "weapon-effect-toggle":{
  if(state.pending||editMode||!weaponCharacteristicOptions().includes(id))break;
  draft.characteristic=draft.characteristic===id?"":id;
  weaponSkillPicker=null;renderComposer();break;
 }
 case "roll":roll();break;
 case "wizard-vt-allocate":
 case "trade-allocate":{
  if(hasTradeSeal()||state.trade.purchases.length||state.trade.collected||state.trade.manualSpent)return;
  const total=RESOURCES.reduce((n,[k])=>n+Number(tradeDraft[k]||0),0);
  if(total!==LEGACY_STARTING_VT){toast("Distribua exatamente "+LEGACY_STARTING_VT+" VT entre os recursos comuns.");return;}
  state.trade.resources={...tradeDraft};render();save();toast("Composição dos recursos iniciais atualizada.");break;
 }
 case "merchant-section":if(MERCHANT_SECTIONS.some(([k])=>k===id)){Object.assign(merchantView,{section:id,family:"all",weight:"all",selected:"",query:"",ammo:{}});refreshMerchant();}break;
 case "merchant-family":if(id==="all"||MERCHANT_GROUPS[merchantView.section]?.some(([k])=>k===id)){merchantView.family=id;merchantView.selected="";merchantView.ammo={};refreshMerchant();}break;
 case "merchant-item":if(merchantEntry(id)){merchantView.selected=id;merchantView.ammo={};refreshMerchant();}break;
 case "merchant-buy":
 case "merchant-equip":{const it=merchantEntry(id);if(merchantAvailable(it))buyCatalogItem(id,wizardTradePreferred,action==="merchant-equip",merchantAmmoMix(it));break;}
 case "trade-buy":buyCatalogItem();break;
 case "trade-buy-equip":buyCatalogItem(undefined,undefined,true);break;
 case "wizard-buy-equip":if(viewMode==="builder"&&wizardStep===2)buyCatalogItem(button.dataset.item,wizardTradePreferred,true);break;
 case "stone-buy":buyElementalStone();break;
 case "wizard-buy-starter-pack":buyStarterPack(button.dataset.pack);break;
 case "wizard-buy-item":if(viewMode==="builder"&&wizardStep===2)buyCatalogItem(button.dataset.item,wizardTradePreferred);break;
 case "wizard-shop-category":{
  if(viewMode!=="builder"||wizardStep!==2||!["all","weapon","firearm","armor","shield"].includes(button.dataset.category))break;
  wizardShopCategory=button.dataset.category;wizardPersist();renderWizard();break;
 }
 case "trade-collect":collectResources();break;
  case "trade-reduce":spendManualVT();break;
 case "focus-test":addTestFocus();break;
 case "confirm-kept":{const p=state.pending;if(!p?.selected.length)return;p.keepConfirmed=true;save();renderComposer();break;}
 case "pending-symbol-step":{
  const p=state.pending,field=id,step=Number(delta);
  const next=pendingSymbolStep(p,score(),field,step);
  if(next===null)return;
  const hadFocus=document.activeElement===button;
  p[field]=next;save();renderComposer();
  if(hadFocus){
   const target=document.querySelector('#composer-content [data-action="pending-symbol-step"][data-id="'+field+'"][data-delta="'+step+'"]:not(:disabled)')||
    document.querySelector('#composer-content [data-action="pending-symbol-step"][data-id="'+field+'"]:not(:disabled)');
   target?.focus({preventScroll:true});
  }
  break;
 }
 case "edit-kept":{const p=state.pending;if(!p)return;p.keepConfirmed=false;resetKeptResolution(p);save();renderComposer();break;}
 case "keep":{
  const p=state.pending;if(!p||p.keepConfirmed)return;
  const selected=new Set(p.selected);
  if(selected.has(id))selected.delete(id);
  else if(selected.size>=strikeKeepLimit(p.opts)){toast("Limite de dados mantidos atingido.");return;}
  else selected.add(id);
  p.selected=[...selected];resetKeptResolution(p);save();renderComposer();break;
 }
  case "finalize":if(state.pending?.keepConfirmed)finalize();break;
 case "discard":
  if(!state.pending)return;
  if(confirm("Descartar a rolagem já revelada? Apenas por decisão do Narrador; os dados não serão reaproveitados. A Coragem reservada para elevar uma Aptidão será devolvida; outros custos já pagos seguem suas regras. Golpes espirituais já rolados também consomem todas as esferas.")){
   const pending=state.pending;
    // Fichas antigas sem pré-pagamento da elevação não recebem crédito gratuito.
    const refund=pending.opts?.step&&Number(pending.prepaidCourage)>=1?1:0;
    if(refund)state.courage=clamp(state.courage+refund,0,maxCourage());
    consumeStrikeSpheres(state,pending.opts);
    state.pending=null;save();render();toast(refund?"Rolagem descartada; Coragem da elevação devolvida.":"Rolagem descartada por confirmação.");
  }break;
 case "respec-skill":refundSkillForPlaytest(id);break;
 case "skill":{
  if(racialGrants(state).includes(id)){toast("Perícia de origem gratuita: não pode ser comprada nem devolvida como aquisição normal.");return;}
  if(state.pending){toast("Finalize a rolagem antes de modificar Perícias.");return;}
  const skill=SKILLS.find(x=>x[0]===id);if(!skill)return;
  const price=skillXpCost(id,skill[3]);
   const existing=state.skills.indexOf(id);
  if(existing<0){
   const reason=skillReq(id);
   if(reason){toast(reason);return;}
   if(!Number.isInteger(price)){toast("Custo pendente.");return;}
   if(!canAfford("skills",price)){toast("XP insuficiente: "+price+" XP necessários.");return;}
   state.skills.push(id);
   if(id==="criar-item-foco-magia"&&state.elementalCrystal.quantity===0){
    state.elementalCrystal.quantity=1;state.elementalCrystal.element="";
   }
   toast("Perícia adquirida: "+skill[1]+" · "+price+" XP.");
  }else{refundSkillForPlaytest(id);break;}
  if(draft.third&&!mayThird())draft.third=null;
  if(draft.base?.key==="armas_conjuracao")draft.mode=modeDefault();
  renderAfterGenePurchase();save();break;
 }
 case "cravar-remove-prepare":{
  const shield=state.items.find(it=>it.id===id&&it.type==="escudo"&&it.embeddedWeapon);
  if(!shield){toast("Escudo sem arma cravada para retirar.");break;}
  if(state.pending){toast("Finalize a rolagem pendente antes de tentar retirar Cravar.");break;}
  editMode=false;sheetPage="play";
  draft=freshDraft();
  draft.cravarRemovalShieldId=id;draft.base={group:"practice",key:"atletismo"};
  draft.attribute={group:"attr",key:(state.attributes.vigor||0)>(state.attributes.forca||0)?"vigor":"forca"};
  draft.de=1;draft.cravarRemovalDEConfirmed=false;
  render();revealRollComposer("composer-content",{behavior:"smooth",block:"center"});
  toast("Retirar Cravar: escolha uma combinação com Força, Destreza, Atletismo ou Vigor e informe a DE correspondente ao Grau da arma (1 a 6).");break;
 }
 case "cravar-impact":{
  const target=state.items.find(it=>it.id===id&&it.type==="escudo");
  if(!target){toast("Escolha um escudo físico do inventário.");break;}
  const input=button.closest(".fp-item")?.querySelector("[data-cravar-exitos]");
  const e=Number(input?.value);
  if(!Number.isSafeInteger(e)||e<1||e>32){toast("Informe quantos Êxitos mantidos foram válidos (1 a 32).");break;}
  if(!confirm("Confirmar ataque acertado com Cravar ativada por Perícia habilitada? Aplicar "+e+" de perda à Integridade do escudo "+target.name+"?"))break;
  const removed=loseShieldIntegrity(target,e);
  const remaining=shieldIntegrityDisplay(target);
  renderInventory();renderVitals();save();
  toast("Cravar: "+removed+" de Integridade perdida; restante "+remaining.hp+"/"+remaining.max+" (bônus de Maestria apenas com escudo equipado).");
  break;
 }
 case "integrity":{
  const it=state.items.find(x=>x.id===id);adjustItemIntegrity(it,Number(delta));break;
 }
 case "ammo-refill":refillAmmo(id);break;
 case "inventory-position":moveInventoryItem(id,button.dataset.position);break;
 case "equip":{
  const it=state.items.find(x=>x.id===id);if(!it)return;
  if(it.type==="escudo"&&it.shieldGrounded){toast("Escudo no chão: confirme primeiro a recuperação conforme Arremesso de Armas.");return;}
  if(!it.equipped&&it.type==="armadura"&&!canEquipArmor(state,it)){toast(state.race==="runa_espinhos"?"Runa Espinhos não pode equipar armaduras físicas.":"Não pode equipar: G2 exige nível 5, G3 nível 10, G4 nível 20.");return;}
  if(!it.equipped&&it.type==="armadura"){const next=state.items.map(x=>x.type==="armadura"?{...x,equipped:x===it}:x);if(bodyLoad(next)>bodyCapacity()+1e-9){toast("Capacidade corporal insuficiente para esta armadura.");return;}for(const other of state.items)if(other.type==="armadura"&&other!==it)other.equipped=false;} // Restrição técnica da ficha; sobreposição é PENDENTE.
  if(it.ammoRole==="container"){setItemPosition(it,itemPosition(it)==="quick"?"bag":"quick");}
  else if(it.ammoRole==="supply"){toast("Munições de reserva são transferidas para o recipiente.");return;}
  else if(handItem(it)){if(!setItemPosition(it,it.equipped?"bag":"hands"))return;}else {if(!it.equipped&&!validBodyChange(it,"worn"))return;it.equipped=!it.equipped;}
  if(it.equipped&&usingDiscipline()&&combatItem(it,draft.mode).length)draft.equipmentId=it.id;
  if(!it.equipped&&draft.equipmentId===it.id)draft.equipmentId="";
  renderInventory();renderVitals();renderComposer();if(viewMode==="builder")renderWizard();save();break;
 }
 case "delete-item":{
  const it=state.items.find(x=>x.id===id);if(!it)return;
  if(heldFocus(id)){toast("Encerre a concentração vinculada antes de excluir o foco.");break;}
  if(confirm('Excluir "'+it.name+'"?')){state.items=state.items.filter(x=>x.id!==id);for(const x of state.items)if(x.focusSupportId===id)x.focusSupportId="";renderInventory();renderVitals();renderComposer();save();}break;
 }
 }
}
function onChange(event){
 const el=event.target;
 if(el.id==="rpg-effect-select"){const k=el.value;if(k&&availableTempEffects().some(([id])=>id===k)&&changeTempEffect(k,1))$("rpg-effect-select")?.focus({preventScroll:true});return;}
 if(el.id==="rpg-personal-status"){if(!Object.hasOwn(SITUATIONS,el.value))return;state.personalSituation=el.value;el.dataset.situation=el.value;save();renderComposer();return;}
 if(el.dataset.rpgStatus&&["disadvantages","blessing","affliction","trauma","debuffs"].includes(el.dataset.rpgStatus)){state.statusNotes??={};state.statusNotes[el.dataset.rpgStatus]=String(el.value).slice(0,240);save();return;}
 if(el.id==="rpg-conditions"||el.id==="rpg-lore-text"){
  if(el.id==="rpg-conditions")state.conditionsText=String(el.value).slice(0,240);
  else state.lore=String(el.value).slice(0,5000);
  save();return;
 }
 if(el.dataset.merchantField){
  const k=el.dataset.merchantField;
  if(k==="query"){merchantView.query=String(el.value).slice(0,90);merchantView.selected="";merchantView.ammo={};}
  else if(k==="weight"&&EQUIPMENT_WEIGHT_OPTIONS.some(([id])=>id===el.value)){merchantView.weight=el.value;merchantView.selected="";merchantView.ammo={};}
  else if(k==="affordable")merchantView.affordable=!!el.checked;
  else if(k==="distance")merchantView.distance=clamp(Math.floor(Number(el.value)||1),1,10000);
  else if(k==="packElement"&&STARTER_SOURCE_ELEMENTS.includes(el.value)){merchantView.packElement=el.value;merchantView.openPack=true;}
  else if(k==="stonePrice"){const n=Number(el.value);if(Number.isSafeInteger(n)&&n>=1&&n<=3333){state.trade.stonePrices.common=n;state.trade.stonePrices.rare=3*n;save();}else toast("Informe o preço comum de 1 a 3333 VT.");}
  refreshMerchant();return;
 }
 if(el.dataset.merchantAmmo){const it=merchantEntry(merchantView.selected),ammo=merchantAmmoRow(it);if(ammo){const mix=merchantAmmoMix(it),t=el.dataset.merchantAmmo,types=ammoTypesFor(ammo.ammoFamily);if(types.includes(t)){const fixed=clamp(Math.floor(Number(el.value)||0),0,20);mix[t]=fixed;let remaining=20-fixed;for(const k of types.filter(k=>k!==t)){mix[k]=Math.min(remaining,mix[k]||0);remaining-=mix[k];}const other=types.find(k=>k!==t);if(other)mix[other]+=remaining;else mix[t]=20;merchantView.ammo=mix;}}refreshMerchant();return;}
 if(["small-companion-present","small-companion-name","small-companion-species"].includes(el.id)){
  if(!state.skills.includes("domar-criatura-pequena")){toast("Adquira Domar Criatura Pequena e realize a domesticação antes de registrar o animal.");renderSmallCompanion();return;}
  const oldMax=maxLife();
  if(el.id==="small-companion-present")state.smallCompanion.present=!!el.checked;
  else if(el.id==="small-companion-name")state.smallCompanion.name=String(el.value).slice(0,70);
  else if(el.id==="small-companion-species")state.smallCompanion.species=el.value==="serpente"?"serpente":"outro";
  const difference=maxLife()-oldMax;
  if(difference)state.life=clamp(state.life+difference,0,maxLife()); // Preserva o dano sofrido.
  renderVitals();renderSmallCompanion();save();return;
 }
 if(el.dataset.magicField!==undefined){
  if(state.pending||editMode){toast("Finalize a rolagem ou edição antes de alterar a magia.");renderOwnedPanel();return;}
  const field=el.dataset.magicField;
  if(field==="modularFocus"){const n=Number(el.value);draft.magicFocusUse[el.dataset.id]=n;draft.magicFocusAcceleration[el.dataset.id]=Math.max(0,Math.min(n,Number(draft.magicFocusAcceleration[el.dataset.id])||0));}
  else if(field==="modularFocusAcceleration"){draft.magicFocusAcceleration[el.dataset.id]=Math.max(0,Math.floor(Number(el.value)||0));}
  else if(field==="modularTechniqueBrowse"){if(magicKnownElements().some(([id])=>id===el.value))draft.magicElement=el.value;}
  else if(field==="modularTechniqueElement"){if(magicKnownElements().some(([id])=>id===el.value)){if(draft.magicShield)draft.magicShieldElement=el.value;else if(draft.magicInvocation)draft.magicInvocationElement=el.value;draft.magicElement=el.value;}}
  else if(field==="modularShieldElement"){
   const chosen=el.value;
   if(!draft.magicShield||!magicKnownElements().some(([id])=>id===chosen)){renderComposer();return;}
   const combined=new Set([...draft.magicComponents.map(c=>c.element),...(draft.magicInvocation?[draft.magicInvocationElement]:[]),chosen].filter(Boolean));
   if(combined.size>magicElementLimit()){toast("Retire as manifestações incompatíveis ou habilite Elementalista/Magus antes de trocar o elemento do escudo.");renderComposer();return;}
   draft.magicShieldElement=chosen;draft.magicElement=chosen;
  }
  else if(field==="modularConcentrate"){draft.magicConcentrate=!!el.checked;if(!el.checked){draft.magicConcentrationMana=0;draft.magicControlIntegrity="";}}
  else if(field==="modularControlIntegrity"){draft.magicControlIntegrity=["pure","hybrid"].includes(el.value)?el.value:"";}
  else if(field==="modularConcentrationMana"){draft.magicConcentrationMana=Math.max(0,Math.floor(Number(el.value)||0));}
  else if(field==="modularConversion"){draft.magicConversion[el.dataset.id]=Math.max(0,Math.floor(Number(el.value)||0));}
  else if(field==="modularPrimordial")draft.magicPrimordial=Math.max(0,Math.floor(Number(el.value)||0));
  else if(["modularPresence","modularRoll","modularTime"].includes(field)){
   const id=el.dataset.id;if(id!=="psiquico"&&magicKnownElements().some(([key])=>key===id)){setMagicCondition(draft,id,{modularPresence:"present",modularRoll:"roll",modularTime:"time"}[field],el.value);save();}if(draft.mode!=="conjuracao"){renderComposer();return;}
  }
  else if(field==="magicGrade"){draft.magicGrade=Number(el.value);draft.magicGradeConfirmed=false;draft.magicTimeConfirmed=false;draft.magicCharges=0;}
  else if(field==="magicFocusId"){draft.magicFocusId=String(el.value);draft.magicCharges=0;draft.magicTimeConfirmed=false;}
  else if(field==="magicSecondElement"){draft.magicSecondElement=String(el.value);draft.magicSecondFocusId="";draft.magicCharges=0;draft.magicTimeConfirmed=false;}
  else if(field==="magicSecondFocusId"){draft.magicSecondFocusId=String(el.value);draft.magicCharges=0;draft.magicTimeConfirmed=false;}
  else if(field==="magicCharges"){draft.magicCharges=Math.floor(Number(el.value));draft.magicTimeConfirmed=false;}
  else if(field==="magicAmplify")draft.magicAmplify=!!el.checked;
  else if(field==="magicGradeConfirmed")draft.magicGradeConfirmed=!!el.checked;
  else if(field==="magicTimeConfirmed")draft.magicTimeConfirmed=!!el.checked;
  else return;
  alignMagicDraft();
  if(draft.mode!=="conjuracao"||!draft.base)prepareMagic();
  else{renderComposer();}
  return;
 }
 if(el.dataset.inventoryType!==undefined||el.dataset.inventoryWeight!==undefined){
  if(el.dataset.inventoryType!==undefined&&EQUIPMENT_FAMILIES.some(([key])=>key===el.value))inventoryType=el.value;
  if(el.dataset.inventoryWeight!==undefined&&EQUIPMENT_WEIGHT_OPTIONS.some(([key])=>key===el.value))inventoryWeight=el.value;
  renderInventory();return;
 }

 if(el.id==="shop-items"){renderPurchaseLoadPreview();return;}
  if(el.dataset.tradeShopType!==undefined||el.dataset.tradeShopWeight!==undefined){
  if(el.dataset.tradeShopType!==undefined&&EQUIPMENT_FAMILIES.some(([key])=>key===el.value))tradeShopType=el.value;
  if(el.dataset.tradeShopWeight!==undefined&&EQUIPMENT_WEIGHT_OPTIONS.some(([key])=>key===el.value))tradeShopWeight=el.value;
  renderTrade();return;
 }

 if(el.dataset.wizardShopType!==undefined||el.dataset.wizardShopWeight!==undefined){
  if(viewMode!=="builder"||wizardStep!==2)return;
  if(el.dataset.wizardShopType!==undefined&&EQUIPMENT_FAMILIES.some(([key])=>key===el.value))wizardShopCategory=el.value;
  if(el.dataset.wizardShopWeight!==undefined&&EQUIPMENT_WEIGHT_OPTIONS.some(([key])=>key===el.value))wizardShopWeight=el.value;
  wizardPersist();renderWizard();return;
 }

 if(el.dataset.wizardVtDraft!==undefined){
  if(hasTradeSeal()||state.trade.purchases.length||state.trade.collected||state.trade.manualSpent)return;
  const k=el.dataset.wizardVtDraft;
  if(!RESOURCES.some(([key])=>key===k))return;
  tradeDraft[k]=clamp(Math.floor(el.value),0,LEGACY_STARTING_VT);renderWizard();return;
 }
 if(el.dataset.wizardTradePreferred!==undefined){
  if(!RESOURCES.some(([k])=>k===el.value))return;
  wizardTradePreferred=el.value;wizardPersist();refreshMerchant();return;
 }
 if(el.dataset.tradeDraft!==undefined){
  if(hasTradeSeal()||state.trade.purchases.length||state.trade.collected||state.trade.manualSpent)return;
  const k=el.dataset.tradeDraft;if(!RESOURCES.some(x=>x[0]===k))return;
  tradeDraft[k]=clamp(Math.floor(el.value),0,LEGACY_STARTING_VT);
  renderTrade();return;
 }
 if(el.dataset.stonePrice){
  const kind=el.dataset.stonePrice;if(kind!=="common")return;
  const raw=String(el.value).trim();
  const common=raw===""?null:clamp(Math.floor(Number(raw)),1,3333);
  state.trade.stonePrices.common=common;state.trade.stonePrices.rare=common===null?null:3*common;
  save();renderStoneShop();return;
 }
 if(el.id==="stone-element"){renderStoneShop();return;}
 if(el.id==="crystal-element"){
  if(state.elementalCrystal.quantity){
   if(el.value==="Sangue"){toast("Sangue exige Pedra da Alma; não é opção nova no nível 1.");renderTrade();return;}
   state.elementalCrystal.element=String(el.value).slice(0,30);
  }
  renderTrade();save();return;
 }
 if(el.dataset.skillScope!==undefined||el.dataset.skillReady!==undefined){
  if(el.dataset.skillScope!==undefined)skillFilter.scope=el.value;
  if(el.dataset.skillReady!==undefined)skillFilter.ready=el.checked;
  syncSkillFilterControls();renderWizardSkillCards();renderSkills();syncSkillFilterControls();return;
 }
 if(el.dataset.option){
  const k=el.dataset.option;
  if(!Object.hasOwn(draft,k)||state.pending||editMode)return;
  if(k==="situation"&&!Object.hasOwn(SITUATIONS,el.value))return;
  if(k==="characteristic"&&el.value&&!weaponCharacteristicOptions().includes(el.value))return;
  draft[k]=el.type==="checkbox"?el.checked:el.type==="number"?clamp(Math.floor(el.value),0,30):el.value;
  if(k==="stepSourceId")draft.step=!!draft.stepSourceId;
  if(k==="equipmentId"||k==="mode"){draft.characteristic="";draft.shotChoice="";draft.shotActivate=false;draft.multipleShotCost=0;draft.equipmentManual=k==="equipmentId";}
  if(k==="mode"){draft.third=null;draft.contextOK=false;draft.equipmentId="";draft.fulminante="";draft.attackThrown=false;draft.trevas=false;draft.shieldRaise=false;draft.asura=false;draft.sphereShot=false;draft.asuraDieId="";}
  if(k==="mode"&&draft.mode==="conjuracao"){if(magicKnownElements().length){prepareMagic();return;}draft.mode="armas";toast("Conjuração exige Domínio Mágico.");}
  if(["asura","sphereShot","shieldRaise"].includes(k)&&draft[k])draft.characteristic="";
  if(k==="asura"||k==="sphereShot"){if(draft[k]){draft.extraKeep=false;draft[k==="asura"?"sphereShot":"asura"]=false;}}
  if(k==="equipmentId"&&draft.mode==="conjuracao"&&draft.magicElement){draft.magicFocusId=draft.equipmentId;alignMagicDraft();}
  if(k==="de"&&draft.cravarRemovalShieldId)draft.cravarRemovalDEConfirmed=false;
  renderSources();renderComposer();return;
 }
 if(el.dataset.pending&&state.pending){
  if(!state.pending.keepConfirmed)return;
  const k=el.dataset.pending;
  if(k==="resolveDE"){state.pending.opts.deInResolution=true;state.pending.opts.deDeferred=el.value==="";if(!state.pending.opts.deDeferred)state.pending.opts.de=clamp(Math.floor(Number(el.value)),0,30);save();renderComposer();return;}
  if(["characteristic","secondCharacteristic","fireMode","cravarTargetShield"].includes(k)){
   if(k==="characteristic"&&state.pending.characteristicDeclared)return;
   state.pending[k]=String(el.value).slice(0,40);
   if(k==="fireMode")state.pending.fireGradeConfirmed=false;
   save();renderComposer();return;
  }
  if(k==="fireGradeConfirmed"){
   state.pending[k]=!!el.checked;
   save();renderComposer();return;
  }
  return; // symbol allocation goes through pending-symbol-step and its shared budget.
 }
 if(el.dataset.itemField){
  const it=state.items.find(x=>x.id===el.dataset.id);if(!it)return;
  const k=el.dataset.itemField,oldItem={...it},oldBody=bodyLoad();
  if(k==="position"){if(!setItemPosition(it,el.value)){renderInventory();return;}if(!it.equipped&&draft.equipmentId===it.id)draft.equipmentId="";renderComposer();}
  else if(k==="hands"&&it.type==="arma"){const n=Number(el.value);if(it.equipped&&!canHoldItem(it,itemHands({...it,hands:n}))){toast("Libere as mãos necessárias antes de alterar a empunhadura.");renderInventory();return;}it.hands=n;}
  else if(k==="name")it.name=el.value.slice(0,90);
  else if(k==="type"){
   it.type=["arma","armadura","escudo","foco","ferramenta","outro"].includes(el.value)?el.value:"outro";
   if(it.type!=="escudo")it.embeddedWeapon="";
  }
  else if(k==="weight"){
   it.weight=Object.hasOwn(WEIGHTS,el.value)?el.value:"leve";
   if(it.type==="escudo"&&["alto","extremo"].includes(it.weight)&&it.embeddedWeapon==="medio"){
    it.embeddedWeapon="";toast("Escudo pesado só aceita Cravar de arma Pesada; marca de arma Média retirada.");
   }
  }
  else if(k==="qty"){const n=it.ammoRole||it.elementalStone||it.packSize>0?1:clamp(Math.floor(el.value),1,99);if(itemPosition(it)==="quick"&&quickSlots()-it.qty+n>3){toast("Acesso rápido: máximo de 3 espaços.");renderInventory();return;}if(handItem(it)&&it.equipped&&n!==1){toast("Arma ou escudo nas mãos deve ter quantidade 1.");renderInventory();return;}it.qty=n;}
  else if(k==="ammoMix"&&it.ammoRole){const type=el.dataset.ammoType;if(ammoTypesFor(it.ammoFamily).includes(type))it.ammoMix[type]=clamp(Math.floor(el.value),0,it.ammoMix[type]||0);}
  else if(k==="ammoRemaining"&&it.packSize>0&&!it.ammoRole){it.ammoRemaining=clamp(Math.floor(el.value),0,it.packSize);}
  else if(k==="grade"){it.grade=clamp(Math.floor(el.value),1,4);if(it.type==="foco")it.focusCharges=clamp(it.focusCharges??focusCapacity(it),0,freeFocusCeiling(it));}
  else if(k==="focusCharges"&&it.type==="foco")it.focusCharges=clamp(Math.floor(Number(el.value)),0,freeFocusCeiling(it));
  else if(k==="focusSupportId"&&it.elementalStone){const target=state.items.find(x=>x.id===el.value&&x.id!==it.id&&!x.elementalStone&&x.type!=="foco"&&!x.ammoRole);it.focusSupportId=target?.id||"";}
  else if(k==="element"&&it.type==="foco"&&!it.elementalStone){
   if(heldFocus(it.id)){toast("Encerre a concentração antes de mudar o elemento do foco.");renderInventory();return;}
   const n=magicElementId(el.value);
   if(n)it.element=n;
  }
  else if(k==="max"){if(!NPC_MODE&&it.type==="armadura"){renderInventory();return;}it.max=clamp(Math.floor(el.value),0,999);it.hp=clamp(it.hp,0,it.max);}
  else if(k==="elementalResistance"){it.elementalResistance=String(el.value).slice(0,70);}
  else if(k==="secondResistance"){it.secondResistance=String(el.value).slice(0,70);}
  else if(k==="specificImmunity"){it.specificImmunity=String(el.value).slice(0,70);}
  else if(k==="embeddedWeapon"&&it.type==="escudo"){
   const w=["medio","pesado"].includes(el.value)?el.value:"";
   if(w==="medio"&&["alto","extremo"].includes(it.weight)){
    toast("Escudo pesado só pode receber Cravar de arma Pesada.");
    it.embeddedWeapon="";
   }else it.embeddedWeapon=w;
  }
  if(bodyLoad()>bodyCapacity()+1e-9&&bodyLoad()>oldBody+1e-9){Object.assign(it,oldItem);toast("Alteração excede a capacidade corporal.");renderInventory();return;}
  // Não zerar Integridade 3 da Armadura Muito Leve ao editar a ficha.
  if(it.equipped&&handItem(it)&&!canHoldItem(it)){Object.assign(it,oldItem);toast("Mãos insuficientes para esta alteração.");renderInventory();return;}
  if(it.equipped&&it.type==="armadura"&&!canEquipArmor(state,it)){it.equipped=false;toast(state.race==="runa_espinhos"?"Runa Espinhos não pode equipar armaduras físicas.":"Armadura desequipada: nível ou requisitos do tipo/Grau não atendidos.");}
  renderInventory();renderVitals();save();return;
 }
}
function bind(){
 document.addEventListener("click",onClick);
 document.addEventListener("pointerover",event=>{
  if(event.pointerType!=="mouse")return;
  const anchor=event.target.closest?.("#play-talents [data-quick-effect], #rpg-passive-skills [data-quick-effect]");
  if(anchor&&!anchor.contains(event.relatedTarget))showQuickSkillTooltip(anchor);
 });
 document.addEventListener("pointerout",event=>{
  const anchor=event.target.closest?.("#play-talents [data-quick-effect], #rpg-passive-skills [data-quick-effect]");
  if(anchor&&!anchor.contains(event.relatedTarget))hideQuickSkillTooltip();
 });
 document.addEventListener("focusin",event=>{
  const anchor=event.target.closest?.("#play-talents [data-quick-effect], #rpg-passive-skills [data-quick-effect]");
  if(anchor&&anchor.matches(":focus-visible"))showQuickSkillTooltip(anchor);
 });
 document.addEventListener("focusout",event=>{
  if(event.target.closest?.("#play-talents [data-quick-effect], #rpg-passive-skills [data-quick-effect]"))hideQuickSkillTooltip();
 });
 document.addEventListener("click",event=>{if(!event.target.closest('[data-action="gear-info"]'))hideQuickSkillTooltip();});
 document.addEventListener("keydown",event=>{if(event.key==="Escape")hideQuickSkillTooltip();});
 window.addEventListener("scroll",hideQuickSkillTooltip,true);
 window.addEventListener("resize",hideQuickSkillTooltip);
 bindInventorySlots();
 document.addEventListener("click",event=>{
  const button=event.target.closest("button[data-inventory-view]");
  if(button)chooseInventoryPane(button.dataset.inventoryView);
 });
 document.addEventListener("click",event=>{
  const trigger=event.target.closest("[data-vital-open]");
  if(trigger){toggleVitalTooltip(trigger);return;}
  if(event.target.closest("[data-vital-close]")){closeVitalTooltip();return;}
  if(!event.target.closest("#fp-vital-tooltip"))closeVitalTooltip();
 });
 document.addEventListener("pointerover",event=>{
  if(event.pointerType!=="mouse")return;
  const trigger=event.target.closest?.("[data-vital-open]");
  if(trigger&&!trigger.contains(event.relatedTarget))showVitalTooltip(trigger,false);
  if(event.target.closest?.("#fp-vital-tooltip"))stopVitalTooltipTimer();
 });
 document.addEventListener("pointerout",event=>{
  if(event.pointerType!=="mouse")return;
  const trigger=event.target.closest?.("[data-vital-open]");
  if(trigger&&!trigger.contains(event.relatedTarget))scheduleVitalTooltipClose();
  const tip=event.target.closest?.("#fp-vital-tooltip");
  if(tip&&!tip.contains(event.relatedTarget))scheduleVitalTooltipClose();
 });
 document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeVitalTooltip();if(rpgSessionAvailable()&&event.target.closest?.("#rpg-session-tools")){if(rpgRollOpen)setRpgPanel("roll",false,true);else if(rpgHistoryOpen)setRpgPanel("history",false,true);}}});
 window.addEventListener("resize",closeVitalTooltip);
 window.matchMedia("(min-width: 1100px)").addEventListener("change",()=>{syncRpgMagicDock();syncRpgPortrait();});
 window.matchMedia("(max-width: 759px)").addEventListener("change",()=>{if(window.innerWidth<760&&rpgRollOpen&&rpgHistoryOpen){rpgHistoryOpen=false;syncRpgSessionTools();}});
 window.addEventListener("scroll",event=>{if(!event.target.closest?.("#fp-vital-tooltip"))closeVitalTooltip();},true);
 document.addEventListener("click",event=>{
  const page=event.target.closest("button[data-sheet-page]");
  if(page){openSheetPage(page.dataset.sheetPage,page.dataset.geneSelect||"",page.hasAttribute("data-open-market"));return;}
 });
 $("gene-filter")?.addEventListener("change",event=>{geneFilter=event.target.value;renderGenetic();});
 document.addEventListener("change",event=>{
  if(event.target.matches("[data-gene-filter]")){geneFilter=event.target.value;renderGenetic();}
  if(event.target.matches("[data-gene-search]")){geneSearch=event.target.value.slice(0,100);renderGenetic();}
 });
 $("gene-search")?.addEventListener("input",event=>{geneSearch=event.target.value.slice(0,100);renderGenetic();});
 $("gene-list-toggle")?.addEventListener("click",()=>{geneListOpen=!geneListOpen||geneListOwned;geneListOwned=false;renderGenetic();});
 $("gene-owned-toggle")?.addEventListener("click",()=>{geneListOpen=!geneListOpen||!geneListOwned;geneListOwned=true;renderGenetic();});
 document.addEventListener("click",event=>{
  const dlg=$("skill-detail-dialog");
  if(event.target.closest("#skill-detail-close")){dlg.close();return;}
  if(event.target===dlg){dlg.close();return;}
  const card=event.target.closest("[data-skill-open]");
  if(card&&!event.target.closest("button, a, input, select"))openSkillDetails(card.dataset.skillOpen);
 });
 document.addEventListener("keydown",event=>{
  if((event.key==="Enter"||event.key===" ")&&event.target.matches("[data-skill-open]")){
   event.preventDefault();openSkillDetails(event.target.dataset.skillOpen);
  }
 });
 document.addEventListener("click",event=>{
  const b=event.target.closest("button[data-resource]");
  if(b){
   adjustResource(b.dataset.resource,Number(b.dataset.delta));
   if(b.closest("#fp-vital-tooltip")&&vitalTooltipTrigger)showVitalTooltip(vitalTooltipTrigger,true);
  }
 });
 document.addEventListener("change",onChange);
 document.addEventListener("change",event=>{
  const el=event.target;
  if(el.matches?.("[data-race-select]"))chooseRaceGroup(el.value);
   else if(el.matches?.("[data-mixed-heritage]")&&el.checked){chooseMixedHeritage(el.value);document.querySelector("[data-mixed-heritage]:checked")?.focus({preventScroll:true});}
  else if(el.matches?.("[data-race-element]"))changeRaceElement(el.dataset.raceElement,el.value);
 });
 document.addEventListener("input",event=>{
  if(event.target?.dataset?.skillSearch!==undefined){
   skillFilter.query=String(event.target.value).slice(0,100);
   renderWizardSkillCards();renderSkills();syncSkillFilterControls();return;
  }
  const field=event.target?.dataset?.wizardField;
  if(viewMode!=="builder"||!["name","concept","virtue","personality"].includes(field))return;
  state[field]=String(event.target.value).slice(0,field==="name"?70:100);
  save();
  const heading=$("wizard-summary")?.querySelector?.(".fp-wiz-summary-top strong");
  if(heading)heading.textContent=state.name||"Novo Aprendiz";
 });
 document.addEventListener("change",event=>{
  if(event.target?.matches?.("[data-wizard-focus]"))setWeaponFocus(event.target.value);
 });
 for(const [id,field] of [["char-name","name"],["char-concept","concept"],["char-virtue","virtue"],["char-personality","personality"],["char-notes","notes"]]){
  $(id).addEventListener("input",function(){state[field]=this.value;save();});
 }
 $("char-level").addEventListener("change",function(){this.value=state.level;});
 $("xp-award").addEventListener("click",()=>{
  if(state.pending){toast("Finalize a rolagem antes de conceder XP.");return;}
  const amount=Math.floor(Number($("xp-award-amount").value));
  if(!Number.isSafeInteger(amount)||amount<1||amount>9999){toast("Informe de 1 a 9999 XP.");return;}
  if(state.xpEarned+amount>maxEarnedXP()){toast("Teto do playtest: "+XP_LEVEL_REFERENCE[20]+" XP totais, com até "+maxEarnedXP()+" XP após a criação. Fichas antigas preservadas.");return;}
  if(!state.creationLocked){lockCreation();toast("Criação concluída com saldo inicial não gasto livre.");}
  state.xpEarned+=amount;
  state.xpHistory.unshift({at:new Date().toISOString(),amount,note:"XP concedidos manualmente"});
  state.xpHistory=state.xpHistory.slice(0,60);
  render();save();toast("+"+amount+" XP de evolução disponíveis para compra.");
 });
 $("lock-creation").addEventListener("click",()=>{
  if(state.pending||state.creationLocked||xpCosts().free<0)return;
  if(!confirm("Concluir a criação do Aprendiz? O XP inicial não gasto ficará livre para qualquer categoria. Reduções exigem Editar ficha."))return;
  const residual=lockCreation();render();save();toast("Criação concluída! XP inicial livre: "+residual+".");
 });
 $("level-up").addEventListener("click",()=>{
  if(state.pending||state.level>=20||xpCosts().free<0)return;
  const next=state.level+1;
  if(!confirm("Evoluir para o nível "+next+"? A curva de XP é experimental: nenhuma quantidade será concedida automaticamente."))return;
  if(!state.creationLocked)lockCreation();state.level=next;
  render();save();toast("Nível "+next+" alcançado. Distribua o XP recebido conforme a campanha.");
 });
 $("weapon-focus").addEventListener("change",event=>setWeaponFocus(event.target.value));
 $("theme-toggle").addEventListener("click",()=>{
  const next=document.documentElement.dataset.theme==="light"?"dark":"light";
  document.documentElement.dataset.theme=next;
  localStorage.setItem(THEME_KEY,next);
  const button=$("theme-toggle");button.textContent=next==="light"?"☀ Claro":"☾ Escuro";
  button.setAttribute("aria-pressed",String(next==="light"));
 });
 const menuToggle=document.querySelector(".fp-site-header [data-menu]");
 const siteNav=document.querySelector(".fp-site-header .site-nav");
 menuToggle?.addEventListener("click",()=>{
  const open=siteNav?.classList.toggle("open")||false;
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
 });
 $("edit-sheet").addEventListener("click",()=>{
  if(state.pending){toast("Finalize ou descarte a rolagem antes de editar.");return;}
  if(viewMode!=="sheet")return;
  if(!NPC_MODE&&editMode&&genePendingCount()){toast("Confirme ou descarte os ajustes antes de encerrar a revisão.");return;}
  editMode=!editMode;sheetPage=NPC_MODE?(editMode?"evolution":"play"):"genetic";draft=freshDraft();render();save();
  if(!NPC_MODE){$("rpg-gene-evolution").open=true;renderGenetic();}
  toast(editMode?(NPC_MODE?"Edição ativa: use + ou − para ajustar graus e XP.":"Revisão de playtest ativa: use os nós do Codex Genético e confirme os ajustes."):"Revisão concluída.");
 });
 $("demo-load")?.addEventListener("click",()=>{
  if(NPC_MODE){
   if(!confirm("Substituir a ficha NPC pelo exemplo?"))return;
   state=demo();resetPlayerView({version:4,step:4,reached:4});render();save();return;
  }
  createPlayerSheet(demo(),{version:4,step:4,reached:4},"Exemplo");
 });
 $("start-wizard").addEventListener("click",()=>{
  if(NPC_MODE){
   if(!confirm("Reiniciar o NPC atual?"))return;
   state=defaultState();resetPlayerView({});render();wizardPersist();save();return;
  }
  openCreationMode("new");
 });
 $("player-sheet-duplicate")?.addEventListener("click",()=>{
  if(NPC_MODE)return;
  const copy=JSON.parse(JSON.stringify(state));
  copy.name=(state.name.trim()?state.name.trim()+" (cópia)":"Aprendiz (cópia)").slice(0,70);
  copy.pending=null; // Uma rolagem em andamento pertence à ficha original.
  createPlayerSheet(copy,wizardSnapshot(),"Cópia da ficha");
 });
 $("player-sheet-delete")?.addEventListener("click",deletePlayerSheet);
 $("player-sheet-select")?.addEventListener("change",event=>activatePlayerSheet(event.target.value));
 $("reset-sheet").addEventListener("click",()=>{
  if(!NPC_MODE){openCreationMode("reset");return;}
  if(!confirm("Reiniciar somente esta ficha? As outras fichas de jogadores serão preservadas. Exporte esta ficha antes se desejar manter uma cópia."))return;
  resetCurrentSheet();
 });
 $("reset-builder").addEventListener("click",()=>openCreationMode("reset"));
 $("creation-mode-dialog").addEventListener("click",event=>{
  const option=event.target.closest("button[data-creation-choice]");
  if(option)confirmCreationMode(option.dataset.creationChoice==="advanced");
 });
 $("creation-mode-cancel").addEventListener("click",()=>$("creation-mode-dialog").close());
 const sendNpc=$("send-to-conflito");
 if(EMBED_NPC){
  document.body.classList.add("fp-npc-embedded");
  const toolbar=$("npc-embed-toolbar");if(toolbar)toolbar.hidden=false;
  const bottom=$("npc-embed-bottom");if(bottom)bottom.hidden=false;
  $("npc-embed-send")?.addEventListener("click",sendNpcToConflict);
  $("npc-embed-send-bottom")?.addEventListener("click",sendNpcToConflict);
  $("npc-embed-new")?.addEventListener("click",()=>{
   if(state.name.trim()&&!confirm("Criar outro humanoide? O rascunho anterior permanecerá no encontro apenas se foi enviado."))return;
   state=defaultState();resetPlayerView({});render();wizardPersist();save();
   window.scrollTo({top:0,behavior:"smooth"});
  });
 }
 if(sendNpc&&NPC_MODE){
  sendNpc.hidden=false;
  sendNpc.addEventListener("click",sendNpcToConflict);
  $("page-title").textContent="NPC humanoide · Codex Genético";
  $("page-subtitle").textContent="Crie um NPC com o mesmo DNA do jogador, sem alterar sua Ficha principal. Depois envie ao conflito.";
 }
 $("export-json").addEventListener("click",download);
 $("import-trigger").addEventListener("click",()=>$("import-json").click());
 $("import-old-creator")?.addEventListener("click",()=>{
  let raw;
  try{raw=localStorage.getItem(OLD_SAVE_KEY);}catch(e){}
  if(!raw){toast("Nenhuma ficha do criador anterior encontrada neste navegador.");return;}
  if(!confirm("Importar o personagem do criador anterior como nova ficha? As fichas atuais serão preservadas."))return;
  try{
   const converted=fromCreator(JSON.parse(raw));
   converted.creationLocked=!!converted.name.trim();
   if(!NPC_MODE){
    if(createPlayerSheet(converted,{},"Ficha antiga"))toast("Ficha antiga adicionada. Confira as anotações e investimentos em XP.");
   }else{
    state=normalize(converted);resetPlayerView({});wizardPersist();syncFields();render();save();
    toast("Ficha antiga importada para o NPC.");
   }
  }catch(e){toast("Não foi possível importar a ficha antiga: "+e.message);}
 });
 $("import-json").addEventListener("change",async event=>{const f=event.target.files?.[0];if(f)await importFile(f);event.target.value="";});
 $("portrait-trigger").addEventListener("click",()=>$("portrait-input").click());
 $("portrait-input").addEventListener("change",event=>{
  const f=event.target.files?.[0];if(!f)return;
  if(f.size>1000000||!["image/jpeg","image/png","image/webp"].includes(f.type)){toast("Use PNG, JPG ou WebP de até 1 MB.");return;}
  const reader=new FileReader();
  reader.onload=()=>{if(String(reader.result).length>1550000){toast("Imagem grande demais para o salvamento local.");return;}
   state.portrait=String(reader.result);$("portrait-image").src=state.portrait;
   $("portrait-trigger").classList.toggle("fp-has-portrait",true);renderWizard();
   save();toast("Retrato atualizado.");};
  reader.readAsDataURL(f);event.target.value="";
 });
 $("sound-toggle").addEventListener("click",()=>{
  soundEnabled=!soundEnabled;try{localStorage.setItem(SOUND_KEY,soundEnabled?"on":"off");}catch(e){}
  soundUI();
 });
 $("add-item").addEventListener("click",()=>{
  state.items.push(normalizeItem({name:"Novo equipamento",type:"outro",weight:"leve",grade:1,max:0}));renderInventory();renderVitals();save();
 });
 $("reset-turn").addEventListener("click",()=>{
  if(state.hemomancy){state.hemomancy.usedThisTurn=false;state.hemomancy.boostKind="";state.hemomancy.boostPayment="";state.hemomancy.directLifeResolved=false;}
  renderSkills();renderHemomancy();save();
  toast("Novo turno: marcador de amplificação com Sangue liberado.");
 });
 window.addEventListener("storage",event=>{if(event.newValue&&(event.key===SAVE_KEY||event.key===PLAYER_SHEETS_INDEX||event.key?.startsWith(PLAYER_SHEET_PREFIX))){toast("Fichas alteradas em outra aba. Recarregue para sincronizar antes de continuar.");}});
}
bind();load();
})();