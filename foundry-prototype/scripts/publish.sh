#!/usr/bin/env bash
set -euo pipefail

if [[ "$GITHUB_REPOSITORY" != "Ike-Grifact/Codex-RPG" ||
      "$GITHUB_ACTOR" != "$GITHUB_REPOSITORY_OWNER" ||
      "$GITHUB_TRIGGERING_ACTOR" != "$GITHUB_REPOSITORY_OWNER" ||
      "$GITHUB_REF_NAME" != "${RELEASE_TAG/foundry-/foundry-publish-}" ]]; then
  echo "A publicação exige a tag de aprovação enviada pelo mantenedor." >&2
  exit 1
fi

cd "$GITHUB_WORKSPACE"
(cd dist && sha256sum --check SHA256SUMS)
live_ref="refs/heads/$MANIFEST_CHANNEL"
live_sha=""
if [[ -n "$(git ls-remote --heads origin "$live_ref")" ]]; then
  git fetch --no-tags origin "$live_ref"
  live_sha="$(git rev-parse FETCH_HEAD)"
  git show "$live_sha:system.json" > "$RUNNER_TEMP/codex-current-system.json"
fi
if [[ -n "$live_sha" ]]; then
  advance="$(node foundry-prototype/scripts/release.mjs advance "$RUNNER_TEMP/codex-current-system.json")"
else
  advance="$(node foundry-prototype/scripts/release.mjs advance)"
fi
if [[ "$advance" == "same" ]]; then
  cmp "$RUNNER_TEMP/codex-current-system.json" dist/system.json
fi

canonical_ref="refs/tags/$RELEASE_TAG"
canonical_sha=""
if [[ -n "$(git ls-remote --refs origin "$canonical_ref")" ]]; then
  git fetch --no-tags origin "$canonical_ref"
  canonical_sha="$(git rev-parse "FETCH_HEAD^{commit}")"
  [[ "$canonical_sha" == "$GITHUB_SHA" ]] || { echo "Tag da release em outro commit." >&2; exit 1; }
fi

files=(system.json codex-rpg-foundry.zip SHA256SUMS)
if ! gh release view "$RELEASE_TAG" --json tagName >/dev/null; then
  gh release create "$RELEASE_TAG" "${files[@]/#/dist/}" --target "$GITHUB_SHA" \
    --draft --prerelease="$PLAYTEST" --latest=false --title "Codex RPG Foundry $RELEASE_VERSION" --generate-notes
fi

if [[ -z "$canonical_sha" ]]; then
  [[ "$(gh release view "$RELEASE_TAG" --json targetCommitish --jq .targetCommitish)" == "$GITHUB_SHA" ]] || {
    echo "O rascunho está associado a outro commit." >&2; exit 1;
  }
fi

draft="$(gh release view "$RELEASE_TAG" --json isDraft --jq .isDraft)"
if [[ "$draft" == "true" ]]; then
  names="$(gh release view "$RELEASE_TAG" --json assets --jq ".assets[].name")"
  for asset in "${files[@]}"; do
    if ! grep -Fxq "$asset" <<< "$names"; then gh release upload "$RELEASE_TAG" "dist/$asset"; fi
  done
  staged="$(mktemp -d "$RUNNER_TEMP/codex-draft.XXXXXX")"
  gh release download "$RELEASE_TAG" --dir "$staged" --pattern system.json --pattern codex-rpg-foundry.zip --pattern SHA256SUMS
  for asset in "${files[@]}"; do cmp "dist/$asset" "$staged/$asset"; done
  gh release edit "$RELEASE_TAG" --draft=false --prerelease="$PLAYTEST" --latest=false
fi

[[ "$(gh release view "$RELEASE_TAG" --json isPrerelease --jq .isPrerelease)" == "$PLAYTEST" ]] || {
  echo "A release pertence a outro canal." >&2; exit 1;
}
# Aponte o canal permanente somente depois de confirmar os arquivos públicos.
public="$(mktemp -d "$RUNNER_TEMP/codex-public.XXXXXX")"
for asset in "${files[@]}"; do
  curl -fsSL --retry 4 --retry-all-errors \
    "https://github.com/$GITHUB_REPOSITORY/releases/download/$RELEASE_TAG/$asset" -o "$public/$asset"
  cmp "dist/$asset" "$public/$asset"
done
git fetch --no-tags origin "$canonical_ref"
[[ "$(git rev-parse "FETCH_HEAD^{commit}")" == "$GITHUB_SHA" ]]
if [[ "$advance" == "same" ]]; then exit 0; fi

export GIT_INDEX_FILE="$RUNNER_TEMP/codex-$MANIFEST_CHANNEL.index"
blob="$(git hash-object -w dist/system.json)"
git update-index --add --cacheinfo "100644,$blob,system.json"
tree="$(git write-tree)"
parents=()
if [[ -n "$live_sha" ]]; then parents=(-p "$live_sha"); fi
commit="$(git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit-tree "$tree" "${parents[@]}" -m "Atualizar $MANIFEST_CHANNEL para $RELEASE_VERSION")"
git push origin "$commit:$live_ref"
