const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const URL="http://127.0.0.1:8000/prototipo-ficha/";
const skill="invocar-esfera-espiritual";
async function check(page,mapId,detailId,phase){
 const map=page.locator("#"+mapId),panel=page.locator("#"+detailId);
 const node=map.locator('.fp-gene-skill[data-gene-id="'+skill+'"]');
 if(!await node.count())await map.locator(".fp-gene-future-float").click();
 await node.dispatchEvent("click");
 await panel.waitFor({state:"visible"});
 const body=panel.locator(".fp-gene-inspector-body");
 const meta=body.locator(".fp-gene-skill-meta");
 assert.match((await meta.innerText()).replace(/\s+/g," "),/Requisitos/);
 assert.match((await meta.innerText()).replace(/\s+/g," "),/1 Coragem por esfera/);
 assert.equal(await body.locator(".fp-gene-skill-meta + .fp-gene-player-intro").count(),1,"metadados antes da descrição");
 assert.ok(await body.locator(".fp-gene-player-benefits li").count()>=3);
 const link=panel.locator(".fp-gene-inspector-footer .fp-gene-verbete");
 await link.scrollIntoViewIfNeeded();
 // Finish any smooth wizard scroll before testing the actual hit target.
 await link.click({trial:true});
 const geometry=await panel.evaluate(el=>{
  const shell=el.closest(".fp-gene-canvas-shell").getBoundingClientRect();
  const box=el.getBoundingClientRect(),body=el.querySelector(".fp-gene-inspector-body"),link=el.querySelector(".fp-gene-verbete");
  const before=link.getBoundingClientRect();body.scrollTop=body.scrollHeight;
  const after=link.getBoundingClientRect(),hit=document.elementFromPoint(after.x+after.width/2,after.y+after.height/2);
  return {inside:box.top>=shell.top-1&&box.bottom<=shell.bottom+1&&box.left>=shell.left-1&&box.right<=shell.right+1,
   overflow:getComputedStyle(body).overflowY,scrollable:body.scrollHeight>body.clientHeight,
   stable:Math.abs(before.top-after.top)<1,hit:hit===link||link.contains(hit),hitTarget:hit?.outerHTML?.slice(0,250),linkY:after.y,viewport:innerHeight,height:after.height};
 });
 assert.equal(geometry.inside,true,phase+" painel extrapola o mapa "+JSON.stringify(geometry));
 assert.equal(geometry.overflow,"auto",phase+" corpo não rola");
 assert.equal(geometry.scrollable,true,phase+" descrição longa sem rolagem");
 assert.equal(geometry.stable,true,phase+" link se move ao rolar");
 assert.equal(geometry.hit,true,phase+" outro elemento intercepta o link "+JSON.stringify(geometry));
 assert.ok(geometry.height>=44,phase+" alvo de toque pequeno");
 const popupPromise=page.waitForEvent("popup");await link.click();const popup=await popupPromise;
 await popup.waitForLoadState("domcontentloaded");assert.match(popup.url(),/\/pericias\/invocar-esfera-espiritual\.html/);await popup.close();
 await panel.locator('[data-action="gene-close-detail"]').click();assert.equal(await panel.isHidden(),true);
 for(const [id,pattern,benefit] of [["maestria-arremesso-armas",/1 Coragem no acerto/,/Cravar/],["maestria-manejo-duplo",/Sem custo próprio/,/Disciplina \+ Disciplina \+ Atributo/],["disparo-esferas-espirituais",/Todas as esferas armazenadas/,/mesmo na falha/],["impacto-psiquico",/1 Coragem/,/sem dado|Não concede dado/i],["passo-etereo",/1 Esfera Espiritual/,/8 m/],["absorver-esferas",/Todas as esferas armazenadas/,/recupere 1 Coragem/]]){
  const target=map.locator('.fp-gene-skill[data-gene-id="'+id+'"]');
  if(!await target.count())await map.locator(".fp-gene-future-float").click();
  await target.dispatchEvent("click");
  assert.match((await panel.locator(".fp-gene-skill-meta").innerText()).replace(/\s+/g," "),pattern);
  assert.match((await panel.locator(".fp-gene-player-benefits").first().innerText()).replace(/\s+/g," "),benefit);
  await panel.locator('[data-action="gene-close-detail"]').click();
 }
 const magic=map.locator('.fp-gene-skill[data-gene-id="criar-item-foco-magia"]');
 if(!await magic.count())await map.locator(".fp-gene-future-float").click();
 await magic.dispatchEvent("click");
 const magicBody=panel.locator(".fp-gene-inspector-body");
 const benefits=magicBody.locator(".fp-gene-player-benefits").first();
 assert.equal(await benefits.locator("li").count(),4);
 const benefitText=await benefits.innerText();
 assert.match(benefitText,/Mana Primordial/);
 assert.match(benefitText,/Inteligência base G6/);
 assert.doesNotMatch(benefitText,/Fixar Alma|Resolução manual|1 XP/);
 assert.ok(await benefits.locator('img[src$="status-mana.svg"]').count()>=3);
 assert.doesNotMatch(await magicBody.innerText(),/Banimento|Ressurreição|Fixar Alma|Magias reveladas/);
 const levels=magicBody.locator(".fp-gene-guide-table");
 assert.equal(await levels.locator("tbody tr").count(),3);
 assert.equal(await levels.locator('img[src*="magia-grau-"]').count(),3);
 const levelText=await levels.innerText();
 assert.match(levelText,/Pulso Psíquico/);assert.match(levelText,/Mentalismo/);assert.match(levelText,/Ilusão/);assert.match(levelText,/2 Médio, 3 Pesado, 4 Muito Pesado/);
 assert.match(benefitText,/Pulso pode ser repetido/);
 assert.match(await magicBody.locator(".fp-gene-player-note").first().innerText(),/DEs acumuladas/);
 assert.equal(await panel.locator(".fp-gene-inspector-footer .fp-gene-verbete").count(),1);
 await panel.locator('[data-action="gene-close-detail"]').click();
}
async function checkFullscreen(page,mapId,detailId,actionsId,cfg){
 const map=page.locator("#"+mapId),host=map.locator('xpath=ancestor::*[@data-gene-fullscreen-host][1]');
 const full=map.locator('[data-gene-fullscreen]');
 assert.equal(await map.locator('[data-gene-nav]').count(),3);
 assert.equal(await map.locator('[data-action="gene-future"]').count(),1);
 assert.equal(await page.locator('[data-gene-zoom]').count(),0);
 const search=map.locator("[data-gene-name-search]");
 const bar=await map.locator(".fp-gene-controls-left").boundingBox(),right=await map.locator(".fp-gene-family-jump").boundingBox(),bounds=await map.boundingBox();
 assert.ok(bar.y-bounds.y<20&&right.y-bounds.y<90,"Controles não estão no topo");
 assert.equal(await search.count(),1);
 await search.fill("esfera espiritual");
 const result=map.locator('[data-gene-search-result="invocar-esfera-espiritual"]');
 await result.click();
 assert.equal(await page.locator("#"+detailId).isVisible(),true);
 assert.equal(await search.inputValue(),"Invocar Esfera Espiritual");
 await page.locator("#"+detailId+' [data-action="gene-close-detail"]').click();
 await search.fill("zzzzsemresultado");
 assert.match(await map.locator("[data-gene-search-results]").innerText(),/Nenhum resultado/);
 await search.fill("");

 const normal=await map.boundingBox();
 if(cfg.width>=981)assert.ok(normal.width>=cfg.width*.88,"Mapa desperdiça largura: "+JSON.stringify(normal));
 const fallback=cfg.mobile; // Emula browser móvel sem API de fullscreen.
 if(fallback)await page.evaluate(()=>Object.defineProperty(document,"fullscreenEnabled",{configurable:true,value:false}));
 await full.click();
 await page.waitForFunction(()=>document.fullscreenElement||document.querySelector(".fp-gene-expanded"));
 assert.equal(await full.getAttribute("aria-pressed"),"true");
 await search.fill("influencia");
 await search.press("Enter");
 assert.equal(await search.inputValue(),"Influência");
 await page.locator("#"+detailId+' [data-action="gene-close-detail"]').click();
 const expanded=await map.boundingBox();
 assert.ok(expanded.width>=cfg.width*.9,"Tela cheia não aproveita largura");
 assert.ok(expanded.height>normal.height-60,"Tela cheia não aproveita altura");
 assert.equal(await host.locator("#"+actionsId+' [data-action="gene-confirm"]').count(),1);
 assert.equal(await host.locator(".fp-gene-dashboard").count(),1);
 const gain=map.locator('[data-gene-grade="1"][data-gene-id="attr:destreza"]');
 const free=host.locator(".fp-gene-dashboard .is-primary strong");
 const before=await free.textContent();
 await gain.dispatchEvent("click");
 assert.notEqual(await free.textContent(),before,"Ajuste de XP não atualizou no fullscreen");
 await host.locator('[data-action="gene-reset"]').click();
 assert.equal(await free.textContent(),before,"Descartar alterações falhou no fullscreen");
 await map.locator("[data-gene-family-jump]").selectOption("visao-geral");
 await map.locator('[data-gene-nav="0"]').click();
 if(fallback)await page.keyboard.press("Escape");else await full.click();
 await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector(".fp-gene-expanded"));
 assert.equal(await full.getAttribute("aria-pressed"),"false");
 assert.equal(await free.textContent(),before);
 await check(page,mapId,detailId,cfg.width+" após tela cheia");
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const cfg of [{width:1280,height:900,mobile:false},{width:390,height:844,mobile:true}]){
   const context=await browser.newContext({viewport:{width:cfg.width,height:cfg.height},isMobile:cfg.mobile,hasTouch:cfg.mobile});
   const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(URL,{waitUntil:"domcontentloaded"});
   await page.locator('[data-wizard-field="name"]').fill("Inspector");
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.locator('[data-action="wizard-starter-attr"][data-key="forca"]').click();
   await page.locator('[data-action="wizard-starter-training"][data-group="practice"][data-key="atletismo"]').click();
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.waitForSelector('#wizard-content .fp-merchant');
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.locator('#wizard-content [data-action="wizard-mode"][data-mode="genetic"]').click();
   await check(page,"gene-builder-map","gene-builder-detail",cfg.width+" criação");
   await checkFullscreen(page,"gene-builder-map","gene-builder-detail","gene-build-actions",cfg);
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   page.once("dialog",d=>d.accept());await page.locator('#wizard-controls [data-action="wizard-finish"]').click();
   await page.waitForSelector('#full-sheet:not([hidden])');
   await page.locator('.fp-rpg-utilities button[data-sheet-page="genetic"]').click();
   await check(page,"gene-map","gene-detail",cfg.width+" evolução");
   await checkFullscreen(page,"gene-map","gene-detail","gene-sheet-actions",cfg);
   assert.deepEqual(errors,[]);
   console.log("PASS "+cfg.width+": criação e evolução, painel contido, rolagem e verbete clicável");
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});