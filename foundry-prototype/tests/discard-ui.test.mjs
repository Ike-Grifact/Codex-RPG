import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");
const methods=source.slice(source.indexOf(" static discardRoll(){"),source.indexOf(" static symbolStep("));
const Controller=new Function("return class Controller{"+methods+"}")();
function fixture(){
 const requests=[];
 const ctx={actor:{isOwner:true},_pending:{id:"roll-1"},_busy:false,_request:async r=>{requests.push(r);ctx._busy=true;}};
 return {ctx,requests,discard:()=>Controller.discardRoll.call(ctx)};
}
test("um clique descarta diretamente; clique durante requisição não repete",async()=>{
 const f=fixture();await f.discard();await f.discard();
 assert.deepEqual(f.requests,[{action:"discard",id:"roll-1"}]);
 assert.doesNotMatch(methods,/DialogV2|confirmation|confirmDiscardRoll/);
});
test("descarte bloqueado sem pendência, proprietário, durante publicação ou ocupado",async()=>{
 for(const change of [ctx=>ctx._pending=null,ctx=>ctx.actor.isOwner=false,ctx=>ctx._pending.publication={},ctx=>ctx._busy=true]){
  const f=fixture();change(f.ctx);await f.discard();assert.equal(f.requests.length,0);
 }
});
test("rolador oferece descarte imediato nas duas etapas sem confirmação adicional",()=>{
 const h=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const start=h.indexOf('<div class="codex-roll-surface"');
 const end=h.indexOf('data-sheet-panel="inventory"',start);
 const roll=h.slice(start,end);
 assert.equal((roll.match(/data-action="discardRoll"/g)||[]).length,3);
 assert.doesNotMatch(roll,/data-discard-confirmation|confirmDiscardRoll|cancelDiscardRoll/);
 assert.doesNotMatch(source,/confirmDiscardRoll|cancelDiscardRoll/);
});
