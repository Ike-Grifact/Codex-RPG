import {marketRows,purchasableEquipment,catalogPrice,walletValue,purchasePlan,RESOURCE_NAMES} from './equipment-workflow.mjs';
import {equipmentFamily,equipmentWeight,equipmentDetails,EQUIPMENT_WEIGHT_OPTIONS,EQUIPMENT_FAMILIES} from './equipment-catalog.mjs';
import {equipmentIconId,iconMarkup} from './iconography.mjs';
import {pendingRollFor} from './roll-resolution.mjs';
import {requestRoll} from './roll-workflow.mjs';
import {confirmPurchase,loadCaption} from './trade-ui.mjs';
import {carriedWeight,loadStatus} from './equipment-logic.mjs';
import {mobileQuery,openMobileApp} from './mobile-access.mjs';
const apps=new Map();
const sections=[['arsenal','Arsenal','arma-espada'],['armor','Armaduras','armadura-leve'],['shield','Escudos','armadura-escudo'],['ammo','Munições e acessórios','arma-arco'],['focus','Pedras Elementais','magia-foco'],['survival','Sobrevivência','status-inventario'],['tools','Ofícios e ferramentas','categoria-artesao'],['instrument','Instrumentos','categoria-apresentacao'],['service','Serviços e viagens','categoria-influencia'],['asset','Patrimônio e montarias','categoria-cavalaria']];
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const sectionOf=row=>({weapon:'arsenal',firearm:'arsenal',armor:'armor',shield:'shield',ammunition:'ammo',container:'ammo',accessory:'ammo',focus:'focus',kit:'tools',instrument:'instrument',service:'service',asset:'asset'})[row.kind]??'survival';
const familyOf=row=>{const n=norm(row.name);if(sectionOf(row)!=='arsenal')return equipmentFamily(row);if(/chicote/.test(n))return 'chicotes';if(/arremesso|kunai|shuriken/.test(n))return 'arremesso';if(/arco/.test(n))return 'arcos';if(/besta/.test(n))return 'bestas';return equipmentFamily(row);};
const arsenalFamilies=[['all','Todas'],...EQUIPMENT_FAMILIES.filter(([id])=>['espadas','adagas','martelos','machados','hastes','cajados'].includes(id)),['arcos','Arcos'],['bestas','Bestas'],['fogo','Armas de fogo'],['arremesso','Arremesso'],['punhos','Luvas e punhos'],['chicotes','Chicotes'],['distancia','Outras de longo alcance'],['armas-outros','Outras armas']];
export function marketSelection(actor,filters={}){
 const balance=walletValue(actor),section=filters.section??'arsenal',family=filters.family??'all',weight=filters.weight??'all',query=norm(filters.query);
 return marketRows().filter(row=>sectionOf(row)===section&&(family==='all'||familyOf(row)===family)&&(weight==='all'||equipmentWeight(row)===weight)&&norm([row.name,equipmentDetails(row),row.description].join(' ')).includes(query)).map(row=>({...row,price:Number.isFinite(row.priceVT)?catalogPrice(row):null,buyable:purchasableEquipment(row,actor.system),detail:equipmentDetails(row),icon:iconMarkup(equipmentIconId(row))})).filter(row=>!filters.affordable||row.buyable&&row.price<=balance).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity)||a.name.localeCompare(b.name,'pt-BR'));
}
export class CodexMarket extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2){
 static DEFAULT_OPTIONS={classes:['codex-rpg','codex-market-window'],position:{width:1160,height:780},window:{title:'Mercado',resizable:true},actions:{
  section(_e,t){this.filters.section=t.dataset.id;this.filters.family='all';this.selected='';this.quantity=1;return this.render();},
  family(_e,t){this.filters.family=t.dataset.id;this.selected='';this.quantity=1;return this.render();},
  choose(_e,t){this.selected=t.dataset.name;this.quantity=1;return this.render();},
  buy(){return this.buy();}
 }};
 static PARTS={body:{template:'systems/codex-rpg-foundry/templates/market-window.hbs',scrollable:['.codex-market-list']}};
 constructor(actor){super();this.actor=actor;this.filters={section:'arsenal',family:'all',weight:'all',query:'',affordable:false};this.quantity=1;this.preferred=Object.keys(RESOURCE_NAMES)[0];}
 get title(){return 'Mercado · '+this.actor.name;}
 async _prepareContext(){
  const a=this.actor,rows=marketSelection(a,this.filters),balance=walletValue(a);if(!rows.some(x=>x.name===this.selected)){this.selected=rows[0]?.name??'';this.quantity=1;}
  const selected=rows.find(x=>x.name===this.selected);let quote,error='';
  if(selected?.buyable){try{quote=purchasePlan(a,this.request());}catch(e){error=e.message;}}
  return {actorName:a.name,balance,load:loadCaption(loadStatus(a.system,carriedWeight(a))),sections:sections.map(([id,label,icon])=>({id,label,icon:iconMarkup(icon),selected:id===this.filters.section})),families:(this.filters.section==='arsenal'?arsenalFamilies:[]).map(([id,label])=>({id,label,selected:id===this.filters.family})),weights:EQUIPMENT_WEIGHT_OPTIONS.map(([id,label])=>({id,label,selected:id===this.filters.weight})),query:this.filters.query,affordable:this.filters.affordable,resources:Object.entries(RESOURCE_NAMES).map(([id,label])=>({id,label,selected:id===this.preferred})),rows:rows.map(row=>({...row,selected:row.name===this.selected})),selected,quantity:this.quantity,quantityMax:selected?.elementalStone?1:99,quote:quote?{total:quote.entry.total,after:quote.entry.balanceAfter,load:loadCaption(quote.load),warning:quote.load.warning}:null,error,canBuy:Boolean(quote)&&a.isOwner&&!pendingRollFor(a)&&!this.busy};
 }
 request(){return {action:'purchase',id:crypto.randomUUID(),name:this.selected,quantity:this.quantity,preferredResource:this.preferred};}
 async _onRender(ctx,options){
  await super._onRender(ctx,options);const root=this.element.querySelector('.codex-market-root');
  root.addEventListener('change',e=>{const t=e.target;if(t.dataset.marketFilter){this.filters[t.dataset.marketFilter]=t.type==='checkbox'?t.checked:t.value;this.selected='';this.quantity=1;}else if(t.hasAttribute('data-market-preferred'))this.preferred=t.value;else if(t.hasAttribute('data-market-quantity'))this.quantity=t.valueAsNumber;else return;void this.render();});
  root.querySelector('[data-market-query]').addEventListener('input',e=>{this.filters.query=e.target.value;clearTimeout(this.searchTimer);this.searchTimer=setTimeout(async()=>{await this.render();const input=this.element?.querySelector('[data-market-query]');input?.focus();input?.setSelectionRange(input.value.length,input.value.length);},180);});
  if(!this._marketHooks)this._marketHooks=['updateActor','createItem','updateItem','deleteItem'].map(event=>[event,Hooks.on(event,doc=>{if((doc.uuid===this.actor.uuid||doc.parent?.uuid===this.actor.uuid)&&!this.busy)void this.render();})]);
 }
 async buy(){if(this.busy||!this.actor.isOwner||pendingRollFor(this.actor))return;this.busy=true;try{const request=this.request(),quote=purchasePlan(this.actor,request);if(await confirmPurchase(quote))await requestRoll(this.actor,{...request,expectedLoad:JSON.stringify(quote.load)});}catch(e){ui.notifications.warn(e.message);}finally{this.busy=false;await this.render();}}
 async close(options={}){clearTimeout(this.searchTimer);for(const [event,id] of this._marketHooks??[])Hooks.off(event,id);this._marketHooks=null;if(apps.get(this.actor.uuid)===this)apps.delete(this.actor.uuid);return super.close(options);}
}
export async function openCodexMarket(actor){if(!actor?.isOwner)return;const app=apps.get(actor.uuid)??new CodexMarket(actor);apps.set(actor.uuid,app);await app.render({force:true});if(window.matchMedia(mobileQuery).matches)return openMobileApp(app);if(app.minimized)await app.maximize();app.bringToFront();return app;}
