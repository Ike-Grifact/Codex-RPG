const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const URL="http://127.0.0.1:8000/prototipo-ficha/";
const INDEX="codex-rpg-jogadores-index-v1",PREFIX="codex-rpg-jogador-ficha-v1:";
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const [race,key,cost] of [["humano","forca",1],["lucker_sangue","agilidade",0],["lucker_puro","inteligencia",0],["runa_espinhos","forca",0]]){
   const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   const read=()=>page.evaluate(({index,prefix})=>{const idx=JSON.parse(localStorage.getItem(index));return JSON.parse(localStorage.getItem(prefix+idx.activeId)).character;},{index:INDEX,prefix:PREFIX});
   await page.goto(URL,{waitUntil:"domcontentloaded"});
   await page.locator("[data-race-select]").selectOption(race);
   let s=await read();assert.equal(s.race,race);
   assert.ok(Object.values(s.attributes).every(g=>!g),"Nenhum G1 automático: "+race);
   assert.deepEqual(s.racialInitialAttributes,[]);
   await page.reload({waitUntil:"domcontentloaded"});
   assert.ok(Object.values((await read()).attributes).every(g=>!g),"Recarregar não concede Graus");
   await page.locator('[data-wizard-field="name"]').fill("Auditoria "+race);
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.locator('[data-action="wizard-starter-attr"][data-key="'+key+'"]').click();
   s=await read();assert.equal(s.attributes[key],1);
   assert.equal(Object.values(s.attributes).filter(g=>g>0).length,1);
   assert.match(await page.locator("#wizard-summary").innerText(),new RegExp((15-cost)+" XP"));
   await page.locator('[data-action="wizard-starter-training"][data-group="practice"][data-key="artesao"]').click();
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.waitForSelector("#wizard-content .fp-merchant");
   await page.locator('#wizard-controls [data-action="wizard-next"]').click();
   await page.waitForSelector("#gene-builder-map");
   assert.match(await page.locator("#wizard-summary").innerText(),new RegExp((13-cost)+" XP"));
   assert.match(await page.locator('#gene-builder-map .fp-gene-card[data-gene-id="attr:'+key+'"]').textContent(),/GRAU 1/);
   await page.reload({waitUntil:"domcontentloaded"});
   assert.equal((await read()).attributes[key],1);
   assert.deepEqual((await read()).racialInitialAttributes,[]);
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log("PASS: G1 por escolha explícita, custos raciais, persistência e Codex Genético.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
