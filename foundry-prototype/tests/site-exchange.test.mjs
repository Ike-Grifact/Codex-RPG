import test from "node:test";
import assert from "node:assert/strict";
import {exportSiteCharacter} from "../module/site-exchange.mjs";
const actor=()=>({_id:"a",type:"character",name:"Eldric",system:{life:{value:2},courage:3,xp:14,creationBudget:15,attributes:{forca:2},skills:["manejo-perfeito"],race:"humano",level:2,spiritualSpheres:{count:1}},flags:{"codex-rpg-foundry":{webSource:{exchangeId:"id-1",legacyXPRefund:4,creationBudgetSnapshot:{attr:3,training:2,skills:1},trade:{stones:[{id:"stone"}]}}}},items:[{_id:"a1",type:"equipment",name:"Armadura",flags:{"codex-rpg-foundry":{webOriginal:{id:"web-id",specificImmunity:"Ar"}}},system:{kind:"armor",quantity:1,grade:1,weight:.5,category:"medio",equipped:true,integrity:{max:8,value:3},properties:[]}},{_id:"b",type:"equipment",name:"Ervas",system:{kind:"resource",quantity:7}}]});
test("identidade, XP, Vida, armadura e saldo retornam no formato web",()=>{
 const input=actor(), before=JSON.stringify(input), r=exportSiteCharacter(input), c=r.character;
 assert.equal(r.schema,"codex-html-playtest-v1"); assert.equal(c.schema,r.schema); assert.equal(c.exchangeId,"id-1");
 assert.equal(c.xpEarned,10); assert.equal(c.legacyXPRefund,4); assert.equal(c.life,2); assert.equal(c.courage,3);
 assert.equal(c.items[0].id,"web-id"); assert.equal(c.items[0].hp,3); assert.equal(c.items[0].specificImmunity,"Ar");
 assert.equal(c.trade.resources.ervas,7); assert.equal(c.trade.resources.comida,0); assert.equal(c.trade.stones[0].id,"stone");
 assert.equal(c.pending,null); assert.equal(JSON.stringify(input),before);
});
test("bloqueia fichas não representáveis sem destruir o original",()=>{
 const input=actor();input.items[0].system.grade=5;
 assert.throws(()=>exportSiteCharacter(input),/limites/);
 input.items[0].system.grade=1; input.system.transformation={kind:"animal"};
 assert.throws(()=>exportSiteCharacter(input),/transformação/);
 input.system.transformation={};input.type="creature";
 assert.throws(()=>exportSiteCharacter(input),/personagens/);
});
test("exportação nativa sem snapshot alerta e não cria recursos",()=>{
 const input=actor();delete input.flags;input.items=[];input.system.creationBudget=20;
 const r=exportSiteCharacter(input);
 assert.equal(r.character.exchangeId,"foundry-a");assert.equal(r.character.trade.resources.ervas,0);
 assert.ok(r.exchange.warnings.some(w=>w.includes("20 XP")));assert.ok(r.exchange.warnings.some(w=>w.includes("snapshot")));
});