import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const app=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
const src=app.match(/const RESOURCES=[^\n]+;/)[0]+"\n"+app.slice(app.indexOf("function hasTradeSeal("),app.indexOf("function releasedTradeLoad("))+app.slice(app.indexOf("function manualTradeDebit("),app.indexOf("function spendManualVT("));
const {manualTradeDebit,walletValue,resourceWeight}=new Function(src+"\nreturn {manualTradeDebit,walletValue,resourceWeight};")();
const make=(seal=25,ervas=5)=>({trade:{seal,resources:{ervas,espolios:0,couro:0,comida:0,minerios:0},manualSpent:0,purchases:[]},items:[{id:"arma"}]});
test("desconto manual usa selo primeiro, conserva carga fixa e não cria compra",()=>{
 const s=make();Object.assign(s.trade,manualTradeDebit(10,s));assert.equal(walletValue(s),20);assert.equal(resourceWeight(s),1);assert.equal(s.trade.seal,15);assert.equal(s.trade.manualSpent,10);assert.equal(s.items.length,1);assert.equal(s.trade.purchases.length,0);
});
test("desconto atravessa selo e recursos, permite zerar e recusa valores inválidos",()=>{
 const s=make(3,5);Object.assign(s.trade,manualTradeDebit(5,s));assert.equal(s.trade.seal,0);assert.equal(s.trade.resources.ervas,3);assert.equal(resourceWeight(s),.8);
 const old=JSON.stringify(s);for(const n of [0,-1,1.5,NaN,4])assert.throws(()=>manualTradeDebit(n,s));assert.equal(JSON.stringify(s),old);
 Object.assign(s.trade,manualTradeDebit(3,s));assert.equal(walletValue(s),0);assert.equal(resourceWeight(s),.5);assert.equal(s.trade.manualSpent,8);
});
test("legado sem selo, persistência e interface",()=>{
 const s=make(null,5);delete s.trade.manualSpent;Object.assign(s.trade,manualTradeDebit(2,s));assert.equal(s.trade.seal,null);assert.equal(resourceWeight(s),.3);assert.equal(s.trade.manualSpent,2);
 assert.match(app,/rawTrade\.manualSpent/);assert.match(app,/state\.trade\.collected\|\|state\.trade\.manualSpent/);assert.match(html,/data-action="trade-reduce"/);
});
