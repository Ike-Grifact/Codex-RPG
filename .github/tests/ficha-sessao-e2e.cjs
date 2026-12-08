const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8000/prototipo-ficha/",{waitUntil:"load"});
  const fixture={schema:"codex-html-playtest-v1",character:{schema:"codex-html-playtest-v1",name:"Sessão de teste",race:"humano",level:1,creationLocked:true,attributes:{inteligencia:2,vigor:1},practices:{armas_conjuracao:2,artesao:1},skills:["criar-item-foco-magia","fogo"],life:4,courage:8,items:[]}};
  await page.locator("#import-json").setInputFiles({name:"sessao.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fixture))});
  await page.locator("#rpg-sheet-layout").waitFor({state:"visible"});
  const nav=page.locator("#sheet-navigation");
  const go=async id=>{await nav.locator('[data-sheet-page="'+id+'"]').click();assert.equal(await page.locator("#rpg-sheet-layout").isVisible(),true);assert.equal(await page.locator("#rpg-vitals-slot .fp-vitals").isVisible(),true);};
  const hud=page.locator("#rpg-vitals-slot");
  const life=page.locator("#life-text"),before=await life.textContent();
  await hud.locator('[data-resource="life"][data-delta="-1"]').click();assert.notEqual(await life.textContent(),before);
  await hud.locator('[data-resource="life"][data-delta="1"]').click();assert.equal(await life.textContent(),before);
  const courage=page.locator("#courage-text"),c0=await courage.textContent();
  await hud.locator('[data-resource="courage"][data-delta="-1"]').click();assert.notEqual(await courage.textContent(),c0);
  await hud.locator('[data-resource="courage"][data-delta="1"]').click();assert.equal(await courage.textContent(),c0);
  assert.equal(await hud.locator('[data-resource="integrity"][data-delta="-1"]').isDisabled(),true);
  const de=page.locator("#de-text"),de0=Number(await de.textContent());
  await hud.locator('[data-session-adjust="defense"][data-delta="1"]').click();assert.equal(Number(await de.textContent()),de0+1);assert.equal(await page.locator("#de-text-adjust").isVisible(),true);
  await hud.locator('[data-session-adjust="defense"][data-delta="-1"]').click();assert.equal(Number(await de.textContent()),de0);
  await go("inventory");assert.equal(await page.locator("#inventory-list").isVisible(),true);
  await page.locator(".fp-rpg-utilities [data-open-market]").click();assert.equal(await page.locator("#merchant-market").isVisible(),true);
  await page.locator('[data-inventory-view="bag"]').click();assert.equal(await page.locator("#inventory-list").isVisible(),true);
  await go("lore");await page.locator("#rpg-lore-text").fill("História de teste");
  await go("notes");await page.locator("#char-notes").fill("Nota de sessão");
  await page.locator('.fp-rpg-utilities [data-sheet-page="genetic"]').click();assert.equal(await page.locator("#gene-map").isVisible(),true);
  await go("lore");assert.equal(await page.locator("#rpg-lore-text").inputValue(),"História de teste");
  await go("spells");
  await go("play");assert.equal(await page.locator("#rpg-attribute-slot #attribute-list").isVisible(),true);
  await page.setViewportSize({width:390,height:844});
  for(const id of ["play","inventory","spells","notes"]){await go(id);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),"sem overflow horizontal: "+id);}
  assert.deepEqual(errors,[]);
  console.log("PASS: shell de sessão, recursos, navegação, mercado, genético e largura móvel");
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
