import test from "node:test";
import assert from "node:assert/strict";
import {accessibleActors,mobilePosition,openMobileApp,mobileActorChoice} from "../module/mobile-access.mjs";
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
