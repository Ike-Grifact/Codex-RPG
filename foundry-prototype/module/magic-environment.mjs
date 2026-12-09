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

export function sceneMagicConditions(scene) {
 const stored = scene?.getFlag?.(namespace,key) ?? {};
 return Object.fromEntries(elements.map(([id])=>[id,environmentModes[stored[id]]??environmentModes.absent]));
}

export async function configureMagicEnvironment(scene) {
 if(!game.user.isGM||!scene)return;
 const stored=scene.getFlag(namespace,key)??{};
 const content=elements.map(([id,label])=>'<div class="form-group"><label for="codex-ambient-'+id+'">'+label+
  '</label><select name="'+id+'" id="codex-ambient-'+id+'">'+Object.entries(environmentModes).map(([value,mode])=>
   '<option value="'+value+'"'+((stored[id]??"absent")===value?' selected':'')+'>'+mode.label+'</option>').join("")+'</select></div>').join("");
 const values=await foundry.applications.api.DialogV2.input({window:{title:"Ambiente elemental da cena"},content,rejectClose:false});
 if(!values||typeof values!=="object")return;
 const settings=Object.fromEntries(elements.map(([id])=>[id,Object.hasOwn(environmentModes,values[id])?values[id]:"absent"]));
 await scene.setFlag(namespace,key,settings);
}
