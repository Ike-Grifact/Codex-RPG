import test from 'node:test';
import assert from 'node:assert/strict';
import {arcaneMarketRows} from '../module/arcane-market.mjs';
import {marketRows,purchasableEquipment,purchaseItemsPlan,startingWealth,walletValue} from '../module/equipment-workflow.mjs';
import {readEnvironment,environmentChange,sceneMagicConditions,setSceneMagicCondition,resetSceneMagicConditions} from '../module/magic-environment.mjs';
import {composerView,magicMemory} from '../module/magic-interface.mjs';
import {focusManaState,focusMatchesElement,compatibleFoci} from '../module/conjuration.mjs';
import {equipmentView} from '../module/equipment-view.mjs';
const system={race:'humano',level:5,attributes:{inteligencia:4,destreza:4,influencia:3,vigor:2},knowledges:{astronomia:4,alquimia:4,erudicao:4},practices:{armas_conjuracao:4,artesao:4},skills:['criar-item-foco-magia','vento','agua','fogo','mestre','improviso','escudo-arcano'],memorizedElements:['vento','agua'],concentrations:[],manaSpent:0};
const opts={mode:'conjuracao',magicElement:'vento',magicComponents:[],magicFocusUse:{},magicFocusAcceleration:{},magicConversion:{},magicPrimordial:0};
const focus=(row,id='stone')=>{const {name,...system}=row;return {name,id,type:'equipment',system:{...system,quantity:1,equipped:false,catalogId:name}};};
const rows=arcaneMarketRows();
const stone=rows.find(x=>x.name==='Pedra Elemental de Ar');
const soul=rows.find(x=>x.name==='Pedra da Alma Média');
test('dez fontes avulsas; preço comum configurável e fontes especiais fixas',()=>{
 assert.equal(rows.length,22);const m=new Map(arcaneMarketRows(12).map(x=>[x.name,x.priceVT]));
 assert.equal(m.get('Pedra Elemental de Ar'),12);assert.equal(m.get('Pedra Elemental de Sagrado'),36);assert.equal(m.get('Item Obscuro'),20);assert.equal(m.get('Componentes orgânicos de Veneno'),3);assert.equal(m.get('Pedra da Alma Média'),20000);assert.ok(!rows.some(x=>['psiquico'].includes(x.element)));assert.ok(!marketRows().some(x=>x.kind==='focus'&&!x.elementalStone));
});
test('compra avulsa usa saldo e reserva própria sem conceder Perícia',()=>{
 const inventory=startingWealth();const plan=purchaseItemsPlan(inventory,{id:'test-buy-stone',name:stone.name,quantity:1},{level:1});assert.equal(walletValue({items:plan.items}),15);assert.equal(walletValue({items:inventory}),25);assert.equal(plan.purchased[0].system.focusCharges,1);assert.equal(plan.purchased[0].system.equipped,false);assert.equal(plan.purchased[0].system.elementalStone,true);assert.equal(plan.purchased[0].system.quantity,1);assert.throws(()=>purchaseItemsPlan(inventory,{id:'test-buy-stones',name:stone.name,quantity:2},{level:1}),/reserva própria/);
});
test('Pedra da Alma bloqueada no nível 1; funciona para Sangue e Psique sem recarga natural',()=>{
 assert.equal(purchasableEquipment(soul,{level:1}),false);assert.equal(purchasableEquipment(soul,{level:2}),true);const item=focus(soul);item.system.focusCharges=0;assert.ok(focusMatchesElement(item,'psiquico'));assert.ok(focusMatchesElement(item,'sangue'));assert.equal(focusManaState({system},item).recoverable,0);assert.equal(compatibleFoci({system,items:[item]},'psiquico').length,1);
});
test('condições legadas preservadas e campos independentes',()=>{
 const stored={vento:'predominance',agua:'rarefied'};assert.equal(readEnvironment(stored.vento).roll,'predominance');assert.equal(readEnvironment(stored.agua).time,'rarefied');const next=environmentChange(stored,'vento','time','primordial');assert.deepEqual(next.vento,{present:true,roll:'predominance',time:'primordial'});assert.equal(next.agua,'rarefied');assert.equal(stored.vento,'predominance');assert.throws(()=>environmentChange(stored,'psiquico','roll','predominance'));assert.equal(sceneMagicConditions({getFlag:()=>next}).vento.time,'primordial');
});
test('edição ambiental só Narrador e redefinição explícita para neutro',async()=>{
 let saved={vento:'predominance'};const scene={getFlag:()=>saved,setFlag:async(ns,key,value)=>{saved=value;}};
 globalThis.game={user:{isGM:false}};await setSceneMagicCondition(scene,'vento','time','rarefied');assert.equal(saved.vento,'predominance');globalThis.game.user.isGM=true;await setSceneMagicCondition(scene,'vento','time','rarefied');assert.equal(saved.vento.time,'rarefied');await resetSceneMagicConditions(scene);assert.ok(Object.values(saved).every(v=>v.present&&v.roll==='neutral'&&v.time==='normal'));delete globalThis.game;
});
test('foco guardado aparece no compositor, fonte zero separada de não usar',()=>{
 const item=focus(stone),items=[item];items.get=id=>items.find(x=>x.id===id);const actor={system,items};const scene={getFlag:()=>({vento:'neutral'})};const v=composerView(actor,opts,scene),f=v.foci[0];assert.equal(f.amount,-1);assert.deepEqual(f.investmentOptions.map(x=>x.value),[-1,0,1]);assert.equal(f.investmentOptions[0].selected,true);const selected=composerView(actor,{...opts,magicFocusUse:{stone:1},magicFocusAcceleration:{stone:0}},scene).foci[0];assert.equal(selected.hasInvestment,true);assert.deepEqual(selected.accelerationOptions.map(x=>x.value),[0,1]);assert.equal(magicMemory(system,{scene}).environment.find(x=>x.id==='vento').presenceOptions.find(x=>x.selected).id,'present');
});
test('inventário exibe Mana e suporte sem alterar Carga do item',()=>{
 const item=focus(stone),support={id:'support',name:'Cajado',type:'equipment',system:{kind:'weapon',category:'leve',quantity:1,properties:[]}};const actor={system,items:[item,support]};const view=equipmentView(actor,{family:'all',weight:'all',shopFamily:'foco',shopWeight:'all'});const row=view.gear.find(x=>x.id==='stone');assert.equal(row.focus.available,1);assert.equal(row.supportOptions[0].id,'');assert.ok(row.supportOptions.some(x=>x.id==='support'));assert.ok(view.shop.some(x=>x.name===stone.name&&x.canBuy));
});

test("pesos proporcionais mantêm preço de mesa, identidade leve e Mana inicial",()=>{
 const rows=arcaneMarketRows(12),get=name=>rows.find(x=>x.name===name);
 for(const [name,suffixes,base] of [["Pedra Elemental de Ar",[""," Média"," Pesada"],12],["Pedra Elemental de Sagrado",[""," Média"," Pesada"],36],["Item Obscuro",[""," Médio"," Pesado"],20]]){
  const variants=suffixes.map(s=>get(name+s));
  assert.deepEqual(variants.map(x=>x.priceVT),[base,2*base,3*base]);
  assert.deepEqual(variants.map(x=>x.focusCharges),[1,2,3]);
  assert.deepEqual(variants.map(x=>x.category),["leve","medio","pesado"]);
  assert.deepEqual(variants.map(x=>focusManaState({system},focus(x)).max),[1,2,3]);
 }
 const plan=purchaseItemsPlan(startingWealth(),{id:"test-buy-medium",name:"Pedra Elemental de Ar Média",quantity:1},{level:1});
 assert.equal(plan.purchased[0].system.focusCharges,2);assert.equal(walletValue({items:plan.items}),5);
});
