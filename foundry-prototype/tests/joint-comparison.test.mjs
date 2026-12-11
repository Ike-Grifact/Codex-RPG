import test from "node:test";
import assert from "node:assert/strict";
import {compareJointContributions as compare} from "../module/joint-attack.mjs";
test("ação conjunta soma acerto e converte cada contribuição separadamente",()=>{
 const result=compare({de:20,integrity:0,contributions:[{reached:9,damage:9},{reached:3,damage:3},{reached:9,damage:9}]});
 assert.equal(result.success,true);assert.equal(result.reached,21);assert.equal(result.life,7);
 assert.deepEqual(result.impacts.map(row=>row.life),[3,1,3]);
});
test("Integridade é desgastada em ordem e falha não causa dano",()=>{
 const contributions=[{reached:3,damage:3},{reached:9,damage:9},{reached:9,damage:9}];
 const hit=compare({de:20,integrity:3,contributions});
 assert.deepEqual(hit.impacts.map(row=>row.life),[0,3,3]);
 assert.equal(hit.integrityRemaining,0);assert.equal(hit.life,6);
 const miss=compare({de:22,integrity:3,contributions});
 assert.equal(miss.success,false);assert.equal(miss.integrityRemaining,3);assert.equal(miss.life,0);
});
test("rejeita contribuição incompleta, negativa e quarto participante",()=>{
 for(const contributions of [[{reached:1,damage:1}],[{reached:1,damage:NaN},{reached:2,damage:2}],Array(4).fill({reached:1,damage:1})])
  assert.throws(()=>compare({de:3,integrity:0,contributions}));
});
