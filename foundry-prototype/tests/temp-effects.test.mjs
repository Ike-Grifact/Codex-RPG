import test from "node:test";
import assert from "node:assert/strict";
import {sourceDice,buildPool,lifeMax,naturalDE,xpLedger,healthByLife,canElevateSource} from "../module/rules.mjs";
import {rollGrade,tempEffectChange,poisonHealthStage} from "../module/temp-effects.mjs";
import {actorData} from "../module/creation.mjs";
const make=(tempEffects={})=>actorData("character",{race:"humano",attributes:{forca:2,vigor:2,agilidade:2},practices:{armas_conjuracao:2},knowledges:{medicina:2},tempEffects}).system;
test("efeitos mudam somente dados, preservando compras e derivados",()=>{
 const base=make(),s=make({blessing:2,affliction:1,trauma:2,numb:1});
 assert.equal(rollGrade(s,"attribute","forca"),3);
 assert.deepEqual(sourceDice("attribute","forca",s),[6,6,6]);
 assert.deepEqual(sourceDice("practice","armas_conjuracao",s),[6]);
 assert.deepEqual(sourceDice("knowledge","medicina",s),[10]);
 assert.equal(s.attributes.forca,2);
 assert.equal(lifeMax(s),lifeMax(base));assert.equal(naturalDE(s),naturalDE(base));assert.deepEqual(xpLedger(s),xpLedger(base));
 const result=buildPool(s,{base:{group:"practice",key:"armas_conjuracao"},second:{group:"attribute",key:"forca"}},{mode:"armas",actionType:"attack",contextApproved:true,step:true,stepDieId:"attribute.forca"});
 assert.deepEqual(result.pool.filter(d=>d.group==="attribute").map(d=>d.sides),[6,6,10]);
 const cap=make({blessing:10});assert.equal(canElevateSource(cap,{group:"attribute",key:"forca"}),false);
});
test("Veneno usa o pior estado e não perde Vida; Runa mantém imunidades",()=>{
 const s=make({poison:5});assert.equal(healthByLife(s,7).id,"ferido");assert.equal(healthByLife(s,5).id,"incapacitado");assert.equal(healthByLife(s,2).id,"inconsciente");
 assert.equal(poisonHealthStage(7,4),0);assert.equal(poisonHealthStage(7,5),1);assert.equal(poisonHealthStage(7,7),2);assert.equal(poisonHealthStage(20,12),3);
 const rune={...s,race:"runa_espinhos",tempEffects:{poison:12,numb:6}};assert.equal(healthByLife(rune,lifeMax(rune)).id,"saudavel");assert.equal(rollGrade(rune,"knowledge","medicina"),2);
 assert.throws(()=>tempEffectChange(rune,"poison",1,12),/indisponível/);
});
test("ajuste valida revisão e não altera atributos ou XP",()=>{
 const s=make({trauma:2});assert.deepEqual(tempEffectChange(s,"trauma",-1,2),{"system.tempEffects.trauma":1});
 assert.throws(()=>tempEffectChange(s,"trauma",1,1),/mudou/);assert.throws(()=>tempEffectChange(s,"trauma",7,2),/inválido/);
});
