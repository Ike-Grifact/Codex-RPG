import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readJson, releaseFields, source, systemId } from "./package.mjs";

export function planRelease(refType, refName, sourceVersion) {
  if (refType !== "tag") return { ...releaseFields(sourceVersion), publish: false };
  const match = /^foundry-(publish-)?(playtest-)?v([\d.]+)$/.exec(refName);
  if (!match) throw new Error("Tag Foundry inválida.");
  const [, publication, playtest, version] = match;
  const release = releaseFields(version);
  if (Boolean(playtest) !== release.playtest) throw new Error("A versão não corresponde ao canal da tag.");
  if (version !== sourceVersion && (publication || version !== sourceVersion.split(".").slice(0, 3).join("."))) {
    throw new Error("A tag de publicação deve usar a versão exata de system.json.");
  }
  return { ...release, publish: Boolean(publication) };
}

export function manifestAdvance(candidate, live) {
  const release = checkChannelManifest(candidate);
  if (!live) return "advance";
  if (checkChannelManifest(live).branch !== release.branch) {
    throw new Error("O manifesto atual aponta para outro canal.");
  }
  const next = candidate.version.split(".").map(part => BigInt(part));
  const current = live.version.split(".").map(part => BigInt(part));
  for (let i = 0; i < next.length; i++) {
    if (next[i] < current[i]) throw new Error("A versão precisa ser maior que a versão publicada.");
    if (next[i] > current[i]) return "advance";
  }
  return "same";
}

function checkChannelManifest(manifest) {
  const release = releaseFields(manifest.version);
  if (manifest.id !== systemId || manifest.manifest !== release.fields.manifest ||
      manifest.download !== release.fields.download) throw new Error("Manifesto de canal inválido.");
  return release;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [command, file] = process.argv.slice(2);
    if (command === "plan") {
      const { version } = readJson(resolve(source, "system.json"));
      const plan = planRelease(process.env.GITHUB_REF_TYPE, process.env.GITHUB_REF_NAME, version);
      const output = [
        `tag=${plan.tag}`, `publish=${plan.publish}`, `channel=${plan.branch}`,
        `playtest=${plan.playtest}`, `version=${plan.fields.version}`,
      ].join("\n") + "\n";
      if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output);
      else process.stdout.write(output);
    } else if (command === "advance") {
      console.log(manifestAdvance(readJson("dist/system.json"), file ? readJson(file) : null));
    } else throw new Error("Informe plan ou advance.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
