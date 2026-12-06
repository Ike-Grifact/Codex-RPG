import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const code=app.slice(app.indexOf("function spiritualStrengthDice("),app.indexOf("function spiritualPool("));
const calc=vm.runInNewContext(code+"\nspiritualStrengthDice");
for(const [g,s,e,w] of [[0,5,0,[6,10,10]],[1,5,0,[10,10,10]],[4,5,0,[12,12,12]],[5,5,0,[12,12,12]],[6,5,0,[12,12,20]],[6,4,0,[12,12,12]],[5,5,1,[12,12,20]],[6,0,0,[10,10,10]],[3,2,0,[6,10,10]],[3,1,0,[6,6,10]]])test(`Força G${g}, ${s} esferas, +${e} externo`,()=>assert.deepEqual(Array.from(calc(g,s,e)),w));
test("sem conversão arbitrária",()=>assert.ok(!app.includes("chosen.sides=20;chosen.asuraSpecial=true")));

const keepCode=app.slice(app.indexOf("function keepLimit("),app.indexOf("const CRITICAL_FACES="));
for(const level of [1,5,10,20])for(const opts of [{},{extraKeep:true},{asura:true},{sphereShot:true},{asura:true,extraKeep:true},{sphereShot:true,extraKeep:true}])test(`Retenção espiritual Gnível ${level}: ${JSON.stringify(opts)}`,()=>{const state={level,spiritualSpheres:{count:3}};const m=vm.runInNewContext(keepCode+";({strikeKeepLimit,retentionCourage,consumeStrikeSpheres})",{state});const spiritual=!!(opts.asura||opts.sphereShot);assert.equal(m.strikeKeepLimit(opts),Math.min(4,(level>=10?3:2)+(spiritual||opts.extraKeep?1:0)));assert.equal(m.retentionCourage(opts),Number(!!opts.extraKeep&&!spiritual));m.consumeStrikeSpheres(state,{...opts,spiritualVersion:1});assert.equal(state.spiritualSpheres.count,spiritual?0:3);});

test("ordem autoral de Psíquico e Esferas",()=>{const graph=readFileSync(new URL("./gene-graph.js",import.meta.url),"utf8");assert.ok(graph.includes('"id":"psiquico","label":"PSÍQUICO E ESFERAS","skills":'+JSON.stringify(["invocar-esfera-espiritual","absorver-esferas","impacto-psiquico","disparo-esferas-espirituais","passo-etereo"])));});
