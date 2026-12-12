import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {G1_CATALOG as foundryCatalog} from "../foundry-prototype/module/catalog.mjs";

const browserContext={window:{}};
runInNewContext(readFileSync(new URL("./catalog.js",import.meta.url),"utf8"),browserContext);
const siteCatalog=JSON.parse(JSON.stringify(browserContext.window.CODEX_G1_CATALOG));

const byName=name=>{
 const item=siteCatalog.find(entry=>entry.name===name);
 assert.ok(item,"Item ausente do catálogo: "+name);
 return item;
};

test("Catálogo web e Foundry: preservar campos comuns e exceções explícitas de revisão",()=>{
 // DECISOES: retirada da antiga Ruptura física; v0.217; focos prontos em
 // revisão; conteúdo dos kits de 07/12; flecha Cravar experimental.
 const properties={"Punhal":[],"Kunai":["Muito Leve"],"Espada Longa":["Cortante"],"Lança":["Longa","Cravar"],"Lança de Arremesso":["Cravar"],"Martelo de Guerra":["Contundente"],"Katana":["Cortante"]};
 const prices={"Armadura Média":10,"Armadura Pesada":15};
 const focusNames=new Set(["Varinha G1","Cetro Leve G1","Cetro Médio G1","Cetro Pesado G1","Foco de Magia Leve G1"]);
 const descriptionChanges=new Map([["Katana",/Cortante no cadastro atual; distribuição de Perfurante em revisão/],["Lança de Arremesso",/Cravar somente em arremesso habilitado/],["Kit de Medicina",/ervas medicinais/],["Pederneira",/material para produzir tochas/],["Kit de Explorador",/material para tochas/],["Flechas para Arco Longo (20 unidades)",/Cravar.*playtest/]]);
 for(const item of foundryCatalog){
  const web=byName(item.name),actual={...web},expected={...item};
  assert.ok(Number.isFinite(web.load)&&web.load>=0,"Carga web: "+item.name);
  delete actual.load;
  if(Object.hasOwn(properties,item.name))expected.properties=properties[item.name];
  if(Object.hasOwn(prices,item.name))expected.priceVT=prices[item.name];
  if(focusNames.has(item.name)){
   expected.priceFormula="Preço de playtest confirmado pela mesa";
   assert.match(web.description,/não concede perícia/i);
   delete actual.description;delete expected.description;
  }
  if(descriptionChanges.has(item.name)){
   assert.match(web.description,descriptionChanges.get(item.name));
   delete actual.description;delete expected.description;
  }
  if(item.kind==="kit"){
   assert.ok(Array.isArray(web.kitContents)&&web.kitContents.length>0,item.name);
   delete actual.kitContents;delete actual.kitExamples;
  }
  if(["Aljava Longa","Flechas para Arco Longo (20 unidades)"].includes(item.name))expected.ammoTypes=["Cortante","Perfurante","Cravar"];
  assert.deepEqual(actual,expected,"Divergência não registrada: "+item.name);
 }
 assert.deepEqual(siteCatalog.filter(x=>!foundryCatalog.some(y=>y.name===x.name)).map(x=>x.name),["Armadura Muito Pesada"]);
 assert.equal(byName("Armadura Muito Pesada").priceVT,40);
});

test("v0.65: armas G1 com uma característica têm VT de playtest ajustado",()=>{
 const expected={
  "Faca":2,"Punhal":2,"Espada Curta":2,"Maça Curta":2,"Chicote":2,
  "Espada Larga":4,"Lança de Arremesso":6,
  "Martelo de Guerra":6,"Marreta":7,
  "Espada Longa":5,"Lança":5,"Machado Barbado":6,
  "Machado de Guerra":8,"Montante":9
 };
 for(const [name,price] of Object.entries(expected)){
  assert.equal(byName(name).priceVT,price,name);
 }
 // Espada Longa e Martelo de Guerra preservam os preços após retirada da propriedade antiga.
 for(const item of siteCatalog.filter(entry=>entry.kind==="weapon"&&entry.range===1&&entry.properties.length===1&&entry.priceVT!=null&&!["Espada Longa","Martelo de Guerra"].includes(entry.name))){
  assert.ok(item.priceVT<=({leve:2,medio:4,pesado:7})[item.category],"Preço sem diferencial para "+item.name);
 }
});

test("Preços de disparo, defesa e pendências conforme v0.217",()=>{
 for(const [name,price] of [["Arco Curto",4],["Arco Longo",6],["Besta de uma mão",5],["Besta de duas mãos",6],["Besta Pesada",9],["Zarabatana",3],["Escudo Médio",5],["Armadura Leve",5],["Armadura Média",10],["Armadura Pesada",15],["Armadura Muito Pesada",40]]){
  assert.equal(byName(name).priceVT,price,name);
 }
 for(const name of ["Cetro Médio G1"]){
  assert.equal(byName(name).priceVT,null,name+" continua pendente");
 }
 assert.deepEqual(byName("Espada Longa").properties,["Cortante"]);
 assert.equal(byName("Lança de Arremesso").range,8);
 assert.equal(byName("Espada Larga").die,10);
});

test("Playtest: Martelo de Guerra Médio d10, Azagaia, cajados e bastões revisados",()=>{
 assert.deepEqual([byName("Martelo de Guerra").category,byName("Martelo de Guerra").die,byName("Martelo de Guerra").weight],["medio",10,0.5]);
 assert.deepEqual(byName("Martelo de Guerra").properties,["Contundente"]);
 assert.deepEqual(byName("Lança de Arremesso").properties,["Cravar"]);
 assert.ok(byName("Lança de Arremesso").aliases.includes("Azagaia"));
 for(const [name,vt] of [["Cajado Médio",6],["Bastão Médio",4],["Cajado Pesado",6],["Bastão Pesado",7]])assert.equal(byName(name).priceVT,vt,name);
});
test("Integridade corrigida: armaduras e escudos físicos",()=>{
 for(const [name,max] of [["Roupas Simples",2],["Armadura Leve",4],["Armadura Média",8],["Armadura Pesada",12],["Armadura Muito Pesada",17],
  ["Escudo Leve",2],["Escudo Médio",3],["Escudo Pesado",4]]){
  assert.equal(byName(name).integrity.max,max,name);
  assert.equal(byName(name).integrity.value,max,name);
 }
});
test("Munições, porta-munições e instrumentos com os preços aprovados",()=>{
 for(const [name,vt,packSize] of [
  ["Flechas (20 unidades)",5,20],["Virotes (20 unidades)",5,20],
  ["Munição de Revólver Leve (1 unidade)",1,1],["Munição de Revólver Média (1 unidade)",1,1],["Munição de Revólver Pesada (1 unidade)",2,1]
 ]){
  const item=byName(name);assert.equal(item.kind,"ammunition");assert.equal(item.priceVT,vt);assert.equal(item.packSize,packSize);
  assert.equal(item.category,"leve");assert.equal(item.weight,0.125);
 }
 for(const name of ["Aljava","Estojo de Virotes"]){
  const item=byName(name);assert.equal(item.priceVT,5);assert.equal(item.storageCapacity,20);
 }
 assert.equal(byName("Bandoleira").priceVT,5);
 assert.equal(byName("Instrumento Musical Médio (à escolha)").priceVT,10);
 assert.equal(byName("Instrumento Musical Médio (à escolha)").category,"medio");
});
test("Focos prontos em revisão: sem preço automático ou compra gratuita",()=>{
 for(const name of ["Varinha G1","Foco de Magia Leve G1","Cetro Leve G1","Cetro Médio G1","Cetro Pesado G1"]){
  const x=byName(name);
  assert.equal(x.priceVT,null);
  assert.equal(x.priceFormula,"Preço de playtest confirmado pela mesa");
  assert.match(x.description,/10\/30 VT/);
  assert.match(x.description,/não concede perícia/i);
  if(name.startsWith("Cetro"))assert.deepEqual(x.properties,["Contundente","Elemental"]);
 }
});
test("Katana e Naginata: preço e categoria definidos, dado e mãos pendentes",()=>{
 for(const [name,reference] of [["Katana","Espada Longa"],["Naginata","Lança"]]){
  const x=byName(name);
  assert.equal(x.priceVT,byName(reference).priceVT);assert.equal(x.category,"medio");assert.equal(x.weight,0.5);
  assert.equal(x.status,"PENDENTE");assert.equal(x.die,0);
  // O campo hands legado não aprova empunhadura nem torna o item comprável.
  assert.match(x.description,/empunhadura pendentes/);
 }
 assert.deepEqual(byName("Katana").properties,["Cortante"]);
 assert.deepEqual(byName("Naginata").properties,["Longa","Cortante"]);
 assert.equal(byName("Naginata").range,2);
 const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
 const start=app.indexOf("function merchantAvailable("),end=app.indexOf("\nfunction ",start+10);
 assert.ok(start>=0&&end>start);
 const available=runInNewContext(app.slice(start,end)+"\nmerchantAvailable",{catalogPurchaseRows:x=>[x]});
 for(const name of ["Katana","Naginata"])assert.equal(available(byName(name),{level:1}),false);
 assert.equal(available(byName("Espada Longa"),{level:1}),true);
 const foundry=readFileSync(new URL("../foundry-prototype/module/sheet.mjs",import.meta.url),"utf8");
 assert.ok(foundry.includes('row.status==="PENDENTE"'));
});

test("Novos preços leves e instrumentos por porte aprovados",()=>{
 for(const [name,vt] of [["Cajado Leve",4],["Bastão Leve",2],["Luvas",2]])assert.equal(byName(name).priceVT,vt,name);
 for(const [name,vt,category,weight] of [["Instrumento Musical Leve (à escolha)",5,"leve",0.125],["Instrumento Musical Médio (à escolha)",10,"medio",0.5],["Instrumento Musical Grande (à escolha)",15,"pesado",1]]){
  const v=byName(name);assert.equal(v.priceVT,vt);assert.equal(v.category,category);assert.equal(v.weight,weight);
 }
});
test("Ferramentas e kits básicos são leves; kits não dão armas",()=>{
 const kits=siteCatalog.filter(x=>x.kind==="kit");assert.equal(kits.length,16);
 for(const kit of kits.filter(x=>x.name!=="Kit de Explorador")){
  assert.equal(kit.category,"leve",kit.name);assert.equal(kit.weight,0.125,kit.name);
  assert.equal(kit.priceVT,["Kit de Alquimia","Kit de Medicina","Kit de Engenharia"].includes(kit.name)?7:5,kit.name);
  assert.equal(kit.die,0,kit.name);assert.equal(kit.properties.length,0,kit.name);
 }
 const explorer=byName("Kit de Explorador");assert.equal(explorer.priceVT,9);assert.equal(explorer.category,"medio");
 assert.equal(explorer.includedItems.length,6);
 assert.equal(siteCatalog.length,100);
});
test("Aventureiro: preços proporcionais, a maioria leve",()=>{
 for(const name of ["Mochila","Bolsa de Cintura","Corda","Gancho de Escalada","Tocha","Lampião","Óleo para Lampião","Pederneira","Cantil","Ração de Viagem","Cobertor","Frasco Vazio","Bolsa de Componentes","Papel ou Pergaminho","Tinta e Pena"]){
  const item=byName(name);assert.equal(item.category,"leve",name);assert.equal(item.weight,0.125,name);assert.ok(item.priceVT>0,name);
 }
 for(const name of ["Saco de Dormir","Tenda"]){const x=byName(name);assert.equal(x.category,"medio");assert.equal(x.weight,0.5)}
 assert.equal(byName("Corda").priceVT,2);assert.equal(byName("Pederneira").priceVT,1);assert.equal(byName("Lampião").priceVT,3);
});


test("Zarabatana e dardos: somente veneno, preços e dado preservados",()=>{
 const w=byName("Zarabatana"),d=byName("Dardos de Zarabatana (20 unidades)");
 assert.deepEqual(w.properties,["À Distância","Envenenar"]);assert.deepEqual(d.properties,[]);
 assert.equal(w.die,6);assert.equal(w.priceVT,3);assert.equal(d.priceVT,2);assert.equal(d.packSize,20);assert.equal(d.category,"muito-leve");assert.equal(d.weight,.0125);
 assert.match(w.description,/sem Cortante, Perfurante, dano à Integridade/i);
 const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
 assert.ok(app.includes("const fulminanteDamageBasic=poisonOnly?0:success&&p.opts.fulminante?E+P:damageBasic;"));
 const comparator=readFileSync(new URL("../simulador-combate/app.mjs",import.meta.url),"utf8");
 assert.ok(comparator.includes("integrityDamage:g1||poisonOnly?0:"));
});


test("Kits por modelo: capacidade 20, mistura, preços e pesos de lote",()=>{
 for(const [weapon,price,weight] of [["Arco Curto",14,.0125],["Arco Longo",16,.125],["Besta de uma mão",15,.0125],["Besta de duas mãos",16,.125],["Besta Pesada",19,.125],["Zarabatana",10,.0125]]){
  const w=byName(weapon),a=byName(w.kitAmmo),q=byName(w.kitContainer);
  assert.equal(w.kitPriceVT,price);assert.equal(w.priceVT+a.priceVT+q.priceVT,price);assert.equal(a.weight,weight);assert.equal(a.packSize,20);assert.equal(q.storageCapacity,20);assert.equal(q.ammoFamily,a.ammoFamily);
 }
 const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
 const fragment=app.slice(app.indexOf("function ammoTypesFor("),app.indexOf("function chooseAmmoMix("));
 const h=new Function(fragment+"return {ammoCount,normalizeAmmoMix,moveAmmoMix};")();
 assert.equal(h.ammoCount(h.normalizeAmmoMix({Cortante:15,Perfurante:15},"arco-curto")),20);
 const r=h.moveAmmoMix({Cortante:10,Perfurante:10},{Cortante:5,Perfurante:10},["Cortante","Perfurante"]);
 assert.equal(r.moved,5);assert.equal(h.ammoCount(r.to),20);assert.equal(h.ammoCount(r.from),15);
 assert.equal(h.ammoCount(r.to)+h.ammoCount(r.from),35);
});


test("Consulta marcial: oito modelos documentados, sem compra de registros incompletos",()=>{const review=browserContext.window.CODEX_MARTIAL_REVIEW;assert.equal(review.models.length,7);assert.equal(siteCatalog.filter(x=>x.kind==="firearm").length,1);assert.equal(new Set([...review.models.map(x=>x.name),...siteCatalog.filter(x=>x.kind==="firearm").map(x=>x.name)]).size,8);assert.equal(review.ammo.length,7);for(const x of [...review.models,...review.ammo,...review.other]){assert.equal(x.purchasable,false);assert.equal(x.priceVT,null);assert.ok(!siteCatalog.some(y=>y.name===x.name));}const book=readFileSync(new URL("../livro.html",import.meta.url),"utf8");assert.ok(book.includes('id="catalogo-marcial-revisao"'));for(const x of review.models)assert.ok(book.includes(x.name));});

test("Flechas Cravar: estoque exclusivo do Arco Longo e compatibilidade de fichas",()=>{
 const js=readFileSync(new URL("./app.js",import.meta.url),"utf8");
 const source=js.slice(js.indexOf("function projectileFamily("),js.indexOf("function catalogPurchaseRows("));
 const h=runInNewContext(source+";({projectileFamily,shotChoices,planShot,ammoTypesFor,normalizeAmmoMix,moveAmmoMix,chooseAmmoMix,ammoCount})",{prompt:(()=>{const q=["7","8"];return()=>q.shift()??null;})(),toast:()=>{}});
 for(const family of ["arco-curto","besta-1m","besta-2m","zarabatana"])assert.ok(!h.ammoTypesFor(family).includes("Cravar"));
 assert.equal(h.ammoTypesFor("arco-longo").includes("Cravar"),true);
 assert.equal(h.ammoCount(h.chooseAmmoMix("arco-longo")),20);
 assert.equal(h.normalizeAmmoMix({Cortante:7,Perfurante:13},"arco-longo").Cravar,0);
 assert.equal(h.normalizeAmmoMix({Cortante:7,Perfurante:5,Cravar:8},"arco-longo").Cravar,8);
 assert.equal(h.ammoCount(h.normalizeAmmoMix({Cortante:7,Perfurante:5,Cravar:90},"arco-longo")),20);
 const box={id:"a",name:"Aljava Longa",ammoRole:"container",ammoFamily:"arco-longo",position:"quick",ammoMix:{Cortante:7,Perfurante:5,Cravar:8}};
 const long={name:"Arco Longo"};
 assert.equal(h.shotChoices([box],long).length,3);
 assert.equal(h.shotChoices([box],{name:"Arco Curto"}).length,0);
 assert.equal(h.shotChoices([box],{name:"Besta de duas mãos"}).length,0);
 assert.equal(h.shotChoices([{...box,position:"bag"}],long).length,0);
 const shot=h.planShot([box],long,"a","Cravar");
 assert.ok(shot.ok);assert.equal(shot.shot.remaining,7);assert.equal(box.ammoMix.Cravar,8);
 assert.equal(h.planShot([box],long,"a","Cravar",9).ok,false);
 const move=h.moveAmmoMix({Cravar:8},{Cortante:15},h.ammoTypesFor("arco-longo"));
 assert.equal(move.moved,5);assert.equal(move.to.Cravar,5);assert.equal(move.from.Cravar,3);
 const prepare=js.slice(js.indexOf("function prepareShot()"),js.indexOf("// A prévia usa as fontes"));
 const draft={mode:"armas",base:{key:"armas_conjuracao"},equipmentId:"w",shotChoice:"a|Cravar",shotActivate:true};
 const state={items:[{...long,id:"w",equipped:true},box]};
 const plan=(d,owned=true)=>runInNewContext(prepare+";prepareShot()",{draft:d,state,ownsSkill:()=>owned,skillReq:()=>false,projectileFamily:h.projectileFamily,planShot:h.planShot});
 assert.ok(plan(draft).ok);assert.equal(plan(draft).cost,1);assert.equal(plan(draft).effect,"Cravar");
 assert.equal(plan(draft,false).ok,false);
 assert.equal(plan({...draft,multipleShotCost:1}).ok,false);
 assert.equal(plan({...draft,shotActivate:false}).cost,0);
 assert.equal(plan({...draft,shotChoice:"a|Perfurante"}).ok,false);
 assert.deepEqual(siteCatalog.filter(x=>x.ammoTypes?.includes("Cravar")).map(x=>x.name).sort(),["Aljava Longa","Flechas para Arco Longo (20 unidades)"].sort());
});
