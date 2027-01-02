#!/usr/bin/env bash
# Všechno jedním příkazem.
#   ./vse.sh          nahraje změny a vydá verzi, číslo si zvýší samo
#   ./vse.sh 1.1.0    totéž s vlastním číslem verze
#   ./vse.sh web      nahraje změny a nasadí jen web a noviny, bez nové verze a balíčků
# Na větvi develop se nic nevydává:
#   ./vse.sh          namluví nové repliky a nahraje develop
#   ./vse.sh vydat    převede develop do main a vydá verzi (číslo jde přidat: ./vse.sh vydat 1.4.0)
# GitHub pak sestaví deb, rpm, exe i apk a dá je do Releases.
set -euo pipefail
cd "$(dirname "$0")"
REPO=https://github.com/krovak1/lomnice.git
VERZE="${1:-}"
command -v git >/dev/null || { echo "Chybí git. Fedora: sudo dnf install git"; exit 1; }
if [ ! -d .git ]; then
  # složka ze zipu: napojit na historii v repozitáři a soubory nechat, jak jsou
  git init -q -b main
  git remote add origin "$REPO"
  if ! git ls-remote origin >/dev/null 2>&1; then
    command -v gh >/dev/null && gh auth status >/dev/null 2>&1 || { echo "Založ na GitHubu prázdný repozitář lomnice (https://github.com/new) a spusť ./vse.sh znovu."; rm -rf .git; exit 1; }
    gh repo create krovak1/lomnice --public --description "Lomnice u Tišnova ve 3D" >/dev/null
  fi
  if git fetch -q origin main 2>/dev/null; then git reset -q --mixed origin/main; git branch -q -u origin/main; fi
fi
VETEV=$(git branch --show-current)
if [ "$VERZE" = vydat ]; then
  { # celý blok se načte najednou, protože přepnutí větve mění i tenhle soubor
    [ "$VETEV" = develop ] || { echo "Vydat jde jen z větve develop: git switch develop"; exit 1; }
    ./vse.sh
    git switch -q main; git pull -q --rebase -X theirs origin main
    git merge -q --no-edit -X theirs develop
    ./vse.sh ${2:-} || { git switch -q develop; exit 1; }
    git switch -q develop; git merge -q --no-edit main; git push -q origin develop
    exit 0
  }
fi
if [ "$VERZE" = web ]; then
  [ "$VETEV" = main ] || { echo "Web jde nasadit jen z větve main: git switch main"; exit 1; }
  if git status --porcelain | cut -c4- | grep -qvE '^"?stranky/|^[^/]+\.md$'; then echo "Máš změněné i soubory hry. Ulož je zvlášť, nebo vydej celou verzi přes ./vse.sh"; exit 1; fi
  git add -A; git diff --cached --quiet || git commit -q -m "Web $(date +%Y-%m-%d)"
  git pull -q --rebase origin main; git push -q origin main
  if command -v gh >/dev/null && gh workflow run web.yml -R krovak1/lomnice --ref main >/dev/null 2>&1; then echo "Web se nasazuje: https://krovak1.github.io/lomnice/"; else echo "Web spusť ručně: https://github.com/krovak1/lomnice/actions/workflows/web.yml"; fi
  exit 0
fi
[ -z "$VERZE" ] || [[ "$VERZE" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Verze musí vypadat jako 1.0.1"; exit 1; }
# český dabing: namluví jen nové repliky, bez internetu nebo Pythonu se přeskočí
if [ -z "${BEZ_DABINGU:-}" ]; then ./dabing.sh || echo "Dabing se nepodařil celý, hra použije titulky. Zkus později ./dabing.sh"; fi
git add -A
git diff --cached --quiet || git commit -q -m "Úpravy $(date +%Y-%m-%d)"
if [ "$VETEV" = develop ]; then
  if git ls-remote --exit-code origin develop >/dev/null 2>&1; then git pull -q --rebase -X theirs origin develop; fi
  git push -q -u origin develop
  echo "Větev develop je nahraná. Vyzkoušet: ./spustit.sh, vydat: ./vse.sh vydat"; exit 0
fi
if git ls-remote --exit-code origin main >/dev/null 2>&1; then git pull -q --rebase -X theirs origin main; fi

# podpisový klíč pro APK: vznikne jednou, zůstane u tebe a na GitHub jde jen jako tajná hodnota
KLIC="$HOME/.config/lomnice/podpis.p12"
if command -v gh >/dev/null && gh auth status >/dev/null 2>&1; then
  if [ ! -f "$KLIC" ] && command -v keytool >/dev/null; then
    mkdir -p "$(dirname "$KLIC")"; chmod 700 "$(dirname "$KLIC")"
    (umask 077; head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' > "$KLIC.heslo")
    keytool -genkeypair -storetype PKCS12 -keystore "$KLIC" -storepass:file "$KLIC.heslo" -alias lomnice -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=krovak1" >/dev/null 2>&1
    chmod 600 "$KLIC"
    echo "Podpisový klíč je v $KLIC, zálohuj si celou složku."
  fi
  if [ -f "$KLIC" ] && ! gh secret list -R krovak1/lomnice 2>/dev/null | grep -q PODPIS_HESLO; then
    base64 -w0 "$KLIC" | gh secret set PODPIS_P12 -R krovak1/lomnice
    gh secret set PODPIS_HESLO -R krovak1/lomnice < "$KLIC.heslo"
  fi
else
  echo "APK bude mít jen dočasný podpis. Pro stálý: sudo dnf install gh java-latest-openjdk-headless && gh auth login"
fi

vydana() { git ls-remote --exit-code --tags origin "refs/tags/v$1" >/dev/null 2>&1; }
TED=$(sed -n -E 's/^ *"version": "([^"]+)".*/\1/p' electron/package.json | head -1)
if [ -z "$VERZE" ]; then
  VERZE=$TED
  if vydana "$VERZE"; then
    git fetch -q origin "refs/tags/v$VERZE"
    if git diff --quiet FETCH_HEAD HEAD; then echo "Verze $VERZE už je venku a od té doby se nic nezměnilo."; exit 0; fi
    while vydana "$VERZE"; do VERZE="${VERZE%.*}.$(( ${VERZE##*.} + 1 ))"; done
  fi
elif vydana "$VERZE"; then echo "Verze $VERZE už je vydaná, dej vyšší číslo."; exit 1; fi

if [ "$VERZE" != "$TED" ]; then
  sed -i -E "0,/\"version\": \"[^\"]+\"/s//\"version\": \"$VERZE\"/" electron/package.json
  git commit -q -am "Verze $VERZE"
fi
git push -u origin main
git tag -f "v$VERZE" >/dev/null
git push origin "v$VERZE"
echo "Verze $VERZE odeslána. GitHub teď sestavuje deb, rpm, exe, apk a web, trvá to asi 5 minut."
# web v prohlížeči: GitHub Pages se zapnou jednou, pak se při každém vydání jen nasadí nová verze
if command -v gh >/dev/null && gh auth status >/dev/null 2>&1; then
  gh api repos/krovak1/lomnice/pages >/dev/null 2>&1 || gh api -X POST repos/krovak1/lomnice/pages -f build_type=workflow >/dev/null 2>&1 || echo "Zapni web ručně: https://github.com/krovak1/lomnice/settings/pages, Source: GitHub Actions"
  if gh workflow run web.yml -R krovak1/lomnice --ref main >/dev/null 2>&1; then echo "Web se nasazuje: https://krovak1.github.io/lomnice/"; else echo "Web spusť ručně: https://github.com/krovak1/lomnice/actions/workflows/web.yml"; fi
else
  echo "Web spusť ručně: https://github.com/krovak1/lomnice/actions/workflows/web.yml"
fi

# počkat, až se vydání objeví, a otevřít ho
STRANKA="https://github.com/krovak1/lomnice/releases/tag/v$VERZE"
command -v gh >/dev/null && gh auth status >/dev/null 2>&1 || { echo "$STRANKA"; exit 0; }
for _ in $(seq 60); do
  if gh release view "v$VERZE" -R krovak1/lomnice >/dev/null 2>&1; then
    echo "Hotovo: $STRANKA"
    xdg-open "$STRANKA" >/dev/null 2>&1 || true
    exit 0
  fi
  printf '.'
  sleep "${CEKANI:-15}"
done
echo
echo "Balíčky se zatím neobjevily, podívej se na https://github.com/krovak1/lomnice/actions"
exit 1
