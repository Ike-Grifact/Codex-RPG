import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const extract=name=>{
 const start=source.indexOf("function "+name+"(");
 assert.ok(start>=0,name);
 const firstEnd=source.indexOf("\n",start);
 if(source.slice(start,firstEnd).trimEnd().endsWith("}"))return source.slice(start,firstEnd);
 const end=source.indexOf("\n}",firstEnd);
 assert.ok(end>start,name);
 return source.slice(start,end+2);
};
const names=["racialGrants","ownsSkill","manaMaximum","manaAvailable","syncPrimordialMana","setPrimordialMana","recoverTurnMana","mentalPsychicComposition","magicCastingAttribute","psychicInfluencePair","magicLevelLimit","elementalMemoryCapacity","concentrationRows","heldMana","freeManaCeiling","magicPrimaryElement","magicConditionsFor","setMagicCondition","modularMagic","magicAdditionIssue"];
const functions=names.map(extract).join("\n");
function harness(race="lucker_puro"){
 return new Function("race",`
 const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
 let state={race,skills:["criar-item-foco-magia"],attributes:{inteligencia:3,destreza:3,influencia:1},primordialMana:null,items:[]};
 const skillReq=()=>false;
 const MIXED_ORIGINS={arcano_humano:["humano","lucker_puro"],arcano_lucker:["lucker_puro","humano"],hibrido_humano:["humano","lucker_sangue"],hibrido_sangue:["lucker_sangue","humano"]};
 const racialOrigin=s=>MIXED_ORIGINS[s?.race]?.[0]||s?.race;
 const magicKnownElements=()=>[["psiquico","Psique"],["fogo","Fogo"]];
 const magicElementLimit=()=>2;
 const MAGIC_MANIFESTATIONS={psiquico:[[1,"Pulso Psíquico"],[2,"Mentalismo"],[2,"Ilusão"]],fogo:[[1,"Queimar"]]};
 const focusMatches=()=>false;
 let draft={mode:"conjuracao",base:{group:"practice",key:"armas_conjuracao"},magicComponents:[{element:"psiquico",level:2,name:"Mentalismo"}],magicFocusUse:{},magicPredominance:{},magicPrimordial:0};
 ${functions}
 return {state,draft,manaMaximum,manaAvailable,syncPrimordialMana,setPrimordialMana,recoverTurnMana,psychicInfluencePair,magicCastingAttribute,magicLevelLimit,elementalMemoryCapacity,modularMagic,magicAdditionIssue,setMagicCondition};
 `)(race);
}
test("Mana racial, G6 e aumento de capacidade sem recarga indevida",()=>{
 const h=harness();
 assert.equal(h.manaAvailable(),2);
 h.state.attributes.inteligencia=3;
 assert.equal(h.manaMaximum(),2);
 h.setPrimordialMana(1);
 h.state.attributes.inteligencia=6;
 assert.equal(h.manaMaximum(),3);
 assert.equal(h.manaAvailable(),2);
 h.syncPrimordialMana();
 assert.equal(h.manaAvailable(),2);
 const n=harness("humano");
 assert.equal(n.manaMaximum(),1);
 n.state.attributes.inteligencia=6;
 assert.equal(n.manaMaximum(),2);
});
test("Mentalismo e Ilusão sem Especialização; redução racial não gasta Mana",()=>{
 for(const name of ["Mentalismo","Ilusão"]){
  for(const race of ["humano","lucker_puro"]){
   const h=harness(race);
   h.draft.magicComponents[0].name=name;
   const result=h.modularMagic();
   assert.equal(result.errors.length,race==="lucker_puro"?0:1);
   assert.equal(result.spent,2);
   assert.equal(result.turns,race==="lucker_puro"?0:1);
  }
 }
});
test("Exceção restrita ao par Inteligência e Influência e às manifestações mentais",()=>{
 const h=harness("humano"),int={group:"attr",key:"inteligencia"},inf={group:"attr",key:"influencia"},str={group:"attr",key:"forca"};
 assert.equal(h.psychicInfluencePair(int,inf),true);
 assert.equal(h.psychicInfluencePair(inf,int),true);
 assert.equal(h.psychicInfluencePair(int,str),false);
 h.draft.mode="armas";
 assert.equal(h.psychicInfluencePair(int,inf),false);
 h.draft.mode="conjuracao";
 h.draft.magicComponents=[{element:"psiquico",level:1,name:"Pulso Psíquico"}];
 assert.equal(h.psychicInfluencePair(int,inf),false);
});
test("Redução racial não aplicada automaticamente em composições mistas",()=>{
 const h=harness();
 h.draft.magicComponents.push({element:"fogo",level:1,name:"Queimar"});
 assert.equal(h.modularMagic().racialReduction,0);
});
test("Aquisição de Domínio Mágico concede a capacidade inicial após saldo zero",()=>{
 const h=harness();
 h.state.skills=[];
 h.setPrimordialMana(0);
 assert.equal(h.manaAvailable(),0);
 h.state.skills.push("criar-item-foco-magia");
 assert.equal(h.manaAvailable(),2);
});

test("Psique custa o nível, não o tempo de preparação; débito e recuperação",()=>{
 const h=harness();
 const m=h.modularMagic();
 assert.equal(m.base,2);
 assert.equal(m.turns,0);
 h.setPrimordialMana(h.manaAvailable()-m.spent);
 assert.equal(h.manaAvailable(),0);
 assert.match(h.modularMagic().errors[0],/Mana Primordial insuficiente/);
 h.setPrimordialMana(h.manaAvailable()+1);
 h.draft.magicComponents=[{element:"psiquico",level:1,name:"Pulso Psíquico"}];
 assert.equal(h.modularMagic().spent,1);
 assert.deepEqual(h.modularMagic().errors,[]);
 h.setPrimordialMana(h.manaAvailable()+1);
 h.draft.magicComponents=[{element:"psiquico",level:1,name:"Pulso Psíquico"},{element:"psiquico",level:2,name:"Ilusão"}];
 assert.equal(h.modularMagic().base,3);
 assert.match(h.modularMagic().errors[0],/Mana Primordial insuficiente/);
});

test("Bloqueia segunda manifestação psíquica acima da reserva, antes de adicionar",()=>{
 const h=harness();
 assert.match(h.magicAdditionIssue("psiquico",2),/Mana Primordial insuficiente/);
 assert.match(h.magicAdditionIssue("psiquico",0),/Mana Primordial insuficiente/);
 assert.match(h.magicAdditionIssue("psiquico",1),/já escolhida/);
 h.draft.magicComponents=[];
 assert.equal(h.magicAdditionIssue("psiquico",2),"");
 h.setPrimordialMana(1);
 assert.match(h.magicAdditionIssue("psiquico",2),/Mana Primordial insuficiente/);
 assert.equal(h.magicAdditionIssue("psiquico",0),"");
});

test("Predominância e Elemento Primordial são independentes",()=>{
 const h=harness();
 h.draft.magicComponents=Array.from({length:4},()=>({element:"fogo",level:1,name:"Queimar"}));
 h.setMagicCondition(h.draft,"fogo","roll","predominance");
 let m=h.modularMagic();assert.equal(m.predominanceBonus,1);assert.equal(m.environment,0);assert.equal(m.turns,3);
 h.setMagicCondition(h.draft,"fogo","roll","neutral");h.setMagicCondition(h.draft,"fogo","time","primordial");
 m=h.modularMagic();assert.equal(m.predominanceBonus,0);assert.equal(m.environment,1);assert.equal(m.turns,2);
 h.setMagicCondition(h.draft,"fogo","roll","predominance");
 m=h.modularMagic();assert.equal(m.predominanceBonus,1);assert.equal(m.turns,2);
 h.draft.magicComponents=h.draft.magicComponents.slice(0,1);
 assert.equal(h.modularMagic().turns,0);
});

test("Recuperação de turno próprio é parcial e não ocorre sem confirmação",()=>{
 const h=harness();
 h.setPrimordialMana(0);
 assert.equal(h.recoverTurnMana(false),0);
 assert.equal(h.manaAvailable(),0);
 assert.equal(h.recoverTurnMana(true),1);
 assert.equal(h.manaAvailable(),1);
 assert.equal(h.recoverTurnMana(true),1);
 assert.equal(h.recoverTurnMana(true),0);
});
test("Modificadores fixos de Predominância e condição usam a mesma função da resolução",()=>{
 const fn=new Function(`
 const SITUATIONS={normal:["Normal",0,0],vantagem:["Vantagem",0,1],desvantagem:["Desvantagem",0,-1],absoluta:["Absoluta",1,0],desv_absoluta:["Desvantagem absoluta",-1,0]};
 const ownsSkill=()=>false,skillReq=()=>false,projectileFamily=()=>null,affinity=()=>0,equipmentWeight=()=>null;
 ${extract("fixedRollModifiers")}
 return fixedRollModifiers;
 `)();
 const health={e:0,a:0,p:0},p={mode:"conjuracao",base:{group:"practice",key:"armas_conjuracao"},opts:{situation:"absoluta",magicModular:{predominanceBonus:1,shadowBonus:0}}};
 assert.equal(fn(p,health,null,[]).fixedE,1);
 assert.equal(fn(p,health,null,[]).fixedA,1);
 p.opts.situation="vantagem";assert.equal(fn(p,health,null,[]).fixedA,1);
 p.opts.situation="desv_absoluta";assert.equal(fn(p,health,null,[]).fixedE,-1);
 p.opts.situation="desvantagem";assert.equal(fn(p,health,null,[]).fixedA,0);
});

test("Mana Primordial de aceleração concede +1A experimental por conjuração, não por carga",()=>{
 const h=harness();h.draft.magicComponents=Array.from({length:4},()=>({element:"fogo",level:1,name:"Queimar"}));
 h.setMagicCondition(h.draft,"fogo","present","absent");
 let m=h.modularMagic();assert.equal(m.primordialBonus,0);assert.equal(m.magicAnticipateBonus,0);assert.equal(m.base,1);
 h.draft.magicPrimordial=1;m=h.modularMagic();assert.equal(m.primordial,1);assert.equal(m.turns,2);assert.equal(m.magicAnticipateBonus,1);
 h.setMagicCondition(h.draft,"fogo","roll","predominance");assert.equal(h.modularMagic().magicAnticipateBonus,1);
 h.draft.magicPrimordial=0;h.setMagicCondition(h.draft,"fogo","roll","neutral");h.setMagicCondition(h.draft,"fogo","time","primordial");
 m=h.modularMagic();assert.equal(m.turns,2);assert.equal(m.magicAnticipateBonus,0);
 h.draft.magicComponents=[{element:"psiquico",level:2,name:"Mentalismo"}];h.draft.magicPrimordial=2;
 m=h.modularMagic();assert.equal(m.primordial,0);assert.equal(m.magicAnticipateBonus,0);
});
test("Presença, manipulação e preparação são independentes e Psique ignora ambiente",()=>{
 const h=harness();h.setMagicCondition(h.draft,"fogo","roll","predominance");h.setMagicCondition(h.draft,"fogo","time","primordial");h.setMagicCondition(h.draft,"fogo","present","absent");
 assert.deepEqual(h.state.sceneMagicConditions.fogo,{present:false,roll:"predominance",time:"primordial"});
 h.setMagicCondition(h.draft,"fogo","roll","adverse");
 assert.deepEqual(h.state.sceneMagicConditions.fogo,{present:false,roll:"adverse",time:"primordial"});
 h.setMagicCondition(h.draft,"psiquico","time","primordial");assert.equal(Object.hasOwn(h.state.sceneMagicConditions,"psiquico"),false);
});

test("Alteração direta de elementos ativos preserva a composição quando possível e a Psique base",()=>{
 const fn=new Function(`
 let state={memorizedElements:null,pending:null},editMode=false;
 let draft={mode:"conjuracao",magicElement:"fogo",magicComponents:[{element:"fogo"}],de:3,situation:"vantagem"};
 const eligibleElementSkills=()=>[["fogo","Fogo"],["vento","Ar"]];
 const elementalMemoryCapacity=()=>2;
 const memorizedElementSkills=()=>eligibleElementSkills().filter(([id])=>state.memorizedElements===null||state.memorizedElements.includes(id));
 const magicKnownElements=()=>[["psiquico","Psique"],...eligibleElementSkills().filter(([id])=>state.memorizedElements===null||state.memorizedElements.includes(id))];
 const freshDraft=()=>({mode:"armas",magicComponents:[]});
 ${extract("applyElementalMemory")}
 return {state,applyElementalMemory,readDraft:()=>draft,magicKnownElements};
 `)();
 assert.equal(fn.applyElementalMemory(["fogo","vento"]),true);
 assert.equal(fn.readDraft().magicElement,"fogo");
 assert.equal(fn.applyElementalMemory(["fogo"]),true);
 assert.equal(fn.readDraft().magicElement,"fogo");
 assert.equal(fn.applyElementalMemory(["vento"]),true);
 assert.equal(fn.readDraft().mode,"armas");
 assert.equal(fn.readDraft().de,3);
 assert.equal(fn.readDraft().situation,"vantagem");
 assert.equal(fn.applyElementalMemory([]),true);
 assert.deepEqual(fn.magicKnownElements(),[["psiquico","Psique"]]);
 assert.equal(fn.applyElementalMemory(["desconhecido"]),false);
 fn.state.pending={};
 assert.equal(fn.applyElementalMemory(["fogo"]),false);
});

test("Capacidade de elementos ativos cresce a cada dois Graus e Elementalista acrescenta um",()=>{
 const h=harness();for(let g=0;g<=6;g++){h.state.attributes.inteligencia=g;assert.equal(h.elementalMemoryCapacity(),Math.floor(g/2));}
 h.state.skills.push("mestre");assert.equal(h.elementalMemoryCapacity(),4);
});
test("Teto de composição usa INT + DES adquiridos e bloqueia adição",()=>{
 const h=harness();h.state.attributes.inteligencia=2;h.state.attributes.destreza=1;
 h.draft.magicComponents=Array.from({length:3},()=>({element:"fogo",level:1,name:"Queimar"}));
 assert.equal(h.magicLevelLimit(),3);assert.equal(h.modularMagic().errors.length,0);
 assert.match(h.magicAdditionIssue("fogo",0),/Limite de nível/);
 h.draft.magicComponents.push({element:"fogo",level:1,name:"Queimar"});
 assert.match(h.modularMagic().errors.join(" "),/excede INT/);
});
test("Mentalismo e Ilusão elevam Influência; Pulso e outros elementos elevam Inteligência",()=>{
 const h=harness();assert.equal(h.magicCastingAttribute(),"influencia");assert.equal(h.modularMagic().castingAttribute,"influencia");
 h.draft.magicComponents[0].name="Ilusão";assert.equal(h.magicCastingAttribute(),"influencia");
 h.draft.magicComponents=[{element:"psiquico",level:1,name:"Pulso Psíquico"}];assert.equal(h.magicCastingAttribute(),"inteligencia");
 h.draft.magicComponents=[{element:"fogo",level:1,name:"Queimar"}];assert.equal(h.magicCastingAttribute(),"inteligencia");
});

test("Ambientes elementais dispensam foco quando o elemento está presente",()=>{
 const h=harness();h.draft.magicComponents=Array.from({length:3},()=>({element:"fogo",level:1,name:"Queimar"}));
 for(const [present,roll,time,base,turns,bonus,penalty] of [["absent","neutral","normal",1,2,0,0],["present","neutral","normal",0,2,0,0],["present","predominance","normal",0,2,1,0],["present","neutral","primordial",0,1,0,0],["present","neutral","rarefied",0,3,0,0],["present","adverse","normal",0,2,0,1]]){
  for(const [field,value] of Object.entries({present,roll,time}))h.setMagicCondition(h.draft,"fogo",field,value);
  const m=h.modularMagic();assert.equal(m.base,base);assert.equal(m.turns,turns);assert.equal(m.magicAnticipateBonus,bonus);assert.equal(m.environmentalPenalty,penalty);
  assert.equal(m.ambientStates[0].present,present==="present");assert.equal(m.ambientStates[0].roll,roll);assert.equal(m.ambientStates[0].time,time);
 }
 h.setMagicCondition(h.draft,"fogo","time","rarefied");h.draft.magicComponents=h.draft.magicComponents.slice(0,1);
 assert.equal(h.modularMagic().turns,1);h.draft.magicPrimordial=1;assert.equal(h.modularMagic().turns,0);
 h.draft.magicComponents=[{element:"psiquico",level:2,name:"Mentalismo"}];assert.equal(h.modularMagic().base,2);assert.equal(h.modularMagic().ambientStates.length,0);
});
test("Pulso repetido soma nível e Mana, mantém limites e não libera repetição mental",()=>{
 const h=harness(),pulse={element:"psiquico",level:1,name:"Pulso Psíquico"};
 h.draft.magicComponents=[pulse];assert.equal(h.magicAdditionIssue("psiquico",0),"");
 h.draft.magicComponents.push({...pulse});let m=h.modularMagic();assert.deepEqual(m.errors,[]);assert.equal(m.level,2);assert.equal(m.spent,2);assert.equal(m.elevation,2);assert.equal(m.castingAttribute,"inteligencia");assert.equal(m.turns,0);
 assert.match(h.magicAdditionIssue("psiquico",0),/Mana Primordial insuficiente/);
 h.state.attributes.inteligencia=6;assert.equal(h.magicAdditionIssue("psiquico",0),"");h.draft.magicComponents.push({...pulse});m=h.modularMagic();assert.equal(m.level,3);assert.equal(m.spent,3);assert.deepEqual(m.errors,[]);
 const human=harness("humano");human.draft.magicComponents=[pulse];assert.match(human.magicAdditionIssue("psiquico",0),/Mana Primordial insuficiente/);
 for(const [name,index] of [["Mentalismo",1],["Ilusão",2]]){h.draft.magicComponents=[{element:"psiquico",level:2,name}];assert.match(h.magicAdditionIssue("psiquico",index),/já escolhida/);h.draft.magicComponents.push({...h.draft.magicComponents[0]});assert.match(h.modularMagic().errors.join(" "),/uma vez/);}
});
test("Mana comprometida em concentração não fica disponível para amplificação",()=>{
 const h=harness();h.state.concentrations=[{primordial:1}];h.draft.magicComponents=[{element:"psiquico",level:1,name:"Pulso Psíquico"}];assert.equal(h.manaAvailable(),1);assert.match(h.magicAdditionIssue("psiquico",0),/Mana Primordial insuficiente/);
});
