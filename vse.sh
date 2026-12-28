#!/usr/bin/env bash
# Větev developer nikdy nevydává stabilní verzi, nemění main ani Google Play.
set -euo pipefail
cd "$(dirname "$0")"
repo=krovak1/lomnice
tag=v1.5.0-devel.1
if [[ ${1:-} != navrh ]]; then
  echo 'Pro vytvoření neveřejného návrhu spusť ./vse.sh navrh po úspěšném sestavení na GitHubu.'
  exit 0
fi
gh auth status >/dev/null
sha=$(gh api "repos/$repo/commits/developer" --jq .sha)
run=$(gh run list -R "$repo" -b developer -w balicky.yml --commit "$sha" --status success --json databaseId --jq '.[0].databaseId')
[[ -n "$run" ]] || { echo "Pro $sha chybí úspěšné sestavení Balíčky."; exit 1; }
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
if gh api "repos/$repo/actions/runs/$run/artifacts" --jq '.artifacts[].name' | grep -Fxq 'Lomnice-1.5.0-devel.1-Release'; then
  gh run download "$run" -R "$repo" -n Lomnice-1.5.0-devel.1-Release -D "$d"
  cd "$d"
  sha256sum -c SHA256SUMS.txt
else
  gh run download "$run" -R "$repo" -D "$d"
  cd "$d"
  gh api "repos/$repo/contents/DEVEL.md?ref=$sha" --jq .content | base64 -d > DEVEL.md
  gh api "repos/$repo/zipball/$sha" > "lomnice-$tag.zip"
  unzip -tq "lomnice-$tag.zip"
  for vzor in '*.deb' '*.rpm' '*-setup.exe' '*.apk'; do
    mapfile -t files < <(find linux windows android -type f -name "$vzor")
    [[ ${#files[@]} == 1 ]] || { echo "Očekávám jeden soubor $vzor"; exit 1; }
    cp "${files[0]}" .
  done
  sha256sum *.deb *.rpm *.exe *.apk *.zip > SHA256SUMS.txt
fi
gh release create "$tag" -R "$repo" --target "$sha" --draft --prerelease --latest=false \
  --title "Lomnice 3D $tag" --notes-file DEVEL.md *.deb *.rpm *.exe *.apk *.zip SHA256SUMS.txt
