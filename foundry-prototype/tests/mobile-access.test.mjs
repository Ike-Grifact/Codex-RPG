import test from "node:test";
import assert from "node:assert/strict";
import {accessibleActors,mobilePosition,openMobileApp,mobileActorChoice,arrangeSessionHeader,isSmallScreenNotice,arrangeSessionPortrait,arrangeSessionToolbar} from "../module/mobile-access.mjs";
test("acesso mobile inclui apenas fichas autorizadas e sem duplicação",()=>{
 const a={uuid:"Actor.a",isOwner:true,sheet:{}},b={uuid:"Actor.b",isOwner:false,sheet:{}},c={uuid:"Actor.c",isOwner:true,sheet:{}};
 assert.deepEqual(accessibleActors({user:{character:a},actors:[a,b,c]},{tokens:{controlled:[{actor:c}]}}),[a,c]);
});
test("reserva rodapé na área disponível",()=>assert.deepEqual(mobilePosition({innerWidth:436,innerHeight:905}),{left:0,top:0,width:436,height:829}));
test("restaura janela minimizada e traz ao primeiro plano",async()=>{
 const calls=[],app={rendered:true,minimized:true,element:{classList:{add:x=>calls.push(x)}},maximize:async()=>calls.push("restore"),setPosition:p=>calls.push(p),bringToFront:()=>calls.push("front")};
 await openMobileApp(app,{innerWidth:436,innerHeight:905});assert.equal(calls[0],"restore");assert.equal(calls.at(-1),"front");
});

test("seleção mobile conserva a ficha escolhida e retorna à primeira se indisponível",()=>{
 const a={uuid:"Actor.a"},b={uuid:"Actor.b"};assert.equal(mobileActorChoice([a,b],b.uuid),b);assert.equal(mobileActorChoice([a],b.uuid),a);assert.equal(mobileActorChoice([],""),null);
});

test("ficha estreita ordena recursos, navegação, conteúdo e atributos; desktop restaura sem duplicação",()=>{
 const node=id=>({id,parentElement:null});
 const top=node("top"),board=node("board"),main=node("main"),attrs=node("attrs"),vitals=node("vitals"),nav=node("nav"),aptitudes=node("aptitudes"),panel=node("panel");
 for(const parent of [top,board,main]){
  parent.children=[];Object.defineProperty(parent,"firstElementChild",{get(){return this.children[0]}});
  const move=(items)=>{for(const item of items){if(item.parentElement)item.parentElement.children=item.parentElement.children.filter(x=>x!==item);item.parentElement=parent;}};
  parent.prepend=function(...items){move(items);this.children.unshift(...items);};
  parent.append=function(...items){move(items);this.children.push(...items);};
 }
 top.prepend(attrs,vitals);main.prepend(nav,panel);board.prepend(aptitudes,main);
 top.querySelector=s=>s===".codex-vitals"?vitals:null;
 board.querySelector=s=>s===".codex-session-aptitudes"?aptitudes:null;
 const root={querySelector:s=>({".codex-session-top":top,".codex-session-board":board,".codex-session-main":main,".codex-sheet-tabs":nav,".codex-attribute-deck":attrs})[s]};
 arrangeSessionHeader(root,true);assert.deepEqual(top.children.map(x=>x.id),["vitals","nav"]);assert.deepEqual(board.children.map(x=>x.id),["main","attrs","aptitudes"]);assert.deepEqual(main.children.map(x=>x.id),["panel"]);
 arrangeSessionHeader(root,true);assert.equal(board.children.length,3);
 arrangeSessionHeader(root,false);assert.deepEqual(top.children.map(x=>x.id),["attrs","vitals"]);assert.deepEqual(board.children.map(x=>x.id),["aptitudes","main"]);assert.deepEqual(main.children.map(x=>x.id),["nav","panel"]);
});
test("oculta apenas o aviso de resolução mínima e conserva demais erros",()=>{
 assert.equal(isSmallScreenNotice("Foundry Virtual Tabletop requires a usable window dimensions of 1024px by 768px or greater. The current dimensions of this window are 436px by 905px."),true);
 assert.equal(isSmallScreenNotice("Error: lost connection to Foundry Virtual Tabletop."),false);
 assert.equal(isSmallScreenNotice("Failed to render texture 1024px by 768px."),false);
 assert.equal(isSmallScreenNotice("Foundry Virtual Tabletop requires a usable window dimensions of 1024px by 768px or greater."),false);
});

test("desktop reúne retrato e identidade à esquerda dos recursos; mobile restaura cabeçalho sem duplicação",()=>{
 const node=id=>({id,parentElement:null,children:[]});
 const root=node("root"),hero=node("hero"),portrait=node("portrait"),identity=node("identity"),top=node("top"),attrs=node("attrs");
 function move(parent,item,before=null){if(item.parentElement)item.parentElement.children=item.parentElement.children.filter(x=>x!==item);item.parentElement=parent;const i=before?parent.children.indexOf(before):0;parent.children.splice(i,0,item);}
 attrs.prepend=x=>move(attrs,x);root.insertBefore=(x,y)=>move(root,x,y);
 move(root,top);move(root,hero,top);move(top,attrs);move(hero,identity);move(hero,portrait);
 root.querySelector=s=>({".codex-hero":hero,".codex-attribute-deck":attrs,".codex-session-top":top})[s];
 arrangeSessionPortrait(root,false);assert.equal(hero.parentElement,attrs);assert.equal(portrait.parentElement,hero);assert.equal(identity.parentElement,hero);
 arrangeSessionPortrait(root,false);assert.deepEqual(attrs.children,[hero]);
 arrangeSessionPortrait(root,true);assert.deepEqual(root.children,[hero,top]);assert.deepEqual(hero.children,[portrait,identity]);assert.equal(attrs.children.length,0);
 arrangeSessionPortrait(root,true);assert.deepEqual(root.children,[hero,top]);
});

test("colunas desktop independentes mantêm recursos e ações juntos; mobile e gestão restauram ordem",()=>{
 const node=id=>({id,parentElement:null,children:[],classList:{values:new Set(),contains(x){return this.values.has(x)},toggle(x,v){v?this.values.add(x):this.values.delete(x)}}});
 const root=node("root"),layout=node("layout"),top=node("top"),board=node("board"),hero=node("hero"),attrs=node("attrs"),vitals=node("vitals"),main=node("main"),nav=node("nav"),aptitudes=node("aptitudes");
 for(const p of [root,layout,top,board,hero,attrs,main]){
  Object.defineProperty(p,"firstElementChild",{get(){return this.children[0]}});
  const detach=x=>{if(x.parentElement)x.parentElement.children=x.parentElement.children.filter(y=>y!==x);x.parentElement=p;};
  p.prepend=(...xs)=>{xs.forEach(detach);p.children.unshift(...xs)};
  p.append=(...xs)=>{xs.forEach(detach);p.children.push(...xs)};
  p.insertBefore=(x,y)=>{detach(x);p.children.splice(p.children.indexOf(y),0,x)};
 }
 root.append(hero,layout);layout.append(top,board);top.append(attrs,vitals);board.append(aptitudes,main);main.append(nav);
 top.querySelector=s=>s===".codex-vitals"?vitals:null;board.querySelector=s=>s===".codex-session-aptitudes"?aptitudes:null;
 root.querySelector=s=>({".codex-session-columns":layout,".codex-session-top":top,".codex-session-board":board,".codex-session-main":main,".codex-sheet-tabs":nav,".codex-attribute-deck":attrs,".codex-hero":hero})[s];
 arrangeSessionHeader(root,false);assert.deepEqual(top.children,[vitals,main]);assert.deepEqual(board.children,[attrs,aptitudes]);assert.ok(layout.classList.contains("is-independent"));
 arrangeSessionHeader(root,false);assert.deepEqual(top.children,[vitals,main]);assert.deepEqual(board.children,[attrs,aptitudes]);
 arrangeSessionHeader(root,true);assert.deepEqual(top.children,[vitals,nav]);assert.deepEqual(board.children,[main,attrs,aptitudes]);assert.deepEqual(root.children,[hero,layout]);assert.ok(!layout.classList.contains("is-independent"));
 arrangeSessionHeader(root,false);board.classList.toggle("is-management",true);arrangeSessionHeader(root,false);assert.deepEqual(top.children,[attrs,vitals]);assert.deepEqual(board.children,[aptitudes,main]);assert.ok(!layout.classList.contains("is-independent"));
 board.classList.toggle("is-management",false);arrangeSessionHeader(root,false);assert.deepEqual(top.children,[vitals,main]);assert.deepEqual(board.children,[attrs,aptitudes]);
});

test("faixa desktop move os mesmos controles e restaura cabeçalho compacto",()=>{const toolbar={hidden:true},brand={},identity={},actions={parentElement:brand},utilities={parentElement:identity};for(const p of [toolbar,brand,identity])p.append=n=>n.parentElement=p;const root={querySelector:s=>({".codex-session-toolbar":toolbar,".codex-brand":brand,".codex-identity":identity,".codex-sheet-actions":actions,".codex-header-utilities":utilities})[s]};arrangeSessionToolbar(root,true);assert.equal(toolbar.hidden,false);assert.equal(actions.parentElement,toolbar);assert.equal(utilities.parentElement,toolbar);arrangeSessionToolbar(root,false);assert.equal(toolbar.hidden,true);assert.equal(actions.parentElement,brand);assert.equal(utilities.parentElement,identity);});
