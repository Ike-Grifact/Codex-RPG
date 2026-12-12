import {druidWeight,druidWeightLabel} from "./druidic-core.mjs";
/* Controle de equipamento e orçamento para a ficha Foundry. */
import {naturalDE,xpLedger,loadCapacity} from "./rules.mjs";
import {skillDetails} from './advancement.mjs';
import {allOwnedSkills,isRuna} from './races.mjs';

import {G1_CATALOG} from "./catalog.mjs";

const isRangedWeapon = item => item?.properties?.some(property=>property.toLowerCase()==="à distância");
export const hasMapWeaponRange=item=>Boolean(Number(item?.range)>0&&(item.kind==="firearm"||item.kind==="weapon"&&isRangedWeapon(item)));
export function effectiveWeaponRange(system,item){
 if(!["weapon","firearm"].includes(item?.kind))return 0;
 const base=Math.max(0,Number(item.range)||0);
 const skills=allOwnedSkills(system);
 if(!base||!skills.includes("olhos-de-aguia"))return base;
 const eligible=item.kind==="firearm"?skills.includes("armas-fogo"):
  isRangedWeapon(item)&&skills.includes("armas-longo-alcance");
 return base+(eligible?8:0);
}
export function equippedDie(actor,item,mode){
 if(actor.system.transformation?.kind==='animal')return 0;
 if(!item||!item.system.equipped)return 0;
 const s=actor.system,k=item.system.kind,cat=item.system.category;
 const maxGrade=s.level>=20?4:s.level>=10?3:s.level>=5?2:1;
 if(item.system.grade>maxGrade||cat==='pendente')return 0;
 const keys=allOwnedSkills(s);
 if(mode==="armas"){
  if(!["weapon","firearm"].includes(k))return 0;
  if(k==="firearm"){if(!keys.includes("armas-fogo"))return 0;}
  else {
   const long=isRangedWeapon(item.system);
   const categorySkill={leve:"armas-leves",medio:"armas-medias",pesado:"armas-pesadas"}[cat];
   const sides=Number(item.system.die)||({leve:6,medio:10,pesado:12}[cat]||0);
   return long&&keys.includes("armas-longo-alcance")||keys.includes(categorySkill)?sides:({6:4,10:6,12:10}[sides]??0);
  }
 }else return 0;
 const die=Number(item.system.die)||({leve:6,medio:10,pesado:12}[cat]||0);
 return [6,10,12].includes(die)?die:0;
}
export function firearmPlan(actor,item){
 const die=equippedDie(actor,item,"armas");
 const system=actor.system,grade=item.system.grade??1;
 if(!die||!skillPrerequisite(system,"armas-fogo")||grade>=4&&
   (!allOwnedSkills(system).includes("armas-fogo-pesadas")||!skillPrerequisite(system,"armas-fogo-pesadas")))
  throw Error("Confira a habilitação em Armas de Fogo. Disparos sem a Perícia exigem resolução na mesa.");
 const loaded=item.system.ammo?.value??0;
 if(!loaded)throw Error("Carregue a arma para disparar.");
 const name=item.system.catalogId||item.name;
 const advances=1+Number(allOwnedSkills(system).includes("maestria-armas-fogo"));
 const dieSteps={6:[10,12],10:[12,12],12:[12,20]};
 const raised=dieSteps[die][advances-1];
 const dice=[raised,...Array(Math.min(9,loaded)-1).fill(die)];
 const pavor=({Bacamarte:2,Revólver:1,Mosquete:1})[name]??0;
 return {dice,pavor};
}

export function skillPrerequisite(system,id){
 return skillDetails(system,id==='manejo-duplo'?'maestria-manejo-duplo':id).met;
}
export function canSpendXP(system,delta){
 const ledger=xpLedger(system);
 return Number.isFinite(delta)&&delta>=0&&ledger.spent+delta<=ledger.grant;
}
export function armorFits(system,item){
 if(item.type!=="equipment"||item.system.kind!=="armor"||system.transformation?.kind||isRuna(system))return false;
 const maxGrade=system.level>=20?4:system.level>=10?3:system.level>=5?2:1;
 return (item.system.grade??1)<=maxGrade;
}
export function equippedArmor(actor){
 if(actor.system.transformation?.kind==="animal")return null;
 return actor.items.find(item=>item.system.equipped&&armorFits(actor.system,item));
}
const cargoClasses={"muito-leve":.5,leve:1,medio:2,pesado:3,"muito-pesado":4};
const byName=new Map(G1_CATALOG.map(row=>[row.name,row]));
const catalogRow=item=>byName.get(item.system.catalogId||item.name);

export function equipmentHands(item){
 if(item.system.kind==="shield")return 1;
 if(!["weapon","firearm"].includes(item.system.kind))return 0;
 return item.system.hands||catalogRow(item)?.hands||
  (["pesado","muito-pesado"].includes(item.system.category)?2:1);
}

export function itemLoad(item,system={}){
 const s=item.system,qty=Math.max(0,Number(s.quantity??1));
 if(s.kind==="tradeSeal")return .5;
 const special=system.monsterRules||system.animalRules;
 const embedded=(s.kind==="shield"&&s.embeddedWeapon)?(special?{medio:.5,pesado:1}:{medio:2,pesado:3})[s.embeddedWeapon]??0:0;
 if(special)return (Number(s.weight)||0)*qty+embedded;
 if(s.kind==="resource")return qty/10;
 if(s.kind==="misc"&&s.load==null)return (Number(s.weight)||0)*qty+embedded;
 const catalog=catalogRow(item);
 const role=s.ammoRole||catalog?.ammoRole,lot=s.ammoLotWeight??catalog?.ammoLotWeight;
 const units=(s.ammo?.value??0)*(s.ammoMix?1:qty);
 const ammo=(lot===.0125?.5:lot===.125?1:0)*units/20;
 if(role==="supply")return ammo;
 const base=s.load??catalog?.load??cargoClasses[s.category]??0;
 return base*qty*(s.properties?.includes("Muito Leve")?.5:1)+embedded+(role==="container"?ammo:0);
}
export function carriedWeight(actor){
 const items=actor.items?.values?[...actor.items.values()]:[...(actor.items??[])];
 return items.filter(item=>item.type==='equipment').reduce((sum,item)=>sum+itemLoad(item,actor.system),0);
}
const armorNames={"muito-leve":"Leve (legado)",leve:"Leve",medio:"Média",pesado:"Pesada","muito-pesado":"Muito Pesada"};
export function armorWeightLabel(actor){
 if(druidWeight(actor.system))return druidWeightLabel(actor.system);
  if(isRuna(actor.system))return "Pesado (origem)";
 return armorNames[equippedArmor(actor)?.system.category]??"Sem armadura";
}
export function loadStatus(system,used){
 const capacity=loadCapacity(system);
 const percent=Math.round(1e9*100*used/capacity)/1e9;
 const legacy=Boolean(system.monsterRules||system.animalRules);
 const overloaded=legacy?percent>100:percent>=100;
 return {used,capacity,percent,balance:overloaded?"Sobrecarga":"Dentro da capacidade",overloaded,warning:overloaded};

}
const armorModifiers={"muito-leve":0,leve:0,medio:-1,pesado:-2,"muito-pesado":-3};
const defenseParts=actor=>{
 const armor=equippedArmor(actor);
 const modifier=armorModifiers[armor?.system.category]??0;
 const mastery=Number(actor.system.transformation?.kind!=="animal"&&allOwnedSkills(actor.system).includes("maestria-escudos")&&skillPrerequisite(actor.system,"maestria-escudos")&&
  actor.items.some(item=>item.type==="equipment"&&item.system.kind==="shield"&&item.system.equipped));
 const natural=naturalDE(actor.system);
 return {armor,modifier,mastery,natural,de:actor.system.monsterRules?natural:Math.min(9,Math.max(0,natural+modifier+mastery))};
};
// Bônus iguais na defesa normal e na esquiva.
export function dodgeBonus(actor){return Math.max(0,armorModifiers[equippedArmor(actor)?.system.category]??0);}
export const defenseDE=actor=>defenseParts(actor).de;
export const dodgeDE=defenseDE;
export function defenseDisplay(actor){
 const {armor,modifier,mastery,natural,de}=defenseParts(actor);
 const sign=modifier<0?"− ":"+ ";
 const adjustments=[modifier?sign+Math.abs(modifier)+" ("+armorNames[armor.system.category]+")":"",mastery?"+ 1 (Maestria em Escudos)":""].filter(Boolean);
 return {de,natural,modifier,calculation:"Natural "+natural+(adjustments.length?" "+adjustments.join(" "):" · sem modificadores")+" = "+de,
  condition:armor?"Modificador da armadura aplicável a todas as defesas.":"Sem armadura equipada."};
}
