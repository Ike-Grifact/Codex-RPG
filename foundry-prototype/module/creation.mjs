import {normalizeTempEffects} from "./temp-effects.mjs";
import {focusCapacity} from "./magic-composer.mjs";
import {catalogArmorMigration} from "./equipment-migration.mjs";
import {tradeSeal} from "./equipment-workflow.mjs";
import {ATTRIBUTES, KNOWLEDGES, PRACTICES, SKILLS, lifeMax, maxPP,maxCourage, monsterCap} from "./rules.mjs";
import {G1_CATALOG} from "./catalog.mjs";
import {bardEffectItem,internalBardEffect,splitBardSkills} from "./bard.mjs";
import {RACES, withRacialOrigin, usesRacialRules, legacyPureElementUpdate} from "./races.mjs";
import {normalizeProjectileMix,projectileCount,projectileTypes} from "./projectile-ammo.mjs";

export const actorKinds = {
  character: "Aprendiz / personagem",
  humanoid: "Humanoide / NPC",
  monsterHumanoid: "Humanoide Monstro",
  animal: "Criatura comum / animal",
  creature: "Criatura / Monstro",
};
export const itemKinds = {
  ammunition:'Munição',container:'Aljava ou estojo',instrument:'Instrumento',kit:'Kit',adventurer:'Equipamento de aventureiro',
  weapon: "Arma", firearm: "Arma de fogo", armor: "Armadura", shield: "Escudo", focus: "Foco",
  tool: "Ferramenta", resource: "Recurso de troca", consumable: "Consumível", misc: "Outro",
};
const resources = {ervas: "Ervas", espolios: "Espólios", couro: "Couro", comida: "Comida", minerios: "Minérios"};
const weights = {muito_leve: .0125, leve: .125, medio: .5, alto: 1, extremo: 2};
const categories = {muito_leve: "muito-leve", leve: "leve", medio: "medio", alto: "pesado", extremo: "muito-pesado"};
const webItemTypes = {arma: "weapon", armadura: "armor", escudo: "shield", foco: "focus", ferramenta: "tool", outro: "misc"};
const encounterTypes = {criatura: "animal", monstro: "creature", humanoide: "humanoid", humanoideMonstro: "monsterHumanoid", "humanoide-monstro": "monsterHumanoid", humanoide_monstro: "monsterHumanoid"};
const supportedSkills = new Set([...SKILLS.map(skill => skill.id),"manejo-duplo"]);
const text = (value, limit = 160) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const number = (value, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const integer = (value, min, max) => Math.floor(number(value, min, max));
const grades = (definitions, source) => Object.fromEntries(
  definitions.map(([id]) => [id, integer(source?.[id], 0, 6)]),
);

function normalizedManaSpent(raw) {
  if(Number.isSafeInteger(raw.manaSpent)&&raw.manaSpent>=0)return raw.manaSpent;
  const {primordialMana,primordialManaCapacity}=raw;
  return Number.isSafeInteger(primordialMana)&&primordialMana>=0&&
    Number.isSafeInteger(primordialManaCapacity)&&primordialManaCapacity>=0?
    Math.max(0,primordialManaCapacity-primordialMana):0;
}

export function actorData(type, raw = {}, quick = false) {
  if (!Object.hasOwn(actorKinds, type)) throw new Error("Escolha um tipo de ficha válido.");
  const animal = type === "animal";
  const monster = type === "creature";
  const ids=animal||monster||!Array.isArray(raw.skills)?[]:
    [...new Set(raw.skills.filter(id=>typeof id==='string'&&id.length<=100).slice(0,500))];
  const {skills,historical}=splitBardSkills(ids);
  let system = {
    creationBudget:15,
    level: integer(raw.level, 1, 20),
    threatGrade: integer(raw.threatGrade, 1, 6),
    xp: integer(raw.xp, 0, 10000000),
    concept: text(raw.concept),
    origin: text(raw.origin) || (animal || monster ? "Criatura" : ""),
    race:"",
    perseverancaUsed:raw.perseverancaUsed===true,
    runeShieldFreeUsed:raw.runeShieldFreeUsed===true,
    spiritualSpheres:{count:integer(raw.spiritualSpheres?.count,0,5),createdThisRound:integer(raw.spiritualSpheres?.createdThisRound,0,5),round:""},
    virtue: text(raw.virtue),
    personality: text(raw.personality),
    notes: text(raw.notes, 5000),
    abilities: text(raw.abilities, 4000),
    leader: raw.leader === true,
    animalRules: animal,
    monsterRules: monster,
    monsterHumanoidRules: type === "monsterHumanoid",
    attributes: grades(ATTRIBUTES, raw.attributes),
    knowledges: animal || monster ? {} : grades(KNOWLEDGES, raw.knowledges),
    practices: animal || monster ? {} : grades(PRACTICES, raw.practices),
    ...(monster?{monsterD20:Object.fromEntries(ATTRIBUTES.map(([key])=>[key,integer((raw.monsterD20??raw.d20Conversions)?.[key],0,3)]))}:{}),
    skills,
    tempEffects:normalizeTempEffects(type==="character"?raw.tempEffects:null),
    memorizedElements:Array.isArray(raw.memorizedElements)?
      [...new Set(raw.memorizedElements.filter(id=>typeof id==="string"&&id.length<=100))].slice(0,20):
      raw.memorizedElements===null?null:[],
    manaSpent:normalizedManaSpent(raw),
    courage: type==="character"?integer(raw.courage ?? 10, 0, maxCourage(integer(raw.level,1,20))):0,
    pavorLocal: integer(raw.pavorLocal, 0, monsterCap(raw.threatGrade)),
  };
  if (quick && type === "humanoid") {
    system.attributes.forca = 1;
    system.practices.armas_conjuracao = 1;
  }
  if(usesRacialRules(system)&&raw.race!==""){
    const race=Object.hasOwn(RACES,raw.race)?raw.race:"humano";
    const recorded=Array.isArray(raw.racialInitialAttributes)?raw.racialInitialAttributes:[];
    system=withRacialOrigin({...system,race,runeElements:Array.isArray(raw.runeElements)?raw.runeElements.slice(0,2).map(value=>text(value,20)):[],racialInitialAttributes:recorded},{...raw,race});
  }
  if(monster)for(const [key] of ATTRIBUTES)system.monsterD20[key]=Math.min(system.monsterD20[key],Math.max(0,system.attributes[key]-3));
  const historicalElement=legacyPureElementUpdate({...system,pureElement:raw.pureElement});
  if(historicalElement["system.notes"]!==undefined){
    system.notes=historicalElement["system.notes"];
    system.pureElement="";
  }
  system.pp = integer(raw.pp, 0, maxPP(system.level));
  const companion=raw.smallCompanion??raw.companion;
  if(companion)system.companion={name:text(companion.name,70),species:companion.species==="serpente"?"serpente":"outro",present:companion.present===true};
  system.life = {value: integer(raw.life ?? lifeMax(system), 0, lifeMax(system))};
  return {name: text(raw.name) || (quick && type === "humanoid" ? "Humano comum" : actorKinds[type]), type, system,
    ...(historical.length?{flags:{"codex-rpg-foundry":{bardLegacy:{ids:historical}}}}:{})};
}

export function equipmentData(kind, name, catalogIndex = "") {
  if (catalogIndex !== "") {
    const index = Number(catalogIndex);
    const row = Number.isInteger(index) && index >= 0 ? G1_CATALOG[index] : undefined;
    if (!row) throw new Error("Escolha um item do catálogo válido.");
    const {name: catalogName, ...system} = structuredClone(row);
    return {name: text(name) || catalogName, type: "equipment", system};
  }
  if (!Object.hasOwn(itemKinds, kind)) throw new Error("Escolha um tipo de item válido.");
  return {name: text(name) || itemKinds[kind], type: "equipment", system: {kind}};
}

function webItem(raw) {
  const catalog=G1_CATALOG.find(row=>row.name===raw.catalogId);
  const ammoFamily=catalog?.ammoFamily??(projectileTypes(raw.ammoFamily).length?raw.ammoFamily:"");
  const ammoRole=catalog?.ammoRole??(["supply","container"].includes(raw.ammoRole)?raw.ammoRole:"");
  const ammoMix=ammoFamily?normalizeProjectileMix(raw.ammoMix,ammoFamily):null;
  const savedMix=raw.ammoMix&&typeof raw.ammoMix==="object"?Object.values(raw.ammoMix).reduce((n,qty)=>n+integer(qty,0,1000),0):null;
  const ammoTotal=ammoMix?projectileCount(ammoMix):savedMix??raw.ammoRemaining;
  const projectileKind={supply:"ammunition",container:"container"}[ammoRole];
  const kind = catalog?.kind ?? projectileKind ?? (raw.firearm && raw.type === "arma" ? "firearm"
    : Object.hasOwn(webItemTypes, raw.type) ? webItemTypes[raw.type] : "misc");
  const max = integer(raw.max, 0, 999);
  const durabilityMax = integer(raw.durabilityMax, 0, 999);
  const properties = Array.isArray(raw.properties) ? raw.properties.map(value => text(value)).filter(Boolean).slice(0, 24) : [];
  const className = Object.hasOwn(categories, raw.weight) ? categories[raw.weight] : "leve";
  const category = Object.hasOwn(categories, raw.category) ? categories[raw.category] : raw.category;
  const focusMax = focusCapacity({category,weight:raw.weight});
  const resistance = ["elementalResistance", "secondResistance", "specificImmunity"]
    .map(field => text(raw[field])).filter(Boolean);
  const item = {
    name: text(raw.name) || itemKinds[kind],
    type: "equipment",
    flags:{'codex-rpg-foundry':{webOriginal:structuredClone(raw)}},
    system: {
      catalogId:text(raw.catalogId),packSize:integer(raw.packSize,0,100000),storageCapacity:integer(raw.storageCapacity,0,100000),
      ammo:{value:integer(ammoTotal,0,100000),max:integer(Math.max(raw.packSize||0,raw.storageCapacity||0,ammoTotal??0),0,100000),reload:0,cartucho:''},
      load:Number.isFinite(raw.load)?number(raw.load,0,100):catalog?.load??null,hands:integer(raw.hands??catalog?.hands??0,0,2),
      position:raw.position==="quick"?"quick":"",ammoRole,ammoFamily,ammoMix,
      ammoTypes:projectileTypes(ammoFamily),ammoLotWeight:catalog?.ammoLotWeight??null,
      elementalStone:kind==="focus"&&raw.elementalStone===true,soulStone:kind==="focus"&&raw.soulStone===true,associatedEquipment:text(raw.focusSupportId||raw.associatedEquipment),embeddedWeapon:text(raw.embeddedWeapon),
      kind, grade: integer(raw.grade, 1, 7), quantity: integer(raw.qty, 1, 99),
      weight: (Object.hasOwn(weights, raw.weight) ? weights[raw.weight] : weights.leve) * (properties.includes("Muito Leve") ? .5 : 1),
      category: Object.values(categories).includes(category) ? category : className,
      die: [6, 10, 12].includes(Number(raw.die)) ? Number(raw.die) : 0,
      focusCharges:kind==='focus'?integer(raw.focusCharges??focusMax,0,focusMax):null,
      equipped: raw.equipped === true, range: integer(raw.range, 0, 1000),
      priceVT: integer(raw.priceVT, 0, 10000), properties, element: text(raw.element, 40),
      integrity: {value: integer(raw.hp ?? max, 0, max), max},
      durability: {value: integer(raw.durability, 0, durabilityMax), max: durabilityMax},
      description: resistance.length ? "Proteção registrada no site: " + resistance.join(" · ") : "",
    },
  };
  item.system.integrity = catalogArmorMigration(item) ?? item.system.integrity;
  return item;
}

function encounterItem(raw) {
  return {
    name: text(raw.name) || "Equipamento do conflito", type: "equipment",
    system: {kind: "misc", weight: number(raw.weight, 0, 100), quantity: integer(raw.qty, 1, 99)},
  };
}

function tradeItems(raw) {
  const items=Object.entries(resources).flatMap(([key, name]) => {
    const quantity = integer((raw?.resources??raw)?.[key], 0, 100000);
    return quantity ? [{name, type: "equipment", system: {kind: "resource", weight: .0125, quantity, priceVT: 1}}] : [];
  });
  if(Number.isSafeInteger(raw?.seal)&&raw.seal>=0)items.push(tradeSeal(raw.seal));
  return items;
}

function validEntries(entries, maximum) {
  return Array.isArray(entries) ? entries.filter(row => row && typeof row === "object").slice(0, maximum) : [];
}

export function importSiteData(payload, characterType = "character") {
  if (payload?.schema === "codex-conflito-v1") {
    const roster = validEntries(payload.roster, 100);
    if (!roster.length) throw new Error("O arquivo não tem fichas de conflito.");
    return roster.map(row => {
      if (!Object.hasOwn(encounterTypes, row.kind)) throw new Error("O conflito contém um tipo de ficha desconhecido.");
      return {...actorData(encounterTypes[row.kind], {...row,memorizedElements:row.memorizedElements??null}), items: validEntries(row.items, 70).map(encounterItem)};
    });
  }

  const raw = payload?.character ?? payload;
  if (raw?.schema !== "codex-html-playtest-v1") {
    throw new Error("Use um JSON exportado pelo Criador de Fichas ou pelo Criar Conflito.");
  }
  if (!raw || typeof raw !== "object" || !["character", "humanoid"].includes(characterType)) {
    throw new Error("Escolha Personagem ou Humanoide para importar a ficha do Criador.");
  }
  const xp = integer(raw.xpEarned ?? raw.xp, 0, 1000000) + integer(raw.legacyXPRefund, 0, 1000000);
  const actor = actorData(characterType, {...raw,memorizedElements:raw.memorizedElements??null,race:Object.hasOwn(RACES,raw.race)?raw.race:"",xp});
  const unknown = Array.isArray(raw.skills)
    ? raw.skills.filter(id => typeof id === "string" && !supportedSkills.has(id) && !internalBardEffect(id)) : [];
  if (unknown.length) {
    actor.system.notes = [actor.system.notes, "Perícias do site sem equivalente automatizado: " + unknown.join(", ")]
      .filter(Boolean).join("\n").slice(0, 5000);
  }
  const items=validEntries(raw.items,100);
  const historicalItems=items.filter(bardEffectItem);
  const codexFlags={...actor.flags?.["codex-rpg-foundry"],imported:true,sourceTrade:structuredClone(raw.trade??{})};
  if(historicalItems.length)codexFlags.bardLegacy={...codexFlags.bardLegacy,items:structuredClone(historicalItems)};
  return [{...actor,flags:{"codex-rpg-foundry":codexFlags},
    items:[...items.filter(item=>!bardEffectItem(item)).map(webItem),...tradeItems(raw.trade)]}];
}
