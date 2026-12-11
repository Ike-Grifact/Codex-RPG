import assert from "node:assert/strict";
import test from "node:test";
import {martialFulminanteFor,fulminanteChoices,ambidexterityPlan,martialCharacteristicLimit,martialPlan,martialSkillChoices,selectedMartialSkill,projectileOptions,projectilePlan,resolveMartialCharacteristics} from "../module/martial-plan.mjs";
import {projectileStock,projectileTransfer,storedProjectiles} from "../module/projectile-ammo.mjs";
import {importSiteData} from "../module/creation.mjs";
import {itemLoad} from "../module/equipment-logic.mjs";

const fixture=(skills=[],items=[],attributes={})=>({
 system:{race:"humano",level:10,courage:10,skills,attributes:{forca:3,agilidade:2,destreza:4,vigor:1,...attributes},
  practices:{armas_conjuracao:3}},
 items:new Map(items.map(item=>[item.id,item])),
});
const weapon=(id,name,category="leve",properties=[],system={})=>({
 id,name,system:{kind:"weapon",equipped:true,category,properties,...system},
});
const profile=(success,critical=0)=>({success,critical});
const armor=armorCategory=>({armorCategory});
const aptitude=(group,key)=>({group,key});

test("as características ativas exigem a Perícia do peso real e seus requisitos",()=>{
 const item=weapon("hatchet","Machado Barbado","medio",["Cortante","Enganchar","Muito Leve","Longa"]);
 const mismatched=martialPlan(fixture(["armas-leves","maestria-machados"]),item,armor("pesado"),{characteristic:"Cortante"});
 assert.equal(mismatched.trained,false);
 assert.equal(mismatched.die,6);
 assert.deepEqual(mismatched.characteristics.map(row=>row.enabled),[false,false]);
 assert.deepEqual(mismatched.declaration.passives,["Muito Leve","Longa"]);
 assert.match(mismatched.errors[0],/Armas Médias/);
 const noStrength=martialPlan(fixture(["armas-medias"],[],{forca:0}),item,null,{characteristic:"Enganchar"});
 assert.equal(noStrength.trained,false);
 assert.match(noStrength.errors[0],/Força G1/);
 assert.equal(martialPlan(fixture(["armas-medias"]),item,null).die,10);
});

test("declaração tem custo antecipado, aplica no acerto e não gera outro reembolso no crítico",()=>{
 const item=weapon("sword","Espada Longa","medio",["Cortante","Enganchar"]);
 const {characteristics,declaration}=martialPlan(fixture(["armas-medias"]),item,null,{characteristic:"Cortante"});
 assert.deepEqual(characteristics.map(({name,cost,selected})=>[name,cost,selected]),[
  ["Cortante",1,true],["Enganchar",1,false],
 ]);
 assert.equal(declaration.prepaidCost,1);
 assert.deepEqual(resolveMartialCharacteristics(declaration,profile(false)),{active:[],paidCost:0,errors:[]});
 assert.deepEqual(resolveMartialCharacteristics(declaration,profile(true)),{active:["Cortante"],paidCost:0,errors:[]});
 assert.equal(martialCharacteristicLimit(declaration,profile(true,2)),1);
 assert.deepEqual(resolveMartialCharacteristics(declaration,profile(true,2),["Enganchar"]),{
  active:["Cortante","Enganchar"],paidCost:1,errors:[],
 });
 assert.ok(resolveMartialCharacteristics(declaration,profile(true,2),["Cortante"]).errors.length);
 assert.ok(resolveMartialCharacteristics(declaration,profile(false),["Enganchar"]).errors.length);
});

test("a Especialização da família concede só a primeira gratuidade própria",()=>{
 const item=weapon("mace","Maça de Guerra","medio",["Contundente","Enganchar","Cortante"]);
 const specialized=fixture(["armas-medias","maestria-martelos"]);
 const {declaration,mastery}=martialPlan(specialized,item,null,{characteristic:"Contundente"});
 assert.equal(mastery,"maestria-martelos");
 assert.equal(declaration.prepaidCost,0);
 assert.equal(martialCharacteristicLimit(declaration,profile(true,3)),2);
 assert.deepEqual(resolveMartialCharacteristics(declaration,profile(true,3),["Enganchar","Cortante"]),{
  active:["Contundente","Enganchar","Cortante"],paidCost:2,errors:[],
 });
 const buyButWrongWeight=martialPlan(fixture(["armas-leves","maestria-martelos"]),item,null);
 assert.equal(buyButWrongWeight.mastery,"");
 assert.equal(buyButWrongWeight.trained,false);
 const noDeclaration=martialPlan(specialized,item,null).declaration;
 assert.deepEqual(resolveMartialCharacteristics(noDeclaration,profile(true,2),["Enganchar"]),{
  active:["Enganchar"],paidCost:0,errors:[],
 });
});

test("afinidade automática usa a tabela da arma e não reaplica a mesma condição declarada",()=>{
 const knife=weapon("knife","Faca","leve",["Cortante"]);
 const untrained=fixture(),trained=fixture(["armas-leves"]);
 assert.equal(martialPlan(untrained,knife,armor("medio")).condition.bonusA,1);
 assert.equal(martialPlan(untrained,knife,armor("medio"),{situation:"advantage"}).condition.bonusA,0);
 assert.equal(martialPlan(untrained,knife,armor("pesado"),{situation:"disadvantage"}).condition.bonusA,0);
 assert.equal(martialPlan(untrained,knife,armor("muito-pesado")).condition.bonusA,-1);
 assert.equal(martialPlan(trained,knife,armor("muito-pesado")).condition.bonusA,0);
 assert.equal(martialPlan(trained,knife,armor("muito-pesado")).condition.ignored,true);
 assert.equal(martialPlan(trained,knife,{}).condition.bonusA,0);
 const bow=weapon("bow","Arco Longo","medio",["À Distância"]);
 assert.equal(martialPlan(untrained,bow,armor("leve")).condition.bonusA,-1);
 assert.equal(martialPlan(trained,bow,armor("leve")).condition.bonusA,-1);
 assert.equal(martialPlan(fixture(["armas-longo-alcance"]),bow,armor("leve")).condition.bonusA,0);
 assert.equal(martialPlan(trained,bow,armor("pesado")).condition.bonusA,1);
 assert.equal(martialPlan(trained,bow,armor("pesado"),{useAffinity:false}).condition.bonusA,0);
 assert.equal(martialPlan(trained,bow,armor("pesado"),{situation:"luck"}).condition.bonusA,0);
});

test("Manejo Perfeito substitui o Antecipar do peso por Êxito e Golpe Certo totaliza 2Ê",()=>{
 const sword=weapon("sword","Espada Curta","leve",["Cortante"]);
 const actor=fixture(["armas-leves","maestria-espadas","disciplina-avancada","manejo-perfeito"]);
 const normal=martialPlan(actor,sword,armor("medio")).condition;
 assert.deepEqual([normal.bonusA,normal.bonusE,normal.perfect,normal.certain],[0,1,true,false]);
 const superior=martialPlan(actor,sword,armor("medio"),{situation:"superior"}).condition;
 assert.deepEqual([superior.situation,superior.bonusE,superior.certain],["superior",1,true]);
 const carried=weapon("carried","Espada Curta","leve",["Cortante"],{equipped:false});
 assert.match(martialPlan(actor,carried,armor("medio")).errors[0],/arma equipada/);
});

test("Longo Alcance deixa os efeitos dos projéteis fora das características da arma",()=>{
 const bow=weapon("bow","Arco Longo","medio",["À Distância","Cortante"]);
 const result=martialPlan(fixture(["armas-longo-alcance"]),bow,null,{characteristic:"Cortante"});
 assert.equal(result.declaration.projectileFamily,"arco-longo");
 assert.equal(result.characteristics.length,0);
 assert.equal(result.errors.length,1);
});

const projectileItem=(id,role,family,ammoMix,options={})=>({
 id,name:id,system:{kind:role==="supply"?"ammunition":"container",
  ammoRole:role,ammoFamily:family,ammoMix,position:role==="container"?"quick":"",
  ammo:{value:Object.values(ammoMix??{}).reduce((total,n)=>total+n,0)},...options},
});

test("projéteis compatíveis são declarados e consumidos de um recipiente de acesso rápido",()=>{
 const bow=weapon("bow","Arco Longo","medio",["À Distância"]);
 const quiver=projectileItem("quiver","container","arco-longo",{Cortante:2,Perfurante:4,Cravar:1});
 const notQuick=projectileItem("spare","container","arco-longo",{Cravar:1},{position:""});
 const wrong=projectileItem("small","container","arco-curto",{Cortante:4});
 const actor=fixture(["armas-longo-alcance"],[bow,quiver,notQuick,wrong]);
 assert.deepEqual(projectileOptions(actor,bow).map(({id,type,count,canActivate})=>[id,type,count,canActivate]),[
  ["quiver","Cortante",2,true],["quiver","Perfurante",4,false],["quiver","Cravar",1,true],
 ]);
 assert.match(projectilePlan(actor,bow).errors[0],/compatível/);
 const selected=projectilePlan(actor,bow,{projectileId:"quiver",projectileType:"Cravar",activateProjectile:true});
 assert.equal(selected.prepaidCost,1);
 assert.equal(selected.shot.effect,"Cravar");
 assert.deepEqual(selected.ammoUpdate,{itemId:"quiver",mix:{Cortante:2,Perfurante:4,Cravar:0},value:6});
 assert.equal(quiver.system.ammoMix.Cravar,1);
 assert.match(projectilePlan(actor,bow,{projectileId:"quiver",projectileType:"Perfurante",activateProjectile:true}).errors[0],/efeito ativo/);
});

test("Zarabatana não causa dano e o dardo comum não concede Envenenar",()=>{
 const blowgun=weapon("blowgun","Zarabatana","leve",["À Distância"]);
 const darts=projectileItem("darts","container","zarabatana",{Dardo:4,"Dardo envenenado":2});
 const actor=fixture(["armas-longo-alcance"],[blowgun,darts]);
 const normal=projectilePlan(actor,blowgun,{projectileId:"darts",projectileType:"Dardo"});
 assert.equal(normal.shot.zeroDamage,true);
 assert.equal(normal.shot.effect,"");
 assert.deepEqual(projectilePlan(actor,blowgun,{projectileId:"darts",projectileType:"Dardo envenenado",activateProjectile:true}).shot,{
  itemId:"darts",type:"Dardo envenenado",count:1,effect:"Envenenar",zeroDamage:true,
 });
 assert.ok(projectilePlan(actor,blowgun,{projectileId:"darts",projectileType:"Dardo",activateProjectile:true}).errors.length);
});

test("traslado conserva o saldo dos dois itens e respeita capacidade, tipo e inventário legado",()=>{
 const quiver=projectileItem("quiver","container","arco-curto",{Cortante:18,Perfurante:0});
 const supply=projectileItem("supply","supply","arco-curto",{Cortante:2,Perfurante:8});
 assert.deepEqual(projectileTransfer(quiver,supply,"Perfurante",2),[
  {_id:"supply","system.ammoMix":{Cortante:2,Perfurante:6},"system.ammo.value":8},
  {_id:"quiver","system.ammoMix":{Cortante:18,Perfurante:2},"system.ammo.value":20},
 ]);
 assert.throws(()=>projectileTransfer(quiver,supply,"Perfurante",3),/espaço/);
 assert.throws(()=>projectileTransfer(quiver,supply,"Cravar",1),/compatível/);
 const legacy=projectileItem("legacy","supply","arco-curto",null,{quantity:2,ammo:{value:20}});
 assert.equal(projectileStock(legacy),40);
 assert.equal(storedProjectiles(legacy),null);
 legacy.system.ammo.cartucho="Perfurante";
 assert.deepEqual(storedProjectiles(legacy),{Perfurante:40});
 legacy.flags={"codex-rpg-foundry":{webOriginal:{ammoMix:{Cortante:8,Perfurante:12}}}};
 assert.deepEqual(storedProjectiles(legacy),{Cortante:8,Perfurante:12});
});

test("importação do site preserva a mistura e calcula uma única vez a carga do saldo total",()=>{
 const payload={schema:"codex-html-playtest-v1",character:{schema:"codex-html-playtest-v1",name:"Lia",
  attributes:{destreza:2},items:[
   {name:"Aljava da Lia",type:"outro",catalogId:"Aljava Longa",storageCapacity:20,position:"quick",ammoMix:{Cortante:4,Cravar:2}},
   {name:"Flechas da Lia",type:"outro",catalogId:"Flechas para Arco Longo (20 unidades)",packSize:20,qty:2,
    ammoMix:{Cortante:12,Perfurante:12,Cravar:6}},
  ],
 }};
 const [actor]=importSiteData(payload);
 const [quiver,supply]=actor.items;
 assert.equal(quiver.system.kind,"container");
 assert.equal(quiver.system.position,"quick");
 assert.deepEqual(quiver.system.ammoMix,{Cortante:4,Perfurante:0,Cravar:2});
 assert.equal(quiver.system.ammo.value,6);
 assert.equal(quiver.system.ammo.max,20);
 assert.equal(supply.system.ammo.value,30);
 assert.equal(itemLoad(supply),1.5);
});

test("Ambidestria combina uma arma e um foco com um limite e espera compartilhados",()=>{
 const sword=weapon("sword","Espada Curta","leve",["Cortante"],{hands:1});
 const focus=weapon("focus","Magia de Sangue","leve",[],{kind:"focus"});
 const actor=fixture(["armas-leves","disciplina-avancada","maestria-manejo-duplo"],[sword,focus]);
 const techniques=[{itemId:sword.id,type:"attack",ready:true,courage:1,turns:0},
  {itemId:focus.id,type:"spell",ready:true,courage:2,turns:3}];
 const sources=[aptitude("practice","armas_conjuracao"),aptitude("attribute","inteligencia"),aptitude("attribute","destreza")];
 assert.deepEqual(ambidexterityPlan(actor,{techniques,sources,diceCount:9,spent:2}),{
  errors:[],courage:5,turns:3,manualImpact:true,
 });
 assert.equal(ambidexterityPlan(actor,{techniques,sources,diceCount:10,spent:3}).errors.length,2);
 sword.system.hands=2;
 assert.match(ambidexterityPlan(actor,{techniques,sources}).errors[0],/uma mão/);
 focus.system.equipped=false;
 assert.match(ambidexterityPlan(actor,{techniques,sources}).errors[0],/equipamento compatível/);
});

test("Fulminante habilitado seleciona arma treinada e Pugilismo desarmado",()=>{
 const blade=weapon("sword","Espada","medio",[],{die:10,range:1,grade:1});
 const wrong=weapon("heavy","Montante","pesado",[],{die:12,range:1,grade:1});
 const actor=fixture(["armas-medias","golpe-fulminante"],[blade,wrong]);
 assert.equal(martialFulminanteFor(actor,blade),"golpe-fulminante");
 assert.equal(martialFulminanteFor(actor,wrong),"");
 assert.deepEqual(fulminanteChoices(actor,"golpe-fulminante").map(x=>x.id),["sword"]);
 const pugilist=fixture(["pugilismo","golpe-fulminante"]);
 assert.equal(martialFulminanteFor(pugilist,null),"golpe-fulminante");
});

test("ativação pela Perícia lista efeitos e custos sem confundir arma equipada com efeito declarado",()=>{
 const sword=weapon("sword","Espada Longa","medio",["Cortante","Enganchar","Longa"]);
 const actor=fixture(["armas-medias"],[sword]);
 const options=martialSkillChoices(actor,sword,"armas-medias");
 assert.deepEqual(options.map(x=>[x.label,x.cost]),[["Cortante",1],["Enganchar",1]]);
 assert.equal(selectedMartialSkill(actor,sword,"armas-medias",{}),null);
 assert.equal(selectedMartialSkill(actor,sword,"armas-medias",options[1].options).label,"Enganchar");
 assert.deepEqual(martialSkillChoices(actor,sword,"armas-leves"),[]);
 assert.deepEqual(martialSkillChoices(fixture(["armas-medias","maestria-espadas"]),sword,"armas-medias").map(x=>x.cost),[0,0]);
});
test("Armas de Longo Alcance oferece apenas efeitos de projéteis habilitados",()=>{
 const bow=weapon("bow","Arco Longo","medio",["À Distância"]);
 const quiver=projectileItem("quiver","container","arco-longo",{Cortante:2,Perfurante:4,Cravar:1});
 const actor=fixture(["armas-longo-alcance"],[bow,quiver]);
 const choices=martialSkillChoices(actor,bow,"armas-longo-alcance");
 assert.deepEqual(choices.map(x=>[x.options.projectileType,x.cost]),[["Cortante",1],["Cravar",1]]);
 assert.equal(selectedMartialSkill(actor,bow,"armas-longo-alcance",choices[0].options).options.activateProjectile,true);
 assert.equal(selectedMartialSkill(actor,bow,"armas-longo-alcance",{...choices[0].options,activateProjectile:false}),null);
});

test("efeito escolhido após acerto: falha não cobra, especialização preserva gratuidade e crítico não duplica reembolso",()=>{
 const declaration={postHit:true,candidates:["Cortante","Enganchar","Contundente"]};
 assert.deepEqual(resolveMartialCharacteristics(declaration,profile(false)),{active:[],paidCost:0,errors:[]});
 assert.ok(resolveMartialCharacteristics(declaration,profile(false),[],"Cortante").errors.length);
 assert.ok(resolveMartialCharacteristics(declaration,{success:null,comparisonPending:true},[],"Cortante").errors.length);
 assert.equal(resolveMartialCharacteristics(declaration,profile(true),[],"Cortante").paidCost,1);
 assert.equal(resolveMartialCharacteristics({...declaration,mastery:"maestria"},profile(true),[],"Cortante").paidCost,0);
 assert.equal(resolveMartialCharacteristics(declaration,profile(true,2),["Enganchar"],"Cortante").paidCost,2);
 assert.ok(resolveMartialCharacteristics(declaration,profile(true),["Enganchar"],"Cortante").errors.length);
 assert.equal(resolveMartialCharacteristics({...declaration,projectileCandidate:"Cortante",candidates:["Cortante"]},profile(true,2),[],"Cortante").paidCost,1);
});
