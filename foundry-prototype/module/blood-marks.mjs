import {hasSkill,racialOrigin} from "./races.mjs";
import {lifeMax} from "./rules.mjs";
import {spendActionResource} from "./combat-resources.mjs";

// Limite técnico de registro igual ao site, não teto normativo.
export const BLOOD_RECORD_LIMIT=1998;
export const bloodCount=s=>Math.max(0,Math.min(BLOOD_RECORD_LIMIT,Number.isSafeInteger(s.bloodMarks)?s.bloodMarks:0));
export const hasBloodTransfusion=s=>racialOrigin(s)==="lucker_sangue"&&hasSkill(s,"transfusao-sanguinaria");
export const hasBloodReserve=s=>hasSkill(s,"sangue")||hasBloodTransfusion(s);
export function bloodView(s,{editable=true,player=true}={}){
 const marks=bloodCount(s),racial=hasBloodTransfusion(s),life=s.life?.value??0;
 const canUse=player&&racial&&marks>=3&&s.courage>=1&&life>0&&life<lifeMax(s);
 return {visible:hasBloodReserve(s),marks,racial,canAdd:editable&&marks<BLOOD_RECORD_LIMIT,canRemove:editable&&marks>0,canTransfuse:editable&&canUse,
  reason:!player?"O Narrador resolve a técnica em fichas de inimigos.":marks<3?"São necessárias 3 marcas de sangue inimigo.":s.courage<1?"Coragem insuficiente.":life<=0?"A ficha deve ter Vida acima de zero.":life>=lifeMax(s)?"Vida já está no máximo.":!editable?"Finalize a ação pendente ou a edição.":"Registrar a Transfusão resolvida com o Narrador."};
}
export function bloodChanges(actor,request,combat){
 const s=actor.system,marks=bloodCount(s);
 if(!hasBloodReserve(s))throw Error("Reserva de Sangue não habilitada.");
 if(request.expected!==marks)throw Error("As marcas mudaram. Confira o contador e tente novamente.");
 if(request.kind==="adjust"){
  if(![-1,1].includes(request.delta)||marks+request.delta<0||marks+request.delta>BLOOD_RECORD_LIMIT)throw Error("Ajuste de marcas inválido.");
  return {"system.bloodMarks":marks+request.delta};
 }
 if(request.kind!=="transfusion")throw Error("Operação de Sangue inválida.");
 if(!hasBloodTransfusion(s))throw Error("Transfusão Sanguinária é exclusiva da origem racial de Sangue.");
 const view=bloodView(s,{player:actor.type==="character"});
 if(!view.canTransfuse)throw Error(view.reason);
 return {...spendActionResource(actor,1,combat),"system.bloodMarks":marks-3,"system.life.value":s.life.value+1};
}
