// Presentation only: authoritative plans come from advancement.mjs.
export const DNA_FAMILIES=Object.freeze({
 raciais:"Raciais",armas:"Armas corpo a corpo",disparos:"Disparos",escudos:"Escudos",psiquico:"Psique",conjuracao:"Conjuração",artesao:"Artesão e elementos",
 "conhecimentos-avancados":"Conhecimentos avançados",alquimia:"Alquimia",atletismo:"Atletismo",furtividade:"Furtividade",influencia:"Influência",apresentacao:"Apresentação",coleta:"Coleta",recuperacao:"Recuperação",outros:"Outras Perícias"
});
const normalize=value=>String(value??"").normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("pt-BR").trim();
export function groupDNASkills(rows,{query="",family="",status=""}={}){
 const groups=new Map(),q=normalize(query);
 for(const row of rows){
  const id=Object.hasOwn(DNA_FAMILIES,row.family)?row.family:"outros";
  if(family&&id!==family||status&&row.status!==status||q&&!normalize(row.name+" "+(row.originalName??"")).includes(q))continue;
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(row);
 }
 return Object.keys(DNA_FAMILIES).filter(id=>groups.has(id)).map(id=>({id,label:DNA_FAMILIES[id],rows:groups.get(id).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"))}));
}
