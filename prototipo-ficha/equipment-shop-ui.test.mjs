import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const dir=dirname(fileURLToPath(import.meta.url));
const app=readFileSync(join(dir,"app.js"),"utf8");
const html=readFileSync(join(dir,"index.html"),"utf8");
const css=readFileSync(join(dir,"styles.css"),"utf8");
const catalogSource=readFileSync(join(dir,"catalog.js"),"utf8");
const catalogContext={window:{}};
runInNewContext(catalogSource,catalogContext);
const catalog=JSON.parse(JSON.stringify(catalogContext.window.CODEX_G1_CATALOG));
const start=app.indexOf("const EQUIPMENT_FAMILIES=[");
const end=app.indexOf("const RESOURCES=",start);
assert.ok(start>0&&end>start,"Funções puras de equipamento não encontradas");
const fragment=app.slice(start,end);
function makeUI(state,initialDraft={},extras={}){
 let rollCount=0,renderCount=0;
 const messages=[];
 const source="let draft=initialDraft,sheetPage='inventory',editMode=false,rpgRollOpen=false;\n"+fragment+
  "\nreturn {equipmentFamily,equipmentWeight,equipmentGroupName,equipmentWeightName,equipmentMatches,equipmentDetails,preferredQuickAttribute,quickRollItem,getDraft:()=>draft,getPage:()=>sheetPage};";
 const injected=new Function("CATALOG","state","initialDraft","roll","combatItem","toast","freshDraft","label","render","$","manualFirearmProfile","projectileFamily","rpgSessionAvailable","revealRollComposer",source);
 const roll=()=>{rollCount++;};
 const combatItem=extras.combatItem||((item,mode)=>item.equipped&&item.type==="arma"&&mode==="armas"?[item.die]:[]);
 const ui=injected(catalog,state,initialDraft,roll,combatItem,x=>messages.push(x),
  ()=>({base:null,attribute:null,third:null,mode:"normal",de:1,extraKeep:false,step:false,equipmentId:""}),
  (_,name)=>({destreza:"Destreza",forca:"Força",inteligencia:"Inteligência"}[name]||name),
  ()=>{renderCount++;},()=>({scrollIntoView(){}}),item=>item.firearm?{}:null,()=>false,()=>true,()=>{});
 return {...ui,messages,getRollCount:()=>rollCount,getRenderCount:()=>renderCount};
}
const melee=catalog.find(x=>x.name==="Espada Curta");
const firearm=catalog.find(x=>x.name==="Revólver");
const hammer=catalog.find(x=>x.name==="Martelo de Guerra");
const shield=catalog.find(x=>x.name==="Escudo Médio");
const bow=catalog.find(x=>x.name==="Arco Longo");

test("Classificação legível por tipo e categoria física (sem alterar dados)",()=>{
 const ui=makeUI({items:[],attributes:{},pending:null});
 assert.equal(ui.equipmentFamily(melee),"espadas");
 assert.equal(ui.equipmentFamily(hammer),"martelos");
 assert.equal(ui.equipmentFamily(bow),"distancia");
 assert.equal(ui.equipmentFamily(firearm),"fogo");
 assert.equal(ui.equipmentFamily(shield),"escudo");
 assert.equal(ui.equipmentWeight(melee),"leve");
 assert.equal(ui.equipmentWeight(hammer),"medio");
 assert.equal(ui.equipmentDetails(melee).includes("d6 com Perícia"),true);
 assert.equal(ui.equipmentDetails(shield).includes("Integridade 3"),true);
 assert.equal(ui.equipmentMatches(melee,"espadas","leve"),true);
 assert.equal(ui.equipmentMatches(melee,"martelos","leve"),false);
 assert.equal(ui.equipmentMatches(hammer,"martelos","pesado"),false);
 assert.equal(ui.equipmentFamily({name:"Lança de Arremesso",type:"arma",category:"medio"}),"hastes");
 assert.equal(ui.equipmentFamily({name:"Cajado Pesado",type:"arma",category:"pesado"}),"cajados");
});
test("Atalho prepara Disciplina + Atributo escolhido sem executar uma rolagem",()=>{
 const item={...melee,id:"weapon-1",type:"arma",equipped:true};
 const state={items:[item],attributes:{forca:1,destreza:2,inteligencia:1},pending:null};
 const ui=makeUI(state,{attribute:{group:"attr",key:"forca"},de:4});
 ui.quickRollItem("weapon-1");
 assert.equal(ui.getRollCount(),0);
 assert.equal(ui.getRenderCount(),1);
 assert.equal(ui.getPage(),"play");
 assert.deepEqual(ui.getDraft().base,{group:"practice",key:"armas_conjuracao"});
 assert.deepEqual(ui.getDraft().attribute,{group:"attr",key:"forca"});
 assert.equal(ui.getDraft().equipmentId,"weapon-1");
 assert.equal(ui.getDraft().de,4);
 assert.equal(ui.getDraft().extraKeep,false);
});
test("Atalho prefere atributo treinado mais alto se não existe seleção do jogador",()=>{
 const item={...melee,id:"weapon-2",type:"arma",equipped:true};
 const ui=makeUI({items:[item],attributes:{forca:1,destreza:3,agilidade:2},pending:null});
 ui.quickRollItem("weapon-2");
 assert.equal(ui.getRollCount(),0);
 assert.equal(ui.getRenderCount(),1);
 assert.equal(ui.getDraft().attribute.key,"destreza");
});
test("Atalho não rola quando o item não é apto, não está equipado, ou há pendência",()=>{
 const item={...melee,id:"w",type:"arma",equipped:false};
 const blocked=makeUI({items:[item],attributes:{destreza:2},pending:null});
 blocked.quickRollItem("w");assert.equal(blocked.getRollCount(),0);
 const owned={...item,equipped:true};
 const unqualified=makeUI({items:[owned],attributes:{destreza:2},pending:null},{},{combatItem:()=>[]});
 unqualified.quickRollItem("w");assert.equal(unqualified.getRollCount(),0);
 const pending=makeUI({items:[owned],attributes:{destreza:2},pending:{dice:[]}});
 pending.quickRollItem("w");assert.equal(pending.getRollCount(),0);
});
test("Foco prepara modo Conjuração e Inteligência já treinada sem rolar",()=>{
 const focus={name:"Varinha G1",id:"focus-1",type:"foco",equipped:true,die:6};
 const ui=makeUI({items:[focus],attributes:{destreza:3,inteligencia:1},pending:null},{},
  {combatItem:(item,mode)=>mode==="conjuracao"?[6]:[]});
 ui.quickRollItem("focus-1");
 assert.equal(ui.getRollCount(),0);
 assert.equal(ui.getRenderCount(),1);
 assert.equal(ui.getDraft().mode,"conjuracao");
 assert.equal(ui.getDraft().attribute.key,"inteligencia");
});
test("Mercador, VT e inventário possuem filtros sem esconder preços ou edição",()=>{
 for(const txt of [
  'data-merchant-field="query"','data-merchant-field="weight"','data-merchant-field="affordable"',
  'data-inventory-type','data-inventory-weight','EQUIPMENT_FAMILIES','EQUIPMENT_WEIGHT_OPTIONS',
  'fp-shop-summary','fp-item-summary','fp-item-editor','fp-action-weapon','fp-quick-skill',
  'case "repertoire-roll":if(button.dataset.gearKind)toggleGear("weapon",id);else quickRollItem(id)'
 ])assert.ok(app.includes(txt),"Não encontrado: "+txt);
 for(const txt of ['id="merchant-market"','id="inventory-filterbar"'])
  assert.ok(html.includes(txt),"Faltando no HTML: "+txt);
 for(const txt of [".fp-merchant-filters",".fp-item-compact",".fp-equip-filters",".fp-action-weapon"])
  assert.ok(css.includes(txt),"Estilo ausente: "+txt);
 for(const pane of ["bag","wallet","shop"]){
  assert.ok(html.includes('data-inventory-pane="'+pane+'"'),"Subaba ausente: "+pane);
 }
 assert.ok(app.includes("function chooseInventoryPane(next)"),"Navegação do inventário não implementada");
 assert.ok(app.includes('const weapons=state.items.filter(it=>it.equipped'),"Atalhos precisam vir de armas e focos equipados");
 assert.ok(app.includes('data-action="merchant-buy"'));
 assert.ok(app.includes('case "trade-buy":buyCatalogItem()'));
 assert.ok(app.includes('data-action="integrity"'));
 assert.ok(app.includes('data-item-field="ammoRemaining"'));
 assert.ok(app.includes('data-action="cravar-impact"'));
});
test("Preparação: elevação e retenção explícitas; teto de 5 Coragens por rolagem, não por rodada",()=>{
 assert.ok(!app.includes('data-option="contextOK"'));
 assert.ok(!app.includes('data-option="step"'));
 assert.ok(app.includes('data-action="preview-elevate"'));
 assert.ok(app.includes('data-action="source-extra-keep"'));
 assert.ok(app.includes('if(courageCost>5)errs.push('));
 assert.ok(app.includes('if(precoPrevisto>5)'));
 assert.ok(!/precoPrevisto\s*\+\s*Number\(state\.courageRoundSpent/.test(app));
 assert.ok(app.includes('toast("Ação preparada com "+item.name'));
});

// Exercita o compositor modular vigente (decisões de 06–08/12), não os
// helpers legados de G1–G4 que ainda existem para compatibilidade.
test("Conjuração modular: soma de níveis, fontes, aceleração e limites",()=>{
 const source=app.slice(app.indexOf("function modularMagic("),app.indexOf("\nfunction ",app.indexOf("function modularMagic(")+10));
 const table=app.slice(app.indexOf("const MAGIC_MANIFESTATIONS="),app.indexOf("// Aplicações transcritas"));
 const helper=name=>{const i=app.indexOf("function "+name+"(");assert.ok(i>=0,name);return app.slice(i,app.indexOf("\nfunction ",i+10));};
 assert.ok(source.length>1000&&table.length>100);
 const state={items:[{id:"f",name:"Foco",type:"foco",element:"fogo",focusCharges:2}],attributes:{inteligencia:3,destreza:3}};
 const known=[["fogo","Fogo"],["agua","Água"],["terra","Terra"],["psiquico","Psique"]];
 const plan=runInNewContext([table,...["magicElementId","magicLevelLimit","magicPrimaryElement","magicConditionsFor","mentalPsychicComposition","magicCastingAttribute","focusMatches"].map(helper),source,"modularMagic"].join("\n"),{
  state,magicKnownElements:()=>known,ownsSkill:()=>false,skillReq:()=>false,concentrationRows:()=>[],
  elementalMemoryCapacity:()=>4,magicElementLimit:()=>2,manaAvailable:()=>6,freeFocusCeiling:()=>2,isSoulStone:()=>false
 });
 const fire=(level,name)=>({element:"fogo",level,name});
 const p=(components,extra={})=>plan({mode:"conjuracao",magicElement:"fogo",magicComponents:components,...extra});
 const absent={magicConditions:{fogo:{present:false}}};
 const g1=p([fire(1,"Queimar")],absent);
 assert.equal(g1.level,1);assert.equal(g1.natural,0);assert.equal(g1.elevation,1);assert.equal(g1.base,1);assert.equal(g1.turns,0);assert.equal(g1.errors.length,0);
 const mixed=p([fire(1,"Queimar"),fire(2,"Incendiar")],absent);
 assert.equal(mixed.level,3);assert.equal(mixed.natural,2);assert.equal(mixed.elevation,3);assert.equal(mixed.turns,2);
 const focus=p([fire(3,"Incinerar")],{...absent,magicFocusUse:{f:2},magicFocusAcceleration:{f:2}});
 assert.equal(focus.base,0);assert.equal(focus.focusSpent,2);assert.equal(focus.turns,0);assert.equal(focus.errors.length,0);assert.equal(state.items[0].focusCharges,2,"Prévia não consome cargas");
 const mana=p([fire(3,"Incinerar")],{...absent,magicPrimordial:1});
 assert.equal(mana.spent,2);assert.equal(mana.turns,1);
 const environment=p([fire(3,"Incinerar")],{magicConditions:{fogo:{present:true,roll:"predominance",time:"primordial"}}});
 assert.equal(environment.base,0);assert.equal(environment.turns,1);assert.equal(environment.predominanceBonus,1);
 assert.ok(p([fire(4,"Derreter"),fire(3,"Incinerar")]).errors.some(x=>x.includes("excede INT + DES")));
 const water={element:"agua",level:2,name:"Congelar"};
 assert.equal(p([fire(1,"Queimar"),water]).errors.length,0);
 assert.ok(p([fire(1,"Queimar"),water,{element:"terra",level:1,name:"Prender"}]).errors.some(x=>x.includes("Elementalista")));
 assert.ok(app.includes('case "magic-add":addMagicComponent'));
 assert.ok(app.includes('case "magic-remove":'));
 assert.ok(html.includes('id="magic-actions"'));
 assert.ok(app.includes("function magicComposerFields("));
 assert.ok(css.includes(".fp-magic-config"));
});

test("fontes elementais têm pesos, preço e capacidade proporcionais; nomes leves preservados",()=>{
 const source=app.slice(app.indexOf("function merchantStoneRow("),app.indexOf("function manualFirearmModels("));
 const row=runInNewContext(source+"\nmerchantStoneRow",{STONE_FOR_SALE:[["Fogo","common"],["Sagrado","rare"]],magicElementId:x=>x.toLowerCase()});
 const state={trade:{stonePrices:{common:12}}};
 for(const [name,base] of [["Fogo",12],["Sagrado",36],["Trevas",20]]){
  const rows=[1,2,3].map(n=>row(name,state,n));
  assert.equal(rows.map(x=>x.priceVT).join(","),[base,2*base,3*base].join(","));
  assert.equal(rows.map(x=>x.load).join(","),"1,2,3");
  assert.equal(rows.map(x=>x.category).join(","),"leve,medio,pesado");
 }
 assert.equal(row("Fogo",state,1).name,"Pedra Elemental de Fogo");
 assert.equal(row("Trevas",state,1).name,"Item Obscuro");
});
test("invocação usa saldo E-T, sem criar concentração de Integridade zero",()=>{
 const source=app.slice(app.indexOf("function registerMagicConcentration("),app.indexOf("function cancelMagicForDamage("));
 const state={concentrations:[]};
 const fn=runInNewContext(source+"\nregisterMagicConcentration",{state,concentrationRows:()=>state.concentrations,getId:()=>"inv",recordedMagicWait:()=>0,arcaneShieldIntegrity:r=>r.E+Math.floor(r.P/2),MAGIC_MANIFESTATIONS:{},MAGIC_MANIFESTATION_EFFECTS:{}});
 const p={opts:{magicModular:{concentrate:true,invocation:true,components:[],elements:["fogo"],heldFoci:[],heldPrimordial:1}}};
 fn(p,{success:true,E:4,P:2,reached:6});assert.equal(state.concentrations[0].integrity,2);
 fn(p,{success:true,E:1,P:2,reached:3});assert.equal(state.concentrations.length,1);
});
