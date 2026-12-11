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
export function registerMobileAccess(){
 if(document.getElementById("codex-mobile-access"))return;
 const media=window.matchMedia(mobileQuery),apps=new Set();
 const dock=document.createElement("nav");dock.id="codex-mobile-access";dock.setAttribute("aria-label","Acesso mobile Codex");
 dock.innerHTML='<label class="codex-mobile-picker"><span>Personagem</span><select aria-label="Personagem ou criatura"></select></label><button type="button" data-mobile="sheet"><i class="fa-solid fa-address-card" aria-hidden="true"></i> Ficha</button><button type="button" data-mobile="chat"><i class="fa-solid fa-comments" aria-hidden="true"></i> Chat / Histórico</button>';
 document.body.append(dock);
 const select=dock.querySelector("select"),sheetButton=dock.querySelector('[data-mobile="sheet"]');
 let actors=[],chosen="",busy=false;
 function refresh(){
  if(!media.matches)return;
  actors=accessibleActors(game,globalThis.canvas);
  select.replaceChildren(...actors.map(a=>new Option(a.name,a.uuid)));
  if(!actors.length)select.add(new Option("Nenhuma ficha disponível",""));
  if(actors.some(a=>a.uuid===chosen))select.value=chosen;
  else chosen=select.value;
  select.disabled=!actors.length;sheetButton.disabled=!actors.length;
 }
 function sync(){
  dock.hidden=!media.matches;
  document.body.classList.toggle("codex-mobile-session",media.matches);
  if(media.matches)refresh();
  for(const app of apps){
   if(!app.rendered){apps.delete(app);continue;}
   app.element?.classList.toggle("codex-mobile-window",media.matches);
   if(media.matches&&!app.minimized)app.setPosition(mobilePosition(window));
  }
 }
 select.addEventListener("change",()=>{chosen=select.value;});
 dock.addEventListener("click",async event=>{
  const button=event.target.closest("[data-mobile]");if(!button||busy)return;
  busy=true;
  try{
   if(button.dataset.mobile==="sheet"){
    refresh();const actor=actors.find(a=>a.uuid===select.value);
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
}
