/* Codex RPG — motor matemático independente do Foundry. Estado: protótipo. */
export const ATTRIBUTES=[["forca","Força"],["agilidade","Agilidade"],["destreza","Destreza"],["inteligencia","Inteligência"],["influencia","Influência"],["vigor","Vigor"]];
export const KNOWLEDGES=[["protecao","Proteção"],["astronomia","Astronomia"],["medicina","Medicina"],["alquimia","Alquimia"],["engenharia","Engenharia"],["erudicao","Erudição"]];
export const PRACTICES=[["armas_conjuracao","Disciplina"],["atletismo","Atletismo"],["furtividade","Furtividade"],["artesao","Artesão"],["apresentacao","Apresentação"],["coleta","Coleta"]];
import {SKILLS,ADVANCED_SOURCES} from "./skill-catalog.mjs";
import {druidBonus,druidDice,isGiant} from "./druidic-core.mjs";
import {rollGrade,activeTempEffect,poisonHealthStage} from "./temp-effects.mjs";
import {XP_ATTRIBUTE,XP_TRAINING,allOwnedSkills,gradeXPTable,isRuna} from "./races.mjs";
export {SKILLS};
export {XP_ATTRIBUTE,XP_TRAINING};
export const ATTRIBUTE_DICE=[[4],[6],[6,6],[6,6,6],[6,6,10],[6,10,10],[10,10,10]];
export const TRAINING_DICE=[[6],[10],[10,10],[10,10,10],[10,10,12],[10,12,12],[12,12,12]];
export const MONSTER_D20_XP=60;
export const MONSTER_DICE=[[4],[10],[10,10],[10,10,10],[10,10,12],[10,12,12],[12,12,12]];
const previousFaces={
4:[[1,0,0],[0,1,0],[0,0,1],[0,0,0]],
6:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0]],
10:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,1,0]],
12:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[1,2,1],[0,0,2]],
20:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,1,0],[2,1,0],[2,1,1],[2,2,1],[2,2,1],[0,0,2],[2,2,0],[3,2,0],[4,2,0],[0,0,4],[4,2,0],[5,2,1],[6,2,1],[8,0,0]]
};
export const FACES={
 4:[[0,0,0],[0,1,0],[0,0,1],[1,0,0]],
 6:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0]],
 10:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1]],
 12:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0]],
 20:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0],[2,1,1],[0,1,4],[1,1,3],[0,0,4],[3,1,1],[4,1,0],[4,0,0],[4,2,0]]
};
export const GROUPS={attribute:ATTRIBUTES,knowledge:KNOWLEDGES,practice:PRACTICES};
export const SITUATIONS={
 superior:{label:"Vantagem Absoluta",e:1,a:0},
 advantage:{label:"Vantagem",e:0,a:1},
 neutral:{label:"Normal",e:0,a:0},
 disadvantage:{label:"Desvantagem",e:0,a:-1},
 inferior:{label:"Desvantagem Absoluta",e:-1,a:0},
 luck:{label:"Ação de Sorte",e:-2,a:0}
};
export const CREATION_REFERENCE={attributes:15,training:15,skills:15,total:15}; // SRD Playtest Nível 1 v1.0.
const legacyD4=[[0,0,0],[0,0,0],[0,0,1],[0,1,1]];
export function faceSymbols(sides,face,legacyD4Faces=false,version=8){
 if(!FACES[sides]||!Number.isInteger(face)||face<1||face>sides)throw Error("Face inválida.");
 return [...(sides===4&&legacyD4Faces?legacyD4:(version<8?previousFaces:FACES)[sides])[face-1]];
}
export const CRITICAL_FACES=Object.freeze({4:4,6:6,10:7,12:12,20:20});
export const isMaximumFace=(die,version=8)=>Object.hasOwn(FACES,die.sides)&&die.face===(version<8?die.sides:CRITICAL_FACES[die.sides]);
export const criticalCount=(kept,version=8)=>kept.length>=2&&kept.every(die=>isMaximumFace(die,version))?
 (version<8?kept.length:Math.min(4,kept.length)):0;
export function sourceLabel(group,key){
 return (GROUPS[group]||[]).find(x=>x[0]===key)?.[1]|| (group==="equipment"?(key==="golpe-furtivo"?"Golpe Furtivo":key==="equipment"?"Equipamento":key):group==="magic"?key:"");
}
export function spiritualStrengthDice(grade,count){
 const temporary=Math.max(0,Math.min(11,Math.floor(Number(grade)||0)+Math.max(0,Math.min(5,Math.floor(Number(count)||0)))));
 return [...(temporary<=6?ATTRIBUTE_DICE[temporary]:[[10,10,12],[10,12,12],[12,12,12],[12,12,12],[12,12,20]][temporary-7])];
}
export function sourceDice(group,key,system,gradeOverride){
 if(!(GROUPS[group]||[]).some(x=>x[0]===key))throw Error("Fonte inválida.");
 const field={attribute:"attributes",knowledge:"knowledges",practice:"practices"}[group];
 const grade=gradeOverride??rollGrade(system,group,key);
 if(group==="attribute"&&system.transformation?.version===2&&system.transformation.kind==="animal")return druidDice(gradeOverride===undefined?grade:Math.max(grade,rollGrade(system,group,key)));
 if(!Number.isInteger(grade)||grade<0||grade>6)throw Error("Grau inválido.");
 const dice=[...(group==="attribute"?(system?.monsterRules?MONSTER_DICE:ATTRIBUTE_DICE):TRAINING_DICE)[grade]];
 if(group==="attribute"&&system.monsterRules){
  const upgrades=Math.min(Number(system.monsterD20?.[key])||0,dice.filter(sides=>sides===12).length);
  for(let index=0;index<upgrades;index++)dice[dice.length-1-index]=20;
 }
 if(group==='attribute'&&system.transformation?.kind==='animal'&&(system.transformation.enhancedAttributes??system.transformation.attributes??[]).includes(key))return [10,10,12];
 if(group==='attribute'&&key==='forca'&&!system.monsterRules&&!system.animalRules&&Number(system.spiritualSpheres?.count)>0&&allOwnedSkills(system).includes('invocar-esfera-espiritual'))return spiritualStrengthDice(grade,system.spiritualSpheres.count);
 return dice;
}
export const hasSmallCompanion=s=>Boolean(s.companion?.present&&s.companion.name&&s.companion.species&&allOwnedSkills(s).includes("domar-criatura-pequena"));
export const effectiveAttribute=(s,key)=>Number(s.attributes?.[key]??0)+druidBonus(s,key)+(s.monsterRules?Number(s.monsterD20?.[key]??0):0);
export const lifeMax=s=>{
 const vigor=effectiveAttribute(s,"vigor"),forca=effectiveAttribute(s,"forca");
 return 4+vigor+Math.floor(forca/2)+Number(hasSmallCompanion(s))+2*Number(isRuna(s));
};
export function healthByLife(s,currentLife){
 const companion=Number(hasSmallCompanion(s));
 const rune=Number(isRuna(s)),extra=lifeMax(s)-4-companion-2*rune;
 const bands=[1+Math.ceil(extra/2)+companion,1+Math.floor(extra/2),1+rune,1+rune];
 const life=Math.min(lifeMax(s),Math.max(0,Math.trunc(currentLife)||0));
 const actual=life===0?4:life<=bands[3]?3:life<=bands[3]+bands[2]?2:life<=bands[3]+bands[2]+bands[1]?1:0;
 const poison=activeTempEffect(s,"poison");
 const stage=Math.max(actual,poisonHealthStage(life,poison));
 const states=[
  {id:"saudavel",label:"Saudável",e:0,a:0,p:0,coragem:0},
  {id:"ferido",label:"Ferido",e:0,a:-1,p:0,coragem:0},
  {id:"incapacitado",label:"Incapacitado",e:-1,a:0,p:1,coragem:1},
  {id:"inconsciente",label:"Inconsciente",e:-2,a:0,p:2,coragem:2},
  {id:"morto",label:"Morto",e:0,a:0,p:0,coragem:0}
 ];
 return {...states[stage],bands,...(poison?{poison,actualId:states[actual].id}:{})};
}
export const naturalDE=s=>{
 const sum=effectiveAttribute(s,"agilidade")+effectiveAttribute(s,"vigor");
 const base=2+Math.floor(sum/2);
 return s.monsterRules?base+Math.max(0,sum-6):Math.min(8,base);
};
export const maxPP=()=>0; // Saldo histórico preservado, recurso operacional revogado.
export const maxCourage=level=>10+Number(level>=5)+Number(level>=10)+Number(level>=20);
export const keepLimit=(level,extra=false,monster=false,version=8)=>monster?
 Math.min(version>=8&&Number(level)>=6?6:Number(level)>=2?4:3,2+Math.max(0,Number(extra)||0)):
 Math.min(4,(level>=(version<8?6:10)?3:2)+(extra?1:0));
export const narratorCap=players=>2+Math.max(0,Math.floor(Number(players)||0));
export const monsterCap=grade=>Math.min(8,Math.max(1,Math.min(6,Math.floor(Number(grade)||1)))+3);
export const loadCapacity=s=>{
 const forca=Number(s.attributes?.forca||0),vigor=Number(s.attributes?.vigor||0);
 return s.monsterRules||s.animalRules?1+Math.floor((forca+vigor+Number(s.practices?.atletismo||0))/3):
  8+forca+Math.floor(vigor/2);
};
export const affinity=(attack,target)=>({leve:{leve:0,medio:1,pesado:-1},medio:{leve:1,medio:-1,pesado:0},pesado:{leve:-1,medio:0,pesado:1}})[attack]?.[target]??0;
const skillCosts=new Map(SKILLS.map(row=>[row.id,row.legacyCost??row.cost]));
export function xpLedger(s){
 const attr=ATTRIBUTES.reduce((n,[k])=>n+gradeXPTable(s,"attribute",k)[Number(s.attributes?.[k]||0)]+
  (s.monsterRules?(s.monsterD20?.[k]??0)*MONSTER_D20_XP:0),0);
 const knowledge=KNOWLEDGES.reduce((n,[k])=>n+gradeXPTable(s,"knowledge",k)[Number(s.knowledges?.[k]||0)],0);
 const practices=PRACTICES.reduce((n,[k])=>n+gradeXPTable(s,"practice",k)[Number(s.practices?.[k]||0)],0);
 const perks=(s.skills||[]).reduce((n,id)=>n+(skillCosts.get(id)??0),0);
 const formation=s.monsterRules||s.animalRules||s.monsterHumanoidRules?0:(s.creationBudget??CREATION_REFERENCE.total);
 const additional=Number(s.xp||0),spent=attr+knowledge+practices+perks,grant=formation+additional;
 return {attributes:attr,training:knowledge+practices,skills:perks,formation,additional,spent,grant,left:grant-spent,
  state:s.monsterRules||s.animalRules||s.monsterHumanoidRules?"Orçamento definido pelo Narrador.":formation+" XP iniciais compartilhados; orçamento registrado na ficha."};
}
export const isDiscipline = source => source?.group === "practice" && source.key === "armas_conjuracao";
export const attributesOnly = system => Boolean(system.monsterRules || system.animalRules||system.transformation?.kind==='animal');
export const disciplineNeedsAttribute = sources => sources.some(isDiscipline) && !sources.some(source=>source?.group==="attribute");

function validSource(source) {
 return source && Object.hasOwn(GROUPS,source.group) && GROUPS[source.group].some(([key])=>key===source.key);
}

export function sourcePairError(system,base,second){
 if(!validSource(base)||!validSource(second))return "Selecione duas fontes válidas.";
 if(attributesOnly(system)){
  if(base.group!=="attribute"||second.group!=="attribute"||base.key===second.key)return "Escolha dois Atributos diferentes.";
 }else if(base.group===second.group)return "As duas primeiras fontes devem ser de categorias diferentes.";
 if(disciplineNeedsAttribute([base,second]))return "Disciplina deve ser combinada com um Atributo.";
 return "";
}

export function canRepeatDiscipline(system,base,second){
 const skills=allOwnedSkills(system);
 return !attributesOnly(system) && [base,second].some(isDiscipline)
  && (skills.includes("maestria-manejo-duplo") || skills.includes("manejo-duplo"));
}

export function mayComplement(system,base,second){
 if(attributesOnly(system))return ['grande','gigante'].includes(system.transformation?.size)||system.bodySize==='grande';
 const skills=allOwnedSkills(system);
 return skills.includes("combinacao")||ADVANCED_SOURCES.some(row=>skills.includes(row.id)&&
  [base,second].some(source=>source?.group===(row.group==='know'?'knowledge':row.group)&&source.key===row.key));
}

const sourceField={attribute:"attributes",knowledge:"knowledges",practice:"practices"};
export const canElevateSource=(system,source)=>Object.hasOwn(sourceField,source?.group)&&
 !(source.group==="attribute"&&system.transformation?.kind==="animal")&&
 rollGrade(system,source.group,source.key)<6;
export const MAGIC_GRADE_DICE=Object.freeze({1:[6],2:[10],3:[12],4:[12,12]});
export function passiveAnticipar(system,selection){
 const sources=[selection.base,selection.second??selection.attribute,selection.complement].filter(Boolean);
 const skills=allOwnedSkills(system);
 return Number(skills.includes("furtividade")&&sources.some(s=>s.group==="practice"&&s.key==="furtividade"));
}

export function buildPool(system,selection,{mode="normal",actionType="",contextApproved=false,step=false,stepDieId="",equipmentDie=0,firearmDice=[],magicGrade=1,magicIntelligence=null,magicAttribute="inteligencia",magicDice=null,kineticPair=false,currentFulminante=false,ambidextrous=false,fulminante="",stealthAttack=false,asuraDieId="",asura=false,lightHands=false}={}){
 const giantMagic=isGiant(system)&&mode==="conjuracao",pairSystem=giantMagic?{...system,transformation:{}}:system;
 const errors=[],pool=[],b=selection?.base,a=selection?.second??selection?.attribute,c=selection?.complement;
 const lightHandsPair=lightHands&&isDiscipline(b)&&a?.group==="practice"&&a.key==="furtividade"&&!c&&!equipmentDie&&mode==="normal";
 const pairError=lightHandsPair?"":sourcePairError(pairSystem,b,a);
 if(lightHands&&!lightHandsPair)errors.push("Mãos Leves exige somente Disciplina e Furtividade.");
 if(pairError)errors.push(pairError);
 const sources=[b,a,c].filter(Boolean);
 if(actionType&&!attributesOnly(pairSystem)&&(!isDiscipline(b)||a?.group!=="attribute"))errors.push("Atacar e conjurar exigem Disciplina e um Atributo.");
 if(!lightHandsPair&&!attributesOnly(pairSystem)&&!sources.some(source=>source.group==='attribute'))errors.push('A pilha exige um Atributo.');
 if(c){
  const duplicate=[b,a].some(source=>source?.group===c.group&&source.key===c.key);
  const repeatedDiscipline=duplicate&&isDiscipline(c);
  if(attributesOnly(pairSystem)){
   if(!mayComplement(pairSystem,b,a)||c.group!=='attribute'||[b,a].some(s=>s.key===c.key))errors.push('A terceira fonte exige porte Grande e três Atributos distintos.');
  }
  else if(!validSource(c)||attributesOnly(pairSystem))errors.push("Complemento inválido para esta ficha.");
  else if(!pairError&&disciplineNeedsAttribute(sources))errors.push("Disciplina deve ser combinada com um Atributo.");
  else if(repeatedDiscipline&&(!canRepeatDiscipline(pairSystem,b,a)||mode!=="armas"&&!ambidextrous))errors.push("Repetir Disciplina exige habilitação e técnica compatível.");
  else if(duplicate&&!repeatedDiscipline)errors.push("O complemento deve ser uma fonte diferente.");
  else if(!repeatedDiscipline&&!(kineticPair&&a?.key==="influencia"&&c.group==="attribute"&&c.key==="inteligencia")&&!mayComplement(system,b,a))errors.push("O complemento exige uma Perícia que o habilite.");
  else if(!repeatedDiscipline&&!contextApproved)errors.push("Confirme pertinência do complemento.");
 }
 if(sources.some(isDiscipline)){
  const skills=allOwnedSkills(system);
  const armed=["armas-leves","armas-medias","armas-pesadas","armas-longo-alcance","armas-fogo","pugilismo","arremesso","maestria-arremesso-armas","manejo-duplo","maestria-manejo-duplo"];
  if(mode==="armas"&&actionType!=="attack"&&!armed.some(id=>skills.includes(id)))errors.push("Disciplina armada exige Perícia correspondente.");
  if(mode==="conjuracao"&&!['criar-item-foco-magia','dominio-psiquico','vento','agua','terra','fogo','sagrado','sangue','trevas','veneno'].some(id=>skills.includes(id)))errors.push("Conjuração exige habilitação Psíquica ou elemental.");
 }
 if(!errors.length){
  const occurrences=new Map();
  const elevation=step&&sources.find(src=>src.group+"."+src.key===stepDieId||stepDieId.startsWith(src.group+"."+src.key+"."));
  if(step&&!canElevateSource(system,elevation))errors.push("Escolha uma fonte presente na pilha e abaixo do Grau 6.");
  for(const src of sources){
   const sourceId=src.group+"."+src.key;
   const occurrence=occurrences.get(sourceId)??0;
   occurrences.set(sourceId,occurrence+1);
   const raised=src===elevation&&canElevateSource(system,src);
   const field=sourceField[src.group];
   const magical=mode==="conjuracao"&&(magicDice!=null||magicIntelligence!=null)&&src.group==="attribute"&&src.key===magicAttribute;
   const extraDisc=Number(Boolean(currentFulminante&&fulminante&&isDiscipline(src)));
   const grade=magical&&magicIntelligence!=null?magicIntelligence:Math.min(system.transformation?.version===2&&src.group==="attribute"?10:6,rollGrade(system,src.group,src.key)+Number(raised)+extraDisc+Number(magical));
   const dice=magical&&magicDice!=null?magicDice:sourceDice(src.group,src.key,system,grade);
   for(const [i,sides] of dice.entries()){
    const id=sourceId+"."+i+(occurrence?"."+occurrence:"");
    pool.push({id,group:src.group,key:src.key,sides,...(raised||extraDisc||magical&&(!magicDice||dice.join()!==sourceDice(src.group,src.key,system).join())?{elevated:true}:{})});
   }
  }
  if(mode==="conjuracao"&&magicDice==null&&magicIntelligence==null){
   const dice=MAGIC_GRADE_DICE[magicGrade];
   if(!dice)errors.push("Grau mágico inválido.");
   else dice.forEach((sides,i)=>pool.push({id:"magic."+i,group:"magic",key:"Magia G"+magicGrade,sides}));
  }
  if(firearmDice.length){
   const used=new Set();
   for(const [index,sides] of firearmDice.entries()){
    const die={id:"equipment.firearm."+index,group:"equipment",key:"equipment",sides};
    if(pool.length<9)pool.push(die);
    else{
     const lower=pool.filter(source=>source.group==="attribute"&&source.sides<sides&&!used.has(source.id)).sort((a,b)=>a.sides-b.sides)[0];
     if(!lower)continue;
     used.add(lower.id);
     pool[pool.indexOf(lower)]=die;
    }
   }
  }else if(equipmentDie&&mode!=="conjuracao"){
   if(![4,6,10,12].includes(equipmentDie))errors.push("Dado de equipamento inválido.");
   else {
    const oldFulminante=fulminante&&!currentFulminante;
    const sides=oldFulminante?({4:6,6:10,10:12,12:12})[equipmentDie]:equipmentDie;
    pool.push({id:"equipment.0",group:"equipment",key:"equipment",sides});
    if(oldFulminante&&equipmentDie===12)pool.push({id:"equipment.fulminante",group:"equipment",key:fulminante,sides});
    if(stealthAttack)pool.push({id:"equipment.stealth",group:"equipment",key:"golpe-furtivo",sides:equipmentDie});
   }
  }
  if(asura&&(!sources.some(src=>src.group==="attribute"&&src.key==="forca")||!pool.some(d=>d.group==="attribute"&&d.key==="forca")))errors.push("Asura exige Força na pilha.");
  if(asura&&asuraDieId)errors.push("Asura não converte dados em d20.");
  if(asuraDieId&&!asura){
   const die=pool.find(d=>d.id===asuraDieId&&d.sides!==20);
   if(!die)errors.push("Escolha um dado válido para o Punho Supremo de Asura.");
   else{die.sides=20;die.asura=true;}
  }
 }
 if(pool.length>9)errors.push("Máximo absoluto de nove dados rolados.");
 if(!system.monsterRules&&pool.filter(x=>x.sides===20&&(!magicDice||x.group!=="attribute"||x.key!==magicAttribute)).length>(magicDice?.includes(20)?0:1))errors.push("Máximo de um d20 por rolagem comum.");
 return {ok:errors.length===0,errors,pool};
}
// Comparador determinístico das faces já roladas. Não rerrola dados nem
// consome recursos: apenas apresenta alternativas legais de manutenção.
// Compra inicial orientada: os únicos gastos obrigatórios são Atributo G1
// e Conhecimento OU Prática G1. O saldo continua livre, sem reservas por categoria.
export function starterPurchasePlan(system,attributeId,trainingGroup,trainingKey,{specificAttribute=false}={}){
 if(system?.monsterRules||system?.animalRules)return{ok:false,error:"Esta criatura não usa a compra inicial humana."};
 const attributes=system?.attributes||{},knowledge=system?.knowledges||{},practice=system?.practices||{};
 if(!ATTRIBUTES.some(([id])=>id===attributeId))return{ok:false,error:"Escolha um Atributo válido."};
 const group=trainingGroup==="knowledge"?KNOWLEDGES:trainingGroup==="practice"?PRACTICES:[];
 if(!group.some(([id])=>id===trainingKey))return{ok:false,error:"Escolha um Conhecimento ou Prática válido."};
 const hasAttribute=specificAttribute?(attributes[attributeId]??0)>=1:ATTRIBUTES.some(([id])=>Number(attributes[id]||0)>=1);
 const hasTraining=[...KNOWLEDGES.map(([id])=>knowledge[id]),...PRACTICES.map(([id])=>practice[id])]
   .some(grade=>Number(grade||0)>=1);
 const changes={};
 if(!hasAttribute)changes["system.attributes."+attributeId]=1;
 if(!hasTraining)changes["system."+(trainingGroup==="knowledge"?"knowledges":"practices")+"."+trainingKey]=1;
 const cost=(hasAttribute?0:gradeXPTable(system,"attribute",attributeId)[1])+
  (hasTraining?0:gradeXPTable(system,trainingGroup,trainingKey)[1]);
 const ledger=xpLedger(system);
 return {ok:ledger.left>=cost,changes,cost,available:ledger.left,remaining:ledger.left-cost,
  complete:hasAttribute&&hasTraining,error:ledger.left<cost?"XP disponível insuficiente para concluir as compras mínimas.":""};
}
export function compareKeptOptions(rolled,options={},limit=5){
 if(!Array.isArray(rolled)||!rolled.length||rolled.length>9)return [];
 const maximum=options.animal?2:keepLimit(options.monster?options.threatGrade:options.level,options.extraKeep,!!options.monster,options.version);
 const results=[];
 function visit(start,ids){
  if(ids.length){
   const bonusP=options.noisy?(options.legacyNoisy&&criticalCount(rolled.filter(d=>ids.includes(d.id)),options.version)?2:1):Number(options.bonusP||0);
   const r=resolveRoll(rolled,ids,{...options,bonusP,cancelP:0,convertPairs:0});
   if(r.ok)results.push({ids:[...ids],dice:r.selected.map(d=>"d"+d.sides+": "+d.face),
    e:r.e,p:r.p,a:r.aRemaining,reached:r.reached,damage:r.damage,
    success:r.success,outcome:r.outcome,critical:r.critical,
    clean:r.success&&r.p===0});
  }
  if(ids.length>=maximum)return;
  for(let i=start;i<rolled.length;i++)visit(i+1,[...ids,rolled[i].id]);
 }
 visit(0,[]);
 return results.sort((a,b)=>Number(b.success)-Number(a.success)||
  Number(b.clean)-Number(a.clean)||b.reached-a.reached||a.p-b.p||b.damage-a.damage)
 .slice(0,Math.max(1,Math.min(12,Math.floor(Number(limit)||5))));
}
export function resolveRoll(rolled,selectedIds,options={}){
 const {de=1,level=1,extraKeep=false,step=false,courage=10,situation="neutral",
  weight=0,cancelP=0,convertPairs=0,skillBonusE=0,monster=false,hostile=false,animal=false,threatGrade=1,bonusA=0,bonusP=0,magicBonusA=0,freeExtraKeep=false,concealed=false,criticalWeapon=[],health=null,fulminante=false,fullPavorDamage=false,magicMixA=0,legacyD4Faces=false,requireAttributeInPool=false,version=8}=options;
 const errors=[],kept=rolled.filter(d=>selectedIds.includes(d.id));
 if(kept.length!==new Set(selectedIds).size)errors.push("Dados mantidos não encontrados.");
 const maxKeep=animal?2:keepLimit(monster?threatGrade:level,extraKeep,monster,version);
 if(kept.length<1||kept.length>maxKeep)errors.push("Retenção fora do limite.");
 if(requireAttributeInPool&&!rolled.some(die=>die.group==="attribute"||die.id?.startsWith("equipment.firearm.")))errors.push("Role ao menos um dado de Atributo.");

 const extraKept=Math.max(0,kept.length-(animal?2:keepLimit(monster?threatGrade:level,0,monster,version)));
  if((freeExtraKeep?0:extraKept)+Number(step)>(monster&&version<8?99:courage))errors.push("Coragem insuficiente.");
 const raw=[0,0,0];for(const d of kept)faceSymbols(d.sides,d.face,legacyD4Faces,version).forEach((v,i)=>raw[i]+=v);
 const critical=criticalCount(kept,version);
 let convertedCrit=0,extraCritE=0,extraCritA=0;
 if(critical){convertedCrit=raw[2]>0?1:0;extraCritE=critical>=3?1:0;extraCritA=critical>=3?1:0;}
 const st=SITUATIONS[situation]||SITUATIONS.neutral;
 const a=Math.max(0,raw[1]+extraCritA+(critical?Number(criticalWeapon.includes("Longa"))+Number(criticalWeapon.includes("Silenciosa")):0)+st.a+Number(weight)+Number(bonusA)+(st.a>0?Math.min(0,magicBonusA):magicBonusA)+(health?.a??0));
 const pBefore=Math.max(0,raw[2]-convertedCrit+Number(bonusP)+(health?.p??0));
 if(!Number.isInteger(cancelP)||cancelP<0||cancelP>Math.min(pBefore,a))errors.push("Anulação de Pavor inválida.");
 if(!Number.isInteger(convertPairs)||convertPairs<0||cancelP+2*convertPairs+magicMixA>a)errors.push("Conversão 2A → 1E inválida.");
 const successes=Math.max(0,raw[0]+convertedCrit+extraCritE+Number(Boolean(critical&&criticalWeapon.includes("Precisa")))+st.e+convertPairs+Number(skillBonusE)+(health?.e??0));
 const occult=Number(concealed&&successes>0);
 const e=successes-occult,p=Math.max(0,pBefore-cancelP+occult),reached=e+p,comparisonPending=options.deDeferred===true,success=comparisonPending?null:reached>=de;
  const outcome=comparisonPending?"Resultado registrado · comparação pelo Narrador":version<8?(success?(p===0?"Acerto sem Pavor":p>e?"Acerto com Pavor":"Acerto neutro (com Pavor mantido)"):(p>0?"Falha com Pavor":e>0?"Falha com Êxito":"Falha")):
  (success?"Acerto ":"Falha ")+(p===0?(success?"Limpo":"Limpa"):p>e?(success?"Arriscado":"Arriscada"):(success?"Misto":"Mista"));
 const rawDamage=e+(fulminante||fullPavorDamage?p:Math.floor(p/2)),damage=success?rawDamage*(critical===4?2:1):0;
 const refund=critical?(critical>=3?2:1):0;
 return{ok:errors.length===0,errors,raw:{e:raw[0],a:raw[1],p:raw[2]},e,p,aRemaining:a-cancelP-2*convertPairs-magicMixA,
  reached,de:comparisonPending?null:de,comparisonPending,success,outcome,damage,damagePotential:rawDamage*(critical===4?2:1),cancelableP:Math.max(0,pBefore-cancelP),critical,criticalRefundCourage:monster||hostile?0:refund,
  criticalRefundPP:0,monsterCriticalPavor:!animal&&(monster||hostile)?(version<8?2:1)*refund:0,
  freeCharacteristics:success&&critical?1:0,selected:kept};
}
