import test from "node:test";
import assert from "node:assert/strict";
import {enqueueRoll} from "../module/roll-workflow.mjs";
import {rollNamespace as NS} from "../module/roll-resolution.mjs";
import {manaState,focusManaState} from "../module/conjuration.mjs";

class Collection extends Map{[Symbol.iterator](){return this.values();}find(fn){return [...this.values()].find(fn);}}
function fixture(){
 const flags={},messages=new Collection(),scene={id:"s"},combat={id:"c",started:true,round:1,turn:0,turns:[{},{}],scene};
 const gm={id:"gm",isGM:true,isActiveGM:true},player={id:"p",isGM:false};
 let secret="";
 const game={user:gm,users:[gm,player],scenes:new Map([["s",scene]]),combats:new Collection([["c",combat]]),combat,messages,settings:{get:()=>secret,set:async(_n,_k,v)=>{secret=v;}}};
 const focus={id:"f",name:"Foco de Fogo",type:"equipment",system:{kind:"focus",category:"medio",element:"Fogo",focusCharges:2,quantity:1,weight:"medio",equipped:false},
   toObject(){return {id:this.id,name:this.name,system:structuredClone(this.system)};}};
 const actor={uuid:"Actor.magic-integration",name:"Conjurador",type:"character",items:new Collection([["f",focus]]),
  system:{race:"humano",level:1,attributes:{forca:2,vigor:2,inteligencia:2,destreza:2,influencia:1},knowledges:{},practices:{armas_conjuracao:1},skills:["criar-item-foco-magia","fogo"],memorizedElements:["fogo"],concentrations:[],life:{value:7},courage:10,manaSpent:0,pp:0,pavorLocal:0},
  getFlag:(_n,k)=>flags[k],testUserPermission:u=>u.id===player.id||u.id===gm.id,
  async setFlag(_n,k,v){flags[k]=structuredClone(v);},async unsetFlag(_n,k){delete flags[k];},
  async update(changes){
   for(const [key,value] of Object.entries(changes)){
    if(key==="items"){for(const row of value)Object.assign(this.items.get(row.id).system,row.system);continue;}
    if(key.startsWith("flags."+NS+".")){const k=key.split(".").at(-1);if(k.startsWith("-="))delete flags[k.slice(2)];else flags[k]=structuredClone(value);continue;}
    if(key.startsWith("system.")){const path=key.split(".").slice(1),last=path.pop();let obj=this.system;for(const part of path)obj=obj[part]??={};obj[last]=structuredClone(value);}
   }
  }
 };
 const chat={getSpeaker:()=>({actor:"test"}),async create(data){
  const source=structuredClone(data);
  assert.ok(!messages.has(data._id));
  messages.set(data._id,{source,content:data.content,getFlag:(ns,key)=>source.flags[ns]?.[key],async update(changes){this.content=changes.content;source.content=changes.content;source.flags[NS].castEffect=changes["flags."+NS+".castEffect"];}});
 }};
 const send=(request,user=player)=>enqueueRoll(actor,user,request,{game,chat});
 return {actor,focus,game,combat,flags,messages,gm,player,send};
}
test("conjuração de Fogo com foco: declarar, sortear, manter, publicar, preparar, efetivar, sustentar e recuperar",async()=>{
 const saved={foundry:globalThis.foundry,Roll:globalThis.Roll};
 let serial=0;
 globalThis.foundry={utils:{randomID:()=>String(++serial).padStart(16,"0")}};
 globalThis.Roll=class {constructor(formula){this.formula=formula;this.dice=formula.split(" + ").map(s=>({faces:Number(s.slice(2)),results:[{result:Number(s.slice(2))}]}));}async evaluate(){return this;}toJSON(){return {formula:this.formula,dice:this.dice};}};
 try{
  const f=fixture();
  const start={action:"start",twoStage:true,sceneId:"s",selection:{base:{group:"practice",key:"armas_conjuracao"},second:{group:"attribute",key:"inteligencia"}},options:{mode:"conjuracao",de:1,magicComponents:[{element:"fogo",id:"fogo:2"}],magicFocusUse:{f:2},magicFocusAcceleration:{f:1},magicConcentrate:true}};
  assert.equal((await f.send(start)).started,true);
  const pending=f.flags.pendingRoll,id=pending.id;
  assert.equal(pending.options.magic.turns,1);assert.equal(f.focus.system.focusCharges,0);
  assert.equal(f.actor.system.concentrations[0].state,"rolling");assert.equal(focusManaState(f.actor,f.focus).held,1);
  await f.send({action:"keep",id,ids:pending.dice.slice(0,2).map(d=>d.id)});
  await f.send({action:"confirmKept",id});
  await f.send({action:"finish",id});
  assert.equal(f.flags.pendingRoll,undefined);
  assert.equal(f.flags.casting.id,id);assert.equal(f.actor.system.concentrations[0].state,"preparing");
  assert.equal(f.messages.get(id).getFlag(NS,"rollId"),id);
  await assert.rejects(f.send({action:"resolveCast",id}),/Narrador/);
  await assert.rejects(f.send({action:"resolveCast",id},f.gm),/preparação/);
  f.combat.turn=1;
  await f.send({action:"resolveCast",id},f.gm);
  assert.equal(f.flags.casting,undefined);assert.equal(f.actor.system.concentrations[0].state,"active");
  assert.equal(f.messages.get(id).getFlag(NS,"castEffect"),"activated");
  f.combat.round=2;f.combat.turn=0;
  await f.send({action:"refreshMana",round:2,focusKey:"c:2",turnKey:"c:2:0"},f.gm);
  assert.deepEqual(focusManaState(f.actor,f.focus),{max:2,available:1,held:1,recoverable:0});
  await f.send({action:"endConcentration",id},f.gm);
  assert.deepEqual(focusManaState(f.actor,f.focus),{max:2,available:1,held:0,recoverable:1});
  await f.send({action:"refreshMana",round:3,focusKey:"c:3",turnKey:"c:3:0"},f.gm);
  assert.equal(f.focus.system.focusCharges,2);
 }finally{globalThis.foundry=saved.foundry;globalThis.Roll=saved.Roll;}
});
