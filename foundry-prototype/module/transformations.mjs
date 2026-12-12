import {ATTRIBUTES,lifeMax} from "./rules.mjs";
import {manaState,focusManaState,focusMatchesElement} from "./magic-composer.mjs";
import {DRUID_FORMS} from "./druidic-core.mjs";
export function druidicOptions(system){
 if(!system.skills?.includes("pericia-druidica")||!system.skills?.includes("criar-item-foco-magia")||!system.skills?.includes("terra"))return [];
 return ["pequena","media","grande",...(system.skills.includes("maestria-druidica")&&system.attributes?.inteligencia>=6&&system.knowledges?.astronomia>=2?["gigante"]:[])];
}
export function animalTransformationPlan(system,{size,attributes,focusId},available=system.courage,actor){
 const f=DRUID_FORMS[size];
 if(!druidicOptions(system).includes(size))throw Error("Forma Druídica não habilitada.");
 if(!Array.isArray(attributes)||attributes.length!==f.count||new Set(attributes).size!==f.count||attributes.some(k=>!ATTRIBUTES.some(([id])=>id===k)))throw Error("Escolha "+f.count+" Atributos distintos.");
 if(system.transformation?.kind)throw Error("Reverta a forma atual primeiro.");
 if((system.life?.value??0)<=0)throw Error("Personagem sem Vida.");
 if(available<f.courage)throw Error("Coragem insuficiente.");
 const mana=manaState(system);if(mana.available<f.mana)throw Error("Mana Primordial insuficiente.");
 const focus=f.charges?actor?.items?.get(focusId):null;
 if(f.charges&&(!focusMatchesElement(focus,"terra")||focusManaState(actor,focus).max!==3||focusManaState(actor,focus).available<3))throw Error("Exige foco Grande de Terra com três cargas livres.");
 const state={kind:"animal",version:2,size,attributes:[...attributes],lifeAtStart:system.life.value};
 const extra=lifeMax({...system,transformation:state})-lifeMax(system);
 state.lifeBonus=extra;
 const record={id:"druidic-form",skill:"pericia-druidica",name:"Forma Druídica — "+size,state:"active",elements:[],componentIds:[],primordial:f.mana,foci:[],effects:"Elevação temporária de "+f.bonus+"G em "+attributes.join(", "),integrity:null,integrityMax:null};
 const changes={"system.transformation":state,"system.life.value":system.life.value+extra,"system.manaSpent":Math.max(system.manaSpent??0,mana.held)+f.mana,"system.concentrations":[...(system.concentrations??[]),record]};
 if(focus)changes.items=[...actor.items.values()].map(item=>{const data=item.toObject();if(item.id===focus.id)data.system.focusCharges=focusManaState(actor,focus).available-f.charges;return data;});
 return {courage:f.courage,state,changes};
}
export function revertDruidic(system,life=system.life?.value??0,records=system.concentrations??[]){
 const f=system.transformation;
 if(f?.kind!=="animal")return {};
 const base=lifeMax({...system,transformation:{}});
 const bonus=f.version===2?Math.max(0,Number(f.lifeBonus)||0):0;
 return {"system.transformation":{},"system.life.value":Math.max(0,Math.min(base,life-bonus)),"system.concentrations":records.filter(r=>r.id!=="druidic-form")};
}
export function elementalDuration(e,p){
 if(![e,p].every(n=>Number.isFinite(n)&&n>=0))throw Error('Informe símbolos válidos.');
 return {duration:e-p,sustained:e-p>0};
}
export function elementalDamage({element,attackElement,immune=false,resistant=false,e,p}){
 if(![e,p].every(n=>Number.isFinite(n)&&n>=0))throw Error('Informe símbolos válidos.');
 if(element!==attackElement)return e+Math.floor(p/2);
 return immune?0:resistant?e/2:e+Math.floor(p/2);
}
