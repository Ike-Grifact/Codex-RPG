import assert from "node:assert/strict";
import test from "node:test";
import {enqueueRoll} from "../module/roll-workflow.mjs";
import {keepForActor, rollResult, alternativesFor, rollNamespace as NS} from "../module/roll-resolution.mjs";

const flag = `flags.${NS}.pendingRoll`;
const user = {id: "player"};
const id = "ABCDEF0123456789";
function fixture(behavior = {}) {
  const messages = new Map();
  const pendingRoll = {
    version: 3, id, selected: ["a"],
    dice: [{id:"a", group:"attribute", key:"forca", sides:6, face:2}],
    options: {step:true, de:1, activationCost:0, combatId:null},
  };
  const actor = {
    uuid:"Actor.test", type:"character",
    system:{level:1, courage:10, pp:0, pavorLocal:0, life:{value:5}},
    pending: pendingRoll, debits:0, items:new Map(),
    testUserPermission: u => u.id === user.id,
    getFlag: () => actor.pending,
    async update(changes, options = {}) {
      assert.notEqual(options.recursive, false, "A atualização deve preservar campos irmãos do Actor");
      if (Object.hasOwn(changes, "system.courage")) {
        actor.system.courage = changes["system.courage"];
        actor.debits++;
      }
      actor.pending = structuredClone(changes[flag]);
    },
    async unsetFlag() {
      if (behavior.failCleanup) throw Error("Desconectado ao limpar");
      actor.pending = null;
    },
  };
  let sends = 0;
  const chat = {
    getSpeaker: () => ({actor: "test"}),
    async create(source, options) {
      assert.equal(options.keepId, true);
      if(!source.whisper)sends++;
      if (behavior.failSend&&!source.whisper) throw Error("Chat indisponível");
      if (behavior.failAudit&&source.whisper) throw Error("Auditoria indisponível");
      assert.ok(!messages.has(source._id));
      messages.set(source._id, {getFlag: (ns,key)=>source.flags[ns]?.[key], source});
      if (behavior.loseAck) throw Error("Resposta perdida");
    },
  };
  const gm={id:"gm",isGM:true,isActiveGM:true};
  let secret="";
  const game={messages, combats:new Map(),user:gm,users:[gm,{id:"other-gm",isGM:true},{id:"player",isGM:false}],settings:{get:()=>secret,set:async(_ns,_key,value)=>{secret=value;}}};
  const send=(action="finish", more={}, who=user)=>enqueueRoll(actor,who,{action,id,...more},{game,chat});
  return {actor, messages, game, send, sends:()=>sends};
}

test("O chat preserva faces e runas de todos os dados e distingue descarte", async()=>{
  const {actor,messages,send}=fixture();
  actor.pending.dice=[
    {id:"a",group:"attribute",key:"forca",sides:6,face:6},
    {id:"b",group:"attribute",key:"vigor",sides:6,face:3}
  ];
  await send();
  const content=messages.get(id).source.content;
  assert.match(content,/codex-chat-dice/);
  assert.match(content,/d6 · Força/);
  assert.match(content,/d6 · Vigor/);
  assert.match(content,/codex-face-symbol-e/);
  assert.match(content,/codex-face-symbol-p/);
  assert.match(content,/Mantido/);
  assert.match(content,/Descartado/);
  assert.match(content,/<details class="codex-chat-rolled"><summary>Dados rolados · 1 de 2 mantidos/);assert.ok(content.includes("<b>6</b>")&&content.includes("<b>3</b>"));
  assert.match(content,/aria-label="Face 6 · máxima"/);
   assert.doesNotMatch(content,/codex-chat-die-face">6<\/strong>/);
   assert.ok(messages.get(id).source.flags[NS].dice[0].face===6,"O motor ainda registra a face numérica");
});
test("duas confirmações concorrentes de um rollId fazem um débito e uma publicação", async () => {
  const {actor,messages,send,sends}=fixture();
  await Promise.all([send(),send()]);
  assert.equal(actor.system.courage,9);
  assert.equal(actor.debits,1);
  assert.equal(messages.size,2);
  assert.equal(messages.get(id).source.author,user.id);
  assert.equal(messages.get(id).getFlag(NS,"rollId"),id);
  assert.equal(sends(),1);
  assert.equal(actor.pending,null);
});

test("falha no chat preserva publicação, retoma ao reconectar e rejeita editar depois do débito", async () => {
  const behavior={failSend:true};
  const {actor,messages,send,sends}=fixture(behavior);
  await assert.rejects(send(), /Chat indisponível/);
  assert.equal(actor.pending.publication.id,id);
  assert.equal(actor.system.courage,9);
  assert.equal(messages.size,1); // auditoria privada já persistida, publicação pública ainda pendente
  await assert.rejects(send("keep",{ids:[]}), /foi confirmada/);
  await assert.rejects(send("discard"), /foi confirmada/);
  behavior.failSend=false;
  await send();
  assert.equal(sends(),2);
  assert.equal(actor.debits,1);
  assert.equal(messages.size,2);
  assert.equal(actor.pending,null);
});

test("resposta perdida e limpeza interrompida não replicam a publicação", async () => {
  const behavior={loseAck:true,failCleanup:true};
  const {actor,messages,send,sends}=fixture(behavior);
  await assert.rejects(send(), /Desconectado ao limpar/);
  behavior.failCleanup=false;
  await send();
  assert.equal(actor.debits,1);
  assert.equal(sends(),1);
  assert.equal(messages.size,2);
});

test("permissão, identificador antigo e dados mantidos são validados na autoridade", async () => {
  const {actor,send}=fixture();
  await assert.rejects(send("finish",{}, {id:"outsider"}), /Sem permissão/);
  await send("finish",{id:"OUTRO"});
  await assert.rejects(send("keep",{ids:["missing"]}), /Seleção de dados inválida/);
  assert.equal(actor.system.courage,10);
  assert.deepEqual(actor.pending.selected,["a"]);
  await send("discard");
  assert.equal(actor.pending,null);
  assert.equal(actor.debits,0);
});

test("retenção por Grau distingue humanoide, monstro extraordinário e criatura legada", () => {
  const actor=(type, threatGrade, rules={})=>({type,system:{level:1,threatGrade,...rules}});
  assert.equal(keepForActor(actor("humanoid",1),1),3);
  assert.equal(keepForActor(actor("humanoid",2),0),3);
  assert.equal(keepForActor(actor("monsterHumanoid",2),1),4);
  assert.equal(keepForActor(actor("creature",2,{monsterRules:true}),2),4);
  assert.equal(keepForActor(actor("animal",6,{animalRules:true}),2),2);
});

import {catalogArmorMigration} from "../module/equipment-migration.mjs";
import {actorData} from "../module/creation.mjs";
import {sourceDice, xpLedger} from "../module/rules.mjs";

test("migração de armadura G1 conserva histórico de dano e ignora peças personalizadas", () => {
  const original = {name:"Armadura Leve", type:"equipment", system:{
    kind:"armor", category:"leve", grade:1, weight:.125, priceVT:5, integrity:{max:10,value:8},
  }};
  assert.deepEqual(catalogArmorMigration(original), {max:4,value:2});
  assert.deepEqual(catalogArmorMigration({...original,system:{...original.system,integrity:{max:7,value:5}}}),{max:4,value:2});
  assert.deepEqual(original.system.integrity, {max:10,value:8});
  for (const changes of [{grade:2}, {kind:"shield"}, {description:"Armadura única"}, {integrity:{max:11,value:8}}]) {
    assert.equal(catalogArmorMigration({...original,system:{...original.system,...changes}}),undefined);
  }
});

test("Humanoide Monstro usa custo elevado, orçamento informado e dados provisórios humanos", () => {
  const {type,system}=actorData("monsterHumanoid",{xp:14,attributes:{forca:1},practices:{atletismo:1}});
  assert.equal(type,"monsterHumanoid");
  assert.equal(xpLedger(system).grant,14);
  assert.equal(xpLedger(system).spent,4);
  assert.deepEqual(sourceDice("attribute","forca",system),[6]);
});

test("Estado de Saúde reserva Coragem também no comparador de dados mantidos",()=>{
 const {actor}=fixture();
 actor.system.courage=1;
 const pending={version:4,dice:[1,2,3].map(n=>({id:String(n),sides:6,face:2})),
  selected:["1","2","3"],options:{extraKeep:1,de:1,health:{id:"incapacitado",e:-1,a:0,p:1,coragem:1}}};
 assert.equal(rollResult(actor,pending).ok,false);
 assert.equal(alternativesFor(actor,pending).some(result=>result.ids.length===3),false);
 pending.selected.pop();
 assert.equal(rollResult(actor,pending).ok,true);
});

test('retenção explícita precede resolução sem débito ou nova rolagem',async()=>{const {actor,send,messages}=fixture();actor.pending.keepConfirmed=false;const dice=structuredClone(actor.pending.dice);await assert.rejects(send('finish'),/Confirme/);await assert.rejects(send('option',{key:'cancelP',value:0}),/Confirme/);await send('confirmKept');assert.equal(actor.pending.keepConfirmed,true);await assert.rejects(send('keep',{ids:[]}),/Volte aos dados/);await send('option',{key:'convertPairs',value:1});await send('editKept');assert.equal(actor.pending.keepConfirmed,false);assert.equal(actor.pending.options.convertPairs,0);assert.deepEqual(actor.pending.dice,dice);assert.equal(actor.debits,0);assert.equal(messages.size,0);await send('confirmKept');await send('finish');assert.equal(actor.debits,1);assert.equal(messages.size,2);});


test("Autoridade do Foundry: distribuição concorrente de A e reserva para aliado",async()=>{
 const {actor,send,game,messages}=fixture();
 actor.pending.keepConfirmed=false;
 actor.pending.dice=[{id:"a",group:"attribute",key:"forca",sides:10,face:9},{id:"b",group:"attribute",key:"vigor",sides:10,face:9}];
 actor.pending.selected=["a","b"];
 actor.pending.options={de:1,step:false,combatId:"c",cancelP:0,convertPairs:0};
 game.combats.set("c",{started:true,round:1,combatants:new Map([["ally",{id:"ally",actor:{uuid:"Actor.ally"},name:"Aliado"}]])});
 const faces=structuredClone(actor.pending.dice);
 await assert.rejects(send("symbolStep",{key:"cancelP",delta:1}),/Confirme/);
 await send("confirmKept");
 await send("symbolStep",{key:"cancelP",delta:1});
 assert.equal(actor.pending.options.cancelP,1);
 await assert.rejects(send("symbolStep",{key:"convertPairs",delta:1}),/indisponível/);
 await send("option",{key:"passAllyId",value:"ally"});
 await assert.rejects(send("symbolStep",{key:"cancelP",delta:1}),/indisponível/);
 await send("option",{key:"passAllyId",value:""});
 await send("symbolStep",{key:"cancelP",delta:-1});
 await send("symbolStep",{key:"convertPairs",delta:1});
 assert.equal(actor.pending.options.convertPairs,1);
 assert.deepEqual(actor.pending.dice,faces);assert.equal(actor.debits,0);assert.equal(messages.size,0);
 await send("editKept");
 assert.equal(actor.pending.options.convertPairs,0);
 assert.equal(actor.pending.options.passAllyId,"");
});

 test("ataque sem DE externa registra comparação pendente em vez de falha",()=>{
 const {actor}=fixture();
 const result=rollResult(actor,{version:9,dice:[{id:"a",group:"attribute",key:"forca",sides:6,face:6}],selected:["a"],options:{actionType:"attack",de:null,deDeferred:true}});
 assert.equal(result.ok,true);assert.equal(result.comparisonPending,true);assert.equal(result.success,null);assert.equal(result.de,null);assert.equal(result.reached,result.e+result.p);
 });

test("autoridade aceita característica somente depois dos mantidos e do acerto; falha ou comparação pendente não aceitam",async()=>{
 const {actor,send}=fixture();
 actor.pending.version=9;actor.pending.keepConfirmed=false;
 actor.pending.options={step:false,de:1,mode:"armas",actionType:"attack",extraKeep:0,martial:{postHit:true,candidates:["Cortante","Enganchar"],passives:[]},characteristic:""};
 actor.pending.dice=[{id:"a",group:"attribute",key:"forca",sides:6,face:6}];
 await assert.rejects(send("option",{key:"characteristic",value:"Cortante"}),/Confirme os dados/);
 await send("confirmKept");assert.equal(rollResult(actor,actor.pending).success,true);
 await send("option",{key:"characteristic",value:"Cortante"});assert.equal(actor.pending.options.characteristic,"Cortante");assert.equal(actor.system.courage,10);
 await assert.rejects(send("option",{key:"secondCharacteristic",value:"Cortante"}),/distintas/);
 await send("editKept");assert.equal(actor.pending.options.characteristic,"");
 await send("confirmKept");actor.pending.options.de=30;await assert.rejects(send("option",{key:"characteristic",value:"Cortante"}),/após o acerto/);
 actor.pending.options.deDeferred=true;await assert.rejects(send("option",{key:"characteristic",value:"Cortante"}),/após o acerto/);
 assert.equal(actor.debits,0);
});

test("Sangue: contador e Transfusão racial persistem em atualização única; repetição obsoleta não cobra",async()=>{
 const {actor,send}=fixture();
 actor.pending=null;
 actor.system={...actor.system,race:"lucker_sangue",attributes:{vigor:2},skills:[],life:{value:2},bloodMarks:3};
 const updates=[];
 actor.update=async changes=>{updates.push(changes);for(const [k,v] of Object.entries(changes)){if(k==="system.life.value")actor.system.life.value=v;else if(k.startsWith("system."))actor.system[k.slice(7)]=v;}};
 await send("blood",{kind:"adjust",delta:1,expected:3});assert.equal(actor.system.bloodMarks,4);
 await send("blood",{kind:"transfusion",expected:4});
 assert.deepEqual(updates.at(-1),{"system.courage":9,"system.bloodMarks":1,"system.life.value":3});
 await assert.rejects(send("blood",{kind:"transfusion",expected:4}),/marcas mudaram/);
 assert.equal(actor.system.courage,9);assert.equal(updates.length,2);
 actor.system.race="humano";actor.system.skills=["sangue"];actor.system.bloodMarks=3;
 await assert.rejects(send("blood",{kind:"transfusion",expected:3}),/exclusiva/);
 actor.system.race="lucker_sangue";actor.system.courage=0;
 await assert.rejects(send("blood",{kind:"transfusion",expected:3}),/Coragem insuficiente/);
 assert.equal(actor.system.bloodMarks,3);
 actor.system.courage=1;actor.system.life.value=0;
 await assert.rejects(send("blood",{kind:"transfusion",expected:3}),/Vida acima de zero/);
});

test("chat informa aliado antecipado após resolução confirmada",async()=>{const {actor,send,game,messages}=fixture();actor.pending.keepConfirmed=false;actor.pending.dice=[{id:"a",group:"attribute",key:"forca",sides:10,face:9},{id:"b",group:"attribute",key:"vigor",sides:10,face:9}];actor.pending.selected=["a","b"];actor.pending.options={de:1,step:false,combatId:"c",cancelP:0,convertPairs:0};game.combats.set("c",{started:true,round:1,combatants:new Map([["ally",{id:"ally",actor:{uuid:"Actor.ally"},name:"Aliado de teste"}]])});await send("confirmKept");await send("option",{key:"passAllyId",value:"ally"});await send("finish");assert.match(messages.get(id).source.content,/Turno de Aliado de teste antecipado/);});


test("Vida e Coragem pós-resolução ficam exclusivamente na mensagem dos Mestres",async()=>{
  const {actor,messages,send}=fixture();
  await send();
  const publicMessage=messages.get(id).source;
  const audit=[...messages.values()].map(x=>x.source).find(x=>x.flags[NS].resourceAuditRollId===id);
  assert.ok(audit);
  assert.equal(audit.author,"gm");
  assert.deepEqual(audit.whisper,["gm","other-gm"]);
  assert.deepEqual(audit.flags[NS].resourceAudit,{life:5,courage:9});
  assert.match(audit.content,/Vida: 5 · Coragem: 9/);
  assert.doesNotMatch(publicMessage.content,/Vida: 5 · Coragem: 9/);
  assert.equal(publicMessage.flags[NS].resourceAudit,undefined);
  assert.equal(publicMessage.whisper,undefined);
  actor.system.life.value=2;actor.system.courage=1;
  assert.deepEqual(audit.flags[NS].resourceAudit,{life:5,courage:9});
});
test("Falha na auditoria impede publicação pública e permite retomar sem duplicar custos",async()=>{
 const behavior={failAudit:true};
 const {actor,messages,send}=fixture(behavior);
 await assert.rejects(send(),/Auditoria indisponível/);
 assert.equal(messages.size,0);assert.equal(actor.debits,1);
 assert.deepEqual(Object.keys(actor.pending.publication.sealedResourceAudit).sort(),["data","iv"]);
 assert.equal(actor.pending.publication.resourceAudit,undefined);
 actor.system.life.value=2;actor.system.courage=1; // alteração após a finalização, antes da retomada
 behavior.failAudit=false;
 await Promise.all([send(),send()]);
 assert.equal(actor.debits,1);assert.equal(messages.size,2);
 const audit=[...messages.values()].find(x=>x.source.whisper).source;
 assert.deepEqual(audit.flags[NS].resourceAudit,{life:5,courage:9});
});

test("descarte inteiro publica um histórico distinto, sem faces nem saldos",async()=>{
 const {actor,messages,send,sends}=fixture();
 actor.name="<Teste>";
 await Promise.all([send("discard"),send("discard")]);
 assert.equal(actor.pending,null);assert.equal(actor.debits,0);assert.equal(messages.size,1);assert.equal(sends(),1);
 const m=messages.get(id).source;
 assert.match(m.content,/codex-chat-discarded/);assert.match(m.content,/Rolagem descartada/);assert.match(m.content,/&lt;Teste&gt;/);
 assert.equal(m.flags[NS].discardedRollId,id);assert.equal(m.flags[NS].rollId,undefined);
 assert.equal(m.flags[NS].dice,undefined);assert.equal(m.flags[NS].resourceAudit,undefined);
 assert.equal(m.author,user.id);
});
test("falha de chat permite repetir descarte; resposta perdida e limpeza falha não duplicam histórico",async()=>{
 const behavior={failSend:true}, {actor,messages,send,sends}=fixture(behavior);
 await assert.rejects(send("discard"),/Chat indisponível/);
 assert.equal(actor.pending.id,id);assert.equal(messages.size,0);
 behavior.failSend=false;behavior.loseAck=true;behavior.failCleanup=true;
 await assert.rejects(send("discard"),/Desconectado ao limpar/);
 assert.equal(messages.size,1);
 await assert.rejects(send("finish"),/Rolagem descartada/);
 behavior.failCleanup=false;await send("discard");await send("discard");
 assert.equal(messages.size,1);assert.equal(sends(),2);assert.equal(actor.pending,null);
});
