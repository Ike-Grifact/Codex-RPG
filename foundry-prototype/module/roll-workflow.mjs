import { rollNamespace as NS, pendingRollEntry, pendingRollFor, preparePendingRoll, resolvePendingRoll, keepForActor, alternativesFor, rollResult, publicRollResult, castingFor } from "./roll-resolution.mjs";

import {symbolStep,symbolBudget} from "./roll-ui-budget.mjs";
import {lookupTarget, readDefense, sealDefense, sealResourceAudit, readResourceAudit, resourceAuditId} from "./roll-targets.mjs";

import {xpLedger} from "./rules.mjs";
import {tempEffectChange} from "./temp-effects.mjs";
import {escapeHTML} from "./roll-engine.mjs";
import {purchasePlan,grantVTPlan,reduceVTPlan,walletValue} from "./equipment-workflow.mjs";
import {armorFits,equipmentHands} from "./equipment-logic.mjs";
import {isGiant} from './druidic-core.mjs';
import {animalTransformationPlan,revertDruidic} from './transformations.mjs';
import {maxCourage,lifeMax,hasSmallCompanion} from './rules.mjs';
import {restChanges} from "./rest.mjs";
import {advancementPlan, creationMissing, gradeDetails, originChangePlan, skillRefundPlan, xpAdjustmentPlan} from "./advancement.mjs";
import {racialChoicesComplete,usesRacialRules,hasSkill,isRuna,racialOrigin} from "./races.mjs";
import {spherePlan,sphereRound,canUseTechnique} from "./techniques.mjs";
import {applyAttackImpact,impactSummary} from "./attack-impact.mjs";

import {actionResource,spendActionResource,usesLocal} from "./combat-resources.mjs";
import {resolveMartialCharacteristics} from "./martial-plan.mjs";
import {bloodChanges} from "./blood-marks.mjs";

import {castingProgress,castingUsesCombat,focusManaState,manaState,planActiveElements,reduceConcentrationIntegrity} from "./conjuration.mjs";
import {actorMagicContextPlan} from "./magic-environment.mjs";

const query = `${NS}.roll`;
const xpHistory = "xpHistory";
const refundHistory = "skillRefundHistory";
const approvalTimeout = 45000;
const queues = new Map();
let publishing = Promise.resolve();
const options = ["cancelP", "convertPairs", "characteristic", "secondCharacteristic", "thirdCharacteristic", "piercingBlocked", "activationPayment", "passAllyId"];

export function enqueueRoll(actor, user, request, dependencies = {}) {
  const previous = queues.get(actor.uuid) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(() => mutateRoll(actor, user, request, dependencies));
  queues.set(actor.uuid, next);
  return next.finally(() => {
    if (queues.get(actor.uuid) === next) queues.delete(actor.uuid);
  });
}

async function confirmAdvancement({title,content}){
  let timer;
  try{
    return await foundry.applications.api.DialogV2.confirm({
      window:{title}, content, rejectClose:false,
      yes:{label:"Confirmar"}, no:{label:"Cancelar"},
      render:(_event,dialog)=>{timer??=setTimeout(()=>void dialog.close(),approvalTimeout);},
    });
  }finally{clearTimeout(timer);}
}

const buildOf = actor => actor.system.toObject?.() ?? actor.system;

function pendingChanges(actor, roll) {
  const key = actor.isToken ? "tokenPendingRoll" : "pendingRoll";
  const changes = {[`flags.${NS}.${key}`]: roll};
  if (pendingRollEntry(actor).key !== key) changes[`flags.${NS}.-=pendingRoll`] = null;
  return changes;
}

async function mutateRoll(actor, user, request, {game = globalThis.game, chat = globalThis.ChatMessage, resolveUuid = globalThis.fromUuid, confirm = confirmAdvancement} = {}) {
  verifyAuthority(game);
  if (!actor.testUserPermission(user, "OWNER")) throw Error("Sem permissão para rolar por esta ficha.");
  const {key: pendingKey, roll: pending} = pendingRollEntry(actor);
  if(request.action==="tempEffect"){
    if(actor.type!=="character"||pending)throw Error("Finalize a rolagem; painel de efeitos do Aprendiz.");
    await actor.update(tempEffectChange(actor.system,request.id,request.delta,request.expected));
    return;
  }
  if(request.action==="attackShortcut"){
    if(pending)throw Error("Finalize a rolagem antes de editar atalhos.");
    const item=actor.items.get(request.itemId);
    if(item?.type!=="equipment"||!["weapon","firearm"].includes(item.system.kind))throw Error("Escolha uma arma no inventário.");
    const ids=(actor.getFlag(NS,"attackShortcuts")??[]).filter(id=>actor.items.has(id)&&id!==item.id);
    if(request.enabled===true)ids.push(item.id);
    await actor.setFlag(NS,"attackShortcuts",ids);
    return;
  }
  if(request.action==="origin"){
    if(pending)throw Error("Finalize a rolagem antes de mudar a origem.");
    const creating=Boolean(actor.getFlag(NS,"creationPending"));
    if(!creating&&!user.isGM)throw Error("O Narrador ajusta a origem de fichas concluídas.");
    const changes=originChangePlan(buildOf(actor),request,creating);
    if(request.race==="runa_espinhos"&&[...actor.items.values()].some(i=>i.system.kind==="armor"&&i.system.equipped)){
      changes.items=[...actor.items.values()].map(item=>{
        const data=item.toObject();
        if(data.system.kind==="armor")data.system.equipped=false;
        return data;
      });
    }
    await actor.update(changes);
    return;
  }
  if(request.action==="activeElements"){
    if(pending)throw Error("Finalize a rolagem antes de trocar os elementos ativos.");
    await actor.update({"system.memorizedElements":planActiveElements(actor.system,request.ids)});
    return;
  }
  if(request.action==="magicContext"){
    if(pending)throw Error("Finalize a rolagem antes de alterar o ambiente.");
    const scene=game.scenes.get(request.sceneId);
    await actor.update(actorMagicContextPlan(actor,scene,request));return;
  }
  if(request.action==="wearConcentration"){
    if(!user.isGM)throw Error("O desgaste exige o Narrador.");
    if(pending)throw Error("Finalize a rolagem antes de registrar desgaste.");
    const record=(actor.system.concentrations??[]).find(row=>row.id===request.id&&row.state==="active");
    if(!record||!Number.isSafeInteger(record.integrity)||record.integrity<=0||record.integrity!==request.expected)throw Error("Integridade indisponível ou alterada.");
    await actor.update({"system.concentrations":reduceConcentrationIntegrity(actor.system,record.id,1)});
    return;
  }
  if(request.action==="endConcentration"){
    if(!user.isGM)throw Error("A interrupção exige o Narrador.");
    const active=actor.system.concentrations??[];
    if(!active.some(record=>record.id===request.id&&record.state==="active"))return;
    if(request.id==="druidic-form"){await actor.update(revertDruidic(actor.system));return;}
    await actor.update({"system.concentrations":active.filter(record=>record.id!==request.id)});
    return;
  }
  if(request.action==="recoverFocus"){
    if(!user.isGM)throw Error("Somente o Narrador registra a recuperação fora de combate.");
    if(pending||game.combat?.started)throw Error("Finalize a rolagem e o combate antes de registrar a recuperação manual.");
    const item=actor.items.get(request.itemId);
    const focus=focusManaState(actor,item);
    if(!item||item.type!=="equipment"||!focus.recoverable||request.expected!==focus.available)throw Error("Foco indisponível, sem carga recuperável ou contador alterado.");
    await item.update({"system.focusCharges":focus.available+1});
    return {recovered:true};
  }
  if(request.action==="refreshMana"){
    if(!user.isGM)return;
    const changes={};
    if(Number.isSafeInteger(request.round)&&request.focusKey&&actor.getFlag(NS,"manaFocusRound")!==request.focusKey){
      const all=[...actor.items.values()];
      const recovering=all.filter(item=>item.system.kind==="focus"&&!item.system.broken&&!/pedra da alma/i.test(item.name)&&
        focusManaState(actor,item).recoverable>0);
      if(recovering.length)changes.items=all.map(item=>{
        const data=item.toObject();
        if(recovering.includes(item))data.system.focusCharges=focusManaState(actor,item).available+1;
        return data;
      });
      changes["flags."+NS+".manaFocusRound"]=request.focusKey;
    }
    if(request.turnKey&&actor.getFlag(NS,"manaOwnTurn")!==request.turnKey&&manaState(actor.system).max){
      if(manaState(actor.system).recoverable>0)changes["system.manaSpent"]=Math.max(0,(actor.system.manaSpent??0)-1);
      changes["flags."+NS+".manaOwnTurn"]=request.turnKey;
    }
    if(Object.keys(changes).length)await actor.update(changes);
    return;
  }
  if(request.action==="resolveCast"){
    if(!user.isGM)throw Error("A conclusão da conjuração exige o Narrador.");
    if(pending)throw Error("Publique a rolagem antes de resolver a conjuração.");
    const cast=castingFor(actor);
    if(!cast||cast.id!==request.id)return;
    const combat=game.combats.get(cast.combatId);
    const progress=castingProgress(cast,combat);
    if(request.automatic&&(cast.comparisonPending!==false||!castingUsesCombat(cast,combat)||progress<cast.turns))return;
    if(request.advance&&cast.modern){
      if(castingUsesCombat(cast,combat))throw Error("Avance o turno no combate.");
      await actor.setFlag(NS,"casting",{...cast,progress:Math.min(cast.turns,progress+1)});
      return;
    }
    if(!request.cancel&&request.sceneTime!==true&&
      (cast.modern?progress<cast.turns:combat?.started&&combat.round<cast.round+cast.turns-1))
      throw Error("A conjuração ainda está em preparação.");
    const next=publishing.then(async()=>{
      verifyAuthority(game);
      const receipt=!request.cancel&&cast.impact?await applyAttackImpact(cast.impact,cast.id+"-efeito",game,resolveUuid):null;
      if(cast.version>=9){
        const message=game.messages.get(cast.id.replaceAll("-","").slice(0,16));
        if(message?.getFlag(NS,"rollId")===cast.id&&!message.getFlag(NS,"castEffect")){
          const status=request.cancel?"Conjuração interrompida pelo Narrador.":cast.concentrationId?"Conjuração efetivada · efeito sustentado.":"Conjuração efetivada.";
          const outcomes=receipt?impactSummary(receipt,true):"";
          await message.update({content:message.content.replace(/<\/div>\s*$/,"<p class=\"codex-chat-impact\">"+escapeHTML([status,outcomes].filter(Boolean).join(" "))+"</p></div>"),
            ["flags."+NS+".castEffect"]:request.cancel?"cancelled":"activated"});
        }
      }
      verifyAuthority(game);
      const changes={["flags."+NS+".-=casting"]:null};
      if(cast.concentrationId){
        const records=actor.system.concentrations??[];
        changes["system.concentrations"]=request.cancel?records.filter(record=>record.id!==cast.concentrationId):
          records.map(record=>record.id===cast.concentrationId?{...record,state:"active"}:record);
      }
      await actor.update(changes);
    });
    publishing=next.catch(()=>{});
    return next;
  }
  if(request.action==="companion"){
    if(pending||!hasSkill(actor.system,"domar-criatura-pequena"))throw Error("Finalize a rolagem e verifique Domar Criatura Pequena.");
    const name=String(request.name??"").trim().slice(0,70);
    const species=request.species==="serpente"?"serpente":"outro";
    const companion={name,species,present:request.present===true};
    if(companion.present&&!name)throw Error("Informe o nome da criatura domesticada.");
    const next={...buildOf(actor),companion};
    const life=actor.system.life.value;
    const difference=lifeMax(next)-lifeMax(actor.system);
    await actor.update({"system.companion":companion,"system.life.value":life?Math.max(0,Math.min(lifeMax(next),life+difference)):0});
    return;
  }
  if(request.action==="blood"){
    if(pending||actor.getFlag(NS,"creationPending"))throw Error("Finalize a criação ou a rolagem antes de modificar as Marcas de Sangue.");
    await actor.update(bloodChanges(actor,request,game.combat));
    return;
  }
  if(request.action==="sphere"){
    if(pending)throw Error("Finalize a rolagem antes de mudar as Esferas Espirituais.");
    if(usesLocal(actor)&&request.kind==="absorb")throw Error("Absorver Esferas recupera Coragem e exige adjudicação para inimigos.");
    const spend=request.kind==="create"?spendActionResource(actor,1,game.combat):{};
    const changes=spherePlan({...buildOf(actor),courage:actor.system[actionResource(actor)]},request.kind,sphereRound(game.combat),user.isGM);
    if(usesLocal(actor)&&request.kind==="create")delete changes["system.courage"];
    await actor.update({...changes,...spend});
    return;
  }
  if(request.action==="declareTechnique"){
    const names={"sentido-elemental":"Sentido Elemental","corpo-fechado":"Corpo Fechado","impacto-psiquico":"Impacto Psíquico"};
    const id=request.kind;
    if(!Object.hasOwn(names,id)||pending||!canUseTechnique(actor.system,id))
      throw Error("A Perícia não está disponível ou falta Coragem.");
    await actor.update(spendActionResource(actor,1,game.combat));
    return {declared:names[id]};
  }
  if(request.action==="resetRuneShield"){
    if(!user.isGM||!isRuna(actor.system)||pending)throw Error("A renovação diária exige Narrador e ficha livre.");
    await actor.update({"system.runeShieldFreeUsed":false});
    return;
  }
  if(request.action==="perseverance"){
    if(pending)throw Error("Finalize a rolagem antes de marcar Perseverança.");
    if(!usesRacialRules(actor.system)||racialOrigin(actor.system)!=="humano"||actor.system.perseverancaUsed){
      throw Error("Perseverança Humana indisponível.");
    }
    await actor.update({"system.perseverancaUsed":true});
    return;
  }
  if(request.action==='resource'){
    if(usesLocal(actor)&&request.field==='system.courage')throw Error('Inimigos operam com Pavor local.');
    if(!['system.life.value','system.courage'].includes(request.field)||![-1,1].includes(request.delta))throw Error('Recurso inválido.');
    const current=request.field==='system.courage'?actor.system.courage:actor.system.life.value;
    const limit=request.field==='system.courage'?Math.max(current,maxCourage(actor.system.level)):lifeMax(actor.system);
    const next=Math.max(0,Math.min(limit,current+request.delta));
    if(request.field==="system.life.value"&&request.delta<0&&actor.system.transformation?.size==="pequena"){await actor.update(revertDruidic(actor.system,next));return;}
    await actor.update({[request.field]:next});return;
  }
  if(request.action==='transform'){
    if(pending)throw Error('Finalize a rolagem antes de transformar.');
    if(request.revert){await actor.update(revertDruidic(actor.system));return;}
    if(actor.system.transformation?.kind)throw Error('Reverta a forma atual antes de transformar novamente.');
    const plan=animalTransformationPlan(actor.system,request,actor.system[actionResource(actor)],actor);
    await actor.update({...plan.changes,...spendActionResource(actor,plan.courage,game.combat)});return;
  }
  if(request.action==='rest'){
    if(usesLocal(actor))throw Error('O descanso de Coragem é exclusivo de personagens jogadores.');
    if(pending||actor.getFlag(NS,"creationPending"))throw Error('Finalize a criação ou a rolagem antes de descansar.');
    if(!['short','long','longRepair'].includes(request.kind))throw Error('Descanso inválido.');
    const short=request.kind==='short',repair=request.kind==='longRepair';
    const recover=short&&hasSkill(actor.system,'recobrar-coragem');
    const detail=short?(recover?'curto e cena narrativa (Recobrar Coragem)':'curto, sem recuperação natural de Vida/Coragem'):(repair?'longo, optando por reparo manual em vez de recuperar Coragem':'longo de recuperação, sem optar pelo reparo');
    const approved=await confirm({title:'Confirmar descanso',content:'<p>Confirmar descanso '+detail+' de '+escapeHTML(actor.name??"Personagem")+'?</p>'});
    if(!approved)throw Error('Descanso cancelado.');
    verifyAuthority(game);
    if(pendingRollFor(actor))throw Error('A ficha tem uma rolagem pendente.');
    const {changes,notice}=restChanges(actor.system,request.kind);
    if(Object.keys(changes).length)await actor.update(changes);
    return {rest:notice};
  }
  if(request.action==='grantVT'){
    if(!user.isGM)throw Error("O Narrador ajusta os recursos de troca.");
    if(pending)throw Error("Finalize a rolagem antes de adicionar VT.");
    const receipts=actor.getFlag(NS,"vtGrants")??[];
    if(receipts.includes(request.id))return;
    const items=grantVTPlan(actor,request);
    await actor.update({items,["flags."+NS+".vtGrants"]:[...receipts,request.id].slice(-50)});
    return;
  }
  if(request.action==='reduceVT'){
    if(!user.isGM)throw Error("O Narrador ajusta os recursos de troca.");
    if(pending)throw Error("Finalize a rolagem antes de reduzir VT.");
    const receipts=actor.getFlag(NS,"vtReductions")??[];
    if(receipts.some(entry=>entry.id===request.id))return;
    const balance=walletValue(actor);
    if(request.expectedBalance!==balance)throw Error("O saldo mudou. Confira a bolsa antes de reduzir VT.");
    const items=reduceVTPlan(actor,request);
    await actor.update({items,["flags."+NS+".vtReductions"]:[...receipts,{id:request.id,quantity:request.quantity,balanceBefore:balance,balanceAfter:balance-request.quantity,userId:user.id,at:Date.now()}].slice(-50)});
    return;
  }
  if(request.action==='purchase'){
    const history=actor.getFlag(NS,'purchases')??[];
    if(history.some(entry=>entry.id===request.id))return {purchased:false};
    if(pending)throw Error('Finalize a rolagem antes de comprar.');
    const {items,entry,load}=purchasePlan(actor,request);
    if(request.expectedLoad!==undefined&&request.expectedLoad!==JSON.stringify(load))
      throw Error("A carga ou o pagamento mudou. Confira a nova prévia antes de comprar.");
    await actor.update({items,['flags.'+NS+'.purchases']:[...history,{...entry,userId:user.id,at:Date.now()}]});
    return {purchased:true};
  }
  if(request.action==='equipment'){
    if(pending)throw Error('Finalize a rolagem antes de modificar o equipamento.');
    const item=actor.items.get(request.itemId);
    if(item?.type!=='equipment')throw Error('Equipamento indisponível.');
    if(item.system.kind==='resource'&&!user.isGM)throw Error('O Narrador ajusta os recursos de troca.');
    const path=request.path;
    const fields=['quantity','integrity.value','integrity.max','ammo.value','ammo.max','equipped','properties','associatedEquipment','embeddedWeapon','description'];
    if(!fields.includes(path))throw Error('Campo de equipamento inválido.');
    let value=request.value;
    if(path==='equipped'){
      value=value===true;
      if(value&&equipmentHands(item)){
        const occupied=[...actor.items].filter(other=>other.id!==item.id&&other.system.equipped)
          .reduce((total,other)=>total+equipmentHands(other),0);
        if(occupied+equipmentHands(item)>2)throw Error("Mãos ocupadas. Guarde uma arma ou escudo antes de equipar.");
      }
      if(value&&item.system.kind==="armor"){
        if(isRuna(actor.system))throw Error("Runa Espinhos não pode equipar armaduras físicas.");
        if(!armorFits(actor.system,item))throw Error("A ficha não atende aos requisitos para equipar esta armadura.");
        const otherArmors=actor.items.filter(other=>other.id!==item.id&&other.system.kind==="armor"&&other.system.equipped);
        await actor.updateEmbeddedDocuments("Item",[{_id:item.id,"system.equipped":true},
          ...otherArmors.map(other=>({_id:other.id,"system.equipped":false}))]);
        return;
      }
    }
    else if(path==='properties'){
      if(!Array.isArray(value)||value.length>24||value.some(x=>typeof x!=='string'||x.length>100))throw Error('Propriedades inválidas.');
    }else if(['description','associatedEquipment','embeddedWeapon'].includes(path)){
      if(typeof value!=='string'||value.length>5000)throw Error('Texto inválido.');
      if(path==='associatedEquipment'&&item.system.elementalStone&&value&&value!==item.system.associatedEquipment){const support=actor.items.get(value);if(!support||support.id===item.id||support.system.kind==='focus'||support.system.ammoRole||['resource','tradeSeal'].includes(support.system.kind))throw Error('Suporte inválido.');}
      if(path==='embeddedWeapon'&&(item.system.kind!=='shield'||!['','medio','pesado'].includes(value)))throw Error('Arma cravada inválida.');
    }else if(!Number.isInteger(value)||value<0||value>100000||(path==='quantity'&&value<1))throw Error('Quantidade inválida.');
    if(path==='quantity'&&item.system.elementalStone&&value!==1)throw Error('Cada fonte possui reserva própria.');
    const changes={['system.'+path]:value};
    if(path==='integrity.value'&&value>item.system.integrity.max)throw Error('Integridade acima do máximo.');
    if(path==='integrity.max')changes['system.integrity.value']=Math.min(value,item.system.integrity.value);
    if(path==='ammo.value'&&value>item.system.ammo.max)throw Error('Munição acima do máximo.');
    if(path==='ammo.max')changes['system.ammo.value']=Math.min(value,item.system.ammo.value);
    await item.update(changes);
    return;
  }
  if (request.action === "adjustXP") {
    if (!user.isGM) throw Error("Somente o Narrador pode ajustar XP adicional.");
    if (pending) throw Error("Finalize ou descarte a rolagem antes de editar.");
    let plan=xpAdjustmentPlan(buildOf(actor),request);
    if(plan.delta<0){
      const accepted=await confirm({title:"Retirar XP adicional",
        content:"<p>Retirar "+(-plan.delta)+" XP de "+escapeHTML(actor.name)+"? O XP adicional passará de "+plan.previous+" para "+plan.next+".</p>"});
      if(!accepted)throw Error("A retirada de XP foi cancelada.");
      verifyAuthority(game);
      if(pendingRollFor(actor))throw Error("Finalize ou descarte a rolagem antes de editar.");
      plan=xpAdjustmentPlan(buildOf(actor),request);
    }
    const entry={userId:user.id,userName:user.name,at:Date.now(),...plan};
    await actor.update({"system.xp":plan.next,["flags."+NS+"."+xpHistory]:[...(actor.getFlag(NS,xpHistory)??[]),entry]});
    return;
  }
  if (request.action === "advance" || request.action === "completeCreation") {
    if (pending) throw Error("Finalize ou descarte a rolagem antes de editar.");
    const creationPending = Boolean(actor.getFlag(NS, "creationPending"));
    if (request.action === "completeCreation") {
      if (!creationPending) return;
      if (!racialChoicesComplete(actor.system)) throw Error("Complete as escolhas de elementos da origem.");
      const missing = creationMissing(actor.system);
      if (missing.attr || missing.training) throw Error("Adquira um Atributo G1 e um Conhecimento ou uma Prática G1.");
      if(xpLedger(actor.system).left<0)throw Error("O XP investido excede o total da ficha.");
      await actor.update({"system.life.value":lifeMax(actor.system),[`flags.${NS}.-=creationPending`]:null});
      return;
    }
    const advance=request.advance??{};
    if(advance.kind==="grade"&&!Number.isInteger(advance.expectedGrade))throw Error("Confira o Grau atual antes de alterar.");
    const refund=advance.kind==="skill"&&advance.remove===true;
    if(refund&&!Number.isInteger(advance.expectedRefund))throw Error("Confira o reembolso antes de devolver.");
    // A fila valida a compra e o orçamento no estado atual do Actor.
    let changes=advancementPlan(buildOf(actor),advance,creationPending);
    if(refund&&!creationPending){
      const preview=skillRefundPlan(buildOf(actor),advance.key);
      const accepted=await confirm({title:"Autorizar devolução de Perícia",
        content:"<p>"+escapeHTML(user.name)+" solicita devolver "+escapeHTML(preview.name)+" de "+
          escapeHTML(actor.name)+". A devolução libera "+preview.refund+" XP.</p>"});
      if(!accepted)throw Error("A devolução de Perícia não foi autorizada pelo Narrador.");
      verifyAuthority(game);
      if(!actor.testUserPermission(user,"OWNER")||pendingRollFor(actor))throw Error("A ficha não está disponível para edição.");
      const system=buildOf(actor),plan=skillRefundPlan(system,advance.key);
      changes=advancementPlan(system,advance,false);
      const entry={skillId:advance.key,xpRefund:plan.refund,spentBefore:plan.spentBefore,spentAfter:plan.spentAfter,
        requestedBy:user.id,authorizedBy:game.user.id,at:Date.now()};
      changes["flags."+NS+"."+refundHistory]=[...(actor.getFlag(NS,refundHistory)??[]),entry];
    }
    if(advance.kind==="grade"&&advance.delta===-1&&!creationPending&&!user.isGM){
      const row=gradeDetails(buildOf(actor),advance.group,advance.key);
      const accepted=await confirm({title:"Autorizar redução de Grau",
        content:"<p>"+escapeHTML(user.name)+" pede para reduzir "+escapeHTML(row.name)+" de "+escapeHTML(actor.name)+
          " de G"+row.grade+" para G"+(row.grade-1)+", liberando "+row.refund+" XP.</p>"});
      if(!accepted)throw Error("A redução de Grau não foi autorizada pelo Narrador.");
      verifyAuthority(game);
      if(!actor.testUserPermission(user,"OWNER")||pendingRollFor(actor))throw Error("A ficha não está disponível para edição.");
      changes=advancementPlan(buildOf(actor),advance,Boolean(actor.getFlag(NS,"creationPending")));
    }
    if(creationPending){
      const next=structuredClone(buildOf(actor));
      for(const [path,value] of Object.entries(changes)){
        if(!path.startsWith("system."))continue;
        const keys=path.split(".").slice(1),last=keys.pop();
        let obj=next;for(const key of keys)obj=obj[key]??=( {} );obj[last]=value;
      }
      changes["system.life.value"]=lifeMax(next);
    }
    await actor.update(changes);
    return;
  }
  if (request.action === "target") {
    const target = lookupTarget(game, user, request.sceneId, request.targetIds, request.dodges === true);
    return target && {name: target.name, de: target.canInspect ? target.de : null, armorCategory: target.canInspect ? target.armorCategory : ""};
  }
  if (request.action === "grade") {
    if (!Number.isInteger(request.value) || request.value < 1 || request.value > 6) throw Error("Grau inválido.");
    if (request.value === actor.system.threatGrade) return;
    if (pending?.publication) throw Error("Retome a publicação antes de alterar o Grau.");
    const changes = {"system.threatGrade": request.value};
    if (pending) changes[`flags.${NS}.-=${pendingKey}`] = null;
    await actor.update(changes);
    return;
  }
  if (request.action === "start") {
    if (pending) return {started: false};
    if(actor.system.transformation?.kind==='animal'&&!isGiant(actor.system)&&request.options?.mode==='conjuracao')throw Error('A forma animal não pode conjurar.');
    if (actor.getFlag(NS, "creationPending")) throw Error("Conclua a criação do Aprendiz antes de rolar.");
    const { pending: draft, roll, changes, privateDE } = await preparePendingRoll(actor, request, user, game);
    verifyAuthority(game);
    if(draft.options.privateDefense)draft.options.sealedDE=await sealDefense(game,draft,privateDE);
    await actor.update({...changes, ...pendingChanges(actor, draft)});
    return {started: true, roll: roll.toJSON()};
  }
  if (!pending || pending.id !== request.id) return;
  // Se a mensagem foi criada mas a atualização da ficha falhou, só concluir o descarte.
  const discardId=pending.id.replaceAll("-","").slice(0,16);
  const discarded=game.messages?.get(discardId)?.getFlag(NS,"discardedRollId")===pending.id;
  if(discarded&&request.action!=="discard")throw Error("Rolagem descartada. Clique em Descartar novamente para concluir a limpeza.");

  if (request.action === "finish") {
    if(!pending.publication&&pending.keepConfirmed===false)throw Error("Confirme os dados mantidos primeiro.");
    // Acertos simultâneos podem atingir o mesmo alvo ou o outro atacante.
    const next=publishing.then(()=>publish(actor,user,pending,game,chat,resolveUuid));
    publishing=next.catch(()=>{});
    return next;
  }
  if (request.action === "preview" && pending.options.privateDefense && !pending.publication) {
    const de = await readDefense(game, pending);
    return {
      summary: pending.selected.length ? publicRollResult(rollResult(actor, pending, de), true) : null,
      comparisons: request.summaryOnly?[]:alternativesFor(actor, pending, de).map(result => publicRollResult(result, true)),
    };
  }
  if (pending.publication) throw Error("A ação foi confirmada. Retome a publicação no chat.");
  if (request.action === "discard") {
    // Publicação idempotente antes da atualização de recursos: se o chat falhar, a
    // pendência permanece e pode ser repetida. Se a limpeza falhar, o recibo
    // impede finalizar as faces e a fila garante uma única devolução.
    await publishDiscard(actor,user,pending,game,chat,discardId);
    const refund=!usesLocal(actor)&&pending.options.step===true&&pending.options.stepPaid===true;
    const concentrate=pending.version>=9&&pending.options.magic?.concentrate;
    if(refund||concentrate){
      const changes={["flags."+NS+".-="+pendingKey]:null};
      if(concentrate)changes["system.concentrations"]=(actor.system.concentrations??[]).filter(record=>record.id!==pending.id);
      if(refund){
        const current=actor.system.courage;
        changes["system.courage"]=Math.max(current,Math.min(maxCourage(actor.system.level),current+1));
        const spent=actor.getFlag(NS,"courageSpent");
        if(spent?.key===pending.options.combatId+":"+pending.options.combatRound&&spent.amount>0)
          changes["flags."+NS+".courageSpent"]={...spent,amount:spent.amount-1};
      }
      // Débito reservado e pendência são alterados atomicamente; repetir descarte não credita novamente.
      await actor.update(changes);
    }else await actor.unsetFlag(NS, pendingKey);
    return;
  }
  const config = {...pending.options};
  let selected = pending.selected;
  let keepConfirmed = pending.keepConfirmed;
  if(request.action === "confirmKept") {
    if(!selected.length)throw Error("Selecione os dados mantidos.");
    keepConfirmed=true;
  } else if(request.action === "editKept") {
    keepConfirmed=false;
    Object.assign(config,{cancelP:0,convertPairs:0,passAllyId:""});
    if(pending.version>=9)Object.assign(config,{secondCharacteristic:"",thirdCharacteristic:"",...(config.martial?.postHit?{characteristic:""}:{})});
  } else if (request.action === "keep") {
    if(keepConfirmed===true)throw Error("Volte aos dados antes de alterar a seleção.");
    const ids = request.ids;
    if (!Array.isArray(ids) || ids.length > keepForActor(actor, config.extraKeep,pending.version??7)
      || new Set(ids).size !== ids.length || ids.some(id => !pending.dice.some(die => die.id === id))) {
      throw Error("Seleção de dados inválida ou acima do limite.");
    }
    selected = [...ids];
    Object.assign(config, {cancelP: 0, convertPairs: 0, passAllyId: ""});
    if(pending.version>=9)Object.assign(config,{secondCharacteristic:"",thirdCharacteristic:"",...(config.martial?.postHit?{characteristic:""}:{})});
  } else if(request.action === "symbolStep"){
    if(keepConfirmed!==true)throw Error("Confirme os dados mantidos primeiro.");
    const result=rollResult(actor,pending,await readDefense(game,pending));
    const next=symbolStep(config,result,request.key,request.delta);
    if(next===null)throw Error("Distribuição de Antecipar indisponível.");
    config[request.key]=next;
    if(config.martial?.postHit&&!rollResult(actor,{...pending,options:config},await readDefense(game,pending)).success)Object.assign(config,{characteristic:"",secondCharacteristic:"",thirdCharacteristic:""});
  } else if (request.action === "option" && options.includes(request.key)) {
    const {key, value} = request;
    if(keepConfirmed===false)throw Error("Confirme os dados mantidos primeiro.");
    if(key==="characteristic"&&pending.version>=9&&!config.martial?.postHit)
      throw Error("Declare a característica principal antes de rolar.");
    if (["cancelP", "convertPairs"].includes(key)) {
      if (!Number.isSafeInteger(value) || value < 0 || value > 100) throw Error("Quantidade de Antecipar inválida.");
      if(keepConfirmed===true&&pending.version>=9)throw Error("Use os contadores de Antecipar.");
    } else if(key==="piercingBlocked"){
      if(!user.isGM||typeof value!=="boolean")throw Error("O Narrador confirma o bloqueio da propriedade.");
    } else if (typeof value !== "string" || value.length > 200) throw Error("Opção inválida.");
    if (key === "activationPayment" && value!=="courage") throw Error("A ativação usa Coragem. PP foi revogado.");
    if(keepConfirmed===true&&key==="passAllyId"&&value){
      const combat=game.combats.get(config.combatId),ally=combat?.combatants.get(value);
      const result=rollResult(actor,pending,await readDefense(game,pending));
      if(!combat?.started||!ally?.actor||ally.actor.uuid===actor.uuid||ally.actor.uuid===config.targetActorUuid||!symbolBudget(config,result).canPass)throw Error("Escolha um aliado e reserve 1 Antecipar.");
    }
    config[key] = value;
    if (key === "characteristic") config.secondCharacteristic = "";
    if (key === "characteristic"||key==="secondCharacteristic") config.thirdCharacteristic="";
    if(config.martial?.postHit&&["characteristic","secondCharacteristic","thirdCharacteristic"].includes(key)&&value){
      const result=rollResult(actor,pending,await readDefense(game,pending));
      if(keepConfirmed!==true||!result.success||!config.martial.candidates.includes(value))throw Error("Escolha a característica somente após o acerto confirmado.");
      if(key!=="characteristic"&&!config.characteristic||key==="thirdCharacteristic"&&!config.secondCharacteristic)throw Error("Selecione primeiro a característica anterior.");
      const checked=resolveMartialCharacteristics(config.martial,result,[config.secondCharacteristic,config.thirdCharacteristic].filter(Boolean),config.characteristic);
      if(checked.errors.length)throw Error(checked.errors.join(" "));
      // O custo total é novamente validado na resolução autoritativa, antes do débito.
    }
  } else return;
  await actor.update(pendingChanges(actor, {...pending, selected, ...(keepConfirmed===undefined?{}:{keepConfirmed}), options: config}));
}

function verifyAuthority(game) {
  if (game.user && !game.user.isActiveGM) throw Error("O Narrador ativo mudou. Tente novamente.");
}

async function publishDiscard(actor,user,pending,game,chat,id){
  verifyAuthority(game);
  const existing=()=>game.messages.get(id);
  const matches=()=>existing()?.getFlag(NS,"discardedRollId")===pending.id;
  if(matches())return;
  if(existing())throw Error("O identificador de descarte já está em uso.");
  const content='<div class="codex-chat-discarded"><h3>Rolagem descartada</h3><p>'+escapeHTML(actor.name??"Personagem")+' descartou a rolagem.</p></div>';
  try{
    await chat.create({_id:id,author:user.id,speaker:chat.getSpeaker({actor}),content,
      flags:{[NS]:{discardedRollId:pending.id,rollVersion:pending.version??7}}},{keepId:true});
  }catch(error){if(!matches())throw error;}
  if(!matches())throw Error("Registro de descarte ainda não confirmado. Tente descartar novamente.");
}

// A auditoria tem documento próprio, de autoria do Mestre, e não integra as flags da rolagem pública.
async function publishResourceAudit(actor,pending,game,chat) {
  const publication=pending.publication;
  if(!publication.auditRequired)return; // não reconstruir saldos de publicações antigas
  verifyAuthority(game);
  const recipients=game.users.filter(user=>user.isGM).map(user=>user.id);
  if(!recipients.length||!game.user?.isGM||!recipients.includes(game.user.id))throw Error("Auditoria requer destinatários Mestre.");
  // Compatibilidade com mensagens privadas já publicadas pela revisão anterior.
  if([...game.messages.values()].some(message=>message.getFlag(NS,"resourceAuditRollId")===pending.id))return;
  const id=await resourceAuditId(pending.id);
  const matches=()=>game.messages.get(id)?.getFlag(NS,"resourceAuditRollId")===pending.id;
  if(matches())return;
  if(game.messages.get(id)||id===publication.id)throw Error("O identificador de auditoria já está em uso.");
  // Não inventar o saldo de uma publicação pendente anterior à captura criptografada.
  const {life,courage}=publication.sealedResourceAudit?await readResourceAudit(game,pending,publication.sealedResourceAudit):{life:null,courage:null};
  const label=value=>Number.isInteger(value)&&value>=0?String(value):"—";
  const content='<div class="codex-chat-result codex-chat-compact"><h3>Auditoria de recursos · '+escapeHTML(actor.name??"Personagem")+'</h3><p>Vida: '+label(life)+' · Coragem: '+label(courage)+'</p><small>Rolagem '+escapeHTML(pending.id)+'</small></div>';
  try{
    await chat.create({_id:id,author:game.user.id,speaker:chat.getSpeaker({actor}),whisper:recipients,content,
      flags:{[NS]:{resourceAuditRollId:pending.id,resourceAudit:{life:Number.isInteger(life)?life:null,courage:Number.isInteger(courage)?courage:null}}}},{keepId:true});
  }catch(error){if(!matches())throw error;}
  if(!matches())throw Error("Auditoria ainda não confirmada. Use Retomar publicação.");
}

async function publish(actor, user, pending, game, chat, resolveUuid) {
  verifyAuthority(game);
  if (!pending.publication) {
    if (pending.version < 3 && game.messages.some(message => message.getFlag(NS, "rollId") === pending.id)) {
      await actor.unsetFlag(NS, pendingRollEntry(actor).key);
      return;
    }
    const {changes, content, result, adjudication, impact} = resolvePendingRoll(actor, pending, game, await readDefense(game, pending));
    const id = pending.id.replaceAll("-", "").slice(0, 16);
    const snapshot={
      life:changes["system.life.value"]??actor.system.life?.value??null,
      courage:usesLocal(actor)?null:(changes["system.courage"]??actor.system.courage??null),
    };
    // O snapshot acompanha a atualização atômica, mas cifrado com a chave local do Mestre.
    const sealedResourceAudit=await sealResourceAudit(game,pending,snapshot);
    const publication = {id, author: user.id, content, result, adjudication, impact, auditRequired:true,sealedResourceAudit};
    pending = {...pending, publication};
    // Persist costs and the recoverable publication in a single Actor update.
    await actor.update({...changes, ...pendingChanges(actor, pending)});
  }

  const publication = pending.publication;
  const existing = () => game.messages.get(publication.id);
  const matches = () => existing()?.getFlag(NS, "rollId") === pending.id;
  if(existing()&&!matches())throw Error("O identificador de publicação já está em uso.");
  const receipt=publication.impact?await applyAttackImpact(publication.impact,pending.id,game,resolveUuid):null;
  const impactText=receipt?impactSummary(receipt,pending.options.privateDefense):"";
  verifyAuthority(game);
  await publishResourceAudit(actor,pending,game,chat);
  if (!matches()) {
    try {
      await chat.create({
        _id: publication.id, author: publication.author, speaker: chat.getSpeaker({actor}),
        content: impactText?publication.content.replace(/<\/div>\s*$/,`<p class="codex-chat-impact">${escapeHTML(impactText)}</p></div>`):publication.content,
        flags: {[NS]: {
          rollId: pending.id, rollVersion:pending.version??7, result: publication.result, dice: pending.dice, kept: pending.selected,
          adjudication: publication.adjudication,
        }},
      }, {keepId: true});
    } catch (error) {
      if (!matches()) throw error;
    }
  }
  if (!matches()) throw Error("Publicação ainda não confirmada. Use Retomar publicação.");
  const current = pendingRollEntry(actor);
  if (current.roll?.id === pending.id) await actor.unsetFlag(NS, current.key);
}

export function registerRollQueries() {
  CONFIG.queries[query] = async ({actorUuid, ...request}, {user}) => {
    if (!game.user.isActiveGM) throw Error("O Narrador ativo mudou. Tente novamente.");
    const actor = await fromUuid(actorUuid);
    if (actor?.documentName !== "Actor") throw Error("Ficha indisponível.");
    return enqueueRoll(actor, user, request);
  };
}

export async function requestRoll(actor, request) {
  if (!actor.isOwner) throw Error("Sem permissão para rolar por esta ficha.");
  const gm = game.users.activeGM;
  if (!gm) throw Error("Conecte um Narrador para sincronizar a rolagem.");
  if (gm.id === game.user.id) return enqueueRoll(actor, game.user, request);
  if (!game.user.hasPermission("QUERY_USER")) {
    throw Error("O Narrador precisa habilitar Consultar Usuário nas permissões do Foundry para sincronizar rolagens.");
  }
  const needsApproval=request.action==='rest'||request.action==="adjustXP"&&request.delta<0||
    request.action==="advance"&&(request.advance?.delta===-1||request.advance?.remove===true);
  return gm.query(query,{...request,actorUuid:actor.uuid},needsApproval?{timeout:approvalTimeout+15000}:undefined);
}
