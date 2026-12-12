import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");
const methods=source.slice(source.indexOf(" static discardRoll(){"),source.indexOf(" static symbolStep("));
const Controller=new Function("return class Controller{"+methods+"}")();
function fixture(){
 const confirmation={hidden:true,dataset:{},scrollIntoView(){},querySelector(){return {focus(){}}}};
 const requests=[];
 const ctx={actor:{isOwner:true},_pending:{id:"roll-1"},_busy:false,element:{querySelector:()=>confirmation},_request:async r=>{requests.push(r);}};
 return {ctx,confirmation,requests,open:()=>Controller.discardRoll.call(ctx),cancel:()=>Controller.cancelDiscardRoll.call(ctx),confirm:()=>Controller.confirmDiscardRoll.call(ctx)};
}
test("descarte exige confirmação inline e não usa DialogV2",async()=>{
 const f=fixture();
 await f.confirm();assert.equal(f.requests.length,0);
 f.open();assert.equal(f.confirmation.hidden,false);assert.equal(f.requests.length,0);
 f.cancel();await f.confirm();assert.equal(f.requests.length,0);
 f.open();await f.confirm();await f.confirm();
 assert.deepEqual(f.requests,[{action:"discard",id:"roll-1"}]);assert.equal(f.confirmation.hidden,true);
 assert.doesNotMatch(methods,/DialogV2\.confirm/);
});
test("descarte ignora confirmação obsoleta, não proprietário, publicação e ocupado",async()=>{
 for(const change of [ctx=>ctx._pending={id:"roll-2"},ctx=>ctx.actor.isOwner=false,ctx=>ctx._pending.publication={},ctx=>ctx._busy=true]){
  const f=fixture();f.open();change(f.ctx);await f.confirm();assert.equal(f.requests.length,0);
 }
});
test("rolador oferece descarte nas duas etapas e confirmação no mesmo popover",()=>{
 const h=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const start=h.indexOf('<div class="codex-roll-surface"');
 const end=h.indexOf('data-sheet-panel="inventory"',start);
 const roll=h.slice(start,end);
 assert.equal((roll.match(/data-action="discardRoll"/g)||[]).length,3);
 assert.match(roll,/data-discard-confirmation hidden/);
 assert.match(roll,/data-action="confirmDiscardRoll"/);
 assert.match(roll,/data-action="cancelDiscardRoll"/);
 assert.match(source,/confirmDiscardRoll:CodexCharacterSheet.confirmDiscardRoll/);
});
