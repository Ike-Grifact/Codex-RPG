import {druidReverts} from "./druidic-core.mjs";
import {revertDruidic} from "./transformations.mjs";
import {equippedArmor} from "./equipment-logic.mjs";
import {lifeMax,maxCourage,monsterCap} from "./rules.mjs";

import {isRuna} from "./races.mjs";

import {arcaneShieldWear,interruptsConcentration} from "./conjuration.mjs";

const ns="codex-rpg-foundry";

// Escala experimental registrada no Livro v0.5. O teto continua no Livro vigente.
export function basicLifeLoss(damage) {
 if(damage<=0)return 0;
 if(damage<=5)return 1;
 return damage<=8?2:3;
}

export function conventionalLifeLoss(damage) {
 if(damage<=0)return 0;
 if(damage<=4)return 1;
 if(damage<=8)return 2;
 return 3*Math.floor(damage/9);
}

export function planAttackImpact(target,impact,{autoLife=true}={}) {
 const system=target.system;
 const field=target.type==="character"?"courage":"pavorLocal";
 const cap=field==="courage"?maxCourage(system.level):monsterCap(system.threatGrade);
 const current=Number(system[field])||0;
 const pavor=Math.min(Math.max(0,cap-current),impact.pavor);
 const changes=pavor?{["system."+field]:current+pavor}:{};
 const armor=equippedArmor(target);
 const physical=impact.mode==="armas";
 const modern=impact.version>=8;
 const integrity=Math.max(0,Number(armor?.system.integrity?.value)||0);
 const protects=Boolean(armor&&integrity);
 const category=protects?armor?.system.category:"";
 if(!isRuna(system)&&(impact.sangramento&&(!modern||!["pesado","muito-pesado"].includes(category))||
    modern&&impact.piercing&&category!=="muito-pesado"))
  changes["system.status.sangramento"]=true;
 if(!isRuna(system)&&(impact.projectilePoison||impact.veneno&&system.status?.sangramento))changes["system.status.envenenado"]=true;
 const receipt={pavor,pavorField:field,overflow:impact.pavor-pavor,integrity:0,life:0,manual:0,complex:false,shield:0,
  sangramento:!!changes["system.status.sangramento"],envenenado:!!changes["system.status.envenenado"]};
 const doc=target.isToken?target.token?.delta:target;
 const cast=doc?.getFlag?.(ns,"casting");
 if(modern&&cast?.modern&&cast.version<9&&impact.force>=cast.force){
  changes["flags."+ns+".-=casting"]=null;
  receipt.interrupted=true;
 }
 if(!impact.damage)return {changes,receipt};
 const elementalProtection=!physical&&armor?.system.properties?.some(value=>/resist|imun/i.test(value));
 if(impact.manualDamage||impact.special||elementalProtection||
    impact.element==="veneno"||(system.concentrations??[]).some(r=>r.skill==="transformacao-elemental"&&r.state==="active")||system.transformation?.kind==="elemental"||system.transformation?.lifePending){
  return {changes,receipt:{...receipt,manual:impact.damage,complex:true}};
 }
 if(!modern&&physical&&armor?.system.category==="muito-pesado")return {changes,receipt:{...receipt,immune:true}};

 const wards=impact.version>=9?arcaneShieldWear(system,impact.damage,{physical}):null;
 const unshielded=impact.damage-(wards?.absorbed??0);
 // Proteção muito pesada limita Integridade, preservando o excedente da regra vigente.
 const damage=modern&&physical&&category==="muito-pesado"?Math.min(unshielded,Math.floor(impact.successDamage/2)):unshielded;
 const absorbed=Math.min(integrity,damage);
 if(absorbed){
  changes.items=[...target.items].map(item=>{
   const data=item.toObject();
   if(item.id===armor.id)data.system.integrity.value=integrity-absorbed;
   return data;
  });
 }
 const remaining=damage-absorbed;
 // A consequência do golpe colossal depende da mesa.
 const legacy=impact.reached==null;
 const colossal=remaining>=3*lifeMax(system);
 const definedLife=modern?conventionalLifeLoss(remaining):legacy?!colossal&&basicLifeLoss(remaining):!armor&&!impact.critical&&impact.reached>=5?2:0;
 const currentLife=impact.version>=9?Math.min(system.life.value,lifeMax(system)):system.life.value;
 const loss=autoLife&&definedLife?Math.min(currentLife,definedLife):0;
 if(wards){
  receipt.shield=wards.absorbed;
  const disrupted=wards.concentrations.filter(record=>record.state!=="rolling"&&record.id!=="druidic-form"&&record.id!==wards.shieldId&&
    interruptsConcentration(record,{damage:unshielded,life:loss}));
  const active=wards.concentrations.filter(record=>!disrupted.includes(record));
  if(wards.absorbed||disrupted.length)changes["system.concentrations"]=active;
  if(cast?.version===9&&interruptsConcentration(cast,{damage:unshielded,life:loss})){
   changes["flags."+ns+".-=casting"]=null;
   changes["system.concentrations"]=active.filter(record=>record.id!==cast.concentrationId);
   receipt.interrupted=true;
  }else if(disrupted.length)receipt.interrupted=true;
 }
 if(loss){
  receipt.lifeBefore=currentLife;
  receipt.lifeAfter=currentLife-loss;
  changes["system.life.value"]=receipt.lifeAfter;
 }
 if(druidReverts(system,{damage:remaining}))Object.assign(changes,revertDruidic(system,changes["system.life.value"]??currentLife,changes["system.concentrations"]??system.concentrations));
 return {changes,receipt:{...receipt,integrity:absorbed,life:loss,manual:!autoLife||!definedLife?remaining:0}};
}

export async function applyAttackImpact(impact,rollId,game,resolveUuid) {
 const token=await resolveUuid(impact.tokenUuid);
 const target=token?.actor;
 if(!target||target.uuid!==impact.actorUuid)return {missing:true};
 const key="impactReceipts";
 const previous=target.getFlag(ns,key)?.[rollId];
 if(previous)return previous;
 if(game.user&&!game.user.isActiveGM)throw Error("O Narrador ativo mudou. Retome a ação.");
 const {changes,receipt}=planAttackImpact(target,impact,{autoLife:game.settings?.get(ns,"experimentalLifeDamage")??true});
 // Uma mesma atualização persiste os efeitos e o recibo da rolagem, inclusive no token sintético.
 await target.update({...changes,["flags."+ns+"."+key+"."+rollId]:receipt});
 const saved=token.actor?.getFlag(ns,key)?.[rollId];
 if(!saved)throw Error("O impacto ainda não foi confirmado no alvo. Use Retomar publicação.");
 return saved;
}

export function impactSummary(receipt,privateDefense) {
 if(receipt.missing)return "O token original saiu da cena. Resolva o impacto na mesa.";
 const messages=[];
 if(receipt.immune)messages.push("A armadura bloqueou o dano físico.");
 if(receipt.shield)messages.push(privateDefense?"Dano absorvido pelo Escudo Arcano.":receipt.shield+" de dano ao Escudo Arcano.");
 if(receipt.integrity)messages.push(privateDefense?"Dano aplicado à Integridade.":receipt.integrity+" de dano à Integridade.");
 if(receipt.life){
  const detail=receipt.lifeBefore!=null&&receipt.lifeAfter!=null
   ?`Vida do alvo ${receipt.lifeBefore} → ${receipt.lifeAfter} (−${receipt.life}).`
   :`Vida do alvo −${receipt.life}.`;
  messages.push(privateDefense?"Dano aplicado à Vida.":detail);
 }
 if(receipt.manual)messages.push(receipt.complex?"Proteção ou efeito especial: resolva o dano na mesa.":"Dano restante para resolução na mesa.");
 if(receipt.interrupted)messages.push("Conjuração interrompida.");
 if(receipt.sangramento)messages.push("Sangramento registrado.");
 if(receipt.envenenado)messages.push("Envenenado registrado.");
 if(receipt.pavor)messages.push(receipt.pavorField==="courage"?"Coragem concedida ao alvo.":"Temor transferido ao alvo.");
 if(receipt.overflow)messages.push("Temor excedente para adjudicação.");
 return messages.join(" ");
}
