import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const start=source.indexOf("const AT_COST=");
const end=source.indexOf("const CREATE_BUDGET=");
assert.ok(start>=0&&end>start,"Constantes e funções raciais devem existir no criador");
const {RACES,racialGrants,ownsSkill,skillXpCost,racialCostTable,racialXpBand,racialXpLabel,raceChoicesComplete,racialStartingAttributes,applyRacialStartingAttributes,AT_COST,TRAIN_COST,AT_DISCOUNT,AT_ELEVATED,TRAIN_DISCOUNT,TRAIN_ELEVATED}=new Function(
 source.slice(start,end)+";return {RACES,racialGrants,ownsSkill,skillXpCost,racialCostTable,racialXpBand,racialXpLabel,raceChoicesComplete,racialStartingAttributes,applyRacialStartingAttributes,AT_COST,TRAIN_COST,AT_DISCOUNT,AT_ELEVATED,TRAIN_DISCOUNT,TRAIN_ELEVATED};"
)();

function character(race,more={}){
 return {race,skills:[],pureElement:"",runeElements:["",""],attributes:{},knowledges:{},practices:{},...more};
}

test("Graus favorecidos G1 são escolhas gratuitas, não concessões automáticas",()=>{
 const cases=[["lucker_sangue",["vigor","agilidade"]],["lucker_puro",["inteligencia","destreza"]],["runa_espinhos",["vigor","forca"]],["humano",[]]];
 for(const [race,favored] of cases){
  const c=character(race,{racialInitialAttributes:[]});
  applyRacialStartingAttributes(c);
  assert.deepEqual(racialStartingAttributes(race),favored);
  assert.deepEqual(c.attributes,{});
  assert.deepEqual(c.racialInitialAttributes,[]);
  for(const key of favored)assert.equal(racialCostTable("attr",key,c)[1],0);
  c.attributes={agilidade:2,forca:1};
  c.racialInitialAttributes=["forca"];
  c.race="lucker_puro";
  applyRacialStartingAttributes(c);
  assert.deepEqual(c.attributes,{agilidade:2,forca:1},"Compras registradas permanecem; tabela muda sem apagar Graus");
  assert.deepEqual(c.racialInitialAttributes,[]);
 }
});

test("v0.64: custo racial exibido sem inventar descontos, alterações de custo ou graus",()=>{
 const cases=[
  ["humano",[],[]],
  ["lucker_sangue",["attr:vigor","attr:agilidade"],["attr:influencia","practice:apresentacao"]],
  ["lucker_puro",["attr:inteligencia","attr:destreza"],["attr:forca","practice:atletismo"]],
  ["runa_espinhos",["attr:vigor","attr:forca"],["attr:agilidade","attr:destreza"]]
 ];
 for(const [race,expectedDiscount,expectedElevated] of cases){
  const c=character(race);
  const actual={discount:[],elevated:[]};
  for(const [group,rows] of [["attr",["forca","agilidade","destreza","inteligencia","influencia","vigor"]],
   ["know",["protecao","astronomia","medicina","alquimia","engenharia","erudicao"]],
   ["practice",["armas_conjuracao","atletismo","furtividade","artesao","apresentacao","coleta"]]]){
   for(const key of rows){
    const before=[...racialCostTable(group,key,c)];
    const band=racialXpBand(group,key,c);
    if(actual[band])actual[band].push(group+":"+key);
    assert.deepEqual(racialCostTable(group,key,c),before,"Sinalização nunca altera preços");
   }
  }
  assert.deepEqual(actual.discount.sort(),expectedDiscount.sort(),race+": descontos apenas nas fontes oficiais");
  assert.deepEqual(actual.elevated.sort(),expectedElevated.sort(),race+": elevações apenas nas fontes oficiais");
 }
 assert.equal(racialXpLabel("discount"),"XP reduzido");
 assert.equal(racialXpLabel("elevated"),"XP aumentado");
 assert.equal(racialXpLabel("normal"),"XP normal");
});

test("Quatro origens e quatro heranças mistas sem acumular pacotes",()=>{
 assert.deepEqual(Object.keys(RACES).sort(),["arcano_humano","arcano_lucker","hibrido_humano","hibrido_sangue","humano","lucker_sangue","lucker_puro","runa_espinhos"].sort());
 for(const [race,grants] of [["humano",["maestria-armas-fogo"]],["lucker_sangue",["transfusao-sanguinaria"]],["lucker_puro",["dominio-psiquico"]],["runa_espinhos",["explosao-runica"]],["arcano_humano",["maestria-armas-fogo"]],["arcano_lucker",["dominio-psiquico"]],["hibrido_humano",["maestria-armas-fogo"]],["hibrido_sangue",["transfusao-sanguinaria"]]]){
  const c=character(race);
  assert.deepEqual(racialGrants(c),grants);
  for(const id of ["armas-fogo","sangue","sagrado","pugilismo","criar-item-foco-magia"])assert.equal(ownsSkill(id,c),false,race+" não concede "+id);
  assert.equal(skillXpCost("criar-item-foco-magia",1,c),1);
  assert.equal(skillXpCost(grants[0],1,c),0);
 }
 assert.deepEqual(racialCostTable("attr","inteligencia",character("arcano_humano")),AT_DISCOUNT);
 assert.deepEqual(racialCostTable("attr","inteligencia",character("arcano_lucker")),AT_COST);
 assert.deepEqual(racialCostTable("attr","vigor",character("hibrido_humano")),AT_DISCOUNT);
 assert.deepEqual(racialCostTable("attr","vigor",character("hibrido_sangue")),AT_COST);
});
test("Domínio Mágico preserva ID e exige compra, Disciplina e Inteligência, sem Artesão",()=>{
 const c=character("lucker_puro",{attributes:{inteligencia:1},practices:{armas_conjuracao:1}});
 assert.equal(ownsSkill("criar-item-foco-magia",c),false);
 c.skills.push("criar-item-foco-magia");
 assert.equal(ownsSkill("criar-item-foco-magia",c),true);
 assert.equal(skillXpCost("criar-item-foco-magia",1,c),1);
 assert.ok(source.includes('id==="criar-item-foco-magia"&&(disc<1||(s.attributes.inteligencia||0)<1)'));
 assert.ok(source.includes('"criar-item-foco-magia":[["p:armas_conjuracao:1","a:inteligencia:1"]]'));
});
test("Essência Runa é escolha corporal, não compra ou concessão elemental",()=>{
 const c=character("runa_espinhos",{runeElements:["vento","terra"]});
 assert.deepEqual(racialGrants(c),["explosao-runica"]);
 assert.equal(ownsSkill("vento",c),false);
 assert.equal(ownsSkill("terra",c),false);
 assert.equal(raceChoicesComplete(c),true);
 assert.equal(raceChoicesComplete(character("runa_espinhos")),false);
 assert.equal(raceChoicesComplete(character("lucker_puro")),true);
 assert.equal(raceChoicesComplete(character("arcano_humano",{pendingMixedRace:"arcano"})),false);
});
test("Ficha concluída permite regularizar essência Runa ausente uma única vez",()=>{
 const begin=source.indexOf("function changeRaceElement("),end=source.indexOf("function renderRacePanel(",begin);
 assert.ok(begin>0&&end>begin);
 const choices=[["terra","Terra"],["fogo","Fogo"]];
 const original=character("runa_espinhos",{creationLocked:true,pending:null});
 let saves=0;
 const bind=state=>new Function("state","RUNE_ELEMENTS","dependentsValid","toast","render","save",source.slice(begin,end)+";return changeRaceElement;")(state,choices,()=>null,()=>{},()=>{},()=>{saves++;});
 const edit=bind(original);
 edit("rune-0","terra");
 assert.equal(original.runeElements[0],"terra");
 assert.equal(saves,1);
 edit("rune-0","fogo");
 assert.equal(original.runeElements[0],"terra");
 assert.equal(saves,1);
 assert.deepEqual(racialGrants(original),["explosao-runica"]);
 const pending=character("runa_espinhos",{creationLocked:true,pending:{roll:true}});
 bind(pending)("rune-0","fogo");assert.equal(pending.runeElements[0],"");
 const pure=character("lucker_puro",{creationLocked:true});
 bind(pure)("pure","terra");assert.equal(pure.pureElement,"");
});
test("Migração preserva os Graus registrados e não concede elemento de origem",()=>{
 assert.ok(source.includes("s.racialInitialAttributes=[]; // Graus registrados preservados; nenhum grau novo automático."));
 assert.ok(source.includes('racialOrigin(s)==="lucker_puro"&&["sangue","trevas","veneno"].includes(v.pureElement)'));
 assert.ok(source.includes('const rawSkills=Array.isArray(v.skills)'));
});

test("v0.56: seis Graus, três faixas acumuladas por tipo de fonte",()=>{
 assert.deepEqual(AT_COST,[0,1,3,6,9,18,32]);
 assert.deepEqual(AT_DISCOUNT,[0,0,2,4,7,12,24]);
 assert.deepEqual(AT_ELEVATED,[0,2,4,8,16,32,64]);
 assert.deepEqual(TRAIN_COST,[0,2,4,8,16,32,64]);
 assert.deepEqual(TRAIN_DISCOUNT,[0,1,3,6,9,18,32]);
 assert.deepEqual(TRAIN_ELEVATED,[0,3,6,12,24,48,96]);
 for(const tables of [[AT_DISCOUNT,AT_COST,AT_ELEVATED],[TRAIN_DISCOUNT,TRAIN_COST,TRAIN_ELEVATED]]){
  for(let g=0;g<=6;g++)assert.ok(tables[0][g]<=tables[1][g]&&tables[1][g]<=tables[2][g]);
  for(const table of tables)for(let g=1;g<=6;g++)assert.ok(table[g]>=table[g-1]);
 }
});
test("v0.56: fontes raciais favorecidas, normais e elevadas sem multiplicar 2x",()=>{
 const sangue=character("lucker_sangue"),puro=character("lucker_puro"),runa=character("runa_espinhos");
 for(const key of ["vigor","agilidade"])assert.deepEqual(racialCostTable("attr",key,sangue),AT_DISCOUNT);
 assert.deepEqual(racialCostTable("attr","influencia",sangue),AT_ELEVATED);
 assert.deepEqual(racialCostTable("practice","apresentacao",sangue),TRAIN_ELEVATED);
 for(const key of ["inteligencia","destreza"])assert.deepEqual(racialCostTable("attr",key,puro),AT_DISCOUNT);
 assert.deepEqual(racialCostTable("attr","influencia",puro),AT_COST,"Influência é de custo normal para o Puro");
 assert.deepEqual(racialCostTable("attr","forca",puro),AT_ELEVATED);
 assert.deepEqual(racialCostTable("practice","atletismo",puro),TRAIN_ELEVATED);
 for(const key of ["vigor","forca"])assert.deepEqual(racialCostTable("attr",key,runa),AT_DISCOUNT);
 for(const key of ["agilidade","destreza"])assert.deepEqual(racialCostTable("attr",key,runa),AT_ELEVATED);
 assert.deepEqual(racialCostTable("attr","destreza",sangue),AT_COST);
 assert.deepEqual(racialCostTable("practice","atletismo",sangue),TRAIN_COST);
 assert.deepEqual(racialCostTable("know","medicina",runa),TRAIN_COST);
 assert.deepEqual(racialCostTable("attr","forca",character("humano")),AT_COST);
});
test("v0.79: 15 XP no nível 1, 260 XP no nível 20; níveis 2-20 preservados",()=>{
 const reference=source.match(/const XP_LEVEL_REFERENCE=\[([^\]]+)\]/);
 assert.ok(reference);
 const xp=reference[1].split(",").map(Number);
 assert.equal(xp.length,21);
 assert.equal(xp[1],15);
 assert.equal(xp[2],28);
 assert.equal(xp[2]-xp[1],13); // nível 2 permanece em 28; a diferença acompanha o novo início de 15
 assert.equal(xp[20],260);
 assert.equal(xp[20]-xp[1],245);
 assert.match(source,/const CREATE_BUDGET=\{attr:15,training:15,skills:15,total:15\}/);
 assert.ok(xp.every((n,i)=>i===0||n>xp[i-1]));
 assert.match(source,/return XP_LEVEL_REFERENCE\[20\]-initialXP\(s\)/);
 assert.match(source,/state\.xpEarned\+amount>maxEarnedXP\(\)/);
 assert.match(source,/s\.xpEarned=clamp\(Math\.floor\(v\.xpEarned\?\?v\.xp\?\?0\),0,1000000\)/);
});
test("perícias raciais não são lançadas no ledger de XP como compras",()=>{
 const sourceLists=source.slice(source.indexOf("const A="),source.indexOf("const GROUPS="));
 const accounting=source.slice(source.indexOf("function rawCreationCosts("),source.indexOf("function unusedInitialXP("));
 assert.ok(sourceLists.includes("const P=")&&accounting.includes("racialCostTable"));
 const SKILLS=[
  ["sangue","Perícia em Elemento Sangue","",2],
  ["criar-item-foco-magia","Criar Item de Foco e Magia","",1],
  ["pugilismo","Pugilismo","",1],
  ["disciplina-avancada","Disciplina Avançada","",1],
  ["vento","Perícia em Elemento Ar","",1],
  ["trevas","Perícia em Elemento Trevas","",3]
 ];
 const calculate=new Function("racialCostTable","SKILLS","skillXpCost",sourceLists+"\n"+accounting+"\nreturn rawCreationCosts;")(racialCostTable,SKILLS,skillXpCost);
 const sangue=calculate(character("lucker_sangue",{
  attributes:{influencia:1,vigor:1},
  practices:{apresentacao:1}
 }));
 assert.equal(sangue.attr,2); // Influência elevada 2 + Vigor favorecido G1 grátis
 assert.equal(sangue.training,3); // Apresentação na faixa elevada (não 2x)
 assert.equal(sangue.skills,0); // Perícia de Sangue gratuita
 for(const [grade,spent] of [[0,0],[1,2],[2,4]]){
  const sheet=calculate(character("lucker_sangue",{practices:{artesao:grade}}));
  assert.equal(sheet.training,spent,"Artesão G"+grade+" é custo acumulado: sem cobrança duplicada");
 }
 const pure=calculate(character("lucker_puro",{
  attributes:{inteligencia:1,destreza:1},practices:{armas_conjuracao:1,artesao:1},
  skills:["criar-item-foco-magia"]
 }));
 assert.equal(pure.training,4,"Pré-requisitos de Foco permanecem pagos");
 assert.equal(pure.skills,1,"Domínio Mágico tem custo comum de 1 XP");
 const rune=calculate(character("runa_espinhos",{runeElements:["fogo","agua"]}));
 assert.equal(rune.skills,0); // Foco, Pugilismo, Explosão Rúnica e primeiro elemento são grátis
 const bought=calculate(character("humano",{skills:["pugilismo"]}));
 assert.equal(bought.skills,1);
 const build=calculate(character("humano",{
  attributes:{inteligencia:2},practices:{armas_conjuracao:2,artesao:1},
  skills:["criar-item-foco-magia","disciplina-avancada","vento","trevas"]
 }));
 assert.deepEqual(build,{attr:3,training:6,skills:6});
 assert.equal(build.attr+build.training+build.skills,15);
 assert.equal(15-(build.attr+build.training+build.skills),0); // Trevas agora custa 3 XP
});

test("origem é a raça na etapa de identidade e na ficha final, sem seletor duplicado",()=>{
 const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
 const form=source.slice(source.indexOf("function raceForm(){"),source.indexOf("function changeRace(id){"));
 const step=source.slice(source.indexOf("if(stage===0){"),source.indexOf("}else if(stage===1){"));
 assert.match(form,/Origem \/ Raça<select data-race-select/);
 assert.match(form,/function raceBenefitsForm\(\)/);
 assert.match(step,/\["race","Origem \/ Raça","",0\]/);
 assert.match(step,/field==="race"\?raceForm\(\)/);
 assert.match(step,/raceBenefitsForm\(\)/);
 assert.doesNotMatch(step,/\["origin","Origem narrativa"/);
 assert.equal((step.match(/raceForm\(\)/g)||[]).length,1);
 assert.match(html,/<label class="fp-field">Origem \/ Raça<select id="char-race"/);
 assert.doesNotMatch(html,/id="char-origin"|Origem narrativa|Linhagem \/ raça<select/);
 // Manter o dado antigo em JSON apenas para importar fichas históricas sem perda de informação.
 assert.match(source,/origin:"",race:"humano"/);
 assert.match(source,/\["name","concept","origin","virtue","personality","notes"\]/);
});

test("interface inclui seletor, persistência, salvaguardas e marcador manual de Perseverança",()=>{
 const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
 assert.ok(html.includes("race-benefit-panel")&&html.includes('id="char-race"'));
 assert.ok(source.includes("data-race-select")&&source.includes("data-race-element"));
 assert.ok(source.includes("case \"human-reroll-use\"")&&source.includes("case \"human-long-rest\""));
 assert.ok(source.includes("s.perseverancaUsed=!!v.perseverancaUsed"));
 assert.ok(source.includes("if(racialGrants(state).includes(id)){toast(\"Perícia racial não gera reembolso"));
 assert.ok(source.includes("if(!raceChoicesComplete())"));
});

 test("Orçamento de criação: todas as origens 15; teto acumulado 260",()=>{const code=source.slice(source.indexOf("const CREATE_BUDGET="),source.indexOf("// Todas as especializações Avançadas"));const {initialXP,maxEarnedXP}=new Function(code+";return {initialXP,maxEarnedXP};")();for(const race of Object.keys(RACES)){const s=character(race);assert.equal(initialXP(s),15);assert.equal(initialXP(s)+maxEarnedXP(s),260);}});
