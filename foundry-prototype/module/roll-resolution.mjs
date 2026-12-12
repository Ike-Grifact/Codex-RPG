import {isGiant,druidReverts,druidActivityBonus} from "./druidic-core.mjs";
import {revertDruidic} from "./transformations.mjs";
import {buildPool, resolveRoll, compareKeptOptions, affinity, keepLimit, maxCourage, passiveAnticipar,hasSmallCompanion,monsterCap, sourceLabel, faceSymbols, healthByLife,criticalCount,isMaximumFace,isDiscipline} from "./rules.mjs";
import {equippedDie,loadStatus,carriedWeight,firearmPlan} from "./equipment-logic.mjs";
import {lookupTarget} from "./roll-targets.mjs";
import {escapeHTML, rollPool} from "./roll-engine.mjs";
import {faceIcons,dieSvg} from "./dice-icons.mjs";
import {canAsura,canUseTechnique,fulminanteFor,sphereRound,sphereState,weaponMastery} from "./techniques.mjs";
import {spellPlan,focusManaState,focusMana,focusCharges,runeBarrier,ELEMENTS,concentrationPlan,magicIntelligenceDice,concentrationStealthBonus} from "./conjuration.mjs";

import {sceneMagicConditions} from "./magic-environment.mjs";
import {martialPlan,resolveMartialCharacteristics,projectilePlan,martialFulminanteFor,postHitDeclaration} from "./martial-plan.mjs";

import {combinedAction} from "./combined-action.mjs";

export const rollNamespace = "codex-rpg-foundry";
export function pendingRollEntry(actor) {
  const document = actor?.isToken ? actor.token?.delta : actor;
  const key = actor?.isToken ? "tokenPendingRoll" : "pendingRoll";
  const saved = document?.getFlag(rollNamespace, key);
  const legacy = actor?.isToken && !saved && document?.getFlag(rollNamespace, "pendingRoll");
  if (!legacy?.id) return {key, roll: saved ?? null};
  // Deltas antigos podem conter apenas os campos diferentes da ficha-base.
  const roll = actor.getFlag(rollNamespace, "pendingRoll");
  return {key: "pendingRoll", roll: {...roll, publication: legacy.publication ? roll.publication : undefined}};
}
export const pendingRollFor = actor => pendingRollEntry(actor).roll;
const humanoid = actor => ["humanoid", "monsterHumanoid"].includes(actor.type);
import {actionResource,healthCost,spendActionResource,usesLocal,paidFulminante,unpaidFulminante} from "./combat-resources.mjs";
import {retentionCharge} from "./roll-preview.mjs";
export {usesLocal};
const usedLocalBefore91=actor=>actor.type==="creature"||actor.type==="animal";
export const castingFor=actor=>(actor?.isToken?actor.token?.delta:actor)?.getFlag(rollNamespace,"casting");
export const keepLevel = (actor,version) => humanoid(actor) ? (actor.system.threatGrade >= 2 ? version<8?6:10 : 1) : actor.system.level;
export const keepForActor = (actor, extra, version=8) => actor.system.animalRules ? 2 : keepLimit(
  actor.system.monsterRules ? actor.system.threatGrade : keepLevel(actor,version), extra, actor.system.monsterRules,version,
);
const costToActivate = (actor, combat, requested = 1) => actor.type !== "character" && !actor.system.animalRules && combat ? requested : 0;

export async function preparePendingRoll(actor, request, user, game) {
  const {selection, options: input = {}, sceneId, targetIds = []} = request;
  if (!selection || !Array.isArray(targetIds) || targetIds.length > 1) throw Error("Selecione no máximo um alvo.");
  const system = actor.system;
  if(system.transformation?.kind==='animal'&&!isGiant(system)&&input.mode==='conjuracao')throw Error('A forma animal não pode conjurar.');
  if(system.transformation?.kind==='animal'&&(system.transformation.pendingAttributes?.length||system.transformation.lifePending))throw Error('O aprimoramento destes dados ou a Vida da forma exige adjudicação. Consulte o Narrador antes da rolagem automática.');
  const {
    mode = "normal", actionType = "", de = 1, situation = "neutral", stepDieId = "", equipmentId = "",

  } = input;
  if (!["normal", "armas", "conjuracao"].includes(mode)) throw Error("Modo de rolagem inválido.");
  if (!["","attack","spell"].includes(actionType) ||
      (actionType==="attack"&&mode!=="armas") || (actionType==="spell"&&mode!=="conjuracao")) throw Error("Ação ofensiva inválida.");
  const scene = game.scenes.get(sceneId);
  const magic=mode==="conjuracao"?spellPlan(actor,{...input,magicComposer:true,sceneMagicConditions:sceneMagicConditions(scene,actor)}):null;
  if(magic&&castingFor(actor))throw Error("Resolva a conjuração em preparação antes de declarar outra.");
  if(magic&&(!isDiscipline(selection.base)||(selection.second??selection.attribute)?.group!=="attribute"||(selection.second??selection.attribute)?.key!==magic.castingAttribute))
    throw Error("A composição exige Disciplina e "+sourceLabel("attribute",magic.castingAttribute)+".");
  if(magic&&input.step&&(stepDieId!=="attribute."+magic.castingAttribute))
    throw Error("A elevação comum deve incidir sobre o Atributo principal da conjuração.");
  if (!Number.isInteger(de) || de < 0 || de > 30) throw Error("Informe uma DE inteira de 0 a 30.");
  if (![stepDieId, equipmentId].every(id => typeof id === "string")) throw Error("Fonte de dado inválida.");
  const step = !system.animalRules && input.step === true;
  const modernAsura=input.asura===true,asura=modernAsura||Boolean(input.asuraDieId);
  const freeExtraKeep=Boolean(asura&&!system.monsterRules);
  const extraKeep = freeExtraKeep ? 1 : system.animalRules ? 0 : Math.max(0, Math.min(system.monsterRules ? (system.threatGrade>=6?4:2) : 1, Math.trunc(Number(input.extraKeep)) || 0));
  const retentionDeclared=actor.type==="character";
  // Elevação comum: reservar antes de revelar as faces, consolidar na finalização; descarte devolve a reserva de Coragem.
  // Pendências legadas mantêm o seu stepPaid gravado; não cobrar duas vezes.
  const stepPaid=step;
  const retentionPaid=retentionDeclared&&mode!=="normal"&&!freeExtraKeep?extraKeep:0;
  const health = system.life ? healthByLife(system,system.life.value) : null;
  if(health?.id==="morto")throw Error("Vida zero: o personagem não pode agir.");
  const loadPenalty=!system.monsterRules&&!system.animalRules&&loadStatus(system,carriedWeight(actor)).overloaded?-2:0;
  const combat = game.combats.find(entry => entry.started && entry.scene?.id === scene?.id);
  const target = lookupTarget(game, user, sceneId, targetIds, input.targetDodges === true);
  if(actionType&&target?.actorUuid===actor.uuid)throw Error("Escolha outro token como alvo do ataque.");
  const item = magic?null:actor.items.get(equipmentId);
  const available=system[actionResource(actor)]??0;
  const martial=actionType==="attack"?martialPlan(actor,item,target,{situation,characteristic:input.weaponSkillArmed?"":input.characteristic}):null;
  const equipmentDie=martial?.die??(item?equippedDie(actor,item,mode):0);
  if(!magic&&equipmentId&&!equipmentDie)throw Error("Equipamento não habilitado por Perícia.");
  const firearm=item?.system.kind==="firearm"?firearmPlan(actor,item):null;
  if(martial?.errors.length)throw Error(martial.errors.join(" "));
  const projectile=martial?projectilePlan(actor,item,input.weaponSkillArmed?{...input,activateProjectile:false}:input):null;
  if(projectile?.errors.length)throw Error(projectile.errors.join(" "));
  const postHit=input.weaponSkillArmed?postHitDeclaration(actor,item,martial,projectile,input.weaponSkillArmed):null;
  if(firearm&&input.fulminante)throw Error("Resolva Fulminante com a reserva de munição na mesa.");
  const element=magic?.element??"";
  const lightHands=input.lightHands===true,potionResearch=input.potionResearch===true,stealthAttack=input.stealthAttack===true;
  const asuraDieId=input.asuraDieId??"";
  const round=sphereRound(combat);
  if(lightHands&&(actionType||input.weightEnabled||!canUseTechnique(system,"maos-leves")))throw Error("Mãos Leves indisponível para esta ação.");
  if(potionResearch&&(mode!=="normal"||lightHands||!canUseTechnique(system,"pesquisa-avancada-pocoes")))throw Error("Pesquisa Avançada em Poções exige criação de poção em teste não mágico.");
  if(stealthAttack&&(actionType!=="attack"||item?.system.kind!=="weapon"||!equipmentDie||!canUseTechnique(system,"golpe-furtivo")))
    throw Error("Golpe Furtivo exige ataque com arma equipada e Perícia válida.");
  if(typeof asuraDieId!=="string"||request.twoStage===true&&asuraDieId||asura&&(actionType!=="attack"||!canAsura(system,round,item,available)))
    throw Error("Asura exige Disciplina corpo a corpo, Força elevada e esferas preparadas.");
  if(modernAsura&&(!(selection.second??selection.attribute)||!(selection.second??selection.attribute).key||![selection.base,selection.second??selection.attribute,selection.complement].some(x=>x?.group==="attribute"&&x.key==="forca")))throw Error("Asura exige Força na rolagem.");
  if(asuraDieId&&sphereState(system,round).count!==5)throw Error("Golpe legado exige cinco esferas.");
  const fulminante=input.fulminante?martialFulminanteFor(actor,item):"";
  if(input.fulminante&&(!fulminante||actionType!=="attack"))throw Error("Fulminante exige uma arma equipada e habilitada ou Pugilismo para Golpe Fulminante desarmado.");
  const companionHelp=input.companionHelp===true;
  if(companionHelp&&(!actionType||!hasSmallCompanion(system)))throw Error("O auxílio exige companheiro Pequeno presente em uma ação de combate.");
  const activation=Number(Boolean(fulminante))+Number(companionHelp)+(magic?.courage??0)+Number(asura);
  const declaredCost=(martial?.declaration?.prepaidCost??0)+(projectile?.prepaidCost??0);
  const preparationCost=healthCost(actor,health)+Number(step)+activation+(freeExtraKeep?0:extraKeep)+declaredCost;
  spendActionResource(actor,preparationCost,combat);
  const plan = buildPool(system, selection, {
    mode, actionType, contextApproved: input.contextApproved === true, step, stepDieId, equipmentDie,firearmDice:firearm?.dice,magicDice:magic&&step?magicIntelligenceDice(magic.castingGrade,magic.elevation,true,{npc:system.monsterHumanoidRules}):magic?.castingDice,magicAttribute:magic?.castingAttribute,kineticPair:magic?.castingAttribute==="influencia",currentFulminante:true,ambidextrous:Boolean(input.pairedItemId),
    fulminante,lightHands,stealthAttack,asuraDieId,asura:modernAsura,
  });
  if (!plan.ok) throw Error(plan.errors.join(" "));
  const combined=combinedAction(actor,{options:input,primary:item,magic,selection,diceCount:plan.pool.length,spent:preparationCost});
  if(combined?.errors.length)throw Error(combined.errors.join(" "));
  const {dice, formula, roll} = await rollPool(plan.pool);
  const pending = {
    version: 9, id: foundry.utils.randomID(), created: Date.now(), requester: user.id,
    base: selection.base, second: selection.second ?? selection.attribute, complement: selection.complement ?? null,
    formula, dice, selected: [], ...(request.twoStage===true?{keepConfirmed:false}:{}), options: {
      health, loadPenalty, mode, actionType, equipmentId:item?.id??"", element, magic,asura,spiritualVersion:modernAsura?1:0,spiritualSpheres:modernAsura?sphereState(system,round).count:0,sphereRound:round,lightHands,potionResearch,stealthAttack,manualDamage:input.manualDamage===true,combined:combined?.name??"",deDeferred:Boolean(input.deDeferred===true&&actor.type==="character"&&!target&&!magic&&!lightHands),de: target && !target.publicDefense ? null : (input.deDeferred===true&&actor.type==="character"&&!target&&!magic&&!lightHands?null:target?.de ?? de), privateDefense: Boolean(target && !target.publicDefense), situation:martial?.condition.situation??situation, step, extraKeep,freeExtraKeep,retentionDeclared,retentionPaid,bonusA:passiveAnticipar(system,selection)+druidActivityBonus(system,input.druidActivity)+Number(companionHelp)+(martial?.condition.bonusA??0),martialBonusE:martial?.condition.bonusE??0,fulminante,companionHelp,
      companionSpecies:companionHelp?system.companion.species:"",
      stepPaid, fulminantePaid:Boolean(fulminante), activationCost:0, combatId: combat?.id ?? null, combatRound: combat?.round ?? null, threatGrade: system.threatGrade,
      weightEnabled:false,martial:postHit??martial?.declaration??null,declaredCost,projectile:projectile?.shot??null,
      concealed:Boolean(actionType&&target?.concealed),occultStealth:Number(situation!=="superior"&&[selection.base,selection.second,selection.complement]
        .some(source=>source?.group==="practice"&&source.key==="furtividade"))*concentrationStealthBonus(system),
      noisy:!firearm&&Boolean(item?.system.properties?.includes("Barulhenta")),firearmPavor:firearm?.pavor,
      targetActorUuid: target?.actorUuid ?? null, targetTokenUuid: target?.tokenUuid ?? null, targetName: target?.name ?? "",
      cancelP: 0, convertPairs: 0, characteristic: martial?.declaration?.primary??"", secondCharacteristic: "", activationPayment: "courage",
    },
  };
  const changes=spendActionResource(actor,Number(stepPaid)+(magic?.courage??0)+declaredCost+paidFulminante(pending.options)+retentionPaid,combat);
  if(magic?.spent)changes["system.manaSpent"]=(system.manaSpent??0)+magic.spent;
  if(magic?.concentrate)changes["system.concentrations"]=[...(system.concentrations??[]),{
    id:pending.id,state:"rolling",elements:magic.elements,primordial:magic.heldPrimordial,foci:magic.heldFoci
  }];
  if(firearm||projectile?.ammoUpdate||magic?.focusRows.some(row=>row.amount)){
    const charges=new Map(magic?.focusRows.map(row=>[row.id,row.amount])??[]);
    changes.items=[...actor.items.values()].map(owned=>{
      const data=owned.toObject();
      if(firearm&&owned.id===item.id)data.system.ammo.value-=1;
      if(owned.id===projectile?.ammoUpdate?.itemId){
        data.system.ammoMix=projectile.ammoUpdate.mix;
        data.system.ammo.value=projectile.ammoUpdate.value;
      }
      if(charges.get(owned.id))data.system.focusCharges=focusManaState(actor,owned).available-charges.get(owned.id);
      return data;
    });
  }
  return {pending, roll, changes, privateDE: target?.de};
}

function optionsFor(actor, options,version) {
  const s = actor.system;
  return {
    ...options, freeExtraKeep: options.freeExtraKeep||Boolean(options.retentionDeclared), step: options.step && !options.stepPaid, level: keepLevel(actor,version),version:version??7,
    courage: version>=7?(s[actionResource(actor)]??0)-healthCost(actor,options.health)-
      (options.magic?.modern?0:options.magic?.courage??0)-Number(Boolean(options.asura))-unpaidFulminante(options)-Number(Boolean(options.companionHelp))-(options.retentionDeclared?retentionCharge(options,0):0):
      s.courage-(options.health?.coragem??0)-(options.magic?.courage??0)-Number(Boolean(options.asura)),
    criticalWeapon:options.martial?.passives??[],legacyNoisy:!(version>=7),magicMixA:Number(options.magic?.grade===4&&!options.magic?.modern),
    bonusP:(options.firearmPavor??0)+(options.magic?.shadowBonus??0),magicBonusA:Number(Boolean(options.magic?.magicAnticipateBonus)&&options.situation!=="advantage")-Number(Boolean(options.magic?.environmentalPenalty)&&options.situation!=="disadvantage"),
    skillBonusE:Number(Boolean(options.potionResearch))+(options.loadPenalty??0)+(options.martialBonusE??0)+(options.occultStealth??0), monster: s.monsterRules,
    animal: s.animalRules, threatGrade: s.threatGrade, hostile: actor.type !== "character", requireAttributeInPool:Boolean(options.actionType),
    weight: options.weightEnabled ? affinity(options.attackWeight, options.targetWeight) : 0,
  };
}

export function alternativesFor(actor, pending, de = pending.options.de) {
  return compareKeptOptions(pending.dice, {...optionsFor(actor, pending.options,pending.version), legacyD4Faces:pending.version!=null&&pending.version<4, de}, 4);
}

export function rollResult(actor, pending, de = pending.options.de) {
  const options = {...optionsFor(actor, pending.options,pending.version), legacyD4Faces:pending.version!=null&&pending.version<4, de};
  const kept = pending.dice.filter(die => pending.selected.includes(die.id));
  const critical = criticalCount(kept,options.version);
  const bonusP = Number(options.bonusP??0)+(options.noisy?(critical&&options.legacyNoisy?2:1):0);
  return resolveRoll(pending.dice, pending.selected, {...options, bonusP});
}

export function resolvePendingRoll(actor, pending, game, de = pending.options.de) {
  const s = actor.system;
  const o = {...pending.options};
  if (o.threatGrade != null && actor.type !== "character" && o.threatGrade !== s.threatGrade) {
    throw Error("O Grau mudou. Descarte esta rolagem e prepare outra.");
  }
  const result = rollResult(actor, pending, de);
  if (!result.ok) throw Error(result.errors.join(" "));

  const extra = retentionCharge(o,Math.max(0, pending.selected.length - keepForActor(actor, 0,pending.version??7)));
  const currentRules=pending.version>=7;
  let courage = (o.health?.coragem??0) + (o.magic?.courage??0) + Number(Boolean(o.asura)) + Number(Boolean(o.step && !o.stepPaid)) + (usedLocalBefore91(actor) ? 0 : extra);
  let pavor = (o.activationCost ?? costToActivate(actor, game.combat?.started)) + (usedLocalBefore91(actor) ? extra : 0);
  if(currentRules){
    const cost=healthCost(actor,o.health)+(o.magic?.modern?0:o.magic?.courage??0)+Number(Boolean(o.asura))+
      unpaidFulminante(o)+Number(Boolean(o.companionHelp))+extra+Number(Boolean(o.step&&!o.stepPaid&&o.retentionDeclared));
    courage=usesLocal(actor)?0:cost;
    pavor=usesLocal(actor)?cost:0;
  }
  const item = actor.items.get(o.equipmentId);
  let active = [o.characteristic, o.secondCharacteristic,o.thirdCharacteristic].filter(Boolean);
  if(o.martial){
    const planned=resolveMartialCharacteristics(o.martial,result,[o.secondCharacteristic,o.thirdCharacteristic].filter(Boolean),o.characteristic);
    if(planned.errors.length)throw Error(planned.errors.join(" "));
    active=planned.active;
    if(o.martial.postHit&&o.martial.projectileCandidate){o.projectile={...o.projectile,effect:active[0]??""};active=[];}
    if(usesLocal(actor))pavor+=planned.paidCost;
    else courage+=planned.paidCost;
  }
  const trainedMastery=weaponMastery(item);
  const mastery=!!trainedMastery&&canUseTechnique(s,trainedMastery);
  if(currentRules&&o.fulminante&&(pending.version>=9?martialFulminanteFor(actor,item):fulminanteFor(actor,item))!==o.fulminante)throw Error("A arma ou a Perícia Fulminante mudou.");
  if (!o.martial&&active.length) {
    if (!result.success || !equippedDie(actor, item, o.mode) || active.some(name => !item.system.properties.includes(name)||currentRules&&name==="Barulhenta")) {
      throw Error("A característica exige acerto e equipamento habilitado.");
    }
    const maximum=currentRules?(result.critical?(mastery?3:2):1):result.critical?2:1;
    if(active.length>maximum||active.length!==new Set(active).size||o.thirdCharacteristic&&!o.secondCharacteristic||o.secondCharacteristic&&!o.characteristic)
      throw Error("Escolha características distintas dentro do limite da ação.");
    const free=result.critical?(currentRules&&mastery?2:1):Number(currentRules&&mastery);
    const paid=Math.max(0,active.length-free);
    if(paid){
      if(!currentRules&&actor.type!=="character")throw Error("Custo de técnica paga para a oposição pendente de adjudicação.");
      if(o.activationPayment==='pp')throw Error('PP foi revogado.');
      if(currentRules&&usesLocal(actor))pavor+=paid;
      else courage+=paid;
    }
  }

  if((currentRules&&!usesLocal(actor)||o.magic&&!currentRules)&&courage+Number(Boolean(o.stepPaid))+paidFulminante(o)+(o.retentionPaid??0)+(o.declaredCost??0)+(pending.version>=9?(o.magic?.courage??0):0)>5)throw Error("Máximo de 5 Coragens por rolagem.");
  if (courage > s.courage || pavor > s.pavorLocal) throw Error("Recursos insuficientes para confirmar.");
  let ally;
  if (o.passAllyId) {
    const combat = game.combats.get(o.combatId);
    ally = combat?.combatants.get(o.passAllyId);
    if (!combat?.started || (o.combatRound != null && combat.round !== o.combatRound) || !ally?.actor || ally.actor.uuid === actor.uuid || ally.actor.uuid === o.targetActorUuid
      || result.aRemaining < 1) throw Error("Para passar a oportunidade, escolha um aliado e reserve 1 Antecipar.");
    result.aRemaining -= 1;
  }
  const localAfterCost = s.pavorLocal - pavor;
  const localReward = Math.min(result.monsterCriticalPavor, Math.max(0, monsterCap(s.threatGrade) - localAfterCost));
  const combat=game.combats.get(o.combatId);
  if(currentRules&&o.combatRound!=null&&(!combat?.started||o.combatRound!==combat.round))
    throw Error("A rodada mudou. Descarte a rolagem ou conclua as escolhas na rodada em que ela começou.");
  const changes=currentRules?spendActionResource(actor,courage+pavor,combat):{};
  const magic=o.magic;
  if(o.asura){
    const spheres=sphereState(s,o.sphereRound);
    if(!canAsura(s,o.sphereRound,item,currentRules?courage+pavor:s.courage)||(o.spiritualVersion===1?spheres.count!==o.spiritualSpheres:spheres.count!==5))throw Error("A reserva de Esferas Espirituais mudou ou não atende à preparação.");
    changes["system.spiritualSpheres"]={...spheres,count:0};
  }
  if(magic?.charges){
    const focusIds=[magic.focusId||item?.id,magic.secondFocusId].filter(Boolean);
    for(const id of focusIds)if(!actor.items.get(id)||focusCharges(actor.items.get(id))<magic.charges)
      throw Error("Cargas insuficientes no foco antes de finalizar.");
    changes.items=[...actor.items.values()].map(owned=>{
      const data=owned.toObject();
      if(focusIds.includes(owned.id))data.system.focusCharges=focusCharges(owned)-magic.charges;
      return data;
    });
  }
  let rupture=false;
  const modular=pending.version>=9&&Boolean(magic);
  const brokenFoci=new Set();
  if(modular&&magic.focusRows.length){
    const used=new Set(magic.focusRows.map(row=>row.id));
    const focusChanges=new Map();
    for(const id of used){
      const focus=actor.items.get(id);
      if(!focus||focus.system.broken)continue;
      const breaks=focus.system.unstable&&result.p>0;
      if(breaks)brokenFoci.add(id);
      if(breaks||!focus.system.unstable&&result.p>result.e)focusChanges.set(id,breaks);
    }
    rupture=brokenFoci.size>0;
    if(focusChanges.size)changes.items=[...actor.items.values()].map(owned=>{
      const data=owned.toObject();
      if(focusChanges.has(owned.id)){
        data.system.unstable=true;
        data.system.broken=focusChanges.get(owned.id);
      }
      return data;
    });
  }else if(magic?.modern&&magic.focusSpend&&item&&!item.system.broken){
    rupture=item.system.unstable&&result.p>0;
    const risky=result.p>result.e;
    if(rupture||(!item.system.unstable&&risky)){
      changes.items=[...actor.items.values()].map(owned=>{
        const data=owned.toObject();
        if(owned.id===item.id){
          data.system.unstable=true;
          data.system.broken=rupture;
        }
        return data;
      });
    }
  }
  if(magic?.shield&&pending.version<9&&!s.runeShieldFreeUsed)changes["system.runeShieldFreeUsed"]=true;
  const form=s.transformation;
  const revertForm=druidReverts(s,{e:result.e,p:result.p});
  const riskLoss=Number(currentRules&&!usesLocal(actor)&&!result.comparisonPending&&!result.success&&result.p>result.e);
  if (courage || result.criticalRefundCourage || riskLoss) changes["system.courage"] = Math.max(0,Math.min(Math.max(s.courage,maxCourage(s.level)), s.courage - courage + result.criticalRefundCourage-riskLoss));
  if (pavor || localReward) changes["system.pavorLocal"] = localAfterCost + localReward;
  // Dados rolados uma única vez; o chat informa a face e as runas de cada dado.
  const chosenIds=new Set(pending.selected);
  const cards=pending.dice.map(die=>{
    const chosen=chosenIds.has(die.id),symbols=die.symbols??faceSymbols(die.sides,die.face,pending.version<4,pending.version??7);
    const maximum=isMaximumFace(die,pending.version??7),marks=faceIcons(symbols,maximum);
    return '<div class="codex-chat-die '+(chosen?'is-kept':'is-discarded')+'" role="listitem">'+
      '<div class="codex-chat-die-kind" title="d'+die.sides+' · '+escapeHTML(sourceLabel(die.group,die.key))+(die.asura?" · Asura":die.elevated?" · Elevação":die.reinforced?" · Reforço legado":"")+'">'+dieSvg(die.sides)+'<b>'+die.face+'</b></div>'+
      '<div class="codex-chat-die-face codex-face-icons" role="img" aria-label="Face '+die.face+(maximum?' · máxima':'')+'">'+marks+'</div>'+
      '<small>'+(chosen?'Mantido':'Descartado')+'</small></div>';
  }).join("");
  const kept='<div class="codex-chat-dice" role="list">'+cards+'</div>';
  const sources = [pending.base, pending.second ?? pending.attribute, pending.complement].filter(Boolean)
    .map(source => escapeHTML(sourceLabel(source.group, source.key))).join(" + ");
  const overflow = result.monsterCriticalPavor - localReward;
  const offensive=Boolean(o.actionType&&!magic?.shield&&!magic?.transformation);
  const piercing=currentRules&&active.includes("Perfurante")&&item?.system.kind==="weapon"&&!o.piercingBlocked;
  const piercingDamage=pending.version<8&&piercing&&!o.fulminante&&!o.piercingBlocked?result.p-Math.floor(result.p/2):0;
  const impact=offensive&&o.targetTokenUuid&&!rupture&&!o.combined?{
    tokenUuid:o.targetTokenUuid,actorUuid:o.targetActorUuid,version:pending.version,
    ...(pending.version>=8?{force:result.success?result.e+Math.floor(result.p/2):-1,successDamage:o.projectile?.zeroDamage?0:result.e*(result.critical===4?2:1),piercing:result.success&&piercing}:{}),damage:o.projectile?.zeroDamage?0:result.damage+piercingDamage*(result.critical===4?2:1),pavor:result.p,mode:o.mode,element:o.element,
    ...(currentRules?{reached:result.success?result.reached:0,critical:result.critical,sangramento:result.success&&active.includes("Cortante"),
      projectilePoison:result.success&&o.projectile?.effect==="Envenenar",
      veneno:result.success&&o.companionHelp&&/serpente|cobra/i.test(o.companionSpecies??"")}:{}),
    manualDamage:o.manualDamage||Boolean(magic?.modern&&!magic.components.every(component=>["fogo:0","agua:0"].includes(component.id))),special:["Cravar","Cortante"].includes(o.projectile?.effect)||(!currentRules&&active.length>0)||item?.system.kind==="firearm"&&item.system.properties?.includes("Perfurante"),
  }:null;
  const concentration=modular?concentrationPlan(magic,result,pending.id):null;
  const delayed=!rupture&&currentRules&&magic&&(modular?(result.success&&(!(magic.invocation||magic.transformation)||Boolean(concentration))&&(magic.turns>0||result.comparisonPending&&concentration)):magic.modern?magic.turns>0:magic.turns>1);
  if(modular&&(magic.concentrate||brokenFoci.size)){
    changes["system.concentrations"]=(s.concentrations??[]).filter(record=>record.id!==pending.id&&
      !(record.foci??[]).some(focus=>brokenFoci.has(focus.id)));
    if(concentration&&(delayed||result.success&&!rupture))changes["system.concentrations"].push({...concentration,state:delayed?"preparing":"active"});
  }
  if(delayed)changes["flags."+rollNamespace+".casting"]={
    id:pending.id,turns:magic.turns,combatId:o.combatId,round:o.combatRound,
    impact:impact?{...impact,pavor:0}:null,element:magic.element,grade:magic.level??magic.grade,
    ...(modular?{version:9,concentrationId:concentration?.id??null,components:magic.components,primordial:magic.spent,focusSpent:magic.focusSpent,courage:magic.courage,reached:result.reached,result:{e:result.e,a:result.aRemaining,p:result.p}}:{}),
    modern:Boolean(magic.modern),comparisonPending:Boolean(result.comparisonPending),progress:0,turn:combat?.turn??0,turnCount:combat?.turns?.length??0,force:result.e+Math.floor(result.p/2)
  };
  if(revertForm)Object.assign(changes,revertDruidic(s,changes["system.life.value"]??s.life.value,changes["system.concentrations"]??s.concentrations));
  const outset=delayed&&impact?{...impact,damage:0,force:-1,piercing:false,sangramento:false,veneno:false}:impact;
  const generic=pending.version>=6&&!offensive;
  const label=o.asura?"Punho Supremo de Asura":o.lightHands?"Mãos Leves":magic?.shield?(modular?"Escudo Arcano":"Escudo Rúnico"):magic?.invocation?"Invocação Elemental":magic?.transformation?"Transformação Elemental":o.actionType==="attack"?"Ataque":magic?"Conjuração":"Codex RPG";
  const barrier=!modular&&magic?.shield?runeBarrier(result.e,result.p):null;
  const content = `<div class="codex-chat-result codex-chat-compact"><h3>${sources||label}</h3>
    <p>${escapeHTML(result.outcome)}${o.targetName ? ` · Alvo ${escapeHTML(o.targetName)}` : ""}</p>
    <div class="codex-chat-totals"><strong>${result.comparisonPending?"DE "+result.reached+" alcançável":"DE "+result.reached+" / "+(o.privateDefense?"reservada":result.de)}</strong><span class="codex-chat-rune-e">${result.e}ᛋ</span><span class="codex-chat-rune-a">${result.aRemaining}ᚨ</span><span class="codex-chat-rune-p">${result.p}ᚦ</span></div>
    ${ally ? `<p class="codex-chat-ally">ᚨ Turno de ${escapeHTML(ally.name||ally.actor.name||"um aliado")} antecipado · 1 Antecipar gasto · validação do Narrador.</p>` : ""}
    ${result.critical ? `<p>Crítico · ${result.critical} dados mantidos em faces críticas.</p>` : ""}
    ${result.comparisonPending&&o.martial?.postHit?`<p>Perícia preparada · se houver acerto, escolha ${escapeHTML(o.martial.candidates.join(" / "))} com o Narrador e registre o custo na mesa.</p>`:""}
    <details class="codex-chat-rolled"><summary>Dados rolados · ${pending.selected.length} de ${pending.dice.length} mantidos</summary>${kept}</details>
    <details class="codex-chat-extra"><summary>Detalhes da resolução</summary>
    <p>${label}</p>
    ${o.asura?'<p>'+(o.spiritualVersion===1?o.spiritualSpheres:5)+' Esferas Espirituais consumidas · dano neutro.</p>':""}
    ${o.fulminante?'<p>Fulminante · Disciplina elevada.</p>':""}
    ${riskLoss?'<p>Falha Arriscada · perde 1 Coragem (até o saldo disponível); consequência separada do custo da rolagem.</p>':""}
    ${o.combined?"<p>Ambidestria · "+escapeHTML(o.combined)+". Uma pilha compartilhada. O Narrador distribui os efeitos.</p>":""}
    ${o.companionHelp?'<p>Auxílio do companheiro · +1 Antecipar.</p>':""}
    ${delayed?'<p>Em preparação. O Narrador determina quando o efeito entra em vigor.</p>':""}
    ${rupture?'<p>Ruptura Elemental: o foco quebrou e o efeito volta contra o conjurador. Resolva o dano potencial na mesa.</p>':""}
    ${o.stealthAttack?'<p>Golpe Furtivo · um dado adicional da arma.</p>':""}
    ${o.potionResearch?'<p>Pesquisa Avançada em Poções · +1 Êxito.</p>':""}
    ${o.element?'<p>Elemento · '+escapeHTML(o.element)+'</p>':''}
    ${modular?'<p>Nv. '+magic.level+' · '+magic.turns+' turno(s) de preparação · '+magic.spent+' Mana Primordial + '+magic.focusSpent+' Mana Elemental.</p><p>'+
     magic.components.map(component=>escapeHTML(component.name)).join(" + ")+'</p>':magic?.modern?'<p>Nv. '+magic.level+' · '+magic.turns+' turno(s) · '+magic.mana+' Mana Primordial + '+magic.focusSpend+' Mana Elemental · +'+magic.elevation+' Graus temporários de Inteligência.</p>':magic?'<p>G'+magic.grade+' · '+(magic.turns===1?'imediata':magic.turns+' turnos')+' · '+magic.charges+' cargas'+(magic.amplify?' · amplificada':'')+(magic.pathMeters?' · trajetória '+magic.pathMeters+' m':'')+'</p>':''}
    ${barrier?'<p>Barreira por 1 rodada · '+barrier.e+' E e '+barrier.p+' P · DE e Integridade simbólica '+barrier.de+
     '. Resistência a '+escapeHTML(ELEMENTS.find(([id])=>id===magic.element)[1])+': 0,5 de dano por E e 0 por P. Resolva a barreira na mesa.</p>':''}
    ${o.projectile?`<p>Projétil · ${escapeHTML(o.projectile.type)}.${result.success&&o.projectile.effect?" "+escapeHTML(o.projectile.effect)+".":""}</p>`:""}
    ${result.comparisonPending&&o.martial?.primary?`<p>Característica declarada · ${escapeHTML(o.martial.primary)} · efeito condicionado à comparação pelo Narrador.</p>`:""}
    ${result.comparisonPending&&o.projectile?.effect?`<p>Efeito declarado do projétil · ${escapeHTML(o.projectile.effect)} · condicionado à comparação.</p>`:""}
    ${active.length ? `<p>Características · ${active.map(escapeHTML).join(", ")}.</p>` : ""}
    ${currentRules&&active.some(name=>!["Cortante","Perfurante"].includes(name))?'<p>O Narrador resolve as manobras ativadas.</p>':""}
    ${!generic&&!result.comparisonPending?`<p>Dano básico ${o.projectile?.zeroDamage?0:result.damage}${impact?"":" · resolução na mesa"}.</p>`:""}
    ${o.health ? `<p>Saúde ao agir · ${o.health.label}.</p>` : ""}
    <p>Custo · ${courage + (o.retentionPaid??0) + (usesLocal(actor)?0:(o.declaredCost??0)+paidFulminante(o)+(modular?magic.courage:0)) + Number(Boolean(o.stepPaid)&&(!currentRules||!usesLocal(actor)))} Coragem, ${pavor + (usesLocal(actor)?(o.declaredCost??0)+paidFulminante(o)+(modular?magic.courage:0):0) + Number(Boolean(o.stepPaid)&&currentRules&&usesLocal(actor))} Pavor local.</p>
    ${result.p&&!impact ? `<p>Pavor residual · ${result.p}P para resolução na mesa.</p>` : ""}
    ${overflow ? `<p>Crítico · ${overflow}P excedentes para adjudicação na reserva pública.</p>` : ""}
    </details></div>`;
  const {selected, ...summary} = publicRollResult(result, o.privateDefense);
  const adjudication = {
    combatId: combat?.id ?? null, round: o.combatRound ?? combat?.round ?? null, allyId: ally?.id ?? null,
    targetUuid: o.targetActorUuid, targetTokenUuid: o.targetTokenUuid,
    p: result.p, autoTarget:Boolean(impact), isTest:generic,
  };
  return {changes, content, result: {...summary, costs: {courage, pavor}, localReward, overflow}, adjudication,impact:outset};
}

export function publicRollResult(result, privateDefense) {
  if (!privateDefense) return result;
  const {de, ...visible} = result;
  return visible;
}
