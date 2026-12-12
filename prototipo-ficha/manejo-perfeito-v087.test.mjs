import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const dir=dirname(fileURLToPath(import.meta.url));
const load=path=>readFileSync(join(dir,path),"utf8");
const app=load("app.js");
const book=load("../docs/livro-do-jogador.md");
const srd=load("../docs/srd-continuidade-v0.87.md");
const srdNew=load("../docs/srd-continuidade-v0.97.md");
const graph=load("gene-graph.js");
const index=load("../pericias/index.html");
const manejo=load("../pericias/manejo-perfeito-armas-corpo-a-corpo.html");
const legacyPage=load("../pericias/maestria-arma-certa.html");
function part(start,end) {
 const a=app.indexOf(start),b=app.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,"Trecho do criador não encontrado: "+start);
 return app.slice(a,b);
}

const definition=part("const MELEE_MASTERY_IDS=","const SKILLS=[");
const reqFactory=new Function("state","owned",
 definition+'const ADVANCED_SOURCE_DEFS=[];const SOURCE_PROPS={};const racialOrigin=s=>s.race;'+
 'const racialGrants=()=>[];const ownsSkill=id=>owned.includes(id);'+
 part("function skillReq(","function dependentsValid(")+"return skillReq;");
function requirement(skills,destreza=2,disciplina=3){
 const state={race:"humano",attributes:{destreza},practices:{armas_conjuracao:disciplina},knowledges:{}};
 return reqFactory(state,skills)("manejo-perfeito",state);
}
const extract=name=>{const start=app.indexOf("function "+name+"("),end=app.indexOf("\n}",start);assert.ok(start>=0&&end>start);return app.slice(start,end+2)};
const evaluate=new Function("ownsSkill","skillReq","equipmentWeight",app.match(/const SITUATIONS=\{[^\n]+\};/)[0]+"\n"+extract("projectileFamily")+"\n"+extract("affinity")+"\n"+extract("fixedRollModifiers")+"\nreturn fixedRollModifiers;");
function scenario({hasSkill=true,itemKind="arma",equipped=true,attackWeight="leve",targetWeight="medio",condition="normal",mode="armas",weightEnabled=true,firearm=false,properties=[]}={}){
 const modifiers=evaluate(id=>hasSkill&&["manejo-perfeito","armas-leves","armas-medias","armas-pesadas"].includes(id),()=>null,it=>it.category);
 const result=modifiers({mode,base:{group:"practice",key:"armas_conjuracao"},opts:{situation:condition,attackWeight,targetWeight,weightEnabled}}, {a:0,p:0}, {name:"Espada",type:itemKind,equipped,category:attackWeight,firearm,properties},properties);
 return {...result,eBase:2+result.fixedE,aPool:1+result.fixedA};
}

test("Manejo Perfeito é uma compra única de 1 XP, com especialização e Perícia de peso",()=>{
 const trained=["disciplina-avancada","armas-leves","maestria-cajados"];
 assert.match(requirement(["disciplina-avancada"],2),/Perícia em Armas/);
 assert.match(requirement(["disciplina-avancada","armas-leves"],2),/Especialização/);
 assert.equal(requirement(trained),null);
 assert.match(requirement(trained,2,2),/Disciplina Avançada/);
 assert.match(requirement(trained,1),/Destreza 2/);
 assert.match(manejo,/<h1>Manejo Perfeito<\/h1>/);
 assert.match(manejo,/Custo de aquisição<\/dt><dd>1 XP/);
 assert.match(manejo,/uma Perícia em Armas Leves, Médias ou Pesadas \+ uma Especialização/);
});

test("O confronto favorável substitui +1A por +1E somente com Manejo Perfeito e arma válida",()=>{
 const base=scenario({hasSkill:false}),buff=scenario();
 assert.deepEqual({E:base.eBase,A:base.aPool},{E:2,A:2});
 assert.deepEqual({E:buff.eBase,A:buff.aPool},{E:3,A:1});
 assert.equal(buff.manejoPerfeitoActive,true);
 assert.equal(buff.manejoPerfeitoGolpeCerto,false);
 for(const ctx of [
  {targetWeight:"leve"},{weightEnabled:false},{itemKind:"foco"},
  {equipped:false},{mode:"conjuracao"},{firearm:true},{properties:["À Distância"]}
 ])assert.equal(scenario(ctx).manejoPerfeitoActive,false,JSON.stringify(ctx));
});

test("Golpe Certo aplica +2E totais quando Manejo eleva Vantagem Absoluta preexistente",()=>{
 const result=scenario({condition:"absoluta"});
 assert.equal(result.manejoPerfeitoActive,true);
 assert.equal(result.manejoPerfeitoGolpeCerto,true);
 assert.deepEqual({E:result.eBase,A:result.aPool},{E:4,A:1});
 assert.match(app,/golpeCertoTriggered:!!s\.manejoPerfeitoGolpeCerto/);
 assert.match(app,/Vantagem Extrema aplicado \(\+2E no total\)/);
 assert.match(srd,/PENDENTE:[^\n]*Golpe Certo/,"SRD histórico v0.87 permanece intacto");
 assert.match(srdNew,/Golpe Certo[\s\S]*\+2E/,"Nova regra v0.97 é DEFINIDA");
});

test("Armas Leves remove só a Desvantagem natural contra Pesadas",()=>{
 const noSkill=scenario({hasSkill:false,targetWeight:"pesado"});
 const trained=scenario({targetWeight:"pesado"});
 assert.equal(noSkill.lightWeightIgnored,false);
 assert.equal(noSkill.aPool,0,"−1A natural sem Perícia");
 assert.equal(trained.lightWeightIgnored,true);
 assert.equal(trained.aPool,1,"Perícia remove −1A natural, sem criar +1A");
 assert.equal(scenario({targetWeight:"medio"}).lightWeightIgnored,false);
 assert.equal(scenario({targetWeight:"pesado",weightEnabled:false}).lightWeightIgnored,false);
 assert.equal(scenario({targetWeight:"pesado",itemKind:"foco"}).lightWeightIgnored,false);
});
test("Armas Médias ignoram −1A apenas ao atacar Média com Perícia de mesma categoria",()=>{
 const unqualified=scenario({hasSkill:false,attackWeight:"medio",targetWeight:"medio"});
 const qualified=scenario({attackWeight:"medio",targetWeight:"medio"});
 assert.equal(unqualified.mediumWeightIgnored,false);
 assert.equal(unqualified.aPool,0);
 assert.equal(qualified.mediumWeightIgnored,true);
 assert.equal(qualified.aPool,1);
 assert.equal(scenario({attackWeight:"medio",targetWeight:"leve"}).mediumWeightIgnored,false);
 assert.equal(scenario({attackWeight:"medio",targetWeight:"medio",weightEnabled:false}).mediumWeightIgnored,false);
});
test("Armas Pesadas ignoram −1A apenas contra Leve/Muito Leve",()=>{
 const unqualified=scenario({hasSkill:false,attackWeight:"pesado",targetWeight:"leve"});
 const qualified=scenario({attackWeight:"pesado",targetWeight:"leve"});
 assert.equal(unqualified.heavyWeightIgnored,false);
 assert.equal(unqualified.aPool,0);
 assert.equal(qualified.heavyWeightIgnored,true);
 assert.equal(qualified.aPool,1);
 assert.equal(scenario({attackWeight:"pesado",targetWeight:"pesado"}).heavyWeightIgnored,false);
 assert.equal(scenario({attackWeight:"pesado",targetWeight:"leve",itemKind:"foco"}).heavyWeightIgnored,false);
});
test("Arma Certa não é comprável, não aparece no mapa nem no catálogo, mas seu link histórico funciona",()=>{
 const skillList=part("const SKILLS=[","const CARD_REQUIREMENTS=");
 assert.doesNotMatch(skillList,/\"arma-certa\"/);
 assert.doesNotMatch(graph,/\"arma-certa\"/);
 assert.doesNotMatch(index,/href="maestria-arma-certa\.html"/);
 assert.match(index,/href="manejo-perfeito-armas-corpo-a-corpo\.html"/);
 assert.match(legacyPage,/Perícia independente/);
 assert.match(legacyPage,/href="manejo-perfeito-armas-corpo-a-corpo\.html"/);
 assert.match(srd,/Arma Certa deixa de existir como Perícia independente/);
 assert.match(manejo,/Vantagem Absoluta \(\+1E\)/);
 assert.doesNotMatch(book,/\| \*\*Arma Certa\*\* \|/);
});

test("Fichas antigas arma-certa são migradas para manejo-perfeito sem compras duplicadas",()=>{
 const line=app.split("\n").find(l=>l.trim().startsWith("const rawSkills=Array.isArray(v.skills)"));
 assert.ok(line,"Migração deve ocorrer na normalização de fichas");
 const migrate=new Function("v",line+" return rawSkills;");
 assert.deepEqual(migrate({skills:["arma-certa"]}),["manejo-perfeito"]);
 assert.deepEqual(migrate({skills:["arma-certa","manejo-perfeito"]}),["manejo-perfeito"]);
 assert.deepEqual(migrate({skills:["disciplina-avancada","arma-certa","manejo-perfeito"]}),
  ["disciplina-avancada","manejo-perfeito"]);
 assert.deepEqual(migrate({skills:["manejo-perfeito"]}),["manejo-perfeito"]);
 assert.deepEqual(migrate({skills:[]}),[]);
 assert.match(app,/s\.skills=\[\.\.\.new Set\(rawSkills\.filter/);
 assert.match(srd,/sem dupla cobrança/);
});
