import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const player=readFileSync(new URL("./app.js",import.meta.url),"utf8");
const latest=[
 {id:"armas-leves",label:"Leves",req:/Disciplina 1/,aff:/armadura Pesada ou Muito Pesada/,guard:/id==="armas-leves"&&disc<1/},
 {id:"armas-medias",label:"Médias",req:/Disciplina 1 e Força 1/,aff:/armadura Média/,guard:/id==="armas-medias"&&\(disc<1\|\|strength<1\)/},
 {id:"armas-pesadas",label:"Pesadas",req:/Disciplina 2 e Força 2/,aff:/armadura Leve ou Muito Leve/,guard:/id==="armas-pesadas"&&\(disc<2\|\|strength<2\)/}
];

for(const skill of latest){
 test("Verbete de Armas "+skill.label+" apresenta benefícios sem repetir o SRD",()=>{
  const text=readFileSync(new URL("../pericias/pericia-em-"+skill.id+".html",import.meta.url),"utf8");
  assert.match(text,new RegExp("<h1>Perícia em Armas "+skill.label+"</h1>"));
  assert.match(text,/<h2>Benefícios<\/h2>/);
  assert.match(text,skill.req);
  assert.match(text,/2 XP/);
  assert.match(text,/1 Coragem/);
  assert.match(text,/Antes de rolar um ataque/);
  assert.match(text,/Coragem é consumida mesmo que o ataque falhe/);
  assert.match(text,/falha não devolve a Coragem/);
  assert.match(text,/Acerto crítico/);
  assert.match(text,/recupera 1 Coragem do custo já pago/);
  assert.match(text,/gratuita no saldo final/);
  assert.match(text,skill.aff);
  assert.match(text,/−1 Antecipar/);
  assert.doesNotMatch(text,/DEFINIDO — SRD|Automatizad[oa] nos roladores|Regra atualizada|Aplicação prática/);
  assert.equal((text.match(/<article class="skill-article">/g)||[]).length,1);
  assert.equal((text.match(/<h2>Benefícios<\/h2>/g)||[]).length,1);
 });
 test("Codex Genético apresenta texto do jogador sem alterar requisitos: "+skill.label,()=>{
  assert.match(player,new RegExp('"'+skill.id+'":\\{'));
  assert.match(player,skill.guard);
  assert.match(player,/O efeito só acontece se acertar, mas a Coragem é gasta mesmo na falha/);
  assert.match(player,/você recupera 1 Coragem que já pagou/);
 });
}

test("Benefícios são exibidos sem duplicar linha de ativação nas três Perícias",()=>{
 assert.match(player,/const PLAYER_SKILL_COPY=\{/);
 assert.match(player,/const playerGuide=playerSkillGuide\(sid\)/);
 assert.match(player,/fp-gene-player-benefits/);
 assert.match(player,/playerGuide\?"":!presentation\|\|presentation\.type==="Pendente"\?'<dt>Ativação/);
 assert.match(player,/guide\?'<div class="fp-skill-quick-benefit"/);
});

const masteryFamilies=["adagas","espadas","machados","martelos","hastes","cajados","arcos","bestas","arremessos","punhos","longo-alcance","armas-fogo"];
test("Todas as Especializações em Armas oferecem os benefícios em linguagem de jogador",()=>{
 assert.match(player,/function playerSkillGuide\(id\)/);
 assert.match(player,/WEAPON_MASTERY_TYPES\.find\(row=>row\.id===id\)/);
 assert.match(player,/const guide=playerSkillGuide\(id\)/);
 assert.match(player,/const playerGuide=playerSkillGuide\(sid\)/);
 for(const family of masteryFamilies){
  const html=readFileSync(new URL("../pericias/maestria-em-"+family+".html",import.meta.url),"utf8");
  assert.match(html,/<h2>Benefícios<\/h2>/,family);
  assert.match(html,/Passiva — sem custo de ativação/,family);
  assert.match(html,/uma de suas características sem gastar Coragem/,family);
  assert.match(html,/declare e pague 1 Coragem antes da rolagem/,family);
  assert.match(html,/recuperação normal do crítico devolve essa Coragem/,family);
  assert.match(html,/A recuperação não é concedida uma segunda vez/,family);
  assert.match(html,/Terceira característica/,family);
  assert.doesNotMatch(html,/DEFINIDO — SRD|<span class="skill-badge">/,family);
 }
 for(const family of ["arcos","bestas","arremessos","longo-alcance"]){
  const html=readFileSync(new URL("../pericias/maestria-em-"+family+".html",import.meta.url),"utf8");
  assert.match(html,/compra permanece bloqueada/,family+" ainda depende dos requisitos autorais");
 }
 const fogo=readFileSync(new URL("../pericias/maestria-em-armas-fogo.html",import.meta.url),"utf8");
 assert.match(fogo,/0 XP para Humanos pela origem/);
 assert.match(fogo,/Perícia em Armas de Fogo/);
 assert.match(fogo,/gratuitamente/); // v0.132: ambas gratuitas ao Humano
});

test("Maças e Clavas redirecionam à Especialização única de Martelos",()=>{
 const html=readFileSync(new URL("../pericias/maestria-em-macas.html",import.meta.url),"utf8");
 assert.match(html,/rel="canonical" href="\.\/maestria-em-martelos\.html"/);
 const unified=readFileSync(new URL("../pericias/maestria-em-martelos.html",import.meta.url),"utf8");
 assert.match(unified,/<h1>Especialização em Armas — Martelos, Maças e Clavas<\/h1>/);
 const catalog=readFileSync(new URL("../pericias/index.html",import.meta.url),"utf8");
 assert.equal((catalog.match(/href="maestria-em-martelos\.html"/g)||[]).length,1);
 assert.doesNotMatch(catalog,/href="maestria-em-macas\.html"/);
});

test("Disciplina Avançada é passiva, mantém aquisição 1 XP e possui texto de jogador",()=>{
 const html=readFileSync(new URL("../pericias/disciplina-avancada.html",import.meta.url),"utf8");
 assert.match(html,/Disciplina 3/);
 assert.match(html,/<dd>1 XP<\/dd>/);
 assert.match(html,/Passiva — sem custo de ativação/);
 assert.match(html,/terceira aptidão pertinente/);
 assert.doesNotMatch(html,/Não especificado|Descrição completa|Aplicação prática/);
 assert.match(player,/"disciplina-avancada":\{\s*type:"Passiva — sem custo de ativação"/);
 assert.match(player,/playerGuide\?\.type/);
 assert.match(player,/guide\?\.type/);
});


test("Manejo Perfeito é passivo, conciso e referencia mecânicas sem tratá-las como Perícias",()=>{
 const html=readFileSync(new URL("../pericias/manejo-perfeito-armas-corpo-a-corpo.html",import.meta.url),"utf8");
 assert.match(html,/Passiva — sem custo de ativação/);
 assert.match(html,/Disciplina Avançada \+ Destreza 2/);
 assert.match(html,/1 XP/);
 assert.match(html,/Vantagem Absoluta \(\+1E\)/);
 assert.match(html,/Golpe Certo \(\+2E no total\)/);
 assert.match(html,/Mecânicas relacionadas/);
 assert.match(html,/href="\.\.\/mecanicas\/golpe-certo\.html"/);
 assert.match(html,/href="\.\.\/mecanicas\/vantagens-e-desvantagens\.html"/);
 assert.doesNotMatch(html,/Descrição completa|Aplicação prática|Sem custo adicional especificado|SRD v0\.87|Arma Certa foi removida/);
 assert.match(player,/"manejo-perfeito":\{\s*type:"Passiva — sem custo de ativação"/);
});


test("Identidade visual e classificação das Perícias",()=>{
 const source=readFileSync(new URL("../assets/skill-presentation.js",import.meta.url),"utf8");const win={};new Function("window",source)(win);
 const {metadata,byId,decorateEscaped}=win.CODEX_SKILL_PRESENTATION;
 const catalog=readFileSync(new URL("../pericias/index.html",import.meta.url),"utf8");const slugs=[...catalog.matchAll(/<h3><a href="([^"/]+)\.html"/g)].map(x=>x[1]);assert.equal(Object.keys(metadata).length,new Set(slugs).size);
 for(const slug of slugs){const m=metadata[slug];assert.ok(m?.type&&m?.cost&&m?.icon,slug);readFileSync(new URL("../assets/icons/codex/"+m.icon+".svg",import.meta.url));}
 assert.equal(byId["manejo-perfeito"].type,"Passiva");assert.equal(byId["disciplina-avancada"].cost,"Sem custo de ativação");assert.equal(byId["armas-leves"].type,"Ativa + benefício passivo");
 for(const slug of ["combate","armas-1","artes-marciais","combinacao-de-fontes","golpe-certo","vantagens-e-desvantagens"])assert.equal(metadata[slug],undefined);
 assert.match(decorateEscaped("+1E e −1A"),/exito\.svg[\s\S]*antecipar\.svg/);assert.match(decorateEscaped("1 XP e 1 Coragem"),/1 XP e [\s\S]*status-coragem\.svg/);assert.equal(decorateEscaped("1 XP"),"1 XP");
 assert.match(player,/skillRuneHTML\(benefit\)/);assert.match(player,/presentation\.cost/);
});


test("Pugilismo: ativa, peso Médio padrão e três pesos disponíveis",()=>{
 const html=readFileSync(new URL("../pericias/pugilismo.html",import.meta.url),"utf8");
 assert.match(html,/<h2>Benefícios<\/h2>/);assert.match(html,/Disciplina 1, Força 2 e Destreza 1/);assert.match(html,/<dd>1 XP<\/dd>/);assert.match(html,/<dd>Ativa<\/dd>/);assert.match(html,/<dd>1 Coragem<\/dd>/);assert.match(html,/peso Médio/);assert.match(html,/Leve ou Pesado/);assert.doesNotMatch(html,/PENDENTE|Aplicação prática|Descrição completa/);
 assert.match(player,/"pugilismo":\{\s*type:"Ativa"/);assert.match(player,/id==="pugilismo"&&\(disc<1\|\|strength<2\|\|dex<1\)/);
 const win={};new Function("window",readFileSync(new URL("../assets/skill-presentation.js",import.meta.url),"utf8"))(win);assert.equal(win.CODEX_SKILL_PRESENTATION.byId.pugilismo.type,"Ativa");assert.equal(win.CODEX_SKILL_PRESENTATION.byId.pugilismo.cost,"1 Coragem");
});

test("Artista Marcial: uma manobra no acerto e sinergia com Pugilismo",()=>{const html=readFileSync(new URL("../pericias/artista-marcial.html",import.meta.url),"utf8");assert.match(html,/Ativa \+ benefício passivo/);assert.match(html,/Empurrar, Agarrar, Derrubar ou Desarmar/);assert.match(html,/sem gastar Coragem adicional/);assert.match(html,/sem exigir crítico/);assert.doesNotMatch(html,/Descrição completa|Aplicação prática/);assert.match(player,/"artista-marcial":\{\s*type:"Ativa \+ benefício passivo"/);});

test("Saque Rápido distingue acesso rápido de inventário",()=>{const html=readFileSync(new URL("../pericias/saque-rapido.html",import.meta.url),"utf8");assert.match(html,/arma de acesso rápido/);assert.match(html,/Sem esse símbolo, aplica-se a Desvantagem Absoluta/);assert.match(html,/dentro do inventário[^<]*Desvantagem Absoluta[^<]*Sem Saque Rápido[^<]*Golpe de Sorte/);assert.match(html,/<dd>1 XP<\/dd>/);assert.match(player,/Arma guardada\. Sacar uma arma de dentro do inventário/);});

test("Golpe Fulminante segue padrão editorial e pagamento antecipado",()=>{const html=readFileSync(new URL("../pericias/golpe-fulminante.html",import.meta.url),"utf8");assert.match(html,/<h2>Benefícios<\/h2>/);assert.match(html,/Disciplina 2, Força 2/);assert.match(html,/Armas Leves, Armas Médias, Armas Pesadas ou Pugilismo/);assert.match(html,/<dd>1 XP<\/dd>/);assert.match(html,/<dd>Ativa<\/dd>/);assert.match(html,/1 Coragem antes de rolar/);assert.match(html,/transferido aos inimigos/);assert.match(html,/5 Coragens por turno/);});


test("Runas sem fundo e dados com contorno em Fulminante e Colossal",()=>{
 const win={};new Function("window",readFileSync(new URL("../assets/skill-presentation.js",import.meta.url),"utf8"))(win);
 const decorate=win.CODEX_SKILL_PRESENTATION.decorateEscaped;
 assert.match(decorate("+1E e 2P"),/status-exito\.svg[\s\S]*status-pavor\.svg/);
 assert.match(decorate("d6 → d10; d12 → 2d12"),/codex-inline-die[\s\S]*<svg[\s\S]*fill="none"[\s\S]*2d12/);
 for(const id of ["exito","antecipar","pavor"]){const svg=readFileSync(new URL("../assets/icons/codex/status-"+id+".svg",import.meta.url),"utf8");assert.doesNotMatch(svg,/<rect|<circle|fill="#/);assert.match(svg,/fill="none"/);}
 for(const slug of ["golpe-fulminante","golpe-colossal","pericia-em-armas-leves","pericia-em-armas-medias","pericia-em-armas-pesadas"]){const html=readFileSync(new URL("../pericias/"+slug+".html",import.meta.url),"utf8");assert.match(html,/Mecânicas relacionadas/);assert.match(html,/caracteristicas-de-combate\.html#armas/);assert.doesNotMatch(html,/Exceção — Cravar/);}
 const mechanics=readFileSync(new URL("../mecanicas/caracteristicas-de-combate.html",import.meta.url),"utf8");
 for(const id of ["armas","cravar","golpes","magias","perfurar","perfurante","ruptura","ruptura-magica"])assert.match(mechanics,new RegExp('id="'+id+'"'));
 assert.match(mechanics,/Perícia em Armas do peso correspondente \(inclusive no crítico\)/);
 assert.match(mechanics,/Ruptura — Água G4 e Terra G2/);
 assert.match(mechanics,/E\+T à Integridade/);
 assert.match(mechanics,/Água G2 congela/);
 assert.doesNotMatch(mechanics,/Água G1 congela|Água G2 causa dano à Vida/);
 assert.doesNotMatch(player,/cravarFree|freeCravarCritical|crítico OU Perícia pertinente/);
});

test("Cravar aplica −1E por arma registrada apenas em Levantar Escudo",()=>{
 assert.match(player,/const shieldCravarPenalty=p\.opts\.shieldRaise&&raisedShield\?\.embeddedWeapon\?1:0;/);
 assert.doesNotMatch(player,/arma cravada: −2E|−2E ao Levantar Escudo/);
});


test("Armas de Longo Alcance: benefício passivo e característica do projétil declarada antes de rolar",()=>{
 const html=readFileSync(new URL("../pericias/pericia-em-armas-de-longo-alcance.html",import.meta.url),"utf8");
 assert.match(html,/<dd>2 XP<\/dd>/);assert.match(html,/Disciplina 1 \+ Destreza 2/);assert.match(html,/Ativa \+ benefício passivo/);assert.match(html,/Passivo — Afinidade de peso/);assert.match(html,/Antes de rolar, declare qual flecha ou virote/);assert.match(html,/falha não devolve a Coragem/);assert.match(html,/sem dano à Vida ou à armadura/);assert.match(html,/Mecânicas relacionadas/);assert.doesNotMatch(html,/Regra atualizada|Funcionamento completo|crítico gratuito/);
 const win={};new Function("window",readFileSync(new URL("../assets/skill-presentation.js",import.meta.url),"utf8"))(win);assert.equal(win.CODEX_SKILL_PRESENTATION.byId["armas-longo-alcance"].type,"Ativa + benefício passivo");assert.equal(win.CODEX_SKILL_PRESENTATION.byId["armas-longo-alcance"].cost,"1 Coragem antes de rolar");
 assert.match(player,/"armas-longo-alcance":\{type:"Ativa \+ benefício passivo"/);assert.match(player,/id==="armas-longo-alcance"&&\(disc<1\|\|dex<2\)/);
 const mechanics=readFileSync(new URL("../mecanicas/vantagens-e-desvantagens.html",import.meta.url),"utf8");assert.match(mechanics,/id="longo-alcance"/);assert.match(mechanics,/<td>Arco Curto<\/td><td>−1A<\/td><td>\+1A<\/td><td>0<\/td>/);
});
