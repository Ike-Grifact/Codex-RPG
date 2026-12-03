import {G1_CATALOG} from './catalog.mjs';
import {compatibleFoci,focusElement} from "./conjuration.mjs";
import {equippedDie,carriedWeight,loadStatus} from './equipment-logic.mjs';

export const RESOURCE_NAMES={ervas:'Ervas',espolios:'Espólios',couro:'Couro',comida:'Comida',minerios:'Minérios'};
const ns='codex-rpg-foundry';
export const STARTING_VT=25;
export const LEGACY_STARTING_VT=20;
export function tradeSealData(balance=STARTING_VT){if(!Number.isSafeInteger(balance)||balance<0||balance>100000)throw Error('Saldo do selo inválido.');return {name:'Selo de Troca',type:'equipment',system:{kind:'seal',quantity:1,weight:.0625,load:.5,sealVT:balance,priceVT:0,category:'muito-leve',description:'Selo único. Saldo variável; 0,5 Carga no SRD. Motor de peso Alto legado usa representação de referência.'}};}
export const isTradeSeal=item=>item.type==='equipment'&&item.system.kind==='seal';
const resourceData=(key,quantity)=>({name:RESOURCE_NAMES[key],type:'equipment',
 system:{kind:'resource',quantity,weight:.0125,priceVT:1},flags:{[ns]:{resourceKey:key}}});
const resourceKey=item=>Object.hasOwn(RESOURCE_NAMES,item.flags?.[ns]?.resourceKey)?item.flags[ns].resourceKey:
 Object.keys(RESOURCE_NAMES).find(key=>RESOURCE_NAMES[key]===item.name);
const validOperationId=id=>typeof id==="string"&&/^[a-zA-Z0-9-]{8,80}$/.test(id);

export function startingResources(allocation){
 const resources=Object.entries(RESOURCE_NAMES);
 if(allocation){
  const values=resources.map(([key])=>allocation[key]);
  if(values.some(value=>!Number.isInteger(value)||value<0)||values.reduce((total,value)=>total+value,0)!==LEGACY_STARTING_VT)
   throw Error("Distribua exatamente "+LEGACY_STARTING_VT+" VT entre os cinco recursos.");
 }
 return resources.map(([key])=>resourceData(key,allocation?.[key]??4));
}
export function isTradeResource(item){
 return item.type==='equipment'&&item.system.kind==='resource'&&Boolean(resourceKey(item));
}
export function walletValue(actor){return [...actor.items].reduce((n,item)=>n+(isTradeSeal(item)?Number(item.system.sealVT??0):isTradeResource(item)?item.system.quantity:0),0);}

export function grantVTPlan(actor,{id,resource,quantity}){
 if(!validOperationId(id)||!Object.hasOwn(RESOURCE_NAMES,resource)||!Number.isSafeInteger(quantity)||quantity<1)
  throw Error("Escolha um recurso e informe uma quantidade inteira positiva de VT.");
 const items=[...actor.items].map(item=>item.toObject());
 const existing=items.find(item=>isTradeResource(item)&&resourceKey(item)===resource);
 const next=(existing?.system.quantity??0)+quantity;
 if(!Number.isSafeInteger(next))throw Error("Quantidade de recursos fora do limite.");
 if(existing)existing.system.quantity=next;
 else items.push(resourceData(resource,next));
 return items;
}

export function purchasePlan(actor,request){
 return purchaseQuote(actor.system,[...actor.items].map(item=>item.toObject()),request);
}

export function purchaseQuote(system,inventory,request){
 const plan=purchaseItemsPlan(inventory,request);
 const before=carriedWeight({items:inventory});
 const added=carriedWeight({items:plan.items.slice(inventory.length)});
 const after=carriedWeight({items:plan.items});
 const load={...loadStatus(system,after),before,added,spent:Math.max(0,before+added-after)};
 return {...plan,load};
}

export function purchasableEquipment(row){
 return Boolean(row&&!row.legacy&&row.status!=='PENDENTE'&&row.kind!=='focus'&&row.category!=='pendente'&&Number.isFinite(row.priceVT)&&row.priceVT>0);
}

export function purchaseItemsPlan(inventory,request){
 if(!validOperationId(request.id))throw Error('Identificador de compra inválido.');
 const quantity=request.quantity;
 if(!Number.isInteger(quantity)||quantity<1||quantity>99)throw Error('Informe quantidade de 1 a 99.');
 const row=G1_CATALOG.find(row=>row.name===request.name);
 if(!purchasableEquipment(row))throw Error('Preço ou fabricação pendente. Item indisponível para compra.');
 const bundle=request.mode==="kit";
 if(request.mode!==undefined&&!["item","kit"].includes(request.mode))throw Error("Modo de compra inválido.");
 const rows=bundle?[row,G1_CATALOG.find(r=>r.name===row.kitContainer),G1_CATALOG.find(r=>r.name===row.kitAmmo)]:[row];
 if(bundle&&(!row.kitContainer||!row.kitAmmo||!rows.every(purchasableEquipment)||rows.slice(1).some(r=>r.ammoFamily!==row.ammoFamily)||rows.reduce((n,r)=>n+r.priceVT,0)!==row.kitPriceVT))throw Error("Pacote incompleto ou com valores divergentes.");
 const unitPrice=bundle?row.kitPriceVT:row.priceVT;
 const total=unitPrice*quantity;
 const balance=walletValue({items:inventory});
 if(total>balance)throw Error('Recursos insuficientes. A compra exige '+total+' VT e a ficha possui '+balance+' VT.');
 if(inventory.length+rows.length>150)throw Error('Inventário cheio.');
 const items=structuredClone(inventory);
 const resources=items.filter(isTradeResource);
 if(request.preferredResource&&Object.hasOwn(RESOURCE_NAMES,request.preferredResource)){
  const preferred=resources.findIndex(item=>resourceKey(item)===request.preferredResource);
  if(preferred>0)resources.unshift(...resources.splice(preferred,1));
 }
 const seals=items.filter(isTradeSeal);if(seals.length>1)throw Error('Ficha contém mais de um Selo de Troca; confira com o Narrador.');
 let due=total;
 const spent=[];
 if(seals.length){const seal=seals[0],used=Math.min(seal.system.sealVT,due);seal.system.sealVT-=used;due-=used;if(used)spent.push({itemId:seal._id,name:seal.name,quantity:used});}
 for(const item of resources){
  const used=Math.min(item.system.quantity,due);
  item.system.quantity-=used;due-=used;
  if(used)spent.push({itemId:item._id,name:item.name,quantity:used});
 }
 for(const part of rows){
  const {name,...system}=structuredClone(part);
  items.push({name,type:'equipment',system:{...system,storageCapacity:part.storageCapacity??0,quantity,equipped:false,catalogId:name,
   ammo:{value:part.packSize??0,max:part.packSize??0,reload:0,cartucho:''}}});
 }
 return {items,entry:{id:request.id,name:row.name+(bundle?" (pacote)":""),quantity,unitPrice,total,spent,balanceBefore:balance,balanceAfter:balance-total,...(bundle?{components:rows.map(r=>r.name)}:{})}};
}

export function preferredQuickAttribute(system,item,selection){
 const selected=[selection.second,selection.base,selection.complement].find(source=>source?.group==='attribute'&&system.attributes[source.key]>0);
 if(selected)return selected.key;
 if(item.system.kind==='focus'&&system.attributes.inteligencia>0)return 'inteligencia';
 const priority=['destreza','forca','agilidade','vigor','inteligencia','influencia'];
 return priority.filter(key=>system.attributes[key]>0).sort((a,b)=>system.attributes[b]-system.attributes[a])[0];
}
export function quickEquipmentPlan(actor,id,selection={},options={}){
 const item=actor.items.get(id);
 if(!item||(item.system.kind!=='focus'&&!item.system.equipped))throw Error('Equipe a arma antes de rolar.');
 const mode=item.system.kind==='focus'?'conjuracao':'armas';
 if(!['weapon','firearm','focus'].includes(item.system.kind))throw Error('Este equipamento não é fonte de ataque.');
 const enabled=mode==="conjuracao"?compatibleFoci(actor,focusElement(item)).some(focus=>focus.id===id):equippedDie(actor,item,mode);
 if(!enabled)throw Error('O equipamento exige a Perícia de manejo ou foco pertinente e Grau permitido.');
 if(!(actor.system.practices.armas_conjuracao>0))throw Error('A rolagem pelo equipamento exige Disciplina treinada.');
 const attribute=preferredQuickAttribute(actor.system,item,selection);
 if(!attribute)throw Error('Selecione um Atributo treinado para combinar com Disciplina.');
 return {selection:{base:{group:'practice',key:'armas_conjuracao'},second:{group:'attribute',key:attribute},complement:null},
  options:{...options,mode,equipmentId:id,step:false,stepDieId:'',extraKeep:false,contextApproved:false,combatBonus:false}};
}
