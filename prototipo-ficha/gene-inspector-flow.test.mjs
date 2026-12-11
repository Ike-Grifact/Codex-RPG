import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8'),graph=readFileSync(new URL('./gene-graph.js',import.meta.url),'utf8');
test('aquisição no topo e preservação explícita de câmera e rolagem',()=>{assert.match(app,/fp-gene-purchase-top[^\n]+skillButton/);assert.match(app,/renderAfterGenePurchase\(\);save\(\);toast\("Evolução confirmada/);assert.match(app,/restoreCamera\(\$\(activeMap\),camera\)/);assert.match(graph,/window\.CodexGeneGraph=\{render,zoom,captureCamera,restoreCamera\}/);assert.match(app,/handle\.setPointerCapture\(event\.pointerId\)/);});
