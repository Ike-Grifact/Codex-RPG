import {isGiant,druidActivityBonus} from "./druidic-core.mjs";
import {druidicOptions} from "./transformations.mjs";
/* Codex RPG — ficha de Actor para Foundry v14. */
import {ATTRIBUTES,KNOWLEDGES,PRACTICES,SKILLS,SITUATIONS,
 sourceDice,sourceLabel,faceSymbols,buildPool,canElevateSource,hasSmallCompanion,starterPurchasePlan,lifeMax,healthByLife,maxCourage,
 loadCapacity,mayComplement,canRepeatDiscipline,sourcePairError,isDiscipline,disciplineNeedsAttribute,attributesOnly,xpLedger,monsterCap,isMaximumFace,passiveAnticipar} from "./rules.mjs";
import {requestRoll} from "./roll-workflow.mjs";
import {arrangeSessionHeader} from "./mobile-access.mjs";
import {compactRollGroups,retentionCharge,fixedRollAnchor,fixedModifierPreview} from "./roll-preview.mjs";
import {symbolBudget} from "./roll-ui-budget.mjs";
import {keepForActor,rollResult,alternativesFor,usesLocal,pendingRollFor,castingFor} from "./roll-resolution.mjs";
import {dieSvg,faceIcons} from "./dice-icons.mjs";
import {equippedDie,equippedArmor,defenseDisplay,effectiveWeaponRange,hasMapWeaponRange,carriedWeight,armorWeightLabel,loadStatus,itemLoad,firearmPlan} from "./equipment-logic.mjs";
import {actorKinds} from "./creation.mjs";
import {createCodexActor,createCodexItem} from "./creation-ui.mjs";
import {escapeHTML} from "./roll-engine.mjs";
import {showCodexDice} from "./dice-so-nice.mjs";
import {G1_CATALOG} from "./catalog.mjs";
import {equipmentView} from './equipment-view.mjs';
import {purchasePlan} from "./equipment-workflow.mjs";
import {confirmPurchase,formatLoad,loadCaption,renderPurchasePreview} from "./trade-ui.mjs";
import {openSkillDefinition} from "./compendium-data.mjs";
import {iconPath,skillIconId} from "./iconography.mjs";
import {raceName,allOwnedSkills,hasSkill,racialBand,racialGrants,skillNameFor,isRuna} from "./races.mjs";
import {magicIntelligenceDice,focusElement,castingProgress,castingUsesCombat,activeElements} from "./conjuration.mjs";
import {prepareCombatAction,selectionOptions,changeRollSource} from "./combat-action.mjs";
import {canAsura,canUseTechnique,fulminanteFor,sphereRound,sphereState,weaponMastery} from "./techniques.mjs";
import {historicalBardNames} from "./bard.mjs";
import {standardMovement} from "./movement.mjs";
import {actionResource,healthCost,spendActionResource,unpaidFulminante} from "./combat-resources.mjs";
import {composerView,magicMemory,magicDraftUses} from "./magic-interface.mjs";
import {placeSpellArea,toggleWeaponRange,placeConcentrationMarker} from "./map-tools.mjs";
import {configureMagicEnvironment} from "./magic-environment.mjs";
import {martialPlan,martialCharacteristicLimit,projectilePlan,projectileOptions,martialFulminanteFor,fulminanteChoices,martialSkillChoices,postHitDeclaration,resolveMartialCharacteristics} from "./martial-plan.mjs";
import {combinedAction} from "./combined-action.mjs";
import {TEMP_EFFECTS,rollGrade,activeTempEffect,immuneTempEffect} from "./temp-effects.mjs";
const NS="codex-rpg-foundry";
const draft=()=>({base:null,second:null,complement:null});
const defaults=()=>({mode:"normal",actionType:"",manualDamage:false,deDeferred:true,de:1,situation:"neutral",extraKeep:false,activationPavor:1,step:false,stepDieId:"",
 cancelP:0,convertPairs:0,equipmentId:"",pairedItemId:"",projectileId:"",projectileType:"",activateProjectile:false,magicElement:"",magicComponents:[],magicPrimordial:0,
 magicFocusUse:{},magicFocusAcceleration:{},magicConversion:{},magicConcentrate:false,magicConcentrationMana:0,
 druidActivity:"",magicShield:false,magicShieldElement:"",magicInvocation:false,magicInvocationElement:"",magicTransformation:false,magicTransformationElement:"",magicControlIntegrity:"",
 weaponSkillArmed:"",fulminante:false,companionHelp:false,lightHands:false,potionResearch:false,stealthAttack:false,asura:false,asuraDieId:"",characteristic:"",secondCharacteristic:"",activationPayment:"courage"});
const eq=(x,y)=>!!x&&x.group===y.group&&x.key===y.key;
const desktopRollMedia="(min-width: 851px)";
const sheetTabs=[
 ["play","Jogar","Rolagens e ações"],["evolution","Evolução","XP e investimentos"],
 ["genetic","Codex Genético","Mapa de Perícias"],["inventory","Inventário","Equipamentos e VT"],["lore","Lore","Identidade"],["notes","Notas","Registro"]
];
const inventoryTabs=[
 ["bag","Mochila e equipamentos","▣"],["wallet","Bolsa · VT","◈"],
 ["shop","Mercado e compras","✧"]
];
function compactDice(sides){
 const counts=new Map();
 for(const die of sides)counts.set(die,(counts.get(die)??0)+1);
 return [...counts].sort(([a],[b])=>a-b).map(([sides,count])=>({sides,count,icon:dieSvg(sides)}));
}
function healthBands(system){
 const health=healthByLife(system,system.life.value);
 return health.bands.map((amount,i)=>{
  const lower=health.bands.slice(i+1).reduce((sum,n)=>sum+n,0);
  const current=Math.max(0,Math.min(amount,system.life.value-lower));
  return {amount,current,filled:current>0,critical:(i===2&&health.id==="incapacitado")||(i===3&&health.id==="inconsciente"),label:["Saudável","Ferido","Incapacitado","Inconsciente"][i]};
 });
}
function cards(list,group,s,d,editing=false){
 return list.map(([key])=>({key,group,label:sourceLabel(group,key,s),
 xpLabel:{discount:"↓ XP reduzido",elevated:"↑ XP aumentado"}[racialBand(s,group,key)],
 grade:Number(s[{attribute:"attributes",knowledge:"knowledges",practice:"practices"}[group]]?.[key]||0),
 effectiveGrade:rollGrade(s,group,key),
 temporary:rollGrade(s,group,key)!==Number(s[{attribute:"attributes",knowledge:"knowledges",practice:"practices"}[group]]?.[key]||0),
 dice:sourceDice(group,key,s,editing?Number(s[{attribute:"attributes",knowledge:"knowledges",practice:"practices"}[group]]?.[key]||0):undefined).map(sides=>({sides,icon:dieSvg(sides)})),
 compactDice:compactDice(sourceDice(group,key,s,editing?Number(s[{attribute:"attributes",knowledge:"knowledges",practice:"practices"}[group]]?.[key]||0):undefined)),
 isSelected:[d.base,d.second,d.complement].some(source=>eq(source,{group,key})),
 isBase:eq(d.base,{group,key}),isSecond:eq(d.second,{group,key}),isComplement:eq(d.complement,{group,key})&&!isRepeat(d)}));
}
const markerText=v=>(v[0]?v[0]+"ᛋ ":"")+(v[1]?v[1]+"ᚨ ":"")+(v[2]?v[2]+"ᚦ":"")||"Vazio";
function acquiredSkills(actor){
 const system=actor.system;
 const owned=new Set(allOwnedSkills(system)),grants=new Set(racialGrants(system));
 const martialSkills=new Set(actor.items.filter(item=>item.system.kind==="weapon"||item.system.kind==="firearm").flatMap(item=>{
  const plan=martialPlan(actor,item);
  return plan.trained&&plan.die>0&&martialSkillChoices(actor,item,plan.skill).length?[plan.skill]:[];
 }));
 return SKILLS.filter(skill=>owned.has(skill.id)).map(skill=>({
  id:skill.id,name:skillNameFor(system,skill),racial:grants.has(skill.id),
  icon:iconPath(skillIconId(skill.id,skill.family)),
  shortName:skillNameFor(system,skill).replace(/\s*\(exclusiv[oa][^)]*\)\s*$/i,""),activation:skill.effects?.[0]?.activation==="Consultar descrição normativa"?"Consultar":skill.effects?.[0]?.activation??"Consultar",
  detail:skill.detail,passive:(skill.effects??[]).length>0&&(skill.effects??[]).every(effect=>/^passiv/i.test(effect.activation??"")),weaponAction:martialSkills.has(skill.id)
 })).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
}
function selectedItem(actor,opts){return actor.items.get(opts.equipmentId)||null;}
const isRepeat=d=>isDiscipline(d.complement)&&[d.base,d.second].some(isDiscipline);
export class CodexCharacterSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2){
 static DEFAULT_OPTIONS={classes:["codex-rpg","codex-character-sheet"],position:{width:1120,height:820},
 window:{resizable:true},actions:{
 scrollSheetTop(){const content=this.element?.querySelector(".window-content");content?.scrollTo({top:0,behavior:"auto"});},
 async sheetPage(_event,target){if(target.dataset.page==="play")this._sessionPane="actions";await this._selectSheetPage(target.dataset.page);this._showSheetState(this.element);},
 async sessionTab(_event,target){
  const pane=target.dataset.sessionTab;
  if(!["spells","skills"].includes(pane)||attributesOnly(this.actor.system)&&!(pane==="spells"&&isGiant(this.actor.system)))return;
  this._selectResource();this._sessionPane=pane;await this._selectSheetPage("play");this._showSheetState(this.element);
 },
 async openMarket(){const {openCodexMarket}=await import("./market-window.mjs");return openCodexMarket(this.actor);},
 prepareElement(_event,target){
  const id=target.dataset.element;
  if(this._busy||this._editing||this._pending||!this.actor.isOwner||!activeElements(this.actor.system).some(([key])=>key===id))return;
  if(this._opts.mode==="conjuracao"&&this._draft.second){
   this._opts.magicElement=id;
   if(!this._opts.magicComponents.length){
    if(this._opts.magicShield)this._opts.magicShieldElement=id;
    if(this._opts.magicInvocation)this._opts.magicInvocationElement=id;
     if(this._opts.magicTransformation)this._opts.magicTransformationElement=id;
   }
   return this.render();
  }
  return this._prepareCombat("spell",target,"",id);
 },
 inventoryPage(_event,target){if(target.dataset.pane==="shop")return CodexCharacterSheet.DEFAULT_OPTIONS.actions.openMarket.call(this);this._inventoryPage=target.dataset.pane;this._showSheetState(this.element);},
 resourceDetails(event,target){
  const vital=target.dataset.vital;
  this._selectResource(vital);
  if(this._resource&&event?.detail===0)this.element.querySelector('[data-vital-panel="'+this._resource+'"] [data-action="resourceDetails"]')?.focus({preventScroll:true});
 },
 createCharacter(){return createCodexActor();},
 resolveCast(_event,target){return this._request({action:"resolveCast",id:target.dataset.id,cancel:target.dataset.cancel==="true",sceneTime:target.dataset.sceneTime==="true",advance:target.dataset.advance==="true"});},
 endConcentration(_event,target){return this._request({action:"endConcentration",id:target.dataset.id});},
 wearConcentration(_event,target){if(!game.user.isGM||this._pending||this._busy)return;return this._request({action:"wearConcentration",id:target.dataset.id,expected:Number(target.dataset.expected)});},
 async showConcentrations(){await this.openMapConcentration();},
 async mapSpellArea(_event,target){try{const view=composerView(this.actor,this._opts,canvas.scene);const row=target.dataset.id?view.catalog.find(r=>r.id===target.dataset.id):null;if(target.dataset.id?!row?.area:!view.hasArea)return;const name=row?.name||view.components.map(r=>r.name).join(" + ")||view.selectedLabel;if(!name)return;await placeSpellArea(this.actor,name);}catch(error){ui.notifications.warn(error.message);}},
 mapWeaponRange(_event,target){try{toggleWeaponRange(this.actor,this.actor.items.get(target.dataset.id));}catch(error){ui.notifications.warn(error.message);}},
 async mapConcentration(_event,target){try{await placeConcentrationMarker(this.actor,target.dataset.id);}catch(error){ui.notifications.warn(error.message);}},
 async editEnvironment(){await configureMagicEnvironment(canvas.scene);return this.render();},
 async resetEnvironment(){if(!this.actor.isOwner||this._pending||this._busy)return;return this._request({action:"magicContext",reset:true,sceneId:canvas.scene?.id});},
 toggleActiveElement(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner)return;
  const id=target.dataset.element;
  const memory=magicMemory(this.actor.system),choice=memory.choices.find(row=>row.id===id);
  if(!choice||choice.disabled)return;
  const ids=memory.active.filter(row=>!row.base&&row.id!==id).map(row=>row.id);
  if(!choice.active)ids.push(id);
  return this._request({action:"activeElements",ids,removedElement:choice.active?id:""});
 },
 async openMagicComposer(){
  CodexCharacterSheet.closeRoll.call(this);
  this._sessionPane="spells";
  await this._selectSheetPage("play");
  this._showSheetState(this.element);
 },
 addManifestation(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner||this._opts.mode!=="conjuracao")return;
  const view=composerView(this.actor,this._opts,canvas.scene),row=view.catalog.find(x=>x.id===target.dataset.id);
  if(!row?.canAdd)return;
  this._opts.magicComponents.push({element:view.elementId,id:row.id});
  return this.render();
 },
 stepMagicMana(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner||this._opts.mode!=="conjuracao")return;
  const view=composerView(this.actor,this._opts,canvas.scene);
  this._opts.magicPrimordial=Math.max(0,Math.min(view.primordialLimit,view.primordial+Number(target.dataset.delta)));
  return this.render();
 },
 removeManifestation(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner||this._opts.mode!=="conjuracao")return;
  const index=Number(target.dataset.index);
  if(!Number.isInteger(index)||index<0||index>=this._opts.magicComponents.length)return;
  this._opts.magicComponents.splice(index,1);
  const retained=new Set(this._opts.magicComponents.map(row=>row.element));
  for(const id of Object.keys(this._opts.magicConversion))if(!retained.has(id))delete this._opts.magicConversion[id];
  return this.render();
 },
 toggleMagicTechnique(_event,target){
  const shield=target.dataset.kind==="shield",key=shield?"magicShield":"magicInvocation";
  const active=!this._opts[key];
  this._opts.magicShield=shield&&active;
  this._opts.magicInvocation=!shield&&active;
   this._opts.magicTransformation=false;this._opts.magicTransformationElement="";
  this._opts.magicShieldElement=this._opts.magicShield?this._opts.magicElement:"";
  this._opts.magicInvocationElement=this._opts.magicInvocation?this._opts.magicElement:"";
  if(this._opts.magicShield)this._opts.actionType="";
  return this.render();
 },
 saveCompanion(){
  const form=this.element.querySelector("[data-small-companion]");
  return this._request({action:"companion",name:form.querySelector("[data-companion-name]").value,
   species:form.querySelector("[data-companion-species]").value,present:form.querySelector("[data-companion-present]").checked});
 },
 lightHands:CodexCharacterSheet.lightHands,
 sphere(_event,target){return this._request({action:"sphere",kind:target.dataset.kind});},
 bloodMarks(_event,target){if(this._editing||this._pending||this._busy||!this.actor.isOwner)return;return this._request({action:"blood",kind:"adjust",delta:Number(target.dataset.delta),expected:Number(target.dataset.expected)});},
 bloodTransfusion(_event,target){if(this._editing||this._pending||this._busy||!this.actor.isOwner)return;if(!confirm("Registrar Transfusão Sanguinária resolvida com o Narrador? −1 Coragem, −3 Marcas de Sangue inimigo, +1 Vida."))return;return this._request({action:"blood",kind:"transfusion",expected:Number(target.dataset.expected)});},
 chooseSource:CodexCharacterSheet.chooseSource,repeatDiscipline:CodexCharacterSheet.repeatDiscipline,showRoll:CodexCharacterSheet.showRoll,adjustGrade:CodexCharacterSheet.adjustGrade,toggleEditing:CodexCharacterSheet.toggleEditing,
 adjustResource:CodexCharacterSheet.adjustResource,closeRoll:CodexCharacterSheet.closeRoll,
 clearDraft:CodexCharacterSheet.clearDraft,executeRoll:CodexCharacterSheet.executeRoll,
 confirmKept:CodexCharacterSheet.confirmKept,symbolStep:CodexCharacterSheet.symbolStep,elevateSource:CodexCharacterSheet.elevateSource,toggleExtraKeep:CodexCharacterSheet.toggleExtraKeep,editKept:CodexCharacterSheet.editKept,toggleKept:CodexCharacterSheet.toggleKept,discardRoll:CodexCharacterSheet.discardRoll,
 purchaseStarter:CodexCharacterSheet.purchaseStarter,finalizeRoll:CodexCharacterSheet.finalizeRoll,
 addEquipment:CodexCharacterSheet.addEquipment,openEquipment:CodexCharacterSheet.openEquipment,
 toggleEquip:CodexCharacterSheet.toggleEquip,adjustIntegrity:CodexCharacterSheet.adjustIntegrity,
 removeEquipment:CodexCharacterSheet.removeEquipment,addCatalogEquipment:CodexCharacterSheet.addCatalogEquipment,
 editPortrait:CodexCharacterSheet.editPortrait,adjustPavor:CodexCharacterSheet.adjustPavor
 ,rest(_event,target){return this._request({action:'rest',kind:target.dataset.kind});},
  recoverFocus(_event,target){if(!game.user.isGM||this._editing||this._pending||this._busy)return;return this._request({action:"recoverFocus",itemId:target.dataset.id,expected:Number(target.dataset.expected)});},
  transform:CodexCharacterSheet.transform
 ,buyEquipment:CodexCharacterSheet.buyEquipment,
 grantVT(_event,target){
  const group=target.closest("[data-vt-grant]");
  const quantity=group.querySelector("[data-vt-quantity]");
  if(!quantity.reportValidity())return;
  return this._request({action:"grantVT",id:crypto.randomUUID(),resource:group.querySelector("[data-vt-resource]").value,quantity:quantity.valueAsNumber});
 },
 convertMonsterDie(_event,target){
  return this._request({action:"advance",advance:{kind:"monsterD20",key:target.dataset.key,
   delta:Number(target.dataset.delta),expected:Number(target.dataset.expected)}});
 },
 consultOwnedSkill(_event,target){return openSkillDefinition(target.dataset.id);},
 tempEffect(_event,target){
  if(this._editing||this._pending||this._busy)return;
  return this._request({action:"tempEffect",id:target.dataset.id,delta:Number(target.dataset.delta),expected:Number(target.dataset.expected)});
 },
 async toggleFulminante(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner||pendingRollFor(this.actor))return;
  const id=target.dataset.id;
  if(!["golpe-fulminante","disparo-fulminante"].includes(id))return;
  const actor=this.actor,current=selectedItem(actor,this._opts);
  if(this._opts.fulminante&&martialFulminanteFor(actor,current)===id){
   this._opts.fulminante=false;return this.render();
  }
  try{
   const choices=fulminanteChoices(actor,id);
   if(!choices.length)throw Error("Equipe uma arma compatível e confira os requisitos da Perícia (ou Pugilismo).");
   spendActionResource(actor,1,game.combat);
   let equipmentId;
   if(this._opts.actionType==="attack"&&martialFulminanteFor(actor,current)===id)equipmentId=current?.id??"";
   else if(choices.length===1)equipmentId=choices[0].id;
   else {
    const picked=await foundry.applications.api.DialogV2.input({window:{title:"Escolher equipamento para Fulminante"},rejectClose:false,content:'<label>Arma<select name="weapon">'+choices.map(row=>'<option value="'+escapeHTML(row.id)+'">'+escapeHTML(row.name)+'</option>').join("")+'</select></label>'});
    if(!picked)return;equipmentId=picked.weapon;
   }
   if(this._pending||this._editing||this._busy||pendingRollFor(actor))return;
   if(martialFulminanteFor(actor,actor.items.get(equipmentId))!==id)throw Error("Equipamento ou habilitação mudou.");
   if(this._opts.actionType==="attack"&&this._opts.equipmentId===equipmentId&&this._draft.second){
    this._opts.fulminante=true;return this.render();
   }
   return this._prepareCombat("attack",target,equipmentId,"",{fulminante:true});
  }catch(error){ui.notifications.warn(error.message);}
 },
 async prepareMagicSkill(_event,target){
  if(this._busy||this._editing||this._pending||!this.actor.isOwner)return;
  const id=target.dataset.id;
  if(!["escudo-arcano","invocacao-elemental","transformacao-elemental"].includes(id)||!canUseTechnique(this.actor.system,id))return;
  const elements=activeElements(this.actor.system);
  if(!elements.length){ui.notifications.warn("Escolha um elemento ativo.");return;}
  const key=({"escudo-arcano":"magicShield","invocacao-elemental":"magicInvocation","transformacao-elemental":"magicTransformation"})[id];
  if(this._opts.mode==="conjuracao"&&this._draft.second){
   this._opts[key]=!this._opts[key];
   if(this._opts[key])for(const other of ["magicShield","magicInvocation","magicTransformation"])if(other!==key){this._opts[other]=false;this._opts[other+"Element"]="";}
   this._opts[key+"Element"]=this._opts[key]?this._opts.magicElement:"";
   if(this._opts[key]){this._opts.actionType="";this._opts.de=0;}
   return this.render();
  }
  return this._prepareCombat("spell",target,"","",{[key]:true});
 },
 async prepareMartialSkill(_event,target){
  const actor=this.actor,id=target.dataset.id;
  const locked=()=>this._busy||this._editing||this._pending||!actor.isOwner||pendingRollFor(actor);
  if(locked()||!canUseTechnique(actor.system,id))return;
  if(this._opts.weaponSkillArmed===id){this._opts.weaponSkillArmed="";return this.render();}
  const snapshot=JSON.stringify([this._opts,this._draft]),stillCurrent=()=>!locked()&&snapshot===JSON.stringify([this._opts,this._draft]);
  const weapons=actor.items.filter(item=>martialSkillChoices(actor,item,id).length);
  if(!weapons.length){ui.notifications.warn("Equipe uma arma compatível com esta Perícia.");return;}
  const current=this._opts.actionType==="attack"?weapons.find(item=>item.id===this._opts.equipmentId):null;
  try{
   const data=current?{weapon:current.id}:weapons.length===1?{weapon:weapons[0].id}:await foundry.applications.api.DialogV2.input({
    window:{title:"Escolher arma equipada"},rejectClose:false,
    content:'<label>Arma<select name="weapon">'+weapons.map(item=>'<option value="'+escapeHTML(item.id)+'">'+escapeHTML(item.name)+'</option>').join("")+'</select></label>'
   });
   if(!data?.weapon||!stillCurrent()||!martialSkillChoices(actor,actor.items.get(data.weapon),id).length)return;
   const options={weaponSkillArmed:id,characteristic:"",activateProjectile:false};
   if(current&&current.id===data.weapon&&this._draft.second){Object.assign(this._opts,options);return this.render();}
   return this._prepareCombat("attack",target,data.weapon,"",options);
  }catch(error){ui.notifications.warn(error.message);}
 },prepareAction:CodexCharacterSheet.prepareAction,
 prepareEquipment:CodexCharacterSheet.prepareEquipment,cravarEquipment:CodexCharacterSheet.cravarEquipment,
 attackShortcut(_event,target){
  return this._request({action:"attackShortcut",itemId:target.dataset.id,enabled:target.dataset.enabled==="true"});
 }
 }};
 static PARTS={body:{template:"systems/codex-rpg-foundry/templates/character-sheet.hbs",scrollable:[""]}};
 constructor(options={}){
  super(options);
  this._draft=draft();this._opts=defaults();this._pending=null;
  this._rollOpen=false;this._rollMinimized=false;this._busy=false;this._editing=false;
  this._equipmentFilters={family:'all',weight:'all',shopFamily:'all',shopWeight:'all'};
  this._sheetPage="play";
  this._inventoryPage="bag";
  this._scrollPositions=new Map();
 }
 async openMapConcentration(id){this._resource="concentration";this._showResource(this.element);if(id){const row=[...this.element.querySelectorAll("[data-concentration-id]")].find(e=>e.dataset.concentrationId===id);row?.scrollIntoView({block:"nearest"});row?.focus({preventScroll:true});}}
 get title(){return [actorKinds[this.actor?.type],this.actor?.name].filter(Boolean).join(" · ")||super.title;}
 async _prepareContext(options){
  const ctx=await super._prepareContext(options),actor=this.actor,s=actor.system,d=this._draft,monster=!!s.monsterRules,animal=!!s.animalRules,attributesOnly=monster||animal||s.transformation?.kind==='animal',ledger=xpLedger(s),
   load=loadStatus(s,carriedWeight(actor)),
   hasFirstAttribute=ATTRIBUTES.some(([key])=>Number(s.attributes?.[key]||0)>=1),
   hasTraining=[...KNOWLEDGES.map(([k])=>s.knowledges?.[k]),...PRACTICES.map(([k])=>s.practices?.[k])].some(n=>Number(n||0)>=1);
  this._pending=pendingRollFor(actor);
  const canPrepare=actor.isOwner&&!this._editing&&!this._pending&&!actor.getFlag(NS,"creationPending");
  const elements=activeElements(s),round=sphereRound(game.combat),spheres=sphereState(s,round);
  const available=s[actionResource(actor)]??0,resourceName=usesLocal(actor)?"Pavor local":"Coragem";
  const skills=acquiredSkills(actor).map(skill=>({...skill,
   bloodTransfusion:skill.id==="transfusao-sanguinaria",
   fulminante:["golpe-fulminante","disparo-fulminante"].includes(skill.id),
   magicTechnique:["escudo-arcano","invocacao-elemental","transformacao-elemental"].includes(skill.id),
   magicActive:["escudo-arcano","invocacao-elemental","recuperacao-elemental","encantar-com-elemento","cancelar-magia","desencantar","espelho-magico","transformacao-elemental","mudanca-elemental","sentido-elemental","explosao-runica","transfusao-sanguinaria"].includes(skill.id),
   enabled:canPrepare&&canUseTechnique(s,skill.id),
   armed:this._opts.fulminante&&martialFulminanteFor(actor,selectedItem(actor,this._opts))===skill.id,
   weaponEffect:skill.weaponAction&&this._opts.actionType==="attack"&&this._opts.weaponSkillArmed===skill.id,
  }));
  const companion=hasSkill(s,"domar-criatura-pequena")?{...s.companion,serpente:s.companion?.species==="serpente",active:hasSmallCompanion(s)}:null;
  const castingPending=castingFor(actor);
  const castingCombat=castingPending?game.combats.get(castingPending.combatId):null;
  if(this._pending)this._editing=false;
  const canOpenDNA=actor.isOwner&&!attributesOnly;
  if(!canOpenDNA&&this._sheetPage==="genetic")this._sheetPage="play";
  const defense=defenseDisplay(actor);
  const wornArmor=equippedArmor(actor);
  const armorSys=wornArmor?.system,armorMax=Math.max(0,Number(armorSys?.integrity?.max)||0);
  const armorCurrent=Math.min(armorMax,Math.max(0,Number(armorSys?.integrity?.value)||0));
  const armorCard=wornArmor?{
   id:wornArmor.id,name:wornArmor.name,integrity:armorCurrent,maximum:armorMax,
   hasMaximum:armorMax>0
  }:null;
  ctx.codex={
   sphere:canPrepare&&!attributesOnly&&canUseTechnique(s,"invocar-esfera-espiritual")?{
    ...spheres,ready:canAsura(s,round),manualRound:game.user.isGM&&!round,
    canCreate:spheres.createdThisRound<5&&spheres.count<5&&s.courage>0,
    absorb:canUseTechnique(s,"absorver-esferas"),step:canUseTechnique(s,"passo-etereo"),
    ranged:canUseTechnique(s,"disparo-esferas-espirituais")
   }:null,
   lightHands:canPrepare&&!attributesOnly&&canUseTechnique(s,"maos-leves"),
   equipment:equipmentView(actor,this._equipmentFilters),hasDruidic:s.skills.includes('pericia-druidica'),druidCasting:isGiant(s),druidActivityLabel:s.transformation?.size==="pequena"?"Furtividade":s.transformation?.size==="media"?"Atletismo":"",druidActivitySelected:!!this._opts.druidActivity,transformed:!!s.transformation?.kind,
   movement:standardMovement(s,actor.items),canAttack:canPrepare,canCast:canPrepare&&(!attributesOnly||isGiant(s))&&elements.length>0,
   diceLegend:[4,6,10,12,20].map(sides=>({sides,icon:dieSvg(sides)})),
   actorName:actor.name,portrait:actor.img,defaultPortrait:actor.img==="icons/svg/mystery-man.svg",editing:this._editing&&actor.isOwner,
   canOpenDNA,canCreateCharacter:Actor.implementation.canUserCreate(game.user),appId:this.id,isGM:game.user.isGM,
   pages:sheetTabs.filter(([id])=>id!=="genetic"||canOpenDNA).map(([id,label,description])=>({id,label,description})),
   inventoryPages:inventoryTabs.map(([id,label,icon])=>({id,label,icon})),
   identityOpen:this.element?.querySelector(".codex-identity-details")?.open,
   progressOpen:this.element?.querySelector(".codex-creation-panel")?.open ?? (!attributesOnly&&!s.monsterHumanoidRules&&!(hasFirstAttribute&&hasTraining)),
   actorTypeLabel:actorKinds[actor.type],
   sheetLocation:actor.isToken?"Token na cena":actor.prototypeToken?.actorLink===false?"Ficha-base":"",
   concept:s.concept,race:raceName(s.race),virtue:s.virtue,personality:s.personality,
   notes:s.notes,abilities:s.abilities,leader:s.leader,isHostile:actor.type!=="character",
   level:s.level,life:Math.min(s.life.value,lifeMax(s)),lifeMax:lifeMax(s),medical:s.life.medical,
   healthBands:healthBands(s),showHealthStatus:healthByLife(s,s.life.value).label!=="Saudável",health:healthByLife(s,s.life.value),healthActionCost:healthCost(actor,healthByLife(s,s.life.value)),companion,castingPending:castingPending?{...castingPending,
    elapsed:castingProgress(castingPending,castingCombat),ready:castingProgress(castingPending,castingCombat)>=castingPending.turns,manualClock:castingPending.modern&&!castingUsesCombat(castingPending,castingCombat)}:null,magicMemory:(!attributesOnly||s.transformation?.kind==="animal")?magicMemory(s,{editable:canPrepare,options:this._opts,scene:canvas.scene,actor}):null,resourceName,
   inCombat:!!game.combat?.started,canRest:canPrepare&&actor.type==="character"&&!this._busy,
   canRecoverFocus:canPrepare&&game.user.isGM&&!game.combat?.started&&!this._busy,
   sangramento:s.status?.sangramento,envenenado:s.status?.envenenado,
   courage:s.courage,courageMax:maxCourage(s.level),de:defense.de,deCalculation:defense.calculation,deCondition:defense.condition,armorCard,
   armorWeight:armorWeightLabel(actor),capacity:load.capacity,loadUsed:formatLoad(load.used),
   loadFree:formatLoad(Math.max(0,load.capacity-load.used)),loadText:loadCaption(load),
   standardLoad:!monster&&!animal,bodyCapacity:load.capacity-3,overloaded:load.overloaded,
   loadPercent:Math.min(100,load.percent),loadMeter:Math.min(load.used,load.capacity),
   ownedSkills:skills,passiveSkills:skills.filter(skill=>skill.passive),
   sessionSkills:skills.filter(skill=>!skill.passive),
   activeActionSkills:skills.filter(skill=>skill.fulminante||skill.weaponAction),
   activeMagicSkills:skills.filter(skill=>skill.magicActive).map(skill=>({...skill,magicArmed:skill.magicTechnique&&this._opts.mode==="conjuracao"&&(skill.id==="escudo-arcano"?this._opts.magicShield:skill.id==="transformacao-elemental"?this._opts.magicTransformation:this._opts.magicInvocation)})),
   situationOptions:Object.entries(SITUATIONS).map(([id,x])=>({id,label:x.label,selected:this._opts.situation===id})),
   statusNote:s.status?.note??"",hiddenStatus:s.status?.hidden,
   showTempEffects:actor.type==="character"&&!attributesOnly,
   canEditTempEffects:actor.type==="character"&&canPrepare&&!attributesOnly,
   tempEffects: TEMP_EFFECTS.filter(([id])=>!immuneTempEffect(s,id)&&activeTempEffect(s,id)>0).map(([id,name,hint])=>({id,name,hint,count:activeTempEffect(s,id)})),
   availableTempEffects:TEMP_EFFECTS.filter(([id])=>!immuneTempEffect(s,id)&&!activeTempEffect(s,id)).map(([id,name])=>({id,name})),
   fulminanteArmed:skills.find(skill=>skill.armed)?.shortName,
   equipChoices:actor.items.filter(item=>item.type==="equipment"&&["weapon","firearm","focus","shield","armor"].includes(item.system.kind)).map(item=>({id:item.id,name:item.name,equipped:item.system.equipped})),
    historicalBard:historicalBardNames(actor),
    xp:s.xp,canAdjustXP:game.user.isGM&&!this._pending,xpLedger:ledger,hasCreationMinimum:s.monsterHumanoidRules||(hasFirstAttribute&&hasTraining),
    starterAttributes:ATTRIBUTES.map(([id,name])=>({id,name})),
    starterTraining:[
     ...KNOWLEDGES.map(([id,name])=>({value:"knowledge:"+id,name:"Conhecimento · "+name})),
     ...PRACTICES.map(([id,name])=>({value:"practice:"+id,name:"Prática · "+name}))
    ],
   isMonster:monster,isAnimal:animal,attributesOnly,isHumanoid:["humanoid","monsterHumanoid"].includes(actor.type),
   threatGrade:s.threatGrade,pavorLocal:s.pavorLocal,pavorCap:monsterCap(s.threatGrade),
   catalog:G1_CATALOG.map((row,i)=>({id:String(i),name:row.name})),
   attributes:cards(ATTRIBUTES,"attribute",s,d,this._editing).map(row=>({...row,
    upgrades:s.monsterD20?.[row.key]??0,canUpgrade:monster&&row.dice.some(die=>die.sides===12)&&ledger.left>=60
   })),
   knowledges:attributesOnly?[]:cards(KNOWLEDGES,"knowledge",s,d,this._editing),
   practices:attributesOnly?[]:cards(PRACTICES,"practice",s,d,this._editing),
   gear:actor.items.filter(i=>i.type==="equipment").map(i=>({
    id:i.id,name:i.name,kind:i.system.kind,grade:i.system.grade,weight:i.system.weight,
    quantity:i.system.quantity,equipped:i.system.equipped,range:effectiveWeaponRange(s,i.system),
    integrity:i.system.integrity.value,integrityMax:i.system.integrity.max,die:i.system.die,dieIcon:dieSvg(i.system.die),priceVT:i.system.priceVT
   })),
   selectedBase:d.base?sourceLabel(d.base.group,d.base.key,s):"",
   selectedSecond:d.second?sourceLabel(d.second.group,d.second.key,s):"",
   selectedComplement:d.complement?sourceLabel(d.complement.group,d.complement.key,s):"",
   selecting:!!d.base&&!d.second,preparing:!!d.base&&!!d.second&&!this._editing&&!this._pending,
   hasPending:!!this._pending,isOwner:actor.isOwner,canKeep:!this._busy
  };
  ctx.codex.sessionWeapons=ctx.codex.equipment.repertoire.filter(row=>row.equipped&&(row.kind==="weapon"||row.kind==="firearm")).map(row=>{
    const item=actor.items.get(row.id),martial=martialPlan(actor,item,null,{});
    const die=martial.die,baseDie=Number(row.die)||({leve:6,medio:10,pesado:12})[row.category]||0;
    return {...row,mapRange:hasMapWeaponRange(item?.system),enabledDie:die,sessionDie:die||baseDie,sessionDieIcon:dieSvg(die||baseDie),
     reducedDie:Boolean(die&&baseDie&&die!==baseDie),baseDie,firearm:row.kind==="firearm",
     selected:this._opts.actionType==="attack"&&this._opts.equipmentId===row.id,
     canPrepare:canPrepare&&Boolean(die)};
   });
  ctx.codex.sessionFoci=ctx.codex.equipment.repertoire.filter(row=>row.equipped&&row.kind==="focus");
  if(ctx.codex.preparing){
   const {mode,actionType}=this._opts;
   const casting=mode==="conjuracao";
   const item=casting?null:selectedItem(actor,this._opts);
   const weapon=actionType==="attack"?martialPlan(actor,item,null,this._opts):null;
   const die=weapon?.die??(item?equippedDie(actor,item,mode):0);
   const fulminante=actionType==="attack"?martialFulminanteFor(actor,item):"";
   let firearm,firearmError;
   if(mode==="armas"&&item?.system.kind==="firearm")try{firearm=firearmPlan(actor,item);}catch(error){firearmError=error.message;}
   const companionHelp=Boolean(actionType&&companion?.active);
   const magic=casting?composerView(actor,this._opts,canvas.scene):null;
   if(magic&&d.second.key!==magic.castingAttribute){
    d.second={group:"attribute",key:magic.castingAttribute};
    if(d.complement?.key===d.second.key&&d.complement.group==="attribute")d.complement=null;
   }
   if(magic)magic.castingName=sourceLabel("attribute",magic.castingAttribute,s);
   const stealthAvailable=actionType==="attack"&&item?.system.kind==="weapon"&&die&&canUseTechnique(s,"golpe-furtivo");
   const potionAvailable=mode==="normal"&&!this._opts.lightHands&&canUseTechnique(s,"pesquisa-avancada-pocoes");
   const asuraAvailable=actionType==="attack"&&[d.base,d.second,d.complement].some(x=>x?.group==="attribute"&&x.key==="forca")&&canAsura(s,round,item,available);
   const buildOptions={mode,actionType,contextApproved:true,equipmentDie:die,firearmDice:firearm?.dice,magicAttribute:magic?.castingAttribute,magicDice:magic&&this._opts.step?magicIntelligenceDice(magic.castingGrade,magic.elevation,true,{npc:s.monsterHumanoidRules}):magic?.castingDice,kineticPair:magic?.castingAttribute==="influencia",currentFulminante:true,ambidextrous:Boolean(this._opts.pairedItemId),fulminante:this._opts.fulminante?fulminante:"",lightHands:this._opts.lightHands,
    stealthAttack:this._opts.stealthAttack&&stealthAvailable};
   const plan=buildPool(s,d,{...buildOptions,step:this._opts.step,stepDieId:this._opts.stepDieId,asura:this._opts.asura});
   if(this._opts.fulminante&&!fulminante)plan.errors.push("Fulminante indisponível: confira arma e Perícia.");
   if(ctx.codex.health.id==="morto")plan.errors.push("Vida zero: a ficha não pode agir.");
   const cost=healthCost(actor,ctx.codex.health)+Number(this._opts.step)+(magic?.courage??0)+
    Number(Boolean(this._opts.asura))+Number(this._opts.fulminante)+Number(this._opts.companionHelp)+(this._opts.asura?0:Number(this._opts.extraKeep));
   try{spendActionResource(actor,cost,game.combat);}catch(error){plan.errors.push(error.message);}
   if(casting&&castingPending)plan.errors.push("Resolva primeiro a conjuração em preparação.");
   if(this._opts.equipmentId&&!die){plan.errors.push("Equipamento indisponível para esta ação.");plan.ok=false;}
   if(firearmError)plan.errors.push(firearmError);
   if(magic?.errors.length)plan.errors.push(...magic.errors);
   if(this._opts.asura&&!asuraAvailable){plan.errors.push("Asura precisa de arma corpo a corpo ou mãos vazias.");plan.ok=false;}
   const targets=casting&&!actionType?[]:[...game.user.targets];
   let target=null,targetError="";
   if(targets.length===1){
    this._lastTargetId=targets[0].document?.uuid;
    try{
     target=await requestRoll(actor,{action:"target",sceneId:canvas.scene?.id,targetIds:targets.map(token=>token.id)});
    }catch(error){targetError=error.message;}
   }else if(targets.length>1)targetError="Selecione apenas um alvo para esta ação.";
   else if(this._targetLost&&(!casting||actionType))targetError="O alvo saiu do mapa. Selecione outro Token.";
   const martial=actionType==="attack"?martialPlan(actor,item,target,this._opts):null;
   const projectiles=martial?projectileOptions(actor,item):[];
   const projectile=martial?projectilePlan(actor,item,this._opts):null;
   if(martial){
    plan.errors.push(...martial.errors,...projectile.errors);
    if(this._opts.weaponSkillArmed)try{postHitDeclaration(actor,item,martial,projectile,this._opts.weaponSkillArmed);}catch(error){plan.errors.push(error.message);}
    try{spendActionResource(actor,cost+(martial.declaration.prepaidCost??0)+projectile.prepaidCost,game.combat);}catch(error){plan.errors.push(error.message);}
   }
   const combined=combinedAction(actor,{options:this._opts,primary:item,magic,selection:d,diceCount:plan.pool.length,spent:cost+(martial?.declaration.prepaidCost??0)+(projectile?.prepaidCost??0)});
   if(combined?.errors.length)plan.errors.push(...combined.errors);
   if(targetError)plan.errors.push(targetError);
   plan.ok=plan.errors.length===0;
   const stepOptions=[d.base,d.second,d.complement].filter(source=>source&&canElevateSource(s,source)&&(!casting||source===d.second)).map(source=>source.group+"."+source.key);
   const projectedCost=cost+(martial?.declaration.prepaidCost??0)+(projectile?.prepaidCost??0);
   const budget=usesLocal(actor)?available:Math.min(available,5);
   const elevationPlan=(step,id)=>buildPool(s,d,{...buildOptions,magicDice:magic&&step?magicIntelligenceDice(magic.castingGrade,magic.elevation,true,{npc:s.monsterHumanoidRules}):magic?.castingDice,step,stepDieId:id,asura:this._opts.asura});
   const baseline=elevationPlan(false,"");
   const candidates=projectedCost-Number(this._opts.step)+1<=budget&&!s.animalRules&&!this._busy?stepOptions.map(id=>({
    id,label:sourceLabel(...id.split("."),s),plan:elevationPlan(true,id)
   })):[];
   const grouped=compactRollGroups(plan.pool,baseline.pool,candidates,this._opts.step?this._opts.stepDieId:"").map(group=>({...group,icon:dieSvg(group.sides),canElevate:Boolean(group.sourceId)}));
   // Permitir cancelar mesmo se a reserva mudou durante a preparação.
   if(this._opts.step&&!grouped.some(g=>g.elevating)){
    const selected=grouped.find(g=>plan.pool.some(d=>d.sides===g.sides&&d.group+"."+d.key===this._opts.stepDieId));
    if(selected)Object.assign(selected,{sourceId:this._opts.stepDieId,elevating:true,canElevate:true,label:sourceLabel(...this._opts.stepDieId.split("."),s)});
   }
   const effectiveKeep=keepForActor(actor,this._opts.asura?1:this._opts.extraKeep);
   const health=ctx.codex.health,st=SITUATIONS[martial?.condition.situation??this._opts.situation]??SITUATIONS.neutral;
   const row=(value,symbol,origin)=>({value:Number(value)||0,symbol,origin});
   const magicA=Number(Boolean(magic?.magicAnticipateBonus)&&this._opts.situation!=="advantage")-Number(Boolean(magic?.environmentalPenalty)&&this._opts.situation!=="disadvantage");
   const fixedModifiers=fixedModifierPreview([row(st.e,"E","Condição declarada"),row(st.a,"A","Condição declarada"),row(health.e,"E","Saúde: "+health.label),row(health.a,"A","Saúde: "+health.label),row(health.p,"T","Saúde: "+health.label),row(martial?.condition.bonusA,"A","Afinidade de peso"),row(martial?.condition.bonusE,"E","Manejo Perfeito"),row(passiveAnticipar(s,d)+druidActivityBonus(s,this._opts.druidActivity),"A","Perícias passivas"),row(this._opts.companionHelp,"A","Auxílio do companheiro"),row(this._opts.potionResearch,"E","Pesquisa Avançada em Poções"),row(!s.monsterRules&&!s.animalRules&&load.overloaded?-2:0,"E","Sobrecarga"),row(st.a>0?Math.min(0,magicA):magicA,"A","Conjuração"),row(magic?.shadowBonus,"T","Trevas"),row(firearm?.pavor,"T","Arma de fogo"),row(!firearm&&item?.system.properties?.includes("Barulhenta"),"T","Arma barulhenta")]);
   ctx.codex.prepare={
    fixedModifiers,
    fixedSources:this._opts.lightHands,baseName:sourceLabel(d.base.group,d.base.key,s),secondName:sourceLabel(d.second.group,d.second.key,s),stealthAvailable,stealthAttack:this._opts.stealthAttack,potionAvailable,potionResearch:this._opts.potionResearch,
    asuraAvailable,asuraActive:this._opts.asura,sphereCount:spheres.count,
    actionLabel:this._opts.lightHands?"Mãos Leves":actionType==="spell"?"Conjurar":actionType==="attack"?"Atacar":"Preparar teste",
    offensive:Boolean(actionType),lockedDiscipline:Boolean((actionType||casting)&&!attributesOnly),
    repeatedDiscipline:isRepeat(d),canRepeatDisc:(mode==="armas"||Boolean(this._opts.pairedItemId))&&canRepeatDiscipline(s,d.base,d.second)&&(!d.complement||isRepeat(d)),
    modeArmas:mode==="armas",casting,fulminante,fulminanteActive:this._opts.fulminante,companionHelp,companionActive:this._opts.companionHelp,
    lockedIntelligence:casting,magic,martial:martial?{...martial,
     finalLabel:SITUATIONS[martial.condition.situation]?.label,
     characteristics:martial.characteristics.map(row=>({...row,selected:row.name===this._opts.characteristic}))}:null,
    combined,canPair:(Boolean(martial)||casting)&&canUseTechnique(s,"maestria-manejo-duplo"),
    pairedItems:actor.items.filter(owned=>owned.id!==item?.id&&owned.system.equipped&&["weapon","shield"].includes(owned.system.kind))
     .map(owned=>({id:owned.id,name:owned.name,selected:owned.id===this._opts.pairedItemId})),
    projectile:projectile?.family?{options:projectiles.map(row=>({...row,
     value:JSON.stringify([row.id,row.type]),selected:projectile.shot?.itemId===row.id&&projectile.shot?.type===row.type})),
     canActivate:projectiles.some(row=>row.id===projectile.shot?.itemId&&row.type===projectile.shot?.type&&row.canActivate),
     activated:this._opts.activateProjectile}:null,
    de:this._opts.de,canDefer:actor.type==="character"&&!target&&!casting&&!this._opts.lightHands,deDeferred:this._opts.deDeferred,manualDamage:this._opts.manualDamage,
    showManualDE:!target&&(actor.type!=="character"||this._opts.lightHands||Boolean(casting&&actionType)),
    hasUniqueOptions:Boolean((martial||casting)&&canUseTechnique(s,"maestria-manejo-duplo")||projectile?.family||companionHelp||stealthAvailable||potionAvailable||asuraAvailable||!target&&(actor.type!=="character"||this._opts.lightHands||casting&&actionType)),
    baseOptions:selectionOptions(s,d,"base",Boolean(actionType)),secondOptions:selectionOptions(s,d,"second",Boolean(actionType)),
    complementOptions:this._opts.lightHands?[]:selectionOptions(s,d,"complement",Boolean(actionType)),
    situations:Object.entries(SITUATIONS).map(([id,x])=>({id,label:x.label,selected:this._opts.situation===id})),
    extraKeep:this._opts.extraKeep,extraZero:Number(this._opts.extraKeep)===0,extraOne:Number(this._opts.extraKeep)===1,extraTwo:Number(this._opts.extraKeep)===2,extraThree:Number(this._opts.extraKeep)===3,extraFour:Number(this._opts.extraKeep)===4,extendedKeep:s.threatGrade===6,
    canReinforce:!casting||canElevateSource(s,d.second),step:this._opts.step,combatBonus:false,hasCombatSkill:false,
    stepOptions:[d.base,d.second,d.complement].filter(source=>source&&canElevateSource(s,source)&&(!casting||source===d.second))
     .map(source=>({id:source.group+"."+source.key,label:sourceLabel(source.group,source.key,s)}))
     .filter((source,index,all)=>all.findIndex(other=>source.id===other.id)===index)
     .map(source=>({...source,selected:source.id===this._opts.stepDieId})),
    equipmentOptions:actor.items.filter(i=>i.type==="equipment"&&equippedDie(actor,i,mode))
      .map(i=>({id:i.id,name:i.name,selected:i.id===this._opts.equipmentId})),
    targetName:target?.name??"",targetDE:target?.de??"Reservada",hasTarget:Boolean(target),inCombat:!!game.combat?.started,
    canExecute:plan.ok&&!targetError&&actor.isOwner&&!actor.getFlag(NS,"creationPending"),errors:plan.errors,
    pool:grouped,effectiveKeep,keepIcon:dieSvg(Math.max(4,...plan.pool.map(d=>d.sides))),keepDisabled:this._busy||(!this._opts.extraKeep&&(projectedCost>=budget||keepForActor(actor,0)===keepForActor(actor,1))),
    effectiveRange:die&&this._opts.mode==="armas"?effectiveWeaponRange(s,item.system):0,
    courageReserved:cost+(martial?.declaration.prepaidCost??0)+(projectile?.prepaidCost??0),
    courageBudget:usesLocal(actor)?available:Math.max(0,Math.min(available,5)),
    weaponArmed:Boolean(this._opts.weaponSkillArmed),
    weaponEffect:martial?.declaration.primary?{name:martial.declaration.primary,cost:martial.declaration.prepaidCost}:projectile?.shot?.effect?{name:projectile.shot.effect,cost:projectile.prepaidCost}:null,
    fulminanteName:ctx.codex.fulminanteArmed,poolCount:plan.pool.length,keepNatural:keepForActor(actor,0)
   };
  }
  if(this._pending){
   const p=this._pending,item=selectedItem(actor,p.options);
   const symbolsFor=die=>die.symbols??faceSymbols(die.sides,die.face,p.version<4,p.version??7);
   const markerHTML=die=>faceIcons(symbolsFor(die),isMaximumFace(die,p.version??7));
   let summary=null;
   if(!p.publication)try{
    if(p.options.privateDefense){
     const preview=await requestRoll(actor,{action:"preview",id:p.id,summaryOnly:true});
     summary=preview?.summary;
    }else{
     if(p.selected.length)summary=rollResult(actor,p);

    }
   }catch(e){summary={ok:false,errors:[e.message]};}
   const declaration=p.options.martial;
   const propertyNames=declaration?declaration.candidates.filter(name=>name!==declaration.primary):
    (item?.system.properties??[]).filter(name=>name!=="Barulhenta");
   const additional=declaration?martialCharacteristicLimit(declaration,summary??{}):2;
   const mastery=canUseTechnique(s,weaponMastery(item));
   const extra=retentionCharge(p.options,Math.max(0,p.selected.length-keepForActor(actor,0,p.version??7)));
   const pendingCost=healthCost(actor,p.options.health)+(p.options.magic?.modern?0:p.options.magic?.courage??0)+Number(Boolean(p.options.asura))+
    unpaidFulminante(p.options)+Number(Boolean(p.options.companionHelp))+extra+Number(Boolean(p.options.step&&!p.options.stepPaid&&p.options.retentionDeclared));
   const postHit=Boolean(declaration?.postHit),postHitReady=postHit&&summary?.success===true;
   const planned=postHit&&summary?.success?resolveMartialCharacteristics(declaration,summary,[p.options.secondCharacteristic,p.options.thirdCharacteristic].filter(Boolean),p.options.characteristic):null;
   const symbols=symbolBudget(p.options,summary);
   const targetOptions=(p.options.combatId?game.combats.get(p.options.combatId):null)?.combatants.filter(c=>c.actor&&c.actor.uuid!==actor.uuid&&c.actor.uuid!==p.options.targetActorUuid).map(c=>({id:c.id,name:c.name,selected:p.options.passAllyId===c.id,disabled:!symbols.canPass||this._busy||!actor.isOwner}))??[];
   ctx.codex.pending={
    dice:p.dice.map(x=>({...x,icon:dieSvg(x.sides),label:sourceLabel(x.group,x.key,s)+(x.elevated?" · Elevação":x.reinforced?" · Reforço legado":""),
      selected:p.selected.includes(x.id),symbolsText:markerText(symbolsFor(x)),symbolsHTML:markerHTML(x),maximum:isMaximumFace(x,p.version??7)})),
    selectedCount:p.selected.length,keepConfirmed:p.keepConfirmed===true,canConfirmKept:!this._busy&&actor.isOwner&&p.selected.length>0,canFinalize:!this._busy&&actor.isOwner&&(p.publication||p.keepConfirmed===true&&summary?.ok&&(!p.options.passAllyId||summary.aRemaining>=1&&targetOptions.some(row=>row.selected))),summary,errors:summary?.errors||[],
    publishing:!!p.publication,targetOptions,symbols:{...symbols,rows:symbols.rows.map(row=>({...row,canPlus:row.canPlus&&!this._busy&&actor.isOwner,canMinus:row.canMinus&&!this._busy&&actor.isOwner}))},
    de:p.options.privateDefense?"Reservada":p.options.de,formula:p.formula,targetName:p.options.targetName||"",hasTarget:!!p.options.targetName,
    critical:summary?.critical||0,
    properties:propertyNames.map(name=>({name,selected:p.options.characteristic===name,selectedSecond:p.options.secondCharacteristic===name,selectedThird:p.options.thirdCharacteristic===name})),
    declaration:declaration?.primary,postHit,postHitReady,postHitPending:postHit&&summary?.comparisonPending,postHitCost:planned?.paidCost??0,canPickPrimary:!declaration||postHitReady,
    hasProperties:postHit?postHitReady:Boolean(propertyNames.length||declaration?.primary),canSecond:postHit?postHitReady&&Boolean(p.options.characteristic)&&additional>=1:!declaration||additional>=1,
    canThird:postHit?postHitReady&&Boolean(p.options.secondCharacteristic)&&additional>=2:declaration?additional>=2:p.version>=7&&mastery&&summary?.critical,
    canBlockPiercing:game.user.isGM&&[p.options.characteristic,p.options.secondCharacteristic,p.options.thirdCharacteristic].includes("Perfurante"),
    piercingBlocked:p.options.piercingBlocked,
    limit:keepForActor(actor,p.options.extraKeep,p.version??7),extraKeep:p.options.extraKeep,
    cancelP:p.options.cancelP,convertPairs:p.options.convertPairs,
    rawP:summary?.raw?.p||0,rawA:summary?.raw?.a||0,
    localCost:usesLocal(actor)?pendingCost+(planned?.paidCost??0):0,courageCost:usesLocal(actor)?0:pendingCost+(planned?.paidCost??0)
   };
  }
  return ctx;
 }
 _preSyncPartState(partId,newElement,priorElement,state){
  super._preSyncPartState(partId,newElement,priorElement,state);
  state.contentScroll=priorElement.closest(".window-content")?.scrollTop;
  state.openDetails=[...priorElement.querySelectorAll('details[data-sync][open]')].map(el=>el.dataset.sync);
  this._rollScroll=priorElement.querySelector(".codex-roll-surface")?.scrollTop??0;
 }
 _syncPartState(partId,newElement,priorElement,state){
  super._syncPartState(partId,newElement,priorElement,state);
  for(const detail of newElement.querySelectorAll('details[data-sync]'))detail.open=state.openDetails?.includes(detail.dataset.sync)??false;
  this._showSheetState(newElement);
  const content=newElement.closest(".window-content");
  if(content&&state.contentScroll!=null)content.scrollTop=state.contentScroll;
 }
 async _onRender(ctx,options){
  await super._onRender(ctx,options);
  const root=this.element.querySelector(".codex-sheet");
  root.addEventListener("change",event=>this._change(event));
  root.addEventListener("input",event=>{
   if(event.target.matches("[data-shop-quantity]"))this._previewPurchase(event.target.closest("[data-shop-row]"));
  });
  root.addEventListener("toggle",event=>{
   if(event.target.matches?.("[data-shop-row][open]"))this._previewPurchase(event.target);
  },true);
  if(!this._resourceListeners){
   this._resourceListeners=new AbortController();
   const signal=this._resourceListeners.signal;
   document.addEventListener("pointerdown",event=>{
    if(!this._resource)return;
    const target=event.target;
    if(!this.element?.contains(target)||!target.closest?.("[data-vital-panel],[data-vital]"))this._selectResource();
   },{capture:true,signal});
   document.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||!this._resource||!this.element?.contains(event.target))return;
    event.preventDefault();event.stopImmediatePropagation();
    const button=this.element.querySelector('[data-vital="'+this._resource+'"]');
    this._selectResource();button?.focus({preventScroll:true});
   },{capture:true,signal});
   const reposition=event=>{
    if(!this._resource||event.target?.closest?.("[data-vital-panel]"))return;
    this._positionResource(this.element);
   };
   window.addEventListener("resize",reposition,{signal});
   window.addEventListener("scroll",reposition,{capture:true,signal});
  }
  this._showSheetState(root);
  // Usa a largura útil da ficha, inclusive quando redimensionada dentro do VTT.
  const style=getComputedStyle(root);
  arrangeSessionHeader(root,root.clientWidth-parseFloat(style.paddingLeft||"0")-parseFloat(style.paddingRight||"0")<900);
  if(this._sessionLayoutRoot!==root){
   this._sessionLayoutObserver?.disconnect();
   this._sessionLayoutRoot=root;
   this._sessionLayoutObserver=new ResizeObserver(entries=>{for(const entry of entries)if(entry.target===this._sessionLayoutRoot)arrangeSessionHeader(root,entry.contentRect.width<900);});
   this._sessionLayoutObserver.observe(root);
  }
  for(const row of root.querySelectorAll("[data-shop-row][open]"))this._previewPurchase(row);
  if(!this._rollMedia){
   this._rollMedia=window.matchMedia(desktopRollMedia);
   this._rollMediaChanged=()=>this._configureRollSurface();
   this._rollMedia.addEventListener("change",this._rollMediaChanged);
   this._rollEscape=event=>{
    if(event.key!=="Escape"||!this.element?.querySelector(".codex-roll-surface:popover-open"))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    CodexCharacterSheet.closeRoll.call(this);
    this.element.querySelector('[data-action="showRoll"]')?.focus({preventScroll:true});
   };
   window.addEventListener("keydown",this._rollEscape,{capture:true});
   this._rollResize=()=>{
    const panel=this.element?.querySelector(".codex-roll-surface");
    if(panel&&this._rollOpen&&!panel.hidden)this._positionRollSurface(panel);
   };
   window.addEventListener("resize",this._rollResize);
  }
  // Foundry move/redimensiona a janela via estilos do próprio Application.
  if(this._rollObservedElement!==this.element){
   this._rollWindowObserver?.disconnect();
   this._rollObservedElement=this.element;
   this._rollWindowObserver=new MutationObserver(this._rollResize);
   this._rollWindowObserver.observe(this.element,{attributes:true,attributeFilter:["style","class"]});
  }
  this._configureRollSurface();
  if(this._sheetPage==="genetic")await this._showGeneticMap();
  this._targetHooks??=[
   ["targetToken",Hooks.on("targetToken",(user,token,targeted)=>{
    if(user.id!==game.user.id||this._pending)return;
    if(targeted){this._targetLost=false;this._lastTargetId=token.document?.uuid;}
    else if(token.document?.parent?.tokens.has(token.id)&&this._lastTargetId===token.document.uuid)this._lastTargetId=null;
    if(this._draft.second)void this.render();
   })],
   ["deleteToken",Hooks.on("deleteToken",token=>{
    if(this._pending||token.uuid!==this._lastTargetId)return;
    this._targetLost=true;
    if(this._draft.second)void this.render();
   })],
   ["updateCombat",Hooks.on("updateCombat",(combat,changes)=>{
    if(changes&&castingFor(this.actor)?.combatId===combat.id&&("turn" in changes||"round" in changes))void this.render();
   })],
   ["updateScene",Hooks.on("updateScene",scene=>{if(scene.id===canvas.scene?.id&&this._sessionPane==="spells")void this.render();})],
   ["canvasReady",Hooks.on("canvasReady",()=>{
    this._lastTargetId=null;
    this._targetLost=false;
    if(this._draft.second&&!this._pending)void this.render();
   })],
  ];
 }
 async _change(event){
  const el=event.target;
  if(el.hasAttribute("data-temp-effect-select")){
   if(el.value&&!this._editing&&!this._pending&&!this._busy)return this._request({action:"tempEffect",id:el.value,delta:1,expected:0});
   return;
  }
  if(el.dataset.equipmentFilter){
   this._equipmentFilters[el.dataset.equipmentFilter]=el.value;
   this.render();return;
  }
  if(el.dataset.itemField){
   const value=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.dataset.itemField==='properties'?el.value.split(',').map(x=>x.trim()).filter(Boolean):el.value;
   return this._request({action:'equipment',itemId:el.dataset.id,path:el.dataset.itemField,value});
  }
  if(el.dataset.field){
   if(!this.actor.isOwner||!this._editing)return;
   const fields=["name","system.concept","system.virtue","system.personality","system.notes","system.abilities","system.leader","system.level","system.xp","system.threatGrade"];
   if(!fields.includes(el.dataset.field))return;
   let value=el.type==="checkbox"?el.checked:el.value;
   if(el.dataset.field==="system.level")value=Math.max(1,Math.min(20,Math.floor(Number(value)||1)));
   if(el.dataset.field==="system.xp"){
    if(!game.user.isGM||this._pending)return;
    const expectedXP=this.actor.system.xp,delta=el.value!==""?Number(el.value)-expectedXP:NaN;
    if(delta===0)return;
    return this._request({action:"adjustXP",delta,expectedXP});
   }
   if(el.dataset.field==="system.threatGrade"){
    value=Math.max(1,Math.min(6,Math.floor(Number(value)||1)));
    return this._request({action:"grade",value});
   }
   await this.actor.update({[el.dataset.field]:value});return;
  }
  if(el.dataset.sceneMagicField){
   if(!this.actor.isOwner||this._pending||this._busy)return;
   return this._request({action:"magicContext",element:el.dataset.id,field:el.dataset.sceneMagicField,value:el.value,sceneId:canvas.scene?.id});
  }
  if((el.dataset.magicFocusSelect||el.dataset.magicFocusToggle||el.dataset.magicMap||el.dataset.magicOffense!==undefined)&&(!this.actor.isOwner||this._editing||this._pending||this._busy))return;
  if(el.dataset.magicFocusSelect){
   const id=el.dataset.magicFocusSelect,value=Number(el.value),row=composerView(this.actor,this._opts,canvas.scene).foci.find(x=>x.id===id);
   if(!row||!Number.isInteger(value)||value< -1||value>row.available)return;
   if(value===-1){delete this._opts.magicFocusUse[id];delete this._opts.magicFocusAcceleration[id];}
   else{this._opts.magicFocusUse[id]=value;this._opts.magicFocusAcceleration[id]=Math.min(value,this._opts.magicFocusAcceleration[id]??0);}
   return this.render();
  }
  if(el.dataset.magicFocusToggle){
   const id=el.dataset.magicFocusToggle;
   if(el.checked)this._opts.magicFocusUse[id]=0;
   else{
    delete this._opts.magicFocusUse[id];
    delete this._opts.magicFocusAcceleration[id];
   }
   return this.render();
  }
  if(el.dataset.magicMap){
   const key=el.dataset.magicMap;
   if(!["magicFocusUse","magicFocusAcceleration","magicConversion"].includes(key))return;
   this._opts[key][el.dataset.id]=Math.max(0,Math.trunc(Number(el.value))||0);
   return this.render();
  }
  if(el.dataset.magicOffense!==undefined){
   this._opts.actionType=el.checked?"spell":"";
   this._opts.de=el.checked?1:0;
   return this.render();
  }
  if(el.hasAttribute("data-projectile-choice")){
   const [id,type]=el.value?JSON.parse(el.value):["",""];
   Object.assign(this._opts,{projectileId:id,projectileType:type,activateProjectile:false});
   return this.render();
  }
  if(el.dataset.rollOption){
   const key=el.dataset.rollOption;if(!Object.hasOwn(this._opts,key))return;
   if(!this.actor.isOwner||this._editing||this._pending)return;
   if(key==="situation"&&!Object.hasOwn(SITUATIONS,el.value))return;
   this._opts[key]=el.type==="checkbox"?key==="druidActivity"?(el.checked?this.actor.system.transformation?.size==="pequena"?"furtividade":"atletismo":""):el.checked:el.type==="number"||key==="extraKeep"?Number(el.value):el.value;
   if(key==="step"&&this._opts.step&&this._opts.mode==="conjuracao")this._opts.stepDieId="attribute."+this._draft.second.key;
   if(key==="de")this._opts.de=Math.max(0,Math.min(30,Number(this._opts.de)||0));
   if(key==="asura"&&this._opts.asura)this._opts.extraKeep=false;
   if(key==="equipmentId"||(key==="step"&&!this._opts.step)){this._opts.step=false;this._opts.stepDieId="";}
   if(["equipmentId","stealthAttack"].includes(key)){this._opts.asura=false;this._opts.asuraDieId="";}
   if(key==="equipmentId"){this._opts.stealthAttack=false;this._opts.fulminante=false;this._opts.characteristic="";this._opts.pairedItemId="";this._opts.projectileId="";this._opts.projectileType="";this._opts.activateProjectile=false;}
   this.render();return;
  }
  if(el.dataset.rollSource&&this._draft.second&&!this._pending&&!this._editing&&!this._opts.lightHands){
   if(this._opts.mode==="conjuracao"&&el.dataset.rollSource==="second")return;
   const selection=changeRollSource(this.actor.system,this._draft,el.dataset.rollSource,el.value,Boolean(this._opts.actionType));
   if(selection){this._draft=selection;this._opts.step=false;this._opts.stepDieId="";this._opts.asura=false;this._opts.asuraDieId="";await this.render();}
   return;
  }
  if(el.dataset.pendingOption&&this._pending){
   const key=el.dataset.pendingOption;
   const value=key==="piercingBlocked"?el.checked:["cancelP","convertPairs"].includes(key)?Math.max(0,Math.floor(Number(el.value)||0)):String(el.value);
   await this._request({action:"option",key,value,id:this._pending.id});
  }
 }
 static async purchaseStarter(){
  if(!this._editing||!this.actor.isOwner||this._pending||this.actor.system.monsterRules||this.actor.system.animalRules)return;
  const attr=this.element?.querySelector("[data-starter-attr]")?.value;
  const picked=this.element?.querySelector("[data-starter-training]")?.value||"";
  const [group,key]=picked.split(":");
  const plan=starterPurchasePlan(this.actor.system,attr,group,key);
  if(!plan.ok){ui.notifications.warn(plan.error);return;}
  if(plan.complete){ui.notifications.info("Compras mínimas atendidas. XP restante livre.");return;}
  const message="Comprar as capacidades iniciais em falta por "+plan.cost+" XP?\n"+
   "Um Atributo G1 e um Conhecimento ou Prática G1.\n"+
   "XP disponível: "+plan.available+" → "+plan.remaining+".";
  if(!confirm(message))return;
  await this._request({action:"advance",advance:{kind:"starter",attribute:attr,group,key}});
 }
 _showSheetState(root){
  for(const panel of root.querySelectorAll("[data-sheet-panel]"))panel.hidden=panel.dataset.sheetPanel!==this._sheetPage;
  root.querySelector(".codex-session-board")?.classList.toggle("is-management",["evolution","genetic"].includes(this._sheetPage));
  const sheet=root.matches?.(".codex-sheet")?root:root.querySelector(".codex-sheet");
  if(sheet?.clientWidth){const style=getComputedStyle(sheet);arrangeSessionHeader(sheet,sheet.clientWidth-parseFloat(style.paddingLeft||"0")-parseFloat(style.paddingRight||"0")<900);}
  const pane=this._sessionPane??"actions";
  for(const panel of root.querySelectorAll("[data-session-panel]"))panel.hidden=this._sheetPage!=="play"||!panel.dataset.sessionPanel.split(" ").includes(pane);
  for(const button of root.querySelectorAll("[data-session-tab]")){
   if(this._sheetPage==="play"&&button.dataset.sessionTab===pane)button.setAttribute("aria-current","page");
   else button.removeAttribute("aria-current");
  }
  for(const button of root.querySelectorAll(".codex-sheet-tabs [data-page],.codex-header-utilities [data-page]")){
   if(button.dataset.page===this._sheetPage&&(button.dataset.page!=="play"||pane==="actions"))button.setAttribute("aria-current","page");
   else button.removeAttribute("aria-current");
  }
  for(const panel of root.querySelectorAll("[data-inventory-panel]"))panel.hidden=panel.dataset.inventoryPanel!==this._inventoryPage;
  for(const button of root.querySelectorAll(".codex-inventory-tabs [data-pane]")){
   if(button.dataset.pane===this._inventoryPage)button.setAttribute("aria-current","page");
   else button.removeAttribute("aria-current");
  }
  this._showResource(root);
  const host=root.querySelector("[data-genetic-host]");
  if(host&&this._embeddedDNA?.element&&!host.contains(this._embeddedDNA.element))host.append(this._embeddedDNA.element);
 }
 _showResource(root){
  if(!root)return;
  for(const panel of root.querySelectorAll("[data-vital-panel]")){
   const open=panel.dataset.vitalPanel===this._resource;
   if(!open&&panel.matches(":popover-open"))panel.hidePopover();
   panel.hidden=!open;
   if(open&&panel.isConnected){
    if(typeof panel.showPopover==="function"){
     panel.setAttribute("popover","manual");
     if(!panel.matches(":popover-open"))panel.showPopover();
    }
   }
  }
  for(const button of root.querySelectorAll("[data-vital]"))button.setAttribute("aria-expanded",String(button.dataset.vital===this._resource));
  this._positionResource(root);
 }
 _positionResource(root){
  if(!root||!this._resource)return;
  const panel=root.querySelector('[data-vital-panel="'+this._resource+'"]');
  const anchor=root.querySelector('[data-vital="'+this._resource+'"]');
  if(!panel?.isConnected||panel.hidden||!anchor?.isConnected)return;
  const rect=anchor.getBoundingClientRect(),size=panel.getBoundingClientRect(),gap=8,margin=10;
  const clamp=(value,max)=>Math.max(margin,Math.min(value,max-margin));
  const below=rect.bottom+gap,above=rect.top-size.height-gap;
  const top=below+size.height<=window.innerHeight-margin?below:above>=margin?above:below;
  panel.style.left=clamp(rect.left+(rect.width-size.width)/2,window.innerWidth-size.width)+"px";
  panel.style.top=clamp(top,window.innerHeight-size.height)+"px";
 }
 _selectResource(vital){
  const previous=this._resource;
  this._resource=!vital||previous===vital?null:vital;
  const root=this.element?.querySelector(".codex-sheet");
  const wasFocused=previous&&root?.querySelector('[data-vital-panel="'+previous+'"]')?.contains(document.activeElement);
  this._showResource(root);
  if(wasFocused&&!this._resource)root.querySelector('[data-vital="'+previous+'"]')?.focus({preventScroll:true});
 }
 async _selectSheetPage(page){
  if(!sheetTabs.some(([id])=>id===page)||page==="genetic"&&(!this.actor.isOwner||attributesOnly(this.actor.system)))return;
  if(page==="genetic"||page==="evolution"&&!attributesOnly(this.actor.system)&&this.actor.isOwner){
   const {openCodexDNA}=await import("./dna.mjs");return openCodexDNA(this.actor,page==="genetic"?"map":"development");
  }
  const content=this.element.querySelector(".window-content");
  if(this._sheetPage!==page){
   this._scrollPositions.set(this._sheetPage,content.scrollTop);
   this._sheetPage=page;
   this._selectResource();
   this._showSheetState(content);
   this._configureRollSurface();
   content.scrollTop=this._scrollPositions.get(page)??0;
  }
  if(page==="genetic")await this._showGeneticMap();
 }
 async _showGeneticMap(){
  if(this._embeddedDNA){
   this._embeddedDNA.refresh();
   return;
  }
  this._embeddingDNA??=import("./dna.mjs").then(({embedCodexDNA})=>
   embedCodexDNA(this.actor,()=>this.element?.querySelector("[data-genetic-host]")));
  try{this._embeddedDNA=await this._embeddingDNA;}
  catch(error){ui.notifications.error("Codex Genético: "+error.message);}
  finally{this._embeddingDNA=null;}
 }
 static async toggleEditing(){
  if(!this.actor.isOwner||this._busy||this._pending)return;
  this._editing=!this._editing;
  this._draft=draft();this._opts=defaults();
  if(!this._editing&&this._sheetPage==="evolution")await this._selectSheetPage("play");
  return this.render();
 }
 _configureRollSurface(){
  const panel=this.element?.querySelector(".codex-roll-surface");
  if(!panel)return;
  if(!panel.querySelector(".codex-roll-prep,.codex-roll-results")){panel.hidden=true;return;}
  if(this._sheetPage!=="play"){
   // Preserve a posição do rolador quando a ficha mudar de aba.
   if(panel.matches(":popover-open")){panel.rollIntent=null;panel.hidePopover();}
   panel.hidden=true;
   return;
  }
  const mobile=!this._rollMedia.matches;
  panel.toggleAttribute("data-roll-mobile",mobile);
  if(typeof panel.showPopover!=="function"){
   panel.removeAttribute("popover");
   panel.setAttribute("role","dialog");
   panel.hidden=!this._rollOpen;
   if(this._rollOpen)this._positionRollSurface(panel);
   return;
  }
  panel.hidden=false;
  if(!panel.hasAttribute("popover")){
   panel.setAttribute("popover","manual");
   panel.setAttribute("role","dialog");
   panel.addEventListener("toggle",event=>{
    if(event.newState==="closed"&&panel.isConnected&&panel.hasAttribute("popover")&&panel.rollIntent===this._rollIntent)this._rollOpen=false;
   });
  }
  if(this._rollOpen){
   panel.rollIntent=this._rollIntent;
   if(!panel.matches(":popover-open"))panel.showPopover();
   this._positionRollSurface(panel);
   panel.scrollTop=this._rollScroll??0;
  }
 }
 _positionRollSurface(panel){
  // Mesma disposição do site: canto inferior esquerdo, acima do dock.
  // A geometria vem exclusivamente da janela da ficha, nunca do clique.
  if(panel.hasAttribute("data-roll-mobile"))return;
  const frame=this.element.getBoundingClientRect();
  const {left,bottom,width,height}=fixedRollAnchor(frame,window.innerWidth,window.innerHeight);
  for(const [key,value] of Object.entries({left,bottom,width,height}))panel.style.setProperty("--codex-roll-"+key,value+"px");
 }
 _openRollNear(){
  if(this._rollMinimized)return;
  this._rollOpen=true;
  this._rollIntent=(this._rollIntent??0)+1;
  this._rollScroll=0;
 }
 static async showRoll(event,target){
  const near=this._sheetPage==="play"?target:null;
  if(this._sheetPage!=="play")await this._selectSheetPage("play");
  this._rollMinimized=false;
  this._openRollNear(near);
  this._configureRollSurface();
  const panel=this.element?.querySelector(".codex-roll-surface");
  if(panel?.matches(":popover-open")){
   if(event?.detail===0)panel.querySelector('[data-action="closeRoll"]')?.focus({preventScroll:true});
  }else if(event?.detail===0)panel?.querySelector('[data-action="closeRoll"]')?.focus({preventScroll:true});
 }
 static closeRoll(){
  this._rollMinimized=true;
  this._rollOpen=false;
  const panel=this.element?.querySelector(".codex-roll-surface");
  if(panel?.matches(":popover-open"))panel.hidePopover();
  if(panel&&!panel.hasAttribute("popover"))panel.hidden=true;
 }
 static async chooseSource(_event,target){
  if(this._busy||this._editing)return;
  if(this._pending){ui.notifications.info("Finalize ou descarte a rolagem pendente antes de escolher novas fontes.");return;}
  if(this._sheetPage!=="play")await this._selectSheetPage("play");
  const {group,key}=target.dataset;
  const list={attribute:ATTRIBUTES,knowledge:KNOWLEDGES,practice:PRACTICES};
  if(!Object.hasOwn(list,group)||!list[group].some(([id])=>id===key))return;
  if(this._opts.lightHands){this._opts=defaults();this._draft=draft();}
  const system=this.actor.system,d=this._draft,candidate={group,key};
  if(this._opts.actionType){
   const slot=group==="attribute"?"second":"complement";
   const next=changeRollSource(system,d,slot,eq(d.complement,candidate)?"":group+":"+key,true);
   if(next){this._draft=next;this._opts.step=false;this._opts.stepDieId="";this._opts.asura=false;this._opts.asuraDieId="";return this.render();}
   return;
  }
  const present=[d.base,d.second,d.complement].filter(Boolean);
  const index=present.findIndex(source=>eq(source,candidate));
  if(index>=0){
   const rest=present.filter((source,i)=>i!==index&&(!isRepeat(d)||!isDiscipline(candidate)||i!==2));
   const [base=null,second=null,complement=null]=rest;
   d.base=base;
   d.second=second&&!sourcePairError(system,base,second)?second:null;
   d.complement=d.second?complement:null;
  }else if(!d.base){
   if(attributesOnly(system)&&group!=="attribute")return;
   d.base=candidate;
  }else if(!d.second){
   const error=sourcePairError(system,d.base,candidate);
   if(error){ui.notifications.info(error);return;}
   d.second=candidate;
  }else if(!d.complement&&mayComplement(system,d.base,d.second)){
   if(disciplineNeedsAttribute([d.base,d.second,candidate])){
    ui.notifications.info("Disciplina deve ser combinada com um Atributo.");
    return;
   }
   d.complement=candidate;
  }else{
   ui.notifications.info(d.complement?"Retire uma fonte para escolher outra.":"As duas fontes desta ação estão selecionadas.");
   return;
  }
  this._opts.step=false;this._opts.stepDieId="";this._opts.asura=false;
  if(!d.second)this._rollOpen=false;
  return this.render();
 }
 static async repeatDiscipline(){
  if(this._busy||this._pending||this._editing)return;
  const d=this._draft;
  if(!d.second||!canRepeatDiscipline(this.actor.system,d.base,d.second))return;
  if(d.complement&&!isRepeat(d))return;
  d.complement=isRepeat(d)?null:[d.base,d.second].find(isDiscipline);
  if(d.complement&&this._opts.mode!=="armas"&&!this._opts.pairedItemId){
   this._opts.mode="armas";
   this._opts.equipmentId="";
  }
  this._opts.step=false;this._opts.stepDieId="";this._opts.asura=false;
  return this.render();
 }
 static adjustGrade(_event,target){
  if(!this._editing||!this.actor.isOwner||this._pending)return;
  const {group,key,delta,grade}=target.dataset;
  return this._request({action:"advance",advance:{kind:"grade",group,key,delta:Number(delta),expectedGrade:Number(grade)}});
 }
 static async adjustResource(event,target){
  if(!this.actor.isOwner)return;
  const field=target.dataset.resource,delta=Number(target.dataset.delta),s=this.actor.system;
  const caps={"system.life.value":lifeMax(s),"system.courage":maxCourage(s.level)};
  if(!(field in caps)||![-1,1].includes(delta))return;
  return this._request({action:'resource',field,delta});
 }
 static clearDraft(){if(this._pending)return;this._draft=draft();this._opts=defaults();this._rollOpen=false;this.render();}
 async _request(request){
  if(this._busy||!this.actor.isOwner)return;
  this._busy=true;
  try{
   const response=await requestRoll(this.actor,request);
   if(request.action==="activeElements"&&request.removedElement&&magicDraftUses(this._opts,request.removedElement)){
    this._draft=draft();this._opts={...defaults(),de:this._opts.de,situation:this._opts.situation};this._rollOpen=false;
   }
   if(request.action==='transform'){this._draft=draft();this._opts={...defaults(),de:this._opts.de};}
   if(response?.rest)ui.notifications.info(response.rest);
   if(request.action==="start"&&response?.started){
    this._draft=draft();
    this._opts=defaults();
    this._rollScroll=0;
    void showCodexDice(foundry.dice.Roll.fromData(response.roll));
   }
  }catch(e){ui.notifications.error("Codex: "+e.message);}
  finally{
   this._busy=false;
   this.render();
  }
 }
 static executeRoll(){
  if(this._pending||this._editing||(this._targetLost&&!game.user.targets.size&&(this._opts.mode!=="conjuracao"||this._opts.actionType)))return;
  return this._request({
   action:"start",twoStage:true,selection:this._draft,options:{...this._opts,contextApproved:true},
   sceneId:canvas.scene?.id,targetIds:this._opts.mode==="conjuracao"&&!this._opts.actionType?[]:[...game.user.targets].map(token=>token.id)
  });
 }
 static discardRoll(){
  const pending=this._pending;
  if(!this.actor.isOwner||!pending||pending.publication||this._busy)return;
  return this._request({action:"discard",id:pending.id});
 }
 static symbolStep(_event,target){
  const p=this._pending;
  if(!p?.keepConfirmed||p.publication||this._busy)return;
  return this._request({action:"symbolStep",id:p.id,key:target.dataset.key,delta:Number(target.dataset.delta)});
 }
 static elevateSource(_event,target){
  if(this._pending||this._editing||this._busy||!this.actor.isOwner)return;
  const id=target.dataset.source;
  const source=[this._draft.base,this._draft.second,this._draft.complement].find(x=>x&&x.group+"."+x.key===id);
  if(!source||!canElevateSource(this.actor.system,source)||this._opts.mode==="conjuracao"&&!eq(source,this._draft.second))return;
  const selected=this._opts.step&&this._opts.stepDieId===id;
  this._opts.step=!selected;this._opts.stepDieId=selected?"":id;
  return this.render();
 }
 static toggleExtraKeep(){
  if(this._pending||this._editing||this._busy||!this.actor.isOwner||this.actor.system.animalRules||this.actor.system.monsterRules||this._opts.asura)return;
  const control=this.element?.querySelector('[data-action="toggleExtraKeep"]');
  if(control?.disabled)return;
  this._opts.extraKeep=!this._opts.extraKeep;
  return this.render();
 }
 static confirmKept(){
  const p=this._pending;if(p&&!p.publication&&p.selected.length)return this._request({action:"confirmKept",id:p.id});
 }
 static editKept(){
  const p=this._pending;if(p&&!p.publication)return this._request({action:"editKept",id:p.id});
 }
 static toggleKept(_event,target){
  const p=this._pending;
  if(!p||p.publication||p.keepConfirmed)return;
  const id=target.dataset.id;
  const ids=p.selected.includes(id)?p.selected.filter(kept=>kept!==id):[...p.selected,id];
  return this._request({action:"keep",id:p.id,ids});
 }
 static finalizeRoll(){
  if(this._pending&&(this._pending.publication||this._pending.keepConfirmed))return this._request({action:"finish",id:this._pending.id});
 }
 static async addEquipment(){
  if(!this._editing||!this.actor.isOwner)return;
  return createCodexItem(this.actor);
 }
 static async transform(){
  if(this._busy||this._pending||this._editing)return;
  if(this.actor.system.transformation?.kind)return this._request({action:'transform',revert:true});
  const chosen=await foundry.applications.api.DialogV2.prompt({window:{title:'Transformação Druídica'},
   content:'<label>Forma<select name="size"><option value="pequena">Pequena · 0 Coragem · 1 Atributo</option><option value="media">Média · 1 Coragem · 2 Atributos</option><option value="grande">Grande · 1 Coragem · 3 Atributos</option></select></label><p>Aprimoramento aprovado: 2d6+1d10 → 2d10+1d12. Outras composições e o ganho de Vida por Vigor exigem adjudicação.</p>'+ATTRIBUTES.map(([id,name])=>'<label><input type="checkbox" name="attributes" value="'+id+'">'+name+'</label>').join(''),
   ok:{label:'Transformar',callback:(_event,button)=>({size:button.form.elements.size.value,attributes:[...button.form.querySelectorAll('[name="attributes"]:checked')].map(input=>input.value)})},rejectClose:false});
  if(chosen)return this._request({action:'transform',...chosen});
 }
 _previewPurchase(row){
  const output=row.querySelector("[data-shop-preview]");
  if(!output)return;
  try{
   const button=row.querySelector('[data-action="buyEquipment"]');
   const quantity=row.querySelector("[data-shop-quantity]").valueAsNumber;
   const {load}=purchasePlan(this.actor,{id:"preview-purchase",name:button.dataset.name,quantity});
   renderPurchasePreview(output,load);
  }catch(error){renderPurchasePreview(output,null,error.message);}
 }
 static async buyEquipment(_event,target){
  if(this._buying||this._busy||this._pending||!this.actor.isOwner)return;
  this._buying=true;
  try{
   const quantity=target.closest("[data-shop-row]").querySelector("[data-shop-quantity]").valueAsNumber;
   const request={action:"purchase",id:crypto.randomUUID(),name:target.dataset.name,quantity};
   const quote=purchasePlan(this.actor,request);
   if(await confirmPurchase(quote))await this._request({...request,expectedLoad:JSON.stringify(quote.load)});
  }catch(error){ui.notifications.warn(error.message);}
  finally{this._buying=false;}
 }
 static lightHands(_event,target){
  if(!this.actor.isOwner||this._editing||this._pending||!canUseTechnique(this.actor.system,"maos-leves"))return;
  this._draft={base:{group:"practice",key:"armas_conjuracao"},second:{group:"practice",key:"furtividade"},complement:null};
  this._opts={...defaults(),de:this._opts.de,lightHands:true};
  return this.render();
 }
 static prepareAction(_event,target){return this._prepareCombat(target.dataset.kind,target);}
 static prepareEquipment(_event,target){
  const item=this.actor.items.get(target.dataset.id);
  return this._prepareCombat(item?.system.kind==="focus"?"spell":"attack",target,target.dataset.id);
 }
 async _prepareCombat(actionType,target,equipmentId="",initialElement="",initialOptions={}){
  if(!this.actor.isOwner||!["attack","spell"].includes(actionType))return;
  if(this._editing){ui.notifications.warn('Conclua a edição antes de rolar.');return;}
  if(this._busy||this._pending||pendingRollFor(this.actor)){ui.notifications.warn('Finalize a rolagem pendente.');return;}
  try{
   if(this._sheetPage!=="play")await this._selectSheetPage("play");
   if(actionType==="spell"&&this._opts.mode==="conjuracao"&&this._draft.second&&!Object.keys(initialOptions).length){
    const focus=this.actor.items.get(equipmentId);
    if(focus?.system.kind==="focus"){
     const element=focusElement(focus);
     if(activeElements(this.actor.system).some(([id])=>id===element))this._opts.magicElement=element;
     if(!Object.hasOwn(this._opts.magicFocusUse,equipmentId))this._opts.magicFocusUse[equipmentId]=0;
    }
    this._sessionPane="spells";return this.render();
   }
   if(actionType==="attack"&&this._opts.actionType==="attack"&&this._opts.equipmentId===equipmentId&&this._draft.second&&!Object.keys(initialOptions).length)return this.render();
   this._draft=prepareCombatAction(this.actor,actionType,this._draft,equipmentId);
   // Preparação não é abertura do rolador: só o comando showRoll abre a janela.
   if(actionType==="attack")this._rollOpen=false;
   this._sessionPane=actionType==="spell"?"spells":"actions";
   this._opts={...defaults(),de:this._opts.de,situation:this._opts.situation,actionType,mode:actionType==="spell"?"conjuracao":"armas",equipmentId,...initialOptions};
   if(actionType==="spell"){
    const item=this.actor.items.get(equipmentId);
    const active=activeElements(this.actor.system);
    this._opts.magicElement=active.some(([id])=>id===initialElement)?initialElement:active.some(([id])=>id===focusElement(item))?focusElement(item):active[0]?.[0]??"";
    if(this._opts.magicShield)this._opts.magicShieldElement=this._opts.magicElement;
    if(this._opts.magicInvocation)this._opts.magicInvocationElement=this._opts.magicElement;
     if(this._opts.magicTransformation)this._opts.magicTransformationElement=this._opts.magicElement;
    if(item)this._opts.magicFocusUse[equipmentId]=0;
    this._opts.equipmentId="";
    this._opts.actionType="";
    this._opts.de=0;
   }
   await this.render();
  }catch(error){ui.notifications.warn(error.message);}
 }
 static async cravarEquipment(_event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item?.system.kind!=='shield'||this._busy||this._pending)return;
  const hits=Number(target.closest('details').querySelector('[data-cravar-hits]').value);
  if(!Number.isInteger(hits)||hits<1)return;
  const accepted=await foundry.applications.api.DialogV2.confirm({window:{title:'Cravar no escudo'},content:'Aplicar −'+hits+' Integridade após acerto e ativação de Cravar? A consequência de Integridade zero exige adjudicação.',rejectClose:false});
  if(accepted)return this._request({action:'equipment',itemId:item.id,path:'integrity.value',value:Math.max(0,item.system.integrity.value-hits)});
 }
 static async addCatalogEquipment(){
  if(!this._editing||!this.actor.isOwner)return;
  const n=Number(this.element?.querySelector("[data-catalog-choice]")?.value),row=G1_CATALOG[n];
  if(!row)return;
  const {name,...system}=structuredClone(row);
  const projected=carriedWeight(this.actor)+itemLoad({name,type:'equipment',system},this.actor.system),
    capacity=loadCapacity(this.actor.system);
  if(loadStatus(this.actor.system,projected).overloaded)
   ui.notifications.warn("ATENÇÃO: "+name+" excederá a capacidade de carga ("+projected.toFixed(3)+" / "+capacity+
    " Carga).");
  await this.actor.createEmbeddedDocuments("Item",[{name,type:"equipment",system}]);
 }
 static async openEquipment(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item&&this.actor.isOwner&&(this._editing||target.dataset.projectiles==="true")){
   item.sheet.render({force:true});
  }
 }
 static async toggleEquip(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(!item||!this.actor.isOwner)return;
  return this._request({action:"equipment",itemId:item.id,path:"equipped",value:!item.system.equipped});
 }
 static async adjustIntegrity(event,target){
  const item=this.actor.items.get(target.dataset.id),delta=Number(target.dataset.delta);
  if(item&&this.actor.isOwner&&Math.abs(delta)===1)await item.update({
   "system.integrity.value":Math.max(0,Math.min(item.system.integrity.max,item.system.integrity.value+delta))});
 }
 static async removeEquipment(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item&&this._editing&&this.actor.isOwner&&confirm('Excluir "'+item.name+'"?'))await item.delete();
 }
 static async editPortrait(){
  if(!this._editing||!this.actor.isOwner)return;
  const picker=new foundry.applications.apps.FilePicker.implementation({
   type:"image",current:this.actor.img,document:this.actor,
   callback:img=>this.actor.update({img})
  });
  await picker.browse();
 }
 static async adjustPavor(event,target){
  if(!game.user.isGM)return;
  const delta=Number(target.dataset.delta),s=this.actor.system;
  if(Math.abs(delta)!==1)return;
  await this.actor.update({"system.pavorLocal":Math.max(0,Math.min(monsterCap(s.threatGrade),s.pavorLocal+delta))});
 }
 async close(options={}){
  await (this._embeddedDNA??await this._embeddingDNA?.catch(()=>null))?.close();
  this._embeddedDNA=null;
  this._sheetPage="play";
  this._inventoryPage="bag";
  this._resource=null;
  this._resourceListeners?.abort();this._resourceListeners=null;
  this._scrollPositions.clear();
  this._draft=draft();
  this._opts=defaults();
  this._editing=false;
  this._lastTargetId=null;
  this._targetLost=false;
  this._rollMedia?.removeEventListener("change",this._rollMediaChanged);
  window.removeEventListener("keydown",this._rollEscape,{capture:true});
  window.removeEventListener("resize",this._rollResize);
  this._rollMedia=null;
  this._rollWindowObserver?.disconnect();this._rollWindowObserver=null;this._rollObservedElement=null;
  this._sessionLayoutObserver?.disconnect();this._sessionLayoutObserver=null;this._sessionLayoutRoot=null;
  this._rollOpen=false;
  this._rollAnchor=null;
  this._rollPosition=null;
  for(const [event,id] of this._targetHooks??[])Hooks.off(event,id);
  this._targetHooks=null;
  return super.close(options);
 }
}  static async transform(){
   if(this._busy||this._pending||this._editing)return;
   if(this.actor.system.transformation?.kind)return this._request({action:"transform",revert:true});
   const forms=druidicOptions(this.actor.system);
   const labels={pequena:"Pequena · 1 Mana · sem elevação",media:"Média · 1 Mana + 1 Coragem · 1 Atributo +2G",grande:"Grande · 1 Mana + 1 Coragem + 3 Terra · 2 Atributos +3G",gigante:"Gigante · 2 Mana + 1 Coragem + 3 Terra · 2 Atributos +4G"};
   const foci=[...this.actor.items.values()].filter(x=>x.system.kind==="focus"&&/terra/i.test(x.system.element??"")&&x.system.category==="pesado");
   const chosen=await foundry.applications.api.DialogV2.prompt({window:{title:"Transformação Druídica"},content:'<label>Forma<select name="size">'+forms.map(x=>'<option value="'+x+'">'+labels[x]+'</option>').join("")+'</select></label><p>Selecione somente a quantidade de Atributos indicada.</p>'+ATTRIBUTES.map(([id,name])=>'<label><input type="checkbox" name="attributes" value="'+id+'">'+name+'</label>').join("")+'<label>Foco Grande de Terra<select name="focusId"><option value="">Nenhum</option>'+foci.map(x=>'<option value="'+x.id+'">'+escapeHTML(x.name)+'</option>').join("")+'</select></label>',ok:{label:"Transformar",callback:(_event,button)=>({size:button.form.elements.size.value,focusId:button.form.elements.focusId.value,attributes:[...button.form.querySelectorAll('[name="attributes"]:checked')].map(input=>input.value)})},rejectClose:false});
   if(chosen)return this._request({action:"transform",...chosen});
  }
 _previewPurchase(row){
  const output=row.querySelector("[data-shop-preview]");
  if(!output)return;
  try{
   const button=row.querySelector('[data-action="buyEquipment"]');
   const quantity=row.querySelector("[data-shop-quantity]").valueAsNumber;
   const {load}=purchasePlan(this.actor,{id:"preview-purchase",name:button.dataset.name,quantity});
   renderPurchasePreview(output,load);
  }catch(error){renderPurchasePreview(output,null,error.message);}
 }
 static async buyEquipment(_event,target){
  if(this._buying||this._busy||this._pending||!this.actor.isOwner)return;
  this._buying=true;
  try{
   const quantity=target.closest("[data-shop-row]").querySelector("[data-shop-quantity]").valueAsNumber;
   const request={action:"purchase",id:crypto.randomUUID(),name:target.dataset.name,quantity};
   const quote=purchasePlan(this.actor,request);
   if(await confirmPurchase(quote))await this._request({...request,expectedLoad:JSON.stringify(quote.load)});
  }catch(error){ui.notifications.warn(error.message);}
  finally{this._buying=false;}
 }
 static lightHands(_event,target){
  if(!this.actor.isOwner||this._editing||this._pending||!canUseTechnique(this.actor.system,"maos-leves"))return;
  this._draft={base:{group:"practice",key:"armas_conjuracao"},second:{group:"practice",key:"furtividade"},complement:null};
  this._opts={...defaults(),de:this._opts.de,lightHands:true};
  return this.render();
 }
 static prepareAction(_event,target){return this._prepareCombat(target.dataset.kind,target);}
 static prepareEquipment(_event,target){
  const item=this.actor.items.get(target.dataset.id);
  return this._prepareCombat(item?.system.kind==="focus"?"spell":"attack",target,target.dataset.id);
 }
 async _prepareCombat(actionType,target,equipmentId="",initialElement="",initialOptions={}){
  if(!this.actor.isOwner||!["attack","spell"].includes(actionType))return;
  if(this._editing){ui.notifications.warn('Conclua a edição antes de rolar.');return;}
  if(this._busy||this._pending||pendingRollFor(this.actor)){ui.notifications.warn('Finalize a rolagem pendente.');return;}
  try{
   if(this._sheetPage!=="play")await this._selectSheetPage("play");
   if(actionType==="spell"&&this._opts.mode==="conjuracao"&&this._draft.second&&!Object.keys(initialOptions).length){
    const focus=this.actor.items.get(equipmentId);
    if(focus?.system.kind==="focus"){
     const element=focusElement(focus);
     if(activeElements(this.actor.system).some(([id])=>id===element))this._opts.magicElement=element;
     if(!Object.hasOwn(this._opts.magicFocusUse,equipmentId))this._opts.magicFocusUse[equipmentId]=0;
    }
    this._sessionPane="spells";return this.render();
   }
   if(actionType==="attack"&&this._opts.actionType==="attack"&&this._opts.equipmentId===equipmentId&&this._draft.second&&!Object.keys(initialOptions).length)return this.render();
   this._draft=prepareCombatAction(this.actor,actionType,this._draft,equipmentId);
   // Preparação não é abertura do rolador: só o comando showRoll abre a janela.
   if(actionType==="attack")this._rollOpen=false;
   this._sessionPane=actionType==="spell"?"spells":"actions";
   this._opts={...defaults(),de:this._opts.de,situation:this._opts.situation,actionType,mode:actionType==="spell"?"conjuracao":"armas",equipmentId,...initialOptions};
   if(actionType==="spell"){
    const item=this.actor.items.get(equipmentId);
    const active=activeElements(this.actor.system);
    this._opts.magicElement=active.some(([id])=>id===initialElement)?initialElement:active.some(([id])=>id===focusElement(item))?focusElement(item):active[0]?.[0]??"";
    if(this._opts.magicShield)this._opts.magicShieldElement=this._opts.magicElement;
    if(this._opts.magicInvocation)this._opts.magicInvocationElement=this._opts.magicElement;
     if(this._opts.magicTransformation)this._opts.magicTransformationElement=this._opts.magicElement;
    if(item)this._opts.magicFocusUse[equipmentId]=0;
    this._opts.equipmentId="";
    this._opts.actionType="";
    this._opts.de=0;
   }
   await this.render();
  }catch(error){ui.notifications.warn(error.message);}
 }
 static async cravarEquipment(_event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item?.system.kind!=='shield'||this._busy||this._pending)return;
  const hits=Number(target.closest('details').querySelector('[data-cravar-hits]').value);
  if(!Number.isInteger(hits)||hits<1)return;
  const accepted=await foundry.applications.api.DialogV2.confirm({window:{title:'Cravar no escudo'},content:'Aplicar −'+hits+' Integridade após acerto e ativação de Cravar? A consequência de Integridade zero exige adjudicação.',rejectClose:false});
  if(accepted)return this._request({action:'equipment',itemId:item.id,path:'integrity.value',value:Math.max(0,item.system.integrity.value-hits)});
 }
 static async addCatalogEquipment(){
  if(!this._editing||!this.actor.isOwner)return;
  const n=Number(this.element?.querySelector("[data-catalog-choice]")?.value),row=G1_CATALOG[n];
  if(!row)return;
  const {name,...system}=structuredClone(row);
  const projected=carriedWeight(this.actor)+itemLoad({name,type:'equipment',system},this.actor.system),
    capacity=loadCapacity(this.actor.system);
  if(loadStatus(this.actor.system,projected).overloaded)
   ui.notifications.warn("ATENÇÃO: "+name+" excederá a capacidade de carga ("+projected.toFixed(3)+" / "+capacity+
    " Carga).");
  await this.actor.createEmbeddedDocuments("Item",[{name,type:"equipment",system}]);
 }
 static async openEquipment(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item&&this.actor.isOwner&&(this._editing||target.dataset.projectiles==="true")){
   item.sheet.render({force:true});
  }
 }
 static async toggleEquip(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(!item||!this.actor.isOwner)return;
  return this._request({action:"equipment",itemId:item.id,path:"equipped",value:!item.system.equipped});
 }
 static async adjustIntegrity(event,target){
  const item=this.actor.items.get(target.dataset.id),delta=Number(target.dataset.delta);
  if(item&&this.actor.isOwner&&Math.abs(delta)===1)await item.update({
   "system.integrity.value":Math.max(0,Math.min(item.system.integrity.max,item.system.integrity.value+delta))});
 }
 static async removeEquipment(event,target){
  const item=this.actor.items.get(target.dataset.id);
  if(item&&this._editing&&this.actor.isOwner&&confirm('Excluir "'+item.name+'"?'))await item.delete();
 }
 static async editPortrait(){
  if(!this._editing||!this.actor.isOwner)return;
  const picker=new foundry.applications.apps.FilePicker.implementation({
   type:"image",current:this.actor.img,document:this.actor,
   callback:img=>this.actor.update({img})
  });
  await picker.browse();
 }
 static async adjustPavor(event,target){
  if(!game.user.isGM)return;
  const delta=Number(target.dataset.delta),s=this.actor.system;
  if(Math.abs(delta)!==1)return;
  await this.actor.update({"system.pavorLocal":Math.max(0,Math.min(monsterCap(s.threatGrade),s.pavorLocal+delta))});
 }
 async close(options={}){
  await (this._embeddedDNA??await this._embeddingDNA?.catch(()=>null))?.close();
  this._embeddedDNA=null;
  this._sheetPage="play";
  this._inventoryPage="bag";
  this._resource=null;
  this._resourceListeners?.abort();this._resourceListeners=null;
  this._scrollPositions.clear();
  this._draft=draft();
  this._opts=defaults();
  this._editing=false;
  this._lastTargetId=null;
  this._targetLost=false;
  this._rollMedia?.removeEventListener("change",this._rollMediaChanged);
  window.removeEventListener("keydown",this._rollEscape,{capture:true});
  window.removeEventListener("resize",this._rollResize);
  this._rollMedia=null;
  this._rollWindowObserver?.disconnect();this._rollWindowObserver=null;this._rollObservedElement=null;
  this._sessionLayoutObserver?.disconnect();this._sessionLayoutObserver=null;this._sessionLayoutRoot=null;
  this._rollOpen=false;
  this._rollAnchor=null;
  this._rollPosition=null;
  for(const [event,id] of this._targetHooks??[])Hooks.off(event,id);
  this._targetHooks=null;
  return super.close(options);
 }
}
