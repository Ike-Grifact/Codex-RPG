// Mesma prioridade da ficha web: comparar a pilha completa do maior dado ao menor.
export function compactRollGroups(pool, baseline, candidates, selectedId) {
 const types=[20,12,10,6,4];
 const quality=p=>types.map(sides=>p.filter(d=>d.sides===sides).length);
 const compare=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
 const sourceId=d=>d.group+"."+d.key;
 const ranked=candidates.filter(c=>c.plan.ok&&compare(quality(c.plan.pool),quality(baseline))>0)
  .map(c=>({...c,quality:quality(c.plan.pool),types:baseline.filter(d=>sourceId(d)===c.id).map(d=>d.sides)}))
  .sort((a,b)=>compare(b.quality,a.quality));
 return types.filter(sides=>pool.some(d=>d.sides===sides)).map(sides=>{
  const group=pool.filter(d=>d.sides===sides),selected=ranked.find(c=>c.id===selectedId&&group.some(d=>sourceId(d)===c.id));
  const choice=selected??ranked.find(c=>c.types.includes(sides)&&group.some(d=>sourceId(d)===c.id));
  return {sides,count:group.length,sourceId:choice?.id??"",elevating:Boolean(selected),label:choice?.label??""};
 });
}
export function retentionCharge(options, actualExtra){
 return options.freeExtraKeep?0:options.retentionDeclared?Math.max(0,(Number(options.extraKeep)||0)-Number(options.retentionPaid||0)):actualExtra;
}

// Âncora inferior esquerda relativa à janela da ficha, limitada ao viewport.
export function fixedRollAnchor(rect, viewportWidth, viewportHeight) {
 const left=Math.max(12,Math.min(rect.left+12,viewportWidth-12));
 const top=Math.max(12,rect.top+32);
 const bottom=Math.max(12,viewportHeight-Math.min(viewportHeight,rect.bottom)+70);
 const width=Math.max(1,Math.min(620,viewportWidth-left-12,rect.right-left-12));
 const height=Math.max(1,viewportHeight-bottom-top);
 return {left,bottom,width,height};
}

// Soma algébrica antes de críticos, limites de zero e conversões.
export function fixedModifierPreview(rows){
 const details=rows.filter(row=>Number.isFinite(row.value)&&row.value!==0).map(row=>({...row,signed:(row.value>0?"+":"−")+Math.abs(row.value),negative:row.value<0}));
 const totals=["E","A","T"].map(symbol=>({symbol,value:details.filter(row=>row.symbol===symbol).reduce((sum,row)=>sum+row.value,0)})).filter(row=>row.value!==0).map(row=>({...row,signed:(row.value>0?"+":"−")+Math.abs(row.value),negative:row.value<0}));
 return {details,totals};
}
