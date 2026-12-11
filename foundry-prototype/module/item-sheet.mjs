/* Ficha mínima de equipamento nativa para Foundry 14. */
import {applyCatalogArmorMigration,catalogArmorMigration} from "./equipment-migration.mjs";
import {itemKinds} from "./creation.mjs";
import {dieSvg} from "./dice-icons.mjs";
import {focusManaState} from "./conjuration.mjs";
import {isRuna} from "./races.mjs";
import {pendingRollFor} from "./roll-resolution.mjs";
import {projectileCount,projectileStock,projectileStorage,projectileTransfer,projectileTypes,projectileUpdate,storedProjectiles} from "./projectile-ammo.mjs";

function projectileSheetData(item){
 const storage=projectileStorage(item);
 if(!storage)return null;
 const mix=storedProjectiles(item);
 const container=storage.role==="container";
 const loads=container?[...(item.parent?.items?.values()??[])].flatMap(supply=>{
  const source=projectileStorage(supply);
  if(source?.role!=="supply"||source.family!==storage.family)return [];
  return Object.entries(storedProjectiles(supply)??{}).filter(([,count])=>count>0).map(([type,count])=>({
   value:supply.id+"|"+type,label:supply.name+" · "+type+" ("+count+")",
  }));
 }):[];
 return {...storage,container,loads,needsTypes:!mix&&projectileStock(item)>0,
  count:mix?projectileCount(mix):projectileStock(item),
  types:projectileTypes(storage.family).map(type=>({type,count:mix?.[type]??0}))};
}

export class CodexEquipmentSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2){
 static DEFAULT_OPTIONS={classes:["codex-rpg","codex-item-sheet"],actions:{migrateArmor(){return applyCatalogArmorMigration(this.item);}},window:{resizable:true},position:{width:550,height:590}};
 static PARTS={body:{template:"systems/codex-rpg-foundry/templates/equipment-sheet.hbs"}};
 async _prepareContext(options){
  const ctx=await super._prepareContext(options);
  const s=this.item.system;
  const focus=focusManaState(this.item.parent,this.item);
  ctx.equipment={
   isFocus:s.kind==="focus",focus:{...focus,ceiling:Math.max(0,focus.max-focus.held)},
   projectiles:projectileSheetData(this.item),
   pricePending:this.item.getFlag('codex-rpg-foundry','pricePending')===true,
   canMigrateArmor:game.user.isGM&&!!catalogArmorMigration(this.item),
   name:this.item.name,dieIcon:dieSvg(s.die),img:this.item.img,kind:s.kind,grade:s.grade,weight:s.weight,
   quantity:s.quantity,equipped:s.equipped,category:s.category,die:s.die,range:s.range,priceVT:s.priceVT,element:s.element,properties:s.properties.join(", "),ammo:s.ammo, durability:s.durability.value,durabilityMax:s.durability.max,
   categoryLeve:s.category==="leve",categoryMedio:s.category==="medio",categoryPesado:s.category==="pesado",categoryMuitoLeve:s.category==="muito-leve",categoryMuitoPesado:s.category==="muito-pesado",categoryPending:s.category==="pendente",
   integrity:s.integrity.value,integrityMax:s.integrity.max,description:s.description,
   types:Object.entries(itemKinds).map(([key,label])=>({key,label,selected:s.kind===key}))
  };
  return ctx;
 }
 async _onRender(context,options){
  await super._onRender(context,options);
  const part=this.element?.querySelector(".codex-equipment-root");
  part?.addEventListener("click",async event=>{
   const button=event.target.closest("[data-projectile-task]");
   if(!button||!this.item.isOwner)return;
   if(pendingRollFor(this.item.parent))return ui.notifications.warn("Finalize a rolagem antes de editar a munição.");
   const storage=projectileStorage(this.item);
   if(!storage)return;
   button.disabled=true;
   try{
    if(button.dataset.projectileTask==="load"){
     const [id,type]=part.querySelector("[data-projectile-source]").value.split("|");
     const count=part.querySelector("[data-projectile-count]").valueAsNumber;
     const updates=projectileTransfer(this.item,this.item.parent?.items.get(id),type,count);
     await this.item.parent.updateEmbeddedDocuments("Item",updates);
    }else{
     const mix=Object.fromEntries([...part.querySelectorAll("[data-projectile-type]")].map(input=>[
      input.dataset.projectileType,input.valueAsNumber,
     ]));
     const count=projectileCount(mix);
     const stock=projectileStock(this.item);
     if(Object.values(mix).some(value=>!Number.isSafeInteger(value)||value<0)||count>storage.capacity)
      throw Error("Informe as quantidades por tipo dentro da capacidade do item.");
     if(stock>0&&!storedProjectiles(this.item)&&count!==stock)
      throw Error("Distribua os "+stock+" projéteis já registrados entre os tipos.");
     const {_id,...changes}=projectileUpdate(this.item.id,mix);
     await this.item.update(changes);
    }
    this.render();
   }catch(error){
    ui.notifications.warn(error.message);
   }finally{
    button.disabled=false;
   }
  });
  part?.addEventListener("change",async event=>{
   if(!this.item.isOwner)return;
   if(pendingRollFor(this.item.parent)){ui.notifications.warn('Finalize a rolagem antes de editar o equipamento.');return this.render();}
   const input=event.target,path=input.dataset.field;
   if(path==="system.position"&&projectileStorage(this.item)?.role==="container"){
    return this.item.update({[path]:input.checked?"quick":""});
   }
   const fields=["name","system.kind","system.grade","system.weight","system.quantity",
    "system.equipped","system.focusCharges","system.integrity.value","system.integrity.max","system.description",
    "system.category","system.die","system.range","system.priceVT","system.element","system.properties",
    "system.ammo.value","system.ammo.max","system.ammo.reload","system.ammo.cartucho","system.durability.value","system.durability.max"];
   if(!fields.includes(path))return;
   let val=input.type==="checkbox"?input.checked:input.value;
   if(["system.grade","system.quantity","system.integrity.value","system.integrity.max","system.weight","system.die","system.range","system.priceVT","system.ammo.value","system.ammo.max","system.ammo.reload","system.durability.value","system.durability.max"].includes(path)){
     val=Math.max(0,Number(val)||0);
     if(path==="system.grade")val=Math.min(7,Math.floor(val));
     if(path==="system.quantity")val=this.item.system.elementalStone?1:Math.max(1,Math.floor(val));
     if(path.includes("integrity"))val=Math.floor(val);
   }
   if(path==="system.properties")val=String(val).split(",").map(x=>x.trim()).filter(Boolean);
   if(path==="system.focusCharges"){
    const {max,held}=focusManaState(this.item.parent,this.item);
    val=Math.min(Math.max(0,max-held),Math.max(0,Math.floor(Number(val)||0)));
   }
   const kind=path==="system.kind"?val:this.item.system.kind;
   const equipped=path==="system.equipped"?val:this.item.system.equipped;
   if(kind==="armor"&&equipped&&this.item.parent&&isRuna(this.item.parent.system)){
    ui.notifications.warn("Runa Espinhos não pode equipar armaduras físicas.");return this.render();
   }
   await this.item.update({[path]:val});
  });
 }
}
