/* Fontes avulsas do Mercador web. Preço comum é referência ajustável de playtest. */
export function commonStonePrice(){
 let value=10;try{value=Number(globalThis.game?.settings?.get?.("codex-rpg-foundry","commonStonePrice")??10);}catch{}
 return Number.isInteger(value)&&value>=1&&value<=3333?value:10;
}
export function arcaneMarketRows(common=commonStonePrice()){
 const source=(name,element,category,load,priceVT,status,description)=>({name,kind:"focus",elementalStone:true,element,category,grade:1,load,priceVT,status,description,properties:[],hands:0,die:0,range:0,focusCharges:load});
 const sizes=[["","leve",1],[" Média","medio",2],[" Pesada","pesado",3]];
 const stones=[["Fogo","fogo"],["Água","agua"],["Ar","vento"],["Terra","terra"],["Sagrado","sagrado"]].flatMap(([label,id])=>sizes.map(([suffix,category,load])=>source("Pedra Elemental de "+label+suffix,id,category,load,(id==="sagrado"?3*common:common)*load,"EXPERIMENTAL","Fonte avulsa; "+load+" Carga(s)/"+load+" Mana; preço proporcional de playtest. Suporte opcional; não concede Perícia.")));
 return [...stones,...sizes.map(([,category,load])=>source("Item Obscuro"+[""," Médio"," Pesado"][load-1],"trevas",category,load,20*load,"EXPERIMENTAL","Fonte de Trevas: preço Leve 20 VT, variantes proporcionais de playtest; "+load+" Carga(s)/"+load+" Mana.")),source("Componentes orgânicos de Veneno","veneno","leve",1,3,"EXPERIMENTAL","Fonte orgânica de Veneno. Preço definido: 3 VT; 1 Carga/1 Mana em playtest."),...[["Leve","leve",1,10000],["Média","medio",2,20000],["Pesada","pesado",3,30000]].map(([label,category,load,price])=>({...source("Pedra da Alma "+label,"sangue",category,load,price,"EXPERIMENTAL","Fonte compartilhada Sangue/Psique; sem recarga natural. Capacidade de playtest; indisponível no nível 1."),soulStone:true}))];
}
