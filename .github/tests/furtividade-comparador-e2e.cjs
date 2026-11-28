/* Integração da Furtividade no comparador, sem alterar fichas de origem. */
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:1440,height:960},{width:390,height:844}]){
   const page=await browser.newPage({viewport});
   const errs=[];page.on("pageerror",e=>errs.push(e.message));
   await page.addInitScript(()=>{
    const key="codex-rpg-comparador-v1";
    if(localStorage.getItem(key))return;
    const base={kind:"humanoide",level:1,threatGrade:1,attributes:{destreza:2,vigor:1},practices:{furtividade:2},knowledges:{},items:[],courage:9,pavorLocal:4};
    localStorage.setItem(key,JSON.stringify({version:1,round:1,actor:"oculto",target:"buscador",resourceActor:"buscador",combatants:[
     {...base,id:"oculto",name:"Oculto",side:"inimigos",skills:["furtividade-avancada","transformacao-elemental","agua"]},
     {...base,id:"buscador",name:"Buscador",side:"jogadores",attributes:{...base.attributes,destreza:4},knowledges:{protecao:3},skills:["protecao-avancada","sentido-elemental","deteccao-elemental"]},
     {...base,id:"terceiro",name:"Terceiro",side:"jogadores",skills:[]}
    ]}));
   });
   const snap=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("codex-rpg-comparador-v1")));
   const unit=(s,id)=>s.combatants.find(x=>x.id===id);
   const select=async(id,value)=>page.locator("#"+id).selectOption(value);
   const click=async(id)=>page.locator("#"+id).click({timeout:5000});
   const rollReady=async()=>page.locator("#dice button.cc-die").first().waitFor({timeout:5000});
   await page.goto("http://127.0.0.1:8000/simulador-combate/",{waitUntil:"domcontentloaded"});
   await select("base-source","practice:furtividade");await select("attribute-source","destreza");await select("discipline-mode","normal");
   await select("stealth-action","hide");await select("stealth-element","agua");await page.locator("#stealth-displaced").check();
   await page.locator("#difficulty").fill("1");
   await page.evaluate(()=>{Math.random=()=>.7;});
   await click("roll");await rollReady();await click("confirm");
   let s=await snap();const hidden=unit(s,"oculto");assert(hidden.stealth,"Ocultação deve persistir");
   assert.equal(hidden.stealth.element,"agua");assert.equal(hidden.stealth.faces.length,2);assert.deepEqual(hidden.stealth.faces,[{sides:10,face:8},{sides:10,face:8}]);
   await select("actor","buscador");await select("target","oculto");await select("base-source","practice:furtividade");await select("attribute-source","destreza");await select("discipline-mode","normal");
   await select("stealth-action","detect");await page.locator("#stealth-compatible").check();
   await page.evaluate(()=>{let n=0;Math.random=()=>n++===0?.7:0;});
   await click("roll");await rollReady();
   s=await snap();assert.equal(unit(s,"buscador").courage,8,"Detecção custa 1 antes da rolagem");
   assert.equal(s.pendingRoll.stealthAction,"detect");const original=s.pendingRoll.rolled[0];
   await page.evaluate(()=>{Math.random=()=>.7;});await click("stealth-reroll");
   s=await snap();assert.equal(s.pendingRoll.stealthRerolled,true);assert.deepEqual(s.pendingRoll.rolled[0],original);
   const other=s.pendingRoll.rolled[1];assert.equal(other.sides,10);assert.equal(other.face,8);
   if(!s.pendingRoll.kept.includes(other.id))await page.locator('[data-die="'+other.id+'"]').click();
   await page.reload({waitUntil:"domcontentloaded"});await rollReady();
   assert.equal(await page.locator("#stealth-reroll").isVisible(),false,"Rerrolagem não pode ser repetida após reload");
   await click("confirm");
   s=await snap();assert.deepEqual(unit(s,"oculto").stealth.locatedBy,["buscador"],"Busca individual não revela aos aliados");
   assert.equal(unit(s,"buscador").courage,8,"Confirmação não repete cobrança");
   assert.equal(unit(s,"oculto").life,hidden.life,"Busca não causa dano");
   assert.equal(s.pendingRoll,null);assert.deepEqual(errs,[],"Sem erros JS em "+viewport.width);
   await page.close();
  }
  console.log("Furtividade E2E: ocultação, custo, reserva, rerrolagem única, reload e localização individual em desktop/mobile.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
