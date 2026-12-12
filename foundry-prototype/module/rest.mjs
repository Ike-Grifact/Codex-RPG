import {healthByLife,lifeMax,maxCourage} from "./rules.mjs";
import {hasSkill,racialOrigin} from "./races.mjs";

// Descanso já validado pelo Narrador. Não modela privação, cura médica, trauma,
// reparo ou acúmulo pendente de Recobrar Coragem com o descanso longo.
export function restChanges(s,kind){
 const short=kind==="short",repair=kind==="longRepair";
 if(!["short","long","longRepair"].includes(kind))throw Error("Descanso inválido.");
 const changes={},amount=short?(hasSkill(s,"recobrar-coragem")?2:0):repair?0:(Number(s.attributes?.vigor)||0)+1;
 const courage=Math.min(Math.max(s.courage,maxCourage(s.level)),s.courage+amount);
 if(courage!==s.courage)changes["system.courage"]=courage;
 if(!short&&racialOrigin(s)==="humano")changes["system.perseverancaUsed"]=false;
 const stage=healthByLife(s,s.life.value).id;
 let life=s.life.value;
 if(!short&&["saudavel","ferido"].includes(stage)&&!s.tempEffects?.trauma){
  life=Math.min(lifeMax(s),life+(hasSkill(s,"recuperacao-vigorosa")?2:1));
  if(life!==s.life.value)changes["system.life.value"]=life;
 }
 const manual=!short&&(!["saudavel","ferido"].includes(stage)||s.tempEffects?.trauma);
 const notice=(short?"Descanso curto":"Descanso longo")+" registrado · +"+(courage-s.courage)+" Coragem · +"+(life-s.life.value)+" Vida."+ (repair?" Reparo manual.":"")+(manual?" Confira tratamento e trauma com o Narrador.":"");
 return {changes,notice};
}
