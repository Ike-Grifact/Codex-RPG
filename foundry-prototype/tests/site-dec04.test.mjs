import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {actorData,importSiteData} from "../module/creation.mjs";
import {buildPool,criticalCount,FACES,CRITICAL_FACES,lifeMax,naturalDE,resolveRoll,sourceDice,xpLedger} from "../module/rules.mjs";
import {advancementPlan,planSkillPackage} from "../module/advancement.mjs";
import {purchaseQuote,startingWealth,walletValue} from "../module/equipment-workflow.mjs";
import {firearmPlan} from "../module/equipment-logic.mjs";
import {standardMovement} from "../module/movement.mjs";
import {castingProgress,primordialMana,spellPlan} from "../module/conjuration.mjs";
import {planAttackImpact} from "../module/attack-impact.mjs";

test("todas as faces e os índices críticos coincidem com o Criador",()=>{
 const app=readFileSync(new URL("../../prototipo-ficha/app.js",import.meta.url),"utf8");
 const faces=runInNewContext("JSON.stringify("+app.match(/const FACES=(\{[\s\S]*?\n\});/)[1]+")");
 const crit=runInNewContext("JSON.stringify("+app.match(/const CRITICAL_FACES=Object.freeze\((\{[^\n]+\})\);/)[1]+")");
 assert.deepEqual(FACES,JSON.parse(faces));
 assert.deepEqual(CRITICAL_FACES,JSON.parse(crit));
 const dice=Array.from({length:6},(_,id)=>({id:String(id),sides:10,face:7}));
 const kept=dice.map(die=>die.id);
 assert.equal(criticalCount(dice),4);
 assert.equal(resolveRoll(dice,kept,{de:1,monster:true,threatGrade:6,extraKeep:4,courage:4}).monsterCriticalPavor,2);
 assert.equal(resolveRoll(dice,kept,{de:1,monster:true,threatGrade:6,extraKeep:4,courage:3}).ok,false);
});

test("Selo paga primeiro e mantém a carga física; recursos só saem depois que acabar",()=>{
 const sheet=actorData("character",{attributes:{forca:1}}).system;
 const items=startingWealth();
 const {entry,load}=purchaseQuote(sheet,items,{id:"selo-001",name:"Espada Curta",quantity:4});
 assert.equal(walletValue({items}),25);
 assert.deepEqual([entry.balanceAfter,load.before,load.added,load.spent,load.used],[17,.5,4,0,4.5]);
 assert.equal(standardMovement(sheet,[{type:"equipment",system:{load:9,kind:"weapon",quantity:1}}]),4);
 const data=importSiteData({schema:"codex-html-playtest-v1",trade:{seal:18,resources:{comida:2}}})[0];
 assert.equal(walletValue(data),20);
});

test("conversões de Atributo monstruoso custam 60 XP e alteram apenas dados e derivados previstos",()=>{
 const system=actorData("creature",{attributes:{forca:6,vigor:6,agilidade:6,destreza:5},xp:1000,monsterD20:{vigor:3,agilidade:3}}).system;
 assert.deepEqual(sourceDice("attribute","vigor",system),[20,20,20]);
 assert.equal(lifeMax(system),16);
 assert.equal(naturalDE(system),23);
 const patch=advancementPlan(system,{kind:"monsterD20",key:"destreza",delta:1,expected:0});
 assert.equal(patch["system.monsterD20.destreza"],1);
 const next={...system,monsterD20:{...system.monsterD20,destreza:1}};
 assert.equal(xpLedger(next).spent-xpLedger(system).spent,60);
 assert.throws(()=>advancementPlan(system,{kind:"monsterD20",key:"vigor",delta:1,expected:3}),/não possui d12/);
});

test("Magus conserva seus requisitos e a preparação avança por turnos efetivos",()=>{
 const system=actorData("character",{race:"lucker_puro",attributes:{inteligencia:6,destreza:6,vigor:6},
  practices:{armas_conjuracao:6,artesao:6},xp:1000,skills:["mestre","fogo","terra","sagrado","criar-item-foco-magia"]}).system;
 assert.deepEqual(primordialMana(system),{max:3,available:3});
 assert.equal(planSkillPackage(system,"magus").status,"available");
 system.skills.push("magus");
 const magic=spellPlan({system,items:new Map()},{magicComponents:["fogo","sagrado","psiquico"].map(element=>({element,level:2})),magicMana:3,magicEnvironment:true});
 assert.deepEqual([magic.level,magic.turns,magic.courage,magic.manualDice],[6,2,1,true]);
 assert.equal(castingProgress({...magic,combatId:"combat",round:2,turn:3,turnCount:4},
  {started:true,round:3,turn:1,turns:[0,1,2,3]}),2);
});

test("Muito Pesada absorve metade dos Êxitos, ignora Temor no dano e bloqueia Sangramento",()=>{
 const system=actorData("character",{attributes:{vigor:4}}).system;
 const item={type:"equipment",id:"a",system:{kind:"armor",category:"muito-pesado",grade:1,equipped:true,integrity:{max:17,value:1}},
  toObject(){return {_id:this.id,system:structuredClone(this.system)};}};
 const impact={version:8,mode:"armas",damage:16,successDamage:10,pavor:4,sangramento:true,piercing:true};
 const {receipt,changes}=planAttackImpact({type:"character",system,items:[item]},impact);
 assert.equal(receipt.integrity,1);
 assert.equal(receipt.life,1);
 assert.equal(changes["system.status.sangramento"],undefined);
 assert.equal(item.system.integrity.value,1);
});

test("disparo treinado usa a reserva carregada e substitui somente dados inferiores de Atributo",()=>{
 const system=actorData("character",{race:"humano",level:20,attributes:{forca:2,destreza:4,inteligencia:4},
  knowledges:{engenharia:3},practices:{armas_conjuracao:6},skills:["armas-fogo","armas-fogo-pesadas","disciplina-avancada"]}).system;
 const firearm={name:"Fuzil",system:{kind:"firearm",equipped:true,category:"pesado",die:12,grade:4,ammo:{value:5}}};
 const shot=firearmPlan({system},firearm);
 assert.deepEqual(shot.dice,[20,12,12,12,12]);
 const pool=buildPool(system,{base:{group:"practice",key:"armas_conjuracao"},second:{group:"attribute",key:"destreza"}},
  {mode:"armas",actionType:"attack",firearmDice:shot.dice}).pool;
 assert.equal(pool.length,9);
 assert.equal(pool.filter(die=>die.group==="practice").length,3);
 assert.equal(pool.filter(die=>die.group==="attribute").length,1);
 assert.equal(pool.filter(die=>die.sides===20).length,1);
 assert.throws(()=>firearmPlan({system}, {...firearm,system:{...firearm.system,ammo:{value:0}}}),/Carregue/);
});

test("Vida e DE progressiva usam Graus adquiridos e conversões, sem teto da DE monstruosa",()=>{
 const critter=actorData("creature",{attributes:{agilidade:3,vigor:3,forca:1,destreza:1}}).system;
 assert.equal(naturalDE(critter),5);
 assert.equal(lifeMax(critter),7);
 const changed={...critter,attributes:{...critter.attributes,destreza:6}};
 assert.equal(naturalDE(changed),5);
 assert.equal(lifeMax(changed),7);
 const extreme={...critter,attributes:{agilidade:15,vigor:15,forca:1}};
 assert.equal(naturalDE(extreme),41);
});
