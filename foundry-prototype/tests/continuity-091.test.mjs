import test from "node:test";
import assert from "node:assert/strict";
import {catalogArmorMigration} from "../module/equipment-migration.mjs";
import {G1_CATALOG} from "../module/catalog.mjs";
import {buildPool, resolveRoll, hasSmallCompanion, lifeMax, healthByLife} from "../module/rules.mjs";
import {spellPlan} from "../module/conjuration.mjs";
import {spendActionResource, healthCost} from "../module/combat-resources.mjs";
import {planAttackImpact} from "../module/attack-impact.mjs";
import {defenseDE} from "../module/equipment-logic.mjs";

const selection={base:{group:"practice",key:"armas_conjuracao"},second:{group:"attribute",key:"forca"}};
const system={level:1,attributes:{forca:1,agilidade:1,destreza:1,vigor:1},skills:["fogo","agua","criar-item-foco-magia","armas-leves"],practices:{armas_conjuracao:1},life:{value:5},courage:10,pavorLocal:4};
const item=(name,overrides={})=>{
 const {name:label,...data}=G1_CATALOG.find(row=>row.name===name);
 return {id:label,name:label,type:"equipment",system:{...data,...overrides},toObject(){return {_id:this.id,system:structuredClone(this.system)};}};
};

test("a revisão v0.90 migra os dois históricos, preserva dano e distingue escudos, G2 e peças próprias",()=>{
 const old=[["Roupas Simples",3,2],["Armadura Leve",7,4,10],["Armadura Média",12,8,15],["Armadura Pesada",17,12,20]];
 for(const [name,previous,max,older] of old){
  for(const prior of [previous,older].filter(Boolean)){
   const standard=item(name,{integrity:{max:prior,value:prior-1}});
   const changed=catalogArmorMigration(standard);
   assert.deepEqual(changed,{value:max-1,max});
   assert.equal(catalogArmorMigration(item(name,{integrity:changed})),undefined);
   assert.equal(catalogArmorMigration(item(name,{...standard.system,grade:2})),undefined);
   assert.equal(catalogArmorMigration(item(name,{...standard.system,description:"Peça da campanha"})),undefined);
  }
 }
 assert.equal(catalogArmorMigration(item("Escudo Pesado",{integrity:{max:20,value:19}})),undefined);
});

test("o nível da magia usa a pilha inteira de Inteligência elevada sem adicionar dados mágicos legados",()=>{
 const caster={system:{...system,attributes:{inteligencia:2}},items:new Map()};
 const magic=spellPlan(caster,{magicComponents:[{element:"fogo",level:3}],magicMana:1,magicEnvironment:true});
 assert.deepEqual([magic.turns,magic.raisedIntelligence],[1,4]);
 const plan=buildPool(caster.system,{...selection,second:{group:"attribute",key:"inteligencia"}},
  {mode:"conjuracao",actionType:"spell",magicIntelligence:magic.raisedIntelligence,equipmentDie:6});
 assert.equal(plan.ok,true);
 assert.deepEqual(plan.pool.filter(die=>die.group==="attribute").map(die=>die.sides),[6,6,10]);
 assert.equal(plan.pool.some(die=>["equipment","magic"].includes(die.group)),false);
});

test("Fulminante eleva um dado de arma e dobra d12 sem acumular com Perfurante",()=>{
 for(const [equipmentDie,expected] of [[6,[10]],[10,[12]],[12,[12,12]]]){
  const plan=buildPool(system,selection,{equipmentDie,fulminante:"golpe-fulminante"});
  assert.deepEqual(plan.pool.filter(die=>die.group==="equipment").map(die=>die.sides),expected);
 }
 const dice=[{id:"e",sides:10,face:9},{id:"p",sides:4,face:3}];
 const result=resolveRoll(dice,["e","p"],{de:0,fulminante:true,fullPavorDamage:true});
 assert.equal(result.damage,result.e+result.p);
});

test("DE e recursos seguem o tipo de Actor e o teto por rolagem",()=>{
 const shield=item("Escudo Leve",{equipped:true});
 const armor=item("Roupas Simples",{equipped:true});
 const actor={type:"character",system:{...system,skills:[...system.skills,"maestria-escudos"]},items:[shield,armor],
  getFlag:()=>({key:"c:2",amount:4})};
 assert.equal(defenseDE(actor),3);
 actor.system.attributes={...system.attributes,destreza:2,vigor:2};actor.system.knowledges={protecao:1};
 assert.equal(defenseDE(actor),4);
 const round={id:"c",round:2,started:true};
 assert.equal(spendActionResource(actor,1,round)["flags.codex-rpg-foundry.courageSpent"].amount,5);
 assert.equal(spendActionResource(actor,2,round)["system.courage"],8);
  assert.throws(()=>spendActionResource(actor,6,round),/rolagem/);
 assert.equal(spendActionResource(actor,2,{...round,round:3})["system.courage"],8);
 assert.deepEqual(spendActionResource({...actor,type:"humanoid"},2,round),{"system.pavorLocal":2});
 assert.equal(healthCost({...actor,type:"creature",system:{...actor.system,monsterRules:true}},healthByLife(actor.system,2)),0);
});

test("o patamar exige acerto sem armadura; transbordo e crítico permanecem na mesa",()=>{
 const armor=item("Armadura Leve",{equipped:true,integrity:{max:5,value:2}});
 const target={type:"character",system,items:[]};
 const attack={mode:"armas",damage:4,reached:5,pavor:0};
 assert.equal(planAttackImpact(target,attack).changes["system.life.value"],3);
 assert.equal(planAttackImpact(target,{...attack,reached:4}).receipt.manual,4);
 assert.equal(planAttackImpact(target,{...attack,critical:2}).receipt.life,0);
 const protectedHit=planAttackImpact({...target,items:[armor]},attack);
 assert.equal(protectedHit.receipt.integrity,2);
 assert.equal(protectedHit.receipt.life,0);
 assert.equal(protectedHit.receipt.manual,2);
});

test("companheiro presente eleva o máximo e o veneno exige Sangramento anterior",()=>{
 const domador={...system,skills:[...system.skills,"domar-criatura-pequena"],companion:{name:"Ira",species:"serpente",present:true}};
 assert.equal(hasSmallCompanion(domador),true);assert.equal(lifeMax(domador),lifeMax(system)+1);
 assert.equal(lifeMax({...domador,skills:[]}),lifeMax(system));
 const hit={mode:"armas",reached:4,damage:3,pavor:0,veneno:true,sangramento:true};
 const target={type:"humanoid",system:{...system,status:{}},items:[]};
 assert.equal(planAttackImpact(target,hit).receipt.envenenado,false);
 assert.equal(planAttackImpact({...target,system:{...target.system,status:{sangramento:true}}},hit).receipt.envenenado,true);
});
