import {activeElementChoices,activeElements,elementalMemoryCapacity,magicElementLimit,focusMatchesElement,focusManaState,manifestationsFor,manaState,planConjuration} from "./conjuration.mjs";
import {sceneMagicConditions,environmentView} from "./magic-environment.mjs";
import {dieSvg} from "./dice-icons.mjs";
import {iconPath} from "./iconography.mjs";
import {hasSkill} from "./races.mjs";
import {bloodView} from "./blood-marks.mjs";
import {canUseTechnique} from "./techniques.mjs";

const iconFor=id=>iconPath("elemento-"+(id==="vento"?"ar":id));
const choices=system=>activeElementChoices(system).map(row=>({...row,icon:iconFor(row.id)}));
export function magicMemory(system,{editable=true,options={},scene,actor}={}){
 const elements=choices(system),capacity=elementalMemoryCapacity(system),used=elements.filter(row=>row.active&&!row.base).length;
 const protocols=[
  ["encantar-com-elemento","Encantar com Elemento","Declare elemento e equipamento. O Narrador valida alvo, custo e duração."],
  ["hemomancia","Hemomancia","Benefício passivo: converta Marcas de Sangue em Mana Primordial ou elemental conforme a regra. Conversão elemental ainda manual."],
 ].filter(([id])=>hasSkill(system,id==="hemomancia"?"sangue":id))
  .map(([id,label,note])=>({id:id==="hemomancia"?"sangue":id,label,note}));
 const blood=bloodView(system,{editable,player:!actor||actor.type==="character"});
 return {visible:blood.visible||protocols.length>0||elements.some(row=>row.active),blood,protocols,capacity,used,grade:system.attributes?.inteligencia??0,overCapacity:used>capacity,
  active:elements.filter(row=>row.active).map(row=>({...row,selected:options.mode==="conjuracao"&&options.magicElement===row.id})),
  environment:elements.filter(row=>row.active&&!row.base).map(row=>({...row,...environmentView(scene,row.id,actor)})),
  choices:elements.map(row=>({...row,disabled:row.base||!editable||!elements.some(x=>x.base)||!row.eligible||!row.active&&used>=capacity})),mana:manaState(system),hasDomain:elements.some(row=>row.active),
  records:(system.concentrations??[]).filter(record=>record.state!=="rolling")
   .map(record=>({...record,sustained:record.state==="active",mapMarker:["escudo-arcano","invocacao-elemental"].includes(record.skill)}))};
}

export function magicDraftUses(options,id){
 return options.mode==="conjuracao"&&(options.magicElement===id||options.magicShield&&options.magicShieldElement===id||options.magicInvocation&&options.magicInvocationElement===id||options.magicTransformation&&options.magicTransformationElement===id||options.magicComponents?.some(row=>row.element===id));
}
export function manifestationRows(actor,options,scene,plan,element){
 const allowed=activeElements(actor.system),limit=magicElementLimit(actor.system);
 return manifestationsFor(element).map(row=>{
  const matches=(options.magicComponents??[]).map((component,index)=>({component,index})).filter(x=>x.component.element===element&&x.component.id===row.id);
  const count=matches.length,removeIndex=matches.at(-1)?.index??-1;
  let issue="";
  if(!allowed.some(([id])=>id===element))issue="Elemento não ativo.";
  else if(allowed.length-1>elementalMemoryCapacity(actor.system))issue="Reduza os elementos ativos ao limite.";
  else if(plan.components.reduce((n,c)=>n+c.level,0)+row.level>plan.maxLevel)issue="Limite de nível atingido.";
  else if(new Set([...plan.elements,element]).size>limit)issue="Limite de elementos distintos atingido.";
  else if(element==="psiquico"&&row.id!=="psiquico:0"&&count)issue="Manifestação já escolhida.";
  else if(element==="psiquico"&&planConjuration(actor,{...options,magicComponents:[...(options.magicComponents??[]),{element,id:row.id}],sceneMagicConditions:sceneMagicConditions(scene,actor)}).base>manaState(actor.system).available)issue="Mana Primordial insuficiente.";
  return {...row,count,removeIndex,issue,canAdd:!issue};
 });
}
export function composerView(actor,options,scene){
 const elements=choices(actor.system).filter(row=>row.active);
 const environment=sceneMagicConditions(scene,actor);
 const plan=planConjuration(actor,{...options,sceneMagicConditions:environment});
 const selected=elements.find(row=>row.id===options.magicElement)??elements[0];
 const relevant=[...new Set([...plan.elements,selected?.id].filter(Boolean))];
 const foci=actor.items.filter(item=>item.system.kind==="focus"&&!item.system.broken&&
  (Object.hasOwn(options.magicFocusUse,item.id)||relevant.some(element=>focusMatchesElement(item,element)))).map(item=>{
   const id=item.id;
   const state=focusManaState(actor,item),amount=options.magicFocusUse[id]??-1,accelerate=options.magicFocusAcceleration[id]??0;
    const select=(values,current,label)=>values.map(value=>({value,label:label(value),selected:value===current}));
    return {id,name:item.name,...state,selected:amount>=0,amount,accelerate,equipped:item.system.equipped,
     investmentOptions:select([-1,...Array.from({length:state.available+1},(_,i)=>i)],amount,n=>n<0?"Não usar":n===0?"Só fonte (0 carga)":n+" carga(s) investida(s)"),
     accelerationOptions:select(Array.from({length:Math.max(0,Math.min(amount,state.available))+1},(_,i)=>i),accelerate,String),hasInvestment:amount>0,icon:iconFor(selected?.id)};
  });
 return {...plan,hasArea:plan.components.some(c=>c.area)||plan.shield||plan.transformation&&plan.transformationElement==="sagrado",hasFocusControls:foci.length>0||plan.concentrate||plan.elements.some(e=>e!=="psiquico"),castingDieIcons:plan.castingDice.map(sides=>({sides,icon:dieSvg(sides)})),levelIcon:plan.level>0&&plan.level<=6?iconPath("magia-grau-"+plan.level):null,available:manaState(actor.system),elements:elements.map(row=>({...row,selected:row.id===selected?.id,
   environment:environment[row.id]?.label})),
  catalog:manifestationRows(actor,options,scene,plan,selected?.id),selectedLabel:selected?.label,elementId:selected?.id,
  elementCount:plan.elements.length,elementLimit:magicElementLimit(actor.system),canAccelerate:plan.primordial<plan.primordialLimit,
  conversions:plan.elements.filter(element=>element!=="psiquico").map(id=>({id,
   label:elements.find(row=>row.id===id)?.label,value:options.magicConversion[id]??0})),
  foci,canShield:canUseTechnique(actor.system,"escudo-arcano"),
  canInvoke:canUseTechnique(actor.system,"invocacao-elemental"),sustaining:options.magicConcentrate,offensive:options.actionType==="spell",
  extra:options.magicConcentrationMana};
}
