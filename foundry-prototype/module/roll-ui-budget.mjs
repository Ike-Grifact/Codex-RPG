// Shared by sheet and authority. The engine reports A after conversion and mandatory magic reserve,
// but before transfer to an ally. Occult/concealment T is not cancelable here.
export function symbolBudget(options={},summary){
 const passing=Boolean(options.passAllyId);
 const a=Number(summary?.aRemaining);
 const available=Number.isFinite(a)?Math.max(0,a-Number(passing)):0;
 const cancelable=Number(summary?.cancelableP);
 const canSpend=Boolean(summary?.ok);
 return {available,passing,canPass:canSpend&&(passing||available>=1),rows:[
  {id:"cancelP",label:"Anular Temor",kind:"cancel",cancel:true,value:Number(options.cancelP)||0,canMinus:(Number(options.cancelP)||0)>0,canPlus:canSpend&&available>=1&&cancelable>0},
  {id:"convertPairs",label:"Converter em Êxito",kind:"convert",value:Number(options.convertPairs)||0,canMinus:(Number(options.convertPairs)||0)>0,canPlus:canSpend&&available>=2}
 ]};
}
export function symbolStep(options,summary,key,delta){
 const row=symbolBudget(options,summary).rows.find(x=>x.id===key);
 if(!row||![-1,1].includes(delta)||!(delta===1?row.canPlus:row.canMinus))return null;
 return row.value+delta;
}
