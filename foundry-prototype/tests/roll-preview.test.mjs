import test from "node:test";
import assert from "node:assert/strict";
import {compactRollGroups,retentionCharge} from "../module/roll-preview.mjs";
const d=(key,sides,group="attribute")=>({group,key,sides});
test("agrupa dados e escolhe a maior melhoria, sem elevar equipamento",()=>{
 const base=[d("a",6),d("a",6),d("b",6),d("sword",10,"equipment")];
 const candidates=[{id:"attribute.a",label:"A",plan:{ok:true,pool:[d("a",10),d("a",10),...base.slice(2)]}},{id:"attribute.b",label:"B",plan:{ok:true,pool:[...base.slice(0,2),d("b",10),base[3]]}}];
 const groups=compactRollGroups(base,base,candidates,"");
 assert.equal(groups.find(g=>g.sides===6).count,3);assert.equal(groups.find(g=>g.sides===6).sourceId,"attribute.a");assert.equal(groups.find(g=>g.sides===10).sourceId,"");
 const selected=compactRollGroups(candidates[0].plan.pool,base,candidates,"attribute.a");assert.equal(selected.find(g=>g.sides===10).elevating,true);
});
test("retenção declarada, paga, espiritual e legada",()=>{
 assert.equal(retentionCharge({retentionDeclared:true,extraKeep:1},0),1);
 assert.equal(retentionCharge({retentionDeclared:true,extraKeep:1,retentionPaid:1},1),0);
 assert.equal(retentionCharge({freeExtraKeep:true,extraKeep:1},1),0);
 assert.equal(retentionCharge({extraKeep:2},1),1);
});
