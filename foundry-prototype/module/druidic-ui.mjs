import {ATTRIBUTES} from "./rules.mjs";
import {DRUID_FORMS,DRUID_WEIGHTS} from "./druidic-core.mjs";
import {druidicOptions,animalTransformationPlan} from "./transformations.mjs";
import {focusManaState,focusMatchesElement,manaState} from "./magic-composer.mjs";
import {escapeHTML} from "./roll-engine.mjs";

const LABELS={pequena:"Pequena",media:"Média",grande:"Grande",gigante:"Gigante"};
const WEIGHTS={leve:"Leve",medio:"Médio",pesado:"Pesado"};
export function druidicDialogView(actor,available=actor.system.courage){
 const system=actor.system;
 return {forms:druidicOptions(system).map(id=>({id,label:LABELS[id],weight:WEIGHTS[DRUID_WEIGHTS[id]],...DRUID_FORMS[id]})),
  attributes:ATTRIBUTES.map(([id,label])=>({id,label,grade:system.attributes?.[id]??0})),
  mana:manaState(system).available,courage:available,
  foci:[...actor.items.values()].filter(x=>focusMatchesElement(x,"terra")&&focusManaState(actor,x).max===3).map(x=>({id:x.id,name:x.name,available:focusManaState(actor,x).available}))};
}
export function druidicSelection(size,first="",second="",focusId=""){
 const f=DRUID_FORMS[size];
 if(!f)throw Error("Forma inválida.");
 const attributes=[first,second].slice(0,f.count);
 if(attributes.some(id=>!ATTRIBUTES.some(([k])=>k===id))||new Set(attributes).size!==f.count)throw Error("Escolha "+f.count+" Atributo(s) distinto(s).");
 return {size,attributes,focusId:f.charges?focusId:""};
}
export function druidicDialogMarkup(view){
 const options='<option value="">Escolha um Atributo</option>'+view.attributes.map(a=>'<option value="'+escapeHTML(a.id)+'">'+escapeHTML(a.label)+' · G'+a.grade+'</option>').join("");
 const choices=view.forms.map((f,i)=>'<label class="codex-druid-form-card"><input type="radio" name="size" value="'+f.id+'" '+(!i?'checked':'')+'><span><strong>'+f.label+'</strong><small>'+f.weight+' · '+(f.count?f.count+' × +'+f.bonus+'G':'Sem elevação')+'</small><small>'+f.mana+' Mana'+(f.courage?' + '+f.courage+' Coragem':'')+(f.charges?' + '+f.charges+' Terra':'')+'</small></span></label>').join("");
 return '<div class="codex-druid-dialog"><div class="codex-druid-reserves"><span>Mana disponível <b>'+view.mana+'</b></span><span>Coragem disponível <b>'+view.courage+'</b></span></div><h3>Escolha a forma</h3><div class="codex-druid-form-grid">'+choices+'</div><div data-druid-summary class="codex-druid-summary" aria-live="polite"></div><section data-druid-attributes hidden><h3 data-druid-attribute-title>Atributos</h3><div class="codex-druid-attribute-grid"><label>Primeiro Atributo<select name="attribute1" disabled>'+options+'</select></label><label data-druid-second hidden>Segundo Atributo<select name="attribute2" disabled>'+options+'</select></label></div></section><section data-druid-focus hidden><h3>Foco Grande de Terra</h3><label>Fonte elemental<select name="focusId" disabled><option value="">Escolha um foco</option>'+view.foci.map(f=>'<option value="'+escapeHTML(f.id)+'" '+(f.available<3?'disabled':'')+'>'+escapeHTML(f.name)+' · '+f.available+'/3 cargas</option>').join("")+'</select></label></section><p class="codex-druid-status" data-druid-status role="status" aria-live="polite"></p></div>';
}
const value=(root,name)=>root.querySelector('[name="'+name+'"]:checked')?.value??root.querySelector('select[name="'+name+'"]')?.value??"";
export function bindDruidicDialog(root,actor,available,confirmButton){
 const summary=root.querySelector("[data-druid-summary]"),attributeSection=root.querySelector("[data-druid-attributes]"),secondRow=root.querySelector("[data-druid-second]"),focusSection=root.querySelector("[data-druid-focus]"),status=root.querySelector("[data-druid-status]");
 const first=root.querySelector('[name="attribute1"]'),second=root.querySelector('[name="attribute2"]'),focus=root.querySelector('[name="focusId"]');
 function sync(){
  const size=value(root,"size"),f=DRUID_FORMS[size];if(!f)return;
  attributeSection.hidden=!f.count;first.disabled=!f.count;
  secondRow.hidden=f.count!==2;second.disabled=f.count!==2;
  focusSection.hidden=!f.charges;focus.disabled=!f.charges;
  if(!f.count)first.value="";if(f.count!==2)second.value="";if(!f.charges)focus.value="";
  if(first.value&&first.value===second.value)second.value="";
  for(const option of second.options)option.disabled=!!first.value&&option.value===first.value;
  root.querySelector("[data-druid-attribute-title]").textContent=f.count===1?"Escolha 1 Atributo · +"+f.bonus+"G":"Escolha "+f.count+" Atributos · +"+f.bonus+"G cada";
  summary.textContent=LABELS[size]+" · Peso "+WEIGHTS[DRUID_WEIGHTS[size]]+" · "+f.mana+" Mana comprometida"+(f.courage?" · "+f.courage+" Coragem":"")+(f.charges?" · "+f.charges+" cargas de Terra":"");
  try{const chosen=druidicSelection(size,first.value,second.value,focus.value);animalTransformationPlan(actor.system,chosen,available,actor);status.textContent="Forma disponível para transformação.";status.dataset.valid="true";if(confirmButton)confirmButton.disabled=false;}
  catch(error){status.textContent=error.message;status.dataset.valid="false";if(confirmButton)confirmButton.disabled=true;}
 }
 root.addEventListener("change",sync);sync();return sync;
}
export async function promptDruidicForm(actor,available){
 const view=druidicDialogView(actor,available);if(!view.forms.length)return null;
 return foundry.applications.api.DialogV2.prompt({
  window:{title:"Transformação Druídica · Terra"},content:druidicDialogMarkup(view),
  render:(_event,dialog)=>{const root=dialog.element?.querySelector(".codex-druid-dialog");if(!root)return;const form=root.closest("form")??dialog.element;bindDruidicDialog(root,actor,available,form.querySelector('button[data-action="ok"],button[type="submit"]'));},
  ok:{label:"Transformar",callback:(_event,button)=>{const root=button.form.querySelector(".codex-druid-dialog");try{const chosen=druidicSelection(value(root,"size"),value(root,"attribute1"),value(root,"attribute2"),value(root,"focusId"));animalTransformationPlan(actor.system,chosen,available,actor);return chosen;}catch(error){globalThis.ui?.notifications?.warn(error.message);return null;}}},rejectClose:false
 });
}
