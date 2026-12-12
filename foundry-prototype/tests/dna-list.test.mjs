import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {groupDNASkills} from "../module/dna-list.mjs";
const rows=[
 {id:"a",name:"Domínio Psíquico",originalName:"Psique",family:"raciais",status:"owned",cost:0},
 {id:"b",name:"Armas Médias",family:"armas",status:"available",cost:1},
 {id:"c",name:"Armas Leves",family:"armas",status:"potential",cost:1},
 {id:"d",name:"Perícia futura",family:"conjuracao",status:"locked",cost:null},
 {id:"e",name:"Legado",family:"desconhecida",status:"owned",cost:0}
];
test("Lista agrupa sem perder IDs e ordena nomes",()=>{
 const groups=groupDNASkills(rows);
 assert.equal(groups.flatMap(g=>g.rows).length,rows.length);
 assert.deepEqual(groups.find(g=>g.id==="armas").rows.map(r=>r.id),["c","b"]);
 assert.equal(groups.find(g=>g.id==="outros").rows[0].id,"e");
});
test("Busca sem acentos, alias e filtros combinados preservam os planos",()=>{
 assert.deepEqual(groupDNASkills(rows,{query:"dominio psiquico"}).flatMap(g=>g.rows).map(r=>r.id),["a"]);
 assert.equal(groupDNASkills(rows,{query:"psique"})[0].rows[0],rows[0]);
 assert.deepEqual(groupDNASkills(rows,{query:"armas",family:"armas",status:"available"}).flatMap(g=>g.rows).map(r=>r.id),["b"]);
 assert.deepEqual(groupDNASkills(rows,{family:"armas",status:"locked"}),[]);
 assert.equal(rows[1].cost,1);
});
test("Controles de ambos os modos são comuns à criação e evolução",()=>{
 const h=readFileSync(new URL("../templates/dna.hbs",import.meta.url),"utf8");
 const section=h.slice(h.indexOf('<section data-dna-panel="map"'),h.indexOf('<footer'));
 assert.match(section,/data-mode="map"/);assert.match(section,/data-mode="list"/);
 assert.match(section,/data-dna-list-family/);assert.match(section,/data-dna-list-status/);
 assert.ok(!section.includes("{{#if draftBuilder}}"));
 const js=readFileSync(new URL("../module/dna.mjs",import.meta.url),"utf8");
 assert.match(js,/planSkillPackage\(system,row.id,\{creationPending\}\)/);
 assert.match(js,/this\.skillPlans\?\.get\(row.id\)/);
});
