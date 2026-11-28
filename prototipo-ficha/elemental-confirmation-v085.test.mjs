import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const root=dirname(fileURLToPath(import.meta.url));
const read=path=>readFileSync(join(root,path),"utf8");
const srd=read("../docs/srd-continuidade-v0.85.md");
const previous=read("../docs/srd-continuidade-v0.84.md");
const rework=read("../docs/srd-continuidade-v0.185.md");
const latest=read("../docs/srd-continuidade-v0.194.md");
const book=read("../docs/livro-do-jogador.md");
const editorialHistory=read("../docs/arquivo-editorial-livro-do-jogador.md");
const app=read("app.js");
const entry=slug=>read("../pericias/"+slug+".html");

test("v0.85: resistência racial usa o coeficiente elemental padrão sem apagar Pavor",()=>{
 assert.match(srd,/0,5 de dano elemental/);
 assert.match(srd,/0 dano elemental/);
 assert.match(srd,/Pavor \*\*não desaparece\*\*/);
 assert.match(srd,/2P em 1E/);
 assert.match(book,/cada E do ataque vale 0,5 de dano e cada T vale 0 dano desse elemento/);
 assert.match(book,/sem apagar o Temor e suas consequências/);
 assert.match(app,/Resistência elemental padrão contra o elemento escolhido/);
 assert.match(app,/Arredondamento geral ainda pendente/);
 assert.match(previous,/PENDENTE — resistência do Escudo Rúnico/,"Histórico v0.84 preservado");
});

test("v0.85: Ácido compartilha o custo e as habilitações normais da mistura",()=>{
 for(const literal of ["1 Antecipar (1A)","Improviso Elemental","Maestria Elemental","+1 Coragem por elemento elevado","1A + 2 Coragens","queimadura, em lugar de Sangramento"]){
  assert.ok(srd.includes(literal),"Regra da mistura: "+literal);
 }
 assert.match(srd,/matriz geral dos dois elementos misturados/);
 // v0.185/v0.194 substituem os antigos graus, custos e Improviso.
 for(const slug of ["pericia-em-elemento-fogo","pericia-em-elemento-veneno"]){
  const html=entry(slug);
  assert.match(html,/G5[\s\S]*?Maestria/);
  assert.match(html,/Ácido[\s\S]*?queimadura[\s\S]*?dano/);
 }
 const master=entry("maestria-elemental"),extraction=entry("improviso-elemental");
 assert.match(master,/ambos os elementos devem estar habilitados/);
 assert.match(master,/custo de mistura 1A/);
 assert.match(master,/Habilita G5/);
 assert.match(latest,/G5 ainda está em revisão/);
 assert.match(extraction,/Gaste 1 Coragem para extrair um elemento realmente disponível na cena/);
 assert.match(extraction,/não concede sua propriedade especial, dados extras, bônus passivo de Antecipar/);
 assert.match(book,/Ácido \(Fogo\s*\+\s*Veneno\).*um acúmulo pela queimadura de Queimar/);
 assert.match(app,/ownsSkill\("mestre"\)/); // implementação legada ainda não migrada

});

test("v0.85: curvas de Ar consomem a distância somada dos trechos do Grau",()=>{
 for(const [g,meters] of [[1,4],[2,8],[3,16]]){
  assert.ok(srd.includes(meters+" metros (G"+g+")"),"Grau e metros vigentes");
 }
 assert.match(srd,/3 m e 5 m, percorre \*\*8 m no total/);
 assert.match(srd,/não atravessa parede sólida/i);
 assert.match(book,/somar percurso real, não atravessar paredes/);
 const ar=entry("pericia-em-elemento-ar");
 assert.match(ar,/<td>G2<\/td><td>[^<]*até 4 m/);
 assert.match(ar,/<td>G3<\/td><td>Deslocamentos até 8 m/);
 assert.match(ar,/<td>G4<\/td><td>Deslocamentos até 12 m/);
 assert.match(rework,/deslocados para G2\/G3\/G4: até 4\/8\/12 m/);
 assert.match(app,/soma dos trechos dentro da metragem do Grau/);
 const allowed=(segments,max)=>segments.reduce((total,s)=>total+s,0)<=max;
 assert.equal(allowed([3,5],8),true);
 assert.equal(allowed([3,6],8),false);
});

test("Livro ensina resistência e preserva referências de versões no arquivo editorial",()=>{
 assert.match(srd,/SUBSTITUÍDO/);
 assert.match(srd,/PENDENTE SOMENTE COMO REGRA GERAL/);
 assert.match(book,/Escudo Rúnico \(Escudo Arcano racial\) \+ um elemento/);
 assert.match(editorialHistory,/Continuidade v0\.85/,"As decisões datadas ficam somente no arquivo editorial");
 assert.match(book,/Escudo Rúnico \(Escudo Arcano racial\) \+ um elemento/);
 assert.match(app,/registro manual/i);
 assert.match(entry("pericia-em-elemento-ar"),/Fôlego.*ainda exigem fechamento/);
 assert.match(rework,/recuperação de Fôlego/); // não inventar benefício enquanto pendente
 assert.ok(!srd.includes("dois elementos gratuitos"));
});

 test("v0.185: Ar conserva deslocamento 4/8/12 nos novos G2/G3/G4 e elevação limitada ao resultado",()=>{
 const ar=readFileSync(new URL("../pericias/pericia-em-elemento-ar.html",import.meta.url),"utf8");
 assert.match(ar,/<td>G2<\/td><td>Puxar, empurrar, elevar e autoempurrar até 4 m/);
 assert.match(ar,/<td>G3<\/td><td>Deslocamentos até 8 m/);
 assert.match(ar,/<td>G4<\/td><td>Deslocamentos até 12 m/);
 assert.match(ar,/Elevação por ataque segue resultado válido e limite do efeito/);
 assert.doesNotMatch(ar,/16 m/);
 });
