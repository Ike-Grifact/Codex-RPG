import {ambidexterityPlan,martialPlan} from "./martial-plan.mjs";

export function combinedAction(actor,{options,primary,magic,selection,diceCount=0,spent=0}){
 const otherId=options.pairedItemId;
 if(!otherId)return null;
 const second=actor.items.get(otherId);
 const shield=second?.system.kind==="shield";
 const candidate=second?.system.kind==="weapon"?martialPlan(actor,second):null;
 const otherReady=Boolean(second?.system.equipped&&(shield||candidate?.trained&&!candidate.declaration.projectileFamily));
 const focusIds=magic?.focusRows.map(row=>row.id)??[];
 const first=magic?{type:"spell",itemId:focusIds[0],ready:Boolean(focusIds.length<=1),turns:magic.turns}:
  {type:"attack",itemId:primary?.id,ready:options.actionType==="attack"&&primary?.system.kind!=="firearm"&&!martialPlan(actor,primary).declaration.projectileFamily};
 const plan=ambidexterityPlan(actor,{techniques:[first,{type:shield?"shield":"attack",itemId:otherId,ready:otherReady}],
  sources:[selection.base,selection.second??selection.attribute,selection.complement].filter(Boolean),diceCount,spent});
 if(magic&&focusIds.length>1)plan.errors.push("Ambidestria com mais de um foco exige resolução na mesa.");
 return {...plan,name:second?.name??"Equipamento indisponível"};
}
