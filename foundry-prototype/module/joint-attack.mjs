import {escapeHTML} from "./roll-engine.mjs";
import {conventionalLifeLoss} from "./attack-impact.mjs";

export function jointPlan(combat, leaderId, allies, targetId, balance) {
  if (!combat?.started) throw Error("Inicie o combate para declarar um golpe conjunto.");
  const roster = combat.combatants;
  const leader = roster.get(leaderId);
  if (!leader?.actor?.system.leader || leader.defeated || leader.actor.type === "character") {
    throw Error("Escolha uma ameaça ativa com Liderança.");
  }
  const unique = new Set(allies.filter(Boolean));
  if (unique.size < 1 || unique.size > 2 || unique.size !== allies.filter(Boolean).length || unique.has(leaderId)) {
    throw Error("Escolha um ou dois aliados diferentes do Líder.");
  }
  const target = roster.get(targetId);
  if (!target?.actor || target.defeated || targetId === leaderId || unique.has(targetId)) throw Error("Escolha um alvo distinto.");
  const participants = [...unique].map(id => roster.get(id));
  if (participants.some(unit => !unit?.actor || unit.defeated)) throw Error("Um aliado está indisponível.");
  const cost = participants.length;
  if (balance < cost) throw Error(`O golpe conjunto exige ${cost}P da reserva pública.`);
  return {leader, participants, target, cost};
}

export async function openJointPlan(combat, currentBalance) {
  if (!game.user.isActiveGM || !combat?.started) return;
  const active = combat.combatants.filter(unit => unit.actor && !unit.defeated);
  const options = list => list.map(unit => `<option value="${unit.id}">${escapeHTML(unit.name)}</option>`).join("");
  const leaders = active.filter(unit => unit.actor.system.leader && unit.actor.type !== "character");
  if (!leaders.length) return ui.notifications.warn("Marque Liderança na ficha da ameaça que comandará.");
  const data = await foundry.applications.api.DialogV2.input({
    window: {title:"Planejar golpe conjunto"},
    content: `<label>Líder <select name="leader">${options(leaders)}</select></label>
      <label>Aliado <select name="ally">${options(active)}</select></label>
      <label>Segundo aliado <select name="second"><option value="">Nenhum</option>${options(active)}</select></label>
      <label>Alvo <select name="target">${options(active)}</select></label>`,
    ok: {label:"Registrar planejamento"}, rejectClose:false,
  });
  if (!data || !game.user.isActiveGM) return;
  const {leader, participants, target, cost} = jointPlan(combat, data.leader, [data.ally,data.second], data.target, currentBalance());
  await ChatMessage.create({content:`<div class="codex-chat-result"><h3>Golpe conjunto · planejamento</h3>
    <p>${[leader,...participants].map(unit=>escapeHTML(unit.name)).join(" + ")} → ${escapeHTML(target.name)}</p>
    <p>Ao validar a declaração, gaste ${cost}P na HUD. Confira as oportunidades, o foco de Provocar e os custos de ativação de cada participante.</p></div>`});
}

/* Assistente de comparação: nenhum Actor, recurso ou registro de rolagem é alterado.
 * Recebe dano convencional já ajustado por críticos/resistências/efeitos, antes
 * da proteção comum. E+T decide o acerto; cada contribuição consome Integridade
 * e converte somente seu próprio excedente. Danos diretos/barreiras são externos. */
export function compareJointContributions({de,integrity,contributions}){
 const natural=n=>Number.isSafeInteger(n)&&n>=0;
 if(!natural(de)||!natural(integrity)||!Array.isArray(contributions)||contributions.length<2||contributions.length>3||
   contributions.some(row=>!natural(row.reached)||!natural(row.damage)))throw Error("Informe DE, Integridade e duas ou três contribuições inteiras não negativas.");
 const reached=contributions.reduce((n,row)=>n+row.reached,0);
 const success=reached>=de;
 let remaining=integrity;
 const impacts=contributions.map(row=>{
  const absorbed=success?Math.min(remaining,row.damage):0;
  remaining-=absorbed;
  const excess=success?row.damage-absorbed:0;
  return {...row,absorbed,excess,life:conventionalLifeLoss(excess),integrityRemaining:remaining};
 });
 return {de,reached,success,integrityBefore:integrity,integrityRemaining:remaining,life:impacts.reduce((n,row)=>n+row.life,0),impacts};
}

export async function openJointComparison(){
 if(!game.user.isActiveGM)return;
 const fields=Array.from({length:3},(_,i)=>'<fieldset><legend>Participante '+(i+1)+(i===2?' (opcional)':'')+'</legend>'+
  '<label>DE alcançável (E + T válidos)<input type="number" min="0" step="1" name="reached'+i+'" '+(i===2?'':'required')+'></label>'+
  '<label>Dano convencional individual<input type="number" min="0" step="1" name="damage'+i+'" '+(i===2?'':'required')+'></label></fieldset>').join("");
 const data=await foundry.applications.api.DialogV2.input({window:{title:"Comparar ação conjunta"},content:
  '<p>Use resultados já rolados, sem aplicar dano individual antecipadamente. Informe dano após críticos e modificadores individuais, antes da Integridade comum. Não inclua Vida direta ou barreiras especiais.</p>'+
  '<label>DE do alvo<input type="number" name="de" min="0" step="1" required></label>'+
  '<label>Integridade comum restante<input type="number" name="integrity" min="0" step="1" value="0" required></label>'+fields,
  ok:{label:"Comparar sem aplicar"},rejectClose:false});
 if(!data||!game.user.isActiveGM)return;
 const parse=value=>value===null||value===undefined||String(value).trim()===""?NaN:Number(value);
 const contributions=[0,1,2].flatMap(i=>{
  const reached=parse(data["reached"+i]),damage=parse(data["damage"+i]);
  return i===2&&Number.isNaN(reached)&&Number.isNaN(damage)?[]:[{reached,damage}];
 });
 const result=compareJointContributions({de:parse(data.de),integrity:parse(data.integrity),contributions});
 const lines=result.impacts.map((row,i)=>"<li>Participante "+(i+1)+": "+row.reached+" para acerto; "+row.damage+" de dano potencial; −"+row.absorbed+" Integridade; −"+row.life+" Vida.</li>").join("");
 await ChatMessage.create({whisper:[game.user.id],content:'<div class="codex-joint-review"><h3>Ação conjunta · comparação assistida</h3><p>'+result.reached+' / DE '+result.de+' · '+(result.success?'Acerto conjunto':'Falha conjunta')+'</p><ol>'+lines+'</ol><p>Integridade restante: '+result.integrityRemaining+'; Vida potencial perdida: '+result.life+'.</p><p>Registro privado do Narrador. Nenhuma ficha ou recurso foi alterado. Resolva separadamente barreiras, efeitos e Temor; não reaplique danos já registrados.</p></div>'});
}
