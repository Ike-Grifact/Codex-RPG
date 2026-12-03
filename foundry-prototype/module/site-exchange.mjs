// Adaptador de intercâmbio; sem dependências do motor Foundry.
export function exportSiteCharacter(actor) {
 const clone=x=>JSON.parse(JSON.stringify(x)), NS="codex-rpg-foundry", schema="codex-html-playtest-v1";
 if(actor.type!=="character")throw Error("Somente personagens jogadores nesta versão.");
 const s=actor.system, flags=actor.flags?.[NS]??{};
 if(flags.creationPending||s.transformation?.kind)throw Error("Conclua a criação ou encerre a transformação antes de exportar.");
 const base=clone(flags.webSource??{});
 const warnings=["Site e Foundry utilizam revisões diferentes das regras. Confira Vida, Coragem, XP, linhagem e Perícias.","Rolagens, efeitos ativos e histórico de combate Foundry não são transferidos. Dados exclusivos do site conservados do último arquivo não foram recalculados no Foundry."];
 const resources={ervas:"Ervas",espolios:"Espólios",couro:"Couro",comida:"Comida",minerios:"Minérios"};
 const trade={...clone(base.trade??flags.sourceTrade??{}),resources:Object.fromEntries(Object.keys(resources).map(k=>[k,0])),seal:null,collected:true};
 const categories={"muito-leve":"muito_leve",leve:"leve",medio:"medio",pesado:"alto","muito-pesado":"extremo"};
 const weights={muito_leve:.0125,leve:.125,medio:.5,alto:1,extremo:2};
 const kinds={weapon:"arma",firearm:"arma",armor:"armadura",shield:"escudo",focus:"foco",tool:"ferramenta",ammunition:"outro",container:"outro",instrument:"outro",kit:"outro",adventurer:"outro",consumable:"outro",misc:"outro",resource:"outro"};
 const items=[];
 for(const item of actor.items??[]){
  if(item.type!=="equipment"){warnings.push("Documento não transferido: "+item.name);continue;}
  const d=item.system, f=item.flags?.[NS]??{}, original=clone(f.webOriginal??{});
  if(d.kind==="seal"){
   if(trade.seal!==null||!Number.isSafeInteger(d.sealVT)||d.sealVT<0||d.sealVT>100000)throw Error("Selo duplicado ou saldo inválido.");
   trade.seal=d.sealVT;trade.initial=trade.initial??25;continue;
  }
  if(d.kind==="resource"){
   const key=Object.hasOwn(resources,f.resourceKey)?f.resourceKey:Object.keys(resources).find(k=>resources[k]===item.name);
   if(key){trade.resources[key]+=Number(d.quantity);continue;}
  }
  if(!Number.isInteger(d.quantity)||d.quantity<0)throw Error("Quantidade inválida: "+item.name);
  if(d.quantity===0)continue;
  if(d.grade>4||d.quantity>99||d.ammo?.value>99||d.packSize>99||d.storageCapacity>99)throw Error("Equipamento fora dos limites do criador web: "+item.name);
  const weight=Object.keys(weights).find(k=>Math.abs(weights[k]*(d.properties?.includes("Muito Leve")?.5:1)-d.weight)<1e-8);
  if(!weight)warnings.push("Carga não representável exatamente: "+item.name);
  const id=original.id??item._id??item.id;
  if(!id)throw Error("Equipamento sem identificador: "+item.name);
  const ammoRole=original.ammoRole??(d.kind==="container"?"container":d.kind==="ammunition"?"supply":"");
  if(ammoRole||d.kind==="firearm")warnings.push("Confira munição, lotes e recipientes de "+item.name+".");
  if(!Object.hasOwn(kinds,d.kind))warnings.push("Categoria sem equivalente direto: "+item.name);
  items.push({...original,id,name:item.name,type:kinds[d.kind]??"outro",weight:weight??categories[d.category]??"leve",
   grade:d.grade,qty:d.quantity,equipped:!!d.equipped,category:d.category,catalogId:d.catalogId,die:d.die,
   range:d.range,priceVT:d.priceVT,properties:[...(d.properties??[])],firearm:d.kind==="firearm",element:d.element,
   focusCharges:d.focusCharges??0,max:d.integrity?.max??0,hp:d.integrity?.value??0,
   durabilityMax:d.durability?.max??0,durability:d.durability?.value??0,packSize:d.packSize??0,
   storageCapacity:d.storageCapacity??0,ammoRemaining:d.ammo?.value??0,ammoRole,embeddedWeapon:d.embeddedWeapon??"",
   description:original.description??d.description??""});
 }
 if(Number.isSafeInteger(base.trade?.seal)&&trade.seal===null)warnings.push("Selo registrado na origem não existe no Actor; confira saldo antes de importar.");
 if(items.length>150||Object.values(trade.resources).some(n=>!Number.isSafeInteger(n)||n<0||n>100000))throw Error("Inventário ou recursos fora do limite do site.");
 if(s.creationBudget!==15)warnings.push("Orçamento histórico: "+s.creationBudget+" XP; o site pode recalcular o saldo.");
 if(!base.creationBudgetSnapshot)warnings.push("Sem snapshot de criação do site; confira a distribuição inicial de XP.");
 if(s.pp)warnings.push("PP legado não é usado no site atual.");
 if(!base.portrait&&actor.img&&!actor.img.startsWith("icons/"))warnings.push("Retrato local Foundry não incorporado.");
 const refund=Math.min(Number(base.legacyXPRefund??0),Number(s.xp??0));
 const id=base.exchangeId||"foundry-"+(actor._id??actor.id);
 const character={...base,schema,exchangeId:id,name:actor.name,concept:s.concept,origin:s.origin,race:s.race,
  pureElement:s.pureElement,runeElements:[...(s.runeElements??[])],racialInitialAttributes:[...(s.racialInitialAttributes??[])],
  perseverancaUsed:!!s.perseverancaUsed,runeShieldFreeUsed:!!s.runeShieldFreeUsed,
  virtue:s.virtue,personality:s.personality,notes:s.notes,level:s.level,creationLocked:true,
  attributes:{...s.attributes},knowledges:{...s.knowledges},practices:{...s.practices},skills:[...(s.skills??[])],
  life:s.life.value,courage:s.courage,xpEarned:Number(s.xp??0)-refund,legacyXPRefund:refund,
  smallCompanion:clone(s.companion??{}),spiritualSpheres:{count:s.spiritualSpheres?.count??0,createdThisRound:s.spiritualSpheres?.createdThisRound??0},
  items,trade,pending:null,courageRoundSpent:0};
 return {schema,exportedAt:new Date().toISOString(),exchange:{version:1,source:"foundry",id,warnings:[...new Set(warnings)]},character};
}
