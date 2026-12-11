import test from "node:test";
import assert from "node:assert/strict";
import {compactRollGroups,retentionCharge,fixedRollAnchor} from "../module/roll-preview.mjs";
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

test("rolador fica acima do dock à esquerda da ficha, não do cursor",()=>{
 assert.deepEqual(fixedRollAnchor({left:0,top:10,right:1128,bottom:834},1128,859),{left:12,bottom:95,width:620,height:722});
 assert.deepEqual(fixedRollAnchor({left:200,top:100,right:780,bottom:700},1200,900),{left:212,bottom:270,width:556,height:498});
 assert.equal(fixedRollAnchor({left:-40,top:0,right:700,bottom:880},1000,800).left,12);
});

import {fixedModifierPreview} from "../module/roll-preview.mjs";
test("prévia fixa distingue soma líquida e origem",()=>{const rows=[{value:-1,symbol:"A",origin:"Saúde: Ferido"},{value:1,symbol:"A",origin:"Vantagem"},{value:2,symbol:"T",origin:"Arma"}];const result=fixedModifierPreview(rows);assert.equal(result.details.length,3);assert.deepEqual(result.totals.map(x=>[x.symbol,x.value]),[["T",2]]);});
