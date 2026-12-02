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
 const link=panel.locator(".fp-gene-inspector-footer .fp-gene-verbete");
 await link.scrollIntoViewIfNeeded();
 const geometry=await panel.evaluate(el=>{
  const shell=el.closest(".fp-gene-canvas-shell").getBoundingClientRect();
  const box=el.getBoundingClientRect(),body=el.querySelector(".fp-gene-inspector-body"),link=el.querySelector(".fp-gene-verbete");
  const before=link.getBoundingClientRect();body.scrollTop=body.scrollHeight;
  const after=link.getBoundingClientRect(),hit=document.elementFromPoint(after.x+after.width/2,after.y+after.height/2);
  return {inside:box.top>=shell.top-1&&box.bottom<=shell.bottom+1&&box.left>=shell.left-1&&box.right<=shell.right+1,
   overflow:getComputedStyle(body).overflowY,scrollable:body.scrollHeight>body.clientHeight,
   stable:Math.abs(before.top-after.top)<1,hit:hit===link||link.contains(hit),height:after.height};
 });
 assert.equal(geometry.inside,true,phase+" painel extrapola o mapa "+JSON.stringify(geometry));
 assert.equal(geometry.overflow,"auto",phase+" corpo não rola");
 assert.equal(geometry.scrollable,true,phase+" descrição longa sem rolagem");
 assert.equal(geometry.stable,true,phase+" link se move ao rolar");
 assert.equal(geometry.hit,true,phase+" outro elemento intercepta o link");
 assert.ok(geometry.height>=44,phase+" alvo de toque pequeno");
 const popupPromise=page.waitForEvent("popup");await link.click();const popup=await popupPromise;
 await popup.waitForLoadState("domcontentloaded");assert.match(popup.url(),/\/pericias\/invocar-esfera-espiritual\.html/);await popup.close();
 await panel.locator('[data-action="gene-close-detail"]').click();assert.equal(await panel.isHidden(),true);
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
   await page.locator('#wizard-content [data-action="wizard-mode"][data-mode="genetic"]').click();
   await check(page,"gene-builder-map","gene-builder-detail",cfg.width+" criação");
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   page.once("dialog",d=>d.accept());await page.locator('#wizard-controls [data-action="wizard-finish"]').click();
   await page.waitForSelector('#full-sheet:not([hidden])');
   await page.locator('#sheet-navigation button[data-sheet-page="genetic"]').click();
   await check(page,"gene-map","gene-detail",cfg.width+" evolução");
   assert.deepEqual(errors,[]);
   console.log("PASS "+cfg.width+": criação e evolução, painel contido, rolagem e verbete clicável");
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});