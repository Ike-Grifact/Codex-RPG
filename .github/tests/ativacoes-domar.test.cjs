const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");
const oldCost=/1\s*PP\s*(?:ou|\/)\s*2\s*Coragens\b/i;
const paidPerks=[
 "artista-marcial","disparo-fulminante","disparo-multiplo","disparo-violento",
 "golpe-baixo","golpe-colossal","golpe-fulminante","pericia-em-armas-de-fogo",
 "pericia-em-armas-de-longo-alcance","pericia-em-armas-leves",
 "pericia-em-armas-medias","pericia-em-armas-pesadas",
 "pericia-em-arremesso-de-armas","pericia-em-manejo-duplo","pugilismo"
];
test("15 verbetes respeitam seus custos específicos, sem PP legado",()=>{
 for(const name of paidPerks){
  const page=read("pericias/"+name+".html");
  assert.equal(oldCost.test(page),false,name+" apresenta custo antigo");
  if(["pericia-em-armas-leves","pericia-em-armas-medias","pericia-em-armas-pesadas"].includes(name)){
   // Verbetes revisados: custo fica junto ao benefício, não em quadro duplicado.
   assert.match(page,/Antes de rolar[^<]*1 Coragem/i,name+" deve indicar custo antes da rolagem");
   assert.match(page,/Coragem é consumida mesmo que o ataque falhe/i,name+" deve manter o custo na falha");
   assert.match(page,/Acerto crítico[\s\S]*?recupera 1 Coragem/i,name+" deve indicar a recuperação no crítico");
   assert.match(page,/gratuita no saldo final/i,name+" deve indicar custo líquido zero");
  }else if(name==="pericia-em-armas-de-fogo"){
   assert.match(page,/Passiva \+ ativação de impacto/i);
   assert.match(page,/efeitos especiais de impacto da munição, declare e pague 1 Coragem antes de rolar/i);
   assert.match(page,/falha não devolve o gasto/i);
  }else if(name==="pericia-em-manejo-duplo"){
   assert.match(page,/<dt>Custo de ativação<\/dt><dd>Custos das técnicas declaradas/i);
   assert.match(page,/duas técnicas compatíveis em uma única ação e rolagem/i);
  }else{
   assert.match(page,/<dt>Custo de ativação<\/dt>\s*<dd>1 Coragem/i,name+" deve indicar custo revisado");
  }
  assert.doesNotMatch(page,/1\s*PP\b/i,name+" não deve manter PP revogado");
 }
 assert.equal(oldCost.test(read("pericias/index.html")),false);
});
test("Domar Media inclui Domar Pequena sem mudar XP e Domar Grande",()=>{
 const html=read("pericias/domar-criatura-media.html");
 assert.match(html,/Domar Criatura Pequena/);
 assert.match(html,/1 XP/);
 assert.match(read("docs/srd-continuidade-v0.52.md"),/Domar Criatura Pequena já adquirida/);
 const js=read("prototipo-ficha/app.js");
 assert.match(js,/id==="domar-criatura-media"&&!has\("domar-criatura-pequena"\)/);
 assert.match(js,/s:domar-criatura-pequena/);
});
test("Livro do Jogador explica conjuração livre e custos atuais sem erratas de PP",()=>{
 const full=read("livro.html");
 const review=full.indexOf('<div class="codex-review-source">');
 assert.ok(review>0,"O inventário histórico Em revisão continua separado");
 const book=full.slice(0,review);
 assert.doesNotMatch(book,/1\s*PP\s*(?:ou|\/)\s*2\s*Coragens\b/i);
 assert.doesNotMatch(book,/2 Coragens por criação/i);
 assert.match(book,/Magias são descritas na hora, sem lista fechada ou slots de feitiços/i);
 assert.match(book,/a memorização se refere aos elementos disponíveis, não a magias individuais/i);
 assert.match(book,/Declare o efeito e gaste 1 Coragem antes da rolagem para tentar ativá-lo/i);
});
test("Olhos de Águia permanece passiva sem gasto de Coragem",()=>{
 const html=read("pericias/olhos-de-aguia.html");
 assert.match(html,/Passiva — sem custo de ativação/);
 assert.match(html,/8 metros/);
 assert.match(read("criar-conflito/rules.mjs"),/olhos-de-aguia/);
});
