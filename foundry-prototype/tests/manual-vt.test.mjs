import test from 'node:test';
import assert from 'node:assert/strict';
import {reduceVTPlan,walletValue,tradeSeal,startingResources} from '../module/equipment-workflow.mjs';
import {enqueueRoll} from '../module/roll-workflow.mjs';
import {itemLoad} from '../module/equipment-logic.mjs';
const NS='codex-rpg-foundry';
const wrap=x=>({...x,toObject:()=>structuredClone(x)});
const make=()=>{
 const data=[{...tradeSeal(3),_id:'seal'},...startingResources({ervas:5,espolios:0,couro:0,comida:0,minerios:15}),{_id:'other',name:'Arma',type:'equipment',system:{kind:'weapon',quantity:1}}];
 const flags={};
 return {uuid:'Actor.vt',system:{},items:data.map(wrap),getFlag:(_,k)=>flags[k],testUserPermission:()=>true,
  async update(changes){if(changes.items)this.items=changes.items.map(wrap);for(const [k,v] of Object.entries(changes))if(k.startsWith('flags.'+NS+'.'))flags[k.slice(('flags.'+NS+'.').length)]=v;},flags};
};
test('reduz selo e recursos, preserva equipamento e selo zerado',()=>{
 const actor=make(),before=walletValue(actor);
 const items=reduceVTPlan(actor,{id:'reduce-01',quantity:5});
 assert.equal(walletValue({items}),before-5);assert.equal(walletValue(actor),before);
 assert.equal(items[0].system.quantity,0);assert.equal(itemLoad(items[0]),.5);assert.equal(items[1].system.quantity,3);assert.equal(items.at(-1).system.quantity,1);
 const all=reduceVTPlan(actor,{id:'reduce-02',quantity:before});assert.equal(walletValue({items:all}),0);
 for(const quantity of [0,-1,1.5,NaN,before+1])assert.throws(()=>reduceVTPlan(actor,{id:'reduce-03',quantity}));
});
test('autoridade valida GM, saldo esperado, pendência e duplicação',async()=>{
 const actor=make(),game={user:{isActiveGM:true}},gm={isGM:true,id:'gm'},player={isGM:false,id:'player'};
 const request={action:'reduceVT',id:'reduce-04',quantity:5,expectedBalance:23};
 await assert.rejects(enqueueRoll(actor,player,request,{game}),/Narrador/);
 await assert.rejects(enqueueRoll(actor,gm,{...request,expectedBalance:22},{game}),/saldo mudou/);
 actor.flags.pendingRoll={id:'pending'};await assert.rejects(enqueueRoll(actor,gm,request,{game}),/Finalize/);delete actor.flags.pendingRoll;
 await enqueueRoll(actor,gm,request,{game});assert.equal(walletValue(actor),18);
 await enqueueRoll(actor,gm,request,{game});assert.equal(walletValue(actor),18);assert.equal(actor.flags.vtReductions.length,1);assert.equal(actor.flags.vtReductions[0].balanceAfter,18);assert.equal(actor.flags.purchases,undefined);
});
