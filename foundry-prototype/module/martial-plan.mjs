import {druidWeight} from "./druidic-core.mjs";
import {skillDetails} from "./advancement.mjs";
import {equippedDie, equipmentHands} from "./equipment-logic.mjs";
import {affinity, SITUATIONS} from "./rules.mjs";
import {canUseTechnique} from "./techniques.mjs";
import {projectileCount,projectileStorage,storedProjectiles,weaponProjectileFamily as projectileFamily} from "./projectile-ammo.mjs";

const weightSkills={leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"};
const standardDice={leve:6,medio:10,pesado:12};
const untrainedDice={6:4,10:6,12:10};
const activeProperties=new Set(["Contundente","Cortante","Perfurante","Cravar","Enganchar","Elemental","Explosivo"]);
const passives=new Set(["Longa","Precisa","Silenciosa","Barulhenta","Muito Leve"]);
const textKey=value=>String(value??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
const keyOf=item=>textKey(item?.system.catalogId||item?.name);
const validCategory=category=>category==="muito-leve"?"leve":category;
const physicalWeapon=item=>["weapon","firearm"].includes(item?.system.kind);

const projectileWeights={
 "arco-curto":{leve:-1,medio:1,pesado:0},
 "arco-longo":{leve:-1,medio:0,pesado:1},
 "besta-1m":{leve:0,medio:0,pesado:0},
 "besta-2m":{leve:-1,medio:0,pesado:1},
};
const weaponFamilies=[
 [/martelo|marreta|maca|clava/,"maestria-martelos"],
 [/besta/,"maestria-bestas"],[/arco/,"maestria-arcos"],
 [/adaga|faca|punhal|kunai/,"maestria-adagas"],[/espada|katana|montante/,"maestria-espadas"],
 [/machado/,"maestria-machados"],[/lanca|azagaia|naginata|alabarda/,"maestria-hastes"],
 [/chicote/,"maestria-chicotes"],[/cajado|bastao/,"maestria-cajados"],
 [/luva|manopla|soqueira|punho/,"maestria-punhos"],[/funda|zarabatana/,"maestria-longo-alcance"],
 [/dardo|shuriken|arremesso/,"maestria-arremessos"],
];

function weaponTraining(item, thrown){
 if(!item)return "";
 if(item.system.kind==="firearm")return "armas-fogo";
 if(!thrown&&(projectileFamily(item)||item.system.properties?.includes("À Distância")))return "armas-longo-alcance";
 return weightSkills[validCategory(item.system.category)]||"";
}

function masteryFor(system,item,trained,thrown){
 if(!trained||!item)return "";
 const id=item.system.kind==="firearm"?"maestria-armas-fogo":
  thrown?"maestria-arremessos":weaponFamilies.find(([pattern])=>pattern.test(keyOf(item)))?.[1];
 if(!id||!canUseTechnique(system,id))return "";
 if(id==="maestria-punhos"&&!canUseTechnique(system,"pugilismo"))return "";
 if(id==="maestria-arremessos"&&!canUseTechnique(system,"maestria-arremesso-armas"))return "";
 return id;
}

function whyTrainingBlocked(system,id){
 if(!id)return "Peso ou família sem habilitação definida.";
 const skill=skillDetails(system,id);
 if(!skill.owned)return "Adquira "+skill.name+" para ativar.";
 return skill.blocker||"Os requisitos de utilização da Perícia não estão satisfeitos.";
}

function naturalAffinity(item,target){
 if(!item)return {delta:0,reason:"Sem arma equipada."};
 if(!target?.armorCategory)return {delta:0,reason:"Sem armadura ou peso confirmado para calcular afinidade."};
 const attackWeight=validCategory(item.system.category);
 const defenseWeight=target.armorCategory==="muito-pesado"?"pesado":validCategory(target.armorCategory);
 if(!standardDice[defenseWeight])return {delta:0,reason:"Categoria de armadura sem afinidade definida."};
 const family=projectileFamily(item);
 if(family){
  const delta=/^besta pesada/.test(keyOf(item))?undefined:projectileWeights[family]?.[defenseWeight];
  return delta===undefined?{delta:0,reason:"Afinidade deste projétil a critério do Narrador."}:{delta,reason:"Afinidade da arma de longo alcance."};
 }
 if(item.system.kind==="firearm"){
  const name=keyOf(item);
  if(/sniper/.test(name))return {delta:1,reason:"Afinidade da arma de fogo."};
  if(/shotgun|escopeta/.test(name))return {delta:Number(defenseWeight==="leve"),reason:"Afinidade da arma de fogo."};
  if(/revolver|pistola|metralhadora|lanca.granadas/.test(name))return {delta:-Number(defenseWeight==="leve"),reason:"Afinidade da arma de fogo."};
  return {delta:0,reason:"Afinidade deste modelo a critério do Narrador."};
 }
 if(!standardDice[attackWeight]||item.system.properties?.includes("À Distância"))
  return {delta:0,reason:"Afinidade desta arma a critério do Narrador."};
 return {delta:affinity(attackWeight,defenseWeight),reason:"Afinidade entre arma e armadura."};
}

function attackCondition(system,item,target,trained,{situation,thrown,useAffinity}){
 const base=SITUATIONS[situation]||SITUATIONS.neutral;
 const formWeight=!item&&druidWeight(system);
 const targetWeight=target?.armorCategory==="muito-pesado"?"pesado":validCategory(target?.armorCategory);
 const natural=!useAffinity?{delta:0,reason:"Afinidade decidida pelo Narrador."}:formWeight&&standardDice[targetWeight]?{delta:affinity(formWeight,targetWeight),reason:"Afinidade do ataque natural da forma."}:naturalAffinity(item,target);
 const ignored=natural.delta<0&&trained;
 const delta=ignored?0:natural.delta;
 const melee=item?.system.kind==="weapon"&&!thrown&&!projectileFamily(item)&&
  !(item.system.range>2)&&!item.system.properties?.includes("À Distância");
 const perfect=delta===1&&melee&&canUseTechnique(system,"manejo-perfeito");
 const certain=perfect&&situation==="superior";
 // Uma mesma Vantagem/Desvantagem simples marcada na preparação só entra uma vez.
 const bonusA=perfect||situation==="luck"||delta===base.a?0:delta;
 const bonusE=perfect&&situation!=="luck"&&base.e<2?1:0;
 return {situation,bonusA,bonusE,perfect,certain,ignored,reason:natural.reason};
}

function weaponProperties(item,thrown){
 const category=validCategory(item.system.category),properties=[...new Set(item.system.properties??[])];
 const firearm=item.system.kind==="firearm";
 const candidates=projectileFamily(item)?[]:properties.filter(name=>activeProperties.has(name)&&
  !(firearm&&name==="Perfurante")&&(name!=="Cravar"||!firearm&&["medio","pesado"].includes(category)&&
  (!/azagaia|lanca de arremesso/.test(keyOf(item))||thrown)));
 const passive=properties.filter(name=>passives.has(name)||(firearm&&name==="Perfurante"));
 return {candidates,passive};
}

/** Snapshot used unchanged between the GM's preparation and adjudication. */
export function martialPlan(actor,item,target,{situation="neutral",characteristic="",thrown=false,useAffinity=true}={}){
 const system=actor.system,errors=[];
 if(druidWeight(system)&&item)errors.push("A forma animal utiliza ataques naturais, sem arma equipada.");
 const id=weaponTraining(item,thrown),trained=Boolean(id&&canUseTechnique(system,id));
 const baseDie=physicalWeapon(item)?Number(item.system.die)||standardDice[validCategory(item.system.category)]||0:0;
 const heavyFirearm=item?.system.kind==="firearm"&&item.system.grade>=4;
 const canUseHeavy=!heavyFirearm||canUseTechnique(system,"armas-fogo-pesadas");
 const eligible=physicalWeapon(item)&&item.system.equipped&&Boolean(equippedDie(actor,item,"armas"))&&
  (item.system.kind!=="firearm"||trained&&canUseHeavy);
 const mastery=eligible?masteryFor(system,item,trained,thrown):"";
 if(item&&!eligible)errors.push(!canUseHeavy?whyTrainingBlocked(system,"armas-fogo-pesadas"):
  "Escolha uma arma equipada, habilitada para este ataque.");
 const {candidates,passive}=eligible?weaponProperties(item,thrown):{candidates:[],passive:[]};
 const asThrown=thrown&&canUseTechnique(system,"maestria-arremesso-armas");
 const canDeclare=trained&&(!thrown||asThrown);
 const reason=canDeclare?"":trained?"O arremesso desta característica exige Perícia em Arremesso.":whyTrainingBlocked(system,id);
 const characteristics=candidates.map(name=>({name,cost:Number(!mastery),enabled:canDeclare,reason,selected:name===characteristic}));
 const primary=canDeclare&&candidates.includes(characteristic)?characteristic:"";
 if(characteristic&&!primary)errors.push(reason||"A arma escolhida não oferece essa característica ativa.");
 const hitCost=primary&&thrown?Number(!mastery):0;
 return {
  die:eligible?(trained?baseDie:untrainedDice[baseDie]??0):0,
  weight:druidWeight(system)||item?.system.category||"",trained,skill:id,mastery,characteristics,errors,
  condition:attackCondition(system,eligible?item:null,target,trained,{situation,thrown,useAffinity}),
  declaration:{weaponId:eligible?item.id:"",primary,prepaidCost:primary&&!thrown?Number(!mastery):0,
   hitCost,mastery,candidates:canDeclare?candidates:[],passives:passive,projectileFamily:eligible?projectileFamily(item):""},
 };
}

export function martialCharacteristicLimit(declaration,result){
 if(!result.success||!result.critical||declaration.postHit&&declaration.projectileCandidate)return 0;
 return Math.max(0,Math.min(declaration.candidates.length,declaration.mastery?3:2)-Number(Boolean(declaration.primary||declaration.postHit)));
}

export function resolveMartialCharacteristics(declaration,result,extras=[],primary=""){
 if(declaration.postHit){
  const chosen=[primary,...extras].filter(Boolean),max=result.critical&&!declaration.projectileCandidate?(declaration.mastery?3:2):1;
  if(chosen.length&&(!result.success||!primary||chosen.length>max||new Set(chosen).size!==chosen.length||chosen.some(name=>!declaration.candidates.includes(name))))return {active:[],paidCost:0,errors:["Escolha características habilitadas, distintas e somente após o acerto."]};
  const free=declaration.projectileCandidate?0:Number(Boolean(declaration.mastery)); // O crítico já possui recuperação própria; não acumular nova gratuidade.
  return {active:chosen,paidCost:Math.max(0,chosen.length-free),errors:[]};
 }
 const chosen=extras.filter(Boolean),errors=[];
 const active=result.success&&declaration.primary?[declaration.primary]:[];
 const max=Math.max(0,martialCharacteristicLimit(declaration,result));
 if(chosen.length>max||new Set(chosen).size!==chosen.length||
    chosen.some(name=>name===declaration.primary||!declaration.candidates.includes(name))){
  errors.push("Escolha características distintas, habilitadas e dentro do limite do crítico.");
  return {active,paidCost:0,errors};
 }
 // A característica declarada já foi debitada, quando aplicável. Um crítico tem apenas sua recuperação normal.
 const paidCost=result.success?(declaration.hitCost??0)+Math.max(0,chosen.length-Number(!declaration.primary)):0;
 return {active:[...active,...chosen],paidCost,errors};
}

const projectileEffect={Cortante:"Cortante",Cravar:"Cravar","Dardo envenenado":"Envenenar"};

export function projectileOptions(actor,item){
 const family=projectileFamily(item);
 if(!family)return [];
 const trained=canUseTechnique(actor.system,"armas-longo-alcance");
 return [...actor.items.values()].flatMap(container=>{
  const storage=projectileStorage(container);
  if(storage?.role!=="container"||!storage.quick||storage.family!==family)return [];
  const mix=storedProjectiles(container);
  if(projectileCount(mix)>storage.capacity)return [];
  return Object.entries(mix??{}).filter(([,count])=>count>0).map(([type,count])=>({
   id:container.id,type,count,label:container.name+" · "+type+" ("+count+")",
   canActivate:trained&&Object.hasOwn(projectileEffect,type),
  }));
 });
}

export function projectilePlan(actor,item,{projectileId="",projectileType="",activateProjectile=false}={}){
 const family=projectileFamily(item);
 if(!family)return {family,shot:null,prepaidCost:0,ammoUpdate:null,errors:[]};
 const choices=projectileOptions(actor,item);
 const choice=projectileId||projectileType?choices.find(row=>row.id===projectileId&&row.type===projectileType):
  choices.length===1?choices[0]:null;
 const errors=[];
 if(!choice)errors.push("Selecione um projétil compatível em um recipiente de acesso rápido.");
 else if(activateProjectile&&!choice.canActivate)errors.push("A ativação exige Armas de Longo Alcance e um projétil com efeito ativo.");
 if(errors.length)return {family,shot:null,prepaidCost:0,ammoUpdate:null,errors};
 const {id,type}=choice;
 const mix={...storedProjectiles(actor.items.get(id)),[type]:choice.count-1};
 return {family,shot:{itemId:id,type,count:1,effect:activateProjectile?projectileEffect[type]:"",zeroDamage:family==="zarabatana"},
  prepaidCost:Number(activateProjectile),ammoUpdate:{itemId:id,mix,value:projectileCount(mix)},errors};
}

export function martialFulminanteFor(actor,item,{thrown=false}={}){
 if(!item)return !thrown&&!actor.system.transformation?.kind&&canUseTechnique(actor.system,"pugilismo")&&canUseTechnique(actor.system,"golpe-fulminante")?"golpe-fulminante":"";
 if(item.system.kind!=="weapon"||!equippedDie(actor,item,"armas")||!canUseTechnique(actor.system,weaponTraining(item,thrown)))return "";
 const ranged=Boolean(thrown||projectileFamily(item)||item.system.properties?.includes("À Distância"));
 if(thrown&&!canUseTechnique(actor.system,"maestria-arremesso-armas"))return "";
 if(!ranged&&item.system.range>2)return "";
 const id=ranged?"disparo-fulminante":"golpe-fulminante";
 return canUseTechnique(actor.system,id)?id:"";
}

/** Two declared techniques share a single pool and can leave mixed effects for the GM. */
export function ambidexterityPlan(actor,{techniques=[],sources=[],diceCount=0,spent=0}={}){
 const errors=[];
 if(!canUseTechnique(actor.system,"maestria-manejo-duplo"))errors.push("Ambidestria indisponível com as Aptidões e Perícias atuais.");
 if(techniques.length!==2)errors.push("Escolha duas técnicas compatíveis para uma única ação.");
 const items=techniques.map(({itemId})=>itemId?actor.items.get(itemId):null);
 const kinds={attack:["weapon","firearm"],spell:["focus"],shield:["shield","focus"]};
 const handSlots=techniques.map((technique,index)=>{
  const item=items[index];
  if(!Object.hasOwn(kinds,technique.type)||!technique.ready||
     (technique.itemId&&(!item?.system.equipped||!kinds[technique.type].includes(item.system.kind)))){
   errors.push("Cada técnica precisa estar habilitada e usar equipamento compatível nas mãos.");
  }
  return item?Math.max(1,equipmentHands(item)):1;
 });
 const itemIds=items.filter(Boolean).map(item=>item.id);
 const occupied=[...actor.items.values()].filter(item=>item.system.equipped&&!itemIds.includes(item.id))
  .reduce((hands,item)=>hands+equipmentHands(item),0);
 if(occupied+handSlots.reduce((n,hands)=>n+hands,0)>2||new Set(itemIds).size!==itemIds.length)
  errors.push("A combinação precisa de uma mão livre ou um equipamento de uma mão para cada técnica.");
 const discipline=sources.filter(({group,key})=>group==="practice"&&key==="armas_conjuracao").length;
 if(!discipline||sources.length<2||sources.length>3||!sources.some(({group})=>group==="attribute"))
  errors.push("Combine Disciplina com um Atributo e até três Aptidões pertinentes.");
 const costs=techniques.map(({courage=0,turns=0})=>({courage,turns}));
 if(costs.some(({courage,turns})=>![courage,turns].every(value=>Number.isSafeInteger(value)&&value>=0)))
  errors.push("Os custos e os tempos das técnicas devem ser inteiros não negativos.");
 const courage=costs.reduce((sum,cost)=>sum+cost.courage,spent);
 if(courage>5||courage>actor.system.courage)errors.push("A combinação excede a Coragem disponível ou o limite de 5 por turno.");
 if(diceCount>9)errors.push("A pilha compartilhada excede nove dados.");
 return {errors,courage,turns:Math.max(0,...costs.map(cost=>cost.turns)),manualImpact:true};
}

// Mesma habilitação usada no compositor e na autoridade do Narrador.
export function fulminanteChoices(actor,id){
 const choices=[...actor.items.values()].filter(item=>martialFulminanteFor(actor,item)===id).map(item=>({id:item.id,name:item.name}));
 if(martialFulminanteFor(actor,null)===id)choices.push({id:"",name:"Desarmado · Pugilismo"});
 return choices;
}

// A Perícia de armas declara o efeito; especializações passivas modificam o custo.
export function martialSkillChoices(actor,item,skillId){
 const plan=martialPlan(actor,item);
 if(!plan.trained||!plan.die||plan.skill!==skillId)return [];
 if(plan.declaration.projectileFamily)return projectileOptions(actor,item).filter(row=>row.canActivate).map(row=>({
  label:projectileEffect[row.type]+" · "+row.label,cost:1,
  options:{characteristic:"",projectileId:row.id,projectileType:row.type,activateProjectile:true}
 }));
 return plan.characteristics.filter(row=>row.enabled).map(row=>({
  label:row.name,cost:row.cost,options:{characteristic:row.name,activateProjectile:false}
 }));
}
export function selectedMartialSkill(actor,item,skillId,options){
 return martialSkillChoices(actor,item,skillId).find(row=>Object.entries(row.options).every(([key,value])=>(options[key]??(typeof value==="boolean"?false:""))===value))??null;
}

// Armar uma Perícia não escolhe nem cobra o efeito. A munição segue escolhida antes do sorteio.
export function postHitDeclaration(actor,item,plan,projectile,skillId){
 if(!skillId)return null;
 if(!plan?.trained||!plan.die||plan.skill!==skillId)throw Error("Perícia de armas incompatível com a arma preparada.");
 if(plan.declaration.projectileFamily){
  const shot=projectile?.shot,choice=shot&&projectileOptions(actor,item).find(row=>row.id===shot.itemId&&row.type===shot.type&&row.canActivate);
  if(!choice)throw Error("Selecione um projétil com efeito habilitado ou desmarque a Perícia.");
  const effect=projectileEffect[choice.type];
  return {...plan.declaration,primary:"",prepaidCost:0,hitCost:0,postHit:true,projectileCandidate:effect,candidates:[effect]};
 }
 if(!plan.declaration.candidates.length)throw Error("A arma não oferece característica ativa habilitada.");
 return {...plan.declaration,primary:"",prepaidCost:0,hitCost:0,postHit:true};
}
