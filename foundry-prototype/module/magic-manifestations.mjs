// Catálogo de manifestações do criador oficial, revisão 10ffc911 de 09/12/2026.
const MAGIC_MANIFESTATIONS={
 psiquico:[[1,"Pulso Psíquico"],[2,"Mentalismo"],[2,"Ilusão"]],
 vento:[[1,"Disparo de Vácuo"],[2,"Elevação"],[3,"Rajada Direcionada"],[4,"Tornado"]],
 fogo:[[1,"Queimar"],[2,"Incendiar"],[3,"Incinerar"],[4,"Derreter"]],
 agua:[[1,"Dano convencional"],[2,"Congelar"],[2,"Descongelar"],[3,"Cortar"],[3,"Derrubar"],[4,"Perfurar"]],
 terra:[[1,"Prender"],[1,"Derrubar"],[2,"Cravar"],[2,"Deslocar"],[2,"Ruptura"],[3,"Sentido Sísmico"]],
 veneno:[[1,"Manipular"],[2,"Modificar"]],
 sagrado:[[1,"Converter Temor"],[2,"Recuperar Coragem"],[3,"Bênção"]],
 trevas:[[1,"Ocultação"],[2,"Amplificação Sinistra"],[3,"Divisão das Sombras"],[4,"Aflição"]],
 sangue:[[1,"Catalisador"],[2,"Coagulação"],[3,"Hemomancia"],[3,"Colapso Sanguíneo"],[4,"Marionete"]]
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
  "Levantar um corpo Médio até 4 m.",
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
  "Aplicar a propriedade escolhida.",
  "Aplicar a propriedade escolhida.",
  "Aplicar perfuração."
 ],
 "terra": [
  "Restringir pelo terreno ou derrubar.",
  "Restringir pelo terreno ou derrubar.",
  "Cravar, deslocar ou ampliar dano à Integridade.",
  "Cravar, deslocar ou ampliar dano à Integridade.",
  "Cravar, deslocar ou ampliar dano à Integridade.",
  "Perceber vibrações do terreno."
 ],
 "veneno": [
  "Manipular substância venenosa disponível.",
  "Alterar propriedades do veneno; parâmetros em revisão."
 ],
 "sagrado": [
  "Converter 1 Temor em 1 Êxito.",
  "Auxiliar recuperação de Coragem.",
  "Elevar Atributos."
 ],
 "trevas": [
  "Ao ser atacado, converta 1 Êxito do atacante em 1 Temor (−1E, +1T). Vantagem Absoluta (+1E) nas rolagens de Furtividade.",
  "+1T antes da DE.",
  "+2T e dois alvos.",
  "Reduzir Atributos."
 ],
 "sangue": [
  "Elevar outra magia ou atrasar em 1 turno a conjuração de alvo Sangrando ao superar sua DE base.",
  "Interromper Sangrando, sem recuperar Vida ou tratar Trauma.",
  "Dano direto reduzido à Vida de alvo Sangrando; não afeta Integridade nem gera marcas.",
  "Acrescentar Trauma à perda efetiva de Vida da manifestação associada.",
  "Controlar fisicamente criatura Sangrando, usando sua ficha para executar uma ação física."
 ]
};

export function manifestationsFor(element){
 if(!Object.hasOwn(MAGIC_MANIFESTATIONS,element))return [];
 return MAGIC_MANIFESTATIONS[element].map(([level,name],index)=>({
  id:element+":"+index,element,level,name,effect:MAGIC_MANIFESTATION_EFFECTS[element][index],
 }));
}
