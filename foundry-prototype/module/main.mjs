/* Codex RPG — sistema Foundry VTT v14. */
import {CodexCharacterData,CodexHumanoidData,CodexAnimalData,CodexMonsterData,CodexMonsterHumanoidData,CodexEquipmentData,CodexSkillData} from "./data-model.mjs";
import {bardEffectItem,splitBardSkills} from "./bard.mjs";
import {CodexSkillSheet} from './skill-sheet.mjs';
import {migrateRules} from './rules-migration.mjs';
import {registerCombatAdjudication} from "./combat-adjudication.mjs";
import {registerDefenseSettings} from "./roll-targets.mjs";
import {registerRollQueries,enqueueRoll} from "./roll-workflow.mjs";
import {startingWealth} from "./equipment-workflow.mjs";
import {CodexCharacterSheet} from "./sheet.mjs";
import {CodexEquipmentSheet} from "./item-sheet.mjs";
import {registerCodexCreation} from "./creation-ui.mjs";
import {registerCodexDice} from "./dice-so-nice.mjs";
import {openPublicPavor,registerPublicPavor} from "./pavor-panel.mjs";
import {registerCodexMovement} from "./movement.mjs";
import {castingFor} from "./roll-resolution.mjs";
import {castingProgress,castingUsesCombat} from "./conjuration.mjs";
import {registerMapTools} from "./map-tools.mjs";
import {registerMobileAccess} from "./mobile-access.mjs";
Hooks.once("diceSoNiceReady",registerCodexDice);
registerCodexCreation();
registerCombatAdjudication();
Hooks.once("init",()=>{
 CONFIG.Actor.dataModels.character=CodexCharacterData;
 CONFIG.Actor.dataModels.humanoid=CodexHumanoidData;
 CONFIG.Actor.dataModels.creature=CodexMonsterData;
 CONFIG.Actor.dataModels.animal=CodexAnimalData;
 CONFIG.Actor.dataModels.monsterHumanoid=CodexMonsterHumanoidData;
 CONFIG.Item.dataModels.equipment=CodexEquipmentData;
 CONFIG.Item.dataModels.skill=CodexSkillData;
 const sheet=foundry.applications.apps.DocumentSheetConfig;
 sheet.registerSheet(foundry.documents.Actor,game.system.id,CodexCharacterSheet,{
  types:["character","humanoid","animal","creature","monsterHumanoid"],makeDefault:true,label:"Codex RPG — Ficha do Actor"
 });
 sheet.registerSheet(foundry.documents.Item,game.system.id,CodexEquipmentSheet,{
  types:["equipment"],makeDefault:true,label:"Codex RPG — Item e equipamento"
 });
 sheet.registerSheet(foundry.documents.Item,game.system.id,CodexSkillSheet,{types:['skill'],makeDefault:true,label:'Codex RPG — Perícia'});
 registerPublicPavor();
 registerRollQueries();
 registerDefenseSettings();
 registerCodexMovement();
 registerMapTools();
 game.settings.register("codex-rpg-foundry","commonStonePrice",{
  name:"Preço de mesa · Pedra Elemental comum (VT)",hint:"Referência experimental do Mercador; Sagrado custa três vezes o comum. Item Obscuro e Veneno têm preço fixo.",scope:"world",config:true,type:Number,range:{min:1,max:3333,step:1},default:10
 });
 game.settings.register("codex-rpg-foundry","experimentalLifeDamage",{
  name:"Aplicar perda experimental de Vida",
  hint:"Aplica a perda convencional de Vida do dano que ultrapassar a Integridade. Efeitos especiais podem exigir resolução na mesa.",
  scope:"world",config:true,type:Boolean,default:true
 });
});
Hooks.on("updateCombat",(combat,changes)=>{
 if(!changes||!game.user.isActiveGM||!combat.started||(!Object.hasOwn(changes,"turn")&&!Object.hasOwn(changes,"round")))return;
 const active=combat.combatant?.actor;
 for(const actor of new Map(combat.turns.filter(t=>t.actor).map(t=>[t.actor.uuid,t.actor])).values()){
  const cast=castingFor(actor);if(cast&&cast.turns>0&&cast.combatId===combat.id&&castingUsesCombat(cast,combat)&&castingProgress(cast,combat)>=cast.turns&&!cast.comparisonPending){void enqueueRoll(actor,game.user,{action:"resolveCast",id:cast.id,automatic:true}).then(()=>{if(actor.sheet?.rendered)void actor.sheet.render();}).catch(error=>ui.notifications.warn(error.message));}
 }
 const actors=Object.hasOwn(changes,"round")?[...new Map(combat.turns.filter(turn=>turn.actor)
  .map(turn=>[turn.actor.uuid,turn.actor])).values()]:active?[active]:[];
 for(const actor of actors){
  const round=combat.round,turn=combat.turn;
  void enqueueRoll(actor,game.user,{action:"refreshMana",round,
   focusKey:Object.hasOwn(changes,"round")?combat.id+":"+round:null,
   turnKey:actor.uuid===active?.uuid?combat.id+":"+round+":"+turn:null
  }).then(()=>{if(actor.sheet?.rendered)void actor.sheet.render();}).catch(error=>ui.notifications.warn(error.message));
 }
});
Hooks.once("ready",()=>{
 if(game.user.isActiveGM)void migrateRules().catch(error=>ui.notifications.error('Codex: '+error.message));
 game.codex={openPavorPanel:openPublicPavor};
 registerMobileAccess();
 if(game.user.isGM)game.codex.openPavorPanel();
});
const rejectBardSkill=()=>{
 ui.notifications.warn('Esta técnica integra a Maestria em Apresentação. Consulte seu repertório.');
 return false;
};
Hooks.on('preCreateItem',(item)=>{
 if(bardEffectItem(item))return rejectBardSkill();
 if(!item.parent)return;
 if(item.type==='skill'){
  ui.notifications.warn('Adquira a Perícia pelo Codex Genético. O Item define uma regra consultável.');return false;
 }
 if(!game.user.isGM){ui.notifications.warn('Compre pela Loja ou solicite a concessão ao Narrador.');return false;}
});
Hooks.on("preUpdateItem",(item,changes)=>{
 if(item.type!=="skill")return;
 const updated={type:item.type,name:changes.name??item.name,
  system:{canonicalId:foundry.utils.getProperty(changes,"system.canonicalId")??item.system.canonicalId}};
 if(!bardEffectItem(item)&&bardEffectItem(updated))return rejectBardSkill();
});
Hooks.on('preCreateActor',(actor)=>{
 const data=actor.toObject(),namespace='codex-rpg-foundry';
 const flags=data.flags?.[namespace];
 const stored=data.system.skills??[];
 const {skills,historical}=splitBardSkills([...new Set(stored.map(id=>id==="arma-certa"?"manejo-perfeito":id))]);
 const items=data.items??[],legacyItems=items.filter(bardEffectItem);
 const changes={'system.creationBudget':15};
 if(data.type!=='character')changes['system.courage']=0;
 if(historical.length||stored.includes("arma-certa"))changes['system.skills']=skills;
 if(historical.length||legacyItems.length){
  const old=flags?.bardLegacy;
  changes['flags.'+namespace+'.bardLegacy']={
   ids:[...new Set([...(old?.ids??[]),...historical])],
   items:[...(old?.items??[]),...legacyItems]
  };
 }
 const needsResources=data.type==='character'&&!flags?.imported&&!items.some(item=>["resource","tradeSeal"].includes(item.system?.kind));
 if(needsResources)changes.items=startingWealth();
 actor.updateSource(changes);
 // Antes da criação, a coleção só modifica o rascunho. O original já está na flag de histórico.
 for(const item of legacyItems)actor.items.delete(item._id);
});
Hooks.on("preUpdateActor",(_actor,changes,options,userId)=>{
 const life=foundry.utils.getProperty(changes,'system.life.value');
 if(game.users.get(userId)?.isGM&&_actor.system.transformation?.size==='pequena'&&typeof life==='number'&&life<_actor.system.life.value)foundry.utils.setProperty(changes,'system.transformation',{});
 if(game.users.get(userId)?.isGM)return;
 const paths=Object.keys(foundry.utils.flattenObject(changes)).map(path=>path.replace(/(^|\.)-=/g,"$1"));
 const protectedPath=/^(items|system\.(xp|creationBudget|manaSpent|memorizedElements|concentrations|monsterD20|transformation|attributes|knowledges|practices|skills|race|pureElement|runeElements|racialInitialAttributes|perseverancaUsed|runeShieldFreeUsed|spiritualSpheres|companion)|flags\.codex-rpg-foundry\.(rulesMigration|purchases|vtGrants|xpHistory|skillRefundHistory|creationPending|pendingRoll|tokenPendingRoll|lastElevation|impactReceipts|attackShortcuts|bardLegacy|courageSpent|manaFocusRound|manaOwnTurn|casting))(\.|$)/;
 if(paths.some(path=>protectedPath.test(path)||["system","flags","flags.codex-rpg-foundry"].includes(path))||
   (options.recursive===false&&("system" in changes||"flags" in changes))){
  ui.notifications.warn("Use a evolução autorizada pelo Narrador para alterar graus, Perícias ou XP.");
  return false;
 }
});
