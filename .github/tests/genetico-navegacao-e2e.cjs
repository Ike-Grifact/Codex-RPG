const { chromium } = require('playwright');
const assert = (test, msg) => {if(!test)throw new Error(msg)};
const cam = async map => map.evaluate(root=>{
 const text=root.querySelector('.fp-gene-viewport').getAttribute('transform');
 const m=/translate\(([-.\d]+) ([-.\d]+)\) scale\(([-.\d]+)\)/.exec(text);
 if(!m)throw new Error('Transform inválido: '+text);
 return {x:Number(m[1]),y:Number(m[2]),zoom:Number(m[3])};
});
const pointInSvg=async(map,x,y)=>map.evaluate((root,coord)=>{
 const svg=root.querySelector('svg'),point=svg.createSVGPoint();
 point.x=coord.x;point.y=coord.y;
 const out=point.matrixTransform(svg.getScreenCTM().inverse());
 return {x:out.x,y:out.y};
},{x,y});
const checkGeneSpacing=async(map,phase)=>map.evaluate(root=>{
 const svg=root.querySelector(".fp-gene-overview"),vb=svg.viewBox.baseVal;
 // A janela de zoom usa viewBox reduzido; o plano virtual inteiro fica no rect de fundo.
 const canvasHeight=Number(svg.querySelector(":scope > rect")?.getAttribute("height"))||vb.height;
 const nodes=[...root.querySelectorAll(".fp-gene-skill,.fp-gene-card")].map(node=>{
  const b=node.getBBox();
  return {id:node.getAttribute("data-gene-id"),skill:node.classList.contains("fp-gene-skill"),
   x:b.x,y:b.y,right:b.x+b.width,bottom:b.y+b.height};
 });
 const collisions=[],outside=[];
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i];
  if(a.x<-.5||a.right>vb.width+.5||a.y<-.5||a.bottom>canvasHeight+.5)outside.push(a.id);
  for(let j=i+1;j<nodes.length;j++){
   const b=nodes[j];
   if(!(a.skill||b.skill))continue;
   const xx=Math.min(a.right,b.right)-Math.max(a.x,b.x);
   const yy=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y);
   if(xx>2&&yy>2)collisions.push(a.id+" × "+b.id);
  }
 }
 const skills=nodes.filter(x=>x.skill);
 const families=[...root.querySelectorAll(".fp-gene-constellation")].map(n=>n.getAttribute("data-gene-family"));
 const placements=Object.fromEntries([...root.querySelectorAll(".fp-gene-skill")].map(n=>
  [n.getAttribute("data-gene-id"),n.getAttribute("data-gene-family")]));
 return {skills:skills.length,collisions:collisions.slice(0,10),outside,families,placements,
  furthest:Math.max(0,...skills.map(x=>x.bottom)),width:vb.width,height:canvasHeight};
}).then(result=>{
 assert(result.skills>0,phase+": nenhum nó de Perícia visível");
 assert(!result.collisions.length,phase+": Perícias sobrepostas "+result.collisions.join(", "));
 assert(!result.outside.length,phase+": Perícias fora do SVG "+result.outside.join(", "));
 return result;
});
const create=async page=>{
 await page.goto('http://127.0.0.1:8000/prototipo-ficha/',{waitUntil:'domcontentloaded'});
 await page.locator('[data-wizard-field="name"]').fill('Navegador do Codex');
 await page.locator('#wizard-controls [data-action="wizard-next"]').click();
 await page.locator('[data-action="wizard-starter-attr"][data-key="forca"]').click();
 await page.locator('[data-action="wizard-starter-training"][data-group="practice"][data-key="atletismo"]').click();
 await page.locator('#wizard-controls [data-action="wizard-next"]').click();
 await page.waitForSelector('#wizard-content .fp-merchant');
 await page.locator('#wizard-controls [data-action="wizard-next"]').click();
 await page.locator('#wizard-content [data-action="wizard-mode"][data-mode="genetic"]').click();
 await page.waitForSelector('#gene-builder-map .fp-gene-nav-float');
};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const desktop=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];
  desktop.on('pageerror',e=>errors.push(e.message));
  await create(desktop);
  const map=desktop.locator('#gene-builder-map');
  const initialDesktop=await cam(map);
  // Não reservar lacunas para Perícias bloqueadas, nem sobrepor nós.
  const normal=await checkGeneSpacing(map,"Caminhos atuais");
  if(normal.skills<=18)assert(normal.furthest<1850,"Constelações visíveis excessivamente distantes: "+JSON.stringify(normal));
  await desktop.locator('#wizard-content [data-action="gene-future"].fp-gene-future-float').click();
  const all=await checkGeneSpacing(map,"Ramificações futuras");
  assert(all.skills>=normal.skills,"Alternar ramificações futuras reduziu os nós");
  assert(all.families.length>=10,"Constelações temáticas ausentes: "+JSON.stringify(all.families));
  const expected={terra:"artesao",fogo:"artesao",agua:"artesao",vento:"artesao",sagrado:"artesao",veneno:"artesao",sangue:"artesao",trevas:"artesao",
   "pericia-druidica":"conjuracao","improviso":"conjuracao","mestre":"conjuracao",
   "transformacao-elemental":"conjuracao","mudanca-elemental":"conjuracao","sentido-elemental":"conjuracao",
   "domar-criatura-grande":"influencia","montar":"influencia","pericia-montaria":"influencia","montaria-epica":"influencia",
   "disparo-tatico":"disparos","armas-fogo":"disparos","saque-rapido":"disparos",
   "medicina-avancada":"conhecimentos-avancados","criar-antidoto":"alquimia",
   "furtividade-avancada":"furtividade","invocacao-elemental":"conjuracao","corpo-fechado":"recuperacao","dilema":"recuperacao"};
  for(const [id,family] of Object.entries(expected))
   assert(all.placements[id]===family,"Constelação incorreta: "+id+" -> "+all.placements[id]);
  const placement=await map.evaluate(root=>{
   const bounds=el=>{const b=el.getBBox();return {x:b.x,y:b.y,width:b.width,height:b.height};};
   const boxes=Object.fromEntries([...root.querySelectorAll(".fp-gene-constellation")].map(g=>[g.dataset.geneFamily,bounds(g.querySelector("rect"))]));
   const point=(id,family)=>{const n=root.querySelector('.fp-gene-skill[data-gene-id="'+id+'"][data-gene-family="'+family+'"] .fp-gene-dot');return {x:Number(n.getAttribute("cx")),y:Number(n.getAttribute("cy"))};};
   const source=(id)=>bounds(root.querySelector('.fp-gene-card[data-gene-id="'+id+'"]'));
   return {boxes,knowledge:source("know:protecao"),practice:source("practice:atletismo"),top:source("attr:forca"),bottom:source("attr:vigor"),
    prov:point("provocacao-sofisticada","influencia"),mount:point("montar","influencia"),domar:point("domar-criatura-pequena","influencia"),
    saque:point("saque-rapido","armas"),golpe:point("golpe-fulminante","armas"),pug:point("pugilismo","armas"),art:point("artista-marcial","armas"),leves:point("armas-leves","armas"),pesadas:point("armas-pesadas","armas"),colossal:point("espalhar-golpe","armas")};
  });
  const {boxes,knowledge,practice,top,bottom,prov,mount,domar,saque,golpe,pug,art,leves,pesadas,colossal}=placement;
  for(const id of ["escudos","alquimia","conhecimentos-avancados"])assert(boxes[id].x+boxes[id].width<knowledge.x,id+" não está à esquerda");
  for(const id of ["atletismo","armas","disparos","psiquico","conjuracao","furtividade","artesao","apresentacao","coleta"])assert(boxes[id].x>practice.x+practice.width,id+" não está à direita");
  assert(boxes.raciais.y+boxes.raciais.height<top.y,"Raciais não estão acima");
  for(const id of ["recuperacao","influencia"])assert(boxes[id].y>bottom.y+bottom.height,id+" não está abaixo");
  assert(boxes.armas.y<boxes.psiquico.y&&boxes.psiquico.y<boxes.conjuracao.y,"Psíquico deve ficar entre corpo a corpo e conjuração");
  assert(prov.y<mount.y&&mount.y<domar.y,"Influência deve seguir provocação, montaria, domar");
  assert(pug.y===art.y&&pug.x<art.x&&art.y<leves.y,"Pugilismo e Artista Marcial na primeira linha");
  assert(leves.y===pesadas.y&&pesadas.y===saque.y&&pesadas.x<saque.x&&saque.y<golpe.y,"Armas e Saque Rápido na segunda linha");
  assert(golpe.y===colossal.y&&golpe.x<colossal.x,"Golpes na terceira linha");
  // Domar e Druídica são Perícias separadas, sem aresta de progressão entre elas.
  const druidDomarEdges=await map.evaluate(root=>[...root.querySelectorAll(".fp-gene-skill-link")].filter(edge=>{
   const a=edge.getAttribute("data-gene-from"),b=edge.getAttribute("data-gene-to");
   return (a==="pericia-druidica"&&b?.startsWith("domar-")) ||
     (b==="pericia-druidica"&&a?.startsWith("domar-"));
  }).length);
  assert(druidDomarEdges===0,"O mapa ainda liga Druídica a Domar");
  const fogoIcon=map.locator('.fp-gene-skill[data-gene-id="fogo"] image.fp-gene-skill-pictogram');
  const levesIcon=map.locator('.fp-gene-skill[data-gene-id="armas-leves"] image.fp-gene-skill-pictogram');
  assert(await fogoIcon.count()===1,"Ícone elemental não aparece em Fogo");
  assert(await levesIcon.count()===1,"Ícone de armas não aparece em Armas Leves");
  assert(await fogoIcon.getAttribute("width")==="32","Ícone elemental deveria ter 32 unidades");
  assert(await levesIcon.getAttribute("width")==="32","Ícone de arma deveria ter 32 unidades");
  await desktop.locator('#wizard-content [data-action="gene-future"].fp-gene-future-float').click();
  await checkGeneSpacing(map,"Caminhos restaurados");
  await map.scrollIntoViewIfNeeded();
  const box=await map.boundingBox();
  assert(box&&box.height>=450&&box.height<=1100,'Mapa não é uma janela fixa: '+JSON.stringify(box));
  const x=box.x+box.width*.33,y=box.y+box.height*.42;
  const p=await pointInSvg(map,x,y),a=await cam(map);
  await desktop.mouse.move(x,y);await desktop.mouse.wheel(0,-245);
  const b=await cam(map),q=await pointInSvg(map,x,y);
  assert(b.zoom>a.zoom,'Roda do mouse não aproxima');
  assert(Math.hypot((p.x-a.x)/a.zoom-(q.x-b.x)/b.zoom,
       (p.y-a.y)/a.zoom-(q.y-b.y)/b.zoom)<1,
       'Zoom não mantém o ponto do cursor: '+JSON.stringify({a,b,p,q}));
  // Voltar à vista inicial antes de pegar o nó: o zoom anterior pode levá-lo para fora da janela.
  await desktop.locator('#gene-builder-map [data-gene-nav="0"]').click();
  const attr=desktop.locator('#gene-builder-map .fp-gene-card[data-gene-id="attr:forca"]');
  const attrBox=await attr.boundingBox();
  assert(attrBox,'Nó Força não está visível para arraste');
  const before=await cam(map);
  await desktop.mouse.move(attrBox.x+attrBox.width*.45,attrBox.y+attrBox.height*.50);
  await desktop.mouse.down();
  await desktop.mouse.move(attrBox.x+attrBox.width*.45+95,attrBox.y+attrBox.height*.50+66,{steps:8});
  await desktop.mouse.up();
  const after=await cam(map);
  assert(Math.hypot(after.x-before.x,after.y-before.y)>80,
     'Arrastar em cima de um nó não deslocou o grafo');
  assert(await desktop.locator('#gene-builder-detail').isHidden(),
     'O arraste selecionou Perícia indevidamente');
  assert((await desktop.locator('#wizard-summary').innerText()).includes('15 XP'),
     'O arraste alterou os investimentos');
  await desktop.locator('#gene-builder-map [data-gene-nav="0"]').click();
  assert(Math.abs((await cam(map)).zoom-initialDesktop.zoom)<.01,'Centralizar não recuperou zoom inicial no desktop');
  await desktop.locator('#gene-builder-map [data-gene-nav="1"]').click();
  assert((await cam(map)).zoom>initialDesktop.zoom+.01,'Botão flutuante + não aplicou zoom');
  await desktop.locator('#gene-builder-map [data-gene-nav="-1"]').click();
  assert(Math.abs((await cam(map)).zoom-initialDesktop.zoom)<.01,'Botão flutuante − não restaurou o zoom inicial');
  await map.focus();
  await desktop.keyboard.press('ArrowRight');
  assert((await cam(map)).x<0,'Tecla de direção não moveu o mapa');
  assert(!errors.length,'Erros Javascript no desktop: '+errors.join(' | '));
  console.log('PASS Desktop: zoom ancorado no mouse, arraste sobre nó, botões e teclado');

  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const mobile=await ctx.newPage(),merrors=[];
  mobile.on('pageerror',e=>merrors.push(e.message));
  await create(mobile);
  const m=mobile.locator('#gene-builder-map');
  await checkGeneSpacing(m,"Layout móvel");
  await m.scrollIntoViewIfNeeded();
  const rect=await m.boundingBox();
  assert(rect&&rect.width<=390&&rect.height>=390&&rect.height<600,
    'Mapa móvel excede viewport: '+JSON.stringify(rect));
  assert(await m.evaluate(el=>getComputedStyle(el).touchAction)==='none',
    'Touch-action não suporta gesto móvel personalizado');
  const first=await cam(m);
  assert(first.zoom>=1.8,'Zoom móvel inicial não é legível: '+first.zoom);
  const centerX=rect.x+rect.width/2,centerY=rect.y+rect.height/2;
  const session=await ctx.newCDPSession(mobile);
  const pt=(id,x,y)=>({id,x,y,radiusX:2,radiusY:2,force:1});
  const send=async(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const scrollBefore=await mobile.evaluate(()=>scrollY);
  await send('touchStart',[pt(1,centerX-35,centerY),pt(2,centerX+35,centerY)]);
  for(let i=1;i<=5;i++)await send('touchMove',[
   pt(1,centerX-35-i*13,centerY-i*2),pt(2,centerX+35+i*13,centerY+i*2)
  ]);
  await send('touchEnd',[]);
  const pinched=await cam(m);
  assert(pinched.zoom>first.zoom+.3,
    'Pinça de dois dedos não ampliou mapa: '+JSON.stringify({first,pinched}));
  const scrollAfter=await mobile.evaluate(()=>scrollY);
  assert(Math.abs(scrollBefore-scrollAfter)<4,
    'Pinça rolou a página em vez do mapa');
  const beforePan=await cam(m);
  await send('touchStart',[pt(3,centerX,centerY)]);
  for(let i=1;i<=5;i++)await send('touchMove',[pt(3,centerX-8*i,centerY+15*i)]);
  await send('touchEnd',[]);
  const afterPan=await cam(m);
  assert(Math.hypot(afterPan.x-beforePan.x,afterPan.y-beforePan.y)>70,
    'Arrastar com um dedo não deslocou o grafo');
  await mobile.evaluate(()=>{
    window.__geneTapTrace=[];
    const btn=document.querySelector('#gene-builder-map [data-gene-nav="0"]');
    for(const kind of ['pointerdown','pointerup','touchstart','touchend','click'])
      btn.addEventListener(kind,()=>window.__geneTapTrace.push(kind),true);
  });
  await mobile.locator('#gene-builder-map [data-gene-nav="0"]').tap();
  const resetMobile=await cam(m);
  const tapTrace=await mobile.evaluate(()=>window.__geneTapTrace);
  assert(Math.abs(resetMobile.zoom-first.zoom)<.01,
    'Centralizar não restaurou zoom móvel adequado: '+JSON.stringify({resetMobile,tapTrace}));
  assert(!merrors.length,'Erros Javascript no celular: '+merrors.join(' | '));
  console.log('PASS Mobile: pinça, um dedo arrasta, botões e zoom inicial legível');
  await ctx.close();
 } finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
