import test from "node:test";
import assert from "node:assert/strict";
import {actorData,importSiteData} from "../module/creation.mjs";
import {advancementPlan,gradeDetails,originChangePlan,planSkillPackage,skillDetails,skillRefundPlan,xpAdjustmentPlan,xpProgression} from "../module/advancement.mjs";
import {xpLedger,buildPool,starterPurchasePlan,lifeMax,healthByLife} from "../module/rules.mjs";
import {allOwnedSkills,gradeXPTable,hasSkill,legacyPureElementUpdate,racialChoicesComplete,raceName} from "../module/races.mjs";

import {heritageCardsMarkup} from "../module/race-heritages.mjs";

test("Lucker de Sangue tem Transfusão Sanguinária gratuita; Elemento Sangue segue a compra",()=>{
 const system=actorData("character",{race:"lucker_sangue",attributes:{vigor:2,inteligencia:1},practices:{armas_conjuracao:1}}).system;
 assert.deepEqual(allOwnedSkills(system),["transfusao-sanguinaria"]);
 assert.equal(system.attributes.agilidade,0);
 assert.equal(gradeDetails(system,"attribute","vigor").refund,2);
 assert.equal(gradeDetails(system,"practice","apresentacao").cost,3);
 assert.equal(planSkillPackage(system,"sangue").status,"potential");
 system.practices.armas_conjuracao=2;
 system.attributes.inteligencia=2;
 assert.deepEqual(advancementPlan(system,{kind:"skill",key:"sangue"})["system.skills"],["sangue"]);
 assert.equal(planSkillPackage(system,"transfusao-sanguinaria").status,"owned");
});

test("Lucker Puro mantém o Domínio Psíquico e o histórico elemental sem reaplicar a concessão",()=>{
 const [actor]=importSiteData({schema:"codex-html-playtest-v1",race:"lucker_puro",pureElement:"fogo",notes:"Notas da mesa.",skills:["veneno"]});
 assert.deepEqual(allOwnedSkills(actor.system),["veneno","dominio-psiquico"]);
 assert.match(actor.system.notes,/Notas da mesa.\nEscolha elemental antiga do Lucker Puro: Fogo/);
 assert.deepEqual(legacyPureElementUpdate(actor.system),{});
 assert.equal(actor.system.pureElement,"");
 assert.equal(racialChoicesComplete(actor.system),true);
 assert.equal(actor.system.attributes.inteligencia,0);
 assert.equal(gradeDetails(actor.system,"attribute","inteligencia").cost,0);
 assert.equal(canChangeOrigin(actor.system),true);
});
function canChangeOrigin(system){
 return originChangePlan(system,{race:"lucker_puro"})["system.race"]==="lucker_puro";
}

test("Runa Espinhos adquire elementos normalmente e recebe a Explosão e duas faixas ampliadas",()=>{
 const system=actorData("character",{race:"runa_espinhos",runeElements:["terra","fogo"]}).system;
 assert.deepEqual(system.runeElements,["terra","fogo"]);
 assert.deepEqual(allOwnedSkills(system),["explosao-runica"]);
 assert.equal(planSkillPackage(system,"terra").status,"potential");
 assert.equal(lifeMax(system),6);
 assert.deepEqual(healthByLife(system,4).bands,[1,1,2,2]);
 assert.equal(racialChoicesComplete({...system,runeElements:[]}),false);
 assert.equal(gradeXPTable(system,"attribute","destreza")[2],4);
});

test("Perícias exclusivas de outras origens permanecem registradas e são bloqueadas",()=>{
 const human=actorData("character",{race:"humano",skills:["transfusao-sanguinaria"]}).system;
 assert.equal(hasSkill(human,"maestria-armas-fogo"),true);
 assert.equal(hasSkill(human,"transfusao-sanguinaria"),false);
 assert.deepEqual(skillRefundPlan(human,"transfusao-sanguinaria").changes["system.skills"],[]);
 assert.match(planSkillPackage(human,"transfusao-sanguinaria").blocker,/Lucker de Sangue/);
});

test("referência de XP aceita o teto e preserva concessões antigas acima do limite",()=>{
 const s=actorData("character",{level:20,xp:244}).system;
 assert.deepEqual(xpProgression(s),{levelReference:260,cap:260,maxAdditional:245});
 assert.equal(xpAdjustmentPlan(s,{delta:1,expectedXP:244}).next,245);
 assert.throws(()=>xpAdjustmentPlan(s,{delta:2,expectedXP:244}),/teto/);
 const legacy={...s,creationBudget:20,xp:250};
 assert.equal(xpLedger(legacy).grant,270);
 assert.equal(xpProgression(legacy).maxAdditional,240);
 assert.equal(xpAdjustmentPlan(legacy,{delta:-1,expectedXP:250}).next,249);
 assert.throws(()=>xpAdjustmentPlan(legacy,{delta:1,expectedXP:250}),/teto/);
 assert.equal(xpAdjustmentPlan({...legacy,monsterRules:true},{delta:20,expectedXP:250}).next,270);
});

test("as quatro heranças do site separam benefícios raciais da tabela de XP",()=>{
 const rows=[
  ["arcano_humano","Aço Arcano","maestria-armas-fogo","inteligencia","atletismo"],
  ["arcano_lucker","Essência Primordial","dominio-psiquico"],
  ["hibrido_humano","Aço Carmesim","maestria-armas-fogo","vigor","apresentacao"],
  ["hibrido_sangue","Essência Sanguinária","transfusao-sanguinaria"]
 ];
 for(const [race,heritage,skill,discount,elevated] of rows){
  const system=actorData("character",{race,skills:["transfusao-sanguinaria","dominio-psiquico","sangue"]}).system;
  assert.equal(system.race,race);
  assert.match(raceName(race),new RegExp(heritage));
  assert.deepEqual(allOwnedSkills(system).sort(),[skill,"sangue"].sort());
  assert.deepEqual(system.skills,["transfusao-sanguinaria","dominio-psiquico","sangue"]);
  assert.deepEqual(system.racialInitialAttributes,[]);
  assert.ok(Object.values(system.attributes).every(grade=>grade===0));
  assert.equal(xpLedger(system).formation,15);
  if(discount){
   assert.equal(gradeDetails(system,"attribute",discount).cost,0);
   assert.equal(gradeDetails(system,"practice",elevated).cost,3);
   const changes=advancementPlan(system,{kind:"grade",group:"attribute",key:discount,delta:1,expectedGrade:0});
   assert.equal(changes["system.attributes."+discount],1);
  }else{
   assert.equal(gradeDetails(system,"attribute","vigor").cost,1);
   assert.equal(gradeDetails(system,"attribute","inteligencia").cost,1);
  }
 }
});

test("Humanoide e Humanoide Monstro preservam a raça em importações e usam suas economias",()=>{
 const raw={race:"arcano_humano",xp:20,attributes:{inteligencia:1,forca:2},practices:{atletismo:1}};
 const humanoid=actorData("humanoid",raw).system;
 const extraordinary=actorData("monsterHumanoid",raw).system;
 assert.equal(humanoid.race,raw.race);
 assert.equal(extraordinary.race,raw.race);
 assert.equal(hasSkill(extraordinary,"maestria-armas-fogo"),true);
 assert.equal(gradeXPTable(humanoid,"attribute","inteligencia")[1],0);
 assert.equal(gradeXPTable(humanoid,"practice","atletismo")[1],3);
 assert.equal(gradeXPTable(extraordinary,"attribute","inteligencia")[1],2);
 assert.equal(gradeXPTable(extraordinary,"practice","atletismo")[1],2);
 assert.equal(xpLedger(extraordinary).spent,12);
 assert.equal(xpLedger(extraordinary).formation,0);
 assert.equal(originChangePlan(extraordinary,{race:"hibrido_sangue"})["system.race"],"hibrido_sangue");
 const [actor]=importSiteData({schema:"codex-conflito-v1",roster:[{...raw,kind:"humanoide-monstro"}]});
 assert.equal(actor.type,"monsterHumanoid");
 assert.equal(actor.system.race,raw.race);
 assert.equal(actor.system.attributes.forca,2);
 assert.equal(originChangePlan({...actor.system,xp:0},{race:"arcano_lucker"})["system.race"],"arcano_lucker");
 const [other]=importSiteData({schema:"codex-html-playtest-v1",...raw},"humanoid");
 assert.equal(other.system.race,raw.race);
});

test("origem mista mantém dados anteriores sem adicionar Graus ou sobrescrever Perícias",()=>{
 const system=actorData("character",{race:"arcano_humano",attributes:{inteligencia:2},skills:["veneno"],
  racialInitialAttributes:["inteligencia"]}).system;
 const changes=originChangePlan(system,{race:"hibrido_humano"});
 assert.deepEqual(changes["system.attributes"],system.attributes);
 assert.ok(!Object.hasOwn(changes,"system.skills"));
 assert.deepEqual(system.skills,["veneno"]);
 assert.deepEqual(system.racialInitialAttributes,["inteligencia"]);
 assert.deepEqual(changes["system.racialInitialAttributes"],[]);
});

test("os cards agrupam as combinações oficiais e preparam o rádio escolhido",()=>{
 const arcano=heritageCardsMarkup("humano_arcano","arcano_lucker","sheet-a");
 assert.match(arcano,/value="arcano_humano" aria-label="Aço Arcano · Racial Humano e evolução Lucker Puro"/);
 assert.match(arcano,/value="arcano_lucker" checked aria-label="Essência Primordial · Racial Lucker Puro e evolução Humano"/);
 const hibrido=heritageCardsMarkup("humano_hibrido","","sheet-b",true);
 assert.match(hibrido,/Aço Carmesim · Racial Humano e evolução Lucker de Sangue/);
 assert.match(hibrido,/Essência Sanguinária · Racial Lucker de Sangue e evolução Humano/);
 assert.match(hibrido,/tabela extraordinária de XP/);
 assert.doesNotMatch(hibrido,/checked/);
});

test("economia extraordinária segue o Criar Conflito em todos os Graus",()=>{
 const expected=[0,2,8,20,38,66,102];
 for(const type of ["creature","monsterHumanoid"]){
  const system=actorData(type,{xp:1000}).system;
  assert.deepEqual(gradeXPTable(system,"attribute","vigor"),expected);
  if(type==="monsterHumanoid"){
   assert.deepEqual(gradeXPTable(system,"practice","atletismo"),expected);
   assert.deepEqual(gradeXPTable(system,"knowledge","medicina"),expected);
  }
 }
});
