import {activeElementChoices,elementalMemoryCapacity,focusMatchesElement,focusManaState,manifestationsFor,manaState,planConjuration} from "./conjuration.mjs";
import {sceneMagicConditions} from "./magic-environment.mjs";
import {iconPath} from "./iconography.mjs";
import {hasSkill} from "./races.mjs";
import {canUseTechnique} from "./techniques.mjs";

const iconFor=id=>iconPath("elemento-"+(id==="vento"?"ar":id));
const choices=system=>activeElementChoices(system).map(row=>({...row,icon:iconFor(row.id)}));
export function magicMemory(system){
 const elements=choices(system);
 const protocols=[
  ["encantar-com-elemento","Encantar com Elemento","Declare elemento e equipamento. O Narrador valida alvo, custo e duração."],
  ["hemomancia","Hemomancia","Consulte o requisito do alvo, as marcas e o dano direto à Vida. O Narrador resolve a manobra."],
  ["transfusao-sanguinaria","Transfusão Sanguinária","Técnica racial: 1 Coragem + 3 marcas elegíveis de sangue inimigo recuperam 1 Vida. Resolução manual; use a mesma reserva de Sangue."],
 ].filter(([id])=>hasSkill(system,id==="hemomancia"?"sangue":id))
  .map(([id,label,note])=>({id:id==="hemomancia"?"sangue":id,label,note}));
 return {visible:protocols.length>0||elements.some(row=>row.active),protocols,capacity:elementalMemoryCapacity(system),used:elements.filter(row=>row.active&&!row.base).length,
  active:elements.filter(row=>row.active),choices:elements.filter(row=>row.eligible&&!row.base),mana:manaState(system),hasDomain:elements.some(row=>row.active),
  records:(system.concentrations??[]).filter(record=>record.state!=="rolling")
   .map(record=>({...record,sustained:record.state==="active"}))};
}

export function composerView(actor,options,scene){
 const elements=choices(actor.system).filter(row=>row.active);
 const environment=sceneMagicConditions(scene);
 const plan=planConjuration(actor,{...options,sceneMagicConditions:environment});
 const selected=elements.find(row=>row.id===options.magicElement)??elements[0];
 const relevant=[...new Set([...plan.elements,selected?.id].filter(Boolean))];
 const foci=actor.items.filter(item=>item.system.kind==="focus"&&!item.system.broken&&
  (Object.hasOwn(options.magicFocusUse,item.id)||relevant.some(element=>focusMatchesElement(item,element)))).map(item=>{
   const id=item.id;
   return {id,name:item.name,...focusManaState(actor,item),selected:Object.hasOwn(options.magicFocusUse,id),
    amount:options.magicFocusUse[id],accelerate:options.magicFocusAcceleration[id],equipped:item.system.equipped};
  });
 return {...plan,available:manaState(actor.system),elements:elements.map(row=>({...row,selected:row.id===selected?.id,
   environment:environment[row.id]?.label})),
  catalog:manifestationsFor(selected?.id),selectedLabel:selected?.label,elementId:selected?.id,
  conversions:plan.elements.filter(element=>element!=="psiquico").map(id=>({id,
   label:elements.find(row=>row.id===id)?.label,value:options.magicConversion[id]??0})),
  foci,canShield:canUseTechnique(actor.system,"escudo-arcano"),
  canInvoke:canUseTechnique(actor.system,"invocacao-elemental"),sustaining:options.magicConcentrate,offensive:options.actionType==="spell",
  extra:options.magicConcentrationMana};
}
