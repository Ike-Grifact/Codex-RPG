import {RACES,raceHeritageRows} from "./races.mjs";

const benefits = {
  humano: [
    ["Perseverança Humana · 0 XP","Rerrole um teste uma vez por descanso longo."],
    ["Fuzileiro · 0 XP","Com a Perícia em Armas de Fogo habilitada, eleve o primeiro dado em mais um Grau. Uma característica própria da arma é gratuita no acerto comum. Efeitos de impacto da munição têm seus custos habituais."]
  ],
  lucker_puro: [
    ["Domínio Psíquico · 0 XP","Reduz em 1 turno a preparação de conjurações exclusivamente de Psique, até o mínimo de zero. Custos e requisitos da magia permanecem."],
    ["Mana Primordial","Domínio Mágico eleva a capacidade base para 2 Manas. Inteligência base G6 acrescenta mais 1."]
  ],
  lucker_sangue: [
    ["Transfusão Sanguinária · 0 XP","Gaste 1 Coragem e consuma 3 marcas elegíveis de sangue inimigo para recuperar 1 Vida. Elemento Sangue e Domínio Mágico são dispensados."]
  ]
};

const progression = {
  humano: [["normal","XP normal","Custos da tabela humana."]],
  lucker_puro: [
    ["discount","XP reduzido","Inteligência e Destreza têm G1 disponível por 0 XP."],
    ["elevated","XP elevado","Força e Atletismo."]
  ],
  lucker_sangue: [
    ["discount","XP reduzido","Vigor e Agilidade têm G1 disponível por 0 XP."],
    ["elevated","XP elevado","Influência e Apresentação."]
  ]
};

const lore = {
  humano_arcano:"Descendente da união de casas humanas e Luckers Puros em Arcanum.",
  humano_hibrido:"Criado artificialmente por magia e modificação genética, com Pedra da Alma implantada no coração."
};
const escapeAttribute = value => String(value).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");

export function heritageCardsMarkup(group, selected, radioName, extraordinary = false) {
  const rows = raceHeritageRows(group);
  if (!rows.length) return "";
  const name = rows[0].name;
  const cards = rows.map(({id,heritage,racial,evolution}) => {
    const bonus = benefits[racial].map(([title,detail])=>'<span><strong>'+title+'</strong><small>'+detail+'</small></span>').join("");
    const xp = progression[evolution].map(([kind,title,detail])=>'<span><strong class="codex-racial-'+kind+'">'+title+'</strong><small>'+detail+'</small></span>').join("");
    return '<label class="codex-heritage-card"><span class="codex-heritage-card-title">'+
      '<input type="radio" name="'+escapeAttribute(radioName)+'" data-race-heritage value="'+id+'"'+(selected===id?" checked":"")+
      ' aria-label="'+heritage+' · Racial '+RACES[racial].name+' e evolução '+RACES[evolution].name+'">'+
      '<strong>'+heritage+'</strong></span>'+
      '<span class="codex-heritage-package"><span class="codex-heritage-label">Bônus racial</span><strong>'+RACES[racial].name+'</strong>'+bonus+'</span>'+
      '<span class="codex-heritage-package"><span class="codex-heritage-label">Evolução de XP</span><strong>'+RACES[evolution].name+'</strong>'+xp+'</span></label>';
  }).join("");
  return '<section class="codex-heritages" aria-label="Herança de '+name+'">'+
    '<div><strong>Herança de '+name+'</strong><p>'+lore[group]+'</p>'+
    (extraordinary ? "<p>Os custos de Aptidão desta ficha seguem a tabela extraordinária de XP.</p>" : "")+'</div>'+
    '<div class="codex-heritage-cards" role="radiogroup" aria-label="Escolha de herança">'+cards+'</div>'+
    (rows.some(row=>row.id===selected) ? "" : '<p role="status">Selecione uma herança para continuar.</p>')+
    '</section>';
}
