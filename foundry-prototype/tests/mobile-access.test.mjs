import test from "node:test";
import assert from "node:assert/strict";
import {accessibleActors,mobilePosition,openMobileApp,mobileActorChoice,arrangeSessionHeader,isSmallScreenNotice,arrangeSessionPortrait} from "../module/mobile-access.mjs";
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

test("retrato vai para os Atributos no desktop e retorna ao cabeçalho no mobile",()=>{
 const hero={prepend(x){x.parentElement=this;}},attrs={prepend(x){x.parentElement=this;}},portrait={parentElement:hero};
 const root={querySelector:s=>({".codex-portrait-column":portrait,".codex-hero":hero,".codex-attribute-deck":attrs})[s]};
 arrangeSessionPortrait(root,false);assert.equal(portrait.parentElement,attrs);
 arrangeSessionPortrait(root,true);assert.equal(portrait.parentElement,hero);
});
