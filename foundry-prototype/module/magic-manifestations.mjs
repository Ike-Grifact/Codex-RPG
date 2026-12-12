// Catálogo de manifestações do criador oficial, revisão 10ffc911 de 09/12/2026.
const MAGIC_MANIFESTATIONS={
 psiquico:[[1,"Pulso Psíquico"],[2,"Mentalismo"],[2,"Ilusão"]],
 vento:[[1,"Disparo de Vácuo"],[2,"Elevação"],[3,"Rajada Direcionada"],[4,"Tornado"]],
 fogo:[[1,"Queimar"],[2,"Incendiar"],[3,"Incinerar"],[4,"Derreter"]],
 agua:[[1,"Dano convencional"],[2,"Congelar"],[2,"Descongelar"],[3,"Cortar"],[3,"Derrubar"],[4,"Perfurar"]],
 terra:[[1,"Manipulação Sísmica",6],[2,"Prender",0],[2,"Derrubar",1],[2,"Cravar",2],[2,"Deslocar",3],[2,"Ruptura",4],[2,"Moldar",7],[3,"Sentido Sísmico",5]],
 veneno:[[1,"Manipular"],[2,"Modificar"]],
 sagrado:[[1,"Apaziguar Temor",3],[2,"Conversão Sagrada",0],[3,"Bênção",2]],
 trevas:[[1,"Penumbra",5],[2,"Assombrar",6],[3,"Amplificação Sinistra",1],[4,"Divisão das Sombras",2],[5,"Aflição",3]],
 sangue:[[1,"Seta de Sangue",5],[2,"Explosão de Coágulos",6],[3,"Hemorragia Traumática",7],[4,"Fio de Sangue",8]]
};
// Aplicações transcritas das tabelas de manifestações de livro.html (08/12/2026).
const MAGIC_MANIFESTATION_EFFECTS={
 "psiquico": [
  "Atrair, repelir, levitar, arremessar e manipular matéria. Peso Leve; ampliação da intensidade em revisão.",
  "Investigar informações, Perícias e conhecimentos de outra criatura.",
  "Alterar a percepção de outra criatura."
 ],
 "vento": [
  "Empurrar ou puxar até 4 m.",
  "Levanta um corpo Médio; cada E excedente sobre T aumenta a altura em metros. Acima de 4 m, alvo pode testar para reduzir dano de queda. Base e procedimento exatos em revisão.",
  "Duas rajadas ou uma com controle preciso de direção, como em L.",
  "Manifestação circular e vácuo; empurrar ou puxar até 8 m, sem levantar automaticamente."
 ],
 "fogo": [
  "Alvo único; manifestação ofensiva convencional.",
  "Área de 3 × 3 m.",
  "Área de 3 × 3 m; dano ampliado à Integridade.",
  "Área de 3 × 3 m; propriedade destrutiva superior."
 ],
 "agua": [
  "Dano convencional.",
  "Congelar para conter ou remover congelamento.",
  "Congelar para conter ou remover congelamento.",
  "Cortar aplica Sangrando.",
  "Derrubar aplica Caído.",
  "Aplicar perfuração."
 ],
 "terra": ["Move rochas, modifica terreno, desloca 1 m em qualquer direção ou arremessa rocha Média.","Restringe pelo terreno.","Aplica Caído.","Aplica Cravar.","Desloca pelo terreno.","E+T como dano à Integridade, sem ignorar armadura.","Sustenta estrutura de 1 m de altura e 40 cm de largura e comprimento; divide, cria pilares, cobertura, escalada, projeção ou enterra. Unidade cm em conferência.","Detecta vibrações em 18 × 18 m."],
 "veneno": [
  "Manipular substância venenosa disponível.",
  "Alterar propriedades do veneno; parâmetros em revisão."
 ],
 "sagrado": ["+1A na próxima rolagem.","Converte 1T em 1E de aliado próximo ao atacar inimigo próximo dele, ou aliado próximo do conjurador.","Usa Influência; custa 1 Coragem, recupera Coragem e eleva Atributo nas rolagens, sem alterar DE ou Vida."],
 "trevas": ["−1A na próxima ação ou ataque; não é Desvantagem.","Converte 1E do atacante em 1T.","+1T antes da DE.","+2T e dois alvos; dano integral individual.","Usa Influência; reduz um Atributo em E−T Graus positivos por uma rodada."],
 "sangue": ["Dano à Integridade; se alvo Sangrando, bloqueia recuperação de Mana Primordial por uma rodada.","Dano à Integridade e à Vida de um alvo Sangrando.","Trauma e dano direto à Vida de alvo Sangrando.","Usa Influência; controla fisicamente criatura Sangrando, forçando uma rolagem, por uma rodada."]
};

// Somente áreas expressamente descritas; dois alvos não equivalem a uma área.
const AREA_IDS=new Set(["fogo:1","fogo:2","fogo:3","vento:3","terra:5"]);
export function manifestationHasArea(id){return AREA_IDS.has(id);}
export function manifestationsFor(element){
 if(!Object.hasOwn(MAGIC_MANIFESTATIONS,element))return [];
 return MAGIC_MANIFESTATIONS[element].map(([level,name,stableId],index)=>({
  id:element+":"+(stableId??index),area:manifestationHasArea(element+":"+(stableId??index)),element,level,name,effect:MAGIC_MANIFESTATION_EFFECTS[element][index],
 }));
}
