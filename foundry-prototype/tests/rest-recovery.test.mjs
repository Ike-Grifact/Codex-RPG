import test from "node:test";
import assert from "node:assert/strict";
import {restChanges} from "../module/rest.mjs";
import {enqueueRoll} from "../module/roll-workflow.mjs";
import {rollNamespace as NS} from "../module/roll-resolution.mjs";
const base={race:"humano",level:1,courage:3,life:{value:4},attributes:{forca:2,vigor:2},knowledges:{},practices:{},skills:[],perseverancaUsed:true};
test("descanso curto é válido sem Perícia e recupera Coragem só com Recobrar",()=>{
 assert.deepEqual(restChanges(base,"short").changes,{});
 assert.equal(restChanges({...base,skills:["recobrar-coragem"]},"short").changes["system.courage"],5);
});
test("descanso longo recupera recursos normais, reparo não recupera Coragem e Saúde restrita não cura automaticamente",()=>{
 const normal=restChanges(base,"long").changes;
 assert.equal(normal["system.courage"],6);assert.equal(normal["system.life.value"],5);assert.equal(normal["system.perseverancaUsed"],false);
 const repair=restChanges(base,"longRepair").changes;
 assert.equal(repair["system.courage"],undefined);assert.equal(repair["system.life.value"],5);
 assert.equal(restChanges({...base,life:{value:1}},"long").changes["system.life.value"],undefined);
 assert.equal(restChanges({...base,tempEffects:{trauma:1}},"long").changes["system.life.value"],undefined);
 assert.equal(restChanges({...base,courage:10,life:{value:7}},"long").changes["system.courage"],undefined);
});
function fixture(){
 const gm={id:"gm",isGM:true,isActiveGM:true},player={id:"p",isGM:false};
 const flags={},updates=[];
 const make=(id,name,extra={})=>({id,name,type:"equipment",system:{kind:"focus",category:"medio",element:"fogo",focusCharges:0,...extra},toObject(){return {id:this.id,name:this.name,system:{...this.system}}},async update(changes){this.system.focusCharges=changes["system.focusCharges"];}});
 const ordinary=make("normal","Foco de Fogo"),stone=make("soul","Pedra da Alma"),broken=make("broken","Foco quebrado",{broken:true});
 const items=new Map([ordinary,stone,broken].map(i=>[i.id,i]));
 const actor={uuid:"Actor.rest-mana-test",type:"character",name:"Teste",system:{...base,skills:["criar-item-foco-magia"],manaSpent:1},items,testUserPermission:()=>true,getFlag:(_ns,k)=>flags[k],
  async update(changes){updates.push(changes);for(const [key,value] of Object.entries(changes)){if(key==="items")for(const row of value)Object.assign(items.get(row.id).system,row.system);else if(key.startsWith("flags."+NS+"."))flags[key.split(".").at(-1)]=value;else if(key==="system.manaSpent")this.system.manaSpent=value;else if(key==="system.courage")this.system.courage=value;else if(key==="system.life.value")this.system.life.value=value;}}};
 const game={user:gm,combat:null};const send=(request,user=gm)=>enqueueRoll(actor,user,request,{game,confirm:async()=>true});
 return {gm,player,actor,flags,updates,ordinary,stone,broken,game,send};
}
test("recarga manual de foco fora de combate: Narrador, um por vez, estado esperado e exceções",async()=>{
 const f=fixture(),request={action:"recoverFocus",itemId:"normal",expected:0};
 await assert.rejects(f.send(request,f.player),/Somente o Narrador/);
 await f.send(request);assert.equal(f.ordinary.system.focusCharges,1);
 await assert.rejects(f.send(request),/contador alterado/);
 for(const itemId of ["soul","broken"])await assert.rejects(f.send({action:"recoverFocus",itemId,expected:0}),/indisponível/);
 f.game.combat={started:true};await assert.rejects(f.send({...request,expected:1}),/combate/);
});
test("rodada/turno repetido não recarrega duas vezes e exclui Pedra da Alma",async()=>{
 const f=fixture(),request={action:"refreshMana",round:2,focusKey:"c:2",turnKey:"c:2:1"};
 await f.send(request);await f.send(request);
 assert.equal(f.ordinary.system.focusCharges,1);assert.equal(f.stone.system.focusCharges,0);assert.equal(f.broken.system.focusCharges,0);
 assert.equal(f.actor.system.manaSpent,0);assert.equal(f.flags.manaFocusRound,"c:2");assert.equal(f.flags.manaOwnTurn,"c:2:1");
});

test("Mana ocupada não recupera por ajuste do Narrador nem por rodada",async()=>{
 const f=fixture();f.actor.system.concentrations=[{id:"held",state:"active",primordial:1,foci:[{id:"normal",amount:2}]}];
 await assert.rejects(f.send({action:"recoverFocus",itemId:"normal",expected:0}),/indisponível/);
 await f.send({action:"refreshMana",round:2,focusKey:"c:2",turnKey:"c:2:1"});
 assert.equal(f.ordinary.system.focusCharges,0);assert.equal(f.actor.system.manaSpent,1);
});
