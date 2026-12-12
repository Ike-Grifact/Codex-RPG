import assert from "node:assert/strict";
import {test} from "node:test";
import {magicMemory} from "../module/magic-interface.mjs";
import {
 activeElementChoices,activeElements,arcaneShieldWear,concentrationDefense,concentrationPlan,concentrationStealthBonus,
 elementalMemoryCapacity,focusManaState,interruptsConcentration,magicIntelligenceDice,manaState,manifestationsFor,
 planActiveElements,planConjuration,reduceConcentrationIntegrity,spellPlan,
} from "../module/conjuration.mjs";

const manifestation=(element,index)=>({element,id:element+":"+index});
const makeActor=(system={},items=[])=>({
 system:{
  race:"humano",skills:["criar-item-foco-magia"],
  attributes:{inteligencia:2,destreza:2,influencia:1,vigor:1},
  practices:{armas_conjuracao:1},...system,
 },
 items:new Map(items.map(item=>[item.id,item])),
});
const focus=(id,element,category="medio",focusCharges=null)=>({
 id,name:id,system:{kind:"focus",element,category,focusCharges},
});
const master=()=>makeActor({
 skills:["criar-item-foco-magia","improviso","mestre","magus","fogo","agua","vento","terra","trevas"],
 attributes:{inteligencia:6,destreza:6,influencia:6,vigor:6},
 practices:{armas_conjuracao:6,artesao:6},
});

test("o catálogo de 12/12 inclui todas as 39 manifestações e os efeitos com o nível oficial",()=>{
 const elements=["psiquico","fogo","agua","vento","terra","sagrado","veneno","sangue","trevas"];
 assert.equal(elements.flatMap(manifestationsFor).length,39);
 assert.deepEqual(manifestationsFor("psiquico").map(({level,name})=>[level,name]),[[1,"Pulso Psíquico"],[2,"Mentalismo"],[2,"Ilusão"]]);
 assert.equal(manifestationsFor("fogo").at(-1).name,"Derreter");
 assert.match(manifestationsFor("trevas")[0].effect,/−1A/);
 assert.equal(manifestationsFor("trevas")[1].name,"Assombrar");
 assert.deepEqual(manifestationsFor("constructor"),[]);
});

test("Domínio Mágico habilita Psique à parte e limita elementos ativos à capacidade atual",()=>{
 const actor=makeActor({skills:["criar-item-foco-magia","fogo","agua"]});
 assert.equal(elementalMemoryCapacity(actor.system),1);
 assert.deepEqual(activeElements(actor.system).map(([id])=>id),["psiquico","fogo"]);
 assert.deepEqual(activeElementChoices(actor.system).map(({id,active,base})=>({id,active,base})),[
  {id:"psiquico",active:true,base:true},{id:"fogo",active:true,base:false},{id:"agua",active:false,base:false},
 ]);
 assert.deepEqual(planActiveElements(actor.system,["agua","agua"]),["agua"]);
 assert.throws(()=>planActiveElements(actor.system,["fogo","agua"]),/Capacidade/);
 assert.throws(()=>planActiveElements(actor.system,["psiquico"]),/requisitos/);
 actor.system.memorizedElements=[];
 assert.deepEqual(activeElements(actor.system).map(([id])=>id),["psiquico"]);
 actor.system.practices.armas_conjuracao=0;
 assert.deepEqual(activeElements(actor.system),[]);
});

test("Pulso usa Inteligência e Mentalismo e Ilusão usam Influência com investimento integral de Psique",()=>{
 const actor=makeActor({race:"lucker_puro"});
 const pulse=spellPlan(actor,{magicComponents:[manifestation("psiquico",0)]});
 assert.equal(pulse.castingAttribute,"inteligencia");
 assert.deepEqual(pulse.castingDice,[6,6,6]);
 assert.equal(pulse.spent,1);
 for(const index of [1,2]){
  const plan=spellPlan(actor,{magicComponents:[manifestation("psiquico",index)]});
  assert.equal(plan.castingAttribute,"influencia");
  assert.equal(plan.spent,2);
  assert.equal(plan.elevation,2);
  assert.equal(plan.natural,1);
  assert.equal(plan.totalTurns,1);
  assert.deepEqual(plan.castingDice,[6,6,6]);
 }
 const duplicate=planConjuration(actor,{magicComponents:[manifestation("psiquico",0),manifestation("psiquico",0)]});
 assert.deepEqual(duplicate.errors,[]);
 assert.equal(duplicate.level,2);assert.equal(duplicate.spent,2);assert.equal(duplicate.elevation,2);
 const human=makeActor();
 assert.match(planConjuration(human,{magicComponents:[manifestation("psiquico",0),manifestation("psiquico",0)]}).errors.join(" "),/Mana Primordial insuficiente/);
 for(const index of [1,2])assert.match(planConjuration(actor,{magicComponents:[manifestation("psiquico",index),manifestation("psiquico",index)]}).errors.join(" "),/uma vez/);
});

test("Magus respeita Inteligência e 4 elementos, com d20 extraordinário só da fonte elevada",()=>{
 const actor=master();
 assert.equal(elementalMemoryCapacity(actor.system),4);
 const plan=spellPlan(actor,{magicComponents:[
  manifestation("fogo",2),manifestation("agua",0),manifestation("terra",6),manifestation("vento",0),
 ]});
 assert.equal(plan.level,6);
 assert.equal(plan.primaryElement,"fogo");
 assert.equal(plan.courage,1);
 assert.deepEqual(plan.castingDice,[12,12,20]);
 assert.deepEqual(magicIntelligenceDice(6,1),[10,10,12]);
 assert.deepEqual(magicIntelligenceDice(6,3),[12,12,12]);
 assert.deepEqual(magicIntelligenceDice(6,5),[12,12,20]);
 assert.deepEqual(magicIntelligenceDice(6,7),[12,20,20]);
 assert.deepEqual(magicIntelligenceDice(6,7,false,{npc:true}),[10,10,10]);
 assert.throws(()=>spellPlan(actor,{magicComponents:[...plan.components,manifestation("fogo",0)]}),/Inteligência permanente/);
});

test("predominância, primordial, rarefação e oposição mantêm efeitos independentes",()=>{
 const actor=makeActor({attributes:{inteligencia:3,destreza:2,influencia:1,vigor:1},skills:["criar-item-foco-magia","fogo"]});
 const input={magicComponents:[manifestation("fogo",2)]};
 const base=spellPlan(actor,input);
 assert.equal(base.turns,2);
 const predominance=spellPlan(actor,{...input,sceneMagicConditions:{fogo:{roll:"predominance"}}});
 assert.equal(predominance.turns,2);
 assert.equal(predominance.magicAnticipateBonus,1);
 const primordial=spellPlan(actor,{...input,sceneMagicConditions:{fogo:{time:"primordial"}}});
 assert.equal(primordial.turns,1);
 assert.equal(primordial.magicAnticipateBonus,0);
 const rarefied=spellPlan(actor,{...input,sceneMagicConditions:{fogo:{roll:"adverse",time:"rarefied"}}});
 assert.equal(rarefied.turns,3);
 assert.equal(rarefied.environmentalPenalty,1);
 const propelled=spellPlan(actor,{...input,magicPrimordial:1,sceneMagicConditions:{fogo:{time:"primordial",roll:"predominance"}}});
 assert.equal(propelled.turns,0);
 assert.equal(propelled.magicAnticipateBonus,1);
});

test("elemento ausente exige acesso pelo foco, conversão ou Mana Primordial e falha sem recursos",()=>{
 const rod=focus("Foco", "Fogo");
 const actor=makeActor({skills:["criar-item-foco-magia","fogo"],manaSpent:1},[rod]);
 const input={magicComponents:[manifestation("fogo",0)],sceneMagicConditions:{fogo:{present:false}}};
 assert.throws(()=>spellPlan(actor,input),/Mana Primordial insuficiente/);
 const withFocus=spellPlan(actor,{...input,magicFocusUse:{[rod.id]:0}});
 assert.equal(withFocus.base,0);
 assert.equal(withFocus.focusSpent,0);
 actor.system.manaSpent=0;
 const converted=spellPlan(actor,{...input,magicConversion:{fogo:1}});
 assert.equal(converted.base,0);
 assert.equal(converted.conversion,1);
 assert.equal(converted.spent,1);
});

test("foco separa aceleração de sustentação e recuperação poupa o saldo comprometido",()=>{
 const rod=focus("Foco", "Fogo");
 const actor=makeActor({attributes:{inteligencia:3,destreza:2,influencia:1,vigor:1},skills:["criar-item-foco-magia","fogo"]},[rod]);
 const input={
  magicComponents:[manifestation("fogo",2)],magicFocusUse:{[rod.id]:2},
  magicFocusAcceleration:{[rod.id]:1},magicConcentrate:true,
 };
 const plan=spellPlan(actor,input);
 assert.equal(plan.turns,1);
 assert.equal(plan.focusSpent,2);
 assert.equal(plan.heldFoci[0].amount,1);
 const held=concentrationPlan(plan,{success:true,e:2,p:3,reached:4},"r");
 assert.equal(held.force,3);
 actor.system.concentrations=[held];
 rod.system.focusCharges=0;
 assert.deepEqual(focusManaState(actor,rod),{max:2,available:0,held:1,recoverable:1});
 assert.throws(()=>spellPlan(actor,input),/concentração anterior/);
 assert.equal(concentrationPlan(plan,{success:false,e:0,p:0,reached:0},"f"),null);

 const caster=makeActor({race:"lucker_puro",manaSpent:2,concentrations:[{primordial:1}]});
 assert.deepEqual(manaState(caster.system),{max:2,available:0,held:1,recoverable:1});
 caster.system.concentrations=[];
 assert.deepEqual(manaState(caster.system),{max:2,available:0,held:0,recoverable:2});
});

test("Escudo Arcano preserva a reserva e a integridade simbólica sem reaplicar o Temor ímpar",()=>{
 const actor=makeActor({race:"lucker_puro",skills:["criar-item-foco-magia","escudo-arcano"]});
 const magic=spellPlan(actor,{magicComposer:true,magicShield:true,magicShieldElement:"psiquico"});
 assert.equal(magic.elevation,0);
 assert.equal(magic.mana,2);
 assert.equal(magic.heldPrimordial,2);
 assert.equal(magic.courage,1);
 const record=concentrationPlan(magic,{comparisonPending:true,E:2,P:3,reached:4},"shield");
 assert.equal(record.integrity,3);
 assert.equal(record.integrityMax,3);
 assert.equal(record.physicalShield,true);
 assert.equal(record.preparationTurns,0);
});

test("Ocultação reage somente depois da efetivação e converte no máximo um Êxito",()=>{
 const actor=makeActor({concentrations:[{componentIds:["trevas:0"],state:"preparing"}]});
 assert.deepEqual(concentrationDefense(actor.system,{e:3,p:1}),{e:3,p:1,converted:0});
 assert.equal(concentrationStealthBonus(actor.system),0);
 actor.system.concentrations[0].state="active";
 assert.deepEqual(concentrationDefense(actor.system,{e:3,p:1}),{e:2,p:2,converted:1});
 assert.deepEqual(concentrationDefense(actor.system,{e:0,p:1}),{e:0,p:1,converted:0});
 assert.equal(concentrationStealthBonus(actor.system),1);
});

test("Escudo de Psique absorve dano físico externo e conserva a integridade máxima até se desfazer",()=>{
 const record={id:"barreira",state:"active",skill:"escudo-arcano",elements:["psiquico"],force:3,integrity:3,integrityMax:3};
 const system={concentrations:[record]};
 assert.equal(arcaneShieldWear(system,2,{physical:true,inside:true}).absorbed,0);
 assert.equal(arcaneShieldWear(system,2,{physical:false}).absorbed,0);
 assert.equal(arcaneShieldWear({concentrations:[{...record,elements:["trevas"]}]},2,{physical:true}).absorbed,0);
 const wear=arcaneShieldWear(system,2,{physical:true});
 assert.equal(wear.absorbed,2);
 assert.equal(wear.concentrations[0].integrity,1);
 assert.equal(wear.concentrations[0].integrityMax,3);
 assert.equal(record.integrity,3);
 assert.deepEqual(reduceConcentrationIntegrity(wear,"barreira"),[]);
 assert.equal(interruptsConcentration(record,{damage:3}),false);
 assert.equal(interruptsConcentration(record,{damage:4}),true);
 assert.equal(interruptsConcentration(record,{life:1}),true);
});

test("a consulta de Hemomancia abre o verbete de Elemento Sangue",()=>{
 const system=makeActor({skills:["sangue"]}).system;
 const protocol=magicMemory(system).protocols.find(row=>row.label==="Hemomancia");
 assert.equal(protocol?.id,"sangue");
});

test("invocação usa E-T residual, distinta do escudo, e zero não sustenta criatura",()=>{
 const magic={concentrate:true,invocation:true,elements:["fogo"],components:[],heldFoci:[],heldPrimordial:1,turns:1};
 const row=concentrationPlan(magic,{success:true,e:4,p:2,reached:6},"inv");
 assert.equal(row.integrity,2);assert.equal(row.integrityMax,2);assert.equal(row.force,5);
 assert.equal(reduceConcentrationIntegrity({concentrations:[row]},"inv",1)[0].integrity,1);
 assert.deepEqual(reduceConcentrationIntegrity({concentrations:[row]},"inv",2),[]);
 assert.equal(concentrationPlan(magic,{success:true,e:2,p:2,reached:4},"zero"),null);
});

 test("Inteligência G2 limita composição a Nv. 2 mesmo com Destreza G6 e elevação",()=>{const actor=makeActor({race:"lucker_puro",attributes:{inteligencia:2,destreza:6,influencia:1,vigor:1},skills:["criar-item-foco-magia","fogo"]});const plan=planConjuration(actor,{magicComponents:[manifestation("fogo",1)]});assert.equal(plan.maxLevel,2);assert.deepEqual(plan.castingDice,[6,6,10]);assert.throws(()=>spellPlan(actor,{magicComponents:[manifestation("fogo",2)]}),/Inteligência permanente/);});
 test("Transformação Elemental é sustentada, sem Integridade, com saldo E-T positivo",()=>{const actor=makeActor({skills:["criar-item-foco-magia","fogo","transformacao-elemental"]});const plan=spellPlan(actor,{magicComposer:true,magicTransformation:true,magicTransformationElement:"fogo",magicConcentrationMana:1,magicComponents:[manifestation("fogo",0)]});assert.equal(plan.courage,1);assert.equal(plan.heldPrimordial,1);assert.equal(plan.transformation,true);const row=concentrationPlan(plan,{success:true,e:3,p:1,reached:4},"forma");assert.equal(row.skill,"transformacao-elemental");assert.equal(row.duration,2);assert.equal(row.integrity,null);assert.equal(concentrationPlan(plan,{success:true,e:2,p:2,reached:4},"zero"),null);});
