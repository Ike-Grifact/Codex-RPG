import test from "node:test";
import assert from "node:assert/strict";
import {actorData,importSiteData} from "../module/creation.mjs";
import {advancementPlan,gradeDetails,originChangePlan,planSkillPackage,skillDetails,skillRefundPlan,xpAdjustmentPlan,xpProgression} from "../module/advancement.mjs";
import {xpLedger,buildPool,starterPurchasePlan,lifeMax,healthByLife} from "../module/rules.mjs";
import {allOwnedSkills,gradeXPTable,hasSkill,legacyPureElementUpdate,racialChoicesComplete} from "../module/races.mjs";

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
