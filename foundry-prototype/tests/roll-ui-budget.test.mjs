import test from "node:test";
import assert from "node:assert/strict";
import {symbolBudget,symbolStep} from "../module/roll-ui-budget.mjs";
import {resolveRoll} from "../module/rules.mjs";
test("Contadores compartilham A, inclusive a reserva do aliado e da mistura",()=>{
 const dice=[{id:"a",sides:10,face:9},{id:"b",sides:10,face:9}],kept=["a","b"];
 const p={cancelP:0,convertPairs:0},score=()=>resolveRoll(dice,kept,p);
 assert.equal(symbolBudget(p,score()).available,2);
 assert.equal(symbolStep(p,score(),"cancelP",1),1);
 p.cancelP=1;assert.equal(symbolStep(p,score(),"convertPairs",1),null);
 p.passAllyId="ally";assert.equal(symbolBudget(p,score()).available,0);
 assert.equal(symbolStep(p,score(),"cancelP",1),null);
 assert.equal(symbolStep(p,score(),"cancelP",-1),0);
 delete p.passAllyId;p.cancelP=0;
 assert.equal(symbolStep(p,score(),"convertPairs",1),1);
 p.magicMixA=1;assert.equal(symbolStep(p,score(),"convertPairs",1),null);
 assert.equal(symbolStep(p,score(),"other",1),null);
});
test("Temor de ocultação não é anulável pelo contador",()=>{
 const p={concealed:true};const s=resolveRoll([{id:"a",sides:10,face:8}],["a"],p);
 assert.equal(s.p,1);assert.equal(s.cancelableP,0);assert.equal(symbolStep(p,s,"cancelP",1),null);
});
