import test from "node:test";
import assert from "node:assert/strict";
import {paidFulminante,unpaidFulminante,spendActionResource} from "../module/combat-resources.mjs";
import {readFileSync} from "node:fs";
test("Fulminante pago não é descontado novamente; pendência histórica continua a cobrar",()=>{
 for(const [options,paid,unpaid] of [[{},0,0],[{fulminante:"golpe-fulminante"},0,1],[{fulminante:"golpe-fulminante",fulminantePaid:true},1,0],[{fulminante:false,fulminantePaid:true},0,0]]){
  assert.equal(paidFulminante(options),paid);assert.equal(unpaidFulminante(options),unpaid);
 }
 const actor={type:"character",system:{courage:1},getFlag:()=>null};
 const options={fulminante:"golpe-fulminante",fulminantePaid:true};
 assert.equal(spendActionResource(actor,paidFulminante(options),null)["system.courage"],0);
 actor.system.courage=0;assert.deepEqual(spendActionResource(actor,unpaidFulminante(options),null),{});
});
test("a autoridade aplica pré-pagamento e inclui o custo no teto e no recibo",()=>{
 const source=readFileSync(new URL("../module/roll-resolution.mjs",import.meta.url),"utf8");
 assert.match(source,/fulminantePaid:Boolean\(fulminante\)/);
 assert.match(source,/declaredCost\+paidFulminante\(pending.options\)/);
 assert.match(source,/unpaidFulminante\(o\)\+Number/);
 assert.match(source,/stepPaid\)\)\+paidFulminante\(o\)/);
});
