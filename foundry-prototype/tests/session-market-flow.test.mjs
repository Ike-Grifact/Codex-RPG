import test from 'node:test';
import assert from 'node:assert/strict';
import {actorMagicContextPlan,sceneMagicConditions} from '../module/magic-environment.mjs';
import {planActiveElements} from '../module/conjuration.mjs';
import {enqueueRoll} from '../module/roll-workflow.mjs';
const system={race:'humano',level:5,attributes:{inteligencia:2,destreza:2,influencia:2,vigor:2},knowledges:{astronomia:4,alquimia:4,erudicao:4},practices:{armas_conjuracao:4,artesao:4},skills:['criar-item-foco-magia','vento','agua'],memorizedElements:['vento'],concentrations:[],manaSpent:0};
test('contexto individual por cena, valores legados, padrão neutro, reset e validação',()=>{
 const scene={id:'a',getFlag:()=>({vento:'predominance'})};let stored;const actor={getFlag:()=>stored};
 assert.equal(sceneMagicConditions(scene,actor).vento.roll,'predominance');assert.equal(sceneMagicConditions(scene,actor).agua.present,true);
 stored=actorMagicContextPlan(actor,scene,{element:'vento',field:'time',value:'primordial'})['flags.codex-rpg-foundry.magicContext'];assert.equal(sceneMagicConditions(scene,actor).vento.time,'primordial');assert.equal(sceneMagicConditions(scene,actor).vento.roll,'predominance');assert.equal(sceneMagicConditions({id:'b',getFlag:()=>({})},actor).vento.time,'normal');assert.throws(()=>actorMagicContextPlan(actor,scene,{element:'psiquico',field:'time',value:'primordial'}));stored=actorMagicContextPlan(actor,scene,{reset:true})['flags.codex-rpg-foundry.magicContext'];assert.equal(sceneMagicConditions(scene,actor).vento.roll,'neutral');
});
test('capacidade continua válida',()=>{assert.deepEqual(planActiveElements(system,['agua']),['agua']);assert.throws(()=>planActiveElements(system,['vento','agua']));});
test('fila de ações permite troca com conjuração declarada, não com rolagem pendente',async()=>{
 const cast={id:'old-cast',modern:true};let pending=null,updates=[];const actor={uuid:'Actor.test',system,testUserPermission:u=>u.owner,getFlag:(ns,k)=>k==='casting'?cast:k==='pendingRoll'?pending:null,update:async x=>updates.push(x)};const scene={id:'s',getFlag:()=>({vento:'neutral'})};const game={user:{isActiveGM:true},scenes:new Map([['s',scene]])};const user={owner:true};await enqueueRoll(actor,user,{action:'activeElements',ids:['agua']},{game});assert.deepEqual(updates.at(-1),{'system.memorizedElements':['agua']});await enqueueRoll(actor,user,{action:'magicContext',sceneId:'s',element:'agua',field:'roll',value:'predominance'},{game});assert.equal(updates.at(-1)['flags.codex-rpg-foundry.magicContext'].elements.agua.roll,'predominance');assert.equal(cast.id,'old-cast');pending={id:'roll'};await assert.rejects(enqueueRoll(actor,user,{action:'activeElements',ids:['agua']},{game}),/Finalize/);await assert.rejects(enqueueRoll(actor,{owner:false},{action:'magicContext',reset:true,sceneId:'s'},{game}),/permissão/);
});
test('mercador: fontes, famílias, busca, saldo e ordenação',async()=>{
 globalThis.foundry={applications:{api:{HandlebarsApplicationMixin:x=>x,ApplicationV2:class{}}}};
 try{const {marketSelection}=await import('../module/market-window.mjs');const a={system,items:[]};const rows=marketSelection(a,{section:'focus'});assert.equal(rows.length,10);assert.equal(rows[0].name,'Componentes orgânicos de Veneno');assert.equal(marketSelection(a,{section:'arsenal',family:'chicotes'})[0].name,'Chicote');assert.equal(marketSelection(a,{section:'arsenal',query:'espada longa'})[0].name,'Espada Longa');assert.equal(marketSelection(a,{section:'focus',affordable:true}).length,0);assert.ok(marketSelection(a,{section:'arsenal'}).every((x,i,arr)=>!i||(arr[i-1].price??Infinity)<=(x.price??Infinity)));}finally{delete globalThis.foundry;}
});
