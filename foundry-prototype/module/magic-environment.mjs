import {ELEMENTS} from "./conjuration.mjs";

const namespace = "codex-rpg-foundry";
const key = "magicEnvironment";
export const environmentModes = {
 absent: {label:"Ausente",present:false,roll:"neutral",time:"neutral"},
 neutral: {label:"Ambiente neutro",present:true,roll:"neutral",time:"neutral"},
 predominance: {label:"Predominância · +1 Antecipar",present:true,roll:"predominance",time:"neutral"},
 primordial: {label:"Primordial · −1 turno",present:true,roll:"neutral",time:"primordial"},
 rarefied: {label:"Rarefação · +1 turno",present:true,roll:"neutral",time:"rarefied"},
 opposition: {label:"Oposição · −1 Antecipar",present:true,roll:"adverse",time:"neutral"},
};

const elements = ELEMENTS.filter(([id])=>id!=="psiquico");

export function sceneMagicConditions(scene,actor) {
 const stored = scene?.getFlag?.(namespace,key) ?? {};
 const personal=actor?.getFlag?.(namespace,"magicContext");
 const overrides=personal?.sceneId===(scene?.id??"")?personal.elements??{}:{};
 return Object.fromEntries(elements.map(([id])=>[id,readEnvironment(overrides[id]??stored[id]??{present:true,roll:"neutral",time:"normal"})]));
}

const fields={present:[["present","Elemento presente"],["absent","Elemento ausente"]],roll:[["neutral","Neutra"],["predominance","Predominância · +1A"],["adverse","Oposição · −1A (teste)"]],time:[["normal","Normal"],["primordial","Elemento Primordial · −1 turno"],["rarefied","Rarefação · +1 turno (teste)"]]};
export function readEnvironment(value){
 const v=typeof value==="string"?environmentModes[value]:value;
 const present=v?.present===true,roll=fields.roll.some(([id])=>id===v?.roll)?v.roll:"neutral",time=fields.time.some(([id])=>id===v?.time)?v.time:"normal";
 return {present,roll,time,label:[present?"Presente":"Ausente",roll==="predominance"?"+1A":roll==="adverse"?"−1A":"",time==="primordial"?"−1 turno":time==="rarefied"?"+1 turno":""].filter(Boolean).join(" · ")};
}
export function environmentView(scene,id,actor){
 const v=sceneMagicConditions(scene,actor)[id]??readEnvironment();
 const options=(key,value)=>fields[key].map(([id,label])=>({id,label,selected:id===value}));
 return {condition:v.label,presenceOptions:options("present",v.present?"present":"absent"),rollOptions:options("roll",v.roll),timeOptions:options("time",v.time)};
}
export function environmentChange(stored,id,field,value){
 if(!elements.some(([key])=>key===id)||!Object.hasOwn(fields,field)||!fields[field].some(([key])=>key===value))throw Error("Condição elemental inválida.");
 const {label,...v}=readEnvironment(stored[id]);
 v[field]=field==="present"?value==="present":value;
 return {...stored,[id]:v};
}
export function actorMagicContextPlan(actor,scene,request){
 const sceneId=scene?.id??"";
 const current=sceneMagicConditions(scene,actor);
 const rows=request.reset===true?Object.fromEntries(elements.map(([id])=>[id,{present:true,roll:"neutral",time:"normal"}])):environmentChange(current,request.element,request.field,request.value);
 const clean=Object.fromEntries(Object.entries(rows).map(([id,{present,roll,time}])=>[id,{present,roll,time}]));
 return {["flags."+namespace+".magicContext"]:{sceneId,elements:clean}};
}
export async function setSceneMagicCondition(scene,id,field,value){
 if(!globalThis.game?.user?.isGM||!scene)return;
 return scene.setFlag(namespace,key,environmentChange(scene.getFlag(namespace,key)??{},id,field,value));
}
export async function resetSceneMagicConditions(scene){
 if(!globalThis.game?.user?.isGM||!scene)return;
 return scene.setFlag(namespace,key,Object.fromEntries(elements.map(([id])=>[id,{present:true,roll:"neutral",time:"normal"}])));
}
export async function configureMagicEnvironment(scene) {
 if(!game.user.isGM||!scene)return;
 const stored=scene.getFlag(namespace,key)??{};
 const content=elements.map(([id,label])=>{const v=environmentView(scene,id);return '<fieldset><legend>'+label+'</legend>'+[ ["present",v.presenceOptions],["roll",v.rollOptions],["time",v.timeOptions] ].map(([field,options])=>'<select name="'+id+'-'+field+'">'+options.map(row=>'<option value="'+row.id+'"'+(row.selected?' selected':'')+'>'+row.label+'</option>').join("")+'</select>').join("")+'</fieldset>';}).join("");
 const values=await foundry.applications.api.DialogV2.input({window:{title:"Ambiente elemental da cena"},content,rejectClose:false});
 if(!values||typeof values!=="object")return;
 let settings=stored;for(const [id] of elements)for(const field of Object.keys(fields))settings=environmentChange(settings,id,field,values[id+"-"+field]);
 await scene.setFlag(namespace,key,settings);
}
