/* Furtividade — SRD v0.198–v0.203. Sem novas regras de alcance/duração. */
import {faceSymbols} from "../criar-conflito/codex-rules.mjs?v=20261126-v0162-armas";
const SIDES=new Set([4,6,10,12,20]);
const valid=d=>d&&SIDES.has(d.sides)&&Number.isInteger(d.face)&&d.face>=1&&d.face<=d.sides;
export function originalFaceKey(d){
 if(!valid(d))throw new Error("Face original inválida.");
 return d.sides+":"+faceSymbols(d.sides,d.face).join(",");
}
export function keptOriginalFaces(rolled,ids){
 if(!Array.isArray(rolled)||!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length)throw Error("Mantidos inválidos.");
 return ids.map(id=>{const d=rolled.find(x=>x.id===id);if(!valid(d))throw Error("Dado mantido inválido.");return {sides:d.sides,face:d.face};});
}
export function matchFaces(required,available){
 if(!Array.isArray(required)||!required.length||required.length>4||!Array.isArray(available)||!required.every(valid)||!available.every(valid))return false;
 const counts=new Map();
 for(const d of available){const k=originalFaceKey(d);counts.set(k,(counts.get(k)||0)+1);}
 for(const d of required){const k=originalFaceKey(d),n=counts.get(k)||0;if(!n)return false;counts.set(k,n-1);}
 return true;
}
export function normalizeStealth(raw){
 if(!raw||!Array.isArray(raw.faces)||!raw.faces.length||raw.faces.length>4||!raw.faces.every(valid))return null;
 const element=["agua","terra","vento","fogo","sagrado","trevas","veneno","sangue","psiquico"].includes(raw.element)?raw.element:"";
 return {faces:raw.faces.map(({sides,face})=>({sides,face})),element,locatedBy:[...new Set((Array.isArray(raw.locatedBy)?raw.locatedBy:[]).filter(x=>typeof x==="string"&&x.length<=110))].slice(0,36)};
}
export function canHideElementally(a,element){
 return !!(a?.skills?.includes("furtividade-avancada")&&a.skills.includes("transformacao-elemental")&&["agua","terra","vento","fogo","sagrado","trevas","veneno","sangue","psiquico"].includes(element)&&(element==="psiquico"?a.skills.includes("criar-item-foco-magia"):a.skills.includes(element)));
}
export function canDetectElementally(a){
 return !!(Number(a?.attributes?.destreza)>=4&&Number(a?.knowledges?.protecao)>=3&&Number(a?.practices?.furtividade)>=2&&a?.skills?.includes("deteccao-elemental")&&a.skills.includes("protecao-avancada")&&a.skills.includes("sentido-elemental"));
}
export function reserveMatching(required,rolled,maxKeep,selected=[]){
 if(!Array.isArray(required)||!required.length||!Array.isArray(rolled)||!Number.isInteger(maxKeep)||maxKeep<1||maxKeep>4)throw Error("Busca inválida.");
 const counts=new Map();for(const d of required){const k=originalFaceKey(d);counts.set(k,(counts.get(k)||0)+1);}
 const ordered=[...rolled].sort((a,b)=>Number(selected.includes(b.id))-Number(selected.includes(a.id)));
 const reserved=[];
 for(const d of ordered){const k=originalFaceKey(d),n=counts.get(k)||0;if(n&&reserved.length<maxKeep){reserved.push(d.id);counts.set(k,n-1);}}
 return reserved;
}
export function rerollUnreserved(required,rolled,maxKeep,selected,random=Math.random){
 const reserved=reserveMatching(required,rolled,maxKeep,selected);
 return {reserved,rolled:rolled.map(d=>{if(reserved.includes(d.id))return {...d};const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error("Aleatoriedade inválida.");return {...d,face:Math.floor(n*d.sides)+1};})};
}
export function stealthAttack(a,t,rolled,ids,{compatible=false}={}){
 const own=normalizeStealth(a?.stealth),other=normalizeStealth(t?.stealth);
 const protectedTarget=!!other&&!other.locatedBy.includes(a?.id);
 const located=!protectedTarget||(!other.element||compatible)&&matchFaces(other.faces,keptOriginalFaces(rolled,ids));
 return {surprise:!!own,protectedTarget,located,bonusE:Number(!!own)-2*Number(protectedTarget)};
}
export function markLocated(target,searcher){
 const s=normalizeStealth(target.stealth);if(!s)return null;
 return {...s,locatedBy:[...new Set([...s.locatedBy,searcher])]};
}
export function consumeLocation(target,attacker){
 const s=normalizeStealth(target.stealth);return s?{...s,locatedBy:s.locatedBy.filter(id=>id!==attacker)}:null;
}
export function denyUnlocated(result){
 return {...result,success:false,damage:0,freeCharacteristics:0,outcome:result.p===0?"Falha Limpa":result.p>result.e?"Falha Pavorosa":"Falha Mista"};
}
