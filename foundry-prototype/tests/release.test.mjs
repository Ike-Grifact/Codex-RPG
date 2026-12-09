import assert from "node:assert/strict";
import test from "node:test";
import { releaseFields, systemId } from "../scripts/package.mjs";
import { manifestAdvance, planRelease } from "../scripts/release.mjs";

const manifest = version => ({ id: systemId, ...releaseFields(version).fields });

test("PR, branch e tags comuns só preparam artefatos", () => {
  assert.equal(planRelease("branch", "feat/criar-conflito-foundry-carga-20261113", "0.2.1.36").publish, false);
  assert.equal(planRelease("tag", "foundry-playtest-v0.2.1.36", "0.2.1.36").publish, false);
  assert.equal(planRelease("tag", "foundry-v0.2.1", "0.2.1.36").publish, false);
});

test("tag de aprovação vincula a publicação ao canal e à versão exata", () => {
  const plan = planRelease("tag", "foundry-publish-playtest-v0.2.1.36", "0.2.1.36");
  assert.equal(plan.publish, true);
  assert.equal(plan.tag, "foundry-playtest-v0.2.1.36");
  assert.equal(plan.branch, "foundry-playtest-manifest");
  assert.equal(plan.fields.manifest, "https://raw.githubusercontent.com/Ike-Grifact/Codex-RPG/foundry-playtest-manifest/system.json");
  assert.throws(() => planRelease("tag", "foundry-publish-v0.2.1", "0.2.1.36"), /versão exata/);
  assert.throws(() => planRelease("tag", "foundry-publish-playtest-v0.2.1", "0.2.1"), /canal/);
  assert.throws(() => planRelease("tag", "foundry-publish-playtest-v0.2.1.036", "0.2.1.36"), /inválida/);
  const stable = planRelease("tag", "foundry-publish-v0.2.1", "0.2.1");
  assert.equal(stable.branch, "foundry-stable-manifest");
  assert.equal(stable.playtest, false);
});

test("o manifesto permanente só avança no seu canal com versões ordenadas numericamente", () => {
  assert.equal(manifestAdvance(manifest("0.2.1.36"), manifest("0.2.1.5")), "advance");
  assert.equal(manifestAdvance(manifest("0.2.1.36"), manifest("0.2.1.36")), "same");
  assert.throws(() => manifestAdvance(manifest("0.2.1.5"), manifest("0.2.1.36")), /maior/);
  assert.throws(() => manifestAdvance(manifest("0.2.1.36"), manifest("0.2.1")), /outro canal/);
  assert.throws(() => manifestAdvance({ ...manifest("0.2.1.36"), id: "outro" }, null), /inválido/);
  assert.equal(manifestAdvance(manifest("0.2.1"), null), "advance");
});
