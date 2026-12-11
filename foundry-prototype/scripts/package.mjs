import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {generateRuneFaces} from "./rune-faces-generator.mjs";
import {syncEquipmentCatalog} from './sync-equipment-catalog.mjs';

export const systemId = "codex-rpg-foundry";
export const source = fileURLToPath(new URL("../", import.meta.url));
const github = "https://github.com/Ike-Grifact/Codex-RPG";
const manifestRoot = "https://raw.githubusercontent.com/Ike-Grifact/Codex-RPG";
const content = ["assets", "lang", "module", "styles", "templates", "packs"];
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\.([1-9]\d*))?$/;

export function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}

export function lstat(path) {
  return lstatSync(path, { throwIfNoEntry: false });
}

function validateTree(path) {
  const entry = lstatSync(path);
  if (entry.isDirectory()) {
    for (const name of readdirSync(path)) validateTree(join(path, name));
  } else if (!entry.isFile()) {
    throw new Error(`Arquivo especial ou link no pacote: ${path}`);
  }
}

export function copyDirectory(from, to) {
  if (!lstat(from)?.isDirectory()) throw new Error(`Pasta inválida: ${from}`);
  validateTree(from);
  cpSync(from, to, { recursive: true, errorOnExist: true, force: false });
}

export function releaseFields(version) {
  const match = versionPattern.exec(version);
  if (!match) throw new Error(`Versão inválida: ${version}`);
  const playtest = Boolean(match[4]);
  const tag = `foundry-${playtest ? "playtest-" : ""}v${version}`;
  const branch = playtest ? "foundry-playtest-manifest" : "foundry-stable-manifest";
  return {
    tag,
    playtest,
    branch,
    fields: {
      version,
      manifest: `${manifestRoot}/${branch}/system.json`,
      download: `${github}/releases/download/${tag}/${systemId}.zip`,
    },
  };
}

export function validatePackage(root) {
  const file = join(root, "system.json");
  if (!lstat(file)?.isFile()) throw new Error(`Manifesto inválido: ${file}`);
  const manifest = readJson(file);
  const compatibility = manifest.compatibility;
  if (manifest.id !== systemId || compatibility?.minimum !== "14" || compatibility.verified !== "14" || compatibility.maximum !== "14") {
    throw new Error(`Esperado ${systemId} para Foundry v14 em ${file}.`);
  }
  if (manifest.persistentStorage !== true) throw new Error("O pacote precisa preservar o storage do Foundry.");
  const { fields } = releaseFields(manifest.version);
  if (manifest.manifest !== fields.manifest || manifest.download !== fields.download) {
    throw new Error(`URLs incompatíveis com a versão ${manifest.version} em ${file}.`);
  }

  for (const name of content) {
    const path = join(root, name);
    if (!lstat(path)?.isDirectory()) throw new Error(`Pasta inválida: ${path}`);
    validateTree(path);
  }
  const entries = [...manifest.esmodules, ...manifest.styles, ...manifest.languages.map(({ path }) => path)];
  if (!entries.includes("module/main.mjs")) throw new Error("Módulo de entrada ausente.");
  for (const entry of entries) {
    const file = resolve(root, entry);
    const child = relative(root, file);
    if (isAbsolute(entry) || isAbsolute(child) || child.startsWith("..") || !lstat(file)?.isFile()) {
      throw new Error(`Arquivo do manifesto inválido: ${entry}`);
    }
  }
  const packs = manifest.packs ?? [];
  const packNames = new Set(packs.map(pack => pack.name));
  if (packNames.size !== packs.length || !["equipamentos", "pericias"].every(name => packNames.has(name))) {
    throw new Error("O pacote precisa incluir os compêndios de Equipamentos e Perícias com nomes únicos.");
  }
  for(const pack of packs){
    const path=resolve(root,pack.path),child=relative(root,path);
    if(isAbsolute(pack.path)||isAbsolute(child)||child.startsWith('..')||!lstat(join(path,'CURRENT'))?.isFile())throw Error('Compendium LevelDB inválido: '+pack.path);
    const pointer = readFileSync(join(path, "CURRENT"), "utf8").trim();
    if (!/^MANIFEST-\d+$/.test(pointer) || !lstat(join(path, pointer))?.isFile()) {
      throw new Error("Manifesto LevelDB inválido: " + pack.path);
    }
    if(pack.type!=='Item')throw Error('Tipo de Compendium não suportado: '+pack.path);
  }
  return manifest;
}

export function preparePackage(destination, tag) {
  syncEquipmentCatalog();
  const manifest = validatePackage(source);
  if (tag) {
    const current = releaseFields(manifest.version);
    // A stable draft is packaged from the same three-part version under review.
    const stable = releaseFields(manifest.version.split(".").slice(0, 3).join("."));
    if (tag !== current.tag && tag !== stable.tag) {
      throw new Error(`A tag ${tag} não corresponde à versão ${manifest.version}.`);
    }
    const release = tag === stable.tag ? stable : current;
    Object.assign(manifest, release.fields);
    if (!release.playtest) manifest.title = "Codex RPG — Foundry";
  }

  if (lstat(destination)) throw new Error(`O destino do pacote já existe: ${destination}`);
  mkdirSync(dirname(destination), { recursive: true });
  mkdirSync(destination);
  for (const name of content) copyDirectory(join(source, name), join(destination, name));
  // The canonical site atlas is authoritative, including overlapping source icons.
  const atlas=join(source, "..", "assets", "icons", "codex");
  validateTree(atlas);
  cpSync(atlas, join(destination, "assets", "icons", "codex"), {recursive:true, force:true});
  cpSync(join(source, "..", "prototipo-ficha", "gene-graph.js"), join(destination, "module", "codex-gene-graph.js"));
  cpSync(join(source, "..", "prototipo-ficha", "elemental-summoning.mjs"), join(destination, "module", "elemental-summoning.mjs"));
  generateRuneFaces(join(destination, "assets", "dice", "runes"));
  cpSync(join(source, "README.md"), join(destination, "README.md"), {
    errorOnExist: true, force: false,
  });
  writeFileSync(join(destination, "system.json"), `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  return validatePackage(destination);
}
