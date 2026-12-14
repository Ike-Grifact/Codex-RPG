const FACES={
 4:[[0,0,0],[0,1,0],[0,0,1],[1,0,0]],
 6:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0]],
 10:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1]],
 12:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0]],
 20:[[0,0,0],[0,0,0],[0,0,1],[0,0,1],[0,1,1],[1,0,0],[2,0,0],[1,1,0],[1,1,1],[2,0,1],[0,0,3],[3,0,0],[2,1,1],[0,1,4],[1,1,3],[0,0,4],[3,1,1],[4,1,0],[4,0,0],[4,2,0]]
};
function dieIcon(n){
 const shapes={
 4:'<polygon points="21,4 39,36 3,36"/><path d="M21 4 L21 27 L3 36 M21 27 L39 36"/>',
 6:'<polygon points="21,3 37,12 37,30 21,39 5,30 5,12"/><path d="M5 12 L21 21 L37 12 M21 21 L21 39"/>',
 10:'<polygon points="21,2 35,14 32,32 21,40 10,32 7,14"/><path d="M7 14 L21 9 L35 14 M21 9 L21 40 M7 14 L21 25 L35 14 M21 25 L10 32 M21 25 L32 32"/>',
 12:'<polygon points="21,2 35,8 40,21 34,34 21,40 8,34 2,21 7,8"/><path d="M21 9 L31 16 L28 29 L14 29 L11 16 Z M21 2 L21 9 M35 8 L31 16 M40 21 L31 16 M34 34 L28 29 M21 40 L28 29 M8 34 L14 29 M2 21 L11 16 M7 8 L11 16"/>',
 20:'<polygon points="21,2 34,8 40,21 34,35 21,40 8,35 2,21 8,8"/><path d="M21 2 L21 40 M8 8 L34 35 M34 8 L8 35 M2 21 L40 21 M8 8 L21 21 L34 8 M8 35 L21 21 L34 35"/>'
 };
 return '<svg viewBox="0 0 42 42" aria-hidden="true">'+(shapes[n]||shapes[4])+'</svg>';
}

const FREE_DICE=[4,6,10,12,20];
export function freePool(counts){const pool=[];for(const sides of FREE_DICE){const n=Number(counts[sides]??0);if(!Number.isInteger(n)||n<0||n>9)throw Error("Quantidade inválida.");for(let i=0;i<n;i++)pool.push({id:"free."+sides+"."+i,sides});}if(pool.length>9)throw Error("Máximo de 9 dados.");return pool;}
export function freeTotals(dice,kept,fixed,limit,cancel=0,convert=0){if(!Number.isInteger(limit)||limit<1||limit>9||kept.size>limit)throw Error("Retenção inválida.");if(fixed.length!==3||fixed.some(n=>!Number.isInteger(n)||n<0||n>99))throw Error("Símbolos fixos inválidos.");const total=[...fixed];for(const id of kept){const d=dice.find(x=>x.id===id);if(!d||!FACES[d.sides]?.[d.face-1])throw Error("Dado inexistente ou face inválida.");FACES[d.sides][d.face-1].forEach((n,i)=>total[i]+=n);}if(!Number.isInteger(cancel)||cancel<0||cancel>total[2]||!Number.isInteger(convert)||convert<0||cancel+2*convert>total[1])throw Error("Conversão inválida.");return [total[0]+convert,total[1]-cancel-2*convert,total[2]-cancel];}

const rune=["ᛋ","ᚨ","ᚦ"],names=["Êxito","Antecipar","Temor"],colors=["#51b981","#68aaf5","#bc84ed"];
const summary=a=>a.map((n,i)=>'<span class="cfr-rune" style="color:'+colors[i]+'">'+rune[i]+' '+n+'</span>').join(" ");
const icon=s=>'<span class="cfr-die" data-die="'+s+'">'+dieIcon(s)+'</span>';
const count=(type,i,label,art,n,plus=true,minus=true)=>'<div class="cfr-count"><span>'+art+' '+label+'</span><button type="button" data-cfr="'+type+':'+i+':-1" '+(minus?'':'disabled')+' aria-label="Diminuir '+label+'">−</button><b>'+n+'</b><button type="button" data-cfr="'+type+':'+i+':1" '+(plus?'':'disabled')+' aria-label="Aumentar '+label+'">+</button></div>';
function randomFace(sides){if(!globalThis.crypto?.getRandomValues)return 1+Math.floor(Math.random()*sides);const a=new Uint32Array(1),max=2**32-(2**32%sides);do{crypto.getRandomValues(a)}while(a[0]>=max);return 1+a[0]%sides;}
let current;
function openFreeRoll(){
 if(current?.isConnected){current.focus();return;}
 const dialog=document.createElement("dialog");current=dialog;dialog.className="codex-free-roll";dialog.setAttribute("aria-label","Rolagem Livre");
 let counts={},fixed=[0,0,0],limit=2,dice=[],kept=new Set(),cancel=0,convert=0,stage="build",error="";
 function render(){const pool=freePool(counts),raw=freeTotals(dice,kept,fixed,limit);cancel=Math.min(cancel,raw[1],raw[2]);convert=Math.min(convert,Math.floor((raw[1]-cancel)/2));const total=freeTotals(dice,kept,fixed,limit,cancel,convert);
 const build=stage==="build",done=stage==="done";
 dialog.innerHTML='<header><strong>Rolagem Livre</strong><button type="button" data-cfr="close" aria-label="Fechar">×</button></header><p class="cfr-note">Pilha manual · sem gasto de recursos ou alteração da ficha.</p>'+
 (build?'<h3>Dados · '+pool.length+'/9</h3><div class="cfr-grid">'+FREE_DICE.map(s=>count("die",s,"d"+s,icon(s),counts[s]||0,pool.length<9,(counts[s]||0)>0)).join("")+'</div>'+count("limit",0,"Manter até","",limit,limit<9,limit>1):
 '<h3>Escolher mantidos · '+kept.size+'/'+Math.min(limit,dice.length)+'</h3><div class="cfr-results">'+(dice.map((d,i)=>'<button type="button" data-cfr="keep:'+i+'" aria-pressed="'+kept.has(d.id)+'" '+(done?"disabled":"")+'>'+icon(d.sides)+'<b>'+d.face+'</b><span>'+summary(FACES[d.sides][d.face-1])+'</span><small>'+(kept.has(d.id)?"Mantido":"Descartado")+'</small></button>').join("")||'<p>Sem dados — apenas símbolos fixos.</p>')+'</div>')+
 '<h3>Símbolos fixos</h3><div class="cfr-grid">'+fixed.map((n,i)=>count("fixed",i,names[i],'<span style="color:'+colors[i]+'">'+rune[i]+'</span>',n,!done&&n<99,!done&&n>0)).join("")+'</div>'+
 (build?"":count("cancel",0,"Anular Temor","ᚨ → ᚦ",cancel,!done&&cancel<Math.min(raw[2],raw[1]-2*convert),!done&&cancel>0)+count("convert",0,"Converter em Êxito","2ᚨ → ᛋ",convert,!done&&cancel+2*(convert+1)<=raw[1],!done&&convert>0))+
 '<div class="cfr-total">'+summary(total)+' <small>'+(build?"Fixos antes da rolagem":"Resultado manual")+'</small></div>'+(error?'<p role="alert">'+error+'</p>':'')+
 '<footer>'+(build?'<button type="button" data-cfr="roll" '+(!pool.length&&!fixed.some(Boolean)?"disabled":"")+'>Rolar dados</button>':done?'<button type="button" data-cfr="copy">Copiar resultado</button>':'<button type="button" data-cfr="finish" '+(!kept.size&&dice.length?"disabled":"")+'>Concluir</button>')+'<button type="button" data-cfr="reset">Limpar</button></footer>';
 }
 dialog.addEventListener("click",async e=>{const b=e.target.closest("button[data-cfr]");if(!b||b.disabled)return;const [type,key,delta]=b.dataset.cfr.split(":");const i=Number(key),d=Number(delta);error="";try{
 if(type==="close"){dialog.close();return;}
 if(type==="reset"){counts={};fixed=[0,0,0];limit=2;dice=[];kept.clear();cancel=convert=0;stage="build";}
 if(type==="die"&&stage==="build")counts[i]=(counts[i]||0)+d;
 if(type==="limit"&&stage==="build")limit+=d;
 if(type==="fixed"&&stage!=="done")fixed[i]+=d;
 if(type==="keep"&&stage==="rolled"){const id=dice[i].id;if(kept.has(id))kept.delete(id);else if(kept.size<limit)kept.add(id);}
 if(type==="cancel"&&stage==="rolled")cancel+=d;
 if(type==="convert"&&stage==="rolled")convert+=d;
 if(type==="roll"&&stage==="build"){dice=freePool(counts).map(x=>({...x,face:randomFace(x.sides)}));stage="rolled";}
 if(type==="finish"&&stage==="rolled")stage="done";
 if(type==="copy"&&stage==="done"){const total=freeTotals(dice,kept,fixed,limit,cancel,convert);const line=a=>a.map((n,j)=>rune[j]+" "+n).join(" · ");const result=["Rolagem Livre · manual",...dice.map(x=>"d"+x.sides+" · face "+x.face+" · "+line(FACES[x.sides][x.face-1])+" · "+(kept.has(x.id)?"Mantido":"Descartado")),"Fixos: "+line(fixed),"Anulação: "+cancel+" · Conversões: "+convert,"Resultado: "+line(total)].join("\n");if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(result);error="Resultado copiado.";}else{error="Copie o resultado exibido.";}}
 }catch{error="Não foi possível concluir. Confira os dados.";}render();});
 dialog.addEventListener("close",()=>{dialog.remove();current=null;});document.body.append(dialog);render();dialog.showModal();
}
if(typeof document!=="undefined")document.addEventListener("click",e=>{if(e.target.closest("[data-free-roll-open]"))openFreeRoll();});
