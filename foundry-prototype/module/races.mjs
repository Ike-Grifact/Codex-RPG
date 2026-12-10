import {internalBardEffect} from "./bard.mjs";

// Tabelas acumuladas de G0 a G6 do Criador oficial, revisão 10ffc911.
export const XP_ATTRIBUTE = [0,1,3,6,9,18,32];
export const XP_TRAINING = [0,2,4,8,16,32,64];
// Escala extraordinária do Criar Conflito e do Livro do Narrador.
export const XP_MONSTER = Object.freeze([0,2,8,20,38,66,102]);
const discountedAttribute = [0,0,2,4,7,12,24];
const increasedTraining = [0,3,6,12,24,48,96];

export const RACES = {
  humano: {name:"Humano", description:"Perseverança Humana e Fuzileiro gratuitos. A Perícia em Armas de Fogo é adquirida separadamente.", favored:[], increased:[]},
  lucker_sangue: {name:"Lucker de Sangue", description:"Transfusão Sanguinária gratuita e exclusiva. Elemento Sangue segue a compra normal.", favored:["vigor","agilidade"], increased:["attribute:influencia","practice:apresentacao"]},
  lucker_puro: {name:"Lucker Puro", description:"Domínio Psíquico gratuito e longevidade racial. Perícias comuns seguem a compra normal.", favored:["inteligencia","destreza"], increased:["attribute:forca","practice:atletismo"]},
  runa_espinhos: {name:"Runa Espinhos", description:"Explosão Rúnica gratuita. Escolha a essência corporal entre Ar, Água, Terra e Fogo. Pode equipar escudo físico.", favored:["vigor","forca"], increased:["attribute:agilidade","attribute:destreza"]},
  arcano_humano: {name:"Humano Arcano", heritage:"Aço Arcano", lineage:"humano_arcano", racial:"humano", evolution:"lucker_puro"},
  arcano_lucker: {name:"Humano Arcano", heritage:"Essência Primordial", lineage:"humano_arcano", racial:"lucker_puro", evolution:"humano"},
  hibrido_humano: {name:"Humano Híbrido", heritage:"Aço Carmesim", lineage:"humano_hibrido", racial:"humano", evolution:"lucker_sangue"},
  hibrido_sangue: {name:"Humano Híbrido", heritage:"Essência Sanguinária", lineage:"humano_hibrido", racial:"lucker_sangue", evolution:"humano"}
};
export const raceGroups = [
  ["humano","Humano"],["humano_arcano","Humano Arcano"],["humano_hibrido","Humano Híbrido"],
  ["lucker_puro","Lucker Puro"],["lucker_sangue","Lucker de Sangue"],["runa_espinhos","Runa Espinhos"]
];
export const RUNE_ELEMENTS = [["vento","Ar"],["agua","Água"],["terra","Terra"],["fogo","Fogo"]];
const hasElement = (list, id) => list.some(([key]) => key === id);
const raceMeta = id => Object.hasOwn(RACES,id) ? RACES[id] : null;

export const raceGroup = id => raceMeta(id)?.lineage ?? (raceMeta(id) ? id : "");
export function raceName(id) {
  const race = raceMeta(id);
  return race?.heritage ? race.name+" · "+race.heritage : race?.name;
}

export function raceHeritageRows(group) {
  return Object.entries(RACES).filter(([,race])=>Boolean(race.lineage)&&race.lineage===group).map(([id,race])=>({id,...race}));
}

export const usesRacialRules = system => !system.monsterRules && !system.animalRules;
export function racialOrigin(system) {
  const race = usesRacialRules(system) ? raceMeta(system.race) : null;
  return race ? race.racial ?? system.race : "";
}

export function costOrigin(system) {
  if (!usesRacialRules(system) || system.monsterHumanoidRules) return "";
  const race = raceMeta(system.race);
  return race ? race.evolution ?? system.race : "";
}

export const racialGradeFloor = (system, group, key) => Number(group==="attribute"&&Boolean(system.racialInitialAttributes?.includes(key)));

export function racialBand(system, group, key) {
  const origin = raceMeta(costOrigin(system));
  if (group==="attribute"&&origin?.favored.includes(key)) return "discount";
  return origin?.increased.includes(group+":"+key) ? "elevated" : "normal";
}

export function gradeXPTable(system, group, key) {
  const attribute = group === "attribute";
  if (system.monsterHumanoidRules || (attribute && system.monsterRules)) return XP_MONSTER;
  const band = racialBand(system,group,key);
  if (band === "discount") return discountedAttribute;
  if (band === "elevated") return attribute ? XP_TRAINING : increasedTraining;
  return attribute ? XP_ATTRIBUTE : XP_TRAINING;
}

export function racialChoicesComplete(system) {
  return !isRuna(system) || hasElement(RUNE_ELEMENTS,system.runeElements?.[0]);
}

export function legacyPureElementUpdate(system){
  if(racialOrigin(system)!=="lucker_puro"||!system.pureElement)return {};
  const name=({sangue:"Sangue",trevas:"Trevas",veneno:"Veneno",vento:"Ar",agua:"Água",fogo:"Fogo",terra:"Terra",sagrado:"Sagrado"})[system.pureElement];
  if(typeof name!=="string")return {};
  const line="Escolha elemental antiga do Lucker Puro: "+name+".";
  const notes=system.notes??"";
  return {"system.pureElement":"","system.notes":notes.split("\n").includes(line)?notes:[notes,line].filter(Boolean).join("\n")};
}

const exclusiveOrigins = {"maestria-armas-fogo":"humano","transfusao-sanguinaria":"lucker_sangue","dominio-psiquico":"lucker_puro","explosao-runica":"runa_espinhos"};
export function racialGrants(system) {
  const origin = racialOrigin(system);
  return Object.entries(exclusiveOrigins).filter(([,race])=>race===origin).map(([id])=>id);
}
export const canUseRacialSkill = (system,id) => !Object.hasOwn(exclusiveOrigins,id) || racialOrigin(system) === exclusiveOrigins[id];
export const allOwnedSkills = system => [...new Set([...(system.skills ?? []), ...racialGrants(system)])]
 .filter(id=>!internalBardEffect(id)&&canUseRacialSkill(system,id));
export const hasSkill = (system, id) => !internalBardEffect(id) && canUseRacialSkill(system,id) && Boolean(system.skills?.includes(id) ||
  (id === "maestria-manejo-duplo" && system.skills?.includes("manejo-duplo")) || racialGrants(system).includes(id));
export const isRuna = system => racialOrigin(system) === "runa_espinhos";
export const skillNameFor = (_system,skill) => skill.name;

export function withRacialOrigin(system, {race,runeElements} = {}) {
  if (!usesRacialRules(system) || !raceMeta(race)) throw Error("Origem inválida para esta ficha.");
  const next = {...system,race,attributes:{...system.attributes},
    pureElement:race===system.race?system.pureElement??"":"",
    runeElements:race === "runa_espinhos" && Array.isArray(runeElements) ?
      [hasElement(RUNE_ELEMENTS,runeElements[0]) ? runeElements[0] : "",
        ...((system.race===race ? system.runeElements : []) ?? []).slice(1)] : []};
  const favored = raceMeta(costOrigin(next))?.favored ?? [];
  next.racialInitialAttributes=(system.racialInitialAttributes??[]).filter(key=>favored.includes(key));
  return next;
}
