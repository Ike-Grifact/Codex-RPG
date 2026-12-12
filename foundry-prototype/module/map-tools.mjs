/* Ferramentas de mapa para Foundry v14. Geometria consultiva, sem resolução automática. */
import {effectiveWeaponRange} from "./equipment-logic.mjs";
import {escapeHTML} from "./roll-engine.mjs";
const NS="codex-rpg-foundry";
const flag=doc=>doc?.getFlag?.(NS,"concentrationMarker");
const recordFor=(actor,id)=>(actor?.system?.concentrations??[]).find(r=>r.id===id&&r.state==="active"&&(r.skill==="escudo-arcano"||r.skill==="invocacao-elemental"));
export function regionShape(type,length,width,angle,pixels){
 if(!Number.isFinite(length)||length<=0||!Number.isFinite(pixels)||pixels<=0)throw Error("Informe uma dimensão positiva.");
 const n=length*pixels;
 if(type==="circle")return {type,x:0,y:0,radius:n,gridBased:true};
 if(type==="cone"){if(!Number.isFinite(angle)||angle<=0||angle>=360)throw Error("Ângulo deve estar entre 0 e 360 graus.");return {type,x:0,y:0,radius:n,angle,rotation:0,curvature:"round",gridBased:true};}
 if(!["rectangle","line"].includes(type)||!Number.isFinite(width)||width<=0)throw Error("Informe largura positiva.");
 return {type:"rectangle",x:0,y:0,width:n,height:width*pixels,rotation:0,gridBased:true};
}
export function mapMarkerData(actorUuid,record){
 if(!actorUuid||!record?.id||record.state!=="active"||!["escudo-arcano","invocacao-elemental"].includes(record.skill))throw Error("Concentração indisponível.");
 return {actorUuid,recordId:record.id,kind:record.skill};
}
function requireCanvas(){if(!canvas?.ready||!canvas.scene||!canvas.regions?.placeRegion)throw Error("Abra uma cena no Foundry v14.");return canvas.scene;}
function pixels(){const n=canvas.dimensions?.distancePixels;if(!Number.isFinite(n)||n<=0)throw Error("Configure a escala da cena.");return n;}
function regionData(name,shape){return {name,shapes:[shape],color:game.user.color,levels:canvas.level?.id?[canvas.level.id]:[],highlightMode:"coverage",displayMeasurements:true,visibility:CONST.REGION_VISIBILITY.ALWAYS,ownership:{[game.user.id]:CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER}};}
export async function placeSpellArea(actor,name){
 requireCanvas();
 if(!actor.isOwner)throw Error("Sem acesso à ficha.");
 const data=await foundry.applications.api.DialogV2.input({window:{title:"Área de efeito · "+name},rejectClose:false,
 content:'<p>Dimensões em unidades da cena. Informe a área autorizada pelo Narrador; o molde não concede alcance, dano ou alvos adicionais.</p><label>Formato <select name="shape"><option value="circle">Círculo (raio)</option><option value="cone">Cone (comprimento)</option><option value="rectangle">Retângulo</option><option value="line">Linha</option></select></label><label>Raio ou comprimento <input name="length" type="number" min="0.01" step="any" required></label><label>Largura (linha/retângulo) <input name="width" type="number" min="0.01" step="any"></label><label>Ângulo (cone) <input name="angle" type="number" min="1" max="359" step="any"></label>'});
 if(!data)return null;
 const shape=regionShape(data.shape,Number(data.length),Number(data.width),Number(data.angle),pixels());
 const canCreate=game.user.isGM||foundry.documents.RegionDocument?.canUserCreate?.(game.user)===true;
 if(!canCreate)ui.notifications.info("Prévia local; o Narrador pode gravar a área na cena.");
 return canvas.regions.placeRegion({...regionData(name,shape),flags:{[NS]:{spellArea:{actorUuid:actor.uuid}}}},{create:canCreate});
}
let rangeOverlay=null;
export function clearWeaponRange(){
 if(!rangeOverlay)return;
 const {graphic}=rangeOverlay;rangeOverlay=null;graphic.parent?.removeChild(graphic);graphic.destroy();
}
function drawRange(){
 if(!rangeOverlay)return;
 const {token,graphic,range}=rangeOverlay;
 if(token.destroyed||!canvas.ready||token.document.parent?.id!==canvas.scene?.id){clearWeaponRange();return;}
 const {x,y}=token.center,r=range*pixels();
 graphic.clear();
 if(typeof graphic.circle==="function")graphic.circle(x,y,r).fill({color:0x528bd0,alpha:0.12}).stroke({width:2,color:0x528bd0,alpha:0.9});
 else {graphic.lineStyle(2,0x528bd0,0.9);graphic.beginFill(0x528bd0,0.12);graphic.drawCircle(x,y,r);graphic.endFill();}
}
export function toggleWeaponRange(actor,item){
 requireCanvas();
 const range=effectiveWeaponRange(actor.system,item?.system);
 if(!actor.isOwner||!item?.system.equipped||!range)throw Error("Equipe uma arma com alcance.");
 const matches=canvas.tokens.placeables.filter(t=>t.actor?.uuid===actor.uuid&&!flag(t.document));
 const selected=matches.filter(t=>t.controlled);
 const token=selected.length===1?selected[0]:matches.length===1?matches[0]:null;
 if(!token)throw Error("Selecione o token do personagem na cena.");
 if(rangeOverlay?.token===token&&rangeOverlay.itemId===item.id){clearWeaponRange();return;}
 clearWeaponRange();
 const graphic=new PIXI.Graphics();graphic.eventMode="none";graphic.interactive=false;
 canvas.tokens.addChild(graphic);
 rangeOverlay={token,graphic,range,itemId:item.id};drawRange();
 const targets=[...game.user.targets].filter(t=>!t.document.hidden||game.user.isGM);
 const distances=targets.map(t=>{const d=canvas.grid.measurePath([token.center,t.center]).distance;return t.name+": "+d.toFixed(1)+" "+canvas.scene.grid.units+" ("+(d<=range?"dentro":"fora")+")";});
 ui.notifications.info("Alcance: "+range+" "+canvas.scene.grid.units+(distances.length?" · "+distances.join("; "):"")+". Visualização consultiva; cobertura e linha de tiro são adjudicadas.");
}
export async function placeConcentrationMarker(actor,id){
 const scene=requireCanvas();
 if(!game.user.isGM)throw Error("O Narrador posiciona o marcador da concentração.");
 const record=recordFor(actor,id),link=mapMarkerData(actor.uuid,record);
 if([...game.scenes].some(s=>[...s.tokens].some(t=>{const f=flag(t);return f?.actorUuid===link.actorUuid&&f.recordId===id;})))throw Error("Esta concentração já possui um marcador; mova-o ou remova-o primeiro.");
 const preview=await canvas.regions.placeRegion(regionData(record.name,regionShape("rectangle",canvas.scene.grid.distance,canvas.scene.grid.distance,0,pixels())),{create:false,allowRotation:false});
 if(!preview)return;
 if(canvas.scene?.id!==scene.id||!recordFor(actor,id))throw Error("Cena ou concentração mudou durante a colocação.");
 const bounds=preview.bounds;
 if(!Number.isFinite(bounds?.x)||!Number.isFinite(bounds?.y))throw Error("Posição inválida.");
 const texture=record.skill==="escudo-arcano"?"icons/svg/shield.svg":"icons/svg/mystery-man.svg";
 await scene.createEmbeddedDocuments("Token",[{name:record.name,actorId:null,actorLink:false,x:bounds.x,y:bounds.y,width:1,height:1,texture:{src:texture},vision:false,sight:{enabled:false},flags:{[NS]:{concentrationMarker:link}}}]);
}
export async function openConcentrationMarker(document){
 const link=flag(document);if(!link)return false;
 const actor=await fromUuid(link.actorUuid);
 if(!actor||(!game.user.isGM&&!actor.testUserPermission(game.user,"OBSERVER"))){ui.notifications.warn("Sem acesso à concentração.");return true;}
 const record=recordFor(actor,link.recordId);
 if(!record){ui.notifications.warn("Concentração encerrada.");return true;}
 await actor.sheet.render({force:true});
 await actor.sheet.openMapConcentration?.(record.id);
 if(record.skill==="invocacao-elemental"){
  await foundry.applications.api.DialogV2.confirm({window:{title:"Invocação · "+actor.name},content:'<p><strong>Integridade '+escapeHTML(String(record.integrity??"—"))+'/'+escapeHTML(String(record.integrityMax??"—"))+'</strong></p><p>'+escapeHTML(record.effects||"")+'</p><p>Sem Vida ou DE próprias. O registro e o desgaste ficam na concentração do conjurador. Aptidões herdadas e ações próprias ainda são resolvidas pelo Narrador.</p>',yes:{label:"Voltar à ficha"},no:{label:"Fechar"},rejectClose:false});
 }
 return true;
}
async function cleanMarkers(actor){
 if(!game.user.isActiveGM)return;
 for(const scene of game.scenes){
  const ids=[...scene.tokens].filter(t=>{const f=flag(t);return f?.actorUuid===actor.uuid&&!recordFor(actor,f.recordId);}).map(t=>t.id);
  if(ids.length)await scene.deleteEmbeddedDocuments("Token",ids);
 }
}
export function registerMapTools(){
 const Base=CONFIG.Token.objectClass;
 CONFIG.Token.objectClass=class CodexMapToken extends Base{
  _onClickLeft2(event){if(flag(this.document)){void openConcentrationMarker(this.document).catch(e=>ui.notifications.warn(e.message));return;}return super._onClickLeft2(event);}
 };
 Hooks.on("refreshToken",token=>{if(rangeOverlay?.token===token)drawRange();});
 Hooks.on("deleteToken",token=>{if(rangeOverlay?.token.document.id===token.id)clearWeaponRange();});
 Hooks.on("canvasTearDown",clearWeaponRange);
 Hooks.on("updateActor",actor=>{void cleanMarkers(actor).catch(e=>ui.notifications.warn(e.message));});
 Hooks.on("deleteActor",actor=>{void cleanMarkers({uuid:actor.uuid,system:{}}).catch(e=>ui.notifications.warn(e.message));});
}
