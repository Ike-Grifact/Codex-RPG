import {isGiant} from "./druidic-core.mjs";
import {skillDetails} from "./advancement.mjs";
import {manifestationsFor} from "./magic-manifestations.mjs";
import {hasSkill, racialOrigin} from "./races.mjs";
import {ATTRIBUTE_DICE} from "./rules.mjs";
import {rollGrade} from "./temp-effects.mjs";

const ELEMENT_SKILLS = [
 ["fogo","Fogo"],["agua","Água"],["vento","Ar"],["terra","Terra"],
 ["sagrado","Sagrado"],["veneno","Veneno"],["sangue","Sangue"],["trevas","Trevas"],
];
const PSYCHE = ["psiquico","Psique"];
const MAGIC_ELEMENTS = [PSYCHE,...ELEMENT_SKILLS];
const TECHNIQUES = {shield:"escudo-arcano",invocation:"invocacao-elemental",transformation:"transformacao-elemental"};
const MENTAL_MANIFESTATIONS = ["psiquico:1","psiquico:2"];
const integer = value=>Math.max(0,Math.floor(Number(value)||0));
const validAmount = value=>Number.isSafeInteger(value)&&value>=0;
const numberRecord = value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{};
const qualified = (system,id)=>hasSkill(system,id)&&skillDetails(system,id).met;

export {manifestationsFor};

export function normalizeMagicElement(value){
 const raw=String(value??"").normalize("NFD").replace(/\p{M}/gu,"").trim().toLowerCase();
 const id=raw==="ar"?"vento":raw==="psique"?"psiquico":raw;
 return MAGIC_ELEMENTS.some(([key])=>key===id)?id:"";
}

export function elementalMemoryCapacity(system){
 return Math.floor(integer(system.attributes?.inteligencia)/2)+Number(qualified(system,"mestre"));
}

export function magicLevelLimit(system){
 return isGiant(system)?Math.min(2,integer(system.attributes?.inteligencia)):integer(system.attributes?.inteligencia);
}

export function magicElementLimit(system){
 return qualified(system,"magus")?4:qualified(system,"mestre")?2:1;
}

function eligibleElementSkills(system){
 return ELEMENT_SKILLS.filter(([id])=>qualified(system,id));
}

export function activeElements(system){
 if(!qualified(system,"criar-item-foco-magia"))return [];
 const eligible=eligibleElementSkills(system);
 const selected=system.memorizedElements;
 const learned=Array.isArray(selected)?eligible.filter(([id])=>selected.includes(id)):eligible.slice(0,elementalMemoryCapacity(system));
 return [PSYCHE,...learned];
}

export function activeElementChoices(system){
 const active=new Set(activeElements(system).map(([id])=>id));
 return MAGIC_ELEMENTS.filter(([id])=>id==="psiquico"?active.has(id):hasSkill(system,id)).map(([id,label])=>({
  id,label,active:active.has(id),eligible:id==="psiquico"||qualified(system,id),base:id==="psiquico",
 }));
}

export function planActiveElements(system,ids){
 if(!Array.isArray(ids))throw Error("Seleção de elementos inválida.");
 if(!qualified(system,"criar-item-foco-magia"))throw Error("Elementos ativos exigem Domínio Mágico.");
 const selected=[...new Set(ids)];
 const eligible=eligibleElementSkills(system);
 if(selected.some(id=>!eligible.some(([key])=>key===id)))throw Error("Escolha elementos com Perícia e requisitos atendidos.");
 const active=activeElements(system).filter(([id])=>id!=="psiquico").map(([id])=>id);
 if(selected.length>elementalMemoryCapacity(system)&&(selected.length>=active.length||selected.some(id=>!active.includes(id))))throw Error("Capacidade de elementos ativos excedida.");
 return selected;
}

export function concentrationRows(system){
 return Array.isArray(system.concentrations)?system.concentrations:[];
}

export function manaState(system){
 const max=hasSkill(system,"criar-item-foco-magia")?
  1+Number(racialOrigin(system)==="lucker_puro")+Number(integer(system.attributes?.inteligencia)>=6):0;
 const held=concentrationRows(system).reduce((n,row)=>n+integer(row.primordial),0);
 const spent=Math.max(held,integer(system.manaSpent));
 const available=Math.max(0,max-spent);
 const recoverable=Math.max(0,max-held-available);
 return {max,available,held,recoverable};
}

export function isSoulStone(item){
 return item?.system?.kind==="focus"&&[item.system.catalogId,item.name].some(value=>/pedra[ -]+da[ -]+alma/i.test(value??""));
}

export function focusMatchesElement(item,element){
 if(!item||item.system.kind!=="focus"||item.system.broken)return false;
 return isSoulStone(item)?["psiquico","sangue"].includes(element):normalizeMagicElement(item.system.element||"psiquico")===element;
}

export function focusCapacity({category,weight}={}){
 if(category==="pesado"||weight==="alto"||weight===1)return 3;
 if(category==="medio"||weight==="medio"||weight===0.5)return 2;
 return 1;
}

export function focusManaState(actor,item){
 if(!item||item.system.kind!=="focus")return {max:0,available:0,held:0,recoverable:0};
 const max=focusCapacity(item.system);
 const held=concentrationRows(actor?.system??{}).reduce((n,row)=>n+(row.foci??[])
  .filter(focus=>focus.id===item.id).reduce((sum,focus)=>sum+integer(focus.amount),0),0);
 const ceiling=Math.max(0,max-held);
 const available=item.system.broken?0:Math.min(ceiling,integer(item.system.focusCharges??max));
 return {max,available,held,recoverable:isSoulStone(item)||item.system.broken?0:ceiling-available};
}

export function magicCastingAttribute(components){
 return components.some(row=>MENTAL_MANIFESTATIONS.includes(row.id)||["trevas:3","sagrado:2","sangue:8"].includes(row.id))?"influencia":"inteligencia";
}

export function magicIntelligenceDice(grade,elevation=0,raised=false,{npc=false}={}){
 const effective=integer(grade)+integer(elevation)+Number(Boolean(raised));
 if(effective<=6||npc)return [...ATTRIBUTE_DICE[Math.min(6,effective)]];
 if(effective<=9){
  const d12=effective-6;
  return [...Array(3-d12).fill(10),...Array(d12).fill(12)];
 }
 const d20=Math.min(3,Math.floor((effective-9)/2));
 return [...Array(3-d20).fill(12),...Array(d20).fill(20)];
}

export function magicPrimaryElement(components,fallback=""){
 const levels=new Map();
 for(const row of components)levels.set(row.element,(levels.get(row.element)??0)+row.level);
 let primary=fallback,best=-1;
 for(const [id,level] of levels){
  if(level<=best)continue;
  primary=id;
  best=level;
 }
 return primary;
}

export function magicConditionsFor(conditions,element){
 if(element==="psiquico")return {present:false,roll:"neutral",time:"normal"};
 const row=conditions?.[element];
 return {
  present:row?.present!==false,
  roll:["neutral","predominance","adverse"].includes(row?.roll)?row.roll:"neutral",
  time:["normal","primordial","rarefied"].includes(row?.time)?row.time:"normal",
 };
}

function readComponents(input,allowed,errors){
 if(input.magicComponents!==undefined&&!Array.isArray(input.magicComponents)){
  errors.push("Composição mágica inválida.");
  return [];
 }
 const selected=input.magicComponents??[];
 // Uma composição jamais pode superar a Inteligência permanente (G6).
 if(selected.length>6){
  errors.push("Composição acima do limite de manifestações.");
  return [];
 }
 return selected.flatMap(row=>{
  const {element,id}=row??{};
  const entry=allowed.has(element)?manifestationsFor(element).find(row=>row.id===id):null;
  if(!entry)errors.push("Manifestação não habilitada.");
  return entry?[entry]:[];
 });
}

function readFoci(actor,input,elements,errors){
 const acceleration=numberRecord(input.magicFocusAcceleration);
 return Object.entries(numberRecord(input.magicFocusUse)).flatMap(([id,amount])=>{
  if(amount===-1)return [];
  const item=actor.items.get(id);
  if(!item||item.system.kind!=="focus"||item.system.broken||!validAmount(amount)){
   errors.push("Foco ou Mana Elemental inválidos.");
   return [];
  }
  const compatible=elements.filter(element=>focusMatchesElement(item,element));
  if(!compatible.length)return [];
  const state=focusManaState(actor,item);
  const accelerate=acceleration[id]??0;
  if(amount>state.available||!validAmount(accelerate)||accelerate>amount){
   errors.push("Confira as cargas disponíveis e a parte usada para acelerar.");
   return [];
  }
  return [{
   id,name:item.name,element:normalizeMagicElement(item.system.element),compatible,
   available:state.available,amount,accelerate,investment:amount-accelerate,
  }];
 });
}

function readConversion(input,elements,errors){
 return Object.entries(numberRecord(input.magicConversion)).flatMap(([element,amount])=>{
  if(amount===0)return [];
  if(!validAmount(amount)||element==="psiquico"||!elements.includes(element)){
   errors.push("Confira a conversão de Mana por elemento.");
   return [];
  }
  return [{element,amount}];
 });
}

export function planConjuration(actor,input={}){
 const {system}=actor;
 const ready=activeElements(system);
 const allowed=new Set(ready.map(([id])=>id));
 const errors=[];
 const components=readComponents(input,allowed,errors);
 const shield=input.magicShield===true,invocation=input.magicInvocation===true,transformation=input.magicTransformation===true;
 const shieldElement=shield?(input.magicShieldElement||input.magicElement):"";
 const invocationElement=invocation?(input.magicInvocationElement||input.magicElement):"";
 const transformationElement=transformation?(input.magicTransformationElement||input.magicElement):"";
 const concentrate=shield||invocation||transformation||input.magicConcentrate===true;
 const elements=[...new Set([...components.map(row=>row.element),shieldElement,invocationElement,transformationElement].filter(Boolean))];
 const elevation=components.reduce((sum,row)=>sum+row.level,0);
 const level=shield||transformation?Math.max(1,elevation):elevation;
 const maxLevel=magicLevelLimit(system);
 const physicalShield=shield&&elements.includes("psiquico");
 const controlEligible=!shield&&!invocation&&!transformation&&concentrate&&components.some(row=>["agua:1","terra:0","terra:7"].includes(row.id));
 const controlIntegrity=controlEligible&&["pure","hybrid"].includes(input.magicControlIntegrity)?input.magicControlIntegrity:"";
 const active=concentrationRows(system);
 if(!ready.length)errors.push("Conjuração exige Domínio Mágico e elemento ativo.");
 if(!components.length&&!shield&&!transformation)errors.push("Adicione pelo menos uma manifestação.");
 if(shield&&(!qualified(system,TECHNIQUES.shield)||!allowed.has(shieldElement)))errors.push("Escudo Arcano exige Perícia e elemento ativo.");
 if(invocation&&(!qualified(system,TECHNIQUES.invocation)||!allowed.has(invocationElement)||!components.length))errors.push("Invocação exige Perícia, elemento ativo e manifestação declarada.");
 if(invocation&&(shield||elements.length>1))errors.push("Invocação com escudo ou múltiplos elementos exige resolução do Narrador.");
 if(transformation&&(!qualified(system,TECHNIQUES.transformation)||!allowed.has(transformationElement)||transformationElement==="psiquico"))errors.push("Transformação Elemental exige Perícia e elemento não psíquico ativo.");
 if(Number(shield)+Number(invocation)+Number(transformation)>1)errors.push("Escolha uma técnica de conjuração por vez.");
 if(transformation&&active.some(row=>row.skill===TECHNIQUES.transformation))errors.push("Já existe uma transformação elemental ativa.");
 if(invocation&&active.some(row=>row.skill===TECHNIQUES.invocation))errors.push("Já existe uma invocação ativa.");
 if(concentrate&&active.some(row=>!((transformation&&row.skill===TECHNIQUES.shield)||(shield&&row.skill===TECHNIQUES.transformation))&&(row.elements??[]).some(element=>elements.includes(element))))errors.push("Encerre a concentração anterior neste elemento.");
 if(level>maxLevel)errors.push("Nível de conjuração "+level+" excede Inteligência permanente ("+maxLevel+").");
 if(ready.filter(([id])=>id!=="psiquico").length>elementalMemoryCapacity(system))errors.push("Reduza os elementos ativos ao limite de Inteligência e Elementalista.");
 if(elements.length>magicElementLimit(system))errors.push("Elementalista habilita dois elementos. Magus habilita até quatro.");
 const psychic=components.filter(row=>row.element==="psiquico");
 if(["psiquico:1","psiquico:2"].some(id=>psychic.filter(row=>row.id===id).length>1))errors.push("Mentalismo e Ilusão só podem ser escolhidos uma vez.");

 const focusRows=readFoci(actor,input,elements,errors);
 const ambientStates=elements.filter(element=>element!=="psiquico").map(element=>({element,...magicConditionsFor(input.sceneMagicConditions,element)}));
 const predominanceRows=ambientStates.filter(row=>row.roll==="predominance");
 const environmentalRows=ambientStates.filter(row=>row.time==="primordial");
 const environmentalDelay=Number(ambientStates.some(row=>row.time==="rarefied"));
 const environmentalPenalty=Number(ambientStates.some(row=>row.roll==="adverse"));
 const conversionRows=readConversion(input,elements,errors);
 const conversion=conversionRows.reduce((sum,row)=>sum+row.amount,0);
 const uncovered=elements.filter(element=>element==="psiquico"||
  !isGiant(system)&&!focusRows.some(row=>row.compatible.includes(element))&&
  !ambientStates.some(row=>row.element===element&&row.present)&&
  !conversionRows.some(row=>row.element===element));
 const psychicBase=psychic.reduce((sum,row)=>sum+row.level,0);
 const base=Math.max(psychicBase+Number(physicalShield),physicalShield?2:0,uncovered.length?1:0);
 const concentrationExtra=concentrate?(input.magicConcentrationMana??0):0;
 const requestedPrimordial=input.magicPrimordial??0;
 if(!validAmount(concentrationExtra)||!validAmount(requestedPrimordial))errors.push("Informe quantidades inteiras de Mana.");
 const extra=validAmount(concentrationExtra)?concentrationExtra:0;
 const heldPrimordial=concentrate?base+conversion+extra:0;
 const heldFoci=concentrate?focusRows.filter(row=>row.investment>0)
  .map(({id,name,investment})=>({id,name,amount:investment})):[];
 if(concentrate&&!heldPrimordial&&!heldFoci.length)errors.push("Concentração exige Mana Primordial ou carga de foco comprometida.");

 const natural=Math.max(0,level-1);
 const racialReduction=Number(hasSkill(system,"dominio-psiquico")&&elements.length===1&&elements[0]==="psiquico"&&natural>0);
 const accelerationLimit=Math.max(0,natural-racialReduction+environmentalDelay);
 const environment=Number(environmentalRows.length>0&&accelerationLimit>0);
 const focusAcceleration=focusRows.reduce((sum,row)=>sum+row.accelerate,0);
 const remaining=Math.max(0,accelerationLimit-environment-focusAcceleration);
 if(focusAcceleration>accelerationLimit-environment)errors.push("A aceleração do foco excede a preparação restante.");
 const focusSpent=focusRows.reduce((sum,row)=>sum+row.amount,0);
 const mana=manaState(system);
 const primordialLimit=Math.max(0,Math.min(remaining,mana.available-base-conversion-extra));
 const primordial=Math.min(primordialLimit,integer(requestedPrimordial));
 const spent=base+conversion+extra+primordial;
 const turns=remaining-primordial;
 const predominanceBonus=Number(predominanceRows.length>0);
 const primordialBonus=Number(primordial>0);
 if(spent>mana.available)errors.push("Mana Primordial insuficiente. São necessárias "+spent+" e há "+mana.available+" disponíveis.");
 const castingAttribute=magicCastingAttribute(components);
 const castingGrade=rollGrade(system,"attribute",castingAttribute);
 const castingDice=magicIntelligenceDice(castingGrade,elevation,false,{npc:system.monsterHumanoidRules});
 const primaryElement=shield?null:magicPrimaryElement(components,transformationElement||invocationElement||input.magicElement);
 const shadow=components.filter(row=>row.element==="trevas"&&[3,4].includes(row.level));
 return {
  modern:true,modular:true,element:primaryElement??shieldElement,primaryElement,components,castingAttribute,castingGrade,castingDice,
  level,elevation,maxLevel,elements,activeElements:[...allowed],shield,physicalShield,invocation,transformation,transformationElement,concentrate,controlEligible,controlIntegrity,
  natural,turns,totalTurns:turns+1,racialReduction,accelerationLimit,environment,ambientStates,environmentalRows,predominanceRows,
  environmentalDelay,environmentalPenalty,predominanceBonus,primordialBonus,magicAnticipateBonus:Number(Boolean(predominanceBonus||primordialBonus)),
  mana:spent,spent,heldPrimordial,heldFoci,concentrationExtra,base,psychicBase,conversion,conversionRows,primordial,primordialLimit,
  focusRows,focusSpent,focusAcceleration,uncovered,shadowBonus:shadow.length===1?shadow[0].level-2:0,
  courage:Number(elements.length>2)+Number(shield)+Number(invocation)+Number(transformation)+components.filter(row=>row.id==="sagrado:2").length,errors,
 };
}

export function concentrationPlan(magic,result,id){
 if(!magic?.concentrate||(!result.success&&!result.comparisonPending))return null;
 const force=integer(result.e??result.E)+Math.floor(integer(result.p??result.P)/2);
 const reached=integer(result.reached);
 const integrity=magic.shield?force:magic.invocation?Math.max(0,integer(result.e??result.E)-integer(result.p??result.P)):magic.controlIntegrity==="pure"?reached:magic.controlIntegrity==="hybrid"?Math.floor(reached/2):null;
 if(magic.invocation&&integrity===0)return null;
 const duration=magic.transformation?integer(result.e??result.E)-integer(result.p??result.P):null;
 if(magic.transformation&&duration<=0)return null;
 return {
  id,skill:magic.shield?TECHNIQUES.shield:magic.invocation?TECHNIQUES.invocation:magic.transformation?TECHNIQUES.transformation:"",
  name:magic.shield?"Escudo Arcano":magic.invocation?"Invocação Elemental":magic.transformation?"Transformação Elemental":magic.components.map(row=>row.name).join(" + ").slice(0,160)||"Manifestação",
  elements:[...magic.elements],componentIds:magic.components.map(row=>row.id),effects:magic.components.map(row=>row.name+" — "+row.effect).join(" · ").slice(0,500),
  ...(magic.transformation?{transformationElement:magic.transformationElement,duration}:{}),comparisonPending:Boolean(result.comparisonPending),preparationTurns:magic.turns,primordial:magic.heldPrimordial,
  foci:magic.heldFoci.map(row=>({...row})),force,reached,physicalShield:magic.physicalShield,integrity,integrityMax:integrity,
 };
}

const activeConcentration = record=>record.state==="active"||
 !record.state&&!record.comparisonPending&&!record.preparationTurns;

function hasConcentrationManifestation(system,id){
 return concentrationRows(system).some(record=>activeConcentration(record)&&record.componentIds?.includes(id));
}

export function concentrationDefense(system,{e,p}){
 const converted=Number(e>0&&(hasConcentrationManifestation(system,"trevas:0")||hasConcentrationManifestation(system,"trevas:6")));
 return {e:e-converted,p:p+converted,converted};
}

export function concentrationStealthBonus(system){
 return Number(hasConcentrationManifestation(system,"trevas:0"));
}

export function interruptsConcentration(record,{damage=0,life=0}={}){
 return Boolean(record&&(life>0||Number.isFinite(record.force)&&damage>record.force));
}

export function reduceConcentrationIntegrity(system,id,amount=1){
 return concentrationRows(system).flatMap(record=>{
  if(record.id!==id||record.integrity==null)return [record];
  const integrity=Math.max(0,record.integrity-integer(amount));
  return integrity?[{...record,integrity}]:[];
 });
}

export function arcaneShieldWear(system,damage,{physical=false,inside=false}={}){
 const concentrations=concentrationRows(system);
 const matches=physical&&!inside&&damage>0?concentrations.filter(record=>
  record.skill===TECHNIQUES.shield&&activeConcentration(record)&&record.integrity>0&&
  (record.physicalShield??record.elements?.includes("psiquico"))):[];
 if(matches.length!==1)return {concentrations,absorbed:0,shieldId:null};
 const [shield]=matches;
 const absorbed=Math.min(shield.integrity,integer(damage));
 return {concentrations:reduceConcentrationIntegrity(system,shield.id,absorbed),absorbed,shieldId:shield.id};
}
