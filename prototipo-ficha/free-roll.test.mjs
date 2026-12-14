import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freePool,freeTotals} from './free-roll.mjs';
const dice=[{id:'a',sides:20,face:20},{id:'b',sides:10,face:9}];
test('Pilha livre: tipos de dado, teto e identificadores únicos',()=>{const p=freePool({4:1,6:1,10:1,12:1,20:1});assert.deepEqual(p.map(d=>d.sides),[4,6,10,12,20]);assert.equal(new Set(p.map(d=>d.id)).size,5);assert.throws(()=>freePool({4:9,20:1}));assert.throws(()=>freePool({4:-1}));});
test('Símbolos fixos, mantidos e conversões',()=>{assert.deepEqual(freeTotals(dice,new Set(['a','b']),[1,1,1],2,1,1),[7,1,1]);assert.deepEqual(freeTotals(dice,new Set(['a']),[0,0,0],1),[4,2,0]);assert.throws(()=>freeTotals(dice,new Set(['a','b']),[0,0,0],1));});
test('Faces iguais ao rolador normal',()=>{const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');const match=app.match(/const FACES=\{[\s\S]*?\n\};/)[0];const faces=JSON.parse(match.slice(match.indexOf('{'),match.lastIndexOf('}')+1).replace(/(\d+):/g,'"$1":'));for(const [s,rows] of Object.entries(faces))for(let i=0;i<rows.length;i++)assert.deepEqual(freeTotals([{id:'a',sides:Number(s),face:i+1}],new Set(['a']),[0,0,0],1),rows[i]);});
