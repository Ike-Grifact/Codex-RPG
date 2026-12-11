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

import {spiritualStrengthDice,buildPool} from "../module/rules.mjs";
test("Força espiritual progride até d20 em G11 sem conversão arbitrária",()=>{
 assert.deepEqual(spiritualStrengthDice(3,1),[6,6,10]);
 assert.deepEqual(spiritualStrengthDice(6,3),[12,12,12]);
 assert.deepEqual(spiritualStrengthDice(6,4),[12,12,12]);
 assert.deepEqual(spiritualStrengthDice(6,5),[12,12,20]);
 const s={attributes:{forca:3},practices:{armas_conjuracao:3},skills:["invocar-esfera-espiritual","pugilismo"],spiritualSpheres:{count:1}};
 const plan=buildPool(s,{base:{group:"practice",key:"armas_conjuracao"},second:{group:"attribute",key:"forca"}},{mode:"armas",actionType:"attack",asura:true});
 assert.deepEqual(plan.errors,[]);assert.deepEqual(plan.pool.filter(x=>x.key==="forca").map(x=>x.sides),[6,6,10]);
});
test("Comparação posterior não presume sucesso, falha ou dano",()=>{
 const result=resolveRoll([{id:"a",sides:10,face:9}],["a"],{deDeferred:true,de:null});
 assert.equal(result.ok,true);assert.equal(result.success,null);assert.equal(result.reached,2);assert.equal(result.damage,0);assert.equal(result.comparisonPending,true);
});
