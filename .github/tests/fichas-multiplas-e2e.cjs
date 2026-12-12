const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const URL="http://127.0.0.1:8000/prototipo-ficha/";
const INDEX="codex-rpg-jogadores-index-v1";
const PREFIX="codex-rpg-jogador-ficha-v1:";
const LEGACY="codex-html-ficha-prototipo-v1";

(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1100,height:850}});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(URL,{waitUntil:"domcontentloaded"});
  const selector=page.locator("#player-sheet-select");
  assert.equal(await page.locator("#player-sheets").isVisible(),true);
  assert.equal(await selector.locator("option").count(),1,"uma ficha inicial");
  const firstId=await selector.inputValue();
  await page.locator('[data-wizard-field="name"]').fill("Herói Humano");
  await page.locator('#wizard-controls [data-action="wizard-next"]').click();
  await page.locator('[data-action="wizard-starter-attr"][data-key="forca"]').click();
  await page.locator('[data-action="wizard-starter-training"][data-group="practice"][data-key="atletismo"]').click();
  await page.locator('#wizard-controls [data-action="wizard-next"]').click();
  assert.match(await page.locator("#wizard-summary").innerText(),/12 XP/);
  await page.locator("#start-wizard").click();
  assert.equal(await page.locator("#creation-mode-dialog").isVisible(),true);
  assert.equal(await selector.locator("option").count(),1,"abrir a escolha não cria ficha");
  await page.locator("#creation-mode-cancel").click();
  assert.equal(await selector.inputValue(),firstId);
  await page.locator("#start-wizard").click();
  await page.locator('[data-creation-choice="guided"]').click();
  assert.equal(await selector.locator("option").count(),2);
  const secondId=await selector.inputValue();
  assert.notEqual(firstId,secondId);
  assert.equal(await page.locator('[data-wizard-field="name"]').inputValue(),"");
  assert.match(await page.locator("#wizard-summary").innerText(),/15 XP/);
  await page.locator('[data-race-select]').selectOption("lucker_sangue");
  await page.locator('[data-wizard-field="name"]').fill("Lucker de Teste");
  await page.locator('#wizard-controls [data-action="wizard-next"]').click();
  await page.locator('[data-action="wizard-starter-attr"][data-key="influencia"]').click();
  await page.locator('[data-action="wizard-starter-training"][data-group="practice"][data-key="apresentacao"]').click();
  await page.locator('#wizard-controls [data-action="wizard-next"]').click();
  const luckerSpent=await page.locator("#wizard-summary").innerText();
  assert.match(luckerSpent,/10 XP/,"orçamento racial de Influência e Apresentação elevadas");
  await selector.selectOption(firstId);
  assert.equal(await page.locator('[data-wizard-field="name"]').count(),0,"o rascunho humano restaura a etapa 3");
  assert.match(await page.locator("#wizard-summary").innerText(),/12 XP/);
  assert.match(await selector.locator('option:checked').innerText(),/Herói Humano.*Humano/);
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await selector.inputValue(),firstId,"recarregar mantém a ficha ativa");
  assert.equal(await selector.locator("option").count(),2);
  await selector.selectOption(secondId);
  assert.match(await selector.locator('option:checked').innerText(),/Lucker de Teste.*Lucker de Sangue/);
  assert.match(await page.locator("#wizard-summary").innerText(),/10 XP/);
  await page.locator("#player-sheet-duplicate").click();
  assert.equal(await selector.locator("option").count(),3);
  assert.match(await selector.locator('option:checked').innerText(),/Lucker de Teste \(cópia\)/);
  const duplicateId=await selector.inputValue();
  assert.notEqual(duplicateId,secondId);
  await selector.selectOption(firstId);
  assert.match(await page.locator("#wizard-summary").innerText(),/12 XP/,"importar uma cópia não altera o original");

  const imported={schema:"codex-html-playtest-v1",character:{
   schema:"codex-html-playtest-v1",name:"Runa importada",race:"runa_espinhos",
   runeElements:["fogo","terra"],creationLocked:false,attributes:{vigor:1},practices:{atletismo:1}
  }};
  await page.locator("#import-json").setInputFiles({
   name:"runa.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(imported))
  });
  assert.equal(await selector.locator("option").count(),4,"importação deve adicionar e não substituir");
  assert.match(await selector.locator('option:checked').innerText(),/Runa importada.*Runa Espinhos/);
  const importedId=await selector.inputValue();
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await selector.inputValue(),importedId);
  assert.equal(await selector.locator("option").count(),4);
  assert.equal(await page.locator('[data-race-select]').inputValue(),"runa_espinhos");
  const saved=await page.evaluate(({index,prefix})=>{
   const directory=JSON.parse(localStorage.getItem(index));
   return directory.sheets.map(x=>({id:x.id,name:x.name,character:JSON.parse(localStorage.getItem(prefix+x.id))?.character}));
  },{index:INDEX,prefix:PREFIX});
  assert.equal(saved.length,4);
  assert.equal(saved.find(x=>x.id===firstId).character.race,"humano");
  assert.equal(saved.find(x=>x.id===secondId).character.race,"lucker_sangue");
  assert.equal(saved.find(x=>x.id===importedId).character.race,"runa_espinhos");
  assert.equal(saved.find(x=>x.id===secondId).character.attributes.influencia,1);
  assert.equal(saved.find(x=>x.id===firstId).character.attributes.forca,1);
  page.once("dialog",dialog=>dialog.accept());
  await page.locator("#player-sheet-delete").click();
  assert.equal(await selector.locator("option").count(),3);
  assert.notEqual(await selector.inputValue(),importedId);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),PREFIX+importedId),null);
  await selector.selectOption(firstId);
  assert.match(await selector.locator('option:checked').innerText(),/Herói Humano/);
  assert.deepEqual(errors,[],"erros no console do navegador");
  console.log("PASS jogadores: 4 raças/slots, compras independentes, exportação/reimportação, troca, recarga, importação e exclusão");

  const legacy=await browser.newContext();
  await legacy.addInitScript(({key,index})=>{
   if(!localStorage.getItem(index)&&!localStorage.getItem(key)){
    localStorage.setItem(key,JSON.stringify({
     schema:"codex-html-playtest-v1",name:"Ficha histórica",race:"humano",
     attributes:{forca:1},practices:{atletismo:1},creationLocked:false
    }));
   }
  },{key:LEGACY,index:INDEX});
  const previous=await legacy.newPage();
  await previous.goto(URL,{waitUntil:"domcontentloaded"});
  assert.equal(await previous.locator("#player-sheet-select option").count(),1);
  assert.equal(await previous.locator('[data-wizard-field="name"]').inputValue(),"Ficha histórica");
  assert.ok(await previous.evaluate(key=>localStorage.getItem(key),LEGACY),"backup legado deve permanecer");
  await previous.locator("#start-wizard").click();
  await previous.locator('[data-creation-choice="guided"]').click();
  const oldId=await previous.evaluate(index=>JSON.parse(localStorage.getItem(index)).sheets.find(x=>x.name==="Ficha histórica").id,INDEX);
  await previous.locator("#player-sheet-select").selectOption(oldId);
  // A seleção por texto deve retornar ao personagem migrado.
  assert.equal(await previous.locator('[data-wizard-field="name"]').inputValue(),"Ficha histórica");
  console.log("PASS migração da ficha histórica sem exclusão da chave original");
  const npc=await legacy.newPage();
  await npc.goto(URL+"?npc=1",{waitUntil:"domcontentloaded"});
  assert.equal(await npc.locator("#player-sheets").isHidden(),true,"NPC tem armazenamento separado");
  await legacy.close();
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const m=await mobile.newPage();
  await m.goto(URL,{waitUntil:"domcontentloaded"});
  assert.equal(await m.locator("#wizard-content").locator("section").first().getAttribute("aria-label"),"Modo de criação");
  await m.locator('[data-wizard-field="name"]').fill("Original");
  const mSelector=m.locator("#player-sheet-select"),originalId=await mSelector.inputValue();
  await m.locator("#start-wizard").click();
  assert.equal(await m.locator("#creation-mode-dialog").isVisible(),true);
  const bounds=await m.locator("#creation-mode-dialog").boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=390,"modal cabe no celular");
  await m.locator('[data-creation-choice="advanced"]').click();
  const advancedId=await mSelector.inputValue();
  assert.notEqual(advancedId,originalId);
  assert.equal(await m.locator('#wizard-steps button').count(),4);
  assert.match(await m.locator("#wizard-summary").innerText(),/15 XP/);
  await m.locator('[data-wizard-field="name"]').fill("Avançado");
  await m.locator('#wizard-controls [data-action="wizard-next"]').click();
  assert.match(await m.locator("#wizard-content").innerText(),/Construa seu Aprendiz/);
  await m.reload({waitUntil:"domcontentloaded"});
  assert.equal(await m.locator('#wizard-steps button').count(),4);
  await m.locator("#reset-builder").click();
  assert.equal(await m.locator("#creation-mode-warning").isVisible(),true);
  await m.keyboard.press("Escape");
  assert.equal(await m.locator("#creation-mode-dialog").isVisible(),false);
  assert.equal(await mSelector.inputValue(),advancedId);
  assert.equal(await m.locator('#wizard-steps button').count(),4);
  await m.locator("#reset-builder").click();
  await m.locator('[data-creation-choice="guided"]').click();
  assert.equal(await mSelector.inputValue(),advancedId,"reiniciar preserva o ID");
  assert.equal(await mSelector.locator("option").count(),2,"reiniciar não cria outra ficha");
  assert.equal(await m.locator('#wizard-steps button').count(),5);
  assert.equal(await m.locator('[data-wizard-field="name"]').inputValue(),"");
  await mSelector.selectOption(originalId);
  assert.equal(await m.locator('[data-wizard-field="name"]').inputValue(),"Original");
  await mobile.close();
  // Ficha de exemplo concluída: duas colunas de atalhos e controles sem nova rodada na área de rolagem.
  await page.locator("#demo-load").click();
  assert.equal(await page.locator("#play-skill-panel").isVisible(),true);
  const quickGrid=page.locator("#play-talents .fp-play-talent-grid");
  assert.equal(await quickGrid.locator(".fp-gear-elements #equipped-shortcuts").count(),1);
  assert.equal(await quickGrid.locator(".fp-gear-elements #owned-elements").count(),1);
  assert.equal(await quickGrid.locator(":scope > #play-skill-panel").count(),1);
  assert.equal(await page.locator(".fp-side-column #composer-panel").count(),1);
  const gearRect=await quickGrid.locator(".fp-gear-elements").boundingBox();
  const skillRect=await quickGrid.locator("#play-skill-panel").boundingBox();
  assert.ok(skillRect.x>gearRect.x+gearRect.width-1,"Perícias à direita de equipamentos e elementos");
  assert.ok(Math.abs(skillRect.y-gearRect.y)<3,"as duas colunas começam juntas");
  const composerRect=await page.locator("#composer-panel").boundingBox();
  assert.ok(composerRect.x>=skillRect.x+skillRect.width-1,"Preparação fica à direita das Perícias");
  await page.locator('#equipped-shortcuts [data-action="repertoire-roll"]').first().click();
  const weaponShortcut=page.locator('#equipped-shortcuts [data-action="repertoire-roll"]').first();
  assert.equal(await weaponShortcut.getAttribute("aria-pressed"),"true");
  assert.equal(await weaponShortcut.locator(".fp-gear-mark").isVisible(),true);
  assert.equal(await page.locator(".fp-prepared-gear,.fp-adjust-gear,#composer-content [data-option='equipmentId']").count(),0,"sem repetição de equipamento");
  await weaponShortcut.hover();
  assert.equal(await page.locator("#fp-quick-skill-tooltip").isVisible(),true);
  await weaponShortcut.click();
  assert.equal(await weaponShortcut.getAttribute("aria-pressed"),"false");
  await weaponShortcut.click();
  assert.equal(await weaponShortcut.getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator('[data-roll-extras] .fp-roll-extras-heading').innerText(),"Coragem e modificadores");
  assert.equal(await page.locator('[data-option="extraKeep"]').isVisible(),true,"retenção disponível sem expandir");
  assert.equal(await page.locator('[data-option="stepSourceId"]').count(),0,"elevação não repete seletor");
  const preview=page.locator(".fp-preview-dice");
  const firstDie=preview.locator('[data-action="preview-elevate"]').first();
  const sourceId=await firstDie.getAttribute("data-id");
  const sourceDice=preview.locator('[data-id="'+sourceId+'"]');
  const beforeDice=await sourceDice.count(),beforeCourage=await page.locator("#courage-text").innerText();
  await firstDie.click();
  assert.ok(await sourceDice.count()>=1);
  assert.equal(await sourceDice.first().getAttribute("aria-pressed"),"true");
  assert.equal(await preview.locator(".fp-preview-cost img").count(),1,"um custo por fonte");
  assert.equal(await preview.locator(".fp-preview-static[data-action]").count(),0);
  assert.equal(await page.locator("#courage-text").innerText(),beforeCourage,"preparar não gasta recurso");
  await sourceDice.first().click();
  assert.equal(await sourceDice.count(),beforeDice);
  assert.equal(await sourceDice.first().getAttribute("aria-pressed"),"false");
  assert.equal(await page.locator(".fp-workspace [data-action='advance-round']").count(),0);
  await page.locator('[data-vital-open="courage"]').click();
  assert.equal(await page.locator("#fp-vital-tooltip [data-action='advance-round']").isVisible(),true);
  await page.locator("#fp-vital-tooltip [data-action='advance-round']").click();
  await page.locator('#sheet-navigation [data-sheet-page="evolution"]').click();
  assert.equal(await page.locator("#owned-skills").isVisible(),true);
  await page.locator('#sheet-navigation [data-sheet-page="genetic"]').click();
  await page.locator("#gene-owned-toggle").click();
  assert.equal(await page.locator("#gene-list").isVisible(),true);
  assert.equal(await page.locator("#gene-map").isVisible(),true);
  // Técnica selecionada no grimório, custo apenas previsto; desmarcação e limpeza sincronizadas.
  const fighter={schema:"codex-html-playtest-v1",character:{schema:"codex-html-playtest-v1",name:"Teste grimório",race:"humano",creationLocked:true,xpEarned:80,courage:10,
   attributes:{forca:2,destreza:2},practices:{armas_conjuracao:2},skills:["armas-medias","golpe-fulminante"],
   items:[{id:"espada-teste",name:"Espada de treinamento",type:"arma",weight:"medio",grade:1,qty:1,equipped:true,max:0,hp:0}]}};
  await page.locator("#import-json").setInputFiles({name:"grimorio.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fighter))});
  await page.locator('#equipped-shortcuts [data-action="repertoire-roll"]').first().click();
  const technique=page.locator('#play-skills [data-quick-toggle][data-id="golpe-fulminante"]');
  assert.equal(await technique.getAttribute("aria-pressed"),"false");
  const courageBefore=await page.locator("#courage-text").innerText();
  await technique.hover();
  assert.equal(await page.locator("#fp-quick-skill-tooltip").isVisible(),true);
  assert.match(await page.locator("#fp-quick-skill-tooltip").innerText(),/Golpe Fulminante/);
  await technique.click();
  assert.equal(await technique.getAttribute("aria-pressed"),"true");
  assert.equal(await technique.locator('.fp-quick-selected-mark img').isVisible(),true);
  assert.equal(await page.locator('#composer-content [data-option="fulminante"]').inputValue(),"golpe-fulminante");
  assert.equal(await page.locator(".fp-selected-techniques").count(),0);
  assert.equal(await page.locator("#courage-text").innerText(),courageBefore);
  await technique.click();
  assert.equal(await technique.getAttribute("aria-pressed"),"false");
  assert.equal(await page.locator('#composer-content [data-option="fulminante"]').inputValue(),"");
  await technique.click();
  await page.locator('#composer-content [data-action="clear"]').click();
  assert.equal(await technique.getAttribute("aria-pressed"),"false");
  await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
