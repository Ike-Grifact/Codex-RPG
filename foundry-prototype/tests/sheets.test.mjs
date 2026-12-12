import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {dieSvg,faceIcons} from "../module/dice-icons.mjs";

class ApplicationV2 {
  rendered = false;
  render() {
    this.rendered = true;
    return this;
  }
}
globalThis.foundry = {
  applications: {api: {ApplicationV2, HandlebarsApplicationMixin: Base => Base}},
};
const {CodexPavorHUD, openPublicPavor, registerPublicPavor, prepareCombatPavor} = await import("../module/pavor-panel.mjs");

test("Preparação do combate: cada ameaça começa cheia uma única vez",async()=>{
 const actors=[
  {uuid:"a1",type:"creature",system:{threatGrade:1,pavorLocal:0}},
  {uuid:"a2",type:"humanoid",system:{threatGrade:2,pavorLocal:0}},
  {uuid:"a3",type:"animal",system:{threatGrade:6,pavorLocal:0}},
  {uuid:"p1",type:"character",system:{threatGrade:1,pavorLocal:0}}
 ];
 for(const a of actors)a.update=async update=>{a.system.pavorLocal=update["system.pavorLocal"];};
 let stored=null,updateCount=0;
 const combat={started:true,round:1,
  combatants:actors.map((actor,i)=>({id:String(i),actor})),
  getFlag:(_ns,key)=>key==="localPavorPrepared"?stored:null,
  async setFlag(_ns,key,v){if(key==="localPavorPrepared")stored=v;}
 };
 for(const a of actors){const old=a.update;a.update=async v=>{updateCount++;await old(v);};}
 globalThis.game={user:{isActiveGM:true}};
 const first=await prepareCombatPavor(combat);
 assert.equal(first.prepared,3);
 assert.deepEqual(actors.map(a=>a.system.pavorLocal),[4,5,8,0]);
 assert.equal(updateCount,3);
 actors[0].system.pavorLocal=2;
 const second=await prepareCombatPavor(combat);
 assert.equal(second.alreadyPrepared,true);
 assert.equal(actors[0].system.pavorLocal,2,"Não deve restaurar Pavor gasto em nova rodada");
 combat.round=2;
 await assert.rejects(()=>prepareCombatPavor(combat),/começo do conflito/);
});
test("reserva pública começa em 2P, mantém zero salvo e aplica os limites da mesa", async () => {
  const stored = new Map();
  const config = new Map();
  const messages = [];
  const hooks = new Map();
  globalThis.Hooks = {on: (name, callback) => hooks.set(name, callback)};
  globalThis.ui = {notifications: {info: message => messages.push(message)}};
  globalThis.game = {
    user: {isGM: true, isActiveGM: true},
    users: [{isGM: true}, {isGM: false}, {isGM: false}],
    settings: {
      register(_namespace, key, data) { config.set(key, data); },
      get(_namespace, key) { return stored.get(key) ?? config.get(key).default; },
      async set(_namespace, key, value) {
        stored.set(key, value);
        config.get(key).onChange();
      },
    },
  };

  registerPublicPavor();
  const panel = openPublicPavor();
  assert.equal(openPublicPavor(), panel);
  const step = (action, delta) => action(null, {dataset: {delta: String(delta)}});
  const adjust = delta => step(CodexPavorHUD.adjust, delta);
  const adjustPlayers = delta => step(CodexPavorHUD.adjustPlayers, delta);
  let info = await panel._prepareContext();
  assert.deepEqual([info.players, info.value, info.cap], [2, 2, 4]);
  await Promise.all([adjust(-1), adjust(-1)]);
  await adjustPlayers(1);
  assert.equal((await panel._prepareContext()).players, 3);
  await hooks.get("ready")();
  info = await panel._prepareContext();
  assert.equal(info.value, 0);
  assert.equal(info.canRemoveOne, false);
  assert.equal(info.slots.length, 5);
  assert.equal(info.slots.filter(slot => slot.filled).length, 0);
  assert.equal(info.round, null);

  const flags = new Map();
  game.combat = {
    started: true,
    round: 1,
    getFlag: (_namespace, key) => flags.get(key),
    async setFlag(_namespace, key, value) {
      flags.set(key, value);
      hooks.get("updateCombat")();
    },
  };
  await Promise.all(Array.from({length: 7}, () => adjust(1)));
  info = await panel._prepareContext();
  assert.deepEqual([info.automatic, info.value, info.cap, info.room], [false, 5, 5, 0]);
  assert.equal(info.roundPavor, 5);
  assert.equal(info.slots.filter(slot => slot.filled).length, 5);
  await adjust(-1);
  assert.equal((await panel._prepareContext()).roundPavor, 5);
  game.combat.round = 2;
  await hooks.get("updateCombat")();
  info = await panel._prepareContext();
  assert.deepEqual([info.round, info.roundPavor, info.value], [2, 0, 4]);
  await adjust(1);
  assert.equal((await panel._prepareContext()).roundPavor, 1);

  await adjust(-1);
  await adjust(-1);
  assert.deepEqual([(await panel._prepareContext()).value, (await panel._prepareContext()).roundPavor], [3, 1]);
  game.combat.round = 1;
  assert.equal((await panel._prepareContext()).roundPavor, 5);
  game.users = [{isGM: true}, {isGM: false}, {isGM: false}];
  game.combat = null;
  await hooks.get("deleteCombat")();
  assert.equal((await panel._prepareContext()).round, null);

  await adjust(1);
  await Promise.all([adjustPlayers(-1), adjustPlayers(-1)]);
  info = await panel._prepareContext();
  assert.deepEqual([info.value, info.cap], [3, 3]);
  assert.match(messages.at(-1), /Excedente removido: 1P/);
  await adjustPlayers(-2);
  assert.equal((await panel._prepareContext()).players, 1);
  await CodexPavorHUD.useRegisteredPlayers();
  assert.equal((await panel._prepareContext()).automatic, true);
  game.users = [{isGM: true}];
  await hooks.get("deleteUser")();
  assert.equal(stored.get("publicPavor"), 2);
  game.user.isGM = false;
  await adjust(-1);
  await adjustPlayers(1);
  assert.equal((await panel._prepareContext()).value, 2);
  assert.equal(openPublicPavor(), undefined);
});

test("dados do Foundry reutilizam exatamente as formas e o viewBox do criador web", () => {
  const website = readFileSync(new URL("../../prototipo-ficha/app.js", import.meta.url), "utf8");
  const [, geometry] = /function dieIcon\(n\)\{\s*const shapes=\{([\s\S]*?)\n\s*\};/.exec(website);
  for (const sides of [4, 6, 10, 12, 20]) {
    const [, expected] = new RegExp(`\\b${sides}:'([^']+)'`).exec(geometry);
    const icon = dieSvg(sides);
    assert.match(icon, new RegExp(`assets/dice/d${sides}\\.svg`));
    const svg = readFileSync(new URL(`../assets/dice/d${sides}.svg`, import.meta.url), "utf8").trim();
    const [, shape] = /^<svg[^>]*>(.*)<\/svg>$/.exec(svg);
    assert.equal(shape, expected);
    assert.match(svg, /viewBox="0 0 42 42"/);
  }
  assert.equal(dieSvg(0), "");
});

test("seleção visual de duas fontes e cartas sem polígonos flutuantes",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 assert.match(html,/is-attributes-only/);
 assert.doesNotMatch(html,/class="codex-source-order"/);
 assert.match(html,/aria-pressed="{{#if this.isSelected}}true{{else}}false{{\/if}}"/);
 assert.doesNotMatch(html,/Selecionar fonte/);
 assert.match(html,/data-action="chooseSource"/);
 assert.match(html,/class="codex-result-face codex-face-icons"/);
 assert.match(html,/\{\{\{this.symbolsHTML\}\}\}/);
 assert.doesNotMatch(html,/<strong>\{\{this.face\}\}<\/strong><span>d/,"Layout antigo de face deve ser revogado");
 assert.match(css,/\.codex-source-layout\.is-attributes-only/);
 assert.match(css,/\.codex-result-die-head/);
 assert.match(css,/\.codex-chat-dice/);
  assert.match(html,/data-action="toggleEditing"/);
  assert.match(html,/@root\.codex\.editing/);
  assert.match(html,/is-playing/);
  assert.match(html,/is-editing/);
  assert.doesNotMatch(html,/<strong class="codex-result-face">\{\{this.face\}\}<\/strong>/);
  assert.match(css,/user-select:none/);
});

test("face visual apresenta todas as runas coloridas sem trocar o indice interno",()=>{
 const two=faceIcons([2,1,1]);
 assert.equal((two.match(/codex-face-symbol-e/g)??[]).length,2);
 assert.match(two,/codex-face-symbol-a/);
 assert.match(two,/codex-face-symbol-p/);
 assert.doesNotMatch(two,/×2|codex-face-maximum/);
 assert.equal((faceIcons([2,1,0],true).match(/codex-face-rune codex-face-maximum/g)??[]).length,3);
 assert.match(faceIcons([0,0,0]),/Face vazia/);
 assert.match(faceIcons([0,0,0],true),/Face máxima vazia/);
 assert.doesNotMatch(two,/>10<\/strong>/);
});

test("ficha de sessão coloca Atributos ao lado dos recursos e Aptidões ao lado das ações",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 assert.match(html,/codex-session-top[\s\S]*codex-attribute-deck[\s\S]*codex-attributes[\s\S]*codex-vitals[\s\S]*codex-session-board/);
 assert.match(html,/codex-session-board[\s\S]*codex-session-aptitudes[\s\S]*codex-source-layout[\s\S]*codex-aptitude-legend[\s\S]*codex-session-actions[\s\S]*codex-action-bar[\s\S]*codex-magic-vault[\s\S]*codex-roll-surface/);
 assert.equal((html.match(/data-action="chooseSource"/g)||[]).length,3);
 assert.equal((html.match(/class="codex-roll-surface"/g)||[]).length,1);
 assert.match(css,/@container\(min-width:900px\)/);
});

test("a ficha agrupa dados, apresenta Saúde e navegação de sessão sem duplicar fontes",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");
 assert.equal((html.match(/#each this\.compactDice/g)||[]).length,6);
 assert.match(html,/codex-health-bands/);assert.match(html,/data-session-tab="spells"/);assert.match(html,/data-session-tab="skills"/);
 assert.match(html,/data-action="openMarket"/);assert.match(source,/active\.some\(\(\[id\]\)=>id===initialElement\)/);
 assert.match(css,/codex-session-skill-list button\{height:auto/);
 assert.equal((html.match(/data-action="chooseSource"/g)||[]).length,3);
});

test("bancada compartilha fontes e expõe ativações reais e custo reservado",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 assert.match(html,/codex-session-aptitudes[\s\S]*codex-session-main[\s\S]*codex-sheet-tabs/);
 assert.match(html,/data-action="toggleFulminante"/);assert.match(html,/data-action="prepareMagicSkill"/);
 assert.doesNotMatch(html,/data-sync="quick-equip"/);assert.doesNotMatch(html,/codex-session-unarmed/);assert.match(html,/data-item-field="equipped"/);assert.match(html,/data-action="toggleExtraKeep"/);assert.match(html,/data-sheet-panel="notes"/);assert.match(html,/data-sheet-panel="lore"/);
 assert.equal((html.match(/data-action="chooseSource"/g)||[]).length,3);
});


test("recursos usam sobreposição ancorada e a bancada exibe os dados efetivos",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");
 assert.equal((html.match(/data-vital-panel="\w+" role="dialog"/g)||[]).length,9);
 assert.equal((html.match(/data-vital-panel="blood"/g)||[]).length,1);
 assert.match(html,/codex-blood-mark-shortcut[\s\S]*data-vital="blood"/);
 assert.doesNotMatch(html,/<strong>Rolador<\/strong>/);
 assert.match(html,/codex-header-utilities[\s\S]*data-kind="short"[\s\S]*data-kind="long"/);
 assert.match(css,/\.codex-sheet \.codex-vital-detail\{position:fixed/);
 assert.match(source,/panel\.setAttribute\("popover","manual"\)/);
 assert.match(source,/this\._resourceListeners\?\.abort\(\)/);
 assert.match(html,/codex-session-weapon-head[\s\S]*Alcance[\s\S]*Dado[\s\S]*Peso[\s\S]*Características/);
 assert.match(html,/codex-session-weapon-row[\s\S]*\{\{\{sessionDieIcon\}\}\}/);
 assert.match(source,/martial=martialPlan\(actor,item,null,\{\}\)/);
 assert.match(html,/base d\{\{baseDie\}\}/);
});


test("a ficha estreita preserva Práticas antes de Conhecimentos e rolador sobreposto",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");
 assert.match(html,/codex-source-practice[\s\S]*codex-aptitude-heading-icon is-practice/);
 assert.match(html,/codex-source-knowledge[\s\S]*codex-aptitude-heading-icon is-knowledge/);
 assert.match(css,/\.codex-source-practice\{order:0\}/);
 assert.match(css,/\.codex-source-knowledge\{order:1\}/);
 assert.match(css,/\.codex-foundry-root\.codex-sheet\{overflow-x:clip;overflow-y:visible\}/);
 assert.match(css,/\.codex-roll-surface\[data-roll-mobile\]\{position:fixed/);
 assert.match(source,/panel\.toggleAttribute\("data-roll-mobile",mobile\)/);
});

test("marcador prepara a Perícia e efeito só é escolhido na resolução",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 assert.match(html,/data-action="prepareMartialSkill"/);
 assert.match(html,/escolher característica após o acerto/);
 assert.match(html,/codex.pending.postHitReady/);
 assert.match(html,/data-pending-option="characteristic"/);
 assert.match(html,/class="codex-arm-marker"/);
 assert.doesNotMatch(html,/Como compor uma ação/);
 assert.match(html,/codex.prepare.weaponEffect/);
 assert.doesNotMatch(html,/data-roll-option="characteristic"/);
 assert.doesNotMatch(html,/data-roll-option="activateProjectile"/);
});

test("seleção limpa e rolador sem especificidades duplicadas",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 assert.doesNotMatch(html,/class="codex-source-order"/);
 assert.doesNotMatch(html,/data-sync="roll-context"/);
 assert.doesNotMatch(html,/data-roll-option="equipmentId"/);
 assert.doesNotMatch(html,/data-roll-option="fulminante"/);
 assert.match(html,/codex.prepare.hasUniqueOptions/);
 assert.match(html,/data-projectile-choice/);
 assert.match(html,/data-roll-option="pairedItemId"/);
});

test("rolador usa a seleção de Aptidões da ficha sem repetir seletores e HUD de Coragem sem legenda",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 assert.doesNotMatch(html,/Alterar Aptidões|data-sync="roll-sources"|data-roll-source=/);
 assert.doesNotMatch(html,/Reserva · até 5 por rolagem/);
 assert.match(html,/data-action="chooseSource"/);
 assert.match(html,/codex.prepare.courageBudget/);
 assert.match(html,/Teto geral: 5 Coragens por rolagem/);
});

test("rolador usa emblema autoral do atlas e preserva o acionamento",()=>{const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");assert.equal((html.match(/class="codex-roller-emblem"/g)||[]).length,2);assert.match(html,/data-action="showRoll"/);const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");assert.match(css,/background-color:var\(--cx-gold\);mask:url\("\.\.\/assets\/icons\/codex\/status-rolador\.svg"\)/);});

test("Perícia mágica manual usa botão completo; somente atalho secundário pode ser compacto",()=>{
 const html=readFileSync(new URL("../templates/character-sheet.hbs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../styles/codex-sheet.css",import.meta.url),"utf8");
 assert.match(html,/<span class="codex-session-skill-label"><strong>\{\{shortName\}\}<\/strong><small>Manual<\/small><\/span>/);
 assert.doesNotMatch(css,/button\[data-action="consultOwnedSkill"\]:last-child\{/);
 assert.match(css,/button\[data-action="consultOwnedSkill"\]:last-child:not\(:first-child\)/);
 assert.match(css,/\.codex-active-techniques \.codex-session-skill-list\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
});

test("atalhos de ataque não abrem o rolador automaticamente",()=>{const source=readFileSync(new URL("../module/sheet.mjs",import.meta.url),"utf8");const methods=source.slice(source.indexOf(" static prepareAction("),source.indexOf(" static async cravarEquipment("));assert.ok(methods.includes("prepareCombatAction("));assert.doesNotMatch(methods,/_openRollNear\(/);assert.match(methods,/if\(actionType==="attack"\)this\._rollOpen=false/);});
