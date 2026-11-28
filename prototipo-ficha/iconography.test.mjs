import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";

const root=dirname(fileURLToPath(import.meta.url));
const icons=join(root,"../assets/icons/codex");
const graph=readFileSync(join(root,"gene-graph.js"),"utf8");
const app=readFileSync(join(root,"app.js"),"utf8");
const html=readFileSync(join(root,"index.html"),"utf8");
const css=readFileSync(join(root,"styles.css"),"utf8");
const names=readdirSync(icons).filter(x=>x.endsWith(".svg")).sort();

test("Atlas contém armas, armaduras, elementos, constelações e indicadores",()=>{
 assert.ok(names.length>=50,"O atlas deve preservar os 50 ícones-base e admitir novos SVGs");
 for(const status of ["coragem","movimento","peso","balanco","inventario"]){
  assert.ok(names.includes("status-"+status+".svg"),"Falta ícone de "+status);
 }
 for(const prefix of ["arma-","armadura-","elemento-","categoria-","magia-","status-"]){
  assert.ok(names.some(x=>x.startsWith(prefix)),prefix);
 }
 for(const filename of names){
  const source=readFileSync(join(icons,filename),"utf8");
  assert.match(source,/<svg\s/);
  assert.match(source,filename==="status-de.svg"?/viewBox="0 0 22\.02 39\.15"/:/viewBox="0 0 64 64"/);
  assert.match(source,/<title(?:\s[^>]*)?>[^<]+<\/title>|aria-label="[^"]+"/,"Nome acessível: "+filename);
  assert.match(source,/<(?:path|circle|ellipse|line|polyline|polygon|rect)\b/,"Geometria vetorial: "+filename);
  assert.match(source,/\b(?:stroke|fill)="(?:#[0-9A-Fa-f]{3,8}|currentColor)"/,"Cor vetorial: "+filename);
  assert.doesNotMatch(source,/<script\b|<foreignObject\b|\bonload\s*=/i);
 }
});

test("DE mescla três runas e tem exclusivamente o azul de Ansuz",()=>{
 const de=readFileSync(join(icons,"status-de.svg"),"utf8");
 const antecipar=readFileSync(join(icons,"status-antecipar.svg"),"utf8");
 assert.match(de,/<title[^>]*>Dificuldade de Êxito<\/title>/);
 // Versão vetorizada atual: preservar a silhueta das três runas sem dependência da fonte.
 assert.match(de,/<path d="M20\.11,27\.79l/);
 assert.doesNotMatch(de,/<text\b|<tspan\b|font-family/);
 assert.deepEqual([...new Set([...de.matchAll(/#[0-9A-Fa-f]{6}/g)].map(x=>x[0]))],["#2369BB"]);
 assert.match(antecipar,/Antecipar — Ansuz ᚨ/);
 assert.match(antecipar,/stroke="#2369BB"/);
});

test("Cada categoria do mapa tem seu SVG de constelação",()=>{
 const section=graph.slice(graph.indexOf("const GENE_CONSTELLATIONS=["),graph.indexOf("function position("));
 const ids=[...section.matchAll(/\{id:"([^"]+)",label:/g)].map(x=>x[1]);
 assert.ok(ids.length>=12,"Todas as 12 constelações-base permanecem, mesmo com novos ramos");
 for(const id of [...ids,"outros"])assert.ok(existsSync(join(icons,"categoria-"+id+".svg")),id);
 assert.match(graph,/class="fp-gene-constellation-icon"/);
});

test("Os ícones de Perícias usados no mapa correspondem a arquivos reais",()=>{
 const section=graph.slice(graph.indexOf("const GENE_SKILL_PICTOGRAMS="),graph.indexOf("const GENE_CONSTELLATIONS="));
 const assets=[...section.matchAll(/"[^"]+":"([^"]+)"/g)].map(x=>x[1]);
 assert.ok(assets.length>=20);
 for(const id of assets)assert.ok(existsSync(join(icons,id+".svg")),id);
 assert.match(graph,/class="fp-gene-skill-pictogram"/);
 assert.match(graph,/pointer-events="none"/);
});

test("Vida, Integridade e DE estão integradas sem substituir IDs da ficha",()=>{
 for(const [id,cl,asset] of [
  ["life-text","fp-icon-life","status-vida.svg"],
  ["de-label","fp-icon-de","status-de.svg"],
  ["armor-integrity-text","fp-icon-integrity","status-integridade.svg"]
 ]){
  assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes(cl),cl);
  assert.ok(css.includes(asset),asset);
 }
});

test("Cada elemento selecionável mostra seu SVG, inclusive Psíquico",()=>{
 const start=app.indexOf("const CODEX_SKILL_ICONS=Object.freeze({");
 const end=app.indexOf("function codexItemIconId(",start);
 assert.ok(start>=0&&end>start,"Mapa de ícones não encontrado");
 const mappings=app.slice(start,end);
 for(const [id,icon] of [
  ["psiquico","elemento-psiquico"],["fogo","elemento-fogo"],
  ["agua","elemento-agua"],["vento","elemento-ar"],["terra","elemento-terra"],
  ["sagrado","elemento-sagrado"],["veneno","elemento-veneno"],
  ["sangue","elemento-sangue"],["trevas","elemento-trevas"]
 ]){
  assert.ok(mappings.includes('"'+id+'":"'+icon+'"'),"Ícone ausente no mapa: "+id);
  assert.ok(existsSync(join(icons,icon+".svg")),"Arquivo SVG ausente: "+icon);
 }
 const psychic=readFileSync(join(icons,"elemento-psiquico.svg"),"utf8");
 assert.match(psychic,/stroke="#C6AB77"/);
 assert.match(psychic,/fill="none"/);
 assert.doesNotMatch(psychic,/<text|font-family/);
 assert.ok(app.includes("codexSkillIcon(id)+'</span><span class=\"fp-element-label\""),"Botão elemental precisa incluir o SVG");
 assert.ok(app.includes("codexSkillIcon(chosen)+'</span><span>Conjurar"),"Título do compositor precisa incluir o SVG");
 assert.ok(css.includes("#composer-content .fp-magic-heading"),"Ícone de magia precisa de estilo no rolador");
});

test("Pictogramas de nós coloridos do Codex Genético são brancos",()=>{
 const whiteRule=/\.fp-gene-skill:is\(\.is-owned,\.is-available,\.is-potential\) \.fp-gene-skill-pictogram\s*\{\s*filter:brightness\(0\) invert\(1\);\s*opacity:1;/;
 assert.match(css,whiteRule,"Filtragem de branco só nos ícones dos nós coloridos");
 assert.ok(!css.includes(".fp-gene-skill.is-locked .fp-gene-skill-pictogram{filter:brightness(0) invert(1)"),
  "Nós bloqueados devem preservar contraste atenuado");
 assert.match(html,/styles\.css\?v=\d{8}-[a-z0-9-]+/,
  "CSS do criador deve ter versão de cache para atualizar a interface");
 assert.match(graph,/class="fp-gene-skill-pictogram"/,"Os ícones permanecem SVG no mapa");
});


test("Livro do Jogador inicia pelas regras, não por avisos de versões revogadas",()=>{
 const book=readFileSync(join(root,"../livro.html"),"utf8");
 const source=readFileSync(join(root,"../docs/livro-do-jogador.md"),"utf8");
 const historical=readFileSync(join(root,"../docs/arquivo-editorial-livro-do-jogador.md"),"utf8");
 assert.match(book,/<div class="book-content(?: reading-edition)?">\s*(?:<div class="reading-part"[^>]*>[\s\S]*?<\/div>\s*)?<section id="filosofia">/);
 const intro=book.slice(book.indexOf('<main id="conteudo">'),book.indexOf('<section id="filosofia">'));
 assert.doesNotMatch(intro,/SRD v0\.|atualização\s*\d|em revisão\)/i);
 assert.doesNotMatch(book,/18 XP compartilhados|Muito Leve 0, Leve 7/); // Referências de fonte no corpo são permitidas; abertura já é verificada.
 assert.match(book,/Você começa com 15 XP compartilhados/);
 for(const [name,de,integrity] of [["Leve","0",4],["Média","−1",8],["Pesada","−2",12]])assert.ok(book.includes(name+'</td><td><strong>'+de+'</strong></td><td><strong>'+integrity+'</strong></td>'),"Tabela vigente v0.151: "+name);
 assert.match(book,/DE natural = mínimo\(8; 2 \+ piso\(\(Agilidade \+ Vigor\)\/2\)\)/);
 assert.match(book,/O teto absoluto de 9/);
 assert.match(source,/^# Codex RPG — Livro do Jogador\s+Descubra um mundo[\s\S]*?## Parte I — Aprendendo a jogar\s+### Bem-vindo ao Codex RPG/);
 assert.doesNotMatch(source.slice(0,700),/Errata|Histórico superado|SRD v0\./);
 assert.match(historical,/Arquivo histórico de desenvolvimento/);
 assert.match(historical,/Revisão de playtest|Atualização normativa/);
 const ids=[...book.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,"Cada seção precisa ter ID exclusivo");
 for(const id of ["filosofia","dados","criacao","coragem","combate","conjuracao","armas"])
  assert.ok(ids.includes(id),"Capítulo de "+id+" precisa continuar acessível");
});
