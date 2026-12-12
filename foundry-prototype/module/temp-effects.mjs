// Painel aprovado em 08/12: somente dados efetivos; aplicação e remoção manuais.
import {druidBonus} from "./druidic-core.mjs";
import {isRuna} from "./races.mjs";
export const TEMP_EFFECTS=Object.freeze([
 ["blessing","Bênção","Atributos +G"],["affliction","Aflição","Atributos −G"],
 ["trauma","Trauma","Práticas −G"],["poison","Veneno","Penalidade de Saúde"],
 ["numb","Entorpecido","Conhecimentos −G"]
]);
const safeCount=value=>Number.isSafeInteger(value)&&value>0?value:0;
export const normalizeTempEffects=value=>Object.fromEntries(TEMP_EFFECTS.map(([id])=>[id,safeCount(value?.[id])]));
export function immuneTempEffect(system,id){return isRuna(system)&&["poison","numb"].includes(id);}
export function activeTempEffect(system,id){
 if(system?.monsterRules||system?.animalRules||system?.monsterHumanoidRules||system?.transformation?.kind==="animal"||immuneTempEffect(system,id))return 0;
 return safeCount(system?.tempEffects?.[id]);
}
export function rollGrade(system,group,key){
 const field={attribute:"attributes",practice:"practices",knowledge:"knowledges"}[group];
 const grade=Number(system?.[field]?.[key]??0);
 if(!Number.isInteger(grade)||grade<0||grade>6)throw Error("Grau inválido.");
 const n=id=>activeTempEffect(system,id);
 const delta=group==="attribute"?n("blessing")-n("affliction"):group==="practice"?-n("trauma"):group==="knowledge"?-n("numb"):0;
 return Math.max(0,Math.min(6,grade+delta))+ (group==="attribute"?druidBonus(system,key):0);
}
export function poisonHealthStage(life,count){
 if(life<=0||count<=0)return 0;
 if(life===2||count>=12)return 3;
 if(count>=life)return 2;
 if(count>=Math.ceil(2*life/3))return 1;
 return 0;
}
export function tempEffectChange(system,id,delta,expected){
 if(!TEMP_EFFECTS.some(([key])=>key===id)||immuneTempEffect(system,id)||system.monsterRules||system.animalRules||system.monsterHumanoidRules||system.transformation?.kind==="animal")throw Error("Efeito indisponível para esta ficha.");
 if(![-1,1].includes(delta)||!Number.isSafeInteger(expected)||expected<0)throw Error("Ajuste de efeito inválido.");
 const current=safeCount(system.tempEffects?.[id]);
 if(expected!==current)throw Error("O efeito mudou; atualize a ficha.");
 const next=Math.max(0,current+delta);
 if(!Number.isSafeInteger(next))throw Error("Intensidade inválida.");
 return {["system.tempEffects."+id]:next};
}
