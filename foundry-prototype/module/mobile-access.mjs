/* Codex RPG — acesso à sessão em telas menores que a área mínima do VTT. */
export const mobileQuery="(max-width:1023px), (max-height:767px) and (pointer:coarse)";
export function accessibleActors(game,canvas){
 const candidates=[game.user.character,...(canvas?.tokens?.controlled??[]).map(t=>t.actor),...game.actors];
 const unique=new Map();
 for(const actor of candidates)if(actor?.isOwner&&actor.sheet&&actor.uuid&&!unique.has(actor.uuid))unique.set(actor.uuid,actor);
 return [...unique.values()];
}
export function mobilePosition(win){
 return {left:0,top:0,width:Math.max(1,win.innerWidth),height:Math.max(1,win.innerHeight-76)};
}
export async function openMobileApp(app,win=window){
 if(!app)throw Error("Janela indisponível.");
 if(!app.rendered)await app.render({force:true,position:mobilePosition(win)});
 if(app.minimized)await app.maximize();
 app.element?.classList.add("codex-mobile-window");
 app.setPosition(mobilePosition(win));
 app.bringToFront();
 return app;
}
// Mantém a escolha mesmo quando atores são atualizados, sem selecionar fichas não autorizadas.
export function mobileActorChoice(actors,chosen){
 return actors.find(actor=>actor.uuid===chosen)??actors[0]??null;
}
export function registerMobileAccess(){
 if(document.getElementById("codex-mobile-access"))return;
 const media=window.matchMedia(mobileQuery),apps=new Set();
 const dock=document.createElement("nav");dock.id="codex-mobile-access";dock.setAttribute("aria-label","Acesso mobile Codex");
 dock.innerHTML='<div class="codex-mobile-picker"><span id="codex-mobile-actor-label">Personagem</span><button type="button" class="codex-mobile-actor-toggle" aria-labelledby="codex-mobile-actor-label codex-mobile-actor-name" aria-expanded="false" aria-controls="codex-mobile-actor-menu"><span id="codex-mobile-actor-name">Nenhuma ficha disponível</span><i class="fa-solid fa-chevron-up" aria-hidden="true"></i></button></div><button type="button" data-mobile="sheet"><i class="fa-solid fa-address-card" aria-hidden="true"></i> Ficha</button><button type="button" data-mobile="chat"><i class="fa-solid fa-comments" aria-hidden="true"></i> Chat / Histórico</button><section id="codex-mobile-actor-menu" class="codex-mobile-actor-menu" aria-label="Fichas disponíveis" hidden><header><strong>Escolher personagem</strong><button type="button" class="codex-mobile-menu-close" aria-label="Fechar seleção">×</button></header><div class="codex-mobile-actor-list" role="group" aria-label="Personagens e criaturas disponíveis"></div></section>';
 document.body.append(dock);
 const toggle=dock.querySelector(".codex-mobile-actor-toggle"),name=dock.querySelector("#codex-mobile-actor-name"),menu=dock.querySelector("#codex-mobile-actor-menu"),list=menu.querySelector(".codex-mobile-actor-list"),sheetButton=dock.querySelector('[data-mobile="sheet"]');
 let actors=[],chosen="",busy=false;
 function closeMenu(restoreFocus=false){
  menu.hidden=true;toggle.setAttribute("aria-expanded","false");
  if(restoreFocus&&!toggle.disabled)toggle.focus({preventScroll:true});
 }
 function refresh(){
  if(!media.matches)return;
  actors=accessibleActors(game,globalThis.canvas);
  const actor=mobileActorChoice(actors,chosen);chosen=actor?.uuid??"";
  name.textContent=actor?.name??"Nenhuma ficha disponível";
  toggle.disabled=!actor;sheetButton.disabled=!actor;
  if(!actor){closeMenu();list.replaceChildren();return;}
  if(menu.hidden)return;
  const oldFocus=document.activeElement?.dataset?.actorUuid,oldScroll=list.scrollTop;
  list.replaceChildren(...actors.map(a=>{
   const button=document.createElement("button");
   button.type="button";button.className="codex-mobile-actor-option";button.dataset.actorUuid=a.uuid;
   button.setAttribute("aria-pressed",String(a.uuid===chosen));
   const label=document.createElement("span");label.textContent=a.name;button.append(label);
   if(a.uuid===chosen){const check=document.createElement("i");check.className="fa-solid fa-check";check.setAttribute("aria-hidden","true");button.append(check);}
   return button;
  }));
  list.scrollTop=oldScroll;
  if(oldFocus)Array.from(list.children).find(b=>b.dataset.actorUuid===oldFocus)?.focus({preventScroll:true});
 }
 function openMenu(){
  menu.hidden=false;refresh();if(menu.hidden)return;
  toggle.setAttribute("aria-expanded","true");
  const selected=list.querySelector('[aria-pressed="true"]');
  selected?.focus({preventScroll:true});selected?.scrollIntoView({block:"nearest",inline:"nearest"});
 }
 function sync(){
  dock.hidden=!media.matches;
  document.body.classList.toggle("codex-mobile-session",media.matches);
  if(media.matches)refresh();else closeMenu();
  for(const app of apps){
   if(!app.rendered){apps.delete(app);continue;}
   app.element?.classList.toggle("codex-mobile-window",media.matches);
   if(media.matches&&!app.minimized)app.setPosition(mobilePosition(window));
  }
 }
 toggle.addEventListener("click",()=>{if(menu.hidden)openMenu();else closeMenu(true);});
 menu.querySelector(".codex-mobile-menu-close").addEventListener("click",()=>closeMenu(true));
 list.addEventListener("click",event=>{
  const button=event.target.closest("[data-actor-uuid]");
  if(!button)return;
  const actor=accessibleActors(game,globalThis.canvas).find(a=>a.uuid===button.dataset.actorUuid);
  if(!actor){refresh();return;}
  chosen=actor.uuid;closeMenu(true);refresh();
 });
 dock.addEventListener("keydown",event=>{
  if(menu.hidden)return;
  if(event.key==="Escape"){event.preventDefault();event.stopPropagation();closeMenu(true);return;}
  const keys=["ArrowUp","ArrowDown","Home","End"];
  if(!keys.includes(event.key))return;
  const options=Array.from(list.querySelectorAll("button")),index=options.indexOf(document.activeElement);
  if(!options.length)return;
  event.preventDefault();event.stopPropagation();
  const next=event.key==="Home"?0:event.key==="End"?options.length-1:event.key==="ArrowUp"?Math.max(0,index-1):Math.min(options.length-1,index+1);
  options[next]?.focus();
 });
 document.addEventListener("pointerdown",event=>{if(!menu.hidden&&!dock.contains(event.target))closeMenu();},true);
 dock.addEventListener("click",async event=>{
  const button=event.target.closest("[data-mobile]");if(!button||busy)return;
  closeMenu();busy=true;
  try{
   if(button.dataset.mobile==="sheet"){
    refresh();const actor=actors.find(a=>a.uuid===chosen);
    if(actor?.isOwner)apps.add(await openMobileApp(actor.sheet));
   }else{
    const chat=await ui.chat.renderPopout();
    apps.add(await openMobileApp(chat??ui.chat.popout));
    await ui.chat.scrollBottom({popout:true});
   }
  }catch(error){ui.notifications.warn("Codex mobile: "+error.message);}
  finally{busy=false;}
 });
 media.addEventListener("change",sync);window.addEventListener("resize",sync);
 for(const hook of ["createActor","updateActor","deleteActor","updateUser","controlToken","canvasReady"])Hooks.on(hook,refresh);
 sync();
 installSmallScreenNoticeFilter(document,media);
}

// Reordena os mesmos nós, sem duplicar controles nem perder os eventos da ficha.
export function arrangeSessionHeader(root,compact){
 const layout=root.querySelector(".codex-session-columns"),top=root.querySelector(".codex-session-top"),board=root.querySelector(".codex-session-board"),main=root.querySelector(".codex-session-main");
 const attrs=root.querySelector(".codex-attribute-deck"),vitals=top?.querySelector(".codex-vitals"),nav=root.querySelector(".codex-sheet-tabs"),aptitudes=board?.querySelector(".codex-session-aptitudes");
 if(!top||!board||!main||!attrs||!vitals||!nav||!aptitudes)return;
 const editing=Boolean(root.classList?.contains("is-edit-mode")),management=Boolean(board.classList?.contains("is-management"));
 const independent=Boolean(layout&&!compact&&!editing&&!management);
 layout?.classList.toggle("is-independent",independent);
 arrangeSessionPortrait(root,compact||editing||management);
 arrangeSessionToolbar(root,independent);
 if(independent){
  // As duas pilhas crescem independentemente: recursos não esperam pelo retrato.
  if(nav.parentElement!==main)main.prepend(nav);
  if(main.parentElement!==top)top.append(main);
  if(attrs.parentElement!==board||board.firstElementChild!==attrs)board.prepend(attrs);
  if(vitals!==top.firstElementChild)top.prepend(vitals);
 }else if(compact){
  if(nav.parentElement!==top||top.firstElementChild!==vitals)top.prepend(vitals,nav);
  if(main.parentElement!==board||board.firstElementChild!==main)board.prepend(main);
  if(attrs.parentElement!==board||board.children[1]!==attrs)board.append(attrs,aptitudes);
 }else{
  if(nav.parentElement!==main)main.prepend(nav);
  if(attrs.parentElement!==top||top.firstElementChild!==attrs)top.prepend(attrs);
  if(board.firstElementChild!==aptitudes)board.prepend(aptitudes);
  if(main.parentElement!==board)board.append(main);
 }
}

// Move os controles reais, sem duplicar eventos nem botões.
export function arrangeSessionToolbar(root,wide){
 const toolbar=root.querySelector(".codex-session-toolbar"),brand=root.querySelector(".codex-brand"),identity=root.querySelector(".codex-identity");
 const actions=root.querySelector(".codex-sheet-actions"),utilities=root.querySelector(".codex-header-utilities");
 if(!toolbar||!brand||!identity)return;
 toolbar.hidden=!wide;
 for(const [node,home] of [[actions,brand],[utilities,identity]]){
  if(node&&node.parentElement!==(wide?toolbar:home))(wide?toolbar:home).append(node);
 }
}

// Move o cabeçalho inteiro para manter o retrato ao lado da identidade e dos Atributos.
export function arrangeSessionPortrait(root,compact){
 const hero=root.querySelector(".codex-hero"),attrs=root.querySelector(".codex-attribute-deck"),top=root.querySelector(".codex-session-top");
 if(!hero||!attrs||!top)return;
 if(compact){
  if(hero.parentElement!==root)root.insertBefore(hero,root.querySelector(".codex-session-columns")||top);
 }else if(hero.parentElement!==attrs)attrs.prepend(hero);
}

// Identifica somente o aviso de dimensões mínimas do núcleo, não erros genéricos.
export function isSmallScreenNotice(message){
 const s=String(message??"").replace(/\s+/g," ").trim();
 return /Foundry Virtual Tabletop requires a usable window dimensions? of 1024\s*px by 768\s*px or greater/i.test(s)&&/current dimensions of this window/i.test(s)
 || /Foundry Virtual Tabletop.*(?:dimensões|dimensão).*janela.*1024\s*px.*768\s*px/i.test(s)&&/(?:dimensões atuais|dimensão atual)/i.test(s);
}
export function installSmallScreenNoticeFilter(doc,media){
 const mark=()=>{
  if(!media.matches)return;
  for(const notice of doc.querySelectorAll("#notifications li, #notifications .notification")){
   if(isSmallScreenNotice(notice.textContent))notice.setAttribute("data-codex-small-screen-warning","");
  }
 };
 const observer=new MutationObserver(records=>{
  if(!media.matches)return;
  if(records.some(r=>{
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   return target?.closest?.("#notifications")||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches?.("#notifications")||n.querySelector?.("#notifications")));
  }))mark();
 });
 observer.observe(doc.body,{childList:true,subtree:true,characterData:true});
 media.addEventListener("change",mark);
 mark();
 return observer;
}
