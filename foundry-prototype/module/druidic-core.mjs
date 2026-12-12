export const DRUID_FORMS=Object.freeze({pequena:{count:0,bonus:0,mana:1,courage:0,charges:0},media:{count:1,bonus:2,mana:1,courage:1,charges:0},grande:{count:2,bonus:3,mana:1,courage:1,charges:3},gigante:{count:2,bonus:4,mana:2,courage:1,charges:3}});
export const isGiant=s=>s?.transformation?.kind==="animal"&&s.transformation.size==="gigante"&&s.transformation.version===2;
export const druidBonus=(s,key)=>s?.transformation?.kind==="animal"&&s.transformation.version===2&&s.transformation.attributes?.includes(key)?DRUID_FORMS[s.transformation.size]?.bonus??0:0;
export function druidDice(grade){const d=[[4],[6],[6,6],[6,6,6],[6,6,10],[6,10,10],[10,10,10],[10,10,12],[10,12,12],[12,12,12],[12,12,12]];return [...d[Math.max(0,Math.min(10,grade))]];}
export const druidReverts=(s,{e=0,p=0,damage=0}={})=>s?.transformation?.kind==="animal"&&(s.transformation.size==="pequena"&&damage>0||s.transformation.size==="media"&&p>e||["grande","gigante"].includes(s.transformation.size)&&p>0);
export const druidActivityBonus=(s,activity)=>Number(s?.transformation?.kind==="animal"&&(s.transformation.size==="pequena"&&activity==="furtividade"||s.transformation.size==="media"&&activity==="atletismo"));

// Peso tático da forma, sem armadura ou Integridade. Gigante usa Pesado na matriz de três categorias.
export const DRUID_WEIGHTS=Object.freeze({pequena:"leve",media:"medio",grande:"pesado",gigante:"pesado"});
export const druidWeight=s=>s?.transformation?.kind==="animal"?DRUID_WEIGHTS[s.transformation.size]??null:null;
export const druidWeightLabel=s=>({leve:"Leve",medio:"Médio",pesado:"Pesado"})[druidWeight(s)]??"";
