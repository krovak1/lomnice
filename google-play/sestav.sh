#!/usr/bin/env bash
set -euo pipefail
# Google Play zakazuje aplikacím aktualizovat se samy, verze pro Play proto aktualizaci z GitHubu nemá
python3 - <<'P'
import re
f='android/app/src/main/AndroidManifest.xml';s=open(f).read()
n=s.replace('    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n','').replace('        <receiver android:name=".Instalace" android:exported="false" />\n','');assert len(s)-len(n)>100;open(f,'w').write(n)
f='android/app/src/main/java/cz/krovak1/lomnice/Most.java';s=open(f).read()
for m in ('zjisti','stahni','instaluj'):
    n=re.sub(r'    @JavascriptInterface\n(    public void '+m+r'\(int id\))',r'\1',s);assert n!=s,m;s=n
open(f,'w').write(s)
f='js/verze.js';s=open(f).read()
n=s.replace('export async function zkontroluj(rucne) {','export async function zkontroluj(rucne) { if (window.mostAndroid) return null;').replace('export function volby(N) {','export function volby(N) { if (window.mostAndroid) return;');assert len(n)-len(s)>60;open(f,'w').write(n)
P
# dabing je velký, na Play jde jako samostatný díl, který se nainstaluje spolu s hrou
python3 - <<'P'
f='android/app/build.gradle';s=open(f).read()
n=s.replace("    into web\n","    exclude 'assets/dabing/**'\n    into web\n",1).replace("android {\n","android {\n    assetPacks = [':dabing']\n",1);assert len(n)-len(s)>50;open(f,'w').write(n)
P
echo "include ':dabing'" >> android/settings.gradle
mkdir -p android/dabing/src/main/assets/assets; mv assets/dabing android/dabing/src/main/assets/assets/dabing
cat > android/dabing/build.gradle <<'X'
plugins { id 'com.android.asset-pack' }
assetPack { packName = 'dabing'; dynamicDelivery { deliveryType = 'install-time' } }
X
sed -i 's/plugins {/plugins { id "com.android.asset-pack" version "8.9.3" apply false;/' android/build.gradle
gradle --no-daemon -p android bundleRelease
cp android/app/build/outputs/bundle/release/app-release.aab vystup-play/app.aab
