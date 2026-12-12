import {G1_CATALOG} from './catalog.mjs';
import {arcaneMarketRows} from './arcane-market.mjs';
import {compatibleFoci,focusElement} from "./conjuration.mjs";
import {equippedDie,carriedWeight,loadStatus} from './equipment-logic.mjs';

export const RESOURCE_NAMES={ervas:'Ervas',espolios:'Espólios',couro:'Couro',comida:'Comida',minerios:'Minérios'};
const ns='codex-rpg-foundry';
export const STARTING_VT=25;
const legacyVT=20;
export const tradeSeal=quantity=>({name:"Selo de Troca",type:"equipment",system:{
 kind:"tradeSeal",category:"muito-leve",quantity,load:.5,weight:0,priceVT:1
}});
export const startingWealth=allocation=>allocation?startingResources(allocation):[tradeSeal(STARTING_VT)];
const resourceData=(key,quantity)=>({name:RESOURCE_NAMES[key],type:'equipment',
 system:{kind:'resource',quantity,weight:.0125,priceVT:1},flags:{[ns]:{resourceKey:key}}});
const resourceKey=item=>Object.hasOwn(RESOURCE_NAMES,item.flags?.[ns]?.resourceKey)?item.flags[ns].resourceKey:
 Object.keys(RESOURCE_NAMES).find(key=>RESOURCE_NAMES[key]===item.name);
const validOperationId=id=>typeof id==="string"&&/^[a-zA-Z0-9-]{8,80}$/.test(id);

export function startingResources(allocation){
 const resources=Object.entries(RESOURCE_NAMES);
 if(allocation){
  const values=resources.map(([key])=>allocation[key]);
  if(values.some(value=>!Number.isInteger(value)||value<0)||values.reduce((total,value)=>total+value,0)!==legacyVT)
   throw Error("Distribua exatamente "+legacyVT+" VT entre os cinco recursos.");
 }
 return resources.map(([key])=>resourceData(key,allocation?.[key]??4));
}
export function isTradeResource(item){
 return item.type==='equipment'&&item.system.kind==='resource'&&Boolean(resourceKey(item));
}
const isSeal=item=>item.type==="equipment"&&item.system.kind==="tradeSeal";
export function walletValue(actor){
 return [...actor.items].filter(item=>isTradeResource(item)||isSeal(item)).reduce((n,item)=>n+item.system.quantity,0);
}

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

export function reduceVTPlan(actor,{id,quantity}){
 if(!validOperationId(id)||!Number.isSafeInteger(quantity)||quantity<1)
  throw Error("Informe uma quantidade inteira positiva de VT.");
 const balance=walletValue(actor);
 if(quantity>balance)throw Error("Saldo insuficiente: a ficha possui "+balance+" VT.");
 const items=[...actor.items].map(item=>item.toObject());
 let due=quantity;
 for(const item of [...items.filter(isSeal),...items.filter(isTradeResource)]){
  const used=Math.min(item.system.quantity,due);
  item.system.quantity-=used;due-=used;
 }
 if(due)throw Error("Saldo inconsistente; desconto cancelado.");
 return items;
}

export function purchasePlan(actor,request){
 return purchaseQuote(actor.system,[...actor.items].map(item=>item.toObject()),request);
}

export function purchaseQuote(system,inventory,request){
 const plan=purchaseItemsPlan(inventory,request,system);
 const before=carriedWeight({system,items:inventory});
 const added=carriedWeight({system,items:plan.purchased});
 const after=carriedWeight({system,items:plan.items});
 const load={...loadStatus(system,after),before,added,spent:Math.max(0,before+added-after)};
 return {...plan,load};
}

export function purchaseCatalogRows(row){
 if(!row)return [];
 if(!row.kitContainer)return [row];
 const container=G1_CATALOG.find(item=>item.name===row.kitContainer);
 const ammo=G1_CATALOG.find(item=>item.name===row.kitAmmo);
 return container&&ammo?[row,container,ammo]:[];
}
export function marketRows(){return [...G1_CATALOG.filter(row=>!row.legacy&&row.kind!=="focus"),...arcaneMarketRows()];}
export function purchasableEquipment(row,system={level:1}){
 const rows=purchaseCatalogRows(row);
 return rows.length>0&&rows.every(item=>!item.legacy&&(item.kind!=="focus"||item.elementalStone===true&&(!item.soulStone||system.level>1))&&item.category!=="pendente"&&
  Number.isFinite(item.priceVT)&&item.priceVT>=0)&&rows.some(item=>item.priceVT>0);
}
export function catalogPrice(row){return purchaseCatalogRows(row).reduce((sum,item)=>sum+item.priceVT,0);}

export function purchaseItemsPlan(inventory,request,system={level:1}){
 if(!validOperationId(request.id))throw Error("Identificador de compra inválido.");
 const quantity=request.quantity;
 if(!Number.isInteger(quantity)||quantity<1||quantity>99)throw Error("Informe quantidade de 1 a 99.");
 const row=marketRows().find(row=>row.name===request.name);
 if(!purchasableEquipment(row,system))throw Error("Preço ou fabricação pendente, ou nível insuficiente. Item indisponível para compra.");
 if(row.elementalStone&&quantity!==1)throw Error("Cada fonte possui reserva própria. Compre uma unidade por vez.");
 const unitPrice=catalogPrice(row),total=unitPrice*quantity;
 const balance=walletValue({items:inventory});
 if(total>balance)throw Error("Recursos insuficientes. A compra exige "+total+" VT e a ficha possui "+balance+" VT.");
 const rows=purchaseCatalogRows(row);
 if(inventory.length+rows.length>150)throw Error("Inventário cheio.");
 const items=structuredClone(inventory);
 const resources=items.filter(isTradeResource);
 if(request.preferredResource&&Object.hasOwn(RESOURCE_NAMES,request.preferredResource)){
  const preferred=resources.findIndex(item=>resourceKey(item)===request.preferredResource);
  if(preferred>0)resources.unshift(...resources.splice(preferred,1));
 }
 const spent=[];
 let due=total;
 for(const item of [...items.filter(isSeal),...resources]){
  const used=Math.min(item.system.quantity,due);
  item.system.quantity-=used;due-=used;
  if(used)spent.push({itemId:item._id,name:item.name,quantity:used});
 }
 const purchased=rows.map(row=>{
  const {name,...system}=structuredClone(row);
  return {name,type:"equipment",system:{...system,quantity,equipped:false,catalogId:name,
   ammo:{value:row.packSize??0,max:row.packSize??row.storageCapacity??0,reload:0,cartucho:""}}};
 });
 items.push(...purchased);
 return {items,purchased,entry:{id:request.id,name:row.name,quantity,unitPrice,total,spent,balanceBefore:balance,balanceAfter:balance-total}};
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
