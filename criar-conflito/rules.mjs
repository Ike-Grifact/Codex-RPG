/* Criar Conflito — cálculos independentes da interface; SRD v0.44. */
import {ATTRIBUTES,KNOWLEDGES,PRACTICES,XP_ATTRIBUTE,XP_TRAINING,SKILLS as BASE_SKILLS,
 sourceDice,lifeMax,naturalDE,keepLimit,monsterCap,narratorCap,loadCapacity,maxCourage,monsterConversions,monsterDefense,MONSTER_D20_XP}
 from "./codex-rules.mjs?v=20261209-vida-monstruosa-padrao";
import {PLAYER_SKILLS,playerSkillRequirement,isVisiblePlayerSkill,ADVANCED_SOURCE_DEFS} from "../prototipo-ficha/skills-catalog.mjs?v=20261209-vida-monstruosa-padrao";
export {isVisiblePlayerSkill};
// Sincronização pontual com os dois IDs de custo definido na Ficha do jogador.
// Perícias com custo XP pendente não são habilitadas nem ganham custo inventado.
const PLAYER_DNA_EXTRA_SKILLS=[
 {id:"maestria-armas-fogo",name:"Especialização em Armas de Fogo (Humano)",detail:"Benefício gratuito exclusivo do Humano. Só ativa seus efeitos com a Perícia em Armas de Fogo habilitada.",cost:0},
 {id:"combate",name:"Combate",detail:"+1A em combate pertinente.",cost:1},
 {id:"armas",name:"Armas 1",detail:"Habilita uma categoria de arma, inclusive Punhos.",cost:2},
 {id:"domar-criatura-pequena",name:"Domar Criatura Pequena",detail:"1 XP; Influência 2 + Inteligência 1; Apresentação não é requisito de compra. Compra não é domesticação automática.",cost:1},
 {id:"domar-criatura-media",name:"Domar Criatura Média",detail:"1 XP; Influência 3 + Apresentação 1 + Inteligência 1 + Domar Criatura Pequena.",cost:1},
 {id:"domar-criatura-grande",name:"Domar Criatura Grande",detail:"1 XP; Influência 4 + Apresentação 2 + Inteligência 1 + Domar Criatura Pequena + Domar Criatura Média.",cost:1},
 {id:"olhos-de-aguia",name:"Olhos de Águia",detail:"1 XP. Destreza 3 + Disciplina 3 + (Armas de Longo Alcance OU Armas de Fogo). Aumenta em 8 m o alcance efetivo das armas à distância e de fogo habilitadas, sem custo adicional.",cost:1},
 {id:"concentracao-refinada",name:"Concentração Refinada",detail:"1 XP; Disciplina 2. Ao guardar 1 Antecipar em rolagem com Disciplina para a próxima rolagem, o símbolo vira 1 Êxito e você recebe Vantagem. Não pode usar a Perícia com inimigo a até 8 metros; 1E e Vantagem expiram ao usar, realizar outra ação ou completar descanso longo.",cost:1},
 {id:"invocacao-elemental",name:"Invocação Elemental",detail:"1 XP; Criar Item de Foco e Magia (habilita Psique) e Domar Pequena. Demais elementos exigem Perícia específica. Invocação: 1 Coragem; XP do invocador; porte por Domar. Dados de Atributo por porte: Pequena 1, Média 2, Grande 3; um dado por parte, até 3 mantidos na Grande. Jogador escolhe os dados e quais manter. Pode agir sozinho ou ajudar UM único personagem (conjurador ou aliado) em ação conjunta, passando a ele todos os dados mantidos, até três na Grande. Não dividir entre vários beneficiários. Uma ficha e um turno antecipável, sem duplicar dados ou ações.",cost:1}
];
export function canBuyDomarMedium(t){
 return Number(t?.attributes?.influencia||0)>=3
  &&Number(t?.attributes?.inteligencia||0)>=1
  &&Number(t?.practices?.apresentacao||0)>=1
  &&Array.isArray(t?.skills)&&t.skills.includes("domar-criatura-pequena");
}
export function canBuyDomarGrande(t){
 return Number(t?.attributes?.influencia||0)>=4
  &&Number(t?.attributes?.inteligencia||0)>=1
  &&Number(t?.practices?.apresentacao||0)>=2
  &&Array.isArray(t?.skills)
  &&t.skills.includes("domar-criatura-pequena")
  &&t.skills.includes("domar-criatura-media");
}
// Catálogo completo da ficha do jogador; apenas dois IDs históricos exclusivos
// do editor de conflitos permanecem adicionais para leitura de fichas legadas.
const PLAYER_SKILL_IDS=new Set(PLAYER_SKILLS.map(x=>x.id));
export const SKILLS=[
 ...PLAYER_SKILLS,
 ...BASE_SKILLS.filter(x=>!PLAYER_SKILL_IDS.has(x.id)),
 ...PLAYER_DNA_EXTRA_SKILLS.filter(x=>!PLAYER_SKILL_IDS.has(x.id))
];
export const isPlayerCatalogSkill=id=>PLAYER_SKILL_IDS.has(id);
export function humanoidSkillRequirement(t,id){
 if(!PLAYER_SKILL_IDS.has(id))return "Habilidade histórica: confirmar aquisição nas regras vigentes.";
 const skills=[...new Set([...(t.skills||[]),...humanoidRacialGrants(t)])];
 return playerSkillRequirement(id,{...t,skills});
}
export {ATTRIBUTES,KNOWLEDGES,PRACTICES,sourceDice,narratorCap,maxCourage,ADVANCED_SOURCE_DEFS};
// Os três tipos oferecidos ao criar novas ameaças. "criatura" é apenas legado de fichas antigas.
export const KINDS={humanoide:"Humanoide",monstro:"Criatura/Monstro","humanoide-monstro":"Humanoide Monstro"};
export const LEGACY_KINDS={criatura:"Criatura comum (ficha antiga)"};
export const isHumanoidKind=kind=>kind==="humanoide"||kind==="humanoide-monstro";
const MIXED_ORIGINS={arcano_humano:["humano","lucker_puro"],arcano_lucker:["lucker_puro","humano"],hibrido_humano:["humano","lucker_sangue"],hibrido_sangue:["lucker_sangue","humano"]};
const racialOrigin=s=>MIXED_ORIGINS[s?.race]?.[0]||s?.race;
const costOrigin=s=>MIXED_ORIGINS[s?.race]?.[1]||s?.race;
export const RACE_LABELS=Object.freeze({"humano":"Humano","lucker_sangue":"Lucker de Sangue","lucker_puro":"Lucker Puro","runa_espinhos":"Runa Espinhos","arcano_humano":"Humano Arcano — Aço Arcano · racial humana / XP Lucker Puro","arcano_lucker":"Humano Arcano — Essência Primordial · racial Lucker Puro / XP humano","hibrido_humano":"Humano Híbrido — Aço Carmesim · racial humana / XP Lucker de Sangue","hibrido_sangue":"Humano Híbrido — Essência Sanguinária · racial Lucker de Sangue / XP humano"});
export {racialOrigin,costOrigin};
export const monsterAttributeCost=kind=>kind==="monstro"||kind==="humanoide-monstro";
// As tabelas de Aprendizes da ficha atual são aplicadas somente a humanoides comuns.
// As escalas extraordinárias de monstros não são alteradas nesta sincronização.
const PLAYER_ATTRIBUTE_XP=[0,1,3,6,9,18,32];
const PLAYER_TRAINING_XP=[0,2,4,8,16,32,64];
const PLAYER_ATTRIBUTE_DISCOUNT=[0,0,2,4,7,12,24];
const PLAYER_ATTRIBUTE_ELEVATED=[0,2,4,8,16,32,64];
const PLAYER_TRAINING_ELEVATED=[0,3,6,12,24,48,96];
const PURE_ELEMENT_IDS=["fogo","agua","vento","terra"];
const RUNE_ELEMENT_IDS=["vento","agua","terra","fogo"];
export function humanoidRacialGrants(t){
 if(!isHumanoidKind(t.kind))return [];
 if(racialOrigin(t)==="humano")return ["maestria-armas-fogo"];
 if(racialOrigin(t)==="lucker_sangue")return ["transfusao-sanguinaria"];
 if(racialOrigin(t)==="lucker_puro")return ["dominio-psiquico"];
 if(t.race==="runa_espinhos")return ["explosao-runica"];
 return [];
}
// Apenas Perícias exclusivamente raciais são concedidas por 0 XP.
export function humanoidSkillCost(t,id){
 if(humanoidRacialGrants(t).includes(id))return 0;
 return SKILLS.find(row=>row.id===id)?.cost??null;
}
// Preservar requisitos da conjuração comum.
export function humanoidHasFocus(t){
 if(!isHumanoidKind(t?.kind)||!Array.isArray(t.skills)||!t.skills.includes("criar-item-foco-magia"))return false;
 return t.kind!=="humanoide"||Number(t.attributes?.inteligencia||0)>=1&&
  Number(t.practices?.armas_conjuracao||0)>=1&&Number(t.practices?.artesao||0)>=1;
}
export function humanoidSourceCost(t,group,key){
 const attr=group==="attr",normal=attr?PLAYER_ATTRIBUTE_XP:PLAYER_TRAINING_XP;
 if(t.kind!=="humanoide")return attr?(monsterAttributeCost(t.kind)?XP_TRAINING:XP_ATTRIBUTE):XP_TRAINING;
 if(costOrigin(t)==="lucker_sangue"){
  if(attr&&["vigor","agilidade"].includes(key))return PLAYER_ATTRIBUTE_DISCOUNT;
  if(attr&&key==="influencia"||group==="practice"&&key==="apresentacao")
   return attr?PLAYER_ATTRIBUTE_ELEVATED:PLAYER_TRAINING_ELEVATED;
 }
 if(costOrigin(t)==="lucker_puro"){
  if(attr&&["inteligencia","destreza"].includes(key))return PLAYER_ATTRIBUTE_DISCOUNT;
  if(attr&&key==="forca"||group==="practice"&&key==="atletismo")
   return attr?PLAYER_ATTRIBUTE_ELEVATED:PLAYER_TRAINING_ELEVATED;
 }
 if(t.race==="runa_espinhos"&&attr){
  if(["vigor","forca"].includes(key))return PLAYER_ATTRIBUTE_DISCOUNT;
  if(["agilidade","destreza"].includes(key))return PLAYER_ATTRIBUTE_ELEVATED;
 }
 return normal;
}
// Decisão autoral posterior à v0.44: ameaças G2+ podem reter até 4 dados.
// O custo adicional continua conforme a economia do tipo, sem retenção gratuita implícita.
export const enemyKeepCap=grade=>Number(grade)===6?6:Number(grade)>=2?4:3;
export const enemyHumanoidFreeKeep=grade=>Number(grade)>=2?3:2;
// Equivalência autoral conhecida: G2 ameaça ≈ nível 5 de jogador. Outros Graus pendentes.
export const threatPlayerEquivalentLevel=grade=>Number(grade)===2?5:null;
export const WEIGHT={leve:.125,medio:.5,pesado:1,"muito-leve":.0125,"muito-pesado":2};
export const ARMOR_DE=Object.freeze({"muito-leve":0,leve:0,medio:-1,pesado:-2,"muito-pesado":-3});
const ARMOR_NAMES=Object.freeze({"Roupas Simples":"muito-leve","Armadura Leve":"leve","Armadura Média":"medio","Armadura Pesada":"pesado","Armadura Muito Pesada":"muito-pesado"});
export function itemCategory(it={}){
 const raw=String(it.category|| (typeof it.weight==="string"?it.weight:"")||"").toLowerCase().replaceAll("_","-");
 const category=({alto:"pesado",extremo:"muito-pesado","muito-leve":"muito-leve",leve:"leve",medio:"medio",pesado:"pesado","muito-pesado":"muito-pesado"})[raw];
 return category||ARMOR_NAMES[it.name]||"";
}
export function canEquipArmor(t,it){
 if(!it||it.kind!=="armor")return true;
 if(t.race==="runa_espinhos")return false;
 const minLevel=Number(it.grade)>=4?20:Number(it.grade)>=3?10:Number(it.grade)>=2?5:1;
 if(Number(t.level||1)<minLevel)return false;
 return true;
}
export function equippedArmor(t){
 return (t.items||[]).find(it=>it.kind==="armor"&&it.equipped&&canEquipArmor(t,it))||null;
}
export function armorDeModifier(t){
 const armor=equippedArmor(t);
 return armor?(ARMOR_DE[itemCategory(armor)]??0):0;
}
export const uid=()=>globalThis.crypto?.randomUUID?.()||"cr-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,Number.isFinite(Number(n))?Number(n):min));
export function blank(kind="monstro"){
 const humanoid=isHumanoidKind(kind),monster=kind==="monstro";
 return {id:uid(),kind,name:kind==="humanoide-monstro"?"Novo humanoide monstro":humanoid?"Novo humanoide":monster?"Novo monstro":"Nova criatura",
 concept:"",notes:"",race:"",racialRulesRevision:"2026-12-02",pureElement:"",runeElements:["",""],leader:false,threatGrade:1,level:1,
 xp:0,attributes:Object.fromEntries(ATTRIBUTES.map(([k])=>[k,0])),
 knowledges:Object.fromEntries(KNOWLEDGES.map(([k])=>[k,0])),
 practices:Object.fromEntries(PRACTICES.map(([k])=>[k,0])),
 d20Conversions:{},skills:[],life:4,pavorLocal:4,keep:2,courage:0,abilities:"",items:[]};
}
/* Criação rápida de NPC: mínimo humano aprovado (1 XP atributo + 2 XP prática).
   Sem habilidades, itens ou XP adicionais gratuitos. */
export function quickHumanoid(){
 const t=blank("humanoide");
 t.name="Humano comum";
 t.concept="Oponente humanoide";
 t.attributes.forca=1;
 t.practices.armas_conjuracao=1;
 t.life=stats(t).life;
 return t;
}
export function toSystem(t){
 return {...t,monsterRules:t.kind==="monstro",
  attributes:{...t.attributes},knowledges:{...t.knowledges},practices:{...t.practices},
  skills:[...t.skills],level:clamp(t.level,1,20),threatGrade:clamp(t.threatGrade,1,6)};
}
export function ledger(t){
 const s=toSystem(t),monster=monsterAttributeCost(t.kind),humanoid=isHumanoidKind(t.kind);
 const attrs=ATTRIBUTES.reduce((n,[k])=>n+
  (t.kind==="humanoide"?humanoidSourceCost(t,"attr",k):(monster?XP_TRAINING:XP_ATTRIBUTE))[clamp(s.attributes[k],0,6)],0);
 const training=humanoid?[...KNOWLEDGES.map(x=>["knowledges","know",x[0]]),
  ...PRACTICES.map(x=>["practices","practice",x[0]])]
  .reduce((n,[field,group,key])=>n+
   (t.kind==="humanoide"?humanoidSourceCost(t,group,key):XP_TRAINING)[clamp(s[field][key],0,6)],0):0;
 const skills=humanoid?s.skills.reduce((n,id)=>n+Number(humanoidSkillCost(t,id)||0),0):0;
 const conversions=t.kind==="monstro"?ATTRIBUTES.reduce((n,[key])=>n+monsterConversions(t,key)*MONSTER_D20_XP,0):0;
 const spent=attrs+training+skills+conversions,grant=clamp(t.xp,0,50000)+(t.kind==="humanoide"?15:0);
 return {attrs,training,skills,conversions,spent,grant,remaining:grant-spent};
}
export function dice(t,key){return sourceDice("attribute",key,toSystem(t));}
export function stats(t){
 const s=toSystem(t),monster=t.kind==="monstro",human=isHumanoidKind(t.kind),grade=clamp(t.threatGrade,1,6);
 const life=lifeMax(s),baseDE=monster?monsterDefense(s):naturalDE(s);
 const armorDE=human?armorDeModifier(t):0;
 const shieldDE=human&&t.skills?.includes("maestria-escudos")&&Number(s.attributes?.destreza||0)>=2&&Number(s.attributes?.vigor||0)>=2&&Number(s.attributes?.forca||0)>=1&&Number(s.knowledges?.protecao||0)>=1&&t.items?.some(it=>it.kind==="shield"&&it.equipped)?1:0;
 const defense=human?Math.min(9,Math.max(0,baseDE+armorDE+shieldDE)):baseDE;
 const naturalKeep=human?enemyHumanoidFreeKeep(grade):2;
 const maxKeep=human?Math.min(4,naturalKeep+1):enemyKeepCap(grade);
 return {life,de:defense,baseDE,armorDE,shieldDE,playerEquivalentLevel:threatPlayerEquivalentLevel(grade),limitLocal:monsterCap(grade),keepBase:naturalKeep,keepMax:maxKeep,
  keepCostP:Math.max(0,Number(t.keep||2)-naturalKeep),
  xp:ledger(t),capacity:human?loadCapacity({...s,monsterRules:false}):loadCapacity({...s,monsterRules:true}),used:weightUsed(t)};
}
// Carga de humanoides: o peso numérico antigo permanece para criaturas e importações.
export const LOAD=Object.freeze({"muito-leve":.5,leve:1,medio:2,pesado:3,"muito-pesado":4});
export function chargePerItem(it={}){
 if(it.load!=null&&Number.isFinite(Number(it.load)))return Math.max(0,Number(it.load));
 const cat=itemCategory(it)||({"0.0125":"muito-leve","0.0625":"leve","0.125":"leve","0.5":"medio","1":"pesado","2":"muito-pesado"})[String(it.weight)];
 const base=LOAD[cat]??(it.ammoRole==="container"?1:Math.max(0,Number(it.weight)||0));
 const effective=it.properties?.includes("Muito Leve")||Number(it.weight)===.0625?base*.5:base;
 const ammo=(Number(it.ammoLotWeight)===.0125?.5:Number(it.ammoLotWeight)===.125?1:0)*Object.values(it.ammoMix||{}).reduce((a,b)=>a+(Number(b)||0),0)/20;
 return it.ammoRole==="supply"?ammo:effective+(it.ammoRole==="container"?ammo:0);
}
export function itemLoadFor(t,it){return isHumanoidKind(t.kind)||!t.kind?chargePerItem(it):Number(it.weight||0);}
export function weightUsed(t){return(t.items||[]).reduce((n,it)=>n+itemLoadFor(t,it)*Math.max(1,Number(it.qty||1)),0);}
export function afterItem(t,item){const x=itemLoadFor(t,item),qty=Math.max(1,Number(item.qty||1));return weightUsed(t)+x*qty;}
export function remainingKinds(t){
 const free=Math.max(0,stats(t).capacity-weightUsed(t));
 const w=isHumanoidKind(t.kind)?LOAD:WEIGHT;return {leve:Math.floor((free+1e-9)/w.leve),medio:Math.floor((free+1e-9)/w.medio),pesado:Math.floor((free+1e-9)/w.pesado)};
}
/** Atualização de Integridade G1 — SRD v0.151: preserva dano já sofrido e idempotência. */
export function migrateArmorIntegrity(it){
 if(!it||typeof it!=="object")return it;
 const kind=it.kind||({armadura:"armor"})[it.type];
 if(kind!=="armor"||Number(it.grade??1)!==1)return it;
 const newValues={"Roupas Simples":[2,[0,3]],"Armadura Leve":[4,[3,5,7,10]],"Armadura Média":[8,[7,12,15]],"Armadura Pesada":[12,[17,20]],"Armadura Muito Pesada":[17,[0]]};
 const spec=newValues[it.catalogId||it.name]||newValues[it.name];
 if(!spec)return it;
 const oldMax=Number(it.integrityMax??it.max??(typeof it.integrity==="object"?it.integrity.max:undefined)??0);
 if(!spec[1].includes(oldMax))return it;
 const had=Number(it.integrity?.value??(typeof it.integrity==="number"?it.integrity:it.hp??oldMax));
 const current=Math.min(spec[0],Math.max(0,spec[0]-Math.max(0,oldMax-had)));
 if(typeof it.integrity==="object")return {...it,integrity:{...it.integrity,max:spec[0],value:current},integrityMax:spec[0],max:spec[0],hp:current};
 return {...it,integrityMax:spec[0],integrity:current,max:spec[0],hp:current};
}
export function normalize(raw){
 if(!raw||typeof raw!=="object")return blank("monstro");
 const kind=Object.hasOwn(KINDS,raw.kind)||Object.hasOwn(LEGACY_KINDS,raw.kind)?raw.kind:"monstro",t=blank(kind);
 for(const k of ["name","concept","notes","abilities"])t[k]=String(raw[k]||"").slice(0,k==="notes"||k==="abilities"?4000:160);
 t.race=Object.hasOwn(RACE_LABELS,raw.race)?raw.race:"";
 if(kind==="humanoide"&&t.race&&raw.racialRulesRevision!=="2026-12-02"&&!t.notes.includes("Revisão de linhagens (02/12/2026):"))t.notes=(t.notes+"\nRevisão de linhagens (02/12/2026): Perícias registradas preservadas e recalculadas pelo custo normal; antigas concessões comuns não são mais gratuitas. Revise saldo e requisitos.").trim().slice(0,4000);
 t.pureElement=PURE_ELEMENT_IDS.includes(raw.pureElement)?raw.pureElement:"";
 t.runeElements=Array.isArray(raw.runeElements)?
  [RUNE_ELEMENT_IDS.includes(raw.runeElements[0])?raw.runeElements[0]:"",
   RUNE_ELEMENT_IDS.includes(raw.runeElements[1])?raw.runeElements[1]:""]:["",""];
 t.leader=!!raw.leader;
 for(const k of ["level","threatGrade","xp","life","pavorLocal","keep","courage"]){
  const [min,max]=k==="level"?[1,20]:k==="threatGrade"?[1,6]:k==="keep"?[2,6]:k==="courage"?[0,maxCourage(raw.level??t.level)]:k==="xp"?[0,50000]:[0,999];
  t[k]=Math.floor(clamp(raw[k]??t[k],min,max));
 }
 t.courage=0; // Nenhum inimigo, inclusive humanoide, possui Coragem.
 for(const [group,defs] of [["attributes",ATTRIBUTES],["knowledges",KNOWLEDGES],["practices",PRACTICES]])
  for(const [key] of defs)t[group][key]=Math.floor(clamp(raw[group]?.[key],0,6));
 t.d20Conversions=kind==="monstro"?Object.fromEntries(ATTRIBUTES.map(([key])=>[key,monsterConversions({...t,d20Conversions:raw.d20Conversions},key)])):{};
 t.skills=[...new Set([...(Array.isArray(raw.skills)?raw.skills.filter(id=>!["maestria-armas-fogo","transfusao-sanguinaria","dominio-psiquico","explosao-runica"].includes(id)||humanoidRacialGrants(t).includes(id)).map(id=>id==="maestria-macas"?"maestria-martelos":id).filter(id=>SKILLS.some(s=>s.id===id)):[]),
  ...humanoidRacialGrants(t).filter(id=>SKILLS.some(s=>s.id===id))])];
 t.items=Array.isArray(raw.items)?raw.items.slice(0,70).map(original=>{
  const i=migrateArmorIntegrity(original);
  const max=Math.floor(clamp(i.integrityMax??i.max??0,0,999));
  const kind=["armor","shield","weapon","other"].includes(i.kind)?i.kind:
   ({armadura:"armor",escudo:"shield",arma:"weapon"})[i.type]||"other";
  const category=kind==="armor"&&itemCategory(i)==="muito-leve"?"leve":itemCategory(i);
  const weight=typeof i.weight==="number"?clamp(i.weight,0,100):
   (WEIGHT[category]??0);
  return {id:String(i.id||uid()).slice(0,100),name:String(i.name||"Item").slice(0,90),
   weight,load:chargePerItem({...i,category}),qty:Math.floor(clamp(i.qty,1,99)),kind,category,
   ammoRole:i.ammoRole,ammoFamily:i.ammoFamily,ammoMix:i.ammoMix,ammoLotWeight:i.ammoLotWeight,storageCapacity:i.storageCapacity,
   grade:Math.floor(clamp(i.grade??1,1,4)),
   integrityMax:max,integrity:Math.floor(clamp(i.integrity??i.hp??max,0,max)),
   equipped:!!i.equipped,position:i.equipped&&["weapon","shield"].includes(kind)?"hands":i.position==="quick"?"quick":"bag",hands:kind==="shield"?1:[1,2].includes(Number(i.hands))?Number(i.hands):kind==="weapon"?(/(?:duas|2) mãos|^arco (?:curto|longo)|^besta pesada/i.test(i.name||"")?2:/(?:uma|1) mão/i.test(i.name||"")?1:category==="pesado"?2:1):0,die:Number(i.die)||0,range:Number(i.range)||0,properties:Array.isArray(i.properties)?i.properties:[]};
 }):[];
 t.id=String(raw.id||uid()).slice(0,110);
 const st=stats(t);t.pavorLocal=Math.min(t.pavorLocal,st.limitLocal);
 t.keep=Math.min(t.keep,st.keepMax);
 t.life=Math.min(t.life,st.life);
 return t;
}

export const COMPANION_TYPES=Object.freeze(["pequena","media","grande"]);
/** Registro de XP efetivo das criaturas presentes, sem presumir XP de criatura sem ficha. */
export function normalizeCompanions(value={},players=0){
 const limit=Math.floor(clamp(players,0,30));
 return Object.fromEntries(COMPANION_TYPES.map(type=>{
  const record=value&&typeof value==="object"?value[type]:null;
  const count=Math.floor(clamp(record?.count??0,0,limit));
  const raw=record?.xpTotal,n=Number(raw);
  const xpTotal=raw===undefined||raw===null||raw===""||!Number.isSafeInteger(n)||n<=0?null:Math.floor(clamp(n,1,999999));
  return [type,{count,xpTotal}];
 }));
}
export function companionEncounterXP(value={},players=0){
 const normalized=normalizeCompanions(value,players);
 const entries=Object.entries(normalized);
 return {normalized,
  count:entries.reduce((s,[,v])=>s+v.count,0),
  xp:entries.reduce((s,[,v])=>s+(v.count&&v.xpTotal!==null?v.xpTotal:0),0),
  missing:entries.filter(([,v])=>v.count>0&&v.xpTotal===null).map(([t])=>t)};
}
export function encounterSummary(roster,players){
 const units=roster.map(normalize),publicCap=narratorCap(players);
 return {totalXP:units.reduce((n,u)=>n+ledger(u).spent,0),
  leaders:units.filter(u=>u.leader).length,publicCap,
  count:units.length,overbudget:units.filter(u=>ledger(u).remaining<0).length};
}