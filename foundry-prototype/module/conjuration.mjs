import {hasSkill,racialOrigin} from "./races.mjs";
import {planConjuration} from "./magic-composer.mjs";
export * from "./magic-composer.mjs";

export const ELEMENTS = [
 ["psiquico","Psíquico"],["vento","Ar"],["agua","Água"],["terra","Terra"],["fogo","Fogo"],
 ["sagrado","Sagrado"],["sangue","Sangue"],["trevas","Trevas"],["veneno","Veneno"],
];

export function availableElements(system){
 const magic=hasSkill(system,"criar-item-foco-magia");
 return ELEMENTS.filter(([id])=>id==="psiquico"?magic||hasSkill(system,"dominio-psiquico"):magic&&hasSkill(system,id));
}

export function focusElement(item){
 const raw=String(item?.system.element||"psiquico").normalize("NFD").replace(/\p{M}/gu,"").trim().toLowerCase();
 return {ar:"vento",psique:"psiquico"}[raw]??raw;
}

export function focusCharges(item){
 const grade=item?.system.grade??1;
 return Math.max(0,Math.min(grade,item?.system.focusCharges??grade));
}

export function compatibleFoci(actor,element){
 if(!hasSkill(actor.system,"criar-item-foco-magia"))return [];
  return [...actor.items.values()].filter(item=>item.system.kind==="focus"&&!item.system.broken&&
  (focusElement(item)===element||(element==="sangue"&&focusElement(item)==="psiquico"&&/pedra da alma/i.test(item.name))));
}

export function primordialMana(system){
 const canChannel=["criar-item-foco-magia","dominio-psiquico"].some(skill=>hasSkill(system,skill));
 const max=canChannel?1+Number(racialOrigin(system)==="lucker_puro")+Number((system.attributes?.inteligencia??0)>=6):0;
 return {max,available:Math.max(0,max-(system.manaSpent??0))};
}
export function focusMana(item){
 const max=({"muito-leve":1,leve:2,medio:4,pesado:6})[item?.system.category]??0;
 return {max,available:Math.min(max,item?.system.focusCharges??max)};
}
export function spellPlan(actor,input){
 if(input.magicComposer===true||input.magicShield||input.magicInvocation||input.magicComponents?.some?.(row=>row?.id)){
  const plan=planConjuration(actor,input);
  if(plan.errors.length)throw Error(plan.errors[0]);
  return plan;
 }
 return legacySpellPlan(actor,input);
}

// Compatibilidade com ações e testes gravados antes do compositor de manifestações.
function legacySpellPlan(actor,input){
 const {system}=actor, available=availableElements(system);
 if(!Array.isArray(input.magicComponents)||input.magicComponents.length>4)throw Error("Composição mágica inválida.");
 const components=input.magicComponents.filter(row=>row?.element);
 const maxComponents=hasSkill(system,"magus")?4:hasSkill(system,"mestre")?2:1;
 if(!components.length||components.length>maxComponents)throw Error("Escolha os elementos autorizados pela ficha.");
 if(new Set(components.map(row=>row.element)).size!==components.length)throw Error("Use elementos distintos na composição.");
 for(const {element,level} of components){
  if(!available.some(([id])=>id===element)||!Number.isInteger(level)||level<1||level>6)
   throw Error("Cada elemento precisa estar habilitado, com nível de 1 a 6.");
 }
 const level=components.reduce((sum,row)=>sum+row.level,0);
 const elevation=level-1;
 const raisedIntelligence=(system.attributes?.inteligencia??0)+elevation;
 const manualDice=raisedIntelligence>6;
 const mana=input.magicMana??0,focusSpend=input.magicFocusMana??0;
 if(!Number.isInteger(mana)||mana<0||mana>primordialMana(system).available)
  throw Error("Confira a Mana Primordial disponível.");
 const focusId=input.focusId??"";
 const focus=actor.items.get(focusId);
 if(focusId&&!components.some(({element})=>compatibleFoci(actor,element).includes(focus)))
  throw Error("Escolha um foco compatível com os elementos da conjuração.");
 if(!Number.isInteger(focusSpend)||focusSpend<0||focusSpend>(focus?focusMana(focus).available:0))
  throw Error("Confira a Mana Elemental disponível no foco.");
 const environment=input.magicEnvironment===true?1:0;
 const turns=level-mana-focusSpend-environment;
 if(turns<0)throw Error("A aceleração ultrapassa o tempo natural da magia.");
 return {level,elevation,raisedIntelligence,manualDice,turns,mana,focusId,focusSpend,environment,
  element:components[0].element,components,courage:Number(components.length>2),modern:true};
}
export const castingUsesCombat=(cast,combat)=>Boolean(cast.modern&&combat?.started&&cast.combatId&&combat.turns.length===cast.turnCount);
export function castingProgress(cast,combat){
 if(!cast.modern)return cast.turns;
 if(!castingUsesCombat(cast,combat))return cast.progress??0;
 return Math.max(cast.progress??0,(combat.round-cast.round)*cast.turnCount+combat.turn-cast.turn);
}

export function runeBarrier(e,p){
 const pairs=Math.floor(p/2);
 return {e:e+pairs,p:p%2,de:e+pairs+p%2,integrity:e+pairs+p%2};
}
