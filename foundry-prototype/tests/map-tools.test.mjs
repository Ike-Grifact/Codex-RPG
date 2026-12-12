import test from "node:test";
import assert from "node:assert/strict";
import {regionShape,mapMarkerData} from "../module/map-tools.mjs";
test("regiões v14: escalas e formatos consultivos",()=>{assert.equal(regionShape("circle",3,0,0,100).radius,300);assert.equal(regionShape("cone",4.5,0,53.13,100).angle,53.13);assert.equal(regionShape("line",8,1,0,100).height,100);assert.throws(()=>regionShape("cone",4,0,360,100));assert.throws(()=>regionShape("rectangle",2,0,0,100));});
test("marcador usa referência, não copia recursos",()=>{assert.deepEqual(mapMarkerData("Actor.a",{id:"cast",skill:"invocacao-elemental",state:"active",integrity:4}),{actorUuid:"Actor.a",recordId:"cast",kind:"invocacao-elemental"});assert.throws(()=>mapMarkerData("Actor.a",{id:"cast",skill:"invocacao-elemental",state:"preparing"}));});

import {hasMapWeaponRange} from "../module/equipment-logic.mjs";
test("alcance visual não é exibido para corpo a corpo",()=>{assert.equal(hasMapWeaponRange({kind:"weapon",range:1,properties:["Cortante"]}),false);assert.equal(hasMapWeaponRange({kind:"weapon",range:12,properties:["À distância"]}),true);assert.equal(hasMapWeaponRange({kind:"firearm",range:8}),true);});
