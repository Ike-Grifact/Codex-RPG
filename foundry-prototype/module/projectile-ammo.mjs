import {G1_CATALOG} from "./catalog.mjs";

const families={
 "arco-curto":["Cortante","Perfurante"],
 "arco-longo":["Cortante","Perfurante","Cravar"],
 "besta-1m":["Cortante","Perfurante"],
 "besta-2m":["Cortante","Perfurante"],
 funda:["Convencional"],
 zarabatana:["Dardo","Dardo envenenado"],
};
const catalog=new Map(G1_CATALOG.map(item=>[item.name,item]));
const aliases=[
 [/^arco curto/,"arco-curto"],[/^arco longo/,"arco-longo"],
 [/^besta de uma mao/,"besta-1m"],[/^besta de duas maos|^besta pesada/,"besta-2m"],
 [/^zarabatana/,"zarabatana"],[/^funda\b/,"funda"],
];
const key=value=>String(value??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
export const projectileTypes=family=>Object.hasOwn(families,family)?families[family]:[];

export function weaponProjectileFamily(item){
 if(!item||item.system.kind!=="weapon")return "";
 const family=item.system.ammoFamily||catalog.get(item.system.catalogId||item.name)?.ammoFamily||
  aliases.find(([pattern])=>pattern.test(key(item.system.catalogId||item.name)))?.[1];
 return Object.hasOwn(families,family)?family:"";
}

export function projectileStorage(item){
 const data=catalog.get(item.system.catalogId||item.name),s=item.system;
 const family=s.ammoFamily||data?.ammoFamily,role=s.ammoRole||data?.ammoRole;
 if(!Object.hasOwn(families,family)||!["supply","container"].includes(role))return null;
 const unitCapacity=role==="container"?s.storageCapacity||data?.storageCapacity||20:s.packSize||data?.packSize||20;
 const capacity=unitCapacity*(s.quantity??1);
 return {family,role,capacity,quick:s.position==="quick"};
}

export function normalizeProjectileMix(mix,family){
 if(!mix||typeof mix!=="object"||Array.isArray(mix))return null;
 return Object.fromEntries(projectileTypes(family).map(type=>{
  const count=Number(mix[type]);
  return [type,Number.isSafeInteger(count)&&count>0?count:0];
 }));
}

export const projectileCount=mix=>Object.values(mix??{}).reduce((sum,count)=>sum+count,0);

export function projectileStock(item){
 const total=Number(item.system.ammo?.value)||0;
 if(item.system.ammoMix||item.flags?.["codex-rpg-foundry"]?.webOriginal)return total;
 return total*(item.system.quantity??1);
}

export function storedProjectiles(item){
 const storage=projectileStorage(item);
 if(!storage)return null;
 const {family,capacity}=storage,total=projectileStock(item);
 const saved=normalizeProjectileMix(item.system.ammoMix,family);
 if(saved)return saved;
 const prior=normalizeProjectileMix(item.flags?.["codex-rpg-foundry"]?.webOriginal?.ammoMix,family);
 // Importadores antigos registravam a contagem sem os tipos. Recupere tipos apenas se o saldo nunca mudou.
 if(prior&&projectileCount(prior)===total&&total<=capacity)return prior;
 const types=projectileTypes(family),recorded=types.find(type=>key(type)===key(item.system.ammo?.cartucho));
 const single=recorded||(family==="zarabatana"?"Dardo":types.length===1?types[0]:"");
 return total&&single?{[single]:total}:null;
}

export function projectileTransfer(container,supply,type,count){
 const destination=container&&projectileStorage(container),source=supply&&projectileStorage(supply);
 if(!destination||!source||destination.role!=="container"||source.role!=="supply"||
    destination.family!==source.family||!projectileTypes(source.family).includes(type))
  throw Error("Escolha um lote de projéteis compatível com o recipiente.");
 if(!Number.isSafeInteger(count)||count<1)throw Error("Informe uma quantidade válida de projéteis.");
 const from=storedProjectiles(supply),to=storedProjectiles(container);
 if(!from||(from[type]??0)<count)throw Error("O lote não tem projéteis suficientes desse tipo.");
 if(!to&&projectileStock(container)>0)throw Error("Identifique os projéteis já presentes no recipiente.");
 if(projectileCount(to)+count>destination.capacity)throw Error("O recipiente não tem espaço para essa quantidade.");
 return [projectileUpdate(supply.id,{...from,[type]:from[type]-count}),
  projectileUpdate(container.id,{...to,[type]:(to?.[type]??0)+count})];
}

export function projectileUpdate(id,mix){
 return {_id:id,"system.ammoMix":mix,"system.ammo.value":projectileCount(mix)};
}
