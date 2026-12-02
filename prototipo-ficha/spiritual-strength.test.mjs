import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const code=app.slice(app.indexOf("function spiritualStrengthDice("),app.indexOf("function spiritualPool("));
const calc=vm.runInNewContext(code+"\nspiritualStrengthDice");
for(const [g,s,e,w] of [[0,5,0,[6,10,10]],[1,5,0,[10,10,10]],[4,5,0,[12,12,12]],[5,5,0,[12,12,12]],[6,5,0,[12,12,20]],[6,4,0,[12,12,12]],[5,5,1,[12,12,20]],[6,0,0,[10,10,10]],[3,2,0,[6,10,10]],[3,1,0,[6,6,10]]])test(`Força G${g}, ${s} esferas, +${e} externo`,()=>assert.deepEqual(Array.from(calc(g,s,e)),w));
test("sem conversão arbitrária",()=>assert.ok(!app.includes("chosen.sides=20;chosen.asuraSpecial=true")));
